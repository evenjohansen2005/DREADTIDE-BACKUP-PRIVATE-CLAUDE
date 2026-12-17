const {chromium}=require('/opt/node-tools/node_modules/playwright');
const U='http://127.0.0.1:8765/fxkit/sea/lab/log/real.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
const clip={x:0,y:0,width:1280,height:720};
async function go(q){await p.goto(U+q);await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(300);}
async function small(tag){const s=await p.evaluate(()=>{const o=[];document.querySelectorAll('.lg-root *').forEach(e=>{if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){const f=parseFloat(getComputedStyle(e).fontSize);if(f<20)o.push(f+':'+e.textContent.slice(0,20))}});
 const ov=[];document.querySelectorAll('.lg-nw').forEach(e=>{const r=e.getBoundingClientRect(),pr=e.parentElement.getBoundingClientRect();if(r.right>1262||r.width>pr.width+40)ov.push(e.textContent.slice(0,30)+' '+Math.round(r.right))});return [o,ov]});if(s[0].length||s[1].length)console.log(tag,JSON.stringify(s))}
await go('');await small('mid');await p.screenshot({path:'real.png',clip});
await go('?s=gold');await small('gold');await p.screenshot({path:'real_gold.png',clip});
await go('?s=gold');await p.click('.lg-lad:last-child');await p.waitForTimeout(200);await small('more');await p.screenshot({path:'real_more.png',clip});
await go('');await p.click('.lg-kc >> nth=1');await p.waitForTimeout(400);await small('detail');await p.screenshot({path:'real_detail.png',clip});
await go('?z=5');await small('abyss');await p.screenshot({path:'real_abyss.png',clip});
await go('?s=claim');await small('claim');await p.screenshot({path:'real_claim.png',clip});
const T=[150,400,520,700,950,1150,1420,1900];
for(let i=0;i<T.length;i++){await go('?s=claim');await p.click('.lg-btn');await p.waitForTimeout(T[i]);await p.screenshot({path:'_f'+i+'.png',clip});}
console.log('claims',await p.evaluate(()=>JSON.stringify([CLAIMS,SNDS,API.claimed])));
// skip: tap during the show
await go('?s=claim');await p.click('.lg-btn');await p.waitForTimeout(300);await p.mouse.click(700,300);await p.waitForTimeout(500);
console.log('after skip',await p.evaluate(()=>JSON.stringify([document.querySelector('.lg-count').textContent,!!document.querySelector('.lg-fx'),!!document.querySelector('.lg-det'),CLAIMS.length])));
await p.screenshot({path:'real_skip.png',clip});
// close: nothing left
await p.click('.lg-sheet > .lg-in > .lg-fr.lg-tap');console.log('closed',await p.evaluate(()=>JSON.stringify([window.CLOSED,document.getElementById('host').children.length])));
await b.close()})();
