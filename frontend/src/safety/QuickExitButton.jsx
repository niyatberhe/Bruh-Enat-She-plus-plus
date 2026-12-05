// OWNER: Person 1. Rendered on every hidden screen by HiddenApp.
import { quickExit } from "./quickExit.js";
import "./QuickExitButton.css";
export default function QuickExitButton() {
  return (
    <button type="button" className="quick-exit" onClick={quickExit} aria-label="ውጣ · Close">
      <span className="quick-exit-x" aria-hidden="true">✕</span>
      <span className="quick-exit-label">ውጣ</span>
    </button>
  );
}
