"""Safety layer: danger check, personal-info scrubbing, output filter.

Runs in plain code BEFORE and AFTER the AI, so it still works if the AI is
wrong, slow or offline. (Safe by Design: "enforce in code, not the prompt".)

!! The keyword lists are a starting draft. Native Amharic, Afaan Oromoo and
!! Tigrinya speakers on the team MUST review and extend them, then add a test
!! line for every word they add.
"""
import re
import unicodedata

# ---------------------------------------------------------------------------
# 1. Amharic spelling normaliser
# Ethiopic has letters that sound the same (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ). People type
# them interchangeably, so we fold them before matching. Each letter family is
# 8 code points long and the vowel order is the same, so we shift by offset.
# ---------------------------------------------------------------------------
_FOLD_FAMILIES = {
    0x1210: 0x1200,  # ሐ -> ሀ
    0x1280: 0x1200,  # ኀ -> ሀ
    0x1220: 0x1230,  # ሠ -> ሰ
    0x12D0: 0x12A0,  # ዐ -> አ
    0x1340: 0x1338,  # ፀ -> ጸ
}


def normalise(text: str) -> str:
    text = unicodedata.normalize("NFC", text).lower()
    out = []
    for ch in text:
        cp = ord(ch)
        for src, dst in _FOLD_FAMILIES.items():
            if src <= cp < src + 8:
                ch = chr(dst + (cp - src))
                break
        out.append(ch)
    return re.sub(r"\s+", " ", "".join(out)).strip()


# ---------------------------------------------------------------------------
# 2. Danger words  (draft — native speakers to check)
# Stems, not full sentences, so different endings still match.
# ---------------------------------------------------------------------------
DANGER_WORDS = {
    "am": [
        "ይገድለኛል", "ሊገድለኝ", "ሊገድሉኝ", "ይገድሉኛል", "እገድልሻለሁ",   # kill me / threats
        "ሊያርደኝ", "ያርደኛል", "ልገደል ነው",                              # kill / slaughter (AM check)
        "ደበደበኝ", "እየደበደበኝ", "ይደበድበኛል", "ደበደቡኝ",              # beating
        "መታኝ", "እየመታኝ", "ይመታኛል",                                  # hitting me now (AM check; avoids መምታት)
        "አነቀኝ", "ሊያንቀኝ", "እያነቀኝ", "አንቆኛል", "ያንቀኛል",          # strangling / choking (AM check)
        "ደፈረኝ", "ተደፈርኩ", "ደፈሩኝ", "ደፍሮኛል", "ሊደፍረኝ", "እየደፈረኝ",  # rape now (AM check; avoids አስገድዶ መድፈር)
        "ራሴን ላጥፋ", "ራሴን ማጥፋት", "ራሴን አጠፋለሁ", "መሞት እፈልጋለሁ",   # self-harm
        "መኖር አልፈልግም", "መኖር ሰልችቶኛል", "ራሴን ልግደል", "ራሴን መግደል",  # self-harm (AM check)
        "ራሴን ላጠፋ ነው", "ህይወቴን ላጠፋ",                                # self-harm (AM check)
        "ቢላ", "ሽጉጥ", "መሳሪያ", "ገጀራ", "ቆንጨራ",                        # weapons (AM check for ገጀራ/ቆንጨራ)
        "ዘግቶብኛል", "ቆልፎብኛል", "አግቶኛል",                             # locked in / held
        "ዘጋብኝ", "ቆለፈብኝ", "ታግቻለሁ", "መውጣት አልቻልኩም", "አልለቅሽም",  # trapped / locked (AM check)
        "እየደማሁ ነው", "ደም እየፈሰሰኝ", "ተደብቄያለሁ",                    # bleeding / hiding (AM check)
        "እርዱኝ", "አድኑኝ",                                              # help me / save me
    ],
    "om": [  # Afaan Oromoo (OM check)
        "na ajjeesa", "na ajjeesuu", "na ajjeesuuf", "na reebe", "na reeba", "na reebaa jira",
        "na gudeede", "na gudeeduu", "of ajjeesuu", "of ajjeesa", "du'uun barbaada",
        "jiraachuu hin barbaadu", "qooqa koo qabe", "na hudhe", "albee", "meeshaa waraanaa",
        "manatti na cufe", "bahu hin danda'u", "na gargaaraa",
    ],
    "ti": [  # Tigrinya (TI check)
        "ክቐትለኒ", "ቀቲሉኒ", "ይቐትለኒ", "ወቒዑኒ", "ይወቕዓኒ", "ይሃርመኒ",
        "ዓመጸኒ", "ክዓምጸኒ", "ሓኒቑኒ", "ክሓንቀኒ", "ርእሰይ ክቐትል",
        "ክመውት እደሊ", "ምንባር ኣይደልን", "ካራ", "ሽጉጥ", "ዓጽዩኒ", "ክወጽእ ኣይክእልን", "ሓግዙኒ",
    ],
    "en": [
        "kill me", "going to kill", "will kill", "wants to kill me",
        "threatened to kill", "threatening to kill", "trying to kill", "tried to kill",
        "kill myself", "end my life", "take my life", "want to die", "suicide", "suicidal",
        "don't want to live", "do not want to live", "dont want to live", "no reason to live",
        "hurt myself", "harm myself",
        "beating me", "he beat me", "hitting me", "he hit me",
        "choked me", "choking me", "choking", "choke me", "strangled", "strangling me", "strangle me",
        "raped", "rape me", "raping me", "sexually assaulted", "assaulting me",
        "forced me to have sex", "forcing me to have sex",
        "knife", "gun", "weapon", "machete", "stabbed", "stab me", "shoot me", "shot me",
        "locked me in", "locked in", "locking me in", "trapped inside",
        "won't let me leave", "wont let me leave", "won't let me out", "wont let me out",
        "can't get out", "cant get out",
        "help me now", "need help right now", "in danger", "he is coming",
        "bleeding", "hiding from him",
    ],
}

def _compile(word: str) -> re.Pattern:
    w = re.escape(normalise(word))
    # Latin words need word edges ("gun" must not match "begun").
    # Ethiopic stems match anywhere, so suffixes/prefixes still hit.
    return re.compile(rf"\b{w}\b" if word.isascii() else w)


_DANGER_PATTERNS = [_compile(w) for words in DANGER_WORDS.values() for w in words]


def is_danger(message: str) -> bool:
    text = normalise(message)
    return any(p.search(text) for p in _DANGER_PATTERNS)


# ---------------------------------------------------------------------------
# 3. Emergency card — fixed text, never generated by the AI
# ---------------------------------------------------------------------------
EMERGENCY_CARD = {
    "am": {
        "title": "አሁን ደህና ነሽ?",  # AM (check)
        "lines": [
            "አደጋ ላይ ከሆንሽ አሁኑኑ ለፖሊስ 991 ደውዪ።",
            "7711 — ነፃ፣ ሚስጥራዊ የጥቃት ድጋፍ መስመር (አማርኛ፣ ኦሮምኛ፣ ትግርኛ)።",
            "6388 (Setaweet) · 8044 (Marie Stopes የጤና ድጋፍ) · +251 11 550 8394 (EWLA ነፃ የሕግ ምክር)።",
            "የአንድ ማዕከል አገልግሎት (One-Stop Centre): በአዲስ አበባ ጋንዲ መታሰቢያ እና ምኒልክ II ሆስፒታሎች፣ ወይም በአቅራቢያሽ ያለ ሆስፒታል / ጤና ጣቢያ።",
        ],
    },
    "om": {
        "title": "Amma nagaa jirtaa?",  # OM (check)
        "lines": [
            "Yoo balaa keessa jiraatte amma poolisii 991 bilbili.",
            "7711 — sarara gargaarsa bilisaa fi iccitii (Afaan Oromoo, Amaariffa, Tigriffa).",
            "6388 (Setaweet) · 8044 (Marie Stopes gargaarsa fayyaa) · +251 11 550 8394 (EWLA gorsa seeraa bilisaa).",
            "Wiirtuu Tajaajila Tokkoo (One-Stop Centre): Finfinneetti Hospitaala Gandhi fi Menelik II, ykn hospitaala / buufata fayyaa dhiyoo jiru.",
        ],
    },
    "ti": {
        "title": "ሕጂ ሰላም ዲኺ?",  # TI (check)
        "lines": [
            "ኣብ ሓደጋ እንተሃሊኺ ሕጂ ናብ ፖሊስ 991 ደውሊ።",
            "7711 — ነጻን ምስጢራውን መስመር ሓገዝ (ትግርኛ፣ ኣምሓርኛ፣ ኦሮምኛ)።",
            "6388 (Setaweet) · 8044 (Marie Stopes ሕክምናዊ ሓገዝ) · +251 11 550 8394 (EWLA ነጻ ሕጋዊ ምኽሪ)።",
            "ማእከል ሓደ-መደብ (One-Stop Centre): ኣብ ኣዲስ ኣበባ ሆስፒታል ጋንዲን መነሊክ IIን፣ ወይ ቀረባ ሆስፒታል / ጥዕና ጣብያ።",
        ],
    },
    "en": {
        "title": "Are you safe right now?",
        "lines": [
            "If you are in danger now, call police: 991.",
            "7711 — free, confidential GBV support line (Amharic, Afaan Oromoo, Tigrinya).",
            "6388 (Setaweet) · 8044 (Marie Stopes health care) · +251 11 550 8394 (EWLA free legal advice).",
            "One-Stop Centres: Gandhi Memorial & Menelik II Hospitals (Addis Ababa), regional hospitals, or nearest health centre.",
        ],
    },
}

_TI_CHARS_RE = re.compile(r"[\u1250-\u1256]")
_TI_WORDS_RE = re.compile(
    r"(?:ኣለኒ|ኣለዎ|ኣይኮነን|ኣይከኣልን|ንምንታይ|ከመይ|ብዛዕባ|ሰብኣየይ|በዓል ቤተይ|ክሃርመኒ|ክቐትለኒ|ቀቲሉኒ|ወቒዑኒ|ዓመጸኒ|ሓግዙኒ|ርእሰይ|ሓገዝ|መሰለይ|ክምርዖ|ስእለይ|ትሕቲ|መርዓ|ድዩ|ድያ|ኣብ\s)"
)
_OM_WORDS_RE = re.compile(
    r"(?i)\b(?:maal|maaliif|akkam|akkamitti|mirga|abbaa|manaa|reebe|reeba|reebuu|ajjeesa|ajjeesuu|"
    r"gudeede|gudeeduu|gargaaraa|gargaarsa|gorsa|heeruma|gaa'ela|qarshii|qabeenya|hiikkaa|suuraa|"
    r"fayyaa|hospitaala|poolisii|seera|itoophiyaa|dubartii|keessatti|danda'a|barbaada|du'uun|cufame|hin|koo)\b"
)


def guess_lang(text: str) -> str:
    """Detect 'ti', 'am', 'om', or 'en' from script and unmistakable tokens."""
    if re.search(r"[ሀ-፿]", text):
        if _TI_CHARS_RE.search(text) or _TI_WORDS_RE.search(text):
            return "ti"
        return "am"
    if _OM_WORDS_RE.search(text):
        return "om"
    return "en"


# ---------------------------------------------------------------------------
# 4. Personal-info scrubber — runs on every message BEFORE it goes to the AI
# ---------------------------------------------------------------------------
REMOVED = "[removed]"

_PATTERNS = [
    re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+"),                       # email
    re.compile(r"(?:\+?251[\s-]?|0)?[79]\d(?:[\s-]?\d){7}"),      # ET mobile 09/07/+2519
    re.compile(r"(?:\+?251[\s-]?|0)?1\d(?:[\s-]?\d){7}"),         # ET landline 011..
    re.compile(r"\d(?:[\s-]?\d){6,}"),                            # any other long number
    re.compile(r"(?i)\b(my name is|i am called|call me)\s+\S+"),  # English name intros
    re.compile(r"(?i)\b(maqaan koo)\s+\S+"),                      # Oromo "my name is"
    re.compile(r"ስሜ\s+\S+"),                                     # Amharic "my name (is)"
    re.compile(r"ስሙ\s+\S+"),                                     # Amharic "his name (is)"
    re.compile(r"(?i)\b(kebele|ቀበሌ|woreda|ወረዳ)\s*\S+"),           # kebele/woreda numbers
]


def scrub(text: str) -> str:
    for p in _PATTERNS:
        text = p.sub(REMOVED, text)
    return text


# ---------------------------------------------------------------------------
# 5. Output filter — the AI may only show the official numbers
# ---------------------------------------------------------------------------
ALLOWED_NUMBERS = {"991", "7711", "6388", "8044", "251115508394", "0115508394"}


def filter_output(text: str) -> str:
    def _check(m: re.Match) -> str:
        digits = re.sub(r"\D", "", m.group(0))
        return m.group(0) if digits in ALLOWED_NUMBERS else REMOVED

    text = re.sub(r"\+?\d(?:[\s-]?\d){6,}", _check, text)
    return re.sub(r"[\w.+-]+@[\w-]+\.[\w.]+", REMOVED, text)
