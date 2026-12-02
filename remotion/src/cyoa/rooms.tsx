// Comment Quest rooms: the treasure room and the dragon's lair (with the dragon). SVG, sticker outlines.
import React from 'react';
import {NAVY, clamp01, ease} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {GOLD} from './kit';

const Torch: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => {
  const fl = 1 + 0.12 * Math.sin(f * 1.3 + x) + 0.08 * Math.sin(f * 2.7 + 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={130 * fl} fill="#FFB347" opacity={0.22} filter="url(#blur)" />
      <rect x={-12} y={0} width={24} height={70} rx={6} fill="#6B4423" {...OL} strokeWidth={4} />
      <path d={`M-30 0 Q-34 -40 0 ${-78 * fl} Q34 -40 30 0 Z`} fill="#FF8A2B" {...OL} strokeWidth={4} />
      <path d={`M-14 -4 Q-14 -28 0 ${-48 * fl} Q14 -28 14 -4 Z`} fill="#FFE07A" />
    </g>
  );
};

const Bricks: React.FC<{top: number; bottom: number; cols: string[]; mortar: string; seed: number}> = ({top, bottom, cols, mortar, seed}) => {
  const rows = Math.ceil((bottom - top) / 62);
  return (
    <g>
      <rect x={0} y={top} width={1080} height={bottom - top} fill={mortar} />
      {[...Array(rows)].map((_, r) => [...Array(11)].map((_, i) => (
        <rect key={`${r}_${i}`} x={i * 120 - (r % 2 ? 60 : 0) + 2} y={top + r * 62 + 2} width={116} height={58} rx={7}
          fill={cols[Math.floor(rnd(r * 17 + i, seed) * cols.length)]} />
      )))}
    </g>
  );
};

const Floor: React.FC<{top: string; fill: string; tile: string}> = ({top, fill, tile}) => (
  <g>
    <rect x={0} y={GROUND} width={1080} height={1920 - GROUND} fill={fill} />
    {[...Array(6)].map((_, r) => [...Array(10)].map((_, i) => (
      <rect key={`${r}_${i}`} x={i * 120 - (r % 2) * 60} y={GROUND + 60 + r * 120} width={112} height={112} rx={14} fill={tile} opacity={0.55} />
    )))}
    <rect x={0} y={GROUND - 6} width={1080} height={40} fill={top} stroke={NAVY} strokeWidth={6} />
  </g>
);

const CoinPile: React.FC<{x: number; w: number; h: number; f: number; seed: number}> = ({x, w, h, f, seed}) => (
  <g>
    <path d={`M${x - w / 2} ${GROUND} Q${x - w / 4} ${GROUND - h} ${x} ${GROUND - h} Q${x + w / 4} ${GROUND - h} ${x + w / 2} ${GROUND} Z`} fill="#F2B425" {...OL} />
    {[...Array(Math.round(w / 9))].map((_, i) => {
      const u = rnd(i, seed) - 0.5, v = rnd(i, seed + 1);
      const cx = x + u * w * 0.85, top = GROUND - h * (1 - Math.pow(Math.abs(u) * 2, 2) * 0.9);
      const cy = top + v * (GROUND - top) * 0.8 + 12;
      return <ellipse key={i} cx={cx} cy={cy} rx={17} ry={10} fill={GOLD} stroke="#B8860B" strokeWidth={3} />;
    })}
    {[0, 1, 2].map((k) => { // twinkles
      const t = (f + k * 23 + seed * 7) % 40 / 40; const s = Math.sin(t * Math.PI);
      const cx = x + (rnd(k, seed + 5) - 0.5) * w * 0.6, cy = GROUND - h * (0.3 + rnd(k, seed + 6) * 0.5);
      return <path key={`t${k}`} d={`M${cx} ${cy - 22 * s} L${cx + 6 * s} ${cy} L${cx} ${cy + 22 * s} L${cx - 6 * s} ${cy} Z`} fill="#FFFDE8" />;
    })}
  </g>
);

// ---------- treasure room
export const TREASURE = {stone: 300, stand: 600, pile: 860};
export const TreasureRoom: React.FC<{f: number; swordTaken: number; armourTaken: number; goldTaken: number}> = ({f, swordTaken, armourTaken, goldTaken}) => (
  <g>
    <defs>
      <linearGradient id="trWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#231D3A" /><stop offset="1" stopColor="#3E3660" /></linearGradient>
      <radialGradient id="trGlow" cx="0.8" cy="0.62" r="0.6"><stop offset="0" stopColor="#FFC94A" stopOpacity="0.55" /><stop offset="1" stopColor="#FFC94A" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#trWall)" />
    <Bricks top={520} bottom={GROUND} cols={['#4E4672', '#554D7B', '#48406A']} mortar="#2C2648" seed={3} />
    {/* arches along the back wall */}
    {[180, 540, 900].map((x) => <path key={x} d={`M${x - 120} 1180 V700 A120 120 0 0 1 ${x + 120} 700 V1180`} fill="#2A2347" opacity={0.65} />)}
    {[380, 720].map((x) => ( // banners
      <g key={x}>
        <rect x={x - 6} y={560} width={12} height={26} fill="#6B4423" />
        <path d={`M${x - 60} 580 H${x + 60} V800 L${x} 760 L${x - 60} 800 Z`} fill="#C9404A" {...OL} />
        <path d={`M${x} 640 l22 26 l-22 26 l-22 -26 Z`} fill={GOLD} {...OL} strokeWidth={4} />
      </g>
    ))}
    <Torch x={180} y={820} f={f} /><Torch x={900} y={820} f={f} /><Torch x={540} y={760} f={f} s={0.8} />
    <rect width={1080} height={1920} fill="url(#trGlow)" />
    <Floor top="#7A7096" fill="#3B3552" tile="#4A4266" />
    {/* sword in the stone */}
    <g transform={`translate(${TREASURE.stone} ${GROUND})`}>
      <ellipse cx={0} cy={-60} rx={120} ry={90} fill="#FFF1B0" opacity={0.35 * (1 - swordTaken)} filter="url(#blur)" />
      <path d="M-80 0 Q-90 -70 -40 -86 Q0 -100 46 -84 Q92 -66 82 0 Z" fill="#8C86A3" {...OL} />
      <path d="M-50 -60 Q-20 -76 20 -70" fill="none" stroke="#B4AECB" strokeWidth={6} />
      {swordTaken < 1 ? (
        <g transform={`translate(0 ${-80 - 140 * ease(swordTaken)})`} opacity={1 - clamp01(swordTaken * 1.5 - 0.5)}>
          <path d="M-11 0 L-11 -150 L11 -150 L11 0 Z" fill="#E8EEF6" {...OL} strokeWidth={5} />
          <rect x={-34} y={-164} width={68} height={16} rx={6} fill={GOLD} {...OL} strokeWidth={4} />
          <rect x={-8} y={-208} width={16} height={46} rx={4} fill="#6B4423" {...OL} strokeWidth={4} />
          <circle cx={0} cy={-214} r={11} fill={GOLD} {...OL} strokeWidth={4} />
        </g>
      ) : null}
    </g>
    {/* armour stand */}
    <g transform={`translate(${TREASURE.stand} ${GROUND})`}>
      <rect x={-8} y={-300} width={16} height={300} fill="#6B4423" {...OL} strokeWidth={5} />
      <rect x={-60} y={-14} width={120} height={18} rx={6} fill="#6B4423" {...OL} strokeWidth={5} />
      <rect x={-70} y={-292} width={140} height={14} rx={6} fill="#6B4423" {...OL} strokeWidth={5} />
      {armourTaken < 1 ? (
        <g opacity={1 - armourTaken} transform={`translate(${-120 * ease(armourTaken)} ${-20 * Math.sin(Math.PI * armourTaken)})`}>
          <path d="M-62 -280 Q0 -306 62 -280 L58 -200 Q0 -184 -58 -200 Z" fill="#C3CBD8" {...OL} />
          <path d="M0 -264 l14 16 l-14 16 l-14 -16 Z" fill={GOLD} {...OL} strokeWidth={4} />
          {[-1, 1].map((s) => <ellipse key={s} cx={s * 62} cy={-272} rx={30} ry={22} fill="#8D97A8" {...OL} />)}
          <path d="M-58 -310 Q-60 -380 0 -378 Q60 -380 58 -310 Z" fill="#C3CBD8" {...OL} />
          <rect x={-62} y={-320} width={124} height={18} rx={8} fill="#8D97A8" {...OL} strokeWidth={5} />
          <path d="M0 -376 Q26 -420 60 -412 Q34 -394 22 -374 Z" fill="#FF4A4A" {...OL} strokeWidth={5} />
        </g>
      ) : null}
    </g>
    {/* gold */}
    <CoinPile x={TREASURE.pile + 60} w={300} h={170 * (1 - 0.35 * goldTaken)} f={f} seed={4} />
    <g transform={`translate(${TREASURE.pile - 40} ${GROUND})`}>
      <ellipse cx={0} cy={-90} rx={110} ry={70} fill="#FFE07A" opacity={0.5} filter="url(#blur)" />
      <rect x={-80} y={-90} width={160} height={90} rx={10} fill="#8A5530" {...OL} />
      <rect x={-80} y={-60} width={160} height={14} fill="#C99A0E" />
      <path d="M-80 -90 L-70 -150 Q0 -176 70 -150 L80 -90 Z" fill="#9C6238" {...OL} />
      <path d="M-70 -92 Q0 -118 70 -92" fill="#FFD86B" />
      <rect x={-14} y={-74} width={28} height={30} rx={4} fill={GOLD} {...OL} strokeWidth={4} />
    </g>
    <CoinPile x={TREASURE.pile - 160} w={150} h={70} f={f} seed={9} />
  </g>
);

// coins flying from the pile up to the HUD counter (HUD coin icon ~ x 410, y 290)
export const CoinFlight: React.FC<{f: number; at: number; n?: number; from: [number, number]}> = ({f, at, n = 8, from}) => (
  <g>
    {[...Array(n)].map((_, i) => {
      const t = (f - at - i * 3) / 18;
      if (t < 0 || t > 1) return null;
      const x = from[0] + (410 - from[0]) * ease(t) + (rnd(i, 3) - 0.5) * 120 * Math.sin(Math.PI * t);
      const y = from[1] + (290 - from[1]) * ease(t) - 260 * Math.sin(Math.PI * t);
      return <ellipse key={i} cx={x} cy={y} rx={20} ry={20 * Math.abs(Math.cos(f * 0.5 + i))} fill={GOLD} stroke="#B8860B" strokeWidth={4} />;
    })}
  </g>
);

// ---------- the dragon
export type DragonState = {wake: number; eye: number; roar: number; fire: number; breathe?: number};
const BODY = '#B8344A', BODY_D = '#8A2236', BELLY = '#F2C46B', HORN = '#F4E9D0';
// head positions: asleep on the floor -> raised
const headAt = (wake: number, roar: number) => ({
  x: 600 + 30 * wake, y: GROUND - 70 - 300 * ease(wake) - 40 * roar, rot: -6 * (1 - wake) + 28 * roar,
});
export const Dragon: React.FC<{f: number; s: DragonState}> = ({f, s}) => {
  const br = Math.sin(f / (s.wake > 0.5 ? 9 : 22));
  const h = headAt(s.wake, s.roar);
  const jaw = -38 * s.roar;
  const wingRot = -34 * s.roar - 6 * s.wake;
  const neckBase = {x: 740, y: GROUND - 190};
  const neck = `M${neckBase.x} ${neckBase.y} Q${(neckBase.x + h.x) / 2 - 20} ${Math.min(neckBase.y, h.y) - 40 * s.wake + 30} ${h.x + 20} ${h.y + 10}`;
  return (
    <g>
      {/* tail */}
      <path d={`M1000 ${GROUND - 90} Q1110 ${GROUND - 20} 980 ${GROUND - 10} Q820 ${GROUND + 6} 760 ${GROUND - 24}`} fill="none" stroke={NAVY} strokeWidth={70} strokeLinecap="round" />
      <path d={`M1000 ${GROUND - 90} Q1110 ${GROUND - 20} 980 ${GROUND - 10} Q820 ${GROUND + 6} 760 ${GROUND - 24}`} fill="none" stroke={BODY_D} strokeWidth={58} strokeLinecap="round" />
      <path d={`M760 ${GROUND - 24} l-60 -30 l20 34 l-20 34 Z`} fill={BODY_D} {...OL} />
      {/* wing (folded, spreads on the roar) */}
      <g transform={`translate(860 ${GROUND - 300}) rotate(${wingRot}) scale(${1 + 0.35 * s.roar})`}>
        <path d="M0 0 L180 -170 L250 -60 L200 -20 L150 10 L90 20 Z" fill="#6E1A2C" {...OL} />
        {[[180, -170, 120, 14], [180, -170, 180, 0], [180, -170, 230, -50]].map(([a, b, c, d], i) => <path key={i} d={`M${a} ${b} L${c} ${d}`} stroke={NAVY} strokeWidth={5} />)}
      </g>
      {/* body */}
      <g transform={`translate(860 ${GROUND - 150}) scale(${1 + 0.025 * br} ${1 - 0.02 * br})`}>
        <ellipse cx={0} cy={0} rx={230} ry={150} fill={BODY} {...OL} />
        {[...Array(7)].map((_, i) => { // back spikes
          const a = Math.PI * (1.12 + i * 0.11); const x = Math.cos(a) * 225, y = Math.sin(a) * 146;
          return <path key={i} d={`M${x - 18} ${y + 6} L${x + Math.cos(a) * 30} ${y + Math.sin(a) * 40} L${x + 18} ${y + 6} Z`} fill={HORN} {...OL} strokeWidth={4} />;
        })}
        <path d="M-200 20 Q-120 140 60 140 Q-40 90 -200 20 Z" fill={BELLY} {...OL} strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-170 + i * 50} ${46 + i * 22} q20 10 40 2`} fill="none" stroke="#C9973E" strokeWidth={5} />)}
      </g>
      {/* legs */}
      <path d={`M960 ${GROUND - 90} q40 10 40 90 h-90 q0 -40 50 -90 Z`} fill={BODY_D} {...OL} />
      <path d={`M700 ${GROUND - 110} q-30 30 -40 110 h90 q10 -60 30 -100 Z`} fill={BODY} {...OL} />
      {[0, 1, 2].map((i) => <path key={i} d={`M${664 + i * 24} ${GROUND} l8 -18 l8 18 Z`} fill={HORN} {...OL} strokeWidth={3} />)}
      {/* neck: an outlined tube */}
      <path d={neck} fill="none" stroke={NAVY} strokeWidth={112} strokeLinecap="round" />
      <path d={neck} fill="none" stroke={BODY} strokeWidth={100} strokeLinecap="round" />
      {/* head */}
      <g transform={`translate(${h.x} ${h.y}) rotate(${h.rot})`}>
        {/* open mouth (behind the jaw) */}
        <path d="M0 10 L-190 0 L-180 40 L0 40 Z" fill="#4A0E1C" opacity={s.roar > 0.02 ? 1 : 0} />
        {/* lower jaw */}
        <g transform={`translate(10 14) rotate(${jaw})`}>
          <path d="M0 0 L-195 -6 Q-210 12 -190 26 L-100 34 Q-20 36 4 24 Z" fill={BODY_D} {...OL} />
          {[...Array(5)].map((_, i) => <path key={i} d={`M${-180 + i * 32} -4 l8 -16 l8 16 Z`} fill="#fff" {...OL} strokeWidth={3} />)}
        </g>
        {/* skull */}
        <path d="M30 -10 C24 -80 -70 -90 -130 -62 L-202 -38 Q-226 -26 -212 -4 L-120 4 L30 26 Z" fill={BODY} {...OL} />
        {[...Array(5)].map((_, i) => <path key={i} d={`M${-190 + i * 32} 0 l8 16 l8 -16 Z`} fill="#fff" {...OL} strokeWidth={3} />)}
        <ellipse cx={-188} cy={-30} rx={9} ry={6} fill={NAVY} />
        {/* horns */}
        <path d="M-10 -66 Q40 -130 110 -120 Q50 -100 20 -52 Z" fill={HORN} {...OL} />
        <path d="M-50 -70 Q-20 -140 50 -150 Q0 -120 -18 -64 Z" fill={HORN} {...OL} />
        {/* eye: lid closed asleep, opens to a glowing slit */}
        <g transform="translate(-74 -44)">
          {s.eye > 0.05 ? <>
            <ellipse rx={30} ry={22} fill="#FFE14A" opacity={0.5 * s.eye} filter="url(#blur)" />
            <ellipse rx={24} ry={16 * s.eye} fill="#FFE14A" {...OL} strokeWidth={5} />
            <ellipse rx={4} ry={14 * s.eye} fill={NAVY} />
          </> : <path d="M-24 0 Q0 12 24 0" fill="none" stroke={NAVY} strokeWidth={6} strokeLinecap="round" />}
          <path d={`M-30 ${-22 + 6 * s.wake} L26 ${-14 - 6 * s.wake}`} stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
        </g>
      </g>
      {/* sleeping: Zzz and nostril smoke */}
      {s.wake < 0.05 ? [0, 1, 2].map((k) => {
        const t = ((f + k * 22) % 66) / 66;
        return <text key={k} x={h.x - 160 + 60 * t + k * 10} y={h.y - 90 - 180 * t} fontFamily="Lilita One" fontSize={44 + 30 * t}
          fill="#fff" stroke={NAVY} strokeWidth={5} paintOrder="stroke" opacity={Math.sin(Math.PI * t)}>Z</text>;
      }) : null}
    </g>
  );
};

// fire breath from the snout, aimed up and to the left (a warning blast, not at the hero)
export const Fire: React.FC<{f: number; at: number; dur: number; s: DragonState}> = ({f, at, dur, s}) => {
  const h = headAt(s.wake, s.roar);
  const a = ((h.rot - 4) * Math.PI) / 180; // snout direction rotates with the head
  const tip = {x: h.x + Math.cos(Math.PI + a) * 205, y: h.y + Math.sin(Math.PI + a) * 205 - 10};
  const dir = {x: -Math.cos(a + 0.22), y: -Math.sin(a + 0.22)};
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < 60; i++) {
    const born = at + i * (dur / 60);
    const age = f - born;
    if (age < 0 || age > 16 || born > at + dur) continue;
    const spread = (rnd(i, 7) - 0.5) * 0.5;
    const d = age * 34;
    const x = tip.x + (dir.x + spread * dir.y) * d, y = tip.y + (dir.y - spread * dir.x) * d - age * age * 0.6;
    const r = 16 + age * 4;
    const col = age < 4 ? '#FFF3B0' : age < 8 ? '#FFC93A' : age < 12 ? '#FF7A2B' : '#C9404A';
    parts.push(<circle key={i} cx={x} cy={y} r={r} fill={col} opacity={1 - age / 17} />);
  }
  return <g>{parts}</g>;
};

// ---------- lair
export const Lair: React.FC<{f: number; glow: number}> = ({f, glow}) => (
  <g>
    <defs>
      <linearGradient id="lairBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120E1E" /><stop offset="0.7" stopColor="#2A1C34" /><stop offset="1" stopColor="#3A2238" /></linearGradient>
      <radialGradient id="lairGlow" cx="0.75" cy="0.6" r="0.55"><stop offset="0" stopColor="#FF7A2B" stopOpacity="0.35" /><stop offset="1" stopColor="#FF7A2B" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#lairBg)" />
    {/* cave rock layers */}
    <path d="M0 640 Q120 560 240 620 Q360 520 520 600 Q680 500 820 590 Q960 520 1080 580 V1180 H0 Z" fill="#33243F" {...OL} />
    <path d="M0 820 Q160 740 300 800 Q460 720 640 790 Q820 720 1080 780 V1180 H0 Z" fill="#3D2A48" {...OL} />
    {[[90, 560, 70], [300, 540, 50], [470, 560, 80], [760, 530, 60], [980, 550, 70]].map(([x, y, h], i) => (
      <path key={i} d={`M${x - 30} ${y - 60} L${x} ${y + h} L${x + 30} ${y - 60} Z`} fill="#2A1E36" {...OL} strokeWidth={5} />
    ))}
    <rect width={1080} height={1920} fill="url(#lairGlow)" opacity={0.6 + 0.4 * glow} />
    {/* floor: dark rock with the dragon's hoard and bones */}
    <Floor top="#5A4466" fill="#2A1E30" tile="#34263C" />
    <CoinPile x={880} w={420} h={90} f={f} seed={12} />
    {[[340, 0.3], [470, -0.4]].map(([x, r], i) => (
      <g key={i} transform={`translate(${x} ${GROUND - 12}) rotate(${(r as number) * 57})`}>
        <rect x={-46} y={-8} width={92} height={16} rx={8} fill="#EDE3CF" {...OL} strokeWidth={4} />
        {[-1, 1].map((s) => <g key={s}><circle cx={s * 46} cy={-8} r={11} fill="#EDE3CF" {...OL} strokeWidth={4} /><circle cx={s * 46} cy={8} r={11} fill="#EDE3CF" {...OL} strokeWidth={4} /></g>)}
      </g>
    ))}
    {/* embers */}
    {[...Array(18)].map((_, i) => {
      const t = ((f * (0.6 + rnd(i, 2) * 0.6) + rnd(i, 1) * 200) % 200) / 200;
      return <circle key={i} cx={rnd(i, 3) * 1080 + Math.sin(t * 9 + i) * 20} cy={GROUND - t * 700} r={3 + rnd(i, 4) * 4} fill="#FFB347" opacity={Math.sin(Math.PI * t) * 0.8} />;
    })}
  </g>
);
