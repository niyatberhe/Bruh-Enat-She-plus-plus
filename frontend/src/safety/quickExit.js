// OWNER: Person 1
import { wipe } from "./bus.js";
export const EXIT_URL = "https://www.google.com/search?q=ethiopian+calendar";
export function quickExit() {
  wipe();
  if (typeof document !== "undefined") {
    document.title = "Awde/ዐውደ";
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
  }
  window.location.replace(EXIT_URL); // replace = no back-button entry
}
