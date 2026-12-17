/* REVEALKIT / U: the shared helpers every module uses (D1 THE BLUEPRINT, brief 140). Pure functions, no state except caches.
   window.RK.U = { clamp, lerp, eo, ei, eio, eBack, sm, seg, hash, rng, rgba, mix, hexRGB, canvas, sil, outline, text, textW, fmt, px, box, pline, ring, disc, rays, wedge }
   PIXEL RULES: positions are snapped (R); "box"/"px" draw hard squares on a grid; no ctx.filter, no getImageData per frame
   (text and silhouettes are rasterised once and cached). */
(function () {
  'use strict';
  var RK = window.RK = window.RK || {};
  var R = Math.round, PI2 = Math.PI * 2;
  var U = RK.U = { R: R, PI2: PI2 };
  U.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  U.lerp = function (a, b, u) { return a + (b - a) * u; };
  U.eo = function (u) { u = U.clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); };
  U.ei = function (u) { u = U.clamp(u, 0, 1); return u * u * u; };
  U.eio = function (u) { u = U.clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  U.sm = function (u) { u = U.clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  U.eBack = function (u, k) { u = U.clamp(u, 0, 1); k = k || 1.7; var c3 = k + 1; return 1 + c3 * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2); };
  U.seg = function (t, a, b) { return U.clamp((t - a) / (b - a), 0, 1); };
  U.hash = function (a, b) { var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  U.rng = function (seed) { var s = (seed | 0) * 2654435761 >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  U.hexRGB = function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  U.rgba = function (hex, a) { var c = U.hexRGB(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + U.clamp(a, 0, 1).toFixed(3) + ')'; };
  U.mix = function (a, b, k) { var A = U.hexRGB(a), B = U.hexRGB(b), o = '#'; for (var i = 0; i < 3; i++) { var v = R(A[i] + (B[i] - A[i]) * k); o += (v < 16 ? '0' : '') + v.toString(16); } return o; };
  U.canvas = function (w, h, read) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); var g = c.getContext('2d', read ? { willReadFrequently: true } : undefined); g.imageSmoothingEnabled = false; c.g = g; return c; };   /* read = a canvas we read pixels from (CPU-backed: cheap reads) */
  U.fmt = function (v) { v = R(v); return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };

  /* a sprite's silhouette in one colour (cached per sprite+colour) */
  var SIL = new WeakMap();
  U.sil = function (img, col) {
    var m = SIL.get(img); if (!m) { m = {}; SIL.set(img, m); }
    if (m[col]) return m[col];
    var c = U.canvas(img.width, img.height); c.g.drawImage(img, 0, 0); c.g.globalCompositeOperation = 'source-in'; c.g.fillStyle = col; c.g.fillRect(0, 0, c.width, c.height);
    return (m[col] = c);
  };
  /* a 1-art-px outline ring around a sprite (cached): pixels that touch the sprite but are not in it */
  var OUT = new WeakMap();
  U.outline = function (img, col, w) {
    w = w || 1; var m = OUT.get(img); if (!m) { m = {}; OUT.set(img, m); }
    var key = col + w; if (m[key]) return m[key];
    var s = U.sil(img, col), c = U.canvas(img.width + 2 * w, img.height + 2 * w);
    for (var dy = -w; dy <= w; dy++) for (var dx = -w; dx <= w; dx++) if (Math.abs(dx) + Math.abs(dy) <= w && (dx || dy)) c.g.drawImage(s, w + dx, w + dy);
    c.g.globalCompositeOperation = 'destination-out'; c.g.drawImage(img, w, w);
    c.ow = w; return (m[key] = c);
  };

  /* ------------------------------------------------ hard-pixel drawing */
  U.box = function (g, x, y, w, h, col, q) { q = q || 2; g.fillStyle = col; g.fillRect(R(x / q) * q, R(y / q) * q, Math.max(q, R(w / q) * q), Math.max(q, R(h / q) * q)); };
  U.px = function (g, x, y, s, col) { g.fillStyle = col; g.fillRect(R(x - s / 2), R(y - s / 2), s, s); };
  U.pline = function (g, x0, y0, x1, y1, w, col) {
    g.fillStyle = col; var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / Math.max(1, w * 0.6)));
    for (var i = 0; i <= n; i++) g.fillRect(R(U.lerp(x0, x1, i / n) - w / 2), R(U.lerp(y0, y1, i / n) - w / 2), w, w);
  };
  U.ring = function (g, x, y, r, th, sy, col, a) {
    if (r <= 1 || a <= 0) return; g.fillStyle = a >= 1 ? col : U.rgba(col, a); var n = Math.max(24, R(r * 2.2));
    for (var q = 0; q < n; q++) { var an = q / n * PI2; g.fillRect(R(x + Math.cos(an) * r - th / 2), R(y + Math.sin(an) * r * sy - th / 2), th, th); }
  };
  /* stepped disc (3 hard bands, never a gradient) */
  U.disc = function (g, x, y, r, col, a, sy) { if (r <= 0 || a <= 0) return; g.fillStyle = U.rgba(col, a); g.beginPath(); g.ellipse(R(x), R(y), r, r * (sy || 1), 0, 0, PI2); g.fill(); };
  U.glow = function (g, x, y, r, col, a, sy) { for (var k = 3; k >= 1; k--) U.disc(g, x, y, r * k / 3, col, a * 0.34, sy); };
  /* hard wedges from a centre (sunbursts, rays) */
  U.wedge = function (g, x, y, a0, a1, r0, r1, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x + Math.cos(a0) * r0, y + Math.sin(a0) * r0); g.lineTo(x + Math.cos(a0) * r1, y + Math.sin(a0) * r1); g.lineTo(x + Math.cos(a1) * r1, y + Math.sin(a1) * r1); g.lineTo(x + Math.cos(a1) * r0, y + Math.sin(a1) * r0); g.closePath(); g.fill(); };
  U.rays = function (g, x, y, n, len, w, cols, a, rot, r0) {
    for (var i = 0; i < n; i++) { var an = rot + i * PI2 / n, h = w / 2 * (0.7 + 0.6 * U.hash(i, 3)), l = len * (0.75 + 0.5 * U.hash(i, 9)), q = r0 || 0; g.fillStyle = U.rgba(cols[i % cols.length], a);
      g.beginPath(); g.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q); g.lineTo(x + Math.cos(an - h) * l, y + Math.sin(an - h) * l); g.lineTo(x + Math.cos(an + h) * l, y + Math.sin(an + h) * l); g.closePath(); g.fill(); }
  };

  /* ------------------------------------------------ crisp pixel text (adapted from fight/lab/luck/luck.js, the V1 counter he loves):
     the font rasterised at the target size, alpha thresholded to hard pixels, hard colour bands, a square dark outline,
     an optional light outer rim (so letters separate from a dark sky) and a hard drop shadow. Cached by (string, size, style). */
  var FONT = 'RKJersey';
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  U.fontReady = (function () {
    try { var f = new FontFace(FONT, 'url(' + new URL('../../../../../shared/jersey25.woff2', SRC).href + ')'); return f.load().then(function (ff) { document.fonts.add(ff); }); }
    catch (e) { return Promise.resolve(); }
  })();
  var TC = new Map();
  function tint(mask, col) { var c = U.canvas(mask.width, mask.height); c.g.drawImage(mask, 0, 0); c.g.globalCompositeOperation = 'source-in'; c.g.fillStyle = col; c.g.fillRect(0, 0, c.width, c.height); return c; }
  /* st = { fill: [[0, col], [0.5, col2] ...] bands over the cap height, o: outline px, line: col, sh: shadow px, line2: rim col, shCol } */
  function raster(str, F, st) {
    F = Math.max(6, R(F)); var key = str + '|' + F + '|' + JSON.stringify(st), hit = TC.get(key); if (hit) return hit;
    var o = st.o || 3, pad = o + 4 + (st.line2 ? 3 : 0), sh = st.sh === undefined ? 2 : st.sh;
    var m = document.createElement('canvas').getContext('2d'); m.font = F + 'px ' + FONT;
    var w = Math.ceil(m.measureText(str).width) + 2, asc = Math.ceil(F * 0.78), desc = Math.ceil(F * 0.22);
    var W = w + pad * 2 + sh, H = asc + desc + pad * 2 + sh;
    var mk = U.canvas(W, H, true), mx = mk.g; mx.font = F + 'px ' + FONT; mx.fillStyle = '#fff'; mx.textBaseline = 'alphabetic'; mx.fillText(str, pad, pad + asc);
    var id = mx.getImageData(0, 0, W, H), d = id.data;
    for (var i = 0; i < d.length; i += 4) { var on = d[i + 3] >= 120; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = on ? 255 : 0; }
    mx.putImageData(id, 0, 0);
    var capTop = pad + asc - R(F * 0.62), capBot = pad + asc, ch = capBot - capTop;
    var fill = U.canvas(W, H), fx = fill.g, bands = st.fill || [[0, '#FFFFFF']];
    for (var b = 0; b < bands.length; b++) { var y0 = b === 0 ? 0 : capTop + R(bands[b][0] * ch), y1 = b === bands.length - 1 ? H : capTop + R(bands[b + 1][0] * ch); fx.fillStyle = bands[b][1]; fx.fillRect(0, y0, W, y1 - y0); }
    fx.globalCompositeOperation = 'destination-in'; fx.drawImage(mk, 0, 0);
    var ol = U.canvas(W, H), tl = tint(mk, st.line || '#140C1C');
    for (var dy = -o; dy <= o; dy++) for (var dx = -o; dx <= o; dx++) { if (Math.abs(dx) === o && Math.abs(dy) === o && o > 2) continue; ol.g.drawImage(tl, dx, dy); }
    var out = U.canvas(W, H), outer = ol;
    if (st.line2) { var rim = U.canvas(W, H), t2 = tint(ol, st.line2); for (var a = -2; a <= 2; a++) for (var bb = -2; bb <= 2; bb++) if (Math.abs(a) + Math.abs(bb) < 4) rim.g.drawImage(t2, a, bb); outer = rim; }
    if (sh) out.g.drawImage(tint(outer, st.shCol || '#07060E'), sh, sh);
    if (outer !== ol) out.g.drawImage(outer, 0, 0);
    out.g.drawImage(ol, 0, 0); out.g.drawImage(fill, 0, 0);
    var r = { c: out, fill: fill, mask: mk, ax: pad, w: w - 2, cap: ch, capTop: capTop, W: W, H: H };
    if (TC.size > 3000) TC.clear(); TC.set(key, r); return r;
  }
  U.raster = raster;
  U.textW = function (str, F, st) { return raster(str, F, st).w; };
  /* draw with the CAP band centred on y; align l|c|r; sx/sy squash; alpha; glint 0..1 sweeps a shine across the fill */
  U.text = function (g, str, F, st, x, y, align, sx, sy, alpha, glint) {
    var r = raster(str, F, st); sx = sx || 1; sy = sy || 1; var w = R(r.W * sx), h = R(r.H * sy);
    var ox = align === 'l' ? r.ax * sx : align === 'r' ? (r.ax + r.w) * sx : (r.ax + r.w / 2) * sx, oy = (r.capTop + r.cap / 2) * sy;
    var X0 = R(x - ox), Y0 = R(y - oy);
    if (alpha !== undefined && alpha < 1) { if (alpha <= 0) return; g.save(); g.globalAlpha *= alpha; }
    g.drawImage(r.c, X0, Y0, w, h);
    if (glint != null && glint > -0.2 && glint < 1.2) g.drawImage(glintC(r, glint), X0, Y0, w, h);
    if (alpha !== undefined && alpha < 1) g.restore();
    return { x0: X0 + R(r.ax * sx), x1: X0 + R((r.ax + r.w) * sx), y0: Y0 + R(r.capTop * sy), y1: Y0 + R((r.capTop + r.cap) * sy), w: R(r.w * sx) };
  };
  var GC = U.canvas(8, 8);
  function glintC(r, u) {
    GC.width = r.W; GC.height = r.H; var g = GC.getContext('2d');
    g.drawImage(r.fill, 0, 0); g.globalCompositeOperation = 'source-in';
    var x = U.lerp(-r.H, r.W + r.H, u), bw = Math.max(6, R(r.cap * 0.28)); g.fillStyle = 'rgba(255,255,255,0.85)';
    for (var yy = 0; yy < r.H; yy += 2) g.fillRect(R(x - yy * 0.5), yy, bw, 2);
    g.fillStyle = 'rgba(255,255,255,0.45)'; for (yy = 0; yy < r.H; yy += 2) g.fillRect(R(x - yy * 0.5 + bw + 4), yy, R(bw / 3), 2);
    return GC;
  }
  /* text styles used across the kit */
  U.ST = {
    cream: { fill: [[0, '#FFFFFF'], [0.35, '#FFF4DA'], [0.8, '#F2D9A8']], o: 4, line: '#2A1408', sh: 3, line2: '#9A6A34' },
    creamS: { fill: [[0, '#FFF4DA']], o: 3, line: '#140C1C', sh: 2 },
    grey: { fill: [[0, '#B8B4C8']], o: 3, line: '#140C1C', sh: 2 },
    luck: { fill: [[0, '#E2FFB0'], [0.2, '#B4F57A'], [0.5, '#72E05E'], [0.82, '#3FB24E']], o: 4, line: '#0B2414', sh: 2, line2: '#2E8C46' },
    luckS: { fill: [[0, '#E2FFB0'], [0.3, '#B4F57A'], [0.65, '#72E05E']], o: 3, line: '#0B2414', sh: 2, line2: '#2E8C46' },
    up: { fill: [[0, '#B8FFB8'], [0.4, '#5CE06A']], o: 3, line: '#0B2414', sh: 2 }
  };
})();
