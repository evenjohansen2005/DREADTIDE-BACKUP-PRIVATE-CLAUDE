// node shoot.js <outdir> [stills|film]  -- renders the logo with Playwright via LOGO.render(t)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const out = process.argv[2] || '.'; const mode = process.argv[3] || 'stills';
const url = v => 'file://' + path.resolve(__dirname, 'index.html') + '?t=0' + v;
(async () => {
  const b = await chromium.launch();
  const grab = async (pg, file) => { const d = await pg.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); };
  const open = async v => { const pg = await b.newPage(); await pg.goto(url(v)); await pg.waitForFunction(() => window.LOGO && window.LOGO.ready); return pg; };
  fs.mkdirSync(out, { recursive: true });
  for (const [v, tag] of [['', '16x9'], ['&v=1', '9x16']]) {
    const pg = await open(v);
    if (mode === 'stills') {
      await pg.evaluate(() => LOGO.render(3300)); await grab(pg, `${out}/logo-${tag}.png`);
      if (!v) { const pa = await open('&bg=0'); await pa.evaluate(() => LOGO.render(3300)); await grab(pa, `${out}/logo-alpha.png`); }
      for (let t = 0; t <= 3250; t += 250) { await pg.evaluate(t => LOGO.render(t), t); await grab(pg, `${out}/s-${tag}-${String(t).padStart(4, '0')}.png`); }
    } else {
      const dir = `${out}/f-${tag}`; fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; i < 100; i++) { await pg.evaluate(t => LOGO.render(t), i * 1000 / 30); await grab(pg, `${dir}/f${String(i).padStart(3, '0')}.png`); }
    }
  }
  await b.close();
})();
