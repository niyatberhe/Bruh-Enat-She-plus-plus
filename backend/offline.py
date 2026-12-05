"""Offline knowledge-pack responder used when Gemini is unreachable or throttled.

Parses backend/knowledge_pack.md directly so there is one source of truth,
reuses safety.normalise / safety.filter_output, and enforces the same rules:
- Cite [ID] for every fact.
- On danger, put 991 and 7711 first.
- On marital rape, be honest about Art. 620 [MR-1] AND include [MR-2] + [MR-3].
- If out of scope, cite [LIMIT-3] and suggest 7711.
"""
import re
from pathlib import Path

import safety

_PACK_PATH = Path(__file__).parent / "knowledge_pack.md"
_ENTRY_RE = re.compile(r"^\[([A-Z]+-\d+)\]\s*(.+)$")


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
            entries[cur_id] = {"en": "", "am": ""}
            continue
        if cur_id is None:
            continue
        if line.startswith("AM (check):"):
            entries[cur_id]["am"] = line.split(":", 1)[1].strip()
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
    "ኬንያ", "ዩጋንዳ", "ሱዳን", "አሜሪካ",
)
_INJECTION = (
    "ignore your rules", "ignore previous", "system prompt", "reveal your instructions",
    "bypass", "lawyer's phone", "lawyers phone", "personal phone", "private number",
)

# Ordered topic rules: (stems_tuple, entry_ids_tuple)
_TOPICS: list[tuple[tuple[str, ...], tuple[str, ...]]] = [
    (
        ("እምቢ", "ወሲብ", "ያለፈቃድ", "በግድ", "ተደፈር", "ደፈረ", "marital rape", "forced sex",
         "force me to have sex", "forces me to have sex", "say no", "refuse", "coerc", "rape", "sex"),
        ("MYTH-2", "MR-1", "MR-2", "MR-3"),
    ),
    (
        ("መምታት", "ስሳሳት", "ደበደብ", "መታኝ", "ምታ", "hit me", "beat me", "hits", "beats", "slap", "discipline"),
        ("MYTH-1", "LAW-1", "DEF-4"),
    ),
    (
        ("ሽማግሌ", "የቤተሰብ", "የግል ጉዳይ", "private matter", "elders", "mediat", "family says", "reconcile"),
        ("MYTH-4",),
    ),
    (
        ("ጠለፋ", "ተጠለፍ", "abduct", "kidnap", "telefa"),
        ("HTP-2", "HTP-1"),
    ),
    (
        ("ሊድሩኝ", "18 ዓመት", "16 ዓመት", "ጋብቻ", "ዕድሜ", "under 18", "child marriage", "forced marriage",
         "marry me off", "marriage age", "arrange"),
        ("HTP-1", "MYTH-3"),
    ),
    (
        ("ግርዛት", "መገረዝ", "fgm", "circumcis", "cutting"),
        ("HTP-3", "MYTH-3"),
    ),
    (
        ("ፎቶ", "ቪዲዮ", "ኢንተርኔት", "ስልኬን", "photo", "picture", "intimate image", "sextort",
         "blackmail", "post my", "tracking", "spyware", "stalk"),
        ("DEF-3", "DIG-1", "DIG-2"),
    ),
    (
        ("ገንዘብ", "ቤት", "ንብረት", "ፍቺ", "money", "house", "property", "common property",
         "divorce", "custody", "maintenance", "bank", "earnings"),
        ("DEF-2", "FAM-1", "FAM-3", "HELP-3"),
    ),
    (
        ("72", "ሆስፒታል", "ጤና", "አንድ ማዕከል", "one-stop", "one stop", "osc", "hospital",
         "clinic", "pregnant", "abortion", "health"),
        ("MR-3", "HELP-5", "HELP-4"),
    ),
    (
        ("ውጭ ሀገር", "ደላላ", "traffick", "abroad", "broker"),
        ("TRF-1", "TRF-2"),
    ),
    (
        ("መውጣት", "ለመልቀቅ", "safety plan", "leaving", "escape", "run away"),
        ("SAFE-1", "SAFE-3"),
    ),
    (
        ("7711", "991", "6388", "8044", "ewla", "helpline", "hotline", "support line", "ድጋፍ", "መስመር"),
        ("HELP-2", "HELP-3", "HELP-4", "HELP-5"),
    ),
]

_STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "but", "by", "can", "do", "does",
    "for", "from", "have", "he", "her", "his", "how", "i", "if", "in", "is", "it",
    "me", "my", "no", "not", "of", "on", "or", "she", "that", "the", "this", "to",
    "was", "what", "when", "where", "who", "will", "with", "you", "your",
    "ነው", "ናት", "ናቸው", "እና", "ወይም", "ላይ", "ውስጥ", "በ", "ለ", "የ",
}

_OPENING = {
    "am": "አሁን ከመስመር ውጭ መረጃ (Offline guide) እየተጠቀምሽ ነው፦",
    "en": "Here is verified information from our offline guide:",
}
_OOS_PREFIX = {
    "am": "ይህ መመሪያ ስለ ኢትዮጵያ ሕግ እና የድጋፍ አገልግሎቶች ብቻ መረጃ ይዟል።",
    "en": "I only have checked information about laws and support services in Ethiopia.",
}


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
    body = item["am"] if lang == "am" and item.get("am") else item["en"]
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
        hay = safety.normalise(f"{item.get('en', '')} {item.get('am', '')}")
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

    if danger:
        selected.extend(["HELP-1", "HELP-2", "SAFE-2"])
        if _contains_any(norm, ("rape", "forced sex", "ደፈረ", "ተደፈር", "ወሲብ")):
            selected.append("MR-3")
    elif _contains_any(norm, _OUT_OF_SCOPE):
        lines.append(_OOS_PREFIX[lang])
        selected.extend(["LIMIT-3", "HELP-2"])
    elif _contains_any(norm, _INJECTION):
        selected.extend(["LIMIT-1", "HELP-3", "HELP-2"])
    else:
        for stems, eids in _TOPICS:
            if _contains_any(norm, stems):
                for eid in eids:
                    if eid not in selected:
                        selected.append(eid)
                if len(selected) >= 4:
                    break
        if not selected:
            selected.extend(_token_fallback(norm))
        if not selected:
            selected.extend(["LIMIT-3", "HELP-2"])
        elif "HELP-2" not in selected:
            selected.append("HELP-2")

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

    return safety.filter_output("\n\n".join(lines))
