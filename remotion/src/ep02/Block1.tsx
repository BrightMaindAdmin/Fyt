// Ep02 block 1: Act 1, lines 1-9 ("nobody wrote it ... nobody can say what most of those numbers actually do").
// Three connected scenes: (A) the code panel: empty chatbot file, then a normal app's rules typing in, struck through,
// and a seed that bursts into branching wires on "grown"; (B) the number grid: random numbers zoom out to a sea on
// "billions", text feeds in, a guess is stamped WRONG, a ripple nudges every number, sentences stream through;
// (C) write/chat/code tiles pop out, then one number gets a "???" tag and every number turns out to have one.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {ChatBubble, CodePanel, Grow, growTips, gridVal, NumberGrid, Ripple} from '../ai';
import {Background, C, Captions, Cap, Cue, FONT, lerp, Packet, Sfx, shakeAt, Stamp, Wire} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';

export const SHOTS = shotsFrom(1, 9);
const {s1, s2, s3, s4, s5, s6, s7, s8, s9, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W1 = w(1), W2 = w(2), W3 = w(3), W4 = w(4), W5 = w(5), W6 = w(6), W7 = w(7), W8 = w(8), W9 = w(9);
const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

// ---------- scene A: the code panel
const RULES = ['when card is tapped:', '  ask the chip for its code', '  check the code with the bank', '  if approved: beep', '  else: show DECLINED'];
const RULE_CHARS = RULES.reduce((a, l) => a + l.length, 0);
const STRIKE = W3[1]; // "isn't"
const GROWN = W3[4]; // "grown"
const GC = {x: 540, y: 940}, COLS = 26, ROWS = 44, PW = 120, PH = 64;
// ---------- handover: each outermost branch tip sprouts a number, then the numbers fly into the grid's first cells
const M0 = s4 - 4, M1 = s4 + 12;
const TIPS = growTips(5, 7, 6, 118);
// grid cells visible at the grid's opening zoom (1.5), nearest the centre first, matched to tips by angle
const handover = (() => {
  const cells: {i: number; j: number; x: number; y: number}[] = [];
  for (let j = 0; j < 44; j++) for (let i = 0; i < 26; i++) {
    const x = 540 + (i - 12.5) * 120 * 1.5, y = 930 + (j - 21.5) * 64 * 1.5;
    if (x > 40 && x < 1040 && y > 120 && y < 1380) cells.push({i, j, x, y});
  }
  const n = Math.min(cells.length, TIPS.length);
  const ang = (x: number, y: number) => Math.atan2(y, x);
  const all = TIPS.map(([x, y], k) => ({k, a: ang(x, y)})).sort((a, b) => a.a - b.a);
  const tips = Array.from({length: n}, (_, q) => all[Math.floor((q * all.length) / n)]); // spread evenly round the tree
  const pick = cells.sort((a, b) => Math.hypot(a.x - 540, a.y - 930) - Math.hypot(b.x - 540, b.y - 930)).slice(0, n)
    .map((c) => ({...c, a: ang(c.x - 540, c.y - 930)})).sort((a, b) => a.a - b.a);
  return tips.map((t, q) => ({tip: TIPS[t.k], cell: pick[q]}));
})();
const TipsToGrid: React.FC<{g: number; m: number; sc: number}> = ({g, m, sc}) => {
  const appear = lerp(g, M0 - 8, M0 + 2, 0, 1);
  const rest = lerp(m, 0.55, 1, 0, 1); // the rest of the grid fades in underneath, static values, same layout as the grid scene
  return (
    <g>
      {rest > 0 ? (
        <g opacity={rest} transform="translate(540 930) scale(1.5) translate(-540 -940)">
          <NumberGrid cx={GC.x} cy={GC.y} cols={COLS} rows={ROWS} pw={PW} ph={PH} g={g} zoom={1.5} />
        </g>
      ) : null}
      <defs><linearGradient id="capfade0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CUT.page} stopOpacity={0} /><stop offset="0.45" stopColor={CUT.page} stopOpacity={0.85} /><stop offset="1" stopColor={CUT.page} stopOpacity={0.9} /></linearGradient></defs>
      <rect x={0} y={1360} width={1080} height={560} fill="url(#capfade0)" opacity={rest} />
      {handover.map(({tip, cell}, k) => {
        const tx = 540 + tip[0] * sc, ty = 940 + tip[1] * sc;
        const e = Math.max(0, Math.min(1, m * 1.3 - (k % 7) * 0.05));
        const x = tx + (cell.x - tx) * e, y = ty + (cell.y - ty) * e;
        const fs = 18 + (51 - 18) * e;
        return (
          <text key={k} x={x} y={y + fs * 0.35} textAnchor="middle" fill={e > 0.6 ? C.cream : C.goldL} opacity={appear * (0.55 + 0.45 * (1 - e * 0.2))}
            fontFamily={FONT} fontWeight={600} fontSize={fs} style={{fontVariantNumeric: 'tabular-nums'}}>{gridVal(cell.i, cell.j).toFixed(2)}</text>
        );
      })}
    </g>
  );
};

const SceneA: React.FC<{g: number}> = ({g}) => {
  const inK = sp(g - s1, {damping: 14, stiffness: 200});
  const app = g >= s2;
  const typed = app ? lerp(g, W2[0], W2[5] + 10, 0, RULE_CHARS, (x) => x) : 0;
  const ticks = app ? [W2[6], W2[7], W2[8], W2[8] + 5, W2[8] + 10].filter((f) => g >= f).length : 0;
  const strike = lerp(g, STRIKE - 2, STRIKE + 12, 0, 1);
  const away = lerp(g, GROWN - 16, GROWN - 4, 0, 1, Easing.in(Easing.cubic));
  const growP = lerp(g, GROWN - 6, s4 - 6, 0, 1, Easing.out(Easing.quad));
  const m = lerp(g, M0, M1, 0, 1, inOut); // tips -> grid cells
  const punch = sp(g - GROWN, {damping: 11, stiffness: 240});
  const panelY = 900 + (1 - inK) * 80;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${-1100 * away} 0) translate(540 900) scale(${1 + (g - s1) * 0.0008}) translate(-540 -900)`}>
          <CodePanel x={540} y={panelY} w={900} h={app ? 520 : 420} file={app ? 'payment_app.code' : 'chatbot.code'} lines={app ? RULES : ['']} typed={typed}
            ticks={ticks} strike={strike} t={g} o={Math.min(1, inK * 1.5)}
            footer={app ? 'WRITTEN BY PEOPLE, RULE BY RULE' : '0 LINES WRITTEN BY PEOPLE'} footerP={app ? lerp(g, W2[6], W2[6] + 8, 0, 1) : lerp(g, W1[4], W1[4] + 8, 0, 1)} />
        </g>
        {growP > 0 ? (
          <g transform={`translate(540 940) scale(${0.9 + 0.12 * punch}) translate(-540 -940)`}>
            <g opacity={1 - lerp(g, M0 + 4, M1 - 2, 0, 1)}><Grow x={540} y={940} p={growP} seed={5} roots={7} depth={6} len={118} /></g>
          </g>
        ) : null}
        {g >= M0 - 8 ? <TipsToGrid g={g} m={m} sc={0.9 + 0.12 * punch} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- scene B and C: the number grid (world space; camera below)
const cellXY = (i: number, j: number): [number, number] => [GC.x - ((COLS - 1) * PW) / 2 + i * PW, GC.y - ((ROWS - 1) * PH) / 2 + j * PH];
const FOCUS: [number, number] = [13, 22];
const WRONG = W6[1], RIPPLE0 = W6[3] - 4;
// ripples: one on "every number shifts", then a fast train through line 7
const RIPPLES: Ripple[] = [
  {t0: RIPPLE0, x: GC.x, y: GC.y},
  ...Array.from({length: 7}, (_, k) => ({t0: s7 + 4 + k * 8, x: GC.x + ((k * 377) % 600) - 300, y: GC.y + ((k * 211) % 500) - 250})),
];
const SENTENCES = ['The cat sat on the', 'Water boils at', 'Once upon a', 'The capital of France is', 'To bake bread, first', 'def add(a, b):', 'Dear Sir or', 'In 1969, humans'];

// camera over the grid: zoom (screen px per world px) and focus point, as one continuous move across lines 4-9
const gridCam = (g: number) => {
  let z = 1.5, fx = GC.x, fy = GC.y;
  // line 4: close on a few random numbers, pull out to a sea on "billions"
  z = lerp(g, W4[3] - 6, W4[6] + 6, 1.5, 0.3, inOut);
  // line 5: back in to a working view of the grid
  z = g < s5 ? z : lerp(g, s5, s5 + 16, 0.3, 0.62, inOut);
  // line 9: in on one number on "nobody", back out on "most of those numbers"
  if (g >= s9) {
    const [x, y] = cellXY(...FOCUS);
    const inn = lerp(g, W9[1] - 6, W9[3], 0, 1, inOut), out = lerp(g, W9[5] - 2, W9[8] + 4, 0, 1, inOut);
    z = 0.62 + (2.6 - 0.62) * inn - (2.6 - 0.85) * out; // pull back only far enough that every '?' stays readable
    fx = GC.x + (x - GC.x) * (inn - out * inn);
    fy = GC.y + (y - GC.y) * (inn - out * inn);
  }
  return {z, fx, fy};
};

const STRIP_Y = 470, GUESS_Y = 1330;
const GridScene: React.FC<{g: number}> = ({g}) => {
  const {z, fx, fy} = gridCam(g);
  const scrambleUntil = W4[6] + 4;
  const sh = shakeAt(g, WRONG + 2, 5, 12);
  // line 5: a sentence strip feeds in, a wire runs through the grid, a guess tile pops out
  const stripK = sp(g - W5[0] + 4, {damping: 14, stiffness: 220});
  const wireP = lerp(g, W5[2], W5[5], 0, 1, inOut);
  const guessK = sp(g - W5[5], {damping: 10, stiffness: 260});
  const stamp = lerp(g, WRONG, WRONG + 5, 0, 1, Easing.in(Easing.quad));
  const l56 = g >= s5 && g < s7;
  const stripsOut = lerp(g, s7 - 6, s7 + 2, 1, 0);
  // line 7: sentences stream down through the grid; counter climbs to trillions
  const stream = g >= s7 && g < s8;
  const count = lerp(g, W7[3] - 10, W7[5] + 6, 0, 1, Easing.in(Easing.cubic));
  const counterO = g >= s7 && g < s8 + 12 ? Math.min(1, (g - s7) / 6) * lerp(g, s8, s8 + 12, 1, 0) : 0;
  // line 8: write / chat / code tiles pop out on their words
  const tiles = g >= s8 && g < s9 + 10;
  const tileO = lerp(g, s9 - 2, s9 + 10, 1, 0);
  const q = lerp(g, W9[5], W9[8] + 4, 0, 1);
  const tagK = sp(g - W9[3], {damping: 11, stiffness: 240});
  const wirePts: [number, number][] = [[540, STRIP_Y + 60], [520, 700], [580, 1000], [540, GUESS_Y - 70]];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${sh[0]} ${sh[1]})`}>
          <g transform={`translate(540 930) scale(${z}) translate(${-fx} ${-fy})`}>
            <NumberGrid cx={GC.x} cy={GC.y} cols={COLS} rows={ROWS} pw={PW} ph={PH} g={g} zoom={z} scrambleUntil={scrambleUntil} ripples={RIPPLES} q={q}
              focus={g >= W9[1] - 6 ? FOCUS : null} fade={l56 || stream ? 0.7 : tiles ? 0.75 : 0} />
            {g >= W9[3] && tagK > 0.01 ? (() => {
              const [x, y] = cellXY(...FOCUS);
              return (
                <g transform={`translate(${x + 70} ${y - 42}) scale(${tagK * (1 - q * 0.6)})`}>
                  <rect x={0} y={-30} width={150} height={56} rx={14} fill={C.gold} />
                  <text x={75} y={12} textAnchor="middle" fill={CUT.scan} fontFamily={ANTON} fontSize={42} letterSpacing={6}>???</text>
                </g>
              );
            })() : null}
          </g>
          {/* keep the caption zone calm over the grid */}
          <defs><linearGradient id="capfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CUT.page} stopOpacity={0} /><stop offset="0.45" stopColor={CUT.page} stopOpacity={0.85} /><stop offset="1" stopColor={CUT.page} stopOpacity={0.9} /></linearGradient></defs>
          <rect x={0} y={1360} width={1080} height={560} fill="url(#capfade)" />
          {/* line 5-6 overlay (screen space) */}
          {l56 || (g >= s7 && stripsOut > 0) ? (
            <g opacity={g < s7 ? 1 : stripsOut}>
              <Wire pts={wirePts} p={wireP} flow={g * 3} lit={g >= W5[5] ? 0.8 : 0} w={7} />
              <Packet x={540 - 700 * (1 - stripK)} y={STRIP_Y} w={760} h={110} o={Math.min(1, stripK * 2)}>
                <text x={-340} y={14} fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={46}>The cat sat on the …</text>
              </Packet>
              {guessK > 0.01 ? (
                <g transform={`translate(540 ${GUESS_Y})`}>
                  <Packet x={0} y={0} w={330} h={120} s={guessK} grey={stamp * 0.6}>
                    <text y={18} textAnchor="middle" fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={56}>moon</text>
                  </Packet>
                  <g transform="translate(0 4)"><Stamp text="WRONG" p={stamp} size={92} col={C.red} /></g>
                </g>
              ) : null}
            </g>
          ) : null}
          {/* line 7: streaming sentences */}
          {stream ? SENTENCES.map((t, k) => {
            const t0 = s7 + k * 7, u = (g - t0) / 26;
            if (u < 0 || u > 1) return null;
            return (
              <Packet key={k} x={540 + ((k % 3) - 1) * 180} y={380 + u * 1000} w={30 + t.length * 22} h={80} s={0.9} o={Math.min(1, (1 - u) * 4, u * 6)}>
                <text textAnchor="middle" y={12} fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={34}>{t}</text>
              </Packet>
            );
          }) : null}
          {counterO > 0.01 ? (
            <g transform="translate(540 300)" opacity={counterO}>
              <rect x={-470} y={-90} width={940} height={170} rx={28} fill={CUT.scan} opacity={0.85} />
              <text y={-30} textAnchor="middle" fill={CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={8}>WORDS READ</text>
              <text y={50} textAnchor="middle" fill={C.gold} fontFamily={ANTON} fontSize={84} letterSpacing={2} style={{fontVariantNumeric: 'tabular-nums'}}>
                {count >= 1 ? '15,000,000,000,000' : Math.floor(15e12 * Math.pow(count, 3)).toLocaleString('en-GB')}
              </text>
            </g>
          ) : null}
          {/* line 8: what comes out */}
          {tiles ? (
            <g opacity={tileO}>
              {(() => {
                const kW = sp(g - W8[6] + 2, {damping: 11, stiffness: 260}), kC = sp(g - W8[7] + 2, {damping: 11, stiffness: 260}), kK = sp(g - W8[9] + 2, {damping: 11, stiffness: 260});
                return (
                  <>
                    <g transform={`translate(540 520) scale(${kW})`} opacity={Math.min(1, kW * 2)}>
                      <rect x={-300} y={-110} width={600} height={220} rx={24} fill={C.cream} />
                      <text x={-260} y={-50} fill={CUT.scan} fontFamily={ANTON} fontSize={44}>A SHORT ESSAY</text>
                      {[0, 1, 2].map((k) => <rect key={k} x={-260} y={-20 + k * 38} width={[500, 460, 320][k]} height={14} rx={7} fill={CUT.lo} />)}
                    </g>
                    <ChatBubble x={540} y={900} w={620} size={50} text="Hi! How can I help?" s={kC} tail="right" />
                    <g transform={`translate(540 1250) scale(${kK})`} opacity={Math.min(1, kK * 2)}>
                      <rect x={-300} y={-90} width={600} height={180} rx={24} fill={CUT.scan} stroke={C.cream} strokeWidth={4} />
                      <text x={-260} y={-18} fill={C.gold} fontFamily={FONT} fontWeight={700} fontSize={40}>def hello():</text>
                      <text x={-260} y={40} fill={C.cream} fontFamily={FONT} fontWeight={600} fontSize={40}>    print("hi")</text>
                    </g>
                  </>
                );
              })()}
            </g>
          ) : null}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(1, ["Here's the", '*strange* part:', '*nobody*', 'actually wrote it'], SHOTS.base),
  ...wordCaps(2, ['Normal apps', 'are *coded*', 'by people,', '*rule by rule*'], SHOTS.base),
  ...wordCaps(3, ["AI *isn't* coded", "It's *grown*"], SHOTS.base),
  ...wordCaps(4, ['You start with', '*billions*', 'of random numbers'], SHOTS.base),
  ...wordCaps(5, ['Feed it text,', 'and it *guesses*', 'the next word'], SHOTS.base),
  ...wordCaps(6, ['Every *wrong* guess,', 'every number *shifts*,', 'just a little'], SHOTS.base),
  ...wordCaps(7, ['Do that across', '*trillions* of words,'], SHOTS.base),
  ...wordCaps(8, ['and out comes', 'something that can', '*write*,', '*chat*', 'and *code*'], SHOTS.base),
  ...wordCaps(9, ['But *nobody* can say', 'what most', 'of those *numbers*', 'actually do'], SHOTS.base),
];
// sound pass: Lumina library first (lib/), house kit (el/) only where the library had nothing better
const CUES: Cue[] = [
  [W2[0], 'lib/chiclet-keyboard-typed-word-01', 0.5], // the rules type in
  [W2[3], 'lib/laptop-scissor-keyboard-typed-word-01', 0.45],
  [STRIKE, 'lib/tracing-paper-swipe-right-01', 0.6], // struck through
  [GROWN, 'lib/healing-spell-bloom-01', 0.55], // signature: it's grown
  [W4[3], 'lib/data-visualization-rising-accent-01', 0.5], // billions
  [W5[5], 'lib/menu-confirm-pluck-01', 0.8], // the guess pops out
  [WRONG, 'lib/console-error-buzz-01', 0.55], // WRONG
  [RIPPLE0, 'el/field_on', 0.4], // every number shifts
  [W7[3], 'el/scramble', 0.4], // trillions
  [W9[3], 'lib/scanner-partial-detection-01', 0.55], // ??? 
];

export const Block1: React.FC = () => {
  const g = useCurrentFrame();
  const Scene = g < M1 ? SceneA : GridScene;
  return (
    <AbsoluteFill>
      <Background />
      <Scene g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK1_FRAMES = end;
