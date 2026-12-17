const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1280,height:720} }); const errs=[];
  p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html', {waitUntil:'load'});
  await p.waitForFunction(()=>window.SLICE && SLICE.ready && window.WARDEN, null, {timeout:30000});
  await p.waitForFunction(()=>SLICE.state().phase==='boss', null, {timeout:90000, polling:200});
  const mode = process.argv[2]||'auto';
  await p.evaluate((mode)=>{ if(mode==='manual') SLICE.setAuto(false);
    window.__seen=SLICE.log().length; window.__o={openMs:0, windows:0, ev:{}, cardsOpen:[], cardsAll:0, taps:0}; let last=performance.now(), wasOpen=false;
    window.__iv=setInterval(()=>{ const now=performance.now(); const L=SLICE.log(); const w=SLICE.test.warden(); let open=false;
      if(w && w.st==='atk' && w.move && !w.move.over){ const c=WARDEN.contacts(w.move.name); const lc=c.length?c[c.length-1]:1e9; open = w.move.t>=lc; }
      if(open){ window.__o.openMs+=now-last; if(!wasOpen) window.__o.windows++; } wasOpen=open; last=now;
      for(let i=window.__seen;i<L.length;i++){ const e=L[i]; if(e.e==='card'){ window.__o.cardsAll++; if(open) window.__o.cardsOpen.push(String(e.v)); } if(open){ window.__o.ev[e.e]=(window.__o.ev[e.e]||0)+1; } }
      window.__seen=L.length;
      if(mode==='manual' && w && w.st==='atk'){ for(let k=0;k<4;k++){ const r=SLICE.tap(k); if(r==='fired'||r==='queued') window.__o.taps++; } }
    },20); }, mode);
  await p.waitForTimeout(45000);
  const o = await p.evaluate(()=>window.__o);
  console.log(mode+' '+JSON.stringify({openSeconds:+(o.openMs/1000).toFixed(1), windows:o.windows, cardsAllInBoss:o.cardsAll, cardsWhileOpen:o.cardsOpen, eventsWhileOpen:o.ev, errs:errs.length}));
  await b.close();
})();
