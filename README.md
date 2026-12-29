# SmartMate AI — local development starter

This is the first working foundation for SmartMate AI:
- React + Vite frontend
- Express backend
- Ollama local model connection
- AI chat with short conversation history
- Dashboard navigation placeholders for future tools

## Requirements
- Windows 10
- Node.js 18.18+ (Node.js 20 LTS recommended)
- Ollama for Windows
- Enough memory to run your chosen local model

## 1. Install a local AI model
Install Ollama from https://ollama.com/download/windows

Open PowerShell or Command Prompt and run:

```powershell
ollama pull llama3.2:3b
```

Wait for the model download to finish. You can test it with:

```powershell
ollama run llama3.2:3b
```

Type a question, then type `/bye` to exit the model chat.

## 2. Install SmartMate dependencies
Open this project folder in VS Code. Open Terminal > New Terminal and run:

```powershell
npm install
```

## 3. Start SmartMate AI
Run:

```powershell
npm run dev
```

Open http://localhost:5173 in your browser.

Keep the terminal open while using the app. Ollama must also be running.

## Troubleshooting
- If the page cannot connect to Ollama, open the Ollama app and wait a few seconds.
- Check the model is installed with `ollama list`.
- If you installed a different model, set `OLLAMA_MODEL` before starting the backend, or change the default in `server/index.js`.
- If port 3001 is already in use, close the other app using it.
- First response may take longer while the model loads into memory.

## Privacy and security
Prompts are sent from the browser to this project's local Express backend, then to Ollama on your computer. This starter does not require an AI API key or send prompts to a hosted AI provider. Do not expose the backend publicly as-is; add authentication, rate limits and security hardening before deployment.

## Current scope
The chat connects to a real local model. The other sidebar sections are placeholders and will be implemented in later steps.
