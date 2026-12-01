// Ep06 look test (1 Dec 2026): the cold-open swarm. Real 3D (three.js inside Remotion) drawn to read as the Whyre
// 2D style: cel (toon) shading in three tones, ink outlines (inverted hull), flat colours from the house palette,
// amber reserved for the robots' eyes. Text is HTML on top (crisp type + colour emoji).
// Render: npx remotion render src/index.ts ep06-swarm-test out.mp4 --gl=angle
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {FONT} from '../Parts';

export const SWARM_TEST_FRAMES = 90;
const N = 700;
const W = 1080, H = 1920;
const INK = '#04191C';

// deterministic random
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- camera: slow push forward with a little drift (never still)
const camAt = (f: number) => {
  const t = f / SWARM_TEST_FRAMES;
  return {
    pos: new THREE.Vector3(0.6 * Math.sin(f / 40), 0.4 + 0.3 * Math.sin(f / 55), 14 - 2.2 * t),
    at: new THREE.Vector3(-2.5, 1.2, -20),
  };
};
const CameraRig: React.FC<{f: number}> = ({f}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const {pos, at} = camAt(f);
    camera.position.copy(pos);
    camera.lookAt(at);
    camera.updateProjectionMatrix();
  }, [f, camera]);
  return null;
};

// ---------- toon ramp (3 tones: shadow, mid, lit)
const useToonRamp = () =>
  useMemo(() => {
    const data = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
    const t = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    t.minFilter = THREE.NearestFilter;
    t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    return t;
  }, []);

// ---------- the swarm: a river of robots flowing from the far sun side past the camera
const A = new THREE.Vector3(-34, 16, -110); // source (far, top-left)
const B = new THREE.Vector3(16, -9, 16); // sink (behind camera, bottom-right)
const DIR = B.clone().sub(A).normalize();
const SIDE = new THREE.Vector3().crossVectors(DIR, new THREE.Vector3(0, 1, 0)).normalize();
const UP = new THREE.Vector3().crossVectors(SIDE, DIR).normalize();
const CROSS_FRAMES = 210; // frames for one robot to travel A -> B

const robotPose = (i: number, f: number) => {
  const u = (rnd(i, 1) + f / CROSS_FRAMES) % 1;
  const base = A.clone().lerp(B, u);
  // the river widens as it comes closer, and curls a little
  const spread = 2.5 + 11 * u;
  const ang = rnd(i, 2) * Math.PI * 2 + u * 2.2;
  const rad = Math.sqrt(rnd(i, 3)) * spread;
  const p = base
    .add(SIDE.clone().multiplyScalar(Math.cos(ang) * rad))
    .add(UP.clone().multiplyScalar(Math.sin(ang) * rad * 0.7));
  // roll each robot so its solar panels (local +Y normal) face the camera, then wobble
  const toCam = camAt(f).pos.clone().sub(p);
  const y = toCam.sub(DIR.clone().multiplyScalar(toCam.dot(DIR))).normalize();
  const z = DIR.clone().negate();
  const x = new THREE.Vector3().crossVectors(y, z).normalize();
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const bank = new THREE.Quaternion().setFromAxisAngle(DIR, 0.35 * Math.sin(f / 18 + i) + 0.6 * (rnd(i, 4) - 0.5));
  q.premultiply(bank);
  const s = 0.75 + 0.5 * rnd(i, 5);
  return {p, q, s, u};
};

// robot parts (local coords; robot faces -Z)
const PARTS = {
  body: new RoundedBoxGeometry(0.66, 0.52, 0.86, 3, 0.14),
  wing: (() => {
    // two panels either side of the body, with a gap for the yoke
    const l = new THREE.BoxGeometry(0.95, 0.05, 0.56); l.translate(-0.88, 0, 0.05);
    const r = new THREE.BoxGeometry(0.95, 0.05, 0.56); r.translate(0.88, 0, 0.05);
    const g = new THREE.BufferGeometry();
    const merge = (geos: THREE.BufferGeometry[]) => {
      const pos: number[] = [], nor: number[] = [], idx: number[] = [];
      let off = 0;
      for (const gg of geos) {
        const ng = gg.toNonIndexed();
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
    return merge([l, r]);
  })(),
  eye: new THREE.SphereGeometry(0.11, 12, 8),
  dish: new THREE.CylinderGeometry(0.26, 0.08, 0.12, 12),
};
PARTS.eye.translate(0, 0.05, -0.4);
PARTS.dish.rotateX(Math.PI / 2);
PARTS.dish.translate(0, 0.0, 0.46);

const Swarm: React.FC<{f: number}> = ({f}) => {
  const ramp = useToonRamp();
  const mats = useMemo(
    () => ({
      body: new THREE.MeshToonMaterial({color: CUT.bone, gradientMap: ramp}),
      wing: new THREE.MeshToonMaterial({color: '#3A9AA6', gradientMap: ramp}),
      dish: new THREE.MeshToonMaterial({color: CUT.sand, gradientMap: ramp}),
      eye: new THREE.MeshBasicMaterial({color: CUT.amber}),
      ink: new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide}),
    }),
    [ramp],
  );
  // outline hulls: slightly larger copies drawn back-faces only
  const hull = useMemo(
    () => ({
      body: PARTS.body.clone().scale(1.12, 1.14, 1.08),
      wing: PARTS.wing.clone().scale(1.04, 2.4, 1.14),
    }),
    [],
  );
  const refs = {
    body: React.useRef<THREE.InstancedMesh>(null),
    bodyInk: React.useRef<THREE.InstancedMesh>(null),
    wing: React.useRef<THREE.InstancedMesh>(null),
    wingInk: React.useRef<THREE.InstancedMesh>(null),
    eye: React.useRef<THREE.InstancedMesh>(null),
    dish: React.useRef<THREE.InstancedMesh>(null),
  };
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < N; i++) {
      const {p, q, s} = robotPose(i, f);
      m.compose(p, q, new THREE.Vector3(s, s, s));
      for (const r of Object.values(refs)) r.current?.setMatrixAt(i, m);
    }
    for (const r of Object.values(refs)) if (r.current) r.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={refs.bodyInk} args={[hull.body, mats.ink, N]} frustumCulled={false} />
      <instancedMesh ref={refs.body} args={[PARTS.body, mats.body, N]} frustumCulled={false} />
      <instancedMesh ref={refs.wingInk} args={[hull.wing, mats.ink, N]} frustumCulled={false} />
      <instancedMesh ref={refs.wing} args={[PARTS.wing, mats.wing, N]} frustumCulled={false} />
      <instancedMesh ref={refs.dish} args={[PARTS.dish, mats.dish, N]} frustumCulled={false} />
      <instancedMesh ref={refs.eye} args={[PARTS.eye, mats.eye, N]} frustumCulled={false} />
    </group>
  );
};

// ---------- ringed planet (lower left), sun glow (behind the swarm's source), stars
const Planet: React.FC<{f: number}> = ({f}) => {
  const ramp = useToonRamp();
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
    // radial UVs: u runs from the inner to the outer edge, so the stripes follow the ring
    const g = new THREE.RingGeometry(12.5, 18.5, 128, 1);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let k = 0; k < pos.count; k++) {
      const r = Math.hypot(pos.getX(k), pos.getY(k));
      uv.setXY(k, (r - 12.5) / 6, 0.5);
    }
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
        <meshToonMaterial map={tex} gradientMap={ramp} />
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

const SunGlow: React.FC = () => {
  const tex = useMemo(() => {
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
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <sprite position={[-46, 24, -150]} scale={[70, 70, 1]}>
      <spriteMaterial map={tex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
};

const Stars: React.FC = () => {
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < 2200; i++) {
      const th = rnd(i, 7) * Math.PI * 2, ph = Math.acos(2 * rnd(i, 8) - 1), r = 260;
      pts.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color={CUT.bone} size={1.1} sizeAttenuation={false} transparent opacity={0.7} />
    </points>
  );
};

// ---------- 2D layer
const sp = (f: number, cfg = {damping: 11, stiffness: 240}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));

const Overlay: React.FC<{f: number}> = ({f}) => {
  const t = sp(f + 8, {damping: 14, stiffness: 260}); // already on screen at frame 0
  const badge = sp(f - 14, {damping: 9, stiffness: 260});
  const pulse = 1 + 0.035 * Math.max(0, Math.sin((f - 30) / 6)) * (f > 30 ? 1 : 0);
  const shadow = `0 6px 0 ${CUT.scan}, 0 0 30px rgba(4,25,28,0.9)`;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 130, width: W, textAlign: 'center', transform: `scale(${0.9 + 0.1 * t})`, opacity: Math.min(1, t * 1.4)}}>
        <div style={{fontFamily: ANTON, fontSize: 230, lineHeight: 1, color: '#FFD27A', letterSpacing: 6, textShadow: shadow}}>WHAT IF</div>
        <div style={{fontFamily: ANTON, fontSize: 84, lineHeight: 1.05, color: CUT.bone, letterSpacing: 2, marginTop: 10, textShadow: shadow, paddingInline: 70}}>
          ROBOTS COLONISED THE SOLAR SYSTEM?
        </div>
      </div>
      {badge > 0.01 ? (
        <div style={{position: 'absolute', left: 0, width: W, top: 1210, display: 'flex', justifyContent: 'center'}}>
          <div
            style={{
              transform: `rotate(-5deg) scale(${(0.4 + 0.6 * badge) * pulse})`, opacity: Math.min(1, badge * 1.6),
              background: 'rgba(4,25,28,0.82)', border: `8px solid ${CUT.amber}`, borderRadius: 26, padding: '6px 46px 2px',
              display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
            }}
          >
            <span style={{fontFamily: ANTON, fontSize: 132, color: CUT.amber, letterSpacing: 4}}>No.6 =</span>
            <span style={{fontSize: 120, lineHeight: 1.2, fontFamily: '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'}}>🤯</span>
          </div>
        </div>
      ) : null}
      <div style={{position: 'absolute', bottom: 60, width: W, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: CUT.mid, opacity: 0.7}}>
        LOOK TEST · EP06
      </div>
    </AbsoluteFill>
  );
};

export const SwarmTest: React.FC = () => {
  const f = useCurrentFrame();
  const vign = interpolate(f, [0, 90], [0.55, 0.6], {easing: Easing.linear});
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 25%, #0B3A40 0%, ${CUT.page} 45%, #021012 100%)`}}>
      <ThreeCanvas width={W} height={H} camera={{fov: 50, near: 0.1, far: 500}} gl={{antialias: true}}>
        <CameraRig f={f} />
        <ambientLight intensity={0.35} color="#9FC7C2" />
        <directionalLight position={[-40, 25, -60]} intensity={2.2} color="#FFE2B0" />
        <directionalLight position={[20, 10, 30]} intensity={0.8} color="#BFE0DA" />
        <Stars />
        <SunGlow />
        <Planet f={f} />
        <Swarm f={f} />
      </ThreeCanvas>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(2,16,18,${vign}) 100%)`}} />
      <Overlay f={f} />
    </AbsoluteFill>
  );
};
