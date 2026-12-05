# Date Converter

Hackathon MVP. A working Ethiopian ↔ Gregorian date converter.

## Run (two terminals)
```bash
# 1. backend
cd backend
pip install -r requirements.txt
cp .env.example .env        # add GEMINI_API_KEY
uvicorn main:app --port 8000 --no-access-log

# 2. frontend
cd frontend
npm install
npm run dev                 # opens on http://localhost:5173 (and your LAN IP for phones)
```
Frontend calls `/api/ask`. Vite forwards it to `localhost:8000`, so no CORS setup is needed in dev.

## Tests
`cd backend && pytest -q`  ·  `cd frontend && npm test`

## Team rules
See `docs/TASKS_BY_PERSON.md` (who owns which files) and `docs/CONTRACTS.md` (how pieces connect).
