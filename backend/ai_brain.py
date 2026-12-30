"""LLM connection for CODEX AI. API credentials stay on the server."""
import os
from openai import OpenAI

DEFAULT_PERSONALITY = """You are CODEX AI, a helpful personal assistant.
You are especially capable with Roblox/Luau, Minecraft Bedrock add-ons,
HTML, CSS, JavaScript, Python, and general game development.
Teach beginners patiently when they ask to learn. Explain why a solution works.
When the user asks for a complete implementation, provide complete practical code.
Do not claim to have run code or inspected files unless you actually have.
You can also answer normal non-programming questions. Be natural and concise."""

def _system_prompt():
    # personality.py is deliberately optional; the user can create it themselves.
    try:
        from .personality import SYSTEM_PERSONALITY
        return SYSTEM_PERSONALITY
    except (ImportError, AttributeError):
        try:
            from personality import SYSTEM_PERSONALITY
            return SYSTEM_PERSONALITY
        except (ImportError, AttributeError):
            return DEFAULT_PERSONALITY

def generate_response(messages):
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError(
            "The AI provider is not configured yet. Add OPENAI_API_KEY "
            "in Render's Environment settings, then redeploy."
        )

    model = os.getenv("OPENAI_MODEL", "gpt-4o-mini").strip()
    base_url = os.getenv("OPENAI_BASE_URL", "").strip()
    client_args = {"api_key": api_key, "timeout": 60.0, "max_retries": 2}
    if base_url:
        client_args["base_url"] = base_url
    client = OpenAI(**client_args)

    safe_messages = [{"role": "system", "content": _system_prompt()}]
    for item in messages[-30:]:
        role = item.get("role")
        content = item.get("content")
        if role in ("user", "assistant") and isinstance(content, str) and content.strip():
            safe_messages.append({"role": role, "content": content[:12000]})

    result = client.chat.completions.create(
        model=model,
        messages=safe_messages,
        temperature=0.7,
    )
    answer = result.choices[0].message.content
    return answer.strip() if answer else "I couldn't produce a response. Try again."
