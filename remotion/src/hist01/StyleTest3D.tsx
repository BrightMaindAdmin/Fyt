// History ep01 style test A: first-person 3D, dawn on Cheapside, behind your fish stall.
// Textures, sky and props: Poly Haven (CC0), fetched with tools/ph_fetch.py.
import React, {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, random, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useLoader, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/examples/jsm/loaders/HDRLoader.js';

export const ST3D_FRAMES = 360;

const ph = (p: string) => staticFile(`ph/${p}`);

// ---------- materials ----------
type Pbr = {map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture};
const usePbr = (name: string): Pbr => {
  const [map, normalMap, roughnessMap] = useLoader(THREE.TextureLoader, [
    ph(`tex/${name}/diff.jpg`),
    ph(`tex/${name}/nor.jpg`),
    ph(`tex/${name}/rough.jpg`),
  ]);
  useMemo(() => {
    for (const t of [map, normalMap, roughnessMap]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
    }
    map.colorSpace = THREE.SRGBColorSpace;
  }, [map, normalMap, roughnessMap]);
  return {map, normalMap, roughnessMap};
};

const mat = (p: Pbr, color = '#ffffff', extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({...p, color, ...extra});

// Box whose UVs are in metres / tile, so one texture tile is `tile` metres on every face.
const boxGeo = (w: number, h: number, d: number, tile = 2) => {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++)
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, (uv.getX(i) * dims[f][0]) / tile, (uv.getY(i) * dims[f][1]) / tile);
    }
  return g;
};

type Mats = {
  plaster: THREE.MeshStandardMaterial[];
  timber: THREE.MeshStandardMaterial;
  board: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  mud: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
};

// ---------- a jettied timber-framed house, gable to the street ----------
const STREET = 6; // half-width of Cheapside, metres

const Beam: React.FC<{p: [number, number, number]; s: [number, number, number]; r?: number; m: THREE.Material}> = ({p, s, r = 0, m}) => (
  <mesh position={p} rotation={[r, 0, 0]} geometry={boxGeo(...s, 1.2)} material={m} castShadow receiveShadow />
);

const House: React.FC<{side: 1 | -1; z: number; w: number; seed: number; M: Mats}> = ({side, z, w, seed, M}) => {
  const r = (k: string) => random(`${seed}-${k}`);
  const storeys = r('n') < 0.35 ? 2 : 3;
  const H = [3.1, 2.7, 2.5].slice(0, storeys).map((h, k) => h * (0.92 + r(`h${k}`) * 0.16));
  const set = (r('set') - 0.5) * 0.7; // houses don't line up perfectly
  const jetty = 0.5;
  const depth = 9;
  const plaster = M.plaster[Math.floor(r('tint') * M.plaster.length)];
  const t = 0.16; // timber thickness
  const parts: React.ReactNode[] = [];
  let y = 0;
  H.forEach((h, k) => {
    const front = STREET + 0.4 + set - k * jetty; // distance of this storey's facade from the street centre
    const cx = side * (front + depth / 2);
    parts.push(
      <mesh key={`b${k}`} position={[cx, y + h / 2, z]} geometry={boxGeo(depth, h, w)} material={plaster} castShadow receiveShadow />,
    );
    const fx = side * (front - t / 2); // timber sits proud of the plaster
    // horizontal rails: sill and head
    parts.push(<Beam key={`s${k}`} p={[fx, y + t / 2, z]} s={[t, t, w + 0.02]} m={M.timber} />);
    parts.push(<Beam key={`h${k}`} p={[fx, y + h - t / 2, z]} s={[t, t * 1.3, w + 0.02]} m={M.timber} />);
    if (k > 0) parts.push(<Beam key={`m${k}`} p={[fx, y + h * 0.45, z]} s={[t * 0.8, t * 0.8, w]} m={M.timber} />);
    // studs: close studding, the London look
    const n = Math.max(2, Math.round(w / (k === 0 ? 2.2 : 1.15)));
    for (let i = 0; i <= n; i++) {
      const zz = z - w / 2 + (i * w) / n;
      parts.push(<Beam key={`p${k}-${i}`} p={[fx, y + h / 2, zz]} s={[t, h, t]} m={M.timber} />);
    }
    if (k === 0) {
      // open shop front with the shutter let down as a counter
      const ow = w * 0.62;
      parts.push(
        <mesh key="open" position={[side * (front - 0.01), 1.45, z]} geometry={boxGeo(0.05, 1.5, ow)} material={M.dark} />,
        <Beam key="counter" p={[side * (front - 0.45), 0.85, z]} s={[0.9, 0.07, ow]} m={M.board} />,
      );
    } else {
      // two shuttered windows per upper storey
      [-0.25, 0.25].forEach((f, i) => {
        const open = r(`w${k}${i}`) < 0.45;
        parts.push(
          <mesh key={`w${k}${i}`} position={[side * (front - 0.02), y + h * 0.62, z + f * w]} geometry={boxGeo(0.04, 0.8, 0.7)} material={open ? M.dark : M.board} />,
        );
      });
    }
    y += h;
  });
  // gable roof: triangle across the house front, extruded back from the street
  const top = H.length - 1;
  const front = STREET + 0.4 + set - top * jetty;
  if (r('sign') < 0.3) {
    // a trade sign hung from an iron bracket over the street
    const sy = H[0] + 0.9;
    parts.push(
      <Beam key="br" p={[side * (STREET + set - 0.2), sy, z + w * 0.3]} s={[1.2, 0.05, 0.05]} m={M.dark} />,
      <Beam key="sg" p={[side * (STREET + set - 0.55), sy - 0.42, z + w * 0.3]} s={[0.6, 0.7, 0.05]} m={M.board} />,
    );
  }
  const rh = w * (0.6 + r('rh') * 0.25);
  const shape = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.15, 0), new THREE.Vector2(w / 2 + 0.15, 0), new THREE.Vector2(0, rh)]);
  const roofGeo = new THREE.ExtrudeGeometry(shape, {depth: depth + 0.3, bevelEnabled: false});
  roofGeo.rotateY(side > 0 ? Math.PI / 2 : -Math.PI / 2);
  parts.push(
    <mesh key="roof" geometry={roofGeo} position={[side * (front - 0.3), y, z]} material={[plaster, M.roof]} castShadow receiveShadow />,
    <Beam key="barge" p={[side * (front - 0.32), y + 0.06, z]} s={[t, t, w + 0.3]} m={M.timber} />,
  );
  return <group>{parts}</group>;
};

const Street: React.FC<{M: Mats}> = ({M}) => {
  const houses = useMemo(() => {
    const out: {side: 1 | -1; z: number; w: number; seed: number}[] = [];
    for (const side of [-1, 1] as const) {
      let z = 8;
      let i = 0;
      while (z > -95) {
        const w = 4.2 + random(`w${side}${i}`) * 2.6;
        out.push({side, z: z - w / 2, w, seed: side * 100 + i});
        z -= w;
        i++;
      }
    }
    return out;
  }, []);
  return (
    <group>
      {houses.map((h) => (
        <House key={`${h.side}-${h.seed}`} {...h} M={M} />
      ))}
      {/* the mud street, with the central kennel (gutter) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -45]} geometry={useMemo(() => {
        const g = new THREE.PlaneGeometry(40, 120);
        const uv = g.attributes.uv as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 16, uv.getY(i) * 48);
        return g;
      }, [])} material={M.mud} receiveShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -45]}>
        <planeGeometry args={[0.45, 120]} />
        <meshStandardMaterial color="#2b231a" roughness={0.6} />
      </mesh>
      {/* Old St Paul's: tower and spire closing the west end of Cheapside */}
      <group position={[-4, 0, -150]}>
        <mesh position={[0, 22, 0]} geometry={boxGeo(14, 44, 14, 4)} material={M.stone} />
        <mesh position={[0, 44 + 40, 0]}>
          <coneGeometry args={[6.5, 80, 4]} />
          <meshStandardMaterial color="#5b5148" roughness={0.9} />
        </mesh>
        <mesh position={[0, 12, 22]} geometry={boxGeo(26, 24, 40, 4)} material={M.stone} />
      </group>
    </group>
  );
};

// ---------- props ----------
const useModel = (name: string) => {
  const g = useLoader(GLTFLoader, ph(`models/${name}/${name}.gltf`));
  return useMemo(() => {
    g.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return g.scene;
  }, [g]);
};

const Prop: React.FC<{name: string; p: [number, number, number]; ry?: number; s?: number}> = ({name, p, ry = 0, s = 1}) => {
  const scene = useModel(name);
  const obj = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={obj} position={p} rotation={[0, ry, 0]} scale={s} />;
};

// A fish lying on its side: side-profile silhouette, extruded and bevelled, seen from above.
const fishGeo = (() => {
  const f = new THREE.Shape();
  f.moveTo(-0.2, 0);
  f.bezierCurveTo(-0.19, 0.04, -0.1, 0.062, -0.02, 0.06);
  f.bezierCurveTo(0.07, 0.056, 0.13, 0.03, 0.165, 0.014);
  f.lineTo(0.225, 0.062);
  f.quadraticCurveTo(0.205, 0.02, 0.212, 0);
  f.quadraticCurveTo(0.205, -0.02, 0.225, -0.058);
  f.lineTo(0.165, -0.013);
  f.bezierCurveTo(0.12, -0.028, 0.05, -0.05, -0.04, -0.052);
  f.bezierCurveTo(-0.12, -0.054, -0.19, -0.035, -0.2, 0);
  const g = new THREE.ExtrudeGeometry(f, {depth: 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.006, bevelSegments: 3, curveSegments: 18});
  g.translate(0, 0, -0.006);
  g.rotateX(-Math.PI / 2);
  return g;
})();

// Herring skin: blue-green back, silver belly, an eye. Painted once on a canvas.
const fishSkin = (() => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const x = c.getContext('2d')!;
  const gr = x.createLinearGradient(0, 0, 0, 96);
  gr.addColorStop(0, '#1d2a30');
  gr.addColorStop(0.4, '#40545a');
  gr.addColorStop(0.6, '#8f9b9a');
  gr.addColorStop(1, '#b9c0bc');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 96);
  for (let i = 0; i < 500; i++) {
    x.fillStyle = `rgba(20,30,35,${random(`sk${i}`) * 0.12})`;
    x.fillRect(random(`sx${i}`) * 256, random(`sy${i}`) * 60, 2, 2);
  }
  x.fillStyle = '#d8d0b8';
  x.beginPath();
  x.arc(22, 42, 6, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = '#0b0b0b';
  x.beginPath();
  x.arc(22, 42, 3.5, 0, Math.PI * 2);
  x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  // shape coords: x -0.2..0.225, y -0.06..0.062 -> u, v (v flipped: back at the top of the canvas)
  t.repeat.set(1 / 0.425, -1 / 0.124);
  t.offset.set(0.2 / 0.425, 0.062 / 0.124);
  return t;
})();
const fishMat = [
  new THREE.MeshStandardMaterial({map: fishSkin, metalness: 0.15, roughness: 0.42, envMapIntensity: 0.4}),
  new THREE.MeshStandardMaterial({color: '#4f5d60', metalness: 0.15, roughness: 0.45, envMapIntensity: 0.4}),
];

const Fish: React.FC<{p: [number, number, number]; ry: number; tone: string}> = ({p, ry}) => (
  <mesh geometry={fishGeo} material={fishMat} position={p} rotation={[0, ry, 0]} scale={0.72} castShadow receiveShadow />
);

// Your stall: trestle table, fish laid in rows, knife, basket, bucket.
const Stall: React.FC<{M: Mats}> = ({M}) => {
  const fish = useMemo(() => {
    const out: {p: [number, number, number]; ry: number; tone: string}[] = [];
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 7; i++) {
        const k = `${row}-${i}`;
        out.push({
          p: [-0.9 + row * 0.38 + (random(`fx${k}`) - 0.5) * 0.04, 0.955, 2.6 + i * 0.085 + (random(`fz${k}`) - 0.5) * 0.02],
          ry: (row % 2 ? Math.PI : 0) + (random(`fr${k}`) - 0.5) * 0.18,
          tone: row === 1 ? '#7d8a8f' : '#9aa4a6',
        });
      }
    return out;
  }, []);
  return (
    <group>
      <Beam p={[0, 0.9, 2.9]} s={[2.8, 0.08, 1.0]} m={M.board} />
      {[-1.25, 1.25].map((x) => (
        <Beam key={x} p={[x, 0.45, 2.9]} s={[0.1, 0.9, 0.9]} m={M.board} />
      ))}
      {fish.map((f, i) => (
        <Fish key={i} {...f} />
      ))}
      <Prop name="fish_knife" p={[0.9, 0.95, 3.25]} ry={0.4} />
      <Prop name="wicker_basket_01" p={[1.05, 0.94, 2.65]} ry={0.3} s={0.8} />
      <Prop name="wooden_bucket_01" p={[-1.7, 0, 3.0]} />
      <Prop name="wooden_bowl_01" p={[-1.1, 0.94, 3.25]} />
      {/* awning over your head: its edge frames the top of the shot */}
      <mesh position={[0, 2.5, 3.75]} rotation={[-Math.PI / 2 - 0.22, 0, 0]}>
        <planeGeometry args={[3.6, 2.2]} />
        <meshStandardMaterial color="#6e3b2a" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {/* neighbours' stalls along the street */}
      {[
        [-4.2, -9, 0.2],
        [4.4, -16, -0.1],
        [-4.0, -27, 0.1],
        [4.2, -38, 0],
      ].map(([x, z, ry], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
          <Beam p={[0, 0.88, 0]} s={[1.0, 0.07, 2.4]} m={M.board} />
          <Prop name="wine_barrel_01" p={[0.2, 0, 1.7]} />
          {[-1.1, 1.1].map((zz) => (
            <Beam key={zz} p={[-Math.sign(x) * 0.45, 1.25, zz]} s={[0.07, 2.5, 0.07]} m={M.timber} />
          ))}
          <Prop name="wooden_crate_01" p={[-0.3, 0, -1.6]} ry={0.5} />
          <mesh position={[0, 2.4, 0]} rotation={[-Math.PI / 2, Math.sign(x) * 0.3, 0]}>
            <planeGeometry args={[1.8, 2.8]} />
            <meshStandardMaterial color={['#7a6a4c', '#5d4b3a', '#7d5a3c', '#6a6a55'][i]} roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ---------- environment, light, camera ----------
const Sky: React.FC = () => {
  const hdr = useLoader(HDRLoader, ph('hdri/kloppenheim_06_puresky.hdr'));
  const {scene} = useThree();
  useLayoutEffect(() => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = hdr;
    scene.environment = hdr;
    scene.backgroundIntensity = 0.55;
    scene.environmentIntensity = 0.35;
    scene.backgroundRotation.set(0, 2.2, 0);
    scene.environmentRotation.set(0, 2.2, 0);
    scene.fog = new THREE.FogExp2('#aaa497', 0.02);
  }, [hdr, scene]);
  return null;
};

const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const t = interpolate(frame, [0, ST3D_FRAMES], [0, 1], {easing: Easing.inOut(Easing.sin)});
  const breathe = Math.sin(frame / 38) * 0.012;
  const sway = Math.sin(frame / 61) * 0.02;
  useLayoutEffect(() => {
    camera.position.set(sway + 0.15, 1.62 + breathe, 4.25 - t * 0.55);
    camera.lookAt(interpolate(t, [0, 1], [1.2, -0.6]), interpolate(t, [0, 1], [-1.4, -0.9]), -30);
    (camera as THREE.PerspectiveCamera).fov = 52;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  }, [camera, t, breathe, sway]);
  return null;
};

const World: React.FC = () => {
  const plasterTex = usePbr('clay_plaster');
  const timberTex = usePbr('weathered_peeling_timber');
  const boardTex = usePbr('rough_wood');
  const roofTex = usePbr('clay_roof_tiles_02');
  const mudTex = usePbr('dirt_floor');
  const M = useMemo<Mats>(
    () => ({
      plaster: ['#e9e6dc', '#e2dccb', '#ebe3d8', '#d8d6cc'].map((c) => mat(plasterTex, c)),
      timber: mat(timberTex, '#3a2c22'),
      board: mat(boardTex, '#a08a70'),
      roof: mat(roofTex, '#a86a4e'),
      dark: new THREE.MeshStandardMaterial({color: '#140f0b', roughness: 1}),
      mud: mat(mudTex, '#a99a86', {roughness: 1}),
      stone: mat(plasterTex, '#9c9282'),
    }),
    [plasterTex, timberTex, boardTex, roofTex, mudTex],
  );
  return (
    <>
      <Sky />
      <Camera />
      {/* low sun from the east, behind you and to the right, raking down the street */}
      <directionalLight
        position={[34, 22, 55]}
        intensity={4.2}
        color="#ffdcb4"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-camera-near={1}
        shadow-camera-far={220}
      />
      <hemisphereLight args={['#9fb0c8', '#4a3a2a', 0.35]} />
      <Street M={M} />
      <Stall M={M} />
    </>
  );
};

// Film finish over the render: grade, vignette and grain that changes every frame.
export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: 0.32, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <filter id="g">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 97} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

export const StyleTest3D: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    <AbsoluteFill style={{filter: 'contrast(1.1) saturate(0.82) sepia(0.12) brightness(0.98)'}}>
    <ThreeCanvas
      width={1920}
      height={1080}
      shadows
      camera={{fov: 52, near: 0.05, far: 600, position: [0, 1.62, 4.25]}}
      gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05}}
    >
      <World />
    </ThreeCanvas>
    </AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(10,6,3,0.55) 100%)'}} />
    <Grain />
  </AbsoluteFill>
);
