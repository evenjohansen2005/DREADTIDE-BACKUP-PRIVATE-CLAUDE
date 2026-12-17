// bosses.js: the two deck-size bosses, drawn fresh every frame at ART resolution with px.js (so their ONE STORY LIGHT really lights them).
// Local coords: origin = the boss's feet on the deck (x right, y down, so the body is at negative y); both face LEFT, toward our crew.
(function () {
  var K = window.PXK, R = K.ramp, H = K.H;
  function rot(p, h, a) { var dx = p[0] - h[0], dy = p[1] - h[1], c = Math.cos(a), s = Math.sin(a); return [h[0] + dx * c - dy * s, h[1] + dx * s + dy * c]; }
  function lerp(a, b, u) { return a + (b - a) * u; }

  // ================= THE LAMPLIGHTER: a deep-sea angler that walks on its fins, a drowned ship's lantern as its lure =================
  var SKIN = R(['#101626', '#1C2840', '#2A3C58', '#3C5470', '#5A6C80', '#8A7C72', '#C49468', '#F0C27E']);
  var BELLY = R(['#161A2A', '#242B40', '#383E55', '#585668', '#866F66', '#B89474', '#E6C48E']);
  var FIN = R(['#160E1C', '#28182C', '#42243A', '#643646', '#94504E', '#CC7A58', '#F0A868']);
  var MOUTH = R(['#0C0208', '#1E0610', '#36101C', '#561A28', '#7A2632']);
  var GLOWM = R(['#3A1010', '#7A2A18', '#C2581E', '#F09A30', '#FFD27A', '#FFF2C8']);
  var TOOTH = R(['#4A4638', '#8E8872', '#C8C2A8', '#EFEAD2', '#FFFDF0']);
  var BONE = R(['#18141E', '#352C3A', '#5E4E58', '#94786E', '#D4AE8A']);
  var IRON = R(['#141018', '#2E2628', '#54463C', '#86705A']);
  var BARN = R(['#24242C', '#4E4C52', '#8A847E', '#C8C0B0', '#EEE6D6']);
  var EYE = R(['#2C3A40', '#6C8486', '#B4C8C2', '#E8F4EE']);
  var AMBER = H('#FFB347'), CREAM = H('#FFF4C8'), WHITE = H('#FFFDF2'), GOLDE = H('#FFC864');

  function lamp(P, cv) {
    // P: open 0..1 (jaw), bob (px), lean (px x), sw (lantern swing, rad), rod (rod sway), step (-1..1 near fin), stepF (far fin), lanOn, lan [x,y] override,
    //    glow 0..1 (stage II: the lantern swallowed, lit from inside), crack 0..1, eye (0 closed..1), look (pupil dx), sq (squash)
    var px = P.lan ? new K.PX(300, 320, 200, 308) : new K.PX(200, 190, 116, 178), b = P.bob || 0, ln = P.lean || 0, g = P.glow || 0;
    var Bc = [6 + ln, -44 + b];
    // the rod, then the lantern position = the story light
    var rs = P.rod || 0, rb = [Bc[0] - 12, Bc[1] - 34];
    var rodPts = [rb, [rb[0] - 4, rb[1] - 16], [rb[0] - 16, rb[1] - 30 + rs * 2], [rb[0] - 34, rb[1] - 34 + rs * 3], [rb[0] - 50, rb[1] - 26 + rs * 4], [rb[0] - 56 + rs * 2, rb[1] - 16 + rs * 4]];
    var T = rodPts[rodPts.length - 1], sw = P.sw || 0, C = P.lan || [T[0] + Math.sin(sw) * 12, T[1] + Math.cos(sw) * 17];
    px.sky = 0.42;
    if (P.lanOn !== false) px.L.push({ x: C[0], y: C[1], z: 18, r: 84, k: 1.7 * (P.lk || 1) });
    if (g > 0) px.L.push({ x: Bc[0] - 2, y: Bc[1] + 2, z: -6, r: 26, k: 0.95 * g, sss: true });
    var inner = function (x, y, i, I) { if (g <= 0.05) return i; var dx = x - Bc[0], dy = y - Bc[1];
      for (var k = 0; k < 6; k++) { var u = dx - (-24 + k * 9) - 0.016 * dy * dy; if (Math.abs(u) < 1.1 && dy > -24 && dy < 26 && dx * dx / 1600 + dy * dy / 900 < 0.8) return Math.max(0, i - 3); }
      var sp = dy - (-20 + 0.006 * dx * dx); if (Math.abs(sp) < 1.1 && Math.abs(dx) < 30) return Math.max(0, i - 3); return i; };
    var hinge = [Bc[0] + 10, Bc[1] + 4], a = -(P.open || 0) * 0.62;
    function J(p) { return rot([p[0] + ln, p[1] + b], hinge, a); }
    // far pectoral fin (behind), tail, dorsal spines
    var sf = P.stepF || 0, fw = [Bc[0] + 4 + sf * 3, -10], fs = [Bc[0] + 10, Bc[1] + 18];
    px.tube([fs, [fs[0] - 4, fs[1] + 12], fw], 4, 3, FIN, { lift: -1 });
    px.poly([fw, [fw[0] - 9, 0], [fw[0] - 3, 1], [fw[0] + 3, 1], [fw[0] + 6, -2]], FIN, { lift: -1 });
    var tb = [Bc[0] + 36, Bc[1] - 2], tw = Math.sin((P.tail || 0)) * 3;
    px.poly([[tb[0], tb[1] - 8], [tb[0] + 24, tb[1] - 30 + tw], [tb[0] + 31, tb[1] - 19 + tw], [tb[0] + 27, tb[1] - 9], [tb[0] + 33, tb[1] + 6 + tw], [tb[0] + 30, tb[1] + 20 + tw], [tb[0] + 22, tb[1] + 30], [tb[0] + 18, tb[1] + 14], [tb[0], tb[1] + 8]], FIN,
      { pat: function (x, y, i) { var dx = x - tb[0], dy = y - tb[1]; var an = Math.atan2(dy, dx); for (var k = -2; k <= 2; k++) if (Math.abs(an - k * 0.42) < 0.05 && dx > 4) return i - 2; return i; } });
    for (var s = 0; s < 4; s++) { var sb = [Bc[0] + 4 + s * 9, Bc[1] - 34 + s * s * 2.2], tip = [sb[0] + 8 + s * 2, sb[1] - 22 + s * 3 + Math.sin((P.tail || 0) + s) * 1.5];
      px.tube([sb, [lerp(sb[0], tip[0], 0.5) - 1, lerp(sb[1], tip[1], 0.5)], tip], 1.8, 0.6, BONE); }
    px.poly([[Bc[0] + 2, Bc[1] - 33], [Bc[0] + 10, Bc[1] - 54], [Bc[0] + 19, Bc[1] - 50], [Bc[0] + 28, Bc[1] - 43], [Bc[0] + 36, Bc[1] - 30], [Bc[0] + 40, Bc[1] - 20], [Bc[0] + 34, Bc[1] - 18]], FIN, { lift: -1, pat: function (x, y, i) { return ((x + y * 0.3) | 0) % 9 === 0 ? i - 1 : i; } });
    // body + belly
    var sq = P.sq || 0;
    px.ell(Bc[0], Bc[1], 40 * (1 + sq), 36 * (1 - sq), SKIN, { pat: function (x, y, i, I) { var dx = x - Bc[0], dy = y - Bc[1]; if (((dx * 0.7 + dy) | 0) % 13 === 0 && dy < -10 && g < 0.5) i -= 1; return inner(x, y, i, I); }, lift: g * 1.5 });
    px.ell(Bc[0] - 4, Bc[1] + 16, 30, 17, BELLY, { noLine: true, clip: function (x, y) { var dx = (x - Bc[0]) / (40 * (1 + sq)), dy = (y - Bc[1]) / (36 * (1 - sq)); return dx * dx + dy * dy < 0.96; }, pat: function (x, y, i, I) { return inner(x, y, i, I); }, lift: g * 1.5 });
    // barnacles on the back
    [[24, -22, 3], [31, -12, 2.5], [17, -29, 2.5], [35, -1, 2], [26, -6, 2], [12, -33, 2]].forEach(function (q) { var x = Bc[0] + q[0], y = Bc[1] + q[1]; px.ell(x, y, q[2], q[2] * 0.85, BARN); px.dot(x, y + 0.2, BARN[0]); });
    // the mouth: cavity between the upper lip and the lower jaw's top edge
    var U = [Bc[0] - 40, Bc[1] - 6], U2 = [Bc[0] - 16, Bc[1] - 10];
    var jawTop = [[Bc[0] + 10, Bc[1] + 4], [Bc[0] - 14, Bc[1] + 1], [Bc[0] - 38, Bc[1] + 2], [Bc[0] - 52, Bc[1] + 4]].map(function (p) { return rot(p, hinge, a); });
    var cav = [hinge, U2, U, [U[0] - 1, U[1] + 3]].concat(jawTop.slice().reverse());
    var mR = g > 0.05 ? GLOWM : MOUTH;
    px.poly(cav, mR, { flat: [0, 0, 1], pat: function (x, y) { var d = Math.hypot(x - (hinge[0] - 8), y - (hinge[1] - 2)); return g > 0.05 ? Math.floor((1 - Math.min(1, d / 44)) * 5 * g + 0.3) : Math.floor(Math.min(1, d / 48) * 4 * (P.lanOn === false ? 0.3 : 1)); } });
    if ((P.open || 0) > 0.25) px.ell(hinge[0] - 12, hinge[1] - 2 + (P.open || 0) * 6, 7, 5 + (P.open || 0) * 5, g > 0.05 ? GLOWM : MOUTH, { noLine: true, emit: g > 0.05 ? WHITE : MOUTH[0] });
    // lower jaw (underbite) with its fangs
    var jaw = [[Bc[0] + 10, Bc[1] + 4], [Bc[0] - 14, Bc[1] + 1], [Bc[0] - 38, Bc[1] + 2], [Bc[0] - 52, Bc[1] + 4], [Bc[0] - 54, Bc[1] + 12], [Bc[0] - 46, Bc[1] + 22], [Bc[0] - 24, Bc[1] + 30], [Bc[0] - 2, Bc[1] + 30], [Bc[0] + 14, Bc[1] + 18]].map(function (p) { return rot(p, hinge, a); });
    px.poly(jaw, SKIN, { lift: 0.6 + g, pat: function (x, y, i, I) { return inner(x, y, i, I); } });
    [[0.08, 13, -0.35], [0.2, 10, -0.25], [0.32, 7, -0.1], [0.45, 8, 0], [0.58, 6, 0.1], [0.72, 5, 0.15]].forEach(function (q) {
      var p0 = [lerp(Bc[0] - 52, Bc[0] + 6, q[0]), lerp(Bc[1] + 4, Bc[1] + 2, q[0])], base = rot(p0, hinge, a), ang = a - Math.PI / 2 + q[2] - 0.15, tip = [base[0] + Math.cos(ang) * q[1], base[1] + Math.sin(ang) * q[1]];
      px.tube([base, [lerp(base[0], tip[0], 0.6) - 1, lerp(base[1], tip[1], 0.6)], tip], 1.6, 0.4, TOOTH); });
    // near pectoral fin: the "arm" it walks on, knuckles on the deck
    var st = P.step || 0, nw = [Bc[0] - 24 + st * 4, -9 + Math.min(0, st) * 3], ns = [Bc[0] - 6, Bc[1] + 20];
    px.poly([[ns[0] + 4, ns[1] - 6], [ns[0] - 8, ns[1] + 2], [nw[0] - 4, nw[1] - 3], [nw[0] - 15, 0], [nw[0] - 9, 1], [nw[0] - 3, 1], [nw[0] + 3, 1], [nw[0] + 8, -3], [ns[0] + 12, ns[1] + 12]], FIN, { lift: 0.7,
      pat: function (x, y, i) { var vx = x - (ns[0] + 4), vy = y - (ns[1] - 4); if (vy < 4) return i; var an = Math.atan2(vy, vx); for (var k = 0; k < 4; k++) if (Math.abs(an - (1.45 + k * 0.22)) < 0.035) return i - 2; return i; } });
    // upper fangs (hang outside the lower jaw)
    [[0.04, 11, 0.25], [0.16, 9, 0.12], [0.3, 8, 0.05], [0.44, 7, 0], [0.58, 6, -0.05], [0.72, 5, 0]].forEach(function (q) {
      var base = [lerp(U[0], hinge[0], q[0]), lerp(U[1], hinge[1], q[0]) + 0.5], ang = Math.PI / 2 + q[2], tip = [base[0] + Math.cos(ang) * q[1], base[1] + Math.sin(ang) * q[1]];
      px.tube([base, [lerp(base[0], tip[0], 0.6) - 0.5, lerp(base[1], tip[1], 0.6)], tip], 1.6, 0.4, TOOTH); });
    // eye: small, milky, dead; stage II: amber, lit from inside
    var E = [Bc[0] - 16, Bc[1] - 20];
    px.ell(E[0], E[1], 5.5, 5, SKIN, { lift: -2 });
    if ((P.eye === undefined ? 1 : P.eye) > 0.2) {
      if (g > 0.3) { px.ell(E[0], E[1], 3.6, 3.4, EYE, { emit: GOLDE, noLine: true }); px.ell(E[0] - 0.5 + (P.look || 0), E[1], 1.2, 2.2, EYE, { emit: WHITE, noLine: true }); }
      else { px.ell(E[0], E[1], 3.6, 3.4 * (P.eye === undefined ? 1 : P.eye), EYE, { lift: 0.8 }); px.dot(E[0] - 1 + (P.look || 0), E[1], H('#141820')); px.dot(E[0] - 2 + (P.look || 0), E[1] - 1.2, WHITE); }
    }
    // the rod
    px.tube(rodPts, 2.4, 1.3, BONE, { lift: 0.4 });
    // the lantern (an iron ship's lantern on a short chain)
    if (P.lanOn !== false) {
      px.tube([T, [lerp(T[0], C[0], 0.5), lerp(T[1], C[1] - 15, 0.5)], [C[0], C[1] - 14]], 0.9, 0.9, IRON, { lift: 1 });
      var cx = Math.round(C[0]), cy = Math.round(C[1]);
      px.ell(cx, cy - 13, 3.2, 2.8, IRON, { lift: 1, clip: function (x, y) { return Math.hypot(x - cx, y - (cy - 13)) > 1.6; } });
      px.poly([[cx - 7, cy - 8], [cx - 4, cy - 12], [cx + 4, cy - 12], [cx + 7, cy - 8]], IRON, { lift: 1.2 });
      var cr = P.crack || 0;
      px.poly([[cx - 6, cy - 8], [cx + 6, cy - 8], [cx + 6, cy + 7], [cx - 6, cy + 7]], IRON, { emit: function (x, y) { var dx = Math.abs(x - cx), dy = y - cy;
        if (cr > 0.3 && (Math.abs((x - cx) * 1.3 - (y - cy) - 1) < 0.7 || Math.abs((x - cx) * -0.8 - (y - cy) + 3) < 0.7)) return H('#3A2A1E');
        if (dx > 5) return IRON[1]; if (Math.abs(x - cx - 0.5) < 0.6 && (dy < -4 || dy > 4)) return IRON[1];
        var f = Math.sin((P.fl || 0) * 0.02) * 0.6; return (dx < 1.6 + f && dy > -3 && dy < 4) ? WHITE : (dx < 3.3 && dy > -6 && dy < 6) ? CREAM : AMBER; } });
      px.poly([[cx - 7, cy + 7], [cx + 7, cy + 7], [cx + 5, cy + 10], [cx - 5, cy + 10]], IRON, { lift: 1 });
    }
    var out = px.canvas(cv); out.light = { x: C[0], y: C[1] }; out.ox = px.ox; out.oy = px.oy; out.body = Bc; out.mouth = [Bc[0] - 34, Bc[1] + 4]; return out;
  }

  // ================= THE VEIL WITCH: a jellyfish with a witch's bell for a hat, a gown of frilled arms, stinging hair to the deck =================
  var BELL = R(['#1A2444', '#25406A', '#3C6A96', '#5E96BC', '#8CC0DA', '#C0E4F0', '#ECFAFF']);
  var GOWN = R(['#22183A', '#3A2C5C', '#5E4C88', '#8C7CB4', '#BCB0DA', '#E6E0F4', '#FFFFFF']);
  var TENT = R(['#1E2A4E', '#36507E', '#5A82AE', '#8EB8D8', '#C6E6F4']);
  var VOID = H('#0A0C1C'), EYEW = H('#F2FFFF'), EYEC = H('#7FE8FF'), HEART = H('#F4FFFF'), HEART2 = H('#A6F0FF'), ORG = H('#F2C6E4'), TIPC = H('#BFF6FF');

  function veil(P, cv) {
    // P: t (ms, for the sway), sq (bell squash -0.2..0.3), eye 0..1 (her two eyes), eyes6 0..1 (stage II: the eyes inside the bell), arms 0..1 (raised to sting),
    //    tlen (tentacle length 0..1), more (stage II extra tentacles 0..1), hk (heart brightness), gown (0..1 unfurled)
    var px = new K.PX(150, 230, 75, 196), t = (P.t || 0) / 1000, sq = P.sq || 0, B = [0, -80], rx = 30 * (1 + sq), ry = 28 * (1 - sq);
    px.sky = 0.22;
    px.L.push({ x: 0, y: -91, z: 2, r: 46, k: 0.85 * (P.hk || 1), sss: true });
    px.L.push({ x: 0, y: -91, z: 10, r: 64, k: 0.6 * (P.hk || 1) });
    var tl = P.tlen === undefined ? 1 : P.tlen, gw = P.gown === undefined ? 1 : P.gown;
    function tentacle(x0, len, ph, r, front) { var pts = [], n = 9; for (var i = 0; i <= n; i++) { var u = i / n, y = B[1] + 4 + u * len * tl; pts.push([x0 + Math.sin(t * 2.2 + ph + u * 3.2) * (1.5 + u * 5) + u * x0 * 0.25, y]); }
      px.tube(pts, function (u) { return r * (1 - u * 0.45); }, 0, TENT, { lift: front ? 0.5 : -0.5, noLine: false }); var e = pts[n]; px.dot(e[0], e[1], TIPC); px.dot(e[0], e[1] - 1, TIPC); }
    // back tentacles
    [-24, -10, 6, 20].forEach(function (x, k) { tentacle(x, 92 + k * 6, k * 1.7, 1.25, false); });
    if ((P.more || 0) > 0) [-30, -18, 14, 28].forEach(function (x, k) { tentacle(x, (70 + k * 8) * P.more, 3 + k, 1.2, false); });
    // the gown: a frilled skirt of oral arms, vertical folds, a waving hem
    var gl = 76 * gw, gp = [[-11, B[1] + 8], [11, B[1] + 8]];
    for (var i2 = 0; i2 <= 12; i2++) { var u2 = i2 / 12, hx = 23 - u2 * 46; gp.push([hx * (0.8 + 0.2 * gw) + Math.sin(t * 2 + u2 * 9) * 1.5, B[1] + 8 + gl + Math.sin(t * 3 + u2 * 14) * 3 + (i2 % 2 ? -4 : 0)]); }
    px.poly(gp, GOWN, { pat: function (x, y, i) { var w = 11 + 12 * Math.max(0, (y - B[1] - 8) / Math.max(1, gl)); var f = Math.sin((x / w) * 7.5 + Math.sin(y * 0.15 + t * 2) * 0.8); return f > 0.75 ? i + 1 : f < -0.6 ? i - 2 : i; } });
    // sleeves: two arms that curl out, stinger fingers
    var ar = P.arms || 0;
    [-1, 1].forEach(function (sd) { var sh = [sd * 12, B[1] + 12], el = [sd * (24 + ar * 6), B[1] + 18 - ar * 22], hd = [sd * (32 + ar * 10), B[1] + 34 - ar * 50];
      px.tube([sh, el, hd], 4, 2.2, GOWN, { pat: function (x, y, i) { return ((y * 0.6) | 0) % 3 === 0 ? i - 1 : i; } });
      for (var f = -1; f <= 1; f++) { var a2 = (ar > 0.5 ? -Math.PI / 2 : Math.PI / 2) + f * 0.45 + sd * 0.2; px.tube([hd, [hd[0] + Math.cos(a2) * 5, hd[1] + Math.sin(a2) * 5], [hd[0] + Math.cos(a2 + sd * 0.3) * 9, hd[1] + Math.sin(a2 + sd * 0.3) * 9]], 1.2, 0.5, TENT, { lift: 1 }); px.dot(hd[0] + Math.cos(a2 + sd * 0.3) * 9, hd[1] + Math.sin(a2 + sd * 0.3) * 9, TIPC); } });
    // the bell: a witch's hat of sea-glass
    var tip = [[0, B[1] - ry + 3], [2, B[1] - ry - 8], [8, B[1] - ry - 15], [16, B[1] - ry - 15 + Math.sin(t * 2) * 1.5], [20, B[1] - ry - 9 + Math.sin(t * 2) * 2]];
    px.tube(tip, 5, 1.4, BELL, { lift: 0.3 });
    var e6 = P.eyes6 || 0, organs = [[-10, -6], [10, -6], [-5, -16], [5, -16]];
    px.ell(B[0], B[1], rx, ry, BELL, { clip: function (x, y) { return y <= B[1] + 1; }, pat: function (x, y, i) {
      var dx = x - B[0], dy = y - B[1];
      if (e6 < 0.2) for (var k = 0; k < 4; k++) { var d = Math.hypot(dx - organs[k][0] * (1 + sq), dy - organs[k][1]); if (d > 2.2 && d < 3.6 && dy - organs[k][1] < 1.4) return 99; }
      if (Math.abs(Math.hypot(dx / rx, dy / ry) - 0.86) < 0.045) return i + 1;
      return i; }, lift: 0.4 });
    // fix organ colour (pattern 99 = clamp to top tone; recolour those pixels pink below)
    // scalloped rim
    for (var k = -4; k <= 4; k++) px.ell(k * 7.3 * (1 + sq), B[1] + 2, 4.2, 3.2, BELL, { lift: 0.8 });
    // the void under the brim, her two eyes
    px.ell(0, B[1] + 7, 19 * (1 + sq), 6, BELL, { emit: VOID });
    var ey = P.eye || 0; if (ey > 0.05) [-7, 7].forEach(function (x) { px.ell(x, B[1] + 7, 3.6, 1.7 * ey + 0.3, BELL, { emit: EYEC, noLine: true }); px.ell(x - 0.4, B[1] + 7, 2.2, Math.max(0.4, 1.1 * ey), BELL, { emit: EYEW, noLine: true }); });
    // the heart (the ONE FOCAL GLOW)
    var hk = P.hk || 1, Hc = [0, B[1] - 11];
    px.ell(Hc[0], Hc[1], 5 * Math.min(1.4, hk), 4.5 * Math.min(1.4, hk), BELL, { emit: HEART2, noLine: true });
    px.ell(Hc[0], Hc[1], 3 * Math.min(1.4, hk), 2.6 * Math.min(1.4, hk), BELL, { emit: HEART, noLine: true });
    // stage II: six eyes open INSIDE the bell
    if (e6 > 0) [[-19, -4], [-13, -15], [-5, -22], [5, -22], [13, -15], [19, -4]].forEach(function (q, k) { var o = Math.max(0, Math.min(1, e6 * 6 - k * 0.8)); if (o <= 0) return;
      var x = q[0] * (1 + sq), y = B[1] + q[1]; px.ell(x, y, 3.4, 2.6 * o + 0.4, BELL, { emit: VOID }); px.ell(x, y, 2.6, 1.9 * o, BELL, { emit: EYEC, noLine: true }); px.ell(x - 0.3, y, 1.1, 1.5 * o, BELL, { emit: VOID, noLine: true }); px.dot(x - 1, y - 1, EYEW); });
    // front tentacles
    [-16, -3, 11, 24].forEach(function (x, k) { tentacle(x, 100 + (k % 2) * 12, 2 + k * 1.3, 1.25, true); });
    // recolour organ marks (tone 99 clamped to top tone): find pixels that equal BELL top inside the organ rings -> pink
    var out = px.canvas(cv), cx = out.getContext('2d'), im = cx.getImageData(0, 0, out.width, out.height), d = im.data;
    if (e6 < 0.2) for (var j = 0; j < 4; j++) { var ocx = organs[j][0] * (1 + sq) + px.ox, ocy = B[1] + organs[j][1] + px.oy;
      for (var yy = Math.floor(ocy - 4); yy <= ocy + 4; yy++) for (var xx = Math.floor(ocx - 4); xx <= ocx + 4; xx++) { var dd = Math.hypot(xx + 0.5 - ocx, yy + 0.5 - ocy); if (dd > 2.2 && dd < 3.6 && yy + 0.5 - ocy < 1.4) { var q = (yy * out.width + xx) * 4; if (d[q] === BELL[6][0] && d[q + 1] === BELL[6][1]) { d[q] = ORG[0]; d[q + 1] = ORG[1]; d[q + 2] = ORG[2]; } } } }
    cx.putImageData(im, 0, 0);
    out.light = { x: Hc[0], y: Hc[1] }; out.ox = px.ox; out.oy = px.oy; return out;
  }
  window.BOSSES = { lamp: lamp, veil: veil };
})();
