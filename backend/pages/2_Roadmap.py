import time
import streamlit as st
from api import roadmap
from streamlit_utils import typewriter

from sidebar import sidebar

sidebar()

st.title("🛣️ AI Roadmap Generator")

st.caption("Generate learning roadmaps for any career.")

if "roadmap_chat" not in st.session_state:
    st.session_state.roadmap_chat = []

for msg in st.session_state.roadmap_chat:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

prompt = st.chat_input("Example: Become an AI Engineer")

if prompt:

    st.session_state.roadmap_chat.append({
        "role": "user",
        "content": prompt
    })

    with st.chat_message("assistant"):

        with st.spinner("Generating Roadmap..."):

            result = roadmap(prompt)

            answer = result.get("answer", "No response received.")

        typewriter(answer)

    st.session_state.roadmap_chat.append({
        "role": "assistant",
        "content": answer
    })