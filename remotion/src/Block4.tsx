// Block 4 of the pilot: shots 20-31 (the network, the bank's checks, the way back, the beep). 30 fps, 495 frames (16.5s), shot 20 = 38.4s.
// RouteMap: iso slabs down a tall world (Reader, Processor, Card network hub, a fan of banks), joined by Wires.
// One continuous map state (packet position, lit nodes, lit wires) is a function of the block frame; shots are cameras over it.
// Shots 24-28 are the bank's Ledger (three check rows) revealed by the scan band; 30-31 go back to the figure.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import * as k from './iso/iso-kit';
import {at as isoAt, CARD_Z, CUT, FIELD, P, ScanFigure} from './TapFigure';
import {ANTON} from './fonts';
import {Cells, CELL, cellX, CELLS_W, Label} from './Block3';
import {
  Background, bezPts, C, Callout, Cam, camP, camT, Cap, Captions, Cue, FigFrame, FONT, lerp, Packet, pathLen, pointAt, Pt, Sfx, shakeAt, Stamp, Wire, shotsFrom, wordCaps} from './Parts';

export const SHOTS = shotsFrom(20, 31); // cut points from the voiceover (src/vo.ts)
const {s20, s21, s22, s23, s24, s25, s26, s27, s28, s29, s30, s31, end} = SHOTS;

const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number; mass?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const kick = (g: number, at: number, tau = 12) => (g >= at ? Math.exp(-(g - at) / tau) : 0);

// ---------- route map geometry (world units = screen px at s = 1)
const ISO = Math.tan(Math.PI / 6); // top-face half-height / half-width
type Node = {x: number; y: number; a: number; H: number};
const RD: Node = {x: 540, y: 200, a: 150, H: 56};
const PR: Node = {x: 540, y: 900, a: 170, H: 56};
const NW: Node = {x: 540, y: 1600, a: 150, H: 56};
const BANKS: Node[] = [{x: 180, y: 2240}, {x: 420, y: 2300}, {x: 660, y: 2300}, {x: 900, y: 2240}].map((b) => ({...b, a: 90, H: 44}));
const YOUR = 2;
const base = (n: Node): Pt => [n.x, n.y + n.a * ISO + n.H];
const topC = (n: Node): Pt => [n.x, n.y];
const drop = (a: Pt, b: Pt): Pt[] => bezPts(a, [a[0], a[1] + (b[1] - a[1]) * 0.35], [b[0], b[1] - (b[1] - a[1]) * 0.45], b, 40);
const W1 = drop(base(RD), topC(PR));
const W2 = drop(base(PR), topC(NW));
const FAN = BANKS.map((b) => drop(base(NW), topC(b)));

// the way back: bank -> hub -> processor -> reader, passing over each node; per-segment fractions for the lit trail
const BACK_SEGS = [[...FAN[YOUR]].reverse(), [...W2].reverse(), [...W1].reverse()];
const BACK: Pt[] = BACK_SEGS.flat();
const BACK_L = pathLen(BACK);
const segSpan = (() => {
  let acc = 0;
  const out: [number, number][] = [];
  BACK_SEGS.forEach((s, i) => {
    if (i) acc += Math.hypot(s[0][0] - BACK_SEGS[i - 1][BACK_SEGS[i - 1].length - 1][0], s[0][1] - BACK_SEGS[i - 1][BACK_SEGS[i - 1].length - 1][1]);
    const L = pathLen(s);
    out.push([acc / BACK_L, (acc + L) / BACK_L]);
    acc += L;
  });
  return out;
})();
const segT = (t: number, i: number) => Math.max(0, Math.min(1, (t - segSpan[i][0]) / (segSpan[i][1] - segSpan[i][0])));

// ---------- timeline of the map
const DOCK_P = s20 + 26, LEAVE_P = s20 + 58, ARR_N = s21 + 23, LIGHT_F = s23 + 6, LEAVE_N = s23 + 20, ARR_B = s23 + 46;
const BACK0 = s29 + 6, BACK1 = s29 + 50;
const backT = (g: number) => lerp(g, BACK0, BACK1, 0, 1, inOut);

type PkState = {p: Pt; s: number; kind: 'fwd' | 'ok'} | null;
const packetAt = (g: number): PkState => {
  if (g >= s29) {
    const t = backT(g);
    return {p: pointAt(BACK, t).p, s: 1 - 0.25 * (g >= BACK1 ? lerp(g, BACK1, BACK1 + 6, 0, 1) : 0), kind: 'ok'};
  }
  const dockS = (at: number) => 1 - 0.16 * sp(g - at, {damping: 10, stiffness: 260});
  if (g < DOCK_P) return {p: pointAt(W1, lerp(g, s20, DOCK_P, 0.12, 1, Easing.out(Easing.cubic))).p, s: 1, kind: 'fwd'};
  if (g < LEAVE_P) return {p: topC(PR), s: dockS(DOCK_P), kind: 'fwd'};
  if (g < ARR_N) return {p: pointAt(W2, lerp(g, LEAVE_P, ARR_N, 0, 1, inOut)).p, s: 1, kind: 'fwd'};
  if (g < LEAVE_N) return {p: topC(NW), s: dockS(ARR_N), kind: 'fwd'};
  if (g < ARR_B) return {p: pointAt(FAN[YOUR], lerp(g, LEAVE_N, ARR_B, 0, 1, inOut)).p, s: 1 - 0.3 * lerp(g, LEAVE_N, ARR_B, 0, 1), kind: 'fwd'};
  return {p: topC(BANKS[YOUR]), s: 0.7 * dockS(ARR_B), kind: 'fwd'};
};

const mapState = (g: number) => {
  const back = g >= s29;
  const t = backT(g);
  const passed = (i: number) => (back && t >= segSpan[i][1] - 0.001 ? 1 : 0);
  const lit = {
    rd: back ? (t >= 0.999 ? 1 : 0) : 0,
    pr: back ? passed(1) : g >= DOCK_P ? 0.6 + 0.4 * kick(g, DOCK_P, 18) : 0,
    nw: back ? passed(0) : g >= ARR_N ? 0.6 + 0.4 * kick(g, ARR_N, 18) : 0,
    bank: (i: number) => (i !== YOUR ? 0 : back ? 1 : g >= ARR_B ? 0.6 + 0.4 * kick(g, ARR_B, 18) : g >= LIGHT_F + 10 ? 0.35 : 0),
  };
  const trail = back
    ? {w1: segT(t, 2), w2: segT(t, 1), fan: segT(t, 0), rev: true}
    : {w1: 1, w2: g < LEAVE_P ? 0 : lerp(g, LEAVE_P, ARR_N, 0, 1, inOut), fan: lerp(g, LIGHT_F, LIGHT_F + 14, 0, 1, inOut), rev: false};
  const fanP = lerp(g, s21 + 2, s21 + 20, 0, 1, inOut);
  const fanO = (i: number) => (i === YOUR ? 1 : lerp(g, LIGHT_F, LIGHT_F + 12, 1, 0.3));
  const flicker = (i: number) => (g >= s21 && g < LIGHT_F ? 0.55 + 0.45 * Math.abs(Math.sin(g * 0.7 + i * 2.1)) : 1);
  return {lit, trail, fanP, fanO, flicker, pk: packetAt(g)};
};

// ---------- iso slab with a glyph lying on its top face
type Glyph = 'reader' | 'processor' | 'network' | 'bank';
const GlyphArt: React.FC<{kind: Glyph; col: string}> = ({kind, col}) => {
  const st = {fill: 'none', stroke: col, strokeWidth: 3.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  if (kind === 'reader') return (
    <g {...st}>
      <rect x={-34} y={-46} width={68} height={92} rx={10} />
      <rect x={-24} y={-36} width={48} height={24} rx={4} />
      <rect x={-22} y={-2} width={44} height={38} rx={7} />
      <rect x={-13} y={7} width={26} height={20} rx={4} />
    </g>
  );
  if (kind === 'processor') return (
    <g {...st}>
      <rect x={-28} y={-28} width={56} height={56} rx={7} />
      <rect x={-15} y={-15} width={30} height={30} rx={3} fill={col} fillOpacity={0.25} />
      {[-18, -6, 6, 18].map((o) => (
        <path key={o} d={`M ${o} -28 V -42 M ${o} 28 V 42 M -28 ${o} H -42 M 28 ${o} H 42`} />
      ))}
    </g>
  );
  if (kind === 'network') return (
    <g {...st}>
      {Array.from({length: 6}, (_, i) => {
        const a = (i * Math.PI) / 3 + 0.3, x = Math.cos(a) * 36, y = Math.sin(a) * 36;
        return <g key={i}><line x1={0} y1={0} x2={x} y2={y} /><circle cx={x} cy={y} r={7} fill={col} fillOpacity={0.3} /></g>;
      })}
      <circle r={13} fill={col} />
    </g>
  );
  return (
    <g {...st}>
      <circle r={40} />
      <circle r={28} />
      {[0, 60, 120].map((a) => <line key={a} x1={-20} y1={0} x2={20} y2={0} transform={`rotate(${a})`} />)}
      <circle r={5} fill={col} />
      {Array.from({length: 8}, (_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 4) * 46} cy={Math.sin((i * Math.PI) / 4) * 46} r={2.5} fill={col} />)}
    </g>
  );
};
const Slab: React.FC<{n: Node; lit: number; glyph: Glyph; o?: number}> = ({n, lit, glyph, o = 1}) => {
  const {x, y, a, H} = n, b = a * ISO;
  const top = `M ${x} ${y - b} L ${x + a} ${y} L ${x} ${y + b} L ${x - a} ${y} Z`;
  const left = `M ${x - a} ${y} L ${x} ${y + b} L ${x} ${y + b + H} L ${x - a} ${y + H} Z`;
  const right = `M ${x} ${y + b} L ${x + a} ${y} L ${x + a} ${y + H} L ${x} ${y + b + H} Z`;
  const outline = `M ${x - a} ${y} L ${x} ${y - b} L ${x + a} ${y} L ${x + a} ${y + H} L ${x} ${y + b + H} L ${x - a} ${y + H} Z`;
  const sc = ((a / 0.866) / 100) * 0.84;
  const edge = {fill: 'none', stroke: C.cream, strokeWidth: 3, strokeLinejoin: 'round' as const};
  return (
    <g opacity={o}>
      <ellipse cx={x} cy={y + b + H + 6} rx={a * 1.05} ry={b * 0.9} fill="#000" opacity={0.4} style={{filter: 'blur(14px)'}} />
      {lit > 0.01 ? <ellipse cx={x} cy={y + H / 2} rx={a * 1.4} ry={a * 0.95} fill={C.gold} opacity={0.2 * lit} style={{filter: 'blur(30px)'}} /> : null}
      <path d={left} fill="#082f34" />
      <path d={right} fill="#0a383e" />
      <path d={top} fill="#0f4a52" />
      {lit > 0.01 ? <path d={top} fill={C.gold} opacity={0.14 * lit} /> : null}
      <path d={outline} {...edge} />
      <path d={`M ${x - a} ${y} L ${x} ${y + b} L ${x + a} ${y} M ${x} ${y + b} V ${y + b + H}`} {...edge} strokeWidth={2.4} opacity={0.75} />
      {lit > 0.01 ? <path d={outline} fill="none" stroke={C.gold} strokeWidth={4.5} strokeLinejoin="round" opacity={lit} /> : null}
      <g transform={`matrix(${0.866 * sc} ${0.5 * sc} ${-0.866 * sc} ${0.5 * sc} ${x} ${y})`}>
        <GlyphArt kind={glyph} col={lit > 0.5 ? C.gold : C.cream} />
      </g>
    </g>
  );
};

// ---------- packets on the map
const PkBody: React.FC<{kind: 'fwd' | 'ok'; fade?: number}> = ({kind, fade = kind === 'ok' ? 1 : 0}) => (
  <>
    <g opacity={1 - 0.8 * fade}>
      <Label x={-200} y={-14} text="•••• 4821" size={36} />
      <Label x={-200} y={40} text="CODE 9F26…" size={36} />
    </g>
    {kind === 'ok' ? <g transform="translate(0 2)"><Stamp text="APPROVED" p={1} size={50} rot={-8} /></g> : null}
  </>
);
const MapPacket: React.FC<{pk: PkState; o?: number}> = ({pk, o = 1}) =>
  pk ? <Packet x={pk.p[0]} y={pk.p[1] - 120 * pk.s} w={460} h={140} s={pk.s} o={o}><PkBody kind={pk.kind} /></Packet> : null;

// ---------- the map frame: camera over wires, slabs, packet; blur for whips
const NODE_LABELS: [Node, string][] = [[RD, 'READER'], [PR, 'PROCESSOR'], [NW, 'CARD NETWORK']];
const MapView: React.FC<{g: number; cam: Cam; blur?: [number, number]; shake?: [number, number]; hidePacket?: boolean; labels?: number; over?: React.ReactNode}> = ({
  g, cam, blur = [0, 0], shake = [0, 0], hidePacket, labels = 0, over,
}) => {
  const m = mapState(g);
  const flow = g * 3;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs><filter id="mwhip" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${blur[0]} ${blur[1]}`} /></filter></defs>
        <g transform={`translate(${shake[0]} ${shake[1]})`} filter={blur[0] + blur[1] > 0.3 ? 'url(#mwhip)' : undefined}>
          <g transform={camT(cam)}>
            {BANKS.map((b, i) => <Slab key={i} n={b} lit={m.lit.bank(i)} glyph="bank" o={i === YOUR ? 1 : 0.4 + 0.6 * m.fanO(i)} />)}
            <Slab n={NW} lit={m.lit.nw} glyph="network" />
            <Slab n={PR} lit={m.lit.pr} glyph="processor" />
            <Slab n={RD} lit={m.lit.rd} glyph="reader" />
            {/* wires lie over the slabs and plug into the centre of each top face */}
            {FAN.map((pts, i) => (
              <g key={i} opacity={m.fanO(i) * m.flicker(i)}>
                <Wire pts={pts} p={m.fanP} flow={i === YOUR && m.trail.fan > 0 ? null : flow} w={6} />
              </g>
            ))}
            <Wire pts={W1} flow={m.trail.rev ? flow : null} w={7} />
            <Wire pts={W2} flow={flow} w={7} />
            {m.trail.rev ? (
              <>
                <Wire pts={BACK_SEGS[0]} p={m.trail.fan} lit={1} w={7} />
                <Wire pts={BACK_SEGS[1]} p={m.trail.w2} lit={1} w={7} />
                <Wire pts={BACK_SEGS[2]} p={m.trail.w1} lit={1} w={7} />
              </>
            ) : (
              <>
                <Wire pts={W1} p={m.trail.w1} lit={1} w={7} />
                <Wire pts={W2} p={m.trail.w2} lit={1} w={7} />
                <Wire pts={FAN[YOUR]} p={m.trail.fan} lit={1} w={7} />
              </>
            )}
            {[RD, PR, NW, ...BANKS].map((n, i) => <circle key={i} cx={n.x} cy={n.y} r={9} fill={C.gold} />)}
            {BANKS.map((b, i) => (
              <Label key={i} x={b.x} y={b.y + b.a * ISO + b.H + 52} anchor="middle" size={30}
                text={i === YOUR ? 'YOUR BANK' : 'BANK'} col={i === YOUR ? (m.lit.bank(i) > 0.3 ? C.gold : C.cream) : CUT.mid} />
            ))}
            {labels > 0.01 ? NODE_LABELS.map(([n, t]) => (
              <g key={t} opacity={labels}><Label x={n.x + n.a + 34} y={n.y + 16} text={t} size={44} col={C.cream} /></g>
            )) : null}
            {hidePacket ? null : <MapPacket pk={m.pk} />}
          </g>
          {over}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- shot 20: still falling from block 3; whip down, track the packet into the processor
const Shot20: React.FC<{g: number}> = ({g}) => {
  const l = g - s20;
  const py = packetAt(g)!.p[1];
  const whip = lerp(l, 0, 9, 1, 0, Easing.out(Easing.cubic));
  const fyT = g < DOCK_P ? py + 60 : Math.max(960 + (g - DOCK_P) * 0.5, py + 60);
  const cam: Cam = {s: 1.0 + l * 0.0015, fx: 540, fy: fyT - whip * 650, cy: 860};
  const at = camP(cam, [PR.x + PR.a, PR.y]);
  return <MapView g={g} cam={cam} blur={[0, whip * 40]} over={
    <Callout p={lerp(g, DOCK_P + 4, DOCK_P + 22, 0, 1)} n={4} at={at} to={[at[0] + 20, at[1] - 230]} text="Processor" typed />
  } />;
};

// ---------- shot 21: the hub; fan lines draw on and flicker; packet arrives; slow orbit
const Shot21: React.FC<{g: number}> = ({g}) => {
  const l = g - s21;
  const cam: Cam = {s: 0.86 + l * 0.0022, fx: 540, fy: 1730, cy: 760, r: -3 + l * 0.1};
  const at = camP(cam, [NW.x + NW.a, NW.y]);
  return <MapView g={g} cam={cam} shake={shakeAt(g, ARR_N, 4, 6)} over={
    <Callout p={lerp(g, ARR_N - 4, ARR_N + 14, 0, 1)} n={5} at={at} to={[Math.min(at[0] + 14, 700), at[1] - 250]} text="Card network" typed />
  } />;
};

// ---------- shot 22: close on the packet at the hub; a lens reads the first six digits (the bank ID)
const BIN = '917302';
const Shot22: React.FC<{g: number}> = ({g}) => {
  const l = g - s22;
  const cam: Cam = {s: 2.1 + l * 0.004, fx: 540, fy: 1600, cy: 1150};
  const pop = sp(l, {damping: 13, stiffness: 220});
  const lensX = lerp(l, 6, 30, cellX(0) - 60, cellX(5) + CELL / 2, inOut);
  const lensO = Math.min(lerp(l, 2, 8, 0, 1), lerp(l, 34, 40, 1, 0));
  const shown = (i: number) => i < 6 && lensX >= cellX(i) + CELL / 2 - 24;
  const ch = (i: number) => (i < 12 ? (shown(i) ? BIN[i] : '•') : '4821'[i - 12]);
  const brk = lerp(l, 30, 38, 0, 1);
  const tag = sp(l - 34, {damping: 10, stiffness: 240});
  const x0 = cellX(0), x1 = cellX(5) + CELL;
  const cy = -14;
  return (
    <>
      <MapView g={g} cam={cam} hidePacket />
      <AbsoluteFill style={{background: CUT.scan, opacity: 0.45}} />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <g transform={`translate(540 760) scale(${(0.9 + 0.1 * pop) * (1 + l * 0.0018)})`}>
            <Packet x={0} y={0} w={920} h={260}>
              <Label x={-CELLS_W / 2} y={-80} text="CARD NUMBER" />
              <Cells y={-46} ch={ch} amber={(i) => shown(i)} />
              {brk > 0 ? (
                <path d={`M ${x0} 34 V 46 H ${x0 + (x1 - x0) * brk}${brk >= 1 ? ' V 34' : ''}`} fill="none" stroke={C.goldD} strokeWidth={4} strokeLinecap="round" />
              ) : null}
              {tag > 0.01 ? (
                <g transform={`translate(${(x0 + x1) / 2} 88) scale(${tag})`}>
                  <rect x={-112} y={-30} width={224} height={52} rx={26} fill={C.gold} />
                  <text y={8} textAnchor="middle" fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={28} letterSpacing={4}>BANK ID</text>
                </g>
              ) : null}
            </Packet>
            {lensO > 0.01 ? (
              <g transform={`translate(${lensX} ${cy})`} opacity={lensO}>
                <line x1={50} y1={50} x2={110} y2={110} stroke={C.cream} strokeWidth={18} strokeLinecap="round" />
                <circle r={66} fill={C.goldL} opacity={0.16} />
                <circle r={66} fill="none" stroke={CUT.scan} strokeWidth={14} />
                <circle r={66} fill="none" stroke={C.cream} strokeWidth={7} />
              </g>
            ) : null}
          </g>
        </svg>
      </AbsoluteFill>
    </>
  );
};

// ---------- shot 23: one fan line lights to YOUR BANK, the others dim; the packet rides it down
const Shot23: React.FC<{g: number}> = ({g}) => {
  const l = g - s23;
  const punch = sp(g - LIGHT_F, {damping: 12, stiffness: 240});
  const cam: Cam = {s: 0.95 + 0.16 * punch + l * 0.0012, fx: 560, fy: 1930 + l * 0.8, cy: 820};
  return <MapView g={g} cam={cam} shake={shakeAt(g, ARR_B, 4, 6)} />;
};

// ---------- the Ledger: the bank's three checks, inside a panel the scan band opens
const PANEL = {x0: 90, x1: 990, y0: 300, y1: 1340};
const ROW_Y = [500, 820, 1140];
const ROW_LABEL = ['CHIP CODE', 'BALANCE', 'SPENDING'];
const TICK_AT = [s25 + 15, s26 + 18, s27 + 26];
const Tick: React.FC<{x: number; y: number; at: number; g: number}> = ({x, y, at, g}) => {
  const p = sp(g - at, {damping: 9, stiffness: 260});
  const draw = lerp(g, at + 1, at + 7, 0, 1);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={46} fill="none" stroke={CUT.lo} strokeWidth={4} />
      {g >= at ? (
        <g transform={`scale(${p})`}>
          <circle r={46} fill={C.gold} style={{filter: `drop-shadow(0 0 14px ${C.gold})`}} />
          <path d="M -20 2 L -6 16 L 22 -14" fill="none" stroke={CUT.scan} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={70} strokeDashoffset={70 * (1 - draw)} />
        </g>
      ) : null}
    </g>
  );
};
const KeyGlyph: React.FC<{col: string}> = ({col}) => (
  <g fill="none" stroke={col} strokeWidth={5} strokeLinecap="round">
    <circle cx={-14} r={10} />
    <path d="M -4 0 H 22 M 14 0 V 8 M 20 0 V 6" />
  </g>
);
const CodeTile: React.FC<{x: number; y: number; label: string; key_?: boolean; ok: number; o: number}> = ({x, y, label, key_, ok, o}) => (
  <Packet x={x} y={y} w={236} h={112} o={o}>
    {ok > 0.01 ? <rect x={-118} y={-56} width={236} height={112} rx={22} fill="none" stroke={C.gold} strokeWidth={6} opacity={ok} /> : null}
    <Label x={key_ ? -64 : -96} y={-20} text={label} size={18} col={CUT.lo} />
    {key_ ? <g transform="translate(-86 -26) scale(0.8)"><KeyGlyph col={C.goldD} /></g> : null}
    <text y={34} textAnchor="middle" fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={2}>9F26 3A7C</text>
  </Packet>
);
const SPARK = [0.45, 0.62, 0.38, 0.55, 0.7, 0.42, 0.58, 0.5, 0.66];
const Ledger: React.FC<{g: number; band: number}> = ({g, band}) => {
  const mid = (PANEL.y0 + PANEL.y1) / 2;
  const h = band * (PANEL.y1 - PANEL.y0) / 2;
  const [b0, b1] = [mid - h, mid + h];
  // row 1: card's code and the bank's own copy (made with the key) slide together and match
  const r1 = ROW_Y[0];
  const in1 = sp(g - s25, {damping: 13, stiffness: 240});
  const slide = lerp(g, s25 + 2, s25 + 12, 0, 1, inOut);
  const eq = sp(g - (s25 + 11), {damping: 9, stiffness: 280});
  // row 2: balance bar clears the amount
  const r2 = ROW_Y[1];
  const fill = lerp(g, s26 + 2, s26 + 16, 0, 0.78, Easing.out(Easing.cubic));
  const MARK = 0.2, BX = 240, BW = 560;
  const cleared = fill > MARK;
  // row 3: spending sparkline; the new point drops inside the normal band
  const r3 = ROW_Y[2];
  const sparkP = lerp(g, s27, s27 + 10, 0, 1);
  const dropT = lerp(g, s27 + 12, s27 + 22, 0, 1, Easing.out(Easing.back(2)));
  const sy = (v: number) => r3 + 50 - v * 70;
  const sx = (i: number) => 250 + i * 62;
  const newY = sy(0.52) - (1 - dropT) * 200;
  return (
    <g>
      <rect x={PANEL.x0} y={PANEL.y0} width={PANEL.x1 - PANEL.x0} height={PANEL.y1 - PANEL.y0} rx={44} fill="#0b3d43" stroke={C.cream} strokeWidth={5} />
      {/* shell: the vault door */}
      <g transform={`translate(540 ${mid})`} stroke={C.cream} fill="none" strokeWidth={6} opacity={0.9}>
        <circle r={300} fill="#0a383e" />
        <circle r={240} strokeWidth={4} opacity={0.6} />
        {Array.from({length: 12}, (_, i) => <circle key={i} cx={Math.cos((i * Math.PI) / 6) * 272} cy={Math.sin((i * Math.PI) / 6) * 272} r={9} fill={C.cream} />)}
        {[0, 60, 120].map((a) => <line key={a} x1={-150} x2={150} transform={`rotate(${a + 15})`} strokeWidth={14} strokeLinecap="round" />)}
        <circle r={40} fill={C.cream} />
      </g>
      {/* x-ray: the ledger rows inside the band */}
      <clipPath id="lband"><rect x={0} y={b0} width={1080} height={Math.max(0, b1 - b0)} /></clipPath>
      <g clipPath="url(#lband)">
        <rect x={PANEL.x0} y={b0} width={PANEL.x1 - PANEL.x0} height={b1 - b0} fill={CUT.scan} />
        <rect x={PANEL.x0} y={PANEL.y0} width={PANEL.x1 - PANEL.x0} height={PANEL.y1 - PANEL.y0} rx={44} fill="none" stroke={C.cream} strokeWidth={5} />
        {ROW_Y.map((y, i) => (
          <g key={i}>
            <rect x={130} y={y - 125} width={820} height={250} rx={26} fill="none" stroke={CUT.lo} strokeWidth={3} />
            <circle cx={180} cy={y} r={30} fill="none" stroke={g >= TICK_AT[i] ? C.gold : CUT.mid} strokeWidth={4} />
            <text x={180} y={y + 14} textAnchor="middle" fill={g >= TICK_AT[i] ? C.gold : CUT.mid} fontFamily={ANTON} fontSize={38}>{i + 1}</text>
            <Label x={BX} y={y - 84} text={ROW_LABEL[i]} size={28} col={CUT.mid} />
            <Tick x={880} y={y} at={TICK_AT[i]} g={g} />
          </g>
        ))}
        {/* row 1 */}
        {in1 > 0.01 ? (
          <g>
            <CodeTile x={330 + 40 * slide} y={r1 + 16} label="FROM CHIP" ok={eq} o={Math.min(1, in1 * 1.5)} />
            <CodeTile x={740 - 60 * slide} y={r1 + 16} label="BANK'S KEY" key_ ok={eq} o={Math.min(1, in1 * 1.5)} />
            {eq > 0.01 ? <text x={525} y={r1 + 44} textAnchor="middle" fill={C.gold} fontFamily={ANTON} fontSize={96 * eq}>=</text> : null}
          </g>
        ) : null}
        {/* row 2 */}
        <g>
          <rect x={BX} y={r2 + 10} width={BW} height={40} rx={20} fill="none" stroke={CUT.lo} strokeWidth={4} />
          {fill > 0.005 ? <rect x={BX} y={r2 + 10} width={BW * fill} height={40} rx={20} fill={C.gold} /> : null}
          <line x1={BX + BW * MARK} x2={BX + BW * MARK} y1={r2 - 20} y2={r2 + 80} stroke={cleared ? CUT.scan : C.cream} strokeWidth={6} />
          <line x1={BX + BW * MARK} x2={BX + BW * MARK} y1={r2 - 20} y2={r2 + 80} stroke={cleared ? C.gold : C.cream} strokeWidth={3} />
          <text x={BX + BW * MARK + 14} y={r2 - 12} fill={cleared ? C.gold : C.cream} fontFamily={FONT} fontWeight={700} fontSize={34}>£3.40</text>
          {fill > 0.5 ? <Label x={BX + BW * fill - 16} y={r2 + 40} anchor="end" text="BALANCE" size={22} col={CUT.scan} /> : null}
        </g>
        {/* row 3 */}
        <g>
          <rect x={BX} y={sy(0.72)} width={BW} height={sy(0.32) - sy(0.72)} fill={CUT.lo} opacity={0.3} />
          <path d={`M ${BX} ${sy(0.72)} H ${BX + BW} M ${BX} ${sy(0.32)} H ${BX + BW}`} stroke={CUT.mid} strokeWidth={2} strokeDasharray="10 8" />
          <path d={SPARK.map((v, i) => `${i ? 'L' : 'M'} ${sx(i)} ${sy(v)}`).join(' ')} fill="none" stroke={C.cream} strokeWidth={5}
            strokeDasharray={700} strokeDashoffset={700 * (1 - sparkP)} strokeLinejoin="round" />
          {SPARK.map((v, i) => (sparkP * SPARK.length > i ? <circle key={i} cx={sx(i)} cy={sy(v)} r={7} fill={C.cream} /> : null))}
          {g >= s27 + 12 ? (
            <g>
              <line x1={sx(8)} y1={sy(SPARK[8])} x2={sx(9)} y2={newY} stroke={C.gold} strokeWidth={5} opacity={dropT} />
              <circle cx={sx(9)} cy={newY} r={13} fill={C.gold} />
              {g >= s27 + 20 ? <circle cx={sx(9)} cy={sy(0.52)} r={13 + 40 * lerp(g, s27 + 20, s27 + 34, 0, 1)} fill="none" stroke={C.goldL}
                strokeWidth={5} opacity={1 - lerp(g, s27 + 20, s27 + 34, 0, 1)} /> : null}
            </g>
          ) : null}
        </g>
      </g>
      {band > 0.01 && band < 0.999 ? [b0, b1].map((y, i) => <line key={i} x1={PANEL.x0 - 40} x2={PANEL.x1 + 40} y1={y} y2={y} stroke={C.gold} strokeWidth={5} />) : null}
      {band >= 0.999 ? <rect x={PANEL.x0} y={PANEL.y0} width={PANEL.x1 - PANEL.x0} height={PANEL.y1 - PANEL.y0} rx={44} fill="none" stroke={C.gold} strokeWidth={5} /> : null}
    </g>
  );
};
const LedgerFrame: React.FC<{g: number; cam: Cam; band?: number; blurX?: number; shake?: [number, number]; dim?: number; over?: React.ReactNode}> = ({
  g, cam, band = 1, blurX = 0, shake = [0, 0], dim = 0, over,
}) => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <defs><filter id="lwhip" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${blurX} 0`} /></filter></defs>
      <g transform={`translate(${shake[0]} ${shake[1]})`} filter={blurX > 0.3 ? 'url(#lwhip)' : undefined}>
        <g transform={camT(cam)}><Ledger g={g} band={band} /></g>
        {dim > 0.01 ? <rect width={1080} height={1920} fill={CUT.scan} opacity={dim} /> : null}
        {over}
      </g>
    </svg>
  </AbsoluteFill>
);

// ---------- shot 24: whip into the bank; the band opens the vault on three empty check rows
const Shot24: React.FC<{g: number}> = ({g}) => {
  const l = g - s24;
  const whip = lerp(l, 0, 8, 1, 0, Easing.out(Easing.cubic));
  const cam: Cam = {s: 0.94 + l * 0.0018, fx: 540, fy: 820, cx: 540 + 900 * whip, cy: 820};
  const band = lerp(l, 6, 22, 0, 1, inOut);
  return <LedgerFrame g={g} cam={cam} band={band} blurX={whip * 46} over={
    <Callout p={lerp(l, 12, 28, 0, 1)} n={6} at={camP(cam, [PANEL.x0 + 40, PANEL.y0 + 6])} to={[230, 190]} text="Your bank" typed />
  } />;
};
const Shot25: React.FC<{g: number}> = ({g}) => {
  const l = g - s25;
  const punch = sp(l, {damping: 12, stiffness: 260});
  const cam: Cam = {s: 1.04 + 0.14 * punch + l * 0.002, fx: 540, fy: ROW_Y[0] + 10, cy: 660};
  return <LedgerFrame g={g} cam={cam} />;
};
const Shot26: React.FC<{g: number}> = ({g}) => {
  const l = g - s26;
  const t = lerp(l, 0, 12, 0, 1, inOut);
  const cam: Cam = {s: 1.18 + l * 0.001, fx: 540, fy: ROW_Y[0] + 10 + (ROW_Y[1] - ROW_Y[0] - 10) * t, cy: 660 + 100 * t, r: -2.2 * (1 - t) + 0.4 * t};
  return <LedgerFrame g={g} cam={cam} />;
};
const Shot27: React.FC<{g: number}> = ({g}) => {
  const l = g - s27;
  const t = lerp(l, 0, 10, 0, 1, inOut);
  const cam: Cam = {s: 1.18 + l * 0.0012, fx: 540 + l * 0.5, fy: ROW_Y[1] + (ROW_Y[2] - ROW_Y[1]) * t, cy: 760 + 60 * t, r: 0.4 - l * 0.02};
  return <LedgerFrame g={g} cam={cam} />;
};

// ---------- shot 28: the packet drops over the ledger; APPROVED slams onto it
const STAMP28 = s28 + 9;
const Shot28: React.FC<{g: number}> = ({g}) => {
  const l = g - s28;
  const pull = lerp(l, 0, 8, 0, 1, Easing.out(Easing.cubic));
  const bump = kick(g, STAMP28 + 4, 6);
  const cam: Cam = {s: 1.2 - 0.3 * pull + 0.05 * bump, fx: 540, fy: 820 + 200 * (1 - pull), cy: 820};
  const drop = sp(l, {damping: 13, stiffness: 220});
  const stamp = lerp(g, STAMP28, STAMP28 + 5, 0, 1, Easing.in(Easing.quad));
  const ps = 1.6 * (1 + 0.04 * bump);
  return <LedgerFrame g={g} cam={cam} dim={0.5 * pull} shake={shakeAt(g, STAMP28 + 4, 6, 14)} over={
    <g transform={`translate(540 ${-200 + 980 * drop}) scale(${ps})`}>
      <Packet x={0} y={0} w={460} h={140}><PkBody kind="fwd" fade={stamp} /></Packet>
      <g transform="translate(0 2)"><Stamp text="APPROVED" p={stamp} size={50} /></g>
    </g>
  } />;
};

// ---------- shot 29: the whole route; the approved packet races back up, lighting the wire behind it
const Shot29: React.FC<{g: number}> = ({g}) => {
  const l = g - s29;
  const t = lerp(l, 0, 54, 0, 1, inOut);
  const cam: Cam = {s: 0.6 + 0.1 * t, fx: 540, fy: 1330 - 430 * t, cy: 780};
  const fl = kick(g, BACK1, 8);
  const rdAt = camP(cam, topC(RD));
  return <MapView g={g} cam={cam} labels={lerp(l, 2, 12, 0, 1)} over={
    fl > 0.01 ? <circle cx={rdAt[0]} cy={rdAt[1]} r={80 + 260 * (1 - fl)} fill="none" stroke={C.goldL} strokeWidth={14 * fl} opacity={fl} /> : null
  } />;
};

// ---------- shots 30-31: back to the figure. Beep (tick + one ring), then the card leaves and everything goes dark
const TOP_Z = CARD_Z - 66;
const BEEP = s30 + 4;
const figState = (g: number) => {
  const l31 = (g - s31) * 36 / (end - s31); // beats designed for 36 frames, stretched to the voiced length
  return {
    lift: g < s31 ? 0 : lerp(l31, 3, 30, 0, 560, Easing.in(Easing.cubic)),
    field: g < s31 ? 0.55 : lerp(l31, 2, 16, 0.55, 0),
    phase: (g - s30) / 40,
    coilGlow: g < s31 ? 1 : lerp(l31, 10, 26, 1, 0),
    chip: g < s31 ? 0.45 : lerp(l31, 4, 14, 0.45, 0),
    cardCoil: 1,
  };
};
const BeepRing: React.FC<{g: number}> = ({g}) => {
  const t = lerp(g, BEEP, BEEP + 18, 0, 1, Easing.out(Easing.quad));
  if (g < BEEP || t >= 1) return null;
  return <path d={k.ring(FIELD[0], FIELD[1], 30 + t * 110, TOP_Z + 2, P, 72)} fill="none" stroke={C.gold} strokeWidth={4 * (1 - t) + 1} opacity={1 - t} />;
};
const Shot30: React.FC<{g: number}> = ({g}) => {
  const l = g - s30;
  const punch = sp(l, {damping: 11, stiffness: 260});
  const cam: Cam = {s: 1.9 + 0.35 * punch + l * 0.003, fx: 400, fy: 360, cy: 900};
  const badgeAt = camP(cam, isoAt([FIELD[0], FIELD[1] + 40, TOP_Z + 2]));
  const pop = sp(g - BEEP, {damping: 9, stiffness: 260});
  return (
    <FigFrame cam={cam} shake={shakeAt(g, BEEP, 4, 8)} over={
      g >= BEEP ? (
        <g transform={`translate(${badgeAt[0] + 40} ${badgeAt[1] + 80}) scale(${pop})`}>
          <circle r={74} fill={C.gold} style={{filter: `drop-shadow(0 0 22px ${C.gold})`}} />
          <path d="M -32 2 L -10 26 L 36 -24" fill="none" stroke={CUT.scan} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={110} strokeDashoffset={110 * (1 - lerp(g, BEEP + 1, BEEP + 8, 0, 1))} />
        </g>
      ) : null
    }>
      <ScanFigure {...figState(g)} />
      <BeepRing g={g} />
    </FigFrame>
  );
};
const Shot31: React.FC<{g: number}> = ({g}) => {
  const l = g - s31;
  const cam: Cam = {s: 1.8 - l * 0.003, fx: 380 + l * 1.3, fy: 330, cy: 900};
  return (
    <FigFrame cam={cam}>
      <ScanFigure {...figState(g)} />
    </FigFrame>
  );
};

// spoken lines from shot_list.md, chunked; *word* = amber key word
const CAPS: Cap[] = [
  ...wordCaps(20, ['The message flies', "to the shop's", '*payment processor*'], SHOTS.base),
  ...wordCaps(21, ['then to the', '*card network*'], SHOTS.base),
  ...wordCaps(22, ['The network', '*reads the number*'], SHOTS.base),
  ...wordCaps(23, ['and knows exactly', '*which bank*', 'to call'], SHOTS.base),
  ...wordCaps(24, ['*Your bank*', 'checks everything'], SHOTS.base),
  ...wordCaps(25, ['*Real chip?*'], SHOTS.base),
  ...wordCaps(26, ['*Enough money?*'], SHOTS.base),
  ...wordCaps(27, ['Anything *strange*', 'about this spend?'], SHOTS.base),
  ...wordCaps(28, ['*Approved*'], SHOTS.base),
  ...wordCaps(29, ['The answer *races*', 'all the way back'], SHOTS.base),
  ...wordCaps(30, ['The reader *beeps*'], SHOTS.base),
  ...wordCaps(31, ["You're already", '*walking away*'], SHOTS.base),
];

const CUES: Cue[] = [
  [s20, 'soft-air-match-cut-02', 0.5],
  [DOCK_P, 'radial-menu-detent-short-tick-01', 0.5],
  [DOCK_P + 2, 'power-core-spool-up-01', 0.3],
  [s21, 'soft-air-match-cut-03', 0.45],
  [s21 + 4, 'capacitor-charge-up-02', 0.3],
  [ARR_N, 'radial-menu-detent-short-tick-02', 0.5],
  [s22, 'soft-air-match-cut-01', 0.4],
  [s22 + 8, 'hologram-scan-ping-02', 0.4],
  [s22 + 34, 'paper-title-card-seat-02', 0.55],
  [LIGHT_F, 'hologram-scan-ping-03', 0.5],
  [ARR_B, 'radial-menu-detent-short-tick-03', 0.5],
  [s24, 'soft-air-match-cut-02', 0.55],
  [s24 + 6, 'small-door-latch-close-02', 0.5],
  [TICK_AT[0], 'radial-menu-detent-short-tick-01', 0.6],
  [s26 + 2, 'capacitor-charge-up-01', 0.3],
  [TICK_AT[1], 'radial-menu-detent-short-tick-02', 0.6],
  [s27 + 20, 'hologram-scan-ping-01', 0.35],
  [TICK_AT[2], 'radial-menu-detent-short-tick-03', 0.6],
  [STAMP28 + 4, 'paper-title-card-seat-03', 0.85],
  [s29, 'soft-air-match-cut-03', 0.45],
  [BACK0, 'power-core-spool-up-02', 0.35],
  [BACK1, 'hologram-scan-ping-03', 0.45],
  [BEEP, 'timer-complete-chime-02', 0.65],
  [s31, 'soft-air-match-cut-01', 0.4],
];

export const Block4: React.FC = () => {
  const g = useCurrentFrame();
  const Shot = g < s21 ? Shot20 : g < s22 ? Shot21 : g < s23 ? Shot22 : g < s24 ? Shot23 : g < s25 ? Shot24 : g < s26 ? Shot25
    : g < s27 ? Shot26 : g < s28 ? Shot27 : g < s29 ? Shot28 : g < s30 ? Shot29 : g < s31 ? Shot30 : Shot31;
  return (
    <AbsoluteFill>
      <Background />
      <Shot g={g} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK4_FRAMES = end;
