#!/usr/bin/env python3
"""Comment Quest sound kit 4 (episode 4: gifts, castle skeletons, game over), synthesised with numpy.
  python3 cyoa/tools/sfx4.py remotion/public/cyoa/sfx
heal: soft rising shimmer · shield: bubble forming (hum + ding) · shieldhit: glassy ping · crack: glass crack
teleport: rising whoosh with sparkle · rattle: dry bones clattering · collapse: bones falling in a heap
keydrop: metal key clink + chime · denied: two-note 'nope' buzz · zap: evil electric crackle · gameover: falling jingle"""
import os, sys, wave
import numpy as np

SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
t_ = lambda d: np.arange(int(SR * d)) / SR
rng = np.random.default_rng(44)


def save(name, x, gain=0.75):
    x = x / (np.max(np.abs(x)) + 1e-9) * gain
    with wave.open(os.path.join(out, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def env(n, a, r):
    e = np.ones(n); na, nr = int(SR * a), int(SR * r)
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e


def tone(f, d, decay=6.0, harm=(1, 0.3, 0.1)):
    t = t_(d); return sum(a * np.sin(2 * np.pi * f * (k + 1) * t) for k, a in enumerate(harm)) * np.exp(-decay * t)


def click(d=0.03, f=2500):
    t = t_(d); return (rng.standard_normal(len(t)) * 0.5 + np.sin(2 * np.pi * f * t)) * np.exp(-90 * t)


def place(buf, x, at):
    i = int(at * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n]


# heal: rising arpeggio shimmer
b = np.zeros(int(SR * 1.0))
for k, f in enumerate([523, 659, 784, 1047, 1319]): place(b, tone(f, 0.5, 7), k * 0.09)
t = t_(1.0); b += 0.15 * rng.standard_normal(len(t)) * np.exp(-3 * t) * np.sin(2 * np.pi * 3000 * t)
save("heal", b * env(len(b), 0.01, 0.2))

# shield: low swelling hum then a bright ding
t = t_(0.9); hum = np.sin(2 * np.pi * (180 + 220 * t) * t) * np.minimum(1, t * 3) * np.exp(-2 * t)
b = 0.6 * hum; place(b, tone(1568, 0.6, 5, (1, 0.5, 0.2)), 0.35); place(b, tone(2093, 0.5, 6), 0.42)
save("shield", b * env(len(b), 0.02, 0.15))

# shieldhit: glassy ping
b = tone(1760, 0.5, 9, (1, 0.6, 0.4, 0.2)); place(b, 0.5 * tone(2637, 0.4, 12), 0); place(b, click(0.02, 4000), 0)
save("shieldhit", b)

# crack: noise bursts like cracking glass
b = np.zeros(int(SR * 0.6))
for k in range(9): place(b, click(0.04, 3000 + rng.integers(0, 3000)) * (1 - k / 10), k * 0.035 + rng.random() * 0.02)
place(b, tone(1200, 0.4, 10), 0)
save("crack", b)

# teleport: rising whoosh with sparkles
t = t_(1.0); n = rng.standard_normal(len(t))
sweep = np.zeros_like(n); a = 0.0
for i in range(len(n)):
    k = 0.02 + 0.4 * (i / len(n)); a += k * (n[i] - a); sweep[i] = a
b = sweep * np.sin(np.pi * t) ** 2 * 3
for k in range(8): place(b, 0.3 * tone(1500 + 200 * k, 0.2, 20), 0.35 + k * 0.07)
save("teleport", b * env(len(b), 0.02, 0.1))

# rattle: dry wooden clicks in a cluster
b = np.zeros(int(SR * 0.8))
for k in range(26): place(b, click(0.025, 900 + rng.integers(0, 900)) * (0.5 + rng.random() * 0.5), rng.random() * 0.7)
save("rattle", b)

# collapse: bones tumbling (clicks thinning out) + a soft thump
b = np.zeros(int(SR * 1.0))
for k in range(34): place(b, click(0.03, 700 + rng.integers(0, 1200)), (rng.random() ** 1.8) * 0.8)
t = t_(0.3); place(b, np.sin(2 * np.pi * 70 * t) * np.exp(-14 * t) * 1.2, 0.05)
save("collapse", b)

# keydrop: clink, clink, then a magic chime
b = np.zeros(int(SR * 1.2))
place(b, tone(2400, 0.2, 25, (1, 0.6, 0.3)), 0); place(b, 0.6 * tone(2600, 0.2, 30, (1, 0.6, 0.3)), 0.16)
for k, f in enumerate([1047, 1319, 1568, 2093]): place(b, 0.5 * tone(f, 0.6, 5), 0.32 + k * 0.08)
save("keydrop", b)

# denied: two low buzzy notes
b = np.zeros(int(SR * 0.6))
for k, f in enumerate([330, 247]):
    t = t_(0.22); place(b, np.sign(np.sin(2 * np.pi * f * t)) * 0.5 * env(len(t), 0.005, 0.05), k * 0.24)
save("denied", b, 0.6)

# zap: electric crackle with a falling tone
t = t_(1.0); crack = rng.standard_normal(len(t)) * (rng.random(len(t)) > 0.7) * np.exp(-2.5 * t)
fall = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-2 * t)) / SR) * np.exp(-3 * t)
save("zap", crack + 0.7 * fall)

# gameover: descending minor jingle
b = np.zeros(int(SR * 2.0))
for k, (f, d) in enumerate([(392, 0.25), (370, 0.25), (349, 0.25), (330, 0.9)]):
    place(b, tone(f, d + 0.3, 3, (1, 0.5, 0.25, 0.12)), k * 0.28)
save("gameover", b * env(len(b), 0.01, 0.3))
print("ok")
