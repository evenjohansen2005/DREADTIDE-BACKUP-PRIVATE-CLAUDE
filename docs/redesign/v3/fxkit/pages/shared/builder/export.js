// node export.js [quick] : writes builder/export/ (sprite sheets + manifest.json), runs the layer test and saves export_verify.png. Prints the counts.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'), path = require('path');
(async () => { const quick = process.argv[2] === 'quick', b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1000 } }), errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e.stack || e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/builder/export.html'); await p.waitForTimeout(800);
  const out = path.join(__dirname, 'export'); fs.rmSync(out, { recursive: true, force: true });
  const cnt = await p.evaluate(q => EXPORT.run(q), quick); const n = await p.evaluate(() => EXPORT.files.length); let bytes = 0;
  for (let i = 0; i < n; i++) { const f = await p.evaluate(k => ({ name: EXPORT.files[k].name, url: EXPORT.files[k].url }), i); const fp = path.join(out, f.name); fs.mkdirSync(path.dirname(fp), { recursive: true }); const buf = Buffer.from(f.url.split(',')[1], 'base64'); bytes += buf.length; fs.writeFileSync(fp, buf); }
  const ver = await p.evaluate(() => { const r = EXPORT.verify([{ name: 'base hero', rc: {} }, { name: 'rare outfit', rc: { hat: 'tricorn', coat: 'privateer', boots: 'skimmers', trinket: 'bottles' } }, { name: 'legendary outfit', rc: { hat: 'cloud', coat: 'tide', boots: 'chain', trinket: 'harpoon' } }]); EXPORT.verifySheet(document.getElementById('c'), r); return r.map(x => ({ outfit: x.outfit, poses: x.poses, wrongPct: x.wrongPct, worstPosePct: x.worstPosePct })); });
  await (await p.$('#c')).screenshot({ path: path.join(__dirname, 'export_verify.png') });
  const man = await p.evaluate(() => EXPORT.manifest); man.verify = ver; man.counts.bytes = bytes; fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(man));
  console.log('files', n, 'counts', JSON.stringify(cnt), 'MB', (bytes / 1e6).toFixed(1)); console.log('verify', JSON.stringify(ver)); console.log('errors', JSON.stringify(errs.slice(0, 5))); await b.close(); process.exit(errs.length ? 1 : 0); })();
