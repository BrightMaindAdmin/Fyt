// Ep06 block 3: consequences 5 (evolution, 2D) and 6 (the galaxy), then the payoff and the loop. Shots 11-18.
// 11 tree of copies. 12 tiny errors; one skips its safety check and its branch copies faster. 13 mutants take over.
// 14 pull out to the galaxy, 🤯 → 6. 15 amber wave fills the galaxy, counter, blink. 16 other civilisations' waves;
// dive home, ghost robots. 17 ghosts gone, "?". 18 our swarm launches; cut to the opening swarm, eyes go out → loop.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Captions, Cap, Cue, Sfx} from '../Parts';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {shotsFrom, wordCaps, wordsOf} from './timing';
import {BG, clamp01, rnd, smooth} from './kit3d';
import {EarthLaunch, GALAXY_ORIGINS, GalaxyScene} from './scenes';
import {SwarmScene} from './swarm';
import {GhostIcon, RobotIcon, TREE_ROWS, treeX} from './flat';
import {NumberStamp, Rail, SourceTag, sp, Vignette} from './overlay';

export const SHOTS = shotsFrom(11, 18);
const {s12, s13, s14, s15, s16, s17, s18, end} = SHOTS;
const w = (n: number) => wordsOf(n, SHOTS.base);
const W11 = w(11), W12 = w(12), W13 = w(13), W14 = w(14), W15 = w(15), W16 = w(16), W17 = w(17), W18 = w(18);
const FIVE = W11[0], EVOLVE = W11[4];
const EVERY = W12[0], ERRORS = W12[4], SKIPS = W12[8], SAFETY = W12[10], COPIES = W12[12];
const STUDY = W13[1], MUTANT = W13[3], EATING = W13[8];
const SIX = W14[0];
const SPREAD = W15[5], GALAXY = W15[9], YEARS = W15[13], BLINK = W15[20];
const ANYONE = W16[2], ANYWHERE = W16[3], BUILT = W16[5], THEIR = W16[7], ALREADY = W16[10];
const ARENT = W17[1], WHY = W17[5];
const OR = W18[4], STOPS = W18[7], OURS = W18[12];

const CAPS: Cap[] = [
  ...wordCaps(11, ['*Five.*', 'They start', 'to *evolve.*'], SHOTS.base),
  ...wordCaps(12, ['Every copy has', 'tiny *errors.*', 'A robot that', 'skips a *safety check*', 'copies *faster.*'], SHOTS.base),
  ...wordCaps(13, ['One study found', '*mutant* robots', 'could end up', '*eating* the originals.'], SHOTS.base),
  ...wordCaps(14, ['*Six.*', 'And this is', 'the *big one.*'], SHOTS.base),
  ...wordCaps(15, ['Robots that', 'copy themselves', 'could spread across', 'the whole *galaxy*', 'in a few', '*million years.*', 'For a galaxy,', "that's a *blink.*"], SHOTS.base),
  ...wordCaps(16, ['So if *anyone,*', '*anywhere,*', 'ever built them,', 'their robots', 'should already', '*be here.*'], SHOTS.base),
  ...wordCaps(17, ["They *aren't.*", 'And *nobody knows*', 'why.'], SHOTS.base),
  ...wordCaps(18, ["Maybe we're", 'the *first.*', 'Or maybe something', '*stops* every', 'robot swarm.', '*Including ours.*'], SHOTS.base),
];

// ---------- shots 11-13: the tree
const MUT = 5; // the gen-3 robot that skips its safety check
const GEN_AT = [-99, 12, 24, 36];
const VARIANT = ['#E8F3EE', '#DCEBE4', '#EDE6D3', '#D6E6EA', '#E3EEDD', '#E8F3EE', '#E0E6EE', '#EAE4D8'];
const MUT_KIDS = [0, 1, 2, 3].map((k) => ({x: treeX(3, MUT) + (k - 1.5) * 92, at: COPIES - 2 + k * 4}));
const SLOW_KIDS = [{x: treeX(3, 4), at: COPIES + 12}, {x: treeX(3, 6), at: COPIES + 12}];
// originals the mutants take over, nearest first
const VICTIMS = [
  ...[0, 1, 2, 3, 4, 6, 7].map((k) => ({x: treeX(3, k), y: TREE_ROWS[3]})),
  ...SLOW_KIDS.map((c) => ({x: c.x, y: TREE_ROWS[4]})),
].sort((a, b) => Math.abs(a.x - treeX(3, MUT)) - Math.abs(b.x - treeX(3, MUT)));

const TreeShot: React.FC<{g: number}> = ({g}) => {
  // camera: whole tree → push into the mutant's row → pull back for the takeover
  const push = smooth((g - EVERY) / 30) * (1 - smooth((g - STUDY + 4) / 26));
  const sc = 1.05 + 0.7 * push + 0.2 * smooth((g - STUDY) / 26) + 0.0004 * g;
  const fx = 540 + (treeX(3, MUT) - 80 - 540) * push, fy = 900 + (1230 - 900) * push + 240 * smooth((g - STUDY) / 26) * (1 - push);
  const cam = `translate(540 900) scale(${sc}) translate(${-fx} ${-fy})`;
  const genS = (gen: number) => [1.0, 0.85, 0.72, 0.62, 0.55][gen];
  const appear = (at: number) => sp(g - at, {damping: 10, stiffness: 240});
  const isMut = g >= SKIPS;
  const lines: React.ReactNode[] = [];
  const icons: React.ReactNode[] = [];
  for (let gen = 0; gen <= 3; gen++) {
    for (let k = 0; k < 2 ** gen; k++) {
      const a = gen === 0 ? 1 : appear(GEN_AT[gen] + k * 1.5);
      if (a < 0.01) continue;
      const x = treeX(gen, k), y = TREE_ROWS[gen];
      if (gen > 0) {
        const px = treeX(gen - 1, k >> 1), py = TREE_ROWS[gen - 1];
        const mutLine = gen === 3 && k === MUT && isMut;
        lines.push(<line key={`l${gen}-${k}`} x1={px} y1={py + 30} x2={px + (x - px) * a} y2={py + 30 + (y - 30 - py - 30) * a} stroke={mutLine ? CUT.amber : CUT.mid} strokeWidth={5} />);
      }
      const victim = gen === 3 && k !== MUT ? VICTIMS.findIndex((v) => v.x === x && v.y === y) : -1;
      const eatenAt = victim >= 0 ? EATING - 4 + victim * 4.5 + 7 : 1e9;
      if (g >= eatenAt) continue;
      const col = gen === 3 && k === MUT && isMut ? CUT.amber : g >= EVOLVE && gen === 3 ? VARIANT[k] : CUT.bone;
      const pulse = gen === 3 && k === MUT && g >= MUTANT ? 1 + 0.08 * Math.max(0, Math.sin((g - MUTANT) / 3)) : 1;
      icons.push(<RobotIcon key={`r${gen}-${k}`} x={x} y={y} s={genS(gen) * a * pulse} col={col} missing={gen === 3 && k === MUT && isMut} />);
    }
  }
  // error glints on each new copy
  const glints = g >= ERRORS - 2 && g < ERRORS + 22 ? [...Array(8)].map((_, k) => {
    const o = Math.sin(Math.PI * clamp01((g - ERRORS + 2 - k * 1.2) / 12));
    return <text key={`e${k}`} x={treeX(3, k) + 34} y={TREE_ROWS[3] - 34} fontFamily={ANTON} fontSize={34} fill={CUT.bone} opacity={o}>≠</text>;
  }) : null;
  // the safety part flies off the mutant; a struck-through chip names it
  const fly = clamp01((g - SKIPS) / 16);
  const mx = treeX(3, MUT), my = TREE_ROWS[3];
  const chip = sp(g - SAFETY + 2, {damping: 11, stiffness: 240});
  // kids: mutant's 4 fast (amber), neighbours' 1 slow (bone)
  const kid = (x: number, at: number, mut: boolean, key: string) => {
    const a = appear(at);
    if (a < 0.01) return null;
    const isVictim = !mut ? VICTIMS.findIndex((v) => v.x === x && v.y === TREE_ROWS[4]) : -1;
    if (!mut && g >= EATING - 4 + isVictim * 4.5 + 7) return null;
    const px = treeX(3, mut ? MUT : x === SLOW_KIDS[0].x ? 4 : 6);
    return (
      <g key={key}>
        <line x1={px} y1={TREE_ROWS[3] + 30} x2={px + (x - px) * a} y2={TREE_ROWS[3] + 30 + (TREE_ROWS[4] - 60 - TREE_ROWS[3]) * a} stroke={mut ? CUT.amber : CUT.mid} strokeWidth={5} />
        <RobotIcon x={x} y={TREE_ROWS[4]} s={0.5 * a} col={mut ? CUT.amber : CUT.bone} missing={mut} />
      </g>
    );
  };
  // takeover: amber clones jump from the mutant onto each original in turn and stay
  const jumpers = VICTIMS.map((v, i) => {
    const t0 = EATING - 4 + i * 4.5;
    const u = clamp01((g - t0) / 7);
    if (g < t0) return null;
    const x = mx + (v.x - mx) * smooth(u), y = my + (v.y - my) * smooth(u) - 90 * Math.sin(Math.PI * u);
    const land = u >= 1 ? 1 + 0.25 * Math.exp(-(g - t0 - 7) / 4) : 0.9;
    return <RobotIcon key={`j${i}`} x={x} y={y} s={(v.y === TREE_ROWS[4] ? 0.5 : 0.56) * land} col={CUT.amber} missing />;
  });
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, ${CUT.teal} 0%, ${CUT.page} 60%, #021012 100%)`}}>
      <svg width={1080} height={1920}>
        <g transform={cam}>
          {lines}
          {icons}
          {MUT_KIDS.map((c, i) => kid(c.x, c.at, true, `m${i}`))}
          {SLOW_KIDS.map((c, i) => kid(c.x, c.at, false, `s${i}`))}
          {jumpers}
          {glints}
          {g >= SKIPS && fly < 1 ? <rect x={mx - 8 + 60 * fly} y={my - 46 * 0.56 - 160 * fly} width={16} height={9} rx={2} fill={CUT.sand} stroke="#04191C" strokeWidth={2} transform={`rotate(${200 * fly} ${mx + 60 * fly} ${my - 26 - 160 * fly})`} /> : null}
          {chip > 0.01 && g < STUDY ? (
            <g transform={`translate(${mx - 20} ${my - 120}) scale(${chip})`}>
              <rect x={-120} y={-34} width={240} height={52} rx={10} fill="#04191C" stroke={CUT.bone} strokeWidth={3} />
              <text x={0} y={6} textAnchor="middle" fontFamily={ANTON} fontSize={34} letterSpacing={2} fill={CUT.bone}>SAFETY CHECK</text>
              <line x1={-108} y1={-6} x2={108 * (2 * clamp01((g - SAFETY - 4) / 8) - 1)} y2={-6} stroke={CUT.amber} strokeWidth={6} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
      </svg>
      {/* soft fade under the countdown rail so zoomed rows don't collide with it */}
      <AbsoluteFill style={{background: `linear-gradient(${CUT.page} 0px, ${CUT.page} 250px, rgba(7,42,47,0) 380px)`}} />
    </AbsoluteFill>
  );
};

// ---------- 3D
const Scene3D: React.FC<{g: number}> = ({g}) => {
  if (g < s14) return null;
  if (g < s15) {
    const t = g - s14;
    const k = smooth((t - 2) / 48);
    return <GalaxyScene t={t} d={22 * Math.pow(3900 / 22, k)} lookK={smooth((t - 10) / 44)} system={1 - smooth((t - 8) / 18)} />;
  }
  if (g < s16) {
    const t = g - s15;
    const wave = 2300 * Math.pow(smooth((g - SPREAD + 4) / (YEARS + 8 - SPREAD)), 1.2);
    return <GalaxyScene t={t + 72} d={3900 - 1.4 * t} lookK={1} wave={wave} />;
  }
  if (g < s17) {
    const t = g - s16;
    const others = GALAXY_ORIGINS.map((o, i) => {
      const lit = i < 3 ? ANYONE : ANYWHERE;
      const r = g < lit + i * 3 ? 0 : 80 * sp(g - lit - i * 3) + 1000 * Math.pow(smooth((g - BUILT + 2 - i * 3) / 40), 1.1);
      return {o, r};
    });
    const dive = smooth((g - THEIR) / 40);
    return <GalaxyScene t={t + 290} d={3600 * Math.pow(22 / 3600, dive)} lookK={1 - smooth((g - THEIR + 6) / 34)} others={others} system={smooth((g - THEIR - 26) / 12)} />;
  }
  if (g < s18) {
    const t = g - s17;
    return <GalaxyScene t={t + 440} d={22 - 0.08 * t} lookK={0} system={1} />;
  }
  if (g < OR - 2) return <EarthLaunch t={g - s18} />;
  // the opening swarm, ending exactly on frame 0's pose (f=30, camF=0); eyes go out from "stops" to just after "ours"
  const left = end - 1 - g;
  const off = smooth((g - STOPS) / (OURS + 10 - STOPS));
  return <SwarmScene f={30 - left} camF={-left * 0.5} eye={(i) => (rnd(i, 9) < off ? 0 : 1)} />;
};

const CUES: Cue[] = [
  [FIVE - 1, 'lib/cinematic-chapter-card-thump-02', 0.8],
  [24, 'lib/menu-confirm-pluck-01', 0.4], // the tree splits
  [ERRORS, 'lib/console-error-buzz-01', 0.3],
  [SKIPS, 'lib/arcade-cracker-pop-01', 0.5], [SAFETY + 4, 'el/zip', 0.5], // safety part off, struck through
  [COPIES - 2, 'lib/menu-item-snaps-into-a-slot-01', 0.45], [COPIES + 6, 'lib/menu-item-snaps-into-a-slot-02', 0.45, 1.2],
  [EATING - 4, 'lib/heavy-crunch-under-falling-weight-02', 0.45], [EATING + 14, 'lib/heavy-crunch-under-falling-weight-03', 0.45, 1.1],
  [SIX + 2, 'lib/short-zoom-out-whoosh-02', 0.6], [SIX + 8, 'lib/cinematic-chapter-card-thump-03', 0.9], // pull out to the galaxy
  [SPREAD, 'lib/power-core-spool-up-02', 0.5], [SPREAD + 30, 'lib/data-visualization-rising-accent-01', 0.5], // the wave
  [YEARS + 8, 'lib/rune-puzzle-solved-01', 0.5], // counter lands
  [BLINK - 3, 'lib/blink-teleport-01', 0.7],
  [ANYONE, 'lib/hologram-scan-ping-01', 0.5], [ANYWHERE, 'lib/hologram-scan-ping-02', 0.5],
  [BUILT, 'lib/wide-product-reveal-swell-02', 0.5], // their waves
  [THEIR, 'lib/short-zoom-out-whoosh-03', 0.6, 0.8], // dive home
  [ARENT, 'lib/gravity-implosion-pop-01', 0.7], // ghosts gone
  [s18, 'lib/arcade-rocket-camera-pass-and-tail-03', 0.5], // our swarm launches
  [OR - 2, 'el/whoosh_b', 0.4],
  [STOPS, 'lib/survey-drone-bay-loses-power-02', 0.5], [OURS - 6, 'lib/cooling-fan-spinning-down-01', 0.5], [OURS + 8, 'el/power_down', 0.6], // eyes go out
];

export const Block3: React.FC = () => {
  const g = useCurrentFrame();
  const flat = g < s14;
  const cur = g < s14 ? 5 : 6;
  const curAt = g < s14 ? FIVE + 22 : SIX + 22;
  const six = smooth((g - SIX - 10) / 6);
  const counter = Math.round(2000000 * Math.pow(smooth((g - SPREAD + 4) / (YEARS + 8 - SPREAD)), 1.2) / 10000) * 10000;
  const lid = g >= BLINK - 3 && g < BLINK + 9 ? Math.sin(Math.PI * clamp01((g - BLINK + 3) / 12)) : 0;
  const ghostIn = (k: number) => sp(g - ALREADY + 4 - k * 2, {damping: 12, stiffness: 200});
  const ghostOut = clamp01((g - ARENT + 2) / 8);
  const railO = 1 - smooth((g - s18) / 12);
  return (
    <AbsoluteFill style={{background: BG}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 12000}} gl={{antialias: true}}>
        <Scene3D g={g} />
      </ThreeCanvas>
      <Vignette />
      {flat ? <TreeShot g={g} /> : null}
      {g >= STUDY - 2 && g < s14 ? <SourceTag text="CHEN, NI & ONG, 2022" o={Math.min(1, (g - STUDY + 2) / 8)} /> : null}
      {g >= SPREAD && g < s16 ? (
        <div style={{position: 'absolute', top: 1180, width: 1080, textAlign: 'center', opacity: Math.min(1, (g - SPREAD) / 8)}}>
          <div style={{fontFamily: ANTON, fontSize: 104, color: CUT.amber, letterSpacing: 2, textShadow: `0 6px 0 ${CUT.scan}, 0 0 30px rgba(4,25,28,0.9)`}}>
            {counter.toLocaleString('en-GB')} YEARS
          </div>
        </div>
      ) : null}
      {g >= GALAXY - 2 && g < s16 ? <SourceTag text="HART, 1975 · UPPER ESTIMATE" o={Math.min(1, (g - GALAXY + 2) / 8)} /> : null}
      {g >= ALREADY - 6 && g < ARENT + 12 ? (
        <AbsoluteFill><svg width={1080} height={1920}>
          {[...Array(8)].map((_, k) => {
            const a = (k / 8) * Math.PI * 2 + 0.3;
            return <GhostIcon key={k} x={540 + Math.cos(a) * 330} y={860 + Math.sin(a) * 300} s={0.75 * ghostIn(k) * (1 + 0.6 * ghostOut)} o={1 - ghostOut} />;
          })}
        </svg></AbsoluteFill>
      ) : null}
      {g >= WHY - 2 && g < s18 ? (
        <div style={{position: 'absolute', top: 640, width: 1080, textAlign: 'center', fontFamily: ANTON, fontSize: 200, color: CUT.bone,
          opacity: Math.min(1, (g - WHY + 2) / 8), transform: `scale(${0.85 + 0.15 * sp(g - WHY + 2)})`, textShadow: `0 8px 0 ${CUT.scan}`}}>?</div>
      ) : null}
      {lid > 0 ? (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 960 * lid, background: '#021012', borderBottom: `6px solid ${CUT.lo}`}} />
          <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: 960 * lid, background: '#021012', borderTop: `6px solid ${CUT.lo}`}} />
        </AbsoluteFill>
      ) : null}
      {railO > 0 ? <div style={{opacity: railO}}><Rail f={g} cur={cur} curAt={curAt} six={six} /></div> : null}
      <NumberStamp f={g} at={FIVE - 1} k={5} />
      <NumberStamp f={g} at={SIX + 8} k={6} />
      <Captions caps={CAPS} />
      <Sfx cues={CUES} />
    </AbsoluteFill>
  );
};
export const BLOCK3_FRAMES = end;
