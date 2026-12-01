// Ep06 3D scenes. Each is a pure function of its local frame t, so blocks and cold-open flashes reuse them.
// Children of a <ThreeCanvas>. Units: Earth radius 5.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {CUT} from '../brand';
import {CameraRig, clamp01, Dots, inkMat, Lights, orient, Pose, RockPose, Rocks, Robots, rnd, smooth, Stars, toon, ToonPlanet, V} from './kit3d';

const lerpV = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);
const unitRnd = (i: number, k: number) => {
  const th = rnd(i, k) * Math.PI * 2, z = 2 * rnd(i, k + 1) - 1, s = Math.sqrt(1 - z * z);
  return V(s * Math.cos(th), z, s * Math.sin(th));
};

// ======================================================================= shot 1: a robot lands on a rock, mines, builds, copies
export const LANDING = {land: 24, mine: 53, build: 76, copy: [95, 104, 110]};
const HERO_ROCK = new THREE.Euler(0.3, 0.6, 0.1);
// camera sits at azimuth ~0.6 (the +x +z side), above the rock, so the panels and eyes face it
const SPOTS = [V(0, 2.95, 0.2), V(2.3, 2.35, 1.2), V(-1.7, 2.3, 1.7), V(0.7, 2.1, 2.5)];
const STRUTS = [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]];
export const RockLanding: React.FC<{t: number; beats?: typeof LANDING}> = ({t, beats = LANDING}) => {
  const ang = 0.5 + t * 0.0035;
  const cam = V(11.5 * Math.sin(ang), 7.2 - 0.006 * t, 11.5 * Math.cos(ang));
  const land = smooth(t / beats.land);
  const bounce = t > beats.land ? 0.08 * Math.exp(-(t - beats.land) / 5) * Math.sin((t - beats.land) / 2) : 0;
  const face = (p: THREE.Vector3, turn: number) => {
    const d = V(cam.x - p.x, 0, cam.z - p.z).normalize();
    return d.applyAxisAngle(V(0, 1, 0), turn);
  };
  const pose = (i: number): Pose => {
    if (i === 0) {
      const p = SPOTS[0].clone().add(V(0, 7 * (1 - land) + bounce, 0));
      return {p, q: orient(face(p, 0.75), V(0, 1, 0), 0.25 * (1 - land)), s: 1.3};
    }
    const at = beats.copy[i - 1];
    if (t < at) return null;
    const k = clamp01((t - at) / 10);
    const pop = 1 + 0.3 * Math.sin(Math.PI * k) * (1 - k);
    const p = lerpV(SPOTS[1], SPOTS[i], i === 1 ? 0 : smooth((t - at) / 10)).add(V(0, 0.15 * Math.sin((t - at) / 9), 0));
    return {p, q: orient(face(p, -0.5 + 0.45 * i), V(0, 1, 0)), s: 1.15 * smooth(k * 1.4) * pop};
  };
  // mining sparks spray out from under the hero robot's nose
  const sparks = (i: number) => {
    const born = beats.mine + i * 0.35;
    const age = t - born;
    if (age < 0 || age > 12 || born > beats.build + 6) return null;
    const d = V(rnd(i, 41) - 0.5, 0.6 + 0.8 * rnd(i, 42), rnd(i, 43) - 0.5).normalize();
    const nose = SPOTS[0].clone().add(face(SPOTS[0], 0.75).multiplyScalar(0.55)).add(V(0, -0.3, 0));
    return nose.add(d.multiplyScalar(age * 0.13)).add(V(0, -0.004 * age * age, 0));
  };
  // build: four struts and a top frame rise where the first copy will appear, then drop away
  const grow = smooth((t - beats.build) / 12), gone = smooth((t - beats.copy[0] - 2) / 8);
  const mats = useMemo(() => ({frame: toon(CUT.sand), ink: inkMat()}), []);
  const h = 1.3 * grow;
  return (
    <>
      <CameraRig pos={cam} at={V(0.4, 2.2, 0.8)} fov={42} />
      <Lights keyPos={[-20, 40, 30]} />
      <Stars />
      <Rocks n={1} pose={() => ({p: V(0, 0, 0), r: HERO_ROCK, s: 3.1})} color="#B9A887" />
      <Rocks n={9} pose={(i) => ({p: V(-16 + 30 * rnd(i, 51), -8 + 6 * rnd(i, 52), -30 + 12 * rnd(i, 53)), r: new THREE.Euler(i, t * 0.004 * (i % 3), i * 2), s: 0.5 + 1.4 * rnd(i, 54)})} color="#A39478" />
      <Robots n={4} pose={pose} />
      <Dots n={70} at={sparks} color="#FFE2B0" size={9} />
      {grow > 0.01 && gone < 0.99 ? (
        <group position={[SPOTS[1].x, SPOTS[1].y - 0.55, SPOTS[1].z]} scale={[1 - 0.3 * gone, 1 - gone, 1 - 0.3 * gone]}>
          {STRUTS.map(([x, z], k) => (
            <group key={k} position={[x, h / 2, z]}>
              <mesh material={mats.ink} scale={[1.6, 1.04, 1.6]}><boxGeometry args={[0.09, Math.max(0.01, h), 0.09]} /></mesh>
              <mesh material={mats.frame}><boxGeometry args={[0.09, Math.max(0.01, h), 0.09]} /></mesh>
            </group>
          ))}
          {grow > 0.9 ? (
            <group position={[0, h, 0]}>
              <mesh material={mats.ink} scale={[1.06, 1.8, 1.06]}><boxGeometry args={[1.2, 0.08, 1.2]} /></mesh>
              <mesh material={mats.frame}><boxGeometry args={[1.2, 0.08, 1.2]} /></mesh>
            </group>
          ) : null}
        </group>
      ) : null}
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
