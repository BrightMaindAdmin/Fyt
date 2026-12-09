// Comment Quest kit (episode 2 on): hero with gear + expressions, live HUD, speech bubbles with babble,
// choice panel, pickup floaters and a sound list. Everything is a pure function of the frame.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {BLUE, NAVY, RED, RUN, clamp01, ease, easeOut, pop} from './shared';
import {GROUND, OL} from './Doors2D';

export {GROUND, OL};
export const GOLD = '#FFD12E';
const SKIN = '#F4C9A0', TUNIC = '#3E9A5E', TUNIC_D = '#357A4D', STEEL = '#C3CBD8', STEEL_D = '#8D97A8';

// ---------- hero
export type Emo = 'neutral' | 'happy' | 'wow' | 'think' | 'worried' | 'shock' | 'determined';
export type HeroProps = {
  f: number; x: number; y?: number; walk?: boolean; tiptoe?: boolean; look?: number; emo?: Emo; mouth?: number;
  armF?: number; swordRot?: number; sword?: number; armour?: number; suit?: number; sweat?: boolean; jump?: number; scale?: number; opacity?: number;
  fire?: number; // 0..1: the blade turns into the fire sword (orange blade + flickering flames)
  blaster?: number; // 0..1: holds a laser blaster (points along aim degrees, 0 = right)
  aim?: number;
};
// where the held blaster's muzzle is in world space (mirrors Hero's arm + blaster transforms), for firing bolts from it
export const gunTip = (f: number, x: number, armF: number, aim = 0, walk = false, y = GROUND, scale = 1): [number, number] => {
  const bob = walk ? -Math.abs(Math.sin(f * 0.62)) * 10 : Math.sin(f / 7) * 2;
  const r = (d: number) => (d * Math.PI) / 180, A = r(armF), B = r(aim);
  const hx = 52 - 96 * Math.sin(A), hy = -200 + bob + 96 * Math.cos(A); // hand
  const mx = hx + 88 * Math.cos(B) + 5 * Math.sin(B), my = hy + 88 * Math.sin(B) - 5 * Math.cos(B); // muzzle (80,-5) + a little past the tip
  return [x + scale * mx, y + scale * my];
};
export const Hero: React.FC<HeroProps> = ({f, x, y = GROUND, walk = false, tiptoe = false, look = 0, emo = 'neutral', mouth = 0, armF, swordRot, sword = 0, armour = 0, suit = 0, sweat = false, jump = 0, scale = 1, opacity = 1, fire = 0, blaster = 0, aim = 0}) => {
  const ph = f * (tiptoe ? 0.3 : 0.62);
  const swing = walk ? Math.sin(ph) * (tiptoe ? 16 : 28) : 0;
  const bob = (walk ? -Math.abs(Math.sin(ph)) * (tiptoe ? 6 : 10) : Math.sin(f / 7) * 2) - jump - (tiptoe ? 6 : 0);
  const breathe = 1 + 0.018 * Math.sin(f / 7);
  const blink = (f % 83) > 79 && emo !== 'shock' && emo !== 'wow' ? 0.12 : 1;
  const think = emo === 'think';
  const front = armF ?? (think ? -150 : walk ? -swing : -6);
  const eyeR = emo === 'shock' || emo === 'wow' ? 1.25 : 1;
  const pupil = emo === 'shock' ? 6 : 9;
  // brows: [left dy, left tilt, right dy, right tilt]
  const brow = {neutral: [-318, -2, -318, 2], happy: [-324, -4, -324, 4], wow: [-334, -2, -334, 2], think: [-326, -8, -318, 6],
    worried: [-322, 10, -322, -10], shock: [-336, -3, -336, 3], determined: [-312, 10, -312, -10]}[emo];
  const mx = look * 12;
  const mouthEl = mouth > 0
    ? <ellipse cx={mx} cy={-246} rx={15} ry={4 + 14 * mouth} fill="#7A2B2B" {...OL} strokeWidth={4} />
    : emo === 'happy' ? <path d={`M${mx - 22} -252 q22 26 44 0 Z`} fill="#7A2B2B" {...OL} strokeWidth={4} />
    : emo === 'wow' ? <ellipse cx={mx} cy={-244} rx={11} ry={13} fill="#7A2B2B" {...OL} strokeWidth={4} />
    : emo === 'shock' ? <ellipse cx={mx} cy={-242} rx={17} ry={22} fill="#7A2B2B" {...OL} strokeWidth={4} />
    : emo === 'worried' ? <path d={`M${mx - 18} -244 q6 -6 12 0 q6 6 12 0 q6 -6 12 0`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />
    : emo === 'determined' ? <path d={`M${mx - 16} -246 h32`} stroke={NAVY} strokeWidth={6} strokeLinecap="round" />
    : <path d={think ? `M${mx - 12} -244 q12 -6 24 0` : `M${mx - 14} -248 q14 10 28 0`} fill="none" stroke={NAVY} strokeWidth={5} strokeLinecap="round" />;
  const aS = pop(armour > 0 ? 6 * armour : 0, 0, 6) || 0; // armour pops on (armour: 0..1 progress)
  // the king's high-tech suit (ep 8): purple plates, gold trim, cyan glow lines. suit 0..1 = pieces snapping on, legs first
  const sP = (k: number) => (suit > 0 ? pop(clamp01(suit * 1.6 - k * 0.15) * 6, 0, 6) || 0 : 0);
  const glow = 0.75 + 0.25 * Math.sin(f / 4);
  const S1 = '#3B2A6E', S2 = '#5A44A0', S3 = '#7C66C8', SG = '#5FF2FF';
  const arm = (side: number, rot: number, col: string, held: boolean) => (
    <g transform={`translate(${side * 52} -200) rotate(${rot})`}>
      {held && sword > 0 ? (
        <g transform={`translate(0 96) rotate(${(swordRot ?? 30) - rot}) scale(${pop(6 * sword, 0, 6)})`}>
          <rect x={-7} y={-16} width={14} height={36} rx={4} fill="#6B4423" {...OL} strokeWidth={4} />
          <rect x={-30} y={-26} width={60} height={14} rx={6} fill={GOLD} {...OL} strokeWidth={4} />
          {fire > 0.5 ? <circle cx={0} cy={-19} r={7} fill="#E0242B" stroke={NAVY} strokeWidth={3} /> : null}
          {fire > 0.5 ? <FireBlade f={f} len={200} base={-26} w={20} k={1.35} /> : <>
          <path d="M-11 -26 L-11 -180 L0 -204 L11 -180 L11 -26 Z" fill="#E8EEF6" {...OL} strokeWidth={5} />
          <path d="M0 -36 L0 -186" stroke="#AEB8C8" strokeWidth={4} /></>}
        </g>
      ) : null}
      {held && blaster > 0 ? (
        <g transform={`translate(0 96) rotate(${aim - rot}) scale(${pop(6 * blaster, 0, 6)})`}>
          <rect x={44} y={-12} width={34} height={14} rx={5} fill="#9AA6C0" {...OL} strokeWidth={4} />
          <path d="M-22 -24 h62 a12 12 0 0 1 12 12 v14 a8 8 0 0 1 -8 8 h-66 Z" fill="#E8EEF6" {...OL} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-12 -14 h44" stroke={LASER} strokeWidth={6} strokeLinecap="round" />
          <path d="M-14 10 h22 l-6 30 h-20 Z" fill="#5A6280" {...OL} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={80} cy={-5} r={9} fill={LASER} opacity={0.5 + 0.3 * Math.sin(f / 3)} />
        </g>
      ) : null}
      <rect x={-15} y={0} width={30} height={92} rx={15} fill={col} {...OL} />
      {sP(3) > 0 ? <g transform={`translate(0 46) scale(${sP(3)}) translate(0 -46)`}>
        <rect x={-19} y={-4} width={38} height={34} rx={12} fill={S2} {...OL} strokeWidth={4} />
        <path d="M-12 4 h24" stroke={S3} strokeWidth={4} strokeLinecap="round" />
        <rect x={-20} y={40} width={40} height={50} rx={10} fill={S1} {...OL} strokeWidth={4} />
        <path d="M-20 52 h40 M-20 72 h40" stroke={GOLD} strokeWidth={4} />
        <path d="M-8 60 h16" stroke={SG} strokeWidth={5} strokeLinecap="round" opacity={glow} />
      </g> : null}
      {aS > 0 ? <rect x={-17} y={30} width={34} height={36} rx={8} fill={STEEL} {...OL} strokeWidth={4} transform={`scale(${aS})`} /> : null}
      <circle cx={0} cy={96} r={20} fill={sP(3) > 0.5 ? S2 : '#FF9B3D'} {...OL} />
      {sP(3) > 0.5 ? <path d="M-10 90 h20" stroke={SG} strokeWidth={4} strokeLinecap="round" opacity={glow} /> : null}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <ellipse cx={0} cy={4} rx={78 - jump * 0.2} ry={14} fill="#000" opacity={0.25} />
      <g transform={`translate(0 ${bob})`}>
        {arm(-1, walk ? swing : 8, TUNIC_D, false)}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 24} -96) rotate(${s * swing})`}>
            <rect x={-18} y={0} width={36} height={86} rx={16} fill="#4B4A7A" {...OL} />
            <path d="M-24 66 h46 a14 14 0 0 1 14 14 v12 h-60 Z" fill="#6B4423" {...OL} />
            {sP(0) > 0 ? <g transform={`translate(0 50) scale(${sP(0)}) translate(0 -50)`}>
              <rect x={-21} y={2} width={42} height={40} rx={12} fill={S2} {...OL} strokeWidth={4} />
              <path d="M-14 12 h28" stroke={S3} strokeWidth={4} strokeLinecap="round" />
              <circle cx={0} cy={44} r={13} fill={S1} {...OL} strokeWidth={4} /><circle cx={0} cy={44} r={5} fill={SG} opacity={glow} />
              <path d="M-26 62 h48 a16 16 0 0 1 16 16 v14 h-64 Z" fill={S1} {...OL} />
              <path d="M-22 70 h40" stroke={GOLD} strokeWidth={4} /><path d="M-18 82 h52" stroke={SG} strokeWidth={4} opacity={glow} strokeLinecap="round" />
            </g> : null}
          </g>
        ))}
        <g transform={`translate(0 -90) scale(1 ${breathe}) translate(0 90)`}>
          <rect x={-60} y={-215} width={120} height={132} rx={36} fill={TUNIC} {...OL} />
          <path d="M-60 -150 Q0 -128 60 -150" fill="none" stroke="#2E7A49" strokeWidth={5} />
          {sP(1) > 0 ? <g transform={`translate(0 -150) scale(${sP(1)}) translate(0 150)`}>
            <path d="M-64 -206 Q0 -236 64 -206 L60 -104 Q0 -92 -60 -104 Z" fill={S1} {...OL} />
            <path d="M-52 -198 Q0 -222 52 -198 L48 -150 Q0 -138 -48 -150 Z" fill={S2} {...OL} strokeWidth={4} />
            <path d="M-40 -194 Q0 -210 40 -194" stroke={S3} strokeWidth={5} fill="none" strokeLinecap="round" />
            {[0, 1, 2].map((k) => <rect key={k} x={-36 + (k % 2) * 4} y={-144 + k * 13} width={72 - (k % 2) * 8} height={10} rx={5} fill={S2} stroke={NAVY} strokeWidth={3} />)}
            <path d="M-60 -170 L-30 -150 M60 -170 L30 -150" stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
            <circle cx={0} cy={-172} r={30} fill={SG} opacity={0.25 * glow} />
            <circle cx={0} cy={-172} r={19} fill={S1} {...OL} strokeWidth={4} />
            <circle cx={0} cy={-172} r={12} fill={SG} opacity={glow} /><circle cx={-4} cy={-176} r={4} fill="#fff" />
            {[-1, 1].map((d) => <g key={d}>
              <ellipse cx={d * 64} cy={-200} rx={34} ry={26} fill={S2} {...OL} />
              <path d={`M${d * 40} -212 Q${d * 64} -230 ${d * 92} -204`} stroke={GOLD} strokeWidth={5} fill="none" strokeLinecap="round" />
              <path d={`M${d * 48} -196 h${d * 30}`} stroke={SG} strokeWidth={4} opacity={glow} strokeLinecap="round" />
            </g>)}
          </g> : null}
          {aS > 0 ? (
            <g transform={`translate(0 -150) scale(${aS}) translate(0 150)`}>
              <path d="M-62 -205 Q0 -232 62 -205 L58 -128 Q0 -112 -58 -128 Z" fill={STEEL} {...OL} />
              <path d="M-40 -196 Q0 -212 40 -196" fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} />
              <path d="M0 -190 l14 16 l-14 16 l-14 -16 Z" fill={GOLD} {...OL} strokeWidth={4} />
              {[-1, 1].map((s) => <ellipse key={s} cx={s * 62} cy={-196} rx={30} ry={22} fill={STEEL_D} {...OL} />)}
            </g>
          ) : null}
          <rect x={-60} y={-118} width={120} height={20} fill="#6B4423" {...OL} strokeWidth={5} />
          <rect x={-14} y={-121} width={28} height={26} rx={4} fill={GOLD} {...OL} strokeWidth={4} />
          {sP(1) > 0.5 ? <><rect x={-62} y={-120} width={124} height={22} rx={6} fill={S1} {...OL} strokeWidth={4} /><path d="M-50 -109 h100" stroke={SG} strokeWidth={4} strokeDasharray="10 8" opacity={glow} />
            <path d="M0 -124 l14 14 l-14 14 l-14 -14 Z" fill={GOLD} {...OL} strokeWidth={4} /></> : null}
          <g transform={`translate(${look * 6} 0)`}>
            <circle cx={-72} cy={-288} r={16} fill={SKIN} {...OL} />
            <circle cx={72} cy={-288} r={16} fill={SKIN} {...OL} />
            <circle cx={0} cy={-290} r={76} fill={SKIN} {...OL} />
            <path d="M-78 -296 Q-82 -380 0 -372 Q82 -380 78 -296 Q60 -340 30 -330 Q10 -352 -12 -330 Q-46 -346 -78 -296 Z" fill="#6A3E24" {...OL} />
            {sP(2) > 0 ? <g transform={`translate(0 -300) scale(${sP(2)}) translate(0 300)`}>
              <path d="M-90 -262 Q-100 -400 0 -398 Q100 -400 90 -262 L74 -262 Q78 -360 0 -364 Q-78 -360 -74 -262 Z" fill={S1} {...OL} />
              <path d="M-70 -350 Q0 -392 70 -350" stroke={S3} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d="M-16 -398 L0 -430 L16 -398 Z" fill={GOLD} {...OL} strokeWidth={4} />
              <path d="M-80 -330 Q0 -370 80 -330" stroke={GOLD} strokeWidth={5} fill="none" />
              {[-1, 1].map((d) => <g key={d}>
                <circle cx={d * 84} cy={-286} r={24} fill={S2} {...OL} strokeWidth={5} />
                <circle cx={d * 84} cy={-286} r={11} fill={SG} opacity={glow} />
                <path d={`M${d * 96} -300 L${d * 118} -350`} stroke={NAVY} strokeWidth={5} strokeLinecap="round" /><circle cx={d * 118} cy={-354} r={6} fill={SG} stroke={NAVY} strokeWidth={3} />
              </g>)}
              <path d="M-74 -270 Q-60 -250 -40 -246 M74 -270 Q60 -250 40 -246" stroke={S1} strokeWidth={14} strokeLinecap="round" fill="none" />
            </g> : null}
            {aS > 0 ? (
              <g transform={`translate(0 -330) scale(${aS}) translate(0 330)`}>
                <path d="M-84 -300 Q-88 -392 0 -390 Q88 -392 84 -300 Z" fill={STEEL} {...OL} />
                <rect x={-88} y={-312} width={176} height={20} rx={8} fill={STEEL_D} {...OL} strokeWidth={5} />
                <path d="M0 -388 Q30 -440 70 -430 Q40 -410 26 -386 Z" fill={RED} {...OL} strokeWidth={5} />
              </g>
            ) : null}
            {[-1, 1].map((s) => (
              <g key={s} transform={`translate(${s * 28 + look * 14} -285)`}>
                <ellipse rx={17 * eyeR} ry={23 * blink * eyeR} fill="#fff" {...OL} strokeWidth={4} />
                {blink > 0.5 ? <><circle cx={look * 6} cy={3} r={pupil} fill={NAVY} /><circle cx={look * 6 + 3} cy={-1} r={3} fill="#fff" /></> : null}
              </g>
            ))}
            <path d={`M${-46 + look * 12} ${brow[0]} l30 ${brow[1]}`} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
            <path d={`M${16 + look * 12} ${brow[2]} l30 ${brow[3]}`} stroke={NAVY} strokeWidth={7} strokeLinecap="round" />
            {mouthEl}
            {sweat ? <path d={`M88 ${-330 + (f % 30)} q12 20 0 30 q-12 -10 0 -30 Z`} fill="#8FD3FF" {...OL} strokeWidth={4} /> : null}
          </g>
        </g>
        {arm(1, front, TUNIC, true)}
      </g>
    </g>
  );
};


// ---------- the fire sword's blade: wavy, red-to-yellow, flame tongues licking up both edges, embers. Points up from y=base.
export const FireBlade: React.FC<{f: number; len?: number; base?: number; w?: number; k?: number}> = ({f, len = 180, base = -26, w = 15, k = 1}) => {
  const N = 10, pts = [...Array(N + 1)].map((_, i) => { const t = i / N; return [w * (1 - 0.75 * t) + 3 * Math.sin(t * Math.PI * 5), base - len * t * 0.94]; });
  const d = `M${-pts[0][0]} ${pts[0][1]} ` + pts.map(([hw, y]) => `L${-hw} ${y}`).join(' ') + ` L0 ${base - len - 22} ` + [...pts].reverse().map(([hw, y]) => `L${hw} ${y}`).join(' ') + ' Z';
  return (
    <g>
      <defs><linearGradient id="fbGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#C8231B" /><stop offset="0.35" stopColor="#FF7A1A" /><stop offset="0.5" stopColor="#FFF1A8" /><stop offset="0.65" stopColor="#FF7A1A" /><stop offset="1" stopColor="#C8231B" /></linearGradient></defs>
      <ellipse cx={0} cy={base - len / 2} rx={w * 3.6 * k} ry={len * 0.75} fill="#FF6A1A" opacity={0.42 + 0.1 * Math.sin(f / 3)} filter="url(#blur)" />
      {[...Array(9)].map((_, i) => { // flame tongues
        const u = ((f * 1.5 + i * 7.3) % 20) / 20, side = i % 2 ? 1 : -1, t = 0.08 + (i / 9) * 0.85, y = base - len * t - u * 46 * k;
        const fw = (1 - u) * (13 + 6 * Math.sin(i)) * k, fx = side * (w * (1 - 0.75 * t) + 4) + side * u * 10;
        return <path key={i} d={`M${fx - fw} ${y} Q${fx - fw * 0.3} ${y - 40 * (1 - u) * k} ${fx + side * 6} ${y - 62 * (1 - u) * k} Q${fx + fw * 0.4} ${y - 30 * (1 - u) * k} ${fx + fw} ${y} Q${fx} ${y + 10} ${fx - fw} ${y} Z`}
          fill={i % 3 === 0 ? '#FFD23A' : '#FF5A14'} stroke={NAVY} strokeWidth={2.5} opacity={Math.sin(Math.PI * u)} />;
      })}
      <path d={d} fill="url(#fbGrad)" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M0 ${base - 8} L0 ${base - len * 0.9}`} stroke="#FFFDE8" strokeWidth={3} opacity={0.8} />
      {[...Array(6)].map((_, i) => { const u = ((f * 1.2 + i * 13) % 34) / 34;
        return <circle key={`e${i}`} cx={Math.sin(i * 2.3 + f / 6) * w * 2.4} cy={base - len * (0.2 + 0.8 * ((i * 0.37) % 1)) - u * 90} r={(3 + (i % 3)) * k} fill={i % 2 ? '#FFD23A' : '#FF8A2A'} opacity={Math.sin(Math.PI * u)} />; })}
    </g>
  );
};

// ---------- HUD (live): health, level, coins, gear, run + chapter
// shield: magic shield points (bar under HP, max shieldMax); gadgetIcon: what fills the GADGET slot;
// gadgetFull: 0..1 flashes the slot red with "FULL"; run: overrides the RUN counter
export type HudState = {hp: number; coins: number; weapon?: number; armour?: number; gadget?: number; chapter: string; danger?: number; level?: number; levelUp?: number;
  shield?: number; shieldMax?: number; shieldHit?: number; gadgetIcon?: GadgetKind; gadgetFull?: number; run?: number; weaponFire?: number; weaponIcon?: GadgetKind; weaponLabel?: string; armourIcon?: GadgetKind; armourLabel?: string};
export type GadgetKind = 'amulet' | 'key' | 'elixir' | 'firesword' | 'blaster' | 'suit';
export const LASER = '#3FF0FF';
export const ELIXIR = '#FF4F7B';
export const AMULET_BLUE = '#3FA9FF';
// gadget icons in a 24x24 box
export const GadgetIcon: React.FC<{kind: GadgetKind; f?: number}> = ({kind, f = 0}) => kind === 'suit' ? (
  // the king's battle suit (ep 8): purple chest plate, shoulder pads, gold trim and crown, cyan core
  <g>
    <path d="M3 7.5 Q3 4.2 6.6 4.4 L8.6 5.2 L8 11 L3.6 11.2 Z" fill="#5A44A0" stroke={NAVY} strokeWidth={1.1} strokeLinejoin="round" />
    <path d="M21 7.5 Q21 4.2 17.4 4.4 L15.4 5.2 L16 11 L20.4 11.2 Z" fill="#5A44A0" stroke={NAVY} strokeWidth={1.1} strokeLinejoin="round" />
    <path d="M4 8.2 h3.6 M20 8.2 h-3.6" stroke="#5FF2FF" strokeWidth={0.8} strokeLinecap="round" opacity={0.75 + 0.25 * Math.sin(f / 4)} />
    <path d="M7.2 4.6 L10 6.4 L14 6.4 L16.8 4.6 L17 15.5 Q17 20 12 22 Q7 20 7 15.5 Z" fill="#3B2A6E" stroke={NAVY} strokeWidth={1.3} strokeLinejoin="round" />
    <path d="M8.4 7 L10.4 8.2 L13.6 8.2 L15.6 7 L15.8 15.2 Q15.8 18.8 12 20.4 Q8.2 18.8 8.2 15.2 Z" fill="#7C66C8" opacity={0.55} />
    <path d="M7.2 4.6 L10 6.4 L14 6.4 L16.8 4.6" fill="none" stroke={GOLD} strokeWidth={1.1} strokeLinejoin="round" />
    <path d="M9.6 9 L10.4 10.6 L12 9.4 L13.6 10.6 L14.4 9 L14 12 L10 12 Z" fill={GOLD} stroke={NAVY} strokeWidth={0.6} strokeLinejoin="round" />
    <circle cx={12} cy={15} r={2.4 + 0.3 * Math.sin(f / 4)} fill="#5FF2FF" opacity={0.45} />
    <circle cx={12} cy={15} r={1.5} fill="#C8FCFF" stroke={NAVY} strokeWidth={0.7} />
    <path d="M9 18 h6" stroke="#5FF2FF" strokeWidth={0.8} strokeDasharray="1.4 1" strokeLinecap="round" />
    <path d="M8.6 6.6 Q8.4 10 8.8 13" fill="none" stroke="#fff" strokeWidth={0.7} strokeLinecap="round" opacity={0.5} />
  </g>
) : kind === 'blaster' ? (
  <g transform="rotate(-20 12 12)">
    <circle cx={21.4} cy={9.6} r={2.4 + 0.5 * Math.sin(f / 3)} fill={LASER} opacity={0.55} />
    <rect x={14.5} y={8.2} width={7} height={2.8} rx={1.2} fill="#9AA6C0" stroke={NAVY} strokeWidth={1} />
    <path d="M3 6.4 h12.6 a2.4 2.4 0 0 1 2.4 2.4 v3.4 a1.6 1.6 0 0 1 -1.6 1.6 h-13.4 Z" fill="#E8EEF6" stroke={NAVY} strokeWidth={1.2} strokeLinejoin="round" />
    <path d="M4.6 8.2 h9" stroke={LASER} strokeWidth={1.4} strokeLinecap="round" />
    <path d="M5 13.8 h5 l-1.2 7.2 h-4.4 Z" fill="#5A6280" stroke={NAVY} strokeWidth={1.2} strokeLinejoin="round" />
    <circle cx={2.4} cy={9.9} r={1.6} fill="#FF4F7B" stroke={NAVY} strokeWidth={0.9} />
  </g>
) : kind === 'firesword' ? (
  <g transform="rotate(40 12 12)">
    {[0, 1, 2, 3].map((i) => { const u = ((f * 1.4 + i * 5) % 20) / 20, y = 15 - i * 3.2 - u * 3, side = i % 2 ? 1 : -1, w = (1 - u) * 2.2;
      return <path key={i} d={`M${12 + side * 1.6 - w} ${y} Q${12 + side * 2.2} ${y - 4.5 * (1 - u)} ${12 + side * 2.6 + w} ${y} Z`} fill={i % 2 ? '#FFD23A' : '#FF5A14'} stroke={NAVY} strokeWidth={0.5} opacity={Math.sin(Math.PI * u)} />; })}
    <path d="M10.4 17 L10.1 13 L10.7 10 L10.2 7 L10.9 4.4 L12 1.6 L13.1 4.4 L13.8 7 L13.3 10 L13.9 13 L13.6 17 Z" fill="#FF7A1A" stroke={NAVY} strokeWidth={1.1} strokeLinejoin="round" />
    <path d="M12 3.4 L12 16" stroke="#FFF1A8" strokeWidth={1} />
    <rect x={7.6} y={16.6} width={8.8} height={2.1} rx={0.9} fill={GOLD} stroke={NAVY} strokeWidth={1} />
    <circle cx={12} cy={17.65} r={0.9} fill="#E0242B" />
    <rect x={11} y={18.7} width={2} height={3.4} rx={0.8} fill="#6B4423" stroke={NAVY} strokeWidth={1} />
    <circle cx={12} cy={22.6} r={1} fill={GOLD} stroke={NAVY} strokeWidth={0.8} />
  </g>
) : kind === 'elixir' ? (
  <g>
    <rect x={9.6} y={2.4} width={4.8} height={3.6} rx={0.8} fill="#B07A4A" stroke={NAVY} strokeWidth={1.1} />
    <path d="M10.2 6 L10.2 9 Q5 11 5 15.5 Q5 21 12 21 Q19 21 19 15.5 Q19 11 13.8 9 L13.8 6 Z" fill="#E8F4FF" stroke={NAVY} strokeWidth={1.3} strokeLinejoin="round" />
    <path d={`M5.8 ${14 + 0.4 * Math.sin(f / 5)} Q12 ${12.6 - 0.6 * Math.sin(f / 5)} 18.2 ${14 + 0.4 * Math.sin(f / 5)} Q18.6 20.2 12 20.2 Q5.4 20.2 5.8 14 Z`} fill={ELIXIR} />
    <path d="M12 18.2 s-2.6 -1.6 -2.6 -3.2 a1.3 1.3 0 0 1 2.6 -0.6 a1.3 1.3 0 0 1 2.6 0.6 c0 1.6 -2.6 3.2 -2.6 3.2z" fill="#fff" opacity={0.9} />
    <path d="M7.4 12.6 q-0.8 2 0 4" fill="none" stroke="#fff" strokeWidth={0.9} strokeLinecap="round" opacity={0.7} />
  </g>
) : kind === 'amulet' ? (
  <g>
    <path d="M6 3 Q12 9 18 3" fill="none" stroke={GOLD} strokeWidth={1.6} strokeLinecap="round" />
    <path d="M12 8 L17.5 13.5 L12 21 L6.5 13.5 Z" fill={AMULET_BLUE} stroke={NAVY} strokeWidth={1.3} strokeLinejoin="round" />
    <path d="M12 8 L17.5 13.5 L12 21 L6.5 13.5 Z" fill="none" stroke={GOLD} strokeWidth={0.7} strokeLinejoin="round" transform="translate(12 14.5) scale(0.7) translate(-12 -14.5)" />
    <path d="M10.4 11.8 q1.6 -1.4 3.2 0" fill="none" stroke="#fff" strokeWidth={0.9} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(f / 6)} />
  </g>
) : (
  <g transform="rotate(-40 12 12)">
    <circle cx={12} cy={5.5} r={3.8} fill="#EDE6D3" stroke={NAVY} strokeWidth={1.3} />
    <circle cx={10.6} cy={4.8} r={0.9} fill={NAVY} /><circle cx={13.4} cy={4.8} r={0.9} fill={NAVY} />
    <rect x={10.9} y={9} width={2.2} height={11} rx={1} fill="#EDE6D3" stroke={NAVY} strokeWidth={1.1} />
    <path d="M13 16 h3 v1.8 h-3 M13 18.6 h2.2 v1.6 h-2.2" fill="#EDE6D3" stroke={NAVY} strokeWidth={0.9} />
  </g>
);
const Panel: React.FC<{style: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <div style={{position: 'absolute', background: 'rgba(31,35,64,0.82)', border: '5px solid #FFFFFF', borderRadius: 22, boxShadow: `0 8px 0 ${NAVY}`, ...style}}>{children}</div>
);
export const txt = (size: number, color = '#FFFFFF', stroke = 10): React.CSSProperties => ({
  fontFamily: 'Lilita One', fontSize: size, color, WebkitTextStroke: `${stroke}px ${NAVY}`, paintOrder: 'stroke fill',
  textShadow: `0 ${Math.round(stroke * 0.7)}px 0 ${NAVY}`, lineHeight: 1, letterSpacing: 1,
});
const SLOTS: [keyof HudState, string, string, string][] = [
  ['weapon', 'WEAPON', 'M6 18 L16 8 L18 6 L18 8 L16 10 L8 18 Z M5 15 L9 19', 'M5 19 L17 7 L19 5 L19 7 L7 19 Z M4 16 L8 20'],
  ['armour', 'ARMOUR', 'M12 3 L19 6 L19 12 C19 16 16 19 12 21 C8 19 5 16 5 12 L5 6 Z', 'M12 3 L19 6 L19 12 C19 16 16 19 12 21 C8 19 5 16 5 12 L5 6 Z'],
  ['gadget', 'GADGET', 'M8 4 h8 v6 h-8 z M12 10 v4 M7 14 h10 v6 h-10 z', 'M8 4 h8 v6 h-8 z M12 10 v4 M7 14 h10 v6 h-10 z'],
];
export const Hud: React.FC<{f: number; s: HudState; slideIn?: boolean}> = ({f, s, slideIn = false}) => {
  const k = slideIn ? easeOut(f / 10) : 1;
  const cells = 10, full = s.hp / 10;
  const hpCol = s.hp > 50 ? ['#8EF59A', '#3FBF55'] : s.hp > 25 ? ['#FFE07A', '#E0A92E'] : ['#FF8A8A', '#D93A3A'];
  const shake = s.danger ? Math.sin(f * 2.3) * 6 * s.danger : 0;
  return (
    <>
      <Panel style={{left: 40 + shake, top: 150 - 60 * (1 - k), width: 470, padding: '18px 22px', opacity: k}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <svg width={58} height={58} viewBox="0 0 24 24" style={{transform: `scale(${1 + 0.08 * Math.max(0, Math.sin(f / 5)) * (s.hp <= 25 ? 1 : 0)})`}}>
            <path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" fill={RED} stroke="#fff" strokeWidth={2} />
          </svg>
          <div style={{flex: 1, display: 'flex', gap: 5, height: 34, padding: 5, background: '#0E1028', borderRadius: 10}}>
            {[...Array(cells)].map((_, i) => (
              <div key={i} style={{flex: 1, borderRadius: 5, background: `linear-gradient(${hpCol[0]}, ${hpCol[1]})`, opacity: clamp01(full - i) > 0 ? 1 : 0.12,
                transform: `scaleY(${clamp01(full - i) > 0 ? 1 : 0.6})`}} />
            ))}
          </div>
        </div>
        {s.shield !== undefined && (s.shieldMax ?? 30) > 0 ? (() => {
          const sm = s.shieldMax ?? 30, sh = Math.max(0, s.shield), hit = clamp01(s.shieldHit ?? 0);
          return (
            <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, transform: `translateX(${Math.sin(f * 3) * 8 * hit}px)`}}>
              <svg width={58} height={58} viewBox="0 0 24 24">
                <path d="M12 3 L19 6 L19 12 C19 16 16 19 12 21 C8 19 5 16 5 12 L5 6 Z" fill={AMULET_BLUE} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />
              </svg>
              <div style={{flex: 1, height: 30, padding: 5, background: '#0E1028', borderRadius: 10, position: 'relative'}}>
                <div style={{width: `${(100 * sh) / sm}%`, height: '100%', borderRadius: 6, background: `linear-gradient(#BDE6FF, ${AMULET_BLUE})`,
                  boxShadow: `0 0 ${12 + 18 * hit}px ${hit > 0 ? '#FFFFFF' : AMULET_BLUE}`}} />
              </div>
              <span style={{...txt(32, '#BDE6FF', 6), width: 46, textAlign: 'right'}}>{Math.round(sh)}</span>
            </div>
          );
        })() : null}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12}}>
          <span style={{...txt(40, GOLD, 7), display: 'inline-block', transform: `scale(${1 + 0.6 * Math.sin(Math.PI * clamp01(s.levelUp ?? 0))})`}}>LV {s.level ?? 1}</span>
          <span style={txt(34, '#FFFFFF', 6)}>{Math.round(s.hp)}/100</span>
          <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
            <svg width={40} height={40} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10} fill={GOLD} stroke="#fff" strokeWidth={2} /><circle cx={12} cy={12} r={5.5} fill="none" stroke="#C99A0E" strokeWidth={2} /></svg>
            <span style={txt(40, '#FFFFFF', 7)}>{Math.round(s.coins)}</span>
          </span>
        </div>
      </Panel>
      <Panel style={{right: 40 - shake, top: 150 - 60 * (1 - k), padding: '14px 16px', opacity: k, display: 'flex', gap: 12}}>
        {SLOTS.map(([key, name, empty, filled]) => {
          const v = (s[key] as number | undefined) ?? 0; // 0 = empty, 0..1 = popping in, 1 = owned
          const sc = v > 0 ? pop(v * 8, 0, 8) : 1;
          const full = key === 'gadget' ? clamp01(s.gadgetFull ?? 0) : 0;
          const ring = full > 0 ? (Math.sin(f / 3) > 0 ? RED : '#FF9A9A') : GOLD;
          return (
            <div key={name} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, position: 'relative'}}>
              {key === 'weapon' && s.weaponFire ? <div style={{position: 'absolute', left: -14, top: -14, width: 124, height: 124, borderRadius: 24, background: '#FF6A1A', opacity: 0.35 + 0.2 * Math.sin(f / 4), filter: 'blur(16px)'}} /> : null}
              <div style={{width: 96, height: 96, borderRadius: 16, background: key === 'weapon' && s.weaponFire ? '#5A1E14' : v > 0 ? '#3A3270' : '#0E1028',
                border: v > 0 ? `4px solid ${key === 'weapon' && s.weaponFire ? (Math.sin(f / 3) > 0 ? '#FF8A2A' : '#FFD23A') : ring}` : '4px dashed rgba(255,255,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: key === 'weapon' && s.weaponFire ? `0 0 ${22 + 14 * Math.sin(f / 4) + 40 * (1 - clamp01(s.weaponFire))}px #FF7A1A` : v > 0 ? `0 0 ${24 * (1 - clamp01(v * 2 - 1)) + 8 + 20 * full}px ${ring}` : 'none',
                transform: `scale(${sc}) translateX(${Math.sin(f * 2.4) * 6 * full}px)`}}>
                <svg width={(key === 'gadget' && s.gadgetIcon) || (key === 'armour' && s.armourIcon) || (key === 'weapon' && (s.weaponFire || s.weaponIcon)) ? 80 : 58} height={(key === 'gadget' && s.gadgetIcon) || (key === 'armour' && s.armourIcon) || (key === 'weapon' && (s.weaponFire || s.weaponIcon)) ? 80 : 58} viewBox="0 0 24 24" style={{overflow: 'visible'}}>
                  {v > 0
                    ? key === 'weapon' && s.weaponIcon ? <GadgetIcon kind={s.weaponIcon} f={f} />
                    : key === 'weapon' && s.weaponFire ? <GadgetIcon kind="firesword" f={f} />
                    : key === 'gadget' && s.gadgetIcon ? <GadgetIcon kind={s.gadgetIcon} f={f} />
                    : key === 'armour' && s.armourIcon ? <GadgetIcon kind={s.armourIcon} f={f} />
                      : <path d={filled} fill={key === 'weapon' ? (s.weaponFire ? '#FF8A2A' : '#E8EEF6') : STEEL} stroke={NAVY} strokeWidth={1.4} strokeLinejoin="round" />
                    : <path d={empty} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={2} strokeLinejoin="round" />}
                </svg>
              </div>
              {full > 0 ? (
                <div style={{position: 'absolute', top: 30, left: -20, right: -20, display: 'flex', justifyContent: 'center', transform: `rotate(-12deg) scale(${pop(full * 8, 0, 8)})`}}>
                  <span style={{...txt(34, '#FFFFFF', 6), background: RED, border: '4px solid #fff', borderRadius: 12, padding: '4px 10px'}}>FULL</span>
                </div>
              ) : null}
              <span style={{fontFamily: 'Lilita One', fontSize: 22, color: key === 'weapon' && s.weaponFire ? '#FF9A3A' : v > 0 ? GOLD : 'rgba(255,255,255,0.75)', letterSpacing: 1}}>{key === 'weapon' && s.weaponLabel ? s.weaponLabel : key === 'armour' && s.armourLabel && v > 0 ? s.armourLabel : key === 'weapon' && s.weaponFire ? 'FIRE SWORD' : name}</span>
            </div>
          );
        })}
      </Panel>
      <div style={{position: 'absolute', top: 400, width: '100%', display: 'flex', justifyContent: 'center', gap: 16, opacity: k}}>
        <span style={{...txt(40, '#FFFFFF', 7), background: GOLD, border: '4px solid #fff', borderRadius: 40, padding: '8px 26px', boxShadow: `0 6px 0 ${NAVY}`}}>RUN #{s.run ?? RUN}</span>
        <span style={{...txt(40, '#FFFFFF', 7), background: 'rgba(31,35,64,0.82)', border: '4px solid #fff', borderRadius: 40, padding: '8px 26px'}}>{s.chapter}</span>
      </div>
    </>
  );
};

// ---------- speech bubbles: typed at CPS, babble while typing
export const CPS = 22;
// x = speaker (tail points there); bx = bubble centre if different; y = bubble bottom for this line
// right: pin the bubble's right edge at this x (it grows leftward), so the tail always sits under the bubble at x
export type Line = {at: number; text: string; x: number; until?: number; think?: boolean; bx?: number; y?: number; size?: number; right?: number};
const tint = (w: string) => (/^red/i.test(w) ? RED : /^blue/i.test(w) ? BLUE : NAVY);
export const Bubbles: React.FC<{f: number; lines: Line[]; y?: number}> = ({f, lines, y = 780}) => {
  const cur = [...lines].reverse().find((l) => f >= l.at);
  if (!cur || (cur.until !== undefined && f >= cur.until)) return null;
  const shown = Math.floor(((f - cur.at) / 30) * CPS);
  const s = pop(f, cur.at, 5);
  let used = 0;
  return (
    <div style={cur.right !== undefined
      ? {position: 'absolute', right: 1080 - cur.right, width: 840, bottom: 1920 - (cur.y ?? y), display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}
      : {position: 'absolute', left: (cur.bx ?? cur.x) - 420, width: 840, bottom: 1920 - (cur.y ?? y), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{transform: `scale(${s})`, transformOrigin: cur.right !== undefined ? `calc(100% - ${cur.right - cur.x}px) 100%` : '50% 100%', background: '#fff', border: `7px solid ${NAVY}`, borderRadius: cur.think ? 90 : 46,
        padding: '22px 40px', boxShadow: `0 10px 0 ${NAVY}`, maxWidth: 760, textAlign: 'center', fontFamily: 'Lilita One', fontSize: cur.size ?? 78, lineHeight: 1.08}}>
        {cur.text.split(' ').map((w, i) => {
          const vis = Math.max(0, Math.min(w.length, shown - used)); used += w.length + 1;
          return <span key={i} style={{color: tint(w)}}>{w.slice(0, vis)}<span style={{opacity: 0}}>{w.slice(vis)}</span>{' '}</span>;
        })}
      </div>
      {cur.think
        ? <svg width={120} height={70} style={{transform: `scale(${s})`}}><circle cx={70} cy={16} r={13} fill="#fff" stroke={NAVY} strokeWidth={5} /><circle cx={52} cy={50} r={8} fill="#fff" stroke={NAVY} strokeWidth={5} /></svg>
        : <svg width={80} height={56} style={cur.right !== undefined ? {marginTop: -7, marginRight: cur.right - cur.x - 40, transform: `scale(${s})`} : {marginTop: -7, transform: `translateX(${cur.x - (cur.bx ?? cur.x)}px) scale(${s})`}}><path d="M10 0 L40 52 L64 0" fill="#fff" stroke={NAVY} strokeWidth={7} strokeLinejoin="round" /><rect x={14} y={0} width={46} height={7} fill="#fff" /></svg>}
    </div>
  );
};
export const typing = (f: number, lines: Line[]) => {
  const cur = [...lines].reverse().find((l) => f >= l.at);
  if (!cur || cur.think) return 0;
  const end = cur.at + (cur.text.length / CPS) * 30;
  return f < end ? 0.35 + 0.65 * Math.abs(Math.sin((f - cur.at) * 0.9)) : 0;
};
export type Cue = [number, string, number]; // frame, sound path under public/ (no .wav), volume
export const babble = (lines: Line[], voice = 'blip', vol = 0.55): Cue[] => lines.flatMap((l, li) => {
  if (l.think) return [[l.at, 'cyoa/sfx/hmm', 0.6] as Cue];
  const syl = Math.max(1, Math.round(l.text.replace(/[^a-z]/gi, '').length / 2.5));
  const dur = (l.text.length / CPS) * 30;
  return [...Array(syl).keys()].map((k) => [Math.round(l.at + (dur * k) / syl), `cyoa/sfx/${voice}${1 + ((li * 3 + k * 2) % 5)}`, vol] as Cue);
});
export const Sounds: React.FC<{cues: Cue[]}> = ({cues}) => (
  <>{cues.map(([fr, id, v], i) => <Sequence key={i} from={Math.max(0, Math.round(fr))}><Audio src={staticFile(`${id}.wav`)} volume={v} /></Sequence>)}</>
);

// ---------- "+ SWORD" style pickup text that floats up
export const Floater: React.FC<{f: number; at: number; text: string; x: number; y: number; col?: string}> = ({f, at, text, x, y, col = GOLD}) => {
  if (f < at || f > at + 40) return null;
  const t = (f - at) / 40;
  return (
    <div style={{position: 'absolute', left: x - 300, width: 600, top: y - 120 * easeOut(t), textAlign: 'center', opacity: 1 - clamp01((t - 0.6) / 0.4),
      transform: `scale(${pop(f, at, 6)})`}}>
      <span style={txt(76, col, 11)}>{text}</span>
    </div>
  );
};

// ---------- the vote
export const Choice: React.FC<{f: number; at: number; a: [string, string]; b: [string, string]; y?: number; size?: number}> = ({f, at, a, b, y = 1330, size = 96}) => {
  if (f < at) return null;
  const p1 = pop(f, at, 7), p2 = pop(f, at + 4, 7), p3 = pop(f, at + 12, 7);
  const pulse = (side: number) => 1 + 0.05 * Math.max(0, side * Math.sin((f - at) / 9));
  const btn = ([label, col]: [string, string], s: number, p: number) => (
    <div style={{transform: `scale(${s * p})`, background: col, border: '7px solid #fff', borderRadius: 30, padding: `14px ${size < 96 ? 26 : 40}px`, boxShadow: `0 12px 0 ${NAVY}`}}>
      <span style={txt(size, '#FFFFFF', Math.round(size / 8))}>{label}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
      <div style={{display: 'flex', alignItems: 'center', gap: size < 96 ? 16 : 26}}>
        {btn(a, p1, pulse(1))}
        <span style={{...txt(60, '#FFFFFF', 9), transform: `scale(${p1})`}}>or</span>
        {btn(b, p2, pulse(-1))}
      </div>
      <span style={{...txt(56, GOLD, 9), transform: `scale(${p3})`}}>COMMENT TO CHOOSE ⬇</span>
    </div>
  );
};

// ---------- helpers
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// position along keyed moves: [[frame, x], ...] eased between keys
export const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, x1] = keys[i], [f0, x0] = keys[i - 1];
    if (f <= f1) return lerp(x0, x1, ease((f - f0) / Math.max(1, f1 - f0)));
  }
  return keys[keys.length - 1][1];
};
// true while the hero is moving between keys
export const moving = (f: number, keys: [number, number][]) => keys.some((k, i) => i > 0 && f > keys[i - 1][0] && f < k[0] - 2 && k[1] !== keys[i - 1][1]);
export const progress = (f: number, at: number, d: number) => clamp01((f - at) / d);
export const Flash: React.FC<{f: number; at: number; col?: string; max?: number}> = ({f, at, col = '#FFFFFF', max = 0.7}) => {
  const t = (f - at) / 8;
  if (t < 0 || t > 1) return null;
  return <div style={{position: 'absolute', inset: 0, background: col, opacity: max * (1 - t)}} />;
};
