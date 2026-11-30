// Block 0, the hook: "She makes coffee for one. So does he."
// 9:16 split screen. Ruth's kitchen on top, Walter's below; each pours a single cup.
// Captions sit beside the divider, inside the Reels text-safe band (about y 270-1250).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EVE, MONT} from './theme';
import {Ruth} from './Ruth';
import {Walter} from './Walter';
import {Mug} from './rig';
import {VO_LINES} from './vo';

// cut to block 1 as line 1 ("She loves her garden...") starts
export const SO_DOES_HE = Math.round(VO_LINES[0].words[5]);

export const OPENING_FRAMES = Math.round(VO_LINES[1].t0) - 2;

const W = 1080;
const PANEL_H = 952;
const DIV = 16;
const COFFEE = '#4A2C1A';
const K = 1.3;     // character scale in this shot
const MUG_K = 2.3; // mug scale
const POT_K = 1.3; // carafe scale

export const ease = Easing.bezier(0.45, 0, 0.25, 1);
export const lerp = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

// ---------- props ----------

// Glass carafe. Origin = the hand's grip on the handle; body extends to +x; spout top right.
const SPOUT: [number, number] = [94, -50];
const Carafe: React.FC<{uid: string; tilt: number; level: number}> = ({uid, tilt, level}) => {
  const body = 'M 18 -46 L 84 -46 L 97 -53 L 90 -38 Q 97 0 92 40 Q 90 62 70 63 L 30 63 Q 12 62 12 40 Q 8 0 18 -46 Z';
  return (
    <g transform={`rotate(${tilt})`}>
      <clipPath id={`${uid}-glass`}><path d={body} /></clipPath>
      <path d={body} fill="#E3EEF0" opacity={0.75} />
      {/* coffee stays level while the carafe tilts */}
      <g clipPath={`url(#${uid}-glass)`}>
        <g transform={`rotate(${-tilt} 52 10)`}>
          <rect x={-40} y={level} width={190} height={160} fill={COFFEE} />
          <rect x={-40} y={level} width={190} height={4} fill="#6B4630" />
        </g>
      </g>
      <path d={body} fill="none" stroke="#9DB5BC" strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M 24 -30 Q 18 10 24 44" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      {/* lid band and handle */}
      <rect x={14} y={-58} width={74} height={13} rx={4} fill="#2B2B2B" />
      <rect x={44} y={-64} width={14} height={7} rx={3} fill="#2B2B2B" />
      <path d="M 16 -38 Q -12 -36 -10 0 Q -8 34 16 38" fill="none" stroke="#2B2B2B" strokeWidth={11} strokeLinecap="round" />
    </g>
  );
};

// Coffee stream from spout to mug. `a`..`b` is the visible part of the stream (0 = spout, 1 = mug).
const Stream: React.FC<{from: [number, number]; to: [number, number]; a: number; b: number; dir: number}> = ({from, to, a, b, dir}) => {
  if (b - a <= 0.001) return null;
  const d = `M ${from[0]} ${from[1]} Q ${from[0] + dir * 14} ${(from[1] + to[1]) / 2} ${to[0]} ${to[1]}`;
  return <path d={d} pathLength={1} fill="none" stroke={COFFEE} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${b - a} 2`} strokeDashoffset={-a} />;
};

export const Clock: React.FC<{x: number; y: number; r: number; sec: number}> = ({x, y, r, sec}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r + 6} fill={EVE.olive} />
    <circle r={r} fill="#FFFDF5" />
    {Array.from({length: 12}).map((_, i) => (
      <line key={i} x1={0} y1={-r + 6} x2={0} y2={-r + (i % 3 === 0 ? 16 : 11)} stroke={EVE.ink} strokeWidth={i % 3 === 0 ? 4 : 2} transform={`rotate(${i * 30})`} strokeLinecap="round" />
    ))}
    {/* 7:30 in the morning in both kitchens */}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke={EVE.ink} strokeWidth={6} strokeLinecap="round" transform="rotate(225)" />
    <line x1={0} y1={0} x2={0} y2={-r * 0.75} stroke={EVE.ink} strokeWidth={4} strokeLinecap="round" transform="rotate(180)" />
    <line x1={0} y1={8} x2={0} y2={-r * 0.8} stroke="#C0504D" strokeWidth={2} strokeLinecap="round" transform={`rotate(${sec * 6})`} />
    <circle r={5} fill={EVE.ink} />
  </g>
);

export const Window: React.FC<{x: number; y: number; w: number; h: number; uid: string; curtain: string; curtainSh: string}> = ({x, y, w, h, uid, curtain, curtainSh}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF6DC" />
        <stop offset="1" stopColor="#FBE3B4" />
      </linearGradient>
      <clipPath id={`${uid}-pane`}><rect x={x} y={y} width={w} height={h} /></clipPath>
    </defs>
    <rect x={x - 14} y={y - 14} width={w + 28} height={h + 28} rx={6} fill="#FFFDF5" />
    <rect x={x} y={y} width={w} height={h} fill={`url(#${uid}-sky)`} />
    <g clipPath={`url(#${uid}-pane)`}>
      <circle cx={x + w * 0.72} cy={y + h * 0.3} r={46} fill="#FFF0B8" opacity={0.9} />
      <path d={`M ${x - 10} ${y + h * 0.78} Q ${x + w * 0.3} ${y + h * 0.6} ${x + w * 0.6} ${y + h * 0.72} Q ${x + w * 0.85} ${y + h * 0.62} ${x + w + 10} ${y + h * 0.7} L ${x + w + 10} ${y + h + 10} L ${x - 10} ${y + h + 10} Z`} fill="#B9C79A" />
      <path d={`M ${x - 10} ${y + h * 0.88} Q ${x + w * 0.5} ${y + h * 0.76} ${x + w + 10} ${y + h * 0.86} L ${x + w + 10} ${y + h + 10} L ${x - 10} ${y + h + 10} Z`} fill="#9DB07A" />
      <circle cx={x + w * 0.22} cy={y + h * 0.62} r={38} fill="#8FA46A" />
      <rect x={x + w * 0.22 - 4} y={y + h * 0.66} width={8} height={40} fill="#7A5B3E" />
    </g>
    <rect x={x + w / 2 - 6} y={y} width={12} height={h} fill="#FFFDF5" />
    <rect x={x} y={y + h / 2 - 6} width={w} height={12} fill="#FFFDF5" />
    {/* curtains */}
    {[0, 1].map((side) => {
      const cx = side === 0 ? x - 30 : x + w + 30;
      const d = side === 0 ? 1 : -1;
      return (
        <g key={side}>
          <path d={`M ${cx - 28 * d} ${y - 30} L ${cx + 62 * d} ${y - 30} Q ${cx + 40 * d} ${y + h * 0.5} ${cx + 52 * d} ${y + h + 40} L ${cx - 28 * d} ${y + h + 40} Z`} fill={curtain} />
          <path d={`M ${cx + 8 * d} ${y - 30} Q ${cx + 2 * d} ${y + h * 0.5} ${cx + 14 * d} ${y + h + 40} M ${cx + 34 * d} ${y - 30} Q ${cx + 22 * d} ${y + h * 0.5} ${cx + 34 * d} ${y + h + 40}`} fill="none" stroke={curtainSh} strokeWidth={5} />
        </g>
      );
    })}
    <rect x={x - 60} y={y - 40} width={w + 120} height={10} rx={5} fill="#8C6B4A" />
    {/* sill */}
    <rect x={x - 24} y={y + h + 10} width={w + 48} height={18} rx={4} fill="#FFFDF5" />
    <rect x={x - 24} y={y + h + 24} width={w + 48} height={6} fill="#000" opacity={0.08} />
  </g>
);

export const Pot: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {children}
    <path d="M -34 0 L 34 0 L 28 50 L -28 50 Z" fill="#C8734A" />
    <rect x={-38} y={-6} width={76} height={14} rx={3} fill="#B5633D" />
    <path d="M 14 8 L 30 8 L 25 50 L 10 50 Z" fill="#000" opacity={0.1} />
  </g>
);

export const Geranium: React.FC = () => (
  <g>
    <path d="M 0 0 Q -4 -40 -20 -60 M 0 0 Q 4 -50 18 -70 M 0 0 Q 0 -30 2 -44" stroke="#6E8B4A" strokeWidth={4} fill="none" />
    {[[-30, -40], [28, -52], [-6, -30], [10, -28], [-18, -18]].map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx={18} ry={13} fill={i % 2 ? '#7E9B55' : '#6E8B4A'} />
    ))}
    {[[-20, -66], [18, -76], [2, -52]].map(([x, y], i) => (
      <g key={i}>
        {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 7} cy={y + Math.sin((a * Math.PI) / 180) * 7} r={6.5} fill="#D9534F" />)}
        <circle cx={x} cy={y} r={3} fill="#F2C14E" />
      </g>
    ))}
  </g>
);

export const Herb: React.FC = () => (
  <g>
    {[-22, -12, -2, 8, 18].map((x, i) => (
      <g key={i}>
        <path d={`M ${x * 0.3} 0 Q ${x} -30 ${x * 1.3} ${-50 - (i % 2) * 10}`} stroke="#5E7D45" strokeWidth={3} fill="none" />
        {[0.4, 0.7, 1].map((t) => (
          <ellipse key={t} cx={x * (0.3 + t)} cy={-(50 + (i % 2) * 10) * t} rx={6} ry={3.5} fill="#7FA05C" transform={`rotate(${x > 0 ? -30 : 30} ${x * (0.3 + t)} ${-(50 + (i % 2) * 10) * t})`} />
        ))}
      </g>
    ))}
  </g>
);

export const Tomato: React.FC = () => (
  <g>
    <line x1={0} y1={0} x2={0} y2={-150} stroke="#A07A50" strokeWidth={4} />
    <path d="M 0 0 Q -10 -60 -4 -140 M 0 -40 Q 22 -60 30 -90 M 0 -80 Q -26 -96 -34 -120" stroke="#5E7D45" strokeWidth={4} fill="none" />
    {[[-24, -100], [26, -80], [-16, -60], [20, -128], [-30, -132], [12, -40]].map(([x, y], i) => (
      <path key={i} d={`M ${x} ${y} q 12 -8 20 0 q -8 12 -20 0 Z`} fill="#6E8B4A" transform={`rotate(${i * 50} ${x} ${y})`} />
    ))}
    {[[-14, -84, 11], [18, -64, 13], [-6, -116, 9], [26, -104, 10]].map(([x, y, r], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={r} fill={i === 2 ? '#E8963F' : '#D9443A'} />
        <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#FFFFFF" opacity={0.45} />
        <path d={`M ${x - 5} ${y - r + 1} l 5 3 l 5 -3`} stroke="#4E6B35" strokeWidth={2.5} fill="none" />
      </g>
    ))}
  </g>
);

const Tiles: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={0} y={y - 70} width={W} height={70} fill="#FBF8F1" />
    {Array.from({length: 19}).map((_, i) => <line key={i} x1={i * 60} y1={y - 70} x2={i * 60} y2={y} stroke="#E4DCCB" strokeWidth={2} />)}
    <line x1={0} y1={y - 35} x2={W} y2={y - 35} stroke="#E4DCCB" strokeWidth={2} />
  </g>
);

export const Counter: React.FC<{y: number; top: string; edge: string; door: string; doorSh: string; tile?: boolean}> = ({y, top, edge, door, doorSh, tile}) => (
  <g>
    {tile && (
      <g>
        <rect x={0} y={y - 70} width={W} height={70} fill="#FBF8F1" />
        {Array.from({length: 19}).map((_, i) => <line key={i} x1={i * 60} y1={y - 70} x2={i * 60} y2={y} stroke="#E4DCCB" strokeWidth={2} />)}
        <line x1={0} y1={y - 35} x2={W} y2={y - 35} stroke="#E4DCCB" strokeWidth={2} />
      </g>
    )}
    <rect x={0} y={y} width={W} height={PANEL_H} fill={door} />
    <rect x={0} y={y} width={W} height={26} fill={top} />
    <rect x={0} y={y + 22} width={W} height={10} fill={edge} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <rect x={20 + i * 270} y={y + 52} width={240} height={400} rx={6} fill="none" stroke={doorSh} strokeWidth={4} />
        <rect x={i % 2 ? 40 + i * 270 : 222 + i * 270} y={y + 90} width={10} height={60} rx={5} fill="#B9A27A" />
      </g>
    ))}
    <rect x={0} y={y + 32} width={W} height={18} fill="#000" opacity={0.08} />
  </g>
);

export const Caption: React.FC<{text: string; y: number; at: number; out?: number}> = ({text, y, at, out}) => {
  const frame = useCurrentFrame();
  const gone = out === undefined ? 0 : interpolate(frame, [out, out + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 14, stiffness: 160, mass: 0.7}});
  if (frame < at) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${0.86 + 0.14 * s})`, opacity: Math.min(1, s * 1.6) * (1 - gone)}}>
      <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 68, letterSpacing: -0.5, color: EVE.oliveDark, background: '#FFFDF5', padding: '16px 44px 20px', borderRadius: 999, boxShadow: '0 10px 28px rgba(46,52,36,0.18)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

// ---------- the pour, as a function of time ----------

type Pour = {start: number; G: (f: number) => [number, number]; tilt: (f: number) => number; level: (f: number) => number; fill: (f: number) => number; stream: (f: number) => [number, number]};

// key frames: lift (rest -> pour position), tilt in, pour, tilt out, lower
const makePour = (rest: [number, number], pourAt: [number, number], after: [number, number], t0: number, dir: 1 | -1, preLifted: boolean, pourLen = 30): Pour => {
  const lift0 = t0, lift1 = t0 + 12;
  const tiltIn = lift1 - 2, tiltFull = tiltIn + 12;
  const pourEnd = tiltFull + pourLen;
  const tiltOut = pourEnd + 12;
  const lower1 = tiltOut + 14;
  return {
    start: t0,
    G: (f) => {
      const up = preLifted ? 1 : lerp(f, lift0, lift1, 0, 1);
      const back = lerp(f, tiltOut - 4, lower1, 0, 1);
      const p: [number, number] = [rest[0] + (pourAt[0] - rest[0]) * up, rest[1] + (pourAt[1] - rest[1]) * up];
      return [p[0] + (after[0] - p[0]) * back, p[1] + (after[1] - p[1]) * back];
    },
    tilt: (f) => dir * (lerp(f, tiltIn, tiltFull, 0, 55) - lerp(f, pourEnd, tiltOut, 0, 55)),
    level: (f) => lerp(f, tiltFull - 4, pourEnd, -18, 14),
    fill: (f) => lerp(f, tiltFull - 2, pourEnd + 2, 0, 1),
    stream: (f) => [lerp(f, pourEnd, pourEnd + 5, 0, 1), lerp(f, tiltFull - 6, tiltFull - 1, 0, 1)],
  };
};

const spoutAt = (G: [number, number], tilt: number, dir: 1 | -1): [number, number] => {
  const sx = SPOUT[0] * POT_K * dir, sy = SPOUT[1] * POT_K;
  const r = (tilt * Math.PI) / 180;
  return [G[0] + sx * Math.cos(r) - sy * Math.sin(r), G[1] + sx * Math.sin(r) + sy * Math.cos(r)];
};

export const Breath = (f: number, phase: number) => Math.sin(f / 22 + phase) * 0.6;

// ---------- scene ----------

// f0 offsets the clock so later blocks can keep a kitchen running past the cut; captions can be switched off.
export const Opening: React.FC<{f0?: number; captions?: boolean}> = ({f0 = 0, captions = true}) => {
  const frame = useCurrentFrame() + f0;
  const {fps} = useVideoConfig();
  const sec = 12 + frame / fps;

  // Ruth (top panel): stands left, mug to her left on the counter, pours with her left hand (viewer right).
  const R = {x: 330, feet: 1330};
  const rCounter = 750;
  const rMug: [number, number] = [760, rCounter]; // mug centre x, base y
  const rPour = makePour([647, 526], [647, 526], [600, 560], -6, 1, true);
  const rG = rPour.G(frame), rTilt = rPour.tilt(frame);
  const rSpout = spoutAt(rG, rTilt, 1);
  const [ra, rb] = rPour.stream(frame);
  const rLocal = (p: [number, number]): [number, number] => [(p[0] - R.x) / K, (p[1] - R.feet) / K];
  const ruthLook = frame < 58 ? 0.7 : frame < 100 ? lerp(frame, 58, 72, 0.7, 0) : lerp(frame, 100, 112, 0, 1);
  const ruthHead = frame < 58 ? 5 : frame < 100 ? lerp(frame, 58, 74, 5, -2) : lerp(frame, 100, 114, -2, 4);
  const ruthBlink = frame >= 80 && frame <= 84 ? 1 : 0;

  // Walter (bottom panel): stands right, mug to his right (viewer left), pours with his right hand (viewer left).
  const Wt = {x: 750, feet: 2360};
  const wCounter = 1740;
  const wMug: [number, number] = [320, wCounter];
  const wPour = makePour([520, 1606], [433, 1516], [490, 1570], SO_DOES_HE - 12, -1, false, 20);
  const wG = wPour.G(frame), wTilt = wPour.tilt(frame);
  const wSpout = spoutAt(wG, wTilt, -1);
  const [wa, wb] = wPour.stream(frame);
  const wLocal = (p: [number, number]): [number, number] => [(p[0] - Wt.x) / K, (p[1] - Wt.feet) / K];
  const walterLook = frame < SO_DOES_HE - 16 ? -0.8 : frame < 150 ? -0.5 : lerp(frame, 150, 162, -0.5, -1);
  const walterHead = lerp(frame, SO_DOES_HE - 16, SO_DOES_HE - 2, -4, -6) - lerp(frame, 150, 166, 0, 3);
  const walterBlink = (frame >= 34 && frame <= 38) || (frame >= 178 && frame <= 182) ? 1 : 0;

  const push = interpolate(frame, [0, OPENING_FRAMES], [1, 1.035]);
  const mugScreen = (m: [number, number]) => `translate(${m[0] - 15 * MUG_K} ${m[1] - 42 * MUG_K}) scale(${MUG_K})`;

  return (
    <AbsoluteFill style={{background: EVE.cream}}>
      <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`} style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id="top"><rect x={0} y={0} width={W} height={PANEL_H} /></clipPath>
          <clipPath id="bot"><rect x={0} y={PANEL_H + DIV} width={W} height={PANEL_H} /></clipPath>
          <pattern id="sprig" width={70} height={70} patternUnits="userSpaceOnUse">
            <rect width={70} height={70} fill="#F6E5D4" />
            <circle cx={18} cy={20} r={3} fill="#E8C9AE" />
            <circle cx={53} cy={55} r={3} fill="#E8C9AE" />
            <path d="M 50 18 q 4 -6 8 0 M 15 52 q 4 -6 8 0" stroke="#D9B897" strokeWidth={2} fill="none" />
          </pattern>
          <pattern id="stripe" width={64} height={64} patternUnits="userSpaceOnUse">
            <rect width={64} height={64} fill="#DFE5CF" />
            <rect width={22} height={64} fill="#D5DCC0" />
          </pattern>
        </defs>

        {/* ===== Ruth's kitchen ===== */}
        <g clipPath="url(#top)">
          <g transform={`translate(540 476) scale(${push}) translate(-540 -476)`}>
            <rect x={0} y={0} width={W} height={PANEL_H} fill="url(#sprig)" />
            <Window x={720} y={110} w={280} h={330} uid="rw" curtain="#E9A08C" curtainSh="#D48571" />
            <path d="M 720 110 L 1000 110 L 760 750 L 420 750 Z" fill="#FFF8E0" opacity={0.28} />
            <Pot x={790} y={458} s={0.7}><g transform="translate(0 2)"><Herb /></g></Pot>
            <Pot x={940} y={458} s={0.8}><Geranium /></Pot>
            <Tiles y={rCounter} />
            <Clock x={120} y={190} r={52} sec={sec} />
            {/* shelf */}
            <rect x={20} y={410} width={200} height={14} rx={4} fill="#A87C55" />
            <rect x={40} y={350} width={40} height={60} rx={8} fill="#E8DCC4" /><rect x={40} y={344} width={40} height={12} rx={4} fill="#C98F6E" />
            <rect x={96} y={364} width={34} height={46} rx={8} fill="#E8DCC4" /><rect x={96} y={358} width={34} height={10} rx={4} fill={EVE.olive} />
            <g transform="translate(176 410) scale(0.5)"><Herb /></g>
            <g transform={`translate(${rG[0]} ${rG[1]}) scale(${POT_K})`}><Carafe uid="rc2" tilt={rTilt} level={rPour.level(frame)} /></g>
            <g transform={`translate(${R.x} ${R.feet}) scale(${K})`}>
              <Ruth uid="op-r" t={frame / 8} pose={{
                head: ruthHead, lean: Breath(frame, 0), expr: 'smile', look: ruthLook, blink: ruthBlink,
                lShoulder: 6, lElbow: -12, lHand: 'relaxed',
                rTarget: rLocal([rG[0] + 6, rG[1] - 26]), rHand: 'relaxed',
              }} />
            </g>
            <Counter y={rCounter} top="#C8966A" edge="#A9774F" door="#EFE8DA" doorSh="#DDD3BF" />
            <Stream from={rSpout} to={[rMug[0], rMug[1] - 42 * MUG_K + 6]} a={ra} b={rb} dir={1} />
            <g transform={mugScreen(rMug)}><Mug t={frame / 8} fill={rPour.fill(frame)} /></g>
          </g>
        </g>

        {/* ===== Walter's kitchen ===== */}
        <g clipPath="url(#bot)">
          <g transform={`translate(540 1444) scale(${push}) translate(-540 -1444)`}>
            <rect x={0} y={PANEL_H + DIV} width={W} height={PANEL_H} fill="url(#stripe)" />
            <Window x={80} y={1150} w={290} h={330} uid="ww" curtain="#C9B78F" curtainSh="#B09D74" />
            <path d="M 80 1150 L 370 1150 L 700 1740 L 320 1740 Z" fill="#FFF8E0" opacity={0.25} />
            <Pot x={150} y={1498} s={0.75}><Tomato /></Pot>
            <Pot x={300} y={1498} s={0.75}><g transform="scale(-1 1)"><Tomato /></g></Pot>
            <Clock x={980} y={1200} r={48} sec={sec} />
            {/* a radio on the shelf */}
            <rect x={900} y={1430} width={170} height={14} rx={4} fill="#8C6B4A" />
            <rect x={920} y={1360} width={120} height={70} rx={12} fill="#B5633D" />
            <circle cx={952} cy={1395} r={20} fill="#7E4A30" />
            <rect x={980} y={1378} width={46} height={12} rx={3} fill="#F2E7CF" />
            <line x1={1030} y1={1360} x2={1056} y2={1316} stroke="#555" strokeWidth={3} />
            <g transform={`translate(${wG[0]} ${wG[1]}) scale(${-POT_K} ${POT_K})`}><Carafe uid="wc" tilt={-wTilt} level={wPour.level(frame)} /></g>
            <g transform={`translate(${Wt.x} ${Wt.feet}) scale(${K})`}>
              <Walter uid="op-w" t={frame / 8} pose={{
                head: walterHead, lean: Breath(frame, 2), expr: frame > 168 ? 'grin' : 'smile', look: walterLook, blink: walterBlink,
                lTarget: wLocal([wG[0] - 6, wG[1] - 26]), lHand: 'relaxed',
                rShoulder: 6, rElbow: -10, rHand: 'relaxed',
              }} />
            </g>
            <Counter y={wCounter} top="#B9875C" edge="#966843" door="#8E9C6C" doorSh="#7C8A5C" />
            <Stream from={wSpout} to={[wMug[0], wMug[1] - 42 * MUG_K + 6]} a={wa} b={wb} dir={-1} />
            <g transform={mugScreen(wMug)}><Mug t={frame / 8 + 2} fill={wPour.fill(frame)} /></g>
          </g>
        </g>

        {/* divider */}
        <rect x={0} y={PANEL_H} width={W} height={DIV} fill={EVE.cream} />
        <rect x={0} y={PANEL_H + DIV / 2 - 1} width={W} height={2} fill={EVE.sageDeep} />
      </svg>
      {captions && <Caption text="Coffee for one." y={866} at={8} />}
      {captions && <Caption text="So does he." y={1050} at={SO_DOES_HE - 3} />}
    </AbsoluteFill>
  );
};
