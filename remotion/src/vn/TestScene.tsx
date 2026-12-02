// VN engine test scene: Kai and Mira (placeholder art), rooftop at dusk → shrine at night.
import React from 'react';
import {Beat, CharDef, Scene, timeline} from './Engine';
import {LINES} from './test.lines';

const CAST: Record<string, CharDef> = {
  Kai: {name: 'Kai', side: 'left', hair: '#2B2D42', hairDark: '#1A1B2B', eyes: '#3A86FF', outfit: '#2A9D8F', outfitDark: '#1E6F66', style: 'spiky', nameColor: '#8ECAE6'},
  Mira: {name: 'Mira', side: 'right', hair: '#F4A261', hairDark: '#C9733A', eyes: '#9B5DE5', outfit: '#E9C46A', outfitDark: '#B98E3A', style: 'long', nameColor: '#FFB4A2'},
};
const BEATS: Beat[] = [
  {who: 'Kai', expr: 'serious', bg: 'rooftop'},
  {who: 'Mira', expr: 'uneasy', bg: 'rooftop'},
  {who: 'Kai', expr: 'determined', bg: 'shrine', fx: 'bounce'},
  {who: 'Mira', expr: 'shocked', bg: 'shrine', fx: 'shake'},
];
const TL = timeline(LINES);
export const VN_TEST_FRAMES = TL[TL.length - 1].next + 30;
export const VNTest: React.FC = () => <Scene id="test" lines={LINES} beats={BEATS} cast={CAST} />;

// same scene with real art (Gemini-generated sprites + painted backgrounds)
const CAST_ART: Record<string, CharDef> = {
  Kai: {...CAST.Kai, sprite: 'kai', spriteExprs: ['determined']},
  Mira: {...CAST.Mira, sprite: 'mira', spriteExprs: ['shocked']},
};
const BEATS_ART: Beat[] = BEATS.map((b) => ({...b, bg: `${b.bg}_art`}));
export const VNTestArt: React.FC = () => <Scene id="test" lines={LINES} beats={BEATS_ART} cast={CAST_ART} />;
