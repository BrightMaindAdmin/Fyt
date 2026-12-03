// "YOU CHOSE ___" opening card: the game announcer (robot voice) confirms last episode's vote, then the episode plays.
// Reusable: wrap any episode with <WithYouChose choice=... ep={Component} />.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BLUE, NAVY, RED, clamp01, ease, pop, useFont} from './shared';
import {sx} from './Doors2D';
import {Hud, txt} from './kit';
import {Corridor} from './Ep02';

export const INTRO = 48; // frames of card before the episode starts

const Banner: React.FC<{f: number; label: string; col: string}> = ({f, label, col}) => {
  const out = ease(clamp01((f - INTRO + 8) / 12)); // leaves as the episode starts
  if (out >= 1) return null;
  const a = pop(f, 2, 7), b = pop(f, 7, 7);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1180, bottom: 0, background: NAVY, opacity: 0.35 * (1 - out)}} />
      <div style={{position: 'absolute', top: 1250, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24,
        transform: `translateY(${500 * out}px) scale(${1 - 0.3 * out})`, opacity: 1 - out}}>
        <span style={{...txt(84, '#FFFFFF', 12), transform: `scale(${a})`}}>YOU CHOSE</span>
        <div style={{transform: `scale(${b * 1.25}) rotate(-4deg)`, background: col, border: '9px solid #fff', borderRadius: 36, padding: '16px 64px',
          boxShadow: `0 16px 0 ${NAVY}`}}>
          <span style={txt(150, '#FFFFFF', 16)}>{label}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const WithYouChose: React.FC<{choice: 'red' | 'blue'; ep: React.FC; chapter: string; heroX: number}> = ({choice, ep: Ep, chapter, heroX}) => {
  const f = useCurrentFrame();
  const ready = useFont();
  const col = choice === 'red' ? RED : BLUE;
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {f < INTRO ? (
        <AbsoluteFill>
          <Corridor f={f} red={{open: 0, inside: 'gold', eyes: 0}} blue={{open: 0, inside: 'dark', eyes: 0}}
            hero={{f, x: sx(heroX, 0, 1), look: choice === 'red' ? -1 : 1, emo: f > 10 ? 'determined' : 'wow'}} />
          {ready ? <Hud f={f} s={{hp: 100, coins: 0, chapter}} /> : null}
        </AbsoluteFill>
      ) : null}
      <Sequence from={INTRO}><Ep /></Sequence>
      {ready ? <Banner f={f} label={choice.toUpperCase()} col={col} /> : null}
      <Sequence from={0}><Audio src={staticFile('toytown/sfx/whoosh.wav')} volume={0.5} /></Sequence>
      <Sequence from={7}><Audio src={staticFile('toytown/sfx/pop.wav')} volume={0.7} /></Sequence>
      <Sequence from={4}><Audio src={staticFile(`cyoa/vo/robot_${choice}.wav`)} volume={0.9} /></Sequence>
      <Sequence from={9}><Audio src={staticFile('toytown/sfx/sparkle.wav')} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};
