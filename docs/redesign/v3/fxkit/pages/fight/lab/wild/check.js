/* the robot test for both slices: real mouse clicks. node check.js  -> must print errors [] for each */
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const BASE = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/wild/';
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const [dir, hook] of [['a', 'PAGE_FIGHT_WILD_A'], ['b', 'PAGE_FIGHT_WILD_B']]) {
    const errs = []; const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
    const out = {};
    /* 1: three fresh loads, hands off (pure idle): must reach the end card */
    for (let i = 0; i < 3; i++) { await p.goto(BASE + dir + '/index.html?frozen=1'); await p.waitForTimeout(400); await p.evaluate(() => W.step(17000)); out['idle' + i] = await p.evaluate(h => { const G = window[h].test.G(); return { log: G.log.length, t: +W.t.toFixed(1) }; }, hook); }
    /* 2: live, real clicks: a human who taps the big button on the ring (robot timing) and uses AUTO */
    await p.goto(BASE + dir + '/index.html?mute=1'); await p.waitForTimeout(500);
    const t0 = Date.now(); let ringTaps = 0, done = false;
    while (Date.now() - t0 < 45000 && !done) {
      const st = await p.evaluate(h => { const G = window[h].test.G(), r = G.counter || G.ring; return { done: G.done, left: r ? ((r.dur || window[h].test.knob.bossWind) - r.t) : null, tapped: r ? r.tapped : null, pips: G.pips || 0, armed: G.armed || 0 }; }, hook);
      done = st.done;
      if (st.left !== null && !st.tapped && st.left < 0.09) { await p.mouse.click(640, 668); ringTaps++; }
      else if (dir === 'a' && st.pips >= 2 && !st.armed && st.left === null) await p.mouse.click(640, 668);
      await p.waitForTimeout(16);
    }
    out.live = await p.evaluate(h => { const G = window[h].test.G(); return { done: G.done, log: G.log.filter(s => /counter|parry|spike|burst|gear|boss/.test(s)), secs: +W.t.toFixed(1) }; }, hook); out.live.ringTaps = ringTaps;
    await p.mouse.click(640, 360); await p.waitForTimeout(700); await p.mouse.click(640, 360); await p.waitForTimeout(300);
    out.replayed = await p.evaluate(h => !window[h].test.G().done, hook);
    /* 3: fuzz: 200 random real clicks (incl. AUTO toggle and the button) while it plays, twice through */
    let seed = 99; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (let i = 0; i < 200; i++) { const r = rnd(); if (r < .3) await p.mouse.click(640, 668); else if (r < .4) await p.mouse.click(1180, 36); else await p.mouse.click(10 + rnd() * 1260, 10 + rnd() * 700); if (rnd() < .2) await p.keyboard.press('Space'); await p.waitForTimeout(40 + rnd() * 260); }
    out.fuzz = await p.evaluate(h => { const G = window[h].test.G(); return { taps: G.taps, t: +W.t.toFixed(1), parts: W.parts.length }; }, hook);
    const t1 = await p.evaluate(() => W.t); await p.waitForTimeout(1500); out.alive = (await p.evaluate(() => W.t)) > t1;
    const werr = await p.evaluate(() => W.errors);
    console.log(dir, JSON.stringify(out)); console.log(dir, 'errors', JSON.stringify(errs.concat(werr))); if (errs.length || werr.length || !out.live.done || !out.alive) bad++;
    await p.close();
  }
  await b.close(); console.log(bad ? 'FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
