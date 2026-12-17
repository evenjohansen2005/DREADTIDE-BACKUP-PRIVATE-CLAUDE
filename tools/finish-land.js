const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720} }); const errs=[];
  p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html', {waitUntil:'load'});
  await p.waitForFunction(()=>window.SLICE && SLICE.ready, null, {timeout:30000});
  const t0=Date.now(); let bossSeen=false, bossEndT=null;
  while (Date.now()-t0 < 70000) {
    const ph = await p.evaluate(()=>SLICE.state().phase);
    if (ph==='boss') bossSeen=true;
    if (bossSeen && ph!=='boss' && !bossEndT) { bossEndT=(Date.now()-t0)/1000; break; }
    await p.waitForTimeout(250);
  }
  const out = await p.evaluate(()=>{ const L=SLICE.log(); return { land: SLICE.test.land(), rage: L.filter(e=>e.e==='special' && /rage|hopback/.test(String(e.v||e.x||JSON.stringify(e)))).map(e=>JSON.stringify(e)).slice(0,10),
     specials: L.filter(e=>e.e==='special').map(e=>(e.v||e.x||'')+'@'+(+e.t).toFixed(1)).slice(0,30),
     hurts: L.filter(e=>e.e==='hurt').length, crewhurts: L.filter(e=>e.e==='crewhurt').length, kinds:[...new Set(L.map(e=>e.e))].join(' ') }; });
  console.log(JSON.stringify({bossSeen, bossEndT, errs:errs.length, ...out}, null, 1));
  await b.close();
})();
