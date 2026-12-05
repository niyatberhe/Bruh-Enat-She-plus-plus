// OWNER: Person 2. WORKING STUB: chat with danger card. History lives in state only.
import { useEffect, useState } from "react";
import { askGuide } from "./api.js";
import DangerCard from "./DangerCard.jsx";
import { onWipe } from "../safety/bus.js";
import "./Chat.css";

const SUGGESTIONS = ["ባሌ የመምታት መብት አለው?", "ከ18 ዓመት በታች ማግባት ይቻላል?", "7711 ምንድን ነው?"];

export default function Chat({ go }) {
  const [msgs, setMsgs] = useState([]); // {role:'user'|'model', text, card?}
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => onWipe(() => { setMsgs([]); setInput(""); }), []);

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
      <div className="chat-log">
        {msgs.length === 0 && SUGGESTIONS.map((s) => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
        {msgs.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.card && <DangerCard card={m.card} />}
            <p>{m.text}</p>
          </div>
        ))}
        {busy && <div className="bubble model"><p>…</p></div>}
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="ጥያቄሽን ጻፊ…" maxLength={1000} autoComplete="off" />
        <button disabled={busy}>➤</button>
      </form>
      <small className="chat-disclaimer">AI መመሪያ · አጠቃላይ መረጃ እንጂ የሕግ ምክር አይደለም · ምንም አይቀመጥም</small>
    </main>
  );
}
