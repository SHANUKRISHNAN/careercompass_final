from fastapi import APIRouter
from pydantic import BaseModel
from models.model import career_guidance

router = APIRouter()

class CareerRequest(BaseModel):
    education: str
    interests: str
    skills: str
    experience: str
    goal: str

@router.post("/career")
def career(request: CareerRequest):

    question = f"""
    Education: {request.education}

    Interests: {request.interests}

    Current Skills: {request.skills}

    Experience: {request.experience}

    Career Goal: {request.goal}

    Guide me according to this information.
    """

    answer = career_guidance(question)

    return {
        "answer": answer
    }