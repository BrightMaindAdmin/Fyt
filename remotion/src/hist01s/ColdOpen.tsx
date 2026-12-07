// "The Black Death POV: You Survived": cold open test (Smithfield, March 1349), Comment Quest staging in 16:9.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {VO_LINES} from './vo';
import {
  Bundle, Cross, Digger, Face, Flash, Floater, GOLD, GY, Key, LOOKS, LifeHud, Lantern, Member, NAVY, Note, OL, Person, RED, Rain,
  Stamp, Tags, camAt, clamp01, easeOut, fadeOut, pillCss, pop, rnd, shakeAt, txt,
} from '../hist/cq';
import {LILITA} from '../fonts';

// ---------- timing from the voice
const V = VO_LINES;
const W = (n: number, word: string, k = 0) => {
  const ws = V[n].text.split(' ');
  let seen = 0;
  for (let i = 0; i < ws.length; i++) if (ws[i].toLowerCase().replace(/[^a-z0-9-]/g, '').startsWith(word.toLowerCase())) { if (seen === k) return Math.round(V[n].words[i]); seen++; }
  throw new Error(`no "${word}" in line ${n}`);
};
const T0 = (n: number) => Math.round(V[n].t0);
const T1 = (n: number) => Math.round(V[n].t1);
const TITLE = T1(7) + 14;
export const COLD_FRAMES = TITLE + 120;

// ---------- world
const YOU_X = 520, TR0 = 780, TR1 = 1640, TD = 150; // trench from TR0 to TR1, depth TD
const D1 = {x: 1430, y: GY + TD, s: 0.85, period: 52, offset: 0};
const D2 = {x: 1740, y: GY, s: 0.92, period: 60, offset: 23};

const Sky: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#11132B" /><stop offset="0.7" stopColor="#2A2850" /><stop offset="1" stopColor="#3B3460" /></linearGradient>
      <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="28" /></filter>
    </defs>
    <rect x={-1200} y={-800} width={4400} height={2700} fill="url(#sky)" />
    {[...Array(70)].map((_, i) => {
      const tw = 0.5 + 0.5 * Math.sin(f / 11 + i * 1.7);
      return <circle key={i} cx={-600 + rnd(i, 'sx') * 3200} cy={-300 + rnd(i, 'sy') * 820} r={1.5 + rnd(i, 'sr') * 2.2} fill="#FFFDE8" opacity={0.25 + 0.55 * tw} />;
    })}
    <circle cx={1480} cy={170} r={150} fill="#FFF3C4" opacity={0.08} filter="url(#blur)" />
    <circle cx={1480} cy={170} r={52} fill="#F4EBCB" {...OL} strokeWidth={5} />
    <circle cx={1462} cy={160} r={11} fill="#DCD0A8" /><circle cx={1494} cy={186} r={7} fill="#DCD0A8" />
  </g>
);

// the city behind the walls: roofs, towers, Old St Paul's spire
const City: React.FC = () => {
  const roofs = [...Array(26)].map((_, i) => {
    const x = -500 + i * 115, h = 70 + rnd(i, 'rh') * 90, w = 100 + rnd(i, 'rw') * 30;
    return <path key={i} d={`M${x} 720 L${x} ${720 - h} L${x + w / 2} ${720 - h - 50} L${x + w} ${720 - h} L${x + w} 720 Z`} fill={i % 3 ? '#262850' : '#2C2D58'} stroke="#14152E" strokeWidth={4} strokeLinejoin="round" />;
  });
  return (
    <g>
      {roofs}
      {/* St Paul's */}
      <path d="M360 720 L360 560 L640 560 L640 720 Z" fill="#2E2F5C" stroke="#14152E" strokeWidth={4} />
      <path d="M470 560 L470 430 L530 430 L530 560 Z" fill="#2E2F5C" stroke="#14152E" strokeWidth={4} />
      <path d="M470 432 L500 150 L530 432 Z" fill="#2E2F5C" stroke="#14152E" strokeWidth={4} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={384 + i * 64} y={600} width={18} height={40} rx={9} fill="#F2C46B" opacity={i === 2 ? 0.7 : 0.2} />)}
      {/* bell tower of a parish church */}
      <path d="M1120 720 L1120 520 L1190 520 L1190 720 Z" fill="#2B2C57" stroke="#14152E" strokeWidth={4} />
      <path d="M1112 522 L1155 470 L1198 522 Z" fill="#2B2C57" stroke="#14152E" strokeWidth={4} strokeLinejoin="round" />
      {/* the city wall */}
      <rect x={-800} y={700} width={3600} height={90} fill="#3A3866" stroke="#14152E" strokeWidth={4} />
      {[...Array(52)].map((_, i) => <rect key={i} x={-800 + i * 70} y={684} width={38} height={22} fill="#3A3866" stroke="#14152E" strokeWidth={4} />)}
      {[...Array(52)].map((_, i) => <path key={`b${i}`} d={`M${-780 + i * 70} ${730 + (i % 2) * 22} h40`} stroke="#2C2A55" strokeWidth={4} />)}
      {/* a gate */}
      <path d="M-120 790 L-120 690 Q-60 630 0 690 L0 790 Z" fill="#1A1A38" stroke="#14152E" strokeWidth={4} />
    </g>
  );
};

const Tree: React.FC<{x: number; s?: number}> = ({x, s = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} fill="none" stroke="#1B1830" strokeLinecap="round">
    <path d="M0 0 L4 -260" strokeWidth={30} /><path d="M2 -150 L-70 -250" strokeWidth={16} /><path d="M3 -200 L70 -300" strokeWidth={14} />
    <path d="M-40 -205 L-60 -290" strokeWidth={8} /><path d="M40 -255 L30 -330" strokeWidth={8} /><path d="M4 -255 L-10 -340" strokeWidth={10} />
  </g>
);

const Ground: React.FC = () => (
  <g>
    <rect x={-1200} y={GY} width={4400} height={900} fill="#3B302D" />
    {[...Array(40)].map((_, i) => <ellipse key={i} cx={-900 + rnd(i, 'gx') * 3800} cy={GY + 60 + rnd(i, 'gy') * 300} rx={24 + rnd(i, 'gw') * 30} ry={8} fill="#342A27" />)}
    <path d={`M-1200 ${GY} L${TR0} ${GY} M${TR1} ${GY} L3200 ${GY}`} stroke="#4E5A3A" strokeWidth={26} />
    <path d={`M-1200 ${GY - 12} L${TR0} ${GY - 12} M${TR1} ${GY - 12} L3200 ${GY - 12}`} stroke={NAVY} strokeWidth={6} />
  </g>
);

// the trench in section: earth walls, a row of shrouded bundles, the filled end
const Trench: React.FC<{layer: 'back' | 'front'}> = ({layer}) => layer === 'back' ? (
  <path d={`M${TR0} ${GY - 12} L${TR0 + 20} ${GY + TD} L${TR1 - 20} ${GY + TD} L${TR1} ${GY - 12} Z`} fill="#241B1A" {...OL} />
) : (
  <g>
    {[0, 1, 2, 3, 4].map((i) => <Bundle key={i} x={TR0 + 150 + i * 150} y={GY + TD - 28} w={180} tone={i} flip={i % 2 === 1} rot={(rnd(i, 'br') - 0.5) * 4} />)}
    {/* the filled part: earth heaped over the first bundles */}
    <path d={`M${TR0} ${GY - 12} L${TR0 + 20} ${GY + TD} L${TR0 + 260} ${GY + TD} Q${TR0 + 300} ${GY + 30} ${TR0 + 200} ${GY - 16} Z`} fill="#4A3A33" {...OL} />
  </g>
);

const Mound: React.FC<{x: number}> = ({x}) => (
  <g>
    <path d={`M${x - 150} ${GY - 8} Q${x - 60} ${GY - 120} ${x + 40} ${GY - 110} Q${x + 140} ${GY - 80} ${x + 190} ${GY - 8} Z`} fill="#4A3A33" {...OL} />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={x - 80 + i * 55} cy={GY - 40 - (i % 2) * 30} r={9} fill="#3B2E28" />)}
  </g>
);

// ---------- family
const FAMILY: Omit<Member, 'dead' | 'xp'>[] = [
  {name: 'YOU', look: LOOKS.you}, {name: 'FATHER', look: LOOKS.father}, {name: 'MOTHER', look: LOOKS.mother},
  {name: 'TOM', look: LOOKS.tom, kid: true}, {name: 'AGNES', look: LOOKS.agnes, kid: true},
];
const DIES: Record<string, number> = {FATHER: W(2, 'father') + 4, MOTHER: W(3, 'mother') + 2, TOM: W(4, 'tom') + 2};
const fam = (f: number): Member[] => FAMILY.map((m) => {
  const at = DIES[m.name];
  const xp = at && f >= at ? clamp01((f - at) / 9) : 0;
  return {...m, xp, dead: at && f >= at ? clamp01((f - at - 4) / 10) : 0};
});

// the big family cards (lines 2-4), then they shrink into the HUD
const CARDS_IN = T0(2) - 30, CARDS_OUT = T1(4) + 26;
const FamilyCards: React.FC<{f: number}> = ({f}) => {
  if (f < CARDS_IN || f > CARDS_OUT + 16) return null;
  const out = easeOut((f - CARDS_OUT) / 14);
  return (
    <div style={{position: 'absolute', left: 860, top: 250, display: 'flex', gap: 22, transform: `translate(${-760 * out}px, ${-150 * out}px) scale(${1 - 0.7 * out})`, transformOrigin: 'left top', opacity: 1 - out * out}}>
      {fam(f).map((m, i) => {
        const k = pop(f, CARDS_IN + i * 4, 8);
        const at = DIES[m.name];
        const kick = at && f >= at && f < at + 10 ? 1 + 0.12 * Math.sin(((f - at) / 10) * Math.PI) : 1;
        return (
          <div key={m.name} style={{transform: `scale(${k * kick})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
            background: m.dead > 0.5 ? '#2A2C44' : '#FFF6E6', border: `6px solid ${NAVY}`, borderRadius: 26, padding: '16px 12px 12px', boxShadow: `0 8px 0 ${NAVY}`, width: 168}}>
            <div style={{position: 'relative', width: 130, height: 130}}>
              <Face look={m.look} size={130} dead={m.dead} kid={m.kid} />
              {m.xp ? <Cross p={m.xp} size={130} /> : null}
            </div>
            <div style={{fontFamily: LILITA, fontSize: 32, color: m.dead > 0.5 ? '#8A8CA8' : NAVY, letterSpacing: 1}}>{m.name}</div>
          </div>
        );
      })}
    </div>
  );
};

// the four things about to change (line 6)
const CHANGE: [string, string][] = [['paid', 'PAY'], ['eat', 'FOOD'], ['wear', 'CLOTHES'], ['belong', 'STATUS']];
const ChangeIcon: React.FC<{kind: string}> = ({kind}) => {
  if (kind === 'PAY') return <svg width={96} height={96} viewBox="0 0 100 100"><circle cx={50} cy={50} r={36} fill={GOLD} {...OL} /><circle cx={50} cy={50} r={20} fill="none" stroke="#C99A0E" strokeWidth={6} /><path d="M50 36 v28" stroke="#C99A0E" strokeWidth={6} /></svg>;
  if (kind === 'FOOD') return <svg width={96} height={96} viewBox="0 0 100 100"><path d="M18 58 Q20 28 52 26 Q82 26 84 54 Q80 78 52 80 Q24 80 18 58 Z" fill="#C8643E" {...OL} /><path d="M34 50 Q52 38 70 50" fill="none" stroke="#F2C0A0" strokeWidth={7} strokeLinecap="round" /><rect x={74} y={62} width={22} height={12} rx={6} fill="#F4EBD8" {...OL} strokeWidth={4} /></svg>;
  if (kind === 'CLOTHES') return <svg width={96} height={96} viewBox="0 0 100 100"><path d="M34 18 L22 24 L10 44 L24 52 L28 46 L28 84 L72 84 L72 46 L76 52 L90 44 L78 24 L66 18 Q50 30 34 18 Z" fill="#4F7FA8" {...OL} /></svg>;
  return <svg width={96} height={96} viewBox="0 0 100 100">{[0, 1, 2].map((i) => <rect key={i} x={12 + i * 24} y={36 + (i % 2) * 6} width={34} height={22} rx={11} fill="none" stroke={NAVY} strokeWidth={12} />)}{[0, 1, 2].map((i) => <rect key={i} x={12 + i * 24} y={36 + (i % 2) * 6} width={34} height={22} rx={11} fill="none" stroke="#B8C0CC" strokeWidth={6} />)}</svg>;
};
const ChangeCards: React.FC<{f: number}> = ({f}) => {
  const out = T1(6) + 10;
  if (f < W(6, 'paid') - 4 || f > out + 12) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', gap: 34}}>
      {CHANGE.map(([w, label], i) => {
        const at = W(6, w);
        const k = pop(f, at - 2, 8) * fadeOut(f, out + i * 2, 10);
        const q = f > T1(6) - 20 ? Math.sin((f - at) / 4) * 6 : 0;
        return k > 0 ? (
          <div key={label} style={{transform: `scale(${k}) rotate(${q}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
            background: '#FFF6E6', border: `6px solid ${NAVY}`, borderRadius: 26, padding: '18px 22px 14px', boxShadow: `0 8px 0 ${NAVY}`, width: 190}}>
            <ChangeIcon kind={label} />
            <div style={{fontFamily: LILITA, fontSize: 34, color: NAVY}}>{label}</div>
            <div style={{...txt(40, GOLD, 7), marginTop: -4}}>?</div>
          </div>
        ) : null;
      })}
    </div>
  );
};

// the chronicle nobody wrote you into (line 7)
const Chronicle: React.FC<{f: number}> = ({f}) => {
  const at = W(7, 'nobody') - 4, out = W(7, 'but') - 2;
  if (f < at || f > out + 12) return null;
  const k = easeOut((f - at) / 10) * fadeOut(f, out, 10);
  const rows = ['THE KING', 'THE BISHOP', 'THE MAYOR', 'THE LORD'];
  return (
    <div style={{position: 'absolute', right: 150, top: 230, width: 520, transform: `translateY(${(1 - k) * 60}px) rotate(2deg)`, opacity: k,
      background: '#F1E3C2', border: `6px solid ${NAVY}`, borderRadius: 18, padding: '26px 36px', boxShadow: `0 10px 0 ${NAVY}`}}>
      <div style={{fontFamily: LILITA, fontSize: 36, color: '#7A3B2E', letterSpacing: 2, marginBottom: 14}}>CHRONICLE · 1349</div>
      {rows.map((r, i) => {
        const o = clamp01((f - at - 6 - i * 5) / 6);
        return <div key={r} style={{display: 'flex', justifyContent: 'space-between', fontFamily: LILITA, fontSize: 34, color: NAVY, opacity: o, borderBottom: '3px dashed #B9A47E', padding: '6px 0'}}><span>{r}</span><span style={{color: '#3F8F4E'}}>✓</span></div>;
      })}
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: LILITA, fontSize: 34, color: '#B9A47E', padding: '6px 0', opacity: clamp01((f - W(7, 'someone')) / 6)}}><span>YOU</span><span style={{color: RED}}>✗</span></div>
    </div>
  );
};

// ---------- camera
const KEYS: Key[] = [
  [0, 960, 560, 1.0], [T1(0), 860, 580, 1.12],
  [T0(1) - 1, 860, 580, 1.12], [T0(1), 1230, 660, 1.42], [W(1, 'gravediggers') - 2, 1290, 660, 1.5], [W(1, 'gravediggers'), 1500, 770, 1.8], [T1(1) + 12, 1510, 775, 1.88],
  [T0(2) - 22, 1510, 775, 1.88], [T0(2) - 21, 780, 600, 1.55], [T1(4) + 20, 760, 590, 1.62],
  [T0(5) - 6, 600, 590, 1.65], [T1(5), 540, 560, 2.05],
  [T0(6) - 1, 540, 560, 2.05], [T0(6) + 14, 960, 560, 1.0], [T1(6), 960, 560, 1.04],
  [T0(7) - 1, 960, 560, 1.04], [T0(7), 640, 610, 1.5], [W(7, 'but') - 1, 660, 610, 1.56], [W(7, 'but'), 1100, 640, 1.25], [W(7, 'this') - 1, 1120, 640, 1.3],
  [W(7, 'this'), 960, 560, 1.12], [T1(7) + 30, 960, 600, 0.94],
];
const toScreen = (wx: number, wy: number, c: Key) => [(wx - c[1]) * c[3] + 960, (wy - c[2]) * c[3] + 540];

// ---------- sound
type Cue = [number, string, number];
const spadeCues = (d: {period: number; offset: number}, vol: number, until: number): Cue[] => {
  const out: Cue[] = [];
  for (let c = 0; c * d.period - d.offset < until; c++) {
    const at = Math.round(c * d.period - d.offset + 0.32 * d.period);
    if (at > 0 && at < until) out.push([at, 'el/h_spade', vol]);
  }
  return out;
};
const CUES: Cue[] = [
  [2, 'el/h_bell', 0.45], [W(0, 'smithfield') - 6, 'el/h_pop', 0.35], [W(0, 'smithfield'), 'el/h_pop', 0.3], [50, 'el/whoosh_a', 0.35],
  [T0(1), 'el/whoosh_b', 0.4], [W(1, 'two') - 2, 'el/h_pop', 0.4], [W(1, 'gravediggers'), 'el/whoosh_a', 0.3],
  [T0(2) - 21, 'el/whoosh_b', 0.4], ...[0, 1, 2, 3, 4].map((i) => [CARDS_IN + i * 4, 'el/h_pop', 0.28] as Cue),
  ...Object.values(DIES).flatMap((at) => [[at, 'el/h_cross', 0.55], [at + 2, 'el/h_thud', 0.8]] as Cue[]),
  [CARDS_OUT, 'el/whoosh_a', 0.35],
  [W(5, 'twenty'), 'el/h_ding', 0.45],
  [T0(6) - 1, 'el/whoosh_c', 0.4], ...CHANGE.map(([w]) => [W(6, w) - 2, 'el/h_pop', 0.4] as Cue),
  [T0(7), 'el/whoosh_b', 0.35], [W(7, 'made'), 'el/stamp_ok', 0.6], [W(7, 'nobody') - 4, 'el/h_scroll', 0.6], [W(7, 'happened'), 'el/stamp_ok', 0.6],
  [W(7, 'this') - 2, 'el/whoosh_b', 0.3], [TITLE - 42, 'el/riser', 0.35], [TITLE, 'el/h_title', 0.7], [TITLE + 16, 'el/stamp_ok', 0.55],
  ...spadeCues(D1, 0.32, TITLE), ...spadeCues(D2, 0.22, TITLE),
];

export const ColdOpen: React.FC<{f: number}> = ({f}) => {
  const cam = camAt(f, KEYS);
  const kicks: [number, number][] = [...Object.values(DIES).map((at) => [at + 2, 9] as [number, number]), [W(7, 'made'), 7], [W(7, 'happened'), 7], [TITLE, 12]];
  const [sx, sy] = shakeAt(f, kicks);
  const k = cam[3];
  const youEmo = f < T0(2) ? 'sad' : f < T0(5) ? 'sad' : f < T0(6) ? 'worried' : f < T0(7) ? 'worried' : 'sad';
  const youGaze = f < T0(5) ? 0.55 : f < T0(6) ? 0 : f < T0(7) ? 0.3 : f < W(7, 'this') ? -0.1 : 0.55;
  const tear = f > T0(4) ? ((f - T0(4)) % 70) / 70 : 0;
  const [mxS, myS] = toScreen(YOU_X, GY - 210, cam);
  const [trS, trSy] = toScreen((TR0 + TR1) / 2, GY + 40, cam);
  const counter = Math.round(interpolate(f, [W(1, 'two'), W(1, 'hundred') + 22], [0, 200], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const cOut = T1(1) + 6;
  const ck = pop(f, W(1, 'two') - 2, 8) * fadeOut(f, cOut, 8);
  const statFlash = (w: string) => { const at = W(6, w); return f >= at - 2 && f < at + 26 ? Math.sin(Math.PI * clamp01((f - at + 2) / 28)) : 0; };
  const titleK = f >= TITLE;
  const dim = interpolate(f, [W(7, 'this'), T1(7)], [0, 0.25], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#11132B', overflow: 'hidden'}}>
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <g transform={`translate(${960 + sx} ${540 + sy}) scale(${k}) translate(${-cam[1]} ${-cam[2]})`}>
          <Sky f={f} />
          <g transform={`translate(${(cam[1] - 960) * 0.35} ${(cam[2] - 560) * 0.2})`}><City /></g>
          <Tree x={140} s={1.1} />
          <Tree x={2050} s={0.9} />
          <Ground />
          <Trench layer="back" />
          <Mound x={1860} />
          {/* lantern on a post by you */}
          <rect x={668} y={GY - 340} width={18} height={340} rx={6} fill="#5A3E26" {...OL} strokeWidth={5} />
          <path d={`M677 ${GY - 336} h70`} {...OL} strokeWidth={10} stroke="#5A3E26" />
          <path d={`M677 ${GY - 336} h70`} fill="none" stroke={NAVY} strokeWidth={4} />
          <Lantern x={744} y={GY - 270} f={f} />
          <Person f={f} x={YOU_X} look={LOOKS.you} emo={youEmo} gaze={youGaze} tear={tear} armF={-4} armB={4} seed={2} />
          <Digger f={f} x={D1.x} y={D1.y} s={D1.s} look={LOOKS.digger} period={D1.period} offset={D1.offset} gaze={-0.2} />
          <Trench layer="front" />
          {/* the trench's near lip hides the digger's legs */}
          <path d={`M${TR0 - 40} ${GY + TD - 6} L${TR1 + 40} ${GY + TD - 6} L${TR1 + 40} ${GY + TD + 200} L${TR0 - 40} ${GY + TD + 200} Z`} fill="#3B302D" />
          <path d={`M${TR0 + 20} ${GY + TD} L${TR1 - 20} ${GY + TD}`} stroke={NAVY} strokeWidth={6} />
          <Digger f={f} x={D2.x} y={D2.y} s={D2.s} look={LOOKS.digger2} period={D2.period} offset={D2.offset} dir={-1} gaze={0.2} />
          <Rain f={f} n={80} o={0.22 + dim} w={2600} />
        </g>
      </svg>
      {/* cold grade + lantern warmth */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(8,8,24,0.55) 100%)'}} />
      <AbsoluteFill style={{background: '#0B0C20', opacity: dim}} />

      <Tags f={f} at={W(0, 'march') - 2} items={[['MARCH 1349', GOLD, NAVY], ['SMITHFIELD, LONDON', NAVY, '#FFFFFF']]} out={W(1, 'two') - 6} />
      <div style={{opacity: fadeOut(f, TITLE, 10)}}><LifeHud f={f} inAt={T1(0) - 30} year="1349" age={f >= W(5, 'twenty') ? '23' : '?'} agePop={W(5, 'twenty')} family={fam(f)} famPulse={f > CARDS_OUT && f < CARDS_OUT + 20 ? Math.sin(Math.PI * (f - CARDS_OUT) / 20) : 0}
        stats={[{label: 'PAY', value: '?', flash: statFlash('paid')}, {label: 'FOOD', value: '?', flash: statFlash('eat')}, {label: 'CLOTHES', value: '?', flash: statFlash('wear')}, {label: 'STATUS', value: '?', flash: statFlash('belong')}]} /></div>

      {/* 200+ a day */}
      {ck > 0 ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center'}}>
          <div style={{...pillCss('#FFF6E6', NAVY, 64), transform: `scale(${ck})`, display: 'flex', gap: 18, alignItems: 'baseline'}}>
            <span style={{color: RED}}>{counter}{counter >= 200 ? '+' : ''}</span><span>BURIALS A DAY</span>
          </div>
        </div>
      ) : null}
      <Note f={f} at={W(1, 'two') + 10} out={cOut} text="Robert of Avesbury, a London clerk, c.1350: the new burial ground by Smithfield, Feb–Apr 1349" />

      <FamilyCards f={f} />
      {Object.entries(DIES).map(([name, at]) => <Floater key={name} f={f} at={at + 4} text={`−${name}`} x={860 + FAMILY.findIndex((m) => m.name === name) * 190 + 84} y={560} col="#C9CCE0" size={54} />)}
      <Floater f={f} at={W(5, 'still')} text="STILL ALIVE" x={mxS + 330} y={myS - 120} col={GOLD} size={58} hold={34} />

      <ChangeCards f={f} />
      <Stamp f={f} at={W(7, 'made')} text="MADE UP" x={mxS} y={myS - 40} col="#FFFFFF" rot={-9} out={W(7, 'but') - 2} />
      <Chronicle f={f} />
      <Stamp f={f} at={W(7, 'happened')} text="IT ALL HAPPENED" x={trS} y={trSy - 260} col={GOLD} rot={-5} size={58} out={W(7, 'this') + 10} />

      {/* title */}
      {titleK ? (
        <AbsoluteFill style={{background: `rgba(11,12,32,${0.55 * clamp01((f - TITLE) / 8)})`, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 26}}>
          <div style={{...txt(150, '#FFFFFF', 14), transform: `scale(${pop(f, TITLE, 10)})`, letterSpacing: 3}}>THE BLACK DEATH</div>
          <div style={{...pillCss(GOLD, NAVY, 76), transform: `scale(${pop(f, TITLE + 16, 9)}) rotate(-2deg)`}}>POV: YOU SURVIVED</div>
        </AbsoluteFill>
      ) : null}
      <Flash f={f} at={TITLE} col="#FFFFFF" max={0.35} d={8} />
      <AbsoluteFill style={{background: '#000', opacity: clamp01((f - (COLD_FRAMES - 16)) / 16)}} />
    </AbsoluteFill>
  );
};

export const ColdOpenTest: React.FC = () => (
  <>
    <FrameShell />
    <Audio src={staticFile('hist01s/vo.mp3')} endAt={COLD_FRAMES} />
    <Audio src={staticFile('hist01s/music.mp3')} volume={(fr) => interpolate(fr, [0, 20, COLD_FRAMES - 40, COLD_FRAMES], [0, 0.2, 0.2, 0], {extrapolateRight: 'clamp'})} />
    {[0, 600, 1200].map((at) => <Sequence key={at} from={at} durationInFrames={620}><Audio src={staticFile('sfx/el/h_wind.mp3')} volume={0.3} /></Sequence>)}
    {CUES.map(([at, id, v], i) => <Sequence key={i} from={Math.max(0, at)} durationInFrames={200}><Audio src={staticFile(`sfx/${id}.mp3`)} volume={v} /></Sequence>)}
  </>
);

const FrameShell: React.FC = () => <ColdOpen f={useCurrentFrame()} />;
