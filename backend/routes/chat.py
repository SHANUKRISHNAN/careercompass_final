import logging
from typing import List, Literal, Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from models.model import run_chat
from prompts.prompts import SYSTEM_PROMPT

logger = logging.getLogger(__name__)
router = APIRouter()


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    history: Optional[List[ChatMessage]] = None
    context: Optional[str] = Field(default=None, max_length=4000)


@router.post("/chat")
def chat(request: ChatRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=422, detail="Please enter a message.")

    system_prompt = SYSTEM_PROMPT

    if request.context:
        system_prompt += (
            "\n\nContext about this specific student. Use it naturally; "
            "do not simply repeat it back:\n"
            + request.context.strip()
        )

    messages = [{"role": "system", "content": system_prompt}]

    # Keep a bounded conversation window so the prompt does not grow forever.
    if request.history:
        messages.extend(
            [
                {"role": item.role, "content": item.content.strip()}
                for item in request.history[-10:]
                if item.content.strip()
            ]
        )

    messages.append({"role": "user", "content": question})

    try:
        answer = run_chat(messages, max_tokens=300)
    except Exception as exc:
        logger.exception("AI Mentor model inference failed")
        raise HTTPException(
            status_code=500,
            detail="The AI Mentor model could not generate a response. Check the backend terminal."
        ) from exc

    if not answer:
        answer = "I could not generate a response. Please try asking in a different way."

    return {"answer": answer}