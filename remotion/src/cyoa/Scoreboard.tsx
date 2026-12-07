// End-of-run scoreboard (Stefan, 7 Dec): shown after GAME OVER on every death, before the next run starts.
// Level reached, chapter, gold, the important items he had, and what killed him.
import React from 'react';
import {NAVY, RED, pop} from './shared';
import {GOLD, GadgetIcon, GadgetKind, Cue, progress, txt} from './kit';
import {TT} from './Ep03';

export type ScoreItem = {kind: GadgetKind | 'armour'; label: string; col?: string};
export type Score = {run: number; level: number; chapter: number; gold: number; items: ScoreItem[]; death: string};

const ItemIcon: React.FC<{kind: ScoreItem['kind']; f: number}> = ({kind, f}) => (
  <svg width={104} height={104} viewBox="0 0 24 24" style={{overflow: 'visible'}}>
    {kind === 'armour'
      ? <path d="M12 3 L19 6 L19 12 C19 16 16 19 12 21 C8 19 5 16 5 12 L5 6 Z" fill="#C3CBD8" stroke={NAVY} strokeWidth={1.4} strokeLinejoin="round" />
      : <GadgetIcon kind={kind} f={f} />}
  </svg>
);

const Stat: React.FC<{f: number; at: number; label: string; value: number}> = ({f, at, label, value}) => (
  <div style={{transform: `scale(${pop(f, at, 7)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', width: 250}}>
    <span style={txt(34, '#AEB6D0', 6)}>{label}</span>
    <span style={txt(92, '#FFFFFF', 12)}>{Math.round(value * progress(f, at, 12))}</span>
  </div>
);

// f: frame relative to the scene, at: when the board appears. top: y position in px.
export const Scoreboard: React.FC<{f: number; at: number; s: Score; top?: number; opacity?: number}> = ({f, at, s, top = 760, opacity = 1}) => {
  if (f < at) return null;
  const itemAt = (i: number) => at + 22 + i * 5, deathAt = at + 24 + s.items.length * 5 + 6;
  return (
    <div style={{position: 'absolute', top, width: '100%', display: 'flex', justifyContent: 'center', opacity}}>
      <div style={{transform: `scale(${pop(f, at, 9)})`, width: 920, background: '#141A30', border: `8px solid ${GOLD}`, borderRadius: 40, padding: '26px 30px 30px',
        boxShadow: `0 14px 0 ${NAVY}`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
        <span style={txt(54, GOLD, 9)}>RUN #{s.run} · FINAL SCORE</span>
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <Stat f={f} at={at + 6} label="LEVEL" value={s.level} />
          <Stat f={f} at={at + 10} label="CHAPTER" value={s.chapter} />
          <Stat f={f} at={at + 14} label="GOLD" value={s.gold} />
        </div>
        <span style={{...txt(34, '#AEB6D0', 6), transform: `scale(${pop(f, at + 18, 6)})`}}>DIED WITH</span>
        <div style={{display: 'flex', gap: 22}}>
          {s.items.map((it, i) => (
            <div key={i} style={{transform: `scale(${pop(f, itemAt(i), 7)})`, width: 250, height: 196, borderRadius: 26, background: '#232B4A', border: `5px solid ${it.col ?? '#5A6280'}`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8}}>
              <ItemIcon kind={it.kind} f={f} />
              <span style={txt(34, it.col ?? '#FFFFFF', 6)}>{it.label}</span>
            </div>
          ))}
        </div>
        <div style={{transform: `scale(${pop(f, deathAt, 8)}) rotate(-2deg)`, background: RED, border: '6px solid #fff', borderRadius: 26, padding: '8px 30px'}}>
          <span style={txt(50, '#FFFFFF', 9)}>💀 KILLED BY: {s.death}</span>
        </div>
      </div>
    </div>
  );
};

// sounds for the board, offset by `at` (episode frames)
export const scoreCues = (at: number, s: Score): Cue[] => [
  [at, TT('whoosh'), 0.5], [at + 1, TT('pop'), 0.6],
  ...[6, 10, 14].map((d) => [at + d, 'cyoa/sfx/coin', 0.4] as Cue),
  ...s.items.map((_, i) => [at + 22 + i * 5, TT('pop'), 0.5] as Cue),
  [at + 24 + s.items.length * 5 + 6, 'cyoa/sfx/sting', 0.4],
];
