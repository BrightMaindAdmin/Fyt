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
import {Maze, NumberStamp, Rail, Tag, Title, TwinPages} from './flat';

export const SHOTS = shotsFrom(0, 4);
const {s1, s2, s3, s4, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W0 = w(0), W1 = w(1), W2 = w(2), W3 = w(3), W4 = w(4);
const THATS = W0[9], BREAKS = W0[14];
const ONE = W2[0], TWO = W3[0], THREE = W4[0];
export const N_STEPS = 5;

const CAPS: Cap[] = [
  ...wordCaps(0, ['Every message', "you've ever sent,", '*opened* in a second.', "That's what happens", 'if AI', '*breaks encryption.*'], SHOTS.base),
  ...wordCaps(1, ['Say an AI finds', 'a *shortcut*', 'through the maths', 'our locks', 'are built on.'], SHOTS.base),
  ...wordCaps(2, ['*One.*', 'The padlock in', 'your browser *lies.*', 'A *fake* bank', 'can prove', "it's the real one."], SHOTS.base),
  ...wordCaps(3, ['*Two.*', 'Your phone', 'installs *poison.*', 'Updates are trusted', 'because of', 'a signature.', 'Now anyone', 'can *forge* one.', "It's happened", 'before, with', 'a real one.'], SHOTS.base),
  ...wordCaps(4, ['*Three.*', '*Money stops.*', 'Bank cards', 'and Bitcoin wallets', 'rely on', 'the same maths.', 'Banks switch', 'cards *off.*', 'Crypto *empties.*'], SHOTS.base),
];

const CUES: Cue[] = [];

const Scene3D: React.FC<{g: number}> = ({g}) => {
  if (g < THATS - 2) return <EnvelopeBurst t={g} />;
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
      {g < s1 ? <Title f={g} lines={['WHAT IF AI', 'BROKE ENCRYPTION?']} o={1 - Math.max(0, (g - (s1 - 10)) / 10)} /> : null}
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
