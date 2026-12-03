#!/usr/bin/env python3
"""Tighten a voice take for the toy-town format and emit word timings.

  python3 toytown/tools/tighten.py <dir>   (reads <dir>/raw.mp3 + raw_align.json, ElevenLabs alignment)

1. Pauses: measured on the audio (silencedetect), each silence longer than MAX is cut down to KEEP (middle kept).
2. Tempo: atempo so the take lands near TARGET_WPM (pitch unchanged).
3. Loudness: loudnorm to -14 LUFS, then re-measured and corrected with a gain + limiter.
4. Words: alignment character times remapped through the cuts and tempo -> words.json [{w, s, e}] (seconds).
Writes <dir>/vo.wav, <dir>/words.json and prints the measured numbers.
"""
import json, os, re, subprocess, sys

MAX, KEEP, TARGET_WPM, NOISE = 0.25, 0.20, 192, "-38dB"
d = sys.argv[1]
raw, al = os.path.join(d, "raw.mp3"), json.load(open(os.path.join(d, "raw_align.json")))


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stderr


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                                capture_output=True, text=True).stdout)


# 1. silences
log = run(["ffmpeg", "-hide_banner", "-i", raw, "-af", f"silencedetect=noise={NOISE}:d=0.1", "-f", "null", "-"])
ss = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
se = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
total = dur(raw)
cuts = []  # (start, end) removed from the source
for a, b in zip(ss, se):
    if b - a > MAX and b < total - 0.05:
        mid = (a + b) / 2
        cuts.append((mid - (b - a - KEEP) / 2, mid + (b - a - KEEP) / 2))
# keep segments
segs, t = [], 0.0
for a, b in cuts:
    segs.append((t, a)); t = b
segs.append((t, total))
removed = sum(b - a for a, b in cuts)

# words from alignment
chars, cs, ce = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
words, cur = [], None
for ch, s, e in zip(chars, cs, ce):
    if ch.isspace():
        if cur: words.append(cur); cur = None
        continue
    if cur is None: cur = {"w": ch, "s": s, "e": e}
    else: cur["w"] += ch; cur["e"] = e
if cur: words.append(cur)
speech_end = ce[-1]
n_words = len(words)
tight = speech_end - sum(b - a for a, b in cuts if b <= speech_end)
wpm0 = n_words / tight * 60
tempo = max(1.0, min(1.25, TARGET_WPM / wpm0))


def remap(x):
    before = sum(min(b, x) - a for a, b in cuts if x > a)
    return (x - before) / tempo


for w in words:
    w["s"], w["e"] = round(remap(w["s"]), 3), round(remap(w["e"]), 3)

# 2+3. cut, tempo, loudness (pass 1 measure)
parts = "".join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[s{i}];" for i, (a, b) in enumerate(segs))
graph = parts + "".join(f"[s{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1,atempo={tempo:.4f}"
tmp = os.path.join(d, "_tight.wav")
subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-filter_complex", graph + "[o]", "-map", "[o]",
                "-ar", "48000", tmp], check=True)


def lufs(p):
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", run(["ffmpeg", "-hide_banner", "-i", p, "-af", "loudnorm=print_format=json", "-f", "null", "-"])).group(0))
    return float(m["input_i"]), float(m["input_tp"])


i0, _ = lufs(tmp)
out = os.path.join(d, "vo.wav")
subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", tmp, "-af",
                f"volume={-14 - i0:.2f}dB,alimiter=limit=0.89:level=false", "-ar", "48000", out], check=True)
i1, tp1 = lufs(out)
if abs(i1 + 14) > 0.3:  # second correction
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", out, "-af",
                    f"volume={-14 - i1:.2f}dB,alimiter=limit=0.89:level=false", "-ar", "48000", tmp], check=True)
    os.replace(tmp, out); i1, tp1 = lufs(out)
if os.path.exists(tmp): os.remove(tmp)
json.dump(words, open(os.path.join(d, "words.json"), "w"), indent=0)
L = dur(out)
gaps = [round(b["s"] - a["e"], 2) for a, b in zip(words, words[1:])]
print(f"cuts {len(cuts)} ({removed:.2f}s)  tempo x{tempo:.3f}  length {L:.2f}s  words {n_words}  "
      f"wpm {n_words / words[-1]['e'] * 60:.0f}  longest gap {max(gaps):.2f}s  loudness {i1:.1f} LUFS  peak {tp1:.1f} dBTP")
