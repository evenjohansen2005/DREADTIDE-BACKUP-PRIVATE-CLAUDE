// node shot1.js '<query>' out.png [js to evaluate before the shot]
const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/inventory/real.html'+(process.argv[2]||''));await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(400);
if(process.argv[4]){console.log(await p.evaluate(process.argv[4]));await p.waitForTimeout(300);}
await p.screenshot({path:process.argv[3]||'_s.png'});await b.close()})();
