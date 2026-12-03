#!/usr/bin/env python3
"""Comment Quest sound kit 3 (dragon fight + wizard), synthesised with numpy.
  python3 cyoa/tools/sfx3.py remotion/public/cyoa/sfx
slash: sword swish · hit: sword striking scales · hurt: hero 'oof' · thud: heavy body hitting the floor
fanfare: short victory jingle · levelup: rising chime · magic: shimmering sparkle swell · thunder: crack + rumble
wblip1-5: the wizard's babble (low, wobbly old voice)"""
import os, sys, wave
import numpy as np

SR = 48000
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
t_ = lambda d: np.arange(int(SR * d)) / SR
rng = np.random.default_rng(23)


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


def voiced(f0, d, weights, vib=0.0, glide=0.0, vibhz=5.5):
    t = t_(d); f = f0 * (1 + glide * t / d) * (1 + vib * np.sin(2 * np.pi * vibhz * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(w * np.sin(h * ph) for h, w in enumerate(weights, 1))


def env(n, a, r):
    e = np.ones(n); na, nr = int(SR * a), int(SR * r)
    e[:na] = np.linspace(0, 1, na) ** 0.7; e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def note(f, d, decay=4, harm=(1, 0.5, 0.25, 0.12)):
    t = t_(d)
    return sum(a * np.sin(2 * np.pi * f * h * t) for h, a in enumerate(harm, 1)) * np.exp(-t * decay) * np.clip(t / 0.005, 0, 1)


# slash: band-passed noise sweeping up then down, fast
d = 0.28; t = t_(d); n = rng.standard_normal(len(t))
k = (2 + 10 * np.sin(np.pi * t / d)).astype(int)
x = np.array([0.0] * len(t))
for kk in (2, 4, 8):
    x += (lp(n, kk) - lp(n, kk * 6)) * np.exp(-((t / d - 0.45) ** 2) / 0.03) / kk
save("slash", fade(x, 0.005, 0.05), 0.6)

# hit: metal-on-scale impact: noisy crack + low body thump + short ring
d = 0.5; t = t_(d)
x = lp(rng.standard_normal(len(t)), 3) * np.exp(-t * 60) * 1.4
x += np.sin(2 * np.pi * (120 - 60 * t) * t) * np.exp(-t * 14) * 1.2
x += sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * 18) for f, a in [(870, 0.35), (1430, 0.25), (2210, 0.15)])
save("hit", fade(np.tanh(x * 1.5), 0.001, 0.1), 0.8)

# hurt: a short falling 'oof' in the hero's voice range
d = 0.32; x = voiced(300, d, [1, 0.8, 0.55, 0.3, 0.15], glide=-0.45)
save("hurt", x * env(len(x), 0.005, 0.12), 0.65)

# thud: heavy body on stone: low boom + rubble
d = 1.4; t = t_(d)
x = np.sin(2 * np.pi * (60 - 25 * t / d) * t) * np.exp(-t * 3.5) * 1.5
x += lp(rng.standard_normal(len(t)), 30) * np.exp(-t * 5) * 2
x += (rng.random(len(t)) > 0.9985) * rng.standard_normal(len(t)) * np.exp(-t * 3) * 2
save("thud", fade(np.tanh(x), 0.002, 0.3), 0.85)

# fanfare: G-C-E-G ... C (brassy, quick)
seq = [(392, 0.11), (523, 0.11), (659, 0.11), (784, 0.22), (659, 0.11), (1047, 0.6)]
parts = [note(f, dd + 0.08, decay=3, harm=(1, 0.7, 0.5, 0.35, 0.2, 0.1))[: int(SR * dd)] if i < len(seq) - 1 else
         note(f, dd, decay=2.5, harm=(1, 0.7, 0.5, 0.35, 0.2, 0.1)) for i, (f, dd) in enumerate(seq)]
x = np.concatenate(parts)
x[-int(SR * 0.6):] += 0.6 * note(784, 0.6, 2.5, (1, 0.6, 0.3))[: int(SR * 0.6)] + 0.5 * note(659, 0.6, 2.5, (1, 0.6, 0.3))[: int(SR * 0.6)]
save("fanfare", fade(x, 0.002, 0.15), 0.7)

# levelup: fast rising arpeggio of bell tones
x = np.zeros(int(SR * 0.9))
for i, f in enumerate([523, 659, 784, 1047, 1319]):
    s = int(SR * i * 0.07); nn = note(f, 0.9 - i * 0.07, 6, (1, 0.3, 0.1))
    x[s:s + len(nn)] += nn
save("levelup", fade(x, 0.002, 0.2), 0.6)

# magic: shimmering swell of random high bell partials
d = 1.6; t = t_(d); x = np.zeros(len(t))
for i in range(40):
    s = int(rng.random() * SR * (d - 0.5)); f = 1500 + rng.random() * 3000
    nn = note(f, 0.5, 9, (1, 0.2)); x[s:s + len(nn)] += nn * (0.4 + rng.random() * 0.6)
x *= np.sin(np.pi * t / d) ** 0.8
x += lp(rng.standard_normal(len(t)), 2) * 0.05 * np.sin(np.pi * t / d)
save("magic", fade(x, 0.02, 0.2), 0.5)

# thunder: sharp crack then a long rolling rumble
d = 2.2; t = t_(d); n = rng.standard_normal(len(t))
x = n * np.exp(-t * 30) * 1.2
x += lp(n, 120) * 25 * np.exp(-t * 1.6) * (1 + 0.5 * np.sin(2 * np.pi * 3 * t))
save("thunder", fade(np.tanh(x * 1.2), 0.001, 0.4), 0.8)

# wizard babble: low, wobbly, slightly longer syllables
VOWEL = [1, 0.9, 0.6, 0.4, 0.25, 0.15, 0.08]
for i, f0 in enumerate([118, 126, 134, 142, 150], 1):
    d = 0.11; x = voiced(f0, d, VOWEL, vib=0.05, vibhz=9, glide=-0.08)
    save(f"wblip{i}", x * env(len(x), 0.008, 0.04), 0.6)
print(sorted(os.listdir(out)))
