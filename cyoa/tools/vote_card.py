#!/usr/bin/env python3
"""Turn a comment screenshot into a vote card for the episode intro: blur the second half of the name
(and optionally the avatar), trim, and save a PNG for remotion/public/cyoa/votes/.
  python3 cyoa/tools/vote_card.py <screenshot> <out.png> --name x0,y0,x1,y1 [--avatar x0,y0,x1,y1] [--crop x0,y0,x1,y1]
Boxes are in screenshot pixels. The name box should hug the name text; its right half is blurred."""
import argparse
from PIL import Image, ImageDraw, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--name', required=True); ap.add_argument('--avatar'); ap.add_argument('--crop')
a = ap.parse_args()
box = lambda s: tuple(int(v) for v in s.split(','))
im = Image.open(a.src).convert('RGB')

def blur(b, r, round_=False):
    reg = im.crop(b)
    for _ in range(3): reg = reg.filter(ImageFilter.GaussianBlur(r))
    mask = None
    if round_:  # avatars are circles: blur only inside the circle so the edge stays round
        mask = Image.new('L', reg.size, 0); ImageDraw.Draw(mask).ellipse((0, 0, reg.size[0] - 1, reg.size[1] - 1), fill=255)
    im.paste(reg, b, mask)

x0, y0, x1, y1 = box(a.name)
blur(((x0 + x1) // 2, y0, x1, y1), 9)
if a.avatar: blur(box(a.avatar), 10, round_=True)
if a.crop: im = im.crop(box(a.crop))
im.save(a.out)
print(a.out, im.size)
