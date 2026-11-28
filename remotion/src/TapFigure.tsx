// Contactless figure: card hovering over a terminal, drawn with the anatomy iso-kit (MIT, vendored in ./iso).
// Every frame is computed from props, so Remotion drives all motion. No CSS animation.
import React from 'react';
import * as k from './iso/iso-kit';
import type {Flat, Plan, Point3, SolidPaths, Tone} from './iso/iso-kit';

// ---------- Cutaway brand palette (draft)
export const CUT = {
  page: '#072A2F', teal: '#0B3A40', bone: '#E8F3EE', amber: '#FFB020', sand: '#D8C7A0', scan: '#04191C', mid: '#8FB3AD', lo: '#4F7A76',
};

const CSS = `${k.ISO_CSS}
.iso.cut{--anatomy-page:#072a2f;--anatomy-card:#0b3a40;--anatomy-paper:#0b3a40;--anatomy-face:#0f4a52;--anatomy-top:#0f4a52;
--anatomy-shade-0:#082f34;--anatomy-shade-1:#09343a;--anatomy-shade-2:#0a383e;--anatomy-shade-3:#0b3d43;--anatomy-lit-top:#ffb020;--anatomy-lit-shade:#d48a0c;
--anatomy-hi:#e8f3ee;--anatomy-mid:#8fb3ad;--anatomy-lo:#4f7a76;--anatomy-faint:#2c5a5e;--anatomy-lit:#ffb020;--anatomy-dot:#e8f3ee;--anatomy-halo:#021012;--anatomy-weight:2.4px}
.iso.cut .iso-halo{filter:blur(18px);transform:translateY(8px)}`;
export const IsoStyle: React.FC = () => <style>{CSS}</style>;

// ---------- geometry (mm-ish units)
const PLATE: Plan = {x: -84, y: -132, w: 168, d: 252, r: 12};
const PLATE_H = 8;
const BODY: Plan = {x: -60, y: -118, w: 120, d: 220, r: 16};
const LOW_H = 24, UP_H = 12, TOP = LOW_H + UP_H;
const WIN: Plan = {x: -46, y: -104, w: 92, d: 70, r: 6}; // cutaway window over the reader coil
const DEPTH = 16, FLOOR = TOP - DEPTH;
export const FIELD: [number, number] = [WIN.x + WIN.w / 2, WIN.y + WIN.d / 2];
const CARD_W = 86, CARD_D = 54, CARD_H = 1.8;
export const CARD_Z = TOP + 66;
// shift the card sideways on screen (along the camera's x axis) so the field stays visible
const AZ = 40, A = (AZ * Math.PI) / 180, SHIFT = 46;
const CARD_C: [number, number] = [FIELD[0] + Math.sin(A) * SHIFT, FIELD[1] - Math.cos(A) * SHIFT];
const CARD: Plan = {x: CARD_C[0] - CARD_W / 2, y: CARD_C[1] - CARD_D / 2, w: CARD_W, d: CARD_D, r: 3.5};
const CHIP: Plan = {x: CARD.x + 11, y: CARD.y + 17, w: 12, d: 10, r: 1.6};

export const VB = {w: 600, h: 760};
export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H, 0), ...k.boxCorners(CARD, CARD_Z, CARD_Z + CARD_H)],
  VB.w, VB.h, {pad: 20, azimuth: AZ},
);
export const at = (p: Point3): Flat => k.iso(p, P);

// ---------- anchors for callouts (figure space)
export const ANCHOR = {
  chip: at([CHIP.x + CHIP.w / 2, CHIP.y + CHIP.d / 2, CARD_Z + CARD_H]),
  cardCoil: at([CARD.x + CARD.w - 4, CARD.y + CARD.d / 2, CARD_Z + CARD_H]),
  readerCoil: at([WIN.x + WIN.w - 12, FIELD[1], FLOOR]),
  field: at([FIELD[0], FIELD[1], TOP + 30]),
  card: at([CARD_C[0], CARD_C[1], CARD_Z + CARD_H]),
};
// screen-space (figure units) y extent of the card's top face at lift 0, for parking the scan band
export const CARD_Y: [number, number] = (() => {
  const ys = k.boxCorners(CARD, CARD_Z + CARD_H, CARD_Z + CARD_H).map((p) => at(p)[1]);
  return [Math.min(...ys), Math.max(...ys)];
})();

// ---------- primitives (adapted from anatomy kit/react/draw.tsx, MIT)
const Solid: React.FC<{paths: SolidPaths; tone?: Tone; crease?: Tone | 'none'; lit?: boolean; halo?: boolean; wire?: boolean}> = ({
  paths, tone = 'hi', crease = 'faint', lit, halo, wire,
}) => {
  if (wire) return <path className="iso-line" data-tone="hi" d={paths.outline} />;
  return (
    <g className="iso-solid" data-lit={lit ? '' : undefined}>
      {halo ? <path className="iso-halo" d={paths.fill} /> : null}
      <path className="iso-fill" d={paths.fill} />
      {paths.shades.map((d, i) => (d ? <path key={i} className="iso-shade" data-shade={i} d={d} /> : null))}
      <path className="iso-top" d={paths.top} />
      {crease !== 'none' && paths.crease ? <path className="iso-line iso-crease" data-tone={crease} d={paths.crease} /> : null}
      {crease !== 'none' && paths.bevel ? <path className="iso-line iso-bevel" data-tone={crease} d={paths.bevel} /> : null}
      <path className="iso-line iso-edge" data-tone={tone} d={paths.outline} />
    </g>
  );
};
const Line: React.FC<{d: string; tone?: string; style?: React.CSSProperties}> = ({d, tone = 'lo', style}) =>
  d ? <path className="iso-line" data-tone={tone} d={d} style={style} /> : null;

// stretch of a polyline between fractions a and b of its projected length
function between(pts: Point3[], a: number, b: number): string {
  a = Math.max(0, a); b = Math.min(1, b);
  if (b <= a) return '';
  const flat = pts.map(at);
  const seg = flat.slice(1).map((p, i) => Math.hypot(p[0] - flat[i][0], p[1] - flat[i][1]));
  const total = seg.reduce((x, y) => x + y, 0);
  const A0 = a * total, B0 = b * total;
  const lerpPt = (i: number, f: number): Flat => [flat[i][0] + (flat[i + 1][0] - flat[i][0]) * f, flat[i][1] + (flat[i + 1][1] - flat[i][1]) * f];
  const out: Flat[] = [];
  let acc = 0;
  for (let i = 0; i < seg.length; i++) {
    const s0 = acc, s1 = acc + seg[i];
    if (s1 >= A0 && s0 <= B0 && seg[i] > 0) {
      if (!out.length) out.push(lerpPt(i, (Math.max(A0, s0) - s0) / seg[i]));
      out.push(lerpPt(i, (Math.min(B0, s1) - s0) / seg[i]));
    }
    acc = s1;
  }
  return k.pathOf(out);
}
// polyline cut at fraction t of its length (for coil tracing)
const partial = (pts: Point3[], t: number) => between(pts, 0, t);
// concentric turns joined into one wire; the last turn is rotated to end nearest the lead point
function spiral(plan: Plan, insets: number[], z: number, lead?: [number, number]): Point3[] {
  const pts: [number, number][] = [];
  insets.forEach((inset, n) => {
    let r = k.ringOf(k.insetPlan(plan, inset), 4) as [number, number][];
    if (lead && n === insets.length - 1) {
      let best = 0;
      r.forEach((p, i) => { if (Math.hypot(p[0] - lead[0], p[1] - lead[1]) < Math.hypot(r[best][0] - lead[0], r[best][1] - lead[1])) best = i; });
      r = [...r.slice(best + 1), ...r.slice(0, best + 1)];
    }
    pts.push(...r, ...(lead && n === insets.length - 1 ? [] : [r[0]]));
  });
  if (lead) pts.push(lead);
  return pts.map(([x, y]) => [x, y, z] as Point3);
}
const CARD_COIL = spiral(CARD, [3, 6, 9], CARD_Z + CARD_H, [CHIP.x, CHIP.y + CHIP.d / 2]);
const READER_COIL = spiral(WIN, [7, 13, 19, 25], FLOOR + 0.5);

// ---------- parts
const Counter: React.FC<{wire?: boolean}> = ({wire}) => (
  <g>
    {wire ? null : <path className="iso-halo" d={k.haloOf(PLATE, -PLATE_H, PLATE_H, P)} />}
    <Solid paths={k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6)} tone="mid" wire={wire} />
    {wire ? null : <Line d={k.planOutline(k.insetPlan(PLATE, 6), 0, P)} tone="faint" />}
  </g>
);

const Terminal: React.FC<{id: string; wire?: boolean; coilGlow: number}> = ({id, wire, coilGlow}) => {
  const upper = k.insetPlan(BODY, 4);
  const hole = k.planOutline(WIN, TOP, P);
  const keys: Plan[] = [];
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) keys.push({x: -38 + col * 26, y: -18 + row * 21, w: 22, d: 16, r: 2.5});
  const coilStyle = {stroke: coilGlow > 0.02 ? CUT.amber : CUT.sand, opacity: 0.55 + 0.45 * coilGlow};
  return (
    <g>
      {wire ? null : <path className="iso-halo" d={k.haloOf(k.insetPlan(BODY, 2), 0, 0.1, P)} />}
      <Solid paths={k.slabOf(BODY, 0, LOW_H, P, 10, 1.2)} tone="mid" wire={wire} />
      <Solid paths={k.slabOf(upper, LOW_H, UP_H, P, 10, 1)} tone="mid" wire={wire} />
      {keys.map((key, i) => <Solid key={i} paths={k.slabOf(key, TOP, 2.2, P, 3, 0.4)} tone={wire ? 'hi' : 'mid'} wire={wire} />)}
      {wire ? null : <Line d={k.lineOnTop([-26, BODY.y + 4], [26, BODY.y + 4], LOW_H, P)} tone="lo" />}
      {/* cutaway: hole in the top shell, far walls, floor (PCB), reader coil */}
      <clipPath id={`${id}-hole`}><path d={hole} /></clipPath>
      <g clipPath={`url(#${id}-hole)`}>
        <path d={hole} fill={wire ? 'none' : '#06262a'} />
        <path d={k.planOutline(WIN, FLOOR, P)} fill={wire ? 'none' : CUT.scan} />
        <Line d={k.planOutline(WIN, FLOOR, P)} tone="lo" />
        <Line d={k.pathOf(READER_COIL.map(at))} tone="hi" style={{...coilStyle, strokeWidth: 2.6}} />
        {coilGlow > 0.02 ? (
          <Line d={k.pathOf(READER_COIL.map(at))} tone="hi" style={{stroke: CUT.amber, strokeWidth: 8, opacity: 0.18 * coilGlow, filter: 'blur(4px)'}} />
        ) : null}
      </g>
      <path d={hole} fill="none" stroke={CUT.amber} strokeWidth={2.4} vectorEffect="non-scaling-stroke" strokeDasharray="10 7" />
      {/* status LED */}
      <circle cx={at([BODY.x + 14, BODY.y + 9, TOP])[0]} cy={at([BODY.x + 14, BODY.y + 9, TOP])[1]} r={2.2} fill={coilGlow > 0.5 ? '#6be0a0' : CUT.lo} />
    </g>
  );
};

const Field: React.FC<{phase: number; strength: number}> = ({phase, strength}) => {
  if (strength <= 0.01) return null;
  const rings = [];
  const N = 5;
  for (let i = 0; i < N; i++) {
    const t = (((i / N + phase) % 1) + 1) % 1;
    const z = TOP + 4 + t * (CARD_Z - TOP - 8);
    const r = 16 + t * 34;
    const a = Math.sin(Math.PI * t) * strength;
    rings.push(<Line key={i} d={k.ring(FIELD[0], FIELD[1], r, z, P, 64)} tone="hi" style={{opacity: a, strokeWidth: 2.6}} />);
  }
  return <g>{rings}</g>;
};

// Magnetic field lines: arcs that leave the reader coil's axis, loop over and come down outside it.
// Drawn in the vertical plane along the camera's x axis, so they read broad-on and pass through the card.
const LOOPS: Point3[][] = (() => {
  const ux = Math.sin(A), uy = -Math.cos(A);
  const out: Point3[][] = [];
  for (const side of [1, -1]) for (const a of [18, 32, 48]) {
    const pts: Point3[] = [];
    for (let i = 0; i <= 40; i++) {
      const th = Math.PI - (Math.PI * i) / 40;
      const h = side * (a + a * Math.cos(th));
      pts.push([FIELD[0] + ux * h, FIELD[1] + uy * h, TOP + 2 + a * 1.9 * Math.sin(th)]);
    }
    out.push(pts);
  }
  return out;
})();
const Loops: React.FC<{p: number; breathe: number}> = ({p, breathe}) => {
  if (p <= 0.01) return null;
  return (
    <g>
      {LOOPS.map((pts, i) => {
        const z0 = TOP + 2;
        const sc = 1 + breathe * (i % 3 === 1 ? 0.04 : -0.03);
        const scaled = pts.map(([x, y, z]) => [x, y, z0 + (z - z0) * sc] as Point3);
        return <Line key={i} d={partial(scaled, p)} tone="hi" style={{stroke: CUT.sand, strokeWidth: 2.2, opacity: 0.85, strokeDasharray: '7 6'}} />;
      })}
    </g>
  );
};

const Card: React.FC<{lift: number; chip: number; coil: number; wire?: boolean; pulse?: [number, number] | null; rev?: boolean; amber?: number; ink?: number}> = ({
  lift, chip, coil, wire, pulse, rev, amber = 1, ink = 1,
}) => {
  const [, dy] = k.axisVector(P, [0, 0, lift]);
  const chipC = at([CHIP.x + CHIP.w / 2, CHIP.y + CHIP.d / 2, CARD_Z + CARD_H]);
  const nums: Flat[] = [];
  for (let g = 0; g < 4; g++) for (let d = 0; d < 4; d++) nums.push(at([CARD.x + 10 + g * 18 + d * 3, CARD.y + 42, CARD_Z + CARD_H]));
  return (
    <g transform={`translate(0 ${dy})`}>
      <Solid paths={k.slabOf(CARD, CARD_Z, CARD_H, P, 4, 0.3)} tone="hi" wire={wire} />
      {wire ? (
        <>
          <Line d={k.pathOf(CARD_COIL.map(at))} tone="lo" style={{strokeWidth: 2 * ink}} />
          {amber > 0.01 ? (
            <Line d={rev ? between(CARD_COIL, 1 - coil, 1) : partial(CARD_COIL, coil)} tone="hi" style={{stroke: CUT.amber, strokeWidth: 2.6 * ink, opacity: amber}} />
          ) : null}
          {pulse ? (
            <>
              <Line d={between(CARD_COIL, pulse[0], pulse[1])} tone="hi" style={{stroke: CUT.amber, strokeWidth: 10 * ink, opacity: 0.35, filter: 'blur(3px)'}} />
              <Line d={between(CARD_COIL, pulse[0], pulse[1])} tone="hi" style={{stroke: CUT.bone, strokeWidth: 3.4 * ink}} />
            </>
          ) : null}
        </>
      ) : (
        <g className="iso-dots" data-tone="lo">{nums.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.1} />)}</g>
      )}
      {chip > 0.02 ? <circle cx={chipC[0]} cy={chipC[1]} r={26} fill="url(#chipglow)" opacity={chip} /> : null}
      <Solid paths={k.slabOf(CHIP, CARD_Z + CARD_H, 0.6, P, 3)} tone="hi" lit={chip > 0.35} crease="none" />
      <Line d={k.lineOnTop([CHIP.x + 4, CHIP.y], [CHIP.x + 4, CHIP.y + CHIP.d], CARD_Z + CARD_H + 0.6, P)} tone="lo" />
      <Line d={k.lineOnTop([CHIP.x + 8, CHIP.y], [CHIP.x + 8, CHIP.y + CHIP.d], CARD_Z + CARD_H + 0.6, P)} tone="lo" />
    </g>
  );
};

export interface FigureState {
  lift?: number; // extra card height (figure units)
  chip?: number; // 0..1 chip powered glow
  field?: number; // 0..1 field strength
  phase?: number; // field ring phase (cycles)
  coilGlow?: number; // reader coil energised
  cardCoil?: number; // 0..1 traced length of the card coil (x-ray layer)
  pulse?: [number, number] | null; // bright stretch of the card coil, fractions of its length (x-ray layer)
  loops?: number; // 0..1 magnetic field lines drawn on
  breathe?: number; // -1..1 small settle of the field lines
  only?: 'card'; // draw the card alone (no counter, terminal or field)
  coilRev?: boolean; // trace the card coil from the chip end instead of the outer end
  coilAmber?: number; // 0..1 opacity of the traced (amber) card coil; 0 = coil reads grey
  ink?: number; // line-weight multiplier, < 1 for close zooms so strokes don't swell with the camera
}

// One full drawing. wire=true draws the x-ray layer: outlines + insides only.
export const Figure: React.FC<FigureState & {id: string; wire?: boolean}> = ({
  id, wire, lift = 0, chip = 0, field = 0, phase = 0, coilGlow = 0, cardCoil = 1, pulse = null, loops = 0, breathe = 0, only, coilRev, coilAmber = 1, ink = 1,
}) => (
  <g style={{['--anatomy-weight' as string]: `${2.4 * ink}px`}}>
    <defs>
      <radialGradient id="chipglow">
        <stop offset="0" stopColor={CUT.amber} stopOpacity={0.9} />
        <stop offset="1" stopColor={CUT.amber} stopOpacity={0} />
      </radialGradient>
    </defs>
    {only === 'card' ? null : (
      <>
        <Counter wire={wire} />
        <Terminal id={id} wire={wire} coilGlow={coilGlow} />
        <Field phase={phase} strength={field} />
        <Loops p={loops} breathe={breathe} />
      </>
    )}
    <Card lift={lift} chip={chip} coil={cardCoil} wire={wire} pulse={pulse} rev={coilRev} amber={coilAmber} ink={ink} />
  </g>
);

// Full scene: shell drawing plus a scan band (screen-space y range in figure units) showing the x-ray layer.
export const ScanFigure: React.FC<FigureState & {band?: [number, number] | null}> = ({band, ...s}) => (
  <g>
    <Figure id="shell" {...s} />
    {band ? (
      <>
        <clipPath id="band"><rect x={-2000} y={band[0]} width={4600} height={Math.max(0, band[1] - band[0])} /></clipPath>
        <g clipPath="url(#band)">
          <rect x={-2000} y={band[0]} width={4600} height={band[1] - band[0]} fill={CUT.scan} opacity={0.92} />
          <Figure id="xray" wire {...s} />
        </g>
        {[band[0], band[1]].map((y, i) => (
          <line key={i} x1={-2000} x2={2600} y1={y} y2={y} stroke={CUT.amber} strokeWidth={2.4} vectorEffect="non-scaling-stroke" />
        ))}
      </>
    ) : null}
  </g>
);
