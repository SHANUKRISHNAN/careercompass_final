import streamlit as st

# -----------------------------
# Page Config
# -----------------------------

st.set_page_config(
    page_title="FuturePath AI",
    page_icon="🤖",
    layout="wide"
)

# -----------------------------
# Load CSS
# -----------------------------

with open("styles/style.css") as f:
    st.markdown(
        f"<style>{f.read()}</style>",
        unsafe_allow_html=True
    )

# -----------------------------
# Sidebar
# -----------------------------

with st.sidebar:

    st.title("🤖 FuturePath AI")

    st.markdown("---")

    st.success("AI Career Assistant")

    st.markdown("""
### Navigation

🏠 Home

🎯 Career Guidance

📄 Resume Assistant

💼 Job Recommendation

🛣️ Roadmap

💡 Skill Assistant

💻 Coding Assistant

🧠 Interview Assistant
""")

    st.markdown("---")

    st.caption("Version 1.0")

# -----------------------------
# Hero
# -----------------------------

col1,col2=st.columns([3,1])

with col1:

    st.title("🚀 FuturePath AI")

    st.write(
        """
Your intelligent AI-powered career companion.

FuturePath AI helps students and professionals with:

- Career Guidance
- Resume Building
- Job Recommendations
- Interview Preparation
- Coding Help
- Learning Roadmaps
- Skill Suggestions
"""
    )

    st.markdown(
        """
<div class="card">

<h3>✨ What can FuturePath AI do?</h3>

✔ Career Guidance

✔ AI Resume Review

✔ Technical Interview

✔ Coding Assistant

✔ Personalized Roadmaps

✔ Skill Development

✔ Job Recommendation

</div>
""",
        unsafe_allow_html=True
    )

with col2:

    st.metric("AI Tools","7")

    st.metric("FastAPI","Connected")

    st.metric("Status","🟢 Online")

# -----------------------------
# Features
# -----------------------------

st.markdown("## Explore Features")

c1,c2,c3=st.columns(3)

with c1:

    st.markdown("""
<div class="card">

## 🎯 Career Guidance

Discover the best career path based on your education,
skills and goals.

</div>
""",unsafe_allow_html=True)

with c2:

    st.markdown("""
<div class="card">

## 📄 Resume Assistant

Improve your resume using AI.

</div>
""",unsafe_allow_html=True)

with c3:

    st.markdown("""
<div class="card">

## 💼 Job Recommendation

Find jobs that match your skills.

</div>
""",unsafe_allow_html=True)

st.write("")

c4,c5,c6=st.columns(3)

with c4:

    st.markdown("""
<div class="card">

## 🛣️ Roadmap

Generate a complete learning roadmap.

</div>
""",unsafe_allow_html=True)

with c5:

    st.markdown("""
<div class="card">

## 💻 Coding

Solve coding problems with AI.

</div>
""",unsafe_allow_html=True)

with c6:

    st.markdown("""
<div class="card">

## 🎤 Interview

Practice technical interviews.

</div>
""",unsafe_allow_html=True)

# -----------------------------
# Footer
# -----------------------------

st.markdown("---")

st.caption("© 2026 FuturePath AI • Powered by FastAPI + Streamlit + Qwen")


#   streamlit run home.py