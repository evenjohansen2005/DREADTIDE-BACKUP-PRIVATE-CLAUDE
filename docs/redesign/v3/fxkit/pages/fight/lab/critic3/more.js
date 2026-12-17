const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
 await pg.goto('http://127.0.0.1:8765/fxkit/pages/fight/index.html?taught'); await pg.waitForFunction('window.PAGE_FIGHT && PAGE_FIGHT.test.state()');
 const r = await pg.evaluate(() => { const T = PAGE_FIGHT.test, u = PLAYER.upgrades, o = {}; const cm = u['Combat Manual'], iw = u['Iron Will'];
  o.atk0 = T.state().hero; const win = () => [1,2,3,4,5,6].map(s => T.robot('auto', 1, { boss: true, island: 1, seed: s * 977 }).mode === 'reward' ? 1 : 0).join('');
  o.atk = {}; [16, 20, 30, 40, 60, 80].forEach(d => { u['Combat Manual'] = cm + d; o.atk['+' + d] = win() + ' atk=' + (60 + 5 * (cm + d)); }); u['Combat Manual'] = cm;
  o.hp = {}; [20, 30, 40, 60].forEach(d => { u['Iron Will'] = iw + d; o.hp['+' + d] = win() + ' hp=' + (580 + 30 * (iw + d)); }); u['Iron Will'] = iw;
  o.both = {}; [6, 10, 14, 20].forEach(d => { u['Iron Will'] = iw + d; u['Combat Manual'] = cm + d; o.both['+' + d] = win(); }); u['Iron Will'] = iw; u['Combat Manual'] = cm; return o; });
 console.log(JSON.stringify(r));
 /* contact sheets */
 for (const k of ['auto', 'parry', 'kid', 'bossauto', 'boss2auto', 'bosstap']) { const dir = path.join(__dirname, k); const fl = fs.readdirSync(dir).filter(f => /png$/.test(f)).sort();
  const html = '<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(4,1fr);gap:4px">' + fl.map(f => '<div style="position:relative"><img style="width:100%;display:block" src="data:image/png;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64') + '"><span style="position:absolute;left:4px;bottom:2px;color:#fff;background:#000;font:14px monospace">' + f + '</span></div>').join('') + '</body>';
  const p2 = await b.newPage({ viewport: { width: 1920, height: 400 } }); await p2.setContent(html); await p2.screenshot({ path: path.join(__dirname, 'sheet_' + k + '.png'), fullPage: true }); await p2.close(); }
 await b.close(); })();
