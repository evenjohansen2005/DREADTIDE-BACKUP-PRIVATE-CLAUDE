const L = require('./lib');
(async () => { const { b, p, errs, warns } = await L.launch(); await L.start(p);
  console.log(await L.money(p)); const seen = await L.playCast(p, null); console.log(Object.keys(seen), await L.money(p), await L.badText(p));
  console.log('C.list', await p.evaluate(() => CREATURES.list.map(s => s.id + ':' + (s.kind || 't' + s.tier) + (s.zone ? 'z' + s.zone : '')).join(' ')));
  console.log('K.fast', await p.evaluate(() => [SEA.K.fast, SEA.K.user]));
  console.log({ errs, warns }); await b.close(); })();
