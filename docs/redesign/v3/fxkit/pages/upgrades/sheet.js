// node sheet.js : the contact sheet (sheet.png), final.png and lab stills. Frozen clock, so every run gives the same pictures.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const errs = []; const dir = __dirname + '/lab/sheet'; fs.mkdirSync(dir, { recursive: true }); const names = [];
  async function page(q) { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto('http://127.0.0.1:8765/fxkit/pages/upgrades/index.html' + (q || '')); await p.waitForFunction('window.UP_READY'); await p.waitForTimeout(700); await p.evaluate('PAGE_UPGRADES.test.seed(7);PAGE_UPGRADES.test.seek(600)'); return p; }
  async function snap(p, name, label) { await p.waitForTimeout(60); await p.screenshot({ path: dir + '/' + name + '.png' }); names.push(name + '|' + label); }
  const T = 'PAGE_UPGRADES.test';
  let p = await page('?fresh'); await snap(p, '01', '1 a new player: a skeleton of frames, ghosts of what is locked');
  await p.evaluate(`${T}.select('gundeck');${T}.build('gundeck',1);${T}.step(330)`); await snap(p, '02', '2 first build: the crane drops the part');
  await p.evaluate(`${T}.step(900)`); await snap(p, '03', '3 it slams in: TIER I');
  await p.close(); p = await page(''); await p.screenshot({ path: __dirname + '/final.png' }); await snap(p, '04', '4 the demo player at rest');
  await p.evaluate(`${T}.select('mainsail');${T}.set({levels:{mainsail:5}});${T}.build('mainsail',1);${T}.step(170)`); await snap(p, '05', '5 one level: two blows, sparks, coins');
  await p.evaluate(`${T}.forceMaster();${T}.select('hold');${T}.build('hold',1);${T}.step(420)`); await snap(p, '06', '6 the surprise: MASTER STROKE');
  await p.evaluate(`${T}.step(1500);${T}.set({beli:3e8});${T}.select('hull');${T}.build('hull','max');${T}.step(500)`); await snap(p, '07', '7 BUY MAX: the montage');
  await p.evaluate(`${T}.step(760)`); await snap(p, '08', '8 ... ends with the crane, the camera pushes in');
  await p.evaluate(`${T}.step(400)`); await snap(p, '09', '9 TIER III slams in (art pixel 4 > 6 screen px)');
  await p.evaluate(`${T}.step(2500);${T}.flag('trade');${T}.step(250)`); await snap(p, '10', '10 the decision: hire ONE master (the whole dock takes his colours)');
  await p.evaluate(`${T}.step(2000);${T}.select('belt');${T}.step(300)`); await snap(p, '11', '11 a locked part: silhouette and bosses');
  await p.evaluate(`${T}.set({bosses:15,all:99,beli:9e12});${T}.flag('war');${T}.select('figure');${T}.step(2600)`); await snap(p, '12', '12 everything finished: THE SEA DRAGON');
  await b.close();
  execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
d=sys.argv[1]; out=sys.argv[2]; ns=sys.argv[3:]; W,H=640,360; cols=3; rows=(len(ns)+cols-1)//cols
sh=Image.new('RGB',(cols*W,rows*(H+22)),(10,6,8)); dr=ImageDraw.Draw(sh)
for i,n in enumerate(ns):
    f,l=n.split('|'); im=Image.open(d+'/'+f+'.png').resize((W,H),Image.NEAREST); x=(i%cols)*W; y=(i//cols)*(H+22); sh.paste(im,(x,y)); dr.text((x+6,y+H+5),l,fill=(255,243,214))
sh.save(out)`, dir, __dirname + '/sheet.png', ...names]); console.log('errors', JSON.stringify(errs)); })();
