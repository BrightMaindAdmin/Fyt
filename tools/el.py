# Shared helpers for the Whyre tools: ElevenLabs calls and episode config.
# The API key is never in code: the session's network proxy injects it for api.elevenlabs.io
# (network secret on the cloud environment, header xi-api-key). "proxy-injected" is a placeholder the proxy overwrites.
# On a local machine (e.g. the laptop), set the key yourself in the ELEVENLABS_API_KEY environment variable instead.
import json, os, urllib.request, urllib.error, base64

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = "https://api.elevenlabs.io/v1"


def episode(path):
    """Load episodes/<slug>/episode.json. `path` may be the folder or the slug."""
    d = path if os.path.isdir(path) else os.path.join(ROOT, "episodes", path)
    d = os.path.abspath(d)
    cfg = json.load(open(os.path.join(d, "episode.json")))
    cfg["_dir"] = d
    return cfg


KEY = os.environ.get("ELEVENLABS_API_KEY", "proxy-injected")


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
    body = {"text": text, "model_id": v["model_id"], "voice_settings": v["settings"]}
    if v["model_id"] == "eleven_v3":  # v3 takes no request stitching context; tags in the text steer delivery
        previous_text = next_text = ""
    if previous_text:
        body["previous_text"] = previous_text
    if next_text:
        body["next_text"] = next_text
    d = json.loads(post(f"text-to-speech/{v['voice_id']}/with-timestamps?output_format=mp3_44100_128", body))
    return base64.b64decode(d["audio_base64"]), d["alignment"]
