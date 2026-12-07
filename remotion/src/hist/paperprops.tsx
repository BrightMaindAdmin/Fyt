// More 2.5D paper props and set pieces for the history channel (7 Dec 2026).
import React from 'react';
import {random} from 'remotion';
import {Box, Card, Flat, Glow, INK, Poly, Shadow, V3, mix, shade, tint} from './paper';

// ---------- small props (Card units: 100 per metre, origin at the base) ----------
export const LanternArt: React.FC = () => (
  <g>
    <path d="M-12 -46 L12 -46 L10 -50 L-10 -50 Z" fill="#3A3332" />
    <path d="M-6 -50 Q0 -62 6 -50" fill="none" strokeWidth={3} />
    <rect x={-13} y={-46} width={26} height={40} rx={4} fill="#F7D48A" />
    <path d="M-13 -26 L13 -26 M0 -46 L0 -6" fill="none" stroke="#7A5A40" strokeWidth={3} />
    <rect x={-15} y={-8} width={30} height={8} rx={2} fill="#3A3332" />
  </g>
);
export const Lantern: React.FC<{at: V3; f: number}> = ({at, f}) => (
  <>
    <Card at={at}><LanternArt /></Card>
    <Glow at={[at[0], at[1] + 0.26, at[2]]} r={1.4 + 0.08 * Math.sin(f / 3)} o={0.55} />
    <Glow at={[at[0], at[1] + 0.26, at[2]]} r={0.35} color="#FFF1C4" o={0.9} />
  </>
);
export const Candle: React.FC<{at: V3; f: number; r?: number}> = ({at, f, r = 1.1}) => (
  <>
    <Card at={at}>
      <rect x={-6} y={-30} width={12} height={30} fill="#F4EEDC" />
      <path d={`M0 -32 Q${-5 + Math.sin(f / 2) * 2} -40 0 -50 Q5 -40 0 -32 Z`} fill="#FFC24A" strokeWidth={1.5} />
      <ellipse cx={0} cy={0} rx={12} ry={4} fill="#9A8A70" />
    </Card>
    <Glow at={[at[0], at[1] + 0.4, at[2]]} r={r * (1 + 0.06 * Math.sin(f / 2.3))} o={0.5} />
    <Glow at={[at[0], at[1] + 0.4, at[2]]} r={0.18} color="#FFF4D0" o={0.95} />
  </>
);
export const JugArt: React.FC = () => (
  <g>
    <path d="M-14 0 Q-20 -20 -10 -34 L-8 -42 L8 -42 L10 -34 Q20 -20 14 0 Z" fill="#B07A4E" />
    <path d="M14 -30 Q26 -26 16 -12" fill="none" strokeWidth={4} />
  </g>
);
export const Coin: React.FC<{at: V3}> = ({at}) => (
  <Flat at={at}><ellipse rx={7} ry={7} fill="#D9DCE0" /></Flat>
);
export const WhipArt: React.FC<{f: number; seed?: number}> = ({f, seed = 0}) => (
  <g transform={`rotate(${Math.sin(f / 4 + seed) * 40})`}>
    <rect x={-4} y={-4} width={8} height={30} rx={3} fill="#5A3B26" />
    {[-10, 0, 10].map((a) => <path key={a} d={`M0 24 Q${a} 50 ${a * 2} 70`} fill="none" stroke="#6A4A34" strokeWidth={4} />)}
  </g>
);
export const CrossArt: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}><rect x={-5} y={-90} width={10} height={90} fill="#6A4A34" /><rect x={-26} y={-70} width={52} height={10} fill="#6A4A34" /></g>
);

export const Cat: React.FC<{at: V3; f: number}> = ({at, f}) => (
  <Card at={at} s={0.8}>
    <path d={`M18 -10 Q40 ${-30 + Math.sin(f / 9) * 6} 34 -48`} fill="none" stroke={INK} strokeWidth={8} />
    <path d={`M18 -10 Q40 ${-30 + Math.sin(f / 9) * 6} 34 -48`} fill="none" stroke="#6E6A68" strokeWidth={4} />
    <ellipse cx={0} cy={-16} rx={22} ry={16} fill="#6E6A68" />
    <circle cx={-16} cy={-36} r={14} fill="#6E6A68" />
    <path d="M-28 -44 L-26 -58 L-18 -48 M-10 -48 L-6 -58 L-4 -44" fill="#6E6A68" />
    <circle cx={-21} cy={-38} r={2.2} fill="#E0C04A" stroke="none" /><circle cx={-12} cy={-38} r={2.2} fill="#E0C04A" stroke="none" />
  </Card>
);

export const Flies: React.FC<{at: V3; f: number; n?: number}> = ({at, f, n = 6}) => (
  <>
    {[...Array(n)].map((_, i) => {
      const a = f / (5 + i) + i * 2;
      return (
        <Card key={i} at={[at[0] + Math.cos(a) * 0.35, at[1] + 0.25 + Math.sin(a * 1.7) * 0.15, at[2] + Math.sin(a) * 0.2]} ink={0}>
          <circle r={3} fill={INK} /><ellipse cx={-3} cy={-3} rx={3} ry={2} fill="#FFFFFF" opacity={0.7} />
        </Card>
      );
    })}
  </>
);

// a body on a bier or cart, under a cloth (never shown)
export const ShroudArt: React.FC<{w?: number; small?: boolean}> = ({w = 1, small}) => (
  <path d={small ? 'M-30 0 Q-28 -24 -6 -22 Q14 -30 30 -14 L32 0 Z' : `M${-80 * w} 0 Q${-78 * w} -30 ${-50 * w} -28 Q${-10 * w} -36 ${30 * w} -30 Q${70 * w} -34 ${80 * w} 0 Z`} fill="#D9D2C2" />
);
export const BierArt: React.FC = () => (
  <g>
    <rect x={-110} y={-8} width={220} height={10} rx={3} fill="#6A4A34" />
    <ShroudArt />
    <path d="M-110 -4 L-140 -4 M110 -4 L140 -4" fill="none" stroke="#6A4A34" strokeWidth={8} />
  </g>
);

export const Skeleton: React.FC<{at: V3; rot?: number; s?: number}> = ({at, rot = 0, s = 1}) => (
  <Flat at={at} rot={rot} s={s}>
    <g fill="#EFE6CF" strokeWidth={2.5}>
      <circle cx={-70} cy={0} r={11} />
      <path d="M-58 0 L20 0" fill="none" stroke="#EFE6CF" strokeWidth={6} />
      {[-48, -38, -28].map((x) => <path key={x} d={`M${x} -12 Q${x + 4} 0 ${x} 12`} fill="none" stroke="#EFE6CF" strokeWidth={4} />)}
      <path d="M-52 -14 L-10 -18 L10 -12 M-52 14 L-10 18 L10 12" fill="none" stroke="#EFE6CF" strokeWidth={4} />
      <ellipse cx={24} cy={0} rx={10} ry={13} />
      <path d="M30 -8 L80 -10 M30 8 L80 10" fill="none" stroke="#EFE6CF" strokeWidth={5} />
    </g>
  </Flat>
);

// ---------- furniture and interiors ----------
export const Bed: React.FC<{x: number; z: number; w?: number; blanket?: string}> = ({x, z, w = 2.0, blanket = '#8A6A9A'}) => (
  <>
    <Box x0={x - w / 2} x1={x + w / 2} y0={0} y1={0.45} z0={z + 0.5} z1={z - 0.5} fill="#7A5A40" />
    <Box x0={x - w / 2 + 0.05} x1={x + w / 2 - 0.05} y0={0.45} y1={0.62} z0={z + 0.48} z1={z - 0.48} fill="#E8DFC8" />
    <Card at={[x - w / 2 + 0.05, 0.62, z - 0.1]}><ellipse cx={26} cy={-10} rx={26} ry={12} fill="#F4EEE0" /></Card>
  </>
);
// blanket over a lying figure, drawn after them
export const Blanket: React.FC<{x: number; z: number; w?: number; color?: string; breathe?: number}> = ({x, z, w = 2.0, color = '#8A6A9A', breathe = 0}) => (
  <Card at={[x - w / 2 + 0.55, 0.62, z + 0.52]}>
    <path d={`M0 0 L0 ${-22 - breathe * 3} Q${(w - 0.6) * 50} ${-46 - breathe * 5} ${(w - 0.6) * 100} -24 L${(w - 0.6) * 100} 0 Z`} fill={color} />
    <path d={`M8 -10 L${(w - 0.6) * 100 - 8} -10`} fill="none" stroke={shade(color, 0.25)} strokeWidth={4} />
  </Card>
);
export const Stool: React.FC<{at: V3}> = ({at}) => (
  <Card at={at}><rect x={-22} y={-48} width={44} height={8} rx={3} fill="#8E6A48" /><path d="M-16 -40 L-20 0 M16 -40 L20 0" fill="none" stroke="#6A4A34" strokeWidth={7} /></Card>
);
export const Brazier: React.FC<{at: V3; f: number}> = ({at, f}) => (
  <>
    <Card at={at}>
      <path d="M-24 -30 L24 -30 L16 -10 L-16 -10 Z" fill="#3A3332" />
      <path d="M-14 -10 L-20 0 M14 -10 L20 0" fill="none" strokeWidth={4} />
      {[-10, 0, 10].map((x, i) => <path key={x} d={`M${x} -30 q${3 + Math.sin(f / 3 + i)} -10 0 -18 q-6 8 0 18 Z`} fill="#F08A3A" strokeWidth={1.2} />)}
    </Card>
    <Glow at={[at[0], at[1] + 0.35, at[2]]} r={1.2} color="#FFA34A" o={0.5} />
  </>
);

// a room seen from the front: floor, back wall with beams, a shuttered window, a door; side walls by perspective
export const Room: React.FC<{w?: number; d?: number; h?: number; wall?: string; window?: number; door?: boolean}> = ({w = 8, d = 5, h = 3.2, wall = '#D9CBB0', window: win = 0.2, door = true}) => {
  const x0 = -w / 2;
  const x1 = w / 2;
  const zb = -d / 2;
  return (
    <>
      <Poly fill="#8C6E50" ink={0} pts={[[x0 - 4, 0, zb], [x1 + 4, 0, zb], [x1 + 4, 0, 8], [x0 - 4, 0, 8]]} />
      {[...Array(14)].map((_, i) => <Poly key={i} fill="none" closed={false} ink={0.5} pts={[[x0 - 4, 0.001, zb + i * 0.6], [x1 + 4, 0.001, zb + i * 0.6]]} />)}
      <Poly fill={shade(wall, 0.25)} pts={[[x0, 0, zb], [x0, h, zb], [x0, h, 8], [x0, 0, 8]]} />
      <Poly fill={tint(wall, 0.05)} pts={[[x1, 0, zb], [x1, h, zb], [x1, h, 8], [x1, 0, 8]]} />
      <Card at={[x0, 0, zb]}>
        <rect x={0} y={-h * 100} width={w * 100} height={h * 100} fill={wall} />
        {[0.15, 0.4, 0.65, 0.88].map((t) => <rect key={t} x={w * 100 * t} y={-h * 100} width={14} height={h * 100} fill="#5A4030" stroke="none" />)}
        <rect x={0} y={-h * 100} width={w * 100} height={18} fill="#5A4030" />
        {/* window with a shutter ajar */}
        <rect x={w * 100 * 0.24} y={-230} width={110} height={90} fill={mix('#1E2433', '#F4E6C0', win)} />
        <rect x={w * 100 * 0.24 + 70} y={-230} width={40} height={90} fill="#6A4A34" />
        {door ? <><rect x={w * 100 * 0.72} y={-200} width={86} height={200} fill="#4A3426" /><rect x={w * 100 * 0.72 + 6} y={-194} width={74} height={194} fill="#6A4A34" /></> : null}
      </Card>
      <Poly fill="#4A3426" pts={[[x0, h, zb], [x1, h, zb], [x1, h, 8], [x0, h, 8]]} ink={0} />
    </>
  );
};

// ---------- set pieces ----------
export const BellTower: React.FC<{at: V3; f: number; swing?: number; s?: number}> = ({at, f, swing = 0, s = 1}) => (
  <Card at={at} s={s} ink={1.2}>
    <rect x={-120} y={-1400} width={240} height={1400} fill="#CFC6B6" />
    {[...Array(6)].map((_, i) => <path key={i} d={`M-120 ${-200 - i * 200} L120 ${-200 - i * 200}`} fill="none" stroke="#B6AC9A" strokeWidth={5} />)}
    <path d="M-150 -1400 L150 -1400 L150 -1440 L-150 -1440 Z" fill="#B6AC9A" />
    {[-120, -40, 40].map((x) => <rect key={x} x={x + 10} y={-1500} width={60} height={60} fill="#B6AC9A" />)}
    <rect x={-60} y={-1300} width={120} height={180} rx={60} fill="#2A2224" />
    <g transform={`translate(0 -1290) rotate(${Math.sin(f / 9) * 32 * swing})`}>
      <path d="M-34 70 Q-30 10 0 4 Q30 10 34 70 Z" fill="#C9A24A" />
      <circle cx={0} cy={76} r={8} fill="#8A6A30" />
    </g>
    <rect x={-40} y={-900} width={80} height={120} rx={40} fill="#3A3436" />
  </Card>
);

export const Church: React.FC<{x: number; z: number}> = ({x, z}) => (
  <>
    <Box x0={x - 5} x1={x + 3} y0={0} y1={5} z0={z} z1={z - 9} fill="#D3C9B6">
      {[1.4, 3.4, 5.4].map((t) => <path key={t} d={`M${t * 100} -180 L${t * 100} -320 Q${t * 100 + 40} -380 ${t * 100 + 80} -320 L${t * 100 + 80} -180 Z`} fill="#4C5A68" />)}
      <path d="M680 0 L680 -200 Q720 -260 760 -200 L760 0 Z" fill="#4A3426" />
    </Box>
    <Poly fill="#8E8A86" pts={[[x - 5.2, 5, z + 0.2], [x + 3.2, 5, z + 0.2], [x + 3.2, 8, z - 4.5], [x - 5.2, 8, z - 4.5]]} />
    <Box x0={x + 3} x1={x + 6} y0={0} y1={11} z0={z + 0.6} z1={z - 2.4} fill="#CFC6B6">
      <rect x={110} y={-950} width={80} height={130} rx={40} fill="#2A2224" />
      <path d="M100 0 L100 -220 Q150 -280 200 -220 L200 0 Z" fill="#4A3426" />
    </Box>
    <Poly fill="#7D7A78" pts={[[x + 2.9, 11, z + 0.7], [x + 6.1, 11, z + 0.7], [x + 4.5, 14.5, z - 0.9]]} />
  </>
);

export const Mound: React.FC<{at: V3; w?: number; fresh?: boolean}> = ({at, w = 1, fresh}) => (
  <Flat at={at}>
    <ellipse rx={95 * w} ry={42} fill={fresh ? '#7A5E44' : '#8A9A5A'} />
    <ellipse rx={70 * w} ry={26} fill={fresh ? '#8E7052' : '#9AAA66'} stroke="none" />
  </Flat>
);

export const Tree: React.FC<{at: V3; s?: number; bare?: boolean}> = ({at, s = 1, bare}) => (
  <Card at={at} s={s}>
    <path d="M-12 0 L-8 -180 L8 -180 L12 0 Z" fill="#6A4A34" />
    {bare ? (
      <path d="M0 -170 L-60 -280 M0 -200 L50 -300 M-30 -230 L-80 -250 M25 -250 L70 -270" fill="none" stroke="#6A4A34" strokeWidth={9} />
    ) : (
      <path d="M0 -340 Q-110 -330 -100 -240 Q-130 -160 -40 -150 Q0 -130 40 -150 Q130 -160 100 -240 Q110 -330 0 -340 Z" fill="#7E9A52" />
    )}
  </Card>
);

// the city wall with a gatehouse; the arch is open so carts pass through
export const CityWall: React.FC<{z: number; gx?: number}> = ({z, gx = 0}) => (
  <>
    <Box x0={-60} x1={gx - 2} y0={0} y1={5.5} z0={z} z1={z - 3} fill="#C9BFAE" />
    <Box x0={gx + 2} x1={60} y0={0} y1={5.5} z0={z} z1={z - 3} fill="#C9BFAE" />
    {[...Array(40)].map((_, i) => {
      const x = -58 + i * 3;
      return Math.abs(x - gx) < 3.5 ? null : <Box key={i} x0={x} x1={x + 1.3} y0={5.5} y1={6.4} z0={z} z1={z - 0.6} fill="#C9BFAE" ink={0.7} />;
    })}
    <Box x0={gx - 2.6} x1={gx + 2.6} y0={0} y1={8.5} z0={z + 0.8} z1={z - 3.5} fill="#D3C9B8">
      <path d="M140 0 L140 -320 Q260 -440 380 -320 L380 0 Z" fill="#3A3032" />
      <rect x={60} y={-700} width={60} height={90} rx={30} fill="#2A2224" />
      <rect x={400} y={-700} width={60} height={90} rx={30} fill="#2A2224" />
    </Box>
  </>
);

export const Boat: React.FC<{at: V3; f: number; seed?: number; mast?: boolean}> = ({at, f, seed = 0, mast = true}) => (
  <Card at={[at[0], at[1] + Math.sin(f / 14 + seed) * 0.04, at[2]]} rot={Math.sin(f / 17 + seed) * 2}>
    {mast ? <><rect x={-4} y={-300} width={8} height={300} fill="#6A4A34" /><path d="M4 -280 L60 -150 L4 -150 Z" fill="#E6DCC4" /></> : null}
    <path d="M-170 -60 L170 -60 Q150 20 120 20 L-130 20 Q-160 10 -170 -60 Z" fill={['#7A5A40', '#6A4E3A', '#8A6A4A'][seed % 3]} />
    <path d="M-160 -40 L160 -40" fill="none" stroke="#5A4030" strokeWidth={4} />
    {[-90, -50, 40].map((x) => <g key={x} transform={`translate(${x} -66)`}><path d="M-20 0 Q0 -12 16 -4 L24 -10 L22 0 L24 8 L16 4 Q0 10 -20 0 Z" fill="#B4C4CA" strokeWidth={2} /></g>)}
  </Card>
);

export const LondonBridge: React.FC<{at: V3; s?: number}> = ({at, s = 1}) => (
  <Card at={at} s={s} ink={0.9}>
    <rect x={-2600} y={-520} width={5200} height={120} fill="#BDB3A2" />
    {[...Array(19)].map((_, i) => <path key={i} d={`M${-2600 + i * 280} -400 L${-2600 + i * 280} 0 L${-2500 + i * 280} 0 L${-2500 + i * 280} -400 Z`} fill="#AFA594" />)}
    {[...Array(14)].map((_, i) => (
      <g key={`h${i}`}>
        <rect x={-2500 + i * 360} y={-760 - (i % 3) * 40} width={260} height={240 + (i % 3) * 40} fill={['#E7D8BC', '#DCC6A0', '#E9D3C6'][i % 3]} />
        <path d={`M${-2520 + i * 360} ${-760 - (i % 3) * 40} L${-2370 + i * 360} ${-880 - (i % 3) * 40} L${-2220 + i * 360} ${-760 - (i % 3) * 40} Z`} fill="#A65B45" />
      </g>
    ))}
  </Card>
);

// a bare trestle stall nobody has set up (empty pitch)
export const EmptyStall: React.FC<{x: number; z: number}> = ({x, z}) => (
  <>
    {[-1.2, 1.2].map((k) => <Card key={k} at={[x + k, 0, z]}><rect x={-5} y={-95} width={10} height={95} fill="#6A4A34" /></Card>)}
    <Box x0={x - 1.5} x1={x + 1.5} y0={0.93} y1={1.05} z0={z + 0.5} z1={z - 0.6} fill="#9A7A58" top="#B2936C" />
  </>
);

// the butchers' stall next door: hooks, joints, a block
export const MeatStall: React.FC<{x: number; z: number}> = ({x, z}) => (
  <>
    {[-1.4, 1.4].map((k) => <Card key={k} at={[x + k, 0, z - 0.4]}><rect x={-6} y={-260} width={12} height={260} fill="#6A4A34" /></Card>)}
    <Card at={[x - 1.4, 2.4, z - 0.4]}>
      <rect x={0} y={-8} width={280} height={10} fill="#6A4A34" />
      {[40, 110, 180, 240].map((hx, i) => (
        <g key={hx} transform={`translate(${hx} 0)`}><path d="M0 0 L0 14" fill="none" strokeWidth={3} /><ellipse cx={0} cy={44} rx={i % 2 ? 18 : 24} ry={32} fill={i % 2 ? '#C26A5A' : '#B4584A'} /><ellipse cx={0} cy={40} rx={8} ry={12} fill="#F2E2D2" /></g>
      ))}
    </Card>
    <Box x0={x - 1.5} x1={x + 1.5} y0={0.93} y1={1.07} z0={z + 0.6} z1={z - 0.6} fill="#9A7552" top="#B8946C" />
    <Card at={[x - 0.6, 1.07, z + 0.1]}><ellipse cx={0} cy={-12} rx={30} ry={18} fill="#C26A5A" /></Card>
  </>
);

export {random, Shadow};
