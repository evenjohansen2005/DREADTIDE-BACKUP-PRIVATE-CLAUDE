/* pictures for shell-lab/. Run from inside "/home/user/Ny mappe": node docs/redesign/v3/fxkit/pages/shared/shell-demo/shot.js */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const U = 'http://127.0.0.1:8765/fxkit/pages/shared/shell-demo/index.html', LAB = path.join(__dirname, '..', 'shell-lab');
(async () => {
  const b = await chromium.launch(), errs = [];
  async function open(q, vp, dsf) { const c = await b.newContext({ viewport: vp || { width: 1280, height: 720 }, deviceScaleFactor: dsf || 1 }), p = await c.newPage(); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(U + q); await p.waitForFunction('window.DEMO_READY'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250); return p; }
  const img = async (p, o) => 'data:image/png;base64,' + (await p.screenshot(o)).toString('base64');
  // 1. the three dock looks, each on HOME lit and with a badge, the dock strip enlarged x2 (clip of a x2 render), plus the top strip
  let rows = '';
  for (const L of ['A', 'B', 'C']) { const p = await open('?shell=' + L + '&page=fight&nonext', null, 2); await p.evaluate(() => { SHELL.badge('train', 2); SHELL.badge('daily', 1); }); await p.waitForTimeout(300);
    rows += `<h2>${L}: ${{ A: 'icon over a 22 px label, bare light wood, rope; lit = gold plate', B: 'navy plates like the fishing buttons, icon beside a 30 px label, dark wood, rope; lit = gold plate standing up', C: 'carved into dark wood under a brass rail, posts between; lit = lighter wooden sign with a gold bar' }[L]}</h2><img src="${await img(p, { clip: { x: 0, y: 620, width: 1280, height: 100 } })}"><img src="${await img(p, { clip: { x: 0, y: 0, width: 1280, height: 70 } })}">`; await p.context().close(); }
  const s = await (await b.newContext({ viewport: { width: 2600, height: 1500 } })).newPage();
  await s.setContent(`<body style="margin:0;background:#20242C;color:#fff;font:26px sans-serif;padding:16px;width:2568px"><h1 style="margin:0">THE DOCK: three looks, enlarged x2 (FIGHT is the current page; TRAIN has 2 waiting; DAILY, inside MORE, has 1)</h1>${rows.replace(/<img /g, '<img style="display:block;margin:4px 0;image-rendering:pixelated" ')}</body>`);
  await s.screenshot({ path: path.join(LAB, 'variants.png'), fullPage: true });
  // 2. every icon enlarged x8, on the dock's wood and on the drawer's navy
  const p = await open('?nonext'); const ic = await p.evaluate(() => Object.keys(SHELL.icons).map(k => ({ k, u: SHELL.test.icon(k).toDataURL(), g: SHELL.test.icon(k, 1).toDataURL(), w: SHELL.test.icon(k).width })));
  const wd = await p.evaluate(() => SHELL.el.style.getPropertyValue('--sh-wood-dock'));
  await s.setContent(`<body style="margin:0;background:#20242C;color:#fff;font:22px sans-serif;padding:12px"><div style="display:grid;grid-template-columns:repeat(8,170px);gap:8px">${ic.map(i => `<div style="text-align:center"><div style="background:${wd} 0 0/1280px 152px;height:152px;image-rendering:pixelated"><img src="${i.u}" style="width:${i.w * 8}px;image-rendering:pixelated;margin-top:4px"></div><div style="background:#131C40;height:80px;display:flex;justify-content:center;gap:8px;align-items:center"><img src="${i.u}" style="width:${i.w * 3}px;image-rendering:pixelated"><img src="${i.g}" style="width:${i.w * 3}px;image-rendering:pixelated"></div>${i.k}</div>`).join('')}</div></body>`);
  await s.setViewportSize({ width: 1460, height: 900 }); await s.screenshot({ path: path.join(LAB, 'icons.png'), fullPage: true });
  // 3. the states of the chosen look
  await p.screenshot({ path: path.join(LAB, 'rest.png') });
  await p.evaluate(() => { SHELL.next(function (P) { return 'daily'; }); SHELL.badge('daily', 1); SHELL.more(true); }); await p.waitForTimeout(400); await p.screenshot({ path: path.join(LAB, 'drawer.png') });
  await p.evaluate(() => { SHELL.more(false); SHELL.settings(true); }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(LAB, 'settings.png') });
  await p.evaluate(() => { SHELL.settings(false); SHELL.go('fight'); SHELL.coins(300, 500, 5000, 'beli'); SHELL.coins(500, 500, 12, 'pearls'); }); await p.waitForTimeout(520); await p.screenshot({ path: path.join(LAB, 'coins_sign.png') });
  await p.evaluate(() => { SHELL.test.noNav = true; SHELL.go('upgrades'); }); await p.waitForTimeout(150); await p.screenshot({ path: path.join(LAB, 'wipe.png') }); await p.context().close();
  const u = await open('?page=upgrades&nonext'); await u.screenshot({ path: path.join(LAB, 'on_upgrades.png') }); await u.context().close();
  // 4. the phone: 844 x 390 landscape, at the phone's x3 density, with the tab heights measured
  const ph = await open('?page=fight', { width: 844, height: 390 }, 3); const m = await ph.evaluate(() => SHELL.test.state().tabs.map(t => t.id + ' ' + t.w.toFixed(1) + 'x' + t.h.toFixed(1)));
  await ph.screenshot({ path: path.join(LAB, 'phone.png') }); await ph.evaluate(() => SHELL.more(true)); await ph.waitForTimeout(400); await ph.screenshot({ path: path.join(LAB, 'phone_drawer.png') });
  fs.writeFileSync(path.join(LAB, 'phone.txt'), 'viewport 844 x 390 css px, tabs (css px):\n' + m.join('\n') + '\n');
  console.log('phone tabs', m.join(' | ')); console.log('errors', JSON.stringify(errs)); await b.close();
})();
