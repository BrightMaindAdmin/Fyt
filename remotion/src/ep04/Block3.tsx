// Ep04 block 3: lines 10-12, the arms race, the payoff, the comment ask.
// 10 "But edit a song and the spikes blur. So Tidal only deletes the ones it's sure are fully AI." The fingerprint
//    spectrum carries over from block 2; EDITED; the spikes smear into the noise floor. Then Tidal's rule as a sorting
//    gate: songs ride a belt through a detector; sharp-fingerprint songs (FULLY AI) drop into DELETE, blurred ones pass.
// 11 "Fake songs, fake listeners, real money. And the only thing fast enough to catch an AI is another AI."
//    Three tiles slam in on the words (song, bot, coins). Then the AI black box (ep02 callback) scans a stream of songs
//    at speed; flagged ones flash and vanish; the box glows on "another AI".
// 12 "Comment HUMAN if you'd still pick a person over a machine." The fingerprint, big; COMMENT "HUMAN"; close to dark.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {BlackBox} from '../ai';
import {Background, C, Captions, Cap, Cue, FONT, lerp, Sfx, shakeAt} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {Bot, SongTile, Spectrum, Whip} from './kit';

export const SHOTS = shotsFrom(10, 12);
const {s11, s12, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W10 = w(10), W11 = w(11), W12 = w(12);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const inOut = Easing.inOut(Easing.cubic);
const SP = {x: 540, y: 960, w: 920, h: 640, n: 4}; // same place as block 2's last shot (continuity)

// a tile's mini fingerprint: sharp amber spikes (fully AI) or a soft blur (edited / AI-assisted)
const MiniPrint: React.FC<{sharp: boolean}> = ({sharp}) => (
  <g transform="translate(-40 30)">
    <rect x={0} y={-36} width={80} height={40} rx={6} fill={CUT.scan} />
    {sharp ? [0, 1, 2, 3].map((k) => <line key={k} x1={12 + k * 19} x2={12 + k * 19} y1={0} y2={-30} stroke={C.gold} strokeWidth={4} strokeLinecap="round" />)
      : <path d="M 4 0 Q 40 -26 76 0 Z" fill={C.mid} opacity={0.7} />}
  </g>
);

// ---------- shot 10: blur, then the sorting gate
const GATE_X = 540, BELT_Y = 1000;
const SORT: boolean[] = [true, false, true, true, false, true, false, true];
const Shot10: React.FC<{g: number}> = ({g}) => {
  const edited = sp(g - (W10[1] - 3), {damping: 12, stiffness: 240});
  const blur = lerp(g, W10[6] - 6, W10[7] + 8, 0, 1, inOut);
  const toGate = lerp(g, W10[8] - 6, W10[8] + 8, 0, 1, inOut);
  const rule = sp(g - (W10[10] - 2), {damping: 13, stiffness: 220});
  const sortStart = W10[9];
  const tiles: React.ReactNode[] = [];
  SORT.forEach((sharp, k) => {
    const t = g - (sortStart + k * 12);
    if (t < 0) return;
    const x = -80 + t * 14;
    let y = BELT_Y - 70, o = 1, s = 0.95;
    if (x > GATE_X && sharp) { // drop into DELETE
      const d = (x - GATE_X) / 14;
      y = BELT_Y - 70 + Math.min(260, d * d * 1.6);
      o = 1 - Math.max(0, (d - 9) / 5);
      s = 0.95 - Math.min(0.4, d * 0.02);
      tiles.push(<g key={k} opacity={Math.max(0, o)}><g transform={`translate(${GATE_X + Math.min(60, d * 3)} ${y})`}><SongTile x={0} y={0} s={s} k={k + 140} flag={1} /><g transform={`scale(${s})`}><MiniPrint sharp /></g></g></g>);
      return;
    }
    if (x > 1160) return;
    tiles.push(<g key={k}><g transform={`translate(${x} ${y})`}><SongTile x={0} y={0} s={s} k={k + 140} flag={sharp && x > GATE_X - 30 ? 1 : 0} /><g transform={`scale(${s})`}><MiniPrint sharp={sharp} /></g></g></g>);
  });
  return (
    <g>
      {toGate < 1 ? (
        <g opacity={1 - toGate} transform={`translate(540 ${SP.y}) scale(${1 - 0.3 * toGate}) translate(-540 ${-SP.y})`}>
          <rect x={SP.x - SP.w / 2 - 8} y={SP.y - SP.h / 2 - 8} width={SP.w + 16} height={SP.h + 16} rx={10} fill="none" stroke={C.gold} strokeWidth={5} />
          <Spectrum x={SP.x} y={SP.y} w={SP.w} h={SP.h} n={SP.n} spikes={1} ticks={1} blur={blur} t={g} />
          {edited > 0.01 ? (
            <g transform={`translate(${SP.x + SP.w / 2 - 150} ${SP.y - SP.h / 2 + 60}) scale(${edited})`}>
              <rect x={-110} y={-36} width={220} height={72} rx={16} fill={C.cream} />
              <text y={14} textAnchor="middle" fontFamily={ANTON} fontSize={44} letterSpacing={4} fill={CUT.scan}>EDITED</text>
            </g>
          ) : null}
        </g>
      ) : null}
      {toGate > 0 ? (
        <g opacity={toGate}>
          <g transform="translate(540 1000) scale(1.4) translate(-540 -1000)">
          <g transform={`translate(540 680) scale(${rule / 1.4})`}>
            <text y={-20} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} letterSpacing={6} fill={C.dim}>TIDAL'S RULE</text>
            <text y={52} textAnchor="middle" fontFamily={ANTON} fontSize={70} letterSpacing={2} fill={C.cream}>DELETE ONLY IF <tspan fill={C.gold}>SURE</tspan></text>
          </g>
          {/* belt */}
          <line x1={0} x2={1080} y1={BELT_Y} y2={BELT_Y} stroke={C.mid} strokeWidth={6} />
          {Array.from({length: 14}, (_, i) => <circle key={i} cx={((i * 80 + g * 14) % 1120) - 20} cy={BELT_Y + 14} r={6} fill={CUT.lo} />)}
          {/* gate: a detector arch */}
          <path d={`M ${GATE_X - 90} ${BELT_Y} V ${BELT_Y - 200} Q ${GATE_X} ${BELT_Y - 260} ${GATE_X + 90} ${BELT_Y - 200} V ${BELT_Y}`} fill="none" stroke={C.gold} strokeWidth={10} strokeLinejoin="round" />
          <line x1={GATE_X} x2={GATE_X} y1={BELT_Y - 220} y2={BELT_Y - 10} stroke={C.goldL} strokeWidth={3} strokeDasharray="10 8" opacity={0.7} />
          {/* bins */}
          <g transform={`translate(${GATE_X + 70} ${BELT_Y + 250})`}>
            <rect x={-120} y={-70} width={240} height={140} rx={18} fill={CUT.scan} stroke={C.red} strokeWidth={5} />
            <text y={14} textAnchor="middle" fontFamily={ANTON} fontSize={48} letterSpacing={3} fill={C.red}>DELETE</text>
          </g>
          <text x={905} y={BELT_Y + 80} textAnchor="end" fontFamily={ANTON} fontSize={44} letterSpacing={3} fill={C.cream}>KEEP →</text>
          <text x={175} y={BELT_Y + 80} fontFamily={FONT} fontWeight={600} fontSize={24} fill={C.dim}>sharp = fully AI</text>
          <text x={175} y={BELT_Y + 112} fontFamily={FONT} fontWeight={600} fontSize={24} fill={C.dim}>blurred = unsure</text>
          {tiles}
          </g>
        </g>
      ) : null}
    </g>
  );
};

// ---------- shot 11: the payoff
const PAY = [
  {x: 190, at: 0, label: 'FAKE SONGS', col: C.cream},
  {x: 540, at: 2, label: 'FAKE LISTENERS', col: C.cream},
  {x: 890, at: 4, label: 'REAL MONEY', col: C.gold},
];
const Coins: React.FC<{s: number}> = ({s}) => (
  <g transform={`scale(${s})`}>
    {Array.from({length: 6}, (_, i) => (
      <g key={i} transform={`translate(0 ${30 - i * 16})`}>
        <ellipse cx={0} cy={8} rx={70} ry={20} fill={C.goldD} />
        <rect x={-70} y={-6} width={140} height={14} fill={C.goldD} />
        <ellipse cx={0} cy={-6} rx={70} ry={20} fill={C.gold} stroke={C.goldL} strokeWidth={2} />
      </g>
    ))}
  </g>
);
const STREAM = 14;
const Shot11: React.FC<{g: number}> = ({g}) => {
  const up = lerp(g, W11[6] - 4, W11[9] + 6, 0, 1, inOut); // the payoff row lifts away for the AI box
  const boxIn = sp(g - (W11[9] - 4), {damping: 13, stiffness: 220});
  const fast = W11[10];
  const glow = lerp(g, W11[17] - 4, W11[18] + 4, 0.35, 1);
  const punch = 1 + 0.07 * Math.exp(-Math.max(0, g - W11[17]) / 10) * (g >= W11[17] ? 1 : 0);
  const sh = shakeAt(g, W11[17] + 1, 6, 10);
  return (
    <g transform={`translate(${sh[0]} ${sh[1]})`}>
      <g transform={`translate(0 ${-260 * up}) translate(540 760) scale(${1 - 0.35 * up}) translate(-540 -760)`}>
        {PAY.map((p, i) => {
          const s = sp(g - (W11[p.at] - 3), {damping: 10, stiffness: 260});
          if (s <= 0.01) return null;
          return (
            <g key={i} transform={`translate(${p.x} 760)`}>
              <g transform={`scale(${1.3 * s})`}>
                {i === 0 ? <SongTile x={0} y={-20} s={1.6} k={7} /> : i === 1 ? <Bot x={0} y={-10} s={2.0} lit={1} t={g} /> : <Coins s={1.15} />}
              </g>
              <text y={190} textAnchor="middle" fontFamily={ANTON} fontSize={58} letterSpacing={1} fill={p.col} opacity={Math.min(1, s * 1.5)}>{p.label}</text>
            </g>
          );
        })}
      </g>
      {boxIn > 0.01 ? (
        <g opacity={Math.min(1, boxIn * 1.4)} transform={`translate(540 1060) scale(${punch}) translate(-540 -1060)`}>
          {/* the stream of songs racing past the box's scan beam */}
          {g >= fast - 8 ? Array.from({length: STREAM}, (_, k) => {
            const x = ((g - fast + 8) * 26 + k * 95) % 1330 - 120;
            const flagged = k % 3 !== 1;
            const passed = x > 620;
            if (flagged && passed) return <g key={k} opacity={Math.max(0, 1 - (x - 620) / 80)}><SongTile x={x} y={1290} s={0.9} k={k + 200} flag={1} /></g>;
            return <SongTile key={k} x={x} y={1290} s={0.9} k={k + 200} flag={flagged && x > 520 ? 1 : 0} />;
          }) : null}
          <path d="M 540 1150 L 470 1250 L 610 1250 Z" fill={C.gold} opacity={0.25 * glow} />
          <BlackBox x={540} y={930} a={190} H={200} glow={glow} t={g} id="e4box" />
        </g>
      ) : null}
    </g>
  );
};

// ---------- shot 12: comment ask
const Shot12: React.FC<{g: number}> = ({g}) => {
  const L = g - s12;
  const txt = sp(g - (W12[0] - 4), {damping: 11, stiffness: 240});
  const hum = sp(g - (W12[1] - 3), {damping: 10, stiffness: 260});
  const dark = lerp(g, end - 24, end, 0, 1);
  return (
    <g>
      <g transform={`translate(540 1120) scale(${0.85 + 0.0008 * L}) translate(-540 -1120)`}>
        <rect x={540 - 440 - 8} y={1120 - 280 - 8} width={896} height={576} rx={10} fill="none" stroke={C.gold} strokeWidth={5} />
        <Spectrum x={540} y={1120} w={880} h={560} n={4} spikes={1} ticks={1} t={g} />
      </g>
      {txt > 0.01 ? (
        <g transform={`translate(540 520) scale(${txt})`}>
          <text y={-40} textAnchor="middle" fontFamily={ANTON} fontSize={110} letterSpacing={6} fill={C.cream}>COMMENT</text>
          {hum > 0.01 ? <text y={130} textAnchor="middle" fontFamily={ANTON} fontSize={180 * hum} letterSpacing={10} fill={C.gold} style={{filter: `drop-shadow(0 0 22px ${C.gold})`}}>“HUMAN”</text> : null}
        </g>
      ) : null}
      {dark > 0 ? <rect x={0} y={0} width={1080} height={1920} fill={CUT.scan} opacity={dark} /> : null}
    </g>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(10, ['But *edit* a song', 'and the spikes *blur*.', 'So Tidal only deletes', "the ones it's *sure*", 'are *fully AI*.'], SHOTS.base),
  ...wordCaps(11, ['*Fake songs*,', '*fake listeners*,', '*real money*.', 'And the only thing', 'fast enough', 'to catch an AI', 'is *another AI*.'], SHOTS.base),
  ...wordCaps(12, ['Comment *HUMAN*', "if you'd still pick", 'a *person*', 'over a machine.'], SHOTS.base),
];

const CUES: Cue[] = [
  [W10[1] - 3, 'lib/tracing-paper-match-cut-01', 0.45], // EDITED: the spikes blur
  [W10[9] + 44, 'lib/inventory-slot-soft-snap-01', 0.5], // the first fully-AI song drops into DELETE
  [W11[0] - 3, 'lib/cinematic-chapter-card-thump-01', 0.4], // fake songs (a series: steps up)
  [W11[2] - 3, 'lib/cinematic-chapter-card-thump-01', 0.4, 1.08], // fake listeners
  [W11[4] - 3, 'lib/coin-counter-count-batch-01', 0.45], // real money
  [W11[9] - 4, 'lib/loadout-card-slot-confirm-01', 0.5], // the AI box lands
  [W11[10] - 8, 'lib/pulse-laser-burst-01', 0.35], // it scans the stream
  [W11[17] - 1, 'lib/energy-blade-ignite-01', 0.55], // "another AI"
  [W12[1] - 3, 'lib/wide-product-reveal-swell-01', 0.4], // "HUMAN"
];

export const Block3: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          <Whip id="e4b3a" g={g} a={0} b={s11} first><Shot10 g={g} /></Whip>
          <Whip id="e4b3b" g={g} a={s11} b={s12}><Shot11 g={g} /></Whip>
          <Whip id="e4b3c" g={g} a={s12} b={end} last><Shot12 g={g} /></Whip>
        </svg>
      </AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK3_FRAMES = end;
