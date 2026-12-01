// Ep06 cover for YouTube / TikTok / Instagram: 1080x1920. Title and badge sit inside the centre 4:5 crop
// (y 285-1635, Instagram) and so inside 3:4 (y 240-1680, TikTok). The swarm is the cold open's, not a video frame.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {BG} from './kit3d';
import {SwarmScene} from './swarm';
import {Emoji, Vignette} from './overlay';

const SHADOW = `0 7px 0 ${CUT.scan}, 0 0 36px rgba(4,25,28,0.95)`;
export const Ep06Cover: React.FC<{guides?: boolean}> = ({guides = false}) => (
  <AbsoluteFill style={{background: BG}}>
    <ThreeCanvas width={1080} height={1920} camera={{fov: 50, near: 0.1, far: 500}} gl={{antialias: true}}>
      <SwarmScene f={48} camF={12} />
    </ThreeCanvas>
    <Vignette v={0.6} />
    {/* dark scrim behind the title so it reads at thumbnail size */}
    <AbsoluteFill style={{background: 'linear-gradient(rgba(2,16,18,0) 220px, rgba(2,16,18,0.78) 330px, rgba(2,16,18,0.78) 700px, rgba(2,16,18,0) 800px)'}} />
    <div style={{position: 'absolute', top: 330, width: 1080, textAlign: 'center'}}>
      <div style={{fontFamily: ANTON, fontSize: 250, lineHeight: 0.95, color: '#FFD27A', letterSpacing: 6, textShadow: SHADOW}}>WHAT IF</div>
      <div style={{fontFamily: ANTON, fontSize: 96, lineHeight: 1.02, color: CUT.bone, letterSpacing: 2, marginTop: 14, textShadow: SHADOW, paddingInline: 60}}>
        ROBOTS COLONISED THE SOLAR SYSTEM?
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, width: 1080, top: 1330, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: 'rotate(-5deg)', background: 'rgba(4,25,28,0.88)', border: `9px solid ${CUT.amber}`, borderRadius: 28,
        padding: '8px 52px 4px', display: 'flex', alignItems: 'center', gap: 28, boxShadow: '0 14px 44px rgba(0,0,0,0.55)'}}>
        <span style={{fontFamily: ANTON, fontSize: 150, color: CUT.amber, letterSpacing: 4}}>No.6 =</span>
        <Emoji size={136} />
      </div>
    </div>
    {guides ? (
      <AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: 285, height: 1350, border: '4px dashed #ff3b3b'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 240, height: 1440, border: '4px dashed #3bb0ff'}} />
      </AbsoluteFill>
    ) : null}
  </AbsoluteFill>
);
