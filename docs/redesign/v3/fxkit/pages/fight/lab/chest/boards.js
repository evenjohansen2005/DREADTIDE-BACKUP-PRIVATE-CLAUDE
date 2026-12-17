/* STORYBOARDS (brief 100, Opus 5.5 helper, 2026-12-15): the three reveals (chest TYPE, RARITY, GRADE F-S) as STILL key frames.
   18 variants (+ R3 at CALAMITY) x 4 beats: ANTICIPATION, MID-CLIMB, HIT, HOLD. Every frame: the real deck layers, the captain at his fight size
   (58 art px = 116 screen px), THE SLAM CHEST from chest.js (its drawing is ported here line for line, with material palettes; chest.js is read only).
   Objects are pixel art on a whole-pixel grid (art px x 2, 3 or 4 screen px), outlined 1 art px in ink; light, glow and particles may be smooth.
   Nothing animates: each frame is a pure function. window.BOARDS is the test hook (sheets, frames, errors). */
(function () {
  'use strict';
  var R = Math.round, AW = 640, AH = 360, W = 1280, H = 720, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  var ERR = []; window.addEventListener('error', function (e) { ERR.push(String(e.message)); });

  /* ------------------------------------------------ fixed colours */
  var INK = '#140C1C';
  var LAD = [{ n: 'COMMON', c: '#C8D0DC' }, { n: 'UNCOMMON', c: '#5CE06A' }, { n: 'RARE', c: '#4AA0FF' }, { n: 'EPIC', c: '#B060FF' }, { n: 'LEGENDARY', c: '#FFD23C' },
    { n: 'MYTHICAL', c: '#FF2E63' }, { n: 'CALAMITY', c: '#19D3C5', c2: '#E8FFF9', d: '#0B1026' }];
  var ODDS = ['1 in 2', '1 in 4', '1 in 7', '1 in 14', '1 in 40', '1 in 222', '1 in 2000'];   // chest.js sample odds (50 / 25 / 15 / 7 / 2.5 / 0.45 / 0.05 %)
  /* grades: a heat scale, cold iron -> white-gold (not the rarity colours) */
  var GR = { F: '#7A7488', E: '#B0563E', D: '#D8682C', C: '#F08A28', B: '#FFB830', A: '#FFE070', S: '#FFF8E0' };
  /* chest types (one ladder): material palettes for the SLAM chest */
  var MAT = {
    oak: { wd: '#4A2E1A', wm: '#6B4428', wl: '#86592C', wh: '#AC7A40', ir: '#4A5468', il: '#9AA6B8', id: '#262A36', br: '#C98A1C', bl: '#FFE27A', bd: '#8A5A14' },
    gold: { wd: '#8A5408', wm: '#C8860E', wl: '#EDB42A', wh: '#FFE680', ir: '#5A3418', il: '#8A5A30', id: '#2E1A0C', br: '#FFF0B0', bl: '#FFFFFF', bd: '#C08A20' },
    diamond: { wd: '#2A5C9A', wm: '#4E94D8', wl: '#8CCCF4', wh: '#E0F6FF', ir: '#C8D8EC', il: '#FFFFFF', id: '#6A80A0', br: '#B8E8FF', bl: '#FFFFFF', bd: '#5A90C0' },
    ruby: { wd: '#4A0818', wm: '#8E1428', wl: '#C42A3A', wh: '#F06A6A', ir: '#2A2230', il: '#5A5068', id: '#140C1C', br: '#C98A1C', bl: '#FFE27A', bd: '#8A5A14' },
    abyss: { wd: '#060A18', wm: '#0B1026', wl: '#16284A', wh: '#2A4A7A', ir: '#14505A', il: '#19D3C5', id: '#08222A', br: '#9AE8E0', bl: '#E8FFF9', bd: '#19A0A0' },
    deep: { wd: '#0A2A30', wm: '#124A52', wl: '#1C6E72', wh: '#3AA8A0', ir: '#3A5248', il: '#6A8A70', id: '#1A2A24', br: '#5A8A70', bl: '#9ADAB0', bd: '#2A4A3A' }
  };
  var TY = { oak: { n: 'REGULAR', g: '#F0D8A8' }, gold: { n: 'GOLD', g: '#FFD23C' }, diamond: { n: 'DIAMOND', g: '#A8E8FF' }, ruby: { n: 'RUBY', g: '#FF3A4A' }, deep: { n: 'DEEP-SEA', g: '#30E0D0' } };

  /* ------------------------------------------------ places (screen px; the art canvas is 640 x 360 shown at 2x) */
  var CAPX = 150, FEET = 252, CX = 268, CBY = 254;   // art px, as chest.js
  var SX = CX * 2, FLOOR = CBY * 2, GX = 600;          // screen: the chest, the deck line, the grade stage centre

  /* ------------------------------------------------ setup */
  var art = document.createElement('canvas'); art.width = AW; art.height = AH; var X = art.getContext('2d'); X.imageSmoothingEnabled = false;
  var IMG = {}, me = null, CREW = {}, ready = false;
  ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.src = 'deck-' + k + '.png'; IMG[k] = im; });

  /* ------------------------------------------------ a pixel canvas (art px): flat fills, per-pixel shapes, 1-px ink outline */
  function PC(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    var p = { c: c, g: g, w: w, h: h };
    p.r = function (x, y, ww, hh, col) { g.fillStyle = col; g.fillRect(R(x), R(y), R(ww), R(hh)); };
    p.disc = function (cx, cy, r, col, r0) { g.fillStyle = col; for (var y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (var x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { var d = (x + 0.5 - cx) * (x + 0.5 - cx) + (y + 0.5 - cy) * (y + 0.5 - cy); if (d <= r * r && (!r0 || d >= r0 * r0)) g.fillRect(x, y, 1, 1); } };
    p.ell = function (cx, cy, rx, ry, col) { g.fillStyle = col; for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry; if (a * a + b * b <= 1) g.fillRect(x, y, 1, 1); } };
    p.poly = function (pts, col) { var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); g.fillStyle = col;
      for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) for (var x = Math.floor(x0); x <= Math.ceil(x1); x++) { var px = x + 0.5, py = y + 0.5, ins = false; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins; } if (ins) g.fillRect(x, y, 1, 1); } };
    p.thick = function (x0, y0, x1, y1, wd, col) { var rr = wd / 2; g.fillStyle = col; for (var y = Math.floor(Math.min(y0, y1) - rr); y <= Math.ceil(Math.max(y0, y1) + rr); y++) for (var x = Math.floor(Math.min(x0, x1) - rr); x <= Math.ceil(Math.max(x0, x1) + rr); x++) { if (segD(x + 0.5, y + 0.5, x0, y0, x1, y1) <= rr) g.fillRect(x, y, 1, 1); } };
    p.path = function (pts, wd, col) { for (var i = 0; i < pts.length - 1; i++) p.thick(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], wd, col); };
    p.outline = function (col) { var d = g.getImageData(0, 0, w, h), a = d.data, src = new Uint8ClampedArray(a), n = parseInt((col || INK).slice(1), 16);
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = (y * w + x) * 4; if (src[i + 3] > 0) continue; var hit = false;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { var xx = x + q[0], yy = y + q[1]; if (xx >= 0 && yy >= 0 && xx < w && yy < h && src[(yy * w + xx) * 4 + 3] > 0) hit = true; });
        if (hit) { a[i] = (n >> 16) & 255; a[i + 1] = (n >> 8) & 255; a[i + 2] = n & 255; a[i + 3] = 255; } }
      g.putImageData(d, 0, 0); return p; };
    return p;
  }
  function segD(px, py, x0, y0, x1, y1) { var dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, u = L ? clamp(((px - x0) * dx + (py - y0) * dy) / L, 0, 1) : 0, qx = x0 + u * dx - px, qy = y0 + u * dy - py; return Math.sqrt(qx * qx + qy * qy); }
  /* blit a pixel canvas at a WHOLE scale k (screen px per art px), (x, y) = where its (ax, ay) lands */
  function blit(S, c, x, y, k, ax, ay, alpha) { S.save(); S.imageSmoothingEnabled = false; if (alpha !== undefined) S.globalAlpha = alpha; S.drawImage(c, R(x - (ax || 0) * k), R(y - (ay || 0) * k), c.width * k, c.height * k); S.restore(); }

  /* ------------------------------------------------ THE SLAM CHEST (chest.js chest(), ported line for line; colours from a material) */
  function slam(p, cx, by, o, P) {
    var r = p.r, sq = o.sq || 0, w = 70 + sq * 2, bh = 34 - sq, x0 = R(cx - w / 2), bt = by - bh, col = o.col || '#FFFFFF', L = o.L || 0, lid = o.lid || 0;
    cx = x0 + w / 2;
    r(x0, bt, w, bh, INK); r(x0 + 1, bt + 1, w - 2, bh - 2, P.wm);
    for (var y = bt + 1; y < by - 2; y += 8) { r(x0 + 1, y, w - 2, 1, P.wl); if (y + 7 < by - 1) r(x0 + 1, y + 7, w - 2, 1, P.wd); }
    r(x0 + 1, by - 3, w - 2, 2, P.wd);
    [x0 + 8, x0 + w - 14].forEach(function (bx) { r(bx, bt, 6, bh, INK); r(bx + 1, bt + 1, 4, bh - 2, P.ir); r(bx + 1, bt + 1, 1, bh - 2, P.il); r(bx + 4, bt + 1, 1, bh - 2, P.id);
      for (var ry = bt + 4; ry < by - 3; ry += 7) r(bx + 2, ry, 2, 2, P.il); });
    r(x0, by - 7, 6, 7, INK); r(x0 + 1, by - 6, 4, 5, P.ir); r(x0 + w - 6, by - 7, 6, 7, INK); r(x0 + w - 5, by - 6, 4, 5, P.ir);
    if (lid > 0) { r(x0 + 2, bt - 1, w - 4, 3, col); r(x0 + 6, bt - 1, w - 12, 1, '#FFFFFF'); }
    if (!o.noLock && lid <= 0) {
      var lx = R(cx - 7), ly = bt - 4; r(lx, ly, 14, 17, INK); r(lx + 1, ly + 1, 12, 15, P.br); r(lx + 1, ly + 1, 12, 1, P.bl); r(lx + 1, ly + 1, 1, 15, P.bl); r(lx + 1, ly + 14, 12, 2, P.bd);
      var kc = L > 0 ? col : INK; r(cx - 2, ly + 4, 4, 4, INK); r(cx - 1, ly + 8, 2, 5, INK); if (L > 0) { r(cx - 1, ly + 5, 2, 2, kc); r(cx - 1, ly + 8, 2, 4, kc); if (L > 0.5) r(cx - 1, ly + 5, 1, 1, '#FFFFFF'); }
    }
    var lt = bt - 20;
    if (lid <= 0) {
      for (var j = 0; j < 20; j++) { var ins = j === 0 ? 4 : j === 1 ? 2 : j === 2 ? 1 : 0; r(x0 + ins, lt + j, w - 2 * ins, 1, INK); if (j > 0 && j < 19) r(x0 + ins + 1, lt + j, w - 2 * ins - 2, 1, j < 4 ? P.wh : j % 6 === 0 ? P.wd : j % 6 === 1 ? P.wl : P.wm); }
      [x0 + 8, x0 + w - 14].forEach(function (bx) { r(bx, lt + 1, 6, 19, INK); r(bx + 1, lt + 2, 4, 17, P.ir); r(bx + 1, lt + 2, 1, 17, P.il); });
      r(x0 + 1, bt - 3, w - 2, 2, P.br); r(x0 + 1, bt - 3, w - 2, 1, P.bl);
      if (L > 0) { if (o.col2) { r(x0 + 1, bt - 1, (w - 2) / 2, 1, col); r(x0 + 1 + (w - 2) / 2, bt - 1, (w - 2) / 2, 1, o.col2); } else r(x0 + 1, bt - 1, w - 2, 1, col); if (L > 0.45) r(x0 + 14, bt - 1, w - 28, 1, '#FFFFFF'); }
      else r(x0 + 1, bt - 1, w - 2, 1, INK);
    } else {
      var hu = 14; r(x0 - 2, bt - 3 - hu, w + 4, hu + 1, INK); r(x0 - 1, bt - 2 - hu, w + 2, hu - 1, P.wd);
      [x0 + 7, x0 + w - 13].forEach(function (bx) { r(bx, bt - 2 - hu, 6, hu - 1, P.id); }); r(x0 - 1, bt - 3, w + 2, 1, P.bd);
    }
    return { x0: x0, bt: bt, w: w, lt: lt, cx: cx, by: by };
  }
  /* the material's own extras (drawn on their own layer, outlined in ink, laid over the chest) */
  function extras(mat, gm, o) {
    var e = PC(100, 100), x0 = gm.x0, bt = gm.bt, w = gm.w, lt = gm.lt, cx = gm.cx, by = gm.by;
    if (mat === 'gold') {
      [18, 27, 44, 53].forEach(function (dx, i) { e.r(x0 + dx, bt - 5 + (i % 2), 4, 3, '#FFE27A'); e.r(x0 + dx, bt - 5 + (i % 2), 4, 1, '#FFFFFF'); });
      [[w + 1, -3], [w + 5, -3], [w + 3, -5]].forEach(function (q) { e.r(x0 + q[0], by + q[1], 4, 2, '#FFE27A'); e.r(x0 + q[0], by + q[1], 4, 1, '#FFF8D0'); });
    } else if (mat === 'diamond') {
      e.poly([[cx - 6, lt + 3], [cx - 6, lt - 8], [cx, lt - 16], [cx + 6, lt - 8], [cx + 6, lt + 3]], '#6AB4EC'); e.poly([[cx - 6, lt + 3], [cx - 6, lt - 8], [cx, lt - 16], [cx, lt + 3]], '#E0F6FF');
      e.poly([[cx - 22, lt + 3], [cx - 22, lt - 3], [cx - 18, lt - 9], [cx - 14, lt - 3], [cx - 14, lt + 3]], '#6AB4EC'); e.poly([[cx - 22, lt + 3], [cx - 22, lt - 3], [cx - 18, lt - 9], [cx - 18, lt + 3]], '#C8ECFF');
      e.poly([[cx + 13, lt + 3], [cx + 13, lt - 5], [cx + 18, lt - 12], [cx + 23, lt - 5], [cx + 23, lt + 3]], '#6AB4EC'); e.poly([[cx + 13, lt + 3], [cx + 13, lt - 5], [cx + 18, lt - 12], [cx + 18, lt + 3]], '#C8ECFF');
      e.r(cx - 2, lt - 9, 2, 4, '#FFFFFF');
    } else if (mat === 'ruby') {
      e.ell(cx, bt + 3, 10, 6, '#2A0A10'); e.disc(cx, bt + 3, 4.6, '#FF3048'); e.disc(cx - 1, bt + 2, 2.4, '#FF8A80'); e.r(cx - 0.5, bt - 1, 1, 8, '#FFE0A0');
      e.poly([[x0 + 2, lt + 2], [x0 + 5, lt - 6], [x0 + 8, lt + 2]], '#5A5068'); e.poly([[x0 + w - 8, lt + 2], [x0 + w - 5, lt - 6], [x0 + w - 2, lt + 2]], '#5A5068');
    } else if (mat === 'abyss') {
      for (var fx2 = x0 + 2; fx2 < x0 + w - 2; fx2 += 6) { e.disc(fx2 + 2, lt - 1, 2.6, '#E8FFF9'); e.disc(fx2 + 1, lt - 2, 1.2, '#FFFFFF'); }
      [[x0 + 4, by - 10], [x0 + w - 6, bt + 8], [x0 + 22, lt + 6]].forEach(function (q) { e.disc(q[0], q[1], 2.2, '#E8FFF9'); });
    } else if (mat === 'deep') {
      [[x0 + 4, by - 10], [x0 + 8, by - 12], [x0 + 5, by - 15], [x0 + w - 20, lt + 5], [x0 + w - 16, lt + 3], [x0 + 26, bt + 14], [x0 + w - 4, bt + 6]].forEach(function (q) { e.disc(q[0], q[1], 2.4, '#E8DCC0'); e.r(q[0] - 0.5, q[1] - 0.5, 1, 1, '#7A6A50'); });
      [[x0 + 20, 12], [x0 + 32, 8], [x0 + 50, 14], [x0 + 60, 7]].forEach(function (q) { e.path([[q[0], bt - 3], [q[0] + 1, bt + 2], [q[0] - 1, bt + 6], [q[0] + 1, bt - 3 + q[1]]], 2, '#3A9A44'); });
    }
    if (o.vein) { e.path([[x0 + 16, bt + 6], [x0 + 22, bt + 12], [x0 + 20, bt + 20], [x0 + 26, bt + 28]], 1.2, '#40F0E0'); e.path([[x0 + w - 24, bt + 4], [x0 + w - 30, bt + 14], [x0 + w - 26, bt + 24]], 1.2, '#40F0E0'); }
    return e.outline(INK);
  }
  var CCACHE = {};
  function chestArt(o) {
    var key = JSON.stringify(o); if (CCACHE[key]) return CCACHE[key];
    var p = PC(100, 100), fx = 50, fy = 92, mat = o.mat || 'oak';
    if (o.flood) {   /* the material floods up from the base: rows under the line are the new material; a bright band rides the line */
      var A = chestArt(Object.assign({}, o, { flood: null, mat: o.flood.lo })), B = chestArt(Object.assign({}, o, { flood: null, mat: o.flood.hi })), cut = R(fy - o.flood.f * 56);
      p.g.drawImage(B.c, 0, 0); p.g.clearRect(0, cut, 100, 100 - cut); p.g.drawImage(A.c, 0, cut, 100, 100 - cut, 0, cut, 100, 100 - cut);
      var d = p.g.getImageData(0, cut - 2, 100, 3), a = d.data, hi = parseInt(MAT[o.flood.lo].wh.slice(1), 16), gl = parseInt(TY[o.flood.lo].g.slice(1), 16);
      for (var i = 0; i < a.length; i += 4) { if (a[i + 3] === 0) continue; var row = Math.floor(i / 400), n = row === 1 ? 0xFFFFFF : row === 0 ? gl : hi; a[i] = (n >> 16) & 255; a[i + 1] = (n >> 8) & 255; a[i + 2] = n & 255; }
      p.g.putImageData(d, 0, cut - 2);
      return (CCACHE[key] = { c: p.c, ax: fx, ay: fy });
    }
    var gm = slam(p, fx, fy, o, MAT[mat]);
    if (mat !== 'oak' || o.vein) p.g.drawImage(extras(mat, gm, o).c, 0, 0);
    if (o.cracks) o.cracks.lines.forEach(function (ln) { var pts = ln.map(function (q) { return [fx + q[0], fy + q[1]]; }); p.path(pts, 3.4, o.cracks.col); p.path(pts, 1.2, '#FFFFFF'); });
    if (o.sil) {   /* the unknown chest: all ink, a rim of light on its top edges */
      var dd = p.g.getImageData(0, 0, 100, 100), b = dd.data, src = new Uint8ClampedArray(b), rim = parseInt(o.sil.slice(1), 16);
      for (var y = 0; y < 100; y++) for (var x = 0; x < 100; x++) { var k = (y * 100 + x) * 4; if (!src[k + 3]) continue; var top = y < 2 || !src[((y - 2) * 100 + x) * 4 + 3] || x < 1 || !src[(y * 100 + x - 1) * 4 + 3];
        var n2 = top ? rim : 0x1C1428; b[k] = (n2 >> 16) & 255; b[k + 1] = (n2 >> 8) & 255; b[k + 2] = n2 & 255; }
      p.g.putImageData(dd, 0, 0);
    }
    return (CCACHE[key] = { c: p.c, ax: fx, ay: fy });
  }
  /* the chest on screen: floor point (x, fl), k screen px per art px */
  function chestS(S, x, fl, k, o, alpha) { var a = chestArt(o); blit(S, a.c, x, fl, k, a.ax, a.ay, alpha); return { top: fl - 54 * k, gap: fl - 34 * k - k, w: 70 * k }; }

  /* ------------------------------------------------ the scene: sky, ship, rail, deck, crew, captain on the art canvas, shown 2x */
  function scene(S, o) {
    o = o || {};
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over'; X.clearRect(0, 0, AW, AH);
    X.drawImage(IMG.sky, 0, 0); if (o.sky) o.sky(X);
    X.drawImage(IMG.ship, 0, 0); if (o.ship) o.ship(X);
    X.drawImage(IMG.us, 0, 0); X.drawImage(IMG.deck, 0, 0); if (o.deck) o.deck(X);
    if (o.tint) { X.globalCompositeOperation = 'color'; X.fillStyle = rgba(o.tint[0], o.tint[1]); X.fillRect(0, o.tint[2] || 0, AW, AH); X.globalCompositeOperation = 'source-over'; }
    if (o.back) o.back(X);
    (o.crew || []).forEach(function (c) { PEOPLE.draw(X, CREW[c.id], c.x, c.y || FEET, { size: 'stage', anim: c.anim || 'idle', tick: c.tick || 0, noWeapon: c.noWeapon, flip: c.flip }); if (c.after) c.after(X); });
    var info = null; if (o.cap !== false) info = PEOPLE.draw(X, me, o.capx || CAPX, FEET, { size: 'stage', anim: o.cap || 'idle', tick: o.tick || 0, noWeapon: true });
    if (o.front) o.front(X, info);
    S.setTransform(1, 0, 0, 1, 0, 0); S.globalAlpha = 1; S.globalCompositeOperation = 'source-over'; S.imageSmoothingEnabled = false;
    S.fillStyle = '#05030A'; S.fillRect(0, 0, W, H); S.drawImage(art, 0, 0, AW, AH, 0, 0, W, H);
    if (o.dim) { S.fillStyle = 'rgba(10,6,22,' + o.dim + ')'; S.fillRect(0, 0, W, H); }
    return info;
  }

  /* ------------------------------------------------ light and words (screen px) */
  function glow(S, x, y, r, col, a) { S.save(); S.globalCompositeOperation = 'screen'; var g = S.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.45, rgba(col, a * 0.45)); g.addColorStop(1, rgba(col, 0)); S.fillStyle = g; S.fillRect(x - r, y - r, 2 * r, 2 * r); S.restore(); }
  function pool(S, x, y, rx, ry, col, a) { S.save(); S.translate(x, y); S.scale(1, ry / rx); glow(S, 0, 0, rx, col, a); S.restore(); }
  function shafts(S, x, y, col, a, n, len, spread, w0, w1) {
    S.save(); S.globalCompositeOperation = 'screen';
    for (var i = 0; i < n; i++) { var an = n === 1 ? 0 : -spread / 2 + spread * i / (n - 1), tx = x + Math.sin(an) * len, ty = y - Math.cos(an) * len, px = Math.cos(an), py = Math.sin(an);
      var g = S.createLinearGradient(x, y, tx, ty); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0)); S.fillStyle = g;
      S.beginPath(); S.moveTo(x - px * w0 / 2, y - py * w0 / 2); S.lineTo(x + px * w0 / 2, y + py * w0 / 2); S.lineTo(tx + px * w1 / 2, ty + py * w1 / 2); S.lineTo(tx - px * w1 / 2, ty - py * w1 / 2); S.fill(); }
    S.restore();
  }
  function ring(S, x, y, rx, ry, th, col, a) { S.save(); S.globalCompositeOperation = 'screen'; S.strokeStyle = rgba(col, a); S.lineWidth = th; S.beginPath(); S.ellipse(x, y, rx, ry, 0, 0, 2 * PI); S.stroke(); S.restore(); }
  function flash(S, col, a) { S.save(); S.globalCompositeOperation = 'screen'; S.fillStyle = rgba(col, a); S.fillRect(0, 0, W, H); S.restore(); }
  function shade(S, a) { S.fillStyle = 'rgba(10,6,22,' + a + ')'; S.fillRect(0, 0, W, H); }
  function lighten(hex, u) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; r = R(lerp(r, 255, u)); g = R(lerp(g, 255, u)); b = R(lerp(b, 255, u)); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); }
  /* a word: big, 4 px ink outline, a drop, a two-band fill (light top), optional slant; fill2 = the calamity second colour (left/right halves) */
  function word(S, t, x, y, size, fill, o) {
    o = o || {}; S.save(); S.font = size + 'px "Jersey 25"'; S.textAlign = 'center'; S.textBaseline = 'middle'; S.lineJoin = 'round';
    S.translate(R(x), R(y)); if (o.slant) S.transform(1, 0, o.slant, 1, 0, 0);
    var wd = S.measureText(t).width, f;
    if (o.fill2) { f = S.createLinearGradient(-wd / 2, 0, wd / 2, 0); f.addColorStop(0, fill); f.addColorStop(0.5, fill); f.addColorStop(0.5, o.fill2); f.addColorStop(1, o.fill2); }
    else { f = S.createLinearGradient(0, -size * 0.4, 0, size * 0.4); var hi = lighten(fill, 0.55); f.addColorStop(0, hi); f.addColorStop(0.42, hi); f.addColorStop(0.42, fill); f.addColorStop(1, fill); }
    S.fillStyle = INK; S.fillText(t, 4, 6); S.lineWidth = 8; S.strokeStyle = INK; S.strokeText(t, 0, 0); S.fillStyle = f; S.fillText(t, 0, 0);
    S.restore(); return wd;
  }
  function small(S, t, x, y, size, fill) { S.save(); S.font = size + 'px "Jersey 25"'; S.textAlign = 'center'; S.textBaseline = 'middle'; S.lineJoin = 'round'; S.lineWidth = 6; S.strokeStyle = INK; S.strokeText(t, R(x), R(y)); S.fillStyle = fill; S.fillText(t, R(x), R(y)); S.restore(); }
  /* a shout bubble: jagged, cream, ink; tail to (tx, ty) */
  function bubble(S, x, y, rx, ry, tx, ty, t, size, fill, spikes) {
    S.save(); var n = spikes || 18, pts = []; for (var i = 0; i < n * 2; i++) { var an = i / (n * 2) * 2 * PI, k = i % 2 ? 1 : 1.18; pts.push([x + Math.cos(an) * rx * k, y + Math.sin(an) * ry * k]); }
    S.beginPath(); S.moveTo(x - rx * 0.25, y + ry * 0.6); S.lineTo(tx, ty); S.lineTo(x - rx * 0.05, y + ry * 0.75); S.closePath(); S.fillStyle = '#FFF4D8'; S.fill(); S.lineWidth = 6; S.strokeStyle = INK; S.stroke();
    S.beginPath(); pts.forEach(function (q, i) { if (i) S.lineTo(q[0], q[1]); else S.moveTo(q[0], q[1]); }); S.closePath(); S.fillStyle = '#FFF4D8'; S.fill(); S.lineWidth = 6; S.stroke();
    S.restore(); word(S, t, x, y + 2, size, fill);
  }
  function sq(S, x, y, s, col) { S.fillStyle = col; S.fillRect(R(x - s / 2), R(y - s / 2), s, s); }
  function sparks(S, x, y, n, rad, col, seed, s) { var rr = rng(seed); for (var i = 0; i < n; i++) { var an = rr() * 2 * PI, d = rad * (0.3 + 0.7 * rr()); sq(S, x + Math.cos(an) * d, y + Math.sin(an) * d * 0.8, s || (rr() < 0.3 ? 6 : 4), rr() < 0.25 ? '#FFFFFF' : col); } }
  /* streaks: filled tapered strokes (never thin) from a centre outward */
  function streaks(S, x, y, n, r0, r1, col, a, seed, wd) { var rr = rng(seed); S.save(); S.globalCompositeOperation = 'screen'; S.fillStyle = rgba(col, a);
    for (var i = 0; i < n; i++) { var an = rr() * 2 * PI, a0 = r0 * (0.8 + 0.4 * rr()), a1 = r1 * (0.6 + 0.5 * rr()), w = Math.max(12, (wd || 8) * 1.4) * (0.7 + 0.6 * rr()), px = -Math.sin(an), py = Math.cos(an);
      S.beginPath(); S.moveTo(x + Math.cos(an) * a0 + px * w / 2, y + Math.sin(an) * a0 + py * w / 2); S.lineTo(x + Math.cos(an) * a1, y + Math.sin(an) * a1); S.lineTo(x + Math.cos(an) * a0 - px * w / 2, y + Math.sin(an) * a0 - py * w / 2); S.fill(); }
    S.restore(); }
  /* chunks: pixel debris (ink-edged blocks on the k grid) */
  function chunks(S, x, y, n, rad, k, cols, seed, down) { var rr = rng(seed); for (var i = 0; i < n; i++) { var an = (down ? 0.1 : -0.9) * PI + rr() * PI * (down ? 0.8 : 0.8), d = rad * (0.35 + 0.65 * rr()), w = (2 + Math.floor(rr() * 3)) * k, h = (2 + Math.floor(rr() * 2)) * k, cx = R((x + Math.cos(an) * d) / k) * k, cy = R((y + Math.sin(an) * d * 0.8) / k) * k, c = cols[i % cols.length];
    S.fillStyle = INK; S.fillRect(cx - k, cy - k, w + 2 * k, h + 2 * k); S.fillStyle = c; S.fillRect(cx, cy, w, h); S.fillStyle = lighten(c, 0.5); S.fillRect(cx, cy, w, k); } }
  /* a bolt / crack of light: a filled zig-zag band at least 6 px wide with a hot core */
  function band(S, pts, wd, col, core) { S.save(); S.lineJoin = 'miter'; S.lineCap = 'square'; S.beginPath(); pts.forEach(function (q, i) { if (i) S.lineTo(q[0], q[1]); else S.moveTo(q[0], q[1]); });
    S.strokeStyle = INK; S.lineWidth = wd + 6; S.stroke(); S.strokeStyle = col; S.lineWidth = wd; S.stroke(); if (core) { S.strokeStyle = core; S.lineWidth = Math.max(2, wd / 3); S.stroke(); } S.restore(); }

  /* ------------------------------------------------ the chest lit (rarity and type): pool, shafts, glow, the chest, its gap flare */
  function litChest(S, x, k, o, li) {
    li = li || {}; var col = li.col || '#FFFFFF', a = li.a === undefined ? 0.6 : li.a, gapY = FLOOR - 35 * k;
    pool(S, x, FLOOR, 80 + 40 * k, 22 + 6 * k, col, a * 0.9);
    if (li.shafts !== false) shafts(S, x, gapY, col, a * 0.6, li.n || 5, li.len || 140 + 50 * k, li.spread || 1.4, 30 + 6 * k, 60 + 20 * k);
    glow(S, x, gapY, li.r || 60 + 30 * k, col, a * 0.7);
    var g = chestS(S, x, FLOOR - (li.lift || 0), k, o);
    if (li.flare !== false) { S.save(); S.globalCompositeOperation = 'screen'; var fw = 70 * k + (li.fw || 60); S.fillStyle = rgba(col, 0.55 * a + 0.2); S.fillRect(R(x - fw / 2), R(gapY - (li.lift || 0) - k), R(fw), 2 * k); S.restore(); }
    return g;
  }
  function dust(S, x, y, n, sz, seed) { var rr = rng(seed); for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, d = 50 + rr() * 120 * sz, s = R((6 + rr() * 8 * sz) / 2) * 2; sq(S, x + side * d, y - 4 - rr() * 22 * sz, s, rr() < 0.5 ? '#D8B888' : '#A88A68'); } }

  /* ------------------------------------------------ pixel props */
  function lanternArt(state, col, col2) {   // state 0 dark, 1 lit, 2 bursting; 11 x 16 art
    var p = PC(13, 18), gl = state ? col : '#2A2438', gl2 = state ? (col2 || col) : '#2A2438';
    p.r(5, 0, 3, 2, '#4A5468'); p.r(2, 2, 9, 2, '#262A36'); p.r(2, 2, 9, 1, '#4A5468');
    p.r(3, 4, 7, 9, gl); p.r(6.5, 4, 3.5, 9, gl2);
    if (state) { p.r(5, 6, 3, 5, '#FFFFFF'); p.r(4, 5, 1, 7, lighten(col, 0.5)); }
    else { p.r(4, 5, 1, 7, '#3A3450'); p.r(4, 5, 5, 1, '#3A3450'); }
    p.r(2, 4, 1, 9, '#262A36'); p.r(10, 4, 1, 9, '#262A36'); p.r(6, 4, 1, 9, '#262A36'); p.r(2, 13, 9, 2, '#262A36'); p.r(4, 15, 5, 1, '#4A5468');
    return p.outline(INK);
  }
  function nestArt() { var p = PC(30, 16); p.r(1, 2, 28, 12, '#6B4428'); p.r(1, 2, 28, 2, '#AC7A40'); for (var x = 3; x < 28; x += 5) p.r(x, 4, 1, 10, '#4A2E1A'); p.r(1, 8, 28, 2, '#4A5468'); p.r(1, 8, 28, 1, '#9AA6B8'); return p.outline(INK); }
  function compassArt() {
    var p = PC(184, 184), c = 92, r = 86;
    p.disc(c, c, r, '#8A5A14'); p.disc(c, c, r - 1, '#C98A1C'); p.disc(c, c, r - 2, '#FFE27A', r - 4); p.disc(c, c, r - 8, '#8A5A14'); p.disc(c, c, r - 9, '#E8D6A8'); p.disc(c, c, r - 26, '#D8C08C', r - 28);
    for (var i = 0; i < 8; i++) { var an = i * PI / 4, L = i % 2 ? 34 : 54, wd = i % 2 ? 6 : 9, tx = c + Math.sin(an) * L, ty = c - Math.cos(an) * L, px = Math.cos(an) * wd, py = Math.sin(an) * wd;
      p.poly([[c - px, c - py], [tx, ty], [c, c]], i % 2 ? '#5A6A9A' : '#2A3A6A'); p.poly([[c + px, c + py], [tx, ty], [c, c]], i === 0 ? '#C03040' : i % 2 ? '#8A9ACA' : '#4A5A8A'); }
    p.disc(c, c, 7, '#8A5A14'); p.disc(c, c, 5, '#FFE27A');
    return p.outline(INK);
  }
  var CANG = { S: 0, A: -51.4, B: -102.8, C: -154.3, D: 154.3, E: 102.8, F: 51.4 };
  function anvilArt() { var p = PC(46, 26); p.poly([[2, 2], [44, 2], [44, 6], [34, 9], [30, 9], [30, 16], [36, 24], [10, 24], [16, 16], [16, 9], [8, 8], [0, 4]], '#4A5468'); p.r(2, 2, 42, 2, '#9AA6B8'); p.r(16, 10, 4, 8, '#262A36'); p.r(10, 22, 26, 2, '#262A36'); return p.outline(INK); }
  function hammerArt() { var p = PC(22, 40); p.r(9, 10, 4, 30, '#86592C'); p.r(9, 10, 1, 30, '#AC7A40'); p.r(1, 0, 20, 11, '#4A5468'); p.r(1, 0, 20, 2, '#9AA6B8'); p.r(1, 9, 20, 2, '#262A36'); p.r(0, 2, 1, 7, '#262A36'); return p.outline(INK); }
  function sealArt(r, crack, col) { var p = PC(r * 2 + 8, r * 2 + 8), c = r + 4; p.disc(c + 1, c + 1, r, '#5A0814'); p.disc(c, c, r, '#9A1424'); p.disc(c - 1, c - 1, r - 3, '#B82030'); p.disc(c - 3, c - 3, r * 0.35, '#E05050'); p.disc(c, c, r - 6, '#8A1020', r - 7);
    if (crack) { p.path([[c - r, c - 3], [c - 4, c + 1], [c + 2, c - 5], [c + r, c + 2]], 2.4, col); p.path([[c, c - r], [c - 2, c - 4], [c + 3, c + 4], [c + 1, c + r]], 2.4, col); p.path([[c - r, c - 3], [c - 4, c + 1], [c + 2, c - 5], [c + r, c + 2]], 0.9, '#FFFFFF'); }
    return p.outline(INK); }
  function bundleDiag(L, wd) {   /* the blade wrapped in sailcloth and rope, rasterised on the 45-degree diagonal (no rotated image) */
    var p = PC(L + 24, L + 24), a = [10, L + 12], b = [L + 12, 10];
    p.thick(a[0], a[1], b[0], b[1], wd, '#D8C8A0'); p.thick(a[0] + 3, a[1] + 1, b[0] + 1, b[1] + 3, wd * 0.45, '#B8A47C'); p.thick(a[0] - 2, a[1] - 3, b[0] - 3, b[1] - 2, 2, '#F0E4C4');
    for (var u = 0.12; u < 0.95; u += 0.16) { var x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); p.thick(x - 7, y - 7, x + 7, y + 7, 3.2, '#8C6B4A'); }
    return p.outline(INK); }
  function bundleArt(len, wd) {   /* a blade wrapped in sailcloth and rope, lying along +x, centre at (len/2+4, wd/2+4) */
    var p = PC(len + 8, wd + 8); p.poly([[4, 4 + wd * 0.2], [len, 4], [len + 4, 4 + wd / 2], [len, 4 + wd], [4, 4 + wd * 0.8]], '#D8C8A0'); p.r(6, 4 + wd * 0.55, len - 6, wd * 0.3, '#B8A47C'); p.r(6, 5, len - 8, 2, '#F0E4C4');
    for (var x = 12; x < len; x += 13) { p.poly([[x, 3], [x + 4, 3], [x - 2, wd + 5], [x - 6, wd + 5]], '#8C6B4A'); p.r(x - 1, 3, 2, 2, '#C9A87C'); }
    return p.outline(INK); }
  function gemArt(col) { var p = PC(14, 14); p.poly([[2, 5], [5, 1], [9, 1], [12, 5], [7, 13]], col); p.poly([[2, 5], [5, 1], [7, 1], [7, 13]], lighten(col, 0.45)); p.r(5, 2, 2, 2, '#FFFFFF'); return p.outline(INK); }
  function socketBar(n) { var p = PC(n * 18 + 10, 22); p.r(0, 3, n * 18 + 10, 16, '#8A5A14'); p.r(0, 3, n * 18 + 10, 3, '#FFE27A'); p.r(0, 16, n * 18 + 10, 3, '#5A3A0C'); for (var i = 0; i < n; i++) { p.disc(9 + i * 18, 11, 6.5, '#3A2408'); p.disc(9 + i * 18, 11, 5, '#1A1008'); } return p.outline(INK); }
  function chainArt(len, broken) { var p = PC(8, len); for (var y = 0; y < len - 6; y += 7) { if (broken && y > len * 0.45 && y < len * 0.6) continue; if ((y / 7) % 2 === 0) { p.r(1, y, 6, 8, '#6A7488'); p.r(3, y + 2, 2, 4, 'rgba(0,0,0,0)'); p.g.clearRect(3, y + 2, 2, 4); p.r(1, y, 6, 1, '#AAB4C4'); } else { p.r(3, y, 2, 8, '#9AA6B8'); } } return p.outline(INK); }
  function padArt(col, col2) { var p = PC(12, 13); p.r(3, 0, 6, 2, '#6A7488'); p.r(3, 0, 2, 5, '#6A7488'); p.r(7, 0, 2, 5, '#6A7488'); p.r(1, 4, 10, 8, col); if (col2) p.r(6, 4, 5, 8, col2); p.r(1, 4, 10, 2, lighten(col, 0.5)); p.r(5, 7, 2, 3, INK); return p.outline(INK); }
  function tarpArt(lift) {   /* sailcloth over the chest (74 x 60 art), lift 0..1 pulls the right corner up */
    var p = PC(90, 70), L = lift || 0;
    p.poly([[6, 66], [4, 30], [12, 10], [40, 6], [68, 10], [78, 30], [80 + L * 4, 66 - L * 30], [60, 64 - L * 6], [40, 67], [22, 64]], '#D8C8A0');
    p.poly([[4, 30], [12, 10], [40, 6], [40, 14], [16, 18]], '#F0E4C4'); p.poly([[58, 40], [78, 30], [80 + L * 4, 66 - L * 30], [62, 60 - L * 6]], '#B8A47C');
    p.path([[8, 44], [40, 47], [78, 44]], 2.4, '#8C6B4A'); p.path([[40, 8], [40, 67]], 2.4, '#8C6B4A'); p.disc(40, 46, 3, '#C9A87C');
    [[16, 30], [30, 26], [56, 28], [20, 56], [60, 54]].forEach(function (q) { p.r(q[0], q[1], 7, 1, '#B8A47C'); });
    return p.outline(INK); }
  /* the test-cut targets F..S (art px; base on the deck) */
  function targetArt(g) {
    var p = PC(40, 70), b = 68;
    if (g === 'F') { p.r(18, b - 40, 3, 40, '#86592C'); p.ell(19.5, b - 30, 9, 11, '#D8B060'); p.r(12, b - 34, 15, 2, '#A88030'); p.r(12, b - 26, 15, 2, '#A88030'); p.disc(19.5, b - 46, 6, '#D8B060'); p.r(10, b - 32, 20, 3, '#C09848'); }
    if (g === 'E') { p.r(9, b - 24, 22, 24, '#6B4428'); for (var y = b - 22; y < b; y += 5) p.r(10, y, 20, 1, '#86592C'); p.r(9, b - 20, 22, 3, '#4A5468'); p.r(9, b - 7, 22, 3, '#4A5468'); p.r(10, b - 24, 20, 2, '#AC7A40'); }
    if (g === 'D') { p.r(6, b - 28, 28, 28, '#86592C'); p.r(6, b - 28, 28, 3, '#AC7A40'); p.thick(9, b - 25, 31, b - 3, 3, '#5A3A1E'); p.thick(31, b - 25, 9, b - 3, 3, '#5A3A1E'); p.r(6, b - 3, 28, 3, '#5A3A1E'); }
    if (g === 'C') { p.r(11, b - 46, 18, 46, '#6B4428'); p.r(11, b - 46, 5, 46, '#86592C'); p.ell(20, b - 46, 9, 3, '#C9A070'); p.r(24, b - 30, 2, 10, '#4A2E1A'); }
    if (g === 'B') { [[10, b - 6], [20, b - 6], [30, b - 6], [15, b - 15], [25, b - 15], [20, b - 24]].forEach(function (q) { p.disc(q[0], q[1], 5.5, '#3A4050'); p.disc(q[0] - 1.5, q[1] - 1.5, 2, '#8A94A8'); }); }
    if (g === 'A') { p.r(18, b - 48, 4, 42, '#4A5468'); p.r(10, b - 46, 20, 4, '#4A5468'); p.disc(20, b - 52, 4.5, '#4A5468', 2); p.thick(6, b - 14, 20, b - 3, 4, '#4A5468'); p.thick(34, b - 14, 20, b - 3, 4, '#4A5468'); p.poly([[3, b - 18], [9, b - 16], [5, b - 11]], '#4A5468'); p.poly([[37, b - 18], [31, b - 16], [35, b - 11]], '#4A5468'); p.r(18, b - 48, 1, 42, '#9AA6B8'); }
    if (g === 'S') { p.r(8, b - 58, 24, 58, '#262A36'); p.r(8, b - 58, 6, 58, '#4A5468'); p.r(6, b - 62, 28, 6, '#262A36'); p.r(6, b - 62, 28, 2, '#6A7488'); p.r(6, b - 30, 28, 4, '#4A5468'); p.r(6, b - 12, 28, 4, '#4A5468'); p.disc(20, b - 60, 6, '#0A0610'); }
    return p.outline(INK);
  }
  var TARG = 'FEDCBAS'.split(''), TX = [224, 284, 344, 404, 464, 524, 590];   // art x (target centres)

  /* ------------------------------------------------ the weapon (m4's LIGHTHOUSE LANCE, a LEGENDARY drawing), rasterised natively at a bigger scale */
  var WID = 'lighthouse', BIGW = {};
  function wdef(k) { var key = WID + k; if (BIGW[key]) return BIGW[key]; var d0 = window.M4ART[WID], d = {}; for (var q in d0) d[q] = d0[q]; d.id = d0.id + '_b' + R(k * 10); d.k = k * 27 / d0.len; return (BIGW[key] = d); }
  function weapon(S, ang, gx, gy, k, o) {   // grip at screen (gx, gy); shown at 2 screen px per art px
    o = o || {}; var rs = M4.raster(wdef(k), ang, 0, 0, false), c = rs.c;
    if (o.tint) { var t = document.createElement('canvas'); t.width = c.width; t.height = c.height; var g = t.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = rgba(o.tint, o.ta || 0.5); g.fillRect(0, 0, t.width, t.height); c = t; }
    if (o.glow) glow(S, gx + Math.sin(ang * PI / 180) * (wdef(k).len * wdef(k).k), gy - Math.cos(ang * PI / 180) * (wdef(k).len * wdef(k).k), wdef(k).len * wdef(k).k * 2.2, o.glow, o.ga || 0.5);
    blit(S, c, R(gx / 2) * 2, R(gy / 2) * 2, 2, rs.ox, rs.oy, o.alpha);
    return rs;
  }
  function weaponAt(S, cx, cy, ang, k, o) { var L = wdef(k).len * wdef(k).k * 2, a = ang * PI / 180; return weapon(S, ang, cx - Math.sin(a) * L / 2, cy + Math.cos(a) * L / 2, k, o); }   // centred at (cx, cy)
  /* the grade stage: an open LEGENDARY chest (the drop) under the blade */
  function gradeBase(S, o) { o = o || {}; var info = scene(S, Object.assign({ dim: 0.42 }, o)); pool(S, o.cx || GX, FLOOR, 200, 40, LAD[4].c, 0.5); shafts(S, o.cx || GX, FLOOR - 70, LAD[4].c, 0.22, 3, 260, 0.5, 60, 120); chestS(S, o.cx || GX, FLOOR, 2, { mat: 'oak', lid: 1, col: LAD[4].c, L: 1 }); return info; }

  /* ================================================ THE BOARDS ================================================ */
  var T = 'ruby';   // every TYPE board climbs REGULAR -> GOLD -> DIAMOND and lands on RUBY (one under DEEP-SEA), so the six are compared on the same result
  function typeHold(S, o) {
    o = o || {}; litChest(S, SX, 3, { mat: T }, { col: TY[T].g, a: 0.75, n: 5 });
    sparks(S, SX, FLOOR - 120, 10, 170, TY[T].g, 7, 4);
    if (o.word !== false) word(S, 'RUBY!', SX, FLOOR - 230, 88, TY[T].g, { slant: -0.12 });
  }
  function typeHit(S, o) {
    o = o || {}; flash(S, TY[T].g, 0.18); streaks(S, SX, FLOOR - 90, 16, 120, 520, TY[T].g, 0.5, 31, 30);
    litChest(S, SX, 3, { mat: T, sq: -2 }, { col: TY[T].g, a: 0.95, n: 7, spread: 1.9, lift: 6, fw: 200 });
    if (o.word !== false) word(S, 'RUBY!', SX, FLOOR - 246, 100, TY[T].g, { slant: -0.12 });
  }
  var BOARDS = {
    type: { title: 'CHEST TYPE', sub: 'every board climbs REGULAR > GOLD > DIAMOND and lands on RUBY', rows: [
      { id: 'T1', name: 'SILHOUETTE FLOOD', frames: [
        ['Black chest slams down; deck dims', '0-300', function (S) { scene(S, { dim: 0.45 }); glow(S, SX, FLOOR - 60, 120, '#B8A8D8', 0.25); dust(S, SX, FLOOR, 10, 1, 3); chestS(S, SX, FLOOR, 2, { mat: 'oak', sil: '#B8A8D8', sq: 2 }); }],
        ['Material floods up: OAK, GOLD, now DIAMOND', '300-1500', function (S) { scene(S, { dim: 0.5 }); pool(S, SX, FLOOR, 160, 34, TY.diamond.g, 0.5); glow(S, SX, FLOOR - 50, 130, TY.diamond.g, 0.4); chestS(S, SX, FLOOR, 2, { mat: 'diamond', flood: { lo: 'diamond', hi: 'gold', f: 0.55 } }); sparks(S, SX, FLOOR - 70, 14, 110, TY.diamond.g, 11, 4); }],
        ['RUBY reaches the lid, diamond flakes off', '+100', function (S) { scene(S, { dim: 0.42 }); typeHit(S); chunks(S, SX, FLOOR - 190, 14, 150, 3, ['#8CCCF4', '#E0F6FF', '#4E94D8'], 5); }],
        ['RUBY read: red light on the deck, the word', 'hold 700', function (S) { scene(S, { dim: 0.42, tint: ['#FF2030', 0.18, 220] }); typeHold(S); }]] },
      { id: 'T2', name: 'THE DECK TELLS FIRST', frames: [
        ['Gold glints race along the planks; chest unseen', '0-500', function (S) { scene(S, { dim: 0.32, deck: function (X) { glints(X, '#FFD23C', 1); } }); fallSil(S, 120, 0.6); }],
        ['Frost crawls over the gold: it is better', '500-1300', function (S) { scene(S, { dim: 0.36, deck: function (X) { glints(X, '#FFD23C', 0.4); frost(X, 1); } }); fallSil(S, 250, 0.8); }],
        ['Red floods the deck as RUBY slams in', '+100', function (S) { scene(S, { dim: 0.4, deck: function (X) { frost(X, 0.5); }, tint: ['#FF2030', 0.55, 214] }); pool(S, SX, FLOOR + 40, 700, 140, '#FF2030', 0.55); typeHit(S); chunks(S, SX, FLOOR + 10, 16, 360, 2, ['#CFEFFF', '#8CC8F0'], 9, true); }],
        ['RUBY; the deck stays red-lit', 'hold 700', function (S) { scene(S, { dim: 0.42, tint: ['#FF2030', 0.4, 214] }); pool(S, SX, FLOOR + 40, 620, 120, '#FF2030', 0.35); typeHold(S); }]] },
      { id: 'T5', name: 'SKIN CRACKS', frames: [
        ['Plain chest lands; gold light cracks its skin', '0-400', function (S) { scene(S, { dim: 0.4 }); glow(S, SX, FLOOR - 60, 140, TY.gold.g, 0.35); chestS(S, SX, FLOOR, 2, { mat: 'oak', cracks: { col: '#FFD23C', lines: CRK1 } }); }],
        ['Oak skin bursts off: GOLD, already cracking blue', '400-1400', function (S) { scene(S, { dim: 0.45 }); glow(S, SX, FLOOR - 60, 170, TY.gold.g, 0.45); chunks(S, SX, FLOOR - 60, 18, 190, 2, ['#6B4428', '#86592C', '#4A2E1A'], 21); chestS(S, SX, FLOOR, 2, { mat: 'gold', cracks: { col: '#A8E8FF', lines: CRK2 } }); }],
        ['DIAMOND shell explodes: RUBY inside, punch', '+100', function (S) { scene(S, { dim: 0.42 }); chunks(S, SX, FLOOR - 120, 22, 260, 3, ['#8CCCF4', '#E0F6FF', '#4E94D8'], 23); typeHit(S); }],
        ['RUBY, the old skins scattered on the deck', 'hold 700', function (S) { scene(S, { dim: 0.42 }); typeHold(S); floorBits(S); }]] },
      { id: 'T3', name: 'THE LOOKOUT CALLS IT (on T1)', frames: [
        ['Pim in the crow\'s nest spots it: LOOK!', '0-300', function (S) { scene(S, { dim: 0.45, back: lookout }); glow(S, SX, FLOOR - 60, 120, '#B8A8D8', 0.25); chestS(S, SX, FLOOR, 2, { mat: 'oak', sil: '#B8A8D8', sq: 2 }); bubble(S, 300, 92, 100, 52, 150, 70, 'LOOK!', 64, '#F4ECD8'); }],
        ['She calls each rung as it floods', '300-1500', function (S) { scene(S, { dim: 0.5, back: lookout }); pool(S, SX, FLOOR, 160, 34, TY.diamond.g, 0.5); glow(S, SX, FLOOR - 50, 130, TY.diamond.g, 0.4); chestS(S, SX, FLOOR, 2, { mat: 'diamond', flood: { lo: 'diamond', hi: 'gold', f: 0.55 } }); bubble(S, 330, 92, 150, 52, 150, 70, 'DIAMOND!', 64, TY.diamond.g); }],
        ['RUBY!! the shout lands with the hit', '+100', function (S) { scene(S, { dim: 0.42, back: lookout }); typeHit(S, { word: false }); bubble(S, 340, 100, 160, 70, 150, 70, 'RUBY!!', 96, TY[T].g, 22); }],
        ['The shout IS the word; crew turn to look', 'hold 700', function (S) { scene(S, { dim: 0.42, back: lookout, tint: ['#FF2030', 0.18, 220], crew: [{ id: 'brakka', x: 70, flip: false, anim: 'victory', tick: 3 }] }); typeHold(S, { word: false }); bubble(S, 330, 96, 140, 58, 150, 70, 'RUBY!!', 84, TY[T].g, 20); }]] },
      { id: 'TW1', name: 'THE TARP PULL (wildcard)', frames: [
        ['A tarp-bound chest lands; gold glints at the hem', '0-400', function (S) { scene(S, { dim: 0.35 }); pool(S, SX, FLOOR, 140, 22, TY.gold.g, 0.6); tarp(S, 0); sparks(S, SX, FLOOR - 6, 12, 90, TY.gold.g, 4, 4); }],
        ['Captain tugs a corner: ice-blue light spills', '400-1200', function (S) { scene(S, { dim: 0.42, capx: 214, cap: 'crouch' }); pool(S, SX + 40, FLOOR, 180, 36, TY.diamond.g, 0.7); shafts(S, SX + 60, FLOOR - 20, TY.diamond.g, 0.5, 3, 200, 0.8, 30, 80); tarp(S, 1); }],
        ['One yank: the tarp flies, RUBY', '+120', function (S) { scene(S, { dim: 0.42, capx: 214, cap: 'victory', tick: 2 }); typeHit(S); flyTarp(S); }],
        ['Tarp settles behind; RUBY glows', 'hold 700', function (S) { scene(S, { dim: 0.42, capx: 214, cap: 'victory', tick: 5 }); restTarp(S); typeHold(S); }]] },
      { id: 'TW2', name: 'THE DECK GIVES WAY (wildcard)', frames: [
        ['A chest drops from the sky; its shadow spreads', '0-500', function (S) { scene(S, { dim: 0.32 }); shadowE(S, 1.0); fallSil(S, 150, 1, true); }],
        ['First impact: GOLD cracks the planks', '500', function (S) { scene(S, { dim: 0.38 }); deckCracks(S, 1); glow(S, SX, FLOOR - 40, 160, TY.gold.g, 0.4); chestS(S, SX, FLOOR + 6, 2, { mat: 'gold' }); chunks(S, SX, FLOOR - 30, 16, 200, 2, ['#86592C', '#AC7A40'], 41); sparks(S, SX, FLOOR - 20, 18, 150, TY.gold.g, 8, 4); }],
        ['Deck gives way: red light blasts up, RUBY', '+120', function (S) { scene(S, { dim: 0.45 }); crater(S, 1); flash(S, TY[T].g, 0.15); shafts(S, SX, FLOOR + 10, TY[T].g, 0.7, 7, 560, 1.5, 60, 200); chestS(S, SX, FLOOR + 18, 3, { mat: T }); craterFront(S); chunks(S, SX, FLOOR - 120, 20, 300, 3, ['#86592C', '#AC7A40', '#4A2E1A'], 43); word(S, 'RUBY!', SX, FLOOR - 230, 100, TY[T].g, { slant: -0.12 }); }],
        ['RUBY sits in its crater, lit from below', 'hold 700', function (S) { scene(S, { dim: 0.45 }); crater(S, 0.7); shafts(S, SX, FLOOR + 10, TY[T].g, 0.45, 5, 420, 1.1, 60, 160); chestS(S, SX, FLOOR + 18, 3, { mat: T }); craterFront(S); word(S, 'RUBY!', SX, FLOOR - 220, 88, TY[T].g, { slant: -0.12 }); }]] }
    ] },
    rarity: { title: 'RARITY', sub: 'the climb to LEGENDARY (R3 also shown at CALAMITY); chest grows 2 > 3 > 4 screen px per art px', rows: [
      { id: 'R3', name: 'THE MAST OF LANTERNS', frames: [
        ['A flare leaves the chest for the mast', '0-400', function (S) { scene(S, { dim: 0.5 }); lanterns(S, 1, -1); litChest(S, SX, 2, { mat: 'oak', col: LAD[0].c, L: 0.6 }, { col: LAD[0].c, a: 0.4, n: 3 }); flare(S, SX, FLOOR - 70, 150, 380, LAD[0].c, 0.5); }],
        ['Climbs the mast lighting lanterns: RARE', '400-1800', function (S) { scene(S, { dim: 0.55 }); lanterns(S, 3, -1); litChest(S, SX, 3, { mat: 'oak', col: LAD[2].c, L: 0.8 }, { col: LAD[2].c, a: 0.55 }); flare(S, SX, FLOOR - 110, 150, LY[3] + 30, LAD[2].c, 1); }],
        ['GOLD lantern bursts; flare stalls under the 6th', '+100', function (S) { scene(S, { dim: 0.5 }); flash(S, LAD[4].c, 0.14); lanterns(S, 5, 5); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1, sq: -1 }, { col: LAD[4].c, a: 0.9, n: 7, spread: 1.8 }); stall(S, LAD[4].c); word(S, 'LEGENDARY', SX + 40, 190, 96, LAD[4].c, { slant: -0.1 }); }],
        ['LEGENDARY: 5 of 7 lit. Height = rarity', 'hold 900', function (S) { scene(S, { dim: 0.5 }); lanterns(S, 5, -1); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1 }, { col: LAD[4].c, a: 0.75 }); word(S, 'LEGENDARY', SX + 40, 186, 84, LAD[4].c, { slant: -0.1 }); small(S, ODDS[4], SX + 40, 244, 32, '#F4ECD8'); }]] },
      { id: 'R3+', name: 'MAST at CALAMITY', frames: [
        ['MYTHICAL: 6 lit, the flare keeps climbing', '1800-3600', function (S) { scene(S, { dim: 0.58, tint: ['#C01040', 0.35, 0] }); lanterns(S, 6, -1); litChest(S, SX, 4, { mat: 'oak', col: LAD[5].c, L: 1 }, { col: LAD[5].c, a: 0.7 }); flare(S, SX, FLOOR - 150, 150, LY[6] + 26, LAD[5].c, 1); }],
        ['Top lantern cracks in two colours', '3600-4200', function (S) { scene(S, { dim: 0.7 }); lanterns(S, 6, -1, true); glow(S, 150, LY[6], 140, LAD[6].c2, 0.5); glow(S, 150, LY[6], 90, LAD[6].c, 0.5); litChest(S, SX, 4, { mat: 'oak', col: LAD[6].c, col2: LAD[6].c2, L: 1 }, { col: LAD[6].c, a: 0.5, n: 3 }); }],
        ['Top lantern bursts; the sea opens into a maelstrom', '+120', function (S) { scene(S, { dim: 0.45, sky: maelstrom, ship: maelSea }); flash(S, LAD[6].c2, 0.16); lanterns(S, 6, 6, false, true); calChest(S, 1); word(S, 'CALAMITY', SX + 40, 186, 104, LAD[6].c, { fill2: LAD[6].c2, slant: -0.1 }); }],
        ['CALAMITY: abyss light from below, teal + foam', 'hold 1300', function (S) { scene(S, { dim: 0.5, sky: maelstrom, ship: maelSea }); lanterns(S, 6, -1, false, true); calChest(S, 0.75); word(S, 'CALAMITY', SX + 40, 186, 90, LAD[6].c, { fill2: LAD[6].c2, slant: -0.1 }); small(S, ODDS[6], SX + 40, 246, 34, '#F4ECD8'); }]] },
      { id: 'RW3', name: 'THE COUNT (wildcard: the number is the odds)', frames: [
        ['A number climbs fast over the chest: 1, 2, 3...5', '0-600', function (S) { scene(S, { dim: 0.45 }); litChest(S, SX, 2, { mat: 'oak', col: LAD[1].c, L: 0.6 }, { col: LAD[1].c, a: 0.4, n: 3 }); countUp(S, 5, 1, 0); }],
        ['...7, then it JUMPS to 12 and keeps going', '600-1500', function (S) { scene(S, { dim: 0.5 }); litChest(S, SX, 3, { mat: 'oak', col: LAD[2].c, L: 0.8 }, { col: LAD[2].c, a: 0.55 }); countUp(S, 12, 2, 1); }],
        ['Crosses 40: LEGENDARY locks, punch', '+100', function (S) { scene(S, { dim: 0.5 }); flash(S, LAD[4].c, 0.14); streaks(S, SX, 190, 24, 90, 420, LAD[4].c, 0.5, 3, 14); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1, sq: -1 }, { col: LAD[4].c, a: 0.9, n: 7 }); countUp(S, 40, 4, 2); }],
        ['1 in 40 = LEGENDARY: the number IS the odds', 'hold 900', function (S) { scene(S, { dim: 0.5 }); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1 }, { col: LAD[4].c, a: 0.7 }); countUp(S, 40, 4, 3); }]] },
      { id: 'R4', name: 'SKY RUNGS', frames: [
        ['Grey glow under the usual dusk', '0-300', function (S) { scene(S, { dim: 0.3 }); litChest(S, SX, 2, { mat: 'oak', col: LAD[0].c, L: 0.5, sq: 2 }, { col: LAD[0].c, a: 0.35, n: 3 }); }],
        ['Each rung re-paints the sky: green, now blue night', '300-1800', function (S) { scene(S, { dim: 0.3, sky: function (X) { skyRung(X, 2); aurora(X, 0.35); } }); litChest(S, SX, 3, { mat: 'oak', col: LAD[2].c, L: 0.8 }, { col: LAD[2].c, a: 0.6 }); }],
        ['Blue night shatters off: gold sunset behind', '+100', function (S) { scene(S, { dim: 0.2, sky: function (X) { skyRung(X, 4); } }); sunS(S, 1.1); skyShards(S); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1, sq: -1 }, { col: LAD[4].c, a: 0.9, n: 7 }); word(S, 'LEGENDARY', SX + 40, 150, 96, LAD[4].c, { slant: -0.1 }); }],
        ['The whole sky says LEGENDARY', 'hold 900', function (S) { scene(S, { dim: 0.25, sky: function (X) { skyRung(X, 4); } }); sunS(S, 1); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1 }, { col: LAD[4].c, a: 0.7 }); word(S, 'LEGENDARY', SX + 40, 150, 84, LAD[4].c, { slant: -0.1 }); small(S, ODDS[4], SX + 40, 206, 32, '#F4ECD8'); }]] },
      { id: 'R5', name: 'SHOCKWAVE RINGS', frames: [
        ['Chest squats; a grey ring leaves it', '0-300', function (S) { scene(S, { dim: 0.35 }); ring(S, SX, FLOOR, 170, 38, 10, LAD[0].c, 0.7); litChest(S, SX, 2, { mat: 'oak', col: LAD[0].c, L: 0.5, sq: 3 }, { col: LAD[0].c, a: 0.35, shafts: false }); }],
        ['Bigger ring each rung; the captain braces', '300-1600', function (S) { scene(S, { dim: 0.4, cap: 'crouch' }); ring(S, SX, FLOOR, 560, 120, 10, LAD[0].c, 0.3); ring(S, SX, FLOOR, 400, 88, 14, LAD[1].c, 0.55); ring(S, SX, FLOOR, 250, 56, 18, LAD[2].c, 0.95); litChest(S, SX, 3, { mat: 'oak', col: LAD[2].c, L: 0.8 }, { col: LAD[2].c, a: 0.55, shafts: false }); }],
        ['GOLD ring sweeps the deck; captain staggers', '+100', function (S) { scene(S, { dim: 0.42, cap: 'stagger', tick: 2 }); flash(S, LAD[4].c, 0.14); pool(S, SX, FLOOR, 760, 170, LAD[4].c, 0.35); ring(S, SX, FLOOR, 720, 160, 26, LAD[4].c, 1); ring(S, SX, FLOOR, 560, 124, 10, LAD[3].c, 0.5); dust(S, SX, FLOOR, 22, 2.2, 6); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1, sq: 2 }, { col: LAD[4].c, a: 0.9, n: 7 }); word(S, 'LEGENDARY', SX + 40, 190, 96, LAD[4].c, { slant: -0.1 }); }],
        ['LEGENDARY; the deck still hums gold', 'hold 900', function (S) { scene(S, { dim: 0.42 }); ring(S, SX, FLOOR, 300, 66, 8, LAD[4].c, 0.4); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1 }, { col: LAD[4].c, a: 0.75 }); word(S, 'LEGENDARY', SX + 40, 186, 84, LAD[4].c, { slant: -0.1 }); small(S, ODDS[4], SX + 40, 244, 32, '#F4ECD8'); }]] },
      { id: 'R6', name: 'THE CHEST BREATHES', frames: [
        ['Inhale: light is sucked into the lid', '0-400', function (S) { scene(S, { dim: 0.45 }); inhale(S, LAD[0].c); litChest(S, SX, 2, { mat: 'oak', col: LAD[0].c, L: 0.4, sq: -2 }, { col: LAD[0].c, a: 0.3, shafts: false }); }],
        ['Exhales blue, a size bigger; gaps lengthen', '400-2000', function (S) { scene(S, { dim: 0.45 }); puffs(S, SX - 60, FLOOR - 330, 0.6, LAD[1].c, 0.5, 3); litChest(S, SX, 3, { mat: 'oak', col: LAD[2].c, L: 0.8 }, { col: LAD[2].c, a: 0.5, shafts: false }); puffs(S, SX + 10, FLOOR - 190, 1, LAD[2].c, 0.9, 5); }],
        ['Big gold exhale: full size in one breath', '+100', function (S) { scene(S, { dim: 0.42 }); flash(S, LAD[4].c, 0.14); puffRing(S, LAD[4].c); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1, sq: 3 }, { col: LAD[4].c, a: 0.9, n: 7 }); word(S, 'LEGENDARY', SX + 40, 160, 96, LAD[4].c, { slant: -0.1 }); }],
        ['LEGENDARY breathes slow gold', 'hold 900', function (S) { scene(S, { dim: 0.42 }); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1 }, { col: LAD[4].c, a: 0.7 }); puffs(S, SX + 80, FLOOR - 280, 0.6, LAD[4].c, 0.5, 9); word(S, 'LEGENDARY', SX + 40, 160, 84, LAD[4].c, { slant: -0.1 }); small(S, ODDS[4], SX + 40, 218, 32, '#F4ECD8'); }]] },
      { id: 'RW1', name: 'SIX CHAINS (wildcard)', frames: [
        ['Arrives caged in 6 chains, one lock per rung', '0-400', function (S) { scene(S, { dim: 0.45 }); glow(S, SX, FLOOR - 60, 130, LAD[0].c, 0.3); chained(S, 2, 0, LAD[0].c); }],
        ['Chains snap in order: green, blue', '400-1800', function (S) { scene(S, { dim: 0.48 }); glow(S, SX, FLOOR - 90, 220, LAD[2].c, 0.5); shafts(S, SX, FLOOR - 105, LAD[2].c, 0.5, 5, 300, 1.4, 40, 110); chained(S, 3, 2, LAD[2].c); chunks(S, SX, FLOOR - 160, 12, 240, 3, ['#6A7488', '#9AA6B8'], 61); }],
        ['GOLD lock bursts, punch; two locks hold', '+100', function (S) { scene(S, { dim: 0.45 }); flash(S, LAD[4].c, 0.14); streaks(S, SX, FLOOR - 120, 22, 140, 520, LAD[4].c, 0.45, 13, 14); pool(S, SX, FLOOR, 260, 60, LAD[4].c, 0.8); shafts(S, SX, FLOOR - 145, LAD[4].c, 0.6, 7, 380, 1.7, 60, 170); chained(S, 4, 4, LAD[4].c); chunks(S, SX, FLOOR - 200, 16, 280, 4, ['#6A7488', '#9AA6B8', '#FFD23C'], 63); word(S, 'LEGENDARY', SX + 40, 160, 96, LAD[4].c, { slant: -0.1 }); }],
        ['LEGENDARY; crimson + calamity locks stay shut', 'hold 900', function (S) { scene(S, { dim: 0.45 }); pool(S, SX, FLOOR, 240, 54, LAD[4].c, 0.6); shafts(S, SX, FLOOR - 145, LAD[4].c, 0.5, 5, 340, 1.4, 60, 150); chained(S, 4, 4, LAD[4].c); word(S, 'LEGENDARY', SX + 40, 160, 84, LAD[4].c, { slant: -0.1 }); small(S, ODDS[4], SX + 40, 218, 32, '#F4ECD8'); }]] },
      { id: 'RW2', name: 'THE SALUTE (wildcard)', frames: [
        ['The chest fires a rocket from its lid', '0-300', function (S) { scene(S, { dim: 0.42 }); rocket(S, SX, FLOOR - 120, SX - 20, 300, LAD[0].c); litChest(S, SX, 2, { mat: 'oak', col: LAD[0].c, L: 0.5 }, { col: LAD[0].c, a: 0.35, n: 3 }); }],
        ['One salvo per rung: green, then blue', '300-1800', function (S) { scene(S, { dim: 0.5 }); fw(S, 300, 130, 90, LAD[1].c, 0.35, 3); fw(S, 860, 120, 120, LAD[2].c, 0.85, 4); rocket(S, SX, FLOOR - 160, SX + 30, 230, LAD[3].c); litChest(S, SX, 3, { mat: 'oak', col: LAD[2].c, L: 0.8 }, { col: LAD[2].c, a: 0.5, n: 3 }); }],
        ['Giant GOLD burst right above the chest', '+100', function (S) { scene(S, { dim: 0.5 }); flash(S, LAD[4].c, 0.12); fw(S, SX, 170, 300, LAD[4].c, 0.95, 7, true); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1, sq: -1 }, { col: LAD[4].c, a: 0.9, n: 5 }); word(S, 'LEGENDARY', SX + 40, 170, 96, LAD[4].c, { slant: -0.1 }); }],
        ['Gold rain falls on LEGENDARY', 'hold 900', function (S) { scene(S, { dim: 0.5 }); rain(S, LAD[4].c); litChest(S, SX, 4, { mat: 'oak', col: LAD[4].c, L: 1 }, { col: LAD[4].c, a: 0.7 }); word(S, 'LEGENDARY', SX + 40, 170, 84, LAD[4].c, { slant: -0.1 }); small(S, ODDS[4], SX + 40, 228, 32, '#F4ECD8'); }]] }
    ] },
    grade: { title: 'GRADE F-S', sub: 'the LIGHTHOUSE LANCE out of a LEGENDARY chest; every board ends at A after a near-miss at S', rows: [
      { id: 'G3', name: 'THE COMPASS (the blade is the needle)', frames: [
        ['Compass rises; the blade spins as its needle', '0-500', function (S) { gradeBase(S); compass(S, 300, null); spin(S); }],
        ['Slows past B, A... trembles at the S line', '1600-2400', function (S) { gradeBase(S, { dim: 0.5 }); compass(S, 262, 'S'); needle(S, -14, 0.35); needle(S, -22, 0.35); needle(S, -18, 1); }],
        ['Falls back to A: the A slams out of the dial', '+100', function (S) { gradeBase(S, { dim: 0.5 }); flash(S, GR.A, 0.12); compass(S, 262, 'A'); needle(S, CANG.A, 1, GR.A); streaks(S, GX + Math.sin(CANG.A * PI / 180) * 150, 262 - Math.cos(CANG.A * PI / 180) * 150, 16, 30, 160, GR.A, 0.6, 5, 10); word(S, 'A', GX - 250, 170, 200, GR.A, { slant: -0.1 }); }],
        ['A held; the needle rests one notch under S', 'hold 800', function (S) { gradeBase(S, { dim: 0.5 }); compass(S, 262, 'A', 0.6); needle(S, CANG.A, 1, GR.A); word(S, 'A', GX - 250, 170, 176, GR.A, { slant: -0.1 }); }]] },
      { id: 'G4', name: 'THE FORGE', frames: [
        ['Blade on the anvil, hammer raised: F', '0-400', function (S) { forge(S, 0); }],
        ['Each blow +1 letter: D, C... sparks grow', '400-1800', function (S) { forge(S, 1); }],
        ['Last blow held 600 ms, glows near S-white, STRIKE: A', '+120', function (S) { forge(S, 2); }],
        ['A: the blade cools to gold, steam rises', 'hold 800', function (S) { forge(S, 3); }]] },
      { id: 'G5', name: 'THE WAX SEAL', frames: [
        ['A cloth-bound blade rises, sealed in red wax', '0-400', function (S) { gradeBase(S); bundle(S, 0); }],
        ['Seal cracks; light leaks B, A, flares near S', '400-2000', function (S) { gradeBase(S, { dim: 0.5 }); bundle(S, 1); }],
        ['Wax bursts, cloth flies, a new seal pressed: A', '+120', function (S) { gradeBase(S, { dim: 0.5 }); flash(S, GR.A, 0.1); weaponAt(S, GX, 250, 45, 3, { glow: GR.A, ga: 0.5 }); chunks(S, GX, 250, 16, 260, 4, ['#9A1424', '#B82030', '#D8C8A0'], 71); bigSeal(S, GX + 150, 330, 1.1); }],
        ['A in the wax, hanging from the hilt', 'hold 800', function (S) { gradeBase(S, { dim: 0.5 }); weaponAt(S, GX, 250, 45, 3, { glow: GR.A, ga: 0.35 }); ribbon(S); bigSeal(S, GX - 140, 430, 1); }]] },
      { id: 'G7', name: 'THE APPRAISER (overlay)', frames: [
        ['Wren lifts her loupe to the blade: HMM...', '0-500', function (S) { gradeBase(S, { crew: [{ id: 'wren', x: 404, anim: 'idle', noWeapon: true }] }); weaponAt(S, GX, 250, 45, 3, { glow: LAD[4].c, ga: 0.3 }); loupe(S, 742, 400, false); bubble(S, 930, 150, 110, 50, 820, 330, 'HMM...', 64, '#F4ECD8'); }],
        ['She leans in, sweating... !?', '500-1800', function (S) { gradeBase(S, { dim: 0.5, crew: [{ id: 'wren', x: 396, anim: 'crouch', noWeapon: true }] }); weaponAt(S, GX, 250, 45, 3, { glow: LAD[4].c, ga: 0.3 }); loupe(S, 700, 330, true); sweat(S, 840, 380); bubble(S, 960, 140, 80, 50, 830, 330, '!?', 72, '#F4ECD8'); }],
        ['A!! she shouts, jumping', '+100', function (S) { gradeBase(S, { dim: 0.5, crew: [{ id: 'wren', x: 404, anim: 'victory', tick: 2, noWeapon: true }] }); flash(S, GR.A, 0.1); weaponAt(S, GX, 250, 45, 3, { glow: GR.A, ga: 0.5 }); bubble(S, 980, 170, 150, 110, 830, 320, 'A!!', 170, GR.A, 22); sparks(S, 820, 400, 14, 90, GR.A, 3, 6); }],
        ['Her shout is the grade', 'hold 800', function (S) { gradeBase(S, { dim: 0.5, crew: [{ id: 'wren', x: 404, anim: 'victory', tick: 6, noWeapon: true }] }); weaponAt(S, GX, 250, 45, 3, { glow: GR.A, ga: 0.35 }); bubble(S, 980, 170, 140, 100, 830, 330, 'A!!', 150, GR.A, 20); }]] },
      { id: 'GW1', name: 'THE TEST CUT (wildcard)', frames: [
        ['Seven targets, straw to iron cannon; wind-up', '0-400', function (S) { testCut(S, 0); }],
        ['One swing halves straw, barrel, crate, log', '400-900', function (S) { testCut(S, 1); }],
        ['Cuts the anchor, bites into the cannon: A', '+120', function (S) { testCut(S, 2); }],
        ['A: everything but the cannon lies in halves', 'hold 800', function (S) { testCut(S, 3); }]] },
      { id: 'GW2', name: 'GEM SOCKETS (wildcard)', frames: [
        ['Six empty sockets under the blade', '0-300', function (S) { gems(S, 0); }],
        ['Gems slot in: E, D, C... B flies in', '300-1500', function (S) { gems(S, 1); }],
        ['5th gem slams in; the 6th socket shivers empty', '+100', function (S) { gems(S, 2); }],
        ['A: five of six sockets lit', 'hold 800', function (S) { gems(S, 3); }]] }
    ] }
  };

  /* ------------------------------------------------ TYPE helpers */
  var CRK1 = [[[-30, -30], [-22, -24], [-24, -14], [-16, -8]], [[18, -48], [12, -40], [16, -32], [8, -26]], [[26, -20], [32, -14], [28, -6]]];
  var CRK2 = [[[-26, -46], [-18, -38], [-22, -30], [-12, -22], [-16, -12]], [[20, -28], [28, -20], [22, -10], [30, -4]]];
  function glints(X, col, a) { var rr = rng(17); X.save(); X.globalAlpha = a; for (var i = 0; i < 46; i++) { var row = 228 + Math.floor(rr() * 9) * 14, x = R(rr() * 640), d = Math.abs(x - CX); if (d > 300) continue; X.fillStyle = col; X.fillRect(x - 3, row, 7, 1); X.fillRect(x, row - 3, 1, 7); X.fillStyle = '#FFFFFF'; X.fillRect(x, row, 1, 1); X.fillStyle = rgba(col, 0.5); X.fillRect(x - 12, row, 8, 1); } X.restore(); }
  function frost(X, a) { var rr = rng(29); X.save(); X.globalAlpha = a; for (var i = 0; i < 30; i++) { var an = rr() * PI, d = 20 + rr() * 150, x = R(CX + Math.cos(an) * d * 1.6), y = R(CBY + 4 + Math.sin(an) * d * 0.35), s = R(4 + rr() * 9);
    X.fillStyle = '#8CC8F0'; X.fillRect(x - s - 1, y - 2, 2 * s + 2, 5); X.fillStyle = '#CFEFFF'; X.fillRect(x - s, y - 1, 2 * s, 3); X.fillStyle = '#FFFFFF'; X.fillRect(x - 1, y - 4, 2, 4); X.fillRect(x - s + 2, y - 2, 1, 2); } X.restore(); }
  function fallSil(S, y, a, streak) { if (streak) { S.save(); var g = S.createLinearGradient(0, y - 300, 0, y - 60); g.addColorStop(0, 'rgba(184,168,216,0)'); g.addColorStop(1, 'rgba(184,168,216,0.5)'); S.fillStyle = g; S.beginPath(); S.moveTo(SX - 50, y - 300); S.lineTo(SX + 50, y - 300); S.lineTo(SX + 70, y - 60); S.lineTo(SX - 70, y - 60); S.fill(); S.restore(); }
    S.save(); S.globalAlpha = a; chestS(S, SX, y, 2, { mat: 'oak', sil: '#B8A8D8' }); S.restore(); if (!streak) { S.fillStyle = 'rgba(10,6,22,0.45)'; S.beginPath(); S.ellipse(SX, FLOOR - 2, 50 + y * 0.12, 10, 0, 0, 2 * PI); S.fill(); } }
  function floorBits(S) { var rr = rng(91), cols = [['#6B4428', '#86592C'], ['#C8860E', '#FFE680'], ['#4E94D8', '#E0F6FF']]; for (var i = 0; i < 26; i++) { var side = i % 2 ? 1 : -1, x = SX + side * (130 + rr() * 260), y = FLOOR + 4 + rr() * 60, c = cols[i % 3], w = (2 + Math.floor(rr() * 3)) * 2; x = R(x / 2) * 2; y = R(y / 2) * 2; S.fillStyle = INK; S.fillRect(x - 2, y - 2, w + 4, 8); S.fillStyle = c[0]; S.fillRect(x, y, w, 4); S.fillStyle = c[1]; S.fillRect(x, y, w, 2); } }
  function lookout(X) { var nest = nestArt(); PEOPLE.draw(X, CREW.pim, 61, 62, { size: 'stage', anim: 'idle', tick: 0 }); X.drawImage(nest.c, 46, 48); }
  function tarp(S, lift) { var t = tarpArt(lift); if (!lift) { blit(S, t.c, SX, FLOOR, 2, 40, 68); } else { chestS(S, SX, FLOOR, 2, { mat: 'diamond' }, 1); S.save(); S.beginPath(); S.rect(0, 0, W, FLOOR - 70); S.rect(0, 0, SX - 10, H); S.clip(); blit(S, t.c, SX, FLOOR, 2, 40, 68); S.restore(); blit(S, tarpArt(1).c, SX, FLOOR - 70, 2, 40, 68, 0); } }
  function flyTarp(S) { var p = PC(120, 50); p.poly([[2, 40], [30, 8], [70, 2], [116, 10], [90, 30], [60, 44], [20, 48]], '#D8C8A0'); p.poly([[30, 8], [70, 2], [116, 10], [70, 12]], '#F0E4C4'); p.path([[20, 40], [70, 20], [110, 12]], 2.4, '#8C6B4A'); p.outline(INK);
    S.save(); S.globalCompositeOperation = 'screen'; S.fillStyle = 'rgba(216,200,160,0.25)'; S.beginPath(); S.moveTo(SX - 60, FLOOR - 100); S.quadraticCurveTo(SX - 40, 200, 840, 90); S.lineTo(880, 170); S.quadraticCurveTo(SX + 40, 260, SX + 40, FLOOR - 100); S.fill(); S.restore(); blit(S, p.c, 760, 70, 2, 0, 0); }
  function restTarp(S) { var p = PC(70, 18); p.poly([[2, 16], [10, 6], [24, 2], [44, 6], [58, 3], [68, 16]], '#D8C8A0'); p.poly([[10, 6], [24, 2], [30, 8], [14, 12]], '#F0E4C4'); p.path([[8, 12], [36, 9], [62, 13]], 2, '#8C6B4A'); p.outline(INK); blit(S, p.c, SX + 280, FLOOR + 30, 2, 35, 16); }
  function shadowE(S, k) { S.fillStyle = 'rgba(10,6,22,0.55)'; S.beginPath(); S.ellipse(SX, FLOOR - 2, 110 * k, 18 * k, 0, 0, 2 * PI); S.fill(); S.fillStyle = 'rgba(10,6,22,0.4)'; S.beginPath(); S.ellipse(SX, FLOOR - 2, 70 * k, 11 * k, 0, 0, 2 * PI); S.fill(); }
  function deckCracks(S, k) { var rr = rng(5); for (var i = 0; i < 7; i++) { var an = PI * (0.08 + 0.84 * i / 6), pts = [[SX + Math.cos(an) * 60, FLOOR + 4]], d = 60; for (var j = 0; j < 4; j++) { d += 30 + rr() * 40; pts.push([SX + Math.cos(an) * d * 1.8 + (rr() - 0.5) * 30, FLOOR + 4 + Math.sin(an) * d * 0.3]); } band(S, pts.map(function (q) { return [-q[0] + 2 * SX, q[1]]; }).reverse().length ? pts : pts, 6 * k, '#2A1A10'); } }
  function crater(S, a) { S.fillStyle = INK; S.beginPath(); S.ellipse(SX, FLOOR + 10, 190, 40, 0, 0, 2 * PI); S.fill(); var g = S.createRadialGradient(SX, FLOOR + 14, 10, SX, FLOOR + 14, 190); g.addColorStop(0, rgba('#FFB0B0', 0.95 * a)); g.addColorStop(0.3, rgba(TY[T].g, 0.9 * a)); g.addColorStop(1, rgba('#5A0818', 0.6)); S.fillStyle = g; S.beginPath(); S.ellipse(SX, FLOOR + 10, 180, 34, 0, 0, 2 * PI); S.fill(); deckCracks(S, 1); }
  function craterFront(S) { var p = PC(200, 20); [[4, 10, 18, 6], [26, 6, 16, 10], [50, 9, 20, 7], [78, 4, 18, 12], [104, 8, 22, 8], [132, 5, 16, 11], [154, 9, 20, 7], [178, 7, 16, 9]].forEach(function (q, i) { p.poly([[q[0], 20], [q[0] + 2, q[1]], [q[0] + q[2] * 0.5, q[1] - 4 + (i % 2) * 3], [q[0] + q[2], q[1] + 2], [q[0] + q[2], 20]], i % 2 ? '#86592C' : '#6B4428'); p.r(q[0] + 2, q[1], q[2] * 0.5, 1, '#AC7A40'); }); p.outline(INK); blit(S, p.c, SX, FLOOR + 46, 2, 100, 20); }

  /* ------------------------------------------------ RARITY helpers */
  var LY = [376, 330, 284, 238, 192, 146, 96];   // lantern centres (screen y) up our own mast (screen x 112-130)
  function lanterns(S, lit, burst, crack, gone) {
    for (var i = 0; i < 7; i++) { var y = LY[i], cal = i === 6, on = i < lit, col = LAD[i].c;
      S.fillStyle = INK; S.fillRect(128, y - 26, 26, 6); S.fillStyle = '#4A5468'; S.fillRect(128, y - 24, 24, 2);
      if (gone && cal) continue;
      if (on) { glow(S, 150, y, i === burst ? 150 : 70, col, i === burst ? 0.9 : 0.55); }
      if (cal && crack) { glow(S, 150, y, 60, LAD[6].c, 0.7); }
      var a = lanternArt(on || (cal && crack) ? 1 : 0, cal ? LAD[6].c : col, cal ? LAD[6].c2 : null); blit(S, a.c, 150, y, 3, 6.5, 9);
      if (cal && crack) { band(S, [[144, y - 10], [152, y - 2], [146, y + 6], [154, y + 14]], 6, '#FFFFFF'); }
      if (i === burst) streaks(S, 150, y, 16, 30, 170, col, 0.8, 3 + i, 12);
    }
  }
  function flare(S, x0, y0, x1, y1, col, a) {   /* a comet: hot head, a fat tapering tail curving from the chest to the mast */
    S.save(); S.globalCompositeOperation = 'screen'; var n = 26; for (var i = 0; i < n; i++) { var u = i / (n - 1), x = lerp(x0, x1, u) - Math.sin(u * PI) * 60, y = lerp(y0, y1, u * u * 0.4 + u * 0.6), r = 4 + 18 * u; S.fillStyle = rgba(col, 0.12 + 0.35 * u * a); S.beginPath(); S.arc(x, y, r, 0, 2 * PI); S.fill(); }
    S.restore(); glow(S, x1, y1, 70, col, 0.9 * a); sq(S, x1, y1, 16, '#FFFFFF'); sq(S, x1, y1, 10, lighten(col, 0.6)); }
  function stall(S, col) { var y = (LY[4] + LY[5]) / 2 - 4; [-8, 8].forEach(function (d) { S.save(); S.globalAlpha = 0.4; sq(S, 150 + d, y, 14, col); S.restore(); }); glow(S, 150, y, 50, col, 0.8); sq(S, 150, y, 14, '#FFFFFF'); }
  function maelstrom(X) {   /* CALAMITY is a sea catastrophe: the night goes abyss-navy under a thin moon */
    X.save(); X.fillStyle = '#0B1026'; X.fillRect(0, 0, AW, 200); X.fillStyle = '#E8FFF9'; var rr = rng(8); for (var i = 0; i < 60; i++) X.fillRect(R(rr() * AW), R(rr() * 140), 1, 1);
    var mp = PC(40, 40); mp.disc(20, 20, 16, '#E8FFF9'); mp.disc(26, 15, 13, '#0B1026'); X.drawImage(mp.c, 480, 14); X.restore(); }
  function maelSea(X) {   /* ...and the sea opens into a maelstrom around the ship (it swallows the far ship's hull), lit teal from the abyss */
    var cx = 320, cy = 188; X.save(); X.fillStyle = '#081428'; X.fillRect(0, 150, AW, 56);
    for (var k = 0; k < 12; k++) { var rx = 340 - k * 27, ry = rx * 0.13, ph = k * 0.9; X.fillStyle = k % 3 === 0 ? '#E8FFF9' : k % 3 === 1 ? '#19D3C5' : '#127A80';
      for (var a = 0; a < 2 * PI; a += 0.008) { if (((a + ph) % 2.1) > 1.5) continue; X.fillRect(R(cx + Math.cos(a) * rx), R(cy + Math.sin(a) * ry) - 1, 2, 2); } }
    X.fillStyle = '#02040C'; X.beginPath(); X.ellipse(cx, cy, 26, 4, 0, 0, 2 * PI); X.fill();
    var g = X.createRadialGradient(cx, cy, 0, cx, cy, 90); g.addColorStop(0, 'rgba(232,255,249,0.9)'); g.addColorStop(0.25, 'rgba(25,211,197,0.7)'); g.addColorStop(1, 'rgba(25,211,197,0)'); X.fillStyle = g; X.fillRect(cx - 90, 120, 180, 90);
    X.restore(); }
  function calChest(S, a) { var col = LAD[6].c, c2 = LAD[6].c2; pool(S, SX - 70, FLOOR, 300, 70, col, 0.7 * a); pool(S, SX + 70, FLOOR, 300, 70, c2, 0.7 * a);
    shafts(S, SX - 40, FLOOR - 145, col, 0.65 * a, 4, 560, 1.2, 60, 200); shafts(S, SX + 40, FLOOR - 145, c2, 0.65 * a, 4, 560, 1.2, 60, 200);
    if (a > 0.9) { streaks(S, SX, FLOOR - 140, 26, 160, 620, col, 0.45, 9, 16); chunks(S, SX, FLOOR - 200, 18, 330, 4, ['#19D3C5', '#E8FFF9', '#0B1026'], 19); }
    glow(S, SX - 30, FLOOR - 145, 160, col, 0.6 * a); glow(S, SX + 30, FLOOR - 145, 160, c2, 0.6 * a);
    chestS(S, SX, FLOOR, 4, { mat: 'abyss', col: col, col2: c2, L: 1, vein: true }); }
  function skyRung(X, n) { var c = LAD[n].c; X.save(); X.globalCompositeOperation = 'color'; X.fillStyle = rgba(c, n === 4 ? 0.85 : 0.75); X.fillRect(0, 0, AW, 200);
    X.globalCompositeOperation = n === 4 ? 'screen' : 'multiply'; X.fillStyle = n === 4 ? 'rgba(120,70,0,0.55)' : n === 2 ? 'rgba(40,60,140,1)' : 'rgba(120,120,140,1)'; X.fillRect(0, 0, AW, 200); X.restore();
    if (n === 2) { var rr = rng(3); X.fillStyle = '#E8F0FF'; for (var i = 0; i < 40; i++) X.fillRect(R(rr() * AW), R(rr() * 140), 1 + (i % 5 === 0), 1 + (i % 5 === 0)); } }
  function aurora(X, a) { X.save(); X.globalAlpha = a; for (var b = 0; b < 3; b++) { X.fillStyle = b === 1 ? '#A0FFB0' : '#5CE06A'; for (var x = 0; x < AW; x += 2) { var y0 = 20 + b * 14 + Math.sin(x / 40 + b) * 10, h = 10 + Math.sin(x / 23 + b * 2) * 5; X.fillRect(x, R(y0), 2, R(h)); } } X.restore(); }
  function sunS(S, a) { glow(S, SX + 40, 320, 360, '#FF9A20', 0.6 * a); var p = PC(90, 50); p.disc(45, 45, 44, '#FF9A20'); p.disc(45, 45, 36, '#FFC040'); p.disc(45, 45, 26, '#FFE680'); for (var y = 20; y < 50; y += 7) p.g.clearRect(0, y, 90, 2); blit(S, p.c, SX + 40, 330, 4, 45, 45, 0.9 * a); }
  var BLUE = null;
  function skyShards(S) {
    if (!BLUE) { BLUE = document.createElement('canvas'); BLUE.width = W; BLUE.height = H; var X2 = BLUE.getContext('2d'); X2.imageSmoothingEnabled = false; var t = document.createElement('canvas'); t.width = AW; t.height = AH; var g = t.getContext('2d'); g.drawImage(IMG.sky, 0, 0); skyRung(g, 2); X2.drawImage(t, 0, 0, AW, AH, 0, 0, W, H); }
    var sh = [[[0, 0], [300, 0], [220, 120], [40, 160]], [[300, 0], [700, 0], [560, 90], [340, 110]], [[760, 0], [1280, 0], [1280, 140], [1060, 180], [900, 90]], [[0, 170], [180, 150], [120, 300], [0, 290]], [[1060, 190], [1280, 150], [1280, 320], [1140, 300]]];
    var off = [[-40, 60], [0, 70], [50, 80], [-60, 90], [60, 100]];
    sh.forEach(function (pts, i) { S.save(); S.translate(off[i][0], off[i][1]); S.beginPath(); pts.forEach(function (q, j) { if (j) S.lineTo(q[0], q[1]); else S.moveTo(q[0], q[1]); }); S.closePath(); S.save(); S.clip(); S.drawImage(BLUE, 0, 0); S.restore(); S.lineWidth = 8; S.strokeStyle = INK; S.stroke(); S.lineWidth = 3; S.strokeStyle = '#FFE680'; S.stroke(); S.restore(); });
  }
  function inhale(S, col) { S.save(); S.globalCompositeOperation = 'screen'; var rr = rng(4); for (var i = 0; i < 14; i++) { var an = -PI * (0.1 + 0.8 * rr()), d0 = 90 + rr() * 60, d1 = d0 + 80 + rr() * 80, x = SX, y = FLOOR - 72, wd = 10;
    S.fillStyle = rgba(col, 0.55); S.beginPath(); S.moveTo(x + Math.cos(an) * d1, y + Math.sin(an) * d1); S.lineTo(x + Math.cos(an) * d0 - Math.sin(an) * wd / 2, y + Math.sin(an) * d0 + Math.cos(an) * wd / 2); S.lineTo(x + Math.cos(an) * d0 + Math.sin(an) * wd / 2, y + Math.sin(an) * d0 - Math.cos(an) * wd / 2); S.fill(); } S.restore(); }
  function puffArt(col, seed) { var p = PC(56, 30), rr = rng(seed); [[14, 18, 11], [28, 13, 13], [42, 18, 10], [22, 22, 9], [36, 22, 9]].forEach(function (q) { p.disc(q[0], q[1], q[2], col); }); [[14, 16, 7], [28, 10, 8]].forEach(function (q) { p.disc(q[0] - 2, q[1] - 2, q[2] * 0.6, lighten(col, 0.6)); }); return p.outline(INK); }
  function puffs(S, x, y, k, col, a, seed) { glow(S, x, y, 160 * k, col, 0.4 * a); blit(S, puffArt(col, seed).c, R(x / 2) * 2, R(y / 2) * 2, R(4 * k) || 2, 28, 15, a); }
  function puffRing(S, col) { glow(S, SX, FLOOR - 140, 420, col, 0.5); var pa = puffArt(col, 1).c; [[-330, -40], [330, -30], [-240, -230], [240, -240], [0, -330]].forEach(function (q) { blit(S, pa, R((SX + q[0]) / 2) * 2, R((FLOOR - 120 + q[1]) / 2) * 2, 3, 28, 15, 0.9); }); }
  function chained(S, k, snapped, col) {
    var gm = chestS(S, SX, FLOOR, k, { mat: 'oak', col: col, L: snapped ? 1 : 0.4 });
    var xs = [-28, -17, -6, 5, 16, 27];
    xs.forEach(function (dx, i) { var x = SX + dx * k, on = i >= snapped; if (!on) return; var ch = chainArt(58, false); blit(S, ch.c, x, FLOOR - 56 * k, k, 4, 0); var pd = padArt(LAD[i + 1].c, i === 5 ? LAD[6].c2 : null); blit(S, pd.c, x, FLOOR - 20 * k, k, 6, 6); });
    if (snapped) { var rr = rng(snapped * 7); for (var i = 0; i < snapped; i++) { var pd2 = padArt(LAD[i + 1].c), fx = SX + (i % 2 ? 1 : -1) * (100 + 60 * i) * (k / 3), fy = FLOOR - 250 - rr() * 120; blit(S, pd2.c, R(fx / k) * k, R(fy / k) * k, k, 6, 6, i === snapped - 1 ? 1 : 0.55); } }
  }
  function rocket(S, x0, y0, x1, y1, col) { S.save(); S.globalCompositeOperation = 'screen'; var g = S.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.9)); S.fillStyle = g; S.beginPath(); S.moveTo(x0 - 4, y0); S.lineTo(x0 + 4, y0); S.lineTo(x1 + 7, y1); S.lineTo(x1 - 7, y1); S.fill(); S.restore(); glow(S, x1, y1, 60, col, 0.9); sq(S, x1, y1, 12, '#FFFFFF'); }
  function fw(S, x, y, r, col, a, seed, big) { glow(S, x, y, r * 1.5, col, 0.55 * a); S.save(); S.globalCompositeOperation = 'screen'; var rr = rng(seed), n = big ? 30 : 18;
    for (var i = 0; i < n; i++) { var an = i / n * 2 * PI + rr() * 0.1, L = r * (0.75 + 0.3 * rr()), tx = x + Math.cos(an) * L, ty = y + Math.sin(an) * L * 0.9 + (big ? 20 : 8), wd = big ? 16 : 10, px = -Math.sin(an), py = Math.cos(an);
      S.fillStyle = rgba(col, 0.75 * a); S.beginPath(); S.moveTo(x + px * 3, y + py * 3); S.lineTo(tx + px * wd / 2, ty + py * wd / 2); S.lineTo(tx - px * wd / 2, ty - py * wd / 2); S.lineTo(x - px * 3, y - py * 3); S.fill();
      S.fillStyle = rgba('#FFFFFF', 0.9 * a); S.fillRect(R(tx - 5), R(ty - 5), 10, 10); }
    S.restore(); }
  function rain(S, col) { var rr = rng(12); S.save(); S.globalCompositeOperation = 'screen'; for (var i = 0; i < 46; i++) { var x = SX + (rr() - 0.5) * 900, y = 40 + rr() * 420, L = 30 + rr() * 50; var g = S.createLinearGradient(x, y - L, x, y); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, 0.8)); S.fillStyle = g; S.fillRect(R(x - 3), R(y - L), 6, R(L)); S.fillStyle = '#FFF4C0'; S.fillRect(R(x - 3), R(y - 6), 6, 6); } S.restore(); glow(S, SX, 170, 320, col, 0.3); }

  /* THE COUNT: the big number is the '1 in N'; a knotted rope under it carries the tier thresholds (2, 4, 7, 14, 40, 222, 2000) */
  function countUp(S, n, tier, st) {
    var col = LAD[tier].c, y = 170, TH = [2, 4, 7, 14, 40, 222, 2000];
    if (st === 1) streaks(S, SX + 40, y, 16, 80, 260, col, 0.5, 6, 10);
    word(S, (st >= 2 ? '' : '') + n, SX + 40, y, st === 2 ? 170 : st === 3 ? 150 : st === 1 ? 140 : 110, col, { slant: -0.1 });
    if (st === 1) word(S, 'JUMP!', SX + 250, y + 40, 64, '#F4ECD8', { slant: -0.15 });
    if (st === 3) word(S, 'LEGENDARY', SX + 40, y + 110, 72, col, { slant: -0.1 });
    var rx0 = SX - 260, rx1 = SX + 340, ry = st === 3 ? 66 : 64; S.fillStyle = INK; S.fillRect(rx0, ry - 5, rx1 - rx0, 10); S.fillStyle = '#C9A87C'; S.fillRect(rx0, ry - 3, rx1 - rx0, 6);
    TH.forEach(function (t, i) { var x = rx0 + (i + 0.5) * (rx1 - rx0) / 7, on = i <= tier && st >= 0 && (i < tier || st >= 2 || tier === i && n >= t); S.fillStyle = INK; S.fillRect(x - 13, ry - 13, 26, 26); S.fillStyle = on ? LAD[i].c : '#4A3A50'; S.fillRect(x - 10, ry - 10, 20, 20); if (on) glow(S, x, ry, 40, LAD[i].c, 0.5);
      small(S, '' + t, x, ry + 30, 26, on ? LAD[i].c : '#8A84A6'); });
  }

  /* ------------------------------------------------ GRADE helpers */
  var COMP = null;
  function compass(S, cy, lit, dim) { if (!COMP) COMP = compassArt(); glow(S, GX, cy, 260, '#FFD890', 0.25); blit(S, COMP.c, GX, cy, 2, 92, 92, dim === undefined ? 1 : 1); if (dim) { S.save(); S.globalAlpha = 1 - dim; S.restore(); }
    'FEDCBAS'.split('').forEach(function (g) { var a = CANG[g] * PI / 180, r = 150, x = GX + Math.sin(a) * r, y = cy - Math.cos(a) * r, on = g === lit;
      if (on) glow(S, x, y, 70, GR[g], 0.9); S.save(); S.font = (g === 'S' ? 52 : 44) + 'px "Jersey 25"'; S.textAlign = 'center'; S.textBaseline = 'middle'; S.lineWidth = 6; S.strokeStyle = INK; S.lineJoin = 'round';
      S.strokeText(g, x, y + 2); S.fillStyle = on ? GR[g] : g === 'S' ? '#C98A1C' : '#3A2A40'; if (on || g === 'S') S.fillText(g, x, y + 2); else { S.fillStyle = '#E8D6A8'; S.fillText(g, x, y + 2); S.fillStyle = '#3A2A40'; S.fillText(g, x, y + 2); } S.restore(); }); }
  function needle(S, ang, a, glowc) { var k = 2.6; if (a < 1) { S.save(); S.globalAlpha = a; } weapon(S, ang, GX, 262, k, glowc ? { glow: glowc, ga: 0.5 } : {}); if (a < 1) S.restore(); }
  function spin(S) { S.save(); S.globalCompositeOperation = 'screen'; for (var i = 0; i < 3; i++) { S.fillStyle = rgba('#7A78D0', 0.22 - i * 0.05); S.beginPath(); S.moveTo(GX, 300); S.arc(GX, 300, 150, -PI / 2 + i * 0.9, -PI / 2 + i * 0.9 + 1.6); S.closePath(); S.fill(); } S.restore(); needle2(S, 300, 20); }
  function needle2(S, cy, ang) { weapon(S, ang, GX, cy, 2.6, {}); }
  function forge(S, st) {
    var ax = GX + 40, heat = [null, GR.C, GR.A, GR.A][st], letter = ['F', 'C', 'A', 'A'][st], bx = ax - 190;
    scene(S, { dim: 0.5, crew: [{ id: 'brakka', x: R(bx / 2), anim: st === 1 ? 'crouch' : 'idle', noWeapon: true }] });
    var an = anvilArt(); if (heat) pool(S, ax, FLOOR, 240, 44, heat, st === 2 ? 0.9 : 0.5);
    blit(S, an.c, ax, FLOOR, 3, 23, 25);
    var top = FLOOR - 72;
    if (heat) glow(S, ax, top - 10, st === 2 ? 300 : 160, heat, st === 2 ? 0.95 : 0.6);
    weapon(S, 90, ax - 90, top - 8, 2.2, heat ? { tint: st === 2 ? '#FFF4C0' : heat, ta: st === 2 ? 0.7 : 0.45 } : {});
    var hm = hammerArt();
    if (st === 0 || st === 2) blit(S, hm.c, bx + 24, FLOOR - 64, 3, 11, 38);
    if (st === 1) { var f = PC(hm.h, hm.w); f.g.translate(hm.h, 0); f.g.rotate(PI / 2); f.g.drawImage(hm.c, 0, 0); blit(S, f.c, ax - 40, top - 4, 3, hm.h - 4, hm.w / 2); }
    if (st === 1 || st === 2) { streaks(S, ax - 20, top - 10, st === 2 ? 22 : 12, 20, st === 2 ? 380 : 200, st === 2 ? GR.A : GR.C, 0.8, 7, st === 2 ? 16 : 10); sparks(S, ax - 20, top - 30, st === 2 ? 40 : 20, st === 2 ? 240 : 140, heat, 9 + st, 6); }
    if (st === 2) flash(S, GR.A, 0.12);
    if (st === 3) { puffs(S, ax - 40, top - 120, 0.6, '#D8D0E8', 0.5, 4); puffs(S, ax + 60, top - 170, 0.5, '#D8D0E8', 0.35, 6); }
    word(S, letter, ax + 20, st >= 2 ? 190 : 200, st === 2 ? 200 : st === 3 ? 176 : st === 1 ? 140 : 120, GR[letter], { slant: -0.1 });
  }
  function bundle(S, st) { var b = bundleDiag(64, 14); glow(S, GX, 250, 170, st ? GR.A : LAD[4].c, st ? 0.6 : 0.3); blit(S, b.c, GX, 250, 3, b.w / 2, b.h / 2);
    var s = sealArt(14, st === 1, GR.A); if (st) { glow(S, GX, 250, 140, GR.A, 0.9); streaks(S, GX, 250, 12, 40, 170, '#FFF0C0', 0.6, 3, 10); } blit(S, s.c, GX, 250, 4, 18, 18); if (st) chunks(S, GX, 250, 8, 110, 4, ['#9A1424', '#B82030'], 4); }
  function bigSeal(S, x, y, sc) { var s = sealArt(20, false); glow(S, x, y, 140, GR.A, 0.5); blit(S, s.c, x, y, 4, 24, 24); S.save(); S.font = R(96 * sc) + 'px "Jersey 25"'; S.textAlign = 'center'; S.textBaseline = 'middle'; S.fillStyle = '#3A0410'; S.fillText('A', x + 4, y + 7); S.lineJoin = 'round'; S.lineWidth = 8; S.strokeStyle = INK; S.strokeText('A', x, y + 2); S.fillStyle = GR.A; S.fillText('A', x, y + 2); S.restore(); }
  function ribbon(S) { band(S, [[GX - 70, 330], [GX - 100, 370], [GX - 130, 400]], 10, '#C42A3A'); }
  function loupe(S, x, y, zoom) { S.save(); S.beginPath(); S.arc(x, y, 70, 0, 2 * PI); S.clip(); S.fillStyle = 'rgba(200,230,255,0.25)'; S.fillRect(x - 70, y - 70, 140, 140); if (zoom) { S.imageSmoothingEnabled = false; var rs = M4.raster(wdef(3), 45, 0, 0, false); S.drawImage(rs.c, R(x - 150), R(y - 40), rs.c.width * 4, rs.c.height * 4); glow(S, x, y, 60, '#FFFFFF', 0.4); } S.restore();
    S.save(); S.lineWidth = 14; S.strokeStyle = INK; S.beginPath(); S.arc(x, y, 72, 0, 2 * PI); S.stroke(); S.lineWidth = 8; S.strokeStyle = '#C98A1C'; S.stroke(); S.lineWidth = 2; S.strokeStyle = '#FFE27A'; S.beginPath(); S.arc(x, y, 70, PI * 1.1, PI * 1.6); S.stroke(); S.restore();
    band(S, [[x + 50, y + 52], [x + 96, y + 100]], 12, '#6B4428'); }
  function sweat(S, x, y) { [[0, 0], [24, -20], [-20, -30]].forEach(function (q) { var p = PC(5, 7); p.poly([[2.5, 0], [5, 5], [2.5, 7], [0, 5]], '#A8E8FF'); p.r(1, 3, 1, 2, '#FFFFFF'); p.outline(INK); blit(S, p.c, x + q[0], y + q[1], 3, 2.5, 3.5); }); }
  function testCut(S, st) {   /* targets at 3 screen px per art px; the cut is 32 art px above the deck */
    var K = 3, CR = 36, cutN = [0, 4, 6, 6][st], cy = FLOOR - (68 - CR) * K;
    var info = scene(S, { dim: 0.4, cap: st === 0 ? 'windup' : st === 3 ? 'victory' : 'attack', tick: st === 0 ? 2 : st === 3 ? 6 : 4, capx: 110 });
    pool(S, 110, FLOOR, 120, 26, LAD[4].c, 0.3); chestS(S, 60, FLOOR, 2, { mat: 'oak', lid: 1, col: LAD[4].c, L: 1 });
    TARG.forEach(function (g, i) { var t = targetArt(g), x = 440 + i * 122, cut = i < cutN, bite = g === 'S' && st >= 2;
      if (!cut) blit(S, t.c, x, FLOOR, K, 20, 68);
      else { var top = PC(40, 70); top.g.drawImage(t.c, 0, 0, 40, CR, 0, 0, 40, CR); var bot = PC(40, 70); bot.g.drawImage(t.c, 0, CR, 40, 70 - CR, 0, CR, 40, 70 - CR);
        blit(S, bot.c, x, FLOOR, K, 20, 68); if (st === 3) blit(S, top.c, x + 44, FLOOR + 14, K, 20, CR); else blit(S, top.c, x + 18, FLOOR - 20, K, 20, 68);
        if (st < 3) { S.fillStyle = '#FFF4C0'; S.fillRect(x - 36, cy - 3, 72, 6); } }
      if (bite) { band(S, [[x - 40, cy + 4], [x - 6, cy], [x + 8, cy - 10]], 10, '#FF9A40', '#FFFFFF'); if (st === 2) { sparks(S, x, cy, 26, 110, GR.A, 5, 6); streaks(S, x, cy, 14, 10, 150, GR.A, 0.8, 2, 12); } }
      S.save(); S.font = '36px "Jersey 25"'; S.textAlign = 'center'; S.textBaseline = 'middle'; S.lineWidth = 6; S.strokeStyle = INK; S.lineJoin = 'round'; S.strokeText(g, x, FLOOR + 34); S.fillStyle = cut ? GR[g] : g === 'S' ? '#FFF8E0' : '#9A94AE'; S.fillText(g, x, FLOOR + 34); S.restore(); });
    var hd = info && info.info && info.info.hand, hx = 220 + (hd ? hd[0] * 2 : 20), hy = FEET * 2 + (hd ? hd[1] * 2 : -60);
    if (st === 1 || st === 2) { S.save(); S.globalCompositeOperation = 'screen'; var x1 = st === 1 ? 440 + 3 * 122 + 40 : 440 + 6 * 122 - 30; var g2 = S.createLinearGradient(hx, 0, x1, 0); g2.addColorStop(0, rgba(GR.A, 0.1)); g2.addColorStop(1, rgba('#FFF4C0', 0.95)); S.fillStyle = g2;
      S.beginPath(); S.moveTo(hx, cy - 30); S.quadraticCurveTo((hx + x1) / 2, cy - 70, x1, cy - 6); S.lineTo(x1, cy + 8); S.quadraticCurveTo((hx + x1) / 2, cy - 20, hx, cy + 10); S.fill(); S.restore(); }
    weapon(S, st === 0 ? -30 : st === 3 ? 20 : 95, hx, hy, 1.35, { glow: st ? GR.A : LAD[4].c, ga: 0.35 });
    if (st === 2) { flash(S, GR.A, 0.1); word(S, 'A', 440 + 5 * 122, 180, 200, GR.A, { slant: -0.1 }); }
    if (st === 3) word(S, 'A', 440 + 5 * 122, 190, 176, GR.A, { slant: -0.1 });
  }
  function gems(S, st) {
    gradeBase(S, { dim: st ? 0.5 : 0.45 }); var n = [0, 3, 5, 5][st], by = 420, bar = socketBar(6), bx = GX - (bar.c.width * 3) / 2;
    weaponAt(S, GX, 240, 45, 3, { glow: st >= 2 ? GR.A : LAD[4].c, ga: st >= 2 ? 0.55 : 0.3 });
    blit(S, bar.c, R(bx / 3) * 3, by, 3, 0, 11);
    var G = 'EDCBAS'.split('');
    for (var i = 0; i < 6; i++) { var x = R(bx / 3) * 3 + (9 + i * 18) * 3, on = i < n; if (on) { glow(S, x, by, 46, GR[G[i]], 0.7); blit(S, gemArt(GR[G[i]]).c, x, by, 3, 7, 7); }
      if (st >= 2 && i === 5) { S.save(); [-6, 6].forEach(function (d) { S.strokeStyle = rgba('#FFF8E0', 0.5); S.lineWidth = 6; S.beginPath(); S.arc(x + d, by, 20, 0, 2 * PI); S.stroke(); }); S.restore(); } }
    if (st === 1) { var x3 = R(bx / 3) * 3 + (9 + 3 * 18) * 3; S.save(); S.globalCompositeOperation = 'screen'; var g = S.createLinearGradient(x3 + 120, by - 160, x3, by - 40); g.addColorStop(0, rgba(GR.B, 0)); g.addColorStop(1, rgba(GR.B, 0.8)); S.fillStyle = g; S.beginPath(); S.moveTo(x3 + 140, by - 170); S.lineTo(x3 + 10, by - 50); S.lineTo(x3 - 10, by - 60); S.lineTo(x3 + 110, by - 180); S.fill(); S.restore(); blit(S, gemArt(GR.B).c, x3 + 6, by - 54, 3, 7, 7); }
    if (st === 2) { var x4 = R(bx / 3) * 3 + (9 + 4 * 18) * 3; flash(S, GR.A, 0.12); streaks(S, x4, by, 20, 20, 200, GR.A, 0.8, 4, 12); sparks(S, x4, by, 20, 90, GR.A, 8, 6); }
    if (st >= 2) word(S, 'A', GX + 270, 280, st === 2 ? 200 : 176, GR.A, { slant: -0.1 });
    if (st === 0) sparks(S, GX, 240, 16, 170, LAD[4].c, 3, 4);
  }

  /* ================================================ SHEETS ================================================ */
  var FR = document.createElement('canvas'); FR.width = W; FR.height = H; var FX = FR.getContext('2d');
  function renderFrame(stage, row, i, ctx) { ctx = ctx || FX; try { BOARDS[stage].rows[row].frames[i][2](ctx); } catch (e) { ERR.push(stage + ' ' + BOARDS[stage].rows[row].id + ' f' + (i + 1) + ': ' + (e && e.message || e)); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#400'; ctx.fillRect(0, 0, W, H); } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  var SW = 1400, LW = 104, FW = 320, FH = 180, GAP = 4, RH = FH + 30 + 10, HEAD = 76, BEATS = ['1 ANTICIPATION', '2 MID-CLIMB', '3 THE HIT', '4 THE HOLD'];
  function fx(i) { return LW + i * (FW + GAP); }
  var count = 0;
  function sheet(stage) {
    var B = BOARDS[stage], n = B.rows.length, c = document.createElement('canvas'); c.width = SW; c.height = HEAD + n * RH + 6; var g = c.getContext('2d');
    g.fillStyle = '#0B0A14'; g.fillRect(0, 0, c.width, c.height);
    g.font = '40px "Jersey 25"'; g.textBaseline = 'top'; g.fillStyle = '#FFC440'; g.fillText(B.title, 10, 4); var tw = g.measureText(B.title).width;
    g.font = '22px "Jersey 25"'; g.fillStyle = '#B8B0D0'; g.fillText(B.sub, 24 + tw, 18);
    BEATS.forEach(function (b, i) { g.fillStyle = '#8A84A6'; g.font = '20px "Jersey 25"'; g.fillText(b, fx(i) + 2, 50); });
    B.rows.forEach(function (row, r) {
      var y = HEAD + r * RH;
      g.fillStyle = '#FFC440'; g.font = '34px "Jersey 25"'; g.fillText(row.id, 8, y + 2);
      g.font = '18px "Jersey 25"'; g.fillStyle = '#F4ECD8'; var words = row.name.split(' '), line = '', ly = y + 40; words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (g.measureText(t).width > LW - 12) { g.fillText(line, 8, ly); ly += 19; line = w; } else line = t; }); if (line) g.fillText(line, 8, ly);
      row.frames.forEach(function (f, i) {
        renderFrame(stage, r, i); count++;
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(FR, fx(i), y, FW, FH);
        var fs = 17; do { g.font = fs + 'px "Jersey 25"'; fs -= 0.5; } while (g.measureText(f[0] + ' ' + f[1] + ' ms').width > FW - 4 && fs > 9); g.fillStyle = '#E8E0F4'; g.fillText(f[0], fx(i) + 2, y + FH + 5); var cw = g.measureText(f[0]).width; g.fillStyle = '#FFC440'; g.fillText(' ' + f[1] + ' ms', fx(i) + 2 + cw, y + FH + 5);
      });
    });
    c.className = 'sheet'; c.dataset.stage = stage; return c;
  }

  /* ------------------------------------------------ page */
  var SHEETS = {};
  function show(which) { var box = document.getElementById('sheets'); if (!box) return; box.innerHTML = ''; ['type', 'rarity', 'grade'].forEach(function (s) { if (which === 'all' || which === s) box.appendChild(SHEETS[s]); });
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.s === which); }); }
  function build() { ['type', 'rarity', 'grade'].forEach(function (s) { SHEETS[s] = sheet(s); SHEETS[s].addEventListener('click', function (e) { var rc = SHEETS[s].getBoundingClientRect(), k = SHEETS[s].width / rc.width, x = (e.clientX - rc.left) * k, y = (e.clientY - rc.top) * k, i = Math.floor((x - LW) / (FW + GAP)), r = Math.floor((y - HEAD) / RH);
      if (i < 0 || i > 3 || r < 0 || r >= BOARDS[s].rows.length) return; var fc = document.getElementById('fullc'); renderFrame(s, r, i, fc.getContext('2d')); var f = BOARDS[s].rows[r].frames[i]; document.getElementById('fullcap').textContent = BOARDS[s].rows[r].id + ' ' + BOARDS[s].rows[r].name + ' / ' + BEATS[i] + ': ' + f[0] + ' (' + f[1] + ' ms)'; document.getElementById('full').style.display = 'flex'; }); });
    show('type'); ready = true; }
  document.querySelectorAll('#tabs button').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.s); }); });
  var full = document.getElementById('full'); if (full) full.addEventListener('click', function () { full.style.display = 'none'; });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && full) full.style.display = 'none'; });

  PEOPLE.ready(function () {
    me = PEOPLE.avatar(); ['pim', 'brakka', 'wren'].forEach(function (id) { CREW[id] = PEOPLE.crewmate(id); });
    var n = 0; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = IMG[k]; if (im.complete && im.naturalWidth) n++; else { im.onload = function () { if (++n === 4) go(); }; im.onerror = function () { ERR.push('missing deck-' + k + '.png'); }; } }); if (n === 4) go();
    function go() { (document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve()).then(build); }
  });

  window.BOARDS = {
    ready: function () { return ready; }, errors: function () { return ERR.concat(PEOPLE.errors || []); }, count: function () { return count; },
    sheet: function (s) { return SHEETS[s].toDataURL('image/png'); },
    frame: function (s, r, i) { renderFrame(s, r, i); return FR.toDataURL('image/png'); },
    /* every new prop alone on a flat ground at its scale, for tools/pixelgrid.py: returns { url, boxes: [[name, x0, y0, x1, y1, grid]] } */
    props: function () { var c = document.createElement('canvas'); c.width = 1600; c.height = 1300; var g = c.getContext('2d'); g.fillStyle = '#203040'; g.fillRect(0, 0, 1600, 1300); var boxes = [], x = 10, y = 10, rowH = 0;
      function put(name, cv, k) { var w = cv.width * k, h = cv.height * k; if (x + w > 1590) { x = 10; y += rowH + 12; rowH = 0; } blit(g, cv, x, y, k, 0, 0); boxes.push([name, x, y, x + w, y + h, k]); x += w + 12; rowH = Math.max(rowH, h); }
      put('chest ruby k3', chestArt({ mat: 'ruby', col: TY.ruby.g, L: 1 }).c, 3); put('chest abyss k4', chestArt({ mat: 'abyss', col: LAD[6].c, col2: LAD[6].c2, L: 1, vein: true }).c, 4);
      put('chest flood k2', chestArt({ mat: 'diamond', flood: { lo: 'diamond', hi: 'gold', f: 0.55 } }).c, 2); put('chest gold+cracks k2', chestArt({ mat: 'gold', cracks: { col: '#A8E8FF', lines: CRK2 } }).c, 2);
      put('chest deep k3', chestArt({ mat: 'deep', vein: true }).c, 3); put('tarp k2', tarpArt(0).c, 2); put('lantern k3', lanternArt(1, LAD[4].c).c, 3); put('nest k2', nestArt().c, 2);
      put('compass k2', compassArt().c, 2); put('anvil k3', anvilArt().c, 3); put('hammer k3', hammerArt().c, 3); put('seal k4', sealArt(20).c, 4); put('bundle k3', bundleDiag(64, 14).c, 3);
      put('sockets k3', socketBar(6).c, 3); put('gem k3', gemArt(GR.A).c, 3); put('chain k3', chainArt(58).c, 3); put('padlock k3', padArt(LAD[5].c).c, 3); put('puff k3', puffArt(LAD[2].c, 3).c, 3);
      TARG.forEach(function (t) { put('target ' + t + ' k3', targetArt(t).c, 3); });
      return { url: c.toDataURL('image/png'), boxes: boxes }; },
    list: function () { var o = {}; Object.keys(BOARDS).forEach(function (s) { o[s] = BOARDS[s].rows.map(function (r) { return r.id; }); }); return o; }
  };
})();
