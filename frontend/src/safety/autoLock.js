// OWNER: Person 1
import { wipe } from "./bus.js";
export function startAutoLock() {
  const handler = () => { if (document.hidden) wipe(); };
  document.addEventListener("visibilitychange", handler);
  return () => document.removeEventListener("visibilitychange", handler);
}
