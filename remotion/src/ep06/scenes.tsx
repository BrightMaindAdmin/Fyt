// Ep06 3D scenes. Each is a pure function of its local frame t, so blocks and cold-open flashes reuse them.
// Children of a <ThreeCanvas>. Units: Earth radius 5.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CUT} from '../brand';
import {CameraRig, clamp01, Dots, inkMat, Lights, orient, Pose, RockPose, Rocks, ROBOT, Robots, rnd, smooth, Stars, toon, ToonPlanet, V} from './kit3d';

const lerpV = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);
const unitRnd = (i: number, k: number) => {
  const th = rnd(i, k) * Math.PI * 2, z = 2 * rnd(i, k + 1) - 1, s = Math.sqrt(1 - z * z);
  return V(s * Math.cos(th), z, s * Math.sin(th));
};

// ======================================================================= shot 1: land, mine, build a copy, then 2 → 4 → 8 → 16
// land: thrusters + dust ring. mine: a drill spins into the rock and ore arcs into a pile beside the robot.
// build: the pile shrinks while a new robot assembles from it (body, panels unfold, dish). copy: its eye lights amber.
// themselves: every robot copies itself in generations and they fan out while the camera pulls back.
export const LANDING = {land: 22, mine: 53, build: 76, copy: 95, themselves: 104};
const HERO_ROCK = new THREE.Euler(0.3, 0.6, 0.1);
const HERO = V(0, 2.95, 0.2); // resting spot on the rock's top
// camera azimuth is ~0.55 rad, so screen-right on the rock is roughly +x, -z
const PILE = V(2.1, 2.3, -0.75); // where ore lands and the copy is built (screen right of the hero)
const DRILL = V(0.35, 2.5, 0.0); // drill tip on the rock surface, under the hero
const RIGHT = V(Math.cos(0.55), 0, -Math.sin(0.55));
const GEN_GAP = 8;

// one robot drawn from separate parts so it can be assembled: body, wings (unfold), dish, eye (0 = off, 1 = amber)
const RobotParts: React.FC<{p: THREE.Vector3; q: THREE.Quaternion; s: number; body?: number; wings?: number; dish?: number; eye?: number; drill?: number; drillSpin?: number; flame?: number}> = ({
  p, q, s, body = 1, wings = 1, dish = 1, eye = 1, drill = 0, drillSpin = 0, flame = 0,
}) => {
  const m = useMemo(() => ({body: toon(CUT.bone), wing: toon('#3A9AA6'), dish: toon(CUT.sand), metal: toon('#8FB3AD'), ink: inkMat(),
    eye: new THREE.MeshBasicMaterial({color: CUT.amber}), flame: new THREE.MeshBasicMaterial({color: '#FFE2B0'})}), []);
  m.eye.color.set('#1D3438').lerp(new THREE.Color(CUT.amber), eye);
  const b = Math.max(0.001, body), w = Math.max(0.001, wings), d = Math.max(0.001, dish);
  return (
    <group position={p} quaternion={q} scale={s}>
      <group scale={[b, b, b]} position={[0, -0.26 * (1 - b), 0]}>
        <mesh geometry={ROBOT.bodyHull} material={m.ink} />
        <mesh geometry={ROBOT.body} material={m.body} />
        <mesh geometry={ROBOT.eye} material={m.eye} />
      </group>
      {wings > 0.01 ? (
        <group scale={[w, 1, 0.4 + 0.6 * w]}>
          <mesh geometry={ROBOT.wingHull} material={m.ink} />
          <mesh geometry={ROBOT.wing} material={m.wing} />
        </group>
      ) : null}
      {dish > 0.01 ? <group scale={[d, d, d]}><mesh geometry={ROBOT.dish} material={m.dish} /></group> : null}
      {drill > 0.01 ? (
        <group position={[0, -0.3 - 0.25 * drill, -0.15]} rotation={[0, drillSpin, 0]} scale={[1, drill, 1]}>
          <mesh material={m.ink} rotation={[Math.PI, 0, 0]} scale={1.15}><coneGeometry args={[0.17, 0.6, 6]} /></mesh>
          <mesh material={m.metal} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.17, 0.6, 6]} /></mesh>
        </group>
      ) : null}
      {flame > 0.01 ? [-0.22, 0.22].map((x) => (
        <mesh key={x} material={m.flame} position={[x, -0.42 - 0.2 * flame, 0.1]} rotation={[Math.PI, 0, 0]} scale={[1, flame, 1]}>
          <coneGeometry args={[0.09, 0.45, 8]} />
        </mesh>
      )) : null}
    </group>
  );
};

export const RockLanding: React.FC<{t: number; beats?: typeof LANDING}> = ({t, beats = LANDING}) => {
  const {land, mine, build, copy, themselves} = beats;
  // camera: close 3/4 view from above, pulling back once the copying starts
  const pull = smooth((t - copy + 6) / 34);
  const ang = 0.55 + t * 0.003;
  // high 3/4 view looking down on the rock: panels face the camera, copies bloom around the rock
  const dist = 12.5 + 14 * pull;
  const cam = V(dist * Math.sin(ang), 12 + 14 * pull, dist * Math.cos(ang));
  const look = lerpV(V(0.6, 2.9, -0.1), V(0.3, 2.2, 0.0), pull);
  const toCam = (p: THREE.Vector3, turn: number) => V(cam.x - p.x, 0, cam.z - p.z).normalize().applyAxisAngle(V(0, 1, 0), turn);

  // the two founders lift off when the copying starts
  const lift = V(0, 1.6 * smooth((t - themselves + 2) / 18), 0);
  const landK = smooth(t / land);
  const bounce = t > land ? 0.08 * Math.exp(-(t - land) / 5) * Math.sin((t - land) / 2) : 0;
  const mining = t >= mine - 6 && t < build + 4;
  const heroP = HERO.clone().add(V(0, 6.5 * (1 - landK) + bounce + (mining ? 0.03 * Math.sin(t * 1.9) : 0), 0)).add(lift);
  const heroQ = orient(toCam(HERO, 0.9), V(0, 1, 0), 0.25 * (1 - landK));
  const copyP = PILE.clone().add(V(0, 0.25, 0)).add(lift.clone().multiplyScalar(1.2));
  const copyQ = orient(toCam(PILE, -0.7), V(0, 1, 0));

  // ore: chunks arc from the drill tip to the pile, sit there, and are used up as the copy is built
  const ORE = 34;
  const ore = (i: number): RockPose => {
    const born = mine + i * ((build - mine) / ORE);
    const u = clamp01((t - born) / 11);
    if (t < born) return null;
    const rest = PILE.clone().add(V((rnd(i, 61) - 0.5) * 0.9, 0.12 * rnd(i, 62) - 0.2, (rnd(i, 63) - 0.5) * 0.9));
    const p = lerpV(DRILL, rest, u).add(V(0, 0.9 * Math.sin(Math.PI * u), 0)).add(RIGHT.clone().multiplyScalar(0.5 * Math.sin(Math.PI * u)));
    const used = smooth((t - build - (i / ORE) * 12) / 6);
    return {p, r: new THREE.Euler(i + t * 0.15 * (1 - u), i * 2, 0), s: (0.19 + 0.1 * rnd(i, 64)) * (1 - used)};
  };
  // dust ring on touchdown
  const dust = (i: number) => {
    const age = t - land;
    if (age < 0 || age > 16) return null;
    const a = (i / 48) * Math.PI * 2;
    return HERO.clone().add(V(Math.cos(a), 0, Math.sin(a)).multiplyScalar(0.4 + age * 0.09)).add(V(0, -0.45 + 0.01 * age, 0));
  };
  // generations: robot k (2..15) is born from parent k - 2^floor(log2 k) at themselves + gen*GEN_GAP
  const genOf = (k: number) => Math.floor(Math.log2(k));
  const posCache = new Map<number, THREE.Vector3>();
  const posOf = (k: number): THREE.Vector3 => {
    if (k === 0) return heroP;
    if (k === 1) return copyP;
    if (posCache.has(k)) return posCache.get(k)!;
    const g = genOf(k), parent = k - 2 ** g, born = themselves + (g - 1) * GEN_GAP;
    const pp = posOf(parent);
    // bloom: each child launches from its parent and settles on its generation's ring around the rock
    // (gen 1 close, gen 3 widest), spaced by the golden angle so the flower stays even
    const a = k * 2.39996 + 0.4;
    const R = 2.4 + 1.35 * g + 0.03 * Math.max(0, t - born - 10);
    const ring = V(Math.cos(a) * R, 3.2 + 0.45 * g + 0.5 * rnd(k, 72), Math.sin(a) * R);
    const p = lerpV(pp, ring, smooth((t - born) / 11));
    posCache.set(k, p);
    return p;
  };
  const kids = (i: number): Pose => {
    const k = i + 2;
    const g = genOf(k), born = themselves + (g - 1) * GEN_GAP;
    if (t < born) return null;
    const age = t - born;
    const pop = 1 + 0.35 * Math.sin(Math.PI * clamp01(age / 8)) * (1 - clamp01(age / 8));
    const p = posOf(k);
    const parent = posOf(k - 2 ** g);
    return {p, q: orient(p.clone().setY(0).add(V(0.01, 0, 0)).add(p.clone().sub(parent).setY(0).multiplyScalar(0.3)), V(0, 1, 0)), s: 0.95 * smooth(age / 6) * pop, eye: clamp01((age - 4) / 4)};
  };
  // copy #1: assembled from the pile between build and copy, eye lights at copy
  const bk = (a: number, b: number) => smooth((t - build - a) / b);
  const copyPop = t >= copy ? 1 + 0.18 * Math.sin(Math.PI * clamp01((t - copy) / 8)) * (1 - clamp01((t - copy) / 8)) : 1;
  return (
    <>
      <CameraRig pos={cam} at={look} fov={42} />
      <Lights keyPos={[-20, 40, 30]} />
      <Stars />
      <Rocks n={1} pose={() => ({p: V(0, 0, 0), r: HERO_ROCK, s: 3.1})} color="#B9A887" />
      <Rocks n={12} pose={(i) => ({p: V(-18 + 34 * rnd(i, 51), -9 + 8 * rnd(i, 52), -34 + 16 * rnd(i, 53)), r: new THREE.Euler(i, t * 0.004 * (i % 3), i * 2), s: 0.5 + 1.4 * rnd(i, 54)})} color="#A39478" />
      <Rocks n={ORE} pose={ore} color="#D9B25E" />
      <Dots n={48} at={dust} color={CUT.sand} size={7} opacity={0.8} />
      <RobotParts p={heroP} q={heroQ} s={1.3} eye={1} flame={t < land ? 1 - 0.5 * landK : 0}
        drill={mining ? smooth((t - mine + 6) / 6) * (1 - smooth((t - build) / 4)) : 0} drillSpin={t * 0.9} />
      {t >= build ? (
        <RobotParts p={copyP} q={copyQ} s={1.2 * copyPop} body={bk(0, 7)} wings={bk(6, 9)} dish={bk(11, 5)} eye={clamp01((t - copy) / 3)} />
      ) : null}
      <Robots n={14} pose={kids} />
    </>
  );
};

// ======================================================================= shot 2: night sky with trains of moving lights
// camera at the origin looking up; the rooftop is drawn in 2D on top (Rooftop).
export const NightSky: React.FC<{t: number; dense?: number}> = ({t, dense = 1}) => {
  const pitch = 0.3 + 0.0016 * t;
  const at = V(0.05 * Math.sin(t / 60), Math.sin(pitch), -Math.cos(pitch));
  const trains = 9, per = 22;
  const C = useMemo(() => [...Array(trains)].map((_, k) => {
    const c = V(-0.55 + 1.1 * rnd(k, 61), 0.3 + 0.75 * rnd(k, 62), -1).normalize().multiplyScalar(200);
    const a = -0.5 + rnd(k, 63) * 1.0 + (k % 2 ? Math.PI : 0);
    return {c, d: V(Math.cos(a), 0.45 * Math.sin(a), 0).normalize(), t0: 6 + k * 8 * (1 / dense), speed: 1.3 + 0.6 * rnd(k, 64)};
  }), [dense]);
  const train = (i: number) => {
    const k = Math.floor(i / per), j = i % per;
    const T = C[k];
    if (t < T.t0) return null;
    return T.c.clone().add(T.d.clone().multiplyScalar(T.speed * (t - T.t0) - j * 3.6 - 70));
  };
  const loose = (i: number) => {
    if (t < 40 + i * 0.15 / dense) return null;
    const c = V(-0.7 + 1.4 * rnd(i, 71), 0.1 + 1.1 * rnd(i, 72), -1).normalize().multiplyScalar(200);
    const a = rnd(i, 73) * Math.PI * 2;
    return c.add(V(Math.cos(a), Math.sin(a), 0).multiplyScalar((0.5 + 0.7 * rnd(i, 74)) * (t - 40)));
  };
  return (
    <>
      <CameraRig pos={V(0, 0, 0)} at={at} fov={62} />
      <Stars n={3600} r={250} size={1.6} opacity={0.85} />
      <Dots n={trains * per} at={train} color="#FFF1D2" size={8} />
      <Dots n={340} at={loose} color="#FFF1D2" size={6.5} />
    </>
  );
};

// ======================================================================= Earth with a shell of orbiting robots and debris
type Orbit = {u: THREE.Vector3; w: THREE.Vector3; r: number; th: number; om: number};
const orbitsOf = (n: number, k: number, r0: number, r1: number): Orbit[] => [...Array(n)].map((_, i) => {
  const nrm = unitRnd(i, k);
  const u = new THREE.Vector3().crossVectors(nrm, Math.abs(nrm.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)).normalize();
  const w = new THREE.Vector3().crossVectors(nrm, u).normalize();
  const r = r0 + (r1 - r0) * rnd(i, k + 5);
  return {u, w, r, th: rnd(i, k + 6) * Math.PI * 2, om: 0.012 * Math.pow(6 / r, 1.5)};
});
const onOrbit = (o: Orbit, t: number) => {
  const a = o.th + o.om * t;
  return o.u.clone().multiplyScalar(Math.cos(a) * o.r).add(o.w.clone().multiplyScalar(Math.sin(a) * o.r));
};
const ORB_DOTS = orbitsOf(5000, 80, 5.6, 7.4);
const ORB_ROBOTS = orbitsOf(90, 90, 5.9, 7.2);
const ORB_DUST = orbitsOf(6000, 100, 5.7, 7.0);

const ShellRobots: React.FC<{t: number; n?: number; s?: number}> = ({t, n = 90, s = 0.2}) => (
  <Robots n={n} pose={(i) => {
    const o = ORB_ROBOTS[i];
    const p = onOrbit(o, t);
    const ahead = onOrbit(o, t + 1).sub(p);
    return {p, q: orient(ahead, p.clone().normalize()), s};
  }} />
);

// shot 4: crowded orbit shell; at `forever` it snaps denser
export const OrbitShell: React.FC<{t: number; forever: number}> = ({t, forever}) => {
  const k = smooth(t / 92);
  const cam = lerpV(V(-2, 5, 36), V(-1, 3.5, 29), k);
  const snap = t >= forever ? 1 : 0;
  const pulse = t >= forever ? Math.exp(-(t - forever) / 6) : 0;
  const nDots = 2200 + 2800 * snap;
  return (
    <>
      <CameraRig pos={cam} at={lerpV(V(0, 0, 0), V(1.6, 0.6, 0), k)} fov={46} />
      <Lights keyPos={[-40, 25, 30]} />
      <Stars />
      <ToonPlanet kind="earth" r={5} spin={0.6 + t * 0.002} />
      <Dots n={5000} at={(i) => (i < nDots ? onOrbit(ORB_DOTS[i], t) : null)} color={CUT.bone} size={3.4 + 3 * pulse} opacity={0.95} />
      <ShellRobots t={t} n={snap ? 90 : 55} s={0.3} />
    </>
  );
};

// shot 5: one crash, a cascade, then a rocket that can't get through
export const CASCADE = {crash: 13, more: 93, rocket: 139, through: 164};
export const Cascade: React.FC<{t: number; beats?: typeof CASCADE}> = ({t, beats = CASCADE}) => {
  // place the first crash somewhere the camera can see: rotate P0 toward +z/+y
  const p0 = useMemo(() => V(2.2, 3.4, 5.3).normalize().multiplyScalar(6.6), []);
  const tang = useMemo(() => new THREE.Vector3().crossVectors(p0, V(0, 1, 0)).normalize(), [p0]);
  const bursts = useMemo(() => {
    const b: {at: number; p: THREE.Vector3}[] = [{at: beats.crash, p: p0}];
    [0, 5, 11, 17, 24].forEach((dt, k) => {
      const q = p0.clone().applyAxisAngle(unitRnd(k, 120), 0.35 + 0.3 * rnd(k, 121)).normalize().multiplyScalar(6.3 + 0.6 * rnd(k, 122));
      b.push({at: beats.more + dt, p: q});
    });
    return b;
  }, [p0, beats]);
  const rocketDir = useMemo(() => V(0.28, 0.95, 0.12).normalize(), []);
  const rocketR = (tt: number) => 5.05 + 2.3 * Math.pow(clamp01((tt - beats.rocket) / (beats.through - beats.rocket)), 1.25);
  const rocketGone = t >= beats.through;
  const allBursts = rocketGone ? [...bursts, {at: beats.through, p: rocketDir.clone().multiplyScalar(rocketR(beats.through))}] : bursts;

  const shardsPer = 46;
  const shard = (i: number): RockPose => {
    const b = allBursts[Math.floor(i / shardsPer)];
    if (!b || t < b.at) return null;
    const age = t - b.at;
    const v = unitRnd(i, 130).multiplyScalar(0.035 + 0.07 * rnd(i, 133));
    return {p: b.p.clone().add(v.multiplyScalar(age)), r: new THREE.Euler(i + age * 0.2, i * 2 + age * 0.13, 0), s: (0.05 + 0.09 * rnd(i, 134)) * Math.min(1, age / 2 + 0.3)};
  };
  // the crashing pair
  const pair = (i: number): Pose => {
    if (i > 1 || t >= beats.crash) return null;
    const sgn = i ? 1 : -1;
    const p = p0.clone().add(tang.clone().multiplyScalar(sgn * 0.12 * (beats.crash - t)));
    return {p, q: orient(tang.clone().multiplyScalar(-sgn), p0), s: 0.34};
  };
  const flash = Math.max(0, ...allBursts.map((b) => (t >= b.at ? Math.exp(-(t - b.at) / 3) : 0)));
  const dustN = Math.round(6000 * smooth((t - beats.crash - 10) / 130));
  // camera: close on the first crash, then pull back wide for the cascade and the rocket
  const pull = smooth((t - 55) / 70);
  const near = p0.clone().add(V(-1.2, 0.6, 4.6));
  const cam = lerpV(near, V(1.5, 4.5, 20.5), pull).add(V(0.15 * Math.sin(t / 20), 0.1 * Math.sin(t / 27), 0));
  const at = lerpV(p0, V(0.6, 1.6, 0), pull);
  const rk = t >= beats.rocket && !rocketGone ? rocketDir.clone().multiplyScalar(rocketR(t)) : null;
  return (
    <>
      <CameraRig pos={cam} at={at} fov={46} />
      <Lights keyPos={[-40, 25, 30]} />
      <Stars />
      <ToonPlanet kind="earth" r={5} spin={0.6 + (92 + t) * 0.002} />
      <Dots n={5000} at={(i) => onOrbit(ORB_DOTS[i], 92 + t)} color={CUT.bone} size={2.4} opacity={0.75} />
      <Dots n={6000} at={(i) => (i < dustN ? onOrbit(ORB_DUST[i], t) : null)} color="#A9BBB6" size={2.2} opacity={0.9} />
      <ShellRobots t={92 + t} />
      <Robots n={2} pose={pair} />
      <Rocks n={shardsPer * 7} pose={shard} color="#B8C4C0" />
      {flash > 0.02 ? <pointLight position={allBursts[allBursts.length - 1].p} intensity={30 * flash} distance={6} color="#FFE2B0" /> : null}
      {rk ? <Rocket pos={rk} dir={rocketDir} t={t} s={2.3} /> : null}
    </>
  );
};

export const Rocket: React.FC<{pos: THREE.Vector3; dir: THREE.Vector3; t: number; s?: number}> = ({pos, dir, t, s = 1}) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()), [dir]);
  const mats = useMemo(() => ({body: toon(CUT.bone), fin: toon('#3A9AA6'), nose: toon(CUT.sand), flame: new THREE.MeshBasicMaterial({color: '#FFE2B0'}), ink: inkMat()}), []);
  const flick = 1 + 0.15 * Math.sin(t * 1.7);
  return (
    <group position={pos} quaternion={q} scale={s * 0.55}>
      <mesh material={mats.ink} scale={1.12}><cylinderGeometry args={[0.32, 0.32, 1.5, 16]} /></mesh>
      <mesh material={mats.body}><cylinderGeometry args={[0.32, 0.32, 1.5, 16]} /></mesh>
      <mesh material={mats.ink} position={[0, 1.08, 0]} scale={1.12}><coneGeometry args={[0.32, 0.7, 16]} /></mesh>
      <mesh material={mats.nose} position={[0, 1.08, 0]}><coneGeometry args={[0.32, 0.7, 16]} /></mesh>
      {[0, 1, 2].map((k) => (
        <mesh key={k} material={mats.fin} position={[0.38 * Math.cos((k * 2 * Math.PI) / 3), -0.6, 0.38 * Math.sin((k * 2 * Math.PI) / 3)]} rotation={[0, (-k * 2 * Math.PI) / 3, 0]}>
          <boxGeometry args={[0.32, 0.45, 0.06]} />
        </mesh>
      ))}
      <mesh material={mats.flame} position={[0, -1.15 * flick, 0]} rotation={[Math.PI, 0, 0]} scale={[1, flick, 1]}><coneGeometry args={[0.24, 0.8, 12]} /></mesh>
    </group>
  );
};

// ======================================================================= Mercury being taken apart
export const MercuryPeel: React.FC<{t: number; rate?: number}> = ({t, rate = 1}) => {
  const ang = 0.3 + t * 0.003;
  const cam = V(23 * Math.sin(ang), 3, 23 * Math.cos(ang));
  const N = 160;
  const d = (i: number) => {
    const u = unitRnd(i, 150);
    return u.z < -0.2 ? u.setZ(-u.z) : u; // keep the activity on the camera side
  };
  const lift = (i: number) => 3 + i * 0.7 / rate;
  const chunk = (i: number): RockPose => {
    const age = t - lift(i);
    if (age < 0) return null;
    const dir = d(i);
    const side = new THREE.Vector3().crossVectors(dir, V(0, 1, 0)).normalize();
    const p = dir.clone().multiplyScalar(5.1 + 0.045 * age).add(side.multiplyScalar(0.03 * age));
    return {p, r: new THREE.Euler(i + age * 0.05, i * 3, age * 0.04), s: 0.38 + 0.25 * rnd(i, 155)};
  };
  const carry = (i: number): Pose => {
    const c = chunk(i * 3);
    if (!c) return null;
    const dir = d(i * 3);
    return {p: c.p.clone().add(dir.clone().multiplyScalar(0.5)), q: orient(dir, V(0, 1, 0)), s: 0.42};
  };
  return (
    <>
      <CameraRig pos={cam} at={V(0, 0.3, 0)} fov={44} />
      <Lights keyPos={[-30, 20, 40]} />
      <Stars />
      <ToonPlanet kind="mercury" r={5} spin={t * 0.001} tilt={0.1} />
      <Rocks n={N} pose={chunk} color="#9C978D" />
      <Robots n={Math.ceil(N / 3)} pose={carry} />
    </>
  );
};
