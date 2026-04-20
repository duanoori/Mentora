"""
Mentora AI Module
Handles Gemini API integration with conversation context
"""

import os
import google.generativeai as genai
from dotenv import load_dotenv
from typing import List, Dict

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel(
    model_name="gemini-1.5-flash",  # Updated to stable model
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
        role = "You" if msg["role"] == "user" else "Mentora"
        formatted += f"{role}: {msg['content']}\n\n"
    
    return formatted

def get_ai_response_with_context(context: List[Dict[str, str]]) -> str:
    """
    Get AI response using conversation context.
    context format: [{"role": "user/assistant", "content": "..."}]
    """
    try:
        # Prepare full prompt with context
        context_text = format_context_for_ai(context)
        current_user_message = context[-1]["content"] if context and context[-1]["role"] == "user" else ""
        
        full_prompt = f"{context_text}Now respond to this message:\n\n**Current question:** {current_user_message}"
        
        # Generate response
        response = model.generate_content(full_prompt)
        return response.text.strip()
    
    except Exception as e:
        print(f"AI generation error: {e}")
        return "I'm having trouble processing that right now. Could you try rephrasing your question?"