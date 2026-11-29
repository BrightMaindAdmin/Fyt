// Ep02, the whole episode: blocks in order (cold open, acts 1-4) over the voice track and the ducked music bed.
import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile} from 'remotion';
import {Block0, BLOCK0_FRAMES} from './Block0';
import {Block1, BLOCK1_FRAMES} from './Block1';
import {Block2, BLOCK2_FRAMES} from './Block2';
import {Block3, BLOCK3_FRAMES} from './Block3';
import {Block4, BLOCK4_FRAMES} from './Block4';
import {makeMusicVol} from '../Parts';
import {VO_END, VO_LINES} from './vo';

// bed_1 measures -21.3 LUFS (about 3 dB under ep01's), so it gets a little more level
const musicVol = makeMusicVol(VO_LINES, VO_END, 0.18, 0.36);

const ORDER: [React.FC, number][] = [[Block0, BLOCK0_FRAMES], [Block1, BLOCK1_FRAMES], [Block2, BLOCK2_FRAMES], [Block3, BLOCK3_FRAMES], [Block4, BLOCK4_FRAMES]];
export const PILOT_FRAMES = ORDER.reduce((a, [, n]) => a + n, 0);
export const Pilot: React.FC = () => (
  <AbsoluteFill>
    <Series>
      {ORDER.map(([B, n], i) => <Series.Sequence key={i} durationInFrames={n}><B /></Series.Sequence>)}
    </Series>
    <Audio src={staticFile('ep02/vo.mp3')} />
    <Audio src={staticFile('ep02/music.mp3')} volume={musicVol} />
  </AbsoluteFill>
);
