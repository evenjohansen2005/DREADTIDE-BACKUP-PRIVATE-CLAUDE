const { chromium } = require(require.resolve('playwright',{paths:['/home/user/Ny mappe']}));
const OUT='/tmp/claude-0/s/856526756403/scratchpad/b092';
const URL='http://127.0.0.1:8765/fxkit/pages/fight/lab/chest/calamity.html';
const only = process.argv[2] ? process.argv[2].split(',') : ['sea','sky','kraken'];
(async () => { const b = await chromium.launch(); const res={};
 for (const cn of only) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs=[], cons=[], fails=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') cons.push(m.text()); }); p.on('requestfailed', r => fails.push(r.url())); p.on('response', r => { if (r.status()>=400) fails.push(r.status()+' '+r.url()); });
  await p.addInitScript(() => { window.NOAUTO = true; });
  await p.goto(URL); await p.waitForFunction(() => window.CALAMITY && new Promise(r => CALAMITY.ready(() => r(true))), null, {timeout:30000});
  const files=[]; const lum=[];
  for (let i=0;i<16;i++){ const ms=Math.round(5800*i/15);
    const m = await p.evaluate(([cn,ms]) => { const V=document.getElementById('view').getContext('2d'); const m=CALAMITY.measure(cn,ms); CALAMITY.frame(V,cn,ms); return m; }, [cn,ms]);
    const f=`${OUT}/f_${cn}_${i}.png`; await p.locator('#view').screenshot({path:f}); files.push(f); lum.push([ms,m]); }
  // peak frame
  const pk = await p.evaluate((cn) => { const V=document.getElementById('view').getContext('2d'); const m=CALAMITY.measure(cn,3500); CALAMITY.frame(V,cn,3500); return m; }, cn);
  await p.locator('#view').screenshot({path:`${OUT}/peak_${cn}.png`});
  // live play timing
  const live = await p.evaluate((cn) => new Promise(r => { const V=document.getElementById('view').getContext('2d'); const t0=performance.now(); CALAMITY.play(V,{concept:cn},()=>r(Math.round(performance.now()-t0))); }), cn);
  const bake = await p.evaluate(() => CALAMITY.bakeMs());
  res[cn]={files, lum, pk, live, bake, errs, cons, fails, cerr: await p.evaluate(()=>CALAMITY.errors())};
  await p.close();
 }
 require('fs').writeFileSync(OUT+'/res.json', JSON.stringify(res,null,1));
 for (const cn in res){ const r=res[cn]; console.log(cn,'live',r.live,'bake',r.bake,'errs',JSON.stringify([r.errs,r.cons,r.fails,r.cerr])); console.log(' peak',JSON.stringify(r.pk)); console.log(' frames', r.lum.map(([ms,m])=>ms+':'+m.chestMax+'/'+m.bgMax+(m.diffMax<0?'!':'')).join(' ')); }
 await b.close(); })();
