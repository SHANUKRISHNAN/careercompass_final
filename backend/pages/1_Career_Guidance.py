import time
import streamlit as st
from api import career_guidance

from sidebar import sidebar

sidebar()

st.set_page_config(layout="wide")

st.title("🎯 Career Guidance")

st.caption("Ask anything about careers.")

def typewriter(text):

    placeholder = st.empty()

    output = ""

    for word in text.split():

        output += word + " "

        placeholder.markdown(output)

        time.sleep(0.02)

if "career_chat" not in st.session_state:
    st.session_state.career_chat=[]

for msg in st.session_state.career_chat:

    with st.chat_message(msg["role"]):

        st.markdown(msg["content"])

prompt=st.chat_input("Example: I completed BCA. Which career is best?")

if prompt:

    st.session_state.career_chat.append({
        "role":"user",
        "content":prompt
    })

    with st.chat_message("assistant"):

        with st.spinner("Thinking..."):

            result = career_guidance({
                "education": "",
                "interests": "",
                "skills": "",
                "experience": "",
                "goal": prompt
            })

        answer = result.get("answer", "No response received.")

        typewriter(answer)

    st.session_state.career_chat.append({
        "role":"assistant",
        "content":answer
    })



