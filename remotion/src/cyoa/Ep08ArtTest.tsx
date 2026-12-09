// still-check page for the Ep8 art: each 20-frame block shows one asset
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defs} from './Ep03';
import {GROUND} from './Doors2D';
import {Hero} from './kit';
import {useFont} from './shared';
import {Art7Defs, Grunt} from './Ep07Art';
import {Ally, Art8Defs, Brute, Drone, GlassCase, LairGate, Mech, Exhibits, GoldHoard, MuseumDoor, PalaceHall, SuitDisplay} from './Ep08Art';
export const Ep08ArtTest: React.FC = () => {
  useFont();
  const f = useCurrentFrame(), b = Math.floor(f / 20);
  return (
    <AbsoluteFill style={{background: '#2A1640'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920"><Defs /><Art7Defs /><Art8Defs />
        {b === 0 ? <><Hero f={f} x={300} suit={1} blaster={1} armF={-60} emo="determined" /><Ally f={f} x={780} dir={-1} hands={1} emo="scared" mouth={0.6} /></> : null}
        {b === 1 ? <><Hero f={f} x={300} suit={1} walk blaster={1} emo="happy" /><Ally f={f} x={760} aim={1} emo="sly" walk /></> : null}
        {b === 3 ? <><PalaceHall f={f} cam={0} /><MuseumDoor f={f} x={540} /></> : null}
        {b === 4 ? <><PalaceHall f={f} cam={0} /><MuseumDoor f={f} x={540} open={1} lock={0} /></> : null}
        {b === 5 ? <><rect width={1080} height={1920} fill="#1A0E2A" /><SuitDisplay f={f} x={330} /><GoldHoard f={f} x={820} s={0.8} /></> : null}
        {b === 6 ? <><rect width={1080} height={1920} fill="#1A0E2A" /><Exhibits f={f} x={200} /></> : null}
        {b === 7 ? <><PalaceHall f={f} cam={300} /><Drone f={f} x={300} y={700} fire /><Drone f={f} x={700} y={560} /><Brute f={f} x={760} fire walk /><Grunt x={300} f={f} up={1} hit={0} fire /></> : null}
        {b === 8 ? <><PalaceHall f={f} cam={600} /><Mech f={f} x={420} walk fire /><Mech f={f} x={900} seed={1} s={0.8} /></> : null}
        {b === 9 ? <><PalaceHall f={f} cam={900} /><LairGate f={f} x={540} plaque={1} /><GlassCase f={f} x={260} side="A" s={0.9} /><GlassCase f={f} x={820} side="B" s={0.9} /></> : null}
        {b === 10 ? <><PalaceHall f={f} cam={900} /><LairGate f={f} x={540} plaque={1} /><GlassCase f={f} x={260} side="A" s={0.9} open={1} /><GlassCase f={f} x={820} side="B" s={0.9} vapor={0.3} /></> : null}
        {b === 2 ? <><Hero f={f} x={300} suit={0.5} /><Ally f={f} x={760} emo="serious" /></> : null}
      </svg>
    </AbsoluteFill>
  );
};
