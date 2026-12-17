/* CHEST4: the six reward chests of reveal 4, drawn by code as flat, front-on, chunky pixel art (brief 135).
   One family, six TYPES (the material and the silhouette say the type), one HEART gem on the lock that takes the RARITY colour.
   Everything is baked once into sprites at art resolution (1 sprite px = 1 world px); nothing is read back per frame.
   window.CHEST4 = { TYPES, bake(), draw(ctx, type, x, y, o), ... }
     draw: x, y = bottom-centre in the ctx's pixels (art px). o = { open: 0|1, gap: lid lift in px (closed only), rar: 0..6 heart colour (-1 none),
            sx, sy: squash, k: scale, heap: 0..2 how much of the hoard shows (open; -1 none), gapCol, sil: '#rrggbb' (flat silhouette), inside(ctx, cx, seamY) } */
(function () {
  'use strict';
  var GW = 160, GH = 150, CX = 80, GY = 138;          // grid, centre column (the chest spans CX-40 .. CX+39), ground row (first row BELOW the feet)
  var O = '#24100C';
  function Pix() { this.d = new Array(GW * GH).fill(null); }
  Pix.prototype.set = function (x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < GW && y < GH) this.d[y * GW + x] = c; };
  Pix.prototype.get = function (x, y) { return (x >= 0 && y >= 0 && x < GW && y < GH) ? this.d[y * GW + x] : null; };
  Pix.prototype.canvas = function () { var c = document.createElement('canvas'); c.width = GW; c.height = GH; var g = c.getContext('2d'), im = g.createImageData(GW, GH), d = im.data;
    for (var i = 0; i < GW * GH; i++) { var h = this.d[i]; if (!h) continue; var n = parseInt(h.slice(1), 16); d[i * 4] = n >> 16; d[i * 4 + 1] = (n >> 8) & 255; d[i * 4 + 2] = n & 255; d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return c; };
  /* a Layer is a mask that is stamped with shapes, then committed to a Pix with automatic light (upper left) / shade (lower right) and an ink outline */
  function Layer() { this.m = new Uint8Array(GW * GH); }
  Layer.prototype.on = function (x, y) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < GW && y < GH) this.m[y * GW + x] = 1; };
  Layer.prototype.off = function (x, y) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < GW && y < GH) this.m[y * GW + x] = 0; };
  Layer.prototype.has = function (x, y) { return x >= 0 && y >= 0 && x < GW && y < GH && this.m[y * GW + x] === 1; };
  Layer.prototype.rect = function (x, y, w, h) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.on(x + i, y + j); return this; };
  Layer.prototype.cut = function (x, y, w, h) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.off(x + i, y + j); return this; };
  Layer.prototype.disc = function (cx, cy, rx, ry) { ry = ry === undefined ? rx : ry; for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var a = (x + 0.5 - cx) / rx, b = (y + 0.5 - cy) / ry; if (a * a + b * b <= 1) this.on(x, y); } return this; };
  Layer.prototype.poly = function (pts) { var y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var xs = [], yy = y + 0.5; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j]; if ((a[1] > yy) !== (b[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (var k = 0; k + 1 < xs.length; k += 2) for (var x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.on(x, y); } return this; };
  Layer.prototype.tube = function (pts, r0, r1) { var n = pts.length; for (var i = 0; i < n - 1; i++) { var a = pts[i], b = pts[i + 1], L = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])); for (var s = 0; s <= L; s += 0.5) { var u = (i + s / L) / (n - 1), r = r0 + (r1 - r0) * u; this.disc(a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, r); } } return this; };
  Layer.prototype.mirror = function () { for (var y = 0; y < GH; y++) for (var x = 0; x < CX; x++) if (this.m[y * GW + x]) this.m[y * GW + (2 * CX - 1 - x)] = 1; return this; };
  /* ramp = [ink, shade, mid, light, glint]; o = { noLine, flat } */
  Layer.prototype.commit = function (P, ramp, o) { o = o || {}; var L = this, x, y;
    for (y = 0; y < GH; y++) for (x = 0; x < GW; x++) {
      if (L.has(x, y)) { var ul = !L.has(x - 1, y) || !L.has(x, y - 1), dr = !L.has(x + 1, y) || !L.has(x, y + 1), t = 2;
        if (!o.flat) { if (ul && !dr) t = 3; else if (dr && !ul) t = 1; }
        P.set(x, y, ramp[t]); }
      else if (!o.noLine && (L.has(x - 1, y) || L.has(x + 1, y) || L.has(x, y - 1) || L.has(x, y + 1))) P.set(x, y, ramp[0]);
    } return this; };
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  /* ------------------------------------------------ palettes: [ink, shade, mid, light, glint] */
  var GOLD = [O, '#B8660E', '#F2A81D', '#FFD23C', '#FFF6B0'], IRON = ['#16131C', '#34364A', '#565C74', '#8A92AA', '#C6CEDC'], BRASS = [O, '#7A4A12', '#B8781E', '#E0A83A', '#FFE08A'],
    PLAT = ['#141C30', '#6C82A8', '#B4C6E0', '#E8F2FF', '#FFFFFF'], SUNK = ['#0C1A22', '#8A6A1E', '#CFA22E', '#F4D860', '#FFF9C8'],
    WOOD = [O, '#5E2A16', '#8A4222', '#A8582C', '#C8743A'], MAHO = [O, '#5A1C14', '#8E2E1E', '#B0402A', '#D05A3A'],
    ICE = ['#12244A', '#3A6EC0', '#6CA8F0', '#A8D8FF', '#F0FAFF'], LACQ = ['#2A0612', '#7E0E2A', '#B81838', '#E23A52', '#FF8A96'],
    ABYS = ['#04141C', '#0A3442', '#0E5460', '#14807C', '#3CC8B0'], SHELL = ['#0A0614', '#1E0E36', '#32185A', '#4C2A82', '#7C4CC0'],
    TENT = ['#1E0620', '#6A1658', '#A82A80', '#DC58A6', '#FFA8D4'], CORAL = ['#3A0A0E', '#B02A26', '#E8503A', '#FF8A5C', '#FFD0A8'],
    COIN = ['#5A2A06', '#C97A12', '#F2A81D', '#FFD23C', '#FFF6B0'], SILV = ['#1C2030', '#6A7890', '#A8B4C8', '#DCE4F0', '#FFFFFF'], LINING = ['#12060C', '#1E0A14', '#2C0E1C', '#3E1426', '#57203A'];
  var GEMS = {   // faceted gems: [ink, deep, mid, light, glint]
    ruby: ['#3A0612', '#A00E2A', '#E01E3C', '#FF6A7A', '#FFE0E4'], emerald: ['#06301A', '#0E7A38', '#22B858', '#6CE88A', '#E0FFE8'], sapphire: ['#0A1E4A', '#1A4EB0', '#3A84F0', '#84BCFF', '#E6F2FF'],
    diamond: ['#22304A', '#8CA8D0', '#C8DCF4', '#F0F8FF', '#FFFFFF'], amethyst: ['#200A40', '#5E22A8', '#9048E0', '#C494FF', '#F2E6FF'], topaz: ['#4A2606', '#C87A0E', '#FFB81E', '#FFE06A', '#FFFBE0'], pearl: ['#3A3A52', '#A8A8C8', '#DCDCF0', '#F8F8FF', '#FFFFFF'] };
  var HEART = [   // the lock gem per rarity (the fixed rarity colours of the game)
    ['#2A3040', '#6C7890', '#A0ACC0', '#C8D0DC', '#FFFFFF'], ['#06301A', '#1E8A38', '#3CC050', '#5CE06A', '#D8FFDC'], ['#0A1E4A', '#1E58B8', '#3482EA', '#4AA0FF', '#DCEEFF'],
    ['#200A40', '#5A22A8', '#8840E0', '#B060FF', '#F0E0FF'], ['#4A2606', '#C8860E', '#F2B01E', '#FFD23C', '#FFFBD0'], ['#3A0612', '#A00E36', '#E01A50', '#FF2E63', '#FFD0DC'], ['#0B1026', '#0C6C7C', '#12A8A8', '#19D3C5', '#E8FFF9']];

  /* ------------------------------------------------ shared geometry (left half is drawn, then mirrored) */
  var LX = CX - 40, SEAM = GY - 34, LIDT = SEAM - 28, HC = 7, OH = 40;          // left edge column, the seam row (first row of the body), the lid's top row
  var ARCH = [11, 8, 6, 4, 3, 2, 2, 1, 1];                    // the lid's top corners: inset per row from the top
  function lidMask(L, top, h, inset0) { for (var r = 0; r < h; r++) { var ins = (ARCH[r] || 0) + (inset0 || 0); L.rect(LX + ins, top + r, 80 - 2 * ins, 1); } return L; }
  /* a cut gem: octagon with a table facet; r = half width */
  function gem(P, cx, cy, r, ramp, tall) { var L = new Layer(), ry = tall ? r + 1 : r, c = Math.max(1, Math.round(r * 0.45)), x, y;
    L.poly([[cx - r + c, cy - ry], [cx + r - c, cy - ry], [cx + r, cy - ry + c], [cx + r, cy + ry - c], [cx + r - c, cy + ry], [cx - r + c, cy + ry], [cx - r, cy + ry - c], [cx - r, cy - ry + c]]);
    L.commit(P, ramp);
    if (r >= 4) { var q = r - 2, qy = ry - 2, cc = Math.max(1, Math.round(q * 0.45)), T = new Layer(); T.poly([[cx - q + cc, cy - qy], [cx + q - cc, cy - qy], [cx + q, cy - qy + cc], [cx + q, cy + qy - cc], [cx + q - cc, cy + qy], [cx - q + cc, cy + qy], [cx - q, cy + qy - cc], [cx - q, cy - qy + cc]]);
      for (y = cy - ry; y <= cy + ry; y++) for (x = cx - r; x <= cx + r; x++) { if (!L.has(x, y)) continue; var d = (x - cx) / r + (y - cy) / ry; if (T.has(x, y)) P.set(x, y, d < -0.35 ? ramp[3] : d > 0.75 ? ramp[1] : ramp[2]); else P.set(x, y, d < -0.2 ? ramp[3] : d > 0.2 ? ramp[1] : ramp[2]); }
      for (y = cy - qy; y <= cy + qy; y++) for (x = cx - q; x <= cx + q; x++) if (T.has(x, y) && (!T.has(x - 1, y) || !T.has(x, y - 1)) && (x - cx) + (y - cy) < 0) P.set(x, y, ramp[4]);
      P.set(cx - q + cc, cy - qy + 1, '#FFFFFF'); P.set(cx - q + cc + 1, cy - qy + 1, '#FFFFFF'); P.set(cx - q + cc, cy - qy + 2, '#FFFFFF'); }
    else { P.set(cx - Math.max(1, r - 2), cy - ry + 1, ramp[4]); P.set(cx - Math.max(1, r - 2) + 1, cy - ry + 1, ramp[4]); if (r >= 3) P.set(cx - r + 1, cy - ry + 2, ramp[4]); } }
  function cab(P, cx, cy, r, ramp) { var L = new Layer(); L.disc(cx, cy, r); L.commit(P, ramp); P.set(Math.round(cx - r * 0.45), Math.round(cy - r * 0.5), ramp[4]); if (r > 2.2) P.set(Math.round(cx - r * 0.45) + 1, Math.round(cy - r * 0.5), ramp[4]); }
  function coin(P, cx, cy, big) { var L = new Layer(); L.disc(cx, cy, big ? 3.4 : 2.6, big ? 2.6 : 2); L.commit(P, COIN); P.set(Math.floor(cx - 1), Math.floor(cy - 1), COIN[4]); }
  function planks(P, x0, y0, x1, y1, ramp, step, seed, inside) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { if (inside && !inside(x, y)) continue; var cur = P.get(x, y); if (!cur) continue; var r = (y - y0) % step;
      var c = r === step - 1 ? ramp[1] : r === 0 ? ramp[3] : ramp[2]; if (r > 0 && r < step - 1 && hash(x * 7 + seed, y * 13) < 0.07) c = ramp[1]; if (y === y0) c = ramp[1]; P.set(x, y, c); } }

  /* ------------------------------------------------ the six designs */
  var TYPES = [
    { id: 'regular', name: 'REGULAR CHEST', frame: IRON, panel: WOOD, stud: null, luck: 1 },
    { id: 'gold', name: 'GOLD CHEST', frame: GOLD, panel: MAHO, stud: 'ruby', luck: 4 },
    { id: 'diamond', name: 'DIAMOND CHEST', frame: PLAT, panel: ICE, stud: 'diamond', luck: 20 },
    { id: 'ruby', name: 'RUBY CHEST', frame: GOLD, panel: LACQ, stud: 'ruby', luck: 100 },
    { id: 'deepsea', name: 'DEEP-SEA CHEST', frame: SUNK, panel: ABYS, stud: 'pearl', luck: 1000 },
    { id: 'kraken', name: "KRAKEN'S CHEST", frame: GOLD, panel: SHELL, stud: 'amethyst', luck: 10000 }];

  function panelFill(P, T, x0, y0, x1, y1, inside, seed) {
    var id = T.id, x, y;
    if (id === 'regular' || id === 'gold') return planks(P, x0, y0, x1, y1, T.panel, id === 'gold' ? 5 : 6, seed, inside);
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { if (inside && !inside(x, y)) continue; if (!P.get(x, y)) continue; var c;
      if (id === 'diamond') { var d = ((x - x0) + (y - y0) * 2) % 14, e = ((x - x0) - (y - y0) * 2 + 140) % 18; c = d < 2 ? ICE[4] : d < 6 ? ICE[3] : e < 3 ? ICE[1] : ICE[2]; if (y === y0) c = ICE[1]; }
      else if (id === 'ruby') { var q = (y - y0); c = q === 0 ? LACQ[1] : q < 3 ? LACQ[3] : q < 9 ? LACQ[2] : LACQ[1]; if (((x - x0) + q) % 9 === 0 && q > 3 && q < 9) c = LACQ[1]; if (q === 2 && (x - x0) % 12 < 5) c = LACQ[4]; }
      else if (id === 'deepsea') { var sy = (y - y0) % 6, row = ((y - y0) / 6 | 0), xx = ((x - x0) + (row % 2) * 4) % 8; c = ABYS[2]; if (sy === 5) c = ABYS[1]; if ((xx === 0 || xx === 7) && sy < 5) c = ABYS[1]; if (sy === 0 && xx > 1 && xx < 6) c = ABYS[3]; if (y === y0) c = ABYS[1]; }
      else { var k = ((x - x0) * 3 + (y - y0) * 5) % 23; c = SHELL[2]; if ((y - y0) % 7 === 6) c = SHELL[1]; if (k === 0) c = SHELL[3]; if (y === y0) c = SHELL[1]; if (hash(x + seed, y) < 0.03) c = SHELL[4]; }
      P.set(x, y, c); }
  }
  function frameRivets(P, T, rows, cols) { var F = T.frame; rows.forEach(function (r) { cols.forEach(function (c) { P.set(c, r, F[1]); P.set(c, r - 1, F[4]); P.set(2 * CX - 1 - c, r, F[1]); P.set(2 * CX - 1 - c, r - 1, F[4]); }); }); }

  /* the BODY (rows SEAM .. GY-1, with feet), closed or open the same */
  function drawBody(P, T) {
    var F = T.frame, base = new Layer(); base.rect(LX + 1, SEAM, 78, 32); base.commit(P, T.panel);
    panelFill(P, T, LX + 1, SEAM, LX + 78, SEAM + 31, null, 3);
    var fr = new Layer(); fr.rect(LX, SEAM, 40, 6); fr.rect(LX, SEAM + 26, 40, 6); fr.rect(LX, SEAM, 8, 32); fr.rect(CX - 7, SEAM, 7, 32);
    fr.rect(LX + 2, SEAM + 32, 9, 2);                                           // a foot
    fr.mirror(); fr.commit(P, F);
    for (var x = LX + 1; x < LX + 79; x++) { if (P.get(x, SEAM + 1) === F[2]) P.set(x, SEAM + 1, F[3]); if (P.get(x, SEAM + 27) === F[2] && (x % 2)) P.set(x, SEAM + 27, F[3]); }
    [[LX + 1, SEAM], [LX + 2, SEAM], [LX + 1, SEAM + 1], [LX + 1, SEAM + 26], [LX + 2, SEAM + 26]].forEach(function (p) { P.set(p[0], p[1], F[4]); });
    frameRivets(P, T, [SEAM + 3, SEAM + 29], [LX + 17, LX + 26]);
    if (T.stud) { var G = GEMS[T.stud]; [[LX + 4, SEAM + 29], [2 * CX - 1 - LX - 4, SEAM + 29]].forEach(function (p) { cab(P, p[0], p[1], 2.4, G); }); }
  }
  /* the closed LID (rows LIDT .. SEAM-1) */
  function drawLid(P, T) {
    var F = T.frame, base = lidMask(new Layer(), LIDT, 28); base.commit(P, T.panel);
    var inLid = function (x, y) { var r = y - LIDT, ins = ARCH[r] || 0; return x >= LX + ins && x < LX + 80 - ins; };
    panelFill(P, T, LX, LIDT, LX + 79, SEAM - 1, inLid, 11);
    var fr = new Layer(), r, x;
    for (x = 0; x < 80; x++) { var top = 0; while (top < 9 && (x < (ARCH[top] || 0) || x >= 80 - (ARCH[top] || 0))) top++; for (r = top; r < top + 6; r++) fr.on(LX + x, LIDT + r); }
    for (r = 4; r < 28; r++) { var ins = ARCH[r] || 0; fr.rect(LX + ins, LIDT + r, 8 - Math.min(ins, 3), 1); }
    fr.rect(LX, SEAM - 5, 40, 5); fr.rect(CX - 7, LIDT, 7, 28); fr.mirror(); fr.commit(P, F);
    for (x = LX + 12; x < LX + 68; x++) if (P.get(x, LIDT + 1) === F[2]) P.set(x, LIDT + 1, F[3]);
    for (x = LX + 14; x < LX + 30; x++) if (P.get(x, LIDT) === F[3]) P.set(x, LIDT, F[4]);
    [[LX + 4, LIDT + 5], [LX + 5, LIDT + 4], [LX + 1, LIDT + 10], [LX + 1, LIDT + 11], [LX + 1, SEAM - 5], [LX + 2, SEAM - 5]].forEach(function (p) { if (P.get(p[0], p[1])) P.set(p[0], p[1], F[4]); });
    frameRivets(P, T, [SEAM - 3], [LX + 17, LX + 26]); frameRivets(P, T, [LIDT + 3], [LX + 20]);
    if (T.stud) { var G = GEMS[T.stud]; [[LX + 4, SEAM - 9], [2 * CX - 1 - LX - 4, SEAM - 9]].forEach(function (p) { cab(P, p[0], p[1], 2.4, G); }); }
  }
  /* the lock plate + bezel that holds the HEART (the heart itself is a separate sprite per rarity) */
  function drawLock(P, T) { var F = T.id === 'regular' ? BRASS : T.frame, L = new Layer(), cy = SEAM + HC;
    L.poly([[CX - 6, cy - 12], [CX + 6, cy - 12], [CX + 12, cy - 6], [CX + 12, cy + 5], [CX + 6, cy + 13], [CX - 6, cy + 13], [CX - 12, cy + 5], [CX - 12, cy - 6]]); L.commit(P, F);
    var I = new Layer(); I.poly([[CX - 4, cy - 9], [CX + 4, cy - 9], [CX + 9, cy - 4], [CX + 9, cy + 4], [CX + 4, cy + 10], [CX - 4, cy + 10], [CX - 9, cy + 4], [CX - 9, cy - 4]]); I.commit(P, [F[0], F[0], F[1], F[1], F[1]], { noLine: 1, flat: 1 });
    P.set(CX - 7, cy - 10, F[4]); P.set(CX - 6, cy - 11, F[4]); P.set(CX - 10, cy - 6, F[4]); }
  function heartSprite(r) { var P = new Pix(), H = HEART[r], cy = SEAM + HC, L = new Layer();
    L.poly([[CX - 4, cy - 8], [CX + 4, cy - 8], [CX + 8, cy - 4], [CX + 8, cy + 3], [CX + 4, cy + 9], [CX - 4, cy + 9], [CX - 8, cy + 3], [CX - 8, cy - 4]]); L.commit(P, H);
    var T = new Layer(); T.poly([[CX - 3, cy - 6], [CX + 3, cy - 6], [CX + 5, cy - 3], [CX + 5, cy + 2], [CX + 2, cy + 6], [CX - 2, cy + 6], [CX - 5, cy + 2], [CX - 5, cy - 3]]); T.commit(P, [H[0], H[2], H[3], H[3], H[4]], { noLine: 1, flat: 1 });
    for (var i = 0; i < 6; i++) P.set(CX - 3 + i, cy - 6, H[4]); P.set(CX - 4, cy - 4, H[4]); P.set(CX - 4, cy - 3, H[4]); P.set(CX - 3, cy - 5, H[4]); P.set(CX - 3, cy - 4, '#FFFFFF'); P.set(CX - 2, cy - 5, '#FFFFFF');
    for (i = 0; i < 4; i++) { P.set(CX + 2 + (i >> 1), cy + 3 + i - (i >> 1), H[1]); P.set(CX - 1 + i, cy + 6 - (i >> 1) + 1, H[1]); }
    return P.canvas(); }

  /* the type's own ornaments (silhouette extras) */
  function crystal(P, x, y, w, h, lean, ramp) { var L = new Layer(); L.poly([[x - w, y], [x + w, y], [x + w + lean * 0.5, y - h * 0.7], [x + lean, y - h], [x - w + lean * 0.5, y - h * 0.6]]); L.commit(P, ramp);
    for (var i = 2; i < h - 2; i++) P.set(Math.round(x + lean * i / h - w * 0.3), y - i, ramp[4]); }
  function coralBranch(L, x, y, a, len, w, depth) { var ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len; L.tube([[x, y], [ex, ey]], w, Math.max(0.9, w - 0.5)); if (depth > 0) { coralBranch(L, ex, ey, a - 0.6, len * 0.72, Math.max(0.9, w - 0.5), depth - 1); coralBranch(L, ex, ey, a + 0.5, len * 0.66, Math.max(0.9, w - 0.5), depth - 1); } }
  function tentacle(P, pts, r0, r1, suckSide) { var L = new Layer(); L.tube(pts, r0, r1); L.commit(P, TENT);
    for (var i = 1; i < pts.length - 1; i += 2) { var a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, u = i / (pts.length - 1), r = (r0 + (r1 - r0) * u) * 0.45;
      var sx = Math.round(a[0] + (-dy / n) * r * suckSide), sy = Math.round(a[1] + (dx / n) * r * suckSide); if (P.get(sx, sy) && P.get(sx, sy) !== TENT[0]) { P.set(sx, sy, '#19D3C5'); if (r > 1.6) P.set(sx + 1, sy, '#E8FFF9'); } } }
  function spline(pts, n) { var out = []; for (var i = 0; i < pts.length - 1; i++) { var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; for (var s = 0; s < n; s++) { var t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } } out.push(pts[pts.length - 1]); return out; }
  function mir(pts) { return pts.map(function (p) { return [2 * CX - 1 - p[0], p[1]]; }); }

  function extrasBack(P, T, open) { var id = T.id, top = open ? SEAM - OH : LIDT;
    if (id === 'diamond') { crystal(P, LX + 12, top + 6, 4, 15, -5, ICE); crystal(P, LX + 22, top + 3, 3, 10, -1, ICE); crystal(P, LX + 67, top + 6, 4, 15, 5, ICE); crystal(P, LX + 57, top + 3, 3, 10, 1, ICE); crystal(P, LX - 1, GY - 1, 4, 13, -4, ICE); crystal(P, LX + 80, GY - 1, 4, 13, 4, ICE); }
    if (id === 'deepsea') { var L = new Layer(); coralBranch(L, LX + 12, top + 6, -1.9, 9, 2.2, 2); coralBranch(L, LX + 70, top + 7, -1.2, 8, 2, 2); L.commit(P, CORAL);
      var S = new Layer(); S.tube([[LX - 2, GY - 1], [LX - 5, GY - 14], [LX - 2, GY - 24], [LX - 6, GY - 33]], 1.6, 1); S.tube([[LX + 82, GY - 1], [LX + 85, GY - 12], [LX + 82, GY - 20]], 1.6, 1); S.commit(P, ['#04201A', '#0E5A3A', '#1E8A4E', '#4CC878', '#B0F2C0']); }
    if (id === 'kraken') { var a = spline([[LX + 6, GY - 3], [LX - 13, GY - 12], [LX - 19, GY - 34], [LX - 9, GY - 56], [LX - 18, GY - 74], [LX - 30, GY - 70], [LX - 28, GY - 60]], 8); tentacle(P, a, 6.5, 1.6, 1); tentacle(P, mir(a), 6.5, 1.6, -1);
      var Lc = new Layer(); coralBranch(Lc, CX - 13, top + 3, -1.95, 9, 2.4, 2); coralBranch(Lc, CX + 12, top + 3, -1.2, 9, 2.4, 2); coralBranch(Lc, CX - 1, top + 2, -1.57, 7, 2, 1); Lc.commit(P, CORAL); }
    if (id === 'ruby') { var C = new Layer(); C.poly([[CX - 15, top + 3], [CX - 17, top - 9], [CX - 9, top - 3], [CX - 5, top - 13], [CX, top - 5], [CX + 5, top - 13], [CX + 9, top - 3], [CX + 17, top - 9], [CX + 15, top + 3]]); C.commit(P, GOLD);
      cab(P, CX - 16.5, top - 10, 2.2, GEMS.ruby); cab(P, CX + 16.5, top - 10, 2.2, GEMS.ruby); cab(P, CX - 4.5, top - 14, 2.2, GEMS.diamond); cab(P, CX + 5.5, top - 14, 2.2, GEMS.diamond); gem(P, CX, top - 2, 3, GEMS.ruby); }
  }
  function extrasFront(P, T, open) { var id = T.id;
    if (id === 'gold' && !open) { gem(P, CX, LIDT + 9, 3, GEMS.ruby); }
    if (id === 'regular') { var L = new Layer(); L.poly([[LX, GY - 2], [LX + 12, GY - 2], [LX, GY - 14]]); L.mirror(); L.commit(P, IRON); P.set(LX + 3, GY - 5, IRON[4]); P.set(2 * CX - 1 - LX - 3, GY - 5, IRON[4]); }
    if (id === 'diamond') { gem(P, LX + 20, SEAM + 16, 4, GEMS.diamond); gem(P, LX + 59, SEAM + 16, 4, GEMS.diamond); if (!open) { gem(P, LX + 20, LIDT + 15, 3, GEMS.diamond); gem(P, LX + 59, LIDT + 15, 3, GEMS.diamond); } }
    if (id === 'ruby') { gem(P, LX + 20, SEAM + 16, 4, GEMS.ruby, 1); gem(P, LX + 59, SEAM + 16, 4, GEMS.ruby, 1); if (!open) { gem(P, LX + 20, LIDT + 15, 3, GEMS.ruby); gem(P, LX + 59, LIDT + 15, 3, GEMS.ruby); } }
    if (id === 'deepsea') { [[LX + 3, SEAM + 12], [LX + 76, SEAM + 20], [LX + 74, SEAM + 9], [LX + 5, SEAM + 22]].forEach(function (p) { cab(P, p[0], p[1], 2, ['#0C1A22', '#7A7A6A', '#B4B49C', '#E4E4CC', '#FFFFFF']); P.set(p[0], p[1], '#0C1A22'); });
      [[LX + 16, SEAM + 12], [LX + 24, SEAM + 18], [LX + 55, SEAM + 12], [LX + 63, SEAM + 18]].forEach(function (p, i) { var c = '#3CF2DC'; P.set(p[0], p[1], c); P.set(p[0] + 1, p[1], c); P.set(p[0], p[1] + 1, c); P.set(p[0] + (i % 2 ? 2 : -1), p[1] + 2, c); P.set(p[0] + 1, p[1] + 3, c); P.set(p[0] + 1, p[1] - 2, '#E8FFF9'); });
      var S = new Layer(); S.poly([[LX + 68, GY - 9], [LX + 71, GY - 4], [LX + 77, GY - 4], [LX + 73, GY - 1], [LX + 75, GY + 1], [LX + 68, GY - 1], [LX + 62, GY + 1], [LX + 64, GY - 2], [LX + 60, GY - 5], [LX + 66, GY - 5]]); S.commit(P, CORAL); P.set(LX + 68, GY - 4, CORAL[4]); P.set(LX + 68, GY - 3, CORAL[4]);
      if (!open) { var Sh = new Layer(); for (var i = -2; i <= 2; i++) Sh.poly([[CX + i * 5 - 3, LIDT + 12], [CX + i * 5 + 3, LIDT + 12], [CX + i * 7 + 3, LIDT - 1 + Math.abs(i) * 2], [CX + i * 7 - 3, LIDT - 1 + Math.abs(i) * 2]]); Sh.disc(CX, LIDT + 3, 14, 6); Sh.commit(P, ['#1A1030', '#C87A9A', '#F0A8C0', '#FFD8E4', '#FFFFFF']); for (i = -2; i <= 2; i++) for (var j = 0; j < 9; j++) P.set(CX + Math.round(i * (3 + j * 0.45)), LIDT + 11 - j, '#C87A9A'); } }
    if (id === 'kraken') { var b = spline([[LX - 12, GY - 20], [LX - 2, GY - 13], [LX + 8, GY - 16], [LX + 12, GY - 9], [LX + 7, GY - 4]], 6); tentacle(P, b, 4, 1.4, -1); tentacle(P, mir(b), 4, 1.4, 1);
      [[LX + 18, SEAM + 10], [LX + 22, SEAM + 15], [LX + 19, SEAM + 20], [LX + 60, SEAM + 10], [LX + 56, SEAM + 15], [LX + 59, SEAM + 20]].forEach(function (p) { P.set(p[0], p[1], '#19D3C5'); P.set(p[0] + 1, p[1] + 1, '#19D3C5'); P.set(p[0], p[1] + 2, '#0E7C88'); });
      if (!open) [[LX + 17, LIDT + 12], [LX + 22, LIDT + 16], [LX + 18, LIDT + 20], [LX + 61, LIDT + 12], [LX + 56, LIDT + 16], [LX + 60, LIDT + 20]].forEach(function (p) { P.set(p[0], p[1], '#19D3C5'); P.set(p[0] + 1, p[1] + 1, '#19D3C5'); P.set(p[0], p[1] + 2, '#0E7C88'); }); }
  }

  /* the OPEN lid: its inside, standing up behind the body (rows SEAM-32 .. SEAM-1) */
  function drawLidOpen(P, T) { var F = T.frame, top = SEAM - OH, base = lidMask(new Layer(), top, OH, 1); base.commit(P, F); var x, y;
    var inner = new Layer(); for (var r = 5; r < OH; r++) { var ins = Math.max(6, (ARCH[r - 3] || 0) + 5); inner.rect(LX + ins, top + r, 80 - 2 * ins, 1); } inner.commit(P, LINING);
    for (y = top + 5; y < SEAM; y++) for (x = LX + 6; x < LX + 74; x++) { var c = P.get(x, y); if (c === LINING[2] || c === LINING[3] || c === LINING[1]) { var q = y - top; P.set(x, y, q < 8 ? LINING[3] : q < 15 ? LINING[2] : LINING[1]); if (T.id === 'ruby' && (x + y) % 9 === 0 && q > 8) P.set(x, y, '#5A1028'); if (T.id === 'diamond' && hash(x, y) < 0.02) P.set(x, y, '#8CC4FF'); if (T.id === 'kraken' && hash(x, y) < 0.025) P.set(x, y, '#19D3C5'); if (T.id === 'deepsea' && hash(x, y) < 0.02) P.set(x, y, '#3CC8B0'); } }
    for (x = LX + 13; x < LX + 67; x++) if (P.get(x, top + 1) === F[2]) P.set(x, top + 1, F[3]); for (x = LX + 16; x < LX + 30; x++) if (P.get(x, top) === F[3]) P.set(x, top, F[4]);
    frameRivets(P, T, [top + 3], [LX + 22, LX + 34]); }

  /* the HOARD: few, big, chunky pieces over a coin dome that rises well above the rim; white and silver for contrast (his reference) */
  function drawHeap(P, T, level) { var id = T.id, rim = SEAM, i, x, y;
    var dome = new Layer(), W = 34, Hh = 13 + level * 5; dome.disc(CX, rim + 3, W, Hh + 3); dome.cut(0, rim + 4, GW, 40); dome.commit(P, COIN);
    for (y = rim - Hh - 2; y < rim + 4; y++) for (x = CX - W; x <= CX + W; x++) { var c = P.get(x, y); if (c === COIN[2] || c === COIN[3] || c === COIN[1]) { var hx = (x + (y % 4 < 2 ? 0 : 3)) % 6, hy = (y - rim + 40) % 4; var t = hy === 0 ? COIN[3] : hy === 3 ? COIN[1] : COIN[2]; if (hx === 0) t = COIN[1]; if (hy === 0 && hx === 2) t = COIN[4]; P.set(x, y, t); } }
    var u = Hh / 23;   // piece heights follow the dome
    function Y(v) { return Math.round(rim + v * u); }
    var sets = { regular: [['gem', -15, -9, 5, 'emerald'], ['gem', 16, -8, 5, 'sapphire'], ['gem', 0, -17, 7, 'ruby'], ['goblet', 27, -4], ['dia', -5, -6, 4]],
      gold: [['gem', 0, -19, 9, 'ruby'], ['gem', -18, -10, 6, 'emerald'], ['gem', 18, -10, 6, 'sapphire'], ['dia', -9, -5, 5], ['dia', 10, -22, 4], ['pearls', 8], ['goblet', 28, -4], ['crown', -24, -3]],
      diamond: [['dia', 0, -20, 10], ['gem', -19, -10, 6, 'sapphire'], ['gem', 19, -10, 6, 'sapphire'], ['dia', -11, -5, 5], ['dia', 11, -5, 5], ['pearls', -6], ['goblet', -28, -4], ['gem', 26, -2, 4, 'amethyst']],
      ruby: [['gem', 0, -19, 10, 'ruby'], ['gem', -18, -10, 6, 'ruby'], ['gem', 18, -10, 6, 'ruby'], ['dia', -9, -5, 5], ['crown', 11, -25], ['pearls', 8], ['goblet', -28, -4], ['gem', 9, -5, 4, 'topaz']],
      deepsea: [['pearl', 0, -19, 9], ['gem', -18, -10, 6, 'emerald'], ['gem', 18, -10, 6, 'sapphire'], ['pearl', -9, -5, 4], ['pearl', 10, -5, 4], ['trident', 24, -10], ['pearls', -6], ['dia', -25, -3, 4]],
      kraken: [['pearl', 0, -20, 10], ['gem', -19, -10, 7, 'amethyst'], ['gem', 19, -10, 7, 'ruby'], ['dia', -9, -5, 5], ['dia', 10, -5, 5], ['trident', 26, -10], ['crown', -26, -3], ['pearls', 6]] };
    (sets[id] || sets.gold).forEach(function (s) { var k = s[0];
      if (k === 'gem') gem(P, CX + s[1], Y(s[2]), s[3], GEMS[s[4]], s[3] > 5);
      if (k === 'dia') { var r = s[3], L = new Layer(), cx = CX + s[1], cy = Y(s[2]); L.poly([[cx - r, cy - r * 0.3], [cx - r * 0.5, cy - r], [cx + r * 0.5, cy - r], [cx + r, cy - r * 0.3], [cx, cy + r]]); L.commit(P, GEMS.diamond); for (i = -r + 1; i < r; i++) P.set(cx + i, Math.round(cy - r * 0.3), GEMS.diamond[1]);
        for (i = 1; i < r; i++) { P.set(cx - Math.round(r * 0.45) + Math.round(i * 0.45), Math.round(cy - r * 0.3) + i, GEMS.diamond[1]); P.set(cx + Math.round(r * 0.45) - Math.round(i * 0.45), Math.round(cy - r * 0.3) + i, GEMS.diamond[1]); }
        P.set(cx - 1, cy - r + 1, '#FFFFFF'); P.set(cx, cy - r + 1, '#FFFFFF'); P.set(cx - 2, cy - r + 1, '#FFFFFF'); }
      if (k === 'pearl') { var pr = s[3], px = CX + s[1], py = Y(s[2]); cab(P, px, py, pr, GEMS.pearl); if (pr > 5) { for (i = 0; i < 5; i++) P.set(px + 2 + (i > 2 ? 1 : 0) + (i > 3 ? 1 : 0), py + pr - 3 - i + 2, '#C8B8F0'); P.set(px - 3, py - 4, '#FFFFFF'); P.set(px - 4, py - 3, '#FFFFFF'); P.set(px - 3, py - 3, '#FFFFFF'); P.set(px - 2, py - 5, '#FFFFFF'); } }
      if (k === 'pearls') { for (i = 0; i < 6; i++) cab(P, CX + s[1] + (s[1] > 0 ? 1 : -1) * (i * 4 + 2), rim + 2 + Math.round(Math.sin(i * 1.1) * 1.6), 1.5, GEMS.pearl); }
      if (k === 'goblet') { var G = new Layer(), gx = CX + s[1], gy = Y(s[2]); G.rect(gx - 4, gy - 6, 8, 5); G.rect(gx - 3, gy - 1, 6, 1); G.rect(gx - 1, gy, 2, 4); G.rect(gx - 3, gy + 4, 6, 2); G.commit(P, SILV); P.set(gx - 3, gy - 5, '#FFFFFF'); P.set(gx - 3, gy - 4, '#FFFFFF'); }
      if (k === 'crown') { var C = new Layer(), kx = CX + s[1], ky = Y(s[2]); C.poly([[kx - 6, ky + 5], [kx - 7, ky - 4], [kx - 3, ky], [kx, ky - 6], [kx + 3, ky], [kx + 7, ky - 4], [kx + 6, ky + 5]]); C.commit(P, GOLD); P.set(kx, ky + 2, GEMS.ruby[2]); P.set(kx - 1, ky + 2, GEMS.ruby[3]); P.set(kx - 4, ky + 3, GEMS.sapphire[3]); P.set(kx + 3, ky + 3, GEMS.emerald[3]); }
      if (k === 'trident') { var Tr = new Layer(), tx = CX + s[1], ty = Y(s[2]); Tr.tube([[tx - 4, ty + 9], [tx + 3, ty - 9]], 1, 1); Tr.tube([[tx - 2, ty - 8], [tx - 3, ty - 16]], 1, 0.8); Tr.tube([[tx + 3, ty - 9], [tx + 5, ty - 18]], 1, 0.8); Tr.tube([[tx + 8, ty - 6], [tx + 11, ty - 14]], 1, 0.8); Tr.tube([[tx - 2, ty - 8], [tx + 8, ty - 6]], 1, 1); Tr.commit(P, SUNK); }
    });
    [[-31, 5], [-22, 6], [23, 6], [32, 5], [-12, 6], [13, 6], [-27, -2], [28, -2]].forEach(function (p, k) { if (level < 1 && k > 3) return; coin(P, CX + p[0], rim + p[1], k % 2 === 0); });
    [[-24, -16], [27, -17], [-6, -30], [15, -29]].forEach(function (p) { var sx = CX + p[0], sy = Y(p[1]); P.set(sx, sy, '#FFFFFF'); P.set(sx - 1, sy, '#FFF6B0'); P.set(sx + 1, sy, '#FFF6B0'); P.set(sx, sy - 1, '#FFF6B0'); P.set(sx, sy + 1, '#FFF6B0'); P.set(sx - 2, sy, '#FFF6B0'); P.set(sx + 2, sy, '#FFF6B0'); P.set(sx, sy - 2, '#FFF6B0'); P.set(sx, sy + 2, '#FFF6B0'); });
  }

  /* ------------------------------------------------ bake */
  var BAKED = {}, HEARTS = [], SIL = {};
  function bbox(c) { var g = c.getContext('2d'), d = g.getImageData(0, 0, GW, GH).data, x0 = GW, y0 = GH, x1 = 0, y1 = 0; for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) if (d[(y * GW + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0 + 1, h: y1 - y0 + 1 }; }
  function comp(layers) { var c = document.createElement('canvas'); c.width = GW; c.height = GH; var g = c.getContext('2d'); layers.forEach(function (l) { g.drawImage(l, 0, 0); }); return c; }
  function silOf(c, col) { var s = document.createElement('canvas'); s.width = GW; s.height = GH; var g = s.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, GW, GH); return s; }
  function bakeType(T) {
    function one(fn, a) { var P = new Pix(); fn(P, T, a); return P.canvas(); }
    var backC = one(extrasBack, false), backO = one(extrasBack, true), body = one(drawBody), lid = one(drawLid), lock = one(drawLock), frontC = one(extrasFront, false), frontO = one(extrasFront, true), lidOpen = one(drawLidOpen);
    var heaps = [0, 1, 2].map(function (lv) { return one(drawHeap, lv); });
    function rows(c, y0, y1) { var o = document.createElement('canvas'); o.width = GW; o.height = GH; o.getContext('2d').drawImage(c, 0, y0, GW, y1 - y0, 0, y0, GW, y1 - y0); return o; }
    var B = { T: T, backC: backC, backO: backO, body: body, lid: lid, lock: lock, frontLid: rows(frontC, 0, SEAM), frontBody: rows(frontC, SEAM, GH), frontO: frontO, lidOpen: lidOpen, heaps: heaps };
    B.closed = comp([backC, body, lid, lock, frontC]); B.open = comp([backO, lidOpen, heaps[2], body, lock, frontO]);
    B.bbC = bbox(B.closed); B.bbO = bbox(B.open); return B;
  }
  /* RARITY ORNAMENTS: the SAME chest gets richer on every rung (brief 135 section 5). One small set of pieces per rarity,
     the same on every chest type, in that rarity's colours; each rung keeps the pieces of the rungs below and adds its own:
     1 a strap gem, 2 two band gems, 3 four gems on the foot band, 4 a flame finial with side spikes, 5 corner horns, 6 cracks of light. */
  var ORN = [];
  function ornSprite(r) { var H = HEART[r], lid = {}, body = {}, noInk = {}, k;
    function put(m, x, y, c) { m[x + ',' + y] = c; }
    function gem(m, cx, cy, rad) { for (var y = cy - rad; y < cy + rad; y++) for (var x = cx - rad; x < cx + rad; x++) { var dx = x - cx + 0.5, dy = y - cy + 0.5; if (Math.abs(dx) + Math.abs(dy) <= rad) put(m, x, y, dy < 0 ? (dx < 0 && Math.abs(dx) + Math.abs(dy) < rad - 0.5 ? H[4] : H[3]) : (dy > rad - 1.6 ? H[1] : H[2])); } }
    function both(m, f) { f(1); f(-1); }
    if (r >= 1) gem(lid, CX, LIDT + 14, r >= 5 ? 4 : 3);
    if (r >= 2) [LX + 13, 2 * CX - LX - 13].forEach(function (x) { gem(lid, x, SEAM - 2, 2); });
    if (r >= 3) [LX + 13, LX + 30, 2 * CX - LX - 30, 2 * CX - LX - 13].forEach(function (x) { gem(body, x, SEAM + 30, 2); });
    if (r >= 4) { var W = r >= 5 ? [1, 1, 1, 2, 2, 3, 3, 4, 4, 4, 3, 2, 1] : [1, 1, 2, 2, 3, 3, 3, 2, 1], top = LIDT - W.length; W.forEach(function (w, i) { for (var x = CX - w; x < CX + w; x++) put(lid, x, top + i, Math.abs(x - CX + 0.5) < 1 && i > 2 ? H[4] : i < 5 ? H[3] : H[2]); });
      [-1, 1].forEach(function (sd) { var n = r >= 5 ? 8 : 5; for (var i = 0; i < n; i++) { var x = CX + sd * (9 + (i > n - 3 ? 1 : 0)) - (sd < 0 ? 1 : 0); put(lid, x, LIDT - 1 - i, i > n - 3 ? H[4] : H[3]); if (i < n - 2) put(lid, x - sd, LIDT - 1 - i, H[2]); } }); }
    if (r >= 5) [-1, 1].forEach(function (sd) { [[36, 2], [37, 1], [38, 0], [39, -1], [40, -2], [40, -3], [40, -4], [39, -5], [38, -6]].forEach(function (q, i) { var x = CX + sd * q[0] - (sd < 0 ? 1 : 0); put(lid, x, LIDT + 4 + q[1], i > 5 ? H[4] : H[3]); put(lid, x - sd, LIDT + 4 + q[1], i > 5 ? H[3] : H[2]); }); });
    if (r >= 6) [-1, 1].forEach(function (sd) { var y = SEAM + 6, dy = sd < 0 ? [0, -1, 0, 0, 1, 1, 0, -1, 0, 1, 0, 0, 1, 0, 1, 1] : [0, 1, 0, -1, -1, 0, 0, 1, 0, -1, 0, -1, 0, 0, -1, -1]; for (var i = 0; i < 16; i++) { y += dy[i]; var x = CX + sd * (11 + i) - (sd < 0 ? 1 : 0); put(body, x, y, i % 5 === 2 ? H[4] : H[3]); noInk[x + ',' + y] = 1; if (i === 7) { put(body, x, y - 1, H[3]); put(body, x, y - 2, H[2]); noInk[x + ',' + (y - 1)] = noInk[x + ',' + (y - 2)] = 1; } } });
    function can(m) { var c = document.createElement('canvas'); c.width = GW; c.height = GH; var g = c.getContext('2d'); g.fillStyle = H[0]; for (k in m) { if (noInk[k]) continue; var q = k.split(','), x = +q[0], y = +q[1]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { if (!m[(x + d[0]) + ',' + (y + d[1])]) g.fillRect(x + d[0], y + d[1], 1, 1); }); }
      for (k in m) { var q2 = k.split(','); g.fillStyle = m[k]; g.fillRect(+q2[0], +q2[1], 1, 1); } return c; }
    return { lid: can(lid), body: can(body) }; }
  function bake() { if (BAKED.regular) return; TYPES.forEach(function (T) { BAKED[T.id] = bakeType(T); }); for (var r = 0; r < 7; r++) { HEARTS[r] = heartSprite(r); ORN[r] = ornSprite(r); } }
  function sil(type, open, col) { var k = type + (open ? 'o' : 'c') + col; return SIL[k] || (SIL[k] = silOf(open ? BAKED[type].open : BAKED[type].closed, col)); }

  /* ------------------------------------------------ draw */
  function draw(ctx, type, x, y, o) { o = o || {}; bake(); var B = BAKED[type] || BAKED.regular, k = o.k || 1, sx = (o.sx || 1) * k, sy = (o.sy || 1) * k, open = !!o.open, gap = open ? 0 : Math.max(0, Math.round(o.gap || 0)), rar = o.rar === undefined ? 0 : o.rar;
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sx, sy); ctx.translate(-CX, -GY);
    if (o.sil) { ctx.drawImage(sil(type, open, o.sil), 0, 0); ctx.restore(); return; }
    if (open) { ctx.drawImage(B.backO, 0, 0); ctx.drawImage(B.lidOpen, 0, 0); if (o.inside) o.inside(ctx, CX, SEAM); var hv = o.heap === undefined ? 2 : o.heap; if (hv >= 0) ctx.drawImage(B.heaps[Math.max(0, Math.min(2, Math.round(hv)))], 0, 0); ctx.drawImage(B.body, 0, 0); ctx.drawImage(B.lock, 0, 0); ctx.drawImage(B.frontO, 0, 0); }
    else { ctx.drawImage(B.backC, 0, -gap); if (gap > 0) { ctx.fillStyle = '#24100C'; ctx.fillRect(LX + 1, SEAM - gap - 1, 78, gap + 2); ctx.fillStyle = o.gapCol || '#FFF6B0'; ctx.fillRect(LX + 2, SEAM - gap, 76, gap); } ctx.drawImage(B.body, 0, 0); ctx.drawImage(B.lid, 0, -gap); ctx.drawImage(B.frontBody, 0, 0); ctx.drawImage(B.frontLid, 0, -gap); ctx.drawImage(B.lock, 0, 0); }
    if (rar > 0 && !o.plain) { ctx.drawImage(ORN[rar].body, 0, 0); if (!open) ctx.drawImage(ORN[rar].lid, 0, -gap); }
    if (rar >= 0) ctx.drawImage(HEARTS[rar], 0, 0);
    ctx.restore(); }
  window.CHEST4 = { TYPES: TYPES, HEART: HEART, bake: bake, draw: draw, GW: GW, GH: GH, CX: CX, GY: GY, SEAM: SEAM, LIDT: LIDT, heartY: GY - SEAM - HC, OH: OH, baked: function (t) { bake(); return BAKED[t]; }, sil: function (t, open, col) { bake(); return sil(t, open, col); } };
})();
