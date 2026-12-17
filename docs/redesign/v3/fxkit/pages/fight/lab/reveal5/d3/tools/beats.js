/* d3: print a path's beat sheet (the structural beats). node tools/beats.js <path> */
const { chromium } = require('playwright');
(async () => {
  const p = +process.argv[2] || 1;
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html?clean=1&path=' + p);
  await pg.waitForFunction(() => window.REVEAL && REVEAL.readyDone, null, { timeout: 60000 });
  const bs = await pg.evaluate(() => REVEAL.beats());
  bs.filter(x => ['seal', 'chest', 'scene', 'tier', 'counter', 'weapon', 'actors', 'event'].includes(x.m) && x.a !== 'rung').forEach(x => console.log(String(x.t).padStart(6), String(x.d).padStart(7), x.m + '.' + x.a, JSON.stringify(x.p).slice(0, 60)));
  await b.close();
})();
