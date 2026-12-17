/* REROLL TOY: the lottery ceremony (brief 003). FEEL only: one verb, ROLL. Read NOTES.md first.
   Everything on screen is a pure function of (the roll's plan, ms since the press), so a strip can seek to any exact moment.
   Art: a 320 x 180 scene canvas shown at 4x (one art px = 4 screen px); text is drawn on the 1280 x 720 canvas on top.
   Hooks: TOY.test.roll('mythical', 'STARLIT'), TOY.auto(true), TOY.fast(true), TOY.test.pause(true) + TOY.test.seek(ms), TOY.words(), TOY.errors. */
(function () {
  'use strict';
  var W = 320, H = 180, K = 4;
  var main = document.getElementById('c'), M = main.getContext('2d');
  var art = document.createElement('canvas'); art.width = W; art.height = H; var A = art.getContext('2d');
  var hcv = document.createElement('canvas'); hcv.width = W; hcv.height = H; var HC = hcv.getContext('2d'); HC.imageSmoothingEnabled = false;
  var fxc = document.createElement('canvas'); fxc.width = W; fxc.height = H; var FXC = fxc.getContext('2d');
  M.imageSmoothingEnabled = false; A.imageSmoothingEnabled = false;
  var TOY = window.TOY = { errors: [] };
  window.addEventListener('error', function (e) { TOY.errors.push(String(e.message)); });

  /* ================= KNOBS (all numbers live here) ================= */
  var RAR = ['common', 'rare', 'epic', 'legendary', 'mythical'];
  var RNAME = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL'];
  var ODDS = [40, 27, 18, 10, 5];                 // generous on purpose (brief): everything is seen quickly
  var FINISH_CHANCE = 0.45;
  var FAST = 0.42;                                 // the fast-roll toggle scales every beat by this
  var T = { haul: 300, rattle: [320, 480, 640, 820], burst: [260, 300, 340], black: 520, burst4: 320, rise: 950, fail: 0.9, clunk: 100, open: 320,
    show: [650, 800, 950, 1300, 1600], spin: 1300, skin: 700, noskin: 300, stamp: 1050, rest: 400 };
  var SERIAL0 = { lanternglaive: 288, tidecleaver: 301, krakenspine: 6, openeye: 11 };
  var VOL = 0.3;

  /* ================= small helpers ================= */
  function hh(a, b) { var x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
  var rgbC = {};
  function rgb(h) { if (rgbC[h]) return rgbC[h]; var n = parseInt(h.slice(1), 16); return (rgbC[h] = [n >> 16 & 255, n >> 8 & 255, n & 255]); }
  function hex(c) { return '#' + ((1 << 24) | (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2])).toString(16).slice(1); }
  function mixc(a, b, f) { var x = rgb(a), y = rgb(b); return hex([x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f, x[2] + (y[2] - x[2]) * f]); }
  function dark(h, f) { var c = rgb(h); return hex([c[0] * f, c[1] * f, c[2] * f]); }
  function R(x, y, w, h, c, a) { if (a !== undefined) A.globalAlpha = a; A.fillStyle = c; A.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); if (a !== undefined) A.globalAlpha = 1; }
  function disc(cx, cy, r, c) { for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); R(cx - w, cy + dy, w * 2 + 1, 1, c); } }
  function step(f, n) { return Math.floor(Math.max(0, Math.min(1, f)) * n) / n; }          // stepped fades: pixel games move in steps
  function eo(p) { p = Math.max(0, Math.min(1, p)); return 1 - Math.pow(1 - p, 3); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var COL = ['#9aa3ad', '#3f8cff', '#a65cff', '#ffc23a', '#ff3d78'];

  /* per-pixel layer (rays, rings, beams): whole pixels, no smoothing */
  function Layer() { this.img = FXC.createImageData(W, H); this.d = new Uint32Array(this.img.data.buffer); this.used = false; }
  Layer.prototype.clear = function () { if (this.used) { this.d.fill(0); this.used = false; } };
  Layer.prototype.set = function (x, y, c, a) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; var al = Math.round(clamp(a === undefined ? 1 : a, 0, 1) * 255), cc = rgb(c); this.d[y * W + x] = ((al << 24) | (cc[2] << 16) | (cc[1] << 8) | cc[0]) >>> 0; this.used = true; };
  Layer.prototype.blit = function (op) { if (!this.used) return; FXC.putImageData(this.img, 0, 0); A.save(); if (op) A.globalCompositeOperation = op; A.drawImage(fxc, 0, 0); A.restore(); };
  var LB = new Layer(), LT = new Layer();
  function rays(L, cx, cy, col, n, rot, r0, r1, alpha, col2) {
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) { var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy); if (d < r0 || d > r1) continue;
      var a = (Math.atan2(dy, dx) + rot) / (Math.PI * 2) * n, band = ((a % 1) + 1) % 1, k = Math.floor(((a % n) + n) % n);
      if (band < 0.42) L.set(x, y, col2 && k % 2 ? col2 : col, alpha * (1 - step((d - r0) / (r1 - r0), 4) * 0.75)); } }
  function ring(L, cx, cy, rad, w, col, a) { var r1 = rad + w; for (var y = Math.max(0, Math.floor(cy - r1)); y < Math.min(H, cy + r1 + 1); y++) for (var x = Math.max(0, Math.floor(cx - r1)); x < Math.min(W, cx + r1 + 1); x++) { var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)); if (d >= rad && d < r1) L.set(x, y, col, a); } }

  /* ================= SOUND (existing files only, quiet) ================= */
  var SND = {}, SROOT = '../../../../../game/assets/', muted = false;
  ['s_reel.wav', 's_lock.wav', 's_hit.wav', 's_star.wav', 's_crit.wav', 's_bell.wav', 's_roar.wav', 's_iris.wav', 's_rise.mp3', 's_open.wav', 's_levelup.wav', 's_claim.wav', 's_plink.wav', 's_constel.wav', 's_stamp.wav', 's_deny.wav', 's_comet.wav'].forEach(function (f) { SND[f.split('.')[0]] = SROOT + f; });
  function snd(n) { if (muted || paused || !SND[n]) return; try { var a = new Audio(SND[n]); a.volume = VOL; a.play().catch(function () { }); } catch (e) { } }

  /* ================= WEAPONS: drawn by rule on a diagonal grid =================
     t = steps along the weapon (from the pommel toward the top-right), s = across it (+ is the lower-right side). One diagonal step = one pixel.
     Roles are letters: upper case = light side, lower case = its dark side; O outline, E edge shine, A rarity glow. */
  var BASE = { O: '#140C1C', B: '#dfe6ee', b: '#8592a6', E: '#ffffff', I: '#737a8a', i: '#3e4250', W: '#a8683c', w: '#6b3e22', L: '#7a4a2e', l: '#4a2a1c', R: '#d8b878', r: '#9a7a48',
    G: '#ffcc4a', g: '#b07a1e', C: '#ece0c2', c: '#a8946e', F: '#c43a6c', f: '#6a1440', S: '#ffb4cc', s: '#d07898', Y: '#f6f0e6', y: '#bfb0c4', K: '#140C1C', X: '#5a1e48', x: '#2e0c28', Q: '#f0ffff', q: '#9ad8e0' };
  function Shape(N) { this.N = N; this.parts = []; this.posts = []; }
  function low(r) { return r.toLowerCase(); }
  Shape.prototype.seg = function (t0, t1, hw, role, o) { o = o || {}; this.parts.push(function (t, s) { if (t < t0 || t > t1) return; var c = o.c ? o.c(t) : 0, w = typeof hw === 'function' ? hw(t) : hw, d = s - c; if (Math.abs(d) > w) return;
      if (o.edge && (o.edge > 0 ? d > w - 0.6 : Math.abs(d) > w - 0.6) && w > 0.4) return 'E'; if (o.stripe && o.stripe(t, d)) return low(role); return d < 0 ? role : d > 0 ? low(role) : (o.mid || role); }); return this; };
  Shape.prototype.disc = function (tc, sc, r, role, o) { o = o || {}; this.parts.push(function (t, s) { var dt = t - tc, ds = s - sc; if (dt * dt + ds * ds > r * r) return; if (o.hi && ds < -r * 0.45 && Math.abs(dt) < r * 0.5) return 'E'; return o.flat ? role : ds <= 0 ? role : low(role); }); return this; };
  Shape.prototype.ring = function (tc, sc, r0, r1, role, keep) { this.parts.push(function (t, s) { var dt = t - tc, ds = s - sc, d = Math.sqrt(dt * dt + ds * ds); if (d < r0 || d > r1) return; if (keep && !keep(t, s)) return; return ds <= 0 ? role : low(role); }); return this; };
  Shape.prototype.fn = function (f) { this.parts.push(f); return this; };
  Shape.prototype.post = function (f) { this.posts.push(f); return this; };
  function stripe(n, m) { return function (t) { return ((Math.floor(t * 2) % n) + n) % n < m; }; }

  var WEAP = [
    { id: 'bilgehook', name: 'BILGE HOOK', r: 0, N: 18, draw: function (S) {
      S.seg(0, 5, 0.5, 'W').seg(5, 6, 1, 'I').seg(6, 11.5, 0.5, 'I').ring(11.5, 2.2, 1.5, 2.6, 'I', function (t, s) { return t >= 11.5 || (s >= 2.2 && t >= 9.5); }).disc(9.6, 4.1, 0.6, 'B', { flat: 1 }); } },
    { id: 'plankclub', name: 'PLANK CLUB', r: 0, N: 20, draw: function (S) {
      S.seg(0, 5, 0.5, 'R', { stripe: stripe(3, 1) }).seg(5, 16, 1.5, 'W', { stripe: function (t, d) { return d > 0.3 && Math.floor(t) % 4 === 0; } });
      [[8, -1.9], [11, 1.9], [13.5, -1.9], [15.5, 1.9]].forEach(function (n) { S.disc(n[0], n[1], 0.55, 'I', { flat: 1 }).disc(n[0], n[1] + (n[1] > 0 ? 0.6 : -0.6), 0.3, 'B', { flat: 1 }); }); } },
    { id: 'ropedirk', name: 'ROPE DIRK', r: 0, N: 18, draw: function (S) {
      S.disc(0, 0, 0.9, 'I').seg(0.5, 5, 0.5, 'R', { stripe: stripe(3, 1) }).seg(5, 6, 1.8, 'I').seg(6, 15, function (t) { return 1.0 * (1 - (t - 6) / 9) + 0.25; }, 'B', { edge: 1 }); } },
    { id: 'gullcutlass', name: 'GULL CUTLASS', r: 1, N: 24, draw: function (S) {
      var c = function (t) { return -Math.pow((t - 6.5) / 14.5, 2) * 2.2; };
      S.disc(0, 0, 1, 'G').seg(0.5, 5.5, 0.5, 'L', { stripe: stripe(3, 1) }).ring(4, 1.6, 1.1, 1.8, 'G', function (t, s) { return s > 1.0; }).seg(5.5, 6.5, 2, 'G')
        .seg(6.5, 21, function (t) { return t > 17 ? 1.1 * (21 - t) / 4 + 0.2 : 1.1; }, 'B', { c: c, edge: 1 }).disc(6, 0, 0.6, 'A', { flat: 1 }); } },
    { id: 'brineharpoon', name: 'BRINE HARPOON', r: 1, N: 26, draw: function (S) {
      S.seg(0, 17, 0.5, 'W').seg(4, 8, 0.9, 'R', { stripe: stripe(2, 1) }).seg(17, 18, 1, 'G')
        .fn(function (t, s) { if (t >= 15.5 && t <= 18.5) { var a = Math.abs(s); if (a >= 0.8 && a <= 0.8 + (t - 15.5) * 0.5) return s < 0 ? 'I' : 'i'; } })
        .seg(18, 24, function (t) { return 1.6 * (1 - (t - 18) / 6) + 0.1; }, 'I', { edge: 2 }).disc(19.5, 0, 0.35, 'A', { flat: 1 }); } },
    { id: 'blunderbuss', name: 'BARREL BLUNDERBUSS', r: 1, N: 26, draw: function (S) {
      S.seg(0, 7.5, function (t) { return 1.6 - t * 0.1; }, 'W', { c: function () { return 0.6; } }).ring(8, 1.7, 0.5, 1.2, 'I').disc(7.5, 0.4, 0.8, 'I')
        .seg(7, 19, 0.9, 'I').seg(9, 9.8, 1.15, 'G').seg(13, 13.8, 1.15, 'G').seg(19, 22, function (t) { return 0.9 + (t - 19) * 0.45; }, 'G').disc(22.3, 0, 0.7, 'K', { flat: 1 }).disc(15.5, 0, 0.4, 'A', { flat: 1 }); } },
    { id: 'eelwhip', name: 'EELWHIP SABER', r: 2, N: 30, anim: 1, pal: { B: '#8fe6cc', b: '#2a7a78' }, draw: function (S, ph) {
      var c = function (t) { return Math.sin((t - 7) * 0.5 - ph * 6.283) * 1.2 * Math.min(1, (t - 7) / 4); };
      S.disc(0, 0, 1, 'G').seg(0.5, 5.5, 0.5, 'L', { stripe: stripe(3, 1) }).ring(6, 0, 1.0, 1.8, 'G')
        .seg(7, 26, function (t) { return t > 22 ? 1.0 * (26 - t) / 4 + 0.15 : 1.0; }, 'B', { c: c, edge: 1 })
        .fn(function (t, s) { if (t > 8 && t < 22 && Math.abs(s - c(t)) < 0.3 && Math.floor(t) % 3 === 0) return 'A'; })
        .disc(23, c(23) - 0.4, 0.6, 'Y', { flat: 1 }).disc(23, c(23) - 0.4, 0.2, 'K', { flat: 1 }); } },
    { id: 'anchorfall', name: 'ANCHORFALL', r: 2, N: 32, draw: function (S) {
      S.ring(0, 0, 0.6, 1.4, 'I').seg(1, 6, 0.55, 'R', { stripe: stripe(3, 1) }).seg(6, 7, 2.4, 'W').seg(7, 26.5, 0.6, 'I')
        .fn(function (t, s) { if (t > 8 && t < 19 && Math.abs(s) < 0.3 && Math.floor(t) % 3 === 0) return 'A'; })
        .ring(20, 0, 5.0, 6.3, 'I', function (t) { return t >= 20; }).disc(20.2, 5.9, 1.3, 'I').disc(20.2, -5.9, 1.3, 'I').disc(19, 6.3, 0.7, 'I').disc(19, -6.3, 0.7, 'I').disc(26.8, 0, 1.1, 'I', { hi: 1 }); } },
    { id: 'lanternglaive', name: 'LANTERN GLAIVE', r: 3, N: 40, anim: 1, pal: { W: '#4a3448', w: '#2a1a2e', B: '#eef4ff', b: '#8a9ad0' }, draw: function (S, ph) {
      S.seg(-0.5, 0.5, 0.9, 'G').seg(0, 24, 0.5, 'W').seg(3, 4, 0.8, 'G').seg(22, 24.2, 0.95, 'G')
        .fn(function (t, s) { if (t < 24 || t > 36) return; var up = 0.5 + 2.7 * Math.sin(Math.PI * Math.min(1, (t - 24) / 11.5)), lo2 = -0.6 - (t > 30 ? (t - 30) * 0.3 : 0); if (s > up || s < lo2) return; return s > up - 0.6 ? 'E' : s < (up + lo2) / 2 ? 'B' : 'b'; })
        .fn(function (t, s) { if (t >= 25 && t <= 28.5 && s <= -0.5 && s >= -0.5 - (28.5 - t) * 0.7) return 'I'; })
        .post(function (set, gx, gy) { var hx = gx + 21 + 1, hy = gy - 21 + 1, fl = [0, 1, 0, 2][Math.floor(ph * 4) % 4];      // the lantern hangs straight down from the shaft
          for (var k = 1; k <= 3; k++) set(hx, hy + k, 'I'); var lx = hx - 2, ly = hy + 4;
          for (var y = 0; y < 8; y++) for (var x = 0; x < 5; x++) { var edge = x === 0 || x === 4 || y === 0 || y === 7; set(lx + x, ly + y, edge ? (y === 0 || y === 7 ? 'G' : 'g') : (fl === 2 && y > 4 ? 'Q' : 'A')); }
          set(lx + 2, ly - 1, 'G'); set(lx + 2, ly + 8, 'g'); set(lx + 2, ly + 3 + (fl ? 1 : 0), 'Q'); }); } },
    { id: 'tidecleaver', name: 'TIDECLEAVER', r: 3, N: 40, anim: 1, pal: { B: '#c4eef4', b: '#4a9aaa' }, draw: function (S, ph) {
      S.disc(0, 0, 1.1, 'G').seg(0.5, 7, 0.7, 'L', { stripe: stripe(3, 1) }).seg(7, 8.2, 2.3, 'G')
        .fn(function (t, s) { if (t < 8.2 || t > 33) return; var sp = -1.7, ed = 3.1 + 0.7 * Math.sin(t * 0.9 - ph * 6.283); if (s < sp || s > ed) return; if (t > 29 && s > sp + (33 - t) * 1.25) return;
          if (Math.pow(t - 11.5, 2) + Math.pow(s - 0.5, 2) < 0.8) return ''; if (s > ed - 0.55) return 'Q'; if (t > 12 && t < 28 && Math.abs(s - (0.9 + 0.5 * Math.sin(t * 0.7 - ph * 6.283))) < 0.3) return 'A'; return s < (sp + ed) / 2 - 0.3 ? 'B' : 'b'; })
        .disc(9.6, -0.9, 0.4, 'G', { flat: 1 }).disc(9.6, 1.7, 0.4, 'G', { flat: 1 }); } },
    { id: 'krakenspine', name: 'KRAKEN SPINE', r: 4, N: 58, anim: 1, draw: function (S, ph) {      // a living spine: vertebrae that sway, a tentacle for a tip
      var c = function (t) { return Math.sin(t * 0.2 - ph * 6.283) * 2.6 * Math.min(1, t / 9); };
      S.seg(0, 6, 0.9, 'C', { stripe: stripe(3, 1) }).disc(0, 0, 1.5, 'C').seg(6, 38, 0.6, 'f', { c: c });
      for (var k = 0; k < 9; k++) (function (tc, big) { var sc = c(tc);
        S.fn(function (t, s) { var dt = Math.abs(t - tc), a = Math.abs(s - sc); if (dt < 0.9 && a >= 1.8 && a <= big - dt * 1.7) return s < sc ? 'C' : 'c'; })
          .disc(tc, sc, 2.0, 'C').disc(tc, sc, 0.7, 'c', { flat: 1 }).disc(tc + 1.9, c(tc + 1.9), 0.8, 'A', { flat: 1 }); })(8 + 3.6 * k, 3.2 + k * 0.25);
      var tc2 = function (t) { return c(t) + Math.pow((t - 38) / 12, 2) * 6.5; }, tw = function (t) { return 2.0 * (50 - t) / 12 + 0.2; };
      S.seg(38, 50, tw, 'F', { c: tc2 })
        .fn(function (t, s) { if (t < 38 || t > 48) return; var d = s - tc2(t), w = tw(t); if (d < -w + 0.8 && d >= -w && Math.floor(t * 1.2) % 2 === 0) return 'S'; }); } },
    { id: 'openeye', name: 'THE OPEN EYE', r: 4, N: 60, anim: 1, draw: function (S, ph) {     // a coral staff that grew around an eye that is still looking
      var E = 36, a = ph * 6.283, it = E + Math.cos(a) * 2.2, is = Math.sin(a) * 2.2;
      S.disc(0, 0, 1.6, 'X').seg(0, 30, 0.9, 'X').fn(function (t, s) { if (t > 2 && t < 29 && Math.abs(s - 0.45 * Math.sin(t * 0.7)) < 0.3 && Math.floor(t) % 6 < 4) return 'A'; })
        .fn(function (t, s) { if (t > 8 && t < 28 && Math.floor(t) % 7 === 0 && Math.abs(s) > 0.8 && Math.abs(s) < 2.2 - (t % 1) * 1.4) return 'X'; })
        .ring(E, 0, 7.4, 9.0, 'X', function (t) { return t <= E + 4.5; })
        .fn(function (t, s) { for (var k = -1; k <= 1; k += 2) { var dt = t - (E + 4.8), ds = s - k * 7.2; if (dt >= 0 && dt <= 5 && Math.abs(ds + k * dt * 0.6) < 1.1 - dt * 0.2) return 'C'; } })
        .fn(function (t, s) { for (var k = 0; k < 6; k++) { var an = Math.PI * (0.55 + k * 0.18), tt = E - Math.cos(an) * 7.2 * (k % 2 ? 1 : 1), ss = Math.sin(an) * 7.2 * (k < 3 ? 1 : -1); if ((t - tt) * (t - tt) + (s - ss) * (s - ss) < 0.6) return 'C'; } })
        .seg(E + 7.5, 58, function (t) { return 1.4 * (58 - t) / (58 - E - 7.5) + 0.1; }, 'C', { edge: 2 })
        .disc(E, 0, 7.3, 'Y').fn(function (t, s) { var d = Math.sqrt((t - E) * (t - E) + s * s); if (d > 5.5 && d < 7.3 && hh(Math.round(t * 2), Math.round(s * 2)) < 0.12) return 'S'; })
        .disc(it, is, 3.7, 'a', { flat: 1 }).disc(it, is, 3.1, 'A', { flat: 1 }).disc(it, is, 1.6, 'S', { flat: 1 })
        .fn(function (t, s) { if (Math.abs((t + s) - (it + is)) < 0.7 && Math.abs((s - t) - (is - it)) < 5.2 && (t - it) * (t - it) + (s - is) * (s - is) < 11) return 'K'; })
        .disc(it + 1.0, is - 2.0, 0.6, 'E', { flat: 1 }); } }
  ];
  var WBY = {}; WEAP.forEach(function (w, i) { w.i = i; WBY[w.id] = w; });

  /* ================= FINISHES (the second luck): a re-skin + one live effect each ================= */
  function lum(c) { return (c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15) / 255; }
  function ramp(stops) { return function (c, role) { var l = lum(c), n = stops.length - 1, f = clamp(l * 1.25, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)); return rgb(mixc(stops[i], stops[i + 1], step(f - i, 3))); }; }
  var FIN = [
    { id: 'DROWNED', col: '#4fd8b0', ink: '#e8dcc0', tint: ramp(['#0c262c', '#1f5a58', '#3f9a86', '#a8ecd0']), edge: '#d8fff0' },
    { id: 'STORMCALLED', col: '#ffe84a', ink: '#fff6a0', tint: ramp(['#0c1030', '#222c66', '#4454a8', '#8ea0f0']), edge: '#ffe84a' },
    { id: 'GHOSTLIGHT', col: '#8af0ff', ink: '#e8ffff', tint: ramp(['#164a64', '#3aa0c0', '#8ae4f4', '#f0ffff']), edge: '#ffffff', ghost: 1, outline: '#0a3048' },
    { id: 'EMBERFORGED', col: '#ff7a2a', ink: '#ffd04a', tint: ramp(['#0e0809', '#24191b', '#3e2e31', '#6a5056']), edge: '#ff8a2a' },
    { id: 'STARLIT', col: '#9ab8ff', ink: '#ffffff', tint: ramp(['#05071c', '#121c58', '#2a3c9a', '#6a86e0']), edge: '#cfe4ff' }
  ];
  var FBY = {}; FIN.forEach(function (f, i) { f.i = i; FBY[f.id] = f; });

  var sprC = {};
  function raster(w, ph) {
    var S = new Shape(w.N); w.draw(S, ph || 0); var N = w.N, g = new Array(N * N).fill(null), gx = 2, gy = N - 3, x, y, k;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var dx = x - gx, dy = y - gy, t = (dx - dy) / 2, s = (dx + dy) / 2, r = null; for (k = 0; k < S.parts.length; k++) { var v = S.parts[k](t, s); if (v !== undefined) r = v === '' ? null : v; } g[y * N + x] = r; }
    S.posts.forEach(function (f) { f(function (x, y, r) { if (x >= 0 && y >= 0 && x < N && y < N) g[y * N + x] = r; }, gx, gy); });
    var o = g.slice(), bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var i = y * N + x; if (g[i]) continue; if ((x > 0 && g[i - 1]) || (x < N - 1 && g[i + 1]) || (y > 0 && g[i - N]) || (y < N - 1 && g[i + N])) o[i] = 'O'; }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) if (o[y * N + x]) { bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
    return { N: N, g: o, gx: gx, gy: gy, bx0: bx0, by0: by0, bx1: bx1, by1: by1 };
  }
  function sprite(wid, fid, ph) {
    var w = WBY[wid], f = fid ? FBY[fid] : null, phq = w.anim ? ph : 0, key = wid + '|' + fid + '|' + phq; if (sprC[key]) return sprC[key];
    var rs = raster(w, phq), N = rs.N, cv = document.createElement('canvas'); cv.width = N; cv.height = N; var g = cv.getContext('2d'), id = g.createImageData(N, N), d = id.data;
    var pal = Object.assign({}, BASE, w.pal || {}, { A: COL[w.r], a: dark(COL[w.r], 0.55) }), sil = document.createElement('canvas'); sil.width = N; sil.height = N; var sg = sil.getContext('2d'), sd = sg.createImageData(N, N);
    for (var i = 0; i < N * N; i++) { var r = rs.g[i]; if (!r) continue; var c = rgb(pal[r] || pal[r.toUpperCase()] || '#ff00ff');
      if (f) { if (r === 'O') c = rgb(f.outline || '#140C1C'); else if (r === 'E' || r === 'Q') c = rgb(f.edge); else if (r !== 'A' && r !== 'a' && r !== 'K') c = f.tint(c, r); else if (r === 'A') c = rgb(f.col); }
      d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; sd.data[i * 4 + 3] = 255; }
    g.putImageData(id, 0, 0); sg.putImageData(sd, 0, 0); sg.globalCompositeOperation = 'source-in';
    var out = { cv: cv, sil: sil, rs: rs, w: w }; return (sprC[key] = out);
  }
  function silhouette(sp, col) { var c = document.createElement('canvas'); c.width = sp.rs.N; c.height = sp.rs.N; var g = c.getContext('2d'); g.drawImage(sp.sil, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  function phaseAt(ms) { return (Math.floor(ms / 170) % 4) / 4; }

  /* draw a weapon: (x, y) = top-left of its grid, k = art px per grid px. o: { fin, time, sweep: 0..1 (re-skin wipe from the old finish o.from) , alpha } */
  function drawWeapon(wid, x, y, k, time, o) {
    o = o || {}; var w = WBY[wid], ph = phaseAt(time), fin = o.fin || null, sp = sprite(wid, fin, ph), N = sp.rs.N;
    var f = fin ? FBY[fin] : null;
    if (f && f.ghost) { var fl = 0.62 + 0.25 * (Math.floor(time / 90) % 3) / 2; for (var e = 2; e >= 1; e--) { A.globalAlpha = 0.16; A.drawImage(sp.cv, x, y - e * k * 2 - Math.floor(time / 120) % 2 * k, N * k, N * k); } A.globalAlpha = fl; }
    if (o.sweep !== undefined && o.sweep < 1) {
      var old = sprite(wid, o.from || null, ph), cut = o.sweep * N * 2;                    // the wipe runs along x + y (a diagonal band)
      A.drawImage(old.cv, x, y, N * k, N * k); A.globalAlpha = 1;
      A.save(); A.beginPath(); A.moveTo(x, y); A.lineTo(x + cut * k, y); A.lineTo(x, y + cut * k); A.closePath(); A.clip(); A.drawImage(sp.cv, x, y, N * k, N * k); A.restore();
      var bandCol = f ? f.edge : '#ffffff'; for (var yy = 0; yy < N; yy++) { var xx = Math.floor(cut) - yy; if (xx >= 0 && xx < N && sp.rs.g[yy * N + xx]) R(x + xx * k, y + yy * k, k, k, bandCol); if (xx - 1 >= 0 && xx - 1 < N && sp.rs.g[yy * N + xx - 1]) R(x + (xx - 1) * k, y + yy * k, k, k, '#ffffff'); }
    } else A.drawImage(sp.cv, x, y, N * k, N * k);
    A.globalAlpha = 1;
    if (f && (o.sweep === undefined || o.sweep >= 1)) finishFx(f, sp, x, y, k, time);
    if (w.id === 'lanternglaive') for (var i = 0; i < 4; i++) { var pp = ((time / 1400) + i / 4) % 1, lx = x + (2 + 21 + 1) * k, ly = y + (N - 3 - 21 + 9) * k; R(lx + Math.round(Math.sin(pp * 9 + i) * 2) * k, ly - pp * 16 * k, k, k, pp < 0.5 ? COL[3] : '#fff4c0', 1 - pp); }
    if (w.id === 'openeye') for (var j = 0; j < 3; j++) { var dp = ((time / 900) + j / 3) % 1, ex = x + (2 + 36 - 4 + j * 4) * k, ey = y + (N - 3 - 36 + 9) * k; R(ex, ey + dp * 10 * k, k, k * 2, '#ff3d78', 1 - dp); }
    return sp;
  }
  function finishFx(f, sp, x, y, k, time) {
    var N = sp.rs.N, g = sp.rs.g, i, px, py;
    if (f.id === 'DROWNED') { for (i = 0; i < N * N; i++) if (g[i] && g[i] !== 'O' && hh(i, 3) < 0.07) { R(x + (i % N) * k, y + Math.floor(i / N) * k, k, k, f.ink); }
      for (i = 0; i < 5; i++) { var p = ((time / 1100) + i / 5) % 1, cx = Math.floor(hh(i, 9) * N * 0.7) + 4; R(x + cx * k, y + (N * 0.55 + p * N * 0.5) * k, k, k, '#7ad8ff', 1 - p); } }
    if (f.id === 'STORMCALLED') { var seed = Math.floor(time / 110); for (var a = 0; a < 2; a++) { var cxp = 0, cyp = 0, tries = 0; do { i = Math.floor(hh(seed, a + 1) * N * N + tries * 37) % (N * N); tries++; } while (!(g[i] && g[i] !== 'O') && tries < 60);
        px = i % N; py = Math.floor(i / N); for (var s2 = 0; s2 < 9; s2++) { R(x + px * k, y + py * k, k, k, s2 % 3 ? f.ink : '#ffffff'); px += Math.round(hh(seed + s2, a) * 2 - 1) || 1; py += Math.round(hh(seed - s2, a + 4) * 2 - 1); } } }
    if (f.id === 'GHOSTLIGHT') { for (i = 0; i < 4; i++) { var q = ((time / 1300) + i / 4) % 1; R(x + (hh(i, 2) * N) * k, y + (N * 0.3 - q * 14) * k, k, k, '#e8ffff', (1 - q) * 0.8); } }
    if (f.id === 'EMBERFORGED') { var pulse = (Math.floor(time / 120) % 4) / 3; for (i = 0; i < N * N; i++) if (g[i] && g[i] !== 'O' && hh(i % N + Math.floor(i / N), 5) < 0.12 && hh(i, 6) < 0.6) R(x + (i % N) * k, y + Math.floor(i / N) * k, k, k, mixc('#ff4a10', '#ffd04a', pulse));
      for (i = 0; i < 5; i++) { var e = ((time / 900) + i / 5) % 1; R(x + (hh(i, 4) * N * 0.8 + 3) * k, y + (N * 0.6 - e * N * 0.6) * k, k, k, e < 0.5 ? '#ffd04a' : '#ff5a1a', 1 - e); } }
    if (f.id === 'STARLIT') { for (i = 0; i < N * N; i++) if (g[i] && g[i] !== 'O' && hh(i, 8) < 0.06) { var tw = (Math.floor(time / 140) + Math.floor(hh(i, 9) * 8)) % 6; if (tw < 3) R(x + (i % N) * k, y + Math.floor(i / N) * k, k, k, tw === 0 ? '#ffffff' : '#ffe8a0'); }
      var sx = Math.floor(time / 400) % 3; [[0.2, 0.3], [0.8, 0.5], [0.5, 0.1]].forEach(function (pp, j) { if (j === sx) { var X = x + pp[0] * N * k, Y = y + pp[1] * N * k; R(X - k, Y, 3 * k, k, '#ffffff'); R(X, Y - k, k, 3 * k, '#ffffff'); } }); }
  }
  function gripAt(sp, k) { return [(sp.rs.gx + 2) * k, (sp.rs.gy - 2) * k]; }        // two steps up the grip: where a hand closes
  function centerOf(sp, k) { return [(sp.rs.bx0 + sp.rs.bx1 + 1) / 2 * k, (sp.rs.by0 + sp.rs.by1 + 1) / 2 * k]; }

  /* ================= STATE ================= */
  var hero = null, heroLoaded = false, paused = false, pausedAt = 0, fast = false, auto = false, odds = false, tab = 2, wiggle = { i: -1, t: 0 };
  var owned = {}, equip = null, plan = null, serials = Object.assign({}, SERIAL0), lastEnd = 0, prevCt = -1;
  function now() { return paused ? pausedAt : performance.now(); }

  function build(tier, wid, fin, isFast) {
    var sp = isFast ? FAST : 1, b = [], t = 0;
    function add(n, d, x) { b.push({ n: n, t0: t, t1: t + d * sp, x: x || {} }); t += d * sp; }
    add('haul', T.haul);
    for (var i = 0; i < 4; i++) {
      if (i < tier) { add('rattle', T.rattle[i], { i: i, ok: 1 }); if (i === 3) { add('black', T.black, { i: 3 }); add('burst', T.burst4, { i: 3 }); add('rise', T.rise); } else add('burst', T.burst[i], { i: i }); }
      else { add('rattle', T.rattle[i] * T.fail, { i: i, ok: 0 }); add('clunk', T.clunk, { i: i }); break; }
    }
    add('open', T.open); var reveal = t;
    add('show', T.show[tier]); add('spin', T.spin); add(fin ? 'skin' : 'noskin', fin ? T.skin : T.noskin);
    if (tier >= 3) add('stamp', T.stamp);
    add('rest', T.rest);
    return { beats: b, reveal: reveal, end: t, tier: tier, wid: wid, fin: fin, fast: isFast };
  }
  function beat(n, i) { if (!plan) return null; for (var k = 0; k < plan.beats.length; k++) { var b = plan.beats[k]; if (b.n === n && (i === undefined || b.x.i === i)) return b; } return null; }
  function pick() { var r = Math.random() * 100, a = 0; for (var i = 0; i < 5; i++) { a += ODDS[i]; if (r < a) return i; } return 0; }
  function roll(tier, fin, wid) {
    if (plan) commit();
    if (tier === undefined) tier = pick();
    var pool = WEAP.filter(function (w) { return w.r === tier; });
    wid = wid || pool[Math.floor(Math.random() * pool.length)].id;
    if (fin === undefined) fin = Math.random() < FINISH_CHANCE ? FIN[Math.floor(Math.random() * 5)].id : null;
    if (fin === 'none' || fin === '') fin = null;
    if (fin && !FBY[fin]) { fin = String(fin).toUpperCase(); if (!FBY[fin]) fin = null; }
    plan = build(tier, wid, fin, fast); plan.start = now(); plan.prevEquip = equip; plan.prevOwned = Object.assign({}, owned);
    if (tier >= 3) { serials[wid] += tier === 4 ? 1 + Math.floor(Math.random() * 3) : 1 + Math.floor(Math.random() * 25); plan.serial = serials[wid]; }
    prevCt = -1; TOY.last = { tier: RAR[tier], wid: wid, fin: fin, revealMs: Math.round(plan.reveal), endMs: Math.round(plan.end), pressAt: performance.now() };
    return TOY.last;
  }
  function commit() { if (!plan) return; owned[plan.wid] = true; equip = { wid: plan.wid, fin: plan.fin }; }
  function ctNow() { return plan ? now() - plan.start : 0; }

  /* ================= SCENE ================= */
  var SKY = { night: ['#090d26', '#0f1536', '#151d48', '#1d275a', '#28346c', '#34407a'], storm: ['#040409', '#08080f', '#0d0d1a', '#131326', '#1a1a32', '#24243e'], myth: ['#0e0006', '#1c000c', '#320214', '#4c061f', '#6a0c2c', '#8a1438'] };
  var SEA = { night: ['#22346e', '#1a2a5e', '#14204c', '#0e183c', '#0a1230'], storm: ['#161a30', '#101428', '#0c0f20', '#080a18', '#050712'], myth: ['#3a0418', '#2a0212', '#1e010c', '#140008', '#0c0005'] };
  var HIL = { night: '#4a6ab4', storm: '#3a4266', myth: '#a01848' };
  function pal(name, mode) { var a = SKY, base = (name === 'sea' ? SEA : name === 'hi' ? null : SKY); if (name === 'hi') return mixc(mixc(HIL.night, HIL.storm, mode.storm), HIL.myth, mode.myth);
    return base.night.map(function (c, i) { return mixc(mixc(c, base.storm[i], mode.storm), base.myth[i], mode.myth); }); }
  var HORIZON = 90, CX = 178, ITEMY = 54, HX = 50, HY = 143;

  function modeAt(ct) {
    var m = { epic: 0, storm: 0, myth: 0, black: 0 }; if (!plan) return m;
    var b1 = beat('burst', 1), b2 = beat('burst', 2), rs = beat('rise'), bk = beat('black');
    if (b1 && ct >= b1.t0) m.epic = step((ct - b1.t0) / 300, 3);
    if (b2 && ct >= b2.t0) m.storm = step((ct - b2.t0) / 300, 3);
    if (rs && ct >= rs.t0) m.myth = step((ct - rs.t0) / (rs.t1 - rs.t0) * 1.4, 4);
    if (bk && ct >= bk.t0 && ct < bk.t1 + 80) m.black = ct < bk.t0 + 100 ? 0.6 : ct > bk.t1 ? 0.5 : 0.94;
    return m;
  }
  function drawSky(ct, mode, time) {
    var sk = pal('sky', mode); for (var i = 0; i < 6; i++) R(0, i * 15, W, 15, sk[i]);
    for (i = 0; i < 6; i++) for (var x = 0; x < W; x += 2) if ((x / 2 + i) % 2 === 0) R(x, i * 15 + 14, 1, 1, sk[Math.min(5, i + 1)]);   // dithered seam between bands
    var starC = mode.myth > 0.5 ? '#ff7aa0' : '#dfe8ff';
    for (i = 0; i < 46; i++) { var sx = Math.floor(hh(i, 1) * W), sy = Math.floor(hh(i, 2) * (HORIZON - 6)), tw = (Math.floor(time / 160) + i * 3) % 11; if (tw < 8) R(sx, sy, 1, 1, starC, tw < 2 ? 1 : 0.55); }
    if (mode.epic > 0) for (var band = 0; band < 2; band++) for (x = 0; x < W; x++) { var y = Math.round(22 + band * 12 + Math.sin(x * 0.045 + time / 700 + band * 2) * 6 + Math.sin(x * 0.11 + time / 400) * 2);
      for (var k = 0; k < 4; k++) if ((x + y + k) % 2 === 0) R(x, y + k, 1, 1, band ? '#3fd0c0' : '#a65cff', 0.32 * mode.epic * (1 - mode.myth)); }
    drawMoonEye(ct, mode, time);
    if (mode.storm > 0 || mode.myth > 0) { var slot = Math.floor(time / 520), ph = (time % 520) / 520; if (hh(slot, 7) < 0.6 && ph < 0.16) bolt(slot, mode.myth > 0.4 ? COL[4] : COL[3]); }
  }
  function bolt(seed, col) { var x = 30 + hh(seed, 1) * 260, y = 0; while (y < HORIZON - 4) { var nx = x + Math.round(hh(seed, y) * 6 - 3); for (var yy = 0; yy < 4; yy++) { R(Math.round(x + (nx - x) * yy / 4), y + yy, 1, 1, '#ffffff'); R(Math.round(x + (nx - x) * yy / 4) + 1, y + yy, 1, 1, col); } x = nx; y += 4; } R(0, 0, W, HORIZON, col, 0.07); }
  function drawMoonEye(ct, mode, time) {
    var mx = 262, my = 30, rs = beat('rise'), open = 0, look = 0;
    if (rs && ct >= rs.t0) open = step((ct - rs.t0 - (rs.t1 - rs.t0) * 0.25) / ((rs.t1 - rs.t0) * 0.6), 4);
    if (open <= 0) { var mc = mode.myth > 0 ? '#e8344c' : mode.storm > 0 ? '#c8c0a0' : '#f2e8c4'; disc(mx, my, 10, dark(mc, 0.75)); disc(mx - 1, my - 1, 9, mc); R(mx - 4, my - 2, 2, 2, dark(mc, 0.82)); R(mx + 3, my + 3, 3, 2, dark(mc, 0.82)); R(mx + 1, my - 5, 2, 1, dark(mc, 0.82)); return; }
    var rx = 17, ry = Math.max(1, Math.round(10 * open)); if (plan && ct > plan.reveal) look = -6; else look = Math.round(Math.sin(time / 260) * 3) - 3;
    var blink = plan && ct > plan.reveal + 2600 && (Math.floor((ct - plan.reveal) / 120) % 40 === 0);
    if (blink) ry = 1;
    for (var y = -ry - 1; y <= ry + 1; y++) for (var x = -rx - 1; x <= rx + 1; x++) {
      var e = (x * x) / (rx * rx) + (y * y) / (ry * ry), e2 = (x * x) / ((rx + 1.5) * (rx + 1.5)) + (y * y) / ((ry + 1.5) * (ry + 1.5));
      if (e2 <= 1 && e > 1) { R(mx + x, my + y, 1, 1, '#2a0010'); continue; } if (e > 1) continue;
      var ix = x - look, iy = y, di = Math.sqrt(ix * ix + iy * iy), c = '#ffe0d8';
      if (hh(x + 40, y + 40) < 0.05 && di > 6) c = '#d83050';
      if (di <= 7) c = di > 6 ? '#7a0828' : (di < 3 ? '#ff7a9a' : '#ff3d78');
      if (Math.abs(ix) <= 1 && Math.abs(iy) <= 6 && di <= 7) c = '#100006';
      if (ix === 2 && iy === -3) c = '#ffffff';
      R(mx + x, my + y, 1, 1, c);
    }
    if (open > 0.5) for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2 + time / 2000, r0 = 22 + (Math.floor(time / 100 + i) % 3); R(mx + Math.cos(a) * r0 * 1.3, my + Math.sin(a) * r0 * 0.7, 1, 1, '#ff3d78', 0.6); }
  }
  function drawSea(ct, mode, time) {
    var sc = pal('sea', mode), hi = pal('hi', mode);
    for (var i = 0; i < 5; i++) R(0, HORIZON + i * 18, W, 18, sc[i]);
    R(0, HORIZON, W, 1, hi);
    for (var y = HORIZON + 3; y < H; y += 5) { var sp = 1 + (y - HORIZON) / 30, off = Math.floor(time / (90 - (y - HORIZON) / 3) * (y % 2 ? 1 : -1)); for (var x = 0; x < W; x++) if (((x + off + y * 7) % 29 + 29) % 29 < sp * 2) R(x, y, 1, 1, hi, 0.55); }
    var mc = mode.myth > 0.5 ? '#ff3d78' : '#f2e8c4';
    for (y = HORIZON + 2; y < 150; y += 3) { var w = 3 + Math.round(Math.sin(y * 0.7 + time / 200) * 2) + (y - HORIZON) / 10; R(262 - w / 2 + Math.round(Math.sin(y + time / 300)), y, w, 1, mc, 0.45); }
  }
  function tentacle(bx, by, h, ph, th, col, dir) {
    var n = Math.max(1, Math.round(h)), j, pts = [];
    for (j = 0; j <= n; j++) { var u = j / n, x = bx + Math.sin(u * 3.0 + ph) * h * 0.16 * u + Math.pow(u, 3) * h * 0.22 * dir, r = Math.max(1, Math.round(th * (1 - u * 0.8))); pts.push([Math.round(x), by - j, r]); }
    pts.forEach(function (p) { R(p[0] - p[2] - 1, p[1], p[2] * 2 + 3, 1, '#14000a'); });
    pts.forEach(function (p, j) { R(p[0] - p[2], p[1], p[2] * 2 + 1, 1, col); R(p[0] - p[2], p[1], 1, 1, dark(col, 0.6)); if (j % 3 === 0 && p[2] > 1) R(p[0] + dir * (p[2] - 1), p[1], 1, 1, '#ff9ab8'); });
  }
  function drawTentacles(ct, mode, time, front) {
    var rs = beat('rise'); if (!rs || ct < rs.t0) return; var p = eo((ct - rs.t0) / (rs.t1 - rs.t0)), slam = plan && ct >= plan.reveal && ct < plan.reveal + 300 ? 8 : 0;
    var L = front ? [[304, 184, 96, 1.2, 11, -1], [110, 184, 66, 2.4, 8, 1], [232, 186, 40, 0.6, 7, 1]] : [[226, HORIZON + 8, 58, 0.3, 6, -1], [136, HORIZON + 8, 46, 3.1, 5, 1], [292, HORIZON + 6, 40, 4.0, 4, -1], [20, HORIZON + 6, 50, 5.0, 5, 1]];
    L.forEach(function (t, i) { tentacle(t[0], t[1], t[2] * p - slam * (front ? 1 : 0.3), t[3] + time / 380 + i, t[4], front ? '#8a1446' : '#5a0c30', t[5]); });
  }

  /* the chest: pulled out of the sea, four locks; each lock that bursts is one step up the ladder. The fourth is a skull. */
  var LOCKS = [[0, -26], [0, -7], [-12, -14], [12, -14]];
  function drawLock(i, x, y, heat, glowCol, eyes) {
    if (i === 3) { R(x - 4, y - 4, 9, 9, '#140C1C'); R(x - 3, y - 3, 7, 6, mixc('#e8dcc0', '#ffffff', heat)); R(x - 2, y + 3, 5, 2, mixc('#c8bc9c', '#ffffff', heat)); R(x - 2, y - 1, 2, 2, eyes || '#140C1C'); R(x + 1, y - 1, 2, 2, eyes || '#140C1C'); R(x, y + 2, 1, 1, '#140C1C'); R(x - 1, y + 4, 1, 1, '#140C1C'); R(x + 1, y + 4, 1, 1, '#140C1C'); R(x - 2, y - 6, 5, 2, '#5a606a'); return; }
    var body = i === 2 ? '#c8962a' : '#6b7282', c = mixc(body, '#fff0d0', heat);
    R(x - 3, y - 6, 7, 4, '#140C1C'); R(x - 2, y - 5, 5, 3, '#9aa0aa'); R(x - 1, y - 4, 3, 2, '#140C1C');
    R(x - 4, y - 2, 9, 7, '#140C1C'); R(x - 3, y - 1, 7, 5, c); R(x - 3, y - 1, 7, 1, mixc(c, '#ffffff', 0.35)); R(x, y + 1, 1, 2, '#140C1C');
    if (glowCol) R(x - 3, y - 1, 7, 5, glowCol, 0.5);
  }
  function drawChest(ct, st) {
    var x0 = st.cx - 22, by = st.by, y0 = by - 20, j = st.jit, tierC = st.tierNow ? COL[st.tierNow - 1] : null;
    x0 += j; var cx = st.cx + j;
    // body
    R(x0 - 1, y0 - 1, 46, 22, '#140C1C'); R(x0, y0, 44, 20, '#6a3a1e');
    for (var k = 1; k < 4; k++) R(x0, y0 + k * 5, 44, 1, '#4a2612'); for (k = 1; k < 4; k++) R(x0 + k * 11, y0, 1, 20, '#4a2612');
    R(x0, y0, 3, 20, '#2a2e38'); R(x0 + 41, y0, 3, 20, '#2a2e38'); R(x0, by - 2, 44, 2, '#2a2e38'); R(x0, y0, 44, 1, '#8a5430');
    R(cx - 3, y0 + 2, 6, 7, '#140C1C'); R(cx - 2, y0 + 3, 4, 5, '#c8962a'); R(cx - 1, y0 + 4, 2, 2, '#140C1C'); R(cx, y0 + 6, 1, 1, '#140C1C');
    // the lid (blown off on open)
    if (st.lid < 1) { var ly = y0 - 12 - Math.round(st.lid * 70), lx = x0 + Math.round(st.lid * 18), ins = [6, 3, 1];
      for (k = 0; k < 12; k++) { var n = k < 3 ? ins[k] : 0; R(lx + n - 1, ly + k, 46 - 2 * n, 1, '#140C1C'); if (k > 0) R(lx + n, ly + k, 44 - 2 * n, 1, k < 3 ? '#9a5a2e' : '#7a4422'); }
      R(lx + 8, ly + 1, 3, 11, '#2a2e38'); R(lx + 33, ly + 1, 3, 11, '#2a2e38'); R(lx - 1, ly + 11, 46, 1, '#140C1C'); }
    // light leaking out: the seam and cracks, in the colour of the step reached so far
    if (tierC) { R(x0 + 1, y0 - 1, 42, 1, tierC); for (k = 0; k < st.tierNow * 3; k++) { var px = x0 + 4 + Math.floor(hh(k, 11) * 36), py = y0 + 2 + Math.floor(hh(k, 12) * 15); for (var s = 0; s < 4; s++) R(px + (s % 2), py + s, 1, 1, s === 1 ? '#ffffff' : tierC); }
      for (k = 0; k < 6 + st.tierNow * 3; k++) { var lx2 = x0 + 3 + Math.floor(hh(k, 13) * 38), hgt = 2 + Math.floor(hh(k, 14 + Math.floor(st.time / 120)) * (3 + st.tierNow * 3)); R(lx2, y0 - 1 - hgt, 1, hgt, tierC, 0.55); } }
    // chains + locks
    for (var i = 0; i < 4; i++) { if (!st.chain[i]) continue; var drop = st.chainDrop || 0;
      if (i < 2) { var yy = i === 0 ? y0 - 6 : by - 7; for (var xx = x0 - 2; xx < x0 + 46; xx++) R(xx, yy + drop, 1, 2, (xx % 4) < 3 ? ((xx % 4) === 1 ? '#c8ced8' : '#7a808a') : '#3a3e48'); }
      else { var xv = cx + (i === 2 ? -12 : 12); for (var yv = y0 - 12; yv < by + 1; yv++) R(xv - 1, yv + drop, 2, 1, (yv % 4) < 3 ? ((yv % 4) === 1 ? '#c8ced8' : '#7a808a') : '#3a3e48'); } }
    for (i = 0; i < 4; i++) { if (!st.lock[i]) continue; var L = LOCKS[i], heat = st.heat[i] || 0, jl = st.lockJit[i] || 0; drawLock(i, cx + L[0] + jl, by + L[1] + (st.chainDrop || 0), heat, null, i === 3 && st.skullEyes ? st.skullEyes : null); }
  }

  function chestState(ct, time) {
    var st = { cx: CX, by: 118, jit: 0, lid: 0, chain: [1, 1, 1, 1], lock: [1, 1, 1, 1], heat: [0, 0, 0, 0], lockJit: [0, 0, 0, 0], tierNow: 0, time: time, visible: true };
    var hb = beat('haul'), op = beat('open'), sh = beat('show');
    if (ct < hb.t1) { var p = (ct - hb.t0) / (hb.t1 - hb.t0); st.by = Math.round(150 - eo(p) * 34); }
    else st.by = 118 + (Math.floor(time / 400) % 2);
    plan.beats.forEach(function (b) {
      if (b.n === 'burst' && ct >= b.t0) { st.tierNow = Math.max(st.tierNow, b.x.i + 1); st.chain[b.x.i] = 0; st.lock[b.x.i] = 0; }
      if (b.n === 'rattle' && ct >= b.t0 && ct < b.t1) { var p = (ct - b.t0) / (b.t1 - b.t0), amp = p < 0.5 ? 1 : 1 + (b.x.i >= 2 ? 1 : 0);
        st.jit = (Math.floor(ct / (b.x.i >= 2 ? 34 : 45)) % 2 ? 1 : -1) * (p < 0.15 ? 0 : amp); st.heat[b.x.i] = step(p, 4) * 0.8; st.lockJit[b.x.i] = Math.floor(ct / 30) % 2 ? 1 : -1; if (b.x.i === 3) st.skullEyes = step(p, 3) > 0.3 ? (Math.floor(ct / 80) % 2 ? '#5a2a3a' : '#140C1C') : null; }
      if (b.n === 'clunk' && ct >= b.t0 && ct < b.t1) st.by += 1;
      if (b.n === 'black' && ct >= b.t0 && ct < b.t1) { st.skullEyes = COL[4]; st.jit = Math.floor(ct / 25) % 2 ? 1 : -1; }
    });
    var lg = beat('burst', 2), rs = beat('rise');
    if (lg && ct >= lg.t0) st.by -= Math.min(12, Math.round((ct - lg.t0) / 30));
    if (rs && ct >= rs.t0) { st.by -= Math.min(10, Math.round((ct - rs.t0) / 60)); st.jit = Math.floor(ct / 40) % 2 ? 1 : -1; }
    if (ct >= op.t0) { var po = (ct - op.t0) / (op.t1 - op.t0); st.lid = step(po * 1.6, 6); st.chainDrop = Math.round(eo(po) * 14); st.jit = 0; for (var i = 0; i < 4; i++) if (st.lock[i]) st.heat[i] = 0; }
    if (ct >= sh.t0) { var ps = (ct - sh.t0) / 380; st.by += Math.round(eo(ps) * 44); st.chain = [0, 0, 0, 0]; st.lock = [0, 0, 0, 0]; if (ps >= 1) st.visible = false; }
    return st;
  }

  /* ================= FRAME ================= */
  var words = [];
  function particles(x, y, t0, ct, n, cols, speed, life, grav, seed, size) {
    var dt = (ct - t0) / 1000; if (dt < 0 || dt > life) return;
    for (var i = 0; i < n; i++) { var a = hh(i, seed) * Math.PI * 2, v = speed * (0.35 + hh(i, seed + 1) * 0.65), px = x + Math.cos(a) * v * dt, py = y + Math.sin(a) * v * dt + grav * dt * dt; if (hh(i, seed + 2) * life < dt) continue; R(px, py, size || 1, size || 1, cols[i % cols.length]); }
  }
  function render() {
    var time = now(), ct = ctNow(), ITEMY = plan && plan.tier === 4 ? 60 : 54; words = []; LB.clear(); LT.clear();
    var mode = modeAt(ct), shake = [0, 0];
    A.globalAlpha = 1; A.globalCompositeOperation = 'source-over';
    drawSky(ct, mode, time); drawTentacles(ct, mode, time, false); drawSea(ct, mode, time);
    var st = plan ? chestState(ct, time) : null, revealed = plan && ct >= plan.reveal, tier = plan ? plan.tier : 0;
    if (!plan) { for (var i = 0; i < 3; i++) { var rr = ((time / 1200) + i / 3) % 1; ring(LB, CX, 122, rr * 22, 1, '#4a6ab4', (1 - rr) * 0.7); } for (i = 0; i < 4; i++) { var bp = ((time / 900) + i / 4) % 1; R(CX - 6 + hh(i, 3) * 12, 124 - bp * 12, 1, 1, '#8ab0ff', 1 - bp); } }

    /* rays behind the item and the open beam */
    if (plan) {
      var op = beat('open'), sh = beat('show');
      if (ct >= op.t0 && ct < sh.t0 + 200) { var po = clamp((ct - op.t0) / (op.t1 - op.t0), 0, 1), bw = 3 + tier * 2 + Math.round(po * 6), top = Math.round(st.by - 24 - po * 120);
        for (var y = Math.max(0, top); y < st.by - 18; y++) for (var x = CX - bw; x <= CX + bw; x++) LB.set(x, y, Math.abs(x - CX) < bw / 3 ? '#ffffff' : COL[tier], 0.75 - 0.3 * Math.abs(x - CX) / bw); }
      if (revealed) { var rt = ct - plan.reveal, fade = rt < 1200 ? 1 : 0.55, rot = time / (tier === 4 ? 900 : 2200);
        if (tier === 1) rays(LB, CX, ITEMY, COL[1], 10, rot, 6, 46, 0.35 * fade);
        if (tier === 2) rays(LB, CX, ITEMY, COL[2], 12, rot, 6, 70, 0.42 * fade);
        if (tier === 3) rays(LB, CX, ITEMY, COL[3], 16, rot, 6, rt < 1400 ? 360 : 110, 0.5 * fade);
        if (tier === 4) rays(LB, CX, ITEMY, COL[4], 18, rot, 6, rt < 1700 ? 380 : 130, 0.55 * fade, '#140006');
        if (tier >= 1) for (i = 0; i < 4 + tier * 2; i++) { var sa = hh(i, 21) * 6.283 + time / 1500, sr = 18 + tier * 6 + Math.sin(time / 300 + i) * 4; if ((Math.floor(time / 150) + i) % 3) R(CX + Math.cos(sa) * sr, ITEMY + Math.sin(sa) * sr, 1, 1, i % 2 ? '#ffffff' : COL[tier]); } }
    }
    LB.blit();

    /* the item, the chest */
    var itemY = ITEMY, wsp = null, showFin = null, sweep;
    if (plan) {
      var skb = beat('skin'); showFin = skb && ct >= skb.t0 + (skb.t1 - skb.t0) * 0.15 ? plan.fin : null;
      if (skb && ct >= skb.t0 && ct < skb.t0 + (skb.t1 - skb.t0) * 0.7) sweep = clamp((ct - skb.t0 - (skb.t1 - skb.t0) * 0.15) / ((skb.t1 - skb.t0) * 0.5), 0, 1);
      var opb = beat('open');
      if (ct >= opb.t0) { var pr = eo((ct - opb.t0) / (opb.t1 - opb.t0)), spr = sprite(plan.wid, null, 0), c0 = centerOf(spr, 2), startY = st.by - 10;
        itemY = Math.round(startY + (ITEMY - startY) * pr) + (revealed ? Math.round(Math.sin(time / 320)) : 0);
        var ix = Math.round(CX - c0[0]), iy = Math.round(itemY - c0[1]);
        A.save(); if (!revealed) { A.beginPath(); A.rect(0, 0, W, st.by - 20); A.clip(); }
        drawWeapon(plan.wid, ix, iy, 2, time, { fin: showFin, sweep: sweep, from: null }); A.restore(); }
      if (st.visible) drawChest(ct, st);
      R(CX - 30, 119, 60, 6, pal('sea', mode)[1], 0.55); for (i = 0; i < 9; i++) R(CX - 24 + ((i * 7 + Math.floor(time / 140)) % 50), 119 + (i % 2), 2, 1, '#cfe0ff', 0.7);
      var hb = beat('haul'); particles(CX, 118, hb.t0 + 120, ct, 26, ['#cfe0ff', '#8ab0ff', '#ffffff'], 70, 0.5, 160, 31);
    }

    /* rock + hero with what he holds */
    R(14, HY - 1, 76, 3, '#140C1C'); R(16, HY, 72, 40, '#2a2438'); R(18, HY, 66, 2, '#4a4064'); R(24, HY + 6, 12, 2, '#3a3250'); R(58, HY + 12, 16, 2, '#3a3250'); R(30, HY + 22, 20, 2, '#3a3250');
    var holding = equip; if (plan) holding = revealed ? { wid: plan.wid, fin: showFin } : plan.prevEquip;
    if (heroLoaded) { var anim = 'idle', tk = Math.floor(time / 100);
      if (plan && revealed && ct - plan.reveal < 1100) { anim = 'victory'; tk = Math.floor((ct - plan.reveal) / 100); }
      else if (plan && beat('rise') && ct >= beat('rise').t0 && !revealed) { anim = 'hit'; tk = 1; }
      HC.clearRect(0, 0, W, H); var fr = PEOPLE.draw(HC, hero, HX, HY, { size: 'stage', anim: anim, tick: tk });      // hero first off screen: his hand says where the weapon goes, and his fist covers the grip
      var hand = fr && fr.fr && fr.fr.info ? fr.fr.info.hand : [-1, -16];
      if (holding) { var hs = sprite(holding.wid, null, 0), gp = gripAt(hs, 1), hxp = Math.round(HX + hand[0] - gp[0]), hyp = Math.round(HY + hand[1] - gp[1]);
        drawWeapon(holding.wid, hxp, hyp, 1, time, { fin: holding.fin, sweep: plan && revealed && sweep !== undefined ? sweep : undefined, from: null }); }
      A.drawImage(hcv, 0, 0);
      if (holding && plan && revealed) { var et = ct - plan.reveal; if (et < 500) { ring(LT, HX + hand[0], HY + hand[1], et / 500 * 20, 1, COL[tier], 1 - et / 500); particles(HX + hand[0], HY + hand[1], plan.reveal, ct, 14, [COL[tier], '#ffffff'], 60, 0.5, 40, 41); } } }

    drawTentacles(ct, mode, time, true);

    /* bursts, flashes, rings: the step-ups */
    var flash = null;
    if (plan) {
      plan.beats.forEach(function (b) {
        if (b.n === 'burst') { var i2 = b.x.i, L = LOCKS[i2], lx = CX + L[0], ly = st.by + L[1], dt = ct - b.t0, c = COL[i2 + 1];
          if (dt >= 0 && dt < 700) { var fx = lx + (i2 % 2 ? 1 : -1) * dt * 0.09, fy = ly - dt * 0.16 + dt * dt * 0.0004; drawLock(i2, Math.round(fx), Math.round(fy), 0, c); }
          if (dt >= 0 && dt < 420) { ring(LT, lx, ly, dt / 420 * (30 + i2 * 25), 2, c, 1 - dt / 420); if (i2 >= 1) ring(LT, CX, st.by - 10, dt / 420 * (60 + i2 * 40), 1, c, 0.7 * (1 - dt / 420)); }
          particles(lx, ly, b.t0, ct, 18 + i2 * 8, ['#c8ced8', '#7a808a', c], 90 + i2 * 30, 0.6, 140, 50 + i2);
          if (dt >= 0 && dt < 90) flash = [c, 0.14 + i2 * 0.05]; if (dt >= 0 && dt < 160) shake = [(Math.floor(dt / 40) % 2 ? 1 : -1) * (1 + (i2 >= 2 ? 1 : 0)), 0]; }
        if (b.n === 'clunk' && ct >= b.t0 && ct < b.t0 + 300) particles(CX, st.by - 2, b.t0, ct, 10, ['#5a5468', '#8a8498'], 30, 0.3, 60, 60);
        if (b.n === 'rise' && ct >= b.t0 && ct < b.t1) shake = [Math.floor(ct / 50) % 2 ? 1 : -1, Math.floor(ct / 70) % 2 ? 1 : 0];
      });
      if (revealed) { var rt2 = ct - plan.reveal;
        if (rt2 < 400) ring(LT, CX, ITEMY, rt2 / 400 * (40 + tier * 50), 2 + tier, COL[tier], 1 - rt2 / 400);
        if (rt2 < 90) flash = ['#ffffff', [0.08, 0.14, 0.22, 0.4, 0.6][tier]];
        if (tier === 3) { if (rt2 < 500) shake = [(Math.floor(rt2 / 40) % 2 ? 2 : -2), Math.floor(rt2 / 60) % 2 ? 1 : -1];
          for (i = 0; i < 70; i++) { var cy = -6 + (rt2 / 1000) * (60 + hh(i, 71) * 50) * 1.6 - hh(i, 72) * 60; if (cy > 0 && cy < H && rt2 < 3200) R(hh(i, 73) * W + Math.sin(rt2 / 200 + i) * 3, cy, (Math.floor(rt2 / 100) + i) % 2 ? 2 : 1, 1, ['#ffc23a', '#fff0b0', '#ff9a2a'][i % 3]); } }
        if (tier === 4) { if (rt2 < 700) shake = [(Math.floor(rt2 / 35) % 2 ? 3 : -3), Math.floor(rt2 / 50) % 2 ? 2 : -2];
          if (rt2 < 700) { ring(LT, CX, ITEMY, rt2 / 700 * 360, 4, '#ffffff', 0.9); ring(LT, CX, ITEMY, rt2 / 700 * 300, 3, COL[4], 0.9); }
          particles(CX, ITEMY, plan.reveal, ct, 60, ['#ff3d78', '#ffffff', '#7a0828', '#ffb4cc'], 220, 1.4, 60, 80, 2); }
        if (tier >= 1 && tier < 3) particles(CX, ITEMY, plan.reveal, ct, 16 + tier * 10, [COL[tier], '#ffffff'], 90 + tier * 30, 0.7, 50, 90);
        if (tier === 0) particles(CX, ITEMY, plan.reveal, ct, 8, ['#cfd6de'], 50, 0.4, 30, 91);
      }
    }
    LT.blit(); LT.clear();

    /* second luck: six orbs circle the item; one is empty */
    if (plan && revealed) {
      var spb = beat('spin'), sk2 = beat('skin') || beat('noskin');
      if (ct >= spb.t0 && ct < sk2.t1) { var target = plan.fin ? FBY[plan.fin].i : 5, nSteps = 18 + target, p2 = clamp((ct - spb.t0) / (spb.t1 - spb.t0), 0, 1), cur = Math.floor(eo(p2) * nSteps) % 6;
        if (p2 >= 1) cur = target; var fade2 = ct > sk2.t0 + 220 ? 0 : 1, rad = 30 + tier * 4;
        for (i = 0; i < 6; i++) { var a2 = i / 6 * Math.PI * 2 - Math.PI / 2 + (ct - spb.t0) / 2400, ox = Math.round(CX + Math.cos(a2) * rad), oy = Math.round(ITEMY + Math.sin(a2) * rad * 0.8), on = i === cur, col = i < 5 ? FIN[i].col : '#2a3048';
          if (!fade2 && !on) continue; var r3 = on ? 5 : 3; disc(ox, oy, r3 + 1, on ? '#ffffff' : '#140C1C'); disc(ox, oy, r3, col);
          if (i === 5) disc(ox, oy, r3 - 1, '#0c0f1e'); else { R(ox - 1, oy - r3 + 1, 2, 1, '#ffffff'); if (i === 4) R(ox + 1, oy, 1, 1, '#ffffff'); if (i === 3) R(ox, oy + 1, 1, 1, '#ffd04a'); if (i === 1) R(ox - 1, oy, 2, 1, '#fff6a0'); } }
        if (p2 >= 1 && plan.fin && ct < sk2.t0 + 500) particles(CX, ITEMY, sk2.t0 + (sk2.t1 - sk2.t0) * 0.6, ct, 30, [FBY[plan.fin].col, FBY[plan.fin].edge, '#ffffff'], 120, 0.6, 30, 95);
        if (p2 >= 1 && !plan.fin && ct < sk2.t1) particles(Math.round(CX + Math.cos(5 / 6 * Math.PI * 2 - Math.PI / 2) * rad), ITEMY - 20, sk2.t0, ct, 8, ['#4a5068'], 20, 0.4, 20, 96); }
      var stb = beat('stamp');
      if (stb && ct >= stb.t0) { var sp3 = (ct - stb.t0) / (stb.t1 - stb.t0), hit = 0.32, sc = sp3 < hit ? 1 + step(1 - sp3 / hit, 3) * 0.6 : 1, pw = Math.round(68 * sc), ph2 = Math.round(34 * sc), px = 268 - pw / 2, py = 47 - ph2 / 2, c4 = COL[tier];
        R(px - 1, py - 1, pw + 2, ph2 + 2, '#140C1C'); R(px, py, pw, ph2, c4); R(px + 2, py + 2, pw - 4, ph2 - 4, '#1a0a12'); R(px + 3, py + 3, pw - 6, 1, dark(c4, 0.6));
        if (sp3 >= hit && sp3 < hit + 0.2) { var dtp = (sp3 - hit) / 0.2; ring(LT, 268, 47, 30 + dtp * 30, 1, c4, 1 - dtp); shake = [Math.floor(ct / 40) % 2 ? 2 : -2, 1]; flash = sp3 < hit + 0.05 ? [c4, 0.25] : flash; }
        particles(268, 64, stb.t0 + (stb.t1 - stb.t0) * hit, ct, 20, ['#d8c8b0', '#8a7a68', c4], 70, 0.5, 80, 97); }
      LT.blit();
    }

    drawUI(ct, time);
    if (mode.black) { A.fillStyle = '#000000'; A.globalAlpha = mode.black; A.fillRect(0, 0, W, H); A.globalAlpha = 1; if (st) { var cx2 = CX + st.jit, L3 = LOCKS[3]; R(cx2 + L3[0] - 2, st.by + L3[1] - 1, 2, 2, COL[4]); R(cx2 + L3[0] + 1, st.by + L3[1] - 1, 2, 2, COL[4]); for (i = 0; i < 9; i++) R(cx2 - 20 + Math.floor(hh(i, 11) * 38), st.by - 18 + Math.floor(hh(i, 12) * 15), 1, 3, COL[4], 0.9); } }
    if (flash) { A.fillStyle = flash[0]; A.globalAlpha = flash[1]; A.fillRect(0, 0, W, H); A.globalAlpha = 1; }
    if (plan && revealed && tier === 4) { var rt3 = ct - plan.reveal; if (rt3 >= 60 && rt3 < 160) { A.globalCompositeOperation = 'difference'; A.fillStyle = '#ffffff'; A.fillRect(0, 0, W, H); A.globalCompositeOperation = 'source-over'; } }

    /* to the screen: whole art pixels, shake in whole art pixels */
    M.fillStyle = '#05070F'; M.fillRect(0, 0, 1280, 720); M.imageSmoothingEnabled = false; M.drawImage(art, shake[0] * K, shake[1] * K, 1280, 720);
    drawText(ct, time);
  }

  /* ================= UI ================= */
  var BTN = { x: 252, y: 138, w: 62, h: 36 }, TABS = [[6, 6], [27, 6], [48, 6]], FASTB = [280, 6, 15, 14], HELPB = [299, 6, 15, 14];
  var SLOT0 = 88, SLOTY = 162, SLOTP = 13;
  function drawUI(ct, time) {
    // tabs as pictures: fruit, style (a fist), weapon (crossed blades)
    TABS.forEach(function (p, i) { var on = i === tab, wg = wiggle.i === i && time - wiggle.t < 300 ? (Math.floor((time - wiggle.t) / 50) % 2 ? 1 : -1) : 0, x = p[0] + wg, y = p[1];
      R(x - 1, y - 1, 20, 20, '#140C1C'); R(x, y, 18, 18, on ? '#2a3466' : '#161c3a'); if (on) { R(x, y, 18, 1, '#ffc23a'); R(x, y + 17, 18, 1, '#ffc23a'); R(x, y, 1, 18, '#ffc23a'); R(x + 17, y, 1, 18, '#ffc23a'); }
      var dim = on ? 1 : 0.45;
      if (i === 0) { disc(x + 9, y + 10, 5, '#140C1C'); disc(x + 9, y + 10, 4, '#8a3ad8'); R(x + 7, y + 8, 2, 1, '#c890ff'); R(x + 10, y + 11, 2, 1, '#c890ff'); R(x + 9, y + 3, 1, 3, '#3a8a3a'); R(x + 10, y + 3, 2, 1, '#5ac05a'); }
      if (i === 1) { R(x + 4, y + 6, 10, 8, '#140C1C'); R(x + 5, y + 7, 8, 6, '#e0a070'); R(x + 5, y + 9, 8, 1, '#a86a40'); R(x + 7, y + 7, 1, 2, '#a86a40'); R(x + 10, y + 7, 1, 2, '#a86a40'); R(x + 3, y + 11, 3, 4, '#e0a070'); R(x + 6, y + 13, 6, 3, '#3a8ab8'); }
      if (i === 2) { for (var k = 0; k < 11; k++) { R(x + 4 + k, y + 13 - k, 1, 1, '#dfe6ee'); R(x + 14 - k, y + 13 - k, 1, 1, '#c8ced8'); } R(x + 3, y + 12, 3, 3, '#c8962a'); R(x + 13, y + 12, 3, 3, '#c8962a'); }
      if (!on) { R(x, y, 18, 18, '#0a0e22', 1 - dim); R(x + 12, y + 11, 5, 5, '#140C1C'); R(x + 13, y + 13, 3, 2, '#9aa0aa'); R(x + 13, y + 11, 3, 1, '#9aa0aa'); } });
    // fast toggle and odds
    var f = FASTB; R(f[0] - 1, f[1] - 1, f[2] + 2, f[3] + 2, '#140C1C'); R(f[0], f[1], f[2], f[3], fast ? '#9C2A30' : '#161c3a');
    for (var t = 0; t < 2; t++) for (var r = 0; r < 4; r++) R(f[0] + 3 + t * 5 + r, f[1] + 3 + r, 1, 8 - r * 2, fast ? '#ffe9b0' : '#6a7aa8');
    var hb = HELPB; R(hb[0] - 1, hb[1] - 1, hb[2] + 2, hb[3] + 2, '#140C1C'); R(hb[0], hb[1], hb[2], hb[3], odds ? '#2a3466' : '#161c3a');
    // collection: twelve silhouettes that fill in
    var own = plan ? Object.assign({}, plan.prevOwned) : owned, newId = null; if (plan && ct >= plan.reveal) { if (!own[plan.wid]) newId = plan.wid; own[plan.wid] = true; }
    WEAP.forEach(function (w, i) { var x = SLOT0 + i * SLOTP, y = SLOTY, has = own[w.id], pop = newId === w.id && ct - plan.reveal < 500, g = pop ? 1 : 0;
      R(x - 1 - g, y - 1 - g, 13 + g * 2, 13 + g * 2, has ? COL[w.r] : '#2a3460'); R(x - g, y - g, 11 + g * 2, 11 + g * 2, '#0c1030');
      var sp = sprite(w.id, null, 0), bw = sp.rs.bx1 - sp.rs.bx0 + 1, bh = sp.rs.by1 - sp.rs.by0 + 1, dv = Math.max(1, Math.ceil(Math.max(bw, bh) / 10)), dw = Math.floor(bw / dv), dh = Math.floor(bh / dv);
      if (!sp.silC) sp.silC = silhouette(sp, '#2e3a70');
      A.drawImage(has ? sp.cv : sp.silC, sp.rs.bx0, sp.rs.by0, bw, bh, x + Math.floor((11 - dw) / 2), y + Math.floor((11 - dh) / 2), dw, dh);
      if (pop && Math.floor((ct - plan.reveal) / 80) % 2 === 0) R(x - 1, y - 1, 13, 13, '#ffffff', 0.5); });
    // ROLL: the one verb
    var busy = plan && ct < plan.end, b = BTN, bob = !busy && Math.floor(time / 450) % 2 ? 1 : 0, by = b.y + bob;
    R(b.x - 1, by - 1, b.w + 2, b.h + 2, '#140C1C'); R(b.x, by, b.w, b.h, busy ? '#8a6420' : '#e0a030'); R(b.x, by + b.h - 4, b.w, 4, busy ? '#5a3c10' : '#9a5a14'); R(b.x, by, b.w, 2, busy ? '#a07830' : '#ffd870');
    for (var k2 = 0; k2 < 5; k2++) R(b.x + 6 + k2 * 12, by + 3, 1, b.h - 8, busy ? '#7a5618' : '#c8882a');
  }
  function txt(s, x, y, size, col, al) {
    M.font = size + 'px "Jersey 25"'; M.textAlign = al || 'center'; M.textBaseline = 'middle'; var o = Math.max(3, Math.round(size / 14));
    M.fillStyle = '#140C1C'; for (var dx = -o; dx <= o; dx += o) for (var dy = -o; dy <= o + o; dy += o) M.fillText(s, x + dx, y + dy);
    M.fillStyle = col; M.fillText(s, x, y); words.push(s);
  }
  function drawText(ct, time) {
    var busy = plan && ct < plan.end;
    txt('ROLL', (BTN.x + BTN.w / 2) * K, (BTN.y + BTN.h / 2 - 1 + (!busy && Math.floor(time / 450) % 2 ? 1 : 0)) * K, 64, busy ? '#d8c8a0' : '#fff4d0');
    txt('?', (HELPB[0] + HELPB[2] / 2) * K, (HELPB[1] + HELPB[3] / 2) * K, 44, '#bfd0f0');
    if (plan && ct >= plan.reveal) {
      var rt = ct - plan.reveal, tier = plan.tier, w = WBY[plan.wid], sc = rt < 120 ? 1 + step(1 - rt / 120, 3) * 0.5 : 1;
      txt(RNAME[tier], CX * K, 452, Math.round(40 * sc), COL[tier]);
      if (rt > 110) txt(w.name, CX * K, 502 + (rt < 200 ? 12 : 0), tier >= 3 ? 64 : 56, '#fff4e0');
      var skb = beat('skin'); if (skb && ct >= skb.t0 + (skb.t1 - skb.t0) * 0.6) { var f = FBY[plan.fin], fs = ct < skb.t0 + (skb.t1 - skb.t0) * 0.75 ? 52 : 40; txt(f.id, CX * K, 552, fs, f.col); }
      var stb = beat('stamp'); if (stb && ct >= stb.t0 + (stb.t1 - stb.t0) * 0.32) { txt('#' + plan.serial, 268 * K, 41 * K, 64, COL[tier]); txt('IN THE WORLD', 268 * K, 57 * K, 26, '#fff4e0'); }
    }
    if (odds) { M.fillStyle = 'rgba(5,7,15,0.92)'; M.fillRect(380, 150, 520, 380); M.strokeStyle = '#ffc23a'; M.lineWidth = 4; M.strokeRect(382, 152, 516, 376);
      RNAME.forEach(function (n, i) { txt(n, 430, 200 + i * 56, 40, COL[i], 'left'); txt(ODDS[i] + '%', 850, 200 + i * 56, 40, '#fff4e0', 'right'); });
      txt('FINISH', 430, 480, 36, '#8af0ff', 'left'); txt(Math.round(FINISH_CHANCE * 100) + '%', 850, 480, 36, '#fff4e0', 'right'); }
  }

  /* ================= input, loop ================= */
  function inside(x, y, r) { return x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3]; }
  main.addEventListener('pointerdown', function (e) {
    var b = main.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H;
    if (odds) { odds = false; return; }
    if (inside(x, y, HELPB)) { odds = true; return; }
    if (inside(x, y, FASTB)) { fast = !fast; return; }
    for (var i = 0; i < 3; i++) if (inside(x, y, [TABS[i][0], TABS[i][1], 18, 18])) { if (i !== 2) { wiggle = { i: i, t: now() }; snd('s_deny'); } return; }
    if (inside(x, y, [BTN.x, BTN.y, BTN.w, BTN.h])) press();
  });
  function press() { var ct = ctNow(); if (plan && ct < plan.reveal) { plan.start = now() - plan.reveal; prevCt = plan.reveal - 1; return; } if (plan && ct < plan.end) { plan.start = now() - plan.end; prevCt = plan.end; return; } roll(); }
  var SFX = { haul: 's_reel', clunk: 's_hit', open: 's_open', black: 's_iris', rise: 's_rise', spin: 's_plink', skin: 's_constel', stamp: 's_stamp' }, BURSTS = ['s_star', 's_crit', 's_bell', 's_roar'];
  function sounds(ct) { if (!plan) return; plan.beats.forEach(function (b) { if (b.t0 > prevCt && b.t0 <= ct && ct - b.t0 < 250) {
      if (b.n === 'burst') snd(BURSTS[b.x.i]); else if (b.n === 'rattle') snd('s_lock'); else if (SFX[b.n]) snd(SFX[b.n]); } });
    if (plan.reveal > prevCt && plan.reveal <= ct) snd(plan.tier >= 3 ? 's_levelup' : plan.tier >= 1 ? 's_claim' : 's_comet'); prevCt = ct; }
  function frame() {
    try {
      if (!paused) { var ct = ctNow(); sounds(ct);
        if (plan && ct >= plan.reveal && !plan.revealSeen) { plan.revealSeen = true; TOY.last.revealReal = Math.round(performance.now() - TOY.last.pressAt); }
        if (plan && ct >= plan.end && !plan.endSeen) { plan.endSeen = true; TOY.last.endReal = Math.round(performance.now() - TOY.last.pressAt); lastEnd = performance.now(); }
        if (auto && (!plan || (plan.endSeen && performance.now() - lastEnd > 700))) roll(); }
      render();
    } catch (e) { TOY.errors.push(String(e && e.stack || e)); }
    requestAnimationFrame(frame);
  }

  TOY.auto = function (on) { auto = !!on; return auto; };
  TOY.fast = function (on) { fast = !!on; return fast; };
  TOY.words = function () { return words.slice(); };
  TOY.test = {
    roll: function (rarity, fin, wid) { var t = typeof rarity === 'number' ? rarity : RAR.indexOf(String(rarity).toLowerCase()); if (t < 0) t = 0; return roll(t, fin === undefined ? null : fin, wid); },
    pause: function (on) { if (on && !paused) pausedAt = performance.now(); paused = !!on; muted = paused; },
    seek: function (ms) { if (!paused) TOY.test.pause(true); if (plan) plan.start = pausedAt - ms; render(); return words.slice(); },
    plan: function () { return plan && { beats: plan.beats.map(function (b) { return { n: b.n, i: b.x.i, t0: Math.round(b.t0), t1: Math.round(b.t1) }; }), reveal: Math.round(plan.reveal), end: Math.round(plan.end), tier: RAR[plan.tier], wid: plan.wid, fin: plan.fin, serial: plan.serial }; },
    weapons: WEAP.map(function (w) { return { id: w.id, name: w.name, rarity: RAR[w.r] }; }), finishes: FIN.map(function (f) { return f.id; }),
    catalog: function () {     // every weapon, plain and in each finish, at 2x on one sheet (strips/all.png)
      var C = 136, cv = document.createElement('canvas'); cv.width = 6 * C + 8; cv.height = 12 * C + 8; var g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#0a0e2a'; g.fillRect(0, 0, cv.width, cv.height);
      WEAP.forEach(function (w, r) { [null].concat(FIN.map(function (f) { return f.id; })).forEach(function (fid, c) { var sp = sprite(w.id, fid, 0), N = sp.rs.N, k = 2, cc = centerOf(sp, k);      // one scale for all: size is part of rarity
        g.fillStyle = c ? FBY[fid].col : COL[w.r]; g.fillRect(8 + c * C, 8 + r * C, C - 8, 2); g.drawImage(sp.cv, Math.round(8 + c * C + (C - 8) / 2 - cc[0]), Math.round(8 + r * C + C / 2 - cc[1]), N * k, N * k); }); });
      return cv.toDataURL('image/png'); },
    clear: function () { plan = null; owned = {}; equip = null; }
  };
  if (document.fonts && document.fonts.load) document.fonts.load('40px "Jersey 25"');
  PEOPLE.ready(function () { try { var g = Object.assign({}, (window.PLAYER || {}).gear || {}); g.weapon = null; hero = PEOPLE.avatar(null, g); heroLoaded = true; } catch (e) { TOY.errors.push(String(e)); } });
  requestAnimationFrame(frame);
})();
