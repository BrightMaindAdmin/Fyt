// Eve Matchmaking ad: brand tokens sampled from evematchmaking.com, and the Montserrat face.
import {continueRender, delayRender, staticFile} from 'remotion';

export const EVE = {
  cream: '#F8F7EC',
  creamDeep: '#EFEDDC',
  olive: '#7A8C55',
  oliveDark: '#5C6B3D',
  sage: '#DDE0C9',
  sageDeep: '#C9CEAE',
  yellow: '#FFF200',
  ink: '#2E3424',
  white: '#FFFFFF',
};

export const MONT = 'Montserrat';

const face = new FontFace(MONT, `url(${staticFile('ads-eve/fonts/montserrat-latin-wght-normal.woff2')}) format('woff2')`, {weight: '100 900'});
const handle = delayRender('Loading Montserrat');
face.load().then((f) => { document.fonts.add(f); continueRender(handle); })
  .catch((err) => { console.error(err); continueRender(handle); });
