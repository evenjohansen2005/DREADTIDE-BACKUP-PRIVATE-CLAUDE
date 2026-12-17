/* The 150 s scripted run (brief 061/062): 1280x720 and 844x390 at the same time, error listeners, robot script, numbers + pictures.
   cd "/home/user/Ny mappe" && node docs/redesign/v3/fxkit/pages/fight/lab/core2/l/run.js */
const {chromium}=require('playwright'); const fs=require('fs'); const DIR=__dirname, URL='http://127.0.0.1:8765/fxkit/pages/fight/lab/core2/l/index.html', DUR=150;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function open(b,w,h,name){const p=await b.newPage({viewport:{width:w,height:h}});const errs={pe:[],ce:[],rf:[]};
  p.on('pageerror',e=>errs.pe.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.ce.push(m.text())});p.on('requestfailed',r=>errs.rf.push(r.url()));
  await p.goto(URL);await p.waitForFunction('window.CORE2&&CORE2.ready',null,{timeout:60000});return {p,errs,name};}
const st=p=>p.evaluate('CORE2.state()');
async function script(P,isDesk){const p=P.p,t0=Date.now(),el=()=>(Date.now()-t0)/1000;const shots={first5:[],sizes:[]},sizesPct=[];let bossShot=false,phoneShot=false;
  /* first five seconds: 12 frames */
  if(isDesk){for(let i=0;i<12;i++){const at=i*5/11;while(el()<at)await sleep(10);shots.first5.push(await p.screenshot());}}
  let mode='auto',lastTap=0,sz=[];
  while(el()<DUR){const t=el(),s=await st(p);
    /* sizes: 20-34 s, keys and button */
    if(t>20&&!sz[0]){sz[0]=1;await p.keyboard.press('1');}
    if(t>24&&!sz[1]){sz[1]=1;await p.evaluate('CORE2.size(2)');}
    if(t>28&&!sz[2]){sz[2]=1;await p.keyboard.press('2');}
    if(isDesk&&t>32&&!sz[3]&&!s.skill&&!s.slow&&!s.boss&&!s.reward&&s.foes>=2){sz[3]=1;await p.evaluate('CORE2.hold(true)');for(const k of [0,1,2]){await p.evaluate(`CORE2.size(${k});CORE2.snap()`);await sleep(250);const ss=await st(p);sizesPct.push(ss.heroPct);shots.sizes.push(await p.screenshot());}await p.evaluate('CORE2.size(1);CORE2.snap();CORE2.hold(false)');}
    /* boss picture: during the eye tell, as the beam fires */
    if(isDesk&&!bossShot&&s.boss&&s.boss.ph==='tell'){await sleep(700);shots.boss=await p.screenshot();bossShot=true;}
    if(!isDesk&&!phoneShot&&t>40&&s.skill){await sleep(450);shots.phone=await p.screenshot();phoneShot=true;}
    /* 60-100 s MANUAL: wait for FINISH, else fire after 3 s full; 100-112 s 2x; then AUTO */
    if(t>60&&mode==='auto'&&t<100){mode='manual';await p.evaluate('CORE2.auto(false)');}
    if(t>100&&mode==='manual'){mode='auto2';await p.evaluate('CORE2.auto(true);CORE2.speed(2)');}
    if(t>112&&mode==='auto2'){mode='auto3';await p.evaluate('CORE2.speed(1)');}
    if(mode==='manual'&&!s.skill&&t-lastTap>0.4){const low=await p.evaluate("CORE2.anyLow()");const full=s.cards.map((c,i)=>c.ch>=1?i:-1).filter(i=>i>=0);
      if(full.length&&(low||full.length>=2)){await p.evaluate(`CORE2.tap(${full[0]})`);lastTap=t;}}
    await sleep(200);}
  return {shots,sizesPct};}
function stats(log,dur){const k=log.filter(e=>e.e==='kill').map(e=>e.t),c=log.filter(e=>e.e==='card').map(e=>e.t);
  const gap=(a)=>{let g=0,prev=0;a.concat([dur]).forEach(x=>{g=Math.max(g,x-prev);prev=x;});return +g.toFixed(2);};
  const sp={};log.filter(e=>e.e==='special').forEach(e=>sp[e.v]=(sp[e.v]||0)+1);const cards={};log.filter(e=>e.e==='card').forEach(e=>cards[e.v]=(cards[e.v]||0)+1);
  const f=e=>{const x=log.find(q=>q.e===e);return x?x.t:null;};
  return {firstKill:k[0],firstCard:c[0],bossIn:f('boss_in'),bossDead:f('boss_dead'),reward:f('reward'),kills:k.length,killsPer10s:+(k.length/(dur/10)).toFixed(2),longestNoKill:gap(k),longestNoCard:gap(c),cards,hurts:log.filter(e=>e.e==='hurt').length,hits:log.filter(e=>e.e==='hit').length,bossDeaths:log.filter(e=>e.e==='boss_dead').length,waves:log.filter(e=>e.e==='wave').length,specialTotal:Object.values(sp).reduce((a,b)=>a+b,0),special:sp};}
async function montage(b,imgs,cols,w,h,out){const p=await b.newPage({viewport:{width:cols*w,height:Math.ceil(imgs.length/cols)*h}});
  const html='<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat('+cols+','+w+'px)">'+imgs.map(i=>'<img style="width:'+w+'px;height:'+h+'px" src="data:image/png;base64,'+i.toString('base64')+'">').join('')+'</body>';
  await p.setContent(html);await p.screenshot({path:out});await p.close();}
(async()=>{const b=await chromium.launch();const D=await open(b,1280,720,'desk'),Ph=await open(b,844,390,'phone');
  const [rd,rp]=await Promise.all([script(D,true),script(Ph,false)]);
  const out={};for(const [P,r] of [[D,rd],[Ph,rp]]){const log=await P.p.evaluate('CORE2.log()');const s=await st(P.p);out[P.name]={stats:stats(log,DUR),end:s,errors:{pageerror:P.errs.pe.length,consoleError:P.errs.ce.length,failedRequest:P.errs.rf.length,list:P.errs},sizesPct:r.sizesPct,engineErrors:await P.p.evaluate('CORE2.errors()')};fs.writeFileSync(DIR+'/log_'+P.name+'.json',JSON.stringify(log));}
  if(rd.shots.first5.length)await montage(b,rd.shots.first5,4,480,270,DIR+'/first5.png');
  if(rd.shots.sizes.length)await montage(b,rd.shots.sizes,3,640,360,DIR+'/sizes.png');
  if(rd.shots.boss)fs.writeFileSync(DIR+'/boss.png',rd.shots.boss);
  if(rp.shots.phone)fs.writeFileSync(DIR+'/phone.png',rp.shots.phone);
  fs.writeFileSync(DIR+'/run_result.json',JSON.stringify(out,null,1));console.log(JSON.stringify(out,null,1));await b.close();})();
