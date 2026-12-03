// Toy-town kit (2 Dec 2026): a soft low-poly town and cartoon characters for business-story Shorts.
// Everything is a pure function of the frame. Units: metres, y up, characters stand on the pavement at y=0, z≈0,
// camera looks toward -z. Lighting = CC0 'park' HDRI (@pmndrs/assets) + warm key with tight 2048 shadows + rim + fill;
// post = N8AO contact shading, light bloom, neutral tone mapping (in the composition).
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useLoader, useThree} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import {EXRLoader} from 'three/addons/loaders/EXRLoader.js';
import park from '@pmndrs/assets/hdri/park.exr';

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const ease = (t: number) => { const u = clamp01(t); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// pop: 0 → overshoot 1.08 → 1 over `d` frames (squash and stretch)
export const pop = (f: number, at: number, d = 6) => {
  if (f < at) return 0;
  const t = (f - at) / d;
  if (t < 0.55) return 0.95 * ease(t / 0.55) + 0.13 * Math.sin(Math.PI * clamp01(t / 0.55));
  if (t < 1) return 1.08 - 0.08 * ease((t - 0.55) / 0.45);
  return 1;
};

const soft = (color: string, rough = 0.8) => new THREE.MeshStandardMaterial({color, roughness: Math.max(rough, 0.72), metalness: 0, envMapIntensity: 0.75});

// ---------- lighting + sky
export const Sky: React.FC = () => {
  const {scene, gl} = useThree();
  const exr = useLoader(EXRLoader, park);
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    exr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pm.fromEquirectangular(exr).texture;
    scene.environmentIntensity = 0.5;
    // warm hazy sky gradient: cream at the horizon → pale blue at the top
    const c = document.createElement('canvas'); c.width = 4; c.height = 256;
    const g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#CFE3EE'); gr.addColorStop(0.55, '#E3E6E0'); gr.addColorStop(1, '#F3E6D0');
    g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    scene.background = t;
    scene.fog = new THREE.Fog('#EFE4D2', 60, 160);
    return () => pm.dispose();
  }, [scene, gl, exr]);
  return null;
};

export const Lights: React.FC<{cx?: number}> = ({cx = 0}) => {
  const key = useMemo(() => {
    const l = new THREE.DirectionalLight('#FFE7C4', 2.1);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const s = l.shadow.camera; s.left = -14; s.right = 14; s.top = 12; s.bottom = -6; s.near = 1; s.far = 70;
    l.shadow.bias = -0.0004; l.shadow.normalBias = 0.03; l.shadow.radius = 6;
    return l;
  }, []);
  // key from the upper left, following the stage centre so the tight shadow box always covers it
  key.position.set(cx - 14, 22, 16); key.target.position.set(cx, 0, -2); key.target.updateMatrixWorld();
  return (
    <>
      <primitive object={key} />
      <primitive object={key.target} />
      <directionalLight position={[cx + 6, 10, -18]} intensity={0.9} color="#FFF4E0" />{/* rim from behind */}
      <directionalLight position={[cx, 4, 20]} intensity={0.45} color="#FFFFFF" />{/* camera fill: faces always read */}
      <hemisphereLight args={['#E8F0F6', '#B6C98A', 0.25]} />
    </>
  );
};

// ---------- ground: pavement strip, road, back pavement, lawn (exact colour, unlit)
export const Ground: React.FC<{lawnZ: number; cx: number}> = ({lawnZ, cx}) => {
  const dashes = useMemo(() => [...Array(30).keys()].map((i) => i * 4 - 60), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[cx, -0.01, -1]} receiveShadow material={soft('#E6DCCB', 0.85)}><planeGeometry args={[200, 14]} /></mesh>
      {/* kerb */}
      <mesh position={[cx, 0.06, -2.6]} receiveShadow castShadow material={soft('#D2C6B2')}><boxGeometry args={[200, 0.14, 0.35]} /></mesh>
      {/* road */}
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0, -5.2]} receiveShadow material={soft('#6E7480', 0.9)}><planeGeometry args={[200, 4.8]} /></mesh>
      {dashes.map((x) => <mesh key={x} rotation-x={-Math.PI / 2} position={[x + Math.round(cx / 4) * 4, 0.01, -5.2]} material={soft('#F4F1E8')}><planeGeometry args={[1.8, 0.16]} /></mesh>)}
      {/* back pavement + parking strip */}
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0.02, -8.6]} receiveShadow material={soft('#DDD3C2', 0.85)}><planeGeometry args={[200, 2]} /></mesh>
      {/* gardens behind */}
      <mesh rotation-x={-Math.PI / 2} position={[cx, -0.02, -40]} receiveShadow material={soft('#9DBE64', 0.95)}><planeGeometry args={[300, 60]} /></mesh>
      {/* foreground lawn, exact #A8C969, starts at lawnZ */}
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0.03, lawnZ + 30]}>
        <planeGeometry args={[300, 60]} />
        <meshBasicMaterial color="#B1D07C" toneMapped={false} />{/* lifts to #A8C969 after the neutral tone-map pass */}
      </mesh>
    </group>
  );
};

// ---------- town
const House: React.FC<{x: number; z: number; w: number; h: number; wall: string; roof: string; seed: number}> = ({x, z, w, h, wall, roof, seed}) => {
  const d = 3.2;
  const winRows = h > 4.2 ? 2 : 1;
  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[w, h, d]} radius={0.12} smoothness={3} position={[0, h / 2, 0]} castShadow receiveShadow material={soft(wall)} />
      {/* gable roof: a triangular prism along x */}
      <mesh position={[-(w + 0.3) / 2, h + 0.85, 0]} rotation={[0, Math.PI / 2, 0]} castShadow material={soft(roof, 0.6)}>
        <extrudeGeometry args={[new THREE.Shape([new THREE.Vector2(-d / 2 - 0.25, -0.85), new THREE.Vector2(d / 2 + 0.25, -0.85), new THREE.Vector2(0, 0.95)]), {depth: w + 0.3, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2}]} />
      </mesh>
      {[...Array(winRows).keys()].map((r) => [-1, 1].map((s) => (
        <group key={`${r}${s}`} position={[s * w * 0.27, 1.5 + r * 1.9 + (winRows === 1 ? 0.6 : 0), d / 2 + 0.02]}>
          <mesh material={soft('#FFFFFF')}><boxGeometry args={[0.95, 1.05, 0.08]} /></mesh>
          <mesh position={[0, 0, 0.03]} material={soft('#6E93B5', 0.3)}><boxGeometry args={[0.75, 0.85, 0.06]} /></mesh>
        </group>
      )))}
      <group position={[(rnd(seed, 3) > 0.5 ? 1 : -1) * 0.0, 0.75, d / 2 + 0.02]}>
        <mesh material={soft('#FFFFFF')}><boxGeometry args={[0.95, 1.55, 0.08]} /></mesh>
        <mesh position={[0, -0.04, 0.03]} material={soft(['#2F5D8C', '#B8433A', '#3E7D53', '#E0B13C'][seed % 4])}><boxGeometry args={[0.75, 1.4, 0.06]} /></mesh>
      </group>
    </group>
  );
};
// prism geometry from the shape above extrudes along +z; rotate the whole roof so it runs along x
const Roofed: React.FC<React.ComponentProps<typeof House>> = (p) => <House {...p} />;

const Tree: React.FC<{x: number; z: number; s?: number; seed: number}> = ({x, z, s = 1, seed}) => (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 0.9, 0]} castShadow material={soft('#8A6243')}><cylinderGeometry args={[0.16, 0.22, 1.8, 8]} /></mesh>
    <mesh position={[0, 2.5, 0]} castShadow material={soft(['#6FA64A', '#5E9A45', '#7DB356'][seed % 3])}><icosahedronGeometry args={[1.25, 1]} /></mesh>
    <mesh position={[0.5, 2.1, 0.3]} castShadow material={soft('#76AD4E')}><icosahedronGeometry args={[0.8, 1]} /></mesh>
  </group>
);

const WaterTower: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} position={[a * 1.1, 3, b * 1.1]} castShadow material={soft('#B9B2A6')}><cylinderGeometry args={[0.12, 0.12, 6, 6]} /></mesh>)}
    <mesh position={[0, 7.4, 0]} castShadow material={soft('#8FB6C9')}><cylinderGeometry args={[2, 2, 2.8, 20]} /></mesh>
    <mesh position={[0, 9.3, 0]} castShadow material={soft('#C9573E', 0.6)}><coneGeometry args={[2.3, 1.2, 20]} /></mesh>
  </group>
);

const Church: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <RoundedBox args={[2.6, 9, 2.6]} radius={0.1} position={[0, 4.5, 0]} castShadow material={soft('#EDE4D3')} />
    <mesh position={[0, 11.3, 0]} castShadow material={soft('#7C8C99', 0.6)}><coneGeometry args={[1.8, 4.6, 4]} /></mesh>
  </group>
);

// cloud: cluster of spheres, cream, with an ink outline (inverted hull)
const Cloud: React.FC<{x: number; y: number; z: number; s: number}> = ({x, y, z, s}) => {
  const puffs: [number, number, number, number][] = [[0, 0, 0, 1.3], [1.4, -0.2, 0, 1], [-1.4, -0.25, 0, 0.95], [0.6, 0.6, 0, 0.9], [-0.6, 0.45, 0, 0.85]];
  const ink = useMemo(() => new THREE.MeshBasicMaterial({color: '#3A3346', side: THREE.BackSide, fog: false}), []);
  const cream = useMemo(() => new THREE.MeshBasicMaterial({color: '#F8E2CC', fog: false, toneMapped: false}), []);
  return (
    <group position={[x, y, z]} scale={s}>
      {puffs.map(([a, b, c, r], i) => <mesh key={`o${i}`} position={[a, b, c]} material={ink}><sphereGeometry args={[r * 1.07, 20, 14]} /></mesh>)}
      {puffs.map(([a, b, c, r], i) => <mesh key={`c${i}`} position={[a, b, c + 0.02]} material={cream}><sphereGeometry args={[r, 20, 14]} /></mesh>)}
    </group>
  );
};

// waving flag: plane displaced on the CPU from the frame (deterministic)
const flagTex = (kind: 'saltire' | 'usa' | 'tri' | 'dot', a = '#0065BD', b = '#FFFFFF', c = '#D52B1E') => {
  const cv = document.createElement('canvas'); cv.width = 240; cv.height = 160; const g = cv.getContext('2d')!;
  if (kind === 'saltire') { g.fillStyle = '#005EB8'; g.fillRect(0, 0, 240, 160); g.strokeStyle = '#FFFFFF'; g.lineWidth = 28; g.beginPath(); g.moveTo(0, 0); g.lineTo(240, 160); g.moveTo(240, 0); g.lineTo(0, 160); g.stroke(); }
  else if (kind === 'usa') { for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#C8323C'; g.fillRect(0, i * 23, 240, 23); } g.fillStyle = '#2B3F7A'; g.fillRect(0, 0, 100, 80); }
  else if (kind === 'tri') { [a, b, c].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 80, 0, 80, 160); }); }
  else { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 240, 160); g.fillStyle = a; g.beginPath(); g.arc(120, 80, 44, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const Flag: React.FC<{x: number; y?: number; z: number; f: number; kind: Parameters<typeof flagTex>[0]; cols?: string[]; w?: number; pole?: number; seed?: number; scale?: number}> = ({x, y = 0, z, f, kind, cols = [], w = 1.6, pole = 3.2, seed = 0, scale = 1}) => {
  const tex = useMemo(() => flagTex(kind, cols[0], cols[1], cols[2]), [kind, cols.join()]);
  const geo = useMemo(() => new THREE.PlaneGeometry(w, w * 0.66, 14, 6), [w]);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  useLayoutEffect(() => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const bx = base[i * 3] + w / 2; // 0 at the pole
      p.setZ(i, Math.sin(bx * 3.2 - f * 0.28 + seed) * 0.12 * bx);
      p.setY(i, base[i * 3 + 1] - 0.03 * bx * bx);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  });
  return (
    <group position={[x, y, z]} scale={scale}>
      <mesh position={[0, pole / 2, 0]} castShadow material={soft('#E9E4DA')}><cylinderGeometry args={[0.05, 0.06, pole, 8]} /></mesh>
      <mesh position={[0, pole + 0.08, 0]} material={soft('#E0B13C', 0.4)}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
      <mesh geometry={geo} position={[w / 2 + 0.05, pole - w * 0.33, 0]} castShadow>
        <meshStandardMaterial map={tex} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// tiny bean person
export const Bean: React.FC<{x: number; z: number; col: string; skin?: string; f: number; walk?: number; s?: number; face?: boolean; seed?: number}> = ({x, z, col, skin = '#F1C7A3', f, walk = 0, s = 1, face = false, seed = 0}) => {
  const bob = walk ? Math.abs(Math.sin(f * 0.35 + seed)) * 0.06 : Math.sin(f / 7 + seed) * 0.015;
  return (
    <group position={[x + walk * f, bob, z]} scale={s}>
      <mesh position={[0, 0.55, 0]} castShadow material={soft(col)}><capsuleGeometry args={[0.28, 0.55, 6, 12]} /></mesh>
      <mesh position={[0, 1.38, 0]} castShadow material={soft(skin)}><sphereGeometry args={[0.3, 18, 14]} /></mesh>
      {face ? <>
        <mesh position={[-0.1, 1.42, 0.27]} material={soft('#1F2340', 0.4)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
        <mesh position={[0.1, 1.42, 0.27]} material={soft('#1F2340', 0.4)}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
      </> : null}
    </group>
  );
};

export const Town: React.FC<{f: number}> = ({f}) => {
  const walls = ['#F2D9B8', '#EAC7B5', '#F4E6C9', '#D9E2C8', '#E8D2C0', '#F6EBDD'];
  const row1 = useMemo(() => [...Array(16).keys()].map((i) => ({x: -34 + i * 4.6 + rnd(i, 1) * 0.4, w: 3.8 + rnd(i, 2) * 0.5, h: 3.4 + Math.floor(rnd(i, 3) * 2) * 1.6, seed: i})), []);
  const row2 = useMemo(() => [...Array(14).keys()].map((i) => ({x: -32 + i * 5.2 + rnd(i, 4), w: 4 + rnd(i, 5) * 0.6, h: 4.2 + rnd(i, 6) * 1.6, seed: i + 30})), []);
  return (
    <group>
      {row1.map((r) => <Roofed key={r.seed} x={r.x} z={-17} w={r.w} h={r.h * 0.85} wall={walls[r.seed % walls.length]} roof={r.seed % 3 ? '#E07A45' : '#D4663A'} seed={r.seed} />)}
      {row2.map((r) => <Roofed key={r.seed} x={r.x} z={-25} w={r.w} h={r.h * 0.9 + 0.6} wall={walls[(r.seed + 2) % walls.length]} roof={r.seed % 2 ? '#E8864E' : '#CF6A3E'} seed={r.seed} />)}
      <Church x={-9} z={-30} />
      <WaterTower x={13} z={-33} />
      {[-30, -21, -15, -4, 7, 13, 22, 31].map((x, i) => <Tree key={x} x={x} z={-11.2} s={0.85 + rnd(i, 9) * 0.25} seed={i} />)}
      {[-26, -8, 4, 18, 27].map((x, i) => <Tree key={`b${x}`} x={x} z={-28} s={1.2} seed={i + 4} />)}
      {/* hedges along the back pavement */}
      {[-24, -12, 1, 10, 24].map((x) => <RoundedBox key={x} args={[3.2, 0.9, 0.9]} radius={0.35} smoothness={3} position={[x, 0.45, -11.4]} castShadow material={soft('#5E9A45')} />)}
      {/* parked cars along the road edge */}
      {[-19, -6, 9, 21].map((x, i) => (
        <group key={x} position={[x, 0, -7.4]}>
          <RoundedBox args={[2.4, 0.7, 1.2]} radius={0.25} position={[0, 0.55, 0]} castShadow material={soft(['#4F86C6', '#E5C350', '#D9584A', '#F2F0EA'][i])} />
          <RoundedBox args={[1.4, 0.55, 1.05]} radius={0.2} position={[-0.1, 1.05, 0]} castShadow material={soft('#BFD8E6', 0.3)} />
          {[-0.75, 0.75].map((wx) => <mesh key={wx} position={[wx, 0.22, 0.55]} rotation-x={Math.PI / 2} material={soft('#2C2C33')}><cylinderGeometry args={[0.24, 0.24, 0.2, 14]} /></mesh>)}
        </group>
      ))}
      {/* walkers on the back pavement */}
      {[0, 1, 2, 3, 4, 5].map((i) => <Bean key={i} x={-30 + i * 11} z={-8.8} col={['#5A7BD8', '#E36B6B', '#F2B84B', '#7BC47F', '#9C6ADE', '#4BB3B3'][i]} f={f} walk={(i % 2 ? -1 : 1) * 0.035} s={0.9} seed={i} />)}
      {/* hills */}
      {[[-55, -70, 26], [-10, -80, 30], [40, -72, 28], [80, -85, 34]].map(([x, z, r], i) => <mesh key={i} position={[x, -r * 0.62, z]} receiveShadow material={soft(['#8DB55C', '#9CC06A', '#86B057', '#93BA62'][i], 0.95)}><sphereGeometry args={[r, 32, 18]} /></mesh>)}
      {/* clouds */}
      <Cloud x={-7 + f * 0.01} y={11.5} z={-48} s={1.6} />
      <Cloud x={9 + f * 0.008} y={13.5} z={-58} s={2.0} />
      <Cloud x={22 + f * 0.01} y={10.5} z={-44} s={1.4} />
      <Cloud x={-22 + f * 0.009} y={14} z={-62} s={2.2} />
      {/* flags of the countries in the story */}
      <Flag x={-12} z={-12.2} f={f} kind="usa" pole={4.2} seed={1} />
          </group>
  );
};

// ---------- characters
export type Emo = 'neutral' | 'happy' | 'smug' | 'worried' | 'sad' | 'shocked' | 'angry' | 'sleeping';

// face drawn on a canvas, mapped to a partial cylinder hugging the body front
const drawFace = (g: CanvasRenderingContext2D, emo: Emo, blink: number, look: number) => {
  g.clearRect(0, 0, 512, 512);
  const navy = '#1F2340';
  const eyeY = 210, ex = 92, rx = 50, ry = emo === 'shocked' ? 74 : emo === 'smug' ? 46 : 64;
  const closed = blink > 0.5 || emo === 'sleeping';
  for (const s of [-1, 1]) {
    const cx = 256 + s * ex;
    if (closed) {
      g.strokeStyle = navy; g.lineWidth = 12; g.lineCap = 'round';
      g.beginPath(); g.arc(cx, eyeY + 6, 34, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    } else {
      g.fillStyle = '#FFFFFF'; g.strokeStyle = navy; g.lineWidth = 8;
      g.beginPath(); g.ellipse(cx, eyeY, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      const pr = emo === 'shocked' ? 18 : 26;
      const px = cx + look * 18, py = eyeY + (emo === 'sad' || emo === 'worried' ? 12 : 6);
      g.fillStyle = navy; g.beginPath(); g.ellipse(px, py, pr, pr * 1.2, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(px - pr * 0.35, py - pr * 0.45, pr * 0.38, 0, Math.PI * 2); g.fill();
      if (emo === 'smug') { // heavy upper lid
        g.fillStyle = 'rgba(0,0,0,0)';
        g.strokeStyle = navy; g.lineWidth = 12; g.beginPath(); g.moveTo(cx - rx, eyeY - 8); g.lineTo(cx + rx, eyeY - 8); g.stroke();
      }
    }
    // brows: angle per emotion (positive = inner end up)
    const tilt = {neutral: 0.05, happy: 0.18, smug: -0.12, worried: 0.45, sad: 0.5, shocked: 0.05, angry: -0.55, sleeping: 0}[emo];
    const by = eyeY - ry - 30 - (emo === 'shocked' ? 18 : 0);
    g.strokeStyle = navy; g.lineWidth = 14; g.lineCap = 'round';
    g.save(); g.translate(cx, by); g.rotate(s * tilt);
    g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.stroke(); g.restore();
  }
  // mouth
  const my = 352; g.strokeStyle = navy; g.lineWidth = 12; g.lineCap = 'round'; g.fillStyle = '#7A2733';
  g.beginPath();
  switch (emo) {
    case 'happy': g.moveTo(206, my - 8); g.quadraticCurveTo(256, my + 52, 306, my - 8); g.closePath(); g.fill(); g.stroke(); break;
    case 'smug': g.moveTo(216, my + 10); g.quadraticCurveTo(270, my + 30, 312, my - 16); g.stroke(); break;
    case 'worried': g.moveTo(216, my + 14); g.bezierCurveTo(236, my - 4, 256, my + 22, 276, my + 4); g.bezierCurveTo(286, my - 4, 296, my + 12, 300, my + 8); g.stroke(); break;
    case 'sad': g.moveTo(216, my + 22); g.quadraticCurveTo(256, my - 18, 296, my + 22); g.stroke(); break;
    case 'shocked': g.ellipse(256, my + 10, 26, 36, 0, 0, Math.PI * 2); g.fill(); g.stroke(); break;
    case 'angry': g.moveTo(216, my + 16); g.lineTo(296, my + 16); g.stroke(); break;
    case 'sleeping': g.ellipse(256, my + 6, 12, 10, 0, 0, Math.PI * 2); g.stroke(); break;
    default: g.moveTo(222, my); g.quadraticCurveTo(256, my + 22, 290, my); g.stroke();
  }
};

const signTex = (text: string, bg: string) => {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 320; const g = cv.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 320);
  g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 190; g.font = `800 ${size}px 'Lilita One', 'IBM Plex Sans', sans-serif`;
  while (g.measureText(text).width > 900 && size > 80) { size -= 8; g.font = `800 ${size}px 'Lilita One', 'IBM Plex Sans', sans-serif`; }
  g.fillText(text, 512, 172);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

export type CharState = {emo: Emo; look: number; arms: 'down' | 'wide' | 'up' | 'hips' | 'behind'; sweat?: boolean; tear?: boolean; scale?: number; bounce?: number};

const Arm: React.FC<{side: 1 | -1; y: number; r: number; pose: CharState['arms']; f: number; seed: number}> = ({side, y, r, pose, f, seed}) => {
  // angle from hanging straight down (0) outward/up
  const a = {down: 0.35, wide: 1.6, up: 2.5, hips: 0.9, behind: 0.5}[pose] + Math.sin(f / 9 + seed + side) * 0.05;
  const back = pose === 'behind' && side === 1 ? -1.1 : 0;
  return (
    <group position={[side * r * 0.98, y, 0]} rotation={[back, 0, side * a]}>
      <mesh position={[0, -0.32, 0]} castShadow material={soft('#F4F1EA')}><capsuleGeometry args={[0.11, 0.45, 4, 10]} /></mesh>
      <group position={[0, -0.72, 0]}>
        <mesh castShadow material={soft('#F2A03A', 0.55)}><sphereGeometry args={[0.24, 18, 14]} /></mesh>
        <mesh position={[side * -0.17, 0.08, 0.1]} castShadow material={soft('#F2A03A', 0.55)}><sphereGeometry args={[0.1, 12, 10]} /></mesh>
      </group>
    </group>
  );
};

export const Character: React.FC<{
  name: string; kind: 'cup' | 'can'; body: string; trim: string; sign: string;
  x: number; z?: number; f: number; st: CharState; appear?: number; seed?: number;
  prop?: React.ReactNode;
}> = ({name, kind, body, trim, sign, x, z = 0, f, st, appear = -99, seed = 0, prop}) => {
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; return c; }, []);
  const faceTex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  const sTex = useMemo(() => signTex(name, sign), [name, sign]);
  const period = 66 + Math.floor(rnd(seed, 7) * 50);
  const blink = ((f + seed * 37) % period) < 4 ? 1 : 0;
  useLayoutEffect(() => { drawFace(canvas.getContext('2d')!, st.emo, blink, st.look); faceTex.needsUpdate = true; });
  const H = 3.3, rTop = kind === 'cup' ? 1.42 : 1.3, rBot = kind === 'cup' ? 1.12 : 1.3;
  const rAt = (y: number) => rBot + (rTop - rBot) * y / H;
  const breathe = 1 + 0.02 * Math.sin((f + seed * 11) / 45 * Math.PI * 2 / 1);
  const k = appear > -99 ? pop(f, appear, 7) : 1;
  const s = (st.scale ?? 1) * k;
  if (s <= 0.001) return null;
  return (
    <group position={[x, (st.bounce ?? 0), z]} scale={[s * (2 - breathe), s * breathe, s * (2 - breathe)]}>
      {/* body */}
      <mesh position={[0, H / 2, 0]} castShadow receiveShadow material={soft(body, 0.6)}><cylinderGeometry args={[rTop, rBot, H, 48, 1]} /></mesh>
      {kind === 'cup' ? <>
        <mesh position={[0, H + 0.12, 0]} castShadow material={soft('#F7F3EC', 0.55)}><cylinderGeometry args={[rTop + 0.08, rTop + 0.06, 0.26, 48]} /></mesh>
        <mesh position={[0, H * 0.2, 0]} material={soft(trim, 0.6)}><cylinderGeometry args={[rAt(H * 0.2 + 0.2) + 0.012, rAt(H * 0.2 - 0.2) + 0.012, 0.4, 48, 1, true]} /></mesh>
      </> : <>
        <mesh position={[0, H + 0.05, 0]} castShadow material={soft('#C9CDD2', 0.35)}><torusGeometry args={[rTop - 0.08, 0.1, 10, 48]} /></mesh>
        <mesh position={[0, H + 0.02, 0]} rotation-x={-Math.PI / 2} material={soft('#B9BEC4', 0.35)}><circleGeometry args={[rTop - 0.08, 48]} /></mesh>
        <mesh position={[0, 0.1, 0]} material={soft('#C9CDD2', 0.35)}><cylinderGeometry args={[rBot - 0.04, rBot - 0.12, 0.2, 48]} /></mesh>
        <mesh position={[0, H * 0.2, 0]} material={soft(trim, 0.6)}><cylinderGeometry args={[rTop + 0.01, rTop + 0.01, 0.42, 48, 1, true]} /></mesh>
      </>}
      {/* face on the front */}
      <mesh position={[0, H * 0.55, 0]}>
        <cylinderGeometry args={[rAt(H * 0.55 + 1) + 0.03, rAt(H * 0.55 - 1) + 0.03, 2.0, 48, 1, true, -Math.PI * 0.28, Math.PI * 0.56]} />
        <meshStandardMaterial map={faceTex} transparent roughness={0.6} side={THREE.FrontSide} depthWrite={false} />
      </mesh>
      {/* sign box on top */}
      <group position={[0, H + (kind === 'cup' ? 0.3 : 0.15) + 0.55, 0]}>
        <RoundedBox args={[2.9, 1.0, 0.7]} radius={0.12} smoothness={3} castShadow material={soft(sign, 0.55)} />
        <mesh position={[0, 0, 0.352]}><planeGeometry args={[2.7, 0.84]} /><meshStandardMaterial map={sTex} roughness={0.6} /></mesh>
        <mesh position={[0, -0.6, 0]} material={soft('#E9E4DA')}><cylinderGeometry args={[0.07, 0.07, 0.3, 8]} /></mesh>
      </group>
      <Arm side={-1} y={H * 0.5} r={(rTop + rBot) / 2} pose={st.arms} f={f} seed={seed} />
      <Arm side={1} y={H * 0.5} r={(rTop + rBot) / 2} pose={st.arms} f={f} seed={seed} />
      {/* sweat drop + tear */}
      {st.sweat ? <group position={[rTop * 0.85, H * 0.85 - ((f % 30) / 30) * 0.4, 0.6]}>
        <mesh material={soft('#7CC8F2', 0.2)}><sphereGeometry args={[0.17, 14, 12]} /></mesh>
        <mesh position={[0, 0.2, 0]} material={soft('#7CC8F2', 0.2)}><coneGeometry args={[0.15, 0.3, 14]} /></mesh>
      </group> : null}
      {st.tear ? <mesh position={[-0.5, H * 0.5 - ((f % 24) / 24) * 0.5, (rTop + rBot) / 2 + 0.08]} material={soft('#7CC8F2', 0.2)}><sphereGeometry args={[0.1, 12, 10]} /></mesh> : null}
      {prop}
    </group>
  );
};

// glowing secret box (for the recipe gag)
export const GlowBox: React.FC<{f: number}> = ({f}) => (
  <group rotation={[0.2, 0.5 + Math.sin(f / 10) * 0.05, 0]}>
    <RoundedBox args={[0.8, 0.6, 0.6]} radius={0.08} castShadow>
      <meshStandardMaterial color="#FFD12E" emissive="#FFB020" emissiveIntensity={1.6 + 0.4 * Math.sin(f / 4)} roughness={0.4} />
    </RoundedBox>
  </group>
);
