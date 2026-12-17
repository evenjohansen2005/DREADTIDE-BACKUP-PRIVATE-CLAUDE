const { chromium } = require('playwright');
const D = __dirname + '/';
exports.D = D;
exports.start = async function (w, h) {
  w = w || 1280; h = h || 720;
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForTimeout(1500); await p.mouse.click(w / 2, h * .4); await p.waitForTimeout(1200);
  return { b, p, errs, w, h };
};
exports.play = async function (p, q, pre, o) {
  o = o || {}; pre = D + pre;
  await p.evaluate((q) => { SEA.S.casts = Math.max(SEA.S.casts, 10); SEA.S.next = 0; SEA.cast(q); }, q);
  let last = '', n = 0, showAt = 0, log = [], wheel = false, hooked = false, hauls = 0, shows = 0, lastCy = -999; const t0 = Date.now();
  for (let i = 0; i < 900; i++) {
    await p.waitForTimeout(o.step || 50);
    const s = await p.evaluate(() => ({ st: SEA.S.state, bp: SEA.biteP(), cy: Math.round(SEA.cam.y) }));
    const t = Date.now() - t0;
    if (s.st !== last) { log.push(t + ':' + s.st + '@' + s.cy); last = s.st; n = 0; }
    n++;
    if (o.sink && (s.st === 'fly' || s.st === 'dive') && Math.abs(s.cy - lastCy) >= o.sink) { lastCy = s.cy; await p.screenshot({ path: pre + '_sink_' + String(s.cy).padStart(4, '0') + '.png' }); }
    if (s.st === 'dive' && n === 3) await p.screenshot({ path: pre + '_dive.png' });
    if (s.st === 'bite') { if (!wheel && s.bp > .25) { wheel = true; await p.screenshot({ path: pre + '_wheel.png' }); }
      else if (!hooked && s.bp > (o.at || .8)) { hooked = true; await p.evaluate(() => SEA.hook()); await p.waitForTimeout(50); await p.screenshot({ path: pre + '_hooked.png' }); } }
    if (s.st === 'haul') { hauls++; if (hauls === 3 || hauls === 12 || (o.haulAll && hauls % 4 === 0)) await p.screenshot({ path: pre + '_haul' + hauls + '.png' }); await p.evaluate(() => SEA.reel()); }
    if (s.st === 'ice') { await p.screenshot({ path: pre + '_ice.png' }); await p.mouse.click(640, 300); }
    if (s.st === 'show') { if (!showAt) showAt = t; const dt = t - showAt; const marks = o.marks || [150, 700, 1400, 2400, 3600];
      if (shows < marks.length && dt >= marks[shows]) { await p.screenshot({ path: pre + '_show' + shows + '.png' }); shows++; }
      if (o.tapShow && dt > 500) { await p.mouse.click(640, 300); await p.waitForTimeout(200); }
      if (dt > (o.hold || 4200)) await p.mouse.click(640, 300); }
    if (s.st === 'idle' && i > 10) break;
  }
  return log;
};
