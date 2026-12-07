// The Black Death POV: The Market. Full episode, 2.5D paper diorama, cut to the Adam voiceover (vo.ts).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Cam, Card, V3, camLerp, frame} from '../../hist/paper';
import {Folk} from '../../hist/paperfolk';
import {JugArt, ShroudArt, Candle} from '../../hist/paperprops';
import {ease} from '../../hist/toykit';
import {VO_END, VO_LINES} from '../vo';
import {ALICE, BOATMAN, CARTER, COOPER, FLAG, FolkP, Gate, Home, JOAN, MAID, Market, MapTable, Mood, PRIEST, River, Scene, WAT, WIFE, YOU, Churchyard, Dig, crowd} from './sets';
import {EndCard, Fade, Note, Pill, Rain, Tag, Timeline, Title, TwoCards, Week} from './overlays';
import {WhipArt, BierArt, Blanket} from '../../hist/paperprops';

export const END_CARD = 330;
export const H01_FRAMES = VO_END + END_CARD;

// ---------- timing ----------
const L = (n: number) => Math.round(VO_LINES[n].t0);
const E = (n: number) => Math.round(VO_LINES[n].t1);
// frame of the first word of `phrase` inside line n
const W = (n: number, phrase: string) => {
  const l = VO_LINES[n];
  const ws = l.text.split(/\s+/);
  const ps = phrase.split(/\s+/);
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
  for (let i = 0; i <= ws.length - ps.length; i++) {
    if (ps.every((p, k) => norm(ws[i + k]) === norm(p))) return Math.round(l.words[i] ?? l.t0);
  }
  return Math.round(l.t0);
};

// ---------- cameras ----------
const C = {
  stallClose: (dx = 0) => frame([-1 + dx, 1.45, 1.6], 7.2, 2.0),
  stallMed: (dx = 0) => frame([-1 + dx, 1.6, 1.0], 10, 3.0),
  wide: (dx = 0) => frame([dx, 3, -3], 16, 4.2),
  high: (dx = 0) => frame([dx, 2, -2], 19, 8),
  low: (dx = 0) => frame([dx, 1.2, -2.5], 9.5, 1.0),
  tower: (dy = 0) => frame([-12, 12 + dy * 0.5, -21], 33, -9, 1400, 380 + dy * 12),
  river: (dx = 0) => frame([dx, 1.6, 1.2], 9, 2.2),
  room: (dx = 0) => frame([dx, 1.1, -0.8], 7.5, 1.4),
  bed: (dx = 0) => frame([-1.2 + dx, 0.8, -1.0], 4.6, 1.2),
  church: (dx = 0) => frame([dx, 2.5, -2], 14, 3.2),
  gate: (dx = 0) => frame([dx, 3, -6], 17, 4),
  map: (k = 0) => frame([k * 1.0 - 0.3, 0, -6 + k * 0.4], 16 - k * 5, 14 - k * 4, 1400, 540),
};
const move = (a: Cam, b: Cam, f: number, d: number) => camLerp(a, b, ease(Math.min(1, f / Math.max(1, d))));

const P = (f: number, at: V3, dress: FolkP['dress'], o: Partial<FolkP> = {}): FolkP => ({f, at, dress, ...o});
// a queue of customers seen from behind, in front of the stall
const queue = (f: number, n: number, gaps: number[] = [], step = 0): FolkP[] =>
  [...Array(n)].map((_, i) => i).filter((i) => !gaps.includes(i)).map((i) => P(f + i * 11, [-1.6 - i * 0.95 + step, 0, 3.6 + (i % 2) * 0.25], crowd(i), {back: true, seed: i, s: 0.95}));
const walkX = (f: number, d: number, a: number, b: number) => interpolate(f, [0, d], [a, b]);

type Shot = {s: number; mood?: Mood; el: (f: number, d: number) => React.ReactNode};

const S: Shot[] = [
  // ---- cold open: a Friday in Lent, 1349, before dawn ----
  {s: 0, el: (f, d) => (
    <>
      <Scene mood="night" cam={move(C.stallClose(0.6), C.stallClose(-0.2), f, d)}><Market f={f} fish={12} layFish lantern you={{emo: 'neutral'}} smoke={false} clouds={false} /></Scene>
      <Tag f={f} year="LENT 1349" place="STOCKS MARKET, LONDON" at={20} out={d - 10} />
      <Fade f={f} d={d} inF={20} />
    </>
  )},
  {s: L(1) - 4, el: (f, d) => <Scene mood="predawn" cam={move(C.tower(-3), C.tower(0), f, d)}><Market f={f} fish={12} lantern bell={1} smoke={false} clouds={false} /></Scene>},
  {s: L(2) - 4, el: (f, d) => (
    <Scene mood="night" cam={move(C.low(3.5), C.low(2.5), f, d)}>
      <Market f={f} fish={14} lantern smoke={false} clouds={false} you={{emo: 'sad', look: -1}}
        carts={[{x: walkX(f, d, 9, -9), z: -3.4, load: 'cloth'}]} people={[P(f, [walkX(f, d, 10.3, -7.7), 0, -3.4], CARTER, {dir: -1, walk: true, armL: 1.2, armR: 1.2})]} />
    </Scene>
  )},
  {s: L(3) - 4, el: (f, d) => <Scene mood="predawn" cam={move(C.stallClose(1.2), frame([0.4, 1.2, 2.3], 4.6, 1.4), f, d)}><Market f={f} fish={16} lantern aside you={{emo: 'neutral'}} smoke={false} clouds={false} /></Scene>},
  {s: L(4) - 8, el: (f, d) => <Scene mood="predawn" cam={move(C.wide(-1), C.wide(-1.3), f, d)}><Market f={f} fish={18} lantern aside you={{emo: 'sad', look: 0}} smoke={false} clouds={false} /></Scene>},
  {s: L(5) - 6, el: (f, d) => (
    <>
      <Scene mood="predawn" cam={move(C.stallMed(0), C.high(0), f, d)}><Market f={f} fish={18} lantern aside you={{emo: 'neutral'}} smoke={false} clouds={false} /></Scene>
      <TwoCards f={f} a="MADE UP: YOU, ALICE, WAT, JOAN" b="REAL: WHAT HAPPENS TO THEM" at={W(5, 'So you') - L(5) + 6} gap={W(5, 'But everything') - W(5, 'So you')} />
    </>
  )},
  {s: L(6) - 6, el: (f, d) => (
    <>
      <Scene mood="dawn" cam={move(C.high(-2), C.high(1), f, d)}><Market f={f} fish={18} you={{}} people={queue(f, 4)} /></Scene>
      {f > E(6) - L(6) + 6 ? <Title f={f - (E(6) - L(6) + 6)} /> : null}
      <Fade f={f} d={d} outF={12} />
    </>
  )},

  // ---- 1. an ordinary Friday (summer 1348) ----
  {s: L(7) - 6, el: (f, d) => (
    <>
      <Scene mood={f < d * 0.4 ? 'predawn' : 'dawn'} cam={move(C.river(-2), C.river(1.5), f, d)}>
        <River f={f} people={[
          P(f, [walkX(f, d, -4, 0.6), 0.55, 2.2], YOU, {walk: f < d * 0.75, dir: f < d * 0.75 ? 1 : 0, armR: 0.3}),
          P(f + 7, [walkX(f, d, -5.6, -0.8), 0.55, 2.6], WAT, {walk: f < d * 0.75, dir: f < d * 0.75 ? 1 : 0, s: 0.78, emo: 'happy'}),
          P(f, [2.4, 0.55, 0.6], BOATMAN, {armR: 1.0, emo: 'happy'}),
        ]} />
      </Scene>
      <Tag f={f} year="SUMMER 1348" place="THE RIVER" at={14} out={d - 10} />
      <Fade f={f} d={d} inF={12} />
    </>
  )},
  {s: L(9) - 6, el: (f, d) => (
    <>
      <Scene mood="dawn" cam={move(C.stallMed(1), C.stallMed(-0.5), f, d)}>
        <Market f={f} fish={18} layFish alice={{emo: 'happy', armR: 0.9, look: 1}} wat={{emo: 'happy'}} people={[...queue(f, 3), P(f, [1.9, 0, 3.0], crowd(4), {look: -1, emo: 'happy'})]} />
      </Scene>
      <Tag f={f} place="THE STOCKS MARKET" at={20} out={d - 10} />
    </>
  )},
  {s: L(10) - 6, el: (f) => <><AbsoluteFill style={{background: '#F3E6D0'}} /><Week f={f} /></>},
  {s: L(11) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(frame([-5, 1.5, 1], 9, 2.4), frame([-3.6, 1.5, 1], 8.5, 2.2), f, d)}>
        <Market f={f} fish={18} butcher alice={{}} you={{}} people={[P(f, [-7.2, 0, 1.0], {tunic: '#8A3A2E', legs: '#4A3A34', skin: '#E6B08E', head: 'cap', headCol: '#EDE6D6', hair: '#2A2220', apron: '#D8D0C0'}, {armR: 1.2 + Math.sin(f / 6) * 0.4, emo: 'happy'})]} />
      </Scene>
      <Rain f={f} />
    </>
  )},

  // ---- 2. talk at the stall ----
  {s: L(12) - 6, el: (f, d) => (
    <Scene mood="day" cam={move(C.stallMed(0.5), C.stallMed(1.4), f, d)}>
      <Market f={f} fish={18} alice={{look: 1, emo: 'happy'}} you={{look: 1}} people={[P(f, [1.7, 0, 2.7], CARTER, {look: -1, armR: 0.8 + Math.sin(f / 7) * 0.5}), P(f + 5, [2.8, 0, 2.9], BOATMAN, {look: -1, emo: 'worried'})]} />
    </Scene>
  )},
  {s: L(13) - 6, el: (f, d) => <Scene mood="day" cam={move(C.map(0), C.map(0.3), f, d)}><MapTable f={f} reach={interpolate(f, [d * 0.35, d * 0.75], [0, 0.04], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} bubbles={1} /></Scene>},
  {s: L(14) - 6, el: (f, d) => (
    <Scene mood="day" cam={move(C.stallClose(0.8), C.stallClose(0), f, d)}>
      <Market f={f} fish={18} alice={{emo: f > W(14, 'Wat wants') - L(14) ? 'neutral' : 'happy', look: -1}} you={{look: 1}} wat={{at: [0.95, 0, 1.25], emo: f > W(14, 'Wat wants') - L(14) ? 'shock' : 'neutral', look: -1}} />
    </Scene>
  )},
  {s: L(15) - 6, el: (f, d) => <Scene mood="day" cam={move(C.stallMed(-0.5), C.stallMed(0.5), f, d)}><Market f={f} fish={18} layFish alice={{}} people={queue(f, 3)} /></Scene>},
  {s: L(16) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.map(0.3), C.map(0.6), f, d)}><MapTable f={f} reach={interpolate(f, [0, d * 0.8], [0.04, 0.85], {extrapolateRight: 'clamp'})} /></Scene>
      <Tag f={f} year="AUTUMN 1348" at={10} out={d - 10} />
      <Fade f={f} d={d} outF={10} />
    </>
  )},

  // ---- 3. the first gap ----
  {s: L(17) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.stallMed(-1.5), C.stallMed(-1), f, d)}><Market f={f} fish={18} alice={{}} you={{}} people={queue(f, 5, [1])} /></Scene>
      <Tag f={f} year="NOVEMBER 1348" place="IT'S HERE" at={12} out={d - 10} />
      <Fade f={f} d={d} inF={10} />
    </>
  )},
  {s: L(19) - 6, el: (f, d) => <Scene mood="grey" cam={move(C.stallClose(0.6), C.stallClose(0.2), f, d)}><Market f={f} fish={18} alice={{look: Math.sin(f / 30), emo: 'worried'}} you={{}} people={queue(f, 4, [1, 2])} /></Scene>},
  {s: L(20) - 6, el: (f, d) => (
    <Scene mood="interior" cam={move(C.bed(0.3), C.bed(-0.2), f, d)}>
      <Home f={f} people={[P(f, [-0.15, 0.95, -0.49], COOPER, {rot: -90, s: 0.9, sweat: true, eyes: 'closed', emo: 'worried', shadow: false}), P(f, [1.0, 0, -0.2], WIFE, {emo: 'worried', look: -1})]}
        extra={[{z: -0.48, el: <BlanketAt />}]} />
    </Scene>
  )},
  {s: W(20, 'On Wednesday') - 6, el: (f, d) => <Scene mood="grey" cam={move(C.stallMed(0), C.stallClose(0.2), f, d)}><Market f={f} fish={18} alice={{emo: 'worried'}} you={{emo: 'worried'}} people={[P(f, [-0.9, 0, 3.5], WIFE, {back: true})]} /></Scene>},
  {s: L(21) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(frame([-0.6, 1.2, 2.3], 4.5, 1.6), frame([-0.8, 1.3, 2.0], 4.0, 1.4), f, d)}><Market f={f} fish={16} coins={[[-0.4, 1.077, 2.55]]} you={{emo: 'worried', armR: 0.6, look: 0}} /></Scene>
      <Fade f={f} d={d} outF={10} />
    </>
  )},

  // ---- 4. rules ----
  {s: L(22) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.stallMed(0), C.stallMed(0.6), f, d)}>
        <Market f={f} fish={18} alice={{emo: 'worried'}} you={{at: [-0.9, 0, interpolate(f, [d * 0.4, d * 0.55], [1.15, 0.55], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})], emo: 'worried'}}
          people={[P(f, [-1.0, 0, 3.4], crowd(2), {back: true, armR: 1.4 + Math.sin(f / 3) * 0.2})]} />
      </Scene>
      <Fade f={f} d={d} inF={10} />
    </>
  )},
  {s: W(23, 'At night') - 6, el: (f, d) => <Scene mood="interior" cam={move(C.room(0.8), C.room(1.4), f, d)}><Home f={f} brazier candle={false} people={[P(f, [1.6, 0, 0.9], YOU, {emo: 'worried', look: 1, armR: 0.7})]} /></Scene>},
  {s: L(24) - 6, el: (f, d) => <Scene mood="grey" cam={move(frame([-1.4, 1.2, 2.0], 5.2, 1.8), frame([-1.0, 1.3, 1.8], 4.6, 1.6), f, d)}><Market f={f} fish={18} flies you={{emo: 'worried', look: -1}} /></Scene>},
  {s: L(25) - 6, el: (f, d) => (
    <Scene mood="grey" cam={move(C.church(-1), C.church(0), f, d)}>
      <Churchyard f={f} bell={0.5} people={[0, 1, 2, 3].map((i) => P(f + i * 9, [walkX(f, d, -9 - i * 1.3, -1 - i * 1.3), 0, 1.0 + (i % 2) * 0.4], i === 0 ? YOU : i === 1 ? ALICE : crowd(i), {walk: true, dir: 1, s: i === 1 ? 0.95 : 1}))} />
    </Scene>
  )},
  {s: W(25, 'Alice keeps') - 6, el: (f, d) => <Scene mood="interior" cam={move(C.room(1.0), frame([1.0, 0.8, 0.2], 3.6, 0.8), f, d)}><Home f={f} people={[P(f, [0.4, 0, 0.0], ALICE, {look: 1, armR: 0.9, emo: 'sad'})]} /></Scene>},
  {s: L(26) - 6, el: (f, d) => (
    <>
      <Scene mood="night" cam={move(C.bed(0.4), C.bed(0), f, d)}>
        <Home f={f} candle={false} window={0.02} people={[P(f, [-0.15, 0.95, -0.49], YOU, {rot: -90, s: 0.9, emo: 'worried', armR: interpolate(f, [d * 0.55, d * 0.7], [0.1, 1.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), shadow: false})]} extra={[{z: -0.48, el: <BlanketAt />}]} />
      </Scene>
      <Fade f={f} d={d} outF={12} />
    </>
  )},

  // ---- 5. Lent ----
  {s: L(27) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.tower(1), C.tower(-1), f, d)}><Market f={f} fish={12} bell={1.3} smoke={false} /></Scene>
      <Tag f={f} year="FEBRUARY 1349" at={10} out={d - 10} />
      <Fade f={f} d={d} inF={10} />
    </>
  )},
  {s: L(28) - 6, el: (f) => <><AbsoluteFill style={{background: '#F3E6D0'}} /><Week f={f} lent /></>},
  {s: L(29) - 6, el: (f) => <Timeline f={f} />},
  {s: L(30) - 6, el: (f, d) => <SplitLent f={f} d={d} />},
  {s: L(31) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.stallClose(-0.4), C.stallClose(0.1), f, d)}>
        <Market f={f} fish={18} coins={f > d * 0.3 ? [[-1.1, 1.077, 2.6]] : []} alice={{emo: 'worried'}} you={{emo: 'sad'}}
          people={[P(f, [-1.1, 0, interpolate(f, [d * 0.35, d * 0.6], [3.3, 4.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})], crowd(1), {back: true, armR: f < d * 0.35 ? 1.2 : 0.1})]} />
      </Scene>
      <Fade f={f} d={d} outF={10} />
    </>
  )},

  // ---- 6. the carts ----
  {s: L(32) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.gate(-2), C.gate(2), f, d)}><Gate f={f} carts={[{x: walkX(f, d, 0, 7), z: walkX(f, d, -8, -1)}]} people={[P(f, [walkX(f, d, 1.3, 8.3), 0, walkX(f, d, -8, -1)], CARTER, {dir: 1, walk: true})]} /></Scene>
      <Tag f={f} place="SMITHFIELD, OUTSIDE THE WALLS" at={12} out={d - 10} />
      <Fade f={f} d={d} inF={10} />
    </>
  )},
  {s: L(33) - 6, el: (f, d) => (
    <Scene mood="predawn" cam={move(C.stallMed(1), C.stallMed(2), f, d)}>
      <Market f={f} fish={10} lantern smoke={false} you={{at: [-0.9, 0, interpolate(f, [d * 0.45, d * 0.6], [1.15, 0.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})], emo: 'sad'}}
        carts={[{x: walkX(f, d, 14, -12), z: -2.6}, {x: walkX(f, d, 22, -4), z: -3.6}]}
        people={[P(f, [walkX(f, d, 15.3, -10.7), 0, -2.6], CARTER, {dir: -1, walk: true, armL: 1.2, armR: 1.2}), P(f + 5, [walkX(f, d, 23.3, -2.7), 0, -3.6], crowd(1), {dir: -1, walk: true, armL: 1.2, armR: 1.2})]} />
    </Scene>
  )},
  {s: L(35) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.gate(0), C.gate(3), f, d)}>
        <Gate f={f} carts={[0, 1, 2, 3].map((i) => ({x: walkX(f, d, -i * 3.2, 9 - i * 3.2), z: walkX(f, d, -9 + i * 1.2, -1 + i * 0.3)}))} />
      </Scene>
      <Pill f={f} text="200 A DAY" at={W(35, 'more than') - L(35) + 4} size={92} y={0.14} />
      <Note f={f} text="Robert of Avesbury, London clerk, c.1350" at={W(35, 'more than') - L(35) + 20} />
    </>
  )},
  {s: L(36) - 6, el: (f, d) => (
    <>
      <Scene mood="predawn" cam={move(C.stallClose(0.3), C.stallClose(0), f, d)}><Market f={f} fish={10} lantern smoke={false} you={{emo: 'sad', look: 1}} carts={[{x: walkX(f, d, 12, -2), z: -4.2}]} /></Scene>
      <Fade f={f} d={d} outF={12} />
    </>
  )},

  // ---- 7. no funeral ----
  {s: L(37) - 6, el: (f, d) => (
    <>
      <Scene mood="warm" cam={move(C.church(-2), C.church(0.5), f, d)}>
        <Churchyard f={f} bell={0.6} people={procession(f, d)} extra={[{z: 1.05, el: <Card at={[walkX(f, d, -9.6, -1.6), 2.0, 1.05]}><BierArt /></Card>}]} />
      </Scene>
      <Tag f={f} year="BEFORE" at={10} out={d - 10} />
      <Fade f={f} d={d} inF={10} />
    </>
  )},
  {s: L(38) - 6, el: (f, d) => <Scene mood="grey" cam={move(C.church(0.5), C.church(1), f, d)}><Churchyard f={f} bell={0.3} people={[P(f, [0.5, 0, 0.6], PRIEST, {emo: 'sad'}), P(f, [-0.8, 0, 0.9], WIFE, {emo: 'sad'}), P(f, [1.8, 0, 1.1], YOU, {emo: 'sad'}), P(f, [2.7, 0, 1.2], ALICE, {emo: 'sad', s: 0.95})]} fresh={1} /></Scene>},
  {s: L(39) - 6, el: (f, d) => <Scene mood="grey" cam={move(C.church(1), C.church(-1), f, d)}><Churchyard f={f} fresh={9} /></Scene>},
  {s: L(40) - 6, el: (f, d) => (
    <Scene mood="predawn" cam={move(C.low(2), C.low(0), f, d)}>
      <Market f={f} fish={8} lantern smoke={false} you={{emo: 'sad', look: 1}} carts={[{x: walkX(f, d, 9, -5), z: -3.0, load: 'small'}]} people={[P(f, [walkX(f, d, 10.3, -3.7), 0, -3.0], COOPER, {dir: -1, walk: true, armL: 1.2, armR: 1.2, emo: 'sad'})]} />
    </Scene>
  )},
  {s: L(41) - 6, el: (f, d) => (
    <>
      <Scene mood="predawn" cam={move(C.church(-3), C.church(1), f, d)}><Churchyard f={f} fresh={9} people={[P(f, [walkX(f, d, -8, 4), 0, 4.0], YOU, {walk: true, dir: 1, emo: f > W(41, 'You hold') - L(41) ? 'hold' : 'sad'})]} /></Scene>
      <Fade f={f} d={d} outF={12} />
    </>
  )},

  // ---- 8. Wat ----
  {s: L(42) - 6, el: (f, d) => (
    <>
      <Scene mood="interior" cam={move(C.bed(0.6), C.bed(0), f, d)}>
        <Home f={f} window={0.3} people={[P(f, [-0.3, 0.9, -0.49], WAT, {rot: -90, s: 0.75, sweat: true, eyes: f > d * 0.5 ? 'closed' : 'open', emo: 'worried', shadow: false}), P(f, [0.6, 0, -0.1], ALICE, {emo: 'worried', look: -1, armL: f > W(43, 'When Alice') - L(42) ? 1.3 : 0.2})]}
          extra={[{z: -0.48, el: <BlanketAt />}]} />
      </Scene>
      <Tag f={f} year="MARCH 1349" at={12} out={d - 10} />
      <Fade f={f} d={d} inF={12} />
    </>
  )},
  {s: L(44) - 6, el: (f, d) => (
    <Scene mood="interior" cam={move(C.room(1.6), C.room(2.2), f, d)}>
      <Home f={f} window={0.3} people={[P(f, [-0.3, 0.9, -0.49], WAT, {rot: -90, s: 0.75, sweat: true, eyes: 'closed', emo: 'worried', shadow: false}), P(f, [3.6, 0, -2.3], YOU, {emo: 'worried', look: -1}), P(f, [0.5, 0, -0.1], ALICE, {emo: 'worried', look: 1})]}
        extra={[{z: -0.48, el: <BlanketAt />}]} />
    </Scene>
  )},
  {s: L(45) - 6, el: (f, d) => (
    <Scene mood="interior" cam={move(C.room(2.4), C.room(2.6), f, d)}>
      <Home f={f} window={0.3} people={[P(f, [3.6, 0, -2.3], YOU, {emo: 'sad', look: -1, armR: 1.1, held: <JugArt />}), P(f, [walkX(f, d * 0.5, 0.5, 2.6), 0, -1.4], ALICE, {walk: f < d * 0.5, dir: f < d * 0.5 ? 1 : 0, emo: 'worried', armR: f > d * 0.5 ? 1.2 : 0.2})]} />
    </Scene>
  )},
  {s: L(46) - 6, el: (f, d) => (
    <>
      <Scene mood="interior" cam={move(C.bed(0.2), C.bed(0.6), f, d)}><Home f={f} candle={false} window={0.12} /></Scene>
      <Fade f={f} d={d} outF={16} />
    </>
  )},
  {s: L(47) - 6, el: (f, d) => (
    <>
      <Scene mood="predawn" cam={move(C.stallMed(-0.5), C.stallMed(0.3), f, d)}><Market f={f} fish={9} layFish lantern smoke={false} you={{emo: 'sad'}} /></Scene>
      <Fade f={f} d={d} inF={12} outF={10} />
    </>
  )},

  // ---- 9. Alice ----
  {s: L(48) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.stallClose(0.6), C.stallClose(0.9), f, d)}>
        <Market f={f} fish={12} you={{emo: 'worried', look: 1}} alice={{at: [0.15, interpolate(f, [d * 0.3, d * 0.5], [0, -0.45], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), 1.1], emo: 'sad', eyes: f > d * 0.6 ? 'closed' : 'open'}} />
      </Scene>
      <Fade f={f} d={d} inF={10} />
    </>
  )},
  {s: L(49) - 6, el: (f, d) => (
    <Scene mood="night" cam={move(C.bed(0.5), C.bed(0.1), f, d)}>
      <Home f={f} window={0.02} people={[P(f, [-0.15, 0.93, -0.49], ALICE, {rot: -90, s: 0.88, sweat: true, eyes: 'closed', emo: 'worried', shadow: false}), P(f, [0.7, -0.55, -0.1], YOU, {emo: 'sad', look: -1, armL: 0.9, heldL: <JugArt />})]}
        extra={[{z: -0.48, el: <BlanketAt color="#6E7FA6" />}]} />
    </Scene>
  )},
  {s: L(51) - 6, el: (f, d) => (
    <Scene mood={f > W(52, 'Alice lives') - L(51) ? 'dawn' : 'interior'} cam={move(C.bed(0.1), frame([-1.1, 0.95, -1.0], 3.4, 0.8), f, d)}>
      <Home f={f} window={f > W(52, 'Alice lives') - L(51) ? 0.95 : 0.25} candle={false} people={[P(f, [-0.15, 0.93, -0.49], ALICE, {rot: -90, s: 0.88, eyes: 'closed', emo: 'neutral', shadow: false})]}
        extra={[{z: -0.48, el: <BlanketAt color="#6E7FA6" breathe={Math.sin(f / 14)} />}]} />
    </Scene>
  )},
  {s: L(53) - 6, el: (f, d) => (
    <>
      <Scene mood="dawn" cam={move(C.bed(0.3), C.bed(0), f, d)}>
        <Home f={f} window={0.9} candle={false} people={[P(f, [-0.15, 0.95, -0.49], YOU, {rot: -90, s: 0.9, emo: 'worried', eyes: 'open', armR: interpolate(f, [d * 0.2, d * 0.35], [0.1, 1.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}), shadow: false})]} extra={[{z: -0.48, el: <BlanketAt />}]} />
      </Scene>
      <Fade f={f} d={d} outF={16} />
    </>
  )},

  // ---- 10. shut doors ----
  {s: L(55) - 6, el: (f, d) => (
    <>
      <Scene mood="grey" cam={move(C.wide(-4), C.wide(3), f, d)}><Market f={f} fish={6} you={{emo: 'sad'}} smoke={false} cat closed={(s) => (s % 3 === 0 || s % 4 === 1 ? 1 : 0)} /></Scene>
      <Tag f={f} year="SPRING 1349" at={12} out={d - 10} />
      <Fade f={f} d={d} inF={12} />
    </>
  )},
  {s: L(57) - 6, el: (f, d) => <Scene mood="grey" cam={move(C.stallMed(3), C.stallMed(5), f, d)}><Market f={f} fish={8} empties you={{emo: 'sad', look: 1}} closed={(s) => (s % 3 === 0 ? 1 : 0)} smoke={false} /></Scene>},
  {s: L(58) - 6, el: (f, d) => (
    <>
      <Scene mood="day" cam={move(C.stallMed(1), C.stallMed(2.5), f, d)}>
        <Market f={f} fish={10} alice={{emo: 'neutral'}} you={{emo: 'worried', look: 1}} people={[P(f, [walkX(f, d, 1.6, 9), 0, 2.4], {...WAT, tunic: '#6A8A5A', hair: '#3A2A20'}, {walk: true, dir: 1, s: 0.8, emo: 'happy'})]} />
      </Scene>
      <Fade f={f} d={d} outF={12} />
    </>
  )},

  // ---- 11. summer ----
  {s: L(59) - 6, el: (f, d) => (
    <>
      <Scene mood="summer" cam={move(C.tower(-2), C.tower(-4), f, d)}><Market f={f} fish={18} /></Scene>
      <Fade f={f} d={d} inF={12} />
    </>
  )},
  {s: L(60) - 6, el: (f, d) => (
    <Scene mood="summer" cam={move(C.river(-1), C.river(1), f, d)}>
      <River f={f} people={[P(f, [walkX(f, d, -3, 1), 0.55, 2.2], YOU, {walk: true, dir: 1}), P(f + 7, [walkX(f, d, -4.6, -0.6), 0.55, 2.6], {...WAT, tunic: '#6A8A5A', hair: '#3A2A20'}, {walk: true, dir: 1, s: 0.8})]} />
    </Scene>
  )},
  {s: W(60, 'Back to') - 6, el: (f, d) => <Scene mood="summer" cam={move(C.stallMed(0.5), C.stallMed(-0.5), f, d)}><Market f={f} fish={18} layFish alice={{emo: 'neutral', armR: 0.8}} wat={{dress: {...WAT, tunic: '#6A8A5A', hair: '#3A2A20'}}} people={queue(f, 2)} /></Scene>},
  {s: L(61) - 6, el: (f, d) => (
    <>
      <Scene mood="summer" cam={move(C.high(-1), C.high(1.5), f, d)}><Market f={f} fish={18} alice={{}} people={[...queue(f + 40, 4), P(f, [walkX(f, d, -9, 6), 0, -1.4], crowd(3), {walk: true, dir: 1}), P(f, [walkX(f, d, 8, -6), 0, -2.4], crowd(5), {walk: true, dir: -1})]} closed={(s) => (s % 5 === 0 ? 1 : 0)} /></Scene>
      <Tag f={f} year="SUMMER 1349" at={10} out={d - 10} />
      <Pill f={f} text="ABOUT HALF OF LONDON IS GONE" at={W(61, 'Somewhere around') - L(61)} size={56} y={0.82} />
      <Fade f={f} d={d} outF={12} />
    </>
  )},

  // ---- 12. the whips ----
  {s: L(62) - 6, el: (f, d) => (
    <>
      <Scene mood="day" cam={move(C.wide(-3), C.wide(-1), f, d)}><Market f={f} fish={18} alice={{emo: 'shock'}} you={{emo: 'shock', look: -1}} people={flagellants(f, d, 0)} /></Scene>
      <Tag f={f} year="SEPTEMBER 1349" at={10} out={d - 10} />
      <Fade f={f} d={d} inF={12} />
    </>
  )},
  {s: L(63) - 6, el: (f, d) => <Scene mood="day" cam={move(C.low(-1), C.low(1), f, d)}><Market f={f} fish={18} people={flagellants(f, d, 1)} /></Scene>},
  {s: L(64) - 6, el: (f, d) => (
    <Scene mood="day" cam={move(C.stallMed(1), C.stallMed(2), f, d)}>
      <Market f={f} fish={18} alice={{emo: 'worried'}} you={{emo: 'neutral', look: -1}} people={[...flagellants(f, d, 2), ...[0, 1, 2, 3, 4].map((i) => P(f + i * 7, [1.6 + i * 0.9, 0, 0.4 + (i % 2) * 0.4], crowd(i), {back: true, seed: i}))]} />
    </Scene>
  )},
  {s: L(66) - 6, el: (f, d) => (
    <>
      <Scene mood="day" cam={move(C.stallMed(0), C.stallClose(0), f, d)}><Market f={f} fish={18} layFish={f > d * 0.5} alice={{emo: 'neutral'}} you={{emo: 'neutral'}} people={queue(f, 2)} /></Scene>
      <Fade f={f} d={d} outF={16} />
    </>
  )},

  // ---- ending ----
  {s: L(67) - 6, el: (f, d) => (
    <>
      <Scene mood="day" cam={move(frame([0, -0.5, 0], 13, 9, 1400, 600), frame([0, -1.4, 0], 9, 7, 1400, 600), f, d)}><Dig f={f} reveal={interpolate(f, [d * 0.4, d * 0.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Scene>
      <Tag f={f} year="2013" place="CHARTERHOUSE SQUARE" at={12} out={d - 10} />
      <Fade f={f} d={d} inF={14} />
    </>
  )},
  {s: L(68) - 6, el: (f, d) => <Scene mood="day" cam={move(frame([0, -2.4, 0], 6.5, 5, 1400, 560), frame([0, -2.4, -0.1], 5.6, 4.6, 1400, 560), f, d)}><Dig f={f + 200} reveal={1} /></Scene>},
  {s: L(69) - 6, el: (f, d) => (
    <>
      <Scene mood="predawn" cam={move(C.stallMed(0), frame([0.4, 1.2, 2.3], 4.6, 1.4), f, d)}><Market f={f} fish={18} lantern aside you={{emo: 'sad'}} smoke={false} clouds={false} /></Scene>
      <Fade f={f} d={d} inF={10} outF={24} />
    </>
  )},
];

// ---------- helpers that need the cast ----------
const BlanketAt: React.FC<{color?: string; breathe?: number}> = ({color, breathe}) => <Blanket x={-1.2} z={-1.0} color={color} breathe={breathe} />;

function procession(f: number, d: number): FolkP[] {
  const x = walkX(f, d, -9, -1);
  return [
    P(f, [x + 2.0, 0, 0.9], PRIEST, {walk: true, dir: 1, armR: 1.0, held: <g transform="translate(0 -10)"><rect x={-5} y={-40} width={10} height={40} fill="#F4EEDC" /><path d="M0 -42 q-5 -8 0 -16 q5 8 0 16 Z" fill="#FFC24A" /></g>}),
    ...[-0.9, 0.9].map((dx, i) => P(f + i * 8, [x - 0.6 + dx * 0.9, 0, 1.0 + (i ? 0.3 : -0.2)], crowd(i + 1), {walk: true, dir: 1, armR: 2.4, armL: 2.4})),
    ...[0, 1, 2, 3].map((i) => P(f + i * 9, [x - 3 - i * 1.0, 0, 1.3 + (i % 2) * 0.4], crowd(i + 2), {walk: true, dir: 1, emo: 'sad'})),
  ];
}

function flagellants(f: number, d: number, k: number): FolkP[] {
  const x0 = k === 0 ? walkX(f, d, -16, -4) : k === 1 ? walkX(f, d, -9, 4) : walkX(f, d, -6, 6);
  return [0, 1, 2, 3, 4, 5].map((i) => P(f + i * 6, [x0 - i * 1.25, 0, -2.4 + (i % 2) * 0.6], FLAG, {walk: true, dir: 1, emo: 'sad', armR: 2.2, held: <WhipArt f={f} seed={i} />, seed: i}));
}

// last Lent vs this Lent, side by side
const SplitLent: React.FC<{f: number; d: number}> = ({f, d}) => {
  const base = C.stallMed(0);
  const k = base.F / (base.z - 1.0);
  const left = {...base, x: base.x + 480 / k};
  const right = {...base, x: base.x - 480 / k};
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 50% 0 0)'}}>
        <Scene mood="dawn" cam={left}><Market f={f} fish={18} alice={{emo: 'happy'}} you={{emo: 'happy'}} people={queue(f, 7)} /></Scene>
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'inset(0 0 0 50%)'}}>
        <Scene mood="grey" cam={right}><Market f={f} fish={18} alice={{emo: 'worried'}} you={{emo: 'sad'}} people={queue(f, 7, [1, 2, 4, 5, 6])} /></Scene>
      </AbsoluteFill>
      <AbsoluteFill style={{left: 957, width: 6, background: '#1F2340'}} />
      <AbsoluteFill style={{flexDirection: 'row'}}>
        <div style={{width: 960}}><Pill f={f} text="LENT 1348" at={8} size={56} y={0.08} /></div>
        <div style={{width: 960, position: 'relative'}}><Pill f={f} text="LENT 1349" at={20} size={56} y={0.08} bg="#FFD12E" /></div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Episode01: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#120E12'}}>
      {S.map((sh, i) => {
        const from = Math.max(0, sh.s);
        const to = i + 1 < S.length ? Math.max(0, S[i + 1].s) : VO_END;
        const d = to - from;
        return (
          <Sequence key={i} from={from} durationInFrames={d}>
            <ShotFrame d={d} el={sh.el} />
          </Sequence>
        );
      })}
      <Sequence from={VO_END} durationInFrames={END_CARD}><EndCardSeq /></Sequence>
      <Audio src={staticFile('hist01/vo.mp3')} />
    </AbsoluteFill>
  );
};
const ShotFrame: React.FC<{d: number; el: Shot['el']}> = ({d, el}) => {
  const f = useCurrentFrame();
  return <>{el(f, d)}</>;
};
const EndCardSeq: React.FC = () => <EndCard f={useCurrentFrame()} />;

export {Candle, ShroudArt, MAID, JOAN};
