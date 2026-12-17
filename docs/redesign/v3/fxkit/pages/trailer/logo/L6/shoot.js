// node shoot.js <outdir> [stills|film]  -- renders the L6 logo with Playwright via LOGO.frame(t)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = path.resolve(process.argv[2] || '.'); const mode = process.argv[3] || 'stills';
const url = q => 'file://' + path.resolve(__dirname, 'index.html') + '?t=0' + q;
(async () => {
  const b = await chromium.launch();
  const grab = async (pg, file) => { const d = await pg.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  const open = async q => { const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => console.log('ERR', e.message)); await pg.goto(url(q)); await pg.waitForFunction(() => window.LOGO && window.LOGO.ready); return pg; };
  fs.mkdirSync(out, { recursive: true });
  for (const [q, tag] of [['', '16x9'], ['&v=1', '9x16']]) {
    const pg = await open(q);
    if (mode === 'stills') {
      await pg.evaluate(() => LOGO.frame(LOGO.T_HOLD)); await grab(pg, `${out}/logo-${tag}.png`);
      if (!q) { const pa = await open('&alpha=1'); await pa.evaluate(() => LOGO.frame(LOGO.T_HOLD)); await grab(pa, `${out}/logo-alpha.png`); }
      for (let t = 0; t <= 3500; t += 250) { await pg.evaluate(t => LOGO.frame(t), t); await grab(pg, `${out}/s-${tag}-${String(t).padStart(4, '0')}.png`); }
    } else {
      const dir = `${out}/f-${tag}`; fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; i < 102; i++) { await pg.evaluate(t => LOGO.frame(t), i * 1000 / 30); await grab(pg, `${dir}/f${String(i).padStart(3, '0')}.png`); }
    }
  }
  await b.close();
})();
