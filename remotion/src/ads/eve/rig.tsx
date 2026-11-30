// Shared rig for the Eve cast: jointed arms, hands, props and facial features.
// Convention: a limb hangs straight down at angle 0. Positive shoulder angle swings the arm
// away from the body; negative elbow angle folds the forearm back towards the body.
// Right-hand limbs are drawn mirrored, so the same numbers give a symmetric pose.
import React from 'react';

export type Expr = 'neutral' | 'smile' | 'grin' | 'laugh' | 'surprised';
export type HandKind = 'open' | 'mug' | 'relaxed';

export type Pose = {
  head?: number;       // head tilt, degrees
  lean?: number;       // whole upper body lean, degrees
  lShoulder?: number; lElbow?: number; lHand?: HandKind; // character's right = viewer's left
  rShoulder?: number; rElbow?: number; rHand?: HandKind;
  expr?: Expr;
  blink?: number;      // 0 open .. 1 shut
  look?: number;       // pupil offset in px, -1..1
  lTarget?: [number, number]; // wrist target in the character's local coords; overrides lShoulder/lElbow
  rTarget?: [number, number];
};

// Two-bone IK: angles (in the rig convention above) that put the wrist on `target`,
// elbow bent outwards, away from the body. Targets are in the character's local coords.
export const solveArm = (spec: ArmSpec, target: [number, number], mirror: boolean): {shoulder: number; elbow: number} => {
  const [px, py] = spec.pivot;
  const tx = mirror ? -target[0] : target[0];
  const ty = target[1];
  const l1 = spec.upperLen, l2 = spec.foreLen;
  const dx = tx - px, dy = ty - py;
  const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
  const base = Math.atan2(-dx, dy);
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  // two solutions; take the one with the elbow lower (elbows hang, they don't hover)
  const cands = [base + a, base - a].map((s) => {
    const ex = px - Math.sin(s) * l1, ey = py + Math.cos(s) * l1;
    const f = Math.atan2(-(tx - ex), ty - ey);
    return {s, f, ey};
  });
  const c = cands[0].ey > cands[1].ey ? cands[0] : cands[1];
  const deg = 180 / Math.PI;
  return {shoulder: c.s * deg, elbow: (c.f - c.s) * deg};
};

export type Skin = {base: string; shade: string; light: string; blush: string; line: string};

export type ArmSpec = {
  pivot: [number, number]; // viewer-left shoulder joint; right side is mirrored around x = 0
  upperLen: number; upperW: number;
  foreLen: number; foreW: number;
  sleeve: string; sleeveShade: string;
  fullSleeve: boolean;      // true: sleeve to the wrist; false: rolled to the elbow
  cuff: string;
  skin: Skin;
  handScale?: number;
};

export const Hand: React.FC<{skin: Skin; kind: HandKind; total: number; s?: number; mug?: React.ReactNode}> = ({skin, kind, total, s = 1, mug}) => {
  if (kind === 'mug') {
    // Keep the mug upright whatever the arm is doing.
    return (
      <g transform={`scale(${s})`}>
        <g transform={`rotate(${-total})`}>
          <g transform="translate(-6 10)">{mug}</g>
          {/* fingers wrapped around the mug */}
          <path d="M -14 6 Q -2 2 12 6 L 12 30 Q -2 34 -14 30 Z" fill={skin.base} />
          <path d="M -14 14 L 12 14 M -14 22 L 12 22" stroke={skin.shade} strokeWidth={1.6} strokeLinecap="round" />
          <path d="M 12 6 Q 20 12 18 24 Q 14 28 12 24" fill={skin.shade} />
        </g>
      </g>
    );
  }
  const spread = kind === 'open';
  return (
    <g transform={`scale(${s})`}>
      {/* palm */}
      <path d="M -15 -2 L 15 -2 Q 19 18 15 32 Q 8 40 0 40 Q -8 40 -14 32 Q -19 18 -15 -2 Z" fill={skin.base} />
      {/* fingers */}
      {spread ? (
        <g fill={skin.base}>
          <rect x={-15} y={28} width={7} height={26} rx={3.5} transform="rotate(10 -11 30)" />
          <rect x={-7} y={30} width={7} height={30} rx={3.5} transform="rotate(3 -3 30)" />
          <rect x={1} y={30} width={7} height={29} rx={3.5} transform="rotate(-3 5 30)" />
          <rect x={8} y={27} width={6.5} height={23} rx={3.2} transform="rotate(-10 11 28)" />
        </g>
      ) : (
        <g fill={skin.base}>
          <rect x={-14} y={28} width={7} height={20} rx={3.5} />
          <rect x={-7} y={30} width={7} height={22} rx={3.5} />
          <rect x={0} y={30} width={7} height={21} rx={3.5} />
          <rect x={7} y={28} width={6.5} height={17} rx={3.2} />
        </g>
      )}
      <path d="M -7 36 L -7 46 M 0 37 L 0 48 M 7 36 L 7 45" stroke={skin.shade} strokeWidth={1.3} strokeLinecap="round" opacity={0.7} />
      {/* thumb, on the side facing the body */}
      <path d="M 13 6 Q 26 14 24 30 Q 21 34 17 30 Q 16 20 11 16 Z" fill={skin.base} />
      <path d="M 13 6 Q 26 14 24 30 Q 21 34 17 30 Q 16 20 11 16 Z" fill={skin.shade} opacity={0.35} />
      {/* shading on the outer edge */}
      <path d="M -15 -2 Q -19 18 -14 32 Q -10 36 -8 34 Q -12 18 -10 -2 Z" fill={skin.shade} opacity={0.5} />
    </g>
  );
};

// The arm is drawn in two layers so the torso can sit between them: 'upper' (behind the
// torso, so the shoulder reads as part of the body) and 'lower' (forearm and hand, in front).
export const Arm: React.FC<{spec: ArmSpec; shoulder: number; elbow: number; hand: HandKind; mirror?: boolean; mug?: React.ReactNode; part: 'upper' | 'lower'}> = ({spec, shoulder, elbow, hand, mirror, mug, part}) => {
  const {pivot, upperLen: ul, upperW: uw, foreLen: fl, foreW: fw, skin} = spec;
  const total = shoulder + elbow;
  const forearm = spec.fullSleeve ? (
    <>
      <rect x={-fw / 2} y={-fw / 2} width={fw} height={fl + fw / 2} rx={fw / 2} fill={spec.sleeve} />
      <rect x={-fw / 2} y={-fw / 2} width={fw * 0.32} height={fl + fw / 2} rx={fw * 0.16} fill={spec.sleeveShade} opacity={0.6} />
      {/* ribbed cuff */}
      <rect x={-fw / 2 - 1} y={fl - 16} width={fw + 2} height={18} rx={5} fill={spec.cuff} />
      {[0.2, 0.4, 0.6, 0.8].map((t) => (
        <line key={t} x1={-fw / 2 + fw * t} y1={fl - 14} x2={-fw / 2 + fw * t} y2={fl} stroke={spec.sleeveShade} strokeWidth={1.4} opacity={0.6} />
      ))}
    </>
  ) : (
    <>
      <rect x={-fw / 2} y={-fw / 2} width={fw} height={fl + fw / 2} rx={fw / 2} fill={skin.base} />
      <rect x={-fw / 2} y={-fw / 2} width={fw * 0.3} height={fl + fw / 2} rx={fw * 0.15} fill={skin.shade} opacity={0.55} />
      {/* rolled cuff */}
      <rect x={-fw / 2 - 4} y={-4} width={fw + 8} height={22} rx={8} fill={spec.sleeve} />
      <rect x={-fw / 2 - 4} y={8} width={fw + 8} height={10} rx={5} fill={spec.sleeveShade} opacity={0.55} />
    </>
  );
  return (
    <g transform={`${mirror ? 'scale(-1 1) ' : ''}translate(${pivot[0]} ${pivot[1]}) rotate(${shoulder})`}>
      {part === 'upper' ? (
        <>
          <rect x={-uw / 2} y={-uw / 2} width={uw} height={ul + uw / 2} rx={uw / 2} fill={spec.sleeve} />
          <rect x={-uw / 2} y={-uw / 2} width={uw * 0.32} height={ul + uw / 2} rx={uw * 0.16} fill={spec.sleeveShade} opacity={0.6} />
        </>
      ) : (
        <>
          {/* the elbow end of the upper arm sits in front so the bend reads cleanly */}
          <rect x={-uw / 2} y={ul * 0.45} width={uw} height={ul * 0.55} rx={uw / 2} fill={spec.sleeve} />
          <rect x={-uw / 2} y={ul * 0.45} width={uw * 0.32} height={ul * 0.55} rx={uw * 0.16} fill={spec.sleeveShade} opacity={0.6} />
          <g transform={`translate(0 ${ul}) rotate(${elbow})`}>
            {forearm}
            <g transform={`translate(0 ${fl - 2})`}>
              <Hand skin={skin} kind={hand} total={total} s={spec.handScale ?? 1} mug={mug} />
            </g>
          </g>
        </>
      )}
    </g>
  );
};

export const Mug: React.FC<{steam?: boolean; t?: number; fill?: number}> = ({steam = true, t = 0, fill = 1}) => (
  <g>
    {steam && fill > 0.6 && (
      <g fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.85 * Math.min(1, (fill - 0.6) / 0.4)}>
        <path d={`M 4 -8 Q ${-2 + Math.sin(t) * 3} -20 4 -30 Q ${10 + Math.sin(t) * 3} -40 4 -50`} />
        <path d={`M 16 -10 Q ${10 + Math.cos(t) * 3} -22 16 -32 Q ${22 + Math.cos(t) * 3} -42 16 -52`} opacity={0.7} />
      </g>
    )}
    <path d="M 30 6 Q 46 6 46 18 Q 46 30 30 30" fill="none" stroke="#E9E3D2" strokeWidth={6} />
    <path d="M -4 0 L 34 0 L 31 38 Q 30 42 26 42 L 4 42 Q 0 42 -1 38 Z" fill="#F4F0E4" />
    <path d="M -3 12 L 33 12 L 32.3 22 L -2.3 22 Z" fill="#7A8C55" />
    <path d="M 24 0 L 34 0 L 31 38 Q 30 42 26 42 L 22 42 Z" fill="#000" opacity={0.08} />
    <ellipse cx={15} cy={0} rx={19} ry={4} fill="#D9D2BF" />
    {fill > 0 && <ellipse cx={15} cy={0.5} rx={18 * Math.min(1, 0.55 + fill * 0.45)} ry={3.4 * Math.min(1, 0.55 + fill * 0.45)} fill="#5B3A26" />}
  </g>
);

// ---------- face parts, drawn around (0,0) for each eye / the mouth ----------

export const Eye: React.FC<{expr: Expr; blink: number; look: number; side: 1 | -1; lash?: boolean; ink: string; lid: string}> = ({expr, blink, look, side, lash, ink, lid}) => {
  if (expr === 'laugh' || blink > 0.85) {
    // closed, happy crescent
    const up = expr === 'laugh';
    return (
      <path d={up ? 'M -9 2 Q 0 -7 9 2' : 'M -9 0 Q 0 5 9 0'} fill="none" stroke={ink} strokeWidth={3.2} strokeLinecap="round" />
    );
  }
  const open = 1 - blink;
  const ry = (expr === 'surprised' ? 8 : 6.5) * open;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={8.5} ry={Math.max(ry, 0.6)} fill="#FFFFFF" />
      <ellipse cx={look * 2.5} cy={0.5} rx={5.2} ry={Math.max(Math.min(5.6, ry), 0.5)} fill={ink} />
      <circle cx={look * 2.5 + 1.8} cy={-1.6} r={1.6} fill="#FFFFFF" opacity={open > 0.4 ? 1 : 0} />
      {/* upper lid */}
      <path d={`M -10 ${-ry * 0.2} Q 0 ${-ry - 3} 10 ${-ry * 0.2}`} fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
      {/* lid crease, a soft age cue */}
      <path d={`M -8 ${-ry - 5} Q 0 ${-ry - 9} 8 ${-ry - 5}`} fill="none" stroke={lid} strokeWidth={1.6} strokeLinecap="round" />
      {lash && <path d={`M ${10 * side} ${-ry * 0.25} l ${4 * side} -3 M ${8 * side} ${-ry * 0.7} l ${3.5 * side} -4`} stroke={ink} strokeWidth={2} strokeLinecap="round" />}
    </g>
  );
};

export const Mouth: React.FC<{expr: Expr; ink: string; lip?: string; w?: number}> = ({expr, ink, lip, w = 1}) => {
  const tongue = '#C8605F';
  switch (expr) {
    case 'neutral':
      return <path d={`M ${-12 * w} 0 Q 0 4 ${12 * w} -1`} fill="none" stroke={lip ?? ink} strokeWidth={lip ? 4.5 : 3} strokeLinecap="round" />;
    case 'smile':
      return (
        <g>
          <path d={`M ${-16 * w} -3 Q 0 10 ${16 * w} -3`} fill="none" stroke={lip ?? ink} strokeWidth={lip ? 5 : 3.2} strokeLinecap="round" />
          <path d={`M ${-18 * w} -5 q -3 2 -2 5 M ${18 * w} -5 q 3 2 2 5`} fill="none" stroke={ink} strokeWidth={1.8} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case 'grin':
      return (
        <g>
          <path d={`M ${-18 * w} -4 Q 0 -1 ${18 * w} -4 Q ${14 * w} 15 0 16 Q ${-14 * w} 15 ${-18 * w} -4 Z`} fill="#4A2622" />
          <path d={`M ${-15 * w} -3 Q 0 0 ${15 * w} -3 L ${13 * w} 3 Q 0 5 ${-13 * w} 3 Z`} fill="#FFFFFF" />
          {lip && <path d={`M ${-18 * w} -4 Q 0 -1 ${18 * w} -4 Q ${14 * w} 15 0 16 Q ${-14 * w} 15 ${-18 * w} -4 Z`} fill="none" stroke={lip} strokeWidth={3} strokeLinejoin="round" />}
        </g>
      );
    case 'laugh':
      return (
        <g>
          <path d={`M ${-20 * w} -5 Q 0 -3 ${20 * w} -5 Q ${16 * w} 22 0 23 Q ${-16 * w} 22 ${-20 * w} -5 Z`} fill="#4A2622" />
          <ellipse cx={0} cy={16} rx={10 * w} ry={6} fill={tongue} />
          <path d={`M ${-17 * w} -4 Q 0 -1 ${17 * w} -4 L ${15 * w} 3 Q 0 6 ${-15 * w} 3 Z`} fill="#FFFFFF" />
          {lip && <path d={`M ${-20 * w} -5 Q 0 -3 ${20 * w} -5 Q ${16 * w} 22 0 23 Q ${-16 * w} 22 ${-20 * w} -5 Z`} fill="none" stroke={lip} strokeWidth={3} strokeLinejoin="round" />}
        </g>
      );
    case 'surprised':
      return <ellipse cx={0} cy={4} rx={7 * w} ry={9} fill="#4A2622" stroke={lip ?? 'none'} strokeWidth={3} />;
  }
};
