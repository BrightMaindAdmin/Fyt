// Style lab: styles 1 (current dark Whyre) and 2 (bright Whyre: same 2D kit, warm daylight, a real setting).
// One renderer, two themes. World coordinates are 1080x1920 at camera scale 1; in act D the camera pulls out
// so the phone sits bottom-left and the data centre appears top-right.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {Background, bezPts, C, FONT, lerp, pathLen, Pt, pointAt, subPath} from '../Parts';
import {AI_WORDS, barsT, MSG, Overlay, PIECES, pieceT, screenState, T} from './shared';

type Theme = {
  dark: boolean; ink: string; sub: string; amber: string; amberL: string; phone: string; phoneEdge: string; screen: string; screenInk: string;
  me: string; meInk: string; ai: string; aiInk: string; input: string; tile: string; tileInk: string; tileEdge: string;
  cable: string; bldg: string; bldgEdge: string; win: string; winLit: string; bone: string;
};
const DARK: Theme = {
  dark: true, ink: C.cream, sub: C.dim, amber: C.gold, amberL: C.goldL, phone: CUT.scan, phoneEdge: C.cream, screen: '#0b3a40', screenInk: C.cream,
  me: C.gold, meInk: CUT.scan, ai: C.cream, aiInk: CUT.scan, input: '#0f4a52', tile: C.cream, tileInk: CUT.scan, tileEdge: C.goldL,
  cable: CUT.lo, bldg: '#0b3a40', bldgEdge: C.cream, win: CUT.scan, winLit: C.goldL, bone: C.cream,
};
const BRIGHT: Theme = {
  dark: false, ink: '#163238', sub: '#5B7479', amber: '#E09400', amberL: '#FFC54D', phone: '#1C2427', phoneEdge: '#0E1416', screen: '#FFFFFF', screenInk: '#163238',
  me: '#E09400', meInk: '#FFFFFF', ai: '#EEF2F3', aiInk: '#163238', input: '#F1F4F5', tile: '#FFFFFF', tileInk: '#163238', tileEdge: '#E09400',
  cable: '#36434A', bldg: '#DCE3E7', bldgEdge: '#7D8D94', win: '#9CCFEA', winLit: '#FFD27A', bone: '#FFFFFF',
};

// world layout
const PH = {x: 540, y: 1010, w: 420, h: 840}; // phone centre and size at camera scale 1
const BLD = {x: 1860, y: -650, w: 720, h: 1300}; // data centre, far up-right in world space
const camAt = (f: number) => {
  const a = lerp(f, T.A, T.B, 0, 1); // act A: phone sits left so the bars fit
  const back = lerp(f, T.B, T.B + 30, 0, 1);
  const pull = lerp(f, T.D - 4, T.D + 40, 0, 1);
  const s = 1 - 0.62 * pull; // 1 -> 0.38
  const px = 330 + 210 * back - 250 * pull + 0 * a, py = 1010 + 240 * pull;
  return {s, px, py, map: ([x, y]: Pt): Pt => [px + (x - PH.x) * s, py + (y - PH.y) * s]};
};
const cablePts: Pt[] = [
  ...bezPts([PH.x, PH.y + PH.h / 2], [PH.x, PH.y + PH.h / 2 + 260], [PH.x + 560, PH.y + 560], [PH.x + 900, PH.y + 200]),
  ...bezPts([PH.x + 900, PH.y + 200], [PH.x + 1240, PH.y - 160], [BLD.x - 120, BLD.y + BLD.h / 2 + 420], [BLD.x - 120, BLD.y + BLD.h / 2 - 40]).slice(1),
];
const CABLE_LEN = pathLen(cablePts);

const rr = (x: number, y: number, w: number, h: number, r: number, fill: string, extra: React.SVGProps<SVGRectElement> = {}) =>
  <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={r} fill={fill} {...extra} />;

const Phone: React.FC<{f: number; th: Theme}> = ({f, th}) => {
  const st = screenState(f);
  const sx = PH.x, sy = PH.y, sw = PH.w - 40, sh = PH.h - 50;
  const top = sy - sh / 2;
  const aiText = AI_WORDS.slice(0, st.typed).join(' ');
  const userY = lerp(st.sentBack, 0, 1, top + 200, sy + sh / 2 - 70, (t) => t);
  return (
    <g>
      <rect x={sx - PH.w / 2 + 14} y={sy - PH.h / 2 + 26} width={PH.w} height={PH.h} rx={64} fill="#000" opacity={th.dark ? 0.45 : 0.22} style={{filter: 'blur(18px)'}} />
      {rr(sx, sy, PH.w, PH.h, 64, th.phone, {stroke: th.phoneEdge, strokeWidth: th.dark ? 5 : 3})}
      {rr(sx, sy, sw, sh, 44, th.screen)}
      <text x={sx} y={top + 70} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill={th.sub}>ChatGPT</text>
      <line x1={sx - sw / 2 + 30} x2={sx + sw / 2 - 30} y1={top + 96} y2={top + 96} stroke={th.sub} strokeWidth={2} opacity={0.4} />
      {st.showUser || st.sentBack < 1 ? (
        <g opacity={st.showUser ? 1 : 1 - st.sentBack}>
          {rr(sx + 40, userY, 290, 112, 30, th.me)}
          <text x={sx + 40} y={userY - 6} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={32} fill={th.meInk}>How do planes</text>
          <text x={sx + 40} y={userY + 34} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={32} fill={th.meInk}>stay up?</text>
        </g>
      ) : null}
      {st.typed > 0 ? (
        <g>
          {rr(sx - 20, top + 370, 300, 150, 30, th.ai)}
          {[aiText.split(' ').slice(0, 3).join(' '), aiText.split(' ').slice(3).join(' ')].map((l, i) => (
            <text key={i} x={sx - 150} y={top + 352 + i * 42} fontFamily={FONT} fontWeight={600} fontSize={32} fill={th.aiInk}>{l}{i === (st.typed > 3 ? 1 : 0) && Math.floor(f / 8) % 2 ? '▍' : ''}</text>
          ))}
        </g>
      ) : null}
      {/* input bar + send button */}
      {rr(sx - 30, sy + sh / 2 - 70, sw - 110, 84, 42, th.input, {stroke: th.sub, strokeWidth: 2, strokeOpacity: 0.4})}
      <text x={sx - sw / 2 + 50} y={sy + sh / 2 - 59} fontFamily={FONT} fontWeight={500} fontSize={27} fill={st.inputText ? th.screenInk : th.sub} opacity={st.inputText ? 1 : 0.6}>{st.inputText || 'Message'}</text>
      <circle cx={sx + sw / 2 - 52} cy={sy + sh / 2 - 70} r={38} fill={th.amber} />
      <path d={`M ${sx + sw / 2 - 52} ${sy + sh / 2 - 90} l 0 40 M ${sx + sw / 2 - 68} ${sy + sh / 2 - 74} l 16 -16 l 16 16`} stroke={th.dark ? CUT.scan : '#fff'} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {st.tap > 0 ? <circle cx={sx + sw / 2 - 52} cy={sy + sh / 2 - 70} r={38 + 90 * (1 - st.tap)} fill="none" stroke={th.amber} strokeWidth={8} opacity={st.tap} /> : null}
    </g>
  );
};

const Bars: React.FC<{f: number; th: Theme}> = ({f, th}) => {
  const {grow, out} = barsT(f);
  if (grow <= 0 || out >= 1) return null;
  const base = 1420, big = 880 * grow, small = 220 * lerp(f, 40, 80, 0, 1);
  const o = 1 - out;
  const bar = (x: number, h: number, col: string, k1: string, k2: string, k1c: string) => (
    <g>
      <rect x={x - 70} y={base - h} width={140} height={h} rx={14} fill={col} />
      {h > 40 ? (<>
        <text x={x} y={base - h - 58} textAnchor="middle" fontFamily={ANTON} fontSize={54} fill={k1c}>{k1}</text>
        <text x={x} y={base - h - 18} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill={th.sub}>{k2}</text>
      </>) : null}
    </g>
  );
  return (
    <g opacity={o} transform={`translate(0 ${out * 80})`}>
      {bar(880, big, th.amber, '1 WORD', '10,000,000,000+ sums', th.amber)}
      {bar(1070, small, th.dark ? C.cream : '#9FB1B6', 'YOUR LIFE', '≈2,500,000,000', th.ink)}
    </g>
  );
};

const Building: React.FC<{th: Theme; lit: number}> = ({th, lit}) => {
  const {x, y, w, h} = BLD;
  const cells: React.ReactNode[] = [];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 5; i++) {
    const on = ((i * 7 + j * 13) % 5) < 2 + lit * 3;
    cells.push(<rect key={`${i}-${j}`} x={x - w / 2 + 70 + i * 120} y={y - h / 2 + 140 + j * 125} width={80} height={70} rx={8} fill={on ? th.winLit : th.win} opacity={on ? 0.95 : 0.9} />);
  }
  return (
    <g>
      <rect x={x - w / 2 + 30} y={y - h / 2 + 40} width={w} height={h} rx={20} fill="#000" opacity={th.dark ? 0.4 : 0.18} style={{filter: 'blur(26px)'}} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={20} fill={th.bldg} stroke={th.bldgEdge} strokeWidth={10} />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={70} rx={20} fill={th.bldgEdge} opacity={0.5} />
      {cells}
      <text x={x} y={y - h / 2 - 50} textAnchor="middle" fontFamily={ANTON} fontSize={110} letterSpacing={6} fill={th.ink}>DATA CENTRE</text>
    </g>
  );
};

// bright theme backdrops: kitchen (acts A-C) cross-fading to an outdoor street (act D)
const BrightBackdrop: React.FC<{f: number}> = ({f}) => {
  const out = lerp(f, T.D - 4, T.D + 30, 0, 1);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF7EA" /><stop offset="1" stopColor="#F4DFC2" /></linearGradient>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9FD4F0" /><stop offset="1" stopColor="#DDF0F8" /></linearGradient>
        </defs>
        <g opacity={1 - out}>
          <rect width={1080} height={1920} fill="url(#wall)" />
          <rect x={90} y={430} width={360} height={420} rx={14} fill="#BFE3F5" stroke="#FFFFFF" strokeWidth={22} />
          <line x1={270} y1={430} x2={270} y2={850} stroke="#FFFFFF" strokeWidth={14} />
          <circle cx={380} cy={510} r={40} fill="#FFE08A" />
          <rect x={0} y={1300} width={1080} height={620} fill="#D79A5C" />
          <rect x={0} y={1300} width={1080} height={40} fill="#E8B57D" />
          <rect x={0} y={1340} width={1080} height={10} fill="#B97C45" opacity={0.6} />
        </g>
        <g opacity={out}>
          <rect width={1080} height={1920} fill="url(#sky)" />
          <rect x={0} y={1050} width={1080} height={870} fill="#8CC56A" />
          <path d="M 0 1180 C 300 1150 700 1240 1080 1120 L 1080 1240 C 700 1360 300 1270 0 1300 Z" fill="#B9C2C6" />
          {[[150, 980, 70], [930, 1010, 90], [60, 1100, 55]].map(([x, y, r], i) => (
            <g key={i}><rect x={x - 8} y={y} width={16} height={r * 1.1} fill="#7A5A3A" /><circle cx={x} cy={y} r={r} fill="#5FAE55" /></g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const World: React.FC<{f: number; th: Theme}> = ({f, th}) => {
  const cam = camAt(f);
  const pull = lerp(f, T.D - 4, T.D + 40, 0, 1);
  const cableP = lerp(f, T.D, T.D + 36, 0, 1);
  const tileW = 150, tileH = 96;
  // the row of word-pieces above the phone (world coords)
  const rowY = PH.y - PH.h / 2 - 150;
  const rowX = (i: number) => PH.x - ((PIECES.length - 1) / 2) * 165 + i * 165;
  const startPt: Pt = [PH.x - 60, PH.y + PH.h / 2 - 95];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <defs><filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={10} /></filter></defs>
      <g transform={`translate(${cam.px} ${cam.py}) scale(${cam.s}) translate(${-PH.x} ${-PH.y})`}>
        {pull > 0 ? <g opacity={pull}><Building th={th} lit={lerp(f, T.D + 80, T.END, 0, 1)} /></g> : null}
        {cableP > 0 ? (
          <g fill="none" strokeLinecap="round">
            <path d={subPath(cablePts, 0, cableP)} stroke={th.cable} strokeWidth={26} />
            <path d={subPath(cablePts, 0, cableP)} stroke={th.dark ? '#0f4a52' : '#56646B'} strokeWidth={10} />
          </g>
        ) : null}
        <Phone f={f} th={th} />
        {PIECES.map((p, i) => {
          const {rise, ride} = pieceT(f, i);
          if (rise <= 0) return null;
          if (ride <= 0) {
            const x = startPt[0] + (rowX(i) - startPt[0]) * rise, y = startPt[1] + (rowY - startPt[1]) * rise - Math.sin(rise * Math.PI) * 120;
            const s = 0.4 + 0.6 * rise;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${(1 - rise) * (i % 2 ? 14 : -14)})`}>
                <rect x={-tileW / 2 + 6} y={-tileH / 2 + 12} width={tileW} height={tileH} rx={20} fill="#000" opacity={th.dark ? 0.35 : 0.18} style={{filter: 'blur(8px)'}} />
                <rect x={-tileW / 2} y={-tileH / 2} width={tileW} height={tileH} rx={20} fill={th.tile} stroke={th.tileEdge} strokeWidth={4} />
                <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={p.trim().length > 4 ? 34 : 40} fill={th.tileInk}>{p.trim()}</text>
              </g>
            );
          }
          // riding: tile shrinks into a pulse of light, then travels along the cable
          const shrink = lerp(ride, 0, 0.18, 0, 1);
          const along = lerp(ride, 0.12, 1, 0, 1, (t) => t * t * (3 - 2 * t));
          const entry: Pt = cablePts[0];
          const pos = along > 0 ? pointAt(cablePts, along).p : ([rowX(i) + (entry[0] - rowX(i)) * shrink, rowY + (entry[1] - rowY) * shrink] as Pt);
          const r = 34 + (1 - shrink) * 50;
          return (
            <g key={i} transform={`translate(${pos[0]} ${pos[1]})`} opacity={ride >= 1 ? 0 : 1}>
              <circle r={r * 2.2} fill={th.amber} opacity={0.35 * shrink} filter="url(#glow)" />
              <circle r={r * 0.9} fill={shrink > 0.6 ? th.amberL : th.tile} stroke={th.amber} strokeWidth={6} />
            </g>
          );
        })}
        <Bars f={f} th={th} />
      </g>
    </svg>
  );
};

const Flat: React.FC<{th: Theme}> = ({th}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: th.dark ? undefined : '#FFF7EA'}}>
      {th.dark ? <Background /> : <BrightBackdrop f={f} />}
      <World f={f} th={th} />
      <Overlay />
    </AbsoluteFill>
  );
};
export const StyleDark: React.FC = () => <Flat th={DARK} />;
export const StyleBright: React.FC = () => <Flat th={BRIGHT} />;
export const STYLE_FRAMES = T.END;
void CABLE_LEN; void MSG;
