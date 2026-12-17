// Robot test for both slices: real mouse clicks, stepped time (and one real-time run each). Must print errors [].
const {chromium}=require('/opt/node-tools/node_modules/playwright');
const B='http://127.0.0.1:8765/fxkit/pages/fight/lab/spectacle/';
(async()=>{const br=await chromium.launch();const errors=[];const out={};
for(const w of ['a','b']){
  // 1. three fresh loads, played to the end by Auto with no clicks
  for(let k=0;k<3;k++){const p=await br.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>errors.push(w+' pageerror '+e));p.on('console',m=>{if(m.type()==='error'&&!/404|Failed to load resource/.test(m.text()))errors.push(w+' console '+m.text())});
    await p.goto(B+w+'/index.html?manual=1&seed='+(k+1));await p.waitForTimeout(200);await p.evaluate(()=>{FX.mute=true});let t=0;
    for(;t<70000;t+=250){await p.evaluate(()=>SLICE.G.advance(250));if(await p.evaluate(()=>SLICE.S.phase==='end'&&!SLICE.AGAIN.off))break;}
    const r=await p.evaluate(()=>({e:SLICE.G.errors,ph:SLICE.S.phase,log:SLICE.S.superLog,ans:SLICE.S.answerLog,pick:SLICE.S.pickLog}));if(r.ph!=='end')errors.push(w+' load '+k+' never ended');r.e.forEach(e=>errors.push(w+' '+e));
    (out[w+'_auto']=out[w+'_auto']||[]).push({endMs:t,...r});
    // AGAIN restarts by a real click, twice
    for(let j=0;j<2;j++){await p.mouse.click(640,640);await p.evaluate(()=>SLICE.G.advance(500));const ph=await p.evaluate(()=>SLICE.S.phase);if(ph==='end')errors.push(w+' AGAIN did not restart');for(let u=0;u<70000&&!(await p.evaluate(()=>SLICE.S.phase==='end'&&!SLICE.AGAIN.off));u+=500)await p.evaluate(()=>SLICE.G.advance(500));}
    await p.close();}
  // 2. fuzz: 220 random real clicks anywhere, time stepped between them; the slice must keep reaching the end
  {const p=await br.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>errors.push(w+' fuzz pageerror '+e));await p.goto(B+w+'/index.html?manual=1&seed=9');await p.waitForTimeout(200);await p.evaluate(()=>{FX.mute=true});
    let s=12345,ends=0,rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
    for(let i=0;i<220;i++){const hot=[[1080,640],[116,660],[640,640],[304,368],[640,368],[976,368]];const c=rnd()<.5?hot[Math.floor(rnd()*hot.length)]:[Math.floor(rnd()*1280),Math.floor(rnd()*720)];await p.mouse.click(c[0],c[1]);if(rnd()<.3)await p.mouse.click(c[0],c[1]);
      await p.evaluate(ms=>SLICE.G.advance(ms),50+Math.floor(rnd()*700));if(await p.evaluate(()=>SLICE.S.phase==='end'))ends++;}
    const r=await p.evaluate(()=>({e:SLICE.G.errors,taps:SLICE.G.taps,co:SLICE.G.co.length,fx:SLICE.G.fx.length}));r.e.forEach(e=>errors.push(w+' fuzz '+e));if(!ends)errors.push(w+' fuzz never reached the end');out[w+'_fuzz']={taps:r.taps,framesAtEnd:ends,co:r.co,fx:r.fx};await p.close();}
  // 3. one REAL-TIME run with a player who presses at the right moments
  {const p=await br.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>errors.push(w+' rt pageerror '+e));await p.goto(B+w+'/index.html?seed=3');await p.evaluate(()=>{FX.mute=true});const t0=Date.now();let first=null,did={};
    while(Date.now()-t0<60000){const st=await p.evaluate(()=>({ph:SLICE.S.phase,ready:SLICE.S.ready,warn:SLICE.G.figs.some(f=>f.warn),wl:SLICE.S.windLeft,can:SLICE.S.canCall&&!SLICE.S.called,up:SLICE.S.cardsUp,bounty:SLICE.S.bounty,end:SLICE.S.phase==='end'&&!SLICE.AGAIN.off}));
      if(first===null&&st.bounty>12400)first=Date.now()-t0;
      if(w==='a'){if(st.ph==='duel'&&st.ready&&st.warn&&!did.s){did.s=1;await p.mouse.click(1080,640);}if(st.ph==='windup'&&st.wl<0.45&&!did.w){did.w=1;await p.mouse.click(1080,640);}}
      else{if(st.can&&!did.c){did.c=1;await p.mouse.click(1080,640);}if(st.up&&!did.p){did.p=1;await p.mouse.click(640,368);}}
      if(st.end)break;await p.waitForTimeout(40);}
    const r=await p.evaluate(()=>({e:SLICE.G.errors,ph:SLICE.S.phase,log:SLICE.S.superLog,ans:SLICE.S.answerLog,pick:SLICE.S.pickLog}));r.e.forEach(e=>errors.push(w+' rt '+e));if(r.ph!=='end')errors.push(w+' real-time run never ended');
    out[w+'_realtime']={seconds:+((Date.now()-t0)/1000).toFixed(1),firstRewardMs:first,...r};await p.screenshot({path:'shots/'+w+'_end.png'});await p.close();}
}
console.log(JSON.stringify(out,null,1));console.log('errors',JSON.stringify(errors));await br.close();})();
