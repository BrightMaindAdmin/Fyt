// Ep07, the whole episode: blocks in order over the voice track (music bed added at the sound step).
import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile} from 'remotion';
import {Block1, BLOCK1_FRAMES} from './Block1';
import {Block2, BLOCK2_FRAMES} from './Block2';

const ORDER: [React.FC, number][] = [[Block1, BLOCK1_FRAMES], [Block2, BLOCK2_FRAMES]];
export const PILOT_FRAMES = ORDER.reduce((a, [, n]) => a + n, 0);
export const Pilot: React.FC = () => (
  <AbsoluteFill>
    <Series>
      {ORDER.map(([B, n], i) => <Series.Sequence key={i} durationInFrames={n}><B /></Series.Sequence>)}
    </Series>
    <Audio src={staticFile('ep07/vo.mp3')} />
  </AbsoluteFill>
);
