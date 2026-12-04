// Comment Quest rooms: the treasure room and the dragon's lair (with the dragon). SVG, sticker outlines.
import React from 'react';
import {NAVY, clamp01, ease} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {GOLD} from './kit';

export const Torch: React.FC<{x: number; y: number; f: number; s?: number}> = ({x, y, f, s = 1}) => {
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

export const Bricks: React.FC<{top: number; bottom: number; cols: string[]; mortar: string; seed: number}> = ({top, bottom, cols, mortar, seed}) => {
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

export const Floor: React.FC<{top: string; fill: string; tile: string}> = ({top, fill, tile}) => (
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
    {/* gold: both piles shrink to nothing as he scoops it up; the chest's glow goes out */}
    {goldTaken < 0.8 ? (() => { const g = ease(clamp01(goldTaken / 0.8)); return (
      <g opacity={1 - clamp01((g - 0.7) / 0.3)}><CoinPile x={TREASURE.pile + 60} w={300 * (1 - 0.5 * g)} h={170 * (1 - g) + 6} f={f} seed={4} /></g>
    ); })() : null}
    <g transform={`translate(${TREASURE.pile - 40} ${GROUND})`}>
      <ellipse cx={0} cy={-90} rx={110} ry={70} fill="#FFE07A" opacity={0.5 * (1 - goldTaken)} filter="url(#blur)" />
      <rect x={-80} y={-90} width={160} height={90} rx={10} fill="#8A5530" {...OL} />
      <rect x={-80} y={-60} width={160} height={14} fill="#C99A0E" />
      <path d="M-80 -90 L-70 -150 Q0 -176 70 -150 L80 -90 Z" fill="#9C6238" {...OL} />
      <path d="M-70 -92 Q0 -118 70 -92" fill="#FFD86B" opacity={1 - goldTaken} />
      <rect x={-14} y={-74} width={28} height={30} rx={4} fill={GOLD} {...OL} strokeWidth={4} />
    </g>
    {goldTaken < 1 ? (() => { const g = ease(clamp01((goldTaken - 0.2) / 0.8)); return (
      <g opacity={1 - clamp01((g - 0.7) / 0.3)}><CoinPile x={TREASURE.pile - 160} w={150 * (1 - 0.5 * g)} h={70 * (1 - g) + 4} f={f} seed={9} /></g>
    ); })() : null}
  </g>
);

// coins flying from the pile up to the HUD counter (HUD coin icon ~ x 410, y 290)
export const CoinFlight: React.FC<{f: number; at: number; n?: number; from: [number, number]; to?: [number, number]}> = ({f, at, n = 8, from, to = [410, 290]}) => (
  <g>
    {[...Array(n)].map((_, i) => {
      const t = (f - at - i * 3) / 18;
      if (t < 0 || t > 1) return null;
      const x = from[0] + (to[0] - from[0]) * ease(t) + (rnd(i, 3) - 0.5) * 120 * Math.sin(Math.PI * t);
      const y = from[1] + (to[1] - from[1]) * ease(t) - 260 * Math.sin(Math.PI * t);
      return <ellipse key={i} cx={x} cy={y} rx={20} ry={20 * Math.abs(Math.cos(f * 0.5 + i))} fill={GOLD} stroke="#B8860B" strokeWidth={4} />;
    })}
  </g>
);

// ---------- the dragon
// hit: 0..1 recoil pulse when struck · ko: 0..1 knocked out (dizzy stars, X eyes) · aim: extra head tilt in degrees (negative = snout down)
export type DragonState = {wake: number; eye: number; roar: number; fire: number; breathe?: number; hit?: number; ko?: number; aim?: number};
const BODY = '#B8344A', BODY_D = '#8A2236', BELLY = '#F2C46B', HORN = '#F4E9D0';
// head positions: asleep on the floor -> raised
const headAt = (wake: number, roar: number, aim = 0, hit = 0) => ({
  x: 600 + 30 * wake + 50 * hit, y: GROUND - 70 - 300 * ease(wake) - 40 * roar - 20 * hit, rot: -6 * (1 - wake) + 28 * roar + aim + 14 * hit,
});
export const Dragon: React.FC<{f: number; s: DragonState}> = ({f, s}) => {
  const br = Math.sin(f / (s.wake > 0.5 ? 9 : 22));
  const h0 = headAt(s.wake, s.roar, s.aim ?? 0, s.hit ?? 0);
  const ko = s.ko ?? 0;
  const idle = s.wake * (1 - s.roar) * Math.max(0, 1 - Math.abs(s.hit ?? 0)); // hit < 0 = head lunges forward
  const h = {...h0, y: h0.y + Math.sin(f / 12) * 6 * idle, rot: h0.rot + Math.sin(f / 17) * 2 * idle};
  const jaw = -38 * s.roar;
  const blinkLid = s.eye > 0.95 && idle > 0.9 && f % 74 > 70 ? 0.1 : 1;
  const eye = s.eye * blinkLid;

  // ---- neck: a tapered tube built from a curve, throat plates on the front, spikes on the back
  const P0 = {x: 730, y: GROUND - 180}, P2 = {x: h.x + 22, y: h.y + 8};
  const P1 = {x: (P0.x + P2.x) / 2 - 30 - 40 * s.wake, y: (P0.y + P2.y) / 2 + 40 - 20 * s.wake};
  const N = 14;
  const pts = [...Array(N + 1).keys()].map((i) => {
    const t = i / N, u = 1 - t;
    const x = u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x, y = u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y;
    const tx = 2 * u * (P1.x - P0.x) + 2 * t * (P2.x - P1.x), ty = 2 * u * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
    const l = Math.hypot(tx, ty) || 1;
    return {x, y, fx: ty / l, fy: -tx / l, w: 66 - 24 * t}; // f = front (throat) normal, w = half width
  });
  const side = (k: number) => pts.map((p) => `${p.x + p.fx * p.w * k} ${p.y + p.fy * p.w * k}`);
  const neckPath = `M${side(1).join(' L')} L${side(-1).reverse().join(' L')} Z`;
  const throat = `M${pts.map((p) => `${p.x + p.fx * p.w * 0.95} ${p.y + p.fy * p.w * 0.95}`).join(' L')} L${pts.slice().reverse().map((p) => `${p.x + p.fx * p.w * 0.35} ${p.y + p.fy * p.w * 0.35}`).join(' L')} Z`;

  // ---- wing (bat wing): folded asleep, half-raised awake, spread on the roar
  const Wing: React.FC<{col: string; bone: string; k: number}> = ({col, bone, k}) => {
    const spread = 0.62 + 0.18 * s.wake + 0.35 * s.roar;
    return (
      <g transform={`rotate(${24 * (1 - s.wake) - 22 * s.roar}) scale(${k * spread} ${k * (0.75 + 0.35 * s.wake + 0.25 * s.roar)})`}>
        <path d="M0 0 L120 -150 L60 -270 Q130 -200 235 -240 Q240 -150 310 -95 Q220 -60 150 15 Z" fill={col} {...OL} />
        {[[120, -150, 60, -270], [120, -150, 235, -240], [120, -150, 310, -95]].map(([a, b, c, d], i) => (
          <g key={i}><path d={`M${a} ${b} L${c} ${d}`} stroke={NAVY} strokeWidth={13} strokeLinecap="round" /><path d={`M${a} ${b} L${c} ${d}`} stroke={bone} strokeWidth={7} strokeLinecap="round" /></g>
        ))}
        <path d="M0 0 L120 -150" stroke={NAVY} strokeWidth={22} strokeLinecap="round" /><path d="M0 0 L120 -150" stroke={bone} strokeWidth={14} strokeLinecap="round" />
        <path d="M120 -150 l-6 -22 l18 10 Z" fill={HORN} {...OL} strokeWidth={3} />
      </g>
    );
  };
  const tail = `M1080 ${GROUND - 140} Q1160 ${GROUND - 40} 1000 ${GROUND - 22} Q860 ${GROUND - 8} 780 ${GROUND - 30}`;
  return (
    <g>
      <defs>
        <clipPath id="dBody"><path d="M-205 -40 C-185 -112 -40 -104 60 -88 C160 -76 235 -52 252 -2 C262 48 200 66 120 60 C40 56 -60 66 -140 58 C-212 52 -238 8 -205 -40 Z" /></clipPath>
      </defs>
      <ellipse cx={860} cy={GROUND + 4} rx={290} ry={20} fill="#000" opacity={0.35} />
      {/* far wing, behind everything */}
      <g transform={`translate(800 ${GROUND - 240})`}><Wing col="#4E1020" bone="#6E1A2C" k={0.85} /></g>
      {/* tail with spikes */}
      <path d={tail} fill="none" stroke={NAVY} strokeWidth={72} strokeLinecap="round" />
      <path d={tail} fill="none" stroke={BODY_D} strokeWidth={60} strokeLinecap="round" />
      {[[1112, GROUND - 76, 0.5], [1050, GROUND - 40, 0.15], [950, GROUND - 32, 0], [860, GROUND - 34, -0.1]].map(([x, y, r], i) => (
        <path key={i} d={`M${x - 14} ${y} L${x} ${y - 30} L${x + 14} ${y} Z`} transform={`rotate(${(r as number) * 57} ${x} ${y})`} fill={HORN} {...OL} strokeWidth={4} />
      ))}
      <path d={`M786 ${GROUND - 30} l-46 -40 l6 40 l-6 40 Z`} fill={BODY_D} {...OL} />
      {/* far legs (behind the body) */}
      <path d={`M900 ${GROUND - 120} Q930 ${GROUND - 60} 905 ${GROUND - 20} L925 ${GROUND} H850 L862 ${GROUND - 30} Q870 ${GROUND - 70} 860 ${GROUND - 120} Z`} fill="#6E1A2C" {...OL} />
      <path d={`M760 ${GROUND - 120} Q740 ${GROUND - 60} 735 ${GROUND - 20} L725 ${GROUND} H790 L792 ${GROUND - 30} Q800 ${GROUND - 70} 805 ${GROUND - 120} Z`} fill="#6E1A2C" {...OL} />
      {/* neck sits behind the body so it grows out of the shoulders */}
      <path d={neckPath} fill={BODY} {...OL} />
      <path d={throat} fill={BELLY} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      {pts.filter((_, i) => i % 2 === 0 && i < N).map((p, i) => (
        <path key={`r${i}`} d={`M${p.x + p.fx * p.w * 0.37} ${p.y + p.fy * p.w * 0.37} L${p.x + p.fx * p.w * 0.93} ${p.y + p.fy * p.w * 0.93}`} stroke="#C9973E" strokeWidth={4} />
      ))}
      {pts.filter((_, i) => i % 3 === 1).map((p, i) => { // back spikes along the neck
        const bx = p.x - p.fx * p.w, by = p.y - p.fy * p.w;
        return <path key={`s${i}`} d={`M${bx + p.fy * 14} ${by - p.fx * 14} L${bx - p.fx * 26} ${by - p.fy * 26} L${bx - p.fy * 14} ${by + p.fx * 14} Z`} fill={HORN} {...OL} strokeWidth={4} />;
      })}
      {/* body: shaded, with scales, back spikes and chest plates */}
      <g transform={`translate(860 ${GROUND - 150}) scale(${1 + 0.025 * br} ${1 - 0.02 * br})`}>
        {[[-150, -86, -0.35], [-80, -100, -0.15], [0, -97, 0], [80, -84, 0.12], [160, -70, 0.25], [225, -38, 0.6]].map(([x, y, r], i) => (
          <path key={i} d={`M${x - 20} ${y + 10} L${x} ${y - 36} L${x + 20} ${y + 10} Z`} transform={`rotate(${r * 57} ${x} ${y})`} fill={HORN} {...OL} strokeWidth={4} />
        ))}
        <path d="M-205 -40 C-185 -112 -40 -104 60 -88 C160 -76 235 -52 252 -2 C262 48 200 66 120 60 C40 56 -60 66 -140 58 C-212 52 -238 8 -205 -40 Z" fill={BODY} />
        <g clipPath="url(#dBody)">
          <ellipse cx={40} cy={62} rx={300} ry={62} fill={BODY_D} opacity={0.55} />
          <ellipse cx={-40} cy={-82} rx={170} ry={28} fill="#D9566E" opacity={0.6} />
          {[...Array(4)].map((_, r) => [...Array(10)].map((_, c) => (
            <path key={`${r}_${c}`} d={`M${-210 + c * 48 + (r % 2) * 24} ${-70 + r * 32} q13 13 26 0`} fill="none" stroke={BODY_D} strokeWidth={4} opacity={0.55} />
          )))}
          <path d="M-240 -10 C-220 44 -150 58 -60 56 L140 52 L140 90 L-260 90 Z" fill={BELLY} />
          {[...Array(8)].map((_, i) => <path key={i} d={`M${-190 + i * 40} ${40 + (i < 2 ? 0 : 6)} l-6 30`} stroke="#C9973E" strokeWidth={5} />)}
        </g>
        <path d="M-205 -40 C-185 -112 -40 -104 60 -88 C160 -76 235 -52 252 -2 C262 48 200 66 120 60 C40 56 -60 66 -140 58 C-212 52 -238 8 -205 -40 Z" fill="none" {...OL} />
      </g>
      {/* near back leg: haunch and foot */}
      <path d={`M915 ${GROUND - 175} Q1015 ${GROUND - 190} 1030 ${GROUND - 95} Q1036 ${GROUND - 46} 1004 ${GROUND - 26} L1030 ${GROUND} H945 L958 ${GROUND - 32} Q910 ${GROUND - 70} 915 ${GROUND - 175} Z`} fill={BODY} {...OL} />
      <path d={`M960 ${GROUND - 150} Q1000 ${GROUND - 140} 1006 ${GROUND - 96}`} fill="none" stroke={BODY_D} strokeWidth={5} strokeLinecap="round" />
      {[0, 1, 2].map((i) => <path key={`b${i}`} d={`M${952 + i * 26} ${GROUND} q-14 -2 -18 -16 l24 4 Z`} fill={HORN} {...OL} strokeWidth={3} />)}
      {/* near wing */}
      <g transform={`translate(840 ${GROUND - 228})`}><Wing col="#7A1E32" bone={BODY} k={1} /></g>
      {/* front leg: upper arm, bent forearm, a paw with toes and claws */}
      <path d={`M800 ${GROUND - 150} Q720 ${GROUND - 150} 700 ${GROUND - 80} Q692 ${GROUND - 46} 668 ${GROUND - 30} Q636 ${GROUND - 16} 640 ${GROUND}
        H752 Q760 ${GROUND - 24} 748 ${GROUND - 50} Q746 ${GROUND - 96} 812 ${GROUND - 104} Z`} fill={BODY} {...OL} />
      <path d={`M716 ${GROUND - 104} Q712 ${GROUND - 76} 724 ${GROUND - 54}`} fill="none" stroke={BODY_D} strokeWidth={5} strokeLinecap="round" />
      {[0, 1, 2].map((i) => <path key={`t${i}`} d={`M${668 + i * 26} ${GROUND - 2} q-2 -16 10 -18`} fill="none" stroke={BODY_D} strokeWidth={4} strokeLinecap="round" />)}
      {[0, 1, 2].map((i) => <path key={i} d={`M${648 + i * 26} ${GROUND} q-14 -2 -18 -16 l24 4 Z`} fill={HORN} {...OL} strokeWidth={3} />)}
      {/* head */}
      <g transform={`translate(${h.x} ${h.y}) rotate(${h.rot})`}>
        <path d="M0 10 L-190 0 L-180 40 L0 40 Z" fill="#4A0E1C" opacity={s.roar > 0.02 ? 1 : 0} />
        {s.roar > 0.3 ? <ellipse cx={-120} cy={28} rx={40} ry={10} fill="#FF7A2B" opacity={s.roar} /> : null}
        <g transform={`translate(10 14) rotate(${jaw})`}>
          <path d="M0 0 L-195 -6 Q-210 12 -190 26 L-100 34 Q-20 36 4 24 Z" fill={BODY_D} {...OL} />
          {[...Array(5)].map((_, i) => <path key={i} d={`M${-180 + i * 32} -4 l8 -16 l8 16 Z`} fill="#fff" {...OL} strokeWidth={3} />)}
        </g>
        {/* cheek frills */}
        {[[18, 4, 40], [10, 24, 20]].map(([x, y, r], i) => <path key={i} d={`M${x} ${y - 12} L${x + 46} ${y + 4} L${x} ${y + 12} Z`} transform={`rotate(${r} ${x} ${y})`} fill={HORN} {...OL} strokeWidth={4} />)}
        <path d="M30 -10 C24 -80 -70 -90 -130 -62 L-202 -38 Q-226 -26 -212 -4 L-120 4 L30 26 Z" fill={BODY} {...OL} />
        <path d="M-40 -74 Q-90 -76 -136 -58" fill="none" stroke="#D9566E" strokeWidth={8} strokeLinecap="round" opacity={0.8} />
        {[...Array(5)].map((_, i) => <path key={i} d={`M${-190 + i * 32} 0 l8 16 l8 -16 Z`} fill="#fff" {...OL} strokeWidth={3} />)}
        <ellipse cx={-188} cy={-30} rx={9} ry={6} fill={NAVY} />
        <path d="M-10 -66 Q40 -130 110 -120 Q50 -100 20 -52 Z" fill={HORN} {...OL} />
        <path d="M-50 -70 Q-20 -140 50 -150 Q0 -120 -18 -64 Z" fill={HORN} {...OL} />
        <g transform="translate(-74 -44)">
          {ko > 0.5 ? <path d="M-16 -12 L16 12 M-16 12 L16 -12" stroke={NAVY} strokeWidth={8} strokeLinecap="round" />
          : (s.hit ?? 0) > 0.3 ? <path d="M-22 -6 L0 4 L22 -6" fill="none" stroke={NAVY} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          : eye > 0.05 ? <>
            <ellipse rx={34} ry={26} fill="#FFE14A" opacity={0.45 * eye} filter="url(#blur)" />
            <ellipse rx={24} ry={16 * eye} fill="#FFE14A" {...OL} strokeWidth={5} />
            <ellipse rx={4} ry={14 * eye} fill={NAVY} />
            <circle cx={-8} cy={-6 * eye} r={3.5} fill="#fff" />
          </> : <path d="M-24 0 Q0 12 24 0" fill="none" stroke={NAVY} strokeWidth={6} strokeLinecap="round" />}
          <path d={`M-34 ${-22 + 8 * s.wake} L28 ${-12 - 8 * s.wake}`} stroke={NAVY} strokeWidth={10} strokeLinecap="round" />
        </g>
      </g>
      {/* knocked out: tongue out, stars circling the head */}
      {ko > 0.5 ? <>
        <path d={`M${h.x - 150} ${h.y + 30} q-10 34 14 40 q18 2 12 -36 Z`} fill="#FF7A9A" {...OL} strokeWidth={4} />
        {[0, 1, 2].map((k) => {
          const a = f / 7 + (k * 2 * Math.PI) / 3;
          const cx = h.x - 70 + Math.cos(a) * 90, cy = h.y - 120 + Math.sin(a) * 26;
          return <path key={k} transform={`translate(${cx} ${cy}) scale(${0.8 + 0.2 * Math.sin(a)})`} d="M0 -24 L7 -7 L24 -6 L11 5 L15 22 L0 13 L-15 22 L-11 5 L-24 -6 L-7 -7 Z" fill={GOLD} {...OL} strokeWidth={4} opacity={ko} />;
        })}
      </> : null}
      {/* asleep: Zzz and nostril smoke */}
      {s.wake < 0.05 && ko < 0.5 ? <>
        {[0, 1, 2].map((k) => {
          const t = ((f + k * 22) % 66) / 66;
          return <text key={k} x={h.x - 160 + 60 * t + k * 10} y={h.y - 90 - 180 * t} fontFamily="Lilita One" fontSize={44 + 30 * t}
            fill="#fff" stroke={NAVY} strokeWidth={5} paintOrder="stroke" opacity={Math.sin(Math.PI * t)}>Z</text>;
        })}
        {[0, 1, 2].map((k) => {
          const t = ((f + k * 15) % 45) / 45;
          return <circle key={`p${k}`} cx={h.x - 200 - 40 * t} cy={h.y - 36 - 50 * t} r={8 + 16 * t} fill="#B8A8C8" opacity={0.5 * Math.sin(Math.PI * t)} />;
        })}
      </> : null}
    </g>
  );
};

// fire breath from the snout, aimed up and to the left (a warning blast, not at the hero)
// aimAt (dragon-group coords) overrides the direction, e.g. to breathe fire at the hero
export const Fire: React.FC<{f: number; at: number; dur: number; s: DragonState; aimAt?: [number, number]}> = ({f, at, dur, s, aimAt}) => {
  const h = headAt(s.wake, s.roar, s.aim ?? 0, s.hit ?? 0);
  const a = ((h.rot - 4) * Math.PI) / 180; // snout direction rotates with the head
  const tip = {x: h.x + Math.cos(Math.PI + a) * 205, y: h.y + Math.sin(Math.PI + a) * 205 - 10};
  const aimL = aimAt ? Math.hypot(aimAt[0] - tip.x, aimAt[1] - tip.y) || 1 : 1;
  const dir = aimAt ? {x: (aimAt[0] - tip.x) / aimL, y: (aimAt[1] - tip.y) / aimL} : {x: -Math.cos(a + 0.22), y: -Math.sin(a + 0.22)};
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < 60; i++) {
    const born = at + i * (dur / 60);
    const age = f - born;
    if (age < 0 || age > 16 || born > at + dur) continue;
    const spread = (rnd(i, 7) - 0.5) * 0.5;
    const d = age * 34;
    const x = tip.x + (dir.x + spread * dir.y) * d, y = tip.y + (dir.y - spread * dir.x) * d - age * age * 0.6;
    const r = 16 + age * 4;
    const col = age < 4 ? '#FFF3B0' : age < 8 ? '#FFC93A' : age < 12 ? '#FF7A2B' : '#7A6A80';
    if (age < 12) parts.push(<circle key={`g${i}`} cx={x} cy={y} r={r * 1.6} fill="#FF7A2B" opacity={0.35 * (1 - age / 12)} filter="url(#blur)" />);
    parts.push(<circle key={i} cx={x} cy={y} r={r} fill={col} opacity={age < 12 ? 1 - age / 17 : 0.45 * (1 - (age - 12) / 5)} />);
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
