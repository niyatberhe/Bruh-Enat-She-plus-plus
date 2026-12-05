# Guide backend (Ask + danger check)

## Run it (5 min)
1. `pip install -r requirements.txt`
2. `cp .env.example .env` and paste the Gemini key (aistudio.google.com -> Get API key).
   Turn on billing for the key's project if you can. On the free tier Google may use prompts to improve products, and humans may review them.
3. `pytest -q`: all tests should pass. No key is needed, because the tests fake the AI.
4. `uvicorn main:app --port 8000 --no-access-log`  <- `--no-access-log` matters, because we don't log requests.

## Frontend call
```js
// history lives ONLY in a JS variable; never localStorage
let history = [];
async function ask(message) {
  const r = await fetch("http://localhost:8000/ask", {
    method: "POST", headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ message, history })
  }).then(r => r.json());
  history.push({role:"user", text:message}, {role:"model", text:r.reply});
  history = history.slice(-10);
  if (r.danger) showEmergencyCard(r.card);   // card.title + card.lines; show ABOVE the reply
  showReply(r.reply);
}
// on quick exit / lock: history = []; clear the chat DOM
```
Response: `{ reply, danger, card }`

## How it works
message -> danger keyword check (code) -> remove names and numbers -> Gemini (answers only from knowledge_pack.md, cites [IDs]) -> AI danger flag -> filter out any phone number that isn't an official one -> response.
If Gemini fails, a fixed helpline message is returned.

## Must-do before the demo
- Native speakers check every `AM (check)` line in knowledge_pack.md and the danger words in safety.py. Add a test for each new word.
- Someone calls 7711 to confirm it works.
- Demo with made-up questions only (see test_questions.md). No real stories.
