// node qa/sheet.js : the contact sheet of the exit-gate fixes (qa/review_sheet.png) and the rest screen before/after (qa/review_before_after.png; "before" is qa/review_before.png, taken from the reviewed build).
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => { const dir = '/tmp/claude-0/s/856526756403/scratchpad/sheet'; fs.mkdirSync(dir, { recursive: true }); const b = await chromium.launch(), errs = [];
  const page = async (z) => { const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: z || 1 }); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://127.0.0.1:8765/fxkit/sea/out/index.html?full=1'); await p.waitForFunction('window.SEA_READY'); await p.evaluate(() => SEA.begin()); await p.waitForTimeout(300); return p; };
  const shot = (p, n, c) => p.screenshot({ path: dir + '/' + n + '.png', clip: c ? { x: c[0], y: c[1], width: c[2], height: c[3] } : undefined });
  let p = await page(); await p.evaluate(() => { SEA.S.casts = 3; SEA.S.state0 = 1; }); await p.waitForTimeout(900); await p.screenshot({ path: 'qa/review_after.png' }); await shot(p, '01_rest');
  // the first-catch hint, the strip at the bite, the dive with its NO
  await p.evaluate(() => { SEA.S.casts = 10; SEA.S.next = 0; SEA.cast({ t: 1, z: 1, dive: 3 }); }); await p.waitForFunction('SEA.hk.y > 560'); await p.waitForTimeout(1250); await shot(p, '07_rail', [840, 40, 440, 248]);
  await p.waitForFunction("SEA.S.state==='dive'", null, { timeout: 30000 }); await p.waitForTimeout(400); await shot(p, '03_dive', [240, 472, 640, 248]); await p.evaluate(() => SEA.noDive());
  await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 30000 }); await p.waitForTimeout(450); await shot(p, '02_bite', [240, 150, 640, 570]); await p.evaluate(() => SEA.hook());
  const iv = setInterval(() => p.evaluate(() => SEA.reel()).catch(() => { }), 120); await p.waitForFunction("SEA.S.state==='idle'", null, { timeout: 60000 }); clearInterval(iv); await p.waitForTimeout(900); await shot(p, '04_baghint', [0, 560, 440, 160]);
  await p.evaluate(() => { SEA.S.pearls = 8; SEA.open('quest'); }); await p.waitForTimeout(900); await shot(p, '05_quest'); await p.evaluate(() => SEA.close());
  // the queue: six lines at once
  await p.evaluate(() => { SEA.wx('storm', 12); }); await p.waitForTimeout(3700); await p.evaluate(() => { SEA.S.streak = 15; SEA.S.fire = 7; SEA.open('rod'); SEA.close(); ['NEW DEPTH FOUND!  +2 PEARLS', 'CLEAN SWEEP!  +3 PEARLS', 'x10 IN A ROW', 'PERFECT! +25%'].forEach(t => SEA.K.pop(t, { x: 640, y: 200, size: 44, color: '#9FE6FF', stroke: '#0B2A4A' })); }); await p.waitForTimeout(500); await shot(p, '08_queue', [240, 0, 1040, 330]);
  await p.evaluate(() => SEA.K.bars(true)); await p.waitForTimeout(700); await shot(p, '09_bars'); await p.evaluate(() => SEA.K.bars(false)); await p.waitForTimeout(500);
  // the ice left alone
  await p.evaluate(() => { SEA.wx('storm', 0); SEA.S.next = 0; SEA.cast({ t: 1, v: 5 }); }); await p.waitForFunction("SEA.S.state==='bite'", null, { timeout: 30000 }); await p.waitForTimeout(400); await p.evaluate(() => SEA.hook());
  const iv2 = setInterval(() => p.evaluate(() => SEA.reel()).catch(() => { }), 120); await p.waitForFunction("SEA.S.state==='ice'", null, { timeout: 60000 }); clearInterval(iv2); await p.waitForFunction("SEA.S.state==='show'", null, { timeout: 30000 }); await p.waitForTimeout(1500); await shot(p, '11_ice', [240, 100, 800, 420]); await p.close();
  // the pill and the fire at 0, 1, 2, 3 (enlarged)
  for (const f of [3, 5, 10, 20]) { p = await page(2); await p.evaluate(f => { SEA.S.casts = 6; SEA.S.streak = 15; SEA.S.fire = f; SEA.S.pearls = 12; SEA.S.state0 = 1; SEA.open('rod'); SEA.close(); }, f); await p.waitForTimeout(700); await shot(p, '06_pill' + f, [920, 44, 360, 50]); await shot(p, '10_fire' + f, [200, 0, 300, 150]); await p.close(); }
  execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
d='${dir}/'; O=lambda n: Image.open(d+n+'.png').convert('RGB')
def fit(im,w,h):
    k=min(w/im.width,h/im.height); r=Image.NEAREST if k>=1 else Image.LANCZOS; return im.resize((max(1,int(im.width*k)),max(1,int(im.height*k))),r)
W,H=640,380; cells=[('rest: the frame is cut to the limit',O('01_rest')),('A  strip at the bite (28 px, light on dark)',O('02_bite')),('A  the dive: the stakes, and STAY',O('03_dive')),('B  BAG pulses, its worth on the button',O('04_baghint')),('D  the board shows the balance (8)',O('05_quest')),('H  the rail: this zone and the next',O('07_rail')),('C  one queue, two lanes; fixed pills',O('08_queue')),('I  bars in: plates and deck slide out',O('09_bars')),('F  left alone: THE ICE CRACKED',O('11_ice'))]
pill=Image.new('RGB',(720,400),'#05070F')
for i,f in enumerate((3,5,10,20)): pill.paste(O('06_pill%d'%f),(0,i*100))
fire=Image.new('RGB',(1200,600),'#05070F')
for i,f in enumerate((5,10,20)): fire.paste(O('10_fire%d'%f).resize((400,200),Image.NEAREST),(i*400,0)); fire.paste(O('10_fire%d'%f).resize((400,200),Image.NEAREST),(i*400,0))
fire=fire.crop((0,0,1200,200))
cells+= [('G  the pill: streak + flame + 5 pips (fire 3, 5, 10, 20)',pill),('G  fire levels 1, 2, 3 grow in size and shape',fire),('J  the ladder: see qa/ladder.png',fit(Image.open('qa/ladder.png').convert('RGB'),W,H-30))]
S=Image.new('RGB',(W*4+10,(H+4)*3),'#05070F'); D=ImageDraw.Draw(S)
for i,(t,im) in enumerate(cells):
    x=(i%4)*(W+2); y=(i//4)*(H+4); D.text((x+6,y+6),t,fill='#FFE27A'); f=fit(im,W,H-30); S.paste(f,(x+(W-f.width)//2,y+26))
S.save('qa/review_sheet.png')
a=Image.open('qa/review_before.png').convert('RGB'); b=Image.open('qa/review_after.png').convert('RGB'); T=Image.new('RGB',(1280*2+6,720+28),'#05070F'); D=ImageDraw.Draw(T)
D.text((8,8),'BEFORE (version 1797234003-a3ba): the frame covers ${process.argv[2] || '?'}% of the screen',fill='#FF8AA4'); D.text((1294,8),'AFTER: ${process.argv[3] || '?'}% (limit 18%)',fill='#7CF29A'); T.paste(a,(0,28)); T.paste(b,(1286,28)); T.save('qa/review_before_after.png')`]);
  console.log(JSON.stringify({ errors: errs })); await b.close(); })();
