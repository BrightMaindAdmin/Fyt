"""Whyre logo concepts. Text is converted to SVG paths (no font dependency)."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import os, sys

OUT = sys.argv[1]
ANTON = TTFont('/home/user/Fyt/remotion/public/fonts/Anton-Regular.woff2')
GS = ANTON.getGlyphSet(); CMAP = ANTON.getBestCmap(); UPM = 2048; CAP = 1760

TEAL, DARK, BONE, AMBER, SAND = '#0B3A40', '#072A2F', '#E8F3EE', '#FFB020', '#D8C7A0'

def glyphs(text, x, base, cap_h, track=0.0):
    """Return list of (char, path_d, (x0,y0,x1,y1)) with cap height = cap_h px, baseline at base."""
    s = cap_h / CAP
    out = []
    for ch in text:
        g = CMAP[ord(ch)]
        pen = SVGPathPen(GS)
        GS[g].draw(TransformPen(pen, (s, 0, 0, -s, x, base)))
        bp = BoundsPen(GS); GS[g].draw(bp); b = bp.bounds
        out.append((ch, pen.getCommands(), (x + b[0]*s, base - b[3]*s, x + b[2]*s, base - b[1]*s)))
        x += GS[g].width * s + track * cap_h
    return out, x

def width(text, cap_h, track=0.0):
    return glyphs(text, 0, 0, cap_h, track)[1] - track * cap_h

def svg(w, h, body, bg=TEAL):
    bgr = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{bgr}{body}</svg>'

def save(name, s):
    open(os.path.join(OUT, name), 'w').write(s)

# ---------- A: "Amber Y" wordmark. Y in amber, its stem becomes a wire that runs under RE to a node.
def concept_a(W=1600, H=600, bg=TEAL, fg=BONE):
    cap = 300; track = 0.04
    tw = width('WHYRE', cap, track)
    x0 = (W - tw) / 2 - 20; base = H/2 + cap/2 - 30
    gl, _ = glyphs('WHYRE', x0, base, cap, track)
    body = ''
    for ch, d, b in gl:
        body += f'<path d="{d}" fill="{AMBER if ch=="Y" else fg}"/>'
    yb = gl[2][2]; ex = gl[4][2][2]
    stem_cx = (yb[0] + yb[2]) / 2  # Anton Y stem is centred
    sw = 14; wy = base + 48
    body += (f'<path d="M{stem_cx:.1f} {base-2:.1f} V{wy:.1f} H{ex+30:.1f}" fill="none" stroke="{AMBER}" '
             f'stroke-width="{sw}" stroke-linejoin="round"/>'
             f'<circle cx="{ex+30:.1f}" cy="{wy:.1f}" r="20" fill="{bg or TEAL}" stroke="{AMBER}" stroke-width="{sw}"/>')
    return svg(W, H, body, bg)

def avatar_a(S=800):
    # Amber Y on teal, stem continues as wire to a node.
    cap = 380; gl, _ = glyphs('Y', 0, 0, cap); ch, d, b = gl[0]
    gw = b[2]-b[0]; x = (S - gw)/2 - b[0]; base = S/2 + cap/2 - 50
    gl, _ = glyphs('Y', x, base, cap); d = gl[0][1]; b = gl[0][2]
    cx = (b[0]+b[2])/2; sw = 24; wy = base + 70
    body = (f'<path d="{d}" fill="{AMBER}"/>'
            f'<path d="M{cx:.1f} {base-2:.1f} V{wy:.1f} H{cx+150:.1f}" fill="none" stroke="{AMBER}" stroke-width="{sw}" stroke-linejoin="round"/>'
            f'<circle cx="{cx+150+12:.1f}" cy="{wy:.1f}" r="26" fill="{TEAL}" stroke="{AMBER}" stroke-width="{sw}"/>')
    return svg(S, S, body)

# ---------- B: Scan band wordmark. A vertical band over "HY": inside it letters are x-ray outlines with the wire through.
def concept_b(W=1600, H=600, bg=TEAL):
    cap = 300; track = 0.04
    tw = width('WHYRE', cap, track)
    x0 = (W - tw)/2; base = H/2 + cap/2
    gl, _ = glyphs('WHYRE', x0, base, cap, track)
    allp = ''.join(f'<path d="{d}"/>' for _, d, _ in gl)
    yb = gl[2][2]
    bx0, bx1 = yb[0] - 26, yb[2] + 26
    by0, by1 = base - cap - 60, base + 60
    wy = base - cap*0.30
    body = (f'<defs><clipPath id="band"><rect x="{bx0}" y="{by0}" width="{bx1-bx0}" height="{by1-by0}"/></clipPath>'
            f'<mask id="out"><rect width="{W}" height="{H}" fill="#fff"/><rect x="{bx0}" y="{by0}" width="{bx1-bx0}" height="{by1-by0}" fill="#000"/></mask></defs>'
            f'<g fill="{BONE}" mask="url(#out)">{allp}</g>'
            f'<rect x="{bx0}" y="{by0}" width="{bx1-bx0}" height="{by1-by0}" fill="{DARK}"/>'
            f'<g clip-path="url(#band)"><g fill="none" stroke="{BONE}" stroke-opacity="0.85" stroke-width="5">{allp}</g>'
            f'<path d="M{bx0} {wy} H{bx1}" stroke="{AMBER}" stroke-width="12"/></g>'
            f'<path d="M{bx0} {by0} V{by1} M{bx1} {by0} V{by1}" stroke="{AMBER}" stroke-width="6"/>')
    return svg(W, H, body, bg)

def avatar_b(S=800):
    cap = 420; gl, _ = glyphs('Y', 0, 0, cap); b = gl[0][2]
    x = (S - (b[2]-b[0]))/2 - b[0]; base = S/2 + cap/2
    gl, _ = glyphs('Y', x, base, cap); d = gl[0][1]
    by0, by1 = base - cap*0.52, base - cap*0.12
    wy = (by0+by1)/2
    body = (f'<defs><clipPath id="bandAv"><rect x="0" y="{by0}" width="{S}" height="{by1-by0}"/></clipPath>'
            f'<mask id="outAv"><rect width="{S}" height="{S}" fill="#fff"/><rect x="0" y="{by0}" width="{S}" height="{by1-by0}" fill="#000"/></mask></defs>'
            f'<path d="{d}" fill="{BONE}" mask="url(#outAv)"/>'
            f'<rect x="0" y="{by0}" width="{S}" height="{by1-by0}" fill="{DARK}"/>'
            f'<g clip-path="url(#bandAv)"><path d="{d}" fill="none" stroke="{BONE}" stroke-width="10"/>'
            f'<path d="M0 {wy} H{S}" stroke="{AMBER}" stroke-width="26"/></g>'
            f'<path d="M0 {by0} H{S} M0 {by1} H{S}" stroke="{AMBER}" stroke-width="10"/>')
    return svg(S, S, body)

# ---------- C: Circuit-trace Y monogram (a wire that forks) + wordmark.
def trace_y(cx, cy, k, sw, bg):
    """Y made of traces: two arms meet at a junction, stem down. k = scale (arm half-width)."""
    jx, jy = cx, cy + 0.25*k
    tl = (cx - k, jy - 1.45*k); tr = (cx + k, jy - 1.45*k); bt = (cx, jy + 0.95*k)
    d = (f'M{tl[0]:.1f} {tl[1]:.1f} V{jy-k:.1f} L{jx:.1f} {jy:.1f} '
         f'M{tr[0]:.1f} {tr[1]:.1f} V{jy-k:.1f} L{jx:.1f} {jy:.1f} '
         f'M{jx:.1f} {jy:.1f} V{bt[1]:.1f}')
    r = sw*1.05
    pads = ''.join(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{r:.1f}" fill="{bg}" stroke="{AMBER}" stroke-width="{sw*0.8:.1f}"/>' for p in (tl, tr, bt))
    joint = f'<circle cx="{jx:.1f}" cy="{jy:.1f}" r="{sw*0.95:.1f}" fill="{AMBER}"/>'
    return (f'<path d="{d}" fill="none" stroke="{AMBER}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"/>' + joint + pads)

def avatar_c(S=800):
    return svg(S, S, trace_y(S/2, S/2, 190, 46, TEAL))

def concept_c(W=1600, H=600, bg=TEAL, fg=BONE):
    cap = 260; track = 0.05
    mark = 220
    tw = width('WHYRE', cap, track)
    total = mark + 70 + tw
    x0 = (W - total)/2
    body = trace_y(x0 + mark/2, H/2, mark*0.42, 26, bg or TEAL)
    base = H/2 + cap/2
    gl, _ = glyphs('WHYRE', x0 + mark + 70, base, cap, track)
    body += ''.join(f'<path d="{d}" fill="{fg}"/>' for _, d, _ in gl)
    return svg(W, H, body, bg)

os.makedirs(OUT, exist_ok=True)
for n, fn in [('a_word', concept_a), ('b_word', concept_b), ('c_word', concept_c),
              ('a_avatar', avatar_a), ('b_avatar', avatar_b), ('c_avatar', avatar_c)]:
    save(n + '.svg', fn())
print('ok')

# ---------- E: D with the Y drawn as the circuit trace (user pick, 29 Nov 2026).
def trace_glyph(x, base, cap, w, sw, r, color=AMBER, bg=TEAL):
    """Circuit-trace Y filling a letter box [x, x+w] x [base-cap, base]. Returns (svg, stem_cx)."""
    cx = x + w/2
    py = base - cap + r + sw/2            # pad top touches cap height
    px = w/2 - r - sw/2                   # pad centre offset from cx
    jy = py + px + cap*0.08               # short vertical drop, then 45deg into the junction
    d = (f'M{cx-px:.1f} {py:.1f} V{jy-px:.1f} L{cx:.1f} {jy:.1f} '
         f'M{cx+px:.1f} {py:.1f} V{jy-px:.1f} L{cx:.1f} {jy:.1f} M{cx:.1f} {jy:.1f} V{base:.1f}')
    s = (f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linejoin="round"/>'
         f'<circle cx="{cx:.1f}" cy="{jy:.1f}" r="{sw*0.9:.1f}" fill="{color}"/>'
         + ''.join(f'<circle cx="{cx+sx*px:.1f}" cy="{py:.1f}" r="{r:.1f}" fill="{bg}" stroke="{color}" stroke-width="{sw*0.8:.1f}"/>' for sx in (-1, 1)))
    return s, cx

def concept_e(W=1600, H=600, bg=TEAL, fg=BONE, wire=AMBER, yw=250, sw=34, r=30):
    cap = 300; track = 0.04; wsw = 16
    gap = track*cap
    w1 = width('WH', cap, track) + gap; w2 = width('RE', cap, track)
    tw = w1 + yw + gap + w2
    x0 = (W - tw)/2 - 20; base = H/2 + cap/2 - 30
    gl, x = glyphs('WH', x0, base, cap, track)
    body = ''.join(f'<path d="{d}" fill="{fg}"/>' for _, d, _ in gl)
    ys, cx = trace_glyph(x, base, cap, yw, sw, r, wire, bg or TEAL)
    gl2, _ = glyphs('RE', x + yw + gap, base, cap, track)
    body += ''.join(f'<path d="{d}" fill="{fg}"/>' for _, d, _ in gl2)
    ex = gl2[-1][2][2]; wy = base + 48
    body += (f'<path d="M{cx:.1f} {base-sw/2:.1f} V{base:.1f}" stroke="{wire}" stroke-width="{sw}"/>'
             f'<path d="M{cx:.1f} {base-1:.1f} V{wy:.1f} H{ex+30:.1f}" fill="none" stroke="{wire}" stroke-width="{wsw}" stroke-linejoin="round"/>'
             f'<circle cx="{ex+30:.1f}" cy="{wy:.1f}" r="21" fill="{bg or TEAL}" stroke="{wire}" stroke-width="{wsw}"/>')
    return svg(W, H, ys + body, bg)

save('e_word.svg', concept_e())
save('e_word_light.svg', concept_e(bg='#E8F3EE', fg='#0B3A40', wire='#E09400'))

def avatar_e(S=800, bg=TEAL, color=AMBER):
    # Same geometry as the wordmark Y, scaled up; stem ends in a pad.
    cap = 470; sw = 62; r = 50; yw = 400
    base = S/2 + cap/2 - 20
    ys, cx = trace_glyph(S/2 - yw/2, base, cap, yw, sw, r, color, bg)
    ys += f'<circle cx="{cx:.1f}" cy="{base:.1f}" r="{r:.1f}" fill="{bg}" stroke="{color}" stroke-width="{sw*0.8:.1f}"/>'
    return svg(S, S, ys, bg)
save('e_avatar.svg', avatar_e())
