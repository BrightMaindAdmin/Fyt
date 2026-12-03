// "YOU CHOSE ___" opening card: the game announcer (robot voice) confirms last episode's vote, then the episode plays.
// Reusable: wrap any episode with <WithYouChose choice=... ep={Component} />.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BLUE, NAVY, RED, clamp01, ease, pop, useFont} from './shared';
import {sx} from './Doors2D';
import {Hud, HudState, txt} from './kit';
import {Corridor} from './Ep02';

export const INTRO = 62; // frames of card before the episode starts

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

// choice: the winning option (its robot line is public/cyoa/vo/robot_<choice>.wav). bg/hud: the intro backdrop and HUD
// (default: the two-door corridor, fresh hero), so later episodes open on where the last one ended.
export const WithYouChose: React.FC<{choice: string; col?: string; ep: React.FC; chapter: string; heroX?: number;
  bg?: (f: number) => React.ReactNode; hud?: Partial<HudState>; cold?: boolean; skip?: number}> = ({choice, col: colIn, ep: Ep, chapter, heroX = 0, bg, hud, cold = false, skip = 0}) => {
  const f = useCurrentFrame();
  const ready = useFont();
  const col = colIn ?? (choice === 'red' ? RED : BLUE);
  return (
    <AbsoluteFill style={{background: NAVY}}>
      {/* cold: the episode is already moving from frame 0, with the card and voice over it (no still hold) */}
      {!cold && f < INTRO ? (
        <AbsoluteFill>
          {bg ? bg(f) : <Corridor f={f} red={{open: 0, inside: 'gold', eyes: 0}} blue={{open: 0, inside: 'dark', eyes: 0}}
            hero={{f, x: sx(heroX, 0, 1), look: choice === 'red' ? -1 : 1, emo: f > 10 ? 'determined' : 'wow'}} />}
          {ready ? <Hud f={f} s={{hp: 100, coins: 0, ...hud, chapter}} /> : null}
        </AbsoluteFill>
      ) : null}
      <Sequence from={cold ? -skip : INTRO}><Ep /></Sequence>
      {ready ? <Banner f={f} label={choice.toUpperCase()} col={col} /> : null}
      <Sequence from={0}><Audio src={staticFile('toytown/sfx/whoosh.wav')} volume={0.25} /></Sequence>
      <Sequence from={7}><Audio src={staticFile('toytown/sfx/pop.wav')} volume={0.4} /></Sequence>
      <Sequence from={4}><Audio src={staticFile(`cyoa/vo/robot_${choice}.wav`)} volume={1} /></Sequence>
      <Sequence from={9}><Audio src={staticFile('toytown/sfx/sparkle.wav')} volume={0.12} /></Sequence>
    </AbsoluteFill>
  );
};
