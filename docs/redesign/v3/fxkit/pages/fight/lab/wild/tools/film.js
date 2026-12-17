// node film.js <url> <outprefix> <startMs> <stepMs> <count> [evalBefore]
const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const [url,out,start,stepMs,count,pre]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/wild/'+url);await p.waitForTimeout(900);if(pre)await p.evaluate(pre);
await p.evaluate(s=>W.step(s),+start);for(let i=0;i<+count;i++){await p.screenshot({path:`${out}_${String(i).padStart(2,'0')}.png`});await p.evaluate(s=>W.step(s),+stepMs);}
console.log('errors',JSON.stringify(errs),JSON.stringify(await p.evaluate(()=>W.errors)), await p.evaluate(()=>W.t));await b.close();})();
