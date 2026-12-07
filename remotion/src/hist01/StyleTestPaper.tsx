// History ep01 style test E: 2.5D paper diorama. Same beat as test D (the Stocks Market at dawn, you laying out
// the catch) built from flat SVG pieces in a 3D street. Pure SVG, so it renders at 2D speed.
import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Box, Cam, CamProvider, Card, Flat, Item, Poly, Sorted, W, H, project} from '../hist/paper';
import {Barrel, Basket, Cart, Cloud, Dog, Dress, FishSide, FishTop, Folk, Litter, Smoke} from '../hist/paperfolk';
import {BackHouse, House, StPauls} from '../hist/paperstreet';
import {NAVY, ease, pop} from '../hist/toykit';
import {Grain} from './StyleTest3D';
import {LILITA} from '../fonts';

export const STP_FRAMES = 360;
const ZF = -6.5;
const HAZE = '#E9D9C2';

const STREET = (() => {
  const out: {x: number; w: number; seed: number}[] = [];
  let x = -17;
  let i = 0;
  while (x < 19) {
    const w = 3.3 + random(`tw${i}`) * 1.1;
    out.push({x: x + w / 2, w, seed: i});
    x += w + 0.12;
    i++;
  }
  return out;
})();
const BACK = [...Array(16)].map((_, i) => ({x: -24 + i * 3.6 + random(`bx${i}`), z: -15 - random(`bz${i}`) * 3, w: 3 + random(`bw${i}`), h: 5 + random(`bh${i}`) * 3, seed: i + 3}));

const YOU: Dress = {tunic: '#5E7D8C', legs: '#4B4A5A', skin: '#F2C9A2', head: 'hood', headCol: '#8A5A3A', apron: '#EDE6D6', hair: '#6A3E24'};
const WOMAN: Dress = {tunic: '#A0503E', legs: '#4A3A34', skin: '#F0C4A0', head: 'coif', headCol: '#F4F0E6'};
const CARTER: Dress = {tunic: '#5E7A4A', legs: '#5A4A3A', skin: '#D9A27E', head: 'cap', headCol: '#6A4A32', hair: '#3A2A20'};
const KEEPER: Dress = {tunic: '#B08A4A', legs: '#4E4A44', skin: '#F2CBA6', head: 'hair', headCol: '#000', hair: '#C27A3A'};

const World: React.FC<{f: number; cam: Cam}> = ({f, cam}) => {
  // you: reach to the basket, lay a fish, repeat (in step with the fish landing on the board)
  const cyc = ((f - 24 + 34) % 34) / 34;
  const reach = Math.sin(cyc * Math.PI);
  const woman = interpolate(f, [0, STP_FRAMES], [-11, 5.5]);
  const carter = interpolate(f, [0, STP_FRAMES], [12, 2.0]);
  const opening = STREET[5]; // a neighbour opens up
  const closing = STREET[7]; // a shop that won't open again
  const openT = 1 - ease((f - 20) / 40);
  const closeT = ease((f - 170) / 45);
  // houses: draw from the outside in toward the camera, so side walls tuck behind their neighbours
  const houses = [...STREET].sort((a, b) => Math.abs(b.x - cam.x) - Math.abs(a.x - cam.x));
  const back = [...BACK].sort((a, b) => Math.abs(b.x - cam.x) - Math.abs(a.x - cam.x));
  const horizon = project(cam, [0, cam.y, -400]).y;

  const fish: Item[] = [];
  for (let i = 0; i < 18; i++) {
    const row = i % 3;
    const col = Math.floor(i / 3);
    const at = i < 9 ? -99 : 24 + (i - 9) * 34;
    const k = at < 0 ? 1 : pop(f, at, 7);
    if (k <= 0) continue;
    fish.push({z: 2.81, el: <Flat key={`f${i}`} at={[-2.32 + col * 0.42 + row * 0.06, 1.075, 1.9 + row * 0.3]} rot={(random(`fr${i}`) - 0.5) * 0.25} s={k * 1.15}><FishTop seed={i} /></Flat>});
  }

  const items: Item[] = [
    // the street
    {z: -1.6, el: <Folk f={f} at={[woman, 0, -1.6]} dir={1} walk seed={1} dress={WOMAN} armR={0.5}
      held={<g transform="rotate(-30) translate(0 46)"><Basket fill={<>{[-18, 0, 18].map((x) => <circle key={x} cx={x} cy={-42} r={16} fill="#8CB052" />)}</>} /></g>} />},
    {z: -4.2, el: <Cart at={[carter - 1.3, 0, -4.2]} />},
    {z: -4.19, el: <Folk f={f + 9} at={[carter, 0, -4.2]} dir={-1} walk seed={2} dress={CARTER} armL={1.25} armR={1.25} />},
    {z: -0.4, el: <Dog f={f} at={[interpolate(f, [0, STP_FRAMES], [-8, 8]), 0, -0.4]} dir={1} />},
    {z: opening ? ZF + 1.2 : 0, el: opening ? <Folk f={f} at={[opening.x + 1.0, 0, ZF + 1.2]} s={0.9} seed={3} dress={KEEPER} emo="happy" armL={interpolate(f, [20, 60], [2.4, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} armR={interpolate(f, [20, 60], [2.4, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /> : null},
    // you, behind your board
    {z: 1.15, el: <Folk f={f} at={[-0.9, 0, 1.15]} seed={5} dress={YOU} armL={0.35} armR={0.3 + reach * 1.1}
      held={reach > 0.3 ? <g transform="rotate(90)"><FishSide s={0.9} /></g> : null} />},
    // the stall: awning on two poles behind you, trestle board, front boards, barrel, basket
    ...[-2.6, 0.6].map((x) => ({z: 0.6, el: <Card at={[x, 0, 0.6]}><rect x={-6} y={-350} width={12} height={350} fill="#6A4A34" /></Card>})),
    {z: 2.3, el: (
      <g>
        {[...Array(9)].map((_, i) => {
          const a = -2.8 + i * 0.4;
          return <Poly key={i} fill={i % 2 ? '#EADFCB' : '#B5553E'} pts={[[a, 3.4, 0.45], [a + 0.4, 3.4, 0.45], [a + 0.4, 3.05, 2.3], [a, 3.05, 2.3]]} />;
        })}
        <Card at={[-2.8, 3.05, 2.3]}>
          <path d={`M0 0 L360 0 L360 22 ${[...Array(9)].map((_, i) => `Q${360 - i * 40 - 20} 44 ${360 - (i + 1) * 40} 22`).join(' ')} Z`} fill="#B5553E" />
        </Card>
      </g>
    )},
    ...[-2.5, 0.5].map((x) => ({z: 1.65, el: <Card at={[x, 0, 1.65]}><rect x={-5} y={-95} width={10} height={95} fill="#6A4A34" /></Card>})),
    {z: 2.8, el: (
      <Box x0={-2.7} x1={0.7} y0={0.93} y1={1.07} z0={2.8} z1={1.6} fill="#A9855F" top="#C4A27A" />
    )},
    {z: 2.82, el: (
      <Card at={[-2.66, 0.15, 2.82]}>
        <rect x={0} y={-78} width={332} height={78} fill="#8E6A48" />
        {[83, 166, 249].map((x) => <path key={x} d={`M${x} -76 L${x} -2`} fill="none" stroke="#6A4C32" strokeWidth={3} />)}
      </Card>
    )},
    ...fish,
    {z: 2.85, el: <Card at={[0.25, 1.07, 2.25]} s={0.9}><Basket fill={<>{[-20, 0, 20].map((x, i) => <g key={x} transform={`translate(${x} -44) rotate(${-70 + i * 50})`}><FishSide s={0.8} /></g>)}</>} /></Card>},
    {z: 2.9, el: <Card at={[-2.45, 1.08, 2.66]}><rect x={-12} y={-4} width={22} height={6} fill="#5A3B26" /><path d="M10 -3 L40 -1 L10 1 Z" fill="#D8DEE2" /></Card>},
    {z: 2.3, el: <Card at={[-3.4, 0, 2.3]}><Barrel /></Card>},
  ];

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9C2D6" />
          <stop offset="0.5" stopColor="#EEDDC6" />
          <stop offset="1" stopColor="#F8D9A8" />
        </linearGradient>
        <radialGradient id="psun" cx="0.86" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF1CC" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFD99A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="phaze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={HAZE} stopOpacity="0" />
          <stop offset="1" stopColor={HAZE} stopOpacity="0.75" />
        </linearGradient>
        <filter id="psoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
        <filter id="pnear" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.5" /></filter>
        <linearGradient id="pao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A3A40" stopOpacity="0.32" />
          <stop offset="1" stopColor="#4A3A40" stopOpacity="0" />
        </linearGradient>
      </defs>
      <CamProvider value={cam}>
        {/* sky and the far city */}
        <rect width={W} height={H} fill="url(#psky)" />
        <rect width={W} height={H} fill="url(#psun)" />
        <Cloud at={[-14 + f * 0.012, 13, -62]} s={2.3} />
        <Cloud at={[8 + f * 0.009, 17, -70]} s={2.6} />
        <Cloud at={[24 + f * 0.012, 11, -58]} s={1.6} />
        <StPauls at={[10, 0, -44]} haze={HAZE} />
        <rect x={0} y={horizon - 420} width={W} height={440} fill="url(#phaze)" />
        {back.map((b) => <BackHouse key={b.seed} {...b} haze={HAZE} />)}
        {/* street */}
        <Poly fill="#B39674" ink={0} pts={[[-80, 0, ZF], [80, 0, ZF], [80, 0, 9], [-80, 0, 9]]} />
        <Poly fill="#9C8062" ink={0} pts={[[-80, 0.002, -3.6], [80, 0.002, -3.6], [80, 0.002, -3.2], [-80, 0.002, -3.2]]} />
        {[-4.0, -4.5].map((z) => <Poly key={z} fill="#A58867" ink={0} pts={[[-80, 0.003, z - 0.07], [80, 0.003, z - 0.07], [80, 0.003, z + 0.07], [-80, 0.003, z + 0.07]]} />)}
        {[...Array(16)].map((_, i) => (
          <Flat key={i} at={[-15 + i * 2.1 + random(`px${i}`), 0.004, -0.6 - random(`pz${i}`) * 4.5]}>
            {i % 3 ? <ellipse rx={40 + random(`ps${i}`) * 40} ry={22} fill="#A2856A" stroke="none" /> : (
              <g><ellipse rx={50} ry={22} fill="#A9BDC8" stroke="none" /><path d="M-30 -6 L10 -10" fill="none" stroke="#E6F0F4" strokeWidth={4} /></g>
            )}
          </Flat>
        ))}
        <Litter x0={-14} x1={14} z0={-6} z1={4} n={90} seed="lt" />
        <Poly fill="url(#pao)" ink={0} pts={[[-80, 0.005, ZF], [80, 0.005, ZF], [80, 0.005, ZF + 1.4], [-80, 0.005, ZF + 1.4]]} />
        {/* the street front */}
        {houses.map((h) => (
          <House key={h.seed} x={h.x} w={h.w} zf={ZF} seed={h.seed}
            closed={h === opening ? openT : h === closing ? closeT : 0} sign={h.seed % 3 === 1} />
        ))}
        <g filter="url(#psoft)">{[1, 4, 9].map((i) => STREET[i] && <Smoke key={i} f={f} at={[STREET[i].x, 8.0, ZF - 2.6]} seed={i} />)}</g>
        <Sorted items={items} />
        {/* foreground, close to the lens: crates and a basket stack, slightly soft */}
        <g>
          <Box x0={-6.4} x1={-5.2} y0={0} y1={0.7} z0={4.9} z1={3.9} fill="#9A7552" />
          <Box x0={-6.2} x1={-5.3} y0={0.7} y1={1.3} z0={4.7} z1={4.0} fill="#A98460" />
          <Card at={[3.4, 0, 4.6]} s={1.2}><Basket fill={<>{[-18, 0, 18].map((x, i) => <g key={x} transform={`translate(${x} -44) rotate(${-60 + i * 50})`}><FishSide s={0.8} /></g>)}</>} /></Card>
          <Card at={[4.3, 0, 4.2]} s={1.1}><Barrel /></Card>
        </g>
      </CamProvider>
    </svg>
  );
};

const Tags: React.FC<{f: number}> = ({f}) => {
  const k = pop(f, 8, 8);
  return (
    <div style={{position: 'absolute', left: 64, top: 56, display: 'flex', gap: 14, transform: `scale(${k})`, transformOrigin: 'left center'}}>
      {[['1349', '#FFD12E', NAVY], ['STOCKS MARKET, LONDON', NAVY, '#FFFFFF']].map(([t, bg, fg]) => (
        <div key={t} style={{fontFamily: LILITA, fontSize: 40, letterSpacing: 1.5, padding: '8px 22px', borderRadius: 30, background: bg, color: fg, border: `5px solid ${NAVY}`, boxShadow: '0 5px 0 rgba(31,35,64,0.35)'}}>
          {t}
        </div>
      ))}
    </div>
  );
};

export const StyleTestPaper: React.FC = () => {
  const f = useCurrentFrame();
  const t = ease(f / STP_FRAMES);
  const cam: Cam = {x: interpolate(t, [0, 1], [-2.4, 1.4]), y: 5.0, z: interpolate(t, [0, 1], [12.0, 11.2]), F: 1400, shift: -314};
  return (
    <AbsoluteFill style={{background: '#F3E6D0'}}>
      <AbsoluteFill style={{filter: 'brightness(1.03) contrast(1.03) saturate(1.05)'}}>
        <World f={f} cam={cam} />
      </AbsoluteFill>
      {/* warm light from the right and a soft vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 90% 45%, rgba(255,214,150,0.28), rgba(255,214,150,0) 60%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 62%, rgba(40,28,36,0.28) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.45}}><Grain /></AbsoluteFill>
      <Tags f={f} />
    </AbsoluteFill>
  );
};
