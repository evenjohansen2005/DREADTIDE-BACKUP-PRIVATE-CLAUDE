// pix.js: the creatures as PIXEL ART (owner, 2026-12-14: "Pixel. Clear winner.").
// The same drawn creature is put on a coarse grid of ART PIXELS: each art pixel takes the colour most of its area has (never a blend), then three
// clean tones (shadow, base, light) are laid over it from a cushion of the shape, an eye is stamped, and a one-pixel dark line goes round the outside.
// One art pixel is PX screen pixels everywhere on the page, so every creature sits on the same grid.
(function () {
  'use strict';
  var C = window.CREATURES, L = window.LOOKS, P = window.PIX = { PX: 4, SS: 4 };
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  function edt1(f, n, d, v, z) {
    var k = 0, q, s; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (q = 1; q < n; q++) { s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    for (k = 0, q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  }
  function dist(mask, w, h) {
    var n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(w * h), x, y, i;
    for (i = 0; i < w * h; i++) g[i] = mask[i] ? 1e9 : 0;
    for (x = 0; x < w; x++) { for (y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (y = 0; y < h; y++) g[y * w + x] = d[y]; }
    for (y = 0; y < h; y++) { for (x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
    return g;
  }
  function blur1(a, w, h) {            // a 3x3 soften, so the cushion has no stair steps
    var b = new Float64Array(w * h), x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var s = 0, n = 0, dx, dy; for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) { var X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) { s += a[Y * w + X]; n++; } } b[y * w + x] = s / n; }
    return b;
  }

  // one frame. u = ART pixels per fish length. o: {tones: false = flat colours only, eye: false, line: colour or false}
  // returns {c (art-pixel canvas), ox, oy (where the nose is, in art pixels)}
  P.frame = function (sp, ph, u, gain, o) {
    o = o || sp.pix || {}; var S = P.SS, b = C.box(sp, gain), pad = 2, w = Math.ceil((b.x1 - b.x0) * u) + pad * 2, h = Math.ceil((b.y1 - b.y0) * u) + pad * 2, ox = pad - b.x0 * u, oy = pad - b.y0 * u;
    var big = cv(w * S, h * S), x = big.getContext('2d'), oi = sp.ink, os = sp.shine, i, j, X, Y;
    x.translate(ox * S, oy * S); x.scale(u * S, u * S); sp.ink = 0; sp.shine = 0; C.draw(x, sp, ph, 'col', gain); sp.ink = oi; sp.shine = os;
    var a = big.getContext('2d').getImageData(0, 0, w * S, h * S).data, col = new Uint8Array(w * h * 3), m = new Uint8Array(w * h), mb = null;
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {                 // the colour most of the art pixel has
      var cnt = {}, best = 0, bk = -1, in_ = 0, sx, sy;
      for (sy = 0; sy < S; sy++) for (sx = 0; sx < S; sx++) { j = ((Y * S + sy) * w * S + X * S + sx) * 4; if (a[j + 3] < 128) continue; in_++; var key = ((a[j] >> 3) << 10) | ((a[j + 1] >> 3) << 5) | (a[j + 2] >> 3), e = cnt[key] || (cnt[key] = [0, 0, 0, 0]); e[0]++; e[1] += a[j]; e[2] += a[j + 1]; e[3] += a[j + 2]; if (e[0] > best) { best = e[0]; bk = key; } }
      i = Y * w + X; if (in_ * 2 < S * S) continue; m[i] = 1; e = cnt[bk]; col[i * 3] = e[1] / e[0]; col[i * 3 + 1] = e[2] / e[0]; col[i * 3 + 2] = e[3] / e[0];
    }
    // lonely pixels and one-pixel holes read as dirt at this size: remove them
    for (Y = 1; Y < h - 1; Y++) for (X = 1; X < w - 1; X++) { i = Y * w + X; var nb = m[i - 1] + m[i + 1] + m[i - w] + m[i + w]; if (m[i] && nb === 0) m[i] = 0; }
    if (sp.bodyQ) {
      var bc = cv(w, h), bx = bc.getContext('2d'), q; bx.translate(ox, oy); bx.scale(u, u); bx.beginPath();
      for (i = 0; i < sp.bodyQ.length; i++) { q = C.warp(sp, sp.bodyQ[i][0], sp.bodyQ[i][1], ph, gain); if (i) bx.lineTo(q[0], q[1]); else bx.moveTo(q[0], q[1]); } bx.closePath(); bx.fillStyle = '#fff'; bx.fill();
      var ba = bx.getImageData(0, 0, w, h).data; mb = new Uint8Array(w * h); for (i = 0; i < w * h; i++) mb[i] = ba[i * 4 + 3] > 127 && m[i] ? 1 : 0;
    }
    var out = cv(w, h), xo = out.getContext('2d'), im = xo.createImageData(w, h), d = im.data;
    if (o.tones !== false) {
      var D = dist(m, w, h), Db = mb ? dist(mb, w, h) : D, mx = 0, H = new Float64Array(w * h); for (i = 0; i < w * h; i++) if (Db[i] > mx) mx = Db[i];
      var R = Math.max(2, mx * 1.05), Rf = Math.max(1.5, u * .05);
      for (i = 0; i < w * h; i++) { var t = Math.min(1, (mb ? (mb[i] ? Db[i] : 0) : D[i]) / R), tf = Math.min(1, D[i] / Rf), hb = Math.sqrt(1 - (1 - t) * (1 - t)), hf = .28 * Math.sqrt(1 - (1 - tf) * (1 - tf)); H[i] = Math.max(hb * (mb ? 1 : .9), hf); }
      H = blur1(H, w, h);
      var lx = -.40, ly = -.74, lz = .54, zs = mx * (o.bulge || 1.25), thick = mx;
    }
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
      i = Y * w + X; if (!m[i]) continue; j = i * 4; var r = col[i * 3], g = col[i * 3 + 1], bl = col[i * 3 + 2];
      if (o.tones !== false) {
        var gx = (H[Y * w + Math.min(w - 1, X + 1)] - H[Y * w + Math.max(0, X - 1)]) * .5 * zs, gy = (H[Math.min(h - 1, Y + 1) * w + X] - H[Math.max(0, Y - 1) * w + X]) * .5 * zs, nl = Math.hypot(gx, gy, 1), dif = (-gx * lx - gy * ly + lz) / nl;
        var isBody = mb ? mb[i] : 1, tone = dif < (isBody ? .36 : .30) ? 0 : (dif > .80 && isBody && thick > 3.2 ? 2 : 1);
        if (tone === 0) { r *= .60; g *= .62; bl *= .86; bl += 10; }                              // shadow leans to blue
        else if (tone === 2) { r += (255 - r) * .34; g += (255 - g) * .32; bl += (255 - bl) * .22; }   // light leans warm
      }
      d[j] = cl(r, 0, 255); d[j + 1] = cl(g, 0, 255); d[j + 2] = cl(bl, 0, 255); d[j + 3] = 255;
    }
    xo.putImageData(im, 0, 0);
    if (o.eye !== false) (sp.eyes || []).forEach(function (e) {          // the eye: a dark pupil with one white glint, big enough to read
      var q = C.warp(sp, e.x, e.y, ph, gain), ex = q[0] * u + ox, ey = q[1] * u + oy, r = Math.max(1, Math.round(e.r * u * .95)), x0 = Math.round(ex - r), y0 = Math.round(ey - r), n = r * 2, xx, yy;
      for (yy = 0; yy < n; yy++) for (xx = 0; xx < n; xx++) { var dx = xx + .5 - r, dy = yy + .5 - r, rr = Math.hypot(dx, dy); if (rr > r + .15 && n > 2) continue; xo.fillStyle = rr > r * .62 && n > 3 ? (e.col || '#FFFFFF') : (e.pupil || '#0B1730'); if (n <= 3) xo.fillStyle = e.pupil || '#0B1730'; xo.fillRect(x0 + xx, y0 + yy, 1, 1); }
      xo.fillStyle = e.col && e.col !== '#FFFFFF' ? e.col : '#FFFFFF'; xo.fillRect(x0 + (n > 2 ? Math.max(0, Math.floor(n * .2)) : 0), y0 + (n > 2 ? Math.max(0, Math.floor(n * .2)) : 0), n > 5 ? 2 : 1, n > 5 ? 2 : 1);
      if (e.lid !== undefined && n >= 3) { xo.fillStyle = e.lidCol || sp.c.back; var lh = Math.max(1, Math.round(n * (e.open === undefined ? .3 : (1 - e.open) * .5))); xo.fillRect(x0, y0, n, lh); }   // a heavy lid: the cool, hard look
    });
    if (o.line !== false) {              // one art pixel of dark line round the outside
      var ln = cv(w, h), xl = ln.getContext('2d'); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (p) { xl.drawImage(out, p[0], p[1]); });
      xl.globalCompositeOperation = 'source-in'; xl.fillStyle = o.line || '#0A1226'; xl.fillRect(0, 0, w, h); xl.globalCompositeOperation = 'source-over'; xl.drawImage(out, 0, 0); out = ln;
    }
    return { c: out, ox: ox, oy: oy, w: w, h: h };
  };
  // a loop of frames for the page. u = SCREEN pixels per fish length; kpx = screen pixels per art pixel (PX in the water, bigger for a trophy).
  // Returns {f: [art-pixel canvases], ox, oy, w, h, u} with ox, oy, w, h, u in SCREEN pixels: draw a frame with drawImage(f, x - ox, y - oy, w, h), smoothing off.
  var cache = {};
  P.frames = function (sp, mode, u, gain, n, kpx, turn) { n = n || 16;
    kpx = kpx || P.PX; var ua = Math.max(6, Math.round(u / kpx)), key = sp.id + mode + ua + '_' + (gain || 1) + '_' + kpx + (turn || 0); if (cache[key]) return cache[key];
    n = sp.sw.amp || sp.sw.flex || sp.sw.sway ? (n || 10) : 1; var out = { f: [], u: ua * kpx, kpx: kpx }, i, opt = sp.pix || {};
    for (i = 0; i < n; i++) {
      var fr = P.frame(sp, i / n, ua, gain, opt), c = fr.c, ox = fr.ox, oy = fr.oy;
      if (mode === 'sil') { var x = c.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
      if (turn) {                      // a quarter turn without any loss: plants (the drawing lies on its side) and jellyfish
        var r = cv(c.height, c.width), xr = r.getContext('2d'); if (turn > 0) { xr.translate(c.height, 0); xr.rotate(Math.PI / 2); } else { xr.translate(0, c.width); xr.rotate(-Math.PI / 2); } xr.drawImage(c, 0, 0);
        var nox = turn > 0 ? c.height - oy : oy, noy = turn > 0 ? ox : c.width - ox; c = r; ox = nox; oy = noy;
      }
      out.f.push(c); out.ox = ox * kpx; out.oy = oy * kpx; out.w = c.width * kpx; out.h = c.height * kpx;
    }
    return (cache[key] = out);
  };
  // a smooth picture brought down to the art-pixel grid (scenery, the sky): shrunk once, then always drawn back at its old size
  var lows = new WeakMap();
  P.low = function (c, soft) {
    var l = lows.get(c); if (l) return l; var w = Math.ceil((c.naturalWidth || c.width) / P.PX), h = Math.ceil((c.naturalHeight || c.height) / P.PX); l = cv(w, h); var x = l.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h);
    if (!soft) { var im = x.getImageData(0, 0, w, h), d = im.data, i; for (i = 3; i < d.length; i += 4) d[i] = d[i] > 150 ? 255 : (d[i] < 70 ? 0 : d[i]); x.putImageData(im, 0, 0); }
    l.W = w * P.PX; l.H = h * P.PX; lows.set(c, l); return l;
  };
  // ---------- SPECIAL VERSIONS: the same pixel picture repainted (owner, 2026-12-14: "not just gold, diamond and rainbow, get creative").
  // Each is a rule over the art pixels, stepped a few times a second (st = step number). Roblox: these are baked pictures, a few per loop.
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function ramp(cols, l) { var k = cl(l, 0, .9999) * (cols.length), i = Math.floor(k); return cols[i]; }
  var RAMP = {
    gold: [[74, 40, 8], [150, 92, 18], [226, 160, 40], [255, 210, 74], [255, 240, 170]],
    diamond: [[40, 96, 150], [86, 170, 214], [160, 232, 250], [226, 252, 255], [255, 255, 255]],
    molten: [[20, 8, 10], [44, 16, 14], [70, 24, 18], [96, 34, 22]],
    ghost: [[40, 110, 110], [90, 190, 170], [150, 240, 214], [226, 255, 244]],
    ice: [[60, 120, 190], [120, 190, 236], [180, 232, 255], [240, 252, 255]]
  };
  var HUES = [[255, 70, 90], [255, 160, 40], [255, 232, 70], [80, 220, 110], [70, 170, 255], [190, 110, 255]];
  var vcache = new WeakMap();
  P.special = function (c, id, st) {
    var cyc = { gold: 14, diamond: 10, rainbow: 12, molten: 8, charged: 6, ghost: 6, starlit: 24, frozen: 1, bloodmoon: 8, festive: 8 }[id] || 1; st = ((st | 0) % cyc + cyc) % cyc;
    var m = vcache.get(c); if (!m) { m = {}; vcache.set(c, m); } var key = id + st; if (m[key]) return m[key];
    var w = c.width, h = c.height, o = cv(w, h), x = o.getContext('2d'), src = c.getContext('2d').getImageData(0, 0, w, h).data, im = x.createImageData(w, h), d = im.data, X, Y, i, j, r, g, b, l, q;
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
      j = (Y * w + X) * 4; if (!src[j + 3]) continue; r = src[j]; g = src[j + 1]; b = src[j + 2]; l = (r * .3 + g * .59 + b * .11) / 255; var line = r < 24 && g < 30 && b < 50, a = 255;
      if (id === 'gold') { if (line) q = [46, 22, 4]; else { var band = ((X + Y * .7 - st * (w + h) / 9) % (w + h) + (w + h)) % (w + h) < 2.2; q = ramp(RAMP.gold, .12 + l * .8 + (band ? .22 : 0)); } }
      else if (id === 'diamond') { if (line) q = [18, 50, 96]; else { var fac = ((Math.floor((X + Y) / 4) + Math.floor((X - Y + 400) / 5)) % 2) * .16; q = ramp(RAMP.diamond, .1 + l * .62 + fac); if (hash(X, Y) > .985 && (st + ((X * 7 + Y * 3) % cyc)) % cyc < 2) q = [255, 255, 255]; } }
      else if (id === 'rainbow') { if (line) q = [40, 14, 60]; else { var hu = HUES[((Math.floor((X + Y * .6 + st * 2.5) / 5) % 6) + 6) % 6], k = l < .34 ? .62 : l > .72 ? 1.18 : .92; q = [Math.min(255, hu[0] * k + (l > .72 ? 40 : 0)), Math.min(255, hu[1] * k + (l > .72 ? 40 : 0)), Math.min(255, hu[2] * k + (l > .72 ? 40 : 0))]; } }
      else if (id === 'molten') {
        if (line) q = [12, 4, 6]; else {
          var gx = Math.floor(X / 6), gy = Math.floor(Y / 6), d1 = 99, d2 = 99, ix, iy; for (iy = -1; iy <= 1; iy++) for (ix = -1; ix <= 1; ix++) { var px = (gx + ix + hash(gx + ix, gy + iy)) * 6, py = (gy + iy + hash(gy + iy + 31, gx + ix + 17)) * 6, dd = Math.hypot(X - px, Y - py); if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; }
          var pulse = .5 + .5 * Math.sin((st / cyc) * 6.2832 + hash(gx, gy) * 6); q = d2 - d1 < 1.05 ? (pulse > .66 ? [255, 236, 150] : pulse > .3 ? [255, 150, 40] : [224, 70, 20]) : ramp(RAMP.molten, l); }
      }
      else if (id === 'charged') { if (line) q = st % 2 ? [255, 255, 255] : [255, 236, 80]; else if (st === 3) q = [255, 255, 255]; else q = [Math.min(255, r * 1.12 + 14), Math.min(255, g * 1.12 + 14), b]; }
      else if (id === 'ghost') { if (line) { q = [226, 255, 244]; a = 235; } else { q = ramp(RAMP.ghost, l); a = ((Y + st) % 3 === 0) ? 90 : 170; } }
      else if (id === 'frozen') { if (line) q = [30, 70, 130]; else q = ramp(RAMP.ice, .08 + l * .8); }
      else if (id === 'starlit') {
        if (line) q = [150, 232, 255]; else { var sy2 = Y / h, hs = hash((X + (st >> 1)) % 997, Y); q = [14 + sy2 * 40, 10 + sy2 * 14, 44 + sy2 * 70]; if (hs > .955) { var tw = (st + Math.floor(hs * 1000)) % 6; q = tw < 2 ? [255, 255, 255] : tw < 4 ? [150, 232, 255] : [110, 120, 220]; } else if (hash(Math.floor((X + (st >> 2)) / 9), Math.floor(Y / 9)) > .8) q = [50 + sy2 * 40, 24, 96 + sy2 * 50]; }
      }
      else if (id === 'bloodmoon') { var bp = .5 + .5 * Math.sin(st / cyc * 6.2832); if (line) q = [200 + 55 * bp, 40 + 40 * bp, 60]; else q = ramp([[16, 2, 8], [58, 6, 18], [128, 12, 28], [214, 36, 46], [255, 120, 110]], l * .78); }
      else if (id === 'festive') {                    // a candy cane wrapped in fairy lights: red and white stripes, a green line with bulbs that take turns
        if (line) { var hb = hash(X * 3 + 1, Y * 5 + 2); if (hb > .72) { var bk = (Math.floor(hb * 40) + st) % 4; q = bk === 0 ? [255, 70, 70] : bk === 1 ? [255, 220, 90] : bk === 2 ? [110, 200, 255] : [255, 255, 255]; } else q = [8, 70, 40]; }
        else { var tone = l < .34 ? 0 : l < .68 ? 1 : 2; q = (Math.floor((X + Y) / 3) % 2) ? [[128, 14, 34], [222, 40, 54], [255, 124, 118]][tone] : [[150, 172, 206], [238, 244, 252], [255, 255, 255]][tone]; } }
      else q = [r, g, b];
      d[j] = q[0]; d[j + 1] = q[1]; d[j + 2] = q[2]; d[j + 3] = a;
    }
    x.putImageData(im, 0, 0);
    if (id === 'charged' && st !== 3) {                 // two thin bolts crawling over it, new every step
      for (i = 0; i < 2; i++) { var bx = Math.floor(hash(st * 7 + i, 11) * w), by = 0, n = 0; x.fillStyle = i ? '#FFFFFF' : '#FFF26A'; while (by < h && n++ < 200) { j = (by * w + cl(bx, 0, w - 1)) * 4; if (src[j + 3]) x.fillRect(bx, by, 1, 1); by++; bx += Math.round((hash(bx + st * 13, by + i * 5) - .5) * 3); } }
    }
    return (m[key] = o);
  };
  // FROZEN: the block of ice the catch comes up in. cr = how cracked it is (0 to 2). Drawn over the frame, 4 art pixels larger on every side.
  P.iceblock = function (w, h, cr) {
    var W = w + 8, H = h + 8, c = cv(W, H), x = c.getContext('2d'), i, k;
    x.fillStyle = 'rgba(150,220,255,.52)'; x.fillRect(2, 0, W - 4, H); x.fillRect(0, 2, W, H - 4); x.fillRect(1, 1, W - 2, H - 2);
    x.fillStyle = 'rgba(255,255,255,.34)'; for (k = 0; k < 3; k++) { var x0 = Math.round(W * (.12 + k * .3)); for (i = 0; i < H - 4; i++) { var xx = x0 + Math.round(i * .55) ; if (xx < W - 3) x.fillRect(xx, 2 + i, k === 1 ? 3 : 2, 1); } }
    x.fillStyle = '#F4FDFF'; x.fillRect(2, 0, W - 4, 1); x.fillRect(0, 2, 1, H - 4); x.fillRect(1, 1, 1, 1); x.fillRect(3, 2, Math.round(W * .3), 1); x.fillRect(2, 3, 1, Math.round(H * .3));
    x.fillStyle = '#4A9AD0'; x.fillRect(2, H - 1, W - 4, 1); x.fillRect(W - 1, 2, 1, H - 4); x.fillRect(W - 2, H - 2, 1, 1); x.fillRect(1, H - 2, 1, 1); x.fillRect(W - 2, 1, 1, 1);
    if (cr) { x.fillStyle = '#FFFFFF'; var n = cr > 1 ? 6 : 3, cx = W * .5, cy = H * .5; for (k = 0; k < n; k++) { var an = k / n * 6.2832 + .4, px = cx, py = cy, len = Math.max(W, H) * (cr > 1 ? .62 : .4); for (i = 0; i < len; i++) { px += Math.cos(an) + (hash(k * 9 + i, cr) - .5) * 1.4; py += Math.sin(an) + (hash(i, k * 5 + cr) - .5) * 1.4; if (px < 1 || py < 1 || px > W - 2 || py > H - 2) break; x.fillRect(Math.round(px), Math.round(py), 1, 1); } } }
    return c;
  };
  P.STEP = { gold: 90, diamond: 120, rainbow: 90, molten: 130, charged: 70, ghost: 140, starlit: 110, frozen: 1e9, bloodmoon: 120, festive: 170 };    // milliseconds a step lasts
  // things worn: an eye patch (WANTED) and a crown (KING-SIZE), put on every frame of a loop. Returns a new loop with room above the head.
  var CROWN = ['Y.Y.Y.Y', 'YRYWYRY', 'YYYYYYY', 'KKKKKKK'], PATCH = ['KKK', 'KKK', 'KKK'], HAT = ['....KKK.', '...KRRWK', '..KRRRWK', '.KRRRRK.', 'KWWWWWWK', 'KWWWWWWK'];
  P.wear = function (fr, sp, gain, what) {
    var kp = fr.kpx, ua = fr.u / kp, n = fr.f.length, up = (what.crown || what.hat) ? 7 : 0, out = { f: [], u: fr.u, kpx: kp, ox: fr.ox, oy: fr.oy + up * kp, w: fr.w, h: fr.h + up * kp }, e = (sp.eyes || [])[0], i;
    var crown = P.sprite(CROWN, { Y: '#FFD24A', R: '#E23A3A', W: '#FFF6C8', K: '#7A4A08' }), lineC = '#0A1226', hat = P.sprite(HAT, { R: '#E2283A', W: '#FFFFFF', K: '#0A1226' });
    for (i = 0; i < n; i++) {
      var c = cv(fr.f[i].width, fr.f[i].height + up), x = c.getContext('2d'); x.drawImage(fr.f[i], 0, up);
      if (e) {
        var q = C.warp(sp, e.x, e.y, i / n, gain), ex = Math.round(q[0] * ua + fr.ox / kp), ey = Math.round(q[1] * ua + fr.oy / kp) + up, r = Math.max(1, Math.round(e.r * ua));
        if (what.patch) { x.fillStyle = '#10131C'; x.fillRect(ex - r - 1, ey - r - 1, r * 2 + 2, r * 2 + 2); x.fillRect(ex - r - 4, ey - r - 2, r * 2 + 9, 1); x.fillStyle = '#3A4050'; x.fillRect(ex - r, ey - r - 1, 1, 1); }
        if (what.crown) { var ty = ey - r - 2, im = x.getImageData(Math.max(0, ex), 0, 1, c.height).data, yy; for (yy = 0; yy < c.height; yy++) if (im[yy * 4 + 3]) { ty = yy; break; } x.drawImage(crown, ex - 3, Math.max(0, ty - 3)); }
        if (what.hat) { var ty2 = ey - r - 2, im2 = x.getImageData(Math.max(0, ex), 0, 1, c.height).data, y2; for (y2 = 0; y2 < c.height; y2++) if (im2[y2 * 4 + 3]) { ty2 = y2; break; } x.drawImage(hat, ex - 4, Math.max(0, ty2 - 4)); }
      }
      out.f.push(c);
    }
    return out;
  };
  // a small picture typed by hand: rows of letters, each letter a colour ('.' = nothing)
  P.sprite = function (rows, pal) { var c = cv(rows[0].length, rows.length), x = c.getContext('2d'); rows.forEach(function (r, y) { for (var i = 0; i < r.length; i++) if (pal[r[i]]) { x.fillStyle = pal[r[i]]; x.fillRect(i, y, 1, 1); } }); return c; };
  // lines drawn with soft edges on their own small layer become hard pixels
  P.crisp = function (c) { var x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height), d = im.data, i; for (i = 3; i < d.length; i += 4) d[i] = d[i] >= 100 ? 255 : 0; x.putImageData(im, 0, 0); };
  // grown to screen pixels without smoothing. k = screen pixels per art pixel
  P.up = function (c, k) { var o = cv(c.width * k, c.height * k), x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o; };
})();
