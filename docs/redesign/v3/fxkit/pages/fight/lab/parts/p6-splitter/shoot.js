/* P6 SPLITTER shooter. Run from "/home/user/Ny mappe":
     node docs/redesign/v3/fxkit/pages/fight/lab/parts/p6-splitter/shoot.js            (check + sheets + phone + hitcheck)
     ... shoot.js --check | --sheet | --phone | --hitcheck
   --check    plays every item once LIVE in both modes (HIT and KILL) at its default crowd, with pageerror / console-error / failed-request listeners
   --sheet    sheet.png (HIT, best frame) and sheet_kill.png (KILL, best frame), 20 numbered cells, name under each
   --phone    sheet_phone.png: 4 items at 844 x 390 (the whole page, side panel included)
   --hitcheck hitcheck.png: ALL 146 swarm clips s1-s6 played as HIT vs an elite + 2, frame 600 ms after the old kill (does he stand?), + table.json */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), cp = require('child_process');
const DIR = path.join(__dirname), URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/parts/p6-splitter/index.html';
const TMP = path.join(DIR, 'strips'); if (!fs.existsSync(TMP)) fs.mkdirSync(TMP);
const args = process.argv.slice(2), all = !args.length;
function compose(files, labels, out, cols, cw, ch) {
  const py = `
from PIL import Image, ImageDraw, ImageFont
import json,sys
fs=json.loads(sys.argv[1]);lb=json.loads(sys.argv[2]);cols=${cols};cw=${cw};ch=${ch};lh=40
rows=(len(fs)+cols-1)//cols;S=Image.new('RGB',(cols*cw,rows*(ch+lh)),(5,7,15));d=ImageDraw.Draw(S)
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22)
except: F=ImageFont.load_default()
for i,f in enumerate(fs):
  im=Image.open(f).convert('RGB').resize((cw,ch),Image.NEAREST);x=(i%cols)*cw;y=(i//cols)*(ch+lh);S.paste(im,(x,y));d.text((x+8,y+ch+8),lb[i],fill=(255,210,60),font=F)
S.save(sys.argv[3])`;
  cp.execFileSync('python3', ['-c', py, JSON.stringify(files), JSON.stringify(labels), out]);
}
(async () => {
  const b = await chromium.launch();
  const counts = { pageerror: 0, consoleError: 0, requestFailed: 0 }, msgs = [];
  async function open(vw, vh) { const p = await b.newPage({ viewport: { width: vw, height: vh } });
    p.on('pageerror', e => { counts.pageerror++; msgs.push('PE ' + e.message); }); p.on('console', m => { if (m.type() === 'error') { counts.consoleError++; msgs.push('CE ' + m.text()); } }); p.on('requestfailed', r => { counts.requestFailed++; msgs.push('RF ' + r.url()); });
    await p.goto(URL); await p.waitForFunction(() => window.P6 && P6.ready, null, { timeout: 180000 }); return p; }
  const p = await open(1280, 720);
  const items = await p.evaluate(() => P6.items());
  if (all || args.includes('--check')) {
    const t0 = Date.now(), log = [];
    for (const it of items) for (const md of ['hit', 'kill']) {
      await p.evaluate(a => P6.play(a[0], a[1], null), [it.id, md]); const st = await p.evaluate(() => P6.state());
      await p.waitForTimeout(st.real + 120);
      log.push([it.id, md, st.real, st.target.hp + '>' + st.target.end, st.killed, st.overkill]); }
    const fps = await p.evaluate(() => new Promise(r => { let n = 0, s = performance.now(); (function f() { n++; if (performance.now() - s < 2000) requestAnimationFrame(f); else r(Math.round(n / ((performance.now() - s) / 1000))); })(); }));
    const pe = await p.evaluate(() => P6.errors());
    fs.writeFileSync(path.join(DIR, 'check.json'), JSON.stringify({ when: new Date().toISOString(), counts, peopleErrors: pe.length, fps, seconds: Math.round((Date.now() - t0) / 1000), msgs: msgs.slice(0, 20), plays: log }, null, 1));
    console.log('CHECK', JSON.stringify(counts), 'PEOPLE errors', pe.length, 'fps', fps, 'plays', log.length);
  }
  if (all || args.includes('--sheet')) {
    for (const md of ['hit', 'kill']) { const files = [], labels = [];
      for (let i = 0; i < items.length; i++) { const it = items[i];
        await p.evaluate(a => P6.play(a[0], a[1], null), [it.id, md]); const best = await p.evaluate(() => P6.best());
        await p.evaluate(ms => P6.seek(ms), best); await p.waitForTimeout(60);
        const f = path.join(TMP, `${it.id}_${md}.png`); await p.locator('#lab').screenshot({ path: f }); files.push(f); labels.push(`${i + 1}. ${it.name} (${it.spread})`); }
      compose(files, labels, path.join(DIR, md === 'hit' ? 'sheet.png' : 'sheet_kill.png'), 4, 640, 360); console.log('sheet', md); }
  }
  if (all || args.includes('--hitcheck')) {
    const keys = await p.evaluate(() => { var o = []; ['s1', 's2', 's3', 's4', 's5', 's6'].forEach(l => Object.keys(DJ.DEFS[l]).forEach(v => o.push(l + '/' + v))); return o; });
    const files = [], labels = [], table = [];
    for (const k of keys) {
      const r = await p.evaluate(k => { var a = SPLIT.analyze(k), pl = SPLIT.play(k, { mode: 'hit', power: 420, target: { id: 'm1_quarter', tier: 'elite' }, crowd: [{ id: 'm1_brawler', tier: 'regular' }, { id: 'm1_kelp', tier: 'regular' }], spread: 'splash', hero: { hp: 820, max: 1000 } });
        var c = pl.clip, kg = a.killG === null ? c.dur - 50 : Math.min(c.dur - 1, a.killG + 600), real = Math.round(c.realOf(Math.floor(kg)));
        var f = pl.enemies[0].foe, ps = f.posAt(kg), ok = f.visible(kg) && ps.x > 96 && ps.x < 254 && Math.abs(ps.y - 126) < 3;
        return { a: a, real: real, stands: ok, x: Math.round(ps.x), end: pl.enemies[0].hpEnd }; }, k);
      await p.evaluate(ms => P6.seek(ms), r.real); await p.waitForTimeout(30);
      const f = path.join(TMP, 'hc_' + k.replace('/', '_') + '.png'); await p.locator('#lab').screenshot({ path: f }); files.push(f); labels.push(k + (r.stands ? '' : ' !'));
      table.push({ key: k, name: r.a.name, real: r.a.real, hits: r.a.hits, before: r.a.before, death: r.a.deaths[0], asHit: r.a.asHit, stands: r.stands, x: r.x, needs: r.a.needs });
    }
    fs.writeFileSync(path.join(DIR, 'table.json'), JSON.stringify(table, null, 1));
    compose(files, labels, path.join(DIR, 'hitcheck.png'), 10, 320, 180); console.log('hitcheck', keys.length);
  }
  if (all || args.includes('--phone')) {
    const q = await open(844, 390), files = [], labels = [];
    for (const [id, md] of [['keel', 'hit'], ['lantern', 'kill'], ['forge', 'kill'], ['pack', 'hit']]) {
      await q.evaluate(a => P6.play(a[0], a[1], null), [id, md]); const best = await q.evaluate(() => P6.best()); await q.evaluate(ms => P6.seek(ms), best); await q.waitForTimeout(60);
      const f = path.join(TMP, `phone_${id}.png`); await q.screenshot({ path: f }); files.push(f); labels.push(id + ' ' + md + ' @844x390'); }
    compose(files, labels, path.join(DIR, 'sheet_phone.png'), 2, 844, 390); console.log('phone');
    await q.close();
  }
  console.log('ERRORS', JSON.stringify(counts), msgs.slice(0, 5));
  await b.close();
})();
