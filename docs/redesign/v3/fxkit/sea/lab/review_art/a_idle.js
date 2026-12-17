const L = require('./lib.js');
(async () => { const { b, p, errs } = await L.start();
  await p.screenshot({ path: 'idle_0.png' }); await p.waitForTimeout(700); await p.screenshot({ path: 'idle_1.png' }); await p.waitForTimeout(1500); await p.screenshot({ path: 'idle_2.png' });
  const info = await p.evaluate(() => ({ S: Object.keys(SEA.S), cam: SEA.cam, sec: SECRETS.list, dpr: devicePixelRatio,
    els: [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 20 && r.height > 8 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.children.length < 3; }).slice(0, 200).map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [e.tagName, e.id, e.className && String(e.className).slice(0, 30), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), c.fontSize, c.fontFamily.slice(0, 20), (e.childNodes[0] && e.childNodes[0].nodeType === 3 ? e.textContent.slice(0, 30) : '')].join('|'); }) }));
  console.log(JSON.stringify(info, null, 0).replace(/","/g, '"\n"')); console.log(errs);
  const log = await L.play(p, { t: 0, z: 0 }, 'z0'); console.log(log.join(' '));
  await b.close(); })();
