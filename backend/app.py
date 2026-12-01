from dotenv import load_dotenv
load_dotenv()

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from fastapi.openapi.docs import get_swagger_ui_html

from routes.chat import router
from routes.Career import router as career_router
from routes.Roadmap import router as roadmap_router
from routes.job_recommendation import router as job_router
from routes.Resume import router as resume_router
from routes.Skill import router as skill_router
from routes.Interview import router as interview_router
from routes.coding import router as coding_router
from routes.AssessmentAnalysis import router as assessment_analysis_router


app = FastAPI(
    title="FuturePath AI",
    description="AI Career Guidance Platform",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "CareerCompass API is running",
        "status": "success"
    }


# CORS — without this, the browser blocks every request the React app (CareerCompass)
# makes to this API, since they run on different origins. Localhost is always allowed
# for local dev; add your deployed frontend's URL via the ALLOWED_ORIGINS env var
# (comma-separated) once you host it — e.g. ALLOWED_ORIGINS=https://your-app.vercel.app
_extra_origins = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        *_extra_origins,
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# app = FastAPI(
#     title="FuturePath AI",
#     docs_url=None,
#     redoc_url=None
# )

# app.mount("/static", StaticFiles(directory="static"), name="static")


# @app.get("/docs", include_in_schema=False)
# async def custom_docs():

#     html = get_swagger_ui_html(
#         openapi_url=app.openapi_url,
#         title="FuturePath AI Documentation"
#     )

#     page = html.body.decode()

#     page = page.replace(
#         "</head>",
#         '<link rel="stylesheet" href="/static/swagger.css"></head>'
#     )

#     return HTMLResponse(page)

app.include_router(router, tags=["Chat"])
app.include_router(career_router, tags=["Career Guidance"])
app.include_router(roadmap_router, tags=["Roadmap Assistant"])
app.include_router(job_router, tags=["Job Recommendation"])
app.include_router(resume_router, tags=["Resume Analyser"])
app.include_router(skill_router, tags=["Skills Assistant"])
app.include_router(interview_router, tags=["Interview Assistant"])
app.include_router(coding_router, tags=["Coding Assistant"])
app.include_router(assessment_analysis_router, tags=["Assessment Analysis"])




# uvicorn app:app --reload
# http://127.0.0.1:8000/docs
