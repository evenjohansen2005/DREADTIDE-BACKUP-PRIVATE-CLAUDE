/* Brief 041, builder "emblem": one list of 28 button icons (+3 alternates for six hard ones) in two directions.
   Every icon is ONE function over a tiny raster API in 0..100 units. It is rasterised NATIVELY at each art grid
   (12, 16, 22 px, shown x2 = 24 / 32 / 44 css px), so every size is real whole pixels, never a scaled picture.
   A = EMBLEM: a coloured rounded tile per button family, the icon cut as ONE cream silhouette (negative space for detail), a 1 px tile-dark drop shadow.
   B = JEWEL: no tile; the object is split into coloured PARTS, each part shaded by rule: rim light on top/left edges, shadow on bottom/right,
       two facets split on the diagonal, an inner glow deeper inside, a white specular, and an outline in the part's own darkest hue.
   window.ICONS: { list, alts, render(id, set, N, opts) -> canvas, FAM, ramps } */
(function () {
  'use strict';
  var INK = '#140A06';
  var RAMP = { // ink, dark, mid, light, high, spec
    gold: ['#3A1E04', '#B8650E', '#F0A020', '#FFD040', '#FFF090', '#FFFFFF'],
    red: ['#3A0610', '#A81430', '#E8304A', '#FF6C78', '#FFB4B4', '#FFFFFF'],
    blue: ['#081838', '#1A4CB0', '#2F86F0', '#6CC0FF', '#BDEBFF', '#FFFFFF'],
    cyan: ['#04282E', '#0E7C8C', '#1EC4D0', '#6CF0EC', '#C8FFF8', '#FFFFFF'],
    green: ['#06280E', '#178A3A', '#2CC458', '#78F080', '#D0FFB8', '#FFFFFF'],
    purple: ['#1E0838', '#6A24B8', '#A050F0', '#CC90FF', '#F0D8FF', '#FFFFFF'],
    pink: ['#3A0624', '#B81E6A', '#F04C9C', '#FF8CC4', '#FFD0E8', '#FFFFFF'],
    orange: ['#3A1404', '#C04A10', '#F57A1E', '#FFAE48', '#FFE0A0', '#FFFFFF'],
    wood: ['#1E0E04', '#6A3A16', '#A0602A', '#CC8A48', '#F0C084', '#FFF0D0'],
    steel: ['#141824', '#5A6680', '#98A8C4', '#D0DCEE', '#F4F8FF', '#FFFFFF'],
    skin: ['#2A1206', '#B86A3C', '#E8A070', '#FFC89A', '#FFE6C8', '#FFFFFF'],
    cream: ['#2A1A0A', '#C8A468', '#EED7A0', '#FFF0C8', '#FFFBE8', '#FFFFFF'],
    pearl: ['#2A1A2E', '#B898C0', '#E4D4EE', '#FFF4FF', '#FFFFFF', '#FFFFFF'],
    dark: ['#080810', '#1C2030', '#2C3248', '#424C6A', '#66729A', '#A8B4D8'],
    white: ['#2A1A0A', '#D8D0C0', '#FFF8EC', '#FFFFFF', '#FFFFFF', '#FFFFFF']
  };
  /* A: one tile colour per button family (dark, base, light). Cream glyph. */
  var FAM = {
    skill: { name: 'skill slots', t: ['#0B5C58', '#139488', '#4CCABA'] },
    nav: { name: 'navigation', t: ['#1A3A88', '#2C5CC4', '#5C8EEA'] },
    act: { name: 'actions', t: ['#17602A', '#2A9642', '#62C86E'] },
    cur: { name: 'currencies', t: ['#7E3A0C', '#BC6018', '#EC9440'] },
    mark: { name: 'marks', t: ['#7C1020', '#C02636', '#EE5C66'] }
  };
  var CREAM = '#FFF2D2';

  /* ------------------------------------------------------------ the raster API (units 0..100 mapped onto pixels a0..a1) */
  function G(N, a0, a1) {
    var ops = [], k = (a1 - a0) / 100, g = { N: N, px: 1 / k };
    function add(f, p) { ops.push([f, p]); }
    g.circ = function (cx, cy, r, p) { add(function (u, v) { var x = u - cx, y = v - cy; return x * x + y * y <= r * r; }, p); };
    g.ell = function (cx, cy, rx, ry, p) { add(function (u, v) { var x = (u - cx) / rx, y = (v - cy) / ry; return x * x + y * y <= 1; }, p); };
    g.rect = function (x, y, w, h, p) { add(function (u, v) { return u >= x && u <= x + w && v >= y && v <= y + h; }, p); };
    g.rr = function (x, y, w, h, r, p) { add(function (u, v) { if (u < x || u > x + w || v < y || v > y + h) return false; var dx = Math.max(x + r - u, 0, u - (x + w - r)), dy = Math.max(y + r - v, 0, v - (y + h - r)); return dx * dx + dy * dy <= r * r; }, p); };
    g.poly = function (P, p) { add(function (u, v) { var c = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++) { var xi = P[i][0], yi = P[i][1], xj = P[j][0], yj = P[j][1]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) c = !c; } return c; }, p); };
    g.line = function (x1, y1, x2, y2, w, p) { var W = Math.max(w, g.px * 1.05) / 2, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1;
      add(function (u, v) { var t = ((u - x1) * dx + (v - y1) * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; var ex = u - x1 - t * dx, ey = v - y1 - t * dy; return ex * ex + ey * ey <= W * W; }, p); };
    g.ring = function (cx, cy, ro, ri, p) { ri = Math.min(ri, ro - g.px * 1.05); add(function (u, v) { var x = u - cx, y = v - cy, d = x * x + y * y; return d <= ro * ro && d >= ri * ri; }, p); };
    g.arc = function (cx, cy, r, w, a0, a1, p) { var W = Math.max(w, g.px * 1.05) / 2;
      add(function (u, v) { var x = u - cx, y = v - cy, d = Math.sqrt(x * x + y * y); if (Math.abs(d - r) > W) return false; var a = Math.atan2(y, x) * 180 / Math.PI; a = (((a - a0) % 360) + 360) % 360; return a <= a1 - a0; }, p); };
    g.star = function (cx, cy, ro, ri, n, rot, p) { var P = []; for (var i = 0; i < n * 2; i++) { var a = (rot + i * 180 / n) * Math.PI / 180, r = i % 2 ? ri : ro; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } g.poly(P, p); };
    /* an arrow head at (x, y) pointing along (dx, dy) */
    g.head = function (x, y, dx, dy, len, half, p) { var l = Math.sqrt(dx * dx + dy * dy); dx /= l; dy /= l; var nx = -dy, ny = dx;
      g.poly([[x + dx * len, y + dy * len], [x - dx * len * 0.15 + nx * half, y - dy * len * 0.15 + ny * half], [x - dx * len * 0.15 - nx * half, y - dy * len * 0.15 - ny * half]], p); };
    g.raster = function () {
      var out = new Int8Array(N * N), i, j, a, b, n;
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
        var cnt = {}, filled = 0, erased = 0, best = 0, bn = 0;
        for (a = 0; a < 4; a++) for (b = 0; b < 4; b++) {
          var u = (i + (a + 0.5) / 4 - a0) / k, v = (j + (b + 0.5) / 4 - a0) / k, hit = -1;
          for (n = ops.length - 1; n >= 0; n--) if (ops[n][0](u, v)) { hit = ops[n][1]; break; }
          if (hit === 0) erased++; else if (hit > 0) { filled++; cnt[hit] = (cnt[hit] || 0) + 1; }
        }
        if (erased >= 6 || filled < 7) continue;
        for (var key in cnt) if (cnt[key] > bn) { bn = cnt[key]; best = +key; }
        out[j * N + i] = best;
      }
      return out;
    };
    return g;
  }

  /* ------------------------------------------------------------ shared pieces */
  function person(g, cx, cy, r, pb, ph, pc) { g.ell(cx, cy + r * 2.2, r * 1.8, r * 1.3, pb); g.circ(cx, cy, r, ph); if (pc) g.ell(cx, cy - r * 0.5, r * 1.1, r * 0.66, pc); }
  function halo(g, cx, cy, r, gap) { g.circ(cx, cy, r + gap, 0); g.ell(cx, cy + r * 2.2, r * 1.8 + gap, r * 1.3 + gap, 0); }
  function chevron(g, y, p) { g.poly([[8, y + 26], [50, y - 6], [92, y + 26], [92, y + 42], [50, y + 12], [8, y + 42]], p); }

  /* ------------------------------------------------------------ THE LIST. d(g, S, opt): S = 'A' or 'B'. pal: part -> ramp (B). */
  var L = [
    { id: 'fist', name: 'fighting style', fam: 'skill', pal: [0, 'skin', 'red', 'skin', 'skin'], d: function (g, S) {
      /* REDRAWN after the 24 px check: in A the wrist block read as a monitor stand. A = a big knuckle fist, no wrist, thumb as a wedge. */
      if (S === 'A') {
        g.rr(8, 28, 84, 64, 14, 1);
        [20, 40, 60, 80].forEach(function (x) { g.circ(x, 28, 12, 1); });
        g.line(30, 20, 30, 40, 5, 0); g.line(50, 20, 50, 40, 5, 0); g.line(70, 20, 70, 40, 5, 0);
        g.line(4, 56, 60, 56, 7, 0); g.line(60, 56, 70, 76, 7, 0);
        return;
      }
      g.rr(20, 38, 60, 40, 12, 1);
      for (var k = 0; k < 4; k++) g.rr(14 + k * 18, 16, 19, 36, 8, k % 2 ? 3 : 1);
      g.rr(12, 50, 50, 17, 8, 4);
      g.rect(28, 78, 44, 20, 2);
    } },
    { id: 'sword', name: 'weapon', fam: 'skill', pal: [0, 'steel', 'gold', 'wood', 'white'], d: function (g, S) {
      g.poly([[28, 60], [82, 8], [93, 7], [92, 18], [40, 72]], 1);
      if (S === 'B') g.line(40, 58, 84, 15, 4, 4);
      if (S === 'A') g.line(18, 50, 50, 82, 20, 0);
      g.line(20, 53, 47, 80, 12, 2);
      g.line(11, 89, 30, 70, 10, 3);
      g.circ(10, 90, 9, 2);
    } },
    { id: 'fruit', name: 'fruit', fam: 'skill', pal: [0, 'orange', 'green', 'wood', 'red'], d: function (g, S) {
      g.circ(50, 57, 38, 1);
      g.line(50, 24, 55, 8, 7, 3);
      g.poly([[52, 18], [66, 2], [96, 4], [80, 22]], 2);
      if (S === 'A') g.line(50, 20, 80, 22, 4, 0);
      g.arc(52, 58, 16, 8, 160, 400, S === 'A' ? 0 : 4);
    } },
    { id: 'ultimate', name: 'ultimate', fam: 'skill', pal: [0, 'orange', 'gold', 'white'], hard: 1, d: function (g, S) {
      /* REDRAWN: A's burst + cut bolt turned to mush at 24 px. A = one huge bolt with a spark; B keeps the burst behind the bolt. */
      var bolt = [[58, 8], [26, 56], [47, 56], [40, 94], [76, 40], [55, 40], [66, 8]];
      if (S === 'A') { g.poly([[60, 0], [14, 60], [44, 60], [34, 100], [88, 36], [58, 36], [74, 0]], 1); g.star(18, 18, 16, 5, 4, 0, 1); g.star(86, 80, 11, 4, 4, 0, 1); return; }
      g.star(50, 50, 50, 30, 7, -90, 1);
      g.poly(bolt.map(function (q) { return [50 + (q[0] - 50) * 1.2, 50 + (q[1] - 50) * 1.08]; }), 2); g.poly(bolt, 3);
    } },
    { id: 'wheel', name: 'menu (ship\'s wheel)', fam: 'nav', pal: [0, 'wood', 'gold'], d: function (g, S) {
      for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4; g.line(50, 50, 50 + Math.cos(a) * 44, 50 + Math.sin(a) * 44, 8, 1); g.circ(50 + Math.cos(a) * 43, 50 + Math.sin(a) * 43, 7.5, 1); }
      g.ring(50, 50, 32, 21, 1);
      g.circ(50, 50, 11, 2);
    } },
    { id: 'hero', name: 'hero', fam: 'nav', pal: [0, 'cyan', 'skin', 'orange', 'dark'], d: function (g, S) {
      g.ell(50, 100, 40, 28, 1);
      if (S === 'A') { g.circ(50, 54, 28, 0); }
      g.circ(50, 54, 22, 2);
      g.poly([[24, 56], [20, 32], [30, 34], [28, 14], [42, 24], [50, 2], [60, 22], [72, 12], [72, 32], [82, 30], [77, 56], [72, 42], [28, 42]], 3);
      if (S === 'B') { g.rect(39, 52, 5, 8, 4); g.rect(56, 52, 5, 8, 4); }
      else { g.rect(38, 52, 6, 9, 0); g.rect(56, 52, 6, 9, 0); }
    } },
    { id: 'crew', name: 'crew', fam: 'nav', pal: [0, 'red', 'skin', 'blue', 'skin', 'green', 'skin', 'orange', 'red', 'skin', 'gold'], hard: 1, d: function (g, S) {
      /* REDRAWN: three overlapping busts were one blob at 24 px. Now three clear heads in a row, the middle one higher, bodies split by gaps. */
      var H = [[18, 36, 14, 1, 2, 7], [50, 28, 16, 5, 6, 8], [82, 36, 14, 3, 4, 10]];
      H.forEach(function (h) { if (S === 'A') g.rr(h[0] - h[2] * 1.25, h[1] + h[2] * 1.2, h[2] * 2.5, 60, h[2] * 0.9, h[3]); else g.ell(h[0], h[1] + h[2] * 2.5, h[2] * 1.45, h[2] * 1.5, h[3]); });
      if (S === 'A') { g.line(34, 50, 34, 100, 6, 0); g.line(66, 50, 66, 100, 6, 0); }
      H.forEach(function (h) { g.circ(h[0], h[1], h[2] + (S === 'A' ? 4 : 2), 0); g.circ(h[0], h[1], h[2], h[4]); if (S === 'B') g.ell(h[0], h[1] - h[2] * 0.5, h[2] * 1.1, h[2] * 0.62, h[5]); });
      
    } },
    { id: 'book', name: 'collection (book)', fam: 'nav', pal: [0, 'red', 'red', 'cream', 'gold'], d: function (g, S) {
      g.rect(80, 14, 9, 74, 3);
      g.rr(20, 8, 64, 84, 6, 1);
      g.rr(12, 8, 18, 84, 5, 2);
      if (S === 'A') { g.line(30, 10, 30, 90, 4, 0); g.line(88, 16, 88, 86, 2, 0); }
      g.star(57, 48, 22, 10, 5, -90, S === 'A' ? 0 : 4);
    } },
    { id: 'shipup', name: 'ship upgrades', fam: 'nav', pal: [0, 'wood', 'cream', 'wood', 'green'], d: function (g, S) {
      g.poly([[4, 60], [96, 60], [82, 90], [18, 90]], 1);
      g.line(38, 10, 38, 62, 7, 3);
      g.poly([[34, 12], [34, 54], [6, 54]], 2);
      if (S === 'A') g.line(2, 60, 98, 60, 4, 0);
      g.poly([[70, 2], [96, 28], [81, 28], [81, 52], [59, 52], [59, 28], [44, 28]], 4);
    } },
    { id: 'board', name: 'bounty board', fam: 'nav', pal: [0, 'wood', 'cream', 'cream', 'red', 'red', 'wood'], d: function (g, S) {
      g.rect(16, 66, 11, 32, 6); g.rect(73, 66, 11, 32, 6);
      g.rr(6, 6, 88, 64, 5, 1);
      g.rect(15, 16, 32, 42, S === 'A' ? 0 : 2); g.rect(55, 20, 30, 38, S === 'A' ? 0 : 3);
      if (S === 'B') { g.rect(21, 28, 20, 4, 1); g.rect(21, 38, 20, 4, 1); g.rect(60, 32, 20, 4, 1); g.rect(60, 42, 20, 4, 1); }
      g.circ(31, 17, 6, S === 'A' ? 1 : 4); g.circ(70, 21, 6, S === 'A' ? 1 : 5);
    } },
    { id: 'shop', name: 'shop', fam: 'nav', pal: [0, 'red', 'white', 'wood', 'wood', 'gold', 'green'], d: function (g, S) {
      g.rect(14, 34, 9, 60, 3); g.rect(77, 34, 9, 60, 3);
      g.rect(6, 64, 88, 30, 4);
      for (var k = 0; k < 6; k++) { var x = 6 + k * 14.67; g.rect(x, 8, 14.67, 26, S === 'B' ? (k % 2 ? 2 : 1) : 1); g.circ(x + 7.33, 34, 7.33, S === 'B' ? (k % 2 ? 2 : 1) : 1); }
      if (S === 'A') { g.line(4, 46, 96, 46, 3, 0); g.line(4, 64, 96, 64, 4, 0); }
      g.circ(38, 56, 8, 5); g.circ(60, 56, 8, 6);
    } },
    { id: 'fishing', name: 'fishing', fam: 'nav', pal: [0, 'blue', 'steel', 'dark', 'blue'], d: function (g, S) {
      g.ell(58, 70, 32, 19, 1);
      g.poly([[84, 70], [99, 50], [99, 90]], S === 'B' ? 4 : 1);
      if (S === 'A') g.line(86, 56, 86, 84, 4, 0);
      g.circ(40, 65, 5, S === 'A' ? 0 : 3);
      g.line(18, 0, 18, 46, 5, 2);
      g.arc(27, 48, 9, 6, 0, 180, 2);
      g.line(36, 48, 36, 40, 5, 2);
    } },
    { id: 'settings', name: 'settings', fam: 'nav', pal: [0, 'steel', 'steel'], d: function (g, S) {
      for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4 + Math.PI / 8, c = Math.cos(a), s = Math.sin(a), n = 9;
        g.poly([[50 + c * 26 - s * n, 50 + s * 26 + c * n], [50 + c * 46 - s * n * 0.8, 50 + s * 46 + c * n * 0.8], [50 + c * 46 + s * n * 0.8, 50 + s * 46 - c * n * 0.8], [50 + c * 26 + s * n, 50 + s * 26 - c * n]], 1); }
      g.circ(50, 50, 33, 1);
      g.circ(50, 50, 13, 0);
    } },
    { id: 'sound', name: 'sound on / off', fam: 'nav', pal: [0, 'cream', 'cream', 'cyan', 'red'], toggle: 1, d: function (g, S, off) {
      g.rr(6, 34, 22, 32, 3, 1);
      g.poly([[24, 34], [52, 10], [52, 90], [24, 66]], 2);
      if (S === 'A') g.line(26, 32, 26, 68, 3, 0);
      if (!off) { g.arc(54, 50, 18, 9, -55, 55, 3); g.arc(54, 50, 36, 9, -55, 55, 3); }
      else { g.line(64, 34, 94, 66, 11, 4); g.line(94, 34, 64, 66, 11, 4); }
    } },
    { id: 'back', name: 'back', fam: 'nav', pal: [0, 'cream'], d: function (g) {
      g.poly([[6, 50], [48, 10], [48, 32], [94, 32], [94, 68], [48, 68], [48, 90]], 1);
    } },
    { id: 'restart', name: 'restart', fam: 'nav', pal: [0, 'cream'], d: function (g) {
      g.arc(52, 54, 32, 15, -10, 235, 1);
      var a = 235 * Math.PI / 180, x = 52 + Math.cos(a) * 32, y = 54 + Math.sin(a) * 32;
      g.head(x, y, -Math.sin(a), Math.cos(a), 30, 22, 1);
    } },
    { id: 'roll', name: 'roll (barrel)', fam: 'act', pal: [0, 'wood', 'steel', 'wood', 'wood'], d: function (g, S) {
      g.ell(50, 50, 36, 48, 1);
      g.rect(14, 4, 72, 92, 0); g.rr(18, 4, 64, 92, 14, 1);
      g.ell(50, 50, 36, 46, 1); g.rect(0, 0, 100, 3, 0); g.rect(0, 97, 100, 3, 0);
      if (S === 'B') { g.rect(38, 4, 10, 92, 3); g.rect(62, 4, 8, 92, 4); }
      g.rect(10, 22, 80, 10, S === 'A' ? 0 : 2); g.rect(10, 68, 80, 10, S === 'A' ? 0 : 2);
      if (S === 'A') { g.rr(18, 25.5, 64, 3, 1, 1); g.rr(18, 71.5, 64, 3, 1, 1); g.line(50, 34, 50, 66, 4, 0); }
    } },
    { id: 'haul', name: 'open the haul', fam: 'act', hard: 1, pal: [0, 'wood', 'red', 'gold', 'gold'], d: function (g, S) { /* REDRAWN twice: an open chest read as a burger or a plant pot at 24-44 px in A; the tied sack is one clear shape. */
      g.circ(50, 64, 34, 1); g.poly([[34, 36], [40, 22], [60, 22], [66, 36]], 1); g.poly([[30, 6], [46, 18], [54, 18], [70, 6], [62, 22], [38, 22]], 1);
      g.rect(34, 20, 32, 7, S === 'A' ? 0 : 2);
      g.circ(86, 88, 12, 0); g.circ(86, 88, 9, 3); g.star(86, 22, 13, 4, 4, 0, S === 'A' ? 1 : 3); } },
    { id: 'horn', name: 'Sea King horn', fam: 'act', pal: [0, 'cream', 'gold', 'dark'], d: function (g, S) {
      var P0 = [8, 92], P1 = [14, 30], P2 = [68, 32];
      function B(t) { var u = 1 - t; return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]; }
      for (var t = 0; t <= 1.001; t += 0.04) { var p = B(t); g.circ(p[0], p[1], 5 + 17 * Math.pow(t, 1.2), 1); }
      g.ell(74, 30, 20, 26, 1);
      (g.N <= 12 ? [] : [0.38, 0.7]).forEach(function (t) { var p = B(t), q = B(t + 0.01), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.sqrt(dx * dx + dy * dy), nx = -dy / l, ny = dx / l, r = 5 + 17 * Math.pow(t, 1.2) + 3;
        g.line(p[0] - nx * r, p[1] - ny * r, p[0] + nx * r, p[1] + ny * r, S === 'A' ? 4 : 7, S === 'A' ? 0 : 2); });
      g.ell(78, 30, 10, 17, S === 'A' ? 0 : 3);
    } },
    { id: 'auto', name: 'auto on / off', fam: 'act', pal: [0, 'cyan', 'cyan', 'red'], hard: 1, toggle: 1, d: function (g, S, off) {
      g.ring(28, 50, 25, 12, 1); g.ring(72, 50, 25, 12, 2);
      if (S === 'A') { g.line(42, 34, 58, 66, 4, 0); }
      g.poly([[44, 37], [56, 37], [58, 64], [46, 64]], 0);
      g.line(40, 34, 60, 66, 9, 1);
      if (off) { g.line(12, 88, 88, 12, 12, 0); g.line(12, 88, 88, 12, 8, 3); }
    } },
    { id: 'claim', name: 'claim', fam: 'act', pal: [0, 'green', 'wood'], d: function (g, S) {
      g.poly([[36, 4], [64, 4], [64, 30], [82, 30], [50, 62], [18, 30], [36, 30]], 1);
      g.poly([[6, 58], [22, 58], [22, 76], [78, 76], [78, 58], [94, 58], [94, 94], [6, 94]], 2);
    } },
    { id: 'coin', name: 'coin', fam: 'cur', pal: [0, 'gold', 'orange', 'gold'], d: function (g, S) {
      g.circ(50, 50, 44, 1);
      g.ring(50, 50, 32, 25, S === 'A' ? 0 : 2);
      g.rect(41, 41, 18, 18, S === 'A' ? 0 : 2);
    } },
    { id: 'pearl', name: 'pearl', fam: 'cur', pal: [0, 'pink', 'pearl', 'pink'], d: function (g, S) {
      g.poly([[2, 60], [98, 60], [86, 84], [66, 96], [34, 96], [14, 84]], 1);
      if (S === 'A') { g.line(34, 66, 38, 96, 4, 0); g.line(66, 66, 62, 96, 4, 0); g.line(50, 66, 50, 96, 4, 0); }
      else { g.line(30, 68, 34, 92, 4, 3); g.line(70, 68, 66, 92, 4, 3); g.line(50, 68, 50, 94, 4, 3); }
      g.circ(50, 38, 34, 0);
      g.circ(50, 38, 28, 2);
      if (S === 'A') g.circ(40, 28, 7, 0);
    } },
    { id: 'gem', name: 'premium gem', fam: 'cur', pal: [0, 'pink', 'pink', 'pink', 'pink', 'pink'], d: function (g, S) {
      /* a cut gem: flat table, crown, long point. Facets = parts (B) or ONE girdle cut + a V at big sizes (A). */
      g.poly([[26, 8], [74, 8], [98, 36], [50, 98], [2, 36]], 1);
      if (S === 'A') { g.line(4, 36, 96, 36, 6, 0); if (g.N >= 16) { g.line(36, 42, 50, 86, 5, 0); g.line(64, 42, 50, 86, 5, 0); } }
      else { g.poly([[2, 36], [98, 36], [50, 98]], 2); g.poly([[30, 36], [70, 36], [50, 98]], 3); g.poly([[26, 8], [50, 8], [40, 36], [14, 36]], 4); }
    } },
    { id: 'bounty', name: 'bounty', fam: 'cur', pal: [0, 'cream', 'dark', 'dark', 'dark', 'red'], hard: 1, d: function (g, S) {
      g.rect(12, 2, 76, 96, 1);
      var c = S === 'A' ? 0 : 2, sm = g.N <= 12;
      if (!sm) g.rect(22, 10, 56, 9, c);
      g.circ(50, sm ? 38 : 42, sm ? 18 : 15, c); g.ell(50, sm ? 84 : 74, 28, sm ? 18 : 13, c); if (!sm) g.rect(18, 74, 64, 6, 1);
      if (!sm) g.rect(26, 82, 48, 7, S === 'A' ? 0 : 5);
    } },
    { id: 'luck', name: 'luck', fam: 'cur', pal: [0, 'green', 'green', 'green', 'green', 'green'], hard: 1, d: function (g, S) {
      g.line(50, 50, 66, 96, 8, 5);
      g.circ(32, 30, 20, 1); g.circ(68, 30, 20, 2); g.circ(32, 64, 20, 3); g.circ(68, 64, 20, 4);
      if (S === 'A') { g.line(50, 6, 50, 88, 6, 0); g.line(8, 47, 92, 47, 6, 0); g.circ(50, 47, 7, 1); }
    } },
    { id: 'elite', name: 'elite', fam: 'mark', pal: [0, 'purple', 'gold'], d: function (g, S) {
      g.poly([[12, 8], [88, 8], [88, 50], [50, 96], [12, 50]], 1);
      g.star(50, 42, g.N <= 12 ? 34 : 27, g.N <= 12 ? 15 : 11, 5, -90, S === 'A' ? 0 : 2);
    } },
    { id: 'boss', name: 'boss', fam: 'mark', pal: [0, 'white', 'red', 'dark'], d: function (g, S) {
      g.poly([[22, 32], [4, 2], [38, 20]], 2); g.poly([[78, 32], [96, 2], [62, 20]], 2);
      g.circ(50, 46, 34, 1); g.rr(30, 62, 40, 32, 6, 1);
      var e = S === 'A' ? 0 : 3;
      g.circ(36, 46, 10, e); g.circ(64, 46, 10, e); g.poly([[50, 60], [44, 70], [56, 70]], e);
      g.line(42, 80, 42, 96, 4, e); g.line(58, 80, 58, 96, 4, e); g.line(50, 80, 50, 96, 4, e);
    } },
    { id: 'new', name: 'new', fam: 'mark', pal: [0, 'red', 'white'], d: function (g, S) {
      if (S === 'B' && g.N <= 12) { g.rr(32, 0, 36, 64, 14, 1); g.circ(50, 84, 15, 1); }
      else if (S === 'B') { var sm = false; g.rr(6, 6, 88, 74, 26, 1); g.poly([[26, 70], [20, 98], [52, 76]], 1); g.rr(sm ? 38 : 42, 12, sm ? 24 : 16, sm ? 38 : 40, 7, 2); g.circ(50, 66, sm ? 11 : 8.5, 2); }
      else { g.rr(36, 4, 28, 62, 12, 1); g.circ(50, 86, 13, 1); }
    } },
    { id: 'locked', name: 'locked', fam: 'mark', pal: [0, 'gold', 'steel', 'dark'], d: function (g, S) {
      g.arc(50, 42, 24, 13, 180, 360, 2); g.rect(19.5, 40, 13, 10, 2); g.rect(67.5, 40, 13, 10, 2);
      g.rr(12, 46, 76, 50, 10, 1);
      var e = S === 'A' ? 0 : 3; g.circ(50, 64, 9, e); g.poly([[45, 66], [55, 66], [58, 86], [42, 86]], e);
    } }
  ];

  /* ------------------------------------------------------------ alternates for the six hardest (3 each) */
  var ALTS = [
    { of: 'ultimate', id: 'ult_spark', name: 'ultimate: big sparkle', fam: 'skill', pal: [0, 'gold', 'white'], d: function (g) { g.star(44, 56, 44, 11, 4, -90, 1); g.star(82, 18, 17, 5, 4, -90, 2); } },
    { of: 'ultimate', id: 'ult_chev', name: 'ultimate: rank up', fam: 'skill', pal: [0, 'cyan', 'cyan', 'gold'], d: function (g) { chevron(g, 58, 1); chevron(g, 32, 2); chevron(g, 6, 3); } },
    { of: 'ultimate', id: 'ult_flame', name: 'ultimate: flame', fam: 'skill', pal: [0, 'orange', 'gold'], d: function (g, S) {
      g.circ(50, 66, 32, 1); g.poly([[19, 62], [30, 26], [40, 38], [50, 2], [62, 32], [72, 20], [81, 62]], 1);
      g.circ(50, 74, 15, S === 'A' ? 0 : 2); g.poly([[36, 72], [44, 48], [50, 56], [56, 36], [64, 72]], S === 'A' ? 0 : 2); } },
    { of: 'haul', id: 'haul_chest', name: 'haul: open chest', fam: 'act', pal: [0, 'wood', 'gold', 'wood', 'gold', 'gold', 'white', 'cyan'], d: function (g, S) {
      /* REDRAWN: too many small parts. Now: a tall open lid, a fat gold dome spilling over, a plain box. */
      g.poly([[10, 46], [18, 6], [82, 6], [90, 46]], 3);
      g.ell(50, 50, 40 + (S === 'A' ? 5 : 1), 22 + (S === 'A' ? 5 : 1), 0);
      g.ell(50, 50, 40, 22, 2);
      if (S === 'B') { g.circ(36, 42, 7, 4); g.poly([[60, 30], [68, 38], [60, 48], [52, 38]], 7); }
      if (S === 'A') g.rect(2, 57, 96, 6, 0);
      g.rr(8, 62, 84, 34, 6, 1);
      if (S === 'A') { g.rect(8, 72, 84, 6, 0); g.circ(36, 40, 6, 0); g.circ(62, 36, 6, 0); }
      else g.rect(42, 62, 16, 18, 5);
    } },
    { of: 'haul', id: 'haul_crate', name: 'haul: crate pops', fam: 'act', pal: [0, 'wood', 'wood', 'wood', 'gold'], d: function (g, S) {
      g.rect(12, 50, 76, 46, 1);
      if (S === 'A') { g.line(16, 54, 84, 92, 4, 0); g.line(12, 72, 88, 72, 3, 0); } else { g.line(18, 56, 82, 90, 6, 2); g.rect(12, 70, 76, 5, 2); }
      g.poly([[8, 36], [84, 22], [88, 32], [12, 46]], 3);
      g.line(50, 2, 50, 14, 7, 4); g.line(22, 6, 30, 18, 7, 4); g.line(78, 4, 70, 14, 7, 4); } },
    { of: 'haul', id: 'haul_pile', name: 'haul: treasure pile', fam: 'act', pal: [0, 'gold', 'gold', 'pink', 'red'], d: function (g, S) {
      g.ell(50, 84, 48, 16, 1); g.circ(30, 70, 16, 1); g.circ(70, 70, 16, 1); g.circ(50, 58, 20, 2);
      if (S === 'A') { g.circ(50, 58, 24, 0); g.circ(50, 58, 20, 1); g.line(4, 74, 96, 74, 3, 0); }
      g.poly([[50, 6], [68, 24], [50, 46], [32, 24]], S === 'A' ? 1 : 3);
      if (S === 'A') g.poly([[50, 14], [60, 24], [50, 36], [40, 24]], 0); } },
    { of: 'luck', id: 'luck_shoe', name: 'luck: horseshoe', fam: 'cur', pal: [0, 'steel', 'dark'], d: function (g, S) {
      g.arc(50, 52, 32, 20, -10, 190, 1); g.rect(8, 14, 20, 40, 1); g.rect(72, 14, 20, 40, 1);
      var e = S === 'A' ? 0 : 2; g.circ(18, 24, 4, e); g.circ(82, 24, 4, e); g.circ(18, 44, 4, e); g.circ(82, 44, 4, e); g.circ(30, 78, 4, e); g.circ(70, 78, 4, e); } },
    { of: 'luck', id: 'luck_die', name: 'luck: die', fam: 'cur', pal: [0, 'white', 'red'], d: function (g, S) {
      g.rr(8, 8, 84, 84, 18, 1); var e = S === 'A' ? 0 : 2;
      [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]].forEach(function (p) { g.circ(p[0], p[1], 9, e); }); } },
    { of: 'luck', id: 'luck_star', name: 'luck: shooting star', fam: 'cur', pal: [0, 'gold', 'gold'], d: function (g) {
      g.line(6, 94, 40, 60, 9, 2); g.line(4, 66, 30, 48, 6, 2); g.line(32, 96, 54, 70, 6, 2); g.star(62, 38, 36, 16, 5, -90, 1); } },
    { of: 'bounty', id: 'bounty_medal', name: 'bounty: medal', fam: 'cur', pal: [0, 'red', 'blue', 'gold', 'white'], d: function (g, S) {
      g.poly([[24, 0], [44, 0], [58, 38], [42, 46]], 1); g.poly([[76, 0], [56, 0], [42, 38], [58, 46]], 2);
      g.circ(50, 64, 36, 0); g.circ(50, 64, 31, 3); g.star(50, 65, 20, 9, 5, -90, S === 'A' ? 0 : 4); } },
    { of: 'bounty', id: 'bounty_target', name: 'bounty: target', fam: 'cur', pal: [0, 'red', 'red', 'white'], d: function (g, S) {
      g.ring(50, 50, 40, 28, 1); g.circ(50, 50, 13, 2);
      g.line(50, 0, 50, 26, 9, 3); g.line(50, 74, 50, 100, 9, 3); g.line(0, 50, 26, 50, 9, 3); g.line(74, 50, 100, 50, 9, 3); } },
    { of: 'bounty', id: 'bounty_scroll', name: 'bounty: sealed scroll', fam: 'cur', pal: [0, 'cream', 'wood', 'dark', 'red'], d: function (g, S) {
      g.rect(20, 14, 60, 72, 1); g.rr(10, 6, 80, 16, 8, 2); g.rr(10, 78, 80, 16, 8, 2);
      if (S === 'A') { g.rect(8, 22, 84, 4, 0); g.rect(8, 74, 84, 4, 0); g.rect(30, 32, 40, 5, 0); g.rect(30, 44, 26, 5, 0); g.circ(60, 58, 12, 0); g.circ(60, 58, 7, 1); }
      else { g.rect(30, 32, 40, 5, 3); g.rect(30, 44, 26, 5, 3); g.circ(60, 58, 12, 4); } } },
    { of: 'crew', id: 'crew_pair', name: 'crew: two', fam: 'nav', pal: [0, 'blue', 'skin', 'blue', 'red', 'skin', 'red'], d: function (g, S) {
      person(g, 32, 40, 19, 1, 2, S === 'B' ? 3 : 2); halo(g, 66, 50, 20, S === 'A' ? 7 : 3); person(g, 66, 50, 20, 4, 5, S === 'B' ? 6 : 5); } },
    { of: 'crew', id: 'crew_crowd', name: 'crew: crowd', fam: 'nav', pal: [0, 'skin', 'red', 'skin', 'blue', 'skin', 'green', 'skin', 'orange', 'skin', 'purple'], d: function (g, S) {
      var gap = S === 'A' ? 6 : 2;
      [[16, 1, 2], [50, 3, 4], [84, 5, 6]].forEach(function (q) { g.circ(q[0], 22, 12, q[1]); g.ell(q[0], 50, 18, 16, q[2]); });
      [[33, 7, 8], [67, 9, 10]].forEach(function (q) { g.circ(q[0], 54, 14 + gap, 0); g.ell(q[0], 88, 22 + gap, 18 + gap, 0); });
      [[33, 7, 8], [67, 9, 10]].forEach(function (q) { g.circ(q[0], 54, 14, q[1]); g.ell(q[0], 88, 22, 18, q[2]); }); } },
    { of: 'crew', id: 'crew_boat', name: 'crew: rowboat', fam: 'nav', pal: [0, 'skin', 'skin', 'skin', 'wood', 'red', 'blue', 'green'], d: function (g, S) {
      g.circ(24, 40, 12, 1); g.circ(50, 32, 13, 2); g.circ(76, 40, 12, 3);
      if (S === 'B') { g.ell(24, 34, 13, 7, 5); g.ell(50, 26, 14, 7, 6); g.ell(76, 34, 13, 7, 7); }
      g.rect(10, 52, 80, 10, S === 'A' ? 1 : 5); if (S === 'A') { g.line(36, 40, 36, 60, 4, 0); g.line(64, 40, 64, 60, 4, 0); g.rect(0, 62, 100, 4, 0); }
      g.poly([[2, 64], [98, 64], [82, 92], [18, 92]], 4); } },
    { of: 'auto', id: 'auto_loop', name: 'auto: loop + play', fam: 'act', pal: [0, 'cyan', 'gold'], d: function (g) {
      g.arc(50, 50, 38, 12, 20, 320, 1); var a = 320 * Math.PI / 180; g.head(50 + Math.cos(a) * 38, 50 + Math.sin(a) * 38, -Math.sin(a), Math.cos(a), 22, 18, 1);
      g.poly([[38, 30], [68, 50], [38, 70]], 2); } },
    { of: 'auto', id: 'auto_ff', name: 'auto: fast-forward', fam: 'act', pal: [0, 'cyan', 'cyan'], d: function (g) {
      g.poly([[4, 18], [50, 50], [4, 82]], 1); g.poly([[48, 18], [96, 50], [48, 82]], 2); } },
    { of: 'auto', id: 'auto_A', name: 'auto: letter A', fam: 'act', pal: [0, 'cyan', 'gold'], d: function (g, S) {
      g.poly([[10, 94], [38, 6], [62, 6], [90, 94], [68, 94], [62, 74], [38, 74], [32, 94]], 1); g.poly([[43, 58], [57, 58], [50, 32]], 0);
      g.star(86, 14, 13, 4, 4, 0, S === 'A' ? 1 : 2); } }
  ];

  var BY = {}; L.concat(ALTS).forEach(function (d) { BY[d.id] = d; });

  /* ------------------------------------------------------------ render */
  function hex(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var cache = {};
  function render(id, S, N, o) {
    o = o || {}; var key = id + S + N + (o.off ? 'o' : '') + (o.grey ? 'g' : '');
    if (cache[key]) return cache[key];
    var d = BY[id], c = cv(N, N), x = c.getContext('2d'), img = x.createImageData(N, N), D = img.data;
    function put(i, j, col) { if (!col) return; var r = hex(col), q = (j * N + i) * 4; D[q] = r[0]; D[q + 1] = r[1]; D[q + 2] = r[2]; D[q + 3] = 255; }
    var i, j;
    if (S === 'A') {
      var t = FAM[d.fam].t, R = N * 0.24, tile = new Int8Array(N * N);
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var px = i + 0.5, py = j + 0.5, dx = Math.max(R - px, 0, px - (N - R)), dy = Math.max(R - py, 0, py - (N - R)); tile[j * N + i] = dx * dx + dy * dy <= R * R + 0.3 ? 1 : 0; }
      var T = function (a, b) { return a >= 0 && b >= 0 && a < N && b < N && tile[b * N + a]; };
      var pad = N * 0.145, g = G(N, pad, N - pad); d.d(g, 'A', o.off); var m = g.raster();
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
        if (!tile[j * N + i]) continue;
        var col;
        if (!T(i - 1, j) || !T(i + 1, j) || !T(i, j - 1) || !T(i, j + 1)) col = INK;
        else if (m[j * N + i]) col = CREAM;
        else if (i > 0 && j > 0 && m[(j - 1) * N + i - 1]) col = t[0];
        else if (!T(i - 2, j) || !T(i, j - 2) || !T(i - 1, j - 1)) col = t[2];
        else if (!T(i + 2, j) || !T(i, j + 2) || !T(i + 1, j + 1)) col = t[0];
        else col = t[1];
        put(i, j, col);
      }
    } else {
      var g2 = G(N, 1, N - 1); d.d(g2, 'B', o.off); var p = g2.raster(), pal = d.pal;
      var at = function (a, b) { return a < 0 || b < 0 || a >= N || b >= N ? 0 : p[b * N + a]; };
      /* distance to the part's edge (1 = edge) */
      var dist = new Int8Array(N * N);
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var v = p[j * N + i]; if (v && (at(i - 1, j) !== v || at(i + 1, j) !== v || at(i, j - 1) !== v || at(i, j + 1) !== v)) dist[j * N + i] = 1; }
      for (var lay = 2; lay < 8; lay++) for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var w = p[j * N + i]; if (!w || dist[j * N + i]) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (e) { return dist[(j + e[1]) * N + i + e[0]] === lay - 1; })) dist[j * N + i] = lay; }
      /* part boxes, specular spot */
      var box = {}, cnt = {};
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var q = p[j * N + i]; if (!q) continue; cnt[q] = (cnt[q] || 0) + 1; var b = box[q] || (box[q] = [i, j, i, j]); b[0] = Math.min(b[0], i); b[1] = Math.min(b[1], j); b[2] = Math.max(b[2], i); b[3] = Math.max(b[3], j); }
      var spec = {};
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var s = p[j * N + i]; if (!s || dist[j * N + i] < 2 || cnt[s] < 10) continue; var sc = i + j; if (!spec[s] || sc < spec[s][2]) spec[s] = [i, j, sc]; }
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
        var P = p[j * N + i];
        if (!P) { var nb = at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1); if (nb) put(i, j, RAMP[pal[nb] || 'gold'][0]); continue; }
        var r = RAMP[pal[P] || 'gold'], B2 = box[P], cx = (B2[0] + B2[2]) / 2, cy = (B2[1] + B2[3]) / 2;
        var up = at(i, j - 1) === P, lf = at(i - 1, j) === P, dn = at(i, j + 1) === P, rt = at(i + 1, j) === P, tone;
        var tl = !up || !lf, br = !dn || !rt;
        if (tl && !br) tone = 4; else if (br && !tl) tone = 1; else if (tl && br) tone = 3;
        else { tone = (i - cx) + (j - cy) < 0 ? 3 : 2; if (dist[j * N + i] >= 3) tone = Math.min(4, tone + 1); }
        if (spec[P] && spec[P][0] === i && spec[P][1] === j) tone = 5;
        if (N >= 22 && spec[P] && spec[P][0] + 1 === i && spec[P][1] === j && dist[j * N + i] >= 2) tone = 5;
        put(i, j, r[tone]);
      }
    }
    if (o.grey) for (var z = 0; z < D.length; z += 4) { var l = (D[z] * 0.3 + D[z + 1] * 0.59 + D[z + 2] * 0.11) * 0.5 + 40; D[z] = l * 0.88; D[z + 1] = l * 0.92; D[z + 2] = l * 1.08; }
    x.putImageData(img, 0, 0);
    return (cache[key] = c);
  }
  window.ICONS = { list: L, alts: ALTS, by: BY, render: render, FAM: FAM, RAMP: RAMP, SIZES: [12, 16, 22] };
})();
