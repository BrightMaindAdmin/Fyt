#!/usr/bin/env python3
"""Turn green-screen character art into layered VN engine sprites.

  python3 tools/vn_sprite.py [name ...]        (default: every character in art/vn/cast.json)

Inputs, art/vn/src/<name>_<variant>.jpg, all edits of the same base image:
  closed            base (mouth closed, default expression)
  half, open        mouth frames for lip-sync
  blink             eyes closed
  <expr>            other expressions (e.g. determined, shocked)

Only the changed region of each edit is kept (feathered ellipses from art/vn/cast.json), so the rest of
the face never shimmers when layers swap. Outputs in remotion/public/vn/art/, all 896x1200 RGBA:
  <name>_base.png            keyed base
  <name>_m_half/_m_open.png  mouth overlays
  <name>_blink.png           eye overlay
  <name>_x_<expr>.png        expression overlays
The engine stacks base → expression → blink → mouth.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT, CAST = "art/vn/src", "remotion/public/vn/art", "art/vn/cast.json"


def ellipse(shape, cx, cy, rx, ry, feather=20):
    h, w = shape
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)
    inner = max(0.0, 1 - feather / min(rx, ry))
    return np.clip((1 - d) / (1 - inner), 0, 1)


def mask(shape, regions):
    m = np.zeros(shape)
    for r in regions:
        m = np.maximum(m, ellipse(shape, *r))
    return m


def key_alpha(f):
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    return np.clip(1 - (g - np.maximum(r, b) - 35) / (120 - 35), 0, 1)


def keyed(f):
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    alpha = key_alpha(f)
    # despill only in a band around the keyed edge (keeps teal eyes etc. intact)
    band = np.asarray(Image.fromarray((alpha < 0.98).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7))) > 0
    g2 = np.where(band, np.minimum(g, np.maximum(r, b) * 1.02), g)
    out = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    soft = np.asarray(Image.fromarray(out[..., 3]).filter(ImageFilter.GaussianBlur(0.7)))
    out[..., 3] = np.minimum(out[..., 3], soft)
    return Image.fromarray(out, "RGBA")


def overlay(f, m):
    a = (m * key_alpha(f) * 255).clip(0, 255)
    return Image.fromarray(np.dstack([f, a]).clip(0, 255).astype(np.uint8), "RGBA")


def load(name, v):
    return np.asarray(Image.open(f"{SRC}/{name}_{v}.jpg").convert("RGB")).astype(float)


def build(name, cfg):
    os.makedirs(OUT, exist_ok=True)
    base = load(name, "closed")
    sh = base.shape[:2]
    outs = {f"{name}_base.png": keyed(base)}
    for v in ["half", "open"]:
        outs[f"{name}_m_{v}.png"] = overlay(load(name, v), mask(sh, [cfg["mouth"]]))
    if "blink" in cfg:
        outs[f"{name}_blink.png"] = overlay(load(name, "blink"), mask(sh, cfg["blink"]))
    for expr, regions in cfg.get("expr", {}).items():
        outs[f"{name}_x_{expr}.png"] = overlay(load(name, expr), mask(sh, regions))
    for fn, im in outs.items():
        im.save(f"{OUT}/{fn}", optimize=True)
        print(f"{OUT}/{fn}")


if __name__ == "__main__":
    cast = json.load(open(CAST))
    for n in sys.argv[1:] or [k for k in cast if not k.startswith("_")]:
        build(n, cast[n])
