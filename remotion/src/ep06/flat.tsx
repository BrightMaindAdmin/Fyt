// Ep06 2D (SVG) parts: rooftop silhouette, telescope field with satellite streaks.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {rnd} from './kit3d';

// flat ink rooftops along the bottom of a night-sky shot, with a thin bone rim
export const Rooftop: React.FC<{t: number}> = ({t}) => {
  const y0 = 1330 + 6 * Math.sin(t / 50);
  const d = `M0 1920 L0 ${y0 + 40} L90 ${y0 + 40} L90 ${y0 - 20} L120 ${y0 - 20} L120 ${y0 + 10} L250 ${y0 - 80} L380 ${y0 + 10} L380 ${y0 + 60}
    L470 ${y0 + 60} L470 ${y0 - 10} L640 ${y0 - 120} L700 ${y0 - 80} L700 ${y0 - 140} L740 ${y0 - 140} L740 ${y0 - 55} L810 ${y0 - 10}
    L810 ${y0 + 30} L930 ${y0 + 30} L930 ${y0 - 40} L1000 ${y0 - 70} L1080 ${y0 - 40} L1080 1920 Z`;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <path d={d} fill="#021012" stroke={CUT.lo} strokeWidth={3} strokeLinejoin="round" />
        {/* aerial */}
        <g stroke={CUT.lo} strokeWidth={4} strokeLinecap="round">
          <line x1={250} y1={y0 - 80} x2={250} y2={y0 - 190} />
          <line x1={205} y1={y0 - 165} x2={295} y2={y0 - 165} />
          <line x1={215} y1={y0 - 140} x2={285} y2={y0 - 140} />
        </g>
        {/* two warm windows */}
        <rect x={150} y={y0 + 90} width={46} height={60} fill="#1D3438" />
        <rect x={560} y={y0 + 20} width={46} height={60} fill="#3A3020" />
      </svg>
    </AbsoluteFill>
  );
};

// telescope eyepiece: stars, then satellite streaks. mode "millions": streaks pile up until the field is white;
// mode "today": a handful drawn slowly. t = local frame in that phase.
const CX = 540, CY = 790, R = 400;
const streak = (i: number) => {
  const a = rnd(i, 201) * Math.PI;
  const off = (rnd(i, 202) - 0.5) * 1.7 * R;
  const dx = Math.cos(a), dy = Math.sin(a);
  const px = CX - dy * off, py = CY + dx * off;
  const half = Math.sqrt(Math.max(0, R * R - off * off));
  return {x1: px - dx * half, y1: py - dy * half, x2: px + dx * half, y2: py + dy * half};
};
export const Scope: React.FC<{mode: 'millions' | 'today'; t: number; births: number[]; label: string; zoom?: number}> = ({mode, t, births, label, zoom = 1}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, ${CUT.teal} 0%, ${CUT.page} 60%, #021012 100%)`}}>
    <svg width={1080} height={1920}>
      <defs>
        <clipPath id="eye"><circle cx={CX} cy={CY} r={R} /></clipPath>
      </defs>
      <g transform={`translate(${CX} ${CY}) scale(${zoom}) translate(${-CX} ${-CY})`}>
        <circle cx={CX} cy={CY} r={R + 26} fill="#021012" stroke={CUT.lo} strokeWidth={6} />
        <circle cx={CX} cy={CY} r={R} fill="#03161A" />
        <g clipPath="url(#eye)">
          {[...Array(170)].map((_, i) => (
            <circle key={i} cx={CX - R + 2 * R * rnd(i, 211)} cy={CY - R + 2 * R * rnd(i, 212)} r={1.2 + 2.6 * rnd(i, 213) ** 3} fill={CUT.bone} opacity={0.5 + 0.5 * rnd(i, 214)} />
          ))}
          {/* a faint galaxy smudge, the thing being photographed */}
          <ellipse cx={CX + 60} cy={CY - 30} rx={90} ry={34} fill={CUT.mid} opacity={0.18} transform={`rotate(-24 ${CX + 60} ${CY - 30})`} />
          <ellipse cx={CX + 60} cy={CY - 30} rx={36} ry={14} fill={CUT.bone} opacity={0.28} transform={`rotate(-24 ${CX + 60} ${CY - 30})`} />
          {births.map((b, i) => {
            const age = t - b;
            if (age < 0) return null;
            const k = Math.min(1, age / (mode === 'today' ? 16 : 6));
            const s = streak(mode === 'today' ? i * 7 + 3 : i);
            return (
              <line key={i} x1={s.x1} y1={s.y1} x2={s.x1 + (s.x2 - s.x1) * k} y2={s.y1 + (s.y2 - s.y1) * k}
                stroke="#FFF1D2" strokeWidth={mode === 'today' ? 5 : 3.5} strokeLinecap="round" opacity={mode === 'today' ? 0.95 : 0.75} />
            );
          })}
        </g>
        {/* crosshair ticks */}
        <g stroke={CUT.mid} strokeWidth={4} opacity={0.6}>
          <line x1={CX - R - 40} y1={CY} x2={CX - R + 10} y2={CY} /><line x1={CX + R - 10} y1={CY} x2={CX + R + 40} y2={CY} />
          <line x1={CX} y1={CY - R - 40} x2={CX} y2={CY - R + 10} /><line x1={CX} y1={CY + R - 10} x2={CX} y2={CY + R + 40} />
        </g>
      </g>
      <text x={540} y={1340} textAnchor="middle" fontFamily={ANTON} fontSize={84} letterSpacing={4} fill={mode === 'millions' ? CUT.amber : CUT.bone}
        style={{paintOrder: 'stroke'}} stroke={CUT.scan} strokeWidth={10}>{label}</text>
    </svg>
  </AbsoluteFill>
);
