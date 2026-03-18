from flask import Flask, request, jsonify
import requests
import json

app = Flask(__name__)

OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "mistral"   # ⚠️ lowercase

SYSTEM_PROMPT = """You are an automotive vehicle support assistant...
Return output in JSON format."""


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
    return {"error": "Invalid response from model"}


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json
    user_issue = data.get("issue", "")

    prompt = f"{SYSTEM_PROMPT}\nUser issue:\n{user_issue}"

    try:
        output = ask_ollama(prompt)
        parsed = parse_json(output)
        return jsonify(parsed)
    except Exception as e:
        return jsonify({"error": str(e)})


if __name__ == "__main__":
    app.run(debug=True)