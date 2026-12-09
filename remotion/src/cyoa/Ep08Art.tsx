// Comment Quest episode 8 art: the king's palace. Every object is built from many shapes (Stefan's rule, 8 Dec 2026).
import React from 'react';
import {NAVY, clamp01, ease, easeOut} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {GOLD, LASER, lerp} from './kit';
import {EVIL, SLIME, Stars} from './Ep07Art';

const sw = (w: number) => ({...OL, strokeWidth: w});
export const ICE = '#8FE8FF', VOLT = '#FFE14A';
const hexPath = (x: number, y: number, r: number) => [...Array(6)].map((_, i) => `${i ? 'L' : 'M'}${x + r * Math.cos((Math.PI / 3) * i)} ${y + r * Math.sin((Math.PI / 3) * i)}`).join(' ') + ' Z';

export const Art8Defs: React.FC = () => (
  <defs>
    <linearGradient id="a8wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1640" /><stop offset="0.6" stopColor="#3E2260" /><stop offset="1" stopColor="#24123A" /></linearGradient>
    <linearGradient id="a8stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6A4A94" /><stop offset="1" stopColor="#4A3270" /></linearGradient>
    <linearGradient id="a8floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2458" /><stop offset="1" stopColor="#1E1030" /></linearGradient>
    <linearGradient id="a8gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF0A0" /><stop offset="0.45" stopColor="#FFC93C" /><stop offset="1" stopColor="#C88A1A" /></linearGradient>
    <linearGradient id="a8steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D8E0EC" /><stop offset="1" stopColor="#7A869C" /></linearGradient>
    <linearGradient id="a8mech" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A5AC8" /><stop offset="1" stopColor="#4A2A7A" /></linearGradient>
    <linearGradient id="a8door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A5E78" /><stop offset="1" stopColor="#3A3C52" /></linearGradient>
    <linearGradient id="a8ally" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7AF0DA" /><stop offset="0.55" stopColor="#3FC6B0" /><stop offset="1" stopColor="#23907E" /></linearGradient>
    <linearGradient id="a8glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E8FBFF" stopOpacity={0.5} /><stop offset="0.5" stopColor="#BFEFFF" stopOpacity={0.12} /><stop offset="1" stopColor="#E8FBFF" stopOpacity={0.35} /></linearGradient>
    <radialGradient id="a8spot" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#FFF6D0" stopOpacity={0.55} /><stop offset="1" stopColor="#FFF6D0" stopOpacity={0} /></radialGradient>
    <radialGradient id="a8torch"><stop offset="0" stopColor="#FFB04A" stopOpacity={0.7} /><stop offset="1" stopColor="#FF6A1A" stopOpacity={0} /></radialGradient>
    <radialGradient id="a8ice"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.9} /><stop offset="0.4" stopColor={ICE} stopOpacity={0.6} /><stop offset="1" stopColor={ICE} stopOpacity={0} /></radialGradient>
    <radialGradient id="a8volt"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.9} /><stop offset="0.4" stopColor={VOLT} stopOpacity={0.6} /><stop offset="1" stopColor={VOLT} stopOpacity={0} /></radialGradient>
    <radialGradient id="a8red"><stop offset="0" stopColor="#FF8A8A" stopOpacity={0.8} /><stop offset="1" stopColor="#FF2A2A" stopOpacity={0} /></radialGradient>
    <radialGradient id="a8cyan"><stop offset="0" stopColor="#CFFFFF" stopOpacity={0.8} /><stop offset="1" stopColor="#5FF2FF" stopOpacity={0} /></radialGradient>
  </defs>
);

// =====================================================================================================
// the ally: a teal rebel alien. Faces left by default (dir = -1 flips to face right). mouth 0..1 for lip-sync.
// hands: 0 = relaxed, 1 = hands up. aim: 0..1 holds its pistol out. walk: legs cycle.
// =====================================================================================================
export const Ally: React.FC<{f: number; x: number; y?: number; dir?: number; mouth?: number; hands?: number; aim?: number; walk?: boolean; emo?: 'scared' | 'sly' | 'happy' | 'serious'; s?: number}> = ({f, x, y = GROUND, dir = 1, mouth = 0, hands = 0, aim = 0, walk = false, emo = 'happy', s = 1}) => {
  const ph = f * 0.62, swing = walk ? Math.sin(ph) * 26 : 0, bob = walk ? -Math.abs(Math.sin(ph)) * 9 : Math.sin(f / 8) * 3;
  const blink = (f % 71) > 67 ? 0.15 : 1;
  const H = ease(hands);
  const arm = (side: number) => {
    const rot = lerp(side * 10 + (walk ? side * swing * 0.6 : 0), side * 150, H) + (side < 0 ? 80 * aim * (1 - H) : 0);
    return (
      <g transform={`translate(${side * -44} -196) rotate(${rot})`}>
        <path d="M-12 0 Q-16 40 -10 80 L10 80 Q16 40 12 0 Z" fill="url(#a8ally)" {...sw(5)} />
        <rect x={-15} y={34} width={30} height={22} rx={8} fill="#8A3A2A" {...sw(4)} />
        <path d="M-12 44 h24" stroke="#C86A4A" strokeWidth={3} />
        {/* three-fingered hand */}
        <g transform="translate(0 86)">
          {[-14, 0, 14].map((fx, i) => <path key={i} d={`M${fx * 0.5} 0 Q${fx} 16 ${fx * 1.3} 26`} stroke={NAVY} strokeWidth={13} strokeLinecap="round" fill="none" />)}
          {[-14, 0, 14].map((fx, i) => <path key={`i${i}`} d={`M${fx * 0.5} 0 Q${fx} 16 ${fx * 1.3} 26`} stroke="#3FC6B0" strokeWidth={7} strokeLinecap="round" fill="none" />)}
          <circle r={15} fill="url(#a8ally)" {...sw(4)} />
        </g>
        {side < 0 && aim > 0.05 ? <g transform={`translate(0 104) rotate(${-rot}) scale(-1 1)`} opacity={aim}>
          <path d="M-14 -14 h50 a10 10 0 0 1 10 10 v10 h-60 Z" fill="#E8A040" {...sw(4)} />
          <rect x={40} y={-10} width={26} height={10} rx={4} fill="#9AA6C0" {...sw(3)} />
          <path d="M-8 6 h18 l-4 22 h-16 Z" fill="#6A3A2A" {...sw(3)} />
          <circle cx={6} cy={-6} r={4} fill={LASER} />
        </g> : null}
      </g>
    );
  };
  const mo = clamp01(mouth);
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
      <ellipse cx={0} cy={4} rx={70} ry={13} fill="#000" opacity={0.28} />
      <g transform={`translate(0 ${bob})`}>
        {arm(1)}
        {/* digitigrade legs */}
        {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 20} -100) rotate(${d * swing})`}>
          <path d="M-14 0 Q-20 40 4 56 Q-8 76 -6 96 L10 96 Q10 74 20 56 Q12 30 14 0 Z" fill="url(#a8ally)" {...sw(5)} />
          <path d="M-22 88 h44 q10 0 10 10 v4 h-56 Z" fill="#4A2E22" {...sw(4)} />
          <path d="M-18 92 h36" stroke="#7A4E3A" strokeWidth={3} />
          <circle cx={4} cy={56} r={7} fill="#2E9A88" stroke={NAVY} strokeWidth={3} />
        </g>)}
        {/* torso: rebel vest over a slim body */}
        <path d="M-46 -200 Q-56 -150 -40 -96 L40 -96 Q56 -150 46 -200 Q0 -222 -46 -200 Z" fill="url(#a8ally)" {...sw(6)} />
        <path d="M-44 -196 Q-50 -150 -36 -100 L-6 -100 L-14 -206 Z" fill="#5A3A2A" {...sw(4)} />
        <path d="M44 -196 Q50 -150 36 -100 L6 -100 L14 -206 Z" fill="#5A3A2A" {...sw(4)} />
        {[[-26, -150], [26, -150]].map(([px, py], i) => <g key={i}><rect x={px - 11} y={py} width={22} height={18} rx={3} fill="#7A4E3A" stroke={NAVY} strokeWidth={3} /><path d={`M${px - 11} ${py + 6} h22`} stroke={NAVY} strokeWidth={2} /></g>)}
        {/* rebel badge: a crown with a slash through it */}
        <g transform="translate(-28 -178)"><circle r={11} fill="#F4E4C0" stroke={NAVY} strokeWidth={3} /><path d="M-6 3 l2 -8 l4 4 l4 -4 l2 8 Z" fill={GOLD} stroke={NAVY} strokeWidth={1.5} /><path d="M-8 6 L8 -8" stroke="#D0303A" strokeWidth={3} strokeLinecap="round" /></g>
        <rect x={-44} y={-110} width={88} height={16} rx={5} fill="#3A2A22" {...sw(4)} />
        <rect x={-8} y={-112} width={16} height={20} rx={3} fill={GOLD} stroke={NAVY} strokeWidth={3} />
        <rect x={24} y={-108} width={18} height={26} rx={4} fill="#6A4A32" stroke={NAVY} strokeWidth={3} />
        {/* scarf */}
        <path d={`M-40 -206 Q0 -186 40 -206 L38 -190 Q0 -170 -38 -190 Z`} fill="#D0403A" {...sw(5)} />
        <path d={`M30 -194 Q${52 + Math.sin(f / 5) * 8} -160 ${46 + Math.sin(f / 4) * 10} -128 L${34 + Math.sin(f / 4) * 8} -130 Q${38} -160 20 -190 Z`} fill="#B0302A" {...sw(4)} />
        <path d="M-30 -198 Q0 -184 30 -198" stroke="#F07A6A" strokeWidth={3} fill="none" />
        {/* neck + big head */}
        <rect x={-14} y={-232} width={28} height={30} rx={10} fill="#2E9A88" {...sw(4)} />
        <g transform={`translate(0 -310) rotate(${Math.sin(f / 13) * 3})`}>
          {/* antennae */}
          {[-34, 0, 34].map((ax, i) => { const sway = Math.sin(f / 6 + i) * 6; return <g key={i}>
            <path d={`M${ax * 0.7} -70 Q${ax + sway} -110 ${ax * 1.4 + sway} -128`} stroke={NAVY} strokeWidth={10} fill="none" strokeLinecap="round" />
            <path d={`M${ax * 0.7} -70 Q${ax + sway} -110 ${ax * 1.4 + sway} -128`} stroke="#3FC6B0" strokeWidth={5} fill="none" strokeLinecap="round" />
            <circle cx={ax * 1.4 + sway} cy={-130} r={14} fill="url(#a8cyan)" /><circle cx={ax * 1.4 + sway} cy={-130} r={7} fill="#CFFFFF" stroke={NAVY} strokeWidth={3} />
          </g>; })}
          <path d="M-84 -10 Q-92 -82 0 -88 Q92 -82 84 -10 Q76 54 0 74 Q-76 54 -84 -10 Z" fill="url(#a8ally)" {...sw(7)} />
          {/* head ridges + spots */}
          <path d="M-60 -60 Q0 -78 60 -60" stroke="#2E9A88" strokeWidth={5} fill="none" />
          <path d="M-70 -40 Q0 -60 70 -40" stroke="#2E9A88" strokeWidth={4} fill="none" opacity={0.7} />
          {[[-56, 20, 7], [60, 14, 6], [-64, -4, 4], [52, 36, 4], [30, -64, 5]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#2E9A88" />)}
          <path d="M-74 -30 Q-80 -70 -30 -82" stroke="#C8FFF0" strokeWidth={7} fill="none" opacity={0.6} strokeLinecap="round" />
          {/* ear frills */}
          {[-1, 1].map((d) => <path key={d} d={`M${d * 80} -10 L${d * 116} -30 L${d * 104} 0 L${d * 118} 16 L${d * 82} 18 Z`} fill="#2E9A88" {...sw(5)} />)}
          {/* eyes */}
          {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 34 - 6} -6)`}>
            <ellipse rx={28} ry={34 * blink} fill="#FFFFFF" {...sw(5)} />
            {blink > 0.5 ? <><ellipse cx={-6} cy={4} rx={15} ry={19} fill="#7A3AE0" /><ellipse cx={-6} cy={4} rx={8} ry={12} fill={NAVY} /><circle cx={-10} cy={-4} r={5} fill="#fff" /></> : null}
            {emo === 'sly' ? <path d="M-30 -14 Q0 -26 30 -14 L30 -40 L-30 -40 Z" fill="url(#a8ally)" stroke={NAVY} strokeWidth={4} /> : null}
          </g>)}
          {/* brows */}
          {(() => { const b = emo === 'scared' ? [10, -10] : emo === 'serious' ? [-10, 10] : emo === 'sly' ? [-4, 8] : [-2, 2];
            return [-1, 1].map((d, i) => <path key={d} d={`M${d * 34 - 30} ${-48 + b[i]} l52 ${-b[i] * 0.4 * d}`} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />); })()}
          {/* mouth */}
          {mo > 0.05 ? <g><ellipse cx={-4} cy={42} rx={22} ry={5 + 16 * mo} fill="#3A0E2A" {...sw(4)} />{mo > 0.4 ? <ellipse cx={-4} cy={48 + 6 * mo} rx={10} ry={4} fill="#E0457A" /> : null}<path d={`M-18 ${42 - 5 - 16 * mo + 2} h28`} stroke="#fff" strokeWidth={4} /></g>
            : emo === 'scared' ? <path d="M-24 44 q6 -6 12 0 q6 6 12 0 q6 -6 12 0" stroke={NAVY} strokeWidth={5} fill="none" strokeLinecap="round" />
            : emo === 'sly' ? <path d="M-22 40 Q0 54 24 36" stroke={NAVY} strokeWidth={5} fill="none" strokeLinecap="round" />
            : emo === 'serious' ? <path d="M-18 44 h28" stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
            : <path d="M-22 38 Q-2 58 18 38 Z" fill="#3A0E2A" {...sw(4)} />}
          {emo === 'scared' ? <path d={`M70 ${-30 + (f % 26)} q10 16 0 24 q-10 -8 0 -24 Z`} fill="#8FD3FF" stroke={NAVY} strokeWidth={3} /> : null}
        </g>
        {arm(-1)}
      </g>
    </g>
  );
};

// =====================================================================================================
// palace corridor: a wide world (x from -200 to len) for side-scrolling. Stone walls, pillars, banners, torches, windows
// onto the battle, floor tiles. cam = world x at the left edge of the screen.
// =====================================================================================================
const Torch: React.FC<{x: number; y: number; f: number; seed?: number}> = ({x, y, f, seed = 0}) => {
  const fl = Math.sin(f / 2 + seed) * 4;
  return (
    <g>
      <circle cx={x} cy={y - 40} r={150 + fl * 4} fill="url(#a8torch)" />
      <path d={`M${x - 16} ${y} h32 l-6 40 h-20 Z`} fill="#6A5A7A" {...sw(4)} />
      <rect x={x - 22} y={y - 8} width={44} height={12} rx={4} fill={GOLD} {...sw(3)} />
      <path d={`M${x - 14} ${y - 8} Q${x - 20 + fl} ${y - 50} ${x + fl} ${y - 80} Q${x + 18 + fl} ${y - 46} ${x + 14} ${y - 8} Z`} fill="#FF7A1A" />
      <path d={`M${x - 8} ${y - 8} Q${x - 8 + fl} ${y - 36} ${x + fl * 0.6} ${y - 56} Q${x + 10} ${y - 32} ${x + 8} ${y - 8} Z`} fill="#FFD84A" />
      <ellipse cx={x} cy={y - 14} rx={5} ry={9} fill="#FFFFFF" opacity={0.8} />
    </g>
  );
};
const Banner: React.FC<{x: number; y: number; f: number; h?: number}> = ({x, y, f, h = 300}) => {
  const w = Math.sin(f / 9 + x) * 6;
  return (
    <g>
      <rect x={x - 70} y={y - 10} width={140} height={16} rx={6} fill={GOLD} {...sw(4)} />
      <circle cx={x - 76} cy={y - 2} r={10} fill={GOLD} {...sw(3)} /><circle cx={x + 76} cy={y - 2} r={10} fill={GOLD} {...sw(3)} />
      <path d={`M${x - 60} ${y + 6} L${x + 60} ${y + 6} L${x + 60 + w} ${y + h} L${x + w} ${y + h - 50} L${x - 60 + w} ${y + h} Z`} fill="#8A1A3A" {...sw(5)} />
      <path d={`M${x - 48} ${y + 14} L${x + 48} ${y + 14} L${x + 48 + w} ${y + h - 20} L${x + w} ${y + h - 64} L${x - 48 + w} ${y + h - 20} Z`} fill="none" stroke={GOLD} strokeWidth={4} />
      {/* the king's sigil: three eyes under a crown */}
      <g transform={`translate(${x + w * 0.4} ${y + h * 0.42})`}>
        <path d="M-30 -30 l10 -26 l10 16 l10 -22 l10 22 l10 -16 l10 26 Z" fill={GOLD} {...sw(3)} />
        {[-20, 0, 20].map((ex, i) => <g key={i}><ellipse cx={ex} cy={0 + (i === 1 ? -6 : 4)} rx={9} ry={12} fill="#FFF6C8" stroke={NAVY} strokeWidth={3} /><circle cx={ex} cy={2 + (i === 1 ? -6 : 4)} r={4} fill={EVIL} /></g>)}
      </g>
    </g>
  );
};
export const Pillar: React.FC<{x: number; h?: number}> = ({x, h = 900}) => (
  <g>
    <rect x={x - 64} y={GROUND - h} width={128} height={h} fill="url(#a8stone)" {...sw(6)} />
    {[...Array(6)].map((_, i) => <path key={i} d={`M${x - 64} ${GROUND - h + 140 + i * 130} h128`} stroke="#3A2458" strokeWidth={4} />)}
    <path d={`M${x - 34} ${GROUND - h + 40} V${GROUND - 60}`} stroke="#8A6AB8" strokeWidth={8} opacity={0.5} />
    <path d={`M${x + 30} ${GROUND - h + 40} V${GROUND - 60}`} stroke="#3A2458" strokeWidth={8} opacity={0.6} />
    <rect x={x - 84} y={GROUND - h - 20} width={168} height={46} rx={6} fill="#7A5AA8" {...sw(6)} />
    <path d={`M${x - 84} ${GROUND - h + 8} h168`} stroke={GOLD} strokeWidth={5} />
    <rect x={x - 84} y={GROUND - 50} width={168} height={50} rx={6} fill="#7A5AA8" {...sw(6)} />
    <path d={`M${x - 84} ${GROUND - 32} h168`} stroke={GOLD} strokeWidth={5} />
    {/* glowing rune */}
    <path d={`M${x} ${GROUND - h / 2 - 40} l22 40 l-22 40 l-22 -40 Z`} fill="none" stroke="#C88AF0" strokeWidth={5} />
    <circle cx={x} cy={GROUND - h / 2} r={8} fill="#E8C8FF" />
  </g>
);
export const PalaceHall: React.FC<{f: number; cam: number; len?: number; alarm?: number}> = ({f, cam, len = 8000, alarm = 0}) => (
  <g>
    <rect x={-10} y={-10} width={1100} height={1940} fill="url(#a8wall)" />
    {/* far layer: arches with windows onto the battle (parallax 0.5) */}
    <g transform={`translate(${-cam * 0.5} 0)`}>
      {[...Array(Math.ceil(len / 2 / 420) + 3)].map((_, i) => { const ax = -200 + i * 420;
        return <g key={i}>
          <path d={`M${ax} 1100 V560 Q${ax + 160} 380 ${ax + 320} 560 V1100 Z`} fill="#1A0E2A" {...sw(6)} />
          <clipPath id={`a8win${i}`}><path d={`M${ax + 30} 1080 V580 Q${ax + 160} 430 ${ax + 290} 580 V1080 Z`} /></clipPath>
          <g clipPath={`url(#a8win${i})`}>
            <rect x={ax} y={400} width={320} height={700} fill="#2A1050" />
            <Stars f={f} seed={i + 40} n={8} w={300} x0={ax + 10} h={600} />
            <circle cx={ax + 220} cy={620} r={60} fill="#E0B070" opacity={0.85} />
            {[0, 1].map((k) => { const u = ((f * 1.3 + i * 17 + k * 23) % 40) / 40; return <path key={k} d={`M${ax + 40 + k * 120} ${600 + k * 60} l${80 * u} ${60 * u}`} stroke={k ? EVIL : LASER} strokeWidth={5} strokeLinecap="round" opacity={1 - u} />; })}
            <path d={`M${ax} 1000 L${ax + 80} 900 L${ax + 160} 960 L${ax + 240} 880 L${ax + 320} 940 V1100 H${ax} Z`} fill="#3A1A4A" />
          </g>
          <path d={`M${ax + 160} 440 V1080 M${ax + 30} 800 H${ax + 290}`} stroke="#5A3A7A" strokeWidth={14} />
          <path d={`M${ax + 30} 1080 V580 Q${ax + 160} 430 ${ax + 290} 580 V1080`} fill="none" stroke="#7A5AA8" strokeWidth={12} />
          <path d={`M${ax - 10} 1100 h340`} stroke="#7A5AA8" strokeWidth={18} />
        </g>; })}
    </g>
    {/* main layer */}
    <g transform={`translate(${-cam} 0)`}>
      {/* wall panels */}
      <rect x={-200} y={1100} width={len + 400} height={GROUND - 1100} fill="#3A2260" />
      {[...Array(Math.ceil(len / 200) + 2)].map((_, i) => <g key={i}>
        <rect x={-200 + i * 200 + 14} y={1114} width={172} height={GROUND - 1140} rx={6} fill="#452A70" stroke="#2A1640" strokeWidth={4} />
        <path d={`M${-200 + i * 200 + 30} ${1130} h140`} stroke="#6A4A94" strokeWidth={4} />
      </g>)}
      <rect x={-200} y={1090} width={len + 400} height={24} fill={GOLD} {...sw(5)} />
      {/* pillars, banners, torches */}
      {[...Array(Math.ceil(len / 700) + 1)].map((_, i) => <Pillar key={i} x={i * 700 + 100} />)}
      {[...Array(Math.ceil(len / 700) + 1)].map((_, i) => <Banner key={i} x={i * 700 + 450} y={260} f={f} h={340} />)}
      {[...Array(Math.ceil(len / 700) + 1)].map((_, i) => <Torch key={i} x={i * 700 + 450} y={900} f={f} seed={i} />)}
      {/* floor */}
      <rect x={-200} y={GROUND} width={len + 400} height={800} fill="url(#a8floor)" />
      {[...Array(Math.ceil(len / 160) + 3)].map((_, i) => <path key={i} d={`M${-200 + i * 160} ${GROUND} L${-200 + i * 160 - 140} 1920`} stroke="#2A1640" strokeWidth={5} />)}
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M-200 ${GROUND + 40 + k * k * 50} H${len + 200}`} stroke="#2A1640" strokeWidth={4} />)}
      {/* royal carpet */}
      <path d={`M-200 ${GROUND + 70} H${len + 200} V${GROUND + 260} H-200 Z`} fill="#8A1A3A" stroke={NAVY} strokeWidth={6} />
      <path d={`M-200 ${GROUND + 90} H${len + 200} M-200 ${GROUND + 240} H${len + 200}`} stroke={GOLD} strokeWidth={6} />
      {[...Array(Math.ceil(len / 120) + 3)].map((_, i) => <path key={i} d={hexPath(-200 + i * 120, GROUND + 165, 20)} fill="none" stroke="#C8A040" strokeWidth={4} opacity={0.6} />)}
      <rect x={-200} y={GROUND - 8} width={len + 400} height={14} fill="#6A4A94" {...sw(4)} />
    </g>
    {alarm > 0 ? <rect width={1080} height={1920} fill="#FF2A4A" opacity={alarm * (0.08 + 0.08 * Math.sin(f / 2))} /> : null}
  </g>
);

// =====================================================================================================
// the museum door: steel vault door in a carved frame. lock 1 = fully locked (chains, padlocks, laser grid). open 0..1 swings it.
// boom 0..1 = the blast that breaks it. x = centre, in world coords.
// =====================================================================================================
export const MuseumDoor: React.FC<{f: number; x: number; lock?: number; open?: number; boom?: number; sign?: boolean}> = ({f, x, lock = 1, open = 0, boom = 0, sign = true}) => {
  const W = 420, H = 620, top = GROUND - H, o = ease(open);
  const broken = boom > 0.15;
  return (
    <g>
      {/* frame + sign */}
      <path d={`M${x - W / 2 - 70} ${GROUND} V${top - 20} Q${x} ${top - 170} ${x + W / 2 + 70} ${top - 20} V${GROUND} Z`} fill="#5A3A80" {...sw(8)} />
      <path d={`M${x - W / 2 - 46} ${GROUND} V${top - 6} Q${x} ${top - 136} ${x + W / 2 + 46} ${top - 6} V${GROUND}`} fill="none" stroke={GOLD} strokeWidth={8} />
      {[...Array(7)].map((_, i) => { const a = Math.PI * (0.12 + 0.76 * (i / 6)); return <path key={i} d={`M${x - Math.cos(a) * (W / 2 + 60)} ${top + 10 - Math.sin(a) * 120} l${-Math.cos(a) * 26} ${-Math.sin(a) * 20}`} stroke="#3A2458" strokeWidth={6} />; })}

      {/* the room behind (dark, gold glints) */}
      <rect x={x - W / 2} y={top} width={W} height={H} fill="#140A22" />
      {open > 0 ? <g opacity={o}>{[...Array(14)].map((_, i) => <circle key={i} cx={x - W / 2 + 30 + rnd(i, 3) * (W - 60)} cy={GROUND - 30 - rnd(i, 4) * 200} r={4 + rnd(i, 5) * 6} fill="#FFD84A" opacity={0.5 + 0.5 * Math.sin(f / 3 + i)} />)}
        <path d={`M${x - W / 2} ${GROUND} L${x - 60} ${top + 100} L${x + 60} ${top + 100} L${x + W / 2} ${GROUND} Z`} fill="#FFE8A0" opacity={0.18} /></g> : null}
      {/* the door leaves */}
      {[-1, 1].map((d) => { const lw = W / 2, sx = 1 - 0.85 * o; return (
        <g key={d} transform={`translate(${x + d * W / 2} 0) scale(${sx} 1) translate(${-(x + d * W / 2)} 0)`} opacity={broken ? 1 - clamp01((boom - 0.15) * 3) : 1}>
          <rect x={d < 0 ? x - lw : x} y={top} width={lw} height={H} fill="url(#a8door)" {...sw(7)} />
          {[...Array(4)].map((_, k) => <rect key={k} x={(d < 0 ? x - lw : x) + 22} y={top + 26 + k * 148} width={lw - 44} height={124} rx={8} fill="#4A4E66" stroke="#2A2C3E" strokeWidth={4} />)}
          {[...Array(4)].map((_, k) => [0, 1, 2].map((j) => <circle key={`${k}${j}`} cx={(d < 0 ? x - lw : x) + 40 + j * ((lw - 80) / 2)} cy={top + 18 + k * 148} r={6} fill="#9AA0B8" stroke={NAVY} strokeWidth={2} />))}
          <path d={`M${d < 0 ? x - lw + 12 : x + 12} ${top + 10} V${GROUND - 10}`} stroke="#7A7E98" strokeWidth={5} opacity={0.6} />
        </g>); })}
      {/* centre wheel lock */}
      {lock > 0 && !broken ? <g transform={`translate(${x} ${top + H / 2}) rotate(${Math.sin(f / 20) * 2})`}>
        <circle r={86} fill="#6A6E88" {...sw(7)} /><circle r={66} fill="#4A4E66" {...sw(5)} />
        {[0, 60, 120].map((a) => <rect key={a} x={-74} y={-8} width={148} height={16} rx={6} fill="#9AA0B8" {...sw(4)} transform={`rotate(${a})`} />)}
        <circle r={24} fill={GOLD} {...sw(5)} /><circle r={8} fill="#8A1A3A" />
        <circle r={40} fill="none" stroke="#FF3A3A" strokeWidth={4} strokeDasharray="8 8" opacity={0.6 + 0.4 * Math.sin(f / 2)} transform={`rotate(${f * 4})`} />
      </g> : null}
      {/* chains in an X with padlocks */}
      {lock > 0 && !broken ? <g>
        {[[-1, 1], [1, 1]].map(([d], i) => <g key={i}>
          {[...Array(13)].map((_, k) => { const t = k / 12, cx = x + d * (W / 2 + 10) * (1 - 2 * t), cy = top + 30 + t * (H - 60);
            return <ellipse key={k} cx={cx} cy={cy} rx={k % 2 ? 14 : 24} ry={k % 2 ? 24 : 14} fill="none" stroke="#B8BED0" strokeWidth={9} transform={`rotate(${d * 34} ${cx} ${cy})`} />; })}
          {[...Array(13)].map((_, k) => { const t = k / 12, cx = x + d * (W / 2 + 10) * (1 - 2 * t), cy = top + 30 + t * (H - 60);
            return <ellipse key={`o${k}`} cx={cx} cy={cy} rx={k % 2 ? 14 : 24} ry={k % 2 ? 24 : 14} fill="none" stroke={NAVY} strokeWidth={3} transform={`rotate(${d * 34} ${cx} ${cy})`} />; })}
        </g>)}
        {[[x - 130, top + 150], [x + 130, top + 150], [x - 120, GROUND - 150], [x + 120, GROUND - 150], [x, top + H / 2 + 120]].map(([px, py], i) => (
          <g key={i} transform={`translate(${px} ${py}) rotate(${Math.sin(f / 8 + i) * 6})`}>
            <path d="M-16 -10 V-30 A16 16 0 0 1 16 -30 V-10" fill="none" stroke="#B8BED0" strokeWidth={9} />
            <path d="M-16 -10 V-30 A16 16 0 0 1 16 -30 V-10" fill="none" stroke={NAVY} strokeWidth={2} />
            <rect x={-28} y={-12} width={56} height={46} rx={8} fill="url(#a8gold)" {...sw(5)} />
            <circle cx={0} cy={6} r={6} fill={NAVY} /><path d="M0 8 v14" stroke={NAVY} strokeWidth={5} />
            <path d="M-20 -6 h40" stroke="#FFF6C0" strokeWidth={3} opacity={0.7} />
          </g>))}
      </g> : null}
      {/* laser grid */}
      {lock > 0 && !broken ? <g opacity={0.75 + 0.25 * Math.sin(f / 2)}>
        {[0, 1, 2, 3, 4, 5].map((k) => <g key={k}>
          <path d={`M${x - W / 2 - 40} ${top + 80 + k * 95} H${x + W / 2 + 40}`} stroke="#FF2A4A" strokeWidth={6} />
          <path d={`M${x - W / 2 - 40} ${top + 80 + k * 95} H${x + W / 2 + 40}`} stroke="#FFC8D0" strokeWidth={2} />
        </g>)}
        {[-1, 1].map((d) => <g key={d}><rect x={x + d * (W / 2 + 40) - 14} y={top + 50} width={28} height={540} rx={10} fill="#3A3C52" {...sw(5)} />
          {[0, 1, 2, 3, 4, 5].map((k) => <circle key={k} cx={x + d * (W / 2 + 40)} cy={top + 80 + k * 95} r={9} fill="#FF2A4A" stroke={NAVY} strokeWidth={3} />)}</g>)}
      </g> : null}
      {/* warning plates */}
      {lock > 0 && !broken ? [-1, 1].map((d) => <g key={d} transform={`translate(${x + d * (W / 2 + 140)} ${GROUND - 300})`}>
        <path d="M0 -50 L48 34 H-48 Z" fill="#FFD23A" {...sw(5)} /><path d="M0 -20 V10" stroke={NAVY} strokeWidth={9} strokeLinecap="round" /><circle cx={0} cy={22} r={5} fill={NAVY} />
      </g>) : null}
      {/* the sign (v8: big hanging marquee so the place reads at a glance): chains, glow, crown, bulbs, two lines */}
      {sign ? <g transform={`translate(${x} ${top - 6})`}>
        {[-250, 250].map((cx) => <g key={cx}>{[...Array(12)].map((_, k) => <ellipse key={k} cx={cx} cy={-110 - k * 40} rx={9} ry={16} fill="none" stroke="#C8A040" strokeWidth={6} />)}</g>)}
        <ellipse cx={0} cy={0} rx={420} ry={150} fill="url(#a8spot)" opacity={0.9} />
        <rect x={-340} y={-100} width={680} height={200} rx={24} fill="#8A1A3A" {...sw(8)} />
        <rect x={-322} y={-82} width={644} height={164} rx={16} fill="#2A1640" stroke={GOLD} strokeWidth={6} />
        {[...Array(26)].map((_, i) => { const t = i / 26, per = 2 * (644 + 164), d = t * per;
          const [bx, by] = d < 644 ? [-322 + d, -82] : d < 808 ? [322, -82 + (d - 644)] : d < 1452 ? [322 - (d - 808), 82] : [-322, 82 - (d - 1452)];
          return <circle key={i} cx={bx} cy={by} r={8} fill={(i + Math.floor(f / 4)) % 2 ? '#FFF6C8' : '#FFB04A'} stroke={NAVY} strokeWidth={2} />; })}
        <path d="M-70 -100 l18 -50 l26 30 l26 -44 l26 44 l26 -30 l18 50 Z" fill="url(#a8gold)" {...sw(6)} />
        {[-44, 0, 44].map((cx) => <circle key={cx} cx={cx} cy={-138 + (cx === 0 ? -6 : 0)} r={8} fill={EVIL} stroke={NAVY} strokeWidth={3} />)}
        <text x={0} y={-22} textAnchor="middle" fontFamily="Lilita One" fontSize={50} fill="#FFFFFF" stroke={NAVY} strokeWidth={9} paintOrder="stroke" letterSpacing={4}>THE KING'S</text>
        <text x={0} y={62} textAnchor="middle" fontFamily="Lilita One" fontSize={96} fill="#FFD84A" stroke={NAVY} strokeWidth={11} paintOrder="stroke" letterSpacing={4}>MUSEUM</text>
      </g> : null}
      {/* the blast */}
      {boom > 0 && boom < 1 ? <g>
        <circle cx={x} cy={top + H / 2} r={80 + 500 * easeOut(boom)} fill="#FFE8A0" opacity={0.8 * (1 - boom)} />
        {[...Array(16)].map((_, i) => { const a = rnd(i, 30) * Math.PI * 2, d = 600 * easeOut(boom); return (
          <g key={i} transform={`translate(${x + Math.cos(a) * d} ${top + H / 2 + Math.sin(a) * d * 0.7 + 600 * boom * boom}) rotate(${i * 50 + boom * 500})`} opacity={1 - boom}>
            {i % 3 === 0 ? <ellipse rx={24} ry={14} fill="none" stroke="#B8BED0" strokeWidth={8} /> : i % 3 === 1 ? <rect x={-20} y={-14} width={40} height={30} rx={6} fill="url(#a8gold)" {...sw(4)} /> : <path d="M-30 -20 L30 -14 L24 22 L-26 16 Z" fill="#5A5E78" {...sw(4)} />}
          </g>); })}
      </g> : null}
    </g>
  );
};

// =====================================================================================================
// inside the museum: display plinths under spotlights. The suit floats in an exploded view on its plinth (take 0..1 makes it
// vanish as it flies to him). The gold: a hoard of coins, bars, goblets and gems (take 0..1 shrinks it).
// =====================================================================================================
const Plinth: React.FC<{x: number; w?: number; h?: number; label?: string}> = ({x, w = 220, h = 150, label}) => (
  <g>
    <path d={`M${x - w / 2 - 20} ${GROUND} h${w + 40} l-14 -24 h${-w - 12} Z`} fill="#5A3A80" {...sw(5)} />
    <rect x={x - w / 2} y={GROUND - 24 - h} width={w} height={h} fill="url(#a8stone)" {...sw(6)} />
    <rect x={x - w / 2 - 14} y={GROUND - 44 - h} width={w + 28} height={28} rx={6} fill="#7A5AA8" {...sw(5)} />
    <path d={`M${x - w / 2 - 14} ${GROUND - 30 - h} h${w + 28}`} stroke={GOLD} strokeWidth={4} />
    <path d={`M${x - w / 2 + 16} ${GROUND - 10 - h} V${GROUND - 34} M${x + w / 2 - 16} ${GROUND - 10 - h} V${GROUND - 34}`} stroke="#3A2458" strokeWidth={5} />
    {label ? <g><rect x={x - 70} y={GROUND - 24 - h / 2 - 18} width={140} height={36} rx={6} fill="url(#a8gold)" {...sw(4)} />
      <text x={x} y={GROUND - 24 - h / 2 + 9} textAnchor="middle" fontFamily="Lilita One" fontSize={24} fill={NAVY}>{label}</text></g> : null}
  </g>
);
const Spot: React.FC<{x: number; w?: number}> = ({x, w = 300}) => (
  <g>
    <path d={`M${x - 30} 0 L${x + 30} 0 L${x + w / 2} ${GROUND} L${x - w / 2} ${GROUND} Z`} fill="url(#a8spot)" />
    <ellipse cx={x} cy={GROUND - 6} rx={w / 2} ry={18} fill="#FFF6D0" opacity={0.18} />
  </g>
);
export const SuitDisplay: React.FC<{f: number; x: number; take?: number}> = ({f, x, take = 0}) => {
  const fl = Math.sin(f / 10) * 10, T = ease(take), y0 = GROUND - 220;
  const S1 = '#3B2A6E', S2 = '#5A44A0', S3 = '#7C66C8', SG = '#5FF2FF';
  const piece = (dx: number, dy: number, k: number, el: React.ReactNode) => (
    <g transform={`translate(${x + dx * (1 - T)} ${y0 + dy + fl * (1 - T) - 200 * T * (1 + k * 0.1)}) scale(${1 - T})`} opacity={1 - T}>{el}</g>);
  return (
    <g>
      <Spot x={x} w={420} />
      <Plinth x={x} w={260} h={170} />
      {/* force field ring + beam */}
      <ellipse cx={x} cy={GROUND - 214} rx={150} ry={26} fill="none" stroke={SG} strokeWidth={6} opacity={0.6 * (1 - T)} />
      <path d={`M${x - 140} ${GROUND - 214} L${x - 120} ${y0 - 560} L${x + 120} ${y0 - 560} L${x + 140} ${GROUND - 214} Z`} fill={SG} opacity={(0.08 + 0.04 * Math.sin(f / 3)) * (1 - T)} />
      {[0, 1, 2].map((k) => <ellipse key={k} cx={x} cy={GROUND - 214 - ((f * 6 + k * 120) % 360)} rx={120} ry={20} fill="none" stroke={SG} strokeWidth={3} opacity={0.4 * (1 - T)} />)}
      {/* boots */}
      {piece(-40, -40, 0, <path d="M-30 -30 h46 a16 16 0 0 1 16 16 v20 h-62 Z" fill={S1} {...sw(5)} />)}
      {piece(40, -40, 0, <path d="M-30 -30 h46 a16 16 0 0 1 16 16 v20 h-62 Z" fill={S1} {...sw(5)} />)}
      {/* leg plates */}
      {[-1, 1].map((d) => <React.Fragment key={d}>{piece(d * 40, -110, 1, <g><rect x={-22} y={-26} width={44} height={50} rx={12} fill={S2} {...sw(5)} /><circle cx={0} cy={22} r={12} fill={S1} {...sw(4)} /><circle cx={0} cy={22} r={5} fill={SG} /></g>)}</React.Fragment>)}
      {/* chest */}
      {piece(0, -250, 2, <g>
        <path d="M-66 -56 Q0 -86 66 -56 L62 46 Q0 58 -62 46 Z" fill={S1} {...sw(6)} />
        <path d="M-54 -48 Q0 -72 54 -48 L50 0 Q0 12 -50 0 Z" fill={S2} {...sw(4)} />
        {[0, 1, 2].map((k) => <rect key={k} x={-36} y={8 + k * 12} width={72} height={9} rx={4} fill={S2} stroke={NAVY} strokeWidth={3} />)}
        <circle cx={0} cy={-22} r={32} fill={SG} opacity={0.3} /><circle cx={0} cy={-22} r={20} fill={S1} {...sw(4)} /><circle cx={0} cy={-22} r={12} fill={SG} />
        {[-1, 1].map((d) => <g key={d}><ellipse cx={d * 70} cy={-50} rx={34} ry={26} fill={S2} {...sw(5)} /><path d={`M${d * 44} -62 Q${d * 70} -80 ${d * 98} -54`} stroke={GOLD} strokeWidth={5} fill="none" /></g>)}
      </g>)}
      {/* gauntlets */}
      {[-1, 1].map((d) => <React.Fragment key={`g${d}`}>{piece(d * 130, -230, 3, <g transform={`rotate(${d * 12})`}><rect x={-20} y={-30} width={40} height={60} rx={10} fill={S1} {...sw(5)} /><path d="M-20 -14 h40 M-20 8 h40" stroke={GOLD} strokeWidth={4} /><circle cx={0} cy={40} r={18} fill={S2} {...sw(4)} /></g>)}</React.Fragment>)}
      {/* helmet */}
      {piece(0, -420, 4, <g>
        <path d="M-90 30 Q-100 -110 0 -108 Q100 -110 90 30 L74 30 Q78 -70 0 -74 Q-78 -70 -74 30 Z" fill={S1} {...sw(6)} />
        <path d="M-16 -108 L0 -140 L16 -108 Z" fill={GOLD} {...sw(4)} />
        <path d="M-80 -40 Q0 -80 80 -40" stroke={GOLD} strokeWidth={5} fill="none" />
        {[-1, 1].map((d) => <g key={d}><circle cx={d * 84} cy={4} r={24} fill={S2} {...sw(5)} /><circle cx={d * 84} cy={4} r={11} fill={SG} /></g>)}
        <path d="M-70 -60 Q0 -100 70 -60" stroke={S3} strokeWidth={6} fill="none" />
      </g>)}
    </g>
  );
};
export const GoldHoard: React.FC<{f: number; x: number; take?: number; s?: number}> = ({f, x, take = 0, s = 1}) => {
  const T = ease(take), k = 1 - 0.85 * T;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s * (0.4 + 0.6 * k)} ${s * k}) translate(${-x} ${-GROUND})`}>
      <ellipse cx={x} cy={GROUND - 6} rx={300} ry={30} fill="#000" opacity={0.3} />
      <path d={`M${x - 290} ${GROUND} Q${x - 220} ${GROUND - 170} ${x - 40} ${GROUND - 230} Q${x + 120} ${GROUND - 250} ${x + 290} ${GROUND} Z`} fill="url(#a8gold)" {...sw(6)} />
      {/* coin texture */}
      {[...Array(46)].map((_, i) => { const t = rnd(i, 60), cx = x - 260 + t * 520, h = Math.sin(Math.PI * t) * 200 + 10, cy = GROUND - 14 - rnd(i, 61) * h;
        return <g key={i}><ellipse cx={cx} cy={cy} rx={18} ry={8} fill="#FFD84A" stroke="#B87A10" strokeWidth={3} /><path d={`M${cx - 8} ${cy - 2} h10`} stroke="#FFF6C0" strokeWidth={3} /></g>; })}
      {/* gold bars */}
      {[[x - 190, GROUND - 40, -8], [x - 150, GROUND - 74, -6], [x + 150, GROUND - 50, 10]].map(([bx, by, r], i) => (
        <g key={i} transform={`translate(${bx} ${by}) rotate(${r})`}><path d="M-46 0 L-36 -26 H36 L46 0 Z" fill="url(#a8gold)" {...sw(4)} /><path d="M-30 -20 H30" stroke="#FFF6C0" strokeWidth={3} /></g>))}
      {/* goblet */}
      <g transform={`translate(${x + 90} ${GROUND - 200}) rotate(12)`}>
        <path d="M-30 -60 h60 q0 50 -30 60 q-30 -10 -30 -60 Z" fill="url(#a8gold)" {...sw(4)} />
        <rect x={-5} y={0} width={10} height={30} fill="#E8B030" {...sw(3)} /><ellipse cx={0} cy={32} rx={22} ry={7} fill="url(#a8gold)" {...sw(3)} />
        <circle cx={0} cy={-36} r={7} fill="#E0303A" stroke={NAVY} strokeWidth={2} />
      </g>
      {/* crown on top */}
      <g transform={`translate(${x - 40} ${GROUND - 252}) rotate(-10)`}>
        <path d="M-50 20 L-50 -16 L-26 4 L0 -30 L26 4 L50 -16 L50 20 Z" fill="url(#a8gold)" {...sw(5)} />
        {[-50, 0, 50].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -32 : -18} r={8} fill={['#4AC8FF', '#E0303A', '#5AE07A'][i]} stroke={NAVY} strokeWidth={3} />)}
        <rect x={-52} y={10} width={104} height={14} fill="#E8B030" stroke={NAVY} strokeWidth={4} />
      </g>
      {/* gems */}
      {[[x - 100, GROUND - 150, '#4AC8FF'], [x + 40, GROUND - 120, '#E0303A'], [x + 200, GROUND - 70, '#5AE07A'], [x - 220, GROUND - 60, '#C86AF0']].map(([gx, gy, c], i) => (
        <path key={i} d={`M${gx} ${(gy as number) - 18} l16 14 l-16 22 l-16 -22 Z`} fill={c as string} stroke={NAVY} strokeWidth={3} />))}
      {/* sparkles */}
      {[...Array(6)].map((_, i) => { const u = ((f + i * 9) % 30) / 30, sx = x - 220 + rnd(i, 70) * 440, sy = GROUND - 40 - rnd(i, 71) * 200;
        return <path key={i} d={`M${sx} ${sy - 18 * u} V${sy + 18 * u} M${sx - 18 * u} ${sy} H${sx + 18 * u}`} stroke="#FFFFFF" strokeWidth={4} opacity={1 - u} strokeLinecap="round" />; })}
    </g>
  );
};
// other exhibits, for set dressing: a jar with a tiny planet, a dino skull, the king's statue
export const Exhibits: React.FC<{f: number; x: number}> = ({f, x}) => (
  <g>
    <Spot x={x} w={260} /><Plinth x={x} w={170} h={140} label="PLANET 7" />
    <g transform={`translate(${x} ${GROUND - 270})`}>
      <path d="M-60 -100 h120 v160 q0 20 -20 20 h-80 q-20 0 -20 -20 Z" fill="url(#a8glass)" stroke="#DDF6FF" strokeWidth={5} />
      <rect x={-66} y={-118} width={132} height={22} rx={6} fill="#8A6A40" {...sw(4)} />
      <circle cx={0} cy={0} r={38} fill="#4A8AE0" {...sw(4)} /><path d="M-26 -12 q14 -16 30 -4 q10 14 -4 20 q-20 6 -26 -16 Z" fill="#5AC870" />
      <ellipse cx={0} cy={0} rx={60} ry={12} fill="none" stroke="#E0C080" strokeWidth={4} transform={`rotate(${-14 + Math.sin(f / 20) * 4})`} />
      <path d="M-46 -80 v120" stroke="#fff" strokeWidth={6} opacity={0.5} />
    </g>
    <Spot x={x + 420} w={300} /><Plinth x={x + 420} w={230} h={120} label="SPACE DINO" />
    <g transform={`translate(${x + 420} ${GROUND - 200})`}>
      <path d="M-100 -10 Q-110 -90 -20 -100 Q60 -110 100 -50 L110 -20 L60 -20 L60 0 L-90 0 Z" fill="#EEE6D0" {...sw(5)} />
      <circle cx={10} cy={-64} r={18} fill="#3A2A2A" /><path d="M70 -20 l8 14 l8 -14 M50 -20 l8 14 l8 -14 M30 -20 l8 14 l8 -14" fill="#fff" stroke={NAVY} strokeWidth={3} />
      <path d="M-80 -60 l-30 -40 M-60 -80 l-16 -46" stroke="#EEE6D0" strokeWidth={14} strokeLinecap="round" /><path d="M-80 -60 l-30 -40 M-60 -80 l-16 -46" stroke={NAVY} strokeWidth={3} opacity={0.5} />
    </g>
  </g>
);

// =====================================================================================================
// enemies. All face left (towards him). hit 0..1 = knocked out (spin, fade). fire = muzzle flash on.
// =====================================================================================================
export const Drone: React.FC<{f: number; x: number; y: number; hit?: number; fire?: boolean; s?: number}> = ({f, x, y, hit = 0, fire = false, s = 1}) => {
  if (hit >= 1) return null;
  const bob = Math.sin(f / 5 + x) * 10, H = ease(hit);
  return (
    <g transform={`translate(${x} ${y + bob + 300 * H * H}) rotate(${-200 * H}) scale(${s * (1 - 0.4 * H)})`} opacity={1 - H}>
      {/* thruster glow */}
      <ellipse cx={0} cy={70} rx={40} ry={70 + 10 * Math.sin(f)} fill="url(#a8red)" />
      {/* rotor ring */}
      <ellipse cx={0} cy={-46} rx={110} ry={18} fill="none" stroke="#9AA0B8" strokeWidth={8} />
      {[0, 1, 2, 3].map((k) => { const a = f * 0.9 + k * Math.PI / 2; return <path key={k} d={`M0 -46 L${Math.cos(a) * 100} ${-46 + Math.sin(a) * 16}`} stroke="#5A5E78" strokeWidth={10} strokeLinecap="round" opacity={0.7} />; })}
      <rect x={-8} y={-60} width={16} height={24} fill="#5A5E78" {...sw(3)} />
      {/* body: a purple shell, metal band, the eye */}
      <path d="M-80 0 Q-80 -50 0 -50 Q80 -50 80 0 Q80 40 0 46 Q-80 40 -80 0 Z" fill="url(#a8mech)" {...sw(6)} />
      <path d="M-82 4 H82" stroke="#3A2458" strokeWidth={14} />
      <path d="M-82 4 H82" stroke={GOLD} strokeWidth={4} />
      {[-60, -30, 30, 60].map((bx) => <circle key={bx} cx={bx} cy={4} r={4} fill="#FFE8A0" />)}
      <path d="M-60 -28 Q-30 -46 10 -44" stroke="#C8A0F0" strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={-24} cy={-14} r={26} fill="#2A1640" {...sw(5)} />
      <circle cx={-24} cy={-14} r={16} fill={EVIL} /><circle cx={-28} cy={-14} r={7} fill="#FFE0E8" /><circle cx={-30} cy={-18} r={3} fill="#fff" />
      <circle cx={-24} cy={-14} r={36} fill="url(#a8red)" opacity={0.6} />
      {/* antennae */}
      {[30, 50].map((ax, i) => <g key={i}><path d={`M${ax} -46 l${10 + i * 6} -34`} stroke={NAVY} strokeWidth={4} /><circle cx={ax + 10 + i * 6} cy={-82} r={5} fill={EVIL} /></g>)}
      {/* twin guns underneath */}
      {[-30, 20].map((gx, i) => <g key={i} transform={`translate(${gx} 40)`}>
        <rect x={-50} y={-6} width={56} height={14} rx={5} fill="#5A5E78" {...sw(3)} />
        <rect x={-58} y={-4} width={10} height={10} rx={2} fill={NAVY} />
        {fire && (f + i) % 4 < 2 ? <circle cx={-62} cy={1} r={14} fill="url(#a8red)" /> : null}
      </g>)}
      {hit > 0 ? <circle r={90 * (1 + H)} fill="#FFE8A0" opacity={0.6 * (1 - H)} /> : null}
    </g>
  );
};
export const Brute: React.FC<{f: number; x: number; hit?: number; fire?: boolean; walk?: boolean; s?: number}> = ({f, x, hit = 0, fire = false, walk = false, s = 1}) => {
  if (hit >= 1) return null;
  const H = ease(hit), st = walk ? Math.sin(f * 0.35) * 14 : 0, bob = walk ? -Math.abs(Math.sin(f * 0.35)) * 10 : Math.sin(f / 9) * 3;
  return (
    <g transform={`translate(${x} ${GROUND}) rotate(${60 * H}) scale(${s})`} opacity={1 - H}>
      <ellipse cx={0} cy={6} rx={160} ry={22} fill="#000" opacity={0.3} />
      <g transform={`translate(0 ${bob})`}>
        {/* legs */}
        {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 50} -150) rotate(${d * st})`}>
          <rect x={-34} y={0} width={68} height={120} rx={26} fill="#5A2A8C" {...sw(6)} />
          <rect x={-38} y={44} width={76} height={36} rx={10} fill="#9AA0B8" {...sw(5)} />
          <path d="M-48 110 h90 q16 0 16 16 v18 h-106 Z" fill="#2A1A3A" {...sw(5)} />
          {[-30, 0, 30].map((tx) => <path key={tx} d={`M${tx - 10} 144 l10 12 l10 -12`} fill="#EEE6D0" stroke={NAVY} strokeWidth={3} />)}
        </g>)}
        {/* back arm */}
        <g transform={`translate(110 -330) rotate(${10 + Math.sin(f / 6) * 6})`}>
          <rect x={-30} y={0} width={60} height={150} rx={26} fill="url(#a7slime)" {...sw(6)} />
          <circle cx={0} cy={164} r={40} fill="#4E9A2E" {...sw(6)} />
        </g>
        {/* huge body */}
        <path d="M-150 -150 Q-170 -380 0 -400 Q170 -380 150 -150 Q140 -110 0 -106 Q-140 -110 -150 -150 Z" fill="url(#a7slime)" {...sw(8)} />
        <path d="M-120 -340 Q0 -390 120 -340 L110 -200 Q0 -170 -110 -200 Z" fill="#9AA0B8" {...sw(6)} />
        <path d="M-100 -320 Q0 -360 100 -320" stroke="#E8EEF6" strokeWidth={6} fill="none" opacity={0.7} />
        {[-70, 0, 70].map((rx) => <circle key={rx} cx={rx} cy={-310 + Math.abs(rx) * 0.2} r={8} fill="#5A5E78" stroke={NAVY} strokeWidth={3} />)}
        <path d="M-30 -270 l30 -30 l30 30 l-30 30 Z" fill={EVIL} {...sw(4)} />
        <rect x={-140} y={-170} width={280} height={34} rx={10} fill="#3A1A5A" {...sw(5)} />
        {[-100, -50, 0, 50, 100].map((px) => <rect key={px} x={px - 12} y={-176} width={24} height={44} rx={4} fill="#E8A040" stroke={NAVY} strokeWidth={3} />)}
        {/* shoulder spikes */}
        {[-1, 1].map((d) => <g key={d}><path d={`M${d * 90} -380 Q${d * 190} -400 ${d * 180} -300 L${d * 110} -310 Z`} fill="#9AA0B8" {...sw(6)} />
          {[0, 1, 2].map((k) => <path key={k} d={`M${d * (120 + k * 24)} ${-370 + k * 10} l${d * 10} -40 l${d * 14} 36 Z`} fill="#EEE6D0" stroke={NAVY} strokeWidth={3} />)}</g>)}
        {/* small head with horns */}
        <g transform="translate(-10 -420)">
          {[-1, 1].map((d) => <path key={d} d={`M${d * 40} -30 Q${d * 90} -70 ${d * 70} -110 Q${d * 64} -70 ${d * 24} -50 Z`} fill="#EEE6D0" {...sw(5)} />)}
          <ellipse cx={0} cy={0} rx={64} ry={52} fill="url(#a7slime)" {...sw(6)} />
          <path d="M-46 -14 L-6 0 M46 -14 L6 0" stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
          <circle cx={-24} cy={8} r={10} fill={EVIL} stroke={NAVY} strokeWidth={3} /><circle cx={22} cy={8} r={10} fill={EVIL} stroke={NAVY} strokeWidth={3} />
          <path d="M-30 34 h60" stroke={NAVY} strokeWidth={6} /><path d="M-24 34 l6 -12 l6 12 M12 34 l6 -12 l6 12" fill="#fff" stroke={NAVY} strokeWidth={3} />
        </g>
        {/* cannon arm (front) */}
        <g transform={`translate(-120 -320) rotate(${74 + Math.sin(f / 5) * 3})`}>
          <rect x={-34} y={0} width={68} height={120} rx={28} fill="url(#a7slime)" {...sw(6)} />
          <g transform="translate(0 120)">
            <rect x={-50} y={0} width={100} height={140} rx={16} fill="#5A5E78" {...sw(6)} />
            {[0, 1, 2].map((k) => <rect key={k} x={-56} y={20 + k * 38} width={112} height={14} rx={5} fill="#9AA0B8" stroke={NAVY} strokeWidth={3} />)}
            <rect x={-30} y={140} width={60} height={60} rx={8} fill="#3A3C52" {...sw(5)} />
            <circle cx={0} cy={200} r={22} fill={NAVY} /><circle cx={0} cy={200} r={12} fill={EVIL} opacity={0.6 + 0.4 * Math.sin(f)} />
            {fire ? <circle cx={0} cy={230} r={60} fill="url(#a8red)" /> : null}
          </g>
        </g>
      </g>
      {hit > 0 ? <circle cx={0} cy={-260} r={200 * (1 + H)} fill="#FFE8A0" opacity={0.5 * (1 - H)} /> : null}
    </g>
  );
};
// the mech: a two-legged walker with a glass cockpit and an alien pilot. step = walk phase. boom 0..1 = it explodes.
export const Mech: React.FC<{f: number; x: number; walk?: boolean; fire?: boolean; boom?: number; s?: number; seed?: number}> = ({f, x, walk = false, fire = false, boom = 0, s = 1, seed = 0}) => {
  if (boom >= 1) return null;
  const B = ease(boom), ph = f * 0.22 + seed, st = walk ? Math.sin(ph) : 0, lift = walk ? Math.max(0, Math.cos(ph)) : 0;
  const bob = walk ? -Math.abs(Math.sin(ph)) * 16 : Math.sin(f / 10) * 3;
  const leg = (d: number) => {
    const fwd = d * st * 40, up = d > 0 ? lift * 30 : Math.max(0, -Math.cos(ph)) * 30 * (walk ? 1 : 0);
    return (
      <g transform={`translate(${d * 70} -320)`}>
        {/* thigh */}
        <path d={`M-30 0 L30 0 L${36 + fwd * 0.5} 150 L${-36 + fwd * 0.5} 150 Z`} fill="url(#a8mech)" {...sw(6)} />
        <rect x={-14 + fwd * 0.25} y={20} width={28} height={100} rx={8} fill="#9AA0B8" stroke={NAVY} strokeWidth={3} />
        {/* knee */}
        <circle cx={fwd * 0.5} cy={150} r={34} fill="#5A5E78" {...sw(6)} /><circle cx={fwd * 0.5} cy={150} r={14} fill={GOLD} stroke={NAVY} strokeWidth={4} />
        {/* shin (reverse-jointed) + piston */}
        <path d={`M${fwd * 0.5 - 30} 150 L${fwd * 0.5 + 30} 150 L${fwd + 26} ${300 - up} L${fwd - 26} ${300 - up} Z`} fill="url(#a8mech)" {...sw(6)} />
        <path d={`M${fwd * 0.5 + 40} 130 L${fwd + 40} ${260 - up}`} stroke="#C8CED8" strokeWidth={12} strokeLinecap="round" />
        <path d={`M${fwd * 0.5 + 40} 130 L${fwd * 0.75 + 40} ${195 - up / 2}`} stroke="#5A5E78" strokeWidth={18} strokeLinecap="round" />
        {/* foot: three claws */}
        <g transform={`translate(${fwd} ${310 - up})`}>
          <path d="M-60 0 L-40 -22 H40 L60 0 Z" fill="#3A3C52" {...sw(5)} />
          {[-50, 0, 50].map((cx) => <path key={cx} d={`M${cx - 12} 0 L${cx} 14 L${cx + 12} 0 Z`} fill="#9AA0B8" stroke={NAVY} strokeWidth={3} />)}
        </g>
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={190} ry={22} fill="#000" opacity={0.3} />
      <g opacity={1 - B} transform={`translate(${Math.sin(f * 3) * 12 * B} ${B * 60})`}>
        {leg(1)}
        <g transform={`translate(0 ${bob})`}>
          {/* hip */}
          <rect x={-120} y={-360} width={240} height={60} rx={20} fill="#5A5E78" {...sw(6)} />
          {[-80, 0, 80].map((hx) => <circle key={hx} cx={hx} cy={-330} r={10} fill="#9AA0B8" stroke={NAVY} strokeWidth={3} />)}
          {/* missile pod (back shoulder) */}
          <g transform="translate(110 -560)">
            <rect x={-50} y={-50} width={110} height={90} rx={12} fill="url(#a8mech)" {...sw(6)} />
            {[0, 1, 2].map((r) => [0, 1].map((c) => <g key={`${r}${c}`}><circle cx={-24 + r * 34} cy={-20 + c * 40} r={13} fill={NAVY} /><path d={`M${-24 + r * 34 - 6} ${-20 + c * 40} l6 -8 l6 8 Z`} fill="#E0303A" /></g>))}
          </g>
          {/* body shell */}
          <path d="M-150 -380 L-170 -560 Q-160 -640 -60 -650 L60 -650 Q160 -640 170 -560 L150 -380 Q0 -350 -150 -380 Z" fill="url(#a8mech)" {...sw(8)} />
          <path d="M-140 -400 Q0 -370 140 -400" stroke="#3A2458" strokeWidth={8} fill="none" />
          <path d="M-150 -560 Q-140 -620 -60 -630" stroke="#C8A0F0" strokeWidth={8} fill="none" strokeLinecap="round" />
          {[[-120, -440], [120, -440], [-130, -520], [130, -520]].map(([vx, vy], i) => <rect key={i} x={vx - 14} y={vy - 20} width={28} height={40} rx={4} fill="#3A2458" stroke={NAVY} strokeWidth={3} />)}
          {[0, 1, 2].map((k) => <path key={k} d={`M${-114 + k * 6} ${-436 + k * 10} h${20 - k * 4}`} stroke="#FF8A3A" strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(f + k)} />)}
          <path d="M-60 -400 h120 v-20 h-120 Z" fill={GOLD} {...sw(4)} />
          <text x={0} y={-404} textAnchor="middle" fontFamily="Lilita One" fontSize={20} fill={NAVY}>{`MK-${7 + seed}`}</text>
          {/* cockpit glass with the pilot */}
          <g transform="translate(-20 -540)">
            <path d="M-110 30 Q-110 -80 0 -86 Q110 -80 110 30 Z" fill="#1A0E2A" {...sw(6)} />
            <g transform="translate(0 10) scale(0.9)">
              <ellipse cx={0} cy={0} rx={56} ry={50} fill="url(#a7slime)" {...sw(5)} />
              <ellipse cx={-18} cy={-6} rx={15} ry={19} fill="#fff" stroke={NAVY} strokeWidth={4} /><circle cx={-24} cy={-2} r={7} fill={NAVY} />
              <ellipse cx={18} cy={-6} rx={15} ry={19} fill="#fff" stroke={NAVY} strokeWidth={4} /><circle cx={12} cy={-2} r={7} fill={NAVY} />
              <path d="M-36 -30 L-8 -20 M36 -30 L8 -20" stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
              <path d="M-20 26 q20 -10 40 0" stroke={NAVY} strokeWidth={5} fill="none" />
              {[-20, 20].map((ax) => <path key={ax} d={`M${ax} -46 q${ax * 0.4} -24 ${ax * 0.9} -30`} stroke={SLIME} strokeWidth={7} fill="none" />)}
            </g>
            {/* controls */}
            <path d="M-80 30 l20 -30 M80 30 l-20 -30" stroke="#9AA0B8" strokeWidth={8} strokeLinecap="round" />
            {[-50, -30, 30, 50].map((cx, i) => <circle key={cx} cx={cx} cy={20} r={5} fill={['#5AE07A', '#E0303A', LASER, GOLD][i]} opacity={0.5 + 0.5 * Math.sin(f / 2 + i)} />)}
            <path d="M-110 30 Q-110 -80 0 -86 Q110 -80 110 30 Z" fill="url(#a8glass)" stroke="#DDF6FF" strokeWidth={5} />
            <path d="M-80 -20 Q-70 -64 -20 -72" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
            <path d="M-110 30 Q0 50 110 30" stroke={NAVY} strokeWidth={6} fill="none" />
          </g>
          {/* head lamp + antenna */}
          <path d="M60 -650 L80 -720" stroke={NAVY} strokeWidth={6} /><circle cx={80} cy={-726} r={9} fill={EVIL} opacity={0.6 + 0.4 * Math.sin(f)} />
          {/* front arm: shoulder, upper arm, big twin cannon */}
          <g transform={`translate(-150 -560) rotate(${-8 + Math.sin(f / 7) * 3})`}>
            <circle r={50} fill="#5A5E78" {...sw(6)} /><circle r={22} fill={GOLD} stroke={NAVY} strokeWidth={4} />
            <path d="M-26 30 L26 30 L30 140 L-30 140 Z" fill="url(#a8mech)" {...sw(6)} />
            <g transform="translate(0 150) rotate(8) scale(-1 1)">
              <rect x={-40} y={-50} width={140} height={100} rx={18} fill="#3A3C52" {...sw(6)} />
              {[-24, 24].map((by) => <g key={by}><rect x={96} y={by - 12} width={110} height={24} rx={8} fill="#9AA0B8" {...sw(4)} /><rect x={196} y={by - 16} width={22} height={32} rx={5} fill="#5A5E78" {...sw(4)} />
                {fire && (f + (by > 0 ? 1 : 0)) % 4 < 2 ? <circle cx={236} cy={by} r={34} fill="url(#a8red)" /> : null}</g>)}
              <path d="M-20 -30 h90" stroke="#5A5E78" strokeWidth={6} /><circle cx={30} cy={20} r={10} fill={EVIL} opacity={0.6 + 0.4 * Math.sin(f / 2)} />
            </g>
          </g>
        </g>
        {leg(-1)}
      </g>
      {boom > 0 ? <g>
        <circle cx={0} cy={-420} r={120 + 380 * easeOut(boom)} fill="#FFE8A0" opacity={0.85 * (1 - boom)} />
        <circle cx={0} cy={-420} r={80 + 300 * easeOut(boom)} fill="#FF8A3A" opacity={0.7 * (1 - boom)} />
        {[...Array(12)].map((_, i) => { const a = rnd(i, 80 + seed) * Math.PI * 2, d = 520 * easeOut(boom); return (
          <g key={i} transform={`translate(${Math.cos(a) * d} ${-420 + Math.sin(a) * d + 700 * boom * boom}) rotate(${i * 40 + boom * 700})`} opacity={1 - boom}>
            <path d="M-34 -20 L30 -26 L36 20 L-24 26 Z" fill={i % 2 ? '#5A5E78' : '#7A4AB8'} {...sw(4)} /></g>); })}
      </g> : null}
    </g>
  );
};

// =====================================================================================================
// the two guns (drawn pointing right, grip at the origin) and their glass cases
// =====================================================================================================
export const FreezeRay: React.FC<{f: number; s?: number}> = ({f, s = 1}) => (
  <g transform={`scale(${s})`}>
    <circle cx={150} cy={-30} r={70} fill="url(#a8ice)" opacity={0.5 + 0.2 * Math.sin(f / 4)} />
    {/* grip + trigger guard */}
    <path d="M-30 0 L-10 0 L-2 70 Q-4 84 -18 84 L-40 84 Q-50 80 -48 70 Z" fill="#3A4A6A" {...sw(5)} />
    {[20, 36, 52].map((gy) => <path key={gy} d={`M-40 ${gy} h28`} stroke="#5A6A8A" strokeWidth={4} />)}
    <path d="M-6 10 Q14 36 34 10" stroke={NAVY} strokeWidth={6} fill="none" />
    {/* tank on the back */}
    <rect x={-90} y={-70} width={70} height={56} rx={26} fill="#DDF6FF" {...sw(5)} />
    <rect x={-80} y={-60} width={50} height={36} rx={16} fill={ICE} opacity={0.7 + 0.3 * Math.sin(f / 3)} />
    {[0, 1, 2].map((k) => <circle key={k} cx={-70 + k * 14} cy={-42 + ((f + k * 7) % 14) - 7} r={4} fill="#fff" />)}
    {/* body */}
    <path d="M-40 -60 h150 q20 0 24 20 l6 34 h-180 Z" fill="#E8F6FF" {...sw(6)} />
    <path d="M-34 -50 h140" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
    <rect x={-30} y={-26} width={150} height={26} rx={8} fill="#4AA8E0" {...sw(4)} />
    {[0, 1, 2, 3].map((k) => <rect key={k} x={-16 + k * 32} y={-22} width={16} height={18} rx={3} fill={ICE} opacity={0.5 + 0.5 * Math.sin(f / 2 + k)} />)}
    {/* coil rings around the barrel */}
    <rect x={120} y={-50} width={110} height={30} rx={10} fill="#BFD8EE" {...sw(5)} />
    {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={136 + k * 24} cy={-35} rx={9} ry={28} fill="#4AA8E0" {...sw(4)} />)}
    {/* snowflake emitter */}
    <g transform={`translate(246 -35) rotate(${f * 3})`}>
      <circle r={26} fill="#E8F6FF" {...sw(5)} />
      {[0, 60, 120].map((a) => <path key={a} d="M-18 0 H18 M12 -6 L18 0 L12 6 M-12 -6 L-18 0 L-12 6" stroke="#4AA8E0" strokeWidth={4} fill="none" transform={`rotate(${a})`} />)}
    </g>
    {/* frost crystals on the body */}
    {[[10, -60], [80, -60], [200, -52]].map(([cx, cy], i) => <path key={i} d={`M${cx} ${cy} l8 -16 l8 16 M${cx + 4} ${cy - 8} h8`} stroke="#FFFFFF" strokeWidth={4} fill="none" />)}
  </g>
);
export const LightningGun: React.FC<{f: number; s?: number}> = ({f, s = 1}) => {
  const z = (k: number) => [...Array(6)].map((_, i) => `${i ? 'L' : 'M'}${226 + i * 14} ${-40 + (i % 2 ? -1 : 1) * (8 + 6 * Math.sin(f * 2 + i + k))}`).join(' ');
  return (
    <g transform={`scale(${s})`}>
      <circle cx={160} cy={-40} r={74} fill="url(#a8volt)" opacity={0.5 + 0.25 * Math.sin(f / 2)} />
      <path d="M-30 0 L-10 0 L-2 70 Q-4 84 -18 84 L-40 84 Q-50 80 -48 70 Z" fill="#4A3A2A" {...sw(5)} />
      {[20, 36, 52].map((gy) => <path key={gy} d={`M-40 ${gy} h28`} stroke="#6A5A3A" strokeWidth={4} />)}
      <path d="M-6 10 Q14 36 34 10" stroke={NAVY} strokeWidth={6} fill="none" />
      {/* battery pack */}
      <rect x={-96} y={-80} width={66} height={70} rx={10} fill="#3A3C52" {...sw(5)} />
      {[0, 1, 2].map((k) => <rect key={k} x={-88} y={-70 + k * 20} width={50} height={14} rx={3} fill={VOLT} opacity={k <= (f / 6) % 3 ? 1 : 0.25} />)}
      <path d="M-66 -84 v-14 M-56 -84 v-14" stroke={NAVY} strokeWidth={6} />
      {/* body: black and yellow hazard */}
      <path d="M-36 -70 h140 q24 0 28 24 l6 40 h-174 Z" fill="#2E2E3E" {...sw(6)} />
      <clipPath id="a8haz"><path d="M-30 -40 h150 v26 h-150 Z" /></clipPath>
      <g clipPath="url(#a8haz)">{[...Array(10)].map((_, k) => <path key={k} d={`M${-40 + k * 20} -14 l20 -26 h10 l-20 26 Z`} fill={VOLT} />)}</g>
      <path d="M-30 -40 h150 v26 h-150 Z" fill="none" stroke={NAVY} strokeWidth={4} />
      <path d="M-28 -60 h120" stroke="#5A5A6E" strokeWidth={6} strokeLinecap="round" />
      {/* tesla prongs */}
      <rect x={124} y={-56} width={70} height={34} rx={8} fill="#5A5E78" {...sw(5)} />
      {[-1, 1].map((d) => <g key={d}><path d={`M190 ${-40 + d * 10} L228 ${-40 + d * 26}`} stroke="#B87333" strokeWidth={10} strokeLinecap="round" /><path d={`M190 ${-40 + d * 10} L228 ${-40 + d * 26}`} stroke={NAVY} strokeWidth={2} />
        <circle cx={230} cy={-40 + d * 26} r={9} fill={VOLT} stroke={NAVY} strokeWidth={3} /></g>)}
      {/* the arc between the prongs */}
      <path d={z(0)} stroke="#FFFFFF" strokeWidth={4} fill="none" /><path d={z(3)} stroke={VOLT} strokeWidth={6} fill="none" opacity={0.7} />
      {/* bolt decal */}
      <path d="M40 -66 l-14 22 h14 l-10 20" stroke={VOLT} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g>
  );
};
// a glass case on a pedestal. side: 'A' (freeze) or 'B' (lightning). open 0..1 lifts the glass. vapor 0..1 vaporises the case + gun.
export const GlassCase: React.FC<{f: number; x: number; side: 'A' | 'B'; open?: number; vapor?: number; s?: number}> = ({f, x, side, open = 0, vapor = 0, s = 1}) => {
  if (vapor >= 1) return null;
  const col = side === 'A' ? ICE : VOLT, V = ease(vapor), O = ease(open);
  const fl = Math.sin(f / 9 + (side === 'A' ? 0 : 2)) * 8;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
      <g opacity={1 - V}>
        {/* pedestal */}
        <path d="M-150 0 h300 l-20 -30 h-260 Z" fill="#5A3A80" {...sw(5)} />
        <rect x={-120} y={-230} width={240} height={200} fill="url(#a8stone)" {...sw(6)} />
        <rect x={-136} y={-256} width={272} height={30} rx={6} fill="#7A5AA8" {...sw(5)} />
        <path d="M-136 -242 h272" stroke={GOLD} strokeWidth={4} />
        <path d="M-100 -210 V-50 M100 -210 V-50" stroke="#3A2458" strokeWidth={5} />
        {/* emblem plate + name */}
        <circle cx={0} cy={-150} r={52} fill={col} opacity={0.25} />
        <circle cx={0} cy={-150} r={42} fill="url(#a8gold)" {...sw(6)} />
        {/* emblem: a snowflake for the freeze ray, a bolt for the lightning gun (no A/B: viewers comment the gun's name) */}
        {side === 'A' ? <g transform="translate(0 -150)">
          {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -28 V28" stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
            <path d="M-9 -20 L0 -11 L9 -20 M-9 20 L0 11 L9 20" stroke={NAVY} strokeWidth={5} fill="none" strokeLinecap="round" /></g>)}
          <circle r={6} fill={ICE} stroke={NAVY} strokeWidth={3} />
        </g> : <path d="M6 -184 L-18 -146 L-2 -146 L-10 -114 L18 -156 L2 -156 Z" fill={VOLT} stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />}
        <rect x={-128} y={-92} width={256} height={50} rx={10} fill="#1A0E2A" stroke={col} strokeWidth={5} />
        <text x={0} y={-55} textAnchor="middle" fontFamily="Lilita One" fontSize={34} fill={col}>{side === 'A' ? 'FREEZE RAY' : 'LIGHTNING GUN'}</text>
        {/* glow inside the case */}
        <ellipse cx={0} cy={-266} rx={110} ry={16} fill={col} opacity={0.5} />
        <path d={`M-110 -266 L-90 -600 L90 -600 L110 -266 Z`} fill={col} opacity={0.08 + 0.04 * Math.sin(f / 3)} />
        {/* the gun, floating and turning slightly */}
        <g transform={`translate(-82 ${-410 + fl - O * 30}) rotate(${-14 + Math.sin(f / 14) * 4}) scale(0.68)`}>
          {side === 'A' ? <FreezeRay f={f} /> : <LightningGun f={f} />}
        </g>
        {/* glass box (lifts when opened) */}
        <g transform={`translate(0 ${-O * 420})`} opacity={1 - O * 0.7}>
          <rect x={-124} y={-610} width={248} height={346} rx={10} fill="url(#a8glass)" stroke="#DDF6FF" strokeWidth={6} />
          <rect x={-136} y={-628} width={272} height={26} rx={8} fill="#7A5AA8" {...sw(5)} />
          <path d="M-136 -615 h272" stroke={GOLD} strokeWidth={4} />
          <path d="M-96 -580 L-96 -300" stroke="#FFFFFF" strokeWidth={10} opacity={0.5} strokeLinecap="round" />
          <path d="M-76 -580 L-76 -420" stroke="#FFFFFF" strokeWidth={5} opacity={0.4} strokeLinecap="round" />
          <path d={`M${-124 + ((f * 6) % 400)} -610 l-60 346`} stroke="#FFFFFF" strokeWidth={14} opacity={0.12} />
          {[-1, 1].map((d) => <circle key={d} cx={d * 110} cy={-596} r={6} fill="#9AA0B8" stroke={NAVY} strokeWidth={2} />)}
        </g>
      </g>
      {/* vaporise: the case dissolves into glowing pixels that blow upward, with a flash */}
      {vapor > 0 ? <g>
        <circle cx={0} cy={-380} r={160 + 260 * easeOut(vapor)} fill={side === 'A' ? 'url(#a8ice)' : 'url(#a8volt)'} opacity={1 - V} />
        <circle cx={0} cy={-380} r={300 * (1 - V)} fill="#FFFFFF" opacity={0.6 * (1 - vapor) * (vapor < 0.2 ? vapor * 5 : 1)} />
        {[...Array(40)].map((_, i) => { const px = (rnd(i, 90) - 0.5) * 260, py = -40 - rnd(i, 91) * 560, d = easeOut(clamp01(vapor * 1.4 - rnd(i, 92) * 0.4));
          return <rect key={i} x={px + (rnd(i, 93) - 0.5) * 300 * d} y={py - 400 * d} width={14} height={14} fill={i % 3 ? col : '#FFFFFF'} opacity={(1 - d) * (d > 0 ? 1 : 0)} transform={`rotate(${i * 30 + d * 300} ${px} ${py})`} />; })}
      </g> : null}
    </g>
  );
};
// the doors of the king's lair: huge, carved, with the king's face, and a hanging plaque
export const LairGate: React.FC<{f: number; x: number; plaque?: number}> = ({f, x, plaque = 0}) => {
  const W = 560, H = 800, top = GROUND - H;
  return (
    <g>
      <path d={`M${x - W / 2 - 110} ${GROUND} V${top + 40} Q${x} ${top - 240} ${x + W / 2 + 110} ${top + 40} V${GROUND} Z`} fill="#3A1A4A" {...sw(8)} />
      <path d={`M${x - W / 2 - 80} ${GROUND} V${top + 50} Q${x} ${top - 190} ${x + W / 2 + 80} ${top + 50} V${GROUND}`} fill="none" stroke={GOLD} strokeWidth={10} />
      {/* skull + spike trim around the arch */}
      {[...Array(9)].map((_, i) => { const a = Math.PI * (0.1 + 0.8 * (i / 8)), px = x - Math.cos(a) * (W / 2 + 96), py = top + 40 - Math.sin(a) * 200;
        return <g key={i} transform={`translate(${px} ${py}) rotate(${90 - (a * 180) / Math.PI})`}><path d="M-14 0 L0 -40 L14 0 Z" fill="#EEE6D0" {...sw(4)} /></g>; })}
      {/* red glow under the doors */}
      <rect x={x - W / 2} y={GROUND - 20} width={W} height={20} fill="#FF2A4A" opacity={0.6 + 0.3 * Math.sin(f / 3)} />
      <ellipse cx={x} cy={GROUND} rx={W / 2 + 60} ry={40} fill="url(#a8red)" />
      {/* the doors */}
      {[-1, 1].map((d) => <g key={d}>
        <path d={`M${x} ${GROUND} V${top + 30} ${d < 0 ? `Q${x - W / 4} ${top - 40} ${x - W / 2} ${top + 60}` : `Q${x + W / 4} ${top - 40} ${x + W / 2} ${top + 60}`} V${GROUND} Z`} fill="#5A1A3A" {...sw(7)} />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={d < 0 ? x - W / 2 + 30 : x + 30} y={top + 140 + k * 160} width={W / 2 - 60} height={130} rx={10} fill="#6A2A4A" stroke="#3A0E2A" strokeWidth={5} />)}
        {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${d < 0 ? x - W / 2 : x} ${top + 120 + k * 160} h${W / 2}`} stroke={GOLD} strokeWidth={8} />)}
        {[0, 1, 2, 3, 4].map((k) => [0, 1, 2].map((j) => <circle key={`${k}${j}`} cx={(d < 0 ? x - W / 2 : x) + 40 + j * (W / 2 - 80) / 2} cy={top + 120 + k * 160} r={9} fill={GOLD} stroke={NAVY} strokeWidth={3} />))}
        {/* ring knockers */}
        <g transform={`translate(${x + d * 70} ${GROUND - 380})`}><circle r={46} fill="none" stroke={GOLD} strokeWidth={12} /><circle r={46} fill="none" stroke={NAVY} strokeWidth={3} /><circle cy={-46} r={16} fill={GOLD} {...sw(4)} /></g>
      </g>)}
      {/* the king's face over the doors */}
      <g transform={`translate(${x} ${top + 80})`}>
        <ellipse rx={130} ry={110} fill="#7A2A6A" {...sw(7)} />
        <path d="M-120 -60 l30 -90 l30 60 l30 -90 l30 70 l30 -70 l30 90 l30 -60 l30 90 Z" fill="url(#a8gold)" {...sw(6)} transform="translate(-30 0) scale(1.1 1)" />
        {[-50, 0, 50].map((ex, i) => <g key={i}><ellipse cx={ex} cy={i === 1 ? -14 : 10} rx={22} ry={28} fill="#FFF6C8" {...sw(4)} /><circle cx={ex} cy={(i === 1 ? -10 : 14)} r={11} fill={EVIL} /><circle cx={ex} cy={(i === 1 ? -10 : 14)} r={18} fill="url(#a8red)" opacity={0.5 + 0.5 * Math.sin(f / 3 + i)} /></g>)}
        <path d="M-60 60 Q0 90 60 60 L50 78 Q0 100 -50 78 Z" fill="#3A0E2A" {...sw(4)} />
        {[-40, -20, 0, 20, 40].map((tx) => <path key={tx} d={`M${tx - 8} 64 l8 14 l8 -14`} fill="#fff" stroke={NAVY} strokeWidth={2} />)}
      </g>
      {/* hanging plaque */}
      {plaque > 0 ? <g transform={`translate(${x} ${top + 170 - 200 * (1 - easeOut(plaque))}) scale(0.9) rotate(${Math.sin(f / 10) * 2})`} opacity={clamp01(plaque * 3)}>
        <path d="M-200 -70 L-260 -320 M200 -70 L260 -320" stroke="#9AA0B8" strokeWidth={8} fill="none" strokeDasharray="14 6" />
        <rect x={-330} y={-70} width={660} height={140} rx={16} fill="#2A1640" {...sw(7)} />
        <rect x={-314} y={-54} width={628} height={108} rx={10} fill="none" stroke={GOLD} strokeWidth={5} />
        <text x={0} y={-6} textAnchor="middle" fontFamily="Lilita One" fontSize={50} fill="#FFD84A" stroke={NAVY} strokeWidth={8} paintOrder="stroke">CHOOSE ONE.</text>
        <text x={0} y={48} textAnchor="middle" fontFamily="Lilita One" fontSize={50} fill="#FF6A7A" stroke={NAVY} strokeWidth={8} paintOrder="stroke">LOSE THE OTHER.</text>
      </g> : null}
    </g>
  );
};

// =====================================================================================================
// ep 8 v2 (9 Dec): cover, turrets, missiles. Stefan: the fight should have dives, explosions and hiding behind pillars.
// =====================================================================================================
// ceiling laser turret: mount, arm, swivel head, twin barrels, lens. on 1 = armed (red lens + laser sight to `aim`), 0 = powered down.
export const Turret: React.FC<{f: number; x: number; y: number; aim: [number, number]; on?: number; flip?: boolean}> = ({f, x, y, aim, on = 1, flip = false}) => {
  const hx = x, hy = y + 120;
  const a = (Math.atan2(aim[1] - hy, aim[0] - hx) * 180) / Math.PI;
  const rot = lerp(flip ? 135 : 45, a + Math.sin(f / 5) * 1.5, on) + (1 - on) * 40;
  const lens = on > 0.5 ? EVIL : '#5AE07A';
  return (
    <g>
      {on > 0.05 ? <g opacity={on}>
        <path d={`M${hx + Math.cos((rot * Math.PI) / 180) * 120} ${hy + Math.sin((rot * Math.PI) / 180) * 120} L${aim[0]} ${aim[1]}`} stroke={EVIL} strokeWidth={9} opacity={0.7 + 0.25 * Math.sin(f / 2)} />
        <path d={`M${hx + Math.cos((rot * Math.PI) / 180) * 120} ${hy + Math.sin((rot * Math.PI) / 180) * 120} L${aim[0]} ${aim[1]}`} stroke="#FFC8C8" strokeWidth={1.5} />
        <circle cx={aim[0]} cy={aim[1]} r={14 + 3 * Math.sin(f)} fill={EVIL} opacity={0.5} /><circle cx={aim[0]} cy={aim[1]} r={6} fill="#FFE0E0" />
      </g> : null}
      {/* ceiling mount */}
      <rect x={x - 70} y={y - 10} width={140} height={34} rx={6} fill="#3A3C52" {...sw(5)} />
      {[-50, -17, 17, 50].map((bx) => <circle key={bx} cx={x + bx} cy={y + 7} r={5} fill="#9AA0B8" stroke={NAVY} strokeWidth={2} />)}
      <path d={`M${x - 40} ${y + 24} L${x - 24} ${y + 84} H${x + 24} L${x + 40} ${y + 24} Z`} fill="url(#a8door)" {...sw(5)} />
      <path d={`M${x - 30} ${y + 40} h60 M${x - 26} ${y + 58} h52`} stroke="#9AA0B8" strokeWidth={3} />
      {[0, 1, 2].map((k) => <circle key={k} cx={x - 14 + k * 14} cy={y + 72} r={4} fill={k === 1 ? lens : '#FFB04A'} opacity={0.5 + 0.5 * Math.sin(f / 3 + k)} />)}
      {/* swivel head */}
      <g transform={`translate(${hx} ${hy}) rotate(${rot})`}>
        <rect x={-50} y={-44} width={110} height={88} rx={22} fill="url(#a8mech)" {...sw(6)} />
        <path d="M-40 -30 Q0 -44 46 -30" stroke="#C8A0F0" strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={-30} y={22} width={60} height={12} rx={4} fill="#3A2458" />
        {[-16, 16].map((by) => <g key={by}><rect x={56} y={by - 9} width={66} height={18} rx={6} fill="#9AA0B8" {...sw(4)} /><rect x={112} y={by - 12} width={14} height={24} rx={3} fill="#5A5E78" {...sw(3)} /></g>)}
        <circle cx={18} cy={0} r={20} fill={NAVY} /><circle cx={18} cy={0} r={13} fill={lens} /><circle cx={13} cy={-5} r={5} fill="#FFFFFF" opacity={0.8} />
        <circle cx={-28} cy={0} r={10} fill="#5A5E78" stroke={NAVY} strokeWidth={3} />
      </g>
      <circle cx={hx} cy={hy} r={16} fill={GOLD} stroke={NAVY} strokeWidth={4} />
    </g>
  );
};

// a palace pillar that can be blown in half. t 0 = whole; t > 0 the top half topples away to the right and smashes.
export const BreakPillar: React.FC<{x: number; t?: number; h?: number; id: string}> = ({x, t = 0, h = 900, id}) => {
  const cut = GROUND - 420;
  if (t <= 0) return <Pillar x={x} h={h} />;
  const T = clamp01(t), r = 95 * T * T, drop = 380 * T * T;
  const jag = `M${x - 90} ${cut + 10} L${x - 50} ${cut - 18} L${x - 20} ${cut + 14} L${x + 10} ${cut - 24} L${x + 40} ${cut + 6} L${x + 90} ${cut - 14}`;
  return (
    <g>
      <clipPath id={`${id}lo`}><path d={`${jag} V${GROUND + 10} H${x - 90} Z`} /></clipPath>
      <clipPath id={`${id}hi`}><path d={`${jag} V${GROUND - h - 40} H${x - 90} Z`} /></clipPath>
      <g clipPath={`url(#${id}lo)`}><Pillar x={x} h={h} /></g>
      <path d={jag.replace(`M${x - 90}`, `M${x - 64}`).replace(`L${x + 90}`, `L${x + 64}`)} stroke="#2A1640" strokeWidth={7} fill="none" />
      <path d={`M${x - 30} ${cut + 10} l12 60 l-14 40 M${x + 20} ${cut} l-10 70`} stroke="#2A1640" strokeWidth={4} fill="none" />
      {T < 1 ? <g transform={`translate(${x + 64} ${cut}) rotate(${r}) translate(${-x - 64} ${-cut}) translate(${220 * T} ${drop})`} opacity={1 - Math.max(0, T - 0.8) * 5}>
        <g clipPath={`url(#${id}hi)`}><Pillar x={x} h={h} /></g>
      </g> : null}
      {/* chunks */}
      {[...Array(10)].map((_, i) => { const a = -Math.PI * (0.15 + 0.7 * rnd(i, 61)), d = 60 + 340 * easeOut(T);
        return <path key={i} d="M-18 -12 L14 -16 L20 10 L-12 16 Z" fill={i % 3 ? '#6A4A94' : '#7A5AA8'} {...sw(3)}
          transform={`translate(${x + Math.cos(a) * d * (i % 2 ? 1 : -0.6)} ${cut + Math.sin(a) * d + 900 * T * T}) rotate(${T * 500 * (i % 2 ? 1 : -1)}) scale(${0.6 + rnd(i, 62)})`} opacity={1 - T * 0.7} />; })}
    </g>
  );
};

// a toppled statue plinth used as cover: stone block with gold trim and the king's sigil, the statue's gold head lying beside it,
// rubble at its foot, laser scorch marks. boom 0..1 blows it apart.
export const Barricade: React.FC<{f: number; x: number; boom?: number; scorch?: number}> = ({f, x, boom = 0, scorch = 0}) => {
  const W = 340, H = 270, top = GROUND - H, B = easeOut(clamp01(boom));
  if (boom >= 1) return (
    <g>{[...Array(7)].map((_, i) => <path key={i} d={`M${x - 160 + i * 52} ${GROUND} l12 -30 l26 -8 l14 38 Z`} fill={i % 2 ? '#5A3A80' : '#6A4A94'} {...sw(3)} />)}</g>
  );
  const piece = (i: number, el: React.ReactNode) => {
    if (boom <= 0) return el;
    const a = -Math.PI * (0.2 + 0.6 * rnd(i, 70)), d = 520 * B;
    return <g transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d + 1100 * boom * boom}) rotate(${boom * 300 * (i % 2 ? 1 : -1)} ${x} ${top + H / 2})`} opacity={1 - boom}>{el}</g>;
  };
  return (
    <g>
      <ellipse cx={x} cy={GROUND + 8} rx={W / 2 + 30} ry={20} fill="#000" opacity={0.3 * (1 - B)} />
      {piece(0, <g>
        <path d={`M${x - W / 2} ${GROUND} V${top + 24} L${x - W / 2 + 24} ${top} H${x + W / 2 - 40} L${x + W / 2} ${top + 30} V${GROUND} Z`} fill="url(#a8stone)" {...sw(7)} />
        <path d={`M${x - W / 2 + 14} ${top + 34} H${x + W / 2 - 14}`} stroke={GOLD} strokeWidth={7} />
        <path d={`M${x - W / 2 + 14} ${GROUND - 34} H${x + W / 2 - 14}`} stroke={GOLD} strokeWidth={7} />
        <rect x={x - W / 2 + 34} y={top + 56} width={W - 68} height={H - 110} rx={10} fill="#4A3270" stroke="#2A1640" strokeWidth={5} />
        <path d={`M${x - 40} ${top + 130} l14 -34 l14 22 l12 -30 l12 30 l14 -22 l14 34 Z`} fill={GOLD} {...sw(4)} />
        {[-24, 0, 24].map((ex, i) => <g key={i}><ellipse cx={x + ex + 2} cy={top + 156} rx={10} ry={13} fill="#FFF6C8" stroke={NAVY} strokeWidth={3} /><circle cx={x + ex + 2} cy={top + 158} r={4} fill={EVIL} /></g>)}
        <path d={`M${x - W / 2 + 40} ${top + 8} l30 50 l-10 40 M${x + 90} ${top + 60} l20 40 l-16 30`} stroke="#2A1640" strokeWidth={4} fill="none" />
        <path d={`M${x - W / 2 + 6} ${top + 40} V${GROUND - 40}`} stroke="#8A6AB8" strokeWidth={8} opacity={0.5} />
        {[0, 1, 2].map((k) => <ellipse key={k} cx={x + 60 - k * 90} cy={top + 80 + k * 50} rx={22 * scorch} ry={16 * scorch} fill="#1A0E2A" opacity={0.7} />)}
      </g>)}
      {/* the fallen statue head (gold bust, crown) on top */}
      {piece(1, <g transform={`translate(${x + 90} ${top - 50}) rotate(${-18 + Math.sin(f / 20) * 0.5})`}>
        <ellipse cx={0} cy={0} rx={62} ry={56} fill="url(#a8gold)" {...sw(6)} />
        <path d="M-44 -40 l10 -40 l18 24 l16 -34 l16 34 l18 -24 l10 40 Z" fill="url(#a8gold)" {...sw(5)} />
        {[-30, 0, 30].map((cx) => <circle key={cx} cx={cx} cy={-64} r={6} fill={EVIL} stroke={NAVY} strokeWidth={2} />)}
        {[-22, 0, 22].map((ex, i) => <ellipse key={i} cx={ex} cy={-4 + (i === 1 ? -6 : 0)} rx={9} ry={12} fill="#C88A1A" stroke={NAVY} strokeWidth={3} />)}
        <path d="M-20 30 q20 10 40 0" stroke={NAVY} strokeWidth={5} fill="none" />
        <path d="M-40 -16 Q-30 -40 -6 -44" stroke="#FFF6C8" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d="M30 20 l18 26 l-8 16" stroke={NAVY} strokeWidth={4} fill="none" />
      </g>)}
      {/* rubble */}
      {[...Array(6)].map((_, i) => piece(2 + i, <path key={i} d={`M${x - W / 2 - 50 + i * 80} ${GROUND} l10 -${18 + (i % 3) * 8} l${20 + (i % 2) * 8} -6 l12 ${24 + (i % 3) * 8} Z`} fill={i % 2 ? '#5A3A80' : '#7A5AA8'} {...sw(3)} />))}
      {boom > 0 && boom < 1 ? <g>
        <circle cx={x} cy={top + 120} r={120 + 380 * B} fill="#FFE8A0" opacity={0.8 * (1 - boom)} />
        <circle cx={x} cy={top + 120} r={80 + 260 * B} fill="#FF8A3A" opacity={0.7 * (1 - boom)} />
      </g> : null}
    </g>
  );
};

// a mech missile flying along angle ang (deg), nose at (x, y): red nose cone, body bands, fins, flame and a smoke trail.
export const Missile: React.FC<{f: number; x: number; y: number; ang: number; trail?: number}> = ({f, x, y, ang, trail = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    {[...Array(6)].map((_, i) => <circle key={i} cx={-110 - i * 46} cy={Math.sin(f + i) * 6} r={18 + i * 7} fill="url(#a7smoke)" opacity={(0.8 - i * 0.12) * trail} />)}
    <path d={`M-92 0 L-150 ${-14 + Math.sin(f * 3) * 4} L-130 0 L-150 ${14 - Math.sin(f * 3) * 4} Z`} fill="#FFB04A" />
    <path d="M-92 0 L-124 -7 L-118 0 L-124 7 Z" fill="#FFF6C8" />
    <path d="M-92 -16 H-10 L30 0 L-10 16 H-92 Z" fill="#C8CED8" {...sw(5)} />
    <path d="M-10 -16 L30 0 L-10 16 Z" fill="#E0303A" {...sw(4)} />
    {[-70, -44].map((bx) => <rect key={bx} x={bx} y={-16} width={10} height={32} fill="#5A5E78" />)}
    <path d="M-92 -16 L-104 -34 L-74 -16 Z M-92 16 L-104 34 L-74 16 Z" fill="#7A4AB8" {...sw(4)} />
    <path d="M-80 -8 H-20" stroke="#FFFFFF" strokeWidth={4} opacity={0.7} strokeLinecap="round" />
  </g>
);

// dust and grit shaken loose from the ceiling (mech footsteps). k 0..1 = how hard it's shaking.
export const CeilingDust: React.FC<{f: number; k: number}> = ({f, k}) => k <= 0 ? null : (
  <g opacity={k}>{[...Array(26)].map((_, i) => { const x = rnd(i, 91) * 1080, sp = 14 + rnd(i, 92) * 18, y = ((f * sp + rnd(i, 93) * 1900) % 1900);
    return <g key={i}><circle cx={x + Math.sin(f / 6 + i) * 8} cy={y} r={3 + rnd(i, 94) * 6} fill="#C8B0E0" opacity={0.7} />
      {i % 4 === 0 ? <path d={`M${x} ${y - 20} l0 -${30 + 40 * rnd(i, 95)}`} stroke="#C8B0E0" strokeWidth={3} opacity={0.4} /> : null}</g>; })}</g>
);
