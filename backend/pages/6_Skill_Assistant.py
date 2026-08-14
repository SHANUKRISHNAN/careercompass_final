import time
import streamlit as st
from api import skill_assistant

from sidebar import sidebar

sidebar()

st.title("🧠 Skill Assistant")

st.caption("Ask anything about technical skills.")

if "skill_chat" not in st.session_state:
    st.session_state.skill_chat = []

for msg in st.session_state.skill_chat:

    with st.chat_message(msg["role"]):

        st.markdown(msg["content"])

prompt = st.chat_input("Ask about any skill...")

if prompt:

    st.session_state.skill_chat.append({
        "role": "user",
        "content": prompt
    })

    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):

        with st.spinner("Thinking..."):

            answer = skill_assistant(prompt)

            placeholder = st.empty()

            text = ""

            for word in answer.split():

                text += word + " "

                placeholder.markdown(text)

                time.sleep(0.02)

    st.session_state.skill_chat.append({
        "role": "assistant",
        "content": answer
    })