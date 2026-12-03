// Episode 3 (blue, FIGHT): four drafts of a longer bare-handed opening, so the fight is still going after the announcer.
//   1 a proper scrap: punch, punch, kick, flying headbutt -> dragon head-bash (-30) -> he goes again -> fire (-50) -> NOPE
//   2 the dragon toys with him: punches bounce, bored eye, flying kick boings off, he lands on his bum -> fire (-80) -> NOPE
//   3 mix of 1 + 2: hits, boing, head-bash (-30), fire (-50) -> NOPE
//   4 the current opening with a slow-motion zoom on the fire hit (-80)
// Ends at 20 HP in every version.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {NAVY, ease, pop, useFont} from './shared';
import {GROUND, OL} from './Doors2D';
import {Bubbles, Cue, Flash, Floater, GOLD, Hero, Hud, Line, Sounds, babble, moving, progress, track, typing} from './kit';
import {Dragon, DragonState, Fire, Lair} from './rooms';
import {DG, Defs, SFX, Smoke, pulse, toG} from './Ep03';
import {Audio, staticFile} from 'remotion';

const TT = (p: string) => `toytown/sfx/${p}`;
type HitKind = 'punch' | 'kick' | 'head';
type V = {
  keys: [number, number][]; hits: [number, HitKind][]; recoil: boolean;
  bored?: [number, number]; bounce?: {at: number; from: number; land: number; up: number};
  swipe?: {at: number; dmg: number}; roar: number; fire: number; hit: number; dmg: number; nope: number; run: number; len: number;
  slow?: [number, number, number]; // [from, to, rate] in story frames
};
const V1: V = {
  keys: [[0, 140], [14, 140], [30, 360], [56, 360], [64, 420], [72, 360], [90, 360], [104, 170], [118, 170], [130, 340], [145, 340], [157, 170], [172, 170], [192, -170]],
  hits: [[34, 'punch'], [42, 'punch'], [52, 'kick'], [64, 'head']], recoil: true,
  swipe: {at: 90, dmg: 30}, roar: 134, fire: 138, hit: 145, dmg: 50, nope: 164, run: 172, len: 194,
};
const V2: V = {
  keys: [[0, 140], [14, 140], [30, 360], [60, 360], [70, 420], [84, 220], [127, 220], [139, 120], [156, 120], [176, -170]],
  hits: [[34, 'punch'], [42, 'punch'], [50, 'punch']], recoil: false, bored: [46, 116],
  bounce: {at: 70, from: 60, land: 84, up: 106}, roar: 116, fire: 120, hit: 127, dmg: 80, nope: 148, run: 156, len: 178,
};
const V3: V = {
  keys: [[0, 140], [14, 140], [30, 360], [56, 360], [64, 420], [72, 360], [78, 360], [88, 420], [102, 230], [118, 230], [126, 340], [134, 340], [148, 170],
    [160, 170], [172, 340], [187, 340], [199, 170], [214, 170], [234, -170]],
  hits: [[34, 'punch'], [42, 'punch'], [52, 'kick'], [64, 'head']], recoil: true,
  bounce: {at: 88, from: 78, land: 102, up: 118}, swipe: {at: 134, dmg: 30}, roar: 176, fire: 180, hit: 187, dmg: 50, nope: 206, run: 214, len: 236,
};
const V4: V = {
  keys: [[0, 140], [14, 140], [30, 360], [71, 360], [83, 170], [98, 170], [118, -170]],
  hits: [[34, 'punch'], [42, 'punch'], [50, 'punch']], recoil: false,
  roar: 60, fire: 64, hit: 71, dmg: 80, nope: 92, run: 98, len: 120, slow: [66, 82, 0.3],
};
export const DRAFTS = [V1, V2, V3, V4];

// slow motion: video frame -> story frame, and back (for sound cues)
const warp = (v: number, sl?: [number, number, number]) => {
  if (!sl) return v;
  const [a, b, r] = sl, span = (b - a) / r;
  return v < a ? v : v < a + span ? a + (v - a) * r : v - (span - (b - a));
};
const unwarp = (s: number, sl?: [number, number, number]) => {
  if (!sl) return s;
  const [a, b, r] = sl, span = (b - a) / r;
  return s < a ? s : s < b ? a + (s - a) / r : s + (span - (b - a));
};
export const draftFrames = (v: V) => Math.round(unwarp(v.len, v.slow));

const Star: React.FC<{x: number; y: number; s: number; col?: string}> = ({x, y, s, col = '#FFFFFF'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -30 L8 -9 L30 -8 L13 6 L19 28 L0 16 L-19 28 L-13 6 L-30 -8 L-8 -9 Z" fill={col} {...OL} strokeWidth={4} />
);
const HIT_AT: Record<HitKind, [number, number]> = {punch: [480, GROUND - 340], kick: [500, GROUND - 230], head: [470, GROUND - 370]};

export const DraftShot: React.FC<{v: V; t: number; f: number}> = ({v, t, f}) => {
  const x = track(t, v.keys);
  const lines: Line[] = [{at: 4, text: 'HYAAA!', x: 180, until: 26}, {at: v.nope, text: 'NOPE!', x: 200, until: v.run + 12}];
  // dragon
  const roar = t < v.hit + 8 ? progress(t, v.roar, 6) : 1 - progress(t, v.hit + 8, 14);
  const recoil = v.recoil ? Math.max(0, ...v.hits.map(([h]) => (t < h + 2 ? 0 : Math.max(0, 1 - (t - h - 2) / 8) * 0.45))) : 0;
  const lunge = v.swipe ? -2.2 * (t < v.swipe.at ? ease(progress(t, v.swipe.at - 6, 6)) : 1 - progress(t, v.swipe.at + 2, 10)) : 0;
  const bored = v.bored && t >= v.bored[0] && t < v.bored[1] ? Math.min(progress(t, v.bored[0], 6), 1 - progress(t, v.bored[1] - 6, 6)) : 0;
  const d: DragonState = {wake: 1, eye: 1 - 0.65 * bored, roar, fire: 0, aim: -36 * roar + 8 * bored, hit: recoil + lunge};
  // hero
  const arcs: number[] = [];
  let rot = 0, squash = 1, armF: number | undefined;
  for (const [h, k] of v.hits) {
    if (k === 'punch') { const p = pulse(t, h - 4, 8); if (p > 0) armF = -40 - 55 * p; }
    if (k === 'kick') { const p = pulse(t, h - 5, 10); arcs.push(25 * p); rot += -16 * p; }
    if (k === 'head') { const p = pulse(t, h - 10, 18); arcs.push(110 * p); rot += 30 * p; if (p > 0) armF = 30; }
  }
  if (v.bounce) {
    const {from, land, up} = v.bounce;
    if (t >= from && t < land) { const u = (t - from) / (land - from); arcs.push(150 * Math.sin(Math.PI * u)); rot += -22 * Math.sin(Math.PI * u) - 20 * u; armF = -90; }
    if (t >= land && t < up) squash = 0.78 + 0.22 * progress(t, up - 6, 6);
  }
  if (v.swipe) { const p = progress(t, v.swipe.at + 2, 14); if (p > 0 && p < 1) { arcs.push(70 * Math.sin(Math.PI * p)); rot += -360 * ease(p); } }
  if (t >= v.hit && t < v.hit + 12) arcs.push(50 * Math.sin((Math.PI * (t - v.hit)) / 12));
  const air = arcs.some((a) => a > 0.5) || (v.swipe && t >= v.swipe.at + 2 && t < v.swipe.at + 16);
  const dizzy = (v.bounce && t >= v.bounce.land && t < v.bounce.up) || (v.swipe && t >= v.swipe.at + 16 && t < v.swipe.at + 26);
  const emo = t >= v.roar ? 'shock' : dizzy ? 'shock' : bored > 0.5 ? 'worried' : air ? 'determined' : t < 30 ? 'determined' : 'determined';
  const fleeing = t >= v.run;
  const shake = 12 * pulse(t, v.roar, v.hit + 10 - v.roar) + (v.swipe ? 9 * pulse(t, v.swipe.at + 2, 8) : 0) + (v.bounce ? 6 * pulse(t, v.bounce.land, 6) : 0);
  // slow-mo zoom (version 4)
  const zoom = v.slow ? 1 + 0.18 * Math.min(progress(t, v.slow[0] - 2, 3), 1 - progress(t, v.slow[1] - 3, 4)) : 1;
  const hpY = GROUND - 150;
  return (
    <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `400px ${GROUND - 250}px`}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(t * 2.1) * shake}px, ${Math.cos(t * 2.7) * shake}px)`}}>
        <Defs />
        <Lair f={f} glow={roar} />
        <g transform={DG}>
          <Dragon f={f} s={d} />
          <Fire f={t} at={v.fire} dur={14} s={d} aimAt={toG(track(v.hit, v.keys) - 30, GROUND - 210)} />
        </g>
        <g transform={`translate(${x} ${GROUND}) scale(1 ${squash}) rotate(${rot} 0 ${-150 * squash}) translate(${-x} ${-GROUND})`}>
          <Hero f={f} x={x} walk={!air && !dizzy && moving(t, v.keys)} look={fleeing ? -1 : 1} emo={emo} mouth={typing(t, lines)} sweat={t >= 44}
            armF={armF} jump={arcs.reduce((a, b) => a + b, 0)} />
        </g>
        {dizzy ? [0, 1, 2].map((k) => {
          const a = f / 5 + (k * 2 * Math.PI) / 3;
          return <Star key={k} x={x + Math.cos(a) * 70} y={GROUND - 400 * squash + Math.sin(a) * 18} s={0.6} col={GOLD} />;
        }) : null}
        <Smoke t={t} at={v.hit} x={x} />
        {v.hits.map(([h, k]) => (t >= h && t < h + 7 ? <Star key={h} x={HIT_AT[k][0]} y={HIT_AT[k][1]} s={pop(t, h, 3) * (k === 'head' ? 1.1 : 0.8)} /> : null))}
        {v.bounce && t >= v.bounce.at && t < v.bounce.at + 8 ? <Star x={470} y={GROUND - 420} s={pop(t, v.bounce.at, 3)} col="#BFE6FF" /> : null}
        {v.swipe && t >= v.swipe.at + 2 && t < v.swipe.at + 10 ? <Star x={x + 40} y={hpY - 150} s={pop(t, v.swipe.at + 2, 3) * 1.3} col="#FFF3B0" /> : null}
        {bored > 0.6 ? <text x={590} y={GROUND - 470} fontFamily="Lilita One" fontSize={60} fill="#fff" stroke={NAVY} strokeWidth={6} paintOrder="stroke">...</text> : null}
      </svg>
      <Flash f={t} at={v.hit} col="#FF4A4A" max={0.45} />
      {v.swipe ? <Flash f={t} at={v.swipe.at + 2} col="#FFFFFF" max={0.3} /> : null}
      {v.swipe ? <Floater f={t} at={v.swipe.at + 4} text={`-${v.swipe.dmg} HP`} x={260} y={720} col="#FF6B6B" /> : null}
      <Floater f={t} at={v.hit + 2} text={`-${v.dmg} HP`} x={260} y={720} col="#FF6B6B" />
      {v.bounce ? <Floater f={t} at={v.bounce.at} text="BOING!" x={520} y={760} col="#BFE6FF" /> : null}
      <Bubbles f={t} lines={lines} />
    </AbsoluteFill>
  );
};

export const Ep03Draft: React.FC<{n: number}> = ({n}) => {
  const vf = useCurrentFrame();
  const ready = useFont();
  const v = DRAFTS[n - 1];
  const t = warp(vf, v.slow);
  const hp = draftHp(v, t);
  const cues = draftCues(v);
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <DraftShot v={v} t={t} f={vf} />
      {ready ? <Hud f={vf} s={{hp, coins: 0, chapter: 'CHAPTER 3 · BARE HANDS', danger: draftDanger(v, t)}} /> : null}
      <Sounds cues={cues} />
      <Audio src={staticFile('cyoa/danger.wav')} volume={(fr) => 0.18 * Math.min(1, fr / 8)} />
    </AbsoluteFill>
  );
};
export const draftHp = (v: V, t: number) => 100 - (v.swipe ? v.swipe.dmg * ease(progress(t, v.swipe.at + 4, 8)) : 0) - v.dmg * ease(progress(t, v.hit, 10));
export const draftDanger = (v: V, t: number) => ((t >= v.roar && t < v.hit + 14) || (v.swipe && t >= v.swipe.at && t < v.swipe.at + 14) ? 1 : 0);
// sound cues in video frames (offset `at`)
export const draftCues = (v: V, at = 0): Cue[] => {
  const U = (s: number) => at + Math.round(unwarp(s, v.slow));
  return [
    [U(14), TT('whoosh'), 0.4],
    ...v.hits.flatMap(([h, k]) => (k === 'punch' ? [[U(h), TT('pop'), 0.6]] : k === 'kick' ? [[U(h), TT('pop'), 0.6], [U(h), SFX('hit'), 0.3]] : [[U(h - 8), TT('whoosh'), 0.35], [U(h), SFX('hit'), 0.45], [U(h + 1), TT('boing'), 0.3]]) as Cue[]),
    ...(v.bounce ? [[U(v.bounce.from), TT('whoosh'), 0.35], [U(v.bounce.at), TT('boing'), 0.7], [U(v.bounce.land), SFX('thud'), 0.3]] as Cue[] : []),
    ...(v.swipe ? [[U(v.swipe.at - 6), TT('whoosh'), 0.5], [U(v.swipe.at + 2), SFX('hit'), 0.8], [U(v.swipe.at + 3), SFX('hurt'), 0.7]] as Cue[] : []),
    [U(v.roar), SFX('roar'), 0.7], [U(v.fire), SFX('fire'), 0.6], [U(v.hit), SFX('hurt'), 0.7], [U(v.hit + 2), SFX('sting'), 0.6],
    ...(v.slow ? [[U(v.slow[0]), SFX('sting'), 0.5]] as Cue[] : []),
    [U(v.nope - 6), SFX('gulp'), 0.6], ...babble([{at: U(v.nope), text: 'NOPE!', x: 0}]), [U(v.run), TT('whoosh'), 0.5],
  ];
};
