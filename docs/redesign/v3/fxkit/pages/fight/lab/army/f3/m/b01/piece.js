/* f3 COPY of army/b01/piece.js with f3 edits (tools/mkcopies.py lists every one). */
/* b01 LEGENDARY: ASCENSION + SUNBURST (army round 2; merges a09's ascension with a08's sunburst + comic page). Opus 5.5, 2026-12-16.
   ONE pixel size: every frame is drawn on STAGE.shot(4) (320x180 art px) and presented once at 4x.
   Story: the EPIC chest strains on the dusk deck -> gold cracks (the resolve) -> the captain's face lit gold from below ->
   a beam drops from the sky, the chest turns gold and rises; the camera rides up with it in ONE move, through the cloud
   underside, into the cloud -> impact -> it bursts out of a cloud sea into heaven: the sun disc behind it, the sunburst is
   the sun's own rays, layered cloud banks below -> coins -> the crown is born in the sun and drops onto the lid -> the comic
   page (3 crew panels, 3 frames of motion each) -> LEGENDARY slams -> the chest dives back down through the clouds onto a
   GOLDEN deck where the crew stand with their arms up -> thud, coins, cheering, golden afterglow.
   ?outcome=stay films the honest twin: the same charge, then the seal exhales and the chest stays EPIC.
   Everything is a pure function of t (seekable). Bakes happen once, before window.PIECE exists. Credits: a08 (chest art,
   cracks, coins, stars, sunburst, panels, word, face shot), a09 (the ascension idea, the hard-pixel tri/ellipse approach). */
(function () {
  'use strict';
  var K4 = 4, AW = 320, AH = 180, CX = 160;
  var STAY = /outcome=stay/.test(location.search);
  var S, IM = {}, K = {}, CREW = [], PP;
  var T = {
    charge: 400, hold: 1100, resolve: 1250,
    face: 1600, faceGold: 1800,
    beam: 2500, lift: 2800, cloudIn: 4450, breakT: 4900, heaven: 5000,
    crown0: 5900, crown: 6500, p1: 6700, p2: 7050, p3: 7330, word: 7540, wordHit: 7700,
    out: 9250, dive: 9550, diveGo: 9700, lower: 9950, land: 10850, fade: 12600
  };
  var DUR = STAY ? 3600 : 13100;

  /* ---------------------------------------------------------------- helpers */
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k * k; }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function eback(k, s) { s = s || 1.9; k = k - 1; return 1 + (s + 1) * k * k * k + s * k * k; }
  function hsh(i, j) { var h = Math.sin(i * 127.1 + j * 311.7 + 0.123) * 43758.5453; return h - Math.floor(h); }
  function R(v) { return Math.round(v); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function load(name, src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { IM[name] = i; res(); }; i.onerror = function () { console.error('missing ' + src); res(); }; i.src = src; }); }
  function shake(t, at, amp, len, seed) {
    if (t < at || t > at + len) return [0, 0];
    var k = 1 - (t - at) / len, f = Math.floor((t - at) / 33), A0 = amp * k * k;
    return [R((hsh(f, seed) * 2 - 1) * A0 * 0.5), R((f % 2 ? 1 : -1) * A0 * (0.6 + 0.4 * hsh(f, seed + 9)))];
  }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function silhouette(src, col, grow) {
    var g = grow || 0, w = src.width + 2 * g, h = src.height + 2 * g, c = cv(w, h), x = c.getContext('2d'); x.drawImage(src, g, g);
    var d = x.getImageData(0, 0, w, h), p = d.data, rgb = hex(col), m = new Uint8Array(w * h), i, j;
    for (i = 0; i < w * h; i++) m[i] = p[i * 4 + 3] >= 128 ? 1 : 0;
    for (var s = 0; s < g; s++) { var m2 = m.slice(); for (j = 0; j < h; j++) for (i = 0; i < w; i++) if (!m[j * w + i] && ((i > 0 && m[j * w + i - 1]) || (i < w - 1 && m[j * w + i + 1]) || (j > 0 && m[(j - 1) * w + i]) || (j < h - 1 && m[(j + 1) * w + i]))) m2[j * w + i] = 1; m = m2; }
    for (i = 0; i < w * h; i++) { p[i * 4] = rgb[0]; p[i * 4 + 1] = rgb[1]; p[i * 4 + 2] = rgb[2]; p[i * 4 + 3] = m[i] ? 255 : 0; }
    x.putImageData(d, 0, 0); return c;
  }
  function shineFrames(src, n, col, bw) {
    var out = [], w = src.width, h = src.height, c0 = cv(w, h), g0 = c0.getContext('2d'); g0.drawImage(src, 0, 0);
    var md = g0.getImageData(0, 0, w, h).data, rgb = hex(col);
    for (var f = 0; f < n; f++) {
      var c = cv(w, h), g = c.getContext('2d'), d = g.createImageData(w, h), p = d.data, pos = -h + (w + 2 * h) * f / (n - 1);
      for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var k = j * w + i, u = i + j * 0.7 - pos; if (md[k * 4 + 3] >= 128 && u >= 0 && u < bw) { p[k * 4] = rgb[0]; p[k * 4 + 1] = rgb[1]; p[k * 4 + 2] = rgb[2]; p[k * 4 + 3] = (u < 1 || u >= bw - 1) ? 150 : 255; } }
      g.putImageData(d, 0, 0); out.push(c);
    }
    return out;
  }
  function polyMask(w, h, pts) {
    var c = cv(w, h), g = c.getContext('2d'), d = g.createImageData(w, h), p = d.data;
    for (var j = 0; j < h; j++) {
      var y = j + 0.5, xs = [];
      for (var k = 0; k < pts.length; k++) { var P = pts[k], Q = pts[(k + 1) % pts.length]; if ((P[1] <= y && Q[1] > y) || (Q[1] <= y && P[1] > y)) xs.push(P[0] + (y - P[1]) * (Q[0] - P[0]) / (Q[1] - P[1])); }
      xs.sort(function (u, v) { return u - v; });
      for (var q = 0; q + 1 < xs.length; q += 2) for (var i = Math.ceil(xs[q] - 0.5); i < xs[q + 1] - 0.5; i++) if (i >= 0 && i < w) p[(j * w + i) * 4 + 3] = 255;
    }
    g.putImageData(d, 0, 0); return c;
  }
  function rows(x, cx, cy, rx, ry) { for (var y = -ry; y <= ry; y++) { var w = R(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); if (w > 0) x.fillRect(R(cx - w), R(cy + y), w * 2, 1); } }

  /* ---------------------------------------------------------------- CLOUDS (hard-pixel billows, lit per puff) */
  /* pal = [rim, light, mid, shade, deep]; dir 'top' = lit from above (seen from above), 'bottom' = lit from below (the underside) */
  var FLAT = 1;
  function puff(x, cx, cy, r, pal, dir) {
    for (var y = -r; y <= r; y++) {
      var w = R(r * FLAT * Math.sqrt(Math.max(0, 1 - (y * y) / (r * r)))); if (w <= 0) continue;
      var ty = dir === 'top' ? y + r : r - y, col;
      col = ty < 1.5 ? pal[0] : ty < r * 0.45 ? pal[1] : pal[2];
      x.fillStyle = col; x.fillRect(R(cx - w), R(cy + y), w * 2, 1);
      // the side away from the light: one step darker on the right part (light from the upper left), a soft core shadow low down
      if (ty >= 1.5 && w > 3) { var dk = ty < r * 0.45 ? pal[2] : pal[3]; x.fillStyle = dk; x.fillRect(R(cx + w * 0.35), R(cy + y), R(w * 0.65), 1); }
    }
  }
  /* a wide cloud band, seamless over w (wraps), with billows along one edge and a solid body behind */
  function cloudBand(w, h, seed, pal, dir, edgeY, rMin, rMax, step, bodyCol) {
    var c = cv(w, h), x = c.getContext('2d'), list = [], i, X;
    for (X = 0, i = 0; X < w + rMax; X += step, i++) {
      var r = R(rMin + hsh(i, seed) * (rMax - rMin)), off = R(hsh(i, seed + 3) * 8);
      list.push([X + R(hsh(i, seed + 5) * step * 0.5), dir === 'top' ? edgeY + r * 0.55 + off : edgeY - r * 0.55 - off, r]);
      if (hsh(i, seed + 7) < 0.6) { var r2 = R(r * 0.7); list.push([X + step * 0.5, dir === 'top' ? edgeY + r2 + 6 + off : edgeY - r2 - 6 - off, r2]); }
    }
    // body first
    x.fillStyle = bodyCol; if (dir === 'top') x.fillRect(0, edgeY + rMax, w, h - edgeY - rMax); else x.fillRect(0, 0, w, edgeY - rMax);
    list.sort(function (a, b) { return dir === 'top' ? a[1] - b[1] : b[1] - a[1]; });
    for (var pass = 0; pass < 2; pass++) list.forEach(function (P) { [-w, 0, w].forEach(function (o) { puff(x, P[0] + o, P[1], P[2], pal, dir); }); });
    return c;
  }
  /* a loose cloud island (a few puffs) for the far layers and the lens wisps */
  function island(w, h, seed, pal, n) {
    var c = cv(w, h), x = c.getContext('2d'), list = [];
    for (var i = 0; i < n; i++) { var r = R(4 + hsh(i, seed) * (h * 0.38 - 4)); list.push([R(r + hsh(i, seed + 1) * (w - 2 * r)), R(h - r - 1 - hsh(i, seed + 2) * (h * 0.25)), r]); }
    list.sort(function (a, b) { return a[1] - b[1]; });
    list.forEach(function (P) { puff(x, P[0], P[1], P[2], pal, 'top'); });
    x.fillStyle = pal[3]; x.fillRect(R(w * 0.12), h - 2, R(w * 0.76), 2);
    return c;
  }

  /* ---------------------------------------------------------------- BAKES */
  var SUNX = 160, SUNY = 70;
  function bakeWorld() {
    // the dusk deck (the starter's layers) and the golden deck (shared world art), both 640x360 at 1 art px
    var d = cv(640, 360), g = d.getContext('2d');
    ['sky', 'ship', 'deck', 'us'].forEach(function (n) { var im = S.img('deck-' + n); if (im && im.width) g.drawImage(im, 0, 0); });
    K.dusk = d;
    var gd = cv(640, 360), gg = gd.getContext('2d'); gg.drawImage(IM.golden_sky, 0, 0); gg.drawImage(IM.golden_deck, 0, 0); K.gold = gd;
    // the sky ABOVE each deck picture, up to the cloud underside: hard dithered bands, from the deck sky's own top colour
    function topCol(c) { var p = c.getContext('2d').getImageData(0, 0, 640, 1).data, r = 0, gg2 = 0, b = 0; for (var i = 0; i < 640; i++) { r += p[i * 4]; gg2 += p[i * 4 + 1]; b += p[i * 4 + 2]; } return [r / 640, gg2 / 640, b / 640]; }
    function skyExt(c0, toward, stars) {
      var c = cv(320, 420), x = c.getContext('2d'), n = 10;
      for (var i = 0; i < n; i++) {
        var k = i / (n - 1), col = [0, 1, 2].map(function (q) { return R(c0[q] + (toward[q] - c0[q]) * k); });
        x.fillStyle = 'rgb(' + col + ')'; x.fillRect(0, 420 - (i + 1) * 42, 320, 42);
        if (i) { x.fillStyle = 'rgb(' + col + ')'; for (var X = 0; X < 320; X += 2) { x.fillRect(X + (0), 420 - i * 42, 1, 1); x.fillRect(X + 1, 420 - i * 42 + 2, 1, 1); } }
      }
      if (stars) { x.fillStyle = '#E8D8F0'; for (var s = 0; s < 40; s++) x.fillRect(R(hsh(s, 61) * 320), R(hsh(s, 62) * 360), 1, 1); }
      return c;
    }
    K.duskExt = skyExt(topCol(d), [74, 38, 92], true);
    K.goldExt = skyExt(topCol(gd), [255, 196, 112], false);
    // THE CLOUD UNDERSIDE (seen from below on the way up / down): lit pink-violet from the dusk below, dark inside
    var underD = ['#F4A890', '#D08094', '#9A6090', '#74487E', '#5A3A70'];
    var underG = ['#FFE6A8', '#F8C088', '#E8A47A', '#D08C70', '#BC7A68'];
    FLAT = 1.6;
    K.underD = cloudBand(640, 120, 11, underD, 'bottom', 104, 10, 22, 34, underD[4]);
    K.underG = cloudBand(640, 120, 13, underG, 'bottom', 104, 10, 22, 34, underG[4]);
    FLAT = 1;
    // HEAVEN: the cloud sea (near), the mid bank, the far islands (aerial perspective: further = closer to the sky colour)
    var seaPal = ['#FFF6D8', '#FFE7A8', '#F7C873', '#E09A58', '#C27448'];
    var sea = cv(640, 110), sx2 = sea.getContext('2d'); FLAT = 1.7;
    sx2.drawImage(cloudBand(640, 110, 21, ['#FFF1C2', '#FBDA98', '#F2BE7A', '#E4A464', '#D8945A'], 'top', 4, 5, 9, 12, '#D8945A'), 0, 0);
    sx2.drawImage(cloudBand(640, 110, 23, seaPal, 'top', 14, 9, 15, 22, '#D0844E'), 0, 0);
    sx2.drawImage(cloudBand(640, 110, 27, seaPal, 'top', 34, 16, 26, 40, '#C27448'), 0, 0);
    K.sea = sea; FLAT = 1.5;
    K.mid = cloudBand(640, 60, 31, ['#FFF1C2', '#F6C47E', '#E8A462', '#D48A52', '#C47A4A'], 'top', 8, 6, 12, 26, '#C47A4A');
    FLAT = 1;
    K.far = []; for (var i = 0; i < 5; i++) K.far.push(island(44 + i * 8, 20, 40 + i, ['#FFF1C2', '#EDB070', '#DC9658', '#C87E4C', '#C87E4C'], 6));
    // lens wisps (pass in front at 1.6x): dusk and gold palettes
    K.wispD = []; K.wispG = []; K.wispH = []; K.wispI = [];
    for (i = 0; i < 4; i++) {
      K.wispD.push(island(70, 26, 70 + i, ['#9A6A98', '#7A5284', '#5E3C70', '#46305E', '#382652'], 6));
      K.wispG.push(island(70, 26, 80 + i, ['#FFE0A0', '#F7B878', '#E0905E', '#C0704E', '#A85A48'], 6));
      K.wispH.push(island(80, 30, 90 + i, ['#FFF6D8', '#FFE7A8', '#F7C873', '#E09A58', '#C27448'], 6));
      K.wispI.push(island(90, 30, 100 + i, ['#FFE0B0', '#F4BC98', '#DC9A92', '#B87A8C', '#8A5A84'], 7));
    }
    // the inside of the cloud (the camera passes through it): bands from dark violet (bottom) to lit cream (top), billowy edges
    var ins = cv(320, 300), ix = ins.getContext('2d'), insC = ['#FFE9B0', '#FFDC9A', '#F8C48C', '#EAA486', '#D08A88', '#B07088', '#8A5A84', '#5A3A70'];
    for (i = 0; i < insC.length; i++) { ix.fillStyle = insC[i]; ix.fillRect(0, i * 38, 320, 40); ix.fillStyle = insC[Math.min(insC.length - 1, i + 1)]; for (var q = 0; q < 12; q++) rows(ix, R(hsh(q, i + 100) * 320), i * 38 + 38, 16 + R(hsh(q, i + 200) * 10), 4); }
    K.inside = ins;
    var insG = cv(320, 300), gx = insG.getContext('2d'), insGC = ['#FFE9B0', '#FFE0A0', '#FCD294', '#F6C28A', '#EEB282', '#E4A27C', '#D69274', '#BC7A68'];
    for (i = 0; i < insGC.length; i++) { gx.fillStyle = insGC[i]; gx.fillRect(0, i * 38, 320, 40); gx.fillStyle = insGC[Math.min(insGC.length - 1, i + 1)]; for (q = 0; q < 12; q++) rows(gx, R(hsh(q, i + 300) * 320), i * 38 + 38, 16 + R(hsh(q, i + 400) * 10), 4); }
    K.insideG = insG;
  }
  function bakeSun() {
    // THE SUNBURST = the sun's own rays: 20 wedges in two hue-shifted gold ramps, hard radial bands (a08), centred on the sun disc.
    var L = ['#FFE58A', '#FFD23C', '#F7B52C', '#E8921E', '#CC7018', '#A24E14'].map(hex);
    var D = ['#FFD23C', '#F4B030', '#E49624', '#CA7A1C', '#A85A16', '#843E12'].map(hex);
    K.sun = []; K.sunP = [];
    var SW = AW + 24, SH = AH + 60, M = 12;   // margin: shakes and the settling camera never show an edge
    for (var f = 0; f < 72; f++) {
      var bands = f < 36 ? [46, 62, 84, 112, 150, 999] : [50, 70, 96, 128, 170, 999];
      var c = cv(SW, SH), g = c.getContext('2d'), d = g.createImageData(SW, SH), p = d.data;
      for (var j = 0; j < SH; j++) for (var i = 0; i < SW; i++) {
        var dx = i - M - SUNX + 0.5, dy = j - M - SUNY + 0.5, r = Math.sqrt(dx * dx + dy * dy);
        var ang = (Math.atan2(dy, dx) * 180 / Math.PI + 360 + f % 36) % 36, w = ang < 18 ? 0 : 1, bi = 0; while (r > bands[bi]) bi++;
        var col = (w ? D : L)[bi], k = (j * SW + i) * 4; p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255;
      }
      g.putImageData(d, 0, 0); (f < 36 ? K.sun : K.sunP).push(c);
    }
    // the sun disc: stepped rings, cream core (never pure white)
    var sd = cv(110, 110), sx = sd.getContext('2d');
    [[50, '#FFD23C', 0.5], [44, '#FFE58A', 1], [39, '#FFF1C2', 1], [32, '#FFF8E0', 1]].forEach(function (q) { sx.globalAlpha = q[2]; sx.fillStyle = q[1]; rows(sx, 55, 55, q[0], q[0]); });
    K.sunDisc = sd;
  }
  function bakeChest() {
    K.epic = IM.epic; K.body = IM.leg_body; K.crowned = IM.leg_crowned; K.crown = IM.crown;
    K.epicHalo1 = silhouette(IM.epic, '#B060FF', 2); K.epicHalo2 = silhouette(IM.epic, '#5A1E9A', 4);
    K.legHalo = [silhouette(IM.leg_crowned, '#FFF1C2', 2), silhouette(IM.leg_crowned, '#FFE58A', 5), silhouette(IM.leg_crowned, '#FFD23C', 9)];
    K.legHaloB = [silhouette(IM.leg_body, '#FFF1C2', 2), silhouette(IM.leg_body, '#FFE58A', 5), silhouette(IM.leg_body, '#FFD23C', 9)];
    K.silDark = silhouette(IM.leg_body, '#2A1206', 0); K.silCream = silhouette(IM.leg_body, '#FFF1C2', 0); K.silGold = silhouette(IM.leg_body, '#FFD23C', 0);
    K.silEpicGold = silhouette(IM.epic, '#FFE58A', 0);
    K.glint = shineFrames(IM.leg_crowned, 14, '#FFF6D0', 3);
    K.crownGlow = silhouette(IM.crown, '#FFF1C2', 1); K.crownDark = silhouette(IM.crown, '#7A3A10', 0);
    // the stay twin: the exhale puff (grey-violet)
    K.epicGrey = silhouette(IM.epic, '#8A7A9A', 1);
  }
  function impact(field, ray, chest, foot, nr, wdeg) {
    var c = cv(AW, AH), g = c.getContext('2d'), d = g.createImageData(AW, AH), p = d.data, F = hex(field), Rr = hex(ray), cy = foot - 36;
    for (var j = 0; j < AH; j++) for (var i = 0; i < AW; i++) {
      var dx = i - CX, dy = j - cy, ang = (Math.atan2(dy, dx) * 180 / Math.PI + 360) % (360 / nr), r = Math.sqrt(dx * dx + dy * dy);
      var on = ang < wdeg * Math.min(1, 40 / Math.max(r, 1) + 0.35) && r > 30, col = on ? Rr : F, k = (j * AW + i) * 4;
      p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255;
    }
    g.putImageData(d, 0, 0); g.drawImage(chest, CX - chest.width / 2, foot - chest.height); return c;
  }
  function bakeImpacts() {
    K.brkA = impact('#FFD23C', '#B8661A', K.silDark, 150, 14, 9);   // the break out of the cloud
    K.brkB = impact('#2A1206', '#E8921E', K.silCream, 150, 14, 4);
    K.landA = impact('#FFD23C', '#B8661A', silhouette(IM.leg_crowned, '#2A1206', 0), 158, 16, 7);
  }
  function bakeWord() {
    function make(sy) {
      var px = 39, w = 220, h = 64, c = cv(w, h), g = c.getContext('2d');
      g.font = px + "px 'Jersey 25'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
      g.save(); g.translate(w / 2, h / 2); g.scale(1, sy); g.fillText('LEGENDARY', 0, 1); g.restore();
      var d = g.getImageData(0, 0, w, h), p = d.data, m = new Uint8Array(w * h), i, j, top = h, bot = 0;
      for (i = 0; i < w * h; i++) { m[i] = p[i * 4 + 3] >= 110 ? 1 : 0; if (m[i]) { j = Math.floor(i / w); top = Math.min(top, j); bot = Math.max(bot, j); } }
      var ramp = ['#FFF6C8', '#FFE77A', '#FFD23C', '#FFD23C', '#F4AE26', '#DA8418'].map(hex), dark = hex('#2A0E06'), mid = hex('#8A3E0E');
      var out = g.createImageData(w, h), o = out.data;
      function put(k, col) { o[k * 4] = col[0]; o[k * 4 + 1] = col[1]; o[k * 4 + 2] = col[2]; o[k * 4 + 3] = 255; }
      function Mm(x, y) { return x >= 0 && y >= 0 && x < w && y < h && m[y * w + x]; }
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) {
        var k = j * w + i;
        if (m[k]) { var f = (j - top) / Math.max(1, bot - top), col = ramp[Math.min(5, Math.floor(f * 6))]; if (!Mm(i, j + 1) || !Mm(i + 1, j + 1)) col = mid; else if (!Mm(i, j - 1)) col = ramp[0]; put(k, col); }
        else for (var dy = -2; dy <= 3; dy++) for (var dx = -2; dx <= 2; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && Mm(i + dx, j + dy)) { put(k, dark); dy = 9; break; }
      }
      g.clearRect(0, 0, w, h); g.putImageData(out, 0, 0); return c;
    }
    K.word = make(1); K.wordSq = make(0.84); K.wordShine = shineFrames(K.word, 12, '#FFFBE6', 4); K.wordGlow = silhouette(K.word, '#FFE58A', 2);
  }
  function bakeFace() {
    var c = cv(AW, AH), g = c.getContext('2d'), d = g.createImageData(AW, AH), p = d.data, lc = cv(AW, AH), lg = lc.getContext('2d'), ld = lg.createImageData(AW, AH), lp = ld.data;
    var bands = ['#1C0E2A', '#26123A', '#321848', '#3E1E52'].map(hex), line = hex('#120820');
    for (var j = 0; j < AH; j++) for (var i = 0; i < AW; i++) {
      var col = bands[Math.min(3, Math.floor(j / AH * 4))], dx = i - 160, dy = j - 92, r = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx);
      var lw = (Math.sin(an * 23) + Math.sin(an * 37 + 1.3)) > 1.35 && r > 70; if (lw) col = line;
      var k = (j * AW + i) * 4; p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255;
      // the last breath: the focus lines catch the light, and the ones ABOVE him are brightest (the light is about to come from above)
      var c2 = lw ? (j < 80 ? hex('#FFF1C2') : j < 120 ? hex('#FFD23C') : hex('#E8921E')) : col; lp[k] = c2[0]; lp[k + 1] = c2[1]; lp[k + 2] = c2[2]; lp[k + 3] = 255;
    }
    g.putImageData(d, 0, 0); K.faceBg = c; lg.putImageData(ld, 0, 0); K.faceBgLit = lc;
    var u = cv(AW, 90), ug = u.getContext('2d');
    [['#FFE58A', 0.85, 0], ['#FFD23C', 0.62, 22], ['#F7B52C', 0.4, 44], ['#C86A16', 0.22, 66]].forEach(function (q) { ug.globalAlpha = q[1]; ug.fillStyle = q[0]; ug.fillRect(0, 90 - q[2] - 22, AW, 22); });
    K.upLight = u;
    var dimc = cv(96, 112), dg = dimc.getContext('2d'); dg.drawImage(IM.busts_captain, 96, 0, 96, 112, 0, 0, 96, 112);
    dg.globalCompositeOperation = 'source-atop'; dg.globalAlpha = 0.42; dg.fillStyle = '#2A1240'; dg.fillRect(0, 0, 96, 112); K.capDim = dimc;
    var litc = cv(96, 112), lg2 = litc.getContext('2d'); lg2.drawImage(IM.busts_captain, 0, 112, 96, 112, 0, 0, 96, 112);
    lg2.globalCompositeOperation = 'source-atop'; [[0.22, 70], [0.14, 50]].forEach(function (q) { lg2.globalAlpha = q[0]; lg2.fillStyle = '#FFD23C'; lg2.fillRect(0, q[1], 96, 112 - q[1]); }); K.capLit = litc;
  }
  /* THE COMIC PAGE: three panels around the chest. frames = [[row, col], ...]: the bust's motion (arrival look, then the emotion) */
  var PANELS = [
    { who: 'captain', frames: [[1, 0], [1, 1]], from: -1, pts: [[4, 34], [110, 26], [104, 168], [8, 174]], bx: 0, top: 30 },
    { who: 'brakka', frames: [[1, 0], [1, 1]], from: 1, pts: [[210, 22], [316, 28], [312, 96], [214, 92]], bx: 2, top: -8 },
    { who: 'wren', frames: [[1, 0], [1, 2]], from: 1, pts: [[214, 100], [316, 104], [318, 174], [206, 170]], bx: 0, top: -12 }
  ];
  function bakePanels() {
    PANELS.forEach(function (P, idx) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      P.pts.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
      x0 -= 3; y0 -= 3; x1 += 3; y1 += 3; P.x = x0; P.y = y0; P.w = x1 - x0; P.h = y1 - y0;
      var loc = P.pts.map(function (q) { return [q[0] - x0, q[1] - y0]; });
      var inner = loc.map(function (q) { return [q[0] + (q[0] < P.w / 2 ? 3 : -3), q[1] + (q[1] < P.h / 2 ? 3 : -3)]; });
      var mIn = polyMask(P.w, P.h, inner), key = silhouette(mIn, '#FFF1C2', 1), brd = silhouette(mIn, '#1A0A06', 3);
      var bc = cv(P.w, P.h), bg = bc.getContext('2d'); bg.drawImage(brd, -3, -3); bg.drawImage(key, -1, -1); bg.globalCompositeOperation = 'destination-out'; bg.drawImage(mIn, 0, 0); P.border = bc;
      P.fills = [];
      for (var vv = 0; vv < 3; vv++) {
        var fc = cv(P.w, P.h), fg = fc.getContext('2d'), d = fg.createImageData(P.w, P.h), p = d.data, fcx = P.w / 2, fcy = P.h * 0.45;
        var base = ['#FFE07A', '#FFD23C', '#F7B52C', '#E8921E'].map(hex), dot = hex('#C86A16'), ln = hex('#FFF4C8');
        for (var j = 0; j < P.h; j++) for (var i = 0; i < P.w; i++) {
          var dx = i - fcx, dy = j - fcy, r = Math.sqrt(dx * dx + dy * dy) / Math.max(P.w, P.h), an = Math.atan2(dy, dx), col = base[Math.min(3, Math.floor(r * 5))];
          var ci = i % 4, cj = j % 4, rad = r * 3.2; if ((ci - 1.5) * (ci - 1.5) + (cj - 1.5) * (cj - 1.5) < rad * rad && r > 0.22) col = dot;
          if (Math.sin(an * 19 + idx + vv * 2.1) > 0.93 && r > 0.18 + 0.05 * vv) col = ln;
          var k = (j * P.w + i) * 4; p[k] = col[0]; p[k + 1] = col[1]; p[k + 2] = col[2]; p[k + 3] = 255;
        }
        fg.putImageData(d, 0, 0); P.fills.push(fc);
      }
      P.mask = mIn; P.cnv = cv(P.w, P.h);
    });
  }
  /* the crew as baked frames (PEOPLE stage figures, 1 art px = 1 art px of our shot) */
  var FIG = {};
  function fig(h, anim, tick, flip) {
    var key = h.id + anim + tick + (flip ? 'f' : ''); if (FIG[key]) return FIG[key];
    var c = cv(100, 90); PP.draw(c.getContext('2d'), h, 50, 84, { size: 'stage', anim: anim, tick: tick, flip: flip, k: 1 }); FIG[key] = c; return c;
  }

  /* ---------------------------------------------------------------- PARTICLES */
  var MOTES = []; (function () { for (var i = 0; i < 34; i++) MOTES.push({ a: hsh(i, 1) * Math.PI * 2, r: 110 + hsh(i, 2) * 70, t0: T.charge + hsh(i, 3) * 600, sz: hsh(i, 4) < 0.3 ? 2 : 1 }); })();
  var G = 330;
  function mkCoins(t0, spanMs, nBurst, nRain, burstY, seed) {
    var L = [], i;
    for (i = 0; i < nBurst; i++) { var an = -Math.PI / 2 + (hsh(i, seed) - 0.5) * 2.6, sp = 120 + hsh(i, seed + 1) * 100; L.push({ t0: t0, x: CX + (hsh(i, seed + 2) - 0.5) * 30, y: burstY, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp - 40, ph: i }); }
    for (i = 0; i < nRain; i++) L.push({ t0: t0 + 150 + hsh(i, seed + 3) * spanMs, x: 8 + hsh(i, seed + 4) * (AW - 16), y: -12, vx: (hsh(i, seed + 5) - 0.5) * 24, vy: 15 + hsh(i, seed + 6) * 40, ph: i * 3 });
    return L;
  }
  var COINS_H = mkCoins(T.heaven + 120, 3600, 18, 50, 100, 11);
  function coinsDraw(c, t, L, tStop, avoid) {
    for (var i = 0; i < L.length; i++) {
      var C = L[i]; if (C.t0 > tStop) continue; var s = (t - C.t0) / 1000; if (s < 0) continue;
      var x = C.x + C.vx * s, y = C.y + C.vy * s + 0.5 * G * s * s; if (y > AH + 12) continue;
      if (avoid && Math.abs(x - CX) < 26 && y < 100) continue;      // keep the crown's column clear (a08's clutter)
      c.drawImage(IM.coins, (Math.floor((t - C.t0) / 70 + C.ph) % 4) * 9, 0, 9, 9, R(x - 4), R(y - 4), 9, 9);
    }
  }
  var PILE = []; (function () { for (var i = 0; i < 16; i++) { var side = i % 2 ? 1 : -1; PILE.push({ x: CX + side * (44 + hsh(i, 31) * 56), y: 160 + R(hsh(i, 32) * 10), f: hsh(i, 33) < 0.6 ? 0 : (hsh(i, 34) < 0.5 ? 1 : 2), d: hsh(i, 35) * 300 }); } })();
  function star(c, x, y, size) { c.drawImage(IM.stars, size * 15, 0, 15, 15, R(x - 7), R(y - 7), 15, 15); }
  function chestAt(c, im, foot, dx) { c.drawImage(im, R(CX - im.width / 2 + (dx || 0)), R(foot - im.height)); }

  /* ---------------------------------------------------------------- THE LOWER WORLD (deck + sky + cloud underside), one camera */
  // world y: the deck picture spans 0..360 (window x 160..480); the sky extension above it; the cloud underside's lumpy edge at UND
  var UND = -70, WX = 160;
  function lowerWorld(c, camY, golden, ox) {
    var deck = golden ? K.gold : K.dusk, ext = golden ? K.goldExt : K.duskExt;
    c.drawImage(deck, WX - ox, camY, AW, AH, 0, 0, AW, AH);
    if (camY < 0) c.drawImage(ext, 0, R(-camY - 420));
    return R(UND - camY);
  }
  /* the cloud underside + the cloud's inside above it: drawn IN FRONT of the chest (the chest goes into the cloud) */
  function underside(c, camY, golden, ox) {
    var und = golden ? K.underG : K.underD, ins = golden ? K.insideG : K.inside, uy = R(UND - camY);
    if (uy < -10) return uy;
    c.drawImage(und, -R(golden ? 60 : 0) - ox, uy - 104);
    var iy = uy - 104 - 300; if (iy + 300 > 0) c.drawImage(ins, 0, iy);
    if (iy > 0) { c.fillStyle = golden ? '#FFE9B0' : '#FFE9B0'; c.fillRect(0, 0, AW, iy); }
    return uy;
  }
  function crewDraw(c, t, camY, mode, ox) {
    // feet on the deck plank row y 306 (world); window y = 306 - camY
    var y = 306 - camY, i;
    var POS = [[-92, false], [-130, false], [92, true], [130, true]];
    for (i = 0; i < CREW.length; i++) {
      var h = CREW[i], anim = 'idle', tick = Math.floor(t / 100) + i * 3;
      if (mode === 'up') { anim = 'victory'; tick = 2; }
      if (mode === 'cheer') { anim = (t < T.land + 120 + i * 40) ? 'jump' : 'victory'; tick = Math.floor((t - T.land) / 120) + i; }
      var dy = 0; if (mode === 'cheer' && t >= T.land + 120 + i * 40) dy = (Math.floor((t - T.land) / 180) + i) % 2 ? -2 : 0;
      if (mode === 'cheer' && t < T.land + 120 + i * 40 && t > T.land) dy = -6;
      var f = fig(h, anim, tick, POS[i][1]);
      c.drawImage(f, R(CX + POS[i][0] - 50 + ox), R(y - 84 + dy));
    }
  }

  /* ---------------------------------------------------------------- SHOTS */
  function shotDeckEpic(c, t) {
    var tr = 0;
    if (t > T.charge && t < T.resolve) { var k = seg(t, T.charge, T.hold); tr = (Math.floor(t / 33) % 2 ? 1 : -1) * (k > 0.66 ? 2 : k > 0.25 ? 1 : 0); }
    if (t >= T.hold && t < T.resolve) tr = (Math.floor(t / 33) % 2 ? 1 : -1);
    var sh = add(add(shake(t, T.resolve, 3, 300, 7), shake(t, T.resolve + 110, 2, 200, 8)), shake(t, T.resolve + 220, 2, 160, 9));
    var ox = sh[0], oy = sh[1];
    lowerWorld(c, 142 - oy, false, ox);
    var bob = t < T.charge ? R(Math.sin(t / 1200 * Math.PI * 2) * 2) : 0, foot = 146 + bob;
    if (t > T.charge + 300 && t < T.resolve) foot += 1;
    if (STAY && t >= T.resolve) foot = 147 + (t < T.resolve + 300 ? 1 : 0);   // the exhale: it sinks a pixel, then rests
    c.fillStyle = 'rgba(20,6,30,0.45)'; c.fillRect(CX - 26 + ox, 158 + oy, 52, 1); c.fillRect(CX - 23 + ox, 159 + oy, 46, 1);
    crewDraw(c, t, 142 - oy, 'idle', ox);
    var hb = Math.floor(t / 300) % 2;
    c.globalAlpha = 0.55; chestAt(c, K.epicHalo2, foot + 4 + oy, tr + ox); c.globalAlpha = hb ? 0.9 : 0.6; chestAt(c, K.epicHalo1, foot + 2 + oy, tr + ox); c.globalAlpha = 1;
    chestAt(c, K.epic, foot + oy, tr + ox);
    var lockX = CX - 1 + tr + ox, lockY = foot + oy - 31;
    for (var i = 0; i < MOTES.length; i++) {
      var M = MOTES[i], tt = Math.min(t, T.hold); if (t < M.t0 || t > T.resolve + 60) continue;
      var k2 = seg(tt, M.t0, M.t0 + 700); if (t > T.resolve) k2 = 1; if (k2 >= 1 && t <= T.resolve) continue;
      var e = ei(k2), r = M.r * (1 - e), x = lockX + Math.cos(M.a) * r, y = lockY + Math.sin(M.a) * r * 0.62;
      var e2 = ei(Math.max(0, k2 - 0.1)), r2 = M.r * (1 - e2);
      c.fillStyle = '#8A5ACF'; c.fillRect(R(lockX + Math.cos(M.a) * r2), R(lockY + Math.sin(M.a) * r2 * 0.62), 1, 1);
      c.fillStyle = '#F4ECFF'; if (M.sz === 2) { c.fillRect(R(x) - 1, R(y), 3, 1); c.fillRect(R(x), R(y) - 1, 1, 3); } else c.fillRect(R(x), R(y), 1, 1);
    }
    [T.charge + 60, T.charge + 380, T.charge + 590].forEach(function (pt) { if (t >= pt && t < pt + 90) { c.fillStyle = '#F0DCFF'; c.fillRect(lockX - 4, lockY - 2, 3, 1); c.fillRect(lockX - 3, lockY - 3, 1, 3); } });
    if (t >= T.resolve && !STAY) {
      var st = t < T.resolve + 110 ? 1 : t < T.resolve + 220 ? 2 : 3;
      if (t < T.resolve + 66) { c.fillStyle = '#FFF1C2'; c.fillRect(lockX - 5, lockY, 11, 1); c.fillRect(lockX, lockY - 5, 1, 11); }
      chestAt(c, IM['crack' + st], foot + oy, tr + ox);
      if (st === 3) { var lk = seg(t, T.resolve + 220, T.face); c.fillStyle = 'rgba(255,226,122,' + (0.35 + 0.4 * lk) + ')'; [-22, -8, 9, 24].forEach(function (dx, q) { var hh = R(8 + lk * (40 + q * 9)); c.fillRect(CX + dx + ox, foot + oy - 64 - hh, 2, hh); }); }
    }
    if (STAY && t >= T.resolve) {   // THE EXHALE: grey-violet wax breath puffs out sideways, the halo dims, nothing gold
      var xk = seg(t, T.resolve, T.resolve + 700);
      if (xk < 1) for (var q = 0; q < 12; q++) { var side = q % 2 ? 1 : -1, dist = 20 + eo(xk) * (30 + q * 3); c.fillStyle = xk < 0.5 ? '#B8AAC8' : '#7A6A8A'; c.fillRect(R(CX + side * dist + ox), R(lockY + 6 - xk * 10 + (q % 3) * 3), xk < 0.6 ? 3 : 2, 2); }
    }
  }
  function shotFace(c, t) {
    c.drawImage(t > T.beam - 230 ? K.faceBgLit : K.faceBg, 0, 0);
    var k = seg(t, T.faceGold, T.faceGold + 450), jit = t > T.beam - 300 ? (Math.floor(t / 33) % 2) : 0, push = Math.min(3, Math.floor((t - T.face) / 260));
    var bx = 160 - 48 + jit, by = 58 - push;
    if (t >= T.faceGold - 120) { var lh = R(90 * eo(seg(t, T.faceGold - 120, T.faceGold + 500))); c.drawImage(K.upLight, 0, 90 - lh, AW, lh, 0, AH - lh, AW, lh); }
    // the match-cut: in the last 220 ms a shaft of light falls on him from ABOVE (the next shot opens on the same shaft)
    if (t >= T.beam - 220) { var bk2 = seg(t, T.beam - 220, T.beam - 120); beam(c, CX, 12, R(12 + (by + 30 - 12) * eo(bk2)), t, 0); }
    c.drawImage(K.capDim, bx, by);
    if (k > 0) { var cut = R(112 * (1 - eo(k))); if (cut < 112) c.drawImage(K.capLit, 0, cut, 96, 112 - cut, bx, by + cut, 96, 112 - cut); }
    if (k > 0 && k < 0.85) { c.fillStyle = '#FFF1C2'; c.fillRect(bx + 10, by + R(112 * (1 - eo(k))), 76, 1); }
    for (var i = 0; i < 16; i++) {
      var t0 = T.faceGold + hsh(i, 41) * 600; if (t < t0) continue; var s = (t - t0) / 1000, x = 20 + hsh(i, 42) * 280, y = AH + 4 - s * (70 + hsh(i, 43) * 80); if (y < -4) continue;
      c.fillStyle = (Math.floor(t / 66) + i) % 3 ? '#FFD23C' : '#FFF1C2'; var z = i % 3 === 0 ? 2 : 1; c.fillRect(R(x), R(y), z, z);
    }
    c.fillStyle = '#05030A'; c.fillRect(0, 0, AW, 12); c.fillRect(0, AH - 12, AW, 12);
  }
  /* the climb: where is the chest (world foot y) and the camera (world y of the frame's top) */
  function climbFoot(t) {
    if (t < T.lift) return 300 - 12;
    var a = seg(t, T.lift, T.lift + 260); if (t < T.lift + 260) return 288 - R(14 * eback(a, 2.2));
    var k = seg(t, T.lift + 260, T.breakT); return 274 - (274 + 190) * (k * k * (1.6 - 0.6 * k));   // accelerates into the cloud
  }
  function climbCam(t) { var f = climbFoot(Math.max(T.lift, t - 90)); return Math.min(142, f - 138); }
  function beam(c, x, top, bot, t, ox) {
    if (bot <= top) return; var w = [15, 9, 4], a = [0.2, 0.42, 0.9], col = ['#FFD23C', '#FFE58A', '#FFF1C2'];
    var wob = Math.floor(t / 66) % 2;
    for (var i = 0; i < 3; i++) { c.globalAlpha = a[i]; c.fillStyle = col[i]; c.fillRect(R(x - w[i] - (i === 0 ? wob : 0) + ox), R(top), (w[i] + (i === 0 ? wob : 0)) * 2, R(bot - top)); }
    c.globalAlpha = 1;
    for (var m = 0; m < 14; m++) { var per = 500 + hsh(m, 71) * 400, ph = ((t + hsh(m, 72) * per) % per) / per, y = bot - ph * (bot - top), xx = x + (hsh(m, 73) - 0.5) * 24; c.fillStyle = m % 3 ? '#FFF1C2' : '#FFD23C'; c.fillRect(R(xx + ox), R(y), 1, 2); }
  }
  function shotClimb(c, t) {
    var sh = add(shake(t, T.beam + 66, 4, 400, 21), shake(t, T.lift, 2, 260, 22)), ox = sh[0];
    var foot = climbFoot(t), cam = climbCam(t) - sh[1];
    var uy = lowerWorld(c, cam, false, ox);
    var crewMode = t < T.beam + 200 ? 'idle' : 'up';
    crewDraw(c, t, cam, crewMode, ox);
    // the beam: slams down from above in 2 frames, then holds while it hauls the chest up
    var sf = foot - cam, bk = 1;
    beam(c, CX, Math.max(uy - 20, -2), R(Math.max(uy - 20, -2) + (sf - 30 - Math.max(uy - 20, -2)) * bk), t, ox);
    var im = t < T.beam + 66 ? K.epic : K.body, halos = K.legHaloB;
    if (t >= T.beam + 66) { var pulse = Math.floor(t / 180) % 3; chestAt(c, halos[2], sf + 8, ox); if (pulse) chestAt(c, halos[1], sf + 5, ox); chestAt(c, halos[0], sf + 2, ox); }
    else { chestAt(c, K.epicHalo1, sf + 2, ox); }
    chestAt(c, im, sf, ox);
    if (t >= T.beam + 33 && t < T.beam + 100) chestAt(c, K.silEpicGold, sf, ox);          // the skin step happens under one gold frame
    // light leaks: gold sparks falling off the chest as it rises
    if (t > T.lift) for (var s2 = 0; s2 < 12; s2++) { var per = 420, ph = ((t + s2 * 37) % per) / per, x = CX + (hsh(s2, 81) - 0.5) * 60, y = sf - 10 + ph * 50; c.fillStyle = ph < 0.5 ? '#FFE58A' : '#E8921E'; c.fillRect(R(x + ox), R(y), 1, 1); }
    // lens wisps rushing DOWN past the camera (1.6x parallax) once we are in the sky
    if (cam < -20) for (var w = 0; w < 6; w++) { var wy = R((-w * 60 - 60 - cam) * 1.6) - 200; if (wy < -40 || wy > AH + 10) continue; var wx = w % 2 ? R(-30 + hsh(w, 91) * 50) : R(220 + hsh(w, 91) * 60); c.drawImage(K.wispD[w % 4], wx, wy - 20); }
    // the cloud underside and the cloud's inside, IN FRONT of the chest; where the chest is inside it, it glows through as gold
    underside(c, cam, false, ox);
    if (uy > -4 && uy < AH + 30) { c.fillStyle = '#FFE58A'; rows(c, CX + ox, uy - 6, 22, 6); c.fillStyle = '#FFF1C2'; rows(c, CX + ox, uy - 6, 12, 4); }
    if (sf - 74 < uy) {
      var ik = seg(t, T.cloudIn, T.breakT);
      c.save(); c.beginPath(); c.rect(0, 0, AW, Math.max(0, uy - 2)); c.clip();
      c.restore(); chestAt(c, halos[1], sf + 5, ox); chestAt(c, halos[0], sf + 2, ox); chestAt(c, K.body, sf, ox);
      // billows rushing down past the lens inside the cloud (some cross the chest's corners)
      for (var b2 = 0; b2 < 6; b2++) { var by2 = R(((t - T.cloudIn) * (0.3 + (b2 % 3) * 0.12) + b2 * 52) % 300) - 60; if (by2 > uy - 20) continue; c.drawImage(K.wispI[b2 % 4], R((b2 % 2 ? 180 : -40) + hsh(b2, 97) * 110), by2); }
    }
  }
  /* heaven: its own frame of reference; the camera is still rising (the cloud sea sinks) and settles */
  function heavenLayers(c, t, camH, ox, beatPulse) {
    var f = Math.floor(Math.max(0, t - T.heaven) / 90) % 36, sun = (beatPulse ? K.sunP : K.sun)[f];
    var sy = R(camH * 0.3);
    c.drawImage(sun, -12 + Math.max(-10, Math.min(10, ox)), -12 + Math.min(40, sy));
    c.drawImage(K.sunDisc, SUNX - 55 + R(ox * 0.3), SUNY - 55 + sy);
    // a slow halo ring of dashes around the sun (it turns)
    var ring = 58, n = 28, rot = t / 2600;
    for (var i = 0; i < n; i++) { if (i % 2) continue; var an = i / n * Math.PI * 2 + rot, x = SUNX + Math.cos(an) * ring, y = SUNY + sy + Math.sin(an) * ring; c.fillStyle = '#FFF1C2'; c.fillRect(R(x), R(y), 2, 2); }
    // the far islands (0.35), the mid bank (0.6), drifting sideways at their own speeds
    var drift = t / 1000;
    for (i = 0; i < 7; i++) { var isl = K.far[i % 5], xx = ((i * 61 + drift * 2 * (1 + i % 2)) % 380) - 40, yy = 108 + (i % 3) * 5 + R(camH * 0.35); c.drawImage(isl, R(xx), yy - isl.height); }
    for (i = 0; i < 7; i++) { var bx = R(((drift * 9 + i * 13 + (i % 3) * 7) % 420) - 50), by = R(96 - (i % 4) * 4 - (i > 3 ? 6 : 0) + camH * 0.45), flap = (Math.floor(t / 160) + i) % 2; c.fillStyle = '#B8661A'; if (flap) { c.fillRect(bx - 2, by, 2, 1); c.fillRect(bx + 1, by, 2, 1); c.fillRect(bx, by + 1, 1, 1); } else { c.fillRect(bx - 2, by + 1, 2, 1); c.fillRect(bx + 1, by + 1, 2, 1); c.fillRect(bx, by, 1, 1); } }
    var mx = -R((drift * 4) % 640); c.drawImage(K.mid, mx, 114 + R(camH * 0.6)); c.drawImage(K.mid, mx + 640, 114 + R(camH * 0.6));
  }
  function heavenSea(c, t, camH) { var sx = -R((t / 1000 * 7) % 640) - 100; var y = 136 + R(camH); c.drawImage(K.sea, sx, y); c.drawImage(K.sea, sx + 640, y); if (y + 110 < AH) { c.save(); c.translate(0, y + 110 + 300); c.scale(1, -1); c.drawImage(K.insideG, 0, 0); c.restore(); if (y + 410 < AH) { c.fillStyle = '#FFE9B0'; c.fillRect(0, y + 410, AW, AH - y - 410); } } return y + 8; }
  var BEATS = [T.crown, T.p1 + 170, T.p2 + 170, T.p3 + 170, T.wordHit];
  function shotHeaven(c, t) {
    var beat = false; for (var i = 0; i < BEATS.length; i++) if (t >= BEATS[i] && t < BEATS[i] + 100) beat = true;
    var stopped = (t >= T.crown && t < T.crown + 100), ts = stopped ? T.crown : (t >= T.crown + 100 ? t - 100 : t);
    var sh = add(add(shake(t, T.heaven, 6, 650, 1), shake(t, T.crown + 100, 3, 260, 2)), shake(t, T.wordHit, 4, 380, 3));
    [T.p1, T.p2, T.p3].forEach(function (pt, q) { sh = add(sh, shake(t, pt + 170, 2, 150, 4 + q)); });
    var ox = sh[0], oy = sh[1];
    // the camera keeps rising out of the cloud and settles; during the dive it falls back down
    var camH = -R(46 * (1 - eo(seg(t, T.heaven, T.heaven + 900))));
    var diveK = seg(t, T.diveGo, T.lower);
    if (t >= T.diveGo) camH = -R(Math.pow(diveK, 1.8) * 330);
    camH += oy;
    heavenLayers(c, ts, camH, ox, beat);
    // the chest: bursts up out of the sea, overshoots, settles, hovers; then the dive
    var rise = seg(t, T.heaven, T.heaven + 360), fH = R(196 - 74 * eo(rise));
    if (t >= T.heaven + 360) fH = R(122 + 18 * eio(seg(t, T.heaven + 360, T.heaven + 900)));
    if (t >= T.heaven + 900) fH = 140 + R(Math.sin((t - T.heaven - 900) / 900 * Math.PI * 2) * 2);
    if (t >= T.dive) fH -= R(8 * eo(seg(t, T.dive, T.diveGo)));
    if (t >= T.diveGo) fH = R(132 + 6 * eo(diveK));
    fH += oy;
    var crowned = ts >= T.crown, im = crowned ? K.crowned : K.body, halos = crowned ? K.legHalo : K.legHaloB, pulse = Math.floor(ts / 180) % 3;
    var seaY = heavenSea(c, t, camH);
    var under = fH > seaY + 6 && t < T.diveGo;           // still inside the cloud sea: the sea is drawn OVER the chest's lower part
    if (under) { chestAt(c, halos[2], fH + 8, ox); chestAt(c, halos[0], fH + 2, ox); chestAt(c, im, fH, ox); heavenSea(c, t, camH); }
    else { chestAt(c, halos[2], fH + 8, ox); if (pulse) chestAt(c, halos[1], fH + 5, ox); chestAt(c, halos[0], fH + 2, ox); chestAt(c, im, fH, ox); }
    if (crowned && t < T.diveGo) { var gp = (ts - T.crown - 100) % 1300; if (gp >= 0 && gp < 14 * 40) chestAt(c, K.glint[Math.floor(gp / 40)], fH, ox); }
    // the burst out of the sea: cloud chunks fly up and out, and fall back
    if (t < T.heaven + 700) {
      var bk = seg(t, T.heaven, T.heaven + 700);
      for (var p = 0; p < 16; p++) { var an = -Math.PI / 2 + (hsh(p, 51) - 0.5) * 2.4, sp = 70 + hsh(p, 52) * 90, s = bk * 0.7, x = CX + Math.cos(an) * sp * s * 1.4, y = seaY + Math.sin(an) * sp * s + 0.5 * 260 * s * s; var r = R((5 + hsh(p, 53) * 5) * (1 - bk * 0.7)); if (r < 1) continue; c.fillStyle = '#FFF6D8'; rows(c, R(x + ox), R(y), r, r); c.fillStyle = '#F7C873'; c.fillRect(R(x + ox - r + 1), R(y + r - 1), r * 2 - 2, 1); }
    }
    // the crown is born IN THE SUN: a dark glint at the sun's core, it lights, floats down, hovers, drops onto the beat
    if (t >= T.crown0 && t < T.crown) {
      var k0 = seg(t, T.crown0, T.crown0 + 260), k1 = eo(seg(t, T.crown0 + 260, T.crown - 140)), k2 = ei(seg(t, T.crown - 140, T.crown));
      var lidY = fH - 56, startY = SUNY + 12 + R(camH * 0.3), cyy = R(startY + (lidY - 14 - startY) * k1 + 14 * k2);
      if (k0 < 1) { var gl = R(2 + 10 * k0); c.fillStyle = '#FFF8E0'; c.fillRect(CX - gl + ox, startY - 12, gl * 2, 1); c.fillRect(CX + ox, startY - 12 - gl, 1, gl * 2); }
      c.drawImage(K.crownGlow, R(CX - K.crownGlow.width / 2 + ox), cyy - K.crownGlow.height + 1);
      chestAt(c, k0 < 1 ? K.crownDark : K.crown, cyy, ox);
    }
    if (t >= T.crown && t < T.crown + 520) { var sk = seg(t, T.crown, T.crown + 520); for (i = 0; i < 8; i++) { var a2 = i / 8 * Math.PI * 2 + 0.2, rr = 6 + 50 * eo(sk); star(c, CX + ox + Math.cos(a2) * rr, fH - 68 + Math.sin(a2) * rr * 0.8, sk < 0.35 ? 2 : sk < 0.7 ? 1 : 0); } }
    if (t < T.diveGo) coinsDraw(c, ts, COINS_H, T.out, ts > T.crown0 - 400 && ts < T.crown + 300);
    // the dive: speed lines streaming UP past the chest (it falls)
    // the dive: once the sea's surface has passed the chest, sea billows rush UP past the lens, some in front of the chest
    if (t >= T.diveGo && seaY < fH) { for (var w = 0; w < 6; w++) { var wy = R(seaY + 40 + w * 34 - (t - T.diveGo) * 0.25 * (w % 3)); if (wy > AH + 10 || wy < -40) continue; c.drawImage(K.wispH[w % 4], R((w % 2 ? 150 : -20) + hsh(w, 93) * 140), wy); } }
    panels(c, t, ox, oy);
    word(c, t, ox, oy);
  }
  function panels(c, t, ox, oy) {
    PANELS.forEach(function (P, i) {
      var tin = [T.p1, T.p2, T.p3][i], tout = T.out + i * 80; if (t < tin || t > tout + 200) return;
      var kin = seg(t, tin, tin + 170), kout = seg(t, tout, tout + 180), off = R((1 - eback(kin)) * 150 * P.from + ei(kout) * 200 * P.from);
      // MOTION (3 frames): arrive wide-eyed (look 1), 230 ms later the emotion hits (look 2) with a 4 px jump, then a 2-step cheer bounce
      var fr = t < tin + 230 ? P.frames[0] : P.frames[1], pop = 0, since = t - tin;
      if (since >= 230 && since < 300) pop = -4; else if (since >= 300 && since < 360) pop = -2; else if (since >= 360) pop = (Math.floor((since - 360) / 170) % 2) ? -2 : 0;
      if (t >= T.wordHit && t < T.wordHit + 70) pop = -3;
      var pc = P.cnv.getContext('2d'); pc.clearRect(0, 0, P.w, P.h); pc.globalCompositeOperation = 'source-over';
      pc.drawImage(P.fills[Math.floor(t / 100 + i) % 3], 0, 0);
      pc.drawImage(IM['busts_' + P.who], fr[1] * 96, fr[0] * 112, 96, 112, R(P.w / 2 - 48 + P.bx), R(P.top + pop), 96, 112);
      // tears / joy sparks that MOVE (the third motion layer): 2 drops falling from the eyes, sparks popping
      if (since >= 230) {
        var tk = ((since - 230) % 480) / 480, ex = P.w / 2 + P.bx, eyY = P.top + pop + 50;
        if (P.who !== 'wren') { pc.fillStyle = '#BFF2FF'; [-17, 15].forEach(function (dx2, q) { var yy = eyY + R(((tk + q * 0.5) % 1) * 26); pc.fillRect(R(ex + dx2), yy, 2, 3); }); }
        else { var sp = Math.floor((since - 230) / 120) % 4; pc.fillStyle = '#FFF8E0'; var sx = R(ex + 24), sy2 = P.top + pop + 28; if (sp < 3) { pc.fillRect(sx - sp - 1, sy2, sp * 2 + 3, 1); pc.fillRect(sx, sy2 - sp - 1, 1, sp * 2 + 3); } }
      }
      pc.globalCompositeOperation = 'destination-in'; pc.drawImage(P.mask, 0, 0); pc.globalCompositeOperation = 'source-over'; pc.drawImage(P.border, 0, 0);
      c.drawImage(P.cnv, P.x + off + R(ox / 2), P.y + R(oy / 2));
    });
  }
  function word(c, t, ox, oy) {
    if (t < T.word) return;
    var restY = 22, wy, W0 = (t >= T.wordHit && t < T.wordHit + 45) ? K.wordSq : K.word;
    if (t < T.wordHit) wy = R(-40 + (restY + 40) * ei(seg(t, T.word, T.wordHit)));
    else { var bt = t - T.wordHit; wy = restY + (bt < 40 ? 3 : bt < 90 ? -3 : bt < 140 ? 1 : 0); }
    var wx = R(CX - W0.width / 2 + ox * 0.5), wyy = R(wy - W0.height / 2 + oy * 0.5);
    if (t >= T.wordHit) { c.globalAlpha = Math.floor((t - T.wordHit) / 160) % 2 ? 0.35 : 0.55; c.drawImage(K.wordGlow, wx - 2, wyy - 2); c.globalAlpha = 1; }
    c.drawImage(W0, wx, wyy);
    if (t >= T.wordHit + 80 && t < T.wordHit + 80 + 360) c.drawImage(K.wordShine[Math.floor((t - T.wordHit - 80) / 30)], wx, wyy);
    if (t >= T.wordHit + 2200) { var sp = (t - T.wordHit - 2200) % 2400; if (sp < 360) c.drawImage(K.wordShine[Math.floor(sp / 30)], wx, wyy); }
    if (t >= T.wordHit && t < T.wordHit + 360) { var dk = seg(t, T.wordHit, T.wordHit + 360); for (var q = 0; q < 14; q++) { var side = q % 2 ? 1 : -1, dist = 58 + eo(dk) * (24 + q * 3); c.fillStyle = dk < 0.5 ? '#FFE58A' : '#E8921E'; c.fillRect(R(CX + side * dist), R(restY + 12 + (q % 3) - dk * 6), dk < 0.6 ? 2 : 1, 1); } }
  }
  /* the return: through the cloud underside (now gold) down onto the GOLDEN deck; the crew stand with their arms up */
  function descentFoot(t) { var k = seg(t, T.lower, T.land); return R(-40 + 340 * Math.pow(k, 1.5)); }
  function shotLower(c, t) {
    var sh = add(shake(t, T.land, 6, 500, 31), shake(t, T.land + 220, 2, 200, 32)), ox = sh[0], oy = sh[1];
    var foot = t < T.land ? descentFoot(t) : 300, cam = t < T.land ? Math.min(142, R(Math.max(foot - 110, -330 + (t - T.lower) * 0))) : 142;
    // the camera brakes before the chest does: it reaches the deck framing 150 ms before the landing
    if (t < T.land) cam = Math.min(142, foot - 136);
    cam -= oy;
    lowerWorld(c, cam, true, ox);
    // god rays from the top-left once the deck is in view (golden hour)
    var sf = foot - cam;
    // shadow grows as it falls
    if (cam > 100) { var sw = R(30 + 40 * seg(foot, 120, 300)); c.fillStyle = 'rgba(70,24,8,0.5)'; c.fillRect(CX - R(sw / 2) + ox, 158 + oy, sw, 1); c.fillRect(CX - R(sw / 2) + 3 + ox, 159 + oy, sw - 6, 1); }
    // coins that stay: they rain a beat after the thud and rest on the planks
    if (t >= T.land) PILE.forEach(function (P) { var t0 = T.land + 120 + P.d; if (t < t0 - 260) return; var k = seg(t, t0 - 260, t0), y = t < t0 ? R(P.y - 90 * (1 - k * k)) : P.y - (t < t0 + 70 ? 2 : 0); c.drawImage(IM.coins, (t < t0 ? Math.floor(t / 70) % 4 : P.f) * 9, 0, 9, 9, R(P.x - 4) + ox, y - 8 + oy, 9, 9); });
    crewDraw(c, t, cam, t < T.land ? 'up' : 'cheer', ox);
    if (t < T.land) { var smear = R(Math.min(40, seg(t, T.lower, T.land) * 50)); c.globalAlpha = 0.5; c.fillStyle = '#FFE58A'; c.fillRect(CX - 30 + ox, sf - 74 - smear, 60, smear); c.globalAlpha = 1; chestAt(c, K.legHalo[1], sf + 5, ox); }
    chestAt(c, K.legHalo[0], sf + 2, ox); chestAt(c, K.crowned, sf + (t >= T.land && t < T.land + 50 ? 1 : 0), ox);
    var uy = underside(c, cam, true, ox);
    if (sf - 74 < uy && uy > 0) { chestAt(c, K.legHalo[1], sf + 5, ox); chestAt(c, K.legHalo[0], sf + 2, ox); chestAt(c, K.crowned, sf, ox);
      for (var b2 = 0; b2 < 5; b2++) { var by2 = R(uy - 40 - b2 * 46 - (t - T.lower) * 0.12 * (b2 % 3)); if (by2 > uy - 10 || by2 < -40) continue; c.drawImage(K.wispG[b2 % 4], R((b2 % 2 ? 170 : -30) + hsh(b2, 98) * 120), by2); } }
    if (t > T.land + 500) { var gp = (t - T.land - 500) % 1500; if (gp < 14 * 40) chestAt(c, K.glint[Math.floor(gp / 40)], sf, ox); }
    // speed lines while falling; dust at the thud
    if (t >= T.land && t < T.land + 450) { var dk = seg(t, T.land, T.land + 450); for (var i = 0; i < 12; i++) { var side = i % 2 ? 1 : -1, x = CX + side * (36 + eo(dk) * (14 + i * 4)), y = 157 - (i % 3) - R(dk * 5); c.fillStyle = dk < 0.5 ? '#FFE8B0' : '#C8904A'; var s = dk < 0.6 ? 3 : 2; c.fillRect(R(x) + ox, y + oy, s, s - 1); } }
    // lens wisps on the way down (gold): they rush UP past the camera
    if (cam < 40) for (var w = 0; w < 5; w++) { var wy = R((w * 70 - 120 - cam) * 1.6); if (wy < -40 || wy > AH + 10) continue; c.drawImage(K.wispG[w % 4], R(hsh(w, 95) * 300 - 40), wy - 20); }
    // golden motes rising, the afterglow
    if (t > T.land) for (var m = 0; m < 22; m++) { var per = 2600 + hsh(m, 51) * 1800, ph = ((t + hsh(m, 52) * per) % per) / per; c.fillStyle = (m % 4 === 0) ? '#FFF1C2' : '#FFD23C'; c.fillRect(R(10 + hsh(m, 53) * 300 + Math.sin(ph * 6 + m) * 3), R(170 - ph * 160), 1, 1); }
    word(c, t, 0, 0);
  }

  function draw(ctx, t) {
    var c = S.shot(K4);
    if (t < T.face || STAY) { shotDeckEpic(c, t); }
    else if (t < T.beam) shotFace(c, t);
    else if (t < T.breakT) shotClimb(c, t);
    else if (t < T.heaven) c.drawImage(t < T.breakT + 66 ? K.brkA : K.brkB, 0, 0);
    else if (t < T.lower) shotHeaven(c, t);
    else if (t < T.land || t >= T.land + 66) shotLower(c, t);
    else c.drawImage(K.landA, 0, 0);
    // the cover through the cloud on the way down: the gold cloud interior washes up past the lens
    if (t > (STAY ? 3200 : T.fade)) { c.fillStyle = 'rgba(5,3,10,' + (Math.ceil(seg(t, STAY ? 3200 : T.fade, DUR) * 4) / 4).toFixed(2) + ')'; c.fillRect(0, 0, AW, AH); }
    S.present(ctx, K4);
  }

  /* ---------------------------------------------------------------- boot */
  var BUSTS = '../../revealkit-art/busts/', WORLD = '../../revealkit-art/world/';
  Promise.all([
    load('epic', '/fxkit/pages/fight/lab/army/f3/art/b01/epic.png'), load('leg_body', '/fxkit/pages/fight/lab/army/f3/art/b01/leg_body.png'), load('leg_crowned', '/fxkit/pages/fight/lab/army/f3/art/b01/leg_crowned.png'), load('crown', '/fxkit/pages/fight/lab/army/f3/art/b01/crown.png'),
    load('crack1', 'crack1.png'), load('crack2', 'crack2.png'), load('crack3', 'crack3.png'), load('coins', 'coins.png'), load('stars', 'stars.png'),
    load('busts_captain', BUSTS + 'busts_captain.png'), load('busts_brakka', BUSTS + 'busts_brakka.png'), load('busts_wren', BUSTS + 'busts_wren.png'),
    load('golden_sky', WORLD + 'golden_sky.png'), load('golden_deck', WORLD + 'golden_deck.png'), load('golden_rays', WORLD + 'golden_rays.png')
  ]).then(function () {
    window.STAGE.ready(function () {
      S = window.STAGE;
      window.PEOPLE.ready(function (P) {
        PP = P; CREW = [P.avatar(), P.crewmate('wren'), P.crewmate('brakka'), P.crewmate('tide')];
        bakeWorld(); bakeSun(); bakeChest(); bakeImpacts(); bakeWord(); bakeFace(); bakePanels();
        window.PIECE = { dur: DUR, draw: function (ctx, t) { ctx.imageSmoothingEnabled = false; draw(ctx, t); } };
      });
    });
  });
})();
