// OWNER: Person 2. WORKING STUB: chat with danger card. History lives in state only.
import { useEffect, useRef, useState } from "react";
import { askGuide } from "./api.js";
import DangerCard from "./DangerCard.jsx";
import { onWipe } from "../safety/bus.js";
import "./Chat.css";

const SUGGESTIONS = [
  "ባሌ የመምታት መብት አለው?",
  "Abbaan manaa koo na reebuuf mirga qabaa?",
  "ሰብኣየይ ክሃርመኒ መሰል ኣለዎ ድዩ?",
  "7711 ምንድን ነው?",
];

const TOKEN_RE = /(\*\*[^*]+\*\*|\[[A-Z]+-\d+\]|\+251\s?11\s?550\s?8394|\b(?:991|7711|6388|8044)\b)/g;

function renderInline(text, keyPrefix) {
  return text.split(TOKEN_RE).map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{renderInline(part.slice(2, -2), key)}</strong>;
    }
    if (/^\[[A-Z]+-\d+\]$/.test(part)) {
      return <span key={key} className="cite">{part}</span>;
    }
    if (/^(?:\+251\s?11\s?550\s?8394|991|7711|6388|8044)$/.test(part)) {
      const tel = part.replace(/\s+/g, "");
      return <a key={key} className="tel-link" href={`tel:${tel}`}>{part}</a>;
    }
    return part;
  });
}

export default function Chat({ go }) {
  const [msgs, setMsgs] = useState([]); // {role:'user'|'model', text, card?}
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  const genRef = useRef(0);

  useEffect(() => onWipe(() => {
    genRef.current += 1;
    setMsgs([]);
    setInput("");
    setBusy(false);
  }), []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  async function send(text) {
    if (!text.trim() || busy) return;
    const reqGen = genRef.current;
    const history = msgs.slice(-10).map(({ role, text }) => ({ role, text }));
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput(""); setBusy(true);
    try {
      const r = await askGuide(text, history);
      if (reqGen !== genRef.current) return;
      setMsgs((m) => [...m, { role: "model", text: r.reply, card: r.danger ? r.card : null }]);
    } catch {
      if (reqGen !== genRef.current) return;
      setMsgs((m) => [...m, {
        role: "model",
        text: "ይቅርታ፣ አሁን መገናኘት አልተቻለም። 7711 (ድጋፍ) · 991 (ፖሊስ) · 6388 (Setaweet) · 8044 (MSI) · +251 11 550 8394 (EWLA)።",
      }]);
    } finally {
      if (reqGen === genRef.current) setBusy(false);
    }
  }

  return (
    <main className="chat">
      <button className="chat-back" onClick={() => go("home")}>← ተመለሺ</button>
      <div className="chat-log" aria-live="polite">
        {msgs.length === 0 && SUGGESTIONS.map((s) => (
          <button key={s} className="chip" disabled={busy} onClick={() => send(s)}>{s}</button>
        ))}
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.role}${m.card ? " has-danger" : ""}`}>
            {m.card && <DangerCard card={m.card} />}
            <p>{m.role === "model" ? renderInline(m.text, `m${i}`) : m.text}</p>
          </div>
        ))}
        {busy && <div className="bubble model typing"><p>በመጻፍ ላይ… · typing…</p></div>}
        <div ref={endRef} />
      </div>
      <div className="chat-bar">
        <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="ጥያቄ ጻፊ · Gaafadhu · ሕቶ ጽሓፊ · Ask…" maxLength={1000} autoComplete="off" />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send">➤</button>
        </form>
        <small className="chat-disclaimer">AI መመሪያ · አጠቃላይ መረጃ እንጂ የሕግ ምክር አይደለም · ምንም አይቀመጥም</small>
      </div>
    </main>
  );
}
