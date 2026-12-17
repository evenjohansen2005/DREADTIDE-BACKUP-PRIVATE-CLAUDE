// node film.js [fast|breathe ...] : films KRAKEN'S -> CALAMITY (the 26M run) natively at 1080x1920, 30 fps, through REVEAL.seek (exact, repeatable frames).
//   fast    -> ../films/kraken-calamity-9x16.mp4          (the reveal4v2 timing)
//   breathe -> ../films/kraken-calamity-9x16-breathe.mp4  (reveal.html?breathe: each new rarity readable >= 0.5 s, the CALAMITY + x26,021,529 peak held ~0.9 s)
// Also: ../films/<name>-sheet.png (one frame every 0.25 s, the time under each), ../films/<name>-phone.png (key frames at 360x640, a phone's size) and the
// beat marks in ../films/times.json. Frames go to $DUMP (default /tmp/reveal-vertical-dump) and are deleted after the encode unless KEEP=1.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const URL = 'http://127.0.0.1:8765/fxkit/pages/trailer/reveal-vertical/reveal.html?noauto', ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'films'), DUMP = process.env.DUMP || '/tmp/reveal-vertical-dump';
const NAMES = { fast: 'kraken-calamity-9x16', breathe: 'kraken-calamity-9x16-breathe' };
(async () => { const which = process.argv.slice(2).length ? process.argv.slice(2) : ['fast', 'breathe']; fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 2006 } }); const errs = [];
  p.on('pageerror', e => errs.push('page ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => errs.push('request ' + r.url()));
  await p.goto(URL); await p.waitForFunction('window.REVEAL && window.REVEAL.ready', null, { timeout: 30000 });
  const tf = path.join(OUT, 'times.json'); const times = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf)) : {};
  for (const w of which) { const name = NAMES[w]; const o = { event: 'none', variantKind: 'none', stage: 15, seed: 7, clean: true, type: 5, rarity: 6, grade: 5, breathe: w === 'breathe' };
    const m = await p.evaluate(o => { const pl = REVEAL.play(o); REVEAL.seek(0); return { dur: REVEAL.dur(), marks: REVEAL.marks(), holds: REVEAL.holds(), luck: pl.luck, oneIn: pl.oneIn, power: pl.power, weapon: pl.name }; }, o);
    const dir = path.join(DUMP, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const end = m.dur + 2000; let i = 0;
    const grab = async (t, f) => { const u = await p.evaluate(t => { REVEAL.seek(t); return document.getElementById('view').toDataURL('image/png'); }, t); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
    for (; i * 1000 / 30 <= end; i++) await grab(i * 1000 / 30, path.join(dir, 'f' + String(i).padStart(5, '0') + '.png'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, 'f%05d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(OUT, name + '.mp4')]);
    const sd = path.join(dir, 'sheet'); fs.mkdirSync(sd, { recursive: true }); for (let t = 0; t <= end; t += 250) await grab(t, path.join(sd, 'f-' + String(t).padStart(6, '0') + 'ms.png'));
    execFileSync('python3', [path.join(__dirname, 'sheet.py'), sd, path.join(OUT, name + '-sheet.png'), '12', '0.2', name + '  (1080x1920, one frame every 0.25 s; time = film time)']);
    if (!process.env.KEEP) fs.rmSync(dir, { recursive: true, force: true });
    times[name] = { opts: o, frames: i, seconds: +(i / 30).toFixed(2), size: '1080x1920', fps: 30, dur: m.dur, luck: m.luck, oneIn: m.oneIn, power: m.power, weapon: m.weapon, marks: m.marks, holds: m.holds };
    console.log(name, JSON.stringify({ frames: i, seconds: times[name].seconds, card: m.marks.card, luck: m.luck, oneIn: m.oneIn })); }
  fs.writeFileSync(tf, JSON.stringify(times, null, 1)); console.log('errors', errs.length, errs.slice(0, 5)); await b.close(); })();
