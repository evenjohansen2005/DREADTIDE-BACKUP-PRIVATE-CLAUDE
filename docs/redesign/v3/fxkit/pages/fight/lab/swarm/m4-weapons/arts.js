/* M4 WEAPONS: the 36 weapon drawings (primitives in weapon space: u = along the weapon from the grip (+ = toward the tip), v = across (+ = the edge /
   underside when he points it forward). parts(s, fr): s = a 0..1 state (opening, extension, slosh, spin), fr = a small integer frame (coins stuck, heat, blink).
   Each def: { id, len (grip to tip, art px), smear [light, deep], parts }. Rasterised natively per angle by weapons.js: no image is ever rotated. */
(function () {
  'use strict';
  var A = window.M4ART = {};
  function rot(pts, cu, cv, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return pts.map(function (p) { var u = p[0] - cu, v = p[1] - cv; return [cu + u * c - v * s, cv + u * s + v * c]; }); }
  function cap(u0, u1, r, m, o) { var p = { t: 'cap', u0: u0, v0: 0, u1: u1, v1: 0, r: r, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function ell(u, v, ru, rv, m, o) { var p = { t: 'ell', u: u, v: v, ru: ru, rv: rv, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function poly(pts, m, o) { var p = { t: 'poly', pts: pts, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function line(pts, r, m, o) { var p = { t: 'line', pts: pts, r: r, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function rect(u0, v0, u1, v1, m, o) { var p = { t: 'rect', u0: u0, v0: v0, u1: u1, v1: v1, m: m }; for (var k in o || {}) p[k] = o[k]; return p; }
  function grip(u0, u1, r, m, wrap) { var out = [cap(u0, u1, r, m || 'leather')]; if (wrap) for (var u = u0 + 1; u < u1; u += 2.5) out.push(rect(u, -r, u + 0.9, r, wrap, { tone: 1 })); return out; }
  A.rot = rot;
  function def(id, len, smear, parts, extra) { var d = { id: id, len: len, smear: smear[0], smearD: smear[1], parts: parts }; for (var k in extra || {}) d[k] = extra[k]; A[id] = d; return d; }

  /* ---------------- COMMON: the ship's own tools */
  def('rustcut', 22, ['#E0A060', '#8A4A2A'], function () { return grip(-6, 1, 1.2, 'leather', 'rope').concat([ell(-7, 0, 1.6, 1.6, 'iron'), poly([[0.5, -3], [2.5, -3], [2.5, 3], [0.5, 3]], 'iron'),
    poly([[2.5, -1.2], [15, -1.5], [22, -3.6], [20, 0.4], [12, 2.3], [2.5, 1.9]], 'rust'), line([[4, 1.4], [12, 1.7], [19.5, 0.2]], 0.45, 'steel', { tone: 3 }),
    poly([[8, 2.4], [9.5, 1.2], [11, 2.5]], 'rust', { cut: 1 }), poly([[15, 1.8], [16.2, 0.8], [17.2, 1.6]], 'rust', { cut: 1 })]); });
  def('belaypin', 20, ['#D8A860', '#86592C'], function () { return [cap(-5, 4, 1.3, 'oak'), ell(-5.5, 0, 1.8, 1.8, 'oak'), rect(3.5, -2.1, 5, 2.1, 'iron'),
    poly([[5, -1.9], [16, -3], [19, -2.4], [20.5, 0], [19, 2.4], [16, 3], [5, 1.9]], 'oak'), line([[8, -0.6], [15, -1]], 0.4, 'wood', { tone: 1 })]; });
  def('boathook', 36, ['#C8D2E2', '#6B4428'], function () { return [cap(-12, 30, 1, 'wood'), rect(-2, -1.2, 2, 1.2, 'rope', { tone: 2 }), rect(28, -1.4, 31, 1.4, 'iron'),
    cap(31, 37, 0.8, 'iron'), line([[30, 0.6], [32, 3.6], [30.5, 5.6], [27.5, 5.2], [26.8, 3.8]], 0.85, 'iron', { shine: 1 })]; });
  def('cleaver', 16, ['#FFFFFF', '#8A96AC'], function () { return grip(-7, 2, 1.4, 'wood').concat([ell(-7.5, 0, 1.5, 1.5, 'iron'), rect(-5, -0.4, -4, 0.4, 'brass', { tone: 3 }), rect(-2, -0.4, -1, 0.4, 'brass', { tone: 3 }),
    poly([[2, -2.6], [16, -3.2], [16.5, 7.4], [3, 8]], 'steel', { shine: 1 }), line([[3.4, 7.4], [16, 6.8]], 0.5, 'white'), ell(13.4, -0.6, 1.3, 1.3, 'steel', { cut: 1 })]); });
  def('oar', 35, ['#D8A860', '#86592C'], function () { return [cap(-12, 21, 1.15, 'oak'), rect(-12, -1.2, -9, 1.2, 'rope'), poly([[20, -1.3], [24, -3.6], [33, -3.6], [35.5, -1.8], [35.5, 1.8], [33, 3.6], [24, 3.6], [20, 1.3]], 'oak'),
    rect(25, -3.6, 27, 3.6, 'red'), line([[27.5, 0], [34, 0]], 0.4, 'wood', { tone: 1 })]; });
  def('mop', 30, ['#E8DCC0', '#8A7A5A'], function (s) { var out = [cap(-8, 21, 1, 'wood'), rect(20, -2.4, 22.5, 2.4, 'iron')], sw = (s - 0.5) * 7;
    for (var k = -2; k <= 2; k++) out.push(line([[22.5, k * 1.1], [26, k * 1.7 + sw * 0.4], [30, k * 2.1 + sw]], 0.75, k & 1 ? 'cloth' : 'bone')); return out; });

  /* ---------------- RARE: one trick each */
  def('spyglass', 30, ['#FFE27A', '#C98A1C'], function (s) { var out = [cap(-6, 5, 2.1, 'brass', { shine: 1 }), rect(-3, -2.2, 2, 2.2, 'leather'), ell(-6.5, 0, 2.5, 2.5, 'brass'), rect(5, -2.5, 6, 2.5, 'brass', { tone: 3 })], segs = [[2, 'brass'], [1.6, 'brass'], [1.2, 'steel']], u = 6;
    segs.forEach(function (sg, i) { var L = 2 + 8 * s; out.push(rect(u, -sg[0], u + L + (i === 2 ? 2 : 0), sg[0], sg[1], { shine: 1 })); if (i < 2) out.push(rect(u + L, -sg[0] - 0.4, u + L + 0.8, sg[0] + 0.4, 'brass', { tone: 4 })); u += L; });
    out.push(poly([[u + 1, -1.2], [u + 6, 0], [u + 1, 1.2]], 'steel', { shine: 1 })); return out; }, { lenAt: function (s) { return 13 + 24 * s; } });
  def('lantern', 8, ['#FFD23C', '#FF8A2C'], function () { return grip(-5, 4, 1.2, 'wood').concat([ell(-5.5, 0, 1.5, 1.5, 'iron'), ell(4.5, 0, 1.4, 1.4, 'iron', { hole: 0.8 })]); });
  def('tideglass', 25, ['#C8F4FF', '#1B6E9A'], function (s, fr) { var bl = [[2.5, -1.8], [17, -2.2], [25, -3.2], [22, 0.8], [12, 2.6], [2.5, 2.2]], a = 3 + s * 12, b = a + 8;
    return grip(-6, 1, 1.2, 'navy', 'brass').concat([ell(-6.8, 0, 1.7, 1.7, 'brass'), poly([[0.5, -3.4], [2.5, -3.4], [2.5, 3.4], [0.5, 3.4]], 'brass'), poly(bl, 'glass', { shine: 1 })].concat(fr === 1 ? [] : [
      poly([[a, -1], [b, -1.2 - (b > 17 ? 1 : 0)], [b, 1.6], [a, 1.6]], 'sea'), line([[a, -1.1], [b, -1.3]], 0.4, 'sea', { tone: 4 })])); });
  def('compass', 29, ['#FFFFFF', '#8A96AC'], function () { return grip(-6, 1, 1.1, 'navy').concat([ell(-6.6, 0, 1.4, 1.4, 'brass'), line([[2, 0], [29, 0]], 0.7, 'steel', { shine: 1 }), ell(1.5, 0, 3.4, 5, 'brass', { shine: 1 }), ell(1.7, 0, 2.3, 3.6, 'pearl', { flat: 1 })]); });
  def('coral', 18, ['#FFD0D8', '#D8506A'], function (s, fr) { var out = grip(-6, 3, 1.3, 'rope').concat([poly([[3, -1.6], [15, -2.6], [18, -1.6], [18.5, 1], [15, 2.6], [3, 1.6]], 'coral')]), br = [[[8, -2], [10, -5], [9, -7]], [[12, 2.4], [14, 5.6], [17, 6]], [[15, -2.4], [18, -5], [20, -4.6]], [[6, 1.8], [6, 5], [8, 6.6]]];
    for (var i = 0; i < Math.min(4, fr || 0); i++) { out.push(line(br[i], 0.9, 'coral')); out.push(ell(br[i][2][0], br[i][2][1], 1.1, 1.1, 'shell')); } out.push(ell(16, 0, 1, 1, 'pearl')); return out; });
  def('boardaxe', 18, ['#C8D2E2', '#4A5468'], function () { return [cap(-4, 17, 1, 'wood'), rect(-4, -1.1, -1, 1.1, 'rope', { tone: 2 }), ell(-4.6, 0, 1.3, 1.3, 'iron', { hole: 0.6 }),
    poly([[12, -1.3], [15, -1.3], [19.5, -0.5], [21, 3], [20, 7.5], [17.5, 6], [14.5, 3], [12, 1.3]], 'iron', { shine: 1 }), line([[19.8, 0], [20.6, 3.2], [19.8, 7]], 0.5, 'steel', { tone: 4 }), poly([[12.2, -1.2], [11.4, -4.6], [14.4, -1.2]], 'iron')]; });

  /* ---------------- EPIC: the weapon changes shape mid-swing */
  def('fanfold', 24, ['#E0C0FF', '#6A2AA8'], function (s) { var bl = [[3, -1.1], [16, -1.3], [24, -2.8], [21, 0.6], [12, 1.9], [3, 1.6]], out = grip(-6, 1, 1.2, 'leather', 'brass').concat([ell(-6.6, 0, 1.5, 1.5, 'brass')]);
    [-1, 1, 0].forEach(function (k) { if (k && s < 0.05) return; out.push(poly(rot(bl, 2, 0, k * s * 26), k ? 'iron' : 'steel', { shine: 1 })); });
    out.push(ell(2, 0, 3, 3, 'brass')); out.push(ell(2, 0, 1.2, 1.2, 'gold', { tone: 4 })); for (var i = 0; i < 6; i++) { var a = i * 60 + s * 120, c = Math.cos(a * Math.PI / 180), sn = Math.sin(a * Math.PI / 180); out.push(ell(2 + c * 3.4, sn * 3.4, 0.8, 0.8, 'brass', { tone: 2 })); } return out; });
  def('piston', 25, ['#FFB03C', '#5A5068'], function (s) { return grip(-7, 0, 1.3, 'leather', 'iron').concat([cap(-9 - s * 2, -7, 1.6, 'iron'), ell(-10 - s * 3, 0, 1.2, 1.9, 'brass'),
    poly([[0, -3], [3, -3], [3, 3], [0, 3]], 'iron'), poly([[3, -2], [21, -2.2], [25, 0], [21, 2.6], [3, 2.6]], 'steel', { shine: 1 }), cap(3, 13, 2.2, 'iron', { v0: -3.4, v1: -3.4 }), rect(5, -5.6, 6.2, -1.4, 'brass'), rect(10, -5.6, 11.2, -1.4, 'brass'), ell(13.8, -3.4, 1, 1, 'ember', { tone: 3 })]); });
  def('lodestone', 25, ['#FF8A70', '#A82030'], function (s, fr) { var out = [cap(-7, 16, 1.2, 'wood'), rect(-7, -1.3, -3, 1.3, 'leather'), ell(-7.6, 0, 1.5, 1.5, 'iron'),
    poly([[15, -6.5], [23, -6.5], [27, -4], [27, 4], [23, 6.5], [15, 6.5], [15, 3.4], [22.5, 3.4], [23.6, 2], [23.6, -2], [22.5, -3.4], [15, -3.4]], 'red', { shine: 1 }), rect(13, -6.5, 16.5, -3.4, 'steel', { shine: 1 }), rect(13, 3.4, 16.5, 6.5, 'steel', { shine: 1 }), rect(15.5, -1, 19, 1, 'iron')];
    var cs = [[13, -7.5], [13.4, 7.4], [11.6, -6], [12, 6.2], [14.8, -8.4], [11, 7.8]]; for (var i = 0; i < Math.min(6, fr || 0); i++) out.push(ell(cs[i][0] - 1, cs[i][1], 1.5, 1.5, 'gold', { shine: 1 })); return out; });
  def('clamshell', 24, ['#FFE0EC', '#B86A8A'], function (s) { var top = [[2, -0.5], [8, -5], [17, -6], [24, -2.2], [24, -0.2], [2, -0.2]], bot = [[2, 0.5], [8, 5], [17, 6], [24, 2.2], [24, 0.2], [2, 0.2]], out = grip(-6, 1, 1.3, 'navy', 'pearl');
    if (s > 0.1) { out.push(ell(10, 0, 2 + s * 2.4, 2 + s * 2.4, 'pearl', { shine: 1 })); for (var k = 0; k < 4; k++) out.push(poly([[12 + k * 3, -0.6 - s * 2], [13.5 + k * 3, -0.6 - s * 2 + 2], [15 + k * 3, -0.6 - s * 2]], 'bone')); }
    out.push(poly(rot(top, 2, 0, -s * 32), 'shell', { shine: 1 })); out.push(poly(rot(bot, 2, 0, s * 32), 'shell'));
    [5, 9, 13, 17].forEach(function (u) { out.push(line(rot([[3, -0.8], [u + 2, -5.2]], 2, 0, -s * 32), 0.4, 'shell', { tone: 1 })); out.push(line(rot([[3, 0.8], [u + 2, 5.2]], 2, 0, s * 32), 0.4, 'shell', { tone: 1 })); });
    out.push(ell(2, 0, 2.4, 2.4, 'brass')); return out; });
  def('skysail', 33, ['#FFF8E8', '#8A7A5A'], function (s) { var b = 1.5 + s * 5; return [cap(-10, 24, 1, 'wood'), rect(-10, -1.1, -6, 1.1, 'rope'), cap(14, 14, 0.8, 'wood', { v0: -8, v1: 8 }), line([[14, -8], [14, 8]], 0.8, 'wood'),
    poly([[14.6, -7.4], [21 + b, -6], [22 + b * 1.3, 0], [21 + b, 6], [14.6, 7.4]], 'cloth'), line([[16, -7], [20 + b, 0], [16, 7]], 0.35, 'cloth', { tone: 1 }), ell(17.5 + b * 0.6, 0, 1.6, 1.6, 'red', { tone: 2 }),
    poly([[23, -1.4], [28, -2.2], [33.5, -5.6], [32.4, -0.4], [28, 2], [23, 1.4]], 'steel', { shine: 1 })]; });
  def('quill', 34, ['#4A4058', '#140C1C'], function () { return [cap(-6, 28, 0.7, 'bone'), poly([[-3, -0.4], [4, -3.6], [16, -4.8], [25, -2.4], [27, -0.4]], 'ink'), poly([[-2, 0.4], [6, 2.8], [18, 3.4], [26, 1.4], [27, 0.4]], 'ink'),
    line([[0, -1.6], [3, -3.2]], 0.4, 'ink', { cut: 1 }), line([[10, 1.4], [13, 3.4]], 0.4, 'ink', { cut: 1 }), line([[-4, 0], [27, 0]], 0.45, 'bone', { tone: 3 }),
    poly([[27, -1.6], [30, -1.6], [35, 0], [30, 1.6], [27, 1.6]], 'gold', { shine: 1 }), line([[30, 0], [34.4, 0]], 0.3, 'gold', { tone: 0 }), ell(29.6, 0, 0.7, 0.7, 'gold', { tone: 0 })]; });

  /* ---------------- LEGENDARY: the weapon changes the scene */
  def('lighthouse', 38, ['#FFF0A8', '#C98A1C'], function () { var out = [cap(-8, 4, 1.3, 'wood'), ell(4, 0, 1.4, 5.4, 'iron', { shine: 1 })];
    for (var i = 0; i < 5; i++) { var u0 = 5 + i * 5.4, u1 = u0 + 5.4, w0 = 4.2 * (1 - (u0 - 5) / 32), w1 = 4.2 * (1 - (u1 - 5) / 32); out.push(poly([[u0, -w0], [u1, -w1], [u1, w1], [u0, w0]], i & 1 ? 'bone' : 'red', { shine: 1 })); }
    out.push(rect(31, -2.2, 33, 2.2, 'brass')); out.push(ell(35, 0, 2.6, 2.4, 'sun')); out.push(poly([[37.2, -2.4], [39.4, -1.2], [39.4, 1.2], [37.2, 2.4]], 'brass')); return out; });
  def('starglass', 27, ['#5A58B0', '#1C1A50'], function () { return grip(-6, 1, 1.2, 'navy', 'gold').concat([ell(-6.8, 0, 1.7, 1.7, 'gold'), poly([[0.5, -3.6], [2.5, -3.6], [2.5, 3.6], [0.5, 3.6]], 'gold'),
    poly([[2.5, -3], [17, -3.6], [28, -5.4], [24, 1.4], [12, 3.8], [2.5, 3.4]], 'night', { flat: 1, win: 1 }), line([[3.5, -2], [16.5, -2.4], [25, -3.6]], 0.4, 'night', { tone: 4 })]); });
  def('belltoll', 24, ['#FFE27A', '#C98A1C'], function (s, fr) { var bell = [[13, -2], [14.5, -3.4], [22, -3.4], [23.4, -2], [24, 3.6], [26, 7.4], [11, 7.4], [13, 3.6]], out = [cap(-6, 16, 1.2, 'wood'), rect(-6, -1.3, -2, 1.3, 'leather'), ell(-6.4, 0, 1.4, 1.4, 'brass')];
    out.push(poly(bell, 'brass', { shine: 1 })); out.push(rect(11, 5.8, 26, 7.4, 'gold')); out.push(ell(18.5, 7.6 + (fr ? 1 : 0), 1.5, 1.5, 'iron')); out.push(line([[14, 0], [23, 0]], 0.4, 'brass', { tone: 4 })); return out; });
  def('helm', 26, ['#D8A860', '#86592C'], function (s) { var out = [], C = 14, a0 = s * 45;
    for (var i = 0; i < 8; i++) { var a = (a0 + i * 45) * Math.PI / 180, cu = Math.cos(a), cv = Math.sin(a); out.push(line([[C + cu * 3, cv * 3], [C + cu * 13, cv * 13]], 1, 'oak')); out.push(ell(C + cu * 13.6, cv * 13.6, 1.4, 1.4, 'oak')); }
    out.push(ell(C, 0, 10, 10, 'oak', { hole: 2.6, shine: 1 })); out.push(ell(C, 0, 10.6, 10.6, 'brass', { hole: 0.9 })); out.push(ell(C, 0, 3.2, 3.2, 'brass', { shine: 1 })); out.push(ell(C, 0, 1.2, 1.2, 'gold', { tone: 4 }));
    out.push(cap(-1.5, 2, 1.2, 'oak')); return out; });
  def('figurehead', 36, ['#FFD23C', '#86592C'], function (s) { var j = s * 4; return [cap(-10, 25, 1.1, 'wood'), rect(-10, -1.2, -6, 1.2, 'gold', { tone: 2 }), rect(22, -2, 25, 2, 'gold'),
    poly([[24, -2.4], [27, -5], [31, -6.4], [35, -4.6], [37.4, -2.4], [37, -0.6], [31, -0.6], [29, 0.6], [24, 2.4]], 'oak', { shine: 1 }),
    poly([[29, 0.6 + j], [35, 0.4 + j], [36.6, 1.6 + j], [31, 3.4 + j], [25, 3]], 'oak'), poly([[24, -2.6], [25.5, -6.6], [27.6, -5.2], [28.4, -7.6], [30.4, -6.2]], 'gold'),
    ell(32.4, -3.2, 1.1, 0.9, 'sun'), rect(31.5, -0.8, 32.3, 0.4 + j * 0.5, 'bone'), rect(34, -0.8, 34.8, 0.4 + j * 0.5, 'bone'), poly([[36.4, -2.4], [38, -2.8], [37.4, -1.2]], 'oak', { tone: 1 })]; });
  def('hourglass', 15, ['#FFE27A', '#C98A1C'], function (s) { var top = 1 - s; return [rect(-1, -2.6, 0, 2.6, 'brass'), rect(-10.4, -2.6, -9.4, 2.6, 'brass'), ell(-7.4, 0, 2.2, 2, 'glass', { flat: 1 }), ell(-3, 0, 2.2, 2, 'glass', { flat: 1 }), rect(-5.6, -0.5, -4.8, 0.5, 'glass'),
    top > 0.05 ? ell(-7.4 + (1 - top) * 0.8, 0, 1.4 * top + 0.3, 1.3 * top + 0.2, 'sun', { tone: 2 }) : rect(-5.4, -0.2, -5.3, 0.2, 'sun'), s > 0.05 ? ell(-3 - (1 - s) * 0.8, 0, 1.4 * s + 0.3, 1.3 * s + 0.2, 'sun', { tone: 2 }) : rect(-5.4, -0.2, -5.3, 0.2, 'sun'),
    line([[-9.4, -2.4], [-0.6, -2.4]], 0.4, 'brass'), line([[-9.4, 2.4], [-0.6, 2.4]], 0.4, 'brass'), poly([[0, -2.8], [1.6, -2.8], [1.6, 2.8], [0, 2.8]], 'gold'), poly([[1.6, -1.6], [12, -1.4], [15.5, 0], [12, 1.4], [1.6, 1.6]], 'steel', { shine: 1 })]; });

  /* ---------------- MYTHICAL: the weapon is alive, or is a power */
  def('watcher', 27, ['#FF2E63', '#5A0A18'], function (s, fr) { var lid = fr === 1 ? 0.2 : 1; return grip(-6, 1, 1.2, 'obsid', 'myth').concat([ell(-6.8, 0, 1.7, 1.7, 'myth'), poly([[0, -3.6], [3, -2.6], [3, 2.6], [0, 3.6]], 'obsid'),
    poly([[3, -3.8], [12, -4.2], [21, -3.2], [27.4, -0.4], [21, 2.2], [12, 3.4], [3, 3.2]], 'obsid', { shine: 1 }), line([[4, 3], [12, 3.1], [21, 1.9], [27, -0.2]], 0.5, 'myth', { tone: 3 }),
    ell(8.2, -0.2, 3.6, 2.6 * lid + 0.2, 'eye', { flat: 1 })]); });
  def('serpent', 8, ['#3CC8B8', '#0E4A54'], function () { return grip(-5, 4, 1.3, 'teal', 'gold').concat([ell(-5.6, 0, 1.6, 1.6, 'gold'), ell(5, 0, 2, 2, 'teal')]); });
  def('comet', 8, ['#FFF0A8', '#FF8A2C'], function () { return grip(-5, 4, 1.3, 'navy', 'gold').concat([ell(-5.6, 0, 1.6, 1.6, 'gold'), ell(4.6, 0, 1.4, 1.4, 'iron', { hole: 0.7 })]); });
  def('shadowspear', 34, ['#4A4058', '#140C1C'], function () { return [cap(-10, 24, 1, 'ink'), rect(-3, -1.1, 1, 1.1, 'myth', { tone: 2 }), rect(8, -1.1, 9, 1.1, 'myth', { tone: 3 }), rect(14, -1.1, 15, 1.1, 'myth', { tone: 3 }),
    poly([[23, -1.6], [26, -3.4], [35, 0], [26, 3.4], [23, 1.6]], 'ink', { shine: 1 }), line([[25, 0], [33, 0]], 0.4, 'myth', { tone: 3 })]; });
  def('aurora', 31, ['#A8F4E8', '#6A2AA8'], function (s, fr) { var o = (fr || 0) % 3, ms = ['teal', 'vio', 'myth']; return [cap(-10, 17, 1, 'pearl'), rect(-10, -1.1, -6, 1.1, 'navy'),
    poly([[16, -1.6], [20, -5.4], [31, -7.4], [27.4, -2.4], [31.6, 3.6], [22, 2.6], [16, 1.6]], ms[o], { shine: 1 }), poly([[18.4, -2], [22, -4.4], [28, -5.6], [25.4, -1.6]], ms[(o + 1) % 3], { flat: 1 }), poly([[19, 1], [24, 0.4], [29.4, 2.6], [24, 1.8]], ms[(o + 2) % 3], { flat: 1 }), ell(17, 0, 1.6, 2.4, 'gold')]; });
  def('starforge', 27, ['#FFD23C', '#E8402C'], function (s, fr) { var m = ['iron', 'ember', 'hot', 'white'][Math.min(3, fr || 0)]; return grip(-7, 0, 1.4, 'leather', 'iron').concat([ell(-7.8, 0, 1.8, 1.8, 'iron'), poly([[0, -4], [3, -4], [3, 4], [0, 4]], 'iron'),
    poly([[3, -2.8], [22, -3], [27.4, 0], [22, 3], [3, 2.8]], m, { shine: 1 }), line([[4, 0], [22, 0]], 0.5, m, { tone: fr >= 2 ? 4 : 1 })]); });

  /* ---------------- CALAMITY: absurd */
  def('mainmast', 92, ['#D8C8A0', '#4A2E1A'], function (s) { var b = s * 8, out = [cap(-4, 92, 2.6, 'wood', { shine: 1 }), rect(-4, -2.8, 3, 2.8, 'rope'), rect(60, -2.8, 62, 2.8, 'iron'), rect(88, -2.8, 90, 2.8, 'iron'), cap(66, 66, 1.6, 'wood', { v0: -26, v1: 26 }), line([[66, -26], [66, 26]], 1.6, 'wood')];
    out.push(poly([[66.8, -25], [50 - b, -22], [44 - b * 1.4, 0], [50 - b, 22], [66.8, 25]], 'cloth')); out.push(line([[60, -24], [48 - b, 0], [60, 24]], 0.5, 'cloth', { tone: 1 })); out.push(ell(56 - b * 0.6, 0, 5, 5, 'red', { tone: 2 }));
    out.push(poly([[92, -1], [98, -3], [98, 3], [92, 1]], 'red')); return out; }, { big: 1 });
  def('worldanchor', 74, ['#B8C2D2', '#262A36'], function () { return [ell(-2, 0, 4.2, 4.2, 'iron', { hole: 1.6 }), cap(2, 70, 3.2, 'iron', { shine: 1 }), cap(10, 10, 2, 'iron', { v0: -16, v1: 16 }), line([[10, -16], [10, 16]], 2, 'iron'), ell(10, -17, 2.6, 2.6, 'iron'), ell(10, 17, 2.6, 2.6, 'iron'),
    line([[70, 0], [66, -12], [58, -22], [50, -26]], 3.4, 'iron', { shine: 1 }), line([[70, 0], [66, 12], [58, 22], [50, 26]], 3.4, 'iron'), poly([[50, -26], [46, -34], [56, -27]], 'iron'), poly([[50, 26], [46, 34], [56, 27]], 'iron'), ell(70, 0, 4.4, 4.4, 'iron'), rect(28, -3.4, 31, 3.4, 'rust'), rect(46, -3.4, 48, 3.4, 'rust')]; }, { big: 1 });
  def('whale', 58, ['#5A6EB8', '#22306A'], function (s, fr) { var out = [poly([[-3, -7], [2, -1.4], [2, 1.4], [-3, 7], [-1, 0]], 'whale'), cap(2, 12, 2.6, 'whale'),
    poly([[10, -5], [22, -10], [40, -11.6], [52, -9], [58, -3], [58.6, 3], [54, 8], [40, 11], [22, 9.4], [10, 4]], 'whale', { shine: 1 }),
    poly([[22, 4.4], [40, 7.4], [52, 6], [57, 2.4], [54, 8], [40, 11], [22, 9.4]], 'bone')];
    for (var i = 0; i < 5; i++) out.push(line([[26 + i * 6, 5.8 + i * 0.3], [26 + i * 6, 9.6 + i * 0.1]], 0.4, 'bone', { tone: 1 }));
    out.push(poly([[38, 8], [42, 14], [46, 9]], 'whale')); out.push(ell(50, -3, 1.6, fr === 1 ? 0.3 : 1.6, 'eye', { flat: 1 })); if (fr !== 1) out.push(ell(50.6, -2.6, 0.7, 0.8, 'ink', { flat: 1 }));
    out.push(line([[58.4, -0.4], [55, 0.8]], 0.4, 'navy', { tone: 0 })); return out; }, { big: 1 });
  def('mimic', 27, ['#FFD23C', '#C98A1C'], function (s) { var out = [cap(-7, 16, 1.3, 'wood'), rect(-7, -1.4, -3, 1.4, 'leather'), ell(-7.6, 0, 1.5, 1.5, 'gold'),
    poly([[15, -5.6], [27, -5.6], [27, 0], [15, 0]], 'wood'), rect(15, -5.6, 16.4, 0, 'iron'), rect(25.6, -5.6, 27, 0, 'iron')];
    if (s > 0.1) { out.push(poly([[15.4, 0], [26.6, 0], [26.6, 1.2 + s * 6], [15.4, 1.2 + s * 6]], 'red', { flat: 1 })); for (var k = 0; k < 4; k++) { out.push(poly([[16 + k * 2.8, 0], [17.4 + k * 2.8, 2], [18.8 + k * 2.8, 0]], 'bone')); out.push(poly([[16 + k * 2.8, 1.2 + s * 6], [17.4 + k * 2.8, s * 6 - 0.8], [18.8 + k * 2.8, 1.2 + s * 6]], 'bone')); } out.push(ell(21, s * 3 + 1, 1.6, 1.6, 'gold', { shine: 1 })); }
    var lid = rot([[15, 0.2], [27, 0.2], [27, 4.4], [24, 5.6], [18, 5.6], [15, 4.4]], 15, 0, 0).map(function (p) { return [p[0], p[1] + s * 6]; });
    out.push(poly(lid, 'wood', { shine: 1 })); out.push(rect(15, s * 6 + 0.2, 16.4, s * 6 + 4.6, 'iron')); out.push(rect(25.6, s * 6 + 0.2, 27, s * 6 + 4.6, 'iron')); out.push(rect(20, -1.4, 22.4, 1.4 + s * 6 * 0.1, 'gold', { shine: 1 }));
    if (s > 0.1) { out.push(ell(23.6, s * 6 + 2.6, 0.9, 0.9, 'sun')); out.push(ell(18.4, s * 6 + 2.6, 0.9, 0.9, 'sun')); } return out; });
  def('framebar', 250, ['#FFE27A', '#8A5A14'], function () { var out = [rect(-4, -2.5, 250, 2.5, 'brass', { shine: 1 })]; for (var u = 6; u < 250; u += 24) out.push(ell(u, 0, 1, 1, 'gold', { tone: 4 })); out.push(rect(-6, -3.5, -2, 3.5, 'iron')); return out; }, { k: 1, big: 1 });
})();
