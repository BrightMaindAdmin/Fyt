# Generate an episode's music bed with ElevenLabs Music (instrumental), at the voiceover's length plus a little tail.
# usage: python3 tools/gen_music.py <episode> [seconds] ["prompt"]
#   prompt defaults to episode.json "music_prompt"; seconds defaults to VO_END/fps + 3
#   writes episodes/<slug>/music/bed_<n>.mp3 (never overwrites) and copies it to <paths.remotion_public>/music.mp3
import os, re, shutil, sys
from el import ROOT, episode, post

cfg = episode(sys.argv[1])
fps = cfg["format"]["fps"]
if len(sys.argv) > 2:
    secs = float(sys.argv[2])
else:
    vo_ts = open(os.path.join(ROOT, cfg["paths"]["remotion_src"], "vo.ts")).read()
    secs = int(re.search(r"VO_END = (\d+)", vo_ts).group(1)) / fps + 3
prompt = sys.argv[3] if len(sys.argv) > 3 else cfg["music_prompt"]
body = {"prompt": prompt, "music_length_ms": int(secs * 1000), "model_id": "music_v1", "force_instrumental": True}
audio = post("music?output_format=mp3_44100_128", body, timeout=600)
d = os.path.join(cfg["_dir"], "music")
os.makedirs(d, exist_ok=True)
k = 1
while os.path.exists(os.path.join(d, f"bed_{k}.mp3")):
    k += 1
out = os.path.join(d, f"bed_{k}.mp3")
open(out, "wb").write(audio)
shutil.copy(out, os.path.join(ROOT, cfg["paths"]["remotion_public"], "music.mp3"))
print(f"{out} ({secs:.0f}s) -> {cfg['paths']['remotion_public']}/music.mp3")
