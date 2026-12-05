// OWNER: Person 1
import { wipe } from "./bus.js";
export function startAutoLock() {
  // visibilitychange: covers tab switches, minimizing, and switching apps on mobile.
  const onVisibility = () => { if (document.hidden) wipe(); };
  // pagehide: covers tab close, navigation, and Safari/iOS bfcache where visibilitychange can miss.
  const onPageHide = () => wipe();
  // blur: covers desktop users switching to another window while the tab stays visible.
  const onBlur = () => wipe();

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onPageHide);
  window.addEventListener("blur", onBlur);

  return () => {
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("pagehide", onPageHide);
    window.removeEventListener("blur", onBlur);
  };
}
