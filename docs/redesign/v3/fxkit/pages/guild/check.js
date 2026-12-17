/* Robot check + stills of the GUILD page. Run (server on 8765):  node docs/redesign/v3/fxkit/pages/guild/check.js   Must end with fails [] and errors []. */
let PW; try { PW = require('playwright'); } catch (e) { PW = require('/opt/node-tools/node_modules/playwright'); }
const path = require('path'), OUT = path.join(__dirname, 'shots'), U = 'http://127.0.0.1:' + (process.env.PORT || 8765) + '/fxkit/pages/guild/index.html';
(async () => {
  const b = await PW.chromium.launch(), errors = [], fails = [], log = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', e => errors.push('PAGE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push('CON ' + m.text()); });
  const st = () => p.evaluate(() => PAGE_GUILD.test.state());
  const ok = (c, m) => { if (!c) fails.push(m); else log.push('ok ' + m); };
  async function load(q) { q = q || ''; await p.goto(U + (q ? q + '&' : '?') + 'fresh=1&dev=1'); await p.waitForFunction(() => window.READY, null, { timeout: 20000 }); await p.evaluate(() => { if (window.SHELL && SHELL.test) SHELL.test.noNav = true; }); await p.waitForTimeout(2200); }
  async function click(id) { const r = await p.evaluate(() => PAGE_GUILD.test.rects()); if (!r[id]) { fails.push('no hit box ' + id); return false; } await p.mouse.click(r[id][0], r[id][1]); return true; }
  const shot = n => p.screenshot({ path: path.join(OUT, n + '.png') });
  await load(); let s = await st(); ok(s.mode === 'home' && s.members === 24 && s.sum === s.dealt, 'your guild: 24 members, the bar = the sum of their damage (' + s.dealt + ')'); await shot('main');
  const d0 = s.dealt, y0 = s.you; await click('hitboss'); await p.waitForTimeout(180); await shot('hit'); await p.waitForTimeout(700); s = await st(); ok(s.dealt > d0 && s.dealt - d0 === s.you - y0 && s.sum === s.dealt, 'HIT HIM adds the same damage to you and to the bar (+' + (s.dealt - d0) + ')');
  for (let i = 0; i < 12; i++) { await click('hitboss'); await p.waitForTimeout(90); } await p.waitForTimeout(900); s = await st(); ok(s.youPlace < 9, 'you climb the member list (#' + s.youPlace + ')'); await shot('after_hits');
  await click('chest'); await p.waitForTimeout(300); s = await st(); log.push('chest tap: ' + s.toast);
  await load('?dealt=6400000'); await click('chest'); await p.waitForTimeout(500); s = await st(); ok(s.claimed[1] && /GEMS/.test(s.toast), 'the 60% chest is claimed when reached: ' + s.toast); await shot('chest_claim');
  await p.mouse.move(1060, 300); await p.mouse.wheel(0, 5000); await p.waitForTimeout(900); s = await st(); ok(s.scroll > 0 && s.scroll % 64 === 0, 'the member list scrolls by whole rows (' + s.scroll + ')'); await shot('members_end');
  await click('leave'); await p.waitForTimeout(1200); s = await st(); ok(s.mode === 'join', 'LEAVE opens the join screen'); await shot('join');
  await click('make'); await p.waitForTimeout(400); s = await st(); ok(s.mode === 'make', 'MAKE YOUR OWN opens the maker (316)'); await click('mkback'); await p.waitForTimeout(300); s = await st(); ok(s.mode === 'join', 'BACK returns to the guild list (316)'); await click('make'); await p.waitForTimeout(400);
  await click('mk_a_r'); await click('mk_b_r'); await click('mk_c1_r'); await click('mk_e_r'); await click('mk_p_r'); await p.waitForTimeout(300); await shot('make');
  const b0 = (await st()).beli; await click('create'); await p.waitForTimeout(1500); s = await st(); ok(s.mode === 'home' && s.members === 1 && s.beli === b0 - 50000, 'CREATE makes a guild of 1 and costs 50,000 Beli (' + s.name + ')'); await shot('created');
  await load('?state=none'); await click('join1'); await p.waitForTimeout(1800); s = await st(); ok(s.mode === 'home' && s.members > 1 && s.sum === s.dealt, 'JOIN puts you in (' + s.name + ', ' + s.members + ' members)'); await shot('joined');
  for (let i = 0; i < 200; i++) { await p.mouse.click(10 + Math.random() * 1260, 62 + Math.random() * 576); if (i % 10 === 0) await p.waitForTimeout(50); }
  await p.waitForTimeout(400); s = await st(); errors.push(...s.errors);
  console.log(log.join('\n')); console.log('fails', JSON.stringify(fails)); console.log('errors', JSON.stringify(errors)); await b.close();
})();
