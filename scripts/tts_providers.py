"""
TTS providers ng studio + word timings + pagpili ng provider (draft/final).

Bawat provider ay gumagawa ng MP3 at nagbabalik ng "raw timing" (o None):
  {"kind": "words", "items": [[start_s, end_s, "salita"], ...]}   ← Edge (WordBoundary), Azure Speech SDK
  {"kind": "chars", "chars": [...], "starts": [...], "ends": [...]}  ← ElevenLabs (with-timestamps)
  None                                                              ← MMS, gTTS, silent, Azure REST: estimate
Ang map_timings() ang nagma-map nito pabalik sa ORIHINAL na caption words (hindi sa respelling).

Providers:
  edge        Libre, hindi official na API (personal at pag-aaral lang). May word timings.
  azure       Official Azure AI Speech (REST), may free tier (F0). Word timings kapag naka-install ang Speech SDK.
  elevenlabs  Bayad, pinaka-natural, puwede ang sariling boses. May word timings. Hindi nire-respell ang text.
  mms         Offline Tagalog (facebook/mms-tts-tgl), optional install, NON-COMMERCIAL license, isang boses.
  gtts        Libre (Google Translate), isang boses.
  silent      Walang tunog (pang-test).
"""
import asyncio
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path
from xml.sax.saxutils import escape

sys.path.insert(0, str(Path(__file__).resolve().parent))
from respell import Respeller  # noqa: E402

PROVIDERS = ("edge", "azure", "elevenlabs", "mms", "gtts", "silent")
DEFAULT_RESPELL_PROVIDERS = ("edge", "azure", "mms", "gtts")
DOCS_VOICES = "docs/GUIDE.md#4-boses"


class TTSError(RuntimeError):
    """Error na may malinaw na mensahe para sa user."""


# ---------------- pagpili ng provider ----------------
def azure_ready():
    return bool(os.environ.get("AZURE_SPEECH_KEY") and os.environ.get("AZURE_SPEECH_REGION"))


def elevenlabs_ready(tts_cfg, chars, cast):
    el = tts_cfg.get("elevenlabs", {})
    has_key = bool(os.environ.get(el.get("apiKeyEnv", "ELEVENLABS_API_KEY")))
    return has_key and all(chars[c].get("voices", {}).get("elevenlabs") for c in cast), has_key


def resolve_provider(requested, tts_cfg, chars, cast, quiet=False):
    """auto = ElevenLabs kung handa, kung hindi Edge (luma at default).
    best = ElevenLabs kung handa → Azure kung may key → Edge (default ng --final)."""
    if requested in PROVIDERS:
        return requested
    if requested not in ("auto", "best"):
        raise TTSError(f"Hindi kilalang TTS provider '{requested}'. Puwede: {', '.join(PROVIDERS)}, auto, best")
    el_ok, has_key = elevenlabs_ready(tts_cfg, chars, cast)
    if el_ok:
        return "elevenlabs"
    if has_key and not quiet:
        print("! May ELEVENLABS_API_KEY pero kulang ang ElevenLabs voice IDs ng characters.")
    if requested == "best" and azure_ready():
        return "azure"
    return "edge"


def requested_provider(cli_provider, mode, script, tts_cfg):
    """Pagkakasunod: --provider → script.json "tts" → studio.config.json (draftProvider/finalProvider/provider)."""
    if cli_provider:
        return cli_provider
    st = script.get("tts")
    if isinstance(st, str):  # luma: iisang provider para sa project
        return st
    if isinstance(st, dict) and mode and st.get(mode):
        return st[mode]
    if mode == "draft":
        return tts_cfg.get("draftProvider", "edge")
    if mode == "final":
        return tts_cfg.get("finalProvider", "best")
    return tts_cfg.get("provider", "auto")


def voice_for(provider, character):
    v = character.get("voices", {})
    if provider == "azure":
        # Pareho ang pangalan ng fil-PH neural voices sa Edge at Azure, kaya Edge voice ang default.
        return v.get("azure") or v.get("edge") or "fil-PH-BlessicaNeural"
    if provider == "mms":
        return v.get("mms", "")
    if provider == "silent":
        return "silent"
    return v.get(provider, "")


def respeller_for(provider, cfg, script):
    """Respelling para sa Tagalog voices. ElevenLabs: walang respelling (orihinal na text)."""
    rcfg = {**cfg.get("tts", {}).get("respell", {})}
    srs = script.get("respell")
    if isinstance(srs, bool):
        rcfg["enabled"] = srs
    elif isinstance(srs, dict):
        rcfg.update(srs)
    if provider == "elevenlabs":
        pron = {**cfg.get("pronunciationElevenlabs", {}), **script.get("pronunciationElevenlabs", {})}
        return Respeller(pron=pron, enabled=False)
    pron = {**cfg.get("pronunciation", {}), **script.get("pronunciation", {})}
    enabled = rcfg.get("enabled", True) and provider in rcfg.get("providers", DEFAULT_RESPELL_PROVIDERS)
    return Respeller(pron=pron, enabled=enabled, known=rcfg.get("knownWords"), skip=rcfg.get("skipWords"),
                     words=rcfg.get("words"))


def preflight(provider, tts_cfg, chars, cast):
    """Tingnan bago magsimula kung handa ang provider (keys, voice IDs, install). Returns error message o None."""
    if provider == "azure" and not azure_ready():
        return ("Walang AZURE_SPEECH_KEY o AZURE_SPEECH_REGION sa .env.\n"
                f"   Paano kumuha ng libreng key (F0): {DOCS_VOICES}  (seksyong Azure)\n"
                "   Tingnan muna ang babasahin nang walang API call: idagdag ang --dry-run")
    if provider == "elevenlabs":
        ok, has_key = elevenlabs_ready(tts_cfg, chars, cast)
        if not has_key:
            return f"Walang ELEVENLABS_API_KEY sa .env. Tingnan ang {DOCS_VOICES}"
        if not ok:
            missing = [c for c in cast if not chars[c].get("voices", {}).get("elevenlabs")]
            return f"Walang ElevenLabs voice ID (voices.elevenlabs) ang: {', '.join(missing)}. Tingnan ang voice-over skill."
    if provider == "mms":
        try:
            import torch, transformers  # noqa: F401,E401
        except ImportError:
            return ("Hindi naka-install ang offline voice (MMS). I-install (~1 GB kasama ang torch):\n"
                    "     pip install -r requirements-offline.txt\n"
                    f"   Paalala: NON-COMMERCIAL ang license ng model (CC-BY-NC 4.0). Detalye: {DOCS_VOICES}")
    return None


# ---------------- providers ----------------
async def _edge_stream(text, voice, out, kw):
    import edge_tts
    items = []
    with open(out, "wb") as f:
        async for ch in edge_tts.Communicate(text, voice, boundary="WordBoundary", **kw).stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":  # offset/duration: 100-nanosecond units
                items.append([ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]])
    return items


def edge_save(text, voice, out: Path, cfg, pitch=None, rate=None):
    try:
        import edge_tts  # noqa: F401
    except ImportError:
        raise TTSError("Kulang ang edge-tts. I-install:  pip install -r requirements.txt")
    kw = {"rate": rate or cfg.get("rate", "+0%"), "volume": cfg.get("volume", "+0%"), "pitch": pitch or "+0Hz"}
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    if proxy:
        kw["proxy"] = proxy
    items = asyncio.run(_edge_stream(text, voice, str(out), kw))
    return {"kind": "words", "items": items} if items else None


def elevenlabs_save(text, voice_id, out: Path, cfg):
    key = os.environ.get(cfg.get("apiKeyEnv", "ELEVENLABS_API_KEY"))
    if not key:
        raise TTSError("Walang ELEVENLABS_API_KEY sa .env. Tingnan ang " + DOCS_VOICES)
    if not voice_id:
        raise TTSError("Walang ElevenLabs voice ID ang character (voices.elevenlabs). Tingnan ang voice-over skill.")
    body = json.dumps({
        "text": text,
        "model_id": cfg.get("model", "eleven_multilingual_v2"),
        "voice_settings": {k: cfg[k] for k in ("stability", "similarity_boost", "style") if k in cfg},
    }).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": key, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise TTSError(f"ElevenLabs error {e.code}: {e.read().decode(errors='ignore')[:300]}")
    import base64
    out.write_bytes(base64.b64decode(data["audio_base64"]))
    al = data.get("alignment")
    if al and al.get("characters"):
        return {"kind": "chars", "chars": al["characters"], "starts": al["character_start_times_seconds"],
                "ends": al["character_end_times_seconds"]}
    return None


def _azure_ssml(text, voice, rate, pitch):
    lang = "-".join(voice.split("-")[:2]) or "fil-PH"
    return (f"<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='{lang}'>"
            f"<voice name='{voice}'><prosody rate='{rate}' pitch='{pitch}'>{escape(text)}</prosody></voice></speak>")


def azure_save(text, voice, out: Path, cfg, pitch=None, rate=None):
    key, region = os.environ.get("AZURE_SPEECH_KEY"), os.environ.get("AZURE_SPEECH_REGION")
    if not key or not region:
        raise TTSError("Walang AZURE_SPEECH_KEY o AZURE_SPEECH_REGION sa .env.\n"
                       f"   Paano kumuha ng libreng key (F0): {DOCS_VOICES}  (seksyong Azure)")
    ssml = _azure_ssml(text, voice, rate or cfg.get("rate", "+0%"), pitch or "+0Hz")
    fmt = cfg.get("outputFormat", "audio-24khz-96kbitrate-mono-mp3")
    if cfg.get("useSdk", True):
        try:
            import azure.cognitiveservices.speech as speechsdk  # optional: para sa word timings
        except ImportError:
            speechsdk = None
        if speechsdk:
            return _azure_sdk(speechsdk, ssml, key, region, out)
    url = f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1"
    headers = {"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
               "X-Microsoft-OutputFormat": fmt, "User-Agent": "tzc-video-studio"}
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=ssml.encode("utf-8"), headers=headers), timeout=120) as r:
                out.write_bytes(r.read())
            return None  # walang word timings ang REST API → estimate
        except urllib.error.HTTPError as e:
            if e.code == 429 and attempt < 5:  # F0: 20 requests kada 60 segundo
                wait = int(e.headers.get("Retry-After") or 0) or min(60, 4 * 2 ** attempt)
                print(f"     ⏳ Azure rate limit (429), maghihintay ng {wait}s...")
                time.sleep(wait)
                continue
            detail = e.read().decode(errors="ignore")[:300]
            if e.code in (401, 403):
                raise TTSError(f"Azure {e.code}: mali ang AZURE_SPEECH_KEY o AZURE_SPEECH_REGION. {detail}")
            raise TTSError(f"Azure error {e.code}: {detail or e.reason}")
        except urllib.error.URLError as e:
            raise TTSError(f"Hindi maabot ang Azure ({e.reason}). Tama ba ang AZURE_SPEECH_REGION (hal. southeastasia)?")
    raise TTSError("Azure: paulit-ulit na rate limit. Subukan ulit mamaya.")


def _azure_sdk(speechsdk, ssml, key, region, out: Path):
    """Official Azure Speech SDK: may WordBoundary events (word timings)."""
    conf = speechsdk.SpeechConfig(subscription=key, region=region)
    conf.set_speech_synthesis_output_format(speechsdk.SpeechSynthesisOutputFormat.Audio24Khz96KBitRateMonoMp3)
    synth = speechsdk.SpeechSynthesizer(speech_config=conf, audio_config=speechsdk.audio.AudioOutputConfig(filename=str(out)))
    items = []

    def on_word(evt):
        if evt.boundary_type == speechsdk.SpeechSynthesisBoundaryType.Word:
            start = evt.audio_offset / 1e7  # ticks (100 ns)
            items.append([start, start + evt.duration.total_seconds(), evt.text])

    synth.synthesis_word_boundary.connect(on_word)
    res = synth.speak_ssml_async(ssml).get()
    del synth
    if res.reason != speechsdk.ResultReason.SynthesizingAudioCompleted:
        det = res.cancellation_details
        raise TTSError(f"Azure Speech SDK error: {det.reason} {det.error_details or ''}".strip())
    return {"kind": "words", "items": items} if items else None


_mms = {}


def mms_save(text, voice, out: Path, cfg):
    """Offline Tagalog: facebook/mms-tts-tgl (CC-BY-NC 4.0: hindi puwede sa commercial). Isang boses lang;
    voices.mms = "@1.1" para mag-iba ang pitch ng character."""
    try:
        import torch
        from transformers import AutoTokenizer, VitsModel
    except ImportError:
        raise TTSError("Hindi naka-install ang offline voice (MMS). I-install (~1 GB kasama ang torch):\n"
                       "     pip install -r requirements-offline.txt\n"
                       "   Paalala: NON-COMMERCIAL ang license ng model (CC-BY-NC 4.0). Detalye: " + DOCS_VOICES)
    model_id = cfg.get("model", "facebook/mms-tts-tgl")
    if model_id not in _mms:
        if not _mms:
            print("     ℹ️  MMS-TTS: offline Tagalog, CC-BY-NC 4.0 (non-commercial lang). Unang gamit: ~145 MB download.")
        _mms[model_id] = (AutoTokenizer.from_pretrained(model_id), VitsModel.from_pretrained(model_id))
    tok, model = _mms[model_id]
    torch.manual_seed(int(cfg.get("seed", 555)))  # non-deterministic ang model kaya may fixed seed
    with torch.no_grad():
        wav = model(**tok(text, return_tensors="pt")).waveform[0].numpy()
    rate = model.config.sampling_rate
    raw = out.with_suffix(".raw.wav")
    pcm = (wav.clip(-1, 1) * 32767).astype("<i2").tobytes()
    with wave.open(str(raw), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm)
    pitch = float((voice or "").partition("@")[2] or 1.0)
    filt = f"asetrate={rate}*{pitch},aresample=24000,atempo={1 / pitch:.4f}" if pitch != 1.0 else "aresample=24000"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-filter:a", filt, str(out)], check=True)
    raw.unlink(missing_ok=True)
    return None


def gtts_save(text, voice, out: Path, cfg):
    """Google Translate TTS (libre, may Tagalog 'tl'). voice: "tl" o "tl@1.2" (pitch)."""
    try:
        from gtts import gTTS
    except ImportError:
        raise TTSError("Kulang ang gTTS. I-install:  pip install -r requirements.txt")
    lang, _, pitch = voice.partition("@")
    raw = out.with_suffix(".raw.mp3")
    gTTS(text=text, lang=lang or "tl", slow=False).save(str(raw))
    speed = float(cfg.get("speed", 1.15))
    pitch = float(pitch or 1.0)
    filt = f"asetrate=24000*{pitch},aresample=24000,atempo={speed / pitch:.4f}"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-filter:a", filt, str(out)], check=True)
    raw.unlink(missing_ok=True)
    return None


def silent_save(text, out: Path):
    dur = max(1.2, len(text.split()) / 2.6 + 0.3)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
                    "-t", f"{dur:.2f}", "-q:a", "9", str(out)], check=True)
    return None


def synthesize(provider, text, voice, out: Path, tts_cfg, vopts=None):
    """Gumawa ng audio. Returns raw timing (o None)."""
    vopts = vopts or {}
    if provider == "edge":
        return edge_save(text, voice, out, tts_cfg.get("edge", {}), vopts.get("edgePitch"), vopts.get("edgeRate"))
    if provider == "azure":
        return azure_save(text, voice, out, tts_cfg.get("azure", {}), vopts.get("azurePitch"), vopts.get("azureRate"))
    if provider == "elevenlabs":
        return elevenlabs_save(text, voice, out, tts_cfg.get("elevenlabs", {}))
    if provider == "mms":
        return mms_save(text, voice, out, tts_cfg.get("mms", {}))
    if provider == "gtts":
        return gtts_save(text, voice, out, tts_cfg.get("gtts", {}))
    if provider == "silent":
        return silent_save(text, out)
    raise TTSError(f"Unknown provider {provider}")


# ---------------- word timings ----------------
def _estimate(words, duration):
    """Walang timings mula sa provider: hatiin ang haba ayon sa dami ng letra (+ pahinga sa bantas)."""
    lead, tail = 0.05, 0.12
    span = max(0.2, duration - lead - tail)
    weights = []
    for w in words:
        letters = len(re.sub(r"[\W_]", "", w["text"])) or 1
        pause = 3 if re.search(r"[.!?]$", w["text"]) else 2 if re.search(r"[,;:]$", w["text"]) else 0
        weights.append((letters + 1, pause))
    total = sum(a + b for a, b in weights) or 1
    t, out = lead, []
    for (a, b) in weights:
        d = span * a / total
        out.append((t, t + d))
        t += d + span * b / total
    return out


def map_timings(words, spoken, raw, duration, say_used=False):
    """raw timing → [{text, start, end, charStart, charEnd}] para sa bawat caption word. Returns (words, source)."""
    times = [None] * len(words)
    source = "estimate"
    if raw and not say_used:
        if raw["kind"] == "chars" and len(raw["chars"]) == len(spoken):
            for i, w in enumerate(words):
                idx = [k for k in range(w["spokenStart"], w["spokenEnd"]) if not spoken[k].isspace()]
                if idx:
                    times[i] = (raw["starts"][idx[0]], raw["ends"][idx[-1]])
            source = "provider"
        elif raw["kind"] == "words":
            cursor, low = 0, spoken.lower()
            for s, e, t in raw["items"]:
                t = (t or "").strip()
                if not t:
                    continue
                k = low.find(t.lower(), cursor)
                if k < 0:
                    continue
                cursor = k + len(t)
                for i, w in enumerate(words):
                    if w["spokenStart"] <= k < w["spokenEnd"] or (k < w["spokenStart"] < cursor):
                        prev = times[i]
                        times[i] = (min(prev[0], s), max(prev[1], e)) if prev else (s, e)
            source = "provider"
    if raw and say_used and raw["kind"] == "words" and raw["items"]:
        # iba ang "say" sa caption: i-scale ang estimate sa totoong haba ng pagsasalita
        first, last = raw["items"][0][0], raw["items"][-1][1]
        est = _estimate(words, last - first + 0.17)
        times = [(first + a - 0.05, first + b - 0.05) for a, b in est]
        source = "provider-scaled"
    if all(t is None for t in times):
        times, source = _estimate(words, duration), "estimate"
    else:  # punan ang walang timing (hal. bantas lang) gamit ang katabing salita
        for i, t in enumerate(times):
            if t is None:
                prev_end = next((times[j][1] for j in range(i - 1, -1, -1) if times[j]), 0.0)
                nxt = next((times[j][0] for j in range(i + 1, len(times)) if times[j]), prev_end)
                times[i] = (prev_end, max(prev_end, nxt))
    return [{"text": w["text"], "start": round(a, 3), "end": round(b, 3), "charStart": w["charStart"],
             "charEnd": w["charEnd"]} for w, (a, b) in zip(words, times)], source
