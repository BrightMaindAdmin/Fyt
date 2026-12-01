// Ep07 block 2: consequences 4-5 and the payoff. Shots 5-9.
// Courier with a cuffed case (keys by hand); into the warehouse of recorded messages; it all bursts open (the frame-0
// image, now explained); the town's locks are replaced, one shows a hairline crack; the last frames hand back to frame 0.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Captions, Cap, Cue, Sfx} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {SKY} from './world';
import {Courier, NewLocks, Warehouse} from './scenes';
import {PhoneOpen} from './flat';
import {NumberStamp, Rail, Tag} from './flat';
import {N_STEPS} from './Block1';

export const SHOTS = shotsFrom(5, 9);
const {s5, s6, s7, s8, s9, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W5 = w(5), W6 = w(6), W8 = w(8), W9 = w(9);
const FOUR = W5[0], FIVE = W6[0];
const LOOP = 12; // last frames hand back to frame 0 (the envelope wall)

const CAPS: Cap[] = [
  ...wordCaps(5, ['*Four.*', 'Secrets go back', 'to *paper.*', 'Keys delivered', 'by *hand,*', 'like the old', 'Moscow hotline.'], SHOTS.base),
  ...wordCaps(6, ['*Five.*', 'The one', '*nobody can fix.*'], SHOTS.base),
  ...wordCaps(7, ['Attackers are already', 'saving', 'locked messages,', 'waiting for this day.', 'New locks', "can't protect", '*the past.*'], SHOTS.base),
  ...wordCaps(8, ['So every message', "you've ever sent", '*opens.*', '*At once.*'], SHOTS.base),
  ...wordCaps(9, ["That's why the world", 'is changing', 'its locks.', 'And an AI', 'has already found', 'a *crack*', 'in the new ones.', 'Far too slow', 'to use.', '*For now.*'], SHOTS.base),
];

const CUES: Cue[] = [
  [FOUR - 1, 'lib/cinematic-chapter-card-thump-01', 0.8],
  [W5[13] - 2, 'lib/menu-confirm-pluck-03', 0.4], // hotline tag
  [FIVE - 1, 'lib/cinematic-chapter-card-thump-02', 0.8],
  [s6 + 2, 'lib/heavy-cabinet-closes-on-a-latch-03', 0.5, 0.7], [s6 + 6, 'lib/jet-interior-takeoff-rumble-01', 0.25], // warehouse doors
  [W8[6] - 2, 'el/whoosh_c', 0.6], [W8[6], 'lib/book-page-turn-02', 0.6], [W8[6] + 6, 'lib/book-page-turn-03', 0.5, 1.2], [W8[6] + 10, 'lib/debris-falling-after-a-distant-blast-01', 0.3],
  [W9[5], 'lib/modular-prop-insert-and-retention-click-02', 0.5], // new locks go on
  [W9[15], 'lib/armor-break-dry-crack-and-scrape-01', 0.6], [W9[15] + 6, 'lib/healing-spell-bloom-03', 0.3], // the crack glints
  [end - LOOP, 'lib/phone-notification-pop-01', 0.6], // loop: the ping again
];

const Scene3D: React.FC<{g: number}> = ({g}) => {
  if (g < s6) return <Courier t={g - s5} />;
  if (g < s7) return <Warehouse t={g - s6} burst={0} enter />;
  if (g < s9) return <Warehouse t={g - s7} burst={g >= s8 ? W8[6] - s7 : 0} />;
  if (g < end - LOOP) return <NewLocks t={g - s9} change={W9[5] - s9} crack={W9[15] - s9} />;
  return null; // 2D phone on top for the loop
};

export const Block2: React.FC = () => {
  const g = useCurrentFrame();
  const cur = g < s6 ? 4 : 5;
  const curAt = (g < s6 ? FOUR : FIVE) + 22;
  const railO = 1 - Math.max(0, Math.min(1, (g - (end - LOOP - 10)) / 10));
  return (
    <AbsoluteFill style={{background: SKY}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 300}} gl={{antialias: true}}>
        <Scene3D g={g} />
      </ThreeCanvas>
      {g >= W5[13] - 2 && g < s6 ? <Tag text="WASHINGTON–MOSCOW HOTLINE, 1963" o={Math.min(1, (g - W5[13] + 2) / 8)} /> : null}
      {g >= W9[8] - 2 && g < end - LOOP ? <Tag text="AI-FOUND CRACK · NOV 2026 · TOO SLOW TO USE" o={Math.min(1, (g - W9[8] + 2) / 8)} /> : null}
      {g >= end - LOOP ? <PhoneOpen t={g - end} flyAt={999} /> : null}
      {railO > 0 ? <div style={{opacity: railO}}><Rail f={g} n={N_STEPS} cur={cur} curAt={curAt} /></div> : null}
      <NumberStamp f={g} at={FOUR - 1} k={4} n={N_STEPS} />
      <NumberStamp f={g} at={FIVE - 1} k={5} n={N_STEPS} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK2_FRAMES = end;
