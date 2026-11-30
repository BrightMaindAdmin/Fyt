// Shared Cutaway building blocks: camera, background, callouts, captions, SFX, and small diagram parts.
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {ANTON, PLEX} from './fonts';
import {CUT, IsoStyle} from './brand';

export const C = {
  bg: CUT.page, bg2: CUT.teal, grid: '#12474e', gold: CUT.amber, goldD: '#b87a0a', goldL: '#ffd27a', field: CUT.bone, cream: CUT.bone, red: '#ff5a4e', dim: CUT.mid, mid: CUT.mid, // `mid` was missing until 30 Nov 2026: C.mid rendered as no fill (near-black text, invisible strokes)
};
export const FONT = PLEX;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const lerp = (f: number, a: number, b: number, from: number, to: number, e = ease) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

// ---------- background: drifting dot grid + vignette
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${C.bg2} 0%, ${C.bg} 70%)`}}>
      <svg width={1080} height={1920}>
        <defs>
          <pattern id="dots" width={60} height={60} patternUnits="userSpaceOnUse" patternTransform={`translate(${-f * 0.6} ${-f * 0.9})`}>
            <circle cx={30} cy={30} r={2.2} fill={C.grid} />
          </pattern>
        </defs>
        <rect width={1080} height={1920} fill="url(#dots)" opacity={0.7} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- camera: map figure units to the 1080x1920 frame, scale s around focus point (fx, fy) placed at (cx, cy)
// optional r = roll in degrees (the "slow orbit": small rotate + drift)
export type Cam = {s: number; fx: number; fy: number; cx?: number; cy?: number; r?: number};
export const camT = ({s, fx, fy, cx = 540, cy = 860, r = 0}: Cam) => `translate(${cx} ${cy}) rotate(${r}) scale(${s}) translate(${-fx} ${-fy})`;
export const camP = ({s, fx, fy, cx = 540, cy = 860, r = 0}: Cam, [x, y]: [number, number]): [number, number] => {
  const a = (r * Math.PI) / 180, dx = (x - fx) * s, dy = (y - fy) * s;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

// whole-frame figure drawing; `blurX` gives a horizontal motion blur (whips), `shake` a screen offset
export const FigFrame: React.FC<{cam: Cam; children: React.ReactNode; over?: React.ReactNode; blurX?: number; shake?: [number, number]}> = ({
  cam, children, over, blurX = 0, shake = [0, 0],
}) => (
  <AbsoluteFill className="iso cut">
    <IsoStyle />
    <svg width={1080} height={1920}>
      <defs>
        <filter id="whip" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${blurX} 0`} /></filter>
      </defs>
      <g transform={`translate(${shake[0]} ${shake[1]})`} filter={blurX > 0.3 ? 'url(#whip)' : undefined}>
        <g transform={camT(cam)}>{children}</g>
        {over}
      </g>
    </svg>
  </AbsoluteFill>
);

// deterministic shake: decays to 0 over `len` frames from `at`
export const shakeAt = (f: number, at: number, len: number, amp: number): [number, number] => {
  const t = f - at;
  if (t < 0 || t >= len) return [0, 0];
  const k = 1 - t / len;
  return [Math.sin(t * 2.7 + 1) * amp * k, Math.cos(t * 3.3) * amp * k];
};

// ---------- numbered part callout (Cutaway signature device)
// typed = label types in letter by letter instead of fading
export const Callout: React.FC<{p: number; n: number; at: [number, number]; to: [number, number]; text: string; typed?: boolean}> = ({p, n, at, to, text, typed}) => {
  const len = Math.hypot(to[0] - at[0], to[1] - at[1]);
  const right = to[0] >= at[0];
  const shown = typed ? text.slice(0, Math.ceil(text.length * lerp(p, 0.6, 1, 0, 1, (x) => x))) : text;
  return (
    <g opacity={Math.min(1, p * 3)}>
      <circle cx={at[0]} cy={at[1]} r={10 * p} fill={C.gold} />
      <line x1={at[0]} y1={at[1]} x2={to[0]} y2={to[1]} stroke={C.gold} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      <g opacity={lerp(p, 0.55, 1, 0, 1)} transform={`translate(${to[0]} ${to[1]})`}>
        <circle r={34} fill={CUT.scan} stroke={C.gold} strokeWidth={4} />
        <text y={14} textAnchor="middle" fill={C.gold} fontFamily={ANTON} fontSize={40}>{n}</text>
        <text x={right ? 54 : -54} y={15} textAnchor={right ? 'start' : 'end'} fill={C.cream} fontFamily={FONT} fontWeight={600} fontSize={44}>{shown}</text>
      </g>
    </g>
  );
};

// ---------- captions: the spoken line, 2-4 words at a time; *word* marks the amber key word
export type Cap = [number, number, string];
// split a shot's frames across its chunks in proportion to word count (estimate until word-timed to the VO)
export const lineCaps = (start: number, end: number, chunks: string[]): Cap[] => {
  const n = chunks.map((c) => c.split(/\s+/).length);
  const total = n.reduce((a, b) => a + b, 0);
  let t = start;
  return chunks.map((c, i) => {
    const a = t;
    t = i === chunks.length - 1 ? end : Math.round(t + ((end - start) * n[i]) / total);
    return [a, t, c] as Cap;
  });
};
const renderCap = (text: string) =>
  text.split(/(\*[^*]+\*)/).filter(Boolean).map((part, i) =>
    part.startsWith('*') ? <span key={i} style={{color: C.gold}}>{part.slice(1, -1)}</span> : <span key={i}>{part}</span>);
export const Captions: React.FC<{caps: Cap[]}> = ({caps}) => {
  const f = useCurrentFrame();
  const c = caps.find(([a, b]) => f >= a && f < b);
  if (!c) return null;
  const local = f - c[0];
  const s = spring({frame: local, fps: 30, config: {damping: 12, stiffness: 220}});
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 330}}>
      <div style={{fontFamily: ANTON, fontSize: c[2].replace(/\*/g, '').length > 18 ? 90 : 104, lineHeight: 1.05, color: C.cream, textTransform: 'uppercase', letterSpacing: 1,
        textShadow: `0 6px 0 ${CUT.scan}, 0 0 18px rgba(0,0,0,0.6), 0 0 40px ${CUT.scan}, 0 0 70px ${CUT.scan}`, transform: `scale(${0.9 + 0.1 * s})`,
        opacity: local < 2 ? 0.6 : 1, paddingInline: 60, textAlign: 'center'}}>{renderCap(c[2])}</div>
    </AbsoluteFill>
  );
};

// ---------- voice timing: shot cuts and captions come from an episode's voiceover word timestamps (<episode>/vo.ts,
// generated by tools/build_vo.py). Each episode calls makeTiming(VO_LINES, VO_END) once in its timing.ts.
// A shot cuts 2 frames before its line starts; the first line starts at 0; past the last line = VO_END.
export type VoLine = {n: number; t0: number; t1: number; words: number[]; text: string};
export const makeTiming = (VO_LINES: VoLine[], VO_END: number) => {
  const lineOf = (n: number) => VO_LINES.find((l) => l.n === n);
  const FIRST = VO_LINES[0].n;
  const cutAt = (n: number) => {
    const L = lineOf(n);
    if (!L) return VO_END;
    return n <= FIRST ? 0 : Math.max(0, Math.round(L.t0) - 2);
  };
  // block-local shot starts {s<first>..s<last>, end} plus `base` (the block's global start frame)
  const shotsFrom = (first: number, last: number): Record<string, number> => {
    const base = cutAt(first);
    const o: Record<string, number> = {base};
    for (let n = first; n <= last; n++) o[`s${n}`] = cutAt(n) - base;
    o.end = cutAt(last + 1) - base;
    return o;
  };
  // captions for line n: each chunk appears as its first word is spoken; the last chunk holds until the next line
  const wordCaps = (n: number, chunks: string[], base: number): Cap[] => {
    const L = lineOf(n)!;
    const nx = lineOf(n + 1);
    const next = nx ? nx.t0 : VO_END - 20;
    let w = 0;
    const starts = chunks.map((c) => {
      const s = L.words[Math.min(w, L.words.length - 1)];
      w += c.trim().split(/\s+/).length;
      return s;
    });
    if (w !== L.words.length) console.warn(`wordCaps: line ${n} chunks have ${w} words, line has ${L.words.length}`);
    return chunks.map((c, i) => [Math.max(0, Math.round(starts[i]) - 2 - base), Math.round(i < chunks.length - 1 ? starts[i + 1] : next) - 2 - base, c] as Cap);
  };
  // block-local word frames of line n (for tying beats to words)
  const wordsOf = (n: number, base: number) => lineOf(n)!.words.map((w) => Math.round(w) - base);
  return {lineOf, cutAt, shotsFrom, wordCaps, wordsOf};
};

// ---------- music bed ducking: `under` while a line is spoken, `gap` between lines, 6-frame ramps,
// 6-frame fade in, 1s fade out at VO_END. Tune under/gap per bed so it sits ~17 dB under the voice (~11 dB in gaps).
export const makeMusicVol = (VO_LINES: VoLine[], VO_END: number, under = 0.13, gap = 0.26, ramp = 6) => {
  const speak = VO_LINES.map((l) => [l.t0 - 3, l.t1 + 3] as [number, number]);
  return (f: number) => {
    let d = Infinity;
    for (const [a, b] of speak) d = Math.min(d, f < a ? a - f : f > b ? f - b : 0);
    const v = under + (gap - under) * Math.min(1, d / ramp);
    return v * Math.min(1, f / 6, Math.max(0, (VO_END - f) / 30));
  };
};

// ---------- sound: cues placed on exact frames. id "el/<name>" = ElevenLabs set in public/sfx/el (sfx/gen_sfx.py);
// "lib/<id>-0N" = Lumina library render in public/sfx/lib/audio (install-sfx.mjs --engine wav);
// any other id = the original Lumina WAVs in public/sfx/audio. Optional 4th value = playback rate (pitch).
// SFX_GAIN keeps them under the voice.
export const SFX_GAIN = 0.45; // was 0.7 until ep02 v1; the user found effects a touch too loud (-3.8 dB)
export type Cue = [number, string, number] | [number, string, number, number];
const sfxSrc = (id: string) =>
  id.startsWith('el/') ? staticFile(`sfx/${id}.mp3`) : id.startsWith('lib/') ? staticFile(`sfx/lib/audio/${id.slice(4)}.wav`) : staticFile(`sfx/audio/${id}.wav`);
export const Sfx: React.FC<{cues: Cue[]}> = ({cues}) => (
  <>{cues.map(([f, id, v, rate = 1], i) => (
    <Sequence key={i} from={Math.round(f)} durationInFrames={75}><Audio src={sfxSrc(id)} volume={v * SFX_GAIN} playbackRate={rate} /></Sequence>
  ))}</>
);

// ---------- voltmeter: 120° dial, needle at value 0..1, centred on its pivot
export const Meter: React.FC<{value: number; p?: number; scale?: number}> = ({value, p = 1, scale = 1}) => {
  const R = 120, a0 = -150, a1 = -30; // degrees, SVG angles (0 = right, negative = up)
  const ang = (v: number) => ((a0 + (a1 - a0) * v) * Math.PI) / 180;
  const pt = (v: number, r: number): [number, number] => [Math.cos(ang(v)) * r, Math.sin(ang(v)) * r];
  const arc = (v0: number, v1: number, r: number) => {
    const [x0, y0] = pt(v0, r), [x1, y1] = pt(v1, r);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };
  const v = Math.max(-0.04, Math.min(1.06, value));
  const tip = pt(v, R - 18);
  const live = value > 0.15;
  return (
    <g opacity={p} transform={`scale(${scale * (0.8 + 0.2 * p)})`}>
      <rect x={-170} y={-170} width={340} height={230} rx={26} fill={CUT.scan} stroke={C.cream} strokeWidth={4} opacity={0.96} />
      <path d={arc(0, 1, R)} fill="none" stroke={CUT.lo} strokeWidth={6} />
      <path d={arc(0.66, 1, R)} fill="none" stroke={C.gold} strokeWidth={6} opacity={0.8} />
      {Array.from({length: 11}).map((_, i) => {
        const [x0, y0] = pt(i / 10, R + 4), [x1, y1] = pt(i / 10, R + (i % 5 === 0 ? 26 : 16));
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.cream} strokeWidth={i % 5 === 0 ? 5 : 3} opacity={0.8} />;
      })}
      <text x={pt(0, R + 50)[0]} y={pt(0, R + 50)[1] + 14} textAnchor="middle" fill={C.dim} fontFamily={FONT} fontWeight={600} fontSize={30}>0</text>
      <line x1={0} y1={0} x2={tip[0]} y2={tip[1]} stroke={live ? C.gold : C.cream} strokeWidth={7} strokeLinecap="round" />
      <circle r={14} fill={live ? C.gold : C.cream} />
      <text y={44} textAnchor="middle" fill={live ? C.gold : C.dim} fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={4}>VOLTS</text>
    </g>
  );
};

// ---------- battery outline with an amber strike drawn on by `strike` 0..1
export const Battery: React.FC<{p?: number; strike?: number}> = ({p = 1, strike = 0}) => (
  <g opacity={p}>
    <rect x={-50} y={-86} width={100} height={172} rx={16} fill={CUT.scan} stroke={C.cream} strokeWidth={7} />
    <rect x={-20} y={-104} width={40} height={18} rx={5} fill={C.cream} />
    <rect x={-30} y={34} width={60} height={34} rx={6} fill={CUT.lo} />
    <path d="M -14 -40 H 14 M 0 -54 V -26" stroke={C.cream} strokeWidth={6} strokeLinecap="round" />
    <line x1={-88} y1={104} x2={88} y2={-104} stroke={C.gold} strokeWidth={14} strokeLinecap="round"
      strokeDasharray={280} strokeDashoffset={280 * (1 - strike)} />
  </g>
);

// ---------- 0.5s countdown: amber arc = time left; `t` = seconds left (0..0.5). Centred on origin.
export const Timer: React.FC<{t: number; p?: number}> = ({t, p = 1}) => {
  const R = 300, L = 2 * Math.PI * R, frac = Math.max(0, Math.min(1, t / 0.5));
  return (
    <g opacity={p}>
      <circle r={R + 46} fill={CUT.scan} opacity={0.55} />
      <circle r={R} fill="none" stroke={C.grid} strokeWidth={30} />
      <circle r={R} fill="none" stroke={C.gold} strokeWidth={30} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={-L * (1 - frac)}
        transform="rotate(-90)" style={{filter: `drop-shadow(0 0 12px ${C.gold})`}} />
      {Array.from({length: 50}).map((_, i) => (
        <line key={i} x1={0} y1={-R + 34} x2={0} y2={-R + (i % 10 === 0 ? 66 : 48)} stroke={i / 50 < 1 - frac ? CUT.lo : C.cream}
          strokeWidth={i % 10 === 0 ? 6 : 3} transform={`rotate(${i * 7.2})`} />
      ))}
      <text y={52} textAnchor="middle" fill={C.cream} fontFamily={FONT} fontSize={168} fontWeight={700}
        style={{fontVariantNumeric: 'tabular-nums'}}>{t.toFixed(2)}</text>
      <text y={128} textAnchor="middle" fill={C.dim} fontFamily={FONT} fontSize={40} fontWeight={600} letterSpacing={6}>SECONDS</text>
    </g>
  );
};

// ---------- flat chip glyph (corner icon, flat side views); centred on origin, 120 x 96
export const ChipIcon: React.FC<{lit?: number; p?: number}> = ({lit = 0, p = 1}) => {
  const col = lit > 0.5 ? C.gold : C.cream;
  return (
    <g opacity={p}>
      {lit > 0.02 ? <circle r={110} fill={C.gold} opacity={0.18 * lit} style={{filter: 'blur(16px)'}} /> : null}
      <rect x={-60} y={-48} width={120} height={96} rx={16} fill={CUT.scan} stroke={col} strokeWidth={5} />
      <path d="M -60 -16 H -22 M -60 16 H -22 M 60 -16 H 22 M 60 16 H 22 M -22 -48 V 48 M 22 -48 V 48" stroke={col} strokeWidth={4} fill="none" />
    </g>
  );
};

// ---------- 2D paths: sampled polylines so a Wire can be drawn on and a Packet can ride it
export type Pt = [number, number];
export const bezPts = (a: Pt, b: Pt, c: Pt, d: Pt, n = 48): Pt[] =>
  Array.from({length: n + 1}, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]] as Pt;
  });
const cum = (pts: Pt[]) => {
  const c = [0];
  for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return c;
};
export const pathLen = (pts: Pt[]) => cum(pts)[pts.length - 1];
// point at fraction t (0..1) of the length, plus the heading in degrees
export const pointAt = (pts: Pt[], t: number): {p: Pt; ang: number} => {
  const c = cum(pts), L = c[c.length - 1], d = Math.max(0, Math.min(1, t)) * L;
  let i = 1;
  while (i < pts.length - 1 && c[i] < d) i++;
  const seg = c[i] - c[i - 1] || 1, f = (d - c[i - 1]) / seg;
  const [a, b] = [pts[i - 1], pts[i]];
  return {p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], ang: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI};
};
// SVG path of the stretch between fractions a and b
export const subPath = (pts: Pt[], a: number, b: number) => {
  a = Math.max(0, a); b = Math.min(1, b);
  if (b <= a) return '';
  const c = cum(pts), L = c[c.length - 1], A0 = a * L, B0 = b * L;
  const out: Pt[] = [pointAt(pts, a).p];
  for (let i = 1; i < pts.length - 1; i++) if (c[i] > A0 && c[i] < B0) out.push(pts[i]);
  out.push(pointAt(pts, b).p);
  return 'M ' + out.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ');
};

// ---------- the Wire: the amber line that traces the signal
// p = drawn-on fraction; flow = dash offset in px (animate with frame) for a dashed, moving line; lit = solid amber 0..1;
// pulse = bright stretch [a, b] of the length
export const Wire: React.FC<{pts: Pt[]; p?: number; flow?: number | null; lit?: number; pulse?: [number, number] | null; w?: number}> = ({
  pts, p = 1, flow = null, lit = 0, pulse = null, w = 6,
}) => {
  const d = subPath(pts, 0, p);
  if (!d) return null;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={CUT.lo} strokeWidth={w} opacity={0.8} />
      {flow !== null ? <path d={d} stroke={C.gold} strokeWidth={w} strokeDasharray={`${w * 2.4} ${w * 3.2}`} strokeDashoffset={-flow} /> : null}
      {lit > 0.01 ? (
        <>
          <path d={d} stroke={C.gold} strokeWidth={w * 3} opacity={0.25 * lit} style={{filter: 'blur(6px)'}} />
          <path d={d} stroke={C.gold} strokeWidth={w} opacity={lit} />
        </>
      ) : null}
      {pulse ? (
        <>
          <path d={subPath(pts, pulse[0], Math.min(pulse[1], p))} stroke={C.gold} strokeWidth={w * 3.4} opacity={0.4} style={{filter: 'blur(5px)'}} />
          <path d={subPath(pts, pulse[0], Math.min(pulse[1], p))} stroke={C.cream} strokeWidth={w * 1.1} />
        </>
      ) : null}
      <circle cx={pts[0][0]} cy={pts[0][1]} r={w * 1.4} fill={lit > 0.5 ? C.gold : CUT.lo} />
      {p >= 1 ? <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={w * 1.4} fill={lit > 0.5 ? C.gold : CUT.lo} /> : null}
    </g>
  );
};

// ---------- the Packet: a bone tile that rides a Wire. Centred on (x, y); children are drawn in its local frame (origin = centre).
// ghost = outline-only copy; grey = rejected/dead
export const Packet: React.FC<{x: number; y: number; w: number; h: number; s?: number; o?: number; rot?: number; ghost?: boolean; grey?: number; children?: React.ReactNode}> = ({
  x, y, w, h, s = 1, o = 1, rot = 0, ghost, grey = 0, children,
}) => {
  if (o <= 0.005 || s <= 0.005) return null;
  const fill = ghost ? 'none' : C.cream;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      {ghost ? null : <rect x={-w / 2 + 6} y={-h / 2 + 12} width={w} height={h} rx={22} fill="#000" opacity={0.35} style={{filter: 'blur(10px)'}} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={fill} stroke={ghost ? C.cream : C.goldL} strokeWidth={ghost ? 5 : 3}
        strokeDasharray={ghost ? '18 12' : undefined} />
      <g opacity={1 - 0.65 * grey}>{children}</g>
      {grey > 0.01 ? <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={CUT.lo} opacity={0.75 * grey} /> : null}
    </g>
  );
};

// ---------- the Stamp: amber stamp mark; p 0..1 = landing (big and faint -> seated). Centred on origin.
export const Stamp: React.FC<{text: string; p: number; rot?: number; col?: string; size?: number}> = ({text, p, rot = -8, col = C.gold, size = 120}) => {
  if (p <= 0.001) return null;
  const e = Math.min(1, p);
  const sc = 1 + 0.9 * (1 - e) * (1 - e);
  const w = text.length * size * 0.52 + 90, h = size * 1.45;
  return (
    <g transform={`rotate(${rot}) scale(${sc})`} opacity={Math.min(1, e * 1.6)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={CUT.scan} opacity={0.55} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="none" stroke={col} strokeWidth={12} />
      <rect x={-w / 2 + 18} y={-h / 2 + 18} width={w - 36} height={h - 36} rx={10} fill="none" stroke={col} strokeWidth={4} />
      <text y={size * 0.36} textAnchor="middle" fill={col} fontFamily={ANTON} fontSize={size} letterSpacing={8}>{text}</text>
    </g>
  );
};
