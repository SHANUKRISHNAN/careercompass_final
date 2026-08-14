import streamlit as st
import time
from streamlit_utils import typewriter

def typewriter(text, speed=0.02):

    placeholder = st.empty()

    output = ""

    for word in text.split():

        output += word + " "

        placeholder.markdown(output)

        time.sleep(speed)

    return output