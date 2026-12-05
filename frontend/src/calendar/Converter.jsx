// OWNER: Person 1. Converts both ways and unlocks on the secret date.
import { useState } from "react";
import { gregToEth, ethToGreg, ETH_MONTHS, validateEthDate, validateGregDate } from "./ethiopian.js";
import { isSecret } from "./secret.js";
import "./Converter.css";

const AMHARIC_WEEKDAYS = ["እሑድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"];
const ENGLISH_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ENGLISH_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatGregorianDate(date) {
  const weekday = new Date(Date.UTC(date.y, date.m - 1, date.d)).getUTCDay();
  return `${ENGLISH_WEEKDAYS[weekday]}, ${ENGLISH_MONTHS[date.m - 1]} ${date.d}, ${date.y}`;
}

export default function Converter({ onUnlock }) {
  const [dir, setDir] = useState("e2g"); // e2g | g2e
  const [today] = useState(() => {
    const date = new Date();
    const greg = { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() };
    return { greg, eth: gregToEth(greg.y, greg.m, greg.d), weekday: date.getDay() };
  });
  const initialDate = today.eth;
  const [y, setY] = useState(String(initialDate.y)), [m, setM] = useState(initialDate.m), [d, setD] = useState(String(initialDate.d));
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function changeDirection(nextDir) {
    if (nextDir === dir) return;
    setDir(nextDir);
    setResult(null);
    setError("");
    const date = nextDir === "e2g" ? today.eth : today.greg;
    setY(String(date.y));
    setM(date.m);
    setD(String(date.d));
  }

  function updateInput(setter, value) {
    setter(value);
    setResult(null);
    setError("");
  }

  function swapResult() {
    if (!result) return;
    setDir(dir === "e2g" ? "g2e" : "e2g");
    setY(String(result.date.y));
    setM(result.date.m);
    setD(String(result.date.d));
    setResult(null);
    setError("");
  }

  function convert(e) {
    e.preventDefault();
    const Y = +y, M = +m, D = +d;
    const dateError = dir === "e2g" ? validateEthDate(Y, M, D) : validateGregDate(Y, M, D);
    if (dir === "e2g" && !dateError && isSecret({ y: Y, m: M, d: D })) {
      setError("");
      setResult(null);
      return onUnlock();
    }
    if (dateError) {
      setError(dateError);
      setResult(null);
      return;
    }
    setError("");
    if (dir === "e2g") {
      const greg = ethToGreg(Y, M, D);
      setResult({
        date: greg,
        label: "Gregorian date",
        value: formatGregorianDate(greg),
        detail: "Gregorian calendar",
      });
    } else {
      const eth = gregToEth(Y, M, D);
      setResult({
        date: eth,
        label: "Ethiopian date",
        value: `${ETH_MONTHS[eth.m - 1][0]} ${eth.d}, ${eth.y} ዓ.ም.`,
        detail: ETH_MONTHS[eth.m - 1][1],
      });
    }
  }

  const months = dir === "e2g" ? ETH_MONTHS.map((month) => `${month[0]} · ${month[1]}`) : ENGLISH_MONTHS;
  const isEthTab = dir === "e2g";
  const gennaEth = isEthTab ? gregToEth(ethToGreg(today.eth.y, 4, 29).y, 1, 7) : null;
  const usefulDates = [
    { name: isEthTab ? "እንቁጣጣሽ" : "Enkutatash", month: 1, day: 1 },
    { name: isEthTab ? "መስቀል" : "Meskel", month: 1, day: 17 },
    { name: isEthTab ? "ገና" : "Genna", month: isEthTab ? gennaEth.m : 4, day: isEthTab ? gennaEth.d : 29 },
    { name: isEthTab ? "ጥምቀት" : "Timket", month: 5, day: 11 },
  ].map((date) => {
    const greg = ethToGreg(today.eth.y, date.month, date.day);
    return {
      ...date,
      greg,
      label: isEthTab
        ? `${ETH_MONTHS[date.month - 1][0]} ${date.day}, ${today.eth.y} ዓ.ም.`
        : `${ENGLISH_MONTHS[greg.m - 1]} ${greg.d}, ${greg.y}`,
    };
  });

  return (
    <main className="conv">
      <header className="conv-header">
        <img className="conv-brand-icon" src="/icons/icon.svg" alt="" />
        <h1>የቀን መቀየሪያ · Date Converter</h1>
      </header>

      <section className="conv-today" aria-label="Today's date">
        <h2>Today · ዛሬ</h2>
        <p>
          <span>{AMHARIC_WEEKDAYS[today.weekday]} · {ETH_MONTHS[today.eth.m - 1][0]} {today.eth.d}, {today.eth.y} ዓ.ም.</span>
          <span className="conv-today-greg">{ENGLISH_WEEKDAYS[today.weekday]} {today.greg.d} {ENGLISH_MONTHS[today.greg.m - 1]} {today.greg.y}</span>
        </p>
      </section>

      <section className="conv-converter" aria-label="Date converter">
        <div className="conv-direction">
          <div className="conv-tabs" role="group" aria-label="Conversion direction">
            <button type="button" className={dir === "e2g" ? "on" : ""} aria-pressed={dir === "e2g"} onClick={() => changeDirection("e2g")}>
              ኢትዮጵያ
            </button>
            <button type="button" className={dir === "g2e" ? "on" : ""} aria-pressed={dir === "g2e"} onClick={() => changeDirection("g2e")}>
              Gregorian
            </button>
          </div>
          <button type="button" className="conv-swap" onClick={swapResult} disabled={!result} aria-label="Swap direction and use converted date" title="Swap direction">
            ⇄
          </button>
        </div>

        <form onSubmit={convert} className="conv-form" autoComplete="off">
          <input aria-label="Day" inputMode="numeric" autoComplete="off" placeholder="Day" value={d} onChange={(e) => updateInput(setD, e.target.value)} />
          <select aria-label="Month" value={m} onChange={(e) => updateInput(setM, e.target.value)}>
            {months.map((name, i) => <option key={i} value={i + 1}>{name}</option>)}
          </select>
          <input aria-label="Year" inputMode="numeric" autoComplete="off" placeholder="Year" value={y} onChange={(e) => updateInput(setY, e.target.value)} />
          <button type="submit" className="conv-submit">Convert date · ቀይር</button>
        </form>

        {error && <p className="conv-error" role="alert">
          {error === "year"
            ? "ዓመቱ በ1900 እና 2100 መካከል መሆን አለበት · Year must be 1900–2100"
            : "ቀኑ ትክክል አይደለም · Invalid day"}
        </p>}

        <section className={`conv-result ${result ? "has-result" : ""}`} aria-live="polite">
          <p className="conv-result-label">{result ? result.label : "Converted date"}</p>
          <p className="conv-result-value">{result ? result.value : "Your date will appear here"}</p>
          {result
            ? <p className="conv-result-detail">{result.detail}</p>
            : <p className="conv-result-detail">Choose a date and convert it.</p>}
        </section>
      </section>

      <section className="conv-useful" aria-labelledby="conv-useful-title">
        <div className="conv-useful-heading">
          <h2 id="conv-useful-title">{isEthTab ? "ጠቃሚ ቀናት" : "Useful dates"}</h2>
          <span>{isEthTab ? `${today.eth.y} ዓ.ም.` : `Ethiopian year ${today.eth.y}`}</span>
        </div>
        <ul>
          {usefulDates.map((date) => (
            <li key={date.name}>
              <span>{date.name}</span>
              <time dateTime={`${date.greg.y}-${String(date.greg.m).padStart(2, "0")}-${String(date.greg.d).padStart(2, "0")}`}>
                {date.label}
              </time>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
