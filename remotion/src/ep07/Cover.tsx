// Ep07 cover: the cold open's inbox (every message stamped SEEN, padlock open) with "DID AI JUST BREAK ENCRYPTION?".
// Scaled into the centre 4:5 crop (y 285-1635) so the title and the stamps survive any platform crop.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PhoneOpen} from './flat';

export const Ep07Cover: React.FC<{guides?: boolean}> = ({guides = false}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, #F7E6C8 0%, #F2C9A0 100%)'}}>
    <AbsoluteFill style={{transform: 'translateY(90px) scale(0.88)', transformOrigin: '540px 960px'}}>
      <PhoneOpen t={24} flyAt={999} bg="transparent" />
    </AbsoluteFill>
    {guides ? (
      <AbsoluteFill>
        <div style={{position: 'absolute', left: 0, right: 0, top: 285, height: 1350, border: '4px dashed #ff3b3b'}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 240, height: 1440, border: '4px dashed #3bb0ff'}} />
      </AbsoluteFill>
    ) : null}
  </AbsoluteFill>
);
