// Style lab (1 Dec 2026): the same 13 s beat of ep05 in three looks. Shared timeline + 2D overlay (title band, stopwatch,
// captions) so the only variable between the three renders is the world style.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {C, Cap, Captions, FONT, lerp, lineCaps} from '../Parts';

// ---------- timeline (frames @30)
export const T = {
  A: 0, // hook: the AI types; one word vs a lifetime of sums
  B: 120, // "so let's slow it down": rewind
  TAP: 182, // thumb taps send
  C: 165, // zero seconds: message breaks into word-pieces
  D: 270, // pieces race off down the cable to the data centre
  END: 390,
};
export const AI_WORDS = ['Planes', 'stay', 'up', 'because', 'their', 'wings'];
export const MSG = 'How do planes stay up?';
export const PIECES = ['How', ' do', ' planes', ' stay', ' up', '?'];

// screen state shared by all styles
export const screenState = (f: number) => {
  const typed = f < T.B ? Math.max(0, Math.min(AI_WORDS.length, Math.floor((f - 18) / 15) + 1)) : Math.max(0, AI_WORDS.length - Math.floor((f - T.B) * 0.45));
  const rewind = lerp(f, T.B + 16, T.B + 40, 0, 1); // the sent bubble flies back into the input
  const sentBack = f >= T.B ? rewind : 0;
  const inputText = sentBack >= 1 && f < T.TAP + 6 ? MSG : '';
  const tap = f >= T.TAP ? Math.max(0, 1 - (f - T.TAP) / 14) : 0;
  return {typed: f < T.B + 16 ? typed : 0, showUser: f < T.B + 16, sentBack, inputText, tap};
};
// stopwatch: 0.000 until the tap, then slowed-down time
export const clock = (f: number) => (f < T.TAP ? 0 : f < T.D ? lerp(f, T.TAP, T.D, 0, 0.004) : lerp(f, T.D, T.END, 0.004, 0.05));
// each word-piece: rise out of the phone (C), then ride the cable (D). returns {rise 0..1, ride 0..1}
export const pieceT = (f: number, i: number) => ({
  rise: lerp(f, T.TAP + 10 + i * 5, T.TAP + 40 + i * 5, 0, 1),
  ride: lerp(f, T.D + 6 + i * 9, T.D + 76 + i * 9, 0, 1),
});
// the "one word vs a lifetime" bars
export const barsT = (f: number) => ({
  grow: lerp(f, 34, 96, 0, 1),
  out: lerp(f, T.B, T.B + 22, 0, 1),
});

const CAPS: Cap[] = [
  ...lineCaps(0, 118, ['Every word', '*ChatGPT* types', 'takes more *maths*', 'than you could do', 'in your *whole life.*']),
  ...lineCaps(120, 163, ['So let\'s', '*slow it down.*']),
  ...lineCaps(165, 268, ['*Zero seconds.*', 'You hit *send*,', 'and your phone', 'chops your message', 'into *word-pieces.*']),
  ...lineCaps(270, 390, ['So the pieces', 'race off as *light*,', 'down glass cables,', 'to a *building*', 'full of computers.']),
];

const Title: React.FC<{f: number}> = ({f}) => {
  const o = 1 - lerp(f, T.B - 6, T.B + 10, 0, 1);
  if (o <= 0) return null;
  return (
    <g transform="translate(540 250)" opacity={o}>
      <rect x={-490} y={-148} width={980} height={292} rx={30} fill={CUT.scan} opacity={0.82} />
      <text y={-34} textAnchor="middle" fontFamily={ANTON} fontSize={112} letterSpacing={2} fill={C.gold}>EVERY WORD</text>
      <text y={64} textAnchor="middle" fontFamily={ANTON} fontSize={92} letterSpacing={4} fill={C.cream}>A LIFETIME OF MATHS</text>
      <text y={118} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={28} letterSpacing={2} fill={C.dim}>Estimate from model size · sources in description</text>
    </g>
  );
};

const Stopwatch: React.FC<{f: number}> = ({f}) => {
  const o = lerp(f, T.B + 8, T.B + 22, 0, 1);
  if (o <= 0) return null;
  const tapPop = f >= T.TAP ? 1 + 0.08 * Math.exp(-(f - T.TAP) / 5) : 1;
  return (
    <g transform={`translate(540 210) scale(${(0.9 + 0.1 * o) * tapPop})`} opacity={o}>
      <rect x={-250} y={-92} width={500} height={184} rx={92} fill={CUT.scan} opacity={0.85} />
      <rect x={-250} y={-92} width={500} height={184} rx={92} fill="none" stroke={C.gold} strokeWidth={5} />
      <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={104} fill={C.cream} style={{fontVariantNumeric: 'tabular-nums'}}>{clock(f).toFixed(3)}</text>
      <text y={74} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={6} fill={C.gold}>SECONDS AFTER SEND</text>
    </g>
  );
};

export const Overlay: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill><svg width={1080} height={1920}><Title f={f} /><Stopwatch f={f} /></svg></AbsoluteFill>
      <Captions caps={CAPS} />
    </>
  );
};
