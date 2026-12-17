// the still pictures and the checks: node shot_real.js
const {chromium}=require('/opt/node-tools/node_modules/playwright');
const U='http://127.0.0.1:8765/fxkit/sea/lab/inventory/real.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
async function go(q){await p.goto(U+q);await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(400);}
async function small(tag){const s=await p.evaluate(()=>{const o=[];document.querySelectorAll('.iv-root *').forEach(e=>{if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){const f=parseFloat(getComputedStyle(e).fontSize);if(f<20)o.push(f+':'+e.textContent.slice(0,20))}});
 const ov=[];document.querySelectorAll('.iv-nm').forEach(e=>{if(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)ov.push(e.textContent)});document.querySelectorAll('.iv-bot').forEach(e=>{if(e.scrollWidth>e.clientWidth+1)ov.push('BOT '+e.textContent)});
 document.querySelectorAll('.iv-sell,.iv-all,.iv-plate').forEach(e=>{const i=e.querySelector('.iv-in>div')||e;if(i.scrollWidth>i.clientWidth+1)ov.push('BTN '+i.textContent)});return [o,[...new Set(ov)]]});if(s[0].length||s[1].length)console.log(tag,JSON.stringify(s))}
const st=()=>p.evaluate(()=>JSON.stringify([INVENTORY.test.state(),SOLD.map(a=>a.length),WALLET,API.bag.length]));
await go('');await small('mid');await p.click('.iv-card >> nth=1');await p.click('.iv-card >> nth=6');await p.waitForTimeout(900);await small('picked');await p.screenshot({path:'real.png'});
await go('?s=empty');await small('empty');await p.waitForTimeout(600);await p.screenshot({path:'real_empty.png'});
await go('?s=many');await small('many');await p.screenshot({path:'real_many.png'});
const t0=Date.now();await p.click('[data-sort=val]');await p.waitForTimeout(100);console.log('sort value 200 cards ms',Date.now()-t0-100,await p.evaluate(()=>[...document.querySelectorAll('.iv-card')].slice(0,3).map(e=>e.querySelector('.iv-val').textContent).join(' ')));
await p.mouse.move(800,400);await p.mouse.wheel(0,2000);await p.waitForTimeout(200);await p.screenshot({path:'_many_scrolled.png'});
// SELL ALL with rare fish: asks once
await p.click('.iv-all');await p.waitForTimeout(200);console.log('guard',await st());await p.screenshot({path:'_guard.png'});
await p.click('.iv-all');await p.waitForTimeout(500);console.log('selling',await st());
const T=await p.evaluate(()=>INVENTORY.test.state().T);for(const [n,t] of [['a',T.thr+900],['b',T.thr+2000],['c',T.chomp+150],['d',T.burp+300]]){await p.evaluate(t=>INVENTORY.test.seek(t),t);await p.waitForTimeout(60);await p.screenshot({path:'_many_'+n+'.png'});}
await p.evaluate(()=>INVENTORY.test.seek(99999));await p.waitForTimeout(100);console.log('many done',await st());await p.screenshot({path:'_many_after.png'});
// skip: a tap during the show pays at once
await go('');await p.click('.iv-card >> nth=2');await p.click('.iv-sell');await p.waitForTimeout(300);console.log('mid-show',await st());await p.mouse.click(700,300);await p.waitForTimeout(200);console.log('after skip',await st());await p.screenshot({path:'_skip.png'});
// the skip tap must not also pick the card under it
console.log('picked after skip',await p.evaluate(()=>INVENTORY.test.state().picked));
// a locked card cannot be picked; the lock calls onLock
await p.click('.iv-card >> nth=0');console.log('pick locked',await p.evaluate(()=>INVENTORY.test.state().picked));
await p.click('.iv-card >> nth=1 >> .iv-lock');console.log('locks',await p.evaluate(()=>JSON.stringify(LOCKS)));
// real time, no seek: the whole show ends by itself and pays once
await p.click('.iv-card >> nth=3');await p.click('.iv-sell');await p.waitForTimeout(3300);console.log('real-time end',await st());
// close mid-show: paid, nothing left
await p.click('.iv-card >> nth=3');await p.click('.iv-sell');await p.waitForTimeout(200);await p.evaluate(()=>INVENTORY.close());console.log('closed mid-show',await p.evaluate(()=>JSON.stringify([SOLD.map(a=>a.length),document.getElementById('host').children.length])));
await go('?wallet=0&s=few');await p.click('.iv-card >> nth=0');await p.click('.iv-sell');await p.evaluate(()=>INVENTORY.test.seek(99999));await p.waitForTimeout(100);await p.screenshot({path:'_nowallet.png'});
await p.click('.iv-x');console.log('X',await p.evaluate(()=>JSON.stringify([window.CLOSED,document.getElementById('host').children.length])));
await b.close()})();
