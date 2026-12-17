/* brief 131 M1: rebuild the outputs. node herochest-shoot.js [quick|all] [port]
   quick: the two deck stills + their sprites; all: + both sheets. Needs the static server on docs/redesign/v3 (default 8765). */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const MODE = process.argv[2] || 'all', PORT = process.argv[3] || '8765', DIR = __dirname;
function save(name, url) { fs.writeFileSync(name.startsWith('/') ? name : path.join(DIR, name), Buffer.from(url.split(',')[1], 'base64')); console.log('wrote', name); }
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], fails = [];
  p.on('pageerror', e => errs.push('pageerror ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => fails.push(r.url()));
  p.on('response', r => { if (r.status() >= 400) fails.push(r.status() + ' ' + r.url()); });
  const t0 = Date.now();
  await p.goto(`http://127.0.0.1:${PORT}/fxkit/pages/fight/lab/herochest/herochest.html?rar=legendary&lid=100&fin=gold`);
  await p.waitForFunction(() => window.HCPAGE && window.HCPAGE.ready, null, { timeout: 120000 });
  console.log('load+bake ms', Date.now() - t0, JSON.stringify(await p.evaluate(() => window.HCPAGE.bakeMs)));
  await p.screenshot({ path: path.join(DIR, 'herochest-page.png') });
  save('herochest-deck-closed-gold.png', await p.evaluate(() => HCPAGE.deck('legendary', 0, 'gold')));
  save('herochest-deck-open-legendary.png', await p.evaluate(() => HCPAGE.deck('legendary', 100, 'gold')));
  save('herochest-sprite-closed-gold.png', await p.evaluate(() => HCPAGE.sprite('legendary', 0, 'gold')));
  save('herochest-sprite-open-legendary.png', await p.evaluate(() => HCPAGE.sprite('legendary', 100, 'gold')));
  if (MODE === 'all') {
    save('herochest-sheet.png', await p.evaluate(() => HCPAGE.sheet('gold')));
    save('herochest-sheet-reg.png', await p.evaluate(() => HCPAGE.sheet('reg')));
    save('herochest-sprite-closed-reg.png', await p.evaluate(() => HCPAGE.sprite('common', 0, 'reg')));
    for (const r of ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity']) save(`/tmp/claude-0/s/856526756403/scratchpad/h131/deck-open-${r}.png`, await p.evaluate(r => HCPAGE.deck(r, 100, 'gold'), r));
  }
  console.log('errors', errs.length, errs.slice(0, 5), 'failed', fails.length, fails.slice(0, 5));
  await b.close();
})();
