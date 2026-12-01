// Ep07 style frames: one still per beat (frame n = beat n) for the user's approval before animating.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {NIGHT_BG} from './night';
import {CourierNight, Doorstep, NewLockCrack, NightVault, Terminal, TownAerial, WarehouseNight} from './nscenes';
import {Maze, PhoneOpen, TwinPages} from './flat';

const THREE_D: Record<number, React.ReactNode> = {
  1: <TownAerial t={8} at={20} />,
  2: <TownAerial t={52} at={20} />,
  5: <Doorstep t={62} forge={40} />,
  6: <Doorstep t={150} forge={40} />,
  7: <Terminal t={80} decline={30} cash={60} />,
  8: <NightVault t={40} />,
  9: <CourierNight t={60} />,
  10: <WarehouseNight t={40} burst={0} />,
  11: <WarehouseNight t={70} burst={50} />,
  12: <TownAerial t={70} at={20} mode="swap" />,
  13: <NewLockCrack t={60} crack={20} />,
};
export const STYLE_FRAMES = 14;
export const StyleFrames: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: NIGHT_BG}}>
      {THREE_D[f] ? <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 400}} gl={{antialias: true}}>{THREE_D[f]}</ThreeCanvas> : null}
      {f === 0 ? <PhoneOpen t={20} flyAt={999} /> : null}
      {f === 3 ? <Maze t={90} shortcut={60} label={40} /> : null}
      {f === 4 ? <TwinPages t={120} fakeAt={60} proveAt={90} /> : null}
    </AbsoluteFill>
  );
};
