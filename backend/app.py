from flask import Flask, request, jsonify
from flask_cors import CORS
from ai import get_ai_response
import json
import os

app = Flask(__name__)
CORS(app)

MEMORY_FILE = "chat_memory.json"


def load_memory():
    if not os.path.exists(MEMORY_FILE):
        return []

    try:
        with open(MEMORY_FILE, "r") as f:
            content = f.read().strip()
            if not content:
                return []
            return json.loads(content)
    except json.JSONDecodeError:
        return []


def save_memory(history):
    with open(MEMORY_FILE, "w") as f:
        json.dump(history, f, indent=2)


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    message = data.get("message", "")

    history = load_memory()

    # add user message
    history.append({"role": "user", "content": message})

    # get AI response using full history
    response = get_ai_response(history)

    # save assistant response
    history.append({"role": "assistant", "content": response})

    save_memory(history)

    return jsonify({"response": response})


@app.route("/history", methods=["GET"])
def history():
    return jsonify({"history": load_memory()})


if __name__ == "__main__":
    app.run(debug=True)