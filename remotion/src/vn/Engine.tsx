// Anime visual-novel engine for story Shorts (1 Dec 2026).
// A scene is data: beats {who, line, expr, bg, fx}; voice lines come from tools/vn_voice.py with per-character timing.
// The engine handles: lip-sync (3 mouth shapes from the timing), blinking, breathing, slide-in/out on turns, the
// listener dimming back, location backgrounds that cross-fade with a slow pan, particles, shake/bounce, a dialogue box.
// Characters here are PLACEHOLDER art drawn in SVG; real art (sprite layers: body, face per expression, eyes open/shut,
// mouth closed/half/open) drops into the same slots.
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {ANTON} from '../fonts';
import {FONT} from '../Parts';

export const FPS = 30;
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const sp = (f: number, d = 14, s = 160) => (f < 0 ? 0 : spring({frame: f, fps: FPS, config: {damping: d, stiffness: s}}));
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export type Expr = 'neutral' | 'serious' | 'uneasy' | 'determined' | 'shocked';
export type Beat = {who: string; expr: Expr; bg: string; fx?: 'shake' | 'bounce'};
export type Line = {who: string; line: string; dur: number; mouth: readonly (readonly number[])[]};
export type CharDef = {name: string; side: 'left' | 'right'; hair: string; hairDark: string; eyes: string; outfit: string; outfitDark: string; style: 'spiky' | 'long'; nameColor: string;
  // real art, made by tools/vn_sprite.py from art/vn/cast.json: vn/art/<sprite>_base.png + overlays
  // (_m_half/_m_open mouths, _blink eyes, _x_<expr> expressions), all 896x1200 with alpha
  sprite?: string; spriteExprs?: readonly Expr[]};

// ---------- timeline from the voiced lines
export const timeline = (lines: readonly Line[], lead = 12, gap = 10) => {
  let t = lead;
  return lines.map((l) => {
    const start = t, len = Math.ceil(l.dur * FPS);
    t = start + len + gap;
    return {start, end: start + len, next: t};
  });
};
// mouth openness (0..1) at time s within a line, smoothed over neighbouring characters
const mouthAt = (m: Line['mouth'], s: number) => {
  let v = 0, n = 0;
  for (const dt of [-0.03, 0, 0.03]) {
    const k = m.find((x) => s + dt >= x[0] && s + dt < x[1]);
    v += k ? k[2] : 0; n++;
  }
  return v / n;
};

// ---------- PLACEHOLDER anime bust (SVG). Real sprites replace this component.
const Bust: React.FC<{c: CharDef; expr: Expr; mouth: number; blink: number; t: number}> = ({c, expr, mouth, blink, t}) => {
  const skin = '#F7E1D0', skinShade = '#E9C6B0', line = '#3A2420';
  const brow = {neutral: 0, serious: -6, uneasy: 6, determined: -9, shocked: 14}[expr];
  const browTilt = {neutral: 0, serious: 10, uneasy: -12, determined: 14, shocked: -4}[expr];
  const eyeH = expr === 'shocked' ? 1.15 : expr === 'determined' || expr === 'serious' ? 0.82 : 1;
  const pupil = expr === 'shocked' ? 0.55 : 1;
  const open = blink > 0.5 ? 0 : eyeH;
  const flip = c.side === 'right' ? -1 : 1; // face toward the centre
  const eye = (x: number) => (
    <g transform={`translate(${x} 0)`}>
      {open > 0.05 ? (
        <g transform={`scale(1 ${open})`}>
          <ellipse cx={0} cy={0} rx={34} ry={40} fill="#FFFFFF" />
          <ellipse cx={4 * flip} cy={4} rx={26} ry={34} fill={c.eyes} />
          <ellipse cx={4 * flip} cy={10} rx={26} ry={22} fill="#000000" opacity={0.18} />
          <ellipse cx={4 * flip} cy={4} rx={12 * pupil} ry={16 * pupil} fill="#14080A" />
          <ellipse cx={-8 + 4 * flip} cy={-12} rx={8} ry={10} fill="#FFFFFF" />
          <circle cx={12 + 4 * flip} cy={16} r={4} fill="#FFFFFF" opacity={0.8} />
        </g>
      ) : null}
      {/* upper lid line (thick, anime) */}
      <path d={open > 0.05 ? 'M -38 -30 Q 0 -50 38 -32' : 'M -36 4 Q 0 14 36 4'} stroke={line} strokeWidth={open > 0.05 ? 9 : 6} fill="none" strokeLinecap="round" />
    </g>
  );
  const mouthShape = mouth > 0.7 ? 'open' : mouth > 0.25 ? 'half' : 'closed';
  const breathe = 4 * Math.sin(t / 22);
  return (
    <g transform={`translate(0 ${breathe})`}>
      {/* hair, back layer */}
      {c.style === 'long' ? (
        <path d="M -230 -420 C -300 -200 -300 40 -250 220 L 250 220 C 300 40 300 -200 230 -420 Z" fill={c.hairDark} />
      ) : (
        <path d="M -200 -430 C -250 -330 -240 -230 -210 -150 L 210 -150 C 240 -230 250 -330 200 -430 Z" fill={c.hairDark} />
      )}
      {/* shoulders + outfit */}
      <path d="M -330 420 C -320 260 -220 180 -90 160 L 90 160 C 220 180 320 260 330 420 Z" fill={c.outfit} />
      <path d="M -90 160 L 0 260 L 90 160 Z" fill={c.outfitDark} />
      <path d="M -330 420 C -320 260 -220 180 -90 160 L -60 190 C -170 220 -260 300 -270 420 Z" fill={c.outfitDark} opacity={0.5} />
      {/* neck */}
      <path d="M -50 60 L -55 175 L 55 175 L 50 60 Z" fill={skinShade} />
      {/* face: anime oval with a pointed chin */}
      <path d="M -175 -260 C -180 -120 -160 -20 -90 60 C -50 100 -20 118 0 122 C 20 118 50 100 90 60 C 160 -20 180 -120 175 -260 C 170 -360 -170 -360 -175 -260 Z" fill={skin} />
      {/* blush */}
      <ellipse cx={-105} cy={-20} rx={30} ry={12} fill="#F2A7A0" opacity={0.45} />
      <ellipse cx={105} cy={-20} rx={30} ry={12} fill="#F2A7A0" opacity={0.45} />
      {/* eyes + brows */}
      <g transform="translate(0 -95)">
        {eye(-82)}{eye(82)}
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * 40} ${-70 - brow} L ${s * 120} ${-70 - brow + s * browTilt * s}`} transform={`rotate(${s * browTilt} ${s * 80} ${-70 - brow})`} stroke={c.hairDark} strokeWidth={10} strokeLinecap="round" />
        ))}
      </g>
      {/* nose */}
      <path d={`M ${6 * flip} -12 L ${-4 * flip} 2`} stroke={skinShade} strokeWidth={5} strokeLinecap="round" />
      {/* mouth: closed / half / open */}
      <g transform="translate(0 52)">
        {mouthShape === 'closed' ? (
          <path d={expr === 'shocked' ? 'M -16 0 Q 0 -6 16 0' : expr === 'uneasy' ? 'M -18 4 Q 0 -4 18 4' : 'M -18 0 Q 0 6 18 0'} stroke={line} strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : mouthShape === 'half' ? (
          <path d="M -20 -2 Q 0 14 20 -2 Q 0 4 -20 -2 Z" fill="#7A2A2E" stroke={line} strokeWidth={4} />
        ) : (
          <g>
            <path d={`M -24 -6 Q 0 ${expr === 'shocked' ? 46 : 34} 24 -6 Q 0 -2 -24 -6 Z`} fill="#7A2A2E" stroke={line} strokeWidth={4} />
            <path d="M -14 14 Q 0 24 14 14" fill="#E86A6A" />
          </g>
        )}
      </g>
      {/* hair, front: bangs */}
      {c.style === 'long' ? (
        <path d="M -200 -260 C -210 -380 -80 -440 0 -436 C 90 -440 210 -380 200 -260 C 170 -300 150 -250 120 -300 C 100 -230 60 -280 40 -230 C 20 -290 -20 -240 -40 -300 C -70 -240 -100 -300 -130 -250 C -150 -300 -180 -230 -200 -260 Z" fill={c.hair} />
      ) : (
        <path d="M -205 -230 C -230 -360 -110 -470 10 -456 C 140 -450 230 -350 205 -230 L 175 -290 L 150 -200 L 110 -300 L 70 -210 L 30 -310 L -10 -220 L -50 -320 L -90 -210 L -130 -300 L -165 -200 Z" fill={c.hair} />
      )}
      {/* hair highlight */}
      <path d="M -120 -380 Q -40 -420 60 -400" stroke="#FFFFFF" strokeWidth={10} opacity={0.35} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------- placeholder backgrounds (painted art drops in here)
const Rooftop: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920}>
    <defs>
      <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2B2350" /><stop offset="0.45" stopColor="#C2577A" /><stop offset="0.7" stopColor="#F4A261" /><stop offset="1" stopColor="#F9D29D" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#dusk)" />
    <circle cx={760} cy={1010} r={110} fill="#FFE3B3" opacity={0.9} />
    {[...Array(6)].map((_, i) => <ellipse key={i} cx={((i * 260 + t * 0.4) % 1400) - 160} cy={300 + i * 90} rx={180} ry={26} fill="#FFFFFF" opacity={0.18} />)}
    {/* city skyline */}
    <path d={`M 0 1120 ${[...Array(22)].map((_, i) => { const x = i * 52, h = 1120 - 60 - 220 * rnd(i, 3); return `L ${x} ${h} L ${x + 46} ${h}`; }).join(' ')} L 1080 1120 L 1080 1400 L 0 1400 Z`} fill="#3B2A4A" />
    {[...Array(60)].map((_, i) => <rect key={i} x={rnd(i, 5) * 1080} y={1000 + rnd(i, 6) * 120} width={6} height={9} fill="#FFD27A" opacity={0.7} />)}
    {/* rooftop + railing */}
    <rect x={0} y={1300} width={1080} height={620} fill="#4A3F55" />
    {[...Array(14)].map((_, i) => <rect key={i} x={i * 80} y={1180} width={8} height={130} fill="#2A2233" />)}
    <rect x={0} y={1176} width={1080} height={12} fill="#2A2233" />
  </svg>
);
const Shrine: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920}>
    <defs>
      <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0A0F2A" /><stop offset="0.6" stopColor="#1C2A5A" /><stop offset="1" stopColor="#2E3F6E" />
      </linearGradient>
      <radialGradient id="mystery"><stop offset="0" stopColor="#B8F0FF" stopOpacity={0.9} /><stop offset="1" stopColor="#B8F0FF" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#night)" />
    {[...Array(90)].map((_, i) => <circle key={i} cx={rnd(i, 1) * 1080} cy={rnd(i, 2) * 900} r={1 + 2 * rnd(i, 3) ** 2} fill="#FFFFFF" opacity={0.4 + 0.6 * Math.abs(Math.sin(t / 15 + i))} />)}
    <circle cx={540} cy={640} r={260 + 20 * Math.sin(t / 10)} fill="url(#mystery)" />
    {/* trees */}
    {[...Array(9)].map((_, i) => <path key={i} d={`M ${i * 130 - 40} 1300 L ${i * 130 + 40} ${880 - 120 * rnd(i, 4)} L ${i * 130 + 120} 1300 Z`} fill="#0E1730" />)}
    {/* torii gate */}
    <g fill="#B23A3A">
      <rect x={300} y={860} width={480} height={34} rx={8} /><rect x={330} y={920} width={420} height={22} />
      <rect x={370} y={880} width={30} height={460} /><rect x={680} y={880} width={30} height={460} />
    </g>
    <rect x={0} y={1320} width={1080} height={600} fill="#121A33" />
  </svg>
);
// painted backgrounds (vn/art/bg_<name>.jpg, 9:16), with a slow push-in
const imgBg = (file: string): React.FC<{t: number}> => ({t}) => (
  <Img src={staticFile(`vn/art/${file}`)} style={{width: 1080, height: 1920, objectFit: 'cover', transform: `scale(${1.02 + t * 0.00012})`}} />
);
export const BGS: Record<string, React.FC<{t: number}>> = {
  rooftop: Rooftop, shrine: Shrine,
  rooftop_art: imgBg('bg_rooftop.jpg'), shrine_art: imgBg('bg_shrine.jpg'),
};

// ---------- real-art sprite: base + expression + blink + mouth overlays, all mounted, only the active ones shown
// (keeps every image loaded, so swaps never flicker). Blinks only play in the base expression.
const SPRITE_SCALE = 0.78, SPRITE_W = 896 * SPRITE_SCALE, SPRITE_H = 1200 * SPRITE_SCALE;
const Sprite: React.FC<{c: CharDef; expr: Expr; mouth: number; blink: number; t: number}> = ({c, expr, mouth, blink, t}) => {
  const shape = mouth > 0.7 ? 'open' : mouth > 0.25 ? 'half' : 'closed';
  const exprs = c.spriteExprs ?? [];
  const hasExpr = exprs.includes(expr);
  const layers: [string, boolean][] = [
    ['base', true],
    ...exprs.map((e): [string, boolean] => [`x_${e}`, e === expr]),
    ['blink', blink > 0.5 && !hasExpr],
    ['m_half', shape === 'half'],
    ['m_open', shape === 'open'],
  ];
  const breathe = 1 + 0.006 * Math.sin(t / 22);
  return (
    <div style={{position: 'absolute', left: -SPRITE_W / 2, top: -SPRITE_H, width: SPRITE_W, height: SPRITE_H, transform: `scaleY(${breathe})`, transformOrigin: '50% 100%'}}>
      {layers.map(([l, on]) => (
        <Img key={l} src={staticFile(`vn/art/${c.sprite}_${l}.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: on ? 1 : 0}} />
      ))}
    </div>
  );
};

// ---------- particles: petals at dusk, fireflies at night
const Particles: React.FC<{kind: string; t: number}> = ({kind: raw, t}) => { const kind = raw.split('_')[0]; return (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {[...Array(kind === 'rooftop' ? 22 : 30)].map((_, i) => {
      if (kind === 'rooftop') {
        const x = ((rnd(i, 1) * 1300 - t * (1.2 + rnd(i, 2))) % 1300 + 1300) % 1300 - 100, y = ((rnd(i, 3) * 1900 + t * (1.6 + rnd(i, 4))) % 1900);
        return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill="#FFC7D9" opacity={0.85} transform={`rotate(${t * 3 + i * 40} ${x} ${y})`} />;
      }
      const x = rnd(i, 1) * 1080 + 30 * Math.sin(t / 20 + i), y = 900 + rnd(i, 2) * 700 + 30 * Math.cos(t / 25 + i);
      return <circle key={i} cx={x} cy={y} r={4} fill="#E6FF9A" opacity={0.4 + 0.6 * Math.abs(Math.sin(t / 9 + i))} />;
    })}
  </svg>
); };

// ---------- the scene player
export const Scene: React.FC<{id: string; lines: readonly Line[]; beats: Beat[]; cast: Record<string, CharDef>}> = ({id, lines, beats, cast}) => {
  const f = useCurrentFrame();
  const tl = timeline(lines);
  const cur = Math.max(0, tl.findIndex((b, i) => f < (tl[i + 1]?.start ?? 1e9)));
  const beat = beats[cur];
  // background: cross-fade over 10 frames when the location changes
  const bgAt = (i: number) => beats[Math.max(0, Math.min(beats.length - 1, i))].bg;
  const prevBg = bgAt(cur - 1);
  const fade = cur > 0 && prevBg !== beat.bg ? ease((f - (tl[cur].start - 14)) / 10) : 1;
  const BG = BGS[beat.bg], PrevBG = BGS[prevBg];
  const pan = (f % 900) * 0.06;
  const shake = beat.fx === 'shake' && f >= tl[cur].start && f < tl[cur].start + 14 ? 12 * Math.sin(f * 2.4) * (1 - (f - tl[cur].start) / 14) : 0;
  // characters: each enters on its first line, then stays; the speaker is bright and forward
  const chars = Object.values(cast).map((c) => {
    const first = lines.findIndex((l) => l.who === c.name);
    const enterAt = first === 0 ? -6 : tl[first].start - 10;
    const inK = sp(f - enterAt, 15, 140);
    const speaking = lines[cur].who === c.name;
    const lastSpoke = [...Array(cur + 1).keys()].reverse().find((i) => lines[i].who === c.name);
    const expr = lastSpoke !== undefined ? beats[lastSpoke].expr : 'neutral';
    const focus = sp(f - (tl[cur].start - 6), 16, 180);
    const lit = speaking ? 0.55 + 0.45 * focus : 1 - 0.45 * focus;
    const s = tl[cur];
    const local = (f - s.start) / FPS;
    const mouth = speaking && f >= s.start && f < s.end ? mouthAt(lines[cur].mouth, local) : 0;
    const period = 95 + 30 * rnd(c.name.length, 7);
    const blink = ((f + c.name.length * 23) % period) < 4 ? 1 : 0;
    const bounce = speaking && beats[cur].fx === 'bounce' ? -20 * Math.max(0, Math.sin((f - s.start) / 3)) * (f - s.start < 12 ? 1 : 0) : 0;
    const dir = c.side === 'left' ? -1 : 1;
    const spread = c.sprite ? 245 : 265;
    const x = 540 + dir * (spread + (speaking ? -25 : 35) * focus) + dir * 760 * (1 - inK);
    return {c, x, lit, mouth, blink, expr, bounce, scale: 0.86 * (speaking ? 1 + 0.04 * focus : 0.95), visible: f >= enterAt};
  });
  const line = lines[cur], s = tl[cur];
  const speakerDef = cast[line.who];
  const boxIn = sp(f - (s.start - 4), 14, 220);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${shake - pan * 0.2}px, ${shake * 0.4}px) scale(1.06)`}}>
        {PrevBG && fade < 1 ? <AbsoluteFill><PrevBG t={f} /></AbsoluteFill> : null}
        <AbsoluteFill style={{opacity: fade}}><BG t={f} /></AbsoluteFill>
        <Particles kind={beat.bg} t={f} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${shake}px, 0)`}}>
        {chars.filter((k) => k.visible).sort((a, b) => a.lit - b.lit).map((k) => k.c.sprite ? (
          <div key={k.c.name} style={{position: 'absolute', left: k.x, top: 1620 + k.bounce, transform: `scale(${k.scale / 0.86})`, transformOrigin: '50% 100%', filter: `brightness(${k.lit})`}}>
            <Sprite c={k.c} expr={k.expr} mouth={k.mouth} blink={k.blink} t={f} />
          </div>
        ) : (
          <svg key={k.c.name} width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <g transform={`translate(${k.x} ${1240 + k.bounce}) scale(${k.scale * (k.c.side === 'right' ? -1 : 1)} ${k.scale})`} style={{filter: `brightness(${k.lit})`}}>
              <Bust c={k.c} expr={k.expr} mouth={k.mouth} blink={k.blink} t={f} />
            </g>
          </svg>
        ))}
      </AbsoluteFill>
      {/* dialogue box with a name tag */}
      <div style={{position: 'absolute', left: 50, right: 50, top: 1500, height: 300, transform: `translateY(${30 * (1 - boxIn)}px)`, opacity: boxIn}}>
        <div style={{position: 'absolute', inset: 0, background: 'rgba(12,10,28,0.82)', border: '4px solid rgba(255,255,255,0.85)', borderRadius: 28}} />
        <div style={{position: 'absolute', left: 36, top: -38, background: speakerDef.nameColor, color: '#14080A', fontFamily: ANTON, fontSize: 52, letterSpacing: 2,
          padding: '4px 30px', borderRadius: 14, border: '4px solid #FFFFFF'}}>{line.who.toUpperCase()}</div>
        <div style={{position: 'absolute', left: 44, right: 44, top: 46, fontFamily: FONT, fontWeight: 600, fontSize: 52, lineHeight: 1.25, color: '#FFFFFF'}}>
          {line.line.slice(0, Math.max(0, Math.floor((f - s.start + 2) * (line.line.length / Math.max(8, (s.end - s.start) * 0.8)))))}
        </div>
      </div>
      {tl.map((b, i) => <Sequence key={i} from={b.start}><Audio src={staticFile(`vn/${id}/b${i}.mp3`)} /></Sequence>)}
    </AbsoluteFill>
  );
};
