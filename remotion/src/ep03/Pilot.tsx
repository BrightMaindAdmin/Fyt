// Ep03, the whole episode: blocks in order over the voice track and the ducked music bed.
import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile} from 'remotion';
import {Block0, BLOCK0_FRAMES} from './Block0';
import {Block1, BLOCK1_FRAMES} from './Block1';
import {Block2, BLOCK2_FRAMES} from './Block2';
import {Block3, BLOCK3_FRAMES} from './Block3';
import {makeMusicVol} from '../Parts';
import {VO_END, VO_LINES} from './vo';

// bed_1 measures -15.6 LUFS, 5.7 dB above ep02's (which used 0.18 / 0.36), so it is scaled down to match
const musicVol = makeMusicVol(VO_LINES, VO_END, 0.095, 0.19);

const ORDER: [React.FC, number][] = [[Block0, BLOCK0_FRAMES], [Block1, BLOCK1_FRAMES], [Block2, BLOCK2_FRAMES], [Block3, BLOCK3_FRAMES]];
export const PILOT_FRAMES = ORDER.reduce((a, [, n]) => a + n, 0);
export const Pilot: React.FC = () => (
  <AbsoluteFill>
    <Series>
      {ORDER.map(([B, n], i) => <Series.Sequence key={i} durationInFrames={n}><B /></Series.Sequence>)}
    </Series>
    <Audio src={staticFile('ep03/vo.mp3')} />
    <Audio src={staticFile('ep03/music.mp3')} volume={musicVol} />
  </AbsoluteFill>
);
