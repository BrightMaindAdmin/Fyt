// Close-up of the chip's contact pads, drawn with the anatomy iso-kit (own projection, same azimuth as the figure).
// Pads are sand at rest and amber when powered. Reused in shot 16 (key inside the chip).
import React from 'react';
import * as k from '../iso/iso-kit';
import type {Plan, Point3, SolidPaths} from '../iso/iso-kit';
import {CUT} from './TapFigure';

const MOD: Plan = {x: 0, y: 0, w: 120, d: 100, r: 12}; // chip module on the card
const SKIN: Plan = {x: -3000, y: -3000, w: 6120, d: 6100, r: 0}; // a patch of card around it (runs off frame)
const Z = 6, MOD_H = 2.4, PAD_H = 1.2, G = 5;
// ISO 7816 style: three pads each side, two tall pads in the middle
const col = (x: number, w: number): Plan[] => [0, 1, 2].map((i) => ({x, y: G + i * ((MOD.d - G) / 3), w, d: (MOD.d - G) / 3 - G, r: 5}));
const PADS: Plan[] = [
  ...col(G, 34), ...col(MOD.w - G - 34, 34),
  {x: 34 + 2 * G, y: G, w: MOD.w - 2 * (34 + 2 * G), d: 42, r: 5},
  {x: 34 + 2 * G, y: G + 42 + G, w: MOD.w - 2 * (34 + 2 * G), d: MOD.d - 3 * G - 42, r: 5},
];
export const MACRO_VB = {w: 1080, h: 900};
const P = k.fitProjection(k.boxCorners({...MOD, x: -8, y: -8, w: 136, d: 116}, Z, Z + MOD_H), MACRO_VB.w, MACRO_VB.h, {pad: 40, azimuth: 40});
const at = (p: Point3) => k.iso(p, P);
export const MACRO_ANCHOR = {
  centre: at([MOD.w / 2, MOD.d / 2, Z + MOD_H + PAD_H]),
  corner: at([MOD.w, MOD.d * 0.82, Z + MOD_H + PAD_H]),
};

const Slab: React.FC<{paths: SolidPaths; top: string; side: string; edge: string; w?: number}> = ({paths, top, side, edge, w = 3}) => (
  <g>
    <path d={paths.fill} fill={side} />
    {paths.shades.map((d, i) => (d ? <path key={i} d={d} fill={side} opacity={0.6 + i * 0.1} /> : null))}
    <path d={paths.top} fill={top} />
    <path d={paths.outline} fill="none" stroke={edge} strokeWidth={w} strokeLinejoin="round" />
  </g>
);

// lit 0..1 = pads powered; lift 0..1 = pads rise off the module (a small "exploded" beat)
export const ChipMacro: React.FC<{lit?: number; lift?: number}> = ({lit = 0, lift = 0}) => {
  const hot = lit > 0.4;
  return (
    <g>
      <Slab paths={k.slabOf(SKIN, 0, Z, P, 2)} top={CUT.teal} side="#082f34" edge="#2c5a5e" />
      <path d={k.planOutline(k.insetPlan(MOD, -10), Z, P)} fill="none" stroke={CUT.lo} strokeWidth={2} strokeDasharray="8 8" />
      <Slab paths={k.slabOf(MOD, Z, MOD_H, P, 8, 0.6)} top="#06262a" side="#04191c" edge={CUT.mid} />
      {lit > 0.02 ? <circle cx={MACRO_ANCHOR.centre[0]} cy={MACRO_ANCHOR.centre[1]} r={330} fill="url(#macroglow)" opacity={lit} /> : null}
      {PADS.map((pad, i) => (
        <Slab key={i} paths={k.slabOf(pad, Z + MOD_H + lift * (6 + (i % 3) * 3), PAD_H, P, 6, 0.3)}
          top={hot ? CUT.amber : CUT.sand} side={hot ? '#b87a0a' : '#9c8c66'} edge={hot ? '#ffd27a' : CUT.bone} w={2.4} />
      ))}
      <defs>
        <radialGradient id="macroglow"><stop offset="0" stopColor={CUT.amber} stopOpacity={0.5} /><stop offset="1" stopColor={CUT.amber} stopOpacity={0} /></radialGradient>
      </defs>
    </g>
  );
};

// ---------- x-ray layer (shot 16): inside a scan band the pads turn to outlines and the die shows, with the key locked in it.
// band = screen-space y range in macro units; keyTurn 0..1 = key flips over on its shaft (a half turn); keyLit 0..1 = key glows amber
const DIE: Plan = {x: 38, y: 30, w: 44, d: 40, r: 4};
const DIE_Z = Z + 0.5, DIE_H = 1.4;
export const MACRO_DIE = at([DIE.x + DIE.w / 2, DIE.y + DIE.d / 2, DIE_Z + DIE_H]);
const Key: React.FC<{col: string}> = ({col}) => (
  <g fill="none" stroke={col} strokeLinecap="round" strokeLinejoin="round">
    <circle cx={-46} cy={0} r={26} strokeWidth={10} />
    <circle cx={-46} cy={0} r={7} fill={col} stroke="none" />
    <path d="M -20 0 H 64 M 40 0 V 20 M 58 0 V 16" strokeWidth={10} />
  </g>
);
export const ChipXray: React.FC<{band: [number, number]; keyTurn?: number; keyLit?: number}> = ({band, keyTurn = 0, keyLit = 0}) => {
  const [y0, y1] = band;
  const dieTop = k.slabOf(DIE, DIE_Z, DIE_H, P, 4, 0.2);
  // bond wires: die edge -> each pad's inner edge
  const bonds = PADS.slice(0, 6).map((pad) => {
    const left = pad.x < MOD.w / 2;
    const from = at([left ? DIE.x : DIE.x + DIE.w, pad.y + pad.d / 2, DIE_Z + DIE_H]);
    const to = at([left ? pad.x + pad.w - 6 : pad.x + 6, pad.y + pad.d / 2, Z + MOD_H]);
    return `M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`;
  });
  const col = keyLit > 0.4 ? CUT.amber : CUT.bone;
  return (
    <g>
      <clipPath id="mband"><rect x={-2000} y={y0} width={5000} height={Math.max(0, y1 - y0)} /></clipPath>
      <g clipPath="url(#mband)">
        <rect x={-2000} y={y0} width={5000} height={y1 - y0} fill={CUT.scan} opacity={0.94} />
        <path d={k.slabOf(MOD, Z, MOD_H, P, 8, 0.6).outline} fill="none" stroke={CUT.mid} strokeWidth={2.4} />
        {PADS.map((pad, i) => <path key={i} d={k.slabOf(pad, Z + MOD_H, PAD_H, P, 6, 0.3).outline} fill="none" stroke={CUT.lo} strokeWidth={2} />)}
        {bonds.map((d, i) => <path key={i} d={d} stroke={CUT.sand} strokeWidth={2} opacity={0.8} />)}
        <path d={dieTop.fill} fill="#06262a" />
        <path d={dieTop.top} fill="#082f34" />
        <path d={dieTop.outline} fill="none" stroke={CUT.amber} strokeWidth={3} />
        {keyLit > 0.02 ? <circle cx={MACRO_DIE[0]} cy={MACRO_DIE[1]} r={150} fill="url(#macroglow)" opacity={keyLit} /> : null}
        <g transform={`translate(${MACRO_DIE[0]} ${MACRO_DIE[1] - 6}) scale(1.15 ${1.15 * Math.cos(Math.PI * keyTurn)})`}><Key col={col} /></g>
      </g>
      {[y0, y1].map((y, i) => <line key={i} x1={-2000} x2={3000} y1={y} y2={y} stroke={CUT.amber} strokeWidth={3} />)}
    </g>
  );
};
