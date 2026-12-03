// Toy town 01 opening test: "Why Irn-Bru beat Coca-Cola in Scotland" (12-13 s). Voice: Eddie, tightened to 192 wpm.
// Every cue hangs off the word timings in irn01.words.json (ElevenLabs alignment remapped through the pause cuts).
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';

import {useFrame} from '@react-three/fiber';
import {BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode} from 'postprocessing';
import {N8AOPostPass} from 'n8ao';
import * as THREE from 'three';
import {Bean, CharState, Character, Flag, GlowBox, Ground, Lights, Sky, Town, clamp01, ease, pop, rnd} from './kit';
import WORDS from './irn01.words.json';

const FPS = 30;
const FX = true; // post-processing on/off (debug)
const W = (WORDS as {w: string; s: number; e: number}[]).map((w) => ({...w, f: Math.round(w.s * FPS), fe: Math.round(w.e * FPS)}));
const at = (i: number) => W[i].f; // frame a word starts
const END = W[W.length - 1].fe; // hard cut to black on the last word
export const IRN01_FRAMES = END + 8;
// word indices: 0 Coca-Cola 5 200 7 In 11 it 12 couldn't 14 For 15 decades 17 lost 20 bright 21 orange 24 Scotland
// 25 That 27 never 30 Coke 31 And 33 recipe 37 Only 38 three 39 people
// word index -> frame (indices from the locked script)
const F = {
  sold: at(2), n200: at(5), In: at(7), couldnt: at(12), For: at(14), lost: at(17), bright: at(20), That: at(25), never: at(27),
  And: at(31), recipe: at(33), Only: at(37), three: at(38), people: at(39),
};

// ---------- camera: framing measured on the reference (36° vfov, height 0.185 x distance, pitch -8.8°)
type Cam = {cx: number; D: number; yaw: number};
const MOVES: {at: number; dur: number; to: Cam}[] = [
  {at: 0, dur: 90, to: {cx: 0, D: 22.5, yaw: 0}},                 // slow push on the hook
  {at: F.In, dur: 30, to: {cx: 1.7, D: 23, yaw: -0.08}},           // truck right to the saltire
  {at: F.For + 6, dur: 30, to: {cx: 2.0, D: 24, yaw: 0}},         // two-shot for Irn-Bru's entrance
  {at: F.That + 2, dur: 30, to: {cx: -0.35, D: 15, yaw: 0.04}},     // push in on Coke
  {at: F.And, dur: 28, to: {cx: 3.7, D: 14.5, yaw: 0.2}},         // glide round to Irn-Bru's secret
  {at: F.Only - 2, dur: 28, to: {cx: 2.0, D: 23.5, yaw: 0}},        // pull back for the three people
];
const START: Cam = {cx: 0, D: 24, yaw: 0};
const camAt = (f: number): Cam => {
  let c = START;
  for (const m of MOVES) {
    if (f <= m.at) break;
    const k = ease((f - m.at) / m.dur);
    c = {cx: c.cx + (m.to.cx - c.cx) * k, D: c.D + (m.to.D - c.D) * k, yaw: c.yaw + (m.to.yaw - c.yaw) * k};
  }
  return c;
};
const PITCH = (8.8 * Math.PI) / 180;
const Rig: React.FC<{c: Cam}> = ({c}) => {
  const {camera} = useThree();
  const pos = new THREE.Vector3(c.cx + c.D * Math.sin(c.yaw), 0.185 * c.D, c.D * Math.cos(c.yaw));
  const dir = new THREE.Vector3(-Math.sin(c.yaw) * Math.cos(PITCH), -Math.sin(PITCH), -Math.cos(c.yaw) * Math.cos(PITCH));
  camera.position.copy(pos);
  camera.lookAt(pos.clone().add(dir));
  (camera as THREE.PerspectiveCamera).fov = 36;
  camera.updateProjectionMatrix();
  return null;
};

// ---------- acting
const shrink = (f: number) => 1 - 0.2 * ease((f - F.lost) / 9);
const coke = (f: number): CharState => {
  if (f < F.In) return {emo: 'happy', look: 0, arms: 'wide', bounce: f >= F.n200 ? 0.25 * Math.max(0, Math.sin((f - F.n200) / 3)) * (f - F.n200 < 10 ? 1 : 0) : 0};
  if (f < F.couldnt) return {emo: 'neutral', look: 1, arms: 'down'};
  if (f < F.lost) return {emo: 'worried', look: 0.6, arms: 'down', sweat: true};
  if (f < F.never) return {emo: 'sad', look: 1, arms: 'down', scale: shrink(f), tear: f > F.bright};
  if (f < F.And) return {emo: 'shocked', look: 0, arms: 'up', scale: shrink(f), sweat: true};
  return {emo: 'worried', look: 1, arms: 'down', scale: shrink(f), sweat: true};
};
const bru = (f: number): CharState => {
  if (f < F.And) return {emo: 'smug', look: f < F.That ? -1 : -0.6, arms: 'hips'};
  if (f < F.Only) return {emo: 'smug', look: Math.sin((f - F.And) / 6) > 0 ? -1 : 1, arms: 'behind'};
  return {emo: 'happy', look: 0, arms: 'behind'};
};

// little flags of the world around Coke: pop up on "sold … countries", then fall over on "lost"
const RING: [string, string[]][] = [['tri', ['#0055A4', '#FFFFFF', '#EF4135']], ['dot', ['#BC002D']], ['tri', ['#009246', '#FFFFFF', '#CE2B37']], ['usa', []], ['tri', ['#000000', '#DD0000', '#FFCE00']],
  ['dot', ['#3B8E3B']], ['tri', ['#169B62', '#FFFFFF', '#FF883E']], ['tri', ['#002395', '#FFFFFF', '#ED2939']], ['dot', ['#FFC61E']], ['tri', ['#00843D', '#FCDD09', '#DA291C']]];
const FlagRing: React.FC<{f: number}> = ({f}) => (
  <group>
    {RING.map(([kind, cols], i) => {
      const a = Math.PI * (0.12 + 0.76 * (i / (RING.length - 1)));
      const x = -Math.cos(a) * 3.9, z = -Math.sin(a) * 1.6 - 1.4;
      const s = pop(f, F.sold + i * 4, 6);
      const fall = ease((f - F.lost - i * 1.5) / 8) * 1.45 * (i % 2 ? 1 : -1);
      if (s <= 0.001) return null;
      return (
        <group key={i} position={[x, 0, z]} rotation={[0, 0, fall]} scale={s}>
          <Flag x={0} z={0} f={f} kind={kind as 'tri'} cols={cols} w={0.9} pole={1.7} seed={i} />
        </group>
      );
    })}
  </group>
);

const Sparkles: React.FC<{f: number; on: number}> = ({f, on}) => (
  <group>
    {[...Array(7).keys()].map((i) => {
      const k = pop(f, on + i * 2, 5) * (0.5 + 0.5 * Math.abs(Math.sin(f / 5 + i * 1.7)));
      if (k <= 0.01) return null;
      return (
        <mesh key={i} position={[Math.cos(i * 2.4) * 0.8, 0.5 + Math.sin(i * 1.7) * 0.5, Math.sin(i * 2.4) * 0.6]} scale={0.09 * k} rotation={[f / 9, f / 7, 0]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#FFF6C8" emissive="#FFE680" emissiveIntensity={3} />
        </mesh>
      );
    })}
  </group>
);

// post: N8AO contact shading → bloom 0.25 → neutral tone mapping. Driven by hand in useFrame (priority 1), because
// the @react-three/postprocessing wrapper never draws inside Remotion's ThreeCanvas.
const Post: React.FC = () => {
  const {gl, scene, camera, size} = useThree();
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, {frameBufferType: THREE.HalfFloatType});
    c.addPass(new RenderPass(scene, camera));
    const ao = new N8AOPostPass(scene, camera, size.width, size.height);
    ao.configuration.aoRadius = 1.4; ao.configuration.distanceFalloff = 0.9; ao.configuration.intensity = 2.4; ao.configuration.color = new THREE.Color('#3A3150');
    c.addPass(ao);
    c.addPass(new EffectPass(camera, new BloomEffect({intensity: 0.25, luminanceThreshold: 0.85, mipmapBlur: true}), new ToneMappingEffect({mode: ToneMappingMode.NEUTRAL})));
    c.setSize(size.width, size.height);
    return c;
  }, [gl, scene, camera, size.width, size.height]);
  useFrame(() => composer.render(), 1);
  return null;
};

const Scene: React.FC<{f: number}> = ({f}) => {
  const c = camAt(f);
  const lawnZ = 4 * (c.D / 24);
  return (
    <>
      <Rig c={c} />
      <Sky />
      <Lights cx={c.cx} />
      <Ground lawnZ={lawnZ} cx={c.cx} />
      <Town f={f} />
      {/* the big saltire on the back pavement for "in one of them" */}
      <Flag x={6.2} z={-10.2} f={f} kind="saltire" w={2.8} pole={6.6} seed={4} />
      <FlagRing f={f} />
      <Character name="COCA-COLA" kind="cup" body="#C8343B" trim="#F4EFE6" sign="#A82A32" x={0} f={f} st={coke(f)} seed={1} />
      <Character name="IRN-BRU" kind="can" body="#F08A24" trim="#2A64B8" sign="#2458A8" x={4.0} f={f} st={bru(f)} appear={F.bright} seed={2}
        prop={f >= F.recipe - 2 ? (
          <group position={[1.55, 1.35, -0.55]} scale={pop(f, F.recipe - 2, 6)}>
            <GlowBox f={f} />
            <Sparkles f={f} on={F.recipe} />
          </group>
        ) : null} />
      {[0, 1, 2].map((i) => {
        const s = pop(f, F.three + i * 4, 6);
        return s > 0.001 ? <group key={i} scale={s} position={[[-1.1, 2.0, 5.1][i], 0, 2.4]}>
          <Bean x={0} z={0} f={f} col={['#5A7BD8', '#7BC47F', '#E36B6B'][i]} s={1.25} face seed={i} />
        </group> : null;
      })}
      {FX ? <Post /> : null}
    </>
  );
};

// ---------- 2D layer: captions (1-2 words, popping per word), number signs, speed lines
const NAVY = '#1F2340';
const COL: Record<string, string> = {'coca-cola': '#FFD12E', 200: '#FFD12E', couldnt: '#FF4A4A', win: '#FF4A4A', decades: '#FFD12E', lost: '#FF4A4A',
  orange: '#6EE87A', scotland: '#FFD12E', never: '#FF4A4A', coke: '#FFD12E', recipe: '#6EE87A', three: '#FFD12E'};
const key = (w: string) => w.replace(/[^\w-]/g, '').toLowerCase();
const CHUNKS: number[][] = (() => {
  const out: number[][] = []; let cur: number[] = [];
  W.forEach((w, i) => {
    cur.push(i);
    const endSent = /[.,?!]$/.test(w.w);
    if (cur.length === 2 || endSent || w.w.length > 8) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const wordPop = (f: number, s: number) => { const t = (f - s) / 4; if (t < 0) return 0; if (t < 0.6) return 0.7 + 0.38 * ease(t / 0.6); if (t < 1) return 1.08 - 0.08 * ease((t - 0.6) / 0.4); return 1; };
const Captions: React.FC<{f: number}> = ({f}) => {
  const ci = CHUNKS.findIndex((c, i) => f >= W[c[0]].f && f < (CHUNKS[i + 1] ? W[CHUNKS[i + 1][0]].f : END));
  if (ci < 0) return null;
  const words = CHUNKS[ci].filter((i) => f >= W[i].f);
  const len = CHUNKS[ci].map((i) => W[i].w).join(' ').length;
  const size = len > 12 ? 104 : 118;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 1920 * 0.64, transform: 'translateY(-50%)', textAlign: 'center', lineHeight: 1.02}}>
      {words.map((i) => {
        const w = W[i]; const k = wordPop(f, w.f);
        return (
          <span key={i} style={{display: 'inline-block', margin: '0 14px', transform: `scale(${k})`, fontFamily: 'Lilita One', fontSize: size,
            color: COL[key(w.w)] ?? '#FFFFFF', WebkitTextStroke: `14px ${NAVY}`, paintOrder: 'stroke fill', textShadow: `0 9px 0 ${NAVY}`, letterSpacing: 1}}>
            {w.w.replace(/[.,]$/, '').toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};
const NumberSign: React.FC<{f: number; at: number; out?: number; text: string; x: number; y: number; rot?: number}> = ({f, at: a, out = 1e9, text, x, y, rot = -6}) => {
  if (f < a || f > out + 8) return null;
  const slam = f - a < 6 ? 1.7 - 0.7 * ease((f - a) / 6) : 1 - 0.05 * Math.sin(Math.min(1, (f - a - 6) / 6) * Math.PI);
  const leave = f > out ? ease((f - out) / 8) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y - 520 * leave, transform: `translate(-50%,-50%) rotate(${rot - 14 * leave}deg) scale(${slam * (1 - 0.3 * leave)})`, opacity: f - a < 1 ? 0.5 : 1,
      background: '#FFD12E', border: `9px solid ${NAVY}`, borderRadius: 34, padding: '6px 46px', boxShadow: `0 14px 0 ${NAVY}`,
      fontFamily: 'Lilita One', fontSize: 150, color: '#FFFFFF', WebkitTextStroke: `12px ${NAVY}`, paintOrder: 'stroke fill', lineHeight: 1.05}}>{text}</div>
  );
};
const SpeedLines: React.FC<{f: number; at: number; x: number; y: number}> = ({f, at: a, x, y}) => {
  const t = (f - a) / 12; if (t < 0 || t > 1) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {[...Array(18).keys()].map((i) => {
        const ang = (i / 18) * Math.PI * 2 + rnd(i, 2) * 0.2, r0 = 170 + 260 * ease(t), r1 = r0 + 90 + 80 * rnd(i, 3);
        return <line key={i} x1={x + Math.cos(ang) * r0} y1={y + Math.sin(ang) * r0} x2={x + Math.cos(ang) * r1} y2={y + Math.sin(ang) * r1}
          stroke="#FFFFFF" strokeWidth={10 * (1 - t)} strokeLinecap="round" opacity={1 - t} />;
      })}
    </svg>
  );
};

const SFX: [number, string, number][] = [
  ...[...Array(10).keys()].map((i): [number, string, number] => [F.sold + i * 4, 'tick', 0.35]),
  [F.n200, 'slam', 0.8], [F.In - 2, 'whoosh', 0.45], [F.couldnt, 'pop', 0.4], [F.For + 4, 'whoosh', 0.35],
  [F.lost, 'sad', 0.45], [F.bright, 'boing', 0.6], [F.bright, 'whoosh', 0.4], [F.That, 'whoosh', 0.4], [F.never, 'pop', 0.55],
  [F.And - 2, 'whoosh', 0.4], [F.recipe, 'sparkle', 0.55], [F.Only - 4, 'whoosh', 0.35],
  [F.three, 'slam', 0.5], [F.three, 'pop', 0.5], [F.three + 4, 'pop', 0.5], [F.three + 8, 'pop', 0.5],
];

export const Irn01: React.FC = () => {
  const f = useCurrentFrame();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Lilita One'));
  useEffect(() => {
    const face = new FontFace('Lilita One', `url(${staticFile('fonts/LilitaOne.woff2')}) format('woff2')`);
    face.load().then((ff) => { document.fonts.add(ff); setReady(true); continueRender(handle); }).catch(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  if (f >= END) return <AbsoluteFill style={{background: '#000'}} />;
  return (
    <AbsoluteFill style={{background: '#F3E6D0'}}>
      {ready ? <ThreeCanvas width={1080} height={1920} camera={{fov: 36, near: 0.3, far: 400}} gl={{antialias: false, toneMapping: THREE.NoToneMapping}} shadows>
        <Scene f={f} />
      </ThreeCanvas> : null}
      {ready ? <>
        <NumberSign f={f} at={F.n200} out={F.In + 4} text="200+" x={560} y={250} />
        <SpeedLines f={f} at={F.bright} x={790} y={830} />
        <NumberSign f={f} at={F.three} text="3" x={540} y={250} rot={5} />
        <Captions f={f} />
      </> : null}
      <Audio src={staticFile('toytown/01/vo.wav')} />
      {SFX.map(([fr, id, v], i) => <Sequence key={i} from={fr}><Audio src={staticFile(`toytown/sfx/${id}.wav`)} volume={v} /></Sequence>)}
    </AbsoluteFill>
  );
};
