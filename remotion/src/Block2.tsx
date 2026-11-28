// Block 2 of the pilot: shots 1-5 (chip wakes, half a second, meet the chip, coil, can't do a thing). 30 fps, 369 frames (12.3s).
// Shots 1, 4, 5 use the card-only figure; 2 is the Timer; 3 is the ChipMacro.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {ANCHOR, CARD_Y, IsoStyle, ScanFigure} from './TapFigure';
import {ChipMacro, MACRO_ANCHOR} from './ChipMacro';
import {Background, C, Callout, Cam, camP, Cap, Captions, ChipIcon, Cue, FigFrame, lerp, Meter, Sfx, shakeAt, Timer, shotsFrom, wordCaps} from './Parts';

// shot starts (block frames) from shot_list.md
export const SHOTS = shotsFrom(1, 5); // cut points from the voiceover (src/vo.ts)
const {s1, s2, s3, s4, s5, end} = SHOTS;

const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number; mass?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const ink = (s: number) => Math.min(1, 3 / s);
const MID = (CARD_Y[0] + CARD_Y[1]) / 2, HALF = (CARD_Y[1] - CARD_Y[0]) / 2 + 14;
const FULL: [number, number] = [MID - HALF, MID + HALF];

// ---------- shot 1: card alone; band sweeps down and parks on the chip; chip flashes once, then dims
const FLASH = s1 + 36;
const Shot1: React.FC<{g: number}> = ({g}) => {
  const l = g - s1;
  const punch = sp(g - FLASH, {damping: 11, stiffness: 240});
  const cam: Cam = {s: 4.3 + l * 0.003 + punch * 0.5, fx: ANCHOR.card[0] * 0.6 + ANCHOR.chip[0] * 0.4, fy: ANCHOR.card[1] * 0.6 + ANCHOR.chip[1] * 0.4, cy: 900};
  const hb = 20;
  const c = lerp(l, 3, FLASH - s1 - 2, CARD_Y[0] - hb - 30, ANCHOR.chip[1], inOut);
  const kick = sp(g - FLASH, {damping: 7, stiffness: 220});
  const chip = g < FLASH ? 0 : Math.min(1, kick * 1.15) * (0.22 + 0.78 * Math.exp(-(g - FLASH) / 12));
  const ring = lerp(g, FLASH, FLASH + 28, 0, 1, Easing.out(Easing.quad));
  const at = camP(cam, ANCHOR.chip);
  return (
    <FigFrame cam={cam} shake={shakeAt(g, FLASH, 5, 10)} over={g >= FLASH ? (
      <>
        <circle cx={at[0]} cy={at[1]} r={40 + ring * 420} fill="none" stroke={C.goldL} strokeWidth={10 * (1 - ring)} opacity={1 - ring} />
        <circle cx={at[0]} cy={at[1]} r={20 + ring * 260} fill="none" stroke={C.goldL} strokeWidth={6 * (1 - ring)} opacity={(1 - ring) * 0.8} />
      </>
    ) : null}>
      <ScanFigure only="card" ink={ink(cam.s)} cardCoil={0} chip={chip} band={[c - hb, c + hb]} />
    </FigFrame>
  );
};

// ---------- shot 2: the half-second timer drains in hundredths; chip glyph in the corner
const STEP = 7, TICK0 = 10;
const tLeft = (l: number) => 0.5 - 0.01 * Math.max(0, Math.floor((l - TICK0) / STEP) + (l >= TICK0 ? 1 : 0));
const Shot2: React.FC<{g: number}> = ({g}) => {
  const l = g - s2;
  const pop = sp(l, {damping: 12, stiffness: 200});
  const smooth = 0.5 - 0.01 * Math.max(0, (l - TICK0) / STEP + 1);
  const t = tLeft(l);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(540 880) scale(${(0.86 + 0.14 * pop) * (1 + l * 0.0016)}) rotate(${-1.5 + l * 0.03})`}>
          <Timer t={Math.max(t, smooth)} />
        </g>
        <g transform={`translate(190 330) scale(${0.85 + 0.15 * sp(l - 6, {damping: 12})})`}>
          <ChipIcon p={lerp(l, 6, 14, 0, 1)} lit={0.3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- shot 3: macro of the contact pads; callout 1 draws on and types in
const Shot3: React.FC<{g: number}> = ({g}) => {
  const l = g - s3;
  const sc = (0.9 + 0.1 * sp(l, {damping: 12, stiffness: 240})) * (1 + l * 0.004);
  const tx = -l * 2.2, ty = 860 - 450;
  const map = ([x, y]: [number, number]): [number, number] => [540 + (x - 540) * sc + tx, ty + 450 + (y - 450) * sc];
  return (
    <AbsoluteFill className="iso cut">
      <IsoStyle />
      <svg width={1080} height={1920}>
        <g transform={`translate(${540 + tx} ${ty + 450}) scale(${sc}) translate(-540 -450)`}>
          <ChipMacro />
        </g>
        <Callout p={lerp(l, 3, 20, 0, 1)} n={1} at={map(MACRO_ANCHOR.corner)} to={[700, 1300]} text="Chip" typed />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- shot 4: pull back from the chip to the whole card in x-ray; the coil traces out from the chip
const Shot4: React.FC<{g: number}> = ({g}) => {
  const l = g - s4;
  const pull = lerp(l, 0, 34, 0, 1, Easing.out(Easing.cubic));
  const cam: Cam = {
    s: 11 + (4.1 - 11) * pull - l * 0.002, fx: ANCHOR.chip[0] + (ANCHOR.card[0] - ANCHOR.chip[0]) * pull,
    fy: ANCHOR.chip[1] + (ANCHOR.card[1] - ANCHOR.chip[1]) * pull, cy: 900, r: -3 + l * 0.05,
  };
  const coil = lerp(l, 14, 62, 0, 1, inOut);
  return (
    <FigFrame cam={cam} over={
      <Callout p={lerp(l, 56, 74, 0, 1)} n={2} at={camP(cam, ANCHOR.cardCoil)} to={[800, 600]} text="Coil" typed />
    }>
      <ScanFigure only="card" ink={ink(cam.s)} cardCoil={coil} coilRev band={FULL} />
    </FigFrame>
  );
};

// ---------- shot 5: same card, coil goes grey; voltmeter twitches and falls back to 0
const Shot5: React.FC<{g: number}> = ({g}) => {
  const l = g - s5;
  const cam: Cam = {s: 3.92 + l * 0.004, fx: ANCHOR.card[0], fy: ANCHOR.card[1] - 6, cy: 1000, r: 1.65 + l * 0.01};
  const t = l - 20;
  const needle = t < 0 ? 0 : 0.16 * Math.exp(-t / 5) * (1 - Math.exp(-t / 1.2));
  return (
    <FigFrame cam={cam} over={
      <g transform="translate(540 470)"><Meter value={needle} p={lerp(l, 2, 10, 0, 1)} /></g>
    }>
      <ScanFigure only="card" ink={ink(cam.s)} cardCoil={1} coilRev coilAmber={lerp(l, 0, 14, 1, 0)} band={FULL} />
    </FigFrame>
  );
};

// spoken lines from shot_list.md, chunked; *word* = amber key word
const CAPS: Cap[] = [
  ...wordCaps(1, ['A *chip*', 'with no *battery*', 'just *woke up*', 'in your hand'], SHOTS.base),
  ...wordCaps(2, ['It has', '*half a second*', "to prove it's", 'the *real card*'], SHOTS.base),
  ...wordCaps(3, ['Meet the *chip*'], SHOTS.base),
  ...wordCaps(4, ['It lives', 'inside your *card*', 'wrapped in', 'a *coil of wire*'], SHOTS.base),
  ...wordCaps(5, ['On its own,', "it *can't* do a thing"], SHOTS.base),
];

const CUES: Cue[] = [
  [s1 + 3, 'soft-air-match-cut-01', 0.45],
  [FLASH - 14, 'capacitor-charge-up-02', 0.45],
  [FLASH, 'hologram-scan-ping-01', 0.6],
  [s2, 'soft-air-match-cut-02', 0.5],
  ...Array.from({length: 11}, (_, i) => [s2 + TICK0 + i * STEP, `radial-menu-detent-short-tick-0${(i % 3) + 1}`, 0.4] as Cue),
  [s3, 'paper-title-card-seat-01', 0.6],
  [s3 + 8, 'paper-title-card-seat-02', 0.5],
  [s4, 'soft-air-match-cut-03', 0.5],
  [s4 + 14, 'power-core-spool-up-01', 0.4],
  [s4 + 58, 'paper-title-card-seat-03', 0.6],
  [s5 + 2, 'small-door-latch-close-02', 0.45],
  [s5 + 20, 'radial-menu-detent-short-tick-02', 0.5],
];

export const Block2: React.FC = () => {
  const g = useCurrentFrame();
  const Shot = g < s2 ? Shot1 : g < s3 ? Shot2 : g < s4 ? Shot3 : g < s5 ? Shot4 : Shot5;
  return (
    <AbsoluteFill>
      <Background />
      <Shot g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK2_FRAMES = end;
