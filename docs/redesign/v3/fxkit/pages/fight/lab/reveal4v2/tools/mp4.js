// node mp4.js [name ...] : films the four delivery paths CLEAN (opts.clean: no skip hint; the canvas alone, 1280x720) at exactly 30 fps via REVEAL.seek,
// writes ../films/<name>.mp4 (h264, yuv420p, crf 14, nearest-neighbour: no scaling) and ../films/times.json (kill, card, luckLand, dur and every mark).
// The frames go to ../dump/mp4-<name>/ (deleted after the encode unless KEEP=1). The end screen is held 2.0 s after its buttons.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/reveal4v2/reveal.html?noauto', ROOT = path.join(__dirname, '..'), DUMP = path.join(ROOT, 'dump'), OUT = path.join(ROOT, 'films');
const PATHS = { 'regular-common': { type: 0, rarity: 0, grade: 2 }, 'gold-rare': { type: 1, rarity: 2, grade: 3 }, 'kraken-mythical': { type: 5, rarity: 5, grade: 5 }, 'kraken-calamity': { type: 5, rarity: 6, grade: 5 } };
(async () => { const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(PATHS); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 806 } }); const errs = [];
  p.on('pageerror', e => errs.push('page ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); }); p.on('requestfailed', r => errs.push('request ' + r.url()));
  await p.goto(URL); await p.waitForFunction('window.REVEAL && window.REVEAL.ready', null, { timeout: 30000 });
  const tf = path.join(OUT, 'times.json'); const times = fs.existsSync(tf) ? JSON.parse(fs.readFileSync(tf)) : {};
  for (const k of names) { const o = Object.assign({ event: 'none', variantKind: 'none', stage: 15, seed: 7, clean: true }, PATHS[k]);
    const m = await p.evaluate(o => { const pl = REVEAL.play(o); REVEAL.seek(0); return { dur: REVEAL.dur(), marks: REVEAL.marks(), holds: REVEAL.holds(), luck: pl.luck, oneIn: pl.oneIn, power: pl.power, weapon: pl.name }; }, o);
    const dir = path.join(DUMP, 'mp4-' + k); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const end = m.dur + 2000; let i = 0;
    for (; i * 1000 / 30 <= end; i++) { const u = await p.evaluate(t => { REVEAL.seek(t); return document.getElementById('view').toDataURL('image/png'); }, i * 1000 / 30); fs.writeFileSync(path.join(dir, 'f' + String(i).padStart(5, '0') + '.png'), Buffer.from(u.split(',')[1], 'base64')); }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, 'f%05d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(OUT, 'reveal4v2-' + k + '.mp4')]);
    if (!process.env.KEEP) fs.rmSync(dir, { recursive: true, force: true });
    times[k] = { opts: o, frames: i, seconds: +(i / 30).toFixed(2), kill: m.marks.kill, card: m.marks.card, luckLand: m.marks.luckLand, killToCard: +((m.marks.card - m.marks.kill) / 1000).toFixed(2), killToLuckLanded: +((m.marks.luckLand - m.marks.kill) / 1000).toFixed(2), dur: m.dur, luck: m.luck, oneIn: m.oneIn, power: m.power, weapon: m.weapon, marks: m.marks, holds: m.holds };
    console.log(k, JSON.stringify({ frames: i, killToCard: times[k].killToCard, killToLuckLanded: times[k].killToLuckLanded, luck: m.luck, oneIn: m.oneIn })); }
  fs.writeFileSync(tf, JSON.stringify(times, null, 1)); console.log('errors', errs.length, errs.slice(0, 5)); await b.close(); })();
