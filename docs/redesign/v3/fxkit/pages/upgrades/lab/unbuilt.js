const { chromium } = require('/opt/node-tools/node_modules/playwright'); const { execFileSync } = require('child_process');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const e = []; p.on('pageerror', x => e.push(String(x)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/upgrades/index.html?fresh'); await p.waitForFunction('window.UP_READY'); await p.waitForTimeout(600);
  const V = [['chalk', 'chalk', 'A chalk drawing'], ['ribs', 'ribs', 'B bare wooden frames'], ['plan', 'plan', 'C pale ghost plan'], ['canvas', 'canvas', 'D canvas and rope'], ['chalk', 'plan', 'E = A for what you can build + C for locked tiers'], ['ribs', 'plan', 'F = B + C'], ['dither', 'dither', 'first try (rejected)']];
  for (let i = 0; i < V.length; i++) { await p.evaluate(v => { PAGE_UPGRADES.test.unbuilt(v[0], v[1]); PAGE_UPGRADES.test.seek(400); }, V[i]); await p.waitForTimeout(80); await p.screenshot({ path: '/tmp/unb' + i + '.png', clip: { x: 96, y: 0, width: 1100, height: 600 } }); }
  await b.close(); execFileSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; ls=sys.argv[2:]; W,H=1100,600; sh=Image.new('RGB',(2*W,4*(H+26)),(10,6,8)); d=ImageDraw.Draw(sh)
for i,l in enumerate(ls):
    im=Image.open('/tmp/unb%d.png'%i); x=(i%2)*W; y=(i//2)*(H+26); sh.paste(im,(x,y)); d.text((x+8,y+H+6),l,fill=(255,243,214))
sh.save(out)`, __dirname + '/../unbuilt_variants.png', ...V.map(v => v[2])]); console.log('errors', JSON.stringify(e)); })();
