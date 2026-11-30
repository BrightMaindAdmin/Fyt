// Ep04 block 0: the cold open (line 0). "Tidal is about to delete 27 million songs. Almost nobody has ever played them.
// So who made them, and why?" (re-voiced 30 Nov 2026 so the first word is the news, not the date)
// One continuous scene. Frame 0: a tall generic music library fills the stage, every row "0 plays"; hook title + source
// tag on top, the 9 DEC chip and rows already being struck out (the first second decides: TikTok ep02 data, 30 Nov 2026);
// "delete": the deletions accelerate;
// a DELETED counter runs to 27,000,000. "Almost nobody… played": the list freezes, one row lifts, "0 PLAYS" in amber.
// "who": its artist field becomes "?"; "why": a big amber "?" pops.
import React from 'react';
import {AbsoluteFill, Easing, spring, useCurrentFrame} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {Background, C, Captions, Cap, Cue, FONT, lerp, Sfx} from '../Parts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {ROW_H, SongRow} from './kit';

export const SHOTS = shotsFrom(0, 0);
const {end} = SHOTS;
const W = wordsOf(0, SHOTS.base);
// "Tidal is about to delete 27 million songs. Almost nobody has ever played them. So who made them, and why?"
const DELETING = W[4], MILLION = W[6], ALMOST = W[8], WHO = W[15], WHY = W[19];
const sp = (f: number, cfg: {damping: number; stiffness?: number}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

const PX = 90, PW = 900, PTOP = 470, PBOT = 1400; // the library panel
const LIST_TOP = PTOP + 110;
const VISIBLE = Math.floor((PBOT - 120 - LIST_TOP) / ROW_H);

const Title: React.FC<{g: number}> = ({g}) => {
  const out = lerp(g, end - 8, end, 1, 0);
  return (
    <g transform="translate(540 250)" opacity={out}>
      <rect x={-490} y={-148} width={980} height={292} rx={30} fill={CUT.scan} opacity={0.78} />
      <text y={-34} textAnchor="middle" fontFamily={ANTON} fontSize={110} letterSpacing={3} fill={C.gold}>27M SONGS</text>
      <text y={64} textAnchor="middle" fontFamily={ANTON} fontSize={92} letterSpacing={4} fill={C.cream}>NOBODY PLAYED</text>
      <text y={118} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={30} letterSpacing={2} fill={C.dim}>Tidal announcement · 24 Nov 2026</text>
    </g>
  );
};

// deletions: none before "deleting", then accelerating; frozen once the camera picks a row ("Almost nobody...")
const FREEZE = ALMOST - 4;
const del = (g: number) => {
  const d = Math.max(0, Math.min(g, FREEZE) - DELETING);
  return 0.5 + 0.03 * Math.min(g, FREEZE) + 0.012 * Math.pow(d, 1.75); // already deleting on frame 0 (TikTok data: viewers decide in 1 s), accelerating on "delete"
};

const Scene: React.FC<{g: number}> = ({g}) => {
  const s = del(g);
  const pick = Math.ceil(s) + 3; // the row that gets singled out (fully on screen when the list freezes)
  const focus = lerp(g, FREEZE, FREEZE + 12, 0, 1, Easing.inOut(Easing.cubic));
  const chip = 1; // the date is on screen from frame 0 (no longer spoken)
  const count = lerp(g, 0, MILLION + 14, 0.02, 1, Easing.in(Easing.quad));
  const q = sp(g - (WHY - 3), {damping: 10, stiffness: 240});
  const drift = 1 + 0.0004 * g;
  const rows: React.ReactNode[] = [];
  for (let k = Math.max(0, Math.floor(s) - 1); k < Math.floor(s) + VISIBLE + 2; k++) {
    const out = Math.min(1, Math.max(0, s - k)); // 1 = gone
    const y = LIST_TOP + (k - s) * ROW_H + (out > 0 ? 0 : 0);
    if (y < LIST_TOP - ROW_H || y > PBOT - 130) continue;
    const isPick = k === pick;
    const dim = isPick ? 1 : 1 - 0.7 * focus;
    const lift = isPick ? focus : 0;
    rows.push(
      <g key={k} transform={`translate(${-out * 260 + (isPick ? 0 : 0)} 0) translate(540 ${y + 43}) scale(${1 + 0.05 * lift}) translate(-540 ${-(y + 43)})`} opacity={(1 - out) * dim}>
        <SongRow x={PX + 30} y={y} w={PW - 60} k={k} hi={isPick && focus > 0.5 ? 1 : 0} strike={Math.min(1, out * 3)} artist={isPick && g >= WHO - 2 ? '???' : undefined} />
      </g>,
    );
  }
  const pickY = LIST_TOP + (pick - s) * ROW_H;
  return (
    <g transform={`translate(540 935) scale(${drift}) translate(-540 -935)`}>
      <rect x={PX} y={PTOP} width={PW} height={PBOT - PTOP} rx={34} fill={CUT.scan} stroke={C.cream} strokeWidth={4} />
      <text x={PX + 40} y={PTOP + 72} fontFamily={FONT} fontWeight={700} fontSize={36} letterSpacing={6} fill={C.cream}>LIBRARY</text>
      <clipPath id="b0list"><rect x={PX + 10} y={LIST_TOP - 6} width={PW - 20} height={PBOT - 130 - LIST_TOP + 6} /></clipPath>
      <g clipPath="url(#b0list)">{rows}</g>
      {/* date chip */}
      {chip > 0.01 ? (
        <g transform={`translate(${PX + PW - 130} ${PTOP + 58}) scale(${chip})`}>
          <rect x={-100} y={-38} width={200} height={76} rx={18} fill={C.gold} />
          <text y={16} textAnchor="middle" fontFamily={ANTON} fontSize={46} letterSpacing={3} fill={CUT.scan}>9 DEC</text>
        </g>
      ) : null}
      {/* deleted counter */}
      <g transform={`translate(540 ${PBOT - 62})`}>
        <text textAnchor="middle" y={16} fontFamily={ANTON} fontSize={60} letterSpacing={2} fill={C.cream}>
          <tspan fill={C.red}>DELETED </tspan>{count >= 1 ? '27,000,000' : Math.floor(2.7e7 * count * count).toLocaleString('en-GB')}
        </text>
      </g>
      {q > 0.01 ? (
        <text x={540} y={pickY - 60} textAnchor="middle" fontFamily={ANTON} fontSize={300 * q} fill={C.gold} style={{filter: `drop-shadow(0 0 22px ${C.gold})`}}>?</text>
      ) : null}
    </g>
  );
};

const CAPS: Cap[] = wordCaps(0, ['Tidal is about', 'to *delete*', '*27 million* songs.', 'Almost *nobody*', 'has ever played them.', 'So *who* made them,', 'and *why*?'], SHOTS.base);

// sound pass (lean: one sound per moment; Lumina library only)
const CUES: Cue[] = [
  [0, 'lib/tracing-paper-swipe-left-01', 0.55], // frame 0: a row is already being deleted
  [DELETING, 'lib/brushed-metal-title-rise-01', 0.45], // deletions accelerate to 27M
  [ALMOST - 4, 'lib/scanner-focus-acquired-01', 0.5], // the list freezes on one row
  [WHY - 3, 'lib/menu-confirm-pluck-01', 0.5], // the "?"
];

export const Block0: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill><svg width={1080} height={1920}><Scene g={g} /><Title g={g} /></svg></AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK0_FRAMES = end;
