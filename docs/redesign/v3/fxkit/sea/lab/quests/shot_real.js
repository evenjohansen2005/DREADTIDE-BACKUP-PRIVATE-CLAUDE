const {chromium}=require('/opt/node-tools/node_modules/playwright');
const U='http://127.0.0.1:8765/fxkit/sea/lab/quests/real.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CON',m.text())});
const clip={x:0,y:0,width:1280,height:720};
async function go(q){await p.goto(U+q);await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(350);}
async function small(tag){const s=await p.evaluate(()=>{const o=[],ov=[];document.querySelectorAll('.qb-root *').forEach(e=>{if([...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())){const f=parseFloat(getComputedStyle(e).fontSize);if(f<20)o.push(f+':'+e.textContent.slice(0,20));
 const r=e.getBoundingClientRect();let pp=e.closest('.qb-paper,.qb-btn');if(pp&&pp!==e){const R=pp.getBoundingClientRect();if(e.scrollWidth>e.clientWidth+1||r.left<R.left-1||r.right>R.right+1)ov.push(e.textContent.slice(0,24)+' sw'+e.scrollWidth+' cw'+e.clientWidth)}}});return [o,ov]});if(s[0].length||s[1].length)console.log(tag,JSON.stringify(s))}
async function strip(name,q,sel,T){const fs=[];for(let i=0;i<T.length;i++){await go(q);await p.click(sel);await p.waitForTimeout(T[i]);fs.push((await p.screenshot({clip})).toString('base64'));}
 const s=await b.newPage({viewport:{width:2560,height:720}});await s.setContent('<body style="margin:0;background:#000;display:flex;flex-wrap:wrap;align-content:flex-start">'+fs.map((f,i)=>'<div style="position:relative"><img src="data:image/png;base64,'+f+'" style="width:640px;height:360px;display:block"><div style="position:absolute;left:0;top:0;background:#000;color:#fff;font:20px monospace;padding:2px 6px">'+T[i]+' ms</div></div>').join('')+'</body>');await s.waitForTimeout(300);await s.screenshot({path:name});await s.close();}
await go('?closed');await p.screenshot({path:'real_closed.png',clip});console.log('closed children',await p.evaluate(()=>document.getElementById('host').children.length));
await go('');await small('mid');await p.screenshot({path:'real.png',clip});
await go('?s=new');await small('new');await p.screenshot({path:'real_new.png',clip});
await go('');await p.click('.qb-swap');await p.waitForTimeout(350);await small('swap');await p.screenshot({path:'real_swap.png',clip});
await p.click('.qb-paper[data-slot="1"]');await p.waitForTimeout(1200);console.log('after swap',await p.evaluate(()=>JSON.stringify([QUESTS.state().swaps,QUESTS.state().quick[1].t,QUESTS.busy()])));
await strip('real_claim_strip.png','','.qb-claim',[80,220,420,700,950,1200,1450,2100]);
await strip('real_seal_strip.png','?s=order','.qb-claim',[150,600,850,1000,1400,1800,2300,3500]);
await strip('real_lucky_strip.png','?s=lucky','.qb-claim',[220,560,700,1000]);
await strip('real_jackpot_strip.png','?s=jackpot','.qb-claim',[850,1000,1400,2000]);
await strip('real_chest_strip.png','?s=chest','.qb-open',[300,700,900,2500]);
// the full claim, then the state after
await go('');await p.click('.qb-claim');await p.waitForTimeout(2300);await small('done');await p.screenshot({path:'real_done.png',clip});
console.log('paid',await p.evaluate(()=>JSON.stringify([PAID,[...new Set(SNDS)],QUESTS.claimable(),QUESTS.state().stamps,CHG])));
// skip: a tap during the show
await go('');await p.click('.qb-claim');await p.waitForTimeout(300);await p.mouse.click(700,300);await p.waitForTimeout(300);
console.log('after skip',await p.evaluate(()=>JSON.stringify([QUESTS.busy(),PAID.length,document.querySelectorAll('.qb-paper').length,QUESTS.isOpen()])));await p.screenshot({path:'real_skip.png',clip});
// events while open, then all four finished
await p.evaluate(()=>{for(let i=0;i<12;i++)QUESTS.event('bubble',{k:0});for(let i=0;i<4;i++)QUESTS.event('grade',{g:3});for(let i=0;i<30;i++)QUESTS.event('catch',{id:'k'+i,tier:3,zone:i%3,v:1,kind:'fish',kg:9,first:true});QUESTS.event('catch',{id:'b',kind:'junk',zone:0,tier:0,v:0,kg:1});QUESTS.event('sweep',{});QUESTS.event('dive',{held:true});QUESTS.event('dive',{held:true});QUESTS.event('zone',{z:3,first:true})});
await p.waitForTimeout(200);await small('all');await p.screenshot({path:'real_all.png',clip});console.log('claimable',await p.evaluate(()=>QUESTS.claimable()));
// close by X, by a tap beside the board; nothing left
await p.waitForTimeout(500);await p.click('.qb-x');console.log('closed',await p.evaluate(()=>JSON.stringify([window.CLOSED,document.getElementById('host').children.length,QUESTS.isOpen()])));
// a robot: 300 claims with random events, every template must be completable and every text must fit
await go('?s=new');const rep=await p.evaluate(async()=>{const seen={},bad=[];let n=0,guard=0;QUESTS.K.lucky=1/6;
 function ev(){const r=Math.random(),z=Math.floor(Math.random()*(REACHED+1));if(r<.3)QUESTS.event('catch',{id:'f'+Math.floor(Math.random()*20),tier:Math.floor(Math.random()*Math.random()*6),zone:z,v:Math.random()<.1?1:0,kind:Math.random()<.1?'junk':'fish',kg:Math.random()*30*(z+1),first:Math.random()<.05});
  else if(r<.6)QUESTS.event('bubble',{k:Math.random()<.1?1:0});else if(r<.65)QUESTS.event('sweep',{});else if(r<.85)QUESTS.event('grade',{g:Math.floor(Math.random()*6)});else if(r<.95)QUESTS.event('dive',{held:Math.random()<.5});else if(r<.96&&REACHED<9){REACHED++;QUESTS.event('zone',{z:REACHED,first:true})}else QUESTS.event('cast',{})}
 while(n<300&&guard++<200000){ev();const S=QUESTS.state();S.quick.concat([S.order]).forEach(q=>seen[q.t]=(seen[q.t]||0)+1);
  document.querySelectorAll('.qb-txt').forEach(e=>{if(e.scrollWidth>e.clientWidth+1||e.offsetHeight>118)bad.push(e.textContent)});
  let c=document.querySelector('.qb-claim,.qb-open');if(c){c.click();n++;QUESTS.skip();}}
 return JSON.stringify({claims:n,events:guard,templates:Object.keys(seen).length,of:QUESTS.templates().length,missing:QUESTS.templates().map(t=>t.id).filter(t=>!seen[t]),bad:[...new Set(bad)],pearls:PAID.reduce((a,r)=>a+(r.pearls||0),0),bait:PAID.filter(r=>r.bait).length,beli:PAID.filter(r=>r.beli).length,st:QUESTS.state()})});
console.log('robot',rep);await p.screenshot({path:'real_robot_end.png',clip});
await b.close()})();
