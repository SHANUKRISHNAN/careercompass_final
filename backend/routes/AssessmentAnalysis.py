from fastapi import APIRouter
from pydantic import BaseModel
from typing import Dict, List, Optional

from models.model import assessment_analysis

router = APIRouter()


class CareerMatch(BaseModel):
    name: str
    match: float


class AssessmentAnalysisRequest(BaseModel):
    scores: Optional[Dict[str, float]] = None
    career_matches: Optional[List[CareerMatch]] = None
    course_matches: Optional[List[CareerMatch]] = None
    advanced_career_traits: Optional[Dict[str, float]] = None
    advanced_course_traits: Optional[Dict[str, float]] = None


@router.post("/assessment-analysis")
def analyze_assessment(request: AssessmentAnalysisRequest):

    parts = []

    if request.scores:
        score_str = ", ".join(f"{k}: {v}%" for k, v in request.scores.items())
        parts.append(f"Skill scores: {score_str}")

    if request.career_matches:
        matches_str = ", ".join(f"{m.name} ({m.match}% match)" for m in request.career_matches)
        parts.append(f"Top career matches: {matches_str}")

    if request.course_matches:
        matches_str = ", ".join(f"{m.name} ({m.match}% match)" for m in request.course_matches)
        parts.append(f"Top course/study matches: {matches_str}")

    if request.advanced_career_traits:
        traits_str = ", ".join(f"{k}: {v}%" for k, v in request.advanced_career_traits.items())
        parts.append(f"Advanced analysis — career-related trait scores: {traits_str}")

    if request.advanced_course_traits:
        traits_str = ", ".join(f"{k}: {v}%" for k, v in request.advanced_course_traits.items())
        parts.append(f"Advanced analysis — course-related trait scores: {traits_str}")

    if not parts:
        return {"error": "No assessment data provided."}

    question = "Here is my assessment data:\n\n" + "\n".join(parts) + "\n\nAnalyze my results."

    answer = assessment_analysis(question)

    return {
        "analysis": answer
    }
