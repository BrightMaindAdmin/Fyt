// Ep05 block 0: the cold open (line 0). "AI has just found a crack in the lock that protects your messages. Using it would
// take more steps than there are atoms in the universe."
// Frame 0 is mid-action: phone with a padlock on screen, an amber crack already spreading (crack sound on frame 0), title
// band + dated source tag. "Using it…steps": the phone slides left, a wall of digits floods in (STEPS: ~300 digits);
// "atoms": a small amber block (ATOMS: ~80 digits). Flash of lines 9-10.
import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {Captions, Cap, Cue, FONT, lerp, Sfx} from '../Parts';
import {ANTON} from '../fonts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {BR, BrightBg, DigitBlock, inOut, Padlock, Phone, PHONE, TitleBand} from './kit';

export const SHOTS = shotsFrom(0, 0);
const {end} = SHOTS;
const W = wordsOf(0, SHOTS.base);
const CRACK = W[5], LOCK = W[8], MESSAGES = W[12], USING = W[13], STEPS = W[18], ATOMS = W[22], UNIVERSE = W[25];
const sp = (f: number, cfg = {damping: 12, stiffness: 220}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

const Screen: React.FC<{g: number}> = ({g}) => {
  const msg = (i: number, y: number, right: boolean, w: number) => {
    const s = sp(g - (MESSAGES - 10 + i * 4));
    return <rect key={i} x={right ? PHONE.sw - 30 - w : 30} y={y} width={w * Math.max(0.01, s)} height={54} rx={27} fill={right ? BR.amber : BR.soft} opacity={0.9} />;
  };
  return (
    <g>
      <text x={PHONE.sw / 2} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={BR.sub}>Messages</text>
      {msg(0, 120, false, 220)}{msg(1, 190, true, 180)}{msg(2, 650, false, 240)}{msg(3, 720, true, 160)}
    </g>
  );
};

const Scene: React.FC<{g: number}> = ({g}) => {
  const slide = lerp(g, USING - 4, USING + 14, 0, 1, inOut);
  const px = 540 - 330 * slide, py = 900 + 40 * slide, ps = 0.95 - 0.38 * slide;
  const crack = lerp(g, 0, CRACK + 8, 0.22, 1);
  const lockBump = g >= LOCK ? 1 + 0.06 * Math.exp(-(g - LOCK) / 5) : 1;
  const wall = lerp(g, STEPS - 8, ATOMS - 2, 0, 302, (t) => t * t);
  const wallIn = lerp(g, USING + 4, USING + 14, 0, 1);
  const atoms = lerp(g, ATOMS - 2, UNIVERSE + 6, 0, 81);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <Phone x={px} y={py} s={ps}>
          <Screen g={g} />
          <g transform={`translate(${PHONE.sw / 2} ${PHONE.sh / 2 + 30}) scale(${0.7 * lockBump})`}>
            <Padlock x={0} y={0} crack={crack} />
          </g>
        </Phone>
        {wallIn > 0 ? (
          <g opacity={wallIn}>
            <text x={455} y={520} fontFamily={ANTON} fontSize={60} letterSpacing={2} fill={BR.ink}>STEPS NEEDED</text>
            <DigitBlock x={455} y={580} n={302} shown={wall} per={20} size={31} col={BR.ink} hotN={10} />
            <text x={455} y={1150} fontFamily={FONT} fontWeight={700} fontSize={32} fill={BR.sub} opacity={wall > 290 ? 1 : 0}>a number about 300 digits long</text>
          </g>
        ) : null}
        {atoms > 0 ? (
          <g>
            <text x={455} y={1225} fontFamily={ANTON} fontSize={46} letterSpacing={2} fill={BR.amberD}>ATOMS IN THE UNIVERSE</text>
            <DigitBlock x={455} y={1278} n={81} shown={atoms} per={20} size={31} col={BR.amber} />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};

const CAPS: Cap[] = wordCaps(0, ['AI has just found', 'a *crack*', 'in the lock', 'that protects', 'your messages.', 'Using it would take', 'more *steps*', 'than there are', '*atoms*', 'in the universe.'], SHOTS.base);

const CUES: Cue[] = [
  [0, 'lib/armor-break-dry-crack-and-scrape-01', 0.8], // the crack is already spreading on frame 0
  [CRACK - 2, 'lib/armor-break-dry-crack-and-scrape-02', 0.6],
  [MESSAGES - 10, 'lib/phone-notification-pop-01', 0.45],
  [USING - 4, 'lib/short-zoom-out-whoosh-01', 0.5],
  [STEPS - 8, 'lib/coin-counter-count-batch-01', 0.5], // digits pour in
  [ATOMS - 2, 'lib/data-visualization-rising-accent-01', 0.5],
];

export const Block0: React.FC = () => {
  const g = useCurrentFrame();
  const out = lerp(g, end - 8, end, 1, 0);
  const bump = g >= CRACK ? 1 + 0.03 * Math.exp(-(g - CRACK) / 6) : 1;
  return (
    <AbsoluteFill>
      <BrightBg g={g} window={0.9 * (1 - lerp(g, USING - 4, USING + 8, 0, 1))} table={1 - lerp(g, ATOMS - 10, ATOMS + 4, 0, 1)} />
      <Scene g={g} />
      <AbsoluteFill><svg width={1080} height={1920}><TitleBand a="AI FOUND A CRACK" b="IN THE LOCK" tag="Anthropic research · 30 Nov 2026" o={out} bump={bump} /></svg></AbsoluteFill>
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK0_FRAMES = end;
