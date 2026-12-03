// Choose-your-own-adventure ep01 ("The Doors"): timing, game HUD, captions, choice panel and sound,
// shared by the 2D side-scroller and the 3D toy-town version so the two can be compared like for like.
import React, {useEffect, useState} from 'react';
import {Audio, Sequence, continueRender, delayRender, staticFile} from 'remotion';
import WORDS from './words01.json';

export const FPS = 30;
export const RUN = 1; // goes up each time the hero dies and the adventure restarts
export const NAVY = '#1F2340';
export const RED = '#FF4A4A';
export const BLUE = '#4A9BFF';
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const ease = (t: number) => { const u = clamp01(t); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
export const pop = (f: number, at: number, d = 6) => {
  if (f < at) return 0;
  const t = (f - at) / d;
  if (t < 0.55) return 0.95 * ease(t / 0.55) + 0.13 * Math.sin(Math.PI * clamp01(t / 0.55));
  if (t < 1) return 1.08 - 0.08 * ease((t - 0.55) / 0.45);
  return 1;
};

// ---------- timing: the voice starts as he arrives
export const VO_AT = 40;
export const W = (WORDS as {w: string; s: number; e: number}[]).map((w) => ({...w, f: VO_AT + Math.round(w.s * FPS), fe: VO_AT + Math.round(w.e * FPS)}));
// 0 Two 1 doors. 2 Red... 3 or 4 blue? 5 Hmm. 6 Which 7 one 8 should 9 I 10 go 11 through?
export const T = {
  stop: W[1].f + 2, red: W[2].f, blue: W[4].f, hmm: W[5].f, which: W[6].f, end: W[11].fe,
  choice: W[11].fe + 6,
};
export const FRAMES = T.choice + 120;

// ---------- the hero, as pure functions of the frame (used by both renderers)
export const heroX = (f: number) => -1 + easeOut(f / T.stop); // -1 = off to the left, 0 = between the doors
export const walking = (f: number) => f < T.stop - 3;
export const heroLook = (f: number): number => { // -1 red door (left), +1 blue door (right), 0 camera
  if (f < T.red) return 0;
  if (f < T.blue - 2) return -1;
  if (f < T.hmm) return 1;
  if (f < T.choice) return 0;
  return Math.sin((f - T.choice) / 9) > 0 ? -1 : 1;
};
export const thinking = (f: number) => f >= T.hmm && f < T.choice;
// mouth openness 0..1 while a word is being spoken
export const mouth = (f: number) => {
  for (const w of W) if (f >= w.f && f <= w.fe) return 0.35 + 0.65 * Math.abs(Math.sin((f - w.f) * 0.9));
  return 0;
};
export const doorGlow = (f: number, side: 'red' | 'blue') => {
  const at = side === 'red' ? T.red : T.blue;
  let g = f >= at ? Math.max(0, 1 - (f - at) / 24) : 0;
  if (f >= T.choice) g = Math.max(g, 0.5 + 0.5 * (side === 'red' ? 1 : -1) * Math.sin((f - T.choice) / 9));
  return g;
};

// ---------- font
export const useFont = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Lilita One'));
  useEffect(() => {
    const face = new FontFace('Lilita One', `url(${staticFile('fonts/LilitaOne.woff2')}) format('woff2')`);
    face.load().then((ff) => { document.fonts.add(ff); setReady(true); continueRender(handle); }).catch(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  return ready;
};

const txt = (size: number, color = '#FFFFFF', stroke = 10): React.CSSProperties => ({
  fontFamily: 'Lilita One', fontSize: size, color, WebkitTextStroke: `${stroke}px ${NAVY}`, paintOrder: 'stroke fill',
  textShadow: `0 ${Math.round(stroke * 0.7)}px 0 ${NAVY}`, lineHeight: 1, letterSpacing: 1,
});

// ---------- HUD: health, level, coins, empty gear slots, chapter tag
const Panel: React.FC<{style: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => (
  <div style={{position: 'absolute', background: 'rgba(31,35,64,0.82)', border: '5px solid #FFFFFF', borderRadius: 22,
    boxShadow: `0 8px 0 ${NAVY}`, ...style}}>{children}</div>
);
const Heart: React.FC<{s: number}> = ({s}) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z" fill={RED} stroke="#fff" strokeWidth={2} /></svg>
);
const Coin: React.FC<{s: number}> = ({s}) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><circle cx={12} cy={12} r={10} fill="#FFD12E" stroke="#fff" strokeWidth={2} /><circle cx={12} cy={12} r={5.5} fill="none" stroke="#C99A0E" strokeWidth={2} /></svg>
);
const SLOT_ICONS: Record<string, string> = {
  WEAPON: 'M6 18 L16 8 L18 6 L18 8 L16 10 L8 18 Z M5 15 L9 19',
  ARMOUR: 'M12 3 L19 6 L19 12 C19 16 16 19 12 21 C8 19 5 16 5 12 L5 6 Z',
  GADGET: 'M8 4 h8 v6 h-8 z M12 10 v4 M7 14 h10 v6 h-10 z',
};
export const Hud: React.FC<{f: number}> = ({f}) => {
  const k = easeOut(f / 10); // slides in on the first frames
  return (
    <>
      <Panel style={{left: 40, top: 150 - 60 * (1 - k), width: 470, padding: '18px 22px', opacity: k}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <Heart s={58} />
          <div style={{flex: 1}}>
            <div style={{display: 'flex', gap: 5, height: 34, padding: 5, background: '#0E1028', borderRadius: 10}}>
              {[...Array(10)].map((_, i) => <div key={i} style={{flex: 1, borderRadius: 5, background: 'linear-gradient(#8EF59A, #3FBF55)'}} />)}
            </div>
          </div>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12}}>
          <span style={txt(40, '#FFD12E', 7)}>LV 1</span>
          <span style={txt(34, '#FFFFFF', 6)}>100/100</span>
          <span style={{display: 'flex', alignItems: 'center', gap: 8}}><Coin s={40} /><span style={txt(40, '#FFFFFF', 7)}>0</span></span>
        </div>
      </Panel>
      <Panel style={{right: 40, top: 150 - 60 * (1 - k), padding: '14px 16px', opacity: k, display: 'flex', gap: 12}}>
        {Object.entries(SLOT_ICONS).map(([name, d]) => (
          <div key={name} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
            <div style={{width: 96, height: 96, borderRadius: 16, background: '#0E1028', border: '4px dashed rgba(255,255,255,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={58} height={58} viewBox="0 0 24 24"><path d={d} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={2} strokeLinejoin="round" /></svg>
            </div>
            <span style={{fontFamily: 'Lilita One', fontSize: 22, color: 'rgba(255,255,255,0.75)', letterSpacing: 1}}>{name}</span>
          </div>
        ))}
      </Panel>
      <div style={{position: 'absolute', top: 400, width: '100%', display: 'flex', justifyContent: 'center', gap: 16, opacity: k}}>
        <span style={{...txt(40, '#FFFFFF', 7), background: '#FFD12E', border: '4px solid #fff', borderRadius: 40, padding: '8px 26px', boxShadow: `0 6px 0 ${NAVY}`}}>
          RUN #{RUN}
        </span>
        <span style={{...txt(40, '#FFFFFF', 7), background: 'rgba(31,35,64,0.82)', border: '4px solid #fff', borderRadius: 40, padding: '8px 26px'}}>
          CHAPTER 1 · THE DOORS
        </span>
      </div>
    </>
  );
};

// ---------- captions: one or two words, popped on the syllable
const CHUNKS = [[0, 1], [2], [3, 4], [5], [6, 7], [8, 9], [10, 11]];
const colourOf = (w: string) => (/^red/i.test(w) ? RED : /^blue/i.test(w) ? BLUE : '#FFFFFF');
export const Captions: React.FC<{f: number; y: number}> = ({f, y}) => {
  if (f >= T.choice) return null;
  const chunk = [...CHUNKS].reverse().find((c) => f >= W[c[0]].f);
  if (!chunk) return null;
  return (
    <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center', gap: 26}}>
      {chunk.filter((i) => f >= W[i].f).map((i) => (
        <span key={i} style={{...txt(118, colourOf(W[i].w), 14), display: 'inline-block', transform: `scale(${0.7 + 0.3 * pop(f, W[i].f, 4)})`}}>
          {W[i].w.replace(/[.,]+$/, '').toUpperCase()}
        </span>
      ))}
    </div>
  );
};

// ---------- the vote: two big buttons + comment prompt
export const ChoicePanel: React.FC<{f: number; y: number}> = ({f, y}) => {
  if (f < T.choice) return null;
  const a = pop(f, T.choice, 7), b = pop(f, T.choice + 4, 7), c = pop(f, T.choice + 12, 7);
  const pulse = (side: number) => 1 + 0.05 * Math.max(0, side * Math.sin((f - T.choice) / 9));
  const btn = (label: string, col: string, s: number, p: number): React.ReactNode => (
    <div style={{transform: `scale(${s * p})`, background: col, border: '7px solid #fff', borderRadius: 30, padding: '14px 44px', boxShadow: `0 12px 0 ${NAVY}`}}>
      <span style={txt(104, '#FFFFFF', 12)}>{label}</span>
    </div>
  );
  return (
    <div style={{position: 'absolute', top: y, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        {btn('RED', RED, a, pulse(1))}
        <span style={{...txt(60, '#FFFFFF', 9), transform: `scale(${a})`}}>or</span>
        {btn('BLUE', BLUE, b, pulse(-1))}
      </div>
      <span style={{...txt(58, '#FFD12E', 9), transform: `scale(${c})`}}>COMMENT TO CHOOSE ⬇</span>
    </div>
  );
};

// ---------- sound
const STEPS = [...Array(8).keys()].map((i) => 2 + i * 5).filter((fr) => fr < T.stop - 2);
const SFX: [number, string, number][] = [
  ...STEPS.map((fr) => [fr, 'tick', 0.35] as [number, string, number]),
  [T.red, 'pop', 0.6], [T.blue, 'pop', 0.6], [T.hmm, 'boing', 0.35],
  [T.choice, 'whoosh', 0.5], [T.choice + 1, 'pop', 0.7], [T.choice + 5, 'pop', 0.7], [T.choice + 12, 'sparkle', 0.45],
];
export const Sound: React.FC = () => (
  <>
    <Sequence from={VO_AT}><Audio src={staticFile('cyoa/01_vo.wav')} /></Sequence>
    {SFX.map(([fr, id, v], i) => <Sequence key={i} from={fr}><Audio src={staticFile(`toytown/sfx/${id}.wav`)} volume={v} /></Sequence>)}
  </>
);
