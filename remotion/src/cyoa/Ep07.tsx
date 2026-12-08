// Comment Quest episode 7: OUTER SPACE (Stefan's story, 8 Dec 2026). Run #2 starts here: LV 1, no gold, no gear.
//   He teleports onto a spaceship; zoom out: it's one ship in a huge fleet attacking a planet; zoom back in. The alien king
//   appears on the ship's screen: "You'll never take me alive!". Quest: GET TO THE BRIDGE. A big alien swallows him; inside
//   he finds a LASER BLASTER and blasts out. At the controls he lands the ship on the planet, shoots through aliens while
//   tripods stride in the background, and reaches the king's lair: an electronic door with a picture-maths puzzle (answer 19).
// Viewer ideas used: the epic battle with the alien king (set up), a tripod walker (our own design), the alien that swallows him.
// Opening rule v2 (Stefan, 8 Dec): 1.5 s action flash + rewind, then the last vote, then the episode.
// Pace rule: fast whenever nothing is said or read.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {NAVY, RED, clamp01, ease, easeOut, pop, useFont} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {Bubbles, Cue, Flash, GOLD, Hero, Hud, HudState, LASER, Line, Sounds, babble, lerp, moving, progress, track, txt, typing} from './kit';
import {Defs, SFX, TT, pulse} from './Ep03';
import {ItemCard, Track} from './Ep04';

// =====================================================================================================
// timeline (episode frame m)
// =====================================================================================================
const T = {beam: 4, appear: 10, zOut: 82, fleet: 96, zIn: 134, back: 148, scr: 150, kLine: 156, kEnd: 214, quest: 206, run: 216,
  alien: 236, roar: 244, skid: 248, swallow: 262, gulp: 268, belly: 276, land: 282, glow: 288, grab: 298, card: 300, cardEnd: 336, slot: 316,
  aim: 336, s1: 340, s2: 345, s3: 350, burst: 356, outLand: 370, console: 392, done: 394, lever: 400, dive: 408, landed: 456, planet: 464};
const Q = {g1: 24, g2: 50, g3: 70, door: 108, screen: 112, p1: 118, p2: 130, p3: 142, p4: 154, card: 170, len: 326}; // planet, local q
export const CQ07_MAIN_FRAMES = T.planet + Q.len;
const COLD = {len: 30, rew: 16};
export const CQ07_COLD_FRAMES = COLD.len + COLD.rew;

const PURPLE = '#7A3FD0', SLIME = '#7BD94A', HULL = '#C9D2E3';
const ALIEN_X = 1080 + 640, CONSOLE_X = 2160 + 760;

// =====================================================================================================
// small props
// =====================================================================================================
const Stars: React.FC<{f: number; seed: number; n?: number; h?: number; drift?: number}> = ({f, seed, n = 70, h = 1920, drift = 0}) => (
  <g>{[...Array(n)].map((_, i) => <circle key={i} cx={((rnd(i, seed) * 1080 - f * drift * (0.3 + rnd(i, seed + 1))) % 1080 + 1080) % 1080} cy={rnd(i, seed + 2) * h}
    r={0.8 + rnd(i, seed + 3) * 2.4} fill="#FFFFFF" opacity={0.35 + 0.65 * Math.abs(Math.sin(f / 9 + i))} />)}</g>
);
// a fleet ship, side view facing right, origin at its centre
const Ship: React.FC<{x: number; y: number; s: number; f: number; col?: string; fire?: boolean}> = ({x, y, s, f, col = HULL, fire = false}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-150} cy={0} rx={40 + 8 * Math.sin(f / 2)} ry={18} fill="#6FE3FF" opacity={0.7} filter="url(#blur)" />
    <path d="M-140 -14 L-170 -6 L-170 6 L-140 14 Z" fill="#6FE3FF" />
    <path d="M-140 -40 L60 -40 L150 0 L60 40 L-140 40 L-120 0 Z" fill={col} {...OL} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-100 -40 L-60 -78 L20 -78 L40 -40 Z" fill="#8E99B4" {...OL} strokeWidth={7} strokeLinejoin="round" />
    <path d="M-100 40 L-60 78 L20 78 L40 40 Z" fill="#8E99B4" {...OL} strokeWidth={7} strokeLinejoin="round" />
    <path d="M40 -22 L110 0 L40 22 Z" fill="#3FA9FF" {...OL} strokeWidth={6} />
    {[-80, -40, 0].map((wx) => <circle key={wx} cx={wx} cy={-6} r={8} fill="#FFE07A" stroke={NAVY} strokeWidth={4} />)}
    {fire ? <circle cx={150} cy={0} r={14} fill="#FF5A5A" opacity={0.5 + 0.5 * Math.sin(f)} /> : null}
  </g>
);
const LaserBolt: React.FC<{from: [number, number]; to: [number, number]; u: number; col?: string; w?: number}> = ({from, to, u, col = LASER, w = 12}) => {
  if (u <= 0 || u >= 1) return null;
  const h = easeOut(clamp01(u * 1.8)), t = ease(clamp01(u * 1.8 - 0.8));
  const a: [number, number] = [lerp(from[0], to[0], t), lerp(from[1], to[1], t)], b: [number, number] = [lerp(from[0], to[0], h), lerp(from[1], to[1], h)];
  return (
    <g>
      <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={col} strokeWidth={w * 2.6} strokeLinecap="round" opacity={0.35} />
      <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={col} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke="#FFFFFF" strokeWidth={w * 0.4} strokeLinecap="round" />
    </g>
  );
};
const Boom: React.FC<{x: number; y: number; t: number; s?: number; col?: string}> = ({x, y, t, s = 1, col = '#FFB23A'}) => {
  if (t < 0 || t > 1) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={30 + 110 * easeOut(t)} fill={col} opacity={0.8 * (1 - t)} />
      <circle r={20 + 60 * easeOut(t)} fill="#FFF3B0" opacity={1 - t} />
      {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2 + 0.3; return <circle key={i} cx={Math.cos(a) * 150 * easeOut(t)} cy={Math.sin(a) * 150 * easeOut(t)} r={12 * (1 - t)} fill={col} />; })}
    </g>
  );
};

// =====================================================================================================
// the ship's interior: world x 0..3240 (corridor 0..2160, bridge 2160..3240)
// =====================================================================================================
const ShipInterior: React.FC<{f: number; cam: number; alarm: number; screen?: React.ReactNode}> = ({f, cam, alarm, screen}) => (
  <g transform={`translate(${-cam} 0)`}>
    <rect x={-10} y={0} width={3300} height={1920} fill="#0B1020" />
    {/* wall */}
    <rect x={-10} y={470} width={3300} height={GROUND - 470} fill="#26304A" />
    {[...Array(28)].map((_, i) => (
      <g key={i}>
        <rect x={i * 120 + 6} y={500} width={108} height={GROUND - 540} rx={10} fill={i % 2 ? '#2E3956' : '#2A3450'} stroke="#1A2136" strokeWidth={4} />
        {[520, GROUND - 60].map((ry) => [18, 90].map((rx) => <circle key={`${ry}${rx}`} cx={i * 120 + rx} cy={ry} r={5} fill="#4A5676" />))}
      </g>
    ))}
    {/* portholes onto the battle */}
    {[160, 520, 1340, 1960].map((wx, k) => (
      <g key={wx}>
        <clipPath id={`port${k}`}><rect x={wx - 120} y={560} width={240} height={200} rx={60} /></clipPath>
        <g clipPath={`url(#port${k})`}>
          <rect x={wx - 120} y={560} width={240} height={200} fill="#05081A" />
          {[...Array(12)].map((_, i) => <circle key={i} cx={wx - 120 + rnd(i, 70 + k) * 240} cy={560 + rnd(i, 80 + k) * 200} r={1.5 + rnd(i, 90) * 2} fill="#fff" opacity={0.8} />)}
          <circle cx={wx + 40} cy={900} r={220} fill="#3A8C6A" stroke="#7BE3B0" strokeWidth={10} />
          <Ship x={wx - 120 + ((f * 6 + k * 90) % 420)} y={620 + k * 18} s={0.22} f={f} />
          {[0, 1].map((j) => { const u = ((f + k * 11 + j * 17) % 30) / 30; return <LaserBolt key={j} from={[wx - 60 + j * 70, 590]} to={[wx + 20 + j * 30, 720]} u={u} col={j ? '#FF5A5A' : LASER} w={5} />; })}
        </g>
        <rect x={wx - 120} y={560} width={240} height={200} rx={60} fill="none" stroke="#9AA6C0" strokeWidth={14} />
        <rect x={wx - 120} y={560} width={240} height={200} rx={60} fill="none" stroke={NAVY} strokeWidth={4} />
      </g>
    ))}
    {/* light strip + pipes */}
    <rect x={-10} y={470} width={3300} height={26} fill="#1A2136" />
    {[...Array(40)].map((_, i) => <rect key={i} x={i * 84 + 20} y={478} width={44} height={10} rx={5} fill={alarm > 0 && Math.floor(f / 6) % 2 ? '#FF4A4A' : '#8EF0FF'} opacity={0.85} />)}
    <rect x={-10} y={GROUND - 40} width={3300} height={40} fill="#1A2136" />
    {/* king's screen on the corridor wall */}
    <g transform="translate(700 560)">
      <rect x={-230} y={0} width={460} height={300} rx={22} fill="#0B1020" stroke="#9AA6C0" strokeWidth={14} />
      <rect x={-230} y={0} width={460} height={300} rx={22} fill="none" stroke={NAVY} strokeWidth={4} />
      {screen}
    </g>
    {/* the bridge: front window + console */}
    <g>
      <rect x={2160 + 120} y={520} width={880} height={430} rx={40} fill="#05081A" stroke="#9AA6C0" strokeWidth={16} />
      <clipPath id="bridgeWin"><rect x={2160 + 120} y={520} width={880} height={430} rx={40} /></clipPath>
      <g clipPath="url(#bridgeWin)">
        {[...Array(30)].map((_, i) => <circle key={i} cx={2280 + rnd(i, 61) * 880} cy={520 + rnd(i, 62) * 430} r={1.5 + rnd(i, 63) * 2} fill="#fff" />)}
        <circle cx={2720} cy={1300 - 120 * clamp01((f - T.lever) / 20)} r={520 + 200 * clamp01((f - T.lever) / 20)} fill="#3A8C6A" stroke="#7BE3B0" strokeWidth={14} />
        <path d="M2400 900 q120 -60 260 -10 q100 40 200 -20" fill="none" stroke="#2E6E52" strokeWidth={18} />
      </g>
      <path d={`M${CONSOLE_X - 200} ${GROUND} L${CONSOLE_X - 160} ${GROUND - 200} L${CONSOLE_X + 160} ${GROUND - 200} L${CONSOLE_X + 200} ${GROUND} Z`} fill="#3A4566" {...OL} strokeWidth={7} />
      <path d={`M${CONSOLE_X - 170} ${GROUND - 200} L${CONSOLE_X + 170} ${GROUND - 200} L${CONSOLE_X + 150} ${GROUND - 250} L${CONSOLE_X - 150} ${GROUND - 250} Z`} fill="#4E5A80" {...OL} strokeWidth={6} />
      {[...Array(6)].map((_, i) => <circle key={i} cx={CONSOLE_X - 120 + i * 48} cy={GROUND - 225} r={10} fill={['#FF5A5A', '#FFE07A', '#8EF59A', LASER][i % 4]} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 4 + i))} />)}
      <g transform={`translate(${CONSOLE_X + 110} ${GROUND - 250}) rotate(${-30 + 60 * ease(clamp01((f - T.lever) / 6))})`}>
        <rect x={-7} y={-110} width={14} height={110} rx={6} fill="#9AA6C0" {...OL} strokeWidth={4} />
        <circle cx={0} cy={-114} r={18} fill={RED} {...OL} strokeWidth={5} />
      </g>
    </g>
    {/* floor */}
    <rect x={-10} y={GROUND} width={3300} height={740} fill="#161C30" />
    <rect x={-10} y={GROUND} width={3300} height={18} fill="#3A4566" />
    {[...Array(56)].map((_, i) => <path key={i} d={`M${i * 60} ${GROUND + 18} l-40 720`} stroke="#1F2740" strokeWidth={6} />)}
    {alarm > 0 ? <rect x={-10} y={0} width={3300} height={1920} fill="#FF2020" opacity={alarm * (0.08 + 0.08 * Math.sin(f / 3))} /> : null}
  </g>
);

// the alien king, bust (for the screen). origin: bottom centre
const AlienKing: React.FC<{f: number; mouth: number; s?: number}> = ({f, mouth, s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M-170 0 Q-160 -120 -70 -140 L70 -140 Q160 -120 170 0 Z" fill="#5A2A8C" {...OL} strokeWidth={7} />
    <path d="M-70 -140 L-110 -40 M70 -140 L110 -40" stroke={GOLD} strokeWidth={12} />
    <path d="M-58 -150 Q0 -120 58 -150 L48 -200 L-48 -200 Z" fill="#8E5AD0" {...OL} strokeWidth={6} />
    <g transform={`translate(0 ${-250 + Math.sin(f / 9) * 3})`}>
      <path d="M-120 -40 Q-130 -160 0 -170 Q130 -160 120 -40 Q100 60 0 70 Q-100 60 -120 -40 Z" fill="#8E5AD0" {...OL} strokeWidth={7} />
      <path d="M-90 -150 L-70 -230 L-35 -175 L0 -250 L35 -175 L70 -230 L90 -150 Z" fill={GOLD} {...OL} strokeWidth={6} strokeLinejoin="round" />
      {[-70, 0, 70].map((cx) => <circle key={cx} cx={cx} cy={-200 + (cx === 0 ? -20 : 0)} r={10} fill={RED} stroke={NAVY} strokeWidth={4} />)}
      {[-56, 0, 56].map((ex, i) => (
        <g key={ex}>
          <ellipse cx={ex} cy={-60 + (i === 1 ? -26 : 0)} rx={24} ry={20} fill="#FFF6C8" {...OL} strokeWidth={5} />
          <ellipse cx={ex + 4} cy={-58 + (i === 1 ? -26 : 0)} rx={9} ry={12} fill={RED} />
        </g>
      ))}
      <path d="M-82 -96 L-30 -80 M82 -96 L30 -80" stroke={NAVY} strokeWidth={10} strokeLinecap="round" />
      <path d={`M-50 ${10} Q0 ${20 + 34 * mouth} 50 10 Q0 ${0} -50 10 Z`} fill="#3A0E2A" {...OL} strokeWidth={6} />
      {[-30, -10, 10, 30].map((tx) => <path key={tx} d={`M${tx - 7} 12 l7 10 l7 -10`} fill="#fff" />)}
    </g>
  </g>
);

// the big alien: faces left, origin at its feet. open: mouth 0..1. lunge: 0..1 forward. full: belly bulge (he's inside)
const BigAlien: React.FC<{f: number; x: number; open: number; lunge: number; full: number; roar: number}> = ({f, x, open, lunge, full, roar}) => {
  const bx = x - 160 * ease(lunge), wob = full * Math.sin(f / 2) * 10;
  return (
    <g transform={`translate(${bx} ${GROUND})`}>
      <ellipse cx={0} cy={4} rx={260} ry={26} fill="#000" opacity={0.3} />
      {[-150, -60, 40, 130].map((lx, i) => <path key={lx} d={`M${lx} -60 q${-20 + Math.sin(f / 4 + i) * 10} 40 ${-10} 64`} stroke="#4E8A2E" strokeWidth={34} strokeLinecap="round" fill="none" />)}
      <path d={`M-240 -120 Q-250 -470 20 -500 Q260 -500 250 -200 Q250 -40 120 -40 L-180 -40 Q-250 -40 -240 -120 Z`} fill={SLIME} {...OL} strokeWidth={8}
        transform={`translate(0 -260) scale(${1 + 0.06 * full + wob / 400} ${1 - 0.03 * full}) translate(0 260)`} />
      {[[-120, -330, 26], [60, -420, 18], [150, -260, 22], [0, -180, 16]].map(([sx, sy, r], i) => <circle key={i} cx={sx} cy={sy} r={r} fill="#5FB83A" opacity={0.8} />)}
      {/* eye on a stalk */}
      <path d={`M-40 -480 Q${-60 + Math.sin(f / 6) * 10} -580 -20 -630`} stroke={SLIME} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={`M-40 -480 Q${-60 + Math.sin(f / 6) * 10} -580 -20 -630`} stroke={NAVY} strokeWidth={6} fill="none" opacity={0.3} />
      <circle cx={-20} cy={-650} r={50} fill="#FFF6C8" {...OL} strokeWidth={7} />
      <circle cx={-34} cy={-648} r={20 + 6 * roar} fill={NAVY} />
      <circle cx={-40} cy={-656} r={6} fill="#fff" />
      {/* mouth: opens downward on the left side */}
      <g transform="translate(-200 -230)">
        <path d={`M0 0 Q60 ${-40 - 170 * open} 190 ${-30 - 60 * open} L190 ${30 + 60 * open} Q60 ${40 + 170 * open} 0 0 Z`} fill="#3A0E2A" {...OL} strokeWidth={7} />
        {open > 0.1 ? [0, 1, 2, 3].map((k) => <path key={k} d={`M${30 + k * 40} ${-24 - (120 - k * 20) * open} l14 ${34 * open} l14 ${-34 * open}`} fill="#FFF" stroke={NAVY} strokeWidth={3} />) : null}
        {open > 0.1 ? [0, 1, 2, 3].map((k) => <path key={k} d={`M${30 + k * 40} ${24 + (120 - k * 20) * open} l14 ${-34 * open} l14 ${34 * open}`} fill="#FFF" stroke={NAVY} strokeWidth={3} />) : null}
        {open > 0.3 ? <path d={`M40 ${20 * open} q60 ${-30} 120 0`} stroke="#E0457A" strokeWidth={30} strokeLinecap="round" fill="none" /> : null}
        {roar > 0 ? [0, 1, 2].map((k) => <path key={k} d={`M${-30 - k * 50} ${-40 + k * 40} q-40 0 -70 ${-20 + k * 20}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={roar} />) : null}
        {open > 0.5 ? [0, 1, 2, 3].map((k) => { const u = ((f * 1.5 + k * 9) % 30) / 30; return <circle key={k} cx={40 + k * 30} cy={60 * open + u * 120} r={8} fill="#BFF29A" opacity={1 - u} />; }) : null}
      </g>
    </g>
  );
};

// belly: fleshy room with acid and bones
const Belly: React.FC<{f: number; glow: number; shake: number}> = ({f, glow, shake}) => (
  <g transform={`translate(${Math.sin(f * 2.7) * 14 * shake} ${Math.cos(f * 3.1) * 10 * shake})`}>
    <rect x={-40} y={-40} width={1160} height={2000} fill="#4A0E2A" />
    <ellipse cx={540} cy={850} rx={720} ry={620} fill="#8E2A50" />
    <ellipse cx={540} cy={850} rx={600} ry={500} fill="#B23A66" transform={`translate(540 850) scale(${1 + 0.02 * Math.sin(f / 5)}) translate(-540 -850)`} />
    {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${120 + k * 210} 400 Q${200 + k * 210} 860 ${120 + k * 210} 1250`} stroke="#D8608A" strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.6} />)}
    <rect x={-40} y={GROUND - 20} width={1160} height={800} fill="#5A1030" />
    <path d={`M-40 ${GROUND + 10} ${[...Array(12)].map((_, i) => `Q${i * 100 + 50} ${GROUND - 10 + 12 * Math.sin(f / 4 + i)} ${i * 100 + 100} ${GROUND + 10}`).join(' ')} V1960 H-40 Z`} fill="#7BD94A" opacity={0.85} />
    {[...Array(10)].map((_, i) => { const u = ((f * 1.2 + i * 13) % 40) / 40; return <circle key={i} cx={60 + rnd(i, 31) * 960} cy={GROUND + 60 - u * 200} r={6 + rnd(i, 32) * 14} fill="#C8FF9A" opacity={0.8 * (1 - u)} stroke="#4E8A2E" strokeWidth={3} />; })}
    {/* bones + the blaster */}
    {[[720, -10, 30], [800, -20, -20], [900, -8, 70]].map(([bx, by, r], i) => (
      <g key={i} transform={`translate(${bx} ${GROUND + by}) rotate(${r})`}>
        <rect x={-34} y={-7} width={68} height={14} rx={7} fill="#EDE6D3" stroke={NAVY} strokeWidth={4} />
        {[-34, 34].map((ex) => <circle key={ex} cx={ex} cy={0} r={11} fill="#EDE6D3" stroke={NAVY} strokeWidth={4} />)}
      </g>
    ))}
    {glow > 0 ? <circle cx={800} cy={GROUND - 70} r={110} fill={LASER} opacity={glow * (0.35 + 0.2 * Math.sin(f / 3))} filter="url(#blur)" /> : null}
  </g>
);
const BlasterProp: React.FC<{x: number; y: number; r: number; s: number}> = ({x, y, r, s}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={44} y={-12} width={34} height={14} rx={5} fill="#9AA6C0" {...OL} strokeWidth={4} />
    <path d="M-22 -24 h62 a12 12 0 0 1 12 12 v14 a8 8 0 0 1 -8 8 h-66 Z" fill="#E8EEF6" {...OL} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-12 -14 h44" stroke={LASER} strokeWidth={6} strokeLinecap="round" />
    <path d="M-14 10 h22 l-6 30 h-20 Z" fill="#5A6280" {...OL} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

// =====================================================================================================
// the fleet (zoomed out)
// =====================================================================================================
const FLEET: [number, number, number][] = [[540, 760, 1], [220, 610, 0.55], [860, 600, 0.6], [140, 880, 0.7], [930, 900, 0.65], [380, 540, 0.4], [700, 500, 0.38],
  [80, 700, 0.35], [1000, 720, 0.4], [300, 1010, 0.5], [780, 1040, 0.5], [560, 460, 0.3], [460, 640, 0.32], [640, 980, 0.36]];
const Fleet: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect width={1080} height={1920} fill="#05061A" />
    <Stars f={f} seed={5} n={110} />
    <circle cx={540} cy={2350} r={1250} fill="#2E7A5C" />
    <circle cx={540} cy={2350} r={1250} fill="none" stroke="#7BE3B0" strokeWidth={30} opacity={0.6} />
    <circle cx={540} cy={2350} r={1290} fill="none" stroke="#7BE3B0" strokeWidth={30} opacity={0.15} />
    {[[300, 1230], [620, 1180], [820, 1290], [460, 1400]].map(([px, py], i) => <ellipse key={i} cx={px} cy={py} rx={90} ry={26} fill="#24604A" />)}
    {FLEET.map(([x, y, s], i) => <Ship key={i} x={x + Math.sin(f / 12 + i) * 6} y={y + Math.cos(f / 14 + i) * 5} s={s * 0.75} f={f} fire={i > 0} />)}
    {FLEET.slice(1).map(([x, y, s], i) => { const u = ((f * 1.3 + i * 7) % 26) / 26, tx = 200 + rnd(i, 11) * 680, ty = 1180 + rnd(i, 12) * 200;
      return <g key={i}><LaserBolt from={[x + 100 * s, y]} to={[tx, ty]} u={u} col={i % 3 ? LASER : '#FF5A5A'} w={6} /><Boom x={tx} y={ty} t={(u - 0.55) / 0.45} s={0.35} /></g>; })}
    {/* he's in this one */}
    <circle cx={540} cy={760} r={140 + 10 * Math.sin(f / 3)} fill="none" stroke={GOLD} strokeWidth={10} strokeDasharray="30 18" />
  </g>
);

// =====================================================================================================
// the planet surface: world x 0..2160 (lair door at 1840), tripods in a parallax background
// =====================================================================================================
const Tripod: React.FC<{x: number; f: number; s: number; ph: number}> = ({x, f, s, ph}) => {
  const step = (k: number) => Math.sin(f / 9 + ph + (k * 2 * Math.PI) / 3);
  return (
    <g transform={`translate(${x} ${GROUND - 20}) scale(${s})`}>
      {[-1, 0, 1].map((k) => { const sw = step(k + 1) * 60, lift = Math.max(0, step(k + 1)) * 30;
        return <path key={k} d={`M${k * 40} -900 L${k * 150 + sw * 0.5} -450 L${k * 200 + sw} ${-lift}`} stroke="#8A93A8" strokeWidth={26} fill="none" strokeLinejoin="round" strokeLinecap="round" />; })}
      {[-1, 0, 1].map((k) => <path key={`n${k}`} d={`M${k * 40} -900 L${k * 150 + step(k + 1) * 30} -450`} stroke={NAVY} strokeWidth={6} fill="none" opacity={0.4} />)}
      {[0, 1, 2].map((k) => <path key={`t${k}`} d={`M${-60 + k * 60} -880 q${Math.sin(f / 7 + k) * 40} 120 ${Math.sin(f / 5 + k) * 20} 220`} stroke="#5A6280" strokeWidth={12} fill="none" strokeLinecap="round" />)}
      <path d="M-200 -900 Q-200 -1060 0 -1080 Q200 -1060 200 -900 Q0 -860 -200 -900 Z" fill="#A9B2C6" {...OL} strokeWidth={10} />
      <ellipse cx={0} cy={-950} rx={60} ry={34} fill={RED} {...OL} strokeWidth={8} />
      <ellipse cx={0} cy={-950} rx={110} ry={70} fill="#FF4A4A" opacity={0.3 + 0.2 * Math.sin(f / 4 + ph)} filter="url(#blur)" />
    </g>
  );
};
const Grunt: React.FC<{x: number; f: number; up: number; hit: number}> = ({x, f, up, hit}) => {
  if (up <= 0 || hit >= 1) return null;
  const y = GROUND + 120 * (1 - easeOut(up));
  return (
    <g transform={`translate(${x} ${y}) rotate(${-50 * ease(hit)}) scale(${1 - 0.4 * hit})`} opacity={1 - hit}>
      <ellipse cx={0} cy={4} rx={60} ry={12} fill="#000" opacity={0.25} />
      <rect x={-40} y={-150} width={80} height={110} rx={36} fill="#9A4AD9" {...OL} strokeWidth={6} />
      {[-18, 18].map((lx) => <rect key={lx} x={lx - 12} y={-50} width={24} height={50} rx={10} fill="#7A3FB8" {...OL} strokeWidth={5} />)}
      <ellipse cx={0} cy={-200} rx={56} ry={50} fill={SLIME} {...OL} strokeWidth={6} />
      {[-20, 20].map((ax) => <g key={ax}><path d={`M${ax} -244 q${ax * 0.6} -40 ${ax * 1.2} -50`} stroke={SLIME} strokeWidth={8} fill="none" /><circle cx={ax * 2.2} cy={-296} r={10} fill={GOLD} stroke={NAVY} strokeWidth={4} /></g>)}
      <ellipse cx={-14} cy={-206} rx={14} ry={18} fill="#fff" stroke={NAVY} strokeWidth={4} /><circle cx={-18} cy={-204} r={7} fill={NAVY} />
      <ellipse cx={18} cy={-206} rx={14} ry={18} fill="#fff" stroke={NAVY} strokeWidth={4} /><circle cx={14} cy={-204} r={7} fill={NAVY} />
      <path d="M-20 -176 q20 10 40 0" stroke={NAVY} strokeWidth={5} fill="none" />
      <g transform={`translate(-40 -110) rotate(${Math.sin(f / 3) * 4})`}>
        <rect x={-70} y={-12} width={70} height={22} rx={8} fill="#5A6280" {...OL} strokeWidth={4} />
        <circle cx={-74} cy={-1} r={8} fill="#FF5A5A" />
      </g>
      {hit > 0 ? <circle cx={0} cy={-150} r={120 * hit} fill="#FFFFFF" opacity={0.8 * (1 - hit)} /> : null}
    </g>
  );
};
const LAIR_X = 1840;
const Planet: React.FC<{f: number; cam: number; door: number}> = ({f, cam, door}) => (
  <g>
    <defs>
      <linearGradient id="sky7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A0E3A" /><stop offset="0.55" stopColor="#6A2A7A" /><stop offset="1" stopColor="#E06A5A" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky7)" />
    <Stars f={f} seed={9} n={40} h={700} />
    {/* fleet overhead */}
    {[[200, 560, 0.3], [700, 520, 0.25], [900, 640, 0.2], [420, 680, 0.18]].map(([x, y, s], i) => <Ship key={i} x={((x - cam * 0.1 + f * 1.5) % 1200 + 1200) % 1200 - 60} y={y} s={s} f={f} />)}
    {/* far mountains + tripods (parallax) */}
    <g transform={`translate(${-cam * 0.35} 0)`}>
      <path d="M-100 1000 L120 820 L300 950 L520 780 L760 960 L980 820 L1260 980 L1500 840 L1800 1000 V1200 H-100 Z" fill="#4A1E5A" />
      <Tripod x={260 + f * 0.8} f={f} s={0.5} ph={0} />
      <Tripod x={980 - f * 0.6} f={f} s={0.42} ph={2} />
      <Tripod x={1500 + f * 0.5} f={f} s={0.55} ph={4} />
    </g>
    <g transform={`translate(${-cam * 0.6} 0)`}>
      <path d="M-100 1080 L200 960 L420 1060 L700 940 L980 1080 L1300 960 L1600 1070 L1900 980 L2200 1080 V1200 H-100 Z" fill="#5E2A62" />
    </g>
    {/* ground */}
    <g transform={`translate(${-cam} 0)`}>
      <rect x={-20} y={GROUND} width={2400} height={740} fill="#3A1A40" />
      <rect x={-20} y={GROUND} width={2400} height={22} fill="#8E4A7A" />
      {[...Array(18)].map((_, i) => <ellipse key={i} cx={i * 140 + rnd(i, 5) * 60} cy={GROUND + 120 + rnd(i, 6) * 500} rx={40 + rnd(i, 7) * 50} ry={14} fill="#2E1234" />)}
      {[[520, 1], [1080, 0], [1560, 1]].map(([rx, k], i) => (
        <g key={i}>
          <path d={`M${rx - 90} ${GROUND} Q${rx - 80} ${GROUND - 130} ${rx} ${GROUND - 140} Q${rx + 90} ${GROUND - 120} ${rx + 100} ${GROUND} Z`} fill="#6A3A6E" {...OL} strokeWidth={6} />
          {k ? <path d={`M${rx + 120} ${GROUND} q-10 -120 30 -180 q10 60 -10 180`} fill="#3FBF9A" {...OL} strokeWidth={5} /> : null}
        </g>
      ))}
      {/* the landed ship */}
      <g transform={`translate(120 ${GROUND - 120}) rotate(-6)`}><Ship x={0} y={0} s={0.9} f={f} /></g>
      {/* the king's lair */}
      <g>
        <path d={`M${LAIR_X - 330} ${GROUND} L${LAIR_X - 300} ${GROUND - 520} L${LAIR_X - 150} ${GROUND - 700} L${LAIR_X + 150} ${GROUND - 700} L${LAIR_X + 300} ${GROUND - 520} L${LAIR_X + 330} ${GROUND} Z`} fill="#4A2A5A" {...OL} strokeWidth={8} />
        <path d={`M${LAIR_X - 150} ${GROUND - 700} L${LAIR_X} ${GROUND - 820} L${LAIR_X + 150} ${GROUND - 700}`} fill="#5A2A8C" {...OL} strokeWidth={8} />
        <rect x={LAIR_X - 150} y={GROUND - 420} width={300} height={420} rx={20} fill="#3A4566" {...OL} strokeWidth={7} />
        <path d={`M${LAIR_X} ${GROUND - 420} V${GROUND}`} stroke={NAVY} strokeWidth={6} />
        {[0, 1, 2].map((k) => <rect key={k} x={LAIR_X - 130} y={GROUND - 380 + k * 120} width={260} height={16} rx={6} fill="#5A6280" />)}
        <rect x={LAIR_X - 120} y={GROUND - 620} width={240} height={150} rx={14} fill="#0B1020" stroke="#9AA6C0" strokeWidth={10} />
        <rect x={LAIR_X - 108} y={GROUND - 608} width={216} height={126} rx={8} fill={LASER} opacity={door * (0.25 + 0.15 * Math.sin(f / 3))} />
        {door > 0 ? <text x={LAIR_X} y={GROUND - 528} fontFamily="Lilita One" fontSize={40} fill="#fff" textAnchor="middle" opacity={door}>CODE?</text> : null}
        <circle cx={LAIR_X + 200} cy={GROUND - 300} r={14} fill={RED} opacity={0.5 + 0.5 * Math.sin(f / 3)} />
      </g>
    </g>
  </g>
);

// =====================================================================================================
// overlays
// =====================================================================================================
const Quest: React.FC<{f: number; at: number; text: string; done?: number; until?: number}> = ({f, at, text, done = 1e9, until = 1e9}) => {
  if (f < at || f > until + 8) return null;
  const tick = f >= done;
  return (
    <div style={{position: 'absolute', top: 490, width: '100%', display: 'flex', justifyContent: 'center', opacity: 1 - progress(f, until, 8)}}>
      <div style={{transform: `scale(${pop(f, at, 8) * (1 + 0.15 * pulse(f, done, 10))})`, background: tick ? '#2E8A4A' : '#1F2340', border: `6px solid ${tick ? '#8EF59A' : GOLD}`,
        borderRadius: 26, padding: '10px 28px', display: 'flex', gap: 14, alignItems: 'center', boxShadow: `0 8px 0 ${NAVY}`}}>
        <span style={txt(40, tick ? '#8EF59A' : GOLD, 7)}>{tick ? '✔' : 'QUEST:'}</span>
        <span style={txt(44, '#FFFFFF', 8)}>{text}</span>
      </div>
    </div>
  );
};
// picture-maths puzzle icons (24x24 boxes drawn at size px)
const IconAlien: React.FC = () => (<g>
  <ellipse cx={12} cy={13} rx={8.5} ry={8} fill={SLIME} stroke={NAVY} strokeWidth={1.4} />
  <path d="M8 5.5 q-2 -3 -4 -3.5 M16 5.5 q2 -3 4 -3.5" stroke={SLIME} strokeWidth={1.6} fill="none" /><circle cx={4} cy={2} r={1.4} fill={GOLD} /><circle cx={20} cy={2} r={1.4} fill={GOLD} />
  <ellipse cx={9} cy={12.5} rx={2.4} ry={3} fill="#fff" stroke={NAVY} strokeWidth={0.8} /><ellipse cx={15} cy={12.5} rx={2.4} ry={3} fill="#fff" stroke={NAVY} strokeWidth={0.8} />
  <circle cx={9} cy={13} r={1.2} fill={NAVY} /><circle cx={15} cy={13} r={1.2} fill={NAVY} /><path d="M9.5 17.5 q2.5 1.5 5 0" stroke={NAVY} strokeWidth={1} fill="none" />
</g>);
const IconSaucer: React.FC = () => (<g>
  <ellipse cx={12} cy={11} rx={5} ry={4.5} fill="#BDE6FF" stroke={NAVY} strokeWidth={1.2} />
  <ellipse cx={12} cy={14} rx={11} ry={4} fill={HULL} stroke={NAVY} strokeWidth={1.4} />
  {[5, 9.5, 14.5, 19].map((x) => <circle key={x} cx={x} cy={14.4} r={1} fill={GOLD} />)}
  <path d="M8 18 l-2 4 M16 18 l2 4" stroke="#6FE3FF" strokeWidth={1.6} />
</g>);
const IconTripod: React.FC = () => (<g>
  <path d="M10 10 L5 22 M12 10 L12 22 M14 10 L19 22" stroke="#8A93A8" strokeWidth={1.8} strokeLinecap="round" />
  <path d="M4 9 Q4 2 12 2 Q20 2 20 9 Q12 11 4 9 Z" fill="#A9B2C6" stroke={NAVY} strokeWidth={1.3} />
  <ellipse cx={12} cy={6.5} rx={2.4} ry={1.4} fill={RED} />
</g>);
const PI_ICON: Record<string, React.FC> = {A: IconAlien, S: IconSaucer, T: IconTripod};
const PUZZLE: [string[], string][] = [[['A', 'A', 'A'], '30'], [['S', 'S', 'A'], '20'], [['T', 'T', 'S'], '13'], [['S', 'A', 'T'], '?']];
const Puzzle: React.FC<{q: number}> = ({q}) => {
  if (q < Q.screen) return null;
  const at = [Q.p1, Q.p2, Q.p3, Q.p4];
  return (
    <div style={{position: 'absolute', top: 1235, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `scale(${pop(q, Q.screen, 9)})`, width: 900, background: '#0B1020', border: `8px solid ${LASER}`, borderRadius: 34, padding: '20px 30px',
        boxShadow: `0 0 40px ${LASER}, 0 12px 0 ${NAVY}`, display: 'flex', flexDirection: 'column', gap: 6}}>
        <span style={{...txt(40, LASER, 6), textAlign: 'center'}}>ENTER THE CODE TO OPEN THE DOOR</span>
        {PUZZLE.map(([icons, ans], i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `scale(${pop(q, at[i], 7)})`, opacity: q >= at[i] ? 1 : 0}}>
            {icons.map((ic, j) => {
              const I = PI_ICON[ic];
              return <React.Fragment key={j}>
                {j > 0 ? <span style={txt(64, '#FFFFFF', 8)}>+</span> : null}
                <svg width={92} height={92} viewBox="0 0 24 24" style={{overflow: 'visible'}}><I /></svg>
              </React.Fragment>;
            })}
            <span style={txt(64, '#FFFFFF', 8)}>=</span>
            <span style={{...txt(72, ans === '?' ? GOLD : '#FFFFFF', 9), width: 90, textAlign: 'center', transform: ans === '?' ? `scale(${1 + 0.1 * Math.sin(q / 4)})` : undefined}}>{ans}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
const EndAsk: React.FC<{q: number}> = ({q}) => q < Q.card ? null : (
  <div style={{position: 'absolute', top: 1720, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
    <span style={{...txt(58, GOLD, 9), transform: `scale(${pop(q, Q.card, 8) * (1 + 0.03 * Math.sin(q / 6))})`}}>COMMENT THE CODE ⬇</span>
    <span style={{...txt(40, '#FFFFFF', 7), transform: `scale(${pop(q, Q.card + 8, 8)})`}}>+ what should happen next</span>
  </div>
);
const Credit: React.FC<{f: number; at: number; until: number; text: string}> = ({f, at, until, text}) => {
  if (f < at || f > until + 8) return null;
  return (
    <div style={{position: 'absolute', top: 1260, width: '100%', display: 'flex', justifyContent: 'center', opacity: 1 - progress(f, until, 8)}}>
      <div style={{transform: `scale(${pop(f, at, 8)}) rotate(-2deg)`, background: PURPLE, border: '6px solid #fff', borderRadius: 24, padding: '8px 26px', boxShadow: `0 8px 0 ${NAVY}`}}>
        <span style={txt(40, '#FFFFFF', 7)}>💡 {text}</span>
      </div>
    </div>
  );
};

// =====================================================================================================
// the shot for episode frame m (no HUD)
// =====================================================================================================
const kingLines: Line[] = [{at: T.kLine, text: "You'll never take me alive!", x: 700, bx: 650, y: 1150, size: 56, until: T.kEnd}];
const heroShip: [number, number][] = [[0, 190], [T.run, 190], [T.alien, 1080 + 260], [T.skid + 4, 1080 + 340]];
const camShip: [number, number][] = [[T.run + 4, 0], [T.alien + 6, 1080]];
const heroOut: [number, number][] = [[T.outLand, 1080 + 600], [T.outLand + 4, 1080 + 600], [T.console - 2, CONSOLE_X - 200]];
const camOut: [number, number][] = [[T.outLand + 2, 1080], [T.console - 4, 2160]];
const heroPlanet: [number, number][] = [[0, 300], [8, 300], [20, 460], [30, 460], [46, 800], [56, 800], [66, 1060], [76, 1060], [Q.door - 6, LAIR_X - 300]];
const GRUNTS: [number, number][] = [[880, Q.g1], [1220, Q.g2], [1480, Q.g3]];
const camPlanet = (q: number) => Math.max(0, Math.min(1080, track(q, heroPlanet) - 420));

const Shot: React.FC<{m: number; f: number}> = ({m, f}) => {
  // ---- teleport + corridor + king + run + swallow
  if (m < T.belly) {
    const zoom = m >= T.zOut && m < T.back;
    const out = zoom ? (m < T.fleet ? ease(progress(m, T.zOut, 14)) : m < T.zIn ? 1 : 1 - ease(progress(m, T.zIn, 14))) : 0;
    const cam = track(m, camShip);
    const hx = track(m, heroShip);
    const open = m < T.alien + 4 ? 0 : m < T.swallow - 6 ? ease(progress(m, T.alien + 4, 8)) : m < T.swallow ? 1 : 1 - ease(progress(m, T.swallow, 4));
    const lunge = ease(progress(m, T.swallow - 6, 6)) * (1 - ease(progress(m, T.swallow + 4, 8)));
    const eaten = m >= T.swallow - 1;
    const scr = m >= T.scr && m < T.kEnd + 6 ? <g opacity={Math.min(1, (m - T.scr) / 4) * (1 - progress(m, T.kEnd, 6))}>
      <clipPath id="kclip"><rect x={-222} y={8} width={444} height={284} rx={16} /></clipPath>
      <g clipPath="url(#kclip)"><rect x={-230} y={0} width={460} height={300} fill="#1A0E3A" />
        <g transform="translate(0 312)"><AlienKing f={f} mouth={typing(m, kingLines)} s={0.56} /></g>
        {[...Array(8)].map((_, i) => <rect key={i} x={-230} y={((f * 4 + i * 40) % 300)} width={460} height={4} fill="#fff" opacity={0.08} />)}</g>
    </g> : null;
    const tele = m >= T.beam && m < T.appear + 14;
    const inner = (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <ShipInterior f={f} cam={cam} alarm={m >= T.scr ? 1 : 0} screen={scr} />
        <g transform={`translate(${-cam} 0)`}>
          {tele ? <g opacity={1 - progress(m, T.appear + 4, 10)}>
            <rect x={190 - 70} y={0} width={140} height={GROUND} fill={LASER} opacity={0.35} filter="url(#blur)" />
            <rect x={190 - 30} y={0} width={60} height={GROUND} fill="#FFFFFF" opacity={0.8} />
          </g> : null}
          {!eaten && m >= T.appear ? <Hero f={f} x={hx} scale={m < T.appear + 6 ? pop(m, T.appear, 6) : 1} look={m < T.run ? Math.sin(m / 10) : 1}
            emo={m < T.scr ? 'wow' : m < T.quest ? 'shock' : m < T.alien + 4 ? 'determined' : 'shock'} walk={moving(m, heroShip)} armour={0} sweat={m >= T.roar} /> : null}
          {m >= T.alien - 10 ? <g transform={`translate(0 ${-700 * (1 - easeOut(progress(m, T.alien - 10, 10)))})`}>
            <BigAlien f={f} x={ALIEN_X} open={open} lunge={lunge} full={eaten ? 1 : 0} roar={pulse(m, T.roar, 14)} /></g> : null}
        </g>
      </svg>
    );
    return (
      <AbsoluteFill>
        {zoom ? <AbsoluteFill style={{transform: `scale(${lerp(4, 1, out)})`, transformOrigin: '540px 760px', opacity: out}}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><Defs /><Fleet f={f} /></svg></AbsoluteFill> : null}
        <AbsoluteFill style={{transform: `scale(${lerp(1, 0.12, out)})`, transformOrigin: '540px 900px', opacity: 1 - out}}>{inner}</AbsoluteFill>
        <Bubbles f={m} lines={kingLines} />
        <Flash f={m} at={T.beam} col={LASER} max={0.6} />
        {m >= T.swallow && m < T.swallow + 6 ? <AbsoluteFill style={{background: '#000', opacity: 0.5}} /> : null}
      </AbsoluteFill>
    );
  }
  // ---- belly
  if (m < T.burst) {
    const grabbed = m >= T.grab;
    const bx = track(m, [[T.land, 360], [T.grab - 8, 360], [T.grab, 640]]);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs />
          <Belly f={f} glow={m >= T.glow && !grabbed ? 1 : 0} shake={m >= T.s1 ? 1 : 0.2} />
          {!grabbed ? <BlasterProp x={800} y={GROUND - 60 + Math.sin(f / 5) * 6} r={-12} s={1.1} /> : null}
          <Hero f={f} x={bx} y={m < T.land ? GROUND - 600 * (1 - ease(progress(m, T.belly, 6))) : GROUND} look={1} emo={m < T.glow ? 'shock' : m < T.aim ? 'wow' : 'determined'}
            walk={moving(m, [[T.grab - 8, 360], [T.grab, 640]])} blaster={grabbed ? 1 : 0} aim={m >= T.aim ? -30 : 0} armF={m >= T.aim ? -110 : grabbed ? -40 : undefined} sweat={m < T.glow} />
          {[T.s1, T.s2, T.s3].map((s, i) => <LaserBolt key={i} from={[740, GROUND - 330]} to={[1100, GROUND - 560 - i * 60]} u={(m - s) / 6} w={16} />)}
        </svg>
        <ItemCard f={m} at={T.card} until={T.cardEnd} icon="blaster" title="LASER BLASTER" sub="Zaps anything in its way" col={LASER} x={540} y={1300} w={760} />
        <Flash f={m} at={T.s3 + 2} col="#FFFFFF" max={0.5} />
      </AbsoluteFill>
    );
  }
  // ---- burst out, run to the bridge, lever
  if (m < T.dive) {
    const cam = track(m, camOut);
    const hx = track(m, heroOut);
    const hy = m < T.outLand ? GROUND - 260 * Math.sin(Math.PI * progress(m, T.burst, T.outLand - T.burst)) : GROUND;
    const goo = progress(m, T.burst, 20);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs />
          <ShipInterior f={f} cam={cam} alarm={1} />
          <g transform={`translate(${-cam} 0)`}>
            {[...Array(14)].map((_, i) => { const a = -Math.PI * rnd(i, 21), d = 200 + rnd(i, 22) * 500; const gx = ALIEN_X - 160 + Math.cos(a) * d * easeOut(goo), gy = GROUND - 300 + Math.sin(a) * d * easeOut(goo) + 900 * goo * goo;
              return <circle key={i} cx={gx} cy={Math.min(GROUND - 10, gy)} r={20 + rnd(i, 23) * 30} fill={SLIME} {...OL} strokeWidth={5} opacity={goo < 1 ? 1 : 0.9} />; })}
            <Boom x={ALIEN_X - 160} y={GROUND - 300} t={progress(m, T.burst, 14)} s={2.2} col={SLIME} />
            <Hero f={f} x={hx} y={hy} look={1} emo={m < T.console ? 'determined' : 'happy'} walk={moving(m, heroOut)} blaster={1} armF={m >= T.lever - 4 && m < T.lever + 4 ? -150 : -40} />
          </g>
        </svg>
        <Flash f={m} at={T.burst} col={SLIME} max={0.7} />
      </AbsoluteFill>
    );
  }
  // ---- landing (exterior)
  if (m < T.planet) {
    const u = progress(m, T.dive, T.landed - T.dive);
    const sx = lerp(-200, 560, ease(u)), sy = lerp(300, GROUND - 120, ease(u));
    const dust = progress(m, T.landed - 2, 20);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(m * 3) * 12 * pulse(m, T.landed - 2, 10)}px 0)`}}>
          <Defs />
          <Planet f={f} cam={0} door={0} />
          <rect width={1080} height={1920} fill="#1A0E3A" opacity={0.2} />
          <g transform={`translate(${sx} ${sy}) rotate(${lerp(28, -6, ease(u))})`}>
            {u < 1 ? <path d="M-170 -10 L-420 -60 L-420 60 L-170 10 Z" fill="#FF9A3A" opacity={0.8} /> : null}
            <Ship x={0} y={0} s={1.1} f={f} />
          </g>
          {dust > 0 && dust < 1 ? [...Array(10)].map((_, i) => <circle key={i} cx={560 + (i - 4.5) * 90 * easeOut(dust)} cy={GROUND - 30 - rnd(i, 3) * 80 * dust} r={40 + 50 * dust} fill="#C88AA8" opacity={0.7 * (1 - dust)} />) : null}
        </svg>
      </AbsoluteFill>
    );
  }
  // ---- planet: run and gun to the lair, the puzzle
  const q = m - T.planet;
  const cam = camPlanet(q);
  const hx = track(q, heroPlanet);
  const shoot = GRUNTS.map(([, z]) => q >= z - 2 && q < z + 6).some(Boolean);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <Planet f={f} cam={cam} door={progress(q, Q.screen - 6, 6)} />
        <g transform={`translate(${-cam} 0)`}>
          {GRUNTS.map(([gx, z], i) => <Grunt key={i} x={gx} f={f} up={progress(q, z - 12, 6)} hit={progress(q, z + 2, 10)} />)}
          {GRUNTS.map(([gx, z], i) => <LaserBolt key={`b${i}`} from={[hx + 90, GROUND - 260]} to={[gx, GROUND - 150]} u={(q - z) / 5} w={14} />)}
          <Hero f={f} x={hx} look={q >= Q.door ? 0.4 : 1} emo={q < Q.door ? 'determined' : q < Q.p4 ? 'wow' : 'think'} walk={moving(q, heroPlanet)} blaster={1}
            armF={shoot ? -95 : -40} aim={0} />
        </g>
      </svg>
      <Puzzle q={q} />
      <EndAsk q={q} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// sound
// =====================================================================================================
const cues = (): Cue[] => [
  [T.beam, SFX('teleport'), 0.8], [T.appear, TT('pop'), 0.5], [T.zOut, TT('whoosh'), 0.6], [T.fleet + 4, SFX('thunder'), 0.3],
  ...[0, 1, 2, 3].map((k) => [T.fleet + 6 + k * 8, SFX('zap'), 0.25] as Cue), [T.zIn, TT('whoosh'), 0.6],
  [T.scr, SFX('blip1'), 0.6], ...babble(kingLines, 'wblip', 0.9), [T.kLine + 2, SFX('mk_roar'), 0.25],
  [T.quest, TT('pop'), 0.7], [T.quest + 2, TT('sparkle'), 0.4], [T.run, TT('whoosh'), 0.4],
  [T.alien - 10, SFX('thud'), 0.7], [T.roar, SFX('mk_roar'), 0.9], [T.skid, SFX('huh'), 0.6], [T.swallow, SFX('gulp'), 1], [T.gulp, SFX('mk_thud'), 0.5],
  [T.land, SFX('thud'), 0.5], [T.land + 6, SFX('hurt'), 0.4], [T.glow, TT('sparkle'), 0.6], [T.grab, TT('pop'), 0.7], [T.card, SFX('fanfare'), 0.45],
  ...[T.s1, T.s2, T.s3].map((s) => [s, SFX('laser'), 0.8] as Cue), [T.burst, SFX('mk_smash'), 0.9], [T.burst + 1, SFX('splat'), 0.8],
  [T.outLand, SFX('thud'), 0.5], [T.console - 4, TT('whoosh'), 0.4], [T.done, SFX('levelup'), 0.4], [T.lever, SFX('clank'), 0.7], [T.lever + 2, SFX('alarm'), 0.5],
  [T.dive, SFX('engine'), 0.8], [T.landed - 2, SFX('mk_thud'), 1], [T.landed, SFX('collapse'), 0.4],
  [T.planet + 2, TT('pop'), 0.6], ...GRUNTS.flatMap(([, z]) => [[T.planet + z - 12, TT('boing'), 0.3], [T.planet + z, SFX('laser'), 0.8], [T.planet + z + 3, SFX('zap'), 0.5]] as Cue[]),
  [T.planet + Q.door - 4, SFX('clank'), 0.5], [T.planet + Q.screen, SFX('blip2'), 0.7],
  ...[Q.p1, Q.p2, Q.p3, Q.p4].map((p, i) => [T.planet + p, `cyoa/sfx/blip${i + 1}`, 0.6] as Cue), [T.planet + Q.p4 + 2, SFX('hmm'), 0.5],
  [T.planet + Q.card, TT('whoosh'), 0.5], [T.planet + Q.card + 1, TT('pop'), 0.7], [T.planet + Q.card + 9, TT('pop'), 0.6], [T.planet + Q.card + 12, TT('sparkle'), 0.4],
];

// =====================================================================================================
// the episode (after the cold open; wrapped in WithYouChose for the OUTER SPACE vote)
// =====================================================================================================
export const CQ07Space: React.FC = () => {
  const m = useCurrentFrame();
  const ready = useFont();
  const blaster = m >= T.slot;
  const hud: HudState = {
    hp: 100, coins: 0, level: 1, run: 2, armour: 0,
    weapon: blaster ? Math.min(1, (m - T.slot) / 8) : 0, weaponIcon: blaster ? 'blaster' : undefined, weaponLabel: blaster ? 'BLASTER' : undefined,
    danger: m >= T.alien && m < T.burst ? 1 : 0,
    chapter: m < T.planet ? 'CHAPTER 1 · OUTER SPACE' : 'CHAPTER 1 · THE PLANET',
  };
  const hideHud = m >= T.zOut && m < T.back;
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Shot m={m} f={m} />
      {ready && !hideHud ? <Hud f={m} s={hud} /> : null}
      {ready ? <>
        <Quest f={m} at={T.quest} text="GET TO THE BRIDGE" done={T.done} until={T.dive - 4} />
        <Quest f={m} at={T.planet + 4} text="REACH THE KING'S LAIR" done={T.planet + Q.door} until={T.planet + Q.screen + 4} />
        <Credit f={m} at={T.alien} until={T.swallow + 4} text="IDEA FROM THE COMMENTS" />
        <Credit f={m} at={T.planet + 10} until={T.planet + 50} text="TRIPODS: IDEA FROM THE COMMENTS" />
      </> : null}
      <Sounds cues={cues()} />
      <Track src="cyoa/danger.wav" from={0} to={T.planet + Q.door} vol={0.28} />
      <Track src="cyoa/wizard.wav" from={T.planet + Q.door - 10} to={CQ07_MAIN_FRAMES} vol={0.45} />
    </AbsoluteFill>
  );
};

// cold open: the swallow, close up, no HUD; then a fast rewind
export const CQ07Cold: React.FC = () => {
  const k = useCurrentFrame();
  useFont();
  const rew = k >= COLD.len;
  const m = rew ? Math.round(lerp(T.swallow + 10, T.alien - 30, ease((k - COLD.len) / COLD.rew))) : T.swallow - 22 + k;
  const zoom = rew ? 1.5 - 0.4 * ease((k - COLD.len) / COLD.rew) : 1.5 + 0.1 * (k / COLD.len);
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '420px 900px', filter: rew ? 'saturate(0.35) contrast(1.15)' : undefined}}>
        <Shot m={m} f={m} />
      </AbsoluteFill>
      {rew ? (
        <AbsoluteFill>
          {[...Array(6)].map((_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: ((k * 97 + i * 330) % 1920), height: 10 + (i % 3) * 8, background: '#FFFFFF', opacity: 0.18}} />)}
          <div style={{position: 'absolute', top: 160, left: 70, display: 'flex', gap: 4, transform: `scale(${pop(k, COLD.len, 4)})`}}>
            {[0, 1].map((t) => <svg key={t} width={90} height={90} viewBox="0 0 24 24"><path d="M20 4 L8 12 L20 20 Z" fill="#FFFFFF" stroke={NAVY} strokeWidth={1.6} strokeLinejoin="round" /></svg>)}
          </div>
        </AbsoluteFill>
      ) : null}
      <Sounds cues={[[4, SFX('mk_roar'), 0.9], [22, SFX('gulp'), 1], [24, SFX('mk_thud'), 0.6], [COLD.len, SFX('rewind'), 0.8]]} />
    </AbsoluteFill>
  );
};
