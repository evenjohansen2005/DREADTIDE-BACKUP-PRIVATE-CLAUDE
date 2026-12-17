/* DECK ART DIRECTIONS (brief 036, 2026-12-14). Four scenes for the same deck fight; the fight itself is toy.js (copied from cast/deck).
   Every layer is a pre-made image built once per screen shape (pixels written into ImageData at load), then each frame only
   MOVES and SWAPS them: sky, clouds (scroll), sea crests (scroll + frame swap), the enemy ship (bob), its sails / flag / fire (frame
   swap), our deck, mast, sail (frame swap), lantern (swing), light pools (frame swap), shadows (one sprite per fighter), weather
   (a few dozen 1-px streaks or sprites), the front rail. No per-pixel work per frame.
   World: W x 144 art px (W follows the screen: 312 on 844x390, 256 at 16:9). Horizon 72, our cap rail top 95, feet 112.
   window.DECKART = { dirs, cur, set(i), build(geo), back(c,ox,oy,t,storm), mid(c,ox,oy,t), shadow(c,x,y,air), weather(c,ox,oy,t), front(c,ox,oy,t) } */
(function () {
  'use strict';
  /* ------------------------------------------------------------ pixel helpers (build time only) */
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); c.getContext('2d').imageSmoothingEnabled = false; return c; }
  var CC = {};
  function cc(h) { if (typeof h === 'number') return h; var v = CC[h]; if (v !== undefined) return v; var n = parseInt(h.slice(1), 16); v = CC[h] = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0; return v; }
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function by(l, x, y) { return l * 16 > BAY[((y & 3) << 2) | (x & 3)]; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function R(v) { return Math.round(v); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function Ras(w, h) { this.w = w | 0; this.h = h | 0; this.c = mk(this.w, this.h); this.g = this.c.getContext('2d'); this.im = this.g.createImageData(this.w, this.h); this.d = new Uint32Array(this.im.data.buffer); }
  var RP = Ras.prototype;
  RP.p = function (x, y, c) { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || c == null) return; this.d[y * this.w + x] = cc(c); };
  RP.has = function (x, y) { x = R(x); y = R(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false; return (this.d[y * this.w + x] >>> 24) > 0; };
  RP.rect = function (x, y, w, h, c, lv) { c = cc(c); x = R(x); y = R(y); for (var yy = Math.max(0, y); yy < Math.min(this.h, y + h); yy++) for (var xx = Math.max(0, x); xx < Math.min(this.w, x + w); xx++) if (lv === undefined || by(lv, xx, yy)) this.d[yy * this.w + xx] = c; };
  RP.line = function (x0, y0, x1, y1, c, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var i = 0; i <= n; i++) { var x = R(x0 + (x1 - x0) * i / n), y = R(y0 + (y1 - y0) * i / n); if (lv === undefined || by(lv, x, y)) this.p(x, y, c); } };
  RP.disc = function (x, y, r, c, lv, sq) { sq = sq || 1; for (var dy = -Math.ceil(r * sq); dy <= Math.ceil(r * sq); dy++) for (var dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) { var u = dx / r, v = dy / (r * sq); if (u * u + v * v <= 1.02 && (lv === undefined || by(lv, R(x + dx), R(y + dy)))) this.p(x + dx, y + dy, c); } };
  /* a shape from a test function, shaded toward a light (lx, ly = direction TO the light): [outline, dark, mid, light, highlight] */
  RP.shape = function (x0, y0, x1, y1, t, cols, lx, ly, k) {
    k = k || 2; var o = cols[0], dk = cols[1], md = cols[2], lt = cols[3], hi = cols[4];
    for (var y = Math.floor(y0); y <= y1; y++) for (var x = Math.floor(x0); x <= x1; x++) {
      if (!t(x, y)) continue; var col = md;
      if (o != null && (!t(x - 1, y) || !t(x + 1, y) || !t(x, y - 1) || !t(x, y + 1))) col = o;
      else if (hi != null && !t(x + lx, y + ly)) col = hi;
      else if (lt != null && !t(x + lx * k, y + ly * k)) col = lt;
      else if (dk != null && !t(x - lx * k, y - ly * k)) col = dk;
      this.p(x, y, col);
    }
  };
  RP.done = function () { this.g.putImageData(this.im, 0, 0); return this.c; };
  function tile(c, img, x, y, W) { var w = img.width; x = R(x); x = ((x % w) + w) % w - w; for (; x < W; x += w) c.drawImage(img, x, R(y)); }

  /* ------------------------------------------------------------ shared builders */
  function skyBands(w, h, bands, seam) {   // solid bands, dithered seams (on purpose: the classic pixel sky)
    var r = new Ras(w, h), y = 0, n = bands.length; seam = seam || 3;
    for (var i = 0; i < n; i++) for (var row = 0; row < bands[i][1] && y < h; row++, y++) for (var x = 0; x < w; x++) {
      var col = bands[i][0]; if (i < n - 1 && row >= bands[i][1] - seam) { var lv = (row - (bands[i][1] - seam) + 1) / (seam + 1); if (by(lv, x, y)) col = bands[i + 1][0]; } r.p(x, y, col);
    }
    for (; y < h; y++) for (x = 0; x < w; x++) r.p(x, y, bands[n - 1][0]);
    return r;
  }
  function puffs(cx, base, w, h, seed) {   // a cumulus as circles, flat bottom
    var rr = rng(seed), n = Math.max(3, R(w / 9)), cs = [];
    for (var i = 0; i < n; i++) { var u = n === 1 ? 0.5 : i / (n - 1), rad = h * (0.35 + 0.65 * Math.sin(Math.PI * (0.1 + u * 0.8))) * (0.75 + rr() * 0.35); cs.push([cx - w / 2 + u * w, base - rad * 0.55, rad]); }
    for (i = 0; i < n - 2; i++) { var a = cs[1 + i]; cs.push([a[0] + (rr() - 0.5) * 6, a[1] - a[2] * 0.6, a[2] * (0.55 + rr() * 0.2)]); }
    return function (x, y) { if (y > base) return false; for (var k = 0; k < cs.length; k++) { var dx = x - cs[k][0], dy = y - cs[k][1]; if (dx * dx + dy * dy <= cs[k][2] * cs[k][2]) return true; } return false; };
  }
  function cloudStrip(w, h, list, cols, lx, ly, k) {   // list: [cx, base, width, height, seed]; wraps horizontally
    var r = new Ras(w, h);
    list.forEach(function (q) { [-w, 0, w].forEach(function (off) { var t = puffs(q[0] + off, q[1], q[2], q[3], q[4]); r.shape(q[0] + off - q[2] / 2 - q[3], q[1] - q[3] * 1.6 - 2, q[0] + off + q[2] / 2 + q[3], q[1], t, cols, lx, ly, k || 2); }); });
    return r.done();
  }
  function crestFrames(w, h, n, seed, F, cl, cd, len, rows) {   // tileable sea texture: short crest lines that grow and shrink (sprite-sheet frames)
    var out = [];
    for (var f = 0; f < F; f++) {
      var r = new Ras(w, h), rr = rng(seed);
      for (var i = 0; i < n; i++) {
        var x = Math.floor(rr() * w), y = rows ? rows[Math.floor(rr() * rows.length)] : 1 + Math.floor(rr() * (h - 2)), L = len[0] + rr() * (len[1] - len[0]), ph = rr();
        var k = 0.5 + 0.5 * Math.sin((f / F + ph) * Math.PI * 2), l = R(L * k); if (l < 1) continue;
        for (var j = 0; j < l; j++) r.p((x + j) % w, y, cl);
        if (cd) for (j = 1; j < l + 1; j++) r.p((x + j) % w, y + 1, cd);
      }
      out.push(r.done());
    }
    return out;
  }
  function puffSprite(rad, cols, lx, ly) { var s = R(rad * 2 + 4), r = new Ras(s, s), c = s / 2; r.shape(0, 0, s - 1, s - 1, function (x, y) { var dx = x - c + 0.5, dy = y - c + 0.5; return dx * dx + dy * dy <= rad * rad; }, cols, lx, ly, 2); return r.done(); }
  function flameFrames(w, h, F, seed, pal) {   // pal: [tip dark, red, orange, yellow, core]
    var out = [], rr = rng(seed), ph = [], i; for (i = 0; i < 6; i++) ph.push(rr() * 6.28);
    for (var f = 0; f < F; f++) {
      var r = new Ras(w, h), a = f / F * Math.PI * 2;
      for (var x = 0; x < w; x++) {
        var u = x / (w - 1), env = Math.sin(Math.PI * u), n = 0.55 + 0.25 * Math.sin(x * 0.55 + ph[0] + a * 2) + 0.2 * Math.sin(x * 1.3 + ph[1] - a * 3);
        var hh = R(h * env * n);
        for (var y = 0; y < hh; y++) { var q = y / Math.max(1, hh), col = q > 0.86 ? pal[0] : q > 0.62 ? pal[1] : q > 0.34 ? pal[2] : q > 0.14 ? pal[3] : pal[4]; if (env < 0.35 && q < 0.34) col = pal[2]; r.p(x, h - 1 - y, col); }
        if (hh > 4 && ((x * 7 + f * 3) % 11) === 0) r.p(x, h - 1 - hh - 2 - (f % 3), pal[1]);   // a loose spark
      }
      out.push(r.done());
    }
    return out;
  }
  function flagFrames(w, h, F, cols, mark) {   // waving flag, rows bent by a travelling sine; mark(r, x, y) draws the emblem
    var out = [];
    for (var f = 0; f < F; f++) {
      var r = new Ras(w + 2, h + 4), base = new Ras(w, h);
      base.rect(0, 0, w, h, cols[1]); if (mark) mark(base, w, h); base.done();
      for (var x = 0; x < w; x++) { var dy = R(Math.sin(x / w * 5 - f / F * Math.PI * 2) * 1.4 * (x / w)); var shade = Math.sin(x / w * 5 - f / F * Math.PI * 2 + 1.2) > 0.4; for (var y = 0; y < h; y++) { if (x > w - 3 && (y * 3 + x + f) % 5 === 0) continue; var o = (y * w + x); var v = base.d[o]; if (shade && v === cc(cols[1])) v = cc(cols[2]); r.d[(y + 2 + dy) * (w + 2) + x] = v; } }
      out.push(r.done());
    }
    return out;
  }
  function skull(r, w, h, col) { var cx = R(w / 2) - 2, cy = R(h / 2) - 2; r.rect(cx, cy, 5, 3, col); r.rect(cx + 1, cy + 3, 3, 1, col); r.p(cx + 1, cy + 1, '#000000'); r.p(cx + 3, cy + 1, '#000000'); r.line(cx - 2, cy + 5, cx + 6, cy + 1, col); r.line(cx - 2, cy + 1, cx + 6, cy + 5, col); }

  /* ------------------------------------------------------------ the enemy ship: hull + masts + rigging in one image, sails and flag as frames */
  /* The raider lies a few metres off, grappled: the WHOLE ship is in view (bow toward the duel, stern castle right).
     Image local y = world y + 8: main rail top local 78 (world 70), forecastle 72, castle 64, waterline 96 (world 88). */
  var SW = 174, SH = 100, SHR = 78, FOC = 72, CAS = 64, WL = 96, MASTS = [46, 94, 148], MTOP = [16, 10, 26];
  function shipX(y) { return 14 + 16 * Math.pow(clamp((y - FOC) / (WL - FOC), 0, 1), 1.4); }   // the bow stem
  function sternX(y) { return 170 - 6 * clamp((y - CAS) / (WL - CAS), 0, 1); }
  function shipHull(st) {
    var r = new Ras(SW, SH), p = st.hull, i, x, y;
    var tH = function (xx, yy) { if (yy > WL || xx < shipX(yy) || xx > sternX(yy)) return false; if (yy >= SHR) return true; if (yy >= FOC && xx <= 54) return true; return yy >= CAS && xx >= 126; };
    // standing rigging first: shrouds with ratlines, stays, the bowsprit
    MASTS.forEach(function (mx, k) { var tp = MTOP[k] + 4, base = k === 2 ? CAS : k === 0 ? FOC : SHR;
      r.line(mx, tp, mx - 16, base - 1, st.rope); r.line(mx, tp, mx - 11, base - 1, st.rope); r.line(mx, tp, mx + 13, base - 1, st.rope);
      for (y = tp + 8; y < base - 2; y += 4) { var u = (y - tp) / (base - 1 - tp); r.line(R(mx - 16 * u), y, R(mx - 11 * u), y, st.rope, 0.75); } });
    r.line(MASTS[0], MTOP[0], 2, 58, st.rope); r.line(MASTS[1], MTOP[1], MASTS[0], MTOP[0] + 10, st.rope); r.line(MASTS[2], MTOP[2], MASTS[1], MTOP[1] + 14, st.rope); r.line(MASTS[0], MTOP[0] + 20, 10, 62, st.rope);
    for (i = -1; i <= 1; i++) r.line(20, FOC + 1 + i, 0, 57 + i, i === -1 ? p[3] : i === 0 ? p[2] : p[0]);
    // masts and yards
    MASTS.forEach(function (mx, k) { var tp = MTOP[k], base = k === 2 ? CAS : k === 0 ? FOC : SHR;
      r.rect(mx - 2, tp, 4, base - tp, p[0]); r.rect(mx - 1, tp, 2, base - tp, p[2]); r.rect(mx - 1, tp, 1, base - tp, p[3]); r.rect(mx - 3, tp - 1, 6, 2, p[0]);
      for (y = tp + 9; y < base; y += 10) r.rect(mx - 2, y, 4, 1, p[0]);
      if (k < 2) { var w1 = k ? 22 : 19, w2 = k ? 27 : 23, y1 = tp + 6, y2 = tp + 32; r.rect(mx - w1, y1, w1 * 2 + 1, 2, p[0]); r.rect(mx - w1 + 1, y1, w1 * 2 - 1, 1, p[2]); r.rect(mx - w2, y2, w2 * 2 + 1, 2, p[0]); r.rect(mx - w2 + 1, y2, w2 * 2 - 1, 1, p[2]); }
      else { r.line(mx, tp + 6, mx + 22, tp + 2, p[0]); r.line(mx, tp + 30, mx + 24, tp + 32, p[0]); }   // the mizzen's gaff and boom
    });
    // hull with shading toward the light
    r.shape(0, CAS - 1, SW - 1, WL, tH, [p[0], p[1], p[2], p[3], p[4]], st.lx, st.ly === undefined ? -1 : st.ly, 2);
    for (y = FOC + 3; y < WL; y += 3) for (x = 0; x < SW; x++) if (tH(x, y) && tH(x, y - 1) && tH(x, y + 1) && tH(x - 1, y) && tH(x + 1, y)) r.p(x, y, p[1]);
    for (i = 0; i < 40; i++) { x = 20 + ((i * 53) % (SW - 24)); y = FOC + 4 + ((i * 7) % 8) * 3; if (tH(x, y) && tH(x, y + 2) && tH(x - 1, y) && tH(x + 1, y)) r.rect(x, y, 1, 2, p[0]); }
    // trims: rail caps, wales, the step to the forecastle and castle
    for (x = 0; x < SW; x++) for (y = CAS; y <= WL; y++) if (tH(x, y) && !tH(x, y - 1) && tH(x - 1, y) && tH(x + 1, y)) r.p(x, y, st.trim[1]);
    for (x = 0; x < SW; x++) { [SHR + 3, WL - 6].forEach(function (wy) { if (tH(x - 1, wy) && tH(x + 1, wy)) { r.p(x, wy, st.trim[1]); r.p(x, wy + 1, st.trim[0]); } }); }
    if (st.band) for (x = 0; x < SW; x++) for (y = SHR + 5; y < SHR + 7; y++) if (tH(x - 1, y) && tH(x + 1, y)) r.p(x, y, y === SHR + 5 ? st.band[1] : st.band[0]);
    // rail posts and rope rails above the decks
    for (x = 58; x < 124; x += 6) { r.rect(x, SHR - 3, 1, 3, p[0]); } r.rect(54, SHR - 4, 72, 1, p[0]);
    for (x = 20; x < 54; x += 6) r.rect(x, FOC - 3, 1, 3, p[0]); r.rect(18, FOC - 4, 36, 1, p[0]);
    for (x = 128; x < 168; x += 5) r.rect(x, CAS - 3, 1, 3, p[0]); r.rect(126, CAS - 4, 44, 1, p[0]);
    // gunports with muzzles out; stern windows (lit); a stern lantern bracket
    for (x = 30; x < 160; x += 17) { if (x > 122 && x < 132) continue; r.rect(x - 1, WL - 13, 7, 6, p[0]); r.rect(x, WL - 12, 5, 4, st.port || '#000000'); r.rect(x, WL - 14, 5, 1, st.trim[1]); r.rect(x + 1, WL - 11, 3, 2, st.iron[1]); r.p(x + 1, WL - 11, st.iron[2]); }
    for (i = 0; i < 4; i++) { x = 133 + i * 8; r.rect(x - 1, CAS + 3, 6, 6, p[0]); r.rect(x, CAS + 4, 4, 4, st.win[0]); r.rect(x, CAS + 4, 4, 1, st.win[1]); r.rect(x + 2, CAS + 4, 1, 4, p[0]); }
    r.rect(169, CAS - 10, 1, 6, p[0]); r.rect(169, CAS - 10, 4, 1, p[0]);
    // the figurehead at the stem
    var fx = 18, fy = FOC + 1; r.rect(fx - 6, fy - 3, 6, 6, p[0]); r.rect(fx - 5, fy - 2, 4, 4, st.trim[0]); r.rect(fx - 5, fy - 2, 4, 1, st.trim[1]); r.p(fx - 4, fy - 1, p[0]); r.p(fx - 2, fy - 1, p[0]);
    if (st.extra) st.extra(r, tH);
    return r.done();
  }
  function sailFrames(st, mx, F, W0, H0, top, seed) {   // a square sail hanging from a yard, bellying in the wind; holes and rags by style
    var out = [], sc = st.sail;
    for (var f = 0; f < F; f++) {
      var b = [2, 3, 4, 3][f % 4], r = new Ras(W0 + 6, H0 + 6), rr = rng((st.seed || 5) + (seed || 0));
      var holes = []; for (var i = 0; i < (st.holes || 0); i++) holes.push([5 + rr() * (W0 - 4), 4 + rr() * (H0 - 8), 1.2 + rr() * 2]);
      var t = function (x, y) {
        var u = (x - 3) / W0; if (u < 0 || u > 1) return false;
        var yb = H0 - 4 + R(b * Math.sin(Math.PI * u));
        if (st.rag) yb -= Math.abs(R(Math.sin(x * 1.7 + 0.5 + (seed || 0)) * 2 + Math.sin(x * 0.53) * 3)) * st.rag;
        if (y < 1 || y > yb) return false;
        var xl = 3 + R(y * 0.08), xr = 3 + W0 - R(y * 0.08) + R(b * 0.4 * Math.sin(Math.PI * y / H0));
        if (x < xl || x > xr) return false;
        for (var k = 0; k < holes.length; k++) { var dx = x - holes[k][0], dy = y - holes[k][1]; if (dx * dx + dy * dy < holes[k][2] * holes[k][2]) return false; }
        return true;
      };
      for (var y = 0; y < H0 + 6; y++) for (var x = 0; x < W0 + 6; x++) {   // cloth: shaded across its width (lit side, body, shade side), seams, a darker belly
        if (!t(x, y)) continue; var u2 = (x - 3) / W0, s = st.lx > 0 ? u2 : st.lx < 0 ? 1 - u2 : 0.6 - Math.abs(u2 - 0.5), col;
        var lv = 0.3 + 0.7 * s - 0.2 * Math.max(0, (y - H0 * 0.55) / (H0 * 0.45));
        col = lv > 0.78 ? sc[3] : lv > 0.64 ? (by((lv - 0.64) / 0.14, x, y) ? sc[3] : sc[2]) : lv > 0.42 ? sc[2] : lv > 0.3 ? (by((lv - 0.3) / 0.12, x, y) ? sc[2] : sc[1]) : sc[1];
        if (sc[0] != null && (!t(x - 1, y) || !t(x + 1, y) || !t(x, y + 1))) col = sc[0];
        else if (!t(x, y - 1) && sc[4]) col = sc[4];
        r.p(x, y, col);
      }
      for (x = 9; x < W0; x += 7) for (y = 2; y < H0; y++) if (t(x, y) && t(x, y + 1) && t(x - 1, y) && t(x + 1, y)) r.p(x, y, sc[1]);
      if (st.mark && seed === 1) st.mark(r, 3 + W0 / 2, R(H0 / 2), f);
      if (st.ghost) { for (var q = 0; q < r.d.length; q++) { var px = q % (W0 + 6), py = (q / (W0 + 6)) | 0; if ((r.d[q] >>> 24) && !by(0.75, px, py)) r.d[q] = 0; } }
      out.push(r.done());
    }
    return { frames: out, x: mx - 3 - W0 / 2, y: top };
  }
  function jibFrames(st, F) {   // the triangular headsail from the foremast to the bowsprit
    var out = [], sc = st.sail;
    for (var f = 0; f < F; f++) { var r = new Ras(50, 60), b = [1, 2, 3, 2][f % 4], A = [44, MTOP[0] + 3], B = [3, 57], C = [36, 66 - 4];
      var t = function (x, y) { var d1 = (x - B[0]) * (A[1] - B[1]) - (A[0] - B[0]) * (y - B[1]), d2 = (x - C[0]) * (B[1] - C[1]) - (B[0] - C[0]) * (y - C[1]), d3 = (x - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y - A[1]); var bulge = b * Math.sin(Math.PI * clamp((y - A[1]) / (B[1] - A[1]), 0, 1)); return !((d1 < -bulge * 40 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
      r.shape(0, 0, 49, 59, t, [sc[0], sc[1], sc[2], sc[3], sc[4]], st.lx || -1, -1, 2);
      if (st.ghost) for (var q = 0; q < r.d.length; q++) if ((r.d[q] >>> 24) && !by(0.75, q % 50, (q / 50) | 0)) r.d[q] = 0;
      out.push(r.done()); }
    return out;
  }
  function rigShip(st, L, F) {   // every sail of the ship as frame sets, in draw order
    L.ship = shipHull(st);
    L.sails = [sailFrames(st, MASTS[0], F, 36, 22, MTOP[0] + 7, 2), sailFrames(st, MASTS[0], F, 44, 24, MTOP[0] + 33, 3), sailFrames(st, MASTS[1], F, 42, 24, MTOP[1] + 7, 4), sailFrames(st, MASTS[1], F, 52, 30, MTOP[1] + 33, 1)];
    L.jib = jibFrames(st, F);
    var sp = new Ras(28, 34), tS = function (x, y) { return x >= 3 && y >= 3 + (x - 3) * 0.18 && y <= 30 && x <= 25 - R((30 - y) * 0.05); }; sp.shape(0, 0, 27, 33, tS, [st.sail[0], st.sail[1], st.sail[2], st.sail[3], st.sail[4]], -1, -1, 2);
    if (st.ghost) for (var q = 0; q < sp.d.length; q++) if ((sp.d[q] >>> 24) && !by(0.75, q % 28, (q / 28) | 0)) sp.d[q] = 0;
    L.spanker = sp.done();
    L.foam = []; for (var f = 0; f < 4; f++) { var fr = new Ras(SW + 8, 4); for (var x = 0; x < SW + 8; x++) { var on = ((x + f * 3) % 9) < 6; if (on) fr.p(x, 1, st.foam ? st.foam[1] : '#FFFFFF'); if ((x + f * 2) % 5 === 0) fr.p(x, 2, st.foam ? st.foam[0] : '#C8E0E8'); if (x < 20 && (x + f) % 3 === 0) fr.p(x, 0, st.foam ? st.foam[1] : '#FFFFFF'); } L.foam.push(fr.done()); }
    return L;
  }
  function drawShip(c, L, shx, shy, t, rate, lit) {   // sails swap frames at their own rate (cloth), the hull bobs with the swell
    var S = lit ? L.lit : L;
    c.drawImage(S.ship, shx, shy);
    c.drawImage(S.spanker, shx + MASTS[2] + 1, shy + MTOP[2] + 4);
    S.sails.forEach(function (s, k) { c.drawImage(s.frames[Math.floor(t / rate + k) % s.frames.length], shx + s.x, shy + s.y); });
    c.drawImage(S.jib[Math.floor(t / rate + 1) % S.jib.length], shx, shy);
    c.fillStyle = '#000'; c.drawImage(L.flag[Math.floor(t / (rate * 0.5)) % L.flag.length], shx + MASTS[0] + 1, shy + MTOP[0] - 6);
    c.drawImage(L.foam[Math.floor(t / 200) % 4], shx - 4, shy + WL - 1);
  }
  function grapples(c, L, shx, shy, col, hi) {   // taut lines and a plank across the gap: our cap rail (world 95) up to their rail
    var W = G.W, ry = 95, pts = [[shx + 66, shy + SHR - 1, G.qx0 - 24], [shx + 104, shy + SHR - 1, G.qx0 + 10], [shx + 150, shy + CAS - 1, W - 6]];
    pts.forEach(function (p) { line1(c, p[0], p[1] + 1, p[2], ry + 1, col); line1(c, p[0], p[1], p[2], ry, hi); c.fillStyle = hi; c.fillRect(R(p[2]) - 1, ry - 1, 3, 1); c.fillRect(R(p[2]) - 1, ry - 2, 1, 1); c.fillRect(R(p[2]) + 1, ry - 2, 1, 1); });
    var px0 = G.qx1 + 12, py0 = shy + SHR - 1, px1 = G.qx1 - 4;   // the plank
    for (var k = 0; k < 3; k++) line1(c, px0, py0 + k, px1, ry + k - 1, k === 0 ? hi : col);
  }
  function line1(c, x0, y0, x1, y1, col) { c.fillStyle = col; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (var i = 0; i <= n; i++) c.fillRect(R(x0 + (x1 - x0) * i / n), R(y0 + (y1 - y0) * i / n), 1, 1); }

  /* ------------------------------------------------------------ OUR ship: deck (with the far bulwark), mast + sail frames, the front rail */
  function deckImage(W, d) {   // y 90..144 of the world (local 0 = world 90)
    var r = new Ras(W, 54), x, y, i, rr = rng(31);
    var CAP = 5, BW0 = 9, WW = 19, DK = 21;   // cap rail top local 5 (world 95), bulwark 9..18, waterway 19..20, deck from 21 (world 111)
    // bulwark inner face: two wide planks
    for (y = BW0; y < WW; y++) for (x = 0; x < W; x++) { var row = y - BW0, col = row === 0 || row === 5 ? d.bw[2] : row === 4 || row === 9 ? d.bw[0] : d.bw[1]; r.p(x, y, col); }
    for (i = 0; i < 26; i++) { x = (i * 61 + 7) % W; r.rect(x, BW0 + (i & 1) * 5, 1, 4, d.bw[0]); }
    // frames (stanchions) and timberheads rising above the cap
    for (x = 8; x < W; x += 28) { r.rect(x, CAP - 3, 4, WW - CAP + 3, d.ink); r.rect(x + 1, CAP - 2, 2, WW - CAP + 1, d.bw[1]); r.rect(x + 1, CAP - 2, 1, WW - CAP + 1, d.bw[2]); r.rect(x + 1, CAP - 3, 2, 1, d.cap[2]); }
    // cap rail
    r.rect(0, CAP, W, 3, d.cap[1]); r.rect(0, CAP, W, 1, d.cap[2]); r.rect(0, CAP + 3, W, 1, d.ink);
    for (x = 8; x < W; x += 28) { r.rect(x, CAP - 3, 4, 3, d.ink); r.rect(x + 1, CAP - 2, 2, 2, d.cap[1]); r.rect(x + 1, CAP - 2, 2, 1, d.cap[2]); }
    // pin rail with belaying pins and coiled lines (some sections)
    for (x = 0; x < W; x += 1) if ((x % 84) < 34 && (x % 84) > 2) { r.p(x, BW0 + 2, d.ink); r.p(x, BW0 + 3, d.bw[2]); }
    for (x = 4; x < W; x += 5) if ((x % 84) < 34 && (x % 84) > 3) { r.rect(x, BW0, 1, 2, d.pin); r.p(x, BW0 + 4, d.pin); }
    for (x = 10; x < W; x += 84) for (i = 0; i < 2; i++) { var cx = x + 6 + i * 13; for (var a = 0; a < 24; a++) { var an = a / 24 * Math.PI * 2; r.p(cx + R(Math.cos(an) * 3), BW0 + 7 + R(Math.sin(an) * 3.5), a % 6 < 3 ? d.rope[0] : d.rope[1]); } r.line(cx, BW0 + 4, cx, BW0 + 5, d.rope[1]); }
    // waterway: the deep shadow where deck meets bulwark, scuppers
    r.rect(0, WW, W, 2, d.ink); for (x = 18; x < W; x += 40) r.rect(x, WW - 2, 4, 2, d.ink);
    // deck planks: rows widen toward the viewer; butt joints staggered; treenails; wear
    var rows = [3, 3, 3, 4, 4, 4, 5, 5, 5, 6], yy = DK;
    rows.forEach(function (rh, k) {
      var j0 = Math.floor(rr() * 60), seg = 0;
      for (x = 0; x < W; x++) { if ((x + j0) % (46 + (k % 3) * 9) === 0) seg++; var tone = ((seg * 7 + k * 3) % 5 === 0) ? d.dk[0] : ((seg * 3 + k) % 4 === 0) ? d.dk[2] : d.dk[1];
        for (y = 0; y < rh && yy + y < 54; y++) r.p(x, yy + y, y === 0 ? d.seam : y === 1 && d.edge ? d.edge : tone);
        if ((x + j0) % (46 + (k % 3) * 9) === 0) { for (y = 1; y < rh; y++) r.p(x, yy + y, d.seam); r.p(x + 2, yy + 1 + (rh > 3 ? 1 : 0), d.seam); r.p(x - 3, yy + 1 + (rh > 3 ? 1 : 0), d.seam); } }
      yy += rh;
    });
    for (i = 0; i < 90; i++) { x = Math.floor(rr() * W); y = DK + 2 + Math.floor(rr() * 30); if (r.has(x, y)) r.rect(x, y, 2 + Math.floor(rr() * 5), 1, d.wear || d.dk[2], 0.5); }
    if (d.extra) d.extra(r, W, DK);
    return r.done();
  }
  function cannon(r, x, y, d, flip) {   // a deck gun on its carriage, side view, muzzle toward the far rail
    var s = flip ? -1 : 1, t = function (px, py) { var u = (px - x) * s; return (u >= 0 && u <= 17 && py >= y - 3 + R(u * 0.06) && py <= y + 2 - R(u * 0.06)) || ((px - (x - 2 * s)) * (px - (x - 2 * s)) + (py - y) * (py - y) <= 5); };
    r.shape(x - 6, y - 6, x + 20, y + 4, function (px, py) { return t(flip ? 2 * x - px : px, py); }, [d.ink, d.iron[0], d.iron[1], d.iron[2]], 0, -1, 1);
    r.rect(x - 4, y + 2, 16, 4, d.ink); r.rect(x - 3, y + 3, 14, 2, d.bw[1]); r.rect(x - 3, y + 3, 14, 1, d.bw[2]);
    r.disc(x - 1, y + 6, 2, d.ink); r.disc(x + 9, y + 6, 2, d.ink); r.p(x - 1, y + 6, d.bw[2]); r.p(x + 9, y + 6, d.bw[2]);
  }
  function mastImage(d) {   // our main mast left of the hero: ratline ladder down to the far rail, a yard with the sail furled on it
    var r = new Ras(80, 132), mx = 40, y;
    for (var k = 0; k < 3; k++) r.line(mx - 1, 0, 2 + k * 7, 96, d.rope[1]);
    r.line(mx + 2, 0, 78, 30, d.rope[1]);
    for (y = 8; y < 95; y += 5) { var u = y / 96; r.line(R(mx - 1 - (mx - 3) * u), y, R(mx - 1 - (mx - 17) * u), y, d.rope[0], 0.75); }
    r.rect(mx - 4, 0, 9, 124, d.ink); r.rect(mx - 3, 0, 7, 124, d.mast[0]); r.rect(mx - 2, 0, 4, 124, d.mast[1]); r.rect(mx - 1, 0, 1, 124, d.mast[2]);
    for (y = 4; y < 124; y += 13) { r.rect(mx - 4, y, 9, 2, d.ink); r.rect(mx - 3, y, 7, 1, d.iron[1]); }
    r.rect(mx - 6, 118, 13, 6, d.ink); r.rect(mx - 5, 119, 11, 4, d.bw[1]); r.rect(mx - 5, 119, 11, 1, d.cap[2]);
    var YY = 30; r.rect(mx - 38, YY, 77, 4, d.ink); r.rect(mx - 37, YY + 1, 75, 2, d.mast[0]); r.rect(mx - 37, YY + 1, 75, 1, d.mast[2]);
    for (var x = mx - 36; x <= mx + 36; x++) { if (Math.abs(x - mx) < 5) continue; var e = Math.abs(x - mx) > 32 ? 2 : Math.abs(x - mx) > 29 ? 1 : 0, bh = 4 - e;
      for (y = 0; y < bh; y++) r.p(x, YY - bh + y + 1, y === 0 ? d.ink : y === 1 ? d.furl[2] : y === bh - 1 ? d.furl[0] === d.ink ? d.mast[0] : d.furl[0] : d.furl[1]); if (bh === 4 && ((x * 3) % 11) === 0) r.p(x, YY - 1, d.furl[2]); }
    for (x = mx - 32; x <= mx + 32; x += 8) if (Math.abs(x - mx) > 6) { r.rect(x, YY - 3, 2, 4, d.rope[0]); r.p(x, YY - 3, d.rope[1]); }   // gaskets wrap the roll
    r.rect(mx - 38, YY, 77, 4, d.ink); r.rect(mx - 37, YY + 1, 75, 2, d.mast[0]); r.rect(mx - 37, YY + 1, 75, 1, d.mast[2]);
    for (x = mx - 36; x <= mx + 36; x += 12) r.line(x, YY + 4, x + 3, YY + 8, d.rope[0]);   // footropes
    return r.done();
  }
  function longShadow(len, col, dir) {   // golden hour: a long flat shadow on the deck, away from the sun; solid, with a dithered tip
    var r = new Ras(len + 2, 5);
    for (var x = 0; x < len; x++) { var u = x / len, hh = u < 0.15 ? 4 : u < 0.6 ? 3 : 2, y0 = R(u * 1.5); for (var y = 0; y < hh; y++) { if (u > 0.8 && !by(0.5, x, y)) continue; r.p(dir > 0 ? x : len - 1 - x, y0 + y - (u < 0.15 ? 1 : 0) + 1, col); } }
    return r.done();
  }
  function slantShadow(k, len, col) {   // golden hour: a long shadow from the feet toward the viewer, leaning away from the sun
    var w = 40, r = new Ras(w + 8, len + 2);
    for (var y = 0; y < len; y++) { var u = y / len, hw = R(6 - 3 * u), cx = 24 + k * y * 0.9; for (var x = -hw; x <= hw; x++) if (by(u > 0.6 ? 0.5 : 0.75, R(cx + x), y)) r.p(cx + x, y, col); }
    return r.done();
  }
  function frontRail(W, d) {   // the near bulwark at the bottom of the screen: the closest layer
    var w = W + 72, r = new Ras(w, 16), x;
    r.rect(0, 7, w, 9, d.ink); r.rect(0, 8, w, 3, d.front[1]); r.rect(0, 8, w, 1, d.front[2]); r.rect(0, 11, w, 5, d.front[0]);
    for (x = 0; x < w; x += 36) { r.rect(x, 0, 8, 16, d.ink); r.rect(x + 1, 1, 6, 15, d.front[1]); r.rect(x + 1, 1, 1, 15, d.front[2]); r.rect(x + 1, 1, 6, 1, d.front[2]); r.rect(x + 6, 2, 1, 14, d.front[0]); }
    for (x = 18; x < w; x += 72) { r.rect(x, 12, 3, 2, d.ink); r.p(x + 1, 12, d.front[2]); }
    return r.done();
  }
  function shadowSprite(len, h, col, lv, dir) {   // a cast shadow on the deck: dithered (see-through on purpose), tapering away from the light
    var r = new Ras(len + 4, h + 2);
    for (var x = 0; x < len; x++) { var u = x / len, hh = Math.max(1, R(h * (1 - u * 0.65))); for (var y = 0; y < hh; y++) if (by(u > 0.7 ? lv * 0.66 : lv, x, y)) r.p(dir > 0 ? x : len - 1 - x, y + R((h - hh) / 2), col); }
    return r.done();
  }
  function glowSprite(rx, ry, col, lv, seed) {   // a light patch: a flat core with a two-step dithered rim (no soft gradient)
    var r = new Ras(rx * 2 + 1, ry * 2 + 1);
    for (var y = -ry; y <= ry; y++) for (var x = -rx; x <= rx; x++) { var q = Math.sqrt((x * x) / (rx * rx) + (y * y) / (ry * ry)); if (q > 1) continue; if (q < 0.62 || (q < 0.82 && by(0.5, x + rx + (seed || 0), y + ry)) || by(0.25, x + rx + (seed || 0), y + ry)) r.p(x + rx, y + ry, col); }
    return r.done();
  }
  function lanternSprite(col, dark) {   // 7 x 11: cap, glass, flame
    var r = new Ras(7, 11); r.rect(1, 0, 5, 2, dark); r.rect(0, 2, 7, 8, dark); r.rect(1, 3, 5, 6, col[0]); r.rect(2, 4, 3, 4, col[1]); r.rect(3, 5, 1, 2, col[2]); r.rect(1, 10, 5, 1, dark); r.rect(3, 3, 1, 6, dark); return r.done();
  }
  function gullFrames(col, dk) { var A = ['.d.....d.', '..d...d..', '...ddd...'], B = ['.........', 'dd.ddd.dd', '...d.d...'], out = []; [A, B].forEach(function (m) { var r = new Ras(9, 3); m.forEach(function (row, y) { for (var x = 0; x < 9; x++) if (row[x] === 'd') r.p(x, y, y === 2 && m === A ? dk : col); }); out.push(r.done()); }); return out; }
  function boltSprite(seed, h, cols) { var r = new Ras(40, h), rr = rng(seed), x = 20, y = 0; function seg(x0, y0, len, w) { var xx = x0; for (var yy = y0; yy < Math.min(h, y0 + len); yy++) { if (rr() < 0.35) xx += rr() < 0.5 ? -1 : 1; if (rr() < 0.06) xx += rr() < 0.5 ? -3 : 3; r.p(xx - 1, yy, cols[1]); r.p(xx + 1, yy, cols[1]); r.p(xx, yy, cols[0]); if (w && rr() < 0.04) seg(xx, yy, 10 + rr() * 16, 0); } } seg(x, y, h, 1); return r.done(); }

  /* ------------------------------------------------------------ THE FOUR DIRECTIONS */
  var G = null;   // geometry from the toy: { W, H, HZ, RAILY, GY, x0, y0, HX, FX }
  var DIRS = [];

  /* 1. GOLDEN HOUR: the sun sets right between the two fighters; long shadows run toward us; the raider alongside is burning. */
  DIRS.push({
    key: 'gold', name: 'GOLDEN HOUR', icon: ['oooooooooooo', 'oooooooooooo', 'ooooyyyyoooo', 'oooyYYYYyooo', 'ppppppppppss', 'ooooyyyyoorr', 'ppppppppprRr', 'pppppppprRYr', 'ssssssssssss'],
    ic: { o: '#F59A4A', y: '#FFD36A', Y: '#FFF1B8', p: '#7A2E5E', s: '#2E1A45', r: '#E8402C', R: '#FFA83A' },
    build: function () {
      var W = G.W, L = {}, i, f;
      var ink = '#1A0E1C';
      var sky = skyBands(W, 92, [['#2B1B4A', 12], ['#3E2052', 10], ['#5A2558', 10], ['#7A2E5E', 10], ['#A33E5C', 10], ['#CF5A50', 10], ['#EE8446', 10], ['#F9AE52', 8], ['#FFCF6A', 12]], 3);
      var sx = G.sunX, sy = 80;   // sky image local y = world + 6: the sun's centre sits 2 px under the horizon
      for (var rr = 34; rr > 16; rr -= 6) sky.disc(sx, sy, rr, '#FFCF6A', rr > 28 ? 0.25 : rr > 22 ? 0.5 : 0.75);
      sky.disc(sx, sy, 16, '#FFD36A'); sky.disc(sx, sy - 1, 14, '#FFF1B8');
      for (i = 0; i < 4; i++) sky.rect(sx - 17, sy - 8 + i * 3, 35, 1 + (i > 1 ? 1 : 0), '#FFD36A');
      var rs = rng(3); for (i = 0; i < 18; i++) sky.p(Math.floor(rs() * W), Math.floor(rs() * 20), '#8A6AA8');
      L.sky = sky.done();
      L.clouds = cloudStrip(W * 2, 70, [[W * 0.2, 30, 70, 5, 1], [W * 0.75, 22, 90, 6, 2], [W * 1.3, 36, 60, 4, 3], [W * 1.7, 18, 80, 6, 4], [W * 0.5, 50, 50, 3, 5], [W * 1.05, 54, 64, 3, 6]], ['#3E2052', '#5A2558', '#7A2E5E', '#E2694A', '#FFB060'], 0, 1, 1);
      var land = new Ras(W, 20), a0 = 0, a1 = R(W * 0.3); land.shape(0, 0, W - 1, 19, function (x, y) { var u = (x - a0) / (a1 - a0); if (u < 0 || u > 1) return false; return y >= 19 - R(9 * Math.sin(Math.PI * Math.pow(u, 0.8)) + (u > 0.55 && u < 0.7 ? 3 : 0)); }, [null, '#3A1E48', '#4A2350', '#6A2C5A', '#B5425A'], 1, -1, 1);
      var lhx = R(W * 0.18); land.rect(lhx, 5, 2, 7, '#3A1E48'); land.p(lhx, 4, '#FFF1B8'); land.p(lhx + 1, 4, '#FFD36A'); L.land = land.done();
      L.sea = skyBands(W, 30, [['#C8607A', 1], ['#9A4466', 3], ['#7A3460', 5], ['#5A2858', 8], ['#3E1E4E', 13]], 2).done();
      L.crestFar = crestFrames(96, 8, 18, 11, 4, '#C2607A', null, [2, 6]);
      L.crestNear = crestFrames(128, 14, 16, 12, 4, '#A04E70', '#2A1438', [4, 11]);
      L.glit = []; for (f = 0; f < 4; f++) { var gr = new Ras(60, 24), r2 = rng(40 + f); for (i = 0; i < 46; i++) { var yy = Math.floor(r2() * 24), wdt = 18 + yy * 0.6, x = 30 + R((r2() - 0.5) * wdt), l = 1 + Math.floor(r2() * (6 - yy / 6)); gr.rect(x, yy, Math.max(1, l), 1, yy < 6 || r2() < 0.35 ? '#FFF1B8' : '#FFB060'); } L.glit.push(gr.done()); }
      // the raider: backlit by the sun (dark face, hot rim on every top edge), burning at the bow
      var st = { lx: 0, ly: -1, hull: [ink, '#1E1020', '#2A1626', '#4A2232', '#E2694A'], trim: ['#2A1626', '#C0603A'], rope: '#1A0E1C', furl: ['#1A0E1C', '#3A2230', '#C0603A'], port: '#0E080E', iron: ['#0E080E', '#2A2030', '#E2694A'], bone: ['#C8A890', '#FFE0B0'],
        sail: [ink, '#3A2230', '#5A2E3A', '#8A4A48', '#E2694A'], holes: 3, rag: 0.5, seed: 7, win: ['#FFB03C', '#FFF0A0'], foam: ['#A04E70', '#FFB060'] };
      rigShip(st, L, 4);
      L.flag = flagFrames(14, 9, 4, [ink, '#1A1014', '#2E2228'], function (r, w, h) { skull(r, w, h, '#EFE4C8'); });
      L.fire = flameFrames(40, 24, 8, 3, ['#7A1622', '#C8261A', '#F0602A', '#FFA83A', '#FFE8A0']);
      L.fireS = flameFrames(18, 14, 8, 9, ['#7A1622', '#C8261A', '#F0602A', '#FFA83A', '#FFE8A0']);
      L.smoke = [5, 8, 11, 14].map(function (rad) { return puffSprite(rad, [null, '#2A1A2E', '#3E2A42', '#5A3A4E', '#A8564E'], -1, 1); });
      L.hullFire = [glowSprite(22, 8, '#6A2A2A', 0, 0), glowSprite(21, 7, '#6A2A2A', 0, 1)];
      L.deckFire = [glowSprite(40, 6, '#9A5A34', 0, 0), glowSprite(38, 6, '#9A5A34', 0, 1)];
      L.gulls = gullFrames('#2A1430', '#2A1430');
      var d = { ink: ink, bw: ['#3A2018', '#4A2A1E', '#5E3824'], cap: ['#4A2A1E', '#8A5632', '#FFB868'], pin: '#E8C898', rope: ['#6A4A30', '#A88050'], seam: '#2E1A16', edge: '#C8844C', dk: ['#6A4028', '#7A4A2C', '#865230'], wear: '#A86E40',
        front: ['#1E1018', '#3A2018', '#E8A060'], mast: ['#3A2018', '#5A3420', '#E8904A'], iron: ['#2A2030', '#4A4050', '#8A7A88'], furl: [ink, '#8A6A58', '#E8C090'],
        extra: function (r, W2, DK) { cannon(r, R(W2 * 0.04), DK - 4, this, false); } };
      L.deck = deckImage(W, d); L.mast = mastImage(d); L.front = frontRail(W, d);
      L.lantern = lanternSprite(['#FF8A2C', '#FFD06A', '#FFF4C8'], ink); L.lanternGlow = null;
      L.shadowsL = [36, 48, 60].map(function (n) { return longShadow(n, '#4A2620', -1); }); L.shadowsR = [36, 48, 60].map(function (n) { return longShadow(n, '#4A2620', 1); }); L.shadowAir = shadowSprite(14, 2, '#2A1218', 0.5, 1);
      L.d = d; return L;
    },
    back: function (c, L, ox, oy, t, sw) {
      var W = G.W, HZ = G.HZ, es = G.es, eb = R(Math.sin(t / 1100 + 1) * 1.2), i;
      c.drawImage(L.sky, ox, oy + sw - 6);
      tile(c, L.clouds, ox - t * 0.003, oy + sw - 6, W);
      var gf = Math.floor(t / 600) % 2; c.drawImage(L.gulls[gf], R(G.sunX - 30 + Math.sin(t / 4000) * 20) + ox, R(36 + Math.sin(t / 900) * 2) + oy + sw); c.drawImage(L.gulls[1 - gf], R(G.sunX - 18 + Math.sin(t / 4300) * 18) + ox, R(42 + Math.sin(t / 700) * 2) + oy + sw);
      c.drawImage(L.land, ox, HZ - 19 + oy + sw);
      c.drawImage(L.sea, ox, HZ + oy + sw);
      c.drawImage(L.glit[Math.floor(t / 160) % 4], G.sunX - 30 + ox, HZ + 1 + oy + sw);
      var cf = Math.floor(t / 220) % 4; tile(c, L.crestFar[cf], ox - t * 0.004, HZ + 2 + oy + sw, W); tile(c, L.crestNear[(cf + 2) % 4], ox - t * 0.009, HZ + 10 + oy + sw, W);
      var ink = '#1A0E1C', shx = es + ox, shy = -8 + oy + sw + eb, N = 18, sx0 = shx + 30;
      for (i = N - 1; i >= 0; i--) { var a = ((t / 9000) + i / N) % 1, k = Math.min(3, Math.floor(a * 4.4)), img = L.smoke[k]; c.drawImage(img, R(sx0 - a * 80 + Math.sin(a * 9 + i) * 5 - img.width / 2), R(shy + FOC - 14 - a * 80 - img.height / 2)); }
      drawShip(c, L, shx, shy, t, 260, false);
      var ff = Math.floor(t / 80);
      c.drawImage(L.fire[ff % 8], shx + 14, shy + FOC - 22); c.drawImage(L.fireS[(ff + 3) % 8], shx + 40, shy + FOC - 13);
      c.drawImage(L.fireS[(ff + 5) % 8], shx + MASTS[1] - 6, shy + MTOP[1] + 46); c.drawImage(L.fireS[(ff + 2) % 8], shx + MASTS[0] - 14, shy + MTOP[0] + 40);
      tile(c, L.crestNear[(cf + 1) % 4], ox - t * 0.012, 86 + oy + sw, W);
      grapples(c, L, shx, shy, ink, '#C0603A');
    },
    light: null,
    shadow: function (c, L, x, y, air) { if (air > 10) { c.drawImage(L.shadowAir, R(x) - 7, G.GY - 1); return; } var dx = x - G.sunX, k = Math.min(2, Math.floor(Math.abs(dx) / 30)); if (dx < 0) { var im = L.shadowsL[k]; c.drawImage(im, R(x) + 6 - im.width, G.GY); } else c.drawImage(L.shadowsR[k], R(x) - 6, G.GY); },
    weather: function (c, L, ox, oy, t) {   // embers drift off the fire, across the deck
      var W = G.W, es = G.es;
      for (var i = 0; i < 24; i++) { var a = ((t / 5200) + i * 0.137) % 1, x = es + 50 + (i * 23) % 70 - a * (W * 0.7), y = 56 - a * 40 + Math.sin(a * 12 + i) * 8 + (i % 4) * 9; c.fillStyle = (Math.floor(t / 90) + i) % 3 === 0 ? '#FFE8A0' : i & 1 ? '#FFA83A' : '#F0602A'; c.fillRect(R(x) + ox, R(y) + oy, 1, 1); }
    }
  });

  /* 2. STORM NIGHT: rain, swells over the horizon, lightning shows the raider for a blink; our lantern swings and lights the wet deck. */
  DIRS.push({
    key: 'storm', name: 'STORM NIGHT', rim: '#46587A', icon: ['ddddddddDDdd', 'dDDDddddddDD', 'ddddddwddddd', 'dddddwwddddd', 'ddddwwwwdddd', 'dddddddwdddd', 'ssssssswssss', 'SSsssSSssSss', 'ssssssssssss'],
    ic: { d: '#0E1424', D: '#26344F', w: '#E8F0FF', s: '#0E2430', S: '#7FA8B8' },
    sway: 3,
    build: function () {
      var W = G.W, L = {}, i, f;
      var ink = '#05060C';
      L.sky = skyBands(W, 92, [['#04050A', 14], ['#070A14', 14], ['#0B101E', 14], ['#101828', 14], ['#16223A', 14], ['#1C2C48', 22]], 3).done();
      L.skyLit = skyBands(W, 92, [['#1A2440', 14], ['#26345A', 14], ['#3A4E7E', 14], ['#56709E', 14], ['#7A94C0', 14], ['#A8BCDC', 22]], 3).done();
      var cl = [[W * 0.15, 26, 90, 12, 1], [W * 0.6, 20, 110, 14, 2], [W * 1.1, 30, 90, 12, 3], [W * 1.55, 22, 100, 13, 4]];
      L.cloudA = cloudStrip(W * 2, 60, cl, [null, '#080B16', '#0E1424', '#18223A', '#26344F'], 0, -1, 2);
      L.cloudALit = cloudStrip(W * 2, 60, cl, [null, '#2A3658', '#465A86', '#7A90BC', '#C8D8F4'], 0, -1, 2);
      var cl2 = [[W * 0.35, 46, 120, 9, 5], [W * 0.95, 50, 100, 8, 6], [W * 1.6, 44, 110, 10, 7]];
      L.cloudB = cloudStrip(W * 2, 66, cl2, [null, '#0A0E1A', '#121A2E', '#1C2840', null], 0, -1, 2);
      L.cloudBLit = cloudStrip(W * 2, 66, cl2, [null, '#3A4A70', '#56709E', '#8AA4CC', null], 0, -1, 2);
      L.bolts = [boltSprite(3, 70, ['#FFFFFF', '#8AB0FF']), boltSprite(8, 64, ['#FFFFFF', '#8AB0FF']), boltSprite(21, 74, ['#FFFFFF', '#8AB0FF'])];
      function swell(w, h, F, amp, seed, cols) { var out = []; for (var f2 = 0; f2 < F; f2++) { var r = new Ras(w, h), ph = f2 / F * Math.PI * 2; for (var x = 0; x < w; x++) { var a = x / w * Math.PI * 2, top = R(h * 0.45 - amp * (0.6 * Math.sin(a * 2 + ph) + 0.4 * Math.sin(a * 3 - ph * 2 + seed))), slope = Math.cos(a * 2 + ph); for (var y = Math.max(0, top); y < h; y++) { var col = y === top ? (slope > 0.2 ? cols[3] : cols[2]) : y === top + 1 && slope > 0.5 ? cols[3] : y < top + 3 ? cols[1] : cols[0]; if (y > top + 3 && ((x * 3 + y * 5 + f2) % 23) === 0) col = cols[1]; r.p(x, y, col); } if (slope > 0.75 && top > 0) r.p(x, top - 1, cols[3]); } out.push(r.done()); } return out; }
      L.swFar = swell(96, 14, 6, 3, 1, ['#0A1A22', '#12303C', '#3A6878', '#9AC0CC']);
      L.swNear = swell(128, 22, 6, 5, 2, ['#071218', '#0E2430', '#4A8090', '#C8E0E8']);
      L.sea = skyBands(W, 30, [['#0E2430', 6], ['#0A1A22', 24]], 2).done();
      var st = { win: ['#FFB03C', '#FFE0A0'], foam: ['#4A8090', '#C8E0E8'], lx: -1, hull: [ink, '#0C1018', '#141A26', '#1E2636', '#2E3A50'], trim: ['#14161E', '#3E4250'], rope: '#0A0E16', furl: ['#14181E', '#3A4250', '#5A6474'], port: '#000000', iron: ['#05060C', '#14161E', '#3E4250'], bone: ['#6A6458', '#8A8478'], sail: [ink, '#1E2430', '#2A3240', '#3E4858', null], holes: 2, rag: 0.3, seed: 3 };
      rigShip(st, L, 4);
      var stL = { win: ['#FFB03C', '#FFE0A0'], foam: ['#4A8090', '#C8E0E8'], lx: -1, hull: [ink, '#2A3044', '#46506A', '#7080A0', '#B8C8E4'], trim: ['#3A4050', '#C8D0E0'], rope: '#1A2030', furl: ['#2A3040', '#6A7488', '#A8B4C8'], port: '#000000', iron: ['#05060C', '#3A4050', '#C8D0E0'], bone: ['#C8C0B0', '#FFFFFF'], sail: [ink, '#5A6884', '#8A98B8', '#C8D4EC', null], holes: 2, rag: 0.3, seed: 3 };
      L.lit = rigShip(stL, {}, 4);
      L.flag = flagFrames(14, 9, 4, [ink, '#14101A', '#22202C'], function (r, w, h) { skull(r, w, h, '#C8C0B0'); });
      L.lantern = lanternSprite(['#FF8A2C', '#FFD06A', '#FFF4C8'], ink);
      L.lanternGlow = [glowSprite(9, 6, '#3A3020', 0, 0), glowSprite(8, 5, '#3A3020', 0, 1)];
      L.shipLamp = [glowSprite(6, 4, '#4A3A24', 0, 0), glowSprite(5, 4, '#4A3A24', 0, 1)];
      L.pool = [glowSprite(30, 6, '#4A3C30', 0, 0), glowSprite(28, 6, '#4A3C30', 0, 1)];
      L.refl = []; for (f = 0; f < 3; f++) { var rf = new Ras(9, 22), rs2 = rng(60 + f); for (var yy = 0; yy < 22; yy += 2) { var w2 = 1 + Math.floor(rs2() * 3) + (yy < 8 ? 2 : 0); if (rs2() < 0.8) rf.rect(4 - Math.floor(w2 / 2) + Math.floor(rs2() * 3) - 1, yy, w2, 1, yy < 6 ? '#FFD06A' : '#A8743A'); } L.refl.push(rf.done()); }
      L.spray = []; for (f = 0; f < 6; f++) { var sp = new Ras(40, 34), rs = rng(5); for (i = 0; i < 70; i++) { var an = -Math.PI / 2 + (rs() - 0.5) * 1.6, v = 0.4 + rs() * 0.6, u = (f + 1) / 6, x = 20 + Math.cos(an) * v * 26 * u, y = 33 - Math.sin(-an) * v * 30 * Math.sin(Math.PI * Math.min(1, u * 0.9)) - u * u * 4; if (f > 3 && rs() < 0.4) continue; sp.p(x, y, rs() < 0.4 ? '#FFFFFF' : '#9AC0CC'); if (f < 3) sp.p(x, y + 1, '#C8E0E8'); } L.spray.push(sp.done()); }
      var d = { ink: ink, bw: ['#120E12', '#1E1A1E', '#2E2628'], cap: ['#1E1A1E', '#3A302C', '#6A5A4A'], pin: '#8A8070', rope: ['#3A3428', '#5A5040'], seam: '#0A080A', edge: '#3E3634', dk: ['#262024', '#2C2628', '#302A2A'], wear: '#3A3640',
        front: ['#07080C', '#1A1618', '#4A4040'], mast: ['#120E10', '#2A2224', '#5A4A40'], iron: ['#0A0A10', '#2A2A34', '#4A4A58'], furl: [ink, '#3A4250', '#6A7484'],
        extra: function (r, W2, DK) { cannon(r, R(W2 * 0.04), DK - 4, this, false); for (var k = 0; k < 40; k++) { var x = (k * 47) % W2, y = DK + 4 + (k * 13) % 28; r.rect(x, y, 3 + k % 5, 1, '#3A3A4C', 0.5); } } };
      L.deck = deckImage(W, d); L.mast = mastImage(d); L.front = frontRail(W, d);
      L.shadow = shadowSprite(20, 3, '#000000', 0.75, 1); L.shadowL = shadowSprite(20, 3, '#000000', 0.75, -1); L.shadowAir = shadowSprite(10, 2, '#000000', 0.5, 1);
      L.d = d; return L;
    },
    flashAt: function (t) { var P = 5200, k = Math.floor(t / P), a = t - k * P - (k % 3) * 900 - 1400; return (a >= 0 && a < 60) || (a >= 120 && a < 170) || (a >= 230 && a < 260) ? k : -1; },
    back: function (c, L, ox, oy, t, sw) {
      var W = G.W, HZ = G.HZ, es = G.es, eb = R(Math.sin(t / 700 + 1) * 2.4), fl = this.flashAt(t), lit = fl >= 0;
      c.drawImage(lit ? L.skyLit : L.sky, ox, oy + sw - 6);
      tile(c, lit ? L.cloudALit : L.cloudA, ox - t * 0.012, oy + sw - 8, W);
      if (lit) { var bx = ((fl * 97) % (W - 60)) + 10; c.drawImage(L.bolts[fl % 3], bx + ox, oy + sw - 2); }
      tile(c, lit ? L.cloudBLit : L.cloudB, ox - t * 0.02, oy + sw - 4, W);
      c.fillStyle = lit ? '#8AA4CC' : '#2A3A58'; for (var i = 0; i < 50; i++) { var x = (i * 61.7 + t * 0.05) % (W + 30) - 15, y = (i * 37.3 + t * 0.32) % 100 - 10; c.fillRect(R(x) + ox, R(y) + oy, 1, 3); }
      c.drawImage(L.sea, ox, HZ + oy + sw);
      var f = Math.floor(t / 140) % 6; tile(c, L.swFar[f], ox - t * 0.01, HZ - 5 + oy + sw, W);
      var shx = es + ox, shy = -8 + oy + sw + eb, lf = Math.floor(t / 130) & 1;
      drawShip(c, L, shx, shy, t, 120, lit);
      [[88, SHR - 13], [167, CAS - 9]].forEach(function (q, k) { var lx = shx + q[0] + R(Math.sin(t / 430 + k) * 2), ly = shy + q[1]; c.drawImage(L.shipLamp[(lf + k) & 1], lx + 3 - 6, ly + 1); c.fillStyle = '#05060C'; c.fillRect(lx + 3, ly - 4, 1, 4); c.drawImage(L.lantern, lx, ly); });
      grapples(c, L, shx, shy, '#05060C', lit ? '#C8D0E0' : '#3E4250');
      tile(c, L.swNear[(f + 3) % 6], ox - t * 0.022, HZ + 8 + oy + sw, W);
      var sa = t % 3700; if (sa < 6 * 70) c.drawImage(L.spray[Math.floor(sa / 70)], R(W * 0.06) + ox, 64 + oy);
      var sb = (t + 1900) % 4300; if (sb < 6 * 70) c.drawImage(L.spray[Math.floor(sb / 70)], R(G.HX + 10) + ox, 64 + oy);
      function ink() { return '#05060C'; }
    },
    light: function (c, L, ox, oy, t) { var sw = R(Math.sin(t / 520) * 3), lx = G.mastX + 10 + sw; c.drawImage(L.pool[Math.floor(t / 110) % 2], lx - 40 + ox, G.GY - 3 + oy); c.drawImage(L.refl[Math.floor(t / 120) % 3], lx - 4 + ox, G.GY + 6 + oy); },
    shadow: function (c, L, x, y, air) { if (air > 10) { c.drawImage(L.shadowAir, R(x) - 4, G.GY - 1); return; } if (x > G.mastX + 10) c.drawImage(L.shadow, R(x) - 4, G.GY); else c.drawImage(L.shadowL, R(x) - 18, G.GY); },
    weather: function (c, L, ox, oy, t) {
      var W = G.W, lit = this.flashAt(t) >= 0;
      c.fillStyle = lit ? '#E8F0FF' : '#6A84A8';
      for (var i = 0; i < 70; i++) { var sp = 0.55 + (i % 3) * 0.12, x = (i * 47.3 + t * 0.09 * sp) % (W + 40) - 20, y = (i * 29.1 + t * 0.55 * sp) % 170 - 20; x = R(x) + ox; y = R(y) + oy; c.fillRect(x, y, 1, 3); c.fillRect(x - 1, y + 3, 1, 2); }
      c.fillStyle = '#9AB0CC'; for (i = 0; i < 9; i++) { var a = (t + i * 233) % 420; if (a < 120) { var sx = (i * 89 + Math.floor((t + i * 233) / 420) * 53) % W, sy = G.GY + 4 + (i * 7) % 20; c.fillRect(sx - 1 + ox, sy - (a < 60 ? 1 : 0) + oy, 1, 1); c.fillRect(sx + 1 + ox, sy - (a < 60 ? 1 : 0) + oy, 1, 1); if (a < 60) c.fillRect(sx + ox, sy - 2 + oy, 1, 1); } }
    }
  });

  /* 3. TROPICAL NOON: the sun is high behind us; turquoise water, an island with palms, gulls; a black-sailed raider alongside, fully lit. */
  DIRS.push({
    key: 'noon', name: 'TROPICAL NOON', icon: ['bbbbbbbbbbbb', 'bbbbbwwwbbbb', 'bbbwwwwwwbbb', 'bbgGgbbbbbbb', 'bgbtbgbbbbbb', 'bbbtbbbbbbbb', 'tsssssttttTt', 'TTtttTTttttt', 'tttttttttttt'],
    ic: { b: '#55AEF0', w: '#FFFFFF', g: '#2E8A4A', G: '#7CD070', t: '#18B0C8', T: '#E8FFFF', s: '#F2DCA0' },
    build: function () {
      var W = G.W, L = {}, i, f, x, y;
      var ink = '#14121C';
      L.sky = skyBands(W, 92, [['#2470C8', 14], ['#3486DC', 14], ['#4A9EEA', 14], ['#64B6F2', 14], ['#86CCF6', 12], ['#AEE0FA', 12], ['#D6F2FC', 12]], 3).done();
      L.clouds = cloudStrip(W * 2, 84, [[W * 0.22, 72, 56, 13, 1], [W * 0.66, 70, 80, 18, 2], [W * 1.12, 74, 54, 11, 3], [W * 1.55, 70, 76, 17, 4], [W * 0.9, 26, 40, 6, 5], [W * 1.8, 32, 34, 5, 6], [W * 0.4, 18, 30, 5, 7]], [null, '#8AB0CC', '#DCECF6', '#FFFFFF', null], -1, -1, 3);
      var isl = new Ras(W, 34), ix = -6, iw = R(W * 0.27);
      isl.shape(-8, 0, W - 1, 33, function (x, y) { var u = (x - ix) / iw; if (u < 0 || u > 1) return false; var hh = 7 + 17 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 2) + 2 * Math.sin(u * 23); return y >= 33 - hh; }, [null, '#1E5A3A', '#2E8A4A', '#4CB060', '#8ADA6A'], -1, -1, 2);
      for (x = ix; x < ix + iw + 6; x++) { isl.p(x, 32, '#F2DCA0'); isl.p(x, 33, '#D8B878'); if (x < ix + iw - 2) isl.p(x, 31, '#F2DCA0'); }
      var fx = R(G.sunX - 12); isl.shape(0, 0, W - 1, 33, function (x, y) { var u = (x - fx) / 34; if (u < 0 || u > 1) return false; return y >= 33 - R(5 * Math.sin(Math.PI * u)); }, [null, '#6AA6D0', '#86BCE0', '#A8D0EC'], -1, -1, 1);
      L.isl = isl.done(); L.palmX = [ix + R(iw * 0.3), ix + R(iw * 0.45), ix + R(iw * 0.8)];
      L.palm = []; for (f = 0; f < 3; f++) { var pr = new Ras(24, 22), bend = f - 1; for (y = 21; y > 6; y--) { var px = 12 + R((21 - y) * 0.25 + bend * (21 - y) / 15); pr.p(px, y, '#6A4A2A'); pr.p(px + 1, y, y % 3 ? '#9A7A4A' : '#6A4A2A'); } var tx = 12 + R(15 * 0.25 + bend) + 1; [[-10, 3], [-7, -2], [0, -4], [7, -2], [10, 4], [4, 2]].forEach(function (fr, k) { var ex = tx + fr[0] + (k % 2 ? bend : 0), ey = 6 + fr[1]; pr.line(tx, 6, ex, ey, '#4CB060'); pr.line(tx, 7, ex, ey + 1, '#1E5A3A'); pr.p(ex, ey + 1, '#1E5A3A'); }); pr.rect(tx - 1, 7, 2, 2, '#5A3A1A'); L.palm.push(pr.done()); }
      L.sea = skyBands(W, 30, [['#4AAAD8', 1], ['#2A96C8', 3], ['#1AA8C8', 7], ['#12B4C8', 19]], 2).done();
      L.shallow = []; for (f = 0; f < 4; f++) { var sh = new Ras(iw + 14, 6); for (x = 0; x < iw + 14; x++) { var u2 = x / (iw + 14); for (y = 0; y < 6; y++) { if (y > R(5 * Math.sin(Math.PI * Math.min(1, u2 * 1.1)))) continue; sh.p(x, y, y === 0 ? ((x + f * 3) % 7 < 3 ? '#FFFFFF' : '#A8F0F0') : by(0.5, x, y) ? '#6AE4D4' : null); } } L.shallow.push(sh.done()); }
      L.crestFar = crestFrames(96, 8, 16, 21, 4, '#8AE8F0', null, [2, 5]);
      L.crestNear = crestFrames(128, 14, 14, 22, 4, '#D8FFFF', '#0E88B0', [4, 10]);
      L.spark = []; for (f = 0; f < 4; f++) { var sp = new Ras(128, 20), rs = rng(70 + f); for (i = 0; i < 9; i++) { x = Math.floor(rs() * 126) + 1; y = Math.floor(rs() * 18) + 1; sp.p(x, y, '#FFFFFF'); if (rs() < 0.4) { sp.p(x - 1, y, '#C8FFFF'); sp.p(x + 1, y, '#C8FFFF'); sp.p(x, y - 1, '#C8FFFF'); sp.p(x, y + 1, '#C8FFFF'); } } L.spark.push(sp.done()); }
      var st = { lx: -1, hull: [ink, '#1E1A22', '#2E2832', '#4A4252', '#7A7088'], trim: ['#A8781C', '#F0C848'], rope: '#2A2430', furl: ['#14121A', '#2E2C38', '#5A5668'], port: '#C83A2C', iron: ['#14121C', '#3A3A48', '#C8C8D8'], bone: ['#E8E0D0', '#FFFFFF'],
        sail: [ink, '#1E1C26', '#2E2C38', '#4A4658', '#6A6680'], holes: 0, rag: 0, seed: 4,
        mark: function (r, cx, cy) { r.rect(cx - 4, cy - 4, 9, 6, '#F2EEE4'); r.rect(cx - 3, cy + 2, 7, 2, '#F2EEE4'); r.rect(cx - 2, cy - 2, 2, 2, ink); r.rect(cx + 1, cy - 2, 2, 2, ink); r.p(cx, cy + 1, ink); r.p(cx - 1, cy + 3, ink); r.p(cx + 1, cy + 3, ink); r.line(cx - 8, cy + 6, cx + 8, cy + 10, '#F2EEE4'); r.line(cx - 8, cy + 10, cx + 8, cy + 6, '#F2EEE4'); },
        band: ['#C83A2C', '#E85A44'], win: ['#FFE8A0', '#FFFFFF'], foam: ['#A8F0F0', '#FFFFFF'] };
      rigShip(st, L, 4);
      L.flag = flagFrames(14, 9, 4, [ink, '#14121C', '#2A2834'], function (r, w, h) { skull(r, w, h, '#FFFFFF'); });
      L.gulls = gullFrames('#FFFFFF', '#5A6A7A'); L.gullsD = gullFrames('#3A4A5A', '#3A4A5A');
      var d = { ink: ink, bw: ['#6A4024', '#7E5030', '#9A6838'], cap: ['#8A5630', '#C08A4C', '#FFE0A0'], pin: '#F2E8D0', rope: ['#B89060', '#E8C890'], seam: '#6A4226', edge: '#F0C080', dk: ['#B07840', '#BC8448', '#C89050'], wear: '#DCA868',
        front: ['#4A2E1A', '#8A5630', '#FFD898'], mast: ['#5A3820', '#9A6A3C', '#F0C888'], iron: ['#2A2A34', '#5A5A68', '#C8C8D8'], furl: [ink, '#B8C8D4', '#FFFFFF'],
        extra: function (r, W2, DK) { cannon(r, R(W2 * 0.04), DK - 4, this, false); r.rect(0, DK, W2, 3, '#7A4A28', 0.5); } };
      L.deck = deckImage(W, d); L.mast = mastImage(d); L.front = frontRail(W, d);
      L.shadow = shadowSprite(22, 4, '#7A4A28', 1, 1); L.shadowAir = shadowSprite(12, 2, '#7A4A28', 0.75, 1);
      L.d = d; return L;
    },
    back: function (c, L, ox, oy, t, sw) {
      var W = G.W, HZ = G.HZ, es = G.es, eb = R(Math.sin(t / 1300 + 1) * 1.2), i;
      c.drawImage(L.sky, ox, oy + sw - 6);
      tile(c, L.clouds, ox - t * 0.002, oy + sw - 16, W);
      for (i = 0; i < 3; i++) { var gx = ((t * (0.012 + i * 0.004) + i * 140) % (W + 60)) - 30, gy = 22 + i * 8 + Math.sin(t / 700 + i * 2) * 4, gf = Math.floor(t / (180 + i * 30) + i) % 2; c.drawImage((i === 1 ? L.gullsD : L.gulls)[gf], W - R(gx) + ox, R(gy) + oy + sw); }
      c.drawImage(L.isl, ox, HZ - 32 + oy + sw);
      var pf = Math.floor(t / 500); for (i = 0; i < 3; i++) c.drawImage(L.palm[[1, 0, 1, 2][(pf + i) % 4]], L.palmX[i] - 12 + ox, HZ - 32 - 13 + (i === 1 ? -5 : i === 2 ? 4 : 0) + oy + sw);
      c.drawImage(L.sea, ox, HZ + oy + sw);
      c.drawImage(L.shallow[Math.floor(t / 300) % 4], ox - 6, HZ + 1 + oy + sw);
      var cf = Math.floor(t / 240) % 4; tile(c, L.crestFar[cf], ox - t * 0.004, HZ + 4 + oy + sw, W); tile(c, L.crestNear[(cf + 1) % 4], ox - t * 0.008, HZ + 11 + oy + sw, W);
      tile(c, L.spark[Math.floor(t / 130) % 4], ox - t * 0.006, HZ + 4 + oy + sw, W);
      var shx = es + ox, shy = -8 + oy + sw + eb;
      drawShip(c, L, shx, shy, t, 240, false);
      c.drawImage(L.gulls[0], shx + MASTS[0] - 4, shy + MTOP[0] - 3);
      tile(c, L.crestNear[(cf + 3) % 4], ox - t * 0.012, 86 + oy + sw, W);
      grapples(c, L, shx, shy, '#14121C', '#E8C890');
    },
    light: null,
    shadow: function (c, L, x, y, air) { if (air > 10) { c.drawImage(L.shadowAir, R(x) - 6, G.GY - 1); return; } c.drawImage(L.shadow, R(x) - 11, G.GY); },
    weather: null
  });

  /* 4. GHOST FOG: dead calm, a sick moon, fog banks; the boarders come off a rotten ship hung with green lanterns; our one lantern is warm. */
  DIRS.push({
    key: 'ghost', name: 'GHOST FOG', rim: '#3A6A50', icon: ['kkkkkkkkkkkk', 'kkkmmkkkkkkk', 'kkmMMmkkkkkk', 'kkkmmkkkgkkk', 'ffffffffGfff', 'kkkkkkkkgkkk', 'ssssssssgsss', 'sssssssssGss', 'ffffffffffff'],
    ic: { k: '#0E1C1C', m: '#B8D8B0', M: '#E8F4D8', f: '#5A7A68', g: '#2AA868', G: '#5AFF9A', s: '#0A1616' },
    build: function () {
      var W = G.W, L = {}, i, f, x, y;
      var ink = '#040808';
      var sky = skyBands(W, 92, [['#050B0B', 14], ['#081212', 14], ['#0C1A18', 14], ['#11231F', 14], ['#172E28', 14], ['#1E3A32', 22]], 3);
      var mx = G.moonX, my = 30;
      for (var rr = 28; rr > 13; rr -= 5) sky.disc(mx, my, rr, '#24403A', rr > 22 ? 0.25 : 0.5);
      sky.disc(mx, my, 12, '#9ABCA0'); sky.disc(mx - 1, my - 1, 11, '#D8ECC8'); sky.disc(mx + 3, my + 2, 3, '#A8C8A8'); sky.disc(mx - 4, my + 4, 2, '#B8D4B4'); sky.disc(mx + 1, my - 5, 2, '#B8D4B4'); sky.disc(mx - 6, my - 3, 1, '#B8D4B4');
      var rs = rng(9); for (i = 0; i < 12; i++) sky.p(Math.floor(rs() * W), Math.floor(rs() * 24), '#3A5A4A');
      L.sky = sky.done();
      function fog(w, h, seed, col, lv, k, top) { var r = new Ras(w, h), rs2 = rng(seed), bl = []; for (var j = 0; j < k; j++) bl.push([rs2() * w, h * (0.35 + rs2() * 0.4), 40 + rs2() * 70, 2 + rs2() * h * 0.22]); for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var q = 0; bl.forEach(function (b) { [-w, 0, w].forEach(function (o) { var dx = (xx - b[0] - o) / b[2], dy = (yy - b[1]) / b[3]; q = Math.max(q, 1 - (dx * dx + dy * dy)); }); }); if (q > 0.45 || (q > 0.2 && by(0.5, xx, yy)) || (q > 0 && by(0.25, xx, yy))) r.p(xx, yy, col); } if (top) for (yy = 1; yy < h; yy++) for (xx = 0; xx < w; xx++) if (r.has(xx, yy) && !r.has(xx, yy - 1) && r.has(xx - 1, yy) && r.has(xx + 1, yy)) r.p(xx, yy, top); return r.done(); }
      L.fogHigh = fog(W * 2, 30, 3, '#1A302A', 0.5, 6, '#24403A');
      L.fogFar = fog(W * 2, 24, 5, '#2E4A40', 0.75, 9, '#4A6A5A');
      L.fogMid = fog(W * 2, 16, 7, '#2A443A', 0.5, 7, '#3E5E50');
      L.fogLow = fog(W * 2, 22, 9, '#34503F', 0.5, 9, '#4E6E5C');
      L.sea = skyBands(W, 30, [['#1E3A32', 2], ['#122A26', 5], ['#0C1E1C', 8], ['#081414', 15]], 2).done();
      L.crest = crestFrames(128, 14, 10, 31, 4, '#2A443A', null, [5, 14]);
      L.mrefl = []; for (f = 0; f < 4; f++) { var mr = new Ras(24, 22), r3 = rng(80 + f); for (y = 0; y < 22; y += 2) { var w3 = 4 + Math.floor(r3() * 10) - y / 4; if (w3 > 0 && r3() < 0.7) mr.rect(12 - R(w3 / 2) + Math.floor(r3() * 3) - 1, y, R(w3), 1, y < 4 ? '#8AAA90' : '#4A6A5A'); } L.mrefl.push(mr.done()); }
      L.refl = []; for (f = 0; f < 4; f++) { var rf = new Ras(7, 22), r4 = rng(90 + f); for (y = 0; y < 22; y += 2) { var w2 = 1 + Math.floor(r4() * 4), xx = 3 - Math.floor(w2 / 2) + Math.floor(r4() * 3) - 1; if (r4() < 0.8) rf.rect(xx, y, w2, 1, y < 8 ? '#5AFF9A' : '#2AA868'); } L.refl.push(rf.done()); }
      var st = { lx: 0, ly: 1, hull: [ink, '#0A100E', '#141E1A', '#1E3A2A', '#3E8A5A'], trim: ['#0E1A16', '#2E5A40'], rope: '#0E1614', furl: ['#1A2420', '#3A4E44', '#5A7264'], port: '#1E8A4A', iron: ['#040808', '#2AA868', '#B8FFD0'], bone: ['#A8B8A0', '#D8E8D0'],
        sail: ['#16241E', '#2E4A3E', '#4A6A5A', '#6A8A76', '#9ACCAA'], holes: 6, rag: 1.6, seed: 9, ghost: 0, ghostEdge: '#8AFFB8', win: ['#2AA868', '#8AFFB8'], foam: ['#2A443A', '#4A6A5A'],
        extra: function (r, tH) { for (var k = 36; k < SW; k += 3) { if ((k * 13) % 5 < 2) continue; var top = tH(k, FOC + 1) ? FOC + 1 : SHR + 1, len = 2 + ((k * 7) % 9); for (var j = 0; j < len; j++) if (tH(k, top + j)) r.p(k + (j > 4 ? 1 : 0), top + j, j < 2 ? '#2E5A3A' : '#1E4A2E'); } for (k = 0; k < 80; k++) { var xx = 40 + (k * 37) % (SW - 42), yy = FOC + 6 + (k * 11) % 40; if (tH(xx, yy)) r.p(xx, yy, '#2A3A32'); } } };
      rigShip(st, L, 4);
      L.flag = flagFrames(14, 9, 4, [ink, '#0E1614', '#1E2A26'], function (r, w, h) { skull(r, w, h, '#8AFFB8'); });
      L.gLant = lanternSprite(['#2AA868', '#5AFF9A', '#E8FFF0'], ink);
      L.gGlow = [glowSprite(9, 7, '#163A28', 0, 0), glowSprite(10, 8, '#163A28', 0, 1)];
      L.wisp = [glowSprite(3, 3, '#5AFF9A', 0, 0), glowSprite(2, 2, '#B8FFD0', 0, 0)];
      var d = { ink: ink, bw: ['#14120E', '#1E1C16', '#2A281E'], cap: ['#1E1C16', '#36342A', '#5A7A60'], pin: '#7A8A70', rope: ['#3A3628', '#5A5440'], seam: '#0A0A08', edge: '#34362A', dk: ['#24221C', '#2A2820', '#2E2C22'], wear: '#3A4232',
        front: ['#060806', '#1A1A14', '#4A6A50'], mast: ['#14120E', '#2A281E', '#5A6A54'], iron: ['#0A0C0C', '#26302C', '#4A5A50'], furl: [ink, '#3A4A40', '#6A7E70'],
        extra: function (r, W2, DK) { cannon(r, R(W2 * 0.04), DK - 4, this, false); } };
      L.deck = deckImage(W, d); L.mast = mastImage(d); L.front = frontRail(W, d);
      L.lantern = lanternSprite(['#FF8A2C', '#FFD06A', '#FFF4C8'], ink); L.lanternGlow = [glowSprite(9, 6, '#3A2E1A', 0, 0), glowSprite(8, 5, '#3A2E1A', 0, 1)];
      L.pool = [glowSprite(32, 7, '#3E3424', 0, 0), glowSprite(30, 7, '#3E3424', 0, 1)];
      L.gpool = [glowSprite(54, 8, '#1A3A2A', 0, 0), glowSprite(52, 7, '#1A3A2A', 0, 1)];
      L.shadow = shadowSprite(30, 3, '#000000', 0.75, -1); L.shadowAir = shadowSprite(12, 2, '#000000', 0.5, -1);
      L.d = d; return L;
    },
    back: function (c, L, ox, oy, t, sw) {
      var W = G.W, HZ = G.HZ, es = G.es, eb = R(Math.sin(t / 1700 + 1) * 1.5), i;
      c.drawImage(L.sky, ox, oy + sw - 6);
      tile(c, L.fogHigh, ox - t * 0.002, 16 + oy + sw, W);
      c.drawImage(L.sea, ox, HZ + oy + sw);
      c.drawImage(L.mrefl[Math.floor(t / 260) % 4], G.moonX - 12 + ox, HZ + 1 + oy + sw);
      tile(c, L.crest[Math.floor(t / 400) % 4], ox - t * 0.003, HZ + 6 + oy + sw, W);
      tile(c, L.fogFar, ox - t * 0.004, HZ - 16 + oy + sw, W);
      var shx = es + ox, shy = -8 + oy + sw + eb, lf = Math.floor(t / 150) % 4;
      [[8, 1], [92, 2], [166, 3]].forEach(function (q, k) { c.drawImage(L.refl[(lf + k) % 4], shx + q[0] - 3, 88 + oy + sw); });
      drawShip(c, L, shx, shy, t, 420, false);
      var pulse = (Math.floor(t / 200) & 1);
      [[70, SHR - 13], [118, SHR - 13], [167, CAS - 9]].forEach(function (q, k) { var sx = shx + q[0] + R(Math.sin(t / 900 + k) * 1), sy = shy + q[1]; c.drawImage(L.gGlow[(pulse + k) & 1], sx + 3 - 9 - (k & 1), sy - 1); c.fillStyle = '#0E1614'; c.fillRect(sx + 3, sy - 4, 1, 4); c.drawImage(L.gLant, sx, sy); });
      grapples(c, L, shx, shy, '#040808', '#2E5A40');
      tile(c, L.fogMid, ox - t * 0.007, HZ + 6 + oy + sw, W);
      for (i = 0; i < 4; i++) { var a = t / (2300 + i * 400) + i * 1.7, wx = es - 10 + Math.sin(a) * 30 + i * 22, wy = 56 + Math.sin(a * 1.7) * 8 + i * 3; c.drawImage(L.wisp[(Math.floor(t / 160) + i) & 1], R(wx) + ox, R(wy) + oy + sw); }
    },
    light: function (c, L, ox, oy, t) { c.drawImage(L.gpool[Math.floor(t / 200) % 2], G.es + 10 + ox, G.GY - 3 + oy); c.drawImage(L.pool[Math.floor(t / 110) % 2], G.mastX + 10 - 32 + ox, G.GY - 3 + oy); },
    shadow: function (c, L, x, y, air) { if (air > 10) { c.drawImage(L.shadowAir, R(x) - 10, G.GY - 1); return; } c.drawImage(L.shadow, R(x) - 26, G.GY); },
    weather: function (c, L, ox, oy, t) { tile(c, L.fogLow, ox - t * 0.006, G.GY + 8 + oy, G.W); }
  });

  /* ------------------------------------------------------------ the public face */
  var LAY = [], cur = 0;
  var A = window.DECKART = {
    dirs: DIRS,
    get cur() { return cur; },
    set: function (i) { cur = clamp(i | 0, 0, DIRS.length - 1); if (G && !LAY[cur]) LAY[cur] = DIRS[cur].build(); return cur; },
    build: function (geo) { G = geo; G.mastX = geo.x0 + 4 + 40; G.es = R(geo.W * 0.5); G.qx0 = geo.W - geo.x0 - 58; G.qx1 = G.qx0 + 40; G.sunX = R((geo.HX + geo.FX) / 2); G.moonX = R(geo.HX - 4); LAY = []; LAY[cur] = DIRS[cur].build(); },
    warmAll: function () { for (var i = 0; i < DIRS.length; i++) if (!LAY[i]) LAY[i] = DIRS[i].build(); },
    sway: function (t) { var a = DIRS[cur].sway || 1.6; return R(Math.sin(t / 1500) * a); },
    back: function (c, ox, oy, t) { var d = DIRS[cur]; d.back(c, LAY[cur], ox, oy, t, this.sway(t)); },
    backStorm: function (c, ox, oy, t) { if (!LAY[1]) LAY[1] = DIRS[1].build(); DIRS[1].back(c, LAY[1], ox, oy, t, R(Math.sin(t / 1500) * 3)); },   // the raid: the storm's sky and sea wipe in
    mid: function (c, ox, oy, t) {
      var d = DIRS[cur], L = LAY[cur];
      c.drawImage(L.deck, ox, 90 + oy);
      if (d.light) d.light(c, L, ox, oy, t);
      var mX = G.mastX - 40 + R(-ox * 0.2);
      c.drawImage(L.mast, mX, 0);
      if (L.lantern) {   // the mast lantern swings on a short chain
        var sw = R(Math.sin(t / 520) * (d.sway ? 3 : 1)), lx = G.mastX + 7 + sw + R(-ox * 0.2), ly = 62, fl = Math.floor(t / 90) % 5;
        if (L.lanternGlow) c.drawImage(L.lanternGlow[fl & 1], lx + 3 - L.lanternGlow[0].width / 2 + 0.5 | 0, ly + 5 - (L.lanternGlow[0].height >> 1));
        c.fillStyle = L.d.ink; c.fillRect(G.mastX + 4 + R(-ox * 0.2), ly - 6, 4 + Math.max(0, sw), 1); c.fillRect(lx + 3, ly - 6, 1, 6);
        c.drawImage(L.lantern, lx, ly);
        if (fl === 2) { c.fillStyle = '#FFF4C8'; c.fillRect(lx + 3, ly + 4, 1, 2); }
      }
    },
    rim: function () { return DIRS[cur].rim || null; },
    shadow: function (c, x, y, air) { var d = DIRS[cur]; if (d.shadow) d.shadow(c, LAY[cur], x, y, air); },
    weather: function (c, ox, oy, t) { var d = DIRS[cur]; if (d.weather) d.weather(c, LAY[cur], ox, oy, t); },
    front: function (c, ox, oy, t) { var L = LAY[cur], x = ((R(ox * 1.5) % 36) + 36) % 36 - 36; c.drawImage(L.front, x, G.H - 16 + 2); },
    icon: function (i, s) {   // a picture tab for the switcher
      var d = DIRS[i], m = d.icon, c = mk(m[0].length * s, m.length * s), g = c.getContext('2d');
      for (var y = 0; y < m.length; y++) for (var x = 0; x < m[y].length; x++) { g.fillStyle = d.ic[m[y][x]] || '#000'; g.fillRect(x * s, y * s, s, s); }
      return c;
    }
  };
})();
