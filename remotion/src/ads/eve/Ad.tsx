// The full Eve ad, 9:16. Blocks are placed on the voiceover's timeline (vo.ts); add each new block here as it's built.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Opening, OPENING_FRAMES} from './Opening';
import {Lives, LIVES_FRAMES, LIVES_START} from './Lives';
import {Apart, APART_FRAMES, APART_START} from './Apart';
import {EveBlock, EVE_FRAMES, EVE_START} from './EveBlock';

const BLOCKS = [
  {from: 0, frames: OPENING_FRAMES, C: Opening},
  {from: LIVES_START, frames: LIVES_FRAMES, C: Lives},
  {from: APART_START, frames: APART_FRAMES, C: Apart},
  {from: EVE_START, frames: EVE_FRAMES, C: EveBlock},
];

// grows as blocks are added; the finished ad is 45s (1350 frames)
export const AD_FRAMES = BLOCKS[BLOCKS.length - 1].from + BLOCKS[BLOCKS.length - 1].frames;

export const Ad916: React.FC = () => (
  <AbsoluteFill>
    {BLOCKS.map(({from, frames, C}, i) => (
      <Sequence key={i} from={from} durationInFrames={frames}><C /></Sequence>
    ))}
    <Audio src={staticFile('ads-eve/vo.mp3')} />
  </AbsoluteFill>
);
