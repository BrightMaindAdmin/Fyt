// Block 1: "She loves her garden, Sunday markets, and a good laugh.
//           He grows tomatoes, never misses the market, and laughs at his own jokes."
// The split screen carries on from the opening. Each panel pushes to a new scene on the spoken keyword;
// keyword chips pile up beside the divider (fixed slots, so nothing jumps) inside the Reels text-safe band.
import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EVE, MONT} from './theme';
import {Ruth} from './Ruth';
import {Walter} from './Walter';
import {Caption, Opening, OPENING_FRAMES, Tomato, ease, lerp, Breath} from './Opening';
import {VO_LINES} from './vo';

const W = 1080;
const PH = 952;   // panel height
const DIV = 16;
const BOT = PH + DIV;
const TRANS = 12; // push transition, frames

const w1 = VO_LINES[1].words; // She loves her garden, Sunday markets, and a good laugh.
const w2 = VO_LINES[2].words; // He grows tomatoes, never misses the market, and laughs at his own jokes.
export const LIVES_START = OPENING_FRAMES;
export const LIVES_FRAMES = Math.round(VO_LINES[3].t0) - 2 - LIVES_START;

// scene switch frames (global)
export const R_GARDEN = Math.round(w1[3]) - 6;   // "garden"
export const R_MARKET = Math.round(w1[4]) - 5;   // "Sunday"
const R_LAUGH = Math.round(w1[8]);        // "good"
export const W_TOMATO = Math.round(w2[1]) - 8;   // "grows"
export const W_MARKET = Math.round(w2[3]) - 6;   // "never"
const W_LAUGH = Math.round(w2[8]);        // "laughs"

// ---------- hand props (drawn in the hand's upright frame; the grip sits around x -8..18, y -4..20) ----------

const WateringCan: React.FC<{f: number}> = ({f}) => (
  <g transform="rotate(16 6 8)">
    <path d="M -16 30 Q -12 2 6 2 Q 26 2 34 30" fill="none" stroke="#7F9290" strokeWidth={7} strokeLinecap="round" />
    <path d="M 40 48 L 98 14 L 104 22 L 50 62 Z" fill="#8FA3A0" />
    <ellipse cx={102} cy={17} rx={8} ry={12} fill="#7F9290" transform="rotate(-30 102 17)" />
    <path d="M -26 26 L 46 26 L 50 84 Q 50 90 44 90 L -30 90 Q -36 90 -36 84 Z" fill="#A9BAB7" />
    <path d="M 22 26 L 46 26 L 50 84 Q 50 90 44 90 L 26 90 Z" fill="#000" opacity={0.12} />
    <rect x={-36} y={50} width={86} height={7} fill="#7F9290" />
    <path d="M -20 34 L -20 82" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
    {/* water drops falling from the rose */}
    {Array.from({length: 7}).map((_, i) => {
      const p = ((f * 1.6 + i * 17) % 120) / 120;
      return <ellipse key={i} cx={110 + (i % 3) * 6 + p * 18} cy={28 + p * 150} rx={3} ry={6} fill="#7DB7D6" opacity={1 - p * 0.6} />;
    })}
  </g>
);

const Bouquet: React.FC = () => (
  <g>
    {[[-14, -40, -12], [0, -48, -4], [14, -42, 8], [26, -30, 18], [-24, -26, -20]].map(([x, y, a], i) => (
      <path key={i} d={`M 6 20 Q ${6 + x * 0.4} ${y * 0.4} ${6 + x} ${y}`} stroke="#5E7D45" strokeWidth={3} fill="none" />
    ))}
    {[[-18, -44, '#7E9B55'], [30, -36, '#6E8B4A'], [-28, -20, '#6E8B4A']].map(([x, y, c], i) => (
      <ellipse key={i} cx={6 + (x as number)} cy={y as number} rx={12} ry={6} fill={c as string} transform={`rotate(${i * 50 - 40} ${6 + (x as number)} ${y})`} />
    ))}
    {[[-14, -46, '#E88AA0'], [2, -56, '#F2C14E'], [18, -48, '#E86F6F'], [28, -34, '#FFFFFF'], [-24, -30, '#F2C14E'], [8, -36, '#E88AA0']].map(([x, y, c], i) => (
      <g key={i}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx={6 + (x as number) + Math.cos((a * Math.PI) / 180) * 6} cy={(y as number) + Math.sin((a * Math.PI) / 180) * 6} r={5.5} fill={c as string} />
        ))}
        <circle cx={6 + (x as number)} cy={y as number} r={3.5} fill={c === '#F2C14E' ? '#B5763A' : '#F6D365'} />
      </g>
    ))}
    {/* kraft paper wrap */}
    <path d="M -22 -14 L 34 -14 L 12 66 L 0 66 Z" fill="#D9B98C" />
    <path d="M 14 -14 L 34 -14 L 12 66 Z" fill="#C4A274" />
    <path d="M -10 22 Q 6 28 24 22" stroke="#B5633D" strokeWidth={3} fill="none" />
  </g>
);

const HeldTomato: React.FC = () => (
  <g>
    <circle cx={6} cy={-6} r={24} fill="#D9443A" />
    <path d="M 6 -30 Q 26 -26 28 -6 Q 26 14 6 18" fill="#B8352D" opacity={0.6} />
    <circle cx={-4} cy={-16} r={7} fill="#FFFFFF" opacity={0.5} />
    {[0, 72, 144, 216, 288].map((a) => (
      <path key={a} d="M 6 -30 l 4 -1 l 6 -8 l -6 2 z" fill="#4E6B35" transform={`rotate(${a} 6 -30)`} />
    ))}
    <rect x={4} y={-40} width={4} height={10} rx={2} fill="#4E6B35" />
  </g>
);

const PaperBag: React.FC = () => (
  <g>
    {/* leek and carrot tops peeking out */}
    <path d="M -6 0 L -14 -54 L -4 -54 L 2 0 Z" fill="#A7C47A" />
    <path d="M -14 -54 L -20 -78 M -10 -54 L -8 -82 M -6 -54 L 2 -76" stroke="#5E7D45" strokeWidth={5} strokeLinecap="round" />
    <path d="M 16 0 Q 20 -30 34 -46 M 18 0 Q 26 -24 42 -30" stroke="#6E8B4A" strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d="M -24 0 L 38 0 L 42 86 L -28 86 Z" fill="#C9A06C" />
    <path d="M 14 0 L 38 0 L 42 86 L 20 86 Z" fill="#B48A57" />
    <path d="M -24 0 L 38 0 L 36 10 L -22 10 Z" fill="#B48A57" />
  </g>
);

// ---------- scenery ----------

const Sky: React.FC<{uid: string; h?: number}> = ({uid, h = PH}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#DCEBEC" />
        <stop offset="1" stopColor="#F8F4E4" />
      </linearGradient>
    </defs>
    <rect width={W} height={h} fill={`url(#${uid}-sky)`} />
  </g>
);

const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFFFFF" opacity={0.9}>
    <ellipse cx={0} cy={0} rx={70} ry={26} />
    <ellipse cx={-30} cy={-14} rx={34} ry={26} />
    <ellipse cx={20} cy={-22} rx={40} ry={32} />
  </g>
);

const Trees: React.FC<{y: number}> = ({y}) => (
  <g>
    {[[-20, 80, '#A9BC86'], [110, 70, '#93A872'], [230, 90, '#A9BC86'], [380, 76, '#9DB07A'], [520, 88, '#93A872'], [660, 70, '#A9BC86'], [800, 92, '#9DB07A'], [950, 80, '#93A872'], [1090, 84, '#A9BC86']].map(([x, r, c], i) => (
      <circle key={i} cx={x as number} cy={y} r={r as number} fill={c as string} />
    ))}
  </g>
);

const Picket: React.FC<{y: number; h: number}> = ({y, h}) => (
  <g>
    <rect x={0} y={y + h * 0.3} width={W} height={14} fill="#E9E4D8" />
    <rect x={0} y={y + h * 0.72} width={W} height={14} fill="#E9E4D8" />
    {Array.from({length: 26}).map((_, i) => (
      <path key={i} d={`M ${i * 44} ${y + 14} L ${i * 44 + 13} ${y} L ${i * 44 + 26} ${y + 14} L ${i * 44 + 26} ${y + h} L ${i * 44} ${y + h} Z`} fill="#FBF8F1" />
    ))}
    {Array.from({length: 26}).map((_, i) => <rect key={i} x={i * 44 + 20} y={y + 10} width={6} height={h - 10} fill="#000" opacity={0.06} />)}
  </g>
);

const Flower: React.FC<{x: number; y: number; h: number; c: string; kind: 'tulip' | 'daisy'; sway: number}> = ({x, y, h, c, kind, sway}) => (
  <g>
    <path d={`M ${x} ${y} Q ${x + sway * 0.5} ${y - h * 0.5} ${x + sway} ${y - h}`} stroke="#5E7D45" strokeWidth={4} fill="none" />
    <ellipse cx={x + sway * 0.3 - 10} cy={y - h * 0.35} rx={14} ry={5} fill="#6E8B4A" transform={`rotate(-30 ${x + sway * 0.3 - 10} ${y - h * 0.35})`} />
    {kind === 'tulip' ? (
      <path d={`M ${x + sway - 14} ${y - h - 22} L ${x + sway - 7} ${y - h - 8} L ${x + sway} ${y - h - 26} L ${x + sway + 7} ${y - h - 8} L ${x + sway + 14} ${y - h - 22} Q ${x + sway + 16} ${y - h + 4} ${x + sway} ${y - h + 4} Q ${x + sway - 16} ${y - h + 4} ${x + sway - 14} ${y - h - 22} Z`} fill={c} />
    ) : (
      <g>
        {Array.from({length: 8}).map((_, i) => (
          <ellipse key={i} cx={x + sway + Math.cos((i * Math.PI) / 4) * 11} cy={y - h - 8 + Math.sin((i * Math.PI) / 4) * 11} rx={8} ry={4.5} fill={c} transform={`rotate(${i * 45} ${x + sway + Math.cos((i * Math.PI) / 4) * 11} ${y - h - 8 + Math.sin((i * Math.PI) / 4) * 11})`} />
        ))}
        <circle cx={x + sway} cy={y - h - 8} r={7} fill="#F2C14E" />
      </g>
    )}
  </g>
);

const FlowerBed: React.FC<{y: number; f: number; seed: number}> = ({y, f, seed}) => {
  const cols = ['#E86F6F', '#F2C14E', '#FFFFFF', '#E88AA0', '#D9534F'];
  return (
    <g>
      <rect x={0} y={y} width={W} height={PH - y + 40} fill="#7B9A58" />
      {Array.from({length: 22}).map((_, i) => {
        const x = 20 + i * 49 + ((i * 37 + seed) % 23);
        const h = 60 + ((i * 53 + seed) % 50);
        const kind = (i + seed) % 3 === 0 ? 'daisy' : 'tulip';
        return <Flower key={i} x={x} y={y + 40 + ((i * 29) % 30)} h={h} c={cols[(i + seed) % cols.length]} kind={kind} sway={Math.sin(f / 18 + i) * 4} />;
      })}
      {Array.from({length: 16}).map((_, i) => <ellipse key={i} cx={i * 72 + 20} cy={y + 30} rx={50} ry={22} fill="#6E8B4A" />)}
    </g>
  );
};

const Butterfly: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => {
  const px = x + Math.sin(f / 30) * 120, py = y + Math.sin(f / 13) * 30;
  const flap = 0.35 + Math.abs(Math.sin(f / 2.2)) * 0.65;
  return (
    <g transform={`translate(${px} ${py}) rotate(${Math.cos(f / 30) * 15})`}>
      <g transform={`scale(${flap} 1)`}>
        <path d="M 0 0 Q -24 -26 -30 -4 Q -26 10 0 2 Z M 0 0 Q 24 -26 30 -4 Q 26 10 0 2 Z" fill="#F2C14E" />
        <path d="M 0 2 Q -18 22 -8 26 Q 0 20 0 4 Z M 0 2 Q 18 22 8 26 Q 0 20 0 4 Z" fill="#E8963F" />
      </g>
      <rect x={-2} y={-10} width={4} height={28} rx={2} fill={EVE.ink} />
    </g>
  );
};

const Awning: React.FC<{x0: number; x1: number; y: number; a: string; b: string}> = ({x0, x1, y, a, b}) => {
  const n = Math.round((x1 - x0) / 56);
  const sw = (x1 - x0) / n;
  return (
    <g>
      <rect x={x0 + 14} y={y} width={12} height={PH} fill="#8C6B4A" />
      <rect x={x1 - 26} y={y} width={12} height={PH} fill="#8C6B4A" />
      {Array.from({length: n}).map((_, i) => (
        <path key={i} d={`M ${x0 + i * sw} ${y - 30} L ${x0 + (i + 1) * sw} ${y - 30} L ${x0 + (i + 1) * sw} ${y + 70} Q ${x0 + (i + 0.5) * sw} ${y + 96} ${x0 + i * sw} ${y + 70} Z`} fill={i % 2 ? b : a} />
      ))}
      <rect x={x0} y={y - 44} width={x1 - x0} height={16} rx={4} fill={a} />
      <rect x={x0} y={y + 60} width={x1 - x0} height={10} fill="#000" opacity={0.08} />
    </g>
  );
};

const Bunting: React.FC<{y: number; f: number}> = ({y, f}) => {
  const cols = ['#D9534F', '#F2C14E', EVE.olive, '#6D88A8', '#E88AA0'];
  return (
    <g>
      <path d={`M -10 ${y} Q 540 ${y + 60} 1090 ${y}`} stroke="#8C6B4A" strokeWidth={2.5} fill="none" />
      {Array.from({length: 18}).map((_, i) => {
        const x = 20 + i * 60;
        const t = x / W;
        const yy = y + 4 * 60 * t * (1 - t) * 1;
        const sw = Math.sin(f / 12 + i) * 3;
        return <path key={i} d={`M ${x - 16} ${yy} L ${x + 16} ${yy} L ${x + sw} ${yy + 34} Z`} fill={cols[i % cols.length]} />;
      })}
    </g>
  );
};

const Bucket: React.FC<{x: number; y: number; c: string; f: number; kind: 'tulip' | 'daisy'}> = ({x, y, c, f, kind}) => (
  <g>
    {Array.from({length: 6}).map((_, i) => (
      <Flower key={i} x={x - 22 + i * 9} y={y + 10} h={70 + (i % 3) * 18} c={c} kind={kind} sway={(i - 2.5) * 6 + Math.sin(f / 20 + i) * 2} />
    ))}
    <path d={`M ${x - 38} ${y} L ${x + 38} ${y} L ${x + 30} ${y + 70} L ${x - 30} ${y + 70} Z`} fill="#A9BAB7" />
    <path d={`M ${x + 10} ${y} L ${x + 38} ${y} L ${x + 30} ${y + 70} L ${x + 8} ${y + 70} Z`} fill="#000" opacity={0.1} />
    <rect x={x - 40} y={y - 4} width={80} height={10} rx={4} fill="#8FA3A0" />
  </g>
);

const Crate: React.FC<{x: number; y: number; fill: 'tomato' | 'corn' | 'apple' | 'greens'}> = ({x, y, fill}) => (
  <g>
    {fill === 'tomato' && [[-40, 0], [-14, -6], [12, 0], [38, -4], [-26, -26], [2, -28], [28, -24]].map(([dx, dy], i) => (
      <g key={i}><circle cx={x + dx} cy={y + dy} r={16} fill="#D9443A" /><circle cx={x + dx - 5} cy={y + dy - 6} r={4} fill="#FFFFFF" opacity={0.45} /><path d={`M ${x + dx - 5} ${y + dy - 15} l 5 3 l 5 -3`} stroke="#4E6B35" strokeWidth={2.5} fill="none" /></g>
    ))}
    {fill === 'apple' && [[-40, 0], [-14, -4], [12, 0], [38, -2], [-26, -24], [2, -26], [28, -22]].map(([dx, dy], i) => (
      <g key={i}><circle cx={x + dx} cy={y + dy} r={15} fill={i % 2 ? '#8DB255' : '#C8463D'} /><rect x={x + dx - 1} y={y + dy - 20} width={3} height={8} fill="#6B4A2E" /></g>
    ))}
    {fill === 'corn' && [-36, -12, 12, 36].map((dx, i) => (
      <g key={i} transform={`rotate(${-70 + i * 6} ${x + dx} ${y - 4})`}>
        <ellipse cx={x + dx} cy={y - 4} rx={36} ry={11} fill="#F2C14E" />
        <path d={`M ${x + dx + 20} ${y - 14} Q ${x + dx + 50} ${y - 4} ${x + dx + 20} ${y + 6}`} fill="#8DB255" />
      </g>
    ))}
    {fill === 'greens' && [-40, -16, 8, 32].map((dx, i) => (
      <path key={i} d={`M ${x + dx} ${y + 6} Q ${x + dx - 20} ${y - 40} ${x + dx + 6} ${y - 50} Q ${x + dx + 30} ${y - 30} ${x + dx + 14} ${y + 6} Z`} fill={i % 2 ? '#6E8B4A' : '#7FA05C'} />
    ))}
    <rect x={x - 62} y={y + 2} width={124} height={52} rx={4} fill="#B08A5E" />
    <rect x={x - 62} y={y + 18} width={124} height={6} fill="#8C6B4A" />
    <rect x={x - 62} y={y + 36} width={124} height={6} fill="#8C6B4A" />
  </g>
);

const Ground: React.FC<{y: number; c?: string}> = ({y, c = '#E6DCC8'}) => (
  <g>
    <rect x={0} y={y} width={W} height={PH - y + 40} fill={c} />
    {Array.from({length: 14}).map((_, i) => <line key={i} x1={i * 90 - 20} y1={y + 20} x2={i * 90 + 30} y2={y + 20} stroke="#D6CAB2" strokeWidth={3} strokeLinecap="round" />)}
  </g>
);

// ---------- scenes (panel-local coordinates; g = global frame) ----------

const RuthGarden: React.FC<{g: number}> = ({g}) => {
  const blink = g % 70 >= 66 ? 1 : 0;
  return (
    <svg width={W} height={PH} viewBox={`0 0 ${W} ${PH}`}>
      <Sky uid="rg" />
      <Cloud x={220} y={120} s={0.9} /><Cloud x={760 + g * 0.2} y={80} s={0.7} />
      <Trees y={520} />
      <Picket y={500} h={170} />
      {/* rose arch */}
      <g>
        <rect x={790} y={300} width={18} height={500} fill="#E9E4D8" />
        <rect x={1000} y={300} width={18} height={500} fill="#E9E4D8" />
        <path d="M 799 310 Q 904 170 1009 310" fill="none" stroke="#E9E4D8" strokeWidth={18} />
        {Array.from({length: 18}).map((_, i) => {
          const t = i / 17;
          const x = 799 + 210 * t, y = 310 - Math.sin(Math.PI * t) * 130 + (i % 2) * 14;
          return (
            <g key={i}>
              <ellipse cx={x + 12} cy={y + 8} rx={16} ry={9} fill="#6E8B4A" />
              {i % 3 !== 1 && <circle cx={x} cy={y} r={11} fill={i % 2 ? '#E86F6F' : '#E88AA0'} />}
            </g>
          );
        })}
        {[360, 420, 480, 540, 600].map((y, i) => (
          <g key={y}>
            <ellipse cx={812 + (i % 2) * 6} cy={y} rx={14} ry={8} fill="#6E8B4A" />
            <circle cx={800} cy={y - 8} r={9} fill="#E86F6F" />
            <ellipse cx={996 - (i % 2) * 6} cy={y + 20} rx={14} ry={8} fill="#6E8B4A" />
            <circle cx={1008} cy={y + 12} r={9} fill="#E88AA0" />
          </g>
        ))}
      </g>
      <g transform={`translate(380 1090)`}>
        <Ruth uid="lv-rg" t={g / 8} pose={{
          head: 4 + Math.sin(g / 30) * 1.5, lean: Breath(g, 1), expr: 'smile', look: 0.9, blink,
          lShoulder: 6, lElbow: -14, lHand: 'relaxed',
          rShoulder: 52, rElbow: -46, rHand: 'mug',
        }} prop={<WateringCan f={g} />} />
      </g>
      <FlowerBed y={770} f={g} seed={3} />
      <Butterfly f={g} x={640} y={330} />
    </svg>
  );
};

const RuthMarket: React.FC<{g: number}> = ({g}) => {
  const laughing = g >= R_LAUGH && g < R_LAUGH + 50;
  const expr = laughing ? 'laugh' : g >= R_LAUGH + 50 ? 'grin' : 'smile';
  const head = laughing ? lerp(g, R_LAUGH, R_LAUGH + 8, 2, -7) : g >= R_LAUGH + 50 ? lerp(g, R_LAUGH + 50, R_LAUGH + 62, -7, 2) : 2;
  const bob = laughing ? Math.sin((g - R_LAUGH) / 2.4) * 1.2 : 0;
  const blink = !laughing && g % 80 >= 76 ? 1 : 0;
  return (
    <svg width={W} height={PH} viewBox={`0 0 ${W} ${PH}`}>
      <Sky uid="rm" />
      <Cloud x={160} y={110} s={0.8} />
      {/* other stalls in the distance */}
      {[[60, '#E88AA0'], [230, '#6D88A8'], [400, '#F2C14E']].map(([x, c], i) => (
        <g key={i}>
          <path d={`M ${x} 420 L ${(x as number) + 150} 420 L ${(x as number) + 140} 470 L ${(x as number) + 10} 470 Z`} fill={c as string} opacity={0.75} />
          <rect x={(x as number) + 12} y={470} width={126} height={90} fill="#EDE3CF" />
        </g>
      ))}
      <Bunting y={60} f={g} />
      <Ground y={780} />
      <Awning x0={500} x1={1080} y={200} a={EVE.olive} b="#FFFDF5" />
      {/* flower stall */}
      <rect x={500} y={560} width={580} height={30} fill="#A87C55" />
      <rect x={510} y={590} width={560} height={240} fill="#8C9A6A" />
      <Bucket x={590} y={490} c="#E86F6F" f={g} kind="tulip" />
      <Bucket x={700} y={490} c="#F2C14E" f={g} kind="daisy" />
      <Bucket x={810} y={490} c="#E88AA0" f={g} kind="tulip" />
      <Bucket x={920} y={490} c="#FFFFFF" f={g} kind="daisy" />
      <Bucket x={1030} y={490} c="#B07CC6" f={g} kind="tulip" />
      <g transform="translate(790 660)">
        <rect x={-120} y={0} width={240} height={86} rx={8} fill="#2F3A2A" />
        <rect x={-112} y={8} width={224} height={70} rx={4} fill="none" stroke="#C9B27C" strokeWidth={3} />
        <text x={0} y={56} textAnchor="middle" fontFamily={MONT} fontWeight={700} fontSize={36} fill="#F4EFE4">Fresh flowers</text>
      </g>
      <g transform={`translate(330 1090) rotate(${bob} 0 -450)`}>
        <Ruth uid="lv-rm" t={g / 8} pose={{
          head, lean: Breath(g, 2), expr, look: laughing ? 0 : 0.5, blink,
          lShoulder: 6, lElbow: -12, lHand: 'relaxed',
          rShoulder: 18, rElbow: -128, rHand: 'mug',
        }} prop={<Bouquet />} />
      </g>
    </svg>
  );
};

const WalterTomatoes: React.FC<{g: number}> = ({g}) => {
  const lift = lerp(g, W_TOMATO + 6, W_TOMATO + 20, 0, 1);
  const blink = g % 74 >= 70 ? 1 : 0;
  return (
    <svg width={W} height={PH} viewBox={`0 0 ${W} ${PH}`}>
      <Sky uid="wt" />
      <circle cx={900} cy={150} r={60} fill="#FFF0B8" />
      <Cloud x={300} y={300} s={0.8} />
      {/* board fence */}
      <rect x={0} y={420} width={W} height={260} fill="#B08A5E" />
      {Array.from({length: 13}).map((_, i) => <rect key={i} x={i * 86} y={420} width={4} height={260} fill="#8C6B4A" />)}
      <rect x={0} y={420} width={W} height={10} fill="#8C6B4A" />
      <g transform="translate(110 790) scale(2.3)"><Tomato /></g>
      <g transform="translate(300 800) scale(2.1)"><g transform="scale(-1 1)"><Tomato /></g></g>
      <g transform="translate(1010 790) scale(2.2)"><Tomato /></g>
      <g transform={`translate(680 1122)`}>
        <Walter uid="lv-wt" t={g / 8} pose={{
          head: 4 * lift, lean: Breath(g, 0.5), expr: lift > 0.5 ? 'grin' : 'smile', look: 0.9 * lift, blink,
          lShoulder: 6, lElbow: -10, lHand: 'relaxed',
          rShoulder: 10 + 26 * lift, rElbow: -20 - 115 * lift, rHand: 'mug',
        }} prop={<HeldTomato />} />
      </g>
      {/* raised bed */}
      <rect x={0} y={760} width={W} height={30} fill="#6B4A2E" />
      <rect x={0} y={780} width={W} height={200} fill="#A0744D" />
      {[830, 880].map((y) => <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#8C6440" strokeWidth={4} />)}
      {[0, 360, 720, 1076].map((x) => <rect key={x} x={x} y={770} width={16} height={200} fill="#7E5838" />)}
    </svg>
  );
};

const WalterMarket: React.FC<{g: number}> = ({g}) => {
  const laughing = g >= W_LAUGH - 2;
  const k = lerp(g, W_LAUGH - 2, W_LAUGH + 8, 0, 1);
  const head = laughing ? -7 * k + Math.sin((g - W_LAUGH) / 2.6) * 1.5 * k : 3 + Math.sin(g / 10) * 1.5;
  const blink = !laughing && g % 64 >= 60 ? 1 : 0;
  // telling the joke: open hand gesturing; then the hand goes to his belly as he laughs
  const gest = Math.sin(g / 7) * 6;
  return (
    <svg width={W} height={PH} viewBox={`0 0 ${W} ${PH}`}>
      <Sky uid="wm" />
      <Cloud x={820} y={320} s={0.7} />
      {[[620, '#E88AA0'], [800, EVE.olive]].map(([x, c], i) => (
        <g key={i}>
          <path d={`M ${x} 470 L ${(x as number) + 150} 470 L ${(x as number) + 140} 516 L ${(x as number) + 10} 516 Z`} fill={c as string} opacity={0.75} />
          <rect x={(x as number) + 12} y={516} width={126} height={80} fill="#EDE3CF" />
        </g>
      ))}
      <Bunting y={250} f={g + 20} />
      <Ground y={800} />
      <Awning x0={0} x1={560} y={330} a="#D9534F" b="#FFFDF5" />
      {/* produce stall */}
      <rect x={0} y={650} width={560} height={30} fill="#A87C55" />
      <rect x={10} y={680} width={540} height={200} fill="#B5633D" />
      <Crate x={90} y={600} fill="tomato" />
      <Crate x={230} y={600} fill="corn" />
      <Crate x={370} y={600} fill="apple" />
      <Crate x={490} y={600} fill="greens" />
      <g transform="translate(280 730)">
        <rect x={-110} y={0} width={220} height={80} rx={8} fill="#2F3A2A" />
        <text x={0} y={52} textAnchor="middle" fontFamily={MONT} fontWeight={700} fontSize={34} fill="#F4EFE4">Farm fresh</text>
      </g>
      <g transform={`translate(720 1122)`}>
        <Walter uid="lv-wm" t={g / 8} pose={{
          head, lean: Breath(g, 1) - (laughing ? 2 * k : 0), expr: laughing ? 'laugh' : 'grin', look: laughing ? 0 : -0.6, blink,
          lShoulder: 8, lElbow: -24, lHand: 'mug',
          rShoulder: laughing ? 50 - 38 * k : 50 + gest, rElbow: laughing ? -70 - 45 * k : -70 - gest, rHand: laughing ? 'relaxed' : 'open',
        }} prop={<PaperBag />} />
      </g>
    </svg>
  );
};

// ---------- composition ----------

type Scene = {at: number; node: (g: number) => React.ReactNode};

const Panel: React.FC<{g: number; top: number; scenes: Scene[]; dir: 1 | -1}> = ({g, top, scenes, dir}) => {
  let i = 0;
  scenes.forEach((s, k) => { if (g >= s.at) i = k; });
  const cur = scenes[i];
  const p = i === 0 ? 1 : interpolate(g, [cur.at, cur.at + TRANS], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const layer = (node: React.ReactNode, x: number, key: string) => (
    <div key={key} style={{position: 'absolute', left: 0, top: 0, width: W, height: PH, transform: `translateX(${x}px)`}}>{node}</div>
  );
  return (
    <div style={{position: 'absolute', left: 0, top, width: W, height: PH, overflow: 'hidden'}}>
      {p < 1 && i > 0 && layer(scenes[i - 1].node(g), -dir * W * p, 'prev')}
      {layer(cur.node(g), dir * W * (1 - p), 'cur')}
    </div>
  );
};

const Chip: React.FC<{text: string; at: number; g: number}> = ({text, at, g}) => {
  const {fps} = useVideoConfig();
  const s = g < at ? 0 : spring({frame: g - at, fps, config: {damping: 14, stiffness: 170, mass: 0.6}});
  return (
    <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 50, letterSpacing: -0.3, color: EVE.oliveDark, background: '#FFFDF5', padding: '10px 32px 13px', borderRadius: 999, boxShadow: '0 8px 22px rgba(46,52,36,0.18)', whiteSpace: 'nowrap', opacity: Math.min(1, s * 1.6), transform: `scale(${0.8 + 0.2 * s})`}}>{text}</div>
  );
};

const ChipRow: React.FC<{y: number; chips: {text: string; at: number}[]; g: number}> = ({y, chips, g}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: 20}}>
    {chips.map((c) => <Chip key={c.text} text={c.text} at={c.at} g={g} />)}
  </div>
);

const Kitchen: React.FC<{offset: number}> = ({offset}) => (
  <div style={{position: 'absolute', left: 0, top: -offset, width: W, height: 1920}}>
    <Opening f0={OPENING_FRAMES} captions={false} />
  </div>
);

export const Lives: React.FC = () => {
  const g = useCurrentFrame() + LIVES_START;
  const top: Scene[] = [
    {at: -1, node: () => <Kitchen offset={0} />},
    {at: R_GARDEN, node: (f) => <RuthGarden g={f} />},
    {at: R_MARKET, node: (f) => <RuthMarket g={f} />},
  ];
  const bottom: Scene[] = [
    {at: -1, node: () => <Kitchen offset={BOT} />},
    {at: W_TOMATO, node: (f) => <WalterTomatoes g={f} />},
    {at: W_MARKET, node: (f) => <WalterMarket g={f} />},
  ];
  return (
    <AbsoluteFill style={{background: EVE.cream}}>
      <Panel g={g} top={0} scenes={top} dir={1} />
      <Panel g={g} top={BOT} scenes={bottom} dir={-1} />
      <div style={{position: 'absolute', left: 0, top: PH, width: W, height: DIV, background: EVE.cream}} />
      <div style={{position: 'absolute', left: 0, top: PH + DIV / 2 - 1, width: W, height: 2, background: EVE.sageDeep}} />
      {/* the opening's captions hand over to the keyword chips */}
      <Caption text="Coffee for one." y={866} at={-100} out={R_GARDEN - LIVES_START} />
      <Caption text="So does he." y={1050} at={-100} out={W_TOMATO - LIVES_START} />
      <ChipRow y={802} g={g} chips={[{text: 'Her garden', at: R_GARDEN + 8}, {text: 'Sunday markets', at: Math.round(w1[4])}]} />
      <ChipRow y={884} g={g} chips={[{text: 'A good laugh', at: Math.round(w1[7])}]} />
      <ChipRow y={1034} g={g} chips={[{text: 'His tomatoes', at: Math.round(w2[1])}, {text: 'Market day', at: Math.round(w2[3])}]} />
      <ChipRow y={1116} g={g} chips={[{text: 'His own jokes', at: Math.round(w2[8])}]} />
    </AbsoluteFill>
  );
};
