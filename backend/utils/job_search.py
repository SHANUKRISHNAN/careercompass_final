import os
import requests

# Get a free key at https://jooble.org/api/about and set it as an env var —
# never hardcode API keys in source. See .env.example in backend/.
API_KEY = os.environ.get("JOOBLE_API_KEY", "")

ROLE_MAP = {
    "data science": "Data Scientist",
    "ml": "Machine Learning Engineer",
    "ai": "AI Engineer",
    "python": "Python Developer"
}


def search_jobs(role, location):
    if not API_KEY:
        return {"error": "JOOBLE_API_KEY is not set — live job listings are disabled. AI recommendations still work."}

    url = f"https://jooble.org/api/{API_KEY}"

    mapped_role = ROLE_MAP.get(role.lower(), role)

    payload = {
        "keywords": mapped_role,
        "location": location
    }

    response = requests.post(
        url,
        json=payload,
        headers={
            "Content-Type": "application/json"
        }
    )

    if response.status_code != 200:
        return {
            "error": response.text
        }

    data = response.json()

    jobs = []

    # NOTE: previously this hardcoded a filter that only kept jobs with
    # "data" or "scientist" in the title — meaning every search for any
    # other role silently returned zero live jobs. Removed; results are
    # now whatever Jooble actually returns for the searched role.
    for job in data.get("jobs", []):
        jobs.append({
            "title": job.get("title"),
            "company": job.get("company"),
            "location": job.get("location"),
            "salary": job.get("salary"),
            "apply_link": job.get("link")
        })

    return jobs
