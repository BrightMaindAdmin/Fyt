// Render brand SVGs to PNG at native size. Usage: node brand/render.js
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const dir = __dirname;
(async () => {
  const b = await chromium.launch();
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.svg'))) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8');
    const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/);
    const p = await b.newPage({viewport: {width: +w, height: +h}});
    await p.setContent(`<body style="margin:0">${s}</body>`);
    await p.screenshot({path: path.join(dir, 'png', f.replace('.svg', '.png')), omitBackground: true});
    await p.close();
  }
  await b.close();
})();
