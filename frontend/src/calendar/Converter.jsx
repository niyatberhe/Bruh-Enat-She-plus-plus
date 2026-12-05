// OWNER: Person 1. WORKING STUB: converts both ways and unlocks on the secret date. Polish the UI.
import { useState } from "react";
import { gregToEth, ethToGreg, ETH_MONTHS } from "./ethiopian.js";
import { isSecret } from "./secret.js";
import "./Converter.css";

export default function Converter({ onUnlock }) {
  const [dir, setDir] = useState("e2g"); // e2g | g2e
  const [y, setY] = useState(""), [m, setM] = useState(1), [d, setD] = useState("");
  const [result, setResult] = useState("");

  function convert(e) {
    e.preventDefault();
    const Y = +y, M = +m, D = +d;
    if (!Y || !D) return;
    if (dir === "e2g") {
      if (isSecret({ y: Y, m: M, d: D })) {
        setResult("");
        return onUnlock();
      }
      const g = ethToGreg(Y, M, D);
      setResult(new Date(Date.UTC(g.y, g.m - 1, g.d)).toDateString());
    } else {
      const et = gregToEth(Y, M, D);
      setResult(`${ETH_MONTHS[et.m - 1][0]} ${et.d}, ${et.y} ዓ.ም. (${ETH_MONTHS[et.m - 1][1]})`);
    }
  }

  const months = dir === "e2g" ? ETH_MONTHS.map((x) => `${x[0]} · ${x[1]}`)
    : ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  return (
    <main className="conv">
      <h1>Awde/ዐውደ</h1>
      <div className="conv-tabs">
        <button className={dir === "e2g" ? "on" : ""} onClick={() => { setDir("e2g"); setResult(""); }}>ኢትዮጵያ → Gregorian</button>
        <button className={dir === "g2e" ? "on" : ""} onClick={() => { setDir("g2e"); setResult(""); }}>Gregorian → ኢትዮጵያ</button>
      </div>
      <form onSubmit={convert} className="conv-form" autoComplete="off">
        <input inputMode="numeric" autoComplete="off" placeholder="Day" value={d} onChange={(e) => setD(e.target.value)} />
        <select value={m} onChange={(e) => setM(e.target.value)}>
          {months.map((name, i) => <option key={i} value={i + 1}>{name}</option>)}
        </select>
        <input inputMode="numeric" autoComplete="off" placeholder="Year" value={y} onChange={(e) => setY(e.target.value)} />
        <button type="submit">Convert</button>
      </form>
      {result && <p className="conv-result">{result}</p>}
    </main>
  );
}
