#!/usr/bin/env python3
"""Comment Quest sound kit 5 (episode 5: troll, doors, chest, rewind), synthesised with numpy.
  python3 cyoa/tools/sfx5.py remotion/public/cyoa/sfx
rewind: tape rewind chirp-warble · unlock: key turn click + heavy clunk · clink: glass bottle clink
heavyswing: low whoosh of a club · smash: big club impact (boom + crunch) · ignite: fire sword whoomp + crackle
(troll roar: the dragon roar pitched down with ffmpeg, see the bottom)"""
import os, sys, wave, subprocess
import numpy as np

SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
t_ = lambda d: np.arange(int(SR * d)) / SR
rng = np.random.default_rng(55)

def save(name, x, gain=0.75):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def place(buf, x, at):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n]

def lp(x, k):  # one-pole low-pass, k in (0,1]
    y = np.zeros_like(x); a = 0.0
    kk = np.broadcast_to(np.asarray(k, dtype=float), x.shape)
    for i in range(len(x)): a += kk[i] * (x[i] - a); y[i] = a
    return y

def tone(f, d, decay=6.0, harm=(1, 0.3, 0.1)):
    t = t_(d); return sum(a * np.sin(2 * np.pi * f * (k + 1) * t) for k, a in enumerate(harm)) * np.exp(-decay * t)

# rewind: fast rising-falling warble with tape hiss
t = t_(0.6); f = 900 + 700 * np.sin(2 * np.pi * 9 * t) + 1200 * t
b = 0.6 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * rng.standard_normal(len(t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t))
save("rewind", b * np.minimum(1, t * 20) * np.minimum(1, (0.6 - t) * 10), 0.6)

# unlock: two small clicks then a heavy metallic clunk
b = np.zeros(int(SR * 0.7))
for at in (0.0, 0.12):
    c = t_(0.03); place(b, (rng.standard_normal(len(c)) * 0.6 + np.sin(2 * np.pi * 3200 * c)) * np.exp(-120 * c), at)
place(b, tone(420, 0.45, 9, (1, 0.7, 0.5, 0.3)) + lp(rng.standard_normal(int(SR * 0.45)), 0.08) * np.exp(-14 * t_(0.45)), 0.26)
save("unlock", b)

# clink: glass bottle
b = tone(2900, 0.5, 8, (1, 0.5, 0.35, 0.2)); place(b, 0.6 * tone(4100, 0.4, 11), 0.005)
save("clink", b, 0.6)

# heavyswing: low filtered whoosh
t = t_(0.45); n = lp(rng.standard_normal(len(t)), 0.05)
save("heavyswing", n * np.sin(np.pi * t / 0.45) ** 2, 0.7)

# smash: boom + crunch
b = np.zeros(int(SR * 1.0)); t = t_(0.8)
place(b, np.sin(2 * np.pi * (60 + 50 * np.exp(-8 * t)) * t) * np.exp(-5 * t) * 1.4, 0)
c = t_(0.35); place(b, lp(rng.standard_normal(len(c)), 0.3) * np.exp(-12 * c), 0)
for k in range(10): d = t_(0.03); place(b, rng.standard_normal(len(d)) * np.exp(-100 * d) * 0.5, 0.02 + rng.random() * 0.25)
save("smash", b, 0.85)

# ignite: whoomp + crackle
b = np.zeros(int(SR * 1.2)); t = t_(0.6)
place(b, lp(rng.standard_normal(len(t)), 0.04 + 0.2 * t) * np.sin(np.pi * np.minimum(1, t / 0.6)) * 2.5, 0)
for k in range(30): d = t_(0.02); place(b, rng.standard_normal(len(d)) * np.exp(-150 * d) * (0.2 + 0.3 * rng.random()), 0.2 + rng.random() * 0.9)
save("ignite", b, 0.7)
print("ok")
