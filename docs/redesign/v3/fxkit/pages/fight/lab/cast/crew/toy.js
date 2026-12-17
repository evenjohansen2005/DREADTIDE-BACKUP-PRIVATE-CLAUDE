/* THE CREW FIGHTS IN A ROW (brief 029, staging "crew"). 90 seconds of the fight with the fishing recipe inside it.
   The hero and three crew-mates stand in a row on the left, each facing their own lane; four kills can pop at once.
   Every kill can drop: the rarity colour shows first (a beam), the drop flies into the chest top right, the chest bulges;
   at the stage end the chest bursts into a row of reveals (colour, then the thing, then the second luck).
   One 422 x 195 art buffer (phone 844 x 390 at 2x), drawn whole-pixel. Game clock per lane (hit-stops), a world clock T.
   window.TOY = { ready, state(), pause(on), advance(ms), speed(x), targets(), words(), test: { jump(ms) } } */
(function () {
  'use strict';
  var W = 422, H = 195;
  /* ============================================================ KNOBS: every number in one place */
  var KN = {
    foeHp: 3, period: [520, 560, 540, 500], shotSpeed: 470, slide: 420, respawn: 110,   // per lane: sorrel, oro, brakka, hero
    stageKills: 30, coinsPerKill: 3, coinVal: 7,
    dropGap: [8000, 12000], firstDrop: 4500, dropW: [30, 30, 22, 12, 6], luckChance: 0.3,
    mythicAt: 45000, rollAt: 40000, bossAt: 60000, raidAt: 80000, raidEvery: 1800000,
    variantEvery: 11,
    cd: { style: 6000, weapon: 9000, fruit: 13000, ult: 25000 }, cd0: { style: 3000, weapon: 7000, fruit: 0, ult: 20000 },
    sigRate: [1 / 11000, 1 / 9500, 1 / 12500], sig0: [0.5, 0.25, 0.05], sigKill: 0.03, sigTap: 0.14,
    bossHp: 15000, bossHit: 45, bossSwing: 2800, bossPower: [1180, 1000],
    kingHp: 26000, kingHit: 55, chainGap: 300, chainWindow: 1400, chainCut: 7000, others: 5,
    dmg: { style: 420, weapon: 880, fruit: 1500, ult: 9999, sig: 520, tap: 140 },
    autoWait: 900,               // a ready skill waits this long (gold, blinking) for a tap before it fires by itself
    vol: 0.3
  };
  var RAR = [
    { n: 'common', c: '#C3CBD8', d: '#5E6678', l: '#FFFFFF', snd: 'reveal_low' },
    { n: 'uncommon', c: '#50D76E', d: '#1E7A3A', l: '#C8FFD0', snd: 'reveal_low' },
    { n: 'rare', c: '#3C96FF', d: '#1A4C9A', l: '#C8E4FF', snd: 'reveal_rare' },
    { n: 'epic', c: '#AF5AFF', d: '#5A2A9A', l: '#E8D0FF', snd: 'reveal_epic' },
    { n: 'legendary', c: '#FFB428', d: '#9A5A10', l: '#FFF0B0', snd: 'reveal_legend' },
    { n: 'mythical', c: '#FF3C6E', d: '#8A1030', l: '#FFD0DC', snd: 'reveal_mythic' }
  ];
  var LUCK = { golden: { c: '#FFD23C', l: '#FFF6C0' }, shiny: { c: '#7FF4FF', l: '#FFFFFF' }, giant: { c: '#FF9A3C', l: '#FFE0B0' } };
  var COL = { ink: '#140C1C', paper: '#EFE4CA', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', pale: '#FFF4D8', violet: '#B06CFF', violetL: '#E0C8FF', green: '#7CF29A', greenD: '#2A8A4A', steam: '#E6EEF4', smoke: '#5A5068', dust: '#C9A87C', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34' };
  // the row: back (top) to front (bottom). ax = where the mate stands, fx = where the lane's foe stops. Zig-zag so no two bodies share space.
  var LANES = [
    { who: 'sorrel', y: 91, ax: 46, fx: 286, trail: '#7CF29A', atk: 'cast', shot: 'hex', sig: 'HEX!', sigCol: '#7CF29A' },
    { who: 'oro', y: 114, ax: 112, fx: 228, trail: '#FF8A2C', atk: 'palm', shot: 'powder', sig: 'POWDER PALM!', sigCol: '#FF8A2C' },
    { who: 'brakka', y: 137, ax: 46, fx: 286, trail: '#E6EEF4', atk: 'attack', shot: 'steam', sig: 'BOILER DROP!', sigCol: '#E6EEF4' },
    { who: 'hero', y: 160, ax: 112, fx: 228, trail: '#5FD4FF', atk: 'flurry', shot: 'crescent' }
  ];
  var FOES = ['recruit', 'cadet', 'fencer'];
  var SKILLS = ['style', 'weapon', 'fruit', 'ult'];
  var SHOUT = { style: 'GALE RUSH!', weapon: 'TIDE CUT!', fruit: 'MAGMA ERUPTION!', ult: 'TIDE BREAKER!' };
  var ICX = [300, 324, 348, 372], ICY = 152, IS = 22;
  var CHEST = { x: 362, y: 31 }, COUNTER = { x: 104, y: 22 }, BOOK = { x: 30, y: 160 }, CLOCK = { x: 30, y: 21 };

  /* ============================================================ helpers */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function dith(lv, x, y) { if (lv >= 1) return true; if (lv <= 0) return false; if (lv >= 0.75) return ((x + 2 * y) & 3) !== 0; if (lv >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  var c;   // the art buffer's context
  function px(x, y, w, h) { c.fillRect(R(x), R(y), w || 1, h || 1); }
  function dpx(x, y, lv, s) { x = R(x); y = R(y); if (dith(lv, x, y)) c.fillRect(x, y, s || 1, s || 1); }
  function disc(x, y, r, lv, g) { g = g || c; x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); if (lv === undefined || lv >= 1) g.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) g.fillRect(x + dx, y + dy, 1, 1); } }
  function pline(x0, y0, x1, y1, w, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) { var x = R(lerp(x0, x1, i / n)) - o, y = R(lerp(y0, y1, i / n)) - o; if (lv === undefined || dith(lv, x, y)) c.fillRect(x, y, w || 1, w || 1); } }
  function ring(x, y, r, th, sq, lv) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dpx(x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1), lv === undefined ? 1 : lv, th); } }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mixc(a, b, f) { var x = rgb(a), y = rgb(b); return '#' + ((1 << 24) | (R(x[0] + (y[0] - x[0]) * f) << 16) | (R(x[1] + (y[1] - x[1]) * f) << 8) | R(x[2] + (y[2] - x[2]) * f)).toString(16).slice(1); }
  var RNG = rng(2026);
  function rnd(a, b) { return a + (b - a) * RNG(); }

  /* ============================================================ sound: existing files only, quiet */
  var SFX = {}, SROOT = '../../../../../sea/out/sfx/', lastSnd = {}, audioOK = false;
  function snd(n, v, rate) { if (!audioOK || S.silent) return; var now = performance.now(); if (lastSnd[n] && now - lastSnd[n] < 70) return; lastSnd[n] = now; try { var a = new Audio(SROOT + n + '.webm'); a.volume = clamp((v || 0.5) * KN.vol, 0, KN.vol); if (rate) { a.playbackRate = rate; a.preservesPitch = false; } a.play().catch(function () { }); } catch (e) { } }

  /* ============================================================ pixel font: 5x5 letters, 3x5 digits */
  var GL = { A: '.###.#...#######...##...#', B: '####.#...#####.#...#####.', C: '.#####....#....#.....####', D: '####.#...##...##...#####.', E: '######....####.#....#####', F: '######....####.#....#....', G: '.#####....#..###...#.####', H: '#...##...#######...##...#', I: '#####..#....#....#..#####', J: '..###...#....#.#..#..##..', K: '#...##..#.###..#..#.#...#', L: '#....#....#....#....#####', M: '#...###.###.#.##...##...#', N: '#...###..##.#.##..###...#', O: '.###.#...##...##...#.###.', P: '####.#...#####.#....#....', Q: '.###.#...##.#.##..#..##.#', R: '####.#...#####.#..#.#...#', S: '.#####.....###.....#####.', T: '#####..#....#....#....#..', U: '#...##...##...##...#.###.', V: '#...##...##...#.#.#...#..', W: '#...##...##.#.###.###...#', X: '#...#.#.#...#...#.#.#...#', Y: '#...#.#.#...#....#....#..', Z: '#####...#...#...#...#####' };
  var DG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', 'x': '000101010101000', ':': '0010', '!': '11101', '-': '000000111000000' };
  function glyph(ch) {   // -> { w, rows: [ [0/1...] x5 ] }
    if (ch === ' ') return { w: 3, on: function () { return false; } };
    if (ch === ':') return { w: 1, on: function (x, y) { return y === 1 || y === 3; } };
    if (ch === '!') return { w: 1, on: function (x, y) { return y !== 3; } };
    if (GL[ch]) { var s = GL[ch].replace(/\s/g, ''); if (s.length < 25) s = (s + '.........................').slice(0, 25); return { w: 5, on: function (x, y) { return s[y * 5 + x] === '#'; } }; }
    var d = DG[ch]; if (d) return { w: 3, on: function (x, y) { return d[y * 3 + x] === '1'; } };
    return { w: 3, on: function () { return false; } };
  }
  var TXC = {};
  function textImg(str, s, col, shade) {
    var key = str + '|' + s + '|' + col + '|' + (shade || ''); if (TXC[key]) return TXC[key];
    var gs = str.split('').map(glyph), w = 0; gs.forEach(function (g, i) { w += g.w + (i ? 1 : 0); });
    var o = Math.max(1, Math.floor(s / 2)), cv = mk(w * s + 2 * o + 1, 5 * s + 2 * o + 1), g = cv.getContext('2d');
    for (var pass = 0; pass < 2; pass++) { var x = o; gs.forEach(function (gl) { for (var yy = 0; yy < 5; yy++) for (var xx = 0; xx < gl.w; xx++) if (gl.on(xx, yy)) {
      if (pass === 0) { g.fillStyle = COL.ink; g.fillRect(x + xx * s - o, o + yy * s - o, s + 2 * o, s + 2 * o + 1); }
      else { g.fillStyle = shade && yy >= 3 ? shade : col; g.fillRect(x + xx * s, o + yy * s, s, s); } } x += (gl.w + 1) * s; }); }
    cv.o = o; TXC[key] = cv; return cv;
  }
  function text(str, x, y, s, col, align, shade) {   // y = top of the letters
    var im = textImg(str, s, col, shade), dx = align === 'l' ? 0 : align === 'r' ? -im.width : -Math.floor(im.width / 2);
    c.drawImage(im, R(x + dx), R(y - im.o)); S.texts.push(str); S.minText = Math.min(S.minText, 5 * s);
    return im.width;
  }

  /* ============================================================ figures: PEOPLE frames cached as canvases */
  var P, SPR = {}, HERO, MATES = {}, FOEH = {}, BOSS, KING, OTHERS = [], CREWS = [];
  function halve(src) {
    var w = src.width / 2, h = src.height / 2, si = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, cv = mk(w, h), g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data, sw = src.width;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var cnt = 0, dark = -1, best = -1, bestN = 0, cols = [], o, k;
      for (k = 0; k < 4; k++) { o = ((2 * y + (k >> 1)) * sw + 2 * x + (k & 1)) * 4; if (si[o + 3] > 100) { cnt++; cols.push(o); if (si[o] + si[o + 1] + si[o + 2] < 140) dark = o; } }
      if (cnt < 2) continue;
      if (dark >= 0) best = dark; else for (var i = 0; i < cols.length; i++) { var n = 0; for (var j = 0; j < cols.length; j++) if (si[cols[i]] === si[cols[j]] && si[cols[i] + 1] === si[cols[j] + 1] && si[cols[i] + 2] === si[cols[j] + 2]) n++; if (n > bestN) { bestN = n; best = cols[i]; } }
      var q = (y * w + x) * 4; d[q] = si[best]; d[q + 1] = si[best + 1]; d[q + 2] = si[best + 2]; d[q + 3] = 255;
    }
    g.putImageData(im, 0, 0); return cv;
  }
  function spr(h, anim, tick, flip, trail, mode) {
    var key = h.id + '|' + h.sz + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (trail || '') + '|' + (mode || ''), s = SPR[key];
    if (s) return s;
    if (mode) {
      var b = spr(h, anim, tick, flip, trail, ''), cv = mk(b.img.width, b.img.height), g = cv.getContext('2d');
      g.drawImage(b.img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = mode; g.fillRect(0, 0, cv.width, cv.height);
      s = { img: cv, fx: b.fx, fy: b.fy };
    } else if (h.sz === 'half') {
      var big = mk(420, 280); P.draw(big.getContext('2d'), h, 210, 260, { size: 'stage', anim: anim, tick: tick, flip: flip }); s = { img: halve(big), fx: 105, fy: 130 };
    } else if (h.sz === 'big') {
      var cb = mk(440, 260); P.draw(cb.getContext('2d'), h, 220, 240, { size: 'stage', anim: anim, tick: tick, flip: flip }); s = { img: cb, fx: 220, fy: 240 };
    } else {
      var cn = mk(140, 110), noW = anim === 'cast' && h.kind === 'avatar'; P.draw(cn.getContext('2d'), h, 70, 96, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || undefined, noWeapon: noW || undefined }); s = { img: cn, fx: 70, fy: 96 };
    }
    SPR[key] = s; return s;
  }
  function fig(h, o) {
    var x = R(o.x), y = R(o.y), s = spr(h, o.anim || 'idle', o.tick || 0, o.flip, o.trail, o.mode), sx = o.sx || 1, sy = o.sy || 1;
    if (o.outline) { var so = spr(h, o.anim || 'idle', o.tick || 0, o.flip, o.trail, o.outline); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { blit(so, x + d[0], y + d[1], sx, sy, o.rot); }); }
    blit(s, x, y, sx, sy, o.rot);
  }
  function blit(s, x, y, sx, sy, rot) {
    if (sx === 1 && sy === 1 && !rot) { c.drawImage(s.img, x - s.fx, y - s.fy); return; }
    c.save(); c.translate(x, y); if (rot) { c.translate(0, -24); c.rotate(rot); c.translate(0, 24); } c.scale(sx, sy); c.drawImage(s.img, -s.fx, -s.fy); c.restore();
  }
  function ticks(h, anim) { return Math.max(1, P.len(h, anim)); }
  function animAt(h, anim, ms, loop) { var n = ticks(h, anim), t = Math.floor(ms / 100); return loop ? ((t % n) + n) % n : clamp(t, 0, n - 1); }

  /* ============================================================ the world */
  var S;
  function fresh() {
    S = {
      T: 0, G: 0, speed: 1, paused: false, silent: false, slows: [], stopT: 0, freezeLanes: false,
      lanes: [], proj: [], fx: [], coins: [], orbs: [], nums: [], acts: [], shakes: [], flashes: [], scars: [],
      mode: 'farm', noSpawn: false, kills: 0, stageKills: 0, stage: 1, coinTotal: 0, coinShown: 0, bump: -9999,
      chest: { items: [], bumpT: -9999, peekT: -9999, open: false }, drops: [0, 0, 0, 0, 0, 0], lucky: 0, nextDrop: KN.firstDrop, dropN: 0, mythicArmed: false, mythicDone: false,
      book: { rar: [0, 0, 0, 0, 0, 0], vari: [0, 0, 0], bumpT: -9999 }, bookFly: [],
      cdEnd: {}, owned: { style: 1, weapon: 1, fruit: 0, ult: 1 }, heroAct: null, heroLast: -9999, queued: null, deny: {}, iconPop: {},
      rollDone: false, rollT: -1, bossWon: false, bossT: -1, raidFired: false, raidWon: false, raidT: -1, raidNext: KN.raidAt,
      boss: null, king: null, chain: 0, chainT: -9999, chainStepT: -9999, cutins: 0, others: [],
      ink: null, log: [], texts: [], minText: 99, spawnN: 0, fps: [], killT: [], wordsMax: 0, clockBump: -9999,
      sky: 0, seaUp: 0, dim: 0
    };
    SKILLS.forEach(function (n) { S.cdEnd[n] = KN.cd0[n]; });
    LANES.forEach(function (d, i) { S.lanes.push({ i: i, d: d, y: d.y, ax: d.ax, fx: d.fx, h: d.who === 'hero' ? HERO : MATES[d.who], g: 0, hold: 0, foe: null, spawnAt: 0, atkNext: 300 + i * 130, atkT: -9999, atkN: 0, busy: false, pose: null, charge: i < 3 ? KN.sig0[i] : 0, tapT: -9999, shift: 0, jumpT: -9999 }); });
  }
  function note(kind, n) { S.log.push({ T: R(S.T), kind: kind, n: n }); if (S.log.length > 6000) S.log.splice(0, 2000); }
  function clockOf(k) { return k === 'T' ? S.T : k === 'G' ? S.G : S.lanes[k].g; }
  function act(o) { o.t0 = clockOf(o.clk); o.a = 0; o.pa = -1; S.acts.push(o); if (o.start) o.start(o); return o; }
  function X(o, b) { return o.pa < b && o.a >= b; }
  function shake(amp, dur) { S.shakes.push({ T0: S.T, amp: amp, dur: dur || amp * 50 + 60 }); }
  function flash(col, dur, a, kind) { S.flashes.push({ T0: S.T, dur: dur, col: col, a: a === undefined ? 0.5 : a, kind: kind || 'tint' }); }
  function slow(f, dur) { S.slows.push({ T0: S.T, dur: dur, f: f }); }
  function fx(o) { o.t0 = o.clk === undefined || o.clk === 'T' ? S.T : clockOf(o.clk); if (o.clk === undefined) o.clk = 'T'; S.fx.push(o); return o; }
  function num(v, x, y, s, col, life) { S.nums.push({ v: String(v), x: x, y: y, s: s || 2, col: col || COL.pale, T0: S.T, life: life || 650 }); }
  function hold(L, ms) { L.hold = Math.max(L.hold, ms); }

  /* ------------------------------------------------------------ foes */
  function spawn(L) {
    S.spawnN++; var id = FOES[(S.spawnN * 7 + L.i * 3) % 3], vari = S.spawnN % KN.variantEvery === 5;
    L.foe = { h: FOEH[id], id: id, ix: FOES.indexOf(id), x: W + 26, y: L.y, st: 'in', t0: L.g, hp: KN.foeHp + (vari ? 2 : 0), max: KN.foeHp + (vari ? 2 : 0), vari: vari, hitT: -9999, kb: 0, locked: false };
    if (vari) note('variant', id);
  }
  function foeX(f, L) { if (f.st === 'in') return lerp(W + 26, L.fx, eo((L.g - f.t0) / KN.slide)); return L.fx + f.kb; }
  function targetable(L) { var f = L.foe; return f && !f.locked && f.hp > 0 && (f.st === 'stand' || foeX(f, L) < W - 30); }
  function hitFoe(L, dmg, o) {
    var f = L.foe; if (!f || f.hp <= 0) return;
    o = o || {}; f.hp -= dmg; f.hitT = L.g; f.hitRT = S.T; f.kbT = L.g; hold(L, o.stop || 33);
    var x = foeX(f, L);
    fx({ k: 'star', clk: L.i, x: x - 6, y: L.y - 30 + rnd(-6, 6), L: o.big ? 9 : 5, col: o.col || COL.pale, life: 160 });
    fx({ k: 'parts', clk: L.i, x: x - 4, y: L.y - 30, n: o.big ? 10 : 4, seed: (RNG() * 1e6) | 0, ang: [-2.6, -0.3], spd: [40, 140], grav: 300, cols: [o.col || COL.pale, COL.pale], size: 1, life: 320 });
    snd('hit', 0.35, 0.9 + L.i * 0.08 + (S.kills % 8) * 0.03);
    if (f.hp <= 0) kill(L, o.style || (f.vari ? 'shatter' : RNG() < 0.3 ? 'split' : 'star'), o);
  }
  function kill(L, style, o) {
    var f = L.foe; if (!f) return; o = o || {}; var x = foeX(f, L);
    L.foe = null; L.spawnAt = L.g + (o.respawn || KN.respawn); hold(L, o.killStop || 50);
    S.kills++; S.stageKills++; S.killT.push(S.T); note('kill', { lane: L.i, style: style, vari: f.vari });
    if (L.i < 3) L.charge = Math.min(1, L.charge + KN.sigKill);
    if (style !== 'none') fx({ k: 'death', clk: L.i, T0w: S.T, style: style, h: f.h, x: x, y: L.y, vari: f.vari, seed: (RNG() * 1e6) | 0, life: style === 'shatter' ? 760 : style === 'split' ? 620 : style === 'launch' ? 1000 : style === 'frog' ? 900 : style === 'squash' ? 520 : 420, vx: o.vx, vy: o.vy });
    var n = KN.coinsPerKill + (f.vari ? 5 : 0); coinBurst(x, L.y - 26, n, f.vari ? 1.6 : 1);
    if (f.vari) { S.book.vari[f.ix] = 1; fx({ k: 'ring', x: x, y: L.y - 26, r0: 3, r1: 26, th: 2, col: COL.violet, col2: COL.violetL, life: 380 }); bookFly(x, L.y - 30, COL.violet); flash(COL.violet, 50, 0.25); shake(2, 160); }
    // THE KILL IS THE CAST: does this one drop?
    var drop = null;
    if (S.mythicArmed && !S.mythicDone && S.mode === 'farm') { S.mythicDone = true; drop = { rar: 5, luck: 'golden' }; }
    else if (S.T >= S.nextDrop) {
      var r = 0, sum = 0, w = KN.dropW, q; for (q = 0; q < w.length; q++) sum += w[q]; q = RNG() * sum; while (q > w[r]) { q -= w[r]; r++; }
      if (f.vari) r = Math.max(1, r);
      drop = { rar: r, luck: RNG() < KN.luckChance ? ['golden', 'shiny', 'giant'][(RNG() * 3) | 0] : null };
      if (S.dropN === 0) drop = { rar: 2, luck: 'golden' };   // the first drop of the game is better than it had any right to be
      S.nextDrop = S.T + rnd(KN.dropGap[0], KN.dropGap[1]);
    }
    if (drop) dropOrb(x, L.y - 28, drop);
  }
  function coinBurst(x, y, n, sp) { for (var i = 0; i < n; i++) S.coins.push({ x: x, y: y, vx: rnd(-50, 60) * (sp || 1), vy: rnd(-150, -80) * (sp || 1), T0: S.T, burst: 260 + i * 25, fly: 420, val: KN.coinVal, spin: (RNG() * 8) | 0 }); }

  /* ------------------------------------------------------------ drops: colour first, into the chest */
  var ITEMS = ['blade', 'gem', 'hat', 'ring', 'compass', 'bottle'];
  function dropOrb(x, y, d) {
    S.dropN++; d.item = d.rar === 5 ? 'crown' : ITEMS[(S.dropN * 5 + d.rar) % ITEMS.length]; d.id = S.dropN;
    note('drop', { rar: d.rar, luck: d.luck });
    var o = { x: x, y: y, d: d, T0: S.T, beam: d.rar >= 2 ? 420 + d.rar * 60 : 160, fly: 620 };
    if (d.rar === 5) {   // the very rare drop STOPS THE SCREEN: paper and ink, one pink thing
      o.beam = 1500; S.ink = { T0: S.T, dur: 1150, x: x, y: y }; S.stopT = S.T + 1150; snd('heartbeat', 0.7, 0.8); snd('reveal_mythic', 0.6, 0.85); shake(3, 900); note('mythicStop');
    } else if (d.rar >= 3) { snd(RAR[d.rar].snd, 0.35, 1.1); shake(1 + d.rar - 3, 160); }
    else snd('ding', 0.3, 1 + d.rar * 0.15);
    S.orbs.push(o);
  }

  /* ------------------------------------------------------------ projectiles */
  function shoot(L, extra) {
    var tgt = laneTarget(L); if (!tgt) return false;
    var x0 = L.ax + L.shift + 14, y0 = L.y - 30;
    S.proj.push({ L: L.i, kind: L.d.shot, x: x0, y: y0, x0: x0, t0: L.g, extra: !!extra, player: false });
    return true;
  }
  function laneTarget(L) {
    if (S.mode === 'boss' && S.boss && !S.boss.dead) return { x: S.boss.x - 22, boss: true };
    if (S.mode === 'raid' && S.king && !S.king.dead) return { x: S.king.x - 70, king: true };
    if (targetable(L)) return { x: foeX(L.foe, L) - 6 };
    return null;
  }
  function stepProj() {
    S.proj = S.proj.filter(function (p) {
      var L = p.L >= 0 ? S.lanes[p.L] : null, g = L ? L.g : S.G, sp = KN.shotSpeed / 1000;
      p.x = p.x0 + (g - p.t0) * sp;
      if (p.king && (!S.king || S.king.dead)) return false;
      if (p.king || (S.mode === 'raid' && S.king && !S.king.dead)) { if (p.x >= S.king.x - 70 + (p.dy || 0)) { kingHit(KN.kingHit, p.x, p.y, p.col); return false; } return p.x < W + 20; }
      if (S.mode === 'boss' && S.boss && !S.boss.dead) { if (p.x >= S.boss.x - 22) { bossHit(KN.bossHit, p.x, p.y, L.d.trail); return false; } return true; }
      if (!L) return false;
      var f = L.foe; if (!f || f.locked) return p.x < W + 20;
      if (p.x >= foeX(f, L) - 8) { hitFoe(L, 1, { col: L.d.trail }); return false; }
      return p.x < W + 20;
    });
  }

  /* ------------------------------------------------------------ the lanes' own fight (auto) */
  function stepLanes(d, gs) {
    S.lanes.forEach(function (L) {
      if (S.freezeLanes) return;
      if (L.hold > 0) { L.hold -= d; return; }
      L.g += d * gs;
      var f = L.foe;
      if (!f && !S.noSpawn && S.mode === 'farm' && L.g >= L.spawnAt) spawn(L);
      f = L.foe;
      if (f && f.st === 'in' && L.g - f.t0 >= KN.slide) { f.st = 'stand'; f.standT = L.g; }
      if (f && f.kb) f.kb = Math.max(0, 3 - (L.g - f.kbT) / 40) | 0;
      if (f && f.hitT === L.g) f.kb = 2;
      if (!L.busy && L.g >= L.atkNext && laneTarget(L)) {
        L.atkT = L.g; L.atkN++; L.atkNext = L.g + KN.period[L.i] * (S.mode === 'raid' ? 0.8 : 1);
        L.shotAt = L.g + 110;
      }
      if (L.shotAt && L.g >= L.shotAt) { L.shotAt = 0; shoot(L); }
      if (L.i < 3 && !L.busy) { L.charge = Math.min(1, L.charge + d * gs * KN.sigRate[L.i]); if (L.charge >= 1 && laneTarget(L) && (S.mode !== 'farm' || (L.foe && L.foe.st === 'stand' && !L.foe.locked))) sig(L); }
    });
  }

  /* ============================================================ CREW SIGNATURES: one each, they fire by themselves */
  function sig(L) {
    L.charge = 0; L.busy = true; note('sig', L.d.who);
    var bossy = S.mode !== 'farm', f = bossy ? null : L.foe; if (f) f.locked = true;
    var lastX = L.fx, tx = function () { if (bossy) { if (S.boss) lastX = S.boss.x - 34; else if (S.king) lastX = S.king.x - 86; return lastX; } return foeX(f, L); };
    act({ clk: L.i, kind: 'sig', L: L, end: 900, shoutT: S.T,
      step: function (o) {
        var a = o.a, who = L.d.who, x0 = L.ax + L.shift;
        if (who === 'sorrel') {
          L.pose = a < 520 ? { anim: 'cast', tick: animAt(L.h, 'cast', a) } : null;
          if (X(o, 200)) { fx({ k: 'rings', clk: L.i, x: tx(), y: L.y, col: COL.green, col2: '#D8FFE0', life: 520 }); snd('zap', 0.35, 1.2); }
          if (X(o, 640)) { snd('pop', 0.5, 1.3); fx({ k: 'puff', clk: L.i, x: tx(), y: L.y - 22, col: COL.green, life: 360 }); if (bossy) dealBig(KN.dmg.sig, tx(), L.y - 40, COL.green); else { hold(L, 80); kill(L, 'frog', {}); } }
          if (a >= 700) o.end = a;
        } else if (who === 'oro') {
          var tX = tx() - 20;
          if (a < 120) L.pose = { anim: 'crouch', tick: 0 };
          else if (a < 230) L.pose = { anim: 'dash', tick: 0, x: lerp(x0, tX, eo((a - 120) / 110)) };
          else if (a < 420) L.pose = { anim: 'palm', tick: a < 300 ? 1 : 2, x: tX };
          else if (a < 680) { var u = (a - 420) / 260; L.pose = { anim: u < 0.5 ? 'jump' : 'land', tick: 0, x: lerp(tX, x0, eo(u)), y: L.y - Math.sin(u * Math.PI) * 16 }; }
          else { L.pose = null; o.end = a; }
          if (X(o, 240)) { hold(L, 100); shake(2, 160); snd('hit', 0.5, 0.7); fx({ k: 'star', clk: L.i, x: tX + 16, y: L.y - 30, L: 12, col: COL.orange, life: 260 }); fx({ k: 'ring', clk: L.i, x: tX + 16, y: L.y - 30, r0: 4, r1: 24, th: 3, col: COL.orange, col2: COL.fire, life: 320 });
            if (bossy) dealBig(KN.dmg.sig, tX + 18, L.y - 44, COL.orange); else kill(L, 'launch', { vx: 260, vy: -210 }); }
        } else {   // brakka: drops from the sky
          var tB = tx() - 6;
          if (a < 150) L.pose = { anim: 'crouch', tick: a < 80 ? 0 : 1 };
          else if (a < 450) { var v = (a - 150) / 300; L.pose = { anim: v < 0.55 ? 'jump' : 'fall', tick: 0, x: lerp(x0, tB, v), y: L.y - Math.sin(Math.min(1, v * 1.1) * Math.PI) * 72 - (v > 0.9 ? 0 : 0) }; }
          else if (a < 560) L.pose = { anim: 'downslash', tick: a < 480 ? 1 : 2, x: tB };
          else if (a < 820) { var w2 = (a - 560) / 260; L.pose = { anim: w2 < 0.5 ? 'jump' : 'land', tick: 0, x: lerp(tB, x0, eo(w2)), y: L.y - Math.sin(w2 * Math.PI) * 14 }; }
          else { L.pose = null; o.end = a; }
          if (X(o, 470)) { hold(L, 90); shake(3, 220); snd('hit', 0.55, 0.6); fx({ k: 'ring', clk: L.i, x: tB + 8, y: L.y - 2, r0: 4, r1: 34, th: 3, sq: 0.3, col: COL.steam, col2: '#9FB0C0', life: 420 }); fx({ k: 'steam', clk: L.i, x: tB + 8, y: L.y - 4, seed: (RNG() * 1e6) | 0, life: 620 }); S.scars.push({ x: tB + 8, y: L.y, T0: S.T, kind: 'crack' });
            if (bossy) dealBig(KN.dmg.sig, tB + 10, L.y - 50, COL.steam); else kill(L, 'squash', {}); }
        }
      },
      draw: function (o) { var age = S.T - o.shoutT; if (age < 800) { var x0 = L.ax + L.shift; text(L.d.sig, x0 + 24, Math.max(44, L.y - 66) - (age < 80 ? R((80 - age) / 10) : 0), 2, L.d.sigCol, 'l'); } },
      fin: function () { L.busy = false; L.pose = null; L.atkNext = L.g + 200; }
    });
  }
  function dealBig(v, x, y, col) { if (S.mode === 'boss') bossHit(v, x, y, col, true); else if (S.mode === 'raid') kingHit(v, x, y, col, true); }

  /* ============================================================ HERO SKILLS: the big ones */
  function ready(n) { return S.owned[n] && S.G >= S.cdEnd[n]; }
  function canBig() { if (S.mode !== 'farm') return true; var n = 0; S.lanes.forEach(function (L) { if (L.foe && !L.foe.locked && L.foe.st === 'stand') n++; }); return n >= 3; }
  function heroBrain() {
    if (S.heroAct || S.T - S.heroLast < 450 || S.freezeLanes || busyCeremony() || busyCut()) return;
    if (S.mode !== 'farm' && S.mode !== 'boss' && S.mode !== 'raid') return;
    var L = S.lanes[3], order = S.queued ? [S.queued] : ['ult', 'fruit', 'weapon', 'style'];
    for (var i = 0; i < order.length; i++) {
      var n = order[i]; if (!ready(n)) continue;
      if (!S.queued && S.G < S.cdEnd[n] + KN.autoWait) continue;
      if ((n === 'ult' || n === 'fruit') && !canBig()) continue;
      if (n === 'ult' && S.mode === 'boss' && S.boss && S.boss.hp > KN.dmg.ult) continue;
      if ((n === 'style' || n === 'weapon') && S.mode === 'farm' && !(L.foe && L.foe.st === 'stand' && !L.foe.locked && !L.busy)) continue;
      if (L.busy && S.mode === 'farm' && n !== 'ult' && n !== 'fruit') continue;
      fire(n); return;
    }
  }
  function busyCeremony() { for (var i = 0; i < S.acts.length; i++) if (S.acts[i].ceremony) return true; return false; }
  function fire(n) {
    S.queued = null; S.cdEnd[n] = S.G + 1e9; S.iconPop[n] = S.T; note('skill', n);
    ({ style: skStyle, weapon: skWeapon, fruit: skFruit, ult: skUlt })[n]();
  }
  function heroDone(n) { S.heroAct = null; S.heroLast = S.T; S.cdEnd[n] = S.G + KN.cd[n]; var L = S.lanes[3]; L.busy = false; L.pose = null; L.atkNext = L.g + 150; S.freezeLanes = false; }
  function tgtX(L) { if (S.boss) return S.boss.x - 30; if (S.king) return S.king.x - 84; return L.foe ? foeX(L.foe, L) : L.fx; }

  function skStyle() {   // GALE RUSH: common, his lane only
    var L = S.lanes[3], f = S.mode === 'farm' ? L.foe : null; if (f) f.locked = true; L.busy = true;
    S.heroAct = act({ clk: 3, kind: 'style', end: 640, shoutT: S.T,
      step: function (o) {
        var a = o.a, x0 = L.ax + L.shift, tX = tgtX(L) - 16;
        if (a < 70) L.pose = { anim: 'crouch', tick: 0 };
        else if (a < 150) L.pose = { anim: 'dash', tick: 0, x: lerp(x0, tX, eo((a - 70) / 80)) };
        else if (a < 260) L.pose = { anim: 'flurry_c', tick: a < 190 ? 0 : 1, x: tX };
        else if (a < 420) L.pose = { anim: 'flurry_a', tick: a < 300 ? 0 : 1, x: tX };
        else { var u = (a - 420) / 220; L.pose = { anim: u < 0.5 ? 'jump' : 'land', tick: 0, x: lerp(tX, x0, eo(u)), y: L.y - Math.sin(u * Math.PI) * 14 }; }
        if (X(o, 70)) snd('cast', 0.3, 1.4);
        if (X(o, 190)) { hold(L, 40); fx({ k: 'arc', clk: 3, x: tX + 14, y: L.y - 30, r: 14, a0: -0.6, a1: 1.1, th: 3, life: 180 }); if (f) { f.hitT = L.g; snd('hit', 0.45, 1.2); } else dealBig(KN.dmg.style / 2, tX + 20, L.y - 50, COL.cyan); }
        if (X(o, 300)) { hold(L, 60); shake(2, 140); fx({ k: 'arc', clk: 3, x: tX + 14, y: L.y - 34, r: 16, a0: 1.2, a1: -1.4, th: 3, life: 200 });
          if (f) { L.foe = f; f.hp = 0; num(KN.dmg.style, tX + 24, L.y - 64, 2, COL.cyanL); kill(L, 'star', { vx: 1 }); } else dealBig(KN.dmg.style / 2, tX + 20, L.y - 56, COL.cyan); }
      },
      draw: function (o) { var age = S.T - o.shoutT; if (age < 800) text(SHOUT.style, 200, 167, 2, COL.cyan, 'c'); },
      fin: function () { heroDone('style'); }
    });
  }
  function skWeapon() {   // TIDE CUT: rare, his lane and the next one up; marks on the deck
    var L = S.lanes[3], L2 = S.lanes[2], farm = S.mode === 'farm', f = farm ? L.foe : null, f2 = farm && L2.foe && !L2.foe.locked && L2.foe.st === 'stand' ? L2.foe : null;
    if (f) f.locked = true; if (f2) f2.locked = true; L.busy = true;
    S.heroAct = act({ clk: 3, kind: 'weapon', end: 880, shoutT: S.T,
      step: function (o) {
        var a = o.a, x0 = L.ax + L.shift, tX = tgtX(L) + 34;
        if (a < 180) L.pose = { anim: 'crouch', tick: a < 100 ? 0 : 1 };
        else if (a < 250) L.pose = { anim: 'dash', tick: 0, x: lerp(x0, tX, eo((a - 180) / 70)) };
        else if (a < 620) L.pose = { anim: 'flurry_c', tick: 1, x: tX };
        else { var u = (a - 620) / 240; L.pose = { anim: u < 0.5 ? 'jump' : 'land', tick: 0, x: lerp(tX, x0, eo(u)), y: L.y - Math.sin(u * Math.PI) * 18 }; }
        if (X(o, 100)) fx({ k: 'glint', x: x0 + 18, y: L.y - 40, life: 160 });
        if (X(o, 180)) { snd('cast', 0.35, 1.1); fx({ k: 'speed', x0: x0, x1: tX + 10, y0: L.y - 48, y1: L.y - 6, n: 10, seed: 3, life: 220, col: COL.cyanL }); }
        for (var k = 0; k < 6; k++) if (X(o, 330 + k * 32)) {
          var tf = (k & 1) && f2 ? 2 : 3, LL = S.lanes[tf], cx = farm ? (tf === 3 ? foeX(f, L) : foeX(f2, L2)) : tgtX(L), cy = LL.y - 30 + (k % 3 - 1) * 8, dd = 12;
          fx({ k: 'line', x0: cx - dd, y0: cy - dd * (k & 2 ? 1 : -1), x1: cx + dd, y1: cy + dd * (k & 2 ? 1 : -1), w: 2, life: 260 }); snd('hit', 0.3, 1.3 + k * 0.05);
          if (farm) { (tf === 3 ? f : f2).hitT = LL.g; }
        }
        if (X(o, 522)) { shake(3, 200); flash('#FFFFFF', 40, 0.35); hold(L, 130); hold(L2, 130);
          S.scars.push({ x: farm ? foeX(f, L) : tgtX(L), y: L.y, T0: S.T, kind: 'x' });
          if (farm) { L.foe = f; f.hp = 0; kill(L, 'split', {}); num(KN.dmg.weapon, tX - 20, L.y - 70, 2, COL.cyanL); if (f2) { S.scars.push({ x: foeX(f2, L2), y: L2.y, T0: S.T, kind: 'x' }); L2.foe = f2; f2.hp = 0; kill(L2, 'split', {}); } }
          else dealBig(KN.dmg.weapon, tgtX(L) + 10, L.y - 70, COL.cyanL); }
      },
      draw: function (o) { var age = S.T - o.shoutT; if (age < 850) text(SHOUT.weapon, 200, 167, 2, COL.cyanL, 'c'); },
      fin: function () { heroDone('weapon'); }
    });
  }
  function laneFoes() { return S.lanes.map(function (L) { return L.foe && !L.foe.locked && L.foe.st === 'stand' ? L.foe : null; }); }
  function skFruit() {   // MAGMA ERUPTION: the rolled fruit; legendary: every lane, the scene goes amber
    var L = S.lanes[3], farm = S.mode === 'farm', fs = farm ? laneFoes() : [null, null, null, null];
    fs.forEach(function (f) { if (f) f.locked = true; }); L.busy = true; S.freezeLanes = true;
    S.heroAct = act({ clk: 'G', kind: 'fruit', end: 1150, shoutT: S.T, layer: 'over',
      step: function (o) {
        var a = o.a;
        L.pose = a < 260 ? { anim: 'palm', tick: 0 } : a < 900 ? { anim: 'palm', tick: a < 340 ? 1 : 2 } : null;
        if (X(o, 1)) { snd('luck_on', 0.4, 0.8); fx({ k: 'gather', x: L.ax + 20, y: L.y - 34, r: 26, n: 14, seed: 5, life: 280, cols: [COL.pale, COL.fire, COL.orange] }); }
        for (var k = 0; k < 4; k++) if (X(o, 300 + k * 70)) {
          var LL = S.lanes[k], xx = farm ? (fs[k] ? foeX(fs[k], LL) : LL.fx) : tgtX(LL) + 14, base = LL.y;
          fx({ k: 'pillar', x: xx, base: base, w: 5 + k * 2, h: 46 + k * 12, seed: k * 9 + 1, life: 520 }); shake(2 + k, 180); snd('hit', 0.5, 0.7 - k * 0.05);
          S.scars.push({ x: xx, y: base, T0: S.T, kind: 'scorch' });
          if (farm && fs[k]) { LL.foe = fs[k]; fs[k].hp = 0; kill(LL, 'shatter', {}); }
          else if (!farm && k === 3) dealBig(KN.dmg.fruit, xx, LL.y - 80, COL.fire);
        }
        if (X(o, 510)) { flash('#FFC46A', 45, 1, 'invert'); if (farm) num(KN.dmg.fruit, 211, 66, 3, COL.fire, 800); }
      },
      draw: function (o) { var a = o.a, lv = a < 260 ? a / 520 : a < 800 ? 0.5 : 0.5 * (1 - (a - 800) / 350); tint('#FF8A2C', lv * 0.5); var age = S.T - o.shoutT; if (age < 1000) text(SHOUT.fruit, 211, 46 + (age < 70 ? -4 : 0), 3, COL.fire, 'c', COL.orange); },
      fin: function () { heroDone('fruit'); }
    });
  }
  function skUlt() {   // TIDE BREAKER: the screen is his. Cut-in, the sea rises, a wave carries him through every lane, 9999
    var L = S.lanes[3], farm = S.mode === 'farm', fs = farm ? laneFoes() : null;
    if (fs) fs.forEach(function (f) { if (f) f.locked = true; }); L.busy = true; S.freezeLanes = true;
    var pts = [3, 2, 1, 0].map(function (k) { var LL = S.lanes[k]; return { k: k, x: farm ? (fs[k] ? foeX(fs[k], LL) : LL.fx) : tgtX(LL) + 20, y: LL.y }; });
    S.heroAct = act({ clk: 'G', kind: 'ult', end: 2260, shoutT: S.T, layer: 'over',
      step: function (o) {
        var a = o.a, x0 = L.ax + L.shift;
        if (a < 150) L.pose = { anim: 'crouch', tick: 0 };
        else if (a < 1000) L.pose = { anim: 'crouch', tick: 1 };
        else if (a < 1450) { var u = (a - 1000) / 450, seg = Math.min(3, Math.floor(u * 4)), su = u * 4 - seg, p0 = seg === 0 ? { x: x0, y: L.y } : pts[seg - 1], p1 = pts[seg]; L.pose = { anim: ['flurry_a', 'flurry_b', 'flurry_c', 'dash'][seg], tick: su < 0.5 ? 0 : 1, x: lerp(p0.x - 14, p1.x - 14, eo(su)), y: lerp(p0.y, p1.y, eo(su)) - 4 }; }
        else if (a < 1800) L.pose = { anim: 'flurry_c', tick: 1, x: pts[3].x - 14, y: pts[3].y - 6 };
        else { var w = (a - 1800) / 440; L.pose = { anim: w < 0.6 ? 'jump' : 'land', tick: 0, x: lerp(pts[3].x - 14, x0, eo(w)), y: lerp(pts[3].y, L.y, eo(w)) - Math.sin(w * Math.PI) * 30 }; }
        if (X(o, 1)) { snd('luck_on', 0.45, 1.2); fx({ k: 'gather', x: x0 + 14, y: L.y - 34, r: 30, n: 16, seed: 9, life: 150, cols: [COL.pale, COL.cyanL, COL.cyan] }); }
        if (X(o, 150)) { snd('fanfare', 0.4, 1.1); note('cutin'); }
        if (X(o, 790)) snd('splash', 0.5, 0.9);
        for (var k = 0; k < 4; k++) if (X(o, 1000 + k * 112 + 60)) { var p = pts[k]; flash('#FFFFFF', 17, 0.6); shake(2, 100); snd('hit', 0.5, 1 + k * 0.1); fx({ k: 'arc', x: p.x - 2, y: p.y - 30, r: 16, a0: k & 1 ? 1.2 : -1.2, a1: k & 1 ? -1.4 : 1.4, th: 3, life: 220 }); if (farm && fs[p.k]) fs[p.k].hitT = S.lanes[p.k].g; }
        if (X(o, 1450)) { flash('#FFFFFF', 66, 1, 'invert'); shake(6, 420); snd('thunder', 0.5, 1.2);
          pts.forEach(function (p) { fx({ k: 'pillar', x: p.x, base: p.y, w: 9, h: 90, seed: p.k * 3 + 2, life: 520, pal: [['#1A4C9A', 1], ['#3C96FF', 0.8], ['#7FD4FF', 0.55], ['#FFFFFF', 0.28]] }); var LL = S.lanes[p.k]; if (farm && fs[p.k]) { LL.foe = fs[p.k]; fs[p.k].hp = 0; kill(LL, 'shatter', {}); } });
          if (!farm) { if (S.boss) bossHit(KN.dmg.ult, S.boss.x, 80, COL.cyanL, false); else kingHit(KN.dmg.ult, S.king.x - 70, 80, COL.cyanL, false); } }
      },
      draw: function (o) {
        var a = o.a;
        if (a >= 790 && a < 2000) { var lvl = a < 1000 ? eo((a - 790) / 210) : a < 1700 ? 1 : 1 - (a - 1700) / 300; water(lvl); }
        if (a >= 150 && a < 790) cutin(a - 150);
        if (a >= 1450 && a < 1450 + 900) { var cu = clamp((a - 1450) / 260, 0, 1), v = farm ? R(lerp(1000, 9999, cu)) : KN.dmg.ult; text(String(farm ? v : v), 211, 34 - (a < 1480 ? 4 : 0), 4, COL.pale, 'c', COL.cyan); }
      },
      fin: function () { heroDone('ult'); }
    });
  }
  function water(lvl) {
    var top = R(lerp(H, 96, lvl)); if (top >= H) return;
    c.fillStyle = '#1A4C9A'; c.globalAlpha = 0.55; c.fillRect(0, top + 3, W, H - top); c.globalAlpha = 1;
    c.fillStyle = '#7FD4FF'; for (var x = 0; x < W; x += 2) { var yy = top + R(Math.sin(x * 0.09 + S.T * 0.012) * 2); c.fillRect(x, yy, 2, 2); }
    c.fillStyle = '#FFFFFF'; for (x = (S.T * 0.08 | 0) % 24; x < W; x += 24) c.fillRect(x, top + R(Math.sin(x * 0.09 + S.T * 0.012) * 2) - 1, 6, 1);
  }
  function cutin(age) {
    var ix = age < 90 ? lerp(-W, 0, eo(age / 90)) : age > 560 ? lerp(0, W, ei((age - 560) / 80)) : 0, y0 = 58, h = 62; ix = R(ix);
    c.fillStyle = COL.ink; c.fillRect(ix, y0 - 3, W, h + 6); c.fillStyle = '#0E2A5A'; c.fillRect(ix, y0, W, h);
    c.fillStyle = '#1E4E8A'; for (var i = 0; i < 12; i++) { var sx = ((i * 47 + age * 0.9) % (W + 80)) - 40; c.fillRect(R(ix + sx), y0 + 4 + (i * 13) % (h - 8), 28 + (i * 11) % 30, 2); }
    c.fillStyle = COL.cyan; c.fillRect(ix, y0, W, 1); c.fillRect(ix, y0 + h - 1, W, 1);
    var bx = ix + 40 + R(age < 120 ? (1 - eo(age / 120)) * -24 : 0);
    c.save(); c.beginPath(); c.rect(bx - 2, y0 + 2, 60, h - 4); c.clip(); P.draw(c, HERO, bx, y0 + 1, { size: 'bust', k: 2 }); c.restore();
    var sc = age > 90 && age < 150 ? 4 : 3; text(SHOUT.ult, ix + 250, y0 + 24 - (sc - 3) * 3, sc, COL.pale, 'c', COL.cyan);
  }
  function tint(col, a) { if (a <= 0.01) return; c.fillStyle = col; c.globalAlpha = clamp(a, 0, 1); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }

  /* ============================================================ THE CHEST: drops go in, it bulges, it bursts into a row of reveals */
  function chestOpen(reason) {
    var items = S.chest.items.slice(); S.chest.items = []; S.stageKills = 0; S.stage++;
    if (!items.length) { coinBurst(CHEST.x, CHEST.y + 10, 6, 1); note('chestEmpty'); return; }
    items.sort(function (p, q) { return p.rar - q.rar || (p.luck ? 1 : 0) - (q.luck ? 1 : 0); });
    note('chestOpen', { n: items.length, why: reason });
    var n = items.length, gap = Math.min(52, 300 / n), beats = [], t = 640;
    items.forEach(function (it, i) {
      var myth = it.rar === 5, col = myth ? 1500 : it.rar >= 3 ? 330 : it.rar === 2 ? 240 : 140, luck = it.luck ? 720 : 0, neutral = !it.luck && it.rar >= 2 && (it.id % 2 === 0) ? 300 : 0, mx = myth ? 900 : 0;
      beats.push({ it: it, sx: R(211 + (i - (n - 1) / 2) * gap), sy: 96, t0: t, tc: col, tl: luck, tn: neutral, mx: mx, end: t + col + 260 + luck + neutral + mx });
      t += col + 260 + luck + neutral + mx + 60;
    });
    var flyT = t + 380, END = flyT + 560;
    S.chest.open = true; slow(0.3, END + 200);
    act({ clk: 'T', kind: 'reveal', ceremony: true, end: END, beats: beats, layer: 'top', skipTo: 0,
      step: function (o) {
        var a = o.a;
        if (X(o, 1)) { snd('unlock', 0.5, 1); }
        if (X(o, 260)) { snd('coins', 0.5, 1); shake(3, 200); flash('#FFF0A0', 60, 0.35); coinBurst(211, 40, 8, 1.4); }
        beats.forEach(function (b) {
          var it = b.it, R0 = RAR[it.rar];
          if (X(o, b.t0)) { snd(it.rar >= 2 ? 'luck_on' : 'ding', 0.35, 0.8 + it.rar * 0.1); if (it.rar === 5) { note('mythicReveal'); snd('heartbeat', 0.6, 0.9); } }
          if (X(o, b.t0 + b.tc)) { snd(R0.snd, 0.55, 1); shake(it.rar >= 3 ? it.rar - 1 : 1, 160); if (it.rar >= 4) flash(R0.c, 60, 0.3); S.drops[it.rar]++; S.book.rar[it.rar] = 1; note('reveal', { rar: it.rar }); if (it.rar === 5) { slow(0.2, 600); shake(6, 500); snd('glory', 0.5, 1); } }
          if (b.tn && X(o, b.t0 + b.tc + 260)) snd('reel', 0.25, 1.6);
          if (b.tn && X(o, b.t0 + b.tc + 260 + b.tn - 20)) { snd('plop', 0.4, 0.7); }
          if (b.tl && X(o, b.t0 + b.tc + 260)) snd('heartbeat', 0.5, 1.3);
          if (b.tl && X(o, b.t0 + b.tc + 260 + 480)) { var Lk = LUCK[it.luck]; snd('luck_on', 0.55, 1.18); snd('perfect', 0.4, 1); flash(Lk.c, 70, 0.3); shake(4, 220); S.lucky++; note('luck', it.luck); }
        });
        if (X(o, flyT)) { beats.forEach(function (b) { bookFly(b.sx, b.sy, RAR[b.it.rar].c); }); snd('stash', 0.4, 1); }
      },
      draw: function (o) { drawReveal(o); },
      fin: function () { S.chest.open = false; }
    });
  }
  function drawReveal(o) {
    var a = o.a, beats = o.beats, last = beats[beats.length - 1];
    var lv = a < 200 ? a / 200 : a > last.end + 300 ? Math.max(0, 1 - (a - last.end - 300) / 400) : 1; dimWorld(lv * 0.6);
    // the chest jumps to the middle and bursts
    var cx = 211, cy = 44;
    if (a < 260) { var u = eo(a / 200); drawChest(R(lerp(CHEST.x, cx, u)), R(lerp(CHEST.y, cy, u)), 2, { shake: a > 140 ? ((a / 30) | 0) % 2 * 2 - 1 : 0, glow: bestCol(beats) }); }
    else if (a < last.end + 300) { drawChest(cx, cy, 2, { open: true, glow: bestCol(beats), age: a - 260 }); }
    beats.forEach(function (b) {
      var it = b.it, R0 = RAR[it.rar], fa = a - 260, sx = b.sx, sy = b.sy, myth = it.rar === 5;
      if (fa < 0) return;
      var fl = clamp(fa / 300, 0, 1), x = lerp(cx, sx, eo(fl)), y = lerp(cy, sy, eo(fl)) - Math.sin(fl * Math.PI) * 20;
      if (a >= last.end + 300 + 380) { var q = clamp((a - (last.end + 300 + 380)) / 500, 0, 1); x = lerp(sx, BOOK.x + 8, ei(q)); y = lerp(sy, BOOK.y + 6, ei(q)); if (q >= 1) return; drawItem(it, x, y, q > 0.5 ? 1 : 2, a); return; }
      var t = a - b.t0;
      if (myth && t >= 0) {   // THE MYTHICAL owns the screen: black, the beam and the thing in the middle, huge; then it takes its place in the row
        var mt = t - b.tc - 260 - b.tl, back = clamp((mt - 600) / 300, 0, 1);
        if (t < b.tc + 260 + b.tl + 900) { var cxm = R(lerp(211, sx, eo(back))), cym = R(lerp(92, sy, eo(back))); mythicStage(t, cxm, cym); beam(cxm, cym, R0, clamp(t / b.tc, 0, 1), t);
          if (t < b.tc) { c.fillStyle = R0.c; disc(cxm, cym, 4 + t / 200); c.fillStyle = R0.l; disc(cxm, cym, 2 + t / 500); return; }
          var it3 = t - b.tc, lOn = b.tl && it3 >= 260 + 480, tr3 = 0; if (b.tl && it3 >= 260 && it3 < 740) tr3 = R(Math.sin(it3 * 0.9) * (1 + (it3 - 260) / 160));
          if (lOn) { var lt2 = it3 - 740; if (lt2 < 400) { c.fillStyle = LUCK[it.luck].c; ring(cxm, cym, 20 + lt2 / 6, 3, 1, lt2 > 250 ? 0.5 : 1); } }
          drawItem(it, cxm + tr3, cym, R(lerp(it3 < 90 ? 7 : 6, 3, eo(back))), a, lOn ? it.luck : null); return; }
      }
      if (t < 0) { c.fillStyle = COL.ink; disc(x, y, 4); c.fillStyle = '#3A3048'; disc(x, y, 3); c.fillStyle = '#6A5A78'; px(x - 1, y - 2, 2, 1); return; }   // a closed bead: nobody knows yet
      // 1. COLOUR FIRST: a beam of the rarity rises behind the slot
      var cu = clamp(t / b.tc, 0, 1);
      if (myth && t < b.tc + 900) mythicStage(t, sx, sy);
      beam(sx, sy, R0, cu, t);
      if (t < b.tc) { c.fillStyle = R0.c; disc(x, y, 3 + cu * 2); c.fillStyle = R0.l; disc(x, y, 1 + cu); return; }
      // 2. THE THING
      var it2 = t - b.tc, sc = it2 < 90 ? 1 + (myth ? 3 : 1) * (1 - it2 / 90) : 1, k = myth ? 3 : 2, tr = 0;
      var luckOn = b.tl && it2 >= 260 + 480, Lk = it.luck ? LUCK[it.luck] : null;
      // 3. THE SECOND LUCK: a held breath (the same for a breath that breaks and one that does not), then it breaks into gold, a shine or a giant
      if ((b.tl && it2 >= 260 && it2 < 260 + 480) || (b.tn && it2 >= 260 && it2 < 260 + b.tn)) { var e = (it2 - 260) / (b.tl ? 480 : b.tn); tr = R(Math.sin(it2 * 0.9) * (1 + e * 2)); if (((it2 / 40) | 0) % 3 === 0) { c.fillStyle = COL.pale; px(sx + rnd(-12, 12), sy + rnd(-12, 12)); } }
      if (luckOn && it.luck === 'giant') k = myth ? 5 : 4;
      if (luckOn) { var lt = it2 - 740; if (lt < 300) { c.fillStyle = Lk.c; ring(sx, sy, 6 + lt / 12, 2, 1, lt > 200 ? 0.5 : 1); } }
      drawItem(it, sx + tr, sy, k + (sc > 1.01 ? 1 : 0), a, luckOn ? it.luck : null);
    });
  }
  function bestCol(beats) { var r = 0; beats.forEach(function (b) { r = Math.max(r, b.it.rar); }); return RAR[r].c; }
  function beam(x, y, R0, u, t) {
    var base = 176, full = base - (y - 22), hgt = R(full * eo(u)), top = base - hgt;
    var wid = R(3 + RAR.indexOf(R0) * 1.2); c.fillStyle = R0.d; c.fillRect(R(x - wid - 1), top, wid * 2 + 3, hgt);
    c.fillStyle = R0.c; c.fillRect(R(x - wid), top, wid * 2 + 1, hgt); c.fillStyle = R0.l; c.fillRect(R(x - 1), top, 3, hgt);
    if (u >= 1) { c.fillStyle = R0.c; for (var dq = 0; dq < 3; dq++) dpx(x - wid - 2 - dq * 2, base - 2 - dq, 0.5, 2), dpx(x + wid + 2 + dq * 2, base - 2 - dq, 0.5, 2); }
    if (u >= 1 && RAR.indexOf(R0) >= 2) { c.fillStyle = R0.c; var n = 8, rot = t * 0.002; for (var i = 0; i < n; i++) { var an = rot + i / n * Math.PI * 2, L = 12 + RAR.indexOf(R0) * 2; for (var s = 6; s < L; s += 2) dpx(x + Math.cos(an) * s, y + Math.sin(an) * s, s > L - 4 ? 0.5 : 1); } }
  }
  function mythicStage(t, x, y) {   // the whole screen is the mythical: black, pink cracks of light, the thing alone
    var a = t < 120 ? t / 120 : t > 1900 ? 1 - (t - 1900) / 300 : 1; c.fillStyle = '#05010A'; c.globalAlpha = clamp(a, 0, 1) * 0.92; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    c.fillStyle = '#FF3C6E'; for (var i = 0; i < 16; i++) { var an = i / 16 * Math.PI * 2 + t * 0.0008, L = 40 + (i % 3) * 30; for (var s = 14; s < L; s += 2) dpx(x + Math.cos(an) * s, y + Math.sin(an) * s * 0.8, s > L - 10 ? 0.5 : 1); }
  }
  // items: 10 x 10 maps; o = outline, a = base (rarity), b = light, c = dark, w = white, g = gold
  var IMAP = {
    blade: ['........wb', '.......wbb', '......wba.', '.....wba..', '....wba...', '.g.wba....', '..gba.....', '..ogg.....', '.oo..g....', 'oo........'],
    gem: ['..........', '...bbbb...', '..bwaaab..', '.baaaaaac.', '.caaaaacc.', '..caaacc..', '...cacc...', '....cc....', '..........', '..........'],
    hat: ['..........', '...oooo...', '..oaaaao..', '..oawwao..', '..oaaaao..', '.ooggggoo.', 'oaaaaaaaao', '.oooooooo.', '..........', '..........'],
    ring: ['...wbw....', '...bab....', '..gggggg..', '.gg....gg.', '.g......g.', '.g......g.', '.gg....gg.', '..gggggg..', '..........', '..........'],
    compass: ['..oooooo..', '.oggggggo.', 'ogbbwbbbgo', 'ogbbwabbgo', 'ogbbaabbgo', 'ogbbaabbgo', 'ogbbbabbgo', '.oggggggo.', '..oooooo..', '..........'],
    bottle: ['....oo....', '....gg....', '...owwo...', '...obao...', '..obaaao..', '..oaaaao..', '..oaaaco..', '..oaacco..', '...oooo...', '..........'],
    crown: ['w...w...w.', 'g..gwg..g.', 'gg.gag.gg.', 'gaggaggag.', 'gaaaaaaag.', 'gbwbabwbg.', 'gggggggggo', 'oooooooooo', '..........', '..........']
  };
  var ICC = {};
  function itemImg(it, luck) {
    var key = it.item + '|' + it.rar + '|' + (luck || ''); if (ICC[key]) return ICC[key];
    var R0 = RAR[it.rar], map = IMAP[it.item], cv = mk(12, 12), g = cv.getContext('2d');
    var pal = { o: COL.ink, a: R0.c, b: R0.l, c: R0.d, w: '#FFFFFF', g: luck === 'golden' ? '#FFF0A0' : COL.gold };
    if (luck === 'golden') { pal.a = '#FFD23C'; pal.c = '#C98A1C'; pal.b = '#FFF6C0'; }
    for (var y = 0; y < 10; y++) for (var x = 0; x < 10; x++) { var ch = map[y][x]; if (ch === '.') continue; g.fillStyle = pal[ch]; g.fillRect(x + 1, y + 1, 1, 1); }
    // outline
    var d = g.getImageData(0, 0, 12, 12).data, out = [];
    for (y = 0; y < 12; y++) for (x = 0; x < 12; x++) { if (d[(y * 12 + x) * 4 + 3]) continue; var nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (q) { var xx = x + q[0], yy = y + q[1]; return xx >= 0 && yy >= 0 && xx < 12 && yy < 12 && d[(yy * 12 + xx) * 4 + 3]; }); if (nb) out.push([x, y]); }
    g.fillStyle = luck === 'shiny' ? '#FFFFFF' : COL.ink; out.forEach(function (p) { g.fillRect(p[0], p[1], 1, 1); });
    ICC[key] = cv; return cv;
  }
  function drawItem(it, x, y, k, a, luck) {
    var im = itemImg(it, luck), kk = Math.max(1, R(k)), w = 12 * kk; c.drawImage(im, R(x - w / 2), R(y - w / 2), w, w);
    if (luck === 'shiny') { var sx = ((a * 0.08) % (w + 10)) - 5; c.fillStyle = '#FFFFFF'; for (var i = 0; i < w; i++) { var xx = R(x - w / 2 + sx - i * 0.5), yy = R(y - w / 2 + i); if (xx > x - w / 2 && xx < x + w / 2) c.fillRect(xx, yy, 2, 1); } c.fillStyle = '#7FF4FF'; for (i = 0; i < 4; i++) { var an = a * 0.004 + i * 1.6; px(x + Math.cos(an) * (w / 2 + 3), y + Math.sin(an) * (w / 2 + 3), 2, 2); } }
    if (luck === 'golden') { c.fillStyle = '#FFF6C0'; for (i = 0; i < 5; i++) { var an2 = a * 0.003 + i * 1.26, rr = w / 2 + 2 + ((a / 90 + i) % 3); px(x + Math.cos(an2) * rr, y + Math.sin(an2) * rr); } }
    if (luck === 'giant') { c.fillStyle = '#FF9A3C'; var ph = ((a / 120) | 0) % 2; px(x - w / 2 - 3, y + w / 2 - 2 - ph, 2, 2); px(x + w / 2 + 1, y + w / 2 - 2 - ph, 2, 2); }
  }
  function drawChest(x, y, k, o) {   // x, y = centre; k = whole-pixel scale; bulge grows the box by whole pixels
    o = o || {}; var n = S.chest.items.length, bg = o.open ? 0 : Math.min(4, n), sh = o.shake || 0, w = (14 + bg) * k, h = (10 + Math.floor(bg / 2)) * k, X0 = R(x - w / 2 + sh), Y0 = R(y - h / 2);
    if (o.glow && (o.open || n)) { c.fillStyle = o.glow; for (var i = 0; i < 8; i++) { var an = i / 8 * Math.PI * 2 + S.T * 0.003, L = (o.open ? 26 : 10) * k / 2; for (var s = w / 2; s < w / 2 + L; s += 2) dpx(x + Math.cos(an) * s, y + Math.sin(an) * s * 0.7, s > w / 2 + L - 4 ? 0.5 : 1); } }
    c.fillStyle = COL.ink; c.fillRect(X0 - k, Y0 - k, w + 2 * k, h + 2 * k);
    c.fillStyle = COL.wood; c.fillRect(X0, Y0, w, h); c.fillStyle = COL.woodD; c.fillRect(X0, Y0 + h - 2 * k, w, 2 * k); c.fillStyle = COL.woodL; c.fillRect(X0, Y0 + 3 * k, w, k);
    c.fillStyle = COL.gold; c.fillRect(X0 + 2 * k, Y0, 2 * k, h); c.fillRect(X0 + w - 4 * k, Y0, 2 * k, h);
    var lidY = o.open ? Y0 - 7 * k - R(Math.min(1, (o.age || 0) / 120) * 3 * k) : Y0 - 4 * k - (n && ((S.T / 140) | 0) % 5 === 0 ? k : 0);
    if (o.open) { c.fillStyle = o.glow || COL.gold; c.fillRect(X0 + k, Y0 - k, w - 2 * k, 2 * k); }
    c.fillStyle = COL.ink; c.fillRect(X0 - k, lidY - k, w + 2 * k, 5 * k + 2 * k); c.fillStyle = COL.woodL; c.fillRect(X0, lidY, w, 5 * k); c.fillStyle = COL.gold; c.fillRect(X0 + 2 * k, lidY, 2 * k, 5 * k); c.fillRect(X0 + w - 4 * k, lidY, 2 * k, 5 * k);
    if (!o.open) { c.fillStyle = COL.goldL; c.fillRect(R(x - k + sh), lidY + 3 * k, 2 * k, 3 * k); }
    // light leaks from the seam in the colour of the best thing inside: you know it before it opens
    if (!o.open && n) { var bc = RAR[S.chest.items.reduce(function (m, it) { return Math.max(m, it.rar); }, 0)].c; c.fillStyle = bc; c.fillRect(X0, lidY + 5 * k, w, k); if (((S.T / 100) | 0) % 2) { c.fillStyle = '#FFFFFF'; c.fillRect(X0 + R(w / 2) - k, lidY + 5 * k, 2 * k, k); } }
  }
  function dimWorld(lv) { if (lv <= 0.02) return; c.fillStyle = '#05070F'; c.globalAlpha = lv; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  function bookFly(x, y, col) { S.bookFly.push({ x: x, y: y, col: col, T0: S.T }); }

  /* ============================================================ THE ROLL at 0:40: a locked chest, a fruit, used at once */
  function startRoll() {
    S.rollT = S.T; note('roll'); slow(0.3, 3600);
    var T = { fall: 380, r1: 700, r2: 1180, r3: 1800, hold: 2420, open: 2560, fly: 2980, end: 3450 };
    act({ clk: 'T', kind: 'roll', ceremony: true, end: T.end, layer: 'top', T: T,
      step: function (o) {
        if (X(o, T.fall)) { shake(5, 260); snd('hit', 0.6, 0.6); snd('splash', 0.4, 0.8); }
        [T.r1, T.r2, T.r3].forEach(function (b, i) { if (X(o, b - 260)) snd('ring_lock', 0.4, 1 + i * 0.12); if (X(o, b)) { snd('unlock', 0.5, 1 + i * 0.15); snd(['reveal_rare', 'reveal_epic', 'reveal_legend'][i], 0.5, 1); shake(3 + i * 2, 220); flash(RAR[2 + i].c, 70, 0.3); note('lock', 2 + i); } });
        if (X(o, T.hold - 320)) snd('heartbeat', 0.6, 1.1);
        if (X(o, T.hold)) { snd('plop', 0.5, 0.6); shake(2, 120); }
        if (X(o, T.open)) { snd('glory', 0.45, 1); flash('#FFF0A0', 80, 0.4); }
        if (X(o, T.fly)) { snd('stash', 0.4, 1.2); }
      },
      draw: function (o) { drawRoll(o); },
      fin: function () { S.owned.fruit = 1; S.cdEnd.fruit = S.G; S.rollDone = true; S.iconPop.fruit = S.T; S.queued = 'fruit'; note('rollDone'); flash('#FF8A2C', 60, 0.3); }
    });
  }
  function drawRoll(o) {
    var a = o.a, T = o.T, x = 196, gy = 128, lv = a < 200 ? a / 200 : a > T.end - 300 ? (T.end - a) / 300 : 1; dimWorld(lv * 0.55);
    var lock = a >= T.r3 ? 3 : a >= T.r2 ? 2 : a >= T.r1 ? 1 : 0, glowC = lock ? RAR[1 + lock].c : null;
    var y = a < T.fall ? lerp(-30, gy, ei(a / T.fall)) : gy, rat = 0;
    [T.r1, T.r2, T.r3, T.hold].forEach(function (b, i) { var st = b - 260 - i * 40; if (a > st && a < b) rat = R(Math.sin(a * 0.8) * (1 + i)); });
    if (a >= T.fall && a < T.fall + 260) { c.fillStyle = COL.dust; disc(x - 20 - (a - T.fall) / 12, gy - 2, 3, 0.75); disc(x + 20 + (a - T.fall) / 12, gy - 2, 3, 0.75); }
    if (glowC) { c.fillStyle = glowC; for (var i = 0; i < 12; i++) { var an = i / 12 * Math.PI * 2 + a * 0.002, L = 26 + lock * 10; for (var s = 34; s < L * 2; s += 2) dpx(x + Math.cos(an) * s, y - 30 + Math.sin(an) * s * 0.8, s > L * 2 - 8 ? 0.5 : 1); } }
    // the iron chest, x2, four locks across the front: blue, purple, gold, the bone skull
    var w = 34, h = 20, opened = a >= T.open, RC = rollCv || (rollCv = mk(60, 50)), main = c; c = RC.getContext('2d'); c.clearRect(0, 0, 60, 50);
    var X0 = 13, Y0 = 28;
    c.fillStyle = COL.ink; c.fillRect(X0 - 2, Y0 - 2, w + 4, h + 4); c.fillStyle = '#3A3448'; c.fillRect(X0, Y0, w, h); c.fillStyle = '#5A5468'; c.fillRect(X0, Y0 + 2, w, 2); c.fillStyle = '#26202E'; c.fillRect(X0, Y0 + h - 3, w, 3);
    if (glowC) { c.fillStyle = glowC; c.fillRect(X0, Y0 - 1, w, 1); }
    var lidY = opened ? Y0 - 12 - R(Math.min(1, (a - T.open) / 100) * 6) : Y0 - 9;
    c.fillStyle = COL.ink; c.fillRect(X0 - 2, lidY - 2, w + 4, 11); c.fillStyle = '#4A4458'; c.fillRect(X0, lidY, w, 7); c.fillStyle = '#6A6478'; c.fillRect(X0, lidY, w, 1);
    for (var q = 0; q < 4; q++) {
      var lx = X0 + 4 + q * 8, ly = Y0 + 6, gone = q < lock, burstAt = [T.r1, T.r2, T.r3][q];
      if (gone) { var fa = a - burstAt; if (fa < 500) { c.fillStyle = RAR[2 + q].c; px(lx + fa * 0.05 * (q - 1.5), ly - fa * 0.06 + ei(fa / 500) * 30, 4, 4); c.fillStyle = RAR[2 + q].c; ring(lx + 2, ly + 2, fa / 18, 1, 1, fa > 250 ? 0.5 : 1); } continue; }
      if (q === 3) { c.fillStyle = '#E8E0D0'; c.fillRect(lx, ly, 5, 5); c.fillStyle = COL.ink; px(lx + 1, ly + 1); px(lx + 3, ly + 1); px(lx + 2, ly + 3); if (a > T.hold - 320 && ((a / 60) | 0) % 2) { c.fillStyle = '#FF3C6E'; px(lx + 1, ly + 1); px(lx + 3, ly + 1); } }
      else { c.fillStyle = COL.ink; c.fillRect(lx - 1, ly - 1, 6, 7); c.fillStyle = '#8A8498'; c.fillRect(lx, ly, 4, 5); c.fillStyle = '#B0AAC0'; c.fillRect(lx, ly, 4, 1); }
    }
    c = main; c.drawImage(RC, R(x - 60 + rat * 2), R(y - 96), 120, 100); Y0 = R(y - 96) + 28 * 2 - 20;
    if (opened) {   // the fruit rises out of the light, then flies into the empty fourth skill
      var fa2 = a - T.open, fx2 = x, fy2 = lerp(Y0 - 6, Y0 - 36, eo(fa2 / 300)), sc = 3;
      if (a >= T.fly) { var u = eo((a - T.fly) / (T.end - T.fly)); fx2 = lerp(x, ICX[2] + IS / 2, u); fy2 = lerp(Y0 - 36, ICY + IS / 2, u) - Math.sin(u * Math.PI) * 30; sc = u > 0.6 ? 2 : 3; }
      c.fillStyle = COL.gold; for (var r2 = 0; r2 < 10; r2++) { var an2 = r2 / 10 * Math.PI * 2 + a * 0.003; for (var s2 = 14; s2 < 30; s2 += 2) dpx(fx2 + Math.cos(an2) * s2, fy2 + Math.sin(an2) * s2, s2 > 24 ? 0.5 : 1); }
      drawFruit(fx2, fy2, sc);
    }
  }
  var rollCv = null;
  var FRUIT = ['....gg....', '...gGg....', '..ooGooo..', '.oyrrorro.', 'oyrrrrorro', 'orrorrrrro', 'orrrroorro', 'orrorrrrro', '.orrrrrro.', '..oooooo..'];
  function drawFruit(x, y, k) { var cl = { o: COL.ink, g: '#4CC06A', G: '#2A7A40', y: '#FFF0A0', r: '#FF6A2C', }; var X0 = R(x - 5 * k), Y0 = R(y - 5 * k); for (var r = 0; r < 10; r++) for (var q = 0; q < 10; q++) { var ch = FRUIT[r][q]; if (ch === '.') continue; c.fillStyle = ch === 'o' && r > 2 && r < 9 && q > 0 && q < 9 && FRUIT[r][q - 1] !== '.' && FRUIT[r][q + 1] !== '.' ? '#C02A10' : cl[ch]; c.fillRect(X0 + q * k, Y0 + r * k, k, k); } }

  /* ============================================================ THE SEA BOSS at 1:00: strength shown first, winnable */
  function startBoss() {
    S.mode = 'bossIntro'; S.bossT = S.T; note('bossIntro');
    S.boss = { h: BOSS, x: 286, y: 150, hp: KN.bossHp, max: KN.bossHp, hitT: -9999, dead: false, swingAt: S.G + 2600, swing: null };
    act({ clk: 'T', kind: 'bossIntro', ceremony: true, end: 1900, layer: 'top',
      step: function (o) { if (X(o, 420)) { shake(6, 360); snd('hit', 0.7, 0.5); snd('thunder', 0.4, 0.8); } if (X(o, 700)) snd('ring_lock', 0.4, 0.8); if (X(o, 1150)) { snd('perfect', 0.45, 1); flash(COL.gold, 60, 0.25); } },
      draw: function (o) {
        var a = o.a; if (a < 420) S.boss.dropY = lerp(-120, 0, ei(a / 420)); else S.boss.dropY = 0;
        if (a > 600) {   // yours against his: one bar, gold from the left, red from the right; gold wins the middle
          var u = eo((a - 600) / 500), bx = 170, bw = 146, by = 40, pr = KN.bossPower[0] / (KN.bossPower[0] + KN.bossPower[1]), mid = R(bx + bw * lerp(0.5, pr, u));
          c.fillStyle = COL.ink; c.fillRect(bx - 2, by - 2, bw + 4, 10); c.fillStyle = COL.gold; c.fillRect(bx, by, mid - bx, 6); c.fillStyle = COL.goldL; c.fillRect(bx, by, mid - bx, 1);
          c.fillStyle = COL.red; c.fillRect(mid, by, bx + bw - mid, 6); c.fillStyle = COL.redD; c.fillRect(mid, by + 4, bx + bw - mid, 2);
          c.fillStyle = '#FFFFFF'; c.fillRect(mid - 1, by - 3, 2, 12);
          P.draw(c, HERO, bx - 30, by - 12, { size: 'bust', k: 1 }); skull(bx + bw + 5, by - 3, 2);
          text(String(R(KN.bossPower[0] * u)), bx + 4, by + 10, 2, COL.gold, 'l'); text(String(KN.bossPower[1]), bx + bw - 4, by + 10, 2, COL.red, 'r');
        }
      },
      fin: function () { S.mode = 'boss'; note('bossFight'); }
    });
  }
  function skull(x, y, k) { var m = ['.###.', '#####', '#.#.#', '#####', '.#.#.']; c.fillStyle = COL.ink; c.fillRect(x - k, y - k, 7 * k, 7 * k); for (var r = 0; r < 5; r++) for (var q = 0; q < 5; q++) if (m[r][q] === '#') { c.fillStyle = '#F0E8D8'; c.fillRect(x + q * k, y + r * k, k, k); } }
  function bossHit(v, x, y, col, big) {
    var b = S.boss; if (!b || b.dead) return; v = R(v); b.hp -= v; b.hitT = S.T; if (big) { num(v, x, y, 2, col || COL.pale); shake(2, 140); }
    fx({ k: 'star', x: x, y: y + rnd(-8, 8), L: big ? 10 : 4, col: col || COL.pale, life: 150 }); snd('hit', 0.3, 0.8 + RNG() * 0.3);
    if (b.hp <= 0) bossDown();
  }
  function stepBoss() {
    var b = S.boss; if (!b || b.dead || S.mode !== 'boss') return;
    if (!b.swing && S.G >= b.swingAt) { b.swing = { G0: S.G, lane: [3, 1, 2, 0][(S.cutins + (b.n = (b.n || 0) + 1)) % 4] }; }
    if (b.swing) { var a = S.G - b.swing.G0; if (a >= 450 && !b.swing.hit) { b.swing.hit = true; shake(3, 200); snd('hit', 0.5, 0.5); var L = S.lanes[b.swing.lane]; fx({ k: 'wave', x0: b.x - 40, y: L.y, life: 900, lane: b.swing.lane }); } if (a > 700) { b.swing = null; b.swingAt = S.G + KN.bossSwing; } }
    S.fx.forEach(function (f) { if (f.k !== 'wave') return; var L = S.lanes[f.lane], wx = f.x0 - (S.T - f.t0) * 0.3; if (!f.jumped && wx < L.ax + L.shift + 30) { f.jumped = true; L.jumpT = S.T; } });
  }
  function bossDown() {
    var b = S.boss; b.dead = true; b.deadT = S.T; S.bossWon = true; S.mode = 'bossDown'; note('bossWon');
    S.stopT = S.T + 220; flash('#FFFFFF', 66, 1, 'invert'); shake(7, 600); snd('glory', 0.5, 1); snd('thunder', 0.4, 1);
    fx({ k: 'bossShatter', x: b.x, y: b.y, life: 1100, seed: 77 });
    for (var i = 0; i < 4; i++) coinBurst(b.x + rnd(-20, 20), b.y - 50 + rnd(-20, 20), 6, 1.8);
    setTimeout0(600, function () { dropOrb(b.x, b.y - 60, { rar: 4, luck: 'giant' }); });
    setTimeout0(820, function () { dropOrb(b.x - 20, b.y - 40, { rar: 3, luck: null }); });
    setTimeout0(2300, function () { S.boss = null; S.mode = 'farm'; S.noSpawn = false; chestOpen('boss'); S.lanes.forEach(function (L) { L.spawnAt = L.g + 300; }); });
  }
  var timers = [];
  function setTimeout0(ms, fn) { timers.push({ T: S.T + ms, fn: fn }); }

  /* ============================================================ THE SEA KING RAID at 1:20: the server's crews on one deck */
  function startRaid() {
    S.mode = 'raidIntro'; S.raidFired = true; S.raidT = S.T; note('raid'); S.chain = 0;
    S.king = { h: KING, x: 318, y: 188, hp: KN.kingHp, max: KN.kingHp, hitT: -9999, dead: false, rise: 0 };
    S.others = OTHERS.map(function (h, i) { return { h: h, crew: CREWS[i], x: [34, 64, 34, 64, 34][i], y: [86, 106, 126, 146, 166][i], T0: S.T + 700 + i * 150, col: ['#FF6A6A', '#7CF29A', '#FFD23C', '#AF5AFF', '#5FD4FF'][i], next: S.T + 2400 + i * 130, tapT: -9999, shotAt: 0 }; });
    act({ clk: 'T', kind: 'raidIntro', ceremony: true, end: 2300, layer: 'over',
      step: function (o) {
        S.sky = clamp(o.a / 600, 0, 1); S.king.rise = eo(clamp((o.a - 300) / 1100, 0, 1));
        S.lanes.forEach(function (L) { L.shift = R(58 * eo(clamp((o.a - 200) / 600, 0, 1))); });
        if (X(o, 1)) { snd('thunder', 0.6, 0.7); shake(3, 900); }
        if (X(o, 500)) snd('splash', 0.6, 0.6);
        S.others.forEach(function (p, i) { if (X(o, 700 + i * 150 + 260)) { shake(1, 80); snd('hit', 0.3, 0.9 + i * 0.05); } });
        if (X(o, 1800)) { snd('fanfare', 0.45, 0.9); flash(COL.red, 60, 0.3); }
      },
      draw: function (o) { if (o.a > 1800) text('SEA KING', 211, 46 - (o.a < 1880 ? 4 : 0), 3, '#FF6A6A', 'c', COL.red); },
      fin: function () { S.mode = 'raid'; S.chainT = S.T; note('raidFight'); }
    });
  }
  function kingHit(v, x, y, col, big) {
    var k = S.king; if (!k || k.dead || S.mode !== 'raid') return; v = R(v); k.hp -= v; k.hitT = S.T;
    if (big) { num(v, x, y, big === 3 ? 4 : 2, col || COL.pale, big === 3 ? 900 : 650); }
    fx({ k: 'star', x: x, y: y + rnd(-6, 6), L: big ? 10 : 4, col: col || COL.pale, life: 140 }); if (RNG() < 0.4) snd('hit', 0.25, 0.7 + RNG() * 0.5);
    if (k.hp <= 0) raidWin();
  }
  function chainTap(who, player) {
    if (S.mode !== 'raid' || busyCut()) return false;
    if (S.T - S.chainStepT < (player ? 120 : KN.chainGap)) return false;
    if (S.T - S.chainT > KN.chainWindow) S.chain = 0;
    S.chain++; S.chainT = S.T; S.chainStepT = S.T; snd('ding', 0.35, 1 + S.chain * 0.1); note('chain', { n: S.chain, who: who });
    if (S.chain >= 5) crewCut();
    return true;
  }
  function busyCut() { for (var i = 0; i < S.acts.length; i++) if (S.acts[i].kind === 'crewcut') return true; return false; }
  function stepRaid() {
    if (S.mode !== 'raid' || !S.king || S.king.dead) return;
    if (S.T - S.chainT > KN.chainWindow && S.chain) S.chain = 0;
    S.others.forEach(function (p, i) {   // the other players: they fire, and they tap (their taps chain with yours)
      if (S.T >= p.shotAt) { p.shotAt = S.T + 600 + i * 37; S.proj.push({ L: -1, kind: 'crescent', x: p.x + 12, x0: p.x + 12, y: p.y - 30, t0: S.G, king: true, col: p.col, dy: (i - 2) * 4 }); p.atkT = S.T; }
      if (!busyCut() && S.T >= p.next) { p.next = S.T + rnd(550, 950); if (chainTap(i, false)) { p.tapT = S.T; } }
    });
  }
  function crewCut() {
    S.cutins++; note('crewcut', S.cutins); S.chain = 5;
    act({ clk: 'T', kind: 'crewcut', end: 1500, layer: 'over',
      start: function () { slow(0.15, 1200); snd('fanfare', 0.45, 1 + S.cutins * 0.05); },
      step: function (o) {
        for (var i = 0; i < 5; i++) if (X(o, 120 + i * 90)) { snd('hit', 0.4, 1 + i * 0.12); shake(1, 60); }
        if (X(o, 900)) { S.lanes.forEach(function (L) { L.jumpT = S.T; }); S.others.forEach(function (p) { p.leapT = S.T; }); snd('cast', 0.4, 0.9); }
        if (X(o, 1140)) { flash('#FFFFFF', 66, 1, 'invert'); shake(7, 420); snd('thunder', 0.5, 1.3); kingHit(KN.chainCut, S.king.x - 70, 70, COL.goldL, 3); fx({ k: 'ring', x: S.king.x - 60, y: 100, r0: 6, r1: 70, th: 4, col: COL.gold, col2: COL.pale, life: 520 }); }
      },
      draw: function (o) { drawCrewCut(o.a); },
      fin: function () { S.chain = 0; S.chainT = S.T; }
    });
  }
  function drawCrewCut(a) {
    if (a < 900) {   // five panels slam in, one after another: you, your three, and the server's heroes
      var who = [HERO, MATES.brakka, MATES.oro, MATES.sorrel, null], cols = [COL.cyan, COL.orange, COL.fire, COL.green, COL.red];
      var lv = a < 120 ? a / 120 : a > 780 ? 1 - (a - 780) / 120 : 1; dimWorld(lv * 0.5);
      for (var i = 0; i < 5; i++) {
        var t = a - 120 - i * 90; if (t < 0) continue;
        var pw = 64, x = R(30 + i * 74 + (t < 80 ? (1 - eo(t / 80)) * -60 : 0)), y = 48 + (i % 2) * 10, out = a > 780 ? R((a - 780) * 3) : 0;
        c.fillStyle = COL.ink; c.fillRect(x - 2, y - 2 - out, pw + 4, 74); c.fillStyle = cols[i]; c.fillRect(x, y - out, pw, 70); c.fillStyle = mixc(cols[i], '#000000', 0.45); for (var s = 0; s < 6; s++) c.fillRect(x, y - out + 6 + s * 11, pw, 4);
        c.save(); c.beginPath(); c.rect(x, y - out, pw, 70); c.clip();
        if (who[i]) P.draw(c, who[i], x + 4, y + 8 - out, { size: 'bust', k: 2 });
        else S.others.forEach(function (p, j) { P.draw(c, p.h, x + 2 + (j % 3) * 20, y + 4 + Math.floor(j / 3) * 30 - out, { size: 'bust', k: 1 }); });
        c.restore();
      }
      if (a > 200) text('x5 CHAIN', 211, 126, 3, COL.gold, 'c', COL.goldD);
    }
  }
  function raidWin() {
    var k = S.king; k.dead = true; k.deadT = S.T; S.raidWon = true; S.mode = 'raidWin'; note('raidWon');
    S.stopT = S.T + 260; flash('#FFFFFF', 66, 1, 'invert'); shake(8, 700); snd('glory', 0.55, 0.9);
    for (var i = 0; i < 6; i++) coinBurst(k.x - 70 + rnd(-30, 30), 80 + rnd(-20, 30), 6, 2);
    act({ clk: 'T', kind: 'raidWin', ceremony: true, end: 2600, layer: 'over',
      step: function (o) {
        if (X(o, 700)) { snd('hit', 0.6, 0.5); shake(5, 300); }
        if (X(o, 1100)) {   // a chest for all: yours drops on the deck, and one appears over every other player's hero
          dropOrb(k.x - 100, 100, { rar: 4, luck: 'golden' }); dropOrb(k.x - 80, 110, { rar: 3, luck: 'shiny' }); dropOrb(k.x - 120, 120, { rar: 2, luck: null });
          S.others.forEach(function (p) { p.chestT = S.T; }); snd('unlock', 0.5, 1.1);
        }
      },
      draw: function (o) { S.king.sink = eo(clamp(o.a / 1400, 0, 1)); },
      fin: function () {
        S.king = null; S.mode = 'farm'; S.noSpawn = false; S.raidNext = S.T + KN.raidEvery;
        act({ clk: 'T', kind: 'raidOut', end: 1200, step: function (o) { S.sky = 1 - eo(o.a / 1200); S.lanes.forEach(function (L) { L.shift = R(58 * (1 - eo(o.a / 900))); }); }, fin: function () { S.others = []; S.sky = 0; } });
        S.others.forEach(function (p) { p.leaveT = S.T; });
        setTimeout0(900, function () { chestOpen('raid'); });
        S.lanes.forEach(function (L) { L.spawnAt = L.g + 500; });
      }
    });
  }

  /* ============================================================ the director: the 90 seconds */
  function director() {
    if (S.mode === 'farm') {
      if (!S.rollT || S.rollT < 0) { if (S.T >= KN.rollAt && !busyCeremony() && !S.heroAct) startRoll(); }
      if (S.T >= KN.mythicAt) S.mythicArmed = true;
      if (S.stageKills >= KN.stageKills && !busyCeremony() && !S.heroAct) chestOpen('stage');
      var bossSoon = !S.bossWon && S.T >= KN.bossAt - 2600, raidSoon = !S.raidFired && S.T >= KN.raidAt - 2200;
      if ((bossSoon || raidSoon) && !S.noSpawn) { S.noSpawn = true; note(bossSoon ? 'clearForBoss' : 'clearForRaid'); if (S.chest.items.length && !busyCeremony()) chestOpen('beforeBoss'); }
      if (S.noSpawn && !busyCeremony() && !S.heroAct) {
        var empty = S.lanes.every(function (L) { return !L.foe; });
        if (bossSoon && (S.T >= KN.bossAt || empty) && S.T >= KN.bossAt - 600) { flee(); startBoss(); }
        else if (raidSoon && S.T >= KN.raidAt) { flee(); startRaid(); }
      }
    }
  }
  function flee() { S.lanes.forEach(function (L) { if (L.foe && !L.foe.locked) { fx({ k: 'flee', clk: L.i, h: L.foe.h, x: foeX(L.foe, L), y: L.y, life: 700 }); L.foe = null; } }); }

  /* ============================================================ the step */
  function slowF() { var f = 1; S.slows.forEach(function (s) { if (S.T - s.T0 < s.dur) f = Math.min(f, s.f); }); return f; }
  function step(d) {
    S.T += d;
    var stopped = S.T < S.stopT, gs = stopped ? 0 : slowF();
    S.G += d * gs;
    if (!stopped) stepLanes(d, gs);
    timers = timers.filter(function (t) { if (S.T >= t.T) { t.fn(); return false; } return true; });
    stepProj(); stepBoss(); stepRaid();
    S.acts.slice().forEach(function (o) { o.pa = o.a; o.a = clockOf(o.clk) - o.t0; if (o.step) o.step(o); if (o.a >= o.end) { var i = S.acts.indexOf(o); if (i >= 0) S.acts.splice(i, 1); if (o.fin) o.fin(o); } });
    heroBrain(); director();
    // coins and drops arrive
    S.coins = S.coins.filter(function (cn) { if (S.T - cn.T0 >= cn.burst + cn.fly) { S.coinTotal += cn.val; S.bump = S.T; if (RNG() < 0.25) snd('coins', 0.2, 1.4); return false; } return true; });
    S.orbs = S.orbs.filter(function (o) { if (S.T - o.T0 >= o.beam + o.fly) { S.chest.items.push(o.d); S.chest.bumpT = S.T; snd('pop', 0.35, 1.2); return false; } return true; });
    S.coinShown += (S.coinTotal - S.coinShown) * Math.min(1, d / 120); if (Math.abs(S.coinTotal - S.coinShown) < 1) S.coinShown = S.coinTotal;
    if (S.ink && S.T - S.ink.T0 > S.ink.dur) S.ink = null;
    S.fx = S.fx.filter(function (f) { return clockOf(f.clk) - f.t0 < (f.life || 300) + 50; });
    S.nums = S.nums.filter(function (n) { return S.T - n.T0 < n.life; });
    S.shakes = S.shakes.filter(function (s) { return S.T - s.T0 < s.dur; });
    S.flashes = S.flashes.filter(function (f) { return S.T - f.T0 < f.dur; });
    S.slows = S.slows.filter(function (s) { return S.T - s.T0 < s.dur; });
    S.scars = S.scars.filter(function (s) { return S.T - s.T0 < 1600; });
    S.bookFly = S.bookFly.filter(function (f) { if (S.T - f.T0 > 600) { S.book.bumpT = S.T; return false; } return true; });
    if (S.T >= S.raidNext && S.raidFired && S.mode === 'farm') S.raidNext += KN.raidEvery;
  }
  var STEP = 1000 / 60;
  function advance(ms) { S.acc = (S.acc || 0) + ms; while (S.acc >= STEP) { step(STEP); S.acc -= STEP; } }   // a fixed grid: the same run whatever the frame rate, so strips can seek

  /* ============================================================ drawing the place */
  var BG = null;
  function makeBg() {
    var o = {}, r = rng(31);
    o.sky = mk(W, 80); var s = o.sky.getContext('2d'), bands = ['#141A40', '#1F2858', '#33356E', '#55407A', '#8A4E78', '#C8687A'];
    bands.forEach(function (b, k) { s.fillStyle = b; s.fillRect(0, k * 13, W, 14); if (k) for (var x = 0; x < W; x += 2) s.fillRect(x + (k & 1), k * 13 - 1, 1, 1); });
    s.fillStyle = '#E8D8A8'; for (var i = 0; i < 30; i++) s.fillRect((r() * W) | 0, (r() * 34) | 0, 1, 1);
    o.skyR = mk(W, 80); s = o.skyR.getContext('2d'); ['#12040A', '#2A0814', '#4A0E1E', '#701826', '#9A2430', '#C83A30'].forEach(function (b, k) { s.fillStyle = b; s.fillRect(0, k * 13, W, 14); if (k) for (var x = 0; x < W; x += 2) s.fillRect(x + (k & 1), k * 13 - 1, 1, 1); });
    function isl(col, hMax, seed, n) { var cv = mk(512, 30), g = cv.getContext('2d'), rr = rng(seed); g.fillStyle = col; for (var k = 0; k < n; k++) { var cx = rr() * 512, w = 16 + rr() * 44, hh0 = 3 + rr() * hMax; for (var dx = -w; dx <= w; dx++) { var hh = R(hh0 * Math.max(0, 1 - Math.pow(Math.abs(dx / w), 1.6))); for (var rep = -512; rep <= 512; rep += 512) g.fillRect(R(cx + dx + rep), 30 - hh, 1, hh); } } return cv; }
    o.far = isl('#2A2450', 8, 5, 7); o.near = isl('#1A1838', 14, 6, 4);
    o.cloud = mk(512, 40); s = o.cloud.getContext('2d'); r = rng(8); for (i = 0; i < 9; i++) { var cx = r() * 512, cy = 6 + r() * 26, cw = 14 + r() * 30; for (var dx2 = -cw; dx2 < cw; dx2 += 3) { var hh = R(3 + 4 * Math.cos(dx2 / cw * 1.5)); s.fillStyle = '#6A5A8A'; s.fillRect(R(cx + dx2), R(cy - hh), 3, hh + 2); s.fillStyle = '#9A7A9A'; s.fillRect(R(cx + dx2), R(cy - hh), 3, 1); } }
    // the deck: planks in rows that get closer together toward the back (depth), the bulwark behind the back lane
    o.deck = mk(W, 130); s = o.deck.getContext('2d');
    s.fillStyle = '#3A2414'; s.fillRect(0, 0, W, 130);
    var y = 8, k2 = 0; while (y < 130) { var hgt = 4 + R(k2 * 1.1); s.fillStyle = k2 % 2 ? '#6B4428' : '#5E3A22'; s.fillRect(0, y, W, hgt); s.fillStyle = '#8A5A34'; s.fillRect(0, y, W, 1); s.fillStyle = '#3A2414'; for (var xx = (k2 * 37) % 60; xx < W; xx += 50 + (k2 % 3) * 9) s.fillRect(xx, y, 1, hgt); y += hgt + 1; k2++; }
    s.fillStyle = '#4A2E1A'; s.fillRect(0, 0, W, 8); s.fillStyle = '#8A5A34'; s.fillRect(0, 0, W, 2); s.fillStyle = '#6B4428'; for (i = 0; i < W; i += 22) s.fillRect(i, 1, 3, 7);
    BG = o;
  }
  function drawBg() {
    if (!BG) makeBg();
    var t = S.T, HZ = 70;
    c.drawImage(BG.sky, 0, 0); if (S.sky > 0) { c.globalAlpha = S.sky; c.drawImage(BG.skyR, 0, 0); c.globalAlpha = 1; }
    // the sun, a low disc with bars across it
    c.fillStyle = S.sky > 0.5 ? '#FF4A3A' : '#FFE0A0'; disc(300, 58, 14); c.fillStyle = S.sky > 0.5 ? '#9A2430' : '#C8687A'; for (var i = 0; i < 4; i++) c.fillRect(284, 52 + i * 4, 32, 1);
    var cx = -((t * 0.004) % 512); c.drawImage(BG.cloud, R(cx), 6); c.drawImage(BG.cloud, R(cx) + 512, 6);
    var fx2 = -((t * 0.002) % 512), nx = -((t * 0.005) % 512);
    c.drawImage(BG.far, R(fx2), HZ - 30); c.drawImage(BG.far, R(fx2) + 512, HZ - 30); c.drawImage(BG.near, R(nx), HZ - 28); c.drawImage(BG.near, R(nx) + 512, HZ - 28);
    var sea = S.sky > 0.5 ? '#3A1020' : '#26306A', seaL = S.sky > 0.5 ? '#C83A30' : '#8A6AAA';
    c.fillStyle = sea; c.fillRect(0, HZ, W, 14); c.fillStyle = seaL; var wr = rng(4);
    for (i = 0; i < 22; i++) { var yy = HZ + 1 + ((wr() * 12) | 0), sp = 0.4 + (yy - HZ) / 12, x = ((wr() * 600 - t * 0.01 * sp) % 440 + 440) % 440 - 10; c.fillRect(R(x), yy, 3 + (i % 4) * 3, 1); }
    // sun glitter on the water: light that moves
    c.fillStyle = '#FFE0A0'; for (i = 0; i < 6; i++) { var gx = 290 + ((i * 7 + ((t / 180) | 0) * 3) % 22), gy = HZ + 2 + i * 2; if (((t / 120 + i) | 0) % 3) c.fillRect(gx, gy, 2, 1); }
    // the rival ship on the right: where the enemies come from
    c.fillStyle = '#140C1C'; c.fillRect(372, 38, 3, 36); c.fillRect(352, 62, 70, 14); c.fillStyle = '#2A1A20'; c.fillRect(355, 64, 67, 8); c.fillStyle = '#E8402C'; c.fillRect(375, 40, 14, 9); c.fillStyle = '#140C1C'; c.fillRect(379, 42, 5, 5);
    c.drawImage(BG.deck, 0, HZ + 12);
    if (S.seaUp > 0) water(S.seaUp);
    // lanterns on the bulwark flicker
    [60, 160, 260].forEach(function (lx, k) { var on = ((t / 90 + k * 3) | 0) % 7 !== 0; c.fillStyle = COL.ink; c.fillRect(lx, HZ + 4, 4, 6); c.fillStyle = on ? '#FFD27A' : '#C98A3C'; c.fillRect(lx + 1, HZ + 5, 2, 4); if (on) { c.fillStyle = '#FFD27A'; dpx(lx - 1, HZ + 7, 0.5); dpx(lx + 4, HZ + 6, 0.5); } });
    // lane marks: a faint chalk line under every lane (the row reads as four roads)
    S.lanes.forEach(function (L) { c.fillStyle = 'rgba(255,240,200,0.10)'; c.fillRect(L.ax + 22, L.y + 1, L.fx - L.ax - 30, 1); });
    S.scars.forEach(function (s) { var a = (S.T - s.T0) / 1600, lv = a > 0.6 ? 0.5 : 1; if (s.kind === 'crack') { c.fillStyle = '#2A1A10'; pline(s.x - 10, s.y + 1, s.x + 10, s.y + 1, 1, lv); pline(s.x - 4, s.y - 1, s.x + 6, s.y + 3, 1, lv); } else if (s.kind === 'scorch') { c.fillStyle = '#1A0E08'; for (var q = -6; q <= 6; q++) dpx(s.x + q, s.y + (q & 1), lv); c.fillStyle = a < 0.3 ? '#FF8A2C' : '#5A2A10'; dpx(s.x, s.y, 1, 2); } else { c.fillStyle = COL.cyanL; pline(s.x - 9, s.y - 2, s.x + 9, s.y + 2, 1, lv); pline(s.x - 9, s.y + 2, s.x + 9, s.y - 2, 1, lv); } });
  }

  function drawLane(L) {
    var g = L.g, i = L.i;
    // the mate (or the hero)
    var p = L.pose || basicPose(L), jx = 0, jy = 0;
    if (S.T - L.jumpT < 420 && !L.pose) { var u = (S.T - L.jumpT) / 420; jy = -Math.sin(u * Math.PI) * 18; p = { anim: u < 0.5 ? 'jump' : 'fall', tick: 0 }; }
    var ax = (p.x !== undefined ? p.x : L.ax + L.shift) + jx, ay = (p.y !== undefined ? p.y : L.y) + jy;
    shadow(ax, L.y, 9);
    fig(L.h, { anim: p.anim, tick: p.tick, x: ax, y: ay, trail: L.d.trail, sx: p.sx, sy: p.sy });
    if (i < 3) chargeBar(L);
    // the foe
    var f = L.foe;
    if (f) {
      var fxp = foeX(f, L), an = f.st === 'in' ? 'walkin' : 'idle', tk = f.st === 'in' ? Math.floor((g - f.t0) / 80) : Math.floor(g / 110), white = g - f.hitT < 20 && S.T - (f.hitRT || 0) < 40;
      if (f.st === 'stand' && !white && Math.floor((g - (f.standT || 0)) / 1400) % 3 === 2) { an = 'windup'; tk = 0; }
      if (g - f.hitT < 110 && !white) { an = 'hit'; tk = 1; }
      shadow(fxp, L.y, 9);
      fig(f.h, { anim: an, tick: tk, x: fxp + (white ? 1 : 0), y: L.y, flip: true, outline: white ? '#FFFFFF' : f.vari ? COL.violet : '' });
      if (f.vari) { c.fillStyle = COL.violetL; for (var k = 0; k < 3; k++) { var an2 = S.T * 0.004 + k * 2.1; px(fxp + Math.cos(an2) * 14, L.y - 30 + Math.sin(an2) * 20); } }
      if (f.hp < f.max && f.hp > 0) { var bw = 14; c.fillStyle = COL.ink; c.fillRect(R(fxp - 8), L.y + 3, bw + 2, 3); c.fillStyle = f.vari ? COL.violet : COL.red; c.fillRect(R(fxp - 7), L.y + 4, R(bw * f.hp / f.max), 1); }
    }
  }
  function basicPose(L) {
    var a = L.g - L.atkT, h = L.h;
    if (a >= 0 && a < 380) { var an = L.d.atk === 'flurry' ? ['flurry_a', 'flurry_b', 'flurry_c'][L.atkN % 3] : L.d.atk; return { anim: an, tick: animAt(h, an, a * (an === 'attack' || an === 'cast' ? 1.6 : 1)) }; }
    return { anim: 'idle', tick: Math.floor((L.g + L.i * 170) / 100) % 8 };
  }
  function shadow(x, y, w) { c.fillStyle = 'rgba(20,12,28,0.45)'; c.fillRect(R(x - w), y, w * 2, 2); }
  function chargeBar(L) {
    var x = L.ax + L.shift - 10, y = L.y + 4, w = 20, full = L.charge >= 0.999, tp = S.T - L.tapT;
    c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1, w + 2, 4); c.fillStyle = '#2A2240'; c.fillRect(x, y, w, 2);
    c.fillStyle = L.d.sigCol; c.fillRect(x, y, R(w * L.charge), 2);
    if (tp < 200) { c.fillStyle = '#FFFFFF'; c.fillRect(x, y, R(w * L.charge), 1); c.fillStyle = L.d.sigCol; ring(x + w / 2, y - 30, 6 + tp / 20, 1, 1, tp > 120 ? 0.5 : 1); }
  }

  function drawFx(f) {
    var a = clockOf(f.clk) - f.t0, life = f.life || 300, u = a / life, i;
    if (a < 0 || a > life) return;
    switch (f.k) {
      case 'star': { var sc = a < 33 ? 1.25 : a < 70 ? 1 : 1 - (a - 70) / (life - 70), Lg = f.L * sc, Ws = Math.max(1, R(f.L / 4 * sc));
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { spike(f.x, f.y, d[0], d[1], Lg, Ws, f.col, a); }); [[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].forEach(function (d) { spike(f.x, f.y, d[0], d[1], Lg * 0.5, Math.max(1, Ws - 1), f.col, a); }); break; }
      case 'ring': { var r2 = lerp(f.r0, f.r1, eo(u)), th = Math.max(1, R((f.th || 3) * (1 - u))); c.fillStyle = f.col; ring(f.x, f.y, r2, th, f.sq || 1, u > 0.7 ? 0.5 : 1); if (f.col2 && r2 > 3) { c.fillStyle = f.col2; ring(f.x, f.y, r2 - th, 1, f.sq || 1, u > 0.6 ? 0.5 : 1); } break; }
      case 'parts': { var rr = rng(f.seed), lv = u > 0.7 ? 0.5 : 1; for (i = 0; i < f.n; i++) { var an = lerp(f.ang[0], f.ang[1], rr()), sp = lerp(f.spd[0], f.spd[1], rr()), s = a / 1000; c.fillStyle = f.cols[(rr() * f.cols.length) | 0]; dpx(f.x + Math.cos(an) * sp * s, f.y + Math.sin(an) * sp * s + 0.5 * f.grav * s * s, lv, f.size); } break; }
      case 'arc': { var rev = clamp(a / 34, 0.35, 1), thin = a < 60 ? 1 : 1 - (a - 60) / (life - 60), N = Math.ceil(Math.abs(f.a1 - f.a0) * f.r * 1.6);
        for (i = 0; i <= N; i++) { var q = i / N; if (q > rev) break; var ang = f.a0 + (f.a1 - f.a0) * q, t2 = Math.max(1, R(f.th * Math.sin(Math.PI * Math.min(1, q / rev)) * thin)); for (var dd = 0; dd < t2; dd++) { c.fillStyle = dd === 0 ? COL.cyanL : dd >= t2 - 1 && t2 > 2 ? COL.cyanD : COL.cyan; dpx(f.x + Math.cos(ang) * (f.r - dd), f.y + Math.sin(ang) * (f.r - dd), thin < 0.4 ? 0.5 : 1); } } break; }
      case 'line': { var len = a < 40 ? eo(a / 40) : 1, w = a < 40 ? 1 : a < 110 ? (f.w || 3) : 1, mx = (f.x1 + f.x0) / 2, my = (f.y1 + f.y0) / 2, hx = (f.x1 - f.x0) / 2 * len, hy = (f.y1 - f.y0) / 2 * len; c.fillStyle = COL.cyanD; pline(mx - hx + 1, my - hy + 1, mx + hx + 1, my + hy + 1, w, a > 170 ? 0.5 : 1); c.fillStyle = '#FFFFFF'; pline(mx - hx, my - hy, mx + hx, my + hy, w, a > 170 ? 0.5 : 1); break; }
      case 'glint': { var gs = a < 40 ? a / 40 : 1 - (a - 40) / (life - 40); c.fillStyle = COL.pale; pline(f.x - 5 * gs, f.y, f.x + 5 * gs, f.y, 1); pline(f.x, f.y - 5 * gs, f.x, f.y + 5 * gs, 1); break; }
      case 'gather': { var rg = rng(f.seed); for (i = 0; i < f.n; i++) { var st0 = rg() * 0.6, an3 = rg() * Math.PI * 2, rad = f.r * (0.6 + rg() * 0.6), q2 = clamp((u - st0) / 0.4, 0, 1); if (q2 <= 0 || q2 >= 1) continue; var d2 = rad * (1 - ei(q2)); c.fillStyle = f.cols[i % 3]; pline(f.x + Math.cos(an3) * d2, f.y + Math.sin(an3) * d2, f.x + Math.cos(an3) * (d2 + 5), f.y + Math.sin(an3) * (d2 + 5), 1); } c.fillStyle = f.cols[1]; disc(f.x, f.y, 1 + 3 * u); break; }
      case 'speed': { var rs = rng(f.seed); c.fillStyle = f.col; for (i = 0; i < f.n; i++) { var yy = lerp(f.y0, f.y1, rs()), l2 = 10 + rs() * 30, xs = lerp(f.x0, f.x1, (rs() + u * 2) % 1); dpx(xs, yy, u > 0.6 ? 0.5 : 1); c.fillRect(R(xs), R(yy), R(l2), 1); } break; }
      case 'pillar': { var hgt = f.h * (a < 80 ? eo(a / 80) : 1 - ei((a - 80) / (life - 80))), wid = f.w * (a < 80 ? 1 : 1 - 0.4 * u), rp = rng(f.seed + ((a / 40) | 0));
        (f.pal || [[COL.redD, 1], [COL.red, 0.8], [COL.orange, 0.55], [COL.fire, 0.3]]).forEach(function (L2) { c.fillStyle = L2[0]; var ww = wid * L2[1]; for (var xx = -ww; xx <= ww; xx += 2) { var hh = hgt * (1 - Math.pow(Math.abs(xx) / (wid + 1), 2)) * L2[1] * (0.8 + rp() * 0.4); c.fillRect(R(f.x + xx), R(f.base - hh), 2, R(hh)); } }); break; }
      case 'rings': { for (i = 0; i < 3; i++) { var ua = clamp((a - i * 90) / 300, 0, 1); if (ua <= 0 || ua >= 1) continue; c.fillStyle = i === 1 ? f.col2 : f.col; ring(f.x, f.y - ua * 40, 10 - ua * 3, 1, 0.3, ua > 0.7 ? 0.5 : 1); } c.fillStyle = f.col; for (i = 0; i < 6; i++) dpx(f.x + Math.sin(a * 0.02 + i) * 9, f.y - ((a * 0.08 + i * 8) % 44), 1, 1); break; }
      case 'puff': { c.fillStyle = f.col; for (i = 0; i < 6; i++) { var an4 = i / 6 * Math.PI * 2; disc(f.x + Math.cos(an4) * 10 * eo(u), f.y + Math.sin(an4) * 7 * eo(u), 3 * (1 - u) + 1, u > 0.6 ? 0.5 : 1); } c.fillStyle = '#FFFFFF'; if (a < 60) disc(f.x, f.y, 6); break; }
      case 'steam': { var rs2 = rng(f.seed); for (i = 0; i < 9; i++) { var dx = (rs2() - 0.5) * 30, rise = rs2() * 20 + 10; c.fillStyle = i & 1 ? '#C8D0DA' : COL.steam; disc(f.x + dx * eo(u), f.y - rise * eo(u), 2 + 3 * u, u > 0.5 ? 0.5 : 1); } break; }
      case 'wave': { var wx = f.x0 - a * 0.3, L3 = S.lanes[f.lane]; if (wx < -20) break; c.fillStyle = COL.redD; for (i = 0; i < 18; i++) c.fillRect(R(wx + i), L3.y - R(Math.max(0, 8 - Math.abs(i - 5) * 1.2)), 1, R(Math.max(1, 8 - Math.abs(i - 5) * 1.2))); c.fillStyle = COL.red; for (i = 0; i < 10; i++) c.fillRect(R(wx + i + 1), L3.y - R(Math.max(0, 6 - Math.abs(i - 4) * 1.3)), 1, 1); break; }
      case 'death': drawDeath(f, a, u); break;
      case 'flee': { fig(f.h, { anim: 'walkin', tick: (a / 70) | 0, x: f.x + a * 0.35, y: f.y }); break; }
      case 'bossShatter': drawBossShatter(f, a, u); break;
    }
  }
  function spike(x, y, dx, dy, Lg, Ws, col, a) { for (var s = 0; s <= Lg; s++) { var hw = Math.floor(Ws * (1 - s / Lg)); c.fillStyle = s < Lg * 0.35 && a < 50 ? COL.pale : col; c.fillRect(R(x + dx * s) - hw, R(y + dy * s) - hw, 2 * hw + 1, 2 * hw + 1); } }
  var BLK = {};
  function blocks(h, key) {   // a figure broken into its own 3 x 3 pixel blocks (rare kills)
    if (BLK[key]) return BLK[key]; var s = spr(h, 'hit', 1, true, '', ''), d = s.img.getContext('2d').getImageData(0, 0, s.img.width, s.img.height).data, out = [], w = s.img.width;
    for (var y = 0; y < s.img.height; y += 3) for (var x = 0; x < w; x += 3) { var o = (y * w + x + 1) * 4; for (var k = 0; k < 9 && !d[o + 3]; k++) o = ((y + ((k / 3) | 0)) * w + x + (k % 3)) * 4; if (d[o + 3] > 100) out.push({ x: x - s.fx, y: y - s.fy, c: 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')' }); }
    BLK[key] = out; return out;
  }
  function drawDeath(f, a, u) {
    var st = f.style, wh = S.T - f.T0w < 34;
    if (st === 'star') {   // launched up and away, spinning, then a twinkle
      if (a < 380) { var s = a / 1000; fig(f.h, { anim: a < 34 ? 'hit' : 'tumble', tick: a < 34 ? 1 : (a / 60) | 0, x: f.x + 160 * s, y: f.y - 260 * s + 500 * s * s, flip: true, mode: wh ? '#FFFFFF' : '' }); }
      else { var tw = a - 380; c.fillStyle = COL.pale; var L4 = 4 - tw / 20; if (L4 > 0) { pline(f.x + 61 - L4, f.y - 27, f.x + 61 + L4, f.y - 27, 1); pline(f.x + 61, f.y - 27 - L4, f.x + 61, f.y - 27 + L4, 1); } }
    } else if (st === 'split') {   // the legs stay, the top slides off
      var sp = spr(f.h, 'hit', 1, true, '', wh ? '#FFFFFF' : ''), cut = sp.fy - 26, slide = a < 80 ? 0 : Math.min(18, (a - 80) * 0.15), drop = a < 200 ? 0 : ei((a - 200) / 400) * 30;
      if (a < 420) c.drawImage(sp.img, 0, cut, sp.img.width, sp.img.height - cut, R(f.x - sp.fx), R(f.y - sp.fy + cut), sp.img.width, sp.img.height - cut);
      if (a < 600) c.drawImage(sp.img, 0, 0, sp.img.width, cut, R(f.x - sp.fx + slide), R(f.y - sp.fy + drop), sp.img.width, cut);
      if (a > 60 && a < 200) { c.fillStyle = '#FFFFFF'; c.fillRect(R(f.x - 12), R(f.y - 26 + 0), 26, 1); }
    } else if (st === 'shatter') {
      var bl = blocks(f.h, f.h.id), rr = rng(f.seed);
      if (a < 60) { fig(f.h, { anim: 'hit', tick: 1, x: f.x, y: f.y, flip: true, mode: wh ? '#FFFFFF' : '', outline: !wh && f.vari ? COL.violetL : '' }); return; }
      var t = (a - 60) / 1000; bl.forEach(function (b) { var vx = b.x * 6 + (rr() - 0.3) * 90, vy = -60 - rr() * 120 + b.y * 1.5, x = f.x + b.x + vx * t, y = f.y + b.y + vy * t + 420 * t * t; if (y > f.y + 4) y = f.y + 4; c.fillStyle = u > 0.7 && (b.x & 1) ? COL.ink : b.c; c.fillRect(R(x), R(y), u > 0.6 ? 2 : 3, u > 0.6 ? 2 : 3); });
    } else if (st === 'launch') {   // Oro sends him over the rail
      var s2 = a / 1000, x = f.x + (f.vx || 260) * s2, y = f.y + (f.vy || -200) * s2 + 380 * s2 * s2;
      fig(f.h, { anim: 'tumble', tick: (a / 50) | 0, x: x, y: y, flip: true }); c.fillStyle = COL.orange; for (var i = 1; i < 4; i++) dpx(x - i * 6 * (f.vx > 0 ? 1 : -1), y - 26 + i * 2, 0.5, 2);
    } else if (st === 'squash') {   // flattened under Brakka, then gone in a pop
      if (a < 150) fig(f.h, { anim: 'hit', tick: 1, x: f.x, y: f.y, flip: true, sx: 1.3, sy: 0.35 });
      else { var tw2 = a - 150; c.fillStyle = COL.pale; ring(f.x, f.y - 6, 4 + tw2 / 30, 1, 0.5, tw2 > 200 ? 0.5 : 1); }
    } else if (st === 'frog') {   // Sorrel's hex: he is a frog now, and he hops away
      var hop = Math.min(3, (a / 300) | 0), ha = (a % 300) / 300, fx3 = f.x + hop * 18 + ha * 18, fy3 = f.y - Math.sin(ha * Math.PI) * 10;
      frog(fx3, fy3);
    }
  }
  function frog(x, y) { var m = ['..g.g..', '.gwgwg.', 'gGgggGg', 'ggGGGgg', '.g...g.'], cl = { g: '#4CC06A', G: '#2A7A40', w: '#FFFFFF' }; x = R(x - 7); y = R(y - 10); c.fillStyle = COL.ink; c.fillRect(x - 1, y, 16, 10); for (var r = 0; r < 5; r++) for (var q = 0; q < 7; q++) { var ch = m[r][q]; if (ch === '.') continue; c.fillStyle = cl[ch]; c.fillRect(x + q * 2, y + r * 2, 2, 2); } }
  function drawBossShatter(f, a, u) {
    var bl = blocks(BOSS, 'boss'), rr = rng(f.seed), t = a / 1000;
    if (a < 120) { var b = S.boss; if (b) { fig(BOSS, { anim: 'stagger', tick: 0, x: f.x, y: f.y, flip: true, outline: '#FFFFFF' }); } return; }
    bl.forEach(function (b2) { var vx = b2.x * 4 + (rr() - 0.5) * 120, vy = -80 - rr() * 160, x = f.x + b2.x + vx * t, y = f.y + b2.y + vy * t + 360 * t * t; if (y > f.y + 6) y = f.y + 6; c.fillStyle = b2.c; c.fillRect(R(x), R(y), 3, 3); });
  }

  function drawProj(p) {
    var x = R(p.x), y = R(p.y), k = p.kind;
    if (p.king) { c.fillStyle = p.col; c.fillRect(x - 6, y, 6, 1); c.fillStyle = '#FFFFFF'; c.fillRect(x, y - 2, 2, 5); return; }
    if (k === 'crescent') { c.fillStyle = COL.cyanD; for (var i = 1; i < 4; i++) dpx(x - i * 4, y, 0.5, 2); c.fillStyle = COL.cyan; c.fillRect(x - 1, y - 5, 2, 11); c.fillRect(x + 1, y - 4, 1, 9); c.fillStyle = COL.cyanL; c.fillRect(x + 2, y - 3, 1, 7); }
    else if (k === 'hex') { c.fillStyle = COL.greenD; for (i = 1; i < 5; i++) dpx(x - i * 4, y + ((i + (S.T / 60 | 0)) % 3 - 1) * 2, 0.5, 2); c.fillStyle = COL.green; c.fillRect(x - 2, y - 1, 5, 3); c.fillRect(x - 1, y - 2, 3, 5); c.fillStyle = '#FFFFFF'; c.fillRect(x, y - 1, 1, 1); }
    else if (k === 'powder') { c.fillStyle = COL.smoke; for (i = 1; i < 4; i++) disc(x - i * 5, y, 2 - i * 0.4, 0.5); c.fillStyle = COL.orange; disc(x, y, 3); c.fillStyle = COL.fire; disc(x + 1, y - 1, 1); }
    else { c.fillStyle = '#9FB0C0'; for (i = 1; i < 4; i++) disc(x - i * 5, y - i, 3 - i * 0.6, 0.5); c.fillStyle = COL.steam; disc(x, y, 3); c.fillStyle = '#FFFFFF'; px(x, y - 1, 2, 1); }
  }

  function drawBoss() {
    var b = S.boss; if (!b || (b.dead && S.T - b.deadT > 120)) return;
    if (b.dead) return;
    var sw = b.swing ? S.G - b.swing.G0 : -1, an = 'idle', tk = Math.floor(S.T / 120) % 8, white = S.T - b.hitT < 34;
    if (sw >= 0) { an = sw < 450 ? 'windup' : 'attack'; tk = sw < 450 ? 0 : 6; }
    shadow(b.x, b.y, 30);
    fig(BOSS, { anim: an, tick: tk, x: b.x, y: b.y + (b.dropY || 0), flip: true, outline: white ? '#FFFFFF' : sw >= 0 && sw < 450 && ((sw / 60) | 0) % 2 ? COL.red : '' });
  }
  function drawKing() {
    var k = S.king; if (!k) return;
    var rise = k.rise || 0, sink = k.sink || 0, y = k.y + R((1 - rise) * 170 + sink * 170), white = S.T - k.hitT < 34;
    c.save(); c.beginPath(); c.rect(0, 0, W, 186); c.clip();
    fig(KING, { anim: 'idle', tick: Math.floor(S.T / 140) % 8, x: k.x, y: y, flip: true, outline: white ? '#FFFFFF' : '' });
    c.restore();
    c.fillStyle = '#3A1020'; c.fillRect(150, 184, W - 150, 11); c.fillStyle = '#C83A30'; for (var x = 150; x < W; x += 3) c.fillRect(x, 184 + R(Math.sin(x * 0.2 + S.T * 0.01)), 2, 1);   // the sea he came out of, breaking over the deck edge
  }
  function drawOthers() {
    S.others.forEach(function (p, i) {
      var a = S.T - p.T0; if (a < 0) return;
      var lv = p.leaveT ? S.T - p.leaveT : -1, y = a < 260 ? lerp(-20, p.y, ei(a / 260)) : p.y; if (lv > 0) y = p.y - ei(lv / 700) * 200;
      // their crews, three dark shapes stacked behind each hero (still: cheap)
      for (var q = 2; q >= 0; q--) { var cx = p.x - 10 - q * 8, cy = y - 5 - q * 5; if (cy < -60) continue; fig(p.crew[q], { anim: 'idle', tick: 0, x: cx, y: cy, mode: q === 0 ? '#22284A' : '#1A1E3A' }); }
      var leap = p.leapT && S.T - p.leapT < 420 ? Math.sin((S.T - p.leapT) / 420 * Math.PI) * 22 : 0;
      var shot = S.T - (p.atkT || -9999) < 300;
      fig(p.h, { anim: lv > 0 ? 'jump' : leap ? 'jump' : shot ? 'flurry_c' : 'idle', tick: shot ? 1 : Math.floor((S.T + i * 90) / 100) % 8, x: p.x, y: y - leap, trail: p.col });
      // their colour: a pennant, it flashes when they tap
      var on = S.T - p.tapT < 160; c.fillStyle = COL.ink; c.fillRect(p.x - 13, y - 64, 1, 12); c.fillStyle = on ? '#FFFFFF' : p.col; c.fillRect(p.x - 12, y - 64, 6, 4);
      if (on) { c.fillStyle = p.col; ring(p.x - 9, y - 62, 5 + (S.T - p.tapT) / 30, 1, 1, 0.5); }
      if (p.chestT && S.T - p.chestT < 2200 && !(lv > 0)) { var ca = S.T - p.chestT, cy2 = y - 70 - Math.min(8, ca / 40); c.fillStyle = COL.gold; ring(p.x, cy2, 6 + ((ca / 80) | 0) % 3, 1, 1, 0.5); c.fillStyle = COL.ink; c.fillRect(p.x - 4, cy2 - 3, 9, 7); c.fillStyle = COL.wood; c.fillRect(p.x - 3, cy2 - 2, 7, 5); c.fillStyle = COL.gold; c.fillRect(p.x - 3, cy2, 7, 1); }
    });
  }

  /* ============================================================ the HUD (pictures, digits, at most eight words) */
  var ICON = {
    style: ['..........', '..ss.ss...', '.sSSsSSs..', '.sSSsSSss.', 'ssssssssss', 'sSSSSSSSss', 'ssssssssss', '.sssssssss', '..ssssss..', '...cccc...'],
    weapon: ['.........w', '........wl', '.......wl.', '......wl..', '.....wl...', '..g.wl....', '...gw.....', '...bgg....', '..bb..g...', '.bb.......'],
    ult: ['....y.....', '....Y.....', '...yYy....', '...YWY....', 'yyYYWYYyy.', '.yYWWWYy..', '..yYWYy...', '..yYYYy...', '.yYy.yYy..', '.yy...yy..'],
    lock: ['...oooo...', '..o....o..', '..o....o..', '.oooooooo.', '.oggggggo.', '.oggoogg o', '.ogggoggo.', '.oggggggo.', '.oooooooo.', '..........']
  };
  var ICOL = { s: '#FFD0A0', S: '#C98A5C', c: '#5FD4FF', w: '#C8F4FF', l: '#FFFFFF', b: '#7A4E2C', g: '#8A8498', y: '#7FD4FF', Y: '#3C96FF', W: '#FFFFFF', o: COL.ink };
  function iconMap(map, x, y, k) { for (var r = 0; r < map.length; r++) for (var q = 0; q < map[r].length; q++) { var ch = map[r][q]; if (ch === '.' || ch === ' ') continue; c.fillStyle = ICOL[ch] || '#FFFFFF'; c.fillRect(x + q * k, y + r * k, k, k); } }
  function drawIcons() {
    SKILLS.forEach(function (n, i) {
      var x = ICX[i], y = ICY, rd = ready(n), pop = S.T - (S.iconPop[n] || -9999), dn = S.T - (S.deny[n] || -9999), shx = dn < 200 ? R(Math.sin(dn * 0.12) * 2) : 0, push = pop < 120 ? 1 : 0;
      x += shx; y += push;
      c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1, IS + 2, IS + 2);
      var big = n === 'ult' || n === 'fruit';
      c.fillStyle = rd ? (big ? '#3A2A10' : '#20304A') : '#151A2E'; c.fillRect(x, y, IS, IS);
      if (n === 'fruit') { if (S.owned.fruit) drawFruit(x + 11, y + 11, 2); else iconMap(ICON.lock, x + 1, y + 1, 2); }
      else iconMap(ICON[n], x + 1, y + 1, 2);
      if (S.owned[n] && !rd) {   // charging: the dark part drains from the top
        var left = clamp((S.cdEnd[n] - S.G) / KN.cd[n], 0, 1); if (S.cdEnd[n] - S.G > 1e8) left = 1; c.fillStyle = 'rgba(5,7,15,0.62)'; c.fillRect(x, y, IS, R(IS * left));
      }
      c.fillStyle = rd ? (((S.T / 220) | 0) % 2 ? COL.gold : COL.goldL) : '#3A4060'; c.fillRect(x, y, IS, 1); c.fillRect(x, y + IS - 1, IS, 1); c.fillRect(x, y, 1, IS); c.fillRect(x + IS - 1, y, 1, IS);
      if (dn < 300) { c.fillStyle = '#FFFFFF'; ring(x + IS / 2, y + IS / 2, 13 + dn / 40, 1, 1, 0.5); }
      if (pop < 300) { c.fillStyle = big ? COL.gold : COL.cyanL; ring(x + IS / 2, y + IS / 2, 12 + pop / 15, 2, 1, pop > 150 ? 0.5 : 1); }
    });
  }
  function drawHud() {
    // the SEA KING clock: visible from the first frame
    var left = Math.max(0, S.mode === 'raid' || S.mode === 'raidIntro' ? 0 : (S.raidFired ? S.raidNext : KN.raidAt) - S.T), sec = Math.ceil(left / 1000), cb = S.T - S.clockBump;
    var x = CLOCK.x, y = CLOCK.y + (cb < 120 ? 1 : 0), hot = sec <= 10;
    c.fillStyle = COL.ink; c.fillRect(x - 1, y - 1, 16, 14); c.fillStyle = hot && ((S.T / 250) | 0) % 2 ? '#C83A30' : '#4A1830'; c.fillRect(x, y, 14, 12);
    iconMap(['y.y.y', 'yYyYy', 'YYYYY'], x + 2, y + 3, 2); ICOL.y = '#FFD23C'; ICOL.Y = '#C98A1C';
    var prog = 1 - left / (S.raidFired ? KN.raidEvery : KN.raidAt); c.fillStyle = '#FF6A6A'; c.fillRect(x, y + 11, R(14 * clamp(prog, 0, 1)), 1);
    ICOL.y = '#7FD4FF'; ICOL.Y = '#3C96FF';
    text(Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2), x + 18, y + 1, 2, hot ? '#FF6A6A' : '#FFC8C8', 'l');
    // the chest and the stage bar under it
    if (!S.chest.open) { var bt = S.T - S.chest.bumpT, pk = S.T - S.chest.peekT; drawChest(CHEST.x, CHEST.y - (bt < 100 ? 2 : 0), 2, { shake: pk < 300 ? R(Math.sin(pk * 0.1) * 2) : 0, glow: S.chest.items.length ? RAR[S.chest.items.reduce(function (m, it) { return Math.max(m, it.rar); }, 0)].c : null }); }
    var bx = CHEST.x - 17, by = CHEST.y + 17; c.fillStyle = COL.ink; c.fillRect(bx - 1, by - 1, 36, 5); c.fillStyle = '#2A2240'; c.fillRect(bx, by, 34, 3); c.fillStyle = COL.gold; c.fillRect(bx, by, R(34 * clamp(S.stageKills / KN.stageKills, 0, 1)), 3); c.fillStyle = COL.goldL; c.fillRect(bx, by, R(34 * clamp(S.stageKills / KN.stageKills, 0, 1)), 1);
    // coins
    var b = S.T - S.bump; coin(COUNTER.x, COUNTER.y + 1, ((S.T / 90) | 0) % 4);
    text(String(R(S.coinShown)), COUNTER.x + 7, COUNTER.y - (b < 80 ? 1 : 0), 2, b < 80 ? '#FFFFFF' : COL.gold, 'l');
    // the book corner: what you have found (rarities on top, enemy variants under)
    var bk = S.T - S.book.bumpT, X0 = BOOK.x, Y0 = BOOK.y - (bk < 120 ? 1 : 0);
    c.fillStyle = COL.ink; c.fillRect(X0 - 1, Y0 - 1, 15, 14); c.fillStyle = '#7A2A30'; c.fillRect(X0, Y0, 13, 12); c.fillStyle = '#A83A40'; c.fillRect(X0, Y0, 13, 2); c.fillStyle = '#F0E8D8'; c.fillRect(X0 + 12, Y0 + 1, 1, 11); c.fillStyle = COL.gold; c.fillRect(X0 + 4, Y0 + 4, 5, 4);
    for (var r = 0; r < 6; r++) { c.fillStyle = COL.ink; c.fillRect(X0 + 16 + r * 6, Y0, 5, 5); c.fillStyle = S.book.rar[r] ? RAR[r].c : '#2A2240'; c.fillRect(X0 + 17 + r * 6, Y0 + 1, 3, 3); if (S.book.rar[r] && bk < 300) { c.fillStyle = '#FFFFFF'; c.fillRect(X0 + 17 + r * 6, Y0 + 1, 3, 1); } }
    for (r = 0; r < 3; r++) { c.fillStyle = COL.ink; c.fillRect(X0 + 16 + r * 6, Y0 + 7, 5, 5); c.fillStyle = S.book.vari[r] ? COL.violet : '#2A2240'; c.fillRect(X0 + 17 + r * 6, Y0 + 8, 3, 3); }
    S.bookFly.forEach(function (f) { var u = ei((S.T - f.T0) / 600); c.fillStyle = f.col; disc(lerp(f.x, X0 + 6, u), lerp(f.y, Y0 + 6, u) - Math.sin(u * Math.PI) * 20, 2); c.fillStyle = '#FFFFFF'; px(lerp(f.x, X0 + 6, u), lerp(f.y, Y0 + 6, u) - Math.sin(u * Math.PI) * 20); });
    drawIcons();
    // boss and raid bars
    if (S.mode === 'boss' && S.boss) bar(S.boss.hp / S.boss.max, COL.red, COL.redD, 'skull');
    if ((S.mode === 'raid' || S.mode === 'raidIntro') && S.king) { bar(S.king.hp / S.king.max, '#FF3C6E', '#8A1030', 'crown');
      if (S.mode === 'raid' && S.chain > 0 && !busyCut()) { var ca = S.T - S.chainStepT, sc = ca < 90 ? 4 : 3; text('x' + S.chain, S.king.x - 80, 52, sc, S.chain >= 4 ? COL.gold : COL.pale, 'c', S.chain >= 4 ? COL.goldD : '#8A8498'); for (var q = 0; q < 5; q++) { c.fillStyle = COL.ink; c.fillRect(S.king.x - 96 + q * 7, 72, 6, 4); c.fillStyle = q < S.chain ? COL.gold : '#2A2240'; c.fillRect(S.king.x - 95 + q * 7, 73, 4, 2); } }
    }
  }
  function textW(str, s) { return textImg(str, s, COL.gold).width; }
  function coin(x, y, f) { var w = [5, 3, 1, 3][f]; c.fillStyle = COL.ink; c.fillRect(R(x - w / 2) - 1, y - 1, w + 2, 9); c.fillStyle = COL.gold; c.fillRect(R(x - w / 2), y, w, 7); c.fillStyle = COL.goldL; c.fillRect(R(x - w / 2), y, Math.max(1, w - 2), 2); c.fillStyle = COL.goldD; c.fillRect(R(x - w / 2), y + 6, w, 1); }
  function bar(u, col, dark, icon) { var x = 168, y = 33, w = 150; u = clamp(u, 0, 1); c.fillStyle = COL.ink; c.fillRect(x - 2, y - 2, w + 4, 8); c.fillStyle = '#2A0A14'; c.fillRect(x, y, w, 4); c.fillStyle = col; c.fillRect(x, y, R(w * u), 4); c.fillStyle = dark; c.fillRect(x, y + 3, R(w * u), 1); if (icon === 'skull') skull(x + w + 5, y - 3, 2); else { c.fillStyle = COL.ink; c.fillRect(x + w + 3, y - 3, 14, 10); iconMap(['y.y.y', 'yYyYy', 'YYYYY'], x + w + 4, y - 2, 2); } }

  /* ============================================================ render */
  var disp, dctx, buf, INK = null;
  function render() {
    S.texts = []; c = buf.getContext('2d'); c.imageSmoothingEnabled = false;
    drawBg();
    if (S.king) drawKing();
    drawOthers();
    drawBoss();
    S.fx.forEach(function (f) { if (f.k === 'wave') drawFx(f); });
    S.lanes.forEach(function (L) { drawLane(L); S.fx.forEach(function (f) { if (f.clk === L.i) drawFx(f); }); });
    S.fx.forEach(function (f) { if (f.clk === 'T' || f.clk === 'G') if (f.k !== 'wave') drawFx(f); });
    S.proj.forEach(drawProj);
    S.orbs.forEach(drawOrb);
    S.acts.forEach(function (o) { if (o.draw && !o.layer) o.draw(o); });
    S.acts.forEach(function (o) { if (o.draw && o.layer === 'over') o.draw(o); });
    S.coins.forEach(drawCoin);
    S.nums.forEach(function (n) { var a = S.T - n.T0, sc = a < 100 ? n.s + 1 : n.s; text(n.v, n.x, n.y - a * 0.012, sc, n.col, 'c'); });
    drawHud();
    S.acts.forEach(function (o) { if (o.draw && o.layer === 'top') o.draw(o); });
    if (S.ink) inkFrame();
    S.flashes.forEach(function (f) { var a = S.T - f.T0; if (f.kind === 'invert') { var im = c.getImageData(0, 0, W, H), d = im.data; for (var i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; } c.putImageData(im, 0, 0); } else { c.fillStyle = f.col; c.globalAlpha = f.a * (1 - a / f.dur); c.fillRect(0, 0, W, H); c.globalAlpha = 1; } });
    // shake: whole pixels, fading
    var ox = 0, oy = 0; S.shakes.forEach(function (s) { var ra = S.T - s.T0, fall = 1 - ra / s.dur, idx = Math.floor(ra / 33); ox += R(s.amp * fall * fall * Math.sin(idx * 2.3)); oy += R(s.amp * 0.6 * fall * fall * Math.cos(idx * 1.7)); });
    ox = clamp(ox, -8, 8); oy = clamp(oy, -6, 6);
    dctx.fillStyle = '#05070F'; dctx.fillRect(0, 0, W, H); dctx.drawImage(buf, ox, oy);
    S.wordsMax = Math.max(S.wordsMax, countWords());
  }
  function countWords() { var n = 0; S.texts.forEach(function (s) { s.split(/\s+/).forEach(function (w) { if (/[A-Z]/.test(w)) n++; }); }); return n; }
  function drawCoin(cn) {
    var a = S.T - cn.T0, x, y;
    if (a < cn.burst) { var s = Math.min(a, 260) / 1000; x = cn.x + cn.vx * s; y = cn.y + cn.vy * s + 500 * s * s; }
    else { var u = ei((a - cn.burst) / cn.fly), s2 = 0.26; var bx = cn.x + cn.vx * s2, by = cn.y + cn.vy * s2 + 500 * s2 * s2; x = lerp(bx, COUNTER.x, u); y = lerp(by, COUNTER.y + 4, u) - Math.sin(u * Math.PI) * 18; }
    coin(R(x), R(y), ((a / 80 + cn.spin) | 0) % 4);
  }
  function drawOrb(o) {
    var a = S.T - o.T0, R0 = RAR[o.d.rar], x = o.x, y = o.y;
    if (a < o.beam) {   // COLOUR FIRST: the beam stands up out of the fallen foe
      var u = clamp(a / 160, 0, 1), top = R(lerp(y, o.d.rar >= 2 ? 0 : y - 20, eo(u))), w = o.d.rar >= 2 ? 2 + o.d.rar : 1;
      if (o.d.rar >= 2) { c.fillStyle = R0.d; c.fillRect(R(x - w - 1), top, 2 * w + 3, R(y - top)); c.fillStyle = R0.c; c.fillRect(R(x - w), top, 2 * w + 1, R(y - top)); c.fillStyle = R0.l; c.fillRect(R(x) - 1, top, 2, R(y - top)); }
      c.fillStyle = R0.c; disc(x, y - (o.d.rar >= 2 ? 0 : a * 0.05), 3 + (o.d.rar >= 3 ? 1 : 0)); c.fillStyle = R0.l; disc(x, y - (o.d.rar >= 2 ? 0 : a * 0.05), 1);
      if (o.d.rar >= 3) { c.fillStyle = R0.c; for (var i = 0; i < 8; i++) { var an = i / 8 * Math.PI * 2 + a * 0.004; for (var s = 6; s < 14 + o.d.rar * 2; s += 2) dpx(x + Math.cos(an) * s, y + Math.sin(an) * s, 0.5); } }
      return;
    }
    var f = clamp((a - o.beam) / o.fly, 0, 1), sx = o.x, sy = o.y - (o.d.rar >= 2 ? 0 : o.beam * 0.05), tx = CHEST.x, ty = CHEST.y, px2 = lerp(sx, tx, eo(f)), py2 = lerp(sy, ty, eo(f)) - Math.sin(f * Math.PI) * 30;
    for (var k = 1; k < 5; k++) { var f2 = Math.max(0, f - k * 0.05); c.fillStyle = k < 3 ? R0.c : R0.d; dpx(lerp(sx, tx, eo(f2)), lerp(sy, ty, eo(f2)) - Math.sin(f2 * Math.PI) * 30, k < 3 ? 1 : 0.5, 2); }
    c.fillStyle = COL.ink; disc(px2, py2, 4); c.fillStyle = R0.c; disc(px2, py2, 3); c.fillStyle = R0.l; px(px2 - 1, py2 - 1, 2, 2);
  }
  function inkFrame() {   // paper and ink, one pink thing: the very rare drop stops the screen
    var im = c.getImageData(0, 0, W, H), d = im.data, P0 = rgb(COL.paper), I0 = rgb(COL.ink);
    for (var i = 0; i < d.length; i += 4) { var l = d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15, q = l > 92 ? P0 : I0; d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }
    c.putImageData(im, 0, 0);
    var a = S.T - S.ink.T0, x = S.ink.x, y = S.ink.y, R0 = RAR[5], top = R(lerp(y, 0, eo(a / 220))), w = 5 + R(Math.sin(a * 0.02) * 1);
    c.fillStyle = R0.d; c.fillRect(R(x - w - 2), top, 2 * w + 5, R(y - top)); c.fillStyle = R0.c; c.fillRect(R(x - w), top, 2 * w + 1, R(y - top)); c.fillStyle = R0.l; c.fillRect(R(x) - 1, top, 3, R(y - top));
    c.fillStyle = R0.c; for (var k = 0; k < 12; k++) { var an = k / 12 * Math.PI * 2 + a * 0.002, L = 18 + (k % 3) * 10; for (var s = 8; s < L; s += 2) dpx(x + Math.cos(an) * s, y + Math.sin(an) * s, s > L - 6 ? 0.5 : 1); }
    c.fillStyle = COL.ink; disc(x, y, 6); c.fillStyle = R0.c; disc(x, y, 5); c.fillStyle = R0.l; disc(x - 1, y - 1, 2);
  }

  /* ============================================================ input: every tap answers */
  function toArt(e) { var r = disp.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  function inR(p, x, y, w, h) { return p.x >= x && p.x < x + w && p.y >= y && p.y < y + h; }
  function onDown(e) {
    audioOK = true; var p = toArt(e), res = tapAt(p); note('tap', res);
  }
  function tapAt(p) {
    for (var i = 0; i < 4; i++) if (inR(p, ICX[i] - 1, ICY - 1, IS + 2, IS + 2)) {
      var n = SKILLS[i];
      if (ready(n)) { if (S.heroAct || busyCeremony() || S.freezeLanes) { S.queued = n; S.iconPop[n] = S.T; snd('ui_tap', 0.4, 1.2); return n + ':queued'; } S.queued = n; heroBrain(); if (S.heroAct && S.heroAct.kind === n) return n + ':fire'; S.queued = n; return n + ':queued'; }
      S.deny[n] = S.T; snd('ui_tap', 0.3, 0.7); return n + ':charging';
    }
    if (inR(p, CHEST.x - 22, CHEST.y - 22, 44, 44)) { var rv = S.acts.filter(function (o) { return o.kind === 'reveal'; })[0]; if (rv) { rv.t0 -= 250; return 'chest:skip'; } S.chest.peekT = S.T; snd('ui_tap', 0.4, 0.9); return 'chest:peek' + S.chest.items.length; }
    if (inR(p, BOOK.x - 3, BOOK.y - 3, 56, 18)) { S.book.bumpT = S.T; snd('ui_tap', 0.4, 1.1); return 'book:bump'; }
    if (inR(p, CLOCK.x - 3, CLOCK.y - 3, 50, 18)) { S.clockBump = S.T; snd('ui_tap', 0.4, 0.8); return 'clock:bump'; }
    if ((S.mode === 'raid') && S.king && p.x > S.king.x - 150) { var L3 = S.lanes[3]; L3.atkT = L3.g; L3.atkN++; kingHit(KN.dmg.tap, S.king.x - 70 + rnd(-10, 10), 60 + rnd(0, 60), COL.cyanL, true); chainTap('you', true); fx({ k: 'arc', x: S.king.x - 70, y: 80 + rnd(-10, 20), r: 16, a0: -1.2, a1: 1.3, th: 3, life: 200 }); return 'king:hit' + S.chain; }
    if (S.mode === 'boss' && S.boss && inR(p, S.boss.x - 40, S.boss.y - 100, 90, 104)) { var L4 = S.lanes[3]; L4.atkT = L4.g; L4.atkN++; bossHit(KN.dmg.tap, S.boss.x - 20, S.boss.y - 50 + rnd(-20, 20), COL.cyanL, true); return 'boss:hit'; }
    for (var j = 3; j >= 0; j--) {   // a mate: cheer him on (his signature charges faster); the hero: an extra shot
      var L = S.lanes[j], ax = L.ax + L.shift;
      if (inR(p, ax - 16, L.y - 54, 34, 58)) { L.tapT = S.T; if (j < 3) { L.charge = Math.min(1, L.charge + KN.sigTap); snd('ding', 0.3, 1.3); return L.d.who + ':cheer'; } shoot(L, true); L.atkT = L.g; L.atkN++; snd('cast', 0.3, 1.5); return 'hero:shot'; }
    }
    for (j = 3; j >= 0; j--) { var L2 = S.lanes[j], f = L2.foe; if (f && inR(p, foeX(f, L2) - 18, L2.y - 56, 36, 60)) { if (shoot(L2, true)) { L2.atkT = L2.g; L2.atkN++; L2.tapT = S.T; snd('cast', 0.3, 1.3); return 'foe:shot' + j; } return 'foe:locked'; } }
    fx({ k: 'ring', x: p.x, y: p.y, r0: 1, r1: 8, th: 1, col: COL.pale, life: 220 }); return 'bg:ripple';
  }

  /* ============================================================ loop, boot, API */
  var last = 0, frames = [];
  function frame(now) {
    var dt = last ? Math.min(100, now - last) : 16; last = now;
    frames.push(now); while (frames.length && now - frames[0] > 1000) frames.shift();
    if (!S.paused) advance(dt * S.speed);
    render();
    requestAnimationFrame(frame);
  }
  function fit() { var k = Math.floor(Math.min(innerWidth / W, innerHeight / H)); if (k < 1) k = Math.min(innerWidth / W, innerHeight / H); disp.style.width = W * k + 'px'; disp.style.height = H * k + 'px'; disp.style.marginLeft = -W * k / 2 + 'px'; disp.style.marginTop = -H * k / 2 + 'px'; }
  function warm() {
    var jobs = [];
    LANES.forEach(function (d) { var h = d.who === 'hero' ? HERO : MATES[d.who]; ['idle', d.atk === 'flurry' ? 'flurry_a' : d.atk].forEach(function (an) { for (var i = 0; i < ticks(h, an); i++) jobs.push([h, an, i, false, d.trail]); }); });
    FOES.forEach(function (id) { ['idle', 'walkin', 'hit', 'windup'].forEach(function (an) { for (var i = 0; i < ticks(FOEH[id], an); i++) jobs.push([FOEH[id], an, i, true, '']); }); });
    jobs.forEach(function (j) { spr(j[0], j[1], j[2], j[3], j[4], ''); });
  }
  function warmLater() {   // the boss, the Sea King, the other players and every skill pose are drawn ahead, a few at a time, so no frame stalls when they arrive
    var jobs = [], add = function (h, an, fl, tr, md, n) { for (var i = 0; i < (n || ticks(h, an)); i++) jobs.push([h, an, i, fl, tr || '', md || '']); };
    LANES.forEach(function (d) { var h = d.who === 'hero' ? HERO : MATES[d.who]; ['crouch', 'dash', 'palm', 'jump', 'fall', 'land', 'downslash', 'cast', 'attack', 'flurry_a', 'flurry_b', 'flurry_c'].forEach(function (an) { add(h, an, false, d.trail); }); });
    FOES.forEach(function (id) { ['tumble', 'windup'].forEach(function (an) { add(FOEH[id], an, true); }); add(FOEH[id], 'hit', true, '', '#FFFFFF'); add(FOEH[id], 'idle', true, '', '#FFFFFF'); add(FOEH[id], 'walkin', true, '', '#FFFFFF'); jobs.push(['blk', id]); });
    add(BOSS, 'idle', true, '', '', 8); add(BOSS, 'windup', true, '', '', 1); add(BOSS, 'windup', true, '', COL.red, 1); jobs.push([BOSS, 'attack', 6, true, '', '']); add(BOSS, 'idle', true, '', '#FFFFFF', 8); jobs.push([BOSS, 'stagger', 0, true, '', '']); jobs.push([BOSS, 'stagger', 0, true, '', '#FFFFFF']); jobs.push(['blkb']);
    add(KING, 'idle', true, '', '', 8); add(KING, 'idle', true, '', '#FFFFFF', 8);
    OTHERS.forEach(function (h, i) { var col = ['#FF6A6A', '#7CF29A', '#FFD23C', '#AF5AFF', '#5FD4FF'][i]; add(h, 'idle', false, col, '', 8); add(h, 'jump', false, col); add(h, 'flurry_c', false, col); CREWS[i].forEach(function (m, q) { jobs.push([m, 'idle', 0, false, '', q === 0 ? '#22284A' : '#1A1E3A']); }); });
    var i = 0; setTimeout(function go() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 4) { var j = jobs[i++]; if (j[0] === 'blk') blocks(FOEH[j[1]], j[1]); else if (j[0] === 'blkb') blocks(BOSS, 'boss'); else spr(j[0], j[1], j[2], j[3], j[4], j[5]); } if (i < jobs.length) setTimeout(go, 40); else note('warm', jobs.length); }, 7000);
  }
  function boot() {
    P = window.PEOPLE; HERO = P.avatar(); HERO.sz = 'n';
    ['brakka', 'oro', 'sorrel'].forEach(function (id) { MATES[id] = P.crewmate(id); MATES[id].sz = 'n'; });
    FOES.forEach(function (id) { FOEH[id] = P.enemy(id); FOEH[id].sz = 'n'; });
    BOSS = P.boss('brasswick'); BOSS.sz = 'half'; KING = P.boss('leviathan'); KING.sz = 'big';
    for (var i = 0; i < KN.others; i++) { var h = P.random(101 + i * 7); h.sz = 'n'; OTHERS.push(h); var cr = []; for (var q = 0; q < 3; q++) { var m = P.random(300 + i * 11 + q); m.sz = 'n'; m.id = 'crew' + i + q; cr.push(m); } CREWS.push(cr); h.id = 'oth' + i; }
    disp = document.getElementById('toy'); dctx = disp.getContext('2d'); dctx.imageSmoothingEnabled = false; buf = mk(W, H);
    fit(); addEventListener('resize', fit);
    fresh(); warm();
    S.silent = true; advance(1400); S.silent = false;   // opens already fighting: shots in the air, foes mid-fight
    S.T0show = S.T;
    disp.addEventListener('pointerdown', onDown);
    window.TOY.ready = true; requestAnimationFrame(frame); warmLater();
  }
  window.TOY = {
    ready: false, KN: KN,
    pause: function (on) { S.paused = !!on; return S.paused; },
    speed: function (x) { if (x !== undefined) S.speed = clamp(+x, 0.1, 8); return S.speed; },
    advance: function (ms) { advance(ms); render(); return R(S.T); },
    render: function () { render(); },
    state: function () {
      var kt = S.killT;
      return { T: R(S.T), mode: S.mode, kills: S.kills, drops: S.drops.slice(), dropsMade: S.dropN, lucky: S.lucky, rollDone: S.rollDone, bossWon: S.bossWon, raidFired: S.raidFired, raidWon: S.raidWon, cutins: S.cutins, coins: S.coinTotal, book: JSON.parse(JSON.stringify(S.book)), fps: frames.length, wordsMax: S.wordsMax, minText: S.minText, chest: S.chest.items.length, acts: S.acts.map(function (o) { return o.kind; }), log: S.log, killT: kt };
    },
    targets: function () {
      var r = disp.getBoundingClientRect(), k = r.width / W, o = {}, at = function (x, y) { return [r.left + x * k, r.top + y * k]; };
      SKILLS.forEach(function (n, i) { o[n] = at(ICX[i] + IS / 2, ICY + IS / 2); });
      o.chest = at(CHEST.x, CHEST.y); o.book = at(BOOK.x + 6, BOOK.y + 6); o.clock = at(CLOCK.x + 14, CLOCK.y + 6);
      S.lanes.forEach(function (L) { o[L.d.who] = at(L.ax + L.shift, L.y - 28); if (L.foe) o['foe' + L.i] = at(foeX(L.foe, L), L.y - 28); });
      if (S.king) o.king = at(S.king.x - 60, 100); if (S.boss) o.boss = at(S.boss.x, S.boss.y - 50);
      return o;
    },
    words: function () { return countWords(); },
    isReady: function (n) { return ready(n); },
    errors: function () { return P ? P.errors.slice() : []; },
    test: { jump: function (ms) { S.silent = true; advance(ms); S.silent = false; render(); return R(S.T); } }
  };
  window.addEventListener('DOMContentLoaded', function () { window.PEOPLE.ready(boot); });
})();
