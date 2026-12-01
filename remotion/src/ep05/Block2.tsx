// Ep05 block 2: lines 4-6. Inside the new lock: the grid, 768 dimensions, the quantum computer gets lost, your browser.
// L4 "It hides your key near a point on a grid. In two dimensions, finding that point is easy."
// L5 "But this grid has seven hundred and sixty-eight dimensions. Every way you turn, there are hundreds more."
// L6 "Even quantum computers get lost in there. That's why your browser already uses it."
import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {Captions, Cap, Cue, FONT, lerp, Sfx} from '../Parts';
import {ANTON} from '../fonts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {BR, BrightBg, Chip, DotGrid, inOut, Key, Padlock, QChip, Tick} from './kit';

export const SHOTS = shotsFrom(4, 6);
const {s4, s5, s6, end} = SHOTS;
const W4 = wordsOf(4, SHOTS.base), W5 = wordsOf(5, SHOTS.base), W6 = wordsOf(6, SHOTS.base);
const KEY = W4[3], NEAR = W4[4], GRID = W4[9], TWO = W4[11], FINDING = W4[13], EASY = W4[17];
const SEVEN = W5[4], DIMS = W5[8], EVERY = W5[9], HUNDREDS = W5[15];
const QUANTUM = W6[1], LOST = W6[4], BROWSER = W6[10], USES = W6[12];
const sp = (f: number, cfg = {damping: 12, stiffness: 220}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

const C0: [number, number] = [540, 900];
const D = 130, N = 7;
const KEY_AT: [number, number] = [C0[0] + 0.62 * D, C0[1] - 0.38 * D]; // off the lattice, nearest dot = (C0.x + D, C0.y)
const NEAREST: [number, number] = [C0[0] + D, C0[1]];

// fanned copies of the grid: each one a flat sheet of dots tilted into another direction, like a fanned deck
const SHEETS = 14;
const Fan: React.FC<{k: number; n: number; o: number}> = ({k, n, o}) => {
  const items: React.ReactNode[] = [];
  const W = 560, H = 560;
  for (let i = n - 1; i >= 0; i--) {
    const p = Math.min(1, Math.max(0, k - i));
    if (p <= 0) continue;
    const ang = -78 + (i * 156) / (n - 1); // spread over a half-turn
    const flat = 0.32 + 0.18 * ((i * 7) % 3) / 2; // seen at slightly different tilts
    const pop = 0.85 + 0.15 * p;
    items.push(
      <g key={i} transform={`translate(${C0[0]} ${C0[1]}) rotate(${ang * p}) scale(${pop}, ${flat * pop})`} opacity={0.55 * p + 0.15}>
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={30} fill={BR.panel} fillOpacity={0.55} stroke={i % 3 === 0 ? BR.amber : BR.sub} strokeWidth={i % 3 === 0 ? 6 : 4} />
        <DotGrid cx={0} cy={0} n={5} d={110} ink={BR.ink} r={9} />
      </g>,
    );
  }
  return <g opacity={o}>{items}</g>;
};

const Browser: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-400} y={-260} width={800} height={520} rx={28} fill={BR.panel} stroke={BR.edge} strokeWidth={6} />
    <rect x={-400} y={-260} width={800} height={86} rx={28} fill={BR.soft} />
    {[-360, -326, -292].map((cx, i) => <circle key={i} cx={cx} cy={-217} r={10} fill={['#E5533D', '#E09400', '#5FAE55'][i]} />)}
    <rect x={-250} y={-240} width={590} height={46} rx={23} fill={BR.panel} stroke={BR.edge} strokeWidth={3} />
    <g transform="translate(-222 -217) scale(0.09)"><Padlock x={0} y={0} /></g>
    <text x={-190} y={-206} fontFamily={FONT} fontWeight={600} fontSize={26} fill={BR.sub}>https://yourbank.com</text>
    <text y={-40} textAnchor="middle" fontFamily={ANTON} fontSize={70} letterSpacing={3} fill={BR.ink}>YOUR BANK</text>
    <rect x={-240} y={20} width={480} height={56} rx={14} fill={BR.soft} />
    <rect x={-240} y={100} width={480} height={56} rx={14} fill={BR.amber} />
    <text y={138} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#FFFFFF">Log in</text>
  </g>
);

const Scene: React.FC<{g: number}> = ({g}) => {
  // line 4
  const gridIn = lerp(g, s4 - 2, s4 + 14, 0, 1, inOut);
  const keyIn = sp(g - (KEY - 4));
  const nearP = lerp(g, NEAR, GRID, 0, 1);
  const axes = lerp(g, TWO - 4, TWO + 10, 0, 1);
  const snap = sp(g - (FINDING + 4), {damping: 10, stiffness: 260});
  const tick = lerp(g, EASY - 4, EASY + 6, 0, 1);
  const l4out = 1 - lerp(g, s5 - 2, s5 + 10, 0, 1);
  // line 5
  const fanK = lerp(g, s5, DIMS + 6, 0, SHEETS, (t) => t);
  const dims = Math.round(lerp(g, SEVEN - 4, DIMS + 4, 2, 768, (t) => t * t));
  const rays = lerp(g, EVERY - 2, HUNDREDS + 10, 0, 1);
  const fanOut = 1 - lerp(g, BROWSER - 8, BROWSER + 6, 0, 1);
  // line 6: the quantum computer wanders and gets lost
  const qIn = lerp(g, QUANTUM - 6, QUANTUM + 6, 0, 1);
  const wander = Math.max(0, g - (QUANTUM - 6));
  const qx = C0[0] + 220 * Math.sin(wander / 11) * Math.cos(wander / 23), qy = C0[1] - 60 + 160 * Math.sin(wander / 17);
  const browserIn = sp(g - (BROWSER - 6), {damping: 13, stiffness: 200});
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        {/* the lock face we zoomed into: a dark panel behind the grid */}
        <g opacity={gridIn * fanOut}>
          <rect x={60} y={420} width={960} height={960} rx={60} fill={BR.panel} stroke={BR.edge} strokeWidth={6} />
        </g>
        <g opacity={gridIn * l4out}>
          <DotGrid cx={C0[0]} cy={C0[1]} n={N} d={D} ink={BR.ink} r={9} />
          {axes > 0 ? (
            <g opacity={axes} fill="none" stroke={BR.sub} strokeWidth={6} strokeLinecap="round">
              <path d={`M 120 1320 L ${120 + 300 * axes} 1320`} /><path d={`M 120 1320 L 120 ${1320 - 300 * axes}`} />
              <text x={440} y={1330} fontFamily={FONT} fontWeight={700} fontSize={30} fill={BR.sub} stroke="none">x</text>
              <text x={110} y={995} fontFamily={FONT} fontWeight={700} fontSize={30} fill={BR.sub} stroke="none">y</text>
            </g>
          ) : null}
          {nearP > 0 ? <line x1={KEY_AT[0]} y1={KEY_AT[1]} x2={KEY_AT[0] + (NEAREST[0] - KEY_AT[0]) * nearP} y2={KEY_AT[1] + (NEAREST[1] - KEY_AT[1]) * nearP} stroke={BR.amber} strokeWidth={5} strokeDasharray="12 10" /> : null}
          {snap > 0 ? <circle cx={NEAREST[0]} cy={NEAREST[1]} r={34 + 30 * (1 - Math.min(1, snap))} fill="none" stroke={BR.amber} strokeWidth={8} opacity={Math.min(1, snap)} /> : null}
          <Key x={KEY_AT[0]} y={KEY_AT[1]} s={0.55 * keyIn} glow={keyIn} o={keyIn} />
          <Tick x={860} y={560} p={tick} label="EASY" />
        </g>
        <g opacity={fanOut}>
          {g >= s5 - 2 ? <Fan k={fanK} n={SHEETS} o={1} /> : null}
          {rays > 0 ? Array.from({length: 28}).map((_, i) => {
            const p = Math.min(1, Math.max(0, rays * 28 - i));
            if (p <= 0) return null;
            const a = (i * 137.5 * Math.PI) / 180, r0 = 70, r1 = 70 + 380 * p;
            return <line key={i} x1={C0[0] + Math.cos(a) * r0} y1={C0[1] + Math.sin(a) * r0} x2={C0[0] + Math.cos(a) * r1} y2={C0[1] + Math.sin(a) * r1} stroke={BR.amber} strokeWidth={5} strokeLinecap="round" opacity={0.8} />;
          }) : null}
          {g >= SEVEN - 6 ? (
            <g transform="translate(540 560)" opacity={lerp(g, SEVEN - 6, SEVEN, 0, 1)}>
              <text textAnchor="middle" fontFamily={ANTON} fontSize={150} fill={BR.ink} style={{fontVariantNumeric: 'tabular-nums'}}>{dims}</text>
              <text y={58} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={6} fill={BR.sub}>DIMENSIONS</text>
            </g>
          ) : null}
          {qIn > 0 ? (<g><circle cx={qx} cy={qy - 40} r={150 * qIn} fill={BR.panel} opacity={0.92} stroke={BR.edge} strokeWidth={4} /><QChip x={qx} y={qy - 150} s={0.62 * qIn} o={qIn} t={g} label={false} /></g>) : null}
          {g >= LOST - 4 ? [0, 1, 2].map((i) => {
            const p = sp(g - (LOST - 4 + i * 5));
            return <text key={i} x={[350, 760, 600][i]} y={[1010, 820, 1200][i]} textAnchor="middle" fontFamily={ANTON} fontSize={110 * p} fill={BR.amber}>?</text>;
          }) : null}
        </g>
        {browserIn > 0 ? <Browser x={540} y={900 + (1 - browserIn) * 900} s={1} /> : null}
        <Chip x={540} y={1260} text="Default in Chrome since Nov 2024" o={lerp(g, USES - 4, USES + 6, 0, 1)} size={32} />
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(4, ['It hides your *key*', '*near* a point', 'on a grid.', 'In *two dimensions*,', 'finding that point', 'is *easy*.'], SHOTS.base),
  ...wordCaps(5, ['But this grid has', '*seven hundred*', 'and *sixty-eight*', 'dimensions.', 'Every way you turn,', 'there are *hundreds* more.'], SHOTS.base),
  ...wordCaps(6, ['Even *quantum computers*', 'get *lost* in there.', "That's why", 'your *browser*', 'already uses it.'], SHOTS.base),
];

const CUES: Cue[] = [
  [s4, 'lib/tracing-paper-match-cut-01', 0.5], // into the lock face
  [KEY - 4, 'lib/map-table-marker-plant-01', 0.5],
  [FINDING + 4, 'lib/scanner-focus-acquired-01', 0.5],
  [EASY - 4, 'lib/menu-confirm-pluck-01', 0.5],
  [s5, 'lib/paper-cutaway-split-view-slide-01', 0.45],
  [SEVEN - 4, 'lib/data-visualization-rising-accent-02', 0.5],
  [EVERY - 2, 'lib/energy-blade-ignite-01', 0.35],
  [QUANTUM - 6, 'lib/power-core-spool-up-02', 0.4],
  [LOST - 4, 'lib/scanner-partial-detection-01', 0.45],
  [BROWSER - 6, 'lib/glass-edge-title-rise-01', 0.45],
];

export const Block2: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <BrightBg g={g} window={0} />
      <Scene g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK2_FRAMES = end;
