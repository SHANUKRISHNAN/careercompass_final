---
title: CareerCompass AI Mentor Backend
emoji: 🧭
colorFrom: red
colorTo: yellow
sdk: docker
app_port: 7860
pinned: false
---

# CareerCompass AI Mentor Backend

FastAPI backend powering CareerCompass's AI Mentor (Chat, Roadmap, Resume Review,
Skills, Coding Help, Job Recommendations, Interview Simulator, and Assessment
Analysis), running a small local model (Qwen2.5-0.5B-Instruct) — no API key needed.

This Space is meant to be called by the CareerCompass frontend, not used directly.
Set `ALLOWED_ORIGINS` in this Space's settings (Settings → Variables and secrets)
to your deployed frontend's URL so it's allowed through CORS.

Optional: set `JOOBLE_API_KEY` (Settings → Variables and secrets, as a **secret**)
to enable live job listings in the Job Recommendation feature.
