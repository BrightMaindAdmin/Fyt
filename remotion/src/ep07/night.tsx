// Ep07 night kit (user, 1 Dec 2026: "night teal with glowing locks, make it really pop").
// Deep teal night town, ink outlines, cel shading; every door's padlock is a small amber light. Amber = the locks.
// Instanced so a whole town (100+ houses, locks, lamps) renders at ~1-2 s per frame under swangle.
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {CUT} from '../brand';
import {INK, inkMat, rnd, smooth, toon, toonRamp, V} from '../ep06/kit3d';

export const NIGHT_BG = 'radial-gradient(ellipse at 50% 18%, #134E55 0%, #0B3A40 30%, #072A2F 60%, #021012 100%)';
export const LAMP = '#FFD27A';
export const NEW_LOCK = '#3FD0D8';

export const NightLights: React.FC<{amb?: number; moon?: number}> = ({amb = 0.55, moon = 1.1}) => (
  <>
    <ambientLight intensity={amb} color="#6FA3A6" />
    <directionalLight position={[-30, 45, 20]} intensity={moon} color="#CFE7E2" />
    <directionalLight position={[25, 12, -30]} intensity={0.35} color="#3A9AA6" />
  </>
);

// ---------- glow: a soft radial sprite texture, tinted by vertex colour, additive (black = invisible)
let GLOW: THREE.Texture | null = null;
export const glowTex = () => {
  if (GLOW) return GLOW;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,255,255,0.85)');
  grd.addColorStop(0.45, 'rgba(255,255,255,0.25)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  GLOW = new THREE.CanvasTexture(c);
  return GLOW;
};
export type Glow = {p: THREE.Vector3; c: THREE.Color} | null;
export const GlowPoints: React.FC<{n: number; at: (i: number) => Glow; size: number}> = ({n, at, size}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  const mat = useMemo(() => new THREE.PointsMaterial({size, map: glowTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true}), [size]);
  useLayoutEffect(() => {
    const P = geo.attributes.position as THREE.BufferAttribute, C = geo.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < n; i++) {
      const G = at(i);
      if (!G) { P.setXYZ(i, 0, -1e5, 0); C.setXYZ(i, 0, 0, 0); continue; }
      P.setXYZ(i, G.p.x, G.p.y, G.p.z);
      C.setXYZ(i, G.c.r, G.c.g, G.c.b);
    }
    P.needsUpdate = true; C.needsUpdate = true;
    geo.computeBoundingSphere();
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

// ---------- instanced boxes with per-instance colour (houses, doors, windows)
const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
export type BoxI = {p: THREE.Vector3; s: THREE.Vector3; r?: number; c?: THREE.Color} | null;
export const Boxes: React.FC<{n: number; at: (i: number) => BoxI; mat: THREE.Material; geo?: THREE.BufferGeometry; colors?: boolean}> = ({n, at, mat, geo, colors = false}) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const g = useMemo(() => geo ?? new THREE.BoxGeometry(1, 1, 1), [geo]);
  // per-instance colour must exist before the first render, or the shader is compiled without it (renders black)
  const mesh = useMemo(() => {
    const im = new THREE.InstancedMesh(g, mat, n);
    if (colors) im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
    im.frustumCulled = false;
    return im;
  }, [g, mat, n, colors]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      const B = at(i);
      if (!B) { ref.current?.setMatrixAt(i, HIDE); continue; }
      m.compose(B.p, q.setFromAxisAngle(V(0, 1, 0), B.r ?? 0), B.s);
      ref.current?.setMatrixAt(i, m);
      if (colors && B.c) ref.current?.setColorAt(i, B.c);
    }
    if (ref.current) {
      ref.current.instanceMatrix.needsUpdate = true;
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    }
  });
  return <primitive ref={ref} object={mesh} />;
};

// ---------- the town: parallel streets of houses facing each other; each door has a lock
export type HouseN = {x: number; z: number; w: number; h: number; side: 1 | -1; street: number; col: number; door: THREE.Vector3; lock: THREE.Vector3; face: number};
const STREETS = [-24, -12, 0, 12, 24]; // street centre lines along z, at these x
const HCOLS = ['#0F4A52', '#2E7F8C', '#155A62', '#3A9AA6', '#0B3A40', '#1F6B73'].map((c) => new THREE.Color(c));
export const TOWN: HouseN[] = (() => {
  const hs: HouseN[] = [];
  STREETS.forEach((sx, si) => {
    for (const side of [-1, 1] as const) {
      let z = 22;
      for (let k = 0; k < 13; k++) {
        const seed = si * 100 + k * 2 + (side > 0 ? 1 : 0);
        const w = 2.4 + 1.2 * rnd(seed, 801);
        const x = sx + side * 4.2;
        const h = 2.2 + 1.8 * rnd(seed, 802);
        const face = -side; // facade faces the street
        const door = V(x + face * 1.0, 0.62, z - w / 2);
        hs.push({x, z: z - w / 2, w, h, side, street: si, col: Math.floor(rnd(seed, 803) * HCOLS.length), door, lock: V(x + face * 1.17, 0.78, z - w / 2), face});
        z -= w + 0.2;
      }
    }
  });
  return hs;
})();
const ROOF = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 0.45); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false});
  g.translate(0, 0, -0.5);
  return g;
})();
const cobbleTex = (() => {
  let T: THREE.Texture | null = null;
  return () => {
    if (T) return T;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#05222A'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
      const x = k * 32 + (r % 2 ? 16 : 0), y = r * 32;
      g.fillStyle = ['#0B3A40', '#0D4047', '#0A353B'][Math.floor(rnd(r * 9 + k, 811) * 3)];
      g.beginPath(); g.roundRect(x + 2, y + 2, 28, 28, 8); g.fill();
    }
    T = new THREE.CanvasTexture(c);
    T.wrapS = T.wrapT = THREE.RepeatWrapping;
    T.repeat.set(6, 30);
    T.colorSpace = THREE.SRGBColorSpace;
    return T;
  };
})();

// lock state per house: glow (0..1 amber), flash (0..1 white pop), open (0..1 shackle), next (0..1 swapped for a new cool lock), crack
export type LockState = {glow: number; flash: number; open: number; next?: number};
export const Town: React.FC<{lock: (h: HouseN, i: number) => LockState; detailNear?: THREE.Vector3; t?: number; windows?: number; winOf?: (h: HouseN, i: number) => number}> = ({lock, t = 0, windows = 1, winOf}) => {
  const mats = useMemo(() => ({
    house: new THREE.MeshToonMaterial({color: '#FFFFFF', gradientMap: toonRamp()}),
    roof: toon('#3A2A22'), ink: inkMat(), door: toon('#04191C'),
    win: new THREE.MeshBasicMaterial({color: '#FFFFFF'}), lockBody: new THREE.MeshBasicMaterial({color: '#FFFFFF'}),
    road: new THREE.MeshToonMaterial({map: cobbleTex(), gradientMap: toonRamp()}), pave: toon('#0F4A52'), post: toon('#04191C'), lampHead: new THREE.MeshBasicMaterial({color: LAMP}),
    pool: new THREE.MeshBasicMaterial({map: glowTex(), color: '#8A6A2A', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}),
  }), []);
  const N = TOWN.length;
  const WIN = N * 2;
  const amber = new THREE.Color(CUT.amber), white = new THREE.Color('#FFF6E0'), cool = new THREE.Color(NEW_LOCK), off = new THREE.Color('#3A3020');
  const lampsZ = [18, 8, -2, -12, -22, -32];
  const LAMPS = STREETS.flatMap((sx) => lampsZ.map((z, k) => V(sx + (k % 2 ? 2.6 : -2.6), 0, z)));
  return (
    <group>
      {/* ground: cobbled streets and pavements */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -8]} material={mats.road}><planeGeometry args={[80, 90]} /></mesh>
      {STREETS.flatMap((sx) => [-2.9, 2.9].map((d) => (
        <mesh key={`${sx}${d}`} rotation={[-Math.PI / 2, 0, 0]} position={[sx + d, 0.01, -8]} material={mats.pave}><planeGeometry args={[1.4, 90]} /></mesh>
      )))}
      {/* houses (instanced, ink hulls first) */}
      <Boxes n={N} mat={mats.ink} at={(i) => { const h = TOWN[i]; return {p: V(h.x, h.h / 2, h.z), s: V(2.08, h.h + 0.08, h.w + 0.08)}; }} />
      <Boxes n={N} mat={mats.house} colors at={(i) => { const h = TOWN[i]; return {p: V(h.x, h.h / 2, h.z), s: V(2, h.h, h.w), c: HCOLS[h.col]}; }} />
      <Boxes n={N} mat={mats.roof} geo={ROOF} at={(i) => { const h = TOWN[i]; return {p: V(h.x, h.h, h.z), s: V(2.35, 2.2, h.w + 0.12)}; }} />
      <Boxes n={N} mat={mats.door} at={(i) => { const h = TOWN[i]; return {p: V(h.x + h.face * 1.005, 0.62, h.z), s: V(0.02, 1.24, 0.78)}; }} />
      {/* windows: most lit warm, a few dark; they flicker off as the locks go */}
      <Boxes n={WIN} mat={mats.win} colors at={(j) => {
        const h = TOWN[j >> 1], d = j % 2 ? 1 : -1;
        const lit = rnd(j, 821) > 0.25 ? (winOf ? winOf(h, j >> 1) : windows) : 0.15;
        return {p: V(h.x + h.face * 1.006, h.h - 0.75, h.z + d * h.w * 0.26), s: V(0.02, 0.55, 0.5), c: new THREE.Color('#FFD27A').multiplyScalar(0.25 + 0.75 * lit)};
      }} />
      {/* padlocks: body + glow */}
      <Boxes n={N} mat={mats.ink} at={(i) => { const h = TOWN[i]; return {p: h.lock, s: V(0.1, 0.38, 0.5)}; }} />
      <Boxes n={N} mat={mats.lockBody} colors at={(i) => {
        const h = TOWN[i], L = lock(h, i);
        const c = (L.next ?? 0) > 0.5 ? cool.clone() : amber.clone().lerp(off, 1 - L.glow).lerp(white, L.flash);
        return {p: h.lock.clone().add(V(h.face * 0.01, 0, 0)), s: V(0.08, 0.32, 0.42), c};
      }} />
      <GlowPoints n={N} size={3.4} at={(i) => {
        const h = TOWN[i], L = lock(h, i);
        const c = (L.next ?? 0) > 0.5 ? cool.clone().multiplyScalar(0.9) : amber.clone().multiplyScalar(L.glow).lerp(white, L.flash);
        return {p: h.lock.clone().add(V(h.face * 0.12, 0.05, 0)), c};
      }} />
      {/* streetlamps + light pools */}
      <Boxes n={LAMPS.length} mat={mats.post} at={(i) => ({p: LAMPS[i].clone().add(V(0, 1.6, 0)), s: V(0.12, 3.2, 0.12)})} />
      <Boxes n={LAMPS.length} mat={mats.lampHead} at={(i) => ({p: LAMPS[i].clone().add(V(0, 3.25, 0)), s: V(0.34, 0.3, 0.34)})} />
      <GlowPoints n={LAMPS.length} size={3.2} at={(i) => ({p: LAMPS[i].clone().add(V(0, 3.25, 0)), c: new THREE.Color(LAMP).multiplyScalar(0.9)})} />
      {LAMPS.map((p, i) => (
        <mesh key={i} material={mats.pool} rotation={[-Math.PI / 2, 0, 0]} position={[p.x, 0.03, p.z]}><planeGeometry args={[7, 7]} /></mesh>
      ))}
    </group>
  );
};

// ---------- a detailed hero padlock (close-ups): glowing amber body, metal shackle, ink hull, halo
const LOCKG = (() => {
  const body = new THREE.BoxGeometry(0.5, 0.42, 0.22);
  const shackle = new THREE.TorusGeometry(0.155, 0.045, 10, 24, Math.PI);
  const legs = new THREE.CylinderGeometry(0.045, 0.045, 0.16, 10);
  return {body, hull: body.clone().scale(1.1, 1.1, 1.2), shackle, legs};
})();
export const HeroLock: React.FC<{p: [number, number, number]; s?: number; rotY?: number; open?: number; color?: string; crack?: number; t?: number; halo?: number}> = ({
  p, s = 1, rotY = 0, open = 0, color = CUT.amber, crack = 0, t = 0, halo = 1,
}) => {
  const m = useMemo(() => ({body: new THREE.MeshBasicMaterial({color}), metal: toon('#C9D6D3'), ink: inkMat(), key: new THREE.MeshBasicMaterial({color: INK})}), [color]);
  const lift = 0.14 * smooth(open * 1.6), swing = 1.9 * smooth(open * 1.2 - 0.2);
  const glint = crack > 0 ? 0.5 + 0.5 * Math.sin(t / 3) : 0;
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={s}>
      {halo > 0 ? (
        <sprite scale={[2.2 * halo, 2.2 * halo, 1]} position={[0, 0, -0.15]}>
          <spriteMaterial map={glowTex()} color={color} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.55} />
        </sprite>
      ) : null}
      <mesh geometry={LOCKG.hull} material={m.ink} />
      <mesh geometry={LOCKG.body} material={m.body} />
      <mesh material={m.key} position={[0, -0.02, 0.112]}><circleGeometry args={[0.05, 16]} /></mesh>
      <mesh material={m.key} position={[0, -0.09, 0.112]}><planeGeometry args={[0.035, 0.1]} /></mesh>
      <group position={[0.155, 0.21 + lift, 0]} rotation={[0, swing, 0]}>
        <group position={[-0.155, 0, 0]}>
          <mesh geometry={LOCKG.shackle} material={m.metal} position={[0, 0.08, 0]} />
          <mesh geometry={LOCKG.legs} material={m.metal} position={[-0.155, 0, 0]} />
          <mesh geometry={LOCKG.legs} material={m.metal} position={[0.155, 0, 0]} />
        </group>
      </group>
      {crack > 0 ? (
        <group position={[0, 0, 0.113]}>
          {[[-0.03, 0.08, 0.9, 0.2], [0.02, -0.01, -0.5, 0.18], [0.07, -0.09, 0.7, 0.12], [-0.08, -0.06, -1.1, 0.1]].map(([x, y, r, w], k) => (
            <mesh key={k} position={[x, y, 0]} rotation={[0, 0, r]}><planeGeometry args={[w * crack, 0.02]} /><meshBasicMaterial color={INK} /></mesh>
          ))}
          <sprite scale={[0.5 * glint * crack, 0.5 * glint * crack, 1]} position={[0.01, 0.02, 0.01]}>
            <spriteMaterial map={glowTex()} color="#FFFFFF" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
      ) : null}
    </group>
  );
};
export {smooth, rnd, V, INK};
