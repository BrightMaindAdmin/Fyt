// Ep02 Shorts thumbnail (1080x1920). Spec: episodes/02-black-box/publish.md ("I AM THE BRIDGE", box + bubble + bridge).
// The bubble is the headline: the AI box, circled, says it is the bridge, with the bridge glowing behind it.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ANTON} from '../../remotion/src/fonts';
import {Background, C} from '../../remotion/src/Parts';
import {CUT} from '../../remotion/src/brand';
import {BlackBox} from '../../remotion/src/ai';
import {Bridge} from '../../remotion/src/ep02/Bridge';
import {Mark, Ring} from './parts';

const Bubble: React.FC<{x: number; y: number; w: number; h: number; tipX: number; tipY: number}> = ({x, y, w, h, tipX, tipY}) => {
  const l = x - w / 2, t = y - h / 2, r = 36;
  const bx = x - w * 0.12; // tail base on the bottom edge
  return (
    <g>
      <path d={`M ${l + r} ${t} H ${l + w - r} Q ${l + w} ${t} ${l + w} ${t + r} V ${t + h - r} Q ${l + w} ${t + h} ${l + w - r} ${t + h}
        H ${bx + 40} L ${tipX} ${tipY} L ${bx - 40} ${t + h} H ${l + r} Q ${l} ${t + h} ${l} ${t + h - r} V ${t + r} Q ${l} ${t} ${l + r} ${t} Z`}
        fill={C.cream} style={{filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.45))'}} />
      <text x={x} y={y - 14} textAnchor="middle" fontFamily={ANTON} fontSize={150} letterSpacing={3} fill={CUT.page}>I AM</text>
      <text x={x} y={y + 150} textAnchor="middle" fontFamily={ANTON} fontSize={150} letterSpacing={3} fill={CUT.page}>THE BRIDGE</text>
    </g>
  );
};

export const Ep02Thumb: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <Bridge x={540} deckY={1330} span={620} towerH={460} p={1} glow={1} />
        <BlackBox x={540} y={1240} a={200} H={225} glow={1} t={0} tangleP={0.2} id="t2" />
        <Ring cx={540} cy={1360} rx={300} ry={290} rot={-6} />
        <Bubble x={540} y={640} w={900} h={430} tipX={470} tipY={1020} />
        <Mark x={960} y={1790} s={1.3} />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);
