const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m4-weapons/' + (process.argv[2] || 'probe.html')); await p.waitForFunction(() => window.DONE, null, { timeout: 120000 }).catch(e => errs.push('timeout'));
  const d = await p.evaluate(() => document.getElementById('out').toDataURL()); require('fs').writeFileSync(process.argv[3] || '/tmp/claude-0/s/856526756403/scratchpad/probe.png', Buffer.from(d.split(',')[1], 'base64')); console.log(errs); await b.close(); })();
