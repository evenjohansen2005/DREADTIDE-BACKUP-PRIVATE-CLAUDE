// f4: clean deck plates from the REAL fight page (slice2, read-only): the world canvas with the crew and no foes, sea 1 and sea 2.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const DIR = path.join(__dirname, 'cap');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html');
  await p.waitForFunction(() => window.SLICE && window.SLICE.ready, null, { timeout: 30000 });
  await p.waitForTimeout(2500);
  for (const [w, name] of [[2, 'plate-sea1'], [6, 'plate-sea2']]) {
    await p.evaluate(() => SLICE.test.hold(true)); await p.evaluate(w => SLICE.test.jump(w), w);
    await p.evaluate(() => SLICE.test.calm()); await p.waitForTimeout(300);
    const d = await p.evaluate(() => document.getElementById('fight').toDataURL('image/png'));
    fs.writeFileSync(path.join(DIR, name + '.png'), Buffer.from(d.split(',')[1], 'base64'));
    await p.evaluate(() => SLICE.test.hold(false)); await p.waitForTimeout(1500);
  }
  await b.close();
})();
