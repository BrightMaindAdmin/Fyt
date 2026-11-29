"""Whyre brand kit: final logo, avatar and YouTube banner.

All text is converted to SVG paths, so the SVGs need no fonts installed.
Run:  python3 brand/build.py   (writes SVGs to brand/, PNGs via brand/render.js)
"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(ROOT, '..', 'remotion', 'public', 'fonts')

TEAL, DARK, BONE, AMBER, SAND = '#0B3A40', '#072A2F', '#E8F3EE', '#FFB020', '#D8C7A0'
AMBER_ON_LIGHT = '#E09400'   # amber reads too pale on bone; use this on light backgrounds
TRACE = '#114A51'            # faint background circuit traces on teal


class Face:
    def __init__(self, path, wght=None):
        f = TTFont(path)
        if wght is not None:
            f = instantiateVariableFont(f, {'wght': wght})
        self.gs, self.cmap = f.getGlyphSet(), f.getBestCmap()
        self.cap = f['OS/2'].sCapHeight

    def glyphs(self, text, x, base, cap_h, track=0.0):
        """[(char, path_d, bbox)], x_end. Scaled so capital height = cap_h px."""
        s = cap_h / self.cap
        out = []
        for ch in text:
            g = self.cmap[ord(ch)]
            pen = SVGPathPen(self.gs)
            self.gs[g].draw(TransformPen(pen, (s, 0, 0, -s, x, base)))
            bp = BoundsPen(self.gs); self.gs[g].draw(bp); b = bp.bounds or (0, 0, 0, 0)
            out.append((ch, pen.getCommands(), (x + b[0]*s, base - b[3]*s, x + b[2]*s, base - b[1]*s)))
            x += self.gs[g].width * s + track * cap_h
        return out, x

    def width(self, text, cap_h, track=0.0):
        return self.glyphs(text, 0, 0, cap_h, track)[1] - track * cap_h


ANTON = Face(os.path.join(FONTS, 'Anton-Regular.woff2'))
PLEX = Face(os.path.join(FONTS, 'IBMPlexSans-var-latin.woff2'), wght=500)


def svg(w, h, body, bg=TEAL):
    bgr = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'{bgr}{body}</svg>')


def trace_y(x, base, cap, w, sw, r, color, hole):
    """Circuit-trace Y in the letter box [x, x+w] x [base-cap, base]. Returns (svg, stem_cx)."""
    cx = x + w/2
    py = base - cap + r + sw/2           # pad tops touch cap height
    px = w/2 - r - sw/2                  # pad centre offset from the stem
    jy = py + px + max(cap*0.08, r*1.1)   # junction: short drop (clears the pad hole), then 45 degrees in
    d = (f'M{cx-px:.2f} {py+r:.2f} V{jy-px:.2f} L{cx:.2f} {jy:.2f} '
         f'M{cx+px:.2f} {py+r:.2f} V{jy-px:.2f} L{cx:.2f} {jy:.2f} M{cx:.2f} {jy:.2f} V{base:.2f}')
    s = (f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{sw:.2f}" stroke-linejoin="round"/>'
         f'<circle cx="{cx:.2f}" cy="{jy:.2f}" r="{sw*0.9:.2f}" fill="{color}"/>'
         + ''.join(f'<circle cx="{cx+k*px:.2f}" cy="{py:.2f}" r="{r:.2f}" fill="{hole}" stroke="{color}" '
                   f'stroke-width="{sw*0.8:.2f}"/>' for k in (-1, 1)))
    return s, cx


def wordmark(cx, base, cap, fg=BONE, wire=AMBER, hole=TEAL):
    """WH + circuit Y + RE, wire from the Y stem to a ring under the E.
    Proportions are fixed relative to cap height (tuned at cap=300). Returns (svg, bbox)."""
    k = cap / 300
    track, yw, sw, r, wsw, wdrop, nr = 0.04, 250*k, 34*k, 30*k, 16*k, 48*k, 21*k
    gap = track * cap
    w1 = ANTON.width('WH', cap, track) + gap
    w2 = ANTON.width('RE', cap, track)
    x0 = cx - (w1 + yw + gap + w2)/2
    gl, x = ANTON.glyphs('WH', x0, base, cap, track)
    body = ''.join(f'<path d="{d}" fill="{fg}"/>' for _, d, _ in gl)
    ys, scx = trace_y(x, base, cap, yw, sw, r, wire, hole)
    gl2, _ = ANTON.glyphs('RE', x + yw + gap, base, cap, track)
    body += ''.join(f'<path d="{d}" fill="{fg}"/>' for _, d, _ in gl2)
    ex = gl2[-1][2][2]; wy = base + wdrop; nx = ex + 30*k
    body += (f'<path d="M{scx:.2f} {base-1:.2f} V{wy:.2f} H{nx-nr:.2f}" fill="none" stroke="{wire}" '
             f'stroke-width="{wsw:.2f}" stroke-linejoin="round"/>'
             f'<circle cx="{nx:.2f}" cy="{wy:.2f}" r="{nr:.2f}" fill="{hole}" stroke="{wire}" stroke-width="{wsw:.2f}"/>')
    bbox = (gl[0][2][0], base - cap, nx + nr + wsw/2, wy + nr + wsw/2)
    return ys + body, bbox


def logo(bg=TEAL, fg=BONE, wire=AMBER, W=1600, H=600):
    cap = 300
    body, b = wordmark(W/2, 0, cap, fg, wire, bg or 'none')
    # centre the full mark (letters + wire) vertically
    dy = H/2 - (b[1] + b[3])/2
    return svg(W, H, f'<g transform="translate(0 {dy:.2f})">{body}</g>', bg)


def avatar(S=800, bg=TEAL, color=AMBER):
    cap, sw, r, yw = 470, 62, 50, 400
    base = S/2 + cap/2 - 20
    ys, cx = trace_y(S/2 - yw/2, base - r, cap - r, yw, sw, r, color, bg)
    ys += f'<circle cx="{cx:.2f}" cy="{base:.2f}" r="{r:.2f}" fill="{bg}" stroke="{color}" stroke-width="{sw*0.8:.2f}"/>'
    return svg(S, S, ys, bg)


def bg_traces(W, H, safe):
    """Faint PCB-style traces filling the area outside the text safe zone (seen on TV/desktop)."""
    sx0, sy0, sx1, sy1 = safe
    sw, r = 6, 9
    lines = []
    # (start, list of moves) in px; 45-degree bends, ending in a pad
    paths = [
        [(0, 260), (420, 260), (520, 360), (760, 360)],
        [(0, 1180), (300, 1180), (420, 1060), (700, 1060)],
        [(180, 0), (180, 90), (260, 170), (560, 170)],
        [(W, 300), (W-380, 300), (W-480, 400), (W-720, 400)],
        [(W, 1120), (W-260, 1120), (W-380, 1000), (W-640, 1000)],
        [(W, 1260), (W-180, 1260), (W-260, 1340), (W-560, 1340)],
        [(900, 0), (900, 180), (1000, 280), (1560, 280)],
        [(1700, H), (1700, H-200), (1600, H-300), (1050, H-300)],
    ]
    for pts in paths:
        d = 'M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in pts)
        ex, ey = pts[-1]
        lines.append(f'<path d="{d}" fill="none" stroke="{TRACE}" stroke-width="{sw}" stroke-linejoin="round"/>'
                     f'<circle cx="{ex}" cy="{ey}" r="{r}" fill="{TEAL}" stroke="{TRACE}" stroke-width="{sw}"/>')
    return ''.join(lines)


def banner(W=2560, H=1440, tagline='Complexity, simplified'):
    # YouTube: 2560x1440 image; text-and-logo safe area is the centre 1546x423.
    safe = ((W-1546)/2, (H-423)/2, (W+1546)/2, (H+423)/2)
    cap, tcap, gap = 185, 46, 60
    mark, b = wordmark(0, 0, cap)
    mark_h = b[3] - b[1]
    total = mark_h + gap + tcap
    top = H/2 - total/2
    mark_dy = top - b[1]
    tw = PLEX.width(tagline, tcap, 0.02)
    tg, _ = PLEX.glyphs(tagline, W/2 - tw/2, top + mark_h + gap + tcap, tcap, 0.02)
    tag = ''.join(f'<path d="{d}" fill="{BONE}" fill-opacity="0.85"/>' for _, d, _ in tg)
    body = (bg_traces(W, H, safe)
            + f'<g transform="translate({W/2:.2f} {mark_dy:.2f})">{mark}</g>' + tag)
    return svg(W, H, body)


def banner_safe_preview(W=2560, H=1440):
    """Banner with the device crop zones outlined, for checking only."""
    s = banner(W, H)
    zones = [((W-1546)/2, (H-423)/2, 1546, 423, '#ff3b3b'),   # all devices (text safe)
             ((W-2560)/2, (H-423)/2, 2560, 423, '#3bb0ff')]   # desktop max
    over = ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{c}" stroke-width="4" stroke-dasharray="20 12"/>'
                   for x, y, w, h, c in zones)
    return s.replace('</svg>', over + '</svg>')


if __name__ == '__main__':
    out = {
        'whyre-logo-dark.svg': logo(),
        'whyre-logo-light.svg': logo(bg=BONE, fg=TEAL, wire=AMBER_ON_LIGHT),
        'whyre-logo-transparent-dark-text.svg': logo(bg=None, fg=TEAL, wire=AMBER_ON_LIGHT),
        'whyre-logo-transparent-light-text.svg': logo(bg=None, fg=BONE, wire=AMBER),
        'whyre-avatar.svg': avatar(),
        'whyre-banner.svg': banner(),
        'banner-safe-check.svg': banner_safe_preview(),
    }
    for name, s in out.items():
        open(os.path.join(ROOT, name), 'w').write(s)
    print('wrote', ', '.join(out))
