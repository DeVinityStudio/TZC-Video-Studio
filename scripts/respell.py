#!/usr/bin/env python3
"""
English → Tagalog-friendly respelling para sa Tagalog voices (Edge, Azure, MMS, gTTS).

Problema: binabasa ng fil-PH voice ang English words na parang Tagalog ("Homepage" → "ho-me-pa-ge").
Solusyon: hanapin ang English pronunciation sa CMU Pronouncing Dictionary (ARPAbet), tapos isulat ito
sa Tagalog spelling: Homepage → "hom-peyj", Dashboard → "dash-bord", Save → "seyb", OneDrive → "wan-drayb".

Ano ang nire-respell:
  1. Lahat ng salitang naka-*asterisk* sa script (English UI labels at terms).
  2. Mga "known English words" kahit walang asterisk (maikling listahan ng siguradong English, hal. login,
     dashboard). HINDI ang lahat ng nasa dictionary, dahil nandoon din ang Tagalog na "ang", "at", "may", "sa".
Hindi nagbabago ang captions; ang binabasa lang ng boses.

Priority: pronunciation map (config/script) → CMU dictionary → hatiin ang CamelCase (StockWise) → acronym
(API → "ey-pi-ay") → iwan kung ano (at i-report bilang "walang bigkas").

CMU Pronouncing Dictionary: Copyright (C) 1993-2015 Carnegie Mellon University (BSD-style license).
https://github.com/cmusphinx/cmudict  Ida-download ito sa .cache/cmudict.dict sa unang gamit (~3.6 MB).

  python scripts/respell.py --download        (i-download ang dictionary)
  python scripts/respell.py OneDrive Homepage (subukan ang respelling)
"""
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DICT_PATH = ROOT / ".cache" / "cmudict.dict"
DICT_URL = "https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict"

# Siguradong English na salita na nire-respell kahit walang *asterisk*. Walang Tagalog na kapareho ang spelling.
# Dagdagan o bawasan sa studio.config.json → tts.respell.knownWords / tts.respell.skipWords.
KNOWN_WORDS = {
    "login", "logout", "password", "username", "email", "dashboard", "homepage", "website", "button", "click",
    "save", "delete", "edit", "upload", "download", "settings", "profile", "admin", "user", "users", "file",
    "files", "folder", "database", "report", "reports", "search", "submit", "update", "cancel", "menu",
    "signup", "account", "accounts", "online", "offline", "inventory", "product", "products", "order",
    "orders", "customer", "customers", "system", "laptop", "computer", "browser", "link", "code", "video",
    "page", "tab", "chat", "app", "apps", "logo", "screenshot", "enter", "back", "next", "home", "view",
}

# Tagalog na unlapi sa "i-click", "mag-save", "nag-upload": hindi nire-respell ang unlapi.
TAGALOG_PREFIXES = {"i", "mag", "nag", "pag", "ka", "pa", "ma", "na", "in", "ini", "ipa", "ipag", "naka", "maka",
                    "pinaka", "napaka", "um", "mang", "nang", "pang", "makapag", "nakapag", "mai", "nai"}

VOWELS = {"AA": "a", "AE": "a", "AH": "a", "AO": "o", "AW": "aw", "AY": "ay", "EH": "e", "ER": "er",
          "EY": "ey", "IH": "i", "IY": "i", "OW": "o", "OY": "oy", "UH": "u", "UW": "u"}
CONSONANTS = {"B": "b", "CH": "ts", "D": "d", "DH": "d", "F": "f", "G": "g", "HH": "h", "JH": "j", "K": "k",
              "L": "l", "M": "m", "N": "n", "NG": "ng", "P": "p", "R": "r", "S": "s", "SH": "sh", "T": "t",
              "TH": "t", "V": "b", "W": "w", "Y": "y", "Z": "s", "ZH": "sh"}
# Mga katinig na puwedeng magkasama sa simula ng pantig: "dr" sa drayb, "kl" sa klik.
ONSET_FIRST = {"P", "B", "T", "D", "K", "G", "F"}
ONSET_SECOND = {"R", "L", "W", "Y"}
# Maikling (lax) patinig ng English. Kapag may diin, sarado ang pantig (sasama ang kasunod na katinig):
# "log-in" hindi "lo-gin", "set-ings", "ed-it", "ap-lod". Ang mahahabang patinig (EY, IY, AY, OW, UW, AA...)
# ay bukas: "pro-fayl", "i-meyl", "ja-bas-kript".
LAX = {"AE", "EH", "IH", "AH", "UH", "AO", "ER"}
# "gi"/"ge" sa simula ng pantig ay puwedeng basahin ng Tagalog voice na "hi"/"he" o "ji" (Spanish/English).
SOFT_AFTER_G = {"IH", "IY", "EH", "EY"}
LETTERS = {"A": "ey", "B": "bi", "C": "si", "D": "di", "E": "i", "F": "ef", "G": "dyi", "H": "eyts", "I": "ay",
           "J": "dyey", "K": "key", "L": "el", "M": "em", "N": "en", "O": "o", "P": "pi", "Q": "kyu", "R": "ar",
           "S": "es", "T": "ti", "U": "yu", "V": "bi", "W": "dobolyu", "X": "eks", "Y": "way", "Z": "zi",
           "0": "zero", "1": "wan", "2": "tu", "3": "tri", "4": "for", "5": "fayb", "6": "siks", "7": "seben",
           "8": "eyt", "9": "nayn"}

# Bigkas na pinili matapos pakinggan (mas mataas sa dictionary). Case-insensitive, at gumagana rin sa may unlapi
# (hal. "mag-login" → "mag-lag-in"). Dagdagan sa studio.config.json → tts.respell.words.
OVERRIDES = {
    "login": "lag-in",  # 2026-11-20: pinili ng user mula sa log-in / lag-in / logg-in
}
_overrides = dict(OVERRIDES)

_cmu = None


def ensure_dict(quiet=False) -> bool:
    """I-download ang CMU dictionary kung wala pa. Returns True kapag available."""
    if DICT_PATH.exists() and DICT_PATH.stat().st_size > 1_000_000:
        return True
    try:
        DICT_PATH.parent.mkdir(parents=True, exist_ok=True)
        if not quiet:
            print("  ⬇️  Dina-download ang CMU Pronouncing Dictionary (~3.6 MB, isang beses lang)...")
        tmp = DICT_PATH.with_suffix(".part")
        with urllib.request.urlopen(DICT_URL, timeout=60) as r:
            tmp.write_bytes(r.read())
        tmp.replace(DICT_PATH)
        return True
    except Exception as e:  # offline, firewall
        if not quiet:
            print(f"  ⚠️  Hindi ma-download ang CMU dictionary ({e}). Pronunciation map at acronyms lang ang gagamitin.")
        return False


def cmu():
    global _cmu
    if _cmu is None:
        _cmu = {}
        if ensure_dict(quiet=False):
            for line in DICT_PATH.read_text(encoding="utf-8", errors="ignore").splitlines():
                parts = line.split("#")[0].split()
                if len(parts) < 2:
                    continue
                word = parts[0].lower()
                if "(" in word:  # alternate pronunciation, hal. "read(2)": unang bigkas lang ang gamit
                    continue
                _cmu[word] = parts[1:]
    return _cmu


def _schwa_hints(phones, word):
    """Ang walang-diin na schwa (AH0) ay "a" kadalasan, pero mas natural kung susundin ang spelling:
    edit → ed-it, button → bat-on, focus → fo-kus. Returns {index ng vowel phone: letra} o {}."""
    if not word:
        return {}
    w = word.lower()
    vphones = [p for p in phones if re.sub(r"\d", "", p) in VOWELS]
    hints = {}
    # "-le" sa dulo (google, table): ang huling AH0 L ay "ol" → gu-gol, tey-bol
    if re.search(r"[^aeiou]le$", w) and len(phones) >= 2 and phones[-2] == "AH0" and phones[-1] == "L":
        hints[len(vphones) - 1] = "o"
    stem = w[:-1] if re.search(r"[^aeiouy]e$", w) else w  # tahimik na "e" sa dulo (page, profile)
    groups = re.findall(r"[aeiouy]+", stem)
    if len(groups) == len(vphones):
        for i, p in enumerate(vphones):
            if p == "AH0" and i not in hints and groups[i][0] in "eiou":
                hints[i] = "i" if groups[i][0] == "y" else groups[i][0]
    return hints


def phones_to_tagalog(phones, word=None):
    """ARPAbet phones → Tagalog spelling na may gitling kada pantig (hal. dash-bord).
    word: ang English spelling (optional), para sa mas natural na schwa."""
    hints = _schwa_hints(phones, word)
    units = []  # (is_vowel, arpabet, text, stressed)
    vi = 0
    for p in phones:
        base = re.sub(r"\d", "", p)
        if base in VOWELS:
            units.append((True, base, hints.get(vi, VOWELS[base]), p[-1:] in ("1", "2")))
            vi += 1
        elif base in CONSONANTS:
            units.append((False, base, CONSONANTS[base], False))
    vidx = [i for i, u in enumerate(units) if u[0]]
    if not vidx:
        return "".join(u[2] for u in units)
    # hatiin ang mga katinig sa pagitan ng mga patinig (English syllables, hindi Tagalog na CV-CV)
    cuts = []
    for a, b in zip(vidx, vidx[1:]):
        cons = list(range(a + 1, b))
        closed = units[a][1] in LAX and units[a][3]  # maikli at may diin: sarado ang pantig
        if not cons:
            cuts.append(a + 1)
        elif len(cons) == 1:
            soft_g = units[cons[0]][1] == "G" and units[b][1] in SOFT_AFTER_G
            # sarado ("log-in") o iwas sa "gi/ge": katinig sa dulo ng naunang pantig; kung hindi, sa susunod ("pro-fayl")
            cuts.append(a + 2 if closed or soft_g else a + 1)
        elif closed:
            cuts.append(cons[0] + 1)  # "ap-lod", "ad-min", "dash-bord": isang katinig ang nagsasara
        elif units[cons[-2]][1] in ONSET_FIRST and units[cons[-1]][1] in ONSET_SECOND:
            cuts.append(cons[-2])  # "dr", "kr": magkasama sa simula ng susunod na pantig
        else:
            cuts.append(cons[-1])
    out, start = [], 0
    for c in cuts + [len(units)]:
        out.append("".join(u[2] for u in units[start:c]))
        start = c
    return "-".join(s for s in out if s)


def spell_letters(word):
    return "-".join(LETTERS.get(ch.upper(), ch) for ch in word if ch.isalnum())


def _lookup(word):
    w = word.lower()
    if w in _overrides:
        return _overrides[w]
    d = cmu()
    if w in d:
        return phones_to_tagalog(d[w], w)
    if w.endswith("'s") and w[:-2] in d:
        return phones_to_tagalog(d[w[:-2]] + ["Z"], w[:-2])
    return None


def english_respell(word):
    """Isang salita (walang espasyo) → Tagalog spelling, o None kapag hindi alam."""
    if not word or not re.search(r"[A-Za-z]", word):
        return None
    # Tagalog na unlapi + English: "i-click" → "i-klik", "mag-save" → "mag-seyb"
    if "-" in word:
        parts = word.split("-")
        out = []
        for i, p in enumerate(parts):
            if i < len(parts) - 1 and p.lower() in TAGALOG_PREFIXES:
                out.append(p)
                continue
            r = english_respell(p)
            if not r:  # may bahaging hindi alam (hal. brand na E-LIKAS): huwag galawin ang buong salita
                return None
            out.append(r)
        return "-".join(out)
    alnum = re.sub(r"[^A-Za-z0-9]", "", word)
    # ALL CAPS: salita kung nasa dictionary at may patinig (SAVE, LOGIN); acronym kung maikli o walang patinig
    # (API, PDF, HTML). Ang iba (hal. LIKAS) ay malamang pangalan: idagdag sa pronunciation map.
    if alnum.isupper() and len(alnum) >= 2:
        has_vowel = re.search(r"[AEIOU]", alnum)
        if len(alnum) >= 4 and has_vowel and alnum.lower() in cmu():
            return _lookup(alnum)
        if len(alnum) <= 3 or not has_vowel:
            return spell_letters(alnum)
        return None
    r = _lookup(word)
    if r:
        return r
    # CamelCase o PascalCase: OneDrive → One + Drive, StockWise → Stock + Wise
    pieces = re.findall(r"[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+", word)
    if len(pieces) > 1:
        rs = [_lookup(p) or (spell_letters(p) if p.isupper() or p.isdigit() else None) for p in pieces]
        if all(rs):
            return "-".join(rs)
    if word.lower().endswith("s") and len(word) > 3:  # simpleng plural na wala sa dictionary
        r = _lookup(word[:-1])
        if r:
            return r + "s"
    return None


class Respeller:
    """Gumagawa ng spoken text mula sa caption, at tinatandaan kung aling caption word ang pinagmulan ng bawat
    bahagi (para ma-map pabalik ang word timings)."""

    def __init__(self, pron=None, enabled=True, known=None, skip=None, words=None):
        _overrides.clear()
        _overrides.update(OVERRIDES)
        _overrides.update({k.lower(): v for k, v in (words or {}).items() if not k.startswith("_")})
        self.pron = {k: v for k, v in (pron or {}).items() if not k.startswith("_")}
        self.enabled = enabled
        self.known = (KNOWN_WORDS | {w.lower() for w in (known or [])}) - {w.lower() for w in (skip or [])}
        self.unknown = set()  # mga naka-*asterisk* na walang bigkas sa dictionary

    def word(self, core, in_term):
        if core in self.pron:
            return self.pron[core]
        if not self.enabled:
            return core
        parts = core.lower().split("-")
        known = core.lower() in self.known or (
            len(parts) > 1 and parts[-1] in self.known and all(p in TAGALOG_PREFIXES for p in parts[:-1]))
        if in_term or known:
            r = english_respell(core)
            if r:
                return r
            if in_term and re.search(r"[A-Za-z]", core):
                self.unknown.add(core)
        return core

    def build(self, caption):
        """caption (may *asterisks*) → (spoken_text, words)
        words = [{text, charStart, charEnd, spokenStart, spokenEnd}] kada caption word (whitespace token)."""
        words, spoken_parts, pos, in_term = [], [], 0, False
        for m in re.finditer(r"\S+", caption):
            tok = m.group(0)
            starts_term = tok.startswith("*")
            term_here = in_term or starts_term
            ends_term = tok.rstrip(".,!?;:)\"'’").endswith("*")
            core_full = tok.replace("*", "")
            mm = re.match(r"^([^\w]*)(.*?)([^\w]*)$", core_full, re.S)
            lead, core, trail = mm.group(1), mm.group(2), mm.group(3)
            spoken = lead + (self.word(core, term_here) if core else "") + trail
            if spoken_parts:
                pos += 1  # espasyo
            words.append({"text": core_full, "charStart": m.start(), "charEnd": m.end(),
                          "spokenStart": pos, "spokenEnd": pos + len(spoken)})
            spoken_parts.append(spoken)
            pos += len(spoken)
            if starts_term and not ends_term:
                in_term = True
            elif ends_term:
                in_term = False
        return " ".join(spoken_parts), words


if __name__ == "__main__":
    args = sys.argv[1:]
    if args[:1] == ["--download"]:
        sys.exit(0 if ensure_dict() else 1)
    r = Respeller()
    for w in args:
        print(f"{w:20} → {r.word(w, True)}")
