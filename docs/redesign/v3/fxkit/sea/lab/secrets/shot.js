// node shot.js '<query>' out.png   e.g. node shot.js 'z=3' z3.png ; node shot.js 'final=1' final.png ; node shot.js 'film=3' film3.png
const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const [qs, out] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1860, height: 400 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('CON', m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/secrets/index.html?' + qs); await p.waitForFunction('window.READY', null, { timeout: 8000 }).catch(e => console.log('not ready')); await p.waitForTimeout(200); await (await p.$('#g')).screenshot({ path: out }); await b.close(); })();
