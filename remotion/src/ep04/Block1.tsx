// Ep04 block 1: lines 1-5, who made them and why (the fraud).
// 1 "One sentence typed into an AI music app makes a finished song in under a minute." Prompt box types; GENERATE;
//   a progress bar races a stopwatch to 0:41; a finished track card pops out, playing.
// 2 "So one man in America got hundreds of thousands of them." The track multiplies into a wall; on "got" the wall
//   pours into one folder, ONE MAN · USA; counter.
// 3 "He had thousands of bot accounts play them on repeat." A grid of robot-head bots lights row by row, looping.
// 4 "Every play paid a tiny royalty, spread so thin that nobody noticed." Bots wired to many songs; tiny coins trickle
//   to the folder; a SUSPICION meter stays at LOW.
// 5 "By the time he was caught, he'd made millions." Coins stack; counter to $10,000,000; CAUGHT stamp.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {Background, C, Captions, Cap, Cue, FONT, lerp, Pt, Sfx, shakeAt, Stamp} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {Bot, SongTile, Waveform, Whip} from './kit';

export const SHOTS = shotsFrom(1, 5);
const {s2, s3, s4, s5, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W1 = w(1), W2 = w(2), W3 = w(3), W4 = w(4), W5 = w(5);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const inOut = Easing.inOut(Easing.cubic);

// ---------- shot 1: the prompt
const PROMPT = 'an upbeat pop song about summer';
const Shot1: React.FC<{g: number}> = ({g}) => {
  const boxIn = sp(g, {damping: 20, stiffness: 220}); // no overshoot: the box is nearly full width
  const typed = Math.ceil(PROMPT.length * lerp(g, W1[1] - 4, W1[5] + 4, 0, 1, (x) => x));
  const press = W1[8] - 2; // "makes"
  const pressed = g >= press && g < press + 6;
  const prog = lerp(g, press + 2, W1[14] - 2, 0, 1, (x) => x);
  const secs = Math.floor(41 * prog);
  const card = sp(g - (W1[14] - 2), {damping: 12, stiffness: 220});
  const blink = Math.floor(g / 15) % 2 === 0;
  return (
    <g>
      <g transform={`translate(540 600) scale(${boxIn})`}>
        <text x={-440} y={-110} fontFamily={FONT} fontWeight={700} fontSize={32} letterSpacing={5} fill={C.mid}>DESCRIBE YOUR SONG</text>
        <rect x={-450} y={-80} width={900} height={160} rx={28} fill={CUT.scan} stroke={C.cream} strokeWidth={4} />
        <text x={-410} y={14} fontFamily={FONT} fontWeight={600} fontSize={44} fill={C.cream}>{PROMPT.slice(0, typed)}</text>
        {typed < PROMPT.length || blink ? <rect x={-410 + typed * 22.6} y={-24} width={6} height={50} fill={C.gold} opacity={typed > 0 ? 1 : 0.6} /> : null}
        <g transform={`translate(270 150) scale(${pressed ? 0.92 : 1})`}>
          <rect x={-180} y={-44} width={360} height={88} rx={44} fill={C.gold} />
          <text y={16} textAnchor="middle" fontFamily={ANTON} fontSize={46} letterSpacing={4} fill={CUT.scan}>GENERATE</text>
        </g>
      </g>
      {prog > 0 ? (
        <g transform="translate(540 900)">
          <rect x={-450} y={-20} width={900} height={40} rx={20} fill={CUT.scan} stroke={C.mid} strokeWidth={3} />
          <rect x={-446} y={-16} width={892 * prog} height={32} rx={16} fill={C.gold} />
          <text x={-450} y={-44} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={4} fill={C.mid}>GENERATING…</text>
          <text x={450} y={-40} textAnchor="end" fontFamily={ANTON} fontSize={64} fill={C.cream}>0:{String(secs).padStart(2, '0')}</text>
        </g>
      ) : null}
      {card > 0.01 ? (
        <g transform={`translate(540 1180) scale(${card})`}>
          <rect x={-380} y={-130} width={760} height={260} rx={30} fill={CUT.teal} stroke={C.gold} strokeWidth={4} />
          <rect x={-340} y={-90} width={180} height={180} rx={18} fill={CUT.scan} />
          <Waveform x={-325} y={0} w={150} h={110} n={9} seed={7} t={g} />
          <text x={-130} y={-24} fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.cream}>Summer Again</text>
          <text x={-130} y={22} fontFamily={FONT} fontWeight={600} fontSize={30} fill={C.dim}>AI-generated · 2:48</text>
          <Waveform x={-130} y={78} w={460} h={40} n={34} seed={3} t={g} col={C.gold} />
        </g>
      ) : null}
    </g>
  );
};

// ---------- shot 2: hundreds of thousands, into one folder
const FOLD: Pt = [540, 1260];
const Folder: React.FC<{x: number; y: number; s?: number; label?: string; glow?: number}> = ({x, y, s = 1, label = 'ONE MAN · USA', glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0.01 ? <rect x={-150} y={-90} width={300} height={190} rx={20} fill={C.gold} opacity={0.25 * glow} style={{filter: 'blur(24px)'}} /> : null}
    <path d="M -130 -70 h 90 l 24 24 h 146 v 136 h -260 Z" fill={CUT.teal} stroke={C.cream} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-130} y={-34} width={260} height={124} rx={8} fill={SLAB} stroke={C.cream} strokeWidth={5} />
    <text y={40} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={3} fill={C.gold}>{label}</text>
  </g>
);
const SLAB = '#0f4a52';
const WALL = {cols: 9, rows: 6, step: 112, cy: 700};
const Shot2: React.FC<{g: number}> = ({g}) => {
  const grow = lerp(g, s2, W2[3] + 6, 0, 1, Easing.out(Easing.cubic));
  const pour = (k: number) => lerp(g, W2[5] - 4 + (k % 13) * 1.2, W2[5] + 16 + (k % 13) * 1.2, 0, 1, inOut);
  const foldIn = sp(g - (W2[1] - 2), {damping: 13, stiffness: 220});
  const cnt = lerp(g, W2[5], W2[8] + 4, 0, 1, Easing.in(Easing.quad));
  const tiles: React.ReactNode[] = [];
  for (let j = 0; j < WALL.rows; j++) for (let i = 0; i < WALL.cols; i++) {
    const k = j * WALL.cols + i;
    const x = 540 + (i - (WALL.cols - 1) / 2) * WALL.step, y = WALL.cy + (j - (WALL.rows - 1) / 2) * WALL.step;
    const d = Math.hypot(i - (WALL.cols - 1) / 2, j - (WALL.rows - 1) / 2) / 6;
    const a = Math.min(1, Math.max(0, (grow - d * 0.8) * 4));
    if (a <= 0) continue;
    const p = pour(k);
    const X = x + (FOLD[0] - x) * p, Y = y + (FOLD[1] - 40 - y) * p;
    tiles.push(<SongTile key={k} x={X} y={Y} s={0.9 * a * (1 - 0.7 * p)} k={k + 20} o={1 - Math.max(0, p - 0.85) * 6} />);
  }
  return (
    <g>
      {cnt > 0 ? (
        <g transform="translate(540 450)" opacity={Math.min(1, cnt * 8)}>
          <text textAnchor="middle" y={20} fontFamily={ANTON} fontSize={78} letterSpacing={2} fill={C.gold}>{cnt >= 1 ? 'HUNDREDS OF THOUSANDS' : Math.floor(400000 * cnt * cnt).toLocaleString('en-GB')}</text>
        </g>
      ) : null}
      <Folder x={FOLD[0]} y={FOLD[1]} s={foldIn} glow={lerp(g, W2[5] + 6, W2[8], 0, 1)} />
      {tiles}
    </g>
  );
};

// ---------- shot 3: the bots
const BG = {cols: 6, rows: 7, sx: 150, sy: 128, cy: 930};
const Shot3: React.FC<{g: number}> = ({g}) => {
  const L = g - s3;
  const bots: React.ReactNode[] = [];
  for (let j = 0; j < BG.rows; j++) for (let i = 0; i < BG.cols; i++) {
    const x = 540 + (i - (BG.cols - 1) / 2) * BG.sx, y = BG.cy + (j - (BG.rows - 1) / 2) * BG.sy;
    const app = sp(L - j * 2 - i, {damping: 14, stiffness: 240});
    const lit = g >= W3[6] - 4 + j * 2 ? 1 : 0;
    bots.push(<Bot key={`${i}-${j}`} x={x} y={y} s={1.0 * app} lit={lit} t={g + i * 7 + j * 3} />);
  }
  const lab = sp(g - (W3[4] - 4), {damping: 12, stiffness: 220});
  return (
    <g>
      {bots}
      {lab > 0.01 ? (
        <g transform={`translate(540 440) scale(${lab})`}>
          <rect x={-420} y={-56} width={840} height={112} rx={24} fill={CUT.scan} opacity={0.94} />
          <text y={22} textAnchor="middle" fontFamily={ANTON} fontSize={64} letterSpacing={2} fill={C.cream}>UP TO <tspan fill={C.gold}>10,000</tspan> BOTS</text>
        </g>
      ) : null}
    </g>
  );
};

// ---------- shot 4: tiny royalties, spread thin; the suspicion meter never moves
const B4: Pt[] = [0, 1, 2, 3, 4].map((k) => [150, 640 + k * 150] as Pt);
const T4: Pt[] = Array.from({length: 20}, (_, k) => [470 + (k % 4) * 140, 600 + Math.floor(k / 4) * 125] as Pt);
const Shot4: React.FC<{g: number}> = ({g}) => {
  const L = g - s4;
  const wireP = lerp(g, s4, s4 + 18, 0, 1);
  const flow = g >= W4[2] - 4; // coins start on "paid"
  const meterIn = sp(g - (W4[6] - 6), {damping: 13, stiffness: 220});
  const noticed = lerp(g, W4[10] - 2, W4[10] + 8, 0, 1);
  const coins: React.ReactNode[] = [];
  if (flow) for (let k = 0; k < T4.length; k++) {
    const ph = ((g - W4[2] + k * 7) % 40) / 40;
    const [x0, y0] = T4[k];
    const x = x0 + (FOLD[0] - x0) * ph, y = y0 + (FOLD[1] + 40 - y0) * ph;
    coins.push(<circle key={k} cx={x} cy={y} r={9} fill={C.gold} opacity={0.4 + 0.6 * (1 - ph)} />);
  }
  return (
    <g>
      {B4.map(([bx, by], i) => T4.filter((_, k) => (k + i) % 5 < 2).map(([tx, ty], k) => (
        <line key={`${i}-${k}`} x1={bx + 40} y1={by} x2={bx + 40 + (tx - 50 - bx - 40) * wireP} y2={by + (ty - by) * wireP} stroke={C.mid} strokeWidth={2} opacity={0.5} />
      )))}
      {B4.map(([x, y], i) => <Bot key={i} x={x} y={y} s={0.8} lit={1} t={g + i * 5} />)}
      {T4.map(([x, y], k) => (
        <g key={k}>
          <SongTile x={x} y={y} s={0.7} k={k + 60} />
          <rect x={x - 34} y={y + 44} width={68} height={8} rx={4} fill={CUT.scan} />
          <rect x={x - 34} y={y + 44} width={6 + 4 * Math.abs(Math.sin(k + L * 0.1))} height={8} rx={4} fill={C.gold} />
        </g>
      ))}
      {coins}
      <Folder x={FOLD[0]} y={FOLD[1] + 60} s={0.8} glow={flow ? 0.6 : 0} />
      {meterIn > 0.01 ? (
        <g transform={`translate(540 450) scale(${meterIn})`}>
          <text x={-400} y={-30} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={6} fill={C.mid}>SUSPICION</text>
          <rect x={-400} y={-10} width={800} height={40} rx={20} fill={CUT.scan} stroke={C.mid} strokeWidth={3} />
          <rect x={-396} y={-6} width={60 + 6 * Math.sin(L * 0.3)} height={32} rx={16} fill={C.mid} />
          <text x={-400} y={70} fontFamily={FONT} fontWeight={600} fontSize={26} fill={C.dim}>LOW</text>
          <text x={400} y={70} textAnchor="end" fontFamily={FONT} fontWeight={600} fontSize={26} fill={C.dim}>HIGH</text>
          {noticed > 0.01 ? <text x={0} y={78} textAnchor="middle" fontFamily={ANTON} fontSize={50} letterSpacing={3} fill={C.gold} opacity={noticed}>NOBODY NOTICED</text> : null}
        </g>
      ) : null}
    </g>
  );
};

// ---------- shot 5: millions; caught
const Shot5: React.FC<{g: number}> = ({g}) => {
  const L = g - s5;
  const stack = lerp(g, s5, W5[7] + 6, 0, 1, Easing.out(Easing.cubic));
  const n = Math.round(13 * stack); // short enough that the CAUGHT stamp sits clear above it
  const cnt = lerp(g, s5, W5[8] + 4, 0, 1, Easing.in(Easing.quad));
  const caught = sp(g - (W5[5] - 1), {damping: 11, stiffness: 260});
  const sh = shakeAt(g, W5[5] + 2, 6, 12);
  return (
    <g transform={`translate(${sh[0]} ${sh[1]})`}>
      <g transform="translate(540 480)">
        <text textAnchor="middle" y={30} fontFamily={ANTON} fontSize={130} letterSpacing={2} fill={C.gold}>${(cnt >= 1 ? 10000000 : Math.floor(1e7 * cnt)).toLocaleString('en-US')}</text>
        <text textAnchor="middle" y={92} fontFamily={FONT} fontWeight={600} fontSize={32} fill={C.dim}>in royalties, according to US prosecutors</text>
      </g>
      <g transform={`translate(540 ${1250 + (1 - Math.min(1, L / 8)) * 60})`}>
        <ellipse cx={0} cy={40} rx={230} ry={50} fill="#000" opacity={0.4} style={{filter: 'blur(14px)'}} />
        {Array.from({length: n}, (_, i) => (
          <g key={i} transform={`translate(${Math.sin(i * 2.3) * 6} ${-i * 26})`}>
            <ellipse cx={0} cy={14} rx={190} ry={46} fill={C.goldD} />
            <rect x={-190} y={-12} width={380} height={26} fill={C.goldD} />
            <ellipse cx={0} cy={-12} rx={190} ry={46} fill={C.gold} stroke={C.goldL} strokeWidth={3} />
          </g>
        ))}
      </g>
      <g transform="translate(540 790)"><Stamp text="CAUGHT" p={caught} size={110} /></g>
    </g>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(1, ['*One sentence*', 'typed into', 'an *AI music app*', 'makes a finished song', 'in *under a minute*.'], SHOTS.base),
  ...wordCaps(2, ['So *one man*', 'in America', 'got *hundreds of thousands*', 'of them.'], SHOTS.base),
  ...wordCaps(3, ['He had thousands', 'of *bot accounts*', 'play them *on repeat*.'], SHOTS.base),
  ...wordCaps(4, ['Every play paid', 'a *tiny royalty*,', 'spread *so thin*', 'that *nobody noticed*.'], SHOTS.base),
  ...wordCaps(5, ['By the time', 'he was *caught*,', "he'd made *millions*."], SHOTS.base),
];

const CUES: Cue[] = [
  [W1[1] - 4, 'lib/laptop-scissor-keyboard-typed-word-01', 0.55], // the prompt types
  [W1[8] - 2, 'lib/menu-item-snaps-into-a-slot-01', 0.5], // GENERATE
  [W1[14] - 2, 'lib/phone-notification-pop-01', 0.5], // the song is ready
  [W2[5] - 4, 'lib/cards-dealt-onto-a-wooden-counter-01', 0.5], // the wall pours into one folder
  [s3 + 2, 'lib/power-core-spool-up-01', 0.6], // the bots switch on
  [W4[2] - 4, 'lib/coin-counter-count-batch-01', 0.35], // tiny royalties trickle in
  [W5[5] - 1, 'lib/journal-objective-stamped-complete-01', 0.55], // CAUGHT
];

export const Block1: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <Whip id="e4b1a" g={g} a={0} b={s2} first><Shot1 g={g} /></Whip>
          <Whip id="e4b1b" g={g} a={s2} b={s3}><Shot2 g={g} /></Whip>
          <Whip id="e4b1c" g={g} a={s3} b={s4}><Shot3 g={g} /></Whip>
          <Whip id="e4b1d" g={g} a={s4} b={s5}><Shot4 g={g} /></Whip>
          <Whip id="e4b1e" g={g} a={s5} b={end} last><Shot5 g={g} /></Whip>
        </svg>
      </AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK1_FRAMES = end;
