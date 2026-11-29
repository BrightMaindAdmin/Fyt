// Ep01 Shorts thumbnails (1080x1920, one frame). Rules: CHANNEL.md -> Thumbnails; spec: episodes/01-contactless/publish.md.
// Text "£0.00 MOVED", one amber circle, small circuit-Y mark. Variant A: coin stack (publish.md spec).
// Variant B: the card on the reader, cut open, with £0.00 MOVED (shows the tap itself).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ANTON} from '../fonts';
import {Background, C, FigFrame} from '../Parts';
import {CUT} from '../brand';
import {ScanFigure} from '../ep01/TapFigure';
import {Coin} from '../ep01/Block5';

// circuit-Y mark (same geometry family as brand/build.py), drawn in a 100-unit box
const Mark: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -30 -22 V -14 L 0 16 M 30 -22 V -14 L 0 16 V 40" fill="none" stroke={C.gold} strokeWidth={9} strokeLinejoin="round" />
    <circle cx={0} cy={16} r={8} fill={C.gold} />
    {[[-30, -32], [30, -32], [0, 46]].map(([cx, cy]) => (
      <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={9} fill={CUT.page} stroke={C.gold} strokeWidth={7} />
    ))}
  </g>
);

// hand-drawn-feel amber ring: two slightly offset ellipse strokes, open at the top-right
const Ring: React.FC<{cx: number; cy: number; rx: number; ry: number; rot?: number}> = ({cx, cy, rx, ry, rot = -8}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot})`} fill="none" stroke={C.gold} strokeLinecap="round">
    <ellipse rx={rx} ry={ry} strokeWidth={14} strokeDasharray={`${Math.PI * (rx + ry) * 0.93} 9999`} />
    <ellipse rx={rx * 1.03} ry={ry * 0.97} strokeWidth={5} opacity={0.55} transform="rotate(3)" strokeDasharray={`${Math.PI * (rx + ry) * 0.85} 9999`} />
  </g>
);

const Headline: React.FC<{y: number}> = ({y}) => (
  <g transform={`translate(540 ${y})`}>
    <text textAnchor="middle" fill={C.gold} fontFamily={ANTON} fontSize={330} letterSpacing={4}>£0.00</text>
    <text y={190} textAnchor="middle" fill={C.cream} fontFamily={ANTON} fontSize={180} letterSpacing={14}>MOVED</text>
  </g>
);

export const Ep01ThumbA: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <Headline y={780} />
        <g transform="translate(540 1420) scale(2.1)">
          {Array.from({length: 6}, (_, i) => <Coin key={i} x={0} y={-i * 22} />)}
        </g>
        <Ring cx={540} cy={1330} rx={330} ry={260} />
        <Mark x={960} y={1790} s={1.3} />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const Ep01ThumbB: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <FigFrame cam={{s: 1.75, fx: 365, fy: 330, cy: 1300}}>
      <ScanFigure lift={0} field={1} phase={0.35} coilGlow={1} chip={1} cardCoil={1} />
    </FigFrame>
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <Headline y={560} />
        <Ring cx={735} cy={1105} rx={240} ry={145} rot={-14} />
        <Mark x={960} y={1790} s={1.3} />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);
