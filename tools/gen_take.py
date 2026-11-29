# Generate a full voiceover take of an episode's script in one call (consistent delivery across lines).
# usage: python3 tools/gen_take.py <episode> [tag]
#   reads  episodes/<slug>/voiceover/script.json  ([{n, text, src}], in order)
#   writes episodes/<slug>/voiceover/take_<tag>.mp3 + .json, and points every line's src at it
# Then run tools/build_vo.py. Replace single lines afterwards with tools/gen_line.py.
import json, os, sys
from el import episode, tts_with_timestamps

cfg = episode(sys.argv[1])
tag = sys.argv[2] if len(sys.argv) > 2 else f"{cfg['voice']['settings'].get('speed', 1.0)}x"
vo = os.path.join(cfg["_dir"], "voiceover")
script_p = os.path.join(vo, "script.json")
script = json.load(open(script_p))
text = " ".join(e["text"] for e in script)
mp3, align = tts_with_timestamps(cfg, text)
open(os.path.join(vo, f"take_{tag}.mp3"), "wb").write(mp3)
json.dump({"text": text, "alignment": align}, open(os.path.join(vo, f"take_{tag}.json"), "w"))
for e in script:
    e["src"] = f"take_{tag}"
json.dump(script, open(script_p, "w"), indent=1, ensure_ascii=False)
print(f"take_{tag}: {align['character_end_times_seconds'][-1]:.1f}s raw; now run tools/build_vo.py {cfg['slug']}")
