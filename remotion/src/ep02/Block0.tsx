// Ep02 block 0: the cold open (line 0). "Scientists once made an AI believe it was the Golden Gate Bridge.
// And they still can't fully explain how it works." Hook title from frame 0, then ONE continuous scene (user note:
// four hard-cut flashes read as incoherent, and the bubble text must stay up long enough to read).
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {BlackBox, ChatBubble} from '../ai';
import {Background, C, Captions, Cap, Cue, lerp, Sfx, shakeAt} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {Bridge} from './Bridge';

export const SHOTS = shotsFrom(0, 0);
const {end} = SHOTS;
const W = wordsOf(0, SHOTS.base); // Scientists once made an AI believe it was the Golden Gate Bridge. And they still can't fully explain how it works.
const AI = W[4], BELIEVE = W[5], GOLDEN = W[9], AND = W[12], CANT = W[15], HOW = W[18];
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

// hook title, full strength on frame 0 (it is the thumbnail frame)
const Title: React.FC<{g: number}> = ({g}) => {
  const out = lerp(g, end - 6, end, 1, 0);
  const bump = g >= CANT ? 1 + 0.04 * Math.exp(-(g - CANT) / 6) : 1;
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

// one continuous scene (no hard cuts): box -> bubble "I am the Golden Gate Bridge." (held ~4s) -> the bridge draws
// behind the box on "Golden Gate Bridge" -> camera pushes in, the scan band rips the box open on "can't" -> "?" on "how".
const BX = 540, BY = 1010, BA = 215, BH = 240;
const Scene: React.FC<{g: number}> = ({g}) => {
  const pulse = g >= AI ? Math.exp(-(g - AI) / 10) : 0;
  const bub = sp(g - (BELIEVE - 6), {damping: 12, stiffness: 240});
  const typed = lerp(g, BELIEVE - 6, BELIEVE + 8, 0, 1, (x) => x);
  const bridgeP = lerp(g, GOLDEN - 6, AND - 6, 0, 1, Easing.out(Easing.quad));
  const push = lerp(g, AND - 6, end, 0, 1, Easing.inOut(Easing.cubic));
  const open = lerp(g, CANT - 2, CANT + 9, 0, 1, Easing.out(Easing.cubic));
  const dimBg = 1 - 0.55 * open;
  const q = sp(g - (HOW - 4), {damping: 10, stiffness: 220});
  const s = (1 + g * 0.0012) * (1 + 0.16 * push);
  const cy = 980 - 50 * push; // push in while lifting the box clear of the caption zone
  const sh = shakeAt(g, CANT + 2, 6, 12);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${540 + sh[0]} ${cy + sh[1]}) scale(${s}) translate(-540 ${-cy})`}>
          <g opacity={dimBg}>
            <Bridge x={540} deckY={1120} span={560} towerH={400} p={bridgeP} glow={lerp(g, GOLDEN + 6, GOLDEN + 20, 0, 1) * (1 - open)} />
          </g>
          <BlackBox x={BX} y={BY} a={BA} H={BH} open={open} glow={Math.max(0.2 + 0.8 * pulse, open * 0.6)} t={g} tangleP={lerp(g, CANT, CANT + 14, 0.2, 1)} id="b0" />
          {q > 0.01 ? (
            <text x={BX} y={BY + 40} textAnchor="middle" fontFamily={ANTON} fontSize={260 * q} fill={C.gold} opacity={Math.min(1, q * 1.4)}
              style={{filter: `drop-shadow(0 0 18px ${C.gold})`}}>?</text>
          ) : null}
        </g>
        {/* the bubble stays screen-fixed under the title so it can be read for its whole life */}
        <g opacity={1 - 0.45 * open}>
          <ChatBubble x={540} y={560} w={820} size={58} text="I am the Golden Gate Bridge." shown={typed} s={bub} tail="left" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = wordCaps(0, ['Scientists once', 'made an *AI*', 'believe it was', 'the *Golden Gate Bridge*', 'And they still', "*can't* fully", 'explain', 'how it works'], SHOTS.base);
// sound pass: Lumina library first (lib/), house kit (el/) only where the library had nothing better
const CUES: Cue[] = [
  [AI, 'lib/scanner-focus-acquired-01', 0.5], // the box glows on "AI"
  [BELIEVE - 6, 'lib/phone-notification-pop-01', 0.6], // the bubble
  [CANT, 'el/whoosh_c', 0.4], // the scan band rips it open
];

export const Block0: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <Scene g={g} />
      <AbsoluteFill><svg width={1080} height={1920}><Title g={g} /></svg></AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK0_FRAMES = end;
