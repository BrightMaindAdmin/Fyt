// 2.5D paper-diorama cast and props for the history channel (7 Dec 2026).
// Drawn as flat SVG in Card units (100 per metre, origin at the feet, up = negative y), matching the
// Comment Quest toy proportions: big round head, short body, stubby legs, ink outline.
import React from 'react';
import {random} from 'remotion';
import {Card, Flat, INK, Shadow, V3, shade, tint} from './paper';

export type Emo = 'neutral' | 'happy' | 'worried' | 'shock' | 'sad' | 'hold';
export type Dress = {
  tunic: string; legs: string; skin: string; shoes?: string;
  head: 'hood' | 'coif' | 'cap' | 'hair' | 'tonsure' | 'hoodup'; headCol: string; hair?: string; apron?: string; bare?: boolean;
};

const N = {stroke: 'none'};

// dir: 0 = facing camera, +1 = walking right, -1 = walking left.
// armL / armR: radians raised toward the facing direction (or outward when facing the camera).
export const Folk: React.FC<{
  f: number; at: V3; s?: number; dress: Dress; dir?: number; walk?: boolean; seed?: number;
  armL?: number; armR?: number; emo?: Emo; look?: number; held?: React.ReactNode; heldL?: React.ReactNode; shadow?: boolean;
  back?: boolean; eyes?: 'open' | 'closed'; sweat?: boolean; rot?: number;
}> = ({f, at, s = 1, dress, dir = 0, walk = false, seed = 0, armL = 0.1, armR = 0.1, emo = 'neutral', look = 0, held, heldL, shadow = true, back = false, eyes = 'open', sweat = false, rot = 0}) => {
  const ph = f * 0.42 + seed;
  const sw = walk ? Math.sin(ph) * 0.5 : 0;
  const bob = walk ? -Math.abs(Math.sin(ph)) * 5 : 0;
  const breathe = 1 + 0.015 * Math.sin(f / 8 + seed);
  const blink = (f + seed * 29) % 97 > 93 ? 0.12 : 1;
  const lk = dir !== 0 ? dir : look;
  // arm rotation in screen degrees
  const deg = (a: number, side: -1 | 1) => {
    const r = dir === 0 ? side * -a : -dir * a;
    return (r * 180) / Math.PI;
  };
  const aL = deg(armL + (walk ? -sw * 0.9 : 0), -1);
  const aR = deg(armR + (walk ? sw * 0.9 : 0), 1);
  const head = dress.headCol;
  const Arm: React.FC<{x: number; a: number; hand?: React.ReactNode}> = ({x, a, hand}) => (
    <g transform={`translate(${x} -132) rotate(${a})`}>
      <rect x={-10} y={-6} width={20} height={56} rx={10} fill={dress.bare ? dress.skin : dress.tunic} />
      <circle cx={0} cy={54} r={11} fill={dress.skin} />
      {hand ? <g transform="translate(0 60)">{hand}</g> : null}
    </g>
  );
  const mouth =
    emo === 'happy' ? <path d="M-12 -170 Q0 -158 12 -170" fill="none" strokeWidth={3.2} /> :
    emo === 'shock' ? <ellipse cx={0} cy={-166} rx={7} ry={9} fill="#5A2230" strokeWidth={2.4} /> :
    emo === 'worried' ? <path d="M-10 -164 Q-4 -169 0 -165 Q4 -161 10 -166" fill="none" strokeWidth={3} /> :
    emo === 'sad' ? <path d="M-10 -163 Q0 -170 10 -163" fill="none" strokeWidth={3.2} /> :
    emo === 'hold' ? <g><circle cx={-20} cy={-168} r={9} fill={dress.skin} strokeWidth={2} /><circle cx={20} cy={-168} r={9} fill={dress.skin} strokeWidth={2} /><path d="M-5 -166 L5 -166" fill="none" strokeWidth={3} /></g> :
    <path d="M-7 -166 L7 -166" fill="none" strokeWidth={3.2} />;
  return (
    <>
      {shadow && !rot ? <Shadow x={at[0]} z={at[2]} w={0.9 * s} /> : null}
      <Card at={at} s={s} rot={rot}>
        <g transform={`translate(0 ${bob})`}>
          {/* legs */}
          {[-1, 1].map((k) => (
            <g key={k} transform={`translate(${k * 15} -62) rotate(${(k * sw * 180) / Math.PI})`}>
              <rect x={-11} y={0} width={22} height={52} rx={10} fill={dress.legs} />
              <ellipse cx={dir * 6} cy={56} rx={17} ry={9} fill={dress.shoes ?? '#4A3326'} />
            </g>
          ))}
          {/* the far arm goes behind the body when walking */}
          {dir !== 0 ? <Arm x={-dir * 30} a={dir > 0 ? aL : aR} /> : null}
          <g transform={`scale(1 ${breathe})`} style={{transformOrigin: '0px -40px'}}>
            {/* tunic: shoulders to a flared hem */}
            {dress.bare ? (
              <>
                <path d="M-36 -146 Q-44 -150 -44 -128 Q-44 -100 -40 -84 L40 -84 Q44 -100 44 -128 Q44 -150 36 -146 Q0 -156 -36 -146 Z" fill={dress.skin} />
                <path d="M-46 -86 Q0 -78 46 -86 L54 -46 Q0 -38 -54 -46 Z" fill={dress.tunic} />
              </>
            ) : (
              <>
                <path d="M-36 -146 Q-44 -150 -46 -128 Q-50 -86 -54 -46 Q0 -38 54 -46 Q50 -86 46 -128 Q44 -150 36 -146 Q0 -156 -36 -146 Z" fill={dress.tunic} />
                <path d="M-47 -92 Q0 -84 47 -92" fill="none" stroke={shade(dress.tunic, 0.45)} strokeWidth={7} />
              </>
            )}
            {dress.apron ? <path d="M-30 -96 L30 -96 L34 -50 Q0 -45 -34 -50 Z" fill={dress.apron} /> : null}
            {/* head */}
            <g transform={`translate(0 0)`}>
              {back ? (
                <>
                  {dress.head === 'hood' || dress.head === 'hoodup' ? <path d="M-62 -128 Q0 -150 62 -128 Q58 -112 0 -108 Q-58 -112 -62 -128 Z" fill={head} /> : null}
                  <circle cx={0} cy={-184} r={dress.head === 'hood' || dress.head === 'hoodup' ? 52 : dress.head === 'coif' ? 48 : 44}
                    fill={dress.head === 'hood' || dress.head === 'hoodup' || dress.head === 'coif' || dress.head === 'cap' ? head : dress.head === 'tonsure' ? dress.skin : dress.hair ?? '#5A3A24'} />
                  <path d="M-40 -160 Q0 -128 40 -160 Q30 -136 0 -134 Q-30 -136 -40 -160 Z" fill={INK} opacity={0.18} stroke="none" />
                  {dress.head === 'tonsure' ? <path d="M-44 -170 Q-46 -150 0 -146 Q46 -150 44 -170 Q30 -160 0 -160 Q-30 -160 -44 -170 Z" fill={dress.hair ?? '#5A3A24'} /> : null}
                </>
              ) : dress.head === 'hood' || dress.head === 'hoodup' ? (
                <>
                  <path d="M-62 -128 Q0 -150 62 -128 Q58 -112 0 -108 Q-58 -112 -62 -128 Z" fill={head} />
                  <path d={`M${-dir * 34 - 6} -222 Q${-dir * 70} -230 ${-dir * 78} -196`} fill="none" stroke={INK} strokeWidth={13} />
                  <path d={`M${-dir * 34 - 6} -222 Q${-dir * 70} -230 ${-dir * 78} -196`} fill="none" stroke={head} strokeWidth={7} />
                  <circle cx={0} cy={-186} r={52} fill={head} />
                  <ellipse cx={lk * 5} cy={-180} rx={38} ry={39} fill={dress.skin} />
                  <path d={`M${-30 + lk * 5} -205 Q${lk * 5} -222 ${30 + lk * 5} -205`} fill="none" stroke={dress.hair ?? '#6A3E24'} strokeWidth={8} />
                </>
              ) : dress.head === 'coif' ? (
                <>
                  <path d="M-48 -200 Q-60 -150 -44 -126 L44 -126 Q60 -150 48 -200 Z" fill={head} />
                  <circle cx={0} cy={-188} r={48} fill={head} />
                  <ellipse cx={lk * 5} cy={-178} rx={36} ry={37} fill={dress.skin} />
                  <path d={`M${-37 + lk * 5} -186 Q${lk * 5} -214 ${37 + lk * 5} -186`} fill={head} />
                </>
              ) : dress.head === 'tonsure' ? (
                <>
                  <circle cx={0} cy={-182} r={44} fill={dress.skin} />
                  {[-1, 1].map((k) => <circle key={k} cx={k * 43} cy={-178} r={9} fill={dress.skin} />)}
                  <path d="M-45 -176 Q-48 -206 -34 -214 Q-20 -200 0 -202 Q20 -200 34 -214 Q48 -206 45 -176 Q40 -194 0 -194 Q-40 -194 -45 -176 Z" fill={dress.hair ?? '#5A3A24'} />
                </>
              ) : (
                <>
                  <circle cx={0} cy={-182} r={44} fill={dress.skin} />
                  {[-1, 1].map((k) => <circle key={k} cx={k * 43} cy={-178} r={9} fill={dress.skin} />)}
                  <path d="M-45 -186 Q-46 -232 0 -230 Q46 -232 45 -186 Q30 -206 0 -204 Q-30 -206 -45 -186 Z" fill={dress.hair ?? '#5A3A24'} />
                  {dress.head === 'cap' ? <path d="M-44 -200 Q-40 -240 0 -240 Q40 -240 44 -200 Q0 -212 -44 -200 Z" fill={head} /> : null}
                </>
              )}
              {back ? null : (
                <>
                  {eyes === 'closed' ? [-1, 1].map((k) => <path key={k} d={`M${k * 15 + lk * 7 - 6} -183 Q${k * 15 + lk * 7} -179 ${k * 15 + lk * 7 + 6} -183`} fill="none" strokeWidth={3} />) :
                    [-1, 1].map((k) => (
                      <ellipse key={k} cx={k * 15 + lk * 7} cy={-184} rx={5.5} ry={7.5 * blink * (emo === 'shock' ? 1.25 : 1)} fill={INK} stroke="none" />
                    ))}
                  {emo === 'worried' || emo === 'sad' ? [-1, 1].map((k) => <path key={`b${k}`} d={`M${k * 8 + lk * 7} -198 L${k * 22 + lk * 7} -194`} fill="none" strokeWidth={3} />) : null}
                  {[-1, 1].map((k) => <circle key={`c${k}`} cx={k * 24 + lk * 6} cy={-170} r={7} fill={sweat ? '#E06A5A' : '#E9937A'} opacity={sweat ? 0.7 : 0.45} stroke="none" />)}
                  <g transform={`translate(${lk * 6} 0)`}>{mouth}</g>
                  {sweat ? [0, 1].map((k) => <path key={`s${k}`} d={`M${-30 + k * 58} ${-214 + ((f + k * 20) % 40) * 0.6} q-5 9 0 11 q5 -2 0 -11 Z`} fill="#BFE0F0" strokeWidth={1.5} />) : null}
                </>
              )}
            </g>
          </g>
          {dir !== 0 ? <Arm x={dir * 30} a={dir > 0 ? aR : aL} hand={held} /> : (
            <>
              <Arm x={-44} a={aL} hand={heldL} />
              <Arm x={44} a={aR} hand={held} />
            </>
          )}
        </g>
      </Card>
    </>
  );
};

// ---------- props (Card units) ----------
export const FishSide: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M-26 0 Q-8 -12 16 -5 L28 -13 L25 0 L28 13 L16 5 Q-8 12 -26 0 Z" fill="#B4C4CA" />
    <path d="M-20 -3 Q-2 -9 16 -4" fill="none" stroke="#5E7380" strokeWidth={3} />
    <circle cx={-17} cy={-2} r={2} fill={INK} stroke="none" />
  </g>
);

// a fish lying on a surface (Flat units)
export const FishTop: React.FC<{seed?: number}> = ({seed = 0}) => {
  const c = ['#B4C4CA', '#A9B9BF', '#C2CBC6'][seed % 3];
  return (
    <g>
      <path d="M-27 0 Q-10 -17 16 -7 L29 -16 L26 0 L29 16 L16 7 Q-10 17 -27 0 Z" fill={c} />
      <path d="M-22 -4 Q-2 -12 17 -5" fill="none" stroke="#5E7380" strokeWidth={6} />
      <path d="M-14 3 Q0 6 12 3" fill="none" stroke="#E4ECEE" strokeWidth={4} />
      <circle cx={-18} cy={-3} r={3} fill={INK} stroke="none" />
    </g>
  );
};

export const Basket: React.FC<{fill?: React.ReactNode}> = ({fill}) => (
  <g>
    {fill}
    <path d="M-36 -40 L36 -40 L28 0 L-28 0 Z" fill="#C09A5A" />
    {[-26, -10, 6, 22].map((y, i) => <path key={i} d={`M${-34 + i * 1.8} ${-34 + i * 9} L${34 - i * 1.8} ${-34 + i * 9}`} fill="none" stroke="#8F6E3C" strokeWidth={3} />)}
    <rect x={-40} y={-46} width={80} height={9} rx={4} fill="#A9844A" />
  </g>
);

export const Barrel: React.FC = () => (
  <g>
    <path d="M-40 -110 Q-50 -55 -40 0 L40 0 Q50 -55 40 -110 Z" fill="#8A6240" />
    {[-34, -10, 14, 34].map((x) => <path key={x} d={`M${x} -108 Q${x * 1.15} -55 ${x} -2`} fill="none" stroke="#6E4C30" strokeWidth={3} />)}
    {[-98, -14].map((y) => <path key={y} d={`M-44 ${y} Q0 ${y + 6} 44 ${y}`} fill="none" stroke="#3A3332" strokeWidth={7} />)}
    <ellipse cx={0} cy={-110} rx={40} ry={9} fill="#EDE8DE" />
  </g>
);

export const Dog: React.FC<{f: number; at: V3; dir?: number}> = ({f, at, dir = 1}) => {
  const ph = f * 0.7;
  return (
    <>
      <Shadow x={at[0]} z={at[2]} w={0.7} />
      <Card at={at} flip={dir}>
        <g transform={`translate(0 ${-Math.abs(Math.sin(ph)) * 3})`}>
          {[[-26, 1], [-14, -1], [18, -1], [30, 1]].map(([x, k], i) => (
            <rect key={i} x={x - 5} y={-30} width={10} height={30} rx={5} fill="#A87C50" transform={`rotate(${k * Math.sin(ph) * 22} ${x} -28)`} />
          ))}
          <path d={`M-38 -46 Q-56 ${-62 + Math.sin(ph * 1.3) * 6} -60 -70`} fill="none" stroke={INK} strokeWidth={9} />
          <path d={`M-38 -46 Q-56 ${-62 + Math.sin(ph * 1.3) * 6} -60 -70`} fill="none" stroke="#B88A5A" strokeWidth={4} />
          <ellipse cx={0} cy={-42} rx={42} ry={17} fill="#B88A5A" />
          <circle cx={42} cy={-60} r={17} fill="#B88A5A" />
          <ellipse cx={58} cy={-55} rx={10} ry={7} fill="#B88A5A" />
          <circle cx={66} cy={-57} r={3.5} fill={INK} stroke="none" />
          <circle cx={46} cy={-64} r={3} fill={INK} stroke="none" />
          <path d="M34 -74 L30 -88 L42 -76 Z" fill="#8A6440" />
        </g>
      </Card>
    </>
  );
};

// handcart seen side-on. The wheels turn by distance travelled (x / radius), so they roll, never spin.
export const Cart: React.FC<{at: V3; load?: 'sacks' | 'cloth' | 'small'}> = ({at, load = 'sacks'}) => {
  const [x, , z] = at;
  const r = 0.4;
  const rot = ((x / r) * 180) / Math.PI;
  const Wheel: React.FC<{dz: number; dark?: number}> = ({dz, dark = 0}) => (
    <Card at={[x + 0.1, r, z + dz]}>
      <g transform={`rotate(${rot})`}>
        <circle r={38} fill="none" stroke={INK} strokeWidth={13} />
        <circle r={38} fill="none" stroke={shade('#6A4A34', dark)} strokeWidth={8} />
        {[0, 60, 120].map((a) => <rect key={a} x={-36} y={-3} width={72} height={6} fill={shade('#7A5A40', dark)} transform={`rotate(${a})`} />)}
        <circle r={8} fill={shade('#4A3426', dark)} />
      </g>
    </Card>
  );
  return (
    <>
      <Shadow x={x} z={z} w={1.8} o={0.22} />
      <Wheel dz={-0.5} dark={0.35} />
      <Card at={[x, 0, z]}>
        {/* handles toward the pusher on the right */}
        <path d="M70 -62 L130 -82" fill="none" stroke={INK} strokeWidth={11} />
        <path d="M70 -62 L130 -82" fill="none" stroke="#7A5A40" strokeWidth={6} />
        {load === 'small' ? (
          <path d="M-40 -78 Q-38 -104 -10 -100 Q14 -108 34 -90 L38 -78 Z" fill="#D9D2C2" />
        ) : load === 'cloth' ? (
          <path d="M-84 -78 Q-70 -120 -40 -110 Q-20 -128 10 -112 Q36 -126 60 -108 Q80 -112 84 -78 Z" fill="#B7AE9C" />
        ) : (
          [[-55, '#C9B48A'], [-10, '#B9A27A'], [35, '#C9B48A'], [-32, '#D2BF95'], [14, '#C2AC82']].map(([sx, c], i) => (
            <ellipse key={i} cx={sx as number} cy={i > 2 ? -118 : -92} rx={26} ry={i > 2 ? 18 : 22} fill={c as string} />
          ))
        )}
        <rect x={-88} y={-80} width={176} height={36} rx={6} fill="#9A7552" />
        {[-44, 0, 44].map((px) => <path key={px} d={`M${px} -78 L${px} -46`} fill="none" stroke="#7A5A40" strokeWidth={3} />)}
      </Card>
      <Wheel dz={0.5} />
    </>
  );
};

// a puff of chimney/louvre smoke rising
export const Smoke: React.FC<{f: number; at: V3; seed: number}> = ({f, at, seed}) => (
  <>
    {[0, 1, 2, 3].map((i) => {
      const t = ((f + seed * 37 + i * 30) % 120) / 120;
      return (
        <Card key={i} at={[at[0] + t * 0.8 + Math.sin(t * 5 + seed) * 0.2, at[1] + t * 3.2, at[2]]} s={0.6 + t * 1.4} opacity={0.55 * (1 - t)} ink={0}>
          <circle r={34} fill="#EDE6DC" stroke="none" />
        </Card>
      );
    })}
  </>
);

export const Cloud: React.FC<{at: V3; s?: number}> = ({at, s = 1}) => (
  <Card at={at} s={s} ink={1.2}>
    <path d="M-300 0 Q-320 -90 -220 -90 Q-200 -170 -90 -150 Q-40 -230 60 -170 Q170 -210 200 -110 Q310 -110 300 0 Z" fill="#FBE8D2" />
  </Card>
);

// straw, scales and stones scattered on the street (Flat units)
export const Litter: React.FC<{x0: number; x1: number; z0: number; z1: number; n: number; seed: string}> = ({x0, x1, z0, z1, n, seed}) => (
  <>
    {[...Array(n)].map((_, i) => {
      const r = (k: string) => random(`${seed}${k}${i}`);
      const x = x0 + r('x') * (x1 - x0);
      const z = z0 + r('z') * (z1 - z0);
      const kind = r('k');
      return (
        <Flat key={i} at={[x, 0.006, z]} rot={r('a') * 3}>
          {kind < 0.45 ? <path d="M-12 0 L12 2" fill="none" stroke="#D8B86A" strokeWidth={3} /> :
           kind < 0.75 ? <ellipse rx={9} ry={6} fill="#9A8A78" stroke="none" /> :
           <ellipse rx={4} ry={3} fill="#C9D3D6" stroke="none" />}
        </Flat>
      );
    })}
  </>
);

export {tint, shade};
