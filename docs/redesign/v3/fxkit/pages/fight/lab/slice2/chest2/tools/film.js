/* chest2 film (brief 246): the WHOLE flow in the real fight page, 1280x720, 30 fps, from 2 s before the boss's death to 3 s after the captain's first blow with the new weapon.
   The page runs on a VIRTUAL clock (performance.now, rAF, timers and CSS animations are stepped 1/30 s a frame), so the film is exact whatever the machine's load is.
   node tools/film.js <name> <type 0-5> <rarity 0-6> <grade 0-6> [seed] [choice equip|keep] [claimDelayMs|auto]     (server on 8765; one at a time)
   Writes ../films/chest2-<name>.mp4, ../films/chest2-<name>.json (the times) and ../chest2-watch-<name>.png (a frame every 250 ms). KEEP=1 keeps the frames. */
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), cp = require('child_process');
const [name, type, rarity, grade, seed = '7', choice = 'equip', claimDelay = '500'] = process.argv.slice(2);
const OUT = path.join(__dirname, '..', 'films'), FR = path.join(process.env.C2TMP || '/tmp', 'chest2-frames-' + name); fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html?chest=2&c2type=' + type + '&c2rarity=' + rarity + '&c2grade=' + grade + '&c2seed=' + seed + '&c2var=none' + (claimDelay === 'auto' ? '' : '') + (process.env.C2Q || '');
const DT = 1000 / 30;
function clock() { var now = 0, id = 1, rafs = [], timers = [], D0 = Date.now();
  performance.now = function () { return now; }; Date.now = function () { return D0 + Math.floor(now); };
  window.requestAnimationFrame = function (f) { rafs.push({ id: ++id, f: f }); return id; }; window.cancelAnimationFrame = function (i) { rafs = rafs.filter(function (r) { return r.id !== i; }); };
  window.setTimeout = function (f, ms) { var a = Array.prototype.slice.call(arguments, 2); timers.push({ id: ++id, at: now + (+ms || 0), f: f, a: a }); return id; };
  window.setInterval = function (f, ms) { var a = Array.prototype.slice.call(arguments, 2); timers.push({ id: ++id, at: now + (+ms || 0), f: f, a: a, every: Math.max(1, +ms || 0) }); return id; };
  window.clearTimeout = window.clearInterval = function (i) { timers = timers.filter(function (t) { return t.id !== i; }); };
  window.__now = function () { return now; };
  window.__tick = function (dt) { now += dt; var guard = 0; for (;;) { var due = timers.filter(function (t) { return t.at <= now; }).sort(function (a, b) { return a.at - b.at; })[0]; if (!due || guard++ > 2000) break; if (due.every) due.at += due.every; else timers = timers.filter(function (t) { return t !== due; }); try { if (typeof due.f === 'function') due.f.apply(null, due.a); } catch (e) { console.error(e); } }
    var r = rafs; rafs = []; r.forEach(function (x) { try { x.f(now); } catch (e) { console.error(e); } });
    document.getAnimations().forEach(function (a) { if (a.__v0 === undefined) { a.__v0 = now; try { a.pause(); } catch (e) { /* idle */ } } try { a.currentTime = now - a.__v0; } catch (e) { /* gone */ } }); return now; }; }
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push('PAGE ' + e)); p.on('console', m => { if (m.type() === 'error') errs.push('CON ' + m.text()); }); p.on('requestfailed', r => errs.push('REQ ' + r.url()));
  await p.addInitScript(clock); await p.goto(URL);
  const tick = (n = 1) => p.evaluate(([n, dt]) => { for (var i = 0; i < n; i++) window.__tick(dt); return window.__now(); }, [n, DT]);
  for (let i = 0; i < 4000; i++) { await tick(2); if (await p.evaluate(() => !!(window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.CHEST2 && CHEST2.state().ready))) break; await p.waitForTimeout(15); }
  await p.evaluate(() => { window.__ev = []; ['boss_dead', 'hit', 'kill', 'sail', 'card'].forEach(n => SLICE.on(n, d => window.__ev.push([n, window.__now(), d && d.by]))); SLICE.test.jump(5); });
  for (let i = 0; i < 40; i++) { await tick(5); if (await p.evaluate(() => !!SLICE.state().boss)) break; }   // the boss wave is on
  await tick(30 * 5);                                                                                         // he has walked in and the fight is on
  let f = 0, t0 = await tick(0), killAsk = t0 + 2000, kill = null, clickAt = null, chooseAt = null, doneAt = null, swingAt = null, marks = {}, stopAt = null, clicked = false, chose = false;
  const shot = async () => { await p.screenshot({ path: path.join(FR, 'f' + String(f).padStart(5, '0') + '.png') }); f++; };
  while (f < 30 * 110) { const now = await tick(1);
    if (kill === null && now >= killAsk) { if (await p.evaluate(() => SLICE.test.bossKill())) kill = now; }
    const st = await p.evaluate(() => { const s = CHEST2.state(), S = window.REVEAL._S && REVEAL._S(); return { ph: s.phase, landed: s.landed, t: s.t, btn: !!(S && S.ui && S.ui.end && S.ui.end.on && S.t - S.ui.end.t0 > S.ui.end.btnAt), ev: window.__ev, times: CHEST2.times, held: s.held, cardNew: SLICE.state().cards[0].isNew, phase: SLICE.state().phase, err: CHEST2.errors.length }; });
    if (st.landed && clickAt === null && claimDelay !== 'auto') clickAt = now + (+claimDelay);
    if (clickAt !== null && !clicked && now >= clickAt) { clicked = true; marks.claimClick = now; await p.mouse.click(322, 676); }
    if (st.ph === 'card' && marks.card === undefined) marks.card = now;
    if (st.btn && chooseAt === null) chooseAt = now + 1000;
    if (chooseAt !== null && !chose && now >= chooseAt) { chose = true; marks.choice = now; if (choice === 'keep') await p.mouse.click(1132, 656); else await p.mouse.click(852, 652); }
    if (chose && st.times.length && doneAt === null) doneAt = now;
    if (doneAt !== null && swingAt === null) { const h = st.ev.filter(e => e[0] === 'hit' && e[1] > doneAt)[0]; if (h) { swingAt = h[1]; stopAt = swingAt + 3000; } }
    await shot(); if (stopAt !== null && now >= stopAt) break; if (f % 150 === 0) console.log(name, 'frame', f, st.ph, Math.round(st.t), errs.length ? errs[0] : ''); }
  const fin = await p.evaluate(() => ({ times: CHEST2.times, c2err: CHEST2.errors, slErr: SLICE.test.errors ? SLICE.test.errors() : null, ext: SLICE.test.extErrors ? SLICE.test.extErrors() : null, log: CHEST2.log, held: CHEST2.state().held, card: SLICE.state().cards[0] }));
  await b.close();
  const rel = v => v === null || v === undefined ? null : Math.round(v - t0) / 1000, T = fin.times[0] || {};
  const info = { name, url: URL, frames: f, fps: 30, seconds: Math.round(f / 30 * 10) / 10, killAt: rel(kill), claimClickAt: rel(marks.claimClick), cardAt: rel(marks.card), choiceAt: rel(marks.choice), backAt: rel(doneAt), firstBlowAt: rel(swingAt), killToCard_s: marks.card && kill ? Math.round(marks.card - kill) / 1000 : null, killToClaim_s: marks.claimClick && kill ? Math.round(marks.claimClick - kill) / 1000 : null,
    plan: T, held: fin.held, weaponCard: fin.card && { name: fin.card.name, word: fin.card.word, isNew: fin.card.isNew, hasPic: !!fin.card.pic }, pageErrors: errs, chest2Errors: fin.c2err, sliceErrors: fin.slErr, extErrors: fin.ext, log: fin.log };
  fs.writeFileSync(path.join(OUT, 'chest2-' + name + '.json'), JSON.stringify(info, null, 1));
  cp.execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(FR, 'f%05d.png'), '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '2', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(OUT, 'chest2-' + name + '.mp4')]);
  cp.execFileSync('python3', [path.join(__dirname, 'sheet.py'), FR, path.join(__dirname, '..', 'chest2-watch-' + name + '.png'), String(info.killAt)]);
  if (!process.env.KEEP) fs.rmSync(FR, { recursive: true, force: true });
  console.log(JSON.stringify({ name: info.name, seconds: info.seconds, killToCard_s: info.killToCard_s, killToClaim_s: info.killToClaim_s, plan: info.plan, held: info.held, card: info.weaponCard, errors: [errs.length, fin.c2err.length, (fin.slErr || []).length] }));
})();
