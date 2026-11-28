import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {ANTON, PLEX} from './fonts';
import {ANCHOR, CUT, IsoStyle, ScanFigure} from './TapFigure';



// ---------- house style
// Cutaway draft palette
const C = {
  bg: CUT.page, bg2: CUT.teal, grid: '#12474e', gold: CUT.amber, goldD: '#b87a0a', goldL: '#ffd27a', field: CUT.bone, cream: CUT.bone, red: '#ff5a4e', dim: CUT.mid,
};
const FONT = PLEX;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const lerp = (f: number, a: number, b: number, from: number, to: number, e = ease) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// ---------- background: drifting dot grid + vignette
const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${C.bg2} 0%, ${C.bg} 70%)`}}>
      <svg width={1080} height={1920}>
        <defs>
          <pattern id="dots" width={60} height={60} patternUnits="userSpaceOnUse" patternTransform={`translate(${-f * 0.6} ${-f * 0.9})`}>
            <circle cx={30} cy={30} r={2.2} fill={C.grid} />
          </pattern>
        </defs>
        <rect width={1080} height={1920} fill="url(#dots)" opacity={0.7} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- scene wrapper: zoom-through transition in and out
const Scene: React.FC<{dur: number; children: React.ReactNode; first?: boolean; last?: boolean}> = ({dur, children, first, last}) => {
  const f = useCurrentFrame();
  const inP = first ? 1 : lerp(f, 0, 9, 0, 1);
  const outP = last ? 0 : lerp(f, dur - 7, dur, 0, 1, Easing.in(Easing.cubic));
  const s = interpolate(inP, [0, 1], [0.86, 1]) * interpolate(outP, [0, 1], [1, 1.35]);
  const blur = (1 - inP) * 14 + outP * 16;
  return (
    <AbsoluteFill style={{transform: `scale(${s})`, opacity: inP * (1 - outP), filter: `blur(${blur}px)`}}>{children}</AbsoluteFill>
  );
};

// ---------- icons and labels
const Battery: React.FC<{p: number}> = ({p}) => (
  <g opacity={p} transform={`scale(${0.7 + 0.3 * p})`}>
    <rect x={-46} y={-80} width={92} height={160} rx={14} fill="none" stroke={C.cream} strokeWidth={8} />
    <rect x={-18} y={-98} width={36} height={18} rx={4} fill={C.cream} />
    <rect x={-30} y={30} width={60} height={34} rx={6} fill={C.red} opacity={0.85} />
    <line x1={-80} y1={100} x2={80} y2={-100} stroke={C.red} strokeWidth={14} strokeLinecap="round"
      strokeDasharray={260} strokeDashoffset={260 * (1 - lerp(p, 0.5, 1, 0, 1))} />
  </g>
);

// ---------- scenes
// camera: map figure units to the 1080x1920 frame, scale s around focus point f
type Cam = {s: number; fx: number; fy: number; cx?: number; cy?: number};
const camT = ({s, fx, fy, cx = 540, cy = 860}: Cam) => `translate(${cx} ${cy}) scale(${s}) translate(${-fx} ${-fy})`;
const camP = ({s, fx, fy, cx = 540, cy = 860}: Cam, [x, y]: [number, number]): [number, number] => [cx + (x - fx) * s, cy + (y - fy) * s];

// numbered part callout (Cutaway signature device)
const Callout: React.FC<{p: number; n: number; at: [number, number]; to: [number, number]; text: string}> = ({p, n, at, to, text}) => {
  const len = Math.hypot(to[0] - at[0], to[1] - at[1]);
  const right = to[0] >= at[0];
  return (
    <g opacity={Math.min(1, p * 3)}>
      <circle cx={at[0]} cy={at[1]} r={10 * p} fill={C.gold} />
      <line x1={at[0]} y1={at[1]} x2={to[0]} y2={to[1]} stroke={C.gold} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <g opacity={lerp(p, 0.55, 1, 0, 1)} transform={`translate(${to[0]} ${to[1]})`}>
        <circle r={34} fill={CUT.scan} stroke={C.gold} strokeWidth={4} />
        <text y={14} textAnchor="middle" fill={C.gold} fontFamily={ANTON} fontSize={40}>{n}</text>
        <text x={right ? 54 : -54} y={15} textAnchor={right ? 'start' : 'end'} fill={C.cream} fontFamily={FONT} fontWeight={600} fontSize={44}>{text}</text>
      </g>
    </g>
  );
};

const FigFrame: React.FC<{cam: Cam; children: React.ReactNode; over?: React.ReactNode}> = ({cam, children, over}) => (
  <AbsoluteFill className="iso cut">
    <IsoStyle />
    <svg width={1080} height={1920}>
      <g transform={camT(cam)}>{children}</g>
      {over}
    </svg>
  </AbsoluteFill>
);

const S1: React.FC = () => {
  const f = useCurrentFrame();
  const lift = lerp(f, 0, 24, 160, 0);
  const field = lerp(f, 26, 36, 0, 1);
  const chip = f >= 37 ? Math.min(1, spring({frame: f - 37, fps: 30, config: {damping: 8, stiffness: 200}})) * (0.8 + 0.2 * Math.sin(f / 3)) : 0;
  const ring = lerp(f, 37, 66, 0, 1, Easing.out(Easing.quad));
  const cam: Cam = {s: 1.55 + f * 0.0016 + (f > 36 ? spring({frame: f - 36, fps: 30, config: {damping: 9, stiffness: 180}}) * 0.06 : 0), fx: ANCHOR.field[0] + 40, fy: ANCHOR.field[1] + 40, cy: 940};
  const chipAt = camP(cam, ANCHOR.chip);
  return (
    <FigFrame cam={cam} over={
      <>
        <circle cx={chipAt[0]} cy={chipAt[1]} r={40 + ring * 380} fill="none" stroke={C.goldL} strokeWidth={10 * (1 - ring)} opacity={1 - ring} />
        <circle cx={chipAt[0]} cy={chipAt[1]} r={20 + ring * 240} fill="none" stroke={C.goldL} strokeWidth={6 * (1 - ring)} opacity={(1 - ring) * 0.8} />
        <g transform="translate(220 380)"><Battery p={lerp(f, 12, 30, 0, 1)} /></g>
        <text x={220} y={540} textAnchor="middle" fill={C.cream} fontFamily={FONT} fontSize={38} fontWeight={600} opacity={lerp(f, 20, 32, 0, 0.85)}>no battery</text>
      </>
    }>
      <ScanFigure lift={lift} field={field} phase={f / 40} chip={chip} coilGlow={field} />
    </FigFrame>
  );
};

const S2: React.FC = () => {
  const f = useCurrentFrame();
  const p = lerp(f, 6, 70, 0, 1, Easing.inOut(Easing.cubic));
  const R = 300, L = 2 * Math.PI * R;
  const tick = Math.round(p * 50);
  const check = lerp(f, 62, 76, 0, 1);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(540 860) scale(${1 + f * 0.0015})`}>
          <circle r={R} fill="none" stroke={C.grid} strokeWidth={34} />
          <circle r={R} fill="none" stroke={C.field} strokeWidth={34} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)}
            transform="rotate(-90)" style={{filter: `drop-shadow(0 0 14px ${C.field})`}} />
          {Array.from({length: 20}).map((_, i) => (
            <line key={i} x1={0} y1={-R + 40} x2={0} y2={-R + 62} stroke={C.dim} strokeWidth={5} transform={`rotate(${i * 18})`} />
          ))}
          <text y={40} textAnchor="middle" fill={C.cream} fontFamily={FONT} fontSize={150} fontWeight={800}
            style={{fontVariantNumeric: 'tabular-nums'}}>{`0.${String(tick).padStart(2, '0')}`}</text>
          <text y={120} textAnchor="middle" fill={C.dim} fontFamily={FONT} fontSize={44} fontWeight={600}>seconds</text>
          <g transform={`translate(0 ${R + 150}) scale(${spring({frame: f - 62, fps: 30, config: {damping: 10}})})`} opacity={check}>
            <circle r={70} fill={C.gold} />
            <path d="M -32 2 L -8 26 L 34 -22" fill="none" stroke={C.bg} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const S3: React.FC = () => {
  const f = useCurrentFrame();
  const ex = lerp(f, 4, 26, 0, 1);
  const w = 520, h = w * 0.78;
  const pads: [number, number, number, number][] = [
    [-w / 2, -h / 2, w * 0.32, h / 2], [-w * 0.18, -h / 2, w * 0.36, h * 0.34], [w * 0.18, -h / 2, w * 0.32, h / 2],
    [-w / 2, 0, w * 0.32, h / 2], [-w * 0.18, h * 0.16, w * 0.36, h * 0.34], [w * 0.18, 0, w * 0.32, h / 2],
  ];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs><radialGradient id="glow2"><stop offset="0" stopColor={C.goldL} stopOpacity={0.7} /><stop offset="1" stopColor={C.goldL} stopOpacity={0} /></radialGradient></defs>
        <g transform={`translate(540 860) scale(${1.05 + f * 0.004}) rotate(${-4 + f * 0.15})`}>
          <circle r={520} fill="url(#glow2)" opacity={0.6} />
          <rect x={-w * 0.2} y={-h * 0.2} width={w * 0.4} height={h * 0.4} rx={14} fill="#1a1a2a" opacity={ex} />
          {Array.from({length: 7}).map((_, i) => (
            <line key={i} x1={-w * 0.16} y1={-h * 0.15 + i * h * 0.05} x2={w * 0.16} y2={-h * 0.15 + i * h * 0.05} stroke={C.field} strokeWidth={3} opacity={ex * 0.7} />
          ))}
          {pads.map(([x, y, pw, ph], i) => {
            const cx = x + pw / 2, cy = y + ph / 2, d = Math.hypot(cx, cy) || 1;
            return <rect key={i} x={x + (cx / d) * 34 * ex} y={y + (cy / d) * 34 * ex} width={pw - 8} height={ph - 8} rx={18} fill={C.gold}
              stroke={C.goldD} strokeWidth={4} />;
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const S4: React.FC = () => {
  const f = useCurrentFrame();
  const cam: Cam = {s: 3.1 - f * 0.004, fx: ANCHOR.chip[0] + 40, fy: ANCHOR.chip[1] + 30, cy: 820};
  // scan band slides down over the card, then holds on it
  const y0 = lerp(f, 0, 30, ANCHOR.chip[1] - 160, ANCHOR.chip[1] - 55, Easing.inOut(Easing.cubic));
  const h = lerp(f, 0, 30, 20, 120, Easing.inOut(Easing.cubic));
  const coil = lerp(f, 10, 62, 0, 1, Easing.inOut(Easing.cubic));
  const chip = lerp(f, 56, 70, 0, 1);
  return (
    <FigFrame cam={cam} over={
      <>
        <Callout p={lerp(f, 40, 60, 0, 1)} n={1} at={camP(cam, ANCHOR.cardCoil)} to={[700, 420]} text="Antenna coil" />
        <Callout p={lerp(f, 58, 76, 0, 1)} n={2} at={camP(cam, ANCHOR.chip)} to={[300, 1250]} text="Chip" />
      </>
    }>
      <ScanFigure field={0.6} phase={f / 40} chip={chip} coilGlow={0.6} cardCoil={coil} band={[y0, y0 + h]} />
    </FigFrame>
  );
};

// ---------- captions: 1-3 words, pop in, arrive dim
const CAPS: [number, number, string][] = [
  [0, 23, 'A chip'], [23, 46, 'with no battery'], [46, 70, 'just woke up'], [70, 93, 'in your pocket'],
  [93, 115, 'It has'], [115, 137, 'half a second'], [137, 158, 'to prove'], [158, 180, "it's really you"],
  [180, 216, 'Meet the chip'],
  [216, 237, 'It lives'], [237, 258, 'inside your card'], [258, 279, 'wrapped in'], [279, 300, 'a coil of wire'],
];
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const c = CAPS.find(([a, b]) => f >= a && f < b);
  if (!c) return null;
  const local = f - c[0];
  const s = spring({frame: local, fps: 30, config: {damping: 12, stiffness: 220}});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 330}}>
      <div style={{fontFamily: ANTON, fontSize: 112, color: C.cream, textTransform: 'uppercase', letterSpacing: 1,
        textShadow: `0 6px 0 ${CUT.scan}, 0 0 18px rgba(0,0,0,0.6)`, transform: `scale(${0.85 + 0.15 * s})`,
        opacity: local < 3 ? 0.45 : 1, paddingInline: 40, textAlign: 'center'}}>{c[2]}</div>
    </AbsoluteFill>
  );
};

// ---------- sound: Lumina SFX cues placed on exact frames
const CUES: [number, string, number][] = [
  [2, 'soft-air-match-cut-01', 0.5],
  [24, 'paper-title-card-seat-01', 0.7],
  [30, 'capacitor-charge-up-01', 0.55],
  [37, 'hologram-scan-ping-01', 0.6],
  [88, 'soft-air-match-cut-02', 0.6],
  ...Array.from({length: 11}, (_, i) => [99 + i * 6, `radial-menu-detent-short-tick-0${(i % 3) + 1}`, 0.45] as [number, string, number]),
  [155, 'timer-complete-chime-01', 0.5],
  [176, 'soft-air-match-cut-03', 0.6],
  [186, 'small-door-latch-close-01', 0.5],
  [212, 'soft-air-match-cut-01', 0.6],
  [226, 'power-core-spool-up-01', 0.45],
  [256, 'paper-title-card-seat-02', 0.8],
  [274, 'paper-title-card-seat-03', 0.8],
];
const Sfx: React.FC = () => (
  <>{CUES.map(([f, id, v], i) => (
    <Sequence key={i} from={f} durationInFrames={60}><Audio src={staticFile(`sfx/audio/${id}.wav`)} volume={v} /></Sequence>
  ))}</>
);

export const Tap: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Sequence from={0} durationInFrames={93}><Scene dur={93} first><S1 /></Scene></Sequence>
    <Sequence from={93} durationInFrames={87}><Scene dur={87}><S2 /></Scene></Sequence>
    <Sequence from={180} durationInFrames={36}><Scene dur={36}><S3 /></Scene></Sequence>
    <Sequence from={216} durationInFrames={84}><Scene dur={84} last><S4 /></Scene></Sequence>
    <Captions />
    <Sfx />
  </AbsoluteFill>
);
