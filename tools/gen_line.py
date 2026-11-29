# Regenerate one line in the episode voice, with the neighbouring lines as context so the delivery matches.
# usage: python3 tools/gen_line.py <episode> <n> ["new text"]
#   new text (optional) replaces line n's text in script.json first
#   writes episodes/<slug>/voiceover/lines/L<nn>.mp3 + .json and points line n's src at it
# Then run tools/build_vo.py.
import json, os, sys
from el import episode, tts_with_timestamps

cfg = episode(sys.argv[1])
n = int(sys.argv[2])
vo = os.path.join(cfg["_dir"], "voiceover")
script_p = os.path.join(vo, "script.json")
script = json.load(open(script_p))
i = next(k for k, e in enumerate(script) if e["n"] == n)
if len(sys.argv) > 3:
    script[i]["text"] = sys.argv[3]
prev = script[i - 1]["text"] if i > 0 else ""
nxt = script[i + 1]["text"] if i + 1 < len(script) else ""
mp3, align = tts_with_timestamps(cfg, script[i]["text"], prev, nxt)
os.makedirs(os.path.join(vo, "lines"), exist_ok=True)
out = f"lines/L{n:02d}"
open(os.path.join(vo, out + ".mp3"), "wb").write(mp3)
json.dump({"text": script[i]["text"], "alignment": align}, open(os.path.join(vo, out + ".json"), "w"))
script[i]["src"] = out
json.dump(script, open(script_p, "w"), indent=1, ensure_ascii=False)
print(f"{out}: {align['character_end_times_seconds'][-1]:.2f}s; now run tools/build_vo.py {cfg['slug']}")
