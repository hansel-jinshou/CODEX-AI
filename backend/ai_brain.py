
import os
from openai import OpenAI

# Import personality from the backend package
from .personality import SYSTEM_PERSONALITY


# =====================================
# GROQ CONFIGURATION
# =====================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise RuntimeError(
        "Missing GROQ_API_KEY. "
        "Add it in Render Environment Variables."
    )


client = OpenAI(
    api_key=GROQ_API_KEY,
    base_url="https://api.groq.com/openai/v1"
)


MODEL = "llama-3.3-70b-versatile"


# =====================================
# AI RESPONSE GENERATION
# =====================================

def generate_response(message, history=None):

    if not isinstance(message, str) or not message.strip():
        return "Please enter a message."

    messages = [
        {
            "role": "system",
            "content": SYSTEM_PERSONALITY
        }
    ]

    # Add previous conversation messages
    if history:
        for item in history:
            if (
                isinstance(item, dict)
                and item.get("role") in ("user", "assistant")
                and isinstance(item.get("content"), str)
            ):
                messages.append({
                    "role": item["role"],
                    "content": item["content"]
                })

    # Add the latest user message
    messages.append({
        "role": "user",
        "content": message.strip()
    })

    try:
        completion = client.chat.completions.create(
            model=MODEL,
            messages=messages,
            temperature=0.7,
            max_tokens=2048
        )

        response = completion.choices[0].message.content

        return response or "I couldn't generate a response."

    except Exception as error:
        print(f"CODEX AI ERROR: {error}")
        return "Sorry, CODEX AI encountered an error. Please try again."


