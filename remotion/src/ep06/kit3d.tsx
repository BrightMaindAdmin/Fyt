// Ep06 3D kit: three.js inside Remotion, drawn to read as the Whyre 2D style. Toon shading in 3 tones, ink outlines
// (inverted hull: a slightly larger back-face copy in ink), flat house colours, amber only for robot eyes.
// Every 3D shot is built from these parts. Promoted from SwarmTest.tsx (1 Dec 2026).
import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {CUT} from '../brand';

export const INK = '#04191C';
export const PANEL = '#3A9AA6';
export const BG = `radial-gradient(ellipse at 30% 25%, #0B3A40 0%, ${CUT.page} 45%, #021012 100%)`;

// deterministic random in [0, 1)
export const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const smooth = (t: number) => {
  const u = clamp01(t);
  return u * u * (3 - 2 * u);
};

// ---------- camera
export const CameraRig: React.FC<{pos: THREE.Vector3; at: THREE.Vector3; fov?: number; roll?: number}> = ({pos, at, fov, roll = 0}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.copy(pos);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(at);
    if (fov && (camera as THREE.PerspectiveCamera).fov !== fov) (camera as THREE.PerspectiveCamera).fov = fov;
    camera.updateProjectionMatrix();
  });
  return null;
};

// ---------- toon ramp (shadow, mid, lit) and shared materials
let RAMP: THREE.DataTexture | null = null;
export const toonRamp = () => {
  if (RAMP) return RAMP;
  const data = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
  RAMP = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  RAMP.minFilter = THREE.NearestFilter;
  RAMP.magFilter = THREE.NearestFilter;
  RAMP.needsUpdate = true;
  return RAMP;
};
export const toon = (color: string, map?: THREE.Texture) => new THREE.MeshToonMaterial({color, gradientMap: toonRamp(), map: map ?? null});
export const inkMat = () => new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});

export const Lights: React.FC<{key_?: number; keyPos?: [number, number, number]; amb?: number}> = ({key_ = 2.2, keyPos = [-40, 25, -60], amb = 0.35}) => (
  <>
    <ambientLight intensity={amb} color="#9FC7C2" />
    <directionalLight position={keyPos} intensity={key_} color="#FFE2B0" />
    <directionalLight position={[20, 10, 30]} intensity={0.8 * Math.min(1, key_ / 2.2 + 0.3)} color="#BFE0DA" />
  </>
);

// ---------- orientation: robot faces -Z along `dir`, its panels (local +Y) turned toward `up`
export const orient = (dir: THREE.Vector3, up: THREE.Vector3, bank = 0) => {
  const z = dir.clone().normalize().negate();
  const y = up.clone().sub(z.clone().multiplyScalar(up.dot(z)));
  if (y.lengthSq() < 1e-6) y.set(0, 1, 0);
  y.normalize();
  const x = new THREE.Vector3().crossVectors(y, z).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  if (bank) q.premultiply(new THREE.Quaternion().setFromAxisAngle(dir.clone().normalize(), bank));
  return q;
};

// ---------- the robot (local coords; faces -Z; panels in the XZ plane)
const mergeGeos = (geos: THREE.BufferGeometry[]) => {
  const g = new THREE.BufferGeometry();
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  let off = 0;
  for (const gg of geos) {
    const ng = gg.index ? gg.toNonIndexed() : gg;
    pos.push(...(ng.attributes.position.array as Float32Array));
    nor.push(...(ng.attributes.normal.array as Float32Array));
    for (let k = 0; k < ng.attributes.position.count; k++) idx.push(off + k);
    off += ng.attributes.position.count;
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
};
export const ROBOT = (() => {
  const body = new RoundedBoxGeometry(0.66, 0.52, 0.86, 3, 0.14);
  const l = new THREE.BoxGeometry(0.95, 0.05, 0.56); l.translate(-0.88, 0, 0.05);
  const r = new THREE.BoxGeometry(0.95, 0.05, 0.56); r.translate(0.88, 0, 0.05);
  const wing = mergeGeos([l, r]);
  const eye = new THREE.SphereGeometry(0.11, 12, 8); eye.translate(0, 0.05, -0.4);
  const dish = new THREE.CylinderGeometry(0.26, 0.08, 0.12, 12); dish.rotateX(Math.PI / 2); dish.translate(0, 0, 0.46);
  return {body, wing, eye, dish, bodyHull: body.clone().scale(1.12, 1.14, 1.08), wingHull: wing.clone().scale(1.04, 2.4, 1.14)};
})();

export type Pose = {p: THREE.Vector3; q: THREE.Quaternion; s: number; eye?: number} | null;
const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);

// n robots, instanced; pose(i) = null hides robot i. eye (0..1) dims the amber eye toward ink.
export const Robots: React.FC<{n: number; pose: (i: number) => Pose; eyes?: boolean}> = ({n, pose, eyes = true}) => {
  const mats = useMemo(
    () => ({body: toon(CUT.bone), wing: toon(PANEL), dish: toon(CUT.sand), eye: new THREE.MeshBasicMaterial({color: '#FFFFFF'}), ink: inkMat()}),
    [],
  );
  const refs = {
    bodyInk: React.useRef<THREE.InstancedMesh>(null), body: React.useRef<THREE.InstancedMesh>(null),
    wingInk: React.useRef<THREE.InstancedMesh>(null), wing: React.useRef<THREE.InstancedMesh>(null),
    dish: React.useRef<THREE.InstancedMesh>(null), eye: React.useRef<THREE.InstancedMesh>(null),
  };
  const amber = useMemo(() => new THREE.Color(CUT.amber), []);
  const off = useMemo(() => new THREE.Color('#1D3438'), []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const P = pose(i);
      if (!P || P.s <= 0) {
        for (const r of Object.values(refs)) r.current?.setMatrixAt(i, HIDE);
        continue;
      }
      m.compose(P.p, P.q, new THREE.Vector3(P.s, P.s, P.s));
      for (const r of Object.values(refs)) r.current?.setMatrixAt(i, m);
      if (refs.eye.current) refs.eye.current.setColorAt(i, c.copy(off).lerp(amber, P.eye ?? 1));
    }
    for (const r of Object.values(refs)) if (r.current) r.current.instanceMatrix.needsUpdate = true;
    if (refs.eye.current?.instanceColor) refs.eye.current.instanceColor.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={refs.bodyInk} args={[ROBOT.bodyHull, mats.ink, n]} frustumCulled={false} />
      <instancedMesh ref={refs.body} args={[ROBOT.body, mats.body, n]} frustumCulled={false} />
      <instancedMesh ref={refs.wingInk} args={[ROBOT.wingHull, mats.ink, n]} frustumCulled={false} />
      <instancedMesh ref={refs.wing} args={[ROBOT.wing, mats.wing, n]} frustumCulled={false} />
      <instancedMesh ref={refs.dish} args={[ROBOT.dish, mats.dish, n]} frustumCulled={false} />
      {eyes ? <instancedMesh ref={refs.eye} args={[ROBOT.eye, mats.eye, n]} frustumCulled={false} /> : null}
    </group>
  );
};

// ---------- rocks (asteroids, debris shards): jittered dodecahedra, toon + ink hull
export const ROCK = (() => {
  const g = new THREE.DodecahedronGeometry(1, 0);
  const p = g.attributes.position;
  // jitter shared corners consistently (same corner -> same offset), so faces stay closed
  for (let k = 0; k < p.count; k++) {
    const key = Math.round(p.getX(k) * 97 + p.getY(k) * 89 * 3 + p.getZ(k) * 83 * 7);
    const s = 0.78 + 0.4 * rnd(key, 3);
    p.setXYZ(k, p.getX(k) * s, p.getY(k) * s * 0.85, p.getZ(k) * s);
  }
  g.computeVertexNormals();
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return {geo: flat, hull: flat.clone().scale(1.1, 1.1, 1.1)};
})();
export type RockPose = {p: THREE.Vector3; r: THREE.Euler; s: number} | null;
export const Rocks: React.FC<{n: number; pose: (i: number) => RockPose; color?: string; hull?: boolean}> = ({n, pose, color = CUT.sand, hull = true}) => {
  const mats = useMemo(() => ({rock: toon(color), ink: inkMat()}), [color]);
  const a = React.useRef<THREE.InstancedMesh>(null), b = React.useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      const P = pose(i);
      if (!P || P.s <= 0) m.copy(HIDE);
      else m.compose(P.p, q.setFromEuler(P.r), new THREE.Vector3(P.s, P.s, P.s));
      a.current?.setMatrixAt(i, m);
      b.current?.setMatrixAt(i, m);
    }
    for (const r of [a, b]) if (r.current) r.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      {hull ? <instancedMesh ref={b} args={[ROCK.hull, mats.ink, n]} frustumCulled={false} /> : null}
      <instancedMesh ref={a} args={[ROCK.geo, mats.rock, n]} frustumCulled={false} />
    </group>
  );
};

// ---------- planets: canvas-painted equirect textures, toon shaded, ink outline
// 3D value noise, sampled on the sphere so textures have no seam
const hash3 = (x: number, y: number, z: number) => rnd(x * 1.7 + y * 113.3 + z * 7.13, 9);
const vnoise = (x: number, y: number, z: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const s = (t: number) => t * t * (3 - 2 * t);
  const u = s(xf), v = s(yf), w = s(zf);
  let acc = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) {
    const wt = (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
    acc += wt * hash3(xi + dx, yi + dy, zi + dz);
  }
  return acc;
};
const fbm = (x: number, y: number, z: number) => vnoise(x, y, z) * 0.55 + vnoise(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.15;

export type PlanetKind = 'earth' | 'mercury' | 'moon' | 'giant';
const paint = (kind: PlanetKind, ice = 0) => {
  const Wt = 512, Ht = 256;
  const c = document.createElement('canvas');
  c.width = Wt; c.height = Ht;
  const g = c.getContext('2d')!;
  const img = g.createImageData(Wt, Ht);
  const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
  const pal = {
    sea: hex('#2E7F8C'), land: hex('#D8C7A0'), green: hex('#8FB38A'), cloud: hex('#E8F3EE'), ice: hex('#DDEFF2'), iceSea: hex('#9CC6CE'),
    merc: hex('#A39E94'), mercD: hex('#7E7A72'), moon: hex('#C9C7BE'), moonD: hex('#9B988F'),
  };
  const craters: [number, number, number, number][] = [];
  for (let k = 0; k < 70; k++) craters.push([rnd(k, 31) * Wt, Ht * (0.1 + 0.8 * rnd(k, 32)), 4 + 18 * rnd(k, 33) ** 2, rnd(k, 34)]);
  for (let y = 0; y < Ht; y++) {
    const lat = Math.PI * (0.5 - (y + 0.5) / Ht);
    for (let x = 0; x < Wt; x++) {
      const lon = 2 * Math.PI * ((x + 0.5) / Wt);
      const px = Math.cos(lat) * Math.cos(lon), py = Math.sin(lat), pz = Math.cos(lat) * Math.sin(lon);
      let col: number[];
      if (kind === 'earth') {
        const h = fbm(px * 1.6 + 3, py * 1.6, pz * 1.6);
        const isLand = h > 0.53;
        const polar = Math.abs(py) > 0.86 - 0.5 * ice;
        col = isLand ? (h > 0.6 ? pal.green : pal.land) : pal.sea;
        // frost creeps from the poles in hard-edged patches (cel look): a pixel freezes once ice passes its threshold
        const thr = 0.25 + 0.75 * (1 - Math.abs(py)) * (0.55 + 0.45 * fbm(px * 4 + 7, py * 4, pz * 4));
        if (ice > 0 && ice * 1.05 > thr) col = isLand ? pal.ice : pal.iceSea;
        if (polar) col = pal.ice;
        const cl = fbm(px * 3 + 9, py * 3 * 1.6, pz * 3);
        if (cl > 0.62) col = mix(col, pal.cloud, 0.9);
      } else if (kind === 'giant') {
        const band = Math.sin(py * 14 + 0.6 * fbm(px * 2, py * 6, pz * 2));
        col = mix(hex('#C99A6A'), hex('#EED8B4'), 0.5 + 0.5 * band);
      } else {
        const [a, b] = kind === 'mercury' ? [pal.merc, pal.mercD] : [pal.moon, pal.moonD];
        col = mix(a, b, smooth((fbm(px * 2.5, py * 2.5, pz * 2.5) - 0.4) * 3));
      }
      const o = (y * Wt + x) * 4;
      img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  if (kind === 'mercury' || kind === 'moon') {
    for (const [cx, cy, r, t] of craters) {
      g.fillStyle = kind === 'mercury' ? 'rgba(90,86,80,0.75)' : 'rgba(120,117,110,0.7)';
      g.beginPath(); g.ellipse(cx, cy, r, r * 0.8, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(230,226,215,0.6)'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(cx + 0.5, cy + 0.5, r, r * 0.8, 0, Math.PI * 0.9, Math.PI * 1.9); g.stroke();
      if (t > 0.9) { g.fillStyle = 'rgba(90,86,80,0.75)'; }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const texCache = new Map<string, THREE.Texture>();
export const planetTex = (kind: PlanetKind, ice = 0) => {
  const key = `${kind}:${Math.round(ice * 10)}`;
  if (!texCache.has(key)) texCache.set(key, paint(kind, Math.round(ice * 10) / 10));
  return texCache.get(key)!;
};

export const ToonPlanet: React.FC<{kind: PlanetKind; r: number; pos?: [number, number, number]; spin?: number; tilt?: number; ice?: number; outline?: number}> = ({
  kind, r, pos = [0, 0, 0], spin = 0, tilt = 0.35, ice = 0, outline = 0.02,
}) => {
  const tex = planetTex(kind, ice);
  return (
    <group position={pos} rotation={[0, 0, tilt]}>
      <mesh rotation={[0, spin, 0]}>
        <sphereGeometry args={[r, 64, 40]} />
        <meshToonMaterial map={tex} gradientMap={toonRamp()} />
      </mesh>
      <mesh scale={1 + outline}>
        <sphereGeometry args={[r, 64, 40]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

// ---------- sky
export const Stars: React.FC<{n?: number; r?: number; size?: number; opacity?: number}> = ({n = 2200, r = 260, size = 1.1, opacity = 0.7}) => {
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < n; i++) {
      const th = rnd(i, 7) * Math.PI * 2, ph = Math.acos(2 * rnd(i, 8) - 1);
      pts.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [n, r]);
  return (
    <points geometry={geo}>
      <pointsMaterial color={CUT.bone} size={size} sizeAttenuation={false} transparent opacity={opacity} />
    </points>
  );
};

let GLOW: THREE.Texture | null = null;
const glowTex = () => {
  if (GLOW) return GLOW;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(255,248,225,1)');
  grd.addColorStop(0.12, 'rgba(255,226,150,1)');
  grd.addColorStop(0.35, 'rgba(255,176,32,0.35)');
  grd.addColorStop(1, 'rgba(255,176,32,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  GLOW = new THREE.CanvasTexture(c);
  return GLOW;
};
export const SunGlow: React.FC<{pos: [number, number, number]; size: number; o?: number}> = ({pos, size, o = 1}) => (
  <sprite position={pos} scale={[size, size, 1]}>
    <spriteMaterial map={glowTex()} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
  </sprite>
);

// moving points (satellite glints, debris dust): positions from a function, re-uploaded each frame
export const Dots: React.FC<{n: number; at: (i: number) => THREE.Vector3 | null; color?: string; size?: number; opacity?: number; atten?: boolean}> = ({
  n, at, color = CUT.bone, size = 3, opacity = 1, atten = false,
}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < n; i++) {
      const v = at(i);
      if (v) p.setXYZ(i, v.x, v.y, v.z);
      else p.setXYZ(i, 0, -1e5, 0);
    }
    p.needsUpdate = true;
    geo.computeBoundingSphere();
  });
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial color={color} size={size} sizeAttenuation={atten} transparent opacity={opacity} depthWrite={false} />
    </points>
  );
};

// ---------- solar panels (the swarm around the Sun): flat teal tiles with a bone frame and ink edge, instanced
export const PANEL_GEO = (() => {
  const g = new THREE.BoxGeometry(1, 0.06, 0.7);
  return {geo: g, frame: new THREE.BoxGeometry(1.12, 0.05, 0.82), hull: new THREE.BoxGeometry(1.2, 0.09, 0.9)};
})();
export const Panels: React.FC<{n: number; pose: (i: number) => Pose}> = ({n, pose}) => {
  const mats = useMemo(() => ({panel: toon(PANEL), frame: toon(CUT.bone), ink: inkMat()}), []);
  const a = React.useRef<THREE.InstancedMesh>(null), b = React.useRef<THREE.InstancedMesh>(null), c = React.useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const P = pose(i);
      if (!P || P.s <= 0) m.copy(HIDE);
      else m.compose(P.p, P.q, new THREE.Vector3(P.s, P.s, P.s));
      for (const r of [a, b, c]) r.current?.setMatrixAt(i, m);
    }
    for (const r of [a, b, c]) if (r.current) r.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={c} args={[PANEL_GEO.hull, mats.ink, n]} frustumCulled={false} />
      <instancedMesh ref={b} args={[PANEL_GEO.frame, mats.frame, n]} frustumCulled={false} />
      <instancedMesh ref={a} args={[PANEL_GEO.geo, mats.panel, n]} frustumCulled={false} />
    </group>
  );
};
