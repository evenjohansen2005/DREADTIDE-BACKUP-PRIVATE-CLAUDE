/* tools/game/crawl.js: the DREADTIDE game crawl (brief 288). Opens every game page with ?game=1 at 1280x720 in a real browser, taps through it so the
   lazily loaded files are asked for, and lists every file each page asked the server for. It changes no page and copies nothing (ship.py copies).
   Run from "/home/user/Ny mappe":  node tools/game/crawl.js <base> <out.json> [page,page,...]
     base default http://127.0.0.1:8765/ (serves docs/redesign/v3). out.json: { base, when, pages: { name: { url, files, errors, aborted, taps, notes } } }
   What it taps, per page (all in a fresh browser context, so no save leaks between pages):
     every page: the page's own tap targets (the rects/hits/zones its robot API lists, in the frame each page uses) and every visible DOM button
       (button, .kbtn, [data-k], [data-id], [onclick], [role=button], cursor:pointer), in up to 3 rounds (new targets that appear after a tap are tapped next round);
       a tap that leaves the page re-opens it. The shell's own dock and MORE are NOT tapped here (SHELL.test.noNav is on): each page is crawled on its own.
     fight:  jump to the boss, kill him (SLICE.test), wait for the chest (c2auto), CLAIM it with a real click, EQUIP, then the defeat screen (SLICE.test.pushed).
     skills: every skill in every slot (PAGE_SKILLS.test.select), so every film and picture is asked for.
     daily:  the claim (the DEEP HAUL film plays to its end).
   Weak spot: a file whose name is built at run time AND only asked for after a tap this crawl does not make is missed. ship.py adds the names it can
   read in the source; the robot (tools/game/robot.js) then fails on any 404 in the build. */
const { chromium } = require('playwright'); const fs = require('fs');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = process.argv[3], ONLY = (process.argv[4] || '').split(',').filter(Boolean);
const PG = 'fxkit/pages/';
const PAGES = [
  { n: 'fight', u: PG + 'fight/lab/slice2/index.html?chest=2&game=1&c2auto=700', wait: 4000, act: fight },
  { n: 'fishing', u: 'fxkit/sea/out/index.html?full=1&game=1', wait: 3000, act: fishing },
  { n: 'armory', u: PG + 'armory/index.html?game=1' },
  { n: 'skills', u: PG + 'skills/index.html?game=1', act: skills },
  { n: 'rolls', u: PG + 'rolls/index.html?game=1' },
  { n: 'crew', u: PG + 'crew/index.html?game=1' },
  { n: 'daily', u: PG + 'daily/index.html?game=1', act: daily },
  { n: 'pass', u: PG + 'pass/index.html?game=1' },
  { n: 'store', u: PG + 'treasury/index.html?game=1' },
  { n: 'ranks', u: PG + 'ranks/index.html?game=1' },
  { n: 'guild', u: PG + 'guild/index.html?game=1' }
];
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* every tap target the page offers right now, in CLIENT pixels: [{ id, x, y }] */
function targets() {
  const out = [], sh = window.SHELL && SHELL.el && SHELL.el.isConnected ? SHELL.el : null;
  const sr = sh ? sh.getBoundingClientRect() : { left: 0, top: 0, width: 1280 }, k = sr.width / 1280;
  const st = (id, x, y) => out.push({ id: 'api:' + id, x: sr.left + x * k, y: sr.top + y * k });
  const add = (o, f) => { try { const r = o && o.test && o.test.rects ? o.test.rects() : null; if (r) Object.keys(r).forEach(id => f(id, r[id])); } catch (e) { } };
  add(window.PAGE_ROLLS, (id, r) => st(id, r[0], r[1])); add(window.PAGE_TREASURY, (id, r) => st(id, r[0], r[1])); add(window.PAGE_RANKS, (id, r) => st(id, r[0], r[1]));
  add(window.PAGE_GUILD, (id, r) => st(id, r[0], r[1])); add(window.KIT, (id, r) => st(id, r[0], r[1]));
  add(window.PAGE_ARMORY, (id, r) => out.push({ id: 'api:' + id, x: r[0], y: r[1] }));   /* the armory lists client pixels */
  try { if (window.PAGE_CREW && PAGE_CREW.test.hits) { const cv = Array.from(document.querySelectorAll('canvas')).sort((a, b) => b.width * b.height - a.width * a.height)[0], r = cv.getBoundingClientRect();
    PAGE_CREW.test.hits().forEach(h => out.push({ id: 'api:' + h.name + '@' + Math.round(h.x) + ',' + Math.round(h.y), x: r.left + h.x * r.width / cv.width, y: r.top + h.y * r.height / cv.height })); } } catch (e) { }
  try { if (window.PAGE_DAILY && PAGE_DAILY.test.zones) PAGE_DAILY.test.zones().forEach(z => st(z.id, z.x, z.y)); } catch (e) { }
  /* DOM buttons, topmost at their centre only (a button under a pop-up is not tapped) */
  const sel = 'button,.kbtn,[data-k],[data-id],[onclick],[role=button]', picked = new Set();
  Array.from(document.querySelectorAll('body *')).forEach(e => {
    for (let a = e.parentElement; a; a = a.parentElement) if (picked.has(a)) return;   /* a button's own children are not tapped again */
    if (sh && sh.contains(e)) return; if (e.closest('#dev')) return;
    const cs = getComputedStyle(e); if (!(e.matches(sel) || cs.cursor === 'pointer')) return;
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return;
    const b = e.getBoundingClientRect(); if (b.width < 6 || b.height < 6) return;
    const x = b.left + b.width / 2, y = b.top + b.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return;
    const top = document.elementFromPoint(x, y); if (!top || !(top === e || e.contains(top))) return;
    picked.add(e); out.push({ id: 'dom:' + e.tagName + '#' + (e.id || '') + '.' + (typeof e.className === 'string' ? e.className.replace(/\s+/g, '.') : '') + '[' + (e.dataset.k || e.dataset.id || '') + ']' + (e.textContent || '').trim().slice(0, 16), x, y });
  });
  return out.map(o => ({ id: o.id, x: Math.round(o.x), y: Math.round(o.y) })).filter(o => o.x >= 0 && o.y >= 0 && o.x < innerWidth && o.y < innerHeight);
}

async function quiet(p) { try { await p.evaluate(() => { if (window.SHELL && SHELL.test) { SHELL.test.noNav = true; SHELL.test.fast = true; }
  [window.PAGE_TREASURY, window.PAGE_RANKS, window.PAGE_GUILD, window.PAGE_ARMORY].forEach(o => { try { if (o && o.test) o.test.fast = true; } catch (e) { } }); }); } catch (e) { } }

async function tapRounds(p, pg, url, info) {
  const done = new Set(); let taps = 0;
  for (let round = 0; round < 3 && taps < 160; round++) {
    let list; try { list = await p.evaluate(targets); } catch (e) { info.notes.push('targets: ' + String(e).slice(0, 120)); break; }
    const fresh = list.filter(t => !done.has(t.id)); if (!fresh.length) break;
    for (const t of fresh) { if (taps >= 160) break; done.add(t.id); taps++;
      const before = p.url();
      try { await p.mouse.click(t.x, t.y); } catch (e) { info.notes.push('tap ' + t.id + ': ' + String(e).slice(0, 80)); }
      await sleep(320);
      if (p.url() !== before) { info.notes.push('left the page on ' + t.id + ' -> ' + p.url().replace(BASE, '')); await p.goto(BASE + url, { waitUntil: 'load' }).catch(() => 0); await sleep(pg.wait || 2200); await quiet(p); }
    }
    await sleep(900);
  }
  info.taps = taps; info.tapped = Array.from(done);
}

/* ------------------------------------------------ page acts (run before the generic taps) */
async function fight(p, info) {
  await p.waitForFunction(() => window.SLICE && SLICE.ready && (!window.CHEST2 || CHEST2.state().ready), null, { timeout: 30000 }).catch(() => info.notes.push('fight not ready in 30 s'));
  for (let i = 0; i < 100; i++) { if (await p.evaluate(() => SLICE.test.jump(5)).catch(() => false)) break; await sleep(150); }
  await p.waitForFunction(() => !!SLICE.state().boss, null, { timeout: 30000 }).catch(() => info.notes.push('no boss in 30 s'));
  await sleep(2500);
  let killed = false; for (let i = 0; i < 100 && !killed; i++) { killed = await p.evaluate(() => SLICE.test.bossKill()).catch(() => false); if (!killed) await sleep(150); }
  info.notes.push('boss killed: ' + killed);
  /* the chest lands; CLAIM with a real click */
  const landed = await p.waitForFunction(() => window.CHEST2 && CHEST2.state().landed, null, { timeout: 30000 }).then(() => true).catch(() => false);
  if (landed) { await sleep(300); const bx = await p.locator('[data-k="c2-claim"]').boundingBox().catch(() => null);
    if (bx) await p.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); else await p.evaluate(() => CHEST2.claim()); info.notes.push('chest claimed by ' + (bx ? 'a click' : 'CHEST2.claim()'));
    const card = await p.waitForFunction(() => CHEST2.state().phase === 'card', null, { timeout: 40000 }).then(() => true).catch(() => false);
    let shut = false; for (let i = 0; i < 60 && card && !shut; i++) { await sleep(500); shut = await p.evaluate(() => { if (!CHEST2.state().active) return true; CHEST2.choose('equip'); return false; }).catch(() => false); }
    info.notes.push('chest card: ' + card + ', closed by EQUIP: ' + shut);
    await sleep(2000); } else info.notes.push('chest never landed');
  /* the defeat screen (its faces and art) */
  await p.evaluate(() => SLICE.test.pushed()).catch(e => info.notes.push('pushed: ' + String(e).slice(0, 80))); await sleep(5000);
}
async function fishing(p, info) { /* the start sign, then a cast: the generic taps open the bag, log, quests, bait, rod, auto and the pearl shop */
  await p.mouse.click(640, 360); await sleep(800); const c = await p.locator('#cast').boundingBox().catch(() => null); if (c) { await p.mouse.click(c.x + c.width / 2, c.y + c.height / 2); await sleep(6000); } info.notes.push('cast: ' + !!c); }
async function skills(p, info) {
  await p.waitForFunction(() => window.PAGE_SKILLS && PAGE_SKILLS.ready, null, { timeout: 15000 }).catch(() => info.notes.push('skills not ready'));
  const ids = await p.evaluate(() => PAGE_SKILLS.SK.map(s => s.id)).catch(() => []);
  for (const id of ids) { await p.evaluate(i => PAGE_SKILLS.test.select(i), id).catch(() => 0); await sleep(450); }
  for (const s of ['WEAPON', 'FRUIT', 'CREW', 'ULTIMATE']) { await p.evaluate(s => PAGE_SKILLS.test.tab(s), s).catch(() => 0); await sleep(300); }
  info.notes.push('skills selected: ' + ids.length);
}
async function daily(p, info) {
  await p.waitForFunction(() => window.READY && window.PAGE_DAILY, null, { timeout: 15000 }).catch(() => info.notes.push('daily not ready'));
  const s0 = await p.evaluate(() => PAGE_DAILY.test.state()).catch(() => null);
  if (s0 && !s0.claimed) { await p.evaluate(() => PAGE_DAILY.test.claim()); await p.waitForFunction(() => PAGE_DAILY.test.state().phase === 'after', null, { timeout: 40000 }).catch(() => info.notes.push('haul film did not end in 40 s')); }
  await sleep(1500); const s1 = await p.evaluate(() => PAGE_DAILY.test.state()).catch(() => null); info.notes.push('daily claimed: ' + (s1 && s1.claimed) + ' chests ' + JSON.stringify(s1 && s1.chests));
}

(async () => {
  const b = await chromium.launch(), res = { base: BASE, when: new Date().toISOString(), pages: {} };
  for (const pg of PAGES) {
    if (ONLY.length && ONLY.indexOf(pg.n) < 0) continue;
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), files = new Set(), errors = [], aborted = [], info = { url: pg.u, notes: [] };
    p.on('dialog', d => d.dismiss().catch(() => 0));
    p.on('request', r => { const u = r.url(); if (u.startsWith(BASE)) files.add(decodeURIComponent(u.slice(BASE.length).split('#')[0].split('?')[0])); else if (!/^(data|blob|about):/.test(u)) errors.push('external ' + u); });
    p.on('pageerror', e => errors.push('pageerror ' + String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text().slice(0, 200)); });
    p.on('requestfailed', r => { const t = (r.failure() || {}).errorText || ''; (/ABORTED/.test(t) ? aborted : errors).push('failed ' + r.url().replace(BASE, '') + ' ' + t); });
    p.on('response', r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url().replace(BASE, '')); });
    const t0 = Date.now();
    await p.goto(BASE + pg.u, { waitUntil: 'load', timeout: 30000 }).catch(e => errors.push('goto ' + String(e).slice(0, 120)));
    await sleep(pg.wait || 2200); await quiet(p);
    if (pg.act) await pg.act(p, info).catch(e => info.notes.push('act: ' + String(e).slice(0, 160)));
    await quiet(p); await tapRounds(p, pg, pg.u, info); await sleep(2500);
    info.files = Array.from(files).filter(f => f && !f.endsWith('/')).sort(); info.errors = errors; info.aborted = aborted; info.ms = Date.now() - t0;
    res.pages[pg.n] = info; await ctx.close();
    console.log((pg.n + '          ').slice(0, 9) + ' files ' + info.files.length + ' taps ' + info.taps + ' errors ' + errors.length + ' ' + Math.round(info.ms / 1000) + 's' + (info.notes.length ? '  ' + info.notes.filter(n => !/^left the page/.test(n)).join(' | ').slice(0, 220) : ''));
  }
  await b.close(); if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  const all = new Set(); Object.values(res.pages).forEach(i => i.files.forEach(f => all.add(f))); console.log('crawl done: ' + Object.keys(res.pages).length + ' pages, ' + all.size + ' distinct files');
})();
