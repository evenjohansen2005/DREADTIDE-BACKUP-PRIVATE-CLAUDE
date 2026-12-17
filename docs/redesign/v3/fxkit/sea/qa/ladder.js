// node qa/ladder.js : film strips of every rarity's reveal, side by side (qa/ladder.png). Proves each step of the reward ladder is visibly bigger than the one below.
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], dir = '/tmp/claude-0/s/856526756403/scratchpad/ladder'; fs.mkdirSync(dir, { recursive: true }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(400);
  const T = [130, 420, 760, 1150, 1700], dur = [];
  for (let t = 0; t <= 6; t++) {
    await p.evaluate(t => { SEA.S.casts = 20; SEA.S.next = 0; SEA.cast({ t: t, z: Math.min(t, 2) }); }, t);
    await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 60000 }); await p.waitForTimeout(500); await p.evaluate(() => SEA.hook());
    const iv = setInterval(() => p.evaluate(() => SEA.reel()).catch(() => {}), 120); await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 60000 }); clearInterval(iv); const t0 = Date.now();
    for (let i = 0; i < T.length; i++) { const w = T[i] - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); if (await p.evaluate("SEA.S.state==='show'")) await p.screenshot({ path: dir + '/t' + t + '_' + i + '.png' }); else { try { fs.unlinkSync(dir + '/t' + t + '_' + i + '.png'); } catch (e) { } } }
    await p.waitForFunction("SEA.S.state==='idle'", null, { timeout: 60000 }); dur.push(Date.now() - t0); await p.waitForTimeout(300); }
  execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
import os
d='${dir}'; N=['COMMON: quick flip','UNCOMMON: + pixel burst','RARE: + camera push-in','EPIC: + sky dims, rays','LEGENDARY: + freeze frame, gold rain','MYTHICAL (as before)','SECRET (as before)']
w,h=400,225; S=Image.new('RGB',(w*5+10,(h+26)*7+4),'#05070F'); D=ImageDraw.Draw(S)
for t in range(7):
    D.text((6,t*(h+26)+6),N[t]+'   frames at ${T.join(', ')} ms after the breach (an empty cell = the reveal was already over)',fill='#FFE27A')
    for i in range(5):
        f=d+'/t%d_%d.png'%(t,i)
        if os.path.exists(f): S.paste(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),(i*(w+2),t*(h+26)+24))
S.save('qa/ladder.png')`]);
  console.log(JSON.stringify({ revealMs: dur, errors: errs })); await b.close(); })();
