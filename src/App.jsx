import { useEffect, useRef, useState } from "react";
import {
  Activity, Bot, Brain, CheckCircle2, ChevronDown, CircleHelp,
  FileText, Globe2, LayoutDashboard, Lightbulb, Menu, MessageSquare,
  Mic, Plus, Send, Settings, Sparkles, SquarePen, Trash2, WandSparkles,
  X
} from "lucide-react";

const starterPrompts = [
  { icon: Lightbulb, title: "Generate ideas", text: "Give me 5 creative ideas to save time in my daily routine." },
  { icon: FileText, title: "Write something", text: "Help me write a polite and professional email asking for an update." },
  { icon: Brain, title: "Explain a topic", text: "Explain how artificial intelligence works in simple language." }
];

export default function App() {
  const [active, setActive] = useState("AI Chat");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [connection, setConnection] = useState("checking");
  const [model, setModel] = useState("llama3.2:3b");
  const [mobileOpen, setMobileOpen] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    checkConnection();
    const timer = setInterval(checkConnection, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function checkConnection() {
    try {
      const response = await fetch("/api/health");
      const data = await response.json();
      setConnection(data.ollama ? "connected" : "offline");
      if (data.model) setModel(data.model);
    } catch {
      setConnection("offline");
    }
  }

  function newChat() {
    setMessages([]);
    setInput("");
    setActive("AI Chat");
    setMobileOpen(false);
  }

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || busy) return;

    const prior = messages.map(({ role, content: body }) => ({ role, content: body }));
    const updated = [...messages, { role: "user", content }];
    setMessages(updated);
    setInput("");
    setBusy(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, history: prior })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The AI request failed.");
      setMessages([...updated, { role: "assistant", content: data.reply }]);
      setConnection("connected");
    } catch (error) {
      setMessages([
        ...updated,
        { role: "assistant", content: `I couldn't reach your local AI model.\n\n${error.message}\n\nCheck that Ollama is open and that you have downloaded the model shown in the setup instructions.` }
      ]);
      setConnection("offline");
    } finally {
      setBusy(false);
    }
  }

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "AI Chat", icon: MessageSquare },
    { name: "AI Writer", icon: SquarePen },
    { name: "Summarizer", icon: FileText },
    { name: "Translator", icon: Globe2 },
    { name: "Idea Generator", icon: Lightbulb }
  ];

  function choosePage(name) {
    setActive(name);
    setMobileOpen(false);
    if (name !== "AI Chat") setMessages([]);
  }

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Bot size={23} /></div>
          <div><strong>SmartMate</strong><span>AI WORKSPACE</span></div>
          <button className="icon-btn close-menu" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>

        <button className="new-chat" onClick={newChat}><Plus size={17} /> New chat</button>
        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list">
          {navItems.map(({ name, icon: Icon }) => (
            <button key={name} className={`nav-item ${active === name ? "active" : ""}`} onClick={() => choosePage(name)}>
              <Icon size={18} /><span>{name}</span>
              {name === "AI Chat" && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="local-card">
            <div className="local-card-icon"><Activity size={17} /></div>
            <div><strong>Private AI mode</strong><span>Your model runs locally</span></div>
          </div>
          <button className="nav-item" onClick={() => alert("Settings will be added in a later development step.")}><Settings size={18} /><span>Settings</span></button>
          <button className="nav-item" onClick={() => alert("Help and documentation will be added as the project grows.")}><CircleHelp size={18} /><span>Help & guide</span></button>
          <div className="profile">
            <div className="avatar">S</div>
            <div className="profile-text"><strong>SmartMate User</strong><span>Local workspace</span></div>
            <ChevronDown size={16} className="muted-icon" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-btn menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
            <div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div>
          </div>
          <div className={`connection ${connection}`}>
            <span className="connection-dot" />
            {connection === "checking" ? "Checking Ollama" : connection === "connected" ? "AI connected" : "AI offline"}
          </div>
        </header>

        {active === "AI Chat" ? (
          <section className="chat-page">
            <div className="chat-heading">
              <div className="eyebrow"><Sparkles size={14} /> YOUR PERSONAL AI ASSISTANT</div>
              <h1>What can I help you <span>with today?</span></h1>
              <p>Ask questions, explore ideas, or get help with everyday work.</p>
            </div>

            {messages.length === 0 ? (
              <div className="starter-area">
                <div className="assistant-orb"><Bot size={34} /></div>
                <h2>Meet your SmartMate</h2>
                <p>Your private AI assistant, powered by a model running on your computer.</p>
                <div className="prompt-grid">
                  {starterPrompts.map(({ icon: Icon, title, text }) => (
                    <button className="prompt-card" key={title} onClick={() => sendMessage(text)}>
                      <span className="prompt-icon"><Icon size={18} /></span>
                      <strong>{title}</strong>
                      <span>{text}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="conversation">
                {messages.map((message, index) => (
                  <div className={`message-row ${message.role}`} key={index}>
                    <div className="message-avatar">{message.role === "assistant" ? <Bot size={18} /> : "S"}</div>
                    <div className="message-content">
                      <div className="message-author">{message.role === "assistant" ? "SmartMate" : "You"}</div>
                      <div className="message-text">{message.content}</div>
                    </div>
                  </div>
                ))}
                {busy && <div className="message-row assistant"><div className="message-avatar"><Bot size={18} /></div><div className="typing"><i /><i /><i /> SmartMate is thinking…</div></div>}
                <div ref={endRef} />
              </div>
            )}

            <div className="composer-wrap">
              <form className="composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }}
                  placeholder="Message SmartMate..."
                  rows="1"
                  aria-label="Message SmartMate"
                />
                <div className="composer-actions">
                  <span><Mic size={15} /> Local AI · {model}</span>
                  <button className="send-btn" type="submit" disabled={!input.trim() || busy} aria-label="Send message"><Send size={17} /></button>
                </div>
              </form>
              <p className="disclaimer">SmartMate can make mistakes. Check important information.</p>
            </div>
          </section>
        ) : (
          <section className="placeholder-page">
            <div className="placeholder-icon"><WandSparkles size={28} /></div>
            <div className="eyebrow">COMING IN THE NEXT BUILD</div>
            <h1>{active}</h1>
            <p>This workspace is planned and will be connected to your local AI in the next development step.</p>
            <button className="primary-btn" onClick={() => setActive("AI Chat")}><MessageSquare size={17} /> Go to AI Chat</button>
          </section>
        )}
      </main>
    </div>
  );
}