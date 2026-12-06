// History ep01 style test D: Comment Quest 3D toy town, dressed as Cheapside at dawn, autumn 1348.
// You (the fishmonger) lay out the catch; the street wakes up behind you.
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {BackHouse, Barrel, Basket, Cart, Cloud, Dog, Dress, Fish, Folk, House, Lights, NAVY, Sky, Smoke, StPauls, ease, pop, soft} from '../hist/toykit';
import {LILITA} from '../fonts';

export const STT_FRAMES = 360;
const ZF = -6.5; // house fronts

const Rig: React.FC<{cx: number}> = ({cx}) => {
  const {camera} = useThree();
  camera.position.set(cx, 3.7, 14.5);
  camera.lookAt(cx, 3.15, 0);
  (camera as THREE.PerspectiveCamera).fov = 36;
  camera.updateProjectionMatrix();
  return null;
};

const STREET = (() => {
  const out: {x: number; w: number; seed: number}[] = [];
  let x = -16;
  let i = 0;
  while (x < 18) {
    const w = 3.3 + random(`tw${i}`) * 1.1;
    out.push({x: x + w / 2, w, seed: i});
    x += w + 0.12;
    i++;
  }
  return out;
})();

const YOU: Dress = {tunic: '#5E7D8C', legs: '#4B4A5A', skin: '#F2C9A2', head: 'hood', headCol: '#8A5A3A', apron: '#EDE6D6', hair: '#6A3E24'};
const WOMAN: Dress = {tunic: '#A0503E', legs: '#4A3A34', skin: '#F0C4A0', head: 'coif', headCol: '#F4F0E6'};
const CARTER: Dress = {tunic: '#5E7A4A', legs: '#5A4A3A', skin: '#D9A27E', head: 'cap', headCol: '#6A4A32', hair: '#3A2A20'};
const APPRENTICE: Dress = {tunic: '#B08A4A', legs: '#4E4A44', skin: '#F2CBA6', head: 'hair', headCol: '#000', hair: '#C27A3A'};

// your stall: board on trestles, the catch, a basket, a barrel of salt, an awning
const Stall: React.FC<{f: number}> = ({f}) => {
  const fish: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const row = i % 3;
    const col = Math.floor(i / 3);
    const at = i < 9 ? -99 : 24 + (i - 9) * 34; // a new one lands every ~1.1 s
    const k = at < 0 ? 1 : pop(f, at, 7);
    if (k <= 0) continue;
    fish.push(
      <group key={i} scale={k}>
        <Fish p={[-2.1 + col * 0.5 + row * 0.06, 1.12, 1.9 + row * 0.3]} ry={(random(`fr${i}`) - 0.5) * 0.2} />
      </group>,
    );
  }
  return (
    <group>
      <RoundedBox args={[3.4, 0.14, 1.2]} radius={0.04} position={[-1, 1.0, 2.2]} castShadow receiveShadow material={soft('#A9855F')} />
      {[-2.5, 0.5].map((x) => [-1, 1].map((k) => (
        <mesh key={`${x}${k}`} position={[x, 0.48, 2.2 + k * 0.32]} rotation-x={k * 0.35} castShadow material={soft('#7A5A40')}><boxGeometry args={[0.1, 1.0, 0.1]} /></mesh>
      )))}
      {fish}
      <Basket p={[0.25, 1.07, 2.25]} s={0.9} />
      {[0, 1, 2].map((i) => <Fish key={`b${i}`} p={[0.18 + i * 0.08, 1.38, 2.18 + (i - 1) * 0.12]} ry={0.4 + i} s={0.8} />)}
      {/* gutting knife */}
      <group position={[-0.25, 1.09, 2.6]} rotation-y={0.3}>
        <mesh material={soft('#5A3B26')}><boxGeometry args={[0.22, 0.05, 0.06]} /></mesh>
        <mesh position={[0.24, 0, 0]} material={soft('#D8DEE2', 0.3)}><boxGeometry args={[0.28, 0.015, 0.07]} /></mesh>
      </group>
      <Barrel p={[-3.4, 0, 2.3]} />
      {/* awning on two poles behind you */}
      {[-2.6, 0.6].map((x) => <mesh key={x} position={[x, 1.6, 0.6]} castShadow material={soft('#6A4A34')}><cylinderGeometry args={[0.05, 0.05, 3.2, 8]} /></mesh>)}
      <RoundedBox args={[3.6, 0.06, 1.9]} radius={0.03} position={[-1, 3.15, 1.35]} rotation-x={0.18} castShadow material={soft('#B5553E')} />
      {[-2.4, -1.6, -0.8, 0, 0.8].map((x) => (
        <RoundedBox key={x} args={[0.4, 0.07, 1.92]} radius={0.03} position={[x, 3.16, 1.35]} rotation-x={0.18} material={soft('#EADFCB')} />
      ))}
      <mesh position={[-1, 2.98, 2.28]} material={soft('#B5553E')}><boxGeometry args={[3.6, 0.26, 0.04]} /></mesh>
    </group>
  );
};

const Scene: React.FC<{f: number}> = ({f}) => {
  const cx = interpolate(ease(f / STT_FRAMES), [0, 1], [-1.6, 0.8]);
  // you: reach to the basket, lay a fish, repeat (in step with the fish landing on the board)
  const cyc = ((f - 24 + 34) % 34) / 34;
  const reach = Math.sin(cyc * Math.PI);
  const woman = interpolate(f, [0, STT_FRAMES], [-12, 5]);
  const carter = interpolate(f, [0, STT_FRAMES], [12, 2.5]);
  const shopper = STREET[7];
  return (
    <>
      <Rig cx={cx} />
      <Sky />
      <Lights cx={cx} />
      {/* ground: mud street, the central kennel, a few puddles and stones */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -2]} receiveShadow material={soft('#A88C6A', 0.95)}><planeGeometry args={[120, 30]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, -3.4]} material={soft('#6E5A46', 0.5)}><planeGeometry args={[120, 0.4]} /></mesh>
      {[...Array(18)].map((_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} position={[-14 + i * 1.9 + random(`px${i}`), 0.012, -1 - random(`pz${i}`) * 4]} scale={[1 + random(`ps${i}`), 0.5, 1]} material={soft(i % 3 ? '#95795A' : '#8FA3AE', i % 3 ? 0.9 : 0.25)}>
          <circleGeometry args={[0.35, 20]} />
        </mesh>
      ))}
      {/* Cheapside: the street front, then roofs behind, then St Paul's */}
      {STREET.map((h) => (
        <House key={h.seed} x={h.x} zf={ZF} w={h.w} seed={h.seed} f={f} shutterAt={h.seed === 7 ? 40 : undefined} sign={h.seed % 3 === 1} />
      ))}
      {[...Array(14)].map((_, i) => (
        <BackHouse key={i} x={-20 + i * 3.4 + random(`bx${i}`)} z={-15 - random(`bz${i}`) * 3} w={3 + random(`bw${i}`)} h={5 + random(`bh${i}`) * 3} seed={i + 3} />
      ))}
      <StPauls x={9} z={-42} s={1.2} />
      {[1, 4, 9].map((i) => STREET[i] && <Smoke key={i} x={STREET[i].x} y={7.6} z={ZF - 2} f={f} seed={i} />)}
      <Cloud x={-12 + f * 0.01} y={15} z={-50} s={2.0} />
      <Cloud x={6 + f * 0.008} y={17.5} z={-60} s={2.4} />
      <Cloud x={20 + f * 0.01} y={13} z={-46} s={1.5} />
      {/* the street wakes up */}
      {shopper ? (
        <Folk f={f} x={shopper.x - 0.4} z={ZF + 1.2} ry={0.3} s={0.9} dress={APPRENTICE} seed={3}
          armL={interpolate(f, [30, 70], [2.6, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
          armR={interpolate(f, [30, 70], [2.6, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} emo="happy" />
      ) : null}
      <Folk f={f} x={woman} z={-1.6} ry={Math.PI / 2} dress={WOMAN} walk seed={1}
        carryR={<Basket p={[0, -0.45, 0.1]} s={0.7} fill="#8FB052" />} armR={0.4} />
      <Cart f={f} x={carter - 1.3} z={-4.2} ry={Math.PI} roll={-f * 0.06} />
      <Folk f={f + 9} x={carter} z={-4.2} ry={-Math.PI / 2} dress={CARTER} walk seed={2} armL={1.1} armR={1.1} />
      <Dog f={f} x={interpolate(f, [0, STT_FRAMES], [-8, 9])} z={-0.4} />
      {/* you */}
      <Folk f={f} x={-0.9} z={1.15} dress={YOU} seed={5} lookDown={0.25} emo="neutral"
        armR={0.35 + reach * 0.9} armL={0.5} carryR={reach > 0.3 ? <Fish p={[0, 0, 0.1]} ry={Math.PI / 2} s={0.8} /> : null} />
      <Stall f={f} />
    </>
  );
};

// Comment Quest-style tags: a yellow year pill + a navy place pill
const Tags: React.FC<{f: number}> = ({f}) => {
  const k = pop(f, 8, 8);
  return (
    <div style={{position: 'absolute', left: 64, top: 56, display: 'flex', gap: 14, transform: `scale(${k})`, transformOrigin: 'left center'}}>
      {[['1348', '#FFD12E', NAVY], ['CHEAPSIDE, LONDON', NAVY, '#FFFFFF']].map(([t, bg, fg]) => (
        <div key={t} style={{fontFamily: LILITA, fontSize: 40, letterSpacing: 1.5, padding: '8px 22px', borderRadius: 30, background: bg, color: fg, border: `5px solid ${NAVY}`, boxShadow: '0 5px 0 rgba(31,35,64,0.35)'}}>
          {t}
        </div>
      ))}
    </div>
  );
};

export const StyleTestToy: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#F3E6D0'}}>
      <AbsoluteFill style={{filter: 'brightness(1.05) contrast(1.04) saturate(1.04)'}}>
        <ThreeCanvas width={1920} height={1080} camera={{fov: 34, near: 0.3, far: 400}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}} shadows>
          <Scene f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Tags f={f} />
    </AbsoluteFill>
  );
};
