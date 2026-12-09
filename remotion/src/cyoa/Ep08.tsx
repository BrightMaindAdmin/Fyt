// Comment Quest episode 8: THE PALACE (Stefan's story, 8-9 Dec 2026). He goes in on 60 HP (everyone cracked the code: 19).
//   Opening: straight into action (he types 19, the door blasts open) under a hook voiceover for new viewers.
//   Inside, a rebel alien wants the king gone too (viewer idea) and knows where the treasure is. They break into THE KING'S
//   MUSEUM (viewer idea: steal from the king), take the king's battle suit and his gold, fight grunts, drones, a brute and two
//   mechs, and reach the lair: two guns in glass cases. Open one and the other is vaporised (viewer idea). End: A or B?
// New from ep 8: character voices + speech bubbles, a hook voiceover at the start. No vote recap at the start.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {NAVY, clamp01, ease, easeOut, pop, useFont} from './shared';
import {GROUND, rnd} from './Doors2D';
import {Bubbles, Cue, Flash, Floater, GOLD, Hero, Hud, HudState, LASER, Line, Sounds, gunTip, lerp, progress, track, txt} from './kit';
import {Defs, SFX, TT, pulse} from './Ep03';
import {Track} from './Ep04';
import {Art7Defs, Boom, EVIL, Grunt, LaserBolt, Planet} from './Ep07Art';
import {Ally, Art8Defs, Brute, Drone, Exhibits, GlassCase, GoldHoard, ICE, LairGate, Mech, MuseumDoor, PalaceHall, Pillar, SuitDisplay, VOLT} from './Ep08Art';
import {VO8} from './vo8lines';

const PURPLE = '#7A3FD0';
const VF = (k: string) => Math.round(VO8[k].dur * 30); // a voice line's length in frames
// =====================================================================================================
// timeline (frame m)
// =====================================================================================================
const T = {
  k1: 8, k2: 16, grant: 24, open: 30, line19: 88, enter: 118, hall: 146,
  allyOut: 172, freeze: 178, allyLine: 204, walk: 388, never: 418, watch: 478, shot: 506, boom: 516, museum: 540,
  armour: 568, take: 620, suitOn: 626, gold: 664, goldTake: 690, fight: 720, here: 722, stop: 925, mechs: 922, mechLine: 928,
  gate: 1050, plaque: 1072, careful: 1090, endVO: 1206, card: 1206, len: 1300,
};
export const CQ08_FRAMES = T.len;
// the fight: the camera runs right at 7 px a frame until the mechs arrive
const camFight = (m: number) => Math.max(0, Math.min(m, T.stop) - T.fight) * 7;
type En = {kind: 'grunt' | 'drone' | 'brute' | 'mech'; die: number; sx: number; y?: number; app: number; seed: number; s?: number; base?: number};
const EN: En[] = [
  {kind: 'grunt', die: 748, sx: 760, app: 722, seed: 0},
  {kind: 'grunt', die: 766, sx: 880, app: 734, seed: 1},
  {kind: 'grunt', die: 786, sx: 720, app: 752, seed: 2},
  {kind: 'drone', die: 812, sx: 800, y: 700, app: 782, seed: 3},
  {kind: 'drone', die: 828, sx: 620, y: 560, app: 790, seed: 4},
  {kind: 'drone', die: 846, sx: 900, y: 780, app: 800, seed: 5},
  {kind: 'brute', die: 906, sx: 780, app: 850, seed: 6},
  {kind: 'mech', die: 1002, sx: 760, app: 920, seed: 0, s: 0.8},
  {kind: 'mech', die: 1030, sx: 980, app: 932, seed: 1, s: 0.66},
];
const wx = (e: En) => camFight(e.die) + e.sx;
const aimY = (e: En) => e.kind === 'drone' ? (e.y ?? 700) : e.kind === 'brute' ? GROUND - 300 : e.kind === 'mech' ? GROUND - 460 * (e.s ?? 1) : GROUND - 150;
// hero shots: every 5 frames, at the nearest live enemy
const HSHOTS = [...Array(64)].map((_, k) => T.fight + 6 + k * 5).filter((s) => s < 1034 && !(s > T.mechLine - 2 && s < T.mechLine + 30));
const target = (s: number) => EN.find((e) => s >= e.app + 4 && s + 6 <= e.die + 2 && (e.kind !== 'mech' || s >= e.app + 30));
// mech shots that hit him (the suit takes it: armour 50 -> 20)
const MECH_HITS = [968, 980, 992];
const ARMOUR = 50, ARM_DMG = 10;

// lip-sync: mouth open on vowels, half on consonants, from the voice line's character timings
const mouthOf = (key: string, at: number, m: number) => {
  const v = VO8[key], t = (m - at) / 30;
  if (t < 0 || t > v.dur) return 0;
  let i = 0; while (i + 1 < v.start.length && v.start[i + 1] <= t) i++;
  const c = (v.chars[i] || '').toLowerCase();
  return /[aeiou]/.test(c) ? 0.75 + 0.25 * Math.sin(m * 1.7) : /[a-z]/.test(c) ? 0.3 : 0;
};
const tAt = (key: string, word: string) => { const v = VO8[key], i = v.chars.join('').indexOf(word); return i < 0 ? 0 : Math.round(v.start[i] * 30); };
const SAY: [string, number][] = [['nar_hook', 0], ['hero_19', T.line19], ['hero_freeze', T.freeze], ['ally_easy', T.allyLine], ['ally_never', T.never], ['hero_watch', T.watch],
  ['hero_armour', T.armour], ['hero_gold', T.gold], ['ally_here', T.here], ['hero_mechs', T.mechLine], ['ally_careful', T.careful], ['nar_end', T.endVO]];
const heroMouth = (m: number) => SAY.filter(([k]) => k.startsWith('hero')).reduce((a, [k, at]) => Math.max(a, mouthOf(k, at, m)), 0);
const allyMouth = (m: number) => SAY.filter(([k]) => k.startsWith('ally')).reduce((a, [k, at]) => Math.max(a, mouthOf(k, at, m)), 0);
const AND_T = tAt('ally_easy', 'and I');
const LINES: Line[] = [
  {at: T.line19, text: 'Nineteen. Easy.', x: 460, bx: 470, y: 740, size: 64, until: T.line19 + VF('hero_19') + 8},
  {at: T.freeze, text: "Don't move!", x: 300, bx: 380, y: 740, size: 70, until: T.freeze + VF('hero_freeze') + 6},
  {at: T.allyLine, text: 'Easy, human! I want the king gone too...', x: 640, bx: 560, y: 700, size: 56, until: T.allyLine + AND_T},
  {at: T.allyLine + AND_T, text: '...and I know where he keeps his treasure.', x: 640, bx: 560, y: 700, size: 56, until: T.allyLine + VF('ally_easy') + 8},
  {at: T.never, text: "Nobody's ever got in.", x: 730, bx: 660, y: 700, size: 60, until: T.never + VF('ally_never') + 4},
  {at: T.watch, text: 'Watch me.', x: 230, bx: 330, y: 740, size: 70, until: T.watch + VF('hero_watch') + 6},
  {at: T.armour, text: 'Now THAT is armour.', x: 300, bx: 400, y: 740, size: 64, until: T.armour + VF('hero_armour') + 6},
  {at: T.gold, text: "And we're taking that.", x: 520, bx: 520, y: 740, size: 60, until: T.gold + VF('hero_gold') + 10},
  {at: T.here, text: 'Here they come!', x: 150, bx: 340, y: 720, size: 64, until: T.here + VF('ally_here') + 8},
  {at: T.mechLine, text: 'They have MECHS?!', x: 300, bx: 400, y: 740, size: 70, until: T.mechLine + VF('hero_mechs') + 10},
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
// the hook: big captions of the narrator's line (sound-off viewers read it)
const HookCaps: React.FC<{m: number}> = ({m}) => {
  if (m > 96) return null;
  const t2 = tAt('nar_hook', 'Our'), t3 = tAt('nar_hook', 'One');
  const cap = m < t2 ? 0 : m < t3 ? 1 : 2;
  const at = [0, t2, t3][cap];
  const shake = cap === 0 ? Math.sin(m * 2.7) * 10 * (1 - progress(m, 0, 14)) : 0;
  return (
    <div style={{position: 'absolute', top: cap === 0 ? 760 : 1330, width: '100%', display: 'flex', justifyContent: 'center', opacity: 1 - progress(m, 90, 6)}}>
      {cap === 0 ? <span style={{...txt(230, '#FF3A4A', 22), transform: `translate(${shake}px, 0) scale(${m < 1 ? 1.15 : pop(m, 0, 5)}) rotate(-4deg)`}}>STOP!</span>
        : <div style={{transform: `scale(${pop(m, at, 6)})`, textAlign: 'center', width: 980}}>
          {cap === 1 ? <span style={txt(84, '#FFFFFF', 12)}>OUR HERO NEEDS <span style={{color: GOLD}}>YOUR</span> HELP</span>
            : <span style={txt(84, '#FFFFFF', 12)}>ONE WRONG MOVE AND <span style={{color: '#FF3A4A'}}>HE DIES</span></span>}
        </div>}
    </div>
  );
};
const Cracked: React.FC<{m: number}> = ({m}) => {
  const at = T.grant + 6, until = T.hall - 4;
  if (m < at || m > until + 8) return null;
  return (
    <div style={{position: 'absolute', top: 1500, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: 1 - progress(m, until, 8)}}>
      <div style={{transform: `scale(${pop(m, at, 8)}) rotate(-2deg)`, background: '#2E8A4A', border: '6px solid #fff', borderRadius: 24, padding: '8px 26px', boxShadow: `0 8px 0 ${NAVY}`}}>
        <span style={txt(42, '#FFFFFF', 7)}>✔ YOU CRACKED IT: 19</span>
      </div>
      <div style={{display: 'flex', gap: 14, alignItems: 'flex-start'}}>
        <div style={{transform: `scale(${pop(m, at + 5, 8)}) rotate(-2deg)`, border: '5px solid #2E8A4A', borderRadius: 18, overflow: 'hidden', background: '#fff'}}><Img src={staticFile('cyoa/votes/ep7_code_caseoh.png')} style={{width: 330, display: 'block'}} /></div>
        <div style={{transform: `scale(${pop(m, at + 9, 8)}) rotate(2deg)`, border: '5px solid #2E8A4A', borderRadius: 18, overflow: 'hidden', background: '#000'}}><Img src={staticFile('cyoa/votes/ep7_code_eggman.png')} style={{width: 560, display: 'block'}} /></div>
      </div>
    </div>
  );
};
const EndAsk: React.FC<{m: number}> = ({m}) => {
  if (m < T.card) return null;
  const btn = (letter: string, name: string, col: string, d: number) => (
    <div style={{transform: `scale(${pop(m, T.card + d, 8) * (1 + 0.05 * Math.max(0, Math.sin((m - T.card) / 7 + d)))})`, background: '#140A22', border: `7px solid ${col}`, borderRadius: 28, padding: '12px 22px',
      boxShadow: `0 0 30px ${col}, 0 10px 0 ${NAVY}`, display: 'flex', alignItems: 'center', gap: 14}}>
      <span style={{...txt(84, col, 10)}}>{letter}</span><span style={txt(44, '#FFFFFF', 7)}>{name}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', top: 1300, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24}}>
      <span style={{...txt(76, GOLD, 11), transform: `scale(${pop(m, T.card, 8)})`}}>WHICH GUN DOES HE TAKE?</span>
      <div style={{display: 'flex', gap: 20}}>{btn('A', 'FREEZE RAY', ICE, 4)}{btn('B', 'LIGHTNING GUN', VOLT, 8)}</div>
      <span style={{...txt(62, '#FFFFFF', 9), transform: `scale(${pop(m, T.card + 14, 8) * (1 + 0.03 * Math.sin(m / 6))})`}}>COMMENT A OR B ⬇</span>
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
  // ---- opening: the lair door, he types 19, the door blasts open, he goes in
  if (m < T.hall) {
    const hx = track(m, [[0, 460], [T.enter, 460], [T.hall - 2, 790]]);
    const sc = m > T.enter ? lerp(1, 0.75, progress(m, T.enter, 28)) : 1;
    const op = ease(progress(m, T.open, 12));
    const typed = m < T.k1 ? '' : m < T.k2 ? '1' : '19';
    const zoom = 1 + 0.25 * ease(progress(m, T.enter + 8, 20)), cam = 1080;
    return (
      <AbsoluteFill style={{transform: `scale(${zoom * (1 + 0.04 * pulse(m, T.open, 10))})`, transformOrigin: '760px 960px'}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs /><Art8Defs />
          <Planet f={f + 900} cam={cam} door={0} />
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
          {/* the code screen */}
          <rect x={652} y={562} width={216} height={126} rx={8} fill={m >= T.grant ? '#2E8A4A' : '#0B1020'} />
          <text x={760} y={648} fontFamily="Lilita One" fontSize={m >= T.grant ? 34 : 72} fill={m >= T.grant ? '#C8FFD0' : LASER} textAnchor="middle">{m >= T.grant ? 'ACCESS GRANTED' : typed}</text>
          {m >= T.grant && m < T.grant + 12 ? <rect x={652} y={562} width={216} height={126} rx={8} fill="#FFFFFF" opacity={0.6 * (1 - progress(m, T.grant, 12))} /> : null}
          <Hero f={f} x={hx} scale={sc} look={1} emo={m < T.grant ? 'determined' : 'happy'} walk={m > T.enter} blaster={1} armF={m < T.grant + 4 ? -150 + 14 * Math.abs(Math.sin(m / 2)) : undefined}
            mouth={heroMouth(m)} />
        </svg>
        <Flash f={m} at={T.hall - 6} col="#FFFFFF" max={0.8} />
      </AbsoluteFill>
    );
  }
  // ---- the palace hall: the ally, then the museum door
  if (m < T.museum) {
    const cam = track(m, [[T.walk, 0], [T.walk + 30, 1330]]);
    const hx = track(m, [[T.hall, -80], [T.hall + 24, 260], [T.walk, 260], [T.walk + 30, 1560]]);
    const ax = track(m, [[T.allyOut, 800], [T.allyOut + 12, 640], [T.walk, 640], [T.walk + 30, 2060]]);
    const push = 1 + 0.06 * ease(progress(m, T.allyLine, 90)) * (1 - ease(progress(m, T.walk - 6, 10)));
    const aimAlly = m >= T.freeze && m < T.walk;
    const hands = m < T.allyOut + 8 ? 0 : m < T.allyLine + AND_T ? 1 : 1 - progress(m, T.allyLine + AND_T, 8);
    const firing = m >= T.shot && m < T.boom + 2;
    const g = gunTip(f, hx - cam, -95, 0, false);
    return (
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '450px 1000px'}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs /><Art8Defs />
          <PalaceHall f={f} cam={cam} />
          <g transform={`translate(${-cam} 0)`}>
            <MuseumDoor f={f} x={1850} lock={m < T.boom ? 1 : 0} boom={progress(m, T.boom, 22)} open={progress(m, T.boom + 6, 14)} />
            <Ally f={f} x={ax} dir={m >= T.walk && m < T.walk + 26 ? -1 : 1} walk={(m > T.allyOut && m < T.allyOut + 12) || (m > T.walk && m < T.walk + 28)} hands={hands}
              emo={m < T.allyLine + AND_T ? 'scared' : m < T.walk ? 'sly' : m < T.boom ? 'serious' : 'happy'} mouth={allyMouth(m)} />
            {m < T.allyOut + 14 ? <Pillar x={800} /> : null}
            <Hero f={f} x={hx} look={1} emo={aimAlly ? 'determined' : m >= T.boom ? 'happy' : 'determined'} walk={(m > T.hall && m < T.hall + 24) || (m > T.walk && m < T.walk + 28)}
              blaster={1} armF={aimAlly || (m >= T.watch && m < T.boom + 6) ? -95 : undefined} mouth={heroMouth(m)} />
          </g>
          {firing ? [0, 1, 2].map((k) => <LaserBolt key={k} from={g} to={[1850 - cam + (k - 1) * 60, GROUND - 310 + (k - 1) * 40]} u={(m - (T.shot + k * 4)) / 7} w={14} />) : null}
        </svg>
        <Flash f={m} at={T.boom} col="#FFE8A0" max={0.7} />
        <Flash f={m} at={T.museum - 6} col="#FFFFFF" max={0.8} />
      </AbsoluteFill>
    );
  }
  // ---- inside the museum: the suit and the gold
  if (m < T.fight) {
    const hx = track(m, [[T.museum, -80], [T.museum + 24, 300], [T.gold - 6, 300], [T.gold + 12, 640]]);
    const ax = track(m, [[T.museum, -240], [T.museum + 28, 130]]);
    const suit = progress(m, T.suitOn, 30);
    return (
      <AbsoluteFill>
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
          <Ally f={f} x={ax} dir={-1} walk={m < T.museum + 28} emo="happy" mouth={allyMouth(m)} />
          <Hero f={f} x={hx} look={1} emo={m >= T.armour ? 'happy' : 'wow'} walk={(m > T.museum && m < T.museum + 24) || (m > T.gold - 6 && m < T.gold + 12)} blaster={1} suit={suit} mouth={heroMouth(m)} />
        </svg>
        <Flash f={m} at={T.suitOn + 8} col="#5FF2FF" max={0.5} />
        <Flash f={m} at={T.fight - 4} col="#FF3A4A" max={0.5} />
      </AbsoluteFill>
    );
  }
  // ---- the fight: run right through waves; the mechs stop them; then the lair
  if (m < T.gate) {
    const cam = camFight(m) + 2900;
    const hx = cam + 300, ax = cam + 130;
    const run = m < T.stop - 2;
    const g = gunTip(f, 300, -95, 0, run);
    const hitK = MECH_HITS.reduce((a, h) => a + pulse(m, h, 8), 0);
    return (
      <AbsoluteFill style={{transform: `translate(${Math.sin(m * 3) * 10 * hitK}px 0)`}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs /><Art8Defs />
          <PalaceHall f={f} cam={cam} alarm={1} />
          <g transform={`translate(${-cam} 0)`}>
            {EN.map((e, i) => {
              if (m < e.app) return null;
              const x = wx(e) + 2900;
              if (e.kind === 'grunt') return <Grunt key={i} x={x} f={f} up={progress(m, e.app, 8)} hit={progress(m, e.die, 10)} fire={m > e.app + 8 && m < e.die} />;
              if (e.kind === 'drone') return <Drone key={i} f={f} x={x} y={lerp(-200, e.y ?? 700, easeOut(progress(m, e.app, 14)))} hit={progress(m, e.die, 14)} fire={m > e.app + 10 && m < e.die} s={0.9} />;
              if (e.kind === 'brute') return <Brute key={i} f={f} x={x + 300 * (1 - easeOut(progress(m, e.app, 20)))} walk={m < e.app + 20} hit={progress(m, e.die, 16)} fire={m > e.app + 22 && m < e.die && m % 8 < 4} s={0.85} />;
              const mx = x + 520 * (1 - progress(m, e.app, 34));
              return <Mech key={i} f={f} x={mx} walk={m < e.app + 34} seed={e.seed} s={e.s ?? 1} fire={m > e.app + 36 && m < e.die && (m + e.seed * 3) % 10 < 5} boom={progress(m, e.die, 24)} />;
            })}
            <Ally f={f} x={ax} dir={-1} walk={run} aim={1} emo="serious" mouth={allyMouth(m)} />
            <Hero f={f} x={hx} look={1} emo={m >= T.mechLine && m < T.mechLine + 36 ? 'shock' : 'determined'} walk={run} blaster={1} armF={-95} suit={1} mouth={heroMouth(m)} />
          </g>
          {/* his shots */}
          {HSHOTS.map((s, i) => { const e = target(s); if (!e || m < s || m > s + 8) return null; const tx = wx(e) + 2900 - cam + (e.kind === 'mech' ? 520 * (1 - progress(s, e.app, 34)) : 0);
            return <LaserBolt key={i} from={g} to={[tx - 40, aimY(e) + (i % 3 - 1) * 20]} u={(m - s) / 7} w={12} />; })}
          {/* the ally's shots */}
          {HSHOTS.filter((_, i) => i % 2 === 1).map((s, i) => { const e = target(s + 2); if (!e || m < s + 2 || m > s + 10) return null; const tx = wx(e) + 2900 - cam + (e.kind === 'mech' ? 520 * (1 - progress(s, e.app, 34)) : 0);
            return <LaserBolt key={`a${i}`} from={[130 + 124, GROUND - 184]} to={[tx - 40, aimY(e) + 30]} u={(m - s - 2) / 7} w={9} col="#FFB04A" />; })}
          {/* hits on enemies */}
          {EN.map((e, i) => <Sparks key={`h${i}`} x={wx(e) + 2900 - cam} y={aimY(e)} t={progress(m, e.die - 2, 10)} />)}
          {EN.filter((e) => e.kind === 'brute' || e.kind === 'mech').map((e, i) => [0, 1, 2].map((k) => <Sparks key={`s${i}${k}`} x={wx(e) + 2900 - cam - 30} y={aimY(e) + (k - 1) * 40} t={progress(m, e.die - 30 + k * 9, 8)} />))}
          {EN.filter((e) => e.kind === 'mech' && m >= e.die).map((e, i) => <Boom key={`b${i}`} x={wx(e) + 2900 - cam} y={GROUND - 420 * (e.s ?? 1)} t={progress(m, e.die, 20)} s={2} seed={i} />)}
          {/* enemy fire */}
          {EN.map((e, i) => [0, 1, 2, 3].map((k) => { const s = e.app + 10 + k * 9; if (s >= e.die || m < s || m > s + 10 || e.kind === 'mech') return null;
            const sx = wx(e) + 2900 - cam - 60; return <LaserBolt key={`e${i}${k}`} from={[sx, aimY(e) + 10]} to={[300 + 140 + rnd(k, i) * 200, GROUND - 120 - rnd(k, i + 9) * 240]} u={(m - s) / 9} col={EVIL} w={8} />; }))}
          {/* the mechs hit him: the suit takes it */}
          {MECH_HITS.map((h, k) => { const e = EN[7 + (k % 2)]; const sx = wx(e) + 2900 - cam - 236 * (e.s ?? 1); return <g key={`m${k}`}>
            <LaserBolt from={[sx, GROUND - 540 * (e.s ?? 1)]} to={[320, GROUND - 200]} u={(m - h + 6) / 7} col={EVIL} w={16} />
            <Sparks x={330} y={GROUND - 200} t={progress(m, h, 10)} col="#5FF2FF" />
            {m >= h && m < h + 20 ? <text x={330} y={GROUND - 470 - 60 * progress(m, h, 20)} textAnchor="middle" fontFamily="Lilita One" fontSize={60} fill="#5FF2FF" stroke={NAVY} strokeWidth={8} paintOrder="stroke" opacity={1 - progress(m, h + 10, 10)}>BLOCKED</text> : null}
          </g>; })}
        </svg>
        <Flash f={m} at={1002} col="#FFE8A0" max={0.5} />
        <Flash f={m} at={1030} col="#FFE8A0" max={0.5} />
        <Flash f={m} at={T.gate - 6} col="#FFFFFF" max={0.8} />
      </AbsoluteFill>
    );
  }
  // ---- the lair doors and the two glass cases
  const hx = track(m, [[T.gate, -80], [T.gate + 26, 460]]);
  const ax = track(m, [[T.gate, -240], [T.gate + 30, 640]]);
  const glowA = m >= T.card ? Math.max(0, Math.sin((m - T.card) / 7)) : 0, glowB = m >= T.card ? Math.max(0, -Math.sin((m - T.card) / 7)) : 0;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs /><Art7Defs /><Art8Defs />
        <PalaceHall f={f} cam={5200} />
        <LairGate f={f} x={540} plaque={progress(m, T.plaque, 14)} />
        <circle cx={220} cy={GROUND - 380} r={200} fill="url(#a8ice)" opacity={0.6 * glowA} />
        <circle cx={860} cy={GROUND - 380} r={200} fill="url(#a8volt)" opacity={0.6 * glowB} />
        <GlassCase f={f} x={220} side="A" s={0.82} />
        <GlassCase f={f} x={860} side="B" s={0.82} />
        <Ally f={f} x={ax} dir={m < T.gate + 30 ? -1 : 1} walk={m < T.gate + 30} emo={m >= T.careful ? 'serious' : 'happy'} mouth={allyMouth(m)} s={0.9} />
        <Hero f={f} x={hx} look={m >= T.card ? Math.sin((m - T.card) / 7) : 1} emo={m >= T.careful ? 'worried' : 'wow'} walk={m < T.gate + 26} blaster={1} suit={1} mouth={heroMouth(m)} scale={0.92} />
      </svg>
    </AbsoluteFill>
  );
};

const cues = (): Cue[] => [
  ...SAY.map(([k, at]) => [at, `cyoa/vo8/${k}`, 1] as Cue),
  [0, TT('slam'), 0.9], [T.k1, SFX('blip1'), 0.7], [T.k2, SFX('blip2'), 0.7], [T.grant, SFX('mk_unlock'), 0.8], [T.open, TT('whoosh'), 0.7], [T.open + 2, SFX('clank'), 0.5],
  [T.hall - 6, TT('whoosh'), 0.6], [T.allyOut, TT('whoosh'), 0.4], [T.freeze - 2, SFX('clink'), 0.6], [T.allyOut + 8, SFX('huh'), 0.5],
  [T.walk, TT('whoosh'), 0.4], ...[0, 1, 2].map((k) => [T.shot + k * 4, SFX('laser'), 0.6] as Cue), [T.boom, SFX('smash'), 0.9], [T.boom + 2, SFX('collapse'), 0.6], [T.boom + 4, SFX('rattle'), 0.5],
  [T.museum - 6, TT('whoosh'), 0.5], [T.museum + 2, TT('sparkle'), 0.4], [T.take, SFX('magic'), 0.7], [T.suitOn + 8, SFX('shield'), 0.8], [T.suitOn + 20, SFX('levelup'), 0.6],
  ...[...Array(10)].map((_, k) => [T.goldTake + k * 2, SFX('coin'), 0.35] as Cue), [T.goldTake + 22, TT('sparkle'), 0.5],
  [T.fight - 4, SFX('alarm'), 0.45], [T.fight + 40, SFX('alarm'), 0.3],
  ...HSHOTS.map((s) => [s, SFX('laser'), 0.3] as Cue),
  ...EN.map((e) => [e.die, e.kind === 'mech' ? SFX('smash') : SFX('zap'), e.kind === 'mech' ? 1 : 0.6] as Cue),
  ...EN.filter((e) => e.kind === 'mech').map((e) => [e.die + 2, SFX('collapse'), 0.6] as Cue),
  ...EN.filter((e) => e.kind === 'drone').map((e) => [e.app, TT('whoosh'), 0.3] as Cue),
  ...EN.filter((e) => e.kind === 'brute').map((e) => [e.app + 4, SFX('roar'), 0.6] as Cue),
  ...[0, 1, 2, 3, 4].map((k) => [T.mechs + k * 7, SFX('thud'), 0.6] as Cue),
  ...MECH_HITS.flatMap((h) => [[h - 6, SFX('laser'), 0.5], [h, SFX('shieldhit'), 0.9]] as Cue[]),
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
    armour: suitOn ? Math.min(1, (m - T.suitOn - 14) / 8) : 0,
    shield: suitOn ? ARMOUR - ARM_DMG * MECH_HITS.filter((h) => m >= h).length : undefined, shieldMax: suitOn ? ARMOUR : undefined,
    shieldHit: MECH_HITS.reduce((a, h) => a + pulse(m, h, 10), 0),
    chapter: 'CHAPTER 1 · THE PALACE',
  };
  const hudOn = m >= 92;
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Shot m={m} />
      {ready && hudOn ? <div style={{opacity: progress(m, 92, 8)}}><Hud f={m} s={hud} /></div> : null}
      {ready ? <>
        <Bubbles f={m} lines={LINES} />
        <HookCaps m={m} />
        <Cracked m={m} />
        <Floater f={m} at={T.suitOn + 16} text="+ KING'S BATTLE SUIT" x={540} y={1360} col="#5FF2FF" />
        <Floater f={m} at={T.goldTake + 6} text="+500 GOLD" x={540} y={1360} />
        <Credit f={m} at={T.allyOut + 10} until={T.walk - 4} text="NEW ALLY: YOUR IDEA" img="cyoa/votes/ep7_idea_zzz.png" w={700} />
        <Credit f={m} at={T.walk + 30} until={T.museum + 60} text="ROB THE KING: YOUR IDEA" img="cyoa/votes/ep7_idea_eggman.png" w={760} />
        <Credit f={m} at={T.gate + 30} until={T.card - 4} text="TWO WEAPONS: YOUR IDEA" img="cyoa/votes/ep7_idea_caseoh.png" w={700} />
        <EndAsk m={m} />
      </> : null}
      <Sounds cues={cues()} />
      <Track src="cyoa/danger.wav" from={0} to={T.len} vol={0.22} />
    </AbsoluteFill>
  );
};
