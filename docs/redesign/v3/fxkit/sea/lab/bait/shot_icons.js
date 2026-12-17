const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/bait/icons.html');await p.waitForFunction(()=>window.READY);await p.waitForTimeout(200);
await p.screenshot({path:'icons.png',fullPage:true});await b.close()})();
