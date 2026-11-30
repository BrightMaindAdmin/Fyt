# v3 auditions with delivery tags. usage: python3 ads/eve/voice/audition_v3.py name:voice_id:stability ...
import base64, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "tools"))
from el import post
TEXT = ("[warmly] She makes coffee for one... So does he. "
        "[lightly] She loves her garden, Sunday markets, and a good laugh. He grows tomatoes, never misses the market... [chuckles] and laughs at his own jokes. "
        "[softly] Five miles apart. They'd never have met. "
        "[warmly] Eve is personalized matchmaking for older adults. We get to know you, screen thousands of candidates, and make the introduction you'd never make on your own. "
        "[smiling] Now it's coffee for two. "
        "True love is ageless. Get started today at evematchmaking.com.")
out = os.path.join(os.path.dirname(__file__), "auditions")
for arg in sys.argv[1:]:
    name, vid, stab = arg.split(":")
    body = {"text": TEXT, "model_id": "eleven_v3", "voice_settings": {"stability": float(stab), "similarity_boost": 0.75}}
    d = json.loads(post(f"text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128", body))
    open(os.path.join(out, f"{name}.mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"], open(os.path.join(out, f"{name}.json"), "w"))
    print(name, f"{d['alignment']['character_end_times_seconds'][-1]:.1f}s")
