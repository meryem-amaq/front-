import { useState, useRef, useEffect } from "react";

const QUICK_REPLIES = [
  "Mes réservations",
  "Mon stockage",
  "Mes tickets",
  "Qui est présent ?",
];

function getTime() {
  return new Date().toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function generateLocalReply(message) {
  const msg = message.toLowerCase();

  if (/machine|imprimante|cnc|laser|pcb|scanner/.test(msg)) {
    return `🏭 Machines disponibles au FabLab IDS :

• 4 Imprimantes 3D
• CNC
• Machine de découpe laser
• Machine PCB
• Scanner 3D`;
  }

  if (/réservation|mes réservations/.test(msg)) {
    return `📅 Vous pouvez consulter et gérer vos réservations depuis la section Réservations.`;
  }

  if (/ticket|support/.test(msg)) {
    return `🎫 Vous pouvez créer ou consulter vos tickets dans la section Support.`;
  }

  if (/stockage/.test(msg)) {
    return `💾 Votre stockage est disponible dans la section Fichiers.`;
  }

  if (/présent|présence/.test(msg)) {
    return `👥 Vous pouvez voir les membres présents depuis la section Présence.`;
  }

  return `Je peux vous aider concernant :

• Les machines disponibles  
• Les réservations  
• Les tickets support  
• L'utilisation de l'application  

Que souhaitez-vous savoir ?`;
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Bonjour 👋 Je suis l'assistant FabLab.\nComment puis-je vous aider ?",
      time: getTime(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = text || input;
    if (!msg.trim() || loading) return;
    setInput("");

    const userMsg = { id: Date.now(), sender: "user", text: msg, time: getTime() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    setTimeout(() => {
      const botReply = {
        id: Date.now() + 1,
        sender: "bot",
        text: generateLocalReply(msg),
        time: getTime(),
      };
      setMessages((prev) => [...prev, botReply]);
      setLoading(false);
    }, 700);
  };

  const handleKey = (e) => {
    if (e.key === "Enter") sendMessage();
  };

 return (
  <>
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: "flex",              // ✅ AJOUTÉ
        flexDirection: "column",      // ✅ AJOUTÉ
        alignItems: "flex-end",       // ✅ AJOUTÉ (met le bouton à droite)
      }}
    >
      {open && (
        <div
          style={{
            width: 400,
            height: 600,
            background: "#f1f5f9",
            borderRadius: 20,
            boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            marginBottom: 16,
          }}
        >
          {/* HEADER */}
          <div
            style={{
              background: "linear-gradient(135deg,#3b82f6,#2563eb)",
              color: "white",
              padding: "16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
              }}
            >
              🤖
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>Assistant FabLab</div>
              <div style={{ fontSize: 12, opacity: 0.9 }}>
                🟢 En ligne — données temps réel
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "white",
                fontSize: 18,
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          {/* MESSAGES */}
          <div
            ref={scrollRef}
            style={{
              flex: 1,
              padding: 16,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  alignSelf:
                    msg.sender === "user" ? "flex-end" : "flex-start",
                  maxWidth: "80%",
                }}
              >
                <div
                  style={{
                    background:
                      msg.sender === "user"
                        ? "linear-gradient(135deg,#3b82f6,#2563eb)"
                        : "#e2e8f0",
                    color: msg.sender === "user" ? "white" : "#1e293b",
                    padding: "12px 16px",
                    borderRadius: 16,
                    whiteSpace: "pre-line",
                  }}
                >
                  {msg.text}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    marginTop: 4,
                    textAlign:
                      msg.sender === "user" ? "right" : "left",
                    color: "#64748b",
                  }}
                >
                  {msg.time}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ fontSize: 13, color: "#64748b" }}>
                🤖 Assistant écrit...
              </div>
            )}
          </div>

          {/* INPUT */}
          <div
            style={{
              padding: 12,
              background: "white",
              borderTop: "1px solid #e2e8f0",
              display: "flex",
              gap: 10,
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Posez votre question..."
              style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                outline: "none",
              }}
            />
            <button
              onClick={() => sendMessage()}
              style={{
                width: 45,
                height: 45,
                borderRadius: 12,
                background:
                  "linear-gradient(135deg,#3b82f6,#2563eb)",
                border: "none",
                color: "white",
                cursor: "pointer",
                fontSize: 18,
              }}
            >
              ➤
            </button>
          </div>
        </div>
      )}

      {/* FLOAT BUTTON */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: 60,
          height: 60,
          borderRadius: "50%",
          background: "linear-gradient(135deg,#3b82f6,#2563eb)",
          border: "none",
          color: "white",
          fontSize: 22,
          cursor: "pointer",
          boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
        }}
      >
        {open ? "✕" : "🤖"}
      </button>
    </div>
  </>
);
}