// node film.js <v> <rarity> <grade> [mode]   mode: film (default: mp4 30 fps + watch sheet every 250 ms) | sheet (watch sheet only)
// Frames are exact (TEMPER.seek); the picture is the canvas alone, 1280x720. Output: ../films/v<v>-<RAR>-<G>.mp4 and ../films/sheets/v<v>-<RAR>-<G>.png
// Holds 600 ms of black-free lead-in? No: the film starts at t=0 (the variant's own entrance) and ends at dur.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const [v, r, g, mode = 'film'] = process.argv.slice(2).map((x, i) => i < 3 ? +x : x);
const RN = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity'], GN = 'FEDCBAS';
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'films'), SH = path.join(OUT, 'sheets'), name = `v${v}-${RN[r]}-${GN[g]}`;
const DUMP = path.join(process.env.SCRATCH || '/tmp', 'temper-dump-' + name);
(async () => { fs.mkdirSync(SH, { recursive: true }); fs.rmSync(DUMP, { recursive: true, force: true }); fs.mkdirSync(DUMP, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
  p.on('pageerror', e => errs.push('page ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', q => errs.push('request ' + q.url()));
  await p.goto(`http://127.0.0.1:8765/fxkit/pages/fight/lab/temper-opus/temper.html?film&noauto&v=${v}&rarity=${r}&grade=${g}`);
  await p.waitForFunction('window.TEMPER && window.TEMPER.ready', null, { timeout: 30000 });
  const info = await p.evaluate(o => { const P = TEMPER.play(o); return { dur: TEMPER.dur(), marks: TEMPER.marks(), power: P.power }; }, { v, rarity: r, grade: g });
  const grab = t => p.evaluate(t => { TEMPER.seek(t); return document.getElementById('view').toDataURL('image/png'); }, t);
  const sd = path.join(DUMP, 'sheet'); fs.mkdirSync(sd);
  for (let t = 0; t <= info.dur; t += 250) fs.writeFileSync(path.join(sd, `f-${String(t).padStart(6, '0')}ms.png`), Buffer.from((await grab(t)).split(',')[1], 'base64'));
  execFileSync('python3', [path.join(__dirname, 'sheet.py'), sd, path.join(SH, name + '.png'), '6', '0.25', `${name}  dur ${info.dur} ms  land ${info.marks.land} ms  POWER ${info.power}`]);
  if (mode === 'film') { const fd = path.join(DUMP, 'film'); fs.mkdirSync(fd); let i = 0; for (; i * 1000 / 30 <= info.dur + 1; i++) fs.writeFileSync(path.join(fd, 'f' + String(i).padStart(5, '0') + '.png'), Buffer.from((await grab(i * 1000 / 30)).split(',')[1], 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(fd, 'f%05d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(OUT, name + '.mp4')]); info.frames = i; }
  fs.rmSync(DUMP, { recursive: true, force: true });
  console.log(name, JSON.stringify({ dur: info.dur, land: info.marks.land, resolve: info.marks.resolve, power: info.power, frames: info.frames }), 'errors', errs.length, errs.slice(0, 5)); await b.close(); })();
