import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ANCHOR, CUT, IsoStyle, ScanFigure, VB} from './TapFigure';

// Static check frame: full figure, field on, chip lit, scan band over the card.
export const FigStill: React.FC<{band?: boolean}> = ({band = true}) => {
  const s = 1080 / VB.w;
  return (
    <AbsoluteFill className="iso cut" style={{background: CUT.page}}>
      <IsoStyle />
      <svg width={1080} height={1920}>
        <g transform={`translate(0 ${(1920 - VB.h * s) / 2}) scale(${s})`}>
          <ScanFigure field={1} phase={0.3} chip={1} coilGlow={1} cardCoil={1} band={band ? [ANCHOR.chip[1] - 70, ANCHOR.chip[1] + 30] : null} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
