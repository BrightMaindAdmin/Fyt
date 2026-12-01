// The full Eve ad, 9:16. Blocks are placed on the voiceover's timeline (vo.ts); add each new block here as it's built.
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {EveSound} from './Sound';
import {Opening, OPENING_FRAMES} from './Opening';
import {Lives, LIVES_FRAMES, LIVES_START} from './Lives';
import {Apart, APART_FRAMES, APART_START} from './Apart';
import {EveBlock, EVE_FRAMES, EVE_START} from './EveBlock';
import {Together, TOGETHER_FRAMES, TOGETHER_START} from './Together';

const BLOCKS = [
  {from: 0, frames: OPENING_FRAMES, C: Opening},
  {from: LIVES_START, frames: LIVES_FRAMES, C: Lives},
  {from: APART_START, frames: APART_FRAMES, C: Apart},
  {from: EVE_START, frames: EVE_FRAMES, C: EveBlock},
  {from: TOGETHER_START, frames: TOGETHER_FRAMES, C: Together},
];

// grows as blocks are added; the finished ad is 45s (1350 frames)
export const AD_FRAMES = BLOCKS[BLOCKS.length - 1].from + BLOCKS[BLOCKS.length - 1].frames;

// 30s cut: opens on "Eve is personalized matchmaking for over fifties." (line 4) and runs to the end card.
export const CUT30_FROM = EVE_START;

// from: start the ad part-way through (a cut-down). Blocks that end before it are skipped; the Eve block starts cold.
export const Ad916: React.FC<{from?: number}> = ({from = 0}) => (
  <AbsoluteFill>
    <Sequence from={-from} layout="none">
      {BLOCKS.filter((b) => b.from + b.frames > from).map(({from: at, frames, C}, i) => (
        <Sequence key={i} from={at} durationInFrames={frames}>{C === EveBlock && from >= EVE_START ? <EveBlock cold /> : <C />}</Sequence>
      ))}
      <EveSound from={from} />
    </Sequence>
  </AbsoluteFill>
);
