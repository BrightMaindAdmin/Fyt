// Ep07 3D world: a bright daylight toon town where every door, till and vault has a padlock.
// Built from the ep06 kit (toon ramp, ink hulls, CameraRig). Brighter than the house teal on purpose: frame 0 has to
// stand out in a bright feed (TikTok data, 1 Dec 2026). Amber = the padlocks and seals (the subject / signal).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {CUT} from '../brand';
import {INK, inkMat, rnd, smooth, toon, toonRamp, V} from '../ep06/kit3d';

export const SKY = 'linear-gradient(180deg, #F7E6C8 0%, #F6D9B0 45%, #EFC394 100%)';
export const PAPER = '#FFFDF8';
export const KRAFT = '#C9A26B';
export const HOUSES = ['#3A9AA6', '#2E7F8C', '#5BB3AE', '#E3D3B5', '#8FB3AD'];

export const DayLights: React.FC<{key_?: number}> = ({key_ = 2.0}) => (
  <>
    <ambientLight intensity={0.75} color="#FFF1DC" />
    <directionalLight position={[-20, 30, 25]} intensity={key_} color="#FFE7C0" />
    <directionalLight position={[25, 10, -10]} intensity={0.5} color="#CFE7E2" />
  </>
);

// ---------- padlock: amber body, metal shackle; open (0..1) swings the shackle up and round
const LOCK = (() => {
  const body = new RoundedBoxGeometry(0.5, 0.42, 0.22, 3, 0.07);
  const shackle = new THREE.TorusGeometry(0.155, 0.045, 10, 24, Math.PI);
  const legs = new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10);
  const hole = new THREE.CylinderGeometry(0.045, 0.03, 0.02, 10);
  hole.rotateX(Math.PI / 2);
  return {body, bodyHull: body.clone().scale(1.1, 1.1, 1.18), shackle, legs, hole};
})();
export const Padlock: React.FC<{p: [number, number, number]; s?: number; open?: number; rotY?: number; body?: string; crack?: number; t?: number}> = ({
  p, s = 1, open = 0, rotY = 0, body = CUT.amber, crack = 0, t = 0,
}) => {
  const m = useMemo(() => ({body: toon(body), metal: toon('#C9D6D3'), ink: inkMat(), hole: new THREE.MeshBasicMaterial({color: INK})}), [body]);
  const lift = 0.13 * smooth(open * 1.6), swing = 1.9 * smooth(open * 1.2 - 0.2);
  const glint = crack > 0 ? 0.5 + 0.5 * Math.sin(t / 3) : 0;
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={s}>
      <mesh geometry={LOCK.bodyHull} material={m.ink} />
      <mesh geometry={LOCK.body} material={m.body} />
      <mesh geometry={LOCK.hole} material={m.hole} position={[0, -0.03, 0.112]} />
      {/* shackle pivots on its right leg */}
      <group position={[0.155, 0.21 + lift, 0]} rotation={[0, swing, 0]}>
        <group position={[-0.155, 0, 0]}>
          <mesh geometry={LOCK.shackle} material={m.metal} position={[0, 0.07, 0]} />
          <mesh geometry={LOCK.legs} material={m.metal} position={[-0.155, 0, 0]} />
          <mesh geometry={LOCK.legs} material={m.metal} position={[0.155, 0, 0]} />
        </group>
      </group>
      {crack > 0 ? (
        <group position={[0, 0, 0.115]}>
          <mesh position={[-0.02, 0.06, 0]} rotation={[0, 0, 0.9]}><planeGeometry args={[0.16 * crack, 0.018]} /><meshBasicMaterial color={INK} /></mesh>
          <mesh position={[0.03, -0.02, 0]} rotation={[0, 0, -0.5]}><planeGeometry args={[0.14 * crack, 0.016]} /><meshBasicMaterial color={INK} /></mesh>
          <mesh position={[0.06, -0.08, 0.001]} rotation={[0, 0, 0.7]}><planeGeometry args={[0.1 * crack, 0.014]} /><meshBasicMaterial color={INK} /></mesh>
          <mesh position={[0.01, 0.02, 0.002]}><circleGeometry args={[0.05 * glint * crack, 12]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.9 * glint} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

// ---------- envelope: paper body, flap hinged at the top, amber wax seal, a letter that shoots out when it opens
const ENV = (() => {
  const body = new THREE.BoxGeometry(1.0, 0.64, 0.04);
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-0.5, 0); flapShape.lineTo(0.5, 0); flapShape.lineTo(0, -0.36); flapShape.closePath();
  const flap = new THREE.ShapeGeometry(flapShape);
  const seal = new THREE.CylinderGeometry(0.075, 0.075, 0.03, 16);
  seal.rotateX(Math.PI / 2);
  const letter = new THREE.PlaneGeometry(0.86, 0.56);
  // front pocket: the V fold that makes it read as an envelope even when open and empty
  const pk = new THREE.Shape();
  pk.moveTo(-0.5, -0.32); pk.lineTo(0.5, -0.32); pk.lineTo(0.5, 0.3); pk.lineTo(0, -0.02); pk.lineTo(-0.5, 0.3); pk.closePath();
  const pocket = new THREE.ShapeGeometry(pk);
  const fold = new THREE.PlaneGeometry(0.62, 0.028);
  return {body, hull: body.clone().scale(1.05, 1.08, 1.6), flap, seal, letter, pocket, fold};
})();
export type EnvPose = {p: THREE.Vector3; rot?: THREE.Euler; s?: number; open: number; fly?: number; flyDir?: THREE.Vector3};
export const Envelopes: React.FC<{items: EnvPose[]}> = ({items}) => {
  const m = useMemo(() => ({paper: toon(PAPER), inside: toon('#E6D6BA'), seal: toon(CUT.amber), ink: inkMat(),
    letter: new THREE.MeshToonMaterial({color: '#FFFFFF', gradientMap: toonRamp(), side: THREE.DoubleSide}),
    lines: new THREE.MeshBasicMaterial({color: '#2E7F8C'}), foldInk: new THREE.MeshBasicMaterial({color: '#8C7A5C'})}), []);
  return (
    <group>
      {items.map((e, i) => {
        const flapRot = Math.PI * 0.68 * smooth(e.open * 1.4);
        const fly = e.fly ?? 0;
        const dir = e.flyDir ?? V(0, 1, 1);
        const lp = V(0, 0.34 * smooth(e.open * 1.6), 0.005).add(dir.clone().multiplyScalar(fly));
        return (
          <group key={i} position={e.p} rotation={e.rot ?? new THREE.Euler()} scale={e.s ?? 1}>
            <mesh geometry={ENV.hull} material={m.ink} />
            <mesh geometry={ENV.body} material={m.inside} />
            <group position={[0, 0.32, 0.025]} rotation={[-flapRot, 0, 0]}>
              <mesh geometry={ENV.flap} material={m.inside} />
              {flapRot < 0.4 ? <mesh geometry={ENV.seal} material={m.seal} position={[0, -0.27, 0.01]} /> : null}
            </group>
            <mesh geometry={ENV.pocket} material={m.paper} position={[0, 0, 0.03]} />
            <mesh geometry={ENV.fold} material={m.foldInk} position={[-0.25, 0.14, 0.032]} rotation={[0, 0, -0.55]} />
            <mesh geometry={ENV.fold} material={m.foldInk} position={[0.25, 0.14, 0.032]} rotation={[0, 0, 0.55]} />
            {e.open > 0.05 ? (
              <group position={lp} rotation={[fly * 0.8, fly * 0.6 * (i % 2 ? 1 : -1), fly * 0.3]} scale={1 + 0.35 * Math.min(1, fly)}>
                <mesh geometry={ENV.letter} material={m.letter} />
                {[0.14, 0.04, -0.06, -0.16].map((y, k) => (
                  <mesh key={k} position={[-0.05 + (k === 3 ? -0.12 : 0), y, 0.002]} material={m.lines}><planeGeometry args={[k === 3 ? 0.4 : 0.62, 0.04]} /></mesh>
                ))}
              </group>
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

// ---------- town: a street of toon houses, each door with a padlock
export type House = {x: number; z: number; w: number; h: number; side: 1 | -1; col: string; k: number};
export const STREET: House[] = (() => {
  const hs: House[] = [];
  for (const side of [-1, 1] as const) {
    let z = 6;
    for (let k = 0; k < 9; k++) {
      const w = 2.6 + 1.2 * rnd(k * 7 + (side > 0 ? 3 : 0), 801);
      hs.push({x: side * 4.2, z: z - w / 2, w, h: 2.4 + 1.6 * rnd(k + (side > 0 ? 20 : 0), 802), side, col: HOUSES[(k + (side > 0 ? 2 : 0)) % HOUSES.length], k});
      z -= w + 0.25;
    }
  }
  return hs;
})();
const ROOF = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 0.42); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false});
  g.translate(0, 0, -0.5);
  return g;
})();
export const doorOf = (h: House) => V(h.x - h.side * 1.0, 0.62, h.z);
export const Street: React.FC<{lockOpen?: (h: House) => number; newLocks?: (h: House) => number; crackOn?: number; t?: number; locks?: boolean}> = ({
  lockOpen = () => 0, newLocks = () => 0, crackOn = -1, t = 0, locks = true,
}) => {
  const m = useMemo(() => ({ink: inkMat(), road: toon('#E3D3B5'), pave: toon('#F1E4CC'), roof: toon('#C98B5E'), door: toon('#0F4A52'), win: toon('#FFF1D2'), line: toon('#FFFFFF')}), []);
  const mats = useMemo(() => Object.fromEntries(HOUSES.map((c) => [c, toon(c)])), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} material={m.road}><planeGeometry args={[60, 80]} /></mesh>
      {[-2.5, 2.5].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x * 1.15, 0.01, -10]} material={m.pave}><planeGeometry args={[1.6, 80]} /></mesh>)}
      {[...Array(14)].map((_, k) => <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 4 - k * 2.4]} material={m.line}><planeGeometry args={[0.12, 1.0]} /></mesh>)}
      {STREET.map((h, i) => {
        const front = -h.side; // the facade faces the street
        return (
          <group key={i} position={[h.x, 0, h.z]}>
            <mesh material={m.ink} position={[0, h.h / 2, 0]} scale={[2.04, h.h + 0.05, h.w + 0.05]}><boxGeometry args={[1, 1, 1]} /></mesh>
            <mesh material={mats[h.col]} position={[0, h.h / 2, 0]} scale={[2, h.h, h.w]}><boxGeometry args={[1, 1, 1]} /></mesh>
            <mesh material={m.roof} geometry={ROOF} position={[0, h.h, 0]} rotation={[0, 0, 0]} scale={[2.3, 2.0, h.w + 0.1]} />
            {/* door + windows on the street side */}
            <mesh material={m.door} position={[front * 1.005, 0.62, 0]} rotation={[0, front * Math.PI / 2, 0]}><planeGeometry args={[0.8, 1.24]} /></mesh>
            {[-1, 1].map((d) => (
              <mesh key={d} material={m.win} position={[front * 1.006, h.h - 0.8, d * h.w * 0.27]} rotation={[0, front * Math.PI / 2, 0]}><planeGeometry args={[0.6, 0.55]} /></mesh>
            ))}
            {locks ? (
              newLocks(h) > 0.5
                ? <Padlock p={[front * 1.16, 0.75, 0]} rotY={front * Math.PI / 2} s={1.3 * Math.min(1, newLocks(h) * 2 - 1 + 0.4)} body="#5BB3AE" crack={i === crackOn ? 1 : 0} t={t} />
                : <Padlock p={[front * 1.16, 0.75, 0]} rotY={front * Math.PI / 2} s={1.3} open={lockOpen(h)} />
            ) : null}
          </group>
        );
      })}
    </group>
  );
};

// ---------- parcel with a wax-seal signature; lid flips open to show a spiky ink blob
export const Parcel: React.FC<{p: [number, number, number]; s?: number; open?: number; rotY?: number; t?: number}> = ({p, s = 1, open = 0, rotY = 0, t = 0}) => {
  const m = useMemo(() => ({box: toon(KRAFT), lid: toon('#D8B47E'), string: toon(PAPER), seal: toon(CUT.amber), ink: inkMat(), blob: toon('#1D3438'), eye: new THREE.MeshBasicMaterial({color: '#FFFFFF'})}), []);
  const lid = 2.2 * smooth(open * 1.5);
  const pop = smooth((open - 0.3) * 2);
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={s}>
      <mesh material={m.ink} scale={[1.06, 1.06, 1.06]} position={[0, 0.2, 0]}><boxGeometry args={[0.6, 0.4, 0.5]} /></mesh>
      <mesh material={m.box} position={[0, 0.2, 0]}><boxGeometry args={[0.6, 0.4, 0.5]} /></mesh>
      <mesh material={m.string} position={[0, 0.2, 0.252]}><planeGeometry args={[0.05, 0.4]} /></mesh>
      <group position={[0, 0.4, -0.25]} rotation={[-lid, 0, 0]}>
        <mesh material={m.lid} position={[0, 0.02, 0.25]}><boxGeometry args={[0.64, 0.04, 0.54]} /></mesh>
        <mesh material={m.string} position={[0, 0.042, 0.25]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.05, 0.54]} /></mesh>
        <mesh material={m.seal} position={[0, 0.05, 0.25]}><cylinderGeometry args={[0.07, 0.07, 0.03, 16]} /></mesh>
      </group>
      {pop > 0.01 ? (
        <group position={[0, 0.42 + 0.25 * pop + 0.03 * Math.sin(t / 2), 0]} scale={0.32 * pop}>
          <mesh material={m.blob}><icosahedronGeometry args={[0.6, 1]} /></mesh>
          {[...Array(10)].map((_, k) => {
            const d = V(Math.cos(k * 2.4), Math.sin(k * 1.7) * 0.8, Math.sin(k * 2.4)).normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
            return <mesh key={k} material={m.blob} position={d.clone().multiplyScalar(0.62)} quaternion={q}><coneGeometry args={[0.14, 0.4, 6]} /></mesh>;
          })}
          {[-0.2, 0.2].map((x) => <mesh key={x} material={m.eye} position={[x, 0.12, 0.58]}><circleGeometry args={[0.1, 12]} /></mesh>)}
        </group>
      ) : null}
    </group>
  );
};

// ---------- shop sign that flips from OPEN to CASH ONLY
const signTex = (text: string, bg: string, fg: string) => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 192;
  const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 512, 192);
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, 498, 178);
  g.fillStyle = fg; g.font = '700 92px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 102);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export const ShopSign: React.FC<{p: [number, number, number]; flip: number; rotY?: number; s?: number}> = ({p, flip, rotY = 0, s = 1}) => {
  const tex = useMemo(() => ({open: signTex('OPEN', '#E8F3EE', '#0F4A52'), cash: signTex('CASH ONLY', CUT.amber, INK)}), []);
  const r = Math.PI * smooth(flip);
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={s}>
      <group rotation={[r, 0, 0]}>
        <mesh position={[0, 0, 0.011]}><planeGeometry args={[1.6, 0.6]} /><meshBasicMaterial map={tex.open} /></mesh>
        <mesh position={[0, 0, -0.011]} rotation={[Math.PI, 0, 0]}><planeGeometry args={[1.6, 0.6]} /><meshBasicMaterial map={tex.cash} /></mesh>
      </group>
    </group>
  );
};

// ---------- text label as a plane (year signs in the warehouse, tags in 3D)
export const Label: React.FC<{text: string; p: [number, number, number]; w?: number; rotY?: number; bg?: string; fg?: string}> = ({text, p, w = 1.2, rotY = 0, bg = PAPER, fg = INK}) => {
  const tex = useMemo(() => signTex(text, bg, fg), [text, bg, fg]);
  return <mesh position={p} rotation={[0, rotY, 0]}><planeGeometry args={[w, w * 0.375]} /><meshBasicMaterial map={tex} /></mesh>;
};
export {smooth, rnd, V};
