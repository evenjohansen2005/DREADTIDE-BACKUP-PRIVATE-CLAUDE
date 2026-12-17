const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const jobs=JSON.parse(process.argv[2]);for(const [url,out,steps] of jobs){await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/wild/'+url);await p.waitForTimeout(700);if(steps)await p.evaluate(s=>W.step(s),steps);await p.screenshot({path:out});}
console.log('errors',JSON.stringify(errs),JSON.stringify(await p.evaluate(()=>W.errors)));await b.close();})();
