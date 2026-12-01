// Ep07 block 1 (night rebuild, 1 Dec 2026): the hook and consequences 1-3. Shots 0-4.
// 0 the bright phone inbox (first-second design), then a hard cut into the night town: amber padlocks pop in a wave
//   on "breaks". 1 the maze shortcut (2D). 2 twin bank pages (2D). 3 parcel on a doorstep, the virus climbs out; pull
//   back to a virus on every doorstep. 4 card terminal DECLINED, CASH ONLY slams down; the vault swings open.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Captions, Cap, Cue, Sfx} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {NIGHT_BG} from './night';
import {Doorstep, NightVault, Terminal, TownAerial} from './nscenes';
import {Maze, NumberStamp, PhoneOpen, Rail, Tag, TwinPages} from './flat';

export const SHOTS = shotsFrom(0, 4);
const {s1, s2, s3, s4, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W0 = w(0), W1 = w(1), W2 = w(2), W3 = w(3), W4 = w(4);
const SENT = W0[9], THATS = W0[10], BREAKS = W0[16];
const ONE = W2[0], TWO = W3[0], THREE = W4[0];
const VAULT = W4[18] - 2; // "And anyone could empty any Bitcoin wallet"
export const N_STEPS = 5;

const CAPS: Cap[] = [
  // first sentence uncaptioned on purpose: the title is the only text for sound-off viewers in the first ~2 s
  ...wordCaps(0, ['Someone just', 'got access', 'to every message', "you've ever sent.", "That's what", 'would happen', 'if AI', '*breaks encryption.*'], SHOTS.base).filter((c) => c[0] >= THATS - 3),
  ...wordCaps(1, ['Say an AI', '*cracks the maths*', 'that keeps', 'your messages', '*private.*'], SHOTS.base),
  ...wordCaps(2, ['*One.*', 'That little padlock', 'in your browser', 'means *nothing.*', 'A *fake bank*', 'can convince you', "it's real."], SHOTS.base),
  ...wordCaps(3, ['*Two.*', 'Your phone installs', "a *hacker's update.*", 'Phones trust', 'any update', 'with the right', 'signature,', 'and now anyone', 'can *forge* one.', 'It happened', 'to Asus computers', 'in 2019.'], SHOTS.base),
  ...wordCaps(4, ['*Three.*', 'Your bank card', '*stops working.*', 'The till checks it', 'with the', 'same maths,', "so it's *cash only.*", 'And anyone', 'could *empty*', 'any Bitcoin wallet.'], SHOTS.base),
];

const CUES: Cue[] = [
  // cold open: a ping on frame 0, then one per SEEN stamp, rising; the padlock unlocks; messages fly
  [0, 'lib/phone-notification-pop-01', 0.8], [4, 'lib/phone-notification-pop-02', 0.7, 1.06], [8, 'lib/phone-notification-pop-03', 0.7, 1.12],
  [12, 'lib/phone-notification-pop-01', 0.7, 1.19], [16, 'lib/phone-notification-pop-02', 0.7, 1.26],
  [15, 'el/key_turn', 0.8],
  [SENT - 18, 'el/whoosh_a', 0.6], [SENT - 14, 'lib/book-page-turn-01', 0.5],
  [THATS - 3, 'lib/short-zoom-out-whoosh-01', 0.5], // cut into the night town
  [BREAKS + 2, 'lib/armored-hatch-latch-dogs-engage-01', 0.55], [BREAKS + 10, 'lib/pulse-laser-burst-01', 0.3], // locks pop in a wave
  [W1[3], 'lib/energy-blade-ignite-01', 0.5], [W1[3] + 8, 'el/key_turn', 0.5], // the shortcut
  [ONE - 1, 'lib/cinematic-chapter-card-thump-01', 0.8],
  [s2 + 14, 'lib/menu-confirm-pluck-01', 0.45], [W2[10], 'lib/journal-objective-stamped-complete-01', 0.6], [W2[13], 'lib/menu-confirm-pluck-02', 0.5],
  [TWO - 1, 'lib/cinematic-chapter-card-thump-02', 0.8],
  [s3 + 6, 'lib/cards-dealt-onto-a-wooden-counter-01', 0.45], // parcels land
  [W3[19], 'lib/arcade-cracker-pop-01', 0.5], [W3[19] + 4, 'lib/console-error-buzz-01', 0.35], // the virus climbs out
  [THREE - 1, 'lib/cinematic-chapter-card-thump-03', 0.8],
  [W4[4], 'lib/console-error-buzz-02', 0.5], // DECLINED
  [W4[16] - 2, 'lib/heavy-cabinet-closes-on-a-latch-01', 0.55], // CASH ONLY slams down
  [VAULT + 2, 'lib/armored-hatch-latch-dogs-engage-02', 0.55], [VAULT + 14, 'lib/coin-counter-count-batch-02', 0.5], // vault, coins
];

const Scene3D: React.FC<{g: number}> = ({g}) => {
  if (g < THATS - 2) return null; // 2D phone opener on top
  if (g < s1) return <TownAerial t={g - (THATS - 2)} at={BREAKS - (THATS - 2)} />;
  if (g < s3) return null; // 2D maze and bank pages
  if (g < s4) return <Doorstep t={g - s3} forge={W3[19] - s3} />;
  if (g < VAULT) return <Terminal t={g - s4} decline={W4[4] - s4} cash={W4[16] - 2 - s4} />;
  return <NightVault t={g - VAULT} />;
};

export const Block1: React.FC = () => {
  const g = useCurrentFrame();
  const cur = g < s3 ? 1 : g < s4 ? 2 : 3;
  const curAt = (g < s3 ? ONE : g < s4 ? TWO : THREE) + 22;
  return (
    <AbsoluteFill style={{background: NIGHT_BG}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 400}} gl={{antialias: true}}>
        <Scene3D g={g} />
      </ThreeCanvas>
      {g < THATS - 2 ? <PhoneOpen t={g} flyAt={SENT - 18} /> : null}
      {g >= s1 && g < s2 ? <Maze t={g - s1} shortcut={W1[3] - s1} label={W1[5] - s1} /> : null}
      {g >= s2 && g < s3 ? <TwinPages t={g - s2} fakeAt={W2[10] - s2} proveAt={W2[13] - s2} /> : null}
      {g >= W3[22] - 2 && g < s4 ? <Tag text="IT HAPPENED: ASUS UPDATES, 2019" o={Math.min(1, (g - W3[22] + 2) / 8)} /> : null}
      {g >= ONE - 2 ? <Rail f={g} n={N_STEPS} cur={cur} curAt={curAt} appear={Math.min(1, (g - ONE + 2) / 10)} /> : null}
      <NumberStamp f={g} at={ONE - 1} k={1} n={N_STEPS} />
      <NumberStamp f={g} at={TWO - 1} k={2} n={N_STEPS} />
      <NumberStamp f={g} at={THREE - 1} k={3} n={N_STEPS} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK1_FRAMES = end;
