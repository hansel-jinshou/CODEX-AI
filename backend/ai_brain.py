
import os
from openai import OpenAI

from personality import SYSTEM_PERSONALITY

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise RuntimeError(
        "Missing GROQ_API_KEY. Add it in Render Environment Variables."
    )

client = OpenAI(
    api_key=GROQ_API_KEY,
    base_url="https://api.groq.com/openai/v1"
)

MODEL = "llama-3.3-70b-versatile"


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
        temperature=0.7,
        max_tokens=2048
    )

    return completion.choices[0].message.content
