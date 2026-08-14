# CareerCompass AI

## Setup in VS Code

1. **Open the folder** in VS Code (File → Open Folder → select this project's root, the one containing `package.json`).

2. **Install dependencies** — open a terminal in VS Code (`` Ctrl+` `` / `` Cmd+` ``) and run:
   ```
   npm install
   ```

3. **Set up Supabase** (needed for Student/Parent/Teacher/School/Institution/Company login — the assessment itself works without this):
   - Create a free project at [supabase.com](https://supabase.com).
   - Open **SQL Editor** in your Supabase dashboard, paste in the full contents of `supabase_schema.sql`, and run it. This creates every table, security policy, function, and the auto-provisioning trigger in one pass.
   - Go to **Project Settings → API** and copy your **Project URL** and **anon public key**.
   - Copy `.env.example` to a new file named `.env` in the project root, and paste in those two values.
   - **There's no public sign-up** — accounts are created only by you, manually, in Authentication → Users → Add User. See `DEPLOYMENT.md` for the exact steps (including the one required toggle to actually disable public sign-up, not just hide the button).

4. **Run it**:
   ```
   npm run dev
   ```
   Then open the URL it prints (usually `http://localhost:5173`).

5. **Set up the AI Mentor** — a free, self-hosted suite (Chat, Roadmap, Resume Review, Skills, Coding Help, Job Recommendations, and a full Interview Simulator), all personalized with the student's own assessment results where relevant. Runs on your own small local AI model — no API key, no per-message cost:
   - Requires Python 3.10+ installed.
   - In a separate terminal, from the project root:
     ```
     cd backend
     python -m venv venv
     source venv/bin/activate        # Windows: venv\Scripts\activate
     pip install -r requirements.txt
     uvicorn app:app --reload
     ```
   - First startup will download the small Qwen2.5-0.5B model (~1GB) from Hugging Face — this only happens once.
   - Leave this running in its own terminal alongside `npm run dev`. The "🤖 AI Mentor" tab talks to it at `http://127.0.0.1:8000` by default (configurable via `VITE_MENTOR_API_URL` in `.env`).
   - Without this running, every other part of the app still works fine — that one tab just shows a friendly "not reachable" message.
   - **Job Recommendation's live listings** (optional) need a free key from [jooble.org/api/about](https://jooble.org/api/about) — copy `backend/.env.example` to `backend/.env` and set `JOOBLE_API_KEY`. Without it, AI job advice still works, it just skips the live listings.
   - **Deploying for real users**: this backend needs to run somewhere reachable 24/7 (a small VPS, Render, Railway, Fly.io, etc.) — it can't run only on your own laptop once other people are using the live site. Once deployed, add its public URL to `backend/app.py`'s CORS `allow_origins` list and to your frontend's `VITE_MENTOR_API_URL`.

## Project structure

```
├── index.html              Vite entry HTML
├── package.json            Dependencies & scripts
├── vite.config.js          Vite + React plugin config
├── .env.example            Copy to .env and fill in your Supabase keys
├── supabase_schema.sql     Run once in Supabase's SQL Editor
├── backend/                Free, self-hosted AI backend (FastAPI + local model) — powers the AI Mentor
│   ├── app.py                Entry point — run with `uvicorn app:app --reload`
│   ├── requirements.txt
│   ├── models/model.py       Loads the local Qwen2.5-0.5B model
│   ├── routes/                One file per feature (chat is wired in; others ready to connect)
│   └── prompts/               System prompts per feature
└── src/
    ├── main.jsx             React root mount
    ├── App.jsx               Main app: assessments, results, all 6 login portals, AI Mentor
    ├── AdvancedAnalysis.jsx  Advanced Analysis module (deeper cognitive/trait test)
    ├── careerData.js         Career & study-abroad program dataset
    ├── supabaseClient.js     Supabase client init (reads .env)
    └── index.css             Global styles
```

## What works without any setup

The core assessment flow (Career Test, Course Test, Advanced Analysis, Results) and "Continue as guest" all work with zero setup.
- **Supabase** is needed for real Student/Parent/Teacher/School/Institution/Company accounts and cross-device data (Family Codes, Class Codes, School Codes, the Opportunities board).
- **The `backend/` server** is needed for the "🤖 AI Mentor" tab specifically — everything else works without it.
- **Logged-in accounts only**: Resume Builder, AI Mentor's Chat, and AI Mentor's CV Analyzer (Resume tab) are gated behind login — guests see a "Log In →" prompt on those specific tabs instead. Every other AI Mentor tool (Roadmap, Skills, Coding, Jobs, Interview) and the rest of the app work in guest mode.
