const { chromium } = require('playwright');
(async () => {
  const D=require('path').join(require('./root').scratch('finish','strip'), '/');  // PORTABLE (brief 314-T): was an old session scratchpad
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html', {waitUntil:'load'});
  await p.waitForFunction(()=>window.SLICE && SLICE.ready, null, {timeout:30000});
  await p.waitForFunction(()=>SLICE.state().phase==='boss' && SLICE.test.bossIdle(1), null, {timeout:90000, polling:200});
  const plan={throw:[0,560,800,1100,1350], slam:[0,1140,1400,1800,2150], reach:[0,720,1100,1700,2400]}; const log=[];
  for (const mv of Object.keys(plan)) {
    await p.evaluate(m=>{ SLICE.test.hold(false); SLICE.test.bossNext(m); SLICE.test.holdOn('B:'+m); }, mv);
    try { await p.waitForFunction(()=>SLICE.test.held(), null, {timeout:25000, polling:50}); } catch(e) { log.push(mv+': never held'); continue; }
    const w = await p.evaluate(()=>SLICE.test.warden()); const x=Math.max(0,Math.min(720,Math.round((w.x||900)-420)));
    let prev=0; for (const t of plan[mv]) { await p.evaluate(ms=>SLICE.test.adv(ms), t-prev); prev=t;
      await p.screenshot({ path: D+mv+'-'+String(t).padStart(4,'0')+'.png', clip:{x, y:90, width:560, height:430} }); }
    log.push(mv+' ok x='+Math.round(w.x));
  }
  console.log(log.join(' | ')); await b.close();
})();
