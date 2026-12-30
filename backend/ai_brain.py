
import os
from openai import OpenAI

from .personality import SYSTEM_PERSONALITY


# =====================================
# GROQ CONFIGURATION
# =====================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise RuntimeError("Missing GROQ_API_KEY in Render Environment Variables.")

client = OpenAI(
    api_key=GROQ_API_KEY,
    base_url="https://api.groq.com/openai/v1"
)

MODEL = "openai/gpt-oss-120b"


# =====================================
# AI RESPONSE GENERATION
# =====================================

def generate_response(message, history=None):

    messages = [
        {
            "role": "system",
            "content": SYSTEM_PERSONALITY
        }
    ]

    if history:
        messages.extend(history)

    messages.append({
        "role": "user",
        "content": message
    })

    completion = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        max_completion_tokens=2048
    )

    return completion.choices[0].message.content
