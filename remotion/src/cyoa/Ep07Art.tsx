// Comment Quest ep7 art: detailed space props (all our own designs). Every piece is built from layered shapes:
// gradient fills, panel lines, lights, shading and small greebles. Coordinates: 1080x1920, GROUND = 1180.
import React from 'react';
import {NAVY, RED, clamp01, ease, easeOut} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {GOLD, LASER, lerp} from './kit';

export const SLIME = '#7BD94A', HULL = '#C9D2E3', FLEET_BLUE = '#3F6FE0', ENEMY = '#8E3FD0', EVIL = '#FF3F7A';
const sw = (w: number) => ({...OL, strokeWidth: w});
const blinkOn = (f: number, p: number, ph = 0) => Math.floor((f + ph) / p) % 2 === 0;

// =====================================================================================================
// shared gradients (render once inside each <svg>)
// =====================================================================================================
const RG: React.FC<{id: string; c: string; c0?: string; o0?: number}> = ({id, c, c0 = '#FFFFFF', o0 = 1}) => (
  <radialGradient id={id}><stop offset="0" stopColor={c0} stopOpacity={o0} /><stop offset="0.28" stopColor={c} stopOpacity={0.9} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
);
const LG: React.FC<{id: string; stops: [number, string][]; x2?: number; y2?: number}> = ({id, stops, x2 = 0, y2 = 1}) => (
  <linearGradient id={id} x1="0" y1="0" x2={x2} y2={y2}>{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>
);
export const Art7Defs: React.FC = () => (
  <defs>
    <filter id="a7soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
    <radialGradient id="a7puff" cx="0.4" cy="0.3" r="0.75"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#F6F3FC" /><stop offset="1" stopColor="#CFC6E4" /></radialGradient>
    <radialGradient id="a7puffD" cx="0.5" cy="0.3" r="0.7"><stop offset="0" stopColor="#D9D1EC" /><stop offset="1" stopColor="#A89CC8" /></radialGradient>
    <RG id="a7gC" c={LASER} /><RG id="a7gR" c="#FF4A4A" /><RG id="a7gO" c="#FF9A2A" c0="#FFF6B0" /><RG id="a7gP" c={EVIL} />
    <RG id="a7gG" c="#9BFF5A" /><RG id="a7gY" c="#FFD84A" c0="#FFFFFF" /><RG id="a7smoke" c="#4A4660" c0="#6A6680" o0={0.9} />
    <RG id="a7neb1" c="#6A2AB8" c0="#9A5AE8" o0={0.5} /><RG id="a7neb2" c="#1E8A9A" c0="#3FC8C8" o0={0.4} /><RG id="a7neb3" c="#B83A8A" c0="#E86AB0" o0={0.4} />
    <LG id="a7hull" stops={[[0, '#F4F7FC'], [0.45, '#C9D2E3'], [1, '#8691AE']]} />
    <LG id="a7hullD" stops={[[0, '#9AA6C0'], [1, '#4E5878']]} />
    <LG id="a7enemy" stops={[[0, '#C88AF0'], [0.5, '#8E3FD0'], [1, '#4A1A7A']]} />
    <LG id="a7glass" stops={[[0, '#BFF0FF'], [0.5, '#3FA9FF'], [1, '#1A4A9A']]} />
    <LG id="a7eglass" stops={[[0, '#FFC8E8'], [0.5, '#FF5AA8'], [1, '#8A1A5A']]} />
    <LG id="a7space" stops={[[0, '#02030F'], [0.5, '#090A2A'], [1, '#14103A']]} />
    <radialGradient id="a7planet" cx="0.35" cy="0.25" r="0.8"><stop offset="0" stopColor="#7FE8B4" /><stop offset="0.35" stopColor="#3A9C74" /><stop offset="0.75" stopColor="#1E5A4A" /><stop offset="1" stopColor="#0C2A2A" /></radialGradient>
    <radialGradient id="a7atmo"><stop offset="0.9" stopColor="#7BE3B0" stopOpacity={0} /><stop offset="0.955" stopColor="#9BF5D0" stopOpacity={0.75} /><stop offset="1" stopColor="#7BE3B0" stopOpacity={0} /></radialGradient>
    <radialGradient id="a7night" cx="0.85" cy="0.5" r="0.75"><stop offset="0" stopColor="#020414" stopOpacity={0.85} /><stop offset="1" stopColor="#020414" stopOpacity={0} /></radialGradient>
    <radialGradient id="a7moon" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#E8E2F0" /><stop offset="0.6" stopColor="#9A92B0" /><stop offset="1" stopColor="#4A4466" /></radialGradient>
    <radialGradient id="a7slime" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#C8FF8A" /><stop offset="0.45" stopColor="#7BD94A" /><stop offset="1" stopColor="#3E8A22" /></radialGradient>
    <radialGradient id="a7flesh" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#E8608A" /><stop offset="0.6" stopColor="#A82A56" /><stop offset="1" stopColor="#4A0A24" /></radialGradient>
    <radialGradient id="a7king" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#C89AF8" /><stop offset="0.5" stopColor="#8E5AD0" /><stop offset="1" stopColor="#5A2A8C" /></radialGradient>
    <LG id="a7acid" stops={[[0, '#C8FF7A'], [0.06, '#7BD94A'], [0.35, '#3E8A22'], [1, '#12300A']]} />
    <LG id="a7sky" stops={[[0, '#120A30'], [0.35, '#3A1A5A'], [0.62, '#8A3A7A'], [0.8, '#E0705A'], [1, '#FFB070']]} />
    <LG id="a7mtn1" stops={[[0, '#6A3A7A'], [1, '#3A1A4A']]} /><LG id="a7mtn2" stops={[[0, '#5A2A62'], [1, '#2A1032']]} />
    <LG id="a7ground" stops={[[0, '#5A2A5A'], [0.15, '#3E1A44'], [1, '#1E0A24']]} />
    <LG id="a7metal" stops={[[0, '#3A4566'], [0.5, '#2A3450'], [1, '#1E263C']]} />
    <LG id="a7floor" stops={[[0, '#262E48'], [1, '#0E1222']]} />
    <LG id="a7lair" stops={[[0, '#6A4A8A'], [1, '#2A1A3A']]} />
    <LG id="a7giant" stops={[[0, '#F0B070'], [0.2, '#D08050'], [0.35, '#F0C890'], [0.5, '#B86A4A'], [0.62, '#E8A870'], [0.8, '#A85A3A'], [1, '#E09A6A']]} />
    <LG id="a7beam" stops={[[0, '#FFFFFF'], [0.5, LASER], [1, '#FFFFFF']]} x2={0} y2={1} />
  </defs>
);

// =====================================================================================================
// stars, nebula
// =====================================================================================================
export const Stars: React.FC<{f: number; seed: number; n?: number; h?: number; drift?: number; w?: number; x0?: number}> = ({f, seed, n = 70, h = 1920, drift = 0, w = 1080, x0 = 0}) => (
  <g>{[...Array(n)].map((_, i) => {
    const r = 0.8 + rnd(i, seed + 3) * 2.6, x = x0 + ((rnd(i, seed) * w - f * drift * (0.3 + rnd(i, seed + 1))) % w + w) % w, y = rnd(i, seed + 2) * h;
    const o = 0.35 + 0.65 * Math.abs(Math.sin(f / 9 + i));
    return r > 2.9 ? <g key={i} opacity={o}><path d={`M${x - r * 3} ${y} H${x + r * 3} M${x} ${y - r * 3} V${y + r * 3}`} stroke="#DDE8FF" strokeWidth={1.4} /><circle cx={x} cy={y} r={r * 0.8} fill="#fff" /></g>
      : <circle key={i} cx={x} cy={y} r={r} fill={i % 7 === 0 ? '#BFD8FF' : i % 11 === 0 ? '#FFE0C0' : '#FFFFFF'} opacity={o} />;
  })}</g>
);
const hexPath = (x: number, y: number, r: number) => [...Array(6)].map((_, k) => { const a = (Math.PI / 3) * k + Math.PI / 6; return `${k ? 'L' : 'M'}${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`; }).join(' ') + 'Z';

// =====================================================================================================
// laser bolt + explosion
// =====================================================================================================
export const LaserBolt: React.FC<{from: [number, number]; to: [number, number]; u: number; col?: string; w?: number}> = ({from, to, u, col = LASER, w = 12}) => {
  if (u <= 0 || u >= 1) return null;
  const h = easeOut(clamp01(u * 1.8)), t = ease(clamp01(u * 1.8 - 0.8));
  const a: [number, number] = [lerp(from[0], to[0], t), lerp(from[1], to[1], t)], b: [number, number] = [lerp(from[0], to[0], h), lerp(from[1], to[1], h)];
  const d = `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
  return (
    <g>
      <path d={d} stroke={col} strokeWidth={w * 3.2} strokeLinecap="round" opacity={0.22} />
      <path d={d} stroke={col} strokeWidth={w * 1.6} strokeLinecap="round" opacity={0.5} />
      <path d={d} stroke={col} strokeWidth={w} strokeLinecap="round" />
      <path d={d} stroke="#FFFFFF" strokeWidth={w * 0.4} strokeLinecap="round" />
      {u < 0.25 ? <circle cx={from[0]} cy={from[1]} r={w * 2.4} fill={col === LASER ? 'url(#a7gC)' : 'url(#a7gR)'} /> : null}
    </g>
  );
};
export const Boom: React.FC<{x: number; y: number; t: number; s?: number; col?: string; seed?: number}> = ({x, y, t, s = 1, col = '#FF9A2A', seed = 0}) => {
  if (t < 0 || t > 1) return null;
  const e = easeOut(t);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[...Array(5)].map((_, i) => { const a = rnd(i, seed + 40) * Math.PI * 2, d = 40 + 90 * e;
        return <circle key={`s${i}`} cx={Math.cos(a) * d} cy={Math.sin(a) * d - 40 * t} r={40 + 50 * e} fill="url(#a7smoke)" opacity={0.8 * (1 - t)} />; })}
      <circle r={60 + 120 * e} fill="url(#a7gO)" opacity={1 - t * 0.7} />
      {[...Array(6)].map((_, i) => { const a = (i / 6) * Math.PI * 2 + seed, d = 30 + 60 * e;
        return <circle key={`b${i}`} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={(34 - 10 * (i % 2)) * (1 - t * 0.8)} fill={i % 2 ? col : '#FFD84A'} stroke={NAVY} strokeWidth={4} opacity={1 - t} />; })}
      <circle r={44 * (1 - t)} fill="#FFF6C8" />
      {[...Array(10)].map((_, i) => { const a = rnd(i, seed + 7) * Math.PI * 2, d = 60 + 200 * e;
        return <path key={`k${i}`} d={`M${Math.cos(a) * d * 0.7} ${Math.sin(a) * d * 0.7} L${Math.cos(a) * d} ${Math.sin(a) * d}`} stroke="#FFE07A" strokeWidth={6} strokeLinecap="round" opacity={1 - t} />; })}
      {[...Array(6)].map((_, i) => { const a = rnd(i, seed + 9) * Math.PI * 2, d = 50 + 230 * e;
        return <rect key={`d${i}`} x={-9} y={-6} width={18} height={12} fill="#5A6584" stroke={NAVY} strokeWidth={3}
          transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d + 120 * t * t}) rotate(${t * 400 * (i % 2 ? 1 : -1)})`} opacity={1 - t * 0.6} />; })}
    </g>
  );
};

// =====================================================================================================
// our fleet: frigate (side view, facing right, origin at centre, nose at x 178)
// =====================================================================================================
export const Ship: React.FC<{x: number; y: number; s: number; f: number; fire?: boolean; seed?: number; col?: string}> = ({x, y, s, f, fire = false, seed = 0, col = FLEET_BLUE}) => {
  const fl = 0.85 + 0.15 * Math.sin(f * 1.7 + seed);
  const tur = -18 + 10 * Math.sin(f / 8 + seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-20, 22].map((ey, i) => (
        <g key={i}>
          <ellipse cx={-250} cy={ey} rx={100 * fl} ry={30} fill="url(#a7gC)" />
          <path d={`M-182 ${ey - 13} L${-182 - 120 * fl} ${ey} L-182 ${ey + 13} Z`} fill="#BFF6FF" opacity={0.95} />
        </g>
      ))}
      {/* back wing */}
      <path d="M-56 -42 L-132 -122 L-90 -126 L34 -46 Z" fill="#6E7894" {...sw(6)} />
      <path d="M-124 -116 L-96 -120" stroke={col} strokeWidth={9} strokeLinecap="round" />
      {/* nacelles */}
      {[-20, 22].map((ey, i) => (
        <g key={i}>
          <rect x={-186} y={ey - 18} width={100} height={36} rx={15} fill="url(#a7hullD)" {...sw(6)} />
          {[-164, -146].map((rx) => <rect key={rx} x={rx} y={ey - 18} width={6} height={36} fill="#3E4866" />)}
          <ellipse cx={-186} cy={ey} rx={8} ry={15} fill="#0B1020" stroke="#9AF0FF" strokeWidth={4} />
        </g>
      ))}
      {/* hull */}
      <path d="M-152 -50 L30 -56 Q122 -48 180 2 Q124 48 30 54 L-152 50 Q-170 0 -152 -50 Z" fill="url(#a7hull)" {...sw(8)} />
      <path d="M-160 14 L174 6 Q124 48 30 54 L-152 50 Q-163 32 -160 14 Z" fill="#5A6584" opacity={0.42} />
      <path d="M-150 -44 L28 -50 Q100 -44 140 -20" stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
      {/* stripe + chevrons */}
      <path d="M-154 -4 L158 -12 L168 -3 L-155 6 Z" fill={col} />
      {[0, 1, 2].map((k) => <path key={k} d={`M${-118 + k * 22} -6 l14 0 l-8 10 l-14 0 Z`} fill={GOLD} />)}
      {/* panel lines + rivets */}
      <path d="M-100 -52 V50 M-20 -55 V53 M60 -51 V50 M-152 28 H150 M-40 -30 H40" stroke="#7E89A6" strokeWidth={3} fill="none" />
      {[...Array(8)].map((_, i) => <circle key={i} cx={-140 + i * 36} cy={36} r={2.6} fill="#6A7590" />)}
      {/* windows */}
      {[...Array(8)].map((_, i) => <rect key={i} x={-128 + i * 24} y={-38} width={13} height={9} rx={3} fill={rnd(i, seed + Math.floor(f / 25)) > 0.15 ? '#FFE07A' : '#3A4566'} stroke={NAVY} strokeWidth={2} />)}
      {/* canopy */}
      <path d="M70 -48 Q132 -42 162 -12 L92 -14 Q78 -28 70 -48 Z" fill="url(#a7glass)" stroke={NAVY} strokeWidth={5} />
      <path d="M86 -40 Q120 -36 140 -22" stroke="#E8FAFF" strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* top turret */}
      <g transform="translate(-30 -56)">
        <g transform={`rotate(${tur})`}>
          <rect x={0} y={-10} width={60} height={8} rx={3} fill="#5A6584" stroke={NAVY} strokeWidth={3} />
          <rect x={0} y={1} width={60} height={8} rx={3} fill="#5A6584" stroke={NAVY} strokeWidth={3} />
          {fire && (f + seed) % 9 < 3 ? <circle cx={68} cy={-1} r={20} fill="url(#a7gC)" /> : null}
        </g>
        <path d="M-26 6 Q-26 -22 0 -24 Q26 -22 26 6 Z" fill="#A8B3CB" stroke={NAVY} strokeWidth={5} />
        <rect x={-30} y={2} width={60} height={8} rx={3} fill="#6E7894" stroke={NAVY} strokeWidth={3} />
      </g>
      {/* antenna */}
      <path d="M-142 -50 L-150 -90 M-150 -76 L-138 -80" stroke={NAVY} strokeWidth={4} />
      <circle cx={-150} cy={-92} r={6} fill={blinkOn(f, 10, seed) ? '#FF4A4A' : '#6A2A2A'} />
      {/* front wing */}
      <path d="M-72 32 L-154 124 L-106 128 L42 42 Z" fill="url(#a7hull)" {...sw(6)} />
      <path d="M-72 32 L-154 124" stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />
      <path d="M-144 114 L-110 118" stroke={col} strokeWidth={10} strokeLinecap="round" />
      <circle cx={-82} cy={82} r={15} fill={col} stroke={NAVY} strokeWidth={4} />
      <path d="M-90 85 l8 -10 l8 10" stroke={GOLD} strokeWidth={4} fill="none" />
      {[...Array(6)].map((_, i) => <rect key={i} x={-130 + i * 40} y={44} width={18} height={8} rx={2} fill="#5A6584" />)}
      <circle cx={176} cy={2} r={5} fill={blinkOn(f, 12, seed + 5) ? '#8EF59A' : '#2E5A3A'} />
    </g>
  );
};
// tiny far-away ship silhouette
const ShipTiny: React.FC<{x: number; y: number; s: number; f: number; i: number}> = ({x, y, s, f, i}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-210} cy={0} rx={80 + 10 * Math.sin(f + i)} ry={26} fill="url(#a7gC)" />
    <path d="M-150 -46 L40 -50 Q130 -40 180 0 Q130 40 40 50 L-150 46 Z" fill="#8E99B4" />
    <path d="M-60 -40 L-130 -110 L30 -44 Z M-60 40 L-130 110 L30 44 Z" fill="#6E7894" />
    <path d="M-150 0 L170 -4" stroke={FLEET_BLUE} strokeWidth={16} />
  </g>
);
// fighter (small arrow) facing angle a (degrees)
export const Fighter: React.FC<{x: number; y: number; a: number; s: number; f: number}> = ({x, y, a, s, f}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d={`M-24 0 L${-90 - 20 * Math.sin(f)} 0`} stroke={LASER} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
    <path d="M36 0 L-20 -22 L-10 0 L-20 22 Z" fill="url(#a7hull)" {...sw(4)} />
    <path d="M10 -4 L22 0 L10 4 Z" fill={LASER} />
    <path d="M-14 -16 L-6 -6 M-14 16 L-6 6" stroke={FLEET_BLUE} strokeWidth={4} />
  </g>
);
// cruiser: long gunship, origin at centre, nose at x 380
const Cruiser: React.FC<{x: number; y: number; s: number; f: number; seed?: number}> = ({x, y, s, f, seed = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-34, 34].map((ey, i) => <ellipse key={i} cx={-440} cy={ey} rx={130 + 12 * Math.sin(f + i)} ry={36} fill="url(#a7gC)" />)}
    {[-34, 34].map((ey, i) => <rect key={i} x={-410} y={ey - 26} width={90} height={52} rx={12} fill="url(#a7hullD)" {...sw(6)} />)}
    <path d="M-340 -70 L200 -80 L380 -10 L380 14 L200 80 L-340 76 Z" fill="url(#a7hull)" {...sw(8)} />
    <path d="M-340 20 L380 8 L380 14 L200 80 L-340 76 Z" fill="#5A6584" opacity={0.45} />
    <path d="M-330 0 L370 -8 L372 4 L-330 12 Z" fill={FLEET_BLUE} />
    <path d="M-200 -140 L-40 -140 L0 -76 L-240 -74 Z" fill="url(#a7hull)" {...sw(6)} />
    <path d="M-170 -126 L-60 -126" stroke={LASER} strokeWidth={10} strokeLinecap="round" />
    <path d="M-120 -140 L-120 -190 M-90 -140 L-96 -176" stroke={NAVY} strokeWidth={5} /><circle cx={-120} cy={-194} r={6} fill={blinkOn(f, 9, seed) ? '#FF4A4A' : '#5A2A2A'} />
    {[-260, -180, -100, -20, 60, 140, 220].map((px) => <path key={px} d={`M${px} -76 V76`} stroke="#7E89A6" strokeWidth={3} />)}
    {[...Array(22)].map((_, i) => <rect key={i} x={-310 + (i % 11) * 52} y={-50 + Math.floor(i / 11) * 70} width={18} height={9} rx={3} fill={rnd(i, seed + 3) > 0.25 ? '#FFE07A' : '#3A4566'} />)}
    {[40, 160, 280].map((tx, k) => (
      <g key={tx} transform={`translate(${tx} ${-80 + tx * -0.03})`}>
        <g transform={`rotate(${20 + 10 * Math.sin(f / 7 + k)})`}><rect x={0} y={-6} width={70} height={12} rx={4} fill="#5A6584" stroke={NAVY} strokeWidth={3} /></g>
        <path d="M-24 4 Q-24 -20 0 -22 Q24 -20 24 4 Z" fill="#A8B3CB" stroke={NAVY} strokeWidth={4} />
      </g>
    ))}
  </g>
);
// dreadnought (flagship): origin at centre, nose cannon at x 1000. charge 0..1 lights the cannon
export const Dread: React.FC<{x: number; y: number; s: number; f: number; charge?: number; seed?: number}> = ({x, y, s, f, charge = 0, seed = 0}) => {
  const topY = (px: number) => -130 - (40 * (px + 720)) / 1140;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-80, -26, 28, 82].map((ey, i) => (
        <g key={i}>
          <ellipse cx={-1000} cy={ey} rx={220 + 20 * Math.sin(f / 2 + i)} ry={46} fill="url(#a7gC)" />
          <path d={`M-850 ${ey - 18} L${-1080 - 30 * Math.sin(f + i)} ${ey} L-850 ${ey + 18} Z`} fill="#DFFAFF" />
        </g>
      ))}
      <rect x={-860} y={-120} width={160} height={240} rx={22} fill="url(#a7hullD)" {...sw(8)} />
      {[-80, -26, 28, 82].map((ey, i) => <ellipse key={i} cx={-860} cy={ey} rx={10} ry={20} fill="#0B1020" stroke="#9AF0FF" strokeWidth={5} />)}
      {/* superstructure */}
      <path d="M-560 -150 L-140 -166 L-120 -240 L-520 -228 Z" fill="url(#a7hull)" {...sw(7)} />
      <path d="M-480 -228 L-220 -236 L-230 -300 L-450 -294 Z" fill="url(#a7hull)" {...sw(7)} />
      <path d="M-420 -294 L-280 -298 L-290 -340 L-400 -338 Z" fill="url(#a7hull)" {...sw(6)} />
      <path d="M-406 -318 L-296 -320" stroke={LASER} strokeWidth={12} strokeLinecap="round" />
      {[...Array(8)].map((_, i) => <rect key={i} x={-500 + i * 44} y={-212} width={22} height={10} rx={3} fill="#FFE07A" />)}
      {[...Array(5)].map((_, i) => <rect key={i} x={-440 + i * 40} y={-276} width={20} height={10} rx={3} fill={rnd(i, seed) > 0.2 ? '#FFE07A' : '#3A4566'} />)}
      {[-380, -340, -300].map((mx, i) => <g key={mx}><path d={`M${mx} -338 L${mx + 4} ${-400 - i * 30}`} stroke={NAVY} strokeWidth={6} /><circle cx={mx + 4} cy={-404 - i * 30} r={7} fill={blinkOn(f, 8, i * 3) ? '#FF4A4A' : '#5A2A2A'} /></g>)}
      <path d="M-330 -360 l50 -10 m-25 5 v-30" stroke={NAVY} strokeWidth={5} />
      {/* main hull */}
      <path d="M-720 -130 L420 -170 L900 -20 L1000 -12 L1000 18 L900 24 L420 140 L-720 150 Z" fill="url(#a7hull)" {...sw(10)} />
      <path d="M-720 40 L960 12 L1000 18 L900 24 L420 140 L-720 150 Z" fill="#5A6584" opacity={0.45} />
      <path d="M-700 -124 L410 -162 L880 -22" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.6} />
      <path d="M-700 -50 L760 -66 M-700 70 L700 50 M-700 110 L500 104" stroke="#7E89A6" strokeWidth={4} fill="none" />
      {[...Array(13)].map((_, i) => <path key={i} d={`M${-600 + i * 110} ${topY(-600 + i * 110) + 4} V140`} stroke="#7E89A6" strokeWidth={3} />)}
      <path d="M-710 -2 L960 -14 L962 2 L-710 16 Z" fill={FLEET_BLUE} />
      <path d="M-710 22 L940 10" stroke={GOLD} strokeWidth={5} />
      {/* windows */}
      {[...Array(96)].map((_, i) => { const c = i % 32, r = Math.floor(i / 32), wx = -660 + c * 46;
        if (wx > 700) return null;
        return <rect key={i} x={wx} y={-100 + r * 34 + (r === 2 ? 70 : 0)} width={18} height={9} rx={3} fill={rnd(i, seed + 2 + Math.floor(f / 30)) > 0.22 ? '#FFE07A' : '#2E3856'} />; })}
      {/* hangar */}
      <rect x={60} y={44} width={240} height={70} rx={10} fill="#0B1020" {...sw(6)} />
      <rect x={70} y={54} width={220} height={50} rx={6} fill="url(#a7gC)" opacity={0.8} />
      {[0, 1, 2].map((k) => <rect key={k} x={60 + k * 80} y={44} width={6} height={70} fill="#3E4866" />)}
      {/* emblem */}
      <circle cx={-300} cy={40} r={56} fill={FLEET_BLUE} {...sw(7)} />
      <circle cx={-300} cy={40} r={42} fill="none" stroke={GOLD} strokeWidth={5} />
      <path d="M-326 54 l26 -30 l26 30 M-316 66 l16 -18 l16 18" stroke={GOLD} strokeWidth={7} fill="none" strokeLinejoin="round" />
      {/* top turrets */}
      {[-640, -60, 60, 180, 300].map((tx, k) => (
        <g key={tx} transform={`translate(${tx} ${topY(tx) - 2})`}>
          <g transform={`rotate(${15 + 12 * Math.sin(f / 6 + k)})`}>
            <rect x={0} y={-16} width={110} height={12} rx={4} fill="#5A6584" stroke={NAVY} strokeWidth={4} />
            <rect x={0} y={2} width={110} height={12} rx={4} fill="#5A6584" stroke={NAVY} strokeWidth={4} />
            {(f + k * 4) % 12 < 3 ? <circle cx={120} cy={0} r={30} fill="url(#a7gC)" /> : null}
          </g>
          <path d="M-44 8 Q-44 -36 0 -40 Q44 -36 44 8 Z" fill="#A8B3CB" stroke={NAVY} strokeWidth={5} />
          <rect x={-50} y={4} width={100} height={12} rx={4} fill="#6E7894" stroke={NAVY} strokeWidth={4} />
        </g>
      ))}
      {/* belly batteries */}
      {[-520, -360, -200, 400, 560].map((tx, k) => (
        <g key={tx} transform={`translate(${tx} ${150 - (tx > 420 ? (tx - 420) * 0.25 : 0)})`}>
          <g transform={`rotate(${50 + 10 * Math.sin(f / 5 + k)})`}><rect x={0} y={-6} width={80} height={12} rx={4} fill="#5A6584" stroke={NAVY} strokeWidth={4} /></g>
          <path d="M-30 -4 Q-30 26 0 28 Q30 26 30 -4 Z" fill="#8E99B4" stroke={NAVY} strokeWidth={4} />
        </g>
      ))}
      {/* nose cannon */}
      <rect x={940} y={-30} width={200} height={60} rx={10} fill="url(#a7hullD)" {...sw(7)} />
      {[980, 1030, 1080].map((rx) => <rect key={rx} x={rx} y={-30} width={10} height={60} fill="#3E4866" />)}
      <rect x={1130} y={-20} width={30} height={40} rx={6} fill="#2A3450" {...sw(5)} />
      {charge > 0 ? <circle cx={1170} cy={0} r={40 + 160 * charge + 10 * Math.sin(f * 2)} fill="url(#a7gC)" /> : null}
      {charge > 0 ? <circle cx={1170} cy={0} r={20 + 50 * charge} fill="#FFFFFF" /> : null}
    </g>
  );
};

// =====================================================================================================
// enemy saucer (purple, the king's side)
// =====================================================================================================
export const Saucer: React.FC<{x: number; y: number; s: number; f: number; seed?: number; tilt?: number}> = ({x, y, s, f, seed = 0, tilt = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt + 6 * Math.sin(f / 6 + seed)}) scale(${s})`}>
    <ellipse cx={0} cy={34} rx={70} ry={20} fill="url(#a7gP)" />
    <path d="M-50 -8 Q-50 -70 0 -74 Q50 -70 50 -8 Z" fill="url(#a7eglass)" {...sw(6)} />
    <path d="M-30 -40 Q-20 -62 4 -64" stroke="#FFE8F4" strokeWidth={6} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-30} rx={16} ry={14} fill={SLIME} stroke={NAVY} strokeWidth={3} /><circle cx={-5} cy={-32} r={4} fill={NAVY} /><circle cx={6} cy={-32} r={4} fill={NAVY} />
    <ellipse cx={0} cy={4} rx={130} ry={30} fill="url(#a7enemy)" {...sw(7)} />
    <ellipse cx={0} cy={-2} rx={120} ry={16} fill="none" stroke="#D8A8FF" strokeWidth={4} opacity={0.7} />
    {[...Array(9)].map((_, i) => { const px = -104 + i * 26; return <circle key={i} cx={px} cy={12 - Math.abs(px) * 0.04} r={6} fill={(Math.floor(f / 3) + i) % 3 === 0 ? '#FFFFFF' : EVIL} stroke={NAVY} strokeWidth={2} />; })}
    <path d="M-60 26 Q0 44 60 26" stroke="#4A1A7A" strokeWidth={10} fill="none" />
    <path d="M-110 4 L-150 -6 M110 4 L150 -6" stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
  </g>
);

// =====================================================================================================
// the fleet battle (zoomed out). t = frames since the zoom started, f = clock
// =====================================================================================================
const FLEET: [number, number, number][] = [[220, 610, 0.55], [860, 600, 0.6], [140, 880, 0.7], [930, 900, 0.65], [380, 540, 0.4], [700, 500, 0.38],
  [80, 700, 0.35], [1000, 720, 0.4], [300, 1010, 0.5], [780, 1040, 0.5], [560, 460, 0.3], [460, 640, 0.32], [640, 980, 0.36]];
const SQUADS: [number, number, number][] = [[-200, 300, 0], [-500, 650, 40], [-300, 950, 80], [-700, 420, 120]]; // start x, y, phase
export const Fleet: React.FC<{f: number; t: number; beamAt: number; hero?: boolean}> = ({f, t, beamAt, hero = true}) => {
  const pan = t * 0.6;
  const charge = clamp01((t - beamAt + 14) / 14), beam = t >= beamAt && t < beamAt + 18 ? 1 : 0, beamT = (t - beamAt) / 18;
  const HIT: [number, number] = [610, 1210];
  return (
    <g>
      <rect x={-600} y={-600} width={2280} height={3120} fill="url(#a7space)" />
      <ellipse cx={180 - pan * 0.1} cy={340} rx={700} ry={420} fill="url(#a7neb1)" />
      <ellipse cx={980 - pan * 0.1} cy={620} rx={560} ry={380} fill="url(#a7neb2)" />
      <ellipse cx={620 - pan * 0.1} cy={150} rx={520} ry={260} fill="url(#a7neb3)" />
      <Stars f={f} seed={5} n={160} w={1680} x0={-300} drift={0.05} />
      <Stars f={f} seed={8} n={60} w={1680} x0={-300} drift={0.15} />
      {/* moon */}
      <g transform={`translate(${900 - pan * 0.15} 170)`}>
        <circle r={96} fill="url(#a7moon)" {...sw(5)} />
        {[[-30, -20, 18], [24, 10, 12], [-6, 40, 9], [40, -36, 8]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#7A7290" opacity={0.6} />)}
        <circle r={96} fill="url(#a7night)" />
      </g>
      {/* planet */}
      <g>
        <circle cx={540} cy={2470} r={1420} fill="url(#a7atmo)" />
        <clipPath id="a7pclip"><circle cx={540} cy={2470} r={1330} /></clipPath>
        <circle cx={540} cy={2470} r={1330} fill="url(#a7planet)" />
        <g clipPath="url(#a7pclip)">
          {[[180, 1260, 220, 60], [560, 1200, 300, 70], [880, 1310, 200, 80], [360, 1420, 260, 90], [760, 1480, 300, 100], [120, 1560, 200, 90]].map(([cx, cy, rx, ry], i) => (
            <path key={i} d={`M${cx - rx} ${cy} Q${cx - rx * 0.5} ${cy - ry} ${cx} ${cy - ry * 0.6} Q${cx + rx * 0.6} ${cy - ry * 1.1} ${cx + rx} ${cy} Q${cx + rx * 0.4} ${cy + ry} ${cx - rx * 0.2} ${cy + ry * 0.7} Q${cx - rx * 0.8} ${cy + ry * 0.8} ${cx - rx} ${cy} Z`}
              fill={i % 2 ? '#3E8A5A' : '#4FA06A'} stroke="#2E6A4A" strokeWidth={6} />
          ))}
          {[...Array(7)].map((_, i) => <ellipse key={i} cx={((rnd(i, 50) * 1400 + f * 1.2) % 1600) - 260} cy={1170 + i * 70} rx={180 + rnd(i, 51) * 160} ry={14 + rnd(i, 52) * 10} fill="#FFFFFF" opacity={0.35} />)}
          <rect x={-600} y={1100} width={2280} height={900} fill="url(#a7night)" />
          {[...Array(40)].map((_, i) => <circle key={i} cx={700 + rnd(i, 60) * 500} cy={1250 + rnd(i, 61) * 600} r={2 + rnd(i, 62) * 2} fill="#FFC86A" opacity={0.7 + 0.3 * Math.sin(f / 5 + i)} />)}
          {/* surface fires */}
          {[...Array(6)].map((_, i) => { const u = ((f + i * 13) % 26) / 26; return <circle key={i} cx={160 + rnd(i, 63) * 760} cy={1200 + rnd(i, 64) * 260} r={10 + 40 * u} fill="url(#a7gO)" opacity={1 - u} />; })}
        </g>
        {/* the shield: hex cells flash where shots land */}
        {[...Array(8)].map((_, i) => { const u = ((f * 1.3 + i * 11) % 30) / 30, hx = 140 + rnd(i, 70) * 800, hy = 1130 + Math.abs(hx - 540) * 0.12 - 20;
          return <g key={i} opacity={(1 - u) * 0.9}>{[[0, 0], [1, 0], [-1, 0], [0.5, -0.86], [-0.5, -0.86], [0.5, 0.86], [-0.5, 0.86]].map(([dx, dy], k) =>
            <path key={k} d={hexPath(hx + dx * 36, hy + dy * 36, 20)} fill={k ? 'none' : LASER} fillOpacity={0.4} stroke={LASER} strokeWidth={3} />)}</g>; })}
        <path d="M-400 1150 Q540 1000 1480 1150" stroke={LASER} strokeWidth={4} fill="none" opacity={0.15 + 0.1 * Math.sin(f / 4) + 0.6 * (beam ? 1 - beamT : 0)} strokeDasharray="12 10" />
      </g>
      {/* far fleet */}
      {[...Array(46)].map((_, i) => <ShipTiny key={i} i={i} f={f} x={-280 + rnd(i, 30) * 1640 + f * 0.6 - pan * 0.3} y={330 + rnd(i, 31) * 760} s={0.06 + rnd(i, 32) * 0.08} />)}
      {[...Array(7)].map((_, i) => { const u = ((f * 1.1 + i * 9) % 24) / 24; const sx = -100 + rnd(i, 33) * 1280, sy = 420 + rnd(i, 34) * 600;
        return <LaserBolt key={i} from={[sx, sy]} to={[sx + 120 + rnd(i, 35) * 200, 1150 + rnd(i, 36) * 120]} u={u} col={LASER} w={3} />; })}
      {/* enemy flak from the planet */}
      {[...Array(6)].map((_, i) => { const u = ((f * 1.2 + i * 7) % 22) / 22; const sx = 120 + rnd(i, 37) * 860;
        return <g key={i}><LaserBolt from={[sx, 1180]} to={[sx + (rnd(i, 38) - 0.5) * 400, 380 + rnd(i, 39) * 500]} u={u} col={EVIL} w={5} />
          {u > 0.7 ? <circle cx={sx + (rnd(i, 38) - 0.5) * 300} cy={500 + rnd(i, 39) * 400} r={12 + 30 * (u - 0.7)} fill="url(#a7gO)" opacity={(1 - u) * 3} /> : null}</g>; })}
      {/* capital ships */}
      <Dread x={250 - pan * 0.4} y={360} s={0.4} f={f} charge={charge} />
      <Cruiser x={1010 - pan * 0.5} y={1010} s={0.6} f={f} seed={3} />
      {/* fighter squadrons diving at the planet */}
      {SQUADS.map(([sx, sy, ph], q) => { const u = ((f * 9 + ph * 4) % 1900);
        return <g key={q}>{[[0, 0], [-40, -30], [-40, 30], [-80, -60], [-80, 60]].map(([dx, dy], k) => <Fighter key={k} x={sx + u + dx} y={sy + u * 0.32 + dy} a={18} s={0.7} f={f + k} />)}</g>; })}
      {/* dogfights: saucers rising and getting hit */}
      {[...Array(5)].map((_, i) => { const cyc = 40, u = ((t + i * 9) % cyc) / cyc, sx = 120 + i * 200 + rnd(i, 41) * 60, sy = 1120 - u * 520;
        const dead = u > 0.68;
        return <g key={i}>{!dead ? <Saucer x={sx} y={sy} s={0.32} f={f} seed={i} /> : null}
          <LaserBolt from={[sx - 180, sy - 260]} to={[sx, sy]} u={(u - 0.5) / 0.2} w={6} />
          <Boom x={sx} y={1120 - 0.68 * 520 - 10} t={(u - 0.68) / 0.3} s={0.55} seed={i} col={EVIL} /></g>; })}
      {/* mid frigates */}
      {FLEET.map(([x, y, s], i) => <Ship key={i} x={x + Math.sin(f / 12 + i) * 6 - pan * (0.3 + s * 0.4)} y={y + Math.cos(f / 14 + i) * 5} s={s * 0.75} f={f} fire seed={i * 7} />)}
      {FLEET.map(([x, y, s], i) => { const u = ((f * 1.3 + i * 7) % 26) / 26, tx = 160 + rnd(i, 11) * 760, ty = 1170 + rnd(i, 12) * 160;
        return i % 2 ? null : <g key={`b${i}`}><LaserBolt from={[x + 120 * s - pan * (0.3 + s * 0.4), y]} to={[tx, ty]} u={u} col={LASER} w={7} /><Boom x={tx} y={ty} t={(u - 0.55) / 0.45} s={0.32} seed={i} /></g>; })}
      {/* the flagship's main cannon */}
      {beam ? <g opacity={beamT < 0.75 ? 1 : (1 - beamT) * 4}>
        <path d={`M${250 - pan * 0.4 + 1170 * 0.4} 360 L${HIT[0]} ${HIT[1]}`} stroke={LASER} strokeWidth={110} strokeLinecap="round" opacity={0.3} />
        <path d={`M${250 - pan * 0.4 + 1170 * 0.4} 360 L${HIT[0]} ${HIT[1]}`} stroke={LASER} strokeWidth={50} strokeLinecap="round" />
        <path d={`M${250 - pan * 0.4 + 1170 * 0.4} 360 L${HIT[0]} ${HIT[1]}`} stroke="#FFFFFF" strokeWidth={20} strokeLinecap="round" />
        <circle cx={HIT[0]} cy={HIT[1]} r={160 + 60 * Math.sin(f * 2)} fill="url(#a7gC)" />
        {[...Array(9)].map((_, k) => <path key={k} d={hexPath(HIT[0] + (k - 4) * 66, HIT[1] - 30 + Math.abs(k - 4) * 8, 34)} fill={LASER} fillOpacity={0.35} stroke="#FFFFFF" strokeWidth={4} />)}
      </g> : null}
      <Boom x={HIT[0]} y={HIT[1]} t={(t - beamAt - 16) / 22} s={1.5} seed={9} />
      {/* he's in this one */}
      {hero ? <Ship x={540} y={760} s={0.75} f={f} seed={99} /> : null}
      {hero ? <circle cx={540} cy={760} r={160 + 10 * Math.sin(f / 3)} fill="none" stroke={GOLD} strokeWidth={10} strokeDasharray="30 18" transform={`rotate(${f * 2} 540 760)`} /> : null}
      {/* foreground: a frigate sweeps past the lens, and debris */}
      <Ship x={-260 + t * 16} y={1640} s={2.1} f={f} fire seed={51} />
      {[...Array(6)].map((_, i) => <g key={i} transform={`translate(${((rnd(i, 80) * 1400 - t * (6 + i * 2)) % 1400 + 1400) % 1400 - 160} ${200 + rnd(i, 81) * 1500}) rotate(${f * (3 + i) * (i % 2 ? 1 : -1)})`}>
        <path d="M-30 -14 L24 -22 L36 8 L-8 24 L-34 10 Z" fill="#6E7894" {...sw(5)} /><path d="M-20 -6 L20 -12" stroke="#A8B3CB" strokeWidth={4} /></g>)}
    </g>
  );
};

// =====================================================================================================
// the ship's interior: world x -10..3290 (corridor 0..2160, bulkhead at 2160, bridge 2160..3240)
// lever: 0..1 (the landing lever), dive: 0..1 (planet rises in the bridge window)
// =====================================================================================================
export const CONSOLE_X = 2160 + 760;
const Crate: React.FC<{x: number; w: number; h: number; col?: string}> = ({x, w, h, col = '#5A6A4A'}) => (
  <g>
    <rect x={x} y={GROUND - h} width={w} height={h} rx={6} fill={col} {...sw(6)} />
    <path d={`M${x + 10} ${GROUND - h + 10} L${x + w - 10} ${GROUND - 10} M${x + w - 10} ${GROUND - h + 10} L${x + 10} ${GROUND - 10}`} stroke="#3A4A2E" strokeWidth={8} />
    <rect x={x + 6} y={GROUND - h + 6} width={w - 12} height={h - 12} rx={4} fill="none" stroke="#7A8A6A" strokeWidth={4} />
    <rect x={x + w / 2 - 34} y={GROUND - h / 2 - 14} width={68} height={28} rx={4} fill="#E8D8A0" stroke={NAVY} strokeWidth={3} />
    <path d={`M${x + w / 2 - 24} ${GROUND - h / 2 - 4} h48 M${x + w / 2 - 24} ${GROUND - h / 2 + 6} h30`} stroke={NAVY} strokeWidth={4} />
  </g>
);
const Beacon: React.FC<{x: number; y: number; f: number; on: number}> = ({x, y, f, on}) => {
  const a = (f * 14) % 360;
  return (
    <g>
      {on > 0 ? <path d={`M${x} ${y} L${x + Math.cos((a * Math.PI) / 180) * 420} ${y + 160 + Math.sin((a * Math.PI) / 180) * 90} L${x + Math.cos(((a + 24) * Math.PI) / 180) * 420} ${y + 160 + Math.sin(((a + 24) * Math.PI) / 180) * 90} Z`}
        fill="#FF4A4A" opacity={0.16 * on} /> : null}
      <rect x={x - 26} y={y + 14} width={52} height={14} rx={4} fill="#3E4866" {...sw(4)} />
      <path d={`M${x - 20} ${y + 14} Q${x - 20} ${y - 22} ${x} ${y - 24} Q${x + 20} ${y - 22} ${x + 20} ${y + 14} Z`} fill={on > 0 ? '#FF5A5A' : '#6A2A2A'} {...sw(4)} />
      {on > 0 ? <circle cx={x} cy={y} r={40 + 10 * Math.sin(f)} fill="url(#a7gR)" opacity={0.8} /> : null}
    </g>
  );
};
export const ShipInterior: React.FC<{f: number; cam: number; alarm: number; screen?: React.ReactNode; lever?: number; dive?: number}> = ({f, cam, alarm, screen, lever = 0, dive = 0}) => (
  <g transform={`translate(${-cam} 0)`}>
    <rect x={-10} y={0} width={3300} height={1920} fill="#0B1020" />
    {/* ceiling: struts, pipes, lamps */}
    {[...Array(15)].map((_, i) => <path key={i} d={`M${i * 240 - 40} 280 L${i * 240 + 20} 470 L${i * 240 + 60} 470 L${i * 240} 280 Z`} fill="#1A2136" stroke="#2A3450" strokeWidth={4} />)}
    <rect x={-10} y={372} width={3300} height={22} fill="#3A4566" stroke={NAVY} strokeWidth={4} />
    <rect x={-10} y={404} width={3300} height={14} fill="#4E5A80" stroke={NAVY} strokeWidth={3} />
    <path d="M-10 378 H3290" stroke="#6A7898" strokeWidth={4} />
    {[...Array(17)].map((_, i) => <rect key={i} x={i * 200 + 60} y={366} width={22} height={58} rx={5} fill="#5A6584" stroke={NAVY} strokeWidth={3} />)}
    {[...Array(9)].map((_, i) => (
      <g key={i}>
        <path d={`M${i * 380 + 150} 430 L${i * 380 + 110} 470 L${i * 380 + 230} 470 L${i * 380 + 190} 430 Z`} fill="#4E5A80" {...sw(4)} />
        <path d={`M${i * 380 + 112} 470 L${i * 380 + 40} 900 L${i * 380 + 300} 900 L${i * 380 + 228} 470 Z`} fill={alarm > 0 && blinkOn(f, 6) ? '#FF6A6A' : '#BFF4FF'} opacity={0.06} />
      </g>
    ))}
    {/* wall */}
    <rect x={-10} y={470} width={3300} height={GROUND - 470} fill="url(#a7metal)" />
    {[...Array(28)].map((_, i) => {
      const px = i * 120 + 6;
      return (
        <g key={i}>
          <rect x={px} y={500} width={108} height={GROUND - 540} rx={10} fill={i % 2 ? '#2E3956' : '#2A3450'} stroke="#151B2E" strokeWidth={4} />
          <path d={`M${px + 6} ${GROUND - 46} V506 H${px + 102}`} stroke="#3E4A6E" strokeWidth={4} fill="none" />
          <path d={`M${px + 102} 506 V${GROUND - 46} H${px + 6}`} stroke="#1A2136" strokeWidth={4} fill="none" />
          {[520, GROUND - 60].map((ry) => [18, 90].map((rx) => <circle key={`${ry}${rx}`} cx={px + rx - 6} cy={ry} r={5} fill="#4A5676" stroke="#1A2136" strokeWidth={2} />))}
          {i % 3 === 0 ? [...Array(6)].map((_, k) => <rect key={k} x={px + 22} y={900 + k * 18} width={64} height={8} rx={4} fill="#151B2E" />) : null}
          {i % 4 === 1 ? <g>
            <rect x={px + 26} y={880} width={56} height={70} rx={6} fill="#1A2136" stroke="#4A5676" strokeWidth={3} />
            {[0, 1, 2].map((k) => <circle key={k} cx={px + 40 + k * 14} cy={898} r={5} fill={['#8EF59A', '#FFE07A', '#FF5A5A'][k]} opacity={blinkOn(f, 7 + k * 3, i) ? 1 : 0.3} />)}
            <rect x={px + 34} y={914} width={40} height={6} rx={3} fill="#3E4A6E" /><rect x={px + 34} y={928} width={28} height={6} rx={3} fill="#3E4A6E" />
          </g> : null}
          {i % 5 === 2 ? <text x={px + 54} y={1030} fontFamily="Lilita One" fontSize={26} fill="#4E5A80" textAnchor="middle">{`C-${String(i).padStart(2, '0')}`}</text> : null}
        </g>
      );
    })}
    {/* cable tray + conduit */}
    <rect x={-10} y={1062} width={3300} height={20} fill="#1A2136" stroke="#0B1020" strokeWidth={3} />
    {[['#FF8A3A', 1060], ['#3FA9FF', 1070], ['#8EF59A', 1078]].map(([c, y], k) => <path key={k} d={`M-10 ${y} ${[...Array(28)].map((_, i) => `Q${i * 120 + 60} ${Number(y) + 18} ${i * 120 + 120} ${y}`).join(' ')}`} stroke={String(c)} strokeWidth={5} fill="none" opacity={0.85} />)}
    {/* portholes onto the battle */}
    {[160, 520, 1340, 1960].map((wx, k) => (
      <g key={wx}>
        <clipPath id={`a7port${k}`}><rect x={wx - 120} y={560} width={240} height={200} rx={60} /></clipPath>
        <g clipPath={`url(#a7port${k})`}>
          <rect x={wx - 120} y={560} width={240} height={200} fill="#05081A" />
          <ellipse cx={wx} cy={600} rx={200} ry={90} fill="url(#a7neb1)" />
          {[...Array(12)].map((_, i) => <circle key={i} cx={wx - 120 + rnd(i, 70 + k) * 240} cy={560 + rnd(i, 80 + k) * 200} r={1.5 + rnd(i, 90) * 2} fill="#fff" opacity={0.8} />)}
          <circle cx={wx + 40} cy={930} r={240} fill="url(#a7planet)" />
          <circle cx={wx + 40} cy={930} r={250} fill="none" stroke="#9BF5D0" strokeWidth={10} opacity={0.6} />
          <Ship x={wx - 140 + ((f * 6 + k * 90) % 440)} y={622 + k * 14} s={0.2} f={f} seed={k} />
          <Saucer x={wx + 120 - ((f * 4 + k * 70) % 300)} y={700} s={0.12} f={f} seed={k} />
          {[0, 1].map((j) => { const u = ((f + k * 11 + j * 17) % 30) / 30; return <LaserBolt key={j} from={[wx - 60 + j * 70, 590]} to={[wx + 20 + j * 30, 720]} u={u} col={j ? EVIL : LASER} w={5} />; })}
          <path d={`M${wx - 100} 580 Q${wx - 60} 570 ${wx - 40} 600`} stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.25} strokeLinecap="round" />
        </g>
        <rect x={wx - 128} y={552} width={256} height={216} rx={66} fill="none" stroke="#9AA6C0" strokeWidth={18} />
        <rect x={wx - 128} y={552} width={256} height={216} rx={66} fill="none" stroke={NAVY} strokeWidth={4} />
        <rect x={wx - 112} y={568} width={224} height={184} rx={52} fill="none" stroke={NAVY} strokeWidth={3} />
        {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return <circle key={i} cx={wx + Math.cos(a) * 122} cy={660 + Math.sin(a) * 100} r={5} fill="#5A6584" stroke={NAVY} strokeWidth={2} />; })}
      </g>
    ))}
    {/* light strip */}
    <rect x={-10} y={470} width={3300} height={26} fill="#1A2136" />
    {[...Array(40)].map((_, i) => <rect key={i} x={i * 84 + 20} y={478} width={44} height={10} rx={5} fill={alarm > 0 && Math.floor(f / 6) % 2 ? '#FF4A4A' : '#8EF0FF'} opacity={0.9} />)}
    {[400, 1000, 1640].map((bx) => <Beacon key={bx} x={bx} y={530} f={f} on={alarm} />)}
    {/* wall terminal + extinguisher + crates */}
    <g>
      <rect x={1060} y={820} width={150} height={200} rx={12} fill="#3A4566" {...sw(6)} />
      <rect x={1074} y={836} width={122} height={90} rx={6} fill="#0B2A2A" stroke="#1A2136" strokeWidth={3} />
      {[...Array(5)].map((_, k) => <rect key={k} x={1082} y={846 + k * 15} width={40 + ((k * 37 + Math.floor(f / 3) * 13) % 60)} height={6} rx={3} fill="#5AF0A0" opacity={0.8} />)}
      {[...Array(6)].map((_, k) => <rect key={k} x={1080 + (k % 3) * 38} y={942 + Math.floor(k / 3) * 30} width={30} height={20} rx={4} fill={['#FF5A5A', '#FFE07A', '#8EF59A'][k % 3]} stroke={NAVY} strokeWidth={3} />)}
    </g>
    <g transform="translate(1270 0)">
      <rect x={-18} y={GROUND - 150} width={36} height={110} rx={14} fill="#E03A3A" {...sw(5)} />
      <rect x={-18} y={GROUND - 120} width={36} height={20} fill="#F4F4F4" stroke={NAVY} strokeWidth={3} />
      <path d={`M0 ${GROUND - 150} V${GROUND - 166} H18 M18 ${GROUND - 166} q14 0 14 30`} stroke={NAVY} strokeWidth={6} fill="none" />
      <rect x={-26} y={GROUND - 176} width={52} height={14} rx={4} fill="#3E4866" />
    </g>
    <Crate x={760} w={150} h={130} /><Crate x={790} w={100} h={90} col="#6A5A3A" />
    <Crate x={1450} w={170} h={150} col="#4A5A6A" />
    {/* bulkhead door into the bridge */}
    <g>
      <rect x={2090} y={470} width={140} height={GROUND - 470} fill="#3A4566" {...sw(8)} />
      {[...Array(10)].map((_, k) => <path key={k} d={`M2090 ${520 + k * 66} l140 40`} stroke="#E0A92E" strokeWidth={22} opacity={0.9} />)}
      <rect x={2090} y={470} width={140} height={GROUND - 470} fill="none" {...sw(8)} />
      <rect x={2070} y={440} width={180} height={50} rx={10} fill="#1A2136" {...sw(5)} />
      <text x={2160} y={478} fontFamily="Lilita One" fontSize={34} fill={LASER} textAnchor="middle">BRIDGE</text>
    </g>
    {/* the bridge */}
    <g>
      <rect x={2290} y={510} width={900} height={450} rx={44} fill="#9AA6C0" {...sw(8)} />
      <clipPath id="a7bridgeWin"><rect x={2306} y={526} width={868} height={418} rx={34} /></clipPath>
      <g clipPath="url(#a7bridgeWin)">
        <rect x={2306} y={526} width={868} height={418} fill="#05081A" />
        <ellipse cx={2600} cy={600} rx={500} ry={200} fill="url(#a7neb3)" />
        {[...Array(30)].map((_, i) => <circle key={i} cx={2306 + rnd(i, 61) * 868} cy={526 + rnd(i, 62) * 418} r={1.5 + rnd(i, 63) * 2} fill="#fff" />)}
        <circle cx={2740} cy={1320 - 260 * dive} r={540 + 260 * dive} fill="url(#a7planet)" />
        <circle cx={2740} cy={1320 - 260 * dive} r={550 + 260 * dive} fill="none" stroke="#9BF5D0" strokeWidth={14} opacity={0.6} />
        <Ship x={2400 + ((f * 5) % 900)} y={640} s={0.3} f={f} seed={4} />
        <Ship x={3100 - ((f * 3) % 900)} y={720} s={0.2} f={f} seed={8} />
        {[0, 1, 2].map((j) => { const u = ((f + j * 9) % 26) / 26; return <LaserBolt key={j} from={[2400 + j * 200, 560]} to={[2500 + j * 250, 900]} u={u} w={6} />; })}
      </g>
      {[2590, 2890].map((mx) => <rect key={mx} x={mx - 8} y={514} width={16} height={442} fill="#9AA6C0" stroke={NAVY} strokeWidth={4} />)}
      <path d="M2330 560 Q2400 540 2470 548" stroke="#FFFFFF" strokeWidth={10} opacity={0.25} strokeLinecap="round" fill="none" />
      {/* side consoles */}
      {[2380, 3120].map((cx, k) => (
        <g key={cx}>
          <path d={`M${cx - 80} ${GROUND} L${cx - 70} ${GROUND - 150} L${cx + 70} ${GROUND - 150} L${cx + 80} ${GROUND} Z`} fill="#3A4566" {...sw(6)} />
          <rect x={cx - 64} y={GROUND - 250} width={128} height={90} rx={8} fill="#0B1020" stroke="#9AA6C0" strokeWidth={6} />
          {k ? <g>
            <circle cx={cx} cy={GROUND - 205} r={36} fill="none" stroke="#5AF0A0" strokeWidth={3} />
            <path d={`M${cx} ${GROUND - 205} L${cx + Math.cos(f / 4) * 36} ${GROUND - 205 + Math.sin(f / 4) * 36}`} stroke="#5AF0A0" strokeWidth={4} />
            <circle cx={cx + 14} cy={GROUND - 218} r={4} fill="#FF5A5A" />
          </g> : <path d={`M${cx - 54} ${GROUND - 190} ${[...Array(10)].map((_, i) => `L${cx - 54 + i * 12} ${GROUND - 205 - 20 * Math.sin(f / 3 + i)}`).join(' ')}`} stroke="#FFE07A" strokeWidth={4} fill="none" />}
          {[0, 1, 2, 3].map((b) => <rect key={b} x={cx - 56 + b * 30} y={GROUND - 140} width={22} height={14} rx={3} fill={['#FF5A5A', '#FFE07A', '#8EF59A', LASER][b]} opacity={blinkOn(f, 5 + b, k) ? 1 : 0.4} />)}
        </g>
      ))}
      {/* captain's chair */}
      <g transform={`translate(2580 ${GROUND})`}>
        <rect x={-10} y={-90} width={20} height={90} fill="#3E4866" {...sw(4)} />
        <path d="M-70 -90 L70 -90 L60 -130 L-60 -130 Z" fill="#8E3A3A" {...sw(5)} />
        <path d="M-60 -130 L-50 -290 Q0 -310 50 -290 L60 -130 Z" fill="#B04A4A" {...sw(6)} />
        <path d="M-36 -270 Q0 -284 36 -270 L40 -150 L-40 -150 Z" fill="#C86A5A" opacity={0.6} />
        <rect x={-90} y={-160} width={30} height={14} rx={6} fill="#5A6584" {...sw(3)} /><rect x={60} y={-160} width={30} height={14} rx={6} fill="#5A6584" {...sw(3)} />
      </g>
      {/* main console */}
      <path d={`M${CONSOLE_X - 210} ${GROUND} L${CONSOLE_X - 170} ${GROUND - 200} L${CONSOLE_X + 170} ${GROUND - 200} L${CONSOLE_X + 210} ${GROUND} Z`} fill="#3A4566" {...sw(7)} />
      {[...Array(5)].map((_, k) => <rect key={k} x={CONSOLE_X - 150 + k * 64} y={GROUND - 170} width={46} height={150} rx={6} fill="#2E3856" stroke="#1A2136" strokeWidth={3} />)}
      <path d={`M${CONSOLE_X - 180} ${GROUND - 200} L${CONSOLE_X + 180} ${GROUND - 200} L${CONSOLE_X + 156} ${GROUND - 260} L${CONSOLE_X - 156} ${GROUND - 260} Z`} fill="#4E5A80" {...sw(6)} />
      {[...Array(12)].map((_, i) => <rect key={i} x={CONSOLE_X - 140 + (i % 6) * 34} y={GROUND - 250 + Math.floor(i / 6) * 22} width={24} height={14} rx={4} fill={['#FF5A5A', '#FFE07A', '#8EF59A', LASER][i % 4]} opacity={blinkOn(f, 4 + (i % 5), i) ? 1 : 0.35} />)}
      <rect x={CONSOLE_X - 130} y={GROUND - 360} width={200} height={100} rx={10} fill="#0B1020" stroke="#9AA6C0" strokeWidth={6} />
      <path d={`M${CONSOLE_X - 120} ${GROUND - 280} Q${CONSOLE_X - 30} ${GROUND - 340 + 30 * lever} ${CONSOLE_X + 60} ${GROUND - 290 + 20 * lever}`} stroke={lever > 0 ? '#FF8A3A' : '#5AF0A0'} strokeWidth={5} fill="none" />
      <text x={CONSOLE_X - 30} y={GROUND - 330} fontFamily="Lilita One" fontSize={22} fill={lever > 0 ? '#FF8A3A' : '#5AF0A0'} textAnchor="middle">{lever > 0 ? 'LANDING' : 'ORBIT'}</text>
      <g transform={`translate(${CONSOLE_X + 120} ${GROUND - 260}) rotate(${-30 + 60 * lever})`}>
        <rect x={-8} y={-120} width={16} height={120} rx={6} fill="#9AA6C0" {...sw(4)} />
        <circle cx={0} cy={-126} r={22} fill={RED} {...sw(5)} /><circle cx={-6} cy={-132} r={6} fill="#FFFFFF" opacity={0.7} />
      </g>
      <rect x={CONSOLE_X + 96} y={GROUND - 268} width={48} height={18} rx={6} fill="#2A3450" {...sw(4)} />
    </g>
    {/* floor */}
    <rect x={-10} y={GROUND} width={3300} height={740} fill="url(#a7floor)" />
    <rect x={-10} y={GROUND - 40} width={3300} height={40} fill="#1A2136" />
    {[...Array(70)].map((_, i) => <path key={i} d={`M${i * 48} ${GROUND - 40} l24 0 l-14 40 l-24 0 Z`} fill="#E0A92E" opacity={0.75} />)}
    <rect x={-10} y={GROUND} width={3300} height={16} fill="#4E5A80" />
    <rect x={-10} y={GROUND + 16} width={3300} height={6} fill={alarm > 0 && blinkOn(f, 6) ? '#FF4A4A' : '#8EF0FF'} opacity={0.6} />
    {[...Array(56)].map((_, i) => <path key={i} d={`M${i * 60} ${GROUND + 22} l-40 720`} stroke="#1A2136" strokeWidth={6} />)}
    {[...Array(8)].map((_, i) => <path key={i} d={`M-10 ${GROUND + 70 + i * i * 12} H3290`} stroke="#1A2136" strokeWidth={4} />)}
    {[...Array(14)].map((_, i) => <ellipse key={i} cx={i * 240 + 120} cy={GROUND + 60} rx={70} ry={8} fill="#8EF0FF" opacity={0.08} />)}
    {[...Array(34)].map((_, i) => <g key={`fp${i}`}>
      <path d={`M${i * 100} ${GROUND + 110} L${i * 100 + 90} ${GROUND + 110} L${i * 100 + 70} ${GROUND + 250} L${i * 100 - 30} ${GROUND + 250} Z`} fill={i % 2 ? '#1E2640' : '#222B48'} stroke="#151B2E" strokeWidth={4} />
      {[[8, 120], [80, 120]].map(([dx, dy], k) => <circle key={k} cx={i * 100 + dx} cy={GROUND + dy} r={3} fill="#3E4A6E" />)}
    </g>)}
    <rect x={-10} y={GROUND + 280} width={3300} height={60} fill="#151B2E" />
    {[...Array(30)].map((_, i) => <path key={`ar${i}`} d={`M${i * 110 + 30} ${GROUND + 292} l30 18 l-30 18 l12 -18 Z`} fill={i * 110 > 2100 ? '#5AF0A0' : '#8EF0FF'} opacity={0.35 + 0.35 * Math.max(0, Math.sin(f / 4 - i * 0.6))} />)}
    {[...Array(34)].map((_, i) => <path key={`fq${i}`} d={`M${i * 100 - 40} ${GROUND + 370} L${i * 100 + 60} ${GROUND + 370} L${i * 100 + 20} ${GROUND + 560} L${i * 100 - 100} ${GROUND + 560} Z`} fill={i % 2 ? '#1A2138' : '#1E2640'} stroke="#10152A" strokeWidth={4} />)}
    {[...Array(6)].map((_, i) => <ellipse key={`fr${i}`} cx={i * 600 + 300} cy={GROUND + 460} rx={240} ry={30} fill="#8EF0FF" opacity={0.05} />)}
    <rect x={-10} y={GROUND + 600} width={3300} height={44} rx={10} fill="#2A3450" stroke={NAVY} strokeWidth={6} />
    <path d={`M-10 ${GROUND + 610} H3290`} stroke="#5A6584" strokeWidth={5} />
    {[...Array(12)].map((_, i) => <rect key={`pc${i}`} x={i * 300 + 40} y={GROUND + 592} width={36} height={60} rx={6} fill="#3E4866" stroke={NAVY} strokeWidth={4} />)}
    <rect x={-10} y={GROUND + 664} width={3300} height={30} rx={10} fill="#5A3A2A" stroke={NAVY} strokeWidth={5} />
    {screen ? <g transform="translate(700 730)">
      <rect x={-250} y={-20} width={500} height={340} rx={28} fill="#3A4566" {...sw(6)} />
      <rect x={-236} y={-6} width={472} height={312} rx={22} fill="#0B1020" stroke="#9AA6C0" strokeWidth={8} />
      {[[-240, -16], [240, -16], [-240, 316], [240, 316]].map(([bx, by], i) => <circle key={i} cx={bx} cy={by} r={6} fill="#6E7894" stroke={NAVY} strokeWidth={2} />)}
      <path d="M150 -20 L180 -70" stroke={NAVY} strokeWidth={6} /><circle cx={182} cy={-74} r={8} fill={blinkOn(f, 6) ? '#FF4A4A' : '#5A2A2A'} />
      {screen}
    </g> : <g transform="translate(700 730)">
      <rect x={-250} y={-20} width={500} height={340} rx={28} fill="#3A4566" {...sw(6)} />
      <rect x={-236} y={-6} width={472} height={312} rx={22} fill="#0B1020" stroke="#9AA6C0" strokeWidth={8} />
      <path d="M150 -20 L180 -70" stroke={NAVY} strokeWidth={6} /><circle cx={182} cy={-74} r={8} fill="#5A2A2A" />
    </g>}
    {alarm > 0 ? <rect x={-10} y={0} width={3300} height={1920} fill="#FF2020" opacity={alarm * (0.06 + 0.06 * Math.sin(f / 3))} /> : null}
  </g>
);

// =====================================================================================================
// the alien king: bust for the ship's screen. origin: bottom centre
// =====================================================================================================
export const AlienKing: React.FC<{f: number; mouth: number; s?: number}> = ({f, mouth, s = 1}) => {
  const bob = Math.sin(f / 9) * 3;
  return (
    <g transform={`scale(${s})`}>
      {/* throne back */}
      <path d="M-240 0 L-230 -560 L-120 -640 L0 -700 L120 -640 L230 -560 L240 0 Z" fill="#3A1A5A" {...sw(7)} />
      <path d="M-200 0 L-190 -530 L0 -650 L190 -530 L200 0" fill="none" stroke={GOLD} strokeWidth={8} />
      {[-150, 150].map((x) => <circle key={x} cx={x} cy={-520} r={18} fill={EVIL} {...sw(4)} />)}
      <circle cx={0} cy={-620} r={22} fill={EVIL} {...sw(4)} />
      {/* cape + shoulders */}
      <path d="M-260 0 Q-250 -150 -150 -190 L150 -190 Q250 -150 260 0 Z" fill="#7A1A3A" {...sw(7)} />
      <path d="M-200 0 Q-190 -130 -110 -170 L110 -170 Q190 -130 200 0 Z" fill="#5A2A8C" {...sw(6)} />
      {[...Array(5)].map((_, i) => <path key={i} d={`M${-120 + i * 60} -150 l20 40 l20 -40`} stroke={GOLD} strokeWidth={5} fill="none" />)}
      <path d="M-30 -170 L0 -20 L30 -170" fill="#8E5AD0" stroke={GOLD} strokeWidth={6} />
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 150} -180)`}>
          <path d={`M${-90 * d} 20 Q${-80 * d} -50 0 -60 Q${80 * d} -50 ${90 * d} 30 Z`} fill={GOLD} {...sw(6)} />
          {[-40, 0, 40].map((sx, k) => <path key={k} d={`M${sx * d - 12} -40 L${sx * d + 10 * d} ${-110 + k * 14} L${sx * d + 12} -44 Z`} fill="#F4E8B0" {...sw(4)} />)}
          <circle cx={0} cy={-10} r={16} fill={EVIL} {...sw(4)} /><circle cx={-5} cy={-15} r={5} fill="#fff" opacity={0.7} />
        </g>
      ))}
      {/* neck */}
      <path d="M-60 -170 L-50 -250 L50 -250 L60 -170 Z" fill="url(#a7king)" {...sw(6)} />
      {[0, 1, 2].map((k) => <path key={k} d={`M-46 ${-196 - k * 18} Q0 ${-186 - k * 18} 46 ${-196 - k * 18}`} stroke="#5A2A8C" strokeWidth={4} fill="none" />)}
      <g transform={`translate(0 ${-330 + bob})`}>
        {/* ear fins */}
        {[-1, 1].map((d) => <path key={d} d={`M${d * 110} -60 L${d * 200} -130 L${d * 170} -40 L${d * 200} 0 L${d * 110} 10 Z`} fill="#7A4AB8" {...sw(6)} />)}
        <path d="M-125 -40 Q-135 -170 0 -180 Q135 -170 125 -40 Q105 70 0 82 Q-105 70 -125 -40 Z" fill="url(#a7king)" {...sw(7)} />
        <path d="M-80 -30 Q-80 -110 0 -116 Q80 -110 80 -30 Q70 50 0 60 Q-70 50 -80 -30 Z" fill="#B88AE8" opacity={0.35} />
        {[[-90, -110, 8], [-70, -140, 6], [96, -100, 7], [70, -136, 5], [-100, 10, 6], [100, 16, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#5A2A8C" opacity={0.6} />)}
        {/* cheek ridges */}
        {[-1, 1].map((d) => <path key={d} d={`M${d * 70} 0 Q${d * 100} 10 ${d * 104} 40 M${d * 64} 14 Q${d * 88} 26 ${d * 90} 54`} stroke="#5A2A8C" strokeWidth={5} fill="none" />)}
        {/* eyes */}
        {[[-58, -56, 26], [0, -100, 22], [58, -56, 26]].map(([ex, ey, r], i) => (
          <g key={i}>
            <ellipse cx={ex} cy={ey} rx={r} ry={r * 0.82} fill="#FFF6C8" {...sw(5)} />
            <ellipse cx={ex + 3} cy={ey + 2} rx={r * 0.42} ry={r * 0.55} fill={EVIL} />
            <ellipse cx={ex + 4} cy={ey + 3} rx={r * 0.16} ry={r * 0.38} fill={NAVY} />
            <circle cx={ex - r * 0.3} cy={ey - r * 0.3} r={r * 0.18} fill="#fff" />
            <path d={`M${ex - r - 4} ${ey - r * 0.5} L${ex + r + 4} ${ey - r * 0.1 * (i === 1 ? -1 : 1) + (i === 0 ? r * 0.2 : i === 2 ? -r * 0.4 : 0)}`} stroke="#5A2A8C" strokeWidth={9} strokeLinecap="round" transform={i === 2 ? `rotate(-18 ${ex} ${ey})` : i === 0 ? `rotate(18 ${ex} ${ey})` : undefined} />
          </g>
        ))}
        {/* nose slits */}
        <path d="M-10 -10 q-4 12 2 16 M10 -10 q4 12 -2 16" stroke="#5A2A8C" strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* mouth */}
        <path d={`M-60 20 Q0 ${26 + 50 * mouth} 60 20 Q0 ${10 - 4 * mouth} -60 20 Z`} fill="#3A0E2A" {...sw(6)} />
        {[-40, -20, 0, 20, 40].map((tx) => <path key={tx} d={`M${tx - 8} ${20 + (tx === -40 || tx === 40 ? 0 : 2)} l8 ${tx === -40 || tx === 40 ? 20 : 11} l8 ${tx === -40 || tx === 40 ? -20 : -11}`} fill="#FFFFFF" stroke={NAVY} strokeWidth={2} />)}
        {mouth > 0.2 ? <path d={`M-24 ${28 + 30 * mouth} q24 -10 48 0`} stroke="#E0457A" strokeWidth={12} strokeLinecap="round" fill="none" /> : null}
        {/* crown */}
        <path d="M-108 -150 L-96 -200 L-60 -180 L-40 -250 L-14 -196 L0 -280 L14 -196 L40 -250 L60 -180 L96 -200 L108 -150 Q0 -130 -108 -150 Z" fill={GOLD} {...sw(6)} />
        <path d="M-104 -160 Q0 -140 104 -160" stroke="#B8801A" strokeWidth={10} fill="none" />
        {[-70, -35, 0, 35, 70].map((cx, i) => <circle key={cx} cx={cx} cy={-154} r={i === 2 ? 12 : 8} fill={i % 2 ? LASER : EVIL} stroke={NAVY} strokeWidth={3} />)}
        {[[-96, -204], [-40, -254], [0, -286], [40, -254], [96, -204]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={9} fill="#F4E8B0" stroke={NAVY} strokeWidth={3} />)}
        <path d="M-80 -170 L-60 -186" stroke="#FFF6C8" strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  );
};
// the throne-room backdrop on the king's screen (clip to the screen yourself)
export const KingRoom: React.FC<{f: number}> = ({f}) => (
  <g>
    <rect x={-240} y={-10} width={480} height={330} fill="#1A0E3A" />
    <ellipse cx={0} cy={80} rx={260} ry={200} fill="url(#a7neb1)" />
    {[-180, 180].map((x) => <g key={x}>
      <rect x={x - 24} y={-10} width={48} height={330} fill="#2E1A4A" stroke="#120A24" strokeWidth={3} />
      <path d={`M${x - 30} 40 L${x + 30} 40 L${x + 30} 150 L${x} 130 L${x - 30} 150 Z`} fill="#7A1A3A" stroke={GOLD} strokeWidth={3} />
      <circle cx={x} cy={80} r={12} fill={EVIL} />
      <circle cx={x} cy={20} r={14 + 3 * Math.sin(f / 3 + x)} fill="url(#a7gO)" />
    </g>)}
  </g>
);

// =====================================================================================================
// the big alien: faces left, origin at its feet. open: mouth 0..1. lunge: 0..1 forward. full: belly bulge. roar 0..1
// =====================================================================================================
// gulp 0..1: a lump slides from the mouth down into the belly. lick 0..1: tongue sweeps the lips. burp 0..1: a puff
export const BigAlien: React.FC<{f: number; x: number; open: number; lunge: number; full: number; roar: number; gulp?: number; lick?: number; burp?: number}> = ({f, x, open, lunge, full, roar, gulp = 0, lick = 0, burp = 0}) => {
  const bx = x - 160 * ease(lunge), wob = full * Math.sin(f / 2) * 10, br = Math.sin(f / 7) * 6;
  const body = 'M-240 -120 Q-262 -470 10 -506 Q270 -506 256 -200 Q256 -40 120 -40 L-180 -40 Q-252 -40 -240 -120 Z';
  return (
    <g transform={`translate(${bx} ${GROUND})`}>
      <ellipse cx={0} cy={6} rx={290} ry={30} fill="#000" opacity={0.35} />
      {/* back legs (darker) */}
      {[-110, 0, 100].map((lx, i) => <path key={lx} d={`M${lx + 30} -60 q${-16 + Math.sin(f / 4 + i + 1) * 10} 40 ${-4} 62`} stroke="#3E7A22" strokeWidth={36} strokeLinecap="round" fill="none" />)}
      <g transform={`translate(0 -260) scale(${1 + 0.06 * full + wob / 400 + br / 600} ${1 - 0.03 * full - br / 900}) translate(0 260)`}>
        {/* back spikes */}
        {[[-160, -400, -40], [-80, -470, -20], [20, -500, 0], [120, -482, 20], [200, -420, 40], [244, -320, 60]].map(([sx, sy, r], i) => (
          <path key={i} d="M-26 10 L0 -70 L26 10 Z" fill="#9A4AD9" {...sw(6)} transform={`translate(${sx} ${sy}) rotate(${r})`} />
        ))}
        <path d={body} fill="url(#a7slime)" {...sw(8)} />
        {/* belly patch */}
        <path d="M-200 -80 Q-210 -280 -60 -300 Q120 -300 130 -140 Q120 -50 0 -48 L-150 -48 Q-200 -48 -200 -80 Z" fill="#D8FFA8" opacity={0.55} />
        {[...Array(5)].map((_, k) => <path key={k} d={`M${-180 + k * 8} ${-90 - k * 40} Q${-40} ${-110 - k * 44} ${110 - k * 6} ${-90 - k * 40}`} stroke="#9AD86A" strokeWidth={5} fill="none" opacity={0.7} />)}
        {/* rim light + spots */}
        <path d="M-226 -150 Q-246 -440 10 -486" stroke="#F0FFD0" strokeWidth={10} fill="none" opacity={0.55} strokeLinecap="round" />
        {[[-120, -380, 26], [60, -430, 18], [170, -280, 24], [200, -160, 14], [100, -360, 12], [-40, -440, 10]].map(([sx, sy, r], i) => (
          <g key={i}><circle cx={sx} cy={sy} r={r} fill="#4E9A2E" stroke="#3E7A22" strokeWidth={4} /><circle cx={sx - r * 0.3} cy={sy - r * 0.3} r={r * 0.3} fill="#9AE06A" /></g>
        ))}
        {[[30, -250], [150, -330], [-10, -390], [190, -230]].map(([wx, wy], i) => <circle key={i} cx={wx} cy={wy} r={6} fill="#C8FF8A" stroke="#4E9A2E" strokeWidth={2} />)}
        {gulp > 0 && gulp < 1 ? (() => { const u = ease(gulp), lx = lerp(-120, 50, u), ly = lerp(-200, -130, u), r = 78 + 14 * Math.sin(u * Math.PI), k = Math.sin(f * 1.3) * 10;
          return <g>
            <ellipse cx={lx} cy={ly + 6} rx={r * 1.2} ry={r * 0.95} fill="#3E8A22" opacity={0.35} />
            <ellipse cx={lx} cy={ly} rx={r * 1.15} ry={r * 0.9} fill="#B8F88A" stroke="#2E6A1A" strokeWidth={7} />
            {/* him, a dark shape kicking inside */}
            <g transform={`translate(${lx} ${ly}) rotate(${80 + k * 0.5}) scale(0.32)`} opacity={0.6}>
              <circle cx={0} cy={-290} r={76} fill="#1E4A12" /><rect x={-60} y={-215} width={120} height={130} rx={36} fill="#1E4A12" />
              <rect x={-42} y={-96} width={36} height={96} rx={16} fill="#1E4A12" transform={`rotate(${k} -24 -96)`} /><rect x={6} y={-96} width={36} height={96} rx={16} fill="#1E4A12" transform={`rotate(${-k} 24 -96)`} />
              <rect x={56} y={-200} width={30} height={92} rx={15} fill="#1E4A12" transform={`rotate(${-120 + k * 2} 70 -200)`} />
            </g>
            <path d={`M${lx - r * 0.8} ${ly - r * 0.3} Q${lx - r * 0.3} ${ly - r * 0.85} ${lx + r * 0.5} ${ly - r * 0.7}`} stroke="#F0FFD0" strokeWidth={10} fill="none" opacity={0.7} strokeLinecap="round" />
          </g>; })() : null}
      </g>
      {/* side eye stalks */}
      {[[60, -500, 0.6, 2], [140, -470, 0.5, 4]].map(([sx, sy, s, ph], i) => (
        <g key={i}>
          <path d={`M${sx} ${sy} Q${sx + 10 + Math.sin(f / 5 + ph) * 12} ${sy - 70} ${sx + 26} ${sy - 120 * s - 40}`} stroke={SLIME} strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={`M${sx} ${sy} Q${sx + 10 + Math.sin(f / 5 + ph) * 12} ${sy - 70} ${sx + 26} ${sy - 120 * s - 40}`} stroke={NAVY} strokeWidth={4} fill="none" opacity={0.35} />
          <circle cx={sx + 26} cy={sy - 120 * s - 50} r={28} fill="#FFF6C8" {...sw(5)} />
          <circle cx={sx + 18} cy={sy - 120 * s - 48} r={11} fill={NAVY} /><circle cx={sx + 14} cy={sy - 120 * s - 53} r={4} fill="#fff" />
        </g>
      ))}
      {/* main eye stalk */}
      <path d={`M-40 -480 Q${-60 + Math.sin(f / 6) * 10} -580 -20 -630`} stroke={SLIME} strokeWidth={34} fill="none" strokeLinecap="round" />
      {[0, 1, 2].map((k) => <path key={k} d={`M${-58 + k * 4} ${-510 - k * 36} q16 -4 30 4`} stroke="#4E9A2E" strokeWidth={4} fill="none" />)}
      <circle cx={-20} cy={-660} r={56} fill="#FFF6C8" {...sw(7)} />
      <circle cx={-34} cy={-656} r={30 + 6 * roar} fill="#FF9A2A" />
      <ellipse cx={-38} cy={-656} rx={9} ry={24 + 4 * roar} fill={NAVY} />
      <circle cx={-48} cy={-672} r={8} fill="#fff" />
      <path d="M-76 -690 Q-20 -730 36 -690" stroke="#3E7A22" strokeWidth={12} fill="none" strokeLinecap="round" />
      {/* mouth */}
      <g transform="translate(-200 -230)">
        <path d={`M0 0 Q60 ${-40 - 170 * open} 196 ${-30 - 60 * open} L196 ${30 + 60 * open} Q60 ${40 + 170 * open} 0 0 Z`} fill="#3A0E2A" {...sw(7)} />
        <path d={`M30 0 Q80 ${-20 - 110 * open} 190 ${-20 - 40 * open} L190 ${20 + 40 * open} Q80 ${20 + 110 * open} 30 0 Z`} fill="#6A1A3A" opacity={open} />
        {open > 0.1 ? [0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${20 + k * 34} ${-26 - (130 - k * 22) * open} l13 ${38 * open} l13 ${-38 * open}`} fill="#FFFDF0" stroke={NAVY} strokeWidth={3} />) : null}
        {open > 0.1 ? [0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${20 + k * 34} ${26 + (130 - k * 22) * open} l13 ${-38 * open} l13 ${38 * open}`} fill="#FFFDF0" stroke={NAVY} strokeWidth={3} />) : null}
        {open > 0.3 ? <path d={`M50 ${24 * open} q50 ${-36} 120 -4`} stroke="#E0457A" strokeWidth={34} strokeLinecap="round" fill="none" /> : null}
        {open > 0.3 ? <path d={`M70 ${16 * open} q40 -20 80 -4`} stroke="#FF8AB0" strokeWidth={8} strokeLinecap="round" fill="none" /> : null}
        {open > 0.3 ? <path d={`M${120} ${-60 * open} V${60 * open}`} stroke="#C8FFB0" strokeWidth={6} opacity={0.6} /> : null}
        {/* lips */}
        <path d={`M0 0 Q60 ${-40 - 170 * open} 196 ${-30 - 60 * open}`} stroke="#5FB83A" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M0 0 Q60 ${40 + 170 * open} 196 ${30 + 60 * open}`} stroke="#5FB83A" strokeWidth={14} fill="none" strokeLinecap="round" />
        {lick > 0 && lick < 1 ? <path d={`M10 6 Q${-40 - 40 * Math.sin(lick * Math.PI)} ${-60 + 140 * lick} ${-20 * Math.sin(lick * Math.PI)} ${40 * lick}`} stroke="#E0457A" strokeWidth={26} strokeLinecap="round" fill="none" /> : null}
        {burp > 0 && burp < 1 ? [0, 1, 2].map((k) => <circle key={`bp${k}`} cx={-30 - k * 40 - 60 * burp} cy={-10 - k * 20 - 40 * burp} r={(24 + k * 10) * (0.4 + burp)} fill="#C8FF8A" stroke="#4E9A2E" strokeWidth={4} opacity={1 - burp} />) : null}
        {roar > 0 ? [0, 1, 2].map((k) => <path key={k} d={`M${-30 - k * 50} ${-40 + k * 40} q-40 0 -70 ${-20 + k * 20}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={roar} />) : null}
        {[0, 1, 2, 3].map((k) => { const u = ((f * 1.5 + k * 9) % 30) / 30; return <g key={k} opacity={open > 0.2 ? 1 - u : 0.4 * (1 - u)}>
          <path d={`M${30 + k * 34} ${20 + 60 * open} V${20 + 60 * open + u * 140}`} stroke="#BFF29A" strokeWidth={7} strokeLinecap="round" />
          <circle cx={30 + k * 34} cy={24 + 60 * open + u * 150} r={9} fill="#BFF29A" stroke="#4E9A2E" strokeWidth={2} /></g>; })}
      </g>
      {/* front legs with suckers */}
      {[-150, -50, 50, 140].map((lx, i) => (
        <g key={lx}>
          <path d={`M${lx} -60 q${-20 + Math.sin(f / 4 + i) * 10} 40 ${-10} 64`} stroke={SLIME} strokeWidth={40} strokeLinecap="round" fill="none" />
          <path d={`M${lx} -60 q${-20 + Math.sin(f / 4 + i) * 10} 40 ${-10} 64`} stroke="#3E7A22" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
          {[0, 1].map((k) => <circle key={k} cx={lx - 14 + k * 4} cy={-30 + k * 26} r={5} fill="#E8FFC8" stroke="#4E9A2E" strokeWidth={2} />)}
        </g>
      ))}
    </g>
  );
};

// =====================================================================================================
// inside the alien: ribs, folds, veins, acid, junk. glow: the blaster's glow. shake 0..1
// =====================================================================================================
export const Belly: React.FC<{f: number; glow: number; shake: number}> = ({f, glow, shake}) => (
  <g transform={`translate(${Math.sin(f * 2.7) * 14 * shake} ${Math.cos(f * 3.1) * 10 * shake})`}>
    <rect x={-40} y={-40} width={1160} height={2000} fill="#3A0A20" />
    <ellipse cx={540} cy={860} rx={760} ry={660} fill="url(#a7flesh)" transform={`translate(540 860) scale(${1 + 0.02 * Math.sin(f / 5)}) translate(-540 -860)`} />
    {/* ribs */}
    {[...Array(6)].map((_, k) => { const x = 60 + k * 192;
      return <g key={k}>
        <path d={`M${x} 360 Q${x + 50} 760 ${x - 10} ${GROUND - 40}`} stroke="#EDE0C8" strokeWidth={34} fill="none" strokeLinecap="round" opacity={0.85} />
        <path d={`M${x} 360 Q${x + 50} 760 ${x - 10} ${GROUND - 40}`} stroke="#B8A888" strokeWidth={8} fill="none" strokeLinecap="round" transform="translate(8 0)" opacity={0.7} />
        <path d={`M${x} 360 Q${x + 50} 760 ${x - 10} ${GROUND - 40}`} stroke={NAVY} strokeWidth={4} fill="none" opacity={0.25} transform="translate(-16 0)" />
      </g>; })}
    {/* flesh folds between ribs */}
    {[...Array(5)].map((_, k) => { const x = 156 + k * 192;
      return <g key={k}>
        <path d={`M${x - 40} 420 Q${x} ${700 + 10 * Math.sin(f / 6 + k)} ${x - 30} 1100`} stroke="#C8406A" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.6} />
        <path d={`M${x - 40} 420 Q${x} ${700 + 10 * Math.sin(f / 6 + k)} ${x - 30} 1100`} stroke="#6A1030" strokeWidth={5} fill="none" opacity={0.6} transform="translate(14 0)" />
      </g>; })}
    {/* veins */}
    {[...Array(7)].map((_, k) => { const x = 80 + rnd(k, 3) * 920, y = 380 + rnd(k, 4) * 300;
      return <path key={k} d={`M${x} ${y} q${30} ${60} ${10} ${130} M${x + 14} ${y + 60} q${40} 20 ${70} 10 M${x + 8} ${y + 100} q-40 30 -60 20`} stroke="#5A0A2A" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />; })}
    {/* ceiling drips */}
    <path d={`M-40 300 ${[...Array(12)].map((_, i) => `Q${i * 100 + 50} ${380 + 30 * rnd(i, 9)} ${i * 100 + 100} 300`).join(' ')} V-40 H-40 Z`} fill="#5A1030" />
    {[...Array(7)].map((_, i) => { const x = 60 + i * 150 + rnd(i, 5) * 40, u = ((f + i * 13) % 34) / 34;
      return <g key={i}>
        <path d={`M${x - 14} 330 Q${x} ${400 + 20 * rnd(i, 6)} ${x + 14} 330`} fill="#A8F070" stroke="#4E9A2E" strokeWidth={3} />
        <ellipse cx={x} cy={400 + u * 760} rx={8} ry={12} fill="#BFF29A" stroke="#4E9A2E" strokeWidth={2} opacity={u < 0.95 ? 1 : 0} />
      </g>; })}
    {/* acid pool */}
    <rect x={-40} y={GROUND - 20} width={1160} height={800} fill="#2A0818" />
    <path d={`M-40 ${GROUND + 10} ${[...Array(12)].map((_, i) => `Q${i * 100 + 50} ${GROUND - 14 + 14 * Math.sin(f / 4 + i)} ${i * 100 + 100} ${GROUND + 10}`).join(' ')} V1960 H-40 Z`} fill="url(#a7acid)" />
    <path d={`M-40 ${GROUND + 10} ${[...Array(12)].map((_, i) => `Q${i * 100 + 50} ${GROUND - 14 + 14 * Math.sin(f / 4 + i)} ${i * 100 + 100} ${GROUND + 10}`).join(' ')}`} stroke="#E8FFB0" strokeWidth={8} fill="none" />
    {[...Array(10)].map((_, i) => { const y = GROUND + 70 + i * 66, x = ((rnd(i, 11) * 1100 + f * (2 + i % 3)) % 1200) - 100;
      return <path key={i} d={`M${x} ${y} q60 -12 120 0 q40 8 80 0`} stroke="#C8FF8A" strokeWidth={6 - i * 0.3} fill="none" opacity={0.5 - i * 0.03} strokeLinecap="round" />; })}
    <ellipse cx={800} cy={GROUND + 160} rx={260} ry={60} fill="url(#a7gC)" opacity={0.25} />
    {[[150, 1460, 20], [520, 1600, -30], [880, 1420, 50], [320, 1780, 10], [760, 1760, -60]].map(([bx, by, r], i) => (
      <g key={i} transform={`translate(${bx + Math.sin(f / 8 + i) * 10} ${by + Math.sin(f / 6 + i) * 6}) rotate(${r + Math.sin(f / 9 + i) * 6})`} opacity={0.75 - (by - 1400) * 0.0008}>
        <rect x={-40} y={-8} width={80} height={16} rx={8} fill="#D8D0B8" stroke="#1E4A12" strokeWidth={4} />
        {[-40, 40].map((ex) => <circle key={ex} cx={ex} cy={0} r={12} fill="#D8D0B8" stroke="#1E4A12" strokeWidth={4} />)}
      </g>
    ))}
    {[...Array(14)].map((_, i) => { const u = ((f * 0.9 + i * 17) % 60) / 60; return <circle key={i} cx={40 + rnd(i, 71) * 1000} cy={1900 - u * 640} r={5 + rnd(i, 72) * 12} fill="none" stroke="#C8FF8A" strokeWidth={3} opacity={0.6 * Math.sin(u * Math.PI)} />; })}
    {[...Array(12)].map((_, i) => { const u = ((f * 1.2 + i * 13) % 40) / 40; return <g key={i} opacity={0.85 * (1 - u)}>
      <circle cx={60 + rnd(i, 31) * 960} cy={GROUND + 120 - u * 220} r={6 + rnd(i, 32) * 16} fill="#C8FF9A" stroke="#4E8A2E" strokeWidth={3} />
      <circle cx={56 + rnd(i, 31) * 960} cy={GROUND + 116 - u * 220} r={3} fill="#fff" /></g>; })}
    {/* junk: an old boot, a helmet, a robot arm, bones */}
    <g transform={`translate(190 ${GROUND - 10 + Math.sin(f / 5) * 6}) rotate(-12)`}>
      <path d="M-30 -70 L10 -70 L12 -24 L60 -14 Q72 -4 60 6 L-34 6 Z" fill="#6A4A2A" {...sw(5)} />
      <path d="M-34 -4 H62" stroke="#3A2A1A" strokeWidth={6} />
      {[0, 1, 2].map((k) => <path key={k} d={`M-24 ${-60 + k * 12} h26`} stroke="#E8D8A0" strokeWidth={4} />)}
    </g>
    <g transform={`translate(400 ${GROUND - 26 + Math.sin(f / 6 + 1) * 6}) rotate(16)`}>
      <circle r={46} fill="#E8EEF6" {...sw(5)} />
      <path d="M-34 -8 Q0 -30 34 -8 Q30 20 0 22 Q-30 20 -34 -8 Z" fill="url(#a7glass)" stroke={NAVY} strokeWidth={4} />
      <path d="M-20 -12 Q-6 -20 8 -18" stroke="#fff" strokeWidth={4} fill="none" />
      <path d="M-46 0 H-58 M46 0 H58" stroke={NAVY} strokeWidth={6} />
    </g>
    <g transform={`translate(560 ${GROUND - 14}) rotate(${-8 + Math.sin(f / 7) * 3})`}>
      <rect x={-60} y={-12} width={70} height={24} rx={8} fill="#9AA6C0" {...sw(4)} /><circle cx={14} cy={0} r={14} fill="#6E7894" {...sw(4)} />
      <rect x={24} y={-10} width={50} height={20} rx={6} fill="#9AA6C0" {...sw(4)} />
      <path d="M74 -10 l16 -8 M74 10 l16 8" stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
    </g>
    {[[720, -10, 30], [810, -24, -20], [920, -8, 70], [660, -4, -50]].map(([bx, by, r], i) => (
      <g key={i} transform={`translate(${bx} ${GROUND + by}) rotate(${r})`}>
        <rect x={-36} y={-7} width={72} height={14} rx={7} fill="#EDE6D3" stroke={NAVY} strokeWidth={4} />
        {[-36, 36].map((ex) => <g key={ex}><circle cx={ex} cy={-5} r={9} fill="#EDE6D3" stroke={NAVY} strokeWidth={3} /><circle cx={ex} cy={5} r={9} fill="#EDE6D3" stroke={NAVY} strokeWidth={3} /></g>)}
      </g>
    ))}
    {/* skull */}
    <g transform={`translate(980 ${GROUND - 20}) rotate(-14)`}>
      <path d="M-34 10 Q-40 -40 0 -44 Q40 -40 34 10 L20 12 L20 24 L-20 24 L-20 12 Z" fill="#EDE6D3" {...sw(4)} />
      <ellipse cx={-14} cy={-8} rx={9} ry={11} fill={NAVY} /><ellipse cx={14} cy={-8} rx={9} ry={11} fill={NAVY} />
      <path d="M-10 18 v6 M0 18 v6 M10 18 v6" stroke={NAVY} strokeWidth={3} />
    </g>
    {glow > 0 ? <g>
      <circle cx={800} cy={GROUND - 70} r={200} fill="url(#a7gC)" opacity={glow * (0.6 + 0.25 * Math.sin(f / 3))} />
      {[...Array(6)].map((_, k) => { const a = (k / 6) * Math.PI * 2 + f / 10; return <path key={k} d={`M${800 + Math.cos(a) * 70} ${GROUND - 70 + Math.sin(a) * 70} L${800 + Math.cos(a) * 150} ${GROUND - 70 + Math.sin(a) * 150}`} stroke={LASER} strokeWidth={6} strokeLinecap="round" opacity={glow * 0.7} />; })}
    </g> : null}
  </g>
);
export const BlasterProp: React.FC<{x: number; y: number; r: number; s: number}> = ({x, y, r, s}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={50} y={-14} width={40} height={16} rx={5} fill="#9AA6C0" {...sw(4)} />
    {[58, 70].map((rx) => <rect key={rx} x={rx} y={-14} width={5} height={16} fill="#5A6584" />)}
    <rect x={88} y={-17} width={12} height={22} rx={4} fill={LASER} {...sw(3)} />
    <path d="M-28 -28 h72 a14 14 0 0 1 14 14 v18 a8 8 0 0 1 -8 8 h-78 Z" fill="#E8EEF6" {...sw(5)} />
    <path d="M-18 -16 h52" stroke={LASER} strokeWidth={7} strokeLinecap="round" />
    <path d="M-20 -24 h20" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
    <rect x={-6} y={-40} width={30} height={12} rx={4} fill="#5A6584" {...sw(3)} />
    <path d="M-16 12 h26 l-8 36 h-24 Z" fill="#5A6280" {...sw(4)} />
    {[20, 28, 36].map((gy) => <path key={gy} d={`M-18 ${gy} h18`} stroke="#3E4866" strokeWidth={3} />)}
    <path d="M14 12 q12 18 -2 22" stroke={NAVY} strokeWidth={4} fill="none" />
  </g>
);

// =====================================================================================================
// the tripod walker (our own design): domed head, three jointed legs, feelers, a searchlight. origin: feet line
// =====================================================================================================
export const Tripod: React.FC<{x: number; f: number; s: number; ph: number; haze?: number}> = ({x, f, s, ph, haze = 0.3}) => {
  const step = (k: number) => Math.sin(f / 9 + ph + (k * 2 * Math.PI) / 3);
  const sweep = Math.sin(f / 14 + ph) * 0.5;
  return (
    <g transform={`translate(${x} ${GROUND - 20}) scale(${s})`} opacity={1 - haze * 0.75}>
      {/* searchlight */}
      <path d={`M0 -940 L${-260 + sweep * 300} 0 L${260 + sweep * 300} 0 Z`} fill="#FFE8A0" opacity={0.12} />
      <ellipse cx={sweep * 300} cy={0} rx={260} ry={40} fill="#FFE8A0" opacity={0.18} />
      {[-1, 0, 1].map((k) => {
        const sw2 = step(k + 1) * 60, lift = Math.max(0, step(k + 1)) * 34;
        const hip = [k * 50, -900], knee = [k * 170 + sw2 * 0.5, -470 - lift * 0.5], foot = [k * 220 + sw2, -lift];
        return (
          <g key={k}>
            <path d={`M${hip[0]} ${hip[1]} L${knee[0]} ${knee[1]} L${foot[0]} ${foot[1]}`} stroke="#5A6280" strokeWidth={34} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d={`M${hip[0]} ${hip[1]} L${knee[0]} ${knee[1]} L${foot[0]} ${foot[1]}`} stroke="#9AA3B8" strokeWidth={20} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d={`M${lerp(hip[0], knee[0], 0.2)} ${lerp(hip[1], knee[1], 0.2)} L${lerp(hip[0], knee[0], 0.75)} ${lerp(hip[1], knee[1], 0.75)}`} stroke="#3E4866" strokeWidth={8} strokeLinecap="round" transform="translate(16 0)" />
            <circle cx={knee[0]} cy={knee[1]} r={26} fill="#7A8398" {...sw(6)} /><circle cx={knee[0]} cy={knee[1]} r={9} fill={EVIL} />
            <path d={`M${foot[0] - 50} ${foot[1]} L${foot[0] - 30} ${foot[1] - 30} L${foot[0] + 30} ${foot[1] - 30} L${foot[0] + 50} ${foot[1]} Z`} fill="#5A6280" {...sw(6)} />
          </g>
        );
      })}
      {/* feelers */}
      {[0, 1, 2].map((k) => {
        const d = `M${-70 + k * 70} -870 q${Math.sin(f / 7 + k) * 50} 120 ${Math.sin(f / 5 + k) * 26} 240 q${Math.sin(f / 6 + k) * 30} 60 ${-10 + k * 10} 110`;
        return <g key={k}><path d={d} stroke="#3E4866" strokeWidth={18} fill="none" strokeLinecap="round" /><path d={d} stroke="#7A8398" strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="14 10" /></g>;
      })}
      {/* hip ring + head */}
      <ellipse cx={0} cy={-890} rx={130} ry={36} fill="#5A6280" {...sw(8)} />
      <path d="M-230 -900 Q-230 -1080 0 -1100 Q230 -1080 230 -900 Q0 -856 -230 -900 Z" fill="#B3BBCE" {...sw(10)} />
      <path d="M-200 -960 Q0 -1000 200 -960" stroke="#7A8398" strokeWidth={8} fill="none" />
      <path d="M-120 -1060 Q-40 -1090 40 -1080" stroke="#FFFFFF" strokeWidth={12} fill="none" opacity={0.5} strokeLinecap="round" />
      {[-150, -70, 70, 150].map((px) => <path key={px} d={`M${px} -${1000 - Math.abs(px) * 0.4} V-${912 + Math.abs(px) * 0.02}`} stroke="#7A8398" strokeWidth={5} />)}
      <path d="M-230 -900 Q0 -856 230 -900 L210 -880 Q0 -836 -210 -880 Z" fill="#5A6280" {...sw(6)} />
      {[-1, 1].map((d) => <circle key={d} cx={d * 120} cy={-930} r={14} fill={blinkOn(f, 8, ph * 3 + d) ? '#FFE07A' : '#8A6A2A'} stroke={NAVY} strokeWidth={4} />)}
      {/* eye + heat emitter */}
      <ellipse cx={0} cy={-950} rx={70} ry={40} fill="#3A1A2A" {...sw(8)} />
      <ellipse cx={0} cy={-950} rx={44} ry={24} fill={EVIL} />
      <ellipse cx={-10} cy={-958} rx={12} ry={8} fill="#FFD0E0" />
      <circle cx={0} cy={-950} r={90 + 10 * Math.sin(f / 4 + ph)} fill="url(#a7gP)" opacity={0.7} />
      {(() => { const u = ((f + ph * 13) % 50) / 50; if (u > 0.4) return null; const tx = -500 + ph * 120, w = Math.sin((u / 0.4) * Math.PI);
        return <g><path d={`M0 -950 L${tx} -10`} stroke={EVIL} strokeWidth={60 * w} opacity={0.35} strokeLinecap="round" /><path d={`M0 -950 L${tx} -10`} stroke="#FFB0D0" strokeWidth={22 * w} strokeLinecap="round" />
          <circle cx={tx} cy={-10} r={140 * w} fill="url(#a7gO)" /></g>; })()}
      <path d="M0 -900 V-840" stroke="#3E4866" strokeWidth={20} /><circle cx={0} cy={-836} r={16} fill="#FFE8A0" {...sw(5)} />
      <path d="M-14 -1100 L0 -1200 L14 -1100 M0 -1200 l-30 -14 M0 -1200 l30 -14" stroke="#3E4866" strokeWidth={8} fill="none" />
      <circle cx={0} cy={-1206} r={10} fill={blinkOn(f, 6, ph) ? '#FF4A4A' : '#5A2A2A'} />
    </g>
  );
};

// =====================================================================================================
// alien grunt (the king's soldier). up: rises in 0..1, hit: 0..1 blown away
// =====================================================================================================
export const Grunt: React.FC<{x: number; f: number; up: number; hit: number; base?: number; fire?: boolean}> = ({x, f, up, hit, base = GROUND, fire = false}) => {
  if (up <= 0 || hit >= 1) return null;
  const y = base + 120 * (1 - easeOut(up));
  return (
    <g transform={`translate(${x} ${y}) rotate(${-50 * ease(hit)}) scale(${1 - 0.4 * hit})`} opacity={1 - hit}>
      <ellipse cx={0} cy={4} rx={66} ry={13} fill="#000" opacity={0.3} />
      {/* legs + boots */}
      {[-20, 20].map((lx) => <g key={lx}>
        <rect x={lx - 13} y={-56} width={26} height={46} rx={10} fill="#5A2A8C" {...sw(5)} />
        <path d={`M${lx - 18} -16 h34 q10 0 10 10 v8 h-44 Z`} fill="#2A1A3A" {...sw(4)} />
      </g>)}
      {/* body armour */}
      <rect x={-46} y={-160} width={92} height={112} rx={34} fill="#9A4AD9" {...sw(6)} />
      <path d="M-38 -150 Q0 -164 38 -150 L34 -90 Q0 -80 -34 -90 Z" fill="#C88AF0" {...sw(4)} />
      <circle cx={0} cy={-122} r={14} fill={EVIL} stroke={NAVY} strokeWidth={3} />
      {[-12, 0, 12].map((ex) => <circle key={ex} cx={ex} cy={-124} r={2.5} fill="#fff" />)}
      <rect x={-46} y={-76} width={92} height={16} rx={6} fill="#3A1A5A" {...sw(4)} />
      {[-30, -6, 18].map((px) => <rect key={px} x={px} y={-80} width={14} height={20} rx={3} fill="#6A4A2A" stroke={NAVY} strokeWidth={3} />)}
      {/* shoulder pads */}
      {[-1, 1].map((d) => <path key={d} d={`M${d * 30} -164 Q${d * 64} -170 ${d * 62} -136 L${d * 40} -132 Z`} fill="#C88AF0" {...sw(5)} />)}
      {/* head + helmet */}
      <ellipse cx={0} cy={-208} rx={56} ry={50} fill="url(#a7slime)" {...sw(6)} />
      {[-20, 20].map((ax) => <g key={ax}><path d={`M${ax} -252 q${ax * 0.6} -40 ${ax * 1.2} -52`} stroke={SLIME} strokeWidth={9} fill="none" /><circle cx={ax * 2.2} cy={-304} r={11} fill={GOLD} stroke={NAVY} strokeWidth={4} /></g>)}
      <ellipse cx={-16} cy={-214} rx={15} ry={19} fill="#fff" stroke={NAVY} strokeWidth={4} /><circle cx={-20} cy={-210} r={7} fill={NAVY} />
      <ellipse cx={18} cy={-214} rx={15} ry={19} fill="#fff" stroke={NAVY} strokeWidth={4} /><circle cx={14} cy={-210} r={7} fill={NAVY} />
      <path d="M-34 -236 L-6 -228 M34 -236 L6 -228" stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
      <path d="M-20 -182 q20 -8 40 0" stroke={NAVY} strokeWidth={5} fill="none" />
      <path d="M-64 -214 Q-64 -276 0 -280 Q64 -276 64 -214 Q64 -176 0 -170 Q-64 -176 -64 -214 Z" fill="#BFF0FF" opacity={0.28} stroke="#DDF6FF" strokeWidth={4} />
      <path d="M-44 -246 Q-28 -266 -4 -268" stroke="#fff" strokeWidth={6} fill="none" opacity={0.8} strokeLinecap="round" />
      {/* gun */}
      <g transform={`translate(-46 -112) rotate(${Math.sin(f / 3) * 4})`}>
        <rect x={-84} y={-14} width={84} height={26} rx={8} fill="#5A6280" {...sw(4)} />
        <rect x={-100} y={-8} width={20} height={14} rx={4} fill="#3E4866" {...sw(3)} />
        <path d="M-70 -6 h50" stroke={EVIL} strokeWidth={5} strokeLinecap="round" />
        <circle cx={-104} cy={-1} r={fire ? 34 : 10 + 3 * Math.sin(f)} fill="url(#a7gP)" />
        <circle cx={0} cy={0} r={13} fill="#5FB83A" stroke={NAVY} strokeWidth={4} />
      </g>
      {hit > 0 ? <circle cx={0} cy={-150} r={140 * hit} fill="url(#a7gC)" opacity={1 - hit} /> : null}
    </g>
  );
};

// =====================================================================================================
// the planet surface: world x 0..2160 (lair door at LAIR_X), parallax sky, tripods in the background
// =====================================================================================================
export const LAIR_X = 1840;
const Trooper: React.FC<{x: number; y: number; s: number; f: number; ally: boolean; ph: number}> = ({x, y, s, f, ally, ph}) => {
  const fire = (f + ph) % 10 < 2, d = ally ? 1 : -1;
  return (
    <g transform={`translate(${x} ${y + Math.abs(Math.sin(f / 5 + ph)) * -4}) scale(${s * d} ${s})`}>
      <rect x={-14} y={-70} width={28} height={44} rx={10} fill={ally ? FLEET_BLUE : '#9A4AD9'} {...sw(4)} />
      <rect x={-12} y={-28} width={10} height={28} rx={4} fill={ally ? '#2A4A9A' : '#5A2A8C'} /><rect x={2} y={-28} width={10} height={28} rx={4} fill={ally ? '#2A4A9A' : '#5A2A8C'} />
      <circle cx={0} cy={-88} r={18} fill={ally ? '#E8EEF6' : SLIME} {...sw(4)} />
      {ally ? <rect x={-2} y={-96} width={18} height={10} rx={4} fill={LASER} /> : <g><circle cx={6} cy={-92} r={5} fill="#fff" /><path d="M-6 -104 l-8 -14 M6 -104 l8 -14" stroke={SLIME} strokeWidth={4} /></g>}
      <rect x={4} y={-62} width={44} height={10} rx={4} fill="#3E4866" stroke={NAVY} strokeWidth={3} />
      {fire ? <circle cx={56} cy={-57} r={18} fill={ally ? 'url(#a7gC)' : 'url(#a7gP)'} /> : null}
    </g>
  );
};
// near skirmish in the lower foreground: troops firing from behind rocks, shells landing
export const ForeWar: React.FC<{f: number}> = ({f}) => {
  const A: [number, number][] = [[40, 1640], [130, 1660], [600, 1720], [700, 1740], [1700, 1690]], E: [number, number][] = [[1180, 1650], [1270, 1670], [1450, 1700], [2060, 1730]];
  const foe = (x: number) => E.find(([ex]) => ex > x) ?? E[E.length - 1];
  return (
    <g>
      {A.map(([x, y], i) => <Trooper key={`a${i}`} x={x} y={y} s={1.25} f={f} ally ph={i * 4} />)}
      {E.map(([x, y], i) => <Trooper key={`e${i}`} x={x} y={y} s={1.25} f={f} ally={false} ph={i * 5 + 2} />)}
      {A.map(([x, y], i) => { const [tx, ty] = foe(x); return [0, 1].map((k) => { const u = ((f + i * 5 + k * 7) % 14) / 14; return <LaserBolt key={`ab${i}${k}`} from={[x + 70, y - 72]} to={[tx - 20, ty - 70 + k * 30]} u={u} w={9} />; }); })}
      {E.map(([x, y], i) => { const t = A.filter(([ax]) => ax < x).pop() ?? A[0]; return [0, 1].map((k) => { const u = ((f + i * 6 + k * 8 + 4) % 15) / 15; return <LaserBolt key={`eb${i}${k}`} from={[x - 70, y - 72]} to={[t[0] + 40, t[1] - 60 - k * 40]} u={u} col={EVIL} w={9} />; }); })}
      {[...Array(5)].map((_, k) => { const cyc = 44, u = ((f + k * 17) % cyc) / cyc, bx = 200 + rnd(k + Math.floor((f + k * 17) / cyc), 90) * 1800, by = 1450 + rnd(k, 91) * 300;
        return <g key={`sh${k}`}>{u < 0.25 ? <path d={`M${bx + 120 - u * 480} ${by - 600 + u * 2400} l-30 -120`} stroke="#FFE07A" strokeWidth={8} strokeLinecap="round" /> : null}
          <Boom x={bx} y={by} t={(u - 0.25) / 0.5} s={0.8} seed={k} /></g>; })}
    </g>
  );
};
// far-off ground war behind the run: two lines of troops trading fire, blasts and smoke on the horizon
export const GroundWar: React.FC<{f: number}> = ({f}) => {
  const lines = [0, 1, 2, 3].map((k) => ({x0: k * 560 - 60, y: 1050 + (k % 2) * 24}));
  return (
    <g>
      {/* smoke plumes */}
      {[150, 560, 980, 1420, 1800].map((px, i) => (
        <g key={i}>{[...Array(7)].map((_, k) => { const u = ((f * 0.6 + k * 14 + i * 9) % 100) / 100;
          return <circle key={k} cx={px + Math.sin(u * 4 + i) * 30 + u * 80} cy={1080 - u * 520} r={30 + u * 90} fill="url(#a7smoke)" opacity={0.75 * (1 - u)} />; })}
          <circle cx={px} cy={1090} r={40 + 8 * Math.sin(f / 3 + i)} fill="url(#a7gO)" />
        </g>
      ))}
      {/* the two lines */}
      {lines.map(({x0, y}, k) => (
        <g key={k}>
          {[0, 1, 2, 3].map((j) => <Trooper key={`a${j}`} x={x0 + j * 56} y={y + (j % 2) * 12} s={0.62} f={f} ally ph={j * 3 + k} />)}
          {[0, 1, 2, 3].map((j) => <Trooper key={`e${j}`} x={x0 + 330 + j * 56} y={y + (j % 2) * 12} s={0.62} f={f} ally={false} ph={j * 4 + k + 5} />)}
          {[0, 1, 2, 3].map((j) => { const u = ((f + j * 7 + k * 3) % 14) / 14; return <LaserBolt key={`b${j}`} from={[x0 + j * 56 + 44, y - 46]} to={[x0 + 330 + (3 - j) * 56, y - 60 + j * 6]} u={u} w={6} />; })}
          {[0, 1, 2, 3].map((j) => { const u = ((f + j * 9 + k * 5 + 6) % 16) / 16; return <LaserBolt key={`r${j}`} from={[x0 + 330 + j * 56 - 44, y - 46]} to={[x0 + (3 - j) * 56, y - 56]} u={u} col={EVIL} w={6} />; })}
          {(() => { const u = ((f + k * 11) % 36) / 36; return <Boom x={x0 + 180 + 60 * Math.sin(k)} y={y - 20} t={u * 1.6} s={0.55} seed={k} />; })()}
        </g>
      ))}
      {/* fighters strafing the enemy line */}
      {[0, 1, 2].map((k) => { const u = ((f * 1.2 + k * 40) % 120) / 120, x = -200 + u * 2400, y = 760 + u * 260 + k * 30;
        return <g key={k}><Fighter x={x} y={y} a={14} s={0.55} f={f} />
          {(f + k * 3) % 6 < 3 ? <LaserBolt from={[x + 20, y + 6]} to={[x + 260, 1100]} u={((f + k) % 6) / 6} w={4} /> : null}
          <Boom x={x + 240} y={1100} t={((f + k * 5) % 12) / 12} s={0.22} seed={k} /></g>; })}
    </g>
  );
};
const Plant: React.FC<{x: number; f: number; h: number; col: string; i: number}> = ({x, f, h, col, i}) => (
  <g>
    <path d={`M${x} ${GROUND} q${10 + Math.sin(f / 10 + i) * 8} ${-h * 0.5} ${Math.sin(f / 12 + i) * 14} ${-h}`} stroke="#2E6A5A" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d={`M${x} ${GROUND - h * 0.4} q-30 -20 -50 -6 M${x + 4} ${GROUND - h * 0.6} q30 -24 46 -4`} stroke="#3F8A6A" strokeWidth={8} fill="none" strokeLinecap="round" />
    <circle cx={x + Math.sin(f / 12 + i) * 14} cy={GROUND - h} r={34} fill={`url(#${col === 'c' ? 'a7gC' : 'a7gP'})`} opacity={0.7 + 0.3 * Math.sin(f / 5 + i)} />
    <circle cx={x + Math.sin(f / 12 + i) * 14} cy={GROUND - h} r={14} fill={col === 'c' ? '#BFF6FF' : '#FFB0D0'} stroke={NAVY} strokeWidth={4} />
  </g>
);
const Crystal: React.FC<{x: number; s: number; col?: string}> = ({x, s, col = '#5AE0D0'}) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
    {[[-30, -110, -14], [10, -160, 6], [44, -90, 20]].map(([cx, h, r], i) => (
      <g key={i} transform={`translate(${cx} 0) rotate(${r})`}>
        <path d={`M-18 0 L-20 ${h * 0.7} L0 ${h} L20 ${h * 0.7} L18 0 Z`} fill={col} {...sw(5)} />
        <path d={`M0 ${h} L4 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />
        <path d={`M-20 ${h * 0.7} L4 ${h * 0.75} L20 ${h * 0.7}`} stroke="#2A8A8A" strokeWidth={3} fill="none" />
      </g>
    ))}
  </g>
);
export const Planet: React.FC<{f: number; cam: number; door: number; showShip?: boolean; battle?: boolean}> = ({f, cam, door, showShip = true, battle = true}) => (
  <g>
    <rect width={1080} height={1920} fill="url(#a7sky)" />
    <Stars f={f} seed={9} n={50} h={700} />
    {/* gas giant + moons */}
    <g transform={`translate(${820 - cam * 0.04} 560)`}>
      <g transform="rotate(-14)"><path d="M-330 0 A330 60 0 0 1 330 0" stroke="#C8A070" strokeWidth={26} fill="none" opacity={0.6} /><path d="M-300 0 A300 52 0 0 1 300 0" stroke="#F0D0A0" strokeWidth={8} fill="none" opacity={0.5} /></g>
      <circle r={210} fill="url(#a7giant)" {...sw(6)} />
      <ellipse cx={-50} cy={40} rx={40} ry={18} fill="#A84A2A" opacity={0.7} stroke="#7A3A1A" strokeWidth={4} />
      <circle r={210} fill="url(#a7night)" />
      <g transform="rotate(-14)"><path d="M-330 0 A330 60 0 0 0 330 0" stroke="#F0D0A0" strokeWidth={26} fill="none" opacity={0.85} /><path d="M-300 0 A300 52 0 0 0 300 0" stroke="#FFF0D0" strokeWidth={8} fill="none" opacity={0.6} /></g>
    </g>
    <circle cx={200 - cam * 0.05} cy={420} r={44} fill="url(#a7moon)" {...sw(4)} />
    <circle cx={330 - cam * 0.05} cy={330} r={20} fill="url(#a7moon)" {...sw(3)} />
    {/* the battle overhead */}
    {[[200, 640, 0.24], [700, 600, 0.2], [930, 700, 0.16], [420, 720, 0.14]].map(([x, y, s], i) => <Ship key={i} x={((x - cam * 0.1 + f * 1.6) % 1300 + 1300) % 1300 - 120} y={y} s={s} f={f} seed={i} fire />)}
    {[...Array(4)].map((_, i) => { const u = ((f + i * 11) % 30) / 30, sx = 100 + i * 260; return <LaserBolt key={i} from={[sx, 620 + i * 20]} to={[sx + 160, 980]} u={u} w={5} />; })}
    {(() => { const u = ((f % 90) / 90), wx = 980 - u * 700, wy = 520 + u * 480; return u < 0.95 ? <g>
      {[...Array(8)].map((_, k) => <circle key={k} cx={wx + k * 26 * (1 + u)} cy={wy - k * 18} r={12 + k * 5} fill="url(#a7smoke)" opacity={0.7 - k * 0.08} />)}
      <g transform={`translate(${wx} ${wy}) rotate(${-140 + f * 3})`}><Saucer x={0} y={0} s={0.22} f={f} /></g>
      <circle cx={wx} cy={wy} r={34} fill="url(#a7gO)" />
    </g> : null; })()}
    {/* far mountains + tripods */}
    <g transform={`translate(${-cam * 0.3} 0)`}>
      <path d="M-100 1000 L120 800 L210 860 L300 930 L520 760 L620 840 L760 950 L980 800 L1100 880 L1260 980 L1500 830 L1800 1000 V1200 H-100 Z" fill="url(#a7mtn1)" />
      <path d="M120 800 L210 860 M520 760 L620 840 M980 800 L1100 880 M1500 830 L1620 900" stroke="#B87AA8" strokeWidth={6} opacity={0.6} />
      <Tripod x={240 + f * 0.8} f={f} s={0.46} ph={0} haze={0.42} />
      <Tripod x={1000 - f * 0.6} f={f} s={0.38} ph={2} haze={0.5} />
      <Tripod x={1560 + f * 0.5} f={f} s={0.52} ph={4} haze={0.38} />
    </g>
    <g transform={`translate(${-cam * 0.6} 0)`}>
      <path d="M-100 1080 L180 970 L260 990 L420 1060 L700 940 L800 970 L980 1080 L1300 960 L1420 990 L1600 1070 L1900 980 L2200 1080 V1200 H-100 Z" fill="url(#a7mtn2)" />
      {[[300, 1010], [860, 980], [1500, 1010]].map(([mx, my], i) => <path key={i} d={`M${mx - 120} ${my + 20} h240 M${mx - 90} ${my + 44} h180`} stroke="#3A1A44" strokeWidth={6} />)}
      {[...Array(10)].map((_, i) => <circle key={i} cx={100 + i * 190} cy={1060 - rnd(i, 4) * 40} r={4} fill="#FFC86A" opacity={0.8} />)}
      {battle ? <GroundWar f={f} /> : null}
    </g>
    {/* ground */}
    <g transform={`translate(${-cam} 0)`}>
      <rect x={-20} y={GROUND} width={2400} height={740} fill="url(#a7ground)" />
      <rect x={-20} y={GROUND} width={2400} height={22} fill="#A85A8A" />
      <path d={`M-20 ${GROUND + 22} ${[...Array(24)].map((_, i) => `L${i * 100 + 50} ${GROUND + 30 + 10 * rnd(i, 2)} L${i * 100 + 100} ${GROUND + 22}`).join(' ')}`} stroke="#6A2A5A" strokeWidth={6} fill="none" />
      {[...Array(14)].map((_, i) => { const cx = i * 170 + rnd(i, 5) * 60, cy = GROUND + 120 + rnd(i, 6) * 520, rx = 50 + rnd(i, 7) * 60;
        return <g key={i}><ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.26} fill="#1E0A24" /><path d={`M${cx - rx} ${cy} A${rx} ${rx * 0.26} 0 0 0 ${cx + rx} ${cy}`} stroke="#7A3A6A" strokeWidth={5} fill="none" /></g>; })}
      {[...Array(30)].map((_, i) => <circle key={i} cx={rnd(i, 21) * 2200} cy={GROUND + 40 + rnd(i, 22) * 600} r={3 + rnd(i, 23) * 6} fill="#7A3A6A" />)}
      {/* rocks */}
      {[[520, 1], [1080, 0], [1560, 1]].map(([rx, k], i) => (
        <g key={i}>
          <path d={`M${rx - 100} ${GROUND} Q${rx - 90} ${GROUND - 140} ${rx} ${GROUND - 150} Q${rx + 100} ${GROUND - 130} ${rx + 110} ${GROUND} Z`} fill="#6A3A6E" {...sw(6)} />
          <path d={`M${rx - 80} ${GROUND - 70} Q${rx - 60} ${GROUND - 130} ${rx} ${GROUND - 136}`} stroke="#A86AA8" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M${rx + 10} ${GROUND - 90} l30 30 l-10 40`} stroke="#3A1A44" strokeWidth={5} fill="none" />
          {k ? <Crystal x={rx + 140} s={0.8} col={i ? '#FF7AB8' : '#5AE0D0'} /> : <Crystal x={rx - 150} s={0.6} />}
        </g>
      ))}
      {[[260, 220, 'c'], [700, 300, 'p'], [940, 200, 'c'], [1300, 260, 'p'], [1440, 180, 'c']].map(([px, h, c], i) => <Plant key={i} x={Number(px)} f={f} h={Number(h)} col={String(c)} i={i} />)}
      {/* trodden path toward the lair */}
      <path d={`M-20 ${GROUND + 90} Q600 ${GROUND + 60} 1200 ${GROUND + 80} T${LAIR_X + 200} ${GROUND + 40} L${LAIR_X + 240} ${GROUND + 130} Q1200 ${GROUND + 200} -20 ${GROUND + 190} Z`} fill="#4A2450" opacity={0.7} />
      {[...Array(20)].map((_, i) => <ellipse key={i} cx={60 + i * 100} cy={GROUND + 120 + 20 * Math.sin(i)} rx={16} ry={6} fill="#2A0E30" opacity={0.7} />)}
      {/* near foreground */}
      {[[120, 1640, 1.3], [700, 1720, 1.6], [1300, 1660, 1.2], [1900, 1740, 1.5]].map(([rx, ry, s2], i) => (
        <g key={i} transform={`translate(${rx} ${ry}) scale(${s2})`}>
          <path d="M-120 60 Q-110 -60 -10 -70 Q100 -60 120 60 Z" fill="#4A1E50" {...sw(6)} />
          <path d="M-96 0 Q-80 -50 -10 -58" stroke="#8A4A8A" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M20 -40 l26 30 l-12 40" stroke="#2A0E30" strokeWidth={5} fill="none" />
        </g>
      ))}
      {battle ? <ForeWar f={f} /> : null}
      <Crystal x={420} s={1.4} col="#FF7AB8" />
      <g transform="translate(0 520)"><Crystal x={980} s={1.6} /></g>
      <g transform="translate(0 420)"><Crystal x={1620} s={1.2} col="#B07AFF" /></g>
      {[[1080, 1880, 'c', 300], [260, 1900, 'p', 240]].map(([px, py, c, h], i) => <g key={i} transform={`translate(0 ${Number(py) - GROUND})`}><Plant x={Number(px)} f={f} h={Number(h)} col={String(c)} i={i + 7} /></g>)}
      {/* a fallen saucer, half-buried */}
      <g transform={`translate(860 ${GROUND + 200}) rotate(18)`}>
        <Saucer x={0} y={0} s={0.7} f={0} />
        {[...Array(4)].map((_, k) => { const u = ((f + k * 15) % 60) / 60; return <circle key={k} cx={20 + u * 40} cy={-40 - u * 260} r={16 + u * 40} fill="url(#a7smoke)" opacity={0.7 * (1 - u)} />; })}
        {blinkOn(f, 5) ? <circle cx={60} cy={-10} r={20} fill="url(#a7gO)" /> : null}
      </g>
      {/* floating spores */}
      {[...Array(16)].map((_, i) => { const u = ((f * 0.8 + i * 23) % 120) / 120; return <circle key={i} cx={rnd(i, 41) * 2160 + Math.sin(f / 10 + i) * 20} cy={GROUND - u * 500} r={4} fill={i % 2 ? '#BFF6FF' : '#FFB0D0'} opacity={Math.sin(u * Math.PI) * 0.8} />; })}
      {/* the landed ship, smoking */}
      {showShip ? <g>
        <g transform={`translate(130 ${GROUND - 120}) rotate(-6)`}><Ship x={0} y={0} s={0.9} f={0} seed={99} /></g>
        {[...Array(6)].map((_, k) => { const u = ((f + k * 10) % 60) / 60; return <circle key={k} cx={-40 + u * 60} cy={GROUND - 120 - u * 300} r={20 + u * 50} fill="url(#a7smoke)" opacity={0.7 * (1 - u)} />; })}
        <path d={`M-20 ${GROUND - 4} Q130 ${GROUND - 30} 300 ${GROUND - 4}`} stroke="#2A0A24" strokeWidth={20} fill="none" opacity={0.6} />
      </g> : null}
      {/* the king's lair */}
      <g>
        {[-1, 1].map((d) => (
          <g key={d}>
            <path d={`M${LAIR_X + d * 330 - 60} ${GROUND} L${LAIR_X + d * 330 - 50} ${GROUND - 820} L${LAIR_X + d * 330 + 50} ${GROUND - 820} L${LAIR_X + d * 330 + 60} ${GROUND} Z`} fill="url(#a7lair)" {...sw(7)} />
            <path d={`M${LAIR_X + d * 330 - 70} ${GROUND - 820} L${LAIR_X + d * 330} ${GROUND - 980} L${LAIR_X + d * 330 + 70} ${GROUND - 820} Z`} fill="#5A2A8C" {...sw(7)} />
            <circle cx={LAIR_X + d * 330} cy={GROUND - 990} r={14} fill={EVIL} {...sw(4)} />
            {[0, 1, 2].map((k) => <rect key={k} x={LAIR_X + d * 330 - 14} y={GROUND - 760 + k * 150} width={28} height={50} rx={14} fill="#FFC86A" {...sw(3)} opacity={0.7 + 0.3 * Math.sin(f / 6 + k)} />)}
          </g>
        ))}
        <path d={`M${LAIR_X - 290} ${GROUND} L${LAIR_X - 270} ${GROUND - 540} L${LAIR_X - 150} ${GROUND - 700} L${LAIR_X + 150} ${GROUND - 700} L${LAIR_X + 270} ${GROUND - 540} L${LAIR_X + 290} ${GROUND} Z`} fill="url(#a7lair)" {...sw(8)} />
        {[...Array(6)].map((_, k) => <path key={k} d={`M${LAIR_X - 280 + k * 4} ${GROUND - 90 - k * 90} H${LAIR_X + 280 - k * 4}`} stroke="#3A1A4A" strokeWidth={4} opacity={0.7} />)}
        {[...Array(9)].map((_, k) => <path key={k} d={`M${LAIR_X - 170 + k * 42} ${GROUND - 700} l12 -50 l12 50`} fill="#C8B8E0" {...sw(4)} />)}
        <path d={`M${LAIR_X - 150} ${GROUND - 700} L${LAIR_X} ${GROUND - 840} L${LAIR_X + 150} ${GROUND - 700}`} fill="#5A2A8C" {...sw(8)} />
        {/* emblem: the king's three eyes */}
        <circle cx={LAIR_X} cy={GROUND - 760} r={40} fill="#3A1A5A" stroke={GOLD} strokeWidth={6} />
        {[[-16, -6], [0, -22], [16, -6]].map(([ex, ey], k) => <circle key={k} cx={LAIR_X + ex} cy={GROUND - 760 + ey + 10} r={8} fill={EVIL} />)}
        {/* banners */}
        {[-1, 1].map((d) => <g key={d}>
          <path d={`M${LAIR_X + d * 210 - 36} ${GROUND - 600} h72 v200 l-36 ${-26 + 6 * Math.sin(f / 6 + d)} l-36 26 Z`} fill="#7A1A3A" stroke={GOLD} strokeWidth={5} />
          {[[-12, -6], [0, -18], [12, -6]].map(([ex, ey], k) => <circle key={k} cx={LAIR_X + d * 210 + ex} cy={GROUND - 520 + ey} r={6} fill={GOLD} />)}
        </g>)}
        {/* door */}
        <rect x={LAIR_X - 160} y={GROUND - 430} width={320} height={430} rx={22} fill="#2A3450" {...sw(8)} />
        <rect x={LAIR_X - 140} y={GROUND - 410} width={136} height={410} rx={10} fill="#4E5A80" {...sw(5)} />
        <rect x={LAIR_X + 4} y={GROUND - 410} width={136} height={410} rx={10} fill="#4E5A80" {...sw(5)} />
        {[0, 1, 2, 3].map((k) => <g key={k}>
          <rect x={LAIR_X - 128} y={GROUND - 380 + k * 96} width={112} height={18} rx={6} fill="#3A4566" />
          <rect x={LAIR_X + 16} y={GROUND - 380 + k * 96} width={112} height={18} rx={6} fill="#3A4566" />
        </g>)}
        <path d={`M${LAIR_X - 4} ${GROUND - 410} V${GROUND}`} stroke={door > 0 ? LASER : '#FF4A4A'} strokeWidth={6} opacity={0.6 + 0.4 * Math.sin(f / 3)} />
        {[-1, 1].map((d) => <g key={d}><rect x={LAIR_X + d * 196 - 18} y={GROUND - 300} width={36} height={90} rx={8} fill="#3A4566" {...sw(4)} /><rect x={LAIR_X + d * 196 - 10} y={GROUND - 290} width={20} height={70} rx={5} fill={blinkOn(f, 8, d) ? '#FF4A4A' : '#5A2A2A'} /></g>)}
        {/* code screen */}
        <rect x={LAIR_X - 130} y={GROUND - 640} width={260} height={170} rx={16} fill="#3A4566" {...sw(6)} />
        <rect x={LAIR_X - 116} y={GROUND - 626} width={232} height={142} rx={10} fill="#0B1020" stroke="#9AA6C0" strokeWidth={5} />
        <rect x={LAIR_X - 108} y={GROUND - 618} width={216} height={126} rx={8} fill={LASER} opacity={door * (0.25 + 0.15 * Math.sin(f / 3))} />
        {door > 0 ? <text x={LAIR_X} y={GROUND - 536} fontFamily="Lilita One" fontSize={44} fill="#fff" textAnchor="middle" opacity={door}>CODE?</text> : null}
        {/* steps */}
        <rect x={LAIR_X - 210} y={GROUND - 10} width={420} height={24} rx={6} fill="#5A3A6A" {...sw(5)} />
        {[-1, 1].map((d) => <g key={d}><rect x={LAIR_X + d * 250 - 8} y={GROUND - 200} width={16} height={200} fill="#3E4866" {...sw(3)} /><circle cx={LAIR_X + d * 250} cy={GROUND - 210} r={22} fill="url(#a7gO)" /><circle cx={LAIR_X + d * 250} cy={GROUND - 210} r={10} fill="#FFE07A" {...sw(3)} /></g>)}
      </g>
    </g>
  </g>
);

// a fluffy cumulus: a dark underside, a cluster of shaded puffs with a bumpy top, and soft highlights. Origin at its base centre.
export const Cloud: React.FC<{x: number; y: number; s: number; seed?: number; o?: number}> = ({x, y, s, seed = 0, o = 1}) => {
  const n = 7;
  const puffs = [...Array(n)].map((_, i) => { const t = i / (n - 1), px = (t - 0.5) * 300 + (rnd(i, seed + 40) - 0.5) * 30;
    const r = 52 + 70 * Math.sin(Math.PI * t) + rnd(i, seed + 41) * 24; return [px, -r * 0.55 - 10 * Math.sin(Math.PI * t), r] as const; });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={6} rx={200} ry={46} fill="url(#a7puffD)" />
      {puffs.map(([px, py, r], i) => <circle key={`d${i}`} cx={px + 8} cy={py + 12} r={r} fill="url(#a7puffD)" />)}
      {puffs.map(([px, py, r], i) => <circle key={i} cx={px} cy={py} r={r} fill="url(#a7puff)" />)}
      {[...Array(4)].map((_, i) => { const t = (i + 0.5) / 4, px = (t - 0.5) * 220; return <circle key={`m${i}`} cx={px} cy={-40 - 60 * Math.sin(Math.PI * t)} r={46 + 20 * Math.sin(Math.PI * t)} fill="url(#a7puff)" />; })}
      <ellipse cx={0} cy={-6} rx={190} ry={26} fill="#B9AED6" opacity={0.55} />
      {puffs.filter((_, i) => i % 2 === 1).map(([px, py, r], i) => <ellipse key={`h${i}`} cx={px - r * 0.3} cy={py - r * 0.4} rx={r * 0.35} ry={r * 0.22} fill="#FFFFFF" opacity={0.9} />)}
    </g>
  );
};
