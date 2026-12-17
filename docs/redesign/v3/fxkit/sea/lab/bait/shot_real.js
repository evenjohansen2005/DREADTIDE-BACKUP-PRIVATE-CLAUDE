const {chromium}=require('/opt/node-tools/node_modules/playwright');
const U='http://127.0.0.1:8765/fxkit/sea/lab/bait/real.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
const clip={x:0,y:0,width:1280,height:720};
async function go(q){await p.goto(U+q);await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(350);}
async function small(tag){const s=await p.evaluate(()=>{const o=[];document.querySelectorAll('.bt-root *').forEach(e=>{if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){const f=parseFloat(getComputedStyle(e).fontSize);if(f<20)o.push(f+':'+e.textContent.slice(0,20))}});
 const ov=[];document.querySelectorAll('.bt-nw,.bt-nm,.bt-row').forEach(e=>{const r=e.getBoundingClientRect();let t=e.closest('.bt-tile,.bt-strip,.bt-btn');if(!t)return;const pr=t.getBoundingClientRect();if(r.right>pr.right-2)ov.push(e.textContent.slice(0,30)+' '+Math.round(r.right)+'>'+Math.round(pr.right))});
 document.querySelectorAll('.bt-ln').forEach(e=>{const r=e.getBoundingClientRect(),pr=e.closest('.bt-tile').getBoundingClientRect();if(r.bottom>pr.bottom-4)ov.push('LINE '+e.textContent.slice(0,30)+' '+Math.round(r.bottom)+'>'+Math.round(pr.bottom))});
 const sh=document.querySelector('.bt-sheet').getBoundingClientRect();return [o,ov,Math.round(sh.width*sh.height/(1280*720)*100)]});console.log(tag,JSON.stringify(s))}
await go('');await small('mid');await p.screenshot({path:'real.png',clip});
await go('?s=new');await small('new');await p.screenshot({path:'real_new.png',clip});
await go('?s=rich');await small('rich');await p.screenshot({path:'real_rich.png',clip});
// select a bait not owned (dashed), then the cannot-afford answer
await go('');await p.click('.bt-tile[data-id="star"]');await p.waitForTimeout(200);await p.screenshot({path:'real_select.png',clip});
await p.click('.bt-buy[data-n="10"]');await p.waitForTimeout(250);await small('poor');await p.screenshot({path:'real_poor.png',clip});
console.log('poor',await p.evaluate(()=>JSON.stringify([CALLS,ST.pearls,SNDS.slice(-2)])));
// the buy strip: frames of one +10 buy
const T=[40,120,200,280,360,460,620];
for(let i=0;i<T.length;i++){await go('');await p.click('.bt-buy[data-n="10"]');await p.waitForTimeout(T[i]);await p.screenshot({path:'_f'+i+'.png',clip:{x:0,y:0,width:1280,height:720}});}
const pg=await b.newPage({viewport:{width:1280,height:T.length*236+4}});
await pg.setContent('<body style="margin:0;background:#000;font:20px monospace;color:#fff">'+T.map((t,i)=>'<div style="position:relative;height:232px;margin-bottom:4px;overflow:hidden"><img src="http://127.0.0.1:8765/fxkit/sea/lab/bait/_f'+i+'.png" style="position:absolute;left:0;top:0;clip-path:inset(0 0 600px 0)"><img src="http://127.0.0.1:8765/fxkit/sea/lab/bait/_f'+i+'.png" style="position:absolute;left:0;top:-476px;clip-path:inset(570px 0 0 0)"><div style="position:absolute;left:300px;top:40px;background:#000;padding:2px 6px">'+t+' ms after the tap on +10</div></div>').join('')+'</body>');
await pg.waitForTimeout(700);await pg.screenshot({path:'real_buy_strip.png'});await pg.close();
// the loop a player does: new player buys x1 of the crust (auto on the hook), taps another tile, re-buys fast, takes off, closes
await go('?s=new');await p.click('.bt-tile[data-id="crust"]');await p.click('.bt-buy[data-n="1"]');await p.waitForTimeout(100);
let r=await p.evaluate(()=>JSON.stringify([CALLS,ST]));console.log('new buy',r);
await p.click('.bt-buy[data-n="1"]');await p.click('.bt-buy[data-n="1"]');await p.click('.bt-buy[data-n="1"]');await p.waitForTimeout(100);
await p.click('.bt-tile[data-id="tear"]');await p.waitForTimeout(100);
await p.click('.bt-tile[data-id="crust"]');await p.waitForTimeout(100);console.log('off',await p.evaluate(()=>JSON.stringify([ST,CALLS.slice(-2),SNDS.map(s=>s[0]+'@'+(s[2]||1).toFixed(2)).join(' ')])));
await p.click('.bt-tile[data-id="crust"]');await p.waitForTimeout(100);console.log('on again',await p.evaluate(()=>JSON.stringify(ST)));
// outside change (Auto fishing uses a bait): the box follows
await p.evaluate(()=>{ST.owned.crust--;ST.pearls+=5});await p.waitForTimeout(700);console.log('poll',await p.evaluate(()=>document.querySelector('.bt-cnt').textContent+' '+document.querySelector('.bt-wallet').textContent));
await p.click('.bt-x');console.log('closed',await p.evaluate(()=>JSON.stringify([window.CLOSED,document.getElementById('host').children.length,BAIT.isOpen()])));
// icon contract
console.log('icon',await p.evaluate(()=>{var c=BAIT.icon('chili',48),d=BAIT.icon('nope',40);return [c.tagName,c.width,c.height,d.width,BAIT.list.length,BAIT.roll(function(){return .999}),BAIT.roll(function(){return 0})].join()}));
await b.close()})();
