// OWNER: Person 2. Card text comes from the backend (fixed, not AI-written).
import "./Chat.css";
export default function DangerCard({ card }) {
  return (
    <div className="danger" role="alert">
      <strong>{card.title}</strong>
      <div className="danger-calls">
        <a href="tel:991" aria-label="Call police 991">📞 991</a>
        <a href="tel:7711" aria-label="Call 7711 support line">📞 7711</a>
      </div>
      <div className="danger-more">
        <a href="tel:6388" aria-label="Call Setaweet 6388">6388 · Setaweet</a>
        <a href="tel:8044" aria-label="Call Marie Stopes 8044">8044 · MSI</a>
        <a href="tel:+251115508394" aria-label="Call EWLA legal advice">EWLA · 011 550 8394</a>
      </div>
      <ul>{card.lines.map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}
