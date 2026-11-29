// Ep02 block 0: the cold open (line 0). "Scientists once made an AI believe it was the Golden Gate Bridge.
// And they still can't fully explain how it works." Hook title from frame 0; four flashes landing on the words:
// (1) sealed black box, a chat bubble types out of it; (2) the bridge draws on; (3) back to the box, the scan band
// rips it open on "can't"; (4) push into the tangle.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {BlackBox, ChatBubble, Tangle} from '../ai';
import {Background, C, Captions, Cap, Cue, lerp, Sfx, shakeAt} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {Bridge} from './Bridge';

export const SHOTS = shotsFrom(0, 0);
const {end} = SHOTS;
const W = wordsOf(0, SHOTS.base); // Scientists once made an AI believe it was the Golden Gate Bridge. And they still can't fully explain how it works.
const AI = W[4], BELIEVE = W[5], GOLDEN = W[9], AND = W[12], CANT = W[15], HOW = W[18];
const F2 = GOLDEN - 4, F3 = AND - 4, F4 = HOW - 4;
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

// hook title, full strength on frame 0 (it is the thumbnail frame)
const Title: React.FC<{g: number}> = ({g}) => {
  const out = lerp(g, end - 6, end, 1, 0);
  const bump = g >= F3 ? 1 + 0.04 * Math.exp(-(g - F3) / 6) : 1;
  return (
    <g transform={`translate(540 250) scale(${bump})`} opacity={out}>
      <rect x={-480} y={-130} width={960} height={250} rx={30} fill={CUT.scan} opacity={0.75} />
      <text y={-14} textAnchor="middle" fontFamily={ANTON} fontSize={108} letterSpacing={2} fill={C.gold}>NO ONE FULLY KNOWS</text>
      <text y={92} textAnchor="middle" fontFamily={ANTON} fontSize={92} letterSpacing={4} fill={C.cream}>HOW AI WORKS</text>
    </g>
  );
};

const Stage: React.FC<{s: number; cx?: number; cy?: number; shake?: [number, number]; children: React.ReactNode}> = ({s, cx = 540, cy = 980, shake = [0, 0], children}) => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <g transform={`translate(${cx + shake[0]} ${cy + shake[1]}) scale(${s}) translate(${-cx} ${-cy})`}>{children}</g>
    </svg>
  </AbsoluteFill>
);

// flash 1: the sealed box; it pulses on "AI"; a bubble types out of it on "believe it was the..."
const Flash1: React.FC<{g: number}> = ({g}) => {
  const pulse = g >= AI ? Math.exp(-(g - AI) / 8) : 0;
  const bub = sp(g - BELIEVE + 2, {damping: 12, stiffness: 240});
  const typed = lerp(g, BELIEVE, F2 + 2, 0, 0.62, (x) => x); // "I am the Golden Gate" reaches "Golden" as the cut lands
  return (
    <Stage s={1 + g * 0.0025} cy={1000}>
      <BlackBox x={540} y={900} a={250} H={280} glow={0.25 + 0.75 * pulse} t={g} id="b0a" />
      <ChatBubble x={590} y={600} w={760} size={62} text="I am the Golden Gate Bridge." shown={typed} s={bub} tail="left" />
    </Stage>
  );
};

// flash 2: the bridge draws on
const Flash2: React.FC<{g: number}> = ({g}) => {
  const l = g - F2;
  const p = lerp(l, 0, F3 - F2 - 4, 0.05, 1, Easing.out(Easing.quad));
  const punch = sp(l, {damping: 12, stiffness: 260});
  return (
    <Stage s={(1.12 + 0.08 * punch) * (1 + l * 0.003)} cy={980}>
      <Bridge x={540} deckY={1080} span={430} towerH={340} p={p} glow={lerp(l, 10, 30, 0, 1)} />
    </Stage>
  );
};

// flash 3: back to the box (bigger); the scan band rips it open on "can't"
const Flash3: React.FC<{g: number}> = ({g}) => {
  const l = g - F3;
  const open = lerp(g, CANT - 2, CANT + 8, 0, 1, Easing.out(Easing.cubic));
  return (
    <Stage s={1.12 + l * 0.003} cy={1010} shake={shakeAt(g, CANT + 2, 6, 14)}>
      <BlackBox x={540} y={860} a={300} H={330} open={open} glow={open * 0.6} t={g} tangleP={lerp(g, CANT, CANT + 14, 0.2, 1)} id="b0b" />
    </Stage>
  );
};

// flash 4: push into the tangle on "how it works"
const Flash4: React.FC<{g: number}> = ({g}) => {
  const l = g - F4;
  const punch = sp(l, {damping: 13, stiffness: 220});
  return (
    <Stage s={(0.92 + 0.08 * punch) * (1 + l * 0.004)} cy={1000}>
      <rect x={-200} y={420} width={1480} height={1180} fill={CUT.scan} opacity={0.85} />
      {[420, 1600].map((y, i) => <line key={i} x1={-200} x2={1280} y1={y} y2={y} stroke={C.gold} strokeWidth={5} />)}
      <Tangle x={0} y={430} w={1080} h={1160} n={110} seed={11} t={g * 1.4} lit={0.6} wiggle={14} stroke={4} />
    </Stage>
  );
};

const CAPS: Cap[] = wordCaps(0, ['Scientists once', 'made an *AI*', 'believe it was', 'the *Golden Gate Bridge*', 'And they still', "*can't* fully", 'explain', 'how it works'], SHOTS.base);
// placeholder cues from the house kit; the sound pass (skill step 6) swaps in library sounds
const CUES: Cue[] = [
  [AI, 'el/blip', 0.45],
  [BELIEVE, 'el/reveal', 0.5],
  [F2, 'el/whoosh_a', 0.3],
  [CANT, 'el/whoosh_c', 0.4],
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
