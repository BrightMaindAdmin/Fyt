// Ep03 block 2: lines 5-8, the gaming-card answer and the win.
// 5 "But a gaming card has hundreds of tiny cores, built to colour millions of pixels at once." The card opens; its die
//   fills the stage as a flat grid of 512 cores (callout 2); a game frame above fills every pixel in one flash.
// 6 "And a neural network? Same job: millions of identical little sums." The game frame turns into a grid of numbers;
//   the same cores flash all at once again.
// 7 "So he ran it on two gaming cards. Six days later, it was ready." The bedroom again; days cycle in the window; READY.
// 8 "It made 40 percent fewer mistakes than the runner-up." Bar chart of top-5 error, 26.2% vs 15.3%, a -40% bracket.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {gridVal} from '../ai';
import {Background, C, Callout, Captions, Cap, Cue, FONT, lerp, Sfx, shakeAt, Stamp} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {CARD_CENTRE, CoreGrid, GpuCard, Room, Whip} from './kit';

export const SHOTS = shotsFrom(5, 8);
const {s6, s7, s8, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W5 = w(5), W6 = w(6), W7 = w(7), W8 = w(8);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const inOut = Easing.inOut(Easing.cubic);

// ---------- the game frame (48 x 27 pixels) and the flat die (32 x 16 cores)
const FR = {x: 540, y: 660, w: 912, h: 513, cols: 48, rows: 27};
const DIE = {x: 540, y: 1200, w: 900, h: 400};
const pix = (i: number, j: number) => {
  const u = i / (FR.cols - 1), v = j / (FR.rows - 1);
  if (Math.hypot(u - 0.74, (v - 0.26) * 0.56) < 0.075) return C.gold;
  const ridge = 0.58 - 0.3 * Math.max(0, 1 - Math.abs(u - 0.28) * 3.2) - 0.18 * Math.max(0, 1 - Math.abs(u - 0.62) * 4);
  if (v > 0.78) return Math.abs(u - 0.5 - (v - 0.78) * 0.9) < 0.04 + (v - 0.78) * 0.25 ? C.goldD : CUT.teal;
  if (v > ridge) return v < ridge + 0.05 && u < 0.5 ? C.cream : CUT.mid;
  return v < 0.3 ? '#0f4a52' : '#2e6e86';
};
const GameFrame: React.FC<{fill: number; num: number; flash: number; g: number; label: string}> = ({fill, num, flash, g, label}) => {
  const pw = FR.w / FR.cols, ph = FR.h / FR.rows, x0 = FR.x - FR.w / 2, y0 = FR.y - FR.h / 2;
  const cells: React.ReactNode[] = [];
  if (num < 1) for (let j = 0; j < FR.rows; j++) for (let i = 0; i < FR.cols; i++) {
    cells.push(<rect key={`${i}-${j}`} x={x0 + i * pw + 0.6} y={y0 + j * ph + 0.6} width={pw - 1.2} height={ph - 1.2} fill={fill > 0.5 ? pix(i, j) : CUT.scan} opacity={(fill > 0.5 ? 1 : 0.9) * (1 - num)} />);
  }
  // numbers: a coarser 12 x 7 grid of weights (the network's sums), fading in as the pixels fade out
  const nc = 12, nr = 7, nw = FR.w / nc, nh = FR.h / nr;
  const nums: React.ReactNode[] = [];
  if (num > 0) for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
    const hot = flash > 0.05 || Math.sin(g * 0.35 + i * 1.7 + j * 2.3) > 0.8;
    nums.push(<text key={`n${i}-${j}`} x={x0 + (i + 0.5) * nw} y={y0 + (j + 0.5) * nh + 12} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={32}
      fill={hot ? C.gold : C.cream} opacity={num * (hot ? 1 : 0.7)} style={{fontVariantNumeric: 'tabular-nums'}}>{gridVal(i, j).toFixed(1)}</text>);
  }
  return (
    <g>
      <rect x={x0 - 14} y={y0 - 14} width={FR.w + 28} height={FR.h + 28} rx={16} fill={CUT.scan} stroke={C.cream} strokeWidth={4} />
      {cells}{nums}
      {flash > 0.01 ? <rect x={x0} y={y0} width={FR.w} height={FR.h} fill={C.goldL} opacity={0.35 * flash} /> : null}
      <text x={x0} y={y0 - 34} fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={5} fill={C.cream}>{label}</text>
    </g>
  );
};
const Die: React.FC<{g: number; all: number; p: number}> = ({g, all, p}) => (
  <g transform={`translate(${DIE.x} ${DIE.y}) scale(${p}) translate(${-DIE.w / 2} ${-DIE.h / 2})`} opacity={Math.min(1, p * 1.4)}>
    <rect x={-18} y={-18} width={DIE.w + 36} height={DIE.h + 36} rx={14} fill={CUT.teal} stroke={C.cream} strokeWidth={4} />
    <CoreGrid w={DIE.w} h={DIE.h} cols={32} rows={16} t={g} all={all} />
  </g>
);

// ---------- shot 5 + 6 (one continuous scene)
const Shots56: React.FC<{g: number}> = ({g}) => {
  const L = g;
  const cardIn = sp(L, {damping: 14, stiffness: 200});
  const open = lerp(g, W5[2] - 2, W5[3] + 8, 0, 1);
  const zoom = lerp(g, W5[5] - 6, W5[7] + 4, 0, 1, inOut); // into the die: the card gives way to the flat core grid
  const cardK = 1.35 * (1 + 2.2 * zoom);
  const frameIn = sp(g - (W5[9] - 6), {damping: 14, stiffness: 200});
  const once1 = g >= W5[15] ? Math.exp(-(g - W5[15]) / 10) : 0;
  const filled = g >= W5[15] ? 1 : 0;
  const toNum = lerp(g, W6[2] - 4, W6[3] + 8, 0, 1);
  const once2 = g >= W6[4] ? Math.exp(-(g - W6[4]) / 10) : 0;
  const rip = g >= W6[6] ? 0.5 + 0.5 * Math.sin((g - W6[6]) * 0.5) : 0; // millions of identical sums: rhythmic all-on pulses
  const all = Math.max(once1 > 0.2 ? 1 : 0, once2 > 0.2 ? 1 : 0, rip > 0.6 ? 1 : 0);
  const sh = shakeAt(g, W5[15] + 1, 5, 8);
  const dieY = 1200 - 0 * frameIn;
  return (
    <g transform={`translate(${sh[0]} ${sh[1]})`}>
      {zoom < 1 ? (
        <g opacity={1 - zoom} transform={`translate(540 ${1020 + 180 * zoom}) scale(${cardK * cardIn}) translate(${-CARD_CENTRE[0]} ${-CARD_CENTRE[1]})`}>
          <GpuCard ox={0} oy={0} t={g} open={open} glow={0.3} id="b2card" />
        </g>
      ) : null}
      <g transform={`translate(0 ${dieY - 1200})`}><Die g={g} all={all} p={zoom} /></g>
      <Callout p={lerp(g, W5[5], W5[5] + 14, 0, 1) * (1 - lerp(g, W5[9] - 8, W5[9] - 2, 0, 1))} n={2} at={[DIE.x + 300, DIE.y - 120]} to={[760, 900]} text="Shader cores" typed />
      {frameIn > 0.01 ? (
        <g transform={`translate(540 ${FR.y}) scale(${frameIn}) translate(-540 ${-FR.y})`}>
          <GameFrame fill={filled} num={toNum} flash={Math.max(once1, once2)} g={g} label={toNum > 0.5 ? 'NEURAL NETWORK · SUMS' : 'GAME FRAME · 2 MILLION PIXELS'} />
        </g>
      ) : null}
      {/* the link between the frame and the die: every core feeds the picture at once */}
      {all && frameIn > 0.5 ? (
        <g opacity={0.5}>{Array.from({length: 9}, (_, k) => <line key={k} x1={DIE.x - DIE.w / 2 + 50 + k * 100} y1={DIE.y - DIE.h / 2 - 20} x2={FR.x - FR.w / 2 + 50 + k * 102} y2={FR.y + FR.h / 2 + 16} stroke={C.gold} strokeWidth={4} strokeDasharray="10 10" />)}</g>
      ) : null}
    </g>
  );
};

// ---------- shot 7: the bedroom, six days in the window, READY
const RX = 520, RY = 810;
const Shot7: React.FC<{g: number}> = ({g}) => {
  const L = g - s7;
  const roomIn = sp(L, {damping: 14, stiffness: 200});
  const dayT = lerp(g, W7[8] - 4, W7[10] + 14, 0, 6, (x) => x);
  const night = g < W7[8] - 4 ? 1 : (Math.cos(dayT * Math.PI * 2) > 0 ? 1 : 0);
  const day = Math.min(6, Math.floor(dayT) + 1);
  const dayIn = sp(g - (W7[8] - 6), {damping: 12, stiffness: 220});
  const ready = sp(g - (W7[13] - 2), {damping: 11, stiffness: 260});
  const cardsOn = g >= W7[5] + 4 ? 1 : 0;
  const k = 1.15 * (1 + 0.0008 * L);
  const sh = shakeAt(g, W7[13] + 2, 5, 10);
  return (
    <g transform={`translate(${sh[0]} ${sh[1]})`}>
      <g transform={`translate(${RX} ${RY}) scale(${k * (0.9 + 0.1 * roomIn)}) translate(${-RX} ${-RY})`} opacity={Math.min(1, roomIn * 1.4)}>
        <Room ox={RX} oy={RY} t={g} cards={cardsOn} glow={cardsOn * 0.9} night={night} />
      </g>
      {dayIn > 0.01 ? (
        <g transform={`translate(540 410) scale(${dayIn})`}>
          <rect x={-230} y={-70} width={460} height={140} rx={28} fill={CUT.scan} opacity={0.92} />
          <text y={30} textAnchor="middle" fontFamily={ANTON} fontSize={96} letterSpacing={4} fill={C.gold}>DAY {day}</text>
        </g>
      ) : null}
      <g transform="translate(540 1330)"><Stamp text="READY" p={ready} size={110} /></g>
    </g>
  );
};

// ---------- shot 8: the result
const BASE = 1300, PER = 26; // px per percentage point
const Shot8: React.FC<{g: number}> = ({g}) => {
  const grow = lerp(g, W8[1] - 4, W8[2] + 6, 0, 1, Easing.out(Easing.cubic));
  const br = sp(g - (W8[2] - 2), {damping: 11, stiffness: 240});
  const punch = 1 + 0.06 * br * Math.exp(-Math.max(0, g - W8[3]) / 25);
  const bars = [{x: 300, v: 26.2, lab: 'RUNNER-UP', col: C.cream}, {x: 780, v: 15.3, lab: 'TWO GAMING CARDS', col: C.gold}];
  const topY = (v: number) => BASE - v * PER * grow;
  return (
    <g transform={`translate(540 900) scale(${punch}) translate(-540 -900)`}>
      <text x={540} y={450} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} letterSpacing={6} fill={C.cream}>MISTAKES</text>
      <text x={540} y={500} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={30} letterSpacing={3} fill={C.mid}>ImageNet 2012, top-5 error</text>
      <line x1={120} x2={960} y1={BASE} y2={BASE} stroke={C.mid} strokeWidth={4} />
      {bars.map((b) => (
        <g key={b.lab}>
          <rect x={b.x - 130} y={topY(b.v)} width={260} height={BASE - topY(b.v)} rx={10} fill={b.col} opacity={b.col === C.gold ? 1 : 0.85} />
          <text x={b.x} y={topY(b.v) - 26} textAnchor="middle" fontFamily={ANTON} fontSize={78} fill={b.col}>{(b.v * grow).toFixed(1)}%</text>
          <text x={b.x} y={BASE + 56} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={32} letterSpacing={3} fill={b.col}>{b.lab}</text>
        </g>
      ))}
      {br > 0.01 ? (
        <g opacity={Math.min(1, br * 1.5)}>
          <path d={`M 440 ${topY(26.2)} H 780 V ${topY(15.3) - 110}`} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="14 10" />
          <g transform={`translate(780 ${topY(26.2) + 95}) scale(${br})`}>
            <rect x={-150} y={-56} width={300} height={100} rx={20} fill={CUT.scan} stroke={C.gold} strokeWidth={5} />
            <text y={22} textAnchor="middle" fontFamily={ANTON} fontSize={62} fill={C.gold}>40% FEWER</text>
          </g>
        </g>
      ) : null}
    </g>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(5, ['But a *gaming card*', 'has *hundreds*', 'of *tiny cores*,', 'built to colour', '*millions of pixels*', '*at once*.'], SHOTS.base),
  ...wordCaps(6, ['And a *neural network*?', '*Same job*:', 'millions of', '*identical* little sums.'], SHOTS.base),
  ...wordCaps(7, ['So he ran it', 'on *two gaming cards*.', '*Six days* later,', 'it was *ready*.'], SHOTS.base),
  ...wordCaps(8, ['It made', '*40 percent fewer*', 'mistakes', 'than the runner-up.'], SHOTS.base),
];

const CUES: Cue[] = [
  [W5[2] - 2, 'lib/brushed-metal-panel-reveal-01', 0.6], // the card opens
  [W5[5] - 6, 'lib/short-zoom-out-whoosh-01', 0.45, 1.2], // into the die
  [W5[15] - 1, 'lib/energy-blade-ignite-01', 0.6], // every pixel at once
  [W6[4] - 1, 'lib/energy-blade-ignite-01', 0.55, 1.12], // same job: the same flash
  [s7 - 2, 'el/whoosh_b', 0.35],
  [W7[5] + 4, 'lib/modular-battery-slot-seat-01', 0.7], // the cards light in the PC
  [W7[8] - 4, 'lib/greenhouse-timer-dial-index-01', 0.5], // the days run
  [W7[13] - 2, 'lib/journal-objective-stamped-complete-01', 0.55], // READY
  [W8[2] - 2, 'lib/clean-title-reveal-with-soft-hit-01', 0.45], // 40% fewer
];

export const Block2: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <Whip id="b2a" g={g} a={0} b={s7} first><Shots56 g={g} /></Whip>
          <Whip id="b2b" g={g} a={s7} b={s8}><Shot7 g={g} /></Whip>
          <Whip id="b2c" g={g} a={s8} b={end} last><Shot8 g={g} /></Whip>
        </svg>
      </AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK2_FRAMES = end;
