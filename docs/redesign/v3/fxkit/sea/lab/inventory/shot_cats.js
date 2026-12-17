const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2460,height:1100}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/inventory/'+(process.argv[2]||'cats.html'));await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(300);
await p.screenshot({path:process.argv[3]||'_cats.png',fullPage:true});await b.close()})();
