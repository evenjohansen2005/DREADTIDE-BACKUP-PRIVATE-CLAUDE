/* lab/wild/lib.js: the tiny pixel engine both slices and the six stills share. Low-res 320x180 art buffer shown at x4 (the 4 px art grid),
   text drawn at full size on top (never under 20 px). Fixed 60 Hz steps, so a robot can step time and film strips repeat exactly. */
(function () {
  'use strict';
  var W = window.W = { LW: 320, LH: 180, S: 4, t: 0, frame: 0, stopT: 0, slow: 1, parts: [], nums: [], texts: [], btns: [], cam: { x: 160, y: 90, z: 1, tr: 0, sx: 0, sy: 0 }, flash: 0, flashCol: '#fff', inv: 0, errors: [] };
  var seed = 12345; W.seed = function (s) { seed = s; };
  W.rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  W.rr = function (a, b) { return a + (b - a) * W.rnd(); };
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  W.cv = cv;
  W.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  W.lerp = function (a, b, t) { return a + (b - a) * t; };
  W.ease = { out: function (t) { return 1 - (1 - t) * (1 - t) * (1 - t); }, in_: function (t) { return t * t * t; }, io: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, back: function (t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
  W.seg = function (t, a, b) { return W.clamp((t - a) / (b - a), 0, 1); };

  /* ---------- sprites from hand-placed rows ---------- */
  W.spr = function (rows, pal) {
    var h = rows.length, w = 0, i, x, y; for (i = 0; i < h; i++) w = Math.max(w, rows[i].length);
    var c = cv(w, h), g = c.getContext('2d');
    for (y = 0; y < h; y++) for (x = 0; x < rows[y].length; x++) { var ch = rows[y][x]; if (ch === '.' || ch === ' ' || !pal[ch]) continue; g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); }
    return c;
  };
  W.white = function (c, col) { var o = cv(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col || '#fff'; g.fillRect(0, 0, o.width, o.height); return o; };
  W.outline = function (c, col) {       /* a 1 px dark line round the outside, in place */
    var g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, m = new Uint8Array(w * h), i, x, y;
    for (i = 0; i < w * h; i++) m[i] = a[i * 4 + 3] > 0 ? 1 : 0;
    var r = parseInt(col.substr(1, 2), 16), gg = parseInt(col.substr(3, 2), 16), b = parseInt(col.substr(5, 2), 16);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (m[i]) continue; if ((x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w])) { a[i * 4] = r; a[i * 4 + 1] = gg; a[i * 4 + 2] = b; a[i * 4 + 3] = 255; } }
    g.putImageData(d, 0, 0); return c;
  };
  W.draw = function (g, c, x, y, flip, sc) { sc = sc || 1; x = Math.round(x); y = Math.round(y); if (flip) { g.save(); g.translate(x + c.width * sc, y); g.scale(-sc, sc); g.drawImage(c, 0, 0); g.restore(); } else if (sc !== 1) g.drawImage(c, x, y, c.width * sc, c.height * sc); else g.drawImage(c, x, y); };
  W.pline = function (g, x0, y0, x1, y1, th, col) {     /* a hard pixel line, th px thick */
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); g.fillStyle = col;
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy, o = Math.floor(th / 2), n = 0;
    while (n++ < 2000) { g.fillRect(x0 - o, y0 - o, th, th); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
  };
  W.rect = function (g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  W.disc = function (g, cx, cy, r, col) { g.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r); for (var y = -r; y <= r; y++) { var w = Math.round(Math.sqrt(r * r - y * y + r * .8)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } };
  W.ring = function (g, cx, cy, r, th, col) { g.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); var n = Math.max(12, Math.round(r * 6.3)); for (var i = 0; i < n; i++) { var a = i / n * 6.2832; g.fillRect(Math.round(cx + Math.cos(a) * r - th / 2), Math.round(cy + Math.sin(a) * r - th / 2), th, th); } };

  /* ---------- particles and numbers ---------- */
  W.burst = function (x, y, n, o) { o = o || {}; for (var i = 0; i < n; i++) { var a = (o.a0 || 0) + W.rnd() * (o.arc || 6.2832), s = W.rr(o.s0 || 20, o.s1 || 90); W.parts.push({ x: x, y: y, vx: Math.cos(a) * s + (o.vx || 0), vy: Math.sin(a) * s + (o.vy || 0), g: o.g === undefined ? 160 : o.g, life: W.rr(o.l0 || .25, o.l1 || .6), t: 0, col: o.cols ? o.cols[(W.rnd() * o.cols.length) | 0] : (o.col || '#fff'), sz: o.sz || (W.rnd() < .3 ? 2 : 1), drag: o.drag || 0, line: o.line }); } };
  W.num = function (txt, x, y, o) { o = o || {}; W.nums.push({ txt: txt, x: x, y: y, vy: o.vy || -34, vx: o.vx || W.rr(-10, 10), t: 0, life: o.life || .9, size: o.size || 40, col: o.col || '#fff', big: o.big }); };
  W.shake = function (v) { W.cam.tr = Math.min(1, W.cam.tr + v); };
  W.stop = function (ms) { W.stopT = Math.max(W.stopT, ms / 1000); };
  W.hitFlash = function (n, col, inv) { W.flash = n; W.flashCol = col || '#fff'; W.inv = inv ? n : 0; };

  /* ---------- text (full size, pixel font, hard dark edge) ---------- */
  W.txt = function (s, x, y, size, col, o) { W.texts.push({ s: String(s), x: x, y: y, size: size, col: col || '#fff', o: o || {} }); };
  function drawTxt(c, T, camT) {
    var o = T.o, x = T.x * 4, y = T.y * 4; if (o.world) { var p = camT(T.x, T.y); x = p[0]; y = p[1]; }
    var size = Math.max(20, Math.round(T.size * (o.scale || 1)));
    c.font = size + "px 'Jersey 25', 'Courier New', monospace"; c.textAlign = o.align || 'center'; c.textBaseline = o.base || 'middle';
    c.globalAlpha = o.alpha === undefined ? 1 : o.alpha; var e = o.edge === undefined ? Math.max(3, Math.round(size / 14)) : o.edge;
    if (e) { c.fillStyle = o.edgeCol || '#0b0a14'; for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) if (dx || dy) c.fillText(T.s, x + dx * e, y + dy * e); c.fillText(T.s, x, y + e * 2); }
    c.fillStyle = T.col; c.fillText(T.s, x, y); c.globalAlpha = 1;
  }

  /* ---------- buttons (canvas, chunky) ---------- */
  W.btn = function (id, x, y, w, h, fn) { W.btns.push({ id: id, x: x, y: y, w: w, h: h, fn: fn }); };

  /* ---------- sound (reused files only; silent if blocked) ---------- */
  var SFX = {}, sfxBase = '../../../../../sea/sfx2/';
  W.sfx = function (n, vol) { try { if (W.mute) return; var a = SFX[n] || (SFX[n] = new Audio(sfxBase + n + '.webm')); var b = a.cloneNode(); b.volume = vol || .5; var p = b.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } };

  /* ---------- the loop ---------- */
  W.init = function (host, o) {
    var c = W.c = cv(1280, 720); c.style.cssText = 'display:block;width:1280px;height:720px;image-rendering:pixelated;cursor:pointer'; host.appendChild(c);
    W.x = c.getContext('2d'); W.lo = cv(320, 180); W.g = W.lo.getContext('2d'); W.x.imageSmoothingEnabled = false; W.update = o.update; W.render = o.render; W.ui = o.ui; W.onTap = o.tap;
    c.addEventListener('pointerdown', function (ev) { var r = c.getBoundingClientRect(), mx = (ev.clientX - r.left) * 1280 / r.width, my = (ev.clientY - r.top) * 720 / r.height, i; for (i = W.btns.length - 1; i >= 0; i--) { var b = W.btns[i]; if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) { try { b.fn(); } catch (e) { W.errors.push(String(e)); } return; } } if (W.onTap) try { W.onTap(mx / 4, my / 4); } catch (e) { W.errors.push(String(e)); } });
    window.addEventListener('keydown', function (ev) { if (ev.code === 'Space' && W.onKey) { ev.preventDefault(); W.onKey(); } });
    window.addEventListener('error', function (e) { W.errors.push(e.message); });
    W.frozen = /frozen=1/.test(location.search); W.mute = /mute=1/.test(location.search) || W.frozen;
    var last = performance.now(), acc = 0;
    function loop(now) { var dt = Math.min(.1, (now - last) / 1000); last = now; if (!W.frozen) { acc += dt; var n = 0; while (acc >= 1 / 60 && n++ < 6) { W.tick(1 / 60); acc -= 1 / 60; } W.paint(); } requestAnimationFrame(loop); }
    requestAnimationFrame(loop); W.paint();
  };
  W.tick = function (dt) {
    try {
      var cam = W.cam, i, p; W.frame++;
      cam.tr = Math.max(0, cam.tr - dt * 1.8); if (W.flash > 0) W.flash--; if (W.inv > 0) W.inv--;
      if (W.stopT > 0) { W.stopT -= dt; return; }
      dt *= W.slow; W.t += dt; W.update(dt);
      for (i = W.parts.length - 1; i >= 0; i--) { p = W.parts[i]; p.t += dt; if (p.t > p.life) { W.parts.splice(i, 1); continue; } p.vy += p.g * dt; if (p.drag) { p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; } p.x += p.vx * dt; p.y += p.vy * dt; }
      for (i = W.nums.length - 1; i >= 0; i--) { p = W.nums[i]; p.t += dt; if (p.t > p.life) { W.nums.splice(i, 1); continue; } p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    } catch (e) { W.errors.push(String(e && e.stack || e)); }
  };
  W.parts_draw = function (g) { for (var i = 0; i < W.parts.length; i++) { var p = W.parts[i]; g.fillStyle = p.col; if (p.line) { var l = Math.hypot(p.vx, p.vy) || 1, k = p.line * (1 - p.t / p.life); W.pline(g, p.x, p.y, p.x - p.vx / l * k, p.y - p.vy / l * k, p.sz, p.col); } else g.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz); } };
  W.paint = function () {
    try {
      var x = W.x, g = W.g, cam = W.cam; W.texts.length = 0; W.btns.length = 0;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 180); W.render(g);
      var sh = cam.tr * cam.tr, fx = W.frame, ox = Math.round(Math.sin(fx * 12.9898) * 43758.5453 % 1 * 7 * sh), oy = Math.round(Math.sin(fx * 78.233) * 12543.123 % 1 * 6 * sh);
      var z = cam.z, tx = W.clamp(Math.round(640 - cam.x * 4 * z), Math.round(1280 - 1280 * z), 0) + ox * 4, ty = W.clamp(Math.round(360 - cam.y * 4 * z), Math.round(720 - 720 * z), 0) + oy * 4;
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0b0a14'; x.fillRect(0, 0, 1280, 720); x.imageSmoothingEnabled = false;
      x.drawImage(W.lo, 0, 0, 320, 180, tx, ty, 1280 * z, 720 * z);
      var zw = 1280 * z, zh = 720 * z; x.drawImage(W.lo, 0, 0, 320, 1, tx, ty - 48, zw, 48); x.drawImage(W.lo, 0, 179, 320, 1, tx, ty + zh, zw, 48); x.drawImage(W.lo, 0, 0, 1, 180, tx - 48, ty, 48, zh); x.drawImage(W.lo, 319, 0, 1, 180, tx + zw, ty, 48, zh);
      if (W.inv > 0) { x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(0, 0, 1280, 720); x.globalCompositeOperation = 'source-over'; }
      else if (W.flash > 0) { x.fillStyle = W.flashCol; x.globalAlpha = W.flash > 1 ? .85 : .4; x.fillRect(0, 0, 1280, 720); x.globalAlpha = 1; }
      var camT = function (lx, ly) { return [tx + lx * 4 * z, ty + ly * 4 * z]; }; W.camT = camT;
      if (W.ui) W.ui(x, camT);
      for (var i = 0; i < W.texts.length; i++) drawTxt(x, W.texts[i], camT);
      for (i = 0; i < W.nums.length; i++) { var n = W.nums[i], k = n.t / n.life, pop = n.t < .1 ? 1.6 - n.t * 6 : 1; drawTxt(x, { s: n.txt, x: n.x, y: n.y, size: n.size * pop, col: n.col, o: { world: true, alpha: k > .75 ? 1 - (k - .75) * 4 : 1 } }, camT); }
    } catch (e) { W.errors.push(String(e && e.stack || e)); }
  };
  W.step = function (ms) { var n = Math.round(ms / (1000 / 60)); for (var i = 0; i < n; i++) W.tick(1 / 60); W.paint(); };
  /* a chunky pixel panel on the full-size layer (multiples of 4 px, no curves) */
  W.panel = function (x, X, Y, w, h, fill, edge, hi) { x.fillStyle = edge; x.fillRect(X + 4, Y, w - 8, h); x.fillRect(X, Y + 4, w, h - 8); x.fillStyle = fill; x.fillRect(X + 8, Y + 4, w - 16, h - 8); x.fillRect(X + 4, Y + 8, w - 8, h - 16); if (hi) { x.fillStyle = hi; x.fillRect(X + 8, Y + 4, w - 16, 4); } };
})();
