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
export const BlackBox: React.FC<{x: number; y: number; a: number; H: number; open?: number; glow?: number; t?: number; tangleP?: number; seed?: number; mark?: string; id?: string}> = ({
  x, y, a, H, open = 0, glow = 0, t = 0, tangleP = 1, seed = 7, mark = 'AI', id = 'bb',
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
        <text y={22} textAnchor="middle" fontFamily={ANTON} fontSize={62} fill={glow > 0.5 ? C.gold : C.cream} letterSpacing={4}>{mark}</text>
      </g>
      {half > 0.5 ? (
        <>
          <clipPath id={`${id}-band`}><rect x={x - a - 60} y={yc - half} width={2 * a + 120} height={2 * half} /></clipPath>
          <clipPath id={`${id}-sil`}><path d={sil} /></clipPath>
          <g clipPath={`url(#${id}-band)`}>
            <g clipPath={`url(#${id}-sil)`}>
              <rect x={x - a} y={y - b} width={2 * a} height={2 * b + H} fill={CUT.scan} />
              <Tangle x={x - a * 0.9} y={y - b * 0.8} w={a * 1.8} h={H + b * 1.6} n={80} seed={seed} p={tangleP} t={t} />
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
