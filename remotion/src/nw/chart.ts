export type Pt = [number, number];
export type Ev = {t: number; label: string; tone?: 'up' | 'down' | 'gold'};

export const valueAt = (pts: Pt[], t: number): number => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t1, v1] = pts[i];
    if (t <= t1) {
      const [t0, v0] = pts[i - 1];
      const u = (t - t0) / (t1 - t0);
      const s = u * u * (3 - 2 * u); // smoothstep between points: soft corners, exact at labelled points
      return v0 + (v1 - v0) * s;
    }
  }
  return pts[pts.length - 1][1];
};

// piecewise-linear frame -> year
export type Key = [number, number];
export const timeAt = (keys: Key[], f: number): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [f0, a] = keys[i - 1];
      const [f1, b] = keys[i];
      return a + (b - a) * ((f - f0) / (f1 - f0));
    }
  }
  return keys[keys.length - 1][1];
};
export const frameAt = (keys: Key[], t: number): number => {
  for (let i = 1; i < keys.length; i++) {
    const [f0, a] = keys[i - 1];
    const [f1, b] = keys[i];
    if (t <= b && b > a) return f0 + (f1 - f0) * Math.max(0, (t - a) / (b - a));
  }
  return keys[keys.length - 1][0];
};

export const rawMax = (pts: Pt[], t: number) => {
  let m = Math.max(1e3, valueAt(pts, t));
  for (const [pt, v] of pts) if (pt <= t) m = Math.max(m, v);
  return m;
};
export const rawMin = (pts: Pt[], t: number, from = -Infinity) => {
  let m = Math.min(0, valueAt(pts, t));
  for (const [pt, v] of pts) if (pt <= t && pt >= from) m = Math.min(m, v);
  return m;
};

export const niceStep = (span: number, n = 4) => {
  const raw = span / n;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const r = raw / p;
  return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p;
};

export const fmtShort = (v: number) => {
  const a = Math.abs(v), s = v < 0 ? '−' : '';
  if (a >= 1e12) return `${s}$${+(a / 1e12).toFixed(2)}T`;
  if (a >= 1e9) return `${s}$${+(a / 1e9).toFixed(a >= 1e11 ? 0 : 1)}B`;
  if (a >= 1e6) return `${s}$${+(a / 1e6).toFixed(a >= 1e8 ? 0 : 1)}M`;
  if (a >= 1e3) return `${s}$${+(a / 1e3).toFixed(0)}K`;
  return `${s}$${Math.round(a)}`;
};
export const fmtFull = (v: number) => (v < 0 ? '−$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US');
