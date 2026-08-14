from fastapi import APIRouter
from pydantic import BaseModel
from models.model import skill_assistant

router = APIRouter()

class SkillRequest(BaseModel):
    career: str
    current_level: str
    current_skills: str
    goal: str

@router.post("/skills")
def skills(request: SkillRequest):

    question = f"""
    Career: {request.career}

    Current Level: {request.current_level}

    Current Skills: {request.current_skills}

    Goal: {request.goal}

    Suggest the skills I should learn next.
    """

    answer = skill_assistant(question)

    return {
        "answer": answer
    }