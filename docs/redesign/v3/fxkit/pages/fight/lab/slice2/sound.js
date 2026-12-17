/* sound.js (brief 079, sounds replaced in brief 080): the fight page's one-shot sounds. Web Audio mixer, files in snd/.
   Brief 080: stylised cartoon / arcade sounds. Each sound exists twice (synthesised in code: snd/synth.js; ElevenLabs: snd/gen-el.js); snd/process.js
   measures both and copies the cleaner to snd/<name>.mp3 (the wired file). Both takes are on snd-sheet.html.
   master -> trim -> compressor -> soft-clip ceiling at -1.5 dBFS (WaveShaper, 4x oversampled) -> out: the mix's true peak stays under -1 dB.
   Buses (gains from brief 077): bed -16 dB, basics -10, enemies -9, frame -12, skills -4, boss -3; slam impact / ultimate / boss death sit +3/+4 over their bus (= 0 dB).
   master (SLICE_VOL.master, default 70%) -> limiter (DynamicsCompressor) -> out. EFFECTS slider scales every one-shot bus, MUSIC the bed (empty), mute = master 0.
   Nothing is made or played before the first pointerdown/keydown. A file that fails to load is skipped; the game runs on. window.SOUND has the trigger log for run-sound.js. */
(function () {
  'use strict';
  var BASE = 'snd/';
  var BUS_DB = { bed: -16, basics: -10, enemies: -9, frame: -12, skills: -4, boss: -3 };
  var THIN = { basics: 1, enemies: 1 };   // at 2x speed every second one of these is skipped; skills and boss always play
  var TRIM_DB = 8;                        // make-up gain before the limiter (check round 1: the 077 bus plan alone gave -27.4 LUFS at master 70 / effects 80)
  var DUCK_DB = -4;                        // basics drop 4 dB while a skill or boss sound plays
  var MAX_VOICES = 6, SAME_MS = 60, PITCH = 0.05, VARY_DB = 1.5;
  /* name: files, bus, db over the bus, vary (pitch/gain variation) */
  function T(base, n) { var a = []; for (var i = 1; i <= n; i++) a.push(base + '_' + i); return a; }
  var DEF = {
    cutlass: { f: T('cutlass', 3), bus: 'basics', vary: 1 },
    gun: { f: T('gun', 2), bus: 'basics', vary: 1 },
    enemyhit: { f: T('enemyhit', 3), bus: 'enemies', vary: 1 },
    enemydeath: { f: T('enemydeath', 3), bus: 'enemies', vary: 1 },
    band: { f: ['band_sweep'], bus: 'skills' },
    sig_keel: { f: ['sig_keel'], bus: 'skills' }, sig_smoke: { f: ['sig_smoke'], bus: 'skills' }, sig_moon: { f: ['sig_moon'], bus: 'skills' },
    sig_sky: { f: ['sig_sky'], bus: 'skills', db: 4 },                       // the ultimate: 0 dB
    boss_land: { f: ['boss_land'], bus: 'boss', vary: 1 },
    boss_swing: { f: T('boss_swing', 2), bus: 'boss', vary: 1 },
    boss_impact: { f: T('boss_impact', 2), bus: 'boss', vary: 1 },
    boss_chainthrow: { f: T('boss_chainthrow', 2), bus: 'boss', vary: 1 },
    boss_yank: { f: T('boss_yank', 2), bus: 'boss', vary: 1 },
    boss_drag: { f: T('boss_drag', 2), bus: 'boss', vary: 1 },
    boss_slamcharge: { f: ['boss_slamcharge'], bus: 'boss' },
    boss_slamimpact: { f: ['boss_slamimpact'], bus: 'boss', db: 3 },        // the loudest hit in the game: 0 dB
    boss_roar2: { f: ['boss_roar2'], bus: 'boss' }, boss_roar3: { f: ['boss_roar3'], bus: 'boss' },
    thunder_near: { f: ['thunder1'], bus: 'boss', db: -6 },                 // weather under the blows
    thunder_far: { f: ['thunder2'], bus: 'boss', db: -12 },
    death_cut: { f: ['death_cut'], bus: 'boss', db: 3 }, death_pieces: { f: ['death_pieces'], bus: 'boss', db: 3 }, death_splash: { f: ['death_splash'], bus: 'boss', db: 3 },
    /* brief 080: the new ones */
    crit: { f: ['crit'], bus: 'basics', db: 2, vary: 1 },                  // replaces the cutlass on a captain's crit
    dodge: { f: ['dodge'], bus: 'basics', vary: 1 },
    counter: { f: ['counter'], bus: 'basics', db: 2 },
    fincut: { f: ['fincut'], bus: 'basics', db: 3 },
    heal: { f: ['heal'], bus: 'basics', db: -2 },
    coin: { f: ['coin'], bus: 'frame', db: 2, vary: 1 },
    cleared: { f: ['cleared'], bus: 'frame', db: 6 },
    levelup: { f: ['levelup'], bus: 'frame', db: 6 },
    defeat: { f: ['defeat'], bus: 'frame', db: 8 },
    click: { f: ['click'], bus: 'frame', db: -2 }
  };
  var SIG = { keel: 'sig_keel', smoke: 'sig_smoke', moon: 'sig_moon', sky: 'sig_sky' };
  function dbl(db) { return Math.pow(10, db / 20); }

  var ctx = null, G = null, BUF = {}, RAW = {}, voices = [], last = {}, rot = {}, thinN = {}, pend = [], t0 = 0, duckUntil = 0;
  var LOGV = [], DUCKS = [], STATS = { maxVoices: 0, count: {}, dropped: 0, same: 0, thinned: 0, missing: [] };

  /* the graph (also built inside an OfflineAudioContext by the check) */
  function build(c) {
    var g = { c: c, bus: {}, duck: null };
    g.lim = c.createDynamicsCompressor(); g.lim.threshold.value = -3.5; g.lim.knee.value = 0; g.lim.ratio.value = 20; g.lim.attack.value = 0.001; g.lim.release.value = 0.12;
    g.master = c.createGain(); g.trim = c.createGain(); g.trim.gain.value = dbl(TRIM_DB); g.master.connect(g.trim); g.trim.connect(g.lim);
    g.pre = c.createGain(); g.pre.gain.value = 0.5; g.clip = c.createWaveShaper(); g.clip.curve = ceilCurve(); g.clip.oversample = '4x'; g.lim.connect(g.pre); g.pre.connect(g.clip); g.clip.connect(c.destination);
    g.fx = c.createGain(); g.fx.connect(g.master); g.music = c.createGain(); g.music.connect(g.master);
    Object.keys(BUS_DB).forEach(function (k) { var b = c.createGain(); b.gain.value = dbl(BUS_DB[k]); g.bus[k] = b;
      if (k === 'basics') { g.duck = c.createGain(); b.connect(g.duck); g.duck.connect(g.fx); } else b.connect(k === 'bed' ? g.music : g.fx); });
    return g;
  }
  /* brief 080: the ceiling. Input is halved first, so the curve covers +-2: linear up to 0.6 (-4.4 dB), then a tanh knee that never passes CEIL (-1.5 dBFS) */
  var CEIL = Math.pow(10, -1.5 / 20), KNEE = 0.6;
  function ceilCurve() { var n = 4097, a = new Float32Array(n); for (var i = 0; i < n; i++) { var x = (i / (n - 1) * 2 - 1) * 2, m = Math.abs(x), y = m <= KNEE ? m : KNEE + (CEIL - KNEE) * Math.tanh((m - KNEE) / (CEIL - KNEE)); a[i] = x < 0 ? -y : y; } return a; }
  function vol() { var V = window.SLICE_VOL || { master: 70, music: 50, sfx: 80 }; return { master: window.SLICE_MUTED ? 0 : (V.master === undefined ? 70 : V.master) / 100, music: (V.music === undefined ? 50 : V.music) / 100, sfx: (V.sfx === undefined ? 80 : V.sfx) / 100 }; }
  function applyVol() { if (!G) return; var v = vol(), t = ctx.currentTime; G.master.gain.setTargetAtTime(v.master, t, 0.02); G.fx.gain.setTargetAtTime(v.sfx, t, 0.02); G.music.gain.setTargetAtTime(v.music, t, 0.02); }

  /* files: fetched early (bytes only), decoded after the first gesture */
  var NAMES = []; Object.keys(DEF).forEach(function (k) { DEF[k].f.forEach(function (n) { if (NAMES.indexOf(n) < 0) NAMES.push(n); }); });
  NAMES.forEach(function (n) { try { RAW[n] = fetch(BASE + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function () { STATS.missing.push(n); return null; }); } catch (e) { RAW[n] = Promise.resolve(null); } });
  function decodeAll() { NAMES.forEach(function (n) { RAW[n].then(function (ab) { if (!ab || !ctx) return; return new Promise(function (res) { try { ctx.decodeAudioData(ab, function (b) { BUF[n] = b; res(); }, function () { STATS.missing.push(n); res(); }); } catch (e) { res(); } }); }).catch(function () { }); }); }

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended' && !paused) ctx.resume().catch(function () { }); return; }
    try { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); G = build(ctx); applyVol(); t0 = performance.now(); decodeAll(); requestAnimationFrame(tick); } catch (e) { ctx = null; }
  }
  window.addEventListener('pointerdown', unlock, true); window.addEventListener('keydown', unlock, true);
  window.addEventListener('slice-volume', applyVol); window.addEventListener('slice-mute', applyVol);

  function now() { return performance.now() - t0; }
  /* play a sound now; o: { at: offset s into the file, rate, fadeAt: s, db } */
  function play(name, o) {
    o = o || {}; if (!ctx || !G || ctx.state !== 'running') return;
    var d = DEF[name]; if (!d) return; var tn = now();
    if (last[name] !== undefined && tn - last[name] < SAME_MS) { STATS.same++; return; }
    if (THIN[d.bus] && speed() === 2) { thinN[d.bus] = (thinN[d.bus] || 0) + 1; if (thinN[d.bus] % 2 === 0) { STATS.thinned++; return; } }
    var i = rot[name] = ((rot[name] === undefined ? -1 : rot[name]) + 1) % d.f.length, file = d.f[i], buf = BUF[file]; if (!buf) return;
    last[name] = tn;
    var rate = (o.rate || 1) * (d.vary ? 1 + (Math.random() * 2 - 1) * PITCH : 1), vdb = (d.db || 0) + (o.db || 0) + (d.vary ? (Math.random() * 2 - 1) * VARY_DB : 0);
    var off = Math.max(0, Math.min(buf.duration - 0.02, o.at || 0)), len = (buf.duration - off) / rate; if (o.fadeAt && o.fadeAt < len) len = o.fadeAt;
    if (voices.length >= MAX_VOICES) {   // the quietest, then oldest, voice makes room
      voices.sort(function (a, b) { return a.lvl - b.lvl || a.t - b.t; }); var v0 = voices.shift(); try { v0.g.gain.setTargetAtTime(0, ctx.currentTime, 0.005); v0.s.stop(ctx.currentTime + 0.03); } catch (e) { } if (v0.log) v0.log.stop = Math.round(tn); STATS.dropped++; }
    var s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = buf; s.playbackRate.value = rate; g.gain.value = dbl(vdb);
    if (o.fadeAt) { g.gain.setValueAtTime(dbl(vdb), t + Math.max(0, len - 0.06)); g.gain.linearRampToValueAtTime(0, t + len); }
    s.connect(g); g.connect(G.bus[d.bus]); s.start(t, off); s.stop(t + len + 0.01);
    var rec = { t: Math.round(tn), name: name, file: file, bus: d.bus, db: Math.round(vdb * 10) / 10, rate: Math.round(rate * 1000) / 1000, at: off, len: Math.round(len * 1000) / 1000 };
    LOGV.push(rec); STATS.count[name] = (STATS.count[name] || 0) + 1;
    var v = { s: s, g: g, t: tn, lvl: BUS_DB[d.bus] + vdb, log: rec }; voices.push(v); STATS.maxVoices = Math.max(STATS.maxVoices, voices.length);
    s.onended = function () { var k = voices.indexOf(v); if (k >= 0) voices.splice(k, 1); };
    if (d.bus === 'skills' || d.bus === 'boss') duck(len);
  }
  function duck(sec) {   // basics -4 dB for the length of the skill / boss sound
    var tn = now(), until = tn + sec * 1000, t = ctx.currentTime; if (until <= duckUntil) return;
    if (duckUntil < tn) { G.duck.gain.cancelScheduledValues(t); G.duck.gain.setTargetAtTime(dbl(DUCK_DB), t, 0.015); DUCKS.push([Math.round(tn), Math.round(until)]); }
    else if (DUCKS.length) DUCKS[DUCKS.length - 1][1] = Math.round(until);
    duckUntil = until; G.duck.gain.setTargetAtTime(1, t + sec, 0.05);
  }

  /* game-clock scheduling (boss contacts are in game ms: hit-stops, the band's slow motion and 2x follow the game) */
  var paused = false, stCache = null;
  function st() { try { return window.SLICE && SLICE.state ? SLICE.state() : null; } catch (e) { return null; } }
  function speed() { return stCache ? stCache.speed : 1; }
  function gms() { return stCache ? stCache.t * 1000 : 0; }
  function later(ms, fn) { pend.push({ at: gms() + ms, fn: fn }); }
  function tick() {
    try { stCache = st(); var g = gms(); for (var i = 0; i < pend.length; i++) if (pend[i].at <= g) { var p = pend.splice(i--, 1)[0]; try { p.fn(); } catch (e) { } } } catch (e) { }
    requestAnimationFrame(tick);
  }

  /* the fight's events -> sounds */
  function hook() {
    if (!window.SLICE || !SLICE.on) return setTimeout(hook, 100);
    var on = function (n, f) { SLICE.on(n, function (d) { if (!ctx) return; try { stCache = st() || stCache; f(d || {}); } catch (e) { } }); };
    on('hit', function (d) { if (d.by === 'captain') play(d.crit ? 'crit' : 'cutlass'); });
    on('crew_shot', function (d) { if (d.range === 'GUN') play('gun'); });
    on('hurt', function (d) { if (d.by && d.by !== 'warden') play('enemyhit'); });
    on('kill', function (d) { if (d.finisher) play('fincut'); if (!(stCache && stCache.boss)) play('enemydeath'); });
    on('heal', function () { play('heal'); });
    on('coin', function () { play('coin'); });
    on('cleared', function () { if (!(stCache && stCache.boss)) play('cleared'); });
    on('levelup', function () { play('levelup'); });
    on('defeat', function () { play('defeat'); });
    on('band', function (d) { if (d.short) play('band', { db: -6, fadeAt: d.dur / 1000 }); else play('band', { rate: Math.max(0.75, Math.min(1.25, 420 / d.dur)), fadeAt: d.dur / 1000 + 0.04 }); });
    on('card', function (d) { var c = stCache && stCache.cards[d.i]; play(SIG[c && c.key] || 'sig_keel'); });
    on('boss_land', function () { play('boss_land'); });
    on('boss_move', function (d) { var c0 = (d.contacts || [0])[0];
      if (d.move === 'swing') later(Math.max(0, c0 - 450), function () { play('boss_swing'); });
      else if (d.move === 'throw') { later(Math.max(0, c0 - 300), function () { play('boss_chainthrow'); }); later(c0 + 60, function () { play('boss_yank'); }); }
      else if (d.move === 'reach') { later(Math.max(0, c0 - 260), function () { play('boss_chainthrow'); }); later(c0 + 80, function () { play('boss_drag'); }); }
      else if (d.move === 'slam') { var s0 = c0 - 1000; if (s0 >= 0) later(s0, function () { play('boss_slamcharge'); }); else play('boss_slamcharge', { at: -s0 / 1000 }); } });   // the 1.0 s rise ends on the contact
    on('boss_contact', function (d) { if (d.i !== 0) return; play(d.move === 'slam' ? 'boss_slamimpact' : 'boss_impact'); });
    on('boss_stage', function (d) { play(d.stage >= 2 ? 'boss_roar3' : 'boss_roar2'); });
    on('thunder', function (d) { play(d.near ? 'thunder_near' : 'thunder_far'); });
    on('boss_death', function (d) { if (d.kind === 'death2') later(950, function () { play('death_splash'); }); else { play('death_cut'); later(360, function () { play('death_pieces'); }); } });
    on('pause', function (d) { paused = !!d.on; try { if (paused) ctx.suspend(); else ctx.resume(); } catch (e) { } });
  }
  hook();

  /* brief 080: slice.js has no 'dodge' or 'counter' event (only its log has them: {e:'fb', v:'dodge'|'counter'}), so the log is read 10 times a second.
     The log is a copy of the same entry objects, so the last one seen is found again by identity. */
  var lastLog = null, lastLogT = -1;
  setInterval(function () {
    if (!ctx || !window.SLICE || !SLICE.log) return; var L; try { L = SLICE.log(); } catch (e) { return; }
    var i = lastLog ? L.lastIndexOf(lastLog) : -1, from = i >= 0 ? i + 1 : 0;
    if (i < 0 && lastLog) { from = L.length; for (var k = L.length - 1; k >= 0 && L[k].t > lastLogT; k--) from = k; }
    for (var j = from; j < L.length; j++) { var e = L[j]; if (e.e === 'fb' && (e.v === 'dodge' || e.v === 'counter')) { stCache = st() || stCache; play(e.v); } }
    if (L.length) { lastLog = L[L.length - 1]; lastLogT = lastLog.t; }
  }, 100);
  /* button click: any element with a pointer cursor (the HUD's buttons and cards), not the canvas */
  window.addEventListener('pointerdown', function (ev) { try { var el = ev.target; if (!el || el.tagName === 'CANVAS') return; for (var n = 0; el && n < 4; n++, el = el.parentElement) { if (getComputedStyle(el).cursor === 'pointer') { setTimeout(function () { play('click'); }, 0); return; } } } catch (e) { } }, true);   // capture: the HUD may stop the event

  window.SOUND = {
    DEF: DEF, BUS_DB: BUS_DB, DUCK_DB: DUCK_DB, build: build, vol: vol,
    log: function () { return LOGV.slice(); }, ducks: function () { return DUCKS.slice(); }, stats: function () { return JSON.parse(JSON.stringify(STATS)); },
    state: function () { return ctx ? ctx.state : 'none'; }, voices: function () { return voices.length; }, loaded: function () { return Object.keys(BUF).length + '/' + NAMES.length; },
    play: play, ceilCurve: ceilCurve
  };
})();
