// Ep07 2D parts: the maze (the maths behind the lock) with an AI shortcut, twin bank pages, the 5-step rail,
// number stamps and the frame-0 title. Bright paper background to match the daylight 3D world.
import React from 'react';
import {AbsoluteFill, spring} from 'remotion';
import {CUT} from '../brand';
import {ANTON} from '../fonts';
import {FONT} from '../Parts';
import {rnd} from '../ep06/kit3d';

export const INK = '#04191C';
export const PAPER_BG = 'radial-gradient(ellipse at 50% 40%, #FFF8EC 0%, #F6E7CF 55%, #EFD3AE 100%)';
export const sp = (f: number, cfg = {damping: 12, stiffness: 220}) => (f < 0 ? 0 : spring({frame: f, fps: 30, config: cfg}));
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };

// ---------- frame-0 title: ≤5 words, dark ink with a thick paper outline (reads on any background)
export const Title: React.FC<{f: number; o?: number; lines: string[]; top?: number}> = ({f, o = 1, lines, top = 150}) => {
  const s = sp(f + 6, {damping: 12, stiffness: 300});
  return (
    <div style={{position: 'absolute', top, width: 1080, textAlign: 'center', opacity: o, transform: `scale(${0.92 + 0.08 * s})`}}>
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: ANTON, fontSize: i === 0 ? 190 : 150, lineHeight: 1.0, color: i === 0 ? CUT.amber : INK, letterSpacing: 3,
          WebkitTextStroke: `14px #FFF8EC`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 8px 0 rgba(4,25,28,0.25))'}}>{l}</div>
      ))}
    </div>
  );
};

// ---------- 5-pip rail (count set by the episode) and number stamps that fly into it
export const RAIL_Y = 196;
export const pipX = (k: number, n: number) => 540 + (k - (n + 1) / 2) * 140;
export const Rail: React.FC<{f: number; cur: number; curAt: number; n: number; appear?: number}> = ({f, cur, curAt, n, appear = 1}) => {
  if (appear <= 0) return null;
  const pop = sp(f - curAt, {damping: 9, stiffness: 240});
  return (
    <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, appear * 1.5)}}>
      {[...Array(n)].map((_, i) => {
        const k = i + 1, done = k < cur, now = k === cur, size = 96;
        return (
          <div key={k} style={{position: 'absolute', left: pipX(k, n) - size / 2, top: RAIL_Y - size / 2, width: size, height: size, borderRadius: size / 2,
            transform: `scale(${(now ? 1 + 0.3 * pop : 1) * (0.6 + 0.4 * appear)})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: now ? CUT.amber : done ? INK : 'rgba(255,248,236,0.9)', border: `5px solid ${now || done ? INK : 'rgba(4,25,28,0.35)'}`,
            boxShadow: '0 6px 16px rgba(4,25,28,0.25)'}}>
            <span style={{fontFamily: ANTON, fontSize: 60, lineHeight: 1, marginTop: 4, color: now ? INK : done ? '#FFF8EC' : 'rgba(4,25,28,0.45)'}}>{k}</span>
          </div>
        );
      })}
    </div>
  );
};
export const NumberStamp: React.FC<{f: number; at: number; k: number; n: number}> = ({f, at, k, n}) => {
  const t = f - at;
  if (t < 0 || t > 26) return null;
  const s = sp(t, {damping: 10, stiffness: 300});
  const e = smooth((t - 12) / 12);
  const x = 540 + (pipX(k, n) - 540) * e, y = 820 + (RAIL_Y - 820) * e;
  return (
    <div style={{position: 'absolute', left: x - 300, top: y - 330, width: 600, height: 660, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `scale(${(0.5 + 0.5 * s) * (1 - 0.82 * e)}) rotate(${-6 * (1 - e)}deg)`, opacity: Math.min(1, s * 2) * (1 - Math.max(0, (t - 22) / 4))}}>
      <span style={{fontFamily: ANTON, fontSize: 600, lineHeight: 1, color: CUT.amber, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill'}}>{k}</span>
    </div>
  );
};
export const Tag: React.FC<{text: string; o?: number; y?: number}> = ({text, o = 1, y = 1395}) =>
  o <= 0 ? null : (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 2, color: INK, background: '#FFF8EC', whiteSpace: 'nowrap',
        padding: '8px 22px', borderRadius: 10, border: `3px solid ${INK}`}}>{text}</div>
    </div>
  );

// ---------- 2D padlock icon
export const LockIcon: React.FC<{x: number; y: number; s?: number; open?: number; col?: string}> = ({x, y, s = 1, open = 0, col = CUT.amber}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`translate(${26 * open} ${-22 * open}) rotate(${-25 * open} 28 -40)`}>
      <path d="M -28 -10 L -28 -40 A 28 28 0 0 1 28 -40 L 28 -10" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <path d="M -28 -10 L -28 -40 A 28 28 0 0 1 28 -40 L 28 -10" fill="none" stroke="#C9D6D3" strokeWidth={7} strokeLinecap="round" />
    </g>
    <rect x={-44} y={-12} width={88} height={70} rx={14} fill={col} stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={18} r={9} fill={INK} />
    <rect x={-3.5} y={20} width={7} height={18} fill={INK} />
  </g>
);

// ---------- maze: the lock's maths. A dot takes the long way; on "shortcut" an amber beam cuts straight through.
const N = 9;
const MAZE = (() => {
  // walls[r][c] = {r: right wall, b: bottom wall}; carved by a seeded depth-first search
  const walls = [...Array(N)].map(() => [...Array(N)].map(() => ({r: true, b: true})));
  const seen = [...Array(N)].map(() => Array(N).fill(false));
  const stack: [number, number][] = [[N - 1, 0]];
  seen[N - 1][0] = true;
  let k = 0;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const nb = ([[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]] as [number, number][]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen[a][b]);
    if (!nb.length) { stack.pop(); continue; }
    const [a, b] = nb[Math.floor(rnd(k++, 931) * nb.length)];
    if (a === r) walls[r][Math.min(b, c)].r = false; else walls[Math.min(a, r)][c].b = false;
    seen[a][b] = true;
    stack.push([a, b]);
  }
  // path from the entrance (bottom-left) to the centre by BFS
  const prev = new Map<string, string>();
  const q: [number, number][] = [[N - 1, 0]];
  const key = (r: number, c: number) => `${r},${c}`;
  prev.set(key(N - 1, 0), '');
  while (q.length) {
    const [r, c] = q.shift()!;
    const moves: [number, number, boolean][] = [[r, c + 1, c < N - 1 && !walls[r][c].r], [r, c - 1, c > 0 && !walls[r][c - 1].r], [r + 1, c, r < N - 1 && !walls[r][c].b], [r - 1, c, r > 0 && !walls[r - 1][c].b]];
    for (const [a, b, ok] of moves) if (ok && !prev.has(key(a, b))) { prev.set(key(a, b), key(r, c)); q.push([a, b]); }
  }
  const path: [number, number][] = [];
  let cur = key(4, 4);
  while (cur) { const [r, c] = cur.split(',').map(Number); path.unshift([r, c]); cur = prev.get(cur)!; }
  return {walls, path};
})();
export const Maze: React.FC<{t: number; shortcut: number; label: number}> = ({t, shortcut, label}) => {
  const X0 = 135, Y0 = 470, CELL = 90;
  const cx = (c: number) => X0 + c * CELL + CELL / 2, cy = (r: number) => Y0 + r * CELL + CELL / 2;
  const path = MAZE.path;
  const walked = Math.min(path.length - 1, (t / 2.6));
  const pts = path.slice(0, Math.floor(walked) + 1).map(([r, c]) => `${cx(c)},${cy(r)}`).join(' ');
  const head = path[Math.floor(walked)];
  const beam = smooth((t - shortcut) / 8);
  const sx = cx(0), sy = cy(N - 1), ex = cx(4), ey = cy(4);
  const bx = sx + (ex - sx) * beam, by = sy + (ey - sy) * beam;
  const lockOpen = smooth((t - shortcut - 8) / 8);
  const shake = t > shortcut && t < shortcut + 10 ? 4 * Math.sin(t * 3) : 0;
  return (
    <AbsoluteFill style={{background: PAPER_BG}}>
      <svg width={1080} height={1920}>
        <g transform={`translate(${shake} 0)`}>
          <rect x={X0 - 14} y={Y0 - 14} width={N * CELL + 28} height={N * CELL + 28} rx={18} fill="#FFFDF7" stroke={INK} strokeWidth={8} />
          {MAZE.walls.map((row, r) => row.map((w, c) => {
            const x = X0 + c * CELL, y = Y0 + r * CELL;
            // walls on the beam's line crumble away after the shortcut
            const near = (px: number, py: number) => Math.abs((ey - sy) * px - (ex - sx) * py + ex * sy - ey * sx) / Math.hypot(ey - sy, ex - sx) < 26;
            const gone = beam > 0.05 && near(x + CELL, y + CELL / 2) ? 1 : 0;
            const gone2 = beam > 0.05 && near(x + CELL / 2, y + CELL) ? 1 : 0;
            return (
              <g key={`${r}-${c}`} stroke={INK} strokeWidth={9} strokeLinecap="round">
                {w.r && c < N - 1 && !gone ? <line x1={x + CELL} y1={y} x2={x + CELL} y2={y + CELL} /> : null}
                {w.b && r < N - 1 && !gone2 ? <line x1={x} y1={y + CELL} x2={x + CELL} y2={y + CELL} /> : null}
              </g>
            );
          }))}
          <polyline points={pts} fill="none" stroke="#5BB3AE" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
          {head ? <circle cx={cx(head[1])} cy={cy(head[0])} r={16} fill="#2E7F8C" stroke={INK} strokeWidth={5} /> : null}
          {beam > 0 ? (
            <g>
              <line x1={sx} y1={sy} x2={bx} y2={by} stroke={CUT.amber} strokeWidth={26} strokeLinecap="round" />
              <line x1={sx} y1={sy} x2={bx} y2={by} stroke="#FFF1C8" strokeWidth={8} strokeLinecap="round" />
            </g>
          ) : null}
          <circle cx={ex} cy={ey} r={62} fill="#FFFDF7" />
          <LockIcon x={ex} y={ey + 6} s={0.9} open={lockOpen} />
        </g>
        <text x={540} y={420} textAnchor="middle" fontFamily={ANTON} fontSize={62} letterSpacing={3} fill={INK} opacity={clamp01((t - label + 4) / 8)}>THE MATHS INSIDE THE LOCK</text>
        {beam > 0.2 ? <text x={540} y={1380} textAnchor="middle" fontFamily={ANTON} fontSize={84} letterSpacing={3} fill={CUT.amber} stroke={INK} strokeWidth={8} style={{paintOrder: 'stroke'}}>SHORTCUT</text> : null}
      </svg>
    </AbsoluteFill>
  );
};

// ---------- twin bank pages: both show the padlock; the fake one passes the check
const Page: React.FC<{y: number; url: string; fake: number; tick: number; label: string}> = ({y, url, fake, tick, label}) => (
  <g transform={`translate(110 ${y})`}>
    <rect x={0} y={0} width={860} height={400} rx={26} fill="#FFFDF7" stroke={INK} strokeWidth={8} />
    <rect x={0} y={0} width={860} height={86} rx={26} fill="#E3D3B5" stroke={INK} strokeWidth={8} />
    <rect x={30} y={18} width={800} height={50} rx={25} fill="#FFFDF7" stroke={INK} strokeWidth={4} />
    <LockIcon x={68} y={38} s={0.38} col="#5BB3AE" />
    <text x={108} y={54} fontFamily={FONT} fontWeight={600} fontSize={30} fill={INK}>{url}</text>
    {tick > 0 ? (
      <g transform={`translate(780 43) scale(${tick})`}>
        <circle r={24} fill={CUT.amber} stroke={INK} strokeWidth={4} />
        <path d="M -11 0 L -3 9 L 12 -9" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ) : null}
    <rect x={60} y={130} width={210} height={56} rx={10} fill="#0F4A52" />
    <text x={165} y={168} textAnchor="middle" fontFamily={ANTON} fontSize={34} fill="#FFF8EC">MYBANK</text>
    <rect x={60} y={220} width={480} height={48} rx={10} fill="#F1E4CC" stroke={INK} strokeWidth={4} />
    <rect x={60} y={290} width={480} height={48} rx={10} fill="#F1E4CC" stroke={INK} strokeWidth={4} />
    <rect x={580} y={250} width={200} height={70} rx={14} fill="#2E7F8C" stroke={INK} strokeWidth={4} />
    <text x={680} y={296} textAnchor="middle" fontFamily={ANTON} fontSize={34} fill="#FFF8EC">LOG IN</text>
    {fake > 0 ? (
      <g transform={`translate(640 175) rotate(-10) scale(${0.6 + 0.4 * fake})`} opacity={Math.min(1, fake * 2)}>
        <rect x={-130} y={-50} width={260} height={100} rx={12} fill="none" stroke="#C0392B" strokeWidth={10} />
        <text x={0} y={24} textAnchor="middle" fontFamily={ANTON} fontSize={78} letterSpacing={4} fill="#C0392B">{label}</text>
      </g>
    ) : null}
  </g>
);
export const TwinPages: React.FC<{t: number; fakeAt: number; proveAt: number}> = ({t, fakeAt, proveAt}) => {
  const a = sp(t - 2), b = sp(t - 8);
  const z = 1 + 0.0005 * t;
  return (
    <AbsoluteFill style={{background: PAPER_BG, transform: `scale(${z})`}}>
      <svg width={1080} height={1920}>
        <g opacity={a} transform={`translate(0 ${30 * (1 - a)})`}>
          <Page y={430} url="mybank.co.uk" fake={0} tick={sp(t - 14)} label="" />
        </g>
        <g opacity={b} transform={`translate(0 ${30 * (1 - b)})`}>
          <Page y={900} url="mybank.co.uk" fake={sp(t - fakeAt)} tick={sp(t - proveAt, {damping: 8, stiffness: 260})} label="FAKE" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
