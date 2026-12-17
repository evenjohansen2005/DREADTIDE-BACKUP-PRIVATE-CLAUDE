// Makes every picture of this folder. Run: node shots.js   (server on 8765, root = docs/redesign/v3)
const {chromium}=require('/opt/node-tools/node_modules/playwright');
const U='http://127.0.0.1:8765/fxkit/sea/lab/shops/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
const clip={x:0,y:0,width:1280,height:720},frames=[];
async function go(q){await p.goto(U+q);await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(400);}
async function keep(label){frames.push([label,(await p.screenshot({clip})).toString('base64')]);}
async function full(q,out,w,h){const s=await b.newPage({viewport:{width:w,height:h}});await s.goto(U+q);await s.waitForFunction(()=>window.READY,null,{timeout:20000});await s.waitForTimeout(400);await s.screenshot({path:out,fullPage:true});await s.close();}
await full('concepts.html?k=bait','concepts_bait.png',1980,900);await full('concepts.html?k=pearl','concepts_pearl.png',1980,900);await full('baits.html','baits_closeup.png',1920,1000);
// the finals (at rest)
await go('tackle.html');await p.evaluate(()=>{TACKLE.test.pick('sinker');TACKLE.test.seek(600)});await p.waitForTimeout(100);await p.screenshot({path:'final_bait.png',clip});
await go('pearl.html');await p.evaluate(()=>PEARLSHOP.test.seek(5200));await p.waitForTimeout(100);await p.screenshot({path:'final_pearl.png',clip});
// the sheet: key moments
await go('tackle.html?s=new');await keep('1 BAIT: a new player, 0 pearls: the pick is the worm');
await go('tackle.html');await p.evaluate(()=>TACKLE.test.pick('sinker'));await p.waitForTimeout(80);await keep('2 BAIT: GO DEEPER, the pick has the TRY THIS note');
await p.evaluate(()=>{TACKLE.test.seek(0);});await p.click('.tk-buy[data-n="10"]');await p.evaluate(()=>TACKLE.test.seek(420));await p.waitForTimeout(60);await keep('3 BAIT: BUY 10, the sinkers hop into the tin (frozen at 420 ms)');
await p.evaluate(()=>TACKLE.test.seek(null));await p.waitForTimeout(900);await p.click('.tk-hookbtn');await p.waitForTimeout(350);await keep('4 BAIT: PUT ON HOOK: a gold compartment, a gold counter');
await p.click('.tk-tab[data-tab="risky"]');await p.waitForTimeout(100);await keep('5 BAIT: RISKY, the bad half of a bait is orange');
await go('tackle.html?s=poor');await p.evaluate(()=>TACKLE.test.pick('tear'));await p.waitForTimeout(80);await p.evaluate(()=>TACKLE.test.pick('dynamite'));await p.click('.tk-buy[data-n="1"]');await p.waitForTimeout(250);await keep('6 BAIT: too few pearls: refused, NEED 7 MORE; a hidden bait is ???');
await go('pearl.html?s=new');await keep('7 PEARLS: nothing bought: one pipe, an empty jar, a sleeping snail, a bare pole');
await go('pearl.html');await p.evaluate(()=>PEARLSHOP.test.seek(5200));await p.waitForTimeout(60);await keep('8 PEARLS: in the middle: the one you can pay for glows and is chosen');
await p.evaluate(()=>PEARLSHOP.test.seek(5200));await p.click('.ps-buy');await p.evaluate(()=>PEARLSHOP.test.seek(5200+330));await p.waitForTimeout(60);await keep('9 PEARLS: BUY: the flash and the ring of bubbles, a third pipe stands (frozen at 330 ms)');
await p.evaluate(()=>PEARLSHOP.test.seek(null));await p.waitForTimeout(1000);await keep('10 PEARLS: after: three pipes blow, the next one you can pay for glows');
await go('pearl.html?s=almost');await p.click('.ps-plate[data-id="pbFat"]');await p.evaluate(()=>PEARLSHOP.test.seek(3000));await p.click('.ps-buy');await p.evaluate(()=>PEARLSHOP.test.seek(3000+520));await p.waitForTimeout(60);await keep('11 PEARLS: the last level of the clam: gold rain, a pennant, FINISHED (frozen at 520 ms)');
await go('pearl.html?s=max');await p.evaluate(()=>PEARLSHOP.test.seek(7000));await p.waitForTimeout(60);await keep('12 PEARLS: all finished: five pennants, five gold planks');
const s=await b.newPage({viewport:{width:2580,height:1000}});
await s.setContent('<body style="margin:0;background:#000;display:flex;flex-wrap:wrap;align-content:flex-start;gap:6px;padding:6px;width:2580px;font:26px monospace;color:#fff">'+frames.map(f=>'<div style="width:852px"><img src="data:image/png;base64,'+f[1]+'" style="width:852px;display:block"><div style="padding:4px 6px 10px;font-size:22px">'+f[0]+'</div></div>').join('')+'</body>');
await s.screenshot({path:'sheet.png',fullPage:true});await b.close();console.log('done',frames.length)})();
