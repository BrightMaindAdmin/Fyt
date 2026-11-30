# Design custom voices from a description (ElevenLabs Voice Design). Saves previews speaking the ad's opening.
# usage: python3 ads/eve/voice/design.py <tag> "<description>"
import base64, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "tools"))
from el import post
tag, desc = sys.argv[1], sys.argv[2]
text = ("She makes coffee for one. So does he. She loves her garden, Sunday markets, and a good laugh. "
        "He grows tomatoes, never misses the market, and laughs at his own jokes. Five miles apart. They'd never have met. "
        "True love is ageless. Get started today at evematchmaking.com.")
d = json.loads(post("text-to-voice/design", {"voice_description": desc, "text": text, "model_id": "eleven_ttv_v3", "guidance_scale": 5}))
out = os.path.join(os.path.dirname(__file__), "design")
os.makedirs(out, exist_ok=True)
meta = []
for i, p in enumerate(d["previews"]):
    f = f"{tag}_{i + 1}.mp3"
    open(os.path.join(out, f), "wb").write(base64.b64decode(p["audio_base_64"]))
    meta.append({"file": f, "generated_voice_id": p["generated_voice_id"], "duration": p.get("duration_secs")})
json.dump({"description": desc, "previews": meta}, open(os.path.join(out, f"{tag}.json"), "w"), indent=1)
print(json.dumps(meta))
