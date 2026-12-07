// History channel kit in the Comment Quest style (flat side-on stage, sticker outlines, big-head toy people,
// a game HUD that carries the stakes, pops and stamps). 1920x1080. Everything is a pure function of the frame.
import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import {LILITA} from '../fonts';

export const NAVY = '#1F2340';
export const GOLD = '#FFD12E';
export const RED = '#FF4A4A';
export const OL = {stroke: NAVY, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const GY = 860; // ground line

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const ease = (t: number) => { const u = clamp01(t); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const pop = (f: number, at: number, d = 7) => {
  if (f < at) return 0;
  const t = (f - at) / d;
  if (t < 0.55) return 0.95 * ease(t / 0.55) + 0.13 * Math.sin(Math.PI * clamp01(t / 0.55));
  if (t < 1) return 1.08 - 0.08 * ease((t - 0.55) / 0.45);
  return 1;
};
export const fadeOut = (f: number, at: number, d = 8) => (f < at ? 1 : clamp01(1 - (f - at) / d));
export const rnd = (i: number, seed: number | string) => random(`${seed}-${i}`);

// ---------- people
export type Emo = 'neutral' | 'sad' | 'worried' | 'shock' | 'tired' | 'determined' | 'happy';
export type Head = 'hood' | 'coif' | 'cap' | 'hair';
export type Look = {skin?: string; tunic: string; tunicD?: string; legs?: string; head: Head; headCol?: string; hair?: string; beard?: string; apron?: string};
export type PersonP = {
  f: number; x: number; y?: number; s?: number; look: Look; emo?: Emo; gaze?: number; mouth?: number; walk?: boolean;
  armF?: number; armB?: number; held?: React.ReactNode; tear?: number; lean?: number; seed?: number; breathe?: boolean;
};
export const LOOKS = {
  you: {tunic: '#7A5A3A', tunicD: '#5E4430', head: 'hood', headCol: '#8E3B2E', hair: '#4A2E1E', legs: '#4B4A5A'} as Look,
  father: {tunic: '#5B6B4A', tunicD: '#47553A', head: 'cap', headCol: '#5A4636', hair: '#5A4636', beard: '#6A4A34', legs: '#4B4A5A'} as Look,
  mother: {tunic: '#6A5A8A', tunicD: '#54476E', head: 'coif', headCol: '#F2EEE4', legs: '#4B4A5A', apron: '#E8E0CC'} as Look,
  tom: {tunic: '#4F7FA8', tunicD: '#3E6584', head: 'hair', hair: '#7A4A2A', legs: '#4B4A5A'} as Look,
  agnes: {tunic: '#A0503E', tunicD: '#7E3F31', head: 'coif', headCol: '#EDE6D6', legs: '#4B4A5A'} as Look,
  digger: {tunic: '#6B6152', tunicD: '#544B3F', head: 'cap', headCol: '#4A4038', hair: '#3A2E26', legs: '#3E3A44', apron: '#8A7A62'} as Look,
  digger2: {tunic: '#5E5A6E', tunicD: '#4A4758', head: 'hood', headCol: '#4E5A3E', hair: '#2E2620', legs: '#3E3A44'} as Look,
};

const BROW: Record<Emo, number[]> = { // [left dy, left tilt, right dy, right tilt]
  neutral: [-318, -2, -318, 2], sad: [-322, -9, -322, 9], worried: [-326, -12, -326, 12], shock: [-336, -3, -336, 3],
  tired: [-312, 2, -312, -2], determined: [-312, 10, -312, -10], happy: [-324, -4, -324, 4],
};

export const Person: React.FC<PersonP> = ({f, x, y = GY, s = 1, look, emo = 'neutral', gaze = 0, mouth = 0, walk = false, armF, armB, held, tear = 0, lean = 0, seed = 0, breathe = true}) => {
  const skin = look.skin ?? '#F4C9A0';
  const ph = f * 0.42 + seed;
  const swing = walk ? Math.sin(ph) * 24 : 0;
  const bob = walk ? -Math.abs(Math.sin(ph)) * 9 : Math.sin(f / 9 + seed) * 2;
  const br = breathe ? 1 + 0.016 * Math.sin(f / 9 + seed) : 1;
  const blinkT = (f + Math.floor(seed * 37)) % 97;
  const lid = emo === 'tired' ? 0.45 : emo === 'sad' ? 0.7 : 1;
  const blink = blinkT > 93 && emo !== 'shock' ? 0.12 : lid;
  const front = armF ?? (walk ? -swing : -4);
  const back = armB ?? (walk ? swing : 6);
  const b = BROW[emo];
  const mx = gaze * 12;
  const mouthEl = mouth > 0.02
    ? <ellipse cx={mx} cy={-246} rx={14} ry={3 + 13 * mouth} fill="#7A2B2B" {...OL} strokeWidth={4} />
    : emo === 'happy' ? <path d={`M${mx - 20} -252 q20 22 40 0 Z`} fill="#7A2B2B" {...OL} strokeWidth={4} />
    : emo === 'shock' ? <ellipse cx={mx} cy={-242} rx={15} ry={19} fill="#7A2B2B" {...OL} strokeWidth={4} />
    : emo === 'sad' ? <path d={`M${mx - 16} -240 q16 -12 32 0`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
    : emo === 'worried' ? <path d={`M${mx - 18} -244 q6 -6 12 0 q6 6 12 0 q6 -6 12 0`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
    : emo === 'determined' || emo === 'tired' ? <path d={`M${mx - 15} -246 h30`} stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
    : <path d={`M${mx - 13} -248 q13 8 26 0`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />;
  const tunic = look.tunic, tunicD = look.tunicD ?? tunic;
  const arm = (side: number, rot: number, col: string, h?: React.ReactNode) => (
    <g transform={`translate(${side * 54} -205) rotate(${rot})`}>
      <rect x={-15} y={0} width={30} height={90} rx={15} fill={col} {...OL} />
      {h ? <g transform="translate(0 94)">{h}</g> : null}
      <circle cx={0} cy={94} r={19} fill={skin} {...OL} />
    </g>
  );
  const hc = look.headCol ?? '#8E3B2E';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={80} ry={14} fill="#000" opacity={0.25} />
      <g transform={`translate(0 ${bob}) rotate(${lean} 0 -40)`}>
        {arm(-1, back, tunicD)}
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${sd * 24} -96) rotate(${sd * swing})`}>
            <rect x={-18} y={0} width={36} height={86} rx={16} fill={look.legs ?? '#4B4A5A'} {...OL} />
            <path d="M-24 66 h46 a14 14 0 0 1 14 14 v12 h-60 Z" fill="#5A3E26" {...OL} />
          </g>
        ))}
        <g transform={`translate(0 -90) scale(1 ${br}) translate(0 90)`}>
          <path d="M-62 -205 Q-66 -110 -74 -92 L74 -92 Q66 -110 62 -205 Q0 -232 -62 -205 Z" fill={tunic} {...OL} />
          {look.apron ? <path d="M-40 -150 L40 -150 L46 -96 L-46 -96 Z" fill={look.apron} {...OL} strokeWidth={4} /> : null}
          <rect x={-62} y={-132} width={124} height={16} rx={6} fill="#4A3424" {...OL} strokeWidth={4} />
          {/* head */}
          <g transform={`translate(${gaze * 6} 0)`}>
            {look.head === 'hood' ? <>
              <circle cx={0} cy={-292} r={94} fill={hc} {...OL} />
              <path d="M-96 -232 Q-110 -186 -70 -176 L70 -176 Q110 -186 96 -232 Q0 -200 -96 -232 Z" fill={hc} {...OL} />
            </> : null}
            {look.head === 'coif' ? <circle cx={0} cy={-292} r={90} fill={hc} {...OL} /> : null}
            {look.head !== 'hood' && look.head !== 'coif' ? <>
              <circle cx={-72} cy={-288} r={16} fill={skin} {...OL} />
              <circle cx={72} cy={-288} r={16} fill={skin} {...OL} />
            </> : null}
            <circle cx={0} cy={-290} r={76} fill={skin} {...OL} />
            {look.beard ? <path d="M-66 -270 Q-60 -196 0 -192 Q60 -196 66 -270 Q50 -232 0 -232 Q-50 -232 -66 -270 Z" fill={look.beard} {...OL} /> : null}
            {look.head === 'hair' ? <path d="M-78 -296 Q-82 -378 0 -372 Q82 -378 78 -296 Q60 -338 30 -330 Q10 -350 -12 -330 Q-46 -344 -78 -296 Z" fill={look.hair ?? '#6A3E24'} {...OL} /> : null}
            {look.head === 'cap' ? <>
              <path d="M-78 -300 Q-80 -380 0 -378 Q80 -380 78 -300 Q40 -322 0 -322 Q-40 -322 -78 -300 Z" fill={hc} {...OL} />
              <path d="M-84 -304 Q0 -330 84 -304" fill="none" stroke={NAVY} strokeWidth={6} />
            </> : null}
            {look.head === 'hood' ? <path d="M-80 -296 Q-86 -384 0 -384 Q86 -384 80 -296 Q62 -342 0 -344 Q-62 -342 -80 -296 Z" fill={hc} {...OL} /> : null}
            {look.head === 'coif' ? <path d="M-82 -294 Q-86 -382 0 -382 Q86 -382 82 -294 Q64 -334 0 -336 Q-64 -334 -82 -294 Z" fill={hc} {...OL} /> : null}
            {[-1, 1].map((sd) => (
              <g key={sd} transform={`translate(${sd * 28 + gaze * 14} -285)`}>
                <ellipse rx={17} ry={23 * blink} fill="#fff" {...OL} strokeWidth={4} />
                {blink > 0.3 ? <><circle cx={gaze * 6} cy={3 + (1 - blink) * 6} r={emo === 'shock' ? 6 : 9} fill={NAVY} /><circle cx={gaze * 6 + 3} cy={-1 + (1 - blink) * 6} r={3} fill="#fff" /></> : null}
                {blink < 0.95 && blink > 0.3 ? <path d={`M-19 ${-23 * blink} Q0 ${-30 * blink - 4} 19 ${-23 * blink}`} fill={skin} stroke={NAVY} strokeWidth={4} /> : null}
              </g>
            ))}
            <path d={`M${-46 + gaze * 12} ${b[0]} l30 ${b[1]}`} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
            <path d={`M${16 + gaze * 12} ${b[2]} l30 ${b[3]}`} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
            {mouthEl}
            {tear > 0 ? <path d={`M${-30 + gaze * 14} ${-256 + tear * 50} q9 14 0 22 q-9 -8 0 -22 Z`} fill="#8FD3FF" stroke={NAVY} strokeWidth={3} opacity={Math.sin(Math.PI * clamp01(tear))} /> : null}
          </g>
        </g>
        {arm(1, front, tunic, held)}
      </g>
    </g>
  );
};

// a spade held in a hand (drawn in hand space: hand at 0,0, arm points down +y)
export const Spade: React.FC<{dirt?: boolean; rot?: number}> = ({dirt, rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-7} y={-34} width={14} height={190} rx={6} fill="#8A5A34" {...OL} strokeWidth={5} />
    <rect x={-22} y={-50} width={44} height={20} rx={8} fill="#8A5A34" {...OL} strokeWidth={5} />
    <path d="M-30 148 L30 148 L26 216 Q0 234 -26 216 Z" fill="#9AA3B0" {...OL} strokeWidth={5} />
    {dirt ? <path d="M-30 150 Q0 122 30 150 Z" fill="#5A4030" {...OL} strokeWidth={4} /> : null}
  </g>
);

// a gravedigger: dig cycle (push in, lift, throw), with clods that fly off at the throw
export const Digger: React.FC<{f: number; x: number; y?: number; s?: number; look: Look; period?: number; offset?: number; dir?: number; emo?: Emo; gaze?: number}> = ({f, x, y = GY, s = 1, look, period = 54, offset = 0, dir = 1, emo = 'tired', gaze = 0}) => {
  const t = ((f + offset) % period) / period;
  // arm angle: rest -10 -> push 18 (0..0.35) -> lift to -95 (0.35..0.62) -> back (0.62..1)
  const a = t < 0.35 ? interpolate(t, [0, 0.35], [-10, 22]) : t < 0.62 ? interpolate(t, [0.35, 0.62], [22, -100], {easing: (u) => ease(u)}) : interpolate(t, [0.62, 1], [-100, -10], {easing: (u) => ease(u)});
  const lean = t < 0.35 ? interpolate(t, [0, 0.35], [0, 10]) : t < 0.62 ? interpolate(t, [0.35, 0.62], [10, -4]) : interpolate(t, [0.62, 1], [-4, 0]);
  const carrying = t > 0.3 && t < 0.6;
  // clods: launched at t=0.6 from the blade, one cycle's worth visible
  const cycle = Math.floor((f + offset) / period);
  const since = (f + offset) - (cycle * period + 0.6 * period);
  const clods = since >= 0 && since < 22 ? [...Array(6)].map((_, i) => {
    const vx = (8 + rnd(i, cycle + x) * 9) * 1, vy = -(10 + rnd(i + 9, cycle + x) * 10);
    const cx = 150 + vx * since, cy = -420 + vy * since + 0.9 * since * since;
    return <circle key={i} cx={cx} cy={cy} r={7 + rnd(i + 3, cycle) * 7} fill="#5A4030" stroke={NAVY} strokeWidth={3} />;
  }) : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
      <Person f={f} x={0} y={0} look={look} emo={emo} gaze={gaze} armF={a} armB={a * 0.6 - 6} lean={lean} seed={offset} held={<Spade dirt={carrying} rot={-a * 0.4} />} />
      {clods}
    </g>
  );
};

// a shrouded body: a pale wrapped bundle with ties (never shown as anything more)
export const Bundle: React.FC<{x: number; y: number; w?: number; rot?: number; tone?: number; flip?: boolean}> = ({x, y, w = 190, rot = 0, tone = 0, flip}) => {
  const c = ['#E4DCCB', '#D8CFBC', '#CFC5B0'][tone % 3];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -1 : 1} 1)`}>
      <path d={`M${-w / 2} -4 Q${-w / 2} -30 ${-w / 2 + 34} -30 L${w / 2 - 66} -26 Q${w / 2 - 50} -40 ${w / 2 - 24} -40 Q${w / 2 + 4} -40 ${w / 2 + 4} -8 Q${w / 2 + 4} 24 ${w / 2 - 24} 24 L${-w / 2 + 30} 24 Q${-w / 2} 24 ${-w / 2} -4 Z`} fill={c} {...OL} strokeWidth={5} />
      {[-0.3, 0.0, 0.24].map((k) => <path key={k} d={`M${k * w} -28 q6 26 0 52`} fill="none" stroke="#9C8F78" strokeWidth={4} />)}
      <path d={`M${w / 2 - 50} -36 q6 30 0 60`} fill="none" stroke="#9C8F78" strokeWidth={4} />
    </g>
  );
};

export const Lantern: React.FC<{x: number; y: number; f: number; s?: number; glow?: number}> = ({x, y, f, s = 1, glow = 1}) => {
  const fl = 1 + 0.06 * Math.sin(f * 0.9 + x) + 0.04 * Math.sin(f * 2.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={210 * fl} fill="#FFB347" opacity={0.2 * glow} filter="url(#blur)" />
      <path d="M-20 -46 Q0 -70 20 -46" fill="none" {...OL} strokeWidth={5} />
      <rect x={-26} y={-46} width={52} height={78} rx={10} fill="#FFE7A0" {...OL} strokeWidth={5} />
      <path d={`M-9 16 Q-10 -6 0 ${-20 * fl} Q10 -6 9 16 Z`} fill="#FF9A2E" />
      <rect x={-30} y={30} width={60} height={12} rx={5} fill="#6B4423" {...OL} strokeWidth={4} />
    </g>
  );
};

export const Rain: React.FC<{f: number; n?: number; o?: number; w?: number}> = ({f, n = 90, o = 0.35, w = 1920}) => (
  <g opacity={o}>
    {[...Array(n)].map((_, i) => {
      const x = rnd(i, 'rx') * (w + 200) - 100, sp = 26 + rnd(i, 'rs') * 14;
      const y = ((rnd(i, 'ry') * 1300 + f * sp) % 1300) - 120;
      return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 44} stroke="#C9D6E8" strokeWidth={3} strokeLinecap="round" />;
    })}
  </g>
);

// ---------- screen-space UI (DOM)
export const txt = (size: number, color = '#FFFFFF', stroke = 10): React.CSSProperties => ({
  fontFamily: LILITA, fontSize: size, color, WebkitTextStroke: `${stroke}px ${NAVY}`, paintOrder: 'stroke fill',
  textShadow: `0 ${Math.round(stroke * 0.7)}px 0 ${NAVY}`, lineHeight: 1, letterSpacing: 1,
});
export const pillCss = (bg: string, fg: string, size = 40): React.CSSProperties => ({
  fontFamily: LILITA, fontSize: size, letterSpacing: 1.5, padding: `${size * 0.2}px ${size * 0.55}px`, borderRadius: size, background: bg, color: fg,
  border: `5px solid ${NAVY}`, boxShadow: `0 6px 0 ${NAVY}`, whiteSpace: 'nowrap', lineHeight: 1.1,
});

// a small face, for HUD icons and family cards (drawn in a 100x100 box)
export const Face: React.FC<{look: Look; size: number; dead?: number; kid?: boolean}> = ({look, size, dead = 0, kid}) => {
  const skin = look.skin ?? '#F4C9A0', hc = look.headCol ?? '#8E3B2E';
  const g = dead;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{filter: g > 0 ? `grayscale(${g}) brightness(${1 - 0.35 * g})` : undefined, overflow: 'visible'}}>
      {look.head === 'hood' ? <circle cx={50} cy={54} r={42} fill={hc} stroke={NAVY} strokeWidth={4} /> : null}
      {look.head === 'coif' ? <circle cx={50} cy={54} r={41} fill={hc} stroke={NAVY} strokeWidth={4} /> : null}
      <circle cx={50} cy={56} r={kid ? 30 : 33} fill={skin} stroke={NAVY} strokeWidth={4} />
      {look.beard ? <path d="M22 62 Q24 92 50 93 Q76 92 78 62 Q66 76 50 76 Q34 76 22 62 Z" fill={look.beard} stroke={NAVY} strokeWidth={3.5} /> : null}
      {look.head === 'hair' ? <path d="M18 54 Q16 18 50 20 Q84 18 82 54 Q74 34 60 38 Q50 28 40 38 Q26 34 18 54 Z" fill={look.hair ?? '#6A3E24'} stroke={NAVY} strokeWidth={4} /> : null}
      {look.head === 'cap' ? <path d="M17 50 Q16 14 50 14 Q84 14 83 50 Q66 40 50 40 Q34 40 17 50 Z" fill={hc} stroke={NAVY} strokeWidth={4} /> : null}
      {look.head === 'hood' || look.head === 'coif' ? <path d="M15 54 Q14 12 50 12 Q86 12 85 54 Q76 34 50 33 Q24 34 15 54 Z" fill={hc} stroke={NAVY} strokeWidth={4} /> : null}
      {g > 0.5 ? <>
        <path d="M34 56 l10 0 M56 56 l10 0" stroke={NAVY} strokeWidth={4} strokeLinecap="round" />
      </> : <>
        <circle cx={39} cy={56} r={4.5} fill={NAVY} /><circle cx={61} cy={56} r={4.5} fill={NAVY} />
      </>}
      <path d={g > 0.5 ? 'M42 72 h16' : 'M41 70 q9 6 18 0'} fill="none" stroke={NAVY} strokeWidth={3.5} strokeLinecap="round" />
    </svg>
  );
};

// the X that crosses out a family member: two strokes drawn on
export const Cross: React.FC<{p: number; size: number; col?: string}> = ({p, size, col = RED}) => {
  const a = clamp01(p * 2), b = clamp01(p * 2 - 1);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <path d="M14 14 L86 86" stroke={NAVY} strokeWidth={20} strokeLinecap="round" strokeDasharray="102" strokeDashoffset={102 * (1 - a)} />
      <path d="M86 14 L14 86" stroke={NAVY} strokeWidth={20} strokeLinecap="round" strokeDasharray="102" strokeDashoffset={102 * (1 - b)} />
      <path d="M14 14 L86 86" stroke={col} strokeWidth={11} strokeLinecap="round" strokeDasharray="102" strokeDashoffset={102 * (1 - a)} />
      <path d="M86 14 L14 86" stroke={col} strokeWidth={11} strokeLinecap="round" strokeDasharray="102" strokeDashoffset={102 * (1 - b)} />
    </svg>
  );
};

export type Member = {name: string; look: Look; kid?: boolean; dead: number; xp?: number}; // dead: 0..1 (grey), xp: 0..1 cross progress
export type StatChip = {label: string; value: string; flash?: number; col?: string};

const Panel: React.FC<{style: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <div style={{position: 'absolute', background: 'rgba(31,35,64,0.86)', border: '5px solid #FFFFFF', borderRadius: 22, boxShadow: `0 8px 0 ${NAVY}`, ...style}}>{children}</div>
);

// the life HUD, top left: year + age, family, and the stats the episode changes
export const LifeHud: React.FC<{f: number; inAt?: number; year: string; age: string; agePop?: number; family: Member[]; stats: StatChip[]; famPulse?: number}> = ({f, inAt = 0, year, age, agePop = -99, family, stats, famPulse = 0}) => {
  const k = easeOut((f - inAt) / 12);
  if (k <= 0) return null;
  const ak = agePop > 0 && f >= agePop ? pop(f, agePop, 8) : 1;
  return (
    <Panel style={{left: 36, top: 30 - 50 * (1 - k), opacity: k, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 10}}>
      <div style={{display: 'flex', gap: 12, alignItems: 'center'}}>
        <span style={pillCss(GOLD, NAVY, 26)}>{year}</span>
        <span style={{...pillCss('#FFFFFF', NAVY, 26), transform: `scale(${ak})`}}>AGE {age}</span>
      </div>
      <div style={{display: 'flex', gap: 6, alignItems: 'center', transform: `scale(${1 + 0.06 * famPulse})`, transformOrigin: 'left center'}}>
        <span style={{...txt(24, '#FFFFFF', 5), width: 92}}>FAMILY</span>
        {family.map((m) => (
          <div key={m.name} style={{position: 'relative', width: 52, height: 52}}>
            <Face look={m.look} size={52} dead={m.dead} kid={m.kid} />
            {m.xp ? <Cross p={m.xp} size={52} /> : null}
          </div>
        ))}
      </div>
      <div style={{display: 'flex', gap: 8}}>
        {stats.map((st) => {
          const fl = st.flash ?? 0;
          return (
            <div key={st.label} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '6px 12px', borderRadius: 14,
              background: fl > 0 ? `rgba(255,209,46,${0.25 + 0.6 * fl})` : '#0E1028', border: `3px solid rgba(255,255,255,${0.35 + 0.65 * fl})`, transform: `scale(${1 + 0.12 * fl})`, minWidth: 92}}>
              <span style={{fontFamily: LILITA, fontSize: 17, color: 'rgba(255,255,255,0.75)', letterSpacing: 1}}>{st.label}</span>
              <span style={txt(28, st.col ?? '#FFFFFF', 5)}>{st.value}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
};

// year/place tags, top right
export const Tags: React.FC<{f: number; at: number; items: [string, string, string][]; out?: number}> = ({f, at, items, out = 1e9}) => (
  <div style={{position: 'absolute', right: 40, top: 40, display: 'flex', gap: 12}}>
    {items.map(([t, bg, fg], i) => {
      const k = pop(f, at + i * 5, 8) * fadeOut(f, out);
      return k > 0 ? <div key={t} style={{...pillCss(bg, fg, 34), transform: `scale(${k})`}}>{t}</div> : null;
    })}
  </div>
);

// a big rising floater ("−FATHER", "+8d")
export const Floater: React.FC<{f: number; at: number; text: string; x: number; y: number; col?: string; size?: number; rise?: number; hold?: number}> = ({f, at, text, x, y, col = GOLD, size = 72, rise = 60, hold = 26}) => {
  if (f < at || f > at + hold + 12) return null;
  const k = pop(f, at, 7), o = fadeOut(f, at + hold, 12);
  return <div style={{position: 'absolute', left: x, top: y - rise * easeOut((f - at) / (hold + 12)), transform: `translate(-50%,-50%) scale(${k})`, opacity: o, ...txt(size, col, 10), whiteSpace: 'nowrap'}}>{text}</div>;
};

// a rubber stamp slammed on (screen space)
export const Stamp: React.FC<{f: number; at: number; text: string; x: number; y: number; col?: string; rot?: number; size?: number; out?: number}> = ({f, at, text, x, y, col = RED, rot = -8, size = 64, out = 1e9}) => {
  if (f < at) return null;
  const t = (f - at) / 6;
  const sc = t < 1 ? 2.4 - 1.4 * easeOut(t) : 1;
  const o = (t < 1 ? clamp01(t * 1.6) : 1) * fadeOut(f, out, 8);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${sc})`, opacity: o,
      fontFamily: LILITA, fontSize: size, color: col, border: `8px solid ${col}`, borderRadius: 16, padding: '6px 26px', letterSpacing: 3,
      background: 'rgba(255,255,255,0.08)', boxShadow: '0 0 0 4px rgba(31,35,64,0.5)', whiteSpace: 'nowrap', textShadow: `0 3px 0 ${NAVY}`}}>
      {text}
    </div>
  );
};

export const Note: React.FC<{f: number; at: number; text: string; out?: number}> = ({f, at, text, out = 1e9}) => {
  const o = clamp01((f - at) / 10) * fadeOut(f, out, 10);
  return o > 0 ? (
    <div style={{position: 'absolute', left: 40, bottom: 34, opacity: o, fontFamily: LILITA, fontSize: 26, color: '#FFF6E6', background: 'rgba(31,35,64,0.8)', padding: '6px 16px', borderRadius: 12, letterSpacing: 0.5}}>{text}</div>
  ) : null;
};

export const Flash: React.FC<{f: number; at: number; col?: string; max?: number; d?: number}> = ({f, at, col = '#FFFFFF', max = 0.6, d = 10}) => {
  const o = f >= at && f < at + d ? max * (1 - (f - at) / d) : 0;
  return o > 0 ? <AbsoluteFill style={{background: col, opacity: o}} /> : null;
};

// camera: keyframes of [frame, cx, cy, zoom]; eased between them; shake = sum of decaying kicks
export type Key = [number, number, number, number];
export const camAt = (f: number, keys: Key[]) => {
  if (f <= keys[0][0]) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f <= b[0]) {
      if (b[0] === a[0]) return b;
      const t = ease((f - a[0]) / (b[0] - a[0]));
      return [f, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t] as Key;
    }
  }
  return keys[keys.length - 1];
};
export const shakeAt = (f: number, kicks: [number, number][]) => {
  let x = 0, y = 0;
  for (const [at, amp] of kicks) {
    if (f < at || f > at + 14) continue;
    const d = amp * Math.exp(-(f - at) / 4);
    x += Math.sin((f - at) * 2.7) * d;
    y += Math.cos((f - at) * 3.3) * d;
  }
  return [x, y];
};
