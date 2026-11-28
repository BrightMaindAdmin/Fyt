// Block 1 of the pilot: shots 6-10 (tap, field, coil, wake, no battery). 30 fps, 243 frames (~8.1s).
// One continuous figure state over the whole block; each shot is a camera, a scan band and overlays.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {ANCHOR, CARD_Y, ScanFigure} from './TapFigure';
import {Background, Battery, Callout, Cam, camP, Cap, Captions, Cue, FigFrame, lerp, Meter, Sfx, shakeAt, shotsFrom, wordCaps} from './Parts';

// shot starts (block frames); times from shot_list.md, relative to shot 6 at 12.3s
export const SHOTS = shotsFrom(6, 10); // cut points from the voiceover (src/vo.ts)
const {s6, s7, s8, s9, s10, end} = SHOTS;

const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number; mass?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

// card coil: 3 turns then the lead to the chip, as fractions of its length (approx. by plan length)
const TURN_ENDS = [0.357, 0.682, 0.972];
const coilTrace = (g: number) => {
  if (g < s8 + 5) return 0;
  let t = 0;
  TURN_ENDS.forEach((end, i) => {
    const a = s8 + 5 + i * 12;
    const prev = i ? TURN_ENDS[i - 1] : 0;
    if (g >= a) t = lerp(g, a, a + 10, prev, end, inOut);
  });
  return g >= s9 + 8 ? lerp(g, s9 + 8, s9 + 16, TURN_ENDS[2], 1, inOut) : t;
};
const CHIP_ON = s9 + 18;

// figure state as a function of block frame
const state = (g: number) => {
  const lift = 160 * (1 - sp(g - 1, {damping: 13, stiffness: 230}));
  const coilGlow = lerp(g, s7 + 2, s7 + 13, 0, 1);
  // full strength while the field is the subject; dimmed once the card and chip are
  const field = lerp(g, s7 + 6, s7 + 23, 0, 1) * lerp(g, s9, s9 + 8, 1, 0.5);
  const phase = Math.max(0, g - s7 - 6) / 40;
  const chipKick = sp(g - CHIP_ON, {damping: 7, stiffness: 220});
  const chip = g < CHIP_ON ? 0 : Math.min(1, chipKick * 1.15) * (0.82 + 0.18 * Math.sin((g - CHIP_ON) / 2.5));
  // a bright pulse runs along the whole coil and lands on the chip as it wakes
  const pt = lerp(g, s9 + 2, CHIP_ON, 0, 1.12, Easing.in(Easing.quad));
  const pulse: [number, number] | null = g >= s9 + 2 && g < CHIP_ON + 2 ? [pt - 0.14, pt] : null;
  const loops = lerp(g, s10 + 4, s10 + 24, 0, 1, inOut);
  const breathe = g > s10 + 24 ? Math.sin((g - s10 - 24) / 3) * Math.exp(-(g - s10 - 24) / 8) : 0;
  return {lift, coilGlow, field, phase, chip, pulse, cardCoil: coilTrace(g), loops, breathe};
};

// ---------- shots
const Shot6: React.FC<{g: number}> = ({g}) => {
  const l = g - s6;
  const whip = lerp(l, 0, 8, 1, 0, Easing.out(Easing.cubic));
  const cam: Cam = {s: 1.72 + l * 0.002, fx: 380, fy: 300, cx: 540 - 760 * whip, cy: 880};
  return (
    <FigFrame cam={cam} blurX={whip * 46}>
      <ScanFigure {...state(g)} />
    </FigFrame>
  );
};

const Shot7: React.FC<{g: number}> = ({g}) => {
  const l = g - s7;
  const punch = sp(l, {damping: 10, stiffness: 260});
  const cam: Cam = {s: 2.2 + 0.3 * punch + l * 0.002, fx: 410, fy: 345 - l * 0.35, cy: 860};
  return (
    <FigFrame cam={cam} over={
      <Callout p={lerp(l, 12, 30, 0, 1)} n={3} at={camP(cam, ANCHOR.readerCoil)} to={[730, 1290]} text="Reader coil" typed />
    }>
      <ScanFigure {...state(g)} />
    </FigFrame>
  );
};

const Shot8: React.FC<{g: number}> = ({g}) => {
  const l = g - s8;
  const cam: Cam = {s: 2.55 + l * 0.006, fx: 450, fy: 250, cy: 880};
  // band opens from the card's centre line and parks across the whole card
  const mid = (CARD_Y[0] + CARD_Y[1]) / 2, half = (CARD_Y[1] - CARD_Y[0]) / 2 + 14;
  const h = lerp(l, 0, 9, 4, half, Easing.out(Easing.cubic));
  return (
    <FigFrame cam={cam}>
      <ScanFigure {...state(g)} band={[mid - h, mid + h]} />
    </FigFrame>
  );
};

const Shot9: React.FC<{g: number}> = ({g}) => {
  const l = g - s9;
  const cam: Cam = {s: 3.25 + l * 0.004, fx: 468, fy: 226, cy: 900};
  const mid = (CARD_Y[0] + CARD_Y[1]) / 2, half = (CARD_Y[1] - CARD_Y[0]) / 2 + 14;
  const needle = sp(g - CHIP_ON, {damping: 9, stiffness: 140}) * 0.8 + (g < CHIP_ON ? Math.max(0, Math.sin(l / 2)) * 0.03 : 0);
  return (
    <FigFrame cam={cam} shake={shakeAt(g, CHIP_ON, 5, 14)} over={
      <g transform="translate(540 470)"><Meter value={needle} p={lerp(l, 0, 8, 0, 1)} /></g>
    }>
      <ScanFigure {...state(g)} band={[mid - half, mid + half]} />
    </FigFrame>
  );
};

const Shot10: React.FC<{g: number}> = ({g}) => {
  const l = g - s10;
  const cam: Cam = {s: 1.95 + l * 0.002, fx: 400, fy: 296 - l * 0.45, cy: 880};
  const bx = lerp(l, 20, 34, 250, -220, Easing.in(Easing.cubic));
  return (
    <FigFrame cam={cam} over={
      <g transform={`translate(${bx} 560)`}>
        <Battery p={lerp(l, 0, 5, 0, 1)} strike={lerp(l, 6, 15, 0, 1)} />
      </g>
    }>
      <ScanFigure {...state(g)} />
    </FigFrame>
  );
};

// spoken lines from shot_list.md, chunked; *word* = amber key word
const CAPS: Cap[] = [
  ...wordCaps(6, ['Then you *tap*'], SHOTS.base),
  ...wordCaps(7, ['The *reader*', 'throws out', 'a *radio field*'], SHOTS.base),
  ...wordCaps(8, ['That field', '*hits* the coil'], SHOTS.base),
  ...wordCaps(9, ['and makes', 'just enough *electricity*', 'to *wake* the chip'], SHOTS.base),
  ...wordCaps(10, ['No *battery*', 'Just *magnetism*'], SHOTS.base),
];

const CUES: Cue[] = [
  [s6, 'soft-air-match-cut-01', 0.55],
  [s6 + 16, 'paper-title-card-seat-01', 0.7],
  [s7, 'power-core-spool-up-01', 0.45],
  [s7 + 8, 'hologram-scan-ping-02', 0.4],
  [s8, 'soft-air-match-cut-02', 0.5],
  [s8 + 15, 'radial-menu-detent-short-tick-01', 0.5],
  [s8 + 27, 'radial-menu-detent-short-tick-02', 0.5],
  [s8 + 39, 'radial-menu-detent-short-tick-03', 0.5],
  [s9, 'capacitor-charge-up-01', 0.5],
  [CHIP_ON, 'hologram-scan-ping-01', 0.6],
  [s10, 'soft-air-match-cut-03', 0.5],
  [s10 + 10, 'small-door-latch-close-01', 0.5],
];

export const Block1: React.FC = () => {
  const g = useCurrentFrame();
  const Shot = g < s7 ? Shot6 : g < s8 ? Shot7 : g < s9 ? Shot8 : g < s10 ? Shot9 : Shot10;
  return (
    <AbsoluteFill>
      <Background />
      <Shot g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK1_FRAMES = end;
