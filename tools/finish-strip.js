const { chromium } = require('playwright');
(async () => {
  const D=require('path').join(require('./root').scratch('finish','strip'), '/');  // PORTABLE (brief 314-T): was an old session scratchpad
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720}, deviceScaleFactor:1 });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html', {waitUntil:'load'});
  await p.waitForFunction(()=>window.SLICE && SLICE.ready, null, {timeout:30000});
  await p.waitForFunction(()=>SLICE.state().phase==='boss' && SLICE.test.bossIdle(1), null, {timeout:90000, polling:200});
  await p.evaluate(()=>{ SLICE.test.bossNext('swing'); SLICE.test.holdOn('B:swing'); });
  await p.waitForFunction(()=>SLICE.test.held(), null, {timeout:20000, polling:50});
  const w = await p.evaluate(()=>SLICE.test.warden());
  const x = Math.max(0, Math.round((w.x||900) - 330));
  const steps=[0,150,300,470,620,800,1000,1200]; let prev=0; const out=[];
  for (const t of steps) { await p.evaluate(ms=>SLICE.test.adv(ms), t-prev); prev=t;
    const st = await p.evaluate(()=>{ const f=SLICE.test.atkState().find(a=>/warden|boss/.test(a.id)); return f? f.st+' '+f.age : ''; });
    await p.screenshot({ path: D+'f'+String(t).padStart(4,'0')+'.png', clip:{x, y:90, width:560, height:430} }); out.push(t+'ms '+st); }
  console.log(JSON.stringify({wardenX:w.x, move:w.move, frames:out}));
  await b.close();
})();
