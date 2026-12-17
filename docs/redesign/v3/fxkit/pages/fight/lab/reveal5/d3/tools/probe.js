const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage(); const errs=[];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => errs.push(m.type()+': '+m.text()));
  await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d3/reveal.html?clean=1&path=' + process.argv[2]);
  await pg.waitForFunction(() => window.REVEAL && REVEAL.readyDone, null, { timeout: 60000 });
  const r = await pg.evaluate(new Function('return (' + process.argv[3] + ')()'));
  console.log(JSON.stringify(r, null, 1).slice(0, 3000)); console.log(errs.slice(0, 10)); await b.close();
})();
