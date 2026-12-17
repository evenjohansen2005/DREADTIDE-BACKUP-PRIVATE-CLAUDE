// node seq.js <a|b> <outprefix> t1,t2,... [tapAt=ms:x:y;...]  : manual-time stills
const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const [which,out,times,taps]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/spectacle/'+which+'/index.html?manual=1');await p.waitForTimeout(300);
await p.evaluate(()=>{FX.mute=true});
const T=times.split(',').map(Number);const TP=(taps||'').split(';').filter(Boolean).map(s=>s.split(':').map(Number));let now=0;
const ev=[...T.map(t=>({t,k:'s'})),...TP.map(a=>({t:a[0],k:'t',x:a[1],y:a[2]}))].sort((a,b)=>a.t-b.t);
for(const e of ev){await p.evaluate(ms=>SLICE.G.advance(ms),e.t-now);now=e.t;if(e.k==='t'){await p.mouse.click(e.x,e.y);}else await p.screenshot({path:out+'_'+String(e.t).padStart(5,'0')+'.png'});}
console.log('errors',JSON.stringify(errs),JSON.stringify(await p.evaluate(()=>({e:SLICE.G.errors,ph:SLICE.S.phase,log:SLICE.S.superLog,ans:SLICE.S.answerLog}))));await b.close();})();
