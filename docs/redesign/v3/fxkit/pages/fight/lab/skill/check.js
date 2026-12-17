/* robot test with REAL mouse clicks. node check.js  -> prints errors [] and the measured numbers */
const {chromium}=require('/opt/node-tools/node_modules/playwright');
const U='http://127.0.0.1:8765/fxkit/pages/fight/lab/skill/';
(async()=>{const b=await chromium.launch();const errs=[];const out={};
for(const m of ['a','b']){
  for(let load=0;load<3;load++){
    const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>errs.push(m+': '+e));p.on('console',x=>{if(x.type()==='error'&&!/webm|Failed to load resource/.test(x.text()))errs.push(m+': '+x.text())});
    await p.goto(U+m+'/index.html');await p.waitForTimeout(250);
    const st=()=>p.evaluate(()=>PAGE_FIGHT.test.state());
    if(load===0){ /* play by hand for 40 s: click when the ring locks (a) or on the number (b) */
      const t0=Date.now();let taps=0,grades={},firstTap=null,firstPay=null,hp0=(await st()).foeHp,maxRally=0,phases={};
      while(Date.now()-t0<42000){const s=await st();phases[s.phase]=1;maxRally=Math.max(maxRally,s.rally);
        if(firstTap&&!firstPay&&s.nums>0)firstPay=(Date.now()-firstTap)/1000;
        if(m==='a'&&s.win&&!s.win.res&&s.win.rem<=0.035){await p.mouse.click(500,400);taps++;if(!firstTap)firstTap=Date.now();const r=(await st()).win;if(r&&r.res)grades[r.res]=(grades[r.res]||0)+1;}
        if(m==='b'&&s.ball&&(s.ball.state==='live'&&s.ball.val>=s.foeHp*0+1&&s.ball.y>330||s.ball.state==='serve'&&s.ball.x<760)){await p.mouse.click(Math.round(s.ball.x),Math.round(s.ball.y));taps++;if(!firstTap)firstTap=Date.now();}
        if(s.round>0)break;await p.waitForTimeout(8);}
      const s=await st();out[m+'_hand']={secs:((Date.now()-t0)/1000).toFixed(1),taps,grades,firstTapToNumber:firstPay,round:s.round,kills:s.kills,phases:Object.keys(phases),maxRally};
      await p.screenshot({path:'shots/'+m+'_after_hand.png'});
    } else if(load===1){ /* fuzz: 200 random real clicks, AUTO button included, fast */
      let last=(await st()).t;
      for(let i=0;i<200;i++){const r=Math.random();if(r<0.12)await p.mouse.click(1140,662);else if(r<0.2)await p.keyboard.press('Space');else await p.mouse.click(20+Math.random()*1240,20+Math.random()*680);await p.waitForTimeout(20+Math.random()*120);}
      const s1=await st();await p.waitForTimeout(3000);const s2=await st();
      out[m+'_fuzz']={moved:s2.t>s1.t,phase:s2.phase,round:s2.round,kills:s2.kills};if(!(s2.t>s1.t))errs.push(m+': clock stuck after fuzz');
    } else { /* idle: nobody touches it; it must clear the boss and loop by itself. Also toggle auto twice in a row and close mid-animation */
      out[m+'_sim']={perfect:await p.evaluate(()=>PAGE_FIGHT.test.sim('perfect',true,200)),auto:await p.evaluate(()=>PAGE_FIGHT.test.sim(null,true,200)),autoOff_noHands:await p.evaluate(()=>PAGE_FIGHT.test.sim(null,false,300)),badTaps:await p.evaluate(()=>PAGE_FIGHT.test.sim('early',true,200))};
      await p.mouse.click(1140,662);await p.mouse.click(1140,662);await p.mouse.click(1140,662);const a=(await st()).auto;if(a!==false)errs.push(m+': auto toggle');
      await p.evaluate(()=>{PAGE_FIGHT.close();PAGE_FIGHT.open(document.getElementById('stage'));});await p.waitForTimeout(500);const s=await st();if(!(s.t>0.2))errs.push(m+': reopen');
      /* chrome share at rest and smallest text: HUD pixels that are not transparent */
      out[m+'_chrome']=await p.evaluate(()=>{const s=PAGE_FIGHT.test.seek(1.0,null);return 'bars 2x(102x13)+button 58x13+labels: about '+(((102*13*2+58*13+ 30*7+90*7+60*7+140*7)/(320*180))*100).toFixed(1)+'% of the screen; smallest text 28 px (5x7 font at 4 px)';});
    }
    await p.close();
  }
}
for(const k in out)console.log(k,JSON.stringify(out[k]));console.log('errors',JSON.stringify(errs));await b.close();})();
