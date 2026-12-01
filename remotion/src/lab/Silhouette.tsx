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

// ---------- Wren: an articulated figure (profile face under the hood, jointed arms and legs, boots, cloak in the
// wind), drawn twice: a thin moonlit rim copy offset toward the moon, then the ink figure on top.
const deg = (r: number) => (r * 180) / Math.PI;
const Leg: React.FC<{hip: number; knee: number; fill: string}> = ({hip, knee, fill}) => (
  <g transform={`rotate(${deg(hip)})`}>
    {/* thigh */}
    <path d="M -11 -4 C -12 20 -9 46 -7 66 L 7 66 C 9 46 12 20 11 -4 Z" fill={fill} />
    <g transform={`translate(0 64) rotate(${deg(knee)})`}>
      {/* shin with a calf curve */}
      <path d="M -7 0 C -10 16 -8 34 -6 54 L 6 54 C 6 36 9 18 7 0 Z" fill={fill} />
      {/* boot: heel, sole, toe */}
      <path d="M -8 48 L -8 60 L 24 62 C 28 62 29 57 24 54 L 8 50 L 6 46 Z" fill={fill} />
    </g>
  </g>
);
const Arm: React.FC<{sh: number; el: number; fill: string; children?: React.ReactNode}> = ({sh, el, fill, children}) => (
  <g transform={`rotate(${deg(sh)})`}>
    <path d="M -7 -2 C -8 16 -6 34 -5 48 L 6 48 C 7 34 8 16 7 -2 Z" fill={fill} />
    <g transform={`translate(0 46) rotate(${deg(el)})`}>
      <path d="M -5 0 C -6 14 -5 28 -4 40 L 5 40 C 5 28 6 14 5 0 Z" fill={fill} />
      {/* hand: palm + thumb + curled fingers */}
      <g transform="translate(0 40)">
        <path d="M -5 0 C -7 6 -6 13 -2 16 C 2 18 6 15 7 10 L 6 2 Z" fill={fill} />
        <path d="M 4 2 C 9 4 10 8 8 11 L 5 8 Z" fill={fill} />
        {children}
      </g>
    </g>
  </g>
);
const WrenFigure: React.FC<{f: number; fill: string; pose: {phase: number; walking: boolean; reach: number; hello: number}}> = ({f, fill, pose}) => {
  const {phase, walking, reach, hello} = pose;
  const amp = walking ? 1 : 0;
  // legs: hip swing with a knee that bends on the forward pass
  const hipA = 0.38 * Math.sin(phase) * amp, hipB = -hipA;
  const kneeA = (0.15 + 0.55 * Math.max(0, Math.sin(phase + 1.3))) * amp + 0.05;
  const kneeB = (0.15 + 0.55 * Math.max(0, Math.sin(phase + 1.3 + Math.PI))) * amp + 0.05;
  // back arm swings opposite the front leg; front arm carries the lantern (raised to the lamp, then forward on "Hello?")
  const backSh = 0.3 * Math.sin(phase) * amp + 0.1;
  const frontSh = -0.55 - 1.5 * reach - 1.1 * hello - 0.12 * Math.sin(phase) * amp;
  const frontEl = -0.5 + 0.35 * reach + 0.35 * hello;
  const wind = Math.sin(f / 7), wind2 = Math.sin(f / 5 + 1);
  return (
    <g>
      {/* far leg + back arm (behind the cloak) */}
      <g transform="translate(-2 -130)"><Leg hip={hipB} knee={kneeB} fill={fill} /></g>
      <g transform="translate(-6 -214)"><Arm sh={backSh} el={-0.25} fill={fill} /></g>
      {/* near leg */}
      <g transform="translate(3 -130)"><Leg hip={hipA} knee={kneeA} fill={fill} /></g>
      {/* cloak: shoulders to knee, folds, hem and tail blown back by the wind */}
      <path d={`M -14 -218 C -26 -200 -30 -170 -34 -140 C -38 -118 -${50 + 8 * wind} -98 -${66 + 14 * wind} -${84 + 6 * wind2}
        L -${48 + 6 * wind} -92 L -${40 + 4 * wind2} -82 L -26 -90 L -16 -80 L -6 -92 L 6 -84 L 16 -96
        C 20 -128 20 -170 18 -200 C 16 -212 8 -220 0 -222 Z`} fill={fill} />
      {/* neck */}
      <path d="M -6 -226 L 6 -226 L 7 -212 L -7 -212 Z" fill={fill} />
      {/* head in profile: forehead, brow, nose, lips, chin, jaw */}
      <path d="M -14 -250 C -14 -264 -4 -270 6 -268 C 13 -266 16 -260 16 -254 L 18 -250 L 22 -244 L 18 -242 L 19 -238 L 17 -236 L 18 -233 C 16 -229 12 -228 8 -229 L 4 -226 C -4 -224 -12 -230 -14 -240 Z" fill={fill} />
      {/* hood: a soft cowl framing the face, falling to the shoulders, its loose fabric lifting in the wind */}
      <path d={`M 12 -264 C 8 -276 -6 -282 -18 -276 C -28 -270 -32 -258 -${34 + 4 * wind} -${246 + 2 * wind2}
        C -${40 + 6 * wind} -${238 + 3 * wind2} -${44 + 8 * wind} -${228 + 4 * wind} -${40 + 6 * wind2} -216
        C -32 -212 -22 -210 -12 -212 L -4 -216 C -10 -228 -12 -248 -4 -262 C 2 -266 8 -266 12 -264 Z`} fill={fill} />
      {/* loose strands of hair in the wind */}
      {[0, 1, 2].map((k) => (
        <path key={k} d={`M 8 -${258 - k * 4} C ${18 + 4 * k} -${262 - k * 3 + 4 * wind2} ${26 + 6 * k} -${256 - k * 5 + 6 * wind} ${32 + 8 * k} -${258 - k * 6 + 8 * wind2}`} stroke={fill} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      ))}
      {/* front arm + lantern */}
      <g transform="translate(6 -214)">
        <Arm sh={frontSh} el={frontEl} fill={fill}>
          <g transform={`rotate(${-deg(frontSh + frontEl) + 5 * Math.sin(f / 6)})`}>
            <line x1={2} y1={12} x2={2} y2={30} stroke={fill} strokeWidth={3} />
            {fill === INK ? <Glow x={2} y={50} r={150} color={AMBER} o={0.55} /> : null}
            <rect x={-10} y={30} width={24} height={34} rx={5} fill={fill === INK ? AMBER : fill} stroke={fill} strokeWidth={4} />
            {fill === INK ? <>{[0, 1].map((k) => <line key={k} x1={-4 + k * 12} y1={32} x2={-4 + k * 12} y2={62} stroke={INK} strokeWidth={3} />)}</> : null}
            <path d="M -13 30 L 2 20 L 17 30 Z" fill={fill} />
            <rect x={-12} y={62} width={28} height={6} rx={2} fill={fill} />
          </g>
        </Arm>
      </g>
    </g>
  );
};
const Wren: React.FC<{f: number}> = ({f}) => {
  const walking = f < 240 && !(f > 84 && f < 112);
  const x = f < 84 ? lerp(f, 0, 84, 150, 285) : f < 112 ? 285 : lerp(f, 112, 240, 285, 455);
  const phase = f / 4.6;
  const bob = walking ? 3 * Math.abs(Math.cos(phase)) : 0;
  const reach = f > 84 && f < 112 ? ease((f - 84) / 8) * (1 - ease((f - 104) / 8)) : 0;
  const hello = ease((f - (W1 - 14)) / 14);
  const recoil = f > RISE ? -6 * ease((f - RISE) / 20) : 0;
  const pose = {phase, walking, reach, hello};
  return (
    <g transform={`translate(${x + recoil} ${1334 - bob}) scale(1.4)`}>
      {/* moonlit rim: a pale copy nudged toward the moon, under the ink figure */}
      <g transform="translate(2.2 -1.6)" opacity={0.85}><WrenFigure f={f} fill="#CFE7E2" pose={pose} /></g>
      <WrenFigure f={f} fill={INK} pose={pose} />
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
