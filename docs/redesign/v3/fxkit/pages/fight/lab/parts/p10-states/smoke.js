const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => errs.push('failed ' + r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p10-states/index.html?clean=1'); await p.waitForFunction(() => window.P10STATES && P10STATES.ready, null, { timeout: 120000 });
  const sim = await p.evaluate(() => P10ITEMS.list.map((m, i) => { try { P10K.start(m); P10K.step(45000); P10K.draw(); const F = P10K.F; return `${i + 1} ${m.id}: w${F.wave} k${F.kills} taken ${Math.round(F.taken)} hp ${Math.round(F.hero.hp)} tick ${Math.round(F.tickDmg)} cards ${F.cardN} states ${F.log.filter(x => x.e === 'state').length} ${JSON.stringify(F.reacts)} when ${(() => { P10K.start(m); for (let t = 0; t < 45000; t += P10K.STEP) { P10K.tick(); if (m.when && m.when(P10K.F)) return Math.round(P10K.F.now); } return '-'; })()}`; } catch (e) { return m.id + ' ERR ' + e.stack.split('\n').slice(0,3).join(' | '); } }));
  console.log(sim.join('\n')); console.log(errs.slice(0, 10).join('\n'), errs.length);
  const id = process.argv[2]; if (id) { await p.evaluate(([id]) => P10STATES.seek(id, P10STATES.best(id)), [id]); await p.screenshot({ path: '/tmp/claude-0/s/856526756403/scratchpad/p10_' + id + '.png' }); }
  await b.close(); })();
