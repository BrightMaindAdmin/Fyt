// Block 5 of the pilot: shots 32-36 (the twist: no money moved, a promise, batches, tap != payment, the chip goes dark).
// 30 fps, 375 frames (12.5s), shot 32 = 54.9s. Shots 32-34 share one "books" scene: two bank columns, a coin stack,
// the sealed promise slip, then a day/night timeline where the slips batch up and the coins finally cross.
// Shot 35 is two icons with an equals sign that breaks; shot 36 returns to shot 1's card and closes it down.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {ANCHOR, CARD_Y, CUT, ScanFigure} from './TapFigure';
import {ANTON} from './fonts';
import {Label} from './Block3';
import {Background, C, Cam, camT, Cap, Captions, ChipIcon, Cue, FigFrame, FONT, lerp, Pt, Sfx, shakeAt, shotsFrom, wordCaps} from './Parts';

export const SHOTS = shotsFrom(32, 36); // cut points from the voiceover (src/vo.ts)
const {s32, s33, s34, s35, s36, end} = SHOTS;
const K34 = (s35 - s34) / 93; // shot 34's beats were designed for 93 frames; stretch them to the voiced length

const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number; mass?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const kick = (g: number, at: number, tau = 12) => (g >= at ? Math.exp(-(g - at) / tau) : 0);
const arc = (a: Pt, b: Pt, t: number, lift: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - lift * Math.sin(Math.PI * t)];

// ---------- books geometry (screen units)
const COL = [{x0: 80, x1: 480, title: 'YOUR BANK'}, {x0: 600, x1: 1000, title: "SHOP'S BANK"}];
const PY0 = 420, PY1 = 1300;
const cx = (i: number) => (COL[i].x0 + COL[i].x1) / 2;
const STACK_Y = 1190, COIN_DY = 22, N_COINS = 6, MOVE = 2; // the top MOVE coins are the coffee
const SLIP_A: Pt = [cx(0), 840], SLIP_B: Pt = [cx(1), 840];

// ---------- timeline of the books
const WOBBLE = s32 + 22;
const BLINK0 = s32 + 26;
const SLIP0 = s33 + 6, SLIP1 = s33 + 32;
const OTHERS = Array.from({length: 6}, (_, i) => s34 + K34 * (2 + i * 4)); // other customers' promises arrive
const MERGE0 = s34 + K34 * 28, MERGE1 = s34 + K34 * 38;
const NIGHT0 = s34 + K34 * 30, NIGHT1 = s34 + K34 * 56, DAY2 = s34 + K34 * 84;
const BATCH0 = s34 + K34 * 48, BATCH1 = s34 + K34 * 62;
const COIN0 = s34 + K34 * 62, COIN1 = s34 + K34 * 80;

const Coin: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M -90 0 V 18 A 90 30 0 0 0 90 18 V 0" fill={C.goldD} stroke={CUT.scan} strokeWidth={3} />
    <ellipse rx={90} ry={30} fill={C.gold} stroke={C.goldL} strokeWidth={3} />
    <ellipse rx={62} ry={19} fill="none" stroke={C.goldD} strokeWidth={4} />
  </g>
);
const Slip: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; seal?: number; shadow?: boolean}> = ({x, y, s = 1, rot = 0, o = 1, seal = 1, shadow = true}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    {shadow ? <rect x={-79} y={-98} width={170} height={220} rx={14} fill="#000" opacity={0.35} style={{filter: 'blur(10px)'}} /> : null}
    <path d="M -85 -96 Q -85 -110 -71 -110 H 50 L 85 -75 V 96 Q 85 110 71 110 H -71 Q -85 110 -85 96 Z" fill={C.cream} />
    <path d="M 50 -110 V -75 H 85" fill="none" stroke={C.dim} strokeWidth={3} />
    <text x={-62} y={-66} fill={CUT.teal} fontFamily={FONT} fontWeight={700} fontSize={22} letterSpacing={3}>PROMISE</text>
    <text x={-62} y={-14} fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={40}>£3.40</text>
    {[18, 44].map((yy) => <line key={yy} x1={-62} x2={30} y1={yy} y2={yy} stroke={C.dim} strokeWidth={5} strokeLinecap="round" />)}
    {seal > 0.01 ? (
      <g transform={`translate(42 70) scale(${seal})`}>
        <circle r={30} fill={C.gold} />
        <path d="M -13 1 L -4 10 L 14 -9" fill="none" stroke={CUT.scan} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null}
  </g>
);

const Books: React.FC<{g: number}> = ({g}) => {
  // coins: the top two wobble (try to move) in shot 32, then cross in shot 34
  const wob = g >= WOBBLE && g < WOBBLE + 18 ? Math.sin((g - WOBBLE) * 0.9) * 16 * Math.exp(-(g - WOBBLE) / 7) : 0;
  const landed = g >= COIN1;
  const paid = kick(g, COIN1, 14);
  // slip
  const slipT = lerp(g, SLIP0, SLIP1, 0, 1, inOut);
  const sealP = sp(g - SLIP0 + 4, {damping: 10, stiffness: 260});
  const merge = lerp(g, MERGE0, MERGE1, 0, 1, inOut);
  const batchT = lerp(g, BATCH0, BATCH1, 0, 1, inOut);
  const batchIn = sp(g - MERGE1 + 4, {damping: 11, stiffness: 240});
  const batchGone = lerp(g, BATCH1 - 2, BATCH1 + 4, 0, 1);
  const pile = (i: number): Pt => [SLIP_B[0] + ((i * 37) % 50) - 25, SLIP_B[1] - 40 - i * 18];
  const batchPos = arc([SLIP_B[0], SLIP_B[1] - 60], [SLIP_A[0], SLIP_A[1] - 40], batchT, 180);
  const hit = kick(g, BATCH1, 10);
  // entries
  const holdIn = lerp(g, SLIP0 + 2, SLIP0 + 10, 0, 1);
  const promIn = lerp(g, SLIP1, SLIP1 + 8, 0, 1);
  return (
    <g>
      {COL.map((c, i) => (
        <g key={i}>
          <rect x={c.x0} y={PY0} width={c.x1 - c.x0} height={PY1 - PY0} rx={36} fill="#0b3d43"
            stroke={i === 0 && hit > 0.01 ? C.gold : C.cream} strokeWidth={5} />
          <text x={cx(i)} y={PY0 + 70} textAnchor="middle" fill={C.cream} fontFamily={ANTON} fontSize={54} letterSpacing={2}>{c.title}</text>
          <line x1={c.x0 + 30} x2={c.x1 - 30} y1={PY0 + 100} y2={PY0 + 100} stroke={C.gold} strokeWidth={4} />
          {[0, 1, 2, 3].map((r) => <line key={r} x1={c.x0 + 30} x2={c.x1 - 30} y1={PY0 + 180 + r * 70} y2={PY0 + 180 + r * 70} stroke={CUT.lo} strokeWidth={2} opacity={0.6} />)}
        </g>
      ))}
      {/* ledger entries: on hold / promised, then paid */}
      <g opacity={holdIn}>
        <text x={COL[0].x0 + 36} y={PY0 + 166} fill={landed ? C.gold : C.cream} fontFamily={FONT} fontWeight={700} fontSize={36}>−£3.40</text>
        <text x={COL[0].x1 - 36} y={PY0 + 166} textAnchor="end" fill={landed ? C.gold : CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={3}>{landed ? 'PAID' : 'ON HOLD'}</text>
      </g>
      <g opacity={promIn}>
        <text x={COL[1].x0 + 36} y={PY0 + 166} fill={landed ? C.gold : C.cream} fontFamily={FONT} fontWeight={700} fontSize={36}>+£3.40</text>
        <text x={COL[1].x1 - 36} y={PY0 + 166} textAnchor="end" fill={landed ? C.gold : CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={3}>{landed ? 'PAID' : 'PROMISED'}</text>
      </g>
      {paid > 0.01 ? [0, 1].map((i) => <rect key={i} x={COL[i].x0 + 18} y={PY0 + 120} width={COL[i].x1 - COL[i].x0 - 36} height={66} rx={12} fill={C.gold} opacity={0.25 * paid} />) : null}
      {/* coin stacks */}
      <ellipse cx={cx(1)} cy={STACK_Y + 10} rx={96} ry={34} fill="none" stroke={CUT.mid} strokeWidth={4} strokeDasharray="12 10" opacity={landed ? 0 : 0.8} />
      {Array.from({length: N_COINS}, (_, i) => {
        const top = i >= N_COINS - MOVE;
        const base: Pt = [cx(0), STACK_Y - i * COIN_DY];
        if (!top) return <Coin key={i} x={base[0]} y={base[1]} />;
        const j = i - (N_COINS - MOVE);
        const dest: Pt = [cx(1), STACK_Y - j * COIN_DY];
        const t = lerp(g, COIN0 + j * 4, COIN1, 0, 1, inOut);
        const p = arc(base, dest, t, 260);
        return <Coin key={i} x={p[0] + (t === 0 ? wob : 0)} y={p[1]} />;
      })}
      {/* other customers' promises pile up in the shop's bank, then merge into one batch */}
      {OTHERS.map((a, i) => {
        const t = sp(g - a, {damping: 14, stiffness: 200});
        if (t <= 0.001 || g >= MERGE1) return null;
        const from: Pt = [1250, 600 + i * 40];
        const to = pile(i + 1);
        const m = merge;
        return <Slip key={i} x={from[0] + (to[0] - from[0]) * t + (SLIP_B[0] - to[0]) * m} y={from[1] + (to[1] - from[1]) * t + (SLIP_B[1] - 60 - to[1]) * m}
          rot={(i % 2 ? 1 : -1) * (6 + i * 2) * (1 - m)} s={0.62 * (1 - 0.5 * m)} seal={1} />;
      })}
      {g >= SLIP0 && g < MERGE1 ? (() => {
        const p = arc(SLIP_A, SLIP_B, slipT, 220);
        const m = merge;
        return <Slip x={p[0]} y={p[1] - 60 * m} rot={-6 * Math.sin(Math.PI * slipT)} s={(0.9 + 0.1 * Math.sin(Math.PI * slipT)) * (1 - 0.5 * m)} seal={sealP} />;
      })() : null}
      {g >= MERGE1 - 4 && batchGone < 1 ? (
        <g transform={`translate(${batchPos[0]} ${batchPos[1]}) scale(${batchIn * (1 - 0.6 * batchGone)})`} opacity={1 - batchGone}>
          {[2, 1, 0].map((k) => <rect key={k} x={-140 + k * 10} y={-90 - k * 14} width={280} height={180} rx={18} fill={k ? '#cfdcd6' : C.cream} stroke={C.goldD} strokeWidth={3} />)}
          <text y={-10} textAnchor="middle" fill={CUT.scan} fontFamily={ANTON} fontSize={66} letterSpacing={4}>BATCH</text>
          <text y={42} textAnchor="middle" fill={CUT.teal} fontFamily={FONT} fontWeight={700} fontSize={24} letterSpacing={3}>7 PROMISES</text>
        </g>
      ) : null}
    </g>
  );
};

// day/night timeline over the books (shot 34); `p` = appear
const TL = {x0: 140, x1: 940, y: 250};
const SEG = [[TL.x0, 420, 'DAY 1'], [420, 660, 'NIGHT'], [660, TL.x1, 'DAY 2']] as const;
const markX = (g: number) => (g < NIGHT1 ? lerp(g, s34 + K34 * 6, NIGHT1, TL.x0 + 30, 540, inOut) : lerp(g, NIGHT1 + 10, DAY2, 540, TL.x1 - 30, inOut));
const nightK = (g: number) => Math.min(lerp(g, NIGHT0, NIGHT1, 0, 1), lerp(g, NIGHT1 + 14, DAY2, 1, 0));
const Timeline: React.FC<{g: number; p: number}> = ({g, p}) => {
  const n = nightK(g);
  const x = markX(g);
  return (
    <g opacity={p} transform={`translate(0 ${(1 - p) * -40})`}>
      {SEG.map(([a, b, t], i) => (
        <g key={t}>
          <rect x={a + 4} y={TL.y - 18} width={b - a - 8} height={36} rx={18} fill={i === 1 ? CUT.scan : '#12474e'} stroke={i === 1 ? CUT.lo : CUT.mid} strokeWidth={3} />
          <text x={(a + b) / 2} y={TL.y + 76} textAnchor="middle" fill={CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={28} letterSpacing={5}>{t}</text>
        </g>
      ))}
      <g transform={`translate(${x} ${TL.y})`}>
        <circle r={34} fill={n > 0.5 ? CUT.scan : C.gold} stroke={n > 0.5 ? C.cream : C.goldL} strokeWidth={4} style={{filter: n > 0.5 ? undefined : `drop-shadow(0 0 14px ${C.gold})`}} />
        {n > 0.5 ? <path d="M 8 -20 A 22 22 0 1 0 8 20 A 16 16 0 1 1 8 -20 Z" fill={C.cream} /> : null}
      </g>
    </g>
  );
};

// MOVED: £0.00 counter (shots 32-33)
const Counter: React.FC<{g: number}> = ({g}) => {
  const p = sp(g - (s32 + 6), {damping: 12, stiffness: 220});
  const blink = g >= BLINK0 && g < BLINK0 + 36 ? (Math.floor((g - BLINK0) / 6) % 2 === 0 ? 1 : 0.25) : 1;
  const out = lerp(g, s34, s34 + K34 * 8, 1, 0);
  return (
    <g transform={`translate(540 270) scale(${0.85 + 0.15 * p})`} opacity={Math.min(1, p * 1.5) * out}>
      <text y={-46} textAnchor="middle" fill={CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={32} letterSpacing={8}>MONEY MOVED</text>
      <text y={74} textAnchor="middle" fill={C.gold} opacity={blink} fontFamily={ANTON} fontSize={124} letterSpacing={4}
        style={{fontVariantNumeric: 'tabular-nums'}}>£0.00</text>
    </g>
  );
};

const BooksFrame: React.FC<{g: number; cam: Cam; shake?: [number, number]}> = ({g, cam, shake = [0, 0]}) => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <g transform={`translate(${shake[0]} ${shake[1]})`}>
        <g transform={camT(cam)}>
          <Books g={g} />
        </g>
        <Counter g={g} />
        <Timeline g={g} p={lerp(g, s34 + K34 * 2, s34 + K34 * 12, 0, 1)} />
      </g>
      <rect width={1080} height={1920} fill="#000" opacity={0.28 * nightK(g)} />
    </svg>
  </AbsoluteFill>
);

const Shot32: React.FC<{g: number}> = ({g}) => {
  const l = g - s32;
  const punch = sp(l, {damping: 12, stiffness: 240});
  const cam: Cam = {s: 0.92 + 0.08 * punch + l * 0.0012, fx: 540, fy: 880, cy: 900};
  return <BooksFrame g={g} cam={cam} shake={shakeAt(g, WOBBLE, 5, 6)} />;
};
const Shot33: React.FC<{g: number}> = ({g}) => {
  const l = g - s33;
  const cam: Cam = {s: 1.0 + l * 0.0022, fx: 540, fy: 860 - l * 0.5, cy: 900};
  return <BooksFrame g={g} cam={cam} shake={shakeAt(g, SLIP1, 4, 6)} />;
};
const Shot34: React.FC<{g: number}> = ({g}) => {
  const l = g - s34;
  const push = lerp(l, 50 * K34, 90 * K34, 0, 1, inOut);
  const cam: Cam = {s: 0.9 + 0.08 * push, fx: 540 + 40 - l * 0.6, fy: 880 + 160 * push, cy: 960};
  return <BooksFrame g={g} cam={cam} shake={shakeAt(g, COIN1, 5, 8)} />;
};

// ---------- shot 35: a tap = a payment? The equals sign breaks into "not equal"
const BREAK = s35 + 20;
const TapIcon: React.FC = () => (
  <g>
    <rect x={-150} y={-95} width={300} height={190} rx={22} fill={CUT.scan} stroke={C.cream} strokeWidth={6} />
    <g transform="translate(-80 -10) scale(0.6)"><ChipIcon lit={0.3} /></g>
    {[0, 1, 2].map((i) => <path key={i} d={`M ${20 + i * 26} -36 Q ${44 + i * 32} 0 ${20 + i * 26} 36`} fill="none" stroke={C.gold} strokeWidth={8} strokeLinecap="round" />)}
  </g>
);
const CoinIcon: React.FC = () => (
  <g>
    <circle r={130} fill={C.goldD} transform="translate(0 14)" />
    <circle r={130} fill={C.gold} stroke={C.goldL} strokeWidth={5} />
    <circle r={100} fill="none" stroke={C.goldD} strokeWidth={6} />
    <text y={52} textAnchor="middle" fill={CUT.scan} fontFamily={ANTON} fontSize={150}>£</text>
  </g>
);
const Shot35: React.FC<{g: number}> = ({g}) => {
  const l = g - s35;
  const pop = sp(l, {damping: 12, stiffness: 220});
  const brk = sp(g - BREAK, {damping: 8, stiffness: 300});
  const slash = lerp(g, BREAK, BREAK + 5, 0, 1, Easing.out(Easing.cubic));
  const sh = shakeAt(g, BREAK, 6, 12);
  const glow = kick(g, BREAK, 10);
  const Y = 820;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${540 + sh[0]} ${Y + sh[1]}) rotate(${-2.5 + l * 0.1}) scale(${(0.88 + 0.12 * pop) * (1 + l * 0.0015)}) translate(-540 ${-Y})`}>
          <g transform={`translate(${250 - 30 * brk} ${Y})`}><TapIcon /></g>
          <g transform={`translate(${840 + 30 * brk} ${Y})`}><CoinIcon /></g>
          <text x={250 - 30 * brk} y={Y + 200} textAnchor="middle" fill={C.cream} fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={6}>A TAP</text>
          <text x={840 + 30 * brk} y={Y + 200} textAnchor="middle" fill={C.cream} fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={6}>A PAYMENT</text>
          <g transform={`translate(545 ${Y})`}>
            {glow > 0.01 ? <circle r={90} fill={C.gold} opacity={0.3 * glow} style={{filter: 'blur(20px)'}} /> : null}
            <rect x={-46} y={-30 - 10 * brk} width={92} height={18} rx={9} fill={g >= BREAK ? C.gold : C.cream} transform={`rotate(${-4 * brk})`} />
            <rect x={-46} y={12 + 10 * brk} width={92} height={18} rx={9} fill={g >= BREAK ? C.gold : C.cream} transform={`rotate(${4 * brk})`} />
            {slash > 0 ? <line x1={30} y1={-80} x2={30 - 60 * slash} y2={-80 + 160 * slash} stroke={C.gold} strokeWidth={18} strokeLinecap="round" /> : null}
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- shot 36: back to shot 1. Band over the chip; coil retracts into the chip; amber fades; band closes; hold on the dark card
const Shot36: React.FC<{g: number}> = ({g}) => {
  const l = g - s36;
  const ink = (s: number) => Math.min(1, 3 / s);
  const pull = lerp(l, 0, 110, 0, 1, Easing.out(Easing.quad));
  const cam: Cam = {s: 4.7 - 0.9 * pull, fx: ANCHOR.card[0] * 0.6 + ANCHOR.chip[0] * 0.4, fy: ANCHOR.card[1] * 0.6 + ANCHOR.chip[1] * 0.4, cy: 900};
  const MID = (CARD_Y[0] + CARD_Y[1]) / 2, HALF = (CARD_Y[1] - CARD_Y[0]) / 2 + 14;
  // band: whole card -> narrows onto the chip -> closes
  const narrow = lerp(l, 30, 62, 0, 1, inOut);
  const c = MID + (ANCHOR.chip[1] - MID) * narrow;
  const hb = (HALF + (20 - HALF) * narrow) * lerp(l, 72, 88, 1, 0, Easing.in(Easing.cubic));
  const coil = lerp(l, 4, 40, 1, 0, inOut);
  const chip = lerp(l, 30, 76, 1, 0, Easing.in(Easing.quad));
  return (
    <FigFrame cam={cam}>
      <ScanFigure only="card" ink={ink(cam.s)} cardCoil={coil} coilRev chip={chip} band={hb > 0.3 ? [c - hb, c + hb] : null} />
    </FigFrame>
  );
};

// spoken lines from shot_list.md, chunked; *word* = amber key word
const CAPS: Cap[] = [
  ...wordCaps(32, ["But here's", 'the *twist*', '*No money* moved'], SHOTS.base),
  ...wordCaps(33, ['Your bank only', '*promised* to pay'], SHOTS.base),
  ...wordCaps(34, ['The real cash', 'moves later,', 'in *batches*', 'over the next', '*day or two*'], SHOTS.base),
  ...wordCaps(35, ['So a tap', "*isn't a payment*"], SHOTS.base),
  ...wordCaps(36, ["It's a *promise*", 'sealed by a chip', 'that lived for', '*half a second*'], SHOTS.base),
];

const CUES: Cue[] = [
  [s32, 'soft-air-match-cut-01', 0.5],
  [WOBBLE, 'small-door-latch-close-01', 0.45],
  ...[0, 1, 2].map((i) => [BLINK0 + i * 12, 'radial-menu-detent-short-tick-02', 0.4] as Cue),
  [s33, 'soft-air-match-cut-02', 0.45],
  [SLIP0, 'paper-title-card-seat-01', 0.5],
  [SLIP1, 'paper-title-card-seat-02', 0.6],
  [s34, 'soft-air-match-cut-03', 0.45],
  ...OTHERS.filter((_, i) => i % 2 === 0).map((a, i) => [a, `paper-title-card-seat-0${(i % 3) + 1}`, 0.35] as Cue),
  [MERGE1, 'small-door-latch-close-02', 0.55],
  [BATCH1, 'hologram-scan-ping-02', 0.4],
  [COIN0, 'power-core-spool-up-02', 0.3],
  [COIN1, 'timer-complete-chime-03', 0.45],
  [s35, 'soft-air-match-cut-01', 0.45],
  [BREAK, 'small-door-latch-close-03', 0.7],
  [s36, 'soft-air-match-cut-02', 0.45],
  [s36 + 6, 'capacitor-charge-up-03', 0.25],
  [s36 + 86, 'hologram-scan-ping-01', 0.3],
];

export const Block5: React.FC = () => {
  const g = useCurrentFrame();
  const Shot = g < s33 ? Shot32 : g < s34 ? Shot33 : g < s35 ? Shot34 : g < s36 ? Shot35 : Shot36;
  const fadeOut = lerp(g, end - 14, end, 0, 1);
  return (
    <AbsoluteFill>
      <Background />
      <Shot g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
      <AbsoluteFill style={{background: CUT.page, opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
export const BLOCK5_FRAMES = end;
