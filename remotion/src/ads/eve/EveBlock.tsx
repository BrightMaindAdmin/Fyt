// Block 3: "Eve is personalized matchmaking for older adults. / No apps. No endless swiping. Just a real person
// who listens. / We get to know you, screen thousands of candidates, and introduce you to someone you'd never
// have met on your own."  No matchmaker character (Stefan's call): brand reveal -> swiping phone dismissed -> call icon
// that listens -> Ruth's profile, thousands screened down to Walter, the introduction.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EVE, MONT} from './theme';
import {lerp} from './Opening';
import {Apart, APART_FRAMES, APART_START} from './Apart';
import {RuthHead} from './Ruth';
import {WalterHead} from './Walter';
import {LOGO_PATH, LOGO_VB} from './logo';
import {VO_LINES} from './vo';

const W = 1080, H = 1920;
export const EVE_START = APART_START + APART_FRAMES;
export const EVE_FRAMES = Math.round(VO_LINES[7].t0) - 2 - EVE_START;
const w5 = VO_LINES[5].words; // No apps. No endless swiping. Just a real person who listens.
const w6 = VO_LINES[6].words; // We get to know you, screen thousands of candidates, and make the introduction...
export const B_AT = Math.round(VO_LINES[5].t0) - 5;  // sub-scene B starts
export const C_AT = Math.round(VO_LINES[6].t0) - 6;  // sub-scene C starts
const LINE_MID: [number, number] = [490, 1098]; // midpoint of the five-mile line in Apart

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const usePop = () => {
  const {fps} = useVideoConfig();
  return (g: number, at: number, damping = 12) => (g < at ? 0 : spring({frame: g - at, fps, config: {damping, stiffness: 150, mass: 0.7}}));
};

// Swappable caption: fades/scales in at `at`, out at `out`. Wraps to two lines if needed.
const Cap: React.FC<{g: number; text: string; at: number; out?: number; y: number; size?: number}> = ({g, text, at, out, y, size = 64}) => {
  const pop = usePop();
  if (g < at || (out !== undefined && g > out + 8)) return null;
  const s = pop(g, at, 14);
  const gone = out === undefined ? 0 : interpolate(g, [out, out + 8], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${0.86 + 0.14 * s})`, opacity: Math.min(1, s * 1.6) * (1 - gone)}}>
      <div style={{fontFamily: MONT, fontWeight: 800, fontSize: size, lineHeight: 1.18, letterSpacing: -0.5, color: EVE.oliveDark, background: '#FFFDF5', padding: '16px 44px 20px', borderRadius: 48, boxShadow: '0 10px 28px rgba(46,52,36,0.18)', textAlign: 'center', maxWidth: 940, whiteSpace: 'pre-line'}}>{text}</div>
    </div>
  );
};

const Logo: React.FC<{w: number; color: string}> = ({w, color}) => (
  <svg width={w} height={(w * LOGO_VB.h) / LOGO_VB.w} viewBox={`0 0 ${LOGO_VB.w} ${LOGO_VB.h}`} style={{overflow: 'visible'}}>
    <path d={LOGO_PATH} fill={color} fillRule="evenodd" />
  </svg>
);

// ---------- A: brand ----------
const SceneA: React.FC<{g: number; cold?: boolean}> = ({g, cold = false}) => {
  const pop = usePop();
  // cold start: the logo is already mid-pop on frame 0, so the cut's first frame (often the cover image) shows the brand
  const ls = pop(g, cold ? EVE_START - 7 : Math.round(VO_LINES[4].t0) - 2, 11);
  const ts = pop(g, Math.round(VO_LINES[4].words[2]) - 2, 15);
  const hearts = Array.from({length: 9});
  return (
    <AbsoluteFill style={{background: EVE.olive}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {hearts.map((_, i) => {
          const x = i % 2 ? 60 + ((i * 37) % 80) : 940 + ((i * 53) % 80), y0 = 1500 + ((i * 211) % 300);
          const y = y0 - ((g * (1.2 + (i % 3) * 0.4) + i * 90) % 1500);
          return <path key={i} d="M 0 8 C -18 -10 -30 8 0 30 C 30 8 18 -10 0 8 Z" fill="#FFFDF5" opacity={0.1 + (i % 3) * 0.04} transform={`translate(${x} ${y}) scale(${1.2 + (i % 4) * 0.5})`} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${0.6 + 0.4 * ls})`, opacity: Math.min(1, ls * 1.5)}}>
        <Logo w={560} color="#FFFDF5" />
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 900, textAlign: 'center', fontFamily: MONT, fontWeight: 600, fontSize: 64, lineHeight: 1.22, color: '#FFFDF5', opacity: Math.min(1, ts * 1.4), transform: `translateY(${(1 - ts) * 30}px)`}}>
        Personalized matchmaking<br />for over-50s
      </div>
    </AbsoluteFill>
  );
};

// ---------- B: no apps; a real person who listens ----------
const AVATAR_COLS = ['#D9A77E', '#8C5B3D', '#F0C6A6', '#B5835F', '#E2B594', '#6F432A'];
const SHIRT_COLS = ['#6D88A8', '#D27F6C', '#8C9A6A', '#B07CC6', '#E3B23C', '#5C6B3D'];
const SwipeCard: React.FC<{i: number}> = ({i}) => (
  <g>
    <rect x={-170} y={-230} width={340} height={460} rx={26} fill="#FFFFFF" />
    <rect x={-158} y={-218} width={316} height={330} rx={18} fill={['#E8DCC4', '#DCE3CF', '#F2DDD3', '#DCE6EC'][i % 4]} />
    <circle cx={0} cy={-90} r={62} fill={AVATAR_COLS[i % 6]} />
    <path d="M -110 112 Q -110 0 0 0 Q 110 0 110 112 Z" fill={SHIRT_COLS[(i * 5) % 6]} />
    <rect x={-140} y={132} width={180} height={22} rx={11} fill="#3A3F33" opacity={0.75} />
    <rect x={-140} y={168} width={250} height={16} rx={8} fill="#3A3F33" opacity={0.25} />
    <rect x={-140} y={196} width={200} height={16} rx={8} fill="#3A3F33" opacity={0.25} />
  </g>
);

const SceneB: React.FC<{g: number}> = ({g}) => {
  const pop = usePop();
  // swipes get faster from "No endless swiping"
  const t0 = B_AT + 4;
  const swipeTimes: number[] = [];
  for (let t = t0, k = 0; t < Math.round(w5[5]) - 2; k++) { swipeTimes.push(t); t += g < 0 ? 14 : k < 2 ? 14 : k < 4 ? 9 : 6; }
  const done = swipeTimes.filter((t) => g >= t + 8).length;
  const phoneIn = pop(g, B_AT, 14);
  const phoneOut = interpolate(g, [Math.round(w5[5]) - 4, Math.round(w5[5]) + 10], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const callIn = pop(g, Math.round(w5[6]), 13);
  const ring = (k: number) => ((g - Math.round(w5[6]) + k * 14) % 42) / 42;
  return (
    <AbsoluteFill style={{background: EVE.cream}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {/* the phone full of swipe cards */}
        <g transform={`translate(540 ${1010 + (1 - phoneIn) * 600 + phoneOut * 1100}) rotate(${phoneOut * 18}) scale(${0.9 + 0.1 * phoneIn})`} opacity={phoneIn > 0 ? 1 : 0}>
          <rect x={-230} y={-430} width={460} height={860} rx={64} fill="#2E3424" />
          <rect x={-206} y={-404} width={412} height={808} rx={46} fill="#F4F1E8" />
          <rect x={-60} y={-392} width={120} height={22} rx={11} fill="#2E3424" />
          {[2, 1, 0].map((d) => {
            const k = done + d;
            const t = swipeTimes[done];
            const p = d === 0 && t !== undefined ? interpolate(g, [t, t + 8], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 0;
            const dir = k % 2 ? 1 : -1;
            return (
              <g key={k} transform={`translate(${dir * p * 620} ${-20 + d * 14 - p * 60}) rotate(${dir * p * 28}) scale(${1 - d * 0.04})`}>
                <SwipeCard i={k} />
              </g>
            );
          })}
          {/* pass / like buttons */}
          <circle cx={-90} cy={320} r={42} fill="#FFFFFF" /><path d="M -104 306 L -76 334 M -76 306 L -104 334" stroke="#C0504D" strokeWidth={7} strokeLinecap="round" />
          <circle cx={90} cy={320} r={42} fill="#FFFFFF" /><path d="M 90 312 C 76 296 62 316 90 338 C 118 316 104 296 90 312 Z" fill="#D9534F" />
        </g>
        {/* a real person who listens: the site's phone icon, ringing, with a listening waveform */}
        {callIn > 0 && (
          <g transform={`translate(540 960) scale(${callIn})`}>
            {[0, 1, 2].map((k) => (
              <circle key={k} r={170 + ring(k) * 170} fill="none" stroke={EVE.olive} strokeWidth={6} opacity={(1 - ring(k)) * 0.5} />
            ))}
            <circle r={170} fill={EVE.sage} stroke={EVE.olive} strokeWidth={8} />
            <g transform="translate(-86 -86) scale(7.2)">
              <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill="none" stroke={EVE.olive} strokeWidth={1.3} strokeLinejoin="round" />
            </g>
            {Array.from({length: 15}).map((_, i) => {
              const h = 16 + Math.abs(Math.sin(g / 3 + i * 0.9) * Math.sin(g / 7 + i * 0.4)) * 70;
              return <rect key={i} x={-210 + i * 30} y={300 - h / 2} width={16} height={h} rx={8} fill={EVE.olive} opacity={0.8} />;
            })}
          </g>
        )}
      </svg>
      <Cap g={g} text="No apps." at={Math.round(w5[0])} out={Math.round(w5[5]) - 6} y={300} />
      <Cap g={g} text="No endless swiping." at={Math.round(w5[2])} out={Math.round(w5[5]) - 6} y={412} />
      <Cap g={g} text={"Just a real person\nwho listens."} at={Math.round(w5[5])} out={C_AT - 8} y={340} size={62} />
    </AbsoluteFill>
  );
};

// ---------- C: profile, screening, introduction ----------
const Tag: React.FC<{text: string; s: number}> = ({text, s}) => (
  <div style={{fontFamily: MONT, fontWeight: 700, fontSize: 30, color: EVE.oliveDark, background: EVE.sage, padding: '8px 20px 10px', borderRadius: 999, opacity: Math.min(1, s * 1.5), transform: `scale(${0.7 + 0.3 * s})`, whiteSpace: 'nowrap'}}>{text}</div>
);

const ProfileCard: React.FC<{who: 'ruth' | 'walter'; x: number; y: number; s: number; tags: string[]; tagAt: number[]; g: number}> = ({who, x, y, s, tags, tagAt, g}) => {
  const pop = usePop();
  const ring = who === 'ruth' ? '#D27F6C' : '#6D88A8';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 880, height: 290, transform: `translate(-50%, -50%) scale(${s})`, opacity: Math.min(1, s * 2), background: '#FFFDF5', borderRadius: 40, boxShadow: '0 16px 40px rgba(46,52,36,0.16)', display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', boxSizing: 'border-box'}}>
      <svg width={200} height={200} viewBox="-100 -100 200 200" style={{flex: 'none'}}>
        <circle r={98} fill={ring} />
        <clipPath id={`pc-${who}`}><circle r={90} /></clipPath>
        <circle r={90} fill={EVE.sage} />
        <g clipPath={`url(#pc-${who})`}>
          {who === 'ruth'
            ? <g transform="scale(1.38) translate(0 790)"><RuthHead uid="pc-r" expr="smile" blink={g % 90 > 86 ? 1 : 0} look={0} /></g>
            : <g transform="scale(1.27) translate(0 826)"><WalterHead uid="pc-w" expr="smile" blink={g % 80 > 76 ? 1 : 0} look={0} /></g>}
        </g>
      </svg>
      <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
        <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 52, color: EVE.oliveDark}}>{who === 'ruth' ? 'Ruth, 64' : 'Walter, 67'}</div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, width: 560}}>
          {tags.map((t, i) => <Tag key={t} text={t} s={pop(g, tagAt[i], 14)} />)}
        </div>
      </div>
    </div>
  );
};

const MiniCard: React.FC<{i: number}> = ({i}) => (
  <g>
    <rect x={-34} y={-44} width={68} height={88} rx={10} fill="#FFFDF5" />
    <circle cx={0} cy={-14} r={15} fill={AVATAR_COLS[i % 6]} />
    <path d="M -22 14 Q -22 0 0 0 Q 22 0 22 14 Z" fill={SHIRT_COLS[(i * 7) % 6]} />
    <rect x={-22} y={22} width={44} height={7} rx={3.5} fill="#3A3F33" opacity={0.3} />
  </g>
);

const SceneC: React.FC<{g: number}> = ({g}) => {
  const pop = usePop();
  const know = Math.round(w6[3]);       // "know"
  const screen = Math.round(w6[5]);     // "screen"
  const cands = Math.round(w6[8]);      // "candidates"
  const intro = Math.round(w6[10]);     // "introduce"
  const ruthIn = pop(g, C_AT + 2, 13);
  // Ruth's card rises to the top while the candidate grid fills the space below
  const ruthY = interpolate(g, [screen - 4, screen + 10], [900, 640], {...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1)}) + interpolate(g, [intro - 4, intro + 12], [0, 40], {...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1)});
  const gridIn = (i: number) => pop(g, screen + (i % 37) * 0.5, 16);
  const filt = interpolate(g, [cands - 2, cands + 16], [0, 1], clamp);
  const walterIn = pop(g, cands + 14, 13);
  const walterY = 1060 - interpolate(g, [intro - 4, intro + 12], [0, 30], {...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1)});
  const heart = pop(g, intro + 10, 10);
  const KEEP = 47; // the one candidate that becomes Walter
  const cols = 11, rows = 7;
  return (
    <AbsoluteFill style={{background: EVE.cream}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {g >= screen && walterIn < 1 && Array.from({length: cols * rows}).map((_, i) => {
          const cx = 90 + (i % cols) * 90, cy = 860 + Math.floor(i / cols) * 104;
          const s = gridIn(i);
          // filter: everyone but one fades out, in a scattered order
          const order = ((i * 53) % 77) / 77;
          const out = i === KEEP ? 0 : interpolate(filt, [order * 0.7, order * 0.7 + 0.3], [0, 1], clamp);
          const tox = i === KEEP ? interpolate(walterIn, [0, 1], [0, 540 - cx]) : 0;
          const toy = i === KEEP ? interpolate(walterIn, [0, 1], [0, 1060 - cy]) : 0;
          return <g key={i} transform={`translate(${cx + tox} ${cy + toy}) scale(${s * (1 - out * 0.4)})`} opacity={(1 - out) * (1 - (i === KEEP ? walterIn : 0))}><MiniCard i={i} /></g>;
        })}
      </svg>
      <ProfileCard who="ruth" x={540} y={ruthY} s={ruthIn} g={g} tags={['Gardening', 'Sunday markets', 'A good laugh']} tagAt={[know - 4, know + 2, know + 8]} />
      {walterIn > 0 && <ProfileCard who="walter" x={540} y={walterY} s={walterIn} g={g} tags={['Tomatoes', 'Market day', 'His own jokes']} tagAt={[cands + 22, cands + 27, cands + 32]} />}
      {heart > 0 && (
        // the heart sits in the gap between the two avatars, clear of every name and tag
        <div style={{position: 'absolute', left: 240, top: (ruthY + walterY) / 2, transform: `translate(-50%, -50%) scale(${heart})`}}>
          <svg width={110} height={110} viewBox="-65 -65 130 130">
            <circle r={62} fill={EVE.olive} stroke="#FFFDF5" strokeWidth={8} />
            <path d="M 0 -6 C -20 -32 -46 -8 0 26 C 46 -8 20 -32 0 -6 Z" fill="#FFFDF5" />
          </svg>
        </div>
      )}
      <Cap g={g} text="We get to know you." at={C_AT + 4} out={screen - 6} y={330} />
      <Cap g={g} text={"We screen thousands\nof candidates."} at={screen} out={intro - 8} y={340} size={62} />
      <Cap g={g} text={"And introduce you to someone\nyou'd never have met on your own."} at={intro} y={340} size={46} />
    </AbsoluteFill>
  );
};

// cold: start straight on the olive brand screen (used by the 30s cut, which opens here) instead of irising in from the map
export const EveBlock: React.FC<{cold?: boolean}> = ({cold = false}) => {
  const local = useCurrentFrame();
  const g = local + EVE_START;
  // olive iris opens from the middle of the five-mile line
  const iris = cold ? 1 : interpolate(local, [0, 16], [0, 1], {...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1)});
  const r = iris * Math.hypot(W, H);
  // A -> B: olive slides up; B -> C: push left
  const ab = interpolate(g, [B_AT, B_AT + 14], [0, 1], {...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1)});
  const bc = interpolate(g, [C_AT, C_AT + 14], [0, 1], {...clamp, easing: Easing.bezier(0.6, 0, 0.3, 1)});
  return (
    <AbsoluteFill style={{background: EVE.cream}}>
      {iris < 1 && (
        <Sequence from={-APART_FRAMES} layout="none"><AbsoluteFill><Apart /></AbsoluteFill></Sequence>
      )}
      {g >= C_AT && <AbsoluteFill style={{transform: `translateX(${(1 - bc) * W}px)`}}><SceneC g={g} /></AbsoluteFill>}
      {g >= B_AT && bc < 1 && <AbsoluteFill style={{transform: `translateX(${-bc * W}px)`}}><SceneB g={g} /></AbsoluteFill>}
      {ab < 1 && (
        <AbsoluteFill style={{clipPath: `circle(${r}px at ${LINE_MID[0]}px ${LINE_MID[1]}px)`, transform: `translateY(${-ab * H}px)`}}>
          <SceneA g={g} cold={cold} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
