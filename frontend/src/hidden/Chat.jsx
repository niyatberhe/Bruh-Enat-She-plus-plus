// OWNER: Person 2. WORKING STUB: chat with danger card & zero-trace voice. History lives in state only.
import { useEffect, useRef, useState } from "react";
import { askAudio, askGuide } from "./api.js";
import DangerCard from "./DangerCard.jsx";
import { onWipe } from "../safety/bus.js";
import "./Chat.css";

const CAN_RECORD = typeof MediaRecorder !== "undefined" && typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
const AUDIO_MIMES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
const MAX_REC_SEC = 60;

function MicIcon({ recording }) {
  if (recording) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="2" width="6" height="11" rx="3" />
      <path d="M5 10v2a7 7 0 0 0 14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  );
}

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
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [recErr, setRecErr] = useState("");
  const endRef = useRef(null);
  const genRef = useRef(0);
  const recRef = useRef(null); // { recorder, stream, chunks, timer, discard }

  function cleanupRecorder(discard = true) {
    const rec = recRef.current;
    if (!rec) return;
    recRef.current = null;
    rec.discard = discard;
    clearInterval(rec.timer);
    if (rec.recorder && rec.recorder.state === "recording") {
      try { rec.recorder.stop(); } catch {}
    }
    rec.stream?.getTracks().forEach((t) => t.stop());
    rec.chunks = [];
    setRecording(false);
    setRecSec(0);
  }

  useEffect(() => onWipe(() => {
    genRef.current += 1;
    cleanupRecorder(true);
    setMsgs([]);
    setInput("");
    setBusy(false);
    setRecErr("");
  }), []);
  useEffect(() => () => cleanupRecorder(true), []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);

  async function send(text) {
    if (!text.trim() || busy || recording) return;
    const reqGen = genRef.current;
    const history = msgs.slice(-10).map(({ role, text }) => ({ role, text }));
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput(""); setBusy(true); setRecErr("");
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

  async function sendVoiceBlob(blob) {
    const reqGen = genRef.current;
    const history = msgs.slice(-10).map(({ role, text }) => ({ role, text }));
    setMsgs((m) => [...m, { role: "user", text: "የድምፅ መልዕክት · Voice message" }]);
    setBusy(true);
    try {
      const r = await askAudio(blob, history);
      if (reqGen !== genRef.current) return;
      setMsgs((m) => [...m, { role: "model", text: r.reply, card: r.danger ? r.card : null }]);
    } catch {
      if (reqGen !== genRef.current) return;
      setMsgs((m) => [...m, {
        role: "model",
        text: "ድምፅ መላክ አልተቻለም። በጽሑፍ ጻፊ ወይም 7711 / 991 / 6388 / 8044 / +251 11 550 8394 ደውዪ።",
      }]);
    } finally {
      if (reqGen === genRef.current) setBusy(false);
    }
  }

  async function toggleMic() {
    if (busy) return;
    if (recording) {
      const rec = recRef.current;
      if (rec) {
        rec.discard = false;
        clearInterval(rec.timer);
        setRecording(false);
        setRecSec(0);
        if (rec.recorder && rec.recorder.state === "recording") rec.recorder.stop();
      }
      return;
    }
    setRecErr("");
    const startGen = genRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (startGen !== genRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const mime = AUDIO_MIMES.find((t) => MediaRecorder.isTypeSupported?.(t)) || "";
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      const state = { recorder, stream, chunks: [], timer: null, discard: false };
      recRef.current = state;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0 && !state.discard) state.chunks.push(e.data);
      };
      recorder.onstop = () => {
        clearInterval(state.timer);
        stream.getTracks().forEach((t) => t.stop());
        const chunks = state.chunks;
        state.chunks = [];
        if (recRef.current === state) recRef.current = null;
        if (state.discard || chunks.length === 0) return;
        const blob = new Blob(chunks, { type: recorder.mimeType || mime || "audio/webm" });
        sendVoiceBlob(blob);
      };

      state.timer = setInterval(() => {
        setRecSec((s) => {
          if (s + 1 >= MAX_REC_SEC) {
            state.discard = false;
            clearInterval(state.timer);
            setRecording(false);
            if (recorder.state === "recording") recorder.stop();
            return 0;
          }
          return s + 1;
        });
      }, 1000);

      recorder.start();
      setRecSec(0);
      setRecording(true);
    } catch {
      cleanupRecorder(true);
      setRecErr("ማይክሮፎን አልተገኘም ወይም ፈቃድ አልተሰጠም · Mic unavailable — በጽሑፍ ጻፊ");
    }
  }

  const fmtTime = (s) => `0:${String(s).padStart(2, "0")}`;

  return (
    <main className="chat">
      <button className="chat-back" onClick={() => go("home")}>← ተመለሺ</button>
      <div className="chat-log" aria-live="polite">
        {msgs.length === 0 && SUGGESTIONS.map((s) => (
          <button key={s} className="chip" disabled={busy || recording} onClick={() => send(s)}>{s}</button>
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
        {recording && (
          <div className="rec-status" role="status">
            <span className="rec-dot" /> {fmtTime(recSec)} · በመቅረጽ ላይ… (Tap to stop)
          </div>
        )}
        {recErr && <small className="rec-err">{recErr}</small>}
        <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="ጥያቄ ጻፊ · Gaafadhu · ሕቶ ጽሓፊ · Ask…" maxLength={1000} autoComplete="off" disabled={recording} />
          {CAN_RECORD && (
            <button
              type="button"
              className={`mic-btn${recording ? " recording" : ""}`}
              onClick={toggleMic}
              disabled={busy}
              aria-label={recording ? "Stop recording and send" : "Record voice question"}
            >
              <MicIcon recording={recording} />
            </button>
          )}
          <button type="submit" disabled={busy || recording || !input.trim()} aria-label="Send">➤</button>
        </form>
        <small className="chat-disclaimer">AI መመሪያ · አጠቃላይ መረጃ እንጂ የሕግ ምክር አይደለም · ምንም አይቀመጥም</small>
      </div>
    </main>
  );
}
