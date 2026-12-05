// OWNER: Person 2. Calls the backend through the Vite proxy (/api -> localhost:8000).
export const API_BASE = import.meta.env.VITE_API_BASE || "/api";
export async function askGuide(message, history) {
  const r = await fetch(`${API_BASE}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history }),
  });
  if (!r.ok) throw new Error(String(r.status));
  return r.json(); // { reply, danger, card }
}
