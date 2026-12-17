/* variation sheets (PLAYBOOK 1): four skies and four lantern lights on the real page. node lab/variants.js */
const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('http://127.0.0.1:8765/fxkit/pages/daily/index.html?auto=0&mute=1&day=5&claimed=1');await p.waitForFunction(()=>window.READY);await p.waitForTimeout(1200);await p.evaluate(()=>PAGE_DAILY.test.freeze(true));
const sky=[],fl=[];const SN=['A DAWN (indigo to peach)','B MORNING (teal to cream)','C ROSE (plum to pink)','D BEFORE DAWN (deep violet)'],FN=['A SEA-GLASS AQUA','B CREAM','C PALE BLUE','D CORAL'];
for(let i=0;i<4;i++){await p.evaluate(i=>PAGE_DAILY.test.look({sky:i,flame:0}),i);sky.push((await p.screenshot()).toString('base64'));}
for(let i=0;i<4;i++){await p.evaluate(i=>PAGE_DAILY.test.look({sky:0,flame:i}),i);fl.push((await p.screenshot({clip:{x:120,y:250,width:520,height:260}})).toString('base64'));}
const s=await b.newPage({viewport:{width:1280,height:720}});
await s.setContent('<body style="margin:0;background:#000;display:flex;flex-wrap:wrap">'+sky.map((f,i)=>'<div style="position:relative"><img src="data:image/png;base64,'+f+'" style="width:640px;height:360px;display:block;image-rendering:pixelated"><span style="position:absolute;left:6px;bottom:4px;font:22px monospace;color:#fff;background:#000">'+SN[i]+'</span></div>').join('')+'</body>');await s.screenshot({path:__dirname+'/sky_variants.png'});
await s.setViewportSize({width:1040,height:520});await s.setContent('<body style="margin:0;background:#000;display:flex;flex-wrap:wrap">'+fl.map((f,i)=>'<div style="position:relative"><img src="data:image/png;base64,'+f+'" style="width:520px;height:260px;display:block;image-rendering:pixelated"><span style="position:absolute;left:6px;bottom:4px;font:22px monospace;color:#fff;background:#000">'+FN[i]+'</span></div>').join('')+'</body>');await s.screenshot({path:__dirname+'/flame_variants.png'});
await b.close();})();
