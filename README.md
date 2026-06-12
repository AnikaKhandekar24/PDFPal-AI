# PDFPal AI

Chat with your study PDFs.

PDFPal AI extracts PDF text in the browser with PDF.js, preserves page markers,
and uses Gemini through a secure Vercel serverless route for grounded chat,
summaries, key terms, quizzes, and exam preparation.

## Run locally

```bash
npm install
npm run dev
```

For local API testing:

```bash
vercel dev
```

Set `GEMINI_API_KEY` in Vercel or a local server environment. Never use a
client-exposed `VITE_` variable for the key.
