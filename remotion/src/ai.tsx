// Shared kit for the AI run (ep02+): the black box, the tangle inside it, chat bubbles, a seeded PRNG.
// All drawing is a pure function of props (frame-driven by the caller). Style tokens: DESIGN.md.
import React from 'react';
import {CUT} from './brand';
import {ANTON} from './fonts';
import {C, FONT} from './Parts';

export const ISO = Math.tan(Math.PI / 6); // iso top-face half-height / half-width

// ---------- deterministic randomness
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ---------- the Tangle: a dense knot of wires inside a rectangle; mostly grey, some bone, a few amber.
// p = drawn-on fraction, t = frame (wriggle), lit = 0..1 extra amber glow on the amber strands
type Strand = {pts: [number, number][]; kind: 0 | 1 | 2; ph: number; w: number};
const strandCache = new Map<string, Strand[]>();
const strands = (n: number, seed: number): Strand[] => {
  const key = `${n}:${seed}`;
  if (!strandCache.has(key)) {
    const r = rng(seed);
    const out: Strand[] = [];
    for (let i = 0; i < n; i++) {
      const pts: [number, number][] = Array.from({length: 4}, () => [r(), r()] as [number, number]);
      const u = r();
      out.push({pts, kind: u < 0.12 ? 2 : u < 0.35 ? 1 : 0, ph: r() * Math.PI * 2, w: 0.6 + r() * 0.8});
    }
    strandCache.set(key, out);
  }
  return strandCache.get(key)!;
};
export const Tangle: React.FC<{x: number; y: number; w: number; h: number; n?: number; seed?: number; p?: number; t?: number; lit?: number; wiggle?: number; stroke?: number}> = ({
  x, y, w, h, n = 70, seed = 7, p = 1, t = 0, lit = 0, wiggle = 8, stroke = 3,
}) => {
  const S = strands(n, seed);
  const order: (0 | 1 | 2)[] = [0, 1, 2]; // grey under, amber on top
  return (
    <g fill="none" strokeLinecap="round">
      {order.map((kind) => S.map((s, i) => {
        if (s.kind !== kind) return null;
        const P = s.pts.map(([u, v], k) => [
          x + u * w + Math.sin(t / 17 + s.ph + k * 1.7) * wiggle,
          y + v * h + Math.cos(t / 21 + s.ph * 1.3 + k) * wiggle,
        ]);
        const d = `M ${P[0][0]} ${P[0][1]} C ${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]} ${P[3][0]} ${P[3][1]}`;
        const col = kind === 2 ? C.gold : kind === 1 ? C.cream : CUT.lo;
        const op = kind === 2 ? 0.95 : kind === 1 ? 0.55 : 0.75;
        const sw = stroke * s.w * (kind === 2 ? 1.2 : 1);
        return (
          <g key={`${kind}-${i}`}>
            {kind === 2 && lit > 0.01 ? <path d={d} pathLength={1} stroke={C.gold} strokeWidth={sw * 4} opacity={0.3 * lit} strokeDasharray={`${p} 1`} style={{filter: 'blur(5px)'}} /> : null}
            <path d={d} pathLength={1} stroke={col} strokeWidth={sw} opacity={op} strokeDasharray={`${p} 1`} />
          </g>
        );
      }))}
    </g>
  );
};

// ---------- the Black Box: iso cube (top-face centre at x, y; half-width a; height H), "AI" on the lid.
// open = 0..1: the scan band opens from the cube's middle and shows the tangle inside. glow = amber edge glow.
// interior: optional custom contents drawn inside the opened box instead of the default tangle (box-space coordinates)
export const BlackBox: React.FC<{x: number; y: number; a: number; H: number; open?: number; glow?: number; t?: number; tangleP?: number; seed?: number; mark?: string; markSize?: number; id?: string; interior?: React.ReactNode}> = ({
  x, y, a, H, open = 0, glow = 0, t = 0, tangleP = 1, seed = 7, mark = 'AI', markSize = 62, id = 'bb', interior,
}) => {
  const b = a * ISO;
  const top = `M ${x} ${y - b} L ${x + a} ${y} L ${x} ${y + b} L ${x - a} ${y} Z`;
  const left = `M ${x - a} ${y} L ${x} ${y + b} L ${x} ${y + b + H} L ${x - a} ${y + H} Z`;
  const right = `M ${x} ${y + b} L ${x + a} ${y} L ${x + a} ${y + H} L ${x} ${y + b + H} Z`;
  const sil = `M ${x - a} ${y} L ${x} ${y - b} L ${x + a} ${y} L ${x + a} ${y + H} L ${x} ${y + b + H} L ${x - a} ${y + H} Z`;
  const yc = y + H / 2, half = (b + H / 2 + 12) * open;
  const k = (a / 0.866) / 100;
  const edge = {fill: 'none', stroke: C.cream, strokeWidth: 4, strokeLinejoin: 'round' as const};
  return (
    <g>
      <ellipse cx={x} cy={y + b + H + 14} rx={a * 1.1} ry={b * 0.8} fill="#000" opacity={0.45} style={{filter: 'blur(18px)'}} />
      {glow > 0.01 ? <path d={sil} fill={C.gold} opacity={0.18 * glow} style={{filter: 'blur(40px)'}} /> : null}
      <path d={left} fill="#082f34" />
      <path d={right} fill="#0a383e" />
      <path d={top} fill="#0f4a52" />
      <path d={sil} {...edge} />
      <path d={`M ${x - a} ${y} L ${x} ${y + b} L ${x + a} ${y} M ${x} ${y + b} V ${y + b + H}`} {...edge} strokeWidth={3} opacity={0.75} />
      {glow > 0.01 ? <path d={sil} fill="none" stroke={C.gold} strokeWidth={5} opacity={glow} strokeLinejoin="round" /> : null}
      <g transform={`matrix(${0.866 * k} ${0.5 * k} ${-0.866 * k} ${0.5 * k} ${x} ${y})`}>
        <text y={markSize * 0.35} textAnchor="middle" fontFamily={ANTON} fontSize={markSize} fill={glow > 0.5 ? C.gold : C.cream} letterSpacing={4}>{mark}</text>
      </g>
      {half > 0.5 ? (
        <>
          <clipPath id={`${id}-band`}><rect x={x - a - 60} y={yc - half} width={2 * a + 120} height={2 * half} /></clipPath>
          <clipPath id={`${id}-sil`}><path d={sil} /></clipPath>
          <g clipPath={`url(#${id}-band)`}>
            <g clipPath={`url(#${id}-sil)`}>
              <rect x={x - a} y={y - b} width={2 * a} height={2 * b + H} fill={CUT.scan} />
              {interior ?? <Tangle x={x - a * 0.9} y={y - b * 0.8} w={a * 1.8} h={H + b * 1.6} n={80} seed={seed} p={tangleP} t={t} />}
            </g>
            <path d={sil} {...edge} strokeWidth={3} />
          </g>
          {/* band edges only while opening; once fully open the box outline carries it */}
          {open < 0.999 ? [yc - half, yc + half].map((yy, i) => <line key={i} x1={x - a - 60} x2={x + a + 60} y1={yy} y2={yy} stroke={C.gold} strokeWidth={4} opacity={Math.min(1, (1 - open) * 4)} />) : null}
        </>
      ) : null}
    </g>
  );
};

// ---------- chat bubble: plain rounded bubble with typed text (never a real product UI). Centred at (x, y).
export const ChatBubble: React.FC<{x: number; y: number; w: number; text: string; shown?: number; s?: number; tail?: 'left' | 'right'; size?: number; dark?: boolean}> = ({
  x, y, w, text, shown = 1, s = 1, tail = 'left', size = 46, dark,
}) => {
  if (s <= 0.01) return null;
  const n = Math.ceil(text.length * Math.max(0, Math.min(1, shown)));
  const perLine = Math.max(8, Math.floor((w - 80) / (size * 0.52)));
  const words = text.slice(0, n).split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const wd of words) {
    if ((cur + ' ' + wd).trim().length > perLine && cur) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim();
  }
  lines.push(cur);
  const fullLines = Math.max(1, Math.ceil(text.length / perLine));
  const h = 60 + fullLines * size * 1.25;
  const fill = dark ? CUT.scan : C.cream, ink = dark ? C.cream : CUT.scan;
  const tx = tail === 'left' ? -w / 2 + 70 : w / 2 - 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2 + 8} y={-h / 2 + 14} width={w} height={h} rx={36} fill="#000" opacity={0.35} style={{filter: 'blur(12px)'}} />
      <path d={`M ${tx - 24} ${h / 2 - 4} L ${tx + (tail === 'left' ? -30 : 30)} ${h / 2 + 40} L ${tx + 22} ${h / 2 - 4} Z`} fill={fill} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={36} fill={fill} stroke={dark ? C.cream : C.goldL} strokeWidth={3} />
      {lines.map((l, i) => (
        <text key={i} x={-w / 2 + 40} y={-h / 2 + 30 + size + i * size * 1.25} fill={ink} fontFamily={FONT} fontWeight={600} fontSize={size}>{l}</text>
      ))}
    </g>
  );
};

// ---------- CodePanel: a flat file window with numbered lines that type on. Centred at (x, y).
// typed = characters shown so far across all lines (in order); ticks = number of lines with an amber gutter tick;
// strike = 0..1 strike-through across every line; footer = optional small note under the panel.
export const CodePanel: React.FC<{x: number; y: number; w: number; h: number; file: string; lines: string[]; typed: number; ticks?: number; strike?: number;
  cursor?: boolean; t?: number; footer?: string; footerP?: number; o?: number}> = ({x, y, w, h, file, lines, typed, ticks = 0, strike = 0, cursor = true, t = 0, footer, footerP = 0, o = 1}) => {
  const L0 = x - w / 2, T0 = y - h / 2, LH = 62, head = 70;
  let left = typed;
  const shown = lines.map((l) => { const k = Math.max(0, Math.min(l.length, left)); left -= l.length; return l.slice(0, k); });
  const curLine = Math.min(lines.length - 1, shown.findIndex((s, i) => s.length < lines[i].length) === -1 ? lines.length - 1 : shown.findIndex((s, i) => s.length < lines[i].length));
  const blink = Math.floor(t / 15) % 2 === 0;
  return (
    <g opacity={o}>
      <rect x={L0 + 10} y={T0 + 16} width={w} height={h} rx={26} fill="#000" opacity={0.4} style={{filter: 'blur(14px)'}} />
      <rect x={L0} y={T0} width={w} height={h} rx={26} fill={CUT.scan} stroke={C.cream} strokeWidth={4} />
      <path d={`M ${L0} ${T0 + head} H ${L0 + w}`} stroke={CUT.lo} strokeWidth={3} />
      {[0, 1, 2].map((i) => <circle key={i} cx={L0 + 40 + i * 30} cy={T0 + head / 2} r={9} fill={i === 0 ? C.gold : CUT.lo} />)}
      <text x={L0 + 140} y={T0 + head / 2 + 11} fill={CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={3}>{file}</text>
      {lines.map((l, i) => {
        const yy = T0 + head + 60 + i * LH;
        return (
          <g key={i}>
            <text x={L0 + 50} y={yy} textAnchor="end" fill={CUT.lo} fontFamily={FONT} fontWeight={600} fontSize={30}>{i + 1}</text>
            <text x={L0 + 80} y={yy} fill={C.cream} fontFamily={FONT} fontWeight={600} fontSize={36} style={{whiteSpace: 'pre'}}>{shown[i]}</text>
            {i < ticks ? <path d={`M ${L0 + w - 70} ${yy - 12} l 12 12 l 24 -26`} fill="none" stroke={C.gold} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /> : null}
            {strike > 0 && shown[i].length ? <line x1={L0 + 74} x2={L0 + 74 + (w - 170) * Math.min(1, Math.max(0, strike * lines.length - i))} y1={yy - 12} y2={yy - 12} stroke={C.gold} strokeWidth={6} strokeLinecap="round" /> : null}
          </g>
        );
      })}
      {cursor && blink ? (() => {
        const i = Math.max(0, curLine);
        const yy = T0 + head + 60 + i * LH;
        return <rect x={L0 + 82 + shown[i].length * 19.5} y={yy - 34} width={18} height={42} fill={C.gold} />;
      })() : null}
      {footer && footerP > 0.01 ? (
        <text x={x} y={T0 + h + 70} textAnchor="middle" fill={C.gold} opacity={footerP} fontFamily={FONT} fontWeight={700} fontSize={40} letterSpacing={4}>{footer}</text>
      ) : null}
    </g>
  );
};

// ---------- Grow: branching wires bursting from a seed (radial tree), drawn on by p (0..1, depth by depth)
type Seg = {x0: number; y0: number; x1: number; y1: number; d: number};
const growCache = new Map<string, Seg[]>();
const growSegs = (seed: number, roots: number, depth: number, len: number): Seg[] => {
  const key = `${seed}:${roots}:${depth}:${len}`;
  if (!growCache.has(key)) {
    const r = rng(seed);
    const out: Seg[] = [];
    const gen = (x: number, y: number, ang: number, l: number, d: number) => {
      const x1 = x + Math.cos(ang) * l, y1 = y + Math.sin(ang) * l;
      out.push({x0: x, y0: y, x1, y1, d});
      if (d < depth - 1) {
        const k = r() < 0.35 ? 3 : 2;
        for (let i = 0; i < k; i++) gen(x1, y1, ang + (i - (k - 1) / 2) * (0.5 + r() * 0.4) + (r() - 0.5) * 0.3, l * (0.68 + r() * 0.12), d + 1);
      }
    };
    for (let i = 0; i < roots; i++) gen(0, 0, (i / roots) * Math.PI * 2 - Math.PI / 2 + (r() - 0.5) * 0.4, len, 0);
    growCache.set(key, out);
  }
  return growCache.get(key)!;
};
// end points of the outermost branches (for handing the tree over to another shape)
export const growTips = (seed = 3, roots = 6, depth = 6, len = 120): [number, number][] =>
  growSegs(seed, roots, depth, len).filter((g) => g.d === depth - 1).map((g) => [g.x1, g.y1] as [number, number]);
export const Grow: React.FC<{x: number; y: number; p: number; seed?: number; roots?: number; depth?: number; len?: number; dim?: number; nodes?: boolean}> = ({
  x, y, p, seed = 3, roots = 6, depth = 6, len = 120, dim = 0, nodes = true,
}) => {
  const S = growSegs(seed, roots, depth, len);
  const reach = p * depth;
  return (
    <g transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round">
      {S.map((s, i) => {
        const k = Math.max(0, Math.min(1, reach - s.d));
        if (k <= 0) return null;
        const xe = s.x0 + (s.x1 - s.x0) * k, ye = s.y0 + (s.y1 - s.y0) * k;
        const w = Math.max(1.5, 7 - s.d * 1.1);
        return (
          <g key={i}>
            <line x1={s.x0} y1={s.y0} x2={xe} y2={ye} stroke={dim > 0.5 ? CUT.lo : C.gold} strokeWidth={w} opacity={1 - 0.5 * dim} />
            {nodes && k >= 1 ? <circle cx={s.x1} cy={s.y1} r={w * 0.9} fill={dim > 0.5 ? CUT.lo : C.goldL} /> : null}
          </g>
        );
      })}
      <circle r={16} fill={C.goldL} style={{filter: `drop-shadow(0 0 16px ${C.gold})`}} />
    </g>
  );
};

// ---------- NumberGrid: the model's numbers. World-space grid centred at (cx, cy), cols x rows cells of pw x ph.
// scrambleUntil: frame before which digits shuffle every 2 frames; ripples: [{t0, x, y}] waves (speed px/frame) that nudge
// every number by ±0.01 and flash it amber as they pass; q = 0..1 "?" tags on every cell; focus = [i, j] cell drawn large-lit.
// zoom = camera scale (screen px per world px): below 0.45 cells draw as dots.
export type Ripple = {t0: number; x: number; y: number};
export const gridVal = (i: number, j: number) => {
  const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return ((h - Math.floor(h)) * 3 - 1.5);
};
export const NumberGrid: React.FC<{cx: number; cy: number; cols: number; rows: number; pw?: number; ph?: number; g: number; zoom: number; scrambleUntil?: number;
  ripples?: Ripple[]; speed?: number; q?: number; focus?: [number, number] | null; fade?: number}> = ({
  cx, cy, cols, rows, pw = 120, ph = 64, g, zoom, scrambleUntil = -1, ripples = [], speed = 26, q = 0, focus = null, fade = 0,
}) => {
  const x0 = cx - ((cols - 1) * pw) / 2, y0 = cy - ((rows - 1) * ph) / 2;
  const dots = zoom < 0.45;
  const cells: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = x0 + i * pw, y = y0 + j * ph;
    let v = gridVal(i, j), flash = 0;
    if (g < scrambleUntil) { const h = Math.sin(i * 12.9898 + j * 78.233 + Math.floor(g / 2) * 4.1) * 43758.5453; v = (h - Math.floor(h)) * 3 - 1.5; }
    for (const r of ripples) {
      const d = Math.hypot(x - r.x, y - r.y), front = (g - r.t0) * speed;
      if (front >= d) { v += (gridVal(j + 7, i + 3) > 0 ? 0.01 : -0.01); const k = (front - d) / 120; if (k < 1) flash = Math.max(flash, 1 - k); }
    }
    const isF = focus && focus[0] === i && focus[1] === j;
    const col = isF ? C.gold : flash > 0.05 ? C.gold : C.cream;
    const op = (isF ? 1 : 0.55 + 0.45 * flash) * (1 - fade);
    if (dots) cells.push(<circle key={`${i}-${j}`} cx={x} cy={y} r={6 + 6 * flash} fill={col} opacity={op} />);
    else cells.push(
      <g key={`${i}-${j}`} opacity={op}>
        <text x={x} y={y + 12} textAnchor="middle" fill={col} fontFamily={FONT} fontWeight={600} fontSize={34} style={{fontVariantNumeric: 'tabular-nums'}}>{v.toFixed(2)}</text>
        {q > 0.01 ? <text x={x + 50} y={y - 4} fill={C.gold} opacity={q} fontFamily={ANTON} fontSize={44}>?</text> : null}
      </g>,
    );
  }
  return <g>{cells}</g>;
};

// ---------- Knob: a strength dial, 270° sweep, value 0..1. Centred at (x, y), radius r.
export const Knob: React.FC<{x: number; y: number; r?: number; value: number; label?: string; s?: number}> = ({x, y, r = 90, value, label = 'STRENGTH', s = 1}) => {
  if (s <= 0.01) return null;
  const a0 = 135, sweep = 270; // degrees, SVG (0 = right, clockwise)
  const pt = (v: number, rr: number): [number, number] => { const a = ((a0 + sweep * v) * Math.PI) / 180; return [Math.cos(a) * rr, Math.sin(a) * rr]; };
  const arc = (v0: number, v1: number, rr: number) => {
    const [x0, y0] = pt(v0, rr), [x1, y1] = pt(v1, rr);
    return `M ${x0} ${y0} A ${rr} ${rr} 0 ${sweep * (v1 - v0) > 180 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const v = Math.max(0, Math.min(1, value));
  const tip = pt(v, r * 0.62);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r + 40} fill={CUT.scan} opacity={0.9} stroke={C.cream} strokeWidth={4} />
      <path d={arc(0, 1, r + 14)} fill="none" stroke={CUT.lo} strokeWidth={10} strokeLinecap="round" />
      {v > 0.005 ? <path d={arc(0, v, r + 14)} fill="none" stroke={C.gold} strokeWidth={10} strokeLinecap="round" style={{filter: `drop-shadow(0 0 10px ${C.gold})`}} /> : null}
      <circle r={r * 0.78} fill="#0f4a52" stroke={C.cream} strokeWidth={4} />
      <line x1={0} y1={0} x2={tip[0]} y2={tip[1]} stroke={v > 0.6 ? C.gold : C.cream} strokeWidth={10} strokeLinecap="round" />
      <circle r={12} fill={v > 0.6 ? C.gold : C.cream} />
      <text y={r + 90} textAnchor="middle" fill={v > 0.6 ? C.gold : C.cream} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={6}>{label}</text>
      {v > 0.95 ? <text y={-r - 58} textAnchor="middle" fill={C.gold} fontFamily={ANTON} fontSize={40} letterSpacing={4}>MAX</text> : null}
    </g>
  );
};
