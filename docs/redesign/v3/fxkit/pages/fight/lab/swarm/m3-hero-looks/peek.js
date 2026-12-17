/* quick look: 3 frames per item (idle, kill, victory): node peek.js out.png id1 id2 ... */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path'); const fs = require('fs');
const DIR = __dirname, TMP = path.join(DIR, 'strips', 'tmp_peek'); fs.mkdirSync(TMP, { recursive: true });
const MONT = fs.readFileSync(path.join(DIR, 'shoot.js'), 'utf8').split('const MONT = `')[1].split('`;')[0];
(async () => { const [out, ...ids] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = [];
  p.on('pageerror', e => errs.push(String(e))); await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/swarm/m3-hero-looks/index.html'); await p.waitForFunction(() => window.M3P && M3P.ready, null, { timeout: 120000 });
  const fr = []; for (const id of ids) { const k = 'm3/' + id, ks = await p.evaluate(k => M3P.keysOf(k), k), best = await p.evaluate(k => M3P.best(k), k);
    const pick = (process.env.ALL ? ks : [ks[1], ks[3], best, ks[ks.length - 2]]); for (const ms of pick) { await p.evaluate(([k, ms]) => M3P.seek(k, ms), [k, ms]); const f = path.join(TMP, `${id}_${ms}.png`); const d = await p.evaluate(() => document.getElementById('lab').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); fr.push([f, `${id} ${ms}`]); } }
  execFileSync('python3', ['-c', MONT, out, process.env.ALL ? '4' : '4', process.env.SC || '0.4', JSON.stringify(fr)]); console.log('errors', JSON.stringify(errs.concat(await p.evaluate(() => M3P.errors())))); await b.close(); fs.rmSync(TMP, { recursive: true, force: true }); })();
