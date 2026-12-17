// 150 s scripted run: node run.js <w> <h> <outprefix>
const { chromium } = require('playwright'); const fs=require('fs');
const [W,H,OUT]=[+process.argv[2],+process.argv[3],process.argv[4]]; const DIR=process.env.SP;
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:W,height:H}}); const errs={page:[],console:[],req:[]};
p.on('pageerror',e=>errs.page.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.console.push(m.text())}); p.on('requestfailed',r=>errs.req.push(r.url()));
await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/h/index.html'); await p.waitForFunction(()=>window.CORE2&&window.CORE2.ready,null,{timeout:120000});
const t0=Date.now(); const el=()=>(Date.now()-t0)/1000; const shots=[]; let n=0;
async function shot(name){ const f=DIR+'/'+OUT+'_'+name+'.png'; await p.screenshot({path:f}); shots.push(f); }
// first 5 s: 12 frames
for(let i=0;i<12;i++){ await shot('f'+String(i).padStart(2,'0')); const w=(i+1)*420-(Date.now()-t0); if(w>0) await p.waitForTimeout(w); }
const seen=new Set(); let manualDone=false, sizesDone=false, bossShots=0, chainShots=0;
while(el()<150){
  await p.waitForTimeout(250); const s=await p.evaluate(()=>CORE2.state()); const L=await p.evaluate(()=>CORE2.log());
  const t=el();
  if(t>35 && t<70 && s.auto){ await p.evaluate(()=>CORE2.auto(false)); }
  if(t>=70 && !s.auto){ await p.evaluate(()=>CORE2.auto(true)); }
  if(!s.auto){ // manual: fire FLOOD when ready, then WIRE / SMOKE when it cashes, KEEL on FINISH
    const c=s.cards; const soaked=s.foes.filter(f=>f.st.includes('SOAKED')).length; const fin=s.foes.some(f=>f.hp/f.max<0.32);
    if(c[2].ready && !soaked) await p.evaluate(()=>CORE2.tap(2));
    else if(c[3].ready && soaked) await p.evaluate(()=>CORE2.tap(3));
    else if(c[1].ready && (soaked || c[1].id==='ice')) await p.evaluate(()=>CORE2.tap(1));
    else if(c[0].ready && (fin || s.foes.some(f=>f.st.includes('FROZEN')))) await p.evaluate(()=>CORE2.tap(0));
  }
  if(!sizesDone && t>25 && s.mode==='live' && s.foes.length>=2){ sizesDone=true; await p.evaluate(()=>CORE2.pause(true)); for(const z of [1,2,3]){ await p.evaluate(z=>CORE2.size(z),z); await p.waitForTimeout(150); await shot('size'+z);} await p.evaluate(()=>{CORE2.size(2);CORE2.pause(false);}); }
  if(s.boss && bossShots<6 && (s.boss.ph==='tell'||s.boss.ph==='throw'||s.boss.ph==='in')){ await shot('boss'+(bossShots++)); }
  const last=L[L.length-1]; const lw=L.filter(x=>x.e==='card'&&x.v==='LIVE WIRE'); if(lw.length && chainShots<4 && s.mode==='clip'){ await shot('clip'+(chainShots++)); }
  if(t>100 && t<104) await p.evaluate(()=>CORE2.speed(2)); if(t>=120) await p.evaluate(()=>CORE2.speed(1));
  if(Math.floor(t/20)!==n){ n=Math.floor(t/20); await shot('t'+Math.round(t)); }
}
const log=await p.evaluate(()=>CORE2.log()); const st=await p.evaluate(()=>CORE2.state()); const ae=await p.evaluate(()=>CORE2.errors());
fs.writeFileSync(DIR+'/'+OUT+'_log.json', JSON.stringify({log,st,errs,ae,shots}));
console.log(JSON.stringify({errs:{page:errs.page.length,console:errs.console.length,req:errs.req.length}, ae:ae.slice(0,3), st}));
await b.close(); })();
