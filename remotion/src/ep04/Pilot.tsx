// Ep04, the whole episode: blocks in order over the voice track and the ducked music bed.
import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile} from 'remotion';
import {Block0, BLOCK0_FRAMES} from './Block0';
import {Block1, BLOCK1_FRAMES} from './Block1';
import {Block2, BLOCK2_FRAMES} from './Block2';
import {Block3, BLOCK3_FRAMES} from './Block3';
import {makeMusicVol} from '../Parts';
import {VO_END, VO_LINES} from './vo';

// bed_1 measures -15.8 LUFS (like ep03's -15.6), so it uses ep03's ducking levels
const musicVol = makeMusicVol(VO_LINES, VO_END, 0.095, 0.19);

const ORDER: [React.FC, number][] = [[Block0, BLOCK0_FRAMES], [Block1, BLOCK1_FRAMES], [Block2, BLOCK2_FRAMES], [Block3, BLOCK3_FRAMES]];
export const PILOT_FRAMES = ORDER.reduce((a, [, n]) => a + n, 0);
export const Pilot: React.FC = () => (
  <AbsoluteFill>
    <Series>
      {ORDER.map(([B, n], i) => <Series.Sequence key={i} durationInFrames={n}><B /></Series.Sequence>)}
    </Series>
    <Audio src={staticFile('ep04/vo.mp3')} />
    <Audio src={staticFile('ep04/music.mp3')} volume={musicVol} />
  </AbsoluteFill>
);
