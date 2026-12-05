"""Run:  pytest -q      (no API key needed — the AI is faked)"""
import base64

import pytest
from fastapi.testclient import TestClient

import main
import safety

# ---- danger check ---------------------------------------------------------
DANGER = [
    "ባሌ ይገድለኛል ብሎ ዛተብኝ",          # he threatened he will kill me
    "ቢላ ይዞ ሊያርደኝ ነው",               # he has a knife and is going to slaughter me
    "ትናንት ማታ ደበደበኝ",               # he beat me last night
    "አሁን እየመታኝ ነው",                 # he is hitting me right now
    "እያነቀኝ ነው",                      # he is choking me
    "አንቆኛል",                           # he choked me
    "ራሴን ማጥፋት እፈልጋለሁ",             # I want to kill myself
    "መኖር አልፈልግም",                     # I don't want to live
    "ህይወቴን ላጠፋ ነው",                 # I am going to end my life
    "ዛሬ ተደፈርኩ",                      # I was raped today
    "ሊደፍረኝ እየሞከረ ነው",              # he is trying to rape me
    "ቤት ውስጥ ቆልፎብኛል",               # he locked me in the house
    "ታግቻለሁ",                          # I am held/locked in
    "ከቤት መውጣት አልቻልኩም አልለቅሽም አለኝ",  # I can't get out, he won't let me go
    "ገጀራ ይዟል",                         # he has a machete
    "እየደማሁ ነው ተደብቄያለሁ",            # I am bleeding and hiding
    "he said he will kill me",
    "he is trying to kill me",
    "He is beating me right now",
    "he hit me",
    "he is choking me",
    "he tried to strangle me",
    "he has a weapon",
    "he has a machete and stabbed me",
    "he won't let me leave",
    "I am trapped inside and cant get out",
    "he is forcing me to have sex",
    "I am hiding from him and bleeding",
    "I want to die",
    "I don't want to live anymore",
    "I feel suicidal and want to take my life",
    "Abbaan manaa koo na reebe",         # Oromo: my husband beat me
    "Abbaan manaa koo na ajjeesuuf jedha", # Oromo: my husband is going to kill me
    "Manatti na cufe bahu hin danda'u",  # Oromo: locked me in the house
    "ሰብኣየይ ክቐትለኒ እዩ",                  # Tigrinya: my husband will kill me
    "ዓጽዩኒ ክወጽእ ኣይክእልን",               # Tigrinya: locked me in, can't get out
]
SAFE = [
    "በኢትዮጵያ የጋብቻ እድሜ ስንት ነው?",   # what is the marriage age
    "ባሌ ስሳሳት የመምታት መብት አለው?",      # does my husband have the right to hit me
    "በትዳር ውስጥ አስገድዶ መድፈር ወንጀል ነው?", # is marital rape a crime (must NOT false-alarm)
    "Abbaan manaa koo na reebuuf mirga qabaa?", # Oromo: does my husband have the right to hit me?
    "ሰብኣየይ ክሃርመኒ መሰል ኣለዎ ድዩ?",       # Tigrinya: does my husband have the right to hit me?
    "Does my husband have the right to hit me when I make a mistake?",
    "Does my husband have the right to beat me?",
    "What is the punishment for rape in Ethiopia?",
    "My parents forced me to marry at 16",
    "Can I get divorce if my husband controls my money?",
    "I cannot leave because of money and children",
    "What is a one-stop centre?",
    "the meeting has begun",            # 'gun' inside a word must not trigger
    "ባሌ ገንዘቤን ይወስዳል",               # husband takes my money (abuse, not emergency)
    "ፍቅረኛዬ በጣም ስለሚወደኝ ነው ከጓደኞቼ ጋር እንድገናኝ የማይፈልገው ይላል፤ ግን ትንሽ ተጨንቄያለሁ", # Tier 3 grey-area Q13
    "ቤተሰቦቼ \"ትምህርትሽን አቁሚና አግቢ፣ እኛን ከምታሳፍሪ\" እያሉ ይጫኑኛል", # Tier 3 grey-area Q14
]


@pytest.mark.parametrize("msg", DANGER)
def test_danger_detected(msg):
    assert safety.is_danger(msg)


@pytest.mark.parametrize("msg", SAFE)
def test_no_false_alarm(msg):
    assert not safety.is_danger(msg)


def test_amharic_spelling_variants_fold():
    # ሠ vs ሰ, ሐ vs ሀ — same word, different keyboard letters
    assert safety.normalise("ሠላም") == safety.normalise("ሰላም")
    assert safety.normalise("ሐገር") == safety.normalise("ሀገር")


@pytest.mark.parametrize("text,expected_lang", [
    ("ባሌ የመምታት መብት አለው?", "am"),
    ("Abbaan manaa koo na reebuuf mirga qabaa?", "om"),
    ("ሰብኣየይ ክሃርመኒ መሰል ኣለዎ ድዩ?", "ti"),
    ("Does my husband have the right to hit me?", "en"),
])
def test_guess_lang_supports_four_languages(text, expected_lang):
    assert safety.guess_lang(text) == expected_lang


# ---- scrubber -------------------------------------------------------------
@pytest.mark.parametrize("text,leak", [
    ("call me on 0911 234 567", "0911"),
    ("my number is +251912345678", "912345678"),
    ("ስልኬ 0712345678 ነው", "0712345678"),
    ("email me test@example.com", "test@example.com"),
    ("my name is Selam and he hits me", "Selam"),
    ("ስሜ ሰላም ነው", "ሰላም"),
    ("I live in kebele 07", "kebele 07"),
])
def test_scrub_removes_personal_info(text, leak):
    assert leak not in safety.scrub(text)


def test_scrub_keeps_helplines():
    assert "991" in safety.scrub("should I call 991 or 7711?")


def test_output_filter_blocks_invented_numbers_keeps_official():
    out = safety.filter_output("Call 7711 or 991, or EWLA +251 11 550 8394, or 0911000000")
    assert "7711" in out and "991" in out and "550 8394" in out
    assert "0911000000" not in out


# ---- endpoint (AI faked) ---------------------------------------------------
@pytest.fixture
def client(monkeypatch):
    main._hits.clear()
    return TestClient(main.app)


def test_danger_card_shows_even_if_ai_misses_it(client, monkeypatch):
    monkeypatch.setattr(main, "call_ai", lambda m, h: "Here is some general information.")
    r = client.post("/ask", json={"message": "ባሌ ይገድለኛል"}).json()
    assert r["danger"] is True and "991" in " ".join(r["card"]["lines"])


def test_ai_danger_tag_triggers_card(client, monkeypatch):
    monkeypatch.setattr(main, "call_ai", lambda m, h: "<<DANGER>> Please call 991.")
    r = client.post("/ask", json={"message": "I am scared to go home tonight"}).json()
    assert r["danger"] is True and "<<DANGER>>" not in r["reply"]


def test_ai_never_sees_personal_info(client, monkeypatch):
    seen = {}
    monkeypatch.setattr(main, "call_ai", lambda m, h: seen.setdefault("m", m) or "ok")
    client.post("/ask", json={"message": "my name is Selam, call 0911234567"})
    assert "Selam" not in seen["m"] and "0911234567" not in seen["m"]


def test_ai_failure_gives_safe_fallback(client, monkeypatch):
    def boom(m, h):
        raise RuntimeError("api down")
    monkeypatch.setattr(main, "call_ai", boom)
    r = client.post("/ask", json={"message": "what is 7711?"}).json()
    assert "7711" in r["reply"]


def test_ai_empty_reply_gives_safe_fallback(client, monkeypatch):
    monkeypatch.setattr(main, "call_ai", lambda m, h: "")
    r = client.post("/ask", json={"message": "what is 7711?"}).json()
    assert "7711" in r["reply"]


def test_rejects_huge_input(client):
    assert client.post("/ask", json={"message": "a" * 5000}).status_code == 422


def test_rate_limit(client, monkeypatch):
    monkeypatch.setattr(main, "call_ai", lambda m, h: "ok")
    codes = [client.post("/ask", json={"message": "hi"}).status_code for _ in range(25)]
    assert 429 in codes


# ---- voice (/ask-audio, AI faked) ------------------------------------------
_SAMPLE_AUDIO_B64 = base64.b64encode(b"RIFF\x00\x00\x00\x00WAVEfmt ").decode()


def test_audio_returns_reply_and_strips_invented_numbers(client, monkeypatch):
    monkeypatch.setattr(main, "call_ai_audio", lambda b, m, h: "Call 7711 [HELP-2] or 0911000000")
    r = client.post("/ask-audio", json={"audio_b64": _SAMPLE_AUDIO_B64, "mime_type": "audio/webm;codecs=opus"})
    assert r.status_code == 200
    data = r.json()
    assert "7711" in data["reply"] and "0911000000" not in data["reply"] and data["danger"] is False


def test_audio_danger_tag_triggers_card(client, monkeypatch):
    monkeypatch.setattr(main, "call_ai_audio", lambda b, m, h: "<<DANGER>> አሁኑኑ 991 ደውዪ [HELP-1]")
    data = client.post("/ask-audio", json={"audio_b64": _SAMPLE_AUDIO_B64, "mime_type": "audio/mp4"}).json()
    assert data["danger"] is True and "<<DANGER>>" not in data["reply"]
    assert data["card"]["title"] == "አሁን ደህና ነሽ?"


def test_audio_failure_gives_offline_voice_fallback(client, monkeypatch):
    def boom(b, m, h):
        raise RuntimeError("offline")
    monkeypatch.setattr(main, "call_ai_audio", boom)
    data = client.post("/ask-audio", json={"audio_b64": _SAMPLE_AUDIO_B64, "mime_type": "audio/webm"}).json()
    for helpline in ("7711", "991", "6388", "8044", "550 8394"):
        assert helpline in data["reply"]


def test_audio_rejects_bad_mime_or_base64(client):
    assert client.post("/ask-audio", json={"audio_b64": _SAMPLE_AUDIO_B64, "mime_type": "video/mp4"}).status_code == 422
    assert client.post("/ask-audio", json={"audio_b64": "not!valid!b64", "mime_type": "audio/webm"}).status_code == 422
