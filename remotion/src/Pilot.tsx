// The whole pilot: blocks in script order (cold open, shots 1-5, 6-10, 11-19, 20-31, 32-36). 30 fps.
import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile} from 'remotion';
import {Block0, BLOCK0_FRAMES} from './Block0';
import {Block1, BLOCK1_FRAMES} from './Block1';
import {Block2, BLOCK2_FRAMES} from './Block2';
import {Block3, BLOCK3_FRAMES} from './Block3';
import {Block4, BLOCK4_FRAMES} from './Block4';
import {Block5, BLOCK5_FRAMES} from './Block5';
import {VO_END, VO_LINES} from './vo';

// music bed (ElevenLabs Music, music/gen_music.py): ~-17 dB under the voice while a line is spoken, ~-11 dB in the gaps,
// ramped over 6 frames; fades in over 6 frames and out over the last second
const SPEAK = VO_LINES.map((l) => [l.t0 - 3, l.t1 + 3] as [number, number]);
const UNDER = 0.13, GAP = 0.26, RAMP = 6;
const musicVol = (f: number) => {
  let d = Infinity; // frames to the nearest speech
  for (const [a, b] of SPEAK) d = Math.min(d, f < a ? a - f : f > b ? f - b : 0);
  const v = UNDER + (GAP - UNDER) * Math.min(1, d / RAMP);
  const fade = Math.min(1, f / 6, Math.max(0, (VO_END - f) / 30));
  return v * fade;
};

const ORDER: [React.FC, number][] = [[Block0, BLOCK0_FRAMES], [Block2, BLOCK2_FRAMES], [Block1, BLOCK1_FRAMES], [Block3, BLOCK3_FRAMES], [Block4, BLOCK4_FRAMES], [Block5, BLOCK5_FRAMES]];
export const PILOT_FRAMES = ORDER.reduce((a, [, n]) => a + n, 0);
export const Pilot: React.FC = () => (
  <AbsoluteFill>
    <Series>
      {ORDER.map(([B, n], i) => <Series.Sequence key={i} durationInFrames={n}><B /></Series.Sequence>)}
    </Series>
    <Audio src={staticFile('vo/pilot_vo.mp3')} />
    <Audio src={staticFile('music/bed.mp3')} volume={musicVol} />
  </AbsoluteFill>
);
