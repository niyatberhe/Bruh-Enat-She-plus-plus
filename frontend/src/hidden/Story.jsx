// OWNER: Person 3. WORKING STUB: plays any story in data/stories.json (format in docs/CONTRACTS.md).
import { useEffect, useState } from "react";
import stories from "../data/stories.json";
import { onWipe } from "../safety/bus.js";
import "./Story.css";

export default function Story({ storyId, go }) {
  const story = stories.find((s) => s.id === storyId);
  const [at, setAt] = useState(story.start);
  useEffect(() => onWipe(() => setAt(story.start)), [story]);
  const scr = story.screens[at];

  return (
    <main className="story">
      <button className="story-back" onClick={() => go("home")}>← ተመለሺ</button>
      <h1>{story.title}</h1>
      <p className="story-text">{scr.text}</p>
      {scr.choices?.map((c) => (
        <button key={c.next} className="story-choice" onClick={() => setAt(c.next)}>{c.label}</button>
      ))}
      {scr.fact && (
        <div className="story-end">
          <p className="story-fact">{scr.fact}</p>
          <small>ምንጭ · Source: {scr.source}</small>
          <p>ድጋፍ ከፈለግሽ: <a href={`tel:${scr.help}`}>{scr.help}</a> (ነፃ · ሚስጥራዊ)</p>
          <button className="story-choice" onClick={() => go("home")}>ሌላ ታሪክ · Another story</button>
          <button className="story-choice" onClick={() => go("ask")}>ጥያቄ ጠይቂ · Ask a question</button>
        </div>
      )}
    </main>
  );
}
