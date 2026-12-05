// Comment Quest episode 4 (Stefan's story, 4 Dec 2026).
//   ACCEPT: the wizard is delighted: heals him (10 -> 100 HP), levels him up (LV 3), casts a shield (+30) and gives him the
//   Amulet of Water Breathing ("you will need it later"), then teleports him into the castle. Two skeletons assemble from
//   bone piles; he fights them, the shield takes the hits (30 -> 5). Skeleton 1 drops gold, skeleton 2 drops a skeleton key.
//   The key can't go in the one GADGET slot (FULL) -> TAKE KEY or KEEP AMULET.
//   REFUSE: the wizard is furious, zaps him (0 HP), GAME OVER, RUN #2.
// Rule from Stefan: something must always be moving on screen.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {NAVY, RED, clamp01, ease, easeOut, pop, useFont} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {AMULET_BLUE, GadgetKind, Bubbles, Choice, Cue, Flash, Floater, GOLD, GadgetIcon, Hero, Hud, HudState, Line, Sounds, babble, lerp, moving, progress, track, txt, typing} from './kit';
import {Bricks, CoinFlight, Floor, Torch} from './rooms';
import {Defs, HERO_X, SFX, Slash, Smoke, Star4, TT, WIZ_X, Wizard, WizardRoom, pulse, swing} from './Ep03';

const HEAL = '#5BE08A', SHIELD_HI = '#BDE6FF';
const BONE = '#EDE6D3', BONE_D = '#BFB49A';
export const Track: React.FC<{src: string; from: number; to: number; vol: number}> = ({src, from, to, vol}) => (
  <Sequence from={from} durationInFrames={to - from}>
    <Audio src={staticFile(src)} volume={(fr) => vol * Math.min(1, fr / 12, (to - from - fr) / 14)} />
  </Sequence>
);
// staff orb on screen (wizard at WIZ_X, scale 0.9) for a given raise (0..1)
const orb = (raise: number): [number, number] => [WIZ_X - 86 * 0.9, GROUND + (-528 - 46 * ease(raise)) * 0.9];
const CHEST: [number, number] = [HERO_X, GROUND - 170];

// =====================================================================================================
// skeleton: faces left (toward the hero), origin at its feet. scatter 0 = standing, 1 = a heap of bones on the floor.
// =====================================================================================================
const Bone: React.FC<{a: [number, number]; b: [number, number]; w?: number}> = ({a, b, w = 16}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const knobs = [a, b].flatMap(([x, y]) => [[x + nx * w * 0.45, y + ny * w * 0.45], [x - nx * w * 0.45, y - ny * w * 0.45]]);
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={NAVY} strokeWidth={w + 10} strokeLinecap="round" />
      {knobs.map(([x, y], i) => <circle key={`o${i}`} cx={x} cy={y} r={w * 0.55 + 5} fill={NAVY} />)}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={BONE} strokeWidth={w} strokeLinecap="round" />
      {knobs.map(([x, y], i) => <circle key={`f${i}`} cx={x} cy={y} r={w * 0.55} fill={BONE} />)}
    </g>
  );
};
export type SkelState = {walk?: boolean; arm?: number; hit?: number; scatter?: number; eyes?: number; jaw?: number; twitch?: number;
  skull?: [number, number, number]; helmetOff?: [number, number, number]};
// arm angle for a strike landing at `at` (rest 30, wind-up -140, strike 80)
export const skelArm = (t: number, at: number) => {
  if (t < at - 10 || t > at + 14) return undefined;
  if (t < at - 2) return lerp(30, -140, ease((t - (at - 10)) / 8));
  if (t < at + 3) return lerp(-140, 82, easeOut((t - (at - 2)) / 5));
  return lerp(82, 30, ease((t - at - 3) / 11));
};
export const Skeleton: React.FC<{f: number; x: number; s: SkelState; helmet?: boolean; horns?: boolean; face?: number; seed?: number; tint?: string}> = ({f, x, s, helmet = false, horns = false, face = -1, seed = 1, tint}) => {
  const sc = clamp01(s.scatter ?? 0);
  const ph = f * 0.55;
  const swingL = s.walk ? Math.sin(ph) * 24 : 0;
  const bob = s.walk ? -Math.abs(Math.sin(ph)) * 8 : Math.sin(f / 6 + seed) * 2;
  const arm = s.arm ?? 30 + 6 * Math.sin(f / 9 + seed);
  const jaw = s.jaw ?? Math.max(0, Math.sin(f / 4 + seed)) * 0.5;
  const eyes = s.eyes ?? 1;
  const tw = s.twitch ?? 0;
  // per part: pile position (dx from its anchor, rest y, rotation), stagger
  const part = (i: number, anchor: [number, number], pile: [number, number, number], node: React.ReactNode, extra = '') => {
    const u = clamp01(sc * 1.35 - i * 0.05);
    const jx = tw * (rnd(i, Math.floor(f / 2) + seed) - 0.5) * 14, jy = -tw * rnd(i + 3, Math.floor(f / 2) + seed) * 16;
    const dx = (pile[0] - anchor[0]) * u + jx * u, dy = (pile[1] - anchor[1]) * u * u + jy * u - 30 * Math.sin(Math.PI * u) * (1 - u);
    return <g key={i} transform={`translate(${dx} ${dy}) rotate(${pile[2] * u} ${anchor[0]} ${anchor[1]}) ${extra}`}>{node}</g>;
  };
  const leg = (hx: number, rot: number) => (
    <g transform={`rotate(${rot} ${hx} -150)`}>
      <Bone a={[hx, -150]} b={[hx - 4, -78]} w={17} />
      <Bone a={[hx - 4, -78]} b={[hx, -10]} w={15} />
      <Bone a={[hx + 4, -6]} b={[hx - 30, -6]} w={12} />
    </g>
  );
  const armNode = (sx: number, rot: number, sword: boolean) => (
    <g transform={`translate(${sx} -268) rotate(${rot})`}>
      {sword ? (
        <g>
          <path d="M-10 118 L-8 262 L0 282 L8 262 L10 118 Z" fill="#B8B2A6" {...OL} strokeWidth={5} />
          <circle cx={-2} cy={170} r={5} fill="#A0522D" /><circle cx={3} cy={220} r={4} fill="#A0522D" /><circle cx={-3} cy={246} r={3} fill="#A0522D" />
          <rect x={-26} y={104} width={52} height={14} rx={6} fill="#6B4423" {...OL} strokeWidth={4} />
        </g>
      ) : null}
      <Bone a={[0, 0]} b={[0, 54]} w={14} />
      <Bone a={[0, 54]} b={[0, 100]} w={12} />
      <circle cx={0} cy={106} r={13} fill={BONE} {...OL} strokeWidth={5} />
    </g>
  );
  const skullOff = s.skull ?? [0, 0, 0];
  const skullNode = (
    <g transform={`translate(${skullOff[0]} ${skullOff[1]}) rotate(${skullOff[2] + 6 * (s.hit ?? 0)} 0 -330)`}>
      <rect x={-32} y={-312 + 7 * jaw} width={50} height={26} rx={9} fill={BONE} {...OL} strokeWidth={5} />
      {[-22, -10, 2].map((tx) => <path key={tx} d={`M${tx} ${-312 + 7 * jaw} v12`} stroke={NAVY} strokeWidth={3} />)}
      <circle cx={-4} cy={-340} r={44} fill={BONE} {...OL} />
      <path d="M-46 -320 Q-30 -300 -6 -306 L18 -306 Q34 -312 38 -324" fill={BONE} stroke="none" />
      {[-22, 10].map((ex, i) => (
        <g key={ex}>
          <ellipse cx={ex} cy={-342} rx={i ? 10 : 12} ry={14} fill={NAVY} />
          <circle cx={ex - 1} cy={-341} r={10 * eyes} fill="#FF3B3B" opacity={0.35 * eyes} filter="url(#blur)" />
          <circle cx={ex - 1} cy={-341} r={4.5 * eyes} fill="#FF5A5A" />
        </g>
      ))}
      <path d="M-34 -322 l6 -12 l6 12 Z" fill={NAVY} />
      <path d="M8 -372 q10 6 8 16" fill="none" stroke={BONE_D} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
  const hOff = s.helmetOff ?? [0, 0, 0];
  const helmetNode = helmet ? (
    <g transform={`translate(${skullOff[0] + hOff[0]} ${skullOff[1] + hOff[1]}) rotate(${hOff[2]} 0 -360)`}>
      {horns ? [-1, 1].map((k) => <path key={k} d={`M${-4 + k * 40} -384 Q${-4 + k * 86} -400 ${-4 + k * 78} -456 Q${-4 + k * 66} -414 ${-4 + k * 26} -398 Z`} fill="#F4EBD0" {...OL} strokeWidth={5} />) : null}
      <path d="M-54 -350 Q-54 -404 -4 -406 Q46 -404 46 -350 Z" fill={horns ? '#5E6676' : '#8D97A8'} {...OL} />
      <rect x={-58} y={-358} width={110} height={16} rx={6} fill="#6E7788" {...OL} strokeWidth={5} />
      <path d="M-4 -406 l0 -26" stroke={NAVY} strokeWidth={9} strokeLinecap="round" /><path d="M-4 -406 l0 -26" stroke="#8D97A8" strokeWidth={4} strokeLinecap="round" />
      <path d="M14 -396 q8 10 2 22" fill="none" stroke="#5E6676" strokeWidth={4} />
    </g>
  ) : null;
  const ribs = (
    <g>
      <Bone a={[0, -150]} b={[0, -288]} w={11} />
      <Bone a={[-40, -272]} b={[40, -272]} w={11} />
      {[0, 1, 2].map((k) => {
        const y = -252 + k * 26, w = 44 - k * 4;
        return (
          <g key={k}>
            <path d={`M-4 ${y} Q${-w - 4} ${y - 8} ${-w + 4} ${y + 18} M4 ${y} Q${w + 4} ${y - 8} ${w - 4} ${y + 18}`} fill="none" stroke={NAVY} strokeWidth={15} strokeLinecap="round" />
            <path d={`M-4 ${y} Q${-w - 4} ${y - 8} ${-w + 4} ${y + 18} M4 ${y} Q${w + 4} ${y - 8} ${w - 4} ${y + 18}`} fill="none" stroke={BONE} strokeWidth={8} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
  const pelvis = <path d="M-36 -164 Q0 -176 36 -164 Q34 -134 0 -126 Q-34 -134 -36 -164 Z" fill={BONE} {...OL} strokeWidth={5} />;
  const sh = sc < 0.5 ? 1 - sc * 1.6 : 0.2;
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${-face} 1)`}>
      <ellipse cx={0} cy={4} rx={70} ry={12} fill="#000" opacity={0.25 * sh + 0.1} />
      <g transform={`translate(0 ${bob * (1 - sc)}) rotate(${10 * (s.hit ?? 0) * (1 - sc)} 0 0)`} style={tint ? {filter: tint} : undefined}>
        {part(5, [34, -268], [110, -14, 75], armNode(34, s.walk ? -swingL : 14, false))}
        {part(3, [14, -150], [40, -18, 82], leg(14, swingL))}
        {part(2, [0, -150], [64, -24, 30], pelvis)}
        {part(1, [0, -230], [6, -40, 92], ribs)}
        {part(4, [-14, -150], [-30, -14, -84], leg(-14, -swingL))}
        {part(0, [0, -330], [-58, -40, -70], skullNode)}
        {helmet ? part(7, [0, -370], [118, -34, 0], helmetNode) : null}
        {part(6, [-34, -268], [-120, -16, -95], armNode(-34, arm, true))}
      </g>
    </g>
  );
};

// =====================================================================================================
// shared effects
// =====================================================================================================
export const Beam: React.FC<{f: number; at: number; from: [number, number]; to: [number, number]; col: string; d?: number}> = ({f, at, from, to, col, d = 12}) => {
  const u = (f - at) / d;
  if (u < 0 || u > 1) return null;
  const head = easeOut(clamp01(u * 2)), tail = ease(clamp01(u * 2 - 1));
  const pts = (k: number) => [...Array(9)].map((_, i) => {
    const p = lerp(tail, head, i / 8), x = lerp(from[0], to[0], p), y = lerp(from[1], to[1], p);
    const wob = Math.sin(i * 1.7 + f * 1.3 + k) * 16 * Math.sin(Math.PI * (i / 8));
    return `${i ? 'L' : 'M'}${x} ${y + wob}`;
  }).join(' ');
  return (
    <g>
      <path d={pts(0)} fill="none" stroke={col} strokeWidth={34} strokeLinecap="round" opacity={0.45} filter="url(#blur)" />
      <path d={pts(0)} fill="none" stroke={col} strokeWidth={14} strokeLinecap="round" />
      <path d={pts(2)} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};
// a burst of little shapes rising around the hero (heal crosses / level-up stars)
export const Rise: React.FC<{f: number; at: number; x: number; col: string; kind: 'plus' | 'star'; d?: number}> = ({f, at, x, col, kind, d = 36}) => (
  <g>{[...Array(10)].map((_, i) => {
    const u = (f - at - i * 2) / d;
    if (u < 0 || u > 1) return null;
    const px = x + (rnd(i, 41) - 0.5) * 260, py = GROUND - 40 - u * (300 + rnd(i, 42) * 200), s = Math.sin(Math.PI * u) * (0.8 + rnd(i, 43) * 0.6);
    return kind === 'plus'
      ? <path key={i} transform={`translate(${px} ${py}) scale(${s})`} d="M-8 -24 h16 v16 h16 v16 h-16 v16 h-16 v-16 h-16 v-16 h16 Z" fill={col} stroke={NAVY} strokeWidth={4} strokeLinejoin="round" />
      : <g key={i} transform={`translate(${px} ${py}) scale(${s})`}><Star4 x={0} y={0} r={22} col={col} /></g>;
  })}</g>
);
export const Rings: React.FC<{f: number; at: number; x: number; col: string}> = ({f, at, x, col}) => (
  <g>{[0, 1, 2].map((k) => {
    const u = (f - at - k * 6) / 24;
    if (u < 0 || u > 1) return null;
    return <ellipse key={k} cx={x} cy={GROUND - 20 - u * 380} rx={150 - 40 * u} ry={34 - 10 * u} fill="none" stroke={col} strokeWidth={12} opacity={1 - u} />;
  })}</g>
);
// the magic shield around the hero. form: 0..1 grows in; hit: 0..1 flash; cracks: 0..1
export const ShieldBubble: React.FC<{f: number; x: number; form: number; hit?: number; cracks?: number; lift?: number}> = ({f, x, form, hit = 0, cracks = 0, lift = 0}) => {
  if (form <= 0) return null;
  const s = pop(form * 10, 0, 10), cy = GROUND - 190 - lift;
  const crack = (seed: number) => {
    let px = x + 140, py = cy - 70; const p = [`M${px} ${py}`];
    for (let i = 0; i < 4; i++) { px -= 20 + rnd(i, seed) * 26; py += (rnd(i, seed + 1) - 0.4) * 70; p.push(`L${px} ${py}`); }
    return p.join(' ');
  };
  return (
    <g transform={`translate(${x} ${cy}) scale(${s}) translate(${-x} ${-cy})`}>
      <ellipse cx={x} cy={cy} rx={172} ry={236} fill={AMULET_BLUE} opacity={0.13 + 0.35 * hit} />
      <ellipse cx={x} cy={cy} rx={172} ry={236} fill="none" stroke={hit > 0.2 ? '#FFFFFF' : SHIELD_HI} strokeWidth={6 + 6 * hit} opacity={0.75 + 0.2 * Math.sin(f / 5)} />
      <path d={`M${x - 120} ${cy - 120} Q${x - 70} ${cy - 210} ${x + 10} ${cy - 222}`} fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
      {[0, 1, 2, 3].map((k) => {
        const a = f / 14 + (k * Math.PI) / 2;
        return <circle key={k} cx={x + Math.cos(a) * 172} cy={cy + Math.sin(a) * 236} r={7} fill="#FFFFFF" opacity={0.8} />;
      })}
      {cracks > 0 ? [1, 2, 3].map((k) => <path key={k} d={crack(k * 7)} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeDasharray={`${200 * cracks} 400`} />) : null}
    </g>
  );
};
export const Amulet: React.FC<{x: number; y: number; s?: number; f: number; r?: number}> = ({x, y, s = 1, f, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <circle r={80} fill={AMULET_BLUE} opacity={0.4 + 0.15 * Math.sin(f / 4)} filter="url(#blur)" />
    <g transform="scale(6) translate(-12 -12)"><GadgetIcon kind="amulet" f={f} /></g>
  </g>
);
export const SkKey: React.FC<{x: number; y: number; s?: number; f: number; r?: number; glow?: number}> = ({x, y, s = 1, f, r = 0, glow = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <circle r={90} fill={GOLD} opacity={(0.3 + 0.15 * Math.sin(f / 4)) * glow} filter="url(#blur)" />
    <g transform="scale(6.5) translate(-12 -12)"><GadgetIcon kind="key" f={f} /></g>
    {[0, 1].map((k) => {
      const u = ((f + k * 20) % 40) / 40;
      return <g key={k} transform={`translate(${-50 + 100 * rnd(k, Math.floor((f + k * 20) / 40))} ${-60 + 40 * k})`} opacity={Math.sin(Math.PI * u) * glow}><Star4 x={0} y={0} r={18 * Math.sin(Math.PI * u)} col="#FFFDE8" /></g>;
    })}
  </g>
);
// item name card (HTML). icon: 'amulet' | 'key'
export const ItemCard: React.FC<{f: number; at: number; until?: number; icon: GadgetKind; title: string; sub: string; col: string; x: number; y: number; w: number; titleSize?: number}> =
  ({f, at, until = 1e9, icon, title, sub, col, x, y, w, titleSize = 50}) => {
    if (f < at || f > until + 10) return null;
    const s = pop(f, at, 8) * (1 - ease((f - until) / 10));
    return (
      <div style={{position: 'absolute', left: x - w / 2, width: w, top: y, transform: `scale(${s}) rotate(${Math.sin(f / 12) * 1.2}deg)`, display: 'flex', alignItems: 'center', gap: 16,
        background: 'rgba(31,35,64,0.9)', border: `6px solid ${col}`, borderRadius: 28, padding: '14px 22px', boxShadow: `0 10px 0 ${NAVY}, 0 0 30px ${col}`}}>
        <svg width={104} height={104} viewBox="0 0 24 24" style={{flexShrink: 0, background: '#3A3270', borderRadius: 18}}><GadgetIcon kind={icon} f={f} /></svg>
        <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
          <span style={txt(titleSize, col, 8)}>{title}</span>
          <span style={txt(36, '#FFFFFF', 6)}>{sub}</span>
        </div>
      </div>
    );
  };
export const squash = (x: number, sx: number, node: React.ReactNode) => <g transform={`translate(${x} ${GROUND}) scale(${sx} 1) translate(${-x} ${-GROUND})`}>{node}</g>;
export const LightColumn: React.FC<{f: number; x: number; w: number; col?: string}> = ({f, x, w, col = '#D9B8FF'}) => w <= 0 ? null : (
  <g>
    <rect x={x - w} y={0} width={w * 2} height={GROUND + 20} fill={col} opacity={0.35} filter="url(#blur)" />
    <rect x={x - w / 2} y={0} width={w} height={GROUND + 10} fill="#FFFFFF" opacity={0.75} />
    {[...Array(10)].map((_, i) => {
      const u = ((f * 1.6 + i * 23) % 60) / 60;
      return <circle key={i} cx={x + (rnd(i, 51) - 0.5) * w * 1.6} cy={GROUND - u * 1000} r={6 + rnd(i, 52) * 6} fill="#FFFFFF" opacity={Math.sin(Math.PI * u)} />;
    })}
  </g>
);

// =====================================================================================================
// ACCEPT shot 1: the wizard's gifts (local frame w)
// =====================================================================================================
const WZ = {heal: 76, healHp: 84, lvl: 108, shield: 132, shieldUp: 140, amulet: 164, amHero: 190, amFly: 246, amSlot: 260, tele: 294, flash: 326, len: 332};
const giftLines: Line[] = [
  {at: 62, text: 'Splendid! SPLENDID!', x: 812, right: 1040, y: 770, size: 58, until: 104},
  {at: WZ.amulet, text: 'Take this amulet. You will need it later.', x: 812, right: 1040, y: 770, size: 58, until: WZ.amFly + 14},
  {at: WZ.amFly + 18, text: 'Now... to the castle!', x: 812, right: 1040, y: 770, size: 58, until: WZ.flash},
];
export const SLOT: [number, number] = [971, 217]; // GADGET slot centre on screen
const amuletPos = (w: number, f: number): [number, number, number, number] | null => { // x, y, scale, rot
  if (w < WZ.amulet + 2 || w >= WZ.amSlot) return null;
  const o = orb(1);
  if (w < WZ.amHero) {
    const u = ease(progress(w, WZ.amulet + 6, WZ.amHero - WZ.amulet - 6));
    return [lerp(o[0], CHEST[0] + 190, u), lerp(o[1], CHEST[1] - 40, u) - 120 * Math.sin(Math.PI * u), 0.4 + 0.6 * pop(w, WZ.amulet + 2, 8), Math.sin(f / 5) * 12];
  }
  if (w < WZ.amFly) return [CHEST[0] + 190, CHEST[1] - 40 + Math.sin(f / 5) * 10, 1, Math.sin(f / 5) * 12];
  const u = ease(progress(w, WZ.amFly, WZ.amSlot - WZ.amFly));
  return [lerp(CHEST[0] + 190, SLOT[0], u), lerp(CHEST[1] - 40, SLOT[1], u) - 200 * Math.sin(Math.PI * u), 1 - 0.55 * u, 360 * u];
};
const GiftShot: React.FC<{w: number; f: number}> = ({w, f}) => {
  const casting = w < WZ.amulet - 6 || (w >= WZ.amFly + 14);
  const raise = casting ? 1 : 1 - ease(progress(w, WZ.amulet - 6, 8)) * (1 - ease(progress(w, WZ.amFly + 8, 8)));
  const hop = w < 66 ? Math.abs(Math.sin((w / 13) * Math.PI)) * 26 : 0;
  const glow = Math.max(pulse(w, WZ.heal - 4, 20), pulse(w, WZ.lvl - 4, 20), pulse(w, WZ.shield - 4, 20), pulse(w, WZ.amulet - 2, 16), ease(progress(w, WZ.tele - 10, 12)));
  const hx = HERO_X;
  const tele = progress(w, WZ.tele + 8, 14);
  const emo = w < WZ.heal ? 'happy' : w < WZ.lvl ? 'wow' : w < WZ.shield ? 'happy' : w < WZ.tele ? 'wow' : 'shock';
  const jump = w >= WZ.lvl + 4 && w < WZ.lvl + 18 ? 60 * Math.sin((Math.PI * (w - WZ.lvl - 4)) / 14) : w < 60 ? 14 * Math.abs(Math.sin(w / 4)) : 0;
  const am = amuletPos(w, f);
  const colW = 120 * ease(progress(w, WZ.tele, 10)) * (1 - ease(progress(w, WZ.flash - 4, 6)));
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <WizardRoom f={f} ball={0.2 + 0.2 * Math.sin(f / 8)} />
        <g transform={`translate(0 ${-hop})`}>
          <Wizard f={f} x={WIZ_X} scale={0.9} mouth={typing(w, giftLines)} raise={raise} glow={glow} brows={1}
            glowCol={w >= WZ.heal - 4 && w < WZ.lvl - 4 ? HEAL : w >= WZ.shield - 4 && w < WZ.amulet - 4 ? AMULET_BLUE : w >= WZ.lvl - 4 && w < WZ.shield - 4 ? GOLD : '#B98CFF'} />
        </g>
        <Beam f={w} at={WZ.heal} from={orb(1)} to={CHEST} col={HEAL} />
        <Beam f={w} at={WZ.lvl - 2} from={orb(1)} to={CHEST} col={GOLD} />
        <Beam f={w} at={WZ.shield} from={orb(1)} to={CHEST} col={AMULET_BLUE} />
        <Beam f={w} at={WZ.tele - 8} from={orb(1)} to={[hx, GROUND - 400]} col="#D9B8FF" d={14} />
        {w >= WZ.healHp - 4 && w < WZ.healHp + 26 ? <ellipse cx={hx} cy={GROUND - 190} rx={170} ry={240} fill={HEAL} opacity={0.35 * pulse(w, WZ.healHp - 4, 30)} filter="url(#blur)" /> : null}
        <LightColumn f={f} x={hx} w={colW} />
        {squash(hx, 1 - ease(tele) * 0.95, (
          <g opacity={1 - progress(w, WZ.flash - 4, 4)}>
            <Hero f={f} x={hx} look={1} emo={emo} mouth={0} sword={1} armour={1} jump={jump + 80 * ease(tele)}
              armF={w >= WZ.lvl + 4 && w < WZ.lvl + 22 ? -165 : -60} swordRot={w >= WZ.lvl + 4 && w < WZ.lvl + 22 ? 0 : undefined} />
            <ShieldBubble f={f} x={hx} form={progress(w, WZ.shieldUp, 10)} hit={pulse(w, WZ.shieldUp, 14)} />
          </g>
        ))}
        <Rise f={w} at={WZ.healHp} x={hx} col={HEAL} kind="plus" />
        <Rings f={w} at={WZ.lvl + 2} x={hx} col={GOLD} />
        <Rise f={w} at={WZ.lvl + 4} x={hx} col={GOLD} kind="star" d={30} />
        {am ? <Amulet x={am[0]} y={am[1]} s={am[2]} r={am[3]} f={f} /> : null}
        {/* joy sparkles off the staff at the start */}
        {w < 34 ? [...Array(8)].map((_, i) => {
          const u = (w - i * 2) / 24;
          if (u < 0 || u > 1) return null;
          const a = rnd(i, 61) * Math.PI * 2, o = orb(1);
          return <g key={i} transform={`translate(${o[0] + Math.cos(a) * 220 * easeOut(u)} ${o[1] + Math.sin(a) * 220 * easeOut(u) + 80 * u * u}) scale(${Math.sin(Math.PI * u)})`}><Star4 x={0} y={0} r={24} col={i % 2 ? GOLD : '#FFF6D6'} /></g>;
        }) : null}
      </svg>
      <Flash f={w} at={WZ.healHp} col={HEAL} max={0.25} />
      <Flash f={w} at={WZ.lvl + 4} col="#FFF3B0" max={0.3} />
      <Flash f={w} at={WZ.shieldUp} col={SHIELD_HI} max={0.3} />
      <Flash f={w} at={WZ.flash} col="#FFFFFF" max={1} />
      <Floater f={w} at={WZ.healHp + 2} text="+90 HP" x={hx + 20} y={640} col={HEAL} />
      <Floater f={w} at={WZ.lvl + 6} text="LEVEL UP!" x={540} y={600} />
      <Floater f={w} at={WZ.shieldUp + 4} text="+30 SHIELD" x={hx + 60} y={640} col={SHIELD_HI} />
      <ItemCard f={w} at={WZ.amHero - 6} until={WZ.amSlot + 10} icon="amulet" title="AMULET OF WATER BREATHING" sub="Breathe underwater" col={AMULET_BLUE} x={540} y={1400} w={960} titleSize={46} />
      <Bubbles f={w} lines={giftLines} />
    </AbsoluteFill>
  );
};
const giftCues = (at: number): Cue[] => [
  [at, TT('sparkle'), 0.5], [at + 6, TT('boing'), 0.3],
  ...babble(giftLines.map((l) => ({...l, at: l.at + at})), 'wblip', 0.85),
  [at + WZ.heal, SFX('magic'), 0.5], [at + WZ.healHp, SFX('heal'), 0.7],
  [at + WZ.lvl - 2, SFX('magic'), 0.4], [at + WZ.lvl + 4, SFX('levelup'), 0.7],
  [at + WZ.shield, SFX('magic'), 0.4], [at + WZ.shieldUp, SFX('shield'), 0.75],
  [at + WZ.amulet + 2, TT('sparkle'), 0.5], [at + WZ.amHero, TT('pop'), 0.5], [at + WZ.amFly, TT('whoosh'), 0.4], [at + WZ.amSlot, TT('pop'), 0.7], [at + WZ.amSlot + 1, TT('sparkle'), 0.4],
  [at + WZ.tele - 8, SFX('magic'), 0.5], [at + WZ.tele + 4, SFX('teleport'), 0.8],
];

// =====================================================================================================
// ACCEPT shot 2: the castle hall, three skeletons (local frame c). A drops gold, B is tougher (blocks), C (horned) drops the key.
// =====================================================================================================
const E = {land: 12, look1: 16, look2: 26, twitch: 20, asm: 30, eyes: 54, shock: 36,
  aWalk: 58, aAt: 72, aStrike1: 80, hSlash1: 92, aStrike2: 104, hSlash2: 116, hSlash3: 128, aDown: 131, coins: 142,
  bWalk: 136, bAt: 154, hSlash4: 164, bStrike1: 182, hSlash5: 194, hSlash6: 206, bDown: 209,
  cWalk: 206, cAt: 224, cStrike1: 234, cStrike2: 250, jump: 258, big: 270, cDown: 273,
  keyPop: 288, keyLand: 306, keyFly: 320, full: 338, keyBack: 342, cards: 362, choice: 384, len: 552};
const A_X = 640, B_X0 = 850, B_X = 700, C_X0 = 1000, C_X = 760;
const heroKeys: [number, number][] = [[0, 330], [E.aStrike1 - 14, 330], [E.hSlash1 - 9, 370], [E.aStrike2, 370], [E.aStrike2 + 7, 320], [E.hSlash2 - 10, 320],
  [E.hSlash2 - 4, 370], [E.aDown + 4, 370], [E.bAt - 4, 430], [E.hSlash4 - 8, 430], [E.hSlash4 - 3, 460], [E.hSlash4 + 3, 460], [E.hSlash4 + 12, 390],
  [E.bStrike1, 390], [E.bStrike1 + 7, 350], [E.hSlash5 - 9, 350], [E.hSlash5 - 3, 430], [E.bDown + 4, 430], [E.cAt, 490], [E.cStrike2, 490],
  [E.cStrike2 + 7, 440], [E.jump, 440], [E.jump + 20, 560]];
const H_SLASH = [E.hSlash1, E.hSlash2, E.hSlash3, E.hSlash4, E.hSlash5, E.hSlash6, E.big];
const HITS: [number, number, string][] = [[E.aStrike2, 10, '-10 SHIELD'], [E.bStrike1, 8, '-8 SHIELD'], [E.cStrike2, 7, '-7 SHIELD']]; // shield 30 -> 5
const castleLines: Line[] = [
  {at: E.shock, text: 'Uh oh.', x: 330, until: E.aWalk},
];
const KEY_REST: [number, number] = [790, 900];
const keyPos = (c: number, f: number): [number, number, number, number] | null => {
  if (c < E.keyPop) return null;
  const pile: [number, number] = [C_X, GROUND - 60], land: [number, number] = [690, GROUND - 40];
  if (c < E.keyLand) { const u = progress(c, E.keyPop, E.keyLand - E.keyPop); return [lerp(pile[0], land[0], u), lerp(pile[1], land[1], u) - 300 * Math.sin(Math.PI * u), 0.9, 720 * u]; }
  if (c < E.keyFly) return [land[0], land[1] - 20 * Math.abs(Math.sin((c - E.keyLand) / 3)) * (1 - progress(c, E.keyLand, 12)), 0.9, Math.sin(f / 4) * 6];
  if (c < E.full) { const u = ease(progress(c, E.keyFly, E.full - E.keyFly)); return [lerp(land[0], SLOT[0], u), lerp(land[1], SLOT[1] + 130, u) - 120 * Math.sin(Math.PI * u), 0.9 - 0.2 * u, -20 * u]; }
  if (c < E.keyBack + 22) { const u = easeOut(progress(c, E.keyBack, 22)); return [lerp(SLOT[0], KEY_REST[0], u) + Math.sin(c * 2) * 10 * (1 - u), lerp(SLOT[1] + 130, KEY_REST[1], u), 0.7 + 0.3 * u, Math.sin(c * 1.4) * 20 * (1 - u)]; }
  return [KEY_REST[0] + Math.sin(f / 11) * 12, KEY_REST[1] + Math.sin(f / 7) * 16, 1 + 0.05 * Math.sin(f / 5), Math.sin(f / 9) * 10];
};
export const CastleHall: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs>
      <linearGradient id="chWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141A2C" /><stop offset="1" stopColor="#2A3250" /></linearGradient>
      <linearGradient id="chSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1230" /><stop offset="1" stopColor="#2C3C7A" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#chWall)" />
    <Bricks top={470} bottom={GROUND} cols={['#3A4560', '#414C68', '#36405A']} mortar="#222A40" seed={14} />
    {/* left window: moon; right window: the princess's tower, lit */}
    {[150, 930].map((wx, k) => (
      <g key={wx}>
        <path d={`M${wx - 90} 1010 V700 A90 90 0 0 1 ${wx + 90} 700 V1010 Z`} fill="#4E5878" {...OL} strokeWidth={8} />
        <path d={`M${wx - 72} 996 V702 A72 72 0 0 1 ${wx + 72} 702 V996 Z`} fill="url(#chSky)" {...OL} strokeWidth={5} />
        {[...Array(5)].map((_, i) => <Star4 key={i} x={wx - 50 + rnd(i, 70 + k) * 100} y={660 + rnd(i, 72 + k) * 200} r={4 + 4 * Math.abs(Math.sin(f / 10 + i))} col="#FFF6D6" />)}
        {k === 0 ? <><circle cx={wx + 10} cy={760} r={30} fill="#FFF6D6" /><circle cx={wx + 22} cy={752} r={25} fill="#16204A" /></> : (
          <g>
            <rect x={wx - 22} y={780} width={44} height={220} fill="#3C3F5E" stroke={NAVY} strokeWidth={4} />
            <path d={`M${wx - 30} 780 L${wx} 730 L${wx + 30} 780 Z`} fill="#8C2E3A" stroke={NAVY} strokeWidth={4} />
            <rect x={wx - 8} y={800} width={16} height={22} rx={4} fill="#FFD86B" opacity={0.7 + 0.3 * Math.sin(f / 6)} />
            <circle cx={wx} cy={811} r={26} fill="#FFD86B" opacity={0.3} filter="url(#blur)" />
          </g>
        )}
        <path d={`M${wx} 630 V996 M${wx - 72} 840 H${wx + 72}`} stroke="#4E5878" strokeWidth={10} />
      </g>
    ))}
    {/* banners swaying */}
    {[400, 680].map((bx, i) => {
      const sw = Math.sin(f / 18 + i) * 6;
      return (
        <g key={bx}>
          <rect x={bx - 70} y={540} width={140} height={14} rx={6} fill="#6B4423" {...OL} strokeWidth={5} />
          <path d={`M${bx - 58} 554 H${bx + 58} V${820 + sw} L${bx} ${780 - sw} L${bx - 58} ${820 - sw} Z`} fill="#8C2E3A" {...OL} />
          <path d={`M${bx} 620 l26 30 l-26 30 l-26 -30 Z`} fill={GOLD} {...OL} strokeWidth={4} />
          <circle cx={bx} cy={650} r={8} fill="#8C2E3A" />
        </g>
      );
    })}
    <Torch x={270} y={880} f={f} s={0.85} /><Torch x={810} y={880} f={f} s={0.85} />
    <Floor top="#56607E" fill="#262C40" tile="#30374F" />
    {/* dust in the torchlight */}
    {[...Array(14)].map((_, i) => {
      const t = ((f * (0.4 + rnd(i, 81) * 0.4) + rnd(i, 82) * 300) % 300) / 300;
      return <circle key={i} cx={rnd(i, 83) * 1080 + Math.sin(t * 6 + i) * 30} cy={GROUND - 30 - t * 700} r={2 + rnd(i, 84) * 3} fill="#FFE3B0" opacity={Math.sin(Math.PI * t) * 0.5} />;
    })}
  </g>
);
const CastleShot: React.FC<{c: number; f: number}> = ({c, f}) => {
  const hx = track(c, heroKeys);
  const sw = H_SLASH.map((s) => swing(c, s)).find(Boolean);
  const aArm = skelArm(c, E.aStrike1) ?? skelArm(c, E.aStrike2);
  const bArm = skelArm(c, E.bStrike1) ?? (c >= E.hSlash4 - 6 && c < E.hSlash4 + 14 ? -60 : undefined);
  const cArm = skelArm(c, E.cStrike1) ?? skelArm(c, E.cStrike2);
  const blocking = (c >= E.aStrike1 - 6 && c < E.aStrike1 + 8) || (c >= E.cStrike1 - 6 && c < E.cStrike1 + 8);
  const knocked = HITS.some(([at]) => c >= at && c < at + 10);
  const jumping = c >= E.jump && c < E.jump + 20;
  const asmAt = (k: number) => ease(progress(c, E.asm + k * 6, 22));
  const down = (at: number) => progress(c, at, 16);
  const aScatter = c < E.aDown ? 1 - asmAt(0) : down(E.aDown);
  const bScatter = c < E.bDown ? 1 - asmAt(1) : down(E.bDown);
  const cScatter = c < E.cDown ? 1 - asmAt(2) : down(E.cDown);
  const aK: [number, number][] = [[E.aWalk, A_X + 60], [E.aAt, A_X]], bK: [number, number][] = [[E.bWalk, B_X0], [E.bAt, B_X]], cK: [number, number][] = [[E.cWalk, C_X0], [E.cAt, C_X]];
  const recoil = (hits: number[]) => Math.max(0, ...hits.map((s) => Math.max(0, 1 - Math.abs(c - s - 4) / 8)));
  const twitch = c >= E.twitch && c < E.asm ? 1 : c >= E.choice ? (Math.sin(c / 7) > 0.85 ? 0.5 : 0) : 0;
  const emo = c < E.shock ? 'wow' : c < E.aWalk ? 'shock' : c < E.keyFly ? (knocked ? 'shock' : 'determined') : c < E.cards ? 'wow' : 'think';
  const look = c < E.look1 ? 0 : c < E.look2 ? -1 : c < E.choice ? 1 : (Math.sin((c - E.choice) / 14) > 0 ? 1 : -0.3);
  const shake = HITS.reduce((a, [at]) => a + 12 * pulse(c, at, 10), 0) + 10 * pulse(c, E.big + 2, 10) + 6 * (pulse(c, E.aDown, 10) + pulse(c, E.bDown, 10) + pulse(c, E.cDown, 10));
  const appear = progress(c, 2, 12);
  const push = 1 + 0.035 * progress(c, 0, E.len);
  const key = keyPos(c, f);
  const heroJump = jumping ? 200 * Math.sin((Math.PI * (c - E.jump)) / 20) : c < E.land ? 120 * (1 - progress(c, 0, E.land)) : c >= E.shock && c < E.shock + 10 ? 40 * Math.sin((Math.PI * (c - E.shock)) / 10) : 0;
  const spark = (at: number, x: number) => c >= at && c < at + 8 ? (
    <g transform={`translate(${x} ${GROUND - 300}) scale(${pop(c, at, 4) * 1.2})`} opacity={1 - (c - at) / 8}>
      <path d="M0 -40 L11 -12 L40 -10 L17 8 L25 38 L0 21 L-25 38 L-17 8 L-40 -10 L-11 -12 Z" fill="#FFF3B0" {...OL} strokeWidth={5} />
    </g>
  ) : null;
  const helmetFly = (at: number, dir: number): [number, number, number] | undefined => c >= at ? [260 * dir * progress(c, at, 20), -300 * Math.sin(Math.PI * progress(c, at, 20)), 360 * progress(c, at, 20)] : undefined;
  const chatter = (k: [number, number][]) => c >= k[0][0] && c < k[1][0] ? Math.abs(Math.sin(c / 2)) : undefined;
  const questionMarks = c >= E.cards + 8 ? [0, 1, 2].map((k) => {
    const u = ((c - E.cards - 8 + k * 16) % 48) / 48;
    return <text key={k} x={hx - 40 + k * 40} y={GROUND - 420 - u * 60} fontFamily="Lilita One" fontSize={64} fill="#FFFFFF" stroke={NAVY} strokeWidth={8} paintOrder="stroke" textAnchor="middle" opacity={Math.sin(Math.PI * u)}>?</text>;
  }) : null;
  const slashAt: [number, number, boolean][] = [[E.hSlash1, A_X, false], [E.hSlash2, A_X, false], [E.hSlash3, A_X, true], [E.hSlash5, B_X, false], [E.hSlash6, B_X, true], [E.big, C_X, true]];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(c * 2.1) * shake}px, ${Math.cos(c * 2.7) * shake}px) scale(${push})`, transformOrigin: '540px 1000px'}}>
        <Defs />
        <CastleHall f={f} />
        <Skeleton f={f} x={track(c, [[0, C_X0], ...cK])} helmet horns seed={3} s={{walk: moving(c, cK), arm: cArm, scatter: cScatter, eyes: c >= E.cDown ? 0 : progress(c, E.eyes + 8, 8), twitch,
          hit: recoil([E.big]), helmetOff: helmetFly(E.cDown, 1), jaw: chatter(cK)}} />
        <Skeleton f={f} x={track(c, [[0, B_X0], ...bK])} helmet seed={2} s={{walk: moving(c, bK), arm: bArm, scatter: bScatter, eyes: c >= E.bDown ? 0 : progress(c, E.eyes + 4, 8), twitch,
          hit: Math.max(recoil([E.hSlash5]), c >= E.hSlash4 && c < E.hSlash4 + 14 ? 0.3 : 0), helmetOff: helmetFly(E.bDown, -0.6), jaw: chatter(bK)}} />
        <Skeleton f={f} x={track(c, [[0, A_X + 60], ...aK])} seed={1} s={{walk: moving(c, aK), arm: aArm, scatter: aScatter, eyes: c >= E.aDown ? 0 : progress(c, E.eyes, 8), twitch,
          hit: recoil([E.hSlash1, E.hSlash2])}} />
        <LightColumn f={f} x={330} w={120 * (1 - progress(c, 4, 14))} />
        {squash(hx, 0.05 + 0.95 * easeOut(appear), (
          <>
            <Hero f={f} x={hx} look={look} emo={emo} mouth={typing(c, castleLines)} sword={1} armour={1} walk={!jumping && moving(c, heroKeys)}
              sweat={knocked || (c >= E.cStrike2 && c < E.jump)}
              armF={sw?.armF ?? (blocking ? -120 : c >= E.cards ? undefined : -60)} swordRot={sw?.swordRot ?? (blocking ? -12 : undefined)}
              jump={heroJump} />
            <ShieldBubble f={f} x={hx} form={1} hit={Math.max(...HITS.map(([at]) => pulse(c, at, 14)))} lift={heroJump} />
          </>
        ))}
        {slashAt.map(([s, x, big], i) => <Slash key={s} t={c} at={s + 2} p={[x - 20, GROUND - 290 + (i % 3) * 20]} big={big} />)}
        {spark(E.aStrike1 + 1, hx + 120)}{spark(E.cStrike1 + 1, hx + 120)}{spark(E.hSlash4 + 2, (hx + B_X) / 2)}
        <Smoke t={c} at={E.aDown} x={A_X} /><Smoke t={c} at={E.bDown} x={B_X} /><Smoke t={c} at={E.cDown} x={C_X} />
        <CoinFlight f={c} at={E.coins} from={[A_X, GROUND - 60]} to={[410, 358]} />
        {key ? <SkKey x={key[0]} y={key[1]} s={key[2]} r={key[3]} f={f} /> : null}
        {questionMarks}
      </svg>
      <Flash f={c} at={0} col="#FFFFFF" max={0.9} />
      <Flash f={c} at={E.eyes} col="#FF3B3B" max={0.2} />
      {HITS.map(([at]) => <Flash key={at} f={c} at={at + 1} col={SHIELD_HI} max={0.4} />)}
      {[E.hSlash1, E.hSlash2, E.hSlash3, E.hSlash5, E.hSlash6, E.big].map((s, i) => <Flash key={s} f={c} at={s + 3} col="#FFFFFF" max={[2, 4, 5].includes(i) ? 0.4 : 0.18} />)}
      <Flash f={c} at={E.keyLand} col="#FFF3B0" max={0.3} />
      <Flash f={c} at={E.full} col={RED} max={0.2} />
      {HITS.map(([at, , t]) => <Floater key={at} f={c} at={at + 2} text={t} x={600} y={640} col={SHIELD_HI} />)}
      <Floater f={c} at={E.coins + 6} text="+25 GOLD" x={330} y={560} />
      <Floater f={c} at={E.keyLand + 2} text="A SKELETON KEY!" x={600} y={690} />
      {c >= E.cards - 6 ? (
        <div style={{position: 'absolute', top: 482, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${pop(c, E.cards - 6, 8)}) rotate(${Math.sin(c / 10) * 1.5}deg)`}}>
          <span style={{...txt(50, '#FFFFFF', 8), background: RED, border: '5px solid #fff', borderRadius: 20, padding: '8px 22px', boxShadow: `0 8px 0 ${NAVY}`}}>ONLY ONE GADGET SLOT!</span>
        </div>
      ) : null}
      <ItemCard f={c} at={E.cards} icon="amulet" title="AMULET" sub="Water breathing" col={AMULET_BLUE} x={278} y={572} w={512} titleSize={46} />
      <ItemCard f={c} at={E.cards + 5} icon="key" title="SKELETON KEY" sub="Opens any lock" col={GOLD} x={802} y={572} w={512} titleSize={40} />
      <Bubbles f={c} lines={castleLines} />
      <Choice f={c} at={E.choice} a={['TAKE KEY', '#E0A92E']} b={['KEEP AMULET', AMULET_BLUE]} size={72} />
    </AbsoluteFill>
  );
};
const castleCues = (at: number): Cue[] => [
  [at, SFX('teleport'), 0.4], [at + E.land, SFX('thud'), 0.35],
  [at + E.twitch, SFX('rattle'), 0.6], [at + E.asm, SFX('rattle'), 0.8], [at + E.asm + 8, SFX('rattle'), 0.7], [at + E.asm + 16, SFX('rattle'), 0.6], [at + E.eyes, SFX('sting'), 0.5],
  ...babble(castleLines.map((l) => ({...l, at: l.at + at}))),
  ...[E.aWalk, E.bWalk, E.cWalk].map((w) => [at + w, SFX('rattle'), 0.6] as Cue),
  ...[E.aStrike1, E.aStrike2, E.bStrike1, E.cStrike1, E.cStrike2].map((s) => [at + s - 4, SFX('slash'), 0.5] as Cue),
  [at + E.aStrike1 + 1, SFX('clank'), 0.7], [at + E.cStrike1 + 1, SFX('clank'), 0.7], [at + E.hSlash4 + 2, SFX('clank'), 0.8],
  ...HITS.map(([s]) => [at + s + 1, SFX('shieldhit'), 0.8] as Cue),
  ...[E.hSlash1, E.hSlash2, E.hSlash3, E.hSlash5, E.hSlash6, E.big].flatMap((s, i) => [[at + s - 3, SFX('slash'), 0.7], [at + s + 3, SFX('hit'), [2, 4, 5].includes(i) ? 0.75 : 0.5]] as Cue[]),
  [at + E.hSlash4 - 3, SFX('slash'), 0.7],
  ...[E.aDown, E.bDown, E.cDown].map((d) => [at + d + 2, SFX('collapse'), 0.85] as Cue), [at + E.bDown + 8, SFX('clank'), 0.4], [at + E.cDown + 8, SFX('clank'), 0.5],
  ...[...Array(6).keys()].map((i) => [at + E.coins + 8 + i * 3, SFX('coin'), 0.45] as Cue),
  [at + E.jump, TT('boing'), 0.35],
  [at + E.keyPop, TT('whoosh'), 0.4], [at + E.keyLand - 2, SFX('keydrop'), 0.8], [at + E.keyFly, TT('whoosh'), 0.4],
  [at + E.full, SFX('denied'), 0.6], [at + E.cards - 6, TT('pop'), 0.6], [at + E.cards, TT('pop'), 0.6], [at + E.cards + 5, TT('pop'), 0.6],
  [at + E.cards + 12, SFX('hmm'), 0.6],
  [at + E.choice, TT('whoosh'), 0.5], [at + E.choice + 1, TT('pop'), 0.7], [at + E.choice + 5, TT('pop'), 0.7], [at + E.choice + 12, TT('sparkle'), 0.4],
  ...[0, 1, 2].map((k) => [at + E.choice + 40 + k * 44, SFX('rattle'), 0.25] as Cue),
];

const SA = {gift: 0, castle: WZ.len};
export const CQ04_ACCEPT_FRAMES = SA.castle + E.len;
export const CQ04Accept: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useFont();
  const w = f - SA.gift, c = f - SA.castle;
  const shot = f < SA.castle ? <GiftShot w={w} f={f} /> : <CastleShot c={c} f={f} />;
  const sh = w < WZ.shieldUp ? undefined : 30 * ease(progress(w, WZ.shieldUp, 14)) - HITS.reduce((a, [at, d]) => a + d * ease(progress(c, at + 1, 8)), 0);
  const hud: HudState = {
    hp: 10 + 90 * ease(progress(w, WZ.healHp, 18)), coins: 50 + 25 * ease(progress(c, E.coins + 14, 20)), weapon: 1, armour: 1,
    level: w >= WZ.lvl + 4 ? 3 : 2, levelUp: progress(w, WZ.lvl + 4, 12),
    shield: sh, shieldHit: Math.max(...HITS.map(([at]) => pulse(c, at, 12)), pulse(w, WZ.shieldUp, 12)),
    gadget: w >= WZ.amSlot ? progress(w, WZ.amSlot, 8) : 0, gadgetIcon: 'amulet', gadgetFull: c >= E.full ? progress(c, E.full, 8) : 0,
    chapter: f < SA.castle ? 'CHAPTER 4 · THE GIFTS' : 'CHAPTER 4 · THE CASTLE',
  };
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {shot}
      {ready ? <Hud f={f} s={hud} /> : null}
      <Sounds cues={[...giftCues(SA.gift), ...castleCues(SA.castle)]} />
      <Track src="cyoa/wizard.wav" from={0} to={SA.castle + 6} vol={0.4} />
      <Track src="cyoa/danger.wav" from={SA.castle + E.asm - 10} to={SA.castle + E.keyLand + 10} vol={0.2} />
      <Track src="cyoa/wizard.wav" from={SA.castle + E.keyLand} to={CQ04_ACCEPT_FRAMES} vol={0.55} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// REFUSE: the wizard is furious -> zap -> GAME OVER -> RUN #2 (local frame r)
// =====================================================================================================
const R = {h1: 114, l2: 146, raise: 152, zap: 174, zapEnd: 196, fall: 202, ghost: 210, over: 224, run: 276, pick: 312, choice: 322, len: 490};
const refuseWiz: Line[] = [
  {at: 62, text: 'You dare REFUSE me?!', x: 812, right: 1040, y: 770, size: 58, until: 110},
  {at: R.l2, text: 'Then be GONE!', x: 812, right: 1040, y: 770, size: 66, until: R.zap + 4},
];
const refuseHero: Line[] = [{at: R.h1, text: '...yes?', x: HERO_X, until: R.l2 - 2}];
const bolt = (from: [number, number], to: [number, number], seed: number) => {
  const pts = [`M${from[0]} ${from[1]}`];
  for (let i = 1; i < 9; i++) {
    const u = i / 9;
    pts.push(`L${lerp(from[0], to[0], u) + (rnd(i, seed) - 0.5) * 90} ${lerp(from[1], to[1], u) + (rnd(i + 9, seed) - 0.5) * 90}`);
  }
  pts.push(`L${to[0]} ${to[1]}`);
  return pts.join(' ');
};
const GameOver: React.FC<{r: number}> = ({r}) => {
  if (r < R.over) return null;
  const letters = 'GAME OVER'.split('');
  return (
    <>
      <AbsoluteFill style={{background: '#0A0614', opacity: 0.62 * ease(progress(r, R.over, 14)) + 0.3 * ease(progress(r, R.run - 6, 12))}} />
      {r < R.run + 10 ? <div style={{position: 'absolute', top: 540, width: '100%', display: 'flex', justifyContent: 'center', gap: 4,
        opacity: 1 - progress(r, R.run - 4, 10), transform: `translateY(${-260 * progress(r, R.run - 4, 12) ** 2}px)`}}>
        {letters.map((ch, i) => {
          const at = R.over + 4 + i * 3, u = progress(r, at, 10);
          const y = -500 * (1 - easeOut(u)) + (u >= 1 ? Math.sin((r - at) / 6 + i) * 6 : 0);
          return <span key={i} style={{...txt(150, RED, 16), display: 'inline-block', width: ch === ' ' ? 44 : undefined, opacity: r >= at ? 1 : 0,
            transform: `translateY(${y}px) rotate(${Math.sin(r / 9 + i) * 4}deg)`}}>{ch}</span>;
        })}
      </div> : null}
      {r >= R.run - 2 && r < R.run + 8 ? <AbsoluteFill style={{background: '#fff', opacity: 0.7 * (1 - progress(r, R.run - 2, 10))}} /> : null}
      {r >= R.run ? (
        <div style={{position: 'absolute', top: 560, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
          <div style={{transform: `scale(${pop(r, R.run, 8) * (1 + 0.04 * Math.sin(r / 6))}) rotate(-3deg)`, background: GOLD, border: '8px solid #fff', borderRadius: 40, padding: '14px 54px', boxShadow: `0 12px 0 ${NAVY}`}}>
            <span style={txt(120, '#FFFFFF', 14)}>RUN #2</span>
          </div>
          <span style={{...txt(56, '#FFFFFF', 9), transform: `scale(${pop(r, R.run + 14, 8)})`}}>Same hero. New adventure.</span>
        </div>
      ) : null}
      {r >= R.pick ? (
        <div style={{position: 'absolute', top: 1000, width: '100%', textAlign: 'center', transform: `scale(${pop(r, R.pick, 8)}) rotate(${Math.sin(r / 10) * 1.5}deg)`}}>
          <span style={txt(64, GOLD, 10)}>PICK HIS NEXT ADVENTURE</span>
        </div>
      ) : null}
      <Choice f={r} at={R.choice} a={['COWBOY', '#D9822B']} b={['OUTER SPACE', '#6A3FB8']} y={1110} size={80} />
    </>
  );
};
const RefuseShot: React.FC<{r: number; f: number}> = ({r, f}) => {
  const angry = ease(progress(r, 0, 14));
  const raise = ease(progress(r, R.raise, 14)) * (1 - ease(progress(r, R.zapEnd + 10, 16)));
  const o = orb(raise);
  const zapping = r >= R.zap && r < R.zapEnd;
  const xray = zapping && Math.floor(r / 3) % 2 === 0;
  const fall = ease(progress(r, R.fall, 12));
  const dark = 0.5 * ease(progress(r, 0, 30));
  const lightning = Math.max(pulse(r, 120, 6), pulse(r, R.raise + 8, 6), zapping ? 0.6 : 0);
  const hop = r < R.h1 ? Math.abs(Math.sin(r / 2.5)) * 6 * angry : 0; // shaking with rage
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs />
        <WizardRoom f={f} ball={0.5 * angry + 0.3 * Math.sin(f / 4) * angry} />
        <rect width={1080} height={1920} fill="#2A0510" opacity={dark} />
        <rect x={450} y={572} width={220} height={418} fill="#E8E0FF" opacity={0.7 * lightning} />
        <g transform={`translate(${Math.sin(r * 3) * hop} 0)`}>
          <Wizard f={f} x={WIZ_X} scale={0.9} mouth={typing(r, refuseWiz)} raise={raise} glow={Math.max(0.3 * angry, raise)} angry={angry} glowCol="#FF3B3B" />
        </g>
        {zapping ? [0, 1].map((k) => (
          <g key={k}>
            <path d={bolt(o, [HERO_X + 10, GROUND - 230], Math.floor(r / 2) + k * 50)} fill="none" stroke="#FF3B3B" strokeWidth={26} strokeLinejoin="round" opacity={0.5} filter="url(#blur)" />
            <path d={bolt(o, [HERO_X + 10, GROUND - 230], Math.floor(r / 2) + k * 50)} fill="none" stroke="#FFB3B3" strokeWidth={10} strokeLinejoin="round" />
            <path d={bolt(o, [HERO_X + 10, GROUND - 230], Math.floor(r / 2) + k * 50)} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
          </g>
        )) : null}
        <g transform={`rotate(${88 * fall} ${HERO_X + 50} ${GROUND})`}>
          {xray
            ? <Skeleton f={f} x={HERO_X} face={1} s={{eyes: 0, jaw: 1, arm: -60}} />
            : <Hero f={f} x={HERO_X} look={r < R.zap ? 1 : 0} emo={r < R.h1 ? 'worried' : r < R.zap ? 'shock' : 'shock'} mouth={typing(r, refuseHero)} sword={1} armour={1}
                armF={r >= R.zap ? -150 : -60} sweat={r < R.zap} jump={zapping ? 20 * Math.abs(Math.sin(r * 1.3)) : 0} />}
        </g>
        <Smoke t={r} at={R.zapEnd - 4} x={HERO_X + 150} />
        {/* his ghost floats up */}
        {r >= R.ghost ? (() => {
          const u = progress(r, R.ghost, 300);
          return (
            <g transform={`translate(${HERO_X + 200 + Math.sin(r / 9) * 30} ${GROUND - 80 - 700 * u})`} opacity={0.75 * Math.min(1, (r - R.ghost) / 10)}>
              <path d="M-50 0 Q-60 -120 0 -130 Q60 -120 50 0 L34 -14 L18 0 L0 -14 L-18 0 L-34 -14 Z" fill="#F2F4FF" {...OL} strokeWidth={5} />
              <ellipse cx={-16} cy={-86} rx={7} ry={10} fill={NAVY} /><ellipse cx={16} cy={-86} rx={7} ry={10} fill={NAVY} />
              <ellipse cx={0} cy={-58} rx={8} ry={10} fill={NAVY} />
              <path d="M-20 -150 Q0 -170 20 -150" fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" />
            </g>
          );
        })() : null}
      </svg>
      <Flash f={r} at={R.zap} col="#FF3B3B" max={0.6} />
      <Flash f={r} at={R.zap + 8} col="#FFFFFF" max={0.4} />
      <Flash f={r} at={120} col="#E8E0FF" max={0.15} />
      <Floater f={r} at={R.zap + 6} text="-10 HP" x={HERO_X} y={700} col="#FF6B6B" />
      <Bubbles f={r} lines={refuseWiz} />
      <Bubbles f={r} lines={refuseHero} />
      <GameOver r={r} />
    </AbsoluteFill>
  );
};
export const CQ04_REFUSE_FRAMES = R.len;
export const CQ04Refuse: React.FC = () => {
  const r = useCurrentFrame();
  const ready = useFont();
  const hud: HudState = {
    hp: 10 - 10 * progress(r, R.zap + 4, 8), coins: 50, weapon: 1, armour: 1, level: 2,
    danger: r >= R.zap && r < R.over ? 1 : 0, run: r >= R.run + 6 ? 2 : 1, chapter: r < R.over ? 'CHAPTER 4 · REFUSED' : 'GAME OVER',
  };
  const cues: Cue[] = [
    [0, SFX('sting'), 0.4], ...babble(refuseWiz, 'wblip', 0.9), ...babble(refuseHero),
    [120, SFX('thunder'), 0.5], [R.raise, SFX('magic'), 0.5], [R.raise + 8, SFX('thunder'), 0.6],
    [R.zap, SFX('zap'), 0.9], [R.zap + 2, SFX('hurt'), 0.7], [R.zap + 10, SFX('zap'), 0.5], [R.fall + 10, SFX('thud'), 0.8],
    [R.ghost, TT('sparkle'), 0.3], [R.over + 2, SFX('gameover'), 0.9], [R.run, SFX('levelup'), 0.5], [R.run + 6, SFX('heal'), 0.5], [R.run + 1, TT('pop'), 0.7],
    [R.run + 14, TT('pop'), 0.5], [R.pick, TT('pop'), 0.6],
    [R.choice, TT('whoosh'), 0.5], [R.choice + 1, TT('pop'), 0.7], [R.choice + 5, TT('pop'), 0.7], [R.choice + 12, TT('sparkle'), 0.4],
  ];
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <RefuseShot r={r} f={r} />
      {ready && r < R.over + 10 ? <div style={{opacity: 1 - progress(r, R.over, 10)}}><Hud f={r} s={hud} /></div> : null}
      {ready && r >= R.run ? <div style={{opacity: progress(r, R.run, 8)}}><Hud f={r} s={{...hud, run: 2, danger: 0, level: 1, coins: 0, weapon: 0, armour: 0, chapter: 'NEW ADVENTURE', hp: 100 * ease(progress(r, R.run + 6, 18))}} /></div> : null}
      <Sounds cues={cues} />
      <Track src="cyoa/danger.wav" from={0} to={R.over} vol={0.2} />
      <Track src="cyoa/wizard.wav" from={R.over - 4} to={R.len} vol={0.55} />
    </AbsoluteFill>
  );
};
