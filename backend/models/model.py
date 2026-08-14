from transformers import AutoTokenizer, AutoModelForCausalLM
import torch

MODEL_NAME = "Qwen/Qwen2.5-0.5B-Instruct"

print("Loading model...")

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    torch_dtype=torch.float32
)

model.to("cpu")

print("Model loaded.")

# Global chat history
chat_history = []


def generate_response(system_prompt, user_question):

    messages = [
        {
            "role": "system",
            "content": system_prompt
        },
        {
            "role": "user",
            "content": user_question
        }
    ]

    text = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )

    inputs = tokenizer(text, return_tensors="pt").to(model.device)

    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=300,
            do_sample=False
        )

    generated = outputs[0][inputs["input_ids"].shape[1]:]

    return tokenizer.decode(generated, skip_special_tokens=True).strip()


def run_chat(messages, max_tokens=300):

    text = tokenizer.apply_chat_template(
        messages,
        tokenize=False,
        add_generation_prompt=True
    )

    inputs = tokenizer(
        text,
        return_tensors="pt"
    ).to(model.device)

    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=max_tokens,
            do_sample=False
        )

    generated = outputs[0][inputs["input_ids"].shape[1]:]

    return tokenizer.decode(
        generated,
        skip_special_tokens=True
    ).strip()





from prompts.Career import CAREER_PROMPT

def career_guidance(question):
    return run_chat([
        {"role": "system", "content": CAREER_PROMPT},
        {"role": "user", "content": question}
    ])






from prompts.Interview import INTERVIEW_PROMPT


from prompts.interview_question import QUESTION_PROMPT

def interview_question(role, experience, difficulty, previous_questions):

    prompt = QUESTION_PROMPT.format(
        role=role,
        experience=experience,
        difficulty=difficulty
    )

    messages = [
        {
            "role": "system",
            "content": prompt
        }
    ]

    if previous_questions:
        messages.append(
            {
                "role": "assistant",
                "content":
                "Questions already asked:\n"
                + "\n".join(previous_questions)
            }
        )

    return run_chat(messages, 120)


from prompts.interview_evaluation import EVALUATION_PROMPT

def interview_evaluator(role, question, answer):

    messages = [

        {
            "role": "system",
            "content": EVALUATION_PROMPT
        },

        {
            "role": "user",
            "content": f"""
Role:
{role}

Question:
{question}

Candidate Answer:
{answer}
"""
        }

    ]

    return run_chat(messages, 250)


from prompts.interview_report import REPORT_PROMPT

def interview_report(session):

    history = ""

    for ans in session["answers"]:

        history += f"""
Question {ans["question_no"]}

Score:
{ans["score"]}

Answer:
{ans["answer"]}

"""

    messages = [

        {
            "role":"system",
            "content":REPORT_PROMPT
        },

        {
            "role":"user",
            "content":history
        }

    ]

    return run_chat(messages,350)


from prompts.job_recommendation import JOB_PROMPT

def job_recommendation(question):
    return generate_response(JOB_PROMPT, question)





from prompts.Resume import RESUME_PROMPT

def resume_assistant(question):
    return generate_response(RESUME_PROMPT, question)





from prompts.Roadmap import ROADMAP_PROMPT

def roadmap_assistant(question):
    return generate_response(ROADMAP_PROMPT, question)





from prompts.Skill import SKILL_PROMPT

def skill_assistant(question):
    return generate_response(SKILL_PROMPT, question)





from prompts.coding import CODING_PROMPT

def coding_assistant(question):
    return generate_response(CODING_PROMPT, question)


from prompts.AssessmentAnalysis import ASSESSMENT_ANALYSIS_PROMPT

def assessment_analysis(question):
    # Uses run_chat (not generate_response) so we can raise max_tokens above
    # the default 300 — a 5-section report needs more room than a quick answer.
    return run_chat([
        {"role": "system", "content": ASSESSMENT_ANALYSIS_PROMPT},
        {"role": "user", "content": question}
    ], 700)