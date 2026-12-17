// node qa/variants.js : the three looks tried for the depth rail and the word strip (kept, ?rv=g, ?rv=b), side by side and enlarged -> lab/review_fix_variants.png
const { chromium } = require('playwright'); const { execFileSync } = require('child_process');
(async () => { const b = await chromium.launch(), d = '/tmp/claude-0/s/856526756403/scratchpad/';
  for (const v of ['k', 'g', 'b']) { const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }); await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1&rv=' + v); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(300);
    await p.evaluate(() => { SEA.S.casts = 10; SEA.S.reached = 2; SEA.names(); SEA.cast({ t: 1, z: 2, dive: 3 }); }); await p.waitForFunction('SEA.hk.y > 1150'); await p.waitForTimeout(1200); await p.screenshot({ path: d + 'var_rail_' + v + '.png', clip: { x: 960, y: 90, width: 320, height: 310 } });
    await p.waitForFunction("SEA.S.state==='dive'", null, { timeout: 30000 }); await p.waitForTimeout(300); await p.screenshot({ path: d + 'var_tip_' + v + '.png', clip: { x: 280, y: 540, width: 620, height: 160 } }); await p.close(); }
  execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
d='${d}'; S=Image.new('RGB',(3*644,620+26+320+26),'#05070F'); D=ImageDraw.Draw(S)
N={'k':'KEPT: dark frame, framed strip','g':'first try: gold frame, flat box','b':'bare line, words without a box'}\nfor i,v in enumerate('kgb'):
    D.text((i*644+6,6),'rail · '+N[v],fill='#FFE27A'); S.paste(Image.open(d+'var_rail_'+v+'.png').convert('RGB'),(i*644,26))
    D.text((i*644+6,652),'strip · '+N[v],fill='#FFE27A'); S.paste(Image.open(d+'var_tip_'+v+'.png').convert('RGB').resize((640,165)),(i*644,672))
S.save('lab/review_fix_variants.png')`]); await b.close(); })();
