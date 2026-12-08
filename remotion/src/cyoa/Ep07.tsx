// Comment Quest episode 7: OUTER SPACE (Stefan's story, 8 Dec 2026). Run #2 starts here: LV 1, no gold, no gear.
//   He teleports onto a spaceship; zoom out: it's one ship in a huge fleet attacking a planet; zoom back in. The alien king
//   appears on the ship's screen: "You will bow before me!". Quest: GET TO THE BRIDGE. A big alien swallows him; inside
//   he finds a LASER BLASTER and blasts out. At the controls he lands the ship on the planet, shoots through aliens while
//   tripods stride in the background, and reaches the king's lair: an electronic door with a picture-maths puzzle (answer 19).
// Viewer ideas used: the epic battle with the alien king (set up), a tripod walker (our own design), the alien that swallows him.
// Opening rule v2 (Stefan, 8 Dec): 1.5 s action flash + rewind, then the last vote, then the episode.
// Pace rule: fast whenever nothing is said or read.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {NAVY, RED, clamp01, ease, easeOut, pop, useFont} from './shared';
import {GROUND, OL, rnd} from './Doors2D';
import {Bubbles, Cue, Flash, GOLD, Hero, gunTip, Hud, HudState, LASER, Line, Sounds, babble, lerp, moving, progress, track, txt, typing} from './kit';
import {Defs, SFX, TT, pulse} from './Ep03';
import {ItemCard, Track} from './Ep04';
import {AlienKing, Art7Defs, BigAlien, Belly, BlasterProp, Boom, CONSOLE_X, EVIL, Fleet, Grunt, HULL, KingRoom, LAIR_X, LaserBolt, Planet, SLIME, Cloud, Ship, ShipInterior} from './Ep07Art';

// =====================================================================================================
// timeline (episode frame m)
// =====================================================================================================
const HOLD = 18; // extra frames on the fleet battle (Stefan, 8 Dec: make the battle look way bigger)
const T0 = {beam: 4, appear: 10, zOut: 82, fleet: 98, zIn: 134, back: 148, scr: 150, kLine: 156, kEnd: 214, quest: 206, run: 216,
  alien: 236, roar: 244, skid: 248, swallow: 262, gulp: 268, belly: 276, land: 282, glow: 288, grab: 298, card: 300, cardEnd: 336, slot: 316,
  aim: 336, s1: 340, s2: 345, s3: 350, burst: 356, outLand: 370, console: 392, done: 394, lever: 400, dive: 408, landed: 456, planet: 464};
const rad = (d: number) => (d * Math.PI) / 180;
const LAND = 34; // follow the ship down: fleet → dive at the planet → through the clouds → zoom in to the landing (Stefan, 8 Dec)
const EAT = 26; // the eating is shown properly (Stefan, 8 Dec: tongue grab, dragged in head first, chomp, gulp, lick, burp)
const T = Object.fromEntries(Object.entries(T0).map(([k, v]) => [k, v + (v >= T0.zIn ? HOLD : 0) + (k !== 'gulp' && v >= T0.belly ? EAT : 0) + (v >= T0.landed ? LAND : 0)])) as typeof T0;
// the eating, relative to T.swallow (the lunge lands)
const E = {tongue: -3, pull: 0, chomp: 12, shut: 15, gulp0: 16, gulp1: 28, lick: 27, burp: 29};
const Q = {g1: 24, g2: 50, g3: 70, door: 108, screen: 112, p1: 118, p2: 130, p3: 142, p4: 154, card: 170, len: 326}; // planet, local q
export const CQ07_MAIN_FRAMES = T.planet + Q.len;
const COLD = {len: 30, rew: 16};
export const CQ07_COLD_FRAMES = COLD.len + COLD.rew;

const PURPLE = '#7A3FD0', ALIEN_X = 1080 + 640;

// =====================================================================================================
// overlays
// =====================================================================================================
const Quest: React.FC<{f: number; at: number; text: string; done?: number; until?: number}> = ({f, at, text, done = 1e9, until = 1e9}) => {
  if (f < at || f > until + 8) return null;
  const tick = f >= done;
  return (
    <div style={{position: 'absolute', top: 490, width: '100%', display: 'flex', justifyContent: 'center', opacity: 1 - progress(f, until, 8)}}>
      <div style={{transform: `scale(${pop(f, at, 8) * (1 + 0.15 * pulse(f, done, 10))})`, background: tick ? '#2E8A4A' : '#1F2340', border: `6px solid ${tick ? '#8EF59A' : GOLD}`,
        borderRadius: 26, padding: '10px 28px', display: 'flex', gap: 14, alignItems: 'center', boxShadow: `0 8px 0 ${NAVY}`}}>
        <span style={txt(40, tick ? '#8EF59A' : GOLD, 7)}>{tick ? '✔' : 'QUEST:'}</span>
        <span style={txt(44, '#FFFFFF', 8)}>{text}</span>
      </div>
    </div>
  );
};
// picture-maths puzzle icons (24x24 boxes drawn at size px)
const IconAlien: React.FC = () => (<g>
  <ellipse cx={12} cy={13} rx={8.5} ry={8} fill={SLIME} stroke={NAVY} strokeWidth={1.4} />
  <path d="M8 5.5 q-2 -3 -4 -3.5 M16 5.5 q2 -3 4 -3.5" stroke={SLIME} strokeWidth={1.6} fill="none" /><circle cx={4} cy={2} r={1.4} fill={GOLD} /><circle cx={20} cy={2} r={1.4} fill={GOLD} />
  <ellipse cx={9} cy={12.5} rx={2.4} ry={3} fill="#fff" stroke={NAVY} strokeWidth={0.8} /><ellipse cx={15} cy={12.5} rx={2.4} ry={3} fill="#fff" stroke={NAVY} strokeWidth={0.8} />
  <circle cx={9} cy={13} r={1.2} fill={NAVY} /><circle cx={15} cy={13} r={1.2} fill={NAVY} /><path d="M9.5 17.5 q2.5 1.5 5 0" stroke={NAVY} strokeWidth={1} fill="none" />
</g>);
const IconSaucer: React.FC = () => (<g>
  <ellipse cx={12} cy={11} rx={5} ry={4.5} fill="#BDE6FF" stroke={NAVY} strokeWidth={1.2} />
  <ellipse cx={12} cy={14} rx={11} ry={4} fill={HULL} stroke={NAVY} strokeWidth={1.4} />
  {[5, 9.5, 14.5, 19].map((x) => <circle key={x} cx={x} cy={14.4} r={1} fill={GOLD} />)}
  <path d="M8 18 l-2 4 M16 18 l2 4" stroke="#6FE3FF" strokeWidth={1.6} />
</g>);
const IconTripod: React.FC = () => (<g>
  <path d="M10 10 L5 22 M12 10 L12 22 M14 10 L19 22" stroke="#8A93A8" strokeWidth={1.8} strokeLinecap="round" />
  <path d="M4 9 Q4 2 12 2 Q20 2 20 9 Q12 11 4 9 Z" fill="#A9B2C6" stroke={NAVY} strokeWidth={1.3} />
  <ellipse cx={12} cy={6.5} rx={2.4} ry={1.4} fill={RED} />
</g>);
const PI_ICON: Record<string, React.FC> = {A: IconAlien, S: IconSaucer, T: IconTripod};
const PUZZLE: [string[], string][] = [[['A', 'A', 'A'], '30'], [['S', 'S', 'A'], '20'], [['T', 'T', 'S'], '13'], [['S', 'A', 'T'], '?']];
const Puzzle: React.FC<{q: number}> = ({q}) => {
  if (q < Q.screen) return null;
  const at = [Q.p1, Q.p2, Q.p3, Q.p4];
  return (
    <div style={{position: 'absolute', top: 1235, width: '100%', display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `scale(${pop(q, Q.screen, 9)})`, width: 900, background: '#0B1020', border: `8px solid ${LASER}`, borderRadius: 34, padding: '20px 30px',
        boxShadow: `0 0 40px ${LASER}, 0 12px 0 ${NAVY}`, display: 'flex', flexDirection: 'column', gap: 6}}>
        <span style={{...txt(40, LASER, 6), textAlign: 'center'}}>ENTER THE CODE TO OPEN THE DOOR</span>
        {PUZZLE.map(([icons, ans], i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `scale(${pop(q, at[i], 7)})`, opacity: q >= at[i] ? 1 : 0}}>
            {icons.map((ic, j) => {
              const I = PI_ICON[ic];
              return <React.Fragment key={j}>
                {j > 0 ? <span style={txt(64, '#FFFFFF', 8)}>+</span> : null}
                <svg width={92} height={92} viewBox="0 0 24 24" style={{overflow: 'visible'}}><I /></svg>
              </React.Fragment>;
            })}
            <span style={txt(64, '#FFFFFF', 8)}>=</span>
            <span style={{...txt(72, ans === '?' ? GOLD : '#FFFFFF', 9), width: 90, textAlign: 'center', transform: ans === '?' ? `scale(${1 + 0.1 * Math.sin(q / 4)})` : undefined}}>{ans}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
const EndAsk: React.FC<{q: number}> = ({q}) => q < Q.card ? null : (
  <div style={{position: 'absolute', top: 1720, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
    <span style={{...txt(58, GOLD, 9), transform: `scale(${pop(q, Q.card, 8) * (1 + 0.03 * Math.sin(q / 6))})`}}>COMMENT THE CODE ⬇</span>
    <span style={{...txt(40, '#FFFFFF', 7), transform: `scale(${pop(q, Q.card + 8, 8)})`}}>+ what should happen next</span>
  </div>
);
// a viewer's idea, credited on screen: pill + their comment (name half-blurred by vote_card.py)
const Credit: React.FC<{f: number; at: number; until: number; text: string; img?: string; w?: number; top?: number}> = ({f, at, until, text, img, w = 640, top = 1260}) => {
  if (f < at || f > until + 8) return null;
  return (
    <div style={{position: 'absolute', top, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, opacity: 1 - progress(f, until, 8)}}>
      <div style={{transform: `scale(${pop(f, at, 8)}) rotate(-2deg)`, background: PURPLE, border: '6px solid #fff', borderRadius: 24, padding: '8px 26px', boxShadow: `0 8px 0 ${NAVY}`, zIndex: 2}}>
        <span style={txt(40, '#FFFFFF', 7)}>💡 {text}</span>
      </div>
      {img ? <div style={{marginTop: -6, transform: `scale(${pop(f, at + 4, 8)}) rotate(1.5deg)`, border: `6px solid ${PURPLE}`, borderRadius: 22, overflow: 'hidden', boxShadow: `0 10px 0 ${NAVY}`, background: '#fff'}}>
        <Img src={staticFile(img)} style={{width: w, display: 'block'}} />
      </div> : null}
    </div>
  );
};

// =====================================================================================================
// the shot for episode frame m (no HUD)
// =====================================================================================================
const kingLines: Line[] = [{at: T.kLine, text: 'You will bow before me!', x: 700, bx: 700, y: 840, size: 56, until: T.kEnd}];
const heroShip: [number, number][] = [[0, 190], [T.run, 190], [T.alien, 1080 + 180], [T.skid + 4, 1080 + 230]];
const camShip: [number, number][] = [[T.run + 4, 0], [T.alien + 6, 1080]];
const heroOut: [number, number][] = [[T.outLand, 1080 + 600], [T.outLand + 4, 1080 + 600], [T.console - 2, CONSOLE_X - 200]];
const camOut: [number, number][] = [[T.outLand + 2, 1080], [T.console - 4, 2160]];
// run and gun: he keeps moving and firing; grunts pop up ahead (two on rocks), fire back, and drop when hit
const RUN0 = 8, RUN1 = Q.door - 6, HX0 = 300, HX1 = LAIR_X - 300;
const heroX = (q: number) => { const u = clamp01((q - RUN0) / (RUN1 - RUN0)); return lerp(HX0, HX1, 0.75 * u + 0.25 * ease(u)); };
const qAt = (x: number) => { for (let q = 0; q <= RUN1; q++) if (heroX(q) >= x) return q; return RUN1; };
const heroPlanet: [number, number][] = [[0, HX0], [RUN0, HX0], [RUN1, HX1]];
type G7 = {x: number; base: number; up: number; die: number};
const GRUNTS: G7[] = [[760, GROUND], [960, GROUND], [1080, GROUND - 140], [1270, GROUND], [1560, GROUND - 140], [1720, GROUND]].map(([x, base], i) => {
  const die = Math.min(RUN1 + 2, qAt(x - 440) + (i === 5 ? 6 : 0)); return {x, base, up: Math.max(2, die - 20), die};
});
const SHOTS = [...new Set([...Array(30)].map((_, k) => RUN0 + k * 4).filter((s) => s <= RUN1).concat(GRUNTS.map((g) => g.die - 4)))].sort((a, b) => a - b);
const camPlanet = (q: number) => Math.max(0, Math.min(1080, heroX(q) - 420));
// four bolts get through: -10 each, 100 -> 60 HP (Stefan, 8 Dec). [shooter, fire frame]; the hit lands 5 frames later
const HITS: [G7, number][] = GRUNTS.map((g) => [g, g.up + 7] as [G7, number]).filter(([g, at]) => at + 5 < g.die).filter((h, i, all) => i === 0 || h[1] - all[i - 1][1] >= 8).slice(0, 4);
export const HIT_AT = HITS.map(([, at]) => at + 5);
const DMG = 10;

const Shot: React.FC<{m: number; f: number}> = ({m, f}) => {
  // ---- teleport + corridor + king + run + swallow
  if (m < T.belly) {
    const zoom = m >= T.zOut && m < T.back;
    const out = zoom ? (m < T.fleet ? ease(progress(m, T.zOut, 14)) : m < T.zIn ? 1 : 1 - ease(progress(m, T.zIn, 14))) : 0;
    const cam = track(m, camShip);
    const hx = track(m, heroShip);
    const e = m - T.swallow;
    const open = m < T.alien + 4 ? 0 : m < T.swallow - 6 ? ease(progress(m, T.alien + 4, 8)) : e < E.chomp ? 1 : e < E.shut ? 1 - ease(progress(e, E.chomp, E.shut - E.chomp)) : 0.12 * Math.abs(Math.sin((e - E.shut) / 2)) * (e < E.gulp1 ? 1 : 0);
    const lunge = 0.3 * ease(progress(e, E.chomp - 2, 4)) * (1 - ease(progress(e, E.shut + 2, 8)));
    const eaten = e >= E.shut;
    const abx = ALIEN_X - 160 * ease(lunge), mouthX = abx - 200, mouthY = GROUND - 230; // the alien's lips
    // dragged in: feet from where he stood to just outside the lips, tipping head-first into the mouth
    const pu = ease(progress(e, E.pull, E.chomp - E.pull)), deep = ease(progress(e, E.chomp, E.shut - E.chomp));
    const pulled = e >= E.pull && !eaten;
    const pfx = lerp(hx, abx - 250, pu) + 70 * deep, pfy = lerp(GROUND, GROUND - 150, pu), prot = lerp(0, 76, pu), psc = lerp(1, 0.8, pu);
    const dropY = -700 * (1 - easeOut(progress(m, T.alien - 10, 10)));
    const maw = `M0 0 Q60 ${-40 - 170 * open} 196 ${-30 - 60 * open} L196 ${30 + 60 * open} Q60 ${40 + 170 * open} 0 0 Z`;
    const tongueTo: [number, number] = pulled ? [pfx + 130 * psc * Math.sin((prot * Math.PI) / 180), pfy - 130 * psc * Math.cos((prot * Math.PI) / 180)] : [hx + 10, GROUND - 130];
    const tongueOn = e >= E.tongue && e < E.chomp + 1;
    const tongueReach = e < E.pull ? ease(progress(e, E.tongue, 3)) : 1;
    const scr = m >= T.scr && m < T.kEnd + 6 ? <g opacity={Math.min(1, (m - T.scr) / 4) * (1 - progress(m, T.kEnd, 6))}>
      <clipPath id="kclip"><rect x={-236} y={-6} width={472} height={312} rx={22} /></clipPath>
      <g clipPath="url(#kclip)"><KingRoom f={f} />
        <g transform="translate(0 312)"><AlienKing f={f} mouth={typing(m, kingLines)} s={0.42} /></g>
        {[...Array(8)].map((_, i) => <rect key={i} x={-240} y={((f * 4 + i * 40) % 320) - 6} width={480} height={4} fill="#fff" opacity={0.07} />)}
        {m < T.scr + 5 ? <rect x={-240} y={-10} width={480} height={330} fill="#FFFFFF" opacity={0.6 * (1 - (m - T.scr) / 5)} /> : null}</g>
    </g> : null;
    const tele = m >= T.beam && m < T.appear + 14;
    const inner = (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs /><Art7Defs />
        <ShipInterior f={f} cam={cam} alarm={m >= T.scr ? 1 : 0} screen={scr} />
        <g transform={`translate(${-cam} 0)`}>
          {tele ? <g opacity={1 - progress(m, T.appear + 4, 10)}>
            <rect x={190 - 70} y={0} width={140} height={GROUND} fill={LASER} opacity={0.35} filter="url(#blur)" />
            <rect x={190 - 30} y={0} width={60} height={GROUND} fill="#FFFFFF" opacity={0.8} />
          </g> : null}
          {!eaten && m >= T.appear && !pulled ? <Hero f={f} x={hx} scale={m < T.appear + 6 ? pop(m, T.appear, 6) : 1} look={m < T.run ? Math.sin(m / 10) : 1}
            emo={m < T.scr ? 'wow' : m < T.quest ? 'shock' : m < T.alien + 4 ? 'determined' : 'shock'} walk={moving(m, heroShip)} armour={0} sweat={m >= T.roar} /> : null}
          {m >= T.alien - 10 ? <g transform={`translate(0 ${-700 * (1 - easeOut(progress(m, T.alien - 10, 10)))})`}>
            <BigAlien f={f} x={ALIEN_X} open={open} lunge={lunge} full={eaten ? 1 : 0} roar={pulse(m, T.roar, 14)}
              gulp={progress(e, E.gulp0, E.gulp1 - E.gulp0)} lick={progress(e, E.lick, 6)} burp={progress(e, E.burp, 10)} /></g> : null}
          {pulled ? <g>
            <clipPath id="a7maw"><path d={maw} transform={`translate(${mouthX} ${mouthY + dropY})`} /><rect x={mouthX - 4000} y={0} width={4000 + 6} height={1920} /></clipPath>
            <g clipPath="url(#a7maw)"><g transform={`rotate(${prot} ${pfx} ${pfy})`}><Hero f={f * 3} x={pfx} y={pfy} scale={psc} look={1} emo="shock" walk armF={-170 + 30 * Math.sin(f)} sweat /></g></g>
          </g> : null}
          {tongueOn ? (() => { const rx0 = mouthX + 150, ry0 = mouthY + 14 + dropY, lx0 = mouthX + 10, ly0 = mouthY + dropY; // root on the tongue bed, out between the lips
            const tx = lerp(lx0, tongueTo[0], tongueReach), ty = lerp(ly0, tongueTo[1], tongueReach);
            const d = `M${rx0} ${ry0} C${mouthX + 60} ${ry0} ${lx0 + 10} ${ly0} ${lx0 - 10} ${ly0} S${(lx0 + tx) / 2} ${Math.min(ly0, ty) - 50} ${tx} ${ty}`;
            return <g><path d={d} stroke={NAVY} strokeWidth={40} strokeLinecap="round" fill="none" /><path d={d} stroke="#E0457A" strokeWidth={30} strokeLinecap="round" fill="none" />
              <path d={d} stroke="#FF8AB0" strokeWidth={8} strokeLinecap="round" fill="none" transform="translate(0 -6)" />
              {tongueReach >= 1 && pu < 0.8 ? <ellipse cx={tx} cy={ty} rx={50} ry={24} fill="#E0457A" stroke={NAVY} strokeWidth={6} transform={`rotate(${prot} ${tx} ${ty})`} /> : null}</g>; })() : null}
          {e >= E.chomp && e < E.chomp + 8 ? [...Array(6)].map((_, i) => { const a = Math.PI * (0.6 + 0.8 * rnd(i, 51)), d = 40 + 160 * easeOut(progress(e, E.chomp, 8));
            return <circle key={i} cx={mouthX + Math.cos(a) * d} cy={mouthY + Math.sin(a) * d} r={12 * (1 - progress(e, E.chomp, 8))} fill="#BFF29A" stroke="#4E9A2E" strokeWidth={3} />; }) : null}
        </g>
      </svg>
    );
    return (
      <AbsoluteFill>
        {zoom ? <AbsoluteFill style={{transform: `scale(${lerp(5, 1, out)})`, transformOrigin: '540px 760px', opacity: clamp01((out - 0.3) / 0.15)}}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><Defs /><Art7Defs /><Fleet f={f} t={m - T.zOut} beamAt={T.fleet - T.zOut + 14} /></svg></AbsoluteFill> : null}
        <AbsoluteFill style={{transform: `scale(${lerp(1, 0.12, out)})`, transformOrigin: '540px 900px', opacity: 1 - clamp01((out - 0.3) / 0.15)}}>{inner}</AbsoluteFill>
        {zoom && out > 0.15 && out < 0.65 ? <AbsoluteFill style={{background: '#FFFFFF', opacity: 0.55 * Math.sin(Math.PI * (out - 0.15) / 0.5)}} /> : null}
        <Bubbles f={m} lines={kingLines} />
        <Flash f={m} at={T.beam} col={LASER} max={0.6} />
        {m - T.swallow >= E.shut && m - T.swallow < E.shut + 3 ? <AbsoluteFill style={{background: '#000', opacity: 0.3}} /> : null}
        {m - T.swallow >= E.burp && m - T.swallow < E.burp + 12 ? <div style={{position: 'absolute', top: 760, width: '100%', textAlign: 'center', transform: `scale(${pop(m, T.swallow + E.burp, 6)}) rotate(-6deg)`, opacity: 1 - progress(m, T.swallow + E.burp + 6, 6)}}><span style={txt(110, SLIME, 12)}>BURP!</span></div> : null}
      </AbsoluteFill>
    );
  }
  // ---- belly
  if (m < T.burst) {
    const grabbed = m >= T.grab;
    const bx = track(m, [[T.land, 360], [T.grab - 8, 360], [T.grab, 640]]);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs />
          <Belly f={f} glow={m >= T.glow && !grabbed ? 1 : 0} shake={m >= T.s1 ? 1 : 0.2} />
          {!grabbed ? <BlasterProp x={800} y={GROUND - 60 + Math.sin(f / 5) * 6} r={-12} s={1.1} /> : null}
          <Hero f={f} x={bx} y={m < T.land ? GROUND - 600 * (1 - ease(progress(m, T.belly, 6))) : GROUND} look={1} emo={m < T.glow ? 'shock' : m < T.aim ? 'wow' : 'determined'}
            walk={moving(m, [[T.grab - 8, 360], [T.grab, 640]])} blaster={grabbed ? 1 : 0} aim={m >= T.aim ? -30 : 0} armF={m >= T.aim ? -110 : grabbed ? -40 : undefined} sweat={m < T.glow} />
          {[T.s1, T.s2, T.s3].map((s, i) => { const g = gunTip(s, bx, -110, -30); return <LaserBolt key={i} from={g} to={[g[0] + 420, g[1] - 242 - i * 50]} u={(m - s) / 6} w={16} />; })}
        </svg>
        <ItemCard f={m} at={T.card} until={T.cardEnd} icon="blaster" title="LASER BLASTER" sub="Zaps anything in its way" col={LASER} x={540} y={1300} w={760} />
        <Flash f={m} at={T.s3 + 2} col="#FFFFFF" max={0.5} />
      </AbsoluteFill>
    );
  }
  // ---- burst out, run to the bridge, lever
  if (m < T.dive) {
    const cam = track(m, camOut);
    const hx = track(m, heroOut);
    const hy = m < T.outLand ? GROUND - 260 * Math.sin(Math.PI * progress(m, T.burst, T.outLand - T.burst)) : GROUND;
    const goo = progress(m, T.burst, 20);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Defs /><Art7Defs />
          <ShipInterior f={f} cam={cam} alarm={1} lever={ease(progress(m, T.lever, 6))} />
          <g transform={`translate(${-cam} 0)`}>
            {[...Array(14)].map((_, i) => { const a = -Math.PI * rnd(i, 21), d = 200 + rnd(i, 22) * 500; const gx = ALIEN_X - 160 + Math.cos(a) * d * easeOut(goo), gy = GROUND - 300 + Math.sin(a) * d * easeOut(goo) + 900 * goo * goo;
              return <circle key={i} cx={gx} cy={Math.min(GROUND - 10, gy)} r={20 + rnd(i, 23) * 30} fill={SLIME} {...OL} strokeWidth={5} opacity={goo < 1 ? 1 : 0.9} />; })}
            <Boom x={ALIEN_X - 160} y={GROUND - 300} t={progress(m, T.burst, 14)} s={2.2} col={SLIME} />
            <Hero f={f} x={hx} y={hy} look={1} emo={m < T.console ? 'determined' : 'happy'} walk={moving(m, heroOut)} blaster={1} armF={m >= T.lever - 4 && m < T.lever + 4 ? -150 : -40} />
          </g>
        </svg>
        <Flash f={m} at={T.burst} col={SLIME} max={0.7} />
      </AbsoluteFill>
    );
  }
  // ---- landing (exterior): the camera follows the ship down. A: dive from the fleet at the planet (zooming in),
  //      B: punch through the clouds, C: approach, the camera pulling back from the ship to the landing site.
  if (m < T.planet) {
    const DA = 32, DB = 8, cA = T.dive + DA, cB = cA + DB;
    const flames = (heat: number) => [0, 1, 2].map((k) => <path key={k} d={`M${150 - k * 20} ${-70 - k * 10} Q${-200 - k * 80 + 20 * Math.sin(m + k)} ${-30} ${-420 - k * 90} ${-10 + 10 * Math.sin(m * 2 + k)} Q${-200 - k * 80} 30 ${150 - k * 20} ${70 + k * 10} Q${260 - k * 30} 0 ${150 - k * 20} ${-70 - k * 10} Z`}
      fill={['#FF5A2A', '#FF9A2A', '#FFE07A'][k]} opacity={(0.75 - k * 0.1) * heat} transform={`scale(${0.6 + 0.4 * heat} 1)`} />);
    const craft = (heat: number) => <g>
      {flames(heat)}
      <Ship x={0} y={0} s={1} f={f} seed={99} />
      <ellipse cx={190} cy={0} rx={(90 + 10 * Math.sin(m * 3)) * (0.5 + heat * 0.6)} ry={80 * (0.5 + heat * 0.6)} fill="url(#a7gO)" />
      {heat > 0.3 ? <path d="M150 -60 Q240 0 150 60" stroke="#FFF6C8" strokeWidth={14} fill="none" strokeLinecap="round" opacity={heat} /> : null}
    </g>;
    const speed = (n: number, o: number) => [...Array(n)].map((_, k) => { const y = ((m * 90 + k * 260) % 2400) - 300; return <path key={k} d={`M${1180 - ((k * 137) % 1300)} ${y} l-260 -150`} stroke="#FFFFFF" strokeWidth={5} opacity={o} strokeLinecap="round" />; });
    // clouds rushing past (screen space), densest at the cut A→C
    const cloud = 1 - Math.abs(m - cA - DB / 2) / (DB / 2 + 4);
    // fluffy clouds rushing past the camera: far ones behind the ship, near ones in front; each pops in small and grows out of frame
    const cloudLayer = (front: boolean) => cloud > 0 ? <g>
      {!front ? <rect width={1080} height={1920} fill="#E4DEF4" opacity={clamp01(cloud * 1.5 - 0.7)} /> : null}
      {[...Array(18)].map((_, i) => { const a = rnd(i, 91) * Math.PI * 2, d = ((m * 0.06 + rnd(i, 92)) % 1);
        if ((d > 0.55) !== front || rnd(i, 93) > cloud * 1.3) return null;
        return {d, el: <Cloud key={i} x={540 + Math.cos(a) * (0.15 + d) * 760} y={940 + Math.sin(a) * (0.15 + d) * 1100} s={0.5 + d * d * 3.2} seed={i * 7} o={clamp01(d * 8)} />}; })
        .filter((c): c is {d: number; el: React.ReactElement} => !!c).sort((p, q) => p.d - q.d).map((c) => c.el)}
    </g> : null;
    if (m < cA + DB / 2) {
      // A: in the fleet view, the camera locks on the ship and dives with it at the planet
      const u = progress(m, T.dive, DA + DB / 2), e = ease(clamp01(u * 1.1));
      const z = Math.pow(8, e * e), W: [number, number] = [lerp(540, 600, e), lerp(760, 1215, e)], C: [number, number] = [lerp(540, 520, e), lerp(760, 880, e)];
      const heat = clamp01((u - 0.25) / 0.5);
      return (
        <AbsoluteFill style={{transform: `translate(${Math.sin(m * 3) * 8 * heat}px ${Math.cos(m * 4) * 6 * heat}px)`}}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920">
            <Defs /><Art7Defs />
            <g transform={`translate(${C[0]} ${C[1]}) scale(${z}) translate(${-W[0]} ${-W[1]})`}><Fleet f={f} t={240 + m - T.dive} beamAt={0} hero={false} /></g>
            <circle cx={C[0]} cy={C[1]} r={260 + 160 * heat} fill="url(#a7gO)" opacity={0.6 * heat} />
            {speed(10, 0.12 + 0.25 * heat)}
            {cloudLayer(false)}
            <g transform={`translate(${C[0]} ${C[1]}) rotate(${lerp(10, 62, e)}) scale(${lerp(0.75, 1.15, e)})`}>{craft(heat)}</g>
            {cloudLayer(true)}
          </svg>
        </AbsoluteFill>
      );
    }
    // C: under the clouds. Camera starts zoomed in on the ship and pulls back as it comes down to the landing site.
    const u = progress(m, cA + DB / 2, T.landed - cA - DB / 2), e = ease(u);
    const S: [number, number] = [lerp(330, 130, e), lerp(330, GROUND - 120, e)], landed = u >= 1;
    const zc = ease(clamp01(u * 1.15));
    const z = lerp(2.6, 1, zc), C: [number, number] = [lerp(560, S[0], zc), lerp(880, S[1], zc)];
    const P = {r: lerp(62, -6, ease(clamp01(u * 1.2))), s: lerp(1.15 / 2.6, 0.9, e)};
    const dust = progress(m, T.landed - 2, 20);
    const shake = pulse(m, T.landed - 2, 10);
    return (
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{transform: `translate(${Math.sin(m * 3) * (12 * shake + 5 * (1 - u))}px 0)`}}>
          <Defs /><Art7Defs />
          <g transform={`translate(${C[0]} ${C[1]}) scale(${z}) translate(${-S[0]} ${-S[1]})`}>
            <Planet f={f} cam={0} door={0} showShip={landed} />
            {!landed ? [...Array(10)].map((_, k) => { const v = Math.max(0, u - 0.035 * (k + 1)), ev = ease(v); return <circle key={k} cx={lerp(330, 130, ev) - 110 * Math.cos(rad(lerp(62, -6, ease(clamp01(v * 1.2)))))} cy={lerp(330, GROUND - 120, ev) - 110 * Math.sin(rad(lerp(62, -6, ease(clamp01(v * 1.2)))))} r={30 + k * 9} fill="url(#a7smoke)" opacity={0.85 - k * 0.07} />; }) : null}
            {!landed ? <g transform={`translate(${S[0]} ${S[1]}) rotate(${P.r}) scale(${P.s})`}>{craft(1 - 0.6 * u)}</g> : null}
            {dust > 0 && dust < 1 ? [...Array(12)].map((_, i) => <circle key={i} cx={160 + (i - 5.5) * 80 * easeOut(dust)} cy={GROUND - 30 - rnd(i, 3) * 90 * dust} r={40 + 60 * dust} fill="url(#a7smoke)" opacity={0.9 * (1 - dust)} />) : null}
            {dust > 0 && dust < 0.6 ? [...Array(10)].map((_, i) => { const a = -Math.PI * rnd(i, 7); return <circle key={`r${i}`} cx={160 + Math.cos(a) * 300 * easeOut(dust)} cy={GROUND - 20 + Math.sin(a) * 260 * easeOut(dust) + 400 * dust * dust} r={10 + rnd(i, 8) * 10} fill="#6A3A6E" stroke={NAVY} strokeWidth={4} />; }) : null}
          </g>
          {!landed ? speed(8, 0.25 * (1 - u)) : null}
          {cloudLayer(false)}{cloudLayer(true)}
        </svg>
      </AbsoluteFill>
    );
  }
  // ---- planet: run and gun to the lair, the puzzle
  const q = m - T.planet;
  const cam = camPlanet(q);
  const hx = heroX(q);
  const shoot = q >= RUN0 - 2 && q < RUN1 + 4;
  const alive = (g: G7, at: number) => at >= g.up + 4 && at < g.die;
  const hurt = HIT_AT.map((h) => (q >= h && q < h + 8 ? 1 - (q - h) / 8 : 0)).reduce((a, b) => Math.max(a, b), 0);
  const knock = HIT_AT.reduce((a, h) => a + 22 * pulse(q, h, 10), 0);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Defs /><Art7Defs />
        <Planet f={f} cam={cam} door={progress(q, Q.screen - 6, 6)} />
        <g transform={`translate(${-cam} 0)`}>
          {GRUNTS.map((g, i) => <Grunt key={i} x={g.x} base={g.base} f={f} up={progress(q, g.up, 6)} hit={progress(q, g.die, 10)} fire={alive(g, q) && (q + i * 3) % 9 < 2} />)}
          {GRUNTS.map((g, i) => <Boom key={`k${i}`} x={g.x} y={g.base - 150} t={(q - g.die) / 14} s={0.6} seed={i} col={SLIME} />)}
          {/* return fire: red bolts at him, sparking on the ground around him */}
          {GRUNTS.flatMap((g, i) => [...Array(8)].map((_, k) => {
            const at = g.up + 6 + k * 9 + (i % 3) * 3; if (!alive(g, at)) return null;
            const ex = heroX(at + 5) + 40 + (rnd(k, i + 3) - 0.5) * 220, ey = GROUND - 30 - rnd(k, i + 4) * 300, u = (q - at) / 6;
            return <g key={`r${i}${k}`}><LaserBolt from={[g.x - 150, g.base - 113]} to={[ex, ey]} u={u} col={EVIL} w={9} />
              {u > 0.8 && u < 1.6 ? <circle cx={ex} cy={ey} r={30 * (1.6 - u)} fill="url(#a7gP)" /> : null}</g>;
          }))}
          {/* his shots */}
          {SHOTS.map((sq, k) => {
            const kb = HIT_AT.reduce((a, h) => a + 22 * pulse(sq, h, 10), 0), from = gunTip(T.planet + sq, heroX(sq) - kb, -95, 0, moving(sq, heroPlanet));
            const tgt = GRUNTS.filter((g) => alive(g, sq + 4) || g.die - sq === 4).sort((a, b) => a.x - b.x)[0];
            const kill = tgt && tgt.die - sq === 4;
            const to: [number, number] = tgt ? [tgt.x + (kill ? 0 : 60), tgt.base - (kill ? 150 : 330)] : [heroX(sq) + 900, GROUND - 400];
            return <LaserBolt key={`h${k}`} from={from} to={to} u={(q - sq) / 5} w={13} />;
          })}
          {HITS.map(([g, at], k) => <LaserBolt key={`hit${k}`} from={[g.x - 150, g.base - 113]} to={[heroX(at + 5) + 10, GROUND - 210]} u={(q - at) / 6} col={EVIL} w={12} />)}
          <Hero f={f} x={hx - knock} look={q >= Q.door ? 0.4 : 1} emo={hurt > 0 ? 'shock' : q < Q.door ? 'determined' : q < Q.p4 ? 'wow' : 'think'} walk={moving(q, heroPlanet)} blaster={1} sweat={hurt > 0}
            armF={shoot ? -95 : -40} aim={0} />
        </g>
      </svg>
      {HIT_AT.map((h, k) => q >= h && q < h + 22 ? <React.Fragment key={k}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', left: 0, top: 0}}>
          <circle cx={heroX(h) - cam + 10} cy={GROUND - 210} r={30 + 90 * progress(q, h, 8)} fill="url(#a7gP)" opacity={1 - progress(q, h, 8)} />
          {[...Array(8)].map((_, j) => { const a = (j / 8) * Math.PI * 2, d = 30 + 110 * easeOut(progress(q, h, 10));
            return <circle key={j} cx={heroX(h) - cam + 10 + Math.cos(a) * d} cy={GROUND - 210 + Math.sin(a) * d} r={8 * (1 - progress(q, h, 10))} fill="#FFE07A" />; })}
        </svg>
        <div style={{position: 'absolute', left: heroX(h) - cam - 80, top: GROUND - 470 - 90 * easeOut(progress(q, h, 22)), width: 200, textAlign: 'center',
          opacity: 1 - progress(q, h + 12, 10), transform: `scale(${pop(q, h, 6)})`}}><span style={txt(84, '#FF3A3A', 10)}>-{DMG}</span></div>
      </React.Fragment> : null)}
      {hurt > 0 ? <AbsoluteFill style={{boxShadow: `inset 0 0 160px rgba(255,30,30,${0.8 * hurt})`}} /> : null}
      <Puzzle q={q} />
      <EndAsk q={q} />
    </AbsoluteFill>
  );
};

// =====================================================================================================
// sound
// =====================================================================================================
const cues = (): Cue[] => [
  [T.beam, SFX('teleport'), 0.8], [T.appear, TT('pop'), 0.5], [T.zOut, TT('whoosh'), 0.6], [T.fleet + 4, SFX('thunder'), 0.3],
  ...[0, 1, 2, 3].map((k) => [T.fleet + 6 + k * 8, SFX('zap'), 0.25] as Cue), [T.zIn, TT('whoosh'), 0.6],
  [T.scr, SFX('blip1'), 0.6], ...babble(kingLines, 'wblip', 0.9), [T.kLine + 2, SFX('mk_roar'), 0.25],
  [T.quest, TT('pop'), 0.7], [T.quest + 2, TT('sparkle'), 0.4], [T.run, TT('whoosh'), 0.4],
  [T.alien - 10, SFX('thud'), 0.7], [T.roar, SFX('mk_roar'), 0.9], [T.skid, SFX('huh'), 0.6], [T.swallow + E.tongue, SFX('mk_swing'), 0.8], [T.swallow + E.pull, SFX('huh'), 0.7], [T.swallow + E.pull + 2, SFX('hurt'), 0.6], [T.swallow + E.chomp + 2, SFX('mk_thud'), 0.9], [T.swallow + E.chomp + 2, SFX('crack'), 0.5],
  [T.swallow + E.gulp0 + 2, SFX('gulp'), 1], [T.swallow + E.burp, SFX('trollroar'), 0.35],
  [T.land, SFX('thud'), 0.5], [T.land + 6, SFX('hurt'), 0.4], [T.glow, TT('sparkle'), 0.6], [T.grab, TT('pop'), 0.7], [T.card, SFX('fanfare'), 0.45],
  ...[T.s1, T.s2, T.s3].map((s) => [s, SFX('laser'), 0.8] as Cue), [T.burst, SFX('mk_smash'), 0.9], [T.burst + 1, SFX('splat'), 0.8],
  [T.outLand, SFX('thud'), 0.5], [T.console - 4, TT('whoosh'), 0.4], [T.done, SFX('levelup'), 0.4], [T.lever, SFX('clank'), 0.7], [T.lever + 2, SFX('alarm'), 0.5],
  [T.dive, SFX('engine'), 0.8], [T.dive + 30, TT('whoosh'), 0.7], [T.dive + 34, SFX('thunder'), 0.3], [T.landed - 2, SFX('mk_thud'), 1], [T.landed, SFX('collapse'), 0.4],
  [T.planet + 2, TT('pop'), 0.6], ...GRUNTS.flatMap((g) => [[T.planet + g.up, TT('boing'), 0.3], [T.planet + g.die, SFX('zap'), 0.6], [T.planet + g.die + 1, SFX('hurt'), 0.25]] as Cue[]),
  ...SHOTS.map((sq) => [T.planet + sq, SFX('laser'), 0.45] as Cue),
  ...HIT_AT.flatMap((h) => [[T.planet + h, SFX('hurt'), 0.9], [T.planet + h, SFX('hit'), 0.7]] as Cue[]),
  ...[...Array(12)].map((_, k) => [T.planet + 12 + k * 8, SFX('blip3'), 0.18] as Cue),
  ...[0, 1, 2, 3].map((k) => [T.planet + 6 + k * 24, SFX('thunder'), 0.25] as Cue),
  [T.planet + Q.door - 4, SFX('clank'), 0.5], [T.planet + Q.screen, SFX('blip2'), 0.7],
  ...[Q.p1, Q.p2, Q.p3, Q.p4].map((p, i) => [T.planet + p, `cyoa/sfx/blip${i + 1}`, 0.6] as Cue), [T.planet + Q.p4 + 2, SFX('hmm'), 0.5],
  [T.planet + Q.card, TT('whoosh'), 0.5], [T.planet + Q.card + 1, TT('pop'), 0.7], [T.planet + Q.card + 9, TT('pop'), 0.6], [T.planet + Q.card + 12, TT('sparkle'), 0.4],
];

// =====================================================================================================
// the episode (after the cold open; wrapped in WithYouChose for the OUTER SPACE vote)
// =====================================================================================================
export const CQ07Space: React.FC = () => {
  const m = useCurrentFrame();
  const ready = useFont();
  const blaster = m >= T.slot;
  const hud: HudState = {
    hp: 100 - DMG * HIT_AT.filter((h) => m >= T.planet + h).length, coins: 0, level: 1, run: 2, armour: 0,
    weapon: blaster ? Math.min(1, (m - T.slot) / 8) : 0, weaponIcon: blaster ? 'blaster' : undefined, weaponLabel: blaster ? 'BLASTER' : undefined,
    danger: m >= T.alien && m < T.burst ? 1 : 0,
    chapter: m < T.planet ? 'CHAPTER 1 · OUTER SPACE' : 'CHAPTER 1 · THE PLANET',
  };
  const hideHud = m >= T.zOut && m < T.back;
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Shot m={m} f={m} />
      {ready && !hideHud ? <Hud f={m} s={hud} /> : null}
      {ready ? <>
        <Quest f={m} at={T.quest} text="GET TO THE BRIDGE" done={T.done} until={T.dive - 4} />
        <Quest f={m} at={T.planet + 4} text="REACH THE KING'S LAIR" done={T.planet + Q.door} until={T.planet + Q.screen + 4} />
        <Credit f={m} at={T.zOut + 10} until={T.alien - 18} text="EPIC BATTLE + ALIEN KING: YOUR IDEA" img="cyoa/votes/ep6_idea_explorer.png" w={560} top={1270} />
        <Credit f={m} at={T.alien - 10} until={T.burst - 2} text="IDEA FROM THE COMMENTS" img="cyoa/votes/ep6_idea_zom.png" w={760} top={1500} />
        <Credit f={m} at={T.planet + 6} until={T.planet + Q.screen - 10} text="TRIPODS: YOUR IDEA" img="cyoa/votes/ep6_idea_eggman.png" w={640} />
      </> : null}
      <Sounds cues={cues()} />
      <Track src="cyoa/danger.wav" from={0} to={T.planet + Q.door} vol={0.28} />
      <Track src="cyoa/wizard.wav" from={T.planet + Q.door - 10} to={CQ07_MAIN_FRAMES} vol={0.45} />
    </AbsoluteFill>
  );
};

// cold open: the swallow, close up, no HUD; then a fast rewind
export const CQ07Cold: React.FC = () => {
  const k = useCurrentFrame();
  useFont();
  const rew = k >= COLD.len;
  const m = rew ? Math.round(lerp(T.swallow + 16, T.alien - 30, ease((k - COLD.len) / COLD.rew))) : T.swallow - 14 + k;
  const zoom = rew ? 1.5 - 0.4 * ease((k - COLD.len) / COLD.rew) : 1.5 + 0.1 * (k / COLD.len);
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '420px 900px', filter: rew ? 'saturate(0.35) contrast(1.15)' : undefined}}>
        <Shot m={m} f={m} />
      </AbsoluteFill>
      {rew ? (
        <AbsoluteFill>
          {[...Array(6)].map((_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: ((k * 97 + i * 330) % 1920), height: 10 + (i % 3) * 8, background: '#FFFFFF', opacity: 0.18}} />)}
          <div style={{position: 'absolute', top: 160, left: 70, display: 'flex', gap: 4, transform: `scale(${pop(k, COLD.len, 4)})`}}>
            {[0, 1].map((t) => <svg key={t} width={90} height={90} viewBox="0 0 24 24"><path d="M20 4 L8 12 L20 20 Z" fill="#FFFFFF" stroke={NAVY} strokeWidth={1.6} strokeLinejoin="round" /></svg>)}
          </div>
        </AbsoluteFill>
      ) : null}
      <Sounds cues={[[0, SFX('mk_roar'), 0.8], [14 + E.tongue, SFX('mk_swing'), 0.8], [14 + E.pull + 2, SFX('hurt'), 0.6], [14 + E.chomp + 2, SFX('mk_thud'), 0.9], [14 + E.gulp0 + 2, SFX('gulp'), 1], [COLD.len, SFX('rewind'), 0.8]]} />
    </AbsoluteFill>
  );
};
