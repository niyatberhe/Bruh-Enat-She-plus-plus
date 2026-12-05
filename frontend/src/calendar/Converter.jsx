// OWNER: Person 1. WORKING STUB: converts both ways and unlocks on the secret date. Polish the UI.
import { useState } from "react";
import { gregToEth, ethToGreg, ETH_MONTHS, validateEthDate, validateGregDate } from "./ethiopian.js";
import { isSecret } from "./secret.js";
import "./Converter.css";

export default function Converter({ onUnlock }) {
  const [dir, setDir] = useState("e2g"); // e2g | g2e
  const [today] = useState(() => {
    const date = new Date();
    const greg = { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() };
    return { greg, eth: gregToEth(greg.y, greg.m, greg.d), weekday: date.getDay() };
  });
  const initialDate = today.eth;
  const [y, setY] = useState(String(initialDate.y)), [m, setM] = useState(initialDate.m), [d, setD] = useState(String(initialDate.d));
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const amharicWeekdays = ["እሑድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"];
  const englishWeekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const englishMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function changeDirection(nextDir) {
    setDir(nextDir);
    setResult("");
    setError("");
    const date = nextDir === "e2g" ? today.eth : today.greg;
    setY(String(date.y));
    setM(date.m);
    setD(String(date.d));
  }

  function convert(e) {
    e.preventDefault();
    const Y = +y, M = +m, D = +d;
    const dateError = dir === "e2g" ? validateEthDate(Y, M, D) : validateGregDate(Y, M, D);
    if (dir === "e2g") {
      if (!dateError && isSecret({ y: Y, m: M, d: D })) {
        setError("");
        setResult("");
        return onUnlock();
      }
    }
    if (dateError) {
      setError(dateError);
      setResult("");
      return;
    }
    setError("");
    if (dir === "e2g") {
      const g = ethToGreg(Y, M, D);
      setResult(new Date(Date.UTC(g.y, g.m - 1, g.d)).toDateString());
    } else {
      const et = gregToEth(Y, M, D);
      setResult(`${ETH_MONTHS[et.m - 1][0]} ${et.d}, ${et.y} ዓ.ም. (${ETH_MONTHS[et.m - 1][1]})`);
    }
  }

  const months = dir === "e2g" ? ETH_MONTHS.map((x) => `${x[0]} · ${x[1]}`)
    : englishMonths;

  return (
    <main className="conv">
      <h1>Awde/ዐውደ</h1>
      <section className="conv-today" aria-label="Today's date">
        <h2>Today</h2>
        <p>
          {amharicWeekdays[today.weekday]} · {ETH_MONTHS[today.eth.m - 1][0]} {today.eth.d}, {today.eth.y} ዓ.ም.
          {" · "}{englishWeekdays[today.weekday]} {today.greg.d} {englishMonths[today.greg.m - 1]} {today.greg.y}
        </p>
      </section>
      <div className="conv-tabs">
        <button className={dir === "e2g" ? "on" : ""} onClick={() => changeDirection("e2g")}>ኢትዮጵያ → Gregorian</button>
        <button className={dir === "g2e" ? "on" : ""} onClick={() => changeDirection("g2e")}>Gregorian → ኢትዮጵያ</button>
      </div>
      <form onSubmit={convert} className="conv-form" autoComplete="off">
        <input inputMode="numeric" autoComplete="off" placeholder="Day" value={d} onChange={(e) => { setD(e.target.value); setError(""); }} />
        <select value={m} onChange={(e) => { setM(e.target.value); setError(""); }}>
          {months.map((name, i) => <option key={i} value={i + 1}>{name}</option>)}
        </select>
        <input inputMode="numeric" autoComplete="off" placeholder="Year" value={y} onChange={(e) => { setY(e.target.value); setError(""); }} />
        <button type="submit">Convert</button>
      </form>
      {error && <p className="conv-error" role="alert">
        {error === "year"
          ? "ዓመቱ በ1900 እና 2100 መካከል መሆን አለበት · Year must be 1900–2100"
          : "ቀኑ ትክክል አይደለም · Invalid day"}
      </p>}
      {result && <p className="conv-result">{result}</p>}
    </main>
  );
}
