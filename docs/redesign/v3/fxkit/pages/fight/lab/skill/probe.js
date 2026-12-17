const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const m=process.argv[2], times=process.argv[3].split(',').map(Number), pol=process.argv[4]||'perfect';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',x=>{if(x.type()==='error')errs.push(x.text())});
await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/skill/'+m+'/index.html');await p.waitForTimeout(300);
for(const t of times){const s=await p.evaluate(([t,pol])=>PAGE_FIGHT.test.seek(t,pol),[t,pol]);await p.screenshot({path:`shots/${m}_${pol}_${t}.png`});console.log(t,JSON.stringify(s));}
console.log('sim perfect',JSON.stringify(await p.evaluate(()=>PAGE_FIGHT.test.sim('perfect',true,90))));
console.log('sim auto',JSON.stringify(await p.evaluate(()=>PAGE_FIGHT.test.sim(null,true,120))));
console.log('sim nohands noauto',JSON.stringify(await p.evaluate(()=>PAGE_FIGHT.test.sim(null,false,120))));
console.log('errors',JSON.stringify(errs));await b.close();})();
