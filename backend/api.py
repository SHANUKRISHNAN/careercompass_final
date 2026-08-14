import requests

BASE_URL = "http://127.0.0.1:8000"


# --------------------------
# Career Guidance
# --------------------------

def career_guidance(data):
    response = requests.post(
        f"{BASE_URL}/career",
        json=data
    )
    return response.json()


# --------------------------
# Resume
# --------------------------

def resume_assistant(question):
    response = requests.post(
        f"{BASE_URL}/resume",
        json={
            "question": question
        }
    )
    return response.json()


# --------------------------
# Job Recommendation
# --------------------------

def job_recommendation(question):
    response = requests.post(
        f"{BASE_URL}/job",
        json={
            "question": question
        }
    )
    return response.json()


# --------------------------
# Roadmap
# --------------------------

def roadmap(question):
    response = requests.post(
        f"{BASE_URL}/roadmap",
        json={
            "question": question
        }
    )
    return response.json()


# --------------------------
# Skills
# --------------------------

def skill_assistant(question):
    response = requests.post(
        f"{BASE_URL}/skill",
        json={
            "question": question
        }
    )
    return response.json()


# --------------------------
# Coding
# --------------------------

def coding_assistant(question):
    response = requests.post(
        f"{BASE_URL}/coding",
        json={
            "question": question
        }
    )
    return response.json()


# --------------------------
# Interview
# --------------------------

def start_interview(data):
    response = requests.post(
        f"{BASE_URL}/interview/start",
        json=data
    )
    return response.json()


def answer_interview(data):
    response = requests.post(
        f"{BASE_URL}/interview/answer",
        json=data
    )
    return response.json()


def end_interview(session_id):
    response = requests.get(
        f"{BASE_URL}/interview/end/{session_id}"
    )
    return response.json()