// Ep05 kit: the bright Whyre look (provisional, chosen 1 Dec 2026 after the style lab) and the episode's props.
// Bright palette: warm daylight wall + wooden table, dark teal ink, amber (#E09400 on light) as the one signal.
import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {FONT, lerp, Pt} from '../Parts';

export const BR = {
  wallA: '#FFF7EA', wallB: '#F4DFC2', table: '#D79A5C', tableTop: '#E8B57D', tableEdge: '#B97C45',
  ink: '#163238', sub: '#5B7479', faint: '#A9B7BB', amber: '#E09400', amberL: '#FFC54D', amberD: '#B87A0A',
  panel: '#FFFFFF', edge: '#D9E1E4', soft: '#EEF2F3', sky: '#BFE3F5', red: '#E5533D', gold: '#D9A441',
};
export const inOut = Easing.inOut(Easing.cubic);
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ---------- background: warm wall, a window, and a table line (table can be hidden for close-ups)
export const BrightBg: React.FC<{table?: number; window?: number; g?: number}> = ({table = 1, window = 1, g = 0}) => (
  <AbsoluteFill>
    <svg width={1080} height={1920}>
      <defs>
        <linearGradient id="brWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={BR.wallA} /><stop offset="1" stopColor={BR.wallB} /></linearGradient>
        <pattern id="brDots" width={60} height={60} patternUnits="userSpaceOnUse" patternTransform={`translate(${-g * 0.4} ${-g * 0.6})`}>
          <circle cx={30} cy={30} r={2} fill={BR.wallB} />
        </pattern>
      </defs>
      <rect width={1080} height={1920} fill="url(#brWall)" />
      <rect width={1080} height={1920} fill="url(#brDots)" opacity={0.9} />
      {window > 0 ? (
        <g opacity={window}>
          <rect x={720} y={470} width={280} height={330} rx={14} fill={BR.sky} stroke="#FFFFFF" strokeWidth={20} />
          <line x1={860} y1={470} x2={860} y2={800} stroke="#FFFFFF" strokeWidth={12} />
          <circle cx={950} cy={540} r={34} fill="#FFE08A" />
        </g>
      ) : null}
      {table > 0 ? (
        <g opacity={table}>
          <rect x={0} y={1330} width={1080} height={590} fill={BR.table} />
          <rect x={0} y={1330} width={1080} height={36} fill={BR.tableTop} />
          <rect x={0} y={1366} width={1080} height={8} fill={BR.tableEdge} opacity={0.6} />
        </g>
      ) : null}
    </svg>
  </AbsoluteFill>
);

// ---------- title band + source tag (cold open only), same build as the dark house style
export const TitleBand: React.FC<{a: string; b: string; tag: string; o: number; bump?: number}> = ({a, b, tag, o, bump = 1}) => (
  <g transform={`translate(540 250) scale(${bump})`} opacity={o}>
    <rect x={-490} y={-148} width={980} height={292} rx={30} fill={CUT.scan} opacity={0.86} />
    <text y={-34} textAnchor="middle" fontFamily={ANTON} fontSize={108} letterSpacing={2} fill={BR.amberL}>{a}</text>
    <text y={64} textAnchor="middle" fontFamily={ANTON} fontSize={92} letterSpacing={4} fill="#E8F3EE">{b}</text>
    <text y={118} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={30} letterSpacing={2} fill="#8FB3AD">{tag}</text>
  </g>
);

// small pill label (on-screen facts, dates)
export const Chip: React.FC<{x: number; y: number; text: string; o?: number; s?: number; dark?: boolean; size?: number}> = ({x, y, text, o = 1, s = 1, dark, size = 34}) => {
  if (o <= 0.01) return null;
  const w = text.length * size * 0.58 + 60;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.7} rx={size * 0.85} fill={dark ? BR.ink : BR.panel} stroke={dark ? BR.ink : BR.edge} strokeWidth={3} />
      <text y={size * 0.32} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={size} fill={dark ? '#FFFFFF' : BR.ink}>{text}</text>
    </g>
  );
};

// ---------- phone (front view), centred on (x, y); children drawn in screen-local coordinates (0..sw, 0..sh)
export const PHONE = {w: 420, h: 840, sw: 380, sh: 790};
export const Phone: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-PHONE.w / 2 + 14} y={-PHONE.h / 2 + 26} width={PHONE.w} height={PHONE.h} rx={64} fill="#000" opacity={0.2} style={{filter: 'blur(18px)'}} />
    <rect x={-PHONE.w / 2} y={-PHONE.h / 2} width={PHONE.w} height={PHONE.h} rx={64} fill="#1C2427" stroke="#0E1416" strokeWidth={3} />
    <rect x={-PHONE.sw / 2} y={-PHONE.sh / 2} width={PHONE.sw} height={PHONE.sh} rx={44} fill={BR.panel} />
    <rect x={-60} y={-PHONE.sh / 2 + 18} width={120} height={30} rx={15} fill="#1C2427" />
    <g transform={`translate(${-PHONE.sw / 2} ${-PHONE.sh / 2})`}>{children}</g>
  </g>
);

// ---------- bank building (front view), base centre at (x, y)
export const Bank: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={230} ry={22} fill="#000" opacity={0.15} style={{filter: 'blur(10px)'}} />
    <rect x={-200} y={-40} width={400} height={40} rx={6} fill={BR.edge} />
    {[-150, -75, 0, 75, 150].map((cx) => <rect key={cx} x={cx - 20} y={-300} width={40} height={260} rx={8} fill={BR.panel} stroke={BR.edge} strokeWidth={4} />)}
    <rect x={-210} y={-330} width={420} height={36} rx={6} fill={BR.edge} />
    <path d="M -230 -330 L 0 -450 L 230 -330 Z" fill={BR.panel} stroke={BR.edge} strokeWidth={6} />
    <text y={-350} textAnchor="middle" fontFamily={ANTON} fontSize={52} letterSpacing={6} fill={BR.ink}>BANK</text>
  </g>
);

// ---------- key token (amber), centred, pointing right
export const Key: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number; glow?: number}> = ({x, y, s = 1, rot = 0, o = 1, glow = 0}) => {
  if (o <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      {glow > 0 ? <circle r={90} fill={BR.amberL} opacity={0.35 * glow} style={{filter: 'blur(16px)'}} /> : null}
      <circle cx={-40} cy={0} r={34} fill={BR.amber} stroke={BR.amberD} strokeWidth={5} />
      <circle cx={-40} cy={0} r={13} fill={BR.wallA} />
      <rect x={-8} y={-10} width={92} height={20} rx={6} fill={BR.amber} stroke={BR.amberD} strokeWidth={4} />
      <rect x={52} y={8} width={14} height={22} rx={3} fill={BR.amber} stroke={BR.amberD} strokeWidth={4} />
      <rect x={70} y={8} width={14} height={30} rx={3} fill={BR.amber} stroke={BR.amberD} strokeWidth={4} />
    </g>
  );
};

// ---------- padlock: body centred at (x, y); open 0..1 lifts the shackle; face = children drawn in body-local coords
// (body is 360 x 300, origin at its centre); crack 0..1 draws an amber zigzag across the body; shatter 0..1 breaks it apart
const CRACK: Pt[] = [[-150, -110], [-80, -60], [-110, -10], [-20, 20], [-60, 70], [40, 100], [150, 140]];
export const Padlock: React.FC<{x: number; y: number; s?: number; open?: number; crack?: number; shatter?: number; o?: number; body?: string; face?: React.ReactNode; hair?: number}> = ({
  x, y, s = 1, open = 0, crack = 0, shatter = 0, o = 1, body = BR.ink, face, hair = 0,
}) => {
  if (o <= 0.01) return null;
  const lift = -70 * open;
  const halves = [-1, 1].map((d) => ({dx: d * 140 * shatter, dy: 120 * shatter * shatter, r: d * 18 * shatter}));
  const crackLen = (() => { let L = 0; for (let i = 1; i < CRACK.length; i++) L += Math.hypot(CRACK[i][0] - CRACK[i - 1][0], CRACK[i][1] - CRACK[i - 1][1]); return L; })();
  const crackD = 'M ' + CRACK.map((p) => p.join(' ')).join(' L ');
  const shackle = <path d={`M -100 -150 L -100 ${-230 + lift} A 100 100 0 0 1 100 ${-230 + lift} L 100 ${-150 + (open > 0.5 ? -40 : 0)}`} fill="none" stroke="#9AA9AE" strokeWidth={40} strokeLinecap="round" />;
  const bodyEl = (
    <g>
      <rect x={-180} y={-150} width={360} height={300} rx={46} fill={body} />
      <rect x={-180} y={-150} width={360} height={300} rx={46} fill="none" stroke="#0B1F23" strokeWidth={6} opacity={0.6} />
      {face}
      {crack > 0 ? (
        <g>
          <path d={crackD} fill="none" stroke={BR.amberL} strokeWidth={22} opacity={0.35} strokeDasharray={crackLen} strokeDashoffset={crackLen * (1 - crack)} style={{filter: 'blur(6px)'}} />
          <path d={crackD} fill="none" stroke={BR.amber} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={crackLen} strokeDashoffset={crackLen * (1 - crack)} />
        </g>
      ) : null}
      {hair > 0 ? <path d={crackD} fill="none" stroke={BR.amberL} strokeWidth={3} opacity={hair} strokeLinejoin="round" /> : null}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={170} rx={190} ry={24} fill="#000" opacity={0.15 * (1 - shatter)} style={{filter: 'blur(10px)'}} />
      {shatter <= 0 ? (<>{shackle}{bodyEl}</>) : halves.map((h, i) => (
        <g key={i} transform={`translate(${h.dx} ${h.dy}) rotate(${h.r})`} opacity={1 - shatter * 0.8}>
          <clipPath id={`half${i}`}><rect x={i ? 0 : -400} y={-400} width={400} height={800} /></clipPath>
          <g clipPath={`url(#half${i})`}>{shackle}{bodyEl}</g>
        </g>
      ))}
    </g>
  );
};

// ---------- quantum computer: the gold "chandelier" (stacked plates + wires), centred at top of the plates
export const QChip: React.FC<{x: number; y: number; s?: number; o?: number; t?: number; label?: boolean}> = ({x, y, s = 1, o = 1, t = 0, label = true}) => {
  if (o <= 0.01) return null;
  const plates = [0, 90, 170, 240];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <line x1={0} y1={-200} x2={0} y2={0} stroke={BR.sub} strokeWidth={6} />
      {plates.map((py, i) => {
        const w = 220 - i * 36;
        return (
          <g key={i}>
            {i < plates.length - 1 ? [-0.6, -0.2, 0.2, 0.6].map((k) => (
              <path key={k} d={`M ${k * w} ${py} C ${k * w * 1.1} ${py + 30}, ${k * (w - 36) * 0.9} ${plates[i + 1] - 30}, ${k * (w - 36)} ${plates[i + 1]}`} fill="none" stroke={BR.amber} strokeWidth={4} />
            )) : null}
            <ellipse cx={0} cy={py} rx={w / 2 + 10} ry={16} fill={BR.gold} stroke={BR.amberD} strokeWidth={4} />
          </g>
        );
      })}
      <circle cx={0} cy={270} r={16} fill={BR.amberL} opacity={0.6 + 0.4 * Math.sin(t / 4)} />
      {label ? <text y={330} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={3} fill={BR.sub}>QUANTUM COMPUTER</text> : null}
    </g>
  );
};

// ---------- the lattice: a square dot grid with spacing d, n x n, centred; `key` = key position (grid units, off-lattice)
export const DotGrid: React.FC<{cx: number; cy: number; n: number; d: number; o?: number; ink?: string; r?: number; skew?: number}> = ({cx, cy, n, d, o = 1, ink = BR.ink, r = 7, skew = 0}) => {
  const dots: React.ReactNode[] = [];
  const h = ((n - 1) * d) / 2;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = -h + i * d + skew * (j - (n - 1) / 2) * d, y = -h + j * d;
    dots.push(<circle key={`${i}-${j}`} cx={x} cy={y} r={r} fill={ink} />);
  }
  return <g transform={`translate(${cx} ${cy})`} opacity={o}>{dots}</g>;
};

// ---------- paper stack with a label; drop 0..1 (slams in from above)
export const PaperStack: React.FC<{x: number; y: number; drop: number; label: string; sub: string}> = ({x, y, drop, label, sub}) => {
  if (drop <= 0) return null;
  const dy = (1 - Math.min(1, drop)) * -700;
  return (
    <g transform={`translate(${x} ${y + dy})`}>
      <ellipse cx={0} cy={40} rx={260} ry={26} fill="#000" opacity={0.18} style={{filter: 'blur(10px)'}} />
      {Array.from({length: 14}).map((_, i) => (
        <rect key={i} x={-220 + (i % 3) * 4} y={20 - i * 16} width={440} height={22} rx={4} fill={i % 2 ? '#FFFFFF' : '#F3EEE4'} stroke={BR.edge} strokeWidth={2} />
      ))}
      <rect x={-220} y={-230} width={440} height={30} rx={4} fill="#FFFFFF" stroke={BR.edge} strokeWidth={2} />
      <text y={-280} textAnchor="middle" fontFamily={ANTON} fontSize={86} letterSpacing={3} fill={BR.ink}>{label}</text>
      <text y={110} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={32} fill={BR.sub}>{sub}</text>
    </g>
  );
};

// ---------- digit wall: `n` digits shown (deterministic pseudo-digits), wrapped into a block of width w
export const digitsOf = (n: number) => {
  let s = '1';
  for (let i = 1; i < n; i++) { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; s += String(Math.floor((x - Math.floor(x)) * 10)); }
  return s;
};
export const DigitBlock: React.FC<{x: number; y: number; n: number; shown: number; per: number; size: number; col?: string; o?: number; hot?: string; hotN?: number}> = ({
  x, y, n, shown, per, size, col = BR.ink, o = 1, hot = BR.amber, hotN = 0,
}) => {
  // hotN > 0: the newest hotN digits are drawn in `hot` (the "writing head"), the newest one a touch bigger
  const k = Math.max(0, Math.round(shown));
  const s = digitsOf(n).slice(0, k);
  const rows: string[] = [];
  for (let i = 0; i < s.length; i += per) rows.push(s.slice(i, i + per));
  const live = hotN > 0 && k < n;
  return (
    <g opacity={o}>
      {rows.map((r, i) => {
        const start = i * per;
        const hotFrom = live ? Math.max(start, k - hotN) - start : r.length;
        const cold = r.slice(0, Math.max(0, hotFrom)), warm = r.slice(Math.max(0, hotFrom));
        return (
          <text key={i} x={x} y={y + i * size * 1.12} fontFamily={FONT} fontWeight={700} fontSize={size} fill={col} style={{fontVariantNumeric: 'tabular-nums'}} letterSpacing={1}>
            {cold}
            {warm ? <tspan fill={hot}>{warm.slice(0, -1)}<tspan fontSize={size * 1.25} dy={size * 0.05}>{warm.slice(-1)}</tspan></tspan> : null}
          </text>
        );
      })}
    </g>
  );
};

// a tick badge
export const Tick: React.FC<{x: number; y: number; p: number; label?: string}> = ({x, y, p, label}) => {
  if (p <= 0.01) return null;
  const s = 0.6 + 0.4 * Math.min(1, p);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, p * 1.5)}>
      <circle r={70} fill={BR.panel} stroke={BR.edge} strokeWidth={6} />
      <path d="M -32 2 L -8 26 L 36 -24" fill="none" stroke={BR.amber} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      {label ? <text y={118} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill={BR.sub}>{label}</text> : null}
    </g>
  );
};
export const L = lerp;
