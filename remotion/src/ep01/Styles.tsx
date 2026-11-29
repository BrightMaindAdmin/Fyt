import React from 'react';
import {AbsoluteFill} from 'remotion';

// Shared geometry: the "coil inside the card" moment
const CW = 780, CH = CW * 0.63;
const coil = (() => {
  const p: [number, number][] = [];
  for (let k = 0; k < 4; k++) {
    const m = 50 + k * 26;
    p.push([-CW / 2 + m, -CH / 2 + m], [CW / 2 - m, -CH / 2 + m], [CW / 2 - m, CH / 2 - m], [-CW / 2 + m, CH / 2 - m]);
  }
  p.push([-CW / 2 + 154, -CH / 2 + 154], [-CW * 0.28, -CH * 0.05]);
  return 'M' + p.map((q) => q.join(' ')).join(' L');
})();
const chipX = -CW * 0.28, chipY = -CH * 0.05, chW = 112, chH = 88;
const ChipLines: React.FC<{stroke: string; sw: number; fill?: string}> = ({stroke, sw, fill = 'none'}) => (
  <g transform={`translate(${chipX} ${chipY})`}>
    <rect x={-chW / 2} y={-chH / 2} width={chW} height={chH} rx={16} fill={fill} stroke={stroke} strokeWidth={sw} />
    <path d={`M ${-chW * 0.18} ${-chH / 2} V ${chH / 2} M ${chW * 0.18} ${-chH / 2} V ${chH / 2} M ${-chW / 2} 0 H ${-chW * 0.18} M ${chW * 0.18} 0 H ${chW / 2}`}
      stroke={stroke} strokeWidth={sw * 0.8} />
  </g>
);

// ---------------------------------------------------------- A: Patent drawing
const A = {paper: '#E9EDE6', ink: '#1B1F1A', pencil: '#8E988C', signal: '#E0207A'};
export const Patent: React.FC = () => (
  <AbsoluteFill style={{background: A.paper}}>
    <svg width={1080} height={1920}>
      <defs>
        <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={14} stroke={A.ink} strokeWidth={2} />
        </pattern>
      </defs>
      <text x={90} y={250} fontFamily="Bitter" fontWeight={700} fontSize={54} fill={A.ink}>Fig. 4</text>
      <text x={90} y={310} fontFamily="Bitter" fontSize={34} fill={A.pencil}>Contactless card, cover removed</text>
      <line x1={90} y1={350} x2={990} y2={350} stroke={A.pencil} strokeWidth={2} />
      <g transform="translate(540 900) rotate(-6)">
        <path d={`M ${-CW / 2 + 24} ${CH / 2} h ${CW} v 24 h ${-CW} z`} fill="url(#hatch)" opacity={0.55} />
        <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} fill={A.paper} stroke={A.ink} strokeWidth={5} />
        <path d={coil} fill="none" stroke={A.signal} strokeWidth={7} strokeLinejoin="round" />
        <ChipLines stroke={A.ink} sw={5} fill={A.paper} />
        <rect x={chipX - chW / 2 + 10} y={chipY - chH / 2 + 10} width={chW - 20} height={chH - 20} fill="url(#hatch)" opacity={0.35} />
      </g>
      {[[312, 660, 220, 520, '12'], [700, 640, 840, 500, '14'], [330, 860, 230, 1150, '16']].map(([x, y, tx, ty, n]) => (
        <g key={n as string}>
          <path d={`M ${x} ${y} Q ${(x as number + (tx as number)) / 2 + 40} ${(y as number + (ty as number)) / 2} ${tx} ${ty}`} fill="none" stroke={A.ink} strokeWidth={3} />
          <text x={tx as number} y={(ty as number) + ((ty as number) > (y as number) ? 50 : -14)} textAnchor="middle" fontFamily="Bitter" fontWeight={700} fontSize={46} fill={A.ink}>{n}</text>
        </g>
      ))}
      <g fontFamily="Bitter" fontSize={36} fill={A.ink}>
        <text x={90} y={1300}><tspan fontWeight={700}>12</tspan>  antenna coil</text>
        <text x={90} y={1352}><tspan fontWeight={700}>14</tspan>  card body</text>
        <text x={90} y={1404}><tspan fontWeight={700}>16</tspan>  chip</text>
      </g>
      <text x={540} y={1640} textAnchor="middle" fontFamily="Bitter" fontWeight={800} fontSize={92} fill={A.ink}>a coil of wire</text>
      <rect x={300} y={1666} width={480} height={12} fill={A.signal} />
    </svg>
  </AbsoluteFill>
);

// ---------------------------------------------------------- B: X-ray scan
const B = {base: '#0B3A40', deep: '#072a2f', shell: '#D8C7A0', shellD: '#bfa978', bone: '#E8F3EE', signal: '#FFB020'};
export const XRay: React.FC = () => {
  const bx = -60, bw = 330; // scan band in card space
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #10505a 0%, ${B.base} 45%, ${B.deep} 100%)`}}>
      <svg width={1080} height={1920}>
        <defs>
          <clipPath id="band"><rect x={bx} y={-CH} width={bw} height={CH * 2} /></clipPath>
          <clipPath id="outside"><path d={`M ${-CW} ${-CH} H ${bx} V ${CH} H ${-CW} Z M ${bx + bw} ${-CH} H ${CW} V ${CH} H ${bx + bw} Z`} /></clipPath>
          <filter id="glowB"><feGaussianBlur stdDeviation={6} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <g transform="translate(540 900) rotate(-6)">
          <g clipPath="url(#outside)">
            <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} fill={B.shell} />
            <rect x={-CW / 2} y={CH * 0.1} width={CW} height={CH * 0.4} fill={B.shellD} opacity={0.5} />
            <ChipLines stroke={B.shellD} sw={5} fill="#E9C46A" />
          </g>
          <g clipPath="url(#band)">
            <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} fill={B.deep} stroke={B.bone} strokeWidth={3} />
            <path d={coil} fill="none" stroke={B.signal} strokeWidth={7} strokeLinejoin="round" filter="url(#glowB)" />
            <ChipLines stroke={B.bone} sw={4} />
          </g>
          <rect x={bx - 3} y={-CH / 2 - 60} width={6} height={CH + 120} fill={B.bone} />
          <rect x={bx + bw - 3} y={-CH / 2 - 60} width={6} height={CH + 120} fill={B.bone} />
          <rect x={bx} y={-CH / 2 - 60} width={bw} height={CH + 120} fill={B.bone} opacity={0.06} />
        </g>
        <g fontFamily="Fira Sans" fontSize={40} fill={B.bone}>
          <line x1={640} y1={650} x2={760} y2={470} stroke={B.signal} strokeWidth={4} />
          <text x={770} y={460} fontWeight={600}>antenna coil</text>
          <text x={770} y={508} fontSize={32} opacity={0.7}>4 turns of copper</text>
        </g>
        <text x={540} y={1660} textAnchor="middle" fontFamily="Anton" fontSize={150} fill={B.bone} letterSpacing={2}>A COIL OF WIRE</text>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------- C: Riso print
const R = {paper: '#F2F1EC', blue: '#2753D3', pink: '#FF4FA3'};
export const Riso: React.FC = () => (
  <AbsoluteFill style={{background: R.paper}}>
    <svg width={1080} height={1920}>
      <defs>
        <pattern id="half" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <circle cx={8} cy={8} r={4.5} fill={R.blue} />
        </pattern>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={3} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
      </defs>
      <g transform="translate(540 900) rotate(-6)" style={{mixBlendMode: 'multiply'}}>
        <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} fill={R.blue} opacity={0.88} />
        <rect x={-CW / 2 + 20} y={-CH / 2 + 20} width={CW} height={CH} rx={34} fill="url(#half)" opacity={0.5} />
        <ChipLines stroke={R.paper} sw={6} fill={R.blue} />
      </g>
      <g transform="translate(548 893) rotate(-6)" style={{mixBlendMode: 'multiply'}}>
        <path d={coil} fill="none" stroke={R.pink} strokeWidth={12} strokeLinejoin="round" />
        <rect x={chipX - chW / 2} y={chipY - chH / 2} width={chW} height={chH} rx={16} fill={R.pink} opacity={0.9} />
      </g>
      <rect width={1080} height={1920} filter="url(#grain)" fill="#000" />
      <g fontFamily="Archivo Black" fontSize={44}>
        <text x={110} y={520} fill={R.blue}>the coil</text>
        <path d="M 230 540 C 260 600, 300 610, 330 650" stroke={R.pink} strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
      <g fontFamily="Archivo Black" fontSize={112} textAnchor="middle">
        <text x={548} y={1652} fill={R.pink}>A coil of wire</text>
        <text x={540} y={1644} fill={R.blue} style={{mixBlendMode: 'multiply'}}>A coil of wire</text>
      </g>
    </svg>
  </AbsoluteFill>
);
