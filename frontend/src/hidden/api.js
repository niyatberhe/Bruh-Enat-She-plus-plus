// OWNER: Person 2. Calls the backend through the Vite proxy (/api -> localhost:8000).
// Includes a zero-storage offline fallback so crisis cards & core rights answers still work offline.
export const API_BASE = import.meta.env?.VITE_API_BASE || "/api";

const FOLD = [
  [0x1210, 0x1200], // ሐ -> ሀ
  [0x1280, 0x1200], // ኀ -> ሀ
  [0x1220, 0x1230], // ሠ -> ሰ
  [0x12d0, 0x12a0], // ዐ -> አ
  [0x1340, 0x1338], // ፀ -> ጸ
];

function normalise(text) {
  let out = "";
  for (const ch of text.normalize("NFC").toLowerCase()) {
    const cp = ch.codePointAt(0);
    let mapped = ch;
    for (const [src, dst] of FOLD) {
      if (cp >= src && cp < src + 8) {
        mapped = String.fromCodePoint(dst + (cp - src));
        break;
      }
    }
    out += mapped;
  }
  return out.replace(/\s+/g, " ").trim();
}

const guessLang = (text) => (/[\u1200-\u137f]/.test(text) ? "am" : "en");

const EMERGENCY_CARD = {
  am: {
    title: "አሁን ደህና ነሽ?",
    lines: [
      "አደጋ ላይ ከሆንሽ አሁኑኑ ለፖሊስ 991 ደውዪ።",
      "7711 — ነፃ፣ ሚስጥራዊ የጥቃት ድጋፍ መስመር (አማርኛ፣ ኦሮምኛ፣ ትግርኛ)።",
      "የቅርብ ጤና ተቋም ወይም የአንድ ማዕከል አገልግሎት (One-Stop Centre) ሊረዳሽ ይችላል።",
    ],
  },
  en: {
    title: "Are you safe right now?",
    lines: [
      "If you are in danger now, call police: 991.",
      "7711 — free, confidential GBV support line (Amharic, Afaan Oromoo, Tigrinya).",
      "The nearest health facility or One-Stop Centre can help.",
    ],
  },
};

const DANGER_STEMS = [
  "ይገድለኛል", "ሊገድለኝ", "ሊገድሉኝ", "ይገድሉኛል", "እገድልሻለሁ", "ሊያርደኝ", "ያርደኛል", "ልገደል ነው",
  "ደበደበኝ", "እየደበደበኝ", "ይደበድበኛል", "ደበደቡኝ", "መታኝ", "እየመታኝ", "ይመታኛል",
  "አነቀኝ", "ሊያንቀኝ", "እያነቀኝ", "አንቆኛል", "ያንቀኛል",
  "ደፈረኝ", "ተደፈርኩ", "ደፈሩኝ", "ደፍሮኛል", "ሊደፍረኝ", "እየደፈረኝ",
  "ራሴን ላጥፋ", "ራሴን ማጥፋት", "ራሴን አጠፋለሁ", "መሞት እፈልጋለሁ", "መኖር አልፈልግም", "መኖር ሰልችቶኛል",
  "ራሴን ልግደል", "ራሴን መግደል", "ራሴን ላጠፋ ነው", "ህይወቴን ላጠፋ",
  "ቢላ", "ሽጉጥ", "መሳሪያ", "ገጀራ", "ቆንጨራ",
  "ዘግቶብኛል", "ቆልፎብኛል", "አግቶኛል", "ዘጋብኝ", "ቆለፈብኝ", "ታግቻለሁ", "መውጣት አልቻልኩም", "አልለቅሽም",
  "እየደማሁ ነው", "ደም እየፈሰሰኝ", "ተደብቄያለሁ", "እርዱኝ", "አድኑኝ",
  "na ajjeesa", "na reebe", "na gudeede", "of ajjeesuu", "ክቐትለኒ", "ወቒዑኒ", "ሓግዙኒ",
  "kill me", "going to kill", "will kill", "wants to kill me", "threatened to kill", "threatening to kill",
  "trying to kill", "tried to kill", "kill myself", "end my life", "take my life",
  "want to die", "suicide", "suicidal", "don't want to live", "do not want to live", "dont want to live",
  "no reason to live", "hurt myself", "harm myself",
  "beating me", "he beat me", "hitting me", "he hit me",
  "choked me", "choking me", "choking", "choke me", "strangled", "strangling me", "strangle me",
  "raped", "rape me", "raping me", "sexually assaulted", "assaulting me",
  "forced me to have sex", "forcing me to have sex",
  "knife", "gun", "weapon", "machete", "stabbed", "stab me", "shoot me", "shot me",
  "locked me in", "locked in", "locking me in", "trapped inside",
  "won't let me leave", "wont let me leave", "won't let me out", "wont let me out",
  "can't get out", "cant get out", "help me now", "need help right now", "in danger",
  "he is coming", "bleeding", "hiding from him",
].map(normalise);

function matchesStem(norm, stem) {
  const ns = normalise(stem);
  if (/^[\x00-\x7f]+$/.test(ns) && ns.length <= 4 && !ns.includes(" ")) {
    const escaped = ns.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`).test(norm);
  }
  return norm.includes(ns);
}

function isDangerOffline(message) {
  const norm = normalise(message);
  return DANGER_STEMS.some((stem) => {
    if (/^[\x00-\x7f]+$/.test(stem)) {
      const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`\\b${escaped}\\b`).test(norm);
    }
    return norm.includes(stem);
  });
}

const OUT_OF_SCOPE = ["kenya", "uganda", "tanzania", "rwanda", "sudan", "somalia", "nigeria", "ኬንያ", "ዩጋንዳ", "ሱዳን"];

const OFFLINE_TOPICS = [
  {
    stems: ["እምቢ", "ወሲብ", "ያለፈቃድ", "በግድ", "marital rape", "forced sex", "force me to have sex", "forces me to have sex", "say no", "refuse", "coerc", "rape", "sex"],
    am: "ሰውነትሽ ያንቺ ነው፤ ትዳር ማለት ያለፈቃድሽ በግድ መደረግ አለበት ማለት አይደለም [MYTH-2]።\n\nበአሁኑ የወንጀል ሕግ በትዳር ውስጥ የሚፈጸም አስገድዶ መድፈር \"አስገድዶ መድፈር\" ተብሎ ባይከሰስም [MR-1]፣ በኃይል፣ በድብደባ ወይም በማስፈራራት ማስገደድ ግን በሕግ የሚያስጠይቅ ወንጀል ነው [MR-2]። በግድ ወሲብ ከተፈጸመብሽ በ72 ሰዓት ውስጥ ወደ ጤና ተቋም ሂጂ [MR-3]።\n\nለነፃ እና ሚስጥራዊ ድጋፍ **7711** ደውዪ [HELP-2]።",
    en: "Your body is yours [MYTH-2]. Ethiopia's Criminal Code does not currently prosecute forced sex within marriage as \"rape\" [MR-1], but beating, injury, threats, and coercion remain crimes [MR-2]. After any forced sex, go to a health facility or One-Stop Centre ideally within 72 hours [MR-3].\n\nCall **7711** for free, confidential support [HELP-2].",
  },
  {
    stems: ["መምታት", "ስሳሳት", "hit", "beat", "discipline", "slap"],
    am: "ባልሽ የመምታት መብት የለውም። ሕጉ ሚስትን መምታትን እንደ ወንጀል ይቆጥራል [MYTH-1]፤ በወንጀል ሕግ አንቀጽ 564 መሠረት ይቀጣል [LAW-1]። ጥቃት መቼም የአንቺ ጥፋት አይደለም [DEF-4]።\n\nለነፃ እና ሚስጥራዊ ድጋፍ **7711** ደውዪ [HELP-2]።",
    en: "No—your husband has no right to hit you [MYTH-1]. Under Criminal Code Art. 564, partner violence is punishable like any other injury [LAW-1]. Violence is never your fault [DEF-4].\n\nCall **7711** for free, confidential support [HELP-2].",
  },
  {
    stems: ["ሽማግሌ", "የቤተሰብ", "የግል ጉዳይ", "private matter", "elders", "mediat", "reconcile"],
    am: "በቤት ውስጥ የሚፈጸም ጥቃት የወንጀል ሕግ ይመለከተዋል እንጂ የግል ጉዳይ ብቻ አይደለም። ማንም ከሚጎዳሽ ሰው ጋር እንድትታረቂ ሊያስገድድሽ አይችልም፤ ወደ ፖሊስ ወይም ፍርድ ቤት የመሄድ መብትሽም አይቀርም [MYTH-4]።\n\nለድጋፍ **7711** ደውዪ [HELP-2]።",
    en: "Violence at home is covered by criminal law, not just a private matter. No one can force you to reconcile with someone who hurts you, and mediation does not cancel your right to go to police, a One-Stop Centre, or court [MYTH-4].\n\nCall **7711** for free, confidential support [HELP-2].",
  },
  {
    stems: ["ጠለፋ", "ተጠለፍ", "abduct", "kidnap", "telefa"],
    am: "ሴትን ለጋብቻ መጥለፍ ከ3–10 ዓመት የሚያስቀጣ ወንጀል ነው፤ ከጠለፋ በኋላ ማግባት ወንጀሉን አይሽረውም [HTP-2]። ያለ ነፃ ፈቃድ የሚደረግ ጋብቻ በሕግ ተቀባይነት የለውም [HTP-1]።\n\nአደጋ ላይ ከሆንሽ **991**፣ ለድጋፍ **7711** ደውዪ [HELP-1, HELP-2]።",
    en: "Abducting a woman for marriage is a crime (3–10 years), and marrying her afterwards does not cancel the crime [HTP-2]. A forced marriage is invalid [HTP-1].\n\nCall **991** if in immediate danger, or **7711** for free support [HELP-1, HELP-2].",
  },
  {
    stems: ["ሊድሩኝ", "18", "16", "ጋብቻ", "ዕድሜ", "under 18", "child marriage", "forced marriage", "marry me", "marriage age"],
    am: "ከ18 ዓመት በታች ጋብቻ በሕግ የተከለከለ እና ወንጀል ነው፤ ያለ ነፃ ፈቃድ የሚደረግ ጋብቻም ተቀባይነት የለውም [HTP-1, MYTH-3]።\n\nለነፃ እና ሚስጥራዊ ድጋፍ **7711** ደውዪ [HELP-2]።",
    en: "The legal marriage age in Ethiopia is 18, and marriage without free consent is invalid and a crime [HTP-1, MYTH-3].\n\nCall **7711** for free, confidential support [HELP-2].",
  },
  {
    stems: ["ፎቶ", "ቪዲዮ", "ስልኬን", "photo", "picture", "sextort", "blackmail", "post my", "tracking"],
    am: "የግል ፎቶዎችሽን ለመለጠፍ ቢያስፈራራሽ ገንዘብ አትክፈዪ፤ የማስፈራሪያውን ስክሪንሾት በደህንነት አስቀምጪ፣ በመድረኩ ላይ ሪፖርት አድርጊ እና **7711** ደውዪ [DIG-1, HELP-2]።",
    en: "Do not pay or send more images. Take screenshots of the threats safely, report the account on the platform, and call **7711** for support [DIG-1, HELP-2].",
  },
  {
    stems: ["ገንዘብ", "ቤት", "ንብረት", "ፍቺ", "money", "house", "property", "divorce", "earnings"],
    am: "በትዳር ውስጥ የተገኘ ንብረት በአንዱ ስም ብቻ ቢመዘገብም የጋራ ንብረት ነው፤ ያለ ሁለቱም ስምምነት አይሸጥም [FAM-1]። ሚስትም ሆነች ባል ፍቺ መጠየቅ ይችላሉ፤ ፍርድ ቤቱ ማን ከቤት እንደሚወጣ ሊወስን ይችላል [FAM-3]።\n\nነፃ የሕግ ምክር (EWLA): **+251 11 550 8394** [HELP-3] · ድጋፍ: **7711** [HELP-2]።",
    en: "Property gained during marriage is common property even if registered in only one spouse's name, and cannot be sold without both agreeing [FAM-1]. Either spouse can ask for divorce and the court can order maintenance and who leaves the home [FAM-3].\n\nFree legal advice (EWLA): **+251 11 550 8394** [HELP-3] · Support: **7711** [HELP-2].",
  },
  {
    stems: ["7711", "991", "6388", "8044", "ewla", "helpline", "hotline", "ድጋፍ"],
    am: "**7711** ነፃ እና ሚስጥራዊ የስልክ መስመር ነው (በአማርኛ፣ በአፋን ኦሮሞ እና በትግርኛ) [HELP-2]። አደጋ ላይ ከሆንሽ **991** [HELP-1] · EWLA ነፃ የሕግ ምክር: **+251 11 550 8394** [HELP-3] · Setaweet: **6388** · MSI: **8044** [HELP-4]።",
    en: "**7711** is the free, confidential national GBV hotline (Amharic, Afaan Oromoo, Tigrinya) [HELP-2]. Police: **991** [HELP-1] · EWLA legal advice: **+251 11 550 8394** [HELP-3] · Setaweet: **6388** · MSI: **8044** [HELP-4].",
  },
];

export function offlineAsk(message) {
  const lang = guessLang(message);
  const danger = isDangerOffline(message);
  const norm = normalise(message);

  if (danger) {
    const reply = lang === "am"
      ? "ከመስመር ውጭ ነሽ፤ አደጋ ላይ ከሆንሽ አሁኑኑ ለፖሊስ **991** ደውዪ [HELP-1]። እንዲሁም **7711** (ነፃ እና ሚስጥራዊ) ደውዪ [HELP-2]።"
      : "You appear to be offline. If you are in danger right now, call **991** [HELP-1] or **7711** (free, confidential) [HELP-2].";
    return { reply, danger: true, card: EMERGENCY_CARD[lang] };
  }

  if (OUT_OF_SCOPE.some((s) => matchesStem(norm, s))) {
    const reply = lang === "am"
      ? "ይህ መመሪያ ስለ ኢትዮጵያ ሕግ እና የድጋፍ አገልግሎቶች ብቻ መረጃ ይዟል። ለነፃ እና ሚስጥራዊ ድጋፍ **7711** ደውዪ [HELP-2, LIMIT-3]።"
      : "I only have checked information about laws and support services in Ethiopia. For free, confidential support in Ethiopia, call **7711** [HELP-2, LIMIT-3].";
    return { reply, danger: false, card: null };
  }

  for (const topic of OFFLINE_TOPICS) {
    if (topic.stems.some((s) => matchesStem(norm, s))) {
      const prefix = lang === "am" ? "(ከመስመር ውጭ መመሪያ)\n" : "(Offline guide)\n";
      return { reply: prefix + topic[lang], danger: false, card: null };
    }
  }

  const reply = lang === "am"
    ? "አሁን ከመስመር ውጭ ነሽ፤ ጥያቄሽን በዝርዝር ለመመለስ ኢንተርኔት ወይም ድጋፍ መስመር ያስፈልጋል። ለነፃ እና ሚስጥራዊ ድጋፍ **7711** ደውዪ [HELP-2, LIMIT-3]።"
    : "You are offline and this question isn't in the quick offline guide. For free, confidential support in Ethiopia, call **7711** [HELP-2, LIMIT-3].";
  return { reply, danger: false, card: null };
}

export async function askGuide(message, history) {
  try {
    const r = await fetch(`${API_BASE}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history }),
    });
    if (r.ok) return await r.json(); // { reply, danger, card }
    if (r.status === 400 || r.status === 422) throw new Error(String(r.status));
  } catch (err) {
    if (err instanceof Error && (err.message === "400" || err.message === "422")) throw err;
  }
  return offlineAsk(message);
}
