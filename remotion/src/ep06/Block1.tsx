// Ep06 block 1: cold open, consequence 1 (lights) and 2 (debris). Shots 0-5.
// 0 swarm + hook title + "No.6 = 🤯"; flashes of shots 2, 5 and Mercury on "nobody planned for".
// 1 a robot lands, mines, builds, copies. 2 night sky fills with moving lights. 3 telescope field (2D).
// 4 Earth's crowded orbit shell. 5 one crash, a cascade, a rocket that can't get through.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Captions, Cap, Cue, Sfx} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {BG} from './kit3d';
import {SwarmScene} from './swarm';
import {Cascade, MercuryPeel, NightSky, OrbitShell, RockLanding} from './scenes';
import {Rooftop, Scope} from './flat';
import {Badge, HookTitle, NumberStamp, Rail, SourceTag, Vignette} from './overlay';

export const SHOTS = shotsFrom(0, 5);
const {s1, s2, s3, s4, s5, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W0 = w(0), W1 = w(1), W2 = w(2), W3 = w(3), W4 = w(4), W5 = w(5);
const SIX = W0[9], NOBODY = W0[11], PLANNED = W0[12], FOR = W0[13];
const ONE = W2[0], TWO = W4[0];
const MILLIONS = W3[0], ASTRONOMERS = W3[7];

const CAPS: Cap[] = [
  ...wordCaps(0, ['What if', 'robots *colonised*', 'the solar system?', 'Here are *six*', 'things nobody', '*planned for.*'], SHOTS.base),
  ...wordCaps(1, ['Say we send out', 'robots that *mine,*', '*build,*', 'and *copy themselves.*'], SHOTS.base),
  ...wordCaps(2, ['*One.*', 'The night sky', 'fills with', '*moving lights.*'], SHOTS.base),
  ...wordCaps(3, ['*Millions*', 'of shiny machines', 'catch the sunlight.', 'Astronomers already', 'struggle with', 'a *few thousand*', 'satellites.'], SHOTS.base),
  ...wordCaps(4, ['*Two.*', 'We get *trapped*', 'on Earth.', '*Forever.*'], SHOTS.base),
  ...wordCaps(5, ['Every *crash*', 'makes debris,', 'and the debris causes', '*more crashes.*', 'Until *no rocket*', 'can get through.'], SHOTS.base),
];

// shot 3 streak births: "millions" piles up fast; "today" adds four slowly
const MILL = [...Array(260)].map((_, i) => 4 + 74 * Math.pow(i / 260, 0.6));
const TODAY = [12, 34, 58, 80];

const Scene3D: React.FC<{g: number}> = ({g}) => {
  if (g < s1) {
    if (g >= NOBODY - 2 && g < PLANNED - 2) return <NightSky t={75} />;
    if (g >= PLANNED - 2 && g < FOR - 2) return <Cascade t={118 + (g - PLANNED)} />;
    if (g >= FOR - 2) return <MercuryPeel t={70 + (g - FOR)} rate={2} />;
    return <SwarmScene f={g + 30} camF={g * 0.5} />;
  }
  if (g < s2) {
    const t = g - s1;
    const b = (x: number) => x - s1;
    return <RockLanding t={t} beats={{land: 22, mine: b(W1[6]), build: b(W1[7]), copy: b(W1[9]), themselves: b(W1[10])}} />;
  }
  if (g < s3) return <NightSky t={g - s2} />;
  if (g < s4) return null;
  if (g < s5) return <OrbitShell t={g - s4} forever={W4[6] - s4} />;
  const b = (x: number) => x - s5;
  return <Cascade t={g - s5} beats={{crash: b(W5[1]), more: b(W5[8]), rocket: b(W5[12]), through: b(W5[15])}} />;
};

// sound: Lumina library first (lib/), the channel's generated kit (el/) for gaps
const CUES: Cue[] = [
  [0, 'lib/arcade-rocket-camera-pass-and-tail-01', 0.7], // the swarm is already flowing on frame 0
  [SIX - 2, 'lib/clean-title-reveal-with-soft-hit-01', 0.7], // No.6 badge
  [NOBODY - 2, 'el/whoosh_a', 0.6], [PLANNED - 2, 'lib/truck-metal-collision-01', 0.3], [FOR - 2, 'el/whoosh_b', 0.6], // flashes
  [s1 + 2, 'lib/drone-landing-gear-deploy-01', 0.6], // thrusters, touchdown
  [W1[6] - 6, 'lib/power-core-spool-up-01', 0.45], // drill
  [W1[7], 'lib/modular-prop-insert-and-retention-click-01', 0.6], // build
  [W1[9], 'lib/capacitor-charge-up-01', 0.5], // the copy's eye switches on
  [W1[10] - 2, 'lib/arcade-cracker-pop-01', 0.5], [W1[10] + 6, 'lib/arcade-cracker-pop-02', 0.5, 1.15], [W1[10] + 14, 'lib/arcade-cracker-pop-03', 0.5, 1.3], // 2-4-8-16
  [ONE - 1, 'lib/cinematic-chapter-card-thump-01', 0.8],
  [s2 + 20, 'lib/healing-spell-bloom-01', 0.35], // lights fill the sky
  [MILLIONS, 'lib/coin-counter-count-batch-01', 0.4], // streaks pile up
  [TWO - 1, 'lib/cinematic-chapter-card-thump-02', 0.8],
  [W4[6], 'lib/distant-blast-roll-01', 0.5], // "Forever."
  [W5[1] - 1, 'lib/truck-metal-collision-02', 0.6], // the first crash
  [W5[8], 'lib/debris-falling-after-a-distant-blast-01', 0.6], // more crashes
  [W5[12] - 4, 'lib/arcade-rocket-camera-pass-and-tail-02', 0.5], // rocket rises
  [W5[15], 'lib/distant-blast-roll-02', 0.7], // ...and is destroyed
];

export const Block1: React.FC = () => {
  const g = useCurrentFrame();
  const flat = g >= s3 && g < s4;
  const cur = g < s4 ? 1 : 2;
  const curAt = g < s4 ? ONE + 22 : TWO + 22;
  return (
    <AbsoluteFill style={{background: BG}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 600}} gl={{antialias: true}}>
        <Scene3D g={g} />
      </ThreeCanvas>
      <Vignette />
      {g >= s2 && g < s3 ? <Rooftop t={g - s2} /> : null}
      {flat ? (
        g < s3 + (ASTRONOMERS - MILLIONS) - 4
          ? <Scope mode="millions" t={g - s3} births={MILL} label="WHAT IF: MILLIONS" zoom={1 + 0.0008 * (g - s3)} />
          : <Scope mode="today" t={g - (ASTRONOMERS - 4)} births={TODAY} label="TODAY" zoom={1.03 + 0.0004 * (g - ASTRONOMERS)} />
      ) : null}
      {flat && g >= ASTRONOMERS - 4 ? <SourceTag text="STARLINK STREAKS: 0.5% → 20% OF ZTF IMAGES, 2019-21" o={Math.min(1, (g - ASTRONOMERS) / 8)} /> : null}
      {g < s1 ? <><HookTitle f={g} /><Badge f={g} at={SIX - 2} /></> : null}
      {g >= ONE - 2 ? <Rail f={g} cur={cur} curAt={curAt} appear={Math.min(1, (g - ONE + 2) / 10)} /> : null}
      <NumberStamp f={g} at={ONE - 1} k={1} />
      <NumberStamp f={g} at={TWO - 1} k={2} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK1_FRAMES = end;
