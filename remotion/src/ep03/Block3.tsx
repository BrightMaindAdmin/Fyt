// Ep03 block 3: lines 9-11, what followed, the payoff and the comment ask.
// 9  "Google bought their tiny startup. His teammate co-founded OpenAI. And Nvidia became one of the most valuable
//    companies on Earth." Three cards drop in on their names, linked by the wire; Nvidia's carries a rising line.
// 10 "Because every chatbot you use still runs on his trick: thousands of tiny cores, doing sums at once."
//    The chat bubble from the cold open returns; a wire runs down into a data centre of graphics cards; their bands
//    open on "thousands of tiny cores" and every core lights on "at once".
// 11 "Comment GPU if that just clicked." The frame-0 card alone, fans slowing; COMMENT "GPU"; close to dark.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {ChatBubble} from '../ai';
import {Background, C, Captions, Cap, Cue, FONT, lerp, Pt, Sfx, shakeAt, Wire} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {CARD_CENTRE, GpuCard, Whip} from './kit';

export const SHOTS = shotsFrom(9, 11);
const {s10, s11, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W9 = w(9), W10 = w(10), W11 = w(11);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const inOut = Easing.inOut(Easing.cubic);

// ---------- shot 9: three consequence cards
type Card = {y: number; h: number; at: number; when: string; head: string; sub: string};
const CARDS: Card[] = [
  {y: 560, h: 220, at: W9[0], when: 'MARCH 2013', head: 'GOOGLE BUYS THEIR STARTUP', sub: 'DNNresearch: him, his teammate and their professor'},
  {y: 830, h: 220, at: W9[6], when: 'DECEMBER 2015', head: 'HIS TEAMMATE CO-FOUNDS OPENAI', sub: 'Ilya Sutskever · the company behind ChatGPT'},
  {y: 1150, h: 330, at: W9[10], when: 'TODAY', head: 'NVIDIA', sub: 'The gaming-card maker: one of the most valuable companies on Earth'},
];
const chart = (u: number) => 1 - Math.pow(u, 3.2) - 0.05 * Math.sin(u * 19) * (1 - u); // 0 = top
const Shot9: React.FC<{g: number}> = ({g}) => {
  const L = g;
  const drift = 1 + 0.0006 * L;
  const chartP = lerp(g, W9[15] - 6, W9[17] + 8, 0, 1, inOut);
  return (
    <g transform={`translate(540 900) scale(${drift}) translate(-540 -900)`}>
      {CARDS.map((c, i) => {
        const s = sp(g - (c.at - 4), {damping: 12, stiffness: 230});
        if (s <= 0.01) return null;
        const x0 = 90, wdt = 900, top = c.y - c.h / 2;
        return (
          <g key={i} transform={`translate(0 ${(1 - s) * -80})`} opacity={Math.min(1, s * 1.5)}>
            {i > 0 ? <Wire pts={[[120, CARDS[i - 1].y + CARDS[i - 1].h / 2], [120, top]]} p={Math.min(1, s * 1.2)} lit={1} w={6} /> : null}
            <rect x={x0 + 8} y={top + 14} width={wdt} height={c.h} rx={26} fill="#000" opacity={0.35} style={{filter: 'blur(12px)'}} />
            <rect x={x0} y={top} width={wdt} height={c.h} rx={26} fill={CUT.scan} stroke={i === 2 ? C.gold : C.cream} strokeWidth={4} />
            <text x={x0 + 44} y={top + 58} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={5} fill={C.gold}>{c.when}</text>
            <text x={x0 + 44} y={top + (i === 2 ? 150 : 132)} fontFamily={ANTON} fontSize={i === 2 ? 96 : 60} letterSpacing={1} fill={C.cream}>{c.head}</text>
            {i < 2 ? (
              <text x={x0 + 44} y={top + 184} fontFamily={FONT} fontWeight={600} fontSize={30} fill={C.dim}>{c.sub}</text>
            ) : (
              <>
                <text x={x0 + 44} y={top + 206} fontFamily={FONT} fontWeight={600} fontSize={32} fill={C.dim}>The gaming-card maker:</text>
                <text x={x0 + 44} y={top + 248} fontFamily={FONT} fontWeight={600} fontSize={32} fill={C.dim}>one of the most valuable</text>
                <text x={x0 + 44} y={top + 290} fontFamily={FONT} fontWeight={600} fontSize={32} fill={C.dim}>companies on Earth</text>
                {/* rising value line: 2012 to now */}
                <g transform={`translate(${x0 + 560} ${top + 60})`}>
                  <line x1={0} y1={220} x2={300} y2={220} stroke={CUT.lo} strokeWidth={3} />
                  <Wire pts={Array.from({length: 40}, (_, k) => [(k / 39) * 300, 210 * chart(k / 39) + 5] as Pt)} p={chartP} lit={1} w={6} />
                  <text x={0} y={252} fontFamily={FONT} fontWeight={600} fontSize={24} fill={C.dim}>2012</text>
                  <text x={300} y={252} textAnchor="end" fontFamily={FONT} fontWeight={600} fontSize={24} fill={C.dim}>2026</text>
                </g>
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

// ---------- shot 10: every chatbot -> a data centre of graphics cards
const RACK: Pt[] = [[540, 800], [235, 980], [845, 980], [540, 1050], [235, 1210], [845, 1210]].map(([x, y]) => [x, y] as Pt);
const ORDERED = [0, 1, 2, 3, 4, 5].sort((a, b) => RACK[a][1] - RACK[b][1]);
const Shot10: React.FC<{g: number}> = ({g}) => {
  const L = g - s10;
  const bub = sp(L - 2, {damping: 12, stiffness: 240});
  const rackIn = lerp(g, W10[5] - 6, W10[7] + 6, 0, 1, Easing.out(Easing.cubic));
  const wireP = lerp(g, W10[5] - 4, W10[6] + 4, 0, 1, inOut);
  const open = lerp(g, W10[10] - 4, W10[10] + 10, 0, 1);
  const all = g >= W10[16] ? 1 : 0;
  const flash = g >= W10[16] ? Math.exp(-(g - W10[16]) / 10) : 0;
  const sh = shakeAt(g, W10[16] + 1, 6, 10);
  const k = 0.5 * (1 + 0.0008 * L);
  return (
    <g transform={`translate(${sh[0]} ${sh[1]})`}>
      <ChatBubble x={540} y={500} w={620} size={50} text="Hi! How can I help?" s={bub} tail="left" />
      {wireP > 0 ? <Wire pts={[[400, 580], [400, 650], [540, 690], [540, 740]]} p={wireP} lit={0.6 + 0.4 * all} flow={g * 3} w={6} /> : null}
      {rackIn > 0 ? (
        <g opacity={rackIn}>
          {ORDERED.map((i) => {
            const [x, y] = RACK[i];
            const d = (1 - rackIn) * 90;
            return (
              <g key={i} transform={`translate(${x} ${y + d}) scale(${k}) translate(${-CARD_CENTRE[0]} ${-CARD_CENTRE[1]})`}>
                <GpuCard ox={0} oy={0} t={g + i * 5} open={open} all={all} glow={0.25 + 0.75 * flash} id={`rk${i}`} />
              </g>
            );
          })}
          <text x={540} y={1380} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={3} fill={C.cream} opacity={rackIn}>AN AI DATA CENTRE: TENS OF THOUSANDS OF THESE</text>
        </g>
      ) : null}
      {flash > 0.01 ? <rect x={0} y={0} width={1080} height={1920} fill={C.goldL} opacity={0.1 * flash} /> : null}
    </g>
  );
};

// ---------- shot 11: the frame-0 card alone, fans slowing; COMMENT "GPU"
const Shot11: React.FC<{g: number}> = ({g}) => {
  const L = g - s11;
  const inP = sp(L, {damping: 14, stiffness: 200});
  const tFan = s11 + 60 * (1 - Math.exp(-L / 40)); // fans spin down
  const txt = sp(g - (W11[0] - 4), {damping: 11, stiffness: 240});
  const gpu = sp(g - (W11[1] - 3), {damping: 10, stiffness: 260});
  const dark = lerp(g, end - 24, end, 0, 1);
  return (
    <g>
      <g transform={`translate(540 ${1130 + (1 - inP) * 120}) scale(${1.3}) translate(${-CARD_CENTRE[0]} ${-CARD_CENTRE[1]})`} opacity={Math.min(1, inP * 1.4)}>
        <GpuCard ox={0} oy={0} t={tFan} open={1} glow={0.3 + 0.5 * gpu} id="end" />
      </g>
      {txt > 0.01 ? (
        <g transform={`translate(540 520) scale(${txt})`}>
          <text y={-40} textAnchor="middle" fontFamily={ANTON} fontSize={110} letterSpacing={6} fill={C.cream}>COMMENT</text>
          {gpu > 0.01 ? <text y={150} textAnchor="middle" fontFamily={ANTON} fontSize={200 * gpu} letterSpacing={10} fill={C.gold} style={{filter: `drop-shadow(0 0 22px ${C.gold})`}}>“GPU”</text> : null}
        </g>
      ) : null}
      {dark > 0 ? <rect x={0} y={0} width={1080} height={1920} fill={CUT.scan} opacity={dark} /> : null}
    </g>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(9, ['*Google* bought', 'their tiny *startup*.', 'His *teammate*', 'co-founded *OpenAI*.', 'And *Nvidia* became', 'one of the', '*most valuable* companies', 'on Earth.'], SHOTS.base),
  ...wordCaps(10, ['Because *every chatbot*', 'you use', 'still runs', 'on *his trick*:', '*thousands*', 'of tiny cores,', 'doing sums', '*at once*.'], SHOTS.base),
  ...wordCaps(11, ['Comment *GPU*', 'if that just *clicked*.'], SHOTS.base),
];

const CUES: Cue[] = [
  [W9[0] - 4, 'lib/cinematic-chapter-card-thump-01', 0.4], // Google (a series: steps up in pitch)
  [W9[6] - 4, 'lib/cinematic-chapter-card-thump-01', 0.4, 1.06], // OpenAI
  [W9[10] - 4, 'lib/cinematic-chapter-card-thump-01', 0.45, 1.12], // Nvidia
  [s10, 'lib/phone-notification-pop-01', 0.5, 1.08], // the chat bubble returns (callback)
  [W10[5] - 6, 'lib/loadout-card-slot-confirm-01', 0.55], // the data centre
  [W10[16] - 1, 'lib/energy-blade-ignite-01', 0.65, 0.9], // at once (callback, lower)
  [s11 + 4, 'lib/cooling-fan-spinning-down-01', 0.6], // the fans wind down
  [W11[1] - 3, 'lib/menu-confirm-pluck-01', 0.6], // "GPU"
];

export const Block3: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <Whip id="b3a" g={g} a={0} b={s10} first><Shot9 g={g} /></Whip>
          <Whip id="b3b" g={g} a={s10} b={s11}><Shot10 g={g} /></Whip>
          <Whip id="b3c" g={g} a={s11} b={end} last><Shot11 g={g} /></Whip>
        </svg>
      </AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK3_FRAMES = end;
