/* f4 COPY of army/w2/piece.js (itself b13 THE WEAPON v2 with w2's weapons), used by f4's flow as its WEAPON segment (credited in NOTES.md).
   f4 changes (marked 'f4:'): LEGENDARY + grade A by default, the Noonblade from f4/art/, it registers as window.F4WEAPON (the flow calls its draw at an offset),
   never as window.PIECE. Original header follows.
/* w2 COPY of b13 THE WEAPON v2 with the sword swapped for w2's weapons (weapon artist w2, Opus 5.5, 2026-12-16). Knob ?tier=COMMON..CALAMITY picks the weapon (default MYTHICAL).
   Changes from b13 are marked 'w2:'. Original header follows.
   b13 THE WEAPON v2 (army round 2, Opus 5.5 soldier b13, 2026-12-16). Built on a13 (round 1; its knocks, blast, silhouette spin, ignite and 1-in-N roll are reused and credited).
   ONE sword sprite through every shot: the starforge, rasterised ONCE at one size (SW) and one heat state (FR); every shot draws that same raster
   (rotated natively by the m4 rasteriser, never recoloured). The temper is LIGHT that fills that sprite in the captain's hand, so the pose IS the temper.
   Shots: A = the chest (4 px), H = the hero (6 px, the catch -> temper -> S stamp -> card, one continuous shot), C = the crew (3 px, S only).
   URL knobs: ?g=F..S (default S), ?tier=MYTHICAL|LEGENDARY. Every frame is a pure function of (tier, grade, t). */
(function () {
  'use strict';
  var R = Math.round, PI2 = Math.PI * 2, D2R = Math.PI / 180;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function sm(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function fmt(n) { return String(R(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hex3(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { var c = hex3(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }

  /* ------------------------------------------------ knobs */
  var Q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) Q[p[0]] = decodeURIComponent(p[1] || ''); });
  var GL = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
  var GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7], GP = [0.15, 0.20, 0.22, 0.20, 0.13, 0.075, 0.025];    // finale2 multipliers, chain-sim GRADE_P (as a13)
  var TIERS = {   /* w2: all seven tiers, each with its w2 weapon (file = weapons/<key>.png + -fill.png). p for LEGENDARY/MYTHICAL as b13; the others are PLACEHOLDERS (labelled in NOTES) */
    COMMON: { n: 'COMMON', p: 0.55, base: 200, key: 'common', name: "DECKHAND'S HOOK", c: '#C8D0DC', hi: '#EEF2F6', mid: '#8A94A4', lo: '#3A3E48', ink: '#16181E' },
    UNCOMMON: { n: 'UNCOMMON', p: 0.30, base: 380, key: 'uncommon', name: 'SEA-GLASS MACHETE', c: '#5CE06A', hi: '#E4FFD6', mid: '#2E9A4E', lo: '#0F3A2A', ink: '#0C2216' },
    RARE: { n: 'RARE', p: 0.13, base: 620, key: 'rare', name: 'NARWHAL RAPIER', c: '#4AA0FF', hi: '#E6F3FF', mid: '#2F78D8', lo: '#0E2350', ink: '#0A1430' },
    EPIC: { n: 'EPIC', p: 0.019, base: 820, key: 'epic', name: 'BROADSIDE MAUL', c: '#B060FF', hi: '#F6EAFF', mid: '#5A20A0', lo: '#2A0E46', ink: '#100A18' },
    LEGENDARY: { n: 'LEGENDARY', p: 0.028160, base: 1100, key: 'legendary', name: 'THE NOONBLADE', c: '#FFD23C', hi: '#FFF0B0', mid: '#FFB020', lo: '#8A4A08', ink: '#1A0E04' },
    MYTHICAL: { n: 'MYTHICAL', p: 0.005933, base: 2900, key: 'mythical', name: "KRAKEN'S OATH", c: '#FF2E63', hi: '#FFD0DC', mid: '#FF5A7A', lo: '#8A1030', ink: '#0A0410' },
    CALAMITY: { n: 'CALAMITY', p: 0.000593, base: 6400, key: 'calamity', name: 'THE GREAT WAVE', c: '#19D3C5', hi: '#E8FFF9', mid: '#19D3C5', lo: '#0B1026', ink: '#02040E' }
  };
  var TI = TIERS[(Q.tier || 'LEGENDARY').toUpperCase()] || TIERS.LEGENDARY, GI = GL.indexOf((Q.g || 'A').toUpperCase()); if (GI < 0) GI = 5;   /* f4: LEGENDARY, grade A */
  var YOURS = 620;    /* f4: the KEEL he holds now (placeholder) */                                                   // the power of the weapon he holds now (placeholder, as a13)
  function POW(gi) { return R(TI.base * GMUL[gi] / 10) * 10; }
  var ONE_IN = 90;   /* f4: owner 190: the 1 in N IS the final LUCK (DIAMOND x11 -> x13 -> x24 -> x90); the grade is separate */                                  // honest: P(rarity) x P(grade) (tools/chain-sim.py numbers, as a13)
  var CREAM = '#F4ECD8', INK = '#140C1C', DIM = '#4A4058', UP = '#5CE06A', HOT = '#FFF4D8';
  var MAT = [['#7A5A3C', '#9E7C58', '#4E3826'], ['#94704A', '#BC9870', '#5E442C'], ['#5C6068', '#80848E', '#3A3D44'], ['#686C76', '#90949E', '#40434C'],
    ['#8C98A8', '#C4CED8', '#5A6474'], ['#C4CCD4', '#F0F4F8', '#8890A0'], ['#F4EEE2', '#FFFDF6', '#C0B8B0']];
  /* THE ONE SWORD: one size, one heat state, for every shot */
  var SW = TI.k, FR = 0;   /* v2: the iron state everywhere (v1 used the red 'ember' state: the v5 bands turned it brown) */

  /* ------------------------------------------------ THE PLAN (ms). Built from the grade: a lower grade is the same film up to its stop. */
  var T = {};
  (function () {
    T.strain = 700; T.inhale = 1700; T.blast = 1950; T.rise0 = 2250; T.rise1 = 3650; T.ign0 = 4450; T.ign1 = 4950; T.turn = 5300; T.launch = 5550; T.cut1 = 5800;
    T.catchT = 6120;                                                    // the blade falls 280 ms into his fist
    T.name = T.catchT + 160;
    T.L0 = T.catchT + 1500;                                             // the temper starts in his hand
    var SURGE = [260, 260, 280, 320, 440, 760], PAUSE = [0, 90, 90, 110, 170, 280, 0];
    T.reach = [T.L0]; T.leave = [T.L0 + 120];
    for (var i = 0; i < 6; i++) { T.reach.push(T.leave[i] + SURGE[i]); T.leave.push(T.reach[i + 1] + PAUSE[i + 1]); }
    if (GI === 6) { T.res = T.reach[6]; T.stamp = T.res + 420; T.crew0 = T.stamp + 650; T.crew1 = T.crew0 + 1250; T.card = T.crew1 + 150; }
    else { T.res = T.leave[GI] + 120; T.stamp = T.res + 260; T.crew0 = T.crew1 = 1e9; T.card = T.res + 1500; }
    T.quench = T.res + (GI === 6 ? 99999 : 350);
    T.vs = T.card + 300; T.odds0 = T.vs + 500; T.odds1 = T.odds0 + 1600; T.btn = T.odds1 + 450; T.end = T.btn + 3600;
  })();
  /* the stamp: the seal hovers huge over the card in the freeze, then presses down in whole steps (each step a native raster) */
  function stampMul(t) { var a = t - T.stamp; if (a >= 0) return 1; if (GI === 6) { if (t < T.res + 140) return 0; var h = T.stamp - 100; if (t < h) return 1.6; return [1.4, 1.2, 1.1][Math.min(2, Math.floor((t - h) / 34))]; } if (t < T.stamp - 120) return 0; return t < T.stamp - 60 ? 1.4 : 1.2; }
  function frozen(t) { return GI === 6 && t >= T.res + 66 && t < T.stamp; }   // THE FREEZE: the world stops between the S and the stamp
  function wt(t) { return frozen(t) ? T.res + 66 : t; }

  /* ------------------------------------------------ canvases, art */
  var SKY = null, FG = null, SKYG = null, FGG = null, CH = {}, PX = {}, ok = false, ERR = [];
  var BUSTS = {}; ['brakka', 'tide', 'wren'].forEach(function (n) { var im = new Image(); im.src = '../../revealkit-art/busts/busts_' + n + '.png'; BUSTS[n] = im; });
  function px(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(R(x), R(y), R(w), R(h)); }
  function disc(g, cx, cy, r, col) { g.fillStyle = col; for (var y = -r; y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y + r * 0.8)); g.fillRect(R(cx - w), R(cy + y), w * 2 + 1, 1); } }
  function ringE(g, cx, cy, rx, ry, col, th) { g.fillStyle = col; var n = Math.max(24, R(rx * 3)); for (var q = 0; q < n; q++) { var a = q / n * PI2; g.fillRect(R(cx + Math.cos(a) * rx), R(cy + Math.sin(a) * ry), th || 1, th || 1); } }
  function line(g, x0, y0, x1, y1, col, w) { x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1); w = w || 1; g.fillStyle = col; var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, o = Math.floor(w / 2);
    for (var n = 0; n < 3000; n++) { g.fillRect(x0 - o, y0 - o, w, w); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  /* a filled convex polygon as integer scanline spans (hard pixels) */
  function poly(g, pts, col) { var y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); g.fillStyle = col;
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var xs = []; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y + 0.5 && b[1] > y + 0.5) || (b[1] <= y + 0.5 && a[1] > y + 0.5)) xs.push(a[0] + (y + 0.5 - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      if (xs.length >= 2) { xs.sort(function (p, q) { return p - q; }); g.fillRect(R(xs[0]), y, R(xs[xs.length - 1]) - R(xs[0]), 1); } } }

  /* THE BRIGHT STAGE: a clear noon sky and a lit sea, painted once (640x360, the deck's own grid). Round 1's night deck was mud. */
  function bakeWorld() {
    var mk = function () { var c = document.createElement('canvas'); c.width = 640; c.height = 360; return c; };
    SKY = mk(); var g = SKY.getContext('2d');
    var bands = ['#2E78D2', '#3884D8', '#4492DE', '#52A0E4', '#62AEE8', '#76BCEC', '#8CCAF0', '#A6D8F3', '#C2E5F6'], y0 = 0, HZ = 155;
    for (var i = 0; i < bands.length; i++) { var y1 = R(HZ * Math.pow((i + 1) / bands.length, 0.8)); px(g, 0, y0, 640, y1 - y0, bands[i]);
      if (i > 0) for (var x = 0; x < 640; x += 2) if (hash(x, i) < 0.5) px(g, x + (y0 & 1), y0 - 1, 1, 1, bands[i]); y0 = y1; }
    /* the sun, high left, and its soft steps */
    [[46, '#CDEBF8'], [36, '#E2F3F8'], [24, '#FFF4C8'], [18, '#FFF8DC']].forEach(function (s) { disc(g, 92, 44, s[0], s[1]); });
    /* clouds: flat cream puffs with a blue shade underneath */
    for (var c = 0; c < 9; c++) { var cx = hash(c, 11) * 700 - 30, cy = 40 + hash(c, 12) * 90, w = 30 + hash(c, 13) * 50;
      for (var b = 0; b < 5; b++) { var bx = cx + (b - 2) * w * 0.22, br = R(w * (0.16 + 0.12 * hash(c, 20 + b))); disc(g, bx, cy - br * 0.3, br, '#F2F8FC'); }
      px(g, cx - w * 0.55, cy, w * 1.1, 3, '#C6DDEE'); px(g, cx - w * 0.5, cy + 3, w, 1, '#B0D0E8'); }
    /* the sea: bright bands, white glints */
    var sea = ['#9AD0EE', '#6CB6E2', '#4C9ED6', '#3A8ACB', '#2F7CC0'];
    for (i = 0; i < 70; i++) { var yy = HZ + i, k = Math.min(sea.length - 1, Math.floor(Math.pow(i / 60, 0.7) * sea.length)); px(g, 0, yy, 640, 1, sea[k]); }
    for (i = 0; i < 160; i++) { var gx = hash(i, 31) * 640, gy = HZ + 2 + Math.pow(hash(i, 32), 1.6) * 55, gw = 2 + R(hash(i, 33) * (4 + (gy - HZ) * 0.2)); px(g, gx, gy, gw, 1, i % 3 ? '#E6F6FF' : '#B8E2F8'); }
    FG = mk(); var f = FG.getContext('2d'); ['ship', 'deck', 'us'].forEach(function (n) { var im = STAGE.img('deck-' + n); if (im && im.width) f.drawImage(im, 0, 0); });
    /* a warm noon light on the deck (the source art is a dusk deck): lift it toward sun-gold, keep its planks */
    var d = f.getImageData(0, 0, 640, 360), a = d.data; for (var p = 0; p < a.length; p += 4) { if (a[p + 3] < 8) continue; a[p] = Math.min(255, a[p] * 1.14 + 10); a[p + 1] = Math.min(255, a[p + 1] * 1.1 + 8); a[p + 2] = Math.min(255, a[p + 2] * 0.96 + 4); } f.putImageData(d, 0, 0);
    /* the freeze plates: the same world, drained to cool grey (baked once) */
    var grey = function (src) { var o = mk(), og = o.getContext('2d'); og.drawImage(src, 0, 0); var dd = og.getImageData(0, 0, 640, 360), aa = dd.data;
      for (var q = 0; q < aa.length; q += 4) { var L = 0.3 * aa[q] + 0.55 * aa[q + 1] + 0.15 * aa[q + 2]; L = 40 + L * 0.62; aa[q] = R(L * 0.95); aa[q + 1] = R(L * 0.97); aa[q + 2] = R(L * 1.06); } og.putImageData(dd, 0, 0); return o; };
    SKYG = grey(SKY); FGG = grey(FG);
  }
  /* the chest of this tier, split into a body and a lid (a13's split, unchanged) */
  function bakeChest() {
    var rung = { COMMON: 1, UNCOMMON: 2, RARE: 3, EPIC: 4, LEGENDARY: 5, MYTHICAL: 6, CALAMITY: 7 }[TI.n], im = STAGE.chest('r2a', rung), w = im.width, h = im.height, seam = { 5: 58, 6: 59, 7: 60 }[rung];
    var mk = function () { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    var full = mk(); full.getContext('2d').drawImage(im, 0, 0);
    var d = full.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, x1 = 0, x, y, o;
    for (y = seam + 4; y < h - 4; y++) for (x = 0; x < w; x++) { o = (y * w + x) * 4; if (d[o + 3] > 200 && d[o] + d[o + 1] + d[o + 2] < 140) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } }
    var body = mk(), lid = mk(), sil = mk(), bg = body.getContext('2d'), lg = lid.getContext('2d'), sg = sil.getContext('2d'), cx = (x0 + x1) / 2;
    var lidTop = seam; for (y = 0; y < seam; y++) { var cnt = 0; for (x = x0; x <= x1; x++) { o = (y * w + x) * 4; if (d[o + 3] > 200 && d[o] + d[o + 1] + d[o + 2] < 140) cnt++; } if (cnt > (x1 - x0) * 0.6) { lidTop = y; break; } }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { o = (y * w + x) * 4; if (d[o + 3] < 128) continue; var col = 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')';
      sg.fillStyle = '#000'; sg.fillRect(x, y, 1, 1);
      if (y >= seam) { bg.fillStyle = col; bg.fillRect(x, y, 1, 1); }
      else if ((y >= lidTop - 1 && x >= x0 - 1 && x <= x1 + 1) || (y >= lidTop - 22 && Math.abs(x - cx) < (x1 - x0) * 0.2)) { lg.fillStyle = col; lg.fillRect(x, y, 1, 1); } }
    CH = { full: full, body: body, lid: lid, sil: sil, w: w, h: h, seam: seam, x0: x0, x1: x1, lidTop: lidTop };
  }
  /* THE ONE SWORD (m4 art, one size SW, one heat state FR); only its angle changes, rasterised natively so it stays on the grid */
  /* w2: THE ONE WEAPON is now w2's sprite (weapons/<tier>.png, drawn 1 art px = 1 shot px, never recoloured) + its TEMPER mask
     (weapons/<tier>-fill.png: R = fill order 1..255 hilt -> tip, 0 = grip/pommel never darkened; G = 255 emissive).
     Angles other than upright are rotated ONCE per 5.625 deg step with a RotSprite-style method (scale2x x3 = 8x, nearest sample), cached. */
  var WIMG = null, WMASK = null, WMETA = null, WSRC = null, ROT = {}, SILS = {};
  var wbase = 'art/';   /* f4 */
  function loadW(done) { var n = 2, k = function () { if (--n === 0) done(); }; WIMG = new Image(); WIMG.onload = k; WIMG.onerror = function () { ERR.push('no weapon png'); k(); }; WIMG.src = wbase + TI.key + '.png';
    WMASK = new Image(); WMASK.onload = k; WMASK.onerror = function () { ERR.push('no weapon mask'); k(); }; WMASK.src = wbase + TI.key + '-fill.png'; }
  function bakeW() {
    var w = WIMG.width, h = WIMG.height, c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.drawImage(WIMG, 0, 0);
    var d = g.getImageData(0, 0, w, h).data, mc = document.createElement('canvas'); mc.width = w; mc.height = h; var mg = mc.getContext('2d'); mg.drawImage(WMASK, 0, 0); var m = mg.getImageData(0, 0, w, h).data;
    var top = h, gx = WMETA.grip[0], gy = WMETA.grip[1];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 127) { top = Math.min(top, y); }
    WSRC = { c: c, w: w, h: h, d: d, m: m, gx: gx, gy: gy, top: top, guard: WMETA.guard_y };
    /* scale2x three times (8x) for the rotations */
    var cur = { w: w, h: h, p: new Uint32Array(w * h) }; for (var i = 0; i < w * h; i++) { var o = i * 4; cur.p[i] = d[o + 3] > 127 ? ((d[o] << 16) | (d[o + 1] << 8) | d[o + 2]) + 1 : 0; }
    for (var s = 0; s < 3; s++) { var W2 = cur.w * 2, H2 = cur.h * 2, q = new Uint32Array(W2 * H2), P = cur.p, cw = cur.w, ch = cur.h;
      var at = function (x, y) { return x < 0 || y < 0 || x >= cw || y >= ch ? 0 : P[y * cw + x]; };
      for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) { var E = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1), e0 = E, e1 = E, e2 = E, e3 = E;
        if (C === A && C !== D && A !== B) e0 = A; if (A === B && A !== C && B !== D) e1 = B; if (D === C && D !== B && C !== A) e2 = C; if (B === D && B !== A && D !== C) e3 = D;
        q[(2 * y) * W2 + 2 * x] = e0; q[(2 * y) * W2 + 2 * x + 1] = e1; q[(2 * y + 1) * W2 + 2 * x] = e2; q[(2 * y + 1) * W2 + 2 * x + 1] = e3; }
      cur = { w: W2, h: H2, p: q }; }
    WSRC.big = cur;
  }
  function RUL() { return WMETA.bbox[2] - WMETA.grip[0] + 3; }   /* w2: the F..S ruler stands clear of the weapon's widest part */
  function q64(a) { a = ((a % 360) + 360) % 360; return R(a / 5.625) * 5.625 % 360; }
  function wlen() { return WSRC.gy - WSRC.top; }
  function wr(ang) {
    var A = q64(ang); if (ROT[A]) return ROT[A]; var S = WSRC, out;
    if (A === 0) { out = { c: S.c, ox: S.gx, oy: S.gy }; return (ROT[A] = out); }
    var a = A * D2R, ca = Math.cos(a), sa = Math.sin(a), Rm = Math.ceil(Math.hypot(S.w, S.h)) + 2, c = document.createElement('canvas'); c.width = c.height = Rm * 2 + 1; var g = c.getContext('2d'), im = g.createImageData(c.width, c.height), o = im.data, B = S.big;
    for (var y = 0; y < c.height; y++) for (var x = 0; x < c.width; x++) { var X = x - Rm, Y = y - Rm, dx = X * ca + Y * sa, dy = -X * sa + Y * ca, bx = Math.floor((dx + S.gx + 0.5) * 8), by = Math.floor((dy + S.gy + 0.5) * 8);
      if (bx < 0 || by < 0 || bx >= B.w || by >= B.h) continue; var v = B.p[by * B.w + bx]; if (!v) continue; v -= 1; var k = (y * c.width + x) * 4; o[k] = (v >> 16) & 255; o[k + 1] = (v >> 8) & 255; o[k + 2] = v & 255; o[k + 3] = 255; }
    g.putImageData(im, 0, 0); out = { c: c, ox: Rm, oy: Rm }; return (ROT[A] = out);
  }
  function wsil(ang, col) { var A = q64(ang), key = A + col; if (SILS[key]) return SILS[key]; var r = wr(A), c = document.createElement('canvas'); c.width = r.c.width; c.height = r.c.height; var g = c.getContext('2d'); g.drawImage(r.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return (SILS[key] = { c: c, ox: r.ox, oy: r.oy }); }
  function blit(g, r, gx, gy, a) { if (a !== undefined) g.globalAlpha = a; g.drawImage(r.c, R(gx - r.ox), R(gy - r.oy)); g.globalAlpha = 1; }
  function gripFromCentre(ang, cx, cy) { var L = wlen(), a = q64(ang) * D2R; return { x: cx - Math.sin(a) * L / 2, y: cy + Math.cos(a) * L / 2 }; }
  /* the weapon's pixels at one angle with their distance u along it; upright pixels also carry the TEMPER mask (ord 0..255, emissive) */
  function wpix(ang) {
    var key = q64(ang); if (PX[key]) return PX[key]; var r = wr(ang), w = r.c.width, h = r.c.height, d = r.c.getContext('2d').getImageData(0, 0, w, h).data, a = key * D2R, ex = Math.sin(a), ey = -Math.cos(a), out = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; if (d[o + 3] < 128) continue; var P = { x: x - r.ox, y: y - r.oy, u: (x - r.ox) * ex + (y - r.oy) * ey, rgb: [d[o], d[o + 1], d[o + 2]], c: 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')', ord: 0, em: false };
      if (key === 0) { P.ord = WSRC.m[o]; P.em = WSRC.m[o + 1] > 127; P.dk = 'rgb(' + R(lerp(d[o], 22, 0.6)) + ',' + R(lerp(d[o + 1], 20, 0.6)) + ',' + R(lerp(d[o + 2], 40, 0.6)) + ')'; }
      out.push(P); }
    return (PX[key] = out);
  }
  function capSpr(anim, tick) { return DJ.spr(DJ.hero, anim, tick, false, '#010101', '', 1); }
  function grip(anim, tick) { return M4.grip(anim, tick, false) || { dx: 0, dy: -46, ang: 0 }; }
  var SEALS = {};
  function sealArt(gi, mul) {   /* a13's grade seal (the v5 materials), drawn natively at any size (mul) so the stamp never changes the pixel */
    mul = mul || 1; var key = gi + '@' + mul; if (SEALS[key]) return SEALS[key]; var Rr = R([8, 8, 9, 9, 10, 11, 13][gi] * mul), spike = R((gi === 6 ? 5 : gi === 5 ? 2 : 0) * mul), S2 = (Rr + spike + 2) * 2 + 1, c = document.createElement('canvas'); c.width = c.height = S2; var g = c.getContext('2d'), m = MAT[gi], cc = (S2 - 1) / 2;
    for (var y = 0; y < S2; y++) for (var x = 0; x < S2; x++) { var dx = x - cc, dy = y - cc, dd = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx), rr = Rr;
      if (spike) { var f = Math.abs(((an / PI2 * 8) % 1 + 1) % 1 - 0.5) * 2; rr = Rr + spike * Math.pow(Math.max(0, 1 - f * 1.6), 1.2); }
      if (gi <= 1) rr += (hash(R(an * 9), 3) - 0.5) * 1.6;
      if (dd > rr + 1) continue; var col = dd > rr ? INK : (dx + dy < -rr * 0.5 ? m[1] : dx + dy > rr * 0.6 ? m[2] : m[0]);
      if (gi >= 5 && Math.abs(dd - (Rr - 3 * mul)) < 0.6 * mul) col = m[2];
      if (gi >= 2 && gi <= 3 && dd < rr && dd > rr - 1.2 * mul) col = m[2];
      g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    return (SEALS[key] = { c: c, r: (S2 - 1) / 2 });
  }
  var TINTS = {};
  function tint(c, col) { var key = (c.__id || (c.__id = Math.random().toString(36).slice(2))) + col; if (TINTS[key]) return TINTS[key]; var o = document.createElement('canvas'); o.width = c.width; o.height = c.height; var g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height); return (TINTS[key] = o); }

  /* ------------------------------------------------ shared effects (art space) */
  function embers(g, t, W, H, n, cols, wind, seed) {
    for (var i = 0; i < n; i++) { var life = 2200 + hash(i, seed) * 1800, ph = ((t + hash(i, seed + 1) * life) % life) / life, x = hash(i, seed + 2) * (W + 40) - 20 + wind * ph * 60 + Math.sin(ph * 6 + i) * 3, y = H + 4 - ph * (H + 20);
      g.fillStyle = cols[i % cols.length]; g.globalAlpha = ph < 0.1 ? ph * 10 : ph > 0.8 ? (1 - ph) * 5 : 1; g.fillRect(R(x), R(y), hash(i, seed + 3) < 0.25 ? 2 : 1, 1); }
    g.globalAlpha = 1;
  }
  function burst(g, x, y, age, n, cols, seed, sp, life, grav) {
    life = life || 600; if (age < 0 || age > life) return; var u = age / life;
    for (var i = 0; i < n; i++) { var an = hash(seed, i) * PI2, v = (0.4 + hash(seed + 1, i)) * sp, d = v * eo(u) * 30, X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d * 0.85 + (grav === undefined ? 14 : grav) * u * u;
      g.globalAlpha = 1 - u * u; g.fillStyle = cols[i % cols.length]; var z = hash(seed + 2, i) < 0.3 ? 2 : 1; g.fillRect(R(X), R(Y), z, z); }
    g.globalAlpha = 1;
  }
  function bolt(g, x0, y0, x1, y1, seed, core, glow) {
    var pts = [[x0, y0]], n = 9; for (var i = 1; i < n; i++) { var u = i / n; pts.push([lerp(x0, x1, u) + (hash(seed, i) - 0.5) * 22 * (1 - u * 0.5), lerp(y0, y1, u)]); } pts.push([x1, y1]);
    for (i = 0; i < pts.length - 1; i++) line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], glow, 4);
    for (i = 0; i < pts.length - 1; i++) line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], core, 2);
    var bi = 3 + Math.floor(hash(seed, 99) * 3); line(g, pts[bi][0], pts[bi][1], pts[bi][0] + (hash(seed, 7) - 0.5) * 30, pts[bi][1] + 16, glow, 2);
  }
  function letterbox(g, W, H, h) { if (h <= 0) return; px(g, 0, 0, W, h, '#000'); px(g, 0, H - h, W, h, '#000'); }
  function shakeAt(t, t0, dur, mag, seed) { var a = t - t0; if (a < 0 || a > dur) return [0, 0]; var m = mag * (1 - a / dur), b = Math.floor(t / 33); return [R((hash(b, seed) - 0.5) * 2 * m), R((hash(b, seed + 1) - 0.5) * 2 * m)]; }
  /* the storm knot: a dark cloud that gathers over the chest for the blast only, then breaks up (the bright day stays bright around it) */
  function stormKnot(g, t, cx, cy) {
    var grow = sm(seg(t, T.strain, T.blast)), fade = 1 - sm(seg(t, T.blast + 300, T.rise1)); var s = grow * fade; if (s <= 0.01) return;
    for (var i = 0; i < 9; i++) { var a = hash(i, 51) * PI2, d = (8 + hash(i, 52) * 26) * (0.6 + 0.4 * s), r = R((6 + hash(i, 53) * 9) * s), x = cx + Math.cos(a) * d * 1.6 + Math.sin(t / 400 + i) * 1.5, y = cy + Math.sin(a) * d * 0.35;
      if (r < 1) continue; disc(g, x, y + 2, r, '#4A3A5C'); disc(g, x, y, r, i % 2 ? '#6A5A7E' : '#5C4C70'); disc(g, x - r * 0.3, y - r * 0.4, Math.max(1, R(r * 0.4)), '#8A7CA0'); }
  }

  /* ======================================================== SHOT A: THE KNOCKS, THE BLAST, THE SILHOUETTE, THE IGNITE (4 px, 320x180) */
  var CX = 160, CB = 172, SRCX = 0, SRCY = 96;                       // the chest's centre and bottom; the deck crop (a 2x view of the 640 deck)
  function chestXY() { return { x: R(CX - CH.w / 2), y: CB - CH.h }; }
  function shotA(g, t) {
    var W = 320, H = 180, shake = [0, 0];
    var sb = shakeAt(t, T.blast, 520, TI.n === 'LEGENDARY' ? 2 : 4, 1); shake = sb;
    [850, 1180, 1420, 1580, 1690].forEach(function (kt, i) { var ka = t - kt; if (ka >= 0 && ka < 120) shake = [0, R((1 + i * 0.5) * Math.sin(Math.PI * ka / 120))]; });
    var k0 = t - 380; if (k0 >= 0 && k0 < 140) shake = [0, R(Math.sin(Math.PI * k0 / 140))];   /* v4: one soft knock in the rest, so the first 0.85 s has a sign of life */
    g.save(); g.translate(shake[0], shake[1]);
    /* the bright world; clouds drift (the sky has its own 0.5 px/s life) */
    var drift = R(t / 400) % 640; g.drawImage(SKY, SRCX + drift - 640, SRCY, 320, 180, 0, 0, 320, 180); g.drawImage(SKY, SRCX + drift, SRCY, 320, 180, 0, 0, 320, 180);
    if (SRCX + drift + 320 > 640) g.drawImage(SKY, 0, SRCY, SRCX + drift + 320 - 640, 180, 640 - SRCX - drift, 0, SRCX + drift + 320 - 640, 180);
    stormKnot(g, t, CX + 28, 16);
    g.drawImage(FG, SRCX, SRCY, 320, 180, 0, 0, 320, 180);
    /* the inhale: only a local shadow under the knot, never a night */
    var inh = seg(t, T.inhale, T.blast) * (t < T.blast ? 1 : 0); if (inh > 0) px(g, -8, -8, W + 16, H + 16, rgba('#1A1030', 0.22 * inh));
    var P = chestXY(), mouthY = P.y + CH.seam, open = t >= T.blast, st = seg(t, T.strain, T.inhale);
    /* the chest's own shadow and glow on the bright deck */
    for (var sh = 0; sh < 3; sh++) px(g, P.x + CH.x0 - 4 + sh * 3, CB - 2 + sh, CH.x1 - CH.x0 + 8 - sh * 6, 1, rgba('#3A2010', 0.35 - sh * 0.08));
    if (open) {   /* the pillar of tier light out of the open chest */
      var pu = eo(seg(t, T.blast, T.blast + 350)), pw = R(lerp(4, 30, pu) * (1 - 0.35 * seg(t, T.turn, T.cut1))), fl = Math.floor(t / 66);
      for (var y = -8; y < mouthY + 2; y++) { var j = R((hash(y >> 2, fl) - 0.5) * 3), wv = pw + j + R(Math.sin(y / 7 + t / 120) * 1.5);
        px(g, CX - wv / 2 - 2, y, wv + 4, 1, rgba(TI.lo, 0.45)); px(g, CX - wv / 2, y, wv, 1, TI.c); px(g, CX - wv / 4, y, wv / 2, 1, TI.mid); px(g, CX - Math.max(1, wv / 8), y, Math.max(2, wv / 4), 1, TI.hi); }
      for (var q = 0; q < 3; q++) ringE(g, CX, CB - 1, 50 + q * 16 + pu * 10, 6 + q * 2, rgba(TI.c, 0.45 - q * 0.12), 1);
    }
    var hop = 0; if (st > 0 && t < T.inhale - 150) { var k = Math.floor(t / (st > 0.6 ? 66 : 133)); hop = hash(k, 5) < 0.3 + st * 0.4 ? -1 : 0; if (st > 0.85) hop = -(k % 2); }
    if (!open) {   /* THE KNOCKS (a13): five pushes from inside, faster and harder */
      var lift = 0, KN = [850, 1180, 1420, 1580, 1690], kn = -1; if (t >= 380 && t < 520) lift = 1;
      for (var ki = 0; ki < KN.length; ki++) { var ka = t - KN[ki]; if (ka >= 0 && ka < 150) { lift = R((2 + ki * 0.8) * Math.sin(Math.PI * ka / 150)); kn = ki; } }
      g.drawImage(CH.full, 0, CH.seam, CH.w, CH.h - CH.seam, P.x, P.y + CH.seam + hop, CH.w, CH.h - CH.seam);
      if (lift > 0) { var sy0 = P.y + CH.seam + hop - lift; px(g, P.x + CH.x0 + 2, sy0, CH.x1 - CH.x0 - 4, lift, TI.hi); px(g, P.x + CH.x0 + 4, sy0 + R(lift / 2), CH.x1 - CH.x0 - 8, 1, HOT);
        for (var rk = 0; rk < 9; rk++) { var rx0 = P.x + CH.x0 + 4 + rk * (CH.x1 - CH.x0 - 8) / 8, dir = (rk - 4) / 4; line(g, rx0, sy0, rx0 + dir * 14, sy0 - 10 - lift * 2, rgba(TI.c, 0.85), 1); } }
      g.drawImage(CH.full, 0, 0, CH.w, CH.seam, P.x, P.y + hop - lift, CH.w, CH.seam);
      if (kn >= 0) burst(g, CX, P.y + CH.seam - lift, t - KN[kn], 10 + kn * 3, [TI.hi, TI.c, '#FFD34D'], 200 + kn, 1 + kn * 0.25, 420, 10);
      var br = 0.5 + 0.5 * Math.sin(t / 260); for (var q2 = 0; q2 < 2; q2++) ringE(g, CX, CB - 1, 52 + q2 * 12 + br * 2, 6 + q2 * 2, rgba(TI.c, (0.22 - q2 * 0.07) * (0.6 + 0.4 * br)), 1);
      if (st > 0) { var la = st * (0.6 + 0.4 * Math.sin(t / 45)), sy = P.y + CH.seam + hop - 1; px(g, P.x + CH.x0 + 3, sy, CH.x1 - CH.x0 - 6, 1, rgba(TI.hi, la));
        for (var r2 = 0; r2 < 7; r2++) { var rx = P.x + CH.x0 + 6 + r2 * (CH.x1 - CH.x0 - 12) / 6, ln = R(4 + 10 * st * hash(r2, Math.floor(t / 90))); for (var s2 = 0; s2 < ln; s2++) px(g, rx + (r2 - 3) * s2 * 0.25, sy - s2, 1, 1, rgba(TI.c, la * (1 - s2 / ln))); } }
    } else { g.drawImage(CH.body, P.x, P.y); px(g, P.x + CH.x0 + 3, mouthY - 1, CH.x1 - CH.x0 - 6, 2, TI.hi); }
    /* the lid is blown off, spinning (rotated at art size: on the grid) */
    var la2 = t - T.blast; if (open && la2 < 900) { var u = la2 / 900, lx = CX + 70 * eo(u) * 1.2, ly = P.y + CH.seam / 2 - 150 * eo(u) + 60 * u * u, ang = -u * 4.2;
      g.save(); g.translate(R(lx), R(ly)); g.rotate(R(ang / (PI2 / 16)) * (PI2 / 16)); g.drawImage(CH.lid, -R(CH.w / 2), -R(CH.seam / 2)); g.restore(); }
    if (open) { burst(g, CX, mouthY, t - T.blast, 26, [TI.c, TI.hi, '#C8782E', '#FFD34D'], 11, 2.4, 900, 40); burst(g, CX, mouthY, t - T.blast - 60, 14, ['#FFD34D', '#B8860B'], 12, 1.6, 1100, 70); }
    var ba = t - T.blast; if (ba >= -66 && ba < 200) { bolt(g, CX + 29, 4, CX + 1, mouthY, 7, TI.lo, TI.lo); bolt(g, CX + 28, 4, CX, mouthY, 7, ba < 100 ? '#FFE6EC' : TI.mid, TI.c); }
    if (open) for (var e = 0; e < 18; e++) { var life = 900 + hash(e, 2) * 700, ph = ((t - T.blast + hash(e, 3) * life) % life) / life, ex = CX + (hash(e, 4) - 0.5) * 26 + Math.sin(ph * 8 + e) * 2, ey = mouthY - ph * (mouthY + 10); g.globalAlpha = 1 - ph; px(g, ex, ey, 1, hash(e, 5) < 0.3 ? 2 : 1, e % 3 ? TI.hi : TI.c); } g.globalAlpha = 1;
    if (t >= T.rise0) swordA(g, t, mouthY);
    g.restore();
    /* impact frames: two-tone, 2 + 1 frames (never a white screen) */
    var ia = t - T.blast; if (ia >= 0 && ia < 100) { var inv = ia >= 66; px(g, 0, 0, W, H, inv ? TI.lo : TI.ink); g.drawImage(tint(CH.sil, inv ? TI.ink : TI.c), P.x, P.y); if (!inv) bolt(g, CX + 28, 4, CX, mouthY, 7, TI.c, TI.lo); }
    letterbox(g, W, H, 10);
  }
  var HOLD_ANG = 30;
  function swordA(g, t, mouthY) {
    var L = wlen(), cy, ang, ru = seg(t, T.rise0, T.rise1);
    cy = lerp(mouthY + L * 0.3, 64, eo(ru)) + (ru >= 1 ? R(Math.sin((t - T.rise1) / 380) * 1) : 0);
    ang = HOLD_ANG - 450 * (1 - eo(ru));
    if (t >= T.turn) { var tu = seg(t, T.turn, T.launch); ang = lerp(HOLD_ANG, 0, sm(tu)); cy -= 4 * sm(tu); }
    var up = t >= T.launch; if (up) { var du = seg(t, T.launch, T.cut1); cy = 60 - 200 * ei(du); ang = 0; }   /* THE LAUNCH: it shoots UP out of the frame (to fall into his hand) */
    var G = gripFromCentre(ang, CX, cy);
    if (t < T.ign0) {   /* the silhouette: pure dark with a 1 px rim of tier light (a13) */
      var rim = wsil(ang, TI.c), sil = wsil(ang, TI.ink);
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, rim, G.x + v[0], G.y + v[1]); }); blit(g, sil, G.x, G.y);
      if (ru < 0.35) { var P = chestXY(); g.drawImage(CH.body, 0, CH.seam, CH.w, CH.h - CH.seam, P.x, P.y + CH.seam, CH.w, CH.h - CH.seam); px(g, P.x + CH.x0 + 3, mouthY - 1, CH.x1 - CH.x0 - 6, 2, TI.hi); }
      return;
    }
    if (t < T.ign1) {   /* THE IGNITE, tip-first: the true sprite floods in from the tip behind a hot front */
      var pix = wpix(HOLD_ANG), f = lerp(L + 2, -6, sm(seg(t, T.ign0, T.ign1)));
      var rim2 = wsil(HOLD_ANG, TI.c); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, rim2, G.x + v[0], G.y + v[1]); });
      for (var i = 0; i < pix.length; i++) { var p = pix[i], d = p.u - f; g.fillStyle = d > 3 ? p.c : d > 0 ? HOT : d > -2 ? TI.hi : TI.ink; g.fillRect(R(G.x + p.x), R(G.y + p.y), 1, 1); }
      var a = HOLD_ANG * D2R; burst(g, G.x + Math.sin(a) * f, G.y - Math.cos(a) * f, (t - T.ign0) % 160, 6, [HOT, TI.hi, TI.c], Math.floor((t - T.ign0) / 160), 1.2, 160, 4);
      return;
    }
    var au = 0.5 + 0.5 * Math.sin(t / 90), auraC = wsil(ang, TI.c), ia = t - T.ign1;
    if (up) { for (var s = 1; s <= 4; s++) { var G2 = gripFromCentre(0, CX, cy + s * 16 * seg(t, T.launch, T.cut1) * 2); blit(g, auraC, G2.x, G2.y, 0.55 - s * 0.12); } }
    [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v, i) { blit(g, auraC, G.x + v[0], G.y + v[1], i < 4 ? 0.45 + 0.4 * au : 0.9); });
    blit(g, wr(ang), G.x, G.y);
    if (ia >= 0 && ia < 400) burst(g, G.x + Math.sin(q64(ang) * D2R) * L / 2, cy, ia, 30, [HOT, TI.hi, TI.c, TI.mid], 31, 3, 400, 6);
    var gl = ((t - T.ign1 - 200) % 1400) / 300; if (gl >= 0 && gl <= 1 && !up) { var a2 = q64(ang) * D2R, u2 = gl * L; px(g, G.x + Math.sin(a2) * u2 - 1, G.y - Math.cos(a2) * u2 - 1, 2, 2, HOT); }
  }

  /* ======================================================== SHOT H: THE CATCH, THE TEMPER IN HIS HAND, THE S STAMP, THE CARD (6 px, 214x120) */
  var HC = { x: 60, fy: 114 }, HSX = 150, HSY = 118;                     // the hero's feet; the deck crop (a 3x view of the 640 deck)
  var U0 = 0, U1 = 0;                                                      // the blade's u range for F..S (set at boot)
  function uOf(q) { return lerp(U0, U1, q / 6); }
  function frontAt(t) {   /* where the heat is, in letters (0 = F .. 6 = S); a13's surge/pause plan, unchanged (no strain-and-fall-back) */
    if (t < T.reach[0]) return -0.6 + 0.6 * seg(t, T.L0 - 300, T.reach[0]);
    for (var i = 0; i < GI; i++) { if (t < T.leave[i]) return i; if (t < T.reach[i + 1]) { var u = seg(t, T.leave[i], T.reach[i + 1]); return i + (i >= 4 ? sm(u) : eo(u)); } }
    return GI;
  }
  function heroPose(t) {   /* the catch pose (fist up), then the held hero pose breathing */
    var ca = t - T.catchT; if (ca < 0) return 2; if (ca < 160) return 2; return 6 + (Math.floor((wt(t) - T.catchT) / 450) % 5);
  }
  function rays(g, t, cx, cy, n, len, col, a0) { for (var i = 0; i < n; i++) { var an = i / n * PI2 + a0, an2 = an + PI2 / n * 0.45; poly(g, [[cx, cy], [cx + Math.cos(an) * len, cy + Math.sin(an) * len], [cx + Math.cos(an2) * len, cy + Math.sin(an2) * len]], col); } }
  function shotH(g, t) {
    var W = 214, H = 120, tw = wt(t), ca = t - T.catchT, fz = frozen(t), shake = [0, 0];
    var s1 = shakeAt(t, T.catchT + 66, 450, 3, 3); if (s1[0] || s1[1]) shake = s1;
    var s2 = shakeAt(t, T.stamp, 520, GI === 6 ? 4 : GI === 5 ? 2 : 1, 5); if (s2[0] || s2[1]) shake = s2;
    g.save(); g.translate(shake[0], shake[1]);
    var sky = fz ? SKYG : SKY, fg = fz ? FGG : FG, drift = R(tw / 300) % 640;
    g.drawImage(sky, HSX + drift, HSY, 214, 120, 0, 0, 214, 120); if (HSX + drift + 214 > 640) g.drawImage(sky, 0, HSY, HSX + drift + 214 - 640, 120, 640 - HSX - drift, 0, HSX + drift + 214 - 640, 120);
    var gp = grip('victory', heroPose(t)), hx = HC.x + gp.dx, hy = HC.fy + gp.dy, L = wlen();
    /* the tier rays behind the raised blade (ref 08's pose light), slow; they freeze with the world */
    var rx = R(hx), ry = R(hy - L * 0.55), ra = sm(seg(t, T.catchT, T.catchT + 500)) * (fz ? 0 : 1);
    if (ra > 0) { g.globalAlpha = 0.22 * ra; rays(g, tw, rx, ry, 14, 260, TI.c, tw / 5200); g.globalAlpha = 0.18 * ra; rays(g, tw, rx, ry, 14, 260, '#FFFFFF', tw / 5200 + 0.2); g.globalAlpha = 1; }
    g.drawImage(fg, HSX, HSY, 214, 120, 0, 0, 214, 120);
    /* the card slab: a soft ink glass on the right, so words read on a bright day */
    var cu = eo(seg(t, T.name - 100, T.name + 250)); if (cu > 0) { var x0 = R(lerp(W, 112, cu)); px(g, x0, 8, W - x0, H - 16, rgba('#141A30', 0.55)); px(g, x0, 8, 1, H - 16, TI.c); px(g, x0 + 2, 8, 1, H - 16, rgba(TI.c, 0.45)); }
    /* the shock ring of the catch on the deck */
    if (ca > 66 && ca < 700) { var rr = eo((ca - 66) / 634); ringE(g, HC.x, HC.fy - 1, 8 + rr * 70, 2 + rr * 8, rgba(TI.c, 1 - rr), 2); ringE(g, HC.x, HC.fy - 1, 4 + rr * 40, 1 + rr * 4, rgba(TI.hi, 1 - rr), 1); }
    ringE(g, HC.x, HC.fy - 1, 20 + Math.sin(tw / 300), 3, rgba(TI.c, 0.55), 1);
    /* THE SWORD */
    /* w2: the captain is drawn FIRST and the weapon in FRONT of him: its 3 px grip lies over his wider fist (reads as held), and the guard
       (the kraken's eye, the sun, the whirlpool) no longer hides behind his hair as b13's sword did */
    g.drawImage(capSpr('victory', heroPose(t)), R(HC.x - 100), R(HC.fy - 130));
    if (ca < 0) {   /* it falls in from the top, hilt first, 280 ms, with a smear */
      var fu = seg(t, T.cut1, T.catchT), wy = lerp(-6, hy, ei(fu)), sm1 = wsil(0, TI.c); for (var s = 1; s <= 4; s++) blit(g, sm1, hx, wy - s * 9 * (0.4 + fu), 0.6 - s * 0.13); blit(g, wr(0), hx, wy);
    } else swordH(g, t, hx, hy);
    if (ca >= 66 && ca < 600) burst(g, hx, hy - 4, ca - 66, 26, [HOT, TI.hi, TI.c], 41, 2.6, 520, 10);
    embers(g, tw, W, H, 26, [TI.c, TI.mid, TI.hi], -0.8, 9);
    /* the ruler beside the blade: F..S notches (letters on the screen layer) */
    var rv = seg(t, T.L0 - 500, T.L0 - 150) * (1 - seg(t, T.card, T.card + 400)); if (rv > 0) { var nx = R(hx + RUL()); g.globalAlpha = rv; px(g, nx, R(hy - uOf(6)) - 1, 1, R(uOf(6) - uOf(0)) + 3, INK);
      for (var q = 0; q <= 6; q++) { var lit = t >= T.reach[q] && q <= GI && (q <= frontAt(t) + 0.001), ny = R(hy - uOf(q)); px(g, nx - 1, ny, 4, 1, lit ? MAT[q][1] : DIM); if (lit) burst(g, hx, ny, t - T.reach[q], 8, [MAT[q][1], CREAM, '#FFB060'], 120 + q, 1.1, 340, 8); } g.globalAlpha = 1; }
    /* the quench (below S): steam rises off the blade as it sets */
    var qa = t - T.quench; if (qa > 0 && qa < 1600) for (var stn = 0; stn < 22; stn++) { var life = 700 + hash(stn, 2) * 700, a3 = qa - hash(stn, 3) * 500; if (a3 < 0 || a3 > life) continue; var u = a3 / life, sx2 = hx + Math.sin(u * 5 + stn) * 4 + (hash(stn, 5) - 0.5) * 4, sy2 = hy - uOf(0) - hash(stn, 4) * (uOf(GI) - uOf(0)) - u * 20, z = 1 + R(u * 3);
      g.globalAlpha = (1 - u) * 0.8; px(g, sx2 - z / 2, sy2, z + 1, z, stn % 3 ? '#D8D4E4' : '#F0ECF6'); } g.globalAlpha = 1;
    /* THE SEAL: S falls in huge and stamps; below S it drops in quietly */
    var mu = stampMul(t); if (mu > 0) { var SA = sealArt(GI, mu), sx = 184, sy = 54, sa = t - T.stamp, fall = 0;
      if (sa < 0 && GI === 6) { var hv = R(Math.sin((t - T.res) / 70) * 1); sy += hv; ringE(g, sx, sy, SA.r + 4, SA.r + 4, rgba(HOT, 0.5), 1); }
      if (GI === 6 && sa >= 0) { var rot = tw / 1800; for (var r = 0; r < 10; r++) { var an = r / 10 * PI2 + rot; g.globalAlpha = 0.45; line(g, sx, sy, sx + Math.cos(an) * 30, sy + Math.sin(an) * 30, '#FFE8B0', 1); } g.globalAlpha = 1;
        var rg = eo(seg(t, T.stamp, T.stamp + 500)); if (rg < 1) { ringE(g, sx, sy, 8 + rg * 46, 8 + rg * 46, rgba(HOT, 1 - rg), 2); ringE(g, sx, sy, 6 + rg * 28, 6 + rg * 28, rgba(TI.c, 1 - rg), 1); } }
      g.drawImage(SA.c, R(sx - SA.r), R(sy - SA.r + fall));
      if (sa >= 0 && sa < 600) burst(g, sx, sy + 8, sa, GI >= 5 ? 28 : 10, [MAT[GI][1], CREAM, TI.c], 77, GI === 6 ? 2.2 : 1.2, 560, 10); }
    /* the trophy bursts on the card */
    var oa = t - T.odds1; if (oa > 0 && oa < 700) burst(g, 150, 82, oa, 30, ['#FFD34D', CREAM, TI.c, '#FFF0A8'], 66, 2.2, 700, 6);
    if (t >= T.btn) { var bb = eo(seg(t, T.btn, T.btn + 260)), by = R(lerp(H, 96, bb)), glow = 0.5 + 0.5 * Math.sin((t - T.btn) / 260), better = POW(GI) >= YOURS;
      /* the big gold button is the right choice: EQUIP NOW when it is stronger, COLLECT when it is weaker (a13's rule) */
      px(g, 118, by - 1, 56, 16, INK); px(g, 119, by, 54, 14, '#E8A820'); px(g, 119, by, 54, 2, '#FFE27A'); px(g, 119, by + 12, 54, 2, '#9A6410'); ringE(g, 146, by + 7, 31 + glow * 2, 10 + glow, rgba('#FFD34D', 0.4 * glow), 1);
      px(g, 178, by + 1, 30, 13, INK); px(g, 179, by + 2, 28, 11, '#2A2438'); px(g, 179, by + 2, 28, 1, '#4A4060'); }
    g.restore();
    /* the catch impact: 2 frames, the captain and blade as one shape in two tones */
    if (ca >= 0 && ca < 100) { var inv = ca >= 66; px(g, 0, 0, W, H, inv ? TI.lo : TI.ink); g.drawImage(tint(capSpr('victory', 2), inv ? TI.ink : TI.c), R(HC.x - 100), R(HC.fy - 130)); blit(g, wsil(0, inv ? TI.ink : TI.c), hx, hy); }
    /* the S impact: 2 frames, the hero and his blade in hot cream on the tier's dark (then the freeze) */
    var ri = t - T.res; if (GI === 6 && ri >= 0 && ri < 66) { px(g, 0, 0, W, H, TI.lo); g.drawImage(tint(capSpr('victory', heroPose(t)), CREAM), R(HC.x - 100), R(HC.fy - 130)); blit(g, wsil(0, HOT), hx, hy); }
    letterbox(g, W, H, R(8 * (1 - eo(seg(t, T.card, T.card + 600)))));
  }
  /* the temper fills THE sprite: each blade pixel behind the front is lit with its grade band (the sprite's own shading shows through) */
  var FILL = 0.7;
  function swordH(g, t, hx, hy) { g.save(); g.beginPath(); g.rect(0, 0, 400, R(hy) + 2); g.clip(); swordH0(g, t, hx, hy); g.restore(); }   /* w2: the part of the grip below his fist is hidden (it would cover his face) */
  function swordH0(g, t, hx, hy) {
    var tw = wt(t), p = t >= T.L0 - 300 ? frontAt(t) : -1, front = p < 0 ? -99 : uOf(Math.max(0, p)), pix = wpix(0), cool = seg(t, T.quench, T.quench + 900), sDone = GI === 6 && t >= T.res;
    /* aura: the tier light around the blade, and at S a hot white-gold halo that stays */
    var au = 0.5 + 0.5 * Math.sin(tw / 110), A1 = wsil(0, TI.c); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, A1, hx + v[0], hy + v[1], 0.55 + 0.3 * au); });
    if (sDone) { var hs = wsil(0, '#FFE8B0'), hh = wsil(0, HOT); [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { blit(g, hs, hx + v[0], hy + v[1], 0.9); }); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, hh, hx + v[0], hy + v[1], 0.6 + 0.4 * au); }); }
    else if (GI === 5 && t >= T.res) { var s5 = wsil(0, MAT[5][1]); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, s5, hx + v[0], hy + v[1], 0.8); }); }
    /* the blade goes cold and dark before the temper (the same sprite in shadow), then the heat fills it with light */
    var dk = 0.6 * sm(seg(t, T.L0 - 700, T.L0 - 250)); if (t < T.L0 - 700) { blit(g, wr(0), hx, hy); return; }
    /* w2: the TEMPER by the mask. Behind the front: the sprite's TRUE pixels (never tinted). Ahead of it: the same pixels darkened toward ink.
       Order 0 (grip, pommel) is never darkened. Emissive pixels that are lit breathe a soft halo of their OWN colour. */
    var span = U1 - U0, fo = (front - U0) / span * 255, au2 = 0.5 + 0.5 * Math.sin(tw / 260);
    for (var i = 0; i < pix.length; i++) { var P0 = pix[i]; if (!P0.em || !(P0.ord > 0 && P0.ord <= fo) && !(P0.ord === 0)) continue; if (t < T.L0 - 300 && P0.ord > 0) continue;
      g.globalAlpha = 0.18 + 0.22 * au2; g.fillStyle = P0.c; g.fillRect(R(hx + P0.x) - 1, R(hy + P0.y) - 1, 3, 3); }
    g.globalAlpha = 1;
    for (i = 0; i < pix.length; i++) { var P = pix[i], col = P.c;
      if (P.ord > 0 && !(P.ord <= fo) && dk > 0) col = dk >= 0.6 ? P.dk : 'rgb(' + R(lerp(P.rgb[0], 22, dk)) + ',' + R(lerp(P.rgb[1], 20, dk)) + ',' + R(lerp(P.rgb[2], 40, dk)) + ')';
      var pu = U0 + P.ord / 255 * span, d = front - pu; if (P.ord > 0 && cool < 1 && !sDone && d > -1.5 && d < 2.5) col = d < 1 ? HOT : '#FFB060';
      if (sDone && P.ord > 0) { var sa = t - T.res, wave = (sa - 66) / 6; if (sa < 900 && Math.abs(pu - (U1 - wave)) < 2.0) col = HOT; }
      g.fillStyle = col; g.fillRect(R(hx + P.x), R(hy + P.y), 1, 1); }
    /* sparks off the front while it climbs */
    if (cool === 0 && !sDone && !frozen(t)) for (var sp = 0; sp < 7; sp++) { var ph = (t / 220 + sp / 7) % 1, fy = hy - front - ph * 8, fx = hx + (hash(sp, Math.floor(t / 220 + sp / 7)) - 0.5) * 14; g.globalAlpha = 1 - ph; px(g, fx, fy, 1, 1, sp % 2 ? HOT : '#FFB060'); } g.globalAlpha = 1;
    /* the glint (after the result) */
    if (t > T.card) { var gl = ((t - T.card) % 2000) / 300, L = wlen(); if (gl >= 0 && gl <= 1) { px(g, hx - 1, hy - gl * L - 1, 2, 2, HOT); px(g, hx - 2, hy - gl * L, 4, 1, rgba(HOT, 0.6)); } }
  }
  function shotHUI(c, t, S) {
    var SC = 6, gp = grip('victory', heroPose(t)), hx = HC.x + gp.dx, hy = HC.fy + gp.dy, p = frontAt(t);
    /* the name plate (stamped at the catch, it stays: it is the top of the card) */
    if (t >= T.name) { var na = t - T.name, sh = na < 300 ? (1 - na / 300) * 8 : 0, b = Math.floor(t / 33), dx = R((hash(b, 1) - 0.5) * 2 * sh), sz = na < 66 ? 118 : 96;
      S.text(c, TI.n, 984 + dx, 104, sz, TI.c, '#0A0410'); var nb = eo(seg(t, T.name + 200, T.name + 420)); c.globalAlpha = nb; S.text(c, TI.name, 984, 176 + R((1 - nb) * 14), 52, CREAM, INK); c.globalAlpha = 1; }
    /* the ruler's letters */
    var rv = seg(t, T.L0 - 500, T.L0 - 150) * (1 - seg(t, T.card, T.card + 400));
    if (rv > 0) { c.globalAlpha = rv; for (var q = 0; q <= 6; q++) { var lt = t - T.reach[q], lit = lt >= 0 && q <= GI && q <= p + 0.001, bump = lit && lt < 180 ? -8 * Math.sin(Math.PI * lt / 180) : 0;
      S.text(c, GL[q], (hx + RUL() + 8) * SC + bump * -1, (hy - uOf(q)) * SC + 2, q === 6 ? 50 : 40, lit ? CREAM : '#8A84A0', INK); } c.globalAlpha = 1; }
    /* POWER rides the heat front: the grade is the strength (171). It stays: the biggest number on the card */
    if (t >= T.reach[0] - 100) { var cnt = (function () { if (p >= GI) return POW(GI); var i = Math.min(5, Math.floor(Math.max(0, p))), f = Math.max(0, p) - i; return lerp(POW(i), POW(Math.min(6, i + 1)), f); })();
      var land = t - T.stamp, pop = land > 0 && land < 240 ? 1 + 0.2 * Math.sin(Math.PI * land / 240) : 1, lp = 0; for (q = 0; q <= GI; q++) { var a = t - T.reach[q]; if (a >= 0 && a < 140 && q <= p + 0.001) lp = Math.max(lp, Math.sin(Math.PI * a / 140)); }
      var fa = eo(seg(t, T.reach[0] - 100, T.reach[0] + 150)); c.globalAlpha = fa;
      S.text(c, 'POWER', 724, 262, 32, '#C8C0DA', INK, 'left'); S.text(c, fmt(cnt), 720, 334 - lp * 6, R((118 + lp * 8) * pop), t >= T.res ? CREAM : '#E8DCC8', INK, 'left'); c.globalAlpha = 1; }
    /* the seal's letter */
    var mu = stampMul(t); if (mu > 0) S.text(c, GL[GI], 184 * SC, 54 * SC + 2, R((GI === 6 ? 88 : 66) * mu), CREAM, INK);
    /* ONE comparison: vs the weapon he holds now */
    if (t >= T.vs) { var va = eo(seg(t, T.vs, T.vs + 220)), dv = R((POW(GI) / YOURS - 1) * 100); c.globalAlpha = va; S.text(c, (dv >= 0 ? '+' : '') + dv + '% vs yours', 724, 420, 44, dv >= 0 ? UP : '#E07A7A', INK, 'left'); c.globalAlpha = 1; }
    /* 1 in N rolls UP on a log scale (the number grows longer), lands gold (a13's roll) */
    if (t >= T.odds0) { var ou = seg(t, T.odds0, T.odds1), e = ou < 0.5 ? 2 * ou * ou : 1 - Math.pow(-2 * ou + 2, 2) / 2, n = ou < 1 ? Math.max(1, R(Math.exp(Math.log(ONE_IN) * e))) : ONE_IN, la = t - T.odds1, pop2 = la > 0 && la < 260 ? 1 + 0.3 * Math.sin(Math.PI * la / 260) : 1;
      S.text(c, '1 in', 724, 492, 50, '#C8C0DA', INK, 'left'); S.text(c, fmt(n), 818, 486 - (pop2 - 1) * 12, R(80 * pop2), la > 0 ? '#FFD34D' : '#E8DCC8', INK, 'left');
      if (la > 120) { c.globalAlpha = eo(seg(t, T.odds1 + 120, T.odds1 + 400)); S.text(c, 'YOUR LUCK: x' + ONE_IN, 726, 540, 26, '#B4F57A', INK, 'left');   /* f4 */ c.globalAlpha = 1; } }
    if (t >= T.btn) { var ba = eo(seg(t, T.btn, T.btn + 260)), by = R(lerp(120, 96, ba)) * SC, better = POW(GI) >= YOURS; c.globalAlpha = ba;
      S.text(c, better ? 'EQUIP NOW' : 'COLLECT', 146 * SC, by + 7 * SC, 46, INK, null); S.text(c, better ? 'COLLECT' : 'EQUIP', 193 * SC, by + 8 * SC, 32, '#C8C0D8', INK); c.globalAlpha = 1; }
  }

  /* ======================================================== SHOT C: THE CREW REACT (S only; 3 px, 427x240). Three comic panels slam in, each face jolts. */
  var PANELS = [{ n: 'brakka', x: 16, y: 40, w: 128, h: 150, sk: 10, d: 0, dir: -1 }, { n: 'tide', x: 150, y: 52, w: 128, h: 150, sk: -8, d: 120, dir: 1 }, { n: 'wren', x: 284, y: 36, w: 128, h: 150, sk: 9, d: 240, dir: -1 }];
  function shotC(g, t) {
    var W = 427, H = 240, a = t - T.crew0, sh = shakeAt(t, T.crew0 + 60, 260, 3, 9);
    px(g, 0, 0, W, H, TI.lo); g.globalAlpha = 0.55; rays(g, t, W / 2, 20, 22, 500, TI.c, t / 2600); g.globalAlpha = 1;
    PANELS.forEach(function (P, i) {
      var pa = a - P.d; if (pa < 0) return; var u = seg(pa, 0, 150), slide = R((1 - eo(u)) * 250 * P.dir), over = pa > 150 && pa < 250 ? R(Math.sin(Math.PI * (pa - 150) / 100) * 5) * P.dir : 0;
      var push = R(pa / 220), x = P.x + sh[0] + (i - 1) * push * -0, y = P.y + slide - over + sh[1] - push;   /* a slow push upward keeps the page alive */
      var pts = [[x + P.sk, y], [x + P.w + P.sk, y + 4], [x + P.w - P.sk, y + P.h], [x - P.sk, y + P.h - 4]];
      var grow = function (q, d) { var cx = x + P.w / 2, cy = y + P.h / 2; return q.map(function (p) { return [cx + (p[0] - cx) * (1 + d / 60), cy + (p[1] - cy) * (1 + d / 70)]; }); };
      poly(g, grow(pts, 3), INK); poly(g, grow(pts, 1.6), CREAM); poly(g, pts, i === 1 ? TI.mid : TI.c);
      g.save(); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var k = 1; k < 4; k++) g.lineTo(pts[k][0], pts[k][1]); g.closePath(); g.clip();
      var cx = x + P.w / 2, cy = y + P.h * 0.45, sp = (pa / 40) % 20; for (var l = 0; l < 18; l++) { var an = l / 18 * PI2 + hash(i, l) * 0.2, r0 = 36 + ((sp + l * 7) % 20); line(g, cx + Math.cos(an) * r0, cy + Math.sin(an) * r0, cx + Math.cos(an) * 150, cy + Math.sin(an) * 150, rgba('#FFE0E8', 0.5), 2); }
      /* two beats of acting: surprise (wow), then the cheer (tears of joy), with a jolt and a 2-frame bounce */
      var im = BUSTS[P.n], cheer = pa >= 420, col = cheer ? 2 : 1, ca = pa - 420, jolt = pa < 66 ? 6 : pa < 132 ? -3 : 0;
      if (cheer) jolt = ca < 66 ? -5 : ca < 132 ? 2 : (Math.floor(ca / 133) % 2 ? -2 : 0);
      if (im && im.width) g.drawImage(im, col * 96, 0, 96, 112, R(x + P.w / 2 - 48), R(y + P.h - 112 + jolt + 3), 96, 112);
      g.restore();
      if (cheer && ca < 400) burst(g, cx, y + 20, ca, 12, ['#FFD34D', CREAM, TI.hi], 300 + i, 1.4, 400, 10);
    });
    /* the cause of the cheer hangs over the page: the S seal */
    var SA = sealArt(6, 1.3); g.drawImage(SA.c, R(W / 2 - SA.r), R(30 - SA.r + sh[1]));
  }
  function shotCUI(c, t, S) { S.text(c, 'S', 640, 30 * 3 + 2, 78, CREAM, INK); }

  /* ======================================================== the frame */
  var PIECE = {
    dur: T.end, T: T,
    boot: function () { var P = this; window.PEOPLE.ready(function () { var go = function () { fetch(wbase + 'w2meta.json').then(function (r) { return r.json(); }).then(function (mj) { WMETA = mj[TI.key]; loadW(go2); }); }; var go2 = function () { try { bakeW(); bakeWorld(); bakeChest(); wpix(HOLD_ANG); wpix(0);
          U0 = WSRC.gy - WSRC.guard; U1 = WSRC.gy - WSRC.top;   /* w2: the temper's F..S span = the mask's span (guard -> tip) */ capSpr('victory', 2); for (var k = 6; k <= 10; k++) capSpr('victory', k); ok = true; window.F4WEAPON = P;   /* f4 */ } catch (e) { ERR.push(String(e.stack || e)); console.error(e); } }; if (DJ.ready) go(); else DJ.boot(go); }); },
    draw: function (c, t, S) {
      if (!ok) { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); S.text(c, 'LOADING', 640, 360, 40, '#888'); return; }
      try {
        c.imageSmoothingEnabled = false;
        if (t < T.cut1) { var g = S.shot(4); shotA(g, t); S.present(c, 4); }
        else if (t >= T.crew0 && t < T.crew1) { var g3 = S.shot(3); shotC(g3, t); S.present(c, 3); shotCUI(c, t, S); }
        else { var g6 = S.shot(6); shotH(g6, t); S.present(c, 6); shotHUI(c, t, S); }
        /* A -> H is a plain cut on motion (the sword leaves the top of A, enters the top of H): v3 had 2 dark frames here, which made 4 brightness flips in 0.4 s with the catch impact */
      } catch (e) { ERR.push(String(e.stack || e)); c.fillStyle = '#f00'; c.font = '20px monospace'; c.fillText(String(e), 20, 20); }
    }
  };
  STAGE.ready(function () { PIECE.boot(); });
  window.F4W = { T: T, err: ERR, oneIn: ONE_IN, size: function () { var s = capSpr('victory', 6); return { top: s.bb.t, feet: 130, px6: (130 - s.bb.t) * 6 }; } };
})();
