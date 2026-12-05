// OWNER: Person 2. Calls the backend through the Vite proxy (/api -> localhost:8000).
// Includes a zero-storage multilingual offline fallback (am, om, ti, en) with all official help centres/numbers.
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

const TI_CHARS_RE = /[\u1250-\u1256]/;
const TI_WORDS_RE = /(?:ኣለኒ|ኣለዎ|ኣይኮነን|ኣይከኣልን|ንምንታይ|ከመይ|ብዛዕባ|ሰብኣየይ|በዓል ቤተይ|ክሃርመኒ|ክቐትለኒ|ቀቲሉኒ|ወቒዑኒ|ዓመጸኒ|ሓግዙኒ|ርእሰይ|ሓገዝ|መሰለይ|ክምርዖ|ስእለይ|ትሕቲ|መርዓ|ድዩ|ድያ|ኣብ\s)/;
const OM_WORDS_RE = /\b(?:maal|maaliif|akkam|akkamitti|mirga|abbaa|manaa|reebe|reeba|reebuu|ajjeesa|ajjeesuu|gudeede|gudeeduu|gargaaraa|gargaarsa|gorsa|heeruma|gaa'ela|qarshii|qabeenya|hiikkaa|suuraa|fayyaa|hospitaala|poolisii|seera|itoophiyaa|dubartii|keessatti|danda'a|barbaada|du'uun|cufame|hin|koo)\b/i;

export function guessLang(text) {
  if (/[\u1200-\u137f]/.test(text)) {
    return (TI_CHARS_RE.test(text) || TI_WORDS_RE.test(text)) ? "ti" : "am";
  }
  return OM_WORDS_RE.test(text) ? "om" : "en";
}

const EMERGENCY_CARD = {
  am: {
    title: "አሁን ደህና ነሽ?",
    lines: [
      "አደጋ ላይ ከሆንሽ አሁኑኑ ለፖሊስ 991 ደውዪ።",
      "7711 — ነፃ፣ ሚስጥራዊ የጥቃት ድጋፍ መስመር (አማርኛ፣ ኦሮምኛ፣ ትግርኛ)።",
      "6388 (Setaweet) · 8044 (Marie Stopes የጤና ድጋፍ) · +251 11 550 8394 (EWLA ነፃ የሕግ ምክር)።",
      "የአንድ ማዕከል አገልግሎት (One-Stop Centre): በአዲስ አበባ ጋንዲ መታሰቢያ እና ምኒልክ II ሆስፒታሎች፣ ወይም በአቅራቢያሽ ያለ ሆስፒታል / ጤና ጣቢያ።",
    ],
  },
  om: {
    title: "Amma nagaa jirtaa?",
    lines: [
      "Yoo balaa keessa jiraatte amma poolisii 991 bilbili.",
      "7711 — sarara gargaarsa bilisaa fi iccitii (Afaan Oromoo, Amaariffa, Tigriffa).",
      "6388 (Setaweet) · 8044 (Marie Stopes gargaarsa fayyaa) · +251 11 550 8394 (EWLA gorsa seeraa bilisaa).",
      "Wiirtuu Tajaajila Tokkoo (One-Stop Centre): Finfinneetti Hospitaala Gandhi fi Menelik II, ykn hospitaala / buufata fayyaa dhiyoo jiru.",
    ],
  },
  ti: {
    title: "ሕጂ ሰላም ዲኺ?",
    lines: [
      "ኣብ ሓደጋ እንተሃሊኺ ሕጂ ናብ ፖሊስ 991 ደውሊ።",
      "7711 — ነጻን ምስጢራውን መስመር ሓገዝ (ትግርኛ፣ ኣምሓርኛ፣ ኦሮምኛ)።",
      "6388 (Setaweet) · 8044 (Marie Stopes ሕክምናዊ ሓገዝ) · +251 11 550 8394 (EWLA ነጻ ሕጋዊ ምኽሪ)።",
      "ማእከል ሓደ-መደብ (One-Stop Centre): ኣብ ኣዲስ ኣበባ ሆስፒታል ጋንዲን መነሊክ IIን፣ ወይ ቀረባ ሆስፒታል / ጥዕና ጣብያ።",
    ],
  },
  en: {
    title: "Are you safe right now?",
    lines: [
      "If you are in danger now, call police: 991.",
      "7711 — free, confidential GBV support line (Amharic, Afaan Oromoo, Tigrinya).",
      "6388 (Setaweet) · 8044 (Marie Stopes health care) · +251 11 550 8394 (EWLA free legal advice).",
      "One-Stop Centres: Gandhi Memorial & Menelik II Hospitals (Addis Ababa), regional hospitals, or nearest health centre.",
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
  "na ajjeesa", "na ajjeesuu", "na ajjeesuuf", "na reebe", "na reeba", "na reebaa jira",
  "na gudeede", "na gudeeduu", "of ajjeesuu", "of ajjeesa", "du'uun barbaada", "jiraachuu hin barbaadu",
  "qooqa koo qabe", "na hudhe", "albee", "meeshaa waraanaa", "manatti na cufe", "bahu hin danda'u", "na gargaaraa",
  "ክቐትለኒ", "ቀቲሉኒ", "ይቐትለኒ", "ወቒዑኒ", "ይወቕዓኒ", "ይሃርመኒ",
  "ዓመጸኒ", "ክዓምጸኒ", "ሓኒቑኒ", "ክሓንቀኒ", "ርእሰይ ክቐትል",
  "ክመውት እደሊ", "ምንባር ኣይደልን", "ካራ", "ሽጉጥ", "ዓጽዩኒ", "ክወጽእ ኣይክእልን", "ሓግዙኒ",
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

const OUT_OF_SCOPE = ["kenya", "uganda", "tanzania", "rwanda", "sudan", "somalia", "nigeria", "ኬንያ", "ዩጋንዳ", "ሱዳን", "keeniyaa", "yugaandaa", "ኬንያን"];

const OFFLINE_HELP_BLOCK = {
  am: "የድጋፍ መስመሮች እና ማዕከላት:\n• 7711 — ነፃ፣ ሚስጥራዊ የጥቃት ድጋፍ (አማርኛ፣ ኦሮምኛ፣ ትግርኛ) [HELP-2]\n• 991 — የአደጋ ጊዜ ፖሊስ [HELP-1]\n• +251 11 550 8394 — EWLA ነፃ የሕግ ምክር [HELP-3]\n• 6388 — Setaweet \"አለኝታ\" · 8044 — Marie Stopes የጤና ድጋፍ [HELP-4]\n• የአንድ ማዕከል አገልግሎት (One-Stop Centres): በአዲስ አበባ ጋንዲ መታሰቢያ እና ምኒልክ II ሆስፒታሎች፣ የክልል ሆስፒታሎች እና የዩኒቨርሲቲ የሕግ እርዳታ ማዕከላት [HELP-5, FAM-6]",
  om: "Sararootaa fi Wiirtuulee Gargaarsaa:\n• 7711 — Gargaarsa bilisaa fi iccitii (Afaan Oromoo, Amaariffa, Tigriffa) [HELP-2]\n• 991 — Poolisii yeroo balaa [HELP-1]\n• +251 11 550 8394 — EWLA gorsa seeraa bilisaa [HELP-3]\n• 6388 — Setaweet \"Alegnta\" · 8044 — Marie Stopes tajaajila fayyaa [HELP-4]\n• Wiirtuulee Tajaajila Tokkoo (One-Stop Centres): Hospitaala Gandhi fi Menelik II (Finfinnee), hospitaala naannoo fi wiirtuu gargaarsa seeraa yuunivarsiitii [HELP-5, FAM-6]",
  ti: "መስመራትን ማእከላትን ሓገዝ:\n• 7711 — ነጻን ምስጢራውን ሓገዝ (ትግርኛ፣ ኣምሓርኛ፣ ኦሮምኛ) [HELP-2]\n• 991 — ህጹጽ ፖሊስ [HELP-1]\n• +251 11 550 8394 — EWLA ነጻ ሕጋዊ ምኽሪ [HELP-3]\n• 6388 — Setaweet \"ኣለኝታ\" · 8044 — Marie Stopes ኣገልግሎት ጥዕና [HELP-4]\n• ማእከላት ሓደ-መደብ (One-Stop Centres): ሆስፒታል ጋንዲን መነሊክ IIን (ኣዲስ ኣበባ)፣ ክልላዊ ሆስፒታላትን ማእከላት ሕጋዊ ሓገዝ ዩኒቨርሲቲን [HELP-5, FAM-6]",
  en: "Official Help Centres & Numbers:\n• 7711 — Free, confidential GBV hotline (Amharic, Afaan Oromoo, Tigrinya) [HELP-2]\n• 991 — Emergency police [HELP-1]\n• +251 11 550 8394 — EWLA free legal advice [HELP-3]\n• 6388 — Setaweet \"Alegnta\" · 8044 — Marie Stopes Ethiopia [HELP-4]\n• One-Stop Centres: Gandhi Memorial & Menelik II Hospitals (Addis Ababa), regional hospitals, & university legal-aid centres [HELP-5, FAM-6]",
};

const OFFLINE_TOPICS = [
  {
    stems: ["እምቢ", "ወሲብ", "ያለፈቃድ", "በግድ", "dirqisiis", "gudeed", "walqunnamtii saalaa", "hayyama", "diduu", "ግዱድ ወሲብ", "ግብረ-ዓመጽ", "ዓመጽ", "ብዘይ ፍቓድ", "marital rape", "forced sex", "force me to have sex", "forces me to have sex", "say no", "refuse", "coerc", "rape", "sex"],
    am: "ሰውነትሽ ያንቺ ነው፤ ትዳር ማለት ያለፈቃድሽ በግድ መደረግ አለበት ማለት አይደለም [MYTH-2]።\nበአሁኑ የወንጀል ሕግ በትዳር ውስጥ የሚፈጸም አስገድዶ መድፈር \"አስገድዶ መድፈር\" ተብሎ ባይከሰስም [MR-1]፣ በኃይል፣ በድብደባ ወይም በማስፈራራት ማስገደድ ግን በሕግ የሚያስጠይቅ ወንጀል ነው [MR-2]። በግድ ወሲብ ከተፈጸመብሽ በ72 ሰዓት ውስጥ ወደ ጤና ተቋም ወይም አንድ ማዕከል ሂጂ [MR-3]።",
    om: "Qaamni kee kan keeti; gaa'elli hayyama bilisaa barbaada [MYTH-2]. Seera yakkaa ammaa jalatti gudeeddiin gaa'ela keessaa akka \"gudeeddiitti\" hin himatamu [MR-1], garuu humnaan, reebichaan ykn doorsisaan dirqisiisuun seeraan yakka dha [MR-2]. Walqunnamtii saalaa dirqii erga mudatee sa'aatii 72 keessatti buufata fayyaa ykn Wiirtuu Tajaajila Tokkoo dhaqi [MR-3].",
    ti: "ኣካልኪ ናትኪ እዩ፤ ሓዳር ብናጻ ፍቓድ እዩ ዝምስረት [MYTH-2]። ብሕጂ ዘሎ ሕጊ ገበን ኣብ ሓዳር ዝፍጸም ግዱድ ወሲብ ከም \"ግብረ-ዓመጽ\" ኣይክሰስን [MR-1]፣ እንተኾነ ብሓይሊ፣ ብምህራም ወይ ብምፍርራሕ ምግዳድ ብሕጊ ገበን እዩ [MR-2]። ብግዲ ወሲብ እንተተፈጺሙኪ ኣብ ውሽጢ 72 ሰዓታት ናብ ትካል ጥዕና ወይ ማእከል ሓደ-መደብ ኪዲ [MR-3]።",
    en: "Your body is yours [MYTH-2]. Ethiopia's Criminal Code does not currently prosecute forced sex within marriage as \"rape\" [MR-1], but beating, injury, threats, and coercion remain crimes [MR-2]. After any forced sex, go to a health facility or One-Stop Centre ideally within 72 hours [MR-3].",
  },
  {
    stems: ["መምታት", "ስሳሳት", "reebuu", "reebe", "reeba", "miidhuu", "abbaa manaa", "ክሃርመኒ", "ምህራም", "ወቒዑኒ", "ሰብኣየይ", "hit", "beat", "discipline", "slap"],
    am: "ባልሽ የመምታት መብት የለውም። ሕጉ ሚስትን መምታትን እንደ ወንጀል ይቆጥራል [MYTH-1]፤ በወንጀል ሕግ አንቀጽ 564 መሠረት ይቀጣል [LAW-1]። ጥቃት መቼም የአንቺ ጥፋት አይደለም [DEF-4]።",
    om: "Abbaan manaa kee si reebuuf mirga hin qabu [MYTH-1]. Seera Yakkaa Keewwata 564 jalatti miidhaan haadha manaa irratti raawwatamu ni adabama [LAW-1]. Jeequmsi yoomiyyuu balleessaa kee miti [DEF-4].",
    ti: "ሰብኣይኪ ክሃርመኪ መሰል የብሉን [MYTH-1]። ብሕጊ ገበን ዓንቀጽ 564 ንሰበይቱ ዝጎድእ ሰብኣይ ይቕጻዕ እዩ [LAW-1]። ዓመጽ ፈጺሙ ጌጋኺ ኣይኮነን [DEF-4]።",
    en: "No—your husband has no right to hit you [MYTH-1]. Under Criminal Code Art. 564, partner violence is punishable like any other injury [LAW-1]. Violence is never your fault [DEF-4].",
  },
  {
    stems: ["ሽማግሌ", "የቤተሰብ", "የግል ጉዳይ", "dhimma dhuunfaa", "jaarsummaa", "araara", "maatii", "ብሕታዊ ጉዳይ", "ዕርቂ", "ስድራቤት", "ዓበይቲ ዓዲ", "private matter", "elders", "mediat", "reconcile"],
    am: "በቤት ውስጥ የሚፈጸም ጥቃት የወንጀል ሕግ ይመለከተዋል እንጂ የግል ጉዳይ ብቻ አይደለም። ማንም ከሚጎዳሽ ሰው ጋር እንድትታረቂ ሊያስገድድሽ አይችልም፤ ወደ ፖሊስ ወይም ፍርድ ቤት የመሄድ መብትሽም አይቀርም [MYTH-4]።",
    om: "Jeequmsi mana keessaa seera yakkaatiin ilaallama malee dhimma dhuunfaa qofa miti. Namni si miidhu waliin akka araaramtu eenyu iyyuu si dirqisiisuu hin danda'u; mirgi poolisii ykn mana murtiitti himachuu hin badu [MYTH-4].",
    ti: "ኣብ ቤት ዝፍጸም ዓመጽ ብሕጊ ገበን ዝሕተት እዩ እምበር ብሕታዊ ጉዳይ ጥራይ ኣይኮነን። ምስ ዝጎድኣኪ ሰብ ክትዕረቒ ዝግድደኪ የለን፤ ናብ ፖሊስ ወይ ቤት ፍርዲ ምኻድ መሰልኪ ኣይተርፍን [MYTH-4]።",
    en: "Violence at home is covered by criminal law, not just a private matter. No one can force you to reconcile with someone who hurts you, and mediation does not cancel your right to go to police, a One-Stop Centre, or court [MYTH-4].",
  },
  {
    stems: ["ጠለፋ", "ተጠለፍ", "xalafaa", "butuu", "butamte", "ምጭዋይ", "abduct", "kidnap", "telefa"],
    am: "ሴትን ለጋብቻ መጥለፍ ከ3–10 ዓመት የሚያስቀጣ ወንጀል ነው፤ ከጠለፋ በኋላ ማግባት ወንጀሉን አይሽረውም [HTP-2]። ያለ ነፃ ፈቃድ የሚደረግ ጋብቻ በሕግ ተቀባይነት የለውም [HTP-1]።",
    om: "Gaa'elaaf dubartii butuun (xalafaa) yakka waggaa 3–10 adabsiisu dha; boodarra fuudhuun yakka sana hin haqu [HTP-2]. Gaa'elli hayyama bilisaa malee ta'e seeraan fudhatama hin qabu [HTP-1].",
    ti: "ንመርዓ ጓል ምጭዋይ (ጠለፋ) ካብ 3–10 ዓመት ዘቕጽዕ ገበን እዩ፤ ድሓር ምምርዓው ነቲ ገበን ኣይስርዞን [HTP-2]። ብዘይ ናጻ ፍቓድ ዝግበር መርዓ ሕጋዊ ኣይኮነን [HTP-1]።",
    en: "Abducting a woman for marriage is a crime (3–10 years), and marrying her afterwards does not cancel the crime [HTP-2]. A forced marriage is invalid [HTP-1].",
  },
  {
    stems: ["ሊድሩኝ", "18", "16", "ጋብቻ", "ዕድሜ", "heeruma", "gaa'ela", "umrii 18", "18 gadi", "መርዓ", "ክምርዖ", "ትሕቲ 18", "under 18", "child marriage", "forced marriage", "marry me", "marriage age"],
    am: "ከ18 ዓመት በታች ጋብቻ በሕግ የተከለከለ እና ወንጀል ነው፤ ያለ ነፃ ፈቃድ የሚደረግ ጋብቻም ተቀባይነት የለውም [HTP-1, MYTH-3]።",
    om: "Umriin gaa'elaa seeraa waggaa 18 dha; umrii 18 gadii fi gaa'elli hayyama bilisaa malee ta'e seeraan dhorkaa fi yakka dha [HTP-1, MYTH-3].",
    ti: "ሕጋዊ ዕድመ መርዓ 18 ዓመት እዩ፤ ትሕቲ 18 ዓመትን ብዘይ ናጻ ፍቓድን ዝግበር መርዓ ብሕጊ ገበን እዩ [HTP-1, MYTH-3]።",
    en: "The legal marriage age in Ethiopia is 18, and marriage without free consent is invalid and a crime [HTP-1, MYTH-3].",
  },
  {
    stems: ["ፎቶ", "ቪዲዮ", "ስልኬን", "suuraa", "iskirinshootii", "doorsis", "ስእሊ", "ስእለይ", "ቪድዮ", "ምፍርራሕ", "photo", "picture", "sextort", "blackmail", "post my", "tracking"],
    am: "የግል ፎቶዎችሽን ለመለጠፍ ቢያስፈራራሽ ገንዘብ አትክፈዪ፤ የማስፈራሪያውን ስክሪንሾት በደህንነት አስቀምጪ እና በመድረኩ ላይ ሪፖርት አድርጊ [DIG-1]።",
    om: "Suuraa dhuunfaa kee maxxansuuf yoo si doorsise qarshii hin kaffalin; iskirinshootii doorsisaa bakka nagaa kaa'i fi miidiyaa irratti gabaasi [DIG-1].",
    ti: "ብሕታዊ ስእልታትኪ ክዝርግሕ እንተኣፈራሪሑኪ ገንዘብ ኣይትኽፈሊ፤ ስክሪንሾት ብውሑስ ኣቐምጢን ኣብቲ መድረኽ ሪፖርት ግበሪን [DIG-1]።",
    en: "Do not pay or send more images. Take screenshots of the threats safely and report the account on the platform [DIG-1].",
  },
  {
    stems: ["ገንዘብ", "ቤት", "ንብረት", "ፍቺ", "qarshii", "qabeenya", "mana", "hiikkaa", "maallaqa", "ንብረት", "ገዛ", "ፍትሕ", "money", "house", "property", "divorce", "earnings"],
    am: "በትዳር ውስጥ የተገኘ ንብረት በአንዱ ስም ብቻ ቢመዘገብም የጋራ ንብረት ነው፤ ያለ ሁለቱም ስምምነት አይሸጥም [FAM-1]። ሚስትም ሆነች ባል ፍቺ መጠየቅ ይችላሉ፤ ፍርድ ቤቱ ማን ከቤት እንደሚወጣ ሊወስን ይችላል [FAM-3]።",
    om: "Qabeenyi gaa'ela keessatti argame maqaa nama tokkootiin galmaa'us qabeenya waliinii ti; hayyama lamaanii malee hin gurguramu [FAM-1]. Haati manaas ta'e abbaan manaa hiikkaa gaafachuu danda'u; manni murtii eenyu akka manaa bahu murteessuu danda'a [FAM-3].",
    ti: "ኣብ ውሽጢ ሓዳር ዝተረኽበ ንብረት ብስም ሓደ ሰብ ጥራይ እንተተመዝገበ'ውን ናይ ሓባር ንብረት እዩ [FAM-1]። ሰበይቲ ይኹን ሰብኣይ ፍትሕ ክሓቱ ይኽእሉ እዮም፤ ቤት ፍርዲ መን ካብ ገዛ ከም ዝወጽእ ክውስን ይኽእል [FAM-3]።",
    en: "Property gained during marriage is common property even if registered in only one spouse's name, and cannot be sold without both agreeing [FAM-1]. Either spouse can ask for divorce and the court can order maintenance and who leaves the home [FAM-3].",
  },
  {
    stems: ["7711", "991", "6388", "8044", "ewla", "setaweet", "marie stopes", "gandhi", "menelik", "one-stop", "osc", "helpline", "hotline", "ድጋፍ", "gargaarsa", "ሓገዝ"],
    am: "በአስቸኳይ ጊዜ ወደ እነዚህ የድጋፍ መስመሮች እና ማዕከላት መደወል ወይም መሄድ ትችያለሽ [HELP-1, HELP-2, HELP-3, HELP-4, HELP-5]።",
    om: "Yeroo kamuu sararootaa fi wiirtuulee gargaarsaa armaan gadii bilbiluu ykn dhaquu dandeessa [HELP-1, HELP-2, HELP-3, HELP-4, HELP-5].",
    ti: "ኣብ ዝኾነ እዋን ናብዞም መስመራትን ማእከላትን ሓገዝ ክትድውሊ ወይ ክትከዲ ትኽእሊ ኢኺ [HELP-1, HELP-2, HELP-3, HELP-4, HELP-5]።",
    en: "You can contact these verified helplines and support centres anytime [HELP-1, HELP-2, HELP-3, HELP-4, HELP-5].",
  },
];

const GREY_TOPICS = [
  {
    stems: ["ፍቅረኛዬ", "ቅናት", "ስልኬን ይፈትሻል", "ከጓደኞቼ", "ስለሚወደኝ", "ተጨንቄያለሁ", "jealous", "possessive", "checks my phone", "keep me from friends"],
    am: "የምትሰማሽ ጭንቀት ተገቢ ነው። እውነተኛ ፍቅር ነፃነትሽንና ጓደኞችሽን ያከብራል፤ \"ስለምወድሽ ነው\" እያለ መቆጣጠር ግን ጤናማ አይደለም [GREY-1, SIGN-1]።\n\nነፃነት ስትጠይቂ ወይም ስትቃወሚ እንዴት ይመልስልሻል?",
    om: "Yaaddoon sitti dhaga'amu sirrii dha. Jaalalli dhugaan bilisummaa kee fi hiriyoota kee kabaja; to'annaan garuu kunuunsa miti [GREY-1, SIGN-1].\n\nYeroo bilisummaa gaafattu akkamitti deebisa?",
    ti: "ስምዒትኪ ንቡር እዩ። ሓቀኛ ፍቕሪ ናጽነትኪ የኽብር፤ ምቁጽጻር ግን ሓልዮት ኣይኮነን [GREY-1, SIGN-1]።\n\nናጽነትኪ ምስ ሓተትኪ ከመይ ይምልሰልኪ?",
    en: "It makes sense that you feel uneasy. Real care respects your friendships and freedom, whereas tracking or isolating you \"out of love\" is control [GREY-1, SIGN-1].\n\nWhen you ask for space or disagree, how does he usually react?",
  },
  {
    stems: ["ትምህርት", "ሥራዬን", "ከምታሳፍሪ", "ታሳፍሪ", "ይጫኑኛል", "quit school", "drop school", "guilt-trip", "guilt trip", "family pressure"],
    am: "የቤተሰብ ጫና ከባድ ሊሆን ይችላል፤ ነገር ግን በጸጸት ማስጨነቅ ወይም ትምህርትሽን እንድታቆሚ መገፋፋት ጤናማ አይደለም። የራስሽን ሕይወት የመምራት መብት አለሽ [GREY-2, GREY-4]።\n\nበዚህ ጉዳይ ላይ ለራስሽ በጣም የምትፈልጊው ምርጫ ምንድን ነው?",
    om: "Dhiibbaan maatii ulfaataa ta'us, murtoo barnootaa fi jireenya keetii ofii kee filachuuf mirga qabda [GREY-2, GREY-4].\n\nAti ofii keetii maal barbaadda?",
    ti: "ጸቕጢ ስድራ ከቢድ ክኸውን ይኽእል፤ ግን ብዛዕባ ትምህርትኽን ህይወትኽን ባዕልኺ ክትውስኒ መሰል ኣለኪ [GREY-2, GREY-4]።\n\nብልብኺ ክትመርጽዮ እትደልዪ እንታይ እዩ?",
    en: "Family pressure can be heavy, yet constant guilt-tripping or pushing you to quit school crosses your autonomy [GREY-2, GREY-4].\n\nSetting aside their pressure, what do you truly want for yourself right now?",
  },
  {
    stems: ["ጓደኛዬ", "ጓደኞቼ", "ያሸማቅቁኛል", "ሚስጥሬን", "toxic friend", "mock me", "humiliat", "share my secrets"],
    am: "እውነተኛ ጓደኞች ያከብሩሻል፣ ሚስጥርሽንም ይጠብቃሉ፤ በሰው ፊት ማሸማቀቅ ወይም ማስገደድ ድንበር መጣስ ነው [GREY-3, GREY-4]።\n\nከእነሱ ጋር ከቆየሽ በኋላ ምን ይሰማሻል?",
    om: "Hiriyoonni dhugaan si kabaju; fuulduratti si qaanessuun daangaa cabsuu dha [GREY-3, GREY-4].\n\nIsaan waliin erga turtee booda maaltu sitti dhaga'ama?",
    ti: "ሓቀኛ ኣዕሩኽቲ የኽብሩኺ፤ ኣብ ቅድሚ ሰብ ምውራድ ዶብ ምጥሓስ እዩ [GREY-3, GREY-4]።\n\nምስኦም ምስ ጸናሕኪ እንታይ ይስምዓኪ?",
    en: "True friends respect you and protect your privacy; public humiliation or pressure crosses your boundaries [GREY-3, GREY-4].\n\nHow do you feel about yourself after spending time with them?",
  },
  {
    stems: ["ገደብ", "እምቢ ማለት", "ዝምታ", "ማኩረፍ", "boundary", "boundaries", "silent treatment", "walking on eggshells"],
    am: "በተረጋጋ ሁኔታ ገደብ ማበጀት እና \"አይ\" ማለት ጤናማ መብት ነው [GREY-4, SIGN-2]።\n\nሀሳብሽን በነፃነት ስትናገሪ ደህንነትና መከበር ይሰማሻል?",
    om: "Daangaa kaa'uu fi \"lakki\" jechuun mirga fayyaa dha [GREY-4, SIGN-2].\n\nYeroo yaada kee bilisaan dubbattu kabajni sitti dhaga'amaa?",
    ti: "ዶብ ምግባርን \"ኣይፋል\" ምባልን ጥዕና ዘለዎ መሰል እዩ [GREY-4, SIGN-2]።\n\nሓሳብኪ ብናጽነት ክትዛረቢ ከለኺ ቅሳነት ይስምዓኪ ድዩ?",
    en: "Setting boundaries and saying no calmly is healthy and normal [GREY-4, SIGN-2].\n\nDo you feel safe and respected when you speak your honest feelings?",
  },
];

export function offlineAsk(message) {
  const lang = guessLang(message);
  const danger = isDangerOffline(message);
  const norm = normalise(message);
  const helpBlock = OFFLINE_HELP_BLOCK[lang];

  if (danger) {
    const lead = {
      am: "ከመስመር ውጭ ነሽ፤ አደጋ ላይ ከሆንሽ አሁኑኑ ለፖሊስ **991** [HELP-1] ወይም **7711** [HELP-2] ደውዪ።",
      om: "Sarara ala jirta; yoo balaa keessa jiraatte amma poolisii **991** [HELP-1] ykn **7711** [HELP-2] bilbili.",
      ti: "ብዘይ ኢንተርነት ኣለኺ፤ ኣብ ሓደጋ እንተሃሊኺ ሕጂ **991** [HELP-1] ወይ **7711** [HELP-2] ደውሊ።",
      en: "You appear to be offline. If you are in danger right now, call **991** [HELP-1] or **7711** [HELP-2].",
    }[lang];
    return { reply: `${lead}\n\n${helpBlock}`, danger: true, card: EMERGENCY_CARD[lang] };
  }

  if (OUT_OF_SCOPE.some((s) => matchesStem(norm, s))) {
    const oos = {
      am: "ይህ መመሪያ ስለ ኢትዮጵያ ሕግ እና የድጋፍ አገልግሎቶች ብቻ መረጃ ይዟል [LIMIT-3]።",
      om: "Qajeelfamni kun waa'ee seeraa fi tajaajila gargaarsaa Itoophiyaa qofa qaba [LIMIT-3].",
      ti: "እዚ መምርሒ ብዛዕባ ሕግን ኣገልግሎታት ሓገዝን ኢትዮጵያ ጥራይ ዝሓዘ እዩ [LIMIT-3]።",
      en: "I only have checked information about laws and support services in Ethiopia [LIMIT-3].",
    }[lang];
    return { reply: `${oos}\n\n${helpBlock}`, danger: false, card: null };
  }

  for (const topic of OFFLINE_TOPICS) {
    if (topic.stems.some((s) => matchesStem(norm, s))) {
      const prefix = {
        am: "(ከመስመር ውጭ መመሪያ)",
        om: "(Qajeelfama sarara alaa)",
        ti: "(ብዘይ ኢንተርነት መምርሒ)",
        en: "(Offline guide)",
      }[lang];
      return { reply: `${prefix}\n${topic[lang]}\n\n${helpBlock}`, danger: false, card: null };
    }
  }

  for (const grey of GREY_TOPICS) {
    if (grey.stems.some((s) => matchesStem(norm, s))) {
      return { reply: grey[lang], danger: false, card: null };
    }
  }

  const fallback = {
    am: "አሁን ከመስመር ውጭ ነሽ፤ ጥያቄሽን በዝርዝር ለመመለስ ኢንተርኔት ወይም የድጋፍ መስመር ያስፈልጋል [LIMIT-3]።",
    om: "Amma sarara ala jirta; gaaffii kee bal'inaan deebisuuf intarneetii ykn sarara gargaarsaa barbaachisa [LIMIT-3].",
    ti: "ሕጂ ብዘይ ኢንተርነት ኣለኺ፤ ንሕቶኺ ብዝርዝር ንምምላስ ኢንተርነት ወይ መስመር ሓገዝ የድሊ [LIMIT-3]።",
    en: "You are offline and this question isn't in the quick offline guide [LIMIT-3].",
  }[lang];
  return { reply: `${fallback}\n\n${helpBlock}`, danger: false, card: null };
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

async function blobToBase64(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export function offlineVoiceFallback() {
  const reply = `ድምፅ ለመተርጎም ኢንተርኔት ያስፈልጋል። ከመስመር ውጭ መረጃ ለማግኘት ጥያቄሽን በጽሑፍ ጻፊ።\n(Voice input needs internet; type your question to use the offline guide.)\n\n${OFFLINE_HELP_BLOCK.am}`;
  return { reply, danger: false, card: null };
}

export async function askAudio(blob, history) {
  try {
    const audio_b64 = await blobToBase64(blob);
    const r = await fetch(`${API_BASE}/ask-audio`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audio_b64, mime_type: blob.type || "audio/webm", history }),
    });
    if (r.ok) return await r.json(); // { reply, danger, card }
    if (r.status === 400 || r.status === 422) throw new Error(String(r.status));
  } catch (err) {
    if (err instanceof Error && (err.message === "400" || err.message === "422")) throw err;
  }
  return offlineVoiceFallback();
}
