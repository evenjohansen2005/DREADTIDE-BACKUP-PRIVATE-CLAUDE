const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',e.message));
for(const v of 'ABCDEF'){await p.goto('http://127.0.0.1:8765/fxkit/sea/lab/quests/variants.html?v='+v);await p.waitForFunction(()=>window.READY);await p.waitForTimeout(250);await p.screenshot({path:'var_'+v+'.png'});}
const s=await b.newPage({viewport:{width:1920,height:1080}});await s.setContent('<body style="margin:0;background:#000;display:flex;flex-wrap:wrap;align-content:flex-start">'+[...'ABCDEF'].map(v=>'<img src="http://127.0.0.1:8765/fxkit/sea/lab/quests/var_'+v+'.png" style="width:640px;height:360px;image-rendering:auto">').join('')+'</body>');await s.waitForTimeout(500);
await s.screenshot({path:'variants.png',clip:{x:0,y:0,width:1920,height:720}});await b.close()})();
