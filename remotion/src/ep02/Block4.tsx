// Ep02 block 4: Act 4 + payoff, lines 20-24 ("So, solved? Not even close ... It was grown.").
// One scene around the open black box: SOLVED? stamp struck by NOT EVEN CLOSE; a simple question ("36 + 59?", the
// addition Anthropic traced in 2025) drops in, a few threads light, a TRACED bar fills only a sliver; advice questions
// stream in from every side; an answer comes out and its trace back into the tangle breaks off halfway; the box seals on
// "built" and the Act 1 tree bursts out around it on "grown"; fade to dark.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {BlackBox, ChatBubble, Grow, rng, Tangle} from '../ai';
import {Background, bezPts, C, Captions, Cap, Cue, FONT, lerp, Packet, pointAt, Pt, Sfx, shakeAt, Stamp, subPath} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';

export const SHOTS = shotsFrom(20, 24);
const {s20, s21, s22, s23, s24, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W20 = w(20), W21 = w(21), W22 = w(22), W23 = w(23), W24 = w(24);
const inOut = Easing.inOut(Easing.cubic);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

const BX = 540, BY = 700, BA = 280, BH = 330;
const BB = BA * Math.tan(Math.PI / 6);
const BC: Pt = [BX, BY + BH / 2]; // visual centre of the box
const SOLVED = W20[1], NOT = W20[2];
const FRACTION = W21[9], Q0 = W21[0] - 6;
const MILLIONS = W22[3];
const ANSWER = W23[2] - 6, TRACE0 = W23[3], TRACE1 = W23[8];
const BUILT = W24[2], GROWN = W24[6];

// advice questions streaming in (placed round the frame edges, heading for the box)
const ASKS = ['Is this rash serious?', 'Should I quit my job?', 'Fix my code', 'Is this email too rude?', 'What should I invest in?', 'Am I a bad friend?',
  'Can I take these together?', 'Help me with my essay', 'Is this contract fair?', 'Why does my head hurt?', 'Should I text him back?', 'Explain my bill'];
const ASK0 = W22[0], ASK1 = W22[9]; // "Yet" .. "advice": all twelve have popped by "advice"
const SLOTS: Pt[] = [[330, 230], [750, 350], [330, 470], [750, 1210], [330, 1320]]; // above and below the box, never on it
const asks = ASKS.map((t, k) => {
  const wd = 110 + t.length * 20.5; // wide enough that every question fits on one line
  const [sx, sy] = SLOTS[k % SLOTS.length];
  const x = Math.max(100 + wd / 2, Math.min(980 - wd / 2, sx)); // margin allows for the pop overshoot
  return {t, at: [x, sy] as Pt, wd, t0: ASK0 + Math.round((k * (ASK1 - ASK0)) / ASKS.length)};
});
// the answer's trace back into the box: from the answer bubble (top) down into the tangle; it breaks off at 55%
const ANS: Pt = [540, 250];
const tracePts: Pt[] = bezPts([620, 330], [760, 460], [380, 640], [560, 860], 40).concat(bezPts([560, 860], [700, 960], [420, 1010], [540, 1080], 30).slice(1));

export const Block4: React.FC = () => {
  const g = useCurrentFrame();
  const s = (1 + (g - s20) * 0.00015) * (1 + 0.06 * lerp(g, GROWN - 4, end, 0, 1, inOut));
  const open = g < BUILT - 4 ? 1 : lerp(g, BUILT - 4, BUILT + 10, 1, 0, inOut);
  // stamps
  const st1 = lerp(g, SOLVED - 4, SOLVED + 1, 0, 1, Easing.in(Easing.quad));
  const st2 = lerp(g, NOT - 2, NOT + 3, 0, 1, Easing.in(Easing.quad));
  const stampsOut = lerp(g, s21 - 4, s21 + 6, 1, 0);
  // the question tile and the traced sliver
  const q = sp(g - Q0, {damping: 13, stiffness: 220});
  const qIn = lerp(g, W21[3] + 4, W21[3] + 20, 0, 1, Easing.in(Easing.cubic));
  const sliver = lerp(g, W21[3] + 16, FRACTION + 4, 0, 1);
  const bar = lerp(g, W21[4], FRACTION + 6, 0, 0.04, Easing.out(Easing.cubic));
  const barO = g < s22 + 10 ? Math.min(1, (g - W21[3]) / 8) * lerp(g, s22, s22 + 10, 1, 0) : 0;
  // answer + trace
  const ans = sp(g - ANSWER, {damping: 12, stiffness: 240});
  const tr = lerp(g, TRACE0, TRACE1, 0, 0.55, inOut);
  const broken = g >= TRACE1;
  const flick = broken ? 0.5 + 0.5 * Math.abs(Math.sin((g - TRACE1) / 2.2)) : 1;
  const ansOut = lerp(g, BUILT - 8, BUILT + 4, 1, 0);
  // payoff
  const growP = lerp(g, GROWN - 6, GROWN + 24, 0, 1, Easing.out(Easing.quad));
  const fade = lerp(g, end - 22, end, 0, 1);
  const sh = st2 > 0 && g < NOT + 10 ? shakeAt(g, NOT + 3, 6, 14) : shakeAt(g, GROWN, 5, 8);
  const lit = Math.max(0.3 * sliver, broken ? 0.2 : 0);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <defs><linearGradient id="capfade4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CUT.page} stopOpacity={0} /><stop offset="0.45" stopColor={CUT.page} stopOpacity={0.85} /><stop offset="1" stopColor={CUT.page} stopOpacity={0.9} /></linearGradient></defs>
          <g transform={`translate(${sh[0]} ${sh[1]}) translate(540 860) scale(${s}) translate(-540 -860)`}>
            {growP > 0 ? <Grow x={BC[0]} y={BC[1]} p={growP} seed={5} roots={9} depth={6} len={150} /> : null}
            {/* advice questions converge on the box (behind it, so they vanish into it) */}
            <BlackBox x={BX} y={BY} a={BA} H={BH} open={open} glow={0.35 + 0.4 * lit + 0.6 * growP} t={g} id="b4" interior={(
              <g>
                <g opacity={0.6}><Tangle x={BX - BA * 0.9} y={BY - BB * 0.8} w={BA * 1.8} h={BH + BB * 1.6} n={95} seed={7} t={g} /></g>
              </g>
            )} />
            {/* advice questions: pop in a slot, readable ~0.5s, then fly into the box (in front of it) */}
            {asks.map((a, k) => {
              const pop = sp(g - a.t0, {damping: 12, stiffness: 260});
              const u = lerp(g, a.t0 + 16, a.t0 + 28, 0, 1, Easing.in(Easing.quad));
              if (pop <= 0.01 || u >= 1 || g >= s23 + 10) return null;
              const x = a.at[0] + (BC[0] - a.at[0]) * u, y = a.at[1] + (BC[1] - a.at[1]) * u;
              return <ChatBubble key={k} x={x} y={y} w={a.wd} size={38} text={a.t} s={pop * (1 - 0.8 * u)} tail={a.at[0] < BC[0] ? 'right' : 'left'} />;
            })}
                        {/* the answer's trace, breaking off halfway */}
            {g >= TRACE0 && ansOut > 0 ? (
              <g opacity={ansOut}>
                <path d={subPath(tracePts, 0, tr)} fill="none" stroke={C.gold} strokeWidth={8} strokeLinecap="round" opacity={flick} style={{filter: `drop-shadow(0 0 10px ${C.gold})`}} />
                {broken ? (() => {
                  const e = pointAt(tracePts, tr).p;
                  return (
                    <g opacity={flick}>
                      <path d={subPath(tracePts, tr + 0.02, tr + 0.12)} fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="6 14" strokeLinecap="round" opacity={0.6} />
                      <text x={e[0] + 50} y={e[1] + 30} fill={C.gold} fontFamily={ANTON} fontSize={110}>?</text>
                    </g>
                  );
                })() : null}
              </g>
            ) : null}
            {/* the simple question drops in */}
            {q > 0.01 && qIn < 1 ? (
              <Packet x={BX} y={360 + (BY - 360) * qIn} w={360} h={130} s={q * (1 - 0.6 * qIn)} o={1 - qIn * 0.8}>
                <text y={20} textAnchor="middle" fill={CUT.scan} fontFamily={ANTON} fontSize={66} letterSpacing={2}>36 + 59?</text>
              </Packet>
            ) : null}
          </g>
          {/* screen-space: stamps, bar, answer bubble */}
          {stampsOut > 0 ? (
            <g opacity={stampsOut}>
              <g transform="translate(540 760)" opacity={1 - 0.6 * st2}><Stamp text="SOLVED?" p={st1} size={110} rot={-8} /></g>
              <g transform="translate(540 960)"><Stamp text="NOT EVEN CLOSE" p={st2} size={84} rot={6} col={C.red} /></g>
            </g>
          ) : null}
          {barO > 0.01 ? (
            <g transform="translate(540 1330)" opacity={barO}>
              <text x={-400} y={-26} fill={CUT.mid} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={6}>TRACED SO FAR</text>
              <rect x={-400} y={-10} width={800} height={44} rx={22} fill="none" stroke={CUT.lo} strokeWidth={4} />
              <rect x={-400} y={-10} width={Math.max(44 * Math.min(1, bar * 40), 800 * bar)} height={44} rx={22} fill={C.gold} opacity={bar > 0.001 ? 1 : 0} />
              <text x={400} y={-26} textAnchor="end" fill={C.gold} fontFamily={ANTON} fontSize={40} opacity={bar > 0.03 ? 1 : 0}>A FRACTION</text>
            </g>
          ) : null}
          {ansOut > 0 ? <g opacity={ansOut}><ChatBubble x={ANS[0]} y={ANS[1]} w={760} size={52} text="Here's what you should do…" s={ans} tail="right" /></g> : null}
          <rect x={0} y={1360} width={1080} height={560} fill="url(#capfade4)" />
          {fade > 0 ? <rect width={1080} height={1920} fill={CUT.page} opacity={fade} /> : null}
        </svg>
      </AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(20, ['So, *solved?*', '*Not even close*'], SHOTS.base),
  ...wordCaps(21, ['Even on', 'simple questions,', 'they can only trace', 'a *fraction*', "of what's going on"], SHOTS.base),
  ...wordCaps(22, ['Yet *hundreds of millions*', 'of people', 'ask AI for *advice*', 'every week'], SHOTS.base),
  ...wordCaps(23, ['When it answers,', 'even its *makers*', "*can't* fully *trace why*"], SHOTS.base),
  ...wordCaps(24, ['Because', '*nobody built it*', 'It was *grown*'], SHOTS.base),
];
// sound pass: Lumina library first (lib/), house kit (el/) only where the library had nothing better
const CUES: Cue[] = [
  [SOLVED + 1, 'lib/journal-objective-stamped-complete-01', 0.7], // SOLVED?
  [NOT + 3, 'lib/armor-break-dry-crack-and-scrape-01', 0.75], // NOT EVEN CLOSE
  [W21[3] + 20, 'el/blip', 0.4], // the question drops in
  [FRACTION, 'lib/greenhouse-timer-dial-index-01', 0.7], // a fraction
  [MILLIONS - 10, 'el/riser', 0.25], // the questions pour in
  [ANSWER, 'lib/phone-notification-pop-01', 0.55, 0.9], // the answer (callback to the cold-open bubble)
  [TRACE1, 'el/power_down', 0.5], // the trace dies
  [BUILT, 'lib/heavy-cabinet-closes-on-a-latch-01', 0.6], // the box seals
  [GROWN, 'lib/healing-spell-bloom-01', 0.6, 0.85], // grown (callback to Act 1, lower)
];
export const BLOCK4_FRAMES = end;
