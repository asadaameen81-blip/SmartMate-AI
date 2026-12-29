import express from "express";

const app = express();
const PORT = 3001;
const OLLAMA_URL = process.env.OLLAMA_URL || "http://127.0.0.1:11434";
const MODEL = process.env.OLLAMA_MODEL || "llama3.2:3b";

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", async (_req, res) => {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`);
    if (!response.ok) throw new Error("Ollama did not respond");
    const data = await response.json();
    const models = (data.models || []).map((item) => item.name);
    res.json({ ok: true, ollama: true, model: MODEL, models });
  } catch {
    res.status(503).json({
      ok: false,
      ollama: false,
      model: MODEL,
      message: "Ollama is not reachable. Open Ollama and try again."
    });
  }
});

app.post("/api/chat", async (req, res) => {
  const { message, history = [] } = req.body || {};
  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Please enter a message." });
  }

  const safeHistory = Array.isArray(history)
    ? history
        .filter((item) =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        )
        .slice(-12)
        .map(({ role, content }) => ({ role, content: content.slice(0, 6000) }))
    : [];

  try {
    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        messages: [
          {
            role: "system",
            content: "You are SmartMate, a helpful, clear and practical personal AI assistant. Use headings or steps when useful. If you are unsure, say so."
          },
          ...safeHistory,
          { role: "user", content: message.trim().slice(0, 6000) }
        ]
      })
    });

    if (!response.ok) {
      const details = await response.text();
      return res.status(502).json({
        error: `Ollama returned an error (${response.status}).`,
        details: details.slice(0, 500)
      });
    }

    const data = await response.json();
    res.json({
      reply: data.message?.content || "I couldn't create a response.",
      model: data.model || MODEL
    });
  } catch {
    res.status(503).json({
      error: "Could not connect to Ollama. Make sure Ollama is running and the model is installed."
    });
  }
});

app.listen(PORT, () => {
  console.log(`SmartMate backend running at http://localhost:${PORT}`);
  console.log(`Using Ollama model: ${MODEL}`);
});