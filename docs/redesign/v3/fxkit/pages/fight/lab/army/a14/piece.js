/* a14 THE ARRIVALS (army round 1, Opus 5.5 soldier a14, 2026-12-16).
   Six chest TYPES, six verbs: REGULAR is DROPPED, GOLD STREAKS, DIAMOND is BORN, RUBY DESCENDS, the SEA GIVES the DEEP-SEA, the KRAKEN GIVES its own.
   Pixel rule: every shot is drawn into a low-res canvas at art scale (1 art px = 1 canvas px) and blown up by a WHOLE factor P (2, 3 or 4),
   so the deck, the chest, the particles and the creatures always share ONE pixel size per frame. P only changes on a cut under a flash. */
(function () {
  'use strict';
  var SEGS = [['regular', 2200], ['gold', 3000], ['diamond', 3700], ['ruby', 4600], ['deepsea', 4700], ['kraken', 10100]];
  var DUR = 0; SEGS.forEach(function (s) { s.push(DUR); DUR += s[1]; });
  var IM = {}, nLoad = 0, loaded = false, baked = false;
  function load(n, src) { nLoad++; var i = new Image(); i.onload = i.onerror = function () { if (--nLoad === 0) loaded = true; }; i.src = src; IM[n] = i; }
  ['regular', 'gold', 'diamond', 'ruby', 'deepsea', 'kraken'].forEach(function (k) { load(k, 'type-' + k + '.png'); });
  load('cap', '../../revealkit-art/busts/busts_captain.png');
  var oldReady = window.PIECEAPI.ready; window.PIECEAPI.ready = function () { return oldReady() && loaded; };

  // ---------- helpers ----------
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function eOut(k) { return 1 - Math.pow(1 - k, 3); } function eIn(k) { return k * k * k; }
  function eIO(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function q(t, step) { return Math.floor(t / step) * step; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function qb(p0, p1, p2, k) { var m = 1 - k; return [m * m * p0[0] + 2 * m * k * p1[0] + k * k * p2[0], m * m * p0[1] + 2 * m * k * p1[1] + k * k * p2[1]]; }
  function cb(p0, p1, p2, p3, k) { var m = 1 - k; return [m * m * m * p0[0] + 3 * m * m * k * p1[0] + 3 * m * k * k * p2[0] + k * k * k * p3[0], m * m * m * p0[1] + 3 * m * m * k * p1[1] + 3 * m * k * k * p2[1] + k * k * k * p3[1]]; }
  var LOW = {};
  function low(P) { if (!LOW[P]) { var c = document.createElement('canvas'); c.width = Math.ceil(1280 / P); c.height = Math.ceil(720 / P); var g = c.getContext('2d'); g.imageSmoothingEnabled = false; LOW[P] = { c: c, g: g }; } return LOW[P]; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  function sil(img, col) { var c = mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
  // pixel primitives (art coordinates, integer spans: no anti-aliasing ever reaches the screen)
  function R(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function disc(g, cx, cy, r, col) {
    g.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); r = Math.max(0, r);
    var ri = Math.ceil(r); for (var dy = -ri; dy <= ri; dy++) { var w = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) + 0.35); if (r * r - dy * dy < 0) continue; g.fillRect(cx - w, cy + dy, 2 * w + 1, 1); }
  }
  function ring(g, cx, cy, rx, ry, th, col, half) { // half: 0 all, -1 back (top) half, 1 front (bottom) half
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
  function alpha(g, a, fn) { g.globalAlpha = clamp(a); fn(); g.globalAlpha = 1; }

  // ---------- baked layers ----------
  var B = {};
  function bake(S) {
    B.sky = S.img('deck-sky'); B.ship = S.img('deck-ship');
    B.front = mk(640, 360); var f = B.front.getContext('2d'); f.drawImage(S.img('deck-deck'), 0, 0); f.drawImage(S.img('deck-us'), 0, 0);
    B.sil = {}; ['regular', 'gold', 'diamond', 'ruby', 'deepsea', 'kraken'].forEach(function (k) { B.sil[k] = { dark: sil(IM[k], '#0d0806'), gold: sil(IM[k], '#ffc040'), ice: sil(IM[k], '#bfe0ff'), cream: sil(IM[k], '#f4ecd0'), night: sil(IM[k], '#0a0a16') }; });
    B.work = mk(96, 96); baked = true;
  }
  // a chest with a diagonal shine band (composited on a small offscreen canvas; no per-pixel reads)
  function shinyChest(g, img, x, yb, k, col, sx, sy) {
    var w = B.work, wg = w.getContext('2d'); wg.clearRect(0, 0, 96, 96); wg.globalCompositeOperation = 'source-over'; wg.drawImage(img, 0, 0);
    if (k > 0 && k < 1) { wg.globalCompositeOperation = 'source-atop'; var bx = -30 + k * (img.width + 60); wg.globalAlpha = .75; wg.fillStyle = col; wg.beginPath(); wg.moveTo(bx, 0); wg.lineTo(bx + 8, 0); wg.lineTo(bx + 8 - img.height * .6, img.height); wg.lineTo(bx - img.height * .6, img.height); wg.fill(); wg.globalAlpha = 1; wg.globalCompositeOperation = 'source-over'; }
    var w2 = Math.round(img.width * (sx || 1)), h2 = Math.round(img.height * (sy || 1));
    g.drawImage(w, 0, 0, img.width, img.height, Math.round(x - w2 / 2), Math.round(yb - h2), w2, h2);
  }
  // screen-space stamp of the type name: slams in from 135% for 2 frames, then a shine sweep
  function stamp(c, S, str, u0, u, y, px, fill, outline, shine) {
    var k = u - u0; if (k < 0) return;
    var size = Math.round(px * (k < 66 ? 1.35 : k < 120 ? 0.94 : 1));
    S.text(c, str, 640, y, size, fill, outline);
    if (k > 140 && k < 640) {
      c.font = size + "px 'Jersey 25'"; var w = c.measureText(str).width, x0 = 640 - w / 2 - 40, bx = x0 + (k - 140) / 500 * (w + 80);
      c.save(); c.beginPath(); c.moveTo(bx, y - size); c.lineTo(bx + 14, y - size); c.lineTo(bx - 6, y + size); c.lineTo(bx - 20, y + size); c.closePath(); c.clip();
      S.text(c, str, 640, y, size, shine, null); c.restore();
    }
  }
  function cam(P, cx0, cy0) { var L = low(P); L.g.setTransform(1, 0, 0, 1, -Math.round(cx0), -Math.round(cy0)); L.g.imageSmoothingEnabled = false; return L; }
  function blit(c, L, P, dx, dy) { L.g.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(L.c, Math.round(dx || 0), Math.round(dy || 0), L.c.width * P, L.c.height * P); }
  function shake(u, a, b, amp) { if (u < a || u > b) return 0; var k = seg(u, a, b); return Math.round(amp * (1 - k) * (Math.floor(u / 33) % 2 ? 1 : -1)); }
  function back(g) { g.drawImage(B.sky, 0, 0); g.drawImage(B.ship, 0, 0); }
  function fullFill(g, P, cx0, cy0, col, a) { alpha(g, a, function () { R(g, cx0 - 2, cy0 - 2, 1280 / P + 4, 720 / P + 4, col); }); }

  // ---------- 1. REGULAR: DROPPED (on twos, toy-like; weight is the whole joy) ----------
  var CP = 4, CX = 160, CY = 165; // THE CLOSE SHOT every arrival ends on: 4 screen px per art px, the chest about 290 px wide
  function regular(c, u, S) {
    var P = CP, X0 = CX, Y0 = CY, L = cam(P, X0, Y0), g = L.g, img = IM.regular;
    back(g); g.drawImage(B.front, 0, 0);
    var uq = q(u, 66), yb, sx = 1, sy = 1;
    if (uq < 650) { var k = seg(uq, 100, 650); yb = 300 - (1 - Math.pow(k, 1.7)) * 150; sx = .92; sy = 1.1; }
    else if (u < 760) { yb = 300; sx = 1.2; sy = .76; }
    else { var k2 = seg(uq, 760, 840), k3 = seg(uq, 840, 980); yb = 300; sy = k2 < 1 ? lerp(.76, 1.08, k2) : lerp(1.08, 1, k3); sx = 2 - sy; }
    var impact = u >= 650 && u < 716;
    if (impact) { fullFill(g, P, X0, Y0, '#2b1a10', 1); spr(g, B.sil.regular.dark, 320, yb, sx, sy); }
    else {
      if (uq >= 150) { if (uq < 650) alpha(g, .5, function () { ellFill(g, 320, 302, 10 + 22 * seg(uq, 150, 650), 3, '#1a0e08'); }); else ellFill(g, 320, 301, 30, 3, 'rgba(20,10,6,.45)'); spr(g, img, 320, yb, sx, sy); }
      if (u >= 716) for (var i = 0; i < 10; i++) { // dust puffs, left and right along the planks
        var side = i % 2 ? 1 : -1, kd = eOut(seg(uq, 716, 1200 + i * 30)), life = 1 - seg(uq, 900, 1400 + i * 40);
        if (life <= 0) continue; var dx = side * (26 + kd * (18 + hash(i) * 34)), dy = -kd * (3 + hash(i + 9) * 9);
        alpha(g, life, function () { disc(g, 320 + dx, 298 + dy, 1 + (1 - kd) * 2.5 + hash(i + 3) * 1.5, i % 3 ? '#b8946a' : '#8a6a4a'); });
      }
    }
    blit(c, L, P, 0, shake(u, 716, 1050, 6));
    stamp(c, S, 'REGULAR CHEST', 1000, u, 612, 40, '#BDB3A6', '#1a120c', '#f2eadf');
  }

  // ---------- 2. GOLD: STREAKS (a comet, sparkles, coins out of the seams) ----------
  var GP = [[500, 150], [450, 160], [320, 300]];
  function goldPos(k) { return qb(GP[0], GP[1], GP[2], k); }
  function coin(g, x, y, u, i) { var ph = Math.floor(u / 66 + i) % 4, w = [3, 2, 1, 2][ph]; x = Math.round(x); y = Math.round(y); R(g, x - w - 1, y - 4, 2 * w + 3, 8, '#3a1c04'); R(g, x - w, y - 3, 2 * w + 1, 6, '#f0a020'); R(g, x - w, y - 3, Math.max(1, w), 3, '#ffe27a'); if (w > 1) R(g, x, y - 1, 1, 2, '#c07010'); }
  function gold(c, u, S) {
    var LAND = 1100, close = u >= LAND, P = close ? CP : 3, X0 = close ? CX : 107, Y0 = close ? CY : 90, L = cam(P, X0, Y0), g = L.g, img = IM.gold;
    var glow = Math.min(seg(u, 0, 500), 1 - .6 * seg(u, 1400, 2200));
    g.drawImage(B.sky, 0, 0);
    for (var r = 0; r < 14; r++) alpha(g, glow * .42 * (1 - r / 14), function () { R(g, 0, 100 + r * 8, 640, 8, '#ffb52e'); });
    g.drawImage(B.ship, 0, 0); g.drawImage(B.front, 0, 0);
    var uq = q(u, 66);
    // sparkles shed along the path (each lives 450 ms, drifts down)
    for (var i = 0; i < 40; i++) {
      var tb = 650 + i * 11; if (u < tb || u > tb + 450 || tb > LAND) continue; var p = goldPos(Math.pow(seg(tb, 650, LAND), 1.5));
      var a = 1 - (u - tb) / 450, ox = (hash(i) - .5) * 14, oy = (hash(i + 50) - .5) * 10 + (u - tb) * .02;
      alpha(g, a, function () { plus(g, p[0] + ox, p[1] - 24 + oy, hash(i + 7) > .6 ? 2 : 1, i % 3 ? '#ffd860' : '#fff1a8', '#fffbe0'); });
    }
    if (u < LAND && u >= 250) {
      // a gold star wakes high over the sea (the tell), then falls as a comet; the chest only shows itself in the last stretch
      if (u < 650) { var kt = seg(u, 250, 650), st = goldPos(0), tw = Math.floor(u / 66) % 2; alpha(g, .3 * kt, function () { disc(g, st[0], st[1] - 26, 5 + kt * 8, '#ffd860'); }); plus(g, st[0], st[1] - 26, 2 + Math.round(kt * 5) + tw, '#ffd860', '#fffbe0'); disc(g, st[0], st[1] - 26, 1 + kt * 2, '#fff1a8'); }
      else {
        var k = Math.pow(seg(uq, 650, LAND), 1.5), p = goldPos(k), showChest = k > .35;
        for (var j = 1; j <= 18; j++) { var pk = goldPos(Math.max(0, k - j * .028)); alpha(g, .9 - j * .045, function () { disc(g, pk[0], pk[1] - 26, Math.max(1, 10 - j * .5), j < 5 ? '#fff1a8' : j < 11 ? '#ffd23c' : '#c07a10'); }); }
        if (showChest) for (var j2 = 3; j2 >= 1; j2--) { var pa = goldPos(Math.max(0, k - j2 * .03)); alpha(g, .45 - j2 * .1, function () { spr(g, B.sil.gold.gold, pa[0], pa[1], .92, 1.1); }); }
        alpha(g, .35, function () { disc(g, p[0], p[1] - 28, showChest ? 26 : 16, '#ffd860'); });
        if (showChest) spr(g, img, p[0], p[1], .92, 1.1); else { disc(g, p[0], p[1] - 26, 9, '#ffd23c'); disc(g, p[0], p[1] - 26, 6, '#fff1a8'); }
      }
    } else if (u >= LAND) {
      var imp = u < LAND + 66;
      if (imp) { fullFill(g, P, X0, Y0, '#2a1806', 1); spr(g, B.sil.gold.gold, 320, 300, 1.16, .8); }
      else {
        var kr = seg(u, LAND + 66, LAND + 760); // gold dust ring across the deck
        alpha(g, 1 - kr, function () { ring(g, 320, 300, 14 + eOut(kr) * 110, (14 + eOut(kr) * 110) / 4.5, 2, '#ffd860'); });
        for (var d = 0; d < 26; d++) { var a2 = d / 26 * Math.PI * 2, rr = eOut(kr) * (40 + hash(d) * 80); alpha(g, 1 - kr, function () { R(g, 320 + Math.cos(a2) * rr, 300 + Math.sin(a2) * rr / 4.5 - hash(d + 3) * 6 * kr, 1 + (d % 3 === 0), 1, '#ffe9a0'); }); }
        ellFill(g, 320, 301, 33, 3, 'rgba(40,20,4,.45)');
        var ks = seg(uq, LAND + 66, LAND + 300), sy = ks < .4 ? lerp(.8, 1.06, ks / .4) : lerp(1.06, 1, (ks - .4) / .6);
        shinyChest(g, img, 320, 300, seg(u, 1450, 1800), '#fff3c0', 2 - sy, sy);
        // three coins pop out of the seams, bounce twice, roll and settle
        [[-1.3, -3.1, 298, 282], [.25, -3.9, 322, 272], [1.5, -2.7, 343, 284]].forEach(function (cn, i) {
          var t0 = LAND + 120 + i * 60; if (u < t0) return; var n = Math.floor((u - t0) / 33), x = cn[2], y = cn[3], vx = cn[0], vy = cn[1], floor = 306 + i * 3, bounces = 0;
          for (var s = 0; s < n; s++) { vy += .28; x += vx; y += vy; if (y > floor) { y = floor; if (bounces < 2) { vy = -vy * .42; bounces++; vx *= .8; } else { vy = 0; vx *= .86; } } }
          coin(g, x, y, Math.abs(vx) > .08 ? u : 0, i);
        });
      }
    }
    blit(c, L, P, shake(u, LAND + 66, LAND + 380, 3), shake(u + 16, LAND + 66, LAND + 380, 4));
    stamp(c, S, 'GOLD CHEST', 1500, u, 612, 52, '#FFC63A', '#3a1c04', '#fff6cf');
  }

  // ---------- 3. DIAMOND: BORN (the deck freezes, crystals grow, fuse, and the chest is inside them) ----------
  var SH = []; (function () { for (var i = 0; i < 11; i++) { var a = i / 11 * Math.PI * 2 + .3, front = Math.sin(a) > 0; SH.push({ a: a, x: 320 + Math.cos(a) * 58, y: 300 + Math.sin(a) * 15, w: 8 + hash(i) * 7, h: (front ? 26 : 44) + hash(i + 20) * 26, lean: Math.cos(a) * (6 + hash(i + 4) * 8), t0: 700 + ((i * 7) % 11) * 75, front: front }); } SH.sort(function (m, n) { return m.y - n.y; }); })();
  var FR = []; (function () { for (var i = 0; i < 700; i++) { var a = hash(i) * Math.PI * 2, d = Math.sqrt(hash(i + 1000)); FR.push({ x: 320 + Math.cos(a) * d * 150, y: 300 + Math.sin(a) * d * 34, b: 250 + d * 650 + hash(i + 77) * 160, c: ['#dff1ff', '#b8dcf7', '#8fbfe8', '#eef8ff'][i % 4], w: 1 + (i % 5 === 0) }); } })();
  function shard(g, s, h, conv) {
    var tipx = s.x + lerp(s.lean, (320 - s.x) * .7, conv), tipy = s.y - h - conv * 4, bl = [s.x - s.w / 2, s.y], br = [s.x + s.w / 2, s.y], tp = [tipx, tipy], mid = [s.x + (tipx - s.x) * .1, s.y];
    poly(g, [[bl[0] - 1, bl[1] + 1], [br[0] + 1, br[1] + 1], [tp[0], tp[1] - 2]], '#16234e');
    poly(g, [bl, mid, tp], '#dcefff'); poly(g, [mid, br, tp], '#7fb0e2');
    poly(g, [[mid[0] - 1, mid[1] - 2], [mid[0] + 1, mid[1] - 2], [lerp(mid[0], tp[0], .8), lerp(mid[1], tp[1], .8)]], '#f4fbff');
  }
  function diamond(c, u, S) {
    var P = CP, X0 = CX, Y0 = CY, L = cam(P, X0, Y0), g = L.g, img = IM.diamond, FUSE = 2000;
    back(g); g.drawImage(B.front, 0, 0);
    fullFill(g, P, X0, Y0, '#4a8ad0', .16 * seg(u, 0, 600));
    FR.forEach(function (f) { if (u > f.b) R(g, f.x, f.y, f.w, 1, f.c); });
    var conv = eIO(seg(u, 1650, FUSE));
    function shards(front) { SH.forEach(function (s) { if (s.front !== front || u < s.t0) return; var h = s.h * eOut(seg(u, s.t0, s.t0 + 520)); if (h > 1) shard(g, s, h, conv); }); }
    if (u < FUSE) {
      shards(false);
      var cr = 18 * eIn(seg(u, 1500, FUSE)); if (cr > 1) { alpha(g, .35, function () { disc(g, 320, 272, cr * 2.2, '#9fd0ff'); }); poly(g, [[320, 272 - cr * 1.3], [320 + cr, 272], [320, 272 + cr * 1.1], [320 - cr, 272]], '#eaf6ff'); }
      shards(true);
    } else if (u < FUSE + 66) { fullFill(g, P, X0, Y0, '#0d1830', 1); spr(g, B.sil.diamond.ice, 320, 300); SH.forEach(function (s) { poly(g, [[s.x - s.w / 2, s.y], [s.x + s.w / 2, s.y], [320, 262]], '#bfe0ff'); }); }
    else {
      ellFill(g, 320, 301, 34, 3, 'rgba(10,20,50,.4)');
      shinyChest(g, img, 320, 300, seg(u, 2350, 2750), '#ffffff', 1, 1);
      // shards shatter outward into glitter (polygon shards spin as their vertices rotate)
      var ks = u - FUSE - 66; if (ks < 900) SH.forEach(function (s, i) {
        for (var f = 0; f < 4; f++) {
          var id = i * 4 + f, ang = Math.atan2(s.y - 20 * f - 280, s.x - 320) + (hash(id) - .5) * .8, sp = .09 + hash(id + 5) * .12, t = ks;
          var x = lerp(s.x, 320, .5) + Math.cos(ang) * sp * t, y = s.y - 12 - f * 9 + Math.sin(ang) * sp * t * .6 - .1 * t + .00022 * t * t, rot = t * (hash(id + 9) - .5) * .02, sz = 3 + hash(id + 2) * 4;
          var pts = [[0, -sz], [sz * .6, sz * .5], [-sz * .6, sz * .5]].map(function (p) { return [x + p[0] * Math.cos(rot) - p[1] * Math.sin(rot), y + p[0] * Math.sin(rot) + p[1] * Math.cos(rot)]; });
          alpha(g, 1 - seg(ks, 500, 900), function () { poly(g, pts, f % 2 ? '#7fb0e2' : '#dcefff'); });
        }
      });
      for (var i = 0; i < 26; i++) { var tb = FUSE + 100 + hash(i) * 1300, life = (u - tb) / 380; if (life < 0 || life > 1) continue; var s2 = life < .5 ? 1 + (life > .25) : 1; plus(g, 320 + (hash(i + 3) - .5) * 160, 300 - hash(i + 6) * 90, s2, '#cfe8ff', '#ffffff'); }
      for (var m = 0; m < 10; m++) { var tb2 = FUSE + 200 + m * 160, lm = (u - tb2) / 1100; if (lm < 0 || lm > 1) continue; var side = m % 2 ? 1 : -1; alpha(g, .38 * (1 - lm), function () { disc(g, 320 + side * (30 + lm * 34), 298 - lm * 8, 2 + lm * 4, '#d8ecfa'); }); }
    }
    blit(c, L, P, shake(u, FUSE + 66, FUSE + 330, 4), 0);
    stamp(c, S, 'DIAMOND CHEST', 2350, u, 612, 52, '#E4F2FF', '#12224a', '#ffffff');
  }

  // ---------- 4. RUBY: DESCENDS (a crown of light opens, the camera tilts down with it, it touches the deck like royalty) ----------
  var HC = [320, 78];
  function crownPoints(g, rx, ry, u, front) {
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2 + u * .0005, s = Math.sin(a); if ((s > 0) !== front) continue;
      var x = HC[0] + Math.cos(a) * rx, y = HC[1] + s * ry, h = (i % 2 ? 9 : 15) * (rx / 52), w = 4 * (rx / 52) + 1;
      poly(g, [[x - w - 1, y + 1], [x + w + 1, y + 1], [x, y - h - 2]], '#2a0610');
      poly(g, [[x - w, y], [x + w, y], [x, y - h]], front ? '#ffd25a' : '#c8902a');
      R(g, x - 1, y - h - 1, 2, 2, i % 2 ? '#ffd25a' : '#e0284a');
    }
  }
  function ruby(c, u, S) {
    var TOUCH = 3000, close = u >= TOUCH, P = close ? CP : 3, cy0 = close ? CY : Math.round(lerp(16, 120, eIO(seg(u, 1000, 2900)))), X0 = close ? CX : 107, L = cam(P, X0, cy0), g = L.g, img = IM.ruby;
    back(g); g.drawImage(B.front, 0, 0);
    fullFill(g, P, X0, cy0, '#0a0614', .38 * seg(u, 0, 600) - .2 * seg(u, 3100, 3700));
    var open = eOut(seg(u, 250, 1150)) * (1 - eIn(seg(u, 3050, 3450))), rx = 52 * open, ry = rx * .3;
    if (rx > 1) {
      var pw = rx * .78; // the pillar: vertical stripes of red-gold light, gold motes falling slowly inside it
      for (var x = -Math.round(pw); x <= Math.round(pw); x += 2) { var ax = 1 - Math.abs(x) / pw; alpha(g, .2 * ax * ax + .03, function () { R(g, HC[0] + x, HC[1], 2, 230, (x / 2) % 3 ? '#ffcf6a' : '#d0304a'); }); }
      for (var m = 0; m < 26; m++) { var my = HC[1] + ((hash(m) * 230 + u * .025) % 230), mx = HC[0] + (hash(m + 40) - .5) * pw * 1.7; R(g, mx, my, 1, 1 + (m % 4 === 0), m % 3 ? '#ffe08a' : '#ff8a9a'); }
      ring(g, HC[0], HC[1], rx, ry, 3, '#c8902a', -1); crownPoints(g, rx, ry, u, false);
    }
    var kd = eIO(seg(u, 1000, TOUCH)), yb = lerp(84, 300, kd) + (u >= TOUCH && u < TOUCH + 100 ? 1 : 0), xs = 320 + Math.round(2 * Math.sin(u / 380) * (1 - kd));
    if (u >= 1000) {
      g.save(); if (u < 2000) { g.beginPath(); g.rect(0, HC[1] - 1, 640, 400); g.clip(); }
      ellFill(g, 320, 301, 34 * kd, 3, 'rgba(40,6,14,.45)');
      shinyChest(g, img, xs, yb, seg(u, 3300, 3700), '#fff0f0', 1, 1);
      g.restore();
      if (u < TOUCH + 200) for (var gl = 0; gl < 3; gl++) { // red glints run around the edge
        var per = (u * .12 + gl * 88) % 264, w = img.width, h = img.height, x0 = xs - w / 2, y0 = yb - h, px, py;
        if (per < w) { px = x0 + per; py = y0 + 3; } else if (per < w + h) { px = x0 + w - 2; py = y0 + per - w; } else if (per < 2 * w + h) { px = x0 + w - (per - w - h); py = yb - 2; } else { px = x0 + 1; py = yb - (per - 2 * w - h); }
        plus(g, px, py, 2, '#ff6a7e', '#fff0f0');
      }
    }
    if (rx > 1) { ring(g, HC[0], HC[1], rx, ry, 3, '#ffd25a', 1); ring(g, HC[0], HC[1] + 1, rx - 4, ry - 1, 1, '#e0284a', 1); crownPoints(g, rx, ry, u, true); }
    for (var r = 0; r < 3; r++) { var t0 = TOUCH + r * 130, kr = seg(u, t0, t0 + 800); if (kr <= 0 || kr >= 1) continue; var rr = 10 + eOut(kr) * 140; alpha(g, 1 - kr, function () { ring(g, 320, 300, rr, rr / 4.2, 2, r === 1 ? '#e0284a' : '#ffd25a'); }); }
    blit(c, L, P, 0, 0);
    if (u >= TOUCH && u < TOUCH + 66) { c.globalAlpha = .3; c.fillStyle = '#ffd25a'; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1; }
    stamp(c, S, 'RUBY CHEST', 3300, u, 612, 56, '#E8304E', '#2a0610', '#ffd25a');
  }

  // ---------- 5. DEEP-SEA: THE SEA GIVES IT (wide shot: the sea bulges, a spout rises with the chest in its crown, bends over the rail, sets it down) ----------
  var SB = [182, 206];
  function spine(p0, p1, p2, n, r0, r1, u) { var out = []; for (var i = 0; i <= n; i++) { var k = i / n, p = qb(p0, p1, p2, k), pa = qb(p0, p1, p2, Math.min(1, k + .01)), pb = qb(p0, p1, p2, Math.max(0, k - .01)), tx = pa[0] - pb[0], ty = pa[1] - pb[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, wob = Math.sin(i * .28 - u * .02) * 1.6 * Math.sin(k * Math.PI); out.push({ x: p[0] + nx * wob, y: p[1] + ny * wob, r: lerp(r0, r1, Math.pow(k, .7)), nx: nx, ny: ny }); } return out; }
  function drawSpout(g, pts, u, vis) { // moving water: a ragged foam edge that boils on twos, a shaded body, streaks flowing up the column, a mist halo
    var f2 = Math.floor(u / 66), n = pts.length;
    pts.forEach(function (p, i) { if (i % 3 === 0 && vis(p)) alpha(g, .16, function () { disc(g, p.x, p.y, p.r + 5, '#9fd0ee'); }); });
    pts.forEach(function (p, i) { if (vis(p)) disc(g, p.x, p.y, p.r + 1 + Math.round(hash(i * 7 + f2) * 2), i / n > .8 ? '#e0eef8' : '#a8d4f0'); });
    pts.forEach(function (p, i) { if (vis(p)) disc(g, p.x, p.y, p.r, i / n > .85 ? '#5a9ad2' : '#2c66a0'); });
    pts.forEach(function (p) { if (vis(p)) disc(g, p.x + p.nx * p.r * .4, p.y + p.ny * p.r * .4, p.r * .55, '#1c4878'); });
    pts.forEach(function (p) { if (vis(p)) disc(g, p.x - p.nx * p.r * .42, p.y - p.ny * p.r * .42, p.r * .38, '#5aa0dc'); });
    for (var s2 = 0; s2 < 34; s2++) { var o = (hash(s2) * 2 - 1) * .85, pos = (hash(s2 + 40) + u * .0011 * (1 + hash(s2 + 80))) % 1, len = 3 + Math.floor(hash(s2 + 9) * 4), i0 = Math.floor(pos * (n - len));
      for (var j = 0; j < len; j++) { var p = pts[i0 + j]; if (!p || !vis(p)) continue; R(g, p.x + p.nx * o * p.r, p.y + p.ny * o * p.r, 1 + (Math.abs(o) < .4), 1, Math.abs(o) < .5 ? '#e0eef8' : '#8cc4e8'); } }
  }
  function foamCrown(g, x, y, u, front, n) { for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2 + u * .004, s = Math.sin(a); if ((s > 0) !== front) continue; var bob = Math.sin(u * .02 + i * 1.7) * 2, rr = 3 + (i % 3) + bob * .5; disc(g, x + Math.cos(a) * 20, y + s * 5 + bob - 2, rr + 1, '#0e2238'); disc(g, x + Math.cos(a) * 20, y + s * 5 + bob - 2, rr, i % 2 ? '#e0eef8' : '#9fd0ee'); } }
  function deepsea(c, u, S) {
    var RISE0 = 700, RISE1 = 1400, BEND0 = 1550, BEND1 = 2450, CUT = 2800, close = u >= CUT, P = close ? CP : 2, X0 = close ? CX : 0, Y0 = close ? CY : 0, L = cam(P, X0, Y0), g = L.g, img = IM.deepsea;
    g.drawImage(B.sky, 0, 0);
    alpha(g, .5 * seg(u, 0, 600), function () { R(g, 0, 150, 640, 56, '#0a1a30'); R(g, 0, 0, 640, 150, '#0a1430'); });
    var bul = eOut(seg(u, 200, 750)) * (1 - seg(u, RISE0 + 100, RISE0 + 300));
    if (bul > 0) { var bh = 13 * bul; poly(g, [[SB[0] - 40, 201], [SB[0] - 22, 201 - bh * .8], [SB[0], 201 - bh], [SB[0] + 22, 201 - bh * .8], [SB[0] + 40, 201]], '#2f6aa2'); poly(g, [[SB[0] - 22, 201 - bh * .8], [SB[0], 201 - bh], [SB[0] + 22, 201 - bh * .8], [SB[0], 203 - bh]], '#6aa8d8'); for (var f = 0; f < 10; f++) R(g, SB[0] - 36 + f * 8 + (Math.floor(u / 66) + f) % 3, 199 - bh * .5 * hash(f), 2, 1, '#e0eef8'); }
    g.drawImage(B.ship, 0, 0); g.drawImage(B.front, 0, 0);
    var vis = function (p) { return p.y < 199 || p.x > 232; };
    var head = null, chestX = null, chestY = null;
    if (u >= RISE0 && u < BEND1) {
      var kr = eOut(seg(u, RISE0, RISE1)), kb = eIO(seg(u, BEND0, BEND1));
      head = u < BEND0 ? [SB[0], lerp(215, 70, kr)] : qb([SB[0], 70], [330, 10], [320, 300], kb);
      var ctrl = u < BEND0 ? [SB[0], lerp(SB[1], head[1], .5)] : [SB[0] + (head[0] - SB[0]) * .1, lerp(lerp(SB[1], 70, .5), 40, kb)];
      var pts = spine([SB[0], SB[1]], ctrl, head, 80, 22, 13, u);
      // the skirt where it leaves the sea, then the column, then the crown with the chest riding it
      for (var sk = 0; sk < 16; sk++) { var age = (u * .5 + sk * 41) % 300, a = Math.PI + (sk / 15) * Math.PI, sp = .08 + hash(sk) * .06; var x = SB[0] + Math.cos(a) * (24 + sp * age), y = 199 + Math.sin(a) * sp * age * .9 + .0005 * age * age; if (y < 199) R(g, x, y, 2, 2, sk % 2 ? '#e0eef8' : '#9fd0ee'); }
      g.save(); g.beginPath(); g.rect(0, 0, 640, 199); g.rect(233, 199, 407, 161); g.clip(); drawSpout(g, pts, u, function () { return true; }); g.restore();
      chestX = head[0]; chestY = head[1] - 2;
      foamCrown(g, head[0], head[1], u, false, 12);
    }
    if (u >= BEND1) { chestX = 320; chestY = 300; }
    // the column lets go: it falls as heavy water, slaps the deck and spreads across the planks, then drains between them
    if (u >= BEND1 && u < BEND1 + 700) { var t = u - BEND1; for (var d = 0; d < 40; d++) { var k = d / 40, p = qb([SB[0], SB[1]], [SB[0] + 14, 40], [320, 300], k), y = p[1] + .0009 * t * t + hash(d) * 6, r = (14 - k * 6) * (1 - t / 700) * .6; if (r > .6 && (y < 199 || p[0] > 232) && y < 310) disc(g, p[0] + (hash(d + 4) - .5) * 10, y, r, d % 3 ? '#4a8cc6' : '#9fd0ee'); } }
    var ks = seg(u, BEND1, BEND1 + 700), kdr = seg(u, BEND1 + 500, BEND1 + 1700);
    if (ks > 0 && kdr < 1) { var sr = 16 + eOut(ks) * 92, sh = 1 - .5 * kdr; alpha(g, .55 * (1 - kdr), function () { for (var bl = 0; bl < 5; bl++) ellFill(g, 320 + (hash(bl) - .5) * sr * .9, 303 + (hash(bl + 2) - .5) * 6, sr * (.45 + hash(bl + 5) * .3) * sh, sr / 7 * sh, '#2f6aa2'); });
      for (var fd = 0; fd < 30; fd++) { var a3 = fd / 30 * Math.PI * 2; if ((fd + Math.floor(u / 100)) % 3 === 0) continue; alpha(g, 1 - kdr, function () { R(g, 320 + Math.cos(a3) * sr * .95, 303 + Math.sin(a3) * sr / 6.5, 2, 1, '#cfe4f4'); }); }
      for (var pl = 0; pl < 6; pl++) alpha(g, .5 * (1 - kdr) * ks, function () { R(g, 320 - sr * 1.1 + pl * 7, 316 + pl * 8 + (pl % 2) * 4, sr * .5, 1, '#5a92c8'); }); }
    if (chestY !== null && u >= RISE0 + 100) {
      g.save(); if (u < BEND0) { g.beginPath(); g.rect(0, 0, 640, 199); g.clip(); }
      spr(g, img, chestX, chestY, u >= BEND1 && u < BEND1 + 100 ? 1.08 : 1, u >= BEND1 && u < BEND1 + 100 ? .88 : 1); g.restore();
      if (head) foamCrown(g, head[0], head[1], u, true, 12);
      for (var dr = 0; dr < 8; dr++) { var per = 300 + (dr * 53) % 220, age2 = (u + dr * 140) % per, dxp = -30 + dr * 8.5; R(g, chestX + dxp, chestY - 2 + age2 * age2 * .0007, 1, 2, '#9fc8e8'); }
    }
    if (u >= BEND1 && u < BEND1 + 650) for (var sp2 = 0; sp2 < 34; sp2++) { var t2 = u - BEND1, a2 = -Math.PI * hash(sp2 + 60), v = .06 + hash(sp2 + 61) * .1; R(g, 320 + Math.cos(a2) * v * t2 * 1.9, 298 + Math.sin(a2) * v * t2 + .0008 * t2 * t2, 2, 2, sp2 % 3 ? '#e0eef8' : '#8cc4e8'); }
    blit(c, L, P, 0, shake(u, BEND1, BEND1 + 300, close ? 0 : 4));
    if (u >= CUT && u < CUT + 66) { c.globalAlpha = .45; c.fillStyle = '#a8cbe6'; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1; }
    stamp(c, S, 'DEEP-SEA CHEST', 3000, u, 612, 56, '#7FB2E0', '#061428', '#e0eef8');
  }

  // ---------- 6. KRAKEN'S: GIVEN (silence, the moon, an eye opens in the black water, an arm offers the chest, sets it down, a bow) ----------
  var MOON = [252, 98], EYE = [122, 183];
  function eye(g, o, sink, u) {
    var cx = EYE[0], cy = EYE[1] + sink, RX = 38, RY = 12;
    alpha(g, .16 * o + .04, function () { ellFill(g, cx, cy, RX + 22, RY + 6, '#e8d49a'); });
    if (o <= 0.03) { R(g, cx - RX + 4, cy, 2 * RX - 8, 1, '#3a2a1e'); return; }
    function hh(dx) { return Math.round(RY * (1 - (dx / RX) * (dx / RX)) * o); }
    for (var dx = -RX; dx <= RX; dx++) { var h = hh(dx); R(g, cx + dx, cy - h - 2, 1, 2 * h + 4, '#0a0610'); }
    g.save(); g.beginPath(); for (var dx2 = -RX + 1; dx2 < RX; dx2++) { var h2 = hh(dx2); g.rect(cx + dx2, cy - h2, 1, 2 * h2 + 1); } g.clip();
    R(g, cx - RX, cy - RY, 2 * RX, 2 * RY + 1, '#4a3420');
    disc(g, cx, cy, 13, '#8a6a36'); disc(g, cx, cy, 12, '#d8bc78'); disc(g, cx - 1, cy - 2, 8, '#f0dca0'); disc(g, cx - 2, cy - 3, 4, '#fbeec4');
    R(g, cx - 1, cy - 11, 3, 23, '#060408'); R(g, cx - 2, cy - 4, 5, 9, '#060408');
    R(g, cx - 7, cy - 7, 3, 3, '#fff8e4'); R(g, cx + 5, cy + 4, 1, 1, '#fff8e4');
    for (var dx3 = -RX; dx3 <= RX; dx3++) { var h3 = hh(dx3); R(g, cx + dx3, cy - h3, 1, 2, '#1a1008'); }
    g.restore();
  }
  // the arm: a cubic spine from below the rail, mast-thick, keyframed; it holds the chest by WRAPPING once around its front
  var AK = [[3200, [170, 252], [176, 248], [176, 254]], [4400, [158, 170], [196, 150], [206, 118]], [4950, [146, 96], [250, 40], [276, 118]],
            [5650, [148, 80], [300, 84], [322, 258]], [6150, [150, 84], [306, 116], [322, 272]], [6450, [150, 84], [306, 116], [322, 272]],
            [7000, [146, 96], [250, 40], [262, 86]], [7550, [168, 246], [176, 240], [176, 254]]];
  function armKey(u) { for (var i = 0; i + 1 < AK.length; i++) { var a = AK[i], b = AK[i + 1]; if (u <= b[0]) { var k = eIO(seg(u, a[0], b[0])); return [1, 2, 3].map(function (j) { return [lerp(a[j][0], b[j][0], k), lerp(a[j][1], b[j][1], k)]; }); } } return null; }
  function tube(g, pts, hidden) {
    pts.forEach(function (p) { if (!hidden(p)) disc(g, p.x, p.y, p.r + 1, '#1a0a1e'); });
    pts.forEach(function (p) { if (!hidden(p)) disc(g, p.x, p.y, p.r, '#5a1e58'); });
    pts.forEach(function (p) { if (!hidden(p)) disc(g, p.x + p.r * .3, p.y + p.r * .3, p.r * .62, '#3e1242'); });
    pts.forEach(function (p) { if (!hidden(p)) disc(g, p.x - p.r * .28, p.y - p.r * .35, p.r * .58, '#8a3680'); });
    pts.forEach(function (p) { if (!hidden(p) && p.r > 5) disc(g, p.x - p.r * .45, p.y - p.r * .52, p.r * .2, '#c066b0'); });
  }
  function suckers(g, pts, step, side, lit, hidden) { for (var s = 2; s < pts.length; s += step) { var p = pts[s], pn = pts[Math.min(pts.length - 1, s + 1)], tx = pn.x - p.x, ty = pn.y - p.y, l = Math.hypot(tx, ty) || 1, nx = -ty / l * side, ny = tx / l * side; if (hidden(p)) continue; var sx = p.x + nx * p.r * .72, sy = p.y + ny * p.r * .72, on = lit(s / pts.length), rr = Math.max(1, p.r * .28); disc(g, sx, sy, rr + 1, '#3a1030'); disc(g, sx, sy, rr, on > 0 ? '#f4e6b8' : '#e0a8c8'); if (on > 0) alpha(g, .22 * on, function () { disc(g, sx, sy, rr * 1.9, '#f4e6b8'); }); } }
  function kraken(c, u, S) {
    var DOWN = 6150, REL0 = 6150, REL1 = 6450, CUT = 7900, close = u >= CUT;
    var EYE0 = 1750, EYE1 = 3100, insert = u >= EYE0 && u < EYE1; // the eye gets its own close insert, cut in and out on 2 black frames
    var P = close || insert ? CP : 2, X0 = close ? CX : 0, Y0 = close ? CY : insert ? 70 : 0, L = cam(P, X0, Y0), g = L.g, img = IM.kraken;
    var night = .62 * seg(u, 0, 900) - .2 * seg(u, 7400, 8400);
    g.drawImage(B.sky, 0, 0); fullFill(g, P, X0, Y0, '#050a1c', night);
    var mo = seg(u, 150, 1000);
    alpha(g, .88 * seg(u, 300, 1300), function () { R(g, 0, 150, 290, 56, '#060a16'); });
    g.drawImage(B.ship, 0, 0); fullFill(g, P, X0, Y0, '#050a1c', night * .8);
    // drawn over the night: the moon, its still reflection, the lights under the surface and the eye keep their own light
    var mo = seg(u, 150, 1000); // the moon, perfect; the sea goes flat and black like a mirror
    alpha(g, mo, function () { alpha(g, .1, function () { disc(g, MOON[0], MOON[1], 30, '#f4ecd0'); }); alpha(g, .14, function () { disc(g, MOON[0], MOON[1], 19, '#f4ecd0'); }); disc(g, MOON[0], MOON[1], 13, '#f4ecd0'); disc(g, MOON[0] + 4, MOON[1] - 3, 3, '#ddd0aa'); disc(g, MOON[0] - 4, MOON[1] + 4, 2, '#ddd0aa'); });
    for (var r = 0; r < 9; r++) alpha(g, .75 * mo, function () { var w = 18 - r * 1.5; R(g, MOON[0] - w / 2 + (r % 2), 156 + r * 5, w, 1, '#e8dcb4'); });
    // a long curve of lights under the surface, one by one (the size of what is down there), then the eye opens
    for (var sk = 0; sk < 12; sk++) { var t0 = 850 + sk * 70, on = seg(u, t0, t0 + 220) * (1 - seg(u, 6900, 7500)); if (on <= 0) continue; var sp = qb([14, 202], [110, 166], [286, 196], sk / 11); alpha(g, on, function () { alpha(g, .3, function () { disc(g, sp[0], sp[1], 5, '#e8dcb4'); }); disc(g, sp[0], sp[1], 1.5, '#f4e6b8'); }); }
    var o = eIO(seg(u, 1950, 2650)) * (1 - eIO(seg(u, 6800, 7700)));
    if (u >= 1750) eye(g, o, Math.round(5 * seg(u, 7000, 7700)), u);
    var K = u >= AK[0][0] && u < AK[AK.length - 1][0] ? armKey(u) : null, T = K ? K[2] : null;
    var hidden = function (p) { return p.y > 199 && p.x < 238; };
    g.drawImage(B.front, 0, 0); fullFill(g, P, X0, Y0, '#050a1c', night * .55);
    if (u >= 3200 && u < 4600) { var kr2 = seg(u, 3200, 4200); alpha(g, 1 - kr2, function () { ring(g, 176, 200, 20 + kr2 * 34, 3 + kr2 * 3, 1, '#d6e4ee'); }); }
    var held = u < REL0, chestX = held && T ? T[0] : 322, chestY = held && T ? T[1] + 29 : 300, showChest = u >= 3500;
    var pts = null;
    if (K) { pts = []; for (var i = 0; i <= 110; i++) { var k = i / 110, p = cb([176, 268], K[0], K[1], T, k); pts.push({ x: p[0], y: p[1], r: lerp(22, 6, Math.pow(k, .85)) }); } }
    var lit = function (k) { return seg(u, 3300 + k * 1000, 3420 + k * 1000) * (1 - seg(u, 6600, 7300)); };
    if (pts) { g.save(); g.beginPath(); g.rect(0, 0, 640, 200); g.rect(239, 200, 401, 160); g.clip(); tube(g, pts, function () { return false; }); suckers(g, pts, 6, 1, lit, hidden); g.restore(); }
    if (u >= DOWN) { var kw = seg(u, DOWN, DOWN + 900); if (kw < 1) { var wr = 16 + eOut(kw) * 120; alpha(g, (1 - kw) * .8, function () { ring(g, 322, 301, wr, wr / 5, 1, '#8cb8dc'); }); } alpha(g, .4 * (1 - seg(u, DOWN + 600, CUT + 1500)), function () { ellFill(g, 322, 302, 54, 7, '#2f5a86'); }); }
    if (close) { var kc = seg(u, CUT, CUT + 600); alpha(g, .1 * kc, function () { poly(g, [[300, 160], [344, 160], [392, 304], [252, 304]], '#f4ecd0'); }); alpha(g, .16 * kc, function () { ellFill(g, 322, 302, 62, 8, '#f4ecd0'); }); }
    var bl = seg(u, 4350, 4600) * (1 - seg(u, 4800, 5150)); // backlit by the moon at the top of the lift
    if (showChest) {
      g.save(); if (u < 4400) { g.beginPath(); g.rect(0, 0, 640, 199); g.clip(); }
      if (!held) ellFill(g, chestX, chestY + 1, 36, 3, 'rgba(6,4,12,.5)');
      if (bl > 0) alpha(g, bl, function () { [[-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]].forEach(function (d) { spr(g, B.sil.kraken.cream, chestX + d[0], chestY + d[1]); }); });
      spr(g, img, chestX, chestY, u >= DOWN && u < DOWN + 100 ? 1.03 : 1, u >= DOWN && u < DOWN + 100 ? .95 : 1);
      if (bl > 0) alpha(g, bl * .85, function () { spr(g, B.sil.kraken.night, chestX, chestY); });
      g.restore();
      // the wrap: one coil of the arm across the chest's front, which unwinds on release
      var wrap = 1 - eIO(seg(u, REL0, REL1));
      if (wrap > 0 && T) { var wp = []; for (var j = 0; j <= 40 * wrap; j++) { var a = Math.PI * .95 - j / 40 * Math.PI * 1.1, rx = 44; wp.push({ x: T[0] + Math.cos(a) * rx, y: T[1] + 13 + Math.sin(a) * 6, r: lerp(6, 4, j / 40) }); }
        g.save(); if (u < 4400) { g.beginPath(); g.rect(0, 0, 640, 199); g.clip(); } tube(g, wp, function () { return false; }); suckers(g, wp, 5, 1, lit, function () { return false; }); g.restore(); }
      if (!close) for (var d2 = 0; d2 < 6; d2++) { var per = 300 + d2 * 47, age = (u + d2 * 170) % per; if (held || u < DOWN + 1200) R(g, chestX - 28 + d2 * 11, chestY + 1 + age * age * .0009, 1, 2, '#9fc0dc'); }
    }
    if (pts && u < 5200) for (var w = 0; w < 30; w++) { var p2 = pts[6 + (w * 7) % 90]; if (!p2 || hidden(p2)) continue; var fall = ((u * .22 + w * 23) % 80), yy = p2.y + p2.r * .6 + fall; if (yy < 199 || p2.x > 238) alpha(g, .6 * (1 - fall / 80), function () { R(g, p2.x + (w % 3 - 1) * p2.r * .6, yy, 1, 3, '#9fc0dc'); }); }
    if (close) for (var d3 = 0; d3 < 7; d3++) { var per2 = 380 + d3 * 61, age3 = (u + d3 * 190) % per2; R(g, 296 + d3 * 9, 299 + age3 * age3 * .0002, 1, 2, '#9fc0dc'); }
    if (close) { var kg = seg(u, CUT + 900, CUT + 1400); if (kg > 0 && kg < 1) { L.g.setTransform(1, 0, 0, 1, -X0, -Y0); shinyChest(g, img, 322, 300, kg, '#f4ecd0', 1, 1); } }
    blit(c, L, P, 0, u >= DOWN && u < DOWN + 66 ? 2 : 0);
    if (u >= CUT && u < CUT + 66) { c.globalAlpha = .35; c.fillStyle = '#f4ecd0'; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1; }
    if ((u >= EYE0 && u < EYE0 + 66) || (u >= EYE1 && u < EYE1 + 66)) { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); }
    // the captain steps back: a cut-in of his face, eyes wide
    if (u >= 2600 && u < 3500) {
      var ki = eOut(seg(u, 2600, 2730)) - eIn(seg(u, 3370, 3500)), px = Math.round(1290 - ki * 340), py = 170;
      c.save(); c.beginPath(); c.moveTo(px + 40, py); c.lineTo(px + 300, py); c.lineTo(px + 260, py + 230); c.lineTo(px, py + 230); c.closePath();
      c.fillStyle = '#000'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#f4ecd0'; c.stroke(); c.clip();
      c.fillStyle = '#0c1430'; c.fillRect(px, py, 300, 230);
      c.globalAlpha = .22; c.fillStyle = '#f4ecd0'; for (var sl = 0; sl < 9; sl++) c.fillRect(px + 10 + sl * 34, py, 4, 230); c.globalAlpha = 1;
      var back2 = Math.round(seg(u, 2730, 3000) * 8); c.imageSmoothingEnabled = false; c.drawImage(IM.cap, 96, 0, 96, 112, px + 54 + back2, py + 6 + back2 / 2, 192, 224);
      c.restore(); c.lineWidth = 3; c.strokeStyle = '#000'; c.beginPath(); c.moveTo(px + 40, py); c.lineTo(px + 300, py); c.lineTo(px + 260, py + 230); c.lineTo(px, py + 230); c.closePath(); c.stroke();
    }
    S.letterbox(c, .1 + .06 * seg(u, 0, 800) - .06 * seg(u, 7400, 8300));
    stamp(c, S, "KRAKEN'S CHEST", CUT + 300, u, 640, 64, '#FFC63A', '#2a0a2a', '#f4ecd0');
  }

  var FN = { regular: regular, gold: gold, diamond: diamond, ruby: ruby, deepsea: deepsea, kraken: kraken };
  window.PIECE = {
    dur: DUR,
    draw: function (c, t, S) {
      if (!loaded) { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); return; }
      if (!baked) bake(S);
      c.imageSmoothingEnabled = false;
      for (var i = 0; i < SEGS.length; i++) {
        var s = SEGS[i]; if (t < s[2] || t >= s[2] + s[1]) continue; var u = t - s[2];
        FN[s[0]](c, u, S);
        var fo = seg(u, s[1] - 260, s[1]); if (fo > 0) { c.globalAlpha = fo; c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); c.globalAlpha = 1; }
        break;
      }
    }
  };
})();
