/* SIZE ROBOT (owner 293): every page fills the window the way the fight does. At 1920x1080, 1500x760 and 1280x720 each page's #stage must reach the window's height or width.
   Run from "/home/user/Ny mappe":  node docs/redesign/v3/fxkit/game/p3-size.js [base]    Writes game/size/<page>-1920.png, game/size/contact-1920.png, game/p3-size.json. Exit 0 = pass. */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://127.0.0.1:8765/', OUT = path.join(__dirname, 'size'), P = 'fxkit/pages/';
const PAGES = [['fight', P + 'fight/lab/slice2/index.html?chest=2&game=1'], ['fishing', 'fxkit/sea/out/index.html?full=1&game=1'], ['armory', P + 'armory/index.html?game=1'], ['skills', P + 'skills/index.html?game=1'], ['rolls', P + 'rolls/index.html?game=1'], ['crew', P + 'crew/index.html?game=1'],
  ['daily', P + 'daily/index.html?game=1'], ['pass', P + 'pass/index.html?game=1'], ['store', P + 'treasury/index.html?game=1'], ['ranks', P + 'ranks/index.html?game=1'], ['guild', P + 'guild/index.html?game=1']];
(async () => { fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(), R = { rows: [], fails: [], errors: [] }, shots = [];
  for (const [vw, vh] of [[1920, 1080], [1500, 760], [1280, 720]]) { const ctx = await b.newContext({ viewport: { width: vw, height: vh } });
    for (const [n, u] of PAGES) { const p = await ctx.newPage(); p.on('pageerror', e => R.errors.push(n + ' ' + vw + ': ' + String(e).slice(0, 160))); await p.goto(BASE + u); await p.waitForTimeout(n === 'fight' ? 4000 : 2500);
      const m = await p.evaluate(() => { var s = document.getElementById('stage'), r = s.getBoundingClientRect(), d = document.querySelector('.sh-dock'), dr = d ? d.getBoundingClientRect() : null, sm = 0;
        s.querySelectorAll('canvas,img').forEach(function (c) { if (getComputedStyle(c).imageRendering !== 'pixelated' && c.getBoundingClientRect().width > 0) sm++; });
        return { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), dockW: dr ? Math.round(dr.width) : 0, dockBottom: dr ? Math.round(dr.bottom) : 0, smooth: sm, scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight }; });
      const want = Math.min(vw / 1280, vh / 720), fills = Math.abs(m.h - 720 * want) <= 2 && Math.abs(m.w - 1280 * want) <= 2, centred = Math.abs(m.x - (vw - m.w) / 2) <= 2 && Math.abs(m.y - (vh - m.h) / 2) <= 2;
      R.rows.push({ page: n, win: vw + 'x' + vh, stage: m.w + 'x' + m.h, at: m.x + ',' + m.y, fills, centred, dockW: m.dockW, smooth: m.smooth });
      if (!fills) R.fails.push(n + ' at ' + vw + 'x' + vh + ': stage ' + m.w + 'x' + m.h + ', want ' + Math.round(1280 * want) + 'x' + Math.round(720 * want)); if (!centred) R.fails.push(n + ' at ' + vw + 'x' + vh + ': not centred (' + m.x + ',' + m.y + ')');
      if (m.dockW && Math.abs(m.dockW - m.w) > 2) R.fails.push(n + ' at ' + vw + 'x' + vh + ': the dock is ' + m.dockW + ' wide, the stage ' + m.w);
      if (vw === 1920) { await p.screenshot({ path: path.join(OUT, n + '-1920.png') }); shots.push(n); } await p.close(); }
    await ctx.close(); }
  const pg = await b.newPage({ viewport: { width: 1960, height: 100 } });
  await pg.setContent('<body style="margin:0;background:#111;font:20px sans-serif;color:#fff"><div style="display:grid;grid-template-columns:repeat(3,640px);gap:10px;padding:10px">' + shots.map(n => '<div><div>' + n.toUpperCase() + ' at 1920x1080</div><img style="width:640px;display:block" src="data:image/png;base64,' + fs.readFileSync(path.join(OUT, n + '-1920.png')).toString('base64') + '"></div>').join('') + '</div>');
  await pg.waitForTimeout(800); await pg.screenshot({ path: path.join(OUT, 'contact-1920.png'), fullPage: true });
  fs.writeFileSync(path.join(__dirname, 'p3-size.json'), JSON.stringify(R, null, 1)); R.rows.forEach(r => console.log([r.page, r.win, r.stage, r.at, r.fills ? 'FILLS' : 'SMALL', 'smooth ' + r.smooth].join('  '))); console.log('fails', R.fails, 'errors', R.errors); await b.close(); process.exit(R.fails.length ? 1 : 0); })();
