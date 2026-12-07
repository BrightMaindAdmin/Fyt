// Ep01 sets: a Scene wrapper (camera, mood grade, light pass) and the locations, all on the 2.5D paper kit.
import React, {createContext, useContext} from 'react';
import {AbsoluteFill, random} from 'remotion';
import {Box, Cam, CamProvider, Card, Flat, Glow, Item, LightCtx, Poly, Sorted, W, H, V3, project, useCam, useLight, mix} from '../../hist/paper';
// raw screen-space SVG that must not draw in the light pass
export const Raw: React.FC<{children: React.ReactNode}> = ({children}) => (useLight() ? null : <>{children}</>);
import {Barrel, Basket, Cart, Cloud, Dog, Dress, FishSide, FishTop, Folk, Litter, Smoke} from '../../hist/paperfolk';
import {BackHouse, House, StPauls} from '../../hist/paperstreet';
import {BellTower, Bed, Blanket, Boat, Brazier, Candle, Cat, Church, CityWall, CrossArt, EmptyStall, Flies, JugArt, Lantern, LondonBridge, MeatStall, Mound, Room, ShroudArt, Skeleton, Stool, Tree} from '../../hist/paperprops';
import {pop} from '../../hist/toykit';
import {Grain} from '../StyleTest3D';

export type FolkP = React.ComponentProps<typeof Folk>;
export type Mood = 'night' | 'predawn' | 'dawn' | 'day' | 'grey' | 'warm' | 'summer' | 'interior';

// ---------- cast ----------
export const YOU: Dress = {tunic: '#5E7D8C', legs: '#4B4A5A', skin: '#F2C9A2', head: 'hood', headCol: '#8A5A3A', apron: '#EDE6D6', hair: '#6A3E24'};
export const ALICE: Dress = {tunic: '#6E7FA6', legs: '#4A3A34', skin: '#F3CCAA', head: 'coif', headCol: '#F4F0E6', apron: '#EDE6D6'};
export const WAT: Dress = {tunic: '#B08A4A', legs: '#4E4A44', skin: '#F2CBA6', head: 'hair', headCol: '#000', hair: '#C27A3A'};
export const JOAN: Dress = {tunic: '#7A6A8A', legs: '#4A3A34', skin: '#EBC3A6', head: 'coif', headCol: '#E2DCD0'};
export const MAID: Dress = {tunic: '#A0503E', legs: '#4A3A34', skin: '#F0C4A0', head: 'coif', headCol: '#F4F0E6'};
export const CARTER: Dress = {tunic: '#5E7A4A', legs: '#5A4A3A', skin: '#D9A27E', head: 'cap', headCol: '#6A4A32', hair: '#3A2A20'};
export const COOPER: Dress = {tunic: '#8A6A3A', legs: '#4A4038', skin: '#E8B894', head: 'hair', headCol: '#000', hair: '#4A3428'};
export const WIFE: Dress = {tunic: '#5B7A5E', legs: '#4A3A34', skin: '#F0C8A6', head: 'coif', headCol: '#EDE4D0'};
export const PRIEST: Dress = {tunic: '#2E2A30', legs: '#2E2A30', skin: '#EFC6A4', head: 'tonsure', headCol: '#000', hair: '#7A6A5A', shoes: '#2A2224'};
export const BOATMAN: Dress = {tunic: '#4E6A7A', legs: '#5A4A3A', skin: '#D8A07C', head: 'cap', headCol: '#A04A3A', hair: '#3A2A20'};
export const FLAG: Dress = {tunic: '#E8E0CC', legs: '#E8E0CC', skin: '#E8B894', head: 'hair', headCol: '#000', hair: '#4A3428', bare: true};
export const WORKER: Dress = {tunic: '#F2A33A', legs: '#3A4458', skin: '#E2B08E', head: 'cap', headCol: '#F4F0E6', hair: '#3A2A20'};
const CROWD: Dress[] = [
  {tunic: '#8A4E3E', legs: '#4A3A34', skin: '#F0C4A0', head: 'coif', headCol: '#F4F0E6'},
  {tunic: '#5E6E4A', legs: '#5A4A3A', skin: '#D9A27E', head: 'cap', headCol: '#6A4A32', hair: '#3A2A20'},
  {tunic: '#7A6A9A', legs: '#4A3A34', skin: '#EFC6A4', head: 'hood', headCol: '#5A6A4A'},
  {tunic: '#A07A4A', legs: '#4E4A44', skin: '#E6B896', head: 'hair', headCol: '#000', hair: '#2A2220'},
  {tunic: '#4E6A7A', legs: '#4A3A34', skin: '#F2CBA6', head: 'coif', headCol: '#E8D8C0'},
  {tunic: '#9A5A6A', legs: '#5A4A3A', skin: '#D8A07C', head: 'hood', headCol: '#7A4A3A'},
];
export const crowd = (i: number) => CROWD[i % CROWD.length];

// ---------- scene wrapper ----------
const MOODS: Record<Mood, {sky: [string, string, string]; filter: string; mult?: string; vig: number; warm: number}> = {
  night: {sky: ['#1E2440', '#2E3456', '#3C3A58'], filter: 'saturate(0.8) brightness(0.95)', mult: 'rgba(48,56,104,0.72)', vig: 0.55, warm: 0},
  predawn: {sky: ['#3E4A70', '#7A7890', '#B49A8A'], filter: 'saturate(0.85)', mult: 'rgba(92,104,150,0.5)', vig: 0.4, warm: 0.05},
  dawn: {sky: ['#A9C2D6', '#EEDDC6', '#F8D9A8'], filter: 'brightness(1.03) contrast(1.03) saturate(1.05)', vig: 0.28, warm: 0.28},
  day: {sky: ['#9CC0DC', '#D6E4EC', '#EEE8D8'], filter: 'brightness(1.04) saturate(1.04)', vig: 0.22, warm: 0.12},
  summer: {sky: ['#8EBCE0', '#CFE3EE', '#F4EBD2'], filter: 'brightness(1.06) saturate(1.1)', vig: 0.2, warm: 0.2},
  grey: {sky: ['#9AA2AA', '#BFC2C2', '#CFCBC2'], filter: 'saturate(0.62) brightness(0.97) contrast(1.02)', mult: 'rgba(150,160,176,0.28)', vig: 0.4, warm: 0},
  warm: {sky: ['#C9B48A', '#EAD6AE', '#F4DEB2'], filter: 'sepia(0.35) saturate(0.95) brightness(1.04)', vig: 0.45, warm: 0.3},
  interior: {sky: ['#2A2228', '#2A2228', '#2A2228'], filter: 'saturate(0.85)', mult: 'rgba(60,48,70,0.6)', vig: 0.5, warm: 0},
};
const MoodCtx = createContext<Mood>('dawn');

export const Sky: React.FC = () => {
  const m = MOODS[useContext(MoodCtx)];
  return (
    <>
      <defs>
        <linearGradient id="esky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={m.sky[0]} /><stop offset="0.55" stopColor={m.sky[1]} /><stop offset="1" stopColor={m.sky[2]} />
        </linearGradient>
      </defs>
      <Raw><rect width={W} height={H} fill="url(#esky)" /></Raw>
    </>
  );
};

const Defs: React.FC = () => (
  <defs>
    <radialGradient id="psun" cx="0.86" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF1CC" stopOpacity="0.9" /><stop offset="1" stopColor="#FFD99A" stopOpacity="0" /></radialGradient>
    <linearGradient id="phaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9D9C2" stopOpacity="0" /><stop offset="1" stopColor="#E9D9C2" stopOpacity="0.7" /></linearGradient>
    <linearGradient id="pao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A3A40" stopOpacity="0.32" /><stop offset="1" stopColor="#4A3A40" stopOpacity="0" /></linearGradient>
    <filter id="psoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
  </defs>
);

export const Scene: React.FC<{cam: Cam; mood: Mood; children: React.ReactNode}> = ({cam, mood, children}) => {
  const m = MOODS[mood];
  return (
    <AbsoluteFill style={{background: '#1A1418'}}>
      <MoodCtx.Provider value={mood}>
        <AbsoluteFill style={{filter: m.filter}}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
            <Defs />
            <CamProvider value={cam}>{children}</CamProvider>
          </svg>
        </AbsoluteFill>
        {m.mult ? <AbsoluteFill style={{background: m.mult, mixBlendMode: 'multiply'}} /> : null}
        {m.warm ? <AbsoluteFill style={{background: `radial-gradient(ellipse at 90% 45%, rgba(255,214,150,${m.warm}), rgba(255,214,150,0) 60%)`, mixBlendMode: 'soft-light'}} /> : null}
        <AbsoluteFill style={{mixBlendMode: 'screen'}}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
            <LightCtx.Provider value={true}><CamProvider value={cam}>{children}</CamProvider></LightCtx.Provider>
          </svg>
        </AbsoluteFill>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 58%, rgba(30,20,28,${m.vig}) 100%)`}} />
        <AbsoluteFill style={{opacity: 0.4}}><Grain /></AbsoluteFill>
      </MoodCtx.Provider>
    </AbsoluteFill>
  );
};

// ---------- the market street ----------
export const ZF = -6.5;
export const STREET = (() => {
  const out: {x: number; w: number; seed: number}[] = [];
  let x = -21;
  let i = 0;
  while (x < 23) {
    const w = 3.3 + random(`tw${i}`) * 1.1;
    out.push({x: x + w / 2, w, seed: i});
    x += w + 0.12;
    i++;
  }
  return out;
})();
const BACK = [...Array(20)].map((_, i) => ({x: -30 + i * 3.6 + random(`bx${i}`), z: -15 - random(`bz${i}`) * 3, w: 3 + random(`bw${i}`), h: 5 + random(`bh${i}`) * 3, seed: i + 3}));

export const Ground: React.FC<{zf?: number; litter?: number; wet?: boolean}> = ({zf = ZF, litter = 90, wet}) => (
  <>
    <Poly fill={wet ? '#9C8466' : '#B39674'} ink={0} pts={[[-90, 0, zf], [90, 0, zf], [90, 0, 14], [-90, 0, 14]]} />
    <Poly fill="#9C8062" ink={0} pts={[[-90, 0.002, -3.6], [90, 0.002, -3.6], [90, 0.002, -3.2], [-90, 0.002, -3.2]]} />
    {[-4.0, -4.5].map((z) => <Poly key={z} fill="#A58867" ink={0} pts={[[-90, 0.003, z - 0.07], [90, 0.003, z - 0.07], [90, 0.003, z + 0.07], [-90, 0.003, z + 0.07]]} />)}
    {[...Array(22)].map((_, i) => (
      <Flat key={i} at={[-20 + i * 2.1 + random(`px${i}`), 0.004, -0.6 - random(`pz${i}`) * 4.5]}>
        {i % 3 && !wet ? <ellipse rx={40 + random(`ps${i}`) * 40} ry={22} fill="#A2856A" stroke="none" /> : (
          <g><ellipse rx={50 + (wet ? 30 : 0)} ry={22} fill="#A9BDC8" stroke="none" /><path d="M-30 -6 L10 -10" fill="none" stroke="#E6F0F4" strokeWidth={4} /></g>
        )}
      </Flat>
    ))}
    <Litter x0={-18} x1={18} z0={-6} z1={5} n={litter} seed="lt" />
    <Poly fill="url(#pao)" ink={0} pts={[[-90, 0.005, zf], [90, 0.005, zf], [90, 0.005, zf + 1.4], [-90, 0.005, zf + 1.4]]} />
  </>
);

export type MarketProps = {
  f: number; fish?: number; layFish?: boolean; aside?: boolean; lantern?: boolean;
  you?: Partial<FolkP> | null; alice?: Partial<FolkP> | null; wat?: Partial<FolkP> | null;
  people?: FolkP[]; carts?: {x: number; z: number; load?: 'cloth' | 'sacks' | 'small'}[];
  closed?: (seed: number) => number; smoke?: boolean; bell?: number; butcher?: boolean; empties?: boolean;
  cat?: boolean; flies?: boolean; coins?: V3[]; extra?: Item[]; stall?: boolean; clouds?: boolean;
};

export const Market: React.FC<MarketProps> = ({
  f, fish = 18, layFish = false, aside = false, lantern = false, you = {}, alice = null, wat = null, people = [], carts = [],
  closed = () => 0, smoke = true, bell = 0, butcher = false, empties = false, cat = false, flies = false, coins = [], extra = [], stall = true, clouds = true,
}) => {
  const cam = useCam();
  const houses = [...STREET].sort((a, b) => Math.abs(b.x - cam.x) - Math.abs(a.x - cam.x));
  const back = [...BACK].sort((a, b) => Math.abs(b.x - cam.x) - Math.abs(a.x - cam.x));
  const horizon = project(cam, [0, cam.y, -400]).y;
  const cyc = ((f + 1000) % 34) / 34;
  const reach = layFish ? Math.sin(cyc * Math.PI) : 0;
  const items: Item[] = [...extra];
  if (stall) {
    for (let i = 0; i < Math.min(fish, 18); i++) {
      const row = i % 3;
      const col = Math.floor(i / 3);
      items.push({z: 2.81, el: <Flat at={[-2.32 + col * 0.42 + row * 0.06, 1.075, 1.9 + row * 0.3]} rot={(random(`fr${i}`) - 0.5) * 0.25} s={1.15}><FishTop seed={i} /></Flat>});
    }
    if (aside) [0, 1].map((i) => items.push({z: 2.83, el: <Flat at={[0.38 + i * 0.05, 1.075, 2.55 - i * 0.12]} rot={0.5} s={1.1}><FishTop seed={i + 5} /></Flat>}));
    coins.forEach((c) => items.push({z: 2.84, el: <Flat at={c}><ellipse rx={7} ry={7} fill="#D9DCE0" /></Flat>}));
    if (flies) items.push({z: 2.9, el: <Flies at={[-1.4, 1.1, 2.2]} f={f} n={7} />});
    if (lantern) items.push({z: 2.86, el: <Lantern at={[0.45, 1.07, 2.0]} f={f} />});
    items.push(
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
      {z: 2.8, el: <Box x0={-2.7} x1={0.7} y0={0.93} y1={1.07} z0={2.8} z1={1.6} fill="#A9855F" top="#C4A27A" />},
      {z: 2.82, el: (
        <Card at={[-2.66, 0.15, 2.82]}>
          <rect x={0} y={-78} width={332} height={78} fill="#8E6A48" />
          {[83, 166, 249].map((x) => <path key={x} d={`M${x} -76 L${x} -2`} fill="none" stroke="#6A4C32" strokeWidth={3} />)}
        </Card>
      )},
      {z: 2.85, el: <Card at={[0.25, 1.07, 2.25]} s={0.9}><Basket fill={<>{[-20, 0, 20].map((x, i) => <g key={x} transform={`translate(${x} -44) rotate(${-70 + i * 50})`}><FishSide s={0.8} /></g>)}</>} /></Card>},
      {z: 2.3, el: <Card at={[-3.4, 0, 2.3]}><Barrel /></Card>},
    );
    if (you) items.push({z: 1.15, el: <Folk f={f} at={[-0.9, 0, 1.15]} seed={5} dress={YOU} armL={0.35} armR={0.3 + reach * 1.1}
      held={reach > 0.3 ? <g transform="rotate(90)"><FishSide s={0.9} /></g> : null} {...you} />});
    if (alice) items.push({z: 1.1, el: <Folk f={f} at={[0.15, 0, 1.1]} seed={7} dress={ALICE} s={0.95} {...alice} />});
    if (wat) items.push({z: 1.3, el: <Folk f={f} at={[-3.2, 0, 1.2]} seed={9} dress={WAT} s={0.78} {...wat} />});
  }
  if (butcher) items.push({z: 2.2, el: <MeatStall x={-7.2} z={1.6} />});
  if (empties) items.push({z: 2.0, el: <EmptyStall x={4.6} z={1.6} />}, {z: 2.0, el: <EmptyStall x={-7.4} z={1.6} />});
  people.forEach((p) => items.push({z: p.at[2], el: <Folk {...p} />}));
  carts.forEach((c, i) => items.push({z: c.z, el: <Cart key={i} at={[c.x, 0, c.z]} load={c.load ?? 'cloth'} />}));
  return (
    <>
      <Sky />
      {clouds ? <>
        <Cloud at={[-14 + f * 0.012, 13, -62]} s={2.3} />
        <Cloud at={[8 + f * 0.009, 17, -70]} s={2.6} />
        <Cloud at={[24 + f * 0.012, 11, -58]} s={1.6} />
      </> : null}
      <StPauls at={[10, 0, -44]} haze="#E9D9C2" />
      <BellTower at={[-12, 0, -21]} f={f} swing={bell} />
      <Raw><rect x={0} y={horizon - 420} width={W} height={440} fill="url(#phaze)" /></Raw>
      {back.map((b) => <BackHouse key={b.seed} {...b} haze="#E9D9C2" />)}
      <Ground />
      {houses.map((h) => <House key={h.seed} x={h.x} w={h.w} zf={ZF} seed={h.seed} closed={closed(h.seed)} sign={h.seed % 3 === 1} />)}
      {smoke ? <g filter="url(#psoft)">{[2, 5, 10].map((i) => STREET[i] && <Smoke key={i} f={f} at={[STREET[i].x, 8.0, ZF - 2.6]} seed={i} />)}</g> : null}
      {cat ? <Cat at={[STREET[8].x + 1.2, 0, ZF + 0.3]} f={f} /> : null}
      <Sorted items={items} />
    </>
  );
};

// ---------- the river at Billingsgate ----------
export const River: React.FC<{f: number; people?: FolkP[]; extra?: Item[]}> = ({f, people = [], extra = []}) => {
  const items: Item[] = [...extra];
  people.forEach((p) => items.push({z: p.at[2], el: <Folk {...p} />}));
  return (
    <>
      <Sky />
      <Cloud at={[-10 + f * 0.01, 12, -70]} s={2.4} />
      <LondonBridge at={[-6, 0, -48]} s={1} />
      <StPauls at={[-24, 0, -80]} haze="#E9D9C2" />
      <Poly fill="#6E8C9A" ink={0} pts={[[-120, 0, -300], [120, 0, -300], [120, 0, 2], [-120, 0, 2]]} />
      {[...Array(26)].map((_, i) => {
        const z = -1 - (i % 13) * 2.4 - random(`wz${i}`);
        const x = -14 + random(`wx${i}`) * 28 + Math.sin(f / 20 + i) * 0.4;
        return <Poly key={i} fill="none" closed={false} ink={0} pts={[[x, 0.01, z], [x + 1.2, 0.01, z]]} />;
      })}
      {[...Array(26)].map((_, i) => {
        const z = -1 - (i % 13) * 2.4 - random(`wz${i}`);
        const x = -14 + random(`wx${i}`) * 28 + Math.sin(f / 20 + i) * 0.4;
        return <Flat key={`w${i}`} at={[x, 0.01, z]}><path d="M0 0 L110 0" fill="none" stroke="#A9C3CE" strokeWidth={5} /></Flat>;
      })}
      <Boat at={[-5, 0, -6]} f={f} seed={1} />
      <Boat at={[4.5, 0, -9]} f={f} seed={2} />
      <Boat at={[11, 0, -5]} f={f} seed={3} mast={false} />
      {/* wharf */}
      <Box x0={-16} x1={16} y0={-0.3} y1={0.55} z0={6} z1={-0.2} fill="#8A6A4A" top="#A08060" />
      {[...Array(9)].map((_, i) => <Card key={i} at={[-14 + i * 3.5, 0.55, -0.2]}><rect x={-10} y={-60} width={20} height={60} rx={4} fill="#6A4A34" /></Card>)}
      {[...Array(12)].map((_, i) => <Poly key={`p${i}`} fill="none" closed={false} ink={0.5} pts={[[-16, 0.551, -0.2 + i * 0.5], [16, 0.551, -0.2 + i * 0.5]]} />)}
      <Card at={[3.2, 0.55, 1.2]}><Barrel /></Card>
      <Card at={[4.2, 0.55, 1.8]}><Basket fill={<>{[-18, 0, 18].map((x, i) => <g key={x} transform={`translate(${x} -44) rotate(${-60 + i * 50})`}><FishSide s={0.8} /></g>)}</>} /></Card>
      <Sorted items={items} />
    </>
  );
};

// ---------- a map on a table: the rumour travels ----------
const ENG = 'M363 0 L381 28 L381 138 L363 220 L277 247 L208 275 L173 308 L208 357 L277 371 L346 366 L346 396 L415 385 L467 412 L536 426 L580 399 L631 371 L649 399 L614 418 L580 454 L554 495 L484 495 L363 495 L355 536 L311 550 L294 605 L251 674 L208 715 L138 770 L104 811 L190 836 L216 784 L277 743 L363 729 L415 756 L458 765 L484 701 L493 655 L571 632 L640 646 L666 660 L666 679 L692 655 L744 660 L787 627 L848 605 L900 610 L952 624 L1038 599 L1133 624 L1194 589 L1258 572 L1280 528 L1329 509 L1336 445 L1263 448 L1194 426 L1150 421 L1194 407 L1246 399 L1254 344 L1280 335 L1311 308 L1367 247 L1393 146 L1389 96 L1349 41 L1263 11 L1176 8 L1142 41 L1116 28 L1133 0 Z';
const FRA = 'M1600 468 L1522 522 L1410 564 L1367 627 L1358 715 L1367 770 L1315 811 L1277 844 L1194 866 L1107 962 L1124 984 L1055 1018 L917 995 L874 935 L813 916 L753 902 L770 990 L813 1100 L1600 1100 Z';
export const MapTable: React.FC<{f: number; reach: number; bubbles?: number}> = ({f, reach, bubbles = 3}) => {
  // reach 0..1: the rumour's route, Melcombe -> Bristol (0.4) -> London (1). Coast drawn from real lat/lon.
  const path = (t: number) => t < 0.4 ? [666 + (642 - 666) * (t / 0.4), 657 + (426 - 657) * (t / 0.4)] : [642 + (1073 - 642) * ((t - 0.4) / 0.6), 426 + (410 - 426) * ((t - 0.4) / 0.6) - Math.sin(((t - 0.4) / 0.6) * Math.PI) * 40];
  return (
    <>
      <Raw><rect width={W} height={H} fill="#3A2A22" /></Raw>
      <Flat at={[0, 0, -6]} s={0.75}>
        <g transform="translate(-800 -550)">
          <rect x={-40} y={-40} width={1680} height={1180} rx={20} fill="#E9D8B4" />
          <rect x={0} y={0} width={1600} height={1100} fill="#9CB8C0" stroke="none" />
          <path d={FRA} fill="#E2CFA2" />
          <path d={ENG} fill="#E2CFA2" />
          <path d="M1073 410 Q1110 428 1150 421" fill="none" stroke="#6E8C9A" strokeWidth={6} />
          {[[666, 657, 'Melcombe'], [1073, 410, 'London'], [642, 426, 'Bristol']].map(([x, y, t]) => (
            <g key={t as string}><circle cx={x as number} cy={y as number} r={12} fill="#A0503E" /><text x={(x as number) + 18} y={(y as number) - 16} fontSize={54} fontFamily="Lilita One" fill="#3B2F3A" stroke="none">{t}</text></g>
          ))}
          <text x={1180} y={990} fontSize={44} fontFamily="Lilita One" fill="#8A7A5A" stroke="none">FRANCE</text>
          {[...Array(bubbles)].map((_, i) => {
            const t = Math.max(0, Math.min(1, reach - i * 0.12));
            if (t <= 0) return null;
            const [x, y] = path(t);
            const b = 0.85 + 0.15 * Math.sin(f / 6 + i);
            return (
              <g key={i} transform={`translate(${x} ${y - 70}) scale(${b})`}>
                <path d="M-60 -40 Q-60 -64 -36 -64 L36 -64 Q60 -64 60 -40 L60 -10 Q60 14 36 14 L-6 14 L-24 36 L-20 14 L-36 14 Q-60 14 -60 -10 Z" fill="#FFFFFF" />
                {[-24, 0, 24].map((dx) => <circle key={dx} cx={dx} cy={-25} r={7} fill="#3B2F3A" stroke="none" />)}
              </g>
            );
          })}
        </g>
      </Flat>
    </>
  );
};

// ---------- a room at home ----------
export const Home: React.FC<{f: number; people?: FolkP[]; extra?: Item[]; window?: number; candle?: boolean; brazier?: boolean; bed?: boolean}> = ({f, people = [], extra = [], window: win = 0.1, candle = true, brazier = false, bed = true}) => {
  const items: Item[] = [...extra];
  people.forEach((p) => items.push({z: p.at[2], el: <Folk {...p} />}));
  if (bed) items.push({z: -0.5, el: <Bed x={-1.2} z={-1.0} />});
  if (candle) items.push({z: 0.2, el: <><Stool at={[1.0, 0, 0.2]} /><Candle at={[1.0, 0.48, 0.21]} f={f} /></>});
  if (brazier) items.push({z: 0.5, el: <><Brazier at={[2.3, 0, 0.5]} f={f} /><g filter="url(#psoft)"><Smoke f={f} at={[2.3, 0.5, 0.4]} seed={3} /></g></>});
  return (
    <>
      <Raw><rect width={W} height={H} fill="#2A2228" /></Raw>
      <Room window={win} />
      <Sorted items={items} />
    </>
  );
};

// ---------- churchyard ----------
export const Churchyard: React.FC<{f: number; people?: FolkP[]; extra?: Item[]; fresh?: number; bell?: number}> = ({f, people = [], extra = [], fresh = 0, bell = 0}) => {
  const items: Item[] = [...extra];
  people.forEach((p) => items.push({z: p.at[2], el: <Folk {...p} />}));
  [[-6, -3.5], [-3, -4.2], [1, -3.8], [4.5, -4.5], [-8, -1.8], [6.5, -2.2]].forEach(([x, z], i) => items.push({z, el: <><Mound at={[x, 0.004, z]} /><Card at={[x - 0.7, 0, z - 0.1]}><CrossArt s={0.8} /></Card></>}));
  [...Array(fresh)].forEach((_, i) => items.push({z: -1 + (i % 3) * 0.8, el: <Mound at={[-5 + i * 1.5, 0.006, -1 + (i % 3) * 0.8]} w={0.9} fresh />}));
  return (
    <>
      <Sky />
      <Cloud at={[-8 + f * 0.01, 12, -60]} s={2.2} />
      <StPauls at={[16, 0, -60]} haze="#E9D9C2" />
      <Church x={-2} z={-8} />
      <BellTower at={[9.5, 0, -10]} f={f} swing={bell} s={0.8} />
      <Poly fill="#9AA866" ink={0} pts={[[-90, 0, -8], [90, 0, -8], [90, 0, 14], [-90, 0, 14]]} />
      <Box x0={-30} x1={30} y0={0} y1={0.9} z0={3.2} z1={2.8} fill="#BDB3A2" />
      <Tree at={[-10, 0, -6]} bare s={1.2} />
      <Tree at={[13, 0, -4]} bare />
      <Sorted items={items} />
    </>
  );
};

// ---------- outside the walls at Smithfield ----------
export const Gate: React.FC<{f: number; carts?: {x: number; z: number}[]; people?: FolkP[]; trench?: boolean}> = ({f, carts = [], people = [], trench = true}) => {
  const items: Item[] = [];
  carts.forEach((c, i) => items.push({z: c.z, el: <Cart key={i} at={[c.x, 0, c.z]} load="cloth" />}));
  people.forEach((p) => items.push({z: p.at[2], el: <Folk {...p} />}));
  return (
    <>
      <Sky />
      <Cloud at={[-12 + f * 0.01, 13, -60]} s={2.2} />
      <StPauls at={[4, 0, -50]} haze="#E9D9C2" />
      {[...Array(12)].map((_, i) => <BackHouse key={i} x={-26 + i * 4.6} z={-16 - (i % 3)} w={3.6} h={6 + (i % 4)} seed={i} haze="#E9D9C2" />)}
      <Poly fill="#A49A6E" ink={0} pts={[[-90, 0, -10], [90, 0, -10], [90, 0, 14], [-90, 0, 14]]} />
      <Poly fill="#B39674" ink={0} pts={[[-2, 0.002, -10], [2, 0.002, -10], [-4, 0.002, 14], [-8, 0.002, 14]]} />
      <CityWall z={-9} gx={0} />
      {trench ? <>
        <Poly fill="#4A3A30" pts={[[5, 0.004, -1], [18, 0.004, -1], [18, 0.004, 0.6], [5, 0.004, 0.6]]} />
        {[...Array(6)].map((_, i) => <Mound key={i} at={[6 + i * 2.2, 0.006, 2.2]} w={1.1} fresh />)}
      </> : null}
      <Sorted items={items} />
    </>
  );
};

// ---------- 2013: the Crossrail shaft at Charterhouse Square ----------
export const Dig: React.FC<{f: number; reveal: number}> = ({f, reveal}) => {
  const depth = 2.5;
  return (
    <>
      <Sky />
      <Cloud at={[-6 + f * 0.01, 12, -60]} s={2.2} />
      {[...Array(10)].map((_, i) => <BackHouse key={i} x={-22 + i * 5} z={-14} w={4.4} h={9 + (i % 3) * 2} seed={i + 2} haze="#E4E4E4" k={0.6} />)}
      <Poly fill="#8C8C8E" ink={0} pts={[[-90, 0, -12], [90, 0, -12], [90, 0, 14], [-90, 0, 14]]} />
      {/* shaft: inner walls and floor */}
      <Poly fill="#6E5440" pts={[[-4, 0, -3], [4, 0, -3], [4, -depth, -3], [-4, -depth, -3]]} />
      <Poly fill="#5E4636" pts={[[-4, 0, -3], [-4, 0, 3], [-4, -depth, 3], [-4, -depth, -3]]} />
      <Poly fill="#7A604A" pts={[[4, 0, -3], [4, 0, 3], [4, -depth, 3], [4, -depth, -3]]} />
      <Poly fill="#8A7058" pts={[[-4, -depth, -3], [4, -depth, -3], [4, -depth, 3], [-4, -depth, 3]]} />
      {[...Array(5)].map((_, i) => <Poly key={i} fill="none" closed={false} ink={0.5} pts={[[-4, -0.4 - i * 0.45, -3], [4, -0.4 - i * 0.45, -3]]} />)}
      {/* two neat rows */}
      {[-1.1, 0.9].map((z, r) => [...Array(6)].map((_, i) => (
        <g key={`${r}${i}`} opacity={Math.max(0, Math.min(1, reveal * 8 - (r * 6 + i) * 0.5))}>
          <Skeleton at={[-3 + i * 1.15, -depth + 0.01, z]} rot={Math.PI / 2} s={0.95} />
        </g>
      )))}
      {[[-5.2, 1.2, 1], [5.3, -0.6, -1], [-5.4, -2.2, 1]].map(([x, z, d], i) => <Folk key={i} f={f + i * 20} at={[x, 0, z]} dress={{...WORKER, tunic: i === 1 ? '#C8D64A' : WORKER.tunic}} dir={0} look={d} armR={i === 0 ? 0.9 : 0.2} seed={i} />)}
      {/* barriers at the edge */}
      {[...Array(9)].map((_, i) => <Card key={i} at={[-4.4 + i * 1.1, 0, -3.5]}><rect x={-50} y={-100} width={100} height={60} fill="#F4F0E6" /><path d="M-50 -100 L-20 -40 M0 -100 L30 -40 M30 -100 L50 -60" fill="none" stroke="#D04A3A" strokeWidth={10} /><path d="M-46 -40 L-46 0 M46 -40 L46 0" fill="none" strokeWidth={5} /></Card>)}
    </>
  );
};

export {pop, Dog, Glow, Smoke, ShroudArt, JugArt, Tree, mix};
