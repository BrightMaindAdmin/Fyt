// Comment Quest episode 3 (Stefan's story, 3 Dec 2026): YOU CHOSE FIGHT (armed, after the treasure room).
//   fight: dragon breathes fire at him (-20 HP), he gets up, three sword hits + a jump strike, dragon knocked out,
//   VICTORY + LEVEL UP -> he tiptoes past -> a glowing door in the cave -> the wizard's tower:
//   the princess is held at the top of the castle; rescue her and the Wand of Thor is yours -> ACCEPT or REFUSE.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {NAVY, RED, clamp01, ease, easeOut, pop, useFont} from './shared';
import {DOOR_H, Door, GROUND, OL, rnd, sx} from './Doors2D';
import {Corridor} from './Ep02';
import {DRAFTS, DraftShot, draftCues, draftDanger, draftHp} from './Ep03Drafts';
const brawl = () => DRAFTS[0]; // Stefan's pick (3 Dec): the proper scrap, head-bash -30 then fire -50
import {Bubbles, Choice, Cue, Flash, Floater, GOLD, Hero, Hud, HudState, Line, Sounds, babble, lerp, moving, progress, track, txt, typing} from './kit';
import {Bricks, CoinFlight, Dragon, DragonState, Fire, Floor, Lair, TREASURE, Torch, TreasureRoom} from './rooms';

export const Defs: React.FC = () => <defs><filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter></defs>;
export const SFX = (p: string) => `cyoa/sfx/${p}`, TT = (p: string) => `toytown/sfx/${p}`;
const SKIN = '#F4C9A0', GREEN = '#3FBF55';
export const pulse = (t: number, at: number, d: number) => (t < at || t > at + d ? 0 : Math.sin((Math.PI * (t - at)) / d));

// dragon group: drawn at translate(1060 G) scale(0.9) translate(-1110 -G). Screen <-> dragon coords.
export const DG = `translate(1060 ${GROUND}) scale(0.9) translate(-1110 ${-GROUND})`;
export const toG = (X: number, Y: number): [number, number] => [1110 + (X - 1060) / 0.9, GROUND + (Y - GROUND) / 0.9];

// =====================================================================================================
// shot 1: the fight (local frame t)
// =====================================================================================================
const F = {cry: 4, charge: 16, roar: 28, fire: 34, fireDur: 14, hit: 41, up: 66, charge2: 76, s1: 96, s2: 112, s3: 128,
  jump: 146, big: 156, ko: 160, thud: 182, win: 194, lvl: 218, walk: 240, len: 278};
const fightKeys: [number, number][] = [[0, 150], [F.charge, 150], [F.charge + 16, 330], [F.hit, 330], [F.hit + 12, 140], [F.charge2, 140],
  [F.charge2 + 16, 400], [F.jump, 400], [F.jump + 20, 290], [F.walk, 290], [F.walk + 34, 1260]];
const SLASHES = [F.s1, F.s2, F.s3, F.big];
// sword swing around impact frame `at`: wind up, strike, recover. Returns undefined when not swinging.
export const swing = (t: number, at: number) => {
  if (t < at - 8 || t > at + 12) return undefined;
  if (t < at) { const u = ease((t - (at - 8)) / 8); return {armF: lerp(-60, -170, u), swordRot: lerp(30, -20, u)}; }
  if (t < at + 4) { const u = easeOut((t - at) / 4); return {armF: lerp(-170, -40, u), swordRot: lerp(-20, 125, u)}; }
  const u = ease((t - at - 4) / 8); return {armF: lerp(-40, -60, u), swordRot: lerp(125, 30, u)};
};
const hitPoint = (i: number): [number, number] => (i === 3 ? [600, GROUND - 420] : [[545, GROUND - 330], [575, GROUND - 360], [530, GROUND - 310]][i] as [number, number]);
const fightLines: Line[] = [{at: F.cry, text: 'HYAAA!', x: 180, until: F.charge + 6}];

const dragonFight = (t: number): DragonState => {
  const roar = t < F.hit + 8 ? progress(t, F.roar, 6) : 1 - progress(t, F.hit + 8, 14);
  const aimFire = t < F.hit + 8 ? -36 * progress(t, F.roar + 2, 6) : -36 * (1 - progress(t, F.hit + 8, 14));
  const aimFight = -10 * progress(t, F.up, 20);
  const hit = Math.max(...SLASHES.map((s, i) => (t < s + 3 ? 0 : Math.max(0, 1 - (t - s - 3) / (i === 3 ? 14 : 10)))));
  return {wake: 1 - ease(progress(t, F.ko, 22)), eye: 1, roar, fire: 0, aim: aimFire + aimFight, hit, ko: progress(t, F.ko + 18, 4)};
};

export const Slash: React.FC<{t: number; at: number; p: [number, number]; big?: boolean}> = ({t, at, p, big}) => {
  const u = (t - at) / 8;
  if (u < 0 || u > 1) return null;
  const k = big ? 1.5 : 1;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${big ? 30 : 20}) scale(${k})`} opacity={1 - u}>
      <path d={`M-110 -60 Q30 -40 90 70 Q10 -10 -110 -60 Z`} fill="#FFFFFF" stroke="#BFE6FF" strokeWidth={6} />
      {[...Array(6)].map((_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3, r = 40 + 90 * easeOut(u);
        return <path key={i} d={`M${Math.cos(a) * r} ${Math.sin(a) * r} l${Math.cos(a) * 30} ${Math.sin(a) * 30}`} stroke={GOLD} strokeWidth={10} strokeLinecap="round" />;
      })}
      <path transform={`scale(${pop(t, at, 4) * 1.4})`} d="M0 -40 L11 -12 L40 -10 L17 8 L25 38 L0 21 L-25 38 L-17 8 L-40 -10 L-11 -12 Z" fill="#FFF3B0" {...OL} strokeWidth={5} />
    </g>
  );
};
export const Smoke: React.FC<{t: number; at: number; x: number}> = ({t, at, x}) => (
  <g>{[...Array(7)].map((_, i) => {
    const u = (t - at - i * 3) / 30;
    if (u < 0 || u > 1) return null;
    return <circle key={i} cx={x + (rnd(i, 4) - 0.5) * 120 + 30 * u} cy={GROUND - 260 - 260 * u} r={24 + 40 * u} fill="#6E6680" opacity={0.6 * (1 - u)} />;
  })}</g>
);
const Victory: React.FC<{t: number}> = ({t}) => {
  if (t < F.win || t > F.win + 56) return null;
  const out = clamp01((t - F.win - 46) / 10);
  return (
    <div style={{position: 'absolute', top: 560, width: '100%', textAlign: 'center', transform: `scale(${pop(t, F.win, 8) * (1 - 0.3 * out)}) rotate(-4deg)`, opacity: 1 - out}}>
      <span style={txt(150, GOLD, 16)}>VICTORY!</span>
    </div>
  );
};

// walkIn: the hero walks in from the left over the 20 frames before t = 0 (blue path: he comes back armed)
const FightShot: React.FC<{t: number; f: number; walkIn?: boolean}> = ({t, f, walkIn = false}) => {
  const d = dragonFight(t);
  const x = walkIn && t < 0 ? track(t, [[-12, -120], [0, 150]]) : track(t, fightKeys);
  const sw = SLASHES.map((s) => swing(t, s)).find(Boolean);
  const knock = t >= F.hit && t < F.hit + 12;
  const jumping = t >= F.jump && t < F.jump + 20;
  const walkOut = t >= F.walk;
  const shake = 12 * pulse(t, F.roar, F.hit + 10 - F.roar) + 10 * pulse(t, F.big + 3, 8) + 16 * pulse(t, F.thud, 14);
  const emo = t < F.hit ? 'determined' : t < F.up ? 'shock' : t < F.win ? 'determined' : t < F.walk ? 'happy' : 'worried';
  const winArm = t >= F.win && t < F.walk - 6 ? {armF: -165, swordRot: 0} : undefined;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(t * 2.1) * shake}px, ${Math.cos(t * 2.7) * shake}px)`}}>
        <Defs />
        <Lair f={f} glow={d.roar} />
        <g transform={DG}>
          <Dragon f={f} s={d} />
          <Fire f={t} at={F.fire} dur={F.fireDur} s={d} aimAt={toG(300, GROUND - 210)} />
        </g>
        <Hero f={f} x={x} y={walkOut ? GROUND + 70 * progress(t, F.walk, 14) : GROUND} walk={(walkIn && t < 0) || (!knock && !jumping && moving(t, fightKeys))} tiptoe={false}
          look={walkOut ? -0.4 : 1} emo={emo} mouth={typing(t, fightLines)} sword={1} armour={1} sweat={t >= F.hit && t < F.up + 20 || walkOut}
          armF={(sw ?? winArm)?.armF ?? (t < F.hit + 12 && t >= F.hit ? -120 : -60)} swordRot={(sw ?? winArm)?.swordRot}
          jump={knock ? 50 * Math.sin((Math.PI * (t - F.hit)) / 12) : jumping ? 190 * Math.sin((Math.PI * (t - F.jump)) / 20) : t >= F.win && t < F.win + 10 ? 40 * Math.sin((Math.PI * (t - F.win)) / 10) : 0} />
        <Smoke t={t} at={F.hit} x={x} />
        {SLASHES.map((s, i) => <Slash key={s} t={t} at={s + 2} p={hitPoint(i)} big={i === 3} />)}
      </svg>
      <Flash f={t} at={F.hit} col="#FF4A4A" max={0.4} />
      {SLASHES.map((s, i) => <Flash key={s} f={t} at={s + 3} col="#FFFFFF" max={i === 3 ? 0.55 : 0.25} />)}
      <Flash f={t} at={F.win} col="#FFF3B0" max={0.35} />
      <Floater f={t} at={F.hit + 2} text="-20 HP" x={250} y={720} col="#FF6B6B" />
      <Victory t={t} />
      <Floater f={t} at={F.lvl} text="LEVEL UP!" x={540} y={1420} />
      <Bubbles f={t} lines={fightLines} />
    </AbsoluteFill>
  );
};
const fightCues = (at: number): Cue[] => [
  ...babble(fightLines.map((l) => ({...l, at: l.at + at}))),
  [at + F.charge, TT('whoosh'), 0.4],
  [at + F.roar, SFX('roar'), 0.7], [at + F.fire, SFX('fire'), 0.6], [at + F.hit, SFX('hurt'), 0.7], [at + F.hit + 2, SFX('sting'), 0.5],
  [at + F.up, SFX('clank'), 0.4], [at + F.charge2, TT('whoosh'), 0.4],
  ...SLASHES.flatMap((s, i) => [[at + s - 3, SFX('slash'), 0.7], [at + s + 3, SFX('hit'), i === 3 ? 0.8 : 0.55]] as Cue[]),
  [at + F.jump, TT('boing'), 0.35], [at + F.ko + 2, SFX('roar'), 0.45], [at + F.thud, SFX('thud'), 0.8],
  [at + F.win, SFX('fanfare'), 0.8], [at + F.lvl, SFX('levelup'), 0.6],
  ...[0, 1, 2, 3, 4].map((i) => [at + F.walk + 3 + i * 6, TT('tick'), 0.25] as Cue),
];

// =====================================================================================================
// shot 2: the cave passage and a glowing door (local frame p)
// =====================================================================================================
const P = {open: 20, enter: 34, len: 52};
const DOOR_X = 640;
const passKeys: [number, number][] = [[0, -120], [18, DOOR_X - 220], [P.enter, DOOR_X - 220], [P.enter + 12, DOOR_X]];
const Rune: React.FC<{x: number; y: number; i: number; f: number}> = ({x, y, i, f}) => (
  <g transform={`translate(${x} ${y})`} opacity={0.6 + 0.4 * Math.sin(f / 8 + i)}>
    <path d={['M-12 -16 L0 16 L12 -16', 'M-12 0 H12 M0 -16 V16', 'M-12 16 L0 -16 L12 16 M-6 4 H6', 'M-12 -16 H12 L-12 16 H12'][i % 4]}
      fill="none" stroke="#D9B8FF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const PassageShot: React.FC<{p: number; f: number}> = ({p, f}) => {
  const enter = progress(p, P.enter + 4, 12);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <defs><linearGradient id="passBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120E1E" /><stop offset="1" stopColor="#2E2040" /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#passBg)" />
        <path d="M0 600 Q140 540 280 600 Q420 520 560 580 Q720 500 860 570 Q980 520 1080 560 V1180 H0 Z" fill="#33243F" {...OL} />
        <path d="M0 760 Q200 700 380 760 Q560 690 760 750 Q920 700 1080 740 V1180 H0 Z" fill="#3D2A48" {...OL} />
        <Torch x={330} y={840} f={f} /><Torch x={950} y={840} f={f} />
        <Floor top="#5A4466" fill="#2A1E30" tile="#34263C" />
        {[0, 1, 2, 3, 4].map((i) => <Rune key={i} x={DOOR_X - 120 + i * 60} y={GROUND - DOOR_H - 70 - (i % 2) * 14} i={i} f={f} />)}
        <Door cx={DOOR_X} col="#8A5530" dark="#6B4423" glow={0.35 + 0.15 * Math.sin(f / 6) + 0.5 * progress(p, P.open, 16)} glowCol="#B98CFF"
          open={ease(progress(p, P.open, 16))} inside="magic" />
        <Hero f={f} x={track(p, passKeys)} walk={moving(p, passKeys)} look={1} emo={p < P.open ? 'determined' : 'wow'} sword={1} armour={1}
          armF={-60} scale={1 - 0.15 * enter} opacity={1 - enter} />
      </svg>
      <Flash f={p} at={P.open + 6} col="#D9B8FF" max={0.25} />
    </AbsoluteFill>
  );
};
const passCues = (at: number): Cue[] => [
  ...[3, 9, 15].map((fr) => [at + fr, TT('tick'), 0.3] as Cue),
  [at + P.open, SFX('creak'), 0.8], [at + P.open + 4, SFX('magic'), 0.7], [at + P.enter + 4, TT('whoosh'), 0.4],
];

// =====================================================================================================
// shot 3: the wizard's tower (local frame w)
// =====================================================================================================
const ROBE = '#3B4BB0', ROBE_D = '#2C3889', BEARD = '#F4F1EA';
export const Star4: React.FC<{x: number; y: number; r: number; col?: string}> = ({x, y, r, col = GOLD}) => (
  <path d={`M${x} ${y - r} Q${x + r * 0.2} ${y - r * 0.2} ${x + r} ${y} Q${x + r * 0.2} ${y + r * 0.2} ${x} ${y + r} Q${x - r * 0.2} ${y + r * 0.2} ${x - r} ${y} Q${x - r * 0.2} ${y - r * 0.2} ${x} ${y - r} Z`} fill={col} />
);
// the old wizard: faces left (toward the hero), origin at his feet
export const Wizard: React.FC<{f: number; x: number; mouth?: number; raise?: number; glow?: number; scale?: number; brows?: number; angry?: number; glowCol?: string}> = ({f, x, mouth = 0, raise = 0, glow = 0, scale = 1, brows = 0, angry = 0, glowCol = '#B98CFF'}) => {
  const br = Math.sin(f / 9);
  const blink = f % 97 > 93 ? 0.15 : 1;
  const sy = -46 * ease(raise); // staff lifts when he makes a point
  const nod = Math.sin(f / 13) * 1.5 + mouth * 2;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={150} ry={16} fill="#000" opacity={0.28} />
      {/* back arm */}
      <path d="M36 -304 Q100 -250 104 -150 L62 -146 Q58 -226 26 -270 Z" fill={ROBE_D} {...OL} />
      <circle cx={84} cy={-140} r={21} fill={SKIN} {...OL} />
      {/* robe with stars and a moon */}
      <g transform={`scale(${1 + 0.012 * br} ${1 - 0.01 * br})`}>
        <path d="M-62 -318 Q0 -336 62 -318 Q92 -160 128 -6 Q0 14 -128 -6 Q-92 -160 -62 -318 Z" fill={ROBE} {...OL} />
        <path d="M-70 -260 Q-90 -140 -108 -20" fill="none" stroke={ROBE_D} strokeWidth={6} strokeLinecap="round" />
        <path d="M-126 -8 Q0 12 126 -8 L120 -36 Q0 -16 -120 -36 Z" fill={GOLD} {...OL} strokeWidth={4} />
        {[[-50, -120, 14], [44, -80, 12], [16, -196, 11], [-84, -60, 10], [72, -160, 12], [-14, -70, 9]].map(([sx, sy2, r], i) => <Star4 key={i} x={sx} y={sy2} r={r} />)}
        <path d="M30 -250 a22 22 0 1 0 22 30 a17 17 0 1 1 -22 -30 Z" fill={GOLD} />
        <path d="M-40 -196 Q0 -186 40 -196" fill="none" stroke={GOLD} strokeWidth={8} />
      </g>
      {/* staff */}
      <g transform={`translate(-112 ${sy})`}>
        <rect x={-9} y={-500} width={18} height={500} rx={8} fill="#7A4E2A" {...OL} strokeWidth={5} />
        <path d="M0 -500 Q-6 -560 30 -566 Q62 -566 58 -530" fill="none" stroke={NAVY} strokeWidth={22} strokeLinecap="round" />
        <path d="M0 -500 Q-6 -560 30 -566 Q62 -566 58 -530" fill="none" stroke="#7A4E2A" strokeWidth={13} strokeLinecap="round" />
        <circle cx={26} cy={-528} r={60 + 40 * glow} fill={glowCol} opacity={0.35 + 0.45 * glow + 0.1 * Math.sin(f / 5)} filter="url(#blur)" />
        <circle cx={26} cy={-528} r={21} fill={angry > 0.5 ? "#FF6B6B" : "#C9A2FF"} {...OL} strokeWidth={5} />
        <circle cx={19} cy={-535} r={7} fill="#fff" opacity={0.8} />
      </g>
      {/* head (tilts a touch as he talks) */}
      <g transform={`rotate(${nod} 0 -330)`}>
        <ellipse cx={34} cy={-360} rx={30} ry={36} fill={BEARD} {...OL} />
        <circle cx={0} cy={-370} r={56} fill={SKIN} {...OL} />
        <circle cx={-56} cy={-346} r={11} fill="#F29A9A" opacity={0.55} />
        {[-64, -24].map((ex) => (
          <g key={ex}>
            <ellipse cx={ex} cy={-384} rx={9} ry={11 * blink} fill="#fff" {...OL} strokeWidth={3} />
            {blink > 0.5 ? <circle cx={ex - 3} cy={-382} r={5 + 1.5 * angry} fill={angry > 0.5 ? '#D91E1E' : NAVY} /> : null}
          </g>
        ))}
        <path d="M-62 -364 Q-84 -300 -66 -262 Q-74 -222 -44 -204 Q-36 -172 -16 -160 Q2 -182 16 -204 Q42 -232 34 -272 Q48 -310 40 -346 Q0 -326 -62 -364 Z" fill={BEARD} {...OL} />
        <path d="M-40 -300 Q-30 -260 -20 -230 M0 -290 Q4 -250 0 -220" fill="none" stroke="#D8D2C4" strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={-34} cy={-326} rx={13} ry={2 + 13 * mouth} fill="#6B2B2B" {...OL} strokeWidth={4} />
        <path d="M-36 -346 Q-66 -352 -78 -330 Q-58 -338 -36 -334 Z" fill={BEARD} {...OL} strokeWidth={4} />
        <path d="M-36 -346 Q-6 -352 6 -332 Q-14 -338 -36 -334 Z" fill={BEARD} {...OL} strokeWidth={4} />
        <ellipse cx={-50} cy={-358} rx={17} ry={14} fill="#F0B48E" {...OL} strokeWidth={4} />
        {[-64, -24].map((ex) => {
          // angry: brows slant down toward the nose (inner ends low)
          const inner = ex < -44 ? 1 : -1, a = 12 * angry;
          const d = angry > 0.02
            ? `M${ex - 16} ${-398 - brows * 6 - a * inner} q16 ${-6 * (1 - angry)} 32 ${2 * a * inner}`
            : `M${ex - 16} ${-398 - brows * 6} q16 ${-12 - brows * 8} 32 0`;
          return (
            <g key={ex}>
              <path d={d} fill="none" stroke={NAVY} strokeWidth={19} strokeLinecap="round" />
              <path d={d} fill="none" stroke={BEARD} strokeWidth={11} strokeLinecap="round" />
            </g>
          );
        })}
        {angry > 0 ? <circle cx={0} cy={-370} r={56} fill="#C0182B" opacity={0.28 * angry} /> : null}
        {/* hat */}
        <path d="M-60 -418 Q-40 -520 -12 -600 Q8 -652 60 -662 Q92 -652 104 -618 Q72 -632 50 -604 Q36 -524 62 -418 Z" fill={ROBE} {...OL} />
        <path d="M-56 -440 Q2 -456 58 -440 L60 -418 Q0 -432 -60 -418 Z" fill={GOLD} {...OL} strokeWidth={4} />
        <Star4 x={-4} y={-520} r={18} />
        <Star4 x={30} y={-590} r={10} />
        <ellipse cx={0} cy={-414} rx={100} ry={22} fill={ROBE_D} {...OL} />
      </g>
      {/* front arm holding the staff */}
      <path d={`M-30 -312 Q-92 -304 -116 ${-272 + sy} L-94 ${-242 + sy} Q-60 -264 -18 -272 Z`} fill={ROBE} {...OL} />
      <circle cx={-112} cy={-262 + sy} r={22} fill={SKIN} {...OL} />
    </g>
  );
};

export const WizardRoom: React.FC<{f: number; ball: number}> = ({f, ball}) => (
  <g>
    <defs>
      <linearGradient id="wzWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C1638" /><stop offset="1" stopColor="#352B5E" /></linearGradient>
      <linearGradient id="wzSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0F1838" /><stop offset="1" stopColor="#2C3C7A" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#wzWall)" />
    <Bricks top={500} bottom={GROUND} cols={['#40366A', '#463C72', '#3B3262']} mortar="#251E44" seed={8} />
    {/* window with the night sky */}
    <g>
      <path d="M430 1000 V680 A130 130 0 0 1 690 680 V1000 Z" fill="#5A5088" {...OL} strokeWidth={8} transform="translate(0 0) scale(1)" />
      <path d="M450 990 V682 A110 110 0 0 1 670 682 V990 Z" fill="url(#wzSky)" {...OL} strokeWidth={5} />
      <circle cx={610} cy={680} r={36} fill="#FFF6D6" />
      <circle cx={624} cy={670} r={30} fill="#1A2550" />
      {[...Array(9)].map((_, i) => <Star4 key={i} x={470 + rnd(i, 21) * 180} y={620 + rnd(i, 22) * 340} r={6 + 5 * Math.abs(Math.sin(f / 10 + i))} col="#FFF6D6" />)}
      <path d="M560 572 V990 M450 800 H670" stroke="#5A5088" strokeWidth={12} />
      <rect x={414} y={990} width={292} height={24} rx={6} fill="#6A5E98" {...OL} strokeWidth={5} />
    </g>
    {/* bookshelf */}
    <g>
      <rect x={10} y={620} width={200} height={560} fill="#5A3A22" {...OL} />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          {[...Array(7)].map((_, i) => {
            const h = 70 + rnd(r * 9 + i, 5) * 40, w = 20 + rnd(r * 9 + i, 6) * 6;
            const x0 = 26 + i * 25;
            return <rect key={i} x={x0} y={620 + r * 136 + 126 - h} width={w} height={h} rx={3}
              fill={['#C9404A', '#4A9BFF', GOLD, '#3E9A5E', '#9B6BD9', '#E8833A'][Math.floor(rnd(r * 9 + i, 7) * 6)]} stroke={NAVY} strokeWidth={3} />;
          })}
          <rect x={10} y={620 + r * 136 + 124} width={200} height={14} fill="#3E2716" />
        </g>
      ))}
    </g>
    {/* potion shelf */}
    <g>
      <rect x={890} y={760} width={190} height={16} fill="#5A3A22" {...OL} strokeWidth={5} />
      {[[920, '#5BE08A', 54], [970, '#FF6BA8', 70], [1022, '#5BC8FF', 48]].map(([x, col, h], i) => (
        <g key={i}>
          <circle cx={x as number} cy={760 - (h as number) / 2} r={(h as number) / 2} fill={col as string} opacity={0.35 + 0.15 * Math.sin(f / 7 + i)} filter="url(#blur)" />
          <path d={`M${(x as number) - 8} ${760 - (h as number) - 16} h16 v14 q22 10 22 ${(h as number) * 0.6} q0 ${(h as number) * 0.4} -30 ${(h as number) * 0.4 - 2} q-30 0 -30 -${(h as number) * 0.4} q0 -${(h as number) * 0.6 - 10} 22 -${(h as number) * 0.6 - 10 + 10} Z`}
            fill={col as string} {...OL} strokeWidth={4} />
        </g>
      ))}
    </g>
    <Torch x={300} y={760} f={f} s={0.8} /><Torch x={820} y={700} f={f} s={0.8} />
    <Floor top="#6A5E98" fill="#2E2650" tile="#3A3166" />
    <ellipse cx={560} cy={GROUND + 90} rx={440} ry={64} fill="#8C2E3A" {...OL} />
    <ellipse cx={560} cy={GROUND + 90} rx={380} ry={44} fill="none" stroke={GOLD} strokeWidth={6} />
    {/* crystal ball on a little table */}
    <g transform={`translate(560 ${GROUND})`}>
      <path d="M-70 -150 H70 L50 -132 H-50 Z" fill="#6B4423" {...OL} strokeWidth={5} />
      <path d="M-14 -132 L-30 0 M14 -132 L30 0" stroke={NAVY} strokeWidth={18} strokeLinecap="round" />
      <path d="M-14 -132 L-30 0 M14 -132 L30 0" stroke="#6B4423" strokeWidth={10} strokeLinecap="round" />
      <path d="M-36 -150 Q0 -176 36 -150 Z" fill={GOLD} {...OL} strokeWidth={4} />
      <circle cx={0} cy={-206} r={70 + 60 * ball} fill="#B98CFF" opacity={0.25 + 0.5 * ball} filter="url(#blur)" />
      <circle cx={0} cy={-206} r={52} fill={ball > 0.1 ? '#C9A2FF' : '#8F7AD9'} {...OL} />
      <path d="M-30 -226 Q-20 -246 0 -248" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      {ball > 0.05 ? [0, 1, 2].map((k) => <circle key={k} cx={Math.cos(f / 6 + k * 2) * 22} cy={-206 + Math.sin(f / 5 + k * 2) * 18} r={6} fill="#fff" opacity={ball} />) : null}
    </g>
    {/* magic dust */}
    {[...Array(16)].map((_, i) => {
      const t = ((f * (0.5 + rnd(i, 12) * 0.5) + rnd(i, 13) * 240) % 240) / 240;
      return <circle key={i} cx={rnd(i, 14) * 1080 + Math.sin(t * 7 + i) * 24} cy={GROUND - 40 - t * 640} r={3 + rnd(i, 15) * 4} fill="#D9B8FF" opacity={Math.sin(Math.PI * t) * 0.7} />;
    })}
  </g>
);

// the vision panel (magic circle on the floor area): 'castle' = the princess in the tower, 'wand' = the reward
const VC = {x: 540, y: 1545, r: 285};
const CastleVision: React.FC<{f: number}> = ({f}) => {
  const wave = Math.sin(f / 4) * 25;
  return (
    <g>
      <rect x={-300} y={-300} width={600} height={600} fill="#1E2A5A" />
      <circle cx={-170} cy={-180} r={38} fill="#FFF6D6" /><circle cx={-156} cy={-190} r={32} fill="#1E2A5A" />
      {[...Array(10)].map((_, i) => <Star4 key={i} x={-260 + rnd(i, 31) * 520} y={-270 + rnd(i, 32) * 200} r={5 + 3 * Math.abs(Math.sin(f / 9 + i))} col="#FFF6D6" />)}
      <path d="M-300 220 Q-150 150 0 200 Q150 150 300 210 V300 H-300 Z" fill="#2E4A3A" />
      {/* castle */}
      <g fill="#8C86A3" stroke={NAVY} strokeWidth={6} strokeLinejoin="round">
        <path d="M-210 280 V80 H-180 V60 H-155 V80 H-130 V60 H-105 V80 H-80 V60 H80 V80 H105 V60 H130 V80 H155 V60 H180 V80 H210 V280 Z" />
        <rect x={-210} y={0} width={80} height={280} /><rect x={130} y={0} width={80} height={280} />
        <rect x={-55} y={-170} width={110} height={450} />
        <path d="M-55 -170 V-190 H-35 V-170 H-10 V-190 H10 V-170 H35 V-190 H55 V-170" />
      </g>
      <path d="M-222 0 L-170 -80 L-118 0 Z M118 0 L170 -80 L222 0 Z M-66 -190 L0 -290 L66 -190 Z" fill={RED} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
      <path d="M0 -290 V-330" stroke={NAVY} strokeWidth={5} /><path d={`M0 -330 L${36 + Math.sin(f / 5) * 6} -320 L0 -308 Z`} fill={GOLD} stroke={NAVY} strokeWidth={4} />
      <path d="M-30 280 V230 A30 30 0 0 1 30 230 V280 Z" fill="#3A2A1E" stroke={NAVY} strokeWidth={5} />
      {/* the lit window with the princess waving */}
      <path d="M-34 -60 V-110 A34 34 0 0 1 34 -110 V-60 Z" fill="#FFD86B" stroke={NAVY} strokeWidth={5} />
      <circle cx={0} cy={-104} r={60} fill="#FFD86B" opacity={0.35} filter="url(#blur)" />
      <path d="M-24 -60 Q-20 -84 0 -86 Q20 -84 24 -60 Z" fill="#FF8AC0" stroke={NAVY} strokeWidth={4} />
      <path d="M-20 -96 Q-24 -130 0 -132 Q24 -130 20 -96 Q16 -76 12 -76 L-12 -76 Q-16 -76 -20 -96 Z" fill="#F7D46A" stroke={NAVY} strokeWidth={4} />
      <circle cx={0} cy={-104} r={15} fill={SKIN} stroke={NAVY} strokeWidth={4} />
      <path d="M-12 -122 L-12 -134 L-5 -127 L0 -136 L5 -127 L12 -134 L12 -122 Z" fill={GOLD} stroke={NAVY} strokeWidth={3} />
      <path d={`M14 -84 L${30 + wave * 0.2} ${-120 - Math.abs(wave) * 0.3}`} stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
      <path d={`M14 -84 L${30 + wave * 0.2} ${-120 - Math.abs(wave) * 0.3}`} stroke={SKIN} strokeWidth={6} strokeLinecap="round" />
      <g transform={`translate(110 -150) scale(${0.95 + 0.05 * Math.sin(f / 4)})`}>
        <rect x={-70} y={-34} width={140} height={60} rx={22} fill="#fff" stroke={NAVY} strokeWidth={5} />
        <path d="M-40 24 L-62 54 L-18 24 Z" fill="#fff" stroke={NAVY} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-38} y={18} width={24} height={10} fill="#fff" />
        <text x={0} y={12} textAnchor="middle" fontFamily="Lilita One" fontSize={40} fill={RED}>HELP!</text>
      </g>
    </g>
  );
};
const WandVision: React.FC<{f: number; zap: number}> = ({f, zap}) => {
  const bolt = (seed: number) => {
    let x = 0, y = 0; const pts = ['M0 0'];
    for (let i = 0; i < 5; i++) { x += (rnd(seed * 7 + i, Math.floor(f / 3)) - 0.5) * 70; y -= 28 + rnd(i, seed) * 10; pts.push(`L${x} ${y}`); }
    return pts.join(' ');
  };
  return (
    <g>
      <rect x={-300} y={-300} width={600} height={600} fill="#2A1C54" />
      <g transform={`rotate(${f * 0.8})`}>
        {[...Array(12)].map((_, i) => <path key={i} d="M0 0 L-40 -320 L40 -320 Z" transform={`rotate(${i * 30})`} fill={i % 2 ? '#3E2C78' : '#4A3690'} />)}
      </g>
      <circle r={140 + 40 * zap} fill="#8FD3FF" opacity={0.25 + 0.35 * zap} filter="url(#blur)" />
      <g transform={`translate(0 ${10 + Math.sin(f / 9) * 10}) rotate(${-30 + Math.sin(f / 14) * 5})`}>
        <rect x={-13} y={-60} width={26} height={250} rx={12} fill="#4A2E1A" stroke={NAVY} strokeWidth={6} />
        {[0, 70, 150].map((yy) => <rect key={yy} x={-17} y={yy - 50} width={34} height={14} rx={5} fill={GOLD} stroke={NAVY} strokeWidth={4} />)}
        <path d="M-6 -60 L-38 -130 L-8 -126 L-24 -200 L32 -112 L4 -116 L22 -60 Z" fill={GOLD} stroke={NAVY} strokeWidth={6} strokeLinejoin="round" />
        {[0, 1, 2].map((k) => (
          <g key={k} transform={`translate(-4 -150) rotate(${-60 + k * 60})`} opacity={zap > 0.2 && (f + k) % 4 < 3 ? 1 : 0}>
            <path d={bolt(k + 1)} fill="none" stroke="#BFE6FF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <path d={bolt(k + 1)} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </g>
      <g transform="translate(0 140)">
        <path d="M-205 -38 H205 L183 0 L205 38 H-205 L-183 0 Z" fill={GOLD} stroke={NAVY} strokeWidth={7} strokeLinejoin="round" />
        <text x={0} y={20} textAnchor="middle" fontFamily="Lilita One" fontSize={48} fill={NAVY}>WAND OF THOR</text>
      </g>
    </g>
  );
};
const Vision: React.FC<{w: number; f: number; aAt: number; bAt: number; end: number; zap: number}> = ({w, f, aAt, bAt, end, zap}) => {
  if (w < aAt || w > end + 8) return null;
  const s = w < end ? pop(w, aAt, 8) : 1 - ease((w - end) / 8);
  const swap = w >= bAt - 4 && w < bAt + 4 ? Math.abs(Math.cos((Math.PI * (w - bAt + 4)) / 8)) : 1;
  return (
    <g transform={`translate(${VC.x} ${VC.y}) scale(${s * swap} ${s})`}>
      <circle r={VC.r + 30} fill="#B98CFF" opacity={0.5} filter="url(#blur)" />
      <defs><clipPath id="vision"><circle r={VC.r} /></clipPath></defs>
      <g clipPath="url(#vision)">{w < bAt ? <CastleVision f={f} /> : <WandVision f={f} zap={zap} />}</g>
      <circle r={VC.r} fill="none" stroke={NAVY} strokeWidth={22} />
      <circle r={VC.r} fill="none" stroke="#C9A2FF" strokeWidth={10} />
      {[...Array(8)].map((_, i) => {
        const a = f / 30 + (i * Math.PI) / 4;
        return <Star4 key={i} x={Math.cos(a) * (VC.r + 4)} y={Math.sin(a) * (VC.r + 4)} r={14 + 6 * Math.sin(f / 5 + i)} col="#FFF6D6" />;
      })}
    </g>
  );
};

const W = {enter: 0, l1: 22, l2: 86, visA: 94, l3: 198, visB: 206, zap: 232, l1end: 82, visEnd: 300, think: 304, choice: 328, len: 452};
export const WIZ_X = 860, HERO_X = 270;
const wizLines: Line[] = [
  {at: W.l1, text: 'A dragon slayer! At last...', x: 800, bx: 440, y: 770, size: 58, until: W.l1end},
  {at: W.l2, text: 'The princess is locked at the top of the castle.', x: 800, bx: 440, y: 770, size: 58, until: W.l3 - 2},
  {at: W.l3, text: 'Rescue her... and the Wand of Thor is yours!', x: 800, bx: 440, y: 770, size: 58, until: W.visEnd + 2},
];
const heroLines: Line[] = [{at: W.think, text: 'Hmm...', x: HERO_X, think: true, until: W.choice + 6}];
const wizKeys: [number, number][] = [[0, -140], [18, HERO_X]];

const WizardShot: React.FC<{w: number; f: number}> = ({w, f}) => {
  const ball = Math.max(progress(w, W.visA - 6, 10) * (1 - progress(w, W.visEnd, 12)), 0);
  const zap = progress(w, W.zap, 4) * (1 - progress(w, W.zap + 40, 20));
  const raise = Math.max(pulse(w, W.l2, 50), pulse(w, W.l3 + 10, 60));
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <WizardRoom f={f} ball={ball} />
        <Wizard f={f} x={WIZ_X} scale={0.9} mouth={typing(w, wizLines)} raise={raise} glow={Math.max(ball, zap)} brows={w > 20 && w < 70 ? 1 : 0} />
        <Hero f={f} x={track(w, wizKeys)} walk={moving(w, wizKeys)} look={1} emo={w < 34 ? 'wow' : w < W.l2 ? 'happy' : w < W.l3 ? 'worried' : w < W.think ? 'wow' : 'think'}
          mouth={typing(w, heroLines)} sword={1} armour={1} armF={w >= W.think ? undefined : -60} />
        {/* sparkles drifting from the crystal ball into the vision */}
        {ball > 0.05 ? [...Array(6)].map((_, i) => {
          const u = ((w * 1.4 + i * 17) % 40) / 40;
          return <Star4 key={i} x={560 + Math.sin(u * 6 + i) * 30} y={GROUND - 206 + u * 260} r={10 * Math.sin(Math.PI * u)} col="#FFF6D6" />;
        }) : null}
        <Vision w={w} f={f} aAt={W.visA} bAt={W.visB} end={W.visEnd} zap={zap} />
      </svg>
      <Flash f={w} at={W.zap} col="#BFE6FF" max={0.3} />
      <Bubbles f={w} lines={wizLines} />
      <Bubbles f={w} lines={heroLines} />
      <Choice f={w} at={W.choice} a={['ACCEPT', GREEN]} b={['REFUSE', RED]} />
    </AbsoluteFill>
  );
};
const wizCues = (at: number): Cue[] => [
  [at, SFX('magic'), 0.35], ...[3, 9, 15].map((fr) => [at + fr, TT('tick'), 0.3] as Cue),
  [at + 22, SFX('huh'), 0.4],
  ...babble(wizLines.map((l) => ({...l, at: l.at + at})), 'wblip', 0.85),
  [at + W.visA, SFX('magic'), 0.55], [at + W.visA + 2, TT('sparkle'), 0.4],
  [at + W.visB, TT('whoosh'), 0.35], [at + W.zap, SFX('thunder'), 0.7], [at + W.zap + 4, TT('sparkle'), 0.5],
  ...babble(heroLines.map((l) => ({...l, at: l.at + at}))),
  [at + W.choice, TT('whoosh'), 0.5], [at + W.choice + 1, TT('pop'), 0.7], [at + W.choice + 5, TT('pop'), 0.7], [at + W.choice + 12, TT('sparkle'), 0.4],
];

// =====================================================================================================
const S = {fight: 0, pass: F.len, wiz: F.len + P.len};
export const CQ03_FRAMES = S.wiz + W.len;
const hud3 = (f: number): HudState => {
  const t = f - S.fight;
  return {
    hp: 100 - 20 * ease(progress(t, F.hit, 10)), coins: 50, weapon: 1, armour: 1,
    level: t >= F.lvl ? 2 : 1, levelUp: progress(t, F.lvl, 12),
    danger: t >= F.roar && t < F.hit + 14 ? 1 : 0,
    chapter: f < S.pass ? 'CHAPTER 3 · THE FIGHT' : f < S.wiz ? 'CHAPTER 3 · A HIDDEN DOOR' : 'CHAPTER 3 · THE WIZARD',
  };
};
export const CQ03Fight: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useFont();
  const shot = f < S.pass ? <FightShot t={f - S.fight} f={f} /> : f < S.wiz ? <PassageShot p={f - S.pass} f={f} /> : <WizardShot w={f - S.wiz} f={f} />;
  const cues = [...fightCues(S.fight), ...passCues(S.pass), ...wizCues(S.wiz)];
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {shot}
      {ready ? <Hud f={f} s={hud3(f)} /> : null}
      <Sounds cues={cues} />
      <Audio src={staticFile('cyoa/danger.wav')} volume={(fr) => 0.18 * Math.min(1, fr / 8) * (1 - clamp01((fr - F.win + 6) / 8))} />
      <Sequence from={F.win + 40} durationInFrames={S.wiz - F.win - 30}>
        <Audio src={staticFile('cyoa/theme.wav')} volume={(fr) => 0.32 * Math.min(1, fr / 20) * (1 - clamp01((fr - (S.wiz - F.win - 50)) / 20))} />
      </Sequence>
      <Sequence from={S.wiz - 6}>
        <Audio src={staticFile('cyoa/wizard.wav')} volume={(fr) => 0.42 * Math.min(1, fr / 15) * Math.min(1, (W.len + 6 - fr) / 20)} />
      </Sequence>
    </AbsoluteFill>
  );
};

// intro backdrop: where episode 2 ended (dragon awake; hero armed on the red path, bare-handed on the blue path)
export const ep03IntroBg = (armed: boolean) => (f: number) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <Defs />
    <Lair f={f} glow={0} />
    <g transform={DG}><Dragon f={f} s={{wake: 1, eye: 1, roar: 0, fire: 0}} /></g>
    <Hero f={f} x={armed ? 150 : 140} look={1} emo={armed ? 'determined' : 'worried'} sword={armed ? 1 : 0} armour={armed ? 1 : 0} armF={armed ? -60 : undefined} sweat={!armed} />
  </svg>
);
export const Ep03IntroBg = ep03IntroBg(true);

// =====================================================================================================
// BLUE PATH (episode 1 vote = BLUE, so episode 2 ended bare-handed). Stefan, 3 Dec 2026:
//   FIGHT: he punches the dragon (no effect), fire takes him to 20 HP, he runs. RUN: he runs at once.
//   Either way: out through blue, in through red, sword + armour (+10 HP) + gold, back through blue,
//   then the armed fight (fire -20 HP), the hidden door and the wizard -> ACCEPT or REFUSE.
//   HP on FIGHT: 100 -> 20 -> 30 (armour) -> 10. On RUN: 100 -> 80.
// =====================================================================================================
const BH = {cry: 4, charge: 14, p1: 34, p2: 42, p3: 50, roar: 60, fire: 64, fireDur: 14, hit: 71, nope: 92, run: 98, len: 120};
const bhKeys: [number, number][] = [[0, 140], [BH.charge, 140], [BH.charge + 16, 360], [BH.hit, 360], [BH.hit + 12, 170], [BH.run, 170], [BH.run + 20, -170]];
const bhLines: Line[] = [{at: BH.cry, text: 'HYAAA!', x: 180, until: BH.charge + 6}, {at: BH.nope, text: 'NOPE!', x: 200, until: BH.run + 12}];
const PUNCHES = [BH.p1, BH.p2, BH.p3];
const RN = {roar: 8, fire: 12, nope: 18, run: 30, len: 58};
const rnKeys: [number, number][] = [[0, 140], [RN.run, 140], [RN.run + 24, -170]];
const rnLines: Line[] = [{at: RN.nope, text: 'NOPE!', x: 200, until: RN.run + 14}];

// the opening beat in the lair: 'fight' = bare-handed attempt, 'run' = flees at once
const OpenShot: React.FC<{t: number; f: number; mode: 'fight' | 'run'}> = ({t, f, mode}) => {
  const fight = mode === 'fight';
  const K = fight ? bhKeys : rnKeys, lines = fight ? bhLines : rnLines;
  const roarAt = fight ? BH.roar : RN.roar, hitAt = fight ? BH.hit : RN.fire + 10;
  const roar = t < hitAt + 8 ? progress(t, roarAt, 6) : 1 - progress(t, hitAt + 8, 14);
  const d: DragonState = {wake: 1, eye: 1, roar, fire: 0, aim: fight ? -36 * roar : 0};
  const x = track(t, K);
  const knock = fight && t >= BH.hit && t < BH.hit + 12;
  const punch = fight ? Math.max(...PUNCHES.map((p) => pulse(t, p - 4, 8))) : 0;
  const shake = 12 * pulse(t, roarAt, hitAt + 10 - roarAt);
  const emo = fight ? (t < BH.p1 ? 'determined' : t < BH.roar ? 'worried' : 'shock') : t < RN.roar ? 'worried' : 'shock';
  const fleeing = t >= (fight ? BH.run : RN.run);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(t * 2.1) * shake}px, ${Math.cos(t * 2.7) * shake}px)`}}>
        <Defs />
        <Lair f={f} glow={roar} />
        <g transform={DG}>
          <Dragon f={f} s={d} />
          {fight ? <Fire f={t} at={BH.fire} dur={BH.fireDur} s={d} aimAt={toG(330, GROUND - 210)} /> : <Fire f={t} at={RN.fire} dur={20} s={d} />}
        </g>
        <Hero f={f} x={x} walk={!knock && moving(t, K)} look={fleeing ? -1 : 1} emo={emo} mouth={typing(t, lines)} sweat={t >= roarAt}
          armF={punch > 0 ? -40 - 55 * punch : undefined}
          jump={knock ? 50 * Math.sin((Math.PI * (t - BH.hit)) / 12) : !fight && t >= RN.roar && t < RN.roar + 10 ? 40 * Math.sin((Math.PI * (t - RN.roar)) / 10) : 0} />
        {fight ? <Smoke t={t} at={BH.hit} x={x} /> : null}
        {fight ? PUNCHES.map((p) => t >= p && t < p + 6 ? (
          <path key={p} transform={`translate(480 ${GROUND - 340}) scale(${pop(t, p, 3) * 0.8})`} d="M0 -30 L8 -9 L30 -8 L13 6 L19 28 L0 16 L-19 28 L-13 6 L-30 -8 L-8 -9 Z" fill="#FFFFFF" {...OL} strokeWidth={4} />
        ) : null) : null}
      </svg>
      {fight ? <Flash f={t} at={BH.hit} col="#FF4A4A" max={0.45} /> : <Flash f={t} at={RN.fire} col="#FFB347" max={0.25} />}
      {fight ? <Floater f={t} at={BH.hit + 2} text="-80 HP" x={260} y={720} col="#FF6B6B" /> : null}
      <Bubbles f={t} lines={lines} />
    </AbsoluteFill>
  );
};
// (no babble on "HYAAA!": it lands under the announcer's "You chose...")
const openCues = (at: number, mode: 'fight' | 'run'): Cue[] => mode === 'fight' ? [
  ...babble(bhLines.slice(1).map((l) => ({...l, at: l.at + at}))),
  [at + BH.charge, TT('whoosh'), 0.4], ...PUNCHES.map((p) => [at + p, TT('pop'), 0.6] as Cue), [at + BH.p3 + 4, TT('boing'), 0.4],
  [at + BH.roar, SFX('roar'), 0.7], [at + BH.fire, SFX('fire'), 0.6], [at + BH.hit, SFX('hurt'), 0.7], [at + BH.hit + 2, SFX('sting'), 0.6],
  [at + BH.nope - 6, SFX('gulp'), 0.6], [at + BH.run, TT('whoosh'), 0.5],
] : [
  [at + RN.roar, SFX('roar'), 0.7], [at + RN.fire, SFX('fire'), 0.6], [at + RN.roar + 2, SFX('sting'), 0.5],
  ...babble(rnLines.map((l) => ({...l, at: l.at + at}))), [at + RN.run, TT('whoosh'), 0.5],
];

// corridor dashes: out of blue -> into red (scared), then out of red -> into blue (armed)
const C = {len: 36, enter: 24};
const DashToRed: React.FC<{c: number; f: number}> = ({c, f}) => {
  const keys: [number, number][] = [[0, 200], [3, 200], [20, -200]];
  const enter = progress(c, C.enter, 10);
  return <Corridor f={f} red={{open: progress(c, 10, 10), inside: 'gold', eyes: 0}} blue={{open: 1, inside: 'dark', eyes: 1}}
    hero={{f, x: sx(track(c, keys), 0, 1), walk: moving(c, keys), look: -1, emo: 'shock', sweat: true,
      opacity: Math.min(progress(c, 0, 6), 1 - enter), scale: 1 - 0.15 * enter}} />;
};
const DashToBlue: React.FC<{c: number; f: number}> = ({c, f}) => {
  const keys: [number, number][] = [[0, -200], [3, -200], [20, 200]];
  const enter = progress(c, C.enter, 10);
  return <Corridor f={f} red={{open: 1, inside: 'gold', eyes: 0}} blue={{open: 1, inside: 'dark', eyes: 1}}
    hero={{f, x: sx(track(c, keys), 0, 1), walk: moving(c, keys), look: 1, emo: 'determined', sword: 1, armour: 1, armF: -60,
      opacity: Math.min(progress(c, 0, 6), 1 - enter), scale: 1 - 0.15 * enter}} />;
};

// a quicker treasure room (he's in a hurry this time)
const T2 = {swordGrab: 24, swordUp: 29, walk2: 42, armour: 58, walk3: 72, gold: 88, ready: 106, leave: 122, len: 142};
const t2Keys: [number, number][] = [[0, -120], [14, 160], [T2.walk2, 160], [T2.armour - 4, 470], [T2.walk3, 470], [T2.gold - 4, 690], [T2.leave, 690], [T2.leave + 18, -160]];
const t2Lines: Line[] = [{at: T2.ready, text: 'Round two.', x: 690, until: T2.leave + 10}];
const TreasureDash: React.FC<{t: number; f: number; heal: boolean}> = ({t, f, heal}) => {
  const swordGot = progress(t, T2.swordGrab, 8), armourGot = progress(t, T2.armour, 10);
  const raise = t >= T2.swordUp && t < T2.walk2 - 4 ? -165 : t >= T2.swordGrab && t < T2.swordUp ? -60 : undefined;
  const emo = t < T2.swordGrab ? 'worried' : t < T2.armour ? 'happy' : t < T2.gold ? 'determined' : t < T2.ready ? 'happy' : 'determined';
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <TreasureRoom f={f} swordTaken={swordGot} armourTaken={armourGot} goldTaken={progress(t, T2.gold, 20)} />
        <Hero f={f} x={track(t, t2Keys)} walk={moving(t, t2Keys)} look={t > T2.leave ? -1 : 1} emo={emo} mouth={typing(t, t2Lines)} sweat={t < T2.armour}
          sword={progress(t, T2.swordUp - 2, 6)} armour={armourGot > 0.5 ? progress(t, T2.armour + 4, 8) : 0} armF={raise}
          jump={t >= T2.swordUp && t < T2.swordUp + 10 ? 30 * Math.sin((Math.PI * (t - T2.swordUp)) / 10) : 0} />
        <CoinFlight f={t} at={T2.gold + 4} from={[TREASURE.pile + 40, GROUND - 120]} />
      </svg>
      <Flash f={t} at={T2.swordUp} col="#FFF6C8" max={0.35} />
      <Flash f={t} at={T2.armour + 4} col={heal ? '#8EF59A' : '#FFFFFF'} max={0.3} />
      <Floater f={t} at={T2.swordUp + 2} text="+ SWORD" x={160} y={700} />
      <Floater f={t} at={T2.armour + 6} text="+ ARMOUR" x={470} y={700} />
      {heal ? <Floater f={t} at={T2.armour + 14} text="+10 HP" x={250} y={860} col="#8EF59A" /> : null}
      <Floater f={t} at={T2.gold + 12} text="+50 GOLD" x={690} y={700} />
      <Bubbles f={t} lines={t2Lines} />
    </AbsoluteFill>
  );
};
const treasureCues = (at: number, heal: boolean): Cue[] => [
  ...[2, 7, 12].map((fr) => [at + fr, TT('tick'), 0.3] as Cue),
  [at + T2.swordGrab, SFX('clank'), 0.5], [at + T2.swordUp, TT('sparkle'), 0.6], [at + T2.swordUp + 2, TT('pop'), 0.5],
  [at + T2.armour + 4, SFX('clank'), 0.7], [at + T2.armour + 6, TT('pop'), 0.5], ...(heal ? [[at + T2.armour + 14, SFX('levelup'), 0.45] as Cue] : []),
  ...[...Array(8).keys()].map((i) => [at + T2.gold + 14 + i * 3, SFX('coin'), 0.45] as Cue),
  ...babble(t2Lines.map((l) => ({...l, at: l.at + at}))), [at + T2.leave + 22, TT('whoosh'), 0.4],
];

const Track: React.FC<{src: string; from: number; to: number; vol: number}> = ({src, from, to, vol}) => (
  <Sequence from={from} durationInFrames={to - from}>
    <Audio src={staticFile(src)} volume={(fr) => vol * Math.min(1, fr / 12, (to - from - fr) / 14)} />
  </Sequence>
);

const blueTimes = (mode: 'fight' | 'run') => {
  const open = mode === 'fight' ? brawl().len : RN.len;
  const c1 = open, tr = c1 + C.len, c2 = tr + T2.len, fight = c2 + C.len + 12; // fight t=0 after a 12-frame walk-in
  const pass = fight + F.len, wiz = pass + P.len;
  return {c1, tr, c2, fight, pass, wiz, end: wiz + W.len};
};
export const cq03BlueFrames = (mode: 'fight' | 'run') => blueTimes(mode).end;

export const CQ03Blue: React.FC<{mode: 'fight' | 'run'}> = ({mode}) => {
  const f = useCurrentFrame();
  const ready = useFont();
  const S2 = blueTimes(mode);
  const fight = mode === 'fight';
  const heal = fight; // armour gives +10 HP; on RUN he is already at full health
  const shot = f < S2.c1 ? (fight ? <DraftShot v={brawl()} t={f} f={f} /> : <OpenShot t={f} f={f} mode={mode} />)
    : f < S2.tr ? <DashToRed c={f - S2.c1} f={f} />
    : f < S2.c2 ? <TreasureDash t={f - S2.tr} f={f} heal={heal} />
    : f < S2.fight - 12 ? <DashToBlue c={f - S2.c2} f={f} />
    : f < S2.pass ? <FightShot t={f - S2.fight} f={f} walkIn />
    : f < S2.wiz ? <PassageShot p={f - S2.pass} f={f} /> : <WizardShot w={f - S2.wiz} f={f} />;
  const t = f - S2.fight, tt = f - S2.tr;
  const hp = (fight ? draftHp(brawl(), f) + (heal ? 10 * progress(tt, T2.armour + 8, 10) : 0) : 100) - 20 * ease(progress(t, F.hit, 10));
  const hud: HudState = {
    hp, coins: 50 * ease(clamp01((tt - T2.gold - 10) / 30)), weapon: clamp01((tt - T2.swordUp) / 10), armour: clamp01((tt - T2.armour - 4) / 10),
    level: t >= F.lvl ? 2 : 1, levelUp: progress(t, F.lvl, 12),
    danger: (fight ? draftDanger(brawl(), f) === 1 : f >= RN.roar && f < RN.run) || (t >= F.roar && t < F.hit + 14) ? 1 : 0,
    chapter: f < S2.c1 ? (fight ? 'CHAPTER 3 · BARE HANDS' : 'CHAPTER 3 · RUN!') : f < S2.c2 + C.len ? 'CHAPTER 3 · THE RED DOOR'
      : f < S2.pass ? 'CHAPTER 3 · ROUND TWO' : f < S2.wiz ? 'CHAPTER 3 · A HIDDEN DOOR' : 'CHAPTER 3 · THE WIZARD',
  };
  const cues: Cue[] = [
    ...(fight ? draftCues(brawl()) : openCues(0, mode)),
    ...[2, 8, 14].map((fr) => [S2.c1 + fr, TT('tick'), 0.3] as Cue), [S2.c1 + 10, SFX('creak'), 0.6], [S2.c1 + C.enter, TT('whoosh'), 0.4],
    ...treasureCues(S2.tr, heal),
    ...[4, 10, 16].map((fr) => [S2.c2 + fr, TT('tick'), 0.3] as Cue), [S2.c2 + C.enter, TT('whoosh'), 0.4], [S2.c2 + C.enter + 8, SFX('sting'), 0.5],
    ...fightCues(S2.fight), ...passCues(S2.pass), ...wizCues(S2.wiz),
  ];
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {shot}
      {ready ? <Hud f={f} s={hud} /> : null}
      <Sounds cues={cues} />
      <Track src="cyoa/danger.wav" from={0} to={S2.c1 + 14} vol={0.18} />
      <Track src="cyoa/theme.wav" from={S2.c1} to={S2.fight - 24} vol={0.26} />
      <Track src="cyoa/danger.wav" from={S2.fight - 26} to={S2.fight + F.win} vol={0.18} />
      <Track src="cyoa/theme.wav" from={S2.fight + F.win + 40} to={S2.wiz + 10} vol={0.32} />
      <Track src="cyoa/wizard.wav" from={S2.wiz - 6} to={S2.end} vol={0.42} />
    </AbsoluteFill>
  );
};
