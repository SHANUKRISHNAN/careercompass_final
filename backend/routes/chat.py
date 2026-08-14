from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

from models.model import run_chat
from prompts.prompts import SYSTEM_PROMPT

router = APIRouter()


class ChatMessage(BaseModel):
    role: str          # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    question: str
    history: Optional[List[ChatMessage]] = None   # prior turns, for real multi-turn memory
    context: Optional[str] = None                  # e.g. the student's assessment results


@router.post("/chat")
def chat(request: ChatRequest):

    system_prompt = SYSTEM_PROMPT
    if request.context:
        system_prompt += (
            "\n\nContext about this specific student (use it naturally, don't just repeat it back):\n"
            + request.context
        )

    messages = [{"role": "system", "content": system_prompt}]

    if request.history:
        messages += [{"role": m.role, "content": m.content} for m in request.history]

    messages.append({"role": "user", "content": request.question})

    answer = run_chat(messages)

    return {
        "answer": answer
    }
