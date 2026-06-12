const schemas = {
  chat: {
    type: "OBJECT", properties: {
      mode: { type: "STRING" }, answer: { type: "STRING" }, foundInPdf: { type: "BOOLEAN" },
      pageReference: { type: "STRING" }, suggestedFollowUps: { type: "ARRAY", items: { type: "STRING" } },
    }, required: ["mode", "answer", "foundInPdf", "pageReference", "suggestedFollowUps"],
  },
  summary: {
    type: "OBJECT", properties: {
      mode: { type: "STRING" }, shortSummary: { type: "STRING" }, detailedSummary: { type: "STRING" },
      sectionSummaries: { type: "ARRAY", items: { type: "OBJECT", properties: { title: { type: "STRING" }, summary: { type: "STRING" } }, required: ["title", "summary"] } },
      bulletPoints: { type: "ARRAY", items: { type: "STRING" } }, examFocus: { type: "ARRAY", items: { type: "STRING" } },
    }, required: ["mode", "shortSummary", "detailedSummary", "sectionSummaries", "bulletPoints", "examFocus"],
  },
  keyTerms: {
    type: "OBJECT", properties: {
      mode: { type: "STRING" },
      terms: { type: "ARRAY", items: { type: "OBJECT", properties: { term: { type: "STRING" }, definition: { type: "STRING" }, page: { type: "STRING" } }, required: ["term", "definition", "page"] } },
      importantDetails: { type: "ARRAY", items: { type: "STRING" } }, reviseConcepts: { type: "ARRAY", items: { type: "STRING" } },
    }, required: ["mode", "terms", "importantDetails", "reviseConcepts"],
  },
  quiz: {
    type: "OBJECT", properties: {
      mode: { type: "STRING" },
      mcqs: { type: "ARRAY", items: { type: "OBJECT", properties: { question: { type: "STRING" }, options: { type: "ARRAY", items: { type: "STRING" } }, answer: { type: "STRING" }, explanation: { type: "STRING" } }, required: ["question", "options", "answer", "explanation"] } },
      shortAnswers: { type: "ARRAY", items: { type: "OBJECT", properties: { question: { type: "STRING" }, answer: { type: "STRING" } }, required: ["question", "answer"] } },
      trueFalse: { type: "ARRAY", items: { type: "OBJECT", properties: { statement: { type: "STRING" }, answer: { type: "BOOLEAN" }, explanation: { type: "STRING" } }, required: ["statement", "answer", "explanation"] } },
    }, required: ["mode", "mcqs", "shortAnswers", "trueFalse"],
  },
  examPrep: {
    type: "OBJECT", properties: {
      mode: { type: "STRING" }, importantTopics: { type: "ARRAY", items: { type: "STRING" } },
      likelyQuestions: { type: "ARRAY", items: { type: "STRING" } }, quickRevision: { type: "ARRAY", items: { type: "STRING" } },
      memoryTips: { type: "ARRAY", items: { type: "STRING" } }, focusFirst: { type: "ARRAY", items: { type: "STRING" } },
    }, required: ["mode", "importantTopics", "likelyQuestions", "quickRevision", "memoryTips", "focusFirst"],
  },
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "AI chat is unavailable right now. You can still view extracted PDF text or try again later." });
  const { pdfText, userQuestion = "", mode = "chat", difficulty = "Medium" } = req.body || {};
  if (!pdfText || pdfText.length < 30 || !schemas[mode]) return res.status(400).json({ error: "Valid PDF text and mode are required." });
  if (pdfText.length > 120000) return res.status(400).json({ error: "This PDF is too large. Please use a document with less extracted text." });

  const task = {
    chat: `Answer this question: "${userQuestion}". Start with "Based on the uploaded PDF content…". If the answer is absent, answer exactly "I couldn’t find this in the uploaded PDF.", set foundInPdf false, and do not guess. Use page markers for pageReference.`,
    summary: "Create short, detailed, section, bullet-point, and exam-focused summaries.",
    keyTerms: "Extract important terms with definitions and page references, plus names, dates, formulas, and concepts to revise.",
    quiz: `Create 4 MCQs, 3 short-answer and 3 true/false questions at ${difficulty} difficulty with answer keys.`,
    examPrep: "Create a focused exam-prep pack with important topics, likely questions, quick revision, memory tips, and a prioritized focus-first list.",
  }[mode];
  const prompt = `You are PDFPal AI. Work ONLY from the PDF text below. Never add outside facts. Page markers look like [PAGE 1]. ${task}\n\nPDF TEXT:\n${pdfText}`;
  try {
    let response;
    for (const [index, model] of ["gemini-2.5-flash", "gemini-2.5-flash", "gemini-2.0-flash"].entries()) {
      response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", responseJsonSchema: schemas[mode], temperature: 0.15 } }),
      });
      if (response.ok) break;
      const detail = await response.text();
      console.error("Gemini error:", model, response.status, detail.slice(0, 300));
      if (![429, 500, 502, 503, 504].includes(response.status)) break;
      await new Promise((resolve) => setTimeout(resolve, 500 * (index + 1)));
    }
    if (!response.ok) return res.status(502).json({ error: "AI chat is unavailable right now. You can still view extracted PDF text or try again later." });
    const payload = await response.json();
    return res.status(200).json(JSON.parse(payload.candidates?.[0]?.content?.parts?.[0]?.text));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "AI chat is unavailable right now. You can still view extracted PDF text or try again later." });
  }
}
