// Ep03 kit: iso helpers and the episode's objects (graphics card, CPU, bedroom, lab building).
// Projection: world (X right-down, Y left-down, Z up) -> screen: x = ox + (X - Y)c, y = oy + (X + Y)s - Z.
// Every object takes (ox, oy) = screen position of its world origin (0,0,0) and draws in its own units.
import React from 'react';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {rng} from '../ai';
import {C, FONT} from '../Parts';

export const IC = 0.866, IS = 0.5;
export const SLAB = {top: '#0f4a52', left: '#082f34', right: '#0a383e'}; // DESIGN.md slab tokens
export const P = (ox: number, oy: number, X: number, Y: number, Z: number): [number, number] => [ox + (X - Y) * IC, oy + (X + Y) * IS - Z];
const poly = (pts: [number, number][]) => 'M ' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ') + ' Z';

// plane transforms for drawing flat content on a face (local u right, v down)
export const topM = (ox: number, oy: number, X0: number, Y0: number, Z: number) => {
  const [x, y] = P(ox, oy, X0, Y0, Z);
  return `matrix(${IC} ${IS} ${-IC} ${IS} ${x} ${y})`; // u = +X, v = +Y
};
export const leftM = (ox: number, oy: number, X0: number, Y: number, Ztop: number) => {
  const [x, y] = P(ox, oy, X0, Y, Ztop);
  return `matrix(${IC} ${IS} 0 1 ${x} ${y})`; // face Y = const (front-left): u = +X, v = down
};
export const rightM = (ox: number, oy: number, X: number, Y0: number, Ztop: number) => {
  const [x, y] = P(ox, oy, X, Y0, Ztop);
  return `matrix(${-IC} ${IS} 0 1 ${x} ${y})`; // face X = const (front-right): u = +Y, v = down
};

export type Fills = {top?: string; left?: string; right?: string; stroke?: string; sw?: number; glow?: number};
// an iso box from (X0,Y0,Z0) with size (W,D,H); visible faces: top, left (Y = Y0+D), right (X = X0+W)
export const IsoBox: React.FC<{ox: number; oy: number; X0?: number; Y0?: number; Z0?: number; W: number; D: number; H: number} & Fills> = ({
  ox, oy, X0 = 0, Y0 = 0, Z0 = 0, W, D, H, top = SLAB.top, left = SLAB.left, right = SLAB.right, stroke = C.cream, sw = 3, glow = 0,
}) => {
  const p = (X: number, Y: number, Z: number) => P(ox, oy, X, Y, Z);
  const X1 = X0 + W, Y1 = Y0 + D, Z1 = Z0 + H;
  const T = poly([p(X0, Y0, Z1), p(X1, Y0, Z1), p(X1, Y1, Z1), p(X0, Y1, Z1)]);
  const L = poly([p(X0, Y1, Z1), p(X1, Y1, Z1), p(X1, Y1, Z0), p(X0, Y1, Z0)]);
  const R = poly([p(X1, Y0, Z1), p(X1, Y1, Z1), p(X1, Y1, Z0), p(X1, Y0, Z0)]);
  const sil = poly([p(X0, Y0, Z1), p(X1, Y0, Z1), p(X1, Y0, Z0), p(X1, Y1, Z0), p(X0, Y1, Z0), p(X0, Y1, Z1)]);
  const inner = `M ${p(X0, Y1, Z1).join(' ')} L ${p(X1, Y1, Z1).join(' ')} L ${p(X1, Y0, Z1).join(' ')} M ${p(X1, Y1, Z1).join(' ')} L ${p(X1, Y1, Z0).join(' ')}`;
  return (
    <g>
      {glow > 0.01 ? <path d={sil} fill={C.gold} opacity={0.2 * glow} style={{filter: 'blur(30px)'}} /> : null}
      <path d={L} fill={left} />
      <path d={R} fill={right} />
      <path d={T} fill={top} />
      <path d={sil} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      <path d={inner} fill="none" stroke={stroke} strokeWidth={sw * 0.75} strokeLinejoin="round" opacity={0.7} />
      {glow > 0.01 ? <path d={sil} fill="none" stroke={C.gold} strokeWidth={sw + 1} opacity={glow} strokeLinejoin="round" /> : null}
    </g>
  );
};

// ---------- the core grid of a GPU die, drawn flat in local units (w x h), cols x rows tiny cores.
// lit(i, j) -> 0..1. Default pattern: seeded flicker driven by t; all = 0..1 forces every core on.
const corePh = (() => {
  const r = rng(303);
  return Array.from({length: 4096}, () => r() * Math.PI * 2);
})();
export const CoreGrid: React.FC<{w: number; h: number; cols: number; rows: number; t: number; all?: number; rate?: number; p?: number}> = ({w, h, cols, rows, t, all = 0, rate = 0.35, p = 1}) => {
  const cw = w / cols, ch = h / rows, gap = Math.min(cw, ch) * 0.22;
  const cells: React.ReactNode[] = [];
  const shown = Math.ceil(cols * rows * p);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      if (k >= shown) break;
      const fl = Math.sin(t * rate + corePh[k % 4096]) > 0.55 ? 1 : 0;
      const v = Math.max(fl, all);
      cells.push(<rect key={k} x={i * cw + gap / 2} y={j * ch + gap / 2} width={cw - gap} height={ch - gap} rx={gap * 0.6} fill={v > 0.5 ? C.gold : CUT.lo} opacity={v > 0.5 ? 0.6 + 0.4 * v : 0.55} />);
    }
  }
  return <g>{cells}</g>;
};

// ---------- GpuCard: PCB slab + cooler shroud with two spinning fans + bracket + gold fingers.
// open = 0..1 scan band across the card showing the die and its core grid (flickering, or all lit with `all`).
export const CARD = {W: 520, D: 200, PCB: 12, SH: 54};
const Fan: React.FC<{r: number; t: number; spin: number}> = ({r, t, spin}) => (
  <g>
    <circle r={r} fill={CUT.scan} stroke={C.cream} strokeWidth={3} />
    <g transform={`rotate(${t * spin})`}>
      {Array.from({length: 7}, (_, k) => (
        <path key={k} transform={`rotate(${(k * 360) / 7})`} d={`M ${r * 0.2} 0 Q ${r * 0.55} ${-r * 0.32} ${r * 0.9} ${-r * 0.12} L ${r * 0.88} ${r * 0.1} Q ${r * 0.5} ${r * 0.02} ${r * 0.2} ${r * 0.14} Z`} fill={SLAB.top} stroke={C.cream} strokeWidth={1.6} opacity={0.95} />
      ))}
    </g>
    <circle r={r * 0.2} fill={SLAB.right} stroke={C.cream} strokeWidth={2.4} />
  </g>
);
export const GpuCard: React.FC<{ox: number; oy: number; t: number; open?: number; all?: number; spin?: number; glow?: number; id: string}> = ({ox, oy, t, open = 0, all = 0, spin = 9, glow = 0, id}) => {
  const {W, D, PCB, SH} = CARD;
  const p = (X: number, Y: number, Z: number) => P(ox, oy, X, Y, Z);
  const sil = poly([p(0, 0, PCB + SH), p(W, 0, PCB + SH), p(W, 0, 0), p(W, D, 0), p(0, D, 0), p(0, D, PCB + SH)]);
  const [cx, cy] = p(W / 2, D / 2, PCB + SH / 2);
  const half = 88 * open; // a window over the die: the fans stay visible either side
  return (
    <g>
      <ellipse cx={p(W / 2, D / 2, 0)[0]} cy={p(W / 2, D / 2, 0)[1] + 30} rx={W * 0.62} ry={D * 0.55} fill="#000" opacity={0.4} style={{filter: 'blur(22px)'}} />
      {glow > 0.01 ? <path d={sil} fill={C.gold} opacity={0.22 * glow} style={{filter: 'blur(40px)'}} /> : null}
      {/* PCB with gold fingers on its front-left edge */}
      <IsoBox ox={ox} oy={oy} W={W} D={D} H={PCB} top="#0b3238" left="#06262a" right="#082b30" sw={2.5} />
      <g transform={leftM(ox, oy, 0, D, PCB)}>
        {Array.from({length: 22}, (_, k) => <rect key={k} x={120 + k * 12} y={2} width={7} height={PCB - 4} fill={C.goldD} />)}
      </g>
      {/* bracket: thin plate standing at the X = 0 end */}
      <IsoBox ox={ox} oy={oy} X0={-10} Y0={0} Z0={0} W={10} D={D} H={PCB + SH + 26} top={C.goldD} left="#5c4410" right="#7a5a14" stroke={C.cream} sw={2.5} />
      {/* cooler shroud */}
      <IsoBox ox={ox} oy={oy} X0={14} Y0={14} Z0={PCB} W={W - 28} D={D - 28} H={SH} sw={3} />
      <g transform={leftM(ox, oy, 14, D - 14, PCB + SH)}>
        <rect x={30} y={18} width={W - 88} height={6} rx={3} fill={C.gold} opacity={0.85} />
      </g>
      {[W * 0.29, W * 0.71].map((u, k) => (
        <g key={k} transform={`${topM(ox, oy, u, D / 2, PCB + SH)}`}><Fan r={74} t={t + k * 7} spin={spin * (k ? -1 : 1)} /></g>
      ))}
      {glow > 0.01 ? <path d={sil} fill="none" stroke={C.gold} strokeWidth={4} opacity={glow} strokeLinejoin="round" /> : null}
      {half > 0.5 ? (
        <>
          <clipPath id={`${id}-band`}><rect x={cx - 700} y={cy - half} width={1400} height={2 * half} /></clipPath>
          <clipPath id={`${id}-sil`}><path d={sil} /></clipPath>
          <g clipPath={`url(#${id}-band)`}>
            <g clipPath={`url(#${id}-sil)`}>
              <path d={sil} fill={CUT.scan} />
              <g transform={topM(ox, oy, 0, 0, PCB)}>
                <rect x={W * 0.27} y={D * 0.12} width={W * 0.46} height={D * 0.76} rx={6} fill={CUT.teal} stroke={C.cream} strokeWidth={2.5} />
                <g transform={`translate(${W * 0.29} ${D * 0.16})`}><CoreGrid w={W * 0.42} h={D * 0.68} cols={32} rows={16} t={t} all={all} /></g>
                {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={k < 3 ? W * 0.08 : W * 0.78} y={D * (0.14 + (k % 3) * 0.26)} width={W * 0.14} height={D * 0.18} rx={4} fill={SLAB.right} stroke={C.cream} strokeWidth={1.8} />)}
              </g>
            </g>
            <path d={sil} fill="none" stroke={C.cream} strokeWidth={3} strokeLinejoin="round" />
          </g>
          {open < 0.999 ? [cy - half, cy + half].map((yy, k) => <line key={k} x1={cx - 520} x2={cx + 520} y1={yy} y2={yy} stroke={C.gold} strokeWidth={4} opacity={Math.min(1, (1 - open) * 4)} />) : null}
        </>
      ) : null}
    </g>
  );
};
// the card's visual centre relative to its origin (for camera framing)
export const CARD_CENTRE: [number, number] = [((CARD.W - CARD.D) / 2) * IC, ((CARD.W + CARD.D) / 2) * IS - 33];

// ---------- Lab: tall building with a window grid on both visible faces. lit = 0..1 windows on (off goes row by row from the top)
export const Lab: React.FC<{ox: number; oy: number; W: number; H: number; lit?: number; label?: string}> = ({ox, oy, W, H, lit = 1, label}) => {
  if (H < 2) return null;
  const rows = Math.max(1, Math.floor((H - 30) / 46));
  const win = (face: 'l' | 'r') => {
    const cells: React.ReactNode[] = [];
    const cols = 3;
    for (let j = 0; j < rows; j++) {
      const on = j / rows >= 1 - lit; // windows switch off from the top row down
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i + (face === 'l' ? 0 : 100);
        const warm = corePh[k] > 2.2;
        cells.push(<rect key={k} x={14 + i * ((W - 28) / cols)} y={22 + j * 46} width={(W - 28) / cols - 12} height={26} rx={3}
          fill={on ? (warm ? C.goldL : C.cream) : CUT.scan} opacity={on ? (warm ? 0.85 : 0.5) : 0.8} />);
      }
    }
    return cells;
  };
  return (
    <g>
      <ellipse cx={P(ox, oy, W / 2, W / 2, 0)[0]} cy={P(ox, oy, W / 2, W / 2, 0)[1] + 16} rx={W * 1.1} ry={W * 0.45} fill="#000" opacity={0.4} style={{filter: 'blur(16px)'}} />
      <IsoBox ox={ox} oy={oy} W={W} D={W} H={H} sw={3} />
      <g transform={leftM(ox, oy, 0, W, H)}>{win('l')}</g>
      <g transform={rightM(ox, oy, W, 0, H)}>{win('r')}</g>
      {label ? (
        <g transform={topM(ox, oy, 0, 0, H)}>
          <text x={W / 2} y={W / 2 + 9} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={3} fill={C.cream}>{label}</text>
        </g>
      ) : null}
    </g>
  );
};

// ---------- Room: bedroom cutaway (floor, two back walls, night window, bed, desk, monitor, PC tower with a glass side panel).
// cards = 0..1 the two cards in the tower light up; cardGlow = amber glow around the tower; night = 0..1 (window sky)
export const ROOM = {W: 380, D: 340, WH: 300};
export const TOWER = {X0: 236, Y0: 22, Z0: 96, W: 74, D: 70, H: 150}; // sits on the desk
export const Room: React.FC<{ox: number; oy: number; t: number; cards?: number; glow?: number; night?: number; p?: number}> = ({ox, oy, t, cards = 0, glow = 0, night = 1, p = 1}) => {
  const {W, D, WH} = ROOM;
  const T = TOWER;
  const sky = night > 0.5 ? '#061a2a' : '#2e6e86';
  return (
    <g opacity={p}>
      {/* back walls (drawn as thin slabs) */}
      <IsoBox ox={ox} oy={oy} X0={0} Y0={-12} Z0={0} W={W} D={12} H={WH} top={SLAB.top} left="#0b3a40" right={SLAB.right} sw={2.5} />
      <IsoBox ox={ox} oy={oy} X0={-12} Y0={-12} Z0={0} W={12} D={D + 12} H={WH} top={SLAB.top} left={SLAB.left} right="#0d4148" sw={2.5} />
      {/* window on the back-right wall: night sky, moon, stars */}
      <g transform={leftM(ox, oy, 60, 0, WH - 60)}>
        <rect x={0} y={0} width={150} height={110} fill={sky} stroke={C.cream} strokeWidth={3} />
        <circle cx={112} cy={30} r={13} fill={C.goldL} opacity={night} />
        {[[24, 22], [58, 44], [90, 70], [36, 80], [128, 86]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r={2.2} fill={C.cream} opacity={night * (0.5 + 0.5 * Math.sin(t / 9 + k))} />)}
        <line x1={75} y1={0} x2={75} y2={110} stroke={C.cream} strokeWidth={3} />
        <line x1={0} y1={55} x2={150} y2={55} stroke={C.cream} strokeWidth={3} />
      </g>
      {/* poster on the back-left wall */}
      <g transform={rightM(ox, oy, 0, 70, WH - 70)}>
        <rect x={0} y={0} width={90} height={120} fill={CUT.teal} stroke={C.cream} strokeWidth={2.5} />
        <path d="M 12 96 L 36 52 L 52 76 L 64 60 L 80 96 Z" fill="none" stroke={C.mid} strokeWidth={2.5} />
      </g>
      {/* floor */}
      <IsoBox ox={ox} oy={oy} W={W} D={D} H={10} top="#0d3f45" sw={2.5} />
      {/* bed (front-left) */}
      <IsoBox ox={ox} oy={oy} X0={20} Y0={190} Z0={10} W={230} D={130} H={44} sw={2.5} />
      <IsoBox ox={ox} oy={oy} X0={28} Y0={200} Z0={54} W={60} D={110} H={18} top={C.cream} left="#b9c7c1" right="#d3dfda" stroke={C.cream} sw={2} />
      {/* desk against the back-right wall */}
      <IsoBox ox={ox} oy={oy} X0={150} Y0={6} Z0={10} W={200} D={100} H={8} sw={2.5} />
      <IsoBox ox={ox} oy={oy} X0={156} Y0={96} Z0={10} W={8} D={8} H={76} sw={2} />
      <IsoBox ox={ox} oy={oy} X0={336} Y0={96} Z0={10} W={8} D={8} H={76} sw={2} />
      <IsoBox ox={ox} oy={oy} X0={150} Y0={6} Z0={86} W={200} D={100} H={10} sw={2.5} />
      {/* monitor */}
      <IsoBox ox={ox} oy={oy} X0={160} Y0={20} Z0={96} W={70} D={8} H={64} top={SLAB.top} left="#0e5058" sw={2} />
      <g transform={leftM(ox, oy, 166, 28, 154)}><rect x={0} y={0} width={58} height={50} fill="#0e5058" /><rect x={6} y={8} width={30} height={4} fill={C.gold} opacity={0.6} /><rect x={6} y={18} width={42} height={4} fill={C.cream} opacity={0.4} /></g>
      {/* PC tower with glass side panel showing the two cards */}
      {glow > 0.01 ? <ellipse cx={P(ox, oy, T.X0 + T.W / 2, T.Y0 + T.D, T.Z0 + T.H / 2)[0]} cy={P(ox, oy, T.X0 + T.W / 2, T.Y0 + T.D, T.Z0 + T.H / 2)[1]} rx={90} ry={110} fill={C.gold} opacity={0.35 * glow} style={{filter: 'blur(30px)'}} /> : null}
      <IsoBox ox={ox} oy={oy} X0={T.X0} Y0={T.Y0} Z0={T.Z0} W={T.W} D={T.D} H={T.H} sw={2.5} glow={glow} />
      <g transform={leftM(ox, oy, T.X0 + 8, T.Y0 + T.D, T.Z0 + T.H - 10)}>
        <rect x={0} y={0} width={T.W - 16} height={T.H - 20} fill={CUT.scan} stroke={C.cream} strokeWidth={2} />
        {[0, 1].map((k) => (
          <rect key={k} x={6} y={40 + k * 34} width={T.W - 28} height={14} rx={2} fill={cards > 0.5 ? C.gold : CUT.lo} opacity={cards > 0.5 ? 0.6 + 0.4 * Math.abs(Math.sin(t / 5 + k)) : 0.8 * cards} />
        ))}
      </g>
    </g>
  );
};
// screen point of the middle of the tower's glass panel (where the cards sit)
export const towerPanel = (ox: number, oy: number): [number, number] => P(ox, oy, TOWER.X0 + TOWER.W / 2, TOWER.Y0 + TOWER.D, TOWER.Z0 + TOWER.H / 2);

// ---------- Whip: shows a shot between frames a and b with a short horizontal whip in and out (blurred slide)
export const Whip: React.FC<{g: number; a: number; b: number; children: React.ReactNode; first?: boolean; last?: boolean; id: string}> = ({g, a, b, children, first, last, id}) => {
  if (g < a - 1 || g >= b + 4) return null;
  const k = (x: number, x0: number, x1: number) => Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
  const inP = first ? 1 : 1 - Math.pow(1 - k(g, a - 1, a + 5), 3);
  const outP = last ? 0 : Math.pow(k(g, b - 2, b + 4), 3);
  const dx = (1 - inP) * 700 - outP * 700;
  const blur = Math.round(Math.abs(dx) / 18);
  return (
    <g transform={`translate(${dx} 0)`} opacity={Math.min(inP * 1.5, 1 - outP)} filter={blur > 0 ? `url(#${id}-w${blur})` : undefined}>
      {blur > 0 ? <defs><filter id={`${id}-w${blur}`} x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></defs> : null}
      {children}
    </g>
  );
};
