// node film.js <outdir> '<opts json>' <t0|"all"> [t1] [stepMs] : dumps frames of one reveal path via REVEAL.seek (exact, repeatable).
// Prints the plan, duration, marks and holds as JSON on the last line; page/console/request errors on stderr lines starting with ERR.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [out, optsJ, a0, a1, a2] = process.argv.slice(2); const opts = JSON.parse(optsJ || '{}');
  const URL = process.env.REVEAL_URL || 'http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal4v2/reveal.html?noauto';
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 806 } });
  const errs = []; p.on('pageerror', e => errs.push('ERR page ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push('ERR console ' + m.text()); }); p.on('requestfailed', r => errs.push('ERR request ' + r.url()));
  await p.goto(URL); await p.waitForFunction('window.REVEAL && window.REVEAL.ready', null, { timeout: 30000 }).catch(e => errs.push('ERR wait ' + e.message));
  const meta = await p.evaluate(o => { const pl = REVEAL.play(o); REVEAL.seek(0); return { dur: REVEAL.dur(), marks: REVEAL.marks(), holds: REVEAL.holds(), plan: { type: pl.T.id, rarity: pl.rarity, grade: pl.grade, luck: pl.luck, steps: pl.steps.map(s => [s.to, +s.p.toFixed(3), s.up]), gsteps: pl.gsteps.map(s => [s.to, +s.p.toFixed(3), s.up]), weapon: pl.weapon, power: pl.power } }; }, opts).catch(e => { errs.push('ERR play ' + e.message); return null; });
  if (meta && out !== '-') { fs.mkdirSync(out, { recursive: true });
    let times = []; if (a0 === 'all') { const st = +(a1 || 250); for (let t = 0; t <= meta.dur + 1; t += st) times.push(t); } else if (String(a0).includes(',')) times = a0.split(',').map(Number); else { const st = +(a2 || 1000 / 30); for (let t = +a0; t <= +a1 + 0.01; t += st) times.push(t); }
    let i = 0; for (const t of times) { const url = await p.evaluate(tt => { REVEAL.seek(tt); return document.getElementById('view').toDataURL('image/png'); }, t).catch(e => { errs.push('ERR seek ' + t + ' ' + e.message); return null; }); if (!url) break;
      fs.writeFileSync(path.join(out, 'f' + String(i++).padStart(4, '0') + '-' + Math.round(t) + 'ms.png'), Buffer.from(url.split(',')[1], 'base64')); } }
  errs.forEach(e => console.error(e)); console.log(JSON.stringify(meta)); console.log('errors: ' + errs.length); await b.close();
})();
