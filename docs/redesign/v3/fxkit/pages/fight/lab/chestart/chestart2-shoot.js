// brief 131 M2 shooter: node chestart2-shoot.js [quick]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/chestart/chestart2.html';
function save(f, d) { fs.writeFileSync(path.join(DIR, f), Buffer.from(d.split(',')[1], 'base64')); }
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [], cons = [], fails = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') cons.push(m.text()); });
  p.on('requestfailed', r => fails.push(r.url())); p.on('response', r => { if (r.status() >= 400) fails.push(r.status() + ' ' + r.url()); });
  await p.goto(URL + '?rar=legendary&lid=closed&fin=gold'); await p.waitForFunction(() => window.CA2PAGE && CA2PAGE.ready(), null, { timeout: 120000 });
  console.log('bake', JSON.stringify(await p.evaluate(() => CA2PAGE.bakeMs())));
  save('chestart2-deck-closed-gold.png', await p.evaluate(() => CA2PAGE.deck('legendary', 'closed', 'gold')));
  save('chestart2-deck-open-legendary.png', await p.evaluate(() => CA2PAGE.deck('legendary', 'open', 'gold')));
  save('chestart2-deck-captain.png', await p.evaluate(() => CA2PAGE.deck('legendary', 'closed', 'gold', true)));
  save('chestart2-sprite-closed-gold.png', await p.evaluate(() => CA2PAGE.sprite('legendary', 'closed', 'gold')));
  save('chestart2-sprite-open-legendary.png', await p.evaluate(() => CA2PAGE.sprite('legendary', 'open', 'gold')));
  if (process.argv[2] !== 'quick') { save('chestart2-sheet.png', await p.evaluate(() => CA2PAGE.sheet('gold'))); save('chestart2-sheet-regular.png', await p.evaluate(() => CA2PAGE.sheet('reg')));
    await p.evaluate(() => CA2PAGE.set('legendary', 'open', 'gold')); await p.screenshot({ path: path.join(DIR, 'chestart2-shot-open-legendary.png') }); }
  console.log(JSON.stringify({ errs, cons, fails, people: await p.evaluate(() => CA2PAGE.errors()) })); await b.close(); })();
