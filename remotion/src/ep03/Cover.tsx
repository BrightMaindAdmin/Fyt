// Ep03 cover for TikTok / Instagram: 1080x1920, but everything important sits inside the centre 3:4 crop
// (y 240-1680, TikTok grid) and the 4:5 crop (y 285-1635, Instagram grid). Not a frame of the video.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {Background, C, FONT} from '../Parts';
import {CARD_CENTRE, GpuCard} from './kit';

export const Ep03Cover: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform="translate(540 520)">
          <rect x={-500} y={-170} width={1000} height={330} rx={32} fill={CUT.scan} opacity={0.85} />
          <text y={-46} textAnchor="middle" fontFamily={ANTON} fontSize={124} letterSpacing={3} fill={C.gold}>TWO GAMING CARDS</text>
          <text y={70} textAnchor="middle" fontFamily={ANTON} fontSize={104} letterSpacing={4} fill={C.cream}>BEAT THE AI LABS</text>
          <text y={128} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={32} letterSpacing={2} fill={C.dim}>AlexNet · University of Toronto, 2012</text>
        </g>
        <g transform={`translate(540 1160) scale(1.3) translate(${-CARD_CENTRE[0]} ${-CARD_CENTRE[1]})`}>
          <GpuCard ox={0} oy={0} t={40} open={1} glow={0.5} id="cov" />
        </g>
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);
