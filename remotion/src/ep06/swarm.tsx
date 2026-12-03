// Ep06: the swarm scene from the look test (cold open, flashes, and the loop at the end).
// A river of robots flows from the far sun side past the camera; ringed giant lower left.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CUT} from '../brand';
import {CameraRig, INK, Lights, orient, Pose, rnd, Robots, Stars, SunGlow, toonRamp, V} from './kit3d';

export const SWARM_N = 700;
// camera: slow push forward with a little drift (never still). `f` may run past 90: the push continues gently.
export const swarmCam = (f: number) => ({
  pos: V(0.6 * Math.sin(f / 40), 0.4 + 0.3 * Math.sin(f / 55), 14 - 2.2 * (f / 90)),
  at: V(-2.5, 1.2, -20),
});

const A = V(-34, 16, -110); // source (far, top-left)
const B = V(16, -9, 16); // sink (behind camera, bottom-right)
const DIR = B.clone().sub(A).normalize();
const SIDE = new THREE.Vector3().crossVectors(DIR, V(0, 1, 0)).normalize();
const UP = new THREE.Vector3().crossVectors(SIDE, DIR).normalize();
const CROSS_FRAMES = 210;

// eye(i) lets the payoff shot switch robots off one by one
export const swarmPose = (f: number, camF: number, eye?: (i: number) => number) => (i: number): Pose => {
  const u = (((rnd(i, 1) + f / CROSS_FRAMES) % 1) + 1) % 1; // f may be negative (the loop at the end)
  const p = A.clone().lerp(B, u);
  const spread = 2.5 + 11 * u;
  const ang = rnd(i, 2) * Math.PI * 2 + u * 2.2;
  const rad = Math.sqrt(rnd(i, 3)) * spread;
  p.add(SIDE.clone().multiplyScalar(Math.cos(ang) * rad)).add(UP.clone().multiplyScalar(Math.sin(ang) * rad * 0.7));
  const toCam = swarmCam(camF).pos.clone().sub(p);
  const up = toCam.sub(DIR.clone().multiplyScalar(toCam.dot(DIR)));
  const q = orient(DIR, up, 0.35 * Math.sin(f / 18 + i) + 0.6 * (rnd(i, 4) - 0.5));
  return {p, q, s: 0.75 + 0.5 * rnd(i, 5), eye: eye ? eye(i) : 1};
};

const RingedGiant: React.FC<{f: number}> = ({f}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 16; c.height = 256;
    const g = c.getContext('2d')!;
    const bands = ['#E3C9A0', '#C99A6A', '#EED8B4', '#B98455', '#E8CFA6', '#D6AE7E', '#F1E0C2', '#C08B5C', '#E9D2AC', '#CFA273'];
    const hs = [14, 6, 20, 5, 11, 8, 24, 4, 16, 9, 12, 7, 22, 6, 18, 10, 14, 6, 12, 5, 27];
    let y = 0, k = 0;
    while (y < 256) { const h = hs[k % hs.length]; g.fillStyle = bands[k % bands.length]; g.fillRect(0, y, 16, h); y += h; k++; }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    return t;
  }, []);
  const ringGeo = useMemo(() => {
    const g = new THREE.RingGeometry(12.5, 18.5, 128, 1);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let k = 0; k < pos.count; k++) uv.setXY(k, (Math.hypot(pos.getX(k), pos.getY(k)) - 12.5) / 6, 0.5);
    return g;
  }, []);
  const ringTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 4;
    const g = c.getContext('2d')!;
    for (let x = 0; x < 256; x++) {
      const a = x < 8 || (x > 150 && x < 162) ? 0.05 : 0.55 + 0.35 * Math.sin(x * 0.45) * Math.sin(x * 0.11);
      g.fillStyle = `rgba(216,199,160,${a.toFixed(2)})`;
      g.fillRect(x, 0, 1, 4);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group position={[-15, -16, -58]} rotation={[0.4, 0, 0.3]} scale={0.85}>
      <mesh rotation={[0, f * 0.002, 0]}>
        <sphereGeometry args={[10, 48, 32]} />
        <meshToonMaterial map={tex} gradientMap={toonRamp()} />
      </mesh>
      <mesh scale={1.025}>
        <sphereGeometry args={[10, 48, 32]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <primitive object={ringGeo} attach="geometry" />
        <meshBasicMaterial map={ringTex} side={THREE.DoubleSide} transparent />
      </mesh>
    </group>
  );
};

// f = swarm time; camF = camera time (defaults to f)
export const SwarmScene: React.FC<{f: number; camF?: number; eye?: (i: number) => number; n?: number}> = ({f, camF, eye, n = SWARM_N}) => {
  const cf = camF ?? f;
  const {pos, at} = swarmCam(cf);
  return (
    <>
      <CameraRig pos={pos} at={at} />
      <Lights />
      <Stars />
      <SunGlow pos={[-46, 24, -150]} size={70} />
      <RingedGiant f={f} />
      <Robots n={n} pose={swarmPose(f, cf, eye)} />
    </>
  );
};
export {CUT};
