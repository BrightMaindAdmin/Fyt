// Eve ad sound: music bed (ducked under the voice, lifting on the end card) and SFX cues on exact frames.
// Every cue is derived from the same constants the picture uses, so a re-voice moves the sound with it.
// ids: "lib/<id>-0N" = Lumina renders in public/ads-eve/sfx/lib/audio; "el/<name>" = ads/eve/sfx_gen.py output.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {VO_LINES} from './vo';
import {SO_DOES_HE} from './Opening';
import {R_GARDEN, R_MARKET, W_TOMATO, W_MARKET} from './Lives';
import {APART_START} from './Apart';
import {B_AT, C_AT, EVE_START} from './EveBlock';
import {END_AT, AD_TOTAL, TOGETHER_START} from './Together';

const SFX_GAIN = 0.45;
type Cue = [number, string, number] | [number, string, number, number];
const src = (id: string) => (id.startsWith('el/') ? staticFile(`ads-eve/sfx/${id}.mp3`) : staticFile(`ads-eve/sfx/lib/audio/${id.slice(4)}.wav`));
const r = Math.round;
const w = (n: number, i: number) => r(VO_LINES[n].words[i]);

const POP = 'lib/soft-touch-acknowledgement-01';
const POP2 = 'lib/soft-touch-acknowledgement-02';
const WIPE = 'lib/soft-air-page-wipe-01';
const WIPE2 = 'lib/soft-air-page-wipe-02';
const SWISH = 'lib/soft-air-match-cut-01';
const REVEAL = 'lib/clean-title-reveal-with-soft-hit-01';
const TICK = 'lib/settings-subtab-porcelain-tip-01';

// card swipes in the phone: same schedule as EveBlock's SceneB
const swipes: number[] = [];
for (let t = B_AT + 4, k = 0; t < w(5, 5) - 2; k++) { swipes.push(t); t += k < 2 ? 14 : k < 4 ? 9 : 6; }

const CUES: Cue[] = [
  // opening: two pours, two captions
  [8, 'el/pour', 0.55], [8, POP, 0.5],
  [SO_DOES_HE + 2, 'el/pour', 0.5, 1.04], [SO_DOES_HE - 3, POP2, 0.5],
  // lives: pushes, ambiences, keyword chips
  [R_GARDEN, WIPE, 0.6], [R_GARDEN + 2, 'el/garden', 0.45], [R_GARDEN + 18, 'lib/house-sparrow-contact-call-02', 0.5],
  [R_MARKET, WIPE2, 0.6], [R_MARKET + 2, 'el/market', 0.35],
  [W_TOMATO, WIPE, 0.6], [W_MARKET, WIPE2, 0.6], [W_MARKET + 2, 'el/market', 0.3, 0.97],
  ...[R_GARDEN + 8, w(1, 4), w(1, 7), w(2, 1), w(2, 3), w(2, 8)].map((f, i) => [f, i % 2 ? POP2 : POP, 0.45] as Cue),
  // apart: panels part, captions, the five-mile label
  [APART_START - 1, SWISH, 0.7, 0.8], [w(3, 0), POP, 0.45], [w(3, 2), POP2, 0.5], [w(3, 3), POP, 0.45],
  // eve: logo reveal, phone swipes, ring, profiles, the introduction
  [EVE_START + 2, REVEAL, 0.75],
  [B_AT, WIPE2, 0.55], [w(5, 0), POP, 0.4], [w(5, 2), POP2, 0.4],
  ...swipes.map((f, i) => [f + 1, SWISH, 0.35, 1 + (i % 3) * 0.06] as Cue),
  [w(5, 6), 'el/ring', 0.45], [w(5, 5), POP, 0.4],
  [C_AT, WIPE, 0.55], [w(6, 3) - 4, POP, 0.4], [w(6, 3) + 2, POP2, 0.35], [w(6, 3) + 8, POP, 0.35],
  [w(6, 5), POP2, 0.4], [w(6, 8) + 14, POP, 0.5], [w(6, 10) + 10, TICK, 0.7],
  // together: café, clink, end card
  [TOGETHER_START + 1, WIPE2, 0.55], [w(7, 2) - 6, POP, 0.45],
  [w(7, 4), 'el/clink', 0.8], [w(7, 4) + 1, TICK, 0.5],
  [END_AT, WIPE, 0.6], [END_AT + 6, REVEAL, 0.7], [w(9, 0) - 2, POP2, 0.55],
];

// music: ~under the voice while she speaks, up a little between lines, lifts on the end card, fades by 45s
const speak = VO_LINES.map((l) => [l.t0 - 3, l.t1 + 3] as [number, number]);
const LAST = VO_LINES[VO_LINES.length - 1].t1;
const musicVol = (f: number) => {
  let d = Infinity;
  for (const [a, b] of speak) d = Math.min(d, f < a ? a - f : f > b ? f - b : 0);
  // bed is -18.4 LUFS, voice -16.7: 0.17 sits ~17 dB under speech, 0.34 ~11 dB in gaps
  const under = 0.17, gap = 0.34;
  let v = under + (gap - under) * Math.min(1, d / 6);
  if (f > LAST) v = gap + (0.7 - gap) * Math.min(1, (f - LAST) / 24);
  return v * Math.min(1, f / 6, Math.max(0, (AD_TOTAL - f) / 36));
};

// from: the frame a cut-down starts at. Earlier cues are dropped and the music fades in over 0.4s.
export const EveSound: React.FC<{from?: number}> = ({from = 0}) => (
  <>
    <Audio src={staticFile('ads-eve/vo.mp3')} />
    {/* Remotion passes the frame counted from where this cut starts: add `from` to get the full ad's frame */}
    <Audio src={staticFile('ads-eve/music.mp3')} volume={(f) => musicVol(f + from) * (from ? Math.min(1, f / 12) : 1)} />
    {CUES.filter(([f]) => f >= from).map(([f, id, v, rate = 1], i) => (
      <Sequence key={i} from={Math.max(0, r(f))} durationInFrames={160}><Audio src={src(id)} volume={v * SFX_GAIN} playbackRate={rate} /></Sequence>
    ))}
  </>
);

export const CUE_COUNT = CUES.length;
