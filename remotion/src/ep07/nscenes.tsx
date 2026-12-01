// Ep07 night scenes (each a pure function of its local frame t; children of a ThreeCanvas).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CUT} from '../brand';
import {CameraRig, clamp01, inkMat, rnd, smooth, Stars, toon, V} from '../ep06/kit3d';
import {Envelopes, EnvPose, Label, Parcel} from './world';
import {glowTex, GlowPoints, HeroLock, HouseN, LAMP, LockState, NEW_LOCK, NightLights, Town, TOWN} from './night';

const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);
const Moon: React.FC<{p: [number, number, number]; s?: number}> = ({p, s = 6}) => (
  <group position={p}>
    <sprite scale={[s * 4, s * 4, 1]}><spriteMaterial map={glowTex()} color="#CFE7E2" transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    <mesh><circleGeometry args={[s * 0.5, 48]} /><meshBasicMaterial color="#E8F3EE" /></mesh>
  </group>
);
const flash = (t: number, at: number) => (t < at ? 0 : Math.exp(-(t - at) / 5));

// ======================================================================= the town from above: every lock pops, a wave
// mode 'break': amber locks flash white and go dark in a ripple from `origin`; windows dim behind them.
// mode 'swap': dark locks are replaced by cool new ones in a ripple.
const ORIGIN = V(0, 0, 18); // the wave starts under the camera and runs away down the streets
export const TownAerial: React.FC<{t: number; at: number; mode?: 'break' | 'swap'; push?: number}> = ({t, at, mode = 'break', push = 1}) => {
  const d = (h: HouseN) => h.lock.distanceTo(ORIGIN);
  const lock = (h: HouseN): LockState => {
    const ti = at + d(h) * 0.9 + 3 * rnd(h.street * 37 + Math.round(h.z * 3), 841);
    if (mode === 'swap') return {glow: 0.2, flash: flash(t, ti) * 0.8, open: 1, next: t >= ti ? 1 : 0};
    return {glow: t < ti ? 1 : 0.12, flash: flash(t, ti), open: t < ti ? 0 : 1};
  };
  const k = smooth(t / 120) * push;
  const prog = mode === 'break' ? clamp01((t - at) / 70) : 0;
  return (
    <>
      <CameraRig pos={V(0.3, 8.5 - 1.5 * k, 25 - 6 * k)} at={V(0.3, 0.4, -12)} fov={52} />
      <NightLights />
      <Stars n={1500} r={200} size={1.3} opacity={0.6} />
      <Moon p={[-14, 34, -95]} s={5} />
      <Town lock={lock} t={t} winOf={mode === 'break' ? (h) => { const L = lock(h); return L.open > 0.5 ? 0.08 : 1; } : undefined} windows={1 - 0.75 * prog} />
    </>
  );
};

// ======================================================================= updates: a parcel on a doormat; the virus climbs out
export const Doorstep: React.FC<{t: number; forge: number}> = ({t, forge}) => {
  const hero = TOWN.find((h) => h.street === 2 && h.side === 1 && h.z < 12)!; // a house on the middle street
  const door = hero.door;
  const pull = smooth((t - forge - 26) / 50);
  const camNear = door.clone().add(V(-4.6, 1.35, 1.6));
  const camFar = V(-1.4, 3.2, door.z + 9);
  const cam = lerpV(camNear, camFar, pull);
  const look = lerpV(door.clone().add(V(-0.4, 0.55, 0.35)), V(2.5, 0.6, door.z - 8), pull);
  const street2 = TOWN.filter((h) => h.street === 2);
  const land = (i: number) => clamp01((t - 2 - i * 1.5) / 9);
  return (
    <>
      <CameraRig pos={cam} at={look} fov={44} />
      <NightLights amb={0.5} />
      <pointLight position={[door.x - 1.6, 2.6, door.z + 0.4]} intensity={7} distance={7} color={LAMP} />
      <Stars n={1200} r={200} size={1.2} opacity={0.5} />
      <Town lock={() => ({glow: 0.12, flash: 0, open: 1})} t={t} windows={0.5} />
      {street2.map((h, i) => {
        const base = h.door.clone().add(V(h.face * 0.75, 0, 0.7));
        const y = 3.2 * (1 - land(i)) * (1 - land(i));
        const open = clamp01((t - forge - Math.abs(h.z - hero.z) * 0.25) / 14);
        return <Parcel key={i} p={[base.x, y, base.z]} s={1.4} rotY={h.face * Math.PI / 2 + 0.25 * (rnd(i, 851) - 0.5)} open={open} t={t} />;
      })}
      {/* the broken lock on the hero door, hanging open */}
      <HeroLock p={[hero.lock.x - 0.04, hero.lock.y, hero.lock.z]} rotY={hero.face * Math.PI / 2} s={1.0} open={1} halo={0.5} />
    </>
  );
};

// ======================================================================= money: card terminal declines; CASH ONLY; the vault
const screenTex = (text: string, bg: string, fg: string) => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);
  g.fillStyle = fg; g.font = '700 96px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 132);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export const Terminal: React.FC<{t: number; decline: number; cash: number}> = ({t, decline, cash}) => {
  const m = useMemo(() => ({body: toon('#0B3A40'), ink: inkMat(), keys: toon('#155A62'), card: toon('#2E7F8C'), chip: toon('#E8B04B'), counter: toon('#3A2A22'), wall: toon('#0F4A52'),
    ok: new THREE.MeshBasicMaterial({map: screenTex('APPROVED', '#0F4A52', '#9FE3E6')}), no: new THREE.MeshBasicMaterial({map: screenTex('DECLINED', '#3A0E0E', '#FF5A4E')}),
    sign: new THREE.MeshBasicMaterial({map: screenTex('CASH ONLY', CUT.amber, '#04191C')})}), []);
  const insert = smooth((t - 4) / 12);
  const declined = t >= decline;
  const shake = declined && t < decline + 12 ? 0.03 * Math.sin((t - decline) * 2.2) : 0;
  const slap = clamp01((t - cash) / 6);
  const slapY = 2.2 * (1 - slap) * (1 - slap);
  const red = declined ? Math.exp(-(t - decline) / 10) : 0;
  return (
    <>
      <CameraRig pos={V(0.1 + 0.002 * t, 3.1 - 0.003 * t, 1.25)} at={V(0, 0.75, -0.15)} fov={52} />
      <NightLights amb={0.6} />
      <pointLight position={[1.5, 3, 2.5]} intensity={22} distance={9} color={LAMP} />
      {red > 0.01 ? <pointLight position={[0, 1.2, 0.8]} intensity={18 * red} distance={4} color="#FF3B30" /> : null}
      <mesh material={m.wall} position={[0, 2, -1.2]}><planeGeometry args={[12, 8]} /></mesh>
      <mesh material={m.counter} position={[0, 0.3, 0]}><boxGeometry args={[6, 0.6, 2]} /></mesh>
      <group position={[shake, 0.95, 0.2]} rotation={[-0.35, 0, 0]}>
        <mesh material={m.ink} scale={[1.06, 1.06, 1.06]}><boxGeometry args={[0.9, 0.12, 1.4]} /></mesh>
        <mesh material={m.body}><boxGeometry args={[0.9, 0.12, 1.4]} /></mesh>
        <mesh material={declined ? m.no : m.ok} position={[0, 0.065, -0.35]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.7, 0.35]} /></mesh>
        {[...Array(9)].map((_, k) => <mesh key={k} material={m.keys} position={[-0.22 + (k % 3) * 0.22, 0.07, 0.1 + Math.floor(k / 3) * 0.17]}><boxGeometry args={[0.16, 0.03, 0.12]} /></mesh>)}
        {/* the card slides in from the front */}
        <group position={[0, 0.1, 0.95 - 0.45 * insert]}>
          <mesh material={m.ink} scale={[1.04, 1.5, 1.04]}><boxGeometry args={[0.55, 0.02, 0.35]} /></mesh>
          <mesh material={m.card}><boxGeometry args={[0.55, 0.02, 0.35]} /></mesh>
          <mesh material={m.chip} position={[-0.12, 0.012, 0.02]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.09, 0.07]} /></mesh>
        </group>
      </group>
      {slap > 0 ? (
        <group position={[0.05, 0.62 + 0.02 + slapY, -0.85]} scale={0.62} rotation={[-Math.PI / 2 + 0.25 * (1 - slap), 0, 0.14 - 0.1 * (1 - slap)]}>
          <mesh material={m.ink} scale={[1.05, 1.08, 1]} position={[0, 0, -0.01]}><planeGeometry args={[1.8, 0.9]} /></mesh>
          <mesh material={m.sign}><planeGeometry args={[1.8, 0.9]} /></mesh>
        </group>
      ) : null}
    </>
  );
};
export const NightVault: React.FC<{t: number}> = ({t}) => {
  const m = useMemo(() => ({steel: toon('#5B8A8F'), dark: toon('#04191C'), ink: inkMat(), wallet: toon('#7A5236'), coin: new THREE.MeshToonMaterial({color: '#F2B544'}), wall: toon('#0B3A40')}), []);
  const swing = 1.2 * smooth((t - 6) / 14);
  const coins = [...Array(110)].map((_, i) => {
    const age = t - 12 - i * 0.42;
    if (age < 0) return null;
    const d = V(-0.25 + (rnd(i, 911) - 0.5) * 0.9, 0.45 + rnd(i, 912) * 0.6, 1).normalize();
    const p = V(0.2, -0.1, 0.3).add(d.multiplyScalar(age * 0.09)).add(V(0, -0.0022 * age * age, 0));
    return <mesh key={i} material={m.coin} position={p} rotation={[age * 0.3 + i, i, 0]}><cylinderGeometry args={[0.1, 0.1, 0.03, 16]} /></mesh>;
  });
  return (
    <>
      <CameraRig pos={V(-2.2 + 0.006 * t, 0.9, 6.6 - 0.012 * t)} at={V(0.4, -0.1, 0)} fov={50} />
      <NightLights amb={0.45} />
      <pointLight position={[0, 0.2, 1.5]} intensity={16 * smooth((t - 8) / 10)} distance={6} color="#F2B544" />
      <mesh material={m.wall} position={[0, 0, -0.3]}><planeGeometry args={[20, 20]} /></mesh>
      <mesh material={m.dark} position={[0, 0, -0.25]}><circleGeometry args={[1.55, 48]} /></mesh>
      {[...Array(12)].map((_, i) => <mesh key={i} material={m.wallet} position={[-0.8 + (i % 4) * 0.55, 0.55 - Math.floor(i / 4) * 0.55, -0.1]}><boxGeometry args={[0.4, 0.28, 0.1]} /></mesh>)}
      <group position={[1.55, 0, 0]} rotation={[0, swing, 0]}>
        <group position={[-1.55, 0, 0.12]}>
          <mesh material={m.ink} rotation={[Math.PI / 2, 0, 0]} scale={[1.04, 1, 1.04]}><cylinderGeometry args={[1.55, 1.55, 0.26, 48]} /></mesh>
          <mesh material={m.steel} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.5, 1.5, 0.28, 48]} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => <mesh key={k} material={m.dark} position={[Math.cos(k) * 1.1, Math.sin(k) * 1.1, 0.15]}><circleGeometry args={[0.09, 16]} /></mesh>)}
          <HeroLock p={[0, 0, 0.25]} s={1.5} open={smooth((t - 1) / 7)} />
        </group>
      </group>
      {coins}
    </>
  );
};

// ======================================================================= paper: a silhouetted courier under the streetlamps
export const CourierNight: React.FC<{t: number}> = ({t}) => {
  const m = useMemo(() => ({ink: new THREE.MeshBasicMaterial({color: '#021012'}), case_: toon('#5A3E2B'), metal: toon('#C9D6D3'), shadow: new THREE.MeshBasicMaterial({color: '#000000', transparent: true, opacity: 0.45})}), []);
  const z = 12 - 0.06 * t;
  const step = t / 5;
  const leg = 0.35 * Math.sin(step);
  const x = 1.2;
  return (
    <>
      <CameraRig pos={V(-2.2, 0.55, z + 4.2)} at={V(x, 1.2, z - 1)} fov={46} />
      <NightLights amb={0.45} />
      <Stars n={1200} r={200} size={1.2} opacity={0.5} />
      <Town lock={() => ({glow: 0.12, flash: 0, open: 1})} t={t} windows={0.35} />
      <group position={[x, 0, z]}>
        {/* long shadow on the cobbles, away from the lamp */}
        <mesh material={m.shadow} rotation={[-Math.PI / 2, 0, -0.5]} position={[0.9, 0.02, 1.2]}><planeGeometry args={[0.6, 3.4]} /></mesh>
        {/* legs */}
        {[-1, 1].map((s) => (
          <mesh key={s} material={m.ink} position={[s * 0.12, 0.45, 0]} rotation={[s * leg, 0, 0]}><boxGeometry args={[0.13, 0.9, 0.14]} /></mesh>
        ))}
        {/* coat, head, hat */}
        <mesh material={m.ink} position={[0, 1.25, 0]}><cylinderGeometry args={[0.24, 0.36, 1.0, 16]} /></mesh>
        <mesh material={m.ink} position={[0, 1.95, 0]}><sphereGeometry args={[0.17, 16, 12]} /></mesh>
        <mesh material={m.ink} position={[0, 2.12, 0]}><cylinderGeometry args={[0.36, 0.36, 0.03, 20]} /></mesh>
        <mesh material={m.ink} position={[0, 2.22, 0]}><cylinderGeometry args={[0.18, 0.2, 0.2, 16]} /></mesh>
        {/* arm down to the cuffed case, swinging */}
        <group position={[0.3, 1.55, 0]} rotation={[-leg * 0.8, 0, 0.12]}>
          <mesh material={m.ink} position={[0, -0.35, 0]}><cylinderGeometry args={[0.07, 0.06, 0.7, 10]} /></mesh>
          <mesh material={m.metal} position={[0, -0.72, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.07, 0.018, 8, 16]} /></mesh>
          <group position={[0.02, -1.05, 0]}>
            <mesh material={m.ink} scale={[1.08, 1.1, 1.2]}><boxGeometry args={[0.5, 0.36, 0.13]} /></mesh>
            <mesh material={m.case_}><boxGeometry args={[0.5, 0.36, 0.13]} /></mesh>
            <sprite scale={[0.9, 0.9, 1]} position={[0, 0.0, 0.1]}><spriteMaterial map={glowTex()} color={CUT.amber} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
            <mesh material={new THREE.MeshBasicMaterial({color: CUT.amber})} position={[0, 0.02, 0.07]}><boxGeometry args={[0.1, 0.08, 0.02]} /></mesh>
          </group>
        </group>
      </group>
    </>
  );
};

// ======================================================================= the warehouse: shelves of sealed messages; it all bursts
export const WarehouseNight: React.FC<{t: number; burst: number; enter?: boolean}> = ({t, burst, enter = false}) => {
  const m = useMemo(() => ({floor: toon('#0B3A40'), shelf: toon('#3A2A22'), wall: toon('#072A2F'), beam: toon('#1F2A2C'), ink: inkMat(), door: toon('#0F4A52'),
    shaft: new THREE.MeshBasicMaterial({map: glowTex(), color: '#6F8F8A', transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide})}), []);
  const AISLE = 14, LEN = 38;
  const camZ = enter ? 15 - 10 * smooth(t / 60) : 5 - 0.08 * t;
  const items: EnvPose[] = [];
  const seals: {p: THREE.Vector3; open: number; at: number}[] = [];
  for (let s = -1; s <= 1; s += 2) for (let r = 0; r < AISLE; r++) for (let lvl = 0; lvl < 3; lvl++) for (let k = 0; k < 3; k++) {
    const i = ((s + 1) * AISLE + r) * 9 + lvl * 3 + k;
    const z = 2 - r * (LEN / AISLE) - k * 0.85;
    const p = V(s * 2.15, 0.55 + lvl * 0.95, z);
    const at = burst > 0 ? burst + r * 0.35 + rnd(i, 921) * 3 : 1e9;
    const open = clamp01((t - at) / 5);
    const fly = open > 0.5 ? (t - at) * 0.13 : 0;
    items.push({p, rot: new THREE.Euler(-0.2, -s * Math.PI / 2, 0), s: 0.7, open, fly: Math.max(0, fly), flyDir: V(-s * 0.8, 0.6 + rnd(i, 922) * 0.5, 0.5).normalize()});
    seals.push({p: p.clone().add(V(-s * 0.06, -0.05, 0)), open, at});
  }
  const years = ['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018'];
  const doorOpen = enter ? smooth(t / 26) : 1;
  return (
    <>
      <CameraRig pos={V(0.12 * Math.sin(t / 25), 1.1, camZ)} at={V(0, 1.5, camZ - 10)} fov={58} />
      <ambientLight intensity={0.45} color="#6FA3A6" />
      <directionalLight position={[0, 20, 10]} intensity={0.6} color="#CFE7E2" />
      {[0, -12, -24].map((z) => <pointLight key={z} position={[0, 3.2, z]} intensity={20} distance={14} color={LAMP} />)}
      <mesh material={m.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -15]}><planeGeometry args={[12, 60]} /></mesh>
      <mesh material={m.wall} position={[0, 4, -38]}><planeGeometry args={[12, 8]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={m.wall} position={[s * 3.2, 4, -15]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[60, 8]} /></mesh>)}
      {[...Array(10)].map((_, k) => <mesh key={k} material={m.beam} position={[0, 3.6, 4 - k * 4.4]}><boxGeometry args={[6.4, 0.18, 0.18]} /></mesh>)}
      {/* light shafts from high windows */}
      {[0, 1, 2, 3, 4].map((k) => <mesh key={k} material={m.shaft} position={[-0.6 + (k % 2) * 1.2, 2.2, 2 - k * 8]} rotation={[0, 0, 0.35]}><planeGeometry args={[1.2, 6]} /></mesh>)}
      {[-1, 1].map((s) => [0, 1, 2].map((lvl) => <mesh key={`${s}${lvl}`} material={m.shelf} position={[s * 2.35, 0.2 + lvl * 0.95, -15]}><boxGeometry args={[0.6, 0.06, 40]} /></mesh>))}
      {years.map((y, k) => <Label key={y} text={y} p={[k % 2 ? 1.6 : -1.6, 3.05, 1 - k * 4.2]} w={1.1} bg="#E8F3EE" />)}
      <Envelopes items={items} />
      <GlowPoints n={seals.length} size={0.45} at={(i) => {
        const S = seals[i];
        const f = flash(t, S.at);
        if (S.open > 0.9 && f < 0.05) return null;
        return {p: S.p, c: new THREE.Color(CUT.amber).multiplyScalar(0.85).lerp(new THREE.Color('#FFFFFF'), f)};
      }} />
      {enter ? [-1, 1].map((s) => (
        <mesh key={s} material={m.door} position={[s * (1.6 + 1.6 * doorOpen), 2, 8.5]}><boxGeometry args={[3.2, 4.6, 0.2]} /></mesh>
      )) : null}
    </>
  );
};

// ======================================================================= payoff: new locks; one close-up with a crack
export const NewLockCrack: React.FC<{t: number; crack: number}> = ({t, crack}) => {
  const hero = TOWN.find((h) => h.street === 2 && h.side === 1 && h.z < 12)!;
  const k = smooth(t / 80);
  return (
    <>
      <CameraRig pos={hero.lock.clone().add(V(-3.0 + 0.5 * k, 0.45, 2.3 - 0.4 * k))} at={hero.lock.clone().add(V(0, 0.15, 0))} fov={40} />
      <NightLights amb={0.45} />
      <pointLight position={[hero.lock.x - 1.5, 2.4, hero.lock.z + 1]} intensity={8} distance={5} color={LAMP} />
      <Town lock={() => ({glow: 0.2, flash: 0, open: 1, next: 1})} t={t} windows={0.6} />
      <HeroLock p={[hero.lock.x - 0.06, hero.lock.y, hero.lock.z]} rotY={-Math.PI / 2} s={1.1} color={NEW_LOCK} crack={t >= crack ? smooth((t - crack) / 6) : 0} t={t} />
    </>
  );
};
export {CUT};
