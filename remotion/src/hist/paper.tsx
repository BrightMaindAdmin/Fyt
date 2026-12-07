// History 2.5D "paper diorama" kit (7 Dec 2026).
// Flat SVG artwork placed in a real 3D street and seen through a moving pinhole camera:
//   Card  = a flat drawing standing upright, facing the camera (people, props, house fronts)
//   Flat  = a flat drawing lying on a horizontal surface (fish on a board, puddles, straw)
//   Poly  = any polygon given in 3D (side walls, roofs, hinged shutters, awnings)
//   Box   = a solid with its visible side and top faces drawn and shaded
// Pure SVG: renders at 2D speed, every asset is an editable SVG shape, and parallax,
// perspective on side walls and hinged movement come out right.
// Units: metres, y up, the camera looks down -z with no rotation (a lens shift frames the shot).
// Card/Flat local drawing units: 100 per metre, origin at the anchor, SVG y down (so "up" is negative y).
import React, {createContext, useContext} from 'react';

export const W = 1920;
export const H = 1080;
export const INK = '#3B2F3A';
export type V3 = [number, number, number];
export type Cam = {x: number; y: number; z: number; F: number; shift: number};

const CamCtx = createContext<Cam>({x: 0, y: 3.7, z: 14.5, F: 1662, shift: -63});
// two passes: the world (normal) and a light pass (only Glow draws, blended with 'screen' above the grade)
export const LightCtx = createContext(false);
export const useLight = () => useContext(LightCtx);
// a camera that frames target t from `dist` metres in front and `h` metres above, putting t at screen y = sy
export const frame = (t: V3, dist: number, h: number, F = 1400, sy = 560): Cam => ({x: t[0], y: t[1] + h, z: t[2] + dist, F, shift: sy - 540 - (h * F) / dist});
export const camLerp = (a: Cam, b: Cam, t: number): Cam => {
  const L = (p: number, q: number) => p + (q - p) * t;
  return {x: L(a.x, b.x), y: L(a.y, b.y), z: L(a.z, b.z), F: L(a.F, b.F), shift: L(a.shift, b.shift)};
};
export const CamProvider = CamCtx.Provider;
export const useCam = () => useContext(CamCtx);

export const project = (c: Cam, p: V3) => {
  const d = Math.max(0.05, c.z - p[2]);
  const k = c.F / d;
  return {x: W / 2 + (p[0] - c.x) * k, y: H / 2 + c.shift - (p[1] - c.y) * k, k, d};
};
// outline weight in screen px: full near the camera, thinner with distance
export const inkPx = (k: number) => Math.max(1.1, Math.min(3.4, k * 0.03));

// ---------- colour ----------
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const shade = (c: string, t: number) => mix(c, '#2A2230', t);
export const tint = (c: string, t: number) => mix(c, '#FFF6E6', t);

// ---------- primitives ----------
type G = {children?: React.ReactNode};
const inkProps = (w: number) => ({stroke: INK, strokeWidth: w, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const});

export const Card: React.FC<G & {at: V3; s?: number; flip?: number; rot?: number; opacity?: number; ink?: number}> = ({at, s = 1, flip = 1, rot = 0, opacity, ink = 1, children}) => {
  const p = project(useCam(), at);
  if (useLight()) return null;
  const sc = (p.k / 100) * s;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${sc * flip} ${sc}) rotate(${rot})`} opacity={opacity} {...inkProps((inkPx(p.k) * ink) / sc)}>
      {children}
    </g>
  );
};

export const Flat: React.FC<G & {at: V3; s?: number; rot?: number; opacity?: number}> = ({at, s = 1, rot = 0, opacity, children}) => {
  const c = useCam();
  if (useLight()) return null;
  const e = 0.01 * s;
  const cs = Math.cos(rot);
  const sn = Math.sin(rot);
  const p0 = project(c, at);
  const px = project(c, [at[0] + e * cs, at[1], at[2] + e * sn]);
  const pz = project(c, [at[0] - e * sn, at[1], at[2] + e * cs]);
  return (
    <g transform={`matrix(${px.x - p0.x} ${px.y - p0.y} ${pz.x - p0.x} ${pz.y - p0.y} ${p0.x} ${p0.y})`} opacity={opacity} {...inkProps(inkPx(p0.k) / ((p0.k / 100) * s))}>
      {children}
    </g>
  );
};

export const Poly: React.FC<{pts: V3[]; fill: string; ink?: number; opacity?: number; closed?: boolean}> = ({pts, fill, ink = 1, opacity, closed = true}) => {
  const c = useCam();
  if (useLight()) return null;
  const q = pts.map((p) => project(c, p));
  const k = q.reduce((a, b) => a + b.k, 0) / q.length;
  const d = q.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + (closed ? ' Z' : '');
  return <path d={d} fill={fill} opacity={opacity} {...(ink ? inkProps(inkPx(k) * ink) : {stroke: 'none'})} />;
};

// a solid box. front face at z0 (nearer), back at z1. Visible side/top faces get shaded from the front colour
// (light from the right). `front` children are drawn on the front face as a Card anchored at its bottom-left.
export const Box: React.FC<{
  x0: number; x1: number; y0: number; y1: number; z0: number; z1: number;
  fill: string; side?: string; top?: string; ink?: number; children?: React.ReactNode;
}> = ({x0, x1, y0, y1, z0, z1, fill, side, top, ink = 1, children}) => {
  const c = useCam();
  const faces: React.ReactNode[] = [];
  if (c.x < x0) faces.push(<Poly key="l" ink={ink} fill={side ?? shade(fill, 0.28)} pts={[[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]]} />);
  if (c.x > x1) faces.push(<Poly key="r" ink={ink} fill={side ?? tint(fill, 0.12)} pts={[[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]} />);
  if (c.y > y1) faces.push(<Poly key="t" ink={ink} fill={top ?? tint(fill, 0.2)} pts={[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]} />);
  return (
    <g>
      {faces}
      <Poly ink={ink} fill={fill} pts={[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]} />
      {children ? <Card at={[x0, y0, z0]}>{children}</Card> : null}
    </g>
  );
};

// soft contact shadow on the ground, thrown left (sun low on the right)
export const Shadow: React.FC<{x: number; z: number; w?: number; o?: number}> = ({x, z, w = 1, o = 0.26}) => (
  <Flat at={[x, 0.004, z]}>
    <ellipse cx={-22 * w} cy={0} rx={62 * w} ry={26 * w} fill="#4A3A40" opacity={o} stroke="none" />
  </Flat>
);

// depth-sorted drawing: give each item the z of its nearest face; far items draw first
export type Item = {z: number; el: React.ReactNode};
export const Sorted: React.FC<{items: Item[]}> = ({items}) => (
  <>{[...items].sort((a, b) => a.z - b.z).map((it, i) => <React.Fragment key={i}>{it.el}</React.Fragment>)}</>
);

// a light source: a soft glow drawn only in the light pass (so night grades don't darken it)
export const Glow: React.FC<{at: V3; r: number; color?: string; o?: number}> = ({at, r, color = '#FFC26A', o = 1}) => {
  const c = useCam();
  if (!useLight()) return null;
  const p = project(c, at);
  return <circle cx={p.x} cy={p.y} r={r * p.k} fill={color} opacity={o} style={{filter: `blur(${Math.max(4, r * p.k * 0.35)}px)`}} />;
};
