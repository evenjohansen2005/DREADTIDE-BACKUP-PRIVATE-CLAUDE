const L = require('./lib.js');
(async () => { const { b, p, errs } = await L.start();
  const zs = (process.argv[2] || '0,1,2,3,4,5,6,7,8,9').split(',').map(Number);
  for (const z of zs) { const log = await L.play(p, { t: Math.min(z, 6), z }, 'z' + z, { sink: z === 9 ? 180 : 0 }); console.log(z, log.join(' ')); await p.waitForTimeout(600); }
  await p.screenshot({ path: L.D + 'after_all.png' });
  console.log(errs); await b.close(); })();
