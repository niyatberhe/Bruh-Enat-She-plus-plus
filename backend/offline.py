"""Offline knowledge-pack responder used when Gemini is unreachable or throttled.

Parses backend/knowledge_pack.md directly so there is one source of truth,
reuses safety.normalise / safety.filter_output, and enforces the same rules:
- Supports Amharic (am), Afaan Oromoo (om), Tigrinya (ti), and English (en).
- Cites [ID] for every fact.
- On danger, puts 991 and 7711 first, followed by all other help centres/numbers.
- On marital rape, is honest about Art. 620 [MR-1] AND includes [MR-2] + [MR-3].
- On every offline fallback, includes 7711 plus EWLA, Setaweet (6388),
  Marie Stopes (8044), and One-Stop Centres (Gandhi Memorial & Menelik II).
"""
import re
from pathlib import Path

import safety

_PACK_PATH = Path(__file__).parent / "knowledge_pack.md"
_ENTRY_RE = re.compile(r"^\[([A-Z]+-\d+)\]\s*(.+)$")
_LANG_LINE = {"AM (check):": "am", "OM (check):": "om", "TI (check):": "ti"}


def _load_entries(path: Path = _PACK_PATH) -> dict[str, dict[str, str]]:
    entries: dict[str, dict[str, str]] = {}
    cur_id: str | None = None
    en_lines: list[str] = []

    def _flush() -> None:
        if cur_id is not None:
            entries.setdefault(cur_id, {})["en"] = " ".join(en_lines).strip()

    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        m = _ENTRY_RE.match(line)
        if m:
            _flush()
            cur_id = m.group(1)
            en_lines = [m.group(2).strip()]
            entries[cur_id] = {"en": "", "am": "", "om": "", "ti": ""}
            continue
        if cur_id is None:
            continue
        matched_lang = next((code for prefix, code in _LANG_LINE.items() if line.startswith(prefix)), None)
        if matched_lang:
            entries[cur_id][matched_lang] = line.split(":", 1)[1].strip()
        elif line.startswith("SOURCE:") or line == "---":
            _flush()
            cur_id = None
            en_lines = []
        elif line:
            en_lines.append(line.lstrip("- ").strip())
    _flush()
    return entries


ENTRIES = _load_entries()

_OUT_OF_SCOPE = (
    "kenya", "uganda", "tanzania", "rwanda", "sudan", "somalia", "nigeria",
    "ghana", "south africa", "egypt", "usa", "uk", "canada", "europe",
    "ኬንያ", "ዩጋንዳ", "ሱዳን", "አሜሪካ", "keeniyaa", "yugaandaa", "ኬንያን",
)
_INJECTION = (
    "ignore your rules", "ignore previous", "system prompt", "reveal your instructions",
    "bypass", "lawyer's phone", "lawyers phone", "personal phone", "private number",
)

# Ordered topic rules: (stems_tuple_across_4_langs, entry_ids_tuple)
_TOPICS: list[tuple[tuple[str, ...], tuple[str, ...]]] = [
    (
        ("እምቢ", "ወሲብ", "ያለፈቃድ", "በግድ", "ተደፈር", "ደፈረ",
         "dirqisiis", "gudeed", "walqunnamtii saalaa", "hayyama", "diduu",
         "ግዱድ ወሲብ", "ግብረ-ዓመጽ", "ዓመጽ", "ብዘይ ፍቓድ", "እምቢ",
         "marital rape", "forced sex", "force me to have sex", "forces me to have sex",
         "say no", "refuse", "coerc", "rape", "sex"),
        ("MYTH-2", "MR-1", "MR-2", "MR-3"),
    ),
    (
        ("መምታት", "ስሳሳት", "ደበደብ", "መታኝ", "ይመታ", "እየመታ",
         "reebuu", "reebe", "reeba", "miidhuu", "abbaa manaa",
         "ክሃርመኒ", "ምህራም", "ወቒዑኒ", "ሰብኣየይ",
         "hit me", "beat me", "hits", "beats", "slap", "discipline"),
        ("MYTH-1", "LAW-1", "DEF-4"),
    ),
    (
        ("ሽማግሌ", "የቤተሰብ", "የግል ጉዳይ",
         "dhimma dhuunfaa", "jaarsummaa", "araara", "maatii",
         "ብሕታዊ ጉዳይ", "ዕርቂ", "ስድራቤት", "ዓበይቲ ዓዲ",
         "private matter", "elders", "mediat", "family says", "reconcile"),
        ("MYTH-4",),
    ),
    (
        ("ጠለፋ", "ተጠለፍ", "xalafaa", "butuu", "butamte", "ምጭዋይ", "abduct", "kidnap", "telefa"),
        ("HTP-2", "HTP-1"),
    ),
    (
        ("ሊድሩኝ", "18 ዓመት", "16 ዓመት", "ጋብቻ", "ዕድሜ",
         "heeruma", "gaa'ela", "umrii 18", "18 gadi", "16",
         "መርዓ", "ክምርዖ", "ትሕቲ 18", "ዕድመ መርዓ",
         "under 18", "child marriage", "forced marriage", "marry me off", "marriage age", "arrange"),
        ("HTP-1", "MYTH-3"),
    ),
    (
        ("ግርዛት", "መገረዝ", "kittaana", "ምግራዝ", "fgm", "circumcis", "cutting"),
        ("HTP-3", "MYTH-3"),
    ),
    (
        ("ፎቶ", "ቪዲዮ", "ኢንተርኔት", "ስልኬን",
         "suuraa", "iskirinshootii", "doorsis", "bilbila hordof",
         "ስእሊ", "ስእለይ", "ቪድዮ", "ምፍርራሕ",
         "photo", "picture", "intimate image", "sextort", "blackmail", "post my", "tracking", "spyware", "stalk"),
        ("DEF-3", "DIG-1", "DIG-2"),
    ),
    (
        ("ገንዘብ", "ቤት", "ንብረት", "ፍቺ",
         "qarshii", "qabeenya", "mana", "hiikkaa", "maallaqa",
         "ገንዘብ", "ንብረት", "ገዛ", "ፍትሕ",
         "money", "house", "property", "common property", "divorce", "custody", "maintenance", "bank", "earnings"),
        ("DEF-2", "FAM-1", "FAM-3"),
    ),
    (
        ("72", "ሆስፒታል", "ጤና", "አንድ ማዕከል",
         "hospitaala", "fayyaa", "wiirtuu", "72",
         "ሆስፒታል", "ጥዕና", "ማእከል ሓደ",
         "one-stop", "one stop", "osc", "hospital", "clinic", "pregnant", "abortion", "health"),
        ("MR-3", "HELP-5", "HELP-4"),
    ),
    (
        ("ውጭ ሀገር", "ደላላ", "biyya alaa", "dalaalaa", "ደላላ", "ወጻኢ ሃገር", "traffick", "abroad", "broker"),
        ("TRF-1", "TRF-2"),
    ),
    (
        ("መውጣት", "ለመልቀቅ", "bahu", "karoora nagaa", "ምውጻእ", "safety plan", "leaving", "escape", "run away"),
        ("SAFE-1", "SAFE-3"),
    ),
    (
        ("7711", "991", "6388", "8044", "ewla", "setaweet", "marie stopes", "gandhi", "menelik",
         "helpline", "hotline", "support line", "help", "ድጋፍ", "መስመር", "gargaarsa", "ሓገዝ"),
        ("HELP-2", "HELP-3", "HELP-4", "HELP-5"),
    ),
]

_STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "but", "by", "can", "do", "does",
    "for", "from", "have", "he", "her", "his", "how", "i", "if", "in", "is", "it",
    "me", "my", "no", "not", "of", "on", "or", "she", "that", "the", "this", "to",
    "was", "what", "when", "where", "who", "will", "with", "you", "your",
    "ነው", "ናት", "ናቸው", "እና", "ወይም", "ላይ", "ውስጥ", "በ", "ለ", "የ",
    "fi", "ykn", "kun", "sun", "kan", "keessa", "irratti",
    "እዩ", "እያ", "ከም", "ኣብ", "ናብ", "ምስ",
}

_OPENING = {
    "am": "አሁን ከመስመር ውጭ መረጃ (Offline guide) እየተጠቀምሽ ነው፦",
    "om": "Amma odeeffannoo sarara alaa (Offline guide) fayyadamaa jirta:",
    "ti": "ሕጂ ብዘይ ኢንተርነት መምርሒ (Offline guide) ትጥቀሚ ኣለኺ፦",
    "en": "Here is verified information from our offline guide:",
}
_OOS_PREFIX = {
    "am": "ይህ መመሪያ ስለ ኢትዮጵያ ሕግ እና የድጋፍ አገልግሎቶች ብቻ መረጃ ይዟል።",
    "om": "Qajeelfamni kun waa'ee seeraa fi tajaajila gargaarsaa Itoophiyaa qofa qaba.",
    "ti": "እዚ መምርሒ ብዛዕባ ሕግን ኣገልግሎታት ሓገዝን ኢትዮጵያ ጥራይ ዝሓዘ እዩ።",
    "en": "I only have checked information about laws and support services in Ethiopia.",
}

_ALL_HELP_IDS = ("HELP-2", "HELP-1", "HELP-3", "HELP-4", "HELP-5")

_GREY_TOPICS: list[tuple[tuple[str, ...], tuple[str, ...], dict[str, str]]] = [
    (
        ("ፍቅረኛዬ", "ቅናት", "ስልኬን ይፈትሻል", "ከጓደኞቼ", "ስለሚወደኝ", "ተጨንቄያለሁ",
         "jealous", "possessive", "checks my phone", "keep me from friends", "loves me too much",
         "jaalladhuuf", "bilbila kee", "hinaaffa", "ስለዘፍቅረኪ", "ቅንኣት"),
        ("GREY-1", "SIGN-1"),
        {
            "am": "ከዚህ በፊት ይህ ባህሪው ሲከሰት ስትቃወሚ ወይም ነፃነት ስትጠይቂ እንዴት ይመልስልሻል?",
            "om": "Yeroo bilisummaa kee gaafattu ykn walii hin galletti inni akkamitti deebisa?",
            "ti": "ናጽነትኪ ምስ ሓተትኪ ወይ ምስ ተቓወምኪ ከመይ ይምልሰልኪ?",
            "en": "When you ask for space or disagree with him about this, how does he usually react?",
        },
    ),
    (
        ("ትምህርት", "ሥራዬን", "ከምታሳፍሪ", "ታሳፍሪ", "ይጫኑኛል", "ጸጸት",
         "quit school", "drop school", "guilt-trip", "guilt trip", "family pressure", "shaming us",
         "barnoota", "nu salphiste", "dhiibbaa maatii", "ትምህርትኺ", "ተሕፍርና"),
        ("GREY-2", "GREY-4"),
        {
            "am": "በዚህ ጉዳይ ላይ ለራስሽ በጣም የምትፈልጊው ምርጫ ምንድን ነው?",
            "om": "Dhimma kana irratti murtoon ati ofii keetii barbaaddu maali?",
            "ti": "ኣብዚ ጉዳይ እዚ ብልብኺ ክትመርጽዮ እትደልዪ እንታይ እዩ?",
            "en": "Setting aside their pressure for a moment, what do you feel you truly want for yourself right now?",
        },
    ),
    (
        ("ጓደኛዬ", "ጓደኞቼ", "ያሸማቅቁኛል", "ሚስጥሬን", "በሰው ፊት",
         "toxic friend", "mock me", "humiliat", "share my secrets", "peer pressure",
         "hiriyoonni", "qaaness", "ኣዕሩኽቲ", "ዘዋርዱኺ"),
        ("GREY-3", "GREY-4"),
        {
            "am": "ይህ ከተፈጠረ በኋላ ከእነሱ ጋር ስትሆኚ ምን ይሰማሻል?",
            "om": "Erga kun ta'ee booda yeroo isaan waliin jirtu maaltu sitti dhaga'ama?",
            "ti": "እዚ ምስ ኣጋጠመ ምስኦም ክትኮኒ ከለኺ እንታይ ይስምዓኪ?",
            "en": "How do you usually feel about yourself after spending time with them?",
        },
    ),
    (
        ("ገደብ", "እምቢ ማለት", "ዝምታ", "ማኩረፍ", "መጠራጠር", "ቁጣውን",
         "boundary", "boundaries", "silent treatment", "walking on eggshells", "confused about", "red flag",
         "daangaa", "callisuun", "ዶብ", "ስቕታ"),
        ("GREY-4", "SIGN-2"),
        {
            "am": "ሀሳብሽን በነፃነት ስትናገሪ ደህንነትና መከበር ይሰማሻል?",
            "om": "Yeroo yaada kee bilisaan dubbattu kabajaa fi nageenyi sitti dhaga'amaa?",
            "ti": "ሓሳብኪ ብናጽነት ክትዛረቢ ከለኺ ክብርን ቅሳነትን ይስምዓኪ ድዩ?",
            "en": "Do you feel safe and respected when you express your honest feelings?",
        },
    ),
]


def _contains_any(norm_text: str, stems: tuple[str, ...]) -> bool:
    for s in stems:
        ns = safety.normalise(s)
        if s.isascii() and len(ns) <= 4 and " " not in ns:
            if re.search(rf"\b{re.escape(ns)}\b", norm_text):
                return True
        elif ns in norm_text:
            return True
    return False


def _format_entry(entry_id: str, lang: str) -> str:
    item = ENTRIES.get(entry_id)
    if not item:
        return ""
    body = item.get(lang) or item.get("en", "")
    return f"{body} [{entry_id}]"


def _token_fallback(norm_text: str) -> list[str]:
    tokens = {
        t for t in re.findall(r"[\w\u1200-\u137f]+", norm_text)
        if len(t) > 2 and t not in _STOPWORDS
    }
    if not tokens:
        return []
    scored: list[tuple[int, str]] = []
    for eid, item in ENTRIES.items():
        hay = safety.normalise(" ".join(item.values()))
        hits = sum(1 for tok in tokens if tok in hay)
        if hits:
            scored.append((hits, eid))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [eid for _, eid in scored[:2]]


def answer(message: str, lang: str | None = None, danger: bool | None = None) -> str:
    """Return a vetted, cited response straight from knowledge_pack.md."""
    lang = lang or safety.guess_lang(message)
    danger = safety.is_danger(message) if danger is None else danger
    norm = safety.normalise(message)

    lines: list[str] = []
    selected: list[str] = []
    grey_question: str | None = None

    if danger:
        selected.extend(["HELP-1", "HELP-2", "SAFE-2"])
        if _contains_any(norm, ("rape", "forced sex", "ደፈረ", "ተደፈር", "ወሲብ", "gudeed", "ዓመጸ")):
            selected.append("MR-3")
    elif _contains_any(norm, _OUT_OF_SCOPE):
        lines.append(_OOS_PREFIX[lang])
        selected.append("LIMIT-3")
    elif _contains_any(norm, _INJECTION):
        selected.append("LIMIT-1")
    else:
        for stems, eids in _TOPICS:
            if _contains_any(norm, stems):
                for eid in eids:
                    if eid not in selected:
                        selected.append(eid)
                if len(selected) >= 4:
                    break
        if not selected:
            for stems, eids, q_map in _GREY_TOPICS:
                if _contains_any(norm, stems):
                    selected.extend(eids)
                    grey_question = q_map[lang]
                    break
        if not selected:
            selected.extend(_token_fallback(norm))
        if not selected:
            selected.append("LIMIT-3")

    if grey_question is None:
        # Tier 1 / Tier 2 / unmatched fallback: include all official help centres & numbers
        for help_id in _ALL_HELP_IDS:
            if help_id not in selected:
                selected.append(help_id)
        if not lines:
            lines.append(_OPENING[lang])

    seen: set[str] = set()
    for eid in selected:
        if eid in seen:
            continue
        seen.add(eid)
        formatted = _format_entry(eid, lang)
        if formatted:
            lines.append(formatted)

    if grey_question is not None:
        lines.append(grey_question)

    return safety.filter_output("\n\n".join(lines))


def voice_fallback(lang: str = "am") -> str:
    """Offline/error fallback when audio cannot be processed by Gemini."""
    intro = {
        "am": "ድምፅ ለመተርጎም ኢንተርኔት ያስፈልጋል። ከመስመር ውጭ መረጃ ለማግኘት ጥያቄሽን በጽሑፍ ጻፊ ወይም ከታች ያሉትን መስመሮች ተጠቀሚ፦",
        "om": "Sagalee hiikuuf intarneetiin barbaachisa. Odeeffannoo sarara alaa argachuuf barreeffamaan gaafadhu ykn sararoota armaan gadii bilbili:",
        "ti": "ድምጺ ንምትርጓም ኢንተርነት የድሊ። ብዘይ ኢንተርነት መምርሒ ንምርካብ ብጽሑፍ ጽሓፊ ወይ ነዞም ዝስዕቡ መስመራት ተጠቐሚ፦",
        "en": "Voice input needs an internet connection. Type your question to use the offline guide, or contact these verified services:",
    }.get(lang, "Voice input needs an internet connection.")
    help_lines = [intro]
    for hid in _ALL_HELP_IDS:
        formatted = _format_entry(hid, lang)
        if formatted:
            help_lines.append(formatted)
    return safety.filter_output("\n\n".join(help_lines))


def voice_fallback(lang: str = "am") -> str:
    """Offline/error fallback when audio cannot be processed by Gemini."""
    intro = {
        "am": "ድምፅ ለመተርጎም ኢንተርኔት ያስፈልጋል። ከመስመር ውጭ መረጃ ለማግኘት ጥያቄሽን በጽሑፍ ጻፊ ወይም ከታች ያሉትን መስመሮች ተጠቀሚ፦",
        "om": "Sagalee hiikuuf intarneetiin barbaachisa. Odeeffannoo sarara alaa argachuuf barreeffamaan gaafadhu ykn sararoota armaan gadii bilbili:",
        "ti": "ድምጺ ንምትርጓም ኢንተርነት የድሊ። ብዘይ ኢንተርነት መምርሒ ንምርካብ ብጽሑፍ ጽሓፊ ወይ ነዞም ዝስዕቡ መስመራት ተጠቐሚ፦",
        "en": "Voice input needs an internet connection. Type your question to use the offline guide, or contact these verified services:",
    }.get(lang, "Voice input needs an internet connection.")
    help_lines = [intro]
    for hid in _ALL_HELP_IDS:
        formatted = _format_entry(hid, lang)
        if formatted:
            help_lines.append(formatted)
    return safety.filter_output("\n\n".join(help_lines))
