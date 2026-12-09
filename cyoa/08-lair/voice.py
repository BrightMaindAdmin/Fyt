# Ep8 voice lines: one mp3 per line + alignment (for lip-sync), into remotion/public/cyoa/vo8/
# Voices: narrator WF Strong, hero Brian (9 Dec; Liam was too light), ally Callum pitched up with an alien warble.
import sys, json, subprocess
sys.path.insert(0, 'tools')
import el
OUT = 'remotion/public/cyoa/vo8/'
V = {'nar': 'hKUnzqLzU3P9IVhYHREu', 'hero': 'nPczCjzI2devNBz1zQrb', 'ally': 'N2lVS1w4EtoT3dr4eOWO'}
LINES = [
  ('nar_stop', 'nar', "[yelling, urgent] STOP!!"),
  ('nar_hook', 'nar', "[urgent] Our hero needs your help. [ominous] One wrong move and he dies."),
  ('hero_19', 'hero', "[confident] Nineteen. Easy."),
  ('hero_freeze', 'hero', "[serious, low voice] Don't move!"),
  ('ally_easy', 'ally', "[sly] I want the king gone too and I know where he keeps his treasure."),
  ('ally_never', 'ally', "[whispering] Nobody's ever got in."),
  ('hero_watch', 'hero', "[confident] Watch me."),
  ('hero_armour', 'hero', "[amazed] Now THAT is armour."),
  ('hero_gold', 'hero', "[excited] And we're taking that."),
  ('ally_here', 'ally', "[shouting] Here they come!"),
  ('hero_mechs', 'hero', "[shouting] They have... MECHS?!"),
  ('ally_careful', 'ally', "[serious] Careful. Open one, and the other gets vaporised."),
  ('nar_end', 'nar', "[ominous] Choose wisely... his life depends on it."),
]
# tempo after generation (Stefan, 9 Dec): narrator hook/end x1.2, STOP as is, everyone else x1.08 (atempo keeps the pitch)
TEMPO = {'nar_hook': 1.2, 'nar_end': 1.2, 'nar_stop': 1.0}
ALLY_RATE = 1.0  # pitch-up only: atempo cancels the asetrate speed-up (9 Dec: speech was too fast)
only = sys.argv[1:]
meta = {}
for key, who, text in LINES:
    if only and key not in only: continue
    # everything on eleven_v4 at natural speed (Stefan, 9 Dec: v2 at 1.2 and the sped-up ally were too fast)
    cfg = {"voice": {"voice_id": V[who], "model_id": "eleven_v4", "settings": {"stability": 0.0 if who == 'nar' else 0.5, "similarity_boost": 0.8}}}
    mp3, al = el.tts_with_timestamps(cfg, text)
    raw = f'/tmp/{key}.mp3'; open(raw, 'wb').write(mp3)
    af = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
    k = 1.0 / TEMPO.get(key, 1.08)
    af = af + f',atempo={TEMPO.get(key, 1.08)}' + (',loudnorm=I=-16:TP=-1.5:LRA=11' if key != 'nar_stop' else '')  # every line at the same loudness (9 Dec)
    if who == 'ally':
        af = 'asetrate=44100*1.22,aresample=44100,atempo=0.82,flanger=delay=2:depth=2:speed=0.6,' + af; k = k / ALLY_RATE
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, '-ar', '44100', OUT + key + '.wav'], check=True)
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT + key + '.wav'], capture_output=True, text=True).stdout)
    meta[key] = {'who': who, 'dur': round(dur, 3), 'chars': al['characters'], 'start': [round(t * k, 3) for t in al['character_start_times_seconds']]}
    print(key, round(dur, 2))
old = json.load(open(OUT + 'lines.json')) if only else {}
old.update(meta); json.dump(old, open(OUT + 'lines.json', 'w'))
# afterwards: remotion/src/cyoa/vo8lines.ts regenerated from lines.json (see NOTES.md)
