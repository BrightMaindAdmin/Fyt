// Comment Quest episode 5: TAKE KEY (Stefan's story, 5 Dec 2026).
//   He takes the key (the amulet drops out of the gadget slot), walks on to a locked door and opens it with the key.
//   Inside, a troll with a club: a hard fight (shield breaks, 100 -> 70 -> 30 HP, knocked down), he gets up and beats it.
//   The troll drops an Elixir of Healing, which replaces the key in the gadget slot. He walks past the troll to a chest:
//   a FIRE SWORD. Through another door: two guards and the liar/truth-teller riddle. Open vote: most-liked comment wins.
// Cold open (Stefan, 5 Dec: test one change): the first ~1.5 s is the troll's big hit, close up, no HUD, then a rewind.
// Rule from Stefan: something must always be moving on screen.
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {NAVY, RED, clamp01, ease, easeOut, pop, useFont} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {AMULET_BLUE, Bubbles, Cue, ELIXIR, FireBlade, Flash, Floater, GOLD, GadgetIcon, Hero, Hud, HudState, Line, Sounds, babble, lerp, moving, progress, track, txt, typing} from './kit';
import {Bricks, Floor, Torch} from './rooms';
import {Defs, SFX, Slash, Smoke, Star4, TT, pulse, swing} from './Ep03';
import {Amulet, CastleHall, ItemCard, SLOT, ShieldBubble, SkKey, Skeleton, Track} from './Ep04';

const FIRE = '#FF7A1A', WOOD = '#8B5A2B';

// =====================================================================================================
// timeline (episode frame m). Three scenes joined by iris wipes: A hall + locked door, B troll dungeon + chest, C guards.
// =====================================================================================================
const A = {walk0: 4, keyGrab: 18, keySlot: 34, amOut: 36, amLand: 54, walk1: 60, door: 98, push: 100, keyOut: 116, keyIn: 130, turn: 132,
  drop: 140, keyBack: 142, keyHome: 156, open: 148, opened: 166, walkIn: 168, iris: 180, len: 194};
const B = {in: 0, roar: 26, s1: 64, h1: 88, s2: 108, lie: 118, up: 138, stand: 150, h2: 166, h3: 180, s3: 198, jump: 190, land: 214,
  big: 228, ko: 232, thud: 254, elix: 260, elixLand: 280, card: 284, elixFly: 312, elixSlot: 326, keyLand: 344,
  walk3: 346, chest: 394, lid: 398, swordUp: 408, swordCard: 420, swordFly: 452, ignite: 466, walk4: 494, door2: 520, walkIn: 530, iris: 540, len: 554};
const C = {walk: 0, halt: 16, l1: 30, l2: 94, l3: 142, l4: 192, l5: 256, think: 296, vote: 312, len: 462};
const SB = A.len, SC = A.len + B.len;
export const CQ05_MAIN_FRAMES = SC + C.len;
const COLD = {len: 30, rew: 16}; // cold open: 34 frames of the big hit, then a 16-frame rewind
export const CQ05_COLD_FRAMES = COLD.len + COLD.rew;

// world <-> screen: scene A pans 0 -> 1080, scene B pans 2160 -> 3240, scene C is still at 4320
const camA = (a: number) => track(a, [[A.walk1 + 4, 0], [A.door, 1080]]);
const camB = (b: number) => 2160 + track(b, [[B.walk3 + 4, 0], [B.chest - 4, 1080]]);

// =====================================================================================================
// props
// =====================================================================================================
// big wooden door in a stone arch. open: 0..1 swings toward the viewer (hinge at the right edge). lock: padlock state.
const Door: React.FC<{x: number; f: number; open: number; rattle?: number; dark?: string; lock?: {y: number; r: number; off: number} | null; w?: number; h?: number}> =
  ({x, f, open, rattle = 0, dark = '#07060E', lock = null, w = 300, h = 520}) => {
    const L = x - w / 2, R = x + w / 2, T = GROUND - h;
    const sx = 1 - 0.88 * ease(open);
    const jig = rattle * Math.sin(f * 2.6) * 6;
    return (
      <g>
        <path d={`M${L - 46} ${GROUND} V${T + 40} A${w / 2 + 46} ${w / 2 + 46} 0 0 1 ${R + 46} ${T + 40} V${GROUND} Z`} fill="#5A6280" {...OL} strokeWidth={8} />
        {[...Array(9)].map((_, i) => { const a = Math.PI - (i / 8) * Math.PI, rr = w / 2 + 23;
          return <path key={i} d={`M${x + Math.cos(a) * (w / 2)} ${T + 40 - Math.sin(a) * (w / 2)} L${x + Math.cos(a) * (w / 2 + 46)} ${T + 40 - Math.sin(a) * (w / 2 + 46)}`} stroke="#3E4560" strokeWidth={5} opacity={rr ? 1 : 0} />; })}
        <path d={`M${L} ${GROUND} V${T + 40} A${w / 2} ${w / 2} 0 0 1 ${R} ${T + 40} V${GROUND} Z`} fill={dark} {...OL} strokeWidth={6} />
        <g transform={`translate(${R + jig} 0) scale(${sx} 1) translate(${-R} 0)`}>
          <path d={`M${L} ${GROUND} V${T + 40} A${w / 2} ${w / 2} 0 0 1 ${R} ${T + 40} V${GROUND} Z`} fill={open > 0.05 ? '#7A4E2D' : '#8B5A2B'} {...OL} strokeWidth={6} />
          {[1, 2, 3, 4].map((k) => <path key={k} d={`M${L + (k * w) / 5} ${T + 40 - (k === 2 || k === 3 ? w * 0.48 : w * 0.38)} V${GROUND - 4}`} stroke="#5E3B1E" strokeWidth={6} />)}
          {[0.28, 0.78].map((k) => <rect key={k} x={L} y={T + 40 + (h - 40) * k - 12} width={w} height={24} fill="#4A4E5E" {...OL} strokeWidth={4} />)}
          {[0.28, 0.78].map((k) => [0.12, 0.5, 0.88].map((q) => <circle key={`${k}${q}`} cx={L + w * q} cy={T + 40 + (h - 40) * k} r={5} fill="#9AA2B6" />))}
          <circle cx={L + 44} cy={GROUND - 270} r={16} fill="#4A4E5E" {...OL} strokeWidth={4} />
        </g>
        {lock ? (
          <g transform={`translate(${L + 44 + jig} ${GROUND - 270 + lock.off}) rotate(${lock.r})`}>
            <path d="M-20 -8 V-34 A20 20 0 0 1 20 -34 V-8" fill="none" stroke="#9AA2B6" strokeWidth={12} />
            <path d="M-20 -8 V-34 A20 20 0 0 1 20 -34 V-8" fill="none" stroke={NAVY} strokeWidth={4} opacity={0.5} />
            <rect x={-32} y={-12} width={64} height={56} rx={10} fill={GOLD} {...OL} strokeWidth={5} />
            <circle cx={0} cy={10} r={7} fill={NAVY} /><rect x={-3} y={12} width={6} height={16} rx={2} fill={NAVY} />
          </g>
        ) : null}
      </g>
    );
  };

// the troll: faces left, origin at its feet. arm: front-arm angle (0 = hanging, 90 = straight at the hero, 200 = raised overhead)
type TrollState = {arm?: number; roar?: number; hit?: number; ko?: number; look?: number; eyes?: number};
const trollArm = (t: number, at: number, end = 70) => { // smash landing at `at`
  if (t < at - 14 || t > at + 22) return undefined;
  if (t < at - 4) return lerp(35, 205, ease((t - (at - 14)) / 10));
  if (t < at) return lerp(205, end, easeOut((t - (at - 4)) / 4));
  if (t < at + 8) return end;
  return lerp(end, 35, ease((t - at - 8) / 14));
};
const Troll: React.FC<{f: number; x: number; s: TrollState}> = ({f, x, s}) => {
  const ko = ease(clamp01(s.ko ?? 0)), roar = clamp01(s.roar ?? 0), hit = s.hit ?? 0;
  const arm = s.arm ?? 35 + 4 * Math.sin(f / 8);
  const breathe = 1 + 0.025 * Math.sin(f / 9);
  const blink = (f % 97) > 94 || (s.eyes ?? 1) < 0.5 ? 0.15 : 1;
  const dizzy = ko > 0.9;
  const snarl = 0.35 + 0.65 * roar; // the mouth is always a little open: teeth showing
  const sk = '#5C7547', skD = '#3E5432', skL = '#738C5A';
  const glowEye = dizzy ? 0 : 0.7 + 0.3 * Math.sin(f / 4);
  return (
    <g transform={`translate(${x} ${GROUND}) rotate(${84 * ko + 8 * hit} 90 0)`}>
      <ellipse cx={0} cy={4} rx={180} ry={22} fill="#000" opacity={0.3 * (1 - ko)} />
      {/* back arm */}
      <g transform={`translate(120 -420) rotate(${-12 + 5 * Math.sin(f / 9)})`}>
        <path d="M-32 0 Q-40 100 -26 190 L26 190 Q40 100 32 0 Z" fill={skD} {...OL} />
        <path d="M-40 176 Q0 236 40 176 Q46 222 0 240 Q-46 222 -40 176 Z" fill={skD} {...OL} />
        {[-24, -2, 20].map((cx) => <path key={cx} d={`M${cx} 234 l6 16 l6 -14`} fill="#D9CFAE" stroke={NAVY} strokeWidth={3} />)}
      </g>
      {/* legs: thick, clawed */}
      {[-56, 56].map((lx) => (
        <g key={lx}>
          <path d={`M${lx - 40} -210 Q${lx - 46} -100 ${lx - 34} -16 L${lx + 34} -16 Q${lx + 44} -110 ${lx + 40} -210 Z`} fill={skD} {...OL} />
          <path d={`M${lx - 88} -2 Q${lx - 90} -40 ${lx - 30} -42 L${lx + 40} -36 Q${lx + 50} -10 ${lx + 40} 0 Z`} fill={skD} {...OL} />
          {[0, 1, 2].map((k) => <path key={k} d={`M${lx - 86 + k * 20} -6 l-14 6 l12 4 Z`} fill="#D9CFAE" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />)}
        </g>
      ))}
      <g transform={`translate(0 -300) scale(${breathe}) translate(0 300)`}>
        {/* body: hunched, heavy */}
        <path d="M-170 -300 Q-200 -480 -50 -520 Q140 -560 170 -390 Q186 -250 136 -196 Q0 -150 -136 -196 Q-180 -240 -170 -300 Z" fill={sk} {...OL} />
        <path d="M-150 -300 Q-140 -220 -40 -206 Q60 -200 110 -250" fill="none" stroke={skD} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        {/* scars + warts */}
        <path d="M-90 -400 l60 40 M-80 -414 l-6 10 M-60 -394 l-8 12 M-40 -380 l-8 12" stroke="#8E3B3B" strokeWidth={6} strokeLinecap="round" />
        {[[40, -330, 9], [70, -420, 7], [-110, -270, 8], [100, -290, 6]].map(([wx, wy, r], i) => <circle key={i} cx={wx} cy={wy} r={r} fill={skL} stroke={NAVY} strokeWidth={3} />)}
        {/* spiked iron pauldron on the far shoulder */}
        <path d="M40 -500 Q120 -540 176 -460 Q150 -430 60 -440 Z" fill="#4A4E5E" {...OL} />
        {[[70, -520], [110, -532], [150, -510]].map(([px, py], i) => <path key={i} d={`M${px - 12} ${py + 8} L${px} ${py - 34} L${px + 12} ${py + 8} Z`} fill="#9AA2B6" {...OL} strokeWidth={4} />)}
        {/* belt + loincloth + bone trophies */}
        <path d="M-146 -230 Q0 -196 150 -230 L126 -138 L70 -160 L14 -122 L-48 -158 L-118 -136 Z" fill="#4E3320" {...OL} />
        <path d="M-150 -226 Q0 -190 154 -226" fill="none" stroke="#2A1C12" strokeWidth={16} />
        <circle cx={0} cy={-206} r={20} fill="#9AA2B6" {...OL} strokeWidth={4} />
        <g transform="translate(-90 -214) rotate(20)"><rect x={-6} y={0} width={12} height={46} rx={6} fill="#E9E3C8" stroke={NAVY} strokeWidth={3} /><circle cx={0} cy={50} r={12} fill="#E9E3C8" stroke={NAVY} strokeWidth={3} /><circle cx={-4} cy={48} r={3} fill={NAVY} /><circle cx={5} cy={48} r={3} fill={NAVY} /></g>
        {/* head: low, forward, scowling */}
        <g transform={`translate(-128 -500) rotate(${-10 * roar + 5 * Math.sin(f / 13) + (s.look ?? 0) * 8})`}>
          <path d="M54 -40 L118 -96 L84 -8 Z" fill={skD} {...OL} strokeWidth={5} />
          <path d="M-84 -10 Q-86 -84 -6 -86 Q74 -84 76 -8 Q78 60 0 80 Q-80 70 -84 -10 Z" fill={sk} {...OL} />
          {[...Array(5)].map((_, i) => <path key={i} d={`M${-26 + i * 14} -82 q${-10 + i * 4} -30 ${-20 + i * 6} -40`} fill="none" stroke={NAVY} strokeWidth={6} strokeLinecap="round" />)}
          {/* heavy brow ridge, angled down to the middle */}
          <path d="M-88 -40 Q-60 -18 -28 -14 Q2 -18 30 -40 Q2 -54 -30 -46 Q-60 -56 -88 -40 Z" fill={skD} {...OL} strokeWidth={5} />
          {/* deep sockets + glowing eyes */}
          {[-56, -6].map((ex, i) => (
            <g key={ex}>
              <ellipse cx={ex} cy={-6} rx={17} ry={12} fill="#1A1410" />
              {blink > 0.5 && !dizzy ? <>
                <circle cx={ex - 3} cy={-6} r={16} fill="#FF3B1F" opacity={0.45 * glowEye} filter="url(#blur)" />
                <ellipse cx={ex - 3} cy={-6} rx={9} ry={6 * blink} fill="#FFD23A" />
                <ellipse cx={ex - 5} cy={-6} rx={3} ry={5} fill="#7A1A10" />
              </> : dizzy ? <path d={`M${ex - 7} -13 l14 14 M${ex + 7} -13 l-14 14`} stroke="#FFD23A" strokeWidth={4} /> : null}
              <path d={i ? `M${ex - 22} -26 L${ex + 18} -36` : `M${ex - 20} -34 L${ex + 20} -22`} stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
            </g>
          ))}
          {/* flat broad nose */}
          <path d="M-104 6 Q-110 30 -80 34 Q-60 30 -58 14 Q-70 -4 -104 6 Z" fill={skD} {...OL} strokeWidth={5} />
          <circle cx={-90} cy={24} r={4} fill={NAVY} /><circle cx={-72} cy={24} r={4} fill={NAVY} />
          {/* snarling mouth: jagged teeth top and bottom, big tusks */}
          <path d={`M-96 ${46} Q-30 ${38 - 6 * snarl} 46 ${40} Q30 ${50 + 46 * snarl} -30 ${54 + 50 * snarl} Q-80 ${52 + 36 * snarl} -96 46 Z`} fill="#3A1212" {...OL} strokeWidth={5} />
          <path d={`M-86 ${46} l10 14 l8 -12 l10 14 l8 -12 l10 14 l8 -12 l10 14 l8 -12 l10 14 l8 -12 l10 12 l8 -14`} fill="#EDE6CF" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M-74 ${52 + 40 * snarl} l8 -12 l8 12 l8 -12 l8 12 l8 -12 l8 12 l8 -12 l8 12 l8 -12 l8 12`} fill="#EDE6CF" stroke={NAVY} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M-84 ${58 + 34 * snarl} q-6 -44 10 -60 q4 30 4 58 Z M22 ${54 + 34 * snarl} q-4 -44 14 -58 q2 30 -2 56 Z`} fill="#F4EBD0" {...OL} strokeWidth={4} />
          {roar > 0.2 ? <path d={`M-40 ${60 + 50 * snarl} q4 ${20 + 20 * Math.abs(Math.sin(f / 4))} 0 ${34 + 20 * Math.abs(Math.sin(f / 4))}`} fill="none" stroke="#BFE3E8" strokeWidth={5} strokeLinecap="round" opacity={0.8} /> : null}
          <path d="M20 -66 l-28 40" stroke="#8E3B3B" strokeWidth={5} strokeLinecap="round" />
        </g>
        {/* front arm + iron-studded club */}
        <g transform={`translate(-118 -420) rotate(${arm})`}>
          <g>
            <path d="M-18 150 L18 150 L54 404 Q0 468 -54 404 Z" fill="#5E3B1E" {...OL} />
            <path d="M-6 170 L-16 390 M10 180 L22 370" stroke="#3E2612" strokeWidth={5} />
            <rect x={-30} y={300} width={60} height={20} rx={6} fill="#4A4E5E" {...OL} strokeWidth={4} transform="rotate(0)" />
            {[[-52, 356, -1], [54, 372, 1], [-50, 412, -1], [52, 428, 1], [-30, 448, -1], [30, 452, 1], [0, 462, 0]].map(([px, py, d], i) => (
              <path key={i} d={d === 0 ? `M${px - 12} ${py} L${px} ${py + 38} L${px + 12} ${py} Z` : `M${px} ${py - 12} L${px + d * 34} ${py} L${px} ${py + 12} Z`} fill="#AEB6C6" {...OL} strokeWidth={4} />
            ))}
          </g>
          <path d="M-38 -10 Q-48 90 -30 186 L30 186 Q48 90 38 -10 Z" fill={sk} {...OL} />
          <path d="M-46 170 Q0 236 46 170 Q52 220 0 238 Q-52 220 -46 170 Z" fill={sk} {...OL} />
          <path d="M-30 60 l22 30" stroke="#8E3B3B" strokeWidth={5} strokeLinecap="round" />
        </g>
      </g>
      {dizzy ? [0, 1, 2].map((k) => { const a = f / 7 + (k * Math.PI * 2) / 3;
        return <g key={k} transform={`translate(${-128 + Math.cos(a) * 90} ${-620 + Math.sin(a) * 26})`}><Star4 x={0} y={0} r={20} col={GOLD} /></g>; }) : null}
    </g>
  );
};

// a guard in a great helm with a halberd. faces left. col: tabard colour. talk: 0..1 bob; lower: 0..1 halberd lowered at the hero
const Guard: React.FC<{f: number; x: number; col: string; trim: string; talk?: number; lower?: number; seed?: number}> = ({f, x, col, trim, talk = 0, lower = 0, seed = 0}) => {
  const bob = Math.sin(f / 7 + seed) * 2 - talk * Math.abs(Math.sin(f / 2.2)) * 6;
  const glow = 0.6 + 0.4 * talk * Math.abs(Math.sin(f / 2.2));
  const blink = (f + seed * 31) % 89 > 86 ? 0.2 : 1;
  return (
    <g transform={`translate(${x} ${GROUND})`}>
      <ellipse cx={0} cy={4} rx={80} ry={14} fill="#000" opacity={0.25} />
      <g transform={`translate(0 ${bob})`}>
        {/* halberd (held in the front hand) */}
        <g transform={`translate(-70 -220) rotate(${-48 * ease(lower)})`}>
          <rect x={-7} y={-460} width={14} height={640} rx={6} fill="#6B4423" {...OL} strokeWidth={5} />
          <path d="M0 -470 L-14 -520 L0 -580 L14 -520 Z" fill="#C3CBD8" {...OL} strokeWidth={5} />
          <path d="M-6 -470 Q-80 -470 -86 -410 Q-50 -430 -6 -420 Z" fill="#C3CBD8" {...OL} strokeWidth={5} />
          <path d="M6 -460 L40 -470 L30 -440 Z" fill="#C3CBD8" {...OL} strokeWidth={4} />
          <path d="M-8 -410 q8 18 0 34 q-8 -18 0 -34 Z" fill={col} stroke={NAVY} strokeWidth={3} />
        </g>
        {[-26, 26].map((lx) => (
          <g key={lx}>
            <rect x={lx - 20} y={-120} width={40} height={112} rx={14} fill="#8D97A8" {...OL} />
            <path d={`M${lx - 30} -18 h48 a12 12 0 0 1 12 12 v10 h-60 Z`} fill="#4A4E5E" {...OL} />
          </g>
        ))}
        <rect x={68} y={-330} width={36} height={150} rx={18} fill="#8D97A8" {...OL} />
        <path d="M-64 -340 Q0 -360 64 -340 L60 -110 Q0 -96 -60 -110 Z" fill="#8D97A8" {...OL} />
        <path d="M-48 -330 L48 -330 L44 -104 L0 -86 L-44 -104 Z" fill={col} {...OL} />
        <path d="M-48 -330 L48 -330 L44 -104 L0 -86 L-44 -104 Z" fill="none" stroke={trim} strokeWidth={6} transform="translate(0 -215) scale(0.86) translate(0 215)" />
        <path d="M0 -270 l22 26 l-22 26 l-22 -26 Z" fill={trim} {...OL} strokeWidth={4} />
        <rect x={-62} y={-130} width={124} height={18} rx={6} fill="#5E3B1E" {...OL} strokeWidth={4} />
        {/* great helm */}
        <g transform="translate(0 -350)">
          <path d={`M-4 -132 Q30 -190 6 -228 Q${46 + Math.sin(f / 6 + seed) * 6} -186 26 -132 Z`} fill={col} {...OL} strokeWidth={5} />
          <path d="M-62 0 V-92 Q-62 -140 0 -142 Q62 -140 62 -92 V0 Q0 14 -62 0 Z" fill="#C3CBD8" {...OL} />
          <rect x={-66} y={-82} width={132} height={26} rx={8} fill="#141428" {...OL} strokeWidth={5} />
          {[-32, -4].map((ex) => <ellipse key={ex} cx={ex} cy={-69} rx={9} ry={7 * blink} fill="#FFF6C8" opacity={glow} />)}
          {[-32, -4].map((ex) => <circle key={`g${ex}`} cx={ex} cy={-69} r={18} fill="#FFF6C8" opacity={0.25 * glow} filter="url(#blur)" />)}
          <path d="M0 -50 V-8" stroke="#8D97A8" strokeWidth={6} />
          {[-40, -24, 24, 40].map((hx) => <circle key={hx} cx={hx} cy={-30} r={4} fill="#5A6280" />)}
        </g>
        <rect x={-104} y={-330} width={36} height={130} rx={18} fill="#8D97A8" {...OL} transform={`rotate(${-20 - 20 * ease(lower)} -86 -330)`} />
      </g>
    </g>
  );
};

const Chest: React.FC<{x: number; f: number; lid: number; glow: number}> = ({x, f, lid, glow}) => (
  <g>
    {glow > 0 ? (
      <g opacity={glow}>
        <path d={`M${x - 90} ${GROUND - 120} L${x - 200} 300 L${x + 200} 300 L${x + 90} ${GROUND - 120} Z`} fill="#FFD27A" opacity={0.35} filter="url(#blur)" />
        {[...Array(8)].map((_, i) => { const u = ((f * 1.4 + i * 17) % 50) / 50;
          return <circle key={i} cx={x + (rnd(i, 91) - 0.5) * 180} cy={GROUND - 120 - u * 500} r={5 + rnd(i, 92) * 5} fill="#FFF3B0" opacity={Math.sin(Math.PI * u)} />; })}
      </g>
    ) : null}
    <rect x={x - 120} y={GROUND - 130} width={240} height={130} rx={12} fill={WOOD} {...OL} />
    {[-80, 80].map((bx) => <rect key={bx} x={x + bx - 12} y={GROUND - 130} width={24} height={130} fill={GOLD} {...OL} strokeWidth={4} />)}
    <rect x={x - 22} y={GROUND - 112} width={44} height={40} rx={6} fill={GOLD} {...OL} strokeWidth={4} />
    <g transform={`rotate(${110 * ease(lid)} ${x + 120} ${GROUND - 130})`}>
      <path d={`M${x - 124} ${GROUND - 130} V${GROUND - 170} Q${x} ${GROUND - 250} ${x + 124} ${GROUND - 170} V${GROUND - 130} Z`} fill="#9A6634" {...OL} />
      {[-80, 80].map((bx) => <path key={bx} d={`M${x + bx - 12} ${GROUND - 130} V${GROUND - 196 + Math.abs(bx) * 0.3} h24 V${GROUND - 130} Z`} fill={GOLD} {...OL} strokeWidth={4} />)}
    </g>
  </g>
);

const FireSword: React.FC<{x: number; y: number; r: number; s: number; f: number}> = ({x, y, r, s, f}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <circle cx={0} cy={-150} r={190} fill="#FF6A1A" opacity={0.25 + 0.08 * Math.sin(f / 3)} filter="url(#blur)" />
    <g transform="translate(0 40)">
      <FireBlade f={f} len={330} base={-40} w={24} k={1.5} />
      <rect x={-56} y={-46} width={112} height={24} rx={10} fill={GOLD} {...OL} strokeWidth={5} />
      <path d="M-56 -34 q-22 -4 -26 -24 M56 -34 q22 -4 26 -24" fill="none" stroke={GOLD} strokeWidth={12} strokeLinecap="round" />
      <path d="M-56 -34 q-22 -4 -26 -24 M56 -34 q22 -4 26 -24" fill="none" stroke={NAVY} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      <circle cx={0} cy={-34} r={12} fill="#E0242B" stroke={NAVY} strokeWidth={4} /><circle cx={-3} cy={-37} r={3} fill="#fff" opacity={0.8} />
      <rect x={-12} y={-22} width={24} height={64} rx={8} fill="#6B4423" {...OL} strokeWidth={5} />
      {[0, 1, 2].map((k) => <path key={k} d={`M-12 ${-12 + k * 18} L12 ${-4 + k * 18}`} stroke="#3E2612" strokeWidth={4} />)}
      <circle cx={0} cy={50} r={15} fill={GOLD} {...OL} strokeWidth={5} />
    </g>
  </g>
);
const Elixir: React.FC<{x: number; y: number; r: number; s: number; f: number}> = ({x, y, r, s, f}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <circle r={84} fill={ELIXIR} opacity={0.35 + 0.12 * Math.sin(f / 4)} filter="url(#blur)" />
    <g transform="scale(6.5) translate(-12 -12)"><GadgetIcon kind="elixir" f={f} /></g>
  </g>
);

// iris wipe: black everywhere except a circle of radius r around (cx, cy)
const Iris: React.FC<{r: number; cx: number; cy: number}> = ({r, cx, cy}) => r > 1500 ? null : (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <path fillRule="evenodd" fill="#05040A" d={`M0 0 H1080 V1920 H0 Z M${cx - Math.max(0, r)} ${cy} a${Math.max(0, r)} ${Math.max(0, r)} 0 1 0 ${2 * Math.max(0, r)} 0 a${Math.max(0, r)} ${Math.max(0, r)} 0 1 0 ${-2 * Math.max(0, r)} 0 Z`} />
      <circle cx={cx} cy={cy} r={Math.max(0, r)} fill="none" stroke={NAVY} strokeWidth={14} />
    </svg>
  </AbsoluteFill>
);
const irisR = (t: number, close: number, open: number | null) => {
  if (open !== null && t < open + 14) return 1600 * ease(progress(t, open, 14));
  return 1600 * (1 - ease(progress(t, close, 14)));
};

// stone walls for a world segment at world x0
const Wall: React.FC<{x0: number; f: number; dungeon?: boolean; warm?: boolean; torches?: number[]}> = ({x0, f, dungeon, warm, torches = []}) => (
  <g transform={`translate(${x0} 0)`}>
    <rect x={0} y={0} width={1081} height={1920} fill={dungeon ? '#10141C' : warm ? '#1E1626' : '#141A2C'} />
    <Bricks top={470} bottom={GROUND} cols={dungeon ? ['#2E3A3A', '#334040', '#2A3434'] : warm ? ['#4A3A48', '#52404E', '#44343F'] : ['#3A4560', '#414C68', '#36405A']} mortar={dungeon ? '#1A2222' : warm ? '#2A1E28' : '#222A40'} seed={dungeon ? 21 + x0 : 31 + x0} />
    {dungeon ? [200, 760].map((cx, i) => ( // hanging chains
      <g key={cx} transform={`rotate(${Math.sin(f / 20 + i) * 3} ${cx} 470)`}>
        {[...Array(7)].map((_, k) => <ellipse key={k} cx={cx} cy={490 + k * 30} rx={9} ry={16} fill="none" stroke="#6E7788" strokeWidth={6} />)}
        <path d={`M${cx - 18} 700 q18 30 36 0`} fill="none" stroke="#6E7788" strokeWidth={8} />
      </g>
    )) : null}
    {torches.map((tx) => <Torch key={tx} x={tx} y={880} f={f} s={0.85} />)}
    <Floor top={dungeon ? '#46524E' : warm ? '#6A5466' : '#56607E'} fill={dungeon ? '#1C2224' : warm ? '#2A2030' : '#262C40'} tile={dungeon ? '#262E30' : warm ? '#34283A' : '#30374F'} />
    {[...Array(10)].map((_, i) => {
      const t = ((f * (0.4 + rnd(i, 81 + x0) * 0.4) + rnd(i, 82) * 300) % 300) / 300;
      return <circle key={i} cx={rnd(i, 83 + x0) * 1080 + Math.sin(t * 6 + i) * 30} cy={GROUND - 30 - t * 700} r={2 + rnd(i, 84) * 3} fill="#FFE3B0" opacity={Math.sin(Math.PI * t) * 0.45} />;
    })}
  </g>
);
const BonePile: React.FC<{x: number}> = ({x}) => (
  <g>{[[-40, -10, 20], [10, -16, -30], [40, -8, 70], [-10, -26, 100]].map(([dx, dy, r], i) => (
    <g key={i} transform={`translate(${x + dx} ${GROUND + dy}) rotate(${r})`}>
      <rect x={-34} y={-7} width={68} height={14} rx={7} fill="#EDE6D3" stroke={NAVY} strokeWidth={4} />
      {[-34, 34].map((ex) => <circle key={ex} cx={ex} cy={0} r={11} fill="#EDE6D3" stroke={NAVY} strokeWidth={4} />)}
    </g>
  ))}</g>
);

// =====================================================================================================
// scene A: take the key, walk to the locked door, unlock it (local a)
// =====================================================================================================
const KEY_REST: [number, number] = [790, 900];
const LOCK_W: [number, number] = [1780 - 150 + 44, GROUND - 270]; // padlock in world coords (door at 1780, w 300)
const heroA: [number, number][] = [[0, 560], [A.walk0, 560], [A.keyGrab - 2, 660], [A.walk1, 660], [A.door, 1540], [A.walkIn, 1540], [A.walkIn + 16, 1690]];
const SceneA: React.FC<{a: number; f: number}> = ({a, f}) => {
  const cam = camA(a), hx = track(a, heroA);
  const keyS = ((): [number, number, number, number] | null => { // screen x, y, scale, rot
    if (a < A.keySlot) {
      if (a < A.keyGrab) return [KEY_REST[0] + Math.sin(f / 11) * 12, KEY_REST[1] + Math.sin(f / 7) * 16, 1, Math.sin(f / 9) * 10];
      const u = ease(progress(a, A.keyGrab, A.keySlot - A.keyGrab));
      return [lerp(KEY_REST[0], SLOT[0], u), lerp(KEY_REST[1], SLOT[1], u) - 160 * Math.sin(Math.PI * u), 1 - 0.55 * u, 360 * u];
    }
    if (a >= A.keyOut && a < A.keyHome) {
      const lock: [number, number] = [LOCK_W[0] - cam - 10, LOCK_W[1] + 10];
      if (a < A.keyIn) { const u = ease(progress(a, A.keyOut, A.keyIn - A.keyOut)); return [lerp(SLOT[0], lock[0], u), lerp(SLOT[1], lock[1], u) - 140 * Math.sin(Math.PI * u), 0.45 + 0.2 * u, lerp(0, -90, u)]; }
      if (a < A.keyBack) return [lock[0], lock[1], 0.65, -90 + 90 * ease(progress(a, A.turn, 6))];
      const u = ease(progress(a, A.keyBack, A.keyHome - A.keyBack)); return [lerp(lock[0], SLOT[0], u), lerp(lock[1], SLOT[1], u) - 120 * Math.sin(Math.PI * u), 0.65 - 0.2 * u, 360 * u];
    }
    return null;
  })();
  const am = ((): [number, number, number, number] | null => {
    if (a < A.amOut) return null;
    const land: [number, number] = [930, GROUND - 34];
    if (a < A.amLand) { const u = progress(a, A.amOut, A.amLand - A.amOut); return [lerp(SLOT[0], land[0], u), lerp(SLOT[1], land[1], u * u) - 120 * Math.sin(Math.PI * u), 0.45 + 0.25 * u, 540 * u]; }
    return [land[0] - cam, land[1] - 10 * Math.abs(Math.sin((a - A.amLand) / 3)) * (1 - progress(a, A.amLand, 12)), 0.7, 90];
  })();
  const lockOff = a < A.drop ? 0 : (GROUND - 30 - LOCK_W[1]) * Math.min(1, ((a - A.drop) / 12) ** 2);
  const lockR = a < A.drop ? (a >= A.turn && a < A.drop ? Math.sin(a * 2) * 4 : 0) : 90 * progress(a, A.drop, 12);
  const pushing = a >= A.push && a < A.push + 12;
  const into = progress(a, A.walkIn + 6, 12);
  const emo = a < A.keySlot ? 'happy' : a >= A.push && a < A.keyOut ? 'worried' : a >= A.keyIn && a < A.opened ? 'wow' : 'determined';
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <g transform={`translate(${-cam} 0)`}>
          <CastleHall f={f} />
          <Wall x0={1080} f={f} torches={[300]} />
          <Skeleton f={f} x={760} helmet horns seed={3} s={{scatter: 1, eyes: 0, helmetOff: [260, 0, 360]}} />
          <Skeleton f={f} x={700} helmet seed={2} s={{scatter: 1, eyes: 0, helmetOff: [-156, 0, 360]}} />
          <Skeleton f={f} x={640} seed={1} s={{scatter: 1, eyes: 0}} />
          <Door x={1780} f={f} open={progress(a, A.open, A.opened - A.open)} rattle={pushing ? 1 - progress(a, A.push, 12) : 0}
            lock={a < A.drop + 14 ? {y: LOCK_W[1], r: lockR, off: lockOff} : null} />
          <g opacity={1 - 0.75 * into} transform={`translate(${hx} ${GROUND}) scale(${1 - 0.12 * into}) translate(${-hx} ${-GROUND})`}>
            <Hero f={f} x={hx} look={a < A.keyGrab ? 1 : a < A.walk1 ? -0.5 : 1} emo={emo} sword={1} armour={1} walk={moving(a, heroA)}
              armF={pushing ? -100 : a >= A.keyGrab - 4 && a < A.keySlot ? -150 : undefined} sweat={a >= A.push && a < A.keyOut} />
          </g>
        </g>
        {am ? <Amulet x={am[0]} y={am[1]} s={am[2]} r={am[3]} f={f} /> : null}
        {keyS ? <SkKey x={keyS[0]} y={keyS[1]} s={keyS[2]} r={keyS[3]} f={f} /> : null}
      </svg>
      <Flash f={a} at={A.keySlot} col="#FFF3B0" max={0.2} />
      <Flash f={a} at={A.turn + 6} col="#FFF3B0" max={0.25} />
      <Floater f={a} at={A.keySlot} text="+ SKELETON KEY" x={700} y={560} />
      <Floater f={a} at={A.push + 2} text="LOCKED!" x={620} y={620} col={RED} />
      <Floater f={a} at={A.turn + 6} text="CLICK!" x={540} y={620} />
      <Iris r={irisR(a, A.iris, null)} cx={1780 - camA(A.len)} cy={GROUND - 240} />
    </AbsoluteFill>
  );
};
const cuesA = (at: number): Cue[] => [
  [at + A.walk0, TT('boing'), 0.2], [at + A.keyGrab, TT('whoosh'), 0.4], [at + A.keySlot, TT('pop'), 0.7], [at + A.keySlot + 1, TT('sparkle'), 0.4],
  [at + A.amOut, TT('sad'), 0.35], [at + A.amLand - 2, SFX('clink'), 0.6],
  [at + A.push, SFX('rattle'), 0.4], [at + A.push + 1, SFX('clank'), 0.5], [at + A.push + 3, SFX('denied'), 0.5],
  [at + A.keyOut, TT('whoosh'), 0.4], [at + A.turn, SFX('unlock'), 0.9], [at + A.drop + 10, SFX('clank'), 0.6],
  [at + A.keyBack, TT('whoosh'), 0.3], [at + A.keyHome, TT('pop'), 0.4], [at + A.open, SFX('creak'), 0.7],
  [at + A.iris, TT('whoosh'), 0.4], [at + A.iris + 6, SFX('trollroar'), 0.25],
];

// =====================================================================================================
// scene B: the troll fight, the elixir, the chest and the fire sword (local b)
// =====================================================================================================
const TROLL_X = 2160 + 760;
const heroB: [number, number][] = [[0, 2160 + 110], [22, 2160 + 380], [B.s1, 2160 + 380], [B.s1 + 8, 2160 + 300], [B.h1 - 14, 2160 + 300], [B.h1 - 4, 2160 + 440],
  [B.s2, 2160 + 440], [B.s2 + 10, 2160 + 380], [B.stand, 2160 + 380], [B.h2 - 4, 2160 + 450], [B.jump, 2160 + 450], [B.land, 2160 + 560],
  [B.big - 12, 2160 + 560], [B.big - 2, 2160 + 600], [B.ko + 6, 2160 + 540], [B.walk3, 2160 + 540], [B.chest, 3240 + 250], [B.walk4, 3240 + 250], [B.walkIn, 3240 + 820], [B.walkIn + 14, 3240 + 900]];
const CHEST_X = 3240 + 420, DOOR2_X = 3240 + 860;
const B_SLASH = [B.h1, B.h2, B.h3];
const heroLinesB: Line[] = [{at: B.up + 2, text: 'Not... yet.', x: 2160 + 380 - 2160, until: B.stand + 10}];
export const SceneB: React.FC<{b: number; f: number; noFx?: boolean}> = ({b, f, noFx = false}) => {
  const cam = camB(b), hx = track(b, heroB), sx = hx - cam, tx = TROLL_X - cam;
  const sw = [...B_SLASH, B.big].map((s) => swing(b, s)).find(Boolean);
  const tArm = trollArm(b, B.s1) ?? trollArm(b, B.s2) ?? trollArm(b, B.s3, 24);
  const roar = b < B.roar ? 0 : b < B.roar + 26 ? Math.sin(Math.PI * clamp01((b - B.roar) / 26)) : Math.max(pulse(b, B.s1 - 6, 12), pulse(b, B.s2 - 6, 12)) * 0.7;
  const recoil = (hits: number[]) => Math.max(0, ...hits.map((s) => Math.max(0, 1 - Math.abs(b - s - 4) / 8)));
  const fall = b < B.s2 ? 0 : b < B.up ? ease(progress(b, B.s2, 8)) : 1 - ease(progress(b, B.up, 12));
  const jumpOver = b >= B.jump && b < B.land ? 230 * Math.sin((Math.PI * (b - B.jump)) / (B.land - B.jump)) : 0;
  const leap = b >= B.big - 12 && b < B.ko + 6 ? 300 * Math.sin((Math.PI * (b - B.big + 12)) / 18) : 0;
  const knocked = (b >= B.s1 && b < B.s1 + 10);
  const emo = b < B.roar ? 'neutral' : b < B.s1 - 8 ? 'shock' : knocked ? 'shock' : b < B.up ? (b >= B.s2 ? 'shock' : 'determined') : b < B.ko + 8 ? 'determined' : b < B.walk3 ? 'happy' : b >= B.swordUp && b < B.walk4 ? 'wow' : 'determined';
  const shake = 18 * pulse(b, B.s1, 12) + 26 * pulse(b, B.s2, 14) + 10 * pulse(b, B.roar + 4, 22) + 22 * pulse(b, B.thud, 14);
  const elix = ((): [number, number, number, number] | null => {
    if (b < B.elix || b >= B.elixSlot) return null;
    const from: [number, number] = [TROLL_X + 200 - cam, GROUND - 160], land: [number, number] = [2160 + 640 - cam, GROUND - 60];
    if (b < B.elixLand) { const u = progress(b, B.elix, B.elixLand - B.elix); return [lerp(from[0], land[0], u), lerp(from[1], land[1], u) - 260 * Math.sin(Math.PI * u), 0.4 + 0.6 * u, 720 * u]; }
    if (b < B.elixFly) return [land[0], land[1] - 24 * Math.abs(Math.sin((b - B.elixLand) / 3)) * (1 - progress(b, B.elixLand, 14)), 1, Math.sin(f / 5) * 10];
    const u = ease(progress(b, B.elixFly, B.elixSlot - B.elixFly)); return [lerp(land[0], SLOT[0], u), lerp(land[1], SLOT[1], u) - 160 * Math.sin(Math.PI * u), 1 - 0.55 * u, 360 * u];
  })();
  const oldKey = ((): [number, number, number, number] | null => {
    if (b < B.elixSlot) return null;
    const land: [number, number] = [2160 + 980, GROUND - 30];
    if (b < B.keyLand) { const u = progress(b, B.elixSlot, B.keyLand - B.elixSlot); return [lerp(SLOT[0], land[0] - cam, u), lerp(SLOT[1], land[1], u * u) - 80 * Math.sin(Math.PI * u), 0.45 + 0.2 * u, 540 * u]; }
    return [land[0] - cam, land[1], 0.65, 90];
  })();
  const sword = ((): [number, number, number, number] | null => { // FireSword x, y, rot, scale
    if (b < B.swordUp || b >= B.ignite) return null;
    const cx = CHEST_X - cam, top = GROUND - 540;
    if (b < B.swordFly) { const u = easeOut(progress(b, B.swordUp, 22)); return [cx, lerp(GROUND - 120, top, u) + Math.sin(f / 6) * 10, Math.sin(f / 9) * 8, 0.5 + 0.5 * u]; }
    const u = ease(progress(b, B.swordFly, B.ignite - B.swordFly)); return [lerp(cx, sx + 70, u), lerp(top, GROUND - 330, u) - 80 * Math.sin(Math.PI * u), lerp(0, -30, u), 1 - 0.4 * u];
  })();
  const raise = b >= B.ignite && b < B.walk4 - 4;
  const into = progress(b, B.walkIn + 2, 12);
  const shards = b >= B.s1 && b < B.s1 + 24 ? [...Array(12)].map((_, i) => {
    const u = (b - B.s1) / 24, a = rnd(i, 7) * Math.PI * 2, r = 120 + 360 * easeOut(u);
    return <path key={i} d="M0 -18 L12 10 L-12 10 Z" transform={`translate(${sx + Math.cos(a) * r} ${GROUND - 190 + Math.sin(a) * r + 300 * u * u}) rotate(${u * 600 + i * 40})`} fill="#BDE6FF" stroke="#fff" strokeWidth={3} opacity={1 - u} />;
  }) : null;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(b * 2.1) * shake}px, ${Math.cos(b * 2.7) * shake}px)`}}>
        <Defs />
        <g transform={`translate(${-cam} 0)`}>
          <Wall x0={2160} f={f} dungeon torches={[430]} />
          <Wall x0={3240} f={f} dungeon torches={[640]} />
          {/* the door he came in by (open) */}
          <Door x={2160 + 110} f={f} open={1} dark="#05040A" />
          <Door x={DOOR2_X} f={f} open={progress(b, B.door2, 14)} dark="#05040A" />
          <BonePile x={2160 + 980} /><BonePile x={3240 + 120} />
          <Chest x={CHEST_X} f={f} lid={progress(b, B.lid, 12)} glow={progress(b, B.lid + 4, 10) * (1 - progress(b, B.walk4, 20))} />
          <Troll f={f} x={TROLL_X} s={{arm: tArm, roar, hit: recoil([...B_SLASH, B.big]), ko: progress(b, B.ko, B.thud - B.ko), look: b < B.roar - 6 ? 0.6 : 0, eyes: b < 20 ? 0 : 1}} />
        </g>
        {oldKey ? <SkKey x={oldKey[0]} y={oldKey[1]} s={oldKey[2]} r={oldKey[3]} f={f} glow={b < B.keyLand ? 1 : 0.3} /> : null}
        <g opacity={1 - 0.75 * into} transform={`rotate(${-80 * fall} ${sx - 40} ${GROUND})`}>
          <Hero f={f} x={sx} look={b < B.walk3 ? 1 : 1} emo={emo} mouth={typing(b, heroLinesB)} sword={1} armour={1} fire={b >= B.ignite ? 1 : 0}
            walk={!jumpOver && !leap && fall === 0 && moving(b, heroB)} jump={jumpOver + leap} sweat={b >= B.s2 && b < B.ko}
            armF={sw?.armF ?? (raise ? -165 : fall > 0 ? -120 : undefined)} swordRot={sw?.swordRot ?? (raise ? 0 : undefined)} />
          {b < B.s1 + 2 ? <ShieldBubble f={f} x={sx} form={1 - progress(b, B.s1, 2)} hit={pulse(b, B.s1 - 2, 6)} lift={jumpOver} /> : null}
        </g>
        {shards}
        {[...B_SLASH, B.big].map((s, i) => <Slash key={s} t={b} at={s + 2} p={[tx - 120 + (i % 2) * 30, GROUND - (s === B.big ? 520 : 330)]} big={s === B.big || s === B.h3} />)}
        <Smoke t={b} at={B.thud - 4} x={tx + 160} />
        {elix ? <Elixir x={elix[0]} y={elix[1]} r={elix[3]} s={elix[2]} f={f} /> : null}
        {sword ? <FireSword x={sword[0]} y={sword[1]} r={sword[2]} s={sword[3]} f={f} /> : null}
        {b >= B.s2 && b < B.s2 + 10 ? <g transform={`translate(${sx - 30} ${GROUND - 330}) scale(${pop(b, B.s2, 4) * 1.6})`} opacity={1 - (b - B.s2) / 10}>
          <path d="M0 -40 L11 -12 L40 -10 L17 8 L25 38 L0 21 L-25 38 L-17 8 L-40 -10 L-11 -12 Z" fill="#FFF3B0" {...OL} strokeWidth={5} /></g> : null}
      </svg>
      <Flash f={b} at={B.s1} col="#BDE6FF" max={0.5} />
      <Flash f={b} at={B.s2} col={RED} max={0.45} />
      {[...B_SLASH, B.big].map((s) => <Flash key={s} f={b} at={s + 3} col="#FFFFFF" max={s === B.big ? 0.5 : 0.2} />)}
      <Flash f={b} at={B.thud} col="#FFFFFF" max={0.3} />
      <Flash f={b} at={B.ignite} col={FIRE} max={0.45} />
      {!noFx ? <>
        <Floater f={b} at={B.s1 + 2} text="SHIELD BROKEN!" x={520} y={620} col="#BDE6FF" />
        <Floater f={b} at={B.s1 + 14} text="-30 HP" x={380} y={720} col={RED} />
        <Floater f={b} at={B.s2 + 2} text="-40 HP" x={420} y={640} col={RED} />
        <Floater f={b} at={B.thud} text="TROLL DOWN!" x={540} y={600} />
        <Floater f={b} at={B.elixSlot + 2} text="+ ELIXIR" x={760} y={560} col={ELIXIR} />
        <Floater f={b} at={B.ignite + 2} text="+ FIRE SWORD" x={540} y={560} col="#FFB347" />
      </> : null}
      <ItemCard f={b} at={B.card} until={B.elixSlot} icon="elixir" title="ELIXIR OF HEALING" sub="Heals you to full HP" col={ELIXIR} x={540} y={1330} w={900} titleSize={50} />
      <ItemCard f={b} at={B.swordCard} until={B.ignite + 10} icon="firesword" title="FIRE SWORD" sub="Burns whatever it cuts" col="#FFB347" x={540} y={1330} w={820} titleSize={56} />
      <Bubbles f={b} lines={heroLinesB} />
      <Iris r={irisR(b, B.iris, B.in)} cx={b < 20 ? 140 : DOOR2_X - camB(B.len)} cy={GROUND - 240} />
    </AbsoluteFill>
  );
};
const cuesB = (at: number): Cue[] => [
  [at, TT('whoosh'), 0.3], [at + 20, SFX('huh'), 0.4], [at + B.roar, SFX('trollroar'), 0.9],
  ...[B.s1, B.s2, B.s3].map((s) => [at + s - 10, SFX('heavyswing'), 0.8] as Cue),
  [at + B.s1, SFX('smash'), 0.8], [at + B.s1, SFX('crack'), 0.8], [at + B.s1 + 1, SFX('shieldhit'), 0.6], [at + B.s1 + 2, SFX('hurt'), 0.6],
  [at + B.s2, SFX('smash'), 1], [at + B.s2 + 1, SFX('hurt'), 0.8], [at + B.s2 + 10, SFX('thud'), 0.6],
  ...babble(heroLinesB.map((l) => ({...l, at: l.at + at}))),
  ...[...B_SLASH, B.big].flatMap((s) => [[at + s - 3, SFX('slash'), 0.7], [at + s + 3, SFX('hit'), s === B.big ? 0.9 : 0.6]] as Cue[]),
  [at + B.jump, TT('boing'), 0.4], [at + B.s3, SFX('smash'), 0.5], [at + B.big - 12, TT('boing'), 0.3],
  [at + B.ko, SFX('trollroar'), 0.5], [at + B.thud, SFX('thud'), 1], [at + B.thud + 1, SFX('smash'), 0.5],
  [at + B.thud + 10, SFX('levelup'), 0.4],
  [at + B.elix, TT('whoosh'), 0.4], [at + B.elixLand - 2, SFX('clink'), 0.8], [at + B.card, TT('pop'), 0.6], [at + B.card + 2, TT('sparkle'), 0.4],
  [at + B.elixFly, TT('whoosh'), 0.4], [at + B.elixSlot, TT('pop'), 0.7], [at + B.elixSlot + 2, TT('sad'), 0.25], [at + B.keyLand - 2, SFX('keydrop'), 0.4],
  [at + B.lid, SFX('creak'), 0.7], [at + B.lid + 6, TT('sparkle'), 0.6], [at + B.swordUp, SFX('fanfare'), 0.45], [at + B.swordCard, TT('pop'), 0.6],
  [at + B.swordFly, TT('whoosh'), 0.5], [at + B.ignite, SFX('ignite'), 0.9], [at + B.ignite + 2, SFX('fire'), 0.4],
  [at + B.door2, SFX('creak'), 0.6], [at + B.iris, TT('whoosh'), 0.4],
];

// =====================================================================================================
// scene C: the two guards and the riddle (local g)
// =====================================================================================================
const GL = 470, GR = 840;
const guardLines: Line[] = [
  {at: C.l1, text: 'One door leads to the princess.', x: GL, bx: 470, y: 690, size: 58, until: C.l2 - 2},
  {at: C.l2, text: 'The other... to DOOM!', x: GR, right: 1040, y: 690, size: 58, until: C.l3 - 2},
  {at: C.l3, text: 'One of us always lies.', x: GL, bx: 470, y: 690, size: 58, until: C.l4 - 2},
  {at: C.l4, text: 'One of us always tells the truth.', x: GR, right: 1040, y: 690, size: 58, until: C.l5 - 2},
  {at: C.l5, text: 'Ask us ONE question.', x: GL, bx: 470, y: 690, size: 58, until: C.vote},
];
const heroC: [number, number][] = [[0, 60], [18, 200]];
const SceneC: React.FC<{g: number; f: number}> = ({g, f}) => {
  const hx = track(g, heroC);
  const speaking = (x: number) => { const l = [...guardLines].reverse().find((k) => g >= k.at); return l && l.x === x && (l.until === undefined || g < l.until) ? typing(g, guardLines) > 0 ? 1 : 0.3 : 0; };
  const lower = progress(g, C.halt, 8);
  const qm = g >= C.think ? [0, 1, 2].map((k) => { const u = ((g - C.think + k * 16) % 48) / 48;
    return <text key={k} x={hx - 40 + k * 40} y={GROUND - 420 - u * 60} fontFamily="Lilita One" fontSize={64} fill="#FFFFFF" stroke={NAVY} strokeWidth={8} paintOrder="stroke" textAnchor="middle" opacity={Math.sin(Math.PI * u)}>?</text>; }) : null;
  const doorGlow = (k: number) => g >= C.l1 && g < C.l3 ? 0.3 + 0.3 * Math.sin(f / 5 + k * Math.PI) : 0;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `scale(${1 + 0.03 * progress(g, 0, C.len)})`, transformOrigin: '540px 1000px'}}>
        <Defs />
        <Wall x0={0} f={f} warm torches={[720]} />
        {[[580, 0], [960, 1]].map(([dx, k]) => <g key={dx}>
          <Door x={dx} f={f} open={0} w={230} h={460} />
          <circle cx={dx} cy={GROUND - 300} r={150} fill={k ? '#FF6A4A' : '#FFE07A'} opacity={doorGlow(k)} filter="url(#blur)" />
        </g>)}
        <Guard f={f} x={GL} col="#C8403A" trim={GOLD} talk={speaking(GL)} lower={lower} seed={1} />
        <Guard f={f} x={GR} col="#3A6FC8" trim="#DDE6F2" talk={speaking(GR)} lower={lower} seed={4} />
        <Hero f={f} x={hx} look={g >= C.think ? Math.sin((g - C.think) / 12) : 1} emo={g < C.halt ? 'determined' : g < C.l1 ? 'shock' : g < C.think ? 'wow' : 'think'}
          sword={1} armour={1} fire={1} walk={moving(g, heroC)} jump={g >= C.halt + 2 && g < C.halt + 12 ? 40 * Math.sin((Math.PI * (g - C.halt - 2)) / 10) : 0} />
        {qm}
      </svg>
      <Bubbles f={g} lines={guardLines} />
      <OpenVote f={g} at={C.vote} />
      <Iris r={irisR(g, 1e9, 0)} cx={150} cy={GROUND - 240} />
    </AbsoluteFill>
  );
};
// open vote: no options, the most-liked comment wins
const OpenVote: React.FC<{f: number; at: number}> = ({f, at}) => {
  if (f < at) return null;
  const p1 = pop(f, at, 8), p2 = pop(f, at + 8, 8), p3 = pop(f, at + 16, 8);
  return (
    <div style={{position: 'absolute', top: 1250, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
      <div style={{transform: `scale(${p1 * (1 + 0.03 * Math.sin((f - at) / 8))}) rotate(-2deg)`, background: '#7A3FD0', border: '8px solid #fff', borderRadius: 34, padding: '16px 40px', boxShadow: `0 12px 0 ${NAVY}`}}>
        <span style={txt(78, '#FFFFFF', 11)}>WHAT DO YOU ASK?</span>
      </div>
      <span style={{...txt(44, '#FFFFFF', 7), transform: `scale(${p2})`, textAlign: 'center'}}>1 always lies · 1 always tells the truth</span>
      <span style={{...txt(56, GOLD, 9), transform: `scale(${p3})`}}>MOST LIKED COMMENT WINS ⬇</span>
    </div>
  );
};
const cuesC = (at: number): Cue[] => [
  [at, TT('whoosh'), 0.3], [at + C.halt, SFX('clank'), 0.8], [at + C.halt + 2, SFX('huh'), 0.5],
  ...babble(guardLines.map((l) => ({...l, at: l.at + at})), 'wblip', 0.7),
  [at + C.l2 + 6, SFX('sting'), 0.4], [at + C.think, SFX('hmm'), 0.6],
  [at + C.vote, TT('whoosh'), 0.5], [at + C.vote + 1, TT('pop'), 0.7], [at + C.vote + 9, TT('pop'), 0.6], [at + C.vote + 17, TT('pop'), 0.6], [at + C.vote + 20, TT('sparkle'), 0.4],
];

// =====================================================================================================
// the episode (after the cold open): HUD + scenes + sound
// =====================================================================================================
export const CQ05TakeKey: React.FC = () => {
  const m = useCurrentFrame();
  const ready = useFont();
  const a = m, b = m - SB, g = m - SC;
  const shot = m < SB ? <SceneA a={a} f={m} /> : m < SC ? <SceneB b={b} f={m} /> : <SceneC g={g} f={m} />;
  const hp = m < SB ? 100 : 100 - 30 * ease(progress(b, B.s1 + 12, 8)) - 40 * ease(progress(b, B.s2 + 1, 8));
  const hud: HudState = {
    hp, coins: 75, weapon: 1, armour: 1, level: 3, weaponFire: m >= SB + B.ignite ? 1 : 0,
    shield: m < SB + B.s1 ? 5 : undefined, shieldHit: pulse(b, B.s1, 10),
    danger: m >= SB + B.s2 && m < SB + B.stand ? 1 : 0,
    gadget: 1, gadgetIcon: m < A.keySlot ? 'amulet' : m < SB + B.elixSlot ? 'key' : 'elixir',
    chapter: m < SB ? 'CHAPTER 5 · THE KEY' : m < SC ? 'CHAPTER 5 · THE TROLL' : 'CHAPTER 5 · THE RIDDLE',
  };
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {shot}
      {ready ? <Hud f={m} s={hud} /> : null}
      <Sounds cues={[...cuesA(0), ...cuesB(SB), ...cuesC(SC)]} />
      <Track src="cyoa/wizard.wav" from={0} to={SB + 10} vol={0.35} />
      <Track src="cyoa/danger.wav" from={SB + B.roar - 6} to={SB + B.thud + 20} vol={0.25} />
      <Track src="cyoa/theme.wav" from={SB + B.thud + 10} to={SC + 10} vol={0.3} />
      <Track src="cyoa/wizard.wav" from={SC} to={CQ05_MAIN_FRAMES} vol={0.45} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// cold open: the troll's big hit, close up, no HUD; then a fast rewind back into the story
// =====================================================================================================
export const CQ05Cold: React.FC = () => {
  const k = useCurrentFrame();
  useFont();
  const rew = k >= COLD.len;
  const b = rew ? Math.round(lerp(B.s2 + 18, B.s2 - 70, ease((k - COLD.len) / COLD.rew))) : B.s2 - 10 + k;
  const zoom = rew ? 1.6 - 0.4 * ease((k - COLD.len) / COLD.rew) : 1.6 + 0.08 * (k / COLD.len);
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${rew ? 330 : lerp(470, 250, ease((k - 12) / 10))}px 960px`, filter: rew ? 'saturate(0.35) contrast(1.15)' : undefined}}>
        <SceneB b={b} f={SB + b} noFx />
      </AbsoluteFill>
      {rew ? (
        <AbsoluteFill>
          {[...Array(6)].map((_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: ((k * 97 + i * 330) % 1920), height: 10 + (i % 3) * 8, background: '#FFFFFF', opacity: 0.18}} />)}
          <div style={{position: 'absolute', top: 160, left: 70, display: 'flex', gap: 4, transform: `scale(${pop(k, COLD.len, 4)})`}}>
            {[0, 1].map((t) => <svg key={t} width={90} height={90} viewBox="0 0 24 24"><path d="M20 4 L8 12 L20 20 Z" fill="#FFFFFF" stroke={NAVY} strokeWidth={1.6} strokeLinejoin="round" /></svg>)}
          </div>
        </AbsoluteFill>
      ) : null}
      <Sounds cues={[[0, SFX('trollroar'), 0.7], [2, SFX('heavyswing'), 0.9], [10, SFX('smash'), 1], [11, SFX('hurt'), 0.9], [20, SFX('thud'), 0.6], [COLD.len, SFX('rewind'), 0.8]]} />
    </AbsoluteFill>
  );
};
