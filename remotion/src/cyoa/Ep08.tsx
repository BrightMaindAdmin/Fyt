// Comment Quest episode 8: THE PALACE (Stefan's story, 8-9 Dec 2026). He goes in on 60 HP (everyone cracked the code: 19).
//   Opening: straight into action (he types 19, the door blasts open) under a hook voiceover for new viewers.
//   Inside, a rebel alien wants the king gone too (viewer idea) and knows where the treasure is. They break into THE KING'S
//   MUSEUM (viewer idea: steal from the king), take the king's battle suit and his gold, fight grunts, drones, a brute and two
//   mechs, and reach the lair: two guns in glass cases. Open one and the other is vaporised (viewer idea). End: A or B?
// New from ep 8: character voices + speech bubbles, a hook voiceover at the start. No vote recap at the start.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame} from 'remotion';
import {NAVY, clamp01, ease, easeOut, pop, useFont} from './shared';
import {GROUND, rnd} from './Doors2D';
import {Bubbles, Cue, Flash, Floater, GOLD, Hero, Hud, HudState, LASER, Line, Sounds, gunTip, lerp, progress, track, txt} from './kit';
import {Defs, SFX, TT, pulse} from './Ep03';
import {Track} from './Ep04';
import {Art7Defs, Boom, EVIL, Grunt, LaserBolt, Planet} from './Ep07Art';
import {Ally, Art8Defs, Barricade, BreakPillar, Brute, CeilingDust, Drone, Exhibits, GlassCase, GoldHoard, ICE, LairGate, Mech, Missile, MuseumDoor, PalaceHall, Pillar, SuitDisplay, Turret, VOLT} from './Ep08Art';
import {VO8} from './vo8lines';

const PURPLE = '#7A3FD0';
const VF = (k: string) => Math.round(VO8[k].dur * 30); // a voice line's length in frames
// =====================================================================================================
// timeline (frame m). v2 (9 Dec): all voices on ElevenLabs v4 at natural speed; "STOP!!" is its own shouted line over a
// freeze frame; the fight is shorter and built on cover (pillar, toppled statue), dives and explosions.
// =====================================================================================================
const HOOK = 40; // the hook line starts after the STOP freeze
// v7 (Stefan, 9 Dec): built from the voice lengths so cuts ripple through. Opening: the door opens on "he dies" and he charges in
// ("Nineteen. Easy." cut); museum: no talking, suit and gold in one fast move.
const T = (() => {
  const grant = HOOK + tAt0('nar_hook', 'One') - 4, k1 = HOOK + 10, k2 = grant - 12, open = grant + 4, enter = grant + 10, hall = enter + 24; // the door opens as "One wrong move" starts
  const allyOut = hall + 6, guard = hall + 12, gShot = hall + 22, gDie = hall + 32, freeze = hall + 34;
  const allyLine = freeze + VF('hero_freeze') + 2, run = allyLine + 4, arrive = run + 40, shot = arrive + 4, boom = shot + 10, museum = boom + 20; // a fast run, one blast, and they're in while the ally is still talking
  const take = museum + 16, suitOn = take + 6, gold = suitOn + 14, goldTake = gold + 10, fight = goldTake + 24;
  const gate = fight + 224, plaque = gate + 36, careful = gate + 54, endVO = careful + VF('ally_careful') + 4;
  return {k1, k2, grant, open, enter, hall, allyOut, guard, gShot, gDie, freeze, allyLine, run, arrive, shot, boom, museum,
    take, suitOn, gold, goldTake, fight, gate, plaque, careful, endVO, card: endVO, len: endVO + 100};
})();
export const CQ08_FRAMES = T.len;

// ---- the fight, in frames r from T.fight and world x (the hall background sits at +FX) ----
const FX = 2900;
const R = {here: 2, bomb: 46, blast: 54, dive1: 48, land1: 68, thud: [98, 112, 126], mechLine: 104, mechs: 142, missile: 146, barBoom: 158, dive2: 152, land2: 174, end: 224};
const MECHS_AT = R.mechLine + tAt0('hero_mechs', 'MECHS'); // the reveal lands on the word
function tAt0(key: string, word: string) { const v = VO8[key], i = v.chars.join('').indexOf(word); return i < 0 ? 0 : Math.round(v.start[i] * 30); }
type FE = {id: string; kind: 'grunt' | 'drone' | 'brute' | 'mech'; x: number; app: number; die: number; s?: number; seed: number};
const FE_: FE[] = [
  {id: 'g1', kind: 'grunt', x: 790, app: 8, die: 24, seed: 0},
  {id: 'g2', kind: 'grunt', x: 900, app: 12, die: 32, seed: 1},
  {id: 'g3', kind: 'grunt', x: 990, app: 16, die: 46, seed: 2},
  {id: 'd1', kind: 'drone', x: 560, app: 30, die: 56, seed: 3},
  {id: 'br', kind: 'brute', x: 1560, app: 68, die: 100, seed: 4},
  {id: 'd2', kind: 'drone', x: 1440, app: 72, die: 90, seed: 5},
  {id: 'm2', kind: 'mech', x: 1650, app: 100, die: 200, s: 0.62, seed: 1},
  {id: 'm1', kind: 'mech', x: 1480, app: 96, die: 190, s: 0.78, seed: 0},
];
const E = (id: string) => FE_.find((e) => e.id === id)!;
const PIL = 430, BAR = 1200, BAR_S = 0.85;
// enemy position (world) at fight frame r
const ePos = (e: FE, r: number): [number, number] => {
  if (e.kind === 'grunt') return [e.x, GROUND - 150];
  if (e.kind === 'drone') {
    if (e.id === 'd1') { const u = easeOut(progress(r, e.app, 14)); return [r < R.bomb ? lerp(1250, 560, u) : 560 + (r - R.bomb) * 10, lerp(-200, 470, u)]; }
    return [e.x, lerp(-200, 560, easeOut(progress(r, e.app, 12)))];
  }
  if (e.kind === 'brute') return [e.x + 340 * (1 - easeOut(progress(r, e.app, 20))), GROUND - 300];
  return [e.x + 560 * (1 - progress(r, e.app, 36)), GROUND - 460 * (e.s ?? 1)];
};
// shots: [fight frame, target id]
const HS: [number, string][] = [[19, 'g1'], [22, 'g1'], [26, 'g2'], [29, 'g2'], [41, 'g3'], [44, 'g3'],
  [77, 'br'], [80, 'd2'], [83, 'br'], [86, 'br'], [89, 'br'], [92, 'br'], [95, 'br'],
  [104, 'm1'], [108, 'm2'], [112, 'm1'], [116, 'm1'], [120, 'm2'], [124, 'm1'], [128, 'm2'], [133, 'm1'], [137, 'm2'], [146, 'm1'], [150, 'm1'],
  [176, 'm1'], [179, 'm1'], [182, 'm1'], [185, 'm1'], [188, 'm1'], [192, 'm2'], [195, 'm2'], [198, 'm2']];
const AS: [number, string][] = [[16, 'g1'], [27, 'g2'], [36, 'g3'], [48, 'd1'], [52, 'd1'], [78, 'd2'], [84, 'd2'], [96, 'br'], [106, 'm1'], [114, 'm2'], [122, 'm1'], [130, 'm2'], [140, 'm1'], [148, 'm2'], [178, 'm1'], [184, 'm1'], [192, 'm2'], [196, 'm2']];
// shrapnel that hits him mid-dive (the suit takes it: armour 50 -> 30)
const SHRAP = [162, 168];
const ARMOUR = 50, ARM_DMG = 10;
// the hero in the fight: world x, crouch (px down, clipped at the floor), lift, roll (deg), arm angle
const heroAt = (r: number) => {
  if (r < R.dive1) {
    const x = track(r, [[0, -100], [12, 380], [18, 380], [21, 540], [30, 540], [33, 380], [38, 380], [41, 540]]);
    return {x, cy: 0, lift: 0, rot: 0, armF: x > 500 ? -95 : -150, walk: r < 12, peek: x > 500};
  }
  if (r < R.land1) { const u = progress(r, R.dive1, R.land1 - R.dive1); return {x: lerp(540, 980, ease(u)), cy: 0, lift: 300 * Math.sin(Math.PI * u), rot: 360 * ease(u), armF: -150, walk: false, peek: false}; }
  if (r < R.dive2) {
    const cy = r < 72 ? 70 : r < 76 ? lerp(70, 0, (r - 72) / 4) : 0;
    return {x: 980, cy, lift: 0, rot: 0, armF: cy < 30 ? -95 : -150, walk: false, peek: cy < 30};
  }
  if (r < R.land2) { const u = progress(r, R.dive2, R.land2 - R.dive2); return {x: lerp(980, 800, ease(u)), cy: 0, lift: 260 * Math.sin(Math.PI * u), rot: -360 * ease(u), armF: -150, walk: false, peek: false}; }
  return {x: 800, cy: 0, lift: 0, rot: 0, armF: -95, walk: false, peek: true};
};
const allyAt = (r: number) => r < 14 ? {x: track(r, [[0, -240], [14, 140]]), walk: true} : r < 58 ? {x: 140, walk: false}
  : r < 72 ? {x: track(r, [[58, 140], [72, 700]]), walk: true} : {x: 700, walk: false};
const fightCam = (r: number) => track(r, [[50, 0], [66, 600]]);

// lip-sync: mouth open on vowels, half on consonants, from the voice line's character timings
const mouthOf = (key: string, at: number, m: number) => {
  const v = VO8[key], t = (m - at) / 30;
  if (t < 0 || t > v.dur) return 0;
  let i = 0; while (i + 1 < v.start.length && v.start[i + 1] <= t) i++;
  const c = (v.chars[i] || '').toLowerCase();
  return /[aeiou]/.test(c) ? 0.75 + 0.25 * Math.sin(m * 1.7) : /[a-z]/.test(c) ? 0.3 : 0;
};
const tAt = (key: string, word: string) => { const v = VO8[key], i = v.chars.join('').indexOf(word); return i < 0 ? 0 : Math.round(v.start[i] * 30); };
const SAY: [string, number][] = [['nar_stop', 0], ['nar_hook', HOOK], ['hero_freeze', T.freeze], ['ally_easy', T.allyLine],
  ['ally_here', T.fight + R.here], ['hero_mechs', T.fight + R.mechLine], ['ally_careful', T.careful], ['nar_end', T.endVO]];
const heroMouth = (m: number) => SAY.filter(([k]) => k.startsWith('hero')).reduce((a, [k, at]) => Math.max(a, mouthOf(k, at, m)), 0);
const allyMouth = (m: number) => SAY.filter(([k]) => k.startsWith('ally')).reduce((a, [k, at]) => Math.max(a, mouthOf(k, at, m)), 0);
const AND_T = tAt('ally_easy', 'and I');
const LINES: Line[] = [
  {at: T.freeze, text: "Don't move!", x: 300, bx: 380, y: 740, size: 70, until: T.freeze + VF('hero_freeze') + 6},
  {at: T.allyLine, text: 'I want the king gone too and I know where he keeps his treasure.', x: 560, bx: 560, y: 885, size: 44, until: Math.min(T.allyLine + VF('ally_easy') + 6, T.museum + 8)},
  {at: T.fight + R.here, text: 'Here they come!', x: 150, bx: 340, y: 700, size: 64, until: T.fight + R.here + VF('ally_here') + 8},
  {at: T.fight + R.mechLine, text: 'They have... MECHS?!', x: 380, bx: 540, y: 560, size: 80, until: T.fight + R.mechLine + VF('hero_mechs') + 12},
  {at: T.careful, text: 'Careful. Open one, and the other gets vaporised.', x: 640, bx: 600, y: 770, size: 48, until: T.careful + VF('ally_careful') + 4},
];

// =====================================================================================================
// overlays
// =====================================================================================================
const Credit: React.FC<{f: number; at: number; until: number; text: string; img?: string; w?: number; top?: number}> = ({f, at, until, text, img, w = 640, top = 1300}) => {
  if (f < at || f > until + 8) return null;
  return (
    <div style={{position: 'absolute', top, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - progress(f, until, 8)}}>
      <div style={{transform: `scale(${pop(f, at, 8)}) rotate(-2deg)`, background: PURPLE, border: '6px solid #fff', borderRadius: 24, padding: '8px 26px', boxShadow: `0 8px 0 ${NAVY}`, zIndex: 2}}>
        <span style={txt(40, '#FFFFFF', 7)}>💡 {text}</span>
      </div>
      {img ? <div style={{marginTop: -6, transform: `scale(${pop(f, at + 4, 8)}) rotate(1.5deg)`, border: `6px solid ${PURPLE}`, borderRadius: 22, overflow: 'hidden', boxShadow: `0 10px 0 ${NAVY}`, background: '#fff'}}>
        <Img src={staticFile(img)} style={{width: w, display: 'block'}} />
      </div> : null}
    </div>
  );
};
// the hook: STOP!! slams in over a frozen, drained frame; then big captions of the narrator's line (sound-off viewers read it)
const HookCaps: React.FC<{m: number}> = ({m}) => {
  if (m > HOOK + VF('nar_hook') + 8) return null;
  const t2 = HOOK + tAt('nar_hook', 'Our'), t3 = HOOK + tAt('nar_hook', 'One');
  const cap = m < t2 ? 0 : m < t3 ? 1 : 2;
  const at = [0, t2, t3][cap];
  if (cap === 0) {
    const slam = m < 5 ? lerp(3.2, 1, ease(m / 5)) : 1 + 0.04 * Math.sin(m / 2);
    const shake = Math.sin(m * 3.1) * 26 * (1 - progress(m, 2, 30));
    return (
      <AbsoluteFill>
        {/* radial speed lines */}
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', opacity: 0.55 * (1 - progress(m, 30, 8))}}>
          {[...Array(28)].map((_, i) => { const a = (i / 28) * Math.PI * 2 + m * 0.02, r0 = 420 + 60 * rnd(i, 3);
            return <path key={i} d={`M${540 + Math.cos(a) * r0} ${900 + Math.sin(a) * r0} L${540 + Math.cos(a - 0.03) * 1400} ${900 + Math.sin(a - 0.03) * 1400} L${540 + Math.cos(a + 0.03) * 1400} ${900 + Math.sin(a + 0.03) * 1400} Z`} fill="#FFFFFF" />; })}
        </svg>
        <div style={{position: 'absolute', top: 690, width: '100%', display: 'flex', justifyContent: 'center', opacity: 1 - progress(m, 34, 6)}}>
          <span style={{...txt(300, '#FF2A3A', 28), textShadow: '0 0 60px #FF2A3A, 0 14px 0 #3A0010', transform: `translate(${shake}px, ${shake * 0.4}px) scale(${slam}) rotate(-5deg)`, display: 'inline-block'}}>STOP!!</span>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <div style={{position: 'absolute', top: 170, width: '100%', display: 'flex', justifyContent: 'center', opacity: 1 - progress(m, HOOK + VF('nar_hook') + 2, 6)}}>
      <div style={{transform: `scale(${pop(m, at, 6)})`, textAlign: 'center', width: 980}}>
        {cap === 1 ? <span style={txt(84, '#FFFFFF', 12)}>OUR HERO NEEDS <span style={{color: GOLD}}>YOUR</span> HELP</span>
          : <span style={txt(84, '#FFFFFF', 12)}>ONE WRONG MOVE AND <span style={{color: '#FF3A4A'}}>HE DIES</span></span>}
      </div>
    </div>
  );
};
const Cracked: React.FC<{m: number}> = ({m}) => {
  const at = HOOK + 2, until = T.grant + 44, ok = m >= T.grant;
  if (m < at || m > until + 8) return null;
  return (
    <div style={{position: 'absolute', top: 1230, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: 1 - progress(m, until, 8)}}>
      <div style={{transform: `scale(${pop(m, at, 8) * (1 + 0.12 * pulse(m, T.grant, 8))}) rotate(-2deg)`, background: ok ? '#2E8A4A' : '#2A1640', border: `7px solid ${ok ? '#fff' : GOLD}`, borderRadius: 26, padding: '10px 32px', boxShadow: `0 8px 0 ${NAVY}`}}>
        <span style={txt(58, ok ? '#FFFFFF' : GOLD, 9)}>{ok ? '✔ YOU CRACKED IT: 19' : 'YOUR CODE: 19'}</span>
      </div>
      <div style={{transform: `scale(${pop(m, at + 5, 8)}) rotate(-1.5deg)`, border: '7px solid #2E8A4A', borderRadius: 22, overflow: 'hidden', background: '#fff', boxShadow: `0 8px 0 ${NAVY}`}}><Img src={staticFile('cyoa/votes/ep7_code_caseoh.png')} style={{width: 760, display: 'block'}} /></div>
      <div style={{transform: `scale(${pop(m, at + 9, 8)}) rotate(1.5deg)`, border: '7px solid #2E8A4A', borderRadius: 22, overflow: 'hidden', background: '#000', boxShadow: `0 8px 0 ${NAVY}`}}><Img src={staticFile('cyoa/votes/ep7_code_eggman.png')} style={{width: 1010, display: 'block'}} /></div>
    </div>
  );
};
// a big location title, so the place reads at a glance (the in-world sign is small)
const PlaceStamp: React.FC<{m: number; at: number; until: number; text: string}> = ({m, at, until, text}) => {
  if (m < at || m > until + 8) return null;
  const sc = m < at + 6 ? lerp(2.2, 1, ease(progress(m, at, 6))) : 1 + 0.02 * Math.sin(m / 5);
  return (
    <div style={{position: 'absolute', top: 1255, width: '100%', display: 'flex', justifyContent: 'center', opacity: 1 - progress(m, until, 8)}}>
      <div style={{transform: `scale(${sc}) rotate(-2deg)`, background: '#2A1640', border: `8px solid ${GOLD}`, borderRadius: 22, padding: '10px 34px', boxShadow: `0 0 40px rgba(255,200,60,0.6), 0 10px 0 ${NAVY}`, display: 'flex', alignItems: 'center', gap: 18}}>
        <span style={txt(54, '#FFFFFF', 8)}>🔒</span><span style={txt(78, '#FFD84A', 11)}>{text}</span>
      </div>
    </div>
  );
};
const EndAsk: React.FC<{m: number}> = ({m}) => {
  if (m < T.card) return null;
  const btn = (icon: string, name: string, col: string, d: number) => (
    <div style={{transform: `scale(${pop(m, T.card + d, 8) * (1 + 0.05 * Math.max(0, Math.sin((m - T.card) / 7 + d)))})`, background: '#140A22', border: `7px solid ${col}`, borderRadius: 28, padding: '12px 22px',
      boxShadow: `0 0 30px ${col}, 0 10px 0 ${NAVY}`, display: 'flex', alignItems: 'center', gap: 14}}>
      <span style={txt(60, col, 8)}>{icon}</span><span style={txt(50, col, 8)}>{name}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
      <span style={{...txt(76, GOLD, 11), transform: `scale(${pop(m, T.card, 8)})`}}>WHICH GUN DOES HE TAKE?</span>
      <div style={{display: 'flex', gap: 20}}>{btn('❄️', 'FREEZE RAY', ICE, 4)}{btn('⚡', 'LIGHTNING GUN', VOLT, 8)}</div>
      <span style={{...txt(62, '#FFFFFF', 9), transform: `scale(${pop(m, T.card + 14, 8) * (1 + 0.03 * Math.sin(m / 6))})`}}>COMMENT THE GUN YOU PICK ⬇</span>
      <span style={{...txt(40, '#FFFFFF', 7), transform: `scale(${pop(m, T.card + 20, 8)})`}}>+ what should happen next</span>
    </div>
  );
};
const Sparks: React.FC<{x: number; y: number; t: number; col?: string}> = ({x, y, t, col = '#FFE8A0'}) => t <= 0 || t >= 1 ? null : (
  <g>{[...Array(9)].map((_, i) => { const a = rnd(i, 7) * Math.PI * 2, d = 20 + 110 * easeOut(t); return <path key={i} d={`M${x + Math.cos(a) * d * 0.5} ${y + Math.sin(a) * d * 0.5} L${x + Math.cos(a) * d} ${y + Math.sin(a) * d}`} stroke={col} strokeWidth={6} strokeLinecap="round" opacity={1 - t} />; })}
    <circle cx={x} cy={y} r={50 * (1 - t)} fill="#FFFFFF" opacity={0.8 * (1 - t)} /></g>
);

// =====================================================================================================
// the shot for frame m
// =====================================================================================================
const Shot: React.FC<{m: number}> = ({m}) => {
  const f = m;
  // ---- opening: the lair door. STOP!! freezes him mid-reach under two laser turrets; then he types 1... 9, the door opens
  if (m < T.hall) {
    const hx = track(m, [[0, 460], [T.enter, 460], [T.hall - 2, 790]]);
    const sc = m > T.enter ? lerp(1, 0.75, progress(m, T.enter, 28)) : 1;
    const op = ease(progress(m, T.open, 12));
    const typed = m < T.k1 ? '_ _' : m < T.k2 ? '1 _' : '1 9';
    const frozen = m < HOOK - 4;
    const push = frozen ? lerp(1.14, 1.08, ease(progress(m, 0, 8))) : 1 + 0.08 * ease(progress(m, HOOK, 120)) * (1 - ease(progress(m, T.grant, 14)));
    const zoom = push + 0.25 * ease(progress(m, T.enter + 8, 20)), cam = 1080;
    const armed = 1 - progress(m, T.grant + 2, 10);
    const press = (k: number) => pulse(m, k, 6);
    const reach = m < T.grant + 4 ? -150 + 6 * Math.sin(m / 1.5) * (m > HOOK ? 1 : 0) + 20 * (press(T.k1) + press(T.k2) + press(T.grant)) : undefined;
    return (
      <AbsoluteFill style={{transform: `scale(${zoom * (1 + 0.04 * pulse(m, T.open, 10))})`, transformOrigin: '600px 960px',
        filter: frozen ? 'grayscale(1) contrast(1.35) brightness(0.75)' : m < HOOK + 6 ? `grayscale(${1 - progress(m, HOOK - 4, 10)})` : undefined}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs /><Art8Defs />
          <Planet f={frozen ? 900 : f + 900} cam={cam} door={0} />
          {/* the doorway: dark inside, red palace light, the panels slide apart */}
          <g>
            <rect x={604} y={GROUND - 426} width={312} height={426} fill="#140A22" />
            <path d={`M604 ${GROUND} L700 ${GROUND - 300} L820 ${GROUND - 300} L916 ${GROUND} Z`} fill="#FF6A8A" opacity={0.25 * op} />
            {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 150 * op} 0)`}>
              <rect x={d < 0 ? 620 : 764} y={GROUND - 410} width={136} height={410} rx={10} fill="#4E5A80" stroke={NAVY} strokeWidth={5} />
              {[0, 1, 2, 3].map((k) => <rect key={k} x={(d < 0 ? 632 : 776)} y={GROUND - 380 + k * 96} width={112} height={18} rx={6} fill="#3A4566" />)}
            </g>)}
            <rect x={590} y={GROUND - 436} width={30} height={436} fill="#2A3450" stroke={NAVY} strokeWidth={6} />
            <rect x={900} y={GROUND - 436} width={30} height={436} fill="#2A3450" stroke={NAVY} strokeWidth={6} />
            {op > 0 && op < 1 ? [...Array(10)].map((_, i) => <circle key={i} cx={760 + (rnd(i, 4) - 0.5) * 400 * op} cy={GROUND - 20 - rnd(i, 5) * 60} r={20 + 30 * op} fill="url(#a7smoke)" opacity={1 - op} />) : null}
          </g>
          {/* the gantry and its two laser turrets, locked on him until the code is right */}
          <rect x={300} y={452} width={760} height={34} rx={8} fill="#3A3C52" stroke={NAVY} strokeWidth={6} />
          <path d="M310 469 H1050" stroke="#5A5E78" strokeWidth={6} />
          {[...Array(11)].map((_, i) => <circle key={i} cx={330 + i * 70} cy={469} r={6} fill="#9AA0B8" stroke={NAVY} strokeWidth={2} />)}
          {[320, 1040].map((sx) => <rect key={sx} x={sx - 12} y={380} width={24} height={80} fill="#2A2C40" stroke={NAVY} strokeWidth={4} />)}
          <path d="M600 486 L620 520 M920 486 L900 520" stroke="#2A2C40" strokeWidth={10} />
          <Turret f={frozen ? 0 : f} x={420} y={478} aim={[hx + 8, GROUND - 300]} on={armed} />
          <Turret f={frozen ? 0 : f + 9} x={990} y={478} aim={[hx - 10, GROUND - 190]} on={armed} flip />
          {/* the code screen */}
          <rect x={652} y={562} width={216} height={126} rx={8} fill={m >= T.grant ? '#2E8A4A' : '#0B1020'} />
          {m < T.grant ? <text x={760} y={590} fontFamily="Lilita One" fontSize={24} fill="#FFD84A" textAnchor="middle" opacity={0.6 + 0.4 * Math.sin(m / 3)}>ENTER CODE</text> : null}
          <text x={760} y={m >= T.grant ? 638 : 668} fontFamily="Lilita One" fontSize={m >= T.grant ? 34 : 70} fill={m >= T.grant ? '#C8FFD0' : LASER} textAnchor="middle">{m >= T.grant ? 'ACCESS GRANTED' : typed}</text>
          {/* the keypad on the door frame, right under his finger */}
          <g transform="translate(590 806)" opacity={1 - op}>
            <rect x={-6} y={-6} width={112} height={168} rx={12} fill="#2A2C40" stroke={NAVY} strokeWidth={5} />
            <rect x={4} y={4} width={92} height={22} rx={5} fill="#0B1020" />
            <text x={50} y={21} fontFamily="Lilita One" fontSize={18} fill={LASER} textAnchor="middle">{typed.replace(/ /g, '')}</text>
            {[...Array(12)].map((_, i) => { const r = Math.floor(i / 3), c = i % 3, lab = ['1','2','3','4','5','6','7','8','9','✱','0','#'][i];
              const hit = (lab === '1' && m >= T.k1 - 1 && m < T.k1 + 7) || (lab === '9' && m >= T.k2 - 1 && m < T.k2 + 7) || (lab === '#' && m >= T.grant - 1 && m < T.grant + 7);
              return <g key={i} transform={`translate(${8 + c * 30} ${34 + r * 30})`}>
                <rect width={26} height={26} rx={5} fill={hit ? '#FFE070' : '#4E5A80'} stroke={NAVY} strokeWidth={2} transform={hit ? 'translate(1 2)' : undefined} />
                <text x={13} y={20} fontFamily="Lilita One" fontSize={17} fill={hit ? NAVY : '#DDE4FF'} textAnchor="middle">{lab}</text></g>; })}
          </g>
          {[T.k1, T.k2].map((k) => m >= k && m < k + 8 ? <rect key={k} x={652} y={562} width={216} height={126} rx={8} fill={LASER} opacity={0.4 * (1 - progress(m, k, 8))} /> : null)}
          {m >= T.grant && m < T.grant + 12 ? <rect x={652} y={562} width={216} height={126} rx={8} fill="#FFFFFF" opacity={0.6 * (1 - progress(m, T.grant, 12))} /> : null}
          {[[T.k1, '1'], [T.k2, '9']].map(([k, d]) => { const u = progress(m, k as number, 16); return m >= (k as number) && u < 1 ?
            <text key={d} x={640 + 30 * u} y={860 - 200 * easeOut(u)} fontFamily="Lilita One" fontSize={150 * (0.6 + 0.6 * easeOut(Math.min(1, u * 3)))} fill="#FFD84A" stroke={NAVY} strokeWidth={8} paintOrder="stroke" textAnchor="middle" opacity={1 - u * u}>{d}</text> : null; })}
          <Hero f={frozen ? 0 : f} x={hx} scale={sc} look={1} emo={m < T.grant ? (m < HOOK ? 'shock' : 'worried') : 'happy'} walk={m > T.enter} blaster={m < T.grant ? 0 : 1} armF={reach}
            sweat={m >= HOOK && m < T.grant} mouth={heroMouth(m)} />
        </svg>
        {frozen ? <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%, rgba(255,0,30,0) 30%, rgba(255,0,30,0.55) 100%)', mixBlendMode: 'multiply'}} /> : null}
        <Flash f={m} at={0} col="#FF2A3A" max={0.7} />
        <Flash f={m} at={HOOK - 4} col="#FFFFFF" max={0.5} />
        <Flash f={m} at={T.hall - 6} col="#FFFFFF" max={0.8} />
      </AbsoluteFill>
    );
  }
  // ---- the palace hall (v6, Stefan 9 Dec: no standing about): the ally runs in chased by a guard, he drops the guard and swings onto
  //      the ally ("Don't move!"); the ally talks while they run to the museum, he drops two more guards on the run, then blasts the door.
  if (m < T.museum) {
    const cam = track(m, [[T.run, 0], [T.arrive, 1330]]);
    const hx = track(m, [[T.hall, -80], [T.hall + 16, 260], [T.run, 260], [T.arrive, 1560]]);
    const ax = track(m, [[T.allyOut, 1300], [T.allyOut + 14, 640], [T.run, 640], [T.arrive + 4, 2160]]);
    const gx = track(m, [[T.guard, 1500], [T.guard + 14, 920]]);
    const moving = (k: number, d: number) => m > k && m < k + d;
    const allyRun = moving(T.allyOut, 14) || moving(T.run, T.arrive - T.run + 4);
    const heroRun = moving(T.hall, 16) || moving(T.run, T.arrive - T.run);
    const RG = [{x: 1000, app: T.run + 10, die: T.run + 22}]; // a guard on the run (world x)
    const LOCKS = [...Array(Math.max(0, Math.floor((T.shot - T.arrive - 6) / 6)))].map((_, k) => T.arrive + 4 + k * 6); // he shoots the padlocks while the ally talks
    const onRunShot = RG.some((r) => m >= r.app + 2 && m < r.die + 4);
    const aimAt = (m >= T.gShot - 4 && m < T.run) || onRunShot || (m >= T.arrive && m < T.boom + 6);
    const hands = m < T.freeze ? 0 : m < T.run ? ease(progress(m, T.freeze, 5)) : 0;
    const firing = m >= T.shot && m < T.boom + 2;
    const g = gunTip(f, hx - cam, -95, 0, heroRun);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs /><Art8Defs />
          <PalaceHall f={f} cam={cam} />
          <g transform={`translate(${-cam} 0)`}>
            <MuseumDoor f={f} x={1850} sign={false} lock={m < T.boom ? 1 : 0} boom={progress(m, T.boom, 22)} open={progress(m, T.boom + 6, 14)} />
            {/* the guard chasing the ally */}
            <g transform={`translate(0 ${m < T.guard + 14 ? -Math.abs(Math.sin(m * 0.6)) * 10 : 0})`}>
              <Grunt x={gx} f={f} up={progress(m, T.guard, 4)} hit={progress(m, T.gDie, 10)} fire={m > T.guard + 4 && m < T.gDie} />
            </g>
            {RG.map((r, i) => <Grunt key={i} x={r.x} f={f} up={progress(m, r.app, 6)} hit={progress(m, r.die, 10)} fire={m > r.app + 6 && m < r.die} />)}
            <Ally f={f} x={ax} dir={allyRun && m > T.run ? -1 : 1} walk={allyRun} hands={hands} aim={m > T.run && m < T.arrive ? 0.5 : 0}
              emo={m < T.allyLine + AND_T ? 'scared' : m < T.arrive ? 'sly' : m < T.boom ? 'serious' : 'happy'} mouth={allyMouth(m)} />
            <Hero f={f} x={hx} look={1} emo={m >= T.boom ? 'happy' : 'determined'} walk={heroRun}
              blaster={1} armF={aimAt ? -95 : undefined} mouth={heroMouth(m)} />
          </g>
          {/* guard misses the ally; he drops the guard */}
          {[0, 1, 2].map((k) => { const s0 = T.guard + 6 + k * 5; if (m < s0 || m > s0 + 8) return null;
            const ty = GROUND - 60 - k * 90; return <g key={`gb${k}`}><LaserBolt from={[gx - cam - 60, GROUND - 150]} to={[ax - cam - 160 - k * 40, ty]} u={(m - s0) / 6} col={EVIL} w={8} /><Sparks x={ax - cam - 160 - k * 40} y={ty} t={progress(m, s0 + 5, 8)} col="#FFB0B0" /></g>; })}
          {[0, 1, 2].map((k) => { const s0 = T.gShot + k * 3; if (m < s0 || m > s0 + 8) return null;
            return <g key={`hs${k}`}><LaserBolt from={g} to={[gx - cam - 20, GROUND - 160 + (k - 1) * 30]} u={(m - s0) / 6} w={12} /><Sparks x={gx - cam - 20} y={GROUND - 160 + (k - 1) * 30} t={progress(m, s0 + 5, 7)} /></g>; })}
          <Sparks x={gx - cam} y={GROUND - 150} t={progress(m, T.gDie - 1, 10)} />
          {/* guards popping up on the run: he drops each without stopping */}
          {RG.map((r, i) => [0, 1, 2].map((k) => { const s0 = r.app + 3 + k * 3; if (m < s0 || m > s0 + 8) return null;
            return <g key={`rg${i}${k}`}><LaserBolt from={g} to={[r.x - cam - 20, GROUND - 160 + (k - 1) * 30]} u={(m - s0) / 6} w={12} /><Sparks x={r.x - cam - 20} y={GROUND - 160 + (k - 1) * 30} t={progress(m, s0 + 5, 7)} /></g>; }))}
          {RG.map((r, i) => <Sparks key={`rk${i}`} x={r.x - cam} y={GROUND - 150} t={progress(m, r.die - 1, 10)} />)}
          {LOCKS.map((s0, k) => { if (m < s0 || m > s0 + 8) return null; const tx = 1850 - cam + ((k * 97) % 240) - 120, ty = GROUND - 420 + ((k * 61) % 300);
            return <g key={`lk${k}`}><LaserBolt from={g} to={[tx, ty]} u={(m - s0) / 5} w={12} /><Sparks x={tx} y={ty} t={progress(m, s0 + 4, 8)} /></g>; })}
          {firing ? [0, 1, 2].map((k) => <LaserBolt key={k} from={g} to={[1850 - cam + (k - 1) * 60, GROUND - 310 + (k - 1) * 40]} u={(m - (T.shot + k * 4)) / 7} w={14} />) : null}
        </svg>
        <Flash f={m} at={T.boom} col="#FFE8A0" max={0.7} />
        <Flash f={m} at={T.museum - 6} col="#FFFFFF" max={0.8} />
      </AbsoluteFill>
    );
  }
  // ---- inside the museum: the suit and the gold
  if (m < T.fight) {
    const hx = track(m, [[T.museum, -80], [T.museum + 18, 300], [T.gold - 4, 300], [T.gold + 10, 640], [T.fight - 11, 640], [T.fight, 1280]]); // runs out right, into the corridor
    const ax = track(m, [[T.museum, -240], [T.museum + 20, 130], [T.fight - 13, 130], [T.fight, 1200]]);
    const whip = progress(m, T.fight - 6, 6); // whip pan out
    const suit = progress(m, T.suitOn, 30);
    return (
      <AbsoluteFill style={whip > 0 ? {transform: `translateX(${-220 * whip * whip}px) scale(${1 + 0.45 * whip})`, filter: `blur(${16 * whip}px)`} : undefined}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs /><Art8Defs />
          <PalaceHall f={f} cam={2600} />
          <rect width={1080} height={1920} fill="#0A0414" opacity={0.55} />
          <g transform="translate(540 1180) scale(0.55) translate(-540 -1180)" opacity={0.7}><Exhibits f={f} x={-80} /><Exhibits f={f} x={980} /></g>
          <SuitDisplay f={f} x={560} take={progress(m, T.take, 26)} />
          <GoldHoard f={f} x={900} s={0.62} take={progress(m, T.goldTake, 22)} />
          {/* suit pieces streaking onto him */}
          {m >= T.take && m < T.suitOn + 24 ? [...Array(6)].map((_, i) => { const u = progress(m, T.take + i * 3, 16);
            return u > 0 && u < 1 ? <path key={i} d={`M${lerp(560, hx, u)} ${lerp(800 - i * 40, GROUND - 200, u)} L${lerp(560, hx, Math.max(0, u - 0.2))} ${lerp(800 - i * 40, GROUND - 200, Math.max(0, u - 0.2))}`} stroke="#5FF2FF" strokeWidth={14} strokeLinecap="round" /> : null; }) : null}
          {suit > 0 && suit < 1 ? <circle cx={hx} cy={GROUND - 200} r={120 + 200 * suit} fill="url(#a8cyan)" opacity={1 - suit} /> : null}
          {/* gold streaming into his pockets */}
          {m >= T.goldTake && m < T.goldTake + 26 ? [...Array(14)].map((_, i) => { const u = progress(m, T.goldTake + i * 1.5, 10);
            return u > 0 && u < 1 ? <ellipse key={i} cx={lerp(900 + (rnd(i, 3) - 0.5) * 240, hx, u)} cy={lerp(GROUND - 80 - rnd(i, 4) * 120, GROUND - 160, u) - 120 * Math.sin(Math.PI * u)} rx={16} ry={8} fill="#FFD84A" stroke="#B87A10" strokeWidth={3} /> : null; }) : null}
          <Ally f={f} x={ax} dir={m >= T.fight - 13 ? 1 : -1} walk={m < T.museum + 20 || m >= T.fight - 13} emo="happy" mouth={allyMouth(m)} />
          <Hero f={f} x={hx} look={1} emo={m >= T.suitOn ? 'happy' : 'wow'} walk={(m > T.museum && m < T.museum + 18) || (m > T.gold - 4 && m < T.gold + 10) || m >= T.fight - 11} blaster={1} suit={suit} mouth={heroMouth(m)} />
        </svg>
        <Flash f={m} at={T.suitOn + 8} col="#5FF2FF" max={0.5} />
      </AbsoluteFill>
    );
  }
  // ---- the fight: cover behind a pillar, a drone bomb blows it in half, he dives to a toppled statue, a brute charges,
  //      the floor shakes, "They have... MECHS?!" (push in on his face, snap out on the word), missiles blow his cover, he dives clear
  //      and they bring both mechs down.
  if (m < T.gate) {
    const r = m - T.fight;
    const cam = fightCam(r);
    const H = heroAt(r), A = allyAt(r);
    const hS = H.x - cam, aS = A.x - cam; // screen x
    const g = gunTip(f, hS, -95, 0, false, GROUND + H.cy);
    const aG: [number, number] = [aS + 124, GROUND - 184];
    const thudK = R.thud.reduce((a, t) => a + pulse(r, t, 10) * (0.5 + 0.12 * R.thud.indexOf(t)), 0);
    const boomK = [R.blast, R.barBoom, R.barBoom + 4, E('m1').die, E('m2').die].reduce((a, t) => a + pulse(r, t, 12), 0) + SHRAP.reduce((a, t) => a + 0.5 * pulse(r, t, 8), 0);
    const shake = thudK * 16 + boomK * 14;
    const zoom = 1;
    const dust = Math.min(1, R.thud.reduce((a, t) => a + (r >= t ? 0.6 * (1 - progress(r, t, 40)) : 0), 0) + (r >= R.thud[0] && r < R.barBoom ? 0.15 : 0));
    const at = (e: FE): [number, number] => { const [x, y] = ePos(e, r); return [x - cam, y]; };
    const live = (e: FE) => r >= e.app && r < e.die + 26;
    const heroEl = (k: number, rr: number, op: number) => { const h = heroAt(rr); return (
      <g key={k} opacity={op} transform={`translate(0 ${-h.lift}) rotate(${h.rot} ${h.x} ${GROUND - 170 + h.cy})`}>
        <Hero f={f} x={h.x} y={GROUND + h.cy} look={1} emo={r >= R.mechLine && r < R.mechLine + 40 ? 'shock' : 'determined'} walk={h.walk} blaster={1} armF={h.armF} suit={1}
          sweat={r >= R.mechLine && r < R.land2} mouth={heroMouth(m)} />
      </g>); };
    const diving = (r >= R.dive1 && r < R.land1) || (r >= R.dive2 && r < R.land2);
    return (
      <AbsoluteFill style={{filter: r < 6 ? `blur(${16 * (1 - r / 6)}px)` : undefined, transform: `translate(${Math.sin(m * 3.3) * shake + (r < 6 ? 220 * (1 - r / 6) ** 2 : 0)}px, ${Math.cos(m * 2.7) * shake * 0.6}px) scale(${zoom * (r < 6 ? 1 + 0.45 * (1 - r / 6) : 1)})`, transformOrigin: `${380}px ${GROUND - 230}px`}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs /><Art8Defs />
          <clipPath id="f8floor"><rect x={-2000} y={-2000} width={9000} height={2000 + GROUND + 4} /></clipPath>
          <PalaceHall f={f} cam={FX + cam} alarm={1 + (r >= R.thud[0] && r < R.missile ? 0.8 : 0)} />
          <g transform={`translate(${-cam} 0)`}>
            {/* enemies, back to front */}
            {FE_.map((e) => { if (!live(e)) return null; const [x, y] = ePos(e, r);
              if (e.kind === 'grunt') return <Grunt key={e.id} x={x} f={f} up={progress(r, e.app, 8)} hit={progress(r, e.die, 10)} fire={r > e.app + 6 && r < e.die} />;
              if (e.kind === 'drone') return <Drone key={e.id} f={f} x={x} y={y} hit={progress(r, e.die, 14)} fire={r > e.app + 10 && r < e.die && e.id === 'd2'} s={0.9} />;
              if (e.kind === 'brute') return <Brute key={e.id} f={f} x={x} walk={r < e.app + 20} hit={progress(r, e.die, 16)} fire={r > e.app + 12 && r < e.die && r % 8 < 4} s={0.85} />;
              return <Mech key={e.id} f={f} x={x} walk={r < e.app + 36} seed={e.seed} s={e.s ?? 1} fire={r >= R.mechs && r < R.barBoom && (r + e.seed * 3) % 8 < 4} boom={progress(r, e.die, 24)} />;
            })}
            {/* the ally */}
            <Ally f={f} x={A.x} dir={-1} walk={A.walk} aim={A.walk ? 0.4 : 1} emo="serious" mouth={allyMouth(m)} />
            {/* the hero (motion ghosts while diving), clipped at the floor so he can crouch behind cover */}
            <g clipPath="url(#f8floor)">
              {diving ? [6, 3].map((d, k) => heroEl(k, r - d, 0.18 + 0.12 * k)) : null}
              {heroEl(9, r, 1)}
            </g>
            {/* cover in front of him */}
            {r < 80 ? <BreakPillar x={PIL} t={progress(r, R.blast, 30)} id="bp1" /> : null}
            <g transform={`translate(${BAR} ${GROUND}) scale(${BAR_S}) translate(${-BAR} ${-GROUND})`}>
              <Barricade f={f} x={BAR} boom={progress(r, R.barBoom, 26)} scorch={clamp01((r - 80) / 30) * 0.8 + clamp01((r - R.mechs) / 10) * 0.6} />
            </g>
          </g>
          {/* the drone's bomb */}
          {r >= R.bomb && r < R.blast ? (() => { const u = progress(r, R.bomb, R.blast - R.bomb), x = lerp(560, PIL + 20, u) - cam, y = lerp(520, GROUND - 480, u * u);
            return <g transform={`translate(${x} ${y}) rotate(${u * 200})`}><circle r={30} fill="#2A2C40" stroke={NAVY} strokeWidth={5} /><path d="M-18 -12 Q-8 -24 8 -22" stroke="#9AA0B8" strokeWidth={6} fill="none" />
              <rect x={-8} y={-42} width={16} height={14} fill="#5A5E78" stroke={NAVY} strokeWidth={3} /><circle cx={0} cy={-48} r={8 + 4 * Math.sin(m * 3)} fill="#FFB04A" /><circle cx={0} cy={-48} r={4} fill="#FFF6C8" /></g>; })() : null}
          {/* hero shots */}
          {HS.map(([s0, id], i) => { const e = E(id); if (r < s0 || r > s0 + 7) return null; const [tx, ty] = at(e);
            return <g key={`h${i}`}><LaserBolt from={g} to={[tx - 30, ty + (i % 3 - 1) * 18]} u={(r - s0) / 6} w={12} /><Sparks x={tx - 30} y={ty + (i % 3 - 1) * 18} t={progress(r, s0 + 5, 7)} /></g>; })}
          {/* ally shots */}
          {AS.map(([s0, id], i) => { const e = E(id); if (r < s0 || r > s0 + 7) return null; const [tx, ty] = at(e);
            return <g key={`a${i}`}><LaserBolt from={aG} to={[tx - 20, ty + 24]} u={(r - s0) / 6} w={9} col="#FFB04A" /><Sparks x={tx - 20} y={ty + 24} t={progress(r, s0 + 5, 7)} col="#FFD08A" /></g>; })}
          {/* kills */}
          {FE_.map((e) => { const [x, y] = at(e); return e.kind === 'mech' ? (r >= e.die ? <g key={`k${e.id}`}><Boom x={x} y={y} t={progress(r, e.die, 22)} s={2.4} seed={e.seed} />{r >= e.die + 4 ? <Boom x={x + 60} y={y + 120} t={progress(r, e.die + 4, 20)} s={1.6} seed={e.seed + 3} /> : null}</g> : null)
            : <Sparks key={`k${e.id}`} x={x} y={y} t={progress(r, e.die - 1, 10)} />; })}
          {/* grunts and the brute shoot at his cover */}
          {FE_.filter((e) => e.kind === 'grunt' || e.kind === 'brute').map((e, i) => [0, 1, 2, 3].map((k) => { const s0 = e.app + 8 + k * 6; if (s0 >= e.die || r < s0 || r > s0 + 9) return null;
            const [sx, sy] = at(e); const coverX = (e.kind === 'brute' ? BAR - 130 : PIL + 64) - cam, ty = GROUND - 140 - rnd(k, i + 2) * (e.kind === 'brute' ? 120 : 420);
            return <g key={`ef${i}${k}`}><LaserBolt from={[sx - 60, sy + 10]} to={[coverX, ty]} u={(r - s0) / 7} col={EVIL} w={8} /><Sparks x={coverX} y={ty} t={progress(r, s0 + 6, 8)} col="#FFB0B0" /></g>; }))}
          {/* the mechs' cannons rake the statue */}
          {FE_.filter((e) => e.kind === 'mech').map((e, i) => [0, 1, 2].map((k) => { const s0 = R.mechs + 1 + k * 4 + i * 2; if (r < s0 || r > s0 + 8) return null;
            const [mx] = at(e), sc = e.s ?? 1, ty = GROUND - 120 - rnd(k, i + 7) * 120;
            return <g key={`mf${i}${k}`}><LaserBolt from={[mx - 236 * sc, GROUND - 540 * sc]} to={[BAR - 100 - cam, ty]} u={(r - s0) / 6} col={EVIL} w={14} /><Sparks x={BAR - 100 - cam} y={ty} t={progress(r, s0 + 5, 8)} col="#FFB0B0" /></g>; }))}
          {/* missiles from mech 1's pod onto the statue */}
          {[0, 1].map((k) => { const s0 = R.missile + k * 4, u = progress(r, s0, 12); if (r < s0 || u >= 1) return null;
            const e = E('m1'), [mx] = at(e), sc = e.s ?? 1, p0: [number, number] = [mx + 110 * sc, GROUND - 600 * sc], p1: [number, number] = [BAR - cam + (k - 0.5) * 80, GROUND - 160], c: [number, number] = [(p0[0] + p1[0]) / 2, p0[1] - 320];
            const q = (t: number, i: 0 | 1) => (1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * c[i] + t * t * p1[i];
            const dx = q(u + 0.02, 0) - q(u, 0), dy = q(u + 0.02, 1) - q(u, 1);
            return <Missile key={`ms${k}`} f={f} x={q(u, 0)} y={q(u, 1)} ang={(Math.atan2(dy, dx) * 180) / Math.PI} />; })}
          {/* explosions: the bomb on the pillar, the missiles on the statue */}
          {r >= R.blast ? <Boom x={PIL - cam} y={GROUND - 480} t={progress(r, R.blast, 22)} s={2.4} seed={2} /> : null}
          {r >= R.barBoom ? <Boom x={BAR - cam - 40} y={GROUND - 170} t={progress(r, R.barBoom, 24)} s={2.6} seed={5} /> : null}
          {r >= R.barBoom + 4 ? <Boom x={BAR - cam + 60} y={GROUND - 110} t={progress(r, R.barBoom + 4, 22)} s={1.8} seed={8} /> : null}
          {/* shrapnel on the suit: BLOCKED */}
          {SHRAP.map((h, k) => { const hh = heroAt(h), hx = hh.x - cam, hy = GROUND - 200 - hh.lift; return <g key={`sh${k}`}>
            <Sparks x={hx} y={hy} t={progress(r, h, 10)} col="#5FF2FF" />
            {r >= h && r < h + 22 ? <text x={hx + 60} y={hy - 140 - 50 * progress(r, h, 22)} textAnchor="middle" fontFamily="Lilita One" fontSize={64} fill="#5FF2FF" stroke={NAVY} strokeWidth={8} paintOrder="stroke" opacity={1 - progress(r, h + 12, 10)}>BLOCKED</text> : null}
          </g>; })}
          <CeilingDust f={f} k={dust} />
        </svg>
        <Flash f={m} at={T.fight + R.blast} col="#FFE8A0" max={0.6} />
        <Flash f={m} at={T.fight + R.barBoom} col="#FFE8A0" max={0.6} />
        <Flash f={m} at={T.fight + E('m1').die} col="#FFE8A0" max={0.5} />
        <Flash f={m} at={T.fight + E('m2').die} col="#FFE8A0" max={0.5} />
      </AbsoluteFill>
    );
  }
  // ---- the lair doors and the two glass cases
  // one continuous run from the fight: they keep their screen spots, the camera pans on through the hall and the lair slides in
  const pan = track(m, [[T.gate, 1700 - (FX + 600 - 3500)], [T.gate + 34, 0]]);
  const hx = track(m, [[T.gate, 800 - 600], [T.gate + 34, 460]]);
  const ax = track(m, [[T.gate, 700 - 600], [T.gate + 38, 640]]);
  const glowA = m >= T.card ? Math.max(0, Math.sin((m - T.card) / 7)) : 0, glowB = m >= T.card ? Math.max(0, -Math.sin((m - T.card) / 7)) : 0;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs /><Art7Defs /><Art8Defs />
        <PalaceHall f={f} cam={5200 - pan} />
        <g transform={`translate(${pan} 0)`}>
        <LairGate f={f} x={540} plaque={progress(m, T.plaque, 14)} />
        <circle cx={220} cy={GROUND - 380} r={200} fill="url(#a8ice)" opacity={0.6 * glowA} />
        <circle cx={860} cy={GROUND - 380} r={200} fill="url(#a8volt)" opacity={0.6 * glowB} />
        <GlassCase f={f} x={220} side="A" s={0.82} />
        <GlassCase f={f} x={860} side="B" s={0.82} />
        </g>
        <Ally f={f} x={ax} dir={m < T.gate + 38 ? -1 : 1} walk={m < T.gate + 38} emo={m >= T.careful ? 'serious' : 'happy'} mouth={allyMouth(m)} s={lerp(1, 0.9, progress(m, T.gate, 38))} />
        <Hero f={f} x={hx} look={m >= T.card ? Math.sin((m - T.card) / 7) : 1} emo={m >= T.careful ? 'worried' : 'wow'} walk={m < T.gate + 34} blaster={1} suit={1} mouth={heroMouth(m)} scale={lerp(1, 0.92, progress(m, T.gate, 34))} />
      </svg>
    </AbsoluteFill>
  );
};

// effects duck under speech so every line is heard (Stefan, 9 Dec: the hook line was buried): narrator x0.3, characters x0.55
const ducked = (cs: Cue[]): Cue[] => cs.map(([t, src, v]) => {
  if (src.startsWith('cyoa/vo8/')) return [t, src, v] as Cue;
  const hit = SAY.filter(([k, at]) => k !== 'nar_stop' && t >= at - 2 && t < at + VF(k)).map(([k]) => (k.startsWith('nar') ? 0.3 : 0.55));
  return [t, src, v * (hit.length ? Math.min(...hit) : 1)] as Cue;
});
const cues = (): Cue[] => [
  ...SAY.map(([k, at]) => [at, `cyoa/vo8/${k}`, 1] as Cue),
  [0, TT('slam'), 1], [0, SFX('mk_thud'), 1], [0, SFX('mk_smash'), 0.6], [HOOK - 4, TT('whoosh'), 0.5], [HOOK + 4, SFX('engine'), 0.25], [T.grant + 2, SFX('creak'), 0.5], [T.k1, SFX('blip1'), 0.7], [T.k2, SFX('blip2'), 0.7], [T.grant, SFX('mk_unlock'), 0.8], [T.open, TT('whoosh'), 0.7], [T.open + 2, SFX('clank'), 0.5],
  [T.hall - 6, TT('whoosh'), 0.6], [T.allyOut, TT('whoosh'), 0.5], ...[0, 1, 2].map((k) => [T.guard + 6 + k * 5, SFX('laser'), 0.35] as Cue), ...[0, 1, 2].map((k) => [T.gShot + k * 3, SFX('laser'), 0.5] as Cue), [T.gDie, SFX('zap'), 0.6], [T.freeze - 2, SFX('clink'), 0.6],
  [T.run, TT('whoosh'), 0.5], ...[T.run + 10].flatMap((a) => [[a, TT('pop'), 0.4], ...[0, 1, 2].map((k) => [a + 3 + k * 3, SFX('laser'), 0.4]), [a + 12, SFX('zap'), 0.55]] as Cue[]),
  ...[...Array(Math.max(0, Math.floor((T.shot - T.arrive - 6) / 6)))].flatMap((_, k) => [[T.arrive + 4 + k * 6, SFX('laser'), 0.4], [T.arrive + 8 + k * 6, SFX('clink'), 0.35]] as Cue[]),
  ...[0, 1, 2].map((k) => [T.shot + k * 4, SFX('laser'), 0.6] as Cue), [T.boom, SFX('smash'), 0.9], [T.boom + 2, SFX('collapse'), 0.6], [T.boom + 4, SFX('rattle'), 0.5],
  [T.museum - 6, TT('whoosh'), 0.5], [T.museum + 2, TT('sparkle'), 0.4], [T.take, SFX('magic'), 0.7], [T.suitOn + 8, SFX('shield'), 0.8], [T.suitOn + 20, SFX('levelup'), 0.6],
  ...[...Array(10)].map((_, k) => [T.goldTake + k * 2, SFX('coin'), 0.35] as Cue), [T.goldTake + 22, TT('sparkle'), 0.5],
  [T.fight - 6, TT('whoosh'), 0.7], [T.fight + 2, SFX('alarm'), 0.45], [T.fight + 30, SFX('alarm'), 0.3],
  ...HS.map(([s0]) => [T.fight + s0, SFX('laser'), 0.3] as Cue), ...AS.map(([s0]) => [T.fight + s0, SFX('laser'), 0.22] as Cue),
  ...FE_.filter((e) => e.kind !== 'mech').map((e) => [T.fight + e.die, SFX('zap'), 0.55] as Cue),
  ...FE_.filter((e) => e.kind === 'drone').map((e) => [T.fight + e.app, TT('whoosh'), 0.35] as Cue),
  [T.fight + 70, SFX('roar'), 0.6],
  [T.fight + R.bomb, SFX('fallwhistle'), 0.5], [T.fight + R.dive1, TT('whoosh'), 0.6], [T.fight + R.blast, SFX('smash'), 1], [T.fight + R.blast + 3, SFX('crack'), 0.7], [T.fight + R.blast + 10, SFX('collapse'), 0.7],
  ...R.thud.map((t, k) => [T.fight + t, SFX('mk_thud'), 0.55 + 0.11 * k] as Cue),
  [T.fight + R.mechs + 6, SFX('mk_roar'), 0.35],
  ...[0, 1, 2].map((k) => [T.fight + R.mechs + 1 + k * 4, SFX('laser'), 0.25] as Cue),
  [T.fight + R.missile, TT('whoosh'), 0.25], [T.fight + R.missile + 4, TT('whoosh'), 0.2], [T.fight + R.dive2, TT('whoosh'), 0.6],
  [T.fight + R.barBoom, SFX('smash'), 1], [T.fight + R.barBoom + 4, SFX('collapse'), 0.8],
  ...SHRAP.map((h) => [T.fight + h, SFX('shieldhit'), 0.9] as Cue),
  ...FE_.filter((e) => e.kind === 'mech').flatMap((e) => [[T.fight + e.die, SFX('smash'), 1], [T.fight + e.die + 3, SFX('collapse'), 0.6]] as Cue[]),
  [T.gate - 6, TT('whoosh'), 0.6], [T.plaque + 10, TT('slam'), 0.7], [T.card, TT('pop'), 0.7], [T.card + 4, TT('pop'), 0.6], [T.card + 8, TT('pop'), 0.6], [T.card + 14, TT('sparkle'), 0.5],
];

export const CQ08Palace: React.FC = () => {
  const m = useCurrentFrame();
  const ready = useFont();
  const suitOn = m >= T.suitOn + 14;
  const coins = Math.round(500 * ease(progress(m, T.goldTake, 22)));
  const hud: HudState = {
    hp: 60, coins, level: 1, run: 2,
    weapon: 1, weaponIcon: 'blaster', weaponLabel: 'BLASTER',
    armour: suitOn ? Math.min(1, (m - T.suitOn - 14) / 8) : 0, armourIcon: 'suit', armourLabel: 'BATTLE SUIT',
    shield: suitOn ? ARMOUR - ARM_DMG * SHRAP.filter((h) => m >= T.fight + h).length : undefined, shieldMax: suitOn ? ARMOUR : undefined,
    shieldHit: SHRAP.reduce((a, h) => a + pulse(m, T.fight + h, 10), 0),
    chapter: m < T.museum ? 'CHAPTER 2 · THE PALACE' : m < T.fight ? 'CHAPTER 2 · THE MUSEUM' : m < T.gate + 20 ? 'CHAPTER 2 · THE FIGHT' : 'CHAPTER 2 · THE LAIR',
  };
  const hudOn = m >= HOOK + VF('nar_hook') + 8; // after the hook caption clears the top
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Shot m={m} />
      {ready && hudOn ? <div style={{opacity: progress(m, HOOK + VF('nar_hook') + 8, 8)}}><Hud f={m} s={hud} /></div> : null}
      {ready ? <>
        <Bubbles f={m} lines={LINES} />
        <HookCaps m={m} />
        <Cracked m={m} />
        <Floater f={m} at={T.suitOn + 6} text="+ KING'S BATTLE SUIT" x={540} y={1360} col="#5FF2FF" />
        <Floater f={m} at={T.goldTake + 2} text="+500 GOLD" x={540} y={1580} />
        <Credit f={m} at={Math.max(T.freeze + 4, HOOK + VF('nar_hook') + 58)} until={T.allyLine + AND_T + 20} text="NEW ALLY: YOUR IDEA" img="cyoa/votes/ep7_idea_zzz.png" w={700} />
        <Credit f={m} at={T.allyLine + AND_T + 26} until={T.take} text="ROB THE KING: YOUR IDEA" img="cyoa/votes/ep7_idea_eggman.png" w={760} />
        <Credit f={m} at={T.gate + 30} until={T.card - 4} text="TWO WEAPONS: YOUR IDEA" img="cyoa/votes/ep7_idea_caseoh.png" w={700} />
        <EndAsk m={m} />
      </> : null}
      <Sounds cues={ducked(cues())} />
      <Audio src={staticFile('cyoa/danger.wav')} volume={(fr) => 0.22 * Math.min(progress(fr, HOOK - 4, 10), 1 - progress(fr, T.len - 14, 14)) * ((fr >= HOOK && fr < HOOK + VF('nar_hook') + 4) || (fr >= T.endVO && fr < T.endVO + VF('nar_end')) ? 0.5 : 1)
       } />
    </AbsoluteFill>
  );
};
