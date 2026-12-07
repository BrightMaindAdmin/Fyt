// Ep01 screen-space overlays: tag pills, caption pills, source notes, title, calendars, end card, rain, fades.
import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import {NAVY, pop} from '../../hist/toykit';
import {LILITA} from '../../fonts';

const pill = (bg: string, fg: string, size = 40): React.CSSProperties => ({
  fontFamily: LILITA, fontSize: size, letterSpacing: 1.5, padding: `${size * 0.2}px ${size * 0.55}px`, borderRadius: size, background: bg, color: fg,
  border: `5px solid ${NAVY}`, boxShadow: '0 5px 0 rgba(31,35,64,0.35)', whiteSpace: 'nowrap',
});

// year + place pills, top-left
export const Tag: React.FC<{f: number; year?: string; place?: string; at?: number; out?: number}> = ({f, year, place, at = 6, out = 9999}) => {
  const k = pop(f, at, 8) * (f > out ? Math.max(0, 1 - (f - out) / 8) : 1);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 64, top: 56, display: 'flex', gap: 14, transform: `scale(${k})`, transformOrigin: 'left center'}}>
      {year ? <div style={pill('#FFD12E', NAVY)}>{year}</div> : null}
      {place ? <div style={pill(NAVY, '#FFFFFF')}>{place}</div> : null}
    </div>
  );
};

// a big caption pill (key phrase or number)
export const Pill: React.FC<{f: number; text: string; at?: number; out?: number; y?: number; bg?: string; fg?: string; size?: number}> = ({f, text, at = 0, out = 9999, y = 0.2, bg = '#FFFFFF', fg = NAVY, size = 64}) => {
  const k = pop(f, at, 8) * (f > out ? Math.max(0, 1 - (f - out) / 8) : 1);
  if (k <= 0) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: H(y)}}>
      <div style={{...pill(bg, fg, size), transform: `scale(${k})`}}>{text}</div>
    </AbsoluteFill>
  );
};
const H = (y: number) => Math.round(1080 * y);

// a small source note, bottom-left
export const Note: React.FC<{f: number; text: string; at?: number}> = ({f, text, at = 10}) => {
  const o = interpolate(f, [at, at + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 64, bottom: 54, opacity: o, fontFamily: LILITA, fontSize: 28, color: '#FFF6E6', background: 'rgba(31,35,64,0.72)', padding: '6px 16px', borderRadius: 12}}>
      {text}
    </div>
  );
};

// "made up / real" cards
export const TwoCards: React.FC<{f: number; a: string; b: string; at?: number; gap?: number}> = ({f, a, b, at = 0, gap = 60}) => (
  <AbsoluteFill style={{alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 110, flexDirection: 'row', gap: 40}}>
    {[[a, at, '#FFFFFF', NAVY], [b, at + gap, '#FFD12E', NAVY]].map(([t, s, bg, fg]) => {
      const k = pop(f, s as number, 8);
      return k > 0 ? <div key={t as string} style={{...pill(bg as string, fg as string, 46), transform: `scale(${k})`}}>{t}</div> : null;
    })}
  </AbsoluteFill>
);

export const Title: React.FC<{f: number}> = ({f}) => {
  const k1 = pop(f, 4, 10);
  const k2 = pop(f, 16, 10);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 18, background: 'rgba(26,20,24,0.35)'}}>
      <div style={{fontFamily: LILITA, fontSize: 132, color: '#FFFFFF', WebkitTextStroke: `6px ${NAVY}`, paintOrder: 'stroke', textShadow: '0 8px 0 rgba(31,35,64,0.45)', transform: `scale(${k1})`, letterSpacing: 2}}>THE BLACK DEATH</div>
      <div style={{...pill('#FFD12E', NAVY, 72), transform: `scale(${k2})`}}>POV: THE MARKET</div>
    </AbsoluteFill>
  );
};

// the week: meat days and fish days
export const Week: React.FC<{f: number; lent?: boolean}> = ({f, lent}) => {
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const fish = [3, 5, 6];
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 30}}>
      <div style={{display: 'flex', gap: 18}}>
        {days.map((d, i) => {
          const k = pop(f, 4 + i * 5, 8);
          const isFish = lent || fish.includes(i);
          const on = f > 50 + i * 3;
          return (
            <div key={d} style={{transform: `scale(${k})`, width: 170, height: 200, borderRadius: 26, border: `6px solid ${NAVY}`, background: on && isFish ? '#9CC7D8' : '#FFF6E6', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 6px 0 rgba(31,35,64,0.35)'}}>
              <div style={{fontFamily: LILITA, fontSize: 40, color: NAVY}}>{d}</div>
              <div style={{fontFamily: LILITA, fontSize: 30, color: on && isFish ? NAVY : '#A0503E'}}>{on && isFish ? 'FISH' : 'MEAT'}</div>
            </div>
          );
        })}
      </div>
      {lent ? <div style={{...pill('#FFD12E', NAVY, 44), transform: `scale(${pop(f, 70, 8)})`}}>ALL OF LENT: FISH</div> : null}
    </AbsoluteFill>
  );
};

// Nov 1348 to Jun 1349: Lent and the worst of the plague, on one timeline
export const Timeline: React.FC<{f: number}> = ({f}) => {
  const months = ['NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
  const x0 = 260;
  const w = 1400;
  const X = (m: number) => x0 + (m / 8) * w; // m = months since 1 Nov
  const t = Math.min(1, Math.max(0, (f - 10) / 60));
  const lentA = pop(f, 80, 10);
  const pts = [...Array(81)].map((_, i) => {
    const m = (i / 80) * 8;
    const v = Math.exp(-Math.pow((m - 4.0) / 1.25, 2)) * 0.95 + 0.08 * Math.min(1, m);
    return [X(m), 760 - v * 380];
  });
  const shown = pts.slice(0, Math.max(2, Math.round(t * 80)));
  return (
    <AbsoluteFill style={{background: '#F3E6D0'}}>
      <svg width={1920} height={1080}>
        <rect x={X(3.8)} y={330} width={(X(5.4) - X(3.8))} height={440} rx={18} fill="#FFD12E" opacity={0.55 * lentA} />
        {lentA > 0 ? <text x={(X(3.8) + X(5.4)) / 2} y={318} textAnchor="middle" fontFamily={LILITA} fontSize={46} fill={NAVY} opacity={lentA}>LENT</text> : null}
        <path d={`M${shown.map((p) => p.join(' ')).join(' L')}`} fill="none" stroke="#A0503E" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={x0} y1={770} x2={x0 + w} y2={770} stroke={NAVY} strokeWidth={6} />
        {months.map((m, i) => <text key={m} x={X(i + 0.5)} y={830} textAnchor="middle" fontFamily={LILITA} fontSize={40} fill={NAVY}>{m}</text>)}
        <text x={x0} y={240} fontFamily={LILITA} fontSize={50} fill={NAVY}>LONDON, 1348–49: HOW FAST PEOPLE ARE DYING</text>
        <text x={x0} y={900} fontFamily={LILITA} fontSize={28} fill="#7A6A5A">Shape after Robert of Avesbury: worst from Candlemas to Easter, easing by Pentecost. Not to scale.</text>
      </svg>
    </AbsoluteFill>
  );
};

export const Rain: React.FC<{f: number; n?: number; o?: number}> = ({f, n = 140, o = 0.55}) => (
  <AbsoluteFill style={{opacity: o}}>
    <svg width={1920} height={1080}>
      {[...Array(n)].map((_, i) => {
        const x = random(`rx${i}`) * 2100 - 90;
        const sp = 38 + random(`rs${i}`) * 20;
        const y = ((random(`ry${i}`) * 1300 + f * sp) % 1300) - 110;
        return <line key={i} x1={x} y1={y} x2={x - 12} y2={y + 60} stroke="#DCE6EE" strokeWidth={2.5} strokeLinecap="round" />;
      })}
    </svg>
  </AbsoluteFill>
);

// fade from/to dark at a shot's edges
export const Fade: React.FC<{f: number; d: number; inF?: number; outF?: number}> = ({f, d, inF = 0, outF = 0}) => {
  const a = Math.max(inF ? 1 - f / inF : 0, outF ? 1 - (d - f) / outF : 0);
  return a > 0 ? <AbsoluteFill style={{background: '#120E12', opacity: Math.min(1, a)}} /> : null;
};

export const EndCard: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: '#1F2340', alignItems: 'center', justifyContent: 'center', gap: 40, flexDirection: 'column'}}>
    <div style={{fontFamily: LILITA, fontSize: 84, color: '#FFFFFF', transform: `scale(${pop(f, 4, 10)})`}}>WHO SHOULD YOU BE NEXT?</div>
    <div style={{display: 'flex', gap: 60}}>
      {[['BAKER', 'The Great Fire of London, 1666'], ['TITANIC', 'Steerage, 1912']].map(([a, b], i) => (
        <div key={a} style={{transform: `scale(${pop(f, 20 + i * 10, 10)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={pill(i ? '#9CC7D8' : '#FFD12E', NAVY, 76)}>{a}</div>
          <div style={{fontFamily: LILITA, fontSize: 34, color: '#E8E4F0'}}>{b}</div>
        </div>
      ))}
    </div>
    <div style={{fontFamily: LILITA, fontSize: 40, color: '#FFD12E', opacity: interpolate(f, [50, 62], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>COMMENT YOUR VOTE</div>
  </AbsoluteFill>
);
