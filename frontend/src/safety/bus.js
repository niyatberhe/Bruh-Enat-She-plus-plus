// SHARED CONTRACT: do not change the function names.
// Any feature that holds sensitive state (chat, story progress) calls onWipe(clearFn).
// quickExit() and autoLock call wipe(), so everything is cleared without editing other people's files.
const listeners = new Set();
export function onWipe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function wipe() { listeners.forEach((fn) => { try { fn(); } catch {} }); }
