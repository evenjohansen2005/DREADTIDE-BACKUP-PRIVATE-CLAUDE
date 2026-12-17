// A look at the demo build in a headless browser (cloud session; needs the preview server on 8765 in docs/redesign/v3).
// usage: node look.js <outdir> <page,page,...> ["js steps per page, with p (playwright page), shot(name), tap(x, y), wait(ms) in reach"] [scale]
//   pages: home (plays the intro to Home), jobs, rerolls, train, daily, pass, upgrades, skills, gear, crew, fishing, rebirth, rankings, premium, settings
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2], keys = (process.argv[3] || 'home').split(','), steps = process.argv[4] || '', scale = +process.argv[5] || 1;
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 776 }, deviceScaleFactor: scale });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url().slice(-50)); });
  await p.goto('http://127.0.0.1:8765/game/' + (process.env.OUTDIR || 'out') + '/index.html?x=' + Date.now(), { waitUntil: 'load' });
  await p.waitForTimeout(1500); await p.mouse.click(640, 400);      // the TAP TO START gate
  let key = '';
  const wait = (ms) => p.waitForTimeout(ms), tap = (x, y) => p.mouse.click(x, y);
  const shot = (name) => p.screenshot({ path: out + '/' + key + (name ? '_' + name : '') + '.jpg', type: 'jpeg', quality: 88 });
  for (key of keys) {
    if (key === 'home') { await wait(7500); await shot('title'); await tap(215, 590); await wait(3500); }
    else if (key === 'settings') { await p.evaluate(() => settings()); await wait(1500); }
    else { await p.evaluate(k => go(k), key); await wait(3500); }
    await shot('');
    if (steps) await eval('(async () => {' + steps + '})()');
  }
  console.log('errors', JSON.stringify([...new Set(errs)])); await b.close();
})();
