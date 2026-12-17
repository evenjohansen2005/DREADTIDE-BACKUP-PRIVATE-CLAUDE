// looks.js: 2D LOOKS for the creatures (the MODEL TOURNAMENT, owner 2026-12-14: "make tons of different variations and find yourself a winner").
// A look is a way to PAINT the same drawn creature: the flat colour drawing goes in, a lit, outlined picture comes out. Everything here happens when a
// frame is baked, so in Roblox it is simply the picture that gets uploaded.
// How the light is made: the shape is "blown up" like a cushion (thick where the body is wide, thin at fins), and that cushion is lit from the upper left.
(function () {
  'use strict';
  var C = window.CREATURES, K = window.LOOKS = {};
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ss(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  // exact distance to the nearest pixel outside the shape (Felzenszwalb)
  function edt1(f, n, d, v, z) {
    var k = 0, q, s; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (q = 1; q < n; q++) {
      s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (k = 0, q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  }
  function dist(mask, w, h) {
    var n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(w * h), x, y, i;
    for (i = 0; i < w * h; i++) g[i] = mask[i] ? 1e9 : 0;
    for (x = 0; x < w; x++) { for (y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (y = 0; y < h; y++) g[y * w + x] = d[y]; }
    for (y = 0; y < h; y++) { for (x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
    return g;
  }
  function blur(a, w, h, r, times) {
    var b = new Float64Array(w * h), x, y, t, s, i;
    for (t = 0; t < (times || 2); t++) {
      for (y = 0; y < h; y++) { s = 0; for (x = -r; x <= r; x++) s += a[y * w + cl(x, 0, w - 1)]; for (x = 0; x < w; x++) { b[y * w + x] = s / (2 * r + 1); s += a[y * w + cl(x + r + 1, 0, w - 1)] - a[y * w + cl(x - r, 0, w - 1)]; } }
      for (x = 0; x < w; x++) { s = 0; for (y = -r; y <= r; y++) s += b[cl(y, 0, h - 1) * w + x]; for (y = 0; y < h; y++) { a[y * w + x] = s / (2 * r + 1); s += b[cl(y + r + 1, 0, h - 1) * w + x] - b[cl(y - r, 0, h - 1) * w + x]; } }
    }
    return a;
  }

  // the flat drawing of a kind at a moment of its swim. ink: the width of the inner lines (0 = none). Returns {c, body, pad, ox, oy}
  K.flat = function (sp, ph, u, gain, o) {
    o = o || {}; var kx = o.kx || 1, ky = o.ky || 1, b = C.box(sp, gain), pad = Math.ceil(o.pad === undefined ? u * .05 + 8 : o.pad), w = Math.ceil((b.x1 - b.x0) * u * kx) + pad * 2, h = Math.ceil((b.y1 - b.y0) * u * ky) + pad * 2;
    var c = cv(w, h), x = c.getContext('2d'), oi = sp.ink, os = sp.shine, body = null, i, q;
    x.translate(pad - b.x0 * u * kx, pad - b.y0 * u * ky); x.scale(u * kx, u * ky); sp.ink = o.ink === undefined ? .006 : o.ink; sp.shine = 0; C.draw(x, sp, ph, o.mode || 'col', gain); sp.ink = oi; sp.shine = os;
    if (sp.bodyQ) {
      body = cv(w, h); x = body.getContext('2d'); x.translate(pad - b.x0 * u * kx, pad - b.y0 * u * ky); x.scale(u * kx, u * ky); x.beginPath();
      for (i = 0; i < sp.bodyQ.length; i++) { q = C.warp(sp, sp.bodyQ[i][0], sp.bodyQ[i][1], ph, gain); if (i) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); } x.closePath(); x.fillStyle = '#fff'; x.fill();
    }
    return { c: c, body: body, pad: pad, ox: pad - b.x0 * u * kx, oy: pad - b.y0 * u * ky, u: u };
  };

  // the cushion: height 0..1 and its slope, from the whole shape (thin) and the body (fat)
  function cushion(F, o) {
    var w = F.c.width, h = F.c.height, a = F.c.getContext('2d').getImageData(0, 0, w, h).data, m = new Uint8Array(w * h), i, D, H = new Float64Array(w * h), mx = 0, R;
    for (i = 0; i < w * h; i++) m[i] = a[i * 4 + 3] > 110 ? 1 : 0;
    D = dist(m, w, h); for (i = 0; i < w * h; i++) if (D[i] > mx) mx = D[i];
    R = Math.max(3, (o.finR || .05) * F.u);
    for (i = 0; i < w * h; i++) { var t = Math.min(1, D[i] / R); H[i] = (o.finH === undefined ? .3 : o.finH) * Math.sqrt(1 - (1 - t) * (1 - t)); }
    if (F.body) {
      var ab = F.body.getContext('2d').getImageData(0, 0, w, h).data, mb = new Uint8Array(w * h), Db, mb2 = 0;
      for (i = 0; i < w * h; i++) mb[i] = ab[i * 4 + 3] > 110 && m[i] ? 1 : 0;
      Db = dist(mb, w, h); for (i = 0; i < w * h; i++) if (Db[i] > mb2) mb2 = Db[i];
      var Rb = Math.max(4, mb2 * (o.bodyR || 1.02));
      for (i = 0; i < w * h; i++) if (mb[i]) { var tb = Math.min(1, Db[i] / Rb), hb = Math.sqrt(1 - (1 - tb) * (1 - tb)) * (o.bodyH || 1); if (hb > H[i]) H[i] = hb; }
      mx = Math.max(mx, mb2);
    } else { var Ra = Math.max(4, mx * 1.02); for (i = 0; i < w * h; i++) { var ta = Math.min(1, D[i] / Ra), ha = Math.sqrt(1 - (1 - ta) * (1 - ta)) * .85; if (ha > H[i]) H[i] = ha; } }
    blur(H, w, h, Math.max(1, Math.round(F.u * (o.soft || .008))), 2);
    return { w: w, h: h, a: a, m: m, D: D, H: H, depth: mx };
  }

  // paint: lit colours from the flat drawing and the cushion. kind: 'cel' (two flat tones, a hard shine) or 'soft' (round, glossy)
  K.paint = function (F, o) {
    o = o || {}; var Q = cushion(F, o), w = Q.w, h = Q.h, a = Q.a, H = Q.H, D = Q.D, out = cv(w, h), x = out.getContext('2d'), im = x.createImageData(w, h), d = im.data, i, px, py;
    var lx = -.42, ly = -.72, lz = .55, ll = Math.hypot(lx, ly, lz); lx /= ll; ly /= ll; lz /= ll;
    var hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz); hx /= hl; hy /= hl; hz /= hl;
    var zs = (o.bulge || 1.15) * Q.depth, cel = o.kind !== 'soft', sh = o.shadow || [.56, .60, .84], shT = o.shT === undefined ? .40 : o.shT, rimW = Math.max(2, F.u * (o.rim || .022));
    for (py = 0; py < h; py++) for (px = 0; px < w; px++) {
      i = py * w + px; var j = i * 4; if (!a[j + 3]) continue;
      var gx = (H[py * w + Math.min(w - 1, px + 1)] - H[py * w + Math.max(0, px - 1)]) * .5 * zs, gy = (H[Math.min(h - 1, py + 1) * w + px] - H[Math.max(0, py - 1) * w + px]) * .5 * zs, nl = Math.hypot(gx, gy, 1), nx = -gx / nl, ny = -gy / nl, nz = 1 / nl;
      var dif = nx * lx + ny * ly + nz * lz, sp = Math.max(0, nx * hx + ny * hy + nz * hz), r = a[j] / 255, g = a[j + 1] / 255, b = a[j + 2] / 255, k, lit;
      if (cel) {
        k = ss(shT - .025, shT + .025, dif);                                                   // one hard edge between light and shadow
        r *= sh[0] + (1 - sh[0]) * k; g *= sh[1] + (1 - sh[1]) * k; b *= sh[2] + (1 - sh[2]) * k;
        var bounce = ss(.25, .6, nx * .45 + ny * .8) * (1 - ss(rimW * .6, rimW * 1.4, D[i])) * (o.bounce === undefined ? .55 : o.bounce);   // light from the sea below, along the lower edge
        r += (.30 - r) * bounce * .5; g += (.78 - g) * bounce; b += (1 - b) * bounce;
        var top = ss(.5, .8, -ny * .9 - nx * .3) * (1 - ss(rimW * .5, rimW * 1.1, D[i])) * (o.toplight === undefined ? .5 : o.toplight);     // sun on the upper edge
        r += (1 - r) * top; g += (1 - g) * top; b += (.92 - b) * top;
        lit = ss(o.specT || .972, (o.specT || .972) + .006, sp) * (H[i] > .45 ? 1 : 0) * (o.spec === undefined ? .78 : o.spec);
        r += (1 - r) * lit; g += (1 - g) * lit; b += (1 - b) * lit;
      } else {
        k = .50 + .62 * Math.max(0, dif) + .10 * nz; r *= k; g *= k; b *= k * 1.02;
        var fr = Math.pow(1 - nz, 2.2); r += (.45 - r) * fr * .55 * (ny > 0 ? 1 : .4); g += (.80 - g) * fr * .55 * (ny > 0 ? 1 : .4); b += (1 - b) * fr * .55 * (ny > 0 ? 1 : .4);
        lit = Math.pow(sp, o.gloss || 60) * (o.spec === undefined ? .9 : o.spec) + Math.pow(sp, 9) * .10; r += (1 - r) * Math.min(1, lit); g += (1 - g) * Math.min(1, lit); b += (1 - b) * Math.min(1, lit);
      }
      d[j] = cl(r, 0, 1) * 255; d[j + 1] = cl(g, 0, 1) * 255; d[j + 2] = cl(b, 0, 1) * 255; d[j + 3] = a[j + 3];
    }
    x.putImageData(im, 0, 0); return out;
  };

  // a line round the outside: the picture stamped in a ring under itself and darkened (so the line keeps a little of the colour it borders)
  K.outline = function (c, wd, col, keep) {
    var o = cv(c.width, c.height), x = o.getContext('2d'), i, n = Math.max(12, Math.ceil(wd * 5));
    for (i = 0; i < n; i++) x.drawImage(c, Math.cos(i / n * 6.2832) * wd, Math.sin(i / n * 6.2832) * wd);
    if (wd > 3) for (i = 0; i < n; i++) x.drawImage(c, Math.cos(i / n * 6.2832) * wd * .5, Math.sin(i / n * 6.2832) * wd * .5);
    x.globalCompositeOperation = 'source-atop'; x.globalAlpha = keep === undefined ? .86 : 1 - keep; x.fillStyle = col || '#081228'; x.fillRect(0, 0, o.width, o.height); x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over'; x.drawImage(c, 0, 0); return o;
  };
  K.under = function (c, wd, col) {      // a plain rim under everything (the white "sticker" edge)
    var o = cv(c.width, c.height), x = o.getContext('2d'), i, n = Math.max(16, Math.ceil(wd * 5));
    for (i = 0; i < n; i++) x.drawImage(c, Math.cos(i / n * 6.2832) * wd, Math.sin(i / n * 6.2832) * wd);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height); x.globalCompositeOperation = 'source-over'; x.drawImage(c, 0, 0); return o;
  };
  K.pixel = function (c, k, levels) {    // big square pixels: shrink, flatten the colours to a few steps, grow back without smoothing
    var w = Math.ceil(c.width / k), h = Math.ceil(c.height / k), s = cv(w, h), x = s.getContext('2d'), im, d, i, q = 255 / ((levels || 6) - 1);
    x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, h); im = x.getImageData(0, 0, w, h); d = im.data;
    for (i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) { d[i + 3] = 0; continue; } d[i] = Math.round(d[i] / q) * q; d[i + 1] = Math.round(d[i + 1] / q) * q; d[i + 2] = Math.round(d[i + 2] / q) * q; d[i + 3] = 255; }
    x.putImageData(im, 0, 0); var o1 = cv(w, h), x1 = o1.getContext('2d');
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (p) { x1.drawImage(s, p[0], p[1]); }); x1.globalCompositeOperation = 'source-in'; x1.fillStyle = '#0A1226'; x1.fillRect(0, 0, w, h); x1.globalCompositeOperation = 'source-over'; x1.drawImage(s, 0, 0);
    var o = cv(w * k, h * k), xo = o.getContext('2d'); xo.imageSmoothingEnabled = false; xo.drawImage(o1, 0, 0, w * k, h * k); return o;
  };

  // the looks in the tournament. Each: function(sp, ph, u, gain) -> canvas
  K.LOOKS = {
    flat: function (sp, ph, u, g) { var b = C.box(sp, g), c = cv(Math.ceil((b.x1 - b.x0) * u) + 20, Math.ceil((b.y1 - b.y0) * u) + 20), x = c.getContext('2d'); x.translate(10 - b.x0 * u, 10 - b.y0 * u); x.scale(u, u); C.draw(x, sp, ph, 'col', g); return c; },
    cel: function (sp, ph, u, g) { var F = K.flat(sp, ph, u, g); return K.outline(K.paint(F, { kind: 'cel' }), Math.max(1.6, u * .009), '#081228'); },
    celbold: function (sp, ph, u, g) { var F = K.flat(sp, ph, u, g, { ink: .008 }); return K.outline(K.paint(F, { kind: 'cel', shT: .46, spec: .9 }), Math.max(2.4, u * .016), '#081228', .08); },
    chunky: function (sp, ph, u, g) { var F = K.flat(sp, ph, u * 1.02, g, { kx: .80, ky: 1.12, ink: .008 }); return K.outline(K.paint(F, { kind: 'cel', shT: .46, spec: .9 }), Math.max(2.4, u * .016), '#081228', .08); },
    soft: function (sp, ph, u, g) { var F = K.flat(sp, ph, u, g, { ink: .004 }); return K.outline(K.paint(F, { kind: 'soft' }), Math.max(1.2, u * .006), '#0B1E3C', .25); },
    softnoline: function (sp, ph, u, g) { var F = K.flat(sp, ph, u, g, { ink: 0 }); return K.paint(F, { kind: 'soft', gloss: 90 }); },
    sticker: function (sp, ph, u, g) { var F = K.flat(sp, ph, u, g, { ink: .008, pad: u * .07 + 10 }); return K.under(K.outline(K.paint(F, { kind: 'cel', shT: .46 }), Math.max(2, u * .012), '#081228', .08), Math.max(3, u * .02), '#FFFFFF'); },
    pixel: function (sp, ph, u, g) { var k = Math.max(3, Math.round(u / 62)), F = K.flat(sp, ph, u, g, { ink: 0 }); return K.pixel(K.paint(F, { kind: 'cel', bounce: .3, toplight: .3 }), k, 6); }
  };
})();
