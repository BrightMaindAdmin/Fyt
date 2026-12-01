// Ep05 block 1: lines 1-3. The lock, the key exchange, the old lock, the quantum threat, the new lock.
// L1 "Here's the lock. When your phone talks to your bank, the two agree a secret key."
// L2 "For years, that key hid inside maths that ordinary computers can't undo."
// L3 "But a big enough quantum computer could. So the internet is switching to a new lock."
import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {Captions, Cap, Cue, FONT, lerp, shakeAt, Sfx, Wire} from '../Parts';
import {ANTON} from '../fonts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {Bank, BR, BrightBg, DotGrid, inOut, Key, Padlock, Phone, QChip} from './kit';

export const SHOTS = shotsFrom(1, 3);
const {s1, s2, s3, end} = SHOTS;
const W1 = wordsOf(1, SHOTS.base), W2 = wordsOf(2, SHOTS.base), W3 = wordsOf(3, SHOTS.base);
const PHONE_W = W1[5], BANK_W = W1[9], AGREE = W1[12], SECRET = W1[14];
const HID = W2[4], MATHS = W2[6], ORDINARY = W2[8], UNDO = W2[11];
const QUANTUM = W3[4], COULD = W3[6], SWITCHING = W3[11], NEW = W3[14];
const sp = (f: number, cfg = {damping: 12, stiffness: 220}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

const PH: [number, number] = [250, 980], BK: [number, number] = [830, 1310];

const Laptop: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-130} y={-170} width={260} height={170} rx={14} fill={BR.ink} />
    <rect x={-115} y={-156} width={230} height={140} rx={6} fill={BR.sky} />
    <path d="M -170 0 L 170 0 L 150 26 L -150 26 Z" fill="#9AA9AE" />
    <text y={70} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} letterSpacing={2} fill={BR.sub}>ORDINARY COMPUTER</text>
  </g>
);

const Scene: React.FC<{g: number}> = ({g}) => {
  // --- line 1: lock, then phone + bank + key exchange
  const lockIn = sp(g - s1);
  const toTop = lerp(g, PHONE_W - 6, PHONE_W + 12, 0, 1, inOut);
  const lockX = 540, lockY = 860 - 330 * toTop, lockS = (0.95 - 0.5 * toTop) * lockIn;
  const phoneIn = sp(g - (PHONE_W - 4));
  const bankIn = sp(g - (BANK_W - 4));
  const wireP = lerp(g, BANK_W, BANK_W + 14, 0, 1);
  const keyRide = lerp(g, AGREE - 2, SECRET + 6, 0, 1, inOut);
  const mid: [number, number] = [(PH[0] + BK[0]) / 2, 1080];
  const wirePts: [number, number][] = [[PH[0] + 120, PH[1] + 120], [mid[0], mid[1] + 60], [BK[0] - 200, BK[1] - 140]];
  // --- line 2: phone + bank fade, the key flies into the (old) lock in the centre
  const l2 = lerp(g, s2 - 4, s2 + 10, 0, 1, inOut);
  const keyIntoLock = lerp(g, HID - 6, HID + 10, 0, 1, inOut);
  const oldLockY = lerp(g, s2 - 4, s2 + 14, lockY, 820, inOut);
  const oldLockS = lerp(g, s2 - 4, s2 + 14, lockS, 1.15, inOut);
  const mathsIn = lerp(g, MATHS - 4, MATHS + 6, 0, 1);
  const laptopX = g < ORDINARY - 4 ? 1400 : (() => {
    const t = g - (ORDINARY - 4);
    const hit = 14;
    return t < hit ? 1400 - (1400 - 830) * (t / hit) : 830 + 520 * (1 - Math.exp(-(t - hit) / 7));
  })();
  const bonk = g >= ORDINARY + 10 ? shakeAt(g, ORDINARY + 10, 6, 10) : [0, 0];
  // --- line 3: quantum computer lowers, the old lock shatters, the new lock slides in
  const qDown = lerp(g, QUANTUM - 8, QUANTUM + 12, -500, 420, inOut);
  const shatter = lerp(g, COULD - 2, COULD + 16, 0, 1);
  const qOut = lerp(g, SWITCHING - 8, SWITCHING + 4, 1, 0);
  const newIn = lerp(g, SWITCHING - 6, NEW + 4, 0, 1, inOut);
  const show1 = 1 - l2;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g opacity={show1}>
          {wireP > 0 ? <Wire pts={wirePts} p={wireP} lit={keyRide > 0 ? 0.6 : 0} w={8} /> : null}
          <g transform={`translate(0 ${(1 - phoneIn) * 600})`}><Phone x={PH[0]} y={PH[1]} s={0.55} /></g>
          <g transform={`translate(${(1 - bankIn) * 600} 0)`}><Bank x={BK[0]} y={BK[1]} s={0.85} /></g>
          {keyRide > 0 ? (<>
            <Key x={mid[0] + (PH[0] + 40 - mid[0]) * keyRide} y={mid[1] + (PH[1] + 60 - mid[1]) * keyRide} s={0.8} glow={1} />
            <Key x={mid[0] + (BK[0] - 60 - mid[0]) * keyRide} y={mid[1] + (BK[1] - 520 - mid[1]) * keyRide} s={0.8} glow={1} />
          </>) : null}
        </g>
        {g < s2 ? <Padlock x={lockX} y={lockY} s={lockS} o={show1} /> : null}
        {g >= s2 - 4 ? (
          <g transform={`translate(${bonk[0]} ${bonk[1]})`}>
            <Padlock x={540} y={oldLockY} s={oldLockS * (newIn > 0 ? 1 - newIn : 1)} shatter={shatter} o={1 - lerp(g, COULD + 10, COULD + 22, 0, 1)} face={
              <g opacity={mathsIn}>
                <text y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#E8F3EE">8,912,471,503</text>
                <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#8FB3AD">= ? × ?</text>
                <text y={95} textAnchor="middle" fontFamily={ANTON} fontSize={34} letterSpacing={4} fill={BR.amberL}>OLD LOCK</text>
              </g>
            } />
            {keyIntoLock > 0 && keyIntoLock < 1 ? <Key x={240 + 300 * keyIntoLock} y={600 + 220 * keyIntoLock} s={0.9 * (1 - 0.6 * keyIntoLock)} glow={1} /> : null}
          </g>
        ) : null}
        {g >= ORDINARY - 4 && g < s3 + 6 ? <Laptop x={laptopX} y={1180} s={0.9} /> : null}
        {g >= ORDINARY + 10 && g < UNDO + 20 ? (
          <text x={830} y={1290} textAnchor="middle" fontFamily={ANTON} fontSize={90} fill={BR.red} opacity={lerp(g, ORDINARY + 10, ORDINARY + 16, 0, 1)}>✕</text>
        ) : null}
        {g >= QUANTUM - 8 ? <QChip x={540} y={qDown - 200} s={0.9} o={qOut} t={g} /> : null}
        {newIn > 0 ? (
          <Padlock x={540 + (1 - newIn) * 700} y={860} s={1.15} face={
            <g>
              <g transform="translate(0 -20) scale(0.9)"><DotGrid cx={0} cy={0} n={5} d={52} ink={BR.amberL} r={8} /></g>
              <text y={118} textAnchor="middle" fontFamily={ANTON} fontSize={34} letterSpacing={4} fill={BR.amberL}>NEW LOCK</text>
            </g>
          } />
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(1, ["Here's the lock.", 'When your *phone*', 'talks to your *bank*,', 'the two agree', 'a *secret key*.'], SHOTS.base),
  ...wordCaps(2, ['For years,', 'that key hid', 'inside *maths*', 'that ordinary computers', "*can't undo*."], SHOTS.base),
  ...wordCaps(3, ['But a big enough', '*quantum computer*', 'could.', 'So the internet', 'is switching', 'to a *new lock*.'], SHOTS.base),
];

const CUES: Cue[] = [
  [s1, 'lib/armored-hatch-latch-dogs-engage-01', 0.5], // the lock lands
  [PHONE_W - 4, 'lib/short-zoom-out-whoosh-02', 0.45],
  [BANK_W - 4, 'lib/menu-item-snaps-into-a-slot-01', 0.5],
  [AGREE - 2, 'lib/dry-rope-drawn-over-a-beam-01', 0.4],
  [SECRET + 4, 'lib/journal-objective-stamped-complete-01', 0.45],
  [HID + 6, 'lib/modular-prop-insert-and-retention-click-01', 0.55],
  [ORDINARY + 10, 'lib/console-error-buzz-01', 0.35],
  [QUANTUM - 8, 'lib/power-core-spool-up-01', 0.5],
  [COULD - 2, 'lib/armor-break-dry-crack-and-scrape-03', 0.7],
  [NEW - 10, 'lib/heavy-cabinet-closes-on-a-latch-01', 0.5],
];

export const Block1: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <BrightBg g={g} window={1 - lerp(g, s2 - 4, s2 + 10, 0, 1)} />
      <Scene g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK1_FRAMES = end;
