// Ep06 look test (1 Dec 2026): the cold-open swarm. The scene now lives in swarm.tsx (shared with the episode).
// Render: npx remotion render src/index.ts ep06-swarm-test out.mp4 --gl=swangle
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BG} from './kit3d';
import {SwarmScene} from './swarm';
import {Badge, HookTitle, Vignette} from './overlay';

export const SWARM_TEST_FRAMES = 90;
export const SwarmTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: BG}}>
      <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 500}} gl={{antialias: true}}>
        <SwarmScene f={f} />
      </ThreeCanvas>
      <Vignette />
      <HookTitle f={f} />
      <Badge f={f} at={14} />
    </AbsoluteFill>
  );
};
