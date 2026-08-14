from fastapi import APIRouter
from pydantic import BaseModel
from models.model import coding_assistant

router = APIRouter()

class CodingRequest(BaseModel):
    question: str

@router.post("/coding")
def coding(request: CodingRequest):
    answer = coding_assistant(request.question)
    return {
        "answer": answer
    }