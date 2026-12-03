#!/usr/bin/env python3
"""Synthesise the toy-town SFX kit with numpy (no downloads, no accounts).
  python3 toytown/tools/sfx.py <outdir>
pop: pitch-dropping sine · whoosh: band-passed noise swell · boing: wobbly rising sine · slam: low thump + crack
sparkle: decaying high chord · sad: two falling 'wah' tones · tick: tiny click for small pops."""
import os, sys, wave
import numpy as np

SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
t_ = lambda d: np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=None):
    e = np.ones(n); na = max(1, int(SR * a)); e[:na] = np.linspace(0, 1, na)
    if r: nr = int(SR * r); e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def sweep(f0, f1, d, shape=1.0):
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** shape
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


def save(name, x, gain=0.8):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


rng = np.random.default_rng(7)
d = 0.14; x = sweep(900, 280, d, 0.6) * np.exp(-t_(d) * 22); save("pop", x * env(len(x), 0.002))
d = 0.07; x = sweep(2400, 1400, d) * np.exp(-t_(d) * 60); save("tick", x * env(len(x), 0.001), 0.5)
d = 0.5; n = rng.standard_normal(int(SR * d)); x = lowpass(n, 9) - lowpass(n, 60)
x *= np.sin(np.pi * t_(d) / d) ** 2; save("whoosh", x, 0.6)
d = 0.45; t = t_(d); f = 220 + 260 * (t / d) + 40 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 5)
x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6); save("boing", x * env(len(x), 0.003))
d = 0.5; t = t_(d); thump = np.sin(2 * np.pi * np.cumsum(110 - 60 * t / d) / SR) * np.exp(-t * 11)
crack = lowpass(rng.standard_normal(len(t)), 3) * np.exp(-t * 45) * 0.5; save("slam", thump + crack, 0.9)
d = 0.9; t = t_(d); x = sum(np.sin(2 * np.pi * fr * t + i) * np.exp(-t * (5 + i)) for i, fr in enumerate([1568, 1976, 2349, 3136]))
x += 0.4 * np.sin(2 * np.pi * 4186 * t) * (np.sin(2 * np.pi * 9 * t) > 0) * np.exp(-t * 6); save("sparkle", x * env(len(x), 0.002), 0.5)
d = 0.42; parts = []
for f0, f1 in [(330, 290), (290, 220)]:
    t = t_(d); f = f0 + (f1 - f0) * t / d + 6 * np.sin(2 * np.pi * 6 * t)
    v = sum(np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h for h in (1, 2, 3)) * np.sin(np.pi * t / d) ** 0.6
    parts.append(v)
save("sad", np.concatenate(parts), 0.6)
print(sorted(os.listdir(out)))
