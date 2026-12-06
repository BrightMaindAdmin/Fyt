// History toy-town kit (6 Dec 2026): the Comment Quest 3D toy-town look (soft rounded shapes, matte materials,
// big-headed characters, warm key + rim light) dressed for medieval London. Units: metres, y up, camera looks -z.
// Everything is a pure function of the frame, so renders are deterministic.
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useLoader, useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import {random, staticFile} from 'remotion';

export const NAVY = '#1F2340';
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const ease = (t: number) => { const u = clamp01(t); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const pop = (f: number, at: number, d = 6) => {
  if (f < at) return 0;
  const t = (f - at) / d;
  if (t < 0.55) return 0.95 * ease(t / 0.55) + 0.13 * Math.sin(Math.PI * clamp01(t / 0.55));
  if (t < 1) return 1.08 - 0.08 * ease((t - 0.55) / 0.45);
  return 1;
};
const R = (s: string) => random(s);

// one matte material per colour, shared
const cache = new Map<string, THREE.MeshStandardMaterial>();
export const soft = (color: string, rough = 0.8) => {
  const k = `${color}|${rough}`;
  let m = cache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({color, roughness: Math.max(rough, 0.45), metalness: 0, envMapIntensity: 0.7});
    cache.set(k, m);
  }
  return m;
};

// ---------- sky, light ----------
export const Sky: React.FC<{top?: string; mid?: string; low?: string; fog?: string}> = ({top = '#A9C2D6', mid = '#EEDDC6', low = '#F8D9A8', fog = '#EAD8BE'}) => {
  const {scene, gl} = useThree();
  const hdr = useLoader(HDRLoader, staticFile('ph/hdri/kloppenheim_06_puresky.hdr'));
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pm.fromEquirectangular(hdr).texture;
    scene.environmentIntensity = 0.45;
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top); gr.addColorStop(0.6, mid); gr.addColorStop(1, low);
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    scene.background = t;
    scene.fog = new THREE.Fog(fog, 34, 110);
    return () => pm.dispose();
  }, [scene, gl, hdr, top, mid, low, fog]);
  return null;
};

// dawn: low warm key from the right, cool rim from behind-left, fill from the camera so faces read
export const Lights: React.FC<{cx?: number}> = ({cx = 0}) => {
  const key = useMemo(() => {
    const l = new THREE.DirectionalLight('#FFD7A6', 2.5);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const s = l.shadow.camera; s.left = -16; s.right = 16; s.top = 14; s.bottom = -8; s.near = 1; s.far = 80;
    l.shadow.bias = -0.0004; l.shadow.normalBias = 0.03; l.shadow.radius = 5;
    return l;
  }, []);
  key.position.set(cx + 18, 11, 14); key.target.position.set(cx, 0, -2); key.target.updateMatrixWorld();
  return (
    <>
      <primitive object={key} />
      <primitive object={key.target} />
      <directionalLight position={[cx - 8, 9, -18]} intensity={0.8} color="#DDE8F4" />
      <directionalLight position={[cx, 4, 20]} intensity={0.45} color="#FFFFFF" />
      <hemisphereLight args={['#E3ECF2', '#A88E6E', 0.3]} />
    </>
  );
};

// ---------- clouds with an ink outline (inverted hull), as in the Comment Quest kit ----------
export const Cloud: React.FC<{x: number; y: number; z: number; s: number}> = ({x, y, z, s}) => {
  const puffs: [number, number, number][] = [[0, 0, 1.3], [1.4, -0.2, 1], [-1.4, -0.25, 0.95], [0.6, 0.6, 0.9], [-0.6, 0.45, 0.85]];
  const ink = useMemo(() => new THREE.MeshBasicMaterial({color: '#4A4052', side: THREE.BackSide, fog: false}), []);
  const cream = useMemo(() => new THREE.MeshBasicMaterial({color: '#FBE8D2', fog: false, toneMapped: false}), []);
  return (
    <group position={[x, y, z]} scale={s}>
      {puffs.map(([a, b, r], i) => <mesh key={`o${i}`} position={[a, b, 0]} material={ink}><sphereGeometry args={[r * 1.07, 20, 14]} /></mesh>)}
      {puffs.map(([a, b, r], i) => <mesh key={`c${i}`} position={[a, b, 0.02]} material={cream}><sphereGeometry args={[r, 20, 14]} /></mesh>)}
    </group>
  );
};

// ---------- a jettied timber-framed house, gable to the street ----------
const PLASTER = ['#F3E6CC', '#EED9B4', '#F2DDCB', '#E6E0CF', '#F0E2C2'];
const ROOF = ['#B5644A', '#A65B45', '#BF7452', '#9E5E48'];
const BEAM = '#4A3426';

const gableGeo = (w: number, rh: number, depth: number) => {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, rh)]);
  return new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2});
};

export const House: React.FC<{x: number; zf: number; w: number; seed: number; f: number; shutterAt?: number; sign?: boolean}> = ({x, zf, w, seed, f, shutterAt, sign}) => {
  const r = (k: string) => R(`th${seed}${k}`);
  const n = r('n') < 0.4 ? 2 : 3;
  const H = [2.6, 2.2, 2.0].slice(0, n).map((h, k) => h * (0.94 + r(`h${k}`) * 0.12));
  const plaster = PLASTER[Math.floor(r('p') * PLASTER.length)];
  const roof = ROOF[Math.floor(r('r') * ROOF.length)];
  const d = 4;
  const jet = 0.32;
  const beam = soft(BEAM, 0.85);
  const els: React.ReactNode[] = [];
  let y = 0;
  H.forEach((h, k) => {
    const W = w + k * 0.16;
    const front = zf + k * jet;
    const fz = front + 0.03;
    els.push(<RoundedBox key={`s${k}`} args={[W, h, d]} radius={0.07} smoothness={3} position={[0, y + h / 2, front - d / 2]} castShadow receiveShadow material={soft(plaster)} />);
    // frame: corner posts, a middle post or two, rails, braces
    const posts = k === 0 ? [-W / 2 + 0.09, W / 2 - 0.09] : [-W / 2 + 0.09, -W / 6, W / 6, W / 2 - 0.09];
    posts.forEach((px, i) => els.push(<mesh key={`p${k}${i}`} position={[px, y + h / 2, fz]} castShadow material={beam}><boxGeometry args={[0.16, h, 0.1]} /></mesh>));
    els.push(<mesh key={`rt${k}`} position={[0, y + h - 0.08, fz + 0.01]} castShadow material={beam}><boxGeometry args={[W + 0.04, 0.18, 0.14]} /></mesh>);
    if (k > 0) {
      els.push(<mesh key={`rm${k}`} position={[0, y + 0.08, fz + 0.01]} material={beam}><boxGeometry args={[W, 0.14, 0.12]} /></mesh>);
      [-1, 1].forEach((sgn) => {
        const bx = sgn * (W / 2 - W / 6 - 0.09) / 1 * 0.5 + sgn * (W / 6) * 0.5;
        els.push(<mesh key={`br${k}${sgn}`} position={[sgn * (W / 3 + 0.05), y + h * 0.32, fz]} rotation-z={sgn * 0.75} material={beam}><boxGeometry args={[0.12, h * 0.62, 0.08]} /></mesh>);
        void bx;
      });
      // shuttered window between the middle posts
      els.push(
        <group key={`w${k}`} position={[0, y + h * 0.56, fz]}>
          <mesh material={soft('#2C211B', 0.9)}><boxGeometry args={[W / 3 - 0.3, 0.8, 0.04]} /></mesh>
          {[-1, 1].map((sgn) => (
            <mesh key={sgn} position={[sgn * (W / 6 - 0.02), 0, 0.1]} rotation-y={sgn * -0.5} castShadow material={soft('#7A5A40')}>
              <boxGeometry args={[0.3, 0.8, 0.05]} />
            </mesh>
          ))}
        </group>,
      );
    } else {
      // shop front: dark opening, goods inside, the shutter let down as a counter
      const ow = W * 0.56;
      const oy = 0.95;
      const oh = 1.1;
      els.push(<mesh key="op" position={[-W * 0.12, oy + oh / 2, front + 0.005]} material={soft('#241A14', 0.95)}><boxGeometry args={[ow, oh, 0.02]} /></mesh>);
      [0, 1, 2, 3].forEach((i) => els.push(
        <RoundedBox key={`g${i}`} args={[ow / 5, 0.3 + r(`g${i}`) * 0.35, 0.3]} radius={0.05} position={[-W * 0.12 - ow / 2 + (i + 0.7) * ow / 4.4, oy + 0.2, front - 0.2]} material={soft(['#C99A4A', '#8F6E4A', '#B85C3E', '#7C8F4A'][(i + seed) % 4])} />,
      ));
      const open = shutterAt === undefined ? 1 : ease((f - shutterAt) / 26);
      els.push(
        <group key="sh" position={[-W * 0.12, oy, front + 0.04]} rotation-x={-(1 - open) * Math.PI / 2}>
          <RoundedBox args={[ow + 0.1, 0.08, oh]} radius={0.03} position={[0, 0, oh / 2]} castShadow receiveShadow material={soft('#9A7552')} />
        </group>,
      );
      els.push(<RoundedBox key="door" args={[0.8, 1.8, 0.1]} radius={0.05} position={[W / 2 - 0.62, 0.9, front + 0.02]} castShadow material={soft(['#5C3F2C', '#4F5A3A', '#6A3A2E'][seed % 3])} />);
    }
    y += h;
  });
  // gable roof
  const W = w + (n - 1) * 0.16;
  const front = zf + (n - 1) * jet;
  const rh = W * (0.5 + r('rh') * 0.15);
  const roofGeo = useMemo(() => gableGeo(W + 0.4, rh, d + 0.3), [W, rh]);
  const capGeo = useMemo(() => gableGeo(W - 0.05, rh - 0.12, d - 0.1), [W, rh]);
  els.push(
    <group key="roof">
      <mesh geometry={roofGeo} position={[0, y - 0.02, front - d - 0.05]} castShadow receiveShadow material={soft(roof, 0.75)} />
      {/* plastered gable end, set just in front of the roof's front face */}
      <mesh geometry={capGeo} position={[0, y + 0.02, front - d + 0.4]} castShadow material={soft(plaster)} />
      <mesh position={[0, y + rh * 0.3, front + 0.37]} material={beam}><boxGeometry args={[0.14, rh * 0.6, 0.06]} /></mesh>
      <mesh position={[0, y + rh * 0.28, front + 0.37]} material={beam}><boxGeometry args={[W * 0.55, 0.12, 0.06]} /></mesh>
    </group>,
  );
  if (sign) {
    const swing = Math.sin(f / 22 + seed) * 0.08;
    els.push(
      <group key="sign" position={[W / 2 - 0.2, H[0] + 0.55, zf + 0.6]}>
        <mesh position={[0, 0, 0.3]} material={soft('#2A2422', 0.5)}><boxGeometry args={[0.05, 0.05, 1.0]} /></mesh>
        <group position={[0, -0.02, 0.62]} rotation-x={swing}>
          <RoundedBox args={[0.06, 0.55, 0.55]} radius={0.02} position={[0, -0.32, 0]} castShadow material={soft(['#8A3B2E', '#36557A', '#5B6E3A'][seed % 3])} />
          <mesh position={[0.04, -0.32, 0]} rotation-z={Math.PI / 2} material={soft('#E0B13C', 0.5)}><cylinderGeometry args={[0.13, 0.13, 0.02, 20]} /></mesh>
        </group>
      </group>,
    );
  }
  return <group position={[x, 0, 0]}>{els}</group>;
};

// low-detail house for the back rows
export const BackHouse: React.FC<{x: number; z: number; w: number; h: number; seed: number}> = ({x, z, w, h, seed}) => {
  const geo = useMemo(() => gableGeo(w + 0.3, w * 0.5, 3.3), [w]);
  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[w, h, 3]} radius={0.06} position={[0, h / 2, 0]} castShadow material={soft(PLASTER[seed % PLASTER.length])} />
      <mesh geometry={geo} position={[0, h - 0.02, -1.65]} castShadow material={soft(ROOF[seed % ROOF.length], 0.75)} />
      <mesh position={[0, h * 0.55, 1.52]} material={soft(BEAM)}><boxGeometry args={[w * 0.9, 0.12, 0.04]} /></mesh>
    </group>
  );
};

// Old St Paul's: long nave, crossing tower, the great spire
export const StPauls: React.FC<{x: number; z: number; s?: number}> = ({x, z, s = 1}) => {
  const stone = soft('#D9D0C0');
  return (
    <group position={[x, 0, z]} scale={s}>
      <RoundedBox args={[22, 7, 6]} radius={0.2} position={[0, 3.5, 0]} castShadow material={stone} />
      <mesh position={[0, 7.8, 0]} rotation-y={Math.PI / 2} material={soft('#8E8A86', 0.7)}><extrudeGeometry args={[new THREE.Shape([new THREE.Vector2(-3.2, 0), new THREE.Vector2(3.2, 0), new THREE.Vector2(0, 2.6)]), {depth: 22, bevelEnabled: false}]} /></mesh>
      <RoundedBox args={[4.2, 13, 4.2]} radius={0.15} position={[2, 6.5, 0]} castShadow material={stone} />
      <mesh position={[2, 13 + 9, 0]} rotation-y={Math.PI / 4} castShadow material={soft('#7D7A78', 0.6)}><coneGeometry args={[2.6, 18, 4]} /></mesh>
      <mesh position={[2, 31.4, 0]} material={soft('#E0B13C', 0.4)}><sphereGeometry args={[0.35, 12, 10]} /></mesh>
    </group>
  );
};

// woodsmoke from a roof louvre: soft puffs that rise, swell and fade
export const Smoke: React.FC<{x: number; y: number; z: number; f: number; seed: number}> = ({x, y, z, f, seed}) => {
  const mats = useMemo(() => [...Array(6)].map(() => new THREE.MeshStandardMaterial({color: '#E9E3DA', roughness: 1, transparent: true, depthWrite: false})), []);
  return (
    <group position={[x, y, z]}>
      {mats.map((m, i) => {
        const t = ((f + i * 26 + seed * 17) % 156) / 156;
        m.opacity = 0.55 * (1 - t) * clamp01(t * 6);
        return (
          <mesh key={i} position={[t * 1.6 + Math.sin(t * 6 + seed) * 0.2, t * 4, 0]} material={m} scale={0.25 + t * 0.9}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------- people: the Comment Quest hero, dressed for 1348 ----------
export type Emo = 'neutral' | 'happy' | 'worried' | 'think' | 'shock';
export type Dress = {
  tunic: string; legs: string; skin: string; shoes?: string;
  head: 'hood' | 'coif' | 'cap' | 'hair'; headCol: string; hair?: string; apron?: string;
};
export const Folk: React.FC<{
  f: number; x: number; z: number; ry?: number; s?: number; dress: Dress; walk?: boolean; seed?: number;
  armL?: number; armR?: number; emo?: Emo; look?: number; lookDown?: number; carry?: React.ReactNode; carryR?: React.ReactNode;
}> = ({f, x, z, ry = 0, s = 1, dress, walk = false, seed = 0, armL, armR, emo = 'neutral', look = 0, lookDown = 0, carry, carryR}) => {
  const ph = f * 0.42 + seed;
  const swing = walk ? Math.sin(ph) * 0.55 : 0;
  const bob = walk ? Math.abs(Math.sin(ph)) * 0.06 : 0;
  const breathe = 1 + 0.016 * Math.sin(f / 8 + seed);
  const blink = ((f + seed * 29) % 97) > 93 ? 0.15 : 1;
  const tunic = soft(dress.tunic);
  const skin = soft(dress.skin, 0.7);
  const head = soft(dress.headCol);
  const brow = emo === 'worried' ? 0.3 : emo === 'think' ? -0.2 : -0.06;
  const eyeS = emo === 'shock' ? 1.3 : 1;
  const mouthW = emo === 'happy' ? 0.15 : 0.1;
  const mouthH = emo === 'shock' ? 0.12 : emo === 'happy' ? 0.05 : 0.025;
  return (
    <group position={[x, bob, z]} rotation-y={ry} scale={s}>
      {/* legs: hose and shoes */}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.17, 0.62, 0]} rotation-x={k * swing}>
          <mesh position={[0, -0.3, 0]} castShadow material={soft(dress.legs)}><capsuleGeometry args={[0.12, 0.36, 6, 12]} /></mesh>
          <mesh position={[0, -0.56, 0.07]} castShadow material={soft(dress.shoes ?? '#4A3326')}><boxGeometry args={[0.26, 0.14, 0.4]} /></mesh>
        </group>
      ))}
      <group scale={[1, breathe, 1]}>
        {/* tunic: body + a flared skirt to the knee */}
        <mesh position={[0, 1.12, 0]} castShadow material={tunic}><capsuleGeometry args={[0.4, 0.42, 8, 16]} /></mesh>
        <mesh position={[0, 0.66, 0]} castShadow material={tunic}><cylinderGeometry args={[0.41, 0.52, 0.5, 24]} /></mesh>
        <mesh position={[0, 0.88, 0]} rotation-x={Math.PI / 2} material={soft('#5A3D28')}><torusGeometry args={[0.41, 0.05, 8, 24]} /></mesh>
        {dress.apron ? <mesh position={[0, 0.82, 0.3]} rotation-x={-0.08} castShadow material={soft(dress.apron)}><boxGeometry args={[0.6, 0.85, 0.06]} /></mesh> : null}
        {/* head */}
        <group position={[0, 1.95, 0]} rotation={[lookDown, look * 0.35, 0]}>
          <mesh castShadow material={skin}><sphereGeometry args={[0.44, 32, 24]} /></mesh>
          {[-1, 1].map((k) => <mesh key={k} position={[k * 0.43, -0.02, 0]} material={skin}><sphereGeometry args={[0.09, 12, 10]} /></mesh>)}
          {/* eyes, brows, nose, mouth */}
          {[-1, 1].map((k) => (
            <group key={k} position={[k * 0.15, 0.03, 0.38]} scale={[eyeS, blink * eyeS, 1]}>
              <mesh scale={[1, 1.25, 0.5]} material={soft('#FFFFFF', 0.4)}><sphereGeometry args={[0.095, 16, 12]} /></mesh>
              <mesh position={[look * 0.03, -0.01 - lookDown * 0.04, 0.045]} material={soft(NAVY, 0.3)}><sphereGeometry args={[0.052, 12, 10]} /></mesh>
            </group>
          ))}
          {[-1, 1].map((k) => <mesh key={`b${k}`} position={[k * 0.15, 0.2, 0.4]} rotation-z={k * brow} material={soft(dress.hair ?? '#5A3A24')}><boxGeometry args={[0.15, 0.035, 0.03]} /></mesh>)}
          <mesh position={[0, -0.08, 0.43]} scale={[0.06, 0.06, 0.06]} material={soft('#E9A98A', 0.7)}><sphereGeometry args={[1, 12, 10]} /></mesh>
          <mesh position={[0, -0.23, 0.37]} scale={[mouthW, mouthH, 0.05]} material={soft('#5A2230', 0.5)}><sphereGeometry args={[1, 16, 12]} /></mesh>
          {/* headwear */}
          {dress.head === 'hood' ? (
            <>
              <mesh position={[0, 0.06, -0.05]} scale={[1.1, 1.04, 1.1]} material={head}><sphereGeometry args={[0.46, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5]} /></mesh>
              <mesh position={[0, 0.05, -0.1]} scale={[1.1, 1.1, 1.0]} material={head}><sphereGeometry args={[0.46, 24, 16, Math.PI * 0.85, Math.PI * 1.3]} /></mesh>
              {[-1, 1].map((k) => <mesh key={k} position={[k * 0.36, -0.12, -0.02]} scale={[0.45, 1, 0.9]} material={head}><sphereGeometry args={[0.36, 16, 12]} /></mesh>)}
              <mesh position={[0, 0.32, 0.25]} rotation-x={0.5} material={head}><torusGeometry args={[0.36, 0.07, 8, 24, Math.PI]} /></mesh>
              <mesh position={[0, -0.52, -0.02]} castShadow material={head}><cylinderGeometry args={[0.38, 0.68, 0.36, 24]} /></mesh>
              <mesh position={[0, 0.2, -0.5]} rotation-x={-1.1} castShadow material={head}><coneGeometry args={[0.1, 0.6, 10]} /></mesh>
            </>
          ) : dress.head === 'coif' ? (
            <>
              <mesh position={[0, 0.04, -0.03]} scale={[1.08, 1.05, 1.08]} material={head}><sphereGeometry args={[0.46, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52]} /></mesh>
              <mesh position={[0, -0.05, -0.12]} scale={[1.1, 1.1, 1]} material={head}><sphereGeometry args={[0.45, 24, 16, Math.PI * 0.7, Math.PI * 1.6]} /></mesh>
              <mesh position={[0, -0.42, 0.02]} rotation-x={0.25} material={head}><torusGeometry args={[0.36, 0.06, 8, 24, Math.PI]} /></mesh>
            </>
          ) : dress.head === 'cap' ? (
            <mesh position={[0, 0.22, -0.02]} scale={[1.05, 0.7, 1.05]} material={head}><sphereGeometry args={[0.47, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} /></mesh>
          ) : (
            <mesh position={[0, 0.1, -0.04]} scale={[1.04, 0.86, 1.04]} material={soft(dress.hair ?? '#5A3A24')}><sphereGeometry args={[0.46, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42]} /></mesh>
          )}
        </group>
      </group>
      {/* arms: angle = forward raise in radians */}
      {([[-1, armL ?? -swing, carry], [1, armR ?? swing, carryR]] as const).map(([k, a, held]) => (
        <group key={k} position={[k * 0.5, 1.38, 0]} rotation-x={-(a as number)} rotation-z={k * 0.14}>
          <mesh position={[0, -0.3, 0]} castShadow material={tunic}><capsuleGeometry args={[0.1, 0.4, 6, 12]} /></mesh>
          <mesh position={[0, -0.6, 0]} castShadow material={skin}><sphereGeometry args={[0.12, 16, 12]} /></mesh>
          {held ? <group position={[0, -0.7, 0]}>{held}</group> : null}
        </group>
      ))}
    </group>
  );
};

// ---------- props ----------
export const Fish: React.FC<{p: [number, number, number]; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => (
  <group position={p} rotation-y={ry} scale={s}>
    {/* lying on its side: long along x, thin in y */}
    {/* capsules run along y: turn them onto x, then flatten (local x becomes world y) */}
    <mesh rotation-z={Math.PI / 2} scale={[0.42, 1, 0.85]} castShadow material={soft('#B4C4CA', 0.45)}><capsuleGeometry args={[0.1, 0.3, 8, 16]} /></mesh>
    <mesh rotation-z={Math.PI / 2} scale={[0.44, 0.96, 0.4]} position={[0, 0.004, -0.045]} material={soft('#5E7380', 0.5)}><capsuleGeometry args={[0.1, 0.3, 6, 12]} /></mesh>
    <mesh rotation-z={Math.PI / 2} scale={[0.3, 1, 1]} position={[0.3, 0, 0]} material={soft('#8EA1AA', 0.5)}><coneGeometry args={[0.13, 0.16, 3]} /></mesh>
    <mesh position={[-0.21, 0.04, 0.03]} material={soft('#141414', 0.3)}><sphereGeometry args={[0.02, 8, 6]} /></mesh>
  </group>
);

export const Barrel: React.FC<{p: [number, number, number]; s?: number; top?: string}> = ({p, s = 1, top = '#EDE8DE'}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.55, 0]} castShadow receiveShadow material={soft('#8A6240')}><cylinderGeometry args={[0.42, 0.42, 1.1, 24]} /></mesh>
    <mesh position={[0, 0.55, 0]} castShadow material={soft('#8A6240')}><sphereGeometry args={[0.47, 24, 12]} /></mesh>
    {[0.2, 0.9].map((y) => <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={soft('#3A3332', 0.5)}><torusGeometry args={[0.45, 0.035, 8, 28]} /></mesh>)}
    <mesh position={[0, 1.1, 0]} material={soft(top)}><cylinderGeometry args={[0.4, 0.4, 0.04, 24]} /></mesh>
  </group>
);

export const Basket: React.FC<{p?: [number, number, number]; s?: number; fill?: string}> = ({p = [0, 0, 0], s = 1, fill}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.18, 0]} castShadow material={soft('#C09A5A')}><cylinderGeometry args={[0.36, 0.28, 0.36, 20, 1, true]} /></mesh>
    <mesh position={[0, 0.01, 0]} material={soft('#A9844A')}><cylinderGeometry args={[0.28, 0.28, 0.02, 20]} /></mesh>
    <mesh position={[0, 0.36, 0]} rotation-x={Math.PI / 2} material={soft('#8F6E3C')}><torusGeometry args={[0.36, 0.04, 8, 24]} /></mesh>
    {fill ? [[-0.12, 0.05], [0.1, -0.06], [0.02, 0.12]].map(([a, b], i) => (
      <mesh key={i} position={[a, 0.36, b]} castShadow material={soft(fill)}><sphereGeometry args={[0.13, 14, 10]} /></mesh>
    )) : null}
  </group>
);

export const Cart: React.FC<{f: number; x: number; z: number; ry?: number; roll?: number}> = ({x, z, ry = 0, roll = 0}) => (
  <group position={[x, 0, z]} rotation-y={ry}>
    <RoundedBox args={[1.6, 0.5, 1.0]} radius={0.05} position={[0, 0.75, 0]} castShadow material={soft('#9A7552')} />
    {[[-0.3, 0.2], [0.25, -0.2], [0.0, 0.05], [-0.45, -0.25], [0.45, 0.25]].map(([a, b], i) => (
      <mesh key={i} position={[a, 1.08, b]} castShadow material={soft(['#7FA04A', '#8CB052', '#6E9442'][i % 3])}><sphereGeometry args={[0.2, 14, 10]} /></mesh>
    ))}
    {[-1, 1].map((k) => (
      <group key={k} position={[0.2, 0.42, k * 0.58]} rotation-z={roll}>
        <mesh rotation-x={Math.PI / 2} castShadow material={soft('#5A4030')}><torusGeometry args={[0.36, 0.06, 8, 20]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} rotation-z={(i * Math.PI) / 3} material={soft('#5A4030')}><boxGeometry args={[0.7, 0.05, 0.05]} /></mesh>)}
      </group>
    ))}
    {[-1, 1].map((k) => <mesh key={`h${k}`} position={[-1.15, 0.85, k * 0.35]} rotation-z={0.25} material={soft('#7A5A40')}><boxGeometry args={[0.9, 0.06, 0.06]} /></mesh>)}
  </group>
);

export const Dog: React.FC<{f: number; x: number; z: number; ry?: number; walk?: boolean}> = ({f, x, z, ry = 0, walk = true}) => {
  const ph = f * 0.7;
  const col = soft('#B88A5A');
  return (
    <group position={[x, walk ? Math.abs(Math.sin(ph)) * 0.04 : 0, z]} rotation-y={ry}>
      <mesh position={[0, 0.5, 0]} rotation-z={Math.PI / 2} castShadow material={col}><capsuleGeometry args={[0.18, 0.5, 6, 12]} /></mesh>
      <mesh position={[0.48, 0.7, 0]} castShadow material={col}><sphereGeometry args={[0.2, 16, 12]} /></mesh>
      <mesh position={[0.66, 0.66, 0]} material={col}><sphereGeometry args={[0.1, 12, 10]} /></mesh>
      <mesh position={[0.75, 0.68, 0]} material={soft('#1A1A1A', 0.4)}><sphereGeometry args={[0.035, 8, 6]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[0.42, 0.85, k * 0.11]} rotation-x={k * 0.4} material={soft('#8A6440')}><coneGeometry args={[0.07, 0.16, 8]} /></mesh>)}
      {[[0.25, 0.1], [0.25, -0.1], [-0.25, 0.1], [-0.25, -0.1]].map(([a, b], i) => (
        <mesh key={i} position={[a, 0.2, b]} rotation-z={walk ? Math.sin(ph + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.5 : 0} castShadow material={col}><capsuleGeometry args={[0.05, 0.28, 4, 8]} /></mesh>
      ))}
      <mesh position={[-0.45, 0.65, 0]} rotation-z={0.8 + Math.sin(f * 0.9) * 0.25} material={col}><capsuleGeometry args={[0.04, 0.3, 4, 8]} /></mesh>
    </group>
  );
};
