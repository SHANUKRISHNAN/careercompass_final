import time
import streamlit as st
from api import job_recommendation

from sidebar import sidebar

sidebar()

st.title("💼 Job Recommendation")

if "job_chat" not in st.session_state:
    st.session_state.job_chat=[]

for msg in st.session_state.job_chat:

    with st.chat_message(msg["role"]):

        st.markdown(msg["content"])

prompt=st.chat_input("Describe yourself...")

if prompt:

    st.session_state.job_chat.append({
        "role":"user",
        "content":prompt
    })

    with st.chat_message("user"):
        st.markdown(prompt)

    with st.chat_message("assistant"):

        with st.spinner("Searching Jobs..."):

            answer=job_recommendation(prompt)

            placeholder = st.empty()

            text = ""

            for word in answer.split():

                text += word + " "

                placeholder.markdown(text)

                time.sleep(0.02)

    st.session_state.job_chat.append({
        "role":"assistant",
        "content":answer
    })