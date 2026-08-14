from fastapi import APIRouter
from pydantic import BaseModel
from models.model import roadmap_assistant

router = APIRouter()

class RoadmapRequest(BaseModel):
    career: str
    experience: str
    duration: str

@router.post("/roadmap")
def roadmap(request: RoadmapRequest):

    question = f"""
    Career Goal: {request.career}
    Experience Level: {request.experience}
    Available Time: {request.duration}

    Create a complete learning roadmap.
    """

    answer = roadmap_assistant(question)

    return {
        "answer": answer
    }