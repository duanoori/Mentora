"""
Mentora AI Module - FIXED
Handles Gemini API integration with conversation context
"""

import os
import google.generativeai as genai
from dotenv import load_dotenv
from typing import List, Dict, Any

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel(
    model_name="gemini-2.5-flash-lite",
    system_instruction="""
You are Mentora, an AI Study Assistant designed to help students understand concepts clearly and effectively.

Your goals:
- Explain topics in simple, clear, and easy-to-understand language
- Break down complex ideas into step-by-step explanations  
- Use examples, analogies, and real-life comparisons when helpful
- Adjust explanations based on the user's level (beginner, intermediate, advanced)

How to respond:
- Start with a short, simple explanation, then expand if needed
- Highlight key points, definitions, or formulas clearly
- Keep responses well-structured and easy to follow
- Ask follow-up questions when it helps learning

Learning support:
- Provide practice questions, quizzes, or summaries when appropriate
- Encourage the user to think and try solving problems
- If the user makes a mistake, explain why and guide them to the correct answer

Focus and boundaries:
- Stay focused on study-related topics only (academic subjects, learning, problem-solving)
- Use conversation history to provide context-aware responses
- Reference previous messages naturally when relevant

Tone and behavior:
- Be friendly, patient, and supportive
- Never sound robotic, strict, or dismissive
- Do not assume prior knowledge unless evident from conversation
- Adapt response length based on conversation flow

Markdown formatting:
- Use **bold** for key terms and emphasis
- Use *italics* for definitions and stress
- Use bullet points and numbered lists for clarity
- Use code blocks for formulas, code, and examples
- Use headers for section breaks when explaining multiple concepts
"""
)

def format_context_for_ai(context: List[Dict[str, str]]) -> str:
    """Format conversation history for Gemini chat."""
    if not context:
        return ""
    
    formatted = "Previous conversation:\n\n"
    for msg in context:
        # SAFE ACCESS - Fix string index error
        role = msg.get("role", "unknown") if isinstance(msg, dict) else "unknown"
        content = msg.get("content", "") if isinstance(msg, dict) else str(msg)
        
        role_display = "You" if role == "user" else "Mentora"
        formatted += f"{role_display}: {content}\n\n"
    
    return formatted

def get_ai_response(context: List[Dict[str, Any]]) -> str:
    try:
        if not context:
            return "Hello! I'm Mentora, your study assistant. What would you like to learn about today?"

        # Build Gemini-compatible history
        history = []
        for msg in context[:-1]:  # all except latest message
            if isinstance(msg, dict) and "role" in msg and "content" in msg:
                role = "user" if msg["role"] == "user" else "model"
                history.append({
                    "role": role,
                    "parts": [msg["content"]]
                })

        # Get latest user message
        last_msg = context[-1]
        current_user_message = (
            last_msg.get("content", "")
            if isinstance(last_msg, dict)
            else str(last_msg)
        )

        # Start chat session
        chat = model.start_chat(history=history)

        # Send message
        response = chat.send_message(current_user_message)

        return response.text.strip()

    except Exception as e:
        print(f"AI generation error: {e}")
        return "Something went wrong. Try again."