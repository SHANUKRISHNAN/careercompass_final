import streamlit as st

def sidebar():

    with st.sidebar:

        st.title("🤖 FuturePath AI")

        st.write("---")

        st.success("AI Career Platform")

        st.write("### Features")

        st.write("🎯 Career Guidance")
        st.write("📄 Resume Assistant")
        st.write("💼 Job Recommendation")
        st.write("🧠 Interview")
        st.write("🛣️ Roadmap")
        st.write("🚀 Skills")
        st.write("💻 Coding")

        st.write("---")

        st.info("Powered by FastAPI + Qwen2.5")