// node lab/popups/rodstates.js <prefix> : the rod rack in its states, on the built page
const { chromium } = require('playwright');
(async () => {
  const pre = process.argv[2] || 'rs', b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction(() => window.SEA_READY); await p.waitForTimeout(600); await p.mouse.click(640, 300); await p.waitForTimeout(400);
  const shot = async (n, st, pick, after) => { await p.evaluate(st => { SEA.close(); Object.assign(SEA.S, st); SEA.open('rod'); }, st); await p.waitForTimeout(500); if (pick) await p.evaluate(k => RODRACK.test.pick(k), pick); if (after) await p.evaluate(after); await p.waitForTimeout(after ? 260 : 500); await p.screenshot({ path: 'lab/popups/' + pre + '_' + n + '.png' }); };
  await shot('new', { wallet: 0, rods: { 0: 1 }, rod: 0, eye: 0, hookLv: 0 });
  await shot('canbuy', { wallet: 600000, rods: { 0: 1 }, rod: 0, eye: 2, hookLv: 1 }, 'r1');
  await shot('dear', { wallet: 600000, rods: { 0: 1, 1: 1 }, rod: 1, eye: 10, hookLv: 15 }, 'r2');
  await shot('owned', { wallet: 3000000, rods: { 0: 1, 1: 1, 2: 1 }, rod: 2, eye: 3, hookLv: 3 }, 'r1');
  await shot('locked', { wallet: 3000000, rods: { 0: 1, 1: 1, 2: 1 }, rod: 2, eye: 3, hookLv: 3 }, 'r5');
  await shot('bought', { wallet: 13000000, rods: { 0: 1, 1: 1, 2: 1 }, rod: 2, eye: 10, hookLv: 15 }, 'r3', () => RODRACK.test.press());
  await shot('all', { wallet: 9e9, rods: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, rod: 5, eye: 10, hookLv: 15 }, 'r6');
  await shot('top', { wallet: 700000000, rods: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 }, rod: 4, eye: 6, hookLv: 5 }, 'r5');
  await shot('charm', { wallet: 20000, rods: { 0: 1 }, rod: 0, eye: 0, hookLv: 0 }, 'u0');
  console.log('errs', JSON.stringify(errs), 'minFont', await p.evaluate(() => RODRACK.test.minFont()), 'words', await p.evaluate(() => RODRACK.test.words())); await b.close();
})();
