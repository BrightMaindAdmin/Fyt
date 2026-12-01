// Ep07 block 1: cold open (start at the end), the shortcut, consequences 1-3. Shots 0-4.
// Frame 0 (first-second rebuild, 1 Dec 2026): bright daylight, sealed envelopes already bursting at the camera,
// a hit on frame 0, 5-word title. Then: padlocks spring open down a sunny street; the maze shortcut (2D);
// twin bank pages (2D); poisoned parcels; tills flip to CASH ONLY and a vault of wallets empties.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Captions, Cap, Cue, Sfx} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {SKY} from './world';
import {EnvelopeBurst, MoneyStops, ParcelDrop, TownLocks} from './scenes';
import {Maze, NumberStamp, PhoneOpen, Rail, Tag, TwinPages} from './flat';

export const SHOTS = shotsFrom(0, 4);
const {s1, s2, s3, s4, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W0 = w(0), W1 = w(1), W2 = w(2), W3 = w(3), W4 = w(4);
const THATS = W0[10], BREAKS = W0[16], SENT = W0[9];
const ONE = W2[0], TWO = W3[0], THREE = W4[0];
export const N_STEPS = 5;

const CAPS: Cap[] = [
  // first sentence uncaptioned on purpose: the title is the only text for sound-off viewers in the first ~2 s
  ...wordCaps(0, ['Someone just', 'got access', 'to every message', "you've ever sent.", "That's what", 'would happen', 'if AI', '*breaks encryption.*'], SHOTS.base).filter((c) => c[0] >= THATS - 3),
  ...wordCaps(1, ['Say an AI finds', 'a *shortcut*', 'through the maths', 'our locks', 'are built on.'], SHOTS.base),
  ...wordCaps(2, ['*One.*', 'The padlock in', 'your browser *lies.*', 'A *fake* bank', 'can prove', "it's the real one."], SHOTS.base),
  ...wordCaps(3, ['*Two.*', 'Your phone', 'installs *poison.*', 'Updates are trusted', 'because of', 'a signature.', 'Now anyone', 'can *forge* one.', "It's happened", 'before, with', 'a real one.'], SHOTS.base),
  ...wordCaps(4, ['*Three.*', '*Money stops.*', 'Bank cards', 'and Bitcoin wallets', 'rely on', 'the same maths.', 'Banks switch', 'cards *off.*', 'Crypto *empties.*'], SHOTS.base),
];

const CUES: Cue[] = [
  // cold open: a ping on frame 0, then one per SEEN stamp, rising; the padlock unlocks; messages fly
  [0, 'lib/phone-notification-pop-01', 0.8], [4, 'lib/phone-notification-pop-02', 0.7, 1.06], [8, 'lib/phone-notification-pop-03', 0.7, 1.12],
  [12, 'lib/phone-notification-pop-01', 0.7, 1.19], [16, 'lib/phone-notification-pop-02', 0.7, 1.26],
  [15, 'el/key_turn', 0.8],
  [SENT - 18, 'el/whoosh_a', 0.6], [SENT - 14, 'lib/book-page-turn-01', 0.5],
  [THATS - 3, 'el/whoosh_b', 0.5],
  [BREAKS + 2, 'lib/armored-hatch-latch-dogs-engage-01', 0.55], // padlocks spring open down the street
  [W1[5], 'lib/energy-blade-ignite-01', 0.5], [W1[5] + 8, 'el/key_turn', 0.5], // the shortcut
  [ONE - 1, 'lib/cinematic-chapter-card-thump-01', 0.8],
  [s2 + 14, 'lib/menu-confirm-pluck-01', 0.45], [W2[9], 'lib/journal-objective-stamped-complete-01', 0.6], [W2[12], 'lib/menu-confirm-pluck-02', 0.5],
  [TWO - 1, 'lib/cinematic-chapter-card-thump-02', 0.8],
  [s3 + 6, 'lib/cards-dealt-onto-a-wooden-counter-01', 0.45], // parcels land
  [W3[15], 'lib/arcade-cracker-pop-01', 0.5], [W3[15] + 4, 'lib/console-error-buzz-01', 0.35], // poison inside
  [THREE - 1, 'lib/cinematic-chapter-card-thump-03', 0.8],
  [W4[14], 'lib/tracing-paper-swipe-right-01', 0.55], // signs flip to CASH ONLY
  [W4[17] - 4, 'lib/armored-hatch-latch-dogs-engage-02', 0.55], [W4[17] + 4, 'lib/coin-counter-count-batch-02', 0.5], // vault, coins
];

const Scene3D: React.FC<{g: number}> = ({g}) => {
  if (g < THATS - 2) return null; // 2D phone opener on top
  if (g < s1) return <TownLocks t={g - (THATS - 2)} at={BREAKS - (THATS - 2)} />;
  if (g < s3) return null;
  if (g < s4) return <ParcelDrop t={g - s3} forge={W3[15] - s3} />;
  return <MoneyStops t={g - s4} off={W4[14] - s4} crypto={W4[17] - s4} />;
};

export const Block1: React.FC = () => {
  const g = useCurrentFrame();
  const cur = g < s3 ? 1 : g < s4 ? 2 : 3;
  const curAt = (g < s3 ? ONE : g < s4 ? TWO : THREE) + 22;
  return (
    <AbsoluteFill style={{background: SKY}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 300}} gl={{antialias: true}}>
        <Scene3D g={g} />
      </ThreeCanvas>
      {g >= s1 && g < s2 ? <Maze t={g - s1} shortcut={W1[5] - s1} label={W1[7] - s1} /> : null}
      {g >= s2 && g < s3 ? <TwinPages t={g - s2} fakeAt={W2[9] - s2} proveAt={W2[12] - s2} /> : null}
      {g < THATS - 2 ? <PhoneOpen t={g} flyAt={SENT - 18} /> : null}
      {g >= W3[18] - 2 && g < s4 ? <Tag text="IT HAPPENED: ASUS UPDATES, 2019" o={Math.min(1, (g - W3[18] + 2) / 8)} /> : null}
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
