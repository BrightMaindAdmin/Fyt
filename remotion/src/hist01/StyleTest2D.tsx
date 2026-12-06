// History ep01 style test C: Comment Quest's side-on 2D staging, grown up.
// Realistic proportions (~6.5 heads), muted period palette, thin warm outlines, one shadow tone,
// dawn light from the right, atmospheric depth, parallax. Pure function of the frame.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {Grain} from './StyleTest3D';
import {PLEX} from '../fonts';

export const ST2D_FRAMES = 360;

const INK = '#2a1f19';
const OL = {stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const BEAM = '#3d2e24';
const PLASTER = ['#e9dfc8', '#e0cda6', '#e8d5bf', '#d6cdb8', '#e4d9c0'];
const ROOF = ['#8a5a45', '#7b5040', '#93664c', '#8f7a56'];
const HAZE = '#c9c4b8';
const STREET_Y = 820; // where the house fronts meet the street

const ease = Easing.inOut(Easing.sin);
const lerp = (f: number, a: number, b: number, from: number, to: number) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

// ---------- sky and far city ----------
const Sky: React.FC = () => (
  <>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#7f94a8" />
        <stop offset="0.55" stopColor="#d9c7a8" />
        <stop offset="1" stopColor="#f2d6a2" />
      </linearGradient>
      <radialGradient id="sun" cx="0.82" cy="0.62" r="0.45">
        <stop offset="0" stopColor="#fff1cc" stopOpacity="0.95" />
        <stop offset="0.25" stopColor="#ffd99a" stopOpacity="0.45" />
        <stop offset="1" stopColor="#ffd99a" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#sky)" />
    <rect width={1920} height={1080} fill="url(#sun)" />
  </>
);

const FarCity: React.FC<{dx: number}> = ({dx}) => {
  // skyline of roofs and church towers, with Old St Paul's spire, lost in haze
  const roofs: string[] = [];
  let x = -200;
  let i = 0;
  while (x < 2600) {
    const w = 60 + random(`fr${i}`) * 90;
    const h = 40 + random(`fh${i}`) * 70;
    roofs.push(`L${x} ${520 - h * 0.4} L${x + w / 2} ${520 - h} L${x + w} ${520 - h * 0.4}`);
    x += w;
    i++;
  }
  return (
    <g transform={`translate(${dx} 0)`}>
      <path d={`M-200 700 ${roofs.join(' ')} L2600 700 Z`} fill="#a49d93" opacity={0.85} />
      {/* Old St Paul's: nave, tower, spire */}
      <g fill="#958d83" opacity={0.9}>
        <rect x={1180} y={470} width={420} height={120} />
        <rect x={1330} y={330} width={80} height={160} />
        <path d="M1325 332 L1370 40 L1415 332 Z" />
      </g>
      {[300, 760, 1900, 2250].map((cx, k) => (
        <g key={k} fill="#a19a90" opacity={0.8}>
          <rect x={cx} y={430 + k * 12} width={44} height={150} />
          <path d={`M${cx - 4} ${432 + k * 12} l26 -60 l26 60 Z`} />
        </g>
      ))}
      <rect x={-200} y={540} width={2800} height={200} fill={HAZE} opacity={0.55} />
    </g>
  );
};

// ---------- a timber-framed house, front elevation ----------
const House: React.FC<{x: number; w: number; seed: number; f: number; shutterAt?: number}> = ({x, w, seed, f, shutterAt}) => {
  const r = (k: string) => random(`h${seed}${k}`);
  const n = r('n') < 0.4 ? 2 : 3;
  const H = [168, 140, 128].slice(0, n).map((h, k) => h * (0.92 + r(`h${k}`) * 0.16));
  const plaster = PLASTER[Math.floor(r('p') * PLASTER.length)];
  const roof = ROOF[Math.floor(r('r') * ROOF.length)];
  const jet = 10; // each upper storey is a little wider: the jetty
  const els: React.ReactNode[] = [];
  let y = STREET_Y;
  H.forEach((h, k) => {
    const ww = w + k * jet * 2;
    const xl = x - k * jet;
    const top = y - h;
    els.push(<rect key={`s${k}`} x={xl} y={top} width={ww} height={h} fill={plaster} {...OL} />);
    els.push(<rect key={`sh${k}`} x={xl} y={top} width={ww} height={h} fill="url(#houseShade)" />);
    // timber frame: posts, rails, braces
    const studs = Math.max(2, Math.round(ww / (k === 0 ? 120 : 52)));
    for (let i = 0; i <= studs; i++) {
      const sx = xl + (i * ww) / studs;
      els.push(<rect key={`p${k}${i}`} x={sx - 5} y={top} width={10} height={h} fill={BEAM} />);
    }
    els.push(<rect key={`t${k}`} x={xl - 2} y={top} width={ww + 4} height={12} fill={BEAM} />);
    if (k > 0) {
      els.push(<rect key={`m${k}`} x={xl} y={top + h * 0.5} width={ww} height={8} fill={BEAM} />);
      if (r(`br${k}`) < 0.6)
        els.push(<path key={`b${k}`} d={`M${xl + 6} ${y - 6} L${xl + ww / studs - 6} ${top + h * 0.5 + 8}`} stroke={BEAM} strokeWidth={9} />);
      // shadow under the jetty
      els.push(<rect key={`js${k}`} x={xl - jet} y={y} width={ww - 2 * jet + 2 * jet} height={14} fill="#2a1f19" opacity={0.28} />);
      // shuttered windows, some with a candle still burning inside
      [0.3, 0.7].forEach((fx, i) => {
        const wx = xl + ww * fx - 26;
        const wy = top + 34;
        const lit = r(`l${k}${i}`) < 0.18;
        const flick = lit ? 0.75 + 0.25 * Math.sin(f / 3 + i * 2 + k) * random(`fl${Math.floor(f / 4)}${k}${i}`) : 0;
        els.push(
          <g key={`w${k}${i}`}>
            <rect x={wx} y={wy} width={52} height={62} fill={lit ? '#5a3a1e' : '#231915'} {...OL} />
            {lit ? <rect x={wx + 3} y={wy + 3} width={46} height={56} fill="#ffb347" opacity={0.32 * flick} /> : null}
            <rect x={wx - 24} y={wy} width={22} height={62} fill="#6d5642" {...OL} />
            <rect x={wx + 54} y={wy} width={22} height={62} fill="#6d5642" {...OL} />
          </g>,
        );
      });
    } else {
      // shop front: dark opening, shutter let down as a counter (or being let down)
      const ox = xl + ww * 0.14;
      const ow = ww * 0.62;
      const oy = top + 46;
      const oh = 112;
      const open = shutterAt === undefined ? 1 : lerp(f, shutterAt, shutterAt + 40, 0, 1);
      const ang = (1 - open) * 90; // 90 = closed (upright), 0 = down as a counter
      els.push(<rect key="op" x={ox} y={oy} width={ow} height={oh} fill="#241a14" {...OL} />);
      // goods glimpsed inside
      for (let i = 0; i < 5; i++)
        els.push(<rect key={`g${i}`} x={ox + 14 + i * (ow / 5)} y={oy + 60 - r(`gh${i}`) * 30} width={ow / 7} height={40 + r(`gh${i}`) * 30} fill={['#6b4a33', '#7d6a4a', '#5a4a3a'][i % 3]} opacity={0.8} />);
      els.push(
        <g key="sh" transform={`translate(${ox} ${oy + oh}) scale(1 ${Math.max(0.12, Math.sin((ang * Math.PI) / 180))})`}>
          <rect x={0} y={ang > 45 ? -oh : 0} width={ow} height={ang > 45 ? oh : 22} fill="#8a6c4f" {...OL} />
        </g>,
      );
      if (ang < 45) els.push(<rect key="ct" x={ox - 6} y={oy + oh} width={ow + 12} height={14} fill="#8a6c4f" {...OL} />);
      els.push(<rect key="door" x={xl + ww * 0.8} y={top + 40} width={ww * 0.13} height={h - 40} fill="#4a3627" {...OL} />);
    }
    y = top;
  });
  // gable to the street
  const ww = w + (n - 1) * jet * 2;
  const xl = x - (n - 1) * jet;
  const rh = ww * (0.42 + r('rh') * 0.16);
  els.push(
    <g key="roof">
      <path d={`M${xl - 14} ${y} L${xl + ww / 2} ${y - rh} L${xl + ww + 14} ${y} Z`} fill={plaster} {...OL} />
      <path d={`M${xl - 14} ${y} L${xl + ww / 2} ${y - rh} L${xl + ww + 14} ${y} Z`} fill="url(#houseShade)" />
      <path d={`M${xl + ww * 0.3} ${y} L${xl + ww / 2} ${y - rh * 0.6} L${xl + ww * 0.7} ${y} M${xl + ww / 2} ${y} V${y - rh * 0.6}`} stroke={BEAM} strokeWidth={9} fill="none" />
      <path d={`M${xl - 22} ${y + 4} L${xl + ww / 2} ${y - rh - 8} L${xl + ww + 22} ${y + 4}`} stroke={roof} strokeWidth={18} fill="none" strokeLinejoin="miter" />
      <path d={`M${xl - 22} ${y + 4} L${xl + ww / 2} ${y - rh - 8} L${xl + ww + 22} ${y + 4}`} stroke={INK} strokeWidth={3} fill="none" />
    </g>,
  );
  // trade sign on an iron bracket
  if (r('sign') < 0.45) {
    const sx = x + w + 6;
    const sy = STREET_Y - H[0] - 10;
    const swing = Math.sin(f / 22 + seed) * 3;
    els.push(
      <g key="sign">
        <path d={`M${sx - 10} ${sy} h70`} stroke="#1d1714" strokeWidth={5} />
        <g transform={`translate(${sx + 50} ${sy}) rotate(${swing})`}>
          <path d="M-14 0 v10 M14 0 v10" stroke="#1d1714" strokeWidth={3} />
          <rect x={-28} y={10} width={56} height={46} rx={4} fill={['#7a3b2e', '#33506b', '#5b6b3a'][seed % 3]} {...OL} />
          <circle cx={0} cy={33} r={11} fill="#d9b25a" {...OL} strokeWidth={2} />
        </g>
      </g>,
    );
  }
  return (
    <g>
      {els}
    </g>
  );
};

// ---------- people: ~6.5 heads tall, simple faces ----------
type Dress = {tunic: string; hood: string; legs: string; skin: string; apron?: string; coif?: boolean};
const Person: React.FC<{x: number; y: number; s?: number; f: number; walk?: boolean; dress: Dress; face?: 1 | -1; basket?: boolean; armUp?: number}> = ({
  x, y, s = 1, f, walk = false, dress, face = 1, basket = false, armUp = 0,
}) => {
  const ph = f * 0.22;
  const sw = walk ? Math.sin(ph) * 20 : 0;
  const bob = walk ? -Math.abs(Math.sin(ph)) * 4 : Math.sin(f / 24) * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * face} ${s})`}>
      {/* long dawn shadow, thrown left */}
      <ellipse cx={-70 * face} cy={2} rx={95} ry={9} fill="#2a1f19" opacity={0.22} />
      <g transform={`translate(0 ${bob})`}>
        {[-1, 1].map((k) => (
          <g key={k} transform={`translate(${k * 9} -150) rotate(${k * sw})`}>
            <rect x={-9} y={0} width={18} height={146} rx={8} fill={dress.legs} {...OL} />
            <path d="M-11 136 h26 a8 8 0 0 1 8 8 v6 h-34 Z" fill="#3b2a20" {...OL} />
          </g>
        ))}
        {/* back arm */}
        <g transform={`translate(-4 -268) rotate(${walk ? sw : 6})`}>
          <rect x={-9} y={0} width={18} height={96} rx={9} fill={dress.tunic} {...OL} filter="brightness(0.85)" />
        </g>
        {/* tunic to the knee, belt */}
        <path d="M-34 -272 Q0 -284 34 -272 L44 -140 Q0 -128 -44 -140 Z" fill={dress.tunic} {...OL} />
        {dress.apron ? <path d="M-26 -206 L26 -206 L32 -142 Q0 -134 -32 -142 Z" fill={dress.apron} {...OL} /> : null}
        <rect x={-37} y={-212} width={74} height={8} fill="#4a3424" />
        {/* hood / coif and head */}
        <path d="M-40 -270 Q0 -300 40 -270 L30 -250 Q0 -262 -30 -250 Z" fill={dress.hood} {...OL} />
        <circle cx={4} cy={-312} r={24} fill={dress.skin} {...OL} />
        {dress.coif ? (
          <path d="M-22 -318 Q2 -350 28 -320 L30 -300 Q24 -296 22 -312 Q4 -330 -16 -310 L-20 -290 Q-28 -300 -22 -318 Z" fill="#efe9dc" {...OL} />
        ) : (
          <path d="M-24 -306 Q-22 -344 8 -342 Q34 -340 30 -310 L26 -318 Q8 -330 -18 -316 Z" fill={dress.hood} {...OL} />
        )}
        <circle cx={18} cy={-314} r={2.6} fill={INK} />
        <path d="M26 -310 l5 9 l-5 1" fill="none" stroke={INK} strokeWidth={2} />
        {/* front arm */}
        <g transform={`translate(6 -266) rotate(${walk ? -sw : -10 - armUp})`}>
          <rect x={-9} y={0} width={18} height={96} rx={9} fill={dress.tunic} {...OL} />
          <circle cx={0} cy={98} r={10} fill={dress.skin} {...OL} />
          {basket ? (
            <g transform="translate(0 104)">
              <path d="M-34 0 h68 l-8 38 h-52 Z" fill="#9b7a48" {...OL} />
              <path d="M-30 12 h60 M-28 24 h56" stroke="#6e5530" strokeWidth={3} />
              <circle cx={-14} cy={-4} r={9} fill="#7c8f3e" {...OL} strokeWidth={2} />
              <circle cx={6} cy={-6} r={10} fill="#8a9a48" {...OL} strokeWidth={2} />
            </g>
          ) : null}
        </g>
      </g>
    </g>
  );
};

// ---------- your stall, in the foreground ----------
const Herring: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-46 0 C-40 -13 0 -15 26 -6 L44 -16 L40 0 L44 15 L26 6 C0 15 -40 13 -46 0 Z" fill="url(#herring)" {...OL} strokeWidth={2} />
    <circle cx={-34} cy={-2} r={2.6} fill={INK} />
    <path d="M-26 -8 q3 8 0 16" stroke={INK} strokeWidth={1.5} fill="none" opacity={0.6} />
  </g>
);

const Stall: React.FC<{f: number}> = ({f}) => {
  // you lay out the morning's catch: a new herring lands every ~1.3 s
  const placed = Math.min(18, 10 + Math.floor(f / 40));
  const reach = (f % 40) / 40; // arm cycle for the fish in hand
  const armUp = Math.sin(reach * Math.PI) * 38;
  const fish: React.ReactNode[] = [];
  for (let i = 0; i < placed; i++) {
    const row = i % 3;
    const col = Math.floor(i / 3);
    const land = i >= 10 ? interpolate(f - (i - 10) * 40, [26, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
    fish.push(
      <g key={i} opacity={land}>
        <Herring x={640 + col * 96 + row * 14} y={905 + row * 30 - (1 - land) * 20} r={(random(`hr${i}`) - 0.5) * 8} />
      </g>,
    );
  }
  return (
    <g>
      {/* you, behind the board: a fishmonger's apron, sleeves rolled */}
      <Person x={1060} y={1080} s={1.22} f={f} armUp={armUp} face={-1}
        dress={{tunic: '#5d6b74', hood: '#7a5a3e', legs: '#4b4038', skin: '#e2b58f', apron: '#d8d2c2'}} />
      {/* the board, tilted towards us so the catch reads */}
      <path d="M560 870 L1340 870 L1380 1000 L520 1000 Z" fill="#9c8063" {...OL} />
      <path d="M560 870 L1340 870 L1380 1000 L520 1000 Z" fill="url(#wet)" />
      {[0.33, 0.66].map((t) => (
        <path key={t} d={`M${560 - 40 * t} ${870 + 130 * t} L${1340 + 40 * t} ${870 + 130 * t}`} stroke="#6e5640" strokeWidth={2} />
      ))}
      {[600, 1300].map((tx) => (
        <path key={tx} d={`M${tx - 40} 1080 L${tx} 1030 L${tx + 40} 1080`} stroke="#5a4532" strokeWidth={16} fill="none" />
      ))}
      {fish}
      <path d="M520 1000 L1380 1000 L1380 1030 L520 1030 Z" fill="#6e5640" {...OL} />
      {/* the gutting knife and a wicker basket of cod */}
      <g transform="translate(1180 940) rotate(-12)">
        <rect x={-50} y={-6} width={46} height={12} rx={4} fill="#5a3b26" {...OL} strokeWidth={2} />
        <path d="M-4 -7 L58 -3 L60 3 L-4 6 Z" fill="#c9cfd1" {...OL} strokeWidth={2} />
      </g>
      <g transform="translate(1250 905)">
        <path d="M-60 0 h120 l-12 60 h-96 Z" fill="#a1824f" {...OL} />
        {[14, 30, 46].map((yy) => <path key={yy} d={`M${-58 + yy * 0.2} ${yy} h${116 - yy * 0.4}`} stroke="#6e5530" strokeWidth={3} />)}
      </g>
      {/* a barrel of salt beside you */}
      <g transform="translate(420 1080)">
        <path d="M-70 0 Q-84 -100 -70 -200 L70 -200 Q84 -100 70 0 Z" fill="#7a5a3c" {...OL} />
        <ellipse cx={0} cy={-200} rx={70} ry={16} fill="#e8e3d8" {...OL} />
        {[-160, -40].map((yy) => <path key={yy} d={`M-78 ${yy} Q0 ${yy + 14} 78 ${yy}`} stroke="#3b2d24" strokeWidth={9} fill="none" />)}
      </g>
    </g>
  );
};

// ---------- atmosphere ----------
const Smoke: React.FC<{x: number; y: number; f: number; seed: number}> = ({x, y, f, seed}) => (
  <g filter="url(#soft)">
    {Array.from({length: 7}).map((_, i) => {
      const t = ((f + i * 22 + seed * 13) % 154) / 154;
      return (
        <circle key={i} cx={x + Math.sin(t * 5 + seed) * 18 + t * 60} cy={y - t * 220} r={14 + t * 40} fill="#d8d2c6" opacity={0.42 * (1 - t) * Math.min(1, t * 6)} />
      );
    })}
  </g>
);

const Birds: React.FC<{f: number}> = ({f}) => (
  <g stroke="#3a3430" strokeWidth={3} fill="none" strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const x = 1950 - ((f * (3.2 + i * 0.4) + i * 160) % 2300);
      const y = 210 + i * 34 + Math.sin(f / 9 + i) * 6;
      const flap = Math.sin(f / 3 + i * 2) * 8;
      return <path key={i} d={`M${x - 16} ${y - flap} Q${x - 8} ${y - 6} ${x} ${y} Q${x + 8} ${y - 6} ${x + 16} ${y - flap}`} />;
    })}
  </g>
);

const Rays: React.FC<{f: number}> = ({f}) => (
  <g style={{mixBlendMode: 'screen'}} opacity={0.4 + 0.08 * Math.sin(f / 40)} filter="url(#rayblur)">
    {[0, 1, 2, 3].map((i) => (
      <path key={i} d={`M1700 420 L${-300 + i * 330} ${1080} L${-120 + i * 330} 1080 Z`} fill="url(#ray)" />
    ))}
  </g>
);

// ---------- the scene ----------
const STREET: {x: number; w: number}[] = (() => {
  const out: {x: number; w: number}[] = [];
  let x = -260;
  let i = 0;
  while (x < 2500) {
    const w = 210 + random(`sw${i}`) * 110;
    out.push({x, w});
    x += w + 22;
    i++;
  }
  return out;
})();

export const StyleTest2D: React.FC = () => {
  const f = useCurrentFrame();
  const cam = lerp(f, 0, ST2D_FRAMES, 0, -220); // slow truck left to right
  const passer = interpolate(f, [0, ST2D_FRAMES], [-120, 1500]);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs>
          <linearGradient id="houseShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#4a3a52" stopOpacity="0.32" />
            <stop offset="0.6" stopColor="#4a3a52" stopOpacity="0.05" />
            <stop offset="1" stopColor="#ffd9a0" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="herring" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#34474f" />
            <stop offset="0.45" stopColor="#7d9196" />
            <stop offset="0.6" stopColor="#c9d0cc" />
            <stop offset="1" stopColor="#e4e6e0" />
          </linearGradient>
          <linearGradient id="wet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0.12" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ray" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff0c8" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff0c8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="mud" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8a7457" />
            <stop offset="1" stopColor="#5e4c3a" />
          </linearGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="6" /></filter>
          <filter id="rayblur"><feGaussianBlur stdDeviation="28" /></filter>
          <filter id="paint" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="4" seed="7" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.27  0 0 0 0 0.2  0 0 0 1.1 -0.35" />
          </filter>
          <filter id="tooth" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="3" />
            <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0 0.18  0 0 0 0.9 -0.35" />
          </filter>
        </defs>
        <Sky />
        <FarCity dx={cam * 0.25} />
        <Birds f={f} />
        {/* the houses across Cheapside */}
        <g transform={`translate(${cam * 0.6} 0)`}>
          {STREET.map((h, i) => (
            <House key={i} x={h.x} w={h.w} seed={i} f={f} shutterAt={i === 5 ? 70 : undefined} />
          ))}
          {[1, 4, 7, 9].map((i) => STREET[i] && <Smoke key={i} x={STREET[i].x + STREET[i].w / 2} y={420} f={f} seed={i} />)}
          {/* the apprentice who just let the shutter down */}
          {STREET[5] ? (
            <Person x={STREET[5].x + STREET[5].w * 0.5} y={862} s={0.72} f={f} armUp={lerp(f, 70, 110, 60, 0)} face={-1}
              dress={{tunic: '#7a6a4a', hood: '#5b4a3a', legs: '#4a4038', skin: '#e0b48e'}} />
          ) : null}
        </g>
        {/* the street */}
        <rect x={0} y={STREET_Y} width={1920} height={260} fill="url(#mud)" />
        <g transform={`translate(${cam * 0.8} 0)`} opacity={0.5}>
          {Array.from({length: 26}).map((_, i) => (
            <ellipse key={i} cx={-200 + i * 110 + random(`pd${i}`) * 60} cy={850 + random(`py${i}`) * 50} rx={20 + random(`pr${i}`) * 40} ry={4 + random(`pq${i}`) * 4} fill={i % 4 ? '#4c3d2f' : '#c9b48e'} opacity={i % 4 ? 0.5 : 0.35} />
          ))}
        </g>
        {/* morning traffic on Cheapside */}
        <g transform={`translate(${cam * 0.8} 0)`}>
          <Person x={passer} y={900} s={0.8} f={f} walk basket dress={{tunic: '#7d4a3a', hood: '#5a4636', legs: '#3f3630', skin: '#e3b892', coif: true}} />
          <Person x={1900 - passer * 0.7} y={930} s={0.84} f={f + 11} walk face={-1} dress={{tunic: '#4f5e45', hood: '#6b5434', legs: '#3c3a33', skin: '#d9a982'}} />
        </g>
        <Rays f={f} />
        {/* haze between the street and your stall: depth */}
        <rect x={0} y={0} width={1920} height={1080} fill={HAZE} opacity={0.08} />
        <g transform={`translate(${cam * 1.15} 0)`}>
          <Stall f={f} />
        </g>
        <rect width={1920} height={1080} filter="url(#paint)" style={{mixBlendMode: 'multiply'}} opacity={0.55} />
        <rect width={1920} height={1080} filter="url(#tooth)" style={{mixBlendMode: 'multiply'}} opacity={0.35} />
        {/* place tag: dates and sources sit on screen, not in the first spoken words */}
        <g opacity={lerp(f, 10, 30, 0, 1)}>
          <rect x={64} y={60} width={566} height={52} rx={6} fill="#1d1612" opacity={0.72} />
          <text x={86} y={95} fontFamily={PLEX} fontSize={24} fontWeight={600} letterSpacing={3} fill="#efe3c8">
            CHEAPSIDE, LONDON · AUTUMN 1348
          </text>
        </g>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(20,12,6,0.5) 100%)'}} />
      <Grain />
    </AbsoluteFill>
  );
};
