// Walter, 67: retired, keeps a vegetable garden, laughs at his own jokes.
// Local coordinates: feet on y = 0, centred on x = 0, about 905 px tall.
import React from 'react';
import {Arm, ArmSpec, Eye, Mouth, Mug, Pose, Skin, solveArm} from './rig';

export const WALTER_SKIN: Skin = {base: '#8C5B3D', shade: '#6F432A', light: '#A3714F', blush: '#B5523E', line: '#4E2E1C'};
const HAIR = '#D9D5CD';
const HAIR_SH = '#AFA99F';
const INK = '#2A1C14';
const SHIRT = '#6D88A8';
const SHIRT_SH = '#4F6886';
const KHAKI = '#C4AB7E';
const KHAKI_SH = '#A88E62';

export const HEAD_K = 1.14;

const ARM: ArmSpec = {
  pivot: [-90, -696], upperLen: 158, upperW: 42, foreLen: 146, foreW: 36,
  sleeve: SHIRT, sleeveShade: SHIRT_SH, fullSleeve: false, cuff: SHIRT, skin: WALTER_SKIN, handScale: 1.12,
};

export const WalterHead: React.FC<{expr: Pose['expr']; blink: number; look: number; uid: string}> = ({expr = 'smile', blink, look, uid}) => {
  const s = WALTER_SKIN;
  const e = expr ?? 'smile';
  const browLift = e === 'surprised' ? -7 : e === 'laugh' ? -3 : 0;
  return (
    <g>
      {/* ears */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <ellipse cx={58 * d} cy={-820} rx={11} ry={18} fill={s.base} />
          <path d={`M ${56 * d} -830 Q ${63 * d} -822 ${57 * d} -810`} fill="none" stroke={s.shade} strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
      {/* face */}
      <path id={`${uid}-face`} d="M -56 -850 Q -58 -790 -44 -767 Q -26 -746 0 -744 Q 26 -746 44 -767 Q 58 -790 56 -850 Q 54 -899 0 -901 Q -54 -899 -56 -850 Z" fill={s.base} />
      <clipPath id={`${uid}-fc`}><use href={`#${uid}-face`} /></clipPath>
      <g clipPath={`url(#${uid}-fc)`}>
        {/* form shading on the far side and under the brow */}
        <path d="M 30 -905 Q 62 -860 52 -790 Q 40 -752 8 -740 L 70 -740 L 70 -905 Z" fill={s.shade} opacity={0.45} />
        <ellipse cx={-18} cy={-872} rx={26} ry={12} fill={s.light} opacity={0.5} />
      </g>
      {/* cropped grey hair, receding at the temples */}
      <path d="M -58 -836 Q -63 -888 -22 -905 Q 0 -912 24 -906 Q 63 -892 58 -836 L 53 -838 Q 52 -864 40 -874 Q 22 -868 4 -874 Q -18 -880 -36 -874 Q -50 -864 -53 -838 Z" fill={HAIR} />
      <path d="M 24 -906 Q 63 -892 58 -836 L 53 -838 Q 52 -864 40 -874 Q 46 -890 24 -906 Z" fill={HAIR_SH} />
      <path d="M -40 -890 q 8 -6 16 -4 M -10 -898 q 8 -4 16 -2 M 14 -896 q 8 0 14 4" stroke={HAIR_SH} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {/* side hair at the temples */}
      <path d="M -58 -846 L -51 -846 L -52 -808 Q -56 -812 -59 -818 Z" fill={HAIR} />
      <path d="M 58 -846 L 51 -846 L 52 -808 Q 56 -812 59 -818 Z" fill={HAIR_SH} />
      {/* cheeks: a faint warmth only, strong blush reads as a band on darker skin */}
      <ellipse cx={-33} cy={-808} rx={11} ry={6} fill={s.blush} opacity={0.14} />
      <ellipse cx={33} cy={-808} rx={11} ry={6} fill={s.blush} opacity={0.14} />
      {/* neat short beard joined to the moustache, framing the mouth */}
      <path d="M -57 -824 Q -46 -800 -27 -792 Q -14 -799 0 -797 Q 14 -799 27 -792 Q 46 -800 57 -824 Q 59 -786 43 -763 Q 24 -741 0 -739 Q -24 -741 -43 -763 Q -59 -786 -57 -824 Z" fill={HAIR} />
      <path d="M 57 -824 Q 59 -786 43 -763 Q 24 -741 0 -739 Q 22 -750 36 -768 Q 50 -790 50 -808 Z" fill={HAIR_SH} opacity={0.75} />
      {/* lower lip patch so the mouth sits on skin, not on grey */}
      <path d="M -17 -783 Q 0 -786 17 -783 Q 12 -773 0 -772 Q -12 -773 -17 -783 Z" fill={s.base} />
      <path d="M -10 -774 Q 0 -771 10 -774" fill="none" stroke={s.shade} strokeWidth={2} strokeLinecap="round" />
      <g fill="none" stroke={HAIR_SH} strokeWidth={1.8} strokeLinecap="round">
        {[-44, -34, -22, 22, 34, 44].map((x, i) => (
          <path key={i} d={`M ${x} ${-778 + Math.abs(x) * 0.12} l ${x > 0 ? 2 : -2} 8`} />
        ))}
        <path d="M -10 -754 l -1 7 M 0 -752 l 0 8 M 10 -754 l 1 7" />
        <path d="M -22 -793 l -3 5 M -12 -796 l -2 6 M 12 -796 l 2 6 M 22 -793 l 3 5" />
      </g>
      <g transform="translate(0 -778)"><Mouth expr={e} ink={INK} w={0.95} /></g>
      {/* nose */}
      <path d="M -2 -838 Q 4 -818 11 -806 Q 6 -799 -1 -801" fill="none" stroke={s.shade} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={-6} cy={-803} rx={5} ry={3} fill={s.line} opacity={0.35} />
      <ellipse cx={8} cy={-803} rx={4} ry={2.6} fill={s.line} opacity={0.35} />
      <ellipse cx={1} cy={-812} rx={6} ry={4} fill={s.light} opacity={0.45} />
      {/* eyes, crow's feet */}
      <g transform="translate(-22 -826)"><Eye expr={e} blink={blink} look={look} side={-1} ink={INK} lid={s.shade} /></g>
      <g transform="translate(22 -826)"><Eye expr={e} blink={blink} look={look} side={1} ink={INK} lid={s.shade} /></g>
      {(e === 'smile' || e === 'grin' || e === 'laugh') && (
        <path d="M -40 -828 l -6 -3 M -40 -823 l -7 1 M 40 -828 l 6 -3 M 40 -823 l 7 1" stroke={s.line} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
      )}
      {/* brows */}
      <g transform={`translate(0 ${browLift})`}>
        <path d="M -37 -846 Q -24 -855 -9 -848 L -10 -843 Q -24 -848 -36 -841 Z" fill={HAIR} stroke={HAIR_SH} strokeWidth={1.2} />
        <path d="M 37 -846 Q 24 -855 9 -848 L 10 -843 Q 24 -848 36 -841 Z" fill={HAIR} stroke={HAIR_SH} strokeWidth={1.2} />
      </g>
      {/* forehead lines */}
      <path d="M -20 -862 Q 0 -866 20 -862 M -14 -870 Q 0 -873 14 -870" fill="none" stroke={s.shade} strokeWidth={1.6} strokeLinecap="round" opacity={0.7} />
      {/* round glasses */}
      <g fill="none" stroke="#3A2A20" strokeWidth={3.4}>
        <rect x={-41} y={-842} width={36} height={30} rx={12} />
        <rect x={5} y={-842} width={36} height={30} rx={12} />
        <path d="M -5 -830 Q 0 -834 5 -830" />
        <path d="M -41 -832 L -56 -834 M 41 -832 L 56 -834" />
      </g>
      <path d="M -36 -838 l 8 -2 M 10 -838 l 8 -2" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

export const Walter: React.FC<{pose?: Pose; uid: string; t?: number; prop?: React.ReactNode}> = ({pose = {} as Pose, uid, t = 0, prop}) => {
  const s = WALTER_SKIN;
  const {head = 0, lean = 0, lShoulder = 6, lElbow = -8, lHand = 'relaxed', rShoulder = 6, rElbow = -8, rHand = 'relaxed', expr = 'smile', blink = 0, look = 0} = pose;
  const plaid = `${uid}-plaid`;
  const shirtClip = `${uid}-shirt`;
  const arm: ArmSpec = {...ARM, sleeve: `url(#${plaid})`};
  const L = pose.lTarget ? solveArm(arm, pose.lTarget, false) : {shoulder: lShoulder, elbow: lElbow};
  const R = pose.rTarget ? solveArm(arm, pose.rTarget, true) : {shoulder: rShoulder, elbow: rElbow};
  return (
    <g>
      <defs>
        <pattern id={plaid} width={34} height={34} patternUnits="userSpaceOnUse">
          <rect width={34} height={34} fill={SHIRT} />
          <rect x={0} y={0} width={12} height={34} fill={SHIRT_SH} opacity={0.55} />
          <rect x={0} y={0} width={34} height={12} fill={SHIRT_SH} opacity={0.55} />
          <rect x={22} y={0} width={2} height={34} fill="#EDE6D0" opacity={0.55} />
          <rect x={0} y={22} width={34} height={2} fill="#EDE6D0" opacity={0.55} />
          <rect x={5} y={0} width={1.4} height={34} fill="#B9473C" opacity={0.5} />
          <rect x={0} y={5} width={34} height={1.4} fill="#B9473C" opacity={0.5} />
        </pattern>
      </defs>
      {/* ground shadow */}
      <ellipse cx={0} cy={2} rx={120} ry={14} fill="#000" opacity={0.1} />
      {/* shoes */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d} 1)`}>
          <path d="M -72 -34 L -16 -34 L -12 -10 Q -12 0 -20 0 L -92 0 Q -102 0 -98 -12 Q -92 -30 -72 -34 Z" fill="#5A3A28" />
          <path d="M -98 -6 L -12 -6 L -12 0 L -96 0 Q -100 -2 -98 -6 Z" fill="#2E2019" />
          <path d="M -76 -30 Q -60 -22 -40 -30" fill="none" stroke="#7B5640" strokeWidth={3} strokeLinecap="round" />
        </g>
      ))}
      {/* trousers */}
      <path d="M -80 -482 L 80 -482 Q 86 -410 84 -330 Q 80 -180 70 -32 L 14 -32 Q 10 -180 4 -318 L -4 -318 Q -10 -180 -14 -32 L -70 -32 Q -80 -180 -84 -330 Q -86 -410 -80 -482 Z" fill={KHAKI} />
      <path d="M 40 -482 L 80 -482 Q 86 -410 84 -330 Q 80 -180 70 -32 L 50 -32 Q 58 -200 54 -340 Q 50 -420 40 -482 Z" fill={KHAKI_SH} opacity={0.75} />
      <path d="M -14 -32 Q -10 -180 -4 -318 L -18 -300 Q -26 -180 -30 -32 Z" fill={KHAKI_SH} opacity={0.5} />
      <path d="M -44 -300 Q -44 -160 -42 -40 M 42 -300 Q 44 -160 42 -40" stroke="#D9C59C" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M -60 -470 Q -54 -440 -38 -432 M 60 -470 Q 54 -440 38 -432" stroke={KHAKI_SH} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${lean} 0 -480)`}>
        {/* upper arms sit behind the torso */}
        <Arm spec={arm} shoulder={L.shoulder} elbow={L.elbow} hand={lHand} part="upper" />
        <Arm spec={arm} shoulder={R.shoulder} elbow={R.elbow} hand={rHand} mirror part="upper" />
        {/* neck */}
        <rect x={-23} y={-768} width={46} height={52} fill={s.base} />
        <path d="M -23 -760 Q 0 -740 23 -760 L 23 -740 L -23 -740 Z" fill={s.shade} opacity={0.6} />
        {/* shirt body */}
        <path id={shirtClip} d="M -40 -730 Q -96 -724 -110 -700 L -100 -580 Q -100 -520 -84 -488 L 84 -488 Q 100 -520 100 -580 L 110 -700 Q 96 -724 40 -730 Z" fill={`url(#${plaid})`} />
        <clipPath id={`${shirtClip}-c`}><use href={`#${shirtClip}`} /></clipPath>
        <g clipPath={`url(#${shirtClip}-c)`}>
          <path d="M 52 -740 Q 92 -640 76 -480 L 120 -480 L 120 -740 Z" fill="#000" opacity={0.18} />
          <path d="M -96 -600 Q -40 -560 0 -566 Q 40 -560 96 -600" fill="none" stroke="#000" strokeWidth={3} opacity={0.1} />
          <path d="M -70 -520 Q -30 -500 0 -510 M 70 -520 Q 30 -500 0 -510" fill="none" stroke="#000" strokeWidth={2.5} opacity={0.12} />
        </g>
        {/* open collar: skin V, then collar points */}
        <path d="M -24 -730 L 0 -684 L 24 -730 Z" fill={s.base} />
        <path d="M -8 -712 L 0 -690 L 8 -712" fill={s.shade} opacity={0.4} />
        <path d="M -42 -732 L -24 -732 L 2 -680 L -22 -694 Z" fill={`url(#${plaid})`} stroke={SHIRT_SH} strokeWidth={2} strokeLinejoin="round" />
        <path d="M 42 -732 L 24 -732 L -2 -680 L 22 -694 Z" fill={`url(#${plaid})`} stroke={SHIRT_SH} strokeWidth={2} strokeLinejoin="round" />
        {/* placket and buttons */}
        <path d="M 0 -684 L 0 -490" stroke={SHIRT_SH} strokeWidth={3} />
        {[-660, -616, -572, -528].map((y) => <circle key={y} cx={5} cy={y} r={3.6} fill="#EDE6D3" />)}
        {/* chest pocket with a pencil */}
        <rect x={-74} y={-660} width={4} height={30} rx={2} fill="#E3B23C" transform="rotate(-6 -72 -660)" />
        <path d="M -82 -646 L -42 -646 L -44 -606 Q -62 -600 -80 -606 Z" fill={`url(#${plaid})`} stroke={SHIRT_SH} strokeWidth={2} />
        <path d="M -83 -650 L -41 -650 L -42 -638 L -82 -638 Z" fill={SHIRT_SH} />
        {/* belt */}
        <rect x={-82} y={-494} width={164} height={18} rx={3} fill="#3B2A20" />
        <rect x={-12} y={-497} width={24} height={24} rx={3} fill="none" stroke="#C9B27C" strokeWidth={4} />
        {/* arms */}
        <Arm spec={arm} shoulder={L.shoulder} elbow={L.elbow} hand={lHand} mug={prop ?? <Mug t={t} />} part="lower" />
        <Arm spec={arm} shoulder={R.shoulder} elbow={R.elbow} hand={rHand} mirror mug={prop ?? <Mug t={t} />} part="lower" />
        {/* head, scaled up a touch so faces read on a phone */}
        <g transform={`rotate(${head} 0 -750) translate(0 -750) scale(${HEAD_K}) translate(0 750)`}>
          <WalterHead expr={expr} blink={blink} look={look} uid={uid} />
        </g>
      </g>
    </g>
  );
};
