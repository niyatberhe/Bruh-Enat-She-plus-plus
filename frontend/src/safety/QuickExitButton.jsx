// OWNER: Person 1. Rendered on every hidden screen by HiddenApp.
import { quickExit } from "./quickExit.js";
import "./QuickExitButton.css";
export default function QuickExitButton() {
  return <button className="quick-exit" onClick={quickExit} aria-label="Close">✕</button>;
}
