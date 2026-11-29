// Shared thumbnail marks: circuit-Y logo and the hand-drawn amber ring.
import React from 'react';
import {C} from '../../remotion/src/Parts';
import {CUT} from '../../remotion/src/brand';

export const Mark: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -30 -22 V -14 L 0 16 M 30 -22 V -14 L 0 16 V 40" fill="none" stroke={C.gold} strokeWidth={9} strokeLinejoin="round" />
    <circle cx={0} cy={16} r={8} fill={C.gold} />
    {[[-30, -32], [30, -32], [0, 46]].map(([cx, cy]) => (
      <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={9} fill={CUT.page} stroke={C.gold} strokeWidth={7} />
    ))}
  </g>
);

export const Ring: React.FC<{cx: number; cy: number; rx: number; ry: number; rot?: number}> = ({cx, cy, rx, ry, rot = -8}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot})`} fill="none" stroke={C.gold} strokeLinecap="round">
    <ellipse rx={rx} ry={ry} strokeWidth={14} strokeDasharray={`${Math.PI * (rx + ry) * 0.93} 9999`} />
    <ellipse rx={rx * 1.03} ry={ry * 0.97} strokeWidth={5} opacity={0.55} transform="rotate(3)" strokeDasharray={`${Math.PI * (rx + ry) * 0.85} 9999`} />
  </g>
);
