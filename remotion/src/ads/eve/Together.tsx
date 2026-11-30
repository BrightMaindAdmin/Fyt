// Block 4: "Now it's coffee for two. / True love is ageless. / Get started today at evematchmaking.com."
// Iris from the introduction heart into a café: Ruth and Walter together, mugs clink on "two".
// Then the olive end card: logo, line, CTA button (site's yellow), URL. Holds to 45s. No phone number (Stefan).
import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EVE, MONT} from './theme';
import {Caption, lerp, Breath} from './Opening';
import {EveBlock, EVE_FRAMES, EVE_START} from './EveBlock';
import {Ruth} from './Ruth';
import {Walter} from './Walter';
import {Mug} from './rig';
import {LOGO_PATH, LOGO_VB} from './logo';
import {VO_LINES} from './vo';

const W = 1080, H = 1920;
export const AD_TOTAL = 1350; // 45s
export const TOGETHER_START = EVE_START + EVE_FRAMES;
export const TOGETHER_FRAMES = AD_TOTAL - TOGETHER_START;
const w7 = VO_LINES[7].words; // Now it's coffee for two.
const w9 = VO_LINES[9].words; // Get started today at evematchmaking.com.
export const END_AT = Math.round(VO_LINES[8].t0) - 16; // olive end card slides up
const HEART: [number, number] = [240, 855];     // where EveBlock's heart sits at the end
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const inOut = Easing.bezier(0.6, 0, 0.3, 1);

const R = {x: 350, feet: 1600, k: 1.3};
const Wt = {x: 735, feet: 1620, k: 1.3};

const Cafe: React.FC<{g: number}> = ({g}) => {
  const two = Math.round(w7[4]);
  // mugs: held at the chest, lean in to clink on "two", settle back a little
  // Toast: angles, not IK. Elbows stay under the shoulders and only the forearms rise, so the arms arc naturally.
  // Clink angles solved offline so the two mugs meet at x 540, y ~820 (wrists 537,766 and 550,764).
  const reach = lerp(g, two - 14, two, 0, 1) - lerp(g, two + 6, two + 20, 0, 0.12);
  // Start with mugs held at the chest (the cast-sheet pose) and lift up and over into the clink:
  // the forearm rotates through vertical, never through straight, so the arm never flails out low.
  // -207 / -204 are the solved clink angles (153 / 156) expressed the long way round.
  const rArm = {s: 8 + (2 - 8) * reach, e: -142 + (-207 + 142) * reach};
  const wArm = {s: 6 + (-13 - 6) * reach, e: -138 + (-204 + 138) * reach};
  const spark = g < two ? 0 : interpolate(g - two, [0, 4, 16], [0, 1, 0], clamp);
  const heartUp = g < two + 2 ? -1 : (g - two - 2) / 40;
  const laughing = g >= two && g < two + 34;
  const lamp = (x: number) => (
    <g key={x}>
      <line x1={x} y1={0} x2={x} y2={250} stroke="#5C4A3A" strokeWidth={3} />
      <circle cx={x} cy={292} r={70} fill="#FFF3C4" opacity={0.25} />
      <path d={`M ${x - 46} 290 Q ${x} 220 ${x + 46} 290 Z`} fill={EVE.olive} />
      <ellipse cx={x} cy={292} rx={20} ry={8} fill="#FFF3C4" />
    </g>
  );
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {/* walls, window, lamps */}
      <rect width={W} height={H} fill="#F3E6D3" />
      <rect x={0} y={1100} width={W} height={500} fill={EVE.olive} />
      <rect x={0} y={1092} width={W} height={14} fill={EVE.oliveDark} />
      <g>
        <rect x={250} y={380} width={580} height={560} rx={12} fill="#FFFDF5" />
        <rect x={270} y={400} width={540} height={520} fill="#DCEBEC" />
        <path d="M 270 760 Q 420 700 560 740 Q 700 690 810 730 L 810 920 L 270 920 Z" fill="#B9C79A" />
        {[330, 470, 720].map((x, i) => <g key={x}><rect x={x - 5} y={700 + i * 10} width={10} height={60} fill="#7A5B3E" /><circle cx={x} cy={690 + i * 10} r={44} fill={i % 2 ? '#8FA46A' : '#9DB07A'} /></g>)}
        <rect x={535} y={400} width={10} height={520} fill="#FFFDF5" />
        <rect x={270} y={640} width={540} height={10} fill="#FFFDF5" />
        <path d="M 290 420 L 360 420 L 300 520 Z" fill="#FFFFFF" opacity={0.5} />
      </g>
      {[150, 540, 930].map(lamp)}
      {/* chalkboard and a shelf plant */}
      <g transform="translate(40 470)">
        <rect width={170} height={220} rx={10} fill="#8C6B4A" />
        <rect x={12} y={12} width={146} height={196} rx={4} fill="#2F3A2A" />
        <text x={85} y={64} textAnchor="middle" fontFamily={MONT} fontWeight={700} fontSize={30} fill="#F4EFE4">Coffee</text>
        <path d="M 40 90 L 130 90 M 40 120 L 120 120 M 40 150 L 126 150 M 40 180 L 110 180" stroke="#F4EFE4" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      </g>
      <rect x={890} y={600} width={170} height={14} rx={4} fill="#8C6B4A" />
      <g transform="translate(975 600)">
        {[-40, -20, 0, 20, 40].map((x, i) => <path key={i} d={`M 0 -30 Q ${x} -90 ${x * 1.6} ${-120 - (i % 2) * 20}`} stroke="#6E8B4A" strokeWidth={10} fill="none" strokeLinecap="round" />)}
        <path d="M -34 -34 L 34 -34 L 28 0 L -28 0 Z" fill="#C8734A" />
      </g>
      {/* the two of them */}
      <g transform={`translate(${R.x} ${R.feet}) scale(${R.k})`}>
        <Ruth uid="cf-r" t={g / 8} pose={{
          head: laughing ? -3 : 5, lean: Breath(g, 0.3) + 1.5, expr: laughing ? 'laugh' : 'grin', look: 0.9, blink: g % 76 > 72 ? 1 : 0,
          lShoulder: 6, lElbow: -14, lHand: 'relaxed',
          rShoulder: rArm.s, rElbow: rArm.e, rHand: 'mug',
        }} prop={<g transform="scale(1.35)"><Mug t={g / 8} /></g>} />
      </g>
      <g transform={`translate(${Wt.x} ${Wt.feet}) scale(${Wt.k})`}>
        <Walter uid="cf-w" t={g / 8} pose={{
          head: laughing ? 3 : -5, lean: Breath(g, 1.8) - 1.5, expr: laughing ? 'laugh' : 'grin', look: -0.9, blink: g % 84 > 80 ? 1 : 0,
          lShoulder: wArm.s, lElbow: wArm.e, lHand: 'mug',
          rShoulder: 6, rElbow: -12, rHand: 'relaxed',
        }} prop={<g transform="scale(1.18)"><Mug t={g / 8 + 3} /></g>} />
      </g>
      {/* café table in front */}
      <ellipse cx={540} cy={1186} rx={330} ry={46} fill="#E9E1D0" />
      <ellipse cx={540} cy={1180} rx={330} ry={44} fill="#F8F4EA" />
      <rect x={526} y={1216} width={28} height={370} fill="#3B3328" />
      <ellipse cx={540} cy={1588} rx={110} ry={16} fill="#3B3328" />
      {/* bud vase with one of Ruth's tulips */}
      <g transform="translate(540 1176)">
        <path d="M 0 -8 Q -6 -60 2 -96" stroke="#5E7D45" strokeWidth={4} fill="none" />
        <path d="M -12 -116 L -6 -102 L 2 -120 L 8 -102 L 14 -116 Q 16 -92 2 -92 Q -14 -92 -12 -116 Z" fill="#E86F6F" />
        <path d="M -12 0 Q -18 -30 -6 -40 L 8 -40 Q 20 -30 14 0 Z" fill="#CFE3E6" opacity={0.9} />
      </g>
      {/* floor */}
      <rect x={0} y={1590} width={W} height={330} fill="#C9A47C" />
      {Array.from({length: 9}).map((_, i) => <line key={i} x1={i * 130} y1={1590} x2={i * 130 - 40} y2={H} stroke="#B58F66" strokeWidth={4} />)}
      {/* clink */}
      {spark > 0 && (
        <g transform="translate(540 800)" opacity={spark}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1={0} y1={-34} x2={0} y2={-34 - 26 * spark} stroke="#E3B23C" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
          ))}
        </g>
      )}
      {heartUp >= 0 && heartUp <= 1 && (
        <path d="M 0 8 C -22 -14 -38 8 0 36 C 38 8 22 -14 0 8 Z" fill="#D9534F" opacity={1 - heartUp} transform={`translate(${540 + Math.sin(heartUp * 6) * 14} ${800 - heartUp * 260}) scale(${1 + heartUp * 0.6})`} />
      )}
    </svg>
  );
};

const EndCard: React.FC<{g: number}> = ({g}) => {
  const {fps} = useVideoConfig();
  const pop = (at: number, damping = 13) => (g < at ? 0 : spring({frame: g - at, fps, config: {damping, stiffness: 150, mass: 0.7}}));
  const logo = pop(END_AT + 6, 11);
  const line = pop(Math.round(VO_LINES[8].t0) - 2, 15);
  const btn = pop(Math.round(w9[0]) - 2, 11);
  const url = pop(Math.round(w9[4]) - 4, 15);
  const pulse = g > Math.round(w9[4]) + 20 ? 1 + Math.sin((g - w9[4]) / 7) * 0.025 : 1;
  return (
    <AbsoluteFill style={{background: EVE.olive}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 9}).map((_, i) => {
          const x = i % 2 ? 60 + ((i * 37) % 80) : 940 + ((i * 53) % 80), y0 = 1500 + ((i * 211) % 300);
          const y = y0 - ((g * (1.2 + (i % 3) * 0.4) + i * 90) % 1500);
          return <path key={i} d="M 0 8 C -18 -10 -30 8 0 30 C 30 8 18 -10 0 8 Z" fill="#FFFDF5" opacity={0.1 + (i % 3) * 0.04} transform={`translate(${x} ${y}) scale(${1.2 + (i % 4) * 0.5})`} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${0.6 + 0.4 * logo})`, opacity: Math.min(1, logo * 1.5)}}>
        <svg width={460} height={(460 * LOGO_VB.h) / LOGO_VB.w} viewBox={`0 0 ${LOGO_VB.w} ${LOGO_VB.h}`} style={{overflow: 'visible'}}>
          <path d={LOGO_PATH} fill="#FFFDF5" fillRule="evenodd" />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 790, textAlign: 'center', fontFamily: MONT, fontWeight: 800, fontSize: 80, letterSpacing: -1, color: '#FFFDF5', opacity: Math.min(1, line * 1.4), transform: `translateY(calc(-50% + ${(1 - line) * 30}px))`}}>True love is ageless.</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) scale(${(0.7 + 0.3 * btn) * pulse})`, opacity: Math.min(1, btn * 1.5)}}>
        <div style={{fontFamily: MONT, fontWeight: 700, fontSize: 62, color: '#1E1E1E', background: '#FFF200', border: `6px solid ${EVE.oliveDark}`, padding: '24px 70px 28px', borderRadius: 999, boxShadow: '0 14px 34px rgba(0,0,0,0.22)'}}>Get started today</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: MONT, fontWeight: 700, fontSize: 56, color: '#FFFDF5', opacity: Math.min(1, url * 1.4), transform: `translateY(calc(-50% + ${(1 - url) * 24}px))`}}>evematchmaking.com</div>
    </AbsoluteFill>
  );
};

export const Together: React.FC = () => {
  const local = useCurrentFrame();
  const g = local + TOGETHER_START;
  const iris = interpolate(local, [0, 16], [0, 1], {...clamp, easing: inOut});
  const end = interpolate(g, [END_AT, END_AT + 16], [0, 1], {...clamp, easing: inOut});
  return (
    <AbsoluteFill style={{background: EVE.cream}}>
      {iris < 1 && <Sequence from={-EVE_FRAMES} layout="none"><AbsoluteFill><EveBlock /></AbsoluteFill></Sequence>}
      {end < 1 && (
        <AbsoluteFill style={{clipPath: `circle(${iris * Math.hypot(W, H)}px at ${HEART[0]}px ${HEART[1]}px)`}}>
          <Cafe g={g} />
          <Caption text="Coffee for two." y={330} at={Math.round(w7[2]) - 6 - TOGETHER_START} out={END_AT - 8 - TOGETHER_START} />
        </AbsoluteFill>
      )}
      {end > 0 && <AbsoluteFill style={{transform: `translateY(${(1 - end) * H}px)`}}><EndCard g={g} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
