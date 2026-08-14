import time
import streamlit as st
from api import coding_assistant

from sidebar import sidebar

sidebar()

st.title("💻 Coding Assistant")

st.caption("Python • SQL • Java • C++ • JavaScript")

if "coding_chat" not in st.session_state:
    st.session_state.coding_chat = []

for msg in st.session_state.coding_chat:

    with st.chat_message(msg["role"]):

        st.markdown(msg["content"])

prompt = st.chat_input("Ask a coding question...")

if prompt:

    st.session_state.coding_chat.append({
        "role": "user",
        "content": prompt
    })

    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):

        with st.spinner("Writing code..."):

            answer = coding_assistant(prompt)

            placeholder = st.empty()

            text = ""

            for word in answer.split():

                text += word + " "

                placeholder.markdown(text)

                time.sleep(0.02)

    st.session_state.coding_chat.append({
        "role": "assistant",
        "content": answer
    })