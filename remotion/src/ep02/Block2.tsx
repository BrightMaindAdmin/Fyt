// Ep02 block 2: Act 2, lines 10-14 ("So open it up ... shredded and mixed together").
// One push-in journey: the black box returns and the scan band opens it on "open"; inside are Act 1's numbers;
// RULES / LABELS / READABLE tags are struck through on their words; wires knot the numbers into the tangle on "tangled";
// the camera pushes through into the tangle and finds one node, which lights for Korean text, a citation and web traffic,
// then all three at once; a shelf of books shreds into strips that swirl into the tangle.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {BlackBox, NumberGrid, rng, Tangle} from '../ai';
import {Background, bezPts, C, Callout, Captions, Cap, Cue, FONT, lerp, Packet, pointAt, Pt, Sfx, shakeAt, Wire} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';

export const SHOTS = shotsFrom(10, 14);
const {s10, s11, s12, s13, s14, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W10 = w(10), W11 = w(11), W12 = w(12), W13 = w(13), W14 = w(14);
const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const HANGUL = 'WenQuanYi Zen Hei';

// ---------- part 1 (lines 10-12): the box, opened; numbers inside; tags struck; the numbers knot into the tangle
const BX = 540, BY = 820, BA = 300, BH = 360;
const OPEN0 = W10[1] - 2; // "open"
const TAGS: [string, number][] = [['RULES', W11[3]], ['LABELS', W11[5]], ['READABLE', W11[9]]];
const KNOT = W12[2]; // "tangled"
const PUSH0 = s13 - 10, PUSH1 = s13 + 6; // push through the box into the tangle
const BoxPart: React.FC<{g: number}> = ({g}) => {
  const inK = sp(g - s10, {damping: 13, stiffness: 220});
  const open = lerp(g, OPEN0, OPEN0 + 16, 0, 1, inOut);
  const knot = lerp(g, KNOT - 8, KNOT + 10, 0, 1, inOut);
  const push = lerp(g, PUSH0, PUSH1, 0, 1, Easing.in(Easing.cubic));
  const s = (0.92 + 0.08 * inK) * (1 + (g - s10) * 0.0012) * (1 + 5 * push);
  const cy = 900;
  const b = BA * Math.tan(Math.PI / 6);
  const interior = (
    <g>
      <g opacity={1 - 0.75 * knot} transform={`translate(${BX} ${BY + BH / 2}) scale(0.62) translate(-540 -940)`}>
        <NumberGrid cx={540} cy={940} cols={11} rows={14} pw={120} ph={64} g={g} zoom={1} />
      </g>
      <g opacity={knot}>
        <Tangle x={BX - BA * 0.9} y={BY - b * 0.8} w={BA * 1.8} h={BH + b * 1.6} n={90} seed={21} p={knot} t={g} />
      </g>
    </g>
  );
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(540 ${cy}) scale(${s}) translate(-540 ${-cy})`} opacity={1 - lerp(g, PUSH1 - 4, PUSH1, 0, 1)}>
          <BlackBox x={BX} y={BY} a={BA} H={BH} open={open} glow={open * 0.5} t={g} interior={interior} id="b2" />
        </g>
        {/* the three tags, struck through on their words */}
        {TAGS.map(([t, f], k) => {
          const pop = sp(g - (f - 8), {damping: 11, stiffness: 260});
          const strike = lerp(g, f, f + 6, 0, 1);
          const x = 540, y = 150 + k * 118;
          const wd = 90 + t.length * 40;
          return pop > 0.01 ? (
            <g key={t} transform={`translate(${x} ${y}) scale(${pop})`} opacity={1 - lerp(g, PUSH0, PUSH0 + 8, 0, 1)}>
              <rect x={-wd / 2} y={-50} width={wd} height={100} rx={50} fill={CUT.scan} stroke={strike > 0.5 ? CUT.lo : C.cream} strokeWidth={4} />
              <text y={20} textAnchor="middle" fill={strike > 0.5 ? CUT.lo : C.cream} fontFamily={ANTON} fontSize={60} letterSpacing={4}>{t}</text>
              <line x1={-wd / 2 - 10} x2={-wd / 2 - 10 + (wd + 20) * strike} y1={0} y2={0} stroke={C.gold} strokeWidth={11} strokeLinecap="round" />
            </g>
          ) : null;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- part 2 (lines 13-14): inside the tangle; one node; three packets; books shred into it
const N: Pt = [540, 900];
const ARRIVE = [W13[6], W13[8], W13[11]]; // "Korean", "academic", "web"
const ALL = W13[13]; // "all"
const SOURCES: {from: Pt; label: React.ReactNode; w: number}[] = [
  {from: [140, 360], w: 380, label: <text textAnchor="middle" y={16} fill={CUT.scan} fontFamily={HANGUL} fontSize={50}>안녕하세요</text>},
  {from: [1000, 700], w: 470, label: <text textAnchor="middle" y={14} fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={36}>[12] Lee et al., 2019</text>},
  {from: [180, 1360], w: 420, label: <text textAnchor="middle" y={14} fill={CUT.scan} fontFamily={FONT} fontWeight={700} fontSize={38}>GET /index.html</text>},
];
const paths = SOURCES.map((s) => bezPts(s.from, [s.from[0], (s.from[1] + N[1]) / 2], [N[0] + (s.from[0] - N[0]) * 0.3, N[1] + (s.from[1] - N[1]) * 0.3], N, 40));
const PARK: Pt[] = [[290, 690], [745, 650], [300, 1120]]; // fixed spots around the node, clear of each other
const rides = SOURCES.map((s, k) => bezPts(s.from, [s.from[0] + (PARK[k][0] - s.from[0]) * 0.2, (s.from[1] + PARK[k][1]) / 2], PARK[k], PARK[k], 30));
const BOOK = W14[3], SHRED = W14[9], MIX = W14[11];
const strips = (() => {
  const r = rng(99);
  return Array.from({length: 30}, (_, k) => ({book: Math.floor(k / 5), part: k % 5, ang: r() * Math.PI * 2, rad: 140 + r() * 260, spin: (r() - 0.5) * 6}));
})();
const BOOKS = [{h: 330, c: C.cream}, {h: 290, c: C.gold}, {h: 350, c: CUT.mid}, {h: 300, c: C.goldL}, {h: 340, c: C.cream}, {h: 280, c: C.gold}];
const SHELF_Y = 700, BW = 96, BGAP = 14;
const bookX = (i: number) => 540 + (i - 2.5) * (BW + BGAP);

const InsidePart: React.FC<{g: number}> = ({g}) => {
  const enter = lerp(g, PUSH1 - 6, PUSH1 + 10, 0, 1, Easing.out(Easing.cubic));
  const s = (1.6 - 0.6 * enter) * (1 + (g - s13) * 0.0008);
  const nodeK = sp(g - W13[1], {damping: 11, stiffness: 240});
  const flashes = ARRIVE.map((a) => (g >= a + 10 ? Math.exp(-(g - a - 10) / 10) : 0));
  const all = g >= ALL ? 0.6 + 0.4 * Math.abs(Math.sin((g - ALL) / 3)) : 0;
  const nodeLit = Math.max(...flashes, all, 0.25);
  const lib = g >= s14;
  const bookK = sp(g - (BOOK - 6), {damping: 13, stiffness: 220});
  const shred = lerp(g, SHRED - 2, SHRED + 8, 0, 1);
  const swirl = lerp(g, MIX - 6, end, 0, 1, Easing.in(Easing.quad));
  const tangleDim = lib ? 0.5 + 0.5 * swirl : 1;
  const sh = shakeAt(g, SHRED + 2, 5, 10);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs><linearGradient id="capfade2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CUT.page} stopOpacity={0} /><stop offset="0.45" stopColor={CUT.page} stopOpacity={0.85} /><stop offset="1" stopColor={CUT.page} stopOpacity={0.9} /></linearGradient></defs>
        <g transform={`translate(${sh[0]} ${sh[1]}) translate(540 900) scale(${s}) translate(-540 -900)`} opacity={enter}>
          <rect x={-400} y={-200} width={1880} height={2300} fill={CUT.scan} opacity={0.7} />
          <g opacity={0.5 * tangleDim}><Tangle x={-120} y={220} w={1320} h={1300} n={110} seed={33} t={g} wiggle={12} stroke={3.5} /></g>
          {/* the three sources riding in */}
          {!lib && SOURCES.map((src, k) => {
            const a = ARRIVE[k];
            const ride = lerp(g, a - 14, a + 4, 0, 1, inOut); // ride to its parking spot beside the node
            const pk = pointAt(rides[k], ride).p;
            const o = g < a - 16 ? 0 : Math.min(1, (g - (a - 16)) / 4);
            const litW = g >= a + 4 ? 0.5 + 0.5 * flashes[k] + all * 0.5 : 0;
            const pulse = g >= a + 4 ? [0.62 + (lerp(g, a + 4, a + 12, 0, 1)) * 0.38 - 0.12, 0.62 + (lerp(g, a + 4, a + 12, 0, 1)) * 0.38] as [number, number] : null;
            return (
              <g key={k}>
                <Wire pts={paths[k]} p={lerp(g, a - 22, a - 8, 0, 1)} lit={Math.min(1, litW)} pulse={g < a + 12 ? pulse : null} w={7} />
                {o > 0 ? <Packet x={pk[0]} y={pk[1]} w={src.w} h={100} o={o} s={1 + 0.08 * (g >= ALL ? all - 0.6 : 0)}>{src.label}</Packet> : null}
              </g>
            );
          })}
          {/* the node */}
          <g transform={`translate(${N[0]} ${N[1]}) scale(${nodeK})`}>
            <circle r={150} fill={C.gold} opacity={0.22 * nodeLit} style={{filter: 'blur(30px)'}} />
            <circle r={46} fill={CUT.scan} stroke={nodeLit > 0.5 ? C.gold : C.cream} strokeWidth={8} />
            <circle r={22} fill={nodeLit > 0.5 ? C.gold : CUT.lo} />
          </g>
          {/* library: books, shredded, swirled in */}
          {lib && bookK > 0.01 ? (
            <g opacity={Math.min(1, bookK * 1.5)}>
              {shred < 0.02 ? (
                <g transform={`translate(0 ${(1 - bookK) * 60})`}>
                  <line x1={bookX(0) - BW} x2={bookX(5) + BW} y1={SHELF_Y + 4} y2={SHELF_Y + 4} stroke={C.cream} strokeWidth={8} strokeLinecap="round" />
                  {BOOKS.map((b, i) => (
                    <g key={i}>
                      <rect x={bookX(i) - BW / 2} y={SHELF_Y - b.h} width={BW} height={b.h} rx={8} fill={CUT.scan} stroke={b.c} strokeWidth={5} />
                      <rect x={bookX(i) - BW / 2} y={SHELF_Y - b.h + 34} width={BW} height={12} fill={b.c} />
                      <rect x={bookX(i) - BW / 2} y={SHELF_Y - 46} width={BW} height={12} fill={b.c} />
                      {[0, 1].map((q) => <rect key={q} x={bookX(i) - 22} y={SHELF_Y - b.h + 80 + q * 30} width={44 - q * 12} height={10} rx={5} fill={b.c} opacity={0.8} />)}
                    </g>
                  ))}
                </g>
              ) : strips.map((st, k) => {
                const b = BOOKS[st.book];
                const sw = BW / 5;
                const x0 = bookX(st.book) - BW / 2 + sw * (st.part + 0.5), y0 = SHELF_Y - b.h / 2;
                const ang = st.ang + swirl * st.spin, rad = st.rad * (1 - swirl * 0.85);
                const x1 = N[0] + Math.cos(ang) * rad, y1 = N[1] + Math.sin(ang) * rad;
                const x = x0 + (x1 - x0) * shred, y = y0 + (y1 - y0) * shred;
                const hh = b.h * (1 - 0.55 * shred);
                const rot = shred * (st.spin * 40 + swirl * 200);
                return <rect key={k} x={x - sw / 2 + 2} y={y - hh / 2} width={sw - 4} height={hh} rx={3} fill={CUT.scan} stroke={b.c} strokeWidth={3}
                  opacity={1 - swirl * 0.6} transform={`rotate(${rot} ${x} ${y})`} />;
              })}
            </g>
          ) : null}
        </g>
        {g < s14 ? (
          <Callout p={lerp(g, W13[1], W13[2] + 8, 0, 1)} n={1} at={[N[0] + 40 * (1.6 - 0.6 * enter), N[1] - 36]} to={[700, 1130]} text="One tiny part" typed />
        ) : null}
        <rect x={0} y={1360} width={1080} height={560} fill="url(#capfade2)" />
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(10, ['So *open it up*', "What's in there?"], SHOTS.base),
  ...wordCaps(11, ['Just *numbers*', 'No *rules*', 'No *labels*', 'Nothing', 'you can *read*'], SHOTS.base),
  ...wordCaps(12, ["And it's *tangled*"], SHOTS.base),
  ...wordCaps(13, ['One *tiny part*', 'can react to', '*Korean* text,', '*academic citations*', 'and *web traffic*,', '*all at once*'], SHOTS.base),
  ...wordCaps(14, ["It's like a *library*", 'where every book', 'has been *shredded*', 'and *mixed together*'], SHOTS.base),
];
// sound pass: Lumina library first (lib/), house kit (el/) only where the library had nothing better
const CUES: Cue[] = [
  [OPEN0, 'lib/armored-hatch-latch-dogs-engage-01', 0.55], // the box opens
  ...TAGS.map(([, f], k) => [f, ['lib/tracing-paper-swipe-left-01', 'lib/tracing-paper-swipe-right-01', 'lib/tracing-paper-match-cut-01'][k], 0.55] as Cue), // struck tags
  [KNOT - 8, 'lib/dry-rope-drawn-over-a-beam-01', 0.45], // tangled
  [PUSH0, 'el/whoosh_b', 0.35], // push through into the tangle
  ...ARRIVE.map((a, k) => [a + 4, 'el/check', 0.5, [1, 1.12, 1.26][k]] as Cue), // each source lights the node, rising
  [ALL, 'el/chip_wake', 0.5], // all at once
  [SHRED - 4, 'lib/desktop-printer-paper-feed-engagement-01', 0.6], // shredded
];

export const Block2: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      {g < PUSH1 ? <BoxPart g={g} /> : null}
      {g >= PUSH1 - 6 ? <InsidePart g={g} /> : null}
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK2_FRAMES = end;
