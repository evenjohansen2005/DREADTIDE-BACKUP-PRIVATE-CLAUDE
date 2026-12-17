/* Brief 076 check, desk only (1280x720). From /home/user/Ny mappe, preview server on 8765:
     node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-fish.js
   Loads the fight, clicks FISHING (real mouse), waits 6 s, checks the frame is the fishing page and counts its errors, taps its start screen and CAST once,
   clicks BACK TO FIGHT, checks the fight time runs and the fishing sound is off; three open/close rounds (the third closes with Escape);
   last, its own dock FIGHT tab: the layer must close by itself. Writes fishing-files.txt, run-fish.json, g1-dock.png, g1-fishing.png. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const HERE = __dirname, ORIGIN = 'http://127.0.0.1:8765', URL = ORIGIN + '/fxkit/pages/fight/lab/slice2/index.html';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { window.__errs = []; addEventListener('error', e => window.__errs.push(String(e.message))); addEventListener('unhandledrejection', e => window.__errs.push('rejection ' + String(e.reason))); });
  const p = await ctx.newPage(); const main = { pageerror: [], console: [], failed: [] }, fish = { pageerror: [], console: [], failed: [] }, files = new Set();
  const isFishFrame = f => f && f !== p.mainFrame();
  p.on('pageerror', e => main.pageerror.push(String(e.message)));
  p.on('console', m => { if (m.type() !== 'error') return; const u = (m.location() || {}).url || ''; (/\/sea\/|pages\/shared/.test(u) ? fish : main).console.push(m.text().slice(0, 200) + ' @ ' + u); });
  let collect = true; p.on('request', r => { if (collect && isFishFrame(r.frame())) files.add(r.url().replace(ORIGIN, '').replace(/[?#].*$/, '')); });
  p.on('requestfailed', r => (isFishFrame(r.frame()) ? fish : main).failed.push(r.url()));
  p.on('response', r => { if (r.status() >= 400) (isFishFrame(r.request().frame()) ? fish : main).failed.push(r.status() + ' ' + r.url()); });
  const ev = (f, a) => p.evaluate(f, a); const rep = { rounds: [] };
  await p.goto(URL); await p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && HUD.extra, null, { timeout: 15000 });
  await p.waitForTimeout(2500); await p.screenshot({ path: path.join(HERE, 'g1-dock.png') });
  const ctr = sel => ev(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
  const fishWin = () => p.frames().find(f => f !== p.mainFrame() && /\/sea\/out\/index\.html/.test(f.url()));
  rep.tab = await ev(() => { const t = document.querySelector('[data-k=nav-fishing]'); return { text: t.textContent, locked: t.classList.contains('lock'), pad: !!t.querySelector('.lk') }; });
  for (let round = 1; round <= 3; round++) {
    const R = { round }; const c = await ctr('[data-k=nav-fishing]'); await p.mouse.click(c.x, c.y);
    R.layerAt100ms = await (async () => { try { await p.waitForFunction(() => document.getElementById('stage').classList.contains('x-fishing'), null, { timeout: 100 }); return true; } catch (e) { return false; } })();
    R.pausedLook = await ev(() => HUD.extra.paused());
    await p.waitForTimeout(6000);
    const f = fishWin(); R.isFishing = !!f && await f.evaluate(() => !!(window.K && document.getElementById('cast')) && /FISHING/.test(document.getElementById('title').textContent));
    R.frameErrors = f ? await f.evaluate(() => window.__errs.slice()) : ['no frame'];
    if (round === 1) {
      const st = await f.evaluate(() => { const s = document.getElementById('start'); return s && getComputedStyle(s).display !== 'none'; }); if (st) { await p.mouse.click(640, 300); await p.waitForTimeout(400); }
      const cr = await f.evaluate(() => { const r = document.getElementById('cast').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await p.mouse.click(cr.x, cr.y); await p.waitForTimeout(900); R.castState = await f.evaluate(() => document.getElementById('castT').textContent);
      await p.waitForTimeout(1500); await p.screenshot({ path: path.join(HERE, 'g1-fishing.png') });
      /* what the BACK button sits over: the fishing page's own elements under its rectangle */
      R.backRect = await ev(() => { const r = document.querySelector('[data-k=fish-back]').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      R.under = await f.evaluate(r => { const out = new Set(); for (let x = r.x + 2; x < r.x + r.w; x += 8) for (let y = r.y + 2; y < r.y + r.h; y += 6) { const e = document.elementFromPoint(x, y); if (e) out.add(e.id || e.tagName + '.' + e.className); } return Array.from(out); }, R.backRect);
    }
    const t0 = await ev(() => SLICE.state().t);
    if (round < 3) { const bk = await ctr('[data-k=fish-back]'); await p.mouse.click(bk.x, bk.y); } else await p.keyboard.press('Escape');
    R.closedAt100ms = await (async () => { try { await p.waitForFunction(() => !document.getElementById('stage').classList.contains('x-fishing'), null, { timeout: 100 }); return true; } catch (e) { return false; } })();
    await p.waitForTimeout(1000);
    R.fightRuns = (await ev(() => SLICE.state().t)) - t0 > 0.5; R.fightLit = await ev(() => HUD.el.tabs.fight.classList.contains('lit')); R.pausedAfter = await ev(() => HUD.extra.paused());
    const f2 = fishWin(); R.fishSound = f2 ? await f2.evaluate(() => ({ muted: !!(window.K && K.muted), audioEls: Array.from(document.querySelectorAll('audio,video')).filter(a => !a.paused).length })) : 'frame removed';
    R.frameHidden = await ev(() => { const f = HUD.extra.fishFrame(); return f ? getComputedStyle(f).display === 'none' : 'removed'; });
    rep.rounds.push(R);
  }
  collect = false;   /* the files list is the fishing page's only: what its own dock loads next is not part of it */
  /* its own dock: the FIGHT tab of the fishing page sends the frame away -> our layer must close and drop the frame */
  { const c = await ctr('[data-k=nav-fishing]'); await p.mouse.click(c.x, c.y); await p.waitForTimeout(1500); const f = fishWin();
    const ft = await f.evaluate(() => { const t = Array.from(document.querySelectorAll('*')).filter(e => e.children.length <= 3 && /^\s*FIGHT\s*$/.test(e.textContent) && e.getBoundingClientRect().top > 640)[0]; if (!t) return null; const r = t.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (ft) { await p.mouse.click(ft.x, ft.y); try { await p.waitForFunction(() => !document.getElementById('stage').classList.contains('x-fishing'), null, { timeout: 6000 }); rep.ownDockCloses = true; } catch (e) { rep.ownDockCloses = false; } rep.frameAfterOwnDock = await ev(() => HUD.extra.fishFrame() ? 'kept' : 'removed'); }
    else rep.ownDockCloses = 'its FIGHT tab not found'; }
  rep.fps = await ev(() => SLICE.test.stats().fps);
  rep.main = { pageerror: main.pageerror.length, console: main.console.length, failed: main.failed.length, list: main };
  rep.fish = { console: fish.console.length, failed: fish.failed.length, list: fish };
  const list = Array.from(files).sort(); fs.writeFileSync(path.join(HERE, 'fishing-files.txt'), list.join('\n') + '\n'); rep.files = list.length;
  fs.writeFileSync(path.join(HERE, 'run-fish.json'), JSON.stringify(rep, null, 1)); console.log(JSON.stringify(rep, null, 1)); await b.close();
})();
