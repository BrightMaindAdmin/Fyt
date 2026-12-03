// Contact sheet: bundle once, render chosen frames of a composition as stills, tile them with ImageMagick.
// usage (from remotion/): node scripts/sheet.mjs <composition> <out.jpg> <frame,frame,...> [--gl=swangle] [--cols=6]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [id, out, framesArg, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((a) => a.replace(/^--/, '').split('=')));
const frames = framesArg.split(',').map(Number);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const chromiumOptions = {gl: opt.gl ?? 'swangle'};
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell';
const comp = await selectComposition({serveUrl, id, chromiumOptions, browserExecutable});
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-'));
const files = [];
for (const f of frames) {
  const file = path.join(dir, `f${String(f).padStart(5, '0')}.png`);
  const t = Date.now();
  await renderStill({serveUrl, composition: comp, frame: f, output: file, chromiumOptions, browserExecutable, scale: Number(opt.scale ?? 0.5)});
  console.log(`frame ${f}: ${Date.now() - t} ms`);
  files.push(file);
}
const cols = Number(opt.cols ?? 6);
execFileSync('montage', [...files.flatMap((f, i) => ['-label', String(frames[i]), f]), '-tile', `${cols}x`, '-geometry', '360x640+4+4',
  '-background', '#111', '-fill', '#ddd', '-pointsize', '22', out]);
console.log(out);
