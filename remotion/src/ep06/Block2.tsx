// Ep06 block 2: consequences 3 (asteroids) and 4 (Mercury). Shots 6-10.
// 6 the swarm eats along the belt. 7 balance: the whole belt vs the Moon (2D), robots strip the pile.
// 8 Mercury being peeled. 9 target lock → close to the Sun → cutaway (iron core) → stream → ring of panels.
// 10 the ring dims the Sun and Earth freezes.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Captions, Cap, Cue, Sfx} from '../Parts';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {BG, smooth} from './kit3d';
import {BeltEaten, EarthFreeze, MercuryPeel, MercurySwarm} from './scenes';
import {Balance, panOf} from './flat';
import {NumberStamp, Rail, SourceTag, sp, Vignette} from './overlay';

export const SHOTS = shotsFrom(6, 10);
const {s6, s7, s8, s9, s10, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W6 = w(6), W7 = w(7), W8 = w(8), W9 = w(9), W10 = w(10);
const THREE_ = W6[0], FOUR_ = W8[0];

const CAPS: Cap[] = [
  ...wordCaps(6, ['*Three.*', 'They run out', 'of *asteroids.*'], SHOTS.base),
  ...wordCaps(7, ['The whole', 'asteroid belt weighs', 'about *four per cent*', 'of our Moon.', 'Robots that keep copying', 'get through it *fast.*'], SHOTS.base),
  ...wordCaps(8, ['*Four.*', 'So they', '*take apart* a planet.'], SHOTS.base),
  ...wordCaps(9, ['Mercury is', 'the favourite *target:*', 'close to the Sun,', 'and full of *metal.*', 'Researchers', 'have sketched robots', 'turning it', 'into a swarm', 'of *solar panels.*'], SHOTS.base),
  ...wordCaps(10, ['Catch enough *sunlight,*', 'and Earth goes', '*cold and dark.*'], SHOTS.base),
];

// ---------- shot 7 (2D): balance
const BELT = W7[3], WEIGHS = W7[4], FOUR = W7[6], MOON = W7[11], ROBOTS = W7[12], COPYING = W7[15], FAST = W7[19];
const BalanceShot: React.FC<{g: number}> = ({g}) => {
  const tip = sp(g - WEIGHS + 2, {damping: 9, stiffness: 120});
  const drain = smooth((g - COPYING) / (FAST - COPYING + 4));
  const tilt = 17 * tip + 7 * drain + 0.6 * Math.sin(g / 9) * tip;
  const pile = Math.round(42 * (1 - drain));
  // robots: 1 lands on the pile at "Robots", then doubling every 7 frames; they leave on "fast"
  const n = g < ROBOTS ? 0 : Math.min(16, 2 ** Math.floor((g - ROBOTS) / 7));
  const leave = smooth((g - FAST) / 18);
  const robots = [...Array(n)].map((_, i) => {
    const a = (i / 16) * Math.PI * 2 * 1.618 + 0.3;
    const rr = 30 + 70 * Math.sqrt(i / 16);
    return {x: Math.cos(a) * rr * 1.5 - 400 * leave * (i % 2 ? 0.6 : 1), y: -95 - Math.abs(Math.sin(a)) * rr * 0.7 - 900 * leave, s: 0.7, eye: 1};
  });
  const lp = panOf(tilt, 'l');
  const four = sp(g - FOUR + 2, {damping: 10, stiffness: 260});
  const zoom = 1 + 0.0003 * (g - s7);
  const label = (x: number, y: number, text: string, o: number, col: string = CUT.bone, size = 54) => (
    <text x={x} y={y} textAnchor="middle" fontFamily={ANTON} fontSize={size} letterSpacing={2} fill={col} opacity={o}
      style={{paintOrder: 'stroke'}} stroke={CUT.scan} strokeWidth={10}>{text}</text>
  );
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, ${CUT.teal} 0%, ${CUT.page} 60%, #021012 100%)`, transform: `scale(${zoom})`}}>
      <Balance tilt={tilt} pile={pile} robots={robots}>
        {label(Math.max(200, lp[0]), lp[1] + 125, 'THE WHOLE BELT', Math.min(1, Math.max(0, (g - BELT + 4) / 8)))}
        {label(Math.min(880, panOf(tilt, 'r')[0]), panOf(tilt, 'r')[1] + 125, 'OUR MOON', Math.min(1, Math.max(0, (g - WEIGHS) / 8)))}
        {four > 0.01 ? (
          <g transform={`translate(${Math.max(230, lp[0])} ${lp[1] - 300}) scale(${0.5 + 0.5 * four})`} opacity={Math.min(1, four * 2) * (1 - smooth((g - ROBOTS + 6) / 8))}>
            {label(0, 0, '4%', 1, CUT.amber, 190)}
          </g>
        ) : null}
      </Balance>
    </AbsoluteFill>
  );
};

const Scene3D: React.FC<{g: number}> = ({g}) => {
  if (g < s7) return <BeltEaten t={g - s6} />;
  if (g < s8) return null;
  if (g < s9) return <MercuryPeel t={g - s8 + 6} rate={1.6} />;
  if (g < s10) {
    const b = (x: number) => x - s9;
    return <MercurySwarm t={g - s9} beats={{target: b(W9[4]), close: b(W9[5]), full: b(W9[10]), researchers: b(W9[13]), swarm: b(W9[20]), panels: b(W9[23])}} />;
  }
  const b = (x: number) => x - s10;
  return <EarthFreeze t={g - s10} beats={{enough: b(W10[1]), earth: b(W10[4]), cold: b(W10[6]), dark: b(W10[8])}} />;
};

const CUES: Cue[] = [
  [THREE_ - 1, 'lib/cinematic-chapter-card-thump-03', 0.8],
  [s6 + 4, 'lib/jet-interior-takeoff-rumble-01', 0.35], // the swarm grinds through the belt
  [WEIGHS, 'lib/rotary-dial-reaches-its-end-stop-01', 0.6], // the balance tips
  [FOUR - 2, 'lib/clean-title-reveal-with-soft-hit-02', 0.6], // 4%
  [ROBOTS, 'lib/arcade-cracker-pop-02', 0.45, 1.1], [ROBOTS + 14, 'lib/arcade-cracker-pop-03', 0.45, 1.3],
  [FAST, 'el/whoosh_c', 0.6],
  [FOUR_ - 1, 'lib/cinematic-chapter-card-thump-01', 0.8],
  [s8 + 4, 'lib/heavy-crunch-under-falling-weight-01', 0.5], // peeling Mercury
  [W9[4] - 2, 'lib/scanner-focus-acquired-01', 0.6], // target lock
  [W9[5] - 6, 'lib/short-zoom-out-whoosh-01', 0.5], // pull back to the Sun
  [W9[10] - 2, 'lib/paper-cutaway-split-view-slide-01', 0.6], // cutaway
  [W9[13] + 8, 'el/whoosh_a', 0.4], // the stream leaves Mercury
  [W9[20] - 10, 'lib/wide-product-reveal-swell-01', 0.5], // the ring completes
  [W10[1], 'lib/survey-drone-bay-loses-power-01', 0.5], // the Sun dims
  [W10[4], 'lib/frost-spell-cast-01', 0.6], // frost
];

export const Block2: React.FC = () => {
  const g = useCurrentFrame();
  const flat = g >= s7 && g < s8;
  const cur = g < s8 ? 3 : 4;
  const curAt = g < s8 ? THREE_ + 22 : FOUR_ + 22;
  const dimV = g >= s10 ? 0.55 + 0.3 * smooth((g - s10 - 20) / 70) : 0.55;
  const coreTag = g >= s9 + (W9[10] - s9) && g < s9 + (W9[13] - s9) - 4;
  return (
    <AbsoluteFill style={{background: BG}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 800}} gl={{antialias: true}}>
        <Scene3D g={g} />
      </ThreeCanvas>
      <Vignette v={dimV} />
      {flat ? <BalanceShot g={g} /> : null}
      {flat ? <SourceTag text="BELT ≈ 4% OF THE MOON'S MASS · NASA" o={Math.min(1, Math.max(0, (g - FOUR) / 8))} /> : null}
      {coreTag ? <SourceTag text="IRON CORE" y={1300} o={Math.min(1, (g - W9[10] - 4) / 6)} /> : null}
      {g >= W9[13] - 2 && g < s10 ? <SourceTag text="ARMSTRONG & SANDBERG, 2013" o={Math.min(1, (g - W9[13] + 2) / 8)} /> : null}
      <Rail f={g} cur={cur} curAt={curAt} />
      <NumberStamp f={g} at={THREE_ - 1} k={3} />
      <NumberStamp f={g} at={FOUR_ - 1} k={4} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK2_FRAMES = end;
