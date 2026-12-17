// full shoot: intro dumps (30 fps) for every event at both sizes, silhouette numbers, aura art, stacks, growth.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs');
const OUT = process.argv[2]; const only = process.argv[3] ? process.argv[3].split(',') : null;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('requestfailed', r => errs.push('FAIL ' + r.url()));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/fight/lab/chestevents/chestevents.html'); await p.waitForFunction(() => window.CE && CE.ready(), null, { timeout: 20000 });
  await p.evaluate(() => CE.stop()); fs.mkdirSync(OUT, { recursive: true });
  const ids = await p.evaluate(() => CHEV.ids), meta = { sizes: await p.evaluate(() => CE.sizes()), ev: {} };
  const save = (f, url) => fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
  for (const ev of ids) { if (only && !only.includes(ev)) continue; const info = await p.evaluate(ev => ({ ms: CHEV.byId[ev].ms, hits: CHEV.byId[ev].hits, steps: CHEV.byId[ev].steps }), ev); meta.ev[ev] = info;
    for (const size of ['game', 'reveal']) { const d = `${OUT}/dump-${ev}-${size}`; fs.mkdirSync(d, { recursive: true }); let box;
      for (let i = 0; ; i++) { const ms = Math.round(i * 1000 / 30); if (ms > info.ms + 600) break; const r = await p.evaluate(([ev, ms, size]) => { const r = CE.render({ ev, t: ms, size }); return { r, url: CE.frame() }; }, [ev, ms, size]);
        box = r.r.box; info[size] = { box, share: r.r.share, chestH: r.r.chestH }; save(`${d}/f${String(i).padStart(4, '0')}-${ms}ms.png`, r.url); } }
    // silhouette: aura frames, 45 samples over 3 s, 3 chests
    info.sil = {}; for (const chest of ['gold', 'big', 'regular']) { const v = await p.evaluate(([ev, chest]) => { const a = []; for (let i = 0; i < 45; i++) a.push(CE.sil({ ev, t: i * 67, chest, size: chest === 'big' ? 'reveal' : 'game' }).share); return a; }, [ev, chest]);
      info.sil[chest] = { min: Math.min(...v), mean: v.reduce((x, y) => x + y, 0) / v.length }; }
    for (const [i, t] of [[0, 300], [1, 900], [2, 1500]]) { save(`${OUT}/auraart-${ev}-big-${i}.png`, await p.evaluate(([ev, t]) => CE.auraArt({ ev, t, size: 'reveal' }), [ev, t])); save(`${OUT}/auraart-${ev}-gold-${i}.png`, await p.evaluate(([ev, t]) => CE.auraArt({ ev, t, size: 'game' }), [ev, t])); }
    console.log(ev, JSON.stringify(info.sil)); }
  // stacks: aura frames + silhouette
  meta.stack = {};
  for (const st of ['stackA', 'stackB']) { meta.stack[st] = {}; for (const size of ['game', 'reveal']) for (const t of [0, 500, 1000]) save(`${OUT}/stack-${st}-${size}-${t}.png`, await p.evaluate(([st, t, size]) => { CE.render({ ev: st, t, size }); return CE.frame(); }, [st, t, size]));
    for (const chest of ['gold', 'big']) { const v = await p.evaluate(([st, chest]) => { const a = []; for (let i = 0; i < 45; i++) a.push(CE.sil({ ev: st, t: i * 67, chest, size: chest === 'big' ? 'reveal' : 'game' }).share); return a; }, [st, chest]); meta.stack[st][chest] = { min: Math.min(...v), mean: v.reduce((x, y) => x + y, 0) / v.length }; } }
  // growth: the chest re-baked one size larger per event (grow0..grow4), stacked auras, 4x scene; and constant size
  const G = [[], ['thunder'], ['thunder', 'festive'], ['thunder', 'festive', 'moonlit'], ['thunder', 'festive', 'moonlit', 'golden']]; meta.growth = [];
  for (let k = 0; k < 5; k++) { for (const mode of ['grow', 'same']) { const r = await p.evaluate(([L, k, mode]) => { const ev = L.length ? L : 'thunder'; const s = { ev, t: 400, size: 'reveal', chest: mode === 'grow' ? 'grow' + k : 'grow0', mode: 'aura', hud: false }; if (!L.length) { /* no events: the bare chest */ s.ev = []; } const r = CE.render(s); return { share: r.share, h: r.chestH, url: CE.frame() }; }, [G[k], k, mode]);
      save(`${OUT}/growth-${mode}-${k}.png`, r.url); meta.growth.push({ k, mode, share: r.share, h: r.h }); } }
  fs.writeFileSync(`${OUT}/meta.json`, JSON.stringify(meta, null, 1)); console.log('errs', JSON.stringify(errs)); await b.close(); })();
