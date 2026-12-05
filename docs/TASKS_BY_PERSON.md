# Tasks by person, split by feature (code freeze 16:15)

The repo already runs end to end: calendar → secret date → home → story / chat → quick exit.
Everyone **improves the stubs they own**. Nobody builds from zero, and nobody edits someone else's file.

## How we avoid merge conflicts
1. **Each person owns separate files** (table below, also `.github/CODEOWNERS`). Only touch yours.
2. **Shared files are frozen:** `App.jsx`, `main.jsx`, `package.json`, `vite.config.js`, `index.html`. Ask Niyat if you need one changed.
3. **No new packages** without asking Niyat. She is the only one who runs `npm install <pkg>`.
4. **CSS:** each component has its own `.css`. Use the variables from `styles/theme.css`. Never edit another person's CSS.
5. **Connections are fixed** in `docs/CONTRACTS.md` (wipe bus, `go()`, story JSON, `/ask` format).
6. **Branches:** each person works on their own branch. Merge to `main` only at check-ins (12:30, 14:30, 14:45).
   ```bash
   git checkout -b p1-disguise          # p2-ask, p3-learn, p4-pitch
   git add <your files only> && git commit -m "feat(calendar): ..."
   git pull origin main                 # before pushing, every time
   git push -u origin p1-disguise       # then open a PR -> main
   ```
7. **Never `git add .`.** Add your own files by name, so a stray edit can't sneak in.

| Owner | Files |
|---|---|
| **Niyat (repo owner)** | `App.jsx`, `main.jsx`, `package*.json`, `vite.config.js`, `index.html`, `.github/`, `README.md`, `docs/CONTRACTS.md` |
| **Person 1: Disguise & Safety** | `src/calendar/*`, `src/safety/*`, `public/*` |
| **Person 2: Ask** | `backend/*`, `src/hidden/Chat.jsx`, `Chat.css`, `DangerCard.jsx`, `api.js` |
| **Person 3: Learn & Look** | `src/hidden/HiddenApp.jsx`, `Home.*`, `Story.*`, `src/data/stories.json`, `src/styles/theme.css` |
| **Person 4: Pitch & QA** | `docs/*` (except CONTRACTS.md), deck, demo video, submission |

### Paste first in every Antigravity chat
> Context: Hackathon MVP. A React (Vite) PWA disguised as an Ethiopian calendar converter. A secret date opens a hidden app where women in Ethiopia can learn about gender-based violence and their rights. Read `docs/CONTRACTS.md` before coding. I own ONLY these files: [list yours]. Do not edit any other file, do not add npm/pip packages, and do not change function names in contracts. HARD RULES: no localStorage, sessionStorage, cookies or IndexedDB for sensitive data. No analytics, external fonts, CDNs or notifications. No GBV words visible on the calendar screen, page title or manifest. Mobile-first at 360px.

---

## Step 0: Niyat sets up the repo (now → 11:05)
- [ ] Create a **private** GitHub repo `date-converter` and turn on MFA
- [ ] Unzip, then `git init && git add . && git commit -m "chore: skeleton" && git push`
- [ ] Add the 3 teammates as collaborators. Put real usernames in `.github/CODEOWNERS`
- [ ] Settings → Branches → protect `main` (require a PR). Optional, but it stops accidents
- [ ] Post in the group chat: "clone, run per README, make your branch"
- [ ] Then switch to your own person role below

---

## Person 1: Disguise & Safety (`p1-disguise`)

**Feature A: Calendar converter (the disguise must be real)**
- [ ] A1. Run `npm test` and confirm the 7 date tests pass. The conversion math is done
- [ ] A2. Polish `Converter.jsx`: today's date shown on load in both calendars
- [ ] A3. Validation: day 1–30 (Pagume 5/6), sensible years, friendly error message
- [ ] A4. Make it look like a real utility app (icon in the header, clean layout)

**Feature B: Secret unlock**
- [ ] B1. Pick the real secret date in `secret.js`, and tell the team out loud only
- [ ] B2. Wrong dates must behave exactly like normal conversions (no hint)
- [ ] B3. The unlock leaves no URL change and no browser history entry. Check the back button

**Feature C: Quick exit & auto-lock**
- [ ] C1. ✕ button on every hidden screen (already wired). Test that it opens Google and back doesn't return
- [ ] C2. Auto-lock: switch apps on the phone, come back, and see the calendar with the chat empty
- [ ] C3. Optional: press Esc 3 times on a laptop for quick exit

**Feature D: Installable app (PWA)**
- [ ] D1. `manifest.json` name and icon look like a calendar app. Test "Add to home screen" on Android
- [ ] D2. `npm run build && npm run preview`, then confirm the calendar opens offline
- [ ] D3. Confirm `/api` is never cached (DevTools → Application → Cache)

---

## Person 2: Ask (`p2-ask`)

**Feature E: Backend live**
- [ ] E1. `cd backend && pip install -r requirements.txt && pytest -q` → 30 passed
- [ ] E2. Get the Gemini key (aistudio.google.com), put it in `.env`, and turn billing on if possible
- [ ] E3. Check AI Studio for the newest Flash model and set `GEMINI_MODEL` in `.env`
- [ ] E4. `uvicorn main:app --port 8000 --no-access-log`, then confirm the chat answers in the browser

**Feature F: Answer quality**
- [ ] F1. Run all 12 questions in `backend/test_questions.md` and note pass/fail
- [ ] F2. Fix failures by editing `knowledge_pack.md` or the RULES in `main.py`, not the safety code
- [ ] F3. Marital rape question (#4): it must be honest about the law AND give help (MR-1/2/3)

**Feature G: Danger detection**
- [ ] G1. With a native speaker, add more danger words to `safety.py` (Amharic, plus Oromo/Tigrinya if anyone speaks them)
- [ ] G2. Add a test line for each new word in `test_safety.py`. Keep `pytest` green
- [ ] G3. Check a normal question doesn't trigger the red card (false alarm)

**Feature H: Chat screen**
- [ ] H1. Polish `Chat.jsx`: auto-scroll to the newest message, "typing…" state
- [ ] H2. The red `DangerCard` is big, at the top of the reply, and the 991/7711 buttons dial on a phone
- [ ] H3. Hide `[MYTH-1]`-style IDs behind a small "source" tag, or keep them visible (decide with Person 3)
- [ ] H4. The chat clears on quick exit or auto-lock (already wired via `onWipe`, so just test it)

---

## Person 3: Learn & Look (`p3-learn`), the best fit for the designer

**Feature I: Visual style**
- [ ] I1. Set colours and fonts in `styles/theme.css` (calm, warm, trustworthy). Everyone uses these
- [ ] I2. Restyle `Home.css` and `Story.css`. Tap targets at least 44px, readable Amharic size

**Feature J: Stories content (`data/stories.json`)**
- [ ] J1. Story 1, **Hanna's dinner** (wife-beating as "discipline"). The skeleton exists, so replace the `TODO(AM)` text with Amharic
- [ ] J2. Story 2, **Meklit says no** (sexual coercion in marriage) → MYTH-2, MR-1, MR-2, MR-3
- [ ] J3. Story 3, **Tsion at 16** (family arranging a marriage) → HTP-1, MYTH-3
- [ ] J4. Each story has 3–4 screens, 2 choices per screen, and every ending shows a fact, source and 7711
- [ ] J5. Native speaker checks all Amharic. No graphic violence, no blaming the character

**Feature K: Story player & home**
- [ ] K1. `Story.jsx`: progress dots, a smooth screen change, the ending card stands out
- [ ] K2. `Home.jsx`: story cards with a short line each, a clear Ask button, and the "nothing is saved" note
- [ ] K3. Optional: a short "Is this abuse?" checklist screen. Ask Niyat before adding a new screen to HiddenApp

---

## Person 4: Pitch & QA (`p4-pitch`, docs only)

**Feature L: Facts & checks**
- [ ] L1. Call **7711**, confirm it works and note the hours (tell Person 2 if anything differs)
- [ ] L2. Turn the 10:00 track criteria into a checklist in `docs/criteria.md`

**Feature M: Deck (8–10 slides)**
- [ ] M1. Problem: EDHS 2024–25 29.8%; Afrobarometer "70% say never justified, 63% say private matter"
- [ ] M2. Who she is (a synthetic persona) and why a disguise is needed (threat model)
- [ ] M3. Demo screenshots: calendar → story → chat → red card → exit
- [ ] M4. Safety design table, from `docs/TEAM_PLAN.md`
- [ ] M5. Impact, feasibility/inclusion, next steps (USSD, Oromo/Tigrinya, EWLA review, One-Stop Centres)

**Feature N: QA as a judge (every hour from 12:30)**
- [ ] N1. Try to break it: prompt injection, an Amharic danger message, quick exit mid-chat, a wrong date
- [ ] N2. Report each bug to its owner (by file, using the table above)
- [ ] N3. 14:45: run the Do No Harm check (6 questions) and write the answers on a slide

**Feature O: Demo & submission**
- [ ] O1. 15:15: record the 2–3 min demo video following the script in TEAM_PLAN.md
- [ ] O2. 16:00: submit the repo link, video and deck. Don't wait for 16:14

---

## Check-ins (5 minutes, standing)
| Time | What |
|---|---|
| **12:30** | Everyone merges to `main`. Niyat runs it: calendar → story → chat → exit, end to end |
| **14:30** | Second merge. Test on a real phone |
| **14:45** | **Feature freeze.** Bugs only. Do No Harm check |
| **15:15** | Demo recording on the most stable laptop |

**If behind at 12:30:** cut to 2 stories. **If the AI is flaky:** demo from the laptop backend. The fallback message already shows 7711.
