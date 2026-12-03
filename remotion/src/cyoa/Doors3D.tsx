// CYOA ep01, 3D version: the toy-town kit (sky, lights, ground, town) with post effects OFF for ~3x faster renders.
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {Ground, Lights, Sky, Town} from '../toytown/kit';
import {BLUE, ChoicePanel, Captions, Hud, NAVY, RED, Sound, T, doorGlow, heroLook, heroX, mouth, pop, thinking, useFont, walking} from './shared';

const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const mat = (color: string, rough = 0.8, emissive = '#000000', ei = 0) =>
  new THREE.MeshStandardMaterial({color, roughness: rough, metalness: 0, envMapIntensity: 0.75, emissive, emissiveIntensity: ei});

const D = 21, PITCH = (8.8 * Math.PI) / 180, WALL_Z = -1.6, DOOR_X = 1.9;
const Rig: React.FC<{cx: number}> = ({cx}) => {
  const {camera} = useThree();
  const pos = new THREE.Vector3(cx, 0.185 * D + 0.4, D);
  camera.position.copy(pos);
  camera.lookAt(pos.clone().add(new THREE.Vector3(0, -Math.sin(PITCH), -Math.cos(PITCH))));
  (camera as THREE.PerspectiveCamera).fov = 36;
  camera.updateProjectionMatrix();
  return null;
};

const Door: React.FC<{x: number; col: string; dark: string; glow: number; glowCol: string}> = ({x, col, dark, glow, glowCol}) => {
  const m = useMemo(() => mat(col, 0.75, glowCol, 0), [col, glowCol]);
  m.emissiveIntensity = 0.35 * glow;
  const z = WALL_Z + 0.35;
  return (
    <group position={[x, 0, 0]}>
      {/* stone frame: rectangle + disc = arch */}
      <mesh position={[0, 1.15, z + 0.02]} castShadow receiveShadow material={mat('#7C7590')}><boxGeometry args={[2.1, 2.3, 0.22]} /></mesh>
      <mesh position={[0, 2.3, z + 0.02]} rotation-x={Math.PI / 2} castShadow material={mat('#7C7590')}><cylinderGeometry args={[1.05, 1.05, 0.22, 32]} /></mesh>
      {/* door panel */}
      <mesh position={[0, 1.15, z + 0.1]} castShadow receiveShadow material={m}><boxGeometry args={[1.7, 2.3, 0.2]} /></mesh>
      <mesh position={[0, 2.3, z + 0.1]} rotation-x={Math.PI / 2} material={m}><cylinderGeometry args={[0.85, 0.85, 0.2, 32]} /></mesh>
      {/* planks + iron bands + studs + knob */}
      {[-0.42, 0, 0.42].map((px) => <mesh key={px} position={[px, 1.55, z + 0.21]} material={mat(dark)}><boxGeometry args={[0.05, px === 0 ? 3.0 : 2.5, 0.02]} /></mesh>)}
      {[0.8, 2.0].map((y) => <mesh key={y} position={[0, y, z + 0.22]} material={mat('#3A3550', 0.6)}><boxGeometry args={[1.66, 0.14, 0.04]} /></mesh>)}
      <mesh position={[0.55, 1.35, z + 0.27]} castShadow material={mat('#FFD12E', 0.45)}><sphereGeometry args={[0.1, 16, 12]} /></mesh>
      {/* coloured light spilling out when it is called */}
      {glow > 0.01 ? <>
        <pointLight position={[0, 1.6, z + 1.2]} color={glowCol} intensity={8 * glow} distance={6} decay={2} />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.04, z + 1.0]}><circleGeometry args={[1.3, 32]} /><meshBasicMaterial color={glowCol} transparent opacity={0.35 * glow} /></mesh>
      </> : null}
    </group>
  );
};

const Wall: React.FC<{f: number}> = ({f}) => {
  const stones = useMemo(() => [...Array(46).keys()].map((i) => ({
    x: -4.3 + rnd(i, 1) * 8.6, y: 0.3 + rnd(i, 2) * 3.7, w: 0.5 + rnd(i, 3) * 0.4, c: ['#A39CBE', '#918AAC', '#ABA5C4'][i % 3],
  })).filter((s) => Math.abs(Math.abs(s.x) - DOOR_X) > 1.4 || s.y > 3.6), []);
  const flick = 1 + 0.12 * Math.sin(f * 1.3) + 0.08 * Math.sin(f * 2.7 + 1);
  return (
    <group>
      <RoundedBox args={[9.4, 4.2, 0.7]} radius={0.08} smoothness={3} position={[0, 2.1, WALL_Z]} castShadow receiveShadow material={mat('#9A93B4')} />
      {stones.map((s, i) => <RoundedBox key={i} args={[s.w, 0.32, 0.08]} radius={0.03} position={[s.x, s.y, WALL_Z + 0.36]} material={mat(s.c)} />)}
      {[...Array(6)].map((_, i) => <RoundedBox key={`m${i}`} args={[0.9, 0.6, 0.7]} radius={0.06} position={[-4.25 + i * 1.7, 4.5, WALL_Z]} castShadow material={mat('#9A93B4')} />)}
      {/* torch */}
      <group position={[0, 2.7, WALL_Z + 0.45]}>
        <mesh castShadow material={mat('#6B4423')}><boxGeometry args={[0.14, 0.5, 0.14]} /></mesh>
        <mesh position={[0, 0.42 * flick, 0]} scale={[1, flick, 1]} material={mat('#FF8A2B', 0.5, '#FF8A2B', 2.2)}><coneGeometry args={[0.16, 0.45, 12]} /></mesh>
        <pointLight position={[0, 0.5, 0.5]} color="#FFB347" intensity={5 * flick} distance={5} decay={2} />
      </group>
    </group>
  );
};

const faceTex = (() => {
  // "?" bubble texture
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff'; g.strokeStyle = NAVY; g.lineWidth = 14;
  g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = NAVY; g.font = '170px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 128, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
});

const Hero: React.FC<{f: number; x: number}> = ({f, x}) => {
  const walk = walking(f);
  const ph = f * 0.62;
  const swing = walk ? Math.sin(ph) * 0.6 : 0;
  const bob = walk ? Math.abs(Math.sin(ph)) * 0.07 : 0;
  const breathe = 1 + 0.018 * Math.sin(f / 7);
  const look = walk ? 0 : heroLook(f);
  const turn = walk ? 0.9 : look * 0.35; // faces his walking direction, then turns to each door
  const blink = (f % 83) > 79 ? 0.15 : 1;
  const m = mouth(f);
  const think = thinking(f);
  const bubble = think ? pop(f, T.hmm, 7) : 0;
  const qTex = useMemo(() => faceTex(), []);
  const skin = useMemo(() => mat('#F4C9A0', 0.7), []);
  const tunic = useMemo(() => mat('#3E9A5E'), []);
  const glove = useMemo(() => mat('#FF9B3D', 0.7), []);
  return (
    <group position={[x, bob, 0.8]}>
      <group rotation-y={turn}>
        {/* legs */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.18, 0.62, 0]} rotation-x={s * swing}>
            <mesh position={[0, -0.3, 0]} castShadow material={mat('#4B4A7A')}><capsuleGeometry args={[0.13, 0.36, 6, 12]} /></mesh>
            <mesh position={[0, -0.55, 0.07]} castShadow material={mat('#6B4423')}><boxGeometry args={[0.28, 0.16, 0.42]} /></mesh>
          </group>
        ))}
        <group scale={[1, breathe, 1]}>
          <mesh position={[0, 1.08, 0]} castShadow material={tunic}><capsuleGeometry args={[0.42, 0.42, 8, 16]} /></mesh>
          <mesh position={[0, 0.86, 0]} rotation-x={Math.PI / 2} material={mat('#6B4423')}><torusGeometry args={[0.42, 0.06, 8, 24]} /></mesh>
          <mesh position={[0, 0.86, 0.45]} material={mat('#FFD12E', 0.5)}><boxGeometry args={[0.18, 0.16, 0.06]} /></mesh>
          {/* head */}
          <group position={[0, 1.95, 0]}>
            <mesh castShadow material={skin}><sphereGeometry args={[0.46, 32, 24]} /></mesh>
            <mesh position={[0, 0.1, -0.04]} scale={[1.04, 0.86, 1.04]} material={mat('#6A3E24')}><sphereGeometry args={[0.46, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} /></mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.45, -0.02, 0]} material={skin}><sphereGeometry args={[0.1, 12, 10]} /></mesh>)}
            {[-1, 1].map((s) => (
              <group key={s} position={[s * 0.16, 0.02, 0.4]} scale={[1, blink, 1]}>
                <mesh scale={[1, 1.3, 0.5]} material={mat('#FFFFFF', 0.4)}><sphereGeometry args={[0.1, 16, 12]} /></mesh>
                <mesh position={[look * 0.03, -0.01, 0.05]} material={mat(NAVY, 0.3)}><sphereGeometry args={[0.055, 12, 10]} /></mesh>
              </group>
            ))}
            {[-1, 1].map((s) => <mesh key={`b${s}`} position={[s * 0.16, think && s < 0 ? 0.24 : 0.2, 0.42]} rotation-z={s * (think ? -0.25 : -0.08)} material={mat(NAVY)}><boxGeometry args={[0.16, 0.035, 0.03]} /></mesh>)}
            <mesh position={[0, -0.24, 0.37]} scale={[0.13, 0.02 + 0.075 * m, 0.05]} material={mat('#3A1A24', 0.5)}><sphereGeometry args={[1, 16, 12]} /></mesh>
          </group>
        </group>
        {/* arms; the right one scratches his head while he thinks */}
        <group position={[-0.5, 1.35, 0]} rotation-x={-swing} rotation-z={-0.15}>
          <mesh position={[0, -0.3, 0]} castShadow material={tunic}><capsuleGeometry args={[0.1, 0.4, 6, 12]} /></mesh>
          <mesh position={[0, -0.6, 0]} castShadow material={glove}><sphereGeometry args={[0.14, 16, 12]} /></mesh>
        </group>
        <group position={[0.5, 1.35, 0]} rotation-x={think ? -0.2 : swing} rotation-z={think ? 2.6 + 0.15 * Math.sin(f * 0.8) : 0.15}>
          <mesh position={[0, -0.3, 0]} castShadow material={tunic}><capsuleGeometry args={[0.1, 0.4, 6, 12]} /></mesh>
          <mesh position={[0, -0.6, 0]} castShadow material={glove}><sphereGeometry args={[0.14, 16, 12]} /></mesh>
        </group>
      </group>
      {bubble > 0 ? (
        <group position={[0.9, 3.0, 0.3]} scale={bubble}>
          <mesh position={[-0.45, -0.55, 0]} material={mat('#FFFFFF', 0.5)}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
          <mesh position={[-0.28, -0.32, 0]} material={mat('#FFFFFF', 0.5)}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
          <mesh><planeGeometry args={[0.8, 0.8]} /><meshBasicMaterial map={qTex} transparent toneMapped={false} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

const Scene: React.FC<{f: number}> = ({f}) => {
  const hx = heroX(f) * 9;
  const cx = hx * 0.85;
  return (
    <>
      <Rig cx={cx} />
      <Sky />
      <Lights cx={cx} />
      <Ground lawnZ={4 * (D / 24)} cx={cx} />
      <Town f={f} />
      <Wall f={f} />
      <Door x={-DOOR_X} col="#D9453F" dark="#A82E2E" glow={doorGlow(f, 'red')} glowCol={RED} />
      <Door x={DOOR_X} col="#3F78D9" dark="#2C58A8" glow={doorGlow(f, 'blue')} glowCol={BLUE} />
      <Hero f={f} x={hx} />
    </>
  );
};

export const Doors3D: React.FC = () => {
  const f = useCurrentFrame();
  const ready = useFont();
  return (
    <AbsoluteFill style={{background: '#F3E6D0'}}>
      {ready ? (
        <AbsoluteFill style={{filter: 'brightness(1.07) contrast(1.04) saturate(1.06)'}}>
          <ThreeCanvas width={1080} height={1920} camera={{fov: 36, near: 0.3, far: 400}} gl={{antialias: true, toneMapping: THREE.NoToneMapping}} shadows>
            <Scene f={f} />
          </ThreeCanvas>
        </AbsoluteFill>
      ) : null}
      {ready ? <>
        <Hud f={f} />
        <Captions f={f} y={1240} />
        <ChoicePanel f={f} y={1200} />
      </> : null}
      <Sound />
    </AbsoluteFill>
  );
};
