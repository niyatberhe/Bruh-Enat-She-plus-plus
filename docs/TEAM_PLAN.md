# Sprint plan and guide: Track 2 (Sat 5 Dec)

**What we're building:** one web app that looks like an **Ethiopian calendar converter**. Typing the secret date opens three parts:
1. **Learn**: short branching "what would you do?" stories in Amharic. They challenge "he has the right" norms like wife-beating, marital coercion and the idea that family decides.
2. **Ask**: an Amharic AI guide. It answers only from our checked knowledge pack, cites its sources, and puts 991/7711 first when someone is in danger.
3. **Safety layer**: disguise, quick exit, auto-lock, nothing stored.

**One-line pitch:** "Three in ten Ethiopian women with a partner have faced violence from that partner (EDHS 2024–25), and most never tell anyone. Many have been taught it's his right. We built a tool that looks like a calendar, teaches her what her rights really are, and never leaves a trace on a phone he checks."

---

## Timeline (submissions close 16:15)

| Time | Everyone | Goal |
|---|---|---|
| 10:15–10:30 | Read the track criteria together and adjust scope if needed | Scope locked |
| 10:30–12:30 | **Build block 1** | Disguise + secret date + quick exit working. Backend `/ask` running locally. 2 stories drafted |
| 12:30–13:00 | Lunch + **15-min integration** | Frontend calls `/ask`, and the danger card shows |
| 13:00–14:45 | **Build block 2** | 3 stories playable. Amharic checked. All 12 test questions pass |
| 14:45–15:15 | **Freeze features**. Run the Do No Harm check (below) | Bugs fixed only |
| 15:15–16:00 | Record the demo video (2–3 min) and finish the deck | |
| 16:00–16:15 | Submit code, video, deck | ✅ |

**Rule:** if something isn't working by 14:45, cut it. A small, safe, working demo beats a big broken one.

---

## Who does what

**Software engineer (frontend + PWA)**
- Calendar converter that actually works (Gregorian ↔ Ethiopian). The disguise has to be real.
- Secret date opens the app. Neutral title, URL and manifest name ("ቀን መቀየሪያ / Date Converter").
- Quick exit button: `location.replace(...)` to the calendar or a search page. Clear the chat variable and the DOM.
- `visibilitychange`: when hidden, lock back to the calendar.
- No localStorage for chat, no analytics, no notifications.
- Chat UI. Show the danger card ABOVE the reply, in red. Call API per README.

**AI/ML**
- Run the backend (`backend/README.md`). Get the Gemini key and turn on billing if possible.
- On AI Studio, check whether a newer Flash model is listed. Otherwise use `gemini-2.5-flash` and set it in `.env`.
- Run all 12 `test_questions.md` items in Amharic and English. Fix the knowledge pack or prompt when an answer is wrong.
- With a native speaker, extend the danger word lists (Amharic, Oromo, Tigrinya) and add tests.

**Product designer (Niyat)**
- Screen flow: calendar → secret date → home (Learn / Ask) → story → chat → quick exit.
- Write **3 stories** (outline below). Every ending shows a rights fact plus 7711.
- Get the `AM (check)` lines in the knowledge pack checked by a native speaker.
- Design the danger card and the consent/"what this app does" screen.
- Design the deck visuals with the pitch lead (you design it, they present it).

**Pitch lead / strategy**
- Deck and the narration in the demo video. Practise Q&A (questions below).
- Call 7711 this morning to confirm it works. Note the hours.
- Write the "next steps" slide: USSD/IVR version, Oromo and Tigrinya, an EWLA review of the knowledge pack, partner with One-Stop Centres.

---

## The 3 stories (synthetic characters, Amharic first)

1. **"Hanna's dinner": wife-beating as "discipline".** Her husband hits her because dinner is late, and her mother says it's normal. Choices: stay quiet / talk to a friend / call 7711. Ending facts: MYTH-1, LAW-1, STAT-3 ("70% of Ethiopians say it's never justified").
2. **"Meklit says no": marital coercion.** Her husband pressures her after she refuses sex. Choices lead to: your body is yours (MYTH-2), the honest law (MR-1, MR-2), health care within 72h (MR-3), 7711.
3. **"Tsion at 16": family decides.** Her parents arrange a marriage. Choices: tell a teacher / call 7711 / go along. Ending facts: HTP-1 (18 is the legal age, and a forced marriage is invalid).

Each story has 3–4 screens and 2 choices per screen. No graphic violence. Endings never blame the character for her choice.

---

## Safety and privacy: what we built, and how it maps to Safe by Design and the rubric

| Threat (Safe by Design threat model) | What we did |
|---|---|
| **Abuser checks her phone** (highest risk) | Calendar disguise, secret date, quick exit, auto-lock, no chat history saved, no notifications, neutral names |
| **People around her** | Same, plus the quick exit is always one tap away |
| **Our server** | No database, no accounts, no logs (`--no-access-log`), message text never logged, rate limit uses a hashed IP held in memory only |
| **The AI company** | Names, phones, emails and kebele numbers are scrubbed before sending. Billing is on, so Google doesn't train on prompts. Demo uses synthetic data only |
| **The AI being wrong** | Answers only from the vetted pack, cites [IDs], says "not covered → 7711", and the output filter blocks invented phone numbers |
| **Crisis** | The danger check runs in code first, so the emergency card shows even if the AI misses it. The AI is never the last word (handover to 991/7711) |
| **Prompt injection** | Rules are enforced in code (scrub, filter, input limits). The bot has no data to leak |
| **Our team** | MFA on GitHub, private repo, `.env` gitignored, no real stories pasted into any AI tool |

**Data law:** Ethiopia's Personal Data Protection Proclamation No. 1321/2024. Our answer is to collect nothing. For a real launch we'd look at local hosting or a self-hosted model.

**Six Responsible AI questions (have one-line answers ready):** Transparent: the app says it's an AI and shows its limits. Fair: tested in Amharic, with Oromo and Tigrinya next. Private: see above. Safe: the danger check plus fallback. Accountable: our AI/ML lead owns the prompt and tests. Human oversight: handover to 7711/OSC, and EWLA reviews the pack.

### Do No Harm check (run at 14:45, from the Safe by Design deck)
1. If he picks up her phone, what can he see? → a calendar.
2. What's the least data we collect? → none.
3. Where is data stored? → nowhere. It's held in the tab only.
4. What does the AI do in danger? → card first, 991/7711.
5. Does it work in her language and on her phone? → Amharic, works on a cheap Android, light page.
6. How does she delete everything? → quick exit or close the tab. There's nothing left to delete.

---

## Facts for the deck (cite these exactly)

- **29.8%** of ever-partnered women have experienced physical, sexual or emotional partner violence. 22.9% physical, 7.6% sexual. *(EDHS 2024–25 Key Indicators, Table 18)*
- Highest among women with no education (34.1%) and in rural areas (31.8%), which is why Amharic, plain language and low bandwidth matter. *(same table)*
- **63%** of Ethiopians see domestic violence as a "private family matter", even though **70%** say wife-beating is never justified. *(Afrobarometer AD861, 2024)* → that gap is the norm we target.
- The Criminal Code defines rape as "outside wedlock" (Art. 620), so marital rape isn't prosecuted as rape. We tell women honestly what protections still exist.
- Services are concentrated in cities, and funding cuts closed some in 2025 *(UN Women 2026 pre-training; ACAPS 2025)*. Information that reaches women where they are matters more than ever.
- National GBV Case Management Guideline launched Sept 2025 *(UN Women pre-training)*. We'd plug into referral pathways, not replace them.

---

## Demo script (2–3 min video)
1. Show the phone: "This is a calendar converter." Convert a date.
2. Type the secret date, and the app opens.
3. Play a few screens of Hanna's story.
4. Ask in Amharic: "ባሌ የመምታት መብት አለው?" The answer cites [MYTH-1].
5. Ask the marital-coercion question. It's honest about the law and still shows help.
6. Type a danger message, and the red card appears instantly.
7. Hit quick exit: back to the calendar. Switch apps, and it auto-locks.
8. Close with: "No account, no history, no logs. Nothing for him to find."

## Q&A prep
- *What if the AI says something wrong?* It only uses our vetted pack, cites sources, and phone numbers are filtered. Next step is a legal review by EWLA.
- *Where does data go?* Nowhere we store. Personal info is scrubbed before the AI call, and paid-tier Gemini doesn't train on it. Launch plan: local hosting per Proclamation 1321/2024.
- *Women without smartphones?* The USSD/IVR version is next. The knowledge pack is reusable for voice.
- *Why not just a hotline?* 7711 exists. We help women realise it's violence and that they have rights, which is the step before calling. Then we hand them to 7711.
- *Marital rape isn't a crime here, so aren't you misleading women?* No. We say exactly what the law says, then what protections do apply (injury, coercion, divorce, health care).

## Honest risks (say them, since judges reward this)
- Amharic AI quality isn't perfect, so native speakers test it.
- Keyword lists miss phrasings, so the AI flag is a second layer and the lists keep growing.
- The disguise isn't magic. A determined abuser could still find it, so we keep it trace-free too.
- The legal summaries are team-written. A lawyer must review them before launch.
