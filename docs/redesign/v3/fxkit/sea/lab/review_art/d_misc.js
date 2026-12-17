const L = require('./lib.js');
(async () => { const { b, p, errs } = await L.start(); const D = L.D; const sh = (n) => p.screenshot({ path: D + n + '.png' });
  const nv = await p.evaluate(() => document.getElementById('devR') ? [...document.getElementById('devR').children].map(b => b.textContent + (b._v ? ':v' + b._v : '')) : []); console.log(nv.join(' | '));
  const jobs = [['chest', { kind: 'chest' }, { tapShow: 1, marks: [100, 500, 900, 1400, 2000, 2800, 3600] }], ['crate', { kind: 'crate' }, {}], ['junk', { junk: 1 }, {}], ['fruit', { kind: 'fruit' }, {}], ['twin', { t: 2, twin: 1 }, {}],
    ['gold', { t: 1, z: 1, v: 1 }, {}], ['diamond', { t: 3, z: 3, v: 2 }, {}], ['rainbow', { t: 4, z: 4, v: 3 }, {}], ['v4', { t: 2, z: 2, v: 4 }, {}], ['v5', { t: 2, z: 2, v: 5 }, {}], ['v6', { t: 2, z: 2, v: 6 }, {}], ['v7', { t: 2, z: 2, v: 7 }, {}], ['king', { t: 3, z: 3, king: 1 }, {}]];
  const only = process.argv[2] ? process.argv[2].split(',') : null;
  for (const [n, q, o] of jobs) { if (only && !only.includes(n)) continue; try { const log = await L.play(p, q, 'm_' + n, Object.assign({ marks: [150, 800, 1800, 3000] }, o)); console.log(n, log.join(' ')); } catch (e) { console.log(n, 'ERR', String(e).slice(0, 200)); } await p.waitForTimeout(500); }
  console.log(errs.slice(0, 5)); await b.close(); })();
