// Ruth, 64: former schoolteacher, loves her garden, Sunday markets and a good laugh.
// Local coordinates: feet on y = 0, centred on x = 0, about 870 px tall.
import React from 'react';
import {Arm, ArmSpec, Eye, Mouth, Mug, Pose, Skin, solveArm} from './rig';

export const RUTH_SKIN: Skin = {base: '#F0C6A6', shade: '#D9A281', light: '#FADCC4', blush: '#E8877A', line: '#B5765A'};
const HAIR = '#E7E4DE';
const HAIR_SH = '#BDB7AE';
const HAIR_HI = '#FAF9F6';
const INK = '#3A2A24';
const CARDI = '#D27F6C';
const CARDI_SH = '#B0614F';
const BLOUSE = '#FBF6EC';
const SKIRT = '#6F7F48';
const SKIRT_SH = '#55633A';

const ARM: ArmSpec = {
  pivot: [-82, -668], upperLen: 148, upperW: 38, foreLen: 134, foreW: 33,
  sleeve: CARDI, sleeveShade: CARDI_SH, fullSleeve: true, cuff: CARDI_SH, skin: RUTH_SKIN, handScale: 0.98,
};

export const HEAD_K = 1.14;

export const RuthHairBack: React.FC = () => (
  <path d="M -66 -800 Q -70 -868 0 -876 Q 70 -868 66 -800 Q 66 -760 72 -728 Q 52 -720 40 -738 L -40 -738 Q -52 -720 -72 -728 Q -66 -760 -66 -800 Z" fill={HAIR_SH} />
);

export const RuthHead: React.FC<{expr: Pose['expr']; blink: number; look: number; uid: string}> = ({expr = 'smile', blink, look, uid}) => {
  const s = RUTH_SKIN;
  const e = expr ?? 'smile';
  const browLift = e === 'surprised' ? -7 : e === 'laugh' ? -3 : 0;
  const lip = '#C7666A';
  return (
    <g>
      <RuthHairBack />
      {/* face */}
      <path id={`${uid}-face`} d="M -54 -800 Q -55 -752 -39 -733 Q -21 -716 0 -714 Q 21 -716 39 -733 Q 55 -752 54 -800 Q 52 -854 0 -856 Q -52 -854 -54 -800 Z" fill={s.base} />
      <clipPath id={`${uid}-fc`}><use href={`#${uid}-face`} /></clipPath>
      <g clipPath={`url(#${uid}-fc)`}>
        <path d="M 28 -860 Q 60 -800 46 -748 Q 34 -722 6 -712 L 70 -712 L 70 -860 Z" fill={s.shade} opacity={0.4} />
        {/* soft shadow cast by the swept fringe */}
        <path d="M 46 -804 Q 14 -814 -14 -828 Q -40 -838 -50 -812 L -50 -850 L 50 -850 Z" fill={s.shade} opacity={0.5} />
      </g>
      {/* pearl earrings peeking below the bob */}
      <circle cx={-55} cy={-742} r={4.5} fill="#FFFFFF" stroke="#D8D2C4" strokeWidth={1} />
      <circle cx={55} cy={-742} r={4.5} fill="#FFFFFF" stroke="#D8D2C4" strokeWidth={1} />
      {/* cheeks */}
      <ellipse cx={-31} cy={-768} rx={12} ry={7} fill={s.blush} opacity={0.35} />
      <ellipse cx={31} cy={-768} rx={12} ry={7} fill={s.blush} opacity={0.35} />
      {/* laugh lines */}
      <path d="M -21 -762 Q -25 -756 -24 -749 M 21 -762 Q 25 -756 24 -749" fill="none" stroke={s.line} strokeWidth={1.5} strokeLinecap="round" opacity={0.4} />
      {/* nose */}
      <path d="M 1 -796 Q 5 -780 8 -770 Q 4 -764 -2 -766" fill="none" stroke={s.shade} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={0} cy={-776} rx={5} ry={3.5} fill={s.light} opacity={0.7} />
      {/* mouth with lipstick */}
      <g transform="translate(0 -744)"><Mouth expr={e} ink={INK} lip={lip} w={0.9} /></g>
      {/* eyes, lashes, crow's feet, soft eyeshadow */}
      <ellipse cx={-21} cy={-795} rx={13} ry={7} fill="#B98A8A" opacity={0.22} />
      <ellipse cx={21} cy={-795} rx={13} ry={7} fill="#B98A8A" opacity={0.22} />
      <g transform="translate(-21 -790)"><Eye expr={e} blink={blink} look={look} side={-1} lash ink={INK} lid={s.shade} /></g>
      <g transform="translate(21 -790)"><Eye expr={e} blink={blink} look={look} side={1} lash ink={INK} lid={s.shade} /></g>
      {(e === 'smile' || e === 'grin' || e === 'laugh') && (
        <path d="M -38 -792 l -6 -3 M -38 -787 l -6 1 M 38 -792 l 6 -3 M 38 -787 l 6 1" stroke={s.line} strokeWidth={1.4} strokeLinecap="round" opacity={0.65} />
      )}
      {/* brows */}
      <g transform={`translate(0 ${browLift})`} fill="none" stroke="#9C8F84" strokeWidth={3.6} strokeLinecap="round">
        <path d="M -33 -808 Q -22 -815 -9 -810" />
        <path d="M 33 -808 Q 22 -815 9 -810" />
      </g>
      {/* silver chin-length bob: side part, fringe swept across, ends flicking out */}
      <path d="M -16 -876 Q 50 -874 66 -826 Q 72 -792 70 -760 Q 70 -740 78 -726 Q 60 -718 50 -730 Q 45 -748 48 -772 Q 50 -796 42 -810 Q 14 -820 -14 -836 Q -38 -848 -48 -824 Q -53 -800 -50 -772 Q -47 -748 -52 -730 Q -62 -718 -78 -726 Q -70 -740 -70 -760 Q -72 -792 -66 -826 Q -56 -868 -16 -876 Z" fill={HAIR} />
      {/* shadow side and under the sweep */}
      <path d="M 40 -866 Q 66 -846 68 -800 Q 68 -760 78 -726 Q 60 -718 50 -730 Q 45 -748 48 -772 Q 50 -796 42 -810 Q 54 -830 40 -866 Z" fill={HAIR_SH} opacity={0.55} />
      <path d="M 42 -810 Q 14 -820 -14 -836 Q -38 -848 -48 -824 Q -36 -838 -14 -828 Q 14 -812 42 -810 Z" fill={HAIR_SH} opacity={0.5} />
      {/* sheen */}
      <path d="M -44 -846 Q -20 -870 22 -866" fill="none" stroke={HAIR_HI} strokeWidth={7} strokeLinecap="round" />
      <path d="M -60 -812 Q -63 -790 -61 -770" fill="none" stroke={HAIR_HI} strokeWidth={4} strokeLinecap="round" opacity={0.9} />
      {/* strands following the sweep */}
      <g fill="none" stroke={HAIR_SH} strokeWidth={2} strokeLinecap="round">
        <path d="M -16 -874 Q 26 -864 54 -830" />
        <path d="M -24 -860 Q 10 -852 40 -826" />
        <path d="M -16 -874 Q -46 -864 -58 -830" />
        <path d="M -58 -806 Q -62 -770 -62 -740" />
        <path d="M 58 -806 Q 60 -770 64 -738" />
      </g>
    </g>
  );
};

export const Ruth: React.FC<{pose?: Pose; uid: string; t?: number; prop?: React.ReactNode}> = ({pose = {} as Pose, uid, t = 0, prop}) => {
  const s = RUTH_SKIN;
  const {head = 0, lean = 0, lShoulder = 5, lElbow = -10, lHand = 'relaxed', rShoulder = 5, rElbow = -10, rHand = 'relaxed', expr = 'smile', blink = 0, look = 0} = pose;
  const L = pose.lTarget ? solveArm(ARM, pose.lTarget, false) : {shoulder: lShoulder, elbow: lElbow};
  const R = pose.rTarget ? solveArm(ARM, pose.rTarget, true) : {shoulder: rShoulder, elbow: rElbow};
  return (
    <g>
      <ellipse cx={0} cy={2} rx={110} ry={13} fill="#000" opacity={0.1} />
      {/* legs */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d} 1)`}>
          <path d="M -46 -180 Q -50 -120 -40 -78 Q -36 -54 -37 -30 L -19 -30 Q -18 -60 -16 -100 Q -14 -150 -14 -180 Z" fill={s.base} />
          <path d="M -46 -180 Q -50 -120 -40 -78 Q -36 -54 -37 -30 L -32 -30 Q -32 -60 -36 -90 Q -42 -130 -38 -180 Z" fill={s.shade} opacity={0.6} />
          {/* mary-jane flats */}
          <path d="M -44 -34 Q -30 -40 -16 -34 L -12 -8 Q -12 0 -20 0 L -70 0 Q -80 0 -76 -12 Q -66 -30 -44 -34 Z" fill="#7A3B3B" />
          <path d="M -76 -6 L -12 -6 L -12 0 L -72 0 Q -78 -2 -76 -6 Z" fill="#4D2424" />
          <path d="M -40 -30 L -20 -30" stroke="#5B2B2B" strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
      <g transform={`rotate(${lean} 0 -450)`}>
        {/* midi skirt with folds */}
        <path d="M -70 -462 L 70 -462 Q 98 -300 114 -170 Q 60 -156 0 -160 Q -60 -156 -114 -170 Q -98 -300 -70 -462 Z" fill={SKIRT} />
        <path d="M 30 -462 L 70 -462 Q 98 -300 114 -170 Q 90 -164 70 -162 Q 66 -320 30 -462 Z" fill={SKIRT_SH} opacity={0.8} />
        <g fill="none" stroke={SKIRT_SH} strokeWidth={3} strokeLinecap="round">
          <path d="M -40 -420 Q -54 -300 -66 -168" />
          <path d="M -6 -400 Q -10 -290 -16 -162" />
          <path d="M 34 -410 Q 42 -300 48 -164" />
        </g>
        <path d="M -114 -170 Q -60 -156 0 -160 Q 60 -156 114 -170" fill="none" stroke={SKIRT_SH} strokeWidth={4} />
        {/* upper arms sit behind the torso */}
        <Arm spec={ARM} shoulder={L.shoulder} elbow={L.elbow} hand={lHand} part="upper" />
        <Arm spec={ARM} shoulder={R.shoulder} elbow={R.elbow} hand={rHand} mirror part="upper" />
        {/* neck */}
        <rect x={-19} y={-734} width={38} height={50} fill={s.base} />
        <path d="M -19 -724 Q 0 -706 19 -724 L 19 -706 L -19 -706 Z" fill={s.shade} opacity={0.55} />
        {/* blouse */}
        <path d="M -36 -692 Q -88 -688 -96 -668 L -84 -520 Q -78 -478 -70 -456 L 70 -456 Q 78 -478 84 -520 L 96 -668 Q 88 -688 36 -692 Z" fill={BLOUSE} />
        <path d="M -24 -694 L 0 -640 L 24 -694 Z" fill={s.base} />
        <path d="M -12 -688 L 0 -654 L 12 -688" fill={s.shade} opacity={0.35} />
        {/* pearl necklace */}
        {Array.from({length: 13}).map((_, i) => {
          const a = Math.PI * (0.15 + 0.7 * (i / 12));
          return <circle key={i} cx={Math.cos(a) * -26} cy={-700 + Math.sin(a) * 26} r={3.4} fill="#FFFFFF" stroke="#D8D2C4" strokeWidth={0.8} />;
        })}
        <path d="M -24 -694 L 0 -640 L 24 -694" fill="none" stroke="#E6DCC8" strokeWidth={3} />
        {/* blouse buttons and soft folds */}
        {[-622, -586, -550, -514].map((y) => <circle key={y} cx={0} cy={y} r={3} fill="#E2D6C2" />)}
        <path d="M -30 -580 Q -14 -570 -4 -580 M 30 -560 Q 14 -552 4 -560" fill="none" stroke="#E6DCC8" strokeWidth={2.4} strokeLinecap="round" />
        {/* open cardigan panels */}
        {[-1, 1].map((d) => (
          <g key={d} transform={`scale(${d} 1)`}>
            <path d="M -36 -694 Q -88 -690 -96 -668 L -84 -520 Q -80 -470 -76 -436 L -28 -436 Q -22 -560 -12 -636 Q -22 -668 -36 -694 Z" fill={CARDI} />
            <path d="M -28 -436 Q -22 -560 -12 -636 Q -22 -668 -36 -694 L -30 -694 Q -16 -664 -6 -636 Q -14 -560 -20 -436 Z" fill={CARDI_SH} />
            <path d="M -84 -452 L -24 -452" stroke={CARDI_SH} strokeWidth={14} />
            {[-76, -66, -56, -46, -36].map((x) => <line key={x} x1={x} y1={-458} x2={x} y2={-446} stroke={CARDI} strokeWidth={1.5} opacity={0.7} />)}
            {d === 1 ? null : [-600, -560, -520, -480].map((y) => <circle key={y} cx={-20 + (y + 600) * 0.015} cy={y} r={4} fill="#F2E7D5" />)}
          </g>
        ))}
        {/* forearms and hands */}
        <Arm spec={ARM} shoulder={L.shoulder} elbow={L.elbow} hand={lHand} mug={prop ?? <Mug t={t} />} part="lower" />
        <Arm spec={ARM} shoulder={R.shoulder} elbow={R.elbow} hand={rHand} mirror mug={prop ?? <Mug t={t} />} part="lower" />
        {/* head, scaled up a touch so faces read on a phone */}
        <g transform={`rotate(${head} 0 -716) translate(0 -716) scale(${HEAD_K}) translate(0 716)`}>
          <RuthHead expr={expr} blink={blink} look={look} uid={uid} />
        </g>
      </g>
    </g>
  );
};
