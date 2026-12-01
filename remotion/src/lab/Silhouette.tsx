// Style test (1 Dec 2026): silhouette / shadow-puppet animation for original sci-fi & fantasy shorts.
// Everything is ink silhouettes against a backlit sky; emotion comes from posture, light and voice, not faces.
// Scene: Wren lights the cliff lamps; a far "lamp" lights itself; it is the eye of a dragon rising from the mist.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Captions, lineCaps, Cue, Sfx} from '../Parts';

export const SIL_FRAMES = 450;
const INK = '#020B0D';
const AMBER = '#FFB020';
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const lerp = (f: number, a: number, b: number, x: number, y: number) => x + (y - x) * ease((f - a) / (b - a));
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// timeline
const N1 = 12, N2 = 160, W1 = 296;
const LIGHT_LAMP = 98, EYE_ON = 182, RISE = 318, WINGS = 372;

const Glow: React.FC<{x: number; y: number; r: number; color: string; o?: number}> = ({x, y, r, color, o = 1}) => (
  <circle cx={x} cy={y} r={r} fill={`url(#glow-${color.slice(1)})`} opacity={o} />
);

// ---------- Wren: hooded cloak, swinging legs, lantern on a raised arm
const Wren: React.FC<{f: number}> = ({f}) => {
  const walking = f < 240 && !(f > 84 && f < 112);
  const x = f < 84 ? lerp(f, 0, 84, 150, 285) : f < 112 ? 285 : lerp(f, 112, 240, 285, 455);
  const phase = f / 4.2;
  const leg = walking ? 0.42 * Math.sin(phase) : 0;
  const bob = walking ? 4 * Math.abs(Math.sin(phase)) : 0;
  // arm: down while walking; up to the lamp (84-112); forward and high on "Hello?"
  const reach = f > 84 && f < 112 ? ease((f - 84) / 8) * (1 - ease((f - 104) / 8)) : 0;
  const hello = ease((f - (W1 - 14)) / 14);
  const armA = -0.35 - 1.6 * reach - 1.05 * hello + 0.06 * Math.sin(f / 9);
  const sway = 0.08 * Math.sin(f / 14) + (walking ? 0.05 * Math.sin(phase) : 0);
  const recoil = f > RISE ? -6 * ease((f - RISE) / 20) : 0;
  return (
    <g transform={`translate(${x + recoil} ${1332 - bob})`}>
      {/* legs */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 7} -60) rotate(${(s * leg * 180) / Math.PI})`}>
          <rect x={-6} y={0} width={12} height={62} rx={5} fill={INK} />
          <rect x={-6} y={52} width={22} height={10} rx={4} fill={INK} />
        </g>
      ))}
      {/* cloak, swaying hem */}
      <path d={`M -10 -205 C -42 -170 -58 -110 -${62 + 10 * Math.sin(f / 7)} -52 L ${54 + 8 * Math.sin(f / 6 + 1)} -56 C 50 -110 34 -170 12 -205 Z`} fill={INK} />
      {/* hood with a pointed tip */}
      <path d={`M -30 -190 C -34 -238 -4 -262 22 -250 C 46 -246 ${62 + 6 * Math.sin(f / 11)} -${262 + 6 * Math.sin(f / 9)} ${74 + 8 * Math.sin(f / 11)} -${268 + 4 * Math.sin(f / 8)} C 52 -238 40 -200 22 -186 Z`} fill={INK} />
      {/* arm + lantern */}
      <g transform={`translate(14 -170) rotate(${((armA + sway) * 180) / Math.PI})`}>
        <rect x={-6} y={-6} width={92} height={13} rx={6} fill={INK} />
        <g transform={`translate(88 0) rotate(${(-(armA + sway) * 180) / Math.PI + 4 * Math.sin(f / 6)})`}>
          <line x1={0} y1={0} x2={0} y2={22} stroke={INK} strokeWidth={4} />
          <Glow x={0} y={42} r={150} color={AMBER} o={0.55} />
          <rect x={-12} y={22} width={24} height={34} rx={5} fill={AMBER} stroke={INK} strokeWidth={5} />
          <rect x={-15} y={18} width={30} height={7} rx={3} fill={INK} />
        </g>
      </g>
    </g>
  );
};

// ---------- the dragon: head + neck rising from the chasm, horned, eye = the far lamp
const DragonHead: React.FC<{f: number}> = ({f}) => {
  const rise = ease((f - RISE) / 56);
  const hx = 790 - 20 * rise, hy = 1395 - 470 * rise;
  const s = 1 + 0.35 * rise;
  const breathe = 6 * Math.sin(f / 13) * rise;
  const eyeOn = ease((f - EYE_ON) / 10);
  const slit = f > 420 ? 1 - 0.7 * ease((f - 420) / 6) : 1;
  return (
    <g transform={`translate(${hx} ${hy + breathe}) scale(${s})`}>
      {/* horns */}
      <path d="M 70 -110 C 130 -230 220 -280 300 -270 C 230 -235 170 -180 120 -95 Z" fill={INK} />
      <path d="M 120 -70 C 190 -150 260 -170 320 -150 C 260 -130 200 -95 150 -40 Z" fill={INK} />
      {/* head + neck (the neck runs down into the mist) */}
      <path d="M 150 -40 C 130 -115 50 -145 -20 -100 C -70 -78 -160 -66 -270 -46 C -312 -40 -322 -4 -292 14 C -210 34 -130 48 -50 72 C 20 96 110 114 175 165 L 270 1000 L 470 1000 C 440 560 350 160 150 -40 Z" fill={INK} />
      {/* spines down the back of the neck */}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const t = k / 6, x = 160 + 260 * t + 40 * t * t, y = -30 + 520 * t;
        return <path key={k} d={`M ${x} ${y} L ${x + 60} ${y + 10} L ${x + 8} ${y + 50} Z`} fill={INK} />;
      })}
      {/* nostril wisp */}
      {rise > 0.6 ? <path d={`M -300 0 C -340 -20 -360 -60 -${380 + 20 * Math.sin(f / 5)} -90`} stroke="#CFE7E2" strokeWidth={6} fill="none" opacity={0.25 * rise} strokeLinecap="round" /> : null}
      {/* the eye */}
      <g opacity={eyeOn}>
        <Glow x={-40} y={-55} r={170 / s} color={AMBER} o={0.9} />
        <ellipse cx={-40} cy={-55} rx={24} ry={15} fill={AMBER} />
        <ellipse cx={-40} cy={-55} rx={5 * slit} ry={14} fill={INK} />
      </g>
    </g>
  );
};
const Wings: React.FC<{f: number}> = ({f}) => {
  const open = ease((f - WINGS) / 34);
  if (open <= 0) return null;
  const wing = (side: 1 | -1) => {
    const a = (side * (-25 + 95 * (1 - open)) * Math.PI) / 180;
    return (
      <g transform={`translate(${900 + side * 90} 1150) rotate(${(a * 180) / Math.PI}) scale(${side * 0.75} 0.75)`}>
        <path d="M 0 0 C 60 -260 220 -520 520 -620 C 470 -500 470 -420 520 -330 C 430 -350 380 -300 380 -230 C 300 -270 240 -230 230 -160 C 160 -190 90 -140 0 0 Z" fill={INK} />
        {[[520, -620], [520, -330], [380, -230], [230, -160]].map(([x, y], k) => <line key={k} x1={0} y1={0} x2={x} y2={y} stroke="#0B2A2E" strokeWidth={5} opacity={0.6} />)}
      </g>
    );
  };
  return <g opacity={Math.min(1, open * 2)}>{wing(1)}</g>;
};

const Mist: React.FC<{f: number; y: number; o: number; speed: number; seed: number}> = ({f, y, o, speed, seed}) => (
  <g opacity={o}>
    {[...Array(9)].map((_, i) => {
      const x = ((i * 260 + f * speed + seed * 97) % 1600) - 260;
      return <ellipse key={i} cx={x} cy={y + 40 * Math.sin(i + seed)} rx={260 + 60 * rnd(i, seed)} ry={70 + 30 * rnd(i, seed + 1)} fill="#CFE7E2" />;
    })}
  </g>
);

export const Silhouette: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, SIL_FRAMES], [1, 1.1], {easing: Easing.inOut(Easing.cubic)});
  const pan = interpolate(f, [RISE - 20, SIL_FRAMES], [0, -70], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const shake = f > RISE && f < RISE + 40 ? 4 * Math.sin(f * 2.1) * (1 - (f - RISE) / 40) : 0;
  const lampOn = ease((f - LIGHT_LAMP) / 6);
  const Z = 1.5; // stage zoom: the action band fills the tall frame
  const cam = (depth: number) => `translate(${540 + pan * depth + shake * depth} 1060) scale(${Z * (1 + (push - 1) * depth)}) translate(-${520 - 30 * depth} -1180)`;
  const CAPS = [
    ...lineCaps(N1 - 2, N2 - 4, ['Every night,', 'Wren lit the lamps', 'along the cliff road.']),
    ...lineCaps(N2 - 2, W1 - 8, ['Tonight, something', 'lit one *back.*']),
    ...lineCaps(W1 - 2, W1 + 40, ['"*Hello?*"']),
  ];
  const CUES: Cue[] = [
    [0, 'lib/jet-interior-takeoff-rumble-01', 0.15],
    [LIGHT_LAMP, 'lib/healing-spell-bloom-01', 0.5],
    [EYE_ON, 'lib/healing-spell-bloom-02', 0.5, 0.6],
    [RISE, 'lib/distant-blast-roll-01', 0.7, 0.6], [RISE + 4, 'lib/jet-interior-takeoff-rumble-01', 0.45, 0.7],
    [WINGS, 'el/whoosh_c', 0.7, 0.6],
    [420, 'lib/armor-break-dry-crack-and-scrape-02', 0.3, 0.6],
  ];
  return (
    <AbsoluteFill style={{background: '#021012'}}>
      <svg width={1080} height={1920}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#020B0D" />
            <stop offset="0.35" stopColor="#072A2F" />
            <stop offset="0.62" stopColor="#155A62" />
            <stop offset="0.74" stopColor="#4F8A86" />
            <stop offset="0.82" stopColor="#0B3A40" />
          </linearGradient>
          {[AMBER, '#E8F3EE'].map((c) => (
            <radialGradient key={c} id={`glow-${c.slice(1)}`}>
              <stop offset="0" stopColor={c} stopOpacity={0.9} />
              <stop offset="0.25" stopColor={c} stopOpacity={0.35} />
              <stop offset="1" stopColor={c} stopOpacity={0} />
            </radialGradient>
          ))}
        </defs>
        <rect width={1080} height={1920} fill="url(#sky)" />
        {[...Array(120)].map((_, i) => (
          <circle key={i} cx={rnd(i, 1) * 1080} cy={rnd(i, 2) * 1000} r={1 + 2 * rnd(i, 3) ** 3} fill="#E8F3EE" opacity={(0.3 + 0.7 * rnd(i, 4)) * (0.7 + 0.3 * Math.sin(f / 9 + i))} />
        ))}
        {/* the moon, huge and low: the backlight for every silhouette */}
        <g transform={cam(0.15)}>
          <Glow x={560} y={1060} r={720} color="#E8F3EE" o={0.35} />
          <circle cx={560} cy={1060} r={360} fill="#E3EEE8" />
          <circle cx={470} cy={980} r={40} fill="#D4E2DC" /><circle cx={640} cy={1120} r={60} fill="#D4E2DC" /><circle cx={600} cy={940} r={22} fill="#D4E2DC" />
        </g>
        {/* far mountains, hazy */}
        <g transform={cam(0.3)}>
          <path d="M 0 1330 L 120 1220 L 230 1290 L 380 1150 L 520 1300 L 700 1180 L 860 1290 L 1000 1200 L 1080 1260 L 1080 1500 L 0 1500 Z" fill="#0F4A52" opacity={0.85} />
        </g>
        <g transform={cam(0.45)}><Mist f={f} y={1380} o={0.16} speed={0.35} seed={3} /></g>
        {/* the dragon rises out of the chasm */}
        <g transform={cam(0.7)}>
          <Wings f={f} />
          <DragonHead f={f} />
        </g>
        <g transform={cam(0.8)}>
          {/* dense mist bank in the chasm: hides the head (all but the eye) until it rises */}
          <rect x={640} y={1336 + 120 * ease((f - RISE) / 40)} width={600} height={400} fill="#2C6168" opacity={0.96 - 0.5 * ease((f - RISE) / 40)} />
          <Mist f={f} y={1350} o={0.5 - 0.3 * ease((f - RISE) / 40)} speed={0.6} seed={7} />
        </g>
        {/* the near cliff and road, lamp posts */}
        {f >= EYE_ON - 2 && f < RISE + 30 ? (() => {
          const rise = ease((f - RISE) / 56);
          const hx = 790 - 20 * rise, hy = 1395 - 470 * rise, sc = 1 + 0.35 * rise;
          const on = ease((f - EYE_ON) / 10) * (1 - ease((f - RISE - 10) / 20));
          const ex = hx - 40 * sc, ey = hy - 55 * sc;
          return (
            <g transform={cam(0.7)} opacity={on}>
              <Glow x={ex} y={ey} r={90} color={AMBER} o={0.95} />
              <ellipse cx={ex} cy={ey} rx={14} ry={9} fill={AMBER} />
            </g>
          );
        })() : null}
        <g transform={cam(1)}>
          <path d="M 0 1330 C 160 1322 380 1338 600 1330 C 640 1330 660 1360 668 1420 C 690 1560 640 1700 700 1920 L 0 1920 Z" fill={INK} />
          {/* lamp post Wren lights */}
          <rect x={326} y={1130} width={10} height={202} fill={INK} />
          <rect x={312} y={1108} width={38} height={30} rx={4} fill={lampOn > 0 ? AMBER : '#0B2A2E'} stroke={INK} strokeWidth={6} />
          <path d="M 306 1110 L 331 1088 L 356 1110 Z" fill={INK} />
          {lampOn > 0 ? <Glow x={331} y={1124} r={220} color={AMBER} o={0.6 * lampOn} /> : null}
          {/* the next post at the cliff edge, unlit */}
          <rect x={576} y={1160} width={9} height={172} fill={INK} />
          <rect x={564} y={1140} width={33} height={26} rx={4} fill="#0B2A2E" stroke={INK} strokeWidth={6} />
          <path d="M 558 1142 L 580 1122 L 603 1142 Z" fill={INK} />
          <Wren f={f} />
          {/* grass tufts along the edge */}
          {[...Array(26)].map((_, i) => {
            const x = i * 25 + 5 * rnd(i, 9), h = 14 + 22 * rnd(i, 8);
            return x < 640 ? <path key={i} d={`M ${x} 1334 L ${x + 4 + 6 * Math.sin(f / 10 + i)} ${1334 - h} L ${x + 8} 1334 Z`} fill={INK} /> : null;
          })}
        </g>
        <rect width={1080} height={1920} fill="url(#vig)" opacity={0} />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <Captions caps={CAPS} />
      <Sequence from={N1}><Audio src={staticFile('lab/n1.mp3')} /></Sequence>
      <Sequence from={N2}><Audio src={staticFile('lab/n2.mp3')} /></Sequence>
      <Sequence from={W1}><Audio src={staticFile('lab/w1.mp3')} /></Sequence>
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
