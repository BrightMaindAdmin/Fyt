// Ep02 block 3: Act 3, lines 15-19 ("So researchers built a decoder ... insisting it was the bridge").
// Vertical flow: the tangle at the top, the decoder below it; on "pull" strands stream into the decoder and come out as
// separate labelled threads, one per row (labels are real feature types from Anthropic's research). A counter climbs to
// 34 million. The GOLDEN GATE BRIDGE row lights, the bridge from the cold open draws above it, a STRENGTH dial cranks to
// max on "up", and the cold open's bubble returns: "I am the Golden Gate Bridge."
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {BlackBox, ChatBubble, Knob, rng, Tangle} from '../ai';
import {Background, bezPts, C, Callout, Captions, Cap, Cue, FONT, lerp, Pt, Sfx, shakeAt, Wire} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {Bridge} from './Bridge';

export const SHOTS = shotsFrom(15, 19);
const {s15, s16, s17, s18, s19, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W15 = w(15), W16 = w(16), W17 = w(17), W18 = w(18), W19 = w(19);
const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

// ---------- layout (world = screen at camera scale 1)
const DX = 540, DY = 600, DA = 230, DH = 110; // decoder (iso slab), lid centre
const DB = DY + DA * Math.tan(Math.PI / 6) + DH; // decoder's bottom vertex
const LABELS = ['CITIES', 'CODE ERRORS', 'DECEPTION', 'FLATTERY', 'GOLDEN GATE BRIDGE', 'DNA', 'LEGAL TEXT', 'HEBREW', 'FAMOUS PEOPLE'];
const GG = 4;
const rowY = (k: number) => 920 + k * 58;
// threads leave the decoder, run down a trunk at the left edge (clear of every label), then turn right into their own row
const TRUNK = 110;
const rowPath = (k: number): Pt[] => [
  ...bezPts([DX, DB], [DX, DB + 40], [TRUNK, DB + 10], [TRUNK, DB + 70], 16),
  ...bezPts([TRUNK, DB + 70], [TRUNK, rowY(k) - 20], [TRUNK, rowY(k) - 4], [TRUNK + 40, rowY(k)], 12).slice(1),
  [1010, rowY(k)],
];
const inflow: Pt[][] = (() => {
  const r = rng(55);
  return Array.from({length: 7}, () => {
    const a: Pt = [140 + r() * 800, 200 + r() * 250];
    return bezPts(a, [a[0], a[1] + 120], [DX + (a[0] - DX) * 0.2, DY - 190], [DX, DY - 40], 30);
  });
})();

const PULL = W15[6], APART = W15[9], DECODER = W15[4];
const ROW_T = (k: number) => APART - 6 + k * 5; // rows draw on
const LABEL_T = (k: number) => s16 + 2 + k * 9; // labels type on through line 16
const MILLIONS = W16[5];
const LIGHT = W17[0]; // "One of them..."
const GOLDEN = W17[5];
const UP = W18[3];
const INSIST = W19[4], BRIDGE = W19[8];

const cam = (g: number) => {
  const m = lerp(g, LIGHT - 4, LIGHT + 12, 0, 1, inOut);
  return {s: (1 + (g - s15) * 0.0006) * (1 + 0.2 * m), fy: 960 + (rowY(GG) - 960) * m, cy: 960 - 60 * m, m};
};

export const Block3Scene: React.FC<{g: number}> = ({g}) => {
  const c = cam(g);
  const decK = sp(g - (DECODER - 8), {damping: 13, stiffness: 220});
  const upper = 1 - 0.85 * c.m; // tangle + decoder fade as the camera moves to the GG row
  const lit = lerp(g, LIGHT, LIGHT + 8, 0, 1);
  const knob = lerp(g, W18[1] - 4, UP + 2, 0, 1, Easing.inOut(Easing.quad));
  const knobK = sp(g - (s18 - 6), {damping: 12, stiffness: 240});
  const bub = sp(g - (W19[0] - 6), {damping: 12, stiffness: 240});
  const typed = lerp(g, W19[0] - 6, INSIST + 4, 0, 1, (x) => x);
  const bridgeP = lerp(g, GOLDEN - 8, s18, 0, 1, Easing.out(Easing.quad));
  const bridgeGlow = Math.max(lerp(g, s18, UP + 4, 0.3, 1), g >= BRIDGE ? 1 : 0);
  const sh = shakeAt(g, BRIDGE + 2, 6, 12);
  const count = lerp(g, MILLIONS - 14, MILLIONS + 6, 0, 1, Easing.in(Easing.cubic));
  const counterO = g < LIGHT ? Math.min(1, Math.max(0, (g - (MILLIONS - 16)) / 6)) : 1 - lerp(g, LIGHT, LIGHT + 8, 0, 1);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs><linearGradient id="capfade3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CUT.page} stopOpacity={0} /><stop offset="0.45" stopColor={CUT.page} stopOpacity={0.85} /><stop offset="1" stopColor={CUT.page} stopOpacity={0.9} /></linearGradient></defs>
        <g transform={`translate(${sh[0]} ${sh[1]}) translate(540 ${c.cy}) scale(${c.s}) translate(-540 ${-c.fy})`}>
          <g opacity={upper}>
            <g opacity={0.55}><Tangle x={90} y={150} w={900} h={360} n={70} seed={61} t={g} wiggle={10} stroke={3} /></g>
            {inflow.map((pts, k) => <Wire key={k} pts={pts} p={lerp(g, PULL - 6 + k * 2, PULL + 10 + k * 2, 0, 1)} flow={g * 4} lit={0.3} w={5} />)}
            <g transform={`translate(0 ${(1 - decK) * 80})`} opacity={Math.min(1, decK * 1.4)}>
              <BlackBox x={DX} y={DY} a={DA} H={DH} glow={0.4 + 0.6 * lerp(g, PULL, APART, 0, 1)} mark="DECODER" markSize={19} id="dec" />
            </g>
          </g>
          {LABELS.map((lab, k) => {
            const p = lerp(g, ROW_T(k), ROW_T(k) + 14, 0, 1, inOut);
            if (p <= 0) return null;
            const isG = k === GG;
            const dim = isG ? 1 : 1 - (k < GG ? 1 : 0.7) * lit; // rows above GG clear out for the bridge
            const shown = lab.slice(0, Math.ceil(lab.length * lerp(g, LABEL_T(k), LABEL_T(k) + 8, 0, 1)));
            return (
              <g key={k} opacity={dim}>
                {isG && lit > 0 ? (
                  <>
                    <g opacity={upper}><Wire pts={rowPath(k).slice(0, -1)} p={1} lit={0.35} w={5} /></g>
                    <Wire pts={[[TRUNK + 40, rowY(k)], [1010, rowY(k)]]} p={1} lit={0.35 + 0.65 * lit} w={8} />
                  </>
                ) : <Wire pts={rowPath(k)} p={p} lit={0.35} w={5} />}
                <text x={TRUNK + 70} y={rowY(k) - 14} fill={isG && lit > 0.5 ? C.gold : C.cream} fontFamily={FONT} fontWeight={700} fontSize={isG && lit > 0.5 ? 42 : 36} letterSpacing={3}>{shown}</text>
              </g>
            );
          })}
        </g>
        {/* screen-space overlays */}
        {g < s16 + 10 ? (
          <Callout p={Math.min(lerp(g, DECODER, DECODER + 16, 0, 1), 1 - lerp(g, s16, s16 + 10, 0, 1))} n={2} at={[DX + DA - 10, DY + 40]} to={[770, 470]} text="Decoder" typed />
        ) : null}
        {counterO > 0.01 ? (
          <g transform="translate(540 220)" opacity={counterO}>
            <rect x={-420} y={-80} width={840} height={160} rx={28} fill={CUT.scan} opacity={0.92} />
            <text y={-22} textAnchor="middle" fill={CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={28} letterSpacing={8}>SEPARATE IDEAS FOUND</text>
            <text y={52} textAnchor="middle" fill={C.gold} fontFamily={ANTON} fontSize={80} letterSpacing={2}>
              {count >= 1 ? '34,000,000' : Math.floor(34e6 * Math.pow(count, 2)).toLocaleString('en-GB')}
            </text>
          </g>
        ) : null}
        {bridgeP > 0 ? <g opacity={lerp(g, GOLDEN - 8, GOLDEN, 0, 1)}><Bridge x={540} deckY={680} span={380} towerH={250} p={bridgeP} glow={bridgeGlow} /></g> : null}
        {knobK > 0.01 ? (
          <g>
            <Wire pts={[[1010, 900], [1010, 1040], [900, 1040]]} p={knobK} lit={knob} w={6} />
            <Knob x={820} y={1120} r={78} value={knob} s={knobK} />
          </g>
        ) : null}
        <ChatBubble x={540} y={250} w={840} size={58} text="I am the Golden Gate Bridge." shown={typed} s={bub} tail="left" />
        <rect x={0} y={1360} width={1080} height={560} fill="url(#capfade3)" />
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(15, ['So researchers built', 'a *decoder*', 'to *pull the threads* apart'], SHOTS.base),
  ...wordCaps(16, ['Inside one AI,', 'it found', '*millions*', 'of separate ideas'], SHOTS.base),
  ...wordCaps(17, ['One of them was', 'the *Golden Gate Bridge*'], SHOTS.base),
  ...wordCaps(18, ['They *turned it up*,'], SHOTS.base),
  ...wordCaps(19, ['and the AI', 'started *insisting*', 'it *was the bridge*'], SHOTS.base),
];
// sound pass: Lumina library first (lib/), house kit (el/) only where the library had nothing better
const CUES: Cue[] = [
  [DECODER - 8, 'lib/deep-habitat-air-mixer-connects-01', 0.55], // the decoder rises
  [PULL, 'lib/brushed-metal-title-rise-01', 0.5], // pull the threads
  [APART, 'el/process', 0.45], // apart
  [MILLIONS - 10, 'lib/glass-edge-title-rise-01', 0.45], // millions
  [LIGHT, 'lib/scanner-focus-acquired-01', 0.6, 1.12], // the bridge idea found (callback to the cold open, pitched up)
  [W18[1] - 4, 'lib/dashboard-vent-dial-sweep-01', 0.55], // the dial turns
  [UP, 'lib/rotary-dial-reaches-its-end-stop-01', 0.7], // MAX
  [BRIDGE, 'el/stamp_ok', 0.55], // it WAS the bridge
];

export const Block3: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <Block3Scene g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK3_FRAMES = end;
