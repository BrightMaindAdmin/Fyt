// The whole pilot: blocks in script order (cold open, shots 1-5, 6-10, 11-19, 20-31, 32-36). 30 fps.
import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile} from 'remotion';
import {Block0, BLOCK0_FRAMES} from './Block0';
import {Block1, BLOCK1_FRAMES} from './Block1';
import {Block2, BLOCK2_FRAMES} from './Block2';
import {Block3, BLOCK3_FRAMES} from './Block3';
import {Block4, BLOCK4_FRAMES} from './Block4';
import {Block5, BLOCK5_FRAMES} from './Block5';

const ORDER: [React.FC, number][] = [[Block0, BLOCK0_FRAMES], [Block2, BLOCK2_FRAMES], [Block1, BLOCK1_FRAMES], [Block3, BLOCK3_FRAMES], [Block4, BLOCK4_FRAMES], [Block5, BLOCK5_FRAMES]];
export const PILOT_FRAMES = ORDER.reduce((a, [, n]) => a + n, 0);
export const Pilot: React.FC = () => (
  <AbsoluteFill>
    <Series>
      {ORDER.map(([B, n], i) => <Series.Sequence key={i} durationInFrames={n}><B /></Series.Sequence>)}
    </Series>
    <Audio src={staticFile('vo/pilot_vo.mp3')} />
  </AbsoluteFill>
);
