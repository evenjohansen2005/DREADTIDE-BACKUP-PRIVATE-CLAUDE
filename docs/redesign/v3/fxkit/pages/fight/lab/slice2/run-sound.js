// run-sound.js (brief 079): 90 s of AUTO at 1280x720 with a click first; per-sound trigger counts, max voices, errors;
// then an OFFLINE render of the trigger log through the same mixer graph (OfflineAudioContext) -> snd/check-mix.mp3,
// integrated loudness, true peak, the 5 loudest moments and what caused them.
// Run from /home/user/Ny mappe with the preview server on 8765:  node docs/redesign/v3/fxkit/pages/fight/lab/slice2/run-sound.js [seconds] [query]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const DIR = __dirname, SND = path.join(DIR, 'snd'), SECS = +process.argv[2] || 90, Q = process.argv[3] || '';
const URL = 'http://127.0.0.1:8765/fxkit/pages/fight/lab/slice2/index.html' + Q;
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const err = { page: [], console: [], request: [] };
  p.on('pageerror', e => err.page.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') err.console.push(m.text()); });
  p.on('requestfailed', r => err.request.push(r.url() + ' ' + (r.failure() || {}).errorText));
  p.on('response', r => { if (r.status() >= 400) err.request.push(r.status() + ' ' + r.url()); });
  await p.goto(URL);
  await p.waitForFunction(() => window.SLICE && SLICE.ready && window.SOUND, null, { timeout: 20000 });
  const before = await p.evaluate(() => SOUND.state());
  await p.mouse.click(640, 300);   // the first gesture: the AudioContext is made here
  await p.waitForFunction(() => SOUND.loaded().split('/')[0] === SOUND.loaded().split('/')[1], null, { timeout: 15000 }).catch(() => {});
  const loaded = await p.evaluate(() => SOUND.loaded());
  let maxV = 0; const t0 = Date.now();
  while (Date.now() - t0 < SECS * 1000) { await p.waitForTimeout(250); maxV = Math.max(maxV, await p.evaluate(() => SOUND.voices())); }
  // brief 080 probe: the button click (a pointerdown on a HUD element with a pointer cursor; no click event, so nothing in the game changes)
  const clickProbe = await p.evaluate(() => new Promise(res => { const n0 = (SOUND.stats().count.click || 0); const el = [...document.querySelectorAll('body *')].find(e => e.tagName !== 'CANVAS' && getComputedStyle(e).cursor === 'pointer' && e.getBoundingClientRect().width > 0);
    if (!el) return res('no pointer element'); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); setTimeout(() => res(((SOUND.stats().count.click || 0) - n0) + ' click on ' + (el.className || el.tagName)), 200); }));
  const R = await p.evaluate(() => ({ defKeys: Object.keys(SOUND.DEF), log: SOUND.log(), ducks: SOUND.ducks(), stats: SOUND.stats(), state: SOUND.state(), vol: SOUND.vol(), errs: SLICE.test.errors(), boss: SLICE.log().filter(e => e.e === 'boss_in' || e.e === 'boss_dead').length }));
  // OFFLINE render: the same graph, the same files, the logged starts / gains / rates / cuts, the logged duck windows
  const pcm = await p.evaluate(async (SECS) => {
    const SR = 44100, oc = new OfflineAudioContext(1, Math.ceil(SR * (SECS + 3)), SR), G = SOUND.build(oc), v = SOUND.vol();
    G.master.gain.value = v.master; G.fx.gain.value = v.sfx; G.music.gain.value = v.music;
    const L = SOUND.log(), files = [...new Set(L.map(e => e.file))], buf = {};
    for (const f of files) { const ab = await (await fetch('snd/' + f + '.mp3')).arrayBuffer(); buf[f] = await oc.decodeAudioData(ab); }
    SOUND.ducks().forEach(([a, b]) => { G.duck.gain.setTargetAtTime(Math.pow(10, SOUND.DUCK_DB / 20), a / 1000, 0.015); G.duck.gain.setTargetAtTime(1, b / 1000, 0.05); });
    L.forEach(e => { const s = oc.createBufferSource(), g = oc.createGain(), t = e.t / 1000; s.buffer = buf[e.file]; s.playbackRate.value = e.rate; g.gain.value = Math.pow(10, e.db / 20);
      const end = t + (e.stop ? Math.min(e.len, (e.stop - e.t) / 1000 + 0.03) : e.len); if (e.len < (buf[e.file].duration - e.at) / e.rate - 0.01 || e.stop) { g.gain.setValueAtTime(g.gain.value, Math.max(t, end - 0.06)); g.gain.linearRampToValueAtTime(0, end); }
      s.connect(g); g.connect(G.bus[e.bus]); s.start(t, e.at); s.stop(end + 0.01); });
    const out = (await oc.startRendering()).getChannelData(0), i16 = new Int16Array(out.length);
    for (let i = 0; i < out.length; i++) i16[i] = Math.max(-32768, Math.min(32767, Math.round(out[i] * 32767)));
    let s = '', u8 = new Uint8Array(i16.buffer); for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    return btoa(s);
  }, SECS);
  await b.close();
  const raw = path.join(SND, 'check-mix.raw'); fs.writeFileSync(raw, Buffer.from(pcm, 'base64'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', raw, '-c:a', 'libmp3lame', '-b:a', '56k', path.join(SND, 'check-mix.mp3')]);
  const eb = execFileSync('bash', ['-c', `ffmpeg -hide_banner -nostats -f s16le -ar 44100 -ac 1 -i "${raw}" -af ebur128=peak=true -f null - 2>&1`]).toString();
  fs.unlinkSync(raw);
  const I = +(eb.match(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold/) || [])[1], TP = +(eb.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1];
  const fr = [...eb.matchAll(/t:\s*([\d.]+)\s+TARGET:-?\d+ LUFS\s+M:\s*(-?[\d.]+)/g)].map(m => ({ t: +m[1], M: +m[2] })).sort((a, b) => b.M - a.M);
  const BUS = { basics: -10, enemies: -9, skills: -4, boss: -3, frame: -12, bed: -16 }, top = []; for (const f of fr) { if (top.length >= 5) break; if (top.every(q => Math.abs(q.t - f.t) > 1.5)) top.push(f); }
  const loud = top.map(f => ({ t: Math.round(f.t * 10) / 10, M: f.M, cause: R.log.filter(e => e.t / 1000 <= f.t && e.t / 1000 + e.len >= f.t - 0.4).sort((a, b) => (b.db + BUS[b.bus]) - (a.db + BUS[a.bus])).slice(0, 4).map(e => e.name + '@' + (e.t / 1000).toFixed(2)) }));
  const rep = { url: URL, secs: SECS, ctxBeforeClick: before, ctxAfter: R.state, loaded, vol: R.vol, bossEvents: R.boss,
    counts: R.stats.count, triggers: R.log.length, maxVoices: Math.max(maxV, R.stats.maxVoices), dropped: R.stats.dropped, sameBlocked: R.stats.same, thinned: R.stats.thinned, missing: R.stats.missing,
    ducks: R.ducks.length, errors: { page: err.page.length, console: err.console.length, request: err.request.length, loop: R.errs.length, list: err.page.concat(err.console, err.request, R.errs).slice(0, 10) },
    clickProbe, notSeen: R.defKeys.filter(k => !R.stats.count[k]),
    mix: { integratedLUFS: I, truePeak_dBFS: TP, inTarget: I >= -20 && I <= -16 && TP < -1 }, loudest: loud };
  fs.writeFileSync(path.join(SND, 'run-sound.json'), JSON.stringify(rep, null, 1));
  console.log(JSON.stringify(rep, null, 1));
})();
