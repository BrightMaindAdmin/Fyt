import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import '../fonts';
import {ANTON, PLEX} from '../fonts';
import {C, Counter, NetWorthChart} from '../nw/NetWorthChart';
import {Key, timeAt} from '../nw/chart';
import {EVENTS, POINTS} from './data';

// 48s graph-only cut (preview of the always-on graph, and a Short candidate). Time is spent where the drama is.
export const KEYS: Key[] = [
  [0, 1989], [150, 1999.3], [270, 2002.9], [380, 2008.99], [470, 2010.6], [600, 2019.9],
  [750, 2021.9], [870, 2023.0], [1020, 2025.0], [1170, 2026.2], [1290, 2026.6], [1350, 2026.92],
];
export const GRAPH_SHORT_FRAMES = 1440;

export const GraphShort: React.FC = () => {
  const f = useCurrentFrame();
  const T = timeAt(KEYS, f);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 70% 0%, #121a26 0%, ${C.bg} 60%)`}}>
      <div style={{position: 'absolute', left: 110, top: 70, fontFamily: ANTON, fontSize: 150, color: C.text, lineHeight: 1}}>{Math.floor(T)}</div>
      <div style={{position: 'absolute', left: 116, top: 232, fontFamily: PLEX, fontWeight: 700, fontSize: 34, color: C.dim, letterSpacing: 6}}>ELON MUSK</div>
      <Counter pts={POINTS} keys={KEYS} x={110} y={90} size={104} />
      <NetWorthChart pts={POINTS} events={EVENTS} keys={KEYS} x={210} y={360} w={1590} h={590} />
      <div style={{position: 'absolute', right: 110, bottom: 26, fontFamily: PLEX, fontSize: 20, color: C.dim, opacity: interpolate(f, [0, 20], [0, 1])}}>Estimates · Forbes / Bloomberg / press</div>
    </AbsoluteFill>
  );
};
