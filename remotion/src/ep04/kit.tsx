// Ep04 kit: generic song rows and tiles, bots, waveforms and the AI "fingerprint" spectrum.
// No real app UI or logos: everything is a plain diagram in the house style. The spectrum matches the ep04 thumbnail
// (thumbnails/ep04-thumb.png): dark scan fill, grey noise floor, evenly spaced amber spikes with dot tips, spacing ticks.
import React from 'react';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {rng} from '../ai';
import {C, FONT} from '../Parts';
export {Whip} from '../ep03/kit';

const hash = (n: number) => { const h = Math.sin(n * 127.1 + 31.7) * 43758.5453; return h - Math.floor(h); };

// a mini waveform: n bars across w, heights from a seed; amp scales all bars
export const Waveform: React.FC<{x: number; y: number; w: number; h: number; n?: number; seed?: number; amp?: number; col?: string; bw?: number; t?: number}> = ({x, y, w, h, n = 24, seed = 1, amp = 1, col = C.cream, bw, t = 0}) => {
  const step = w / n, b = bw ?? step * 0.5;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const v = 0.25 + 0.75 * hash(seed * 97 + i) * (0.7 + 0.3 * Math.sin(t * 0.25 + i * 0.9 + seed));
        const hh = Math.max(4, h * v * amp);
        return <rect key={i} x={x + i * step + (step - b) / 2} y={y - hh / 2} width={b} height={hh} rx={b / 2} fill={col} />;
      })}
    </g>
  );
};

// a track row in a generic library list (w x 96). Content can be greyed (deleted), the play count highlighted, the artist replaced.
export const ROW_H = 96;
export const SongRow: React.FC<{x: number; y: number; w: number; k: number; hi?: number; artist?: string; strike?: number; o?: number}> = ({x, y, w, k, hi = 0, artist, strike = 0, o = 1}) => {
  const id = 1000 + Math.floor(hash(k) * 8999);
  const mins = 1 + Math.floor(hash(k + 5) * 3), secs = Math.floor(hash(k + 9) * 59);
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={ROW_H - 10} rx={14} fill={CUT.teal} stroke={hi > 0.5 ? C.gold : 'none'} strokeWidth={4} />
      <rect x={x + 14} y={y + 12} width={62} height={62} rx={8} fill={CUT.scan} />
      <Waveform x={x + 20} y={y + 43} w={50} h={36} n={7} seed={k} />
      <text x={x + 96} y={y + 40} fontFamily={FONT} fontWeight={600} fontSize={32} fill={C.cream}>Untitled {id}</text>
      <text x={x + 96} y={y + 76} fontFamily={artist ? ANTON : FONT} fontWeight={600} fontSize={artist ? 34 : 26} letterSpacing={artist ? 6 : 0} fill={artist ? C.gold : C.dim}>{artist ?? `Unknown artist · ${mins}:${String(secs).padStart(2, '0')}`}</text>
      <text x={x + w - 28} y={y + 56} textAnchor="end" fontFamily={hi > 0.5 ? ANTON : FONT} fontWeight={700} fontSize={hi > 0.5 ? 36 : 28} letterSpacing={hi > 0.5 ? 2 : 0} fill={hi > 0.5 ? C.gold : C.dim}>{hi > 0.5 ? '0 PLAYS' : '0 plays'}</text>
      {strike > 0 ? <line x1={x + 10} x2={x + 10 + (w - 20) * Math.min(1, strike)} y1={y + 43} y2={y + 43} stroke={C.red} strokeWidth={6} strokeLinecap="round" /> : null}
    </g>
  );
};

// a small square song tile with a waveform (for walls of songs). s = scale, flag = 0..1 amber outline (detected)
export const SongTile: React.FC<{x: number; y: number; s?: number; k: number; flag?: number; o?: number}> = ({x, y, s = 1, k, flag = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-50} y={-50} width={100} height={100} rx={14} fill={CUT.teal} stroke={flag > 0.5 ? C.gold : C.mid} strokeWidth={flag > 0.5 ? 6 : 3} />
    <Waveform x={-36} y={0} w={72} h={56} n={9} seed={k} col={flag > 0.5 ? C.gold : C.cream} />
  </g>
);

// robot-head bot (not a person): rounded head, two eyes, antenna; lit = playing (amber eyes + play ring)
export const Bot: React.FC<{x: number; y: number; s?: number; lit?: number; t?: number; o?: number}> = ({x, y, s = 1, lit = 0, t = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <line x1={0} y1={-46} x2={0} y2={-30} stroke={C.cream} strokeWidth={4} />
    <circle cx={0} cy={-50} r={6} fill={lit > 0.5 ? C.gold : C.cream} />
    <rect x={-34} y={-30} width={68} height={56} rx={16} fill={CUT.scan} stroke={C.cream} strokeWidth={4} />
    <circle cx={-13} cy={-4} r={7} fill={lit > 0.5 ? C.gold : C.mid} />
    <circle cx={13} cy={-4} r={7} fill={lit > 0.5 ? C.gold : C.mid} />
    <rect x={-14} y={11} width={28} height={5} rx={2.5} fill={C.mid} />
    {lit > 0.5 ? <circle cx={0} cy={-2} r={48} fill="none" stroke={C.gold} strokeWidth={3} strokeDasharray="10 8" transform={`rotate(${t * 6})`} opacity={0.8} /> : null}
  </g>
);

// the fingerprint spectrum (matches the thumbnail). Centred box (x, y, w, h). spikes = 0..1 rise; blur = 0..1 smear into the floor;
// n spikes evenly spaced; ticks under them; scanX (0..1 | null) draws a detector scan line; locked = spikes found so far
const noise = (() => { const r = rng(404); return Array.from({length: 160}, () => r()); })();
export const Spectrum: React.FC<{x: number; y: number; w: number; h: number; spikes?: number; blur?: number; n?: number; ticks?: number; scanX?: number | null; locked?: number; t?: number}> = ({
  x, y, w, h, spikes = 1, blur = 0, n = 4, ticks = 1, scanX = null, locked = 0, t = 0,
}) => {
  const x0 = x - w / 2, base = y + h / 2 - 90, top = y - h / 2 + 70;
  const floorPts = noise.map((v, i) => {
    const u = i / (noise.length - 1);
    const wob = 0.5 + 0.5 * Math.sin(u * 9 + 1) * Math.sin(u * 23 + t * 0.05);
    return [x0 + u * w, base - (14 + 40 * v * 0.6 + 30 * wob)] as [number, number];
  });
  const floorD = `M ${x0} ${base} ` + floorPts.map(([a, b]) => `L ${a.toFixed(1)} ${b.toFixed(1)}`).join(' ') + ` L ${x0 + w} ${base} Z`;
  const sx = (k: number) => x0 + (w * (k + 0.75)) / (n + 0.5);
  const peakH = (base - top) * spikes * (1 - 0.8 * blur);
  return (
    <g>
      <rect x={x0} y={y - h / 2} width={w} height={h} fill={CUT.scan} />
      <path d={floorD} fill={C.mid} opacity={0.35} stroke={C.mid} strokeWidth={2} />
      <line x1={x0} x2={x0 + w} y1={base} y2={base} stroke={C.mid} strokeWidth={3} opacity={0.8} />
      {Array.from({length: n}, (_, k) => {
        if (spikes <= 0.01) return null;
        const X = sx(k), bw = 6 + 60 * blur;
        const isLocked = k < locked;
        return (
          <g key={k}>
            {blur > 0.05 ? (
              <path d={`M ${X - bw * 2} ${base} Q ${X} ${base - peakH * 2.2} ${X + bw * 2} ${base} Z`} fill={C.gold} opacity={0.35 * (1 - blur * 0.4)} />
            ) : null}
            <line x1={X} x2={X} y1={base} y2={base - peakH} stroke={C.gold} strokeWidth={10 * (1 - blur * 0.7)} strokeLinecap="round" opacity={1 - blur * 0.6} style={{filter: `drop-shadow(0 0 10px ${C.gold})`}} />
            {blur < 0.5 ? <circle cx={X} cy={base - peakH} r={14 * (1 - blur)} fill={C.gold} /> : null}
            {isLocked ? <circle cx={X} cy={base - peakH} r={40} fill="none" stroke={C.gold} strokeWidth={5} /> : null}
          </g>
        );
      })}
      {ticks > 0.01 ? Array.from({length: n - 1}, (_, k) => (
        <line key={`t${k}`} x1={sx(k) + 16} x2={sx(k + 1) - 16} y1={base + 40} y2={base + 40} stroke={C.gold} strokeWidth={5} opacity={ticks * (1 - blur)} />
      )) : null}
      {scanX !== null ? <line x1={x0 + w * scanX} x2={x0 + w * scanX} y1={y - h / 2 + 10} y2={y + h / 2 - 10} stroke={C.goldL} strokeWidth={4} opacity={0.9} /> : null}
    </g>
  );
};
export const spikeX = (x: number, w: number, n: number, k: number) => x - w / 2 + (w * (k + 0.75)) / (n + 0.5);
