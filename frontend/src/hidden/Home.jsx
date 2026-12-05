// OWNER: Person 3. WORKING STUB: list stories + Ask button + consent note. Restyle freely.
import stories from "../data/stories.json";
import "./Home.css";

export default function Home({ go }) {
  return (
    <main className="home">
      <h1>ሰላም 👋</h1>
      <p className="home-note">
        ይህ መተግበሪያ ምንም ነገር አያስቀምጥም። ✕ ን ከተጫንሽ ወዲያው ይዘጋል።
        <br /><small>Nothing is saved. Tap ✕ any time to leave instantly.</small>
      </p>
      <h2>ተማሪ · Learn</h2>
      {stories.map((s) => (
        <button key={s.id} className="home-card" onClick={() => go("story", { storyId: s.id })}>{s.title}</button>
      ))}
      <h2>ጠይቂ · Ask</h2>
      <button className="home-card ask" onClick={() => go("ask")}>ጥያቄ ጠይቂ · Ask a question</button>
      <p className="home-help">አደጋ ላይ ከሆንሽ: <a href="tel:991">991</a> · ድጋፍ: <a href="tel:7711">7711</a></p>
    </main>
  );
}
