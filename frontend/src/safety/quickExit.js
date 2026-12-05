// OWNER: Person 1
import { wipe } from "./bus.js";
export const EXIT_URL = "https://www.google.com/search?q=ethiopian+calendar";
export function quickExit() {
  wipe();
  window.location.replace(EXIT_URL); // replace = no back-button entry
}
