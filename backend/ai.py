import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("gemini-pro")

def get_ai_response(message):
    try:
        prompt = f"""
You are Mentora, a helpful study assistant for students.
Explain things clearly, step by step, in simple language.

User: {message}
"""

        response = model.generate_content(prompt)
        return response.text

    except Exception as e:
        return "Error: Unable to get response from AI."