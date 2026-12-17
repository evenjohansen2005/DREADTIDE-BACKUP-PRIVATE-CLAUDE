const { chromium } = require('playwright');
(async () => { const [k, q] = [process.argv[2] || 'leviathan', process.argv[3] || '']; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 920 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/art/seaking/lab.html?k=' + k + q); await p.waitForFunction(() => window.DONE || document.title, null, { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(300); console.log(await p.title(), errs); await p.screenshot({ path: '/tmp/claude-0/s/856526756403/scratchpad/lab_' + k + '.png' }); await b.close(); })();
