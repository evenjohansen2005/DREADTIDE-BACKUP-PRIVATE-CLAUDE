const { chromium } = require('playwright'); const fs=require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:800,height:600}, deviceScaleFactor:1 }); const errs=[];
  p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/pages/shared/builder/people_test.html', {waitUntil:'load'});
  await p.waitForFunction(()=>window.PEOPLE && PEOPLE.avatar, null, {timeout:20000});
  await p.waitForTimeout(1200);
  const out = await p.evaluate(()=>{ const res={};
    const sets={ plain:{}, legend:{hat:'cloud',coat:'tide',boots:'chain',trinket:'compass',weapon:'heavy',aura:'gloomtide'}, myth:{hat:'kraken',coat:'flags',boots:'wake',trinket:'shadow',weapon:'longblade',aura:'kindle'} };
    for (const k in sets){ const c=document.createElement('canvas'); c.width=120; c.height=110; const g=c.getContext('2d');
      const me=PEOPLE.avatar(undefined, sets[k]); PEOPLE.draw(g, me, 60, 100, { anim:'idle', tick:3 }); res[k]=c.toDataURL('image/png'); }
    return { res, err: (PEOPLE.errors||[]).slice(0,5) }; });
  for (const k in out.res) fs.writeFileSync('/tmp/claude-0/s/856526756403/scratchpad/mock/hero-'+k+'.png', Buffer.from(out.res[k].split(',')[1],'base64'));
  console.log(JSON.stringify({errs, peopleErrors:out.err}));
  await b.close();
})();
