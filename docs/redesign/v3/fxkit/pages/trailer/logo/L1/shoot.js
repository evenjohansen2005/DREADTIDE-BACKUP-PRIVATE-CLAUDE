// Films the L1 logo with Playwright. node shoot.js [stills|film|all]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), { execSync } = require('child_process');
const DIR = __dirname, URL0 = 'file://' + path.join(DIR, 'index.html');
const mode = process.argv[2] || 'all';
const TMP = process.env.TMPF || path.join(require('os').tmpdir(), 'l1frames');
const FINAL = +(process.env.FINAL || 5270);
(async () => {
  const b = await chromium.launch();
  async function page(v, alpha) {
    const p = await b.newPage({ viewport: v ? { width: 1080, height: 1920 } : { width: 1280, height: 720 } });
    await p.goto(URL0 + '?t=0' + (v ? '&v=1' : '') + (alpha ? '&alpha=1' : ''));
    await p.waitForFunction(() => window.READY);
    return p;
  }
  async function shot(p, t, file, alpha) {
    await p.evaluate(t => window.LOGO.render(t), t);
    const el = await p.$('canvas');
    await el.screenshot({ path: file, omitBackground: !!alpha });
  }
  if (mode === 'stills' || mode === 'all') {
    let p = await page(false); await shot(p, FINAL, path.join(DIR, 'logo-16x9.png')); await p.close();
    p = await page(true); await shot(p, FINAL, path.join(DIR, 'logo-9x16.png')); await p.close();
    p = await page(false, true); await shot(p, FINAL, path.join(DIR, 'logo-alpha.png'), true); await p.close();
    fs.rmSync(TMP + '/sheet', { recursive: true, force: true }); fs.mkdirSync(TMP + '/sheet', { recursive: true });
    p = await page(false);
    for (let t = 0; t <= 3500; t += 250) await shot(p, t, `${TMP}/sheet/s${String(t).padStart(5, '0')}.png`);
    await p.close();
  }
  if (mode === 'film' || mode === 'all') {
    for (const v of [false, true]) {
      const d = `${TMP}/${v ? 'v' : 'h'}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
      const p = await page(v);
      for (let f = 0; f < 100; f++) await shot(p, f * 1000 / 30, `${d}/f${String(f).padStart(4, '0')}.png`);
      await p.close();
      const out = path.join(DIR, v ? 'reveal-9x16.mp4' : 'reveal-16x9.mp4');
      execSync(`ffmpeg -y -loglevel error -framerate 30 -pattern_type glob -i '${d}/f*.png' -vf format=yuv420p -c:v libx264 -crf 18 '${out}'`);
    }
  }
  await b.close();
})();
