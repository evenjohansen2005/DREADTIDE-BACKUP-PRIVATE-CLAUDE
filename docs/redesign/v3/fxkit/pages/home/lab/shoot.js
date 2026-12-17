// node shoot.js [names...]  : renders the stills in this folder (server root docs/redesign/v3 on :8765)
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  let names = process.argv.slice(2); if (!names.length) names = ['c01','c02','c03','c04','c05','c06','c07','c08','c09','c10','d_tags','d_crowd','d_station','d_card','d_bubbles','d_solo','d_intro','d_door'];
  const base = 'http://127.0.0.1:8765/fxkit/pages/home/lab/';
  for (const n of names) { if (n === 'sheet') continue; await p.goto(base + 'index.html?s=' + n); await p.waitForFunction('window.DONE', null, { timeout: 20000 }); const d = await p.evaluate('window.DONE'); await p.locator('#c').screenshot({ path: __dirname + '/' + n + '.png' }); console.log(n, d); }
  await p.setViewportSize({ width: 2592, height: 3680 }); await p.goto(base + 'sheet.html'); await p.waitForLoadState('networkidle'); await p.screenshot({ path: __dirname + '/concepts.png', fullPage: true });
  await b.close();
})();
