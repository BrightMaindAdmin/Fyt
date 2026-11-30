// Character sheets for sign-off: full figures with poses, and expression close-ups.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EVE, MONT} from './theme';
import {Ruth, RuthHead} from './Ruth';
import {Walter, WalterHead} from './Walter';
import {Expr} from './rig';

const Grain: React.FC = () => (
  <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: 0.18}}>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.42  0 0 0 0 0.35  0 0 0 0.55 0" /></filter>
    <rect width="100%" height="100%" filter="url(#grain)" />
  </svg>
);

const Label: React.FC<{x: number; y: number; title: string; sub: string; w?: number}> = ({x, y, title, sub, w = 380}) => (
  <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', fontFamily: MONT}}>
    <div style={{fontWeight: 700, fontSize: 34, color: EVE.oliveDark}}>{title}</div>
    <div style={{fontWeight: 400, fontSize: 21, color: EVE.ink, opacity: 0.75, marginTop: 4}}>{sub}</div>
  </div>
);

export const EveCast: React.FC = () => {
  const base = 900;
  const k = 0.74;
  return (
    <AbsoluteFill style={{background: EVE.cream}}>
      <div style={{position: 'absolute', left: 80, top: 44, fontFamily: MONT, fontWeight: 800, fontSize: 46, color: EVE.olive}}>The cast</div>
      <div style={{position: 'absolute', left: 80, top: 104, width: 260, height: 4, background: EVE.sageDeep}} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={540} cy={base + 2} rx={430} ry={26} fill={EVE.sage} />
        <ellipse cx={1380} cy={base + 2} rx={430} ry={26} fill={EVE.sage} />
        <g transform={`translate(330 ${base}) scale(${k})`}><Ruth uid="r1" /></g>
        <g transform={`translate(730 ${base}) scale(${k})`}>
          <Ruth uid="r2" pose={{head: -6, lShoulder: 14, lElbow: -138, lHand: 'mug', rShoulder: 128, rElbow: 34, rHand: 'open', expr: 'grin', look: 0.4}} t={1} />
        </g>
        <g transform={`translate(1170 ${base}) scale(${k})`}><Walter uid="w1" /></g>
        <g transform={`translate(1590 ${base}) scale(${k})`}>
          <Walter uid="w2" pose={{head: 7, lean: -2, lShoulder: 22, lElbow: -128, lHand: 'mug', rShoulder: 14, rElbow: -20, rHand: 'relaxed', expr: 'laugh'}} t={2} />
        </g>
      </svg>
      <Label x={540} y={950} title="Ruth, 64" sub="Retired teacher · garden · Sunday markets" w={700} />
      <Label x={1380} y={950} title="Walter, 67" sub="Grows tomatoes · never misses the market" w={700} />
      <Grain />
    </AbsoluteFill>
  );
};

const EXPRS: {e: Expr; label: string; blink?: number}[] = [
  {e: 'neutral', label: 'Neutral'},
  {e: 'smile', label: 'Smile'},
  {e: 'grin', label: 'Grin'},
  {e: 'laugh', label: 'Laugh'},
  {e: 'surprised', label: 'Surprised'},
  {e: 'smile', label: 'Blink', blink: 1},
];

export const EveFaces: React.FC = () => {
  const cellW = 290;
  const x0 = 960 - (cellW * EXPRS.length) / 2 + cellW / 2;
  const k = 1.75;
  return (
    <AbsoluteFill style={{background: EVE.cream}}>
      <div style={{position: 'absolute', left: 80, top: 44, fontFamily: MONT, fontWeight: 800, fontSize: 46, color: EVE.olive}}>Expressions</div>
      <div style={{position: 'absolute', left: 80, top: 104, width: 260, height: 4, background: EVE.sageDeep}} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {EXPRS.map(({e, blink}, i) => {
          const cx = x0 + i * cellW;
          return (
            <g key={i}>
              <circle cx={cx} cy={330} r={122} fill={EVE.sage} />
              <g transform={`translate(${cx} ${330}) scale(${k}) translate(0 785)`}><RuthHead uid={`rf${i}`} expr={e} blink={blink ?? 0} look={0} /></g>
              <circle cx={cx} cy={730} r={122} fill={EVE.sage} />
              <g transform={`translate(${cx} ${730}) scale(${k}) translate(0 822)`}><WalterHead uid={`wf${i}`} expr={e} blink={blink ?? 0} look={0} /></g>
            </g>
          );
        })}
      </svg>
      {EXPRS.map(({label}, i) => (
        <div key={i} style={{position: 'absolute', left: x0 + i * cellW - 120, top: 892, width: 240, textAlign: 'center', fontFamily: MONT, fontWeight: 600, fontSize: 26, color: EVE.oliveDark}}>{label}</div>
      ))}
      <Grain />
    </AbsoluteFill>
  );
};
