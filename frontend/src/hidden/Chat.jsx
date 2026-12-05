// OWNER: Person 2. WORKING STUB: chat with danger card. History lives in state only.
import { useEffect, useRef, useState } from "react";
import { askGuide } from "./api.js";
import DangerCard from "./DangerCard.jsx";
import { onWipe } from "../safety/bus.js";
import "./Chat.css";

const SUGGESTIONS = ["ባሌ የመምታት መብት አለው?", "ከ18 ዓመት በታች ማግባት ይቻላል?", "7711 ምንድን ነው?"];

function formatReply(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part
  );
}

export default function Chat({ go }) {
  const [msgs, setMsgs] = useState([]); // {role:'user'|'model', text, card?}
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => onWipe(() => { setMsgs([]); setInput(""); setBusy(false); }), []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  async function send(text) {
    if (!text.trim() || busy) return;
    const history = msgs.slice(-10).map(({ role, text }) => ({ role, text }));
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput(""); setBusy(true);
    try {
      const r = await askGuide(text, history);
      setMsgs((m) => [...m, { role: "model", text: r.reply, card: r.danger ? r.card : null }]);
    } catch {
      setMsgs((m) => [...m, { role: "model", text: "ይቅርታ፣ አሁን መገናኘት አልተቻለም። 7711 ደውዪ። አደጋ ላይ ከሆንሽ 991።" }]);
    } finally { setBusy(false); }
  }

  return (
    <main className="chat">
      <button className="chat-back" onClick={() => go("home")}>← ተመለሺ</button>
      <div className="chat-log" aria-live="polite">
        {msgs.length === 0 && SUGGESTIONS.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.card && <DangerCard card={m.card} />}
            <p>{m.role === "model" ? formatReply(m.text) : m.text}</p>
          </div>
        ))}
        {busy && <div className="bubble model typing"><p>በመጻፍ ላይ… · typing…</p></div>}
        <div ref={endRef} />
      </div>
      <div className="chat-bar">
        <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="ጥያቄሽን ጻፊ…" maxLength={1000} autoComplete="off" />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Send">➤</button>
        </form>
        <small className="chat-disclaimer">AI መመሪያ · አጠቃላይ መረጃ እንጂ የሕግ ምክር አይደለም · ምንም አይቀመጥም</small>
      </div>
    </main>
  );
}
