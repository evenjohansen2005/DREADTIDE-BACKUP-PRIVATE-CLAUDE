/* Films the fight's own card clips for the SKILLS page (index.html here + rec.js): 30 fps, frame by frame (deterministic seek),
   1280x720 canvas -> ffmpeg -> ../../films/<id>.mp4 at 640x360 (nearest). Prints each clip's numbers (hits on the front enemy, kills).
   Run: cd "/home/user/Ny mappe/docs/redesign/v3/fxkit/pages/skills/lab/rec" && NODE_PATH=$(npm root -g) node record.js [id ...] */
const { chromium } = require('playwright'); const { spawnSync } = require('child_process'); const fs = require('fs'); const path = require('path');
const L = [  // id, clip key (= slice.js CARD.clip), power, spread, pct (slice.js CARD), crowd
  ['keel', 's1/keelS', 150, 'splash', .5, 1], ['smoke', 's2/smokefan_s', 130, 'chain', .6, 1], ['moon', 's1/moonwellS', 120, 'all', .8, 1],
  ['sky', 's2/skyfire_s', 600, 'all', 1, 1], ['snuff', 's1/lanternS', 160, 'pierce', .7, 1], ['wire', 's3/wireS', 160, 'chain', .7, 1],
  ['beacon', 's3/lighthouseS', 170, 'pierce', .7, 1], ['forge', 's3/forgeS', 150, 'all', .8, 1], ['tide', 'ult/lab', 600, 'all', 1, 1]];
(async () => {
  const want = process.argv.slice(2), out = path.resolve(__dirname, '../../films'), tmp = fs.mkdtempSync('/tmp/claude-0/s/856526756403/scratchpad/rec-');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/fxkit/pages/skills/lab/rec/index.html'); await p.waitForFunction(() => window.REC && REC.ready, null, { timeout: 120000 });
  for (const [id, key, pw, sp, pc, n] of L) { if (want.length && !want.includes(id)) continue;
    const r = await p.evaluate(a => REC.load(a[0], { power: a[1], spread: a[2], pct: a[3], n: a[4], hp: Math.round(a[1] * 0.9), nonum: true }), [key, pw, sp, pc, n]);
    const dir = fs.mkdtempSync(tmp + '/' + id + '-'), N = Math.ceil((r.dur + 600) / (1000 / 30));
    for (let i = 0; i < N; i++) { const d = await p.evaluate(ms => { REC.seek(ms); return document.getElementById('lab').toDataURL('image/png'); }, Math.min(r.dur - 1, i * 1000 / 30));
      fs.writeFileSync(dir + '/f' + String(i).padStart(4, '0') + '.png', Buffer.from(d.split(',')[1], 'base64')); }
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', dir + '/f%04d.png', '-vf', 'scale=640:360:flags=neighbor', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out + '/' + id + '.mp4'], { stdio: 'inherit' });
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', out + '/' + id + '.mp4', '-c:v', 'libvpx-vp9', '-crf', '28', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', '-an', out + '/' + id + '.webm'], { stdio: 'inherit' });   // the page plays the WebM (Chromium has no H.264)
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', dir + '/f%04d.png', '-vf', 'scale=256:144:flags=neighbor,scale=512:288:flags=neighbor', '-c:v', 'libvpx-vp9', '-lossless', '1', '-row-mt', '1', '-pix_fmt', 'yuv420p', out + '/px-' + id + '.webm'], { stdio: 'inherit' });   // v2: art pixels x2, lossless: the page draws it at 3
    fs.copyFileSync(dir + '/f' + String(Math.round(N * 0.45)).padStart(4, '0') + '.png', tmp + '/' + id + '-mid.png');
    console.log(id, JSON.stringify(r), N + ' frames');
  }
  console.log('errors', errs, 'stills in', tmp); await b.close();
})();
