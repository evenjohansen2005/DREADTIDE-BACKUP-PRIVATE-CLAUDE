/* BUTTONS3 / BIG (brief 025, seat toy-maker): "THE BIG BUTTON AND THE BIG MOMENT". Seven takes selling AUTO FISH (R$ 149 Robux, one time).
   One 640x360 art buffer shown at 2x on a 1280x720 canvas. Everything here is placeholder; numbers are knobs in K.
   Robots: window.BB (take, pause, advance, rect, state, reset), window.BB_READY. A toy: no money, no Roblox calls. */
(function () {
  'use strict';
  var W = 640, H = 360, DOCK = 322, WATER = 156;
  var K = { price: 149, word: 'Robux', catchMs: 3500, tryMs: 15000, sleepH: 8, startFish: 128 };
  K.night = Math.round(K.sleepH * 3600000 / K.catchMs);            /* fish in one night at the normal pace: auto fishes, it does not fish faster */
  var PRICE = 'R$ ' + K.price, PRICEW = PRICE + ' ' + K.word;
  var RB = ['#ff3d6e', '#ff8c2e', '#ffd93b', '#4fe36b', '#2fd0ff', '#4f7bff', '#b45cff'];
  var RBD = ['#9e1640', '#a4501a', '#a08214', '#1f8a38', '#1678a0', '#2340a0', '#6a28a0'];
  var INK = '#160d24', GOLD = '#ffc93a', GOLDD = '#b97a10';
  var FISHC = [['#ff7a3c', '#ffd2a0'], ['#3cc8ff', '#c8f4ff'], ['#ffd23a', '#fff3b0'], ['#ff5aa8', '#ffd0e8'], ['#6ee36b', '#d8ffc8'], ['#b46cff', '#ead6ff']];

  var cv, out, buf, g, me = null, paused = false, last = 0, S = null, errors = [];
  var mouse = { x: -999, y: -999 };

  /* ---------- pixel helpers ---------- */
  function R(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(p) { p = Math.max(0, Math.min(1, p)); return 1 - (1 - p) * (1 - p) * (1 - p); }
  function back(p) { p = Math.max(0, Math.min(1, p)); var c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }
  function rPath(x, y, w, h, n) {               /* rounded rect made of whole-pixel rows (crisp fill and clip) */
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    var p = new Path2D(); n = Math.min(n, Math.floor(h / 2), Math.floor(w / 2));
    p.rect(x, y + n, w, h - 2 * n);
    for (var i = 0; i < n; i++) { var d = n - i - 0.5, ins = Math.round(n - Math.sqrt(Math.max(0, n * n - d * d))); p.rect(x + ins, y + i, w - 2 * ins, 1); p.rect(x + ins, y + h - 1 - i, w - 2 * ins, 1); }
    return p;
  }
  function fillP(p, c) { g.fillStyle = c; g.fill(p); }
  function line(x0, y0, x1, y1, c, t) {         /* Bresenham, square brush t */
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); t = t || 1; g.fillStyle = c;
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, o = Math.floor(t / 2);
    for (var k = 0; k < 2000; k++) { g.fillRect(x0 - o, y0 - o, t, t); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  function sag(x0, y0, x1, y1, s, c) {          /* a fishing line that hangs a little */
    var n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4)), px = x0, py = y0;
    for (var i = 1; i <= n; i++) { var u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * s; line(px, py, x, y, c, 1); px = x; py = y; }
  }
  function disc(cx, cy, r, c) { g.fillStyle = c; for (var y = -r; y <= r; y++) { var w = Math.round(Math.sqrt(r * r - y * y + r * 0.6)); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } }
  function star(x, y, s, c) { x = Math.round(x); y = Math.round(y); s = Math.round(s); if (s <= 0) return; R(x - s, y, 2 * s + 1, 1, c); R(x, y - s, 1, 2 * s + 1, c); if (s > 2) R(x - 1, y - 1, 3, 3, c); R(x, y, 1, 1, '#ffffff'); }

  /* ---------- the rainbow (the Robux colour) ---------- */
  var RT, RTD;
  function makeRainbow(cols, bw) {
    var c = document.createElement('canvas'); c.width = 1100; c.height = 420; var x = c.getContext('2d'), d = x.createImageData(1100, 420), a = d.data, rgb = cols.map(hex), P = cols.length * bw;
    for (var y = 0; y < 420; y++) for (var i = 0; i < 1100; i++) {
      var v = (i + Math.floor(y * 0.7)) % P, b = Math.floor(v / bw), f = v % bw, col = rgb[b];
      if (f === 0 && ((i + y) & 1)) col = rgb[(b + cols.length - 1) % cols.length];          /* a dithered seam, never a smooth gradient */
      var o = (y * 1100 + i) * 4; a[o] = col[0]; a[o + 1] = col[1]; a[o + 2] = col[2]; a[o + 3] = 255;
    }
    x.putImageData(d, 0, 0); return c;
  }
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function rainbowIn(p, x, y, w, h, t, dark, speed) {
    g.save(); g.clip(p); var off = Math.floor((t * (speed || 0.02)) % 70); g.drawImage(dark ? RTD : RT, 70 - off + 140, 0, Math.min(w + 2, 900), Math.min(h + 2, 410), Math.round(x), Math.round(y), Math.min(w + 2, 900), Math.min(h + 2, 410)); g.restore();
  }
  function sweep(p, x, y, w, h, ph) {           /* one white diagonal band crossing; ph 0..1 */
    if (ph < 0 || ph > 1) return; g.save(); g.clip(p); var sx = x - h + ph * (w + h * 2);
    for (var r = 0; r < h; r++) { var xx = Math.round(sx + (h - r) * 0.8); R(xx, y + r, 7, 1, '#ffffff'); R(xx + 7, y + r, 4, 1, '#fff6c8'); R(xx - 3, y + r, 3, 1, '#fff6c8'); }
    g.restore();
  }

  /* ---------- text: Jersey 25 thresholded to whole pixels with an outline and a drop ---------- */
  var TC = new Map();
  function tsprite(s, size, col, ol, olw) {
    var key = s + '|' + size + '|' + col + '|' + ol + '|' + olw, hit = TC.get(key); if (hit) return hit;
    var m = document.createElement('canvas').getContext('2d'); m.font = size + 'px "Jersey 25"';
    var tw = Math.ceil(m.measureText(s).width), pad = olw + 3, w = tw + pad * 2, h = Math.ceil(size * 1.3) + pad * 2, base = pad + Math.round(size * 0.95);
    var t = document.createElement('canvas'); t.width = w; t.height = h; var x = t.getContext('2d');
    x.font = size + 'px "Jersey 25"'; x.fillStyle = '#000'; x.fillText(s, pad, base);
    var d = x.getImageData(0, 0, w, h), a = d.data, M = new Uint8Array(w * h), i, j, yy, xx;
    for (i = 0; i < w * h; i++) M[i] = a[i * 4 + 3] > 120 ? 1 : 0;
    var O = new Uint8Array(w * h);
    if (olw) for (yy = 0; yy < h; yy++) for (xx = 0; xx < w; xx++) {
      if (M[yy * w + xx]) continue; var hitO = 0;
      for (var dy = -olw; dy <= olw + 1 && !hitO; dy++) for (var dx = -olw; dx <= olw && !hitO; dx++) {
        if (olw > 1 && Math.abs(dx) === olw && (dy === -olw || dy === olw + 1)) continue;
        var sy = yy - dy, sx = xx - dx; if (sy >= 0 && sy < h && sx >= 0 && sx < w && M[sy * w + sx]) hitO = 1;
      }
      O[yy * w + xx] = hitO;
    }
    var c1 = hex(col), c2 = hex(ol || '#000000'), od = x.createImageData(w, h), o = od.data, top = h, bot = 0, lft = w, rgt = 0;
    for (i = 0; i < w * h; i++) { var cc = M[i] ? c1 : O[i] ? c2 : null; if (!cc) continue; o[i * 4] = cc[0]; o[i * 4 + 1] = cc[1]; o[i * 4 + 2] = cc[2]; o[i * 4 + 3] = 255; yy = Math.floor(i / w); xx = i % w; if (yy < top) top = yy; if (yy > bot) bot = yy; if (xx < lft) lft = xx; if (xx > rgt) rgt = xx; }
    x.clearRect(0, 0, w, h); x.putImageData(od, 0, 0);
    var capH = Math.round(size * 0.62);
    hit = { c: t, x0: lft, w: rgt - lft + 1, y0: top, h: bot - top + 1, base: base, capH: capH };
    if (TC.size > 900) TC.clear(); TC.set(key, hit); return hit;
  }
  /* draws s with its cap-height centred on cy; align 'c' | 'l' | 'r'. Returns its width. */
  function tx(s, x, cy, size, col, ol, olw, align) {
    var sp = tsprite(s, size, col, ol || INK, olw === undefined ? 2 : olw), dx = align === 'l' ? x : align === 'r' ? x - sp.w : x - Math.floor(sp.w / 2);
    var top = Math.round(cy + sp.capH / 2) - (sp.base - sp.y0);
    g.drawImage(sp.c, sp.x0, sp.y0, sp.w, sp.h, Math.round(dx), top, sp.w, sp.h); return sp.w;
  }
  function tw(s, size, olw) { return tsprite(s, size, '#ffffff', INK, olw === undefined ? 2 : olw).w; }

  /* ---------- sprites: fish, the golden reel (THE PRIZE) ---------- */
  var SC = new Map();
  function fishSpr(w, ci) {
    var key = 'f' + w + '|' + ci, hit = SC.get(key); if (hit) return hit;
    var h = Math.max(5, Math.round(w * 0.56)), c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2; var x = c.getContext('2d');
    var body = FISHC[ci][0], belly = FISHC[ci][1], M = [];
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
      var ex = (xx + 0.5 - w * 0.56) / (w * 0.42), ey = (yy + 0.5 - h / 2) / (h / 2), inBody = ex * ex + ey * ey <= 1;
      var tx0 = xx + 0.5, inTail = tx0 < w * 0.24 && Math.abs(yy + 0.5 - h / 2) < (w * 0.24 - tx0) * 1.25 + 0.6;
      if (inBody || inTail) M.push([xx, yy, inTail && !inBody ? 2 : ey > 0.25 ? 1 : 0]);
    }
    var set = {}; M.forEach(function (p) { set[p[0] + ',' + p[1]] = 1; });
    x.fillStyle = INK; M.forEach(function (p) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!set[(p[0] + d[0]) + ',' + (p[1] + d[1])]) x.fillRect(p[0] + d[0] + 1, p[1] + d[1] + 1, 1, 1); }); });
    M.forEach(function (p) { x.fillStyle = p[2] === 1 ? belly : p[2] === 2 ? RBD[[1, 4, 2, 0, 3, 6][ci]] : body; x.fillRect(p[0] + 1, p[1] + 1, 1, 1); });
    x.fillStyle = '#ffffff'; x.fillRect(Math.round(w * 0.74) + 1, Math.round(h * 0.3) + 1, Math.max(1, Math.round(w / 10)), Math.max(1, Math.round(w / 10)));
    x.fillStyle = INK; x.fillRect(Math.round(w * 0.74) + 1 + Math.max(1, Math.round(w / 10)) - 1, Math.round(h * 0.3) + 1, 1, 1);
    if (w >= 14) { x.fillStyle = '#ffffff'; x.fillRect(Math.round(w * 0.45), 2, Math.round(w * 0.2), 1); }
    SC.set(key, c); return c;
  }
  /* fish at x,y (centre), quarter-turn q (0..3), flip */
  function fish(x, y, w, ci, q, flip) {
    var s = fishSpr(w, ci % FISHC.length); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate((q || 0) * Math.PI / 2); if (flip) g.scale(-1, 1);
    g.drawImage(s, -Math.floor(s.width / 2), -Math.floor(s.height / 2)); g.restore();
  }
  function reelSpr(r, fr) {
    var key = 'r' + r + '|' + fr, hit = SC.get(key); if (hit) return hit;
    var n = 2 * r + 3, c = document.createElement('canvas'); c.width = n; c.height = n; var x = c.getContext('2d'), cx = r + 1.5, hub = Math.max(2, r * 0.32);
    for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) {
      var dx = xx + 0.5 - cx, dy = yy + 0.5 - cx, d = Math.hypot(dx, dy); if (d > r + 0.5) continue;
      var col;
      if (d > r - 1) col = '#4a2a06';
      else if (d > r - Math.max(2, r * 0.22)) col = (dx + dy < -r * 0.5) ? '#fff3a6' : (dx + dy > r * 0.6) ? GOLDD : GOLD;
      else if (d < hub) col = d > hub - 1 ? '#4a2a06' : '#7a4a0a';
      else {
        col = '#e8a520'; var a = Math.atan2(dy, dx);
        for (var k = 0; k < 4; k++) { var sa = fr * (Math.PI / 2) / 8 + k * Math.PI / 2, df = Math.atan2(Math.sin(a - sa), Math.cos(a - sa)); if (Math.abs(df) * d < 1.4) col = '#fff0a0'; }
        if (dx + dy > r * 0.9 && col === '#e8a520') col = '#cf8c16';
      }
      x.fillStyle = col; x.fillRect(xx, yy, 1, 1);
    }
    SC.set(key, c); return c;
  }
  /* THE PRIZE: the golden auto reel with its rod. ang = spin (radians), tip = rod tip; returns the tip */
  function prize(cx, cy, r, ang, tipx, tipy, t) {
    line(cx, cy, tipx, tipy, '#4a2a06', Math.max(3, Math.round(r / 4) + 2));
    line(cx, cy, tipx, tipy, GOLD, Math.max(1, Math.round(r / 4)));
    for (var i = 1; i <= 3; i++) { var u = i / 4; R(cx + (tipx - cx) * u - 1, cy + (tipy - cy) * u - 1, 3, 3, '#fff3a6'); }
    var fr = ((Math.floor(ang / (Math.PI / 2) * 8) % 8) + 8) % 8, s = reelSpr(r, fr); g.drawImage(s, Math.round(cx - r - 1.5), Math.round(cy - r - 1.5));
    var ka = ang * 1.0, kx = cx + Math.cos(ka) * (r + 1), ky = cy + Math.sin(ka) * (r + 1); line(cx, cy, kx, ky, '#4a2a06', Math.max(2, Math.round(r / 6)));
    disc(kx, ky, Math.max(2, Math.round(r / 5)), '#4a2a06'); disc(kx, ky, Math.max(1, Math.round(r / 5) - 1), '#fff3a6');
    var gs = Math.max(2, Math.round(r * 0.22)), gc = RB[Math.floor(t / 140) % 7];                     /* the rainbow gem: this is a Robux thing */
    R(cx - gs, cy - gs, gs * 2, gs * 2, INK); R(cx - gs + 1, cy - gs + 1, gs * 2 - 2, gs * 2 - 2, gc); R(cx - gs + 1, cy - gs + 1, 1, 1, '#ffffff');
    R(tipx - 1, tipy - 1, 3, 3, '#fff3a6');
    return { x: tipx, y: tipy };
  }

  /* ---------- particles and flying fish ---------- */
  function puff(x, y, n, kind, spd, cols) {
    for (var i = 0; i < n; i++) { var a = rnd(0, Math.PI * 2), v = rnd(0.3, 1) * (spd || 2); S.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === 'drop' ? 1.5 : 0), g: kind === 'drop' ? 0.12 : kind === 'fish' ? 0.14 : 0.02, life: rnd(400, 900), age: 0, kind: kind, c: cols ? cols[i % cols.length] : '#ffffff', ci: i % 6, q: 0 }); }
  }
  function fountain(x, y, n, spread, up, w) {
    for (var i = 0; i < n; i++) S.parts.push({ x: x, y: y, vx: rnd(-spread, spread), vy: -rnd(up * 0.7, up), g: 0.11, life: 1500, age: 0, kind: 'fish', ci: Math.floor(rnd(0, 6)), q: 0, w: w || 10, floor: DOCK - 4 });
  }
  function fly(x0, y0, x1, y1, ci, dur, onLand, w) { S.flies.push({ x0: x0, y0: y0, x1: x1, y1: y1, ci: ci, age: 0, dur: dur, land: onLand, w: w || 12 }); }
  function stepParts(dt) {
    var k = dt / 16.67;
    S.parts = S.parts.filter(function (p) {
      p.age += dt; p.x += p.vx * k; p.y += p.vy * k; p.vy += p.g * k;
      if (p.kind === 'fish') { p.q = Math.floor(p.age / 90) % 4; if (p.y > (p.floor || WATER + 6) && p.vy > 0) { if (p.y < DOCK) puff(p.x, p.floor ? p.floor : WATER + 4, 3, 'drop', 1.2, ['#c8f4ff', '#ffffff']); return false; } }
      return p.age < p.life;
    });
    S.flies = S.flies.filter(function (f) { f.age += dt; if (f.age >= f.dur) { if (f.land) f.land(); return false; } return true; });
  }
  function drawParts() {
    S.parts.forEach(function (p) {
      var u = p.age / p.life;
      if (p.kind === 'fish') fish(p.x, p.y, p.w || 10, p.ci, p.q, p.vx < 0);
      else if (p.kind === 'star') star(p.x, p.y, Math.round(3 * (1 - u)) + 1, p.c);
      else if (p.kind === 'drop') R(p.x, p.y, 2, 2, p.c);
      else R(p.x, p.y, u < 0.5 ? 3 : 2, u < 0.5 ? 3 : 2, p.c);
    });
    S.flies.forEach(function (f) {
      var u = ease(f.age / f.dur), x = f.x0 + (f.x1 - f.x0) * u, y = f.y0 + (f.y1 - f.y0) * u - Math.sin(u * Math.PI) * 60;
      fish(x, y, f.w, f.ci, Math.floor(f.age / 80) % 4, f.x1 < f.x0);
    });
  }

  /* ---------- the fishing scene mock (own, simple) ---------- */
  var SKY = ['#2b2255', '#3f2a68', '#5c3278', '#86407c', '#b44f74', '#dc6666', '#f2905e', '#ffbe6a'];
  var NIGHT = ['#060a1e', '#0a1028', '#0e1632', '#121c3c', '#172446', '#1c2c50', '#22365c', '#2a4068'];
  var SEA = ['#56e0e8', '#3fcde0', '#2db6d6', '#219ac4', '#1a80b0', '#16689a', '#125486'];
  function drawScene(night) {
    var bands = night ? NIGHT : SKY, bh = Math.ceil(WATER / bands.length), i, x;
    for (i = 0; i < bands.length; i++) { R(0, i * bh, W, bh, bands[i]); if (i) for (x = (i & 1); x < W; x += 2) R(x, i * bh, 1, 1, bands[i - 1]); }
    if (!night) { disc(486, 140, 24, '#ffd86e'); disc(486, 140, 20, '#ffeaa0'); disc(486, 140, 14, '#fff6d0'); }
    else { for (i = 0; i < 40; i++) { var sx = (i * 97) % W, sy = (i * 53) % (WATER - 20); if (((S.t / 400 + i) | 0) % 5) R(sx, sy, 1, 1, '#cfe0ff'); } disc(520, 40, 14, '#e8eeff'); disc(526, 36, 12, NIGHT[1]); }
    for (i = 0; i < 4; i++) { var cx = ((i * 173 + S.t * 0.004 * (i + 1)) % (W + 120)) - 60, cy = 30 + i * 22; R(cx, cy, 46, 6, night ? '#1a2550' : '#ffd0a8'); R(cx + 8, cy - 4, 26, 4, night ? '#1a2550' : '#ffd0a8'); R(cx + 4, cy + 6, 40, 2, night ? '#141d40' : '#f0a888'); }
    var sh = Math.ceil((DOCK - WATER) / SEA.length);
    for (i = 0; i < SEA.length; i++) R(0, WATER + i * sh, W, sh, night ? NIGHT[Math.min(7, 3 + i)] : SEA[i]);
    R(0, WATER, W, 1, night ? '#3a5080' : '#c8fbff');
    for (i = 0; i < 46; i++) { var wy = WATER + 6 + (i * 37) % (DOCK - WATER - 10), wx = ((i * 131 + S.t * 0.01 * (1 + (i % 3))) % (W + 40)) - 20; R(wx, wy, 10 + (i % 3) * 4, 1, night ? '#2a3c6a' : '#8ff0f4'); }
    if (!night) for (i = 0; i < 6; i++) { var gy = WATER + 4 + i * 8; R(486 - 22 + ((S.t / 200 + i * 3) % 6) * 2 - i * 2, gy, 30 - i * 3, 2, '#fff2b0'); }
    for (i = 0; i < 5; i++) { var fx = ((i * 151 + S.t * 0.02 * (i % 2 ? 1 : -1)) % (W + 60) + W + 60) % (W + 60) - 30, fy = 210 + i * 21; g.globalAlpha = 0.35; fish(fx, fy, 14 + i * 2, 1, 0, i % 2 === 0); g.globalAlpha = 1; }
    /* the dock */
    [18, 70, 122].forEach(function (px) { R(px, 150, 10, DOCK - 150, '#4a2c18'); R(px + 2, 150, 3, DOCK - 150, '#6b4226'); R(px, WATER + 2, 10, 2, night ? '#3a5080' : '#c8fbff'); });
    R(0, 144, 156, 10, '#3a2212'); R(0, 144, 156, 2, '#a8703e'); for (x = 0; x < 156; x += 22) R(x, 146, 1, 8, '#2a180c'); R(0, 152, 156, 2, '#5c3a22');
  }
  function drawCounter() {
    var bump = S.cBump > 0 ? Math.round(S.cBump / 60) : 0, x = 8, y = 8;
    fillP(rPath(x, y - bump, 120, 30, 4), INK); fillP(rPath(x + 2, y + 2 - bump, 116, 26, 3), '#233a6a'); R(x + 4, y + 4 - bump, 112, 2, '#35548c');
    fish(x + 18, y + 15 - bump, 18, 0, 0, false);
    tx(String(S.count), x + 34, y + 15 - bump, 26, '#ffffff', INK, 2, 'l');
  }
  function drawDockBar() {
    R(0, DOCK, W, H - DOCK, '#2a1a10'); R(0, DOCK, W, 2, '#a8703e'); for (var x = 0; x < W; x += 40) R(x, DOCK + 2, 1, H - DOCK, '#1c1008');
    var icons = [[12, 'home'], [62, 'fight'], [112, 'bag'], [480, 'map'], [530, 'gear'], [580, 'more']];
    icons.forEach(function (ic) {
      var x = ic[0], y = DOCK + 5; fillP(rPath(x, y, 46, 30, 3), INK); fillP(rPath(x + 2, y + 2, 42, 26, 2), '#22305a'); var c = x + 23, m = y + 15;
      if (ic[1] === 'home') { R(c - 8, m - 2, 16, 9, '#e8d0a0'); for (var i = 0; i < 6; i++) R(c - 9 + i, m - 3 - i, 18 - 2 * i, 1, '#e0503a'); R(c - 2, m + 2, 4, 5, '#6b4226'); }
      else if (ic[1] === 'fight') { line(c - 8, m - 8, c + 8, m + 8, '#dfe6f0', 2); line(c + 8, m - 8, c - 8, m + 8, '#dfe6f0', 2); R(c - 9, m + 5, 4, 4, GOLD); R(c + 5, m + 5, 4, 4, GOLD); }
      else if (ic[1] === 'bag') { disc(c, m + 2, 7, '#b07a40'); R(c - 3, m - 8, 6, 4, '#8a5a2a'); }
      else if (ic[1] === 'map') { R(c - 10, m - 7, 20, 14, '#f0dcae'); R(c - 4, m - 2, 3, 3, '#e0503a'); line(c - 8, m + 4, c + 6, m - 4, '#4fa0d0', 1); }
      else if (ic[1] === 'gear') { disc(c, m, 8, '#c0c8d8'); disc(c, m, 3, '#22305a'); }
      else { R(c - 9, m - 2, 4, 4, '#ffffff'); R(c - 2, m - 2, 4, 4, '#ffffff'); R(c + 5, m - 2, 4, 4, '#ffffff'); }
    });
    var cx = 230, cw = 180; fillP(rPath(cx, DOCK + 4, cw, 32, 4), INK); fillP(rPath(cx + 2, DOCK + 6, cw - 4, 28, 3), GOLDD); fillP(rPath(cx + 2, DOCK + 6, cw - 4, 24, 3), GOLD);
    tx('CAST', cx + cw / 2, DOCK + 18, 26, '#ffffff', '#5a3406', 2);
  }
  function drawFisher(anim) {
    if (!me) return;
    PEOPLE.draw(g, me, 104, 146, { size: 'small', anim: anim, tick: Math.floor(S.t / 200), k: 2 });
  }
  var TIP = { x: 104 + 38, y: 146 - 39 };
  function bobberAt() { return { x: 232, y: WATER + 8 + (S.bite > 0 ? 4 : Math.round(Math.sin(S.t / 300))) }; }
  function drawLineBobber(anim) {
    if (anim !== 'fish') return; var b = bobberAt(); sag(TIP.x, TIP.y, b.x, b.y - 2, 10, '#eef6ff');
    R(b.x - 3, b.y - 6, 6, 3, '#ff3b3b'); R(b.x - 3, b.y - 3, 6, 3, '#ffffff'); R(b.x - 1, b.y - 8, 2, 2, INK);
    if (S.bite > 0) { var rr = 6 + Math.floor((600 - S.bite) / 80); R(b.x - rr, b.y + 1, rr * 2, 1, '#ffffff'); }
  }
  /* auto reel on the dock once AUTO is on (bought or the free try) */
  function drawAutoDock() {
    var on = S.owned || S.t < S.tryUntil; if (!on) return;
    var bx = 290, by = WATER + 12 + Math.round(Math.sin(S.t / 260));
    prize(146, 136, 9, S.t / 90, 196, 92, S.t); sag(196, 92, bx, by - 2, 12, '#fff3a6');
    R(bx - 3, by - 6, 6, 3, RB[Math.floor(S.t / 140) % 7]); R(bx - 3, by - 3, 6, 3, '#ffffff');
    if (S.t < S.tryUntil && !S.owned) {                    /* the free try: an honest bar of time left, gold because it is free */
      var left = (S.tryUntil - S.t) / K.tryMs; fillP(rPath(150, 60, 120, 26, 3), INK); R(154, 64, Math.round(112 * left), 18, GOLD); tx('FREE TRY', 210, 73, 18, '#ffffff', INK, 2);
    }
  }
  function sceneCatch(dt, mode) {
    /* mode 'manual': the player plays (bite, he reels, fish flies to the counter); 'away': bites wait on the line; auto overrides both */
    var auto = S.owned || S.t < S.tryUntil;
    if (S.bite > 0) S.bite -= dt;
    S.catchT += dt;
    if (auto) {
      if (S.catchT > K.catchMs * 0.8) { S.catchT = 0; if (S.waiting > 0) S.waiting--; fly(290, WATER + 8, 40, 22, Math.floor(rnd(0, 6)), 900, function () { S.count++; S.cBump = 240; puff(26, 22, 5, 'star', 1.5, RB); }, 12); puff(290, WATER + 6, 5, 'drop', 1.5, ['#ffffff', '#c8f4ff']); }
    } else if (mode === 'manual') {
      if (S.catchT > K.catchMs - 600 && S.bite <= 0 && !S.biting) { S.bite = 600; S.biting = true; }
      if (S.catchT > K.catchMs) { S.catchT = 0; S.biting = false; var b = bobberAt(); fly(b.x, b.y, 40, 22, Math.floor(rnd(0, 6)), 850, function () { S.count++; S.cBump = 240; }, 12); puff(b.x, b.y, 5, 'drop', 1.5, ['#ffffff', '#c8f4ff']); }
    } else if (mode === 'away') {
      if (S.catchT > 1100 && S.waiting < 3) { S.catchT = 0; S.waiting++; S.bite = 600; }
    }
    if (S.cBump > 0) S.cBump -= dt;
  }

  /* ---------- the chunky rainbow button ---------- */
  /* x,y,w,h = the top face incl. outline; d = lip depth. press 0..1 squashes the lip. Returns the face rect. */
  function chunky(id, x, y, w, h, d, opt) {
    opt = opt || {}; var n = opt.n || 6, pr = opt.press || 0, dd = Math.round(d * (1 - pr * 0.8)), yy = Math.round(y + (d - dd)), t = S.t;
    if (id) reg(id, x, y, w, h + d);
    g.globalAlpha = 0.45; fillP(rPath(x + 3, yy + dd + 4, w, h, n), '#0a0518'); g.globalAlpha = 1;
    fillP(rPath(x, yy, w, h + dd, n), INK);
    var lip = rPath(x + 2, yy + 2, w - 4, h + dd - 4, n - 1); rainbowIn(lip, x + 2, yy + 2, w - 4, h + dd, t, true, opt.speed);
    var face = rPath(x + 2, yy + 2, w - 4, h - 4, n - 1); rainbowIn(face, x + 2, yy + 2, w - 4, h - 4, t, false, opt.speed);
    R(x + n + 2, yy + h - 2, w - 2 * n - 4, 1, INK);
    g.globalAlpha = 0.35; R(x + n, yy + 4, w - 2 * n, 3, '#ffffff'); g.globalAlpha = 1;
    var per = (opt.sweepMs || 2600) * (S.h > 0.3 && S.hov !== id ? 0.55 : 1); sweep(face, x, yy, w, h, ((t % per) / per) * 1.6 - 0.3);
    if (id && S.hov === id && !opt.noStars) for (var i = 0; i < 10; i++) { var a = t / 700 + i * Math.PI / 5, rx = w / 2 + 10, ry = (h + d) / 2 + 10; star(x + w / 2 + Math.cos(a) * rx, yy + (h + d) / 2 + Math.sin(a) * ry, 1 + ((i + (t / 150 | 0)) % 3), RB[i % 7]); }
    return { x: x + 2, y: yy + 2, w: w - 4, h: h - 4 };
  }
  /* the price chip: R$ 149 on top, Robux under it, on a white plate. Always visible before the press. */
  function priceChip(cx, cy, big) {
    var s1 = big ? 30 : 20, s2 = big ? 18 : 13, w = Math.max(tw(PRICE, s1, 0), tw(K.word, s2, 0)) + (big ? 18 : 12), h = big ? 52 : 36, x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
    fillP(rPath(x, y, w, h, 4), INK); fillP(rPath(x + 2, y + 2, w - 4, h - 4, 3), '#ffffff'); R(x + 3, y + h - 5, w - 6, 2, '#d8dcef');
    tx(PRICE, cx, y + h * 0.36, s1, '#1d7a34', '#ffffff', 0); tx(K.word, cx, y + h * 0.74, s2, '#3a3558', '#ffffff', 0); return w;
  }
  function plate(id, x, y, w, h, fill, dark, label, size, tcol) {
    if (id) reg(id, x, y, w, h); var hv = S.hov === id;
    fillP(rPath(x, y + (hv ? -1 : 0), w, h, 4), INK); fillP(rPath(x + 2, y + 2 + (hv ? -1 : 0), w - 4, h - 4, 3), dark); fillP(rPath(x + 2, y + 2 + (hv ? -1 : 0), w - 4, h - 8, 3), fill);
    tx(label, x + w / 2, y + h / 2 - 2 + (hv ? -1 : 0), size, tcol || '#ffffff', INK, 2);
  }
  function closeX(id, x, y) { reg(id, x, y, 26, 26); fillP(rPath(x, y, 26, 26, 4), INK); fillP(rPath(x + 2, y + 2, 22, 22, 3), S.hov === id ? '#4a5a8a' : '#2c3a66'); line(x + 8, y + 8, x + 17, y + 17, '#ffffff', 2); line(x + 17, y + 8, x + 8, y + 17, '#ffffff', 2); }
  function reg(id, x, y, w, h) { S.rects.push({ id: id, x: x, y: y, w: w, h: h }); }

  /* ---------- the press and the short thank-you (shared) ---------- */
  function press(id, cx, cy) {
    if (S.owned || S.pressT >= 0) return; S.pressT = S.t; S.pressAt = { x: cx, y: cy }; S.pressId = id;
  }
  function stepPress() {
    if (S.pressT < 0) return; var p = S.t - S.pressT;
    if (p >= 110 && !S.owned) {
      S.owned = true; S.tryUntil = 0; S.shake = 260;
      var a = S.pressAt; puff(a.x, a.y, 26, 'star', 4, RB); for (var i = 0; i < 12; i++) S.parts.push({ x: a.x, y: a.y, vx: rnd(-4, 4), vy: rnd(-6, -2), g: 0.16, life: 1600, age: 0, kind: 'fish', ci: i % 6, q: 0, w: 12, floor: DOCK - 4 });
      for (var j = 0; j < 6; j++) (function (j) { fly(a.x, a.y, 40, 22, j, 700 + j * 90, function () { S.count += 1; S.cBump = 240; }, 12); })(j);
    }
  }
  function drawThanks() {
    if (S.pressT < 0) return; var p = S.t - S.pressT; if (p > 2300) return;
    var a = S.pressAt;
    if (p < 110) return;
    if (p < 150) { g.globalAlpha = 0.6; R(0, 0, W, DOCK, '#ffffff'); g.globalAlpha = 1; }
    var rr = (p - 110) * 0.5; if (rr < 400) for (var k = 0; k < 7; k++) { var r2 = rr - k * 5; if (r2 > 0) ringPx(a.x, a.y, r2, RB[k]); }
    var u = back((p - 200) / 320), cy = 120, sz = 54;
    if (p > 200) {
      var yy = Math.round(cy - (1 - u) * 40); var bw = 300; fillP(rPath(W / 2 - bw / 2, yy - 40, bw, 92, 8), INK); rainbowIn(rPath(W / 2 - bw / 2 + 3, yy - 37, bw - 6, 86, 7), W / 2 - bw / 2, yy - 37, bw, 86, S.t, false, 0.05);
      fillP(rPath(W / 2 - bw / 2 + 8, yy - 32, bw - 16, 76, 6), '#1b1438');
      tx('THANK YOU!', W / 2, yy - 10, sz, '#ffffff', INK, 3); tx('AUTO FISH IS ON', W / 2, yy + 28, 22, '#9fffb0', INK, 2);
    }
  }
  function ringPx(cx, cy, r, c) { var n = Math.max(12, Math.round(r * 1.2)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; R(cx + Math.cos(a) * r - 1, cy + Math.sin(a) * r * 0.8 - 1, 3, 3, c); } }
  function ownedPlate(x, y, w, h) { fillP(rPath(x, y, w, h, 5), INK); fillP(rPath(x + 2, y + 2, w - 4, h - 4, 4), '#1f8a38'); fillP(rPath(x + 2, y + 2, w - 4, h - 8, 4), '#38c35a'); tx('AUTO ON', x + w / 2, y + h / 2 - 2, Math.min(26, h - 12), '#ffffff', INK, 2); }

  /* ================= THE TAKES ================= */
  var TAKES = [];

  /* 1. FAT CORNER: a chunky rainbow button in the bottom-right corner; the golden reel sticks out of its top and fish pop out of it like a jack-in-the-box. */
  TAKES.push({ key: 'corner', name: 'FAT CORNER', size: 'corner button, 120 x 104 (+ prize above)', mode: 'manual', t0: 0,
    step: function (dt, h) { var e = S.e; e.pop = (e.pop || 0) + dt; var every = h > 0.5 ? 380 : 2200; if (e.pop > every && !S.owned) { e.pop = 0; fountain(590, 214, h > 0.5 ? 2 : 1, h > 0.5 ? 2.2 : 0.8, h > 0.5 ? 6 : 4.6, 14); } },
    draw: function (h) {
      var x = 514, w = 118, hgt = 76, d = 10, bob = (Math.floor(S.tt / 800) % 2) && h < 0.5 ? -1 : 0, lift = Math.round(h * 4), y = 228 + bob - lift;
      if (S.owned) { ownedPlate(x, 242, w, 50); return; }
      var pr = S.pressT >= 0 ? Math.max(0, 1 - Math.abs((S.t - S.pressT) - 60) / 60) : 0;
      if (h > 0.4) { for (var i = 0; i < 8; i++) { var a = S.t / 900 + i * Math.PI / 4; star(x + w / 2 + Math.cos(a) * (70 + (i % 2) * 8), y + 40 + Math.sin(a) * 52, 2 + (i % 2), RB[i % 7]); } }
      for (var c = 0; c < 6; c++) R(586 + c * 5 - 8, y - 3 - (c % 2) * 3, 3, 5, INK);                     /* the crack it bursts out of */
      prize(592, y - 8, 20, S.t / (h > 0.5 ? 50 : 160), 536, y - 84, S.t);                                  /* the reel bursting out of the button */
      var fx = 524 + Math.round(Math.sin(S.t / 200) * 3), fy = y - 44; sag(536, y - 84, fx, fy - 9, 0, '#fff3a6'); fish(fx, fy, 22, 2, 1, false);
      var f = chunky('buy', x, y, w, hgt, d, { noStars: true, press: pr, speed: h > 0.5 ? 0.06 : 0.02, sweepMs: h > 0.5 ? 1200 : 2600 });
      tx('AUTO FISH', f.x + f.w / 2, f.y + 16, 24, '#ffffff', INK, 2);
      priceChip(f.x + f.w / 2, f.y + 46, false);
      if (h > 0.5) { var tw2 = 206, tx0 = x - tw2 - 8, ty = y + 20; fillP(rPath(tx0, ty, tw2, 34, 4), INK); fillP(rPath(tx0 + 2, ty + 2, tw2 - 4, 30, 3), '#233a6a'); tx('fishes by itself, all night', tx0 + tw2 / 2, ty + 16, 20, '#ffffff', INK, 2); for (c = 0; c < 4; c++) R(x - 8 + c, ty + 13 + c, 1, 8 - 2 * c, INK); }
    } });

  /* 2. MEGA BUTTON: half the screen wide; the prize bursts out of a hole in its top with a fountain of fish. */
  TAKES.push({ key: 'mega', name: 'MEGA BUTTON', size: 'huge button, 330 x 104, prize above it (about half the width)', mode: 'manual', t0: 0,
    step: function (dt, h) { var e = S.e; e.pop = (e.pop || 0) + dt; var every = h > 0.5 ? 120 : 450; if (e.pop > every && !S.owned) { e.pop = 0; fountain(330, 196, 1, h > 0.5 ? 3.4 : 2.2, h > 0.5 ? 7.5 : 6, 14); } },
    draw: function (h) {
      var grow = h > 0.5 ? 6 : ((Math.floor(S.tt / 700) % 4) === 0 ? 2 : 0), x = 160 - grow, w = 340 + grow * 2, hgt = 92, d = 14, y = 206 - Math.round(h * 5);
      if (S.owned) { ownedPlate(220, 246, 220, 56); return; }
      var pr = S.pressT >= 0 ? Math.max(0, 1 - Math.abs((S.t - S.pressT) - 60) / 60) : 0;
      if (h > 0.3) { var n = 12; for (var i = 0; i < n; i++) { var a = S.t / 1400 + i * Math.PI * 2 / n, L = 170; for (var k = 30; k < L; k += 3) { var px = 330 + Math.cos(a) * k, py = 196 + Math.sin(a) * k * 0.7; if (py < y) R(px, py, 2, 2, i % 2 ? '#fff2b0' : '#ffd86e'); } } }
      var fy = 196 - Math.round(Math.abs(Math.sin(S.t / 260)) * 6);
      prize(330, fy - 20, 30, S.t / (h > 0.5 ? 45 : 110), 418, fy - 110, S.t);
      var bx = 438 + Math.round(Math.sin(S.t / 180) * 6), by = fy - 60; sag(418, fy - 110, bx, by - 8, 0, '#fff3a6'); fish(bx, by, 30, 3, 1, false);
      var f = chunky('buy', x, y, w, hgt, d, { press: pr, n: 8, speed: h > 0.5 ? 0.07 : 0.025, sweepMs: h > 0.5 ? 1000 : 2400 });
      R(300, f.y - 2, 60, 6, INK); R(304, f.y - 4, 52, 4, '#2a1040');             /* the hole the prize bursts out of */
      tx('AUTO FISH', f.x + 18, f.y + 30, 44, '#ffffff', INK, 3, 'l');
      tx('fishes by itself,', f.x + 20, f.y + 60, 20, '#ffffff', INK, 2, 'l'); tx('even while you are away', f.x + 20, f.y + 76, 20, '#ffffff', INK, 2, 'l');
      priceChip(f.x + f.w - 66, f.y + f.h / 2, true);
    } });

  /* 3. HERO PANEL: a third of the screen; the prize big, turning on a rock in its own little sea, pulling fish onto a growing pile. */
  TAKES.push({ key: 'hero', name: 'HERO THIRD', size: 'panel 212 x 312: a third of the screen', mode: 'manual', t0: 0,
    step: function (dt, h) { var e = S.e; e.c = (e.c || 0) + dt * (h > 0.5 ? 2.2 : 1); if (e.c > 1500) { e.c = 0; e.pile = Math.min(14, (e.pile || 3) + 1); e.jump = 0; if (e.pile >= 14) e.pile = 4; } if (e.jump !== undefined) e.jump += dt * (h > 0.5 ? 2.2 : 1); },
    draw: function (h) {
      var x = 422, y = 6, w = 212, hh = 312, e = S.e;
      fillP(rPath(x, y, w, hh, 8), INK); fillP(rPath(x + 3, y + 3, w - 6, hh - 6, 7), '#1b1438'); R(x + 10, y + 4, w - 20, 1, '#4a3a80');
      tx('AUTO FISH', x + w / 2, y + 24, 40, '#ffffff', INK, 3);
      var sx = x + 10, sy = y + 46, sw = w - 20, shh = 158; g.save(); g.clip(rPath(sx, sy, sw, shh, 5));
      for (var i = 0; i < 6; i++) R(sx, sy + i * 16, sw, 16, ['#2b2255', '#3f2a68', '#5c3278', '#86407c', '#b44f74', '#dc6666'][i]);
      for (i = 0; i < 9; i++) { var a = i / 9 * Math.PI - S.t / 3000; for (var k = 20; k < 120; k += 4) { var px = sx + sw / 2 + Math.cos(a) * k, py = sy + 100 - Math.abs(Math.sin(a)) * k; if (py < sy + 100) R(px, py, 2, 2, RB[i % 7]); } }
      R(sx, sy + 100, sw, shh - 100, '#2db6d6'); R(sx, sy + 100, sw, 1, '#c8fbff'); R(sx, sy + 120, sw, shh - 120, '#219ac4');
      for (i = 0; i < 8; i++) R(sx + ((i * 41 + S.t * 0.02) % sw), sy + 108 + (i * 7) % 40, 10, 1, '#8ff0f4');
      R(sx + 34, sy + 96, 52, 16, '#5a4a5a'); R(sx + 38, sy + 92, 44, 4, '#7a6a7a');                  /* the rock */
      var sp = h > 0.5 ? 40 : 90, tip = prize(sx + 60, sy + 72, 22, S.t / sp, sx + 140, sy + 18, S.t);
      var j = e.jump === undefined ? 9999 : e.jump, ju = Math.min(1, j / 900);
      if (ju < 1) { var fx = sx + 150 + (sx + 170 - (sx + 150)) * ju, fy2 = sy + 104 - Math.sin(ju * Math.PI) * 70; sag(tip.x, tip.y, fx, fy2 - 8, 0, '#fff3a6'); fish(fx, fy2, 22, (e.pile || 3) % 6, Math.floor(j / 110) % 4, false); if (ju > 0.9) puff(sx + 170, sy + 140, 2, 'star', 1.2, RB); }
      else { sag(tip.x, tip.y, sx + 150, sy + 104, 10, '#fff3a6'); }
      var pile = e.pile || 3; for (i = 0; i < pile; i++) fish(sx + 150 + (i % 3) * 14 - (Math.floor(i / 3) % 2) * 7, sy + 146 - Math.floor(i / 3) * 6, 14, i % 6, 0, i % 2 === 1);
      g.restore();
      tx('fishes by itself,', x + w / 2, y + 218, 22, '#ffffff', INK, 2); tx('even while you are away', x + w / 2, y + 236, 20, '#cfd8ff', INK, 2);
      if (S.owned) { ownedPlate(x + 14, y + 252, w - 28, 50); return; }
      var hb = S.hov === 'buy' ? 1 : 0, pr = S.pressT >= 0 ? Math.max(0, 1 - Math.abs((S.t - S.pressT) - 60) / 60) : 0;
      var f = chunky('buy', x + 12, y + 250 - hb * 3, w - 24, 50, 9, { press: pr, speed: hb ? 0.07 : 0.025, sweepMs: hb ? 1000 : 2600 });
      tx(PRICE, f.x + f.w / 2 - 34, f.y + f.h / 2 - 1, 32, '#ffffff', INK, 2); tx(K.word, f.x + f.w / 2 + 48, f.y + f.h / 2 - 1, 22, '#ffffff', INK, 2);
    } });

  /* 4. BITES WAITING: you looked away; fish bite and WAIT on your line (nothing is lost). The offer grows out of the bobber. */
  TAKES.push({ key: 'waiting', name: 'BITES WAITING', size: 'speech-bubble card 236 x 156, grows out of the bobber', mode: 'away', t0: 3600,
    step: function (dt, h) { var e = S.e; e.r = (e.r || 0) + dt * (h > 0.5 ? 2.4 : 1); },
    draw: function (h) {
      var b = { x: 232, y: WATER + 8 }, e = S.e;
      for (var i = 0; i < S.waiting; i++) { var wx = b.x - 78 + i * 28, wy = b.y - 34 - (i % 2) * 8 + Math.round(Math.sin(S.t / 200 + i) * 2); fillP(rPath(wx - 13, wy - 11, 26, 22, 4), INK); fillP(rPath(wx - 11, wy - 9, 22, 18, 3), '#ffffff'); fish(wx, wy, 14, i + 1, 0, false); R(wx + 8, wy - 18, 3, 6, '#ff3b3b'); R(wx + 8, wy - 10, 3, 2, '#ff3b3b'); }
      var open = Math.max(0, S.tt - 3000); if (open <= 0 || S.closed) return;
      var u = Math.min(1, back(open / 380)), cw = 236, ch = 156, cx = 258, cy = 4, sc = Math.max(0.1, u);
      g.save(); g.translate(b.x, b.y); g.scale(sc, sc); g.translate(-b.x, -b.y);
      fillP(rPath(cx, cy, cw, ch, 8), INK); fillP(rPath(cx + 3, cy + 3, cw - 6, ch - 6, 7), '#1b1438');
      for (i = 0; i < 6; i++) R(cx + 6 - i * 4, cy + ch - 3 + i * 2, 18 - i * 2, 3, INK);
      for (i = 0; i < 5; i++) R(cx + 9 - i * 4, cy + ch - 5 + i * 2, 12 - i * 2, 2, '#1b1438');
      tx(S.waiting ? S.waiting + ' FISH ARE WAITING' : 'ALL CAUGHT!', cx + (cw - 30) / 2 + 2, cy + 20, 24, '#ffffff', INK, 2);
      var rx = cx + 44, ry = cy + 64, tipx = rx + 50, tipy = ry - 30, rot = e.r || 0;
      prize(rx, ry, 18, rot / 70, tipx, tipy, S.t);
      var k = (rot % 1100) / 1100, fx = tipx + 40 - k * 30, fy = ry + 18 - Math.sin(k * Math.PI) * 30; sag(tipx, tipy, fx, fy - 6, 0, '#fff3a6'); fish(fx, fy, 16, Math.floor(rot / 1100) % 6, Math.floor(rot / 120) % 4, true);
      tx('AUTO catches', cx + 168, ry - 14, 22, '#ffffff', INK, 2); tx('them for you', cx + 168, ry + 6, 22, '#ffffff', INK, 2);
      g.restore();
      if (u < 1) return;
      if (h > 0.5 && !S.owned) for (i = 0; i < S.waiting; i++) { var qx = b.x - 78 + i * 28, qy = b.y - 34 - (i % 2) * 8; sag(rx + 50, ry - 30, qx, qy - 12, 14 + i * 6, ((S.t / 100 + i) | 0) % 2 ? '#fff3a6' : GOLD); star(qx + 12, qy - 12, 2 + ((S.t / 120 + i) | 0) % 2, RB[(i * 2 + (S.t / 140 | 0)) % 7]); }
      closeX('close', cx + cw - 30, cy + 4);
      if (S.owned) { ownedPlate(cx + 14, cy + 96, cw - 28, 46); return; }
      var hb = S.hov === 'buy' ? 1 : 0, pr = S.pressT >= 0 ? Math.max(0, 1 - Math.abs((S.t - S.pressT) - 60) / 60) : 0;
      var f = chunky('buy', cx + 12, cy + 96 - hb * 3, cw - 24, 46, 8, { press: pr, speed: hb ? 0.07 : 0.025, sweepMs: hb ? 1000 : 2400 });
      tx(PRICE, f.x + f.w / 2 - 34, f.y + f.h / 2 - 1, 30, '#ffffff', INK, 2); tx(K.word, f.x + f.w / 2 + 50, f.y + f.h / 2 - 1, 22, '#ffffff', INK, 2);
    } });

  /* 5. FISH WHILE YOU SLEEP: the player pressed AFK (the bed on the dock bar); the night sheet: your fisher asleep, the golden rod fishing, the pile by morning. */
  TAKES.push({ key: 'sleep', name: 'FISH WHILE YOU SLEEP', size: 'night sheet 420 x 306, more than half the screen', mode: 'away', t0: 0, anim: 'sleep', night: true,
    step: function (dt, h) { var e = S.e; e.c = (e.c || 0) + dt * (h > 0.5 ? 2.5 : 1); },
    draw: function (h) {
      /* the AFK bed plate on the dock bar, lit (it is what was pressed) */
      reg('afk', 180, DOCK + 4, 46, 32); fillP(rPath(180, DOCK + 4, 46, 32, 3), INK); fillP(rPath(182, DOCK + 6, 42, 28, 2), '#3a4a8a'); R(188, DOCK + 18, 30, 8, '#e8eeff'); R(188, DOCK + 14, 10, 6, '#ffffff'); R(186, DOCK + 26, 2, 6, '#c0a080'); R(216, DOCK + 26, 2, 6, '#c0a080');
      if (S.closed) return;
      var x = 110, y = 6, w = 420, hh = 306, e = S.e, cyc = 7000, k = ((e.c || 0) % cyc) / cyc, kk = Math.min(1, k / 0.8);
      fillP(rPath(x, y, w, hh, 10), INK);
      var dawn = h > 0.5 ? Math.max(kk, 0.6) : kk, sky = dawn > 0.85 ? SKY : NIGHT;
      g.save(); g.clip(rPath(x + 3, y + 3, w - 6, hh - 6, 9));
      for (var i = 0; i < 8; i++) R(x, y + i * 26, w, 26, sky[i]);
      for (i = 0; i < 50; i++) { var sx = x + (i * 89) % w, sy = y + 40 + (i * 47) % 150; if (((S.t / 300 + i) | 0) % 6) R(sx, sy, i % 5 ? 1 : 2, i % 5 ? 1 : 2, '#dfe8ff'); }
      var ma = Math.PI * (1 - dawn), mx = x + w / 2 + Math.cos(ma) * 170, my = y + 190 - Math.sin(ma) * 120;
      if (dawn < 0.85) { disc(mx, my, 20, '#eef2ff'); disc(mx + 7, my - 5, 17, sky[2]); } else { disc(mx, my, 20, '#ffeaa0'); disc(mx, my, 14, '#fff6d0'); }
      R(x, y + 210, w, hh - 210, dawn > 0.85 ? '#2db6d6' : '#16305a'); R(x, y + 210, w, 1, '#8ab0e0');
      for (i = 0; i < 10; i++) R(x + ((i * 53 + S.t * 0.015) % w), y + 218 + (i * 9) % 60, 12, 1, '#3a5a90');
      R(x, y + 200, 200, 12, '#3a2212'); R(x, y + 200, 200, 2, '#a8703e'); R(x + 30, y + 212, 10, 90, '#4a2c18'); R(x + 150, y + 212, 10, 90, '#4a2c18');
      if (me) PEOPLE.draw(g, me, x + 60, y + 202, { size: 'small', anim: 'sleep', tick: Math.floor(S.t / 200), k: 2 });
      var tip = prize(x + 150, y + 184, 14, S.t / 80, x + 220, y + 120, S.t);
      var fk = (S.t % 1400) / 1400, fx = x + 260 - fk * 90, fy = y + 214 - Math.sin(fk * Math.PI) * 70; sag(tip.x, tip.y, fx, fy - 6, 0, '#fff3a6'); fish(fx, fy, 16, Math.floor(S.t / 1400) % 6, Math.floor(S.t / 120) % 4, true);
      var pileN = Math.min(18, 2 + Math.floor(kk * 16)); for (i = 0; i < pileN; i++) fish(x + 100 + (i % 6) * 12 - (Math.floor(i / 6) % 2) * 6, y + 196 - Math.floor(i / 6) * 6, 12, i % 6, 0, i % 2 === 1);
      g.restore();
      tx('FISH WHILE YOU SLEEP', x + w / 2, y + 26, 40, '#ffffff', INK, 3);
      var hours = Math.floor(kk * K.sleepH), num = Math.floor(kk * K.night);
      fillP(rPath(x + 262, y + 58, 146, 74, 6), INK); fillP(rPath(x + 264, y + 60, 142, 70, 5), '#1b1438');
      tx(K.sleepH + ' hours asleep', x + 335, y + 74, 18, '#cfd8ff', INK, 2);
      tx(num.toLocaleString('en-US'), x + 335, y + 98, 36, '#ffffff', INK, 2); tx('fish by morning', x + 335, y + 120, 18, '#cfd8ff', INK, 2);
      for (i = 0; i < K.sleepH; i++) R(x + 272 + i * 16, y + 136, 12, 4, i < hours ? GOLD : '#3a3060');
      if (S.owned) { ownedPlate(x + 236, y + 238, 172, 54); return; }
      var hb = S.hov === 'buy' ? 1 : 0, pr = S.pressT >= 0 ? Math.max(0, 1 - Math.abs((S.t - S.pressT) - 60) / 60) : 0;
      var f = chunky('buy', x + 214, y + 236 - hb * 3, 196, 52, 9, { press: pr, speed: hb ? 0.07 : 0.025, sweepMs: hb ? 1000 : 2600 });
      tx(PRICE, f.x + 58, f.y + f.h / 2 - 1, 32, '#ffffff', INK, 2, 'c'); tx(K.word, f.x + 142, f.y + f.h / 2 - 1, 24, '#ffffff', INK, 2, 'c');
      plate('night', x + 14, y + 244, 150, 44, '#3a4a8a', '#26305e', 'GOOD NIGHT', 24);
    } });

  /* 6. FULL SCREEN MOMENT: opened from a chip (never on first load); the golden reel rises from the sea on a waterspout, fish circle it, a huge button. */
  TAKES.push({ key: 'full', name: 'WHOLE-SCREEN MOMENT', size: 'everything above the dock, 640 x 322', mode: 'manual', t0: 0,
    step: function (dt, h) { },
    draw: function (h) {
      /* the chip that opens it (top right, under the counter row) */
      if (S.closed) { reg('chip', 548, 8, 84, 34); var cf = chunky(null, 548, 8, 84, 28, 6, { n: 4 }); tx('AUTO', cf.x + cf.w / 2, cf.y + cf.h / 2, 22, '#ffffff', INK, 2); return; }
      var o = S.tt, u = ease(o / 600), hv = S.hov === 'buy' || S.hov === 'try' ? 1 : 0, sp = 1 + h * 1.5;
      g.globalAlpha = 0.86 * u; R(0, 0, W, DOCK, '#120a26'); g.globalAlpha = 1;
      var cx = 320, cy = 150, n = 16;
      g.save(); g.beginPath(); g.rect(0, 0, W, DOCK); g.clip(); for (var i = 0; i < n; i++) { var a = S.t / 4000 * sp + i * Math.PI * 2 / n, L = 400 * u; for (var k = 40; k < L; k += 2) { var wdt = Math.max(2, Math.round(k / 14)); R(cx + Math.cos(a) * k - wdt / 2, cy + Math.sin(a) * k - wdt / 2, wdt, wdt, i % 2 ? RBD[(i >> 1) % 7] : '#24163f'); } } g.restore();
      var rise = Math.round((1 - back(Math.min(1, (o - 150) / 700))) * 160);
      for (i = 0; i < 9; i++) { var col = (Math.floor(S.t / 90) + i) % 3 === 0 ? '#ffffff' : '#9ff0ff'; var hx = cx - 18 + i * 4 + Math.round(Math.sin(S.t / 120 + i) * 2); R(hx, cy + 40 + rise, 4, DOCK - cy - 40, col); }
      for (i = 0; i < 10; i++) { var aa = S.t / 1200 * sp + i * Math.PI * 2 / 10, fx = cx + Math.cos(aa) * 128, fy = cy + rise + Math.sin(aa) * 46; fish(fx, fy, 16, i % 6, 0, Math.sin(aa) > 0); }
      prize(cx - 10, cy + rise + 6, 44, S.t / (hv ? 40 : 110), cx + 110, cy + rise - 100, S.t);
      if (o > 450) { var tu = back(Math.min(1, (o - 450) / 300)); g.save(); g.translate(cx, 34); g.scale(Math.max(0.2, 2 - tu), Math.max(0.2, 2 - tu)); tx('AUTO FISH', 0, 0, 58, '#ffffff', INK, 3); g.restore();
        tx('your rod fishes by itself, even while you are away', cx, 66, 22, '#ffffff', INK, 2); }
      closeX('close', W - 32, 6);
      if (o < 700) return;
      if (S.owned) { ownedPlate(cx - 110, 248, 220, 56); return; }
      var pr = S.pressT >= 0 ? Math.max(0, 1 - Math.abs((S.t - S.pressT) - 60) / 60) : 0, hb = S.hov === 'buy' ? 1 : 0;
      var f = chunky('buy', cx - 110, 240 - hb * 4, 280, 60, 12, { press: pr, n: 8, speed: hb ? 0.07 : 0.03, sweepMs: hb ? 900 : 2200 });
      tx(PRICE, f.x + 86, f.y + f.h / 2 - 1, 40, '#ffffff', INK, 3); tx(K.word, f.x + 196, f.y + f.h / 2 - 1, 28, '#ffffff', INK, 2);
      var tryOn = S.t < S.tryUntil; if (!tryOn) plate('try', cx - 260, 248, 136, 50, GOLD, GOLDD, 'TRY FREE', 26, '#ffffff');
    } });

  /* 7. SHOP WINDOW: a booth on the water; the golden reel is a toy under glass on a turning stand, spotlit; a price tag swings. Hover lifts the glass. */
  TAKES.push({ key: 'window', name: 'SHOP WINDOW', size: 'booth 240 x 290 (glass case 172 x 140)', mode: 'manual', t0: 0,
    step: function (dt, h) { var e = S.e; e.lid = (e.lid || 0) + (h > 0.5 ? 1 : -1) * dt / 300; e.lid = Math.max(0, Math.min(1, e.lid)); },
    draw: function (h) {
      var x = 386, y = 26, w = 240, e = S.e;
      R(x + 10, y + 40, 8, DOCK - y - 40, '#4a2c18'); R(x + w - 18, y + 40, 8, DOCK - y - 40, '#4a2c18');
      for (var i = 0; i < 10; i++) { R(x - 6 + i * 25, y, 25, 26, i % 2 ? '#f4ead2' : '#2fa8b8'); for (var j = 0; j < 4; j++) R(x - 6 + i * 25 + j * 6, y + 26, 4, 3 + (j % 2) * 2, i % 2 ? '#f4ead2' : '#2fa8b8'); }
      R(x - 8, y - 4, w + 16, 4, INK);
      var gx = x + 34, gy = y + 74, gw = 172, gh = 140, lid = Math.round(ease(e.lid || 0) * 22);
      R(gx - 10, gy + gh, gw + 20, 14, '#6b4226'); R(gx - 10, gy + gh, gw + 20, 2, '#a8703e');
      fillP(rPath(gx, gy, gw, gh, 4), INK); R(gx + 3, gy + 3, gw - 6, gh - 6, '#2a1240'); for (i = 0; i < gh - 6; i += 4) R(gx + 3, gy + 3 + i, gw - 6, 1, '#331650');
      for (i = 0; i < 2; i++) { var lx = gx + 40 + i * 92; for (var r = 0; r < gh - 30; r++) { var hw = Math.round(r * 0.32); R(lx - hw, gy + 6 + r, hw * 2, 1, r % 2 ? '#3d1c5c' : '#452066'); } }
      R(gx + 50, gy + gh - 26, 72, 20, '#7a3a8a'); R(gx + 46, gy + gh - 28, 80, 4, '#a05ab0'); R(gx + 50, gy + gh - 8, 72, 2, '#4a1a5a');
      var tc = Math.cos(S.t / (h > 0.5 ? 300 : 900)), turn = (tc < 0 ? -1 : 1) * Math.max(0.45, Math.pow(Math.abs(tc), 0.3)), rise = Math.round(ease(e.lid || 0) * 26), rcx = gx + gw / 2, rcy = gy + gh - 62 - rise;
      g.save(); g.translate(rcx, rcy); g.scale(Math.max(0.25, Math.abs(turn)) * (turn < 0 ? -1 : 1), 1); g.translate(-rcx, -rcy);
      var tip = prize(rcx - 14, rcy + 12, 22, S.t / (h > 0.5 ? 50 : 140), rcx + 50, rcy - 44, S.t); sag(tip.x, tip.y, rcx + 58, rcy + 10, 0, '#fff3a6'); fish(rcx + 58, rcy + 16, 18, 2, 1, false);
      g.restore();
      for (i = 0; i < 5; i++) { var sa = S.t / 700 + i * 1.3; star(gx + 20 + ((i * 37 + S.t / 40) % (gw - 40)), gy + 20 + (i * 23) % 80, ((S.t / 200 + i) | 0) % 3 === 0 ? 2 : 1, RB[i]); }
      var gl = gy - lid; R(gx, gl, gw, 4, '#bfefff'); R(gx, gl, 3, gh - (gl - gy) * 0, '#9fdcf0'); R(gx + gw - 3, gl, 3, gh, '#9fdcf0');
      var ph = ((S.t % 3200) / 3200) * 2 - 0.4; if (ph > 0 && ph < 1) { var px = gx + ph * gw; for (var rr = 0; rr < gh - 6; rr++) { R(px - rr * 0.5, gl + 4 + rr, 3, 1, '#e8fbff'); R(px + 8 - rr * 0.5, gl + 4 + rr, 1, 1, '#e8fbff'); } }
      R(gx + 6, gl + 8, 2, 30, '#e8fbff'); R(gx + 10, gl + 8, 1, 18, '#e8fbff');
      fillP(rPath(x + 46, y + 36, 148, 30, 3), INK); fillP(rPath(x + 48, y + 38, 144, 26, 2), '#6b4226'); tx('AUTO FISH', x + 120, y + 51, 26, '#ffe9a8', INK, 2);
      var sw = Math.sin(S.t / 500) * 0.25, ax = gx + 6, ay = gy + 8, ex = ax - 34 + Math.sin(sw) * 20, ey = ay + 40;
      line(ax, ay, ex, ey - 12, '#d8c8a0', 1);
      fillP(rPath(ex - 30, ey - 12, 62, 40, 4), INK); fillP(rPath(ex - 28, ey - 10, 58, 36, 3), '#fff6e0'); R(ex - 2, ey - 8, 4, 4, INK);
      tx(PRICE, ex + 1, ey + 3, 18, '#1d7a34', '#fff6e0', 0); tx(K.word, ex + 1, ey + 16, 13, '#3a3558', '#fff6e0', 0);
      if (S.owned) { ownedPlate(gx - 6, gy + gh + 22, gw + 12, 48); return; }
      var hb = S.hov === 'buy' ? 1 : 0, pr = S.pressT >= 0 ? Math.max(0, 1 - Math.abs((S.t - S.pressT) - 60) / 60) : 0;
      var f = chunky('buy', gx - 6, gy + gh + 20 - hb * 3, gw + 12, 46, 9, { press: pr, speed: hb ? 0.07 : 0.025, sweepMs: hb ? 1000 : 2600 });
      tx(PRICE, f.x + f.w / 2 - 34, f.y + f.h / 2 - 1, 30, '#ffffff', INK, 2); tx(K.word, f.x + f.w / 2 + 50, f.y + f.h / 2 - 1, 22, '#ffffff', INK, 2);
    } });

  /* ================= the loop ================= */
  function fresh(i) {
    S = { take: i, T: TAKES[i], t: 0, tt: 0, count: K.startFish, cBump: 0, parts: [], flies: [], rects: [], hov: null, h: 0, near: 0, owned: false, pressT: -1, pressAt: null, tryUntil: 0,
      catchT: 0, bite: 0, biting: false, waiting: 0, closed: false, e: {}, shake: 0 };
  }
  function step(dt) {
    S.t += dt; S.tt += dt;
    var hit = null; for (var i = S.rects.length - 1; i >= 0; i--) { var r = S.rects[i]; if (mouse.x >= r.x && mouse.x < r.x + r.w && mouse.y >= r.y && mouse.y < r.y + r.h) { hit = r.id; break; } }
    S.hov = hit; var target = hit === 'buy' || hit === 'try' ? 1 : 0;
    var br = S.rects.filter(function (r) { return r.id === 'buy'; })[0];
    if (br && !target) { var dx = Math.max(br.x - mouse.x, 0, mouse.x - br.x - br.w), dy = Math.max(br.y - mouse.y, 0, mouse.y - br.y - br.h); if (Math.hypot(dx, dy) < 50) target = 0.45; }
    S.h += (target - S.h) * Math.min(1, dt / 90);
    var T = S.T; sceneCatch(dt, T.mode); if (T.step) T.step(dt, S.h); stepParts(dt); stepPress(); if (S.shake > 0) S.shake -= dt;
  }
  function render() {
    S.rects = [];
    var T = S.T, anim = T.anim || 'fish'; if (S.owned || S.t < S.tryUntil) anim = T.anim === 'sleep' ? 'sleep' : 'fish';
    if (S.pressT >= 0 && S.t - S.pressT < 1600 && S.t - S.pressT > 110 && T.anim !== 'sleep') anim = 'cheer';
    g.save(); if (S.shake > 0) g.translate(Math.round(rnd(-1, 1) * S.shake / 80), Math.round(rnd(-1, 1) * S.shake / 80));
    drawScene(!!T.night);
    drawLineBobber(anim === 'cheer' ? 'fish' : anim); drawFisher(anim); drawAutoDock();
    if (T.night) { g.globalAlpha = 0.25; R(0, 0, W, DOCK, '#000010'); g.globalAlpha = 1; }
    drawDockBar(); drawCounter();
    T.draw(S.h);
    drawParts(); drawThanks();
    g.restore();
    out.drawImage(buf, 0, 0, 1280, 720);
  }
  function frame(now) {
    var dt = Math.min(50, now - (last || now)); last = now;
    if (!paused) { try { step(dt); render(); } catch (e) { errors.push(String(e && e.stack || e)); paused = true; throw e; } }
    requestAnimationFrame(frame);
  }
  function toBuf(ev) { var r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H }; }
  function onDown(ev) {
    var p = toBuf(ev); mouse.x = p.x; mouse.y = p.y; var id = null;
    for (var i = S.rects.length - 1; i >= 0; i--) { var r = S.rects[i]; if (p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h) { id = r.id; break; } }
    S.lastClick = id;
    if (id === 'buy') press('buy', p.x, p.y);
    else if (id === 'try') { S.tryUntil = S.t + K.tryMs; S.closed = true; puff(p.x, p.y, 14, 'star', 3, [GOLD, '#ffffff']); }
    else if (id === 'close' || id === 'night') { S.closed = true; }
    else if (id === 'chip' || id === 'afk') { S.closed = false; S.tt = 0; if (S.T.key === 'waiting') S.tt = 3000; }
  }

  window.BB = {
    K: K, TAKES: TAKES.map(function (t) { return { key: t.key, name: t.name, size: t.size, t0: t.t0 }; }), errors: errors,
    take: function (i) { fresh(i); if (TAKES[i].t0) { var p = paused; paused = true; BB.advance(TAKES[i].t0); paused = p; } render(); document.querySelectorAll('#tabs button[data-i]').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === i); }); },
    pause: function (v) { paused = v !== false; }, reset: function () { BB.take(S.take); },
    advance: function (ms) { var n = Math.round(ms / (1000 / 60)); for (var i = 0; i < n; i++) step(1000 / 60); render(); },
    rect: function (id) { var r = S.rects.filter(function (q) { return q.id === id; })[0]; if (!r) return null; var c = cv.getBoundingClientRect(); return { x: c.left + (r.x + r.w / 2) / W * c.width, y: c.top + (r.y + r.h / 2) / H * c.height, w: r.w / W * c.width, h: r.h / H * c.height }; },
    state: function () { return { take: S.take, key: S.T.key, owned: S.owned, pressT: S.pressT, thanks: S.pressT >= 0 && S.t - S.pressT > 200 && S.t - S.pressT < 2300, tryOn: S.t < S.tryUntil, closed: S.closed, count: S.count, hov: S.hov, h: +S.h.toFixed(2), rects: S.rects.map(function (r) { return r.id; }), lastClick: S.lastClick || null }; },
    canvas: function () { return cv; }
  };
  window.BB.start = function (canvas) {
    cv = canvas; out = cv.getContext('2d'); out.imageSmoothingEnabled = false;
    buf = document.createElement('canvas'); buf.width = W; buf.height = H; g = buf.getContext('2d'); g.imageSmoothingEnabled = false;
    RT = makeRainbow(RB, 10); RTD = makeRainbow(RBD, 10);
    cv.addEventListener('mousemove', function (ev) { var p = toBuf(ev); mouse.x = p.x; mouse.y = p.y; });
    cv.addEventListener('mouseleave', function () { mouse.x = -999; mouse.y = -999; });
    cv.addEventListener('mousedown', onDown);
    var startI = Math.max(0, Math.min(TAKES.length - 1, (+(location.hash.replace('#', '')) || 1) - 1));
    function go() { me = window.PEOPLE && PEOPLE.loaded ? PEOPLE.avatar() : null; BB.take(startI); requestAnimationFrame(frame); window.BB_READY = true; }
    if (window.PEOPLE) PEOPLE.ready(go); else go();
  };
})();
