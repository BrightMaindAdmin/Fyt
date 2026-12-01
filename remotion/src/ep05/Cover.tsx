// Ep05 cover for YouTube / TikTok / Instagram: 1080x1920, everything important inside the centre 4:5 crop
// (y 285-1635, Instagram grid and feed) and so also inside 3:4 (y 240-1680, TikTok grid). Not a frame of the video.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {FONT} from '../Parts';
import {BR, BrightBg, Padlock, Phone, PHONE} from './kit';

export const Ep05Cover: React.FC = () => (
  <AbsoluteFill>
    <BrightBg window={0} table={1} />
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform="translate(540 520)">
          <rect x={-500} y={-170} width={1000} height={330} rx={32} fill={CUT.scan} opacity={0.88} />
          <text y={-46} textAnchor="middle" fontFamily={ANTON} fontSize={126} letterSpacing={3} fill={BR.amberL}>AI FOUND A CRACK</text>
          <text y={70} textAnchor="middle" fontFamily={ANTON} fontSize={104} letterSpacing={4} fill="#E8F3EE">IN THE LOCK</text>
          <text y={128} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={32} letterSpacing={2} fill="#8FB3AD">Anthropic research · 30 Nov 2026</text>
        </g>
        <Phone x={540} y={1170} s={0.9}>
          <text x={PHONE.sw / 2} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={BR.sub}>Messages</text>
          <rect x={30} y={120} width={220} height={54} rx={27} fill={BR.soft} />
          <rect x={PHONE.sw - 210} y={190} width={180} height={54} rx={27} fill={BR.amber} opacity={0.9} />
          <rect x={30} y={650} width={240} height={54} rx={27} fill={BR.soft} />
          <rect x={PHONE.sw - 190} y={720} width={160} height={54} rx={27} fill={BR.amber} opacity={0.9} />
          <g transform={`translate(${PHONE.sw / 2} ${PHONE.sh / 2 + 30}) scale(0.78)`}>
            <Padlock x={0} y={0} crack={1} />
          </g>
        </Phone>
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);
