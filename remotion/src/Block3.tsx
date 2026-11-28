// Block 3 of the pilot: shots 11-19 (the exchange). 30 fps, 540 frames (18s), shot 11 = 20.4s.
// One flat "exchange stage": card on top, reader below (as in the figure), joined by the amber Wire.
// Packets ride the wire; a small race clock in the corner drains through the whole block and stops in shot 19.
// Shot 16 is the chip macro with the x-ray key layer; shot 17 is the stack of one-time codes.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT, IsoStyle} from './TapFigure';
import {ChipMacro, ChipXray, MACRO_DIE} from './ChipMacro';
import {ANTON} from './fonts';
import {
  Background, bezPts, C, Cam, camP, camT, Cap, Captions, ChipIcon, Cue, FONT, lerp, Packet, pointAt, Pt, Sfx, shakeAt, Stamp, Timer, Wire, shotsFrom, wordCaps} from './Parts';

export const SHOTS = shotsFrom(11, 19); // cut points from the voiceover (src/vo.ts)
const {s11, s12, s13, s14, s15, s16, s17, s18, s19, end} = SHOTS;

const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number; mass?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

// ---------- stage geometry (stage units = screen px at s = 1)
const CC: Pt = [540, 470]; // card centre
const CW = 520, CH = 328;
const CHIP: Pt = [412, 452];
const RC: Pt = [540, 1060]; // reader centre
const RW = 380, RH = 400;
const R_TOP = RC[1] - RH / 2;
const WIRE: Pt[] = bezPts([CHIP[0], CHIP[1] + 44], [CHIP[0], 690], [RC[0], 670], [RC[0], R_TOP]);
const STAGE: Cam = {s: 1.18, fx: 540, fy: 783, cy: 840};

// ---------- codes (no real-looking card numbers: masked, last four only)
const LAST4 = '4821';
const CODES = ['9F263A7CE19B04D2', '51D08E437B2AC9F6', 'E07B2C914FA86D35'];
const HEX = '0123456789ABCDEF';
const noise = (i: number, f: number) => HEX[Math.abs(Math.floor(Math.sin(i * 12.9898 + Math.floor(f / 2) * 78.233) * 43758.5453)) % 16];

// 16 cells in 4 groups, centred on x = 0; `ch(i)` gives the glyph or null (empty cell), `amber(i)` the locked style
export const CELL = 42, GAP = 6, GG = 26;
export const CELLS_W = 16 * CELL + 12 * GAP + 3 * GG;
export const cellX = (i: number) => -CELLS_W / 2 + i * (CELL + GAP) + Math.floor(i / 4) * (GG - GAP);
export const Cells: React.FC<{y: number; ch: (i: number) => string | null; amber?: (i: number) => boolean; ghost?: boolean}> = ({y, ch, amber = () => false, ghost}) => (
  <g>
    {Array.from({length: 16}, (_, i) => {
      const c = ch(i), a = amber(i);
      return (
        <g key={i} transform={`translate(${cellX(i)} ${y})`}>
          <rect width={CELL} height={64} rx={8} fill={ghost ? 'none' : c === null ? 'none' : CUT.scan}
            stroke={ghost ? C.cream : c === null ? CUT.mid : a ? C.gold : CUT.scan} strokeWidth={ghost ? 2 : 2.5} opacity={c === null && !ghost ? 0.5 : 1} />
          {c !== null ? (
            <text x={CELL / 2} y={46} textAnchor="middle" fill={a ? C.gold : C.cream} fontFamily={FONT} fontWeight={700} fontSize={c === '•' ? 40 : 38}
              style={{fontVariantNumeric: 'tabular-nums'}}>{c}</text>
          ) : null}
        </g>
      );
    })}
  </g>
);
export const Label: React.FC<{x: number; y: number; text: string; col?: string; anchor?: 'start' | 'end' | 'middle'; size?: number}> = ({x, y, text, col = CUT.teal, anchor = 'start', size = 28}) => (
  <text x={x} y={y} textAnchor={anchor} fill={col} fontFamily={FONT} fontWeight={700} fontSize={size} letterSpacing={5}>{text}</text>
);
const numCh = (k: number) => (i: number) => (i < k ? (i < 12 ? '•' : LAST4[i - 12]) : null);
const codeCh = (code: string, f: number, lockN: number, start: number) => (i: number) => (i < lockN ? code[i] : f >= start ? noise(i, f) : null);

// ---------- stage parts
const CardNode: React.FC<{coil: number; chip: number}> = ({coil, chip}) => {
  const [x, y] = [CC[0] - CW / 2, CC[1] - CH / 2];
  return (
    <g>
      <Label x={x} y={y - 24} text="CARD" col={CUT.mid} size={30} />
      <rect x={x} y={y} width={CW} height={CH} rx={30} fill={CUT.scan} opacity={0.88} />
      <rect x={x} y={y} width={CW} height={CH} rx={30} fill="none" stroke={C.cream} strokeWidth={5} />
      {[22, 36, 50].map((t, i) => (
        <rect key={i} x={x + t} y={y + t} width={CW - 2 * t} height={CH - 2 * t} rx={Math.max(6, 30 - t * 0.4)} fill="none"
          stroke={coil > 0.5 ? C.gold : CUT.lo} strokeWidth={3.5} opacity={0.45 + 0.55 * coil} />
      ))}
      <path d={`M ${x + 50} ${CHIP[1]} H ${CHIP[0] - 48}`} stroke={coil > 0.5 ? C.gold : CUT.lo} strokeWidth={3.5} opacity={0.45 + 0.55 * coil} />
      {Array.from({length: 4}, (_, gI) => Array.from({length: 4}, (_, d) => (
        <circle key={`${gI}-${d}`} cx={x + 92 + gI * 96 + d * 18} cy={y + CH - 84} r={4} fill={CUT.lo} />
      )))}
      <g transform={`translate(${CHIP[0]} ${CHIP[1]}) scale(0.8)`}><ChipIcon lit={chip} /></g>
    </g>
  );
};
const ReaderNode: React.FC<{coil: number; screen: string; flash?: number; reject?: number}> = ({coil, screen, flash = 0, reject = 0}) => {
  const [x, y] = [RC[0] - RW / 2, R_TOP];
  const edge = reject > 0.05 ? C.red : C.cream;
  return (
    <g>
      <Label x={x + RW + 26} y={y + 34} text="READER" col={CUT.mid} size={30} />
      <rect x={x} y={y} width={RW} height={RH} rx={40} fill={CUT.scan} opacity={0.9} />
      {flash > 0.01 ? <rect x={x - 20} y={y - 20} width={RW + 40} height={RH + 40} rx={56} fill="none" stroke={C.gold} strokeWidth={8} opacity={flash} style={{filter: 'blur(4px)'}} /> : null}
      <rect x={x} y={y} width={RW} height={RH} rx={40} fill="none" stroke={edge} strokeWidth={5} />
      <rect x={x + 36} y={y + 36} width={RW - 72} height={130} rx={14} fill="#06262a" stroke={reject > 0.05 ? C.red : CUT.lo} strokeWidth={3} />
      <text x={RC[0]} y={y + 120} textAnchor="middle" fill={reject > 0.05 ? C.red : C.cream} fontFamily={FONT} fontWeight={700} fontSize={46} letterSpacing={4}>{screen}</text>
      {[0, 1, 2, 3].map((i) => {
        const w = 270 - i * 44, h = 170 - i * 34;
        return <rect key={i} x={RC[0] - w / 2} y={y + 272 - h / 2} width={w} height={h} rx={18 - i * 3} fill="none"
          stroke={coil > 0.5 ? C.gold : CUT.lo} strokeWidth={3.5} opacity={0.45 + 0.55 * coil} />;
      })}
    </g>
  );
};

// race clock: 0.50 -> 0.04 in hundredths over the block, stops at STOP
const STOP = s19 + 30;
const STEP = (STOP - 6) / 46;
const raceT = (g: number) => Math.max(0.04, 0.5 - 0.01 * Math.floor(Math.max(0, g - 6) / STEP));
const RaceClock: React.FC<{g: number}> = ({g}) => {
  const pop = sp(g - 4, {damping: 12, stiffness: 200});
  const stopK = g >= STOP ? Math.exp(-(g - STOP) / 10) : 0;
  return (
    <g transform={`translate(910 190) scale(${0.27 * (0.7 + 0.3 * pop) * (1 + 0.12 * stopK)})`} opacity={Math.min(1, pop * 1.5)}>
      {g >= STOP ? <circle r={380 + 260 * (1 - stopK)} fill="none" stroke={C.goldL} strokeWidth={24 * stopK} opacity={stopK} /> : null}
      <Timer t={raceT(g)} />
    </g>
  );
};

// generic stage frame: camera over card + wire + reader, extra stage-space children on top
const Stage: React.FC<{cam: Cam; wireP?: number; flow?: number | null; wireLit?: number; pulse?: [number, number] | null; coil?: number; chip?: number;
  screen?: string; flash?: number; reject?: number; shake?: [number, number]; children?: React.ReactNode; over?: React.ReactNode}> = ({
  cam, wireP = 1, flow = null, wireLit = 0, pulse = null, coil = 1, chip = 0.35, screen = 'READING', flash = 0, reject = 0, shake = [0, 0], children, over,
}) => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <g transform={`translate(${shake[0]} ${shake[1]})`}>
        <g transform={camT(cam)}>
          <Wire pts={WIRE} p={wireP} flow={flow} lit={wireLit} pulse={pulse} w={7} />
          <CardNode coil={coil} chip={chip} />
          <ReaderNode coil={coil} screen={screen} flash={flash} reject={reject} />
          {children}
        </g>
        {over}
      </g>
    </svg>
  </AbsoluteFill>
);

// ---------- shot 11: the stage builds, the wire draws on and starts flowing; race clock starts
const Shot11: React.FC<{g: number}> = ({g}) => {
  const l = g - s11;
  const cam: Cam = {...STAGE, s: STAGE.s - 0.06 + l * 0.0015, r: -2.4 + l * 0.03};
  return <Stage cam={cam} wireP={lerp(l, 2, 22, 0, 1, inOut)} flow={Math.max(0, l - 18) * 3} chip={0.35} />;
};

// ---------- shots 12-13: the "?" packet leaves the reader, rides up and lands on the chip; chip pulses
const ASK = (g: number) => lerp(g, s12 + 8, s13 + 8, 1, 0.02, inOut);
const LAND = s13 + 9;
const AskPacket: React.FC<{g: number}> = ({g}) => {
  const {p} = pointAt(WIRE, ASK(g));
  const pop = sp(g - s12 - 4, {damping: 12, stiffness: 240});
  const gone = lerp(g, LAND - 2, LAND + 4, 0, 1);
  return (
    <Packet x={p[0]} y={p[1]} w={150} h={120} s={pop * (1 - 0.7 * gone)} o={1 - gone}>
      <text y={40} textAnchor="middle" fill={CUT.scan} fontFamily={ANTON} fontSize={104}>?</text>
    </Packet>
  );
};
const chipPulse = (g: number) => (g < LAND ? 0.35 : 0.35 + 0.65 * Math.exp(-(g - LAND) / 14));
const Shot12: React.FC<{g: number}> = ({g}) => {
  const l = g - s12;
  const cam: Cam = {...STAGE, s: STAGE.s + l * 0.0035, fy: STAGE.fy - l * 1.2, r: -1.4 + l * 0.015};
  const t = ASK(g);
  return (
    <Stage cam={cam} flow={g * 3} pulse={l > 8 ? [t - 0.12, t + 0.02] : null} screen="ASKING">
      <AskPacket g={g} />
    </Stage>
  );
};
const Shot13: React.FC<{g: number}> = ({g}) => {
  const l = g - s13;
  const punch = sp(l, {damping: 12, stiffness: 260});
  const cam: Cam = {s: 1.3 + 1.1 * punch + l * 0.004, fx: CHIP[0] + 30, fy: CHIP[1] + 40, cy: 700};
  const ring = lerp(g, LAND, LAND + 18, 0, 1, Easing.out(Easing.quad));
  const at = camP(cam, CHIP);
  return (
    <Stage cam={cam} flow={g * 3} chip={chipPulse(g)} screen="ASKING" shake={shakeAt(g, LAND, 4, 8)} over={g >= LAND ? (
      <circle cx={at[0]} cy={at[1]} r={60 + ring * 300} fill="none" stroke={C.goldL} strokeWidth={10 * (1 - ring)} opacity={1 - ring} />
    ) : null}>
      <AskPacket g={g} />
    </Stage>
  );
};

// ---------- shots 14-15: the reply packet grows out of the chip; card number fills, then the one-time code scrambles and locks
const PK: Pt = [540, 747];
const NUM_FILL = (g: number) => lerp(g, s14 + 16, s14 + 50, 0, 16, (x) => x);
const LOCK0 = s15 + 26;
const lockN = (g: number) => Math.floor(lerp(g, LOCK0, LOCK0 + 22, 0, 16, (x) => x));
const ReplyPacket: React.FC<{g: number}> = ({g}) => {
  const grow = sp(g - s14 - 2, {damping: 14, stiffness: 170});
  const row2 = sp(g - s15 - 2, {damping: 14, stiffness: 200});
  const w = 900, h = 196 + 170 * row2;
  const x = CHIP[0] + (PK[0] - CHIP[0]) * grow, y = CHIP[1] + (PK[1] - CHIP[1]) * grow;
  const top = -h / 2;
  const tag = sp(g - (LOCK0 + 24), {damping: 9, stiffness: 260});
  return (
    <Packet x={x} y={y} w={w} h={h} s={0.08 + 0.92 * grow}>
      <Label x={-CELLS_W / 2} y={top + 50} text="CARD NUMBER" />
      <Cells y={top + 76} ch={numCh(NUM_FILL(g))} />
      {row2 > 0.02 ? (
        <g opacity={Math.min(1, row2 * 1.5)}>
          <Label x={-CELLS_W / 2} y={top + 222} text="CODE" />
          <Cells y={top + 248} ch={codeCh(CODES[0], g, lockN(g), s15 + 8)} amber={(i) => i < lockN(g)} />
          {tag > 0.01 ? (
            <g transform={`translate(${CELLS_W / 2 - 110} ${top + 212}) scale(${tag})`}>
              <rect x={-110} y={-30} width={220} height={52} rx={26} fill={C.gold} />
              <text y={8} textAnchor="middle" fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={28} letterSpacing={4}>ONE-TIME</text>
            </g>
          ) : null}
        </g>
      ) : null}
    </Packet>
  );
};
const Shot14: React.FC<{g: number}> = ({g}) => {
  const l = g - s14;
  const pull = lerp(l, 0, 26, 0, 1, Easing.out(Easing.cubic));
  const cam: Cam = {s: 2.4 + (1.06 - 2.4) * pull, fx: CHIP[0] + 30 + (PK[0] - 50 - CHIP[0] - 30) * pull + l * 1.4, fy: CHIP[1] + 40 + (PK[1] - CHIP[1] - 40) * pull, cy: 700 + 120 * pull};
  return (
    <Stage cam={cam} flow={g * 3} chip={0.35 + 0.65 * Math.exp(-l / 10)} screen="ASKING">
      <ReplyPacket g={g} />
    </Stage>
  );
};
const Shot15: React.FC<{g: number}> = ({g}) => {
  const l = g - s15;
  const cam: Cam = {s: 1.04 + l * 0.0012, fx: PK[0], fy: PK[1] + 10 - l * 0.9, cy: 820, r: 0.6 - l * 0.012};
  return (
    <Stage cam={cam} flow={g * 3} screen="ASKING">
      <ReplyPacket g={g} />
    </Stage>
  );
};

// ---------- shot 16: chip macro; the band reveals the die with the key; the key turns; a wire runs key -> code
const TURN = s16 + 34, WIRE16 = s16 + 50;
const Shot16: React.FC<{g: number}> = ({g}) => {
  const l = g - s16;
  const sc = (0.92 + 0.08 * sp(l, {damping: 12, stiffness: 240})) * (1 + l * 0.0022);
  const DIE_AT: Pt = [540, 1060]; // where the die sits on screen
  const hb = 120;
  const c = lerp(l, 2, 26, 120, MACRO_DIE[1], inOut);
  const keyTurn = lerp(g, TURN, TURN + 12, 0, 1, inOut);
  const keyLit = lerp(g, TURN + 6, TURN + 14, 0, 1);
  const die = DIE_AT;
  const tileY = 430;
  const wpts: Pt[] = [[die[0], die[1] - 50], [die[0], tileY + 80]];
  const wp = lerp(g, WIRE16, WIRE16 + 12, 0, 1, Easing.in(Easing.quad));
  const tileIn = sp(l - 4, {damping: 13, stiffness: 200});
  const hit = g >= WIRE16 + 12 ? Math.exp(-(g - WIRE16 - 12) / 10) : 0;
  return (
    <AbsoluteFill className="iso cut">
      <IsoStyle />
      <svg width={1080} height={1920}>
        <g transform={`translate(${DIE_AT[0]} ${DIE_AT[1]}) scale(${sc}) translate(${-MACRO_DIE[0]} ${-MACRO_DIE[1]})`}>
          <ChipMacro lit={0.25} />
          <ChipXray band={[c - hb, c + hb]} keyTurn={keyTurn} keyLit={keyLit} />
        </g>
        <Wire pts={wpts} p={wp} lit={wp >= 1 ? 1 : 0.6} w={7} />
        <Packet x={540} y={tileY} w={860} h={160} s={0.85 + 0.15 * tileIn} o={Math.min(1, tileIn * 1.4)}>
          {hit > 0.01 ? <rect x={-430} y={-80} width={860} height={160} rx={22} fill={C.gold} opacity={0.35 * hit} /> : null}
          <Label x={-CELLS_W / 2} y={-38} text="ONE-TIME CODE" />
          <Cells y={-22} ch={(i) => CODES[0][i]} amber={() => wp >= 1} />
        </Packet>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- shot 17: stack of codes, one per tap; each new tap pushes the old ones up, struck through
const ARRIVE = [-999, s17 + 12, s17 + 36];
const CodeTile: React.FC<{i: number; g: number}> = ({i, g}) => {
  const newer = ARRIVE.filter((a, j) => j > i && g >= a);
  const slotF = ARRIVE.slice(i + 1).reduce((acc, a) => acc + sp(g - a, {damping: 14, stiffness: 190}), 0);
  const inK = i === 0 ? 1 : sp(g - ARRIVE[i], {damping: 13, stiffness: 210});
  if (inK <= 0.001) return null;
  const y = 980 - slotF * 210 + (1 - inK) * 260;
  const strike = newer.length ? lerp(g, newer[0] + 4, newer[0] + 12, 0, 1) : 0;
  const o = Math.min(1, inK * 1.6) * (1 - 0.45 * strike) * (newer.length > 1 ? lerp(g, newer[1] + 4, newer[1] + 14, 1, 0.3) : 1);
  const lockAt = i === 0 ? -999 : ARRIVE[i] + 6;
  const n = Math.floor(lerp(g, lockAt, lockAt + 8, 0, 16, (x) => x));
  return (
    <g opacity={o}>
      <Label x={110} y={y - 96} text={`TAP ${i + 1}`} col={strike > 0.5 ? CUT.mid : C.gold} size={32} />
      <Packet x={540} y={y} w={860} h={140} grey={strike * 0.45}>
        <Cells y={-32} ch={codeCh(CODES[i], g, n, ARRIVE[i])} amber={(j) => j < n && strike < 0.5} />
      </Packet>
      {strike > 0 ? <line x1={90} y1={y} x2={90 + 900 * strike} y2={y} stroke={C.gold} strokeWidth={9} strokeLinecap="round" /> : null}
    </g>
  );
};
const Shot17: React.FC<{g: number}> = ({g}) => {
  const l = g - s17;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${-20 + l * 0.6} ${-30}) scale(${1 + l * 0.001})`}>
          <g transform="translate(540 330) scale(1.1)"><ChipIcon lit={[s17 + 12, s17 + 36].some((a) => g >= a && g < a + 8) ? 1 : 0.35} /></g>
          {[0, 1, 2].map((i) => <CodeTile key={i} i={i} g={g} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- shot 18: a copied (outline) packet is fed back to the reader; it bounces, greys, stamped USED
const REJECT = s18 + 32, STAMP = s18 + 36;
const Shot18: React.FC<{g: number}> = ({g}) => {
  const l = g - s18;
  const cam: Cam = {...STAGE, s: STAGE.s + 0.04 + l * 0.0035, fy: STAGE.fy + l * 0.8};
  const split = sp(l - 2, {damping: 14, stiffness: 200});
  const ride = lerp(g, s18 + 12, REJECT, 0.45, 0.93, Easing.in(Easing.quad));
  const bounce = g >= REJECT ? lerp(g, REJECT, REJECT + 12, 0.93, 0.8, Easing.out(Easing.cubic)) : ride;
  const {p} = pointAt(WIRE, bounce);
  const base = pointAt(WIRE, 0.45).p;
  const x = base[0] + (p[0] - base[0]) * (l < 12 ? 0 : 1) + 90 * split * (l < 12 ? 1 : 0);
  const y = l < 12 ? base[1] + 30 * split : p[1];
  const grey = lerp(g, REJECT, REJECT + 6, 0, 1);
  const rej = g >= REJECT ? Math.exp(-(g - REJECT) / 14) : 0;
  const stamp = lerp(g, STAMP, STAMP + 5, 0, 1, Easing.in(Easing.quad));
  return (
    <Stage cam={cam} flow={null} coil={0.5} chip={0.2} screen={g >= REJECT ? 'REJECTED' : 'READING'} reject={rej} shake={shakeAt(g, STAMP + 4, 6, 12)}>
      <Packet x={base[0]} y={base[1]} w={880} h={120} s={0.72} o={lerp(l, 6, 16, 1, 0)}>
        <Cells y={-32} ch={(i) => CODES[0][i]} />
      </Packet>
      <Packet x={x} y={y} w={880} h={120} s={0.72} ghost grey={grey * 0.6}>
        <Cells y={-32} ch={(i) => CODES[0][i]} ghost />
        <Label x={-420} y={-78} text="COPY" col={C.cream} size={30} />
      </Packet>
      <g transform={`translate(${x} ${y})`}><Stamp text="USED" p={stamp} size={96} /></g>
    </Stage>
  );
};

// ---------- shot 19: the real reply docks in the reader, the field drops (card goes dark), the reader sends it on:
// a lit wire drops out of the reader's base and the packet rides it off the bottom of frame; clock stops
const DOCK = s19 + 16, DROP = s19 + 40;
const OUT: Pt[] = [[RC[0], R_TOP + RH], [RC[0], R_TOP + RH + 1400]];
const Shot19: React.FC<{g: number}> = ({g}) => {
  const l = g - s19;
  const cam: Cam = {...STAGE, s: STAGE.s + 0.06 - l * 0.0016, fy: STAGE.fy + l * 0.6};
  const t = lerp(g, s19, DOCK, 0.62, 1, inOut);
  const {p} = pointAt(WIRE, t);
  const into = lerp(g, DOCK - 6, DOCK, 0, 1);
  const dark = lerp(g, s19 + 20, s19 + 36, 1, 0);
  const flash = g >= DOCK ? Math.exp(-(g - DOCK) / 8) : 0;
  const outP = lerp(g, DROP - 6, DROP + 10, 0, 1, Easing.in(Easing.quad));
  const ride = lerp(g, DROP, DROP + 14, 0, 1, Easing.in(Easing.quad));
  const q = pointAt(OUT, ride * 0.9).p;
  const content = (
    <>
      <Label x={-200} y={-14} text="•••• 4821" size={36} />
      <Label x={-200} y={40} text="CODE 9F26…" size={36} />
    </>
  );
  return (
    <Stage cam={cam} flow={dark > 0.05 ? g * 3 : null} coil={dark} chip={0.35 * dark} screen={g >= DOCK ? 'SENDING' : 'READING'} flash={flash}>
      <Wire pts={OUT} p={outP} lit={1} w={7} />
      <ReaderNode coil={dark} screen={g >= DOCK ? 'SENDING' : 'READING'} flash={flash} />
      {g < DOCK ? <Packet x={p[0]} y={p[1]} w={460} h={140} s={0.9 * (1 - 0.5 * into)} o={1 - into}>{content}</Packet> : null}
      {g >= DROP ? <Packet x={q[0]} y={q[1]} w={460} h={140} s={0.9}>{content}</Packet> : null}
    </Stage>
  );
};

// spoken lines from shot_list.md, chunked; *word* = amber key word
const CAPS: Cap[] = [
  ...wordCaps(11, ['Now the', '*race* starts'], SHOTS.base),
  ...wordCaps(12, ['The reader asks', '*one question*'], SHOTS.base),
  ...wordCaps(13, ['*Who are you?*'], SHOTS.base),
  ...wordCaps(14, ['The chip answers', 'with your', '*card number*'], SHOTS.base),
  ...wordCaps(15, ['and a *one-time*', '*code* it has', 'never used before'], SHOTS.base),
  ...wordCaps(16, ['The code comes', 'from a *key*', 'locked deep', 'inside the chip'], SHOTS.base),
  ...wordCaps(17, ['Next tap,', 'it makes a', '*brand new one*'], SHOTS.base),
  ...wordCaps(18, ['Copy this message,', "and it's already", '*useless*'], SHOTS.base),
  ...wordCaps(19, ['The reader *lets go*', 'That was', 'the *fast part*'], SHOTS.base),
];

const CUES: Cue[] = [
  [s11, 'soft-air-match-cut-01', 0.5],
  [s11 + 4, 'power-core-spool-up-02', 0.35],
  [s11 + 10, 'radial-menu-detent-short-tick-01', 0.45],
  [s12 + 6, 'hologram-scan-ping-02', 0.4],
  [LAND, 'hologram-scan-ping-01', 0.55],
  [s14, 'soft-air-match-cut-02', 0.45],
  ...[0, 1, 2, 3].map((i) => [s14 + 16 + i * 9, `radial-menu-detent-short-tick-0${(i % 3) + 1}`, 0.4] as Cue),
  [s15 + 6, 'capacitor-charge-up-03', 0.35],
  [LOCK0 + 24, 'paper-title-card-seat-02', 0.6],
  [s16, 'soft-air-match-cut-03', 0.5],
  [s16 + 2, 'power-core-spool-up-03', 0.3],
  [TURN, 'small-door-latch-close-01', 0.6],
  [WIRE16 + 12, 'hologram-scan-ping-03', 0.45],
  [s17, 'soft-air-match-cut-01', 0.45],
  [ARRIVE[1], 'paper-title-card-seat-01', 0.55],
  [ARRIVE[2], 'paper-title-card-seat-03', 0.55],
  [s18, 'soft-air-match-cut-02', 0.45],
  [REJECT, 'small-door-latch-close-03', 0.6],
  [STAMP + 4, 'paper-title-card-seat-03', 0.8],
  [s19, 'soft-air-match-cut-03', 0.45],
  [DOCK, 'radial-menu-detent-short-tick-02', 0.5],
  [STOP, 'timer-complete-chime-01', 0.5],
  [DROP, 'soft-air-match-cut-01', 0.4],
];

export const Block3: React.FC = () => {
  const g = useCurrentFrame();
  const Shot = g < s12 ? Shot11 : g < s13 ? Shot12 : g < s14 ? Shot13 : g < s15 ? Shot14 : g < s16 ? Shot15 : g < s17 ? Shot16 : g < s18 ? Shot17 : g < s19 ? Shot18 : Shot19;
  return (
    <AbsoluteFill>
      <Background />
      <Shot g={g} />
      <AbsoluteFill><svg width={1080} height={1920}><RaceClock g={g} /></svg></AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK3_FRAMES = end;
