const L = require('./lib.js');
async function chrome(p, W, H) { return p.evaluate(([W, H]) => { const ids = ['who', 'title', 'beli', 'pearl', 'streak', 'deck', 'cast', 'wx', 'feed']; const rs = []; ids.forEach(id => { const e = document.getElementById(id); if (!e) return; const r = e.getBoundingClientRect(); if (r.width && getComputedStyle(e).opacity !== '0') rs.push([id, r.x, r.y, r.width, r.height]); });
  const g = document.getElementById('gM'); if (g) { const r = g.parentElement.getBoundingClientRect(); rs.push(['depth', r.x, r.y, r.width, r.height]); }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#000'; const per = {}; rs.forEach(r => { x.fillRect(r[1], r[2], r[3], r[4]); per[r[0]] = +(100 * Math.max(0, Math.min(W, r[1] + r[3]) - Math.max(0, r[1])) * Math.max(0, Math.min(H, r[2] + r[4]) - Math.max(0, r[2])) / (W * H)).toFixed(1); });
  const d = x.getImageData(0, 0, W, H).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return { total: +(100 * n / (W * H)).toFixed(1), per, rs: rs.map(r => r.map(v => typeof v === 'number' ? Math.round(v) : v).join(',')) }; }, [W, H]); }
(async () => { for (const [W, H] of [[1280, 720], [1920, 1080]]) { const { b, p, errs } = await L.start(W, H);
    console.log(W, JSON.stringify(await chrome(p, W, H)));
    if (W === 1920) { await p.screenshot({ path: L.D + 'big_idle.png' });
      await p.evaluate(() => { SEA.S.casts = 10; SEA.S.next = 0; SEA.cast({ t: 5, z: 5 }); }); let hooked = 0, n = 0, shows = 0;
      for (let i = 0; i < 600; i++) { await p.waitForTimeout(50); const s = await p.evaluate(() => ({ st: SEA.S.state, bp: SEA.biteP(), cy: SEA.cam.y }));
        if (s.st === 'fly' && s.cy > 2500 && n === 0) { n = 1; await p.screenshot({ path: L.D + 'big_sink.png' }); }
        if (s.st === 'bite' && s.bp > .3 && hooked === 0) { hooked = 1; await p.screenshot({ path: L.D + 'big_wheel.png' }); console.log(JSON.stringify(await chrome(p, W, H))); }
        if (s.st === 'bite' && s.bp > .8 && hooked === 1) { hooked = 2; await p.evaluate(() => SEA.hook()); }
        if (s.st === 'haul') await p.evaluate(() => SEA.reel());
        if (s.st === 'show') { shows++; if (shows === 40) { await p.screenshot({ path: L.D + 'big_show.png' }); break; } } }
      await p.waitForTimeout(6000); await p.mouse.click(900, 400); await p.waitForTimeout(1500); await p.evaluate(() => SEA.open('log')); await p.waitForTimeout(1200); await p.screenshot({ path: L.D + 'big_log.png' }); }
    console.log(errs.slice(0, 3)); await b.close(); } })();
