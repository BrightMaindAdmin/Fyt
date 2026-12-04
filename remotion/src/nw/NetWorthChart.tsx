import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ANTON, PLEX} from '../fonts';
import {Ev, Key, Pt, fmtFull, fmtShort, frameAt, niceStep, rawMax, rawMin, timeAt, valueAt} from './chart';

export const C = {
  bg: '#07090d', grid: 'rgba(255,255,255,0.07)', axis: 'rgba(255,255,255,0.45)',
  up: '#2ee59d', down: '#ff4d5e', gold: '#ffc83d', text: '#f4f6fa', dim: 'rgba(244,246,250,0.55)',
};

type Props = {
  pts: Pt[]; events: Ev[]; keys: Key[];
  x: number; y: number; w: number; h: number; // plot box
  startYear?: number;
};

const SMOOTH = 18; // frames of axis easing

export const NetWorthChart: React.FC<Props> = ({pts, events, keys, x, y, w, h, startYear = 1989}) => {
  const f = useCurrentFrame();
  const T = timeAt(keys, f);
  // axis ranges, eased by averaging the raw target over the last SMOOTH frames (deterministic per frame)
  let mx = 0, mn = 0;
  for (let k = 0; k < SMOOTH; k++) {
    const tk = timeAt(keys, Math.max(0, f - k));
    mx += rawMax(pts, tk); mn += rawMin(pts, tk, Math.max(startYear, tk - Math.max(10, (tk - startYear) * 0.45)));
  }
  mx = (mx / SMOOTH) * 1.18;
  mn = Math.min(0, (mn / SMOOTH) * 1.25 - mx * 0.04);
  // rolling window: full history early on, then the last ~45% of the story so recent swings get room
  const win = Math.max(10, (T - startYear) * 0.45);
  const x0 = Math.max(startYear, T - win), x1 = Math.max(startYear + 2, T + (T - x0) * 0.06);
  const sx = (t: number) => x + ((t - x0) / (x1 - x0)) * w;
  const sy = (v: number) => y + h - ((v - mn) / (mx - mn)) * h;

  // sample the line
  const N = 700;
  const samples: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = x0 + ((T - x0) * i) / N;
    samples.push([t, valueAt(pts, t)]);
  }
  // split into rising/falling runs for colour
  const runs: {up: boolean; d: string}[] = [];
  for (let i = 1; i < samples.length; i++) {
    const up = samples[i][1] >= samples[i - 1][1] - 1e-9;
    const a = `${sx(samples[i - 1][0]).toFixed(1)},${sy(samples[i - 1][1]).toFixed(1)}`;
    const b = `${sx(samples[i][0]).toFixed(1)},${sy(samples[i][1]).toFixed(1)}`;
    const last = runs[runs.length - 1];
    if (last && last.up === up) last.d += ` L${b}`;
    else runs.push({up, d: `M${a} L${b}`});
  }
  const area = `M${sx(x0)},${sy(Math.max(mn, 0))} ` + samples.map(([t, v]) => `L${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ') + ` L${sx(T)},${sy(0)} Z`;

  const V = valueAt(pts, T);
  const Vprev = valueAt(pts, timeAt(keys, Math.max(0, f - 6)));
  const rising = V >= Vprev;
  const headCol = V >= 1e12 ? C.gold : rising ? C.up : C.down;

  // y ticks
  const step = niceStep(mx - mn, 4);
  const ticks: number[] = [];
  for (let v = Math.ceil(mn / step) * step; v <= mx; v += step) ticks.push(v);
  // x ticks
  const span = x1 - x0;
  const xs = span < 6 ? 1 : span < 14 ? 2 : 5;
  const xticks: number[] = [];
  for (let yr = Math.ceil(x0 / xs) * xs; yr <= x1; yr += xs) xticks.push(yr);

  // trillion line
  const showT = mx > 7e11;

  return (
    <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="nwArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={headCol} stopOpacity={0.28} />
          <stop offset="1" stopColor={headCol} stopOpacity={0} />
        </linearGradient>
        <filter id="nwGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <clipPath id="nwClip"><rect x={x - 4} y={y - 40} width={w + 8} height={h + 44} /></clipPath>
      </defs>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={x} x2={x + w} y1={sy(v)} y2={sy(v)} stroke={v === 0 ? C.axis : C.grid} strokeWidth={v === 0 ? 2 : 1.5} />
          <text x={x - 18} y={sy(v) + 9} fill={C.dim} fontFamily={PLEX} fontSize={26} fontWeight={500} textAnchor="end">{fmtShort(v)}</text>
        </g>
      ))}
      {xticks.map((yr) => (
        <text key={yr} x={sx(yr)} y={y + h + 44} fill={C.dim} fontFamily={PLEX} fontSize={26} fontWeight={500} textAnchor="middle">{yr}</text>
      ))}
      {showT && (
        <g opacity={interpolate(mx, [7e11, 9e11], [0, 1], {extrapolateRight: 'clamp'})}>
          <line x1={x} x2={x + w} y1={sy(1e12)} y2={sy(1e12)} stroke={C.gold} strokeWidth={2} strokeDasharray="10 10" />
          <text x={x + 12} y={sy(1e12) - 14} fill={C.gold} fontFamily={PLEX} fontSize={24} fontWeight={700}>$1 TRILLION</text>
        </g>
      )}
      <g clipPath="url(#nwClip)">
        <path d={area} fill="url(#nwArea)" />
        {runs.map((r, i) => (
          <path key={i} d={r.d} fill="none" stroke={r.up ? C.up : C.down} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        ))}
      </g>
      {/* event pins */}
      {events.filter((e) => e.t <= T + 1e-6 && e.t >= x0).map((e) => {
        const pf = frameAt(keys, e.t);
        const age = f - pf;
        const ex = sx(e.t), ey = sy(valueAt(pts, e.t));
        const col = e.tone === 'gold' ? C.gold : e.tone === 'down' ? C.down : C.up;
        const lab = interpolate(age, [0, 6, 75, 95], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const pop = interpolate(age, [0, 8], [1.8, 1], {extrapolateRight: 'clamp'});
        const below = e.tone === 'down' && ey < y + h - 140;
        const ly = below ? ey + 70 : ey - 62;
        const tw = e.label.length * 17 + 36;
        const lx = Math.min(Math.max(ex, x + tw / 2), x + w - tw / 2);
        return (
          <g key={e.t}>
            <circle cx={ex} cy={ey} r={8 * pop} fill={C.bg} stroke={col} strokeWidth={4} />
            {lab > 0.01 && (
              <g opacity={lab} transform={`translate(0 ${(1 - lab) * 12})`}>
                <line x1={ex} y1={ey + (below ? 10 : -10)} x2={ex} y2={ly + (below ? -26 : 14)} stroke={col} strokeWidth={2} opacity={0.6} />
                <rect x={lx - tw / 2} y={ly - 26} width={tw} height={44} rx={10} fill="rgba(7,9,13,0.85)" stroke={col} strokeWidth={2} />
                <text x={lx} y={ly + 5} fill={C.text} fontFamily={PLEX} fontWeight={600} fontSize={27} textAnchor="middle">{e.label}</text>
              </g>
            )}
          </g>
        );
      })}
      {/* head */}
      <circle cx={sx(T)} cy={sy(V)} r={11} fill={headCol} filter="url(#nwGlow)" />
    </svg>
  );
};

export const Counter: React.FC<{pts: Pt[]; keys: Key[]; x: number; y: number; size?: number; align?: 'left' | 'right'}> = ({pts, keys, x, y, size = 96, align = 'right'}) => {
  const f = useCurrentFrame();
  const T = timeAt(keys, f);
  const V = valueAt(pts, T);
  const Vp = valueAt(pts, timeAt(keys, Math.max(0, f - 6)));
  const col = V >= 1e12 ? C.gold : V >= Vp ? C.up : C.down;
  return (
    <div style={{position: 'absolute', top: y, [align === 'right' ? 'right' : 'left']: x, textAlign: align, fontFamily: ANTON, color: col, fontSize: size, lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: 1, textShadow: `0 0 30px ${col}55`}}>
      {fmtFull(V)}
      <div style={{fontFamily: PLEX, fontWeight: 600, fontSize: size * 0.26, color: C.dim, letterSpacing: 4, marginTop: 10}}>NET WORTH · {Math.floor(T)}</div>
    </div>
  );
};
