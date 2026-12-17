const { chromium } = require(require.resolve('playwright',{paths:[process.cwd()]}));
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
 const errs=[], cons=[], fails=[]; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type()==='error') cons.push(m.text()); }); p.on('requestfailed', r => fails.push(r.url())); p.on('response', r => { if (r.status()>=400) fails.push(r.status()+' '+r.url()); });
 await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/chest/index.html'); await p.waitForFunction(() => window.CHEST && CHEST.ready(), null, {timeout:20000}); await p.waitForTimeout(500);
 const rows=[];
 for (const st of ['A','B','C']) for (let r=0;r<7;r++) {
   const res = await p.evaluate(([st,r]) => new Promise(done => { CHEST.play(st, r, 1000 + r); const ft=[]; let last=performance.now(), taps=0;
     (function poll(){ const now=performance.now(); ft.push(now-last); last=now; const s=CHEST.state(); if (s.waiting) { setTimeout(()=>{ if (CHEST.tap()) taps++; }, 0); }
       if (s.handReal!==null) { const m=CHEST.measured[CHEST.measured.length-1]; ft.sort((a,b)=>b-a); done({ms:m.ms, waited:m.waited, taps, worstFrame:Math.round(ft[1]||0), wid:s.wid}); } else requestAnimationFrame(poll); })(); }), [st,r]);
   rows.push([st,r,res]); }
 // skip check: replay a seen rarity and skip at 300 ms
 const sk = await p.evaluate(() => new Promise(done => { CHEST.play('A', 6, 5); setTimeout(() => { const ok = CHEST.skip(); setTimeout(() => done({ok, hand: CHEST.state().handReal}), 100); }, 300); }));
 const sk2 = await p.evaluate(() => { CHEST.seen[3] = false; delete CHEST.seen[3]; CHEST.play('B', 3, 5); return CHEST.skip(); });
 // click the real buttons too
 await p.click('text=B HAUL'); await p.click('text=EPIC'); await p.hover('#roll'); const oddsShown = await p.isVisible('#odds'); await p.click('#roll'); await p.waitForTimeout(1500);
 await p.click('text=C LOCK'); await p.click('text=RARE'); await p.waitForTimeout(800); await p.mouse.click(214*2, 236*2); await p.waitForTimeout(1500);
 rows.forEach(r => console.log(r[0], r[1], JSON.stringify(r[2])));
 console.log('skip after seen:', JSON.stringify(sk), 'skip unseen allowed:', sk2, 'odds on hover:', oddsShown, 'pageErrors:', CHESTERR=await p.evaluate(()=>CHEST.errors()));
 console.log(JSON.stringify({errs,cons,fails})); await b.close(); })();
