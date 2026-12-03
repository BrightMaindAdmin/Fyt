// Ep06 2D layer over the 3D shots: hook title, "No.6 = 🤯" badge, countdown rail, number stamps, source tags.
import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {CUT} from '../brand';
import {ANTON, EMOJI} from '../fonts';
import {FONT} from '../Parts';

export const W = 1080, H = 1920;
export const sp = (f: number, cfg = {damping: 12, stiffness: 220}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const SHADOW = `0 6px 0 ${CUT.scan}, 0 0 30px rgba(4,25,28,0.9)`;

// hook title (cold open only). o = opacity for the exit.
export const HookTitle: React.FC<{f: number; o?: number}> = ({f, o = 1}) => {
  const t = sp(f + 8, {damping: 14, stiffness: 260}); // already on screen at frame 0
  return (
    <div style={{position: 'absolute', top: 120, width: W, textAlign: 'center', transform: `scale(${0.9 + 0.1 * t})`, opacity: Math.min(1, t * 1.4) * o}}>
      <div style={{fontFamily: ANTON, fontSize: 230, lineHeight: 1, color: '#FFD27A', letterSpacing: 6, textShadow: SHADOW}}>WHAT IF</div>
      <div style={{fontFamily: ANTON, fontSize: 84, lineHeight: 1.05, color: CUT.bone, letterSpacing: 2, marginTop: 10, textShadow: SHADOW, paddingInline: 70}}>
        ROBOTS COLONISED THE SOLAR SYSTEM?
      </div>
    </div>
  );
};

export const Emoji: React.FC<{size: number}> = ({size}) => <span style={{fontFamily: `"${EMOJI}"`, fontSize: size, lineHeight: 1.2}}>🤯</span>;

// "No.6 = 🤯": pops at `at`, pulses after
export const Badge: React.FC<{f: number; at: number; top?: number; o?: number}> = ({f, at, top = 1210, o = 1}) => {
  const b = sp(f - at, {damping: 9, stiffness: 260});
  if (b < 0.01) return null;
  const pulse = 1 + 0.035 * Math.max(0, Math.sin((f - at - 16) / 6)) * (f > at + 16 ? 1 : 0);
  return (
    <div style={{position: 'absolute', left: 0, width: W, top, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{
        transform: `rotate(-5deg) scale(${(0.4 + 0.6 * b) * pulse})`, opacity: Math.min(1, b * 1.6),
        background: 'rgba(4,25,28,0.82)', border: `8px solid ${CUT.amber}`, borderRadius: 26, padding: '6px 46px 2px',
        display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
      }}>
        <span style={{fontFamily: ANTON, fontSize: 132, color: CUT.amber, letterSpacing: 4}}>No.6 =</span>
        <Emoji size={120} />
      </div>
    </div>
  );
};

// ---------- countdown rail: six pips in the title band. cur = current consequence (1-6, 0 = none yet);
// pip 6 shows 🤯 until `six` (0..1) flips it to "6". appear = 0..1 entrance.
export const RAIL_Y = 196;
export const pipX = (k: number) => 540 + (k - 3.5) * 132;
export const Rail: React.FC<{f: number; cur: number; curAt: number; appear?: number; six?: number}> = ({f, cur, curAt, appear = 1, six = 0}) => {
  if (appear <= 0) return null;
  const pop = sp(f - curAt, {damping: 9, stiffness: 240});
  return (
    <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, appear * 1.5)}}>
      {[1, 2, 3, 4, 5, 6].map((k) => {
        const done = k < cur, now = k === cur;
        const s = (now ? 1 + 0.3 * pop : 1) * (0.6 + 0.4 * appear);
        const size = 96;
        const isSix = k === 6;
        return (
          <div key={k} style={{
            position: 'absolute', left: pipX(k) - size / 2, top: RAIL_Y - size / 2, width: size, height: size, borderRadius: size / 2,
            transform: `scale(${s})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: now ? CUT.amber : 'rgba(4,25,28,0.75)',
            border: `5px solid ${now ? CUT.amber : done ? CUT.bone : 'rgba(143,179,173,0.55)'}`,
            boxShadow: now ? '0 0 30px rgba(255,176,32,0.45)' : '0 6px 18px rgba(0,0,0,0.4)',
          }}>
            {isSix && six < 0.5 ? (
              <span style={{transform: `scaleX(${1 - 2 * six})`, display: 'inline-block'}}><Emoji size={58} /></span>
            ) : (
              <span style={{
                fontFamily: ANTON, fontSize: 62, lineHeight: 1, marginTop: 4, color: now ? CUT.scan : done ? CUT.bone : CUT.mid,
                transform: isSix ? `scaleX(${2 * six - 1})` : undefined, display: 'inline-block',
              }}>{k}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number stamp: a giant numeral slams in at `at`, then flies into its rail pip
export const NumberStamp: React.FC<{f: number; at: number; k: number}> = ({f, at, k}) => {
  const t = f - at;
  if (t < 0 || t > 26) return null;
  const s = sp(t, {damping: 10, stiffness: 300});
  const fly = Math.max(0, Math.min(1, (t - 12) / 12));
  const e = fly * fly * (3 - 2 * fly);
  const x = 540 + (pipX(k) - 540) * e, y = 820 + (RAIL_Y - 820) * e;
  const scale = (0.5 + 0.5 * s) * (1 - 0.82 * e);
  return (
    <div style={{position: 'absolute', left: x - 300, top: y - 330, width: 600, height: 660, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `scale(${scale}) rotate(${-6 * (1 - e)}deg)`, opacity: Math.min(1, s * 2) * (1 - Math.max(0, (t - 22) / 4))}}>
      <span style={{fontFamily: ANTON, fontSize: 600, lineHeight: 1, color: CUT.amber, textShadow: `0 14px 0 ${CUT.scan}, 0 0 60px rgba(4,25,28,0.9)`}}>{k}</span>
    </div>
  );
};

// ---------- source tag: small caps pill above the caption band
export const SourceTag: React.FC<{text: string; o?: number; y?: number}> = ({text, o = 1, y = 1395}) =>
  o <= 0 ? null : (
    <div style={{position: 'absolute', left: 0, width: W, top: y, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 28, letterSpacing: 2, whiteSpace: 'nowrap', color: CUT.bone, background: 'rgba(4,25,28,0.78)',
        padding: '8px 22px', borderRadius: 10, border: `2px solid ${CUT.lo}`}}>{text}</div>
    </div>
  );

// a vignette that every 3D shot shares
export const Vignette: React.FC<{v?: number}> = ({v = 0.55}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(2,16,18,${v}) 100%)`}} />
);
