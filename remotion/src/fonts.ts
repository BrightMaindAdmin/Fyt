// Brand fonts, self-hosted (OFL, from Google Fonts) so renders never depend on the network.
import {continueRender, delayRender, staticFile} from 'remotion';

export const ANTON = 'Anton';
export const PLEX = 'IBM Plex Sans';
// Colour emoji: a subset of Noto Color Emoji (OFL 1.1, glyph art Apache-2.0) so 🤯 never depends on the render box's
// system fonts. Glyphs: 🤯 🤖 🚀 🌍 ☀ 🔭 💥 👀 ❓ 👽. To add one, re-run from the full font:
//   pyftsubset NotoColorEmoji.ttf --unicodes="U+1F92F,U+1F916,U+1F680,U+1F30D,U+2600,U+1F52D,U+1F4A5,U+1F440,U+2753,U+1F47D,U+FE0F,<new>" --output-file=public/fonts/NotoColorEmoji-whyre.ttf
export const EMOJI = 'Whyre Emoji';

const faces = [
  new FontFace(ANTON, `url(${staticFile('fonts/Anton-Regular.woff2')}) format('woff2')`, {weight: '400'}),
  new FontFace(PLEX, `url(${staticFile('fonts/IBMPlexSans-var-latin.woff2')}) format('woff2')`, {weight: '100 700'}),
  new FontFace(EMOJI, `url(${staticFile('fonts/NotoColorEmoji-whyre.ttf')}) format('truetype')`),
];
const handle = delayRender('Loading brand fonts');
Promise.all(faces.map((f) => f.load().then(() => document.fonts.add(f))))
  .then(() => continueRender(handle))
  .catch((err) => { console.error(err); continueRender(handle); });
