// Comment Quest episode 2, two versions (one per possible vote result of episode 1):
//   cq02-red:  red door -> treasure room (sword, armour, gold) -> back out through the blue door -> dragon wakes -> FIGHT or RUN
//   cq02-blue: blue door -> dragon wakes (bare hands) -> FIGHT or RUN
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BLUE, NAVY, RED, clamp01, ease, useFont} from './shared';
import {Cloud, Door, GROUND, Ground, Hills, Mountains, Sky, Wall, sx} from './Doors2D';
import {Bubbles, Choice, Cue, Flash, Floater, Hero, HeroProps, Hud, HudState, Line, Sounds, babble, moving, progress, track, typing} from './kit';
import {CoinFlight, Dragon, DragonState, Fire, Lair, TREASURE, TreasureRoom} from './rooms';

const Defs: React.FC = () => <defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter></defs>;
const SFX = (p: string) => `cyoa/sfx/${p}`, TT = (p: string) => `toytown/sfx/${p}`;

// ---------- shot: the corridor with the two doors (camera still, doors at world -200 / +200)
type DoorState = {open: number; inside: 'gold' | 'dark'; eyes: number};
const Corridor: React.FC<{f: number; red: DoorState; blue: DoorState; hero: HeroProps; shake?: number}> = ({f, red, blue, hero, shake = 0}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(f * 2.1) * shake}px, ${Math.cos(f * 2.7) * shake}px)`}}>
    <Defs />
    <Sky f={f} />
    <Cloud x={sx(-200, 0, 0.08) + f * 0.4} y={560} s={1} /><Cloud x={sx(330, 0, 0.08) + f * 0.3} y={480} s={0.8} />
    <Mountains camX={0} />
    <Hills camX={0} p={0.4} y={1060} col="#5C8F6A" dark="#3F7552" seed={2} trees={14} />
    <Hills camX={0} p={0.65} y={1130} col="#4C8058" dark="#356A47" seed={6} trees={10} />
    <Ground camX={0} />
    <Wall camX={0} f={f} />
    <Door cx={sx(-200, 0, 1)} col="#D9453F" dark="#A82E2E" glow={red.open * (red.inside === 'gold' ? 0.8 : 0)} glowCol="#FFD86B" open={red.open} inside={red.inside} eyes={red.eyes} />
    <Door cx={sx(200, 0, 1)} col="#3F78D9" dark="#2C58A8" glow={0} glowCol={BLUE} open={blue.open} inside={blue.inside} eyes={blue.eyes} />
    <Hero {...hero} />
  </svg>
);

// ---------- shot: the dragon's lair (shared by both versions). Local frame lf; returns its own length.
export const LAIR = {enter: 0, line: 34, eye: 78, rise: 88, roar: 104, fireAt: 108, fireDur: 26, calm: 146, choice: 156, len: 266};
const lairDragon = (lf: number): DragonState => ({
  eye: progress(lf, LAIR.eye, 5), wake: progress(lf, LAIR.rise, 16),
  roar: lf < LAIR.calm ? progress(lf, LAIR.roar, 8) : 1 - progress(lf, LAIR.calm, 10), fire: 0,
});
const lairHeroKeys: [number, number][] = [[0, -110], [30, 200], [LAIR.roar + 4, 200], [LAIR.roar + 14, 140]];
const LairShot: React.FC<{lf: number; f: number; armed: boolean; line: string}> = ({lf, f, armed, line}) => {
  const d = lairDragon(lf);
  const shake = lf > LAIR.roar && lf < LAIR.calm ? 12 * (1 - progress(lf, LAIR.roar, LAIR.calm - LAIR.roar)) : 0;
  const x = track(lf, lairHeroKeys);
  const scared = lf >= LAIR.eye;
  const lines: Line[] = [{at: LAIR.line, text: line, x, until: LAIR.eye}];
  const hero: HeroProps = {
    f, x, walk: moving(lf, lairHeroKeys), tiptoe: lf < 32, look: scared ? 1 : 0.5,
    emo: lf < LAIR.eye ? 'worried' : lf < LAIR.calm ? 'shock' : armed ? 'determined' : 'worried',
    mouth: typing(lf, lines), sweat: true, jump: lf >= LAIR.eye && lf < LAIR.eye + 10 ? 40 * Math.sin(Math.PI * (lf - LAIR.eye) / 10) : 0,
    sword: armed ? 1 : 0, armour: armed ? 1 : 0, armF: armed && lf >= LAIR.calm ? -60 : undefined,
  };
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(lf * 2.1) * shake}px, ${Math.cos(lf * 2.7) * shake}px)`}}>
        <Defs />
        <Lair f={f} glow={d.roar} />
        <g transform={`translate(1060 ${GROUND}) scale(0.9) translate(-1110 ${-GROUND})`}>
          <Dragon f={f} s={d} />
          <Fire f={lf} at={LAIR.fireAt} dur={LAIR.fireDur} s={d} />
        </g>
        <Hero {...hero} />
      </svg>
      <Flash f={lf} at={LAIR.fireAt} col="#FFB347" max={0.3} />
      <Bubbles f={lf} lines={lines} />
      <Choice f={lf} at={LAIR.choice} a={['FIGHT', RED]} b={['RUN', BLUE]} />
    </AbsoluteFill>
  );
};
const lairCues = (at: number, line: string): Cue[] => [
  [at, SFX('snore'), 0.5], [at + 40, SFX('snore'), 0.4],
  ...babble([{at: at + LAIR.line, text: line, x: 0}]),
  [at + LAIR.eye, SFX('sting'), 0.8], [at + LAIR.eye + 4, SFX('gulp'), 0.6],
  [at + LAIR.roar, SFX('roar'), 0.9], [at + LAIR.fireAt, SFX('fire'), 0.7],
  [at + LAIR.choice, TT('whoosh'), 0.5], [at + LAIR.choice + 1, TT('pop'), 0.7], [at + LAIR.choice + 5, TT('pop'), 0.7], [at + LAIR.choice + 12, TT('sparkle'), 0.4],
];
const Music: React.FC<{dangerAt: number; total: number; startDanger?: boolean}> = ({dangerAt, total}) => (
  <>
    <Audio src={staticFile('cyoa/theme.wav')} volume={(fr) => 0.2 * Math.min(1, fr / 12) * (1 - clamp01((fr - dangerAt + 10) / 14))} />
    <Sequence from={dangerAt - 6}>
      <Audio src={staticFile('cyoa/danger.wav')} volume={(fr) => 0.24 * Math.min(1, fr / 10) * Math.min(1, (total - dangerAt - fr) / 20)} />
    </Sequence>
  </>
);

// =====================================================================================================
// RED: treasure room
// =====================================================================================================
const R = {
  c1: 0, c1len: 60,            // corridor: walk to the red door, it opens, he goes in
  tr: 60, trlen: 330,          // treasure room
  c2: 390, c2len: 86,          // corridor again: out of red, open blue, eyes in the dark
  lair: 476,
};
const TR = { // treasure-room local frames
  wow: 32, swordGrab: 78, swordUp: 84, walk2: 108, armour: 138, walk3: 164, gold: 196, now: 238, leave: 296,
};
const trKeys: [number, number][] = [[0, -120], [30, 160], [TR.walk2, 160], [TR.armour - 6, 470], [TR.walk3, 470], [TR.gold - 6, 690], [TR.leave, 690], [TR.leave + 30, -160]];
const trLines: Line[] = [
  {at: TR.wow + 4, text: 'Whoa...', x: 160, until: TR.wow + 44},
  {at: TR.now, text: 'Now... the blue door.', x: 690, until: TR.leave + 6},
];
export const CQ02_RED_FRAMES = R.lair + LAIR.len;

const hudRed = (f: number): HudState => {
  const t = f - R.tr;
  const lairOn = f >= R.lair;
  return {
    hp: 100, chapter: lairOn ? 'CHAPTER 2 · THE DRAGON' : 'CHAPTER 2 · TREASURE',
    weapon: clamp01((t - TR.swordUp) / 10), armour: clamp01((t - TR.armour - 4) / 10),
    coins: 50 * ease(clamp01((t - TR.gold - 10) / 30)), danger: lairOn && f - R.lair > LAIR.roar && f - R.lair < LAIR.calm ? 1 : 0,
  };
};

export const CQ02Red: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useFont();
  let shot: React.ReactNode = null;
  if (f < R.tr) {
    const x = track(f, [[0, 0], [6, 0], [30, -200]]);
    const enter = progress(f, 40, 16);
    shot = <Corridor f={f} red={{open: progress(f, 22, 16), inside: 'gold', eyes: 0}} blue={{open: 0, inside: 'dark', eyes: 0}}
      hero={{f, x: sx(x, 0, 1), walk: f > 6 && f < 28, look: -1, emo: f > 30 ? 'wow' : 'neutral', scale: 1 - 0.15 * enter, opacity: 1 - enter}} />;
  } else if (f < R.c2) {
    const t = f - R.tr;
    const x = track(t, trKeys);
    const swordGot = progress(t, TR.swordGrab, 8);
    const armourGot = progress(t, TR.armour, 10);
    const emo = t < TR.wow ? 'neutral' : t < TR.swordGrab ? 'wow' : t < TR.armour ? 'happy' : t < TR.gold ? 'determined' : t < TR.now ? 'happy' : 'determined';
    const raise = t >= TR.swordUp && t < TR.walk2 - 4 ? -165 : t >= TR.swordGrab && t < TR.swordUp ? -60 : undefined;
    shot = (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs />
          <TreasureRoom f={f} swordTaken={swordGot} armourTaken={armourGot} goldTaken={progress(t, TR.gold, 30)} />
          <Hero f={f} x={x} walk={moving(t, trKeys)} look={t > TR.leave ? -1 : t > TR.now - 10 ? -0.6 : 1} emo={emo} mouth={typing(t, trLines)}
            sword={progress(t, TR.swordUp - 2, 6)} armour={armourGot > 0.5 ? progress(t, TR.armour + 4, 8) : 0} armF={raise}
            jump={t >= TR.swordUp && t < TR.swordUp + 10 ? 30 * Math.sin(Math.PI * (t - TR.swordUp) / 10) : 0} />
          <CoinFlight f={t} at={TR.gold + 4} from={[TREASURE.pile + 40, GROUND - 120]} />
        </svg>
        <Flash f={t} at={TR.swordUp} col="#FFF6C8" max={0.35} />
        <Flash f={t} at={TR.armour + 4} col="#FFFFFF" max={0.3} />
        <Floater f={t} at={TR.swordUp + 2} text="+ SWORD" x={160} y={700} />
        <Floater f={t} at={TR.armour + 6} text="+ ARMOUR" x={470} y={700} />
        <Floater f={t} at={TR.gold + 12} text="+50 GOLD" x={690} y={700} />
        <Bubbles f={t} lines={trLines} />
      </AbsoluteFill>
    );
  } else if (f < R.lair) {
    const c = f - R.c2;
    const keys: [number, number][] = [[0, -200], [10, -200], [36, 60], [70, 60], [82, 200]];
    const enter = progress(c, 72, 12);
    const fright = c >= 56 && c < 66 ? 36 * Math.sin(Math.PI * (c - 56) / 10) : 0;
    shot = <Corridor f={f} red={{open: 1, inside: 'gold', eyes: 0}} blue={{open: progress(c, 44, 14), inside: 'dark', eyes: progress(c, 54, 4)}}
      hero={{f, x: sx(track(c, keys), 0, 1), walk: moving(c, keys), look: 1, emo: c < 54 ? 'determined' : 'shock', sweat: c >= 56, jump: fright,
        sword: 1, armour: 1, opacity: Math.min(clamp01(c / 8), 1 - enter), scale: 1 - 0.15 * enter}} />;
  } else {
    shot = <LairShot lf={f - R.lair} f={f} armed line="Shh..." />;
  }
  const cues: Cue[] = [
    ...[8, 14, 20, 26].map((fr) => [fr, TT('tick'), 0.35] as Cue), [22, SFX('creak'), 0.6], [30, TT('sparkle'), 0.4], [54, TT('whoosh'), 0.5],
    ...babble(trLines.map((l) => ({...l, at: l.at + R.tr}))),
    [R.tr + TR.wow, TT('sparkle'), 0.5],
    [R.tr + TR.swordGrab, SFX('clank'), 0.5], [R.tr + TR.swordUp, TT('sparkle'), 0.6], [R.tr + TR.swordUp + 2, TT('pop'), 0.5],
    [R.tr + TR.armour + 4, SFX('clank'), 0.7], [R.tr + TR.armour + 6, TT('pop'), 0.5],
    ...[...Array(8).keys()].map((i) => [R.tr + TR.gold + 14 + i * 3, SFX('coin'), 0.45] as Cue),
    [R.tr + TR.leave + 26, TT('whoosh'), 0.4],
    [R.c2 + 44, SFX('creak'), 0.6], [R.c2 + 54, SFX('sting'), 0.7], [R.c2 + 60, SFX('gulp'), 0.6], [R.c2 + 80, TT('whoosh'), 0.4],
    ...lairCues(R.lair, 'Shh...'),
  ];
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {shot}
      {ready ? <Hud f={f} s={hudRed(f)} /> : null}
      <Sounds cues={cues} />
      <Music dangerAt={R.c2 + 54} total={CQ02_RED_FRAMES} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// BLUE: straight to the dragon, bare-handed
// =====================================================================================================
const B = {c1: 0, lair: 88};
export const CQ02_BLUE_FRAMES = B.lair + LAIR.len;
export const CQ02Blue: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useFont();
  let shot: React.ReactNode;
  if (f < B.lair) {
    const keys: [number, number][] = [[0, -60], [6, -60], [26, 40], [66, 40], [82, 200]];
    const enter = progress(f, 70, 14);
    shot = <Corridor f={f} red={{open: 0, inside: 'gold', eyes: 0}} blue={{open: progress(f, 26, 16), inside: 'dark', eyes: progress(f, 40, 4)}}
      hero={{f, x: sx(track(f, keys), 0, 1), walk: moving(f, keys), look: 1, emo: f < 40 ? 'neutral' : 'shock', sweat: f >= 42,
        jump: f >= 42 && f < 52 ? 36 * Math.sin(Math.PI * (f - 42) / 10) : 0, opacity: 1 - enter, scale: 1 - 0.15 * enter}} />;
  } else {
    shot = <LairShot lf={f - B.lair} f={f} armed={false} line="...hello?" />;
  }
  const lairOn = f >= B.lair;
  const cues: Cue[] = [
    ...[8, 14, 20, 26].map((fr) => [fr, TT('tick'), 0.35] as Cue), [26, SFX('creak'), 0.6], [40, SFX('sting'), 0.7], [48, SFX('gulp'), 0.6], [80, TT('whoosh'), 0.4],
    ...lairCues(B.lair, '...hello?'),
  ];
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {shot}
      {ready ? <Hud f={f} slideIn s={{hp: 100, coins: 0, chapter: lairOn ? 'CHAPTER 2 · THE DRAGON' : 'CHAPTER 2 · THE BLUE DOOR',
        danger: lairOn && f - B.lair > LAIR.roar && f - B.lair < LAIR.calm ? 1 : 0}} /> : null}
      <Sounds cues={cues} />
      <Music dangerAt={40} total={CQ02_BLUE_FRAMES} />
    </AbsoluteFill>
  );
};
