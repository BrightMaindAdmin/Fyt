// Character test (1 Dec 2026): a rigged 3D character (skeletal animation + facial morphs) rendered in the house
// cel style: toon shading, ink outlines (OutlineEffect, works on skinned meshes), night teal palette.
// Model: RobotExpressive by Tomás Laulhé, CC0 (via the three.js examples). Clips are scrubbed per frame so every
// render is deterministic: action.time is set from the Remotion frame, then mixer.update(0).
import React, {useEffect, useLayoutEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader, GLTF} from 'three/addons/loaders/GLTFLoader.js';
import {OutlineEffect} from 'three/addons/effects/OutlineEffect.js';
import {BG, CameraRig, Lights, Stars, SunGlow, toonRamp, V} from '../ep06/kit3d';

export const CHAR_FRAMES = 240;
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };

let GLTF_P: Promise<GLTF> | null = null;
const loadRobot = () => (GLTF_P ??= new GLTFLoader().loadAsync(staticFile('lab/chars/RobotExpressive.glb')));

// draw with ink outlines instead of the default render
const Outlined: React.FC = () => {
  const {gl, scene, camera} = useThree();
  const effect = useMemo(() => new OutlineEffect(gl, {defaultThickness: 0.007, defaultColor: [0.008, 0.06, 0.07], defaultAlpha: 1}), [gl]);
  useFrame(() => effect.render(scene, camera), 1);
  return null;
};

const Robot: React.FC<{f: number; gltf: GLTF}> = ({f, gltf}) => {
  const {model, mixer, actions, head} = useMemo(() => {
    const model = gltf.scene;
    const ramp = toonRamp();
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const old = m.material as THREE.MeshStandardMaterial;
      m.material = new THREE.MeshToonMaterial({color: old.color, gradientMap: ramp});
    });
    const mixer = new THREE.AnimationMixer(model);
    const actions: Record<string, THREE.AnimationAction> = {};
    for (const clip of gltf.animations) {
      const a = mixer.clipAction(clip);
      a.play();
      a.setEffectiveWeight(0);
      actions[clip.name] = a;
    }
    let head: THREE.Mesh | null = null;
    model.traverse((o) => { if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).morphTargetDictionary?.Surprised !== undefined) head = o as THREE.Mesh; });
    return {model, mixer, actions, head: head as THREE.Mesh | null};
  }, [gltf]);

  // timeline: walk in → stop and turn to camera → surprised → wave → thumbs up
  const WALK_END = 78, TURN = 92, SURPRISE = 100, WAVE = 128, THUMB = 186;
  const w = {
    Walking: 1 - ease((f - WALK_END + 8) / 14),
    Idle: ease((f - WALK_END + 8) / 14) * (1 - ease((f - WAVE + 4) / 8)),
    Wave: ease((f - WAVE + 4) / 8) * (1 - ease((f - THUMB + 4) / 8)),
    ThumbsUp: ease((f - THUMB + 4) / 8),
  } as Record<string, number>;
  const local = {Walking: f, Idle: f - WALK_END, Wave: f - WAVE, ThumbsUp: f - THUMB} as Record<string, number>;
  useLayoutEffect(() => {
    for (const [name, a] of Object.entries(actions)) {
      const wt = w[name] ?? 0;
      a.setEffectiveWeight(wt);
      a.time = Math.max(0, local[name] ?? 0) / 30 % a.getClip().duration;
      if (name === 'ThumbsUp' || name === 'Wave') a.time = Math.min(a.getClip().duration - 0.001, Math.max(0, (local[name] ?? 0) / 30));
    }
    mixer.update(0);
    if (head?.morphTargetInfluences && head.morphTargetDictionary) {
      const s = ease((f - SURPRISE) / 6) * (1 - 0.6 * ease((f - WAVE - 10) / 20));
      head.morphTargetInfluences[head.morphTargetDictionary.Surprised] = s;
    }
  });
  // walk in from the left facing right, then turn to face the camera
  const x = -3.6 + 3.6 * ease(f / WALK_END);
  const rotY = Math.PI / 2 - (Math.PI / 2 - 0.25) * ease((f - TURN + 14) / 16);
  return <primitive object={model} position={[x, 0, 0]} rotation={[0, rotY, 0]} scale={0.55} />;
};

const Scene: React.FC<{f: number; gltf: GLTF | null}> = ({f, gltf}) => {
  const k = ease(f / CHAR_FRAMES);
  const ground = useMemo(() => new THREE.MeshToonMaterial({color: '#0F4A52', gradientMap: toonRamp()}), []);
  return (
    <>
      <CameraRig pos={V(0.6 - 0.5 * k, 1.8, 9 - 2.2 * k)} at={V(-0.5 + 0.4 * k, 1.75, 0)} fov={44} />
      <Lights keyPos={[-6, 8, 6]} key_={2.0} />
      <Stars />
      <SunGlow pos={[-40, 18, -120]} size={70} />
      <mesh material={ground} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[30, 64]} /></mesh>
      {gltf ? <Robot f={f} gltf={gltf} /> : null}
      <Outlined />
    </>
  );
};

export const CharacterTest: React.FC = () => {
  const f = useCurrentFrame();
  // load outside the three.js tree so delayRender holds the frame until the model is ready
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const [handle] = useState(() => delayRender('Loading character'));
  useEffect(() => {
    loadRobot().then((g) => { setGltf(g); continueRender(handle); }).catch((e) => { console.error(e); continueRender(handle); });
  }, [handle]);
  return (
    <AbsoluteFill style={{background: BG}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 44, near: 0.1, far: 500}} gl={{antialias: true}}>
        <Scene f={f} gltf={gltf} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
