// Block 2: "Five miles apart. They'd never have met."
// The split screen parts (top panel up, bottom down) to reveal a town map: two homes, a dotted
// five-mile line between them, then each one's weekly loop drawn in their own colour, never crossing.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EVE, MONT} from './theme';
import {Caption, lerp} from './Opening';
import {Lives, LIVES_FRAMES, LIVES_START} from './Lives';
import {RuthHead} from './Ruth';
import {WalterHead} from './Walter';
import {VO_LINES} from './vo';

const W = 1080, H = 1920;
export const APART_START = LIVES_START + LIVES_FRAMES;
export const APART_FRAMES = Math.round(VO_LINES[4].t0) - 2 - APART_START;
const w3 = VO_LINES[3].words; // Five miles apart. They'd never have met.

const RUTH_C = '#D27F6C';
const WALT_C = '#6D88A8';

type P = [number, number];
type Cubic = [P, P, P, P];
const bez = ([a, b, c, d]: Cubic, t: number): P => {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
};

// Evenly spaced dots along a chain of cubic segments; `p` = fraction drawn so far.
const Dots: React.FC<{segs: Cubic[]; p: number; color: string; r?: number; gap?: number}> = ({segs, p, color, r = 6, gap = 26}) => {
  const fine: P[] = [];
  segs.forEach((s) => { for (let i = 0; i <= 60; i++) fine.push(bez(s, i / 60)); });
  const pts: P[] = [fine[0]];
  let acc = 0;
  for (let i = 1; i < fine.length; i++) {
    acc += Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]);
    if (acc >= gap) { pts.push(fine[i]); acc = 0; }
  }
  const n = Math.floor(pts.length * p);
  return <g>{pts.slice(0, n).map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r} fill={color} />)}</g>;
};

const House: React.FC<{x: number; y: number; roof: string; s: number; f: number}> = ({x, y, roof, s, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* chimney smoke */}
    {[0, 1, 2].map((i) => {
      const p = ((f + i * 14) % 42) / 42;
      return <circle key={i} cx={26 + p * 10} cy={-62 - p * 46} r={7 + p * 8} fill="#FFFFFF" opacity={0.85 * (1 - p)} />;
    })}
    <rect x={18} y={-66} width={14} height={30} fill="#8C6B4A" />
    <ellipse cx={0} cy={44} rx={62} ry={10} fill="#000" opacity={0.08} />
    <rect x={-46} y={-10} width={92} height={56} rx={4} fill="#FFFDF5" />
    <path d="M -58 -6 L 0 -54 L 58 -6 Z" fill={roof} />
    <rect x={-12} y={14} width={24} height={32} rx={3} fill={roof} opacity={0.8} />
    <rect x={-38} y={6} width={18} height={16} rx={2} fill="#CFE3E6" />
    <rect x={20} y={6} width={18} height={16} rx={2} fill="#CFE3E6" />
  </g>
);

const Stall: React.FC<{x: number; y: number; a: string; s: number}> = ({x, y, a, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={34} rx={52} ry={8} fill="#000" opacity={0.08} />
    <rect x={-40} y={-4} width={80} height={36} fill="#E6DCC8" />
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M ${-50 + i * 20} -30 L ${-30 + i * 20} -30 L ${-30 + i * 20} -6 Q ${-40 + i * 20} 2 ${-50 + i * 20} -6 Z`} fill={i % 2 ? '#FFFDF5' : a} />
    ))}
    <rect x={-50} y={-36} width={100} height={8} rx={3} fill={a} />
  </g>
);

const Badge: React.FC<{x: number; y: number; who: 'ruth' | 'walter'; s: number}> = ({x, y, who, s}) => {
  const ring = who === 'ruth' ? RUTH_C : WALT_C;
  const id = `badge-${who}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -18 70 L 0 98 L 18 70 Z" fill={ring} />
      <circle r={84} fill={ring} />
      <clipPath id={id}><circle r={76} /></clipPath>
      <circle r={76} fill={EVE.sage} />
      <g clipPath={`url(#${id})`}>
        {who === 'ruth'
          ? <g transform="scale(1.2) translate(0 790)"><RuthHead uid="bd-r" expr="smile" blink={0} look={0} /></g>
          : <g transform="scale(1.1) translate(0 826)"><WalterHead uid="bd-w" expr="smile" blink={0} look={0} /></g>}
      </g>
    </g>
  );
};

// the map
const RUTH_HOME: P = [280, 760];
const WALT_HOME: P = [720, 1360];
// the five-mile line runs between the houses' near corners, clear of both portrait badges
const LINE_A: P = [352, 812];
const LINE_B: P = [628, 1384];

// each loop stays on the far side of its home from the five-mile line, below the badge
const RUTH_LOOP: Cubic[] = [
  [[280, 800], [190, 810], [120, 890], [140, 970]],
  [[140, 970], [160, 1050], [280, 1070], [310, 1020]],
  [[310, 1020], [320, 960], [310, 850], [280, 800]],
];
const WALT_LOOP: Cubic[] = [
  [[740, 1410], [820, 1400], [900, 1420], [910, 1480]],
  [[910, 1480], [920, 1560], [860, 1600], [800, 1600]],
  [[800, 1600], [720, 1600], [670, 1550], [690, 1480]],
  [[690, 1480], [700, 1440], [720, 1420], [740, 1410]],
];

export const Apart: React.FC = () => {
  const local = useCurrentFrame();
  const g = local + APART_START;
  const {fps} = useVideoConfig();
  const part = interpolate(local, [0, 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.3, 1)});
  const pop = (at: number) => (g < at ? 0 : spring({frame: g - at, fps, config: {damping: 12, stiffness: 150, mass: 0.7}}));
  const line = lerp(g, w3[1] - 4, w3[1] + 16, 0, 1);
  const loops = lerp(g, w3[3], w3[3] + 26, 0, 1);
  // five-mile label sits beside the line's midpoint, offset along the normal so the dots never run under it
  const mid: P = [(LINE_A[0] + LINE_B[0]) / 2, (LINE_A[1] + LINE_B[1]) / 2];
  const dx = LINE_B[0] - LINE_A[0], dy = LINE_B[1] - LINE_A[1];
  const len = Math.hypot(dx, dy);
  const nrm: P = [dy / len, -dx / len];
  const label: P = [mid[0] + nrm[0] * 170, mid[1] + nrm[1] * 170];
  const ls = pop(Math.round(w3[2]));
  return (
    <AbsoluteFill style={{background: '#F3F1E2'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(540 960) scale(${1.06 - 0.06 * part + local * 0.0003}) translate(-540 -960)`}>
          {/* parks, river, roads */}
          {[[140, 1120, 150], [930, 560, 130], [600, 1640, 170], [980, 1720, 110], [90, 420, 120]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#DDE3C6" />
          ))}
          <path d="M -40 1010 Q 300 880 560 990 Q 820 1100 1120 960" fill="none" stroke="#CFE3E6" strokeWidth={56} />
          <g fill="none" stroke="#FFFDF5" strokeLinecap="round">
            <path d="M -20 560 Q 520 500 1100 620" strokeWidth={26} />
            <path d="M -20 1260 Q 560 1180 1100 1300" strokeWidth={26} />
            <path d="M 560 -20 Q 500 900 600 1940" strokeWidth={26} />
            <path d="M 180 -20 Q 220 600 140 1940" strokeWidth={14} />
            <path d="M 900 -20 Q 860 900 960 1940" strokeWidth={14} />
            <path d="M -20 860 Q 520 820 1100 900" strokeWidth={14} />
            <path d="M -20 1500 Q 520 1460 1100 1540" strokeWidth={14} />
          </g>
          {[[120, 1060], [170, 1150], [90, 1170], [950, 520], [900, 600], [980, 610], [560, 1600], [640, 1690], [700, 1600], [80, 400], [130, 450]].map(([x, y], i) => (
            <g key={i}><circle cx={x} cy={y} r={20} fill="#A9BC86" /><circle cx={x - 6} cy={y - 6} r={7} fill="#BFD09D" /></g>
          ))}
          {/* the routes they each walk every week */}
          <Dots segs={RUTH_LOOP} p={loops} color={RUTH_C} r={6} gap={24} />
          <Dots segs={WALT_LOOP} p={loops} color={WALT_C} r={6} gap={24} />
          {/* five miles between them */}
          <Dots segs={[[LINE_A, [LINE_A[0] + dx / 3, LINE_A[1] + dy / 3], [LINE_A[0] + (2 * dx) / 3, LINE_A[1] + (2 * dy) / 3], LINE_B]]} p={line} color={EVE.oliveDark} r={7} gap={30} />
          <Stall x={140} y={970} a={EVE.olive} s={1.4 * pop(APART_START + 10)} />
          <Stall x={910} y={1480} a="#D9534F" s={1.4 * pop(APART_START + 14)} />
          <g transform={`translate(310 1020) scale(${1.3 * pop(APART_START + 12)})`}>
            {[[-14, 0, '#E86F6F'], [0, -10, '#F2C14E'], [14, 0, '#E88AA0']].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r={12} fill={c as string} />)}
            <ellipse cx={0} cy={16} rx={30} ry={9} fill="#7B9A58" />
          </g>
          <g transform={`translate(800 1600) scale(${1.3 * pop(APART_START + 16)})`}>
            <circle cx={-10} cy={0} r={14} fill="#D9443A" /><circle cx={12} cy={-4} r={12} fill="#D9443A" />
            <ellipse cx={0} cy={16} rx={30} ry={9} fill="#7B9A58" />
          </g>
          <House x={RUTH_HOME[0]} y={RUTH_HOME[1]} roof={RUTH_C} s={1.5 * pop(APART_START + 4)} f={g} />
          <House x={WALT_HOME[0]} y={WALT_HOME[1]} roof={WALT_C} s={1.5 * pop(APART_START + 8)} f={g + 20} />
          <Badge x={RUTH_HOME[0]} y={RUTH_HOME[1] - 170} who="ruth" s={1.2 * pop(APART_START + 8)} />
          <Badge x={WALT_HOME[0]} y={WALT_HOME[1] - 170} who="walter" s={1.2 * pop(APART_START + 12)} />
        </g>
      </svg>
      {/* five-mile label, beside the line */}
      <div style={{position: 'absolute', left: label[0], top: label[1], transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * ls})`, opacity: Math.min(1, ls * 1.5), fontFamily: MONT, fontWeight: 800, fontSize: 48, color: '#FFFDF5', background: EVE.oliveDark, padding: '10px 30px 13px', borderRadius: 999, boxShadow: '0 8px 22px rgba(46,52,36,0.2)', whiteSpace: 'nowrap'}}>5 miles</div>
      {/* the split screen parting to reveal the map */}
      {part < 1 && (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 960, overflow: 'hidden', transform: `translateY(${-960 * part}px)`}}>
            <Sequence from={-LIVES_FRAMES} layout="none"><div style={{position: 'absolute', inset: 0, width: W, height: H}}><Lives /></div></Sequence>
          </div>
          <div style={{position: 'absolute', left: 0, top: 960, width: W, height: 960, overflow: 'hidden', transform: `translateY(${960 * part}px)`}}>
            <div style={{position: 'absolute', left: 0, top: -960, width: W, height: H}}>
              <Sequence from={-LIVES_FRAMES} layout="none"><div style={{position: 'absolute', inset: 0, width: W, height: H}}><Lives /></div></Sequence>
            </div>
          </div>
        </>
      )}
      <Caption text="Five miles apart." y={300} at={Math.round(w3[0]) - APART_START} />
      <Caption text="They'd never have met." y={412} at={Math.round(w3[3]) - APART_START} />
    </AbsoluteFill>
  );
};
