// Close-up of the chip's contact pads, drawn with the anatomy iso-kit (own projection, same azimuth as the figure).
// Pads are sand at rest and amber when powered. Reused in shot 16 (key inside the chip).
import React from 'react';
import * as k from './iso/iso-kit';
import type {Plan, Point3, SolidPaths} from './iso/iso-kit';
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
