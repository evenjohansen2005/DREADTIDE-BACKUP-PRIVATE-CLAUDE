#!/usr/bin/env node
/* film.js: dump 1280x720 PNG frames at 30 fps from a page, for the trailer cutter (tools/trailer/cut.py) or ffmpeg.
   usage: node film.js <url> <startMs> <durMs> <outdir> [--seek "<js expression using T>"] [options]

   MODES (pick by what the page offers)
     --seek "PIECEAPI.seek(T)"   DETERMINISTIC. For every frame the expression runs in the page with T = the clip time in ms
                                 (startMs, startMs+33.3, ...), then the page is screenshotted. Use the page's own hook:
                                 PIECEAPI.seek(T)                    army/<piece>/index.html
                                 S1P.seek('s1/keelF',T)              swarm lanes (S3P/S4P/S5P/S6P the same, key 's3/forgeF' ...)
                                 M2P.seek('atoll',T)                 m2-bosses       M6P.seek('m6/card_flip',T)  m6-rewards
                                 M4P.seek('aurora','f',T)            m4-weapons      S2P.seek('deadeye','s',T)   s2-body-powder
                                 DOJO.seek('skill','stormcall',T)    dojo            SK.seek(T) (after SK.king('angler'))
                                 REVEAL.seek(T) (after REVEAL.play({...}))             PAGE_DAILY.test.seek(33.33) (RELATIVE: advances game time; get to the moment first with
                                 --setup "PAGE_DAILY.test.freeze(true);PAGE_DAILY.test.claim();await PAGE_DAILY.test.seek(5500)")
                                 BOSS1.freeze('idle',T)
     --clock                     DETERMINISTIC without a hook: Playwright's fake clock. The page is loaded with the clock installed
                                 (rAF, setTimeout, Date, performance.now all fake), fast-forwarded to startMs, then advanced 33.33 ms per
                                 frame. Works for pages that run on rAF/timers. Pages that use real audio or video clocks will drift.
     (neither)                   REAL TIME fallback. Screenshots as fast as the browser allows, stamped with wall time, then frames are
                                 repeated or dropped onto the 30 fps grid. Soft: expect 10-20 distinct frames per second. Prefer the two above.

   OPTIONS
     --ready "<js>"        wait until this expression is truthy (default: tries window.PIECEAPI / S1P / M2P ... .ready, else 1.5 s)
     --setup "<js>"        run once after ready, before frame 0 (e.g. "SK.king('angler')" or "REVEAL.play({type:5})"). Awaited.
     --hide "<css sel>"    comma list of selectors to display:none (HUD, control bars, labels). Stylesheet is injected after load.
     --canvas "<sel>"      dump this canvas via toDataURL (native resolution, no page chrome) instead of a screenshot
     --clip x,y,w,h        crop the screenshot to a box (page pixels)
     --w 1280 --h 720      viewport (default 1280x720, deviceScaleFactor 1)
     --settle ms           wait this long after each seek before the screenshot (pages that lazy-load frames, e.g. army/f2: 400)
     --fps 30              frame rate (default 30)
     --query "k=angler"    appended to the url (same as writing ?k=angler in the url)
   Output: <outdir>/f0001.png ... (zero padded, 4 digits; names sort for ffmpeg -pattern_type glob -i 'f*.png') and <outdir>/film.json.
   Then:  ffmpeg -y -framerate 30 -pattern_type glob -i '<outdir>/f*.png' -vf format=yuv420p -c:v libx264 -crf 18 out.mp4
   Needs the server: cd docs/redesign/v3 && python3 -m http.server 8765 --bind 127.0.0.1
   Start/dur are CLIP times in ms, the same numbers printed under the tiles of a strip/sheet (those are the page's own ms). */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const argv = process.argv.slice(2), pos = [], opt = {};
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a.startsWith('--')) { const k = a.slice(2); if (k === 'clock') opt.clock = true; else opt[k] = argv[++i]; } else pos.push(a); }
if (pos.length < 4) { console.error('usage: node film.js <url> <startMs> <durMs> <outdir> [--seek "js with T"] [--clock] [--ready js] [--setup js] [--hide css] [--canvas sel] [--clip x,y,w,h] [--w 1280 --h 720] [--fps 30]'); process.exit(2); }
let [url, start, dur, out] = pos; start = +start; dur = +dur; const fps = +(opt.fps || 30), W = +(opt.w || 1280), H = +(opt.h || 720), step = 1000 / fps, n = Math.max(1, Math.round(dur / step));
if (opt.query) url += (url.includes('?') ? '&' : '?') + opt.query.replace(/^[?&]/, '');
const READY = opt.ready || "(function(){var a=[window.PIECEAPI&&PIECEAPI.ready&&PIECEAPI.ready(),window.S1P,window.S2P,window.S3P,window.S4P,window.S5P,window.S6P,window.M2P,window.M4P,window.M6P,window.DOJO,window.SK,window.REVEAL,window.BOSS1];var any=false;for(var i=1;i<a.length;i++)if(a[i])any=true;if(a[0])return true;if(any){for(var i=1;i<a.length;i++)if(a[i]&&a[i].ready===false)return false;return true}return document.readyState==='complete'})()";
(async () => {
  fs.mkdirSync(out, { recursive: true }); for (const f of fs.readdirSync(out)) if (/^f\d+\.png$/.test(f)) fs.unlinkSync(path.join(out, f));
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text().slice(0, 200)); });
  if (opt.clock) await p.clock.install({ time: 0 });
  await p.goto(url, { waitUntil: 'load' });
  if (opt.clock) { await p.clock.runFor(500); }
  const t0 = Date.now(); let ready = false;
  while (Date.now() - t0 < 120000) { if (opt.clock) await p.clock.runFor(100); else await p.waitForTimeout(100); try { if (await p.evaluate(READY)) { ready = true; break; } } catch (e) { } }
  if (!ready) errs.push('ready expression never became true');
  if (!opt.ready && !opt.clock) await p.waitForTimeout(1500);
  if (opt.hide) await p.addStyleTag({ content: opt.hide + '{display:none!important;visibility:hidden!important}' });
  if (opt.setup) await p.evaluate(`(async()=>{${opt.setup}})()`);
  const clipA = opt.clip ? opt.clip.split(',').map(Number) : null, clip = clipA ? { x: clipA[0], y: clipA[1], width: clipA[2], height: clipA[3] } : undefined;
  async function grab(file) {
    if (opt.canvas) { const d = await p.evaluate(s => document.querySelector(s).toDataURL('image/png'), opt.canvas); fs.writeFileSync(file, Buffer.from(d.split(',')[1], 'base64')); }
    else await p.screenshot({ path: file, clip });
  }
  const name = i => path.join(out, 'f' + String(i + 1).padStart(4, '0') + '.png'); let mode;
  if (opt.seek) {
    mode = 'seek'; const fn = new Function('T', 'return (async()=>{' + (/\breturn\b/.test(opt.seek) ? opt.seek : 'return (' + opt.seek + ')') + '})()');
    for (let i = 0; i < n; i++) { const T = Math.round((start + i * step) * 100) / 100; await p.evaluate(`(${fn.toString()})(${T})`); await p.waitForTimeout(+(opt.settle || 0)); if (opt.settle && i === 0) { await p.evaluate(`(${fn.toString()})(${T})`); await p.waitForTimeout(+opt.settle); } await grab(name(i)); }
  } else if (opt.clock) {
    mode = 'clock'; if (start > 0) await p.clock.runFor(start);
    for (let i = 0; i < n; i++) { await grab(name(i)); await p.clock.runFor(step); }
  } else {
    mode = 'realtime'; const caps = []; if (start > 0) await p.waitForTimeout(start); const tA = Date.now();
    while (Date.now() - tA < dur) { const f = path.join(out, 'raw' + String(caps.length).padStart(5, '0') + '.png'); const tt = Date.now() - tA; await grab(f); caps.push([tt, f]); }
    for (let i = 0; i < n; i++) { const tt = i * step; let k = 0; while (k + 1 < caps.length && caps[k + 1][0] <= tt) k++; fs.copyFileSync(caps[k][1], name(i)); }
    for (const c of caps) fs.unlinkSync(c[1]); mode += ' (' + caps.length + ' distinct captures)';
  }
  fs.writeFileSync(path.join(out, 'film.json'), JSON.stringify({ url, startMs: start, durMs: dur, fps, frames: n, size: [W, H], mode, errors: errs.slice(0, 10) }, null, 1));
  console.log(JSON.stringify({ frames: n, mode, out, errors: errs.slice(0, 5) })); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
