import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  ArrowRight, BookOpen, Bot, BrainCircuit, Check, CheckCircle2, ChevronDown, Clipboard,
  Copy, Download, FileQuestion, FileText, GraduationCap, KeyRound, Layers3, Library,
  Lightbulb, ListChecks, LoaderCircle, MessageCircle, Paperclip, Plus, RefreshCcw,
  Save, Search, Send, Sparkles, Trash2, UploadCloud, UserRound, WandSparkles, X,
} from "lucide-react";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
const SESSION_KEY = "pdfpal-sessions-v1";
const DEMO_TEXT = "[PAGE 1]\nArtificial Intelligence is the simulation of human intelligence by machines. It includes machine learning, natural language processing, computer vision, and robotics. Machine learning allows systems to learn patterns from data and improve over time without being explicitly programmed.";
const demo = {
  summary: { mode: "summary", shortSummary: "Artificial Intelligence enables machines to simulate human intelligence across areas such as machine learning, language, vision, and robotics.", detailedSummary: "AI is a broad field focused on machines performing tasks associated with human intelligence. Machine learning is an important area that lets systems identify patterns in data and improve over time without every behavior being explicitly programmed.", sectionSummaries: [{ title: "Artificial Intelligence", summary: "The simulation of human intelligence by machines." }, { title: "Machine Learning", summary: "Systems learn from data and improve over time." }], bulletPoints: ["AI simulates human intelligence.", "Machine learning uses patterns in data.", "NLP, computer vision, and robotics are AI areas."], examFocus: ["Define AI.", "Explain how machine learning improves.", "List the major AI areas mentioned."] },
  keyTerms: { mode: "keyTerms", terms: [{ term: "Artificial Intelligence", definition: "The simulation of human intelligence by machines.", page: "Page 1" }, { term: "Machine Learning", definition: "Systems learning patterns from data and improving over time.", page: "Page 1" }, { term: "Natural Language Processing", definition: "An area of AI concerned with human language.", page: "Page 1" }], importantDetails: ["AI includes computer vision and robotics.", "Machine learning does not require every behavior to be explicitly programmed."], reviseConcepts: ["Difference between AI and machine learning", "Main areas of AI"] },
  quiz: { mode: "quiz", mcqs: [{ question: "What is Artificial Intelligence?", options: ["A file format", "Simulation of human intelligence by machines", "Only robotics", "A programming language"], answer: "Simulation of human intelligence by machines", explanation: "This is the definition given in the document." }, { question: "What helps systems learn from data?", options: ["NLP", "Machine learning", "Robotics", "PDF extraction"], answer: "Machine learning", explanation: "The text states that machine learning finds patterns in data." }], shortAnswers: [{ question: "Name three areas of AI.", answer: "Machine learning, NLP, computer vision, or robotics." }], trueFalse: [{ statement: "Machine learning can improve over time.", answer: true, explanation: "This is stated directly in the document." }] },
  examPrep: { mode: "examPrep", importantTopics: ["Definition of AI", "Machine learning", "NLP, computer vision, and robotics"], likelyQuestions: ["Define Artificial Intelligence.", "How does machine learning improve over time?", "List four areas of AI."], quickRevision: ["AI simulates human intelligence.", "ML learns patterns from data.", "AI includes NLP, vision, and robotics."], memoryTips: ["Remember M-N-C-R: Machine learning, NLP, Computer vision, Robotics."], focusFirst: ["Learn the definition of AI.", "Understand machine learning.", "Memorize the four example areas."] },
};

const modes = [["chat", "Chat", MessageCircle], ["summary", "Summary", FileText], ["keyTerms", "Key terms", KeyRound], ["quiz", "Quiz", ListChecks], ["examPrep", "Exam prep", GraduationCap]];

function Brand() {
  return <div className="brand"><div className="brand-mark pdf-mark"><FileText size={20} /><Sparkles size={10} /></div><div><strong>PDFPal AI</strong><span>MindStack by Anika</span></div></div>;
}

function Header({ count, openLibrary }) {
  return <header><Brand /><nav><span className="online-dot" /> Source-grounded AI</nav><button className="library-button" onClick={openLibrary}><Library size={16} /> Sessions <b>{count}</b></button></header>;
}

function UploadPanel({ doc, extracting, progress, error, onFile, onDemo, onClear }) {
  const input = useRef();
  const drop = (event) => { event.preventDefault(); onFile(event.dataTransfer.files[0]); };
  return <section className="input-panel pdf-input">
    <div className="panel-heading"><div><span className="step">01</span><h2>Add your study PDF</h2><p>We extract the text privately in your browser.</p></div>{doc && <button className="example-button danger" onClick={onClear}><Trash2 size={14} /> Remove</button>}</div>
    {!doc ? <div className="dropzone" onDragOver={(e) => e.preventDefault()} onDrop={drop}>
      <input ref={input} type="file" accept="application/pdf,.pdf" onChange={(e) => onFile(e.target.files[0])} hidden />
      <div className="upload-orb"><UploadCloud size={27} /></div><h3>Drop your PDF here</h3><p>or choose a file from your device</p>
      <button onClick={() => input.current.click()}><Paperclip size={15} /> Upload PDF</button><small>PDF only · up to 20 MB</small>
    </div> : <div className="file-card">
      <div className="pdf-icon"><FileText size={24} /></div><div><strong>{doc.name}</strong><span>{(doc.size / 1048576).toFixed(2)} MB · {doc.pages} pages</span></div><CheckCircle2 size={19} />
    </div>}
    {extracting && <div className="extract-progress"><div><LoaderCircle className="spin" size={16} /><span>Reading page {progress.current} of {progress.total}…</span></div><div><i style={{ width: `${progress.total ? progress.current / progress.total * 100 : 5}%` }} /></div></div>}
    {error && <div className="upload-error"><FileQuestion size={16} />{error}</div>}
    {!doc && <button className="demo-button" onClick={onDemo}><WandSparkles size={15} /> Try demo document</button>}
    {doc && <TextPreview doc={doc} />}
  </section>;
}

function TextPreview({ doc }) {
  const [open, setOpen] = useState(false);
  return <div className="text-preview"><button onClick={() => setOpen(!open)}><div><CheckCircle2 size={14} /><span><strong>Text extracted successfully</strong>{doc.text.length.toLocaleString()} characters</span></div><ChevronDown size={15} /></button>{open && <pre>{doc.text.slice(0, 4500)}</pre>}</div>;
}

function ChatPanel({ messages, question, setQuestion, send, loading, clear, copy }) {
  const end = useRef();
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth" }), [messages, loading]);
  return <div className="chat-panel">
    <div className="chat-head"><div><span className="ai-avatar"><Bot size={17} /></span><div><strong>Ask PDFPal</strong><span>Answers only from your PDF</span></div></div>{messages.length > 1 && <button onClick={clear}><Trash2 size={13} /> Clear chat</button>}</div>
    <div className="messages">{messages.map((message, index) => <div className={`message ${message.role}`} key={`${message.text}-${index}`}><span className="message-avatar">{message.role === "ai" ? <Sparkles size={14} /> : <UserRound size={14} />}</span><div><p>{message.text}</p>{message.page && <small><Search size={11} /> {message.page}</small>}{message.role === "ai" && index > 0 && <button onClick={() => copy(message.text)}><Copy size={11} /> Copy answer</button>}</div></div>)}{loading && <div className="message ai"><span className="message-avatar"><Sparkles size={14} /></span><div className="typing"><i /><i /><i /></div></div>}<span ref={end} /></div>
    <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}><textarea value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask anything about this PDF…" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} /><button disabled={loading || !question.trim()}><Send size={17} /></button></form>
    <div className="suggestions">{["What is the main idea?", "What should I revise first?", "Explain this simply"].map((item) => <button key={item} onClick={() => { setQuestion(item); }}>{item}</button>)}</div>
  </div>;
}

function StudyPanel({ mode, data, loading, generate, difficulty, setDifficulty, copy, download }) {
  if (!data && !loading) return <div className="tool-empty"><div><BrainCircuit size={29} /></div><h3>Generate your {mode === "keyTerms" ? "key terms" : mode === "examPrep" ? "exam prep pack" : mode}</h3><p>PDFPal will use only the extracted document content.</p>{mode === "quiz" && <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option></select>}<button onClick={generate}><Sparkles size={16} /> Generate now</button></div>;
  if (loading) return <div className="tool-loading"><LoaderCircle className="spin" size={28} /><h3>Reading your PDF closely…</h3><p>Finding the most useful details for you.</p></div>;
  return <div className="study-tool"><div className="tool-actions"><button onClick={() => copy(JSON.stringify(data, null, 2))}><Copy size={13} /> Copy</button>{["summary", "quiz", "examPrep"].includes(mode) && <button onClick={() => download(mode, data)}><Download size={13} /> Download</button>}</div>{mode === "summary" && <Summary data={data} />}{mode === "keyTerms" && <Terms data={data} />}{mode === "quiz" && <Quiz data={data} />}{mode === "examPrep" && <ExamPrep data={data} />}</div>;
}

function Block({ icon: Icon, title, children }) { return <section className="content-block"><h3><span><Icon size={15} /></span>{title}</h3>{children}</section>; }
function List({ items, ordered = false }) { const Tag = ordered ? "ol" : "ul"; return <Tag className={ordered ? "number-list" : "clean-list"}>{items.map((item, i) => <li key={`${item}-${i}`}>{ordered && <b>{String(i + 1).padStart(2, "0")}</b>}<span>{item}</span></li>)}</Tag>; }
function Summary({ data }) { return <><div className="short-summary"><span>Quick read</span><p>{data.shortSummary}</p></div><Block icon={FileText} title="Detailed summary"><p>{data.detailedSummary}</p></Block><Block icon={Layers3} title="Section overview"><div className="section-cards">{data.sectionSummaries.map((x) => <div key={x.title}><strong>{x.title}</strong><p>{x.summary}</p></div>)}</div></Block><div className="two-columns"><Block icon={ListChecks} title="Bullet summary"><List items={data.bulletPoints} /></Block><Block icon={GraduationCap} title="Exam focus"><List items={data.examFocus} /></Block></div></>; }
function Terms({ data }) { return <><div className="term-grid">{data.terms.map((x) => <article key={x.term}><div><KeyRound size={15} /></div><strong>{x.term}</strong><p>{x.definition}</p><span>{x.page}</span></article>)}</div><div className="two-columns"><Block icon={Search} title="Important details"><List items={data.importantDetails} /></Block><Block icon={Lightbulb} title="Concepts to revise"><List items={data.reviseConcepts} /></Block></div></>; }
function Quiz({ data }) { const [show, setShow] = useState(false); return <><div className="quiz-head"><div><h3>PDF knowledge check</h3><p>{data.mcqs.length + data.shortAnswers.length + data.trueFalse.length} source-based questions</p></div><button onClick={() => setShow(!show)}>{show ? "Hide answers" : "Answer key"}</button></div>{data.mcqs.map((x, i) => <article className="question-card" key={x.question}><span className="question-number">Q{i + 1}</span><h3>{x.question}</h3><div className="options">{x.options.map((o, j) => <div className={show && o === x.answer ? "correct" : ""} key={o}><b>{String.fromCharCode(65 + j)}</b>{o}</div>)}</div>{show && <div className="answer-box"><strong>{x.answer}</strong><span>{x.explanation}</span></div>}</article>)}<Block icon={Clipboard} title="Short answer"><div className="short-answer-list">{data.shortAnswers.map((x) => <div key={x.question}><strong>{x.question}</strong>{show && <p>{x.answer}</p>}</div>)}</div></Block><Block icon={CheckCircle2} title="True or false"><div className="tf-list">{data.trueFalse.map((x) => <div key={x.statement}><span>{x.statement}</span>{show && <b>{x.answer ? "True" : "False"}</b>}</div>)}</div></Block></>; }
function ExamPrep({ data }) { return <><div className="prep-hero"><span><Sparkles size={13} /> Exam prep mode</span><h2>Know what matters most.</h2><p>A focused plan built only from your uploaded document.</p></div><Block icon={GraduationCap} title="Focus on this first"><List items={data.focusFirst} ordered /></Block><div className="two-columns"><Block icon={BookOpen} title="Important topics"><List items={data.importantTopics} /></Block><Block icon={FileQuestion} title="Likely questions"><List items={data.likelyQuestions} /></Block></div><Block icon={RefreshCcw} title="Quick revision"><List items={data.quickRevision} /></Block><Block icon={Lightbulb} title="Memory tips"><div className="memory-tips">{data.memoryTips.map((x) => <p key={x}>✦ {x}</p>)}</div></Block></>; }

function LibraryDrawer({ sessions, close, load, remove }) {
  return <div className="drawer-wrap"><button className="drawer-backdrop" onClick={close} /><aside className="saved-drawer"><div className="drawer-head"><div><span className="eyebrow">Your library</span><h2>Saved PDF sessions</h2></div><button onClick={close}><X size={18} /></button></div>{sessions.length ? <div className="saved-list">{sessions.map((s) => <article key={s.id}><div className="saved-icon"><FileText size={18} /></div><div><span>{s.doc.pages} pages · {new Date(s.savedAt).toLocaleDateString()}</span><h3>{s.doc.name}</h3><p>{s.doc.text.slice(0, 110)}</p><button onClick={() => load(s)}>Open session <ArrowRight size={13} /></button></div><button className="delete-set" onClick={() => remove(s.id)}><Trash2 size={15} /></button></article>)}</div> : <div className="empty-library"><Library size={30} /><h3>No saved sessions yet.</h3><p>Upload a PDF and save your work to return later.</p></div>}</aside></div>;
}

export default function App() {
  const [doc, setDoc] = useState(null), [extracting, setExtracting] = useState(false), [progress, setProgress] = useState({ current: 0, total: 0 }), [error, setError] = useState("");
  const [mode, setMode] = useState("chat"), [question, setQuestion] = useState(""), [loading, setLoading] = useState(false), [difficulty, setDifficulty] = useState("Medium");
  const [messages, setMessages] = useState([{ role: "ai", text: "Upload a PDF and ask me anything. I’ll stay grounded in your document." }]);
  const [outputs, setOutputs] = useState({}), [sessions, setSessions] = useState(() => { try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || []; } catch { return []; } }), [library, setLibrary] = useState(false), [toast, setToast] = useState("");
  useEffect(() => localStorage.setItem(SESSION_KEY, JSON.stringify(sessions)), [sessions]);
  const notify = (text) => { setToast(text); setTimeout(() => setToast(""), 2200); };

  const loadFile = async (file) => {
    setError(""); if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return setError("That file is not a PDF. Please choose a .pdf document.");
    if (file.size > 20 * 1024 * 1024) return setError("Please choose a PDF smaller than 20 MB.");
    setExtracting(true);
    try {
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      setProgress({ current: 0, total: pdf.numPages }); const pages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i), content = await page.getTextContent();
        pages.push(`[PAGE ${i}]\n${content.items.map((item) => item.str).join(" ")}`); setProgress({ current: i, total: pdf.numPages });
      }
      const text = pages.join("\n\n");
      if (text.replace(/\[PAGE \d+\]/g, "").trim().length < 20) throw new Error("This PDF appears scanned or has no readable text.");
      setDoc({ name: file.name, size: file.size, pages: pdf.numPages, text }); resetWorkspace();
    } catch (e) { setError(e.message || "We couldn’t read this PDF."); } finally { setExtracting(false); }
  };
  const resetWorkspace = () => { setMessages([{ role: "ai", text: "Your PDF is ready. Ask a question, or choose a study tool above." }]); setOutputs({}); setMode("chat"); };
  const useDemo = () => { setDoc({ name: "AI_Fundamentals_Demo.pdf", size: 184320, pages: 1, text: DEMO_TEXT }); resetWorkspace(); };
  const callAI = async (targetMode, userQuestion = "") => {
    const response = await fetch("/api/pdf-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pdfText: doc.text, userQuestion, mode: targetMode, difficulty }) });
    const result = await response.json(); if (!response.ok) throw new Error(result.error); return result;
  };
  const send = async () => {
    if (!question.trim() || !doc || loading) return; const asked = question.trim(); setQuestion(""); setMessages((m) => [...m, { role: "user", text: asked }]); setLoading(true);
    try { const result = await callAI("chat", asked); setMessages((m) => [...m, { role: "ai", text: result.answer, page: result.pageReference }]); }
    catch (e) { setMessages((m) => [...m, { role: "ai", text: e.message }]); } finally { setLoading(false); }
  };
  const generate = async () => {
    setLoading(true); try { const result = await callAI(mode); setOutputs((o) => ({ ...o, [mode]: result })); } catch (e) { setError(e.message); } finally { setLoading(false); }
  };
  const demoGenerate = () => { if (mode !== "chat") setOutputs((o) => ({ ...o, [mode]: demo[mode] })); };
  const copy = async (text) => { await navigator.clipboard.writeText(text); notify("Copied to clipboard"); };
  const download = (name, data) => { const url = URL.createObjectURL(new Blob([`PDFPAL AI — ${doc.name}\n\n${JSON.stringify(data, null, 2)}`], { type: "text/plain" })); const a = document.createElement("a"); a.href = url; a.download = `${name}-${doc.name.replace(/\.pdf$/i, "")}.txt`; a.click(); URL.revokeObjectURL(url); };
  const save = () => { if (!doc) return; const item = { id: Date.now(), doc, messages, outputs, savedAt: new Date().toISOString() }; setSessions((s) => [item, ...s]); notify("Session saved"); };
  const load = (s) => { setDoc(s.doc); setMessages(s.messages); setOutputs(s.outputs); setMode("chat"); setLibrary(false); };

  return <div className="app pdf-app"><Header count={sessions.length} openLibrary={() => setLibrary(true)} /><main>
    <section className="hero pdf-hero"><div className="hero-badge"><Sparkles size={13} /> Your AI PDF study companion</div><h1>From dense PDF to<br /><em>clear understanding.</em></h1><p>Upload a PDF, ask questions, generate summaries, and prepare for exams with AI.</p><div className="hero-meta"><span><FileText size={14} /> Page-aware extraction</span><span><Bot size={14} /> Grounded answers</span><span><Save size={14} /> Saved study sessions</span></div></section>
    {error && <div className="error-banner"><div><FileQuestion size={19} /><span><strong>Something needs attention.</strong>{error}</span></div><button onClick={() => { setError(""); if (doc) demoGenerate(); }}>Use demo response</button></div>}
    <div className={`pdf-workspace ${doc ? "ready" : ""}`}><UploadPanel {...{ doc, extracting, progress, error }} onFile={loadFile} onDemo={useDemo} onClear={() => { setDoc(null); resetWorkspace(); }} />
      <section className="pdf-main">
        {!doc ? <div className="output-empty"><div className="orb"><MessageCircle size={33} /><span><Sparkles size={14} /></span></div><h2>Your PDF has a lot to say.</h2><p>Upload a study document and PDFPal will help you understand every useful part of it.</p><div className="empty-chips"><span><MessageCircle size={14} /> Ask questions</span><span><FileText size={14} /> Summarize</span><span><GraduationCap size={14} /> Prep for exams</span></div></div> : <>
          <div className="pdf-toolbar"><div className="mode-tabs">{modes.map(([id, label, Icon]) => <button key={id} className={mode === id ? "active" : ""} onClick={() => setMode(id)}><Icon size={15} />{label}</button>)}</div><button className="save-session" onClick={save}><Save size={14} /> Save</button></div>
          <div className="pdf-content">{mode === "chat" ? <ChatPanel {...{ messages, question, setQuestion, send, loading, copy }} clear={() => setMessages([{ role: "ai", text: "Chat cleared. What would you like to know?" }])} /> : <StudyPanel mode={mode} data={outputs[mode]} loading={loading} generate={generate} {...{ difficulty, setDifficulty, copy, download }} />}</div>
        </>}
      </section>
    </div>
  </main><footer><Brand /><p>Chat with your study PDFs.</p><span>MindStack by Anika · 2026</span></footer>
  {library && <LibraryDrawer sessions={sessions} close={() => setLibrary(false)} load={load} remove={(id) => setSessions((s) => s.filter((x) => x.id !== id))} />}{toast && <div className="toast"><CheckCircle2 size={15} />{toast}</div>}</div>;
}
