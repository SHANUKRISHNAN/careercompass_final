# Deploying CareerCompass — Complete Guide

Three pieces, deployed in this order (each later step needs a URL/key from the one before it):

1. **Supabase** — accounts, database, Row Level Security
2. **Backend** (Hugging Face Spaces) — the free AI Mentor
3. **Frontend** (Vercel) — the React app itself

Total cost: **$0**, using free tiers throughout. (See the earlier note on Hugging Face's
free CPU tier possibly being in flux — check huggingface.co/pricing if step 2 doesn't
work as described.)

---

## 1. Supabase

1. Go to [supabase.com](https://supabase.com) → New Project. Pick a name, region, and a database password (save it somewhere).
2. Once it's provisioned, open **SQL Editor** → New Query. Paste in the entire contents of `supabase_schema.sql` from this project and click Run. This creates every table and security policy in one shot.
3. Go to **Project Settings → API**. Copy two values — you'll need them in step 3:
   - **Project URL**
   - **anon public** key
4. **Disable public self-signup** (Authentication → Providers → Email → toggle OFF "Allow new users to sign up"). CareerCompass has no signup form anymore — accounts are created only by you, manually. This toggle is the real security boundary; it's not enough to just not show a signup button in the UI, since the public API key can still call the signup endpoint directly otherwise.
5. **Creating an account for someone** (do this whenever a student/parent/teacher/etc. needs access):
   - Authentication → Users → **Add User**
   - Enter their email and a temporary password (or use "Send invite" if you've set up a custom SMTP provider — see below)
   - In the **User Metadata** field, enter JSON like:
     ```json
     {"role": "student", "display_name": "Priya Sharma"}
     ```
     `role` must be exactly one of: `student`, `parent`, `teacher`, `school`, `institution`, `company`.
   - A trigger (already set up by `supabase_schema.sql`) automatically creates their profile from that metadata — you never touch the `profiles` table directly.
   - If you leave "Auto Confirm User" **unchecked**, Supabase emails them a confirmation link they must click before they can log in.
6. **Password resets** work automatically — the "Forgot password?" link on the login form sends a reset email via Supabase's built-in flow. No setup needed beyond what's already in this schema.
7. **Important — email sending limit**: Supabase's default built-in email service caps out at **2 emails per hour, total, across your whole project** (not per user) — this covers confirmation emails *and* password reset emails. If you're creating more than ~2 accounts an hour, or expect real password-reset volume, set up a custom SMTP provider: Authentication → Settings → SMTP Settings. Resend, SendGrid, and Mailtrap all have working free tiers (Mailtrap's free plan alone does 150/hour).

---

## 2. Backend — Hugging Face Spaces

This hosts the free AI Mentor (Chat, Roadmap, Resume Review, Skills, Coding, Jobs, Interview Simulator, Assessment Analysis).

1. Create a free account at [huggingface.co](https://huggingface.co) if you don't have one.
2. Click your profile → **New Space**.
   - **Space name**: anything, e.g. `careercompass-backend`
   - **License**: your choice
   - **Select the Space SDK**: **Docker**
   - **Space hardware**: CPU basic (free)
   - Visibility: Public or Private, your choice
3. Once created, you'll get a repo URL like `https://huggingface.co/spaces/YOUR-USERNAME/careercompass-backend`. Clone it:
   ```
   git clone https://huggingface.co/spaces/YOUR-USERNAME/careercompass-backend
   ```
4. Copy **everything inside this project's `backend/` folder** (including the hidden `Dockerfile` and `.dockerignore`) into that cloned repo folder — the `Dockerfile`, `README.md`, `app.py`, `requirements.txt`, `models/`, `routes/`, `prompts/`, `utils/`, everything.
5. Commit and push:
   ```
   git add .
   git commit -m "Deploy CareerCompass backend"
   git push
   ```
6. The Space will start building automatically — click the "Logs" tab to watch it. First build downloads the ~1GB model, so it can take several minutes. Once it shows "Running," your API is live at:
   ```
   https://YOUR-USERNAME-careercompass-backend.hf.space
   ```
   (Note the URL format — it's your username and Space name joined with a dash, not a slash.)
7. Test it: open `https://YOUR-USERNAME-careercompass-backend.hf.space/docs` in a browser — you should see the FastAPI interactive docs listing all the endpoints (`/chat`, `/roadmap`, `/resume`, etc.).
8. (Optional) For live job listings in the Job Recommendation feature: in your Space, go to **Settings → Variables and secrets** → add a **secret** named `JOOBLE_API_KEY` with a free key from [jooble.org/api/about](https://jooble.org/api/about).
9. Leave `ALLOWED_ORIGINS` unset for now — you'll come back and set it in step 4, once you know your frontend's URL.

---

## 3. Frontend — Vercel

1. Push this whole project to a GitHub repo (if it isn't already).
2. Go to [vercel.com](https://vercel.com) → New Project → import that GitHub repo.
3. Vercel should auto-detect Vite. Before deploying, add these **Environment Variables** (Project Settings → Environment Variables):
   | Name | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | your Supabase Project URL from step 1 |
   | `VITE_SUPABASE_ANON_KEY` | your Supabase anon key from step 1 |
   | `VITE_MENTOR_API_URL` | your Hugging Face Space URL from step 2 (e.g. `https://YOUR-USERNAME-careercompass-backend.hf.space`) |
4. Click Deploy. Once it's live, you'll get a URL like `https://your-app.vercel.app`.

---

## 4. Connect the backend to the live frontend

Now that you know your real frontend URL, go back to Hugging Face:

1. Open your Space → **Settings → Variables and secrets**.
2. Add a variable (not secret) named `ALLOWED_ORIGINS` with your Vercel URL as the value, e.g.:
   ```
   https://your-app.vercel.app
   ```
   (Comma-separate multiple URLs if you have more than one, e.g. a custom domain too.)
3. The Space will restart automatically. Once it's back up, CORS will allow real requests from your live site — without this step, the browser will silently block every AI Mentor request from the deployed frontend, even though everything else works.

---

## Quick sanity check after deploying

- Visit your Vercel URL → you should land on the login/role-picker page.
- Click "Continue as guest" → take the Career Test → should work end-to-end (this part never touched Supabase or the backend).
- Sign up as a Student → should create a real account (check Supabase → Table Editor → `profiles` to confirm the row appeared).
- Open the AI Mentor tab → send a chat message → should get a real reply from your Hugging Face Space within a few seconds.

If any of these fail, check: browser console for the exact error, Supabase logs (Logs → API) for auth/database issues, and your Hugging Face Space's "Logs" tab for backend issues.
