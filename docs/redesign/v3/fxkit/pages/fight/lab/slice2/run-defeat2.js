/* brief 080 lane I + lane J (painted scene): the DEFEAT SEQUENCE check. Pictures dj-wave/dj-best/dj-boss/dj-strip (lane J; lane I's df-* are kept). From /home/user/Ny mappe, server on 8765: node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-defeat2.js
   Page 1 (AUTO): lose at wave 3 -> df-wave.png, countdown hops back in; then MANUAL: lose at wave 4 (beats the best 3) -> df-best.png, waits 6 s, a real click hops.
   Page 2 (AUTO): lose in the boss fight -> df-boss.png, hop. Then again in the boss fight with the sequence held at 16 times 250 ms apart -> df-strip.png.
   Page 3: skip check (a click at 300 ms does nothing, a click at 800 ms jumps to the finished panel).
   Checks: 0 errors, step times from the blow, no overlapping boxes, every text >= 20 px, title >= 56 px, restart works. Numbers: run-defeat2.json */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const HERE = __dirname, TMP = path.join(HERE, 'shots2', 'dj'); fs.mkdirSync(TMP, { recursive: true });
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html';
const OUT = { errors: {}, cases: {}, overlaps: {}, small: {}, ok: true };

async function open(b) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  const bad = { pageerror: [], console: [], failed: [] };
  p.on('pageerror', e => bad.pageerror.push(String(e.message))); p.on('console', m => { if (m.type() === 'error') bad.console.push(m.text().slice(0, 300)); });
  p.on('requestfailed', r => bad.failed.push(r.url())); p.on('response', r => { if (r.status() >= 400) bad.failed.push(r.status() + ' ' + r.url()); });
  await p.goto(URL); await p.waitForFunction(() => window.SLICE && SLICE.ready && window.DEFEAT, null, { timeout: 20000 }); await p.mouse.move(5, 300);
  await p.evaluate(() => { window.__blow = []; SLICE.on('defeat', () => window.__blow.push(performance.now())); window.__ph = []; (function poll() { const s = DEFEAT.state(); const k = s ? s.phase : 'none'; if (!window.__ph.length || window.__ph[window.__ph.length - 1].k !== k) window.__ph.push({ k, t: performance.now() }); requestAnimationFrame(poll); })(); });
  return { p, bad };
}
const until = async (p, fn, ms, arg) => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 20 }); return true; } catch (e) { return false; } };

/* boxes that must not touch (stage px); a 0 px gap counts as touching */
function hit(a, b, pad) { pad = pad || 0; return a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad; }
function overlaps(R) {
  const bad = [], k = Object.keys(R);
  const pairs = [['scene', 'by'], ['scene', 'near'], ['scene', 'nearv'], ['scene', 'cmp'], ['band', 'panel'], ['title', 'panel'], ['title', 'by'], ['band', 'by'], ['by', 'panel'], ['panel', 'btn'], ['panel', 'mate0'], ['panel', 'mate1'], ['panel', 'loot'], ['mate0', 'btn', 9], ['mate1', 'btn', 9], ['loot', 'btn', 9], ['count', 'btn'], ['near', 'nearv'], ['nearv', 'cmp'], ['near', 'cmp'], ['mate0', 'mate1']];
  const rows = k.filter(n => /^row_/.test(n)); for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) pairs.push([rows[i], rows[j]]);
  rows.forEach(r => { pairs.push([r, 'near'], [r, 'scene'], [r, 'nearv'], [r, 'cmp']); const id = r.slice(4); ['stamp_', 'old_'].forEach(q => { if (R[q + id]) pairs.push([q + id, 'val_' + id]); }); if (R['stamp_' + id] && R['old_' + id]) pairs.push(['stamp_' + id, 'old_' + id]); });
  pairs.forEach(([a, b, pad]) => { if (R[a] && R[b] && R[a].w && R[b].w && hit(R[a], R[b], pad)) bad.push(a + ' x ' + b); });
  // stamps, old best and values stay inside their row
  rows.forEach(r => { const id = r.slice(4); ['stamp_', 'old_', 'val_'].forEach(q => { const e = R[q + id], o = R[r]; if (e && (e.x < o.x || e.x + e.w > o.x + o.w)) bad.push(q + id + ' outside row'); }); });
  return bad;
}
async function texts(p) {   // every visible text in the defeat screen: font size
  return p.evaluate(() => { const out = []; document.querySelectorAll('.d-wrap *').forEach(e => { if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const cs = getComputedStyle(e); if (cs.display === 'none' || e.offsetParent === null) return; out.push({ cls: e.className || e.tagName, txt: e.textContent.trim().slice(0, 30), px: parseFloat(cs.fontSize) }); }); return out; });
}
async function finished(p, name, shot) {
  const R = await p.evaluate(() => DEFEAT.rects()); const T = await texts(p);
  OUT.overlaps[name] = overlaps(R); OUT.small[name] = T.filter(t => t.px < 20 || (/d-title/.test(t.cls) && t.px < 56)).map(t => t.txt + ' ' + t.px);
  if (shot) await p.screenshot({ path: path.join(HERE, shot) });
  return R;
}
async function loseAt(p, wave, boss) {
  await p.evaluate(w => SLICE.test.jump(w), wave);
  if (boss) await until(p, () => { const b = SLICE.test.boss(); return b && b.st !== 'enter' && SLICE.state().boss; }, 20000);
  else await until(p, w => SLICE.state().wave === w && SLICE.test.foes().some(f => !f.dead), 15000, wave);
  await p.waitForTimeout(boss ? 1500 : 800);
  await p.evaluate(() => SLICE.test.lose());
  return until(p, () => SLICE.test.phase() === 'defeat', 30000);
}
async function caseRun(p, name, wave, opt) {
  const c = { wave };
  await p.evaluate(a => SLICE.setAuto(a), !opt.manual);
  c.lost = await loseAt(p, wave, opt.boss);
  const t0 = await p.evaluate(() => window.__blow[window.__blow.length - 1]);
  if (opt.manual) { await until(p, () => DEFEAT.state() && DEFEAT.state().phase === 'wait', 8000); }
  else await until(p, () => DEFEAT.state() && DEFEAT.state().phase === 'count', 8000);
  c.toDone_ms = Math.round((await p.evaluate(() => performance.now())) - t0);
  await p.waitForTimeout(700);
  c.steps = await p.evaluate(() => DEFEAT.times());
  const st = await p.evaluate(() => { const s = DEFEAT.state(); return { scene: s.scene, phase: s.phase, rows: s.rows, near: s.near, by: s.by, count: s.count, auto: s.auto, sum: { wave: s.s.wave, newBest: s.s.newBest, prevBest: s.s.prevBest, enemies: s.s.enemies, bosses: s.s.bosses, big: s.s.big, dealt: s.s.dealt, time: s.s.time } }; });
  Object.assign(c, st);
  c.rects = await finished(p, name, opt.shot);
  if (opt.manual) { await p.waitForTimeout(6000); c.stillWaiting = await p.evaluate(() => SLICE.test.phase() === 'defeat' && DEFEAT.state() && DEFEAT.state().phase === 'wait');
    const r = await p.evaluate(() => DEFEAT.rect()); await p.mouse.click(r.x + r.w / 2, r.y + r.h / 2); }
  else { const tc = await p.evaluate(() => performance.now()); await until(p, () => SLICE.test.phase() !== 'defeat', 9000); c.countdown_ms = Math.round((await p.evaluate(() => performance.now())) - tc) + 700; }
  c.restarted = await until(p, () => SLICE.test.phase() !== 'defeat', 3000);
  await p.waitForTimeout(400);
  c.after = await p.evaluate(() => { const s = SLICE.state(); return { phase: s.phase, wave: s.wave, hp: s.hero.hp + '/' + s.hero.max, screenGone: !DEFEAT.state(), filter: document.getElementById('fight').style.filter }; });
  OUT.cases[name] = c; return c;
}

(async () => {
  const b = await chromium.launch();
  // page 1: wave 3 AUTO, then wave 4 MANUAL (beats the best)
  let { p, bad } = await open(b);
  await caseRun(p, 'wave3_auto', 3, { shot: 'dj-wave.png' });
  await caseRun(p, 'best_manual', 4, { manual: true, shot: 'dj-best.png' });
  OUT.errors.page1 = { ...bad, slice: await p.evaluate(() => SLICE.test.errors()) }; await p.close();
  // page 2: boss AUTO, then the strip
  ({ p, bad } = await open(b));
  await caseRun(p, 'boss_auto', 5, { boss: true, shot: 'dj-boss.png' });
  await p.evaluate(() => SLICE.setAuto(true)); await loseAt(p, 5, true);
  const frames = [];
  for (let i = 0; i < 16; i++) { const t = i * 250; await p.evaluate(t => DEFEAT.hold(t), t); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const f = path.join(TMP, 'f' + String(i).padStart(2, '0') + '.png'); await p.screenshot({ path: f }); frames.push(f); }
  await p.evaluate(() => DEFEAT.hold(null)); OUT.cases.strip = { holdTimes: frames.map((f, i) => i * 250), by: await p.evaluate(() => DEFEAT.state().by), near: await p.evaluate(() => DEFEAT.state().near) };
  OUT.errors.page2 = { ...bad, slice: await p.evaluate(() => SLICE.test.errors()) }; await p.close();
  execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image, ImageDraw
fs = sys.argv[2:]; W, H = 640, 360; out = Image.new('RGB', (W * 4, H * 4), (5, 7, 15)); d = ImageDraw.Draw(out)
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS); x, y = (i % 4) * W, (i // 4) * H; out.paste(im, (x, y))
    d.rectangle([x + 4, y + 4, x + 70, y + 22], fill=(5, 7, 15)); d.text((x + 8, y + 7), '%d ms' % (i * 250), fill=(255, 210, 60))
out.save(sys.argv[1])`, path.join(HERE, 'dj-strip.png'), ...frames]);
  // page 3: skip
  ({ p, bad } = await open(b));
  await p.evaluate(() => SLICE.setAuto(false)); await loseAt(p, 2, false);
  const sk = {}; const t0 = await p.evaluate(() => window.__blow[window.__blow.length - 1]);
  await p.waitForFunction(t0 => performance.now() - t0 >= 300, t0); await p.mouse.click(640, 400); sk.at300 = await p.evaluate(() => DEFEAT.state().phase);
  await p.waitForFunction(t0 => performance.now() - t0 >= 800, t0); await p.mouse.click(640, 400); await p.waitForTimeout(120);
  sk.at800 = await p.evaluate(() => ({ phase: DEFEAT.state().phase, t: DEFEAT.state().t })); sk.rows = await p.evaluate(() => DEFEAT.state().rows);
  await finished(p, 'skip', null);
  await p.keyboard.press('Enter'); sk.restarted = await until(p, () => SLICE.test.phase() !== 'defeat', 3000);
  OUT.cases.skip = sk; OUT.errors.page3 = { ...bad, slice: await p.evaluate(() => SLICE.test.errors()) }; await p.close();
  await b.close();
  const nErr = Object.values(OUT.errors).reduce((n, e) => n + e.pageerror.length + e.console.length + e.failed.length + e.slice.length, 0) + Object.values(OUT.cases).filter(c => c.scene && c.scene.err).length, nOv = Object.values(OUT.overlaps).reduce((n, a) => n + a.length, 0), nSm = Object.values(OUT.small).reduce((n, a) => n + a.length, 0);
  OUT.summary = { errors: nErr, overlaps: nOv, smallText: nSm, restarts: Object.values(OUT.cases).filter(c => c.restarted === true).length, autoToCountdown_ms: ['wave3_auto', 'boss_auto'].map(k => OUT.cases[k] && OUT.cases[k].toDone_ms), manualHeld: OUT.cases.best_manual && OUT.cases.best_manual.stillWaiting };
  OUT.ok = nErr === 0 && nOv === 0 && nSm === 0;
  fs.writeFileSync(path.join(HERE, 'run-defeat2.json'), JSON.stringify(OUT, null, 1));
  console.log(JSON.stringify(OUT.summary), JSON.stringify(Object.fromEntries(Object.entries(OUT.cases).map(([k, c]) => [k, { scene: c.scene, steps: c.steps, near: c.near, by: c.by, rows: c.rows, after: c.after, cd: c.countdown_ms, skip: c.at800 }]))));
  console.log('overlaps', JSON.stringify(OUT.overlaps), 'small', JSON.stringify(OUT.small)); console.log('errors', JSON.stringify(OUT.errors).slice(0, 1500));
})().catch(e => { console.error(e); process.exit(1); });
