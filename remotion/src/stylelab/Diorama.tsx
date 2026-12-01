// Style lab, style 3: bright low-poly 3D "toy diorama" (the look most of the 30 Nov breakout videos share), with the
// Whyre amber kept as the signal. Same timeline and overlay as styles 1-2 (shared.tsx). Render with --gl=angle.
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {lerp} from '../Parts';
import {AI_WORDS, barsT, MSG, Overlay, PIECES, pieceT, screenState, T} from './shared';

const AMBER = '#F2A007', AMBER_L = '#FFC94D', INK = '#163238', FONT = 'IBM Plex Sans', ANTON = 'Anton';
type V3 = [number, number, number];
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------- camera keys
const CAM = {
  A: {pos: [0.5, 1.6, 6.7] as V3, at: [0.5, 1.0, 0] as V3},
  C: {pos: [0, 1.3, 4.7] as V3, at: [0, 0.88, 0] as V3},
  D: {pos: [-1.7, 8.6, 10.2] as V3, at: [1.0, -0.4, -4.6] as V3},
};
const camAt = (f: number) => {
  const bc = lerp(f, T.B, T.B + 34, 0, 1);
  const d = lerp(f, T.D - 4, T.D + 48, 0, 1);
  let pos = mix(CAM.A.pos, CAM.C.pos, bc), at = mix(CAM.A.at, CAM.C.at, bc);
  pos = mix(pos, CAM.D.pos, d); at = mix(at, CAM.D.at, d);
  const drift = 0.04 * Math.sin(f / 40);
  return {pos: [pos[0] + drift, pos[1], pos[2]] as V3, at};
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

// ---------- canvas textures (redrawn every frame; cheap at these sizes)
const useCanvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const {canvas, tex} = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return {canvas: c, tex: t};
  }, [w, h]);
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  draw(ctx);
  tex.needsUpdate = true;
  return tex;
};
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) => {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
};

// ---------- phone (propped on a little stand, leaning back), screen drawn like styles 1-2
const PHONE = {w: 0.8, h: 1.6, d: 0.07, lean: 0.42};
const Phone: React.FC<{f: number}> = ({f}) => {
  const st = screenState(f);
  const tex = useCanvasTex(600, 1200, (c) => {
    rr(c, 0, 0, 600, 1200, 60, '#FFFFFF');
    c.fillStyle = '#5B7479'; c.font = `700 40px "${FONT}"`; c.textAlign = 'center'; c.fillText('ChatGPT', 300, 90);
    c.fillStyle = '#D5DDE0'; c.fillRect(50, 120, 500, 3);
    if (st.showUser || st.sentBack < 1) {
      const y = 230 + (950 - 230) * st.sentBack;
      c.globalAlpha = st.showUser ? 1 : 1 - st.sentBack;
      rr(c, 170, y, 380, 150, 40, AMBER);
      c.fillStyle = '#FFFFFF'; c.font = `600 42px "${FONT}"`; c.fillText('How do planes', 360, y + 64); c.fillText('stay up?', 360, y + 118);
      c.globalAlpha = 1;
    }
    if (st.typed > 0) {
      rr(c, 50, 440, 400, 200, 40, '#EEF2F3');
      const words = AI_WORDS.slice(0, st.typed);
      c.fillStyle = INK; c.font = `600 42px "${FONT}"`; c.textAlign = 'left';
      c.fillText(words.slice(0, 3).join(' ') + (st.typed <= 3 && Math.floor(f / 8) % 2 ? ' ▍' : ''), 85, 520);
      if (st.typed > 3) c.fillText(words.slice(3).join(' ') + (Math.floor(f / 8) % 2 ? ' ▍' : ''), 85, 578);
    }
    rr(c, 40, 1050, 400, 100, 50, '#F1F4F5');
    c.textAlign = 'left'; c.font = `500 36px "${FONT}"`; c.fillStyle = st.inputText ? INK : '#9AABB0';
    c.fillText(st.inputText ? MSG.slice(0, 15) + '…' : 'Message', 80, 1113);
    c.beginPath(); c.arc(510, 1100, 50, 0, Math.PI * 2); c.fillStyle = AMBER; c.fill();
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(510, 1128); c.lineTo(510, 1072); c.moveTo(488, 1094); c.lineTo(510, 1072); c.lineTo(532, 1094); c.stroke();
    if (st.tap > 0) { c.globalAlpha = st.tap; c.strokeStyle = AMBER; c.lineWidth = 10; c.beginPath(); c.arc(510, 1100, 50 + 110 * (1 - st.tap), 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
  });
  const y = (PHONE.h / 2) * Math.cos(PHONE.lean) + 0.02;
  return (
    <group position={[0, y, 0.25]} rotation={[-PHONE.lean, 0, 0]}>
      <mesh castShadow receiveShadow><boxGeometry args={[PHONE.w, PHONE.h, PHONE.d]} /><meshStandardMaterial color="#1C2427" roughness={0.45} metalness={0.3} /></mesh>
      <mesh position={[0, 0, PHONE.d / 2 + 0.002]}><planeGeometry args={[PHONE.w - 0.07, PHONE.h - 0.09]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, -0.35, -0.32]} rotation={[0.9, 0, 0]} castShadow><boxGeometry args={[0.5, 0.06, 0.8]} /><meshStandardMaterial color="#C9D2D6" /></mesh>
    </group>
  );
};
// a point on the phone's screen (local x, y on the screen plane) in world space
const onScreen = (x: number, y: number): V3 => {
  const yc = (PHONE.h / 2) * Math.cos(PHONE.lean) + 0.02;
  return [x, yc + y * Math.cos(PHONE.lean) + 0.04 * Math.sin(PHONE.lean), 0.25 - y * Math.sin(PHONE.lean) + 0.04 * Math.cos(PHONE.lean)];
};

// ---------- a camera-facing text card
const Label: React.FC<{pos: V3; face: V3; w: number; h: number; lines: [string, string, number][]; o?: number}> = ({pos, face, w, h, lines, o = 1}) => {
  const tex = useCanvasTex(Math.round(w * 400), Math.round(h * 400), (c) => {
    c.textAlign = 'center';
    let y = 0;
    for (const [t, col, size] of lines) { y += size * 1.1; c.fillStyle = col; c.font = size > 60 ? `${size}px "${ANTON}"` : `700 ${size}px "${FONT}"`; c.fillText(t, w * 200, y); }
  });
  const ref = React.useRef<THREE.Mesh>(null);
  useLayoutEffect(() => { ref.current?.lookAt(...face); });
  return <mesh ref={ref} position={pos}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false} /></mesh>;
};

// ---------- word-piece tiles
const Tile: React.FC<{text: string; pos: V3; s: number; rot: number}> = ({text, pos, s, rot}) => {
  const tex = useCanvasTex(360, 220, (c) => {
    rr(c, 0, 0, 360, 220, 40, '#FFFFFF'); c.strokeStyle = AMBER; c.lineWidth = 12; c.beginPath(); c.roundRect(6, 6, 348, 208, 36); c.stroke();
    c.fillStyle = INK; c.font = `700 ${text.length > 4 ? 78 : 92}px "${FONT}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 180, 116);
  });
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({color: '#F3EEE4'});
    return [side, side, side, side, new THREE.MeshStandardMaterial({map: tex}), side];
  }, [tex]);
  return <mesh position={pos} scale={s} rotation={[-0.12, 0, rot]} material={mats} castShadow><boxGeometry args={[0.34, 0.21, 0.06]} /></mesh>;
};
const Pulse: React.FC<{pos: V3; r: number; o?: number}> = ({pos, r, o = 1}) => (
  <group position={pos}>
    <mesh><sphereGeometry args={[r, 20, 14]} /><meshBasicMaterial color={AMBER_L} transparent opacity={o} toneMapped={false} /></mesh>
    <mesh><sphereGeometry args={[r * 2.4, 20, 14]} /><meshBasicMaterial color={AMBER} transparent opacity={0.28 * o} depthWrite={false} toneMapped={false} /></mesh>
    <pointLight color={AMBER} intensity={1.2 * o} distance={1.6} />
  </group>
);

// ---------- the world: grass tile, kitchen table, road, data centre, cable
const CABLE = new THREE.CatmullRomCurve3([
  [0, 0.05, 0.05], [0.05, 0.03, -0.7], [0.3, 0.0, -1.18], [0.45, -0.7, -1.35], [0.6, -1.44, -1.8], [1.0, -1.44, -4.2], [1.6, -1.44, -6.8], [1.9, -1.3, -7.95],
].map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'catmullrom', 0.3);
const BLD = {x: 1.9, z: -9.3, w: 2.6, h: 3.8};
const Building: React.FC<{lit: number}> = ({lit}) => {
  const tex = useCanvasTex(512, 768, (c) => {
    c.fillStyle = '#DCE3E7'; c.fillRect(0, 0, 512, 768);
    c.fillStyle = '#AAB7BD'; c.fillRect(0, 0, 512, 46);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
      const on = ((i * 7 + j * 13) % 5) < 2 + lit * 3;
      rr(c, 40 + i * 116, 90 + j * 84, 84, 52, 8, on ? '#FFD27A' : '#8FC6E3');
    }
  });
  return (
    <mesh position={[BLD.x, -1.5 + BLD.h / 2, BLD.z]} castShadow receiveShadow>
      <boxGeometry args={[BLD.w, BLD.h, BLD.w]} />
      <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.15 + 0.35 * lit} roughness={0.8} />
    </mesh>
  );
};
const World: React.FC<{f: number}> = ({f}) => {
  const cableP = lerp(f, T.D, T.D + 34, 0, 1);
  const cableGeo = useMemo(() => new THREE.TubeGeometry(CABLE, 160, 0.045, 10, false), []);
  return (
    <group>
      <mesh position={[1, -1.8, -4.5]} receiveShadow><boxGeometry args={[11, 0.6, 18]} /><meshStandardMaterial color="#8CC56A" roughness={1} /></mesh>
      <mesh position={[1, -1.49, -5.2]} rotation={[-Math.PI / 2, 0, 0.12]} receiveShadow><planeGeometry args={[11, 1.4]} /><meshStandardMaterial color="#B9C2C6" roughness={1} /></mesh>
      <mesh position={[0.3, -1.495, 0.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[5, 4]} /><meshStandardMaterial color="#E9D7B9" roughness={1} /></mesh>
      {/* table */}
      <mesh position={[0.3, -0.07, 0]} castShadow receiveShadow><boxGeometry args={[3.6, 0.14, 2.5]} /><meshStandardMaterial color="#D79A5C" roughness={0.8} /></mesh>
      {[[-1.35, -1.05], [1.95, -1.05], [-1.35, 1.05], [1.95, 1.05]].map(([x, z], i) => (
        <mesh key={i} position={[x, -0.82, z]} castShadow><boxGeometry args={[0.13, 1.36, 0.13]} /><meshStandardMaterial color="#B97C45" /></mesh>
      ))}
      {/* a mug and a plant so it reads as a kitchen table */}
      <mesh position={[-1.0, 0.16, -0.5]} castShadow><cylinderGeometry args={[0.17, 0.15, 0.32, 24]} /><meshStandardMaterial color="#FFFFFF" /></mesh>
      <mesh position={[2.3, 0.12, -0.8]} castShadow><cylinderGeometry args={[0.2, 0.16, 0.26, 20]} /><meshStandardMaterial color="#C8643C" /></mesh>
      <mesh position={[2.3, 0.45, -0.8]} castShadow><icosahedronGeometry args={[0.32, 0]} /><meshStandardMaterial color="#5FAE55" flatShading /></mesh>
      {/* trees */}
      {[[-3.2, -4], [4.6, -6.5], [-2.8, -9.5], [4.2, -11]].map(([x, z], i) => (
        <group key={i} position={[x, -1.5, z]}>
          <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.1, 0.12, 0.9, 8]} /><meshStandardMaterial color="#7A5A3A" /></mesh>
          <mesh position={[0, 1.25, 0]} castShadow><icosahedronGeometry args={[0.75, 0]} /><meshStandardMaterial color="#5FAE55" flatShading /></mesh>
        </group>
      ))}
      <Building lit={lerp(f, T.D + 80, T.END, 0, 1)} />
      <Label pos={[BLD.x, BLD.h - 1.0, BLD.z + 1.4]} face={CAM.D.pos} w={3.4} h={0.8} lines={[['DATA CENTRE', INK, 150]]} o={lerp(f, T.D + 10, T.D + 30, 0, 1)} />
      {cableP > 0 ? (
        <mesh geometry={cableGeo} castShadow>
          <meshStandardMaterial color="#36434A" roughness={0.6} />
        </mesh>
      ) : null}
    </group>
  );
};

const Bars: React.FC<{f: number}> = ({f}) => {
  const {grow, out} = barsT(f);
  if (grow <= 0 || out >= 1) return null;
  const sink = 1 - out;
  const big = Math.max(0.01, 1.85 * grow * sink), small = Math.max(0.01, 0.54 * lerp(f, 40, 80, 0, 1) * sink);
  return (
    <group>
      <mesh position={[0.85, big / 2, -0.45]} castShadow><boxGeometry args={[0.46, big, 0.46]} /><meshStandardMaterial color={AMBER} roughness={0.5} emissive={AMBER} emissiveIntensity={0.15} /></mesh>
      <mesh position={[1.45, small / 2, -0.45]} castShadow><boxGeometry args={[0.46, small, 0.46]} /><meshStandardMaterial color="#C9D2D6" roughness={0.6} /></mesh>
      <Label pos={[0.85, big + 0.3, -0.45]} face={CAM.A.pos} w={1.0} h={0.42} lines={[['1 WORD', '#C47F00', 96], ['10,000,000,000+ sums', '#5B7479', 38]]} o={sink} />
      <Label pos={[1.45, small + 0.3, -0.45]} face={CAM.A.pos} w={1.0} h={0.42} lines={[['YOUR LIFE', INK, 96], ['≈2,500,000,000', '#5B7479', 38]]} o={sink * lerp(f, 50, 70, 0, 1)} />
    </group>
  );
};

const Pieces: React.FC<{f: number}> = ({f}) => {
  const start = onScreen(-0.08, -0.58);
  return (
    <>
      {PIECES.map((p, i) => {
        const {rise, ride} = pieceT(f, i);
        if (rise <= 0 || ride >= 1) return null;
        const row: V3 = [-0.75 + i * 0.3, 1.68 - (i % 2) * 0.1, 0.55];
        if (ride <= 0) {
          const pos = mix(start, row, rise);
          pos[1] += Math.sin(rise * Math.PI) * 0.35;
          return <Tile key={i} text={p.trim()} pos={pos} s={0.3 + 0.55 * rise} rot={(1 - rise) * (i % 2 ? 0.3 : -0.3)} />;
        }
        const shrink = lerp(ride, 0, 0.18, 0, 1);
        const along = lerp(ride, 0.12, 1, 0, 1, (t) => t * t * (3 - 2 * t));
        const entry = CABLE.getPointAt(0);
        const pos: V3 = along > 0 ? (CABLE.getPointAt(along).toArray() as V3) : mix(row, [entry.x, entry.y, entry.z], shrink);
        if (shrink < 0.5) return <Tile key={i} text={p.trim()} pos={pos} s={0.85 * (1 - shrink)} rot={0} />;
        return <Pulse key={i} pos={[pos[0], pos[1] + 0.06, pos[2]]} r={0.07 + 0.1 * lerp(f, T.D, T.D + 40, 0, 1)} />;
      })}
    </>
  );
};

export const StyleDiorama: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#CFE8F5'}}>
      <ThreeCanvas width={1080} height={1920} shadows camera={{fov: 40, near: 0.1, far: 80, position: CAM.A.pos}} gl={{antialias: true}}>
        <CameraRig f={f} />
        <color attach="background" args={['#CFE8F5']} />
        <fog attach="fog" args={['#CFE8F5', 11, 30]} />
        <hemisphereLight args={['#E8F6FF', '#7BB661', 1.1]} />
        <ambientLight intensity={0.25} />
        <directionalLight position={[5, 9, 6]} intensity={2.2} color="#FFF1DC" castShadow shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-12} shadow-bias={-0.0004} />
        <World f={f} />
        <Phone f={f} />
        <Bars f={f} />
        <Pieces f={f} />
      </ThreeCanvas>
      <Overlay />
    </AbsoluteFill>
  );
};
