
"""Flask app serving the CODEX AI website and chat API."""

import os
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory
from openai import APIConnectionError, APIStatusError, RateLimitError

from .ai_brain import generate_response


PROJECT_ROOT = Path(__file__).resolve().parent.parent
FRONTEND_DIR = PROJECT_ROOT / "frontend"

app = Flask(
    __name__,
    static_folder=str(FRONTEND_DIR),
    static_url_path=""
)

app.config["MAX_CONTENT_LENGTH"] = 1 * 1024 * 1024


@app.get("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.get("/api/health")
def health():
    return jsonify({
        "status": "online",
        "name": "CODEX AI"
    })


@app.post("/api/chat")
def chat():

    data = request.get_json(silent=True) or {}
    messages = data.get("messages")

    if not isinstance(messages, list) or not messages:
        return jsonify({
            "error": "Send a non-empty messages array."
        }), 400

    if len(messages) > 30:
        messages = messages[-30:]

    for item in messages:

        if not isinstance(item, dict):
            return jsonify({
                "error": "Each message must be an object."
            }), 400

        if item.get("role") not in ("user", "assistant"):
            return jsonify({
                "error": "Message role must be user or assistant."
            }), 400

        if not isinstance(item.get("content"), str):
            return jsonify({
                "error": "Message content must be text."
            }), 400

    # Get the latest user message
    latest_user_index = None

    for index in range(len(messages) - 1, -1, -1):
        if messages[index]["role"] == "user":
            latest_user_index = index
            break

    if latest_user_index is None:
        return jsonify({
            "error": "No user message was provided."
        }), 400

    latest_message = messages[latest_user_index]["content"]

    # Everything before the latest user message is conversation history
    history = messages[:latest_user_index]

    try:
        answer = generate_response(
            latest_message,
            history=history
        )

        return jsonify({
            "response": answer
        })

    except RuntimeError as exc:
        return jsonify({
            "error": str(exc)
        }), 503

    except RateLimitError:
        return jsonify({
            "error": "The AI provider rate limit or quota was reached. Check your provider account."
        }), 429

    except APIConnectionError:
        app.logger.exception("AI provider connection failed")

        return jsonify({
            "error": "Could not connect to the AI provider. Try again shortly."
        }), 502

    except APIStatusError as exc:
        app.logger.exception("AI provider returned an error")

        return jsonify({
            "error": f"The AI provider returned an error (HTTP {exc.status_code}). Check your model and API settings."
        }), 502

    except Exception:
        app.logger.exception("Unexpected chat error")

        return jsonify({
            "error": "Something went wrong while generating a reply. Check the server logs."
        }), 500


@app.errorhandler(413)
def too_large(_error):
    return jsonify({
        "error": "Request is too large."
    }), 413


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", "5000")),
        debug=False
    )
