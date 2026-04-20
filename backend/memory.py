"""
Mentora Chat Memory Manager - EXTRA SAFETY
File-based conversation memory system
"""

import json
import os
from typing import List, Dict, Any
from pathlib import Path

MEMORY_FILE = Path("chat_memory.json")
MAX_MEMORY_SIZE = 50
CONTEXT_WINDOW = 10

def load_memory() -> List[Dict[str, str]]:
    """Load conversation memory from JSON file safely."""
    if not MEMORY_FILE.exists():
        return []
    
    try:
        with open(MEMORY_FILE, 'r', encoding='utf-8') as f:
            raw_data = f.read().strip()
            if not raw_data:
                return []
            
            data = json.loads(raw_data)
            
            # Validate data structure
            if isinstance(data, list):
                # Filter valid messages only
                valid_messages = []
                for item in data:
                    if isinstance(item, dict) and "role" in item and "content" in item:
                        valid_messages.append({
                            "role": str(item["role"]),
                            "content": str(item["content"])
                        })
                
                return valid_messages[-MAX_MEMORY_SIZE:]
            return []
            
    except (json.JSONDecodeError, IOError, TypeError) as e:
        print(f"Warning: Memory load error ({e}), starting fresh.")
        # Delete corrupted file
        try:
            MEMORY_FILE.unlink(missing_ok=True)
        except:
            pass
        return []

def save_memory(messages: List[Dict[str, str]]) -> bool:
    """Save conversation memory to JSON file safely."""
    try:
        MEMORY_FILE.parent.mkdir(parents=True, exist_ok=True)
        
        trimmed_messages = messages[-MAX_MEMORY_SIZE:]
        
        with open(MEMORY_FILE, 'w', encoding='utf-8') as f:
            json.dump(trimmed_messages, f, ensure_ascii=False, indent=2)
        return True
    except Exception:
        return False

def append_message(messages: List[Dict[str, str]], role: str, content: str) -> List[Dict[str, str]]:
    """Append new message to memory."""
    new_message = {
        "role": role, 
        "content": content.strip()[:2000]  # Truncate very long messages
    }
    messages.append(new_message)
    return messages

def get_context(messages: List[Dict[str, str]]) -> List[Dict[str, str]]:
    """Get recent messages for AI context."""
    if len(messages) == 0:
        return []
    
    recent = messages[-CONTEXT_WINDOW:]
    
    # Balance context (end with user message)
    if len(recent) % 2 == 0:
        recent = recent[:-1] if recent[-1]["role"] == "assistant" else recent
    
    return recent