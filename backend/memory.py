"""
Mentora Chat Memory Manager
File-based conversation memory system
"""

import json
import os
from typing import List, Dict, Any
from pathlib import Path

MEMORY_FILE = Path("chat_memory.json")
MAX_MEMORY_SIZE = 50  # Keep last 50 messages
CONTEXT_WINDOW = 10  # Send last 10 messages to AI

def load_memory() -> List[Dict[str, str]]:
    """Load conversation memory from JSON file safely."""
    if not MEMORY_FILE.exists():
        return []
    
    try:
        with open(MEMORY_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
            if isinstance(data, list):
                return data[-MAX_MEMORY_SIZE:]  # Trim to max size
            return []
    except (json.JSONDecodeError, IOError):
        print("Warning: Corrupted memory file, starting fresh.")
        return []

def save_memory(messages: List[Dict[str, str]]) -> bool:
    """Save conversation memory to JSON file safely."""
    try:
        # Ensure directory exists
        MEMORY_FILE.parent.mkdir(parents=True, exist_ok=True)
        
        # Trim to max size
        trimmed_messages = messages[-MAX_MEMORY_SIZE:]
        
        with open(MEMORY_FILE, 'w', encoding='utf-8') as f:
            json.dump(trimmed_messages, f, ensure_ascii=False, indent=2)
        return True
    except Exception as e:
        print(f"Error saving memory: {e}")
        return False

def append_message(messages: List[Dict[str, str]], role: str, content: str) -> List[Dict[str, str]]:
    """Append new message to memory."""
    new_message = {"role": role, "content": content.strip()}
    messages.append(new_message)
    return messages

def get_context(messages: List[Dict[str, str]]) -> List[Dict[str, str]]:
    """Get recent messages for AI context (last N exchanges)."""
    if len(messages) == 0:
        return []
    
    # Take last 10 messages (5 exchanges max)
    recent = messages[-CONTEXT_WINDOW:]
    
    # Ensure we have balanced context (don't start mid-conversation)
    if len(recent) % 2 == 1 and recent[-1]["role"] == "user":
        recent = recent[:-1]  # Remove last user message to balance
    
    return recent