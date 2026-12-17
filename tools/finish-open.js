const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720} });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html', {waitUntil:'load'});
  await p.waitForFunction(()=>window.SLICE && SLICE.ready && window.WARDEN, null, {timeout:30000});
  const r = await p.evaluate(()=>['swing','throw','reach','slam'].map(m=>{ let c=[],d=0; try{ c=WARDEN.contacts(m); d=WARDEN.durOf(m);}catch(e){return m+': err '+e.message;} const last=c.length?c[c.length-1]:0; return m+': dur '+Math.round(d)+' ms, last contact '+Math.round(last)+' ms, OPEN '+Math.round(d-last)+' ms'; }));
  console.log(r.join('\n')); await b.close();
})();
