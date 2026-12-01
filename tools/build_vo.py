# Assemble an episode's voiceover from voiceover/script.json: each line is cut from its source take
# (<src>.mp3 + <src>.json alignment), the pauses between lines are replaced with short gaps (episode.json "gaps"),
# the result is loudness-normalised to -16 LUFS, and two files are written:
#   <paths.remotion_public>/vo.mp3   the voice track
#   <paths.remotion_src>/vo.ts       per-line and per-word frames (30 fps) that drive every shot cut and caption
# usage: python3 tools/build_vo.py <episode>
import json, os, re, subprocess, sys, wave, array
from el import ROOT, episode

cfg = episode(sys.argv[1])
VO = os.path.join(cfg["_dir"], "voiceover")
FPS = cfg["format"]["fps"]
script = json.load(open(os.path.join(VO, "script.json")))
GAP = cfg["gaps"]["default"]
BREAK = {int(k): v for k, v in cfg["gaps"]["after"].items()}
SR = 44100
cache = {}


def load(src):
    if src not in cache:
        tmp = os.path.join(VO, ".decode.wav")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", os.path.join(VO, src + ".mp3"), "-ar", str(SR), "-ac", "1", tmp], check=True)
        w = wave.open(tmp)
        x = array.array("h", w.readframes(w.getnframes()))
        os.remove(tmp)
        a = json.load(open(os.path.join(VO, src + ".json")))["alignment"]
        ch, st, en = untag(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"])
        cache[src] = (x, "".join(ch), st, en, [0])
    return cache[src]


POST = cfg.get("voice", {}).get("post", {})
TEMPO = POST.get("tempo", 1.0)        # v3 has no speed setting: speed the assembled track up instead
CAP = POST.get("max_pause")           # longest silence kept inside a line (s); None = leave pauses alone
THR = 0.01 * 32768                    # about -40 dBFS counts as silence


def clean(text):
    """The line as spoken, without v3 audio tags like [excited]."""
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", "", text)).strip()


def untag(ch, st, en):
    """Drop the characters of [tags] (and the space after each) from a v3 alignment."""
    keep, depth, skip_space = [], 0, False
    for k, c in enumerate(ch):
        if c == "[":
            depth += 1
            continue
        if c == "]":
            depth -= 1
            skip_space = True
            continue
        if depth or (skip_space and c == " "):
            continue
        skip_space = False
        if c == " " and keep and ch[keep[-1]] == " ":
            continue
        keep.append(k)
    while keep and ch[keep[0]] == " ":
        keep.pop(0)
    return [ch[k] for k in keep], [st[k] for k in keep], [en[k] for k in keep]


def squeeze(seg, cap):
    """Shorten every silence longer than `cap` seconds inside a line. Returns (samples, map) where
    map(t) converts a time in the original segment to the squeezed one."""
    if not cap:
        return seg, (lambda t: t)
    W = SR // 100  # 10 ms windows
    n = len(seg) // W
    quiet = [max(abs(v) for v in seg[i * W:(i + 1) * W]) < THR for i in range(n)]
    cuts, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if i > 0 and j < n and (j - i) * W > cap * SR:  # interior pauses only
                keep = int(cap * SR / 2)
                cuts.append((i * W + keep, j * W - keep))
            i = j
        else:
            i += 1
    out, prev = array.array("h"), 0
    for c0, c1 in cuts:
        out.extend(seg[prev:c0])
        prev = c1
    out.extend(seg[prev:])

    def m(t):
        x = t * SR
        removed = sum(min(max(x - c0, 0), c1 - c0) for c0, c1 in cuts)
        return (x - removed) / SR
    return out, m


out = array.array("h")
t = 0.0
lines = []
for k, e in enumerate(script):
    x, txt, st, en, pos = load(e["src"])
    said = clean(e["text"])
    i = txt.index(said, pos[0])
    j = i + len(said) - 1
    pos[0] = j
    s, end = st[i], en[j]
    # the alignment can stretch the final punctuation to the end of a single-line file: end at the last audible sample instead
    jl = max(c for c in range(i, j + 1) if txt[c].isalnum())
    lo, hi = int(st[jl] * SR), min(len(x), int(en[j] * SR))
    thr = 0.03 * 32768  # about -30 dBFS: ignores trailing breaths and clicks
    k2 = hi - 1
    while k2 > lo and abs(x[k2]) < thr:
        k2 -= 1
    end = min(end, k2 / SR + 0.05)
    # likewise v3 can mark a line as starting before the voice does: start at the first audible sample
    we = next((c for c in range(i, j + 1) if txt[c] == " "), j)  # end of the first word
    k1, top = int(s * SR), min(len(x), int(en[we] * SR))
    while k1 < top and abs(x[k1]) < thr:
        k1 += 1
    if k1 < top:
        s = max(s, k1 / SR - 0.03)
    a0 = max(0, s - 0.04)
    b = min(len(x) / SR, end + (0.12 if k < len(script) - 1 else 0.6))
    nxt = next((st[c] for c in range(j + 1, len(txt)) if txt[c].strip()), None)  # don't run into the take's next word
    if nxt is not None:
        b = min(b, nxt - 0.04)
    seg, m = squeeze(x[int(a0 * SR):int(b * SR)], CAP)
    F = FPS / TEMPO  # frames per second of pre-tempo audio
    words, c = [], i
    for w in said.split(" "):
        c = txt.index(w, c)
        words.append(round((t + m(max(st[c], s) - a0)) * F, 1))
        c += len(w)
    lines.append({"n": e["n"], "t0": round((t + m(s - a0)) * F, 1), "t1": round((t + m(end - a0)) * F, 1), "words": words, "text": said})
    out.extend(seg)
    t += len(seg) / SR
    if k < len(script) - 1:
        g = BREAK.get(e["n"], GAP) * TEMPO  # gaps are given in final seconds
        out.extend(array.array("h", [0] * int(g * SR)))
        t += g

pub = os.path.join(ROOT, cfg["paths"]["remotion_public"])
src = os.path.join(ROOT, cfg["paths"]["remotion_src"])
os.makedirs(pub, exist_ok=True)
tmp = os.path.join(VO, ".vo.wav")
o = wave.open(tmp, "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes(out.tobytes()); o.close()
# Optional voice treatment (episode.json voice.post.fx). "radio-light" (user's pick, 1 Dec 2026): a gently narrowed
# band, warm saturation, a slight wow and a faint hiss, like a well-kept old broadcast. Timing is unaffected.
FX = POST.get("fx")
tempo = f"atempo={TEMPO}," if TEMPO != 1.0 else ""
if FX == "radio-light":
    fc = (f"[0:a]{tempo}highpass=f=280,lowpass=f=3600,acompressor=threshold=-20dB:ratio=4:attack=5:release=80,"
          "asoftclip=type=tanh:threshold=0.6,vibrato=f=0.5:d=0.03,volume=1.6[v];"
          "anoisesrc=color=pink:amplitude=0.012,highpass=f=400,lowpass=f=5000[n];"
          "[v][n]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5[o]")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-filter_complex", fc, "-map", "[o]", "-ar", "44100", "-b:a", "192k", os.path.join(pub, "vo.mp3")], check=True)
else:
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af", tempo + "loudnorm=I=-16:TP=-1.5", "-ar", "44100", "-b:a", "192k", os.path.join(pub, "vo.mp3")], check=True)
os.remove(tmp)
end_f = round((lines[-1]["t1"] / FPS + 1.2) * FPS)
open(os.path.join(src, "vo.ts"), "w").write(
    f"// GENERATED by tools/build_vo.py from episodes/{cfg['slug']}/voiceover/script.json. Frames at {FPS} fps. Do not hand-edit.\n"
    "import type {VoLine} from '../Parts';\n"
    f"export const VO_LINES: VoLine[] = {json.dumps(lines, ensure_ascii=False)};\n"
    f"export const VO_END = {end_f};\n")
print(f"{cfg['slug']}: {t / TEMPO:.2f}s of voice, VO_END frame {end_f}")
