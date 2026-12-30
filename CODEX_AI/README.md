# CODEX AI

A mobile-friendly AI chat starter for Roblox, Minecraft Bedrock, web development,
Python, game development, and everyday questions.

## Project structure

```text
CODEX_AI/
├── backend/
│   ├── __init__.py
│   ├── main.py
│   └── ai_brain.py
├── frontend/
│   ├── index.html
│   ├── styles/
│   │   ├── style.css
│   │   └── chat.css
│   └── scripts/
│       ├── app.js
│       └── chat.js
├── .env.example
├── .gitignore
├── render.yaml
└── requirements.txt
```

`personality.py` is intentionally NOT included. Add your own file at
`backend/personality.py` if you want to customize the system personality.
The AI brain will use it when present and use a safe default when it is absent.

## Run locally

1. Install Python 3.10 or newer.
2. In the project folder run:

   ```bash
   pip install -r requirements.txt
   ```

3. Set your API key as an environment variable:

   **Windows PowerShell**
   ```powershell
   $env:OPENAI_API_KEY="your-key"
   ```

   **Linux / macOS**
   ```bash
   export OPENAI_API_KEY="your-key"
   ```

4. Start the server:

   ```bash
   python -m backend.main
   ```

5. Open `http://127.0.0.1:5000`.

Without an API key, the website and health check still run, but chat replies
will explain that the AI provider is not configured.

## Deploy to Render

1. Create a **private** GitHub repository named `CODEX_AI`.
2. Upload the contents of this ZIP to the repository. Upload the files inside
   the `CODEX_AI` folder, not an extra nested `CODEX_AI/CODEX_AI` folder.
3. In Render, choose **New + → Blueprint** and connect that repository.
   Render reads `render.yaml` and creates the web service.
4. In the Render service's **Environment** settings, add:
   - `OPENAI_API_KEY` = your provider API key
   - `OPENAI_MODEL` = the model available to your account (default is `gpt-4o-mini`)
   - `OPENAI_BASE_URL` only if using an OpenAI-compatible provider with a custom endpoint.
5. Deploy. Open the `onrender.com` URL when the service is live.

The API key belongs only in Render's Environment settings. Never put it in
HTML, JavaScript, GitHub, screenshots, or a public repository.

## Important notes

- The model API is a separate paid service in most cases. Render hosting does
  not include free model usage or an AI API key.
- Render's free web services may sleep after inactivity and can take time to
  wake up. Availability and limits can change.
- The browser sends messages to this same Flask service, so you do not need
  to hardcode a localhost URL or configure a separate frontend host.
- This starter keeps chat history in the browser memory only. Refreshing the
  page clears the current conversation; persistent chat storage can be added
  later.
