// "YOU CHOSE ___" opening card: the game announcer (robot voice) confirms last episode's vote, then the episode plays.
// Reusable: wrap any episode with <WithYouChose choice=... ep={Component} />.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BLUE, NAVY, RED, clamp01, ease, pop, useFont} from './shared';
import {sx} from './Doors2D';
import {Hud, HudState, txt} from './kit';
import {Corridor} from './Ep02';

export const INTRO = 62; // frames of card before the episode starts

// the vote comments that land one by one before the result (second half of each handle blurred unless showNames)
// img: a real comment screenshot (made with cyoa/tools/vote_card.py, name half-blurred); vote: which option it voted for
export type VoteComment = {user?: string; text?: string; img?: string; vote?: string};
const MAX_SHOWN = 5;
export const voteAtFor = (n: number) => (n > 0 ? 24 + 9 * Math.min(n, MAX_SHOWN) : 0);
// real screenshots on a vote board: both options as pills, each comment drops under the option it voted for, and
// when the announcer says the winning word (WORD) the winner pulses and glows and the other side greys out.
const VO_AT = 4, WORD = VO_AT + 21; // robot_<choice>.wav: the option word starts ~0.69 s in
const SHOT_AT = (i: number) => 3 + i * 5;
const Board: React.FC<{f: number; comments: VoteComment[]; choice: string; options: [string, string][]}> = ({f, comments, choice, options}) => {
  const gone = (k: number) => ease(clamp01((f - INTRO - 6 - k * 2) / 10));
  const hit = clamp01((f - WORD) / 4);
  const glow = f >= WORD ? 0.5 + 0.5 * Math.sin((f - WORD) / 3) : 0;
  const order = comments.slice(0, 6).map((c, i) => ({...c, i}));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {options.map(([label, col], k) => {
        const win = label.toLowerCase() === choice.toLowerCase();
        const cx = k === 0 ? 272 : 808;
        const mine = order.filter((c) => (c.vote ?? '').toLowerCase() === label.toLowerCase());
        const step = mine.length > 1 ? Math.min(210, 360 / (mine.length - 1)) : 0;
        const dim = win ? 0 : clamp01((f - WORD - 2) / 6);
        const g = gone(k);
        if (g >= 1) return null;
        const pp = pop(f, 0, 7);
        return (
          <div key={label} style={{position: 'absolute', left: cx - 266, width: 532, top: 1190, transform: `translateY(${900 * g}px)`, filter: `grayscale(${dim}) brightness(${1 - 0.35 * dim})`}}>
            <div style={{display: 'flex', justifyContent: 'center', transform: `scale(${pp * (win ? 1 + 0.16 * hit + 0.06 * glow : 1)}) rotate(${win ? Math.sin(f / 2.5) * 3 * hit : 0}deg)`}}>
              <div style={{background: col, border: '7px solid #fff', borderRadius: 30, padding: '10px 34px',
                boxShadow: `0 10px 0 ${NAVY}${win && hit > 0 ? `, 0 0 ${30 + 40 * glow}px ${col}, 0 0 ${60 + 60 * glow}px #FFFFFF` : ''}`}}>
                <span style={txt(label.length > 8 ? 60 : 76, '#FFFFFF', 10)}>{label.toUpperCase()}</span>
              </div>
            </div>
            {mine.map((c, j) => {
              const at = SHOT_AT(c.i);
              if (f < at) return null;
              const p = pop(f, at, 7);
              return (
                <div key={c.i} style={{position: 'absolute', left: (j % 2) * 8, top: 130 + j * step, width: 524, borderRadius: 20, overflow: 'hidden', background: '#fff',
                  border: `5px solid ${win && hit > 0 ? '#FFFFFF' : NAVY}`,
                  boxShadow: `0 8px 0 ${NAVY}${win && hit > 0 ? `, 0 0 ${24 + 36 * glow}px ${col}` : ''}`,
                  transform: `translateY(${(1 - Math.min(1, p)) * -120}px) rotate(${j % 2 ? 1.5 : -1.5}deg) scale(${(0.8 + 0.2 * Math.min(1, p)) * (win ? 1 + 0.05 * glow * hit : 1)})`,
                  opacity: Math.min(1, p * 2)}}>
                  <Img src={staticFile(c.img!)} style={{width: '100%', display: 'block'}} />
                </div>
              );
            })}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
// cold-viewer hook: two lines over the top of the scene from frame 0 (readable on the very first frame), gone before the
// episode's first speech bubble. Line 1 says what this is, line 2 the stakes.
const HOOK_OUT = 50;
const Hook: React.FC<{f: number; lines: [string, string]}> = ({f, lines}) => {
  const out = clamp01((f - HOOK_OUT) / 10);
  if (out >= 1) return null;
  const a = 1 + 0.18 * Math.max(0, 1 - f / 6), b = f < 5 ? 0 : pop(f, 5, 7);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 480, height: 400, background: 'linear-gradient(rgba(10,6,20,0) 0%, rgba(10,6,20,0.75) 25%, rgba(10,6,20,0.75) 75%, rgba(10,6,20,0) 100%)', opacity: 1 - out}} />
      <div style={{position: 'absolute', top: 525, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        transform: `scale(${1 - 0.25 * out})`, opacity: 1 - out}}>
        <span style={{...txt(90, '#FFFFFF', 14), lineHeight: 1, whiteSpace: 'pre-line', transform: `scale(${a}) rotate(${Math.sin(f / 4) * 1.5}deg)`, textAlign: 'center'}}>{lines[0]}</span>
        <div style={{transform: `scale(${b}) rotate(-3deg)`, background: RED, border: '7px solid #fff', borderRadius: 26, padding: '6px 30px', boxShadow: `0 10px 0 ${NAVY}`}}>
          <span style={txt(64, '#FFFFFF', 10)}>{lines[1]}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const CommentStack: React.FC<{f: number; comments: VoteComment[]; choice: string; col: string; showNames: boolean}> = ({f, comments, choice, col, showNames}) => {
  const shown = comments.slice(0, MAX_SHOWN), extra = comments.length - shown.length;
  const out = voteAtFor(comments.length) - 2;
  const re = new RegExp(`(${choice})`, 'i');
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 1205, left: 70, width: 760, display: 'flex', flexDirection: 'column', gap: 12}}>
        {shown.map((c, i) => {
          const at = 2 + i * 9, gone = ease(clamp01((f - out - i * 2) / 10));
          if (f < at || gone >= 1) return null;
          const p = pop(f, at, 7);
          const last = i === shown.length - 1 && extra > 0;
          const won = re.test(c.text); // losing votes stay, but dim once the result is near
          const dim = won ? 0 : clamp01((f - out + 14) / 8);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, background: '#FFFFFF', border: `5px solid ${NAVY}`, borderRadius: 26, padding: '10px 22px',
              boxShadow: `0 8px 0 ${NAVY}`, transform: `translateX(${-500 * (1 - Math.min(1, p))}px) translateY(${700 * gone}px) rotate(${(i % 2 ? 1 : -1) * 1.5}deg) scale(${0.85 + 0.15 * Math.min(1, p)})`,
              opacity: Math.min(1, p * 2) * (1 - 0.45 * dim), filter: `grayscale(${dim})`}}>
              <svg width={64} height={64} viewBox="0 0 24 24" style={{flexShrink: 0}}>
                <circle cx={12} cy={12} r={11} fill={['#8FA3C8', '#C89F8F', '#9FC88F', '#B48FC8', '#C8C28F'][i % 5]} stroke={NAVY} strokeWidth={1.5} />
                <circle cx={12} cy={9.5} r={4} fill="#FFFFFF" opacity={0.85} /><path d="M5 19.5 Q12 12.5 19 19.5" fill="#FFFFFF" opacity={0.85} />
              </svg>
              <div style={{display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0}}>
                <span style={{fontFamily: 'Lilita One', fontSize: 30, color: '#7A8099'}}>
                  {showNames ? `@${c.user}` : <>@{c.user.slice(0, Math.ceil(c.user.length / 2))}<span style={{filter: 'blur(6px)'}}>{c.user.slice(Math.ceil(c.user.length / 2))}</span></>}
                </span>
                <span style={{fontFamily: 'Lilita One', fontSize: 50, color: NAVY, lineHeight: 1.05, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                  {c.text.split(re).map((part, k) => re.test(part) ? <span key={k} style={{color: col}}>{part}</span> : <span key={k}>{part}</span>)}
                </span>
              </div>
              {last ? <span style={{marginLeft: 'auto', fontFamily: 'Lilita One', fontSize: 40, color: '#7A8099'}}>+{extra} more</span> : null}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Banner: React.FC<{f: number; label: string; col: string; top?: number}> = ({f, label, col, top = 1250}) => {
  const out = ease(clamp01((f - INTRO + 8) / 12)); // leaves as the episode starts
  if (out >= 1 || f < 0) return null;
  const a = pop(f, 2, 7), b = pop(f, 7, 7);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
      {top > 1000 ? <div style={{position: 'absolute', left: 0, right: 0, top: 1180, bottom: 0, background: NAVY, opacity: 0.35 * (1 - out)}} /> : null}
      <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24,
        transform: `translateY(${500 * out}px) scale(${1 - 0.3 * out})`, opacity: 1 - out}}>
        <span style={{...txt(top > 1000 ? 84 : 66, '#FFFFFF', 12), transform: `scale(${a})`}}>YOU CHOSE</span>
        <div style={{transform: `scale(${b * (top > 1000 ? 1.25 : 0.95)}) rotate(-4deg)`, background: col, border: '9px solid #fff', borderRadius: 36, padding: '16px 64px',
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
  bg?: (f: number) => React.ReactNode; hud?: Partial<HudState>; cold?: boolean; skip?: number; comments?: VoteComment[]; showNames?: boolean;
  options?: [string, string][]; hook?: [string, string]}> =
  ({choice, col: colIn, ep: Ep, chapter, heroX = 0, bg, hud, cold = false, skip = 0, comments = [], showNames = false, options, hook}) => {
  const f = useCurrentFrame();
  const shots = !!options || (comments.length > 0 && comments.every((c) => c.img)); // options: the vote board (works with no screenshots yet)
  const v = shots ? 0 : voteAtFor(comments.length); // drawn cards: the result waits for them; screenshots: they land during it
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
      {ready && comments.length && !shots ? <CommentStack f={f} comments={comments} choice={choice} col={col} showNames={showNames} /> : null}
      {ready && hook ? <Hook f={f} lines={hook} /> : null}
      {ready && shots && options ? <Board f={f} comments={comments} choice={choice} options={options} /> : null}
      {comments.slice(0, MAX_SHOWN).map((_, i) => <Sequence key={i} from={shots ? SHOT_AT(i) : 2 + i * 9}><Audio src={staticFile('toytown/sfx/pop.wav')} volume={0.5} /></Sequence>)}
      {ready && !shots ? <Banner f={f - v} label={choice.toUpperCase()} col={col} /> : null}
      {shots ? <Sequence from={WORD}><Audio src={staticFile('toytown/sfx/sparkle.wav')} volume={0.35} /></Sequence> : null}
      <Sequence from={v}><Audio src={staticFile('toytown/sfx/whoosh.wav')} volume={0.25} /></Sequence>
      <Sequence from={v + 7}><Audio src={staticFile('toytown/sfx/pop.wav')} volume={0.4} /></Sequence>
      <Sequence from={v + 4}><Audio src={staticFile(`cyoa/vo/robot_${choice.replace(/ /g, '-')}.wav`)} volume={1} /></Sequence>
      <Sequence from={v + 9}><Audio src={staticFile('toytown/sfx/sparkle.wav')} volume={0.12} /></Sequence>
    </AbsoluteFill>
  );
};
