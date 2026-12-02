#!/usr/bin/env python3
"""Non-verbal character sounds for the CYOA hero, synthesised with numpy (no voice actor, no credits).
  python3 cyoa/tools/mute_sfx.py remotion/public/cyoa/sfx
blip1-5: short babble syllables at five pitches (the hero 'talks' in these while his speech bubble types)
hmm: a closed-mouth thinking hum · huh: a rising questioning chirp."""
import os, sys, wave
import numpy as np

SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
t_ = lambda d: np.arange(int(SR * d)) / SR


def save(name, x, gain=0.7):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def voiced(f0, d, weights, vib=0.0, glide=0.0):
    """A buzzy 'vocal' tone: harmonics of a gliding pitch, weighted to suggest a vowel."""
    t = t_(d); f = f0 * (1 + glide * t / d) * (1 + vib * np.sin(2 * np.pi * 5.5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(w * np.sin(h * ph) for h, w in enumerate(weights, 1))


def env(n, a, r):
    e = np.ones(n); na, nr = int(SR * a), int(SR * r)
    e[:na] = np.linspace(0, 1, na) ** 0.7; e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


VOWEL = [1, 0.8, 0.55, 0.35, 0.2, 0.12]  # open 'ah'-ish
for i, f0 in enumerate([196, 220, 247, 262, 294], 1):
    d = 0.085; x = voiced(f0, d, VOWEL, glide=-0.06)
    save(f"blip{i}", x * env(len(x), 0.006, 0.03), 0.55)

d = 0.75; x = voiced(128, d, [1, 0.35, 0.12, 0.05], vib=0.012, glide=0.06)  # 'mmm': mostly fundamental
save("hmm", x * env(len(x), 0.05, 0.25), 0.6)
d = 0.24; x = voiced(210, d, VOWEL, glide=0.45)
save("huh", x * env(len(x), 0.01, 0.06), 0.6)
print(sorted(os.listdir(out)))
