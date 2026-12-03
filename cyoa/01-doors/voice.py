import json, sys, base64
sys.path.insert(0, 'tools')
import el
cfg = {"voice": {"voice_id": "TTmUgRoiAUdn043OgRax", "model_id": "eleven_multilingual_v2",
                 "settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "speed": 1.05}}}
text = "Two doors. Red... or blue? Hmm. Which one should I go through?"
mp3, al = el.tts_with_timestamps(cfg, text)
open('cyoa/01-doors/raw.mp3', 'wb').write(mp3)
json.dump(al, open('cyoa/01-doors/raw_align.json', 'w'))
print(len(mp3), al['character_end_times_seconds'][-1])
