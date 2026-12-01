// Style lab, style 3 (v2 polish, 1 Dec 2026): bright low-poly 3D "toy diorama" with the Whyre amber as the signal.
// Same timeline and overlay as styles 1-2 (shared.tsx). Render with --gl=angle.
// v2: rounded phone (thin bezel, notch, glass sheen), studio environment light + soft shadows + baked contact shadows,
// glow sprites on the pulses, cable routed where the camera sees it, labels drawn as crisp 2D text pinned to 3D points,
// eased camera moves.
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, Easing, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {CUT} from '../brand';
import {lerp} from '../Parts';
import {AI_WORDS, barsT, MSG, Overlay, PIECES, pieceT, screenState, T} from './shared';

const AMBER = '#F2A007', AMBER_L = '#FFC94D', INK = '#163238', FONT = 'IBM Plex Sans', ANTON = 'Anton';
type V3 = [number, number, number];
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const inOut = Easing.inOut(Easing.cubic);

// ---------- camera
const FOV = 38;
const CAM = {
  A: {pos: [0.5, 1.55, 6.9] as V3, at: [0.5, 1.0, 0] as V3},
  C: {pos: [0, 1.3, 4.8] as V3, at: [0, 0.88, 0] as V3},
  D: {pos: [-2.4, 7.4, 9.6] as V3, at: [1.0, -0.6, -4.2] as V3},
};
const camAt = (f: number) => {
  const bc = lerp(f, T.B, T.B + 40, 0, 1, inOut);
  const d = lerp(f, T.D - 6, T.D + 54, 0, 1, inOut);
  let pos = mix(CAM.A.pos, CAM.C.pos, bc), at = mix(CAM.A.at, CAM.C.at, bc);
  pos = mix(pos, CAM.D.pos, d); at = mix(at, CAM.D.at, d);
  const drift = 0.05 * Math.sin(f / 45), rise = 0.03 * Math.sin(f / 60);
  return {pos: [pos[0] + drift, pos[1] + rise, pos[2]] as V3, at};
};
const CameraRig: React.FC<{f: number}> = ({f}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const {pos, at} = camAt(f);
    camera.position.set(...pos);
    camera.lookAt(...at);
    camera.updateProjectionMatrix();
  }, [f, camera]);
  return null;
};
// project a world point to the 1080x1920 frame with the same camera (for crisp 2D labels)
const projCam = new THREE.PerspectiveCamera(FOV, 1080 / 1920, 0.1, 80);
const project = (f: number, p: V3): [number, number] => {
  const {pos, at} = camAt(f);
  projCam.position.set(...pos); projCam.lookAt(...at); projCam.updateMatrixWorld(); projCam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(projCam);
  return [((v.x + 1) / 2) * 1080, ((1 - v.y) / 2) * 1920];
};

// studio light: a soft room environment for reflections and fill
const Env: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as THREE.Scene & {environmentIntensity: number}).environmentIntensity = 0.55;
  }, [gl, scene]);
  return null;
};

// ---------- canvas textures
const useCanvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, redraw = true) => {
  const {canvas, tex} = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return {canvas: c, tex: t};
  }, [w, h]);
  const drawn = React.useRef(false);
  if (redraw || !drawn.current) {
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);
    draw(ctx);
    tex.needsUpdate = true;
    drawn.current = true;
  }
  return tex;
};
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
};
const radial = (c: CanvasRenderingContext2D, s: number, stops: [number, string][]) => {
  const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(0, 0, s, s);
};
// soft baked contact shadow (a dark radial blob lying on a surface)
const ContactShadow: React.FC<{pos: V3; w: number; d: number; o?: number}> = ({pos, w, d, o = 0.5}) => {
  const tex = useCanvasTex(128, 128, (c) => radial(c, 128, [[0, 'rgba(20,30,30,1)'], [0.45, 'rgba(20,30,30,0.55)'], [1, 'rgba(20,30,30,0)']]), false);
  return <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, d]} /><meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} /></mesh>;
};
const RBox: React.FC<{size: V3; r: number; color: string; pos?: V3; rot?: V3; rough?: number; metal?: number; cast?: boolean}> = ({size, r, color, pos = [0, 0, 0], rot = [0, 0, 0], rough = 0.7, metal = 0, cast = true}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 4, r), [size[0], size[1], size[2], r]);
  return <mesh geometry={geo} position={pos} rotation={rot} castShadow={cast} receiveShadow><meshStandardMaterial color={color} roughness={rough} metalness={metal} /></mesh>;
};

// ---------- phone: 71.5 x 147 mm proportions, thin bezel, rounded corners, notch, glass sheen, on a little stand
const PHONE = {w: 0.76, h: 1.56, d: 0.075, lean: 0.4, z: 0.3};
const Phone: React.FC<{f: number}> = ({f}) => {
  const st = screenState(f);
  const tex = useCanvasTex(620, 1280, (c) => {
    rr(c, 0, 0, 620, 1280, 78, '#FFFFFF');
    rr(c, 240, 26, 140, 40, 20, '#0E1416'); // notch
    c.fillStyle = '#5B7479'; c.font = `700 40px "${FONT}"`; c.textAlign = 'center'; c.fillText('ChatGPT', 310, 130);
    c.fillStyle = '#E1E7EA'; c.fillRect(50, 160, 520, 3);
    if (st.showUser || st.sentBack < 1) {
      const y = 260 + (1070 - 260) * st.sentBack;
      c.globalAlpha = st.showUser ? 1 : 1 - st.sentBack;
      rr(c, 190, y, 380, 150, 42, AMBER);
      c.fillStyle = '#FFFFFF'; c.font = `600 42px "${FONT}"`; c.fillText('How do planes', 380, y + 64); c.fillText('stay up?', 380, y + 118);
      c.globalAlpha = 1;
    }
    if (st.typed > 0) {
      rr(c, 50, 470, 420, 200, 42, '#EEF2F3');
      const words = AI_WORDS.slice(0, st.typed);
      const blink = Math.floor(f / 8) % 2 ? ' ▍' : '';
      c.fillStyle = INK; c.font = `600 42px "${FONT}"`; c.textAlign = 'left';
      c.fillText(words.slice(0, 3).join(' ') + (st.typed <= 3 ? blink : ''), 88, 552);
      if (st.typed > 3) c.fillText(words.slice(3).join(' ') + blink, 88, 610);
    }
    rr(c, 40, 1140, 420, 100, 50, '#F1F4F5');
    c.textAlign = 'left'; c.font = `500 36px "${FONT}"`; c.fillStyle = st.inputText ? INK : '#9AABB0';
    c.fillText(st.inputText ? MSG.slice(0, 15) + '…' : 'Message', 82, 1203);
    c.beginPath(); c.arc(530, 1190, 50, 0, Math.PI * 2); c.fillStyle = AMBER; c.fill();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(530, 1218); c.lineTo(530, 1162); c.moveTo(508, 1184); c.lineTo(530, 1162); c.lineTo(552, 1184); c.stroke();
    if (st.tap > 0) { c.globalAlpha = st.tap; c.strokeStyle = AMBER; c.lineWidth = 10; c.beginPath(); c.arc(530, 1190, 50 + 110 * (1 - st.tap), 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
  });
  const body = useMemo(() => new RoundedBoxGeometry(PHONE.w, PHONE.h, PHONE.d, 6, 0.032), []);
  const y = (PHONE.h / 2) * Math.cos(PHONE.lean) + 0.03;
  const sw = PHONE.w - 0.04, sh = PHONE.h - 0.04;
  return (
    <group position={[0, y, PHONE.z]} rotation={[-PHONE.lean, 0, 0]}>
      <mesh geometry={body} castShadow receiveShadow><meshStandardMaterial color="#20292D" roughness={0.3} metalness={0.65} /></mesh>
      <mesh position={[0, 0, PHONE.d / 2 + 0.0015]}><planeGeometry args={[sw, sh]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
      <mesh position={[0, 0, PHONE.d / 2 + 0.003]}><planeGeometry args={[sw, sh]} /><meshPhysicalMaterial transparent opacity={0.12} roughness={0.05} metalness={0} clearcoat={1} color="#ffffff" depthWrite={false} /></mesh>
      <RBox size={[0.014, 0.16, 0.03]} r={0.006} color="#2C373C" pos={[PHONE.w / 2 + 0.004, 0.32, 0]} metal={0.6} rough={0.35} />
      {/* stand */}
      <RBox size={[0.46, 0.05, 0.62]} r={0.02} color="#D9E1E4" pos={[0, -0.42, -0.36]} rot={[1.0, 0, 0]} />
      <RBox size={[0.5, 0.06, 0.14]} r={0.025} color="#D9E1E4" pos={[0, -PHONE.h / 2 + 0.02, 0.09]} />
    </group>
  );
};
const onScreen = (x: number, y: number): V3 => {
  const yc = (PHONE.h / 2) * Math.cos(PHONE.lean) + 0.03;
  return [x, yc + y * Math.cos(PHONE.lean) + 0.05 * Math.sin(PHONE.lean), PHONE.z - y * Math.sin(PHONE.lean) + 0.05 * Math.cos(PHONE.lean)];
};

// ---------- word-piece tiles and light pulses
const Tile: React.FC<{text: string; pos: V3; s: number; rot: number}> = ({text, pos, s, rot}) => {
  const tex = useCanvasTex(360, 220, (c) => {
    rr(c, 0, 0, 360, 220, 46, '#FFFFFF');
    c.strokeStyle = AMBER; c.lineWidth = 10; c.beginPath(); c.roundRect(5, 5, 350, 210, 42); c.stroke();
    c.fillStyle = INK; c.font = `700 ${text.length > 4 ? 78 : 92}px "${FONT}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 180, 116);
  }, false);
  const geo = useMemo(() => new RoundedBoxGeometry(0.34, 0.21, 0.06, 4, 0.025), []);
  return (
    <group position={pos} scale={s} rotation={[-0.14, 0, rot]}>
      <mesh geometry={geo} castShadow><meshStandardMaterial color="#F5F1E8" roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.0305]}><planeGeometry args={[0.33, 0.2]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
    </group>
  );
};
const Pulse: React.FC<{pos: V3; r: number; o?: number}> = ({pos, r, o = 1}) => {
  const glow = useCanvasTex(128, 128, (c) => radial(c, 128, [[0, 'rgba(255,214,120,1)'], [0.25, 'rgba(255,176,32,0.75)'], [1, 'rgba(255,176,32,0)']]), false);
  return (
    <group position={pos}>
      <mesh><sphereGeometry args={[r, 24, 16]} /><meshBasicMaterial color="#FFE3A0" transparent opacity={o} toneMapped={false} /></mesh>
      <sprite scale={[r * 7, r * 7, 1]}><spriteMaterial map={glow} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
      <pointLight color={AMBER} intensity={1.6 * o} distance={2.2} decay={1.5} />
    </group>
  );
};

// ---------- the world
// cable: from the phone's port, over the front of the table, down the right side, across the grass to the data centre
const CABLE = new THREE.CatmullRomCurve3([
  [0, 0.04, 0.42], [0.3, 0.02, 0.85], [1.1, 0.02, 1.1], [2.0, 0.0, 1.2], [2.12, -0.3, 1.25], [2.2, -1.44, 1.35], [2.9, -1.44, 0.4], [3.0, -1.44, -2.6], [2.5, -1.44, -6.2], [2.0, -1.3, -7.95],
].map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'catmullrom', 0.35);
const BLD = {x: 1.9, z: -9.3, w: 2.6, h: 3.8};
const Building: React.FC<{lit: number}> = ({lit}) => {
  const tex = useCanvasTex(512, 768, (c) => {
    c.fillStyle = '#E3E8EB'; c.fillRect(0, 0, 512, 768);
    c.fillStyle = '#B4C0C6'; c.fillRect(0, 0, 512, 40);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
      const on = ((i * 7 + j * 13) % 5) < 2 + lit * 3;
      rr(c, 40 + i * 116, 84 + j * 84, 84, 52, 10, on ? '#FFD27A' : '#93C9E6');
    }
  });
  const geo = useMemo(() => new RoundedBoxGeometry(BLD.w, BLD.h, BLD.w, 4, 0.08), []);
  return (
    <group position={[BLD.x, -1.5 + BLD.h / 2, BLD.z]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.12 + 0.4 * lit} roughness={0.75} />
      </mesh>
      <RBox size={[0.7, 0.35, 0.7]} r={0.05} color="#C9D2D6" pos={[-0.6, BLD.h / 2 + 0.17, -0.4]} />
      <RBox size={[0.5, 0.28, 0.9]} r={0.05} color="#C9D2D6" pos={[0.55, BLD.h / 2 + 0.14, 0.3]} />
    </group>
  );
};
const Tree: React.FC<{pos: V3; s?: number}> = ({pos, s = 1}) => (
  <group position={pos} scale={s}>
    <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.08, 0.12, 0.9, 8]} /><meshStandardMaterial color="#7A5A3A" roughness={0.9} /></mesh>
    <mesh position={[0, 1.2, 0]} castShadow><icosahedronGeometry args={[0.7, 0]} /><meshStandardMaterial color="#5FAE55" flatShading roughness={0.9} /></mesh>
    <mesh position={[0.25, 1.55, 0.1]} castShadow><icosahedronGeometry args={[0.42, 0]} /><meshStandardMaterial color="#6DBB5E" flatShading roughness={0.9} /></mesh>
  </group>
);
const World: React.FC<{f: number}> = ({f}) => {
  const cableP = lerp(f, T.D - 2, T.D + 30, 0, 1);
  const cableGeo = useMemo(() => new THREE.TubeGeometry(CABLE, 220, 0.04, 12, false), []);
  const road = useCanvasTex(64, 512, (c) => { c.fillStyle = '#B9C2C6'; c.fillRect(0, 0, 64, 512); c.fillStyle = '#F4F6F7'; for (let y = 10; y < 512; y += 64) c.fillRect(28, y, 8, 34); }, false);
  return (
    <group>
      <RBox size={[11, 0.6, 18]} r={0.25} color="#8CC56A" pos={[1, -1.8, -4.5]} rough={1} cast={false} />
      <mesh position={[1, -1.493, -5.0]} rotation={[-Math.PI / 2, 0, Math.PI / 2 + 0.12]} receiveShadow><planeGeometry args={[1.4, 11]} /><meshStandardMaterial map={road} roughness={1} /></mesh>
      <mesh position={[0.3, -1.495, 0.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[5.2, 4.2]} /><meshStandardMaterial color="#E9D7B9" roughness={1} /></mesh>
      <ContactShadow pos={[0.3, -1.49, 0.1]} w={4.6} d={3.4} o={0.35} />
      {/* table */}
      <RBox size={[3.6, 0.14, 2.5]} r={0.05} color="#D99D60" pos={[0.3, -0.07, 0]} rough={0.65} />
      {[[-1.3, -1.0], [1.9, -1.0], [-1.3, 1.0], [1.9, 1.0]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.82, z]} castShadow><cylinderGeometry args={[0.065, 0.05, 1.36, 10]} /><meshStandardMaterial color="#B97C45" roughness={0.7} /></mesh>
      ))}
      <ContactShadow pos={[0, 0.002, 0.1]} w={1.2} d={0.9} o={0.45} />
      {/* a mug and a plant so it reads as a kitchen table */}
      <group position={[-1.0, 0, -0.45]}>
        <mesh position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.17, 0.15, 0.32, 28]} /><meshStandardMaterial color="#FFFFFF" roughness={0.35} /></mesh>
        <mesh position={[0.19, 0.17, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><torusGeometry args={[0.08, 0.025, 10, 20]} /><meshStandardMaterial color="#FFFFFF" roughness={0.35} /></mesh>
        <ContactShadow pos={[0, 0.002, 0]} w={0.55} d={0.55} o={0.4} />
      </group>
      <group position={[2.3, 0, -0.75]}>
        <mesh position={[0, 0.13, 0]} castShadow><cylinderGeometry args={[0.2, 0.15, 0.26, 24]} /><meshStandardMaterial color="#C8643C" roughness={0.8} /></mesh>
        <mesh position={[0, 0.46, 0]} castShadow><icosahedronGeometry args={[0.32, 0]} /><meshStandardMaterial color="#5FAE55" flatShading /></mesh>
        <ContactShadow pos={[0, 0.002, 0]} w={0.6} d={0.6} o={0.4} />
      </group>
      <Tree pos={[-3.3, -1.5, -3.6]} /><Tree pos={[4.7, -1.5, -6.2]} s={1.15} /><Tree pos={[-2.6, -1.5, -9.8]} s={1.2} /><Tree pos={[4.4, -1.5, -11]} />
      {[[-3.6, -0.2], [4.6, -2.6], [-1.2, -6.6]].map(([x, z], i) => (
        <mesh key={i} position={[x, -1.3, z]} castShadow><icosahedronGeometry args={[0.32, 0]} /><meshStandardMaterial color="#68B65A" flatShading /></mesh>
      ))}
      <Building lit={lerp(f, T.D + 80, T.END, 0, 1)} />
      <ContactShadow pos={[BLD.x, -1.49, BLD.z]} w={4} d={4} o={0.4} />
      {cableP > 0 ? (
        <mesh geometry={cableGeo} castShadow>
          <meshStandardMaterial color="#2F3A40" roughness={0.45} metalness={0.2} />
        </mesh>
      ) : null}
    </group>
  );
};

const BAR = {big: [0.85, -0.45] as [number, number], small: [1.45, -0.45] as [number, number]};
const barH = (f: number) => {
  const {grow, out} = barsT(f);
  const sink = 1 - out;
  return {big: 1.85 * grow * sink, small: 0.54 * lerp(f, 40, 80, 0, 1) * sink, sink};
};
const Bars: React.FC<{f: number}> = ({f}) => {
  const {grow, out} = barsT(f);
  if (grow <= 0 || out >= 1) return null;
  const {big, small} = barH(f);
  return (
    <group>
      {big > 0.02 ? <RBox size={[0.46, big, 0.46]} r={0.04} color={AMBER} pos={[BAR.big[0], big / 2, BAR.big[1]]} rough={0.45} /> : null}
      {small > 0.02 ? <RBox size={[0.46, small, 0.46]} r={0.04} color="#C9D2D6" pos={[BAR.small[0], small / 2, BAR.small[1]]} /> : null}
    </group>
  );
};

const Pieces: React.FC<{f: number}> = ({f}) => {
  const start = onScreen(-0.08, -0.6);
  return (
    <>
      {PIECES.map((p, i) => {
        const {rise, ride} = pieceT(f, i);
        if (rise <= 0 || ride >= 1) return null;
        const row: V3 = [-0.66 + i * 0.265, 1.66 - (i % 2) * 0.1, 0.6];
        if (ride <= 0) {
          const pos = mix(start, row, rise);
          pos[1] += Math.sin(rise * Math.PI) * 0.35;
          return <Tile key={i} text={p.trim()} pos={pos} s={0.28 + 0.5 * rise} rot={(1 - rise) * (i % 2 ? 0.3 : -0.3)} />;
        }
        const shrink = lerp(ride, 0, 0.18, 0, 1);
        const along = lerp(ride, 0.12, 1, 0, 1, (t) => t * t * (3 - 2 * t));
        const entry = CABLE.getPointAt(0);
        const pos: V3 = along > 0 ? (CABLE.getPointAt(along).toArray() as V3) : mix(row, [entry.x, entry.y, entry.z], shrink);
        if (shrink < 0.5) return <Tile key={i} text={p.trim()} pos={pos} s={0.78 * (1 - shrink)} rot={0} />;
        return <Pulse key={i} pos={[pos[0], pos[1] + 0.05, pos[2]]} r={0.06 + 0.07 * lerp(f, T.D, T.D + 40, 0, 1)} />;
      })}
    </>
  );
};

// ---------- crisp 2D labels pinned to 3D points
const Labels: React.FC<{f: number}> = ({f}) => {
  const {grow, out} = barsT(f);
  const {big, small, sink} = barH(f);
  const items: React.ReactNode[] = [];
  const tag = (key: string, p: [number, number], title: string, sub: string, col: string, o: number) => {
    if (o <= 0.01) return;
    items.push(
      <g key={key} transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
        <text y={-44} textAnchor="middle" fontFamily={ANTON} fontSize={58} fill={col} stroke="#FFFFFF" strokeWidth={10} paintOrder="stroke">{title}</text>
        <text y={-8} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={27} fill={INK} stroke="#FFFFFF" strokeWidth={8} paintOrder="stroke">{sub}</text>
      </g>,
    );
  };
  if (grow > 0 && out < 1) {
    tag('big', project(f, [BAR.big[0], big + 0.05, BAR.big[1]]), '1 WORD', '10,000,000,000+ sums', '#C47F00', sink * lerp(f, 40, 52, 0, 1));
    tag('small', project(f, [BAR.small[0], small + 0.05, BAR.small[1]]), 'YOUR LIFE', '≈2,500,000,000', INK, sink * lerp(f, 56, 68, 0, 1));
  }
  const bo = lerp(f, T.D + 20, T.D + 40, 0, 1);
  if (bo > 0) {
    const p = project(f, [BLD.x, -1.5 + BLD.h + 0.5, BLD.z + BLD.w / 2]);
    tag('dc', [p[0], Math.max(p[1], 400)], 'DATA CENTRE', '', INK, bo);
  }
  return <AbsoluteFill><svg width={1080} height={1920}>{items}</svg></AbsoluteFill>;
};

export const StyleDiorama: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#CFE8F5'}}>
      <ThreeCanvas width={1080} height={1920} shadows="soft" camera={{fov: FOV, near: 0.1, far: 80, position: CAM.A.pos}} gl={{antialias: true}}>
        <CameraRig f={f} />
        <Env />
        <color attach="background" args={['#CFE8F5']} />
        <fog attach="fog" args={['#CFE8F5', lerp(f, T.D - 6, T.D + 40, 7, 13), lerp(f, T.D - 6, T.D + 40, 11.5, 32)]} />
        <hemisphereLight args={['#EAF6FF', '#86BF6A', 0.55]} />
        <directionalLight position={[5, 9, 6]} intensity={2.4} color="#FFF0D8" castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6}
          shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-14} shadow-bias={-0.0004} shadow-normalBias={0.02} />
        <World f={f} />
        <Phone f={f} />
        <Bars f={f} />
        <Pieces f={f} />
      </ThreeCanvas>
      <Labels f={f} />
      <Overlay />
    </AbsoluteFill>
  );
};
void CUT;
