# Shared helpers for the Whyre tools: ElevenLabs calls and episode config.
# The API key is never in code: the session's network proxy injects it for api.elevenlabs.io
# (network secret on the cloud environment, header xi-api-key). "proxy-injected" is a placeholder the proxy overwrites.
# On a local machine (e.g. the laptop), put the key in ~/.elevenlabs_key (or ELEVENLABS_API_KEY) yourself instead.
import json, os, urllib.request, urllib.error, base64

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = "https://api.elevenlabs.io/v1"
MODEL = "eleven_v4"  # always (Stefan, 30 Nov + 9 Dec 2026)


def episode(path):
    """Load episodes/<slug>/episode.json. `path` may be the folder or the slug."""
    d = path if os.path.isdir(path) else os.path.join(ROOT, "episodes", path)
    d = os.path.abspath(d)
    cfg = json.load(open(os.path.join(d, "episode.json")))
    cfg["_dir"] = d
    return cfg


def _key():
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"].strip()
    f = os.path.expanduser("~/.elevenlabs_key")  # local machines: a one-line file outside the repo
    if os.path.exists(f):
        return open(f, encoding="utf-8-sig").read().strip()
    return "proxy-injected"


KEY = _key()


def get(endpoint, timeout=60):
    req = urllib.request.Request(f"{API}/{endpoint}", headers={"xi-api-key": KEY})
    try:
        return json.loads(urllib.request.urlopen(req, timeout=timeout).read())
    except urllib.error.HTTPError as e:
        raise SystemExit(f"ElevenLabs {endpoint}: HTTP {e.code} {e.read()[:400].decode(errors='replace')}")


def post(endpoint, body, timeout=300):
    req = urllib.request.Request(f"{API}/{endpoint}", data=json.dumps(body).encode(),
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try:
        return urllib.request.urlopen(req, timeout=timeout).read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"ElevenLabs {endpoint}: HTTP {e.code} {e.read()[:400].decode(errors='replace')}")


def tts_with_timestamps(cfg, text, previous_text="", next_text=""):
    """Speech in the episode voice, with per-character timestamps. Returns (mp3 bytes, alignment dict)."""
    v = cfg["voice"]
    # Stefan's standing rule: every voice is eleven_v4. Any other model in a config is overridden (set EL_OLD_MODEL=1 only to
    # re-voice a locked pre-v4 episode exactly as it was).
    model = v["model_id"] if os.environ.get("EL_OLD_MODEL") else MODEL
    if model != v["model_id"]:
        print(f"el.py: {v['model_id']} -> {MODEL} (always v4)")
    body = {"text": text, "model_id": model, "voice_settings": v["settings"]}
    if model in ("eleven_v3", "eleven_v4"):  # no request stitching context; tags in the text steer delivery
        previous_text = next_text = ""
    if previous_text:
        body["previous_text"] = previous_text
    if next_text:
        body["next_text"] = next_text
    d = json.loads(post(f"text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_128", body))
    return base64.b64decode(d["audio_base64"]), d["alignment"]
