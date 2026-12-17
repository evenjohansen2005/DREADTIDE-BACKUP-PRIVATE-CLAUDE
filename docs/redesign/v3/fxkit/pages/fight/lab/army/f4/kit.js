/* f4: copied unchanged from army/b12/kit.js (itself from a10): the honest counter kit (text raster, clovers, bursts). */
/* b12: copied from a10/kit.js (soldier a10, round 1), used at 320x180 art px drawn into STAGE.shot(4). */
/* a10 KIT: everything is drawn on a 640x360 ART canvas (1 canvas px = 1 art px) and blitted at exactly 2x,
   so every frame has ONE pixel size by construction. Text and clovers are rasterised at art resolution and
   alpha-thresholded (hard pixels), cached; nothing reads pixels per frame after the cache is warm.
   window.K = { A, a, raster, glyphAdv, clover, burst, ring, line, hash, ST, G, ... } */
(function () {
  'use strict';
  var AW = 640, AH = 360, R = Math.round, FONT = "'Jersey 25'";
  var A = document.createElement('canvas'); A.width = AW; A.height = AH; var a = A.getContext('2d'); a.imageSmoothingEnabled = false;
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7 + 0.123) * 43758.5453; return h - Math.floor(h); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(p, q, u) { return p + (q - p) * u; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
  function hexA(hex, al) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(al, 0, 1).toFixed(3) + ')'; }

  /* palettes. Luck green is the genre's sign (Snipe); it is not a rarity colour. CALAMITY's navy/teal/foam only appear after the black. */
  var G = { hi: '#E2FFB0', a: '#B4F57A', b: '#72E05E', c: '#3FB24E', d: '#2A8A3C', line: '#0B2414', rim: '#2E8C46' };
  var INK = '#07060E';
  var ST = {
    luck:   { fill: [[0, G.hi], [0.22, G.a], [0.52, G.b], [0.82, G.c]], o: 1, line: G.line, rim: G.rim, sh: 1 },
    luckL2: { fill: [[0, G.hi], [0.22, G.a], [0.52, G.b], [0.82, G.c]], o: 1, line: G.line, rim: '#5CC85A', sh: 1 },
    luckL3: { fill: [[0, G.hi], [0.22, G.a], [0.52, G.b], [0.82, G.c]], o: 2, line: G.line, rim: '#C8FF6A', sh: 1 },
    luckGold: { fill: [[0, '#FFF6C8'], [0.22, G.a], [0.52, G.b], [0.82, G.c]], o: 2, line: G.line, rim: '#FFD23C', sh: 1 },
    luckRed: { fill: [[0, G.hi], [0.22, G.a], [0.52, G.b], [0.82, '#5A8A3C']], o: 2, line: '#1A0610', rim: '#B0183E', sh: 1 },
    flash:  { fill: [[0, '#FFFBEA'], [0.5, '#F2FFD8']], o: 2, line: G.line, rim: '#9CF06A', sh: 1 },
    flash1: { fill: [[0, '#FFFBEA'], [0.5, '#F2FFD8']], o: 1, line: G.line, rim: '#9CF06A', sh: 1 },
    cal:    { fill: [[0, '#E8FFF9'], [0.2, '#8FF5E8'], [0.5, '#19D3C5'], [0.8, '#0E8C8A']], o: 2, line: '#0B1026', rim: '#E8FFF9', sh: 1 },
    cream:  { fill: [[0, '#FFFFFF'], [0.35, '#FFF4DA'], [0.8, '#F2D9A8']], o: 1, line: '#2A1408', rim: '#9A6A34', sh: 1 },
    ice:    { fill: [[0, '#F4FBFF'], [0.4, '#EAF7FF'], [0.78, '#9ED8FF']], o: 1, line: '#0A1226', rim: '#3A6EA8', sh: 1 },
    word:   function (col, o) { return { fill: [[0, col]], o: o || 1, line: '#0A1226', rim: null, sh: 1 }; }
  };

  /* ---------- text raster (cached by string, font size, squash, style) */
  var TC = new Map(), M = mk(8, 8).getContext('2d');
  function tint(mask, col) { var c = mk(mask.width, mask.height), x = c.getContext('2d'); x.drawImage(mask, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; }
  function dilate(mask, r, diamond) { var c = mk(mask.width, mask.height), x = c.getContext('2d'); for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) { if (diamond && Math.abs(dx) + Math.abs(dy) > r) continue; x.drawImage(mask, dx, dy); } return c; }
  function threshold(c, lim) { var x = c.getContext('2d'), id = x.getImageData(0, 0, c.width, c.height), d = id.data; for (var i = 0; i < d.length; i += 4) { var on = d[i + 3] >= (lim || 120); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = on ? 255 : 0; } x.putImageData(id, 0, 0); return c; }
  function stKey(st) { return JSON.stringify(st); }
  function advance(str, F) { M.font = F + 'px ' + FONT; return M.measureText(str).width; }
  /* returns { c, ax (pen x inside c), cy (cap centre y inside c), cap, w (advance), W, H } */
  function raster(str, F, st, sx, sy) {
    F = Math.max(5, R(F)); sx = R((sx || 1) * 20) / 20; sy = R((sy || 1) * 20) / 20;
    var key = str + '|' + F + '|' + sx + '|' + sy + '|' + stKey(st), hit = TC.get(key); if (hit) return hit;
    var o = st.o, pad = o + 3, sh = st.sh;
    var w = Math.ceil(advance(str, F) * sx) + 2, asc = Math.ceil(F * 0.8 * sy), desc = Math.ceil(F * 0.22 * sy);
    var W = w + pad * 2 + sh, H = asc + desc + pad * 2 + sh;
    var mkc = mk(W, H), mx = mkc.getContext('2d');
    mx.save(); mx.translate(pad, pad + asc); mx.scale(sx, sy); mx.font = F + 'px ' + FONT; mx.fillStyle = '#fff'; mx.textBaseline = 'alphabetic'; mx.fillText(str, 0, 0); mx.restore();
    threshold(mkc, 110);
    var cap = R(F * 0.62 * sy), capTop = pad + asc - cap;
    var fill = mk(W, H), fx = fill.getContext('2d'), bands = st.fill;
    for (var b = 0; b < bands.length; b++) { var y0 = b === 0 ? 0 : capTop + R(bands[b][0] * cap), y1 = b === bands.length - 1 ? H : capTop + R(bands[b + 1][0] * cap); fx.fillStyle = bands[b][1]; fx.fillRect(0, y0, W, y1 - y0); }
    fx.globalCompositeOperation = 'destination-in'; fx.drawImage(mkc, 0, 0);
    var ol = dilate(mkc, o, false), out = mk(W, H), cx = out.getContext('2d'), outer = ol;
    if (st.rim) { outer = dilate(ol, 1, true); }
    if (sh) cx.drawImage(tint(outer, INK), sh, sh);
    if (st.rim) cx.drawImage(tint(outer, st.rim), 0, 0);
    cx.drawImage(tint(ol, st.line), 0, 0); cx.drawImage(fill, 0, 0);
    var r = { c: out, mask: mkc, ax: pad, cy: capTop + cap / 2, capTop: capTop, cap: cap, w: w - 2, W: W, H: H };
    if (TC.size > 6000) TC.clear(); TC.set(key, r); return r;
  }
  /* draw a string with its cap centre at (x, y) on ctx (art px). align 'l'|'c'|'r'. returns box */
  function text(ctx, str, F, st, x, y, align, sx, sy) {
    var r = raster(str, F, st, sx, sy), ox = align === 'l' ? r.ax : align === 'r' ? r.ax + r.w : r.ax + r.w / 2;
    var X = R(x - ox), Y = R(y - r.cy); ctx.drawImage(r.c, X, Y);
    return { x0: X + r.ax, x1: X + r.ax + r.w, y0: Y + r.capTop, y1: Y + r.capTop + r.cap, r: r, X: X, Y: Y };
  }

  /* ---------- the clover: four heart leaves + stem, rasterised at any size (hard pixels). kinds: luck, wilt, teal, gold */
  var CC = new Map();
  var CLK = { luck: ['#9CF06A', '#E2FFB0', '#3FB24E', G.line], wilt: ['#7FAE58', '#B8D89A', '#4E7A3A', G.line], teal: ['#19D3C5', '#E8FFF9', '#0E8C8A', '#0B1026'], gold: ['#9CF06A', '#FFF6C8', '#3FB24E', G.line] };
  function clover(size, kind, sx, droop) {
    size = Math.max(6, R(size)); sx = R(clamp(sx == null ? 1 : sx, -1, 1) * 8) / 8; droop = droop || 0;
    var key = size + '|' + kind + '|' + sx + '|' + droop, hit = CC.get(key); if (hit) return hit;
    var pal = CLK[kind] || CLK.luck, P = size + 6, c = mk(P, P), x = c.getContext('2d'), m = mk(P, P), mx = m.getContext('2d');
    var cx = P / 2, cy = P / 2 - 0.5, r = size * 0.23, asx = Math.abs(sx) < 0.13 ? 0.13 : Math.abs(sx);
    mx.fillStyle = '#fff'; mx.save(); mx.translate(cx, cy); mx.scale(asx * (sx < 0 ? -1 : 1), 1);
    for (var k = 0; k < 4; k++) {
      var ang = -Math.PI / 4 + k * Math.PI / 2, dr = droop * (k < 2 ? 1 : 0.4);
      var lx = Math.cos(ang) * r * 1.2, ly = Math.sin(ang) * r * 1.2 + dr * r * 0.9;
      var px = -Math.sin(ang), py = Math.cos(ang);
      mx.beginPath(); mx.arc(lx + px * r * 0.5, ly + py * r * 0.5, r * 0.62, 0, 7); mx.fill();
      mx.beginPath(); mx.arc(lx - px * r * 0.5, ly - py * r * 0.5, r * 0.62, 0, 7); mx.fill();
      mx.beginPath(); mx.moveTo(lx + px * r * 1.05, ly + py * r * 1.05); mx.lineTo(lx - px * r * 1.05, ly - py * r * 1.05); mx.lineTo(lx * 0.15, ly * 0.15); mx.fill();
    }
    mx.restore();
    mx.globalCompositeOperation = 'destination-out'; mx.fillRect(0, Math.floor(cy + droop * r * 0.5), P, 1); mx.fillRect(Math.floor(cx), 0, 1, P); mx.globalCompositeOperation = 'source-over';
    if (size >= 12) { mx.fillStyle = '#fff'; mx.save(); mx.translate(cx, cy); mx.beginPath(); mx.moveTo(0, size * 0.28); mx.quadraticCurveTo(size * 0.04, size * 0.42, size * 0.24, size * 0.5); mx.lineTo(size * 0.24, size * 0.5 + 1.3); mx.quadraticCurveTo(-size * 0.04, size * 0.46, -1, size * 0.28); mx.fill(); mx.restore(); }
    threshold(m, 128);
    var md = m.getContext('2d').getImageData(0, 0, P, P).data, od = x.createImageData(P, P), o = od.data;
    function on(i, j) { return i >= 0 && j >= 0 && i < P && j < P && md[(j * P + i) * 4 + 3] > 0; }
    function put(i, j, hex) { var n = parseInt(hex.slice(1), 16), k = (j * P + i) * 4; o[k] = (n >> 16) & 255; o[k + 1] = (n >> 8) & 255; o[k + 2] = n & 255; o[k + 3] = 255; }
    for (var j = 0; j < P; j++) for (var i = 0; i < P; i++) {
      if (on(i, j)) {
        var col = pal[0];
        if (!on(i + 1, j) || !on(i, j + 1)) col = pal[2];
        if (!on(i - 1, j) || !on(i, j - 1)) col = pal[1];
        if (Math.abs(i - P / 2 + 0.5) < 0.6 && j > P / 2 - size * 0.35 && j < P / 2 + 1 && size >= 14) col = pal[2];
        put(i, j, col);
      } else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(i, j, pal[3]);
      else if (on(i - 2, j - 1) || on(i - 1, j - 2) || on(i - 2, j - 2)) put(i, j, INK);
    }
    x.putImageData(od, 0, 0);
    var res = { c: c, P: P }; CC.set(key, res); return res;
  }
  function drawClover(ctx, x, y, size, kind, sx, droop) { var cl = clover(size, kind, sx, droop); ctx.drawImage(cl.c, R(x - cl.P / 2), R(y - cl.P / 2)); }

  /* ---------- pixels */
  function px(ctx, x, y, s, col) { ctx.fillStyle = col; ctx.fillRect(R(x - s / 2), R(y - s / 2), s, s); }
  function plus(ctx, x, y, s, col, core) { x = R(x); y = R(y); ctx.fillStyle = col; ctx.fillRect(x - s, y, 2 * s + 1, 1); ctx.fillRect(x, y - s, 1, 2 * s + 1); if (core) { ctx.fillStyle = core; ctx.fillRect(x, y, 1, 1); } }
  /* deterministic burst: born t0, n sparks, o = { sp (px/ms), g, life, cols, s, a0, spread, ay } */
  function burst(ctx, t, t0, x, y, n, seed, o) {
    o = o || {}; var age = t - t0, life = o.life || 600; if (age < 0 || age > life) return;
    var u = age / life, cols = o.cols || [G.hi, G.a, G.b, '#FFF4DA'];
    for (var i = 0; i < n; i++) {
      var ang = (o.a0 || 0) + (o.spread == null ? Math.PI * 2 : o.spread) * (i + hash(seed, i) * 0.85) / n;
      var sp = (o.sp || 0.16) * (0.45 + hash(seed, i + 50) * 1.0), d = sp * age * (1 - 0.5 * u), gy = (o.g == null ? 0.00018 : o.g) * age * age;
      if (u > 0.6 && hash(seed, i + 77) < (u - 0.6) * 2.5) continue;
      var X = x + Math.cos(ang) * d, Y = y + Math.sin(ang) * d * (o.ay || 1) + gy, s = (o.s || 2) * (u < 0.55 ? 1 : 0.5);
      if (hash(seed, i + 3) < 0.22 && u < 0.5) plus(ctx, X, Y, 2, cols[i % cols.length], '#FFFBEA'); else px(ctx, X, Y, Math.max(1, R(s)), cols[i % cols.length]);
    }
  }
  /* shockwave of thick dashes */
  function ring(ctx, t, t0, x, y, r0, r1, dur, col, th, ay, n) {
    var age = t - t0; if (age < 0 || age > dur) return; var u = 1 - Math.pow(1 - age / dur, 3); n = n || 16; th = th || 2; ay = ay || 1;
    ctx.fillStyle = col;
    for (var i = 0; i < n; i++) {
      var an = (i + 0.4 * hash(i, R(t0))) / n * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an) * ay, ra = lerp(r0, r1, u), len = R((1 - u) * 8) + th;
      for (var k = 0; k < len; k++) ctx.fillRect(R(x + ca * (ra + k)), R(y + sa * (ra + k)), Math.max(1, R(th * (1 - u * 0.5))), Math.max(1, R(th * (1 - u * 0.5))));
    }
  }
  /* a 1-px line, pixel by pixel (Bresenham) */
  function line(ctx, x0, y0, x1, y1, col, w) {
    x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1); w = w || 1; ctx.fillStyle = col;
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, n = 0;
    while (n++ < 2000) { ctx.fillRect(x0, y0, w, w); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  function bez(p0, p1, p2, p3, u) { var v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }

  window.K = { AW: AW, AH: AH, A: A, a: a, R: R, hash: hash, clamp: clamp, lerp: lerp, mk: mk, hexA: hexA, G: G, INK: INK, ST: ST,
    raster: raster, text: text, advance: advance, clover: clover, drawClover: drawClover, px: px, plus: plus, burst: burst, ring: ring, line: line, bez: bez, threshold: threshold, tint: tint, dilate: dilate };
})();
