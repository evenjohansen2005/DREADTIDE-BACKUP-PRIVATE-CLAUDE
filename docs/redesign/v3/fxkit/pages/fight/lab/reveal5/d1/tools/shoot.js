/* D1 filming tool. Usage:
     node tools/shoot.js check                      -> loads, builds all 7 paths, prints lengths, marks, warnings, errors
     node tools/shoot.js frames <path> <ms,ms,...> <outdir>     -> PNG at each ms
     node tools/shoot.js dump <path> <outdir> [fps] [from] [to]  -> consecutive frames f0001-<ms>ms.png (via seek)
     node tools/shoot.js watch <path> <out.png> [step]          -> a labelled watch sheet (one frame every step ms, default 250)
   Env URL overrides the page URL. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = process.env.URL || 'http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal5/d1/reveal.html?nostart=1';
(async () => {
  const [cmd, a1, a2, a3, a4, a5] = process.argv.slice(2);
  const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1280, height: 812 } });
  const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  pg.on('requestfailed', r => errs.push('failed: ' + r.url()));
  await pg.goto(URL); await pg.waitForFunction(() => window.REVEAL && REVEAL.ready, null, { timeout: 120000 });
  const shot = async (file) => { const el = await pg.$('#view'); await el.screenshot({ path: file }); };
  if (cmd === 'check') {
    for (let p = 1; p <= 7; p++) { const r = await pg.evaluate(p => { REVEAL.play({ path: p }); REVEAL.seek(0); const tl = REVEAL.plan(); return { T: tl.T, marks: tl.marks, warn: tl.warnings, n: tl.beats.length, final: tl.final }; }, p);
      console.log('PATH ' + p, 'T=' + (r.T / 1000).toFixed(1) + 's', 'final=' + r.final, 'beats=' + r.n, JSON.stringify(r.marks), r.warn.length ? 'WARN ' + r.warn.join('; ') : '');
      for (let t = 0; t < r.T; t += 97) await pg.evaluate(t => REVEAL.seek(t), t);
    }
    const pe = await pg.evaluate(() => REVEAL.errors()); console.log('page errors:', pe.length, pe.slice(0, 5).join('\n')); console.log('errors:', errs.length, errs.slice(0, 8).join('\n'));
  } else if (cmd === 'frames') {
    fs.mkdirSync(a3, { recursive: true }); await pg.evaluate(p => REVEAL.play({ path: +p }), a1);
    for (const ms of a2.split(',')) { await pg.evaluate(t => REVEAL.seek(+t), ms); await shot(path.join(a3, 'p' + a1 + '-' + ms + '.png')); }
    const pe = await pg.evaluate(() => REVEAL.errors()); console.log('page errors:', pe.slice(0, 5).join('\n')); console.log('errors:', errs.slice(0, 5).join('\n'));
  } else if (cmd === 'dump') {
    fs.mkdirSync(a2, { recursive: true }); const fps = +(a3 || 30), dt = 1000 / fps;
    const T = await pg.evaluate(p => { REVEAL.play({ path: +p }); return REVEAL.dur(); }, a1);
    const from = +(a4 || 0), to = Math.min(T, +(a5 || T)); let i = 0;
    for (let t = from; t <= to; t += dt) { i++; await pg.evaluate(t => REVEAL.seek(t), t); await shot(path.join(a2, 'f' + String(i).padStart(4, '0') + '-' + Math.round(t) + 'ms.png')); }
    console.log('frames', i, 'T', T); const pe = await pg.evaluate(() => REVEAL.errors()); console.log('page errors:', pe.length, pe.slice(0, 3).join('\n'), errs.slice(0, 3).join('\n'));
  } else if (cmd === 'watch') {
    const step = +(a3 || 250); const T = await pg.evaluate(p => { REVEAL.play({ path: +p }); return REVEAL.dur(); }, a1);
    const tmp = '/tmp/claude-0/s/856526756403/scratchpad/d1/watch-' + a1; fs.mkdirSync(tmp, { recursive: true }); const files = [];
    for (let t = 0; t <= T; t += step) { await pg.evaluate(t => REVEAL.seek(t), t); const f = path.join(tmp, 'w' + String(t).padStart(6, '0') + '.png'); await shot(f); files.push([f, t]); }
    fs.writeFileSync(tmp + '/list.json', JSON.stringify({ files, T, path: a1, marks: await pg.evaluate(() => REVEAL.plan().marks) }));
    console.log('watch frames', files.length, tmp);
  }
  await br.close();
})().catch(e => { console.error(e); process.exit(1); });
