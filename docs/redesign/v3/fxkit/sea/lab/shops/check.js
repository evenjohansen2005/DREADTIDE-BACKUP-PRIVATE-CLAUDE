// The robot check of the two shops. Run: node check.js   (the server must be up on 8765, root = docs/redesign/v3). It must end with: errors []
// Real mouse clicks only (no element.click()), except where a test hook is named.
const {chromium}=require('/opt/node-tools/node_modules/playwright');
const U='http://127.0.0.1:8765/fxkit/sea/lab/shops/';
const errors=[],fails=[];let n=0;
function ok(name,cond,info){n++;if(!cond)fails.push(name+(info!==undefined?' -> '+JSON.stringify(info):''));console.log((cond?'ok   ':'FAIL ')+name+(info!==undefined&&!cond?' '+JSON.stringify(info):''));}
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>errors.push(String(e.message)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
async function go(q){await p.goto(U+q);await p.waitForFunction(()=>window.READY,null,{timeout:20000});await p.waitForTimeout(350);}
const ev=f=>p.evaluate(f);
async function tap(sel){const e=await p.$(sel);if(!e)return false;const r=await e.boundingBox();if(!r)return false;await p.mouse.click(r.x+r.width/2,r.y+r.height/2);return true;}
// every text of the pop-up: its size, and does it stay inside the stage and inside its own box
const audit=root=>p.evaluate(root=>{const R=document.querySelector(root);if(!R)return{min:0,bad:['closed']};let min=999;const bad=[];R.querySelectorAll('*').forEach(e=>{if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const f=parseFloat(getComputedStyle(e).fontSize);min=Math.min(min,f);const r=e.getBoundingClientRect();if(r.left<40||r.right>1240||r.top<12||r.bottom>700)bad.push('off board: '+e.textContent.slice(0,20));
 const c=e.closest('.tk-cell,.tk-btn,.tk-tab,.tk-counter,.ps-plate,.ps-btn,.ps-strip');if(c&&c!==e){const C=c.getBoundingClientRect();if(r.left<C.left-1||r.right>C.right+1)bad.push('wider than its box: '+e.textContent.slice(0,24)+' '+Math.round(r.width)+'>'+Math.round(C.width));}if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).whiteSpace==='nowrap'&&getComputedStyle(e).position==='absolute'&&e.clientWidth>0&&e.style.width)bad.push('clipped: '+e.textContent.slice(0,20));});return{min,bad};},root);

// ============================ THE TACKLE BOX ============================
console.log('--- TACKLE');
for(let i=0;i<3;i++){await go('tackle.html?s='+['new','mid','rich'][i]);const a=await audit('.tk-root');ok('fresh load '+(i+1)+' opens, texts fit, smallest text >= 20 ('+a.min+')',a.min>=20&&!a.bad.length,a);}
// every tab of every state: texts fit
for(const s of['new','mid','found','deep']){await go('tackle.html?s='+s);for(const t of['deep','pearls','fish','risky']){await tap('.tk-tab[data-tab="'+t+'"]');await p.waitForTimeout(60);const a=await audit('.tk-root');const cells=await ev(()=>TACKLE.test.state().cells.length);ok('state '+s+' tab '+t+': '+cells+' compartments (<= 6), texts fit',cells<=6&&cells>0&&!a.bad.length&&a.min>=20,a);}}
// too few pearls: refused, nothing changes
await go('tackle.html?s=poor');await tap('.tk-tab[data-tab="deep"]');await tap('.tk-cell[data-id="sinker"]');await tap('.tk-buy[data-n="1"]');await p.waitForTimeout(100);
let s=await ev(()=>({S:JSON.parse(JSON.stringify(S)),log:LOG.slice(),txt:document.querySelector('.tk-buy[data-n="1"]').textContent}));
ok('buy with too few pearls is refused (5 pearls, a sinker is 6)',s.S.pearls===5&&!s.S.bait.sinker&&s.log.length===1&&s.log[0][0]==='refused'&&/NEED 1 MORE/.test(s.txt),s);
await tap('.tk-buy[data-n="10"]');s=await ev(()=>({p:S.pearls,b:S.bait.sinker||0}));ok('buy 10 with too few pearls is refused',s.p===5&&s.b===0,s);
// the exact price, and an empty hook takes what was bought
await p.waitForTimeout(950);await tap('.tk-cell[data-id="crust"]');await tap('.tk-buy[data-n="1"]');await p.waitForTimeout(80);
s=await ev(()=>({p:S.pearls,b:S.bait.crust,on:S.baitOn,log:LOG[LOG.length-1],st:TACKLE.test.state()}));
ok('buying 1 bread crust spends exactly 1 pearl and puts it on the empty hook',s.p===4&&s.b===1&&s.on==='crust'&&s.log[0]==='buy'&&s.log[3]===1&&s.st.equipped==='crust',s);
await go('tackle.html');await tap('.tk-tab[data-tab="deep"]');await tap('.tk-cell[data-id="dynamite"]');await tap('.tk-buy[data-n="10"]');await p.waitForTimeout(80);
s=await ev(()=>({p:S.pearls,b:S.bait.dynamite,on:S.baitOn,cost:BAIT.cost('dynamite',10)}));ok('BUY 10 dynamite spends exactly 120 (137 -> 17), 2 -> 12 owned, the hook keeps the shrimp',s.p===17&&s.b===12&&s.cost===120&&s.on==='shrimp',s);
await p.waitForTimeout(900);
// equip
await tap('.tk-hookbtn');await p.waitForTimeout(60);s=await ev(()=>({on:S.baitOn,flag:!!document.querySelector('.tk-cell[data-id="dynamite"] .tk-flag'),btn:document.querySelector('.tk-hookbtn').textContent}));ok('PUT ON HOOK equips the chosen bait and flags its compartment',s.on==='dynamite'&&s.flag&&s.btn==='TAKE OFF',s);
await tap('.tk-hookbtn');await p.waitForTimeout(60);s=await ev(()=>({on:S.baitOn,btn:document.querySelector('.tk-hookbtn').textContent}));ok('TAKE OFF empties the hook',s.on===null&&s.btn==='PUT ON HOOK',s);
await tap('.tk-cell[data-id="tear"]');await p.waitForTimeout(450);s=await ev(()=>({sel:TACKLE.test.state().sel,buy:document.querySelectorAll('.tk-buy').length,name:document.querySelector('.tk-name').textContent,on:S.baitOn}));ok('an unknown bait shows ??? and cannot be bought or put on',s.sel==='tear'&&s.buy===0&&s.name==='???'&&s.on===null,s);
// the pick
for(const c of[['new','worm','YOU NEED PEARLS'],['mid','sinker','YOU NEED DEPTH'],['deep','star','YOU WANT RARE FISH']]){await go('tackle.html?s='+c[0]);s=await ev(()=>TACKLE.test.state());ok('the pick in state '+c[0]+' is '+c[1]+' ('+c[2]+')',s.rec===c[1]&&s.why===c[2]&&await ev(()=>document.querySelectorAll('.tk-try').length<=1),s);}
// closing in the middle of the show
await go('tackle.html');await tap('.tk-tab[data-tab="pearls"]');await tap('.tk-cell[data-id="worm"]');await tap('.tk-buy[data-n="10"]');await p.waitForTimeout(120);const busy=await ev(()=>TACKLE.test.state().busy);await tap('.tk-x');await p.waitForTimeout(700);
s=await ev(()=>({p:S.pearls,b:S.bait.worm,closed:CLOSED,kids:document.getElementById('host').children.length,open:TACKLE.isOpen()}));ok('closing in the middle of the hop loses nothing (137 - 20 = 117 pearls, 10 worms, the host is empty)',busy&&s.p===117&&s.b===10&&s.closed===1&&s.kids===0&&!s.open,s);
await tap('#obtn');await p.waitForTimeout(300);ok('it opens again after that',await ev(()=>TACKLE.isOpen()&&TACKLE.test.state().owned.worm===10));
// seek: a frozen clock gives the same picture twice
await ev(()=>TACKLE.test.seek(1000));const f1=(await p.screenshot()).toString('base64');await p.waitForTimeout(400);const f2=(await p.screenshot()).toString('base64');await ev(()=>TACKLE.test.seek(null));ok('seek(ms) freezes the picture',f1===f2);
// the hooks
await ev(()=>{TACKLE.test.pick('oyster')});s=await ev(()=>{const a=S.pearls,r=TACKLE.test.buy(1);return{r,d:a-S.pearls,st:TACKLE.test.state()}});ok('test.pick / test.buy / test.state work',s.r===true&&s.d===6&&s.st.sel==='oyster'&&s.st.tab==='pearls',s);
// fuzz: 150 random real clicks, the books must balance
await go('tackle.html?s=rich');await ev(()=>{S.pearls=300;window.P0=300;window.O0=JSON.parse(JSON.stringify(S.bait))});let seed=12345;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
for(let i=0;i<150;i++){if(!(await ev(()=>TACKLE.isOpen())))await tap('#obtn');const r=rnd();if(r<.75){const els=await p.$$('.tk-tab,.tk-cell,.tk-buy,.tk-hookbtn');const e=els[Math.floor(rnd()*els.length)];const bb=e&&await e.boundingBox();if(bb)await p.mouse.click(bb.x+rnd()*bb.width,bb.y+rnd()*bb.height);}else await p.mouse.click(rnd()*1280,rnd()*720);if(rnd()<.2)await p.waitForTimeout(rnd()*200);if(i===75)await ev(()=>{S.pearls+=40;window.P0+=40});}
s=await ev(()=>{const spent=LOG.filter(l=>l[0]==='buy').reduce((a,l)=>a+l[3],0),got={};LOG.filter(l=>l[0]==='buy').forEach(l=>got[l[1]]=(got[l[1]]||0)+l[2]);let okOwn=true;BAIT.list.forEach(b=>{if((S.bait[b.id]||0)!==(O0[b.id]||0)+(got[b.id]||0))okOwn=false});return{pearls:S.pearls,spent,buys:LOG.filter(l=>l[0]==='buy').length,refused:LOG.filter(l=>l[0]==='refused').length,equips:LOG.filter(l=>l[0]==='equip').length,okOwn,bal:P0-spent===S.pearls,neg:S.pearls<0,on:S.baitOn,closes:CLOSED}});
ok('fuzz, 150 random clicks: pearls spent = the prices, owned = bought, never below 0 ('+s.buys+' buys, '+s.refused+' refused, '+s.equips+' equips, '+s.closes+' closes)',s.bal&&s.okOwn&&!s.neg&&s.buys>0&&s.refused>0,s);
if(!(await ev(()=>TACKLE.isOpen())))await tap('#obtn');await p.waitForTimeout(1000);const af=await audit('.tk-root');ok('after the fuzz the box is whole and its texts fit',!af.bad.length&&af.min>=20,af);
// words on screen, before and after
await go('tackle.html?old=1');const wOld=await ev(()=>{let n=0;const w=document.createTreeWalker(document.querySelector('.bt-root'),NodeFilter.SHOW_TEXT);let t;while(t=w.nextNode()){const s=t.textContent.trim();if(s)n+=s.split(/\s+/).length}return n});
await go('tackle.html');const wNew=[];for(const t of['deep','pearls','fish','risky']){await tap('.tk-tab[data-tab="'+t+'"]');await p.waitForTimeout(50);wNew.push(await ev(()=>TACKLE.test.words()));}
console.log('WORDS bait store: before '+wOld+' (old BAIT box, same state), after '+JSON.stringify(wNew)+' (one number a tab), smallest text '+(await ev(()=>TACKLE.test.minFont()))+' px');ok('the tackle box shows fewer than half the words of the old box',Math.max(...wNew)<wOld/2,{wOld,wNew});

// ============================ THE BUBBLE WORKS ============================
console.log('--- PEARLSHOP');
for(const st of['new','mid','rich','max','poor','almost']){await go('pearl.html?s='+st);for(const id of['pbFat','pbSlow','pbMore','pbGold','pbNet']){await tap('.ps-plate[data-id="'+id+'"]');await p.waitForTimeout(40);}const a=await audit('.ps-root');ok('fresh load, state '+st+': opens, texts fit, smallest text >= 20 ('+a.min+')',a.min>=20&&!a.bad.length,a);}
await go('pearl.html?s=poor');await tap('.ps-plate[data-id="pbMore"]');await tap('.ps-buy');await p.waitForTimeout(80);
s=await ev(()=>({p:S.pearls,l:S.pbMore,log:LOG.slice(),txt:document.querySelector('.ps-buy').textContent}));ok('buy with too few pearls is refused (5 pearls, MORE BUBBLES is 6): onBuy is not even called',s.p===5&&s.l===0&&s.log.length===0&&/NEED 1 MORE/.test(s.txt),s);
await tap('.ps-hit[data-id="pbSlow"]');await p.waitForTimeout(50);await tap('.ps-buy');await p.waitForTimeout(80);
s=await ev(()=>({p:S.pearls,l:S.pbSlow,log:LOG.slice(),st:PEARLSHOP.test.state()}));ok('a tap on the part in the window chooses it; buying SLOW BUBBLES spends exactly 4 (5 -> 1), level 0 -> 1, next price 7',s.p===1&&s.l===1&&s.log.length===1&&s.log[0][2]===4&&s.st.prices.pbSlow===7&&s.st.sel==='pbSlow',s);
// levels cap
await go('pearl.html?s=rich');for(const id of['pbFat','pbSlow','pbMore','pbGold','pbNet']){await tap('.ps-plate[data-id="'+id+'"]');for(let i=0;i<8;i++){await tap('.ps-buy');await p.waitForTimeout(15);}}
await p.waitForTimeout(200);s=await ev(()=>({S:JSON.parse(JSON.stringify(S)),spent:LOG.filter(l=>l[0]==='buy').reduce((a,l)=>a+l[2],0),refused:LOG.filter(l=>l[0]==='refused').length,buyBtn:document.querySelectorAll('.ps-buy').length,stamp:!!document.querySelector('.ps-stamp'),gold:document.querySelectorAll('.ps-plate.ps-gold').length}));
ok('levels cap: 8 taps on each, every part stops at its top level (3 5 5 3 4), then there is no BUY button but a FINISHED stamp, five gold planks',s.S.pbMore===3&&s.S.pbSlow===5&&s.S.pbGold===5&&s.S.pbFat===3&&s.S.pbNet===4&&s.buyBtn===0&&s.stamp&&s.gold===5&&99999-s.spent===s.S.pearls,s);
s=await ev(()=>{const r=PEARLSHOP.test.buy();return{r,l:S.pbNet,n:LOG.length}});ok('test.buy() on a finished part does nothing',s.r===false&&s.l===4,s);
// closing in the middle of the show
await go('pearl.html');await tap('.ps-buy');await p.waitForTimeout(150);const busy2=await ev(()=>PEARLSHOP.test.state().busy);await tap('.ps-x');await p.waitForTimeout(700);
s=await ev(()=>({p:S.pearls,l:S.pbMore,closed:CLOSED,kids:document.getElementById('host').children.length,open:PEARLSHOP.isOpen()}));ok('closing in the middle of the show loses nothing (60 - 11 = 49 pearls, MORE BUBBLES 1 -> 2, the host is empty)',busy2&&s.p===49&&s.l===2&&s.closed===1&&s.kids===0&&!s.open,s);
await tap('#obtn');await p.waitForTimeout(300);ok('it opens again after that',await ev(()=>PEARLSHOP.isOpen()));
await ev(()=>PEARLSHOP.test.seek(2000));const g1=(await p.screenshot()).toString('base64');await p.waitForTimeout(400);const g2=(await p.screenshot()).toString('base64');await ev(()=>PEARLSHOP.test.seek(null));ok('seek(ms) freezes the picture',g1===g2);
s=await ev(()=>{PEARLSHOP.test.pick('pbGold');const a=S.pearls,pr=PEARLSHOP.test.state().prices.pbGold,r=PEARLSHOP.test.buy();return{r,d:a-S.pearls,pr,st:PEARLSHOP.test.state()}});ok('test.pick / test.buy / test.state work',s.r===true&&s.d===s.pr&&s.st.sel==='pbGold',s);
// the glow: the cheapest you can pay for
await go('pearl.html');s=await ev(()=>({next:PEARLSHOP.test.state().next,glow:[...document.querySelectorAll('.ps-plate')].filter(e=>/2FB5AD|pulse/.test(e.className)||e.classList.contains('ps-sel')).map(e=>e.getAttribute('data-id'))}));ok('the part that glows is the cheapest one you can pay for (MORE BUBBLES at 11) and it is chosen when the shop opens',s.next==='pbMore'&&s.glow[0]==='pbMore',s);
// fuzz
await go('pearl.html?s=new');await ev(()=>{S.pearls=120;window.P0=120});
for(let i=0;i<150;i++){if(!(await ev(()=>PEARLSHOP.isOpen())))await tap('#obtn');const r=rnd();if(r<.75){const els=await p.$$('.ps-plate,.ps-hit,.ps-buy,.ps-buy');const e=els[Math.floor(rnd()*els.length)];const bb=e&&await e.boundingBox();if(bb)await p.mouse.click(bb.x+rnd()*bb.width,bb.y+rnd()*bb.height);}else await p.mouse.click(rnd()*1280,rnd()*720);if(rnd()<.2)await p.waitForTimeout(rnd()*200);if(i===60||i===110)await ev(()=>{S.pearls+=150;window.P0+=150});}
s=await ev(()=>{const spent=LOG.filter(l=>l[0]==='buy').reduce((a,l)=>a+l[2],0);return{pearls:S.pearls,spent,buys:LOG.filter(l=>l[0]==='buy').length,refused:LOG.filter(l=>l[0]==='refused').length,bal:P0-spent===S.pearls,lv:PUP.map(u=>S[u[0]]),cap:PUP.every(u=>S[u[0]]<=u[4]&&S[u[0]]>=0),sum:PUP.reduce((a,u)=>a+S[u[0]],0),closes:CLOSED}});
ok('fuzz, 150 random clicks: pearls spent = the prices, every level = its buys and <= its top, never below 0 ('+s.buys+' buys, '+s.closes+' closes, levels '+s.lv.join(' ')+')',s.bal&&s.cap&&s.pearls>=0&&s.buys===s.sum&&s.buys>0,s);
if(!(await ev(()=>PEARLSHOP.isOpen())))await tap('#obtn');await p.waitForTimeout(1100);const pf=await audit('.ps-root');ok('after the fuzz the shop is whole and its texts fit',!pf.bad.length&&pf.min>=20,pf);
// words: the old rows of sea.js, rebuilt from its own template ('NAME · LEVEL n' / text / 'n PEARLS', under 'BUBBLE UPGRADES paid in pearls · you have n')
await go('pearl.html');const pw=await ev(()=>{const old=['BUBBLE UPGRADES paid in pearls · you have '+S.pearls].concat(PUP.map(u=>u[1]+' · LEVEL '+S[u[0]]+' '+u[2]+' '+Math.round(u[3]*Math.pow(1.8,S[u[0]]))+' PEARLS')).join(' ').split(/\s+/).filter(w=>/\w/.test(w)).length;return{old,now:PEARLSHOP.test.words(),min:PEARLSHOP.test.minFont()}});
console.log('WORDS pearl upgrades: before '+pw.old+' (the five rows of sea.js and their heading), after '+pw.now+', smallest text '+pw.min+' px');ok('the bubble works shows fewer than half the words of the old rows',pw.now<pw.old/2,pw);
await b.close();
console.log('\n'+n+' checks, '+fails.length+' failed'+(fails.length?':\n  '+fails.join('\n  '):''));console.log('errors',JSON.stringify(errors));process.exit(fails.length||errors.length?1:0)})();
