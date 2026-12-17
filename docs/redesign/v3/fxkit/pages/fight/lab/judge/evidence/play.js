const {chromium}=require('/opt/node-tools/node_modules/playwright');const fs=require('fs');
const BASE='http://127.0.0.1:8765/fxkit/pages/fight/lab/';
const team=process.argv[2],sl=process.argv[3],mode=process.argv[4],dur=+(process.argv[5]||60)*1000,extra=process.argv[6]||'';
const READ={
 wild:(sl)=>`(()=>{const h=window['PAGE_FIGHT_WILD_${sl.toUpperCase()}'];if(!h)return null;const G=h.test.G(),r=G.counter||G.ring;return {t:W.t,done:G.done,log:G.log.slice(),left:r?((r.dur||h.test.knob.bossWind)-r.t):null,tapped:r?r.tapped:null,pips:G.pips||0,armed:G.armed||0,auto:G.auto,taps:G.taps}})()`,
 skill:()=>`(()=>{if(!window.PAGE_FIGHT)return null;return PAGE_FIGHT.test.state()})()`,
 spectacle:()=>`(()=>{if(!window.SLICE||!SLICE.S)return null;const S=SLICE.S;return {t:SLICE.G.t,ph:S.phase,ready:S.ready,warn:SLICE.G.figs.some(f=>f.warn),wl:S.windLeft,can:S.canCall&&!S.called,up:S.cardsUp,bounty:S.bounty,auto:S.auto,end:S.phase==='end'&&!SLICE.AGAIN.off,sl:S.superLog,ans:S.answerLog,pick:S.pickLog,cuts:S.cuts,figs:SLICE.G.figs.map(f=>f.kind+':'+Math.round(f.hp||0))}})()`};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];
p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
const out=`${team}_${sl}_${mode}${extra?'_x':''}`;fs.mkdirSync(out,{recursive:true});
await p.goto(BASE+team+'/'+sl+'/index.html'+(team==='wild'?'?mute=1':'')+extra);
const t0=Date.now();const rd=READ[team](sl);const samples=[];let lastShot=-999,n=0,did={},lastBlind=0,pick=0;
while(Date.now()-t0<dur){const now=Date.now()-t0;let s=null;try{s=await p.evaluate(rd)}catch(e){errs.push('eval '+e)}
 if(s){samples.push({ms:now,...s});
  if(mode==='blind'){if(now-lastBlind>280){lastBlind=now;const r=Math.random();
     if(team==='wild')await p.mouse.click(640,668);else if(team==='skill')await p.mouse.click(520+Math.random()*240,330+Math.random()*120);else {if(r<.75)await p.mouse.click(1080,640);else await p.mouse.click(640,368);}}}
  if(mode==='skilled'){
   if(team==='wild'){if(s.left!==null&&!s.tapped&&s.left<0.09){await p.mouse.click(640,668)}else if(sl==='a'&&s.pips>=2&&!s.armed&&s.left===null)await p.mouse.click(640,668);}
   if(team==='skill'){if(sl==='a'&&s.win&&!s.win.res&&s.win.rem<=0.035)await p.mouse.click(500,400);
     if(sl==='b'&&s.ball&&(s.ball.state==='live'&&s.ball.y>330||s.ball.state==='serve'&&s.ball.x<760))await p.mouse.click(Math.round(s.ball.x),Math.round(s.ball.y));}
   if(team==='spectacle'){if(s.end){did={};}
     if(sl==='a'){if(s.ph==='duel'&&s.ready&&s.warn){await p.mouse.click(1080,640);}if(s.ph==='windup'&&s.wl<0.45&&!did.w){did.w=1;await p.mouse.click(1080,640);}}
     else{if(s.can&&!did.c){did.c=1;await p.mouse.click(1080,640);}if(s.up&&!did.p){did.p=1;const xs=[304,640,976];await p.mouse.click(xs[(+process.env.PICK||0)%3],368);}}}}
  if(team==='spectacle'&&s.end&&!did.endAt){did.endAt=now;}
 }
 if(now-lastShot>=300){lastShot=now;await p.screenshot({path:`${out}/f${String(n++).padStart(3,'0')}_${String(now).padStart(6,'0')}.jpg`,type:'jpeg',quality:70});}
 else await p.waitForTimeout(12);
 if(team==='spectacle'&&did.endAt&&now-did.endAt>2500)break;
 if(team==='wild'&&s&&s.done&&!did.d){did.d=now}
 if(team==='wild'&&did.d&&now-did.d>2500)break;
}
fs.writeFileSync(out+'/samples.json',JSON.stringify(samples));fs.writeFileSync(out+'/errs.json',JSON.stringify(errs));
console.log(out,'shots',n,'errs',JSON.stringify(errs).slice(0,400));await b.close();})();
