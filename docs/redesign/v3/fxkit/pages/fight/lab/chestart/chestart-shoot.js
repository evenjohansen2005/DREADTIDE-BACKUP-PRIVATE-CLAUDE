// brief 122 shooter: node shoot.js <what> ; what = all | lineup | sprites | open | dump | shot
// writes chestart-* files next to this script. Needs the server on 127.0.0.1:8765 (docs/redesign/v3).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIR = __dirname, URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/chestart/chestart.html';
const what = process.argv[2] || 'all';
function save(f, data) { fs.writeFileSync(path.join(DIR, f), Buffer.from(data.split(',')[1], 'base64')); }
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [], cons = [], fails = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') cons.push(m.text()); });
  p.on('requestfailed', r => fails.push(r.url())); p.on('response', r => { if (r.status() >= 400) fails.push(r.status() + ' ' + r.url()); });
  await p.goto(URL); await p.waitForFunction(() => window.CAPAGE && CAPAGE.ready(), null, { timeout: 20000 }); await p.waitForTimeout(400);
  const all = what === 'all';
  if (all || what === 'lineup') save('chestart-lineup.png', await p.evaluate(() => CAPAGE.lineup()));
  if (all || what === 'open') for (const d of ['A', 'B', 'C']) save(`chestart-open-${d}.png`, await p.evaluate(d => CAPAGE.open(d), d));
  if (all || what === 'sprites') { fs.mkdirSync(path.join(DIR, 'chestart-sprites'), { recursive: true });
    for (const d of ['A', 'B', 'C']) for (const t of ['regular', 'gold']) for (const s of ['game', 'reveal']) save(`chestart-sprites/${d}-${t}-${s}.png`, await p.evaluate(([d, t, s]) => CAPAGE.sprite(d, t, s, 0), [d, t, s])); }
  if (all || what === 'dump') for (const d of ['A', 'B', 'C']) for (const t of ['regular', 'gold']) {
    const dir = path.join(DIR, `chestart-dump-${d}-${t}`); fs.mkdirSync(dir, { recursive: true }); for (const f of fs.readdirSync(dir)) fs.unlinkSync(path.join(dir, f));
    const n = await p.evaluate(([d, t]) => CAPAGE.ticks(d, t), [d, t]);
    for (let i = 0; i < n + 6; i++) save(`chestart-dump-${d}-${t}/f${String(i + 1).padStart(4, '0')}-${Math.round(i * 1000 / 30)}ms.png`, await p.evaluate(([d, t, i]) => CAPAGE.dump(d, t, i), [d, t, i])); }
  if (all || what === 'shot') { await p.evaluate(() => CAPAGE.set('deck')); await p.waitForTimeout(300); await p.screenshot({ path: path.join(DIR, 'chestart-shot-deck.png') });
    for (const d of ['A', 'B', 'C']) { const n = await p.evaluate(([d]) => CAPAGE.ticks(d, 'gold'), [d]); await p.evaluate(([d, n]) => CAPAGE.set('open', d, 'gold', n - 4), [d, n]); await p.waitForTimeout(300);
      await p.screenshot({ path: path.join(DIR, `chestart-still-${d}-gold-open.png`) }); }
    await p.evaluate(() => CAPAGE.set('open', 'B', 'gold')); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(DIR, 'chestart-shot-open-B-gold.png') });
    console.log('drawMs', JSON.stringify(await p.evaluate(() => CAPAGE.drawMs()))); }
  console.log(JSON.stringify({ errs, cons, fails, people: await p.evaluate(() => CAPAGE.errors()) }));
  await b.close();
})();
