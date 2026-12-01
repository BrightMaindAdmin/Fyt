// Ep04 cover, 4:5-safe version of thumbnails/src/Ep04Thumb.tsx (1 Dec 2026): headline, wave and band scaled 0.88 about
// the centre so nothing crosses Instagram's 4:5 crop (y 285-1635). Background and logo unchanged.
// Ep04 Shorts thumbnail (1080x1920). Title: "Tidal Is Deleting 27 Million Songs Nobody Played".
// Text "27M GONE". Subject: a song's sound wave, cut open by the scan band; inside, the spectrum shows the AI
// fingerprint (faint, evenly spaced spikes). One spike circled.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ANTON} from '../fonts';
import {Background, C} from '../Parts';
import {CUT} from '../brand';
import {Mark, Ring} from '../../../thumbnails/src/parts';

// deterministic pseudo-random 0..1
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
};

const WX0 = 50, WX1 = 1030, WY = 1290; // wave strip
const BX0 = 300, BX1 = 780;            // scan band
const BY0 = 950, BY1 = 1630;

// music-app style waveform: rounded bars, louder in the middle
const Wave: React.FC = () => {
  const n = 34, gap = (WX1 - WX0) / n, bw = gap * 0.56;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const x = WX0 + i * gap + gap / 2;
        const env = 0.45 + 0.55 * Math.sin((i / (n - 1)) * Math.PI);
        const h = 40 + 220 * env * (0.35 + 0.65 * rnd(i));
        return <rect key={i} x={x - bw / 2} y={WY - h / 2} width={bw} height={h} rx={bw / 2} fill={C.cream} />;
      })}
    </g>
  );
};

// inside the band: a spectrum. Noise floor plus a comb of evenly spaced spikes (the decoder fingerprint).
const SPIKES = [0, 1, 2, 3].map((k) => BX0 + 75 + k * 110);
const Spectrum: React.FC = () => {
  const base = BY1 - 110;
  let d = `M ${BX0} ${base}`;
  for (let x = BX0; x <= BX1; x += 4) {
    const noise = 18 + 26 * rnd(x * 0.37) + 20 * Math.sin(x / 23);
    d += ` L ${x} ${base - noise}`;
  }
  return (
    <g>
      <path d={`${d} L ${BX1} ${base} Z`} fill={CUT.lo} opacity={0.55} />
      <path d={d} fill="none" stroke={C.cream} strokeWidth={3} opacity={0.6} />
      {SPIKES.map((x) => (
        <g key={x}>
          <line x1={x} x2={x} y1={base} y2={base - 340} stroke={C.gold} strokeWidth={12} strokeLinecap="round"
            style={{filter: `drop-shadow(0 0 10px ${C.gold})`}} />
          <circle cx={x} cy={base - 340} r={12} fill={C.gold} />
        </g>
      ))}
      {/* equal-spacing ticks under the comb */}
      {SPIKES.slice(0, -1).map((x) => (
        <path key={`t${x}`} d={`M ${x + 14} ${base + 40} H ${x + 96}`} stroke={C.gold} strokeWidth={4} opacity={0.8} />
      ))}
      <line x1={BX0} x2={BX1} y1={base} y2={base} stroke={C.cream} strokeWidth={3} opacity={0.5} />
    </g>
  );
};

export const Ep04Cover: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <defs>
          <mask id="cutout">
            <rect width={1080} height={1920} fill="#fff" />
            <rect x={BX0} y={BY0} width={BX1 - BX0} height={BY1 - BY0} fill="#000" />
          </mask>
        </defs>
        <g transform="translate(540 960) scale(0.88) translate(-540 -960)">{/* 4:5-safe: content pulled inside y 285-1635 */}
        {/* headline */}
        <text x={540} y={600} textAnchor="middle" fill={C.gold} fontFamily={ANTON} fontSize={360} letterSpacing={6}>27M</text>
        <text x={540} y={800} textAnchor="middle" fill={C.cream} fontFamily={ANTON} fontSize={190} letterSpacing={16}>GONE</text>
        {/* the song, with the band cut out of it */}
        <g mask="url(#cutout)"><Wave /></g>
        <rect x={BX0} y={BY0} width={BX1 - BX0} height={BY1 - BY0} fill={CUT.scan} />
        <Spectrum />
        <path d={`M ${BX0} ${BY0} V ${BY1} M ${BX1} ${BY0} V ${BY1}`} stroke={C.gold} strokeWidth={8} />
        <Ring cx={SPIKES[2]} cy={BY1 - 110 - 330} rx={105} ry={105} rot={-40} />
        </g>
        <Mark x={960} y={1790} s={1.3} />
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);
