// Ep07, the whole episode: blocks in order over the voice track and the ducked music bed.
import React from 'react';
import {AbsoluteFill, Audio, Series, staticFile} from 'remotion';
import {Block1, BLOCK1_FRAMES} from './Block1';
import {Block2, BLOCK2_FRAMES} from './Block2';
import {makeMusicVol} from '../Parts';
import {VO_END, VO_LINES} from './vo';

// bed_1 measures -20.1 LUFS (ep06 -18.3), so ducking is raised ~1.8 dB from the defaults (0.13 / 0.26)
const musicVol = makeMusicVol(VO_LINES, VO_END, 0.16, 0.32);

const ORDER: [React.FC, number][] = [[Block1, BLOCK1_FRAMES], [Block2, BLOCK2_FRAMES]];
export const PILOT_FRAMES = ORDER.reduce((a, [, n]) => a + n, 0);
export const Pilot: React.FC = () => (
  <AbsoluteFill>
    <Series>
      {ORDER.map(([B, n], i) => <Series.Sequence key={i} durationInFrames={n}><B /></Series.Sequence>)}
    </Series>
    <Audio src={staticFile('ep07/vo.mp3')} />
    <Audio src={staticFile('ep07/music.mp3')} volume={musicVol} />
  </AbsoluteFill>
);
