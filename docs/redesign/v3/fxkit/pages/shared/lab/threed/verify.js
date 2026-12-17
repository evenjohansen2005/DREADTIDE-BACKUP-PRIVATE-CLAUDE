const { chromium } = require('/opt/node-tools/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/lab/threed/sheets.html?s=verify&' + (process.argv[2] || '')); await p.waitForFunction(() => /^(ok|ERR)/.test(document.title), null, { timeout: 120000 });
  console.log(JSON.stringify(await p.evaluate(() => window.RESULT))); await b.close(); })();
