from fastapi import APIRouter
from pydantic import BaseModel

from models.model import job_recommendation
from utils.job_search import search_jobs

router = APIRouter()


class JobRequest(BaseModel):
    role: str
    location: str
    experience: str
    skills: str
    job_type: str


@router.post("/jobs")
def jobs(request: JobRequest):

    # AI Recommendation
    ai_response = job_recommendation(
        f"""
        Role: {request.role}
        Location: {request.location}
        Experience: {request.experience}
        Skills: {request.skills}
        Job Type: {request.job_type}
        """
    )

    # Live Jobs
    keywords = f"{request.role} {request.skills} {request.job_type}"

    live_jobs = search_jobs(
        keywords,
        request.location
    )

    return {
        "recommendation": ai_response,
        "jobs": live_jobs
    }