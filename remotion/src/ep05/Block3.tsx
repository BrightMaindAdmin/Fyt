// Ep05 block 3: lines 7-12. The news, the review, the numbers, the payoff, the loop back to frame 0.
// L7 "On the thirtieth of November, a research version of Claude found a quantum shortcut through grids like this."
// L8 "Outside cryptographers checked it. The shortcut is real. But even its authors call it galactic."
// L9 "Even against the smallest version of this lock, it needs far more than two to the power of a thousand steps.
//     That's a number about three hundred digits long."
// L10 "All the atoms in the universe make a number about eighty digits long."
// L11 "So your messages are safe. But an AI just found new maths inside the lock itself."
// L12 "A crack nobody can use. Found by a machine."
import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {Captions, Cap, Cue, FONT, lerp, Sfx, Stamp} from '../Parts';
import {ANTON} from '../fonts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {BR, BrightBg, Chip, DigitBlock, DotGrid, inOut, PaperStack, Padlock, Phone, PHONE, Tick} from './kit';

export const SHOTS = shotsFrom(7, 12);
const {s7, s8, s9, s10, s11, s12, end} = SHOTS;
const W7 = wordsOf(7, SHOTS.base), W8 = wordsOf(8, SHOTS.base), W9 = wordsOf(9, SHOTS.base), W10 = wordsOf(10, SHOTS.base), W11 = wordsOf(11, SHOTS.base), W12 = wordsOf(12, SHOTS.base);
const THIRTIETH = W7[2], RESEARCH = W7[6], SHORTCUT = W7[13];
const CHECKED = W8[2], REAL = W8[7], GALACTIC = W8[14];
const SMALLEST = W9[3], TWO = W9[13], NUMBER = W9[23], DIGITS = W9[27];
const ATOMS = W10[2], EIGHTY = W10[10];
const SAFE = W11[4], NEW = W11[10], INSIDE = W11[12];
const CRACK = W12[1], MACHINE = W12[8];
const sp = (f: number, cfg = {damping: 12, stiffness: 220}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const between = (g: number, a: number, b: number, fi = 8, fo = 8) => Math.min(lerp(g, a - fi, a, 0, 1), 1 - lerp(g, b - fo, b, 0, 1));

const GridStack: React.FC<{cx: number; cy: number; o: number; s?: number}> = ({cx, cy, o, s = 1}) => (
  <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
    {Array.from({length: 7}).map((_, i) => (
      <g key={i} transform={`translate(${cx} ${cy}) rotate(${i * 26}) scale(1, ${0.45 + 0.08 * i}) translate(${-cx} ${-cy})`} opacity={0.35}>
        <DotGrid cx={cx} cy={cy} n={7} d={90} ink={BR.ink} r={6} />
      </g>
    ))}
  </g>
);

const Screen: React.FC = () => (
  <g>
    <text x={PHONE.sw / 2} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={BR.sub}>Messages</text>
    <rect x={30} y={120} width={220} height={54} rx={27} fill={BR.soft} />
    <rect x={PHONE.sw - 210} y={190} width={180} height={54} rx={27} fill={BR.amber} opacity={0.9} />
    <rect x={30} y={650} width={240} height={54} rx={27} fill={BR.soft} />
    <rect x={PHONE.sw - 190} y={720} width={160} height={54} rx={27} fill={BR.amber} opacity={0.9} />
  </g>
);

const Scene: React.FC<{g: number}> = ({g}) => {
  // ---- line 7
  const l7 = between(g, s7, s8 + 4, 6, 10);
  const date = sp(g - (THIRTIETH - 4));
  const paper = lerp(g, RESEARCH - 8, RESEARCH + 4, 0, 1, (t) => t * t);
  const toCorner = lerp(g, SHORTCUT - 10, SHORTCUT + 6, 0, 1, inOut);
  const stackIn = lerp(g, SHORTCUT - 8, SHORTCUT + 4, 0, 1);
  const path = lerp(g, SHORTCUT - 2, SHORTCUT + 16, 0, 1, inOut);
  // ---- line 8
  const ticks = [0, 1, 2].map((i) => lerp(g, CHECKED - 6 + i * 5, CHECKED + 4 + i * 5, 0, 1));
  const realPulse = g >= REAL - 2 ? Math.exp(-(g - (REAL - 2)) / 8) : 0;
  const stamp = lerp(g, GALACTIC - 3, GALACTIC + 5, 0, 1);
  const l78 = between(g, s7, s9 + 2, 6, 10);
  // ---- lines 9-10
  const l910 = between(g, s9 - 2, s11 + 2, 6, 10);
  const small = sp(g - (SMALLEST - 4));
  const pow = sp(g - (TWO - 4), {damping: 11, stiffness: 240});
  const wall = lerp(g, NUMBER - 10, DIGITS + 8, 0, 302, (t) => t * (0.6 + 0.4 * t));
  const atoms = lerp(g, ATOMS - 4, EIGHTY + 6, 0, 81);
  // ---- lines 11-12
  const l1112 = lerp(g, s11 - 4, s11 + 10, 0, 1, inOut);
  const safeTick = lerp(g, SAFE - 4, SAFE + 6, 0, 1);
  const push = lerp(g, NEW - 8, INSIDE + 10, 0, 1, inOut);
  const hair = lerp(g, NEW - 2, INSIDE + 6, 0, 1);
  const loopCrack = lerp(g, CRACK - 4, end - 6, 0, 0.22); // the last frames match frame 0 (crack starting to spread)
  const tag = lerp(g, MACHINE - 8, MACHINE + 4, 0, 1);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        {/* line 7: date + paper stack, then the shortcut through the grids */}
        <g opacity={l7}>
          <Chip x={540} y={520} text="30 NOV 2026" s={0.6 + 0.4 * date} o={Math.min(1, date) * (1 - toCorner)} size={52} dark />
          <g transform={`translate(${-250 * toCorner} ${-420 * toCorner}) scale(${1 - 0.45 * toCorner})`} style={{transformOrigin: '540px 1150px'}}>
            <PaperStack x={540} y={1150} drop={paper} label="283 PAGES" sub="lead paper · a research version of Claude" />
          </g>
        </g>
        <g opacity={l78}>
          {stackIn > 0 ? <GridStack cx={540} cy={1000} o={stackIn} /> : null}
          {path > 0 ? (
            <g>
              <path d="M 120 1180 C 380 1060, 700 940, 960 820" fill="none" stroke={BR.amberL} strokeWidth={30 + 20 * realPulse} opacity={0.35} strokeDasharray={1000} strokeDashoffset={1000 * (1 - path)} style={{filter: 'blur(6px)'}} />
              <path d="M 120 1180 C 380 1060, 700 940, 960 820" fill="none" stroke={BR.amber} strokeWidth={12} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - path)} />
            </g>
          ) : null}
          {g >= s8 - 4 ? (
            <g>
              {ticks.map((p, i) => <Tick key={i} x={300 + i * 240} y={560} p={p} />)}
              <Chip x={540} y={700} text="Checked by outside cryptographers" o={ticks[2]} size={30} />
            </g>
          ) : null}
          {stamp > 0 ? <g transform="translate(540 1000)"><Stamp text="GALACTIC" p={stamp} rot={-8} size={110} /></g> : null}
        </g>
        {/* lines 9-10: the numbers */}
        {l910 > 0 ? (
          <g opacity={l910}>
            {(() => { const m = lerp(g, TWO - 8, TWO + 6, 0, 1, inOut); const x = 540 + 330 * m, y = 900 - 360 * m, k = (0.8 - 0.52 * m) * Math.min(1, small);
              return (<g><g transform={`translate(${x} ${y}) scale(${k})`}><Padlock x={0} y={0} /></g>
                <Chip x={x} y={y + 380 * k + 40 * (1 - m)} text="the smallest version" o={Math.min(1, small)} size={34 - 8 * m} /></g>); })()}
            <g transform={`translate(330 610) scale(${Math.min(1.15, pow)})`} opacity={Math.min(1, pow)}>
              <text textAnchor="middle" fontFamily={ANTON} fontSize={170} fill={BR.ink}>2</text>
              <text x={150} y={-80} textAnchor="middle" fontFamily={ANTON} fontSize={86} fill={BR.amber}>1000</text>
              <text x={20} y={56} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill={BR.sub}>STEPS, AT LEAST</text>
            </g>
            {wall > 0 ? (
              <g>
                <DigitBlock x={80} y={760} n={302} shown={wall} per={34} size={44} col={BR.ink} hotN={12} />
                <text x={1000} y={1240} textAnchor="end" fontFamily={ANTON} fontSize={56} fill={BR.amber} opacity={wall > 0 && wall < 302 ? 1 : 0} style={{fontVariantNumeric: 'tabular-nums'}}>{Math.round(wall)} digits</text>
                <text x={80} y={1235} fontFamily={FONT} fontWeight={700} fontSize={34} fill={BR.sub} opacity={wall > 290 ? 1 : 0}>about 300 digits long</text>
              </g>
            ) : null}
            {atoms > 0 ? (
              <g>
                <text x={80} y={1290} fontFamily={ANTON} fontSize={46} letterSpacing={2} fill={BR.amberD}>ALL THE ATOMS IN THE UNIVERSE</text>
                <DigitBlock x={80} y={1342} n={81} shown={atoms} per={34} size={44} col={BR.amber} hot={BR.amberD} hotN={8} />
              </g>
            ) : null}
          </g>
        ) : null}
        {/* lines 11-12: back to the phone, safe; push into the lock: the hairline crack; loop */}
        {l1112 > 0 ? (
          <g opacity={l1112}>
            <g transform={`translate(540 900) scale(${1 + 0.9 * push}) translate(-540 ${-900 + 260 * push})`}>
              <Phone x={540} y={900} s={0.95}>
                <Screen />
                <g transform={`translate(${PHONE.sw / 2} ${PHONE.sh / 2 + 30}) scale(0.7)`}>
                  <Padlock x={0} y={0} hair={hair * (1 - loopCrack * 4)} crack={loopCrack} />
                </g>
              </Phone>
            </g>
            <Tick x={860} y={560} p={safeTick * (1 - push)} label="SAFE" />
            <Chip x={540} y={440} text="found by a research version of Claude" o={tag} size={32} />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(7, ['On the *thirtieth*', 'of November,', 'a *research version*', 'of Claude found', 'a quantum *shortcut*', 'through grids', 'like this.'], SHOTS.base),
  ...wordCaps(8, ['Outside cryptographers', '*checked* it.', 'The shortcut', 'is *real*.', 'But even its authors', 'call it *galactic*.'], SHOTS.base),
  ...wordCaps(9, ['Even against', 'the *smallest* version', 'of this lock,', 'it needs far more', 'than *two*', 'to the power', 'of a *thousand*', 'steps.', "That's a number", 'about *three hundred*', 'digits long.'], SHOTS.base),
  ...wordCaps(10, ['All the *atoms*', 'in the universe', 'make a number', 'about *eighty*', 'digits long.'], SHOTS.base),
  ...wordCaps(11, ['So your messages', 'are *safe*.', 'But an AI', 'just found', '*new maths*', 'inside the lock itself.'], SHOTS.base),
  ...wordCaps(12, ['A *crack*', 'nobody can use.', 'Found by', 'a *machine*.'], SHOTS.base),
];

const CUES: Cue[] = [
  [THIRTIETH - 4, 'lib/cinematic-chapter-card-thump-01', 0.5],
  [RESEARCH - 2, 'lib/cards-dealt-onto-a-wooden-counter-01', 0.6], // the paper stack lands
  [SHORTCUT - 2, 'lib/pulse-laser-burst-02', 0.45],
  [CHECKED - 6, 'lib/journal-objective-stamped-complete-02', 0.4],
  [CHECKED + 4, 'lib/journal-objective-stamped-complete-03', 0.4],
  [GALACTIC - 3, 'lib/journal-objective-stamped-complete-01', 0.6],
  [SMALLEST - 4, 'lib/inventory-slot-soft-snap-01', 0.4],
  [TWO - 4, 'lib/clean-title-reveal-with-soft-hit-01', 0.5],
  [NUMBER - 6, 'lib/coin-counter-count-batch-02', 0.45],
  [ATOMS - 4, 'lib/data-visualization-rising-accent-03', 0.45],
  [s11 - 4, 'lib/short-zoom-out-whoosh-03', 0.4],
  [SAFE - 4, 'lib/heavy-cabinet-closes-on-a-latch-02', 0.45],
  [NEW - 2, 'lib/healing-spell-bloom-01', 0.35],
  [CRACK - 2, 'lib/armor-break-dry-crack-and-scrape-01', 0.45],
];

export const Block3: React.FC = () => {
  const g = useCurrentFrame();
  const tableBack = lerp(g, s11 - 4, s11 + 10, 0, 1);
  return (
    <AbsoluteFill>
      <BrightBg g={g} window={0} table={Math.max(0.0, tableBack)} />
      <Scene g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK3_FRAMES = end;
void s10; void s12;
