// Whyre ep05 cold open (13 s, portrait), written for the motion-styles engine so one scene renders in any style.
// Render: CHROME_PATH=/opt/pw-browsers/chromium node <engine>/render.mjs --style <id> --scene <abs path to this file> --size 1080x1920 --out out.mp4
// Story (same beats as remotion/src/stylelab): hook + "one word vs your life" comparison, "slow it down" with a stopwatch,
// tap send, the message breaks into word-pieces, the pieces travel down a cable to a data centre.
window.SCENE = {
  duration: 13,

  draw(ctx, W, H, t, S) {
    const L = K.layout(W, H), k = W / 1080; // author in 1080x1920 pixels, scale by k
    const X = (v) => v * k, Y = (v) => v * k;
    const b = K.beat;
    S.background(ctx, W, H, t);

    const cap = (text, t0, t1) => { if (t >= t0 && t < t1) S.label(ctx, text, W / 2, Y(1640), b(t, t0, 0.25, 'lin'), { size: 34, align: 'center' }); };
    const CUT = 9.0;

    // a phone drawn from the style's boxes: body, screen rows, send button
    const phone = (cx, cy, sc, p, state) => {
      const w = X(420) * sc, h = Y(800) * sc, x = cx - w / 2, y = cy - h / 2;
      if (p <= 0.001) return {x, y, w, h};
      S.box(ctx, x, y, w, h, p, { seed: 11 });
      const fs = Math.round(24 * sc + 4);
      S.label(ctx, 'ChatGPT', cx, y + h * 0.1, p, { size: fs, align: 'center' });
      if (state.user > 0) S.label(ctx, 'How do planes stay up?', cx, y + h * 0.3, state.user, { size: fs, align: 'center', color: S.palette && S.palette.accent });
      if (state.ai > 0) S.label(ctx, ['Planes', 'stay', 'up', 'because'].slice(0, Math.ceil(state.ai * 4)).join(' ') + '…', cx, y + h * 0.48, 1, { size: fs, align: 'center' });
      S.label(ctx, state.input ? 'How do planes stay up?' : 'Send  ↑', cx, y + h * 0.88, p, { size: fs, align: 'center' });
      return {x, y, w, h};
    };
    const PIECES = ['How', 'do', 'planes', 'stay', 'up', '?'];

    if (t < CUT) {
      // ---- hook (0 to 4.2 s): title, phone typing, the comparison bars, the counter
      const hookOut = 1 - b(t, 4.0, 0.4, 'lin');
      if (hookOut > 0) {
        S.title(ctx, 'Every word:', W / 2, Y(260), b(t, 0.1, 0.6, 'lin') * hookOut, { size: 44, align: 'center' });
        S.title(ctx, 'a lifetime of maths', W / 2, Y(370), b(t, 0.4, 0.7, 'lin') * hookOut, { size: 44, align: 'center' });
      }
      const ph = t < 4.2 ? {cx: X(300), cy: Y(980), sc: 0.78} : {cx: X(540), cy: Y(1000), sc: 1};
      const move = b(t, 4.2, 0.8, 'inOut');
      const cx = X(540), cy = Y(1120), sc = 0.9;
      void ph;
      const typing = K.clamp((t - 0.6) / 2.6), untype = 1 - b(t, 4.2, 0.4, 'lin');
      const userBack = b(t, 4.6, 0.5, 'inOut');
      const tap = b(t, 5.6, 0.25, 'lin');
      const P = phone(cx, cy, sc, b(t, 4.2, 0.5, 'lin') * (1 - 0) * (t > 4.2 ? 1 : 0), {
        user: t < 4.6 ? 1 : 1 - userBack,
        ai: t < 4.2 ? typing : typing * untype,
        input: t > 5.1 && t < 6.0,
      });
      if (t > 5.6 && t < 6.2) S.emphasis(ctx, P.x + P.w * 0.83, P.y + P.h * 0.9, X(60), tap, {});

      // the comparison: one word vs your whole life, as two big numbers
      const out = 1 - b(t, 4.0, 0.4, 'lin');
      if (t > 1.0 && out > 0) {
        const g = b(t, 1.0, 0.4, 'lin') * out, g2 = b(t, 2.4, 0.4, 'lin') * out;
        S.label(ctx, 'ONE WORD ChatGPT TYPES', W / 2, Y(620), g, { size: 30, align: 'center' });
        S.counter(ctx, Math.round(K.count(t, 1.0, 1.4, 0, 10000000000)), W / 2, Y(790), g, { size: 64, align: 'center' });
        S.label(ctx, 'sums', W / 2, Y(880), g, { size: 28, align: 'center' });
        S.label(ctx, 'YOUR WHOLE LIFE', W / 2, Y(1080), g2, { size: 30, align: 'center' });
        S.counter(ctx, Math.round(K.count(t, 2.4, 1.0, 0, 2500000000)), W / 2, Y(1230), g2, { size: 44, align: 'center' });
        S.label(ctx, 'sums, at one a second for 80 years', W / 2, Y(1310), g2, { size: 26, align: 'center' });
        if (t > 3.2) S.emphasis(ctx, W / 2, Y(770), X(330), b(t, 3.2, 0.5, 'lin') * out, {});
      }

      // ---- slow it down (4.2 s on): stopwatch counter at the top
      if (t > 4.3) {
        const ms = t < 5.6 ? 0 : Math.round(K.lerp(0, 4, K.clamp((t - 5.6) / 3.4)));
        S.counter(ctx, ms, W / 2, Y(250), b(t, 4.3, 0.4, 'lin'), { size: 80, align: 'center' });
        S.label(ctx, 'milliseconds after you hit send', W / 2, Y(340), b(t, 4.5, 0.4, 'lin'), { size: 26, align: 'center' });
      }

      // ---- the message breaks into word-pieces (6.0 to 9.0 s)
      PIECES.forEach((w, i) => {
        const r = b(t, 6.1 + i * 0.16, 0.6, 'out');
        if (r <= 0) return;
        const tx = X(120) + (i % 3) * X(300), ty = Y(440) + Math.floor(i / 3) * Y(120);
        const sx = P.x + P.w * 0.35, sy = P.y + P.h * 0.9;
        const x = K.lerp(sx, tx, r), y = K.lerp(sy, ty, r) - Math.sin(r * Math.PI) * Y(120);
        S.box(ctx, x, y, X(240), Y(92), r, { seed: 30 + i });
        S.label(ctx, w, x + X(120), y + Y(60), r, { size: 30, align: 'center' });
      });

      cap(...(t < 1.4 ? ['Every word ChatGPT types', 0, 1.4] : t < 2.8 ? ['takes more maths', 1.4, 2.8] : t < 4.2 ? ['than your whole life.', 2.8, 4.2] : t < 5.6 ? ["So let's slow it down.", 4.2, 5.6] : t < 7.0 ? ['You hit send,', 5.6, 7.0] : ['and it is chopped into pieces.', 7.0, 9.0]));
    } else {
      // ---- after the cut: wide shot, phone bottom-left, data centre top-right, the cable draws, pieces ride it
      const ph = phone(X(260), Y(1240), 0.46, 1, {user: 0, ai: 0, input: false});
      const bx = X(600), by = Y(420), bw = X(360), bh = Y(560);
      S.box(ctx, bx, by, bw, bh, b(t, 9.1, 0.6, 'lin'), { seed: 41 });
      for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) {
        const lit = b(t, 11.0 + (i + j) * 0.08, 0.3, 'lin');
        S.box(ctx, bx + X(40) + i * X(105), by + Y(50) + j * Y(80), X(70), Y(46), b(t, 9.3 + j * 0.05, 0.4, 'lin'), { seed: 50 + i + j * 3, color: lit > 0.5 && S.palette ? S.palette.accent : undefined });
      }
      S.label(ctx, 'DATA CENTRE', bx + bw / 2, by - Y(30), b(t, 9.4, 0.4, 'lin'), { size: 32, align: 'center' });
      const from = [ph.x + ph.w / 2, ph.y], to = [bx + bw / 2, by + bh];
      S.arrow(ctx, from, to, b(t, 9.3, 1.0, 'inOut'), { seed: 61, bend: 0.25 });
      const pts = K.arcPts(from, to, 0.25, 64);
      PIECES.forEach((w, i) => {
        const a = b(t, 9.9 + i * 0.22, 1.5, 'inOut');
        if (a <= 0 || a >= 1) return;
        const q = K.trim(pts, a), p = q[q.length - 1];
        S.box(ctx, p[0] - X(60), p[1] - Y(30), X(120), Y(60), 1, { seed: 70 + i, color: S.palette && S.palette.accent });
        S.label(ctx, w, p[0], p[1] + Y(14), 1, { size: 22, align: 'center' });
      });
      S.counter(ctx, Math.round(K.lerp(4, 50, K.clamp((t - 9) / 4))), W / 2, Y(200), 1, { size: 80, align: 'center' });
      S.label(ctx, 'milliseconds', W / 2, Y(290), 1, { size: 26, align: 'center' });
      cap(...(t < 11 ? ['They race off as light', 9.0, 11.0] : ['to a building of computers.', 11.0, 13.1]));
    }

    if (t > CUT - 0.5 && t < CUT + 0.5) S.transition(ctx, W, H, K.clamp((t - (CUT - 0.5)) / 1.0), {});
    S.finish(ctx, W, H, t);
    void L;
  },

  score(k, S) {
    k.bed(S.sfx.bed || 'room', 0, this.duration, 1);
    const draw = (t, dur) => S.sfx.draw && k.play('scribble', t, { medium: S.sfx.draw, dur });
    draw(0.1, 0.8); k.play(S.sfx.land || 'pop', 1.0); k.play('count', 1.0, { dur: 1.6 }); k.play(S.sfx.emphasis || 'stamp', 2.8);
    k.play(S.sfx.transition || 'whoosh', 4.2, { dur: 0.6 }); k.play('tick', 4.4);
    k.play('click', 5.6); for (let i = 0; i < 6; i++) k.play(S.sfx.land || 'pop', 6.2 + i * 0.16);
    k.play(S.sfx.transition || 'whoosh', 8.5, { dur: 1.0 }); draw(9.3, 1.0);
    for (let i = 0; i < 6; i++) k.play('blip', 9.9 + i * 0.22);
    k.play('chime', 11.6);
  },
};
