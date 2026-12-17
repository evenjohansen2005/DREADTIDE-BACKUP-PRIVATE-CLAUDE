/* Brief 085: writes a sculpt-kit sheet PNG. Run from the repo root: node docs/redesign/v3/fxkit/pages/fight/lab/art/seaking/sheet.js crab|maw|vs
   Opens maker.html?r=<name> on the 8765 server, counts page errors, console errors and failed requests, prints the bake times, saves the PNG. */
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = '/tmp/claude-0/s/856526756403/scratchpad/kit/';
(async () => {
  const r = process.argv[2] || 'crab', b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const pageErr = [], consoleErr = [], failed = [];
  p.on('pageerror', e => pageErr.push(String(e))); p.on('console', m => { if (m.type() === 'error') consoleErr.push(m.text()); });
  p.on('requestfailed', q => failed.push(q.url())); p.on('response', q => { if (q.status() >= 400) failed.push(q.status() + ' ' + q.url()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/art/seaking/maker.html?r=' + r);
  await p.waitForFunction(() => window.DONE, null, { timeout: 180000 });
  const res = await p.evaluate(() => window.RESULT || null);
  if (res) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(OUT + 'sheet-' + r + '.png', Buffer.from(res.url.split(',')[1], 'base64')); }
  console.log(JSON.stringify({ sheet: res ? OUT + 'sheet-' + r + '.png' : null, size: res && res.w + 'x' + res.h, times: res && res.times, pageErrors: pageErr, consoleErrors: consoleErr, failedRequests: failed }));
  await b.close();
})();
