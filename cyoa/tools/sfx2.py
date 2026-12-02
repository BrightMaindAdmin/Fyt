#!/usr/bin/env python3
"""Comment Quest sound kit 2 (treasure room + dragon), synthesised with numpy.
  python3 cyoa/tools/sfx2.py remotion/public/cyoa/sfx
creak: slow door hinge · clank: armour/metal equip · coin: bright coin ping · gulp: nervous swallow
snore: dragon breathing in sleep · roar: dragon roar (growl + noise) · sting: low danger hit · whoosh2: fire burst"""
import os, sys, wave
import numpy as np

SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
t_ = lambda d: np.arange(int(SR * d)) / SR
rng = np.random.default_rng(11)


def save(name, x, gain=0.75):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def lp(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


def fade(x, a=0.01, r=0.05):
    n = len(x); na, nr = int(SR * a), int(SR * r)
    x = x.copy(); x[:na] *= np.linspace(0, 1, na); x[-nr:] *= np.linspace(1, 0, nr)
    return x


# creak: a stick-slip hinge = a train of tiny clicks whose rate wanders, through a resonance
d = 0.9; t = t_(d); rate = 90 + 60 * np.sin(2 * np.pi * 1.3 * t) + 30 * t
ph = np.cumsum(rate) / SR; clicks = (np.diff(np.floor(ph), prepend=0) > 0).astype(float)
res = np.exp(-np.arange(int(SR * 0.012)) / SR * 400) * np.sin(2 * np.pi * 900 * np.arange(int(SR * 0.012)) / SR)
save("creak", fade(np.convolve(clicks, res, mode="same") * (0.6 + 0.4 * np.sin(np.pi * t / d)), 0.02, 0.2), 0.5)

# clank: inharmonic metal partials, fast decay
d = 0.6; t = t_(d)
x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in [(523, 1, 9), (1187, 0.7, 12), (1903, 0.5, 16), (2741, 0.35, 22), (3570, 0.25, 30)])
x += lp(rng.standard_normal(len(t)), 2) * np.exp(-t * 80) * 0.6
save("clank", fade(x, 0.001, 0.1), 0.6)

# coin: two quick bright pings
d = 0.35; t = t_(d)
x = np.sin(2 * np.pi * 1975 * t) * np.exp(-t * 18) + 0.8 * np.sin(2 * np.pi * 2637 * np.clip(t - 0.07, 0, None)) * np.exp(-np.clip(t - 0.07, 0, None) * 16) * (t > 0.07)
save("coin", fade(x, 0.001, 0.05), 0.45)

# gulp: a falling-then-rising throaty blip
d = 0.28; t = t_(d); f = 160 - 70 * np.sin(np.pi * t / d)
x = sum(np.sin(h * 2 * np.pi * np.cumsum(f) / SR) / h for h in (1, 2, 3)) * np.sin(np.pi * t / d) ** 2
save("gulp", x, 0.6)

# snore: slow filtered-noise breath with a low rumble, in and out
d = 2.4; t = t_(d); env = np.sin(np.pi * (t % 1.2) / 1.2) ** 2
x = (lp(rng.standard_normal(len(t)), 40) * 3 + np.sin(2 * np.pi * 55 * t + 3 * np.sin(2 * np.pi * 7 * t))) * env
save("snore", fade(x, 0.05, 0.2), 0.5)

# roar: growl (low saw with jittered pitch) + breathy noise, swelling then fading
d = 1.6; t = t_(d); f = 85 + 25 * np.sin(np.pi * t / d) + 8 * lp(rng.standard_normal(len(t)), 800) * 40
ph = 2 * np.pi * np.cumsum(f) / SR
growl = sum(np.sin(h * ph) / h for h in range(1, 14))
noise = lp(rng.standard_normal(len(t)), 6) - lp(rng.standard_normal(len(t)), 60)
env = np.clip(t / 0.18, 0, 1) * np.exp(-np.clip(t - 0.6, 0, None) * 2.2)
x = (growl * 0.8 + noise * 1.6) * env * (1 + 0.3 * np.sin(2 * np.pi * 23 * t))
save("roar", fade(np.tanh(x * 1.8), 0.005, 0.25), 0.85)

# sting: low boom with a dissonant cluster above
d = 1.8; t = t_(d)
x = np.sin(2 * np.pi * (55 - 15 * t / d) * t) * np.exp(-t * 2.5) * 1.2
x += sum(0.25 * np.sin(2 * np.pi * f * t) for f in (233, 247, 349)) * np.exp(-t * 2) * np.clip(t / 0.05, 0, 1)
save("sting", fade(x, 0.002, 0.3), 0.8)

# whoosh2: fire burst, noise swelling with a crackle
d = 1.0; t = t_(d); n = rng.standard_normal(len(t))
x = (lp(n, 4) - lp(n, 40)) * np.sin(np.pi * t / d) ** 0.7 + (rng.random(len(t)) > 0.997) * rng.standard_normal(len(t)) * 3
save("fire", fade(x, 0.02, 0.2), 0.7)
print(sorted(os.listdir(out)))
