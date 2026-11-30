// Ep03 block 0: the cold open (line 0). "In 2012, a student with two gaming graphics cards in his bedroom beat the best
// AI labs on Earth. What he found still runs every chatbot you use."
// One continuous scene. Frame 0: a graphics card fills the stage, fans spinning, scan band open on its flickering cores,
// hook title + source tag on top. "two": a second card joins. "bedroom": both fly into the PC of a tiny bedroom.
// "best AI labs": three lab towers rise, dwarfing the room. "labs/Earth": an amber beam from the PC, their lights go out.
// "every chatbot": the labs sink, a wire runs from the PC to chat bubbles.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {ChatBubble} from '../ai';
import {Background, C, Captions, Cap, Cue, FONT, lerp, Pt, Sfx, shakeAt, Wire} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {CARD_CENTRE, GpuCard, Lab, P, Room, towerPanel} from './kit';

export const SHOTS = shotsFrom(0, 0);
const {end} = SHOTS;
const W = wordsOf(0, SHOTS.base);
const TWO = W[5], GRAPHICS = W[7], BED = W[11], BEAT = W[12], BEST = W[14], LABS = W[16], EARTH = W[18], WHAT = W[19], STILL = W[22], EVERY = W[24], CHATBOT = W[25];
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const inOut = Easing.inOut(Easing.cubic);

// ---------- world layout (drawn under a camera that scales about (540, 900))
const RX = 300, RY = 820; // room origin
const LABS_AT: {ox: number; oy: number; W: number; H: number}[] = [
  {ox: 870, oy: 830, W: 120, H: 540},
  {ox: 740, oy: 880, W: 120, H: 500},
  {ox: 960, oy: 930, W: 120, H: 590},
];
const TP = towerPanel(RX, RY);
const labFace = (k: number): Pt => { const L = LABS_AT[k]; return P(L.ox, L.oy, L.W, L.W / 2, L.H * 0.55); };
const BUB: Pt = [650, 560]; // screen space, between the title and the room's back wall

const Title: React.FC<{g: number}> = ({g}) => {
  const out = lerp(g, end - 8, end, 1, 0);
  const bump = g >= BEAT ? 1 + 0.035 * Math.exp(-(g - BEAT) / 6) : 1;
  return (
    <g transform={`translate(540 250) scale(${bump})`} opacity={out}>
      <rect x={-490} y={-148} width={980} height={292} rx={30} fill={CUT.scan} opacity={0.78} />
      <text y={-34} textAnchor="middle" fontFamily={ANTON} fontSize={104} letterSpacing={2} fill={C.gold}>TWO GAMING CARDS</text>
      <text y={64} textAnchor="middle" fontFamily={ANTON} fontSize={92} letterSpacing={4} fill={C.cream}>BEAT THE AI LABS</text>
      <text y={118} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={30} letterSpacing={2} fill={C.dim}>AlexNet · University of Toronto, 2012</text>
    </g>
  );
};

// the hero cards: screen-space, big at first, then they fly into the tower's glass panel
const fly = (g: number) => lerp(g, BED - 6, BED + 14, 0, 1, inOut);
const Hero: React.FC<{g: number; cam: (p: Pt) => Pt; camS: number}> = ({g, cam, camS}) => {
  const f = fly(g);
  if (f >= 1) return null;
  const two = sp(g - (TWO - 4), {damping: 13, stiffness: 200});
  const target = cam(TP);
  const cards = [
    {c: [540, 980 - 190 * two] as Pt, k: 1.42 - 0.22 * two, open: 1, o: 1, id: 'hA'},
    {c: [540, 1150 + (1 - two) * 700] as Pt, k: 1.15, open: lerp(g, GRAPHICS - 4, GRAPHICS + 10, 0, 1), o: two > 0.01 ? 1 : 0, id: 'hB'},
  ];
  return (
    <g opacity={1 - lerp(g, BED + 6, BED + 14, 0, 1)}>
      {cards.map(({c, k, open, o, id}, i) => {
        if (o <= 0) return null;
        const tgt: Pt = [target[0], target[1] + (i ? 14 : -14) * camS];
        const x = c[0] + (tgt[0] - c[0]) * f, y = c[1] + (tgt[1] - c[1]) * f;
        const s = k * Math.pow(0.05 * camS / k, f);
        return (
          <g key={id} transform={`translate(${x} ${y}) scale(${s}) translate(${-CARD_CENTRE[0]} ${-CARD_CENTRE[1]})`}>
            <GpuCard ox={0} oy={0} t={g + i * 11} open={open} glow={0.35} id={id} />
          </g>
        );
      })}
    </g>
  );
};

const Scene: React.FC<{g: number}> = ({g}) => {
  const roomIn = lerp(g, BED - 8, BED + 10, 0, 1);
  const camS = 0.82 * (1 + 0.0003 * g) * (1 + 0.05 * lerp(g, LABS, EARTH + 6, 0, 1) * Math.exp(-Math.max(0, g - EARTH) / 30));
  const cam = ([x, y]: Pt): Pt => [540 + (x - 540) * camS, 1060 + (y - 900) * camS];
  const sh = shakeAt(g, EARTH + 2, 6, 12);
  const sink = lerp(g, WHAT, WHAT + 16, 0, 1, inOut);
  const beamP = lerp(g, LABS - 8, LABS + 4, 0, 1);
  const beamOut = 1 - lerp(g, WHAT, WHAT + 10, 0, 1);
  const wireP = lerp(g, STILL - 4, EVERY - 2, 0, 1, inOut);
  const b1 = sp(g - (EVERY - 4), {damping: 12, stiffness: 240});
  const b2 = sp(g - (CHATBOT + 2), {damping: 12, stiffness: 240});
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${sh[0]} ${sh[1]})`}>
          <g transform={`translate(540 1060) scale(${camS}) translate(-540 -900)`}>
            <g transform={`translate(${RX} ${RY + (1 - roomIn) * 60}) scale(${0.9 + 0.1 * roomIn}) translate(${-RX} ${-RY})`}>
              <Room ox={RX} oy={RY} t={g} cards={g >= BED + 10 ? 1 : 0} glow={Math.max(lerp(g, BED + 10, BED + 16, 0, 0.7) * (1 - lerp(g, BEAT, BEAT + 10, 0, 0.3)), lerp(g, LABS - 8, LABS, 0, 1) * beamOut, wireP * 0.8)} p={roomIn} />
            </g>
            {LABS_AT.map((L, k) => {
              const rise = lerp(g, BEAT - 4 + k * 7, BEST + 14 + k * 7, 0, 1, Easing.out(Easing.cubic));
              const off = lerp(g, LABS + 2 + k * 8, LABS + 14 + k * 8, 1, 0);
              return <g key={k} opacity={1 - sink}><Lab ox={L.ox} oy={L.oy} W={L.W} H={L.H * rise * (1 - 0.6 * sink)} lit={off} /></g>;
            })}
            {beamP > 0 && beamOut > 0.01 ? (
              <g opacity={beamOut}>{[1, 0, 2].map((k, i) => <Wire key={k} pts={[TP, labFace(k)]} p={lerp(g, LABS - 8 + i * 5, LABS + 2 + i * 5, 0, 1)} lit={1} w={7} />)}</g>
            ) : null}
          </g>
          {wireP > 0 ? (() => { const t0 = cam(TP); return <Wire pts={[t0, [t0[0] + 120, t0[1] - 40], [BUB[0] - 180, BUB[1] + 150], [BUB[0] - 180, BUB[1] + 70]]} p={wireP} lit={0.6} flow={g * 3} w={6} />; })() : null}
          <ChatBubble x={BUB[0]} y={BUB[1]} w={600} size={50} text="Hi! How can I help?" s={b1} tail="left" />
          <ChatBubble x={BUB[0] + 90} y={BUB[1] + 150} w={460} size={44} text="Ask me anything." s={b2} tail="left" dark />
        </g>
        <Hero g={g} cam={cam} camS={camS} />
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = wordCaps(0, ['In 2012,', 'a *student*', 'with *two gaming*', '*graphics cards*', 'in his *bedroom*', '*beat* the best', '*AI labs* on Earth.', 'What he found', 'still runs', '*every chatbot*', 'you use.'], SHOTS.base);

// sound pass: Lumina library first (lib/), house kit (el/) only where the library had nothing better
const CUES: Cue[] = [
  [0, 'lib/power-core-spool-up-01', 0.9], // the card is already running on frame 0
  [TWO - 4, 'lib/menu-item-snaps-into-a-slot-01', 0.6], // the second card
  [BED - 6, 'lib/short-zoom-out-whoosh-01', 0.6], // pull back into the bedroom
  [BEAT - 2, 'lib/wide-product-reveal-swell-01', 0.45], // the labs rise
  [LABS - 8, 'lib/pulse-laser-burst-01', 0.7], // the beam
  [LABS + 2, 'lib/survey-drone-bay-loses-power-01', 0.55], // their lights go out
  [EVERY - 4, 'lib/phone-notification-pop-01', 0.55], // every chatbot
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
