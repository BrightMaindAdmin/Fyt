// Comment Quest episode 6: THE QUESTION (Stefan's story, 7 Dec 2026).
//   Standalone-first format: a cold viewer must get it from frame 1. Opens on the riddle (2 guards, 2 doors, 1 lies),
//   then the winning comment drops in: "Ask them to open there door". The hero asks "Can you open your doors?"
//   One guard says YES, one says NO, nobody moves. He sweats, then picks a door at random: a bottomless pit.
//   GAME OVER -> RUN #2 (LV 1, no gold, no gear) -> next vote COWBOY or OUTER SPACE.
// Stefan: don't mock the commenter (no "that was my question"); the hero just sweats and picks.
// Rule from Stefan: something must always be moving on screen; movement fast, reading time only for text.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {NAVY, RED, easeOut, ease, pop, useFont} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {Bubbles, Choice, Cue, Flash, GOLD, Hero, Hud, HudState, Line, Sounds, babble, progress, track, txt, typing} from './kit';
import {Bricks} from './rooms';
import {Defs, SFX, TT, pulse} from './Ep03';
import {Track} from './Ep04';
import {C, Door, Guard, Iris, SceneC, Wall, cuesC, irisR} from './Ep05';

// =====================================================================================================
// timeline. Scene Q: the guards' room (local q). Scene P: the pit + game over (local p).
// =====================================================================================================
// the riddle is built up in three readable steps (CAP), then the comment card drops in
const CAP = {doors: 0, guards: 30, one: 62};
const Q = {card: 105, ask: 157, yes: 205, no: 233, still: 261, pick: 287, picked: 327, run: 333, door: 337, inDoor: 355, iris: 357, len: 371};
const P = {land: 12, hang: 14, fall: 36, label: 44, over: 80, run: 150, pick: 184, choice: 194, len: 318};
// opening (Stefan, 7 Dec; the rule from now on): replay the end of the last episode so viewers meet the riddle fresh.
// Episode 5's guard scene from frame OPEN_FROM (iris already open), cut just before its vote card, then the comment card.
const OPEN_FROM = 12, OPEN = C.think + 2 - OPEN_FROM, Q0 = Q.card - 4;
export const CQ06_FRAMES = OPEN + Q.len - Q0 + P.len;

const GL = 470, GR = 840, DOOR_L = 580, DOOR_R = 960, HERO_X = 200;
// the random pick: the arrow hops between the doors, slowing down, and stops on the left door
const HOPS = [Q.pick, Q.pick + 5, Q.pick + 10, Q.pick + 16, Q.pick + 23, Q.pick + 31, Q.pick + 40];
const pickDoor = (q: number) => { let k = -1; HOPS.forEach((h, i) => { if (q >= h) k = i; }); return k < 0 ? -1 : k % 2 === 0 ? DOOR_L : DOOR_R; };

const heroLines: Line[] = [{at: Q.ask, text: 'Can you open your doors?', x: HERO_X, bx: 430, y: 690, size: 62, until: Q.yes - 2}];
const guardLines: Line[] = [
  {at: 0, text: 'Ask us ONE question.', x: GL, bx: 470, y: 690, size: 58, until: Q.card + 24}, // carried over from the replayed opening
  {at: Q.yes, text: 'Yes.', x: GL, y: 690, size: 76, until: Q.no - 2},
  {at: Q.no, text: 'No.', x: GR, right: 1040, y: 690, size: 76, until: Q.still + 4},
];

// =====================================================================================================
// overlays
// =====================================================================================================
// the riddle caption, built up line by line. Line 1 is on screen at full size from frame 0 (no blank first frame).
const RiddleCap: React.FC<{q: number}> = ({q}) => {
  if (q >= Q.card + 10) return null;
  const out = progress(q, Q.card - 4, 12);
  const inn = (at: number) => (q < at ? 0 : at === 0 ? 0.9 + 0.1 * easeOut(progress(q, 0, 6)) : pop(q, at, 8));
  const row = (at: number, el: React.ReactNode, rot = 0) => <div style={{transform: `scale(${inn(at)}) rotate(${rot + Math.sin((q + at) / 8) * 1.2}deg)`, opacity: q >= at ? 1 : 0}}>{el}</div>;
  const pill = (bg: string, t: string) => <div style={{background: bg, border: '7px solid #fff', borderRadius: 30, padding: '10px 32px', boxShadow: `0 10px 0 ${NAVY}`}}><span style={txt(60, '#FFFFFF', 10)}>{t}</span></div>;
  return (
    <div style={{position: 'absolute', top: 1255, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24,
      opacity: 1 - out, transform: `translateY(${-120 * out * out}px)`}}>
      {row(CAP.doors, <div style={{display: 'flex', gap: 18}}>{pill('#C99A1E', '1 DOOR: PRINCESS')}{pill(RED, '1 DOOR: DEATH')}</div>, -2)}
      {row(CAP.guards, <span style={txt(54, '#FFFFFF', 9)}>1 guard always LIES · 1 tells the TRUTH</span>)}
      {row(CAP.one, <span style={txt(84, GOLD, 12)}>YOU GET ONE QUESTION.</span>, -1)}
    </div>
  );
};

// the winning comment drops in under the floor line
const CommentCard: React.FC<{q: number; text: string}> = ({q, text}) => {
  if (q < Q.card || q > Q.yes + 10) return null;
  const drop = easeOut(progress(q, Q.card, 10)), out = ease(progress(q, Q.yes, 10));
  return (
    <div style={{position: 'absolute', top: 1280, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20,
      transform: `translateY(${-400 * (1 - drop) + 700 * out}px)`, opacity: 1 - out}}>
      <div style={{transform: `scale(${pop(q, Q.card + 4, 8)}) rotate(-2deg)`, background: GOLD, border: '7px solid #fff', borderRadius: 30, padding: '10px 34px', boxShadow: `0 10px 0 ${NAVY}`}}>
        <span style={txt(56, '#FFFFFF', 9)}>THE COMMENTS CHOSE:</span>
      </div>
      <div style={{transform: `rotate(${1 + Math.sin(q / 9)}deg)`, background: '#fff', border: `7px solid ${NAVY}`, borderRadius: 30, padding: '24px 34px', width: 860, boxSizing: 'border-box',
        display: 'flex', gap: 26, alignItems: 'center', boxShadow: `0 12px 0 ${NAVY}`}}>
        <div style={{width: 96, height: 96, borderRadius: 48, background: 'linear-gradient(135deg,#7A8BA8,#C9A27A)', filter: 'blur(5px)', flexShrink: 0}} />
        <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
          <div style={{width: 190, height: 22, borderRadius: 11, background: '#B8BFCC', filter: 'blur(3px)'}} />
          <span style={{fontFamily: 'Lilita One', fontSize: 60, color: NAVY, lineHeight: 1.05}}>{text}</span>
        </div>
      </div>
    </div>
  );
};

// GAME OVER -> RUN #2 -> next vote (same look as the episode 4 REFUSE ending)
const GameOver: React.FC<{p: number}> = ({p}) => {
  if (p < P.over) return null;
  const letters = 'GAME OVER'.split('');
  return (
    <>
      <AbsoluteFill style={{background: '#0A0614', opacity: 0.62 * ease(progress(p, P.over, 14)) + 0.3 * ease(progress(p, P.run - 6, 12))}} />
      {p < P.run + 10 ? <div style={{position: 'absolute', top: 420, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18,
        opacity: 1 - progress(p, P.run - 4, 10), transform: `translateY(${-260 * progress(p, P.run - 4, 12) ** 2}px)`}}>
        <div style={{transform: `scale(${pop(p, P.over, 8)}) rotate(-3deg)`, background: '#5A6280', border: '8px solid #fff', borderRadius: 36, padding: '10px 46px', boxShadow: `0 10px 0 ${NAVY}`}}>
          <span style={txt(96, '#FFFFFF', 12)}>RUN #1</span>
        </div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 4}}>
        {letters.map((ch, i) => {
          const at = P.over + 4 + i * 3, u = progress(p, at, 10);
          const y = -500 * (1 - easeOut(u)) + (u >= 1 ? Math.sin((p - at) / 6 + i) * 6 : 0);
          return <span key={i} style={{...txt(150, RED, 16), display: 'inline-block', width: ch === ' ' ? 44 : undefined, opacity: p >= at ? 1 : 0,
            transform: `translateY(${y}px) rotate(${Math.sin(p / 9 + i) * 4}deg)`}}>{ch}</span>;
        })}
        </div>
      </div> : null}
      {p >= P.run - 2 && p < P.run + 8 ? <AbsoluteFill style={{background: '#fff', opacity: 0.7 * (1 - progress(p, P.run - 2, 10))}} /> : null}
      {p >= P.run ? (
        <div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <div style={{transform: `scale(${pop(p, P.run, 8) * (1 + 0.04 * Math.sin(p / 6))}) rotate(-3deg)`, background: GOLD, border: '8px solid #fff', borderRadius: 40, padding: '14px 54px', boxShadow: `0 12px 0 ${NAVY}`}}>
            <span style={txt(120, '#FFFFFF', 14)}>RUN #2</span>
          </div>
          <span style={{...txt(56, '#FFFFFF', 9), transform: `scale(${pop(p, P.run + 14, 8)})`}}>Same hero. New adventure.</span>
        </div>
      ) : null}
      {p >= P.pick ? (
        <div style={{position: 'absolute', top: 1000, width: '100%', textAlign: 'center', transform: `scale(${pop(p, P.pick, 8)}) rotate(${Math.sin(p / 10) * 1.5}deg)`}}>
          <span style={txt(64, GOLD, 10)}>PICK HIS NEXT ADVENTURE</span>
        </div>
      ) : null}
      <Choice f={p} at={P.choice} a={['COWBOY', '#D9822B']} b={['OUTER SPACE', '#6A3FB8']} y={1110} size={80} />
    </>
  );
};

// =====================================================================================================
// scene Q: the question
// =====================================================================================================
const heroQ: [number, number][] = [[0, HERO_X], [Q.run, HERO_X], [Q.inDoor - 4, DOOR_L - 20], [Q.inDoor + 8, DOOR_L + 10]];
const SceneQ: React.FC<{q: number; f: number}> = ({q, f}) => {
  const hx = track(q, heroQ);
  const speaking = (x: number) => { const l = [...guardLines].reverse().find((k) => q >= k.at); return l && l.x === x && (l.until === undefined || q < l.until) ? typing(q, guardLines) > 0 ? 1 : 0.3 : 0; };
  const lower = 1 - ease(progress(q, Q.picked, 8)); // halberds at the hero until he has picked; then they let him through
  const target = pickDoor(q);
  const sweat = q >= Q.still && q < Q.run;
  // eyes dart between the guards while he sweats, then follow the arrow
  const look = q < Q.still ? 1 : q < Q.pick ? Math.sin((q - Q.still) / 3.5) : target === DOOR_L ? 0.6 : 1;
  const enter = progress(q, Q.inDoor - 2, 8);
  const stillQM = q >= Q.still + 4 && q < Q.pick ? [0, 1].map((k) => { const at = Q.still + 4 + k * 8, u = progress(q, at, 30);
    return <text key={k} x={(k ? GR : GL) + 20} y={GROUND - 600 - u * 30} fontFamily="Lilita One" fontSize={96} fill="#FFFFFF" stroke={NAVY} strokeWidth={8} paintOrder="stroke" textAnchor="middle" opacity={q >= at ? Math.min(1, (q - at) / 4) : 0}>...</text>; }) : null;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `scale(${1 + 0.06 * progress(q, Q.still, 60) + 0.05 * pulse(q, Q.picked, 10)})`, transformOrigin: `${q < Q.pick ? 420 : 560}px 1000px`}}>
        <Defs />
        <Wall x0={0} f={f} warm torches={[720]} />
        {[DOOR_L, DOOR_R].map((dx) => <g key={dx}>
          <Door x={dx} f={f} open={dx === DOOR_L ? ease(progress(q, Q.door, 12)) : 0} w={230} h={460} />
          <circle cx={dx} cy={GROUND - 300} r={150} fill="#FFE07A" opacity={target === dx && q < Q.run ? 0.55 : 0} filter="url(#blur)" />
          <circle cx={dx} cy={GROUND - 300} r={150} fill={dx === DOOR_L ? '#FFD24A' : '#FF4A3A'} opacity={q < CAP.guards ? 0.35 + 0.25 * Math.sin(f / 4 + (dx === DOOR_L ? 0 : Math.PI)) : 0} filter="url(#blur)" />
        </g>)}
        {/* cold air from the opened door */}
        {q >= Q.door ? [...Array(8)].map((_, i) => { const u = ((q - Q.door) * 1.6 + i * 9) % 40 / 40;
          return <path key={i} d={`M${DOOR_L - 60 + rnd(i, 5) * 120 - u * 260} ${GROUND - 380 + rnd(i, 6) * 340} h${60 + rnd(i, 7) * 50}`} stroke="#C8D4FF" strokeWidth={5} strokeLinecap="round" opacity={0.6 * Math.sin(Math.PI * u)} />; }) : null}
        <Guard f={f} x={GL} col="#C8403A" trim={GOLD} talk={Math.max(speaking(GL), q >= CAP.guards && q < CAP.one ? 0.5 : 0)} lower={lower} seed={1} />
        <Guard f={f} x={GR} col="#3A6FC8" trim="#DDE6F2" talk={Math.max(speaking(GR), q >= CAP.guards && q < CAP.one ? 0.5 : 0)} lower={lower} seed={4} />
        <g opacity={1 - enter}>
          <Hero f={f} x={hx} look={look} emo={q < Q.card ? 'determined' : q < Q.ask ? 'think' : q < Q.yes ? 'determined' : q < Q.still ? 'wow' : q < Q.picked ? 'worried' : 'determined'}
            mouth={typing(q, heroLines)} sword={1} armour={1} fire={1} sweat={sweat} walk={q >= Q.run && q < Q.inDoor}
            jump={q >= Q.picked && q < Q.picked + 8 ? 30 * Math.sin((Math.PI * (q - Q.picked)) / 8) : 0} />
        </g>
        {stillQM}
        {/* the picking arrow */}
        {target > 0 && q < Q.run ? (
          <g transform={`translate(${target} ${GROUND - 590 + Math.sin(q / 2) * 10}) scale(${1 + 0.3 * pulse(q, HOPS.find((h) => h <= q && q < h + 6) ?? -99, 6) + (q >= Q.picked ? 0.25 * pulse(q, Q.picked, 12) : 0)})`}>
            <path d="M-46 -60 H46 V-10 H80 L0 60 L-80 -10 H-46 Z" fill={GOLD} {...OL} strokeWidth={8} />
          </g>
        ) : null}
      </svg>
      <Bubbles f={q} lines={heroLines} />
      <Bubbles f={q} lines={guardLines} />
      <CommentCard q={q} text="Ask them to open there door" />
      <Iris r={irisR(q, Q.iris, null)} cx={DOOR_L} cy={GROUND - 240} />
    </AbsoluteFill>
  );
};
const cuesQ = (at: number): Cue[] => [
  [at, TT('whoosh'), 0.4], [at + 2, TT('pop'), 0.6], [at + CAP.guards, TT('pop'), 0.6], [at + CAP.guards + 2, SFX('clank'), 0.4], [at + CAP.one, TT('pop'), 0.7], [at + CAP.one + 4, SFX('sting'), 0.35],
  [at + Q.card, TT('whoosh'), 0.5], [at + Q.card + 6, TT('pop'), 0.7], [at + Q.card + 10, SFX('clink'), 0.4],
  ...babble(heroLines.map((l) => ({...l, at: l.at + at}))),
  ...babble(guardLines.map((l) => ({...l, at: l.at + at})), 'wblip', 0.8),
  [at + Q.still + 6, SFX('hmm'), 0.5], [at + Q.still + 18, SFX('gulp'), 0.6],
  ...HOPS.map((h, i) => [at + h, `cyoa/sfx/blip${(i % 5) + 1}`, 0.6] as Cue),
  [at + Q.picked, SFX('sting'), 0.5], [at + Q.picked + 2, SFX('clank'), 0.6], [at + Q.run, TT('whoosh'), 0.5],
  [at + Q.door, SFX('creak'), 0.7], [at + Q.iris, TT('whoosh'), 0.4],
];

// =====================================================================================================
// scene P: the bottomless pit, then GAME OVER and RUN #2
// =====================================================================================================
const EDGE = 400, FALL_X = 560;
const heroP: [number, number][] = [[0, 60], [P.land, FALL_X]];
const ScenePit: React.FC<{p: number; f: number}> = ({p, f}) => {
  const hx = track(p, heroP);
  const u = progress(p, P.fall, 34);
  const fy = GROUND + 1300 * u * u, fs = 1 - 0.75 * u;
  const hang = p >= P.hang && p < P.fall;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `scale(${1 + 0.05 * progress(p, P.hang, 20)}) translateY(${-90 * ease(progress(p, P.fall, 30))}px)`, transformOrigin: '560px 1100px'}}>
        <defs>
          <linearGradient id="pitFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.15" /><stop offset="0.45" stopColor="#000" stopOpacity="0.85" /><stop offset="1" stopColor="#000" stopOpacity="1" /></linearGradient>
          <linearGradient id="pitG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C1626" /><stop offset="0.35" stopColor="#07050C" /><stop offset="1" stopColor="#000" /></linearGradient>
        </defs>
        <Defs />
        <Wall x0={0} f={f} dungeon torches={[180]} />
        {/* the pit: the floor stops at the ledge; the back wall carries on down into the dark */}
        <clipPath id="pitClip"><rect x={EDGE} y={GROUND - 30} width={700} height={900} /></clipPath>
        <g clipPath="url(#pitClip)">
          <Bricks top={GROUND - 30} bottom={1920} cols={['#2E3A3A', '#334040', '#2A3434']} mortar="#1A2222" seed={77} />
          <rect x={EDGE} y={GROUND - 30} width={700} height={900} fill="url(#pitFade)" />
        </g>
        <path d={`M${EDGE} ${GROUND - 2} L${EDGE + 14} ${GROUND + 40} L${EDGE - 6} ${GROUND + 110} L${EDGE + 20} ${GROUND + 220} L${EDGE} 2000 H${EDGE + 40} V${GROUND - 2} Z`} fill="url(#pitG)" />
        <path d={`M${EDGE} ${GROUND - 2} L${EDGE + 14} ${GROUND + 40} L${EDGE - 6} ${GROUND + 110} L${EDGE + 20} ${GROUND + 220} L${EDGE} 2000`} fill="none" stroke={NAVY} strokeWidth={8} />
        <rect x={EDGE + 10} y={470} width={700} height={GROUND - 470} fill="#000" opacity={0.35} />
        {/* dust drifting up out of the dark */}
        {[...Array(14)].map((_, i) => { const t = ((f * (0.8 + rnd(i, 61)) + rnd(i, 62) * 200) % 120) / 120;
          return <circle key={i} cx={EDGE + 60 + rnd(i, 63) * 600} cy={1900 - t * 900} r={2 + rnd(i, 64) * 3} fill="#9A8CC8" opacity={0.5 * Math.sin(Math.PI * t)} />; })}
        {/* speed lines while he falls */}
        {p >= P.fall && p < P.over ? [...Array(9)].map((_, i) => { const t = ((p - P.fall) * 2.2 + i * 13) % 60 / 60;
          return <path key={i} d={`M${FALL_X - 160 + rnd(i, 71) * 320} ${fy - 200 + 600 - t * 900} v${-120 - rnd(i, 72) * 140}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.5 * Math.sin(Math.PI * t)} />; }) : null}
        {p < P.over ? (
          <Hero f={f} x={hx} y={p < P.fall ? GROUND : fy} scale={p < P.fall ? 1 : fs} look={hang ? 0 : 1} emo={p < P.land ? 'determined' : 'shock'}
            sword={1} armour={1} fire={1} sweat={hang} walk={p < P.land} armF={p >= P.fall ? -160 : undefined}
            jump={hang ? 4 * Math.sin(p * 2.4) : 0} />
        ) : null}
      </svg>
      {p >= P.label && p < P.over + 6 ? (
        <div style={{position: 'absolute', top: 600, width: '100%', textAlign: 'center', opacity: 1 - progress(p, P.over - 4, 10),
          transform: `scale(${pop(p, P.label, 8)}) rotate(${-3 + Math.sin(p / 5) * 2}deg)`}}>
          <span style={txt(104, '#FFFFFF', 14)}>BOTTOMLESS PIT</span>
        </div>
      ) : null}
      <Iris r={irisR(p, 1e9, 0)} cx={140} cy={GROUND - 240} />
      <Flash f={p} at={P.over} col={RED} max={0.35} />
      <GameOver p={p} />
    </AbsoluteFill>
  );
};
const cuesP = (at: number): Cue[] => [
  [at, TT('whoosh'), 0.5], [at + P.hang + 4, SFX('huh'), 0.6], [at + P.hang + 12, SFX('gulp'), 0.8],
  [at + P.fall, SFX('fallwhistle'), 0.55], [at + P.fall + 2, SFX('fallscream'), 0.6], [at + P.label, TT('pop'), 0.6],
  [at + P.over + 2, SFX('gameover'), 0.9], [at + P.run, SFX('levelup'), 0.5], [at + P.run + 6, SFX('heal'), 0.5], [at + P.run + 1, TT('pop'), 0.7],
  [at + P.run + 14, TT('pop'), 0.5], [at + P.pick, TT('pop'), 0.6],
  [at + P.choice, TT('whoosh'), 0.5], [at + P.choice + 1, TT('pop'), 0.7], [at + P.choice + 5, TT('pop'), 0.7], [at + P.choice + 12, TT('sparkle'), 0.4],
];

// =====================================================================================================
// the episode
// =====================================================================================================
export const CQ06Question: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useFont();
  const m = f - OPEN + Q0; // frame on the original question-scene timeline
  const p = m - Q.len;
  const pit = m >= Q.len;
  const hud: HudState = {
    hp: pit ? 30 - 30 * progress(p, P.fall + 4, 26) : 30, coins: 75, weapon: 1, armour: 1, level: 3, weaponFire: 1, gadget: 1, gadgetIcon: 'elixir',
    danger: (m >= Q.still && m < Q.run) || (pit && p >= P.fall && p < P.over) ? 1 : 0,
    chapter: pit && p >= P.over ? 'GAME OVER' : 'CHAPTER 6 · THE QUESTION',
  };
  const sh = OPEN - Q0; // shift from the question timeline to episode frames
  const cues: Cue[] = [
    ...cuesC(-OPEN_FROM).filter((c) => c[0] >= 0 && c[0] < OPEN),
    ...cuesQ(sh).filter((c) => c[0] >= OPEN), ...cuesP(Q.len + sh),
  ];
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {f < OPEN ? <SceneC g={f + OPEN_FROM} f={f + OPEN_FROM} /> : pit ? <ScenePit p={p} f={f} /> : <SceneQ q={m} f={f} />}
      {ready && (!pit || p < P.over + 10) ? <div style={{opacity: pit ? 1 - progress(p, P.over, 10) : 1}}><Hud f={f} s={hud} /></div> : null}
      {ready && pit && p >= P.run ? <div style={{opacity: progress(p, P.run, 8)}}><Hud f={f} s={{hp: 100 * ease(progress(p, P.run + 6, 18)), coins: 0, weapon: 0, armour: 0, level: 1, run: 2, chapter: 'NEW ADVENTURE'}} /></div> : null}
      <Sounds cues={cues} />
      <Track src="cyoa/wizard.wav" from={0} to={Q.picked + 6 + sh} vol={0.4} />
      <Track src="cyoa/danger.wav" from={Q.picked + sh} to={Q.len + P.over + sh} vol={0.25} />
      <Track src="cyoa/wizard.wav" from={Q.len + P.over - 4 + sh} to={CQ06_FRAMES} vol={0.55} />
    </AbsoluteFill>
  );
};
