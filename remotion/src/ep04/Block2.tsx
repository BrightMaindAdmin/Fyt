// Ep04 block 2: lines 6-9, how to catch it (the fingerprint).
// 6 "So how do you catch a fake song that sounds real?" Two song cards, MADE BY A PERSON / MADE BY AI, identical
//   waveforms playing in sync; a speaker between them; a big "?".
// 7 "You open it up." Push onto the AI card; the scan band rips its waveform open (amber edges, dark inside).
// 8 "AI music tools build the sound in steps, stretching it bigger each time." Inside: a ladder of four stages; a coarse
//   wave doubles in length at each step (blocky to smooth), each step stamping faint, evenly spaced ticks.
// 9 "Every stretch leaves faint, evenly spaced spikes. No ear can hear them. A detector can." The spectrum (matches the
//   thumbnail): noise floor, then four evenly spaced amber spikes with spacing ticks, callout 1; a muted speaker,
//   "TOO FAINT TO HEAR"; a scan line sweeps and locks on each spike; AI-MADE: DETECTED.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {Background, C, Callout, Captions, Cap, Cue, FONT, lerp, Sfx, shakeAt} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {Spectrum, spikeX, Waveform, Whip} from './kit';

export const SHOTS = shotsFrom(6, 9);
const {s7, s8, s9, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W6 = w(6), W7 = w(7), W8 = w(8), W9 = w(9);
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const inOut = Easing.inOut(Easing.cubic);

// ---------- shots 6-7: two songs that sound the same; open the AI one
const Speaker: React.FC<{x: number; y: number; s?: number; muted?: number; t?: number}> = ({x, y, s = 1, muted = 0, t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -40 -18 h 22 l 30 -26 v 88 l -30 -26 h -22 Z" fill={C.cream} />
    {muted < 0.5 ? [0, 1, 2].map((k) => (
      <path key={k} d={`M ${22 + k * 16} ${-22 - k * 8} q ${14 + k * 6} ${22 + k * 8} 0 ${44 + k * 16}`} fill="none" stroke={C.cream} strokeWidth={5} strokeLinecap="round"
        opacity={0.4 + 0.6 * Math.max(0, Math.sin(t * 0.3 - k))} />
    )) : (
      <g stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={muted}><line x1={26} y1={-20} x2={62} y2={16} /><line x1={62} y1={-20} x2={26} y2={16} /></g>
    )}
  </g>
);
const SongCard: React.FC<{x: number; y: number; label: string; g: number; open?: number; hi?: number}> = ({x, y, label, g, open = 0, hi = 0}) => {
  const half = 70 * open;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-210} y={-250} width={420} height={500} rx={30} fill={CUT.teal} stroke={hi > 0.5 ? C.gold : C.cream} strokeWidth={4} />
      <rect x={-170} y={-210} width={340} height={210} rx={18} fill={CUT.scan} />
      <Waveform x={-150} y={-105} w={300} h={150} n={15} seed={5} t={g} />
      <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill={C.cream}>Midnight Drive</text>
      <text y={100} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={26} fill={C.dim}>3:12</text>
      <rect x={-170} y={140} width={340} height={70} rx={35} fill={hi > 0.5 ? C.gold : CUT.scan} stroke={hi > 0.5 ? C.gold : C.mid} strokeWidth={3} />
      <text y={186} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={3} fill={hi > 0.5 ? CUT.scan : C.cream}>{label}</text>
      {half > 0.5 ? (
        <g>
          <clipPath id="b2band"><rect x={-170} y={-105 - half} width={340} height={2 * half} /></clipPath>
          <g clipPath="url(#b2band)">
            <rect x={-170} y={-210} width={340} height={210} fill="#020d0f" />
            {Array.from({length: 4}, (_, k) => <line key={k} x1={-120 + k * 80} x2={-120 + k * 80} y1={-105 + 60} y2={-105 - 60 * open} stroke={C.gold} strokeWidth={6} strokeLinecap="round" />)}
          </g>
          {open < 0.999 ? [-105 - half, -105 + half].map((yy, k) => <line key={k} x1={-200} x2={200} y1={yy} y2={yy} stroke={C.gold} strokeWidth={4} />) : null}
        </g>
      ) : null}
    </g>
  );
};
const Shots67: React.FC<{g: number}> = ({g}) => {
  const inL = sp(g - 2, {damping: 14, stiffness: 220});
  const inR = sp(g - 6, {damping: 14, stiffness: 220});
  const q = sp(g - (W6[10] - 3), {damping: 10, stiffness: 240}) * (1 - lerp(g, s7, s7 + 6, 0, 1));
  const push = lerp(g, s7 - 2, W7[1] + 4, 0, 1, inOut); // onto the AI card
  const open = lerp(g, W7[1] - 2, W7[3] + 6, 0, 1, Easing.out(Easing.cubic));
  const dive = lerp(g, s8 - 8, s8 + 2, 0, 1, Easing.in(Easing.cubic)); // fall into the opened band
  const k = (1 + 0.6 * push) * (1 + 5 * dive);
  const fx = 540 + 230 * push, fy = 860 - 150 * push; // focus the waveform, keep the card clear of the captions
  const sh = shakeAt(g, W7[1] + 2, 5, 10);
  return (
    <g opacity={1 - Math.max(0, dive - 0.6) * 2.5}>
      <g transform={`translate(${540 + sh[0]} ${860 - 140 * push + sh[1]}) scale(${k}) translate(${-fx} ${-fy})`}>
        <g transform={`translate(310 860) scale(${inL}) translate(-310 -860)`} opacity={1 - push * 0.8}><SongCard x={310} y={860} label="MADE BY A PERSON" g={g} /></g>
        <g opacity={inR}><SongCard x={770} y={860} label="MADE BY AI" g={g} open={open} hi={push > 0.5 ? 1 : 0} /></g>
        <g opacity={1 - push}><Speaker x={540} y={1220} s={1.2} t={g} /></g>
        <text x={540} y={1305} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={4} fill={C.dim} opacity={1 - push}>SOUNDS IDENTICAL</text>
      </g>
      {q > 0.01 ? <text x={540} y={560} textAnchor="middle" fontFamily={ANTON} fontSize={240 * q} fill={C.gold} style={{filter: `drop-shadow(0 0 20px ${C.gold})`}}>?</text> : null}
    </g>
  );
};

// ---------- shot 8: the stretching ladder
const STAGES = 4;
const blocky = (u: number, res: number, seed: number) => {
  const i = Math.floor(u * res);
  const h = Math.sin((i + seed) * 12.9898) * 43758.5453;
  const v = h - Math.floor(h);
  return 0.25 + 0.75 * v * (0.6 + 0.4 * Math.sin(u * 9));
};
const Shot8: React.FC<{g: number}> = ({g}) => {
  const L = g - s8;
  const inP = lerp(g, s8, s8 + 10, 0, 1);
  // step 1 is there on the cut; the later steps stretch out through "in steps, stretching it bigger each time"
  const stage = (k: number) => (k === 0 ? lerp(g, s8, s8 + 8, 0, 1) : lerp(g, W8[3] - 6 + k * 18, W8[3] + 10 + k * 18 + (W8[8] - W8[3]) * 0.4, 0, 1, inOut));
  return (
    <g opacity={inP} transform={`translate(540 900) scale(${0.92 + 0.08 * inP + 0.0006 * L}) translate(-540 -900)`}>
      <text x={540} y={450} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} letterSpacing={6} fill={C.cream}>HOW AN AI BUILDS A SONG</text>
      {Array.from({length: STAGES}, (_, k) => {
        const p = stage(k);
        if (p <= 0) return null;
        const y = 600 + k * 210;
        const full = 160 * Math.pow(2, k) * (900 / (160 * 8));
        const wid = (k === 0 ? full : full / 2 + (full / 2) * p);
        const res = 6 * Math.pow(2, k);
        const bars = Math.round(10 * Math.pow(1.8, k));
        const x0 = 540 - wid / 2;
        const ticks = Math.round(res / 2);
        return (
          <g key={k} opacity={Math.min(1, p * 2)}>
            <text x={90} y={y - 60} fontFamily={FONT} fontWeight={700} fontSize={32} letterSpacing={4} fill={C.cream}>STEP {k + 1}</text>
            {k > 0 ? <text x={990} y={y - 60} textAnchor="end" fontFamily={ANTON} fontSize={56} fill={C.gold}>×2</text> : null}
            {/* faint, evenly spaced ticks: the stamp each stretch leaves */}
            {Array.from({length: ticks + 1}, (_, t) => (
              <line key={t} x1={x0 + (wid * t) / ticks} x2={x0 + (wid * t) / ticks} y1={y - 70} y2={y + 70} stroke={C.gold} strokeWidth={2} opacity={0.22} />
            ))}
            {Array.from({length: bars}, (_, b) => {
              const u = (b + 0.5) / bars;
              const hh = 120 * blocky(u, res, k * 7 + 3);
              const bw = Math.max(3, (wid / bars) * 0.55);
              return <rect key={b} x={x0 + u * wid - bw / 2} y={y - hh / 2} width={bw} height={hh} rx={bw / 2} fill={C.cream} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

// ---------- shot 9: the fingerprint
const SP = {x: 540, y: 960, w: 920, h: 640, n: 4};
const Shot9: React.FC<{g: number}> = ({g}) => {
  const L = g - s9;
  const inP = sp(L, {damping: 16, stiffness: 200});
  const spikes = lerp(g, W9[4] - 6, W9[6] + 6, 0, 1, Easing.out(Easing.back(1.4)));
  const ticks = lerp(g, W9[5], W9[6] + 8, 0, 1);
  const muted = lerp(g, W9[7] - 2, W9[8] + 4, 0, 1);
  const scan = lerp(g, W9[13] - 6, W9[14] + 14, 0, 1, (x) => x);
  const locked = g < W9[13] - 6 ? 0 : SP.n * Math.min(1, Math.max(0, (scan * (SP.n + 0.5) - 0.75) / SP.n)) + (scan > 0 ? 0.999 : 0);
  const verdict = sp(g - (W9[14] + 10), {damping: 11, stiffness: 240});
  return (
    <g>
      <g transform={`translate(540 ${SP.y}) scale(${inP}) translate(-540 ${-SP.y})`}>
        <rect x={SP.x - SP.w / 2 - 8} y={SP.y - SP.h / 2 - 8} width={SP.w + 16} height={SP.h + 16} rx={10} fill="none" stroke={C.gold} strokeWidth={5} />
        <Spectrum x={SP.x} y={SP.y} w={SP.w} h={SP.h} n={SP.n} spikes={spikes} ticks={ticks} t={g} scanX={scan > 0 && scan < 1 ? scan : null} locked={Math.floor(locked)} />
        <text x={SP.x - SP.w / 2 + 24} y={SP.y + SP.h / 2 - 26} fontFamily={FONT} fontWeight={600} fontSize={26} fill={C.dim}>low pitch</text>
        <text x={SP.x + SP.w / 2 - 24} y={SP.y + SP.h / 2 - 26} textAnchor="end" fontFamily={FONT} fontWeight={600} fontSize={26} fill={C.dim}>high pitch</text>
      </g>
      <Callout p={lerp(g, W9[6] - 2, W9[6] + 16, 0, 1) * (1 - lerp(g, W9[13] - 10, W9[13] - 4, 0, 1))} n={1} at={[spikeX(SP.x, SP.w, SP.n, 1), SP.y - SP.h / 2 + 160]} to={[560, 560]} text="The fingerprint" typed />
      {muted > 0.01 ? (
        <g opacity={muted * (1 - lerp(g, W9[12] - 4, W9[12] + 4, 0, 1))}>
          <Speaker x={160} y={500} s={0.9} muted={1} />
          <text x={240} y={512} fontFamily={ANTON} fontSize={52} letterSpacing={2} fill={C.cream}>TOO FAINT TO HEAR</text>
        </g>
      ) : null}
      {verdict > 0.01 ? (
        <g transform={`translate(540 500) scale(${verdict})`}>
          <rect x={-330} y={-58} width={660} height={116} rx={24} fill={C.gold} />
          <text y={20} textAnchor="middle" fontFamily={ANTON} fontSize={60} letterSpacing={3} fill={CUT.scan}>AI-MADE: DETECTED</text>
        </g>
      ) : null}
    </g>
  );
};

const CAPS: Cap[] = [
  ...wordCaps(6, ['So how do you catch', 'a *fake song*', 'that *sounds real*?'], SHOTS.base),
  ...wordCaps(7, ['You *open it up*.'], SHOTS.base),
  ...wordCaps(8, ['AI music tools', 'build the sound', '*in steps*,', 'stretching it', '*bigger each time*.'], SHOTS.base),
  ...wordCaps(9, ['Every stretch leaves', 'faint, *evenly spaced*', '*spikes*.', 'No ear', 'can hear them.', 'A *detector* can.'], SHOTS.base),
];

const CUES: Cue[] = [
  [W6[10] - 3, 'lib/menu-confirm-pluck-01', 0.45, 0.85], // "?" (callback to the cold open, lower)
  [W7[1] - 2, 'lib/brushed-metal-panel-reveal-01', 0.65], // the scan band rips it open
  [s8 - 8, 'lib/short-zoom-out-whoosh-01', 0.45, 1.2], // dive into the band
  [W8[3] - 6, 'lib/data-visualization-rising-accent-01', 0.5], // the steps stretch out
  [W9[4] - 6, 'lib/glass-edge-title-rise-01', 0.5], // the spikes rise
  [W9[13] - 6, 'lib/scanner-partial-detection-01', 0.5], // the detector sweeps
  [W9[14] + 10, 'lib/clean-title-reveal-with-soft-hit-01', 0.45], // AI-MADE: DETECTED
];

export const Block2: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill>
        <svg width={1080} height={1920}>
          {g < s8 + 4 ? <Shots67 g={g} /> : null}
          {g >= s8 - 2 && g < s9 + 4 ? <Whip id="e4b2a" g={g} a={s8} b={s9} first><Shot8 g={g} /></Whip> : null}
          <Whip id="e4b2b" g={g} a={s9} b={end} last><Shot9 g={g} /></Whip>
        </svg>
      </AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK2_FRAMES = end;
