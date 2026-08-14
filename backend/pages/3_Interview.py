import streamlit as st
from api import start_interview, answer_interview, end_interview
from sidebar import sidebar

sidebar()

st.title("🧠 AI Interview")

# ---------------- Session ----------------

if "started" not in st.session_state:
    st.session_state.started = False

if "session_id" not in st.session_state:
    st.session_state.session_id = ""

if "question" not in st.session_state:
    st.session_state.question = ""

if "messages" not in st.session_state:
    st.session_state.messages = []

# ---------------- Start Interview ----------------

if not st.session_state.started:

    with st.container():

        role = st.text_input(
            "💼 Job Role",
            placeholder="Python Developer"
        )

        experience = st.selectbox(
            "Experience",
            ["Fresher", "1 Year", "2 Years", "3+ Years"]
        )

        difficulty = st.selectbox(
            "Difficulty",
            ["Easy", "Medium", "Hard"]
        )

        session = st.text_input(
            "Session ID",
            value="session001"
        )

        if st.button("🚀 Start Interview", use_container_width=True):

            result = start_interview({
                "session_id": session,
                "role": role,
                "experience": experience,
                "difficulty": difficulty
            })

            st.session_state.started = True
            st.session_state.session_id = session
            st.session_state.question = result["question"]

            st.session_state.messages = [
                {
                    "role": "assistant",
                    "content": result["question"]
                }
            ]

            st.rerun()

# ---------------- Interview Chat ----------------

else:

    for msg in st.session_state.messages:

        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])

    user_answer = st.chat_input("Type your answer...")

    if user_answer:

        st.session_state.messages.append({
            "role": "user",
            "content": user_answer
        })

        with st.chat_message("user"):
            st.markdown(user_answer)

        with st.chat_message("assistant"):

            with st.spinner("Evaluating..."):

                result = answer_interview({
                    "session_id": st.session_state.session_id,
                    "answer": user_answer
                })

        # Interview Finished
        if result["completed"]:

            report = end_interview(
                st.session_state.session_id
            )

            st.success("🎉 Interview Completed")

            st.json(report)

            st.session_state.started = False
            st.session_state.messages = []

        else:

            next_question = result["next_question"]

            st.session_state.messages.append({
                "role": "assistant",
                "content": next_question
            })

            st.rerun()