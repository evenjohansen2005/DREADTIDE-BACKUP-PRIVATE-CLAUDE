/* COPIED from pages/lab/icons/chunky/icons.js (brief 041, chunky icon kit) for brief 038 fix round: only render() is used, style A. */
/* ICON KIT "chunky" (brief 041). Two directions over one list of 30 icons.
   Every icon is written ONCE as shapes in a 24 x 24 authoring frame (circles, rounded boxes, polygons, thick lines).
   The two directions are two different MATERIAL SYSTEMS rasterised from that frame at whole pixels:
     A CHUNKY  : each part is a rounded toy piece: 3-tone ramp lit from the top-left (light row on top, shade on the
                 bottom/right), a dark line wherever a piece sits on another, a 1-px dark outline round the whole, ONE white glint.
     B STICKER : the same idea flattened to TWO flat tones, no inner lines, shrunk to 76%, then die-cut: a 2-px white
                 border round the silhouette and a hard dark shadow 1 px right, 2 px down. No shading, no glint.
   Where the A geometry is too fussy for a flat sticker, an icon has its own B drawing (key "b").
   Rasterising at the target size (24, 32 or 44 art px = screen px) keeps every size at whole pixels: no scaling at all.
   Works in the browser and in node (no DOM needed for render()). */
(function (G) {
  'use strict';
  var INK = '#1A0E08';
  /* 3-tone ramps: light, base, shade. "flat" ramps are one colour (details). */
  var RAMP = {
    gold: ['#FFF0A0', '#FFC83A', '#D8841A'], red: ['#FF8A7A', '#E8403A', '#A01E30'], blue: ['#9AD8FF', '#3C9CF0', '#1C58B8'],
    green: ['#B0F090', '#4CC850', '#1E8A3C'], wood: ['#E0A060', '#A8642C', '#6A3818'], steel: ['#FFFFFF', '#C8D4E4', '#7888A8'],
    cream: ['#FFFBEA', '#F4E2B4', '#C8A878'], purple: ['#E0A8FF', '#A858F0', '#6A28B8'], pink: ['#FFC0DA', '#F070A8', '#B02868'],
    skin: ['#FFD8B0', '#F0A870', '#C07040'], teal: ['#A0FFF0', '#30C8B8', '#108880'], orange: ['#FFC080', '#F08A28', '#B85010'],
    grey: ['#D8DCE6', '#9AA0B0', '#5A6070'], navy: ['#6A7AC0', '#34408A', '#1C2458'], sky: ['#FFFFFF', '#BDEBFF', '#5AA8E8'],
    pearl: ['#FFFFFF', '#ECE6FA', '#A89CC8'], aqua: ['#C8FFFF', '#3CE0E8', '#1890B0'], glow: ['#FFFFF0', '#FFF0A0', '#F0C040'],
    maroon: ['#C05060', '#8A2236', '#5A1020'], dark: ['#6A6A80', '#3A3A50', '#20202E'], white: ['#FFFFFF', '#F2F4FA', '#B8C4D8'],
    tan: ['#F8D898', '#D8A860', '#9A6A30'], lime: ['#E8FF90', '#A8E040', '#5A9A20']
  };
  var FLAT = { ink: INK, woodD: '#6A3818', goldD: '#C87818', pinkD: '#B02868', aquaD: '#1890B0', aquaL: '#C8FFFF', steelD: '#7888A8', redD: '#A01E30', greenD: '#1E8A3C', cream: '#F4E2B4', whiteF: '#FFFFFF', purpleD: '#6A28B8', navyD: '#1C2458', glowF: '#FFF0A0' };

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
  /* a tapering tube along a quadratic curve (horns, tails) */
  function tube(p0, p1, p2, r0, r1, t0, t1) { var c = [], i, n = 48; t0 = t0 || 0; t1 = t1 == null ? 1 : t1;
    for (i = 0; i <= n; i++) { var t = t0 + (t1 - t0) * i / n, u = 1 - t; c.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1], r0 + (r1 - r0) * t]); }
    return function (x, y) { for (var k = 0; k < c.length; k++) { var a = x - c[k][0], b = y - c[k][1]; if (a * a + b * b <= c[k][2] * c[k][2]) return true; } return false; }; }
  function spiral(cx, cy, r0, r1, turns, w, a0) { var p = [], i, n = 90; for (i = 0; i <= n; i++) { var t = i / n, a = (a0 || 0) + t * turns * Math.PI * 2, r = r0 + (r1 - r0) * t; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return path(p, w); }
  /* n rotated teeth (gear) */
  function teeth(cx, cy, r0, r1, n, w, off) { var f = []; for (var i = 0; i < n; i++) f.push(rot(rect(cx - w / 2, cy - r1, cx + w / 2, cy - r0, 0.6), cx, cy, (off || 0) + i * 360 / n)); return or.apply(null, f); }
  var SH = { circ: circ, ell: ell, rect: rect, poly: poly, seg: seg, path: path, ring: ring, star: star, starPts: starPts, or: or, and: and, minus: minus, rot: rot, move: move, tube: tube, spiral: spiral, teeth: teeth };

  /* ------------------------------------------------------------ drawing recorder */
  function Rec() { this.parts = []; this.his = []; }
  Rec.prototype.p = function (mat, f, o) { this.parts.push({ mat: mat, f: f, o: o || {} }); return this; };
  Rec.prototype.hole = function (f) { this.parts.push({ mat: 'hole', f: f, o: {} }); return this; };
  Rec.prototype.hi = function (f) { this.his.push(f); return this; };

  /* ------------------------------------------------------------ the icons */
  var D = {};
  function def(id, label, draw, B, extra) { D[id] = { id: id, label: label, draw: draw, B: B || {} }; if (extra) for (var k in extra) D[id][k] = extra[k]; }

  /* SKILL SLOTS */
  def('fist', 'FIGHTING STYLE', function (d) {
    d.p('red', rect(7.5, 18.5, 16.5, 22.5, 1));
    d.p('skin', or(rect(4.5, 8.5, 19.5, 19.5, 3.5), circ(7, 8.6, 2.7), circ(10.6, 7.9, 2.7), circ(14.2, 7.9, 2.7), circ(17.4, 8.9, 2.5)));
    d.p('ink', or(seg(8.8, 7.5, 8.8, 11.2, 0.9), seg(12.4, 7, 12.4, 11.2, 0.9), seg(15.9, 7.5, 15.9, 11.2, 0.9)));
    d.p('skin', rect(4.5, 12, 14, 16.8, 2.4));
    d.hi(rect(6, 6.6, 7.4, 7.6));
  }, { a: 'skin', b: 'maroon', bm: ['red'] });
  def('sword', 'WEAPON', function (d) {
    d.p('steel', poly([[8, 13], [17.4, 3.6], [21.5, 2.5], [20.4, 6.6], [11, 16]]));
    d.p('wood', seg(8.6, 15.4, 4.6, 19.4, 3));
    d.p('gold', seg(6.3, 11.3, 12.7, 17.7, 3.2));
    d.p('gold', circ(3.8, 20.2, 2.2));
    d.hi(seg(10.6, 12.4, 17, 6, 0.9));
  }, { a: 'steel', b: 'navy', bm: ['wood', 'gold'] });
  def('fruit', 'FRUIT', function (d) {
    d.p('purple', circ(12, 13.8, 8.6));
    d.p('pink', spiral(12.3, 14.3, 0.6, 6.4, 1.75, 1.7, 0.4), { line: false });
    d.p('wood', seg(12.2, 6, 13, 2.2, 2));
    d.p('green', poly([[13.6, 4.6], [16.5, 1.8], [21, 2.4], [18.2, 5.6]]));
    d.hi(rect(6.4, 9.6, 8, 11.2));
  }, { a: 'purple', b: 'pink', bm: ['pink', 'green', 'wood'] });
  def('ult', 'ULTIMATE', function (d) {
    d.p('orange', star(12, 12, 11.4, 7.6, 8, -90));
    d.p('gold', circ(12, 12, 6.4), { line: false });
    d.p('sky', poly([[14.6, 2.4], [6.6, 13.6], [11, 13.6], [8.8, 21.8], [17.6, 9.8], [13, 9.8], [16.6, 2.4]]));
    d.hi(rect(13.4, 4.2, 14.4, 5.4));
  }, { a: 'orange', b: 'navy', bm: ['sky'] }, { hard: 1 });

  /* NAVIGATION */
  def('wheel', 'MENU (WHEEL)', function (d) {
    var sp = [], k; for (k = 0; k < 8; k++) { var a = k * Math.PI / 4; sp.push(seg(12, 12, 12 + Math.cos(a) * 9.6, 12 + Math.sin(a) * 9.6, 2.2)); sp.push(circ(12 + Math.cos(a) * 9.4, 12 + Math.sin(a) * 9.4, 1.9)); }
    d.p('wood', or.apply(null, sp));
    d.p('wood', ring(12, 12, 4.9, 7.6));
    d.p('gold', circ(12, 12, 2.7));
    d.hi(rect(10.8, 10.6, 11.8, 11.6));
  }, { a: 'wood', b: 'gold', bm: ['gold'] });
  def('hero', 'HERO', function (d) {
    d.p('teal', rect(4.5, 18.4, 19.5, 22.6, 3));
    d.p('skin', ell(12, 13, 6.2, 6.2));
    d.p('orange', poly([[5.2, 13], [3.6, 7.4], [6.4, 8], [6.2, 3.4], [9.6, 5.8], [11.6, 1.4], [13.8, 5.4], [17.4, 2.6], [17.4, 6.6], [20.6, 6.4], [19, 13], [17.6, 9.6], [14.2, 10], [12, 8.4], [9.6, 10.2], [6.6, 9.6]]));
    d.p('ink', or(rect(8.6, 12.4, 9.8, 14.8), rect(14.2, 12.4, 15.4, 14.8)));
    d.p('ink', seg(10.6, 16.9, 13.4, 16.9, 0.9));
    d.hi(rect(8.6, 4.8, 9.6, 5.8));
  }, { a: 'orange', b: 'navy', bm: ['skin', 'ink'] }, { b: function (d) {
    d.p('teal', rect(4.5, 18.4, 19.5, 22.6, 3));
    d.p('skin', ell(12, 13, 6.2, 6.2));
    d.p('orange', poly([[5.2, 13], [3.6, 7.4], [6.4, 8], [6.2, 3.4], [9.6, 5.8], [11.6, 1.4], [13.8, 5.4], [17.4, 2.6], [17.4, 6.6], [20.6, 6.4], [19, 13], [17.6, 9.6], [14.2, 10], [12, 8.4], [9.6, 10.2], [6.6, 9.6]]));
    d.p('ink', or(rect(8.4, 12.2, 10, 15), rect(14, 12.2, 15.6, 15)));
  }, bB: { a: 'orange', b: 'navy', bm: ['ink', 'teal'] } });
  function headCrew(d, cx, cy, r, hairMat, hat) {
    d.p('skin', circ(cx, cy, r));
    if (hat === 'band') d.p(hairMat, minus(circ(cx, cy, r + 0.3), rect(0, cy - r * 0.15, 24, 24)));
    if (hat === 'spike') d.p(hairMat, poly([[cx - r, cy], [cx - r - 0.6, cy - r * 0.9], [cx - r * 0.4, cy - r * 0.7], [cx - r * 0.2, cy - r * 1.4], [cx + r * 0.3, cy - r * 0.8], [cx + r * 0.9, cy - r * 1.2], [cx + r, cy - r * 0.5], [cx + r + 0.5, cy], [cx + r * 0.5, cy - r * 0.35], [cx, cy - r * 0.5], [cx - r * 0.5, cy - r * 0.3]]));
    if (hat === 'cap') { d.p(hairMat, rect(cx - r * 0.95, cy - r * 1.45, cx + r * 0.95, cy - r * 0.25, 1.2)); d.p(hairMat, rect(cx - r - 1.3, cy - r * 0.45, cx + r + 1.3, cy + r * 0.05 - 0.4, 0.8)); }
    d.p('ink', or(rect(cx - r * 0.5 - 0.5, cy + 0.2, cx - r * 0.5 + 0.6, cy + 1.8), rect(cx + r * 0.5 - 0.6, cy + 0.2, cx + r * 0.5 + 0.5, cy + 1.8)));
  }
  def('crew', 'CREW', function (d) {
    d.p('blue', rect(1.6, 15.4, 10, 21.5, 2.5)); d.p('red', rect(14, 15.4, 22.4, 21.5, 2.5));
    headCrew(d, 6, 10.4, 4.2, 'blue', 'band'); headCrew(d, 18, 10.4, 4.2, 'red', 'cap');
    d.p('teal', rect(6.2, 18.6, 17.8, 22.8, 2.5)); headCrew(d, 12, 14.2, 4.6, 'orange', 'spike');
    d.hi(rect(9.4, 8.6, 10.4, 9.6));
  }, { a: 'orange', b: 'navy', bm: ['skin', 'ink', 'blue', 'red', 'teal'] }, { hard: 1, b: function (d) {
    d.p('navy', or(rect(1, 14.4, 10.6, 21.8, 2.6), rect(13.4, 14.4, 23, 21.8, 2.6)));
    d.p('skin', or(circ(5.6, 9.8, 4.3), circ(18.4, 9.8, 4.3)));
    d.p('navy', or(minus(circ(5.6, 9.8, 4.6), rect(0, 8.6, 24, 24)), rect(13.6, 4.2, 23.2, 7.4, 1), or(rect(3.6, 10.2, 4.8, 12), rect(16.4, 10.2, 17.6, 12))));
    d.p('navy', or(circ(12, 14.2, 6.4), rect(5.4, 18, 18.6, 23, 2.6)));
    d.p('skin', circ(12, 14.8, 4.6));
    d.p('navy', or(poly([[7.2, 14.4], [6.8, 9.8], [9.2, 10.8], [10, 7.6], [12, 9.6], [14.2, 7.4], [15, 10.6], [17.2, 9.8], [16.8, 14.4], [15.2, 12.2], [12, 12.8], [8.8, 12.2]]), rect(9.4, 14.2, 10.6, 15.8), rect(13.4, 14.2, 14.6, 15.8)));
  }, bB: { a: 'skin', b: 'navy', bm: ['navy', 'ink'], c: { skin: '#F4BC84' } } });
  def('book', 'COLLECTION', function (d) {
    d.p('cream', rect(6.4, 4.2, 20.6, 21.8, 1.2));
    d.p('red', rect(3.4, 2.6, 18.4, 20.4, 1.8));
    d.p('maroon', rect(3.4, 2.6, 6.2, 20.4, 1));
    d.p('gold', star(12.4, 11.4, 4.6, 2, 5, -90));
    d.hi(rect(7.4, 4, 8.6, 5));
  }, { a: 'red', b: 'cream', bm: ['cream', 'gold'] });
  def('ship', 'SHIP UPGRADES', function (d) {
    d.p('wood', seg(9.6, 3, 9.6, 15, 1.6));
    d.p('cream', poly([[3.6, 5.2], [14.6, 4.6], [15.4, 13.6], [3.2, 13.6], [4.4, 9.4]]));
    d.p('wood', poly([[1.8, 14.6], [21.6, 14.6], [18.6, 21.4], [5, 21.4]]));
    d.p('green', poly([[17.6, 1.6], [22.6, 7.2], [20.2, 7.2], [20.2, 12.4], [15.2, 12.4], [15.2, 7.2], [12.6, 7.2]]));
    d.hi(rect(5.4, 6.4, 6.4, 7.4));
  }, { a: 'wood', b: 'green', bm: ['green'] }, { b: function (d) {
    d.p('cream', poly([[3.6, 5.2], [14.6, 4.6], [15.4, 13.6], [3.2, 13.6], [4.4, 9.4]]));
    d.p('wood', poly([[1.8, 14.6], [21.6, 14.6], [18.6, 21.4], [5, 21.4]]));
    d.p('green', poly([[17.6, 1], [23.4, 7.4], [20.6, 7.4], [20.6, 12.6], [14.6, 12.6], [14.6, 7.4], [11.8, 7.4]]));
  }, bB: { a: 'wood', b: 'green', bm: ['green'], c: { cream: '#F4E2B4' } } });
  def('board', 'BOUNTY BOARD', function (d) {
    d.p('wood', or(rect(4, 13, 6.8, 22.6), rect(17.2, 13, 20, 22.6)));
    d.p('wood', rect(1.6, 2.6, 22.4, 16, 1.6));
    d.p('cream', rect(3.8, 4.6, 11, 14.2, 0.6)); d.p('cream', rect(12.6, 5.8, 20.2, 13.2, 0.6));
    d.p('ink', or(seg(5.6, 9.2, 9.2, 9.2, 0.9), seg(5.6, 11.6, 9.2, 11.6, 0.9), seg(14.4, 9.6, 18.4, 9.6, 0.9), seg(14.4, 11.6, 17, 11.6, 0.9)));
    d.p('red', or(circ(7.4, 6.4, 1.2), circ(16.4, 7.4, 1.2)), { line: false });
    d.hi(rect(3, 3.4, 4, 4.4));
  }, { a: 'wood', b: 'cream', bm: ['cream', 'red'] });
  def('shop', 'SHOP', function (d) {
    d.p('wood', or(rect(4, 9, 5.8, 21), rect(18.2, 9, 20, 21)));
    d.p('wood', rect(2.6, 15.2, 21.4, 21.8, 1));
    d.p('gold', circ(9, 13.2, 2.2)); d.p('green', circ(14.8, 13.2, 2.2));
    d.p('red', or(rect(2, 2.8, 22, 8.6, 1), circ(4, 9, 1.9), circ(12, 9, 1.9), circ(20, 9, 1.9)));
    d.p('cream', or(and(rect(6.1, 2.8, 9.9, 8.6), rect(2, 2.8, 22, 8.6, 1)), circ(8, 9, 1.9), and(rect(14.1, 2.8, 17.9, 8.6), rect(2, 2.8, 22, 8.6, 1)), circ(16, 9, 1.9)), { line: false });
    d.hi(rect(3, 3.6, 4, 4.6));
  }, { a: 'red', b: 'cream', bm: ['cream', 'wood', 'gold', 'green'] });
  def('fishing', 'FISHING', function (d) {
    d.p('steel', seg(4.4, 1.2, 4.4, 12.6, 1.1), { line: false });
    d.p('blue', poly([[16.6, 14.6], [22.6, 9], [22.4, 20.4]]));
    d.p('blue', ell(11.6, 14.6, 8.2, 5.4));
    d.p('blue', poly([[8.4, 10.2], [12.8, 6.4], [15.4, 10.2]]));
    d.p('white', circ(7.4, 13.4, 1.8), { line: false }); d.p('ink', rect(6.6, 12.8, 7.8, 14.2));
    d.p('ink', seg(3.6, 16.2, 5.6, 16.2, 1));
    d.hi(rect(10.6, 11, 11.8, 12));
  }, { a: 'blue', b: 'navy', bm: ['steel', 'ink', 'white'] });
  def('settings', 'SETTINGS', function (d) {
    d.p('grey', or(circ(12, 12, 7.4), teeth(12, 12, 5, 10.6, 8, 3.6, 0)));
    d.hole(circ(12, 12, 2.8));
    d.hi(rect(7.6, 6.8, 8.6, 7.8));
  }, { a: 'grey', b: 'dark' });
  function speaker(d) { d.p('cream', or(rect(2.4, 8.6, 7.4, 15.4, 0.8), poly([[6.4, 8.6], [12.6, 3.6], [12.6, 20.4], [6.4, 15.4]]))); }
  def('sound', 'SOUND ON', function (d) {
    speaker(d);
    d.p('sky', ring(12.4, 12, 3.4, 5.2, -50, 50), { line: false }); d.p('sky', ring(12.4, 12, 7.2, 9.2, -55, 55), { line: false });
    d.hi(rect(3.4, 9.6, 4.4, 10.6));
  }, { a: 'cream', b: 'sky', bm: ['sky'] });
  def('soundoff', 'SOUND OFF', function (d) {
    speaker(d);
    d.p('red', or(seg(14.8, 8, 21.4, 16, 2.6), seg(21.4, 8, 14.8, 16, 2.6)));
    d.hi(rect(3.4, 9.6, 4.4, 10.6));
  }, { a: 'cream', b: 'red', bm: ['red'] }, { state: 1 });
  def('back', 'BACK', function (d) {
    d.p('cream', poly([[1.8, 12], [11, 3], [11, 8.2], [21.8, 8.2], [21.8, 15.8], [11, 15.8], [11, 21]]));
    d.hi(rect(9.4, 6, 10.4, 7));
  }, { a: 'cream', b: 'tan' });
  def('restart', 'RESTART', function (d) {
    d.p('cream', or(ring(12, 12.8, 5.2, 8.8, 25, 280), poly([[11.2, 1.4], [19.8, 6.6], [11.6, 11.8]])));
    d.hi(rect(5.6, 9.4, 6.6, 10.4));
  }, { a: 'cream', b: 'tan' });

  /* ACTIONS */
  def('roll', 'ROLL (BARREL)', function (d) {
    var body = and(ell(12, 12.6, 8.4, 10.6), rect(3, 3.4, 21, 21.8));
    d.p('wood', body);
    d.p('woodD', and(body, or(rect(8.4, 0, 9.2, 24), rect(14.8, 0, 15.6, 24))), { line: false });
    d.p('steel', and(body, or(rect(0, 6.4, 24, 8.6), rect(0, 16.4, 24, 18.6))));
    d.p('wood', ell(12, 3.8, 6.2, 1.6));
    d.p('gold', star(19.4, 4, 3.6, 1.3, 4, -90), { line: false });
    d.hi(rect(5.2, 10, 6.2, 12.4));
  }, { a: 'wood', b: 'gold', bm: ['steel', 'gold', 'woodD'] });
  def('haul', 'OPEN THE HAUL', function (d) {
    d.p('glow', poly([[12, 11], [3, 1.4], [8.2, 1.4]]), { line: false }); d.p('glow', poly([[12, 11], [9.6, 0.8], [14.4, 0.8]]), { line: false }); d.p('glow', poly([[12, 11], [15.8, 1.4], [21, 1.4]]), { line: false });
    d.p('wood', poly([[4, 6], [20, 6], [21, 11.4], [3, 11.4]]));
    d.p('gold', or(circ(7, 11.4, 2.6), circ(11, 10.6, 2.8), circ(15.4, 10.8, 2.6), circ(18.4, 11.8, 2.2)));
    d.p('wood', rect(2.6, 12.4, 21.4, 21.8, 1.4));
    d.p('gold', rect(2.6, 12.4, 21.4, 14.4, 0.8));
    d.p('gold', rect(10.4, 13.2, 13.6, 18, 0.6)); d.p('ink', rect(11.6, 15, 12.4, 16.8));
    d.hi(rect(9.6, 8.8, 10.6, 9.8));
  }, { a: 'wood', b: 'gold', bm: ['gold', 'glow'] }, { hard: 1 });
  def('horn', 'SEA KING HORN', function (d) {
    var P = [[3.4, 21], [5.6, 11.6], [13.2, 8.6]];
    d.p('cream', tube(P[0], P[1], P[2], 1.6, 5));
    d.p('gold', and(tube(P[0], P[1], P[2], 2.1, 5.5), or(rot(rect(0, 15.4, 12, 17.2), 4.6, 16.3, -20))));
    d.p('gold', rot(ell(14.4, 8.2, 2.2, 6.4), 14.4, 8.2, -22));
    d.p('ink', rot(ell(15, 8, 1, 4.6), 15, 8, -22));
    d.p('sky', or(seg(19.4, 9.6, 22.6, 10.8, 2), seg(18.8, 4.2, 21.4, 2, 2), seg(19.2, 14.2, 21.8, 16.6, 2)), { line: false });
    d.hi(rect(4.6, 13.6, 5.6, 14.6));
  }, { a: 'cream', b: 'navy', bm: ['gold', 'ink', 'sky'] }, { b: function (d) {
    var P = [[3.4, 21], [5.6, 11.6], [13.2, 8.6]];
    d.p('cream', tube(P[0], P[1], P[2], 2, 5.4));
    d.p('wood', rot(ell(14.4, 8.2, 2.6, 6.8), 14.4, 8.2, -22));
    d.p('cream', rot(ell(15.2, 8, 1.1, 4.6), 15, 8, -22));
    d.p('wood', and(tube(P[0], P[1], P[2], 2.5, 6), rot(rect(0, 15.2, 12, 17.6), 4.6, 16.3, -20)));
  }, bB: { a: 'cream', b: 'navy', bm: ['wood'] } });
  function autoLoop(d, m) {
    d.p(m, or(ring(12, 12, 6.4, 9.4, 200, 330), poly([[19.6, 3.2], [21.8, 10.6], [14.6, 9.2]])));
    d.p(m, or(ring(12, 12, 6.4, 9.4, 20, 150), poly([[4.4, 20.8], [2.2, 13.4], [9.4, 14.8]])));
    d.p(m === 'green' ? 'white' : 'dark', poly([[12, 6.8], [15.6, 17], [13.6, 17], [12.9, 14.6], [11.1, 14.6], [10.4, 17], [8.4, 17]]));
    d.p(m === 'green' ? 'greenD' : 'steelD', rect(11.5, 11.4, 12.5, 12.8), { line: false });
  }
  def('auto', 'AUTO ON', function (d) { autoLoop(d, 'green'); d.hi(rect(5.6, 6.6, 6.6, 7.6)); }, { a: 'green', b: 'navy', bm: ['white', 'greenD'] }, { hard: 1 });
  def('autooff', 'AUTO OFF', function (d) { autoLoop(d, 'grey'); d.p('red', seg(3.4, 3.4, 20.6, 20.6, 3.2)); d.hi(rect(5.6, 6.6, 6.6, 7.6)); }, { a: 'grey', b: 'red', bm: ['red', 'dark', 'steelD'] }, { state: 1 });
  def('claim', 'CLAIM', function (d) {
    d.p('green', path([[3.6, 12.4], [9.2, 18.2], [20.6, 5.2]], 5.2));
    d.hi(rect(18.4, 5.4, 19.4, 6.4));
  }, { a: 'green', b: 'greenD' });

  /* CURRENCIES */
  def('coin', 'COIN', function (d) {
    d.p('orange', circ(12, 13.4, 9), { line: false });
    d.p('gold', circ(12, 12, 9));
    d.p('goldD', ring(12, 12, 5.6, 6.6), { line: false });
    d.p('goldD', or(seg(12, 7.6, 12, 15.6, 1.4), seg(9.4, 9.8, 14.6, 9.8, 1.2), ring(12, 13, 2.8, 3.9, 20, 160)), { line: false });
    d.hi(rect(6.2, 6.4, 7.4, 7.6));
  }, { a: 'gold', b: 'goldD', bm: ['goldD', 'orange'] });
  def('pearl', 'PEARL', function (d) {
    var sh = and(ell(12, 16.6, 10.4, 6.4), rect(0, 15.4, 24, 24));
    d.p('pink', sh);
    d.p('pinkD', and(sh, or(seg(12, 23, 5, 15.4, 0.9), seg(12, 23, 12, 15.4, 0.9), seg(12, 23, 19, 15.4, 0.9))), { line: false });
    d.p('pearl', circ(12, 11.4, 6));
    d.hi(rect(8.6, 7.8, 10.2, 9.4));
  }, { a: 'pearl', b: 'pink', bm: ['pink', 'pinkD'] }, { b: function (d) {
    d.p('pink', and(ell(12, 16.6, 10.4, 6.4), rect(0, 15.4, 24, 24)));
    d.p('pearl', circ(12, 11.4, 6.4));
  }, bB: { a: 'pearl', b: 'pink', bm: ['pink'], c: { pearl: '#D8CCF4' } } });
  def('gem', 'PREMIUM GEM', function (d) {
    var out = [[12, 1.2], [18.2, 7], [17.2, 17.6], [12, 22.8], [6.8, 17.6], [5.8, 7]];
    d.p('aqua', poly(out));
    d.p('aquaL', poly([[12, 1.2], [5.8, 7], [6.8, 17.6], [9.8, 12]]), { line: false });
    d.p('aquaD', poly([[12, 1.2], [18.2, 7], [17.2, 17.6], [14.2, 12]]), { line: false });
    d.p('aquaD', poly([[6.8, 17.6], [12, 22.8], [17.2, 17.6], [12, 15.6]]), { line: false });
    d.p('aqua', poly([[19.4, 13.6], [22.4, 16.8], [21, 22.4], [17.8, 22.4], [17.6, 17.4]]));
    d.hi(rect(8, 7, 9, 9.4));
  }, { a: 'aqua', b: 'aquaD', bm: ['aquaD'] });
  function skull(d, cx, cy, s, mat, eye) {
    d.p(mat || 'white', or(circ(cx, cy, 4.3 * s), rect(cx - 2.6 * s, cy + 1.4 * s, cx + 2.6 * s, cy + 5 * s, 0.8 * s)));
    d.p(eye || 'ink', or(circ(cx - 1.7 * s, cy + 0.4 * s, 1.2 * s), circ(cx + 1.7 * s, cy + 0.4 * s, 1.2 * s), rect(cx - 0.5 * s, cy + 2.4 * s, cx + 0.5 * s, cy + 3.3 * s)), { line: false });
  }
  def('bounty', 'BOUNTY', function (d) {
    d.p('cream', rect(3.6, 1.6, 20.4, 22.4, 1));
    skull(d, 12, 8.4, 1, 'dark', 'cream');
    d.p('gold', or(rect(5.8, 16, 18.2, 20.4, 1.2)));
    d.p('goldD', or(seg(7.8, 18.2, 9.4, 18.2, 1), seg(11.2, 18.2, 12.8, 18.2, 1), seg(14.6, 18.2, 16.2, 18.2, 1)), { line: false });
    d.hi(rect(4.6, 2.6, 5.6, 3.6));
  }, { a: 'cream', b: 'maroon', bm: ['dark', 'gold', 'goldD'] }, { hard: 1 });
  def('luck', 'LUCK', function (d) {
    d.p('greenD', path([[12, 12], [15.4, 18], [15, 22.6]], 2), { line: false });
    var L = [];
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (v) { var cx = 12 + v[0] * 4.6, cy = 11 + v[1] * 4.6, px = -v[1], py = v[0];
      L.push(or(circ(cx + px * 1.9, cy + py * 1.9, 3), circ(cx - px * 1.9, cy - py * 1.9, 3), poly([[12, 11], [cx + px * 3.8 + v[0] * 0.4, cy + py * 3.8 + v[1] * 0.4], [cx - px * 3.8 + v[0] * 0.4, cy - py * 3.8 + v[1] * 0.4]]))); });
    L.forEach(function (f) { d.p('green', f); });
    d.hi(rect(6.2, 6.6, 7.2, 7.6));
  }, { a: 'green', b: 'greenD', bm: ['greenD'] }, { hard: 1, b: function (d) {
    d.p('greenD', path([[12, 12], [15.4, 18], [15, 22.6]], 2.2));
    [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (v) { var cx = 12 + v[0] * 4.8, cy = 11 + v[1] * 4.8, px = -v[1], py = v[0];
      d.p('green', or(circ(cx + px * 2, cy + py * 2, 3.1), circ(cx - px * 2, cy - py * 2, 3.1), poly([[12, 11], [cx + px * 4 + v[0] * 0.4, cy + py * 4 + v[1] * 0.4], [cx - px * 4 + v[0] * 0.4, cy - py * 4 + v[1] * 0.4]]))); });
    d.p('greenD', or(seg(6, 5, 18, 17, 1.3), seg(18, 5, 6, 17, 1.3)));
  } });

  /* MARKS */
  def('elite', 'ELITE', function (d) {
    d.p('purple', poly([[3.4, 2.6], [20.6, 2.6], [20.6, 12.6], [12, 22.6], [3.4, 12.6]]));
    d.p('white', or(path([[6.8, 8.4], [12, 12.6], [17.2, 8.4]], 2.6), path([[6.8, 13.6], [12, 17.8], [17.2, 13.6]], 2.6)));
    d.hi(rect(5, 4.4, 6.2, 5.6));
  }, { a: 'purple', b: 'white', bm: ['white'] });
  def('boss', 'BOSS', function (d) {
    d.p('cream', or(tube([6.4, 9], [2, 7], [3, 1.2], 2.4, 0.7), tube([17.6, 9], [22, 7], [21, 1.2], 2.4, 0.7)));
    d.p('red', or(circ(12, 12.6, 7.6), rect(6.4, 12, 17.6, 21.4, 3)));
    d.p('ink', or(poly([[6.8, 10.4], [11, 12.4], [10.4, 14.6], [7.4, 13.8]]), poly([[17.2, 10.4], [13, 12.4], [13.6, 14.6], [16.6, 13.8]])), { line: false });
    d.p('gold', or(rect(8.2, 12, 9.4, 13.2), rect(14.6, 12, 15.8, 13.2)), { line: false });
    d.p('ink', rect(8.4, 16.8, 15.6, 19.6, 0.6), { line: false });
    d.p('whiteF', or(poly([[9.2, 16.8], [11, 16.8], [10.1, 19]]), poly([[13, 16.8], [14.8, 16.8], [13.9, 19]])), { line: false });
    d.hi(rect(8.2, 6.6, 9.4, 7.8));
  }, { a: 'red', b: 'dark', bm: ['ink', 'cream', 'gold', 'whiteF'] }, { b: function (d) {
    d.p('cream', or(tube([6.4, 9], [2, 7], [3, 1.2], 2.6, 0.9), tube([17.6, 9], [22, 7], [21, 1.2], 2.6, 0.9)));
    d.p('red', or(circ(12, 12.6, 7.6), rect(6.4, 12, 17.6, 21.4, 3)));
    d.p('ink', or(poly([[6.4, 10], [11.2, 12.2], [10.6, 15.2], [7, 14.2]]), poly([[17.6, 10], [12.8, 12.2], [13.4, 15.2], [17, 14.2]]), rect(8.4, 17, 15.6, 19.8, 0.6)));
  }, bB: { a: 'red', b: 'dark', bm: ['ink', 'cream'] } });
  def('new', 'NEW', function (d) {
    d.p('red', circ(12, 12, 9.6));
    d.p('white', or(rect(10.2, 4.6, 13.8, 13.8, 1.4), circ(12, 17.6, 2.1)));
    d.hi(rect(6, 6, 7.2, 7.2));
  }, { a: 'red', b: 'white', bm: ['white'] });
  def('locked', 'LOCKED', function (d) {
    d.p('steel', ring(12, 9.6, 3.6, 6.2, 180, 360));
    d.p('steel', or(rect(5.8, 9, 8.4, 11, 0), rect(15.6, 9, 18.2, 11, 0)));
    d.p('gold', rect(4, 10, 20, 22, 2.2));
    d.p('ink', or(circ(12, 14.6, 1.9), poly([[11.2, 15], [12.8, 15], [13.4, 19.2], [10.6, 19.2]])), { line: false });
    d.hi(rect(5.4, 11.4, 6.6, 12.6));
  }, { a: 'gold', b: 'dark', bm: ['steel', 'ink'] });

  /* ------------------------------------------------------------ 3 alternatives for the six hardest */
  var ALT = {};
  function alt(id, n, label, draw, B, extra) { var o = (ALT[id] = ALT[id] || [])[n] = { id: id + '_' + n, label: label, draw: draw, B: B || {} }; if (extra) for (var k in extra) o[k] = extra[k]; }
  alt('ult', 0, 'ULT: FLAME', function (d) {
    d.p('red', poly([[12, 1.2], [15.4, 6], [17.8, 3.6], [20.4, 10.8], [20, 16], [16.8, 21], [12, 22.8], [7.2, 21], [4, 16], [4.4, 10.2], [7.2, 4.8], [9.2, 8.4]]));
    d.p('orange', poly([[12, 6.4], [14.6, 11], [16.4, 9.6], [17.4, 15], [15.2, 19.6], [12, 21], [8.8, 19.6], [6.8, 15.4], [7.6, 11.6], [9.6, 13]]), { line: false });
    d.p('gold', poly([[12, 12], [14.6, 16.4], [13.6, 19.8], [12, 20.6], [10.4, 19.8], [9.4, 16.4]]), { line: false });
    d.hi(rect(7, 9.4, 8, 10.6));
  }, { a: 'red', b: 'gold', bm: ['gold'] });
  alt('ult', 1, 'ULT: CROSSED BLADES', function (d) {
    d.p('red', star(12, 12, 11.4, 7, 10, -90));
    [0, 1].forEach(function (k) { var s = k ? -1 : 1, cx = 12;
      d.p('steel', poly([[cx - s * 7.6, 16.4], [cx + s * 6.2, 2.6], [cx + s * 9, 2.2], [cx + s * 8.4, 5], [cx - s * 5.4, 18.6]]));
      d.p('gold', seg(cx - s * 9.4, 14.4, cx - s * 4.4, 19.4, 2.6)); d.p('wood', seg(cx - s * 7.8, 18.4, cx - s * 9.6, 20.6, 2.4)); });
    d.hi(rect(16.4, 4, 17.4, 5));
  }, { a: 'red', b: 'white', bm: ['steel', 'gold', 'wood'] }, { b: function (d) {
    d.p('red', star(12, 12, 11.4, 8, 8, -90));
    [0, 1].forEach(function (k) { var s = k ? -1 : 1, cx = 12;
      d.p('steel', poly([[cx - s * 7.6, 16.4], [cx + s * 6.2, 2.6], [cx + s * 9, 2.2], [cx + s * 8.4, 5], [cx - s * 5.4, 18.6]]));
      d.p('steel', seg(cx - s * 9.6, 14.2, cx - s * 4.2, 19.6, 3)); d.p('steel', seg(cx - s * 7.8, 18.4, cx - s * 9.6, 20.6, 2.6)); });
  }, bB: { a: 'red', b: 'navy', bm: ['steel'] } });
  alt('ult', 2, 'ULT: METEOR', function (d) {
    d.p('orange', or(path([[2, 2], [12, 12]], 3.2), path([[2.6, 8.6], [11, 14]], 2.4), path([[8.6, 2.6], [14, 11]], 2.4)), { line: false });
    d.p('red', circ(15, 15, 7.2));
    d.p('gold', circ(15.8, 15.8, 4.2), { line: false });
    d.p('glowF', circ(16.4, 16.4, 1.8), { line: false });
    d.hi(rect(11.2, 10.4, 12.4, 11.6));
  }, { a: 'red', b: 'gold', bm: ['gold', 'orange', 'glowF'] });
  alt('haul', 0, 'HAUL: BURSTING SACK', function (d) {
    d.p('tan', or(ell(12, 15.6, 8.4, 7), poly([[8.4, 9.6], [15.6, 9.6], [16.6, 6.4], [7.4, 6.4]])));
    d.p('red', rect(7.4, 7.6, 16.6, 9.6, 0.8));
    d.p('gold', or(circ(5.4, 3.6, 2.4), circ(12, 2.6, 2.4), circ(18.6, 3.6, 2.4)));
    d.p('goldD', or(rect(4.8, 3, 6, 4.2), rect(11.4, 2, 12.6, 3.2), rect(18, 3, 19.2, 4.2)), { line: false });
    d.p('woodD', path([[9.2, 15.4], [12, 13.4], [14.8, 15.4], [12, 17.6], [9.2, 15.4]], 1.1), { line: false });
    d.hi(rect(6.4, 12.4, 7.4, 13.6));
  }, { a: 'tan', b: 'red', bm: ['red', 'gold', 'goldD', 'woodD'] });
  alt('haul', 1, 'HAUL: CRATE POPPING', function (d) {
    d.p('wood', rot(rect(3, 2.4, 21, 6.6, 1), 12, 4.6, -14));
    d.p('glow', or(star(6, 9.6, 2.6, 0.9, 4, -90), star(18.6, 9.2, 2.2, 0.8, 4, -90)), { line: false });
    d.p('wood', rect(3.2, 10.8, 20.8, 22.2, 1));
    d.p('woodD', or(seg(4.6, 12.4, 19.4, 20.6, 1.4), seg(4.6, 16.4, 19.4, 16.4, 1)), { line: false });
    d.p('gold', or(circ(9.6, 10.6, 2.4), circ(14.2, 10.4, 2.4)));
    d.hi(rect(4.4, 12, 5.4, 13));
  }, { a: 'wood', b: 'gold', bm: ['gold', 'glow', 'woodD'] });
  alt('haul', 2, 'HAUL: NET OF LOOT', function (d) {
    d.p('wood', seg(12, 1.4, 12, 5.4, 1.6));
    var bag = or(ell(12, 14.6, 9.2, 7.8), poly([[9.6, 5], [14.4, 5], [17, 9], [7, 9]]));
    d.p('gold', and(bag, or(circ(8.4, 15, 3), circ(14.4, 16.4, 3.4), circ(11.6, 10.8, 2.8))));
    d.p('aqua', and(bag, circ(16.8, 11.4, 2.2)), { line: false });
    d.p('orange', and(bag, or(seg(4, 6, 20, 22, 1), seg(20, 6, 4, 22, 1), seg(2, 13, 12, 23, 1), seg(22, 13, 12, 23, 1), seg(2, 13, 12, 3, 1), seg(22, 13, 12, 3, 1), ring(12, 14.6, 8.4, 9.4))), { line: false });
    d.hi(rect(7.4, 13, 8.4, 14));
  }, { a: 'gold', b: 'orange', bm: ['orange', 'wood', 'aqua'] }, { b: function (d) {
    d.p('wood', seg(12, 1.4, 12, 5.4, 2.2));
    var bag = or(ell(12, 14.6, 9.2, 7.8), poly([[9.6, 5], [14.4, 5], [17, 9], [7, 9]]));
    d.p('gold', bag);
    d.p('orange', and(bag, or(seg(3, 8, 17, 22, 1.5), seg(9, 5, 22, 18, 1.5), seg(21, 8, 7, 22, 1.5), seg(15, 5, 2, 18, 1.5))));
  }, bB: { a: 'gold', b: 'maroon', bm: ['orange', 'wood'] } });
  alt('luck', 0, 'LUCK: HORSESHOE', function (d) {
    d.p('gold', or(ring(12, 12, 4.2, 9, -5, 185), rect(3, 2.4, 7.8, 12.4, 1), rect(16.2, 2.4, 21, 12.4, 1)));
    d.p('woodD', or(rect(4.8, 5, 5.9, 6.1), rect(4.8, 10, 5.9, 11.1), rect(18.1, 5, 19.2, 6.1), rect(18.1, 10, 19.2, 11.1), rect(7.4, 17.4, 8.5, 18.5), rect(15.5, 17.4, 16.6, 18.5)), { line: false });
    d.hi(rect(4.2, 3.4, 5.2, 4.4));
  }, { a: 'gold', b: 'goldD', bm: ['woodD'] });
  alt('luck', 1, 'LUCK: TWO DICE', function (d) {
    d.p('white', rot(rect(1.8, 3.4, 12.6, 14.2, 2), 7.2, 8.8, -12));
    d.p('red', rect(11, 10.4, 22, 21.4, 2));
    d.p('ink', or(circ(5.4, 6.4, 1.1), circ(7.4, 8.8, 1.1), circ(9.4, 11.2, 1.1)), { line: false });
    d.p('whiteF', or(circ(14, 13.4, 1.1), circ(19, 13.4, 1.1), circ(14, 18.4, 1.1), circ(19, 18.4, 1.1), circ(16.5, 15.9, 1.1)), { line: false });
    d.hi(rect(12.4, 11.8, 13.4, 12.8));
  }, { a: 'white', b: 'red', bm: ['red', 'ink'] });
  alt('luck', 2, 'LUCK: SHOOTING STAR', function (d) {
    d.p('sky', or(path([[1.6, 22.4], [9.6, 14.4]], 2.6), path([[1.8, 16], [7.2, 12.4]], 1.8), path([[8, 22.2], [11.6, 16.8]], 1.8)), { line: false });
    d.p('gold', star(14.6, 9.4, 8.8, 3.8, 5, -90));
    d.p('glowF', star(22, 19.4, 2.2, 0.7, 4, -90), { line: false });
    d.hi(rect(13.4, 5, 14.4, 6));
  }, { a: 'gold', b: 'sky', bm: ['sky', 'glowF'] });
  alt('bounty', 0, 'BOUNTY: SKULL MEDAL', function (d) {
    d.p('red', or(poly([[7, 14], [4, 22.8], [8, 20.6], [9.6, 23]]), poly([[17, 14], [20, 22.8], [16, 20.6], [14.4, 23]])));
    d.p('gold', circ(12, 10.4, 9.2));
    d.p('white', or(seg(6.6, 15, 17.4, 5.8, 1.8), seg(6.6, 5.8, 17.4, 15, 1.8)), { line: false });
    skull(d, 12, 8.6, 0.95, 'white', 'ink');
    d.hi(rect(5.6, 4.6, 6.6, 5.6));
  }, { a: 'gold', b: 'dark', bm: ['white', 'red'] });
  alt('bounty', 1, 'BOUNTY: SKULL SACK', function (d) {
    d.p('tan', or(ell(12, 15, 9, 7.6), poly([[9, 8.6], [15, 8.6], [16.4, 4.4], [7.6, 4.4]])));
    d.p('red', rect(7.6, 6.6, 16.4, 8.8, 0.8));
    skull(d, 12, 13.4, 0.95, 'dark', 'tan');
    d.p('gold', or(circ(4, 21, 2.2), circ(20, 21, 2.2)));
    d.hi(rect(5.4, 11, 6.4, 12));
  }, { a: 'tan', b: 'dark', bm: ['dark', 'red', 'gold'] });
  alt('bounty', 2, 'BOUNTY: TARGET ON SKULL', function (d) {
    skull(d, 12, 11, 1.15, 'white', 'ink');
    d.p('red', or(ring(12, 12.4, 8.2, 10.2), rect(11, 0.8, 13, 5.2), rect(11, 19.6, 13, 24), rect(0.8, 11.4, 5.2, 13.4), rect(18.8, 11.4, 23.2, 13.4)), { line: false });
    d.hi(rect(8, 7, 9, 8));
  }, { a: 'white', b: 'red', bm: ['red', 'ink'] });
  alt('crew', 0, 'CREW: BOAT OF THREE', function (d) {
    headCrew(d, 6, 9.6, 3.6, 'blue', 'band'); headCrew(d, 18, 9.6, 3.6, 'red', 'cap'); headCrew(d, 12, 8.6, 4, 'orange', 'spike');
    d.p('wood', poly([[1.4, 12.8], [22.6, 12.8], [19.4, 21.4], [4.6, 21.4]]));
    d.p('woodD', seg(3, 15.6, 21, 15.6, 1), { line: false });
    d.hi(rect(2.6, 13.4, 3.6, 14.4));
  }, { a: 'skin', b: 'wood', bm: ['wood', 'woodD', 'blue', 'red', 'orange', 'ink'] }, { b: function (d) {
    d.p('skin', or(circ(5.4, 9.4, 3.8), circ(18.6, 9.4, 3.8), circ(12, 8.2, 4.4)));
    d.p('wood', or(rect(3.6, 9.6, 4.6, 11.2), rect(6.2, 9.6, 7.2, 11.2), rect(17, 9.6, 18, 11.2), rect(19.6, 9.6, 20.6, 11.2), rect(10, 8.6, 11.1, 10.4), rect(12.9, 8.6, 14, 10.4), minus(circ(5.4, 9.4, 4), rect(0, 8.2, 24, 24)), rect(14.6, 4.4, 22.6, 7.2, 1), minus(circ(12, 8.2, 4.6), rect(0, 6.4, 24, 24))));
    d.p('wood', poly([[1, 12.6], [23, 12.6], [19.6, 21.8], [4.4, 21.8]]));
  }, bB: { a: 'skin', b: 'wood', bm: ['wood'] } });
  alt('crew', 1, 'CREW: THREE HATS', function (d) {
    d.p('gold', or(ell(6.4, 10, 5.6, 1.8), ell(6.4, 7.6, 3.2, 3)));
    d.p('red', ell(6.4, 8.6, 3.2, 0.9), { line: false });
    d.p('dark', or(poly([[12.6, 16.6], [17.4, 12.4], [22.4, 16.6], [17.4, 18.6]])));
    d.p('white', star(17.4, 15.6, 1.6, 0.7, 5, -90), { line: false });
    d.p('blue', or(minus(circ(8, 20, 4.6), rect(0, 20, 24, 24)), poly([[12.4, 18], [15.4, 20.4], [13.2, 22]])));
    d.p('steel', rect(16.4, 1.8, 18.4, 10.4, 0.6)); d.p('steel', or(rect(13.4, 4, 21.4, 6, 0.6)));
    d.hi(rect(4.6, 5.6, 5.6, 6.6));
  }, { a: 'gold', b: 'navy', bm: ['dark', 'blue', 'red', 'white', 'steel'] });
  alt('crew', 2, 'CREW: YOU + TWO SHADOWS', function (d) {
    d.p('navy', or(circ(5.6, 8.6, 4), rect(1.4, 13, 9.8, 21, 2.4), circ(18.4, 8.6, 4), rect(14.2, 13, 22.6, 21, 2.4)));
    d.p('teal', rect(6, 17.6, 18, 22.8, 2.5)); headCrew(d, 12, 12.6, 5, 'orange', 'spike');
    d.p('gold', or(rect(3.8, 1.4, 7.4, 2.6), rect(5, 0.2, 6.2, 3.8)), { line: false });
    d.p('gold', or(rect(16.6, 1.4, 20.2, 2.6), rect(17.8, 0.2, 19, 3.8)), { line: false });
    d.hi(rect(9.6, 6.4, 10.6, 7.4));
  }, { a: 'skin', b: 'navy', bm: ['navy', 'teal', 'ink', 'orange', 'gold'] });
  alt('auto', 0, 'AUTO: FAST FORWARD', function (d) {
    d.p('green', poly([[2.4, 4.6], [12.4, 12], [2.4, 19.4]]));
    d.p('green', poly([[11.6, 4.6], [21.6, 12], [11.6, 19.4]]));
    d.hi(rect(3.6, 7.6, 4.6, 8.6));
  }, { a: 'green', b: 'greenD' });
  alt('auto', 1, 'AUTO: GEAR + PLAY', function (d) {
    d.p('grey', or(circ(12, 12, 7.6), teeth(12, 12, 5, 10.6, 8, 3.6, 22.5)));
    d.p('green', poly([[9.6, 7.6], [16.4, 12], [9.6, 16.4]]));
    d.hi(rect(7.8, 6.8, 8.8, 7.8));
  }, { a: 'grey', b: 'green', bm: ['green'] });
  alt('auto', 2, 'AUTO: LITTLE ROBOT', function (d) {
    d.p('steel', seg(12, 1.8, 12, 5.4, 1.2)); d.p('red', circ(12, 2.2, 1.6));
    d.p('steel', or(rect(1.8, 10, 4.4, 15, 0.8), rect(19.6, 10, 22.2, 15, 0.8)));
    d.p('steel', rect(4, 5.2, 20, 20.8, 3));
    d.p('dark', rect(6.4, 8.4, 17.6, 15.6, 1.4));
    d.p('green', or(rect(8.4, 10.2, 10.6, 13), rect(13.4, 10.2, 15.6, 13)), { line: false });
    d.p('dark', or(rect(8, 17.4, 9.4, 18.8), rect(11.3, 17.4, 12.7, 18.8), rect(14.6, 17.4, 16, 18.8)), { line: false });
    d.hi(rect(5.4, 6.4, 6.6, 7.6));
  }, { a: 'steel', b: 'dark', bm: ['dark', 'red', 'green'] });

  var ORDER = ['fist', 'sword', 'fruit', 'ult', 'wheel', 'hero', 'crew', 'book', 'ship', 'board', 'shop', 'fishing', 'settings', 'sound', 'soundoff', 'back', 'restart',
    'roll', 'haul', 'horn', 'auto', 'autooff', 'claim', 'coin', 'pearl', 'gem', 'bounty', 'luck', 'elite', 'boss', 'new', 'locked'];
  var HARD = ['ult', 'haul', 'luck', 'bounty', 'crew', 'auto'];

  /* ------------------------------------------------------------ rasteriser */
  function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function getDef(id) { if (D[id]) return D[id]; var m = /^(\w+)_(\d)$/.exec(id); return ALT[m[1]][+m[2]]; }
  var BSCALE = 0.82, BCX = 11, BCY = 10.8;
  /* returns { w, h, px: Uint8ClampedArray RGBA } at N x N art pixels */
  function render(id, style, N, opt) {
    opt = opt || {}; N = N || 24;
    var df = getDef(id), rec = new Rec(), B = style === 'B';
    ((B && df.b) ? df.b : df.draw)(rec, SH);
    var Bs = (B && df.bB) ? df.bB : df.B;
    var parts = rec.parts, idx = new Int16Array(N * N).fill(-1), i, x, y, k = 24 / N;
    for (i = 0; i < parts.length; i++) { var f = parts[i].f, hole = parts[i].mat === 'hole';
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
        var ax = (x + 0.5) * k, ay = (y + 0.5) * k;
        if (B) { ax = 12 + (ax - BCX) / BSCALE; ay = 12 + (ay - BCY) / BSCALE; }
        if (f(ax, ay)) idx[y * N + x] = hole ? -1 : i; } }
    var out = new Uint8ClampedArray(N * N * 4), col = new Array(N * N), t = Math.max(1, Math.round(N / 24));
    function at(x, y) { return (x < 0 || y < 0 || x >= N || y >= N) ? -1 : idx[y * N + x]; }
    function put(p, c, a) { var v = hex(c); out[p * 4] = v[0]; out[p * 4 + 1] = v[1]; out[p * 4 + 2] = v[2]; out[p * 4 + 3] = a == null ? 255 : a; }
    if (!B) {
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p = y * N + x, j = idx[p]; if (j < 0) continue;
        var part = parts[j], m = part.mat;
        if (FLAT[m] && !RAMP[m]) { col[p] = FLAT[m]; continue; }
        var r = RAMP[m] || RAMP.grey;
        if (part.o.flat) { col[p] = r[1]; continue; }
        var up = at(x, y - t) === j, dn = at(x, y + t) === j, lf = at(x - t, y) === j, rt = at(x + t, y) === j;
        col[p] = !up ? r[0] : (!dn || !rt) ? r[2] : !lf ? r[0] : r[1];
        if (part.o.line !== false) { var nb = [at(x, y - 1), at(x, y + 1), at(x - 1, y), at(x + 1, y)];
          for (var q = 0; q < 4; q++) if (nb[q] >= 0 && nb[q] < j && parts[nb[q]].mat !== 'ink') { col[p] = INK; break; } } }
      /* the one glint */
      rec.his.forEach(function (f) { for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p = y * N + x; if (idx[p] >= 0 && f((x + 0.5) * k, (y + 0.5) * k)) col[p] = '#FFFFFF'; } });
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p2 = y * N + x;
        if (idx[p2] >= 0) put(p2, col[p2]);
        else { var near = false; for (var dy = -t; dy <= t && !near; dy++) for (var dx = -t; dx <= t; dx++) { if (Math.abs(dx) + Math.abs(dy) > t + (t > 1 ? 1 : 0)) continue; if (at(x + dx, y + dy) >= 0) { near = true; break; } }
          if (near) put(p2, INK); } }
    } else {
      var a = Bs.a || parts[0].mat, bmats = Bs.bm || [], C = Bs.c || {};
      var ca = C[a] || (RAMP[a] ? RAMP[a][1] : FLAT[a]), cb = Bs.b ? (RAMP[Bs.b] ? (Bs.b === a ? RAMP[a][2] : RAMP[Bs.b][1]) : FLAT[Bs.b]) : (RAMP[a] ? RAMP[a][2] : INK);
      if (Bs.b === 'dark') cb = '#2A2236'; if (Bs.b === 'navy') cb = '#24306E';
      var fill = new Uint8Array(N * N);
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p3 = y * N + x, j3 = idx[p3]; if (j3 < 0) continue; fill[p3] = 1;
        var m3 = parts[j3].mat; put(p3, (m3 === 'ink' || bmats.indexOf(m3) >= 0) ? cb : (m3 === a ? ca : (C[m3] || ca))); }
      var R = 2 * N / 24, R2 = R * R + 0.6, bord = new Uint8Array(N * N), ri = Math.ceil(R);
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p4 = y * N + x; if (fill[p4]) continue;
        outer: for (var ey = -ri; ey <= ri; ey++) for (var ex = -ri; ex <= ri; ex++) { if (ex * ex + ey * ey > R2) continue; var xx = x + ex, yy = y + ey; if (xx >= 0 && yy >= 0 && xx < N && yy < N && fill[yy * N + xx]) { bord[p4] = 1; break outer; } } }
      var sx = Math.max(1, Math.round(N / 24)), sy = Math.max(2, Math.round(2 * N / 24));
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var p5 = y * N + x; if (fill[p5]) continue;
        if (bord[p5]) { put(p5, '#FFFFFF'); continue; }
        var X = x - sx, Y = y - sy; if (X >= 0 && Y >= 0 && (fill[Y * N + X] || bord[Y * N + X])) put(p5, '#120A1E', 150); }
    }
    if (opt.grey) for (i = 0; i < N * N; i++) { var l = out[i * 4] * 0.3 + out[i * 4 + 1] * 0.59 + out[i * 4 + 2] * 0.11; l = l * 0.5 + 40; out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = l; }
    if (opt.shadow) for (i = 0; i < N * N; i++) if (out[i * 4 + 3]) { out[i * 4] = 74; out[i * 4 + 1] = 80; out[i * 4 + 2] = 110; }
    return { w: N, h: N, px: out };
  }
  /* tone count check (rule: 2 to 4 tones plus outline) */
  function tones(id, style) { var r = render(id, style, 24), s = {}, i; for (i = 0; i < r.px.length; i += 4) if (r.px[i + 3]) s[r.px[i] + ',' + r.px[i + 1] + ',' + r.px[i + 2] + ',' + r.px[i + 3]] = 1; return Object.keys(s).length; }

  G.ICONKIT = { render: render, defs: D, alts: ALT, order: ORDER, hard: HARD, tones: tones, getDef: getDef, ramp: RAMP };
  if (typeof module !== 'undefined') module.exports = G.ICONKIT;
})(typeof window !== 'undefined' ? window : globalThis);
