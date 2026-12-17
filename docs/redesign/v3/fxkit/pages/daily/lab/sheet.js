/* final.png (the page at rest) and sheet.png (12 key moments, frozen game time after a REAL click). node lab/sheet.js */
const {chromium}=require('/opt/node-tools/node_modules/playwright');const path=require('path');
const U='http://127.0.0.1:8765/fxkit/pages/daily/index.html',D=path.join(__dirname,'..');
const SH=[['?day=3','REST: day 3, the clam rocks, light leaks',-1],['?day=3&grade=2&near=1','TAP: it opens, the light climbs the rarities',900],['?day=3&grade=2&near=1','NEAR MISS then RARE: gulls + the surge',2300],['?day=4&grade=1&near=0','rewards FLY to the counters',2250],
 ['?day=3&grade=1&near=0','THE DECISION: three shells, one unknown',5200],['?day=3&grade=1&near=0&mystery=3','the dark shell: a fortune (or 5 pearls)',5200,'pick2',700],['?day=5&claimed=1','AFTER: lantern 5 lit, tomorrow teased, timer',-1],['?day=4&missed=1','MISSED A DAY: the turtle kept your place',-1],
 ['?day=7&grade=3','DAY 7: THE WHALE crosses the sun (slow motion)',1330],['?day=6&grade=4','LEGENDARY: cannon, star sky, gold rain over the HUD',2800],['?day=2&total=29','DAY 30: the island was a turtle; its face in the bay',6900],['?day=2&total=29','DAY 30: crowned chest, sea lights, legendary',11300]];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
async function go(q){await p.goto(U+q+'&auto=0&mute=1&seed=7');await p.waitForFunction(()=>window.READY);await p.waitForTimeout(1500);}
await go('?day=3');await p.screenshot({path:path.join(D,'final.png')});
const fs=[];for(const s of SH){await go(s[0]);await p.evaluate(()=>PAGE_DAILY.test.freeze(true));
 if(s[2]>=0){const r=await p.evaluate(()=>PAGE_DAILY.test.rects());await p.mouse.click(r.main[0],r.main[1]);await p.evaluate(async d=>{await PAGE_DAILY.test.seek(d)},s[2]);}
 if(s[3]){const r=await p.evaluate(()=>PAGE_DAILY.test.rects());await p.mouse.click(r[s[3]][0],r[s[3]][1]);await p.evaluate(async d=>{await PAGE_DAILY.test.seek(d)},s[4]);}
 await p.waitForTimeout(350);fs.push([s[1],(await p.screenshot()).toString('base64')]);}
const s=await b.newPage({viewport:{width:2560,height:1200}});
await s.setContent('<body style="margin:0;background:#05040C;display:flex;flex-wrap:wrap;align-content:flex-start">'+fs.map((f,i)=>'<div style="width:640px;height:400px"><img src="data:image/png;base64,'+f[1]+'" style="width:640px;height:360px;display:block;image-rendering:pixelated"><div style="font:22px monospace;color:#FFF3D6;padding:6px 8px">'+(i+1)+'. '+f[0]+'</div></div>').join('')+'</body>');
await s.screenshot({path:path.join(D,'sheet.png')});console.log('errors',JSON.stringify(errs));await b.close();})();
