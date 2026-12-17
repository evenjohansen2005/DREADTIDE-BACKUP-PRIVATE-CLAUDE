/* shots/skills-reel.mp4: ~15 s of real use at 1280x720 (Playwright screen video -> ffmpeg), + shots/skills-reel-sheet.png (8 frames).
   Run: cd pages/skills && NODE_PATH=$(npm root -g) node lab/reel.js */
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'); const path = require('path');
(async () => { const dir = '/tmp/claude-0/s/856526756403/scratchpad/reel'; fs.rmSync(dir, { recursive: true, force: true });
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir, size: { width: 1280, height: 720 } } }); const p = await ctx.newPage();
  const t0 = Date.now(); await p.goto('http://127.0.0.1:8765/fxkit/pages/skills/index.html?fresh=1&mute=1&sel=snuff'); await p.waitForFunction(() => window.SK_READY); await p.waitForTimeout(400);
  const start = (Date.now() - t0) / 1000;
  const tap = async k => { const r = await p.locator('[data-k="' + k + '"]').first().boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 6 }); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
  await p.waitForTimeout(2200); await tap('tile-haul'); await p.waitForTimeout(2600); await tap('tab-ultimate'); await p.waitForTimeout(300); await tap('tile-bell'); await p.waitForTimeout(3400);
  await tap('tile-more'); await p.waitForTimeout(700); await tap('find-fleet'); await p.waitForTimeout(3300); await tap('card-weapon'); await p.waitForTimeout(500); await tap('tile-chain'); await p.waitForTimeout(1200); await tap('equip'); await p.waitForTimeout(1800);
  const vp = await p.video().path(); await ctx.close(); await b.close();
  const out = path.join(__dirname, '../shots/skills-reel.mp4');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(start), '-i', vp, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-r', '30', out]);
  const d = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString());
  for (let i = 0; i < 8; i++) execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String((d * (i + .5) / 8).toFixed(2)), '-i', out, '-frames:v', '1', dir + '/s' + i + '.png']);
  execFileSync('python3', ['-c', "from PIL import Image, ImageDraw\nims=[Image.open('" + dir + "/s%d.png'%i) for i in range(8)]\no=Image.new('RGB',(1280*2,720*4))\nfor i,im in enumerate(ims): o.paste(im,((i%2)*1280,(i//2)*720)); ImageDraw.Draw(o).text(((i%2)*1280+8,(i//2)*720+700),'%.1f s'%(" + d + "*(i+.5)/8),fill='yellow')\no.save('" + path.join(__dirname, '../shots/skills-reel-sheet.png') + "')"]);
  console.log('reel', d.toFixed(1), 's'); })();
