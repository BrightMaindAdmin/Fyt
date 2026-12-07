// 2.5D paper-diorama London street: jettied timber houses with working shutters, back roofs, Old St Paul's.
import React from 'react';
import {random} from 'remotion';
import {Box, Card, Cam, INK, Poly, V3, mix, shade, tint, useCam} from './paper';

const PLASTER = ['#F3E6CC', '#E9CF9E', '#F2D3C4', '#E3E4D8', '#F4EEE0', '#DCC39A'];
const ROOF = ['#B5644A', '#A65B45', '#BF7452', '#9E5E48'];
const BEAM = '#4A3426';
const DOOR = ['#5C3F2C', '#4F5A3A', '#6A3A2E'];

const faces = (c: Cam, p: V3, n: V3) => (c.x - p[0]) * n[0] + (c.y - p[1]) * n[1] + (c.z - p[2]) * n[2] > 0;
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

// a hinged board: hinge along x at height y, length L, swinging between flat-out (0) and hanging/standing (1)
const Flap: React.FC<{x0: number; x1: number; y: number; z: number; L: number; t: number; up: boolean; fill: string}> = ({x0, x1, y, z, L, t, up, fill}) => {
  const a = (t * Math.PI) / 2;
  const yy = y + (up ? 1 : -1) * L * Math.sin(a);
  const zz = z + L * Math.cos(a);
  return <Poly fill={fill} pts={[[x0, y, z], [x1, y, z], [x1, yy, zz], [x0, yy, zz]]} />;
};

// closed: 0 = shop open (counter down, awning up), 1 = shuttered
export const House: React.FC<{x: number; w: number; zf: number; seed: number; closed?: number; sign?: boolean}> = ({x, w, zf, seed, closed = 0, sign = false}) => {
  const r = (k: string) => random(`ph${seed}${k}`);
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  const plaster = PLASTER[Math.floor(r('p') * PLASTER.length)];
  const roof = ROOF[Math.floor(r('r') * ROOF.length)];
  const door = DOOR[seed % 3];
  const tall = (seed * 5) % 4 === 1;
  const g1 = 3.0;
  const g2 = g1 + 2.4 + r('h') * 0.5 + (tall ? 2.3 : 0);
  const jet = 0.45;
  const gable = (seed * 7) % 3 !== 0;
  const studs = (seed * 3) % 4 !== 2;
  const hg = 1.9 + r('hg') * 0.7;
  const back = zf - 6;
  const c = useCam();
  const Wl = w * 100;
  // shop opening (world)
  const ox0 = x0 + w * 0.08;
  const ox1 = x0 + w * 0.6;
  const oyl = 0.95;
  const oyh = 2.15;
  const goods = (
    <>
      {[...Array(4)].map((_, i) => (
        <Card key={i} at={[ox0 + 0.25 + i * (ox1 - ox0 - 0.4) / 3.5, oyl + 0.02, zf + 0.35]}>
          {i % 2 ? <ellipse cx={0} cy={-12} rx={16} ry={12} fill={['#C99A4A', '#B85C3E'][(i + seed) % 2]} /> : <path d="M-12 0 L-14 -26 L14 -26 L12 0 Z" fill={['#8F6E4A', '#7C8F4A'][(i + seed) % 2]} />}
        </Card>
      ))}
    </>
  );
  return (
    <g>
      {/* ground storey: posts, the shop opening, the door */}
      <Box x0={x0} x1={x1} y0={0} y1={g1} z0={zf} z1={back} fill={plaster}>
        <rect x={0} y={-300} width={Wl} height={18} fill={BEAM} />
        <rect x={0} y={-300} width={14} height={300} fill={BEAM} />
        <rect x={Wl - 14} y={-300} width={14} height={300} fill={BEAM} />
        <rect x={Wl * 0.08} y={-oyh * 100} width={Wl * 0.52} height={(oyh - oyl) * 100} fill="#2C211B" />
        <path d={`M${Wl * 0.1} ${-oyh * 100 + 40} L${Wl * 0.58} ${-oyh * 100 + 40}`} fill="none" stroke="#5A4434" strokeWidth={5} />
        <rect x={Wl * 0.08 - 10} y={-oyh * 100 - 10} width={Wl * 0.52 + 20} height={10} fill={BEAM} />
        <rect x={Wl - 104} y={-200} width={78} height={200} rx={6} fill={door} />
        {[-180, -100, -30].map((y) => <rect key={y} x={Wl - 100} y={y} width={60} height={7} fill="#2E2A28" stroke="none" />)}
        <circle cx={Wl - 40} cy={-100} r={5} fill="#C9A24A" />
      </Box>
      {closed < 1 ? goods : null}
      <Flap x0={ox0} x1={ox1} y={oyl} z={zf + 0.01} L={0.6} t={closed} up fill="#8A6648" />
      <Flap x0={ox0} x1={ox1} y={oyh} z={zf + 0.01} L={0.6} t={1 - (1 - closed) * 0.85} up={false} fill="#7A5A40" />
      {/* jettied upper storey */}
      <Box x0={x0 - 0.08} x1={x1 + 0.08} y0={g1} y1={g2} z0={zf + jet} z1={back} fill={plaster}>
        <rect x={0} y={-(g2 - g1) * 100} width={Wl + 16} height={14} fill={BEAM} />
        <rect x={0} y={-14} width={Wl + 16} height={14} fill={BEAM} />
        {studs ? [...Array(Math.floor((Wl + 16) / 38) + 1)].map((_, i) => (
          <rect key={i} x={i * 38} y={-(g2 - g1) * 100} width={9} height={(g2 - g1) * 100} fill={BEAM} stroke="none" />
        )) : (
          <path d={`M8 -14 L${(Wl + 16) * 0.3} ${-(g2 - g1) * 100 + 14} M${Wl + 8} -14 L${(Wl + 16) * 0.7} ${-(g2 - g1) * 100 + 14} M8 ${-(g2 - g1) * 100} L8 0 M${Wl + 8} ${-(g2 - g1) * 100} L${Wl + 8} 0`} fill="none" stroke={BEAM} strokeWidth={12} />
        )}
        {tall ? <rect x={0} y={-(g2 - g1) * 100 * 0.5 - 7} width={Wl + 16} height={14} fill={BEAM} /> : null}
        {/* window with diamond lattice and side shutters */}
        {(() => {
          const wx = (Wl + 16) / 2 - 60;
          const wy = -(g2 - g1) * 100 * (tall ? 0.4 : 0.72);
          return (
            <g>
              <rect x={wx} y={wy} width={120} height={84} fill="#4C5A68" />
              {[0, 1, 2, 3, 4].map((i) => (
                <g key={i} stroke="#C9B48A" strokeWidth={2.5} fill="none">
                  <path d={`M${wx + i * 30} ${wy} L${wx + i * 30 + 84 * 0.36} ${wy + 84}`} />
                  <path d={`M${wx + 120 - i * 30} ${wy} L${wx + 120 - i * 30 - 84 * 0.36} ${wy + 84}`} />
                </g>
              ))}
              <rect x={wx} y={wy} width={120} height={84} fill="none" />
              <rect x={wx - 44} y={wy} width={40} height={84} rx={3} fill={door} />
              <rect x={wx + 124} y={wy} width={40} height={84} rx={3} fill={door} />
            </g>
          );
        })()}
      </Box>
      {/* roof */}
      {gable ? (
        <>
          {faces(c, [x0 - 0.15, g2, zf], [-hg, w / 2, 0]) ? (
            <Poly fill={shade(roof, 0.15)} pts={[[x0 - 0.15, g2, zf + jet + 0.12], [x, g2 + hg, zf + jet + 0.12], [x, g2 + hg, back], [x0 - 0.15, g2, back]]} />
          ) : null}
          {faces(c, [x1 + 0.15, g2, zf], [hg, w / 2, 0]) ? (
            <Poly fill={tint(roof, 0.1)} pts={[[x1 + 0.15, g2, zf + jet + 0.12], [x, g2 + hg, zf + jet + 0.12], [x, g2 + hg, back], [x1 + 0.15, g2, back]]} />
          ) : null}
          <Card at={[x0 - 0.15, g2, zf + jet + 0.12]}>
            <path d={`M0 0 L${(w + 0.3) * 50} ${-hg * 100} L${(w + 0.3) * 100} 0 Z`} fill={tint(plaster, 0.2)} />
            <path d={`M${(w + 0.3) * 50} ${-hg * 100} L${(w + 0.3) * 50} 0 M${(w + 0.3) * 22} ${-hg * 44} L${(w + 0.3) * 78} ${-hg * 44}`} fill="none" stroke={BEAM} strokeWidth={9} />
            <rect x={(w + 0.3) * 50 - 22} y={-hg * 36} width={44} height={30} fill="#4C5A68" />
            <path d={`M-14 8 L${(w + 0.3) * 50} ${-hg * 100 - 12} L${(w + 0.3) * 100 + 14} 8`} fill="none" stroke={INK} strokeWidth={20} />
            <path d={`M-14 8 L${(w + 0.3) * 50} ${-hg * 100 - 12} L${(w + 0.3) * 100 + 14} 8`} fill="none" stroke={roof} strokeWidth={13} />
          </Card>
        </>
      ) : (
        <>
          {c.x < x0 ? <Poly fill={shade(plaster, 0.25)} pts={[[x0 - 0.08, g2, zf + jet], [x0 - 0.08, g2 + 1.7, zf - 2.6], [x0 - 0.08, g2, back]]} /> : null}
          {c.x > x1 ? <Poly fill={tint(plaster, 0.1)} pts={[[x1 + 0.08, g2, zf + jet], [x1 + 0.08, g2 + 1.7, zf - 2.6], [x1 + 0.08, g2, back]]} /> : null}
          <Poly fill={roof} pts={[[x0 - 0.22, g2 - 0.05, zf + jet + 0.25], [x1 + 0.22, g2 - 0.05, zf + jet + 0.25], [x1 + 0.22, g2 + 1.7, zf - 2.6], [x0 - 0.22, g2 + 1.7, zf - 2.6]]} />
          {[0.3, 0.55, 0.8].map((t) => (
            <Poly key={t} fill="none" closed={false} ink={0.7} pts={[[x0 - 0.22, g2 - 0.05 + t * 1.75, zf + jet + 0.25 - t * (jet + 2.85)], [x1 + 0.22, g2 - 0.05 + t * 1.75, zf + jet + 0.25 - t * (jet + 2.85)]]} />
          ))}
        </>
      )}
      {/* a hanging sign on an iron bracket, at right angles to the street */}
      {sign ? (() => {
        const sx = x0 + 0.25;
        const col = ['#8A3B2E', '#36557A', '#5B6E3A'][seed % 3];
        return (
          <>
            <Poly fill="none" closed={false} ink={1.6} pts={[[sx, 4.75, zf + jet], [sx, 4.75, zf + jet + 1.0]]} />
            <Poly fill={col} pts={[[sx, 4.68, zf + jet + 0.3], [sx, 4.68, zf + jet + 0.95], [sx, 3.95, zf + jet + 0.95], [sx, 3.95, zf + jet + 0.3]]} />
            <Poly fill="#E0B13C" pts={[...Array(10)].map((_, i) => [sx, 4.315 + 0.2 * Math.sin((i / 10) * Math.PI * 2), zf + jet + 0.625 + 0.2 * Math.cos((i / 10) * Math.PI * 2)] as V3)} />
          </>
        );
      })() : null}
    </g>
  );
};

// a far row of roofs: simple boxes with a roof, already pushed into the haze
export const BackHouse: React.FC<{x: number; z: number; w: number; h: number; seed: number; haze: string; k?: number}> = ({x, z, w, h, seed, haze, k = 0.4}) => {
  const plaster = mix(PLASTER[seed % PLASTER.length], haze, k);
  const roof = mix(ROOF[seed % ROOF.length], haze, k);
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  return (
    <g>
      <Box x0={x0} x1={x1} y0={0} y1={h} z0={z} z1={z - 5} fill={plaster} ink={0.8} />
      <Poly fill={roof} ink={0.8} pts={[[x0 - 0.15, h, z + 0.2], [x1 + 0.15, h, z + 0.2], [x1 + 0.15, h + 1.6, z - 2.5], [x0 - 0.15, h + 1.6, z - 2.5]]} />
    </g>
  );
};

export const StPauls: React.FC<{at: V3; haze: string}> = ({at, haze}) => {
  const s = mix('#9C9590', haze, 0.35);
  const d = mix('#7F7A78', haze, 0.35);
  return (
    <Card at={at} ink={0.8}>
      <rect x={-1300} y={-620} width={2600} height={620} fill={s} />
      <path d="M-1340 -620 L-1100 -900 L1100 -900 L1340 -620 Z" fill={d} />
      {[...Array(14)].map((_, i) => <rect key={i} x={-1200 + i * 180} y={-460} width={44} height={150} rx={22} fill={mix(d, '#3B3540', 0.3)} stroke="none" />)}
      <rect x={-200} y={-1350} width={400} height={760} fill={s} />
      <path d="M-200 -1350 L0 -2350 L200 -1350 Z" fill={d} />
      <circle cx={0} cy={-2370} r={22} fill="#E0B13C" />
    </Card>
  );
};

export {clamp01};
