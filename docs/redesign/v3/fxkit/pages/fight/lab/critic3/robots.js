const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
 await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/index.html?taught'); await pg.waitForFunction('window.PAGE_FIGHT && PAGE_FIGHT.test.state()');
 const r = await pg.evaluate(() => { const T = PAGE_FIGHT.test, o = {}; const pick = x => ({ k: x.kills, s: x.seconds, spk: x.secPerKill, bps: x.beliPerSec, tpm: x.tapsPerMin, par: x.parries, sup: x.supers, hit: x.hitsTaken, lost: x.lost, boss: x.bossTime, hp: x.heroHp, mode: x.mode });
  o.player = { beli: PLAYER.beli, upgrades: PLAYER.upgrades, gear: PLAYER.gear, keys: Object.keys(PLAYER) };
  ['auto', 'perfect', 'blind', 'slow'].forEach(k => { o['farm1_' + k] = pick(T.robot(k, 200, {})); o['farm2_' + k] = pick(T.robot(k, 200, { island: 1 })); });
  ['auto', 'perfect', 'blind', 'slow'].forEach(k => { for (let i = 0; i < 4; i++) o['boss' + (i + 1) + '_' + k] = pick(T.robot(k, 1, { boss: true, island: i })); });
  /* boss 2 on Auto: how much upgrade does it take? (PLAYER.upgrades changed in memory only) */
  const u = PLAYER.upgrades, cm = u['Combat Manual'], iw = u['Iron Will']; o.base = { cm, iw }; o.b2 = [];
  for (let d = 0; d <= 12; d++) { u['Combat Manual'] = (cm === undefined ? 8 : cm) + d; const seeds = [1, 2, 3, 4, 5, 6, 7, 8].map(s => T.robot('auto', 1, { boss: true, island: 1, seed: s * 977 }).mode === 'reward' ? 1 : 0); o.b2.push('atk+' + d + ':' + seeds.join('')); }
  u['Combat Manual'] = cm; o.b2hp = [];
  for (let d = 0; d <= 12; d++) { u['Iron Will'] = (iw === undefined ? 14 : iw) + d; const seeds = [1, 2, 3, 4, 5, 6, 7, 8].map(s => T.robot('auto', 1, { boss: true, island: 1, seed: s * 977 }).mode === 'reward' ? 1 : 0); o.b2hp.push('hp+' + d + ':' + seeds.join('')); }
  u['Iron Will'] = iw;
  /* partial tapper on boss 2: seeds */
  o.b2seedsAuto = [1,2,3,4,5,6,7,8].map(s => T.robot('auto', 1, { boss: true, island: 1, seed: s * 977 }).mode);
  o.b2slow = [1,2,3,4,5,6,7,8].map(s => T.robot('slow', 1, { boss: true, island: 1, seed: s * 977 }).mode);
  o.b2blind = [1,2,3,4,5,6,7,8].map(s => T.robot('blind', 1, { boss: true, island: 1, seed: s * 977 }).mode);
  return o; });
 console.log(JSON.stringify(r, null, 0).replace(/},"/g, '},\n"')); await b.close(); })();
