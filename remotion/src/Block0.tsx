// Block 0: the cold open (line 0, ~4.4s). "When you tap your card, no money moves. Here's what actually happens."
// A hook title sits at the top from frame 0; four hard-cut flashes land on the words: the tap, £0.00 over the coins,
// APPROVED slamming onto the packet, and the half-second clock draining. Then shot 1.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT, ScanFigure} from './TapFigure';
import {ANTON} from './fonts';
import {Coin} from './Block5';
import {Label} from './Block3';
import {Background, C, Cam, Captions, Cap, Cue, FigFrame, FONT, lerp, Packet, Sfx, shakeAt, shotsFrom, Stamp, Timer, wordCaps} from './Parts';
import {VO_LINES} from './vo';

export const SHOTS = shotsFrom(0, 0);
const {end} = SHOTS;
const W = VO_LINES[0].words; // When you tap your card, no money moves. Here's what actually happens.
const F2 = Math.round(W[5]) - 3, F3 = Math.round(W[8]) - 3, F4 = Math.round(W[11]) - 3; // "no", "Here's", "happens"
const TAP = Math.round(W[2]);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

// hook title: visible at full strength on frame 0 (it is also the thumbnail frame)
const Title: React.FC<{g: number}> = ({g}) => {
  const out = lerp(g, end - 6, end, 1, 0);
  const bump = 1 + 0.05 * Math.exp(-Math.max(0, g - F2) / 6) * (g >= F2 ? 1 : 0);
  return (
    <g transform={`translate(540 250) scale(${bump})`} opacity={out}>
      <rect x={-470} y={-130} width={940} height={250} rx={30} fill={CUT.scan} opacity={0.75} />
      <text y={-14} textAnchor="middle" fontFamily={ANTON} fontSize={118} letterSpacing={2} fill={C.gold}>NO MONEY MOVES</text>
      <text y={92} textAnchor="middle" fontFamily={ANTON} fontSize={92} letterSpacing={4} fill={C.cream}>WHEN YOU TAP</text>
    </g>
  );
};

// flash 1: the card drops onto the reader; field and chip light on "tap"
const Flash1: React.FC<{g: number}> = ({g}) => {
  const lift = 90 * (1 - sp(g, {damping: 14, stiffness: 260}));
  const k = sp(g - TAP, {damping: 7, stiffness: 220});
  const cam: Cam = {s: 1.85 + g * 0.004, fx: 390, fy: 330, cy: 1000};
  return (
    <FigFrame cam={cam} shake={shakeAt(g, TAP + 2, 5, 10)}>
      <ScanFigure lift={lift} field={lerp(g, TAP - 2, TAP + 8, 0, 1)} phase={g / 30} coilGlow={lerp(g, TAP - 4, TAP + 2, 0, 1)} chip={Math.min(1, k * 1.1)} cardCoil={1} />
    </FigFrame>
  );
};

// flash 2: £0.00 over a coin stack that refuses to move
const Flash2: React.FC<{g: number}> = ({g}) => {
  const l = g - F2;
  const pop = sp(l, {damping: 10, stiffness: 300});
  const blink = l > 14 && Math.floor((l - 14) / 5) % 2 === 1 ? 0.3 : 1;
  const wob = l > 8 ? Math.sin((l - 8) * 1.1) * 18 * Math.exp(-(l - 8) / 6) : 0;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(540 980) scale(${(0.9 + 0.1 * pop) * (1 + l * 0.004)})`}>
          <text y={-150} textAnchor="middle" fill={C.gold} opacity={blink} fontFamily={ANTON} fontSize={250} letterSpacing={6}>£0.00</text>
          <text y={-410} textAnchor="middle" fill={CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={40} letterSpacing={10}>MONEY MOVED</text>
          <g transform="translate(0 330) scale(1.5)">
            {Array.from({length: 6}, (_, i) => <Coin key={i} x={i === 5 ? wob : 0} y={-i * 22} />)}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// flash 3: APPROVED slams onto the packet
const Flash3: React.FC<{g: number}> = ({g}) => {
  const l = g - F3;
  const stamp = lerp(l, 2, 6, 0, 1, Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${shakeAt(g, F3 + 6, 6, 16)[0] + 540} ${shakeAt(g, F3 + 6, 6, 16)[1] + 960}) scale(${2.0 + l * 0.006})`}>
          <Packet x={0} y={0} w={460} h={140}>
            <g opacity={1 - 0.8 * stamp}>
              <Label x={-200} y={-14} text="•••• 4821" size={36} />
              <Label x={-200} y={40} text="CODE 9F26…" size={36} />
            </g>
          </Packet>
          <Stamp text="APPROVED" p={stamp} size={50} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// flash 4: the half-second clock drains to zero
const Flash4: React.FC<{g: number}> = ({g}) => {
  const l = g - F4;
  const t = Math.max(0, 0.5 - 0.5 * lerp(l, 2, end - F4 - 4, 0, 1, (x) => x));
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(540 980) scale(${1.05 + l * 0.006}) rotate(${-3 + l * 0.15})`}><Timer t={Math.round(t * 100) / 100} /></g>
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = wordCaps(0, ['When you *tap*', 'your card,', '*no money*', 'moves', "Here's what", '*actually* happens'], SHOTS.base);
const CUES: Cue[] = [
  [TAP, 'paper-title-card-seat-01', 0.6],
  [TAP + 2, 'hologram-scan-ping-01', 0.45],
  [F2, 'small-door-latch-close-02', 0.5],
  [F3 + 6, 'paper-title-card-seat-03', 0.85],
  [F4, 'power-core-spool-up-03', 0.35],
];

export const Block0: React.FC = () => {
  const g = useCurrentFrame();
  const Flash = g < F2 ? Flash1 : g < F3 ? Flash2 : g < F4 ? Flash3 : Flash4;
  return (
    <AbsoluteFill>
      <Background />
      <Flash g={g} />
      <AbsoluteFill><svg width={1080} height={1920}><Title g={g} /></svg></AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK0_FRAMES = end;
