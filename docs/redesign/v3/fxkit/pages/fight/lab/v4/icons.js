/* COPIED 2026-12-14 20:55 UTC from pages/lab/icons/final/ (brief 044): a snapshot for FIGHT v4. Use the navy TILE frame (COMMON 28). */
/* ICON KIT "final" (brief 044). Base = the CHUNKY drawings of icons/chunky (brief 041, the reading winner, 92 %).
   Every icon is written ONCE as shapes in a 24 x 24 authoring frame and rasterised at the target size (24, 32, 44 ...)
   into whole pixels: each part a toy piece with a 3-tone ramp lit from the top-left, a dark line where a piece sits on
   another, a 1-px dark outline round the whole (2 px at 44), ONE white glint.
   NEW here:
     - JEWEL rim light (from icons/emblem B): icons with `jewel` get a bright rim on their bottom-right edge (light
       bouncing from behind), a one-pixel glow ring outside the outline and a 4-point sparkle. Used on coin, pearl,
       gem, bounty coin, the elite marks, boss, new and the rarity pips.
     - Redrawn, three takes each (a / b / c, NOT ranked): Sea King horn, auto, sound, ship's wheel, restart, bounty,
       elite, crew, ship upgrades, collection book, luck (no green: dice, shooting star, gold horseshoe).
   Works in the browser and in node (no DOM needed for render()). */
(function (G) {
  'use strict';
  var INK = '#1A0E08';
  /* 3-tone ramps: light, base, shade. */
  var RAMP = {
    gold: ['#FFF0A0', '#FFC83A', '#D8841A'], red: ['#FF8A7A', '#E8403A', '#A01E30'], blue: ['#9AD8FF', '#3C9CF0', '#1C58B8'],
    green: ['#B0F090', '#4CC850', '#1E8A3C'], wood: ['#E0A060', '#A8642C', '#6A3818'], steel: ['#FFFFFF', '#C8D4E4', '#7888A8'],
    cream: ['#FFFBEA', '#F4E2B4', '#C8A878'], purple: ['#E0A8FF', '#A858F0', '#6A28B8'], pink: ['#FFC0DA', '#F070A8', '#B02868'],
    skin: ['#FFD8B0', '#F0A870', '#C07040'], teal: ['#A0FFF0', '#30C8B8', '#108880'], orange: ['#FFC080', '#F08A28', '#B85010'],
    grey: ['#D8DCE6', '#9AA0B0', '#5A6070'], navy: ['#6A7AC0', '#34408A', '#1C2458'], sky: ['#FFFFFF', '#BDEBFF', '#5AA8E8'],
    pearl: ['#FFFFFF', '#ECE6FA', '#A89CC8'], aqua: ['#C8FFFF', '#3CE0E8', '#1890B0'], glow: ['#FFFFF0', '#FFF0A0', '#F0C040'],
    maroon: ['#C05060', '#8A2236', '#5A1020'], dark: ['#6A6A80', '#3A3A50', '#20202E'], white: ['#FFFFFF', '#F2F4FA', '#B8C4D8'],
    tan: ['#F8D898', '#D8A860', '#9A6A30'], ivory: ['#FFFFF4', '#F2EAD2', '#B8A880'], sea: ['#7FD8FF', '#2E86D8', '#163E8A'],
    serp: ['#9CF0B8', '#2EA87C', '#145A48'], violet: ['#E6CCFF', '#AF5AFF', '#5A2398'],
    /* the rarity ladder (same as the fishing page and the openings toy) */
    r0: ['#F2F5FA', '#C3CBD8', '#6F7890'], r1: ['#C8FFD2', '#50D76E', '#1F7A3A'], r2: ['#BFE0FF', '#3C96FF', '#1A4CA8'],
    r3: ['#E6CCFF', '#AF5AFF', '#5A2398'], r4: ['#FFF0B0', '#FFB428', '#A8600A'], r5: ['#FFC8D6', '#FF3C6E', '#8A1034']
  };
  var FLAT = { ink: INK, woodD: '#6A3818', goldD: '#C87818', pinkD: '#B02868', aquaD: '#1890B0', aquaL: '#C8FFFF', steelD: '#7888A8', redD: '#A01E30', greenD: '#1E8A3C', cream: '#F4E2B4', whiteF: '#FFFFFF', purpleD: '#6A28B8', navyD: '#1C2458', glowF: '#FFF0A0', seaF: '#BDEBFF', eyeY: '#FFE23A', violetD: '#5A2398', violetL: '#E6CCFF', serpD: '#145A48' };

  /* ------------------------------------------------------------ shapes: f(x, y) -> inside? in the 24-unit frame */
  function circ(cx, cy, r) { return function (x, y) { var a = x - cx, b = y - cy; return a * a + b * b <= r * r; }; }
  function ell(cx, cy, rx, ry) { return function (x, y) { var a = (x - cx) / rx, b = (y - cy) / ry; return a * a + b * b <= 1; }; }
  function rect(x0, y0, x1, y1, r) { r = r || 0; return function (x, y) { if (x < x0 || x > x1 || y < y0 || y > y1) return false; if (!r) return true;
    var dx = Math.max(x0 + r - x, 0, x - (x1 - r)), dy = Math.max(y0 + r - y, 0, y - (y1 - r)); return dx * dx + dy * dy <= r * r; }; }
  function poly(p) { return function (x, y) { var c = false, i, j; for (i = 0, j = p.length - 1; i < p.length; j = i++) { var xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c; } return c; }; }
  function seg(x0, y0, x1, y1, w) { return function (x, y) { var dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy, t = l ? ((x - x0) * dx + (y - y0) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    var ex = x0 + t * dx - x, ey = y0 + t * dy - y; return ex * ex + ey * ey <= w * w / 4; }; }
  function path(pts, w) { var f = []; for (var i = 1; i < pts.length; i++) f.push(seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w)); return or.apply(null, f); }
  function ring(cx, cy, r0, r1, a0, a1) { return function (x, y) { var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)); if (d < r0 || d > r1) return false; if (a0 == null) return true;
    var a = (Math.atan2(y - cy, x - cx) * 180 / Math.PI + 360) % 360, s = ((a0 % 360) + 360) % 360; return ((a - s + 360) % 360) <= (a1 - a0); }; }
  function starPts(cx, cy, ro, ri, n, rot) { var p = [], i; rot = (rot == null ? -90 : rot) * Math.PI / 180; for (i = 0; i < n * 2; i++) { var r = i % 2 ? ri : ro, a = rot + i * Math.PI / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
  function star(cx, cy, ro, ri, n, rot) { return poly(starPts(cx, cy, ro, ri, n, rot)); }
  function or() { var f = [].slice.call(arguments); return function (x, y) { for (var i = 0; i < f.length; i++) if (f[i](x, y)) return true; return false; }; }
  function and() { var f = [].slice.call(arguments); return function (x, y) { for (var i = 0; i < f.length; i++) if (!f[i](x, y)) return false; return true; }; }
  function minus(a, b) { return function (x, y) { return a(x, y) && !b(x, y); }; }
  function rot(f, cx, cy, deg) { var a = -deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return function (x, y) { var dx = x - cx, dy = y - cy; return f(cx + dx * c - dy * s, cy + dx * s + dy * c); }; }
  function move(f, dx, dy) { return function (x, y) { return f(x - dx, y - dy); }; }
  function squash(f, cx, cy, sx, sy) { return function (x, y) { return f(cx + (x - cx) / sx, cy + (y - cy) / sy); }; }
  function tube(p0, p1, p2, r0, r1, t0, t1) { var c = [], i, n = 48; t0 = t0 || 0; t1 = t1 == null ? 1 : t1;
    for (i = 0; i <= n; i++) { var t = t0 + (t1 - t0) * i / n, u = 1 - t; c.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]); }
    return function (x, y) { for (var k = 0; k < c.length; k++) { var a = x - c[k][0], b = y - c[k][1]; if (a * a + b * b <= c[k][2] * c[k][2]) return true; } return false; }; }
  function spiral(cx, cy, r0, r1, turns, w, a0) { var p = [], i, n = 90; for (i = 0; i <= n; i++) { var t = i / n, a = (a0 || 0) + t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return path(p, w); }
  function teeth(cx, cy, r0, r1, n, w, off) { var f = []; for (var i = 0; i < n; i++) f.push(rot(rect(cx - w / 2, cy - r1, cx + w / 2, cy - r0, 0.6), cx, cy, (off || 0) + i * 360 / n)); return or.apply(null, f); }
  var SH = { circ: circ, ell: ell, rect: rect, poly: poly, seg: seg, path: path, ring: ring, star: star, starPts: starPts, or: or, and: and, minus: minus, rot: rot, move: move, tube: tube, spiral: spiral, teeth: teeth, squash: squash };

  /* ------------------------------------------------------------ drawing recorder */
  function Rec() { this.parts = []; this.his = []; }
  Rec.prototype.p = function (mat, f, o) { this.parts.push({ mat: mat, f: f, o: o || {} }); return this; };
  Rec.prototype.hole = function (f) { this.parts.push({ mat: 'hole', f: f, o: {} }); return this; };
  Rec.prototype.hi = function (f) { this.his.push(f); return this; };

  var D = {};
  /* extra: { jewel: { rim, glow, spark: [x, y] }, take: 'a'|'b'|'c', of: 'horn', state: 1 } */
  function def(id, label, draw, extra) { D[id] = { id: id, label: label, draw: draw }; if (extra) for (var k in extra) D[id][k] = extra[k]; }
  /* an "off" version of any icon: every material greyed, plus a red slash (or cross) on top */
  var GREY = { ink: 'ink', white: 'white', whiteF: 'whiteF', dark: 'dark', navy: 'dark', woodD: 'steelD', goldD: 'steelD', greenD: 'steelD', steelD: 'steelD', redD: 'steelD', pinkD: 'steelD', aquaD: 'steelD', purpleD: 'steelD', navyD: 'steelD' };
  function offOf(base, label, mark) {
    def(base + 'off', label, function (d) { var g = { p: function (m, f, o) { d.p(GREY[m] || 'grey', f, o); return g; }, hole: function (f) { d.hole(f); return g; }, hi: function () { return g; } };
      D[base].draw(g, SH);
      if (mark === 'x') d.p('red', or(seg(14.8, 8, 21.4, 16, 2.8), seg(21.4, 8, 14.8, 16, 2.8)));
      else d.p('red', seg(3.4, 3.4, 20.6, 20.6, 3.2));
    }, { state: 1 });
  }

  /* ============================================================ SKILL SLOTS (unchanged chunky drawings) */
  def('fist', 'FIGHTING STYLE', function (d) {
    d.p('red', rect(7.5, 18.5, 16.5, 22.5, 1));
    d.p('skin', or(rect(4.5, 8.5, 19.5, 19.5, 3.5), circ(7, 8.6, 2.7), circ(10.6, 7.9, 2.7), circ(14.2, 7.9, 2.7), circ(17.4, 8.9, 2.5)));
    d.p('ink', or(seg(8.8, 7.5, 8.8, 11.2, 0.9), seg(12.4, 7, 12.4, 11.2, 0.9), seg(15.9, 7.5, 15.9, 11.2, 0.9)));
    d.p('skin', rect(4.5, 12, 14, 16.8, 2.4));
    d.hi(rect(6, 6.6, 7.4, 7.6));
  });
  def('sword', 'WEAPON', function (d) {
    d.p('steel', poly([[8, 13], [17.4, 3.6], [21.5, 2.5], [20.4, 6.6], [11, 16]]));
    d.p('wood', seg(8.6, 15.4, 4.6, 19.4, 3));
    d.p('gold', seg(6.3, 11.3, 12.7, 17.7, 3.2));
    d.p('gold', circ(3.8, 20.2, 2.2));
    d.hi(seg(10.6, 12.4, 17, 6, 0.9));
  });
  def('fruit', 'FRUIT', function (d) {
    d.p('purple', circ(12, 13.8, 8.6));
    d.p('pink', spiral(12.3, 14.3, 0.6, 6.4, 1.75, 1.7, 0.4), { line: false });
    d.p('wood', seg(12.2, 6, 13, 2.2, 2));
    d.p('green', poly([[13.6, 4.6], [16.5, 1.8], [21, 2.4], [18.2, 5.6]]));
    d.hi(rect(6.4, 9.6, 8, 11.2));
  });
  def('ult', 'ULTIMATE', function (d) {
    d.p('orange', star(12, 12, 11.4, 7.6, 8, -90));
    d.p('gold', circ(12, 12, 6.4), { line: false });
    d.p('sky', poly([[14.6, 2.4], [6.6, 13.6], [11, 13.6], [8.8, 21.8], [17.6, 9.8], [13, 9.8], [16.6, 2.4]]));
    d.hi(rect(13.4, 4.2, 14.4, 5.4));
  });

  /* ============================================================ NAVIGATION */
  /* SHIP'S WHEEL: handles must read as turned wooden knobs standing OUT of the rim (a gear has square teeth) */
  function wheelHandles(d, cx, cy, n, r0, r1, kr, off, mat, neck) {
    var f = [], k; for (k = 0; k < n; k++) { var a = (off + k * 360 / n) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      f.push(seg(cx + c * r0, cy + s * r0, cx + c * r1, cy + s * r1, neck)); f.push(circ(cx + c * (r1 + kr * 0.4), cy + s * (r1 + kr * 0.4), kr)); }
    d.p(mat, or.apply(null, f));
  }
  function wheelSpokes(cx, cy, n, r, w, off) { var f = [], k; for (k = 0; k < n; k++) { var a = (off + k * 360 / n) * Math.PI / 180; f.push(seg(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, w)); } return or.apply(null, f); }
  def('wheel', "SHIP'S WHEEL (MENU) a: 8 knobs", function (d) {
    wheelHandles(d, 12, 12, 8, 6.4, 8.6, 1.9, 0, 'wood', 1.5);
    d.p('wood', ring(12, 12, 4.6, 6.8));
    d.p('woodD', wheelSpokes(12, 12, 8, 5, 1.3, 0), { line: false });
    d.p('gold', circ(12, 12, 2.4));
    d.hi(rect(10.8, 10.6, 11.8, 11.6));
  }, { take: 'a', of: 'wheel' });
  def('wheel_b', "SHIP'S WHEEL b: 6 long handles, brass rim", function (d) {
    wheelHandles(d, 12, 12, 6, 5.8, 8.8, 2.2, -90, 'wood', 1.8);
    d.p('tan', ring(12, 12, 4.4, 6.6));
    d.p('wood', wheelSpokes(12, 12, 6, 5, 1.6, -90), { line: false });
    d.p('red', circ(12, 12, 2.4));
    d.hi(rect(10.8, 10.6, 11.8, 11.6));
  }, { take: 'b', of: 'wheel' });
  def('wheel_c', "SHIP'S WHEEL c: on its post", function (d) {
    d.p('wood', or(rect(10.2, 14, 13.8, 22, 0.8), rect(5.6, 20.4, 18.4, 23.4, 1)));
    wheelHandles(d, 12, 9.4, 8, 5, 6.9, 1.7, 0, 'wood', 1.4);
    d.p('wood', ring(12, 9.4, 3.4, 5.4));
    d.p('woodD', wheelSpokes(12, 9.4, 8, 3.8, 1.1, 0), { line: false });
    d.p('gold', circ(12, 9.4, 1.8));
    d.hi(rect(10.8, 8, 11.8, 9));
  }, { take: 'c', of: 'wheel' });

  def('hero', 'HERO', function (d) {
    d.p('teal', rect(4.5, 18.4, 19.5, 22.6, 3));
    d.p('skin', ell(12, 13, 6.2, 6.2));
    d.p('orange', poly([[5.2, 13], [3.6, 7.4], [6.4, 8], [6.2, 3.4], [9.6, 5.8], [11.6, 1.4], [13.8, 5.4], [17.4, 2.6], [17.4, 6.6], [20.6, 6.4], [19, 13], [17.6, 9.6], [14.2, 10], [12, 8.4], [9.6, 10.2], [6.6, 9.6]]));
    d.p('ink', or(rect(8.6, 12.4, 9.8, 14.8), rect(14.2, 12.4, 15.4, 14.8)));
    d.p('ink', seg(10.6, 16.9, 13.4, 16.9, 0.9));
    d.hi(rect(8.6, 4.8, 9.6, 5.8));
  });

  /* CREW */
  function headCrew(d, cx, cy, r, hairMat, hat) {
    d.p('skin', circ(cx, cy, r));
    if (hat === 'band') d.p(hairMat, minus(circ(cx, cy, r + 0.3), rect(0, cy - r * 0.15, 24, 24)));
    if (hat === 'spike') d.p(hairMat, poly([[cx - r, cy], [cx - r - 0.6, cy - r * 0.9], [cx - r * 0.4, cy - r * 0.7], [cx - r * 0.2, cy - r * 1.4], [cx + r * 0.3, cy - r * 0.8], [cx + r * 0.9, cy - r * 1.2], [cx + r, cy - r * 0.5], [cx + r + 0.5, cy], [cx + r * 0.5, cy - r * 0.35], [cx, cy - r * 0.5], [cx - r * 0.5, cy - r * 0.3]]));
    if (hat === 'cap') { d.p(hairMat, rect(cx - r * 0.95, cy - r * 1.45, cx + r * 0.95, cy - r * 0.25, 1.2)); d.p(hairMat, rect(cx - r - 1.3, cy - r * 0.45, cx + r + 1.3, cy + r * 0.05 - 0.4, 0.8)); }
    d.p('ink', or(rect(cx - r * 0.5 - 0.5, cy + 0.2, cx - r * 0.5 + 0.6, cy + 1.8), rect(cx + r * 0.5 - 0.6, cy + 0.2, cx + r * 0.5 + 0.5, cy + 1.8)));
  }
  def('crew', 'CREW a: three heads, one shoulder band', function (d) {
    d.p('navy', rect(0.8, 17.2, 23.2, 23.2, 3));
    headCrew(d, 5.4, 12.6, 4.4, 'blue', 'band'); headCrew(d, 18.6, 12.6, 4.4, 'red', 'cap');
    headCrew(d, 12, 11.4, 5.4, 'orange', 'spike');
    d.hi(rect(9.4, 9, 10.4, 10));
  }, { take: 'a', of: 'crew' });
  def('crew_b', 'CREW b: two mates, arm round the shoulder', function (d) {
    d.p('red', rect(12.6, 15.6, 23, 23.4, 3));
    headCrew(d, 17.6, 9.8, 5, 'red', 'band');
    d.p('teal', rect(1, 15.6, 12.4, 23.4, 3));
    d.p('skin', or(seg(7, 18.4, 15.6, 17.2, 2.8), circ(16.2, 17.2, 1.9)));
    headCrew(d, 7, 10.2, 5.4, 'orange', 'spike');
    d.hi(rect(4.6, 7.8, 5.6, 8.8));
  }, { take: 'b', of: 'crew' });
  def('crew_c', 'CREW c: three in a rowboat', function (d) {
    headCrew(d, 5.4, 9.6, 3.8, 'blue', 'band'); headCrew(d, 18.6, 9.6, 3.8, 'red', 'cap'); headCrew(d, 12, 8.4, 4.4, 'orange', 'spike');
    d.p('wood', poly([[1, 12.8], [23, 12.8], [19.6, 21.6], [4.4, 21.6]]));
    d.p('woodD', seg(3, 15.8, 21, 15.8, 1), { line: false });
    d.p('sea', or(rect(0, 21.2, 24, 23.6, 1)));
    d.hi(rect(2.6, 13.4, 3.6, 14.4));
  }, { take: 'c', of: 'crew' });

  /* COLLECTION BOOK */
  def('book', 'COLLECTION a: open album with slots', function (d) {
    d.p('maroon', poly([[1, 6], [12, 7.6], [23, 6], [23, 20.6], [12, 22.4], [1, 20.6]]));
    d.p('cream', poly([[2.4, 4.4], [11.4, 6], [11.4, 20.6], [2.4, 19]]));
    d.p('cream', poly([[12.6, 6], [21.6, 4.4], [21.6, 19], [12.6, 20.6]]));
    d.p('blue', rect(3.8, 7.4, 6.8, 11.4, 0.6)); d.p('purple', rect(7.6, 8, 10.4, 11.8, 0.6));
    d.p('gold', rect(13.6, 8, 16.4, 11.8, 0.6)); d.p('tan', rect(17.4, 7.4, 20.2, 11.2, 0.6), { flat: 1 });
    d.p('red', rect(3.8, 13, 6.8, 16.8, 0.6)); d.p('tan', rect(7.6, 13.4, 10.4, 17.4, 0.6), { flat: 1 });
    d.p('tan', rect(13.6, 13.4, 16.4, 17.4, 0.6), { flat: 1 }); d.p('tan', rect(17.4, 13, 20.2, 16.8, 0.6), { flat: 1 });
    d.hi(rect(4.4, 8, 5.2, 8.8));
  }, { take: 'a', of: 'book' });
  def('book_b', 'COLLECTION b: closed book, star, ribbon', function (d) {
    d.p('red', rect(13.4, 17, 16, 23.4, 0), { line: true });
    d.p('cream', rect(6.4, 3.6, 20.8, 21, 1.2));
    d.p('red', rect(3.2, 2, 18.6, 19.6, 1.8));
    d.p('maroon', rect(3.2, 2, 6.2, 19.6, 1));
    d.p('gold', star(12.6, 10.6, 5.2, 2.2, 5, -90));
    d.p('gold', poly([[14, 19.6], [16.6, 19.6], [16.6, 23.6], [15.3, 22.2], [14, 23.6]]));
    d.hi(rect(7.4, 3.6, 8.6, 4.6));
  }, { take: 'b', of: 'book' });
  def('book_c', 'COLLECTION c: stack of three books, a star on top', function (d) {
    d.p('blue', rect(2.6, 18, 21.4, 22.8, 1));
    d.p('cream', rect(19, 18.8, 21, 22, 0), { line: false });
    d.p('green', rect(4.2, 13.4, 20.4, 18, 1));
    d.p('cream', rect(4.4, 14.2, 6.4, 17.2, 0), { line: false });
    d.p('red', rect(2.8, 8.8, 19.6, 13.4, 1));
    d.p('cream', rect(17.6, 9.6, 19.4, 12.6, 0), { line: false });
    d.p('gold', star(11.6, 4.6, 4.6, 2, 5, -90));
    d.hi(rect(4, 9.6, 5, 10.6));
  }, { take: 'c', of: 'book' });

  /* SHIP UPGRADES */
  function sideShip(d, dx, dy, s) { s = s || 1; var T = function (p) { return p.map(function (q) { return [dx + q[0] * s, dy + q[1] * s]; }); };
    d.p('wood', seg(dx + 9.6 * s, dy + 3 * s, dx + 9.6 * s, dy + 15 * s, 1.6));
    d.p('cream', poly(T([[3.6, 5.2], [14.6, 4.6], [15.4, 13.6], [3.2, 13.6], [4.4, 9.4]])));
    d.p('wood', poly(T([[1.8, 14.6], [21.6, 14.6], [18.6, 21.4], [5, 21.4]])));
  }
  def('ship', 'SHIP UPGRADES a: ship + up-arrow badge', function (d) {
    sideShip(d, -0.6, 1.4, 0.92);
    d.p('green', circ(18.2, 6.4, 5.6));
    d.p('white', poly([[18.2, 2.4], [21.8, 6.6], [19.6, 6.6], [19.6, 10.2], [16.8, 10.2], [16.8, 6.6], [14.6, 6.6]]), { line: false });
    d.hi(rect(4.8, 7.4, 5.8, 8.4));
  }, { take: 'a', of: 'ship' });
  def('ship_b', 'SHIP UPGRADES b: ship + shipwright hammer', function (d) {
    sideShip(d, -0.8, 1.6, 0.92);
    d.p('wood', seg(12.6, 12.4, 20.4, 4.6, 2.2));
    d.p('steel', rot(rect(15.2, 0.6, 23.4, 4.8, 0.8), 19.3, 2.7, -45));
    d.hi(rect(4.8, 7.4, 5.8, 8.4));
  }, { take: 'b', of: 'ship' });
  def('ship_c', 'SHIP UPGRADES c: ship + two up-chevrons', function (d) {
    sideShip(d, -1, 3.4, 0.86);
    d.p('green', or(poly([[13.6, 8.6], [18.6, 3.6], [23.6, 8.6], [23.6, 11.6], [18.6, 6.8], [13.6, 11.6]]), poly([[13.6, 3.6], [18.6, -1.4], [23.6, 3.6], [23.6, 6.6], [18.6, 1.8], [13.6, 6.6]])));
    d.p('glowF', star(20.6, 17, 2.6, 0.8, 4, -90), { line: false });
    d.hi(rect(4.2, 8.4, 5.2, 9.4));
  }, { take: 'c', of: 'ship' });

  def('board', 'BOUNTY BOARD', function (d) {
    d.p('wood', or(rect(4, 13, 6.8, 22.6), rect(17.2, 13, 20, 22.6)));
    d.p('wood', rect(1.6, 2.6, 22.4, 16, 1.6));
    d.p('cream', rect(3.8, 4.6, 11, 14.2, 0.6)); d.p('cream', rect(12.6, 5.8, 20.2, 13.2, 0.6));
    d.p('ink', or(seg(5.6, 9.2, 9.2, 9.2, 0.9), seg(5.6, 11.6, 9.2, 11.6, 0.9), seg(14.4, 9.6, 18.4, 9.6, 0.9), seg(14.4, 11.6, 17, 11.6, 0.9)));
    d.p('red', or(circ(7.4, 6.4, 1.2), circ(16.4, 7.4, 1.2)), { line: false });
    d.hi(rect(3, 3.4, 4, 4.4));
  });
  def('shop', 'SHOP', function (d) {
    d.p('wood', or(rect(4, 9, 5.8, 21), rect(18.2, 9, 20, 21)));
    d.p('wood', rect(2.6, 15.2, 21.4, 21.8, 1));
    d.p('gold', circ(9, 13.2, 2.2)); d.p('green', circ(14.8, 13.2, 2.2));
    d.p('red', or(rect(2, 2.8, 22, 8.6, 1), circ(4, 9, 1.9), circ(12, 9, 1.9), circ(20, 9, 1.9)));
    d.p('cream', or(and(rect(6.1, 2.8, 9.9, 8.6), rect(2, 2.8, 22, 8.6, 1)), circ(8, 9, 1.9), and(rect(14.1, 2.8, 17.9, 8.6), rect(2, 2.8, 22, 8.6, 1)), circ(16, 9, 1.9)), { line: false });
    d.hi(rect(3, 3.6, 4, 4.6));
  });
  def('fishing', 'FISHING', function (d) {
    d.p('steel', seg(4.4, 1.2, 4.4, 12.6, 1.1), { line: false });
    d.p('blue', poly([[16.6, 14.6], [22.6, 9], [22.4, 20.4]]));
    d.p('blue', ell(11.6, 14.6, 8.2, 5.4));
    d.p('blue', poly([[8.4, 10.2], [12.8, 6.4], [15.4, 10.2]]));
    d.p('white', circ(7.4, 13.4, 1.8), { line: false }); d.p('ink', rect(6.6, 12.8, 7.8, 14.2));
    d.p('ink', seg(3.6, 16.2, 5.6, 16.2, 1));
    d.hi(rect(10.6, 11, 11.8, 12));
  });
  def('settings', 'SETTINGS', function (d) {
    d.p('grey', or(circ(12, 12, 7.4), teeth(12, 12, 5, 10.6, 8, 3.6, 0)));
    d.hole(circ(12, 12, 2.8));
    d.hi(rect(7.6, 6.8, 8.6, 7.8));
  });

  /* SOUND: always a loudspeaker, never a bell */
  function speaker(d, mat, face) { d.p(mat || 'cream', or(rect(1.8, 8.2, 7.2, 15.8, 0.8), poly([[6, 8.2], [12.8, 2.8], [12.8, 21.2], [6, 15.8]])));
    if (face) d.p(face, rect(2.8, 9.4, 5.4, 14.6, 0.4), { line: false }); }
  def('sound', 'SOUND ON a: speaker + two waves', function (d) {
    speaker(d, 'cream', 'tan');
    d.p('sky', ring(12.6, 12, 3.6, 5.8, -52, 52)); d.p('sky', ring(12.6, 12, 7.6, 9.8, -56, 56));
    d.hi(rect(2.8, 9.4, 3.8, 10.4));
  }, { take: 'a', of: 'sound' });
  def('sound_b', 'SOUND ON b: dark speaker + three waves', function (d) {
    d.p('navy', or(rect(0.8, 8.4, 6, 15.6, 0.8), poly([[5, 8.4], [10.4, 3.6], [10.4, 20.4], [5, 15.6]])));
    d.p('gold', rect(1.8, 9.6, 3.4, 14.4, 0.4), { line: false });
    d.p('white', ring(10.4, 12, 2.6, 4.2, -55, 55)); d.p('white', ring(10.4, 12, 6, 7.6, -55, 55)); d.p('white', ring(10.4, 12, 9.4, 11, -50, 50));
    d.hi(rect(6.4, 6.4, 7.4, 7.4));
  }, { take: 'b', of: 'sound' });
  def('sound_c', 'SOUND ON c: speaker + music note', function (d) {
    speaker(d, 'cream', 'tan');
    d.p('sky', or(circ(16.4, 17.4, 2.9), rect(17.8, 4, 19.8, 17.4), poly([[17.8, 3], [23.4, 6.2], [23.4, 9.6], [19.8, 7.6]])));
    d.hi(rect(2.8, 9.4, 3.8, 10.4));
  }, { take: 'c', of: 'sound' });
  offOf('sound', 'SOUND OFF (speaker a + red cross)', 'x');

  def('back', 'BACK', function (d) {
    d.p('cream', poly([[1.8, 12], [11, 3], [11, 8.2], [21.8, 8.2], [21.8, 15.8], [11, 15.8], [11, 21]]));
    d.hi(rect(9.4, 6, 10.4, 7));
  });
  /* RESTART (the old one read as a hook: the circle was too open) */
  function circArrow(d, mat, cx, cy, r0, r1, gapA, headLen) {
    d.p(mat, or(ring(cx, cy, r0, r1, gapA, 270), poly([[cx - 1, cy - r1 - 2.4], [cx + headLen, cy - (r0 + r1) / 2], [cx - 1, cy - r0 + 2.4]])));
  }
  def('restart', 'RESTART a: near-full circle arrow', function (d) {
    circArrow(d, 'cream', 12, 12.8, 5, 8.8, -25, 7.6);
    d.hi(rect(4.4, 10.4, 5.4, 11.4));
  }, { take: 'a', of: 'restart' });
  def('restart_b', 'RESTART b: circle arrow round a play mark', function (d) {
    circArrow(d, 'cream', 12, 12.8, 6.4, 9.8, -25, 7);
    d.p('sky', poly([[9.6, 9], [16, 12.8], [9.6, 16.6]]));
    d.hi(rect(3.4, 10.4, 4.4, 11.4));
  }, { take: 'b', of: 'restart' });
  def('restart_c', 'RESTART c: two arrows chasing round', function (d) {
    d.p('cream', or(ring(12, 12, 5.4, 8.8, 200, 335), poly([[19.6, 2.6], [22.4, 11], [14.2, 9.4]])));
    d.p('cream', or(ring(12, 12, 5.4, 8.8, 20, 155), poly([[4.4, 21.4], [1.6, 13], [9.8, 14.6]])));
    d.hi(rect(5.6, 6.6, 6.6, 7.6));
  }, { take: 'c', of: 'restart' });

  /* ============================================================ ACTIONS */
  def('roll', 'ROLL (BARREL)', function (d) {
    var body = and(ell(12, 12.6, 8.4, 10.6), rect(3, 3.4, 21, 21.8));
    d.p('wood', body);
    d.p('woodD', and(body, or(rect(8.4, 0, 9.2, 24), rect(14.8, 0, 15.6, 24))), { line: false });
    d.p('steel', and(body, or(rect(0, 6.4, 24, 8.6), rect(0, 16.4, 24, 18.6))));
    d.p('wood', ell(12, 3.8, 6.2, 1.6));
    d.p('gold', star(19.4, 4, 3.6, 1.3, 4, -90), { line: false });
    d.hi(rect(5.2, 10, 6.2, 12.4));
  });
  def('haul', 'OPEN THE HAUL', function (d) {
    d.p('glow', poly([[12, 11], [3, 1.4], [8.2, 1.4]]), { line: false }); d.p('glow', poly([[12, 11], [9.6, 0.8], [14.4, 0.8]]), { line: false }); d.p('glow', poly([[12, 11], [15.8, 1.4], [21, 1.4]]), { line: false });
    d.p('wood', poly([[4, 6], [20, 6], [21, 11.4], [3, 11.4]]));
    d.p('gold', or(circ(7, 11.4, 2.6), circ(11, 10.6, 2.8), circ(15.4, 10.8, 2.6), circ(18.4, 11.8, 2.2)));
    d.p('wood', rect(2.6, 12.4, 21.4, 21.8, 1.4));
    d.p('gold', rect(2.6, 12.4, 21.4, 14.4, 0.8));
    d.p('gold', rect(10.4, 13.2, 13.6, 18, 0.6)); d.p('ink', rect(11.6, 15, 12.4, 16.8));
    d.hi(rect(9.6, 8.8, 10.6, 9.8));
  });

  /* SEA KING HORN: the monster must be IN it */
  def('horn', 'SEA KING HORN a: horn carved as a sea-serpent head', function (d) {
    d.p('ivory', tube([2.6, 22], [3.4, 13.4], [10, 10.6], 1.5, 3.6));
    d.p('gold', and(tube([2.6, 22], [3.4, 13.4], [10, 10.6], 2, 4.2), rot(rect(0, 15.2, 10, 17), 3.6, 16, -16)));
    d.p('serp', poly([[9, 4], [12, 1], [13.4, 3.6], [15.6, 0.8], [16.8, 3.8], [19, 2]]));
    d.p('serp', poly([[8.4, 6.4], [14, 3.4], [19.6, 3.8], [23.4, 7.4], [17.4, 9.2], [13, 10.2], [8.4, 13.2]]));
    d.p('serp', poly([[10, 12.6], [15, 11.4], [22, 14.6], [17.6, 16.6], [12.6, 16.4], [9.4, 15]]));
    d.p('red', or(poly([[13, 10.2], [17.4, 9.2], [22, 14.2], [15, 11.4]])), { line: false });
    d.p('whiteF', or(poly([[17, 9.2], [18.6, 8.8], [18, 10.8]]), poly([[20, 8.2], [21.4, 7.8], [20.8, 9.8]]), poly([[16, 11.8], [17.6, 12.2], [16.6, 10.4]])), { line: false });
    d.p('eyeY', circ(14.6, 6.2, 1.6), { line: false }); d.p('ink', rect(14.4, 5, 15, 7.4), { line: false });
    d.hi(rect(3.4, 14, 4.4, 15));
  }, { take: 'a', of: 'horn' });
  def('horn_b', 'SEA KING HORN b: a monster eye in the bell', function (d) {
    var P = [[2.6, 22.4], [4.4, 12.4], [11.6, 9.6]];
    d.p('serp', or(tube([12.4, 16.6], [15, 21.6], [19.4, 22.2], 1.6, 0.6), tube([17.4, 15.6], [21.6, 18], [23, 21.8], 1.5, 0.6)));
    d.p('ivory', tube(P[0], P[1], P[2], 1.6, 5.2));
    d.p('gold', and(tube(P[0], P[1], P[2], 2.1, 5.7), rot(rect(0, 15.4, 12, 17.2), 4.6, 16.3, -20)));
    d.p('serp', rot(ell(15.6, 9.4, 4, 7.8), 15.6, 9.4, -24));
    d.p('eyeY', rot(ell(16, 9.2, 2.8, 5.6), 16, 9.2, -24), { line: false });
    d.p('ink', rot(ell(16.2, 9.2, 0.9, 4.2), 16.2, 9.2, -24), { line: false });
    d.p('red', or(rect(13.6, 7.2, 14.4, 8), rect(17.6, 12, 18.4, 12.8)), { line: false });
    d.hi(rect(4.6, 14, 5.6, 15));
  }, { take: 'b', of: 'horn' });
  def('horn_c', 'SEA KING HORN c: horn over a wave and a monster fin', function (d) {
    d.p('serp', poly([[11.6, 19.4], [13.4, 13], [16.4, 7.6], [20.6, 3.4], [23.4, 2.6], [21.8, 7], [22, 12.6], [23.4, 19.4]]));
    d.p('serpD', or(seg(15, 18, 18.6, 7.6, 0.8), seg(18.6, 18.4, 21.4, 6, 0.8)), { line: false });
    d.p('serp', and(ring(6.4, 21.6, 2.6, 5.4, 180, 360), rect(0, 0, 24, 21)));
    d.p('sea', or(rect(0, 18.4, 24, 23.6, 1.2)));
    d.p('seaF', or(seg(2, 19.6, 6, 19.6, 1), seg(10, 19.6, 15, 19.6, 1), seg(18, 19.6, 22, 19.6, 1)), { line: false });
    var P = [[1.6, 13.6], [5.6, 6.6], [12.4, 5.2]];
    d.p('ivory', tube(P[0], P[1], P[2], 1.3, 3.4));
    d.p('gold', and(tube(P[0], P[1], P[2], 1.8, 3.9), rot(rect(0, 8.6, 12, 10.2), 4.6, 9.4, -30)));
    d.p('gold', rot(ell(13, 5, 1.7, 4.2), 13, 5, -12));
    d.p('ink', rot(ell(13.6, 5, 0.7, 3), 13.6, 5, -12), { line: false });
    d.hi(rect(3.4, 9.4, 4.4, 10.4));
  }, { take: 'c', of: 'horn' });

  /* AUTO: not two arrows (read as swap) */
  def('auto', 'AUTO ON a: wind-up key', function (d) {
    d.p('sky', or(ring(12, 12.6, 9.4, 11.4, 205, 300), poly([[13.6, -0.4], [19.4, 2.6], [13.4, 5.2]])));
    d.p('steel', or(rect(10.6, 11, 13.4, 22.6, 0.6), rect(8.4, 13.4, 15.6, 15.6, 0.6)));
    d.p('gold', or(ell(6.2, 9.2, 5, 4.4), ell(17.8, 9.2, 5, 4.4), rect(9.6, 6.6, 14.4, 11.8, 1)));
    d.hole(or(ell(5.8, 9, 1.7, 1.5), ell(18.2, 9, 1.7, 1.5)));
    d.hi(rect(3.4, 7, 4.4, 8));
  }, { take: 'a', of: 'auto' });
  def('auto_b', 'AUTO ON b: a helper glove holding the sword', function (d) {
    d.p('steel', poly([[9, 13], [17.4, 4.4], [21.5, 2.5], [19.6, 6.6], [11, 15]]));
    d.p('gold', seg(7.4, 11.6, 12.4, 16.6, 2.8));
    d.p('white', or(circ(8.2, 15.8, 3.9), rect(4.8, 12.4, 10.4, 18.8, 2)));
    d.p('sky', rect(2, 15.6, 6.2, 21.4, 1.2));
    d.p('steelD', or(seg(6.4, 14.2, 10.2, 14.2, 0.8), seg(6.4, 16.4, 10.2, 16.4, 0.8)), { line: false });
    d.p('glowF', or(star(4, 5, 2.6, 0.8, 4, -90), star(15.6, 18.6, 2.2, 0.7, 4, -90), star(20.6, 14, 1.8, 0.6, 4, -90)), { line: false });
    d.hi(rect(6, 12.8, 7, 13.8));
  }, { take: 'b', of: 'auto' });
  def('auto_c', 'AUTO ON c: sail catching wind + play mark', function (d) {
    d.p('wood', seg(13.4, 1, 13.4, 23.2, 1.8));
    d.p('wood', seg(5.6, 3, 21.4, 3, 1.8));
    d.p('cream', poly([[6.4, 4], [20.6, 4], [22.6, 11], [20.6, 19], [6.4, 19], [8.6, 11.4]]));
    d.p('green', poly([[11.2, 7.4], [18.2, 11.4], [11.2, 15.4]]));
    d.p('sky', or(seg(0.6, 8, 5, 8, 1.4), seg(0.6, 12, 6.4, 12, 1.4), seg(0.6, 16, 5, 16, 1.4)), { line: false });
    d.hi(rect(7.6, 5, 8.6, 6));
  }, { take: 'c', of: 'auto' });
  offOf('auto', 'AUTO OFF (key a, grey + slash)');

  def('claim', 'CLAIM', function (d) {
    d.p('green', path([[3.6, 12.4], [9.2, 18.2], [20.6, 5.2]], 5.2));
    d.hi(rect(18.4, 5.4, 19.4, 6.4));
  });

  /* ============================================================ CURRENCIES (jewel rim light) */
  var GOLDJ = { rim: '#FFF6C8', glow: '#FFD23A', spark: [19.6, 4] };
  def('coin', 'COIN', function (d) {
    d.p('orange', circ(12, 13.4, 9), { line: false });
    d.p('gold', circ(12, 12, 9));
    d.p('goldD', ring(12, 12, 5.6, 6.6), { line: false });
    d.p('goldD', or(seg(12, 7.6, 12, 15.6, 1.4), seg(9.4, 9.8, 14.6, 9.8, 1.2), ring(12, 13, 2.8, 3.9, 20, 160)), { line: false });
    d.hi(rect(6.2, 6.4, 7.4, 7.6));
  }, { jewel: GOLDJ });
  def('pearl', 'PEARL', function (d) {
    var sh = and(ell(12, 16.6, 10.4, 6.4), rect(0, 15.4, 24, 24));
    d.p('pink', sh);
    d.p('pinkD', and(sh, or(seg(12, 23, 5, 15.4, 0.9), seg(12, 23, 12, 15.4, 0.9), seg(12, 23, 19, 15.4, 0.9))), { line: false });
    d.p('pearl', circ(12, 11.4, 6));
    d.hi(rect(8.6, 7.8, 10.2, 9.4));
  }, { jewel: { rim: '#FFE8FF', glow: '#F4D8FF', spark: [18.6, 5.2] } });
  def('gem', 'PREMIUM GEM', function (d) {
    var out = [[12, 1.2], [18.2, 7], [17.2, 17.6], [12, 22.8], [6.8, 17.6], [5.8, 7]];
    d.p('aqua', poly(out));
    d.p('aquaL', poly([[12, 1.2], [5.8, 7], [6.8, 17.6], [9.8, 12]]), { line: false });
    d.p('aquaD', poly([[12, 1.2], [18.2, 7], [17.2, 17.6], [14.2, 12]]), { line: false });
    d.p('aquaD', poly([[6.8, 17.6], [12, 22.8], [17.2, 17.6], [12, 15.6]]), { line: false });
    d.p('aqua', poly([[19.4, 13.6], [22.4, 16.8], [21, 22.4], [17.8, 22.4], [17.6, 17.4]]));
    d.hi(rect(8, 7, 9, 9.4));
  }, { jewel: { rim: '#E8FFFF', glow: '#7FF4FF', spark: [20.4, 4.4] } });

  /* BOUNTY: no wanted poster, no skull card that reads as danger */
  def('bounty', 'BOUNTY a: coin crowned with a pirate skull', function (d) {
    d.p('orange', circ(12, 15.4, 8), { line: false });
    d.p('gold', circ(12, 14.2, 8));
    d.p('goldD', ring(12, 14.2, 5.4, 6.2), { line: false });
    d.p('dark', poly([[3.6, 6.2], [8, 2], [12, 3.4], [16, 2], [20.4, 6.2], [16.4, 7.6], [12, 6.8], [7.6, 7.6]]));
    d.p('red', rect(7.4, 5.6, 16.6, 7, 0.4), { line: false });
    d.p('cream', or(circ(12, 12.8, 3.6), rect(9.8, 14, 14.2, 17.8, 0.8)));
    d.p('dark', or(circ(10.6, 13, 1.1), circ(13.4, 13, 1.1), rect(11.6, 15.4, 12.4, 16.4)), { line: false });
    d.hi(rect(6.8, 9.4, 7.8, 10.4));
  }, { take: 'a', of: 'bounty', jewel: GOLDJ });
  def('bounty_b', 'BOUNTY b: stamped price tag', function (d) {
    d.p('ink', path([[3, 2], [5.6, 5.2], [8.6, 5]], 0.9), { line: false });
    var T = function (f) { return rot(f, 12, 12, -28); };
    d.p('ivory', T(poly([[5, 9.4], [9, 5.4], [21.6, 5.4], [21.6, 18.6], [9, 18.6], [5, 14.6]])));
    d.hole(T(circ(8.4, 12, 1.3)));
    d.p('red', T(ring(15.4, 12, 2.6, 4.4)), { line: false });
    d.p('red', T(or(seg(13.6, 10.2, 17.2, 13.8, 1.1), seg(17.2, 10.2, 13.6, 13.8, 1.1))), { line: false });
    d.p('gold', circ(18.6, 19.6, 3.6));
    d.p('goldD', rect(18.2, 17.8, 19, 21.4), { line: false });
    d.hi(rect(17, 17.6, 17.8, 18.4));
  }, { take: 'b', of: 'bounty' });
  def('bounty_c', 'BOUNTY c: pirate hat on a stack of coins', function (d) {
    d.p('gold', or(ell(12, 21, 8.6, 2.4), rect(3.4, 18.4, 20.6, 21)));
    d.p('gold', or(ell(13, 18, 8.6, 2.4), rect(4.4, 15.4, 21.6, 18)));
    d.p('gold', or(ell(11.4, 15, 8.6, 2.4), rect(2.8, 12.4, 20, 15)));
    d.p('glow', ell(11.4, 12.4, 8, 1.8), { line: false });
    d.p('dark', poly([[1, 10.6], [6, 3.6], [12, 1.4], [18, 3.6], [23, 10.6], [17, 9.2], [12, 10.4], [7, 9.2]]));
    d.p('white', or(circ(12, 5.6, 1.9), rect(11, 6.6, 13, 8)), { line: false });
    d.p('dark', or(rect(11, 5.2, 11.7, 6), rect(12.3, 5.2, 13, 6)), { line: false });
    d.hi(rect(6, 13, 7, 14));
  }, { take: 'c', of: 'bounty', jewel: { rim: '#FFF6C8', glow: '#FFD23A', spark: [21.4, 15] } });

  /* LUCK: no green (COMMON 17) */
  def('luck', 'LUCK a: two dice', function (d) {
    d.p('ivory', rot(rect(1.8, 3.4, 12.6, 14.2, 2), 7.2, 8.8, -14));
    d.p('ivory', rect(10.8, 10.2, 22.2, 21.6, 2.2));
    d.p('ink', or(circ(5.4, 6.4, 1.15), circ(7.4, 8.8, 1.15), circ(9.4, 11.2, 1.15)), { line: false });
    d.p('ink', or(circ(13.8, 13.2, 1.15), circ(19.2, 13.2, 1.15), circ(13.8, 18.6, 1.15), circ(19.2, 18.6, 1.15), circ(16.5, 15.9, 1.15)), { line: false });
    d.hi(rect(12.2, 11.6, 13.2, 12.6));
  }, { take: 'a', of: 'luck' });
  def('luck_b', 'LUCK b: shooting star', function (d) {
    d.p('sky', or(path([[1.6, 22.4], [9.6, 14.4]], 2.6), path([[1.8, 16], [7.2, 12.4]], 1.8), path([[8, 22.2], [11.6, 16.8]], 1.8)), { line: false });
    d.p('gold', star(14.6, 9.4, 8.8, 3.8, 5, -90));
    d.p('glowF', star(22, 19.4, 2.2, 0.7, 4, -90), { line: false });
    d.hi(rect(13.4, 5, 14.4, 6));
  }, { take: 'b', of: 'luck' });
  def('luck_c', 'LUCK c: gold horseshoe', function (d) {
    d.p('gold', or(ring(12, 11, 4.2, 9.4, -5, 185), rect(2.6, 1.6, 7.8, 11.4, 1), rect(16.2, 1.6, 21.4, 11.4, 1)));
    d.p('woodD', or(rect(4.6, 4.2, 5.8, 5.4), rect(4.6, 9, 5.8, 10.2), rect(18.2, 4.2, 19.4, 5.4), rect(18.2, 9, 19.4, 10.2), rect(7.2, 16.8, 8.4, 18), rect(15.6, 16.8, 16.8, 18)), { line: false });
    d.p('glowF', star(12, 3.6, 2.6, 0.8, 4, -90), { line: false });
    d.hi(rect(3.8, 2.6, 4.8, 3.6));
  }, { take: 'c', of: 'luck' });

  /* ============================================================ MARKS (jewel rim light) */
  var VIOJ = { rim: '#F4E4FF', glow: '#C890FF', spark: [20.6, 3.4] };
  def('elite', 'ELITE a: violet shield, double chevron', function (d) {
    d.p('violet', poly([[3.4, 2.6], [20.6, 2.6], [20.6, 12.6], [12, 22.6], [3.4, 12.6]]));
    d.p('white', or(path([[6.8, 8.4], [12, 12.6], [17.2, 8.4]], 2.6), path([[6.8, 13.6], [12, 17.8], [17.2, 13.6]], 2.6)));
    d.hi(rect(5, 4.4, 6.2, 5.6));
  }, { take: 'a', of: 'elite', jewel: VIOJ });
  def('elite_b', 'ELITE b: violet flame round a star', function (d) {
    d.p('violet', poly([[12, 0.8], [15, 5.6], [17.6, 3], [20.6, 10.4], [20, 16.4], [16.8, 21.2], [12, 23], [7.2, 21.2], [4, 16.4], [3.6, 10.2], [6.6, 4.4], [8.8, 8.2]]));
    d.p('violetL', poly([[12, 6], [14.6, 10.6], [16.6, 9.4], [17.4, 15.2], [15.2, 19.6], [12, 20.8], [8.8, 19.6], [6.8, 15.4], [7.6, 11.4], [9.6, 12.8]]), { line: false });
    d.p('white', star(12, 15, 4.4, 1.9, 5, -90));
    d.hi(rect(6.6, 9.4, 7.6, 10.4));
  }, { take: 'b', of: 'elite', jewel: VIOJ });
  def('elite_c', 'ELITE c: violet spiked crown', function (d) {
    d.p('violet', poly([[2.4, 20.6], [1.4, 6.6], [7, 11.6], [12, 2.4], [17, 11.6], [22.6, 6.6], [21.6, 20.6]]));
    d.p('violetD', rect(2.6, 16.4, 21.4, 20.6, 0.6));
    d.p('white', poly([[12, 9.4], [14.2, 12.4], [12, 15.4], [9.8, 12.4]]));
    d.p('violetL', or(circ(6.4, 18.4, 1.1), circ(12, 18.4, 1.1), circ(17.6, 18.4, 1.1)), { line: false });
    d.hi(rect(4, 9.6, 5, 10.6));
  }, { take: 'c', of: 'elite', jewel: VIOJ });
  def('boss', 'BOSS', function (d) {
    d.p('cream', or(tube([6.4, 9], [2, 7], [3, 1.2], 2.4, 0.7), tube([17.6, 9], [22, 7], [21, 1.2], 2.4, 0.7)));
    d.p('red', or(circ(12, 12.6, 7.6), rect(6.4, 12, 17.6, 21.4, 3)));
    d.p('ink', or(poly([[6.8, 10.4], [11, 12.4], [10.4, 14.6], [7.4, 13.8]]), poly([[17.2, 10.4], [13, 12.4], [13.6, 14.6], [16.6, 13.8]])), { line: false });
    d.p('gold', or(rect(8.2, 12, 9.4, 13.2), rect(14.6, 12, 15.8, 13.2)), { line: false });
    d.p('ink', rect(8.4, 16.8, 15.6, 19.6, 0.6), { line: false });
    d.p('whiteF', or(poly([[9.2, 16.8], [11, 16.8], [10.1, 19]]), poly([[13, 16.8], [14.8, 16.8], [13.9, 19]])), { line: false });
    d.hi(rect(8.2, 6.6, 9.4, 7.8));
  }, { jewel: { rim: '#FFC0B0', glow: '#FF5A4A', spark: [21.4, 11.6] } });
  def('new', 'NEW', function (d) {
    d.p('red', circ(12, 12, 9.6));
    d.p('white', or(rect(10.2, 4.6, 13.8, 13.8, 1.4), circ(12, 17.6, 2.1)));
    d.hi(rect(6, 6, 7.2, 7.2));
  }, { jewel: { rim: '#FFC0B0', glow: '#FF7060', spark: [19.8, 3.4] } });
  def('locked', 'LOCKED', function (d) {
    d.p('steel', ring(12, 9.6, 3.6, 6.2, 180, 360));
    d.p('steel', or(rect(5.8, 9, 8.4, 11, 0), rect(15.6, 9, 18.2, 11, 0)));
    d.p('gold', rect(4, 10, 20, 22, 2.2));
    d.p('ink', or(circ(12, 14.6, 1.9), poly([[11.2, 15], [12.8, 15], [13.4, 19.2], [10.6, 19.2]])), { line: false });
    d.hi(rect(5.4, 11.4, 6.6, 12.6));
  });
  /* rarity pips: a cut gem in each colour of the ladder (shown with the jewel rim; sheet only, not in the judges' grid) */
  var RARN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL'], RARG = ['#E8ECF4', '#7CF09A', '#7CC0FF', '#D8A8FF', '#FFD860', '#FF7A9C'];
  RARN.forEach(function (n, k) { var m = 'r' + k;
    def('rar' + k, 'RARITY: ' + n, function (d) {
      d.p(m, poly([[12, 2], [20.6, 9], [12, 22], [3.4, 9]]));
      d.p(m, poly([[12, 2], [16, 9], [12, 9.6], [8, 9]]), { flat: 1, line: false });
      d.hi(rect(8, 7, 9, 8));
    }, { mark: 1, jewel: { rim: RAMP[m][0], glow: RARG[k], spark: [19.4, 3.4] } }); });

  /* ------------------------------------------------------------ order (tiny.png numbers) */
  var SET = ['fist', 'sword', 'fruit', 'ult', 'wheel', 'hero', 'crew', 'book', 'ship', 'board', 'shop', 'fishing', 'settings', 'sound', 'soundoff', 'back', 'restart',
    'roll', 'haul', 'horn', 'auto', 'autooff', 'claim', 'coin', 'pearl', 'gem', 'bounty', 'luck', 'elite', 'boss', 'new', 'locked'];
  var REDRAWN = ['wheel', 'crew', 'book', 'ship', 'sound', 'restart', 'horn', 'auto', 'bounty', 'luck', 'elite'];
  var ORDER = SET.concat(REDRAWN.map(function (k) { return k + '_b'; }), REDRAWN.map(function (k) { return k + '_c'; }));
  var RARITY = RARN.map(function (n, k) { return 'rar' + k; });

  /* ------------------------------------------------------------ rasteriser */
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  /* returns { w, h, px: RGBA } at N x N art pixels. opt: grey, shadow (flat slate), nojewel */
  function render(id, N, opt) {
    opt = opt || {}; N = N || 24;
    var df = D[id], rec = new Rec(); df.draw(rec, SH);
    var parts = rec.parts, idx = new Int16Array(N * N).fill(-1), i, x, y, k = 24 / N;
    for (i = 0; i < parts.length; i++) { var f = parts[i].f, hole = parts[i].mat === 'hole';
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) if (f((x + 0.5) * k, (y + 0.5) * k)) idx[y * N + x] = hole ? -1 : i; }
    var out = new Uint8ClampedArray(N * N * 4), col = new Array(N * N), t = Math.max(1, Math.round(N / 24));
    function at(x, y) { return (x < 0 || y < 0 || x >= N || y >= N) ? -1 : idx[y * N + x]; }
    function put(p, c, a) { var v = hex(c); out[p * 4] = v[0]; out[p * 4 + 1] = v[1]; out[p * 4 + 2] = v[2]; out[p * 4 + 3] = a == null ? 255 : a; }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p = y * N + x, j = idx[p]; if (j < 0) continue;
      var part = parts[j], m = part.mat;
      if (FLAT[m] && !RAMP[m]) { col[p] = FLAT[m]; continue; }
      var r = RAMP[m] || RAMP.grey;
      if (part.o.flat) { col[p] = r[1]; continue; }
      var up = at(x, y - t) === j, dn = at(x, y + t) === j, lf = at(x - t, y) === j, rt = at(x + t, y) === j;
      col[p] = !up ? r[0] : (!dn || !rt) ? r[2] : !lf ? r[0] : r[1];
      if (part.o.line !== false) { var nb = [at(x, y - 1), at(x, y + 1), at(x - 1, y), at(x + 1, y)];
        for (var q = 0; q < 4; q++) if (nb[q] >= 0 && nb[q] < j && parts[nb[q]].mat !== 'ink') { col[p] = INK; break; } } }
    var J = (!opt.nojewel && !opt.grey && !opt.shadow) ? df.jewel : null;
    /* JEWEL rim: the silhouette's bottom-right edge pixels catch a bright back-light */
    if (J) for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var pp = y * N + x; if (idx[pp] < 0 || col[pp] === INK) continue;
      if (at(x + 1, y) < 0 || at(x, y + 1) < 0 || (t > 1 && (at(x + 2, y) < 0 || at(x, y + 2) < 0))) col[pp] = J.rim; }
    rec.his.forEach(function (f) { for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p = y * N + x; if (idx[p] >= 0 && f((x + 0.5) * k, (y + 0.5) * k)) col[p] = '#FFFFFF'; } });
    var outl = new Uint8Array(N * N);
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p2 = y * N + x;
      if (idx[p2] >= 0) put(p2, col[p2]);
      else { var near = false; for (var dy = -t; dy <= t && !near; dy++) for (var dx = -t; dx <= t; dx++) { if (Math.abs(dx) + Math.abs(dy) > t + (t > 1 ? 1 : 0)) continue; if (at(x + dx, y + dy) >= 0) { near = true; break; } }
        if (near) { put(p2, INK); outl[p2] = 1; } } }
    if (J) {
      /* glow: one ring (t px) outside the ink line, half see-through */
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p6 = y * N + x; if (idx[p6] >= 0 || outl[p6]) continue; var g6 = false;
        for (var ey = -t; ey <= t && !g6; ey++) for (var ex = -t; ex <= t; ex++) { if (Math.abs(ex) + Math.abs(ey) > t) continue; var xx = x + ex, yy = y + ey; if (xx >= 0 && yy >= 0 && xx < N && yy < N && outl[yy * N + xx]) { g6 = true; break; } }
        if (g6) put(p6, J.glow, 150); }
      /* the 4-point sparkle */
      var sx = Math.round(J.spark[0] / k), sy = Math.round(J.spark[1] / k), L = t + 1;
      for (var s = -L; s <= L; s++) { [[sx + s, sy], [sx, sy + s]].forEach(function (q) { if (q[0] < 0 || q[1] < 0 || q[0] >= N || q[1] >= N) return; put(q[1] * N + q[0], Math.abs(s) === L ? J.glow : '#FFFFFF'); }); }
    }
    if (opt.grey) for (i = 0; i < N * N; i++) { var l = out[i * 4] * 0.3 + out[i * 4 + 1] * 0.59 + out[i * 4 + 2] * 0.11; l = l * 0.5 + 40; out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = l; }
    if (opt.shadow) for (i = 0; i < N * N; i++) if (out[i * 4 + 3]) { out[i * 4] = 74; out[i * 4 + 1] = 80; out[i * 4 + 2] = 110; out[i * 4 + 3] = 255; }
    return { w: N, h: N, px: out };
  }

  G.ICONKIT = { render: render, defs: D, order: ORDER, set: SET, redrawn: REDRAWN, rarity: RARITY, ramp: RAMP };
  if (typeof module !== 'undefined') module.exports = G.ICONKIT;
})(typeof window !== 'undefined' ? window : globalThis);
