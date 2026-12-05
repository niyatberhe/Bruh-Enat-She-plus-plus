# Contracts: how the pieces connect (do not change without telling everyone)

## 1. Wipe bus: `frontend/src/safety/bus.js`
- `onWipe(fn)` → register a function that clears your sensitive state. It returns an unsubscribe function, so use it inside `useEffect`.
- `wipe()` → called by quick exit and auto-lock. Everyone's clear functions run.
- Every component holding chat text or story progress MUST register with `onWipe`.

## 2. Screens: `HiddenApp.jsx` gives every screen a `go(name, extra)` prop
- `go("home")` · `go("story", { storyId })` · `go("ask")`
- To add a new screen, ask Person 3 (they own HiddenApp.jsx).

## 3. Calendar unlock
- `Converter` receives `onUnlock()`. It calls it when the secret Ethiopian date (`calendar/secret.js`) is entered.

## 4. Story JSON: `frontend/src/data/stories.json`
```json
[{ "id": "hanna", "title": "...", "start": "s1",
   "screens": {
     "s1":   { "text": "...", "choices": [{ "label": "...", "next": "s2" }] },
     "end1": { "text": "...", "fact": "...", "source": "MYTH-1", "help": "7711" } } }]
```
- A screen with `fact` is an ending. Every `next` must point to an existing screen key.
- `source` uses IDs from `backend/knowledge_pack.md`.

## 5. Ask API: `POST /api/ask` (dev) → backend `/ask`
Request: `{ "message": "...", "history": [{ "role": "user"|"model", "text": "..." }] }` (max 10 turns, message ≤ 1000 chars)
Response: `{ "reply": "...", "danger": true|false, "card": { "title": "...", "lines": ["..."] } | null }`

## 6. Styling
- Global variables are in `styles/theme.css` (Person 3): `--ink --accent --soft --line --bg`.
- Every component imports its OWN css file. Never edit someone else's css; use the variables.

## 7. Packages
- Only the repo owner (Niyat) edits `package.json`. Need a library? Ask her. (This avoids lockfile conflicts.)
