# AI Study Buddy

A full-stack study app with four AI-powered modes built on your own notes:
**Flashcards**, **Concept Map**, **Oral Exam**, and **Debate Partner** — all
powered by Google's Gemini API (`gemini-1.5-flash`).

This build was made to run entirely on your own machine, so you're not
dependent on Replit's daily agent quota. It's already been installed and
build-tested — both the frontend and backend compile cleanly.

## 1. Get a free Gemini API key

1. Go to https://aistudio.google.com/app/apikey
2. Sign in with a Google account and click "Create API key"
3. Copy the key

## 2. Set up the backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and paste your key in:

```
GEMINI_API_KEY=your_real_key_here
```

Then start it:

```bash
npm run dev
```

You should see: `AI Study Buddy backend running on http://localhost:5000`

## 3. Set up the frontend

In a **new terminal tab**:

```bash
cd frontend
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173).

The frontend automatically proxies `/api` requests to the backend on port
5000, so both need to be running at the same time.

## Project structure

```
ai-study-buddy/
├── backend/
│   ├── server.js              # Express entry point
│   ├── routes/                # One file per API area
│   │   ├── flashcards.js
│   │   ├── conceptMap.js
│   │   ├── oralExam.js
│   │   ├── debate.js
│   │   └── pdfUpload.js
│   ├── prompts/templates.js   # All Gemini prompt templates, one per mode
│   └── utils/geminiClient.js  # Shared Gemini API wrapper
└── frontend/
    ├── src/
    │   ├── pages/              # Home, Flashcards, ConceptMap, OralExam, Debate
    │   ├── components/         # Navbar, Layout, cards, banners, etc.
    │   ├── context/             # Theme (light/dark) + shared Notes state
    │   └── lib/                 # API client + shared types
    └── tailwind.config.js       # Theme tokens matching the brief's palette
```

## Notes on design decisions

- **Concept Map** uses a hand-built circular SVG layout instead of a
  force-graph library. Graph libraries like `react-force-graph-2d` pull in
  canvas/WebGL dependencies that are a common source of the exact kind of
  build breakage you hit on Replit. The SVG approach has zero extra
  dependencies, always renders, and still supports click-to-explain nodes.
- **PDF text extraction** happens entirely on the backend via `pdf-parse` —
  the file never touches the frontend beyond the upload itself.
- **No accounts, no persistent history** — by design, per the project scope.
  Refreshing the page resets your session.

## Deploying later (optional)

Once you've tested locally and everything works:
- Frontend → Vercel or Netlify (free tier)
- Backend → Render or Railway (free tier) — just set the `GEMINI_API_KEY`
  environment variable in their dashboard, same as your local `.env`

## Troubleshooting

- **"Couldn't reach the server. Is the backend running?"** → Make sure
  `backend` is running on port 5000 in a separate terminal.
- **Gemini errors** → Double-check your API key in `backend/.env` and that
  you copied it without extra spaces.
- **PDF upload fails** → Scanned/image-only PDFs have no extractable text;
  paste the notes as text instead.
