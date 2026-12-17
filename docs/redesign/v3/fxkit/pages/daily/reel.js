/* The moving proof (his 277): one mp4 of three real hauls: REGULAR, RUBY, KRAKEN'S, each from a real click on HAUL IT UP! to its name on the deck.
   Run from the project root:  node docs/redesign/v3/fxkit/pages/daily/reel.js   -> shots/daily-reel.mp4 and shots/daily-reel-sheet.png (8 frames). Needs ffmpeg. */
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { execFileSync } = require('child_process');
const URL0 = process.env.BASE || 'http://127.0.0.1:8765/fxkit/pages/daily/index.html', OUT = path.join(__dirname, 'shots'), TMP = path.join(require('os').tmpdir(), 'daily-reel-' + Date.now()); fs.mkdirSync(TMP, { recursive: true });
(async () => {
  const b = await chromium.launch(); const parts = [];
  for (const [name, qs, tail] of [['regular', 'day=1&total=0', 2000], ['ruby', 'day=7&total=6', 2400], ['kraken', 'day=2&total=29', 3000]]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: TMP, size: { width: 1280, height: 720 } } }); const t0 = Date.now(); const p = await ctx.newPage();
    await p.goto(URL0 + '?fresh=1&' + qs); await p.waitForFunction('window.READY'); await p.waitForTimeout(1500);
    const bx = await p.evaluate(() => { const r = document.getElementById('claim').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await p.mouse.move(bx[0], bx[1]); await p.waitForTimeout(300); const tc = Date.now(); await p.mouse.click(bx[0], bx[1]);
    const hit = await p.evaluate(() => PAGE_DAILY.test.film()[0].hit); await p.waitForTimeout(hit + tail + 400); const v = await p.video().path(); await ctx.close();
    const part = path.join(TMP, name + '.mp4'), ss = Math.max(0, (tc - t0) / 1000 - 0.9), len = (hit + tail + 900) / 1000;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ss.toFixed(2), '-i', v, '-t', len.toFixed(2), '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', '-preset', 'slow', part]); parts.push(part); console.log(name, 'from', ss.toFixed(2), 's, length', len.toFixed(2), 's');
  }
  await b.close(); const list = path.join(TMP, 'list.txt'); fs.writeFileSync(list, parts.map(f => "file '" + f + "'").join('\n')); const reel = path.join(OUT, 'daily-reel.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', reel]);
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', reel]).toString()); console.log('reel', dur.toFixed(2), 's');
  for (let i = 0; i < 8; i++) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', (dur * (i + 0.5) / 8).toFixed(2), '-i', reel, '-frames:v', '1', path.join(TMP, 'f' + i + '.png')]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(TMP, 'f%d.png'), '-vf', 'tile=2x4', '-frames:v', '1', path.join(OUT, 'daily-reel-sheet.png')]); console.log('frames in', TMP);
})();
