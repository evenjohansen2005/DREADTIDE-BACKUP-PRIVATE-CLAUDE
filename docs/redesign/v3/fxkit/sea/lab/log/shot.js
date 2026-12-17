const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
const fs=require('fs');
if(!fs.existsSync('bg.png')){await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html');await p.waitForFunction(()=>window.SEA_READY,null,{timeout:20000});await p.click('#start');await p.waitForTimeout(900);await p.screenshot({path:'bg.png',clip:{x:0,y:0,width:1280,height:720}});}
for(const a of process.argv.slice(2)){const [url,out]=a.split('=>');await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/log/'+url);await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(250);
 const small=await p.evaluate(()=>{const o=[];document.querySelectorAll('#stage *').forEach(e=>{if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){const f=parseFloat(getComputedStyle(e).fontSize);if(f<20)o.push(f+':'+e.textContent.slice(0,20))}});return o});
 if(small.length)console.log(out,'SMALL TEXT',small);
 await p.screenshot({path:out,clip:{x:0,y:0,width:1280,height:720}});console.log('shot',out)}
await b.close()})();
