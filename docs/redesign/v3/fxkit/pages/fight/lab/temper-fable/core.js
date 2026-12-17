/* TEMPER-FABLE core: a tiny deterministic film engine for the GRADE (F..S) reveal variants.
   Every frame is a pure function of t (ms): no state between frames, so TEMPER.seek(t) repeats bit for bit (filming) and real time just calls it with the clock.
   The world is drawn into low-res buffers (P = screen px per art px: 2, 4 or 8) and scaled up nearest-neighbour; words are drawn on the 1280x720 screen in Jersey 25.
   window.TEMPER = { ready, play(opts), seek(t), dur(), marks(), variants } */
(function () {
  'use strict';
  var W = 1280, H = 720, INK = '#0A0812', CREAM = '#F4ECD8';
  var RAR = [
    { n: 'COMMON', c: '#C8D0DC', f: ['#141A28', '#2C3648', '#5A6880', '#C8D0DC'], hi: '#FFFFFF' },
    { n: 'UNCOMMON', c: '#5CE06A', f: ['#04200F', '#0C4A22', '#1E9A44', '#5CE06A'], hi: '#D8FFDC' },
    { n: 'RARE', c: '#4AA0FF', f: ['#061434', '#103474', '#2470D8', '#4AA0FF'], hi: '#DCEEFF' },
    { n: 'EPIC', c: '#B060FF', f: ['#14062C', '#34145E', '#7434C8', '#B060FF'], hi: '#F0E0FF' },
    { n: 'LEGENDARY', c: '#FFD23C', f: ['#2E1602', '#7A4206', '#E09A10', '#FFD23C'], hi: '#FFFBD0' },
    { n: 'MYTHICAL', c: '#FF2E63', f: ['#22030C', '#5E0820', '#C81444', '#FF2E63'], hi: '#FFD0DC' },
    { n: 'CALAMITY', c: '#19D3C5', f: ['#04060F', '#0B1026', '#0E6C7C', '#19D3C5'], hi: '#E8FFF9' }];
  var GR = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], GODDS = [0.15, 0.20, 0.22, 0.20, 0.13, 0.075, 0.025], GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7], DMG = [60, 90, 160, 420, 1100, 2900, 8400];
  var WFILE = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity'],
    WNAME = ['THE BILGE CUTLASS', 'THE SEA-GLASS MACHETE', "THE WHALER'S HARPOON", 'THE DROWNED ANCHOR', 'THE NOONBLADE', "THE KRAKEN'S FANG", 'THE GREAT WAVE'];
  /* the grade's own materials (DECISIONS 2026-12-16 14:55): F/E driftwood, D/C iron, B steel, A silver, S white-hot. [dark, mid, light, shine] */
  var MAT = [['#2A1A0E', '#6B4526', '#8E6236', '#C09058'], ['#2A1A0E', '#74502C', '#9A6E3E', '#CCA066'], ['#12141C', '#353A48', '#555C6E', '#8890A8'], ['#12141C', '#3E4454', '#616A80', '#98A2BC'],
    ['#141C2A', '#44556E', '#6F86A6', '#B4CAE4'], ['#22263A', '#8E96AC', '#C4CADA', '#FFFFFF'], ['#6A4A10', '#FFE9A0', '#FFF8DC', '#FFFFFF']];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, d) { return clamp((t - a) / d, 0, 1); }
  function eo(u) { return 1 - Math.pow(1 - u, 3); } function ei(u) { return u * u * u; } function eio(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function back(u) { var c = 2.2; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
  function hh(i, s) { var x = Math.sin(i * 127.1 + (s || 0) * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); }
  function R(v) { return Math.round(v); }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, b, u) { var x = hex(a), y = hex(b); return 'rgb(' + R(lerp(x[0], y[0], u)) + ',' + R(lerp(x[1], y[1], u)) + ',' + R(lerp(x[2], y[2], u)) + ')'; }

  /* ---- buffers ---- */
  var bufs = {};
  function getBuf(P) { if (!bufs[P]) { var c = document.createElement('canvas'); c.width = W / P; c.height = H / P; bufs[P] = { c: c, g: c.getContext('2d') }; } return bufs[P]; }
  function Frame(g) { this.g = g; }
  /* draw one low-res layer: fn(g, bw, bh) in art px; (ox, oy) = a whole-art-px shake */
  Frame.prototype.layer = function (P, fn, ox, oy) { var b = getBuf(P), g = b.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, b.c.width, b.c.height); g.imageSmoothingEnabled = false; g.save(); g.translate(R(ox || 0), R(oy || 0)); fn(g, b.c.width, b.c.height); g.restore();
    this.g.imageSmoothingEnabled = false; this.g.drawImage(b.c, 0, 0, b.c.width, b.c.height, 0, 0, W, H); };

  /* ---- assets ---- */
  var IMG = {}, WP = [];
  function load(name, src) { return new Promise(function (ok, bad) { var i = new Image(); i.onload = function () { IMG[name] = i; ok(); }; i.onerror = function () { bad(new Error('img ' + src)); }; i.src = (T.base || '') + src; }); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function prepWeapon(r) { var a = IMG['w' + r], m = IMG['m' + r], w = a.width, h = a.height, c = cv(w, h), g = c.getContext('2d'); g.drawImage(a, 0, 0); var px = g.getImageData(0, 0, w, h);
    var c2 = cv(w, h), g2 = c2.getContext('2d'); g2.drawImage(m, 0, 0); var md = g2.getImageData(0, 0, w, h).data, ord = new Uint8Array(w * h), lum = new Uint8Array(w * h), i, n = w * h, lo = 255, hi = 0;
    for (i = 0; i < n; i++) { ord[i] = md[i * 4 + 3] > 0 ? md[i * 4] : 0; if (px.data[i * 4 + 3] > 0) { var l = R(0.3 * px.data[i * 4] + 0.59 * px.data[i * 4 + 1] + 0.11 * px.data[i * 4 + 2]); lum[i] = l; if (ord[i] > 0) { if (l < lo) lo = l; if (l > hi) hi = l; } } }
    var o = { r: r, w: w, h: h, px: px, ord: ord, lum: lum, lo: lo, hi: hi, norm: c, cache: {}, px0: w / 2, py0: h - 5 };
    /* where the blade ends: the bounding rows of ord > 0 */
    var top = h, bot = 0, x, y; for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (ord[y * w + x] > 0) { if (y < top) top = y; if (y > bot) bot = y; } o.top = top; o.bot = bot;
    /* where the BLADE starts (the top of the guard), as a fill level 0..1: the widest row of the lower half is the guard; going up from it, the first row at most 60 % as wide is blade. Capped at 0.4 for odd shapes. */
    var rw = [], rmax = 0, ry = bot, rord = []; for (y = 0; y < h; y++) { var c0 = 0, om = 0; for (x = 0; x < w; x++) if (ord[y * w + x] > 0) { c0++; if (ord[y * w + x] > om) om = ord[y * w + x]; } rw[y] = c0; rord[y] = om; }
    for (y = bot; y >= (top + bot) / 2; y--) if (rw[y] > rmax) { rmax = rw[y]; ry = y; } var yb = ry; while (yb > top && rw[yb] > rmax * 0.6) yb--; o.blade0 = Math.min(0.4, rord[yb] / 255); return o; }
  /* a recoloured copy of the weapon: fn(i, rgba) -> writes d[i*4..] */
  function variant(wp, key, fn) { if (wp.cache[key]) return wp.cache[key]; var c = cv(wp.w, wp.h), g = c.getContext('2d'), d = g.createImageData(wp.w, wp.h), s = wp.px.data, n = wp.w * wp.h, i; for (i = 0; i < n; i++) { if (s[i * 4 + 3] === 0) continue; fn(i, s, d.data); } g.putImageData(d, 0, 0); wp.cache[key] = c; return c; }
  function wDark(wp, k) { k = k === undefined ? 0.74 : k; return variant(wp, 'dark' + k, function (i, s, d) { var q = i * 4, kk = wp.ord[i] > 0 ? k : 0.35; d[q] = R(lerp(s[q], 10, kk)); d[q + 1] = R(lerp(s[q + 1], 8, kk)); d[q + 2] = R(lerp(s[q + 2], 18, kk)); d[q + 3] = 255; }); }
  function wSil(wp, col) { var c = hex(col); return variant(wp, 'sil' + col, function (i, s, d) { var q = i * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; }); }
  /* the blade (ord > 0) painted in a 5-tone ramp by its own light and dark; the grip keeps its colours */
  function rampOf(ramp) { return ramp.map(hex); }
  function wTint(wp, key, ramp) { var rp = rampOf(ramp), nR = rp.length; if (!wp.rank) { /* tone by RANK of brightness, not by brightness: a bright blade still gets the whole ramp, so the colour stays saturated */
      var cnt = new Uint32Array(256), cum = new Float32Array(256), n = 0, i, acc = 0; for (i = 0; i < wp.w * wp.h; i++) if (wp.ord[i] > 0) { cnt[wp.lum[i]]++; n++; } for (i = 0; i < 256; i++) { cum[i] = (acc + cnt[i] / 2) / Math.max(1, n); acc += cnt[i]; } wp.rank = cum; }
    return variant(wp, 'tint' + key, function (i, s, d) { var q = i * 4; if (wp.ord[i] === 0) { d[q] = s[q]; d[q + 1] = s[q + 1]; d[q + 2] = s[q + 2]; d[q + 3] = 255; return; }
      var k = clamp(Math.floor(wp.rank[wp.lum[i]] * nR), 0, nR - 1), c = rp[k]; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; }); }
  /* THE FILL: pixels whose order <= level show `top`, the others `under`; the front row is `hot`. wob(x) shifts the level per column (slosh). Composed fresh each frame (the sprite is tiny). */
  var fillC = null;
  function wFill(wp, level, top, under, hot, wob) { if (!fillC) fillC = cv(64, 96); var g = fillC.getContext('2d'); g.clearRect(0, 0, 64, 96); var w = wp.w, h = wp.h, a = top.getContext('2d').getImageData(0, 0, w, h).data, b = under.getContext('2d').getImageData(0, 0, w, h).data, o = g.createImageData(w, h), d = o.data, hc = hex(hot), x, y, i, q, thr, v;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; q = i * 4; if (wp.px.data[q + 3] === 0) continue; v = wp.ord[i]; thr = level * 255 + (wob ? wob(x) : 0);
      if (v === 0 || level <= 0) { d[q] = b[q]; d[q + 1] = b[q + 1]; d[q + 2] = b[q + 2]; } else if (v <= thr - 9 || level >= 1) { d[q] = a[q]; d[q + 1] = a[q + 1]; d[q + 2] = a[q + 2]; } else if (v <= thr) { d[q] = hc[0]; d[q + 1] = hc[1]; d[q + 2] = hc[2]; } else { d[q] = b[q]; d[q + 1] = b[q + 1]; d[q + 2] = b[q + 2]; } d[q + 3] = 255; }
    g.putImageData(o, 0, 0); return fillC; }
  /* draw a weapon canvas: (x, y) = where the grip pivot goes, ang in radians (0 = tip up), sc = whole number scale */
  function wDraw(g, wp, c, x, y, ang, sc, alpha) { g.save(); g.translate(R(x), R(y)); if (ang) g.rotate(ang); sc = sc || 1; if (sc !== 1) g.scale(sc, sc); if (alpha !== undefined) g.globalAlpha = alpha; g.drawImage(c, 0, 0, wp.w, wp.h, -R(wp.px0), -wp.py0, wp.w, wp.h); g.restore(); }
  function wAura(g, wp, col, x, y, ang, sc, d) { var s = wSil(wp, col); d = d || 1; [[d, 0], [-d, 0], [0, d], [0, -d]].forEach(function (o) { wDraw(g, wp, s, x + o[0], y + o[1], ang, sc); }); }

  /* ---- pixel shapes ---- */
  function disc(g, cx, cy, r, col) { g.fillStyle = col; cx = R(cx); cy = R(cy); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); g.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } }
  function ring(g, cx, cy, r, th, col) { if (r <= 0) return; g.fillStyle = col; cx = R(cx); cy = R(cy); r = R(r); var ri = Math.max(0, r - th); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)), wi = Math.abs(dy) < ri ? Math.floor(Math.sqrt(ri * ri - dy * dy)) : -1; if (wi < 0) g.fillRect(cx - w, cy + dy, w * 2 + 1, 1); else { g.fillRect(cx - w, cy + dy, w - wi, 1); g.fillRect(cx + wi + 1, cy + dy, w - wi, 1); } } }
  /* an expanding ring event */
  function pulse(g, t, t0, x, y, r0, r1, life, col, th) { var u = (t - t0) / life; if (u < 0 || u >= 1) return; ring(g, x, y, lerp(r0, r1, eo(u)), Math.max(1, R((th || 2) * (1 - u) + 0.4)), col); }
  function rays(g, cx, cy, n, rot, len, col, wide) { g.fillStyle = col; wide = wide || 0.5; var st = Math.PI * 2 / n; for (var i = 0; i < n; i++) { var a = rot + i * st; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.lineTo(cx + Math.cos(a + st * wide) * len, cy + Math.sin(a + st * wide) * len); g.closePath(); g.fill(); } }
  /* closed-form particles. o = { x, y, n, sp, life, grav, cols, seed, s, a0, spread, drag } */
  function burst(g, t, t0, o) { var dt = t - t0; if (dt < 0 || dt > o.life) return; var n = o.n, sd = o.seed || 1, sp0 = o.spread === undefined ? Math.PI * 2 : o.spread, a0 = o.a0 || 0, s = dt / 1000, i;
    for (i = 0; i < n; i++) { var life = o.life * (0.55 + 0.45 * hh(i, sd + 2)); if (dt > life) continue; var a = a0 + (hh(i, sd) - 0.5) * sp0, sp = o.sp * (0.35 + 0.65 * hh(i, sd + 1)), k = o.drag ? (1 - Math.exp(-o.drag * s)) / o.drag : s;
      var x = o.x + Math.cos(a) * sp * k, y = o.y + Math.sin(a) * sp * k + 0.5 * (o.grav || 0) * s * s, sz = (o.s || 1) + (hh(i, sd + 3) < 0.3 ? 1 : 0); if (dt > life * 0.7) sz = Math.max(1, sz - 1);
      g.fillStyle = o.cols[i % o.cols.length]; g.fillRect(R(x), R(y), sz, sz); } }
  /* a stream: particles born rate/s between t0 and t1 at pos(tb) */
  function stream(g, t, t0, t1, rate, pos, o) { var step = 1000 / rate, i0 = Math.max(0, Math.ceil((t - o.life - t0) / step)), i1 = Math.floor((Math.min(t, t1) - t0) / step), i, sd = o.seed || 1;
    for (i = i0; i <= i1; i++) { var tb = t0 + i * step, dt = t - tb, life = o.life * (0.5 + 0.5 * hh(i, sd + 2)); if (dt < 0 || dt > life) continue; var p = pos(tb, i), a = (o.a0 || 0) + (hh(i, sd) - 0.5) * (o.spread === undefined ? 6.283 : o.spread), sp = o.sp * (0.35 + 0.65 * hh(i, sd + 1)), s = dt / 1000;
      var x = p[0] + Math.cos(a) * sp * s, y = p[1] + Math.sin(a) * sp * s + 0.5 * (o.grav || 0) * s * s, sz = (o.s || 1) + (hh(i, sd + 3) < 0.25 ? 1 : 0); if (dt > life * 0.7) sz = Math.max(1, sz - 1); g.fillStyle = o.cols[i % o.cols.length]; g.fillRect(R(x), R(y), sz, sz); } }
  /* a whole-px shake that dies out: returns [dx, dy] */
  function shake(t, t0, amp, dur) { var u = (t - t0) / dur; if (u < 0 || u >= 1) return [0, 0]; var k = Math.floor(t / 34), a = amp * (1 - u); return [R((hh(k, 3) - 0.5) * 2 * a), R((hh(k, 7) - 0.5) * 2 * a)]; }
  function addv(a, b) { return [a[0] + b[0], a[1] + b[1]]; }

  /* ---- the deck (the game's dusk deck, 640x360 art px, drawn 1 art px = 1 buffer px; (sx, sy) = the art px in the top-left corner) ---- */
  function deck(g, bw, bh, sx, sy, o) { o = o || {}; sx = R(sx); sy = R(sy); g.fillStyle = '#2A1E44'; g.fillRect(-8, -8, bw + 16, bh + 16); if (sy > 300) { g.fillStyle = '#2A1A1A'; g.fillRect(-8, -8, bw + 16, bh + 16); }
    g.drawImage(IMG.sky, -R(sx * (o.psky === undefined ? 1 : o.psky)), -R(sy * (o.psky === undefined ? 1 : o.psky))); if (!o.noShip) g.drawImage(IMG.ship, -sx, -sy); g.drawImage(IMG.deck, -sx, -sy); if (!o.noUs) g.drawImage(IMG.us, -sx, -sy);
    if (sy + bh > 360) { g.fillStyle = '#3A2420'; g.fillRect(-8, 360 - sy, bw + 16, bh); } }
  function dim(g, bw, bh, col, a) { g.globalAlpha = a; g.fillStyle = col; g.fillRect(-8, -8, bw + 16, bh + 16); g.globalAlpha = 1; }

  /* ---- words (screen px) ---- */
  function text(g, s, x, y, size, col, o) { o = o || {}; g.save(); g.font = size + 'px "Jersey 25", monospace'; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; x = R(x); y = R(y); if (o.alpha !== undefined) g.globalAlpha = o.alpha;
    if (o.rot) { g.translate(x, y); g.rotate(o.rot); x = 0; y = 0; } var ol = o.ol === undefined ? Math.max(2, R(size / 12) * 2) : o.ol;
    if (ol) { g.lineJoin = 'miter'; g.miterLimit = 2; g.strokeStyle = o.olc || INK; g.lineWidth = ol * 2; g.strokeText(s, x, y + (o.drop === undefined ? R(size / 14) : o.drop)); g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); g.restore(); }
  /* a word that slams in: scale from big to 1 with a little overshoot */
  function slam(g, s, x, y, size, col, t, t0, o) { var u = seg(t, t0, 220); if (t < t0) return; var k = u < 1 ? lerp(2.2, 1, eo(u)) : 1; text(g, s, x, y, R(size * k / 2) * 2, col, o); }
  function header(g, C, a) { var r = C.RR, nm = C.name, gg = g; gg.save(); gg.font = '34px "Jersey 25", monospace'; var w1 = gg.measureText(r.n).width; gg.font = '44px "Jersey 25", monospace'; var w2 = gg.measureText(nm).width; gg.restore(); var x0 = 640 - (w1 + 18 + w2) / 2;
    text(g, r.n, x0, 36, 34, r.c, { align: 'left', alpha: a }); text(g, nm, x0 + w1 + 18, 34, 44, CREAM, { align: 'left', alpha: a }); }
  function title(g, t, line2) { if (t > 1150) return; var a = t < 900 ? 1 : 1 - Math.floor(seg(t, 900, 250) * 4) / 4; g.save(); g.globalAlpha = 0.72 * a; g.fillStyle = INK; g.fillRect(0, 286, W, 148); g.restore(); slam(g, 'THE GRADE', 640, 340, 96, CREAM, t, 60, { alpha: a }); if (t > 260) text(g, line2 || 'HOW STRONG IS IT?', 640, 406, 36, '#FFD23C', { alpha: a }); }
  /* the F..S strip: cur = the grade reached so far, tStep = when it was reached (pop) */
  function ladder(g, x, y, cur, t, tStep, o) { o = o || {}; var sw = o.sw || 58, w = sw * 7, i; g.fillStyle = 'rgba(10,8,18,0.78)'; g.fillRect(R(x - w / 2 - 10), y - 26, w + 20, 52); g.fillStyle = '#3A3258'; g.fillRect(R(x - w / 2 - 10), y + 22, w + 20, 4);
    for (i = 0; i < 7; i++) { var cx = x - w / 2 + sw * i + sw / 2, lit = i <= cur, isCur = i === cur, pop = isCur ? 1 + 0.9 * (1 - eo(seg(t, tStep, 260))) : 1, col = o.cols ? (lit ? o.cols[i] : '#4A4266') : (lit ? CREAM : '#4A4266');
      text(g, GR[i], cx, y - (isCur ? 3 : 0), R((isCur ? 52 : 36) * pop / 2) * 2, col, { ol: isCur ? 4 : 2 }); if (isCur) { g.fillStyle = o.cols ? o.cols[i] : CREAM; g.fillRect(R(cx - 18), y + 22, 36, 4); } } }
  function powerOf(C, gi) { return Math.round(DMG[C.rar] * GMUL[gi]); }
  /* POWER counter: steps = [{ t, g }] in order; counts up 380 ms after each step */
  function powerNow(C, steps, t) { var v = powerOf(C, 0), i; for (i = 0; i < steps.length; i++) { if (t < steps[i].t) break; var a = i ? powerOf(C, steps[i - 1].g) : powerOf(C, 0), b = powerOf(C, steps[i].g); v = lerp(a, b, eo(seg(t, steps[i].t, 380))); } return v; }
  function gradeNow(steps, t) { var gi = 0, ts = -1e9, i; for (i = 0; i < steps.length; i++) if (t >= steps[i].t) { gi = steps[i].g; ts = steps[i].t; } return [gi, ts]; }
  function power(g, x, y, v, base, t, tStep, o) { o = o || {}; var size = o.size || 76, pop = 1 + 0.25 * (1 - eo(seg(t, tStep, 300))); text(g, 'POWER', x, y - size * 0.62, R(size * 0.36), '#B8B0D8', { ol: 3 });
    text(g, fmt(v), x, y, R(size * pop / 2) * 2, o.col || CREAM, { ol: 5 }); var pct = Math.round((v / base - 1) * 100); if (pct > 0) text(g, '+' + pct + '% vs F', x, y + size * 0.6, R(size * 0.34), '#7CFF8A', { ol: 3 }); else text(g, 'GRADE F = BASE POWER', x, y + size * 0.6, R(size * 0.26), '#8E86B0', { ol: 2 }); }

  /* ---- THE SEAL (the grade's own language: cream letter on a stamped seal; the MATERIAL says the rank) ---- */
  function seal(g, cx, cy, gi, r, t) { var m = MAT[gi], i; cx = R(cx); cy = R(cy);
    if (gi === 6) { rays(g, cx, cy, 8, Math.floor((t || 0) / 120) * 0.05, r * 1.75, '#FFFFFF', 0.36); rays(g, cx, cy, 8, Math.floor((t || 0) / 120) * 0.05 + 0.39, r * 1.4, '#FFE9A0', 0.3); }
    for (i = 0; i < 12; i++) { var a = i * Math.PI / 6; disc(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(2, r * 0.2), INK); } disc(g, cx, cy, r + 1, INK);
    for (i = 0; i < 12; i++) { var a2 = i * Math.PI / 6; disc(g, cx + Math.cos(a2) * r, cy + Math.sin(a2) * r, Math.max(1, r * 0.2 - 1), m[1]); }
    disc(g, cx, cy, r, m[1]); disc(g, cx - 1, cy - 1, r - 2, m[2]); disc(g, cx + 1, cy + 1, r - 3, m[1]); ring(g, cx, cy, r - 3, Math.max(1, R(r / 10)), m[0]); disc(g, cx, cy, r - 5 - R(r / 10), m[2]); disc(g, cx + 1, cy + 2, r - 6 - R(r / 10), m[1]);
    if (gi >= 5) ring(g, cx, cy, r - 6 - R(r / 10), 1, m[3]); if (gi === 4) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { disc(g, cx + d[0] * (r - 2) * 0.72, cy + d[1] * (r - 2) * 0.72, 1, m[3]); });
    if (gi < 2) { g.fillStyle = m[0]; for (i = 0; i < 4; i++) g.fillRect(cx - R(r * 0.5) + i * 2, cy - R(r * 0.5) + i * R(r * 0.3), R(r * 0.5), 1); }
    g.fillStyle = m[3]; g.fillRect(cx - R(r * 0.55), cy - R(r * 0.6), R(r * 0.3), 1); g.fillRect(cx - R(r * 0.65), cy - R(r * 0.5), 1, R(r * 0.25)); }
  /* a stamped seal with its letter: sx, sy in SCREEN px, r in art px of buffer P. Lands at t0 with a slam. */
  function stamp(F, P, sx, sy, gi, r, t, t0) { if (t < t0) return; var u = seg(t, t0, 200), k = lerp(2.4, 1, eo(u)), rr = Math.max(4, R(r * k)); F.layer(P, function (g) { pulse(g, t, t0 + 160, sx / P, sy / P, r, r * 2.6, 420, CREAM, 3); seal(g, sx / P, sy / P, gi, rr, t); });
    text(F.g, GR[gi], sx + (gi === 6 ? 0 : 2), sy + 2, R(rr * P * 1.25 / 2) * 2, CREAM, { ol: Math.max(4, R(rr * P / 16)), olc: '#140C1C' }); }

  /* ---- crew panels (busts 96x112; row 0: grin, wow, tears, terror, det) ---- */
  var EXPR = { grin: 0, wow: 1, tears: 2, terror: 3, det: 4 };
  function panel(F, who, expr, x, y, t, t0, o) { if (t < t0) return; o = o || {}; var g = F.g, sc = o.sc || 2, w = 96 * sc, h = 112 * sc, u = seg(t, t0, 260), dx = R((1 - back(u)) * (o.from || 300)), col = o.col || '#34145E', hi = o.hi || '#7434C8', i; x = R(x + dx); y = R(y);
    g.save(); g.imageSmoothingEnabled = false; g.fillStyle = INK; g.fillRect(x - 8, y - 8, w + 16, h + 16); g.fillStyle = CREAM; g.fillRect(x - 4, y - 4, w + 8, h + 8); g.fillStyle = col; g.fillRect(x, y, w, h);
    g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = hi; for (i = 0; i < 14; i++) { var a = i * 0.449 + Math.floor(t / 90) * 0.07, cx = x + w / 2, cy = y + h * 0.55; g.beginPath(); g.moveTo(cx + Math.cos(a) * w * 0.34, cy + Math.sin(a) * h * 0.34); g.lineTo(cx + Math.cos(a - 0.05) * w * 1.2, cy + Math.sin(a - 0.05) * h * 1.2); g.lineTo(cx + Math.cos(a + 0.05) * w * 1.2, cy + Math.sin(a + 0.05) * h * 1.2); g.fill(); }
    var bob = (Math.floor(t / 130) % 2) * sc; g.drawImage(IMG['b_' + who], EXPR[expr] * 96, 0, 96, 112, x, y + bob, w, h); g.restore(); }

  /* ---- THE SHATTER: the picture `snap` breaks into triangles from (ix, iy); what is behind must already be on g ---- */
  var mesh = null;
  function getMesh() { if (mesh) return mesh; var nx = 9, ny = 6, pts = [], tris = [], i, j; for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++) { var ex = i === 0 || i === nx, ey = j === 0 || j === ny; pts.push([i * W / nx + (ex ? 0 : (hh(i + j * 17, 5) - 0.5) * 90), j * H / ny + (ey ? 0 : (hh(i + j * 17, 9) - 0.5) * 80)]); }
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (hh(a, 2) < 0.5) { tris.push([a, b, c]); tris.push([b, d, c]); } else { tris.push([a, b, d]); tris.push([a, d, c]); } } mesh = { pts: pts, tris: tris }; return mesh; }
  /* cracks grow along the mesh edges out from the impact: reach = radius in px */
  function cracks(g, ix, iy, reach, col, lw) { var m = getMesh(), i, k; g.save(); g.lineJoin = 'miter'; g.lineCap = 'butt'; for (var pass = 0; pass < 2; pass++) { g.strokeStyle = pass ? col : INK; g.lineWidth = pass ? lw : lw + 4; g.beginPath();
      for (i = 0; i < m.tris.length; i++) { var tr = m.tris[i]; for (k = 0; k < 3; k++) { var p = m.pts[tr[k]], q = m.pts[tr[(k + 1) % 3]], d = Math.hypot((p[0] + q[0]) / 2 - ix, (p[1] + q[1]) / 2 - iy); if (d < reach && hh(tr[k] * 131 + tr[(k + 1) % 3], 4) < 0.7) { g.moveTo(R(p[0]), R(p[1])); g.lineTo(R(q[0]), R(q[1])); } } } g.stroke(); } g.restore(); }
  function shatter(g, snap, t, t0, ix, iy, o) { o = o || {}; var m = getMesh(), dt = t - t0, i; if (dt < 0) { g.drawImage(snap, 0, 0); return; } var s = dt / 1000;
    for (i = 0; i < m.tris.length; i++) { var tr = m.tris[i], a = m.pts[tr[0]], b = m.pts[tr[1]], c = m.pts[tr[2]], cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3, d = Math.hypot(cx - ix, cy - iy), del = d * 0.00035, ss = s - del; if (ss < 0) { ss = 0; }
      var an = Math.atan2(cy - iy, cx - ix), sp = (o.sp || 520) * (0.6 + 0.8 * hh(i, 11)), x = cx + Math.cos(an) * sp * ss, y = cy + Math.sin(an) * sp * ss + 900 * ss * ss, rot = (hh(i, 13) - 0.5) * 5 * ss, sc = Math.max(0, 1 - ss * 0.5); if (y - 200 > H || sc <= 0) continue;
      g.save(); g.translate(R(x), R(y)); g.rotate(rot); g.scale(sc, sc); g.translate(-cx, -cy); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.closePath(); g.clip(); g.drawImage(snap, 0, 0); g.lineWidth = 6; g.strokeStyle = o.edge || '#FFFFFF'; g.stroke(); g.restore(); } }

  /* ---- THE JACKPOT PLATE (grade S): what is behind the broken screen. t = ms since it is first seen. ---- */
  function plate(F, C, t, o) { o = o || {}; var r = C.RR, wp = C.wp, cal = C.rar >= 6, f = r.f, sh = addv(shake(t, 0, 5, 420), cal ? shake(t, 900, 4, 380) : [0, 0]);
    F.layer(4, function (g, bw, bh) { g.fillStyle = f[1]; g.fillRect(-8, -8, bw + 16, bh + 16); var rot = Math.floor(t / 70) * 0.012; rays(g, 112, 84, 14, rot, 420, f[2], 0.5); rays(g, 112, 84, 14, rot + 0.11, 420, mix(f[2], f[3], 0.45), 0.18);
      disc(g, 112, 84, 74, mix(f[2], f[3], 0.5)); disc(g, 112, 84, 66, f[3]); disc(g, 112, 84, 58, r.hi);
      /* sparkles rain */ for (var i = 0; i < 46; i++) { var per = 1500 + hh(i, 21) * 1500, ph = ((t + hh(i, 22) * per) % per) / per, x = R(hh(i, 23) * bw), y = R(ph * (bh + 20) - 10), s = hh(i, 24) < 0.3 ? 2 : 1; g.fillStyle = i % 3 ? r.hi : '#FFFFFF'; g.fillRect(x, y, s, s); if (s === 2 && (Math.floor(t / 110) + i) % 3 === 0) { g.fillRect(x - 2, y, 6, 1); g.fillRect(x, y - 2, 1, 6); } }
      pulse(g, t, 0, 112, 84, 30, 260, 700, '#FFFFFF', 5); pulse(g, t, 160, 112, 84, 30, 260, 800, r.hi, 4); if (cal) { pulse(g, t, 900, 112, 84, 30, 280, 800, '#FFFFFF', 5); pulse(g, t, 1060, 112, 84, 20, 280, 900, f[3], 4); }
      burst(g, t, 0, { x: 104, y: 84, n: 90, sp: 260, life: 1300, grav: 220, cols: ['#FFFFFF', r.hi, f[3], '#FFE9A0'], seed: 61, s: 2, drag: 1.4 });
      var k = lerp(2.2, 1, eo(seg(t, 0, 240))); seal(g, 112, 84, 6, R(46 * k), t); }, sh[0], sh[1]);
    var sk = lerp(2.2, 1, eo(seg(t, 0, 240))); text(F.g, 'S', 448 + sh[0] * 4, 344 + sh[1] * 4, R(250 * sk / 2) * 2, CREAM, { ol: 12, olc: '#3A2406' });
    F.layer(8, function (g) { var bob = R(Math.sin(t / 420) * 1.5), wx = 100, wy = 63 + bob, u = seg(t, 120, 320), yy = wy + R((1 - back(u)) * 60); if (t < 120) return; wAura(g, wp, '#FFFFFF', wx, yy, 0, 1, 1); wDraw(g, wp, wp.norm, wx, yy, 0, 1);
      /* a shine sweep along the blade */ var per = (t % 1400) / 1400; if (per < 0.35) { var thr = per / 0.35 * 255, w = wp.w, hgt = wp.h; g.fillStyle = '#FFFFFF'; for (var y = 0; y < hgt; y++) for (var x = 0; x < w; x++) { var v = wp.ord[y * w + x]; if (v > 0 && Math.abs(v - thr) < 7) g.fillRect(R(wx - R(wp.px0) + x), R(yy - wp.py0 + y), 1, 1); } } }, R(sh[0] / 2), R(sh[1] / 2));
    slam(F.g, 'MAX GRADE!', 448, 104, 88, '#FFFFFF', t, 380, { ol: 8, olc: f[0] });
    if (t > 700) { var pv = lerp(C.pow[5], C.pow[6], eo(seg(t, 700, 900))); power(F.g, 800, 636, pv, C.pow[0], t, 1600, { size: 92, col: '#FFFFFF' }); }
    if (t > 1900) text(F.g, '1 in 40 weapons roll an S', 448, 610, 30, r.hi, { ol: 3 });
    var pc = { col: f[1], hi: f[2], from: 360 }; panel(F, 'captain', 'tears', 1056, 96, t, 1100, pc); panel(F, 'brakka', 'tears', 1056, 344, t, 1350, pc); if (cal) { pc.from = -360; panel(F, 'wren', 'tears', 16, 96, t, 1600, pc); panel(F, 'tide', 'wow', 16, 344, t, 1850, pc); } }

  /* ---- the shared end for F..A: the seal lands beside the weapon, the POWER settles, one crew panel reacts (AFTER the result) ---- */
  function endCard(F, C, t, t0, o) { if (t < t0) return; var gi = C.grade, r = C.RR; stamp(F, 4, o.sx, o.sy, gi, o.r || 22, t, t0);
    if (t > t0 + 500) { var od = Math.round(10 / GODDS[gi]) / 10, wy = o.wy === undefined ? o.sy + (o.r || 22) * 4 + 44 : o.wy, wx = o.wx === undefined ? o.sx : o.wx; if (!o.noWord) text(F.g, 'GRADE ' + GR[gi], wx, wy, 44, CREAM, { ol: 4 }); if (gi >= 4) text(F.g, '1 in ' + od + ' weapons', wx, wy + (o.noWord ? 0 : 40), 26, '#B8B0D8', { ol: 3 }); }
    var ex = gi <= 1 ? 'det' : gi <= 3 ? 'grin' : 'wow'; panel(F, 'captain', ex, o.px === undefined ? 1056 : o.px, o.py === undefined ? 440 : o.py, t, t0 + (o.pdelay === undefined ? 800 : o.pdelay), { col: r.f[1], hi: r.f[2], from: o.pfrom || 300 }); }
  var END_HOLD = 2600;

  /* ---- player ---- */
  var T = window.TEMPER = { ready: false, variants: {}, names: {} }, view, vg, snapC, cur = null, t0 = 0, raf = 0, seeking = false, F, onDone = null;
  var U = T.U = { W: W, H: H, INK: INK, CREAM: CREAM, RAR: RAR, GR: GR, GODDS: GODDS, GMUL: GMUL, MAT: MAT, IMG: IMG, clamp: clamp, lerp: lerp, seg: seg, eo: eo, ei: ei, eio: eio, back: back, hh: hh, R: R, fmt: fmt, mix: mix, hex: hex,
    wDark: wDark, wSil: wSil, wTint: wTint, wFill: wFill, wDraw: wDraw, wAura: wAura, disc: disc, ring: ring, pulse: pulse, rays: rays, burst: burst, stream: stream, shake: shake, addv: addv, deck: deck, dim: dim,
    text: text, slam: slam, header: header, title: title, ladder: ladder, power: power, powerNow: powerNow, gradeNow: gradeNow, powerOf: powerOf, seal: seal, stamp: stamp, panel: panel, cracks: cracks, shatter: shatter, plate: plate, endCard: endCard, END_HOLD: END_HOLD,
    /* draw scene A into the snapshot canvas and return it (for shatter / split) */
    snap: function (fn) { var sg = snapC.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 1; sg.fillStyle = '#000'; sg.fillRect(0, 0, W, H); fn(new Frame(sg)); return snapC; } };
  T.init = function (canvas, done) { view = canvas; vg = view.getContext('2d'); snapC = cv(W, H); F = new Frame(vg); var ps = [];
    for (var i = 0; i < 7; i++) { ps.push(load('w' + i, 'art/' + WFILE[i] + '.png')); ps.push(load('m' + i, 'art/' + WFILE[i] + '-fill.png')); }
    ps.push(load('sky', 'art/deck-sky.png'), load('ship', 'art/deck-ship.png'), load('deck', 'art/deck-deck.png'), load('us', 'art/deck-us.png'));
    ['captain', 'brakka', 'wren', 'tide'].forEach(function (n) { ps.push(load('b_' + n, 'art/busts_' + n + '.png')); });
    ps.push(document.fonts.load('40px "Jersey 25"'));
    Promise.all(ps).then(function () { for (var i = 0; i < 7; i++) WP[i] = prepWeapon(i); T.ready = true; done && done(); }); };
  T.play = function (o) { o = o || {}; var rar = clamp(o.rarity === undefined ? 4 : o.rarity, 0, 6), gi = clamp(o.grade === undefined ? 6 : o.grade, 0, 6), seed = o.seed === undefined ? 7 : o.seed, v = o.v || 1;
    var C = { v: v, rar: rar, grade: gi, seed: seed, sub: 0.2 + 0.6 * hh(seed, 40 + gi), RR: RAR[rar], wp: WP[rar], name: WNAME[rar], pow: GMUL.map(function (m) { return Math.round(o.power ? o.power * m / GMUL[gi] : DMG[rar] * m); }), clean: !!o.clean, noTitle: !!o.noTitle, noHeader: !!o.noHeader, hold: o.hold };
    if (o.name) C.name = o.name; onDone = o.onDone || null;
    cur = T.variants[v](C, U); cur.C = C; t0 = performance.now(); seeking = false; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); return { dur: cur.dur, marks: cur.marks || {}, power: C.pow[gi] }; };
  function draw(t) { vg.setTransform(1, 0, 0, 1, 0, 0); vg.globalAlpha = 1; vg.fillStyle = '#000'; vg.fillRect(0, 0, W, H); cur.draw(Math.max(0, t), F); }
  function tick() { if (seeking || !cur) return; var t = performance.now() - t0; draw(Math.min(t, cur.dur)); if (t < cur.dur) raf = requestAnimationFrame(tick); else if (onDone) { var f = onDone; onDone = null; f(); } }
  T.stop = function () { seeking = true; onDone = null; cancelAnimationFrame(raf); };
  T.seek = function (t) { seeking = true; cancelAnimationFrame(raf); draw(t); };
  T.dur = function () { return cur ? cur.dur : 0; }; T.marks = function () { return cur ? (cur.marks || {}) : {}; };
})();
