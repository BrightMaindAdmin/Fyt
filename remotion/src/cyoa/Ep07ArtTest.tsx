// still-check page for the Ep7 art: each 20-frame block shows one asset
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Defs} from './Ep03';
import {GROUND} from './Doors2D';
import {AlienKing, Art7Defs, BigAlien, Belly, BlasterProp, Fleet, Grunt, KingRoom, Planet, ShipInterior} from './Ep07Art';
export const Ep07ArtTest: React.FC = () => {
  const f = useCurrentFrame(), b = Math.floor(f / 20);
  const king = <g><clipPath id="tk"><rect x={-236} y={-6} width={472} height={312} rx={22} /></clipPath><g clipPath="url(#tk)"><KingRoom f={f} /><g transform="translate(0 312)"><AlienKing f={f} mouth={0.6} s={0.42} /></g></g></g>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920"><Defs /><Art7Defs />
        {b === 0 ? <Fleet f={f} t={f} beamAt={30} /> : null}
        {b === 1 ? <ShipInterior f={f} cam={0} alarm={1} screen={king} /> : null}
        {b === 2 ? <><ShipInterior f={f} cam={1080} alarm={1} /><g transform="translate(-1080 0)"><BigAlien f={f} x={1720} open={0.9} lunge={0} full={0} roar={0.5} /></g></> : null}
        {b === 3 ? <ShipInterior f={f} cam={2160} alarm={1} lever={1} dive={0.5} /> : null}
        {b === 4 ? <><Belly f={f} glow={1} shake={0} /><BlasterProp x={800} y={GROUND - 60} r={-12} s={1.1} /></> : null}
        {b === 5 ? <><Planet f={f} cam={0} door={0} /><Grunt x={760} f={f} up={1} hit={0} /></> : null}
        {b === 6 ? <Planet f={f} cam={1080} door={1} /> : null}
        {b === 7 ? <g transform="translate(540 1500)"><AlienKing f={f} mouth={0.5} s={1.2} /></g> : null}
      </svg>
    </AbsoluteFill>
  );
};
