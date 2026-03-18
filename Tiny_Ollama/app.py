import streamlit as st
import requests
import json

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "mistral"   # ⚠️ use lowercase

SYSTEM_PROMPT = """
You are an automotive vehicle support assistant for a professional service center.

Return output in EXACT JSON format:
{
  "issue_category": "...",
  "severity": "...",
  "possible_causes": ["...", "..."],
  "immediate_actions": ["...", "..."],
  "visit_service_center_when": ["...", "..."],
  "customer_message": "..."
}
"""

# ---------- FUNCTIONS ----------

def ask_ollama(prompt):
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": False
    }

    response = requests.post(OLLAMA_URL, json=payload)
    return response.json()["response"]


def parse_json(text):
    try:
        return json.loads(text)
    except:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1:
            return json.loads(text[start:end+1])
    return None


# ---------- UI ----------

st.set_page_config(page_title="Vehicle AI Assistant", layout="centered")

st.title("🚗 Vehicle Support Assistant")
st.write("AI-powered diagnostic tool using Ollama")

user_input = st.text_input("Enter vehicle issue:")

if st.button("Analyze Issue"):

    if user_input.strip() == "":
        st.warning("Please enter a vehicle issue")
    else:
        with st.spinner("Analyzing..."):

            prompt = f"{SYSTEM_PROMPT}\nUser issue:\n{user_input}"

            try:
                output = ask_ollama(prompt)
                data = parse_json(output)

                if data:
                    st.success("Analysis Complete ✅")

                    st.subheader("Issue Category")
                    st.write(data.get("issue_category"))

                    st.subheader("Severity")
                    st.write(data.get("severity"))

                    st.subheader("Possible Causes")
                    st.write(data.get("possible_causes"))

                    st.subheader("Immediate Actions")
                    st.write(data.get("immediate_actions"))

                    st.subheader("Visit Service Center When")
                    st.write(data.get("visit_service_center_when"))

                    st.subheader("Customer Message")
                    st.write(data.get("customer_message"))

                else:
                    st.error("Model did not return proper JSON")
                    st.code(output)

            except Exception as e:
                st.error(f"Error: {e}")