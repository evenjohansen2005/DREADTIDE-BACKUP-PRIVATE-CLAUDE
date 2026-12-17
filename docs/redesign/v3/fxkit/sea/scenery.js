/* THE SEA'S SCENERY for the Fishing page: everything that is not a catch.
   Two kinds of thing, both ordinary pictures in Roblox:
   1. PAINTED PIECES (rock ledges with corals, the wreck, the walls, the bones): drawn once into a picture, then only placed. Because they are baked
      pictures they may use any 2D painting (gradients, soft light).
   2. LIVING PLANTS AND JELLYFISH: made like the fish (creatures.js), so they are loops of frames that sway with the same wave.
   Depth is shown the way air shows distance: far things are paler and closer to the water's colour. */
(function () {
  'use strict';
  var C = window.CREATURES, TAU = Math.PI * 2, SCN = window.SCENERY = { pieces: [], plants: [], glows: [] };
  var Sm = C.h.Sm, P = C.h.P, dot = C.h.dot, smooth = C.h.smooth;
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, k) { var x = hex(a), y = hex(b); return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * k) + ',' + Math.round(x[1] + (y[1] - x[1]) * k) + ',' + Math.round(x[2] + (y[2] - x[2]) * k) + ')'; }
  function mixH(a, b, k) { var x = hex(a), y = hex(b), h = function (v) { v = Math.round(v).toString(16); return v.length < 2 ? '0' + v : v; }; return '#' + h(x[0] + (y[0] - x[0]) * k) + h(x[1] + (y[1] - x[1]) * k) + h(x[2] + (y[2] - x[2]) * k); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function trace(x, pts) { x.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) x.lineTo(pts[i][0], pts[i][1]); else x.moveTo(pts[i][0], pts[i][1]); } x.closePath(); }

  // ---------- painters for the baked pieces
  // the stone's colours by depth: sand-warm in the shallows, blue in the reef, violet in the deep. hi = the lit crest, light = the top plane,
  // base = the side, dark = underneath, moss = what grows on top. Everything is pulled a little toward the water's colour at that depth.
  var KEYS = [[200, '#FFF8DC', '#F4DFA0', '#6FA9A6', '#1D5870', '#58C784'], [600, '#DFFFF6', '#8FE6D8', '#2B87A8', '#0F4268', '#3FC492'], [1250, '#B4CCFF', '#7396E4', '#2B4E9C', '#0D2158', '#3BA3AA'],
    [1650, '#9DC0F0', '#5B82C8', '#213F82', '#0A1946', '#2E918C'], [2000, '#8C8EE6', '#4E53B0', '#1C2468', '#070C30', '#6654C0'], [2400, '#7A68B0', '#3C3476', '#151542', '#04061C', '#8A3466']];
  var waterAt = function () { return [20, 120, 170]; };
  function pal(y, fog) {
    var i = 0; while (i < KEYS.length - 2 && y > KEYS[i + 1][0]) i++; var a = KEYS[i], b = KEYS[i + 1], k = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))), w = waterAt(y), h = function (v) { v = Math.round(v).toString(16); return v.length < 2 ? '0' + v : v; }, f = '#' + h(w[0]) + h(w[1]) + h(w[2]);
    var m = function (j, extra) { return mixH(mixH(a[j], b[j], k), f, (fog === undefined ? .1 : fog) + (extra || 0)); };
    return { hi: m(1), light: m(2), base: m(3), dark: m(4, -.04), moss: m(5), ink: mixH(mixH(a[4], b[4], k), '#020818', .55), fog: f, y: y };
  }
  function fogged(p, k) { var o = {}; ['hi', 'light', 'base', 'dark', 'moss', 'ink'].forEach(function (n) { o[n] = mixH(p[n], p.fog, k); }); o.fog = p.fog; o.far = true; return o; }
  // a boulder's outline: a rounded box with a rough edge, flatter underneath
  function blob(cx, cy, rx, ry, r, n, e, jit) {
    var pts = [], i; for (i = 0; i < n; i++) { var a = (i + r() * .55) / n * TAU, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), e) + Math.pow(Math.abs(s), e), -1 / e) * (1 + (r() - .5) * jit); pts.push([cx + c * rx * k, cy + s * ry * k * (s > 0 ? .82 : 1)]); }
    return smooth(pts, 5);
  }
  // a rock: a lit top plane with a bright crest, a side that darkens downward, cut faces, cracks, pits, moss on top, an ink edge like the fish have
  function rock(x, cx, cy, rx, ry, r, pal, o) {
    o = o || {}; var pts = blob(cx, cy, rx, ry, r, 9 + Math.floor(r() * 3), 2.5 + r() * 1.2, .26), i, j, top = Math.max(9, ry * (.24 + r() * .12)), sxh = rx * (.03 + r() * .05);
    if (!o.noShadow) { x.save(); x.globalAlpha = .3; x.fillStyle = pal.dark; x.beginPath(); x.ellipse(cx + rx * .05, cy + ry * .8, rx * 1.04, ry * .36, 0, 0, TAU); x.fill(); x.restore(); }
    trace(x, pts); x.fillStyle = pal.hi; x.fill();
    x.save(); x.clip();
    x.translate(0, 3.5); trace(x, pts); x.fillStyle = pal.light; x.fill(); x.translate(0, -3.5);
    // moss and pale patches on the top plane
    for (i = 0; i < 7; i++) { var mx = cx + (r() - .5) * rx * 1.7, my = cy - ry * (.55 + r() * .4) + 6; x.globalAlpha = .5 + r() * .3; x.fillStyle = i % 3 ? pal.moss : pal.hi; x.beginPath(); x.ellipse(mx, my, rx * (.06 + r() * .1), 3 + r() * 4, 0, 0, TAU); x.fill(); } x.globalAlpha = 1;
    // the side
    x.save(); x.translate(sxh, top); trace(x, pts); x.translate(-sxh, -top); x.clip();
    var g = x.createLinearGradient(0, cy - ry + top, 0, cy + ry); g.addColorStop(0, pal.base); g.addColorStop(.45, pal.base); g.addColorStop(1, pal.dark); x.fillStyle = g; x.fillRect(cx - rx * 1.6, cy - ry * 1.6, rx * 3.2, ry * 3.4);
    for (i = 0; i < 4; i++) { var fx = cx + (r() - .5) * rx * 1.7, fw = rx * (.25 + r() * .45), lit = i === 1; x.globalAlpha = lit ? .2 : .14 + r() * .16; x.fillStyle = lit ? pal.light : pal.dark; x.beginPath(); x.moveTo(fx, cy - ry * 1.2); x.lineTo(fx + fw, cy - ry * 1.2); x.lineTo(fx + fw * (.3 + r() * .9), cy + ry * 1.3); x.lineTo(fx - fw * (.2 + r() * .5), cy + ry * 1.3); x.closePath(); x.fill(); }
    x.globalAlpha = .16; x.strokeStyle = pal.dark; x.lineWidth = 2; for (i = 0; i < 2; i++) { var ly = cy - ry * .1 + i * ry * .42 + r() * 8; x.beginPath(); for (j = 0; j <= 8; j++) { var lx = cx - rx * 1.3 + j * rx * .33, yy = ly + Math.sin(j * 1.9 + i * 3 + r()) * 4; if (j) x.lineTo(lx, yy); else x.moveTo(lx, yy); } x.stroke(); }
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (i = 0; i < 3; i++) { var c0 = [cx + (r() - .5) * rx * 1.3, cy - ry + top + 2 + r() * ry * .3], c1 = [c0[0] + (r() - .5) * 26, c0[1] + 14 + r() * ry * .3], c2 = [c1[0] + (r() - .5) * 34, c1[1] + 12 + r() * ry * .4];
      x.globalAlpha = .55; x.strokeStyle = pal.dark; x.lineWidth = 2.6; x.beginPath(); x.moveTo(c0[0], c0[1]); x.lineTo(c1[0], c1[1]); x.lineTo(c2[0], c2[1]); x.stroke();
      x.globalAlpha = .3; x.strokeStyle = pal.light; x.lineWidth = 1.4; x.beginPath(); x.moveTo(c0[0] + 2.4, c0[1] + 1); x.lineTo(c1[0] + 2.4, c1[1] + 1); x.lineTo(c2[0] + 2.4, c2[1]); x.stroke(); }
    for (i = 0; i < 12; i++) { var qx = cx + (r() - .5) * rx * 1.8, qy = cy + (r() - .45) * ry * 1.5, lit2 = r() < .4; x.globalAlpha = lit2 ? .22 : .3; x.fillStyle = lit2 ? pal.hi : pal.dark; x.beginPath(); x.ellipse(qx, qy, 1.6 + r() * 3.4, 1.2 + r() * 2.2, 0, 0, TAU); x.fill(); }
    // the edge where top meets side: a thin bright line under the crest of the side
    x.restore(); x.globalAlpha = .5; x.strokeStyle = pal.hi; x.lineWidth = 1.6; x.translate(sxh, top + 1.5); trace(x, pts); x.stroke(); x.translate(-sxh, -top - 1.5);
    x.restore(); x.globalAlpha = 1;
    if (!pal.far) { trace(x, pts); x.strokeStyle = pal.ink; x.lineWidth = o.ink || 2.6; x.lineJoin = 'round'; x.globalAlpha = .8; x.stroke(); x.globalAlpha = 1; }
    return [cx + (r() - .5) * rx * .9, cy - ry * .84];
  }
  function branchCoral(x, bx, by, h, col, r) {
    var hi = mixH(col, '#FFFFFF', .42), lo = mixH(col, '#0B1730', .3), segs = [];
    (function grow(px, py, ang, len, w, d) { var ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len; segs.push([px, py, ex, ey, w]); if (d > 0) { var n = d > 2 ? 2 : 2 + (r() < .4 ? 1 : 0); for (var i = 0; i < n; i++) grow(ex, ey, ang + (i - (n - 1) / 2) * (.55 + r() * .25) + (r() - .5) * .2, len * (.66 + r() * .12), w * .72, d - 1); } })(bx, by, -Math.PI / 2 + (r() - .5) * .2, h * .36, h * .11, 4);
    x.lineCap = 'round'; [[lo, 1.25, 0], [col, 1, 0], [hi, .34, -1]].forEach(function (p) { x.strokeStyle = p[0]; segs.forEach(function (s) { x.lineWidth = Math.max(1.5, s[4] * p[1]); x.beginPath(); x.moveTo(s[0] + p[2] * s[4] * .22, s[1] + p[2] * s[4] * .1); x.lineTo(s[2] + p[2] * s[4] * .22, s[3] + p[2] * s[4] * .1); x.stroke(); }); });
  }
  function fanCoral(x, bx, by, h, col, r) {
    var hi = mixH(col, '#FFFFFF', .35), n = 15, i, a0 = -Math.PI / 2 - .95, a1 = -Math.PI / 2 + .95;
    x.beginPath(); x.moveTo(bx, by); for (i = 0; i <= 24; i++) { var a = a0 + (a1 - a0) * i / 24, rr = h * (.86 + .14 * Math.sin(i * 1.7)); x.lineTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr); } x.closePath(); x.fillStyle = col; x.globalAlpha = .5; x.fill(); x.globalAlpha = 1;
    x.lineCap = 'round'; x.strokeStyle = col; for (i = 0; i < n; i++) { var a2 = a0 + (a1 - a0) * i / (n - 1), rr2 = h * (.8 + r() * .22); x.lineWidth = 3.2; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + Math.cos(a2) * rr2 * .5 + (r() - .5) * 8, by + Math.sin(a2) * rr2 * .5, bx + Math.cos(a2) * rr2, by + Math.sin(a2) * rr2); x.stroke(); }
    x.strokeStyle = hi; x.lineWidth = 1.6; for (i = 1; i <= 4; i++) { x.beginPath(); x.arc(bx, by, h * i / 5, a0 + .06, a1 - .06); x.stroke(); }
    x.strokeStyle = mixH(col, '#0B1730', .35); x.lineWidth = 6; x.beginPath(); x.moveTo(bx, by + 6); x.lineTo(bx, by - h * .16); x.stroke();
  }
  function brainCoral(x, bx, by, w, col, r) {
    var hi = mixH(col, '#FFFFFF', .4), lo = mixH(col, '#0B1730', .28), h = w * .62, i;
    x.beginPath(); x.ellipse(bx, by, w / 2, h, 0, Math.PI, 0); x.closePath(); x.fillStyle = hi; x.fill(); x.save(); x.clip();
    var g = x.createLinearGradient(0, by - h, 0, by); g.addColorStop(0, col); g.addColorStop(1, lo); x.beginPath(); x.ellipse(bx + 3, by + 7, w / 2, h, 0, Math.PI, 0); x.fillStyle = g; x.fill();
    x.strokeStyle = lo; x.lineWidth = 2.6; x.lineCap = 'round'; for (i = 0; i < 6; i++) { x.beginPath(); for (var j = 0; j <= 20; j++) { var px = bx - w / 2 + w * j / 20, py = by - h * (.14 + i * .16) + Math.sin(j * 1.25 + i * 2) * 4.5; if (j) x.lineTo(px, py); else x.moveTo(px, py); } x.stroke(); } x.restore(); x.beginPath(); x.ellipse(bx, by, w / 2, h, 0, Math.PI, 0); x.closePath(); x.strokeStyle = mixH(col, '#0B1730', .6); x.lineWidth = 2.2; x.stroke();
  }
  function tubes(x, bx, by, h, col, r) {
    var hi = mixH(col, '#FFFFFF', .4), lo = mixH(col, '#0B1730', .4), n = 4 + Math.floor(r() * 2), i;
    for (i = 0; i < n; i++) { var tx = bx + (i - (n - 1) / 2) * h * .2, th = h * (.55 + r() * .5), tw = h * .17, lean = (i - (n - 1) / 2) * .08;
      x.lineCap = 'round'; x.strokeStyle = lo; x.lineWidth = tw + 4; x.beginPath(); x.moveTo(tx, by); x.lineTo(tx + lean * th, by - th); x.stroke(); x.strokeStyle = col; x.lineWidth = tw; x.stroke();
      x.strokeStyle = hi; x.lineWidth = tw * .26; x.beginPath(); x.moveTo(tx - tw * .22, by - 4); x.lineTo(tx + lean * th - tw * .22, by - th + 4); x.stroke();
      x.fillStyle = lo; x.beginPath(); x.ellipse(tx + lean * th, by - th - 1, tw * .34, tw * .2, 0, 0, TAU); x.fill(); }
  }
  function tableCoral(x, bx, by, w, col) { var hi = mixH(col, '#FFFFFF', .45), lo = mixH(col, '#0B1730', .35); x.fillStyle = lo; x.beginPath(); x.moveTo(bx - w * .08, by); x.lineTo(bx - w * .16, by - w * .28); x.lineTo(bx + w * .16, by - w * .28); x.lineTo(bx + w * .08, by); x.fill();
    x.fillStyle = lo; x.beginPath(); x.ellipse(bx, by - w * .28, w / 2, w * .11, 0, 0, TAU); x.fill(); x.fillStyle = col; x.beginPath(); x.ellipse(bx, by - w * .31, w / 2, w * .1, 0, 0, TAU); x.fill(); x.fillStyle = hi; x.beginPath(); x.ellipse(bx - w * .06, by - w * .335, w * .34, w * .045, 0, 0, TAU); x.fill(); }
  function starfish(x, bx, by, s, col, r) { var pts = [], a0 = r() * TAU, i; for (i = 0; i < 10; i++) { var a = a0 + i / 10 * TAU, rr = i % 2 ? s * .42 : s; pts.push([bx + Math.cos(a) * rr, by + Math.sin(a) * rr * .8]); } trace(x, smooth(pts, 4)); x.fillStyle = col; x.fill(); x.fillStyle = mixH(col, '#FFFFFF', .5); for (i = 0; i < 5; i++) { var a2 = a0 + i / 5 * TAU; x.beginPath(); x.arc(bx + Math.cos(a2) * s * .5, by + Math.sin(a2) * s * .4, s * .07, 0, TAU); x.fill(); } }
  var CORAL = ['#FF6F91', '#FF9A5C', '#C084FC', '#FFD166', '#5EEAD4', '#FF8FB1', '#F97362'];
  // a ledge that grows out of one side of the screen: far shapes behind, the mass at the edge, boulders stepping inward and down, stones at the feet,
  // then a coral garden on top. Returns {c, anchors} (anchors = where the living plants are stood)
  function ledge(w, h, seed, pal, o) {
    if (o.far) pal = fogged(pal, .5); var c = cv(w, h), x = c.getContext('2d'), r = rng(seed), i, n = o.n || 7, list = [], far = fogged(pal, o.far ? .3 : .46), tops = [];
    for (i = 0; i < 3; i++) list.push({ cx: w * (.12 + i * .17 + r() * .06), cy: h * (.4 + i * .12 + r() * .05), rx: w * (.17 + r() * .08), ry: h * (.24 + r() * .1), p: far, back: true });
    list.push({ cx: w * .05, cy: h * .7, rx: w * .27, ry: h * .34, p: pal, mass: true });
    for (i = 0; i < n; i++) { var p = i / (n - 1), q = o.inward ? p : r(), q2 = o.inward ? p : r();
      list.push({ cx: w * (.13 + .64 * q) + (r() - .5) * w * .07, cy: h * (.3 + .5 * q2) + (r() - .5) * h * .05, rx: w * (.15 + r() * .1) * (1 - .22 * p), ry: h * (.095 + r() * .06) * (o.inward ? 1 : 1.2), p: pal }); }
    list.sort(function (a, b) { return (a.back ? 0 : 1) - (b.back ? 0 : 1) || a.cy - b.cy; });
    list.forEach(function (k) { var a = rock(x, k.cx, k.cy, k.rx, k.ry, r, k.p, { noShadow: k.back }); if (!k.mass) tops.push([a, !!k.back, k]);
      if (!k.back && !k.mass && r() < .7) { var m = 1 + Math.floor(r() * 2); for (var j = 0; j < m; j++) rock(x, k.cx + (r() - .5) * k.rx * 1.9, k.cy + k.ry * (.86 + r() * .16), 10 + r() * 15, 7 + r() * 8, r, k.p, { ink: 2, noShadow: true }); } });
    if (o.sand) tops.forEach(function (t) { if (t[1]) return; var a = t[0]; x.fillStyle = mixH('#FFF1C4', pal.fog, .12); x.globalAlpha = .9; x.beginPath(); x.ellipse(a[0], a[1] + 12, 46, 6, 0, 0, TAU); x.fill(); x.globalAlpha = 1; });
    var anchors = [];
    tops.forEach(function (t) {
      var a = t[0], fogk = o.far ? .6 : t[1] ? .5 : (o.fog || .06), col = mixH(CORAL[Math.floor(r() * CORAL.length)], pal.fog, fogk), s = (o.coral || 1) * (t[1] ? .8 : 1), kind = Math.floor(r() * 6);
      if (o.bare) { anchors.push([a[0], a[1] + 8, t[1]]); return; }
      if (kind === 0) branchCoral(x, a[0], a[1] + 10, 110 * s, col, r); else if (kind === 1) fanCoral(x, a[0], a[1] + 10, 86 * s, col, r); else if (kind === 2) brainCoral(x, a[0], a[1] + 14, 96 * s, col, r); else if (kind === 3) tubes(x, a[0], a[1] + 12, 84 * s, col, r); else if (kind === 4) tableCoral(x, a[0], a[1] + 12, 110 * s, col); else anchors.push([a[0], a[1] + 8, t[1]]);
      var b = [a[0] + (r() - .5) * 150, a[1] + 26 + r() * 30]; if (r() < .6) branchCoral(x, b[0], b[1], 60 * s, mixH(CORAL[Math.floor(r() * CORAL.length)], pal.fog, fogk), r); else anchors.push([b[0], b[1], t[1]]);
      if (r() < .5) starfish(x, a[0] + (r() - .5) * 120, a[1] + 40 + r() * 40, 13, mixH('#FF9A5C', pal.fog, fogk), r);
    });
    return { c: c, anchors: anchors };
  }
  // THE WRECK: a galleon bow-down in the sand. Stern castle with lit windows, a broken main mast, rags of sail, a hole with her ribs showing and the
  // gold running out of it. Returns {c, lights: [[x, y, r, colour, speed]...]} in the picture's own pixels (the page puts a twinkling light on each).
  function wreck(sand) {
    var SC = .76, c = cv(Math.round(960 * SC), Math.round(640 * SC)), x = c.getContext('2d'), r = rng(77), i, j, lights = [];
    var Wd = { hi: '#A8D0E2', light: '#5F9CB8', base: '#2B5D80', dark: '#0E2A48', deep: '#041020', ink: '#041020', sail: '#93B8CC', sailD: '#527C98', moss: '#3FAE8C', gold: '#FFD76A' };
    var ROT = .075, CX = 470, CY = 390, cs = Math.cos(ROT), sn = Math.sin(ROT);
    function world(px, py) { return [(CX + (px - CX) * cs - (py - CY) * sn) * SC, (CY + (px - CX) * sn + (py - CY) * cs) * SC]; }
    function main(px) { var d = (px - 520) / 270, y = 334 - 34 * d * d; if (px > 650) y -= (px - 650) * (px - 650) * .0016; return y; }
    function castle(px) { return 222 + (px - 80) * .2; }
    function sheer(px) { return px < 250 ? castle(px) : main(px); }
    function hull() { x.beginPath(); x.moveTo(80, 222); x.lineTo(250, 256); x.lineTo(250, 300); for (var px = 280; px <= 790; px += 30) x.lineTo(px, sheer(px)); x.lineTo(814, 256); x.quadraticCurveTo(806, 384, 704, 448); x.quadraticCurveTo(640, 474, 560, 476); x.lineTo(200, 474); x.quadraticCurveTo(108, 470, 92, 380); x.closePath(); }
    function spar(x0, y0, x1, y1, w0, w1) { var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; if (ny > 0 || (Math.abs(ny) < .01 && nx > 0)) { nx = -nx; ny = -ny; }
      x.beginPath(); x.moveTo(x0 + nx * w0, y0 + ny * w0); x.lineTo(x1 + nx * w1, y1 + ny * w1); x.lineTo(x1 - nx * w1, y1 - ny * w1); x.lineTo(x0 - nx * w0, y0 - ny * w0); x.closePath(); x.fillStyle = Wd.base; x.fill(); x.strokeStyle = Wd.ink; x.lineWidth = 2.4; x.stroke();
      x.beginPath(); x.moveTo(x0 + nx * w0 * .45, y0 + ny * w0 * .45); x.lineTo(x1 + nx * w1 * .45, y1 + ny * w1 * .45); x.strokeStyle = Wd.light; x.lineWidth = Math.max(1.6, w1 * .6); x.globalAlpha = .85; x.stroke(); x.globalAlpha = 1; }
    function rope(x0, y0, x1, y1, sag, w) { x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + (sag || 0), x1, y1); x.strokeStyle = Wd.ink; x.globalAlpha = .7; x.lineWidth = w || 1.8; x.stroke(); x.globalAlpha = 1; }
    function rag(x0, y0, wd, len, seed) {
      var rr = rng(seed * 31 + 5), L = [], Rr = [], k, n2 = 7; for (k = 0; k <= n2; k++) { var t = k / n2, sw = Math.sin(t * 3 + seed) * 8 * t; L.push([x0 + sw - rr() * 5 * t, y0 + t * len]); Rr.push([x0 + wd * (1 - .22 * t) + sw + (rr() * 8 - 2) * t, y0 + t * len * (.86 + rr() * .2)]); }
      x.beginPath(); L.forEach(function (p, k) { if (k) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); });
      var bl = L[n2], br = Rr[n2]; for (k = 1; k < 5; k++) x.lineTo(bl[0] + (br[0] - bl[0]) * k / 5, Math.max(bl[1], br[1]) - (k % 2 ? 14 + rr() * 16 : 0));
      for (k = n2; k >= 0; k--) x.lineTo(Rr[k][0], Rr[k][1]); x.closePath();
      var g = x.createLinearGradient(x0, 0, x0 + wd, 0); g.addColorStop(0, Wd.sail); g.addColorStop(1, Wd.sailD); x.fillStyle = g; x.fill(); x.strokeStyle = Wd.ink; x.lineWidth = 2; x.stroke();
      x.save(); x.clip(); x.strokeStyle = Wd.sailD; x.lineWidth = 2; x.globalAlpha = .75; for (k = 1; k < 3; k++) { x.beginPath(); x.moveTo(x0 + wd * k / 3, y0); x.quadraticCurveTo(x0 + wd * k / 3 + 8, y0 + len * .5, x0 + wd * k / 3 - 4, y0 + len); x.stroke(); }
      x.fillStyle = Wd.deep; x.globalAlpha = .5; for (k = 0; k < 2; k++) { x.beginPath(); x.ellipse(x0 + wd * (.3 + rr() * .4), y0 + len * (.3 + rr() * .45), 3 + rr() * 4, 5 + rr() * 7, rr(), 0, TAU); x.fill(); } x.restore(); x.globalAlpha = 1;
    }
    x.lineJoin = 'round'; x.lineCap = 'round'; x.scale(SC, SC); x.translate(CX, CY); x.rotate(ROT); x.translate(-CX, -CY);
    // ---- behind the hull: bowsprit, masts, yards, rags, rigging
    rope(884, 228, 610, 66, 26); rope(884, 228, 812, 262, 6); spar(786, 284, 884, 228, 7, 3.5); rag(832, 256, 24, 58, 5);
    for (i = 0; i < 3; i++) { rope(610, 128, 546 - i * 17, sheer(546 - i * 17), 0, 1.6); rope(610, 128, 672 + i * 17, sheer(672 + i * 17), 0, 1.6); }
    [.3, .44, .58, .72, .86].forEach(function (t) { var yl = 128 + (sheer(530) - 128) * t; rope(610 + (546 - 610) * t, yl, 610 + (512 - 610) * t, yl + 1, 2, 1.3); rope(610 + (672 - 610) * t, yl, 610 + (706 - 610) * t, yl + 1, 2, 1.3); });
    rag(506, 178, 46, 118, 1); rag(562, 175, 50, 168, 2); rag(630, 171, 40, 88, 3); rag(678, 168, 44, 136, 4);
    spar(610, 340, 610, 56, 9, 5); spar(498, 177, 728, 163, 5, 5);
    x.fillStyle = Wd.base; x.strokeStyle = Wd.ink; x.lineWidth = 2.4; x.beginPath(); x.moveTo(582, 110); x.lineTo(638, 110); x.lineTo(631, 138); x.lineTo(589, 138); x.closePath(); x.fill(); x.stroke(); x.fillStyle = Wd.light; x.fillRect(579, 105, 62, 7); x.strokeRect(579, 105, 62, 7);
    x.fillStyle = '#16203C'; x.beginPath(); x.moveTo(612, 58); x.lineTo(678, 51); x.lineTo(664, 65); x.lineTo(692, 76); x.lineTo(660, 83); x.lineTo(674, 98); x.lineTo(612, 94); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = '#C9D9E6'; x.beginPath(); x.arc(637, 73, 6.5, 0, TAU); x.fill(); x.fillRect(633, 77, 8, 6); x.strokeStyle = '#C9D9E6'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(624, 64); x.lineTo(650, 88); x.moveTo(650, 64); x.lineTo(624, 88); x.stroke();
    // the main mast snapped; its top lies across the deck with a rag of sail
    spar(400, 334, 398, 196, 10, 8); x.fillStyle = Wd.light; x.strokeStyle = Wd.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(390, 198); x.lineTo(393, 174); x.lineTo(398, 190); x.lineTo(403, 166); x.lineTo(407, 198); x.closePath(); x.fill(); x.stroke();
    rag(292, 236, 62, 74, 7); spar(414, 204, 232, 250, 7, 5); rope(352, 220, 344, 306, 0, 1.6); rope(276, 240, 290, 300, 0, 1.6); rope(400, 200, 250, 258, 30, 1.6);
    spar(165, 242, 165, 116, 6, 3.5); x.fillStyle = Wd.sail; x.strokeStyle = Wd.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(118, 190); x.lineTo(230, 110); x.lineTo(206, 186); x.lineTo(186, 170); x.lineTo(170, 200); x.lineTo(150, 182); x.closePath(); x.fill(); x.stroke(); spar(106, 198, 238, 102, 4, 3);
    rope(165, 118, 250, 258, 0, 1.5); rope(165, 118, 84, 222, 0, 1.5);
    // the stern lantern
    x.strokeStyle = Wd.ink; x.lineWidth = 3; x.beginPath(); x.moveTo(84, 224); x.lineTo(70, 196); x.stroke(); x.fillStyle = Wd.ink; x.fillRect(60, 170, 20, 28); x.fillStyle = '#FFE27A'; x.fillRect(63, 174, 14, 20); lights.push(world(70, 184).concat([64, '#FFC76A', 700]));
    // the rudder
    x.fillStyle = Wd.base; x.strokeStyle = Wd.ink; x.lineWidth = 2.6; x.beginPath(); x.moveTo(94, 388); x.lineTo(70, 398); x.lineTo(64, 474); x.lineTo(100, 472); x.closePath(); x.fill(); x.stroke();
    // ---- the hull
    hull(); x.fillStyle = Wd.hi; x.fill(); x.save(); x.clip();
    x.translate(0, 4); hull(); x.fillStyle = Wd.light; x.fill(); x.translate(0, 9);
    var g = x.createLinearGradient(0, 240, 0, 480); g.addColorStop(0, Wd.base); g.addColorStop(.5, Wd.base); g.addColorStop(1, Wd.dark); hull(); x.fillStyle = g; x.fill(); x.translate(0, -13);
    x.strokeStyle = Wd.dark; x.lineWidth = 2;
    for (i = 1; i <= 9; i++) { x.globalAlpha = .5; x.beginPath(); for (j = 60; j <= 830; j += 30) { var py = main(j) + 14 + i * 20 - (j > 700 ? (j - 700) * .08 * i : 0); if (j > 60) x.lineTo(j, py); else x.moveTo(j, py); } x.stroke(); }
    for (i = 0; i < 34; i++) { var bx = 100 + r() * 700, row = 1 + Math.floor(r() * 8), by = main(bx) + 14 + row * 20; x.globalAlpha = .45; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx, by + 20); x.stroke(); }
    [34, 96].forEach(function (off) { x.globalAlpha = .55; x.strokeStyle = Wd.light; x.lineWidth = 7; x.beginPath(); for (j = 60; j <= 830; j += 30) { if (j > 60) x.lineTo(j, main(j) + off); else x.moveTo(j, main(j) + off); } x.stroke(); x.strokeStyle = Wd.dark; x.lineWidth = 2; x.beginPath(); for (j = 60; j <= 830; j += 30) { if (j > 60) x.lineTo(j, main(j) + off + 5); else x.moveTo(j, main(j) + off + 5); } x.stroke(); });
    x.globalAlpha = 1;
    // the stern castle: a gilded band and three lit windows
    x.strokeStyle = '#B79A58'; x.lineWidth = 5; x.beginPath(); x.moveTo(78, 236); x.lineTo(250, 270); x.stroke(); x.strokeStyle = Wd.dark; x.lineWidth = 2; x.beginPath(); x.moveTo(78, 240); x.lineTo(250, 274); x.stroke();
    [108, 156, 204].forEach(function (px) { var wy = castle(px) + 26; x.fillStyle = Wd.ink; x.beginPath(); x.moveTo(px - 3, wy + 36); x.lineTo(px - 3, wy + 8); x.arc(px + 11, wy + 8, 14, Math.PI, 0); x.lineTo(px + 25, wy + 36); x.closePath(); x.fill();
      x.fillStyle = '#FFD76A'; x.beginPath(); x.moveTo(px, wy + 33); x.lineTo(px, wy + 9); x.arc(px + 11, wy + 9, 11, Math.PI, 0); x.lineTo(px + 22, wy + 33); x.closePath(); x.fill(); x.fillStyle = '#FFF3C4'; x.fillRect(px + 2, wy + 12, 7, 9);
      x.strokeStyle = Wd.ink; x.lineWidth = 2.2; x.beginPath(); x.moveTo(px + 11, wy - 2); x.lineTo(px + 11, wy + 33); x.moveTo(px, wy + 18); x.lineTo(px + 22, wy + 18); x.stroke(); lights.push(world(px + 11, wy + 16).concat([58, '#FFC76A', 900])); });
    // gunports, one with her cannon still run out
    [300, 366, 432, 716].forEach(function (px, k) { var py = main(px) + 50; x.fillStyle = Wd.light; x.fillRect(px - 3, py - 3, 32, 28); x.fillStyle = Wd.deep; x.fillRect(px, py, 26, 22); x.fillStyle = Wd.base; x.strokeStyle = Wd.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(px - 2, py - 4); x.lineTo(px + 28, py - 4); x.lineTo(px + 26, py - 14); x.lineTo(px, py - 14); x.closePath(); x.fill(); x.stroke();
      if (k === 1) { x.fillStyle = '#31475E'; x.fillRect(px + 5, py + 6, 16, 11); x.fillStyle = '#4E6C88'; x.fillRect(px + 5, py + 6, 16, 3); x.fillStyle = Wd.deep; x.beginPath(); x.arc(px + 13, py + 12, 3, 0, TAU); x.fill(); } });
    // the hole, her ribs, the glow of what is inside
    var hole = [[516, 376], [548, 352], [572, 368], [604, 346], [636, 362], [668, 350], [686, 386], [672, 420], [692, 448], [640, 464], [600, 452], [566, 470], [534, 446], [510, 418]];
    trace(x, hole); x.fillStyle = Wd.deep; x.fill(); x.save(); x.clip();
    var hg = x.createLinearGradient(0, 400, 0, 476); hg.addColorStop(0, 'rgba(255,196,64,0)'); hg.addColorStop(1, 'rgba(255,196,64,.5)'); x.fillStyle = hg; x.fillRect(500, 340, 200, 140);
    for (i = 0; i < 6; i++) { x.strokeStyle = Wd.ink; x.lineWidth = 12; x.beginPath(); x.moveTo(528 + i * 30, 478); x.quadraticCurveTo(516 + i * 30, 410, 534 + i * 30, 340); x.stroke(); x.strokeStyle = Wd.base; x.lineWidth = 8; x.stroke(); x.strokeStyle = Wd.light; x.lineWidth = 2.4; x.beginPath(); x.moveTo(525 + i * 30, 478); x.quadraticCurveTo(513 + i * 30, 410, 531 + i * 30, 340); x.stroke(); }
    x.restore(); trace(x, hole); x.strokeStyle = Wd.ink; x.lineWidth = 3; x.stroke();
    [[502, 390, 20, -.2], [498, 412, 15, .1], [676, 372, 18, .25], [688, 432, 16, -.15], [556, 350, 14, 1.2], [620, 344, 16, 1.5]].forEach(function (b) { x.save(); x.translate(b[0], b[1]); x.rotate(b[3]); x.fillStyle = Wd.light; x.strokeStyle = Wd.ink; x.lineWidth = 1.8; x.fillRect(0, -3, b[2], 7); x.strokeRect(0, -3, b[2], 7); x.restore(); });
    // what grows on her
    for (i = 0; i < 26; i++) { var mx = i < 6 ? 90 + r() * 150 : 262 + r() * 530, my = sheer(mx) + 10, ml = 10 + r() * 36; x.globalAlpha = .9; x.fillStyle = i % 3 ? Wd.moss : '#63C7A0'; x.beginPath(); x.moveTo(mx - 5, my); x.lineTo(mx + 5, my); x.quadraticCurveTo(mx + 3, my + ml * .6, mx + (r() - .5) * 6, my + ml); x.quadraticCurveTo(mx - 3, my + ml * .6, mx - 5, my); x.fill(); }
    for (i = 0; i < 9; i++) { var cx0 = 130 + r() * 640, cy0 = main(cx0) + 120 + r() * 50; for (j = 0; j < 6; j++) { x.globalAlpha = .5; x.fillStyle = Wd.hi; x.beginPath(); x.arc(cx0 + (r() - .5) * 26, cy0 + (r() - .5) * 16, 1.6 + r() * 2.6, 0, TAU); x.fill(); } }
    x.globalAlpha = 1; var sg = x.createLinearGradient(0, 400, 0, 480); sg.addColorStop(0, 'rgba(4,16,32,0)'); sg.addColorStop(1, 'rgba(4,16,32,.55)'); x.fillStyle = sg; x.fillRect(40, 400, 800, 90);
    x.restore(); hull(); x.strokeStyle = Wd.ink; x.lineWidth = 3.2; x.stroke();
    // rails (one stretch torn away), figurehead, anchor chain
    function rail(a, b, step, hgt, f) { var px, pts = []; for (px = a; px <= b; px += step) { x.strokeStyle = Wd.ink; x.lineWidth = 5; x.beginPath(); x.moveTo(px, f(px) + 1); x.lineTo(px, f(px) - hgt); x.stroke(); x.strokeStyle = Wd.base; x.lineWidth = 2.4; x.stroke(); pts.push([px, f(px) - hgt]); }
      [[Wd.ink, 6.5], [Wd.light, 3]].forEach(function (s) { x.strokeStyle = s[0]; x.lineWidth = s[1]; x.beginPath(); pts.forEach(function (p, k) { if (k) x.lineTo(p[0], p[1]); else x.moveTo(p[0] - 5, p[1]); }); x.lineTo(pts[pts.length - 1][0] + 5, pts[pts.length - 1][1]); x.stroke(); }); }
    rail(264, 418, 22, 18, sheer); rail(506, 780, 22, 18, sheer); rail(88, 244, 19.5, 15, castle);
    x.strokeStyle = Wd.ink; x.lineWidth = 6.5; x.beginPath(); x.moveTo(423, sheer(420) - 18); x.lineTo(452, sheer(450) + 4); x.stroke(); x.strokeStyle = Wd.light; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#A88A4C'; x.strokeStyle = Wd.ink; x.lineWidth = 2.4; trace(x, smooth([[810, 262], [834, 270], [846, 292], [836, 316], [814, 328], [802, 300]], 5)); x.fill(); x.stroke(); x.strokeStyle = '#E2C987'; x.lineWidth = 2.6; x.beginPath(); x.arc(826, 296, 11, -1.2, 3.6); x.stroke(); x.beginPath(); x.arc(826, 296, 4.5, 0, TAU); x.stroke();
    x.fillStyle = Wd.deep; x.beginPath(); x.ellipse(770, sheer(770) + 30, 7, 9, 0, 0, TAU); x.fill();
    for (i = 0; i < 8; i++) { x.strokeStyle = Wd.ink; x.lineWidth = 4.4; x.beginPath(); x.ellipse(772 + i * 3.4, sheer(770) + 44 + i * 19, i % 2 ? 3 : 5, 8.5, .15, 0, TAU); x.stroke(); x.strokeStyle = '#7C9DB6'; x.lineWidth = 1.8; x.stroke(); }
    // ---- the sand she lies in (level, so the transform is undone), the gold, a barrel, loose planks
    x.setTransform(SC, 0, 0, SC, 0, 0);
    var S0 = { hi: mixH('#E4EEFA', sand.fog, .3), light: mixH('#A9C0E0', sand.fog, .34), base: mixH('#5F7FB4', sand.fog, .4), dark: sand.dark };
    var mound = smooth([[-40, 500], [70, 462], [200, 446], [370, 466], [520, 478], [640, 470], [760, 476], [860, 484], [925, 500], [944, 536], [900, 584], [760, 588], [640, 612], [480, 600], [330, 622], [180, 604], [60, 618], [-40, 600]], 6);
    trace(x, mound); x.fillStyle = S0.hi; x.fill(); x.save(); x.clip(); x.translate(0, 4); trace(x, mound); x.fillStyle = S0.light; x.fill(); x.translate(0, 16); var mg = x.createLinearGradient(0, 480, 0, 620); mg.addColorStop(0, S0.base); mg.addColorStop(.5, sand.base); mg.addColorStop(1, sand.dark); trace(x, mound); x.fillStyle = mg; x.fill(); x.translate(0, -20);
    x.strokeStyle = S0.hi; x.lineWidth = 2; for (i = 0; i < 9; i++) { var ry0 = 474 + r() * 26, rx0 = r() * 860; x.globalAlpha = .35; x.beginPath(); x.moveTo(rx0, ry0); x.quadraticCurveTo(rx0 + 30, ry0 - 5, rx0 + 60 + r() * 40, ry0 + 1); x.stroke(); }
    for (i = 0; i < 30; i++) { x.globalAlpha = .25; x.fillStyle = r() < .5 ? S0.hi : sand.dark; x.beginPath(); x.ellipse(r() * 960, 486 + r() * 110, 2 + r() * 5, 1.5 + r() * 2, 0, 0, TAU); x.fill(); } x.restore(); x.globalAlpha = 1;
    trace(x, mound); x.strokeStyle = sand.ink; x.lineWidth = 2.6; x.globalAlpha = .8; x.stroke(); x.globalAlpha = 1;
    [[250, 470, 60, .12], [430, 486, 44, -.2], [800, 500, 54, .3]].forEach(function (b) { x.save(); x.translate(b[0], b[1]); x.rotate(b[3]); x.fillStyle = Wd.base; x.strokeStyle = Wd.ink; x.lineWidth = 2.2; x.fillRect(0, 0, b[2], 9); x.strokeRect(0, 0, b[2], 9); x.fillStyle = Wd.light; x.fillRect(1, 1, b[2] - 2, 2.5); x.restore(); });
    x.save(); x.translate(852, 468); x.rotate(.35); x.fillStyle = '#3A5F78'; x.strokeStyle = Wd.ink; x.lineWidth = 2.4; x.beginPath(); x.ellipse(0, 0, 30, 22, 0, 0, TAU); x.fill(); x.stroke(); x.strokeStyle = '#8FB4C8'; x.lineWidth = 3; [-14, 14].forEach(function (o) { x.beginPath(); x.ellipse(o, 0, 5, 20, 0, -Math.PI / 2, Math.PI / 2); x.stroke(); }); x.restore();
    var gx = 628, gy = 470; trace(x, smooth([[gx - 96, gy + 26], [gx - 58, gy - 10], [gx - 6, gy - 30], [gx + 54, gy - 14], [gx + 112, gy + 26]], 6)); x.fillStyle = '#C98A2C'; x.fill(); x.strokeStyle = Wd.ink; x.lineWidth = 2.4; x.stroke();
    for (i = 0; i < 64; i++) { var far2 = i > 44, px2 = far2 ? gx + 80 + r() * 190 : gx - 78 + r() * 170, py2 = far2 ? gy + 14 + r() * 26 : gy - 16 + r() * 40 - (1 - Math.abs(px2 - gx) / 110) * 12; x.fillStyle = '#8A5A12'; x.beginPath(); x.ellipse(px2, py2 + 1.6, 8, 4.6, 0, 0, TAU); x.fill(); x.fillStyle = r() < .5 ? '#FFE27A' : '#FFC440'; x.beginPath(); x.ellipse(px2, py2, 7.5, 4.2, 0, 0, TAU); x.fill(); x.fillStyle = '#FFF6C8'; x.beginPath(); x.ellipse(px2 - 2, py2 - 1, 3, 1.4, 0, 0, TAU); x.fill(); }
    // a crown and a cup on the pile
    x.fillStyle = '#FFD24A'; x.strokeStyle = '#7A4A0C'; x.lineWidth = 2; x.beginPath(); x.moveTo(gx - 30, gy - 22); x.lineTo(gx - 34, gy - 50); x.lineTo(gx - 22, gy - 38); x.lineTo(gx - 13, gy - 56); x.lineTo(gx - 4, gy - 38); x.lineTo(gx + 8, gy - 50); x.lineTo(gx + 4, gy - 22); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#FF5C86'; x.beginPath(); x.arc(gx - 13, gy - 30, 3.4, 0, TAU); x.fill();
    x.fillStyle = '#FFD24A'; x.beginPath(); x.moveTo(gx + 40, gy - 40); x.lineTo(gx + 66, gy - 40); x.quadraticCurveTo(gx + 62, gy - 18, gx + 56, gy - 16); x.lineTo(gx + 56, gy - 6); x.lineTo(gx + 64, gy - 2); x.lineTo(gx + 42, gy - 2); x.lineTo(gx + 50, gy - 6); x.lineTo(gx + 50, gy - 16); x.quadraticCurveTo(gx + 44, gy - 18, gx + 40, gy - 40); x.closePath(); x.fill(); x.stroke();
    [[gx - 40, gy - 4], [gx + 10, gy - 22], [gx + 70, gy + 4], [gx - 13, gy - 50], [gx + 150, gy + 26], [gx + 230, gy + 30]].forEach(function (p, k) { lights.push([p[0] * SC, p[1] * SC, 30, '#FFE9A8', 240 + k * 60]); });
    return { c: c, lights: lights };
  }
  // THE BONES in the trench: something huge died here on its back. A skull with a horn, a spine along the floor, two rows of ribs standing like a hall.
  // Returns {c, eye: [x, y]} (the page puts a red light in the eye).
  function bones(p) {
    var c = cv(1120, 520), x = c.getContext('2d'), r = rng(5), i, B = { hi: mixH('#DCE4FA', p.fog, .42), light: mixH('#A9B6DE', p.fog, .46), base: mixH('#6C7AB4', p.fog, .52), dark: mixH('#232B5C', p.fog, .5), far: mixH('#56639C', p.fog, .68) };
    x.lineJoin = 'round'; x.lineCap = 'round';
    function tusk(x0, y0, qx, qy, x1, y1, w0, col, hi) { var L = [], Rr = [], k, n = 16; for (k = 0; k <= n; k++) { var t = k / n, u = 1 - t, px = u * u * x0 + 2 * u * t * qx + t * t * x1, py = u * u * y0 + 2 * u * t * qy + t * t * y1, dx = 2 * u * (qx - x0) + 2 * t * (x1 - qx), dy = 2 * u * (qy - y0) + 2 * t * (y1 - qy), l = Math.hypot(dx, dy), w = w0 * Math.pow(1 - t, .7) + 1.2; L.push([px - dy / l * w, py + dx / l * w]); Rr.push([px + dy / l * w, py - dx / l * w]); }
      x.beginPath(); L.forEach(function (q, k) { if (k) x.lineTo(q[0], q[1]); else x.moveTo(q[0], q[1]); }); for (k = n; k >= 0; k--) x.lineTo(Rr[k][0], Rr[k][1]); x.closePath(); x.fillStyle = col; x.fill();
      if (hi) { x.strokeStyle = hi; x.lineWidth = Math.max(1.5, w0 * .3); x.globalAlpha = .8; x.beginPath(); for (k = 1; k < n - 1; k++) { var a = L[k], b = Rr[k], m = [a[0] * .28 + b[0] * .72, a[1] * .28 + b[1] * .72]; if (k > 1) x.lineTo(m[0], m[1]); else x.moveTo(m[0], m[1]); } x.stroke(); x.globalAlpha = 1; } }
    var N = 12, fl = 452;
    for (i = 0; i < N; i++) { var bx = 330 + i * 62, H = 120 + 190 * Math.pow(Math.sin(Math.PI * (i + .8) / (N + .6)), .8); tusk(bx + 34, fl - 8, bx - 30, fl - H * .86, bx + 64, fl - H * .9, 9, B.far); }
    // the spine: blocks along the floor, each with its spike
    for (i = 0; i < 27; i++) { var t = i / 26, vx = 250 + t * 840, vy = fl + Math.sin(t * 5) * 5 + t * 8, w = 21 - t * 12, h = 26 - t * 15; x.save(); x.translate(vx, vy); x.rotate(Math.sin(t * 5 + 1) * .08);
      x.fillStyle = B.dark; x.beginPath(); x.moveTo(-3, -h * .5); x.lineTo(1, -h * 1.5); x.lineTo(5, -h * .5); x.fill(); x.fillStyle = B.base; x.beginPath(); x.ellipse(0, 0, w * .55, h * .6, 0, 0, TAU); x.fill(); x.fillStyle = B.light; x.beginPath(); x.ellipse(-w * .12, -h * .2, w * .3, h * .22, 0, 0, TAU); x.fill(); x.restore(); }
    for (i = 0; i < N; i++) { var bx2 = 300 + i * 62, H2 = 140 + 220 * Math.pow(Math.sin(Math.PI * (i + .8) / (N + .6)), .8), broken = i === 4 || i === 9; tusk(bx2, fl - 2, bx2 - 78, fl - H2 * .9, bx2 + 34, fl - H2 * (broken ? .62 : 1), broken ? 14 : 12, B.base, B.hi); }
    // the skull: looking left, jaw open, one horn, one eye that is not quite dead
    var sk = smooth([[24, 372], [60, 318], [130, 276], [206, 258], [270, 284], [300, 340], [286, 392], [236, 410], [150, 404], [80, 408], [40, 398]], 7);
    tusk(214, 268, 250, 180, 330, 150, 20, B.base, B.hi);
    trace(x, sk); x.fillStyle = B.hi; x.fill(); x.save(); x.clip(); x.translate(4, 9); var g = x.createLinearGradient(0, 260, 0, 420); g.addColorStop(0, B.light); g.addColorStop(1, B.dark); trace(x, sk); x.fillStyle = g; x.fill(); x.translate(-4, -9);
    x.strokeStyle = B.dark; x.lineWidth = 2.4; x.globalAlpha = .6; [[120, 284, 150, 330, 132, 366], [236, 280, 222, 322, 250, 350]].forEach(function (k) { x.beginPath(); x.moveTo(k[0], k[1]); x.lineTo(k[2], k[3]); x.lineTo(k[4], k[5]); x.stroke(); }); x.globalAlpha = 1; x.restore();
    x.fillStyle = '#02030E'; trace(x, smooth([[168, 318], [200, 300], [232, 316], [228, 348], [192, 356], [166, 342]], 6)); x.fill(); x.beginPath(); x.ellipse(64, 366, 9, 6, -.5, 0, TAU); x.fill();
    for (i = 0; i < 7; i++) { var tx0 = 48 + i * 30; x.fillStyle = B.hi; x.beginPath(); x.moveTo(tx0 - 9, 402); x.lineTo(tx0 + 9, 402); x.lineTo(tx0 + 1, 402 + (i % 2 ? 30 : 44)); x.closePath(); x.fill(); }
    var jaw = smooth([[70, 478], [130, 462], [210, 452], [280, 420], [300, 384], [318, 430], [286, 484], [190, 500], [100, 500]], 6); trace(x, jaw); x.fillStyle = B.light; x.fill(); x.save(); x.clip(); x.translate(3, 8); trace(x, jaw); x.fillStyle = B.base; x.fill(); x.restore();
    for (i = 0; i < 5; i++) { var tx1 = 96 + i * 30; x.fillStyle = B.hi; x.beginPath(); x.moveTo(tx1 - 8, 466 - i * 3); x.lineTo(tx1 + 8, 462 - i * 3); x.lineTo(tx1 - 2, 430 - i * 3 - (i % 2 ? 0 : 10)); x.closePath(); x.fill(); }
    return { c: c, eye: [198, 330] };
  }
  function shaft() { var c = cv(300, 900), x = c.getContext('2d'), r = rng(3), i; x.filter = 'blur(13px)'; for (i = 0; i < 6; i++) { var sx0 = 50 + r() * 200, w = 12 + r() * 58, g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(255,248,224,' + (.25 + r() * .55) + ')'); g.addColorStop(.7 + r() * .3, 'rgba(255,248,224,0)'); g.addColorStop(1, 'rgba(255,248,224,0)'); x.fillStyle = g; x.fillRect(sx0 - w / 2, -20, w, 920); } return c; }
  // the net of light that waves throw under the surface. One picture that repeats sideways; the page lays two over each other, sliding opposite ways.
  function caustic() {
    var TW = 512, TH = 280, c = cv(TW, TH), x = c.getContext('2d'), r = rng(19), i, j, k; x.strokeStyle = '#EFFFF9'; x.lineJoin = 'round'; x.filter = 'blur(.8px)';
    for (i = 0; i < 7; i++) for (j = 0; j < 5; j++) { var cx = (i + .5 + (r() - .5) * .7) * TW / 7, cy = (j + .3 + (r() - .5) * .7) * 62, n = 7, pts = []; for (k = 0; k < n; k++) { var a = k / n * TAU + r() * .5, rr = 30 + r() * 26; pts.push([Math.cos(a) * rr * 1.25, Math.sin(a) * rr * .8]); } pts = smooth(pts, 5);
      [-TW, 0, TW].forEach(function (ox) { x.lineWidth = 1.6 + r() * 2.6; x.globalAlpha = .5 + r() * .5; x.beginPath(); pts.forEach(function (p, k) { if (k) x.lineTo(cx + ox + p[0], cy + p[1]); else x.moveTo(cx + ox + p[0], cy + p[1]); }); x.closePath(); x.stroke(); }); }
    x.filter = 'none'; x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; var g = x.createLinearGradient(0, 0, 0, TH); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.35, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, TW, TH); return c;
  }
  function post(wd, h, under) {
    var c = cv(wd + 24, h), x = c.getContext('2d'), r = rng(wd * 7 + h), i, base = under ? '#1D4763' : '#5C3B22', lt = under ? '#2E6E8E' : '#9A6638', dk = under ? '#0E2A40' : '#2E1C10';
    x.fillStyle = base; x.fillRect(12, 0, wd, h); x.fillStyle = lt; x.fillRect(12, 0, wd * .22, h); x.fillStyle = dk; x.fillRect(12 + wd * .72, 0, wd * .28, h);
    x.strokeStyle = dk; x.globalAlpha = .5; x.lineWidth = 2; for (i = 0; i < 7; i++) { var gx = 16 + r() * (wd - 8), gy = r() * h; x.beginPath(); x.moveTo(gx, gy); x.lineTo(gx + (r() - .5) * 6, gy + 30 + r() * 60); x.stroke(); } x.globalAlpha = 1;
    if (under) { for (i = 0; i < 16; i++) { var by = r() * h * .8, bx = 12 + r() * wd; x.fillStyle = r() < .5 ? '#7FB7C8' : '#4E8FA6'; x.beginPath(); x.arc(bx, by, 3 + r() * 4, 0, TAU); x.fill(); }
      x.fillStyle = '#2F8A5A'; for (i = 0; i < 9; i++) { var ax = 8 + r() * (wd + 8); x.beginPath(); x.ellipse(ax, 4 + r() * 16, 7 + r() * 6, 12 + r() * 16, 0, 0, TAU); x.fill(); } }
    else { x.fillStyle = '#C9A46A'; x.fillRect(8, h * .34, wd + 8, 20); x.fillStyle = '#8E6B3A'; for (i = 0; i < 4; i++) x.fillRect(8, h * .34 + 3 + i * 5, wd + 8, 2); }
    return c;
  }

  // ---------- the living plants (loops of frames, like the fish). Written along x: the root at 0, the tip at 1; the page stands them up.
  function addPlants() {
    C.add({ id: 'kelp', kind: 'plant', px: 300, ink: 0, shine: 0, eyes: [], sw: { amp: .085, k: .85, pow: 1.3 }, c: {},
      build: function () { var a = [], i, G = ['#2E8B57', '#3FA968', '#57C27C'];
        a.push(Sm([[0, -.014], [.5, -.012], [.99, -.005], [.99, .005], [.5, .012], [0, .014]], '#1F6B45'));
        for (i = 0; i < 12; i++) { var x0 = .07 + i * .076, s = i % 2 ? 1 : -1, L = .25 - i * .008, w = .13 - i * .004;
          a.push(Sm([[x0, s * .006], [x0 + L * .2, s * w * .5], [x0 + L * .55, s * w * .92], [x0 + L, s * w], [x0 + L * .8, s * w * .58], [x0 + L * .4, s * w * .2]], G[i % 3], { z: -1 }));
          a.push(P([[x0 + .01, s * .012], [x0 + L * .5, s * w * .5], [x0 + L * .9, s * w * .86], [x0 + L * .5, s * w * .44]], '#8FE0A8', { z: -1, o: .55 }));
          a.push(dot(x0 + .004, s * .02, .013, '#A8E6A1')); }
        a.push(Sm([[.97, 0], [1.04, -.05], [1.14, -.06], [1.08, -.01], [1.14, .04], [1.04, .04]], G[2])); return a; } });
    C.add({ id: 'ribbon', kind: 'plant', px: 220, ink: 0, shine: 0, eyes: [], sw: { amp: .1, k: 1.1, pow: 1.2 }, c: {},
      build: function () { var a = [], j, i, cols = ['#4E7F34', '#6FA844', '#89C25A', '#5E9440', '#7DB651'];
        for (j = 0; j < 5; j++) { var sl = (j - 2) * .16, L = .78 + (j % 3) * .13, up = [], dn = [];
          for (i = 0; i <= 12; i++) { var t = i / 12, x = t * L, y = sl * x + Math.sin(t * 7 + j) * .018, w = .008 + .04 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.06)), .6) + Math.sin(t * 16 + j * 2) * .006; up.push([x, y - w]); dn.push([x, y + w]); }
          a.push({ q: up.concat(dn.reverse()), f: cols[j] }); a.push(P([[.04, sl * .04], [L * .9, sl * L * .9 - .004], [L * .9, sl * L * .9 + .004]], '#C6EE9A', { o: .4 })); }
        return a; } });
    C.add({ id: 'grass', kind: 'plant', px: 96, ink: 0, shine: 0, eyes: [], sw: { amp: .12, k: .7, pow: 1.5 }, c: {},
      build: function () { var a = [], j; for (j = 0; j < 9; j++) { var sl = (j - 4) * .085, L = .55 + ((j * 37) % 10) * .05; a.push(Sm([[0, sl * 0 - .012], [L * .5, sl * L * .5 - .016], [L, sl * L], [L * .5, sl * L * .5 + .016], [0, .012]], j % 2 ? '#43C38B' : '#2E9E72')); } return a; } });
    C.add({ id: 'anemone', kind: 'plant', px: 74, ink: 0, shine: 0, eyes: [], sw: { amp: .07, k: .9, pow: 1.4, x0: .3 }, c: {},
      build: function () { var a = [Sm([[0, -.2], [.2, -.22], [.42, -.17], [.46, 0], [.42, .17], [.2, .22], [0, .2]], '#E0567E')], j; a.push(Sm([[.05, -.17], [.3, -.19], [.3, -.1], [.05, -.09]], '#FF8FB1', { o: .7 }));
        for (j = 0; j < 9; j++) { var sl = (j - 4) * .16, L = .95 + (j % 2) * .16; a.push(Sm([[.4, sl * .4 - .028], [L, sl * L - .03], [L + .04, sl * L], [L, sl * L + .03], [.4, sl * .4 + .028]], j % 2 ? '#FFB3C7' : '#FF8FB1', { z: -1 })); a.push(dot(L + .01, sl * L, .036, '#FFE3EC', { z: -1 })); }
        return a; } });
    [['jelly', '#C79BFF', '#E9D5FF'], ['jellyB', '#67E8F9', '#CFFAFE']].forEach(function (J) {
      C.add({ id: J[0], kind: 'plant', px: 120, ink: 0, shine: 0, eyes: [], sw: { amp: .05, k: 1.3, pow: 1.5, x0: .3, flex: .2 }, c: {}, lights: [{ x: .2, y: 0, r: .75, col: J[1] }],
        build: function () { var a = [], j, i;
          for (j = 0; j < 7; j++) { var yo = (j - 3) * .075, L = 1.25 + ((j * 53) % 10) * .06, up = [], dn = []; for (i = 0; i <= 10; i++) { var t = i / 10, x = .34 + t * (L - .34), y = yo * (1 + t * .5) + Math.sin(t * 9 + j * 1.7) * .02, w = .012 * (1 - t) + .004; up.push([x, y - w]); dn.push([x, y + w]); } a.push({ q: up.concat(dn.reverse()), f: J[1], o: .7, z: -1 }); }
          for (j = 0; j < 3; j++) { var yo2 = (j - 1) * .09; a.push(Sm([[.36, yo2 - .04], [.6, yo2 * 1.3 - .05], [.9, yo2 * 1.6], [.6, yo2 * 1.3 + .05], [.36, yo2 + .04]], J[2], { o: .55, z: -1 })); }
          a.push(Sm([[0, 0], [.05, -.2], [.18, -.31], [.33, -.33], [.42, -.26], [.38, 0], [.42, .26], [.33, .33], [.18, .31], [.05, .2]], J[1], { flex: 1, o: .82 }));
          a.push(Sm([[.05, 0], [.09, -.14], [.2, -.22], [.3, -.2], [.26, 0], [.3, .2], [.2, .22], [.09, .14]], J[2], { flex: 1, o: .6 })); return a; } });
    });
  }

  // ---------- where everything stands. World: the waterline is y = 0, a zone is ZH deep.
  SCN.paint = { ledge: ledge, wreck: wreck, bones: bones, pal: pal, rock: rock, cv: cv, rng: rng, setWater: function (f) { waterAt = f; } };
  SCN.init = function (ZH, wAt) {
    waterAt = wAt; addPlants();
    function put(c, x, y, layer, flip, a) { SCN.pieces.push({ c: c, x: x, y: y, layer: layer, flip: !!flip, a: a === undefined ? 1 : a }); }
    function plant(id, x, y, px, layer, o) { var sp = C.by[id]; SCN.plants.push(Object.assign({ sp: sp, x: x, y: y, s: px / sp.px, layer: layer, ph: Math.random(), sp2: .16 + Math.random() * .1, tilt: (Math.random() - .5) * .16, a: layer === 'far' ? .5 : 1, flip: Math.random() < .5 }, o || {})); }
    function garden(L, ox, oy, flip, w, kinds, layer) { L.anchors.forEach(function (a, i) { var x = ox + (flip ? w - a[0] : a[0]), k = kinds[i % kinds.length]; plant(k[0], x, oy + a[1], k[1] * (a[2] ? .8 : 1) * (.85 + Math.random() * .3), a[2] ? 'far' : layer || 'mid'); }); }
    var i;
    // THE SHALLOWS: a sandy ledge under the pier with a kelp forest; a second stand of kelp on the right
    var sh = ledge(430, 330, 11, pal(260), { n: 6, inward: true, sand: true, bare: true }); put(sh.c, -40, 236, 'mid');
    [[70, 306, 250], [128, 318, 300], [176, 300, 230], [226, 330, 285], [278, 350, 210], [330, 372, 170]].forEach(function (k, i) { plant('kelp', k[0], k[1], k[2], i % 3 === 1 ? 'far' : 'mid'); });
    plant('grass', 250, 352, 80, 'mid'); plant('grass', 318, 384, 70, 'mid'); plant('anemone', 208, 338, 56, 'mid'); plant('grass', 150, 322, 90, 'mid');
    // THE REEF: coral gardens on both sides
    var rr = ledge(470, 560, 23, pal(520), { n: 8, inward: true, coral: 1.1 }); put(rr.c, 850, 300, 'mid', true); garden(rr, 850, 300, true, 470, [['kelp', 260], ['anemone', 60], ['grass', 84], ['ribbon', 170]]);
    [[1110, 372, 290], [1180, 356, 330], [1240, 366, 270], [1040, 420, 220]].forEach(function (k, i) { plant('kelp', k[0], k[1], k[2], i === 1 ? 'far' : 'mid'); });
    var rl = ledge(440, 520, 31, pal(640), { n: 8, inward: true, coral: 1 }); put(rl.c, -50, 500, 'mid'); garden(rl, -50, 500, false, 440, [['anemone', 62], ['ribbon', 180], ['grass', 80], ['kelp', 230]]);
    var rf = ledge(420, 420, 47, pal(560), { n: 6, coral: .8, far: true }); put(rf.c, 300, 540, 'far'); put(rf.c, 610, 610, 'far', true);
    // THE OPEN BLUE: almost nothing, and that is the point. Far spires, a ribbon of kelp
    var sp1 = ledge(300, 640, 59, pal(900), { n: 7, bare: true, far: true }); put(sp1.c, -70, 760, 'far'); put(sp1.c, 1050, 820, 'far', true); garden(sp1, -70, 760, false, 300, [['ribbon', 200], ['kelp', 260]], 'far');
    // THE TWILIGHT: dark rock, jellyfish
    var tw = ledge(460, 480, 67, pal(1200), { n: 8, inward: true, coral: .9, fog: .3 }); put(tw.c, -60, 1080, 'mid'); put(tw.c, 880, 1150, 'mid', true); garden(tw, -60, 1080, false, 460, [['anemone', 64], ['ribbon', 170]]); garden(tw, 880, 1150, true, 460, [['ribbon', 190], ['anemone', 60]]);
    // THE WRECK on its shelf
    var wk = wreck(pal(1700)), WX = -52, WY = 1290; put(wk.c, WX, WY, 'mid'); var shf = ledge(820, 300, 71, pal(1760), { n: 9, bare: true }); put(shf.c, -90, 1660, 'mid'); wk.lights.forEach(function (g, i) { SCN.glows.push({ x: WX + g[0], y: WY + g[1], r: g[2], col: g[3], p: i * 1.7, f: g[4] }); });
    [[4, 1640, 250], [640, 1672, 150]].forEach(function (k) { plant('kelp', k[0], k[1], k[2], 'mid'); }); plant('grass', 250, 1662, 64, 'mid'); plant('grass', 600, 1676, 56, 'mid'); plant('anemone', 318, 1660, 44, 'mid');
    var tr = ledge(420, 440, 73, pal(1560), { n: 7, inward: true, coral: .8, fog: .35 }); put(tr.c, 900, 1420, 'mid', true); garden(tr, 900, 1420, true, 420, [['ribbon', 170], ['anemone', 60], ['kelp', 220]]);
    // THE ABYSS: the walls close in, things glow
    var wa = ledge(440, 720, 83, pal(1900), { n: 9, inward: true, bare: true }); put(wa.c, -70, 1690, 'mid'); put(wa.c, 900, 1750, 'mid', true);
    garden(wa, -70, 1690, false, 440, [['anemone', 66], ['ribbon', 160]]); garden(wa, 900, 1750, true, 440, [['anemone', 60], ['ribbon', 170]]);
    for (i = 0; i < 16; i++) SCN.glows.push({ x: i % 2 ? 60 + (i * 53) % 260 : 1010 + (i * 71) % 240, y: 1760 + (i * 97) % 560, r: 22 + (i % 3) * 10, col: i % 3 ? '#67E8F9' : '#C79BFF', p: i * 2.3, f: 700 + i * 40 });
    // THE TRENCH: the bones of something huge, and a floor nobody has stood on
    var bn = bones(pal(2300)), BX = 300, BY = 1930; put(bn.c, BX, BY, 'far'); SCN.glows.push({ x: BX + bn.eye[0], y: BY + bn.eye[1], r: 46, col: '#FF3C6E', p: 0, f: 1100 }); var fl = ledge(700, 300, 97, pal(2300), { n: 9, bare: true }); put(fl.c, -80, 2290, 'mid'); put(fl.c, 660, 2300, 'mid', true);
    for (i = 0; i < 7; i++) SCN.glows.push({ x: 180 + i * 150, y: 2330 + (i % 2) * 20, r: 60, col: '#FF3C6E', p: i * 1.1, f: 1300 });
    SCN.shaft = shaft(); SCN.caustic = caustic(); SCN.postTop = [post(60, 170), post(44, 140)]; SCN.postUnder = [post(60, 420, true), post(44, 350, true)];
    // near things, almost black, at the edges of the picture: they frame it
    [[1262, 520, 420], [-6, 700, 380], [1270, 1080, 360], [10, 1400, 340]].forEach(function (k) { plant('kelp', k[0], k[1], k[2], 'near'); });
    // the jellyfish are plants that drift: the page moves them
    SCN.jelly = [];
    [[300, 1130, 'jelly', 110], [980, 1240, 'jellyB', 84], [520, 1300, 'jelly', 70], [1100, 1860, 'jellyB', 120], [220, 1950, 'jelly', 96], [760, 2010, 'jellyB', 70], [420, 2170, 'jelly', 130], [880, 780, 'jellyB', 60]].forEach(function (j) { SCN.jelly.push({ sp: C.by[j[2]], x: j[0], y: j[1], y0: j[1], s: j[3] / 120, ph: Math.random(), p: Math.random() * 6 }); });
  };
})();
