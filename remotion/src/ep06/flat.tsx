// Ep06 2D (SVG) parts: rooftop silhouette, telescope field with satellite streaks.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {rnd} from './kit3d';

// flat ink rooftops along the bottom of a night-sky shot, with a thin bone rim
export const Rooftop: React.FC<{t: number}> = ({t}) => {
  const y0 = 1330 + 6 * Math.sin(t / 50);
  const d = `M0 1920 L0 ${y0 + 40} L90 ${y0 + 40} L90 ${y0 - 20} L120 ${y0 - 20} L120 ${y0 + 10} L250 ${y0 - 80} L380 ${y0 + 10} L380 ${y0 + 60}
    L470 ${y0 + 60} L470 ${y0 - 10} L640 ${y0 - 120} L700 ${y0 - 80} L700 ${y0 - 140} L740 ${y0 - 140} L740 ${y0 - 55} L810 ${y0 - 10}
    L810 ${y0 + 30} L930 ${y0 + 30} L930 ${y0 - 40} L1000 ${y0 - 70} L1080 ${y0 - 40} L1080 1920 Z`;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <path d={d} fill="#021012" stroke={CUT.lo} strokeWidth={3} strokeLinejoin="round" />
        {/* aerial */}
        <g stroke={CUT.lo} strokeWidth={4} strokeLinecap="round">
          <line x1={250} y1={y0 - 80} x2={250} y2={y0 - 190} />
          <line x1={205} y1={y0 - 165} x2={295} y2={y0 - 165} />
          <line x1={215} y1={y0 - 140} x2={285} y2={y0 - 140} />
        </g>
        {/* two warm windows */}
        <rect x={150} y={y0 + 90} width={46} height={60} fill="#1D3438" />
        <rect x={560} y={y0 + 20} width={46} height={60} fill="#3A3020" />
      </svg>
    </AbsoluteFill>
  );
};

// telescope eyepiece: stars, then satellite streaks. mode "millions": streaks pile up until the field is white;
// mode "today": a handful drawn slowly. t = local frame in that phase.
const CX = 540, CY = 790, R = 400;
const streak = (i: number) => {
  const a = rnd(i, 201) * Math.PI;
  const off = (rnd(i, 202) - 0.5) * 1.7 * R;
  const dx = Math.cos(a), dy = Math.sin(a);
  const px = CX - dy * off, py = CY + dx * off;
  const half = Math.sqrt(Math.max(0, R * R - off * off));
  return {x1: px - dx * half, y1: py - dy * half, x2: px + dx * half, y2: py + dy * half};
};
export const Scope: React.FC<{mode: 'millions' | 'today'; t: number; births: number[]; label: string; zoom?: number}> = ({mode, t, births, label, zoom = 1}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, ${CUT.teal} 0%, ${CUT.page} 60%, #021012 100%)`}}>
    <svg width={1080} height={1920}>
      <defs>
        <clipPath id="eye"><circle cx={CX} cy={CY} r={R} /></clipPath>
      </defs>
      <g transform={`translate(${CX} ${CY}) scale(${zoom}) translate(${-CX} ${-CY})`}>
        <circle cx={CX} cy={CY} r={R + 26} fill="#021012" stroke={CUT.lo} strokeWidth={6} />
        <circle cx={CX} cy={CY} r={R} fill="#03161A" />
        <g clipPath="url(#eye)">
          {[...Array(170)].map((_, i) => (
            <circle key={i} cx={CX - R + 2 * R * rnd(i, 211)} cy={CY - R + 2 * R * rnd(i, 212)} r={1.2 + 2.6 * rnd(i, 213) ** 3} fill={CUT.bone} opacity={0.5 + 0.5 * rnd(i, 214)} />
          ))}
          {/* a faint galaxy smudge, the thing being photographed */}
          <ellipse cx={CX + 60} cy={CY - 30} rx={90} ry={34} fill={CUT.mid} opacity={0.18} transform={`rotate(-24 ${CX + 60} ${CY - 30})`} />
          <ellipse cx={CX + 60} cy={CY - 30} rx={36} ry={14} fill={CUT.bone} opacity={0.28} transform={`rotate(-24 ${CX + 60} ${CY - 30})`} />
          {births.map((b, i) => {
            const age = t - b;
            if (age < 0) return null;
            const k = Math.min(1, age / (mode === 'today' ? 16 : 6));
            const s = streak(mode === 'today' ? i * 7 + 3 : i);
            return (
              <line key={i} x1={s.x1} y1={s.y1} x2={s.x1 + (s.x2 - s.x1) * k} y2={s.y1 + (s.y2 - s.y1) * k}
                stroke="#FFF1D2" strokeWidth={mode === 'today' ? 5 : 3.5} strokeLinecap="round" opacity={mode === 'today' ? 0.95 : 0.75} />
            );
          })}
        </g>
        {/* crosshair ticks */}
        <g stroke={CUT.mid} strokeWidth={4} opacity={0.6}>
          <line x1={CX - R - 40} y1={CY} x2={CX - R + 10} y2={CY} /><line x1={CX + R - 10} y1={CY} x2={CX + R + 40} y2={CY} />
          <line x1={CX} y1={CY - R - 40} x2={CX} y2={CY - R + 10} /><line x1={CX} y1={CY + R - 10} x2={CX} y2={CY + R + 40} />
        </g>
      </g>
      <text x={540} y={1340} textAnchor="middle" fontFamily={ANTON} fontSize={84} letterSpacing={4} fill={mode === 'millions' ? CUT.amber : CUT.bone}
        style={{paintOrder: 'stroke'}} stroke={CUT.scan} strokeWidth={10}>{label}</text>
    </svg>
  </AbsoluteFill>
);

// ---------- 2D robot icon (front view of the 3D robot): bone body, teal panels, amber eye (eye 0 = off)
const INK2 = '#04191C';
export const RobotIcon: React.FC<{x: number; y: number; s?: number; rot?: number; eye?: number; o?: number; col?: string; missing?: boolean}> = ({
  x, y, s = 1, rot = 0, eye = 1, o = 1, col = CUT.bone, missing = false,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-92} y={-10} width={58} height={22} rx={3} fill="#3A9AA6" stroke={INK2} strokeWidth={5} />
    <rect x={34} y={-10} width={58} height={22} rx={3} fill="#3A9AA6" stroke={INK2} strokeWidth={5} />
    <rect x={-36} y={-32} width={72} height={62} rx={16} fill={col} stroke={INK2} strokeWidth={6} />
    {missing ? null : <rect x={-14} y={-46} width={28} height={16} rx={4} fill={CUT.sand} stroke={INK2} strokeWidth={5} />}
    <circle cx={0} cy={-2} r={11} fill={eye > 0.5 ? CUT.amber : '#1D3438'} stroke={INK2} strokeWidth={4} />
  </g>
);

// ---------- balance: the whole asteroid belt (a rock pile) against the Moon
const rockPoly = (i: number, cx: number, cy: number, r: number) => {
  const n = 6 + Math.floor(rnd(i, 301) * 3);
  return [...Array(n)].map((_, k) => {
    const a = (k / n) * Math.PI * 2 + rnd(i, 302);
    const rr = r * (0.7 + 0.35 * rnd(i * 13 + k, 303));
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr * 0.8).toFixed(1)}`;
  }).join(' ');
};
const PILE_N = 42;
const pileSpot = (i: number): [number, number, number] => {
  // stacked roughly in a mound: lower rows wider
  const row = i < 14 ? 0 : i < 25 ? 1 : i < 33 ? 2 : i < 39 ? 3 : 4;
  const inRow = [14, 11, 8, 6, 3][row], start = [0, 14, 25, 33, 39][row];
  const k = i - start;
  const w = 300 - row * 52;
  return [-w / 2 + (w * (k + 0.5)) / inRow + (rnd(i, 311) - 0.5) * 10, -18 - row * 30 - 5 * rnd(i, 312), 18 + 8 * rnd(i, 313)];
};
export const Balance: React.FC<{tilt: number; pile: number; moonO?: number; robots?: {x: number; y: number; s: number; eye: number}[]; children?: React.ReactNode}> = ({
  tilt, pile, moonO = 1, robots = [], children,
}) => {
  const P = [540, 640], L = 330, HANG = 230;
  const th = (tilt * Math.PI) / 180;
  const le = [P[0] - L * Math.cos(th), P[1] - L * Math.sin(th)], re = [P[0] + L * Math.cos(th), P[1] + L * Math.sin(th)];
  const lp = [le[0], le[1] + HANG], rp = [re[0], re[1] + HANG];
  const pan = (c: number[]) => (
    <g>
      <line x1={c[0]} y1={c[1] - HANG} x2={c[0] - 140} y2={c[1]} stroke={CUT.mid} strokeWidth={4} />
      <line x1={c[0]} y1={c[1] - HANG} x2={c[0] + 140} y2={c[1]} stroke={CUT.mid} strokeWidth={4} />
      <path d={`M ${c[0] - 170} ${c[1]} Q ${c[0]} ${c[1] + 80} ${c[0] + 170} ${c[1]} Z`} fill={CUT.teal} stroke={CUT.bone} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
  return (
    <svg width={1080} height={1920}>
      {/* stand */}
      <path d={`M ${P[0]} ${P[1]} L ${P[0] - 90} 1280 L ${P[0] + 90} 1280 Z`} fill={CUT.teal} stroke={CUT.bone} strokeWidth={6} strokeLinejoin="round" />
      <rect x={P[0] - 200} y={1280} width={400} height={26} rx={8} fill={CUT.teal} stroke={CUT.bone} strokeWidth={6} />
      {/* beam */}
      <line x1={le[0]} y1={le[1]} x2={re[0]} y2={re[1]} stroke={CUT.bone} strokeWidth={14} strokeLinecap="round" />
      <circle cx={P[0]} cy={P[1]} r={16} fill={CUT.amber} stroke={INK2} strokeWidth={5} />
      {pan(lp)}{pan(rp)}
      {/* the belt: a pile of rocks */}
      {[...Array(PILE_N)].map((_, i) => {
        if (i >= pile) return null;
        const [dx, dy, r] = pileSpot(i);
        return <polygon key={i} points={rockPoly(i, lp[0] + dx, lp[1] + dy, r)} fill={i % 3 ? CUT.sand : '#B9A887'} stroke={INK2} strokeWidth={4} strokeLinejoin="round" />;
      })}
      {robots.map((r, i) => <RobotIcon key={i} x={lp[0] + r.x} y={lp[1] + r.y} s={r.s} eye={r.eye} />)}
      {/* the Moon */}
      <g opacity={moonO}>
        <circle cx={rp[0]} cy={rp[1] - 150} r={150} fill="#C9C7BE" stroke={INK2} strokeWidth={7} />
        {[[-40, -40, 26], [38, 10, 18], [-10, 45, 30], [52, -58, 14], [-62, 24, 12]].map(([x, y, r], k) => (
          <circle key={k} cx={rp[0] + x * 1.17} cy={rp[1] - 150 + y * 1.17} r={r * 1.17} fill="#9B988F" />
        ))}
      </g>
      {children}
    </svg>
  );
};
export const panOf = (tilt: number, side: 'l' | 'r') => {
  const th = (tilt * Math.PI) / 180, s = side === 'l' ? -1 : 1;
  return [540 + s * 330 * Math.cos(th), 640 + s * 330 * Math.sin(th) + 230];
};

// ---------- evolution tree (shots 11-13): generations of robot icons; one mutant branch (amber, no safety part)
export const TREE_ROWS = [520, 720, 920, 1120, 1320];
export const treeX = (gen: number, k: number) => 540 + (k - ((2 ** gen) - 1) / 2) * (gen === 0 ? 0 : 920 / 2 ** gen);
export const GhostIcon: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke={CUT.bone} strokeWidth={5} strokeDasharray="12 9">
    <rect x={-92} y={-10} width={58} height={22} rx={3} />
    <rect x={34} y={-10} width={58} height={22} rx={3} />
    <rect x={-36} y={-32} width={72} height={62} rx={16} />
  </g>
);
