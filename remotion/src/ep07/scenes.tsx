// Ep07 3D scenes, each a pure function of its local frame t (children of a ThreeCanvas).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CUT} from '../brand';
import {CameraRig, clamp01, inkMat, rnd, smooth, toon, V} from '../ep06/kit3d';
import {DayLights, doorOf, Envelopes, EnvPose, House, Label, Padlock, Parcel, ShopSign, STREET, Street} from './world';

const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);

// ======================================================================= cold open: a wall of envelopes bursting open
// Already bursting on frame 0 (centre first, rippling outward), letters flying at the camera.
export const EnvelopeBurst: React.FC<{t: number; speed?: number; push?: number}> = ({t, speed = 1}) => {
  // frame 0: tight on the centre envelope as it bursts, letters flying past the lens; then pull back to reveal the wall
  const COLS = 11, ROWS = 17;
  const items: EnvPose[] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c;
    const x = (c - (COLS - 1) / 2) * 1.12 + (r % 2 ? 0.28 : 0) - 0.14, y = (r - (ROWS - 1) / 2) * 0.74;
    const d = Math.hypot(x, y * 1.2);
    const at = -5 + d * 3.6 / speed + 2.5 * rnd(i, 901); // the centre is mid-burst on frame 0
    const age = t - at;
    const open = clamp01(age / 6);
    const fly = age > 3 ? (age - 3) * (d < 0.8 ? 0.13 : 0.1) * (0.8 + 0.4 * rnd(i, 902)) : 0;
    items.push({p: V(x, y, -0.3 * rnd(i, 903)), rot: new THREE.Euler(0.05 * (rnd(i, 904) - 0.5), 0.1 * (rnd(i, 905) - 0.5), 0.1 * (rnd(i, 906) - 0.5)),
      open, fly, flyDir: V(x * 0.08 + (rnd(i, 907) - 0.5) * 0.6, 0.15 + 0.35 * rnd(i, 908), 1).normalize()});
  }
  const k = smooth(t / 100);
  const z = 2.4 + 8.4 * k * k * (3 - 2 * k) / 1.0;
  return (
    <>
      <CameraRig pos={V(0.15 * Math.sin(t / 20), 0.05, z)} at={V(0, 0.05 * k, 0)} fov={50} />
      <DayLights />
      <Envelopes items={items} />
    </>
  );
};

// ======================================================================= the town: padlocks spring open in a wave down the street
export const TownLocks: React.FC<{t: number; at: number; cam?: 'street' | 'door'}> = ({t, at}) => {
  const open = (h: House) => clamp01((t - at - (6 - h.z) * 0.9 - 2 * rnd(h.k, h.side + 10)) / 8);
  const k = smooth(t / 90);
  return (
    <>
      <CameraRig pos={V(-0.2 + 0.4 * k, 1.35, 4.6 - 1.2 * k)} at={V(3.0, 0.95, -3.2)} fov={50} />
      <DayLights />
      <Street lockOpen={open} />
    </>
  );
};

// ======================================================================= updates: sealed parcels land on every doorstep, open to poison
export const ParcelDrop: React.FC<{t: number; forge: number}> = ({t, forge}) => {
  const k = smooth(t / 260);
  return (
    <>
      <CameraRig pos={V(0.2 + 0.3 * k, 1.5, 4.0 - 2.2 * k)} at={V(2.9, 0.5, -2.8 - 2 * k)} fov={50} />
      <DayLights />
      <Street lockOpen={() => 1} />
      {STREET.map((h, i) => {
        const land = clamp01((t - 4 - i * 2.2) / 10);
        const door = doorOf(h);
        const p: [number, number, number] = [door.x - h.side * 0.75, 3.5 * (1 - land) * (1 - land), door.z + 0.75];
        const open = clamp01((t - forge - (6 - h.z) * 0.6) / 14);
        return <Parcel key={i} p={p} s={1.5} rotY={-h.side * 0.5} open={open} t={t} />;
      })}
    </>
  );
};

// ======================================================================= money: tills flip to CASH ONLY, then a vault of wallets swings open
export const MoneyStops: React.FC<{t: number; off: number; crypto: number}> = ({t, off, crypto}) => {
  const vault = t >= crypto - 14;
  if (!vault) {
    const k = smooth(t / Math.max(1, crypto - 14));
    return (
      <>
        <CameraRig pos={V(0.3 + 0.3 * k, 1.6, 3.8 - 1.6 * k)} at={V(3.0, 1.5, -2.6 - 1.5 * k)} fov={48} />
        <DayLights />
        <Street locks={false} />
        {STREET.map((h, i) => (
          <ShopSign key={i} p={[h.x - h.side * 1.03, 1.6, h.z]} rotY={-h.side * Math.PI / 2} s={1.25} flip={clamp01((t - off - (6 - h.z) * 0.5) / 8)} />
        ))}
      </>
    );
  }
  return <Vault t={t - (crypto - 14)} />;
};
const Vault: React.FC<{t: number}> = ({t}) => {
  const m = useMemo(() => ({steel: toon('#8FB3AD'), dark: toon('#0F4A52'), ink: inkMat(), wallet: toon('#7A5236'), coin: toon('#F2B544'), wall: toon('#E3D3B5')}), []);
  const swing = 1.7 * smooth((t - 8) / 16);
  const coins = [...Array(70)].map((_, i) => {
    const age = t - 16 - i * 0.35;
    if (age < 0) return null;
    const d = V((rnd(i, 911) - 0.5) * 1.2, 0.5 + rnd(i, 912) * 0.8, 1).normalize();
    const p = V(0, 0, 0.4).add(d.multiplyScalar(age * 0.22)).add(V(0, -0.006 * age * age, 0));
    return <mesh key={i} material={m.coin} position={p} rotation={[age * 0.3 + i, i, 0]}><cylinderGeometry args={[0.12, 0.12, 0.03, 16]} /></mesh>;
  });
  return (
    <>
      <CameraRig pos={V(0.4, 0.4, 5.2 - 0.01 * t)} at={V(0, 0.1, 0)} fov={50} />
      <DayLights />
      <mesh material={m.wall} position={[0, 0, -0.3]}><planeGeometry args={[20, 20]} /></mesh>
      {/* vault interior: shelves of wallets */}
      <mesh material={m.dark} position={[0, 0, -0.25]}><circleGeometry args={[1.55, 48]} /></mesh>
      {[...Array(12)].map((_, i) => (
        <mesh key={i} material={m.wallet} position={[-0.8 + (i % 4) * 0.55, 0.55 - Math.floor(i / 4) * 0.55, -0.1]}><boxGeometry args={[0.4, 0.28, 0.1]} /></mesh>
      ))}
      {/* the door, hinged on the left */}
      <group position={[-1.55, 0, 0]} rotation={[0, -swing, 0]}>
        <group position={[1.55, 0, 0.12]}>
          <mesh material={m.ink} rotation={[Math.PI / 2, 0, 0]} scale={[1.04, 1, 1.04]}><cylinderGeometry args={[1.55, 1.55, 0.26, 48]} /></mesh>
          <mesh material={m.steel} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.5, 1.5, 0.28, 48]} /></mesh>
          <Padlock p={[0, 0, 0.2]} s={1.4} open={smooth((t - 2) / 8)} />
        </group>
      </group>
      {coins}
    </>
  );
};

// ======================================================================= paper: a courier's case cuffed to the wrist, down the empty street
export const Courier: React.FC<{t: number}> = ({t}) => {
  const m = useMemo(() => ({sleeve: toon('#24343A'), hand: toon('#E8C9A8'), case_: toon('#5A3E2B'), metal: toon('#C9D6D3'), ink: inkMat(), paper: toon('#FFF6E6')}), []);
  const z = 4 - 0.055 * t;
  const bob = 0.05 * Math.abs(Math.sin(t / 5));
  const swingA = 0.12 * Math.sin(t / 5);
  return (
    <>
      <CameraRig pos={V(1.4, 1.1, z + 3.0)} at={V(0.2, 0.75, z - 0.5)} fov={46} />
      <DayLights key_={1.7} />
      <Street lockOpen={() => 1} />
      <group position={[0.3, 1.05 + bob, z]} rotation={[swingA, 0, 0]}>
        {/* sleeve from above frame, hand, cuff, chain, case */}
        <mesh material={m.ink} position={[0, 0.55, 0]} scale={1.08}><cylinderGeometry args={[0.13, 0.11, 1.1, 14]} /></mesh>
        <mesh material={m.sleeve} position={[0, 0.55, 0]}><cylinderGeometry args={[0.13, 0.11, 1.1, 14]} /></mesh>
        <mesh material={m.hand} position={[0, -0.04, 0]}><sphereGeometry args={[0.11, 16, 12]} /></mesh>
        <mesh material={m.metal} position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.13, 0.025, 8, 20]} /></mesh>
        {[0, 1, 2].map((k) => (
          <mesh key={k} material={m.metal} position={[0, -0.05 - k * 0.08, 0.06]} rotation={[k % 2 ? Math.PI / 2 : 0, 0, 0]}><torusGeometry args={[0.035, 0.012, 6, 12]} /></mesh>
        ))}
        <group position={[0, -0.55, 0.05]}>
          <mesh material={m.ink} scale={[1.05, 1.06, 1.15]}><boxGeometry args={[0.7, 0.5, 0.16]} /></mesh>
          <mesh material={m.case_}><boxGeometry args={[0.7, 0.5, 0.16]} /></mesh>
          <mesh material={m.metal} position={[0, 0.29, 0]}><torusGeometry args={[0.09, 0.02, 6, 16, Math.PI]} /></mesh>
          <mesh material={m.paper} position={[0.18, 0.05, 0.085]}><planeGeometry args={[0.2, 0.14]} /></mesh>
        </group>
      </group>
    </>
  );
};

// ======================================================================= the warehouse of recorded messages; it all bursts open
// t: local frame; enter: frames 0..enterLen fly through the doors; burst: frame when everything opens.
export const Warehouse: React.FC<{t: number; burst: number; enter?: boolean}> = ({t, burst, enter = false}) => {
  const m = useMemo(() => ({floor: toon('#D8C7A0'), shelf: toon('#7A5236'), wall: toon('#E3D3B5'), beam: toon('#C98B5E'), ink: inkMat(), door: toon('#0F4A52')}), []);
  const AISLE = 14, LEN = 38;
  const camZ = enter ? 14 - 9 * smooth(t / 70) : 5 - 0.09 * t;
  const items: EnvPose[] = [];
  for (let s = -1; s <= 1; s += 2) for (let r = 0; r < AISLE; r++) for (let lvl = 0; lvl < 3; lvl++) for (let k = 0; k < 3; k++) {
    const i = ((s + 1) * AISLE + r) * 9 + lvl * 3 + k;
    const z = 2 - r * (LEN / AISLE) - k * 0.85;
    const p = V(s * 2.15, 0.55 + lvl * 0.95, z);
    const open = burst > 0 ? clamp01((t - burst - r * 0.4 - rnd(i, 921) * 4) / 6) : 0;
    const fly = open > 0.5 ? (t - burst - r * 0.4) * 0.12 : 0;
    items.push({p, rot: new THREE.Euler(-0.2, -s * Math.PI / 2, 0), s: 0.7, open, fly: Math.max(0, fly), flyDir: V(-s * 0.8, 0.6 + rnd(i, 922) * 0.5, 0.5).normalize()});
  }
  const years = ['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018'];
  return (
    <>
      <CameraRig pos={V(0.15 * Math.sin(t / 25), 1.55, camZ)} at={V(0, 1.2, camZ - 10)} fov={56} />
      <ambientLight intensity={0.8} color="#FFF1DC" />
      <directionalLight position={[0, 20, 10]} intensity={1.4} color="#FFE7C0" />
      <mesh material={m.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -15]}><planeGeometry args={[12, 60]} /></mesh>
      <mesh material={m.wall} position={[0, 4, -38]}><planeGeometry args={[12, 8]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={m.wall} position={[s * 3.2, 4, -15]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[60, 8]} /></mesh>)}
      {[...Array(10)].map((_, k) => <mesh key={k} material={m.beam} position={[0, 3.6, 4 - k * 4.4]}><boxGeometry args={[6.4, 0.18, 0.18]} /></mesh>)}
      {[-1, 1].map((s) => [0, 1, 2].map((lvl) => (
        <mesh key={`${s}${lvl}`} material={m.shelf} position={[s * 2.35, 0.2 + lvl * 0.95, -15]}><boxGeometry args={[0.6, 0.06, 40]} /></mesh>
      )))}
      {years.map((y, k) => <Label key={y} text={y} p={[k % 2 ? 1.6 : -1.6, 3.05, 1 - k * 4.2]} w={1.1} />)}
      <Envelopes items={items} />
      {enter ? [-1, 1].map((s) => (
        <mesh key={s} material={m.door} position={[s * (1.6 + 1.5 * smooth(t / 30)), 2, 8]}><boxGeometry args={[3.2, 4.4, 0.2]} /></mesh>
      )) : null}
    </>
  );
};

// ======================================================================= payoff: new locks go on; one has a hairline crack
export const NewLocks: React.FC<{t: number; change: number; crack: number}> = ({t, change, crack}) => {
  const close = smooth((t - crack + 6) / 16);
  const target = STREET[4];
  const door = doorOf(target).add(V(-target.side * 0.5, 0, 0));
  const pos = lerpV(V(-0.2, 1.4, 4.6), door.clone().add(V(-target.side * 2.6, 0.35, 2.2)), close);
  const at = lerpV(V(3.0, 0.95, -3.2), door.clone().add(V(0, 0.15, 0)), close);
  return (
    <>
      <CameraRig pos={pos} at={at} fov={50 - 10 * close} />
      <DayLights />
      <Street newLocks={(h) => clamp01((t - change - (6 - h.z) * 0.7) / 10) * 2} crackOn={t >= crack ? 4 : -1} t={t} />
    </>
  );
};
export {CUT};
