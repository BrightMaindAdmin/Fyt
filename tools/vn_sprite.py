#!/usr/bin/env python3
"""Turn green-screen character art into VN engine sprites.

  python3 tools/vn_sprite.py <name> <mouth_x> <mouth_y> [--rx 80 --ry 62]

Reads art/vn/src/<name>_{closed,half,open}.jpg (closed = base; half/open = edits of it).
Only the mouth area of each edit is pasted onto the base (feathered ellipse), so the rest of the
face never shimmers when mouth frames swap. Then the green is keyed to alpha with edge despill.
Writes remotion/public/vn/art/<name>_{closed,half,open}.png.
"""
import argparse, os
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = "art/vn/src", "remotion/public/vn/art"


def ellipse_mask(shape, cx, cy, rx, ry, feather):
    h, w = shape
    y, x = np.mgrid[0:h, 0:w]
    d = np.sqrt(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2)  # 1.0 at the edge
    inner = 1 - feather / min(rx, ry)
    return np.clip((1 - d) / (1 - inner), 0, 1)


def key(rgb):
    f = rgb.astype(float)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    gdom = g - np.maximum(r, b)
    alpha = np.clip(1 - (gdom - 35) / (120 - 35), 0, 1)
    # despill only in a band around the keyed edge (keeps teal eyes / green-ish details inside)
    hard = Image.fromarray((alpha < 0.98).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7))
    band = np.asarray(hard) > 0
    g2 = np.where(band, np.minimum(g, np.maximum(r, b) * 1.02), g)
    out = np.dstack([r, g2, b, alpha * 255]).clip(0, 255).astype(np.uint8)
    # soften the matte by a hair to kill JPEG stair-steps
    a = Image.fromarray(out[..., 3]).filter(ImageFilter.GaussianBlur(0.7))
    out[..., 3] = np.minimum(out[..., 3], np.asarray(a))
    return Image.fromarray(out, "RGBA")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("name"); ap.add_argument("mx", type=float); ap.add_argument("my", type=float)
    ap.add_argument("--rx", type=float, default=80); ap.add_argument("--ry", type=float, default=62)
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    base = np.asarray(Image.open(f"{SRC}/{a.name}_closed.jpg").convert("RGB")).astype(float)
    for v in ["closed", "half", "open"]:
        img = base
        if v != "closed":
            ed = np.asarray(Image.open(f"{SRC}/{a.name}_{v}.jpg").convert("RGB")).astype(float)
            m = ellipse_mask(base.shape[:2], a.mx, a.my, a.rx, a.ry, feather=22)[..., None]
            img = base * (1 - m) + ed * m
        key(img.clip(0, 255).astype(np.uint8)).save(f"{OUT}/{a.name}_{v}.png", optimize=True)
        print(f"{OUT}/{a.name}_{v}.png")
