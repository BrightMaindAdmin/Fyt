// Ep02: line drawing of a suspension bridge (towers, main cable, suspenders, deck), drawn on by p (0..1).
// Centred on (x, deckY); span = tower-to-tower distance. Generic suspension bridge in line art; no logos or photos.
import React from 'react';
import {C} from '../Parts';

const seg = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));

export const Bridge: React.FC<{x: number; deckY: number; span?: number; towerH?: number; p?: number; glow?: number}> = ({
  x, deckY, span = 440, towerH = 330, p = 1, glow = 0,
}) => {
  const tL = x - span / 2, tR = x + span / 2, topY = deckY - towerH, side = span * 0.48;
  const aL = tL - side, aR = tR + side;
  const sag = deckY - 40; // lowest point of the main span cable
  // main span: parabola from tower top to tower top dipping to `sag`
  const mainY = (xx: number) => { const u = (xx - x) / (span / 2); return sag + (topY - sag) * u * u; };
  // side spans: from the tower top down to the anchorage, sagging below the straight chord
  const sideY = (xx: number, tx: number, ax: number) => { const u = (xx - tx) / (ax - tx); return topY + (deckY - 8 - topY) * u + 70 * u * (1 - u); };
  const cablePts: string[] = [];
  for (let i = 0; i <= 40; i++) { const xx = aL + ((tL - aL) * i) / 40; cablePts.push(`${xx.toFixed(1)} ${sideY(xx, tL, aL).toFixed(1)}`); }
  for (let i = 0; i <= 60; i++) { const xx = tL + (span * i) / 60; cablePts.push(`${xx.toFixed(1)} ${mainY(xx).toFixed(1)}`); }
  for (let i = 0; i <= 40; i++) { const xx = tR + ((aR - tR) * i) / 40; cablePts.push(`${xx.toFixed(1)} ${sideY(xx, tR, aR).toFixed(1)}`); }
  const cable = 'M ' + cablePts.join(' L ');
  const hangers: [number, number][] = [];
  for (let xx = aL + 26; xx < aR - 20; xx += 26) {
    const cy = xx < tL ? sideY(xx, tL, aL) : xx > tR ? sideY(xx, tR, aR) : mainY(xx);
    if (deckY - cy > 14) hangers.push([xx, cy]);
  }
  const tower = (tx: number) => `M ${tx - 16} ${deckY + 60} V ${topY} H ${tx + 16} V ${deckY + 60} M ${tx - 16} ${topY + 70} H ${tx + 16} M ${tx - 16} ${topY + 150} H ${tx + 16} M ${tx - 16} ${topY + 230} H ${tx + 16}`;
  const pT = seg(p, 0, 0.35), pD = seg(p, 0.1, 0.45), pC = seg(p, 0.3, 0.75), pH = seg(p, 0.6, 1);
  if (p <= 0.001) return null;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {glow > 0.01 ? <path d={cable} stroke={C.gold} strokeWidth={22} opacity={0.25 * glow} style={{filter: 'blur(10px)'}} /> : null}
      {pD > 0 ? <path d={`M ${aL - 40} ${deckY} H ${aR + 40}`} pathLength={1} stroke={C.cream} strokeWidth={7} strokeDasharray={`${pD} 1`} /> : null}
      {pD > 0 ? <path d={`M ${aL - 40} ${deckY + 18} H ${aR + 40}`} pathLength={1} stroke={C.cream} strokeWidth={3} opacity={0.6} strokeDasharray={`${pD} 1`} /> : null}
      {pT > 0 && [tL, tR].map((tx, i) => <path key={i} d={tower(tx)} pathLength={1} stroke={C.gold} strokeWidth={6} strokeDasharray={`${pT} 1`} />)}
      {pC > 0 ? <path d={cable} pathLength={1} stroke={C.gold} strokeWidth={6} strokeDasharray={`${pC} 1`} /> : null}
      {hangers.map(([xx, cy], i) => {
        const k = Math.max(0, Math.min(1, pH * hangers.length - i));
        return k <= 0 ? null : (
        <line key={i} x1={xx} y1={cy} x2={xx} y2={cy + (deckY - cy) * k} stroke={C.gold} strokeWidth={2.5} opacity={0.8} />
      );})}
    </g>
  );
};
