from flask import Flask, request, jsonify
from flask_cors import CORS
from ai import get_ai_response

app = Flask(__name__)
CORS(app)

@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    message = data.get("message")

    return jsonify({
        "response": get_ai_response(message)
    })

if __name__ == "__main__":
    app.run(debug=True)