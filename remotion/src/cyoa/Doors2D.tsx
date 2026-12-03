// CYOA ep01, 2D side-scroller version: parallax SVG world, sticker-outlined hero, game HUD on top.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BLUE, ChoicePanel, Captions, FRAMES, Hud, NAVY, RED, Sound, T, VO_AT, W, doorGlow, heroLook, heroX, mouth, pop, thinking, useFont, walking} from './shared';

export const GROUND = 1180; // y of the grass line
export const OL = {stroke: NAVY, strokeWidth: 6, strokeLinejoin: 'round' as const};
export const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

// world x (px) → screen x for a layer with parallax p
export const sx = (wx: number, camX: number, p: number) => 540 + (wx - camX * p);

export const Sky: React.FC<{f: number}> = ({f}) => (
  <>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#34386E" /><stop offset="0.38" stopColor="#7E68B0" /><stop offset="0.5" stopColor="#E59A86" /><stop offset="0.6" stopColor="#FFD39A" />
      </linearGradient>
      <radialGradient id="sun"><stop offset="0" stopColor="#FFF4CF" /><stop offset="0.5" stopColor="#FFE3A0" stopOpacity="0.9" /><stop offset="1" stopColor="#FFE3A0" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    {[...Array(40)].map((_, i) => <circle key={i} cx={rnd(i, 1) * 1080} cy={rnd(i, 2) * 560} r={1.5 + rnd(i, 3) * 2.5} fill="#fff" opacity={0.25 + 0.5 * Math.abs(Math.sin(f / 12 + i))} />)}
    <circle cx={720} cy={860} r={260} fill="url(#sun)" />
    <circle cx={720} cy={860} r={110} fill="#FFF1C4" />
  </>
);

export const Cloud: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-120 30 a50 50 0 0 1 40-70 a65 65 0 0 1 120-10 a45 45 0 0 1 80 40 a35 35 0 0 1 0 40 Z" fill="#FBE3D2" {...OL} strokeWidth={5} />
  </g>
);

export const Mountains: React.FC<{camX: number}> = ({camX}) => {
  const pts = [...Array(14).keys()].map((i) => {
    const x = -900 + i * 260, h = 330 + rnd(i, 5) * 260;
    return {x, h};
  });
  return (
    <g>
      {pts.map(({x, h}, i) => {
        const X = sx(x, camX, 0.15), base = 1000;
        return (
          <g key={i}>
            <path d={`M${X - 260} ${base} L${X} ${base - h} L${X + 260} ${base} Z`} fill={i % 2 ? '#6A5C9C' : '#5D5190'} {...OL} strokeWidth={5} />
            <path d={`M${X - 62} ${base - h + 76} L${X} ${base - h} L${X + 62} ${base - h + 76} L${X + 26} ${base - h + 58} L${X} ${base - h + 84} L${X - 24} ${base - h + 60} Z`} fill="#F4EEFF" />
          </g>
        );
      })}
      {/* far castle */}
      {(() => {
        const X = sx(420, camX, 0.22), b = 1010;
        return (
          <g fill="#4A3F7C" {...OL} strokeWidth={5}>
            <rect x={X - 150} y={b - 210} width={300} height={210} />
            <rect x={X - 200} y={b - 300} width={80} height={300} /><rect x={X + 120} y={b - 300} width={80} height={300} />
            <path d={`M${X - 215} ${b - 300} L${X - 160} ${b - 380} L${X - 105} ${b - 300} Z`} fill="#C9506A" />
            <path d={`M${X + 105} ${b - 300} L${X + 160} ${b - 380} L${X + 215} ${b - 300} Z`} fill="#C9506A" />
            <rect x={X - 40} y={b - 300} width={80} height={110} />
            <path d={`M${X - 55} ${b - 300} L${X} ${b - 400} L${X + 55} ${b - 300} Z`} fill="#C9506A" />
            <rect x={X - 12} y={b - 260} width={24} height={36} fill="#FFD27A" stroke="none" />
          </g>
        );
      })()}
    </g>
  );
};

export const Hills: React.FC<{camX: number; p: number; y: number; col: string; dark: string; seed: number; trees: number}> = ({camX, p, y, col, dark, seed, trees}) => {
  const off = -camX * p;
  let d = `M-200 1920 L-200 ${y}`;
  for (let i = 0; i <= 16; i++) { const x = -1400 + i * 200 + off + 540; d += ` Q${x - 100} ${y - 60 - rnd(i, seed) * 70} ${x} ${y}`; }
  d += ' L1300 1920 Z';
  return (
    <g>
      <path d={d} fill={col} {...OL} strokeWidth={5} />
      {[...Array(trees)].map((_, i) => {
        const x = -1300 + i * (2800 / trees) + rnd(i, seed + 9) * 80 + off + 540, s = 0.8 + rnd(i, seed + 4) * 0.5;
        if (x < -150 || x > 1230) return null;
        return (
          <g key={i} transform={`translate(${x} ${y - 30}) scale(${s})`}>
            <rect x={-9} y={-10} width={18} height={50} fill="#6B4423" {...OL} strokeWidth={4} />
            <circle cx={0} cy={-55} r={52} fill={dark} {...OL} strokeWidth={5} />
            <circle cx={-16} cy={-72} r={16} fill="#ffffff" opacity={0.12} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- the wall and doors (parallax 1)
export const DOOR_W = 230, DOOR_H = 340;
export const Door: React.FC<{cx: number; col: string; dark: string; glow: number; glowCol: string; open?: number; inside?: 'gold' | 'dark' | 'magic'; eyes?: number}> = ({cx, col, dark, glow, glowCol, open = 0, inside = 'dark', eyes = 0}) => {
  const l = cx - DOOR_W / 2, r = cx + DOOR_W / 2, top = GROUND - DOOR_H, rad = DOOR_W / 2;
  const arch = (pad: number) => `M${l - pad} ${GROUND} V${top + rad} A${rad + pad} ${rad + pad} 0 0 1 ${r + pad} ${top + rad} V${GROUND} Z`;
  return (
    <g>
      {glow > 0.01 ? <path d={arch(30)} fill={glowCol} opacity={0.75 * glow} filter="url(#blur)" /> : null}
      <path d={arch(26)} fill="#6C6684" {...OL} />
      {[...Array(9)].map((_, i) => { // arch stones
        const a = Math.PI * (i / 8); const R = rad + 13;
        return <line key={i} x1={cx - Math.cos(a) * rad} y1={top + rad - Math.sin(a) * rad} x2={cx - Math.cos(a) * (R + 13)} y2={top + rad - Math.sin(a) * (R + 13)} stroke={NAVY} strokeWidth={4} />;
      })}
      {open > 0 ? <>
        <path d={arch(0)} fill={inside === 'gold' ? '#FFC94A' : inside === 'magic' ? '#6A3FB8' : '#120E1E'} {...OL} />
        {inside === 'magic' ? <path d={arch(-26)} fill="#D9B8FF" opacity={0.8} filter="url(#blur)" /> : null}
        {inside === 'gold' ? <path d={arch(-26)} fill="#FFF1B0" opacity={0.85} filter="url(#blur)" /> : null}
        {inside === 'dark' && eyes > 0 ? [-1, 1].map((k) => (
          <ellipse key={k} cx={cx + k * 34} cy={top + DOOR_H * 0.45} rx={16} ry={9 * eyes} fill="#FFE14A" />
        )) : null}
      </> : null}
      <g transform={`translate(${l} 0) scale(${1 - 0.82 * open} 1) translate(${-l} 0)`}>
        <path d={arch(0)} fill={col} {...OL} />
        {[-1, 0, 1].map((k) => <line key={k} x1={cx + k * 58} y1={top + (k === 0 ? 8 : 30)} x2={cx + k * 58} y2={GROUND - 4} stroke={dark} strokeWidth={6} />)}
        {[0.38, 0.8].map((k) => <rect key={k} x={l + 3} y={top + DOOR_H * k} width={DOOR_W - 6} height={18} fill="#3A3550" />)}
        {[0.38, 0.8].map((k) => [l + 18, r - 18].map((x) => <circle key={`${k}${x}`} cx={x} cy={top + DOOR_H * k + 9} r={5} fill="#BDB6D6" />))}
        <circle cx={r - 46} cy={top + DOOR_H * 0.6} r={14} fill="#FFD12E" {...OL} strokeWidth={4} />
        {open > 0 ? <path d={arch(0)} fill="#000" opacity={0.3 * open} /> : null}
      </g>
      <path d={`M${cx - 30} ${GROUND + 6} L${cx + 30} ${GROUND + 6}`} stroke="none" />
    </g>
  );
};

export const Wall: React.FC<{camX: number; f: number}> = ({camX, f}) => {
  const X = (wx: number) => sx(wx, camX, 1);
  const L = -520, R = 520, top = GROUND - 470;
  const bricks: React.ReactNode[] = [];
  for (let row = 0; row < 8; row++) {
    const y = top + row * 59, shift = row % 2 ? 60 : 0;
    for (let i = -1; i < 10; i++) {
      const x0 = L + i * 120 + shift, x1 = Math.min(R, x0 + 120), xa = Math.max(L, x0);
      if (x1 <= xa) continue;
      const shade = ['#9A93B4', '#A39CBE', '#918AAC', '#A8A2C2'][Math.floor(rnd(row * 13 + i, 3) * 4)];
      bricks.push(<rect key={`${row}_${i}`} x={X(xa) + 2} y={y + 2} width={x1 - xa - 4} height={55} rx={6} fill={shade} />);
    }
  }
  const flick = 1 + 0.12 * Math.sin(f * 1.3) + 0.08 * Math.sin(f * 2.7 + 1);
  return (
    <g>
      <rect x={X(L)} y={top} width={R - L} height={GROUND - top} fill="#5E5876" {...OL} />
      {bricks}
      {[...Array(8)].map((_, i) => <rect key={i} x={X(L + i * 140 + 5)} y={top - 62} width={78} height={66} fill="#9A93B4" {...OL} />)}
      <rect x={X(L) - 6} y={top - 8} width={R - L + 12} height={22} fill="#7D7699" {...OL} />
      {/* torch between the doors */}
      <g transform={`translate(${X(0)} ${GROUND - 300})`}>
        <circle r={110 * flick} fill="#FFB347" opacity={0.28} filter="url(#blur)" />
        <rect x={-12} y={0} width={24} height={70} rx={6} fill="#6B4423" {...OL} strokeWidth={4} />
        <path d={`M-30 0 Q-34 -40 0 ${-78 * flick} Q34 -40 30 0 Z`} fill="#FF8A2B" {...OL} strokeWidth={4} />
        <path d={`M-14 -4 Q-14 -28 0 ${-48 * flick} Q14 -28 14 -4 Z`} fill="#FFE07A" />
      </g>
    </g>
  );
};

// ---------- hero
const Hero: React.FC<{f: number; x: number; noQ?: boolean}> = ({f, x, noQ}) => {
  const walk = walking(f);
  const ph = f * 0.62;
  const swing = walk ? Math.sin(ph) * 28 : 0;
  const bob = walk ? -Math.abs(Math.sin(ph)) * 10 : Math.sin(f / 7) * 2;
  const breathe = 1 + 0.018 * Math.sin(f / 7);
  const look = walk ? 0.7 : heroLook(f);
  const lookS = look; // eye shift
  const blink = (f % 83) > 79 ? 0.12 : 1;
  const m = mouth(f);
  const think = thinking(f);
  const armF = think ? -150 : walk ? -swing : -6;
  const bubble = think && !noQ ? pop(f, T.hmm, 7) : 0;
  return (
    <g transform={`translate(${x} ${GROUND})`}>
      <ellipse cx={0} cy={4} rx={78} ry={14} fill="#000" opacity={0.25} />
      <g transform={`translate(0 ${bob})`}>
        {/* back arm */}
        <g transform={`translate(-52 -200) rotate(${walk ? swing : 8})`}><rect x={-15} y={0} width={30} height={92} rx={15} fill="#357A4D" {...OL} /><circle cx={0} cy={96} r={20} fill="#FF9B3D" {...OL} /></g>
        {/* legs */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 24} -96) rotate(${s * swing})`}>
            <rect x={-18} y={0} width={36} height={86} rx={16} fill="#4B4A7A" {...OL} />
            <path d="M-24 66 h46 a14 14 0 0 1 14 14 v12 h-60 Z" fill="#6B4423" {...OL} />
          </g>
        ))}
        {/* body */}
        <g transform={`translate(0 -90) scale(1 ${breathe}) translate(0 90)`}>
          <rect x={-60} y={-215} width={120} height={132} rx={36} fill="#3E9A5E" {...OL} />
          <path d="M-60 -150 Q0 -128 60 -150" fill="none" stroke="#2E7A49" strokeWidth={5} />
          <rect x={-60} y={-118} width={120} height={20} fill="#6B4423" {...OL} strokeWidth={5} />
          <rect x={-14} y={-121} width={28} height={26} rx={4} fill="#FFD12E" {...OL} strokeWidth={4} />
          {/* head */}
          <g transform={`translate(${look * 6} 0)`}>
            <circle cx={-72} cy={-288} r={16} fill="#F4C9A0" {...OL} />
            <circle cx={72} cy={-288} r={16} fill="#F4C9A0" {...OL} />
            <circle cx={0} cy={-290} r={76} fill="#F4C9A0" {...OL} />
            <path d="M-78 -296 Q-82 -380 0 -372 Q82 -380 78 -296 Q60 -340 30 -330 Q10 -352 -12 -330 Q-46 -346 -78 -296 Z" fill="#6A3E24" {...OL} />
            {[-1, 1].map((s) => (
              <g key={s} transform={`translate(${s * 28 + lookS * 14} -285)`}>
                <ellipse rx={17} ry={23 * blink} fill="#fff" {...OL} strokeWidth={4} />
                {blink > 0.5 ? <><circle cx={lookS * 6} cy={3} r={9} fill={NAVY} /><circle cx={lookS * 6 + 3} cy={-1} r={3} fill="#fff" /></> : null}
              </g>
            ))}
            <path d={`M${-46 + lookS * 12} ${think ? -326 : -318} l30 ${think ? -8 : -2}`} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
            <path d={`M${16 + lookS * 12} -318 l30 ${think ? 6 : 2}`} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
            {m > 0
              ? <ellipse cx={lookS * 12} cy={-246} rx={15} ry={4 + 14 * m} fill="#7A2B2B" {...OL} strokeWidth={4} />
              : <path d={think ? `M${-12 + lookS * 12} -244 q12 -6 24 0` : `M${-14 + lookS * 12} -248 q14 10 28 0`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />}
          </g>
        </g>
        {/* front arm (scratches head while thinking) */}
        <g transform={`translate(52 -200) rotate(${armF})`}><rect x={-15} y={0} width={30} height={92} rx={15} fill="#3E9A5E" {...OL} /><circle cx={0} cy={96} r={20} fill="#FF9B3D" {...OL} /></g>
      </g>
      {bubble > 0 ? (
        <g transform={`translate(120 -430) scale(${bubble})`}>
          <circle cx={-50} cy={95} r={10} fill="#fff" {...OL} strokeWidth={4} />
          <circle cx={-25} cy={60} r={16} fill="#fff" {...OL} strokeWidth={4} />
          <circle cx={30} cy={-10} r={58} fill="#fff" {...OL} />
          <text x={30} y={14} textAnchor="middle" fontFamily="Lilita One" fontSize={84} fill={NAVY}>?</text>
        </g>
      ) : null}
    </g>
  );
};

export const Ground: React.FC<{camX: number}> = ({camX}) => {
  const off = (-camX) % 120;
  return (
    <g>
      <rect x={0} y={GROUND} width={1080} height={1920 - GROUND} fill="#7A5236" />
      {[...Array(6)].map((_, r) => [...Array(12)].map((_, i) => (
        <rect key={`${r}_${i}`} x={(i * 120 + off + (r % 2) * 60) % 1320 - 120} y={GROUND + 60 + r * 120} width={112} height={112} rx={14} fill="#86593B" opacity={0.6} />
      )))}
      <rect x={0} y={GROUND - 6} width={1080} height={46} fill="#79C25E" stroke={NAVY} strokeWidth={6} />
      {[...Array(30)].map((_, i) => {
        const x = ((i * 47 - camX * 1.0) % 1200 + 1200) % 1200 - 60;
        return <path key={i} d={`M${x} ${GROUND + 38} q6 18 12 0 q6 18 12 0`} fill="#5FA548" />;
      })}
    </g>
  );
};

// ---------- no-voice mode: the same performance, slowed between the first and last line so bubbles can be read
const K = 1.15; // reading slow-down (1 = voice pace)
const MID_END = VO_AT + (T.choice - VO_AT) * K;
const HOLD = 30; // let the last bubble be read before the vote appears
const warp = (f: number) => (f < VO_AT ? f : f < MID_END ? VO_AT + (f - VO_AT) / K : f < MID_END + HOLD ? T.choice - 0.01 : T.choice + (f - MID_END - HOLD));
const unwarp = (x: number) => (x < VO_AT ? x : VO_AT + (x - VO_AT) * K);
export const MUTE_FRAMES = Math.round(FRAMES + (T.choice - VO_AT) * (K - 1)) + HOLD;

const GROUPS = [[0, 1], [2], [3, 4], [5], [6, 7, 8, 9, 10, 11]];
const wordCol = (w: string) => (/^red/i.test(w) ? RED : /^blue/i.test(w) ? BLUE : NAVY);
const SpeechBubble: React.FC<{fw: number; x: number}> = ({fw, x}) => {
  if (fw >= T.choice) return null;
  const gi = GROUPS.map((g, i) => [g, i] as const).reverse().find(([g]) => fw >= W[g[0]].f);
  if (!gi) return null;
  const [g, idx] = gi;
  const think = W[g[0]].w.startsWith('Hmm');
  const s = pop(fw, W[g[0]].f, 5);
  return (
    <div style={{position: 'absolute', left: x - 420, width: 840, bottom: 1920 - 780, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div key={idx} style={{transform: `scale(${s})`, transformOrigin: '50% 100%', background: '#fff', border: `7px solid ${NAVY}`, borderRadius: think ? 90 : 46,
        padding: '22px 40px', boxShadow: `0 10px 0 ${NAVY}`, maxWidth: 760, textAlign: 'center', fontFamily: 'Lilita One', fontSize: 78, lineHeight: 1.08}}>
        {g.map((i) => {
          const w = W[i]; const n = w.w.length;
          const shown = fw >= w.fe ? n : fw < w.f ? 0 : Math.max(1, Math.round(n * (fw - w.f) / Math.max(1, w.fe - w.f)));
          return <span key={i} style={{color: wordCol(w.w)}}>{w.w.slice(0, shown)}<span style={{opacity: 0}}>{w.w.slice(shown)}</span>{' '}</span>;
        })}
      </div>
      {think
        ? <svg width={120} height={70} style={{transform: `scale(${s})`}}><circle cx={70} cy={16} r={13} fill="#fff" stroke={NAVY} strokeWidth={5} /><circle cx={52} cy={50} r={8} fill="#fff" stroke={NAVY} strokeWidth={5} /></svg>
        : <svg width={80} height={56} style={{marginTop: -7, transform: `scale(${s})`}}><path d="M10 0 L40 52 L64 0" fill="#fff" stroke={NAVY} strokeWidth={7} strokeLinejoin="round" /><rect x={14} y={0} width={46} height={7} fill="#fff" /></svg>}
    </div>
  );
};

// babble: a blip per syllable while each word types out; a hum on "Hmm"; a rising "huh" on the question
const BABBLE: [number, string, number][] = (() => {
  const out: [number, string, number][] = [];
  W.forEach((w, i) => {
    const a = unwarp(w.f), b = unwarp(w.fe);
    if (w.w.startsWith('Hmm')) { out.push([Math.round(a), 'hmm', 0.7]); return; }
    if (w.w.endsWith('?') && i === W.length - 1) { out.push([Math.round(a), 'huh', 0.6]); return; }
    const n = Math.max(1, Math.round(w.w.replace(/[^a-z]/gi, '').length / 2.5));
    for (let k = 0; k < n; k++) out.push([Math.round(a + (b - a) * (k / n)), `blip${1 + ((i * 3 + k * 2) % 5)}`, 0.55]);
  });
  return out;
})();
const STEPS2 = [...Array(9).keys()].map((i) => 2 + i * 5).filter((fr) => fr < unwarp(T.stop) - 2);
const CH = MID_END + HOLD;
const MuteSound: React.FC = () => {
  const sfx: [number, string, number][] = [
    ...STEPS2.map((fr) => [fr, 'toytown/sfx/tick', 0.35] as [number, string, number]),
    [Math.round(unwarp(T.red)), 'toytown/sfx/pop', 0.6], [Math.round(unwarp(T.blue)), 'toytown/sfx/pop', 0.6],
    [Math.round(CH), 'toytown/sfx/whoosh', 0.5], [Math.round(CH) + 1, 'toytown/sfx/pop', 0.7], [Math.round(CH) + 5, 'toytown/sfx/pop', 0.7],
    [Math.round(CH) + 12, 'toytown/sfx/sparkle', 0.45],
    ...BABBLE.map(([fr, id, v]) => [fr, `cyoa/sfx/${id}`, v] as [number, string, number]),
  ];
  return (
    <>
      {/* series theme, ducked under the sounds; fades in and out */}
      <Audio src={staticFile('cyoa/theme.wav')} volume={(fr) => 0.2 * Math.min(1, fr / 12) * Math.min(1, (MUTE_FRAMES - fr) / 20)} />
      {sfx.map(([fr, id, v], i) => <Sequence key={i} from={fr}><Audio src={staticFile(`${id}.wav`)} volume={v} /></Sequence>)}
    </>
  );
};

const World: React.FC<{f: number; fw: number; mute: boolean}> = ({f, fw, mute}) => {
  const heroW = heroX(fw) * 900; // world px
  const camX = heroW * 0.85;
  const glowR = doorGlow(fw, 'red'), glowB = doorGlow(fw, 'blue');
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter></defs>
      <Sky f={f} />
      <Cloud x={sx(-200, camX, 0.08) + f * 0.4} y={560} s={1} />
      <Cloud x={sx(330, camX, 0.08) + f * 0.3} y={480} s={0.8} />
      <Cloud x={sx(900, camX, 0.08) + f * 0.4} y={620} s={1.1} />
      <Mountains camX={camX} />
      <Hills camX={camX} p={0.4} y={1060} col="#5C8F6A" dark="#3F7552" seed={2} trees={14} />
      <Hills camX={camX} p={0.65} y={1130} col="#4C8058" dark="#356A47" seed={6} trees={10} />
      <Ground camX={camX} />
      <Wall camX={camX} f={f} />
      <Door cx={sx(-200, camX, 1)} col="#D9453F" dark="#A82E2E" glow={glowR} glowCol={RED} />
      <Door cx={sx(200, camX, 1)} col="#3F78D9" dark="#2C58A8" glow={glowB} glowCol={BLUE} />
      {glowR > 0.01 ? <ellipse cx={sx(-200, camX, 1)} cy={GROUND + 30} rx={170} ry={26} fill={RED} opacity={0.45 * glowR} filter="url(#blur)" /> : null}
      {glowB > 0.01 ? <ellipse cx={sx(200, camX, 1)} cy={GROUND + 30} rx={170} ry={26} fill={BLUE} opacity={0.45 * glowB} filter="url(#blur)" /> : null}
      <Hero f={fw} x={sx(heroW, camX, 1)} noQ={mute} />
    </svg>
  );
};

export const Doors2D: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useFont();
  return (
    <AbsoluteFill style={{background: '#34386E'}}>
      <World f={f} fw={f} mute={false} />
      {ready ? <><Hud f={f} /><Captions f={f} y={1380} /><ChoicePanel f={f} y={1330} /></> : null}
      <Sound />
    </AbsoluteFill>
  );
};

export const Doors2DMute: React.FC = () => {
  const f = useCurrentFrame();
  const fw = warp(f);
  const ready = useFont();
  const heroW = heroX(fw) * 900;
  return (
    <AbsoluteFill style={{background: '#34386E'}}>
      <World f={f} fw={fw} mute />
      {ready ? <><Hud f={f} /><SpeechBubble fw={fw} x={sx(heroW, heroW * 0.85, 1)} /><ChoicePanel f={fw} y={1330} /></> : null}
      <MuteSound />
    </AbsoluteFill>
  );
};
