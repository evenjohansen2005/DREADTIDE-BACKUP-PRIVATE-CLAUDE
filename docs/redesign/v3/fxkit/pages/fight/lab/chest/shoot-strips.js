const { chromium } = require(require.resolve('playwright',{paths:[process.cwd()]}));
const fs=require('fs');
const URL='http://127.0.0.1:8765/fxkit/pages/fight/lab/chest/index.html';
const OUT=process.argv[2]; const cases=JSON.parse(process.argv[3]);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
 const errs=[], cons=[], fails=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') cons.push(m.text()); }); p.on('requestfailed', r => fails.push(r.url()));
 p.on('response', r => { if (r.status()>=400) fails.push(r.status()+' '+r.url()); });
 await p.goto(URL); await p.waitForFunction(() => window.CHEST && CHEST.ready(), null, {timeout:20000}); await p.waitForTimeout(600);
 for (const c of cases) { const [st,r,seed,wid]=c; const plan = await p.evaluate(([st,r,seed,wid]) => CHEST.frame(st,r,seed,0,wid), [st,r,seed,wid||null]);
   const end = plan.hand + 700; const files=[];
   for (let i=0;i<16;i++){ const ms = Math.round(end*i/15); await p.evaluate(([st,r,seed,ms,wid]) => CHEST.frame(st,r,seed,ms,wid), [st,r,seed,ms,wid||null]);
     const f=`${OUT}/f_${st}${r}_${i}.png`; await p.locator('#view').screenshot({path:f}); files.push([f,ms]); }
   fs.writeFileSync(`${OUT}/f_${st}${r}.json`, JSON.stringify({files, hand:plan.hand, wid:plan.wid})); console.log(st,r,plan.wid,plan.hand); }
 console.log(JSON.stringify({errs,cons,fails})); await b.close(); })();
