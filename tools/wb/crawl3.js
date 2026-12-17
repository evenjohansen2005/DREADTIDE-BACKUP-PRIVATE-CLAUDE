const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const BASE = process.argv[2], OUT = process.argv[3], ROOT = require('path').join(require('../root').ROOT, 'docs/redesign/v3');  // PORTABLE (brief 314-T): was '/home/user/Ny mappe/docs/redesign/v3'
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const seen = new Set(), errs = [];
  p.on('request', r => { const u = r.url(); if (u.startsWith(BASE)) seen.add(decodeURIComponent(u.slice(BASE.length).split('?')[0].split('#')[0])); });
  p.on('pageerror', e => errs.push(String(e).slice(0, 200))); p.on('requestfailed', r => errs.push('failed ' + r.url())); p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(BASE + process.argv[4]); await p.waitForTimeout(55000);
  const st = await p.evaluate(() => { const f = document.querySelector('iframe'); const w = f ? f.contentWindow : window; try { const s = w.SLICE.state(); return { t: Math.round(s.t), wave: s.wave, phase: s.phase }; } catch (e) { return String(e); } });
  await p.screenshot({ path: OUT + '/../wb-slice2.png' }); await b.close(); const out = [];
  if (BASE.includes('8765')) for (const rel of seen) { const src = path.join(ROOT, rel); if (!fs.existsSync(src) || fs.statSync(src).isDirectory()) { console.log('MISSING', rel); continue; } const dst = path.join(OUT, rel); const isNew = !fs.existsSync(dst) || fs.readFileSync(dst).compare(fs.readFileSync(src)) !== 0; fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); if (isNew) out.push(rel); }
  console.log('state', JSON.stringify(st), 'seen', seen.size, 'errs', JSON.stringify(errs.slice(0, 5)), errs.length); if (out.length) fs.writeFileSync(OUT + '/../wb-new.json', JSON.stringify(out.concat(['index.html']).map(f => ({ as: f, path: OUT + '/' + f })))); console.log('new', out.length);
})();
