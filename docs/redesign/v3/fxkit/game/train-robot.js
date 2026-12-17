/* TRAIN ROBOT (brief 317-F2): THE LEVER (TRAINING), THE POPS (small crates), IRON from bosses and the cleaned chest end card, in a real NEW GAME.
   Run from the repo root:  node docs/redesign/v3/fxkit/game/train-robot.js [base]     (server: docs/redesign/v3 on 127.0.0.1:8765)
   Writes game/317f2/*.png (1280x720 stills) and game/train-robot.json. Exit 0 = no failures.
   Checks: a new game earns; the TRAIN button lights after the first boss; a DAMAGE buy (tapped in the panel) raises the measured damage per captain blow by the knob
   (Math.random held at 0.5 while measuring, so the blows are the same before and after); PLAYER.training is saved and kept after a reload; a defeat shows the TRAIN box;
   a crate pops on every 2nd cleared wave and pays; a boss kill pays 1 iron; the end card: no LUCK panel on a COMMON, CLAIM by the chest, a duplicate shows YOUR weapon's power. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, '317f2'), FIGHT = 'fxkit/pages/fight/lab/slice2/index.html?chest=2&game=1';
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), fails = [], R = {};
  const fail = (n, m) => { fails.push(n + ': ' + m); console.log('FAIL ' + n + ': ' + m); }, ok = (c, n, m) => { if (!c) fail(n, m); else console.log('ok   ' + n); };
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + String(e).slice(0, 200))); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)); });
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  const shot = (n) => p.screenshot({ path: path.join(OUT, n + '.png') });
  const ready = () => p.waitForFunction(() => window.SLICE && SLICE.ready && window.HUD && HUD.ready && window.CHEST2 && CHEST2.state().ready && window.SHELL_FIGHT && SHELL_FIGHT.ready && window.TRAIN && !TRAIN.stub && window.POPS, null, { timeout: 40000 });
  const ev = (f, a) => p.evaluate(f, a), wait = ms => p.waitForTimeout(ms);
  const tapCards = () => ev(() => { [0, 1, 3].forEach(i => { try { SLICE.tap(i); } catch (e) { } }); });
  async function untilPhase(test, ms, every) { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await ev(test)) return true; if (every) await every(); await wait(250); } return false; }
  async function chestThrough(choice, onCard) {   /* the reveal after a boss kill: CLAIM by tapping the button where it stands now, then the end card, then EQUIP/KEEP */
    const on = await untilPhase(() => document.getElementById('hud').classList.contains('c2-claimon'), 30000); if (!on) { fail('chest', 'CLAIM never showed: ' + JSON.stringify(await ev(() => ({ ph: SLICE.state().phase, wave: SLICE.state().wave, boss: !!SLICE.state().boss, c2: CHEST2.state().phase, pend: CHEST2.state().pending, err: CHEST2.errors.slice(-2) })))); await shot('x-fail-claim'); return null; }
    await wait(600); const cb = await p.locator('#c2-claim').boundingBox(); const claimAt = cb && { x: Math.round(cb.x), y: Math.round(cb.y), w: Math.round(cb.width), h: Math.round(cb.height) };
    if (onCard && onCard.claimShot) await shot(onCard.claimShot);
    await p.mouse.click(cb.x + cb.width / 2, cb.y + cb.height / 2);
    const card = await untilPhase(() => CHEST2.state().phase === 'card', 60000); if (!card) { fail('chest', 'no end card'); return null; }
    await wait(4200); const st = await ev(() => CHEST2.state()); if (onCard && onCard.cardShot) await shot(onCard.cardShot);
    let chose = false; for (let i = 0; i < 40 && !chose; i++) { chose = await ev(c => { try { return !!CHEST2.choose(c); } catch (e) { return false; } }, choice); if (!chose) await wait(300); }
    if (!chose) { await p.mouse.click(choice === 'keep' ? 1132 : 852, choice === 'keep' ? 656 : 652); await wait(300); }   /* the end card's own boxes (ui.js U.buttons) */
    await untilPhase(() => !document.getElementById('hud').classList.contains('c2-out') && !CHEST2.state().active, 30000); await wait(800);
    return { claimAt, plan: st.plan, decide: st.decide, chose, left: await ev(() => CHEST2.state().phase) };
  }

  /* A. a NEW GAME: the button is quiet, the wallet starts near 0 */
  await p.goto(BASE + FIGHT + '&fresh=1'); await ready();
  await ev(() => { window.__tr = []; TRAIN.on((n, d) => __tr.push([n, d, SLICE.state().wave, SLICE.state().phase, Math.round(performance.now())])); window.__hits = []; SLICE.on('hit', d => __hits.push([d.amount, d.by, d.crit, d.target, SLICE.state().lv, SLICE.state().phase, SLICE.state().hero.lastStand])); });
  await wait(1500); R.start = await ev(() => TRAIN.state()); await shot('1-quiet'); ok(!R.start.lit && R.start.wallet < 100 && R.start.levels.dmg === 0, 'new game', JSON.stringify(R.start));
  /* B. waves 1-4 at 6x: the crates (every 2nd wave) */
  await ev(() => SLICE.test.fast(6));
  let crateShot = false;
  /* wave 2 is played at 1x so the first crate is filmed at real speed: 5-crate-shake at ~0.4 s, 6-crate-open at ~0.75 s after it drops */
  const okB = await untilPhase(() => !!SLICE.state().boss, 120000, async () => { await tapCards(); if (!crateShot) { const s = await ev(() => POPS.state());
    if (s.waves >= 1 && s.made === 0) await ev(() => SLICE.test.fast(1));
    if (s.crates > 0) { crateShot = true; const age = await ev(() => Math.round(performance.now() - POPS.log.filter(x => x[0] === 'crate').pop()[2])); await wait(Math.max(0, 400 - age)); await shot('5-crate-shake'); await wait(330); await shot('6-crate-open'); await ev(() => SLICE.test.fast(6)); } } });
  ok(okB, 'reach boss', 'the first boss never came'); R.beforeBoss = { train: await ev(() => TRAIN.state()), pops: await ev(() => POPS.state()), log: await ev(() => POPS.log.slice()) };
  ok(R.beforeBoss.pops.made === 2 && R.beforeBoss.pops.paid > 0, 'pops', 'crates on waves 2 and 4 expected: ' + JSON.stringify(R.beforeBoss.pops));
  const wavesPopped = R.beforeBoss.log.filter(x => x[0] === 'crate').map(x => x[1].why); ok(wavesPopped.join() === 'wave 2,wave 4', 'pops every 2nd wave', JSON.stringify(wavesPopped));
  R.litBeforeBoss = R.beforeBoss.train.lit;
  /* C. the first boss: fought for 25 s (6x), then finished by the test hook so the run is not left to chance */
  await untilPhase(() => !SLICE.state().boss, 25000, tapCards);
  if (await ev(() => !!SLICE.state().boss)) { for (let i = 0; i < 100; i++) { if (await ev(() => SLICE.test.bossKill())) break; await wait(100); } }
  await ev(() => SLICE.test.fast(1)); await wait(1700); await shot('11-iron-plate');
  R.iron = await ev(() => ({ items: PLAYER.items.iron || 0, got: SHELL_FIGHT.state().ironGot, popIron: POPS.state().iron }));
  ok(R.iron.got === 1 && R.iron.items >= 1, 'boss iron', JSON.stringify(R.iron));
  const c1 = await chestThrough('equip', { claimShot: '7-claim-by-chest', cardShot: '8-endcard-first' }); R.chest1 = c1;
  const first = await ev(() => { const t = CHEST2.times[0]; return t ? { seed: t.seed, stage: t.stage, type: MODEL4.TYPES.findIndex(x => x.n === t.type), rarity: MODEL4.RAR.findIndex(x => x.n === t.rarity) } : null; });
  ok(c1 && c1.claimAt && c1.claimAt.x > 600 && c1.claimAt.y < 560, 'CLAIM by the chest', JSON.stringify(c1 && c1.claimAt));
  ok(await ev(() => getComputedStyle(document.querySelector('.sh-tab[data-p="fight"]')).visibility !== 'hidden'), 'FIGHT tab stays', 'hidden');
  await wait(1500); R.afterBoss = await ev(() => TRAIN.state()); await shot('2-lit');
  ok(R.afterBoss.lit, 'lit after first boss', JSON.stringify(R.afterBoss));
  R.litEvents = await ev(() => __tr.filter(x => x[0] === 'lit'));
  /* D. DAMAGE: measured per captain blow with Math.random held at 0.5, before and after ONE tapped buy */
  /* With Math.random held at 0.5 the captain's plain blow is exactly round(round(76 x (1 + lvDmg x (lv - 1)) x TRAIN) x weapon), 76 = the middle of KN.baseDmg [66, 86]
     and weapon = CHEST2.mul() (the chest blade). Every plain captain blow (no crit, no last stand) is checked against that number for TRAIN = 1 and TRAIN = 1 + per:
     sweeps (x0.5 / x0.7 on a second target) and finishing cuts (= the HP left) match neither and are counted apart. */
  async function measure(ms) { await ev(() => { window.__R0 = Math.random; Math.random = () => 0.5; __hits.length = 0; SLICE.test.fast(3); }); await wait(ms);
    return ev(() => { Math.random = __R0; SLICE.test.fast(1); const k = SLICE.knobs.lvDmg, b = SLICE.knobs.baseDmg, mid = (b[0] + b[1]) / 2, cm = CHEST2.mul ? CHEST2.mul() : 1, per = TRAIN.knobs.rows[0].per;
      const ex = (lv, T) => Math.round(Math.max(1, Math.round(mid * (1 + k * (lv - 1)) * T)) * cm);
      const h = __hits.filter(x => x[1] === 'captain' && !x[2] && x[5] !== 'defeat' && !x[6]), o = { n: h.length, at1: 0, atKnob: 0, other: 0, vals: [] };
      h.forEach(x => { const a = x[0]; o.vals.push(a + '@lv' + x[4]); if (a === ex(x[4], 1)) o.at1++; else if (a === ex(x[4], 1 + per)) o.atKnob++; else o.other++; }); return o; }); }
  await untilPhase(() => SLICE.state().phase === 'fight' && !SLICE.state().boss && SLICE.state().foes !== 0, 15000);
  const m0 = await measure(7000);
  const bb = await p.locator('.tr-btn').boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await wait(400); await shot('3-panel');
  const w0 = await ev(() => TRAIN.state().wallet), bu = await p.locator('.tr-row[data-k="dmg"] .tr-buy').boundingBox(); await p.mouse.click(bu.x + bu.width / 2, bu.y + bu.height / 2); await wait(260); await shot('4-buy-pop');
  const afterBuy = await ev(() => TRAIN.state()); await p.mouse.click(700, 250); await wait(300); const closed = !(await ev(() => TRAIN.state().open));
  const m1 = await measure(7000);
  R.damage = { before: m0, after: m1, buy: afterBuy, wallet: [w0, afterBuy.wallet], knob: await ev(() => TRAIN.knobs.rows[0].per), closedByOutsideTap: closed };
  R.damage.buyEvent = await ev(() => (__tr.filter(x => x[0] === 'buy')[0] || [])[1] || null);   /* the wallet also earns while the buy happens, so the paid cost is read from TRAIN's own log */
  ok(afterBuy.levels.dmg === 1 && R.damage.buyEvent && R.damage.buyEvent.cost === R.afterBoss.cost.dmg && R.damage.buyEvent.how === 'tap' && w0 - afterBuy.wallet <= R.afterBoss.cost.dmg, 'DAMAGE buy', JSON.stringify(R.damage.wallet) + ' ' + JSON.stringify(R.damage.buyEvent));
  ok(closed, 'tap outside closes', 'panel still open');
  ok(m0.at1 >= 2 && m0.atKnob === 0, 'damage before = x1', JSON.stringify(m0));
  ok(m1.atKnob >= 2 && m1.at1 === 0, 'DAMAGE felt per hit (x' + (1 + R.damage.knob) + ')', JSON.stringify(m1) + (m1.at1 ? ' (slice.js does not call TRAIN.mul("dmg"): brief 317-F1)' : ''));
  /* E. saved and kept after a reload */
  await ev(() => SHELL.save()); await p.reload(); await ready(); await wait(1000); R.reload = await ev(() => ({ t: PLAYER.training, s: TRAIN.state() }));
  ok(R.reload.t && R.reload.t.dmg === 1 && R.reload.s.mul.dmg === 1 + R.damage.knob, 'saved after reload', JSON.stringify(R.reload.t));
  await ev(() => { window.__tr = []; TRAIN.on((n, d) => __tr.push([n, d])); });
  /* F. a duplicate (the first chest's weapon again) and a COMMON end card */
  R.first = first; ok(!!first, 'first chest known', 'no CHEST2.times[0]');
  async function bossAt(w) { for (let i = 0; i < 150; i++) { if (await ev(w => SLICE.test.jump(w), w)) break; await wait(100); } await untilPhase(() => !!SLICE.state().boss, 40000); await wait(1200); for (let i = 0; i < 150; i++) { if (await ev(() => SLICE.test.bossKill())) break; await wait(100); } }
  if (first) { await ev(f => CHEST2.force({ type: f.type, rarity: f.rarity, stage: f.stage, seed: f.seed - 1 }), first); await bossAt(10); const c2 = await chestThrough('equip', { cardShot: '9-endcard-duplicate' }); R.dup = c2;
    ok(c2 && c2.decide && c2.decide.mode === 'star', 'duplicate end card', JSON.stringify(c2 && c2.decide)); }
  await ev(() => CHEST2.force({ type: 0, rarity: 0, grade: 1 })); await bossAt(15); const c3 = await chestThrough('keep', { cardShot: '10-endcard-common' }); R.common = c3;
  ok(c3 && c3.plan && c3.plan.rarity === 0, 'COMMON end card', JSON.stringify(c3 && c3.plan));
  await ev(() => CHEST2.force({}));
  /* G. DEFEAT: the TRAIN box beside HOP BACK IN; tapping it opens the panel and pauses the auto hop */
  await untilPhase(() => SLICE.state().phase === 'fight', 15000);
  await ev(() => SLICE.test.fast(3)); await untilPhase(() => !!(window.DEFEAT && DEFEAT.state()), 40000, () => ev(() => { if (SLICE.state().phase === 'fight') { SLICE.test.lose(); if (!window.__lt) window.__lt = performance.now(); if (performance.now() - __lt > 6000) SLICE.test.hurt(5); } }));   /* fodder may idle: after 6 s a direct hit */ await ev(() => SLICE.test.fast(1));
  R.preDefeat = await ev(() => ({ ph: SLICE.state().phase, wave: SLICE.state().wave, hero: SLICE.state().hero, c2: CHEST2.state().phase, act: CHEST2.state().active, d: window.DEFEAT && DEFEAT.state() && DEFEAT.state().phase, err: SLICE.test.errors().slice(-3), foes: SLICE.test.foes().filter(f => !f.dead).map(f => f.id + ':' + f.st), log: SLICE.log().slice(-12) })); console.log('preDefeat', JSON.stringify(R.preDefeat));
  await untilPhase(() => TRAIN.state().defeatShown, 15000); await wait(700); R.defeat = await ev(() => ({ s: TRAIN.state(), d: DEFEAT.state() && DEFEAT.state().phase })); await shot('12-defeat-train');
  ok(R.defeat.s.defeatShown && /DAMAGE \+\d+% FOR/.test(R.defeat.s.defeatLine), 'defeat box', JSON.stringify(R.defeat));
  const db = await p.locator('.tr-dbtn').boundingBox(); await p.mouse.click(db.x + db.width / 2, db.y + db.height / 2); await wait(500); await shot('13-defeat-panel');
  R.defeat2 = await ev(() => ({ open: TRAIN.state().open, where: TRAIN.state().where, phase: DEFEAT.state() && DEFEAT.state().phase }));
  ok(R.defeat2.open && R.defeat2.where === 'defeat' && (R.defeat2.phase === 'paused' || R.defeat2.phase === 'wait'), 'defeat panel', JSON.stringify(R.defeat2));
  /* H. a DEFEAT at a boss: "YOU LOST BY N%" */
  await ev(() => { if (window.DEFEAT) DEFEAT.click('btn'); }); await untilPhase(() => SLICE.state().phase === 'fight', 15000);
  await ev(() => SLICE.test.fast(4)); for (let i = 0; i < 150; i++) { if (await ev(() => SLICE.test.jump(25))) break; await wait(100); } await untilPhase(() => !!SLICE.state().boss && SLICE.state().boss.hp < SLICE.state().boss.max * 0.8, 60000, tapCards);
  await untilPhase(() => !!(window.DEFEAT && DEFEAT.state() && DEFEAT.state().phase !== 'out'), 40000, () => ev(() => { if (SLICE.state().boss) SLICE.test.lose(); })); await ev(() => SLICE.test.fast(1)); await untilPhase(() => TRAIN.state().defeatShown, 20000); await wait(700); R.defeatBoss = await ev(() => TRAIN.state()); await shot('14-defeat-boss');
  ok(/YOU LOST BY \d+%/.test(R.defeatBoss.defeatLine), 'defeat at a boss', R.defeatBoss.defeatLine);
  R.errors = errs; ok(errs.length === 0, 'errors', errs.slice(0, 6).join(' | ')); R.fails = fails;
  fs.writeFileSync(path.join(__dirname, 'train-robot.json'), JSON.stringify(R, null, 1)); console.log(fails.length ? 'FAILS ' + fails.length : 'ALL PASS'); await b.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('CRASH', e); process.exit(2); });
