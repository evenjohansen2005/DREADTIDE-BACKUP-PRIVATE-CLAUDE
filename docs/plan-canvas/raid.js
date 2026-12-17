const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:800,height:600}, deviceScaleFactor:1 }); const errs=[];
  p.on('pageerror', e=>errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/builder/people_test.html', {waitUntil:'load'});
  await p.waitForFunction(()=>window.PEOPLE && PEOPLE.avatar, null, {timeout:20000}); await p.waitForTimeout(1200);
  const out = await p.evaluate(()=>{ const res={};
    const lev=PEOPLE.boss('leviathan'); const c=document.createElement('canvas'); c.width=420; c.height=300; const g=c.getContext('2d');
    PEOPLE.draw(g, lev, 210, 290, { anim:'idle', tick:2, size:'stage' }); res.lev=c.toDataURL('image/png');
    const c2=document.createElement('canvas'); c2.width=560; c2.height=90; const g2=c2.getContext('2d');
    for (let i=0;i<8;i++){ PEOPLE.draw(g2, PEOPLE.random(i*7+3), 35+i*68, 84, { anim: i%2? 'attack':'idle', tick: 2+i }); }
    res.crowd=c2.toDataURL('image/png'); return { res, perr:(PEOPLE.errors||[]).slice(0,5) }; });
  for (const k in out.res) fs.writeFileSync('/tmp/claude-0/s/856526756403/scratchpad/mock/raid-'+k+'.png', Buffer.from(out.res[k].split(',')[1],'base64'));
  console.log(JSON.stringify({errs, perr:out.perr})); await b.close();
})();
