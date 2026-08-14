import time
import streamlit as st
import pdfplumber
from docx import Document
from api import resume_assistant

from sidebar import sidebar

sidebar()

st.title("📄 Resume Assistant")

def extract_resume(file):

    if file.name.endswith(".txt"):
        return file.read().decode("utf-8")

    elif file.name.endswith(".pdf"):

        text = ""

        with pdfplumber.open(file) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"

        return text

    elif file.name.endswith(".docx"):

        doc = Document(file)

        return "\n".join(
            p.text for p in doc.paragraphs
        )

    return ""

if "resume_chat" not in st.session_state:
    st.session_state.resume_chat=[]

for msg in st.session_state.resume_chat:

    with st.chat_message(msg["role"]):

        st.markdown(msg["content"])

prompt=st.chat_input("Paste your resume or ask a question...")

uploaded_file = st.file_uploader(
    "Upload Resume",
    type=["pdf", "docx", "txt"]
)

if prompt:

    st.session_state.resume_chat.append({
        "role":"user",
        "content":prompt
    })

    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):

        with st.spinner("Analyzing Resume..."):

            resume_text = ""

            if uploaded_file:
                resume_text = extract_resume(uploaded_file)

            question = f"""
            Resume:

            {resume_text}

            User Request:

            {prompt}
            """

            result = resume_assistant(question)

            answer = result.get("answer", "No response.")

            placeholder = st.empty()

            text = ""

            for word in answer.split():

                text += word + " "

                placeholder.markdown(text)

                time.sleep(0.02)

    st.session_state.resume_chat.append({
        "role":"assistant",
        "content":answer
    })