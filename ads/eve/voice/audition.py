# Audition ElevenLabs voices on the full Eve script. usage: python3 ads/eve/voice/audition.py name:voice_id ...
import base64, json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "tools"))
from el import post
TEXT = ("She makes coffee for one. So does he. "
        "She loves her garden, Sunday markets, and a good laugh. He grows tomatoes, never misses the market, and laughs at his own jokes. "
        "Five miles apart. They'd never have met. "
        "Eve is personalized matchmaking for older adults. We get to know you, screen thousands of candidates, and make the introduction you'd never make on your own. "
        "Now it's coffee for two. "
        "True love is ageless. Get started today at evematchmaking dot com.")
out = os.path.join(os.path.dirname(__file__), "auditions")
for arg in sys.argv[1:]:
    name, vid = arg.split(":")
    body = {"text": TEXT, "model_id": "eleven_multilingual_v2",
            "voice_settings": {"stability": 0.55, "similarity_boost": 0.75, "style": 0.2, "use_speaker_boost": True, "speed": 1.0}}
    d = json.loads(post(f"text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128", body))
    open(os.path.join(out, f"{name}.mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
    json.dump(d["alignment"], open(os.path.join(out, f"{name}.json"), "w"))
    print(name, f"{d['alignment']['character_end_times_seconds'][-1]:.1f}s")
