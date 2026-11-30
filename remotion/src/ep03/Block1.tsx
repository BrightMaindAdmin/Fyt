// Ep03 block 1: lines 1-4, the contest and the problem.
// 1 "The contest: teach a computer to recognise a million photos." A wall of photo tiles zooms out to thousands; counter.
// 2 "The big labs hand-wrote the rules: edges, shapes, textures." One cat photo; a rules file types; each rule draws on it.
// 3 "He tried something wilder: a neural network that teaches itself. But that takes hundreds of quadrillions of tiny sums."
//   The rules crumple; a network grows and learns (pulses forward, back); push into one connection, sums multiply; counter.
// 4 "A normal processor does those sums a few at a time. That could take months." Iso CPU, 4 cores, a queue of sums
//   going in four at a time; a calendar flips through the months.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {CodePanel, rng} from '../ai';
import {Background, C, Callout, Captions, Cap, Cue, FONT, lerp, Sfx} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {IsoBox, P, topM} from './kit';

export const SHOTS = shotsFrom(1, 4);
const {s2, s3, s4, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W1 = w(1), W2 = w(2), W3 = w(3), W4 = w(4);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const inOut = Easing.inOut(Easing.cubic);

// ---------- photo icons (100 x 100 boxes, line art)
const ICONS: string[] = [
  'M 22 80 Q 18 46 30 36 L 26 14 L 42 30 Q 50 27 58 30 L 74 14 L 70 36 Q 82 46 78 80 Z M 40 54 h 4 M 56 54 h 4 M 47 64 l 3 3 l 3 -3', // cat
  'M 10 66 L 18 46 Q 22 38 32 38 L 66 38 Q 74 38 80 46 L 90 58 L 90 70 L 10 70 Z M 26 70 a 9 9 0 1 0 0.1 0 M 72 70 a 9 9 0 1 0 0.1 0', // car
  'M 24 30 L 14 50 L 26 54 L 30 80 L 70 80 L 74 54 L 86 50 L 76 30 Q 50 18 24 30 Z M 40 52 h 3 M 57 52 h 3 M 46 64 h 8', // dog
  'M 26 30 L 70 30 L 66 82 L 30 82 Z M 70 42 Q 86 44 84 56 Q 82 66 68 66', // cup
  'M 16 56 Q 30 34 54 40 L 74 30 L 66 46 Q 84 52 86 62 Q 60 74 34 68 Q 20 66 16 56 Z M 66 50 h 0.1', // bird
  'M 50 14 L 76 62 L 24 62 Z M 50 30 L 84 82 L 16 82 Z M 46 82 v 10 h 8 v -10', // tree
  'M 18 50 L 50 20 L 82 50 M 26 44 L 26 84 L 74 84 L 74 44 M 44 84 v -22 h 12 v 22', // house
  'M 14 52 Q 50 8 86 52 Z M 40 52 L 36 86 L 64 86 L 60 52', // mushroom
  'M 12 50 Q 40 26 70 44 L 88 30 L 84 50 L 88 70 L 70 56 Q 40 74 12 50 Z M 26 46 h 0.1', // fish
];
const Tile: React.FC<{x: number; y: number; s: number; k: number; hi?: number}> = ({x, y, s, k, hi = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-56} y={-56} width={112} height={112} rx={10} fill={CUT.teal} stroke={hi > 0.5 ? C.gold : C.mid} strokeWidth={hi > 0.5 ? 5 : 3} />
    <g transform="translate(-50 -50)"><path d={ICONS[k % ICONS.length]} fill="none" stroke={C.cream} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" /></g>
  </g>
);
const wall = (() => {
  const r = rng(11);
  return Array.from({length: 26 * 30}, () => Math.floor(r() * ICONS.length));
})();

// ---------- shot 1: the photo wall
const Shot1: React.FC<{g: number}> = ({g}) => {
  const zoom = lerp(g, 0, s2, 0, 1, Easing.inOut(Easing.quad));
  const s = 1.7 * Math.pow(0.42 / 1.7, zoom);
  const rows = 30, cols = 26, step = 128;
  const flood = lerp(g, 0, W1[4] + 10, 0, 1); // tiles flood in row by row from the centre
  const cnt = lerp(g, W1[8] - 16, W1[9] + 6, 0, 1, Easing.in(Easing.cubic));
  const banner = sp(g - 2, {damping: 13, stiffness: 220});
  const tiles: React.ReactNode[] = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x = (i - (cols - 1) / 2) * step, y = (j - (rows - 1) / 2) * step;
    const d = Math.hypot(i - (cols - 1) / 2, j - (rows - 1) / 2) / 18;
    const a = Math.min(1, Math.max(0, (flood - d) * 6));
    if (a <= 0) continue;
    tiles.push(<g key={j * cols + i} opacity={a}><Tile x={x} y={y} s={0.8 + 0.2 * a} k={wall[j * cols + i]} /></g>);
  }
  return (
    <g>
      <clipPath id="b1wall"><rect x={30} y={500} width={1020} height={900} rx={30} /></clipPath>
      <g clipPath="url(#b1wall)"><g transform={`translate(540 950) scale(${s})`}>{tiles}</g></g>
      <rect x={30} y={500} width={1020} height={900} rx={30} fill="none" stroke={C.mid} strokeWidth={3} opacity={0.6} />
      <g transform={`translate(540 430) scale(${banner})`}>
        <rect x={-360} y={-46} width={720} height={92} rx={46} fill={CUT.scan} stroke={C.gold} strokeWidth={4} />
        <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={6} fill={C.cream}>IMAGENET CHALLENGE · 2012</text>
      </g>
      {cnt > 0 ? (
        <g transform="translate(540 1300)" opacity={Math.min(1, cnt * 4)}>
          <rect x={-330} y={-74} width={660} height={130} rx={26} fill={CUT.scan} opacity={0.92} />
          <text y={22} textAnchor="middle" fontFamily={ANTON} fontSize={84} letterSpacing={2} fill={C.gold}>
            {cnt >= 1 ? '1,000,000' : Math.floor(1e6 * cnt * cnt).toLocaleString('en-GB')}<tspan fill={C.cream} fontSize={56} dx={18}>PHOTOS</tspan>
          </text>
        </g>
      ) : null}
    </g>
  );
};

// ---------- shot 2: hand-written rules drawn on a cat photo
const CAT = {x: 540, y: 760, s: 4.6};
const RULES = ['edges   = find_lines(photo)', 'shapes  = fit_circles(edges)', 'texture = measure_fur(photo)'];
const Shot2: React.FC<{g: number}> = ({g}) => {
  const L = g - s2;
  const tileIn = sp(L, {damping: 14, stiffness: 200});
  const typed = lerp(g, W2[3] - 4, W2[8] + 8, 0, RULES.join('').length, (x) => x);
  const eP = lerp(g, W2[6] - 4, W2[6] + 14, 0, 1);
  const sP = lerp(g, W2[7] - 4, W2[7] + 12, 0, 1);
  const tP = lerp(g, W2[8] - 4, W2[8] + 12, 0, 1);
  const k = CAT.s * tileIn * (1 + 0.0012 * L);
  return (
    <g>
      <g transform={`translate(${CAT.x} ${CAT.y}) scale(${k})`}>
        <rect x={-56} y={-56} width={112} height={112} rx={8} fill={CUT.teal} stroke={C.mid} strokeWidth={1.4} />
        <g transform="translate(-50 -50)">
          <path d={ICONS[0]} fill="none" stroke={C.cream} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" opacity={0.85} />
          {/* edges: the outline retraced in amber */}
          <path d={ICONS[0]} pathLength={1} fill="none" stroke={C.gold} strokeWidth={2.2} strokeDasharray={`${eP} 1`} strokeLinejoin="round" strokeLinecap="round" />
          {/* shapes: a circle and two triangles fitted */}
          <g opacity={sP} fill="none" stroke={C.goldL} strokeWidth={1.4} strokeDasharray="3 2">
            <circle cx={50} cy={58} r={26 * (0.6 + 0.4 * sP)} />
            <path d="M 26 14 L 30 36 L 42 30 Z M 74 14 L 70 36 L 58 30 Z" />
          </g>
          {/* textures: hatching on the cheeks */}
          <g opacity={tP} stroke={C.gold} strokeWidth={1}>
            {Array.from({length: 6}, (_, i) => <line key={i} x1={28 + i * 2.4} y1={60 + i * 2} x2={36 + i * 2.4} y2={56 + i * 2} />)}
            {Array.from({length: 6}, (_, i) => <line key={`r${i}`} x1={64 + i * 2.4} y1={56 + i * 2} x2={72 + i * 2.4} y2={60 + i * 2} />)}
          </g>
        </g>
      </g>
      {[[eP, 'EDGES', -1], [sP, 'SHAPES', 0], [tP, 'TEXTURES', 1]].map(([p, t, i]) => (p as number) > 0.01 ? (
        <text key={t as string} x={540 + (i as number) * 300} y={1060} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} letterSpacing={5} fill={C.gold} opacity={p as number}>{t as string}</text>
      ) : null)}
      <CodePanel x={540} y={1250} w={940} h={290} file="LAB_RULES.TXT" lines={RULES} typed={typed} t={g} o={Math.min(1, L / 6)} />
    </g>
  );
};

// ---------- shot 3: the neural network learns; then the sums multiply
const LAYERS = [4, 6, 6, 6, 3];
const NX = (i: number) => 170 + i * 185;
const NY = (i: number, j: number) => 900 + (j - (LAYERS[i] - 1) / 2) * 118;
const ZOOM_AT: [number, number] = [(NX(1) + NX(2)) / 2, (NY(1, 2) + NY(2, 3)) / 2];
const sums = (() => {
  const r = rng(77);
  return Array.from({length: 700}, () => { const i = Math.floor(r() * 4), f = r(); const j = Math.floor(r() * LAYERS[i]), m = Math.floor(r() * LAYERS[i + 1]);
    const x0 = NX(i) + (NX(i + 1) - NX(i)) * f, y0 = NY(i, j) + (NY(i + 1, m) - NY(i, j)) * f; const a = r() * Math.PI * 2, d = 40 + r() * 420;
    return {x0, y0, x: Math.min(1020, Math.max(60, x0 + Math.cos(a) * d)), y: Math.min(1400, Math.max(600, y0 + Math.sin(a) * d)), k: r() < 0.5 ? '×' : '+', s: 26 + r() * 30, o: r()}; });
})();
const Shot3: React.FC<{g: number}> = ({g}) => {
  const L = g - s3;
  const grow = lerp(g, s3, W3[6] + 4, 0, 1, Easing.out(Easing.quad)); // starts on the cut: no empty frames
  const teach = Math.max(0, g - W3[8]); // pulses start on "teaches"
  const push = lerp(g, W3[10] - 2, W3[12] + 10, 0, 1, inOut);
  const camS = (1 + 0.001 * L) * (1 + 0.12 * push);
  const multiply = lerp(g, W3[12], W3[15] + 20, 0, 1, Easing.in(Easing.quad));
  const cnt = lerp(g, W3[13] - 6, W3[15] + 14, 0, 1, Easing.in(Easing.cubic));
  const label = lerp(g, W3[9] - 2, W3[9] + 8, 0, 1);
  const net: React.ReactNode[] = [];
  LAYERS.forEach((n, i) => {
    const show = Math.min(1, Math.max(0, (grow * LAYERS.length - i) * 1.5));
    if (i < LAYERS.length - 1) {
      for (let j = 0; j < n; j++) for (let m = 0; m < LAYERS[i + 1]; m++) {
        const a = show * Math.min(1, Math.max(0, (grow * LAYERS.length - i - 0.5) * 1.5));
        if (a <= 0) continue;
        const wgt = 0.5 + 0.5 * Math.sin(teach * 0.12 + i * 1.3 + j * 0.7 + m * 1.9); // weights shift while it learns
        const fwd = teach > 0 ? Math.max(0, 1 - Math.abs(((teach / 8) % 6) - i - 0.5) * 1.6) : 0;
        net.push(<line key={`${i}-${j}-${m}`} x1={NX(i)} y1={NY(i, j)} x2={NX(i + 1)} y2={NY(i + 1, m)} stroke={fwd > 0.05 ? C.gold : C.cream} strokeWidth={1.5 + 3 * wgt * (teach > 0 ? 1 : 0.3)} opacity={a * (0.25 + 0.5 * Math.max(fwd, wgt * 0.5))} />);
      }
    }
    for (let j = 0; j < n; j++) {
      const lit = teach > 0 ? Math.max(0, 1 - Math.abs(((teach / 8) % 6) - i) * 1.4) : 0;
      net.push(<circle key={`n${i}-${j}`} cx={NX(i)} cy={NY(i, j)} r={22 * show} fill={lit > 0.3 ? C.gold : CUT.scan} stroke={C.cream} strokeWidth={4} opacity={show} />);
    }
  });
  const nShown = Math.floor(sums.length * multiply * multiply);
  return (
    <g>
      <g opacity={1 - 0.75 * push}>
        <g transform={`translate(${ZOOM_AT[0]} ${ZOOM_AT[1]}) scale(${camS}) translate(${-ZOOM_AT[0]} ${-ZOOM_AT[1]})`}>{net}</g>
      </g>
      {label > 0 && push < 0.2 ? (
        <g opacity={label * (1 - push * 5)}>
          <text x={NX(4) - 10} y={NY(4, 0) - 70} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} letterSpacing={4} fill={C.gold}>CAT ✓</text>
          <text x={NX(0) + 10} y={NY(0, 0) - 80} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} letterSpacing={4} fill={C.mid}>PHOTO</text>
        </g>
      ) : null}
      {sums.slice(0, nShown).map((m, i) => { const e = Math.min(1, (multiply * multiply * sums.length - i) / 40); return (
        <text key={i} x={m.x0 + (m.x - m.x0) * e} y={m.y0 + (m.y - m.y0) * e} textAnchor="middle" fontFamily={ANTON} fontSize={m.s} fill={m.o > 0.7 ? C.gold : C.cream} opacity={0.35 + 0.5 * m.o}>{m.k}</text>
      ); })}
      {cnt > 0 ? (
        <g transform="translate(540 470)" opacity={Math.min(1, cnt * 25)}>
          <rect x={-470} y={-80} width={940} height={170} rx={28} fill={CUT.scan} opacity={0.94} />
          <text y={-22} textAnchor="middle" fill={CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={28} letterSpacing={8}>SUMS TO TRAIN IT (ESTIMATE)</text>
          <text y={56} textAnchor="middle" fontFamily={ANTON} fontSize={70} letterSpacing={1} fill={C.gold}>
            {cnt >= 1 ? '470,000,000,000,000,000' : Math.floor(4.7e17 * Math.pow(cnt, 5)).toLocaleString('en-GB')}
          </text>
        </g>
      ) : null}
    </g>
  );
};

// ---------- shot 4: the CPU, four cores, a queue of sums; a calendar flips through months
const CX = 430, CY = 760, CW = 400; // chip origin and size (world units = screen)
const CORE = (i: number): [number, number] => [80 + (i % 2) * 150, 80 + Math.floor(i / 2) * 150];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'];
const Shot4: React.FC<{g: number}> = ({g}) => {
  const L = g - s4;
  const chipIn = sp(L, {damping: 14, stiffness: 200});
  const step = Math.max(0, Math.floor((g - W4[3]) / 9)); // four sums go in every 9 frames
  const beat = g >= W4[3] ? ((g - W4[3]) % 9) / 9 : 1;
  const coreLit = g >= W4[3] && beat < 0.5 ? 1 : 0;
  const calIn = sp(g - (W4[11] - 4), {damping: 12, stiffness: 220});
  const flips = lerp(g, W4[14] - 4, W4[14] + 22, 0, MONTHS.length - 1, (x) => x);
  const mi = Math.floor(flips);
  // the queue: tokens along a snake from the bottom right into the chip's right corner
  const entry = P(CX, CY, CW, CW / 2, 40);
  const qPos = (q: number): [number, number] => {
    const d = q * 58;
    const leg1 = 360; // diagonal up-left into the chip
    if (d < leg1) return [entry[0] + 40 + d * 0.866, entry[1] + 30 + d * 0.5];
    const d2 = d - leg1, row = Math.floor(d2 / 560), r = d2 % 560;
    const y = entry[1] + 30 + leg1 * 0.5 + 80 + row * 80;
    return row % 2 === 0 ? [1040 - r, y] : [480 + r, y];
  };
  const tokens: React.ReactNode[] = [];
  for (let q = 0; q < 34; q++) {
    const qq = q - beat * 4 * (g >= W4[3] ? 1 : 0) + (q < 4 ? 0 : 0);
    if (qq < -0.5) continue;
    const [x, y] = qPos(Math.max(0, qq));
    if (y > 1400) continue;
    tokens.push(
      <g key={q + step * 4} transform={`translate(${x} ${y})`} opacity={qq < 0 ? 1 + qq * 2 : 1}>
        <rect x={-24} y={-24} width={48} height={48} rx={8} fill={C.cream} />
        <text y={13} textAnchor="middle" fontFamily={ANTON} fontSize={36} fill={CUT.scan}>{(q + step) % 2 ? '+' : '×'}</text>
      </g>,
    );
  }
  return (
    <g>
      <g transform={`translate(0 ${(1 - chipIn) * 120})`} opacity={Math.min(1, chipIn * 1.5)}>
        <IsoBox ox={CX} oy={CY} W={CW} D={CW} H={36} sw={4} glow={coreLit * 0.4} />
        <g transform={topM(CX, CY, 0, 0, 36)}>
          {[0, 1, 2, 3].map((i) => {
            const [u, v] = CORE(i);
            return (
              <g key={i}>
                <rect x={u - 6} y={v - 6} width={124} height={124} rx={12} fill={coreLit ? C.gold : CUT.scan} stroke={C.cream} strokeWidth={4} opacity={coreLit ? 0.95 : 1} />
                <text x={u + 56} y={v + 72} textAnchor="middle" fontFamily={ANTON} fontSize={48} fill={coreLit ? CUT.scan : C.mid}>{i + 1}</text>
              </g>
            );
          })}
        </g>
      </g>
      {tokens}
      <Callout p={lerp(g, W4[2] - 2, W4[2] + 14, 0, 1)} n={1} at={P(CX, CY, 0, CW * 0.6, 36)} to={[250, 520]} text="CPU" typed />
      {calIn > 0.01 ? (
        <g transform={`translate(820 580) scale(${calIn})`}>
          <rect x={-130} y={-120} width={260} height={250} rx={22} fill={C.cream} />
          <rect x={-130} y={-120} width={260} height={72} rx={22} fill={C.gold} />
          <rect x={-130} y={-70} width={260} height={22} fill={C.gold} />
          {[-70, 70].map((x) => <rect key={x} x={x - 8} y={-138} width={16} height={40} rx={8} fill={CUT.scan} />)}
          <text y={-68} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={6} fill={CUT.scan}>2012</text>
          <text y={70} textAnchor="middle" fontFamily={ANTON} fontSize={110} fill={CUT.scan} transform={`scale(1 ${1 - 0.6 * (flips - mi)})`}>{MONTHS[mi]}</text>
        </g>
      ) : null}
    </g>
  );
};

// ---------- shots in sequence with a short whip between them
const Whip: React.FC<{g: number; a: number; b: number; children: React.ReactNode; first?: boolean; last?: boolean}> = ({g, a, b, children, first, last}) => {
  if (g < a - 1 || g >= b + 4) return null;
  const inP = first ? 1 : lerp(g, a - 1, a + 5, 0, 1, Easing.out(Easing.cubic));
  const outP = last ? 0 : lerp(g, b - 2, b + 4, 0, 1, Easing.in(Easing.cubic));
  const dx = (1 - inP) * 700 - outP * 700;
  const blur = Math.abs(dx) / 18;
  return (
    <g transform={`translate(${dx} 0)`} opacity={Math.min(inP * 1.5, 1 - outP)} filter={blur > 0.5 ? `url(#whip1-${Math.round(blur)})` : undefined}>
      {blur > 0.5 ? <defs><filter id={`whip1-${Math.round(blur)}`} x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${Math.round(blur)} 0`} /></filter></defs> : null}
      {children}
    </g>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(1, ['The contest:', 'teach a computer', 'to *recognise*', 'a *million photos*'], SHOTS.base),
  ...wordCaps(2, ['The big labs', '*hand-wrote* the rules:', '*edges*,', '*shapes*,', '*textures*.'], SHOTS.base),
  ...wordCaps(3, ['He tried', 'something *wilder*:', 'a *neural network*', 'that *teaches itself*.', 'But that takes', 'hundreds of', '*quadrillions*', 'of tiny sums.'], SHOTS.base),
  ...wordCaps(4, ['A normal *processor*', 'does those sums', 'a *few at a time*.', 'That could take', '*months*.'], SHOTS.base),
];

const CUES: Cue[] = [
  [2, 'lib/cards-dealt-onto-a-wooden-counter-01', 0.5], // the photo wall floods in
  [W2[3] - 4, 'lib/laptop-scissor-keyboard-typed-word-01', 0.6], // the rules type
  [W2[6] - 2, 'lib/map-table-marker-plant-01', 0.5], // edges
  [W2[7] - 2, 'lib/map-table-marker-plant-01', 0.5, 1.12], // shapes
  [W2[8] - 2, 'lib/map-table-marker-plant-01', 0.5, 1.25], // textures
  [W3[5] - 4, 'lib/data-visualization-rising-accent-01', 0.55], // the network grows
  [W3[9] - 2, 'lib/scanner-focus-acquired-01', 0.5], // CAT ✓: it taught itself
  [W3[12], 'lib/brushed-metal-title-rise-01', 0.55], // the sums multiply
  [s4 - 2, 'el/whoosh_c', 0.35],
  [s4 + 2, 'lib/inventory-slot-soft-snap-01', 0.6], // the CPU lands
  [W4[3], 'lib/slider-detent-tick-01', 0.7], // four at a time
  [W4[14] - 4, 'lib/book-page-turn-01', 0.55], // months
];

export const Block1: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <Whip g={g} a={0} b={s2} first><Shot1 g={g} /></Whip>
          <Whip g={g} a={s2} b={s3}><Shot2 g={g} /></Whip>
          <Whip g={g} a={s3} b={s4}><Shot3 g={g} /></Whip>
          <Whip g={g} a={s4} b={end} last><Shot4 g={g} /></Whip>
        </svg>
      </AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK1_FRAMES = end;
