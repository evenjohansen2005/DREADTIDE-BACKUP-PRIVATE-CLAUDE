/* f3 COPY of army/b15/piece.js with f3 edits (tools/mkcopies.py lists every one). */
/* b15 THE ARRIVALS v2 (army round 2, Opus 5.5 soldier b15, 2026-12-16). Built on a14 (round 1): helpers, the chest skins, the eye, the arm tube,
   the gold comet, the ice shards and the crown of light are a14's code, credited in NOTES.md.
   NEW in v2: (1) every type turns the WORLD first (dusk, warm low sun, snow, starlit twilight, storm, moonlit night) with a hard directional wipe;
   (2) one CLOSE SHOT for all six (STAGE.shot(5): the chest 260-300 px tall under a spotlight, a pixel name plate baked at art scale) which is also
   the climb's first frame; (3) the waterspout is a twisting funnel from a rotating cloud, with rising foam rings and a spray skirt, and it WALKS
   onto the deck; (4) the kraken's arm erupts in an EXTREME WIDE where our ship is small: the arm is the full height of the frame, 4x the mast.
   Pixel rule: every shot is drawn into STAGE.shot(P) at art scale and presented once (P = 2 wide, 3 tilt, 4 insert/extreme wide, 5 close). */
(function () {
  'use strict';
  var SEGS = [['regular', 2600], ['gold', 3400], ['diamond', 4300], ['ruby', 5200], ['deepsea', 6900], ['kraken', 12600]];
  var ONLY = (location.search.match(/only=(\w+)/) || [])[1]; if (ONLY) SEGS = SEGS.filter(function (s) { return s[0] === ONLY; });
  var DUR = 0; SEGS.forEach(function (s) { s.push(DUR); DUR += s[1]; });
  var TYPES = ['regular', 'gold', 'diamond', 'ruby', 'deepsea', 'kraken'];
  var IM = {}, nLoad = 0, loaded = false, baked = false;
  function load(n, src) { nLoad++; var i = new Image(); i.onload = i.onerror = function () { if (--nLoad === 0) loaded = true; }; i.src = src; IM[n] = i; }
  TYPES.forEach(function (k) { load(k, k === 'kraken' ? '/fxkit/pages/fight/lab/chestswarm/r2d/ladder-1.png' : 'type-' + k + '.png'); });
  var oldReady = window.PIECEAPI.ready; window.PIECEAPI.ready = function () { return oldReady() && loaded; };

  // ---------- helpers (a14) ----------
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function eOut(k) { return 1 - Math.pow(1 - k, 3); } function eIn(k) { return k * k * k; }
  function eIO(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function q(t, step) { return Math.floor(t / step) * step; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function qb(p0, p1, p2, k) { var m = 1 - k; return [m * m * p0[0] + 2 * m * k * p1[0] + k * k * p2[0], m * m * p0[1] + 2 * m * k * p1[1] + k * k * p2[1]]; }
  function cb(p0, p1, p2, p3, k) { var m = 1 - k; return [m * m * m * p0[0] + 3 * m * m * k * p1[0] + 3 * m * k * k * p2[0] + k * k * k * p3[0], m * m * m * p0[1] + 3 * m * m * k * p1[1] + 3 * m * k * k * p2[1] + k * k * k * p3[1]]; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function sil(img, col) { var c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  function R(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  // discs are baked once per (radius, colour) and blitted: hard pixels, and cheap enough for 400-disc tentacles
  var DC = {};
  function disc(g, cx, cy, r, col) {
    r = Math.max(0, Math.round(r * 4) / 4); var key = col + r, cv = DC[key];
    if (!cv) { var ri = Math.ceil(r); cv = mk(2 * ri + 1, 2 * ri + 1); var dg = cv.getContext('2d'); dg.fillStyle = col;
      for (var dy = -ri; dy <= ri; dy++) { if (r * r - dy * dy < 0) continue; var w = Math.floor(Math.sqrt(r * r - dy * dy) + 0.35); dg.fillRect(ri - w, ri + dy, 2 * w + 1, 1); } cv.ri = ri; DC[key] = cv; }
    g.drawImage(cv, Math.round(cx) - cv.ri, Math.round(cy) - cv.ri);
  }
  function ring(g, cx, cy, rx, ry, th, col, half) {
    if (rx < 1) return; g.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); ry = Math.max(1, ry);
    var rxi = rx - th, ryi = ry - Math.max(1, th * ry / rx);
    for (var dy = -Math.round(ry); dy <= Math.round(ry); dy++) {
      if (half === -1 && dy > 0) continue; if (half === 1 && dy < 0) continue;
      var ow = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) * (dy / ry))));
      if (ryi > 0 && Math.abs(dy) < ryi) { var iw = Math.round(rxi * Math.sqrt(Math.max(0, 1 - (dy / ryi) * (dy / ryi)))); g.fillRect(cx - ow, cy + dy, ow - iw, 1); g.fillRect(cx + iw, cy + dy, ow - iw + 1, 1); }
      else g.fillRect(cx - ow, cy + dy, 2 * ow + 1, 1);
    }
  }
  function ellFill(g, cx, cy, rx, ry, col) { g.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); for (var dy = -Math.round(ry); dy <= Math.round(ry); dy++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) * (dy / ry)))); g.fillRect(cx - w, cy + dy, 2 * w + 1, 1); } }
  function poly(g, pts, col) {
    g.fillStyle = col; var y0 = Infinity, y1 = -Infinity; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      var yc = y + 0.5, xs = [];
      for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (m, n) { return m - n; });
      for (var j = 0; j + 1 < xs.length; j += 2) { var xa = Math.round(xs[j]), xb = Math.round(xs[j + 1]); if (xb > xa) g.fillRect(xa, y, xb - xa, 1); }
    }
  }
  function plus(g, x, y, s, col, core) { x = Math.round(x); y = Math.round(y); R(g, x - s, y, 2 * s + 1, 1, col); R(g, x, y - s, 1, 2 * s + 1, col); if (core) R(g, x, y, 1, 1, core); }
  function spr(g, img, x, yb, sx, sy) { sx = sx || 1; sy = sy || 1; var w = Math.round(img.width * sx), h = Math.round(img.height * sy); g.drawImage(img, Math.round(x - w / 2), Math.round(yb - h), w, h); }
  function alpha(g, a, fn) { if (a <= 0) return; g.globalAlpha = clamp(a); fn(); g.globalAlpha = 1; }
  function shake(u, a, b, amp) { if (u < a || u > b) return 0; var k = seg(u, a, b); return Math.round(amp * (1 - k) * (Math.floor(u / 33) % 2 ? 1 : -1)); }
  function black(c) { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); }
  function flash(c, col, a) { c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1; }
  // a camera = one STAGE shot at pixel size P, looking at the art window from (x0, y0)
  function cam(S, P, x0, y0) { var g = S.shot(P); g.setTransform(1, 0, 0, 1, -Math.round(x0), -Math.round(y0)); return g; }
  function show(c, S, P, dx, dy) { S.present(c, P, dx || 0, dy || 0); }

  // ---------- the six worlds (baked: sky + sea, the enemy ship and our deck relit per type) ----------
  var B = {}, WORLD = {};
  var TINT = { gold: ['#fff2e0', '#ffb060', .10], diamond: ['#c6d2ea', '#e0ecff', .07], ruby: ['#9a86ba', '#ff9aa0', .04], deepsea: ['#8494a8', '#7aa0c0', .05], kraken: ['#4a527c', '#c8c0ff', .03] };
  var SKY = {
    gold: { sky: [[0, '#3a3468'], [26, '#544479'], [50, '#7c5482'], [72, '#a8667c'], [92, '#d27e70'], [110, '#ec9c6c'], [126, '#f8bc78'], [140, '#ffd896'], [149, '#ffeab8']],
      sea: [[155, '#8c6274'], [163, '#7a5470'], [176, '#664664'], [192, '#563a58'], [208, '#4a3250']] },
    diamond: { sky: [[0, '#38405c'], [34, '#465070'], [66, '#566282'], [96, '#6a7694'], [120, '#808ca8'], [138, '#98a4bc'], [149, '#aeb8cc']],
      sea: [[155, '#56627c'], [164, '#4a566e'], [180, '#3e4a62'], [198, '#343e56']] },
    ruby: { sky: [[0, '#0c0920'], [30, '#140e32'], [60, '#1e1446'], [88, '#2c1852'], [110, '#401c5a'], [128, '#58205c'], [142, '#72285c'], [150, '#8a3260']],
      sea: [[155, '#2c1844'], [166, '#241438'], [182, '#1e1030'], [200, '#180c28']] },
    deepsea: { sky: [[0, '#10161f'], [24, '#161d28'], [56, '#1c2532'], [92, '#232e3c'], [122, '#2a3746'], [142, '#324050']],
      sea: [[155, '#26323f'], [164, '#202b37'], [180, '#1b2530'], [198, '#161f29']] },
    kraken: { sky: [[0, '#04060d'], [36, '#070a16'], [76, '#0a0f20'], [112, '#0e152a'], [136, '#131b33'], [149, '#18213b']],
      sea: [[155, '#080b16'], [168, '#070a13'], [190, '#060810']] }
  };
  function bands(g, list, yEnd) { for (var i = 0; i < list.length; i++) { var y0 = list[i][0], y1 = i + 1 < list.length ? list[i + 1][0] : yEnd; R(g, 0, y0, 640, y1 - y0, list[i][1]); } }
  function relit(img, t) { var c = mk(640, 360), g = c.getContext('2d'); g.drawImage(img, 0, 0); if (!TINT[t]) return c;
    g.globalCompositeOperation = 'multiply'; R(g, 0, 0, 640, 360, TINT[t][0]); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = TINT[t][2]; R(g, 0, 0, 640, 360, TINT[t][1]); g.globalAlpha = 1;
    g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-over'; return c; }
  function rime(c) { // frost on every top edge (baked once with getImageData; never per frame)
    var g = c.getContext('2d'), d = g.getImageData(0, 0, 640, 360), p = d.data;
    for (var y = 358; y >= 1; y--) for (var x = 0; x < 640; x++) { var i = (y * 640 + x) * 4, j = ((y - 1) * 640 + x) * 4; if (p[i + 3] > 0 && p[j + 3] === 0 && (x * 7 + y) % 3) { var w = x % 5 === 0 ? 255 : 228; p[i] = w; p[i + 1] = w === 255 ? 255 : 244; p[i + 2] = 255; } }
    g.putImageData(d, 0, 0); }
  function bakeSky(t, S) {
    var c = mk(640, 360), g = c.getContext('2d');
    if (t === 'regular') { g.drawImage(S.img('deck-sky'), 0, 0); return c; }
    var s = SKY[t]; bands(g, s.sky, 155); bands(g, s.sea, 222); R(g, 0, 155, 640, 1, s.sky[s.sky.length - 1][1]);
    if (t === 'gold') { // a low warm sun between our mast and the enemy ship, and its path on the sea
      g.save(); g.beginPath(); g.rect(0, 0, 640, 155); g.clip();
      alpha(g, .16, function () { disc(g, 196, 146, 46, '#ffe2a8'); }); alpha(g, .25, function () { disc(g, 196, 146, 28, '#ffe8b8'); });
      disc(g, 196, 146, 16, '#ffd9a0'); disc(g, 196, 146, 14, '#fff0cc'); g.restore();
      for (var r = 0; r < 12; r++) { var w = 30 - r * 2; R(g, 196 - w / 2 + (r % 2) * 3, 157 + r * 4, w, 1, r < 5 ? '#fff0cc' : '#ffcf8a'); }
      for (var k = 0; k < 40; k++) R(g, hash(k) * 640, 158 + hash(k + 5) * 60, 3 + hash(k + 9) * 6, 1, '#b07a78');
    }
    if (t === 'diamond') { for (var f = 0; f < 18; f++) { var fx = hash(f + 30) * 620, fy = 160 + hash(f + 31) * 50, fw = 6 + hash(f + 32) * 14; R(g, fx, fy + 1, fw, 1, '#2a3450'); R(g, fx, fy, fw, 1, '#dce8f4'); } for (var k2 = 0; k2 < 30; k2++) R(g, hash(k2 + 70) * 640, 160 + hash(k2 + 71) * 55, 4, 1, '#6c7a94'); }
    if (t === 'ruby' || t === 'kraken') for (var st = 0; st < 120; st++) { var sy = hash(st + 300) * (t === 'ruby' ? 120 : 140); R(g, hash(st + 200) * 640, sy, 1, 1, sy < 60 ? '#e8e4ff' : '#b8b0d8'); }
    if (t === 'ruby') for (var k3 = 0; k3 < 30; k3++) R(g, hash(k3 + 90) * 640, 160 + hash(k3 + 91) * 55, 3 + hash(k3) * 5, 1, '#5a2a5a');
    if (t === 'deepsea') { // storm cloud masses, lit from below
      for (var cl = 0; cl < 60; cl++) { var cx = hash(cl + 400) * 700 - 30, cy = 18 + hash(cl + 401) * 70, cr = 10 + hash(cl + 402) * 18; disc(g, cx, cy + 3, cr, '#2c3746'); disc(g, cx, cy, cr, cl % 3 ? '#1a222e' : '#222b38'); }
      for (var k4 = 0; k4 < 50; k4++) R(g, hash(k4 + 500) * 640, 158 + hash(k4 + 501) * 58, 3 + hash(k4 + 502) * 7, 1, '#3a4a5a');
    }
    if (t === 'kraken') for (var k5 = 0; k5 < 14; k5++) R(g, hash(k5 + 600) * 640, 162 + hash(k5 + 601) * 50, 6 + hash(k5) * 10, 1, '#10162a');
    return c;
  }
  function bake(S) {
    var front = mk(640, 360), fg = front.getContext('2d'); fg.drawImage(S.img('deck-deck'), 0, 0); fg.drawImage(S.img('deck-us'), 0, 0);
    TYPES.forEach(function (t) { WORLD[t] = { sky: bakeSky(t, S), ship: relit(S.img('deck-ship'), t), front: relit(front, t) }; });
    rime(WORLD.diamond.front); rime(WORLD.diamond.ship);
    B.sil = {}; TYPES.forEach(function (k) { B.sil[k] = { dark: sil(IM[k], '#0d0806'), gold: sil(IM[k], '#ffc040'), ice: sil(IM[k], '#bfe0ff'), cream: sil(IM[k], '#f4ecd0'), night: sil(IM[k], '#0a0a16') }; });
    B.work = mk(120, 120); bakePlates(); bakeXW(); bakeTiny(); baked = true;
  }
  // the world: the base dusk, then the type's world wiped in from one side in hard, ragged steps (on twos)
  function wipeClip(g, dir, k) {
    g.beginPath(); var n = 30;
    for (var b = 0; b < n; b++) {
      var j = hash(b * 3 + 1) * 46;
      if (dir === 'L') { var e = Math.round(k * 760 - 60 - j); if (e > 0) g.rect(0, b * 12, e, 12); }
      else if (dir === 'R') { var e2 = Math.round(k * 760 - 60 - j); if (e2 > 0) g.rect(640 - e2, b * 12, e2, 12); }
      else { var e3 = Math.round(k * 380 - 14 - j * .2); if (e3 > 0) g.rect(b * 22, 0, 22, e3); }
    }
    g.clip();
  }
  function layer(g, name, t, k, dir) { var base = WORLD.regular[name]; if (k >= 1) { g.drawImage(WORLD[t][name], 0, 0); return; } g.drawImage(base, 0, 0); if (k <= 0) return; g.save(); wipeClip(g, dir, k); g.drawImage(WORLD[t][name], 0, 0); g.restore(); }
  var WK = { regular: 'L', gold: 'R', diamond: 'L', ruby: 'T', deepsea: 'L', kraken: 'T' };
  function worldBack(g, t, k, u) { layer(g, 'sky', t, k, WK[t]); skyFx(g, t, k, u); layer(g, 'ship', t, k, WK[t]); }
  function worldFront(g, t, k) { layer(g, 'front', t, k, WK[t]); }
  function skyFx(g, t, k, u) {
    var f2 = Math.floor(u / 66);
    if (t === 'gold') alpha(g, k, function () { for (var i = 0; i < 10; i++) if ((f2 + i) % 3) R(g, 196 - 14 + hash(i + f2 % 7) * 28, 158 + i * 5, 2, 1, '#fff6dc'); });
    if (t === 'ruby') alpha(g, k, function () { for (var s = 0; s < 18; s++) { var on = (f2 + s * 3) % 9; if (on < 2) plus(g, hash(s + 700) * 640, hash(s + 701) * 110, 1, '#d8d0ff', '#ffffff'); } });
    if (t === 'deepsea') alpha(g, k, function () { for (var w = 0; w < 26; w++) { if ((f2 + w * 2) % 5 > 1) continue; R(g, hash(w + 800 + (f2 % 4) * 30) * 640, 160 + hash(w + 801) * 40, 3, 1, '#c4d4e0'); } });
  }
  function weather(g, t, u, a) {
    if (a <= 0) return;
    if (t === 'diamond') { var n = Math.round(320 * a); for (var i = 0; i < n; i++) { var near = i % 4 === 0, sp = near ? .05 : .025 + hash(i + 2) * .015;
      var y = ((hash(i + 1) * 420 + u * sp) % 420) - 30, x = ((hash(i) * 700 + Math.sin(u * .0015 + i) * (near ? 8 : 4) - u * .008) % 700 + 700) % 700 - 30;
      R(g, x, y, near ? 2 : 1, near ? 2 : 1, near ? '#f2f8ff' : '#c8d6ea'); } }
    if (t === 'deepsea') { var n2 = Math.round(260 * a); for (var r = 0; r < n2; r++) { var nr = r % 5 === 0, len = nr ? 9 : 5, sp2 = nr ? .75 : .5;
      var yy = ((hash(r + 11) * 440 + u * sp2) % 440) - 40, xx = ((hash(r + 12) * 720 - yy * .3) % 720 + 720) % 720 - 40;
      for (var j = 0; j < len; j++) R(g, xx - j * .3, yy + j, 1, 1, nr ? '#b8c8d6' : '#7e92a6'); }
      var f2 = Math.floor(u / 66); for (var s = 0; s < 30 * a; s++) { if ((f2 + s) % 3) continue; var sx = hash(s + 40 + (f2 % 5) * 50) * 640, sy = 222 + hash(s + 41 + (f2 % 5) * 50) * 130; R(g, sx - 1, sy, 1, 1, '#9fb4c6'); R(g, sx + 1, sy, 1, 1, '#9fb4c6'); R(g, sx, sy + 1, 1, 1, '#7a90a4'); } }
    if (t === 'gold') for (var m = 0; m < 50 * a; m++) { var my = ((hash(m + 60) * 380 - u * (.006 + hash(m + 61) * .006)) % 380 + 380) % 380 - 10, mx = hash(m + 62) * 640 + Math.sin(u * .001 + m) * 5; if ((Math.floor(u / 99) + m) % 4) R(g, mx, my, 1, 1, '#ffe2a8'); }
  }

  // ---------- THE CLOSE SHOT (the arrival's end frame and the climb's first frame) ----------
  var CP = 5, CX0 = 192, CY0 = 180, CHX = 320, CHY = 300; // 256x144 art window, 5 screen px per art px; the chest stands on (320, 300)
  var SPOT = { regular: ['#fff0d8', .10, .16], gold: ['#ffe4a8', .14, .14], diamond: ['#e8f4ff', .14, .20], ruby: ['#ffe0c4', .12, .30], deepsea: ['#cfe0ec', .12, .30], kraken: ['#f4ecd0', .15, .42] };
  function spot(g, t, a) { // darkness outside a cone from above, light inside it, a pool on the planks; row by row (no anti-aliased edges)
    if (a <= 0) return; var s = SPOT[t];
    for (var y = 176; y <= 330; y++) { var k = clamp((y - 176) / 128), hw = Math.round(lerp(12, 64, k)), hc = Math.round(hw * .55);
      alpha(g, s[2] * a, function () { R(g, 180, y, CHX - hw - 180, 1, '#05040c'); R(g, CHX + hw, y, 460 - CHX - hw, 1, '#05040c'); });
      alpha(g, s[1] * a, function () { R(g, CHX - hw, y, 2 * hw, 1, s[0]); }); alpha(g, s[1] * .6 * a, function () { R(g, CHX - hc, y, 2 * hc, 1, s[0]); }); }
    alpha(g, s[1] * 1.3 * a, function () { ellFill(g, CHX, CHY + 1, 64, 8, s[0]); }); alpha(g, s[1] * a, function () { ellFill(g, CHX, CHY + 1, 44, 5, s[0]); });
  }
  function shinySprite(g, img, x, yb, k, col, sx, sy) {
    var w = B.work, wg = w.getContext('2d'); wg.clearRect(0, 0, w.width, w.height); wg.globalCompositeOperation = 'source-over'; wg.drawImage(img, 0, 0);
    if (k > 0 && k < 1) { wg.globalCompositeOperation = 'source-atop'; var bx = -30 + k * (img.width + 60); wg.globalAlpha = .75; wg.fillStyle = col; wg.beginPath(); wg.moveTo(Math.round(bx), 0); wg.lineTo(Math.round(bx) + 8, 0); wg.lineTo(Math.round(bx + 8 - img.height * .6), img.height); wg.lineTo(Math.round(bx - img.height * .6), img.height); wg.fill(); wg.globalAlpha = 1; wg.globalCompositeOperation = 'source-over'; }
    var w2 = Math.round(img.width * (sx || 1)), h2 = Math.round(img.height * (sy || 1));
    g.drawImage(w, 0, 0, img.width, img.height, Math.round(x - w2 / 2), Math.round(yb - h2), w2, h2);
  }
  // the name plate: wood with metal caps in the type's material; the text is rendered once with the font and thresholded to hard art pixels
  var PL = {}, PLATE = { regular: ["REGULAR CHEST", '#cfc6b8', '#7a7470', '#b0aaa2'], gold: ['GOLD CHEST', '#ffc63a', '#a8701a', '#ffd870'], diamond: ['DIAMOND CHEST', '#e4f2ff', '#5a78a2', '#cfe4f8'],
    ruby: ['RUBY CHEST', '#ee4a5e', '#a8701a', '#ffd25a'], deepsea: ['DEEP-SEA CHEST', '#9cc2e4', '#5a4e32', '#b0a066'], kraken: ["KRAKEN'S CHEST", '#f0dca0', '#5a1e58', '#c066b0'] };
  function textMask(str, px) {
    var c = mk(220, 40), g = c.getContext('2d'); g.font = px + "px 'Jersey 25'"; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(str, 2, 30);
    var d = g.getImageData(0, 0, 220, 40), p = d.data, x0 = 999, x1 = -1, y0 = 999, y1 = -1;
    for (var y = 0; y < 40; y++) for (var x = 0; x < 220; x++) { var i = (y * 220 + x) * 4; if (p[i + 3] >= 110) { p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = 255; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } else p[i + 3] = 0; }
    g.putImageData(d, 0, 0); var o = mk(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return o;
  }
  function tintOf(m, col) { var c = mk(m.width, m.height), g = c.getContext('2d'); g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, m.width, m.height); return c; }
  function bakePlates() {
    TYPES.forEach(function (t) {
      var P = PLATE[t], m = textMask(P[0], 16), tw = m.width, th = m.height, W = tw + 22, H = th + 6, c = mk(W, H), g = c.getContext('2d');
      R(g, 1, 0, W - 2, H, '#140a08'); R(g, 0, 1, W, H - 2, '#140a08');
      R(g, 1, 1, W - 2, H - 2, '#5a341e'); R(g, 1, 1, W - 2, 1, '#8a5634'); R(g, 1, H - 3, W - 2, 2, '#3e2214');
      for (var x = 8; x < W - 8; x += 9) R(g, x, 2, 1, H - 5, '#4a2a18');
      [1, W - 6].forEach(function (x) { R(g, x, 1, 5, H - 2, P[2]); R(g, x + 1, 2, 3, 1, P[3]); R(g, x + 2, Math.floor(H / 2) - 1, 1, 2, P[3]); });
      var dark = tintOf(m, '#140a08'), tx = Math.round((W - tw) / 2), ty = Math.round((H - th) / 2);
      [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]].forEach(function (d) { g.drawImage(dark, tx + d[0], ty + d[1]); });
      g.drawImage(tintOf(m, P[1]), tx, ty); PL[t] = c;
    });
  }
  function plate(g, t, u0, u) {
    var k = u - u0; if (k < 0) return; var img = PL[t], W = img.width, H = img.height;
    var w = Math.min(W, 2 * Math.round(W / 2 * eOut(seg(q(k, 33), 0, 165)))); if (w < 4) return;
    var y = 304 + (k < 66 ? -3 : k < 132 ? 1 : 0), sx = Math.round((W - w) / 2);
    if (w < W) g.drawImage(img, sx, 0, w, H, CHX - Math.round(w / 2), y, w, H); else shinySprite(g, img, CHX, y + H, seg(k, 240, 760), '#fff6dc', 1, 1);
  }
  // the canonical close frame (the end of every arrival, the first frame of the climb)
  function closeShot(c, S, t, u, opts) {
    opts = opts || {}; var g = cam(S, CP, CX0, CY0);
    worldBack(g, t, 1, u); if (opts.behind) opts.behind(g); worldFront(g, t, 1);
    if (opts.floor) opts.floor(g);
    spot(g, t, opts.spot == null ? 1 : opts.spot);
    if (opts.chest) opts.chest(g); else { ellFill(g, CHX, CHY + 1, 36, 3, 'rgba(10,6,4,.45)'); shinySprite(g, IM[t], CHX, CHY, opts.shine || 0, '#fff6dc'); }
    if (opts.front) opts.front(g);
    weather(g, t, u, 1);
    if (opts.plate != null) plate(g, t, opts.plate, u);
    return g;
  }

  // ---------- 1. REGULAR: DROPPED (the plain dusk; everything in the close shot, on twos) ----------
  function regular(c, u, S) {
    if (u < 66) return black(c);
    var LANDT = 700, uq = q(u, 66), yb, sx = 1, sy = 1;
    if (uq < LANDT) { var k = seg(uq, 150, LANDT); yb = 214 + 86 * Math.pow(k, 1.7); sx = .94; sy = 1.08; }
    else if (u < 810) { yb = 300; sx = 1.2; sy = .76; }
    else { var k2 = seg(uq, 810, 880), k3 = seg(uq, 880, 1020); yb = 300; sy = k2 < 1 ? lerp(.76, 1.08, k2) : lerp(1.08, 1, k3); sx = 2 - sy; }
    var imp = u >= LANDT && u < LANDT + 66;
    var g = closeShot(c, S, 'regular', u, { spot: u < LANDT ? 0 : 1, plate: 1150, chest: function (g) {
      if (imp) { R(g, CX0, CY0, 256, 144, '#2b1a10'); spr(g, B.sil.regular.dark, CHX, yb, sx, sy); return; }
      if (uq >= 150) { alpha(g, .5, function () { ellFill(g, CHX, 302, 8 + 26 * seg(uq, 150, LANDT), 3, '#1a0e08'); }); spr(g, IM.regular, CHX, yb, sx, sy); }
      if (u >= LANDT + 66) for (var i = 0; i < 10; i++) { var side = i % 2 ? 1 : -1, kd = eOut(seg(uq, 766, 1250 + i * 30)), life = 1 - seg(uq, 950, 1450 + i * 40); if (life <= 0) continue;
        var dx = side * (28 + kd * (16 + hash(i) * 30)), dy = -kd * (3 + hash(i + 9) * 9); alpha(g, life, function () { disc(g, CHX + dx, 298 + dy, 1 + (1 - kd) * 2.5 + hash(i + 3) * 1.5, i % 3 ? '#b8946a' : '#8a6a4a'); }); }
    } });
    show(c, S, CP, 0, shake(u, 766, 1100, 10));
  }

  // ---------- 2. GOLD: A COMET (the low sun warms the world from the right; a star wakes high, falls, lands, coins) ----------
  var GP = [[540, 40], [470, 70], [320, 300]];
  function goldPos(k) { return qb(GP[0], GP[1], GP[2], k); }
  function coin(g, x, y, u, i) { var ph = Math.floor(u / 66 + i) % 4, w = [3, 2, 1, 2][ph]; x = Math.round(x); y = Math.round(y); R(g, x - w - 1, y - 4, 2 * w + 3, 8, '#3a1c04'); R(g, x - w, y - 3, 2 * w + 1, 6, '#f0a020'); R(g, x - w, y - 3, Math.max(1, w), 3, '#ffe27a'); if (w > 1) R(g, x, y - 1, 1, 2, '#c07010'); }
  function gold(c, u, S) {
    if (u < 66) return black(c);
    var LAND = 1600, wk = seg(u, 100, 700), img = IM.gold;
    if (u < LAND) {
      var g = cam(S, 2, 0, 0); worldBack(g, 'gold', wk, u); worldFront(g, 'gold', wk); weather(g, 'gold', u, wk);
      var uq = q(u, 66);
      for (var i = 0; i < 40; i++) { var tb = 1150 + i * 11; if (u < tb || u > tb + 450 || tb > LAND) continue; var p0 = goldPos(Math.pow(seg(tb, 1150, LAND), 1.5)), a = 1 - (u - tb) / 450, ox = (hash(i) - .5) * 14, oy = (hash(i + 50) - .5) * 10 + (u - tb) * .02;
        alpha(g, a, function () { plus(g, p0[0] + ox, p0[1] - 24 + oy, hash(i + 7) > .6 ? 2 : 1, i % 3 ? '#ffd860' : '#fff1a8', '#fffbe0'); }); }
      if (u >= 700 && u < 1150) { var kt = seg(u, 700, 1150), st = goldPos(0), tw = Math.floor(u / 66) % 2; alpha(g, .3 * kt, function () { disc(g, st[0], st[1] - 26, 5 + kt * 8, '#ffd860'); }); plus(g, st[0], st[1] - 26, 2 + Math.round(kt * 6) + tw, '#ffd860', '#fffbe0'); disc(g, st[0], st[1] - 26, 1 + kt * 2, '#fff1a8'); }
      else if (u >= 1150) {
        var k = Math.pow(seg(uq, 1150, LAND), 1.5), p = goldPos(k), showC = k > .35;
        for (var j = 1; j <= 18; j++) { var pk = goldPos(Math.max(0, k - j * .028)); alpha(g, .9 - j * .045, function () { disc(g, pk[0], pk[1] - 26, Math.max(1, 10 - j * .5), j < 5 ? '#fff1a8' : j < 11 ? '#ffc850' : '#c07a10'); }); }
        if (showC) for (var j2 = 3; j2 >= 1; j2--) { var pa = goldPos(Math.max(0, k - j2 * .03)); alpha(g, .45 - j2 * .1, function () { spr(g, B.sil.gold.gold, pa[0], pa[1], .92, 1.1); }); }
        alpha(g, .35, function () { disc(g, p[0], p[1] - 28, showC ? 26 : 16, '#ffd860'); });
        if (showC) spr(g, img, p[0], p[1], .92, 1.1); else { disc(g, p[0], p[1] - 26, 9, '#ffc850'); disc(g, p[0], p[1] - 26, 6, '#fff1a8'); }
      }
      return show(c, S, 2);
    }
    var imp = u < LAND + 66, uq2 = q(u, 66);
    closeShot(c, S, 'gold', u, { plate: 2050, spot: imp ? 0 : 1, chest: function (g) {
      if (imp) { R(g, CX0, CY0, 256, 144, '#2a1806'); spr(g, B.sil.gold.gold, CHX, CHY, 1.16, .8); return; }
      var kr = seg(u, LAND + 66, LAND + 760);
      alpha(g, 1 - kr, function () { ring(g, CHX, CHY, 14 + eOut(kr) * 110, (14 + eOut(kr) * 110) / 4.5, 2, '#ffd860'); });
      for (var d = 0; d < 26; d++) { var a2 = d / 26 * Math.PI * 2, rr = eOut(kr) * (40 + hash(d) * 80); alpha(g, 1 - kr, function () { R(g, CHX + Math.cos(a2) * rr, CHY + Math.sin(a2) * rr / 4.5 - hash(d + 3) * 6 * kr, 1 + (d % 3 === 0), 1, '#ffe9a0'); }); }
      ellFill(g, CHX, CHY + 1, 36, 3, 'rgba(40,20,4,.45)');
      var ks = seg(uq2, LAND + 66, LAND + 300), sy = ks < .4 ? lerp(.8, 1.06, ks / .4) : lerp(1.06, 1, (ks - .4) / .6);
      shinySprite(g, img, CHX, CHY, seg(u, 1950, 2300), '#fff3c0', 2 - sy, sy);
      [[-1.3, -3.1, 298, 282], [.25, -3.9, 322, 272], [1.5, -2.7, 343, 284]].forEach(function (cn, i) {
        var t0 = LAND + 120 + i * 60; if (u < t0) return; var n = Math.floor((u - t0) / 33), x = cn[2], y = cn[3], vx = cn[0], vy = cn[1], floor = 306 + i * 3, bo = 0;
        for (var s = 0; s < n; s++) { vy += .28; x += vx; y += vy; if (y > floor) { y = floor; if (bo < 2) { vy = -vy * .42; bo++; vx *= .8; } else { vy = 0; vx *= .86; } } }
        coin(g, x, y, Math.abs(vx) > .08 ? u : 0, i);
      });
    } });
    show(c, S, CP, shake(u, LAND + 66, LAND + 380, 5), shake(u + 16, LAND + 66, LAND + 380, 5));
  }

  // ---------- 3. DIAMOND: BORN FROM ICE (snow rolls in; cut close; frost spreads, eleven shards grow, lean in, fuse) ----------
  var SH = []; (function () { for (var i = 0; i < 11; i++) { var a = i / 11 * Math.PI * 2 + .3, front = Math.sin(a) > 0; SH.push({ a: a, x: 320 + Math.cos(a) * 60, y: 300 + Math.sin(a) * 15, w: 8 + hash(i) * 7, h: (front ? 30 : 50) + hash(i + 20) * 30, lean: Math.cos(a) * (6 + hash(i + 4) * 8), t0: 1260 + ((i * 7) % 11) * 85, front: front }); } SH.sort(function (m, n) { return m.y - n.y; }); })();
  var FR = []; (function () { for (var i = 0; i < 700; i++) { var a = hash(i) * Math.PI * 2, d = Math.sqrt(hash(i + 1000)); FR.push({ x: 320 + Math.cos(a) * d * 128, y: 300 + Math.sin(a) * d * 26, b: 1180 + d * 600 + hash(i + 77) * 160, c: ['#dff1ff', '#b8dcf7', '#8fbfe8', '#eef8ff'][i % 4], w: 1 + (i % 5 === 0) }); } })();
  function shard(g, s, h, conv) {
    var tipx = s.x + lerp(s.lean, (320 - s.x) * .7, conv), tipy = s.y - h - conv * 4, bl = [s.x - s.w / 2, s.y], br = [s.x + s.w / 2, s.y], tp = [tipx, tipy], mid = [s.x + (tipx - s.x) * .1, s.y];
    poly(g, [[bl[0] - 1, bl[1] + 1], [br[0] + 1, br[1] + 1], [tp[0], tp[1] - 2]], '#16234e');
    poly(g, [bl, mid, tp], '#dcefff'); poly(g, [mid, br, tp], '#7fb0e2');
    poly(g, [[mid[0] - 1, mid[1] - 2], [mid[0] + 1, mid[1] - 2], [lerp(mid[0], tp[0], .8), lerp(mid[1], tp[1], .8)]], '#f4fbff');
  }
  function diamond(c, u, S) {
    if (u < 66) return black(c);
    var CUT = 1150, FUSE = 2800, img = IM.diamond;
    if (u < CUT) { var g = cam(S, 2, 0, 0), wk = seg(u, 150, 850); worldBack(g, 'diamond', wk, u); worldFront(g, 'diamond', wk); weather(g, 'diamond', u, seg(u, 100, 800)); return show(c, S, 2); }
    if (u < CUT + 66) return black(c);
    var conv = eIO(seg(u, 2450, FUSE));
    function shards(g, front) { SH.forEach(function (s) { if (s.front !== front || u < s.t0) return; var h = s.h * eOut(seg(u, s.t0, s.t0 + 520)); if (h > 1) shard(g, s, h, conv); }); }
    closeShot(c, S, 'diamond', u, { plate: 3050, spot: u < FUSE ? .35 : 1,
      floor: function (g) { FR.forEach(function (f) { if (u > f.b) R(g, f.x, f.y, f.w, 1, f.c); }); },
      chest: function (g) {
        if (u < FUSE) { shards(g, false); var cr = 18 * eIn(seg(u, 2300, FUSE)); if (cr > 1) { alpha(g, .35, function () { disc(g, 320, 272, cr * 2.2, '#9fd0ff'); }); poly(g, [[320, 272 - cr * 1.3], [320 + cr, 272], [320, 272 + cr * 1.1], [320 - cr, 272]], '#eaf6ff'); } shards(g, true); return; }
        if (u < FUSE + 66) { R(g, CX0, CY0, 256, 144, '#0d1830'); spr(g, B.sil.diamond.ice, 320, 300); SH.forEach(function (s) { poly(g, [[s.x - s.w / 2, s.y], [s.x + s.w / 2, s.y], [320, 262]], '#bfe0ff'); }); return; }
        ellFill(g, 320, 301, 36, 3, 'rgba(10,20,50,.4)'); shinySprite(g, img, 320, 300, seg(u, 3150, 3550), '#ffffff', 1, 1);
        var ks = u - FUSE - 66; if (ks < 900) SH.forEach(function (s, i) { for (var f = 0; f < 4; f++) {
          var id = i * 4 + f, ang = Math.atan2(s.y - 20 * f - 280, s.x - 320) + (hash(id) - .5) * .8, sp = .09 + hash(id + 5) * .12, t = ks;
          var x = lerp(s.x, 320, .5) + Math.cos(ang) * sp * t, y = s.y - 12 - f * 9 + Math.sin(ang) * sp * t * .6 - .1 * t + .00022 * t * t, rot = t * (hash(id + 9) - .5) * .02, sz = 3 + hash(id + 2) * 4;
          var pts = [[0, -sz], [sz * .6, sz * .5], [-sz * .6, sz * .5]].map(function (p) { return [x + p[0] * Math.cos(rot) - p[1] * Math.sin(rot), y + p[0] * Math.sin(rot) + p[1] * Math.cos(rot)]; });
          alpha(g, 1 - seg(ks, 500, 900), function () { poly(g, pts, f % 2 ? '#7fb0e2' : '#dcefff'); }); } });
        for (var m = 0; m < 10; m++) { var tb2 = FUSE + 200 + m * 160, lm = (u - tb2) / 1100; if (lm < 0 || lm > 1) continue; var side = m % 2 ? 1 : -1; alpha(g, .38 * (1 - lm), function () { disc(g, 320 + side * (30 + lm * 34), 298 - lm * 8, 2 + lm * 4, '#d8ecfa'); }); }
      } });
    show(c, S, CP, shake(u, FUSE + 66, FUSE + 330, 10), 0);
  }

  // ---------- 4. RUBY: THROUGH A CROWN OF LIGHT (night falls from the top into a starlit royal twilight; the crown opens; the camera tilts down with the chest) ----------
  var HC = [320, 78];
  function crownPoints(g, rx, ry, u, front) {
    for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2 + u * .0005, s = Math.sin(a); if ((s > 0) !== front) continue;
      var x = HC[0] + Math.cos(a) * rx, y = HC[1] + s * ry, h = (i % 2 ? 9 : 15) * (rx / 52), w = 4 * (rx / 52) + 1;
      poly(g, [[x - w - 1, y + 1], [x + w + 1, y + 1], [x, y - h - 2]], '#2a0610'); poly(g, [[x - w, y], [x + w, y], [x, y - h]], front ? '#ffd25a' : '#c8902a'); R(g, x - 1, y - h - 1, 2, 2, i % 2 ? '#ffd25a' : '#c0203a'); }
  }
  function pillar(g, pw, y0, y1, a) { for (var x = -Math.round(pw); x <= Math.round(pw); x += 2) { var ax = 1 - Math.abs(x) / pw; alpha(g, a * (.2 * ax * ax + .03), function () { R(g, HC[0] + x, y0, 2, y1 - y0, (x / 2) % 3 ? '#ffd88a' : '#e8a070'); }); } }
  function ruby(c, u, S) {
    if (u < 66) return black(c);
    var TOUCH = 3400, img = IM.ruby, open = eOut(seg(u, 800, 1700)), rx = 52 * open, ry = rx * .3;
    if (u < TOUCH) {
      var cy0 = Math.round(lerp(16, 120, eIO(seg(u, 1500, 3300)))), g = cam(S, 3, 107, cy0), wk = seg(u, 100, 800);
      worldBack(g, 'ruby', wk, u); worldFront(g, 'ruby', wk);
      if (rx > 1) { pillar(g, rx * .78, HC[1], 310, 1); for (var m = 0; m < 26; m++) { var my = HC[1] + ((hash(m) * 230 + u * .025) % 230), mx = HC[0] + (hash(m + 40) - .5) * rx * 1.3; R(g, mx, my, 1, 1 + (m % 4 === 0), m % 3 ? '#ffe08a' : '#ffb0a0'); }
        ring(g, HC[0], HC[1], rx, ry, 3, '#c8902a', -1); crownPoints(g, rx, ry, u, false); }
      var kd = eIO(seg(u, 1500, TOUCH)), yb = lerp(84, 300, kd), xs = 320 + Math.round(2 * Math.sin(u / 380) * (1 - kd));
      if (u >= 1500) { g.save(); if (u < 2500) { g.beginPath(); g.rect(0, HC[1] - 1, 640, 400); g.clip(); } ellFill(g, 320, 301, 34 * kd, 3, 'rgba(40,6,14,.45)'); spr(g, img, xs, yb); g.restore();
        for (var gl = 0; gl < 3; gl++) { var per = (u * .12 + gl * 88) % 266, w = img.width, h = img.height, x0 = xs - w / 2, y0 = yb - h, px, py;
          if (per < w) { px = x0 + per; py = y0 + 3; } else if (per < w + h) { px = x0 + w - 2; py = y0 + per - w; } else if (per < 2 * w + h) { px = x0 + w - (per - w - h); py = yb - 2; } else { px = x0 + 1; py = yb - (per - 2 * w - h); }
          plus(g, px, py, 2, '#ffe0a0', '#fffbe8'); } }
      if (rx > 1) { ring(g, HC[0], HC[1], rx, ry, 3, '#ffd25a', 1); ring(g, HC[0], HC[1] + 1, rx - 4, ry - 1, 1, '#c0203a', 1); crownPoints(g, rx, ry, u, true); }
      return show(c, S, 3);
    }
    // touch: the pillar of light narrows into the spotlight (the match-cut), three red-gold ripples
    var kp = seg(u, TOUCH, TOUCH + 700);
    closeShot(c, S, 'ruby', u, { plate: 3700, spot: seg(u, TOUCH + 200, TOUCH + 500), shine: seg(u, 3800, 4200),
      behind: function (g) { if (kp < 1) pillar(g, 40 * (1 - kp) + 4, 176, 304, 1 - kp); },
      floor: function (g) { for (var r = 0; r < 3; r++) { var t0 = TOUCH + r * 130, kr = seg(u, t0, t0 + 800); if (kr <= 0 || kr >= 1) continue; var rr = 10 + eOut(kr) * 130; alpha(g, 1 - kr, function () { ring(g, 320, 300, rr, rr / 4.2, 2, r === 1 ? '#c0203a' : '#ffd25a'); }); } } });
    show(c, S, CP);
    if (u < TOUCH + 66) flash(c, '#ffd25a', .3);
  }

  // ---------- 5. DEEP-SEA: GIVEN BY A WATERSPOUT (a storm rolls in; a funnel lowers from a turning cloud, touches, the sea gives the chest up; the spout walks aboard and ropes out) ----------
  var SPR = ['#0e2032', '#183450', '#264e6c', '#3c6c8e', '#6a9aba', '#a4c6dc'];
  function spoutGeo(u) {
    var walk = eIO(seg(u, 2900, 4300)), b = qb([140, 196], [300, 200], [320, 300], walk), tx = lerp(150, 300, eIO(seg(u, 2750, 4500)));
    return { tx: tx, ty: Math.round(lerp(22, 42, seg(u, 800, 1300))), bx: b[0], by: b[1], walk: walk,
      bottom: u < 1700 ? lerp(42, 196, eIO(seg(u, 1100, 1700))) : b[1], // the funnel lowers to the sea
      th: u < 1700 ? .45 : lerp(.45, 1, eOut(seg(u, 1700, 2200))) * (1 - eIn(seg(u, 4300, 5000))) + .12 * seg(u, 4300, 5000),
      lift: lerp(0, 1, eIn(seg(u, 4550, 5100))), touched: u >= 1700 };
  }
  function colX(G, y, u) { var k = (y - G.ty) / Math.max(1, G.by - G.ty); return lerp(G.tx, G.bx, k) + (G.bx - G.tx) * -.25 * Math.sin(Math.PI * k) + Math.sin(y * .12 - u * .008) * 1.4 * Math.sin(Math.PI * k); }
  function colW(G, y, u) { var k = clamp((y - G.ty) / Math.max(1, G.by - G.ty)), w = G.th * (15 + 2.5 * Math.sin(k * 7 + u * .004));
    if (k < .25) w += 30 * Math.pow(1 - k / .25, 2); if (G.touched && k > .78) w += 24 * Math.pow((k - .78) / .22, 2) * G.th; return w; }
  function drawColumn(g, G, u) {
    var f2 = Math.floor(u / 66), yTop = G.ty + (G.bottom - G.ty) * G.lift, yEnd = G.bottom;
    for (var y = Math.round(yTop); y <= Math.round(yEnd); y++) {
      var cx = colX(G, y, u), w = colW(G, y, u); if (yEnd - y < 18 && !G.touched) w *= (yEnd - y) / 18; if (G.lift > 0) w *= clamp((y - yTop) / 14);
      if (w < .6) continue; var xl = Math.round(cx - w), xr = Math.round(cx + w), run = xl, rc = null, sw = w + 4 + 3 * hash(y + f2 * 7);
      alpha(g, .2, function () { R(g, cx - sw, y, 2 * sw, 1, '#a8c4d8'); });
      for (var x = xl; x <= xr + 1; x++) {
        var col = null;
        if (x <= xr) { var xr_ = clamp(((x + .5 - cx) / w + 1) / 2) * 2 - 1, a = Math.asin(xr_), l = Math.cos(a + .7), idx = l > .8 ? 4 : l > .45 ? 3 : l > .05 ? 2 : l > -.35 ? 1 : 0;
          var ph = (a / Math.PI + .5) * 1.7 + y * .06 + u * .006, fr = ph * 2 - Math.floor(ph * 2); if (Math.floor(ph * 2) % 2 === 0) idx = idx + 1; if (fr < .14 && Math.abs(xr_) < .85) idx = Math.max(0, idx - 3);
          col = SPR[Math.min(5, idx)]; if ((x === xl || x === xr)) col = hash(y * 3 + f2 + x) > .35 ? '#c4dcea' : null; }
        if (col !== rc) { if (rc) R(g, run, y, x - run, 1, rc); run = x; rc = col; }
      }
    }
    for (var s = 0; s < 30; s++) { var o = (hash(s) * 2 - 1) * .8, pos = (hash(s + 40) - u * .0007 * (1 + hash(s + 80))) % 1; pos = pos < 0 ? pos + 1 : pos; var y2 = lerp(yTop, yEnd, pos);
      for (var j = 0; j < 3; j++) { var yy = y2 + j, w2 = colW(G, yy, u); if (yy > yEnd || yy < yTop) continue; R(g, colX(G, yy, u) + o * w2, yy, 1, 1, Math.abs(o) < .5 ? '#e4f0f6' : '#9cc4dc'); } }
  }
  function foamRings(g, G, u, half) {
    if (!G.touched || G.lift > .6) return;
    for (var i = 0; i < 5; i++) { var k = 1 - ((u * .00045 + i * .2) % 1); if (k < .25) continue; var y = lerp(G.ty, G.by, k); if (y < G.ty + (G.bottom - G.ty) * G.lift) continue;
      var cx = colX(G, y, u), w = colW(G, y, u) + 3, ry = 2 + w * .14, life = seg(k, .25, .4);
      for (var d = 0; d < 18; d++) { var a = d / 18 * Math.PI * 2 + u * .006 + i, s = Math.sin(a); if ((s > 0 ? 1 : -1) !== half || hash(d + i * 20) < .2) continue;
        alpha(g, life, function () { var rr = 2 + hash(d + i) * 1.5; disc(g, cx + Math.cos(a) * w, y + s * ry + 1, rr, '#0e2032'); disc(g, cx + Math.cos(a) * w, y + s * ry, rr, s > 0 ? '#eef6fa' : '#a8c8dc'); }); } }
  }
  function sprayBase(g, G, u, half, amt) {
    if (!G.touched || amt <= 0) return; var f2 = Math.floor(u / 66);
    for (var i = 0; i < 30; i++) { var a = i / 30 * Math.PI * 2 + f2 * .21, s = Math.sin(a); if ((s > 0 ? 1 : -1) !== half) continue;
      var rr = (12 + 20 * hash(i + (f2 % 5) * 31)) * amt, h = hash(i + 7 + (f2 % 3) * 13) * 18 * amt;
      alpha(g, .8, function () { disc(g, G.bx + Math.cos(a) * rr, G.by - 2 + s * rr * .22 - h, 2 + hash(i + 3) * 3 * amt, i % 3 ? '#cfe0ec' : '#8fb2ca'); }); }
    for (var p = 0; p < 50; p++) { var per = 700 + hash(p) * 500, age = (u + hash(p + 9) * per) % per, a2 = hash(p + 3) * Math.PI * 2, v = (.05 + hash(p + 5) * .07) * amt;
      R(g, G.bx + Math.cos(a2) * (16 + v * age), G.by - 6 + Math.sin(a2) * 4 - .09 * age + .00016 * age * age, 1 + (p % 4 === 0), 1, p % 3 ? '#dbe8f0' : '#9fc0d6'); }
  }
  function collar(g, G, u, half) { var y = G.ty; for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2 + u * .0018, s = Math.sin(a); if ((s > 0 ? 1 : -1) !== half) continue; var x = G.tx + Math.cos(a) * 62, r = 10 + hash(i) * 6;
    disc(g, x, y + s * 9 + 4, r, s > 0 ? '#4e5e72' : '#38465a'); disc(g, x, y + s * 9, r, s > 0 ? '#28323f' : '#1e2632'); } }
  function deepsea(c, u, S) {
    if (u < 66) return black(c);
    var DOWN = 4800, CUT = 5250, img = IM.deepsea, G = spoutGeo(u);
    if (u < CUT) {
      var g = cam(S, 2, 0, 0), wk = seg(u, 100, 900), roll = Math.round(Math.sin(u / 520) * 1.2 * seg(u, 300, 1200));
      g.setTransform(1, 0, 0, 1, 0, roll);
      worldBack(g, 'deepsea', wk, u);
      var onDeck = G.by > 214, chestOn = u >= 2000, cy, cxx;
      if (u < 4300) { var rise = eOut(seg(u, 2000, 2800)); cy = u < 2900 ? lerp(250, 140, rise) : G.by - 60 + (1 - G.walk) * 4; } else cy = lerp(G.by - 60 + 0, 300, eIO(seg(u, 4300, DOWN)));
      if (u >= DOWN) cy = 300; cxx = u >= 4300 ? lerp(colX(G, Math.min(cy - 20, G.by), u), 320, seg(u, 4300, 4600)) : colX(G, cy - 20, u);
      function spout() {
        if (u >= 800) collar(g, G, u, -1);
        if (u >= 1100 && G.lift < 1) { foamRings(g, G, u, -1); sprayBase(g, G, u, -1, (1 - G.lift) * seg(u, 1700, 2000)); drawColumn(g, G, u); foamRings(g, G, u, 1); sprayBase(g, G, u, 1, (1 - G.lift) * seg(u, 1700, 2000)); }
        if (u >= 800) collar(g, G, u, 1);
        if (chestOn && u < DOWN) { // the chest rides a foam cradle up out of the sea
          g.save(); if (u < 2900) { g.beginPath(); g.rect(0, 0, 640, 197); g.clip(); }
          ring(g, cxx, cy - 2, 40, 6, 2, '#a8c8dc', -1); spr(g, img, cxx, cy); ring(g, cxx, cy - 2, 40, 6, 2, '#e8f2f8', 1);
          for (var dr = 0; dr < 8; dr++) { var per = 300 + (dr * 53) % 220, age2 = (u + dr * 140) % per; R(g, cxx - 30 + dr * 8.5, cy + age2 * age2 * .0007, 1, 2, '#9fc8e8'); }
          g.restore(); }
      }
      if (!onDeck) spout();
      worldFront(g, 'deepsea', wk);
      if (onDeck) spout();
      if (u >= 4600 && u < 5300) { var t = u - 4600; for (var d = 0; d < 90; d++) { var y0 = 60 + hash(d + 4) * 230, y = y0 + .0011 * t * t, wd = 14 * (1 - y0 / 400); if (y < 300 && y > y0) R(g, 320 + (hash(d + 5) - .5) * 2 * wd + (y - y0) * (hash(d + 6) - .5) * .3, y, 1, 4, d % 3 ? '#6a9ac0' : '#b4d0e2'); } }
      if (u >= DOWN) { ellFill(g, 320, 301, 36, 3, 'rgba(6,12,24,.45)'); spr(g, img, 320, 300, u < DOWN + 100 ? 1.08 : 1, u < DOWN + 100 ? .88 : 1); }
      puddle(g, u, DOWN);
      if (u >= DOWN && u < DOWN + 650) for (var sp2 = 0; sp2 < 34; sp2++) { var t2 = u - DOWN, a2 = -Math.PI * hash(sp2 + 60), v = .06 + hash(sp2 + 61) * .1; R(g, 320 + Math.cos(a2) * v * t2 * 1.9, 298 + Math.sin(a2) * v * t2 + .0008 * t2 * t2, 2, 2, sp2 % 3 ? '#e0eef8' : '#8cc4e8'); }
      weather(g, 'deepsea', u, seg(u, 200, 1000));
      return show(c, S, 2, 0, shake(u, DOWN, DOWN + 300, 6));
    }
    closeShot(c, S, 'deepsea', u, { plate: 5450, shine: seg(u, 5600, 6000), floor: function (g) { puddle(g, u, DOWN); },
      front: function (g) { for (var d3 = 0; d3 < 7; d3++) { var per2 = 380 + d3 * 61, age3 = (u + d3 * 190) % per2; R(g, 296 + d3 * 8, 270 + age3 * age3 * .0003, 1, 2, '#9fc0dc'); } } });
    show(c, S, CP);
    if (u < CUT + 66) flash(c, '#a8bccc', .4);
  }
  function puddle(g, u, DOWN) {
    var ks = seg(u, DOWN, DOWN + 700), kdr = seg(u, DOWN + 500, DOWN + 2600); if (ks <= 0 || kdr >= 1) return;
    var sr = 16 + eOut(ks) * 92, sh = 1 - .5 * kdr;
    alpha(g, .5 * (1 - kdr), function () { for (var bl = 0; bl < 5; bl++) ellFill(g, 320 + (hash(bl) - .5) * sr * .9, 303 + (hash(bl + 2) - .5) * 6, sr * (.45 + hash(bl + 5) * .3) * sh, sr / 7 * sh, '#2f5a86'); });
    for (var fd = 0; fd < 30; fd++) { var a3 = fd / 30 * Math.PI * 2; if ((fd + Math.floor(u / 100)) % 3 === 0) continue; alpha(g, 1 - kdr, function () { R(g, 320 + Math.cos(a3) * sr * .95, 303 + Math.sin(a3) * sr / 6.5, 2, 1, '#cfe4f4'); }); }
  }

  // ---------- 6. KRAKEN'S: GIVEN BY THE KRAKEN (night falls; lights under the sea; the eye; EXTREME WIDE: the arm erupts, the full height of the frame; it brings the chest across the moon; deck: the tip lowers it, lets go, everything leaves) ----------
  var MOON = [252, 98], EYE = [122, 183];
  function eye(g, o, sink) {
    var cx = EYE[0], cy = EYE[1] + sink, RX = 38, RY = 12;
    alpha(g, .16 * o + .04, function () { ellFill(g, cx, cy, RX + 22, RY + 6, '#e8d49a'); });
    if (o <= 0.03) { R(g, cx - RX + 4, cy, 2 * RX - 8, 1, '#3a2a1e'); return; }
    function hh(dx) { return Math.round(RY * (1 - (dx / RX) * (dx / RX)) * o); }
    for (var dx = -RX; dx <= RX; dx++) { var h = hh(dx); R(g, cx + dx, cy - h - 2, 1, 2 * h + 4, '#0a0610'); }
    g.save(); g.beginPath(); for (var dx2 = -RX + 1; dx2 < RX; dx2++) { var h2 = hh(dx2); g.rect(cx + dx2, cy - h2, 1, 2 * h2 + 1); } g.clip();
    R(g, cx - RX, cy - RY, 2 * RX, 2 * RY + 1, '#4a3420');
    disc(g, cx, cy, 13, '#8a6a36'); disc(g, cx, cy, 12, '#d8bc78'); disc(g, cx - 1, cy - 2, 8, '#f0dca0'); disc(g, cx - 2, cy - 3, 4, '#fbeec4');
    R(g, cx - 1, cy - 11, 3, 23, '#060408'); R(g, cx - 2, cy - 4, 5, 9, '#060408'); R(g, cx - 7, cy - 7, 3, 3, '#fff8e4'); R(g, cx + 5, cy + 4, 1, 1, '#fff8e4');
    for (var dx3 = -RX; dx3 <= RX; dx3++) { var h3 = hh(dx3); R(g, cx + dx3, cy - h3, 1, 2, '#1a1008'); }
    g.restore();
  }
  function tube(g, pts) {
    var i, p; for (i = 0; i < pts.length; i++) { p = pts[i]; if (p.off) continue; disc(g, p.x, p.y, p.r + 1, '#1a0a1e'); }
    for (i = 0; i < pts.length; i++) { p = pts[i]; if (p.off) continue; disc(g, p.x, p.y, p.r, '#5a1e58'); }
    for (i = 0; i < pts.length; i++) { p = pts[i]; if (p.off) continue; disc(g, p.x + p.r * .3, p.y + p.r * .3, p.r * .62, '#3e1242'); }
    for (i = 0; i < pts.length; i++) { p = pts[i]; if (p.off) continue; disc(g, p.x - p.r * .28, p.y - p.r * .35, p.r * .58, '#8a3680'); }
    for (i = 0; i < pts.length; i++) { p = pts[i]; if (p.off || p.r <= 5) continue; disc(g, p.x - p.r * .45, p.y - p.r * .52, p.r * .2, '#c066b0'); }
  }
  function suckers(g, pts, step, lit) { for (var s = 2; s < pts.length - 1; s += step) { var p = pts[s], pn = pts[s + 1]; if (p.off) continue; var tx = pn.x - p.x, ty = pn.y - p.y, l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l;
    var sx = p.x + nx * p.r * .72, sy = p.y + ny * p.r * .72, on = lit(s / pts.length), rr = Math.max(1, Math.min(3, p.r * .14)); disc(g, sx, sy, rr + 1, '#3a1030'); disc(g, sx, sy, rr, on > 0 ? '#f4e6b8' : '#9a5a8c'); if (on > 0) alpha(g, .22 * on, function () { disc(g, sx, sy, rr * 1.9, '#f4e6b8'); }); } }
  function armPts(Bp, C1, C2, T, n, r0, r1, view) { var pts = [], px = null; for (var i = 0; i <= n; i++) { var k = i / n, p = cb(Bp, C1, C2, T, k), r = lerp(r0, r1, Math.pow(k, 1.4)) * (k > .93 ? lerp(1, .55, (k - .93) / .07) : 1); var off = p[1] < view[1] - r - 2 || p[1] > view[3] + r + 2 || p[0] < view[0] - r - 2 || p[0] > view[2] + r + 2; pts.push({ x: p[0], y: p[1], r: r, off: off }); } return pts; }
  function keyed(KEYS, u) { if (u <= KEYS[0][0]) return KEYS[0].slice(1); for (var i = 0; i + 1 < KEYS.length; i++) { var a = KEYS[i], b = KEYS[i + 1]; if (u <= b[0]) { var k = eIO(seg(u, a[0], b[0])); return [1, 2, 3].map(function (j) { return [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k)]; }); } } return KEYS[KEYS.length - 1].slice(1); }
  function coil(g, T, wrap, rx, ry, r0, r1, dy, lit) { if (wrap <= 0) return; var wp = []; for (var j = 0; j <= 40 * wrap; j++) { var a = Math.PI * .95 - j / 40 * Math.PI * 1.1; wp.push({ x: T[0] + Math.cos(a) * rx, y: T[1] + dy + Math.sin(a) * ry, r: lerp(r0, r1, j / 40) }); } tube(g, wp); if (lit) suckers(g, wp, 5, lit); }
  function nightDeck(g, u, wk) { // the moon, its still path, and the lights under the surface keep their own light (drawn over the night)
    var mo = seg(u, 150, 1000) * wk;
    alpha(g, mo, function () { alpha(g, .1, function () { disc(g, MOON[0], MOON[1], 30, '#f4ecd0'); }); alpha(g, .14, function () { disc(g, MOON[0], MOON[1], 19, '#f4ecd0'); }); disc(g, MOON[0], MOON[1], 13, '#f4ecd0'); disc(g, MOON[0] + 4, MOON[1] - 3, 3, '#ddd0aa'); disc(g, MOON[0] - 4, MOON[1] + 4, 2, '#ddd0aa'); });
    for (var r = 0; r < 9; r++) alpha(g, .75 * mo, function () { var w = 18 - r * 1.5; R(g, MOON[0] - w / 2 + (r % 2), 157 + r * 5, w, 1, '#e8dcb4'); });
  }
  function seaLights(g, u, on0, off0) { for (var sk = 0; sk < 12; sk++) { var t0 = on0 + sk * 70, on = seg(u, t0, t0 + 220) * (1 - seg(u, off0, off0 + 600)); if (on <= 0) continue; var sp = qb([14, 202], [110, 166], [286, 196], sk / 11); alpha(g, on, function () { alpha(g, .3, function () { disc(g, sp[0], sp[1], 5, '#e8dcb4'); }); disc(g, sp[0], sp[1], 1.5, '#f4e6b8'); }); } }
  // the EXTREME WIDE (320x180 art, P4): our ship small on a moonlit sea; baked
  var XM = [204, 54];
  function bakeXW() {
    var c = mk(320, 180), g = c.getContext('2d');
    [[0, '#04060d'], [30, '#060914'], [60, '#090d1c'], [84, '#0c1226'], [100, '#10182e'], [108, '#141d36']].forEach(function (b, i, A) { R(g, 0, b[0], 320, (i + 1 < A.length ? A[i + 1][0] : 112) - b[0], b[1]); });
    for (var s = 0; s < 90; s++) R(g, hash(s + 900) * 320, hash(s + 901) * 104, 1, 1, s % 5 ? '#8a8eb0' : '#e8e4ff');
    alpha(g, .08, function () { disc(g, XM[0], XM[1], 40, '#f4ecd0'); }); alpha(g, .12, function () { disc(g, XM[0], XM[1], 30, '#f4ecd0'); });
    disc(g, XM[0], XM[1], 23, '#cfc4a4'); disc(g, XM[0], XM[1], 22, '#f4ecd0'); disc(g, XM[0] + 7, XM[1] - 6, 5, '#e2d6b4'); disc(g, XM[0] - 8, XM[1] + 5, 4, '#e2d6b4'); disc(g, XM[0] + 3, XM[1] + 10, 3, '#e8dcbc'); disc(g, XM[0] - 4, XM[1] - 9, 2, '#e8dcbc');
    [[112, '#0b1124'], [118, '#0a0f20'], [128, '#090d1c'], [142, '#080b18'], [160, '#070914']].forEach(function (b, i, A) { R(g, 0, b[0], 320, (i + 1 < A.length ? A[i + 1][0] : 180) - b[0], b[1]); });
    for (var w = 0; w < 50; w++) R(g, hash(w + 950) * 320, 114 + hash(w + 951) * 64, 3 + hash(w + 952) * 8, 1, '#141c34');
    // our ship, small: hull, masts, dim sails with a moonlit rim, warm windows, its reflection
    poly(g, [[226, 112], [302, 111], [295, 123], [236, 124]], '#0a0912'); R(g, 228, 111, 72, 1, '#5a5670');
    for (var k = 0; k < 4; k++) R(g, 244 + k * 11, 117, 2, 1, '#e8b060');
    R(g, 252, 74, 1, 38, '#0a0912'); R(g, 274, 70, 1, 42, '#0a0912'); R(g, 296, 104, 14, 1, '#0a0912');
    poly(g, [[244, 80], [260, 80], [258, 98], [246, 98]], '#262838'); R(g, 244, 80, 1, 18, '#6c6c84'); poly(g, [[266, 76], [283, 76], [281, 96], [268, 96]], '#262838'); R(g, 266, 76, 1, 20, '#6c6c84');
    poly(g, [[247, 100], [258, 100], [257, 108], [248, 108]], '#22242f'); R(g, 274, 64, 6, 3, '#0a0912'); R(g, 229, 106, 2, 2, '#ffcf80');
    alpha(g, .5, function () { for (var r = 0; r < 6; r++) R(g, 236 + r * 2, 125 + r * 2, 58 - r * 4, 1, '#04050c'); });
    for (var m = 0; m < 9; m++) { var mw = 26 - m * 2; R(g, XM[0] - mw / 2 + (m % 2) * 2, 114 + m * 4, mw, 1, m < 3 ? '#cfc4a4' : '#7a7462'); }
    B.xw = c;
  }
  function bakeTiny() { // the kraken's chest at the extreme wide's scale: a 14x10 silhouette with a moonlit rim
    var t = mk(22, 16), tg = t.getContext('2d'); // an arched lid, a band, the body, two feet and the two curled horns of the kraken's chest
    poly(tg, [[3, 7], [4, 4], [7, 2], [15, 2], [18, 4], [19, 7]], '#fff'); R(tg, 3, 7, 17, 7, '#fff'); R(tg, 4, 14, 3, 1, '#fff'); R(tg, 16, 14, 3, 1, '#fff');
    R(tg, 1, 3, 2, 6, '#fff'); R(tg, 0, 2, 2, 2, '#fff'); R(tg, 20, 3, 2, 6, '#fff'); R(tg, 21, 2, 1, 2, '#fff');
    var dark = sil(t, '#07060e'), rim = sil(t, '#d8ccaa'), c = mk(24, 18), g = c.getContext('2d'); g.drawImage(rim, 0, 0); g.drawImage(rim, 2, 0); g.drawImage(rim, 1, 0); g.drawImage(dark, 1, 1);
    R(g, 5, 9, 15, 1, '#1c1828'); B.tiny = c;
  }
  var XK = [[1000, [101, 200], [102, 200], [104, 200]], [1750, [92, 100], [118, 0], [108, -110]], [2400, [80, -50], [176, -170], [201, 48]], [2950, [84, -56], [184, -166], [205, 45]], [3134, [86, -60], [222, -150], [228, 66]]];
  function xwide(c, S, v) {
    var g = cam(S, 4, 0, 0); g.drawImage(B.xw, 0, 0); var f2 = Math.floor(v / 66);
    for (var m = 0; m < 9; m++) if ((f2 + m) % 3 === 0) R(g, XM[0] - 8 + hash(m + f2 % 5) * 16, 114 + m * 4, 3, 1, '#f4ecd0');
    // the lights under the sea: a curve longer than our ship (the size of what is below)
    for (var sk = 0; sk < 14; sk++) { var t0 = 150 + sk * 45, on = seg(v, t0, t0 + 200) * (1 - seg(v, 1000, 1400)); if (on <= 0) continue; var sp = qb([10, 172], [130, 128], [310, 168], sk / 13); alpha(g, on, function () { alpha(g, .3, function () { disc(g, sp[0], sp[1], 4, '#e8dcb4'); }); disc(g, sp[0], sp[1], 1, '#f4e6b8'); }); }
    var bul = eOut(seg(v, 600, 1000)) * (1 - seg(v, 1000, 1150));
    if (bul > 0) { ellFill(g, 104, 180, 40, 20 * bul, '#16223c'); ring(g, 104, 180, 40, 20 * bul, 1, '#9fb4cc', -1); for (var f = 0; f < 12; f++) R(g, 70 + f * 6 + (f2 + f) % 3, 180 - 18 * bul * Math.sin((f + .5) / 12 * Math.PI) - 1, 2, 1, '#d8e4ee'); }
    if (v >= 1000) {
      var K = keyed(XK, v), T = K[2], sw = Math.sin(v / 420) * 6 * seg(v, 1500, 1900), Bp = [100, 230]; K[0] = [K[0][0] + sw, K[0][1]]; var pts = armPts(Bp, K[0], K[1], T, 260, 30, 5, [0, 0, 320, 180]);
      // the foam where it leaves the water, behind
      var fo = seg(v, 1000, 1200);
      for (var i = 0; i < 16; i++) { var a = i / 16 * Math.PI + f2 * .3, rr = 34 + hash(i + f2 % 4) * 10; if (Math.sin(a) > 0) continue; alpha(g, fo, function () { disc(g, 100 + Math.cos(a) * rr, 176 + Math.sin(a) * 5, 3 + hash(i) * 3, '#b4c6d8'); }); }
      var kr = seg(v, 1050, 2400); if (kr < 1) alpha(g, 1 - kr, function () { ring(g, 100, 178, 40 + eOut(kr) * 140, 6 + eOut(kr) * 16, 1, '#9fb4cc'); });
      tube(g, pts);
      var lit = function (k) { return seg(v, 1500 + k * 900, 1620 + k * 900); }; suckers(g, pts, 5, lit);
      // the chest, a small black silhouette in the coil; it crosses the moon
      if (T[1] < 186) { coil(g, T, 1, 11, 2, 3, 2, 3, null); g.drawImage(B.tiny, Math.round(T[0] - 12), Math.round(T[1] + 1)); }
      // water pours off the arm; spray chases the tip on the way up
      for (var w = 0; w < 46; w++) { var p2 = pts[8 + (w * 11) % 150]; if (!p2 || p2.off) continue; var fall = (v * .2 + w * 23) % 70, yy = p2.y + p2.r * .5 + fall; alpha(g, (.7 - fall / 100) * (1 - seg(v, 2600, 3100)), function () { R(g, p2.x + (w % 3 - 1) * p2.r * .7, yy, 1, 3, '#9fb4cc'); }); }
      if (v < 2100) for (var s = 0; s < 40; s++) { var age = v - 1000 - s * 12; if (age < 0) continue; var x = 100 + (hash(s) - .5) * 60 * (1 + age / 600), y = 176 - .32 * age + .00028 * age * age + hash(s + 3) * 10; if (y < 180) R(g, x, y, 2, 2, s % 3 ? '#d4e2ec' : '#8fa8c0'); }
      for (var i2 = 0; i2 < 16; i2++) { var a2 = i2 / 16 * Math.PI + f2 * .3, rr2 = 34 + hash(i2 + f2 % 4) * 10; if (Math.sin(a2) <= 0) continue; alpha(g, fo, function () { disc(g, 100 + Math.cos(a2) * rr2 * .9, 176 + Math.sin(a2) * 5, 3 + hash(i2) * 3, '#dce8f0'); }); }
    }
    show(c, S, 4);
  }
  var DK = [[0, [190, -320], [560, -120], [410, 30]], [1300, [190, -320], [540, -60], [322, 271]], [1700, [190, -320], [540, -60], [322, 271]], [2500, [190, -320], [520, -300], [380, -260]]];
  function kraken(c, u, S) {
    if (u < 66) return black(c);
    var A1 = 1900, E0 = 1966, E1 = 3300, X0 = 3366, X1 = 6200, D0 = 6266, CUT = 9766, img = IM.kraken;
    if ((u >= A1 && u < E0) || (u >= E1 && u < X0) || (u >= X1 && u < D0)) return black(c);
    var lb = .1;
    if (u >= X0 && u < X1) { xwide(c, S, u - X0 + 300); S.letterbox(c, lb); return; }
    if (u >= CUT) {
      closeShot(c, S, 'kraken', u, { plate: CUT + 330, shine: seg(u, CUT + 1000, CUT + 1500),
        front: function (g) { for (var d3 = 0; d3 < 7; d3++) { var per2 = 380 + d3 * 61, age3 = (u + d3 * 190) % per2; R(g, 296 + d3 * 9, 272 + age3 * age3 * .0003, 1, 2, '#9fc0dc'); } } });
      show(c, S, CP); if (u < CUT + 66) flash(c, '#f4ecd0', .35); return;
    }
    var insert = u >= E0 && u < E1, deckB = u >= D0, v = u - D0, wk = deckB || insert ? 1 : seg(u, 150, 900);
    var P = insert ? 4 : 2, g = cam(S, P, 0, insert ? 70 : 0);
    worldBack(g, 'kraken', wk, u); nightDeck(g, deckB || insert ? 2000 : u, wk);
    seaLights(g, u, 900, deckB ? D0 + 2800 : 99999);
    var o = insert ? eIO(seg(u, 2150, 2850)) : deckB ? 1 - eIO(seg(v, 2500, 3200)) : 0;
    if (insert || deckB) eye(g, o, deckB ? Math.round(5 * seg(v, 2900, 3400)) : 0);
    worldFront(g, 'kraken', wk);
    if (deckB) {
      var K = keyed(DK, v), T = K[2], sink = 400 * eIn(seg(v, 2500, 3300)), Bp = [205, 262 + sink], C1 = [K[0][0], K[0][1] + sink];
      var pts = armPts(Bp, C1, [K[1][0], K[1][1] + sink], [T[0], T[1] + sink], 480, 28, 13, [0, 0, 640, 360]);
      if (sink > 0) pts.forEach(function (p, i) { if (i > 170) p.off = true; else if (i > 115) p.r *= Math.max(.15, (170 - i) / 55); });
      var held = v < 1400, chestY = held ? T[1] + 29 : 300, chestX = held ? T[0] : 322;
      if (v >= 1300) { var kw = seg(v, 1300, 2200); if (kw < 1) { var wr = 16 + eOut(kw) * 120; alpha(g, (1 - kw) * .8, function () { ring(g, 322, 301, wr, wr / 5, 1, '#8cb8dc'); }); } alpha(g, .4 * (1 - seg(v, 1900, 3500)), function () { ellFill(g, 322, 302, 54, 7, '#2f5a86'); }); }
      g.save(); g.beginPath(); g.rect(0, 0, 640, 201); if (sink <= 0) g.rect(250, 201, 390, 159); g.clip(); tube(g, pts);
      var lit = function (k) { return 1 - seg(v, 2000, 2600); }; suckers(g, pts, 7, lit); g.restore();
      if (!held) ellFill(g, chestX, chestY + 1, 36, 3, 'rgba(6,4,12,.5)');
      if (chestY - img.height < 360) spr(g, img, chestX, chestY, v >= 1300 && v < 1400 ? 1.03 : 1, v >= 1300 && v < 1400 ? .95 : 1);
      coil(g, T, 1 - eIO(seg(v, 1400, 1700)), 44, 6, 6, 4, 13, lit);
      for (var d2 = 0; d2 < 6; d2++) { var per = 300 + d2 * 47, age = (u + d2 * 170) % per; if (v < 2600) R(g, chestX - 28 + d2 * 11, chestY + 1 + age * age * .0009, 1, 2, '#9fc0dc'); }
      lb = .1 * (1 - seg(v, 2800, 3400));
    }
    show(c, S, P);
    S.letterbox(c, deckB ? lb : .1 * seg(u, 0, 600));
  }

  var FN = { regular: regular, gold: gold, diamond: diamond, ruby: ruby, deepsea: deepsea, kraken: kraken };
  window.B15 = { SEGS: SEGS };
  window.PIECE = {
    dur: DUR,
    draw: function (c, t, S) {
      if (!loaded) return black(c);
      if (!baked) bake(S);
      c.imageSmoothingEnabled = false;
      for (var i = 0; i < SEGS.length; i++) { var s = SEGS[i]; if (t < s[2] || t >= s[2] + s[1]) continue; FN[s[0]](c, t - s[2], S); break; }
    }
  };
})();
