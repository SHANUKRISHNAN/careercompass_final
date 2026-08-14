import json
from fastapi import APIRouter
from pydantic import BaseModel

from models.model import interview_question
from models.model import interview_evaluator
from models.model import interview_report

router = APIRouter()

# Stores all interview sessions
interview_sessions = {}


# ----------------------------
# Request Models
# ----------------------------

class InterviewStart(BaseModel):
    session_id: str
    role: str
    experience: str
    difficulty: str


class InterviewAnswer(BaseModel):
    session_id: str
    answer: str


# ----------------------------
# Start Interview
# ----------------------------

@router.post("/interview/start")
def start_interview(request: InterviewStart):

    interview_sessions[request.session_id] = {


        "role": request.role,
        "experience": request.experience,
        "difficulty": request.difficulty,

        "question_no": 1,
        "max_questions": 10,
        "total_score": 0,
        "scores": [],
        "answers": []
    }

    session = interview_sessions[request.session_id]

    question = interview_question(
        request.role,
        request.experience,
        request.difficulty,
        []
    )

    session["current_question"] = question

    return {
        "session_id": request.session_id,
        "question_no": 1,
        "question": question,
        "remaining_questions": 9
    }


# ----------------------------
# Continue Interview
# ----------------------------

@router.post("/interview/answer")
def answer_interview(request: InterviewAnswer):

    if request.session_id not in interview_sessions:
        return {
            "error": "Interview session not found."
        }

    session = interview_sessions[request.session_id]


    

    ai_reply = interview_evaluator(

        session["role"],

        session["current_question"],

        request.answer

    )

    print("=" * 60)
    print(ai_reply)
    print("=" * 60)

    try:
        start = ai_reply.find("{")
        end = ai_reply.rfind("}") + 1

        if start == -1 or end == 0:
            return {
                "error": "AI returned invalid JSON.",
                "raw_response": ai_reply
            }

        data = json.loads(ai_reply[start:end])

        session["last_feedback"] = data.get("feedback", "")
        session["last_strengths"] = data.get("strengths", [])
        session["last_weaknesses"] = data.get("weaknesses", [])
        session["last_correct_answer"] = data.get("correct_answer", "")
    except Exception:
        return {
            "error":"AI returned invalid JSON.",
            "raw_response":ai_reply
        }

    current_question = session["current_question"]

    score = int(data.get("score", 0))

    session["scores"].append(score)
    session["total_score"] += score

    session["answers"].append({
        "question_no": session["question_no"],
        "question": current_question,
        "answer": request.answer,
        "score": score
    })

    previous_questions = [
        a["question"]
        for a in session["answers"]
    ]

    next_question = interview_question(
        session["role"],
        session["experience"],
        session["difficulty"],
        previous_questions
    )

    session["current_question"] = next_question

    # ----------------------------
    # Interview Finished
    # ----------------------------

    if session["question_no"] >= session["max_questions"]:

        report_json = interview_report(session)

        report_json = report_json.replace("```json", "")
        report_json = report_json.replace("```", "").strip()

        try:
            report = json.loads(report_json)
        except Exception:
            report = {
                "overall_score": session["total_score"],
                "average_score": round(
                    session["total_score"] / session["max_questions"], 2
                ),
                "grade": "N/A",
                "strengths": [],
                "weaknesses": [],
                "topics_to_improve": [],
                "performance_summary": "",
                "hiring_recommendation": "N/A"
            }

        report["completed"] = True
        report["answers"] = session["answers"]
        report["role"] = session["role"]
        report["experience"] = session["experience"]
        report["difficulty"] = session["difficulty"]
        report["total_questions"] = session["max_questions"]

        del interview_sessions[request.session_id]

        return report

    

    session["question_no"] += 1

    return {

        "completed": False,

        "question_no": session["question_no"],

        "correct_answer": data.get("correct_answer", ""),

        "next_question": next_question,

        "remaining_questions": session["max_questions"] - session["question_no"]

    }

    

# ----------------------------
# End Interview
# ----------------------------

@router.get("/interview/end/{session_id}")
def end_interview(session_id: str):

    if session_id not in interview_sessions:
        return {
            "error": "Interview session not found."
        }

    session = interview_sessions[session_id]

    average = 0

    if len(session["scores"]) > 0:
        average = session["total_score"] / len(session["scores"])

    # Same shape as the natural-completion report in /interview/answer, so the
    # frontend's report UI works correctly whether the interview finished
    # naturally at question 10 or was ended early by the candidate.
    result = {

        "role": session["role"],
        "experience": session["experience"],
        "difficulty": session["difficulty"],
        "questions_attempted": len(session["answers"]),
        "total_questions": session["max_questions"],

        "total_score": session["total_score"],
        "overall_score": session["total_score"],

        "average_score": round(average, 2),
        "grade": "N/A",

        "performance_summary": session.get("last_feedback", "") or "Interview ended early, before all questions were answered.",

        "strengths": session.get("last_strengths", []),

        "weaknesses": session.get("last_weaknesses", []),

        "hiring_recommendation": "N/A (ended early)",

        "answers": session["answers"],

        "completed": True

    }

    del interview_sessions[session_id]

    return result