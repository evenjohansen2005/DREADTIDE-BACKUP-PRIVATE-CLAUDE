/* THE BLACK SUN WHALE (brief 203, JOB D2): every part baked ONCE with SCULPT (fight/lab/art/seaking/sculpt.js, loaded read-only),
   the same method as THE LANTERN MAW (kings.js): ellipsoids + sphere-swept tubes + webs in a depth buffer, one light, shadows, crevices, ink.
   Geometry is written once in "k = 1" units (x right, y DOWN, z toward the viewer, (0,0) = mid body) and baked at several scales / angles.
   STORY LIGHT = the eclipse corona above (a top light with a teal rim). FOCAL GLOW = the white foam eye (an eclipse inside it).
   WHALE.build() -> { body, bodyLit, starPx, dive, head, headLit, eye[5], fluke[3], EYE, K } */
(function () {
  'use strict';
  var SC = window.SCULPT, fbm = SC.fbm, hash = SC.hash;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function bez(p0, p1, p2, p3) { return function (t) { var u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }; }
  function rotP(p, a) { var c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; }
  /* write k=1 geometry into a sculpt at scale k, rotated by ang about (0,0) */
  function xf(s, k, ang) {
    ang = ang || 0;
    function P(p) { var q = rotP(p, ang); return [q[0] * k, q[1] * k]; }
    function zo(o) { var q = {}; for (var key in o) q[key] = o[key]; if (typeof q.z === 'number') q.z *= k; else if (typeof q.z === 'function') { var zf = q.z; q.z = function (t) { return zf(t) * k; }; } if (q.dz) q.dz *= k;
      if (q.n) { var nn = rotP([q.n[0], q.n[1]], ang); q.n = [nn[0], nn[1], q.n[2]]; } return q; }
    return {
      ell: function (x, y, rx, ry, o) { o = zo(o || {}); var c = P([x, y]); o.rot = (o.rot || 0) + ang; return s.ell(c[0], c[1], rx * k, ry * k, o); },
      tube: function (path, rad, o) { return s.tube(function (t) { return P(path(t)); }, function (t) { return rad(t) * k; }, zo(o || {})); },
      poly: function (pts, o) { return s.poly(pts.map(P), zo(o || {})); }
    };
  }
  /* ---------- the body's shape ---------- */
  function by(t) { return -4 - 18 * Math.sin(Math.PI * t) + 16 * t * t; }
  function brad(t) { return t < 0.2 ? lerp(66, 80, t / 0.2) : 80 * (1 - 0.8 * Math.pow((t - 0.2) / 0.8, 1.25)); }
  function bt(x) { return clamp((x + 205) / 467, 0, 1); }
  function surfZ(x, y) {
    var t = bt(x), r = brad(t), dy = (y - by(t)) / r, zb = dy * dy < 1 ? r * Math.sqrt(1 - dy * dy) : 0;
    var hx = (x + 196) / 88, hy = (y - 4) / 70, q = 1 - hx * hx - hy * hy, zh = q > 0 ? 70 * Math.sqrt(q) : 0;
    var sx = (x + 250) / 40, sy = (y - 14) / 56, q2 = 1 - sx * sx - sy * sy, zs = q2 > 0 ? 56 * Math.sqrt(q2) : 0;
    return Math.max(zb, zh, zs);
  }
  function topY(x) { var t = bt(x); return by(t) - brad(t); }
  var EYE = [-166, 20];
  /* ---------- the star map: ribs of stars along the flank + a ring round the eye (rib 8) ---------- */
  var STARS = (function () {
    var pts = [], segs = [], i, p;
    for (i = 0; i < 8; i++) {
      var xc = -112 + i * 40, prev = null, ps = [0, 0.22, 0.45, 0.68, 0.9];
      for (var j = 0; j < ps.length; j++) {
        p = ps[j]; var tx = xc + p * 18 - 4 + (hash(i, j, 3) - 0.5) * 6, t = bt(tx), r = brad(t), sy = by(t) + lerp(-0.7, 0.6, p) * r + (hash(i, j, 5) - 0.5) * 5;
        var pt = [tx, sy, i, hash(i, j, 9) < 0.35 ? 1 : 0]; pts.push(pt); if (prev) segs.push([prev[0], prev[1], pt[0], pt[1], i]); prev = pt;
        if (j === 0 && i > 0) { var tp = pts[(i - 1) * 5]; segs.push([tp[0], tp[1], pt[0], pt[1], i]); }
      }
    }
    var ring = [];
    for (i = 0; i < 9; i++) { var a = -2.6 + i * 0.66; ring.push([EYE[0] + Math.cos(a) * 25, EYE[1] + Math.sin(a) * 21, 8, i % 3 === 0 ? 1 : 0]); }
    ring.forEach(function (q, k) { pts.push(q); if (k) segs.push([ring[k - 1][0], ring[k - 1][1], q[0], q[1], 8]); });
    return { pts: pts, segs: segs };
  })();
  function segD(x, y, s) { var dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy, u = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / L2, 0, 1); return Math.hypot(x - s[0] - u * dx, y - s[1] - u * dy); }
  function starEmis(map, k, ang) {
    return function (c) {
      var q = rotP([c.x / k, c.y / k], -ang), x = q[0], y = q[1], best = 99, i;
      for (i = 0; i < map.pts.length; i++) { var P = map.pts[i], d = Math.hypot(x - P[0], y - P[1]); if (d < best) best = d; if (d < (P[3] ? 1.25 : 0.85)) return 103; }
      if (best < 1.9) return 102;
      for (i = 0; i < map.segs.length; i++) if (segD(x, y, map.segs[i]) < 0.42) return 101;
      if (best < 2.8) return 100;
      return -1;
    };
  }
  /* ---------- materials ---------- */
  var STAR_RAMP = ['#0E5E5C', '#19D3C5', '#8FF5EC', '#F4FFFC'];
  function mats(k, map, ang) {
    var se = map ? starEmis(map, k, ang || 0) : function () { return -1; };
    var M = {
      skin: { ramp: ['#010208', '#03050C', '#060914', '#0A0F20', '#0E162C', '#132038', '#1A2C46', '#233A56', '#2E4C66', '#3E6478'], ink: '#010106', spec: 0.12, hi: '#8FF5EC', emisRamp: STAR_RAMP, emis: se },
      belly: { ramp: ['#020309', '#060A14', '#0B1222', '#121C32', '#1A2840', '#24364E', '#30465C', '#3E5868'], ink: '#010106', spec: 0.1, hi: '#8FF5EC', emisRamp: STAR_RAMP, emis: se },
      bone: { ramp: ['#07090E', '#141A22', '#262E38', '#3C4650', '#56626A', '#76848A', '#9AAAAC', '#C4D2D0'], ink: '#020306' },
      wood: { ramp: ['#050302', '#0E0907', '#18110C', '#231912', '#30231A', '#3E2E22'], ink: '#020101' },
      cloth: { ramp: ['#040508', '#090B11', '#10131A', '#171B24', '#20252E'], ink: '#020203' },
      mouth: { ramp: ['#000002', '#020208', '#05060E', '#0A0C16'], ink: '#000001', shadow: false, ao: false },
      fin: null, scar: { ramp: ['#03050C', '#0C1424', '#18263A', '#26384E', '#3A5064', '#557082'], ink: '#010106' }
    };
    M.fin = { ramp: M.skin.ramp, ink: M.skin.ink, spec: 0.1, hi: M.skin.hi };
    M.skin.tex = function (c) { return (fbm(c.x / (10 * k), c.y / (10 * k), 30) - 0.5) * 0.18 + (fbm(c.x / (34 * k), c.y / (34 * k), 31) - 0.5) * 0.3; };
    M.fin.tex = M.skin.tex;
    M.belly.tex = function (c) { var f = ((c.v + 1) * 7) % 1; return (f < 0.28 ? -0.24 : f > 0.8 ? 0.08 : 0) + (fbm(c.x / (12 * k), c.y / (12 * k), 33) - 0.5) * 0.12; };
    M.bone.tex = function (c) { return (fbm(c.x / (3 * k), c.y / (3 * k), 9) - 0.5) * 0.3; };
    M.wood.tex = function (c) { return (Math.floor(c.v * 3 + 3) & 1 ? -0.08 : 0.04) + (fbm(c.u / (8 * k), c.v, 4) - 0.5) * 0.2; };
    return [M.skin, M.belly, M.bone, M.wood, M.cloth, M.mouth, M.fin, M.scar];
  }
  var SKIN = 0, BELLY = 1, BONE = 2, WOOD = 3, CLOTH = 4, MOUTH = 5, FIN = 6, SCAR = 7;

  /* ---------- the whole whale, side view, head LEFT ---------- */
  function bodyGeo(w, o) {
    o = o || {};
    // tail fluke (seen twisted so both lobes show) and the far pectoral fin
    w.poly([[232, -2], [258, -34], [290, -64], [326, -84], [318, -60], [304, -34], [280, -4], [304, 28], [326, 54], [318, 68], [290, 48], [260, 24], [232, 10]], { z: 4, m: FIN, n: [0.1, -0.35, 1] });
    w.tube(bez([-96, 44], [-70, 84], [-40, 104], [-4, 116]), function (t) { return lerp(14, 3, t); }, { z: -50, dzk: 0.5, m: FIN, capped: true });
    // broken mast + yard + torn sail, and old harpoons with ropes, stuck in its back (it has eaten ships)
    var mb = topY(-88);
    w.tube(function (t) { return [lerp(-88, -122, t), lerp(mb + 14, -214, t)]; }, function (t) { return lerp(5.5, 3.2, t); }, { z: 4, m: WOOD, capped: true });
    w.tube(function (t) { return [lerp(-158, -80, t), lerp(-176, -186, t)]; }, function () { return 2.4; }, { z: 9, m: WOOD, capped: true });
    w.poly([[-155, -174], [-84, -183], [-88, -150], [-97, -160], [-104, -132], [-114, -150], [-124, -118], [-133, -142], [-142, -128], [-150, -150]], { z: 6, m: CLOTH, n: [-0.2, 0.1, 1] });
    w.poly([[-120, -214], [-96, -210], [-104, -205], [-92, -200], [-120, -204]], { z: 5, m: CLOTH, n: [0, 0, 1] });
    [[-30, 26], [24, 32], [96, 22], [140, 28]].forEach(function (h, i) {
      var b = topY(h[0]) + 8, tip = [h[0] + h[1], b - 52 - i * 4];
      w.tube(function (t) { return [lerp(h[0], tip[0], t), lerp(b, tip[1], t)]; }, function () { return 1.9; }, { z: 14, m: WOOD, capped: true });
      w.tube(function (t) { return [lerp(tip[0] - 5, tip[0] + 5, t), lerp(tip[1] + 4, tip[1] - 4, t)]; }, function () { return 1.2; }, { z: 15, m: WOOD });
      w.tube(function (t) { return [lerp(tip[0], tip[0] + 9, t), lerp(tip[1] + 2, tip[1] + 12, t)]; }, function () { return 1; }, { z: 15, m: CLOTH });
    });
    // body + head + jaw
    w.tube(function (t) { return [lerp(-205, 262, t), by(t)]; }, brad, { z: 0, m: function (t, v) { return v > 0.36 ? BELLY : SKIN; } });
    w.ell(-196, 4, 88, 70, { z: 0, dz: 70, m: SKIN });
    w.ell(-250, 14, 40, 56, { z: 0, dz: 56, m: SKIN });
    w.ell(-182, -34, 78, 36, { z: 26, dz: 34, m: SKIN, rot: -0.08 });
    w.tube(bez([-274, 40], [-232, 66], [-170, 74], [-104, 66]), function (t) { return lerp(15, 28, t); }, { z: 30, dzk: 0.8, m: function (t, v) { return v > 0.15 ? BELLY : SKIN; } });
    // dorsal knuckles
    for (var i = 0; i < 9; i++) { var kx = 44 + i * 22, kt = topY(kx); w.ell(kx, kt + 4, 8 - i * 0.5, 6 - i * 0.3, { z: 2, dz: 6, m: SKIN }); }
    // scars across the flank
    [[[-120, -30], [-60, -10], [0, -20], [50, 4]], [[40, -50], [90, -36], [130, -40], [170, -20]], [[-60, 30], [-20, 40], [30, 34], [70, 44]]].forEach(function (b) { var f = bez(b[0], b[1], b[2], b[3]);
      w.tube(f, function (t) { return 1.6 + Math.sin(t * 12) * 0.5; }, { z: function (t) { var p = f(t); return surfZ(p[0], p[1]) - 1; }, m: SCAR }); });
    // eye socket + the closed lid seam (the open eye is its own part)
    var ez = surfZ(EYE[0], EYE[1]);
    if (!o.eyeHole) w.ell(EYE[0], EYE[1], 16, 13, { z: ez - 7, dz: 10, m: SKIN });
    w.ell(EYE[0] + 2, EYE[1] - 12, 20, 6, { z: ez - 2, dz: 6, m: SKIN, rot: -0.1 });
    w.ell(EYE[0], EYE[1], 13, 8, { z: ez - 3, dz: 3, m: MOUTH });
    if (!o.eyeHole) w.tube(function (t) { return [lerp(EYE[0] - 12, EYE[0] + 12, t), EYE[1] + Math.sin(t * Math.PI) * -2]; }, function () { return 1.1; }, { z: ez + 4, m: MOUTH });
    // mouth line with a row of teeth, and barnacle crust on the brow and jaw
    var ml = bez([-278, 32], [-236, 46], [-180, 50], [-126, 42]);
    w.tube(ml, function (t) { return lerp(2.2, 3.2, t); }, { z: 74, m: MOUTH });
    for (i = 0; i < 14; i++) { var mp = ml(i / 14 + 0.02), L = 5 + hash(i, 2, 7) * 5; (function (mp, L) { w.tube(function (t) { return [mp[0] + t * 1.5, mp[1] - t * L + 2]; }, function (t) { return Math.max(0.5, 2.2 * (1 - t)); }, { z: 76, m: BONE, capped: true }); })(mp, L); }
    for (i = 0; i < 40; i++) {
      var bx = lerp(-262, -118, hash(i, 1, 11)), byy = lerp(-58, 6, Math.pow(hash(i, 2, 11), 1.5)); if (i >= 30) { bx = lerp(-250, -150, hash(i, 3, 11)); byy = lerp(56, 72, hash(i, 4, 11)); }
      var r = 1.5 + hash(i, 5, 11) * 3.2, z = surfZ(bx, byy); if (z <= 2) continue; w.ell(bx, byy, r, r * 0.85, { z: z - r * 0.75, dz: r * 0.8, m: BONE });
    }
    // near pectoral fin, long humpback fin with knobbed leading edge
    w.tube(bez([-124, 52], [-96, 124], [-44, 176], [18, 202]), function (t) { return lerp(21, 4, t) * (1 + 0.05 * Math.sin(t * 40)); }, { z: 60, dzk: 0.5, m: function (t, v) { return v > 0.35 ? BELLY : FIN; }, capped: true });
  }
  /* ---------- the giant tail fluke rising out of the sea (seen from behind: the starred underside) ---------- */
  var FSTARS = (function () {
    var pts = [], segs = [], i;
    for (var s = -1; s <= 1; s += 2) { var prev = null;
      for (i = 0; i < 9; i++) { var t = 0.08 + i * 0.1, m = bez([0, -4], [s * 60, -22], [s * 120, -44], [s * 178, -86])(t), pt = [m[0] + (hash(i, s + 3, 2) - 0.5) * 22, m[1] + (hash(i, s + 3, 4) - 0.5) * 18 * (1 - t), 0, hash(i, s, 6) < 0.4 ? 1 : 0]; pts.push(pt); if (prev) segs.push([prev[0], prev[1], pt[0], pt[1], 0]); prev = pt; } }
    for (i = 0; i < 6; i++) { var p = [(hash(i, 1, 8) - 0.5) * 20, 30 + i * 40, 0, i % 2]; pts.push(p); if (i) segs.push([pts[pts.length - 2][0], pts[pts.length - 2][1], p[0], p[1], 0]); }
    return { pts: pts, segs: segs };
  })();
  function flukeGeo(w) {
    w.tube(function (t) { return [Math.sin(t * 2.2) * 6, lerp(320, 6, t)]; }, function (t) { return lerp(46, 24, t); }, { z: 0, m: function (t, v) { return Math.abs(v) < 0.5 ? BELLY : SKIN; } });
    for (var s = -1; s <= 1; s += 2) {
      var mid = bez([0, -4], [s * 60, -22], [s * 120, -44], [s * 178, -86]);
      w.tube(mid, function (t) { return lerp(54, 7, Math.pow(t, 0.8)) * (1 + 0.12 * Math.sin(t * Math.PI)); }, { z: 10, dzk: 0.26, m: function (t, v) { return v * s > 0.55 ? SKIN : BELLY; }, capped: true });
      for (var i = 0; i < 16; i++) { var t = 0.06 + i * 0.058, p = mid(t), r = lerp(54, 7, Math.pow(t, 0.8)), b = 2 + hash(i, s + 5, 3) * 4; w.ell(p[0] + s * 4, p[1] + r * 0.85, b * 1.4, b, { z: 6, dz: b * 0.5, m: SKIN }); }   // ragged trailing edge
      for (i = 0; i < 12; i++) { var q = mid(0.05 + hash(i, s, 12) * 0.35), rr = 1.6 + hash(i, s, 13) * 2.6; w.ell(q[0] + (hash(i, s, 14) - 0.5) * 30, q[1] - 10 - hash(i, s, 15) * 14, rr, rr, { z: 18, dz: rr, m: BONE }); }   // barnacles
    }
    for (var j = 0; j < 22; j++) { var rr2 = 1.6 + hash(j, 9, 13) * 3; w.ell((hash(j, 9, 1) - 0.5) * 60, 20 + hash(j, 9, 2) * 180, rr2, rr2 * 0.9, { z: 36, dz: rr2, m: BONE }); }
    w.tube(bez([-24, 40], [-6, 90], [10, 150], [-4, 220]), function () { return 1.7; }, { z: 41, m: SCAR });
  }
  /* ---------- the eye: white foam with a black sun in it ---------- */
  function eyePart(k, lid, LIT) {
    var R = 11 * k, b = Math.ceil(R * 1.5), s = SC.make(2 * b, 2 * b, b, b);
    var scl = { ramp: ['#000004', '#0B1026', '#0E5E5C', '#19D3C5', '#8FF5EC', '#E8FFF9', '#FFFFFF'], ink: '#000004', noInk: true,
      emis: function (c) { var d = Math.hypot(c.x, c.y) / R, a = Math.atan2(c.y, c.x), ray = 0.43 + 0.1 * Math.max(0, Math.sin(a * 7)) * (0.5 + 0.5 * Math.sin(a * 3 + 1));
        if (d < 0.27) return 0; if (d < 0.33) return 4; if (d < ray) return 3; if (d > 0.97) return 2; if (d > 0.86) return 3; if (Math.abs(fbm(c.x / (2 * k), c.y / (2 * k), 40) - 0.5) < 0.03 && d > 0.6) return 4; return d < 0.6 ? 6 : 5; } };
    var mm = mats(k, null, 0), M2 = [mm[0], scl, mm[2]];
    s.ell(0, 0, R, R, { z: 0, dz: R, m: 1 });
    var r = s.bake(M2, LIT); return { cv: r.cv, x0: -b, y0: -b };
  }
  function bake(bounds, build, M, LIT) { var b = bounds.map(Math.round), s = SC.make(b[2] - b[0], b[3] - b[1], -b[0], -b[1]); build(s); var r = s.bake(M, LIT); return { cv: r.cv, x0: b[0], y0: b[1] }; }
  function diff(a, b) {   // pixels that differ between two bakes (the stars) -> [{x, y, c, rib}]
    var w = a.cv.width, h = a.cv.height, A = a.cv.getContext('2d').getImageData(0, 0, w, h).data, B = b.cv.getContext('2d').getImageData(0, 0, w, h).data, out = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var i = (y * w + x) * 4; if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2]) {
      var lx = x + a.x0, ly = y + a.y0, best = 1e9, rib = 0; STARS.pts.forEach(function (p) { var d = Math.hypot(lx - p[0], ly - p[1]); if (d < best) { best = d; rib = p[2]; } });
      out.push({ x: lx, y: ly, c: 'rgb(' + B[i] + ',' + B[i + 1] + ',' + B[i + 2] + ')', lum: B[i] + B[i + 1] + B[i + 2], rib: rib }); } }
    return out;
  }
  function build() {
    var t0 = performance.now(), R = {};
    var TOP = function (k, nzr) { return { light: [0.25, -0.85, -0.25], amb: 0.14, wrap: 0.5, shadowLen: 50 * k, inkThr: 7 * k, rim: { col: '#19D3C5', nz: nzr || 0.5, up: true } }; };
    var WB = [-300, -240, 340, 215];
    R.body = bake(WB, function (s) { bodyGeo(xf(s, 1, 0)); }, mats(1, null, 0), TOP(1));
    R.bodyLit = bake(WB, function (s) { bodyGeo(xf(s, 1, 0)); }, mats(1, STARS, 0), TOP(1));
    R.starPx = diff(R.body, R.bodyLit);
    var DA = -0.42;
    R.dive = bake([-330, -300, 340, 300], function (s) { bodyGeo(xf(s, 1, DA), { eyeHole: true }); }, mats(1, STARS, DA), TOP(1));
    R.diveEye = rotP(EYE, DA);
    var K = 4.4, ex = EYE[0] * K, ey = EYE[1] * K, HB = [ex - 380, ey - 620, ex + 420, ey + 360], CLOSE = { pts: STARS.pts.filter(function (p) { return p[2] < 8; }), segs: STARS.segs.filter(function (q) { return q[4] < 8; }) };
    R.head = bake(HB, function (s) { bodyGeo(xf(s, K, 0), { eyeHole: true }); }, mats(K, CLOSE, 0), TOP(K, 0.22));
    var EL = { pointLight: [ex, ey, surfZ(EYE[0], EYE[1]) * K + 90, 210], amb: 0.12, wrap: 0.3, shadowLen: 120, inkThr: 7 * K, rim: { col: '#8FF5EC', nz: 0.6, up: false } };
    R.headLit = bake(HB, function (s) { bodyGeo(xf(s, K, 0), { eyeHole: true }); }, mats(K, CLOSE, 0), EL);
    var ELE = { pointLight: [0, 0, 120, 150], amb: 0.2, wrap: 0.3, shadowLen: 40 };
    R.eye = eyePart(K, 0, { pointLight: [0, 0, 120, 150], amb: 0.2, wrap: 0.3, shadowLen: 40, outline: false });
    R.eyeR = 11 * K;
    R.fluke = [-0.2, 0, 0.2].map(function (a) { return bake([-250, -220, 250, 330], function (s) { flukeGeo(xf(s, 1, a)); }, mats(1, FSTARS, a), TOP(1.6, 0.7)); });
    R.EYE = EYE; R.K = K; R.ms = Math.round(performance.now() - t0);
    return R;
  }
  window.WHALE = { build: build, EYE: EYE, STARS: STARS };
})();
