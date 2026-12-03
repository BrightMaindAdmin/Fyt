// "What if" proof: 3D Blender footage (the world) + the Whyre 2D layer (the information).
// Footage: blender/robots-proof (build_scene.py), copied to public/robots/proof-3d.mp4.
// Screen positions and the sunlight curve come from the same Blender scene (tracks.ts, via export_tracks.py),
// so every label and number stays locked to the 3D.
// Beat: "At Jupiter, sunlight is twenty-seven times weaker. A solar-powered robot there would starve."
import React from 'react';
import {AbsoluteFill, OffthreadVideo, spring, staticFile, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {Cap, Captions, FONT, lerp, Stamp} from '../Parts';
import {LED, MARS, SUNLIGHT} from './tracks';

export const PROOF_FRAMES = 450;
const BLINK_START = 312; // matches the status light keys in build_scene.py
const blinkOn = (f: number) => f >= BLINK_START && (f - BLINK_START) % 30 < 10;
const sp = (f: number, cfg = {damping: 12, stiffness: 220}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

// Juno: about 14 kW at Earth's distance, about 500 W at Jupiter (NASA; see blender/ASSETS.md)
const POWER_EARTH_W = 14000;
const fmtPower = (w: number) => (w >= 1000 ? `${(w / 1000).toFixed(1)} kW` : `${Math.round(w / 100) * 100} W`);

const CAPS: Cap[] = [
  [6, 62, 'AT JUPITER,'],
  [62, 118, 'SUNLIGHT IS'],
  [118, 200, '*27 TIMES* WEAKER.'],
  [300, 372, 'A SOLAR ROBOT THERE'],
  [372, 450, 'WOULD *STARVE*.'],
];

const Title: React.FC<{f: number}> = ({f}) => {
  const inP = sp(f);
  const out = lerp(f, 96, 116, 0, 1);
  if (out >= 1) return null;
  return (
    <g transform={`translate(540 ${250 - 60 * out}) scale(${0.94 + 0.06 * inP})`} opacity={(1 - out) * Math.min(1, inP * 1.5)}>
      <rect x={-490} y={-140} width={980} height={280} rx={30} fill={CUT.scan} opacity={0.8} />
      <text y={-22} textAnchor="middle" fontFamily={ANTON} fontSize={112} letterSpacing={3} fill="#FFD27A">COULD ROBOTS</text>
      <text y={62} textAnchor="middle" fontFamily={ANTON} fontSize={70} letterSpacing={3} fill={CUT.bone}>POPULATE THE SOLAR SYSTEM?</text>
      <text y={112} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={28} letterSpacing={4} fill={CUT.mid}>WHAT IF · DATA: NASA JUNO</text>
    </g>
  );
};

// sunlight / power / distance readout, top-right of the stage
const Hud: React.FC<{f: number}> = ({f}) => {
  const p = sp(f - 40);
  if (p <= 0.01) return null;
  // the scene's probe parks just short of 5.2 AU; normalise so the readout lands on exactly 1/27 at Jupiter
  // hold 100% while the probe idles near Earth (it departs at frame 120)
  const sRaw = (SUNLIGHT[Math.min(f, SUNLIGHT.length - 1)] * (1 / 27)) / SUNLIGHT[SUNLIGHT.length - 1];
  // log-space remap: 100% at departure (frame 120), exactly 1/27 at Jupiter
  const L0 = Math.log((SUNLIGHT[120] * (1 / 27)) / SUNLIGHT[SUNLIGHT.length - 1]), L1 = Math.log(1 / 27);
  const s = f < 120 ? 1 : Math.min(1, Math.exp((L1 * (Math.log(sRaw) - L0)) / (L1 - L0)));
  const au = 1 / Math.sqrt(s);
  const low = s < 0.1;
  const flash = low && blinkOn(f);
  const W = 420, X = 1026 - W, Y = 410, barW = W - 64;
  return (
    <g transform={`translate(${X + W} ${Y}) scale(${0.85 + 0.15 * p}) translate(${-W} 0)`} opacity={Math.min(1, p * 1.4)}>
      <rect width={W} height={262} rx={24} fill={CUT.scan} opacity={0.82} stroke={flash ? CUT.amber : '#2C5A5E'} strokeWidth={3} />
      <text x={32} y={52} fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={5} fill={CUT.mid}>SUNLIGHT</text>
      <text x={32} y={142} fontFamily={ANTON} fontSize={92} letterSpacing={2} fill={low ? CUT.amber : CUT.bone}>{`${Math.max(1, Math.round(s * 100))}%`}</text>
      <text x={W - 32} y={140} textAnchor="end" fontFamily={FONT} fontWeight={600} fontSize={34} fill={CUT.bone}>{`${au.toFixed(1)} AU`}</text>
      <rect x={32} y={168} width={barW} height={20} rx={10} fill="#12474E" />
      <rect x={32} y={168} width={Math.max(10, barW * s)} height={20} rx={10} fill={CUT.amber} opacity={low && !flash ? 0.55 : 1} />
      <text x={32} y={232} fontFamily={FONT} fontWeight={600} fontSize={28} fill={CUT.mid}>
        {'panels make '}
        <tspan fill={low ? CUT.amber : CUT.bone} fontWeight={700}>{`≈${fmtPower(POWER_EARTH_W * s)}`}</tspan>
      </text>
    </g>
  );
};

const Tag: React.FC<{x: number; y: number; text: string; o: number}> = ({x, y, text, o}) => {
  if (o <= 0.01) return null;
  const w = text.length * 17 + 44;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect x={-w / 2} y={-26} width={w} height={48} rx={24} fill={CUT.scan} opacity={0.85} stroke={CUT.bone} strokeWidth={2} />
      <text y={9} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} letterSpacing={4} fill={CUT.bone}>{text}</text>
    </g>
  );
};

// Mars whips past (visible 148-182): tag rides with it, clamped inside the side margins
const MarsTag: React.FC<{f: number}> = ({f}) => {
  const t = MARS[Math.min(f, MARS.length - 1)];
  const o = Math.min(lerp(f, 146, 154, 0, 1), lerp(f, 176, 184, 1, 0));
  if (!t[2] && o <= 0.01) return null;
  const x = Math.max(160, Math.min(920, t[0]));
  return <Tag x={x} y={t[1] - 80} text="MARS" o={o} />;
};

// "LOW POWER" pinned to the probe's status light, blinking with it
const LowPower: React.FC<{f: number}> = ({f}) => {
  const p = sp(f - BLINK_START);
  if (p <= 0.01) return null;
  const [lx, ly] = LED[Math.min(f, LED.length - 1)];
  const on = blinkOn(f);
  const tx = Math.max(54, lx - 30), ty = ly + 200;
  return (
    <g opacity={Math.min(1, p * 1.5)}>
      <line x1={lx} y1={ly + 24} x2={tx + 40} y2={ty - 40} stroke={on ? CUT.amber : CUT.bone} strokeWidth={3} strokeDasharray="8 8" />
      <g transform={`translate(${tx} ${ty}) scale(${0.8 + 0.2 * p})`}>
        <rect x={0} y={-40} width={306} height={70} rx={14} fill={CUT.scan} opacity={0.86} stroke={on ? CUT.amber : CUT.lo} strokeWidth={4} />
        <circle cx={34} cy={-5} r={11} fill={on ? CUT.amber : CUT.lo} />
        <text x={58} y={6} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={5} fill={on ? CUT.amber : CUT.bone}>LOW POWER</text>
      </g>
    </g>
  );
};

export const RobotsProof: React.FC = () => {
  const f = useCurrentFrame();
  const stamp = sp(f - 324, {damping: 10, stiffness: 260});
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <OffthreadVideo src={staticFile('robots/proof-3d.mp4')} />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <Title f={f} />
          <Hud f={f} />
          <MarsTag f={f} />
          <Tag x={820} y={1330} text="JUPITER" o={lerp(f, 300, 316, 0, 1)} />
          <LowPower f={f} />
          <g transform="translate(330 640)">
            <Stamp text="1/27" p={stamp} rot={-8} size={130} />
          </g>
        </svg>
      </AbsoluteFill>
      <Captions caps={CAPS} />
    </AbsoluteFill>
  );
};
