// Brand fonts, self-hosted (OFL, from Google Fonts) so renders never depend on the network.
import {continueRender, delayRender, staticFile} from 'remotion';

export const ANTON = 'Anton';
export const PLEX = 'IBM Plex Sans';
export const LILITA = 'Lilita One';

const faces = [
  new FontFace(ANTON, `url(${staticFile('fonts/Anton-Regular.woff2')}) format('woff2')`, {weight: '400'}),
  new FontFace(LILITA, `url(${staticFile('fonts/LilitaOne.woff2')}) format('woff2')`, {weight: '400'}),
  new FontFace(PLEX, `url(${staticFile('fonts/IBMPlexSans-var-latin.woff2')}) format('woff2')`, {weight: '100 700'}),
];
const handle = delayRender('Loading brand fonts');
Promise.all(faces.map((f) => f.load().then(() => document.fonts.add(f))))
  .then(() => continueRender(handle))
  .catch((err) => { console.error(err); continueRender(handle); });
