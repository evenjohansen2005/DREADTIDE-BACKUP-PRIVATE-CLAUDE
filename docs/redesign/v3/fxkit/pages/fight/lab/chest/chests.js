/* THE CHEST MODELS (brief 094, 2026-12-15). Five tier chests x two takes, each SCULPTED with the sculpt kit (art/seaking: sculpt.js + kit.js, read only)
   as a real lit 3D object: flat faces are w.poly (each lit as a face), lids are faceted barrels / hip roofs / gables, bands and rope are w.tube,
   barnacles are crater bumps, the eye / lure / keyhole are emissive. ONE light from the upper left (deep-sea: its own lure, also upper left).
   Every model is baked ONCE per state (closed, open) at reveal size (about 220 px wide); draw() only blits (nearest-neighbour scaled, re-outlined
   per scale and cached) and adds the idle glow driven by t.
   window.CHESTS = { types, takes, draw(ctx, type, take, x, y, scale, t, state), bakeAll(), times, info(type, take) }
   x, y = the point on the floor under the chest's centre, in ctx px. scale 1 = reveal size (bake px = ctx px). */
(function () {
  'use strict';
  var K = window.KIT || { F: {}, tex: {}, parts: {} }, SC = window.SCULPT || {}, F = K.F, q = K.q, T = K.tex, fbm = SC.fbm;
  /* the sculpt kit is only needed for the old sculpt bakes (CHESTS.style = 'sculpt'); the game-style pixel chests need nothing */
  function hash(a, b, c) { if (SC.hash) return SC.hash(a, b, c); var h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function hexRGB(c) { var n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  var PITCH = -22, YAW = -24, BOUNDS = [-160, -300, 160, 64];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function cam() { return F.then(F.I(), [0, 0, 0], [['x', PITCH], ['y', YAW]]); }
  var SUN = { light: [-0.7, -0.62, 0.42], amb: 0.14, wrap: 0.18, shadowLen: 30, inkThr: 5, outline: false };

  /* ---------------- palettes (dark -> light, hue-shifted) ---------------- */
  var PAL = {
    oak: ['#170d09', '#2a1810', '#412516', '#5a361f', '#744829', '#8f5c34', '#a97342', '#c08d57', '#d4a96f'],
    oakDry: ['#1a120e', '#2e2017', '#463122', '#5f452f', '#7a5a3e', '#94704e', '#ad8862', '#c4a07a', '#d8bb96'],
    iron: ['#09090d', '#14151b', '#202229', '#2e3139', '#40434b', '#565a60', '#71757a', '#8f9396'],
    rope: ['#251708', '#432c12', '#664620', '#8a6430', '#ab8346', '#c8a362', '#dcc086'],
    chalk: ['#6c6a66', '#8f8d88', '#b3b1aa', '#d4d2ca', '#ecebe4', '#fbfaf4'],
    inside: ['#080504', '#120b08', '#1d120c', '#2a1a11', '#382317', '#47301e'],
    walnut: ['#0c0605', '#180c08', '#26140c', '#351d11', '#462716', '#58321c', '#6b3e23'],
    gold: ['#2a1202', '#4c2604', '#743e06', '#9e5c0a', '#c87e12', '#eca422', '#ffc83a', '#ffe470', '#fff4b0'],
    glass: ['#08133a', '#0f2262', '#173a8c', '#2356b4', '#3a7ad6', '#5e9eec', '#8cc2f8', '#bfe0ff', '#eaf7ff', '#ffffff'],
    frost: ['#141d34', '#25365a', '#3f5a84', '#6584b0', '#94b2d6', '#c4daf0', '#eef8ff'],
    ice: ['#0c1a40', '#183070', '#2a50a0', '#4478cc', '#6aa2ea', '#9cc8fa', '#d0ecff', '#ffffff'],
    lacquer: ['#160105', '#2c030a', '#470610', '#650a17', '#84101f', '#a41a27', '#c42c31', '#e24c43'],
    blackIron: ['#040305', '#0a080c', '#120f15', '#1c1820', '#28232d', '#37303d', '#48404f'],
    ruby: ['#2c0004', '#55000a', '#8a0414', '#c40e22', '#f02a32', '#ff6a58', '#ffb8a0'],
    sunIris: ['#3a0a00', '#7a1c02', '#bc3e06', '#ee7210', '#ffaa2a', '#ffe070'],
    velvet: ['#2a0006', '#52000c', '#860414', '#bc0c20', '#ea2c34', '#ff7464'],
    abyss: ['#020309', '#050a13', '#08121d', '#0b1c28', '#0f2833', '#13363e', '#184648', '#1e5a54', '#287060'],
    abyssIron: ['#020405', '#06090b', '#0b1113', '#11191b', '#182326', '#213034', '#2c4044'],
    barnacle: ['#07090b', '#13181a', '#232a29', '#38413c', '#535e52', '#727e6c', '#96a088'],
    kelp: ['#030603', '#081108', '#0f1e0c', '#172e12', '#214218', '#2e5a1e', '#3e7426'],
    vein: ['#0a5664', '#139eae', '#38e2ec', '#aefff8'],
    lure: ['#1a6e74', '#3ab8b4', '#86f2e0', '#d6fff6', '#ffffff'],
    pearl: ['#0c3a48', '#1a6a78', '#36a6aa', '#6adcd4', '#b4fff0', '#f0fffc'],
    shell: ['#04060a', '#0a1018', '#111a24', '#192632', '#22343e', '#2e4648', '#3c5a52', '#4e7060'],
    /* brief 099a: the LIGHTNING chest (born in THUNDER): storm glass, dark blue iron, a bolt-light core */
    storm: ['#07041a', '#0e0930', '#18104a', '#241866', '#322284', '#4430a2', '#5c46c0', '#7a66dc', '#a496f0', '#dcd6ff'],
    stormIron: ['#05050c', '#0b0c18', '#141626', '#1e2236', '#2a3048', '#3a425c', '#4e5874', '#6a7690', '#8e9cba'],
    bolt: ['#3a1c9a', '#6a4cff', '#4fc3ff', '#bfeaff', '#ffffff']
  };
  var INK = { regular: '#0c0705', gold: '#0a0503', diamond: '#050a1c', ruby: '#0a0205', deepsea: '#010306', lightning: '#04030c' };

  /* ---------------- textures ---------------- */
  function woodTex(plank, k, seed) { return function (c) { var Q = q(c), u = Q.x + Q.z * 0.8, v = Q.y, s = seed || 11;
    var f = ((v % plank) + plank) % plank, seam = f < 1.3 ? -0.3 : f > plank - 1.3 ? 0.06 : 0;
    var grain = (fbm(u / 26, v / 2.4, s) - 0.5) * 0.26, knot = fbm(u / 9, v / 9, s + 3) > 0.8 ? -0.12 : 0, wear = fbm(u / 34, v / 30, s + 5) > 0.66 ? 0.07 : 0;
    return (seam + grain + knot + wear) * (k || 1) + (hash(Math.floor(u / 3), Math.floor(v / 2), s) - 0.5) * 0.05; }; }
  function metalTex(k) { return function (c) { var Q = q(c); return (fbm(Q.x / 5 + Q.z / 5, Q.y / 5, 21) - 0.5) * 0.22 * (k || 1) + (hash(Math.floor(Q.x + Q.z), Math.floor(Q.y), 22) > 0.95 ? -0.12 : 0); }; }
  function ropeTex(c) { var f = ((c.u * 0.32 + c.v * 1.6) % 1 + 1) % 1; return f < 0.28 ? -0.24 : f > 0.75 ? 0.08 : 0; }
  function chalkTex(c) { var Q = q(c); return (hash(Math.floor(Q.x / 1.5), Math.floor(Q.y / 1.5), 41) > 0.8 ? -0.35 : 0) + (fbm(Q.x / 4, Q.y / 4, 42) - 0.5) * 0.3; }

  /* ---------------- geometry helpers (chest-local: x right, y down, z toward the viewer; floor centre = origin) ---------------- */
  var F6 = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];   // bottom, top, back, right, front, left
  function hexa(w, P, m) { F6.forEach(function (f, i) { var mm = typeof m === 'number' ? m : m[i]; if (mm === undefined || mm < 0) return; w.poly(f.map(function (k) { return P[k]; }), { m: mm }); }); }
  function boxP(x0, x1, y0, y1, z0, z1) { return [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]; }
  function box(w, x0, x1, y0, y1, z0, z1, m) { hexa(w, boxP(x0, x1, y0, y1, z0, z1), m); }
  /* faceted barrel lid in the hinge frame: z 0 (hinge, back) .. D (front), y 0 .. -LH; e = proud offset (bands) */
  function barrel(w, x0, x1, D, LH, N, m, mEnd, mUnder, e) {
    e = e || 0; var P = [], i;
    for (i = 0; i <= N; i++) { var f = Math.PI * i / N; P.push([-(LH + e) * Math.sin(f), D / 2 + (D / 2 + e) * Math.cos(f)]); }
    for (i = 0; i < N; i++) w.poly([[x0, P[i][0], P[i][1]], [x1, P[i][0], P[i][1]], [x1, P[i + 1][0], P[i + 1][1]], [x0, P[i + 1][0], P[i + 1][1]]], { m: m });
    if (mEnd >= 0) [x0, x1].forEach(function (x) { w.poly(P.map(function (p) { return [x, p[0], p[1]]; }), { m: mEnd }); });
    if (mUnder >= 0) w.poly([[x0, 0, -e], [x1, 0, -e], [x1, 0, D + e], [x0, 0, D + e]], { m: mUnder });
  }
  /* a point on the barrel's surface and the tilt that turns local +z onto its normal (for things mounted on the lid) */
  function barrelAt(D, LH, phi, out) { var y = -(LH + out) * Math.sin(phi), z = D / 2 + (D / 2 + out) * Math.cos(phi), ny = -Math.sin(phi) / LH, nz = Math.cos(phi) / (D / 2); return { p: [0, y, z], tilt: Math.atan2(-ny, nz) * 180 / Math.PI }; }
  function quadStroke(w, a, b, wd, z, m) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), px = -dy / l * wd / 2, py = dx / l * wd / 2;
    w.poly([[a[0] + px, a[1] + py, z], [b[0] + px, b[1] + py, z], [b[0] - px, b[1] - py, z], [a[0] - px, a[1] - py, z]], { m: m }); }
  function coin(w, p, rx, rz, m, r) { r = r || 6.5; w.ell(p, [r, r, r * 0.28], { m: m, R: F.mul(F.rot('x', rx), F.rot('z', rz)) }); }
  function ropeLoop(w, x, y, z0, z1, sag, out, m, r) { w.tube(function (t) { var a = lerp(-1, 1, t); return [x + Math.sign(x) * (out + (1 - a * a) * out * 0.6), y + (1 - a * a) * sag, lerp(z0, z1, t)]; }, function () { return r || 3.2; }, { m: m }); }
  /* a hexagonal crystal spire along local -y: prism to 0.72 len, then a point */
  function spire(w, at, rz, rx, len, r, m) {
    var s = w.at(at, [['z', rz], ['x', rx]]), ring = function (y, rr) { var a = []; for (var i = 0; i < 6; i++) { var t = i / 6 * Math.PI * 2 + 0.3; a.push([Math.cos(t) * rr, y, Math.sin(t) * rr]); } return a; };
    var b = ring(6, r), u = ring(-len * 0.72, r * 0.9), tip = [0, -len, 0];
    for (var i = 0; i < 6; i++) { var j = (i + 1) % 6; s.poly([b[i], b[j], u[j], u[i]], { m: m }); s.poly([u[i], u[j], tip], { m: m }); }
  }
  /* a fake eye (the ruby): eyeball (almond) + iris + slit pupil + two iron lids cut at cutU / cutL (closed: a thin glowing slit) */
  function eye(w, r, cutU, cutL, M) {
    w.ell([0, 0, 0], [r, r * 0.74, r * 0.62], { m: M.ball });
    w.ell([0, 0, 0.6], [r * 0.6, r * 0.6, r * 0.62], { m: M.iris, clip: function (h) { return h[2] < 0.55; } });
    w.ell([0, 0, 1.2], [r * 0.12, r * 0.5, r * 0.62], { m: M.pupil, clip: function (h) { return h[2] < 0.6; } });
    w.ell([0, 0, 0], [r * 1.12, r * 0.9, r * 0.78], { m: M.lid, clip: function (h) { return h[1] > cutU; } });
    w.ell([0, 0, 0], [r * 1.12, r * 0.9, r * 0.78], { m: M.lid, clip: function (h) { return h[1] < cutL; } });
    w.tube(function (t) { var a = t * Math.PI * 2; return [Math.cos(a) * r * 1.22, Math.sin(a) * r * 0.98, -2]; }, function () { return r * 0.2; }, { m: M.ring });
  }

  /* ---------------- material factory per model ---------------- */
  function Mats() { this.l = []; }
  Mats.prototype.add = function (m) { this.l.push(m); return this.l.length - 1; };
  Mats.prototype.lit = function (pal, o) { o = o || {}; return this.add({ ramp: PAL[pal], ink: o.ink || '#07040a', tex: o.tex, spec: o.spec, hi: o.hi, shadow: o.shadow }); };
  Mats.prototype.inner = function () { return this.add({ ramp: PAL.inside, ink: '#050302', tex: woodTex(12, 0.8, 31) }); };
  Mats.prototype.glow = function (pal, emis) { return this.add({ ramp: PAL[pal], ink: '#000000', noInk: true, glow: true, shadow: false, emis: emis }); };
  function gradEmis(n, k) { return function (c) { var Q = q(c), d = Math.hypot(Q.hx, Q.hy); return clamp(Math.round((n - 1) * (1 - d * (k || 0.8)) + (fbm(Q.x / 3, Q.y / 3, 51) - 0.5) * 1.4), 0, n - 1); }; }
  /* a mound of contents inside an open chest */
  function mound(w, W, D, H, ry, m) { w.ell([0, -H + 3, 0], [W / 2 - 9, ry, D / 2 - 9], { m: m, clip: function (h) { return h[1] > 0; } }); }
  /* the open body: walls (outer front + right, inner back + left), raised floor, rim tops */
  function body(w, P, mOut, mSide, mIn, open, rim, mRim) {
    hexa(w, P, [-1, -1, mIn, mSide, mOut, mIn]);
    if (!open) return;
    var yT = P[4][1], yB = P[0][1];
    w.poly([[P[0][0] + 2, yB - 6, P[0][2] + 2], [P[1][0] - 2, yB - 6, P[1][2] + 2], [P[2][0] - 2, yB - 6, P[2][2] - 2], [P[3][0] + 2, yB - 6, P[3][2] - 2]], { m: mIn });
    var t = rim || 5, a = P[4], b = P[5], c = P[6], d = P[7];
    w.poly([[d[0], yT, d[2] - t], [c[0], yT, c[2] - t], c, d], { m: mRim });   // front rim
    w.poly([[b[0] - t, yT, b[2]], b, c, [c[0] - t, yT, c[2]]], { m: mRim });   // right rim
    w.poly([a, b, [b[0], yT, b[2] + t], [a[0], yT, a[2] + t]], { m: mRim });   // back rim
    w.poly([a, [a[0] + t, yT, a[2]], [d[0] + t, yT, d[2]], d], { m: mRim });   // left rim
  }

  /* ================= THE TEN MODELS. each: function (open, A) -> { mats, light, draw(w) }; A.mark(w, name, p) records a glow anchor ================= */
  var MODELS = {};

  /* REGULAR A: "Deckhand's chest": squat worn oak, low faceted barrel lid, two iron straps, rope handles, a chalk X. No glow. */
  MODELS['regular/A'] = function (open) {
    var M = new Mats(), OAK = M.lit('oak', { tex: woodTex(13, 1, 11), ink: '#0c0705' }), LID = M.lit('oak', { tex: woodTex(9, 1, 14), ink: '#0c0705' }), IR = M.lit('iron', { tex: metalTex(), spec: 0.3, hi: '#c8ccd0' }),
      RO = M.lit('rope', { tex: ropeTex }), CH = M.lit('chalk', { tex: chalkTex, shadow: false }), IN = M.inner(), GO = M.lit('gold', { spec: 0.25, hi: '#fff8d8' }), RIM = M.lit('oakDry', { tex: woodTex(40, 0.6, 15) });
    var W = 186, D = 110, H = 64, LH = 30;
    return { mats: M.l, light: SUN, draw: function (w) {
      box(w, -W / 2 - 4, W / 2 + 4, -9, 0, -D / 2 - 4, D / 2 + 4, [-1, RIM, -1, OAK, OAK, -1]);   // plinth
      body(w, boxP(-W / 2, W / 2, -H, -9, -D / 2, D / 2), OAK, OAK, IN, open, 6, RIM);
      [-1, 1].forEach(function (s) { var bx = s * W * 0.31; box(w, bx - 7, bx + 7, -H, -9, D / 2, D / 2 + 2.5, IR);
        for (var k = 0; k < 3; k++) w.ell([bx, -H + 12 + k * 18, D / 2 + 2.5], [2.2, 2.2, 1.6], { m: IR }); });
      [-1, 1].forEach(function (s) { box(w, s * W / 2 - 3, s * W / 2 + 3, -H * 0.72 - 6, -H * 0.72 + 6, -22, -14, IR); box(w, s * W / 2 - 3, s * W / 2 + 3, -H * 0.72 - 6, -H * 0.72 + 6, 14, 22, IR);
        ropeLoop(w, s * (W / 2 + 2), -H * 0.72, -18, 18, 16, 4, RO, 3.4); });
      /* the chalk X, scrawled big across the front */
      quadStroke(w, [-34, -H + 10], [30, -15], 6, D / 2 + 0.6, CH); quadStroke(w, [33, -H + 8], [-30, -13], 6, D / 2 + 0.8, CH);
      if (open) { [[-30, 0, 4], [-12, 2, -10], [8, -1, 8], [26, 1, -6], [-20, -2, -18], [16, 0, -20]].forEach(function (c, i) { coin(w, [c[0], -H + 2 - (i % 2) * 2, c[2]], 70 + i * 9, i * 30, GO); }); }
      var L = w.at([0, -H, -D / 2], [['x', open ? 108 : 0]]);
      barrel(L, -W / 2, W / 2, D, LH, 6, LID, LID, IN);
      [-1, 1].forEach(function (s) { var bx = s * W * 0.31; barrel(L, bx - 7, bx + 7, D, LH, 6, IR, IR, -1, 2.5); });
      box(L, -10, 10, -4, 16, D + 2, D + 5, IR);   // hasp
    } };
  };
  /* REGULAR B: the sailor's sea chest: tapered sides (wide foot), flat overhanging lid, rope beckets with wooden cleats, two rope lashings over the lid. */
  MODELS['regular/B'] = function (open) {
    var M = new Mats(), OAK = M.lit('oakDry', { tex: woodTex(15, 1.1, 17), ink: '#0c0705' }), LID = M.lit('oakDry', { tex: woodTex(50, 1, 18), ink: '#0c0705' }), RO = M.lit('rope', { tex: ropeTex }),
      CL = M.lit('oak', { tex: woodTex(40, 0.6, 19) }), CH = M.lit('chalk', { tex: chalkTex, shadow: false }), IN = M.inner(), GO = M.lit('gold', { spec: 0.25, hi: '#fff8d8' }), IR = M.lit('iron', { spec: 0.3, hi: '#c8ccd0' });
    var Wb = 200, Wt = 168, Db = 116, Dt = 96, H = 82;
    var P = [[-Wb / 2, 0, -Db / 2], [Wb / 2, 0, -Db / 2], [Wb / 2, 0, Db / 2], [-Wb / 2, 0, Db / 2], [-Wt / 2, -H, -Dt / 2], [Wt / 2, -H, -Dt / 2], [Wt / 2, -H, Dt / 2], [-Wt / 2, -H, Dt / 2]];
    return { mats: M.l, light: SUN, draw: function (w) {
      body(w, P, OAK, OAK, IN, open, 6, CL);
      box(w, -Wb / 2 - 3, Wb / 2 + 3, -7, 0, -Db / 2 - 3, Db / 2 + 3, [-1, CL, -1, CL, CL, -1]);   // the foot skid
      /* beckets: a wooden cleat and a big rope loop on each end */
      [-1, 1].forEach(function (s) { var x = s * lerp(Wb, Wt, 0.62) / 2; box(w, x - s * 1 - 4, x - s * 1 + 4, -H * 0.62 - 7, -H * 0.62 + 7, -26, 26, CL);
        w.tube(function (t) { var a = lerp(-1, 1, t); return [x + s * (5 + (1 - a * a) * 9), -H * 0.62 + (1 - a * a) * 20, a * 22]; }, function () { return 4; }, { m: RO });
        [-22, 22].forEach(function (z) { w.ell([x + s * 5, -H * 0.62, z], [5, 5, 5], { m: RO }); }); });
      quadStroke(w, [-36, -H + 16], [36, -18], 7, lerp(Db, Dt, 0.5) / 2 + 3, CH); quadStroke(w, [34, -H + 14], [-34, -16], 7, lerp(Db, Dt, 0.5) / 2 + 3.2, CH);
      if (open) { [[-34, 2, 6], [-14, 0, -12], [6, 2, 10], [24, -1, -4], [40, 1, 14], [-4, -2, -24], [16, 1, 26]].forEach(function (c, i) { coin(w, [c[0], -H + 2 - (i % 2) * 2, c[2]], 72 + i * 7, i * 33, GO); }); }
      var L = w.at([0, -H, -Dt / 2], [['x', open ? 100 : 0]]);
      box(L, -Wt / 2 - 6, Wt / 2 + 6, -15, 0, -5, Dt + 6, [IN, LID, LID, LID, LID, LID]);
      box(L, -12, 12, -2, 18, Dt + 6, Dt + 9, IR);   // hasp
      if (!open) [-1, 1].forEach(function (s) { var x = s * Wt * 0.3;   // the lashings: over the lid, down the front to the skid
        L.tube(function (t) { var z = lerp(-4, Dt + 7, Math.min(1, t / 0.55)), y = t < 0.55 ? -17 - Math.sin(t / 0.55 * Math.PI) * 1.5 : lerp(-15, H + 1, (t - 0.55) / 0.45); return [x + (t > 0.55 ? s * (t - 0.55) * 30 : 0), y, t < 0.55 ? z : Dt + 7 + (t - 0.55) / 0.45 * (Db - Dt) / 2 + 2]; }, function () { return 3; }, { m: RO }); });
    } };
  };

  /* GOLD A: "Merchant's strongbox": tall walnut box, hip-roof lid, gold-leaf corners, a fat brass padlock, coins wedged in the seam and spilled at its foot. */
  MODELS['gold/A'] = function (open, A) {
    var M = new Mats(), WA = M.lit('walnut', { tex: woodTex(16, 1, 23), ink: '#0a0503' }), LID = M.lit('walnut', { tex: woodTex(60, 0.8, 24), ink: '#0a0503' }), GO = M.lit('gold', { spec: 0.12, hi: '#fffbe0', tex: function (c) { var Q = q(c), st = (((Q.x + Q.z) * 0.8 + Q.y * 1.4) % 60 + 60) % 60; return metalTex(0.6)(c) + (st < 5 ? 0.2 : 0) - 0.08; }, ink: '#1a0a00' }),
      IN = M.inner(), COIN = M.lit('gold', { spec: 0.7, hi: '#fffbe0', ink: '#1a0a00' }), KH = M.lit('inside', { shadow: false }), HEAP = M.add({ ramp: PAL.gold, ink: '#1a0a00', spec: 0.12, hi: '#fffbe0', tex: function (c) { return T.scales(c, 6, 0.9, 1.4) + (hash(Math.floor(c.u / 3), Math.floor(c.v * 8), 33) > 0.93 ? 0.3 : 0); } });
    var W = 162, D = 102, H = 106, LH = 34, IS = 22;
    return { mats: M.l, light: SUN, draw: function (w) {
      body(w, boxP(-W / 2, W / 2, -H, 0, -D / 2, D / 2), WA, WA, IN, open, 6, GO);
      box(w, -W / 2 - 4, W / 2 + 4, -12, 0, -D / 2 - 4, D / 2 + 4, [-1, GO, -1, GO, GO, -1]);   // gold foot band
      /* gold-leaf corners: L caps on the visible vertical edges, top and bottom */
      [[-W / 2, D / 2], [W / 2, D / 2], [W / 2, -D / 2]].forEach(function (e) { [[-H, -H + 26], [-38, -12]].forEach(function (yy) {
        box(w, e[0] - (e[0] < 0 ? 2 : 20), e[0] + (e[0] < 0 ? 20 : 2), yy[0], yy[1], e[1] - (e[1] < 0 ? 2 : 20), e[1] + (e[1] < 0 ? 20 : 2), GO); }); });
      [-1, 1].forEach(function (s) { for (var k = 0; k < 4; k++) w.ell([s * (W / 2 - 30), -H + 34 + k * 17, D / 2 + 1], [2.4, 2.4, 2], { m: GO }); });
      if (open) { mound(w, W, D, H, 34, HEAP); [[-40, -6, 20], [22, -14, -10], [44, -4, 14], [-10, -20, -6]].forEach(function (c, i) { coin(w, [c[0], -H + c[1] - 18, c[2]], 30 + i * 20, i * 40, COIN, 7); }); A.mark('focal', [0, -H - 30, 0]); }
      else {   /* coins wedged in the seam, and spilled at the foot */
        [[-56, 10], [-30, -15], [6, 25], [44, -20], [62, 5]].forEach(function (c, i) { coin(w, [c[0], -H - 1, D / 2 - 2], 64 + (i % 3) * 8, c[1], COIN, 7); });
        [[W / 2 - 6, 14], [W / 2 + 8, 22], [W / 2 - 18, 26], [W / 2 + 2, 34]].forEach(function (c, i) { coin(w, [c[0], -2 - i % 2, c[1]], 86, i * 50, COIN, 7); });
        coin(w, [W / 2 + 2, -6, 24], 30, 20, COIN, 7);
        /* the fat padlock on a gold hasp */
        box(w, -9, 9, -H - 4, -H + 26, D / 2, D / 2 + 3, GO);
        w.tube(function (t) { var a = Math.PI * (1 - t); return [Math.cos(a) * 13, -H + 34 - Math.sin(a) * 20, D / 2 + 9]; }, function () { return 4; }, { m: GO });
        w.ell([0, -H + 42, D / 2 + 9], [22, 19, 9], { m: GO, clip: function (h) { return h[1] < -0.55; } });
        w.poly([[-2.5, -H + 38, D / 2 + 19], [2.5, -H + 38, D / 2 + 19], [3.5, -H + 50, D / 2 + 18], [-3.5, -H + 50, D / 2 + 18]], { m: KH }); w.ell([0, -H + 37, D / 2 + 18], [4, 4, 1], { m: KH });
        A.mark('focal', [-9, -H + 34, D / 2 + 16]); }
      var L = w.at([0, -H, -D / 2], [['x', open ? 106 : 0]]);
      hexa(L, [[-W / 2, 0, 0], [W / 2, 0, 0], [W / 2, 0, D], [-W / 2, 0, D], [-W / 2 + IS, -LH, IS * 0.7], [W / 2 - IS, -LH, IS * 0.7], [W / 2 - IS, -LH, D - IS * 0.7], [-W / 2 + IS, -LH, D - IS * 0.7]], [IN, LID, LID, LID, LID, LID]);
      box(L, -W / 2 - 3, W / 2 + 3, -7, 1, -3, D + 3, [-1, GO, GO, GO, GO, GO]);   // the lid's gold rim
      hexa(L, [[-W / 2 + IS - 3, -LH, IS * 0.7 - 3], [W / 2 - IS + 3, -LH, IS * 0.7 - 3], [W / 2 - IS + 3, -LH, D - IS * 0.7 + 3], [-W / 2 + IS - 3, -LH, D - IS * 0.7 + 3], [-W / 2 + IS + 4, -LH - 8, IS * 0.7 + 4], [W / 2 - IS - 4, -LH - 8, IS * 0.7 + 4], [W / 2 - IS - 4, -LH - 8, D - IS * 0.7 - 4], [-W / 2 + IS + 4, -LH - 8, D - IS * 0.7 - 4]], [-1, GO, GO, GO, GO, GO]);   // a gold cap on the roof
    } };
  };
  /* GOLD B: the treasure chest of legend: a HIGH arched lid with three gold straps and studs, the padlock, coins pouring out of the right seam into a heap. */
  MODELS['gold/B'] = function (open, A) {
    var M = new Mats(), WA = M.lit('walnut', { tex: woodTex(14, 1, 25), ink: '#0a0503' }), LID = M.lit('walnut', { tex: woodTex(11, 1, 26), ink: '#0a0503' }), GO = M.lit('gold', { spec: 0.12, hi: '#fffbe0', tex: function (c) { var Q = q(c), st = (((Q.x + Q.z) * 0.8 + Q.y * 1.4) % 60 + 60) % 60; return metalTex(0.6)(c) + (st < 5 ? 0.2 : 0) - 0.08; }, ink: '#1a0a00' }),
      IN = M.inner(), COIN = M.lit('gold', { spec: 0.7, hi: '#fffbe0', ink: '#1a0a00' }), KH = M.lit('inside', { shadow: false }), HEAP = M.add({ ramp: PAL.gold, ink: '#1a0a00', spec: 0.12, hi: '#fffbe0', tex: function (c) { return T.scales(c, 6, 0.9, 1.4) + (hash(Math.floor(c.u / 3), Math.floor(c.v * 8), 33) > 0.93 ? 0.3 : 0); } });
    var W = 178, D = 98, H = 78, LH = 58;
    return { mats: M.l, light: SUN, draw: function (w) {
      body(w, boxP(-W / 2, W / 2, -H, 0, -D / 2, D / 2), WA, WA, IN, open, 6, GO);
      [-1, 1].forEach(function (s) { var bx = s * W * 0.33; box(w, bx - 8, bx + 8, -H, 0, D / 2, D / 2 + 3, GO); });
      box(w, W / 2, W / 2 + 3, -H, 0, -D / 2 + 10, -D / 2 + 26, GO); box(w, W / 2, W / 2 + 3, -H, 0, D / 2 - 26, D / 2 - 10, GO);
      box(w, -W / 2 - 3, W / 2 + 3, -10, 0, -D / 2 - 3, D / 2 + 3, [-1, GO, -1, GO, GO, -1]);
      if (open) { mound(w, W, D, H, 44, HEAP); [[-50, 6], [-20, -10], [30, 12], [52, -8]].forEach(function (c, i) { coin(w, [c[0], -H - 3, D / 2 - 3], 60 + i * 10, c[1], COIN, 7); }); A.mark('focal', [0, -H - 36, 0]); }
      else {   /* a stream of coins out of the right seam, down the side, into a heap at the foot */
        for (var i = 0; i < 9; i++) { var u = i / 8; coin(w, [W / 2 + 4 + u * 16 + (i % 2) * 3, lerp(-H + 2, -10, Math.pow(u, 0.8)), lerp(D / 2 - 30, D / 2 - 10, u) + (i % 3) * 5], 40 + i * 23, i * 37, COIN, 6.5); }
        [[W / 2 + 14, -2, 10], [W / 2 + 26, -3, 24], [W / 2 + 6, -3, 32], [W / 2 + 22, -9, 36], [W / 2 + 34, -2, 40], [W / 2 + 18, -2, 46]].forEach(function (c, i) { coin(w, c, 80 + (i % 2) * 8, i * 30, COIN, 6.5); });
        box(w, -10, 10, -H - 6, -H + 22, D / 2, D / 2 + 3, GO);
        w.tube(function (t) { var a = Math.PI * (1 - t); return [Math.cos(a) * 14, -H + 33 - Math.sin(a) * 21, D / 2 + 10]; }, function () { return 4.4; }, { m: GO });
        w.ell([0, -H + 42, D / 2 + 10], [24, 21, 10], { m: GO, clip: function (h) { return h[1] < -0.55; } });
        w.poly([[-3, -H + 38, D / 2 + 20], [3, -H + 38, D / 2 + 20], [4, -H + 52, D / 2 + 19], [-4, -H + 52, D / 2 + 19]], { m: KH }); w.ell([0, -H + 37, D / 2 + 19], [4.5, 4.5, 1], { m: KH });
        A.mark('focal', [-10, -H + 33, D / 2 + 17]); }
      var L = w.at([0, -H, -D / 2], [['x', open ? 104 : 0]]);
      barrel(L, -W / 2, W / 2, D, LH, 8, LID, LID, IN);
      [-1, 0, 1].forEach(function (s) { var bx = s * W * 0.33; barrel(L, bx - 8, bx + 8, D, LH, 8, GO, GO, -1, 3);
        for (var k = 1; k < 8; k++) { var b = barrelAt(D, LH, Math.PI * k / 8, 3.5); [-1, 1].forEach(function (e) { L.ell([bx + e * 5, b.p[1], b.p[2]], [1.8, 1.8, 1.8], { m: COIN }); }); } });
      box(L, -W / 2 - 3, W / 2 + 3, -5, 1, -3, D + 3, [-1, GO, GO, GO, GO, GO]);
    } };
  };

  /* DIAMOND: clear blue crystal walls with a frosted white core inside, faceted frost-metal bars, cold light from the keyhole. */
  function glassEmis(core, cx, cy, rx, ry) { return function (c) { var Q = q(c), side = Math.abs(c.nx) > Math.abs(c.nz) * 1.4, a = side ? Q.z : Q.x, b = Q.y;
    var base = clamp(c.lum, 0, 1.1) * 5.2 + 0.6, st = (((a * 0.9 - b) % 46) + 46) % 46, streak = st < 4 ? 2.2 : st < 7 ? 1 : 0, glint = (((a * 0.9 - b + 23) % 46) + 46) % 46 < 1.5 ? 1.4 : 0;
    var e = core ? Math.abs(a - (side ? 0 : cx)) / rx + Math.abs(b - cy) / ry + (fbm(a / 7, b / 7, 63) - 0.5) * 0.25 : 9, fr = e < 1 ? (fbm(a / 5, b / 5, 61) > 0.42 ? 7 : 6) + (e < 0.55 ? 1 : 0) : e < 1.15 ? 4.5 : 0;
    return clamp(Math.round(Math.max(base + streak + glint, fr)), 0, 9); }; }
  function keyhole(w, z, y, M, A) {
    box(w, -15, 15, y - 18, y + 18, z, z + 3, M.fr);
    w.ell([0, y - 5, z + 3.2], [5.5, 5.5, 1], { m: M.kh }); w.poly([[-3, y - 3, z + 3.4], [3, y - 3, z + 3.4], [5, y + 11, z + 3.4], [-5, y + 11, z + 3.4]], { m: M.kh });
    A.mark('focal', [0, y, z + 4]);
  }
  MODELS['diamond/A'] = function (open, A) {
    var M = new Mats(), W = 170, D = 104, H = 86, LH = 42, IS = 30;
    var GL = M.add({ ramp: PAL.glass, ink: '#050a1c', emis: glassEmis(true, 0, -H * 0.5, W * 0.27, H * 0.3) }), GS = M.add({ ramp: PAL.glass, ink: '#050a1c', emis: glassEmis(true, 0, -H * 0.5, D * 0.3, H * 0.3) }),
      CR = M.add({ ramp: PAL.ice, ink: '#050a1c', spec: 0.6, hi: '#ffffff', tex: function (c) { var Q = q(c); return (((Q.x * 0.9 - Q.y + Q.z) % 30 + 30) % 30 < 3 ? 0.25 : 0); } }),
      FR = M.lit('frost', { spec: 0.5, hi: '#ffffff', ink: '#050a1c', tex: metalTex(0.5) }), IN = M.lit('frost', { ink: '#050a1c' }), KH = M.glow('lure', function (c) { return 3; }),
      SNOW = M.glow('ice', function (c) { var Q = q(c); return clamp(Math.round(7 - Math.hypot(Q.hx, Q.hz) * 2.6 + (fbm(Q.x / 4, Q.z / 4, 62) - 0.5) * 3), 3, 7); });
    return { mats: M.l, light: SUN, draw: function (w) {
      body(w, boxP(-W / 2, W / 2, -H, 0, -D / 2, D / 2), GL, GS, IN, open, 7, FR);
      /* faceted bars on the visible edges and a frost foot */
      [[-W / 2, D / 2], [W / 2, D / 2], [W / 2, -D / 2]].forEach(function (e) { hexa(w, [[e[0] - 6, 0, e[1]], [e[0], 0, e[1] - 6], [e[0] + 6, 0, e[1]], [e[0], 0, e[1] + 6], [e[0] - 6, -H, e[1]], [e[0], -H, e[1] - 6], [e[0] + 6, -H, e[1]], [e[0], -H, e[1] + 6]], [-1, FR, FR, FR, FR, FR]); });
      box(w, -W / 2 - 5, W / 2 + 5, -9, 0, -D / 2 - 5, D / 2 + 5, [-1, FR, -1, FR, FR, -1]);
      if (open) { mound(w, W, D, H, 18, SNOW); spire(w, [-30, -H + 2, -8], -14, -8, 46, 9, CR); spire(w, [12, -H + 2, -16], 8, -12, 60, 11, CR); spire(w, [40, -H + 4, 6], 22, 6, 36, 8, CR); A.mark('focal', [0, -H - 26, 0]); }
      else keyhole(w, D / 2, -H + 22, { fr: FR, kh: KH }, A);
      var L = w.at([0, -H, -D / 2], [['x', open ? 106 : 0]]);
      /* the lid: a girdle that flares out, then a gem crown up to a flat table */
      hexa(L, [[-W / 2, 0, 0], [W / 2, 0, 0], [W / 2, 0, D], [-W / 2, 0, D], [-W / 2 - 6, -10, -6], [W / 2 + 6, -10, -6], [W / 2 + 6, -10, D + 6], [-W / 2 - 6, -10, D + 6]], [IN, -1, FR, FR, FR, FR]);
      var y1 = -10, y2 = -10 - LH, c0 = [[-W / 2 - 6, y1, -6], [W / 2 + 6, y1, -6], [W / 2 + 6, y1, D + 6], [-W / 2 - 6, y1, D + 6]], c1 = [[-W / 2 + IS, y2, IS * 0.6], [W / 2 - IS, y2, IS * 0.6], [W / 2 - IS, y2, D - IS * 0.6], [-W / 2 + IS, y2, D - IS * 0.6]];
      /* each slope split in two facets by a mid ridge: the crown catches the light in bands */
      for (var i = 0; i < 4; i++) { var j = (i + 1) % 4, m0 = [(c0[i][0] + c0[j][0]) / 2, y1, (c0[i][2] + c0[j][2]) / 2], m1 = [(c1[i][0] + c1[j][0]) / 2, y2, (c1[i][2] + c1[j][2]) / 2], mid = [(m0[0] * 0.45 + m1[0] * 0.55), (y1 + y2) / 2 - 4, (m0[2] * 0.45 + m1[2] * 0.55)];
        mid[0] += Math.sign(m0[0]) * 6; mid[2] += (m0[2] - D / 2) * 0.12;
        L.poly([c0[i], m0, mid, c1[i]], { m: CR }); L.poly([m0, c0[j], c1[j], mid], { m: CR }); L.poly([c1[i], mid, c1[j]], { m: CR }); }
      L.poly(c1, { m: CR });
    } };
  };
  MODELS['diamond/B'] = function (open, A) {
    var M = new Mats(), W = 174, D = 106, H = 74;
    var GL = M.add({ ramp: PAL.glass, ink: '#050a1c', emis: glassEmis(true, 0, -H * 0.5, W * 0.3, H * 0.32) }), GS = M.add({ ramp: PAL.glass, ink: '#050a1c', emis: glassEmis(true, 0, -H * 0.5, D * 0.3, H * 0.32) }),
      CR = M.add({ ramp: PAL.ice, ink: '#050a1c', spec: 0.6, hi: '#ffffff', tex: function (c) { var Q = q(c); return (((Q.x * 0.7 - Q.y * 0.5 + Q.z) % 24 + 24) % 24 < 2.5 ? 0.25 : 0); } }),
      FR = M.lit('frost', { spec: 0.5, hi: '#ffffff', ink: '#050a1c', tex: metalTex(0.5) }), IN = M.lit('frost', { ink: '#050a1c' }), KH = M.glow('lure', function () { return 3; }),
      SNOW = M.glow('ice', function (c) { var Q = q(c); return clamp(Math.round(7 - Math.hypot(Q.hx, Q.hz) * 2.6 + (fbm(Q.x / 4, Q.z / 4, 62) - 0.5) * 3), 3, 7); });
    return { mats: M.l, light: SUN, draw: function (w) {
      body(w, boxP(-W / 2, W / 2, -H, 0, -D / 2, D / 2), GL, GS, IN, open, 7, FR);
      box(w, -W / 2 - 4, W / 2 + 4, -10, 0, -D / 2 - 4, D / 2 + 4, [-1, FR, -1, FR, FR, -1]);
      /* ice grown up the front corners */
      spire(w, [-W / 2 + 4, -4, D / 2 - 4], 30, 18, 40, 8, CR); spire(w, [W / 2 - 2, -4, D / 2 - 6], -34, 14, 34, 7, CR); spire(w, [W / 2 + 4, -4, -D / 2 + 20], -48, 0, 28, 6, CR);
      if (open) { mound(w, W, D, H, 18, SNOW); A.mark('focal', [0, -H - 24, 0]); }
      else keyhole(w, D / 2, -H + 24, { fr: FR, kh: KH }, A);
      var L = w.at([0, -H, -D / 2], [['x', open ? 104 : 0]]);
      box(L, -W / 2 - 6, W / 2 + 6, -18, 0, -6, D + 6, [IN, GL, GL, GS, GL, GS]);
      /* a crown of crystal spires bursting out of the lid */
      spire(L, [-8, -16, D * 0.5], -4, 6, 104, 17, CR); spire(L, [-48, -16, D * 0.55], -26, 10, 74, 13, CR); spire(L, [34, -16, D * 0.45], 22, 4, 82, 14, CR);
      spire(L, [64, -16, D * 0.6], 44, 12, 46, 9, CR); spire(L, [-74, -16, D * 0.4], -50, -4, 40, 8, CR); spire(L, [10, -16, D * 0.85], 8, 40, 44, 9, CR);
    } };
  };

  /* RUBY: red lacquer, black iron, a ruby EYE. A: eye set in the lid; B: a tall gabled reliquary whose LOCK is the eye (it opens and looks at you). */
  function rubyMats(M) {
    var IN;
    return { LQ: M.lit('lacquer', { tex: function (c) { var Q = q(c), st = (((Q.x + Q.z) * 0.8 + Q.y * 1.4) % 90 + 90) % 90; return (fbm((Q.x + Q.z) / 30, Q.y / 30, 71) - 0.5) * 0.1 + (st < 7 ? 0.22 : st < 10 ? 0.1 : 0) - 0.1; }, ink: '#0a0205' }),
      BI: M.lit('blackIron', { tex: metalTex(0.8), spec: 0.1, hi: '#b4a2bc', ink: '#020103' }), IN2: (IN = M.inner()),
      BALL: M.glow('ruby', function (c) { var Q = q(c); return clamp(Math.round(5.4 - Math.hypot(Q.hx, Q.hy) * 3.6 + (fbm(Q.hx * 7, Q.hy * 7, 72) - 0.5) * 2), 1, 6); }),
      IRIS: M.glow('sunIris', function (c) { var Q = q(c), rr = Math.hypot(Q.hx, Q.hy) / 0.6, a = Math.atan2(Q.hy, Q.hx); return clamp(Math.round(4.8 - rr * 3.2 + (fbm(a * 5, rr * 3, 73) - 0.5) * 2), 0, 5); }),
      PU: M.add({ ramp: ['#100003'], ink: '#000000', noInk: true, glow: true, emis: function () { return 0; } }),
      VEL: M.glow('velvet', function (c) { var Q = q(c); return clamp(Math.round(5 - Math.hypot(Q.hx, Q.hz) * 2.4 + (fbm(Q.x / 5, Q.z / 5, 74) - 0.5) * 2.5), 1, 5); }), IN2: IN };
  }
  MODELS['ruby/A'] = function (open, A) {
    var M = new Mats(), m = rubyMats(M), W = 176, D = 104, H = 78, LH = 42;
    return { mats: M.l, light: SUN, draw: function (w) {
      body(w, boxP(-W / 2, W / 2, -H, 0, -D / 2, D / 2), m.LQ, m.LQ, m.IN2, open, 6, m.BI);
      box(w, -W / 2 - 5, W / 2 + 5, -12, 0, -D / 2 - 5, D / 2 + 5, [-1, m.BI, -1, m.BI, m.BI, -1]);
      [-1, 1].forEach(function (s) { var bx = s * W * 0.36; box(w, bx - 9, bx + 9, -H, -12, D / 2, D / 2 + 3, m.BI); for (var k = 0; k < 3; k++) w.ell([bx, -H + 12 + k * 20, D / 2 + 3], [2.6, 2.6, 2.4], { m: m.BI }); });
      [[W / 2, -D / 2 + 9], [W / 2, D / 2 - 9]].forEach(function (e) { box(w, e[0], e[0] + 3, -H, -12, e[1] - 9, e[1] + 9, m.BI); });
      box(w, -14, 14, -H, -H + 26, D / 2, D / 2 + 3, m.BI);   // the lock plate
      if (open) { mound(w, W, D, H, 20, m.VEL); A.mark('focal', [0, -H - 26, 0]); }
      var L = w.at([0, -H, -D / 2], [['x', open ? 108 : 0]]);
      barrel(L, -W / 2, W / 2, D, LH, 7, m.LQ, m.LQ, m.IN2);
      [-1, 1].forEach(function (s) { var bx = s * W * 0.36; barrel(L, bx - 9, bx + 9, D, LH, 7, m.BI, m.BI, -1, 3); });
      box(L, -W / 2 - 3, W / 2 + 3, -6, 1, -3, D + 3, [-1, m.BI, m.BI, m.BI, m.BI, m.BI]);
      if (!open) { var b = barrelAt(D, LH, 0.75, 2), E = L.at(b.p, [['x', b.tilt]]);   // the ruby eye, set in the lid's front slope, CLOSED: a glowing slit
        eye(E, 29, -0.06, 0.2, { ball: m.BALL, iris: m.IRIS, pupil: m.PU, lid: m.BI, ring: m.BI });
        [-1, 1].forEach(function (s) { for (var k = 0; k < 3; k++) { var a = (s > 0 ? 0 : Math.PI) + (k - 1) * 0.5 * s; E.tube(function (t) { return [Math.cos(a) * (36 + t * 14), Math.sin(a) * (29 + t * 10) - 2, -2 + t * 2]; }, function (t) { return Math.max(0.8, 4.2 * (1 - t)); }, { m: m.BI, capped: true }); } });
        A.mark('focal', F.ap(F.then(F.I(), [0, -H, -D / 2], []), b.p)); }
    } };
  };
  MODELS['ruby/B'] = function (open, A) {
    var M = new Mats(), m = rubyMats(M), W = 150, D = 96, H = 100, LH = 52;
    return { mats: M.l, light: SUN, draw: function (w) {
      body(w, boxP(-W / 2, W / 2, -H, 0, -D / 2, D / 2), m.LQ, m.LQ, m.IN2, open, 6, m.BI);
      box(w, -W / 2 - 6, W / 2 + 6, -14, 0, -D / 2 - 6, D / 2 + 6, [-1, m.BI, -1, m.BI, m.BI, -1]);
      /* black iron corner posts that end in spikes above the seam */
      [[-W / 2, D / 2], [W / 2, D / 2], [W / 2, -D / 2]].forEach(function (e) { box(w, e[0] - 7, e[0] + 7, -H, -14, e[1] - 7, e[1] + 7, m.BI);
        w.tube(function (t) { return [e[0] + Math.sign(e[0]) * t * 6, -H - t * 30, e[1] + Math.sign(e[1]) * t * 4]; }, function (t) { return Math.max(0.8, 6.5 * (1 - t)); }, { m: m.BI, capped: true }); });
      w.tube(function (t) { return [-W / 2 - t * 6, -H - t * 30, D / 2 + t * 4]; }, function (t) { return Math.max(0.8, 6.5 * (1 - t)); }, { m: m.BI, capped: true });
      [-1, 1].forEach(function (s) { for (var k = 0; k < 4; k++) w.ell([s * (W / 2 - 13), -H + 16 + k * 20, D / 2 + 1], [2.4, 2.4, 2], { m: m.BI }); });
      /* THE EYE IS THE LOCK (brief 099a: 1.6x the radius = 2.5x the area, half-open even when closed so the glowing iris shows at fight size) */
      var E = w.at([0, -H + 50, D / 2 + 4], []);
      eye(E, 44, open ? -0.66 : -0.34, open ? 0.7 : 0.42, { ball: m.BALL, iris: m.IRIS, pupil: m.PU, lid: m.BI, ring: m.BI });
      A.mark('focal', [0, -H + 50, D / 2 + 30]);
      if (open) mound(w, W, D, H, 22, m.VEL);
      var L = w.at([0, -H, -D / 2], [['x', open ? 104 : 0]]);
      /* gable roof (ridge along x) with an iron crest */
      hexa(L, [[-W / 2 - 5, 0, -5], [W / 2 + 5, 0, -5], [W / 2 + 5, 0, D + 5], [-W / 2 - 5, 0, D + 5], [-W / 2 - 5, -LH, D / 2], [W / 2 + 5, -LH, D / 2], [W / 2 + 5, -LH, D / 2], [-W / 2 - 5, -LH, D / 2]], [m.IN2, -1, m.LQ, m.LQ, m.LQ, m.LQ]);
      L.tube(function (t) { return [lerp(-W / 2 - 8, W / 2 + 8, t), -LH - 2, D / 2]; }, function () { return 4; }, { m: m.BI });
      for (var k = 0; k < 5; k++) { var x = lerp(-W / 2 + 10, W / 2 - 10, k / 4); L.tube(function (t) { return [x, -LH - 4 - t * (k % 2 ? 14 : 22), D / 2]; }, function (t) { return Math.max(0.7, 3.4 * (1 - t)); }, { m: m.BI, capped: true }); }
      [-1, 1].forEach(function (s) { var bx = s * W * 0.3; L.poly([[bx - 7, -1, D + 6], [bx + 7, -1, D + 6], [bx + 7, -LH - 1, D / 2 + 2], [bx - 7, -LH - 1, D / 2 + 2]], { m: m.BI }); });
      L.poly([[-30, 0, D + 6], [30, 0, D + 6], [36, 12, D + 7], [0, 18, D + 7], [-36, 12, D + 7]], { m: m.BI });   // the upper eyelid plate (the lid's brow over the eye)
    } };
  };

  /* DEEP-SEA "Abyss chest": barnacled, kelp-draped, cyan veins; a lantern-fish LURE on a fleshy stalk lights it (the Maw's one story light). */
  function abyssMats(M, small) {
    /* brief 099a: at fight size (small) FEWER, THICKER veins (a bigger noise scale, a wider band) so they survive the downscale as lines, not speckle */
    var veins = small ? function (c) { var Q = q(c), a = Q.x + Q.z * 0.9, b = Q.y, n = Math.abs(fbm(a / 70, b / 70, 81) - 0.5); return n < 0.045 ? (n < 0.012 ? 103 : 102) : -1; }
      : function (c) { var Q = q(c), a = Q.x + Q.z * 0.9, b = Q.y, n = Math.abs(fbm(a / 26, b / 26, 81) - 0.5); return n < 0.018 ? (n < 0.008 ? 103 : 102) : -1; };
    return { AB: M.add({ ramp: PAL.abyss, emisRamp: PAL.vein, ink: '#010306', emis: veins, tex: function (c) { var Q = q(c); return (fbm((Q.x + Q.z) / 7, Q.y / 7, 82) - 0.5) * 0.3 + (fbm((Q.x + Q.z) / 2.5, Q.y / 2.5, 83) > 0.74 ? -0.16 : 0); } }),
      AI: M.lit('abyssIron', { tex: metalTex(1.2), spec: 0.2, hi: '#9ae0d0', ink: '#010306' }),
      BU: M.add({ ramp: PAL.barnacle, ink: '#010306', tex: K.parts.bumpTex }),
      KE: M.lit('kelp', { ink: '#010301', tex: function (c) { return (fbm(c.u / 4, c.v * 2, 84) - 0.5) * 0.3; } }),
      IN: M.inner(), VE: PAL.vein,
      LU: M.glow('lure', function (c) { var Q = q(c); return clamp(Math.round(4.6 - Math.hypot(Q.hx, Q.hy) * 3.2), 0, 4); }),
      ST: M.lit('abyss', { ink: '#010306', tex: function (c) { return ((c.u / 5) % 1 < 0.2 ? -0.1 : 0); } }),
      PE: M.glow('pearl', function (c) { var Q = q(c); return clamp(Math.round(5 - Math.hypot(Q.hx, Q.hz) * 2.2 + (fbm(Q.x / 4, Q.z / 4, 85) - 0.5) * 2.4), 1, 5); }) };
  }
  /* veins in the body material: the abyss ramp gets 4 vein colours appended at the top (emis indices 9..12 -> remap) */
  function fixVeins() {}
  function barnacles(w, list, m) { list.forEach(function (b, i) { var n0 = b[3], nl = Math.hypot(n0[0], n0[1], n0[2]), n = [n0[0] / nl, n0[1] / nl, n0[2] / nl], R2 = K.onSurface(n); w.ell([b[0] + n[0] * 1.2, b[1] + n[1] * 1.2, b[2] + n[2] * 1.2], [b[4] || 4.5, (b[4] || 4.5) * 0.85, b[4] || 4.5], { m: m, R: R2 }); }); }
  function kelp(w, x0, y0, z0, len, seed, m, r) { w.tube(function (t) { return [x0 + Math.sin(t * 7 + seed) * 5 + t * seed * 2, y0 + t * len, z0 + 2 + Math.sin(t * 3 + seed) * 2]; }, function (t) { return Math.max(1, (r || 3.6) * (1 - t * 0.6) * (0.8 + 0.3 * Math.sin(t * 13 + seed))); }, { m: m, dzk: 0.45 }); }
  function stalk(w, a, b, c, m) { w.tube(function (t) { var u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1], u * u * a[2] + 2 * u * t * b[2] + t * t * c[2]]; }, function (t) { return lerp(7.5, 2.6, t); }, { m: m }); }
  function lightAt(p, power) { var P2 = F.ap(cam(), p); return { pointLight: [P2[0], P2[1], P2[2] + 30, power], amb: 0.07, wrap: 0.2, shadowLen: 26, inkThr: 5, outline: false }; }
  MODELS['deepsea/A'] = function (open, A) {
    var M = new Mats(), m = abyssMats(M, A.small), W = 180, D = 106, H = 72, LH = 36; fixVeins(M);
    var bulb = [-W * 0.3, -H - LH - 64, D * 0.3];
    return { mats: M.l, light: lightAt(bulb, 150), draw: function (w) {
      body(w, boxP(-W / 2, W / 2, -H, 0, -D / 2, D / 2), m.AB, m.AB, m.IN, open, 6, m.AI);
      box(w, -W / 2 - 4, W / 2 + 4, -10, 0, -D / 2 - 4, D / 2 + 4, [-1, m.AI, -1, m.AI, m.AI, -1]);
      [-1, 1].forEach(function (s) { var bx = s * W * 0.32; box(w, bx - 8, bx + 8, -H, -10, D / 2, D / 2 + 3, m.AI); });
      barnacles(w, [[W / 2 - 12, -18, D / 2 + 3, [0, 0, 1], 6], [W / 2 - 24, -12, D / 2 + 3, [0, 0, 1], 4], [W / 2 - 6, -34, D / 2 + 3, [0, 0, 1], 5], [-W / 2 + 14, -16, D / 2 + 3, [0, 0, 1], 5], [-W / 2 + 26, -24, D / 2 + 3, [0, 0, 1], 3.5],
        [W / 2 + 3, -20, 20, [1, 0, 0], 6], [W / 2 + 3, -34, 6, [1, 0, 0], 4.5], [W / 2 + 3, -14, -10, [1, 0, 0], 5], [W / 2 + 3, -40, -26, [1, 0, 0], 4], [12, -24, D / 2 + 3, [0, 0, 1], 3.5]], m.BU);
      /* the stalk grows from behind the back-left corner, over the chest; the lure hangs at the upper left, lighting it */
      stalk(w, [-W * 0.2, -H + 4, -D / 2 - 6], [-W * 0.62, bulb[1] - 70, -D * 0.2], [bulb[0], bulb[1] - 10, bulb[2]], m.ST);
      w.ell(bulb, [11, 11, 11], { m: m.LU }); A.mark('lure', bulb);
      if (open) { mound(w, W, D, H, 16, m.PE); [[-30, -8], [0, 10], [28, -6], [-8, -16], [44, 8]].forEach(function (p, i) { w.ell([p[0], -H - 10 - (i % 2) * 5, p[1]], [7, 7, 7], { m: m.PE }); }); A.mark('focal', [0, -H - 24, 0]); }
      var L = w.at([0, -H, -D / 2], [['x', open ? 104 : 0]]);
      barrel(L, -W / 2, W / 2, D, LH, 6, m.AB, m.AB, m.IN);
      [-1, 1].forEach(function (s) { var bx = s * W * 0.32; barrel(L, bx - 8, bx + 8, D, LH, 6, m.AI, m.AI, -1, 2.5); });
      var bl = []; for (var k = 0; k < 9; k++) { var ph = 0.3 + hash(k, 3, 91) * 1.6, x = lerp(-W / 2 + 10, W / 2 - 10, hash(k, 4, 92)), b = barrelAt(D, LH, ph, 0.5), n = [0, Math.cos(b.tilt * Math.PI / 180) * 0 - Math.sin(b.tilt * Math.PI / 180), Math.cos(b.tilt * Math.PI / 180)]; bl.push([x, b.p[1], b.p[2], n, 3.5 + hash(k, 5, 93) * 3]); }
      barnacles(L, bl, m.BU);
      /* kelp draped over the lid's front edge, hanging down the front */
      if (!open) [[-62, 1.2, 56], [-40, 2.6, 44], [24, 0.5, 52], [50, 3.4, 40], [70, 1.9, 28]].forEach(function (k) { kelp(L, k[0], -LH * 0.4, D - 2, k[2] + LH * 0.4 + 10, k[1], m.KE, 3.8); });
      if (!open) [[-62, 1.2], [24, 0.5], [50, 3.4]].forEach(function (k) { L.tube(function (t) { var b = barrelAt(D, LH, lerp(1.6, 0.2, t), 1.5); return [k[0] + Math.sin(t * 5 + k[1]) * 4, b.p[1], b.p[2]]; }, function () { return 3; }, { m: m.KE, dzk: 0.45 }); });
    } };
  };
  /* DEEP-SEA B: a GIANT CLAM chest: two ribbed, scalloped valves, barnacle-crusted, kelp-hung, the lure rising from the hinge. Opens like a clam (pearls inside). */
  MODELS['deepsea/B'] = function (open, A) {
    var M = new Mats(), m = abyssMats(M, A.small);
    var RX = 100, RZ = 70, HB = 48, HT = 46, AJAR = open ? 64 : 5;
    var veins = A.small ? function (Q) { var n = Math.abs(fbm(Q.x / 64, (Q.z + Q.y) / 64, 88) - 0.5); return n < 0.042 ? (n < 0.011 ? 103 : 102) : -1; }
      : function (Q) { var n = Math.abs(fbm(Q.x / 24, (Q.z + Q.y) / 24, 88) - 0.5); return n < 0.016 ? (n < 0.007 ? 103 : 102) : -1; };
    var shellTex = function (hz) { return function (c) { var Q = q(c), a = Math.atan2(Q.x, Q.z - hz), d = Math.hypot(Q.x, Q.z - hz, Q.y * 0.6), rib = Math.cos(a * 17);
      return rib * 0.2 + (rib < -0.7 ? -0.16 : 0) + ((d / 13) % 1 < 0.1 ? -0.12 : 0) + (fbm(Q.x / 6, Q.z / 6 + Q.y / 6, 86) - 0.5) * 0.18; }; };
    var LOW = M.add({ ramp: PAL.shell, emisRamp: PAL.vein, ink: '#010306', spec: 0.12, hi: '#9ae0d0', tex: shellTex(-RZ), emis: function (c) { return veins(q(c)); } }),
      UP = M.add({ ramp: PAL.shell, emisRamp: PAL.vein, ink: '#010306', spec: 0.12, hi: '#9ae0d0', tex: shellTex(0), emis: function (c) { return veins(q(c)); } }),
      MOUTH = M.glow('pearl', function (c) { var Q = q(c), d = Math.hypot(Q.x / RX, (Q.z - (Q.z > 20 ? 0 : 0)) / RZ); return open ? clamp(Math.round(3.8 - d * 2.4 + (fbm(Q.x / 9, Q.z / 9, 87) - 0.5) * 2), 0, 4) : 1; });
    var wave = function (h) { var a = Math.atan2(h[0], h[2]); return 0.13 * Math.abs(Math.sin(a * 8)); };
    var bulb = [-RX * 0.46, -HB - HT - 66, RZ * 0.3];
    function rim(y, kx, kz, zc) { var a = []; for (var i = 0; i < 40; i++) { var t = i / 40 * Math.PI * 2; a.push([Math.sin(t) * RX * kx, y, zc + Math.cos(t) * RZ * kz]); } return a; }
    return { mats: M.l, light: lightAt(bulb, 165), draw: function (w) {
      /* lower valve: a ribbed bowl on its belly, scalloped lip */
      w.ell([0, -HB, 0], [RX, HB, RZ], { m: LOW, clip: function (h) { return h[1] < -wave(h); } });
      w.poly(rim(-HB + 2, 0.97, 0.97, 0), { m: MOUTH });   // the mouth: dim teal when ajar, the glowing nacre when open
      barnacles(w, [[RX * 0.6, -HB * 0.55, RZ * 0.62, [0.6, 0.15, 0.78], 6.5], [RX * 0.3, -HB * 0.35, RZ * 0.86, [0.3, 0.3, 0.9], 5], [RX * 0.86, -HB * 0.72, RZ * 0.25, [0.95, -0.05, 0.3], 5.5], [-RX * 0.42, -HB * 0.4, RZ * 0.82, [-0.4, 0.25, 0.88], 4.5], [RX * 0.1, -HB * 0.22, RZ * 0.95, [0.1, 0.5, 0.86], 4]], m.BU);
      if (open) { w.ell([6, -HB - 4, 4], [20, 18, 20], { m: m.PE }); [[-40, -8], [-22, 22], [36, 18], [44, -14]].forEach(function (p) { w.ell([p[0], -HB - 3, p[1]], [7, 7, 7], { m: m.PE }); }); A.mark('focal', [6, -HB - 22, 4]); }
      else [[-56, 0.6, 22], [-26, 2.1, 30], [18, 1.3, 26], [54, 2.9, 18]].forEach(function (k) { var z = RZ * Math.sqrt(Math.max(0, 1 - (k[0] / RX) * (k[0] / RX))) + 1; kelp(w, k[0], -HB - 4, z, k[2], k[1], m.KE, 3.6); });
      /* the stalk rises from behind the hinge and hangs the lure over the upper left */
      stalk(w, [RX * 0.05, -HB - 10, -RZ + 4], [-RX * 0.55, bulb[1] - 70, -RZ * 0.3], [bulb[0], bulb[1] - 10, bulb[2]], m.ST);
      w.ell(bulb, [11, 11, 11], { m: m.LU }); A.mark('lure', bulb);
      /* upper valve on its hinge at the back, a little AJAR (the mouth shows) */
      var L = w.at([0, -HB, -RZ], [['x', AJAR]]);
      L.ell([0, 0, RZ], [RX + 2, HT, RZ + 2], { m: UP, clip: function (h) { return h[1] > wave(h); } });
      if (open) L.poly(rim(1, 0.96, 0.96, RZ), { m: MOUTH });
      var bl = []; for (var k = 0; k < 11; k++) { var a = hash(k, 7, 94) * Math.PI * 1.3 - 0.65, el = 0.3 + hash(k, 8, 95) * 0.55, n = [Math.sin(a) * Math.cos(el), -Math.sin(el), Math.cos(a) * Math.cos(el)]; bl.push([n[0] * (RX + 2), n[1] * HT, RZ + n[2] * (RZ + 2), n, 3.5 + hash(k, 9, 96) * 3.5]); }
      barnacles(L, bl, m.BU);
    } };
  };

  /* LIGHTNING (brief 099a): the chest THUNDER turns a chest into. Storm-glass walls set INTO a dark blue-iron frame (posts, rails: the glass sits 3 px
     back, so the frame has thickness), a glass barrel lid with iron bands, a storm-orb lock, two lightning rods. The glass is emissive: reflection
     streaks (light top-left) + a violet core of light inside. The trapped bolt, the ring, the arcs are drawn LIVE by thunder.js inside the glass anchors. */
  function stormEmis(cx, cy, rx, ry) { return function (c) { var Q = q(c), side = Math.abs(c.nx) > Math.abs(c.nz) * 1.4, a = side ? Q.z : Q.x, b = Q.y;
    var base = clamp(c.lum, 0, 1.1) * 2.2 + 0.4, st = (((a * 0.9 - b) % 56) + 56) % 56, streak = st < 5 ? 2.8 : st < 8 ? 1.1 : 0, glint = (((a * 0.9 - b + 28) % 56) + 56) % 56 < 1.6 ? 1.8 : 0;
    var e = Math.hypot((a - (side ? 0 : cx)) / rx, (b - cy) / ry) + (fbm(a / 9, b / 9, 64) - 0.5) * 0.5, core = e < 1 ? (1 - e) * 3.2 : 0;
    return clamp(Math.round(base + streak + glint + core), 0, 9); }; }
  MODELS['lightning/A'] = function (open, A) {
    var M = new Mats(), W = 172, D = 104, H = 84, LH = 40, P = 5;
    var GL = M.add({ ramp: PAL.storm, ink: '#04030c', emis: stormEmis(0, -H * 0.5, W * 0.36, H * 0.46) }), GS = M.add({ ramp: PAL.storm, ink: '#04030c', emis: stormEmis(0, -H * 0.5, D * 0.42, H * 0.46) }),
      GLID = M.add({ ramp: PAL.storm, ink: '#04030c', emis: stormEmis(0, -LH * 0.55, W * 0.4, LH * 0.9) }),
      FR = M.lit('stormIron', { tex: metalTex(0.9), spec: 0.35, hi: '#c8d4ff', ink: '#04030c' }), IN = M.lit('stormIron', { ink: '#04030c' }),
      CORE = M.glow('bolt', function (c) { var Q = q(c); return clamp(Math.round(4.6 - Math.hypot(Q.hx, Q.hy) * 3.2), 0, 4); });
    var gz = D / 2 - 3, gx = W / 2 - 3;
    return { mats: M.l, light: SUN, draw: function (w) {
      body(w, boxP(-gx, gx, -H, 0, -gz, gz), GL, GS, IN, open, 6, FR);
      /* the frame: four corner posts, a base rail, a top rail (all proud of the glass) */
      [[-W / 2, D / 2], [W / 2, D / 2], [W / 2, -D / 2], [-W / 2, -D / 2]].forEach(function (e) { box(w, e[0] - P, e[0] + P, -H, 0, e[1] - P, e[1] + P, FR);
        [-H + 18, -24].forEach(function (y) { if (e[1] > 0) w.ell([e[0], y, e[1] + P], [2.6, 2.6, 2], { m: FR }); }); });
      box(w, -W / 2 - 6, W / 2 + 6, -13, 0, -D / 2 - 6, D / 2 + 6, [-1, FR, -1, FR, FR, -1]);
      box(w, -W / 2 - 4, W / 2 + 4, -H, -H + 8, -D / 2 - 4, D / 2 + 4, [-1, FR, -1, FR, FR, -1]);
      for (var k = 0; k < 7; k++) w.ell([lerp(-W / 2 + 14, W / 2 - 14, k / 6), -6.5, D / 2 + 6], [2.2, 2.2, 1.6], { m: FR });
      /* glass anchors (world, chest-local): the front pane and the right pane between the frame members */
      A.mark('gf0', [-W / 2 + P, -H + 8, gz]); A.mark('gf1', [W / 2 - P, -H + 8, gz]); A.mark('gf2', [W / 2 - P, -13, gz]); A.mark('gf3', [-W / 2 + P, -13, gz]);
      A.mark('gs0', [gx, -H + 8, D / 2 - P]); A.mark('gs1', [gx, -H + 8, -D / 2 + P]); A.mark('gs2', [gx, -13, -D / 2 + P]); A.mark('gs3', [gx, -13, D / 2 - P]);
      A.mark('core', [0, -H * 0.5, gz]);
      if (open) { mound(w, W, D, H, 16, CORE); A.mark('focal', [0, -H - 24, 0]); }
      var L = w.at([0, -H, -D / 2], [['x', open ? 104 : 0]]), lw = function (p) { return [p[0], p[1] - H, p[2] - D / 2]; };
      barrel(L, -W / 2, W / 2, D, LH, 7, GLID, FR, IN);
      [-1, 0, 1].forEach(function (s) { var bx = s * W * 0.34; barrel(L, bx - 6, bx + 6, D, LH, 7, FR, FR, -1, 2.5); });
      box(L, -W / 2 - 4, W / 2 + 4, -6, 1, -4, D + 4, [-1, FR, FR, FR, FR, FR]);
      if (!open) {
        /* the lock: an iron plate on the lid's front slope holding a storm orb */
        var b = barrelAt(D, LH, 0.42, 2.5), E = L.at(b.p, [['x', b.tilt]]);
        E.poly([[-15, -13, 0], [15, -13, 0], [15, 5, 0], [0, 17, 0], [-15, 5, 0]], { m: FR });
        E.ell([0, -2, 1], [7, 7, 4], { m: CORE }); A.mark('lock', lw([0, b.p[1], b.p[2] + 4]));
        /* two lightning rods on the lid ridge, orb tips */
        [-1, 1].forEach(function (s) { var x = s * (W / 2 - 24), top = barrelAt(D, LH, Math.PI / 2, 0).p;
          L.tube(function (t) { return [x, top[1] + 2 - t * 30, top[2]]; }, function (t) { return lerp(3.4, 2.2, t); }, { m: FR });
          L.ell([x, top[1] - 4, top[2]], [6, 3, 6], { m: FR });
          L.ell([x, top[1] - 34, top[2]], [5.5, 5.5, 5.5], { m: CORE }); A.mark(s < 0 ? 'rodL' : 'rodR', lw([x, top[1] - 34, top[2]])); });
      }
    } };
  };

  /* ================= THE GAME'S STYLE (lead's correction, brief 099a): every chest as PIXEL ART at art resolution =================
     Side view (front face + a thin strip of lid), flat blocks (3 tones per material + one highlight), light from the top left, a 1-art-px dark outline,
     no dither, no noise. Native canvas 60 x 64, the floor point under the chest's centre at (30, 60); the body sits on y 59. draw() blits it at a WHOLE
     multiple: 1 on the 640 x 360 art canvas at fight size (= 2 screen px per art px), larger multiples when grown. Same silhouette ideas as the sculpts. */
  var NW = 60, NH = 64, FX = 30, FY = 60, REF = 36;   // REF: the native width that scale 1 / 6 maps to (scale 1 = 6x = about 220 px, as before)
  var C = {
    oak: { d: '#4a2c18', m: '#7a4a28', l: '#a46a3a', h: '#d4a066' }, iron: { d: '#262830', m: '#4a4e58', l: '#7c828c', h: '#b4b8c0' },
    rope: { d: '#6a4a1e', m: '#b08848', l: '#e0c488' }, walnut: { d: '#2a150c', m: '#4e2a16', l: '#70401f', h: '#94582e' },
    gold: { d: '#a05a08', m: '#eca422', l: '#ffcc3a', h: '#fff4b0' }, glass: { d: '#1c3c94', m: '#3a7ad6', l: '#8cc2f8', h: '#eaf7ff' },
    frost: { d: '#4a6490', m: '#94b2d6', l: '#c8dcf2', h: '#f2faff' }, ice: { d: '#2a50a0', m: '#6aa2ea', l: '#a8d2fc', h: '#ffffff' },
    lac: { d: '#5a0814', m: '#a01a26', l: '#d83a3a', h: '#ff8068' }, biron: { d: '#0c0a10', m: '#2a2430', l: '#4c4254', h: '#7a6e84' },
    abyss: { d: '#0a1820', m: '#163a42', l: '#22584f', h: '#2e7666' }, airon: { d: '#0c1416', m: '#22343a', l: '#365058', h: '#5a7c80' },
    barn: { d: '#3a443e', m: '#727e6c', l: '#a0aa90' }, kelp: { d: '#163012', m: '#2e5a1e', l: '#4a8a2c' },
    shell: { d: '#0e1820', m: '#1e3440', l: '#2e4e54', h: '#4a7468' },
    stI: { d: '#141626', m: '#2a3048', l: '#4e5874', h: '#8e9cba' }, stG: { d: '#1a1250', m: '#2e2286', l: '#4a3ab8', h: '#9a8cf0' },
    inside: '#1a0f0a', velvet: { d: '#6a0412', m: '#bc0c20', l: '#ff5a48' }, pearl: { d: '#2a8a8e', m: '#8ae6dc', l: '#e8fffa' }, snow: { d: '#9cc8fa', m: '#dcefff', l: '#ffffff' },
    vein: '#2ad8e4', veinHi: '#aefff8', lure: '#86f2e0'
  };
  function Pn(c) { this.c = c; }
  Pn.prototype.r = function (x, y, w, h, col) { if (w <= 0 || h <= 0) return; this.c.fillStyle = col; this.c.fillRect(x, y, w, h); };
  Pn.prototype.p = function (x, y, col) { this.r(x, y, 1, 1, col); };
  /* a flat block lit from the top left: mid fill, light top row + left column, dark right column + bottom row */
  Pn.prototype.blk = function (x, y, w, h, P, topH) { this.r(x, y, w, h, P.m); this.r(x, y, w, 1, topH ? P.h : P.l); this.r(x, y + 1, 1, h - 1, P.l); this.r(x + w - 1, y + 1, 1, h - 1, P.d); this.r(x, y + h - 1, w, 1, P.d); };
  /* a lid with trimmed top corners: rows (from the top) cut by trim[i] px on each side */
  Pn.prototype.lid = function (x, y, w, h, P, trim) { for (var j = 0; j < h; j++) { var t = trim[j] || 0, col = j < 2 ? P.h : j < Math.ceil(h * 0.45) ? P.l : j === h - 1 ? P.d : P.m; this.r(x + t, y + j, w - 2 * t, 1, col); if (j >= 2 && j < h - 1) { this.p(x + t, y + j, P.l); this.p(x + w - 1 - t, y + j, P.d); } } };
  Pn.prototype.ext = function (x, y, w, trim, j) { var t = trim[j] || 0; return [x + t, x + w - 1 - t]; };
  /* a vertical strap / band from y0 to y1 that follows a lid trim (top part) */
  Pn.prototype.strap = function (x, w, y0, y1, P, lx, lw, trim) { for (var y = y0; y <= y1; y++) { var a = x, b = x + w - 1; if (trim && y - y0 < trim.length) { var e = this.ext(lx, y0, lw, trim, y - y0); a = Math.max(a, e[0]); b = Math.min(b, e[1]); } if (b < a) continue;
    this.r(a, y, b - a + 1, 1, P.m); this.p(a, y, P.l); if (b > a) this.p(b, y, P.d); } };
  Pn.prototype.line = function (pts, col, w) { w = w || 1; for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) || 1; for (var k = 0; k <= n; k++) this.r(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), w, w, col); } };
  Pn.prototype.coin = function (x, y, G) { this.r(x, y, 3, 2, G.m); this.p(x, y, G.h); this.p(x + 2, y + 1, G.d); };
  /* an open lid: its underside standing up behind the body (darker), then the dark inside band at the body top */
  Pn.prototype.openLid = function (x, y, w, h, P, inner) { this.r(x + 1, y, w - 2, 1, P.l); this.r(x, y + 1, w, h - 1, P.d); this.r(x + 2, y + 2, w - 4, h - 3, inner); };
  function mound(pn, x0, w, yb, hgt, T, seed) { for (var j = 0; j < hgt; j++) { var half = Math.round((w / 2) * Math.sqrt(1 - Math.pow(j / hgt, 2))), cx = x0 + w / 2; pn.r(Math.round(cx - half), yb - j, half * 2, 1, j === hgt - 1 ? T.l : T.m); }
    for (var i = 0; i < 7; i++) { var u = hash(i, seed, 5), v = hash(i, seed, 6); pn.p(Math.round(x0 + 3 + u * (w - 6)), Math.round(yb - v * (hgt - 1)), T.l); } }

  var PIX = {};
  PIX['regular/A'] = function (pn, open, A) {
    var O = C.oak, I = C.iron, x = 12, w = 36, bt = 44, lt = 35, tr = [2, 1];
    if (open) { pn.openLid(x, lt - 8, w, 12, O, C.inside); pn.strap(x + 5, 3, lt - 7, lt + 3, I); pn.strap(x + w - 8, 3, lt - 7, lt + 3, I); pn.r(x + 1, bt - 2, w - 2, 2, C.inside); for (var i = 0; i < 9; i++) pn.coin(x + 4 + (i * 7) % 27, bt - 3 - (i % 3), C.gold); A.mark('focal', 30, bt - 4); }
    else { pn.lid(x, lt, w, 9, O, tr); pn.r(x, lt + 4, w, 1, O.d); }
    pn.blk(x, bt, w, 16, O); pn.r(x + 1, bt + 5, w - 2, 1, O.d); pn.r(x + 1, bt + 10, w - 2, 1, O.d);
    pn.strap(x + 5, 3, open ? bt : lt, 59, I, x, w, open ? null : tr); pn.strap(x + w - 8, 3, open ? bt : lt, 59, I, x, w, open ? null : tr);
    [bt + 3, bt + 12].forEach(function (y) { pn.p(x + 6, y, I.h); pn.p(x + w - 7, y, I.h); });
    if (!open) { pn.blk(28, bt - 3, 5, 6, I); pn.r(30, bt, 1, 2, '#0c0705'); }
    pn.line([[x + 23, bt + 3], [x + 28, bt + 8]], '#ecebe4'); pn.line([[x + 28, bt + 3], [x + 23, bt + 8]], '#ecebe4');   // the chalk X
    pn.r(x - 3, bt + 4, 3, 1, C.rope.m); pn.r(x - 3, bt + 5, 1, 3, C.rope.m); pn.r(x - 3, bt + 8, 3, 1, C.rope.d); pn.r(x + w, bt + 4, 3, 1, C.rope.m); pn.r(x + w + 2, bt + 5, 1, 3, C.rope.d); pn.r(x + w, bt + 8, 3, 1, C.rope.d);
  };
  PIX['regular/B'] = function (pn, open, A) {
    var O = C.oak, R0 = C.rope, bt = 41;
    if (open) { pn.openLid(14, bt - 12, 32, 10, O, C.inside); for (var i = 0; i < 8; i++) pn.coin(17 + (i * 5) % 25, bt - 2 - (i % 2), C.gold); A.mark('focal', 30, bt - 3); }
    for (var y = bt; y <= 59; y++) { var u = (y - bt) / (59 - bt), half = Math.round(15 + u * 3); pn.r(30 - half, y, half * 2, 1, (y - bt) % 6 === 5 ? O.d : O.m); pn.p(30 - half, y, O.l); pn.p(30 + half - 1, y, O.d); }
    pn.r(11, 57, 38, 3, O.d); pn.r(12, 57, 36, 1, O.l);   // the skid
    if (!open) { pn.blk(13, bt - 5, 34, 5, O, true); }
    [21, 37].forEach(function (x) { pn.r(x, open ? bt : bt - 5, 2, 60 - (open ? bt : bt - 5) - 3, R0.m); for (var yy = (open ? bt : bt - 5); yy < 57; yy += 3) pn.p(x, yy, R0.d); pn.p(x + 1, bt - 5, R0.l); });
    pn.r(8, bt + 6, 4, 1, R0.m); pn.r(8, bt + 7, 1, 3, R0.m); pn.r(8, bt + 10, 4, 1, R0.d); pn.r(48, bt + 6, 4, 1, R0.m); pn.r(51, bt + 7, 1, 3, R0.d); pn.r(48, bt + 10, 4, 1, R0.d);
  };
  PIX['gold/A'] = function (pn, open, A) {
    var Wd = C.walnut, G = C.gold, x = 13, w = 34, bt = 38;
    if (open) { pn.openLid(x - 1, bt - 13, w + 2, 12, Wd, C.inside); mound(pn, x + 2, w - 4, bt - 1, 6, G, 3); A.mark('focal', 30, bt - 5); }
    else { for (var j = 0; j < 9; j++) { var t = Math.round(j < 9 ? (8 - j) * 1.2 : 0); pn.r(x - 1 + t, bt - 9 + j, w + 2 - 2 * t, 1, j < 2 ? Wd.h : j < 5 ? Wd.l : Wd.m); } pn.blk(27, bt - 12, 6, 3, G, true); A.mark('focal', 30, bt + 8); }
    pn.blk(x, bt, w, 22, Wd); [bt + 6, bt + 12, bt + 18].forEach(function (y) { pn.r(x + 1, y, w - 2, 1, Wd.d); });
    pn.r(x - 1, bt, w + 2, 2, G.m); pn.r(x - 1, bt, w + 2, 1, G.l);
    [[x - 1, bt + 2], [x + w - 4, bt + 2], [x - 1, 56], [x + w - 4, 56]].forEach(function (c) { pn.blk(c[0], c[1], 5, 4, G, true); });
    if (!open) { pn.r(27, bt + 2, 6, 2, G.d); pn.r(27, bt + 2, 1, 4, G.d); pn.r(32, bt + 2, 1, 4, G.d); pn.blk(25, bt + 5, 10, 8, G, true); pn.r(29, bt + 8, 2, 3, '#1a0a00');
      [[x + 3, bt - 1], [x + 9, bt - 2], [x + 22, bt - 1], [x + 27, bt - 2]].forEach(function (c) { pn.coin(c[0], c[1], G); }); }
    [[x + w + 1, 57], [x + w + 3, 58], [x + w - 1, 58]].forEach(function (c) { pn.coin(c[0], c[1], G); });
  };
  PIX['gold/B'] = function (pn, open, A) {
    var Wd = C.walnut, G = C.gold, x = 12, w = 36, bt = 44, lt = 31, tr = [9, 6, 4, 3, 2, 1, 1];
    if (open) { pn.openLid(x, lt - 4, w, 15, Wd, C.inside); [x + 4, 28, x + w - 7].forEach(function (sx) { pn.r(sx, lt - 3, 3, 14, G.d); }); mound(pn, x + 2, w - 4, bt - 1, 8, G, 4); A.mark('focal', 30, bt - 6); }
    else { pn.lid(x, lt, w, 13, Wd, tr); pn.r(x, lt + 9, w, 1, Wd.d); }
    pn.blk(x, bt, w, 16, Wd); pn.r(x + 1, bt + 5, w - 2, 1, Wd.d); pn.r(x + 1, bt + 10, w - 2, 1, Wd.d);
    [x + 4, 28, x + w - 7].forEach(function (sx, i) { var sw = i === 1 ? 4 : 3, y0 = open ? bt : lt; pn.strap(sx, sw, y0, 59, G, x, w, open ? null : tr); for (var y = y0 + 3; y < 58; y += 4) pn.p(sx + 1, y, G.h); });
    pn.r(x - 1, bt - 1, w + 2, 2, G.m); pn.r(x - 1, bt - 1, w + 2, 1, G.l);
    if (!open) { pn.r(27, bt + 1, 6, 1, G.d); pn.r(27, bt + 1, 1, 4, G.d); pn.r(32, bt + 1, 1, 4, G.d); pn.blk(25, bt + 4, 10, 8, G, true); pn.r(29, bt + 7, 2, 3, '#1a0a00'); A.mark('focal', 30, bt + 6);
      /* coins pouring out of the right seam into a heap */
      [[x + w - 2, bt - 2], [x + w + 1, bt + 1], [x + w + 2, bt + 5], [x + w + 3, bt + 9]].forEach(function (c) { pn.coin(c[0], c[1], G); }); }
    for (var j = 0; j < 6; j++) { pn.r(x + w + 4 - j - 2, 54 + j, 2 * j + 4, 1, j === 0 ? G.l : G.m); } [[x + w, 56], [x + w + 4, 58], [x + w - 1, 59], [x + w + 6, 57]].forEach(function (c) { pn.p(c[0], c[1], G.h); });
  };
  function glassFront(pn, x, y, w, h, Gl) { pn.r(x, y, w, h, Gl.m); for (var k = -h; k < w; k += 11) for (var j = 0; j < h; j++) { var xx = x + k + (h - j); if (xx >= x && xx < x + w - 1) pn.r(xx, y + j, 2, 1, Gl.l); }
    pn.r(x, y + h - 3, w, 3, Gl.d); pn.r(x + 1, y, w - 2, 1, Gl.h); }
  PIX['diamond/A'] = function (pn, open, A) {
    var Gl = C.glass, Fr = C.frost, Ic = C.ice, x = 13, w = 34, bt = 40;
    if (open) { pn.openLid(x, bt - 12, w, 10, Fr, '#2a3a5a'); mound(pn, x + 2, w - 4, bt - 1, 6, C.snow, 5); A.mark('focal', 30, bt - 4); }
    else { for (var j = 0; j < 8; j++) { var t = Math.round((7 - j) * 1.4); pn.r(x - 1 + t, bt - 8 + j, w + 2 - 2 * t, 1, j < 2 ? Ic.h : j % 3 === 0 ? Ic.l : Ic.m); pn.p(x - 1 + t, bt - 8 + j, Ic.h); pn.p(x + w - t, bt - 8 + j, Ic.d); } }
    glassFront(pn, x, bt, w, 20, Gl); pn.r(x, bt, 3, 20, Fr.m); pn.r(x, bt, 1, 20, Fr.h); pn.r(x + w - 3, bt, 3, 20, Fr.m); pn.r(x + w - 1, bt, 1, 20, Fr.d); pn.r(x - 1, 57, w + 2, 3, Fr.m); pn.r(x - 1, 57, w + 2, 1, Fr.h);
    /* the frosted diamond core */
    for (var d = 0; d < 7; d++) { pn.r(30 - d, bt + 3 + d, 2 * d, 1, d < 3 ? Fr.h : Fr.l); pn.r(30 - d, bt + 16 - d, 2 * d, 1, Fr.m); }
    pn.r(28, bt + 8, 4, 3, '#86f2e0'); pn.p(29, bt + 9, '#ffffff'); A.mark(open ? 'core' : 'focal', 30, bt + 9);
  };
  PIX['diamond/B'] = function (pn, open, A) {
    var Gl = C.glass, Fr = C.frost, Ic = C.ice, x = 13, w = 34, bt = 42, lt = bt - 5;
    var spires = [[16, 4, 7], [20, 5, 13], [26, 6, 19], [33, 5, 12], [38, 4, 8], [42, 3, 5]];
    function spire(sx, sw, sh, yb) { for (var j = 0; j < sh; j++) { var tip = sh - j, cut = tip <= Math.ceil(sw / 2) ? Math.ceil(sw / 2) - tip : 0, a = sx + cut, b = sx + sw - 1 - cut; if (b < a) { a = b = sx + (sw >> 1); }
      pn.r(a, yb - j, b - a + 1, 1, Ic.m); pn.r(a, yb - j, Math.max(1, (b - a + 1) >> 1), 1, Ic.l); pn.p(a, yb - j, Ic.h); } }
    if (open) { pn.openLid(x - 1, lt - 10, w + 2, 9, Fr, '#2a3a5a'); spires.forEach(function (s) { spire(s[0], s[1], Math.round(s[2] * 0.6), lt - 10); }); pn.r(x + 1, bt - 2, w - 2, 2, '#2a3a5a'); mound(pn, x + 3, w - 6, bt - 1, 5, C.snow, 6); A.mark('focal', 30, bt - 4); }
    else { spires.forEach(function (s) { spire(s[0], s[1], s[2], lt - 1); }); pn.blk(x - 1, lt, w + 2, 5, Fr, true); pn.blk(x - 2, lt + 1, 3, 3, Ic, true); pn.blk(x + w - 1, lt + 1, 3, 3, Ic, true); }
    glassFront(pn, x, bt, w, 18, Gl); pn.r(x, bt, 3, 18, Fr.m); pn.r(x, bt, 1, 18, Fr.h); pn.r(x + w - 3, bt, 3, 18, Fr.m); pn.r(x + w - 1, bt, 1, 18, Fr.d);
    pn.r(x - 1, 57, w + 2, 3, Fr.m); pn.r(x - 1, 57, w + 2, 1, Fr.h);
    if (!open) { pn.blk(26, bt + 3, 8, 9, Fr, true); pn.r(29, bt + 5, 2, 2, C.lure); pn.r(28, bt + 7, 4, 3, C.lure); pn.p(29, bt + 5, '#ffffff'); A.mark('focal', 30, bt + 7); }
  };
  /* the ruby EYE: an almond, ruby ball, sun iris, slit pupil; iron lids cut it to `opn` (0 = slit, 1 = wide) */
  function rubyEye(pn, cx, cy, hw, hh, opn) {
    var B = C.biron;
    for (var j = -hh - 1; j <= hh + 1; j++) { var e = Math.round((hw + 1) * Math.sqrt(Math.max(0, 1 - Math.pow(j / (hh + 1.2), 2)))); pn.r(cx - e, cy + j, 2 * e, 1, B.l); }   // the iron ring
    for (j = -hh; j <= hh; j++) { var a = Math.round(hw * Math.sqrt(Math.max(0, 1 - Math.pow(j / (hh + 0.4), 2)))); pn.r(cx - a, cy + j, 2 * a, 1, j < -hh / 3 ? '#f02a32' : j > hh / 2 ? '#8a0414' : '#c40e22'); }
    var ir = Math.max(2, Math.round(hh * 0.75)); for (j = -ir; j <= ir; j++) { var b = Math.round(ir * Math.sqrt(Math.max(0, 1 - (j * j) / ((ir + 0.4) * (ir + 0.4))))); pn.r(cx - b, cy + j, 2 * b, 1, Math.abs(j) < ir / 2 ? '#ffe070' : '#ffaa2a'); }
    pn.r(cx - 1, cy - ir + 1, 2, 2 * ir - 1, '#100003'); pn.r(cx - 3, cy - ir + 1, 1, 1, '#ffffff'); pn.p(cx - 2, cy - ir + 2, '#ffd8c8');
    var cut = Math.round((1 - opn) * hh); if (cut > 0) { for (j = -hh - 1; j < -hh + cut; j++) { var c2 = Math.round((hw + 1) * Math.sqrt(Math.max(0, 1 - Math.pow(j / (hh + 1.2), 2)))); pn.r(cx - c2, cy + j, 2 * c2, 1, j === -hh + cut - 1 ? B.l : B.m); }
      var low = Math.max(1, cut >> 1); for (j = hh - low + 1; j <= hh + 1; j++) { var c3 = Math.round((hw + 1) * Math.sqrt(Math.max(0, 1 - Math.pow(j / (hh + 1.2), 2)))); pn.r(cx - c3, cy + j, 2 * c3, 1, B.m); } }
  }
  PIX['ruby/A'] = function (pn, open, A) {
    var L = C.lac, B = C.biron, x = 12, w = 36, bt = 44, lt = 33, tr = [3, 2, 1, 1];
    if (open) { pn.openLid(x, lt - 4, w, 14, L, C.inside); pn.r(x + 1, bt - 2, w - 2, 2, C.inside); mound(pn, x + 3, w - 6, bt - 1, 6, C.velvet, 7); A.mark('focal', 30, bt - 4); }
    else { pn.lid(x, lt, w, 11, L, tr); rubyEye(pn, 30, lt + 5, 7, 3, 0.55); A.mark('focal', 30, lt + 5); }
    pn.blk(x, bt, w, 16, L); pn.r(x - 1, 56, w + 2, 4, B.m); pn.r(x - 1, 56, w + 2, 1, B.l);
    pn.strap(x + 4, 3, open ? bt : lt, 59, B, x, w, open ? null : tr); pn.strap(x + w - 7, 3, open ? bt : lt, 59, B, x, w, open ? null : tr);
    pn.blk(27, bt, 6, 7, B); pn.r(29, bt + 2, 2, 3, '#ff3a3a');
  };
  PIX['ruby/B'] = function (pn, open, A) {
    var L = C.lac, B = C.biron, x = 14, w = 32, bt = 38, rb = bt - 1;
    if (open) { pn.openLid(x - 1, bt - 18, w + 2, 16, L, C.inside); pn.r(x + 1, bt - 2, w - 2, 2, C.inside); mound(pn, x + 3, w - 6, bt - 1, 6, C.velvet, 8); }
    else {   /* the gable (its end toward us): a steep red roof with an iron crest and spikes */
      for (var j = 0; j < 13; j++) { var half = Math.round(3 + j * 1.35); pn.r(30 - half, rb - 12 + j, 2 * half, 1, j < 2 ? L.h : L.m); pn.p(30 - half, rb - 12 + j, B.m); pn.p(30 + half - 1, rb - 12 + j, B.m); pn.r(30 - half + 1, rb - 12 + j, Math.max(1, half - 3), 1, j < 2 ? L.h : L.l); }
      pn.r(x - 2, rb, w + 4, 2, B.m); pn.r(x - 2, rb, w + 4, 1, B.l); pn.r(29, rb - 17, 2, 5, B.l); pn.p(29, rb - 18, B.h); }
    pn.blk(x, bt + 1, w, 21, L); pn.r(x + 3, bt + 2, 1, 19, L.h);
    [x - 1, x + w - 3].forEach(function (px) { pn.r(px, bt - 4, 4, 26, B.m); pn.r(px, bt - 4, 1, 26, B.l); pn.r(px + 1, bt - 8, 2, 4, B.l); pn.p(px + 1, bt - 9, B.h); });   // corner posts that end in spikes
    pn.r(x - 1, 56, w + 2, 4, B.m); pn.r(x - 1, 56, w + 2, 1, B.l);
    /* THE EYE IS THE LOCK: big (16 x 11 art px at fight size), half-open even when closed: the glowing iris reads at fight size */
    rubyEye(pn, 30, bt + 10, 9, 5, open ? 1 : 0.62); A.mark('focal', 30, bt + 10);
  };
  function veinsOn(v, paths) { paths.forEach(function (pts) { v.line(pts, C.vein, 1); }); paths.forEach(function (pts) { v.p(pts[1][0], pts[1][1], C.veinHi); }); }
  function lureOn(pn, A, base, bulb) { pn.line([base, [base[0] - 2, base[1] - 8], [bulb[0] + 2, bulb[1] - 4], [bulb[0] + 1, bulb[1] - 1]], C.abyss.l, 2); pn.r(bulb[0] - 2, bulb[1] - 1, 5, 5, '#3ab8b4'); pn.r(bulb[0] - 1, bulb[1], 3, 3, C.lure); pn.p(bulb[0], bulb[1], '#ffffff'); A.mark('lure', bulb[0] + 0.5, bulb[1] + 1); }
  PIX['deepsea/A'] = function (pn, open, A, vn) {
    var Ab = C.abyss, AI = C.airon, Bn = C.barn, K2 = C.kelp, x = 12, w = 36, bt = 46, lt = 37, tr = [3, 1, 1];
    lureOn(pn, A, [18, lt], [10, 22]);
    if (open) { pn.openLid(x, lt - 6, w, 13, Ab, '#040a0e'); pn.r(x + 1, bt - 2, w - 2, 2, '#040a0e'); mound(pn, x + 3, w - 6, bt - 1, 5, C.pearl, 9); A.mark('focal', 30, bt - 4); }
    else { pn.lid(x, lt, w, 9, Ab, tr); }
    pn.blk(x, bt, w, 14, Ab); pn.r(x - 1, 57, w + 2, 3, AI.m); pn.r(x - 1, 57, w + 2, 1, AI.l);
    pn.strap(x + 5, 3, open ? bt : lt, 59, AI, x, w, open ? null : tr); pn.strap(x + w - 8, 3, open ? bt : lt, 59, AI, x, w, open ? null : tr);
    [[x + w - 5, bt + 8], [x + w - 3, bt + 5], [x + 2, bt + 9], [x + 15, lt + 2], [x + 27, lt + 3], [x + w - 2, bt + 10]].forEach(function (b, i) { pn.r(b[0], b[1], 2, 2, Bn.m); pn.p(b[0], b[1], Bn.l); if (i % 2) pn.p(b[0] + 1, b[1] + 1, Bn.d); });
    if (!open) [[x + 3, 7], [x + 13, 9], [x + 24, 6], [x + 31, 8]].forEach(function (k) { for (var j = 0; j < k[1]; j++) pn.r(k[0] + ((j >> 2) % 2), lt + 6 + j, 2, 1, j % 3 ? K2.m : K2.l); });
    /* veins: FEW and THICK (they pulse; drawn on their own layer) */
    veinsOn(vn, [[[x + 9, bt + 2], [x + 12, bt + 6], [x + 11, bt + 11]], [[x + 19, lt + 3], [x + 21, lt + 7], [x + 20, bt + 4], [x + 23, bt + 9]], [[x + 29, bt + 1], [x + 27, bt + 6], [x + 30, bt + 11]]]);
    if (!open) { pn.blk(27, bt - 1, 6, 6, AI); pn.r(29, bt + 1, 2, 2, C.vein); }
  };
  PIX['deepsea/B'] = function (pn, open, A, vn) {
    var S2 = C.shell, Bn = C.barn, x0 = 11, w = 38, yb = 59;
    lureOn(pn, A, [26, 38], [14, 24]);
    /* lower valve: a ribbed bowl */
    for (var j = 0; j < 10; j++) { var half = Math.round(19 * Math.sqrt(1 - Math.pow(j / 10.5, 2))); pn.r(30 - half, yb - j, 2 * half, 1, j === 0 ? S2.d : S2.m); pn.p(30 - half, yb - j, S2.l); pn.p(30 + half - 1, yb - j, S2.d); }
    [-12, -6, 0, 6, 12].forEach(function (rx) { for (var j = 1; j < 9; j++) pn.p(30 + rx + Math.round(rx * j / 30), yb - j, S2.d); });
    if (open) { pn.r(13, 47, 34, 3, C.pearl.d); pn.r(16, 46, 28, 1, C.pearl.m); pn.r(24, 43, 7, 5, C.pearl.l); pn.r(25, 43, 3, 2, '#ffffff'); A.mark('focal', 27, 44);
      for (j = 0; j < 12; j++) { var hu = Math.round(18 * Math.sqrt(1 - Math.pow(j / 12.5, 2))); pn.r(30 - hu, 36 - j, 2 * hu, 1, j < 2 ? S2.d : S2.m); } }
    else { /* the mouth line (scalloped lips, teal light), then the upper valve dome */
      pn.r(12, 49, 36, 1, '#1a6a78'); for (var k = 12; k < 48; k += 4) pn.r(k, 48, 2, 1, '#3aa0a0');
      for (j = 0; j < 11; j++) { var hd = Math.round(19 * Math.sqrt(1 - Math.pow(j / 11.5, 2))); pn.r(30 - hd, 48 - j, 2 * hd, 1, j > 8 ? S2.h : j > 5 ? S2.l : S2.m); pn.p(30 - hd, 48 - j, S2.l); pn.p(30 + hd - 1, 48 - j, S2.d); }
      [-12, -6, 0, 6, 12].forEach(function (rx) { for (var j = 1; j < 10; j++) pn.p(30 + rx - Math.round(rx * j / 26), 48 - j, S2.d); }); }
    [[40, 52], [44, 55], [17, 54], [35, 41], [22, 42]].forEach(function (b) { pn.r(b[0], b[1], 2, 2, Bn.m); pn.p(b[0], b[1], Bn.l); });
    veinsOn(vn, [[[20, 52], [23, 55], [22, 58]], [[33, 51], [36, 54], [38, 57]], open ? [[30, 30], [30, 30]] : [[26, 40], [29, 44], [27, 47]]]);
  };
  /* the LIGHTNING chest: a dark blue-iron frame around a storm-glass front pane (thunder.js draws the trapped bolt inside gf0..gf3), a glass dome lid with iron bands, two rods */
  PIX['lightning/A'] = function (pn, open, A) {
    var I = C.stI, Gs = C.stG, x = 11, w = 38, bt = 42, lt = 33, tr = [4, 2, 1, 1];
    if (!open) { pn.lid(x, lt, w, 9, Gs, tr); for (var j = 2; j < 7; j++) pn.r(x + 7 + (8 - j) * 2, lt + j, 3, 1, Gs.h);   // the dome's reflection
      [x + 4, 29, x + w - 7].forEach(function (sx) { pn.strap(sx, 3, lt, lt + 8, I, x, w, tr); });
      [16, 43].forEach(function (rx, i) { pn.r(rx, lt - 9, 2, 10, I.m); pn.p(rx, lt - 9, I.h); pn.r(rx - 1, lt - 12, 4, 3, '#4fc3ff'); pn.r(rx, lt - 12, 2, 2, '#eaf8ff'); A.mark(i ? 'rodR' : 'rodL', rx + 1, lt - 11); });
      pn.blk(27, lt + 5, 6, 5, I, true); pn.r(29, lt + 6, 2, 2, '#bfeaff'); A.mark('lock', 30, lt + 7); }
    else { pn.openLid(x, lt - 4, w, 12, Gs, '#0e0a30'); mound(pn, x + 3, w - 6, bt - 1, 5, { m: '#4fc3ff', l: '#eaf8ff' }, 10); A.mark('focal', 30, bt - 4); }
    pn.r(x, bt, w, 18, I.m); pn.r(x - 1, bt, w + 2, 2, I.l); pn.r(x - 1, bt, w + 2, 1, I.h);   // top rail
    pn.r(x - 1, 56, w + 2, 4, I.m); pn.r(x - 1, 56, w + 2, 1, I.l); pn.r(x - 1, 59, w + 2, 1, I.d);   // base rail
    pn.r(x, bt, 3, 18, I.m); pn.r(x, bt, 1, 18, I.l); pn.r(x + w - 3, bt, 3, 18, I.m); pn.r(x + w - 1, bt, 1, 18, I.d);   // posts
    var gx = x + 3, gy = bt + 2, gw = w - 6, gh = 54 - bt + 1;   // the glass pane (storm glass: three flat bands, dark at the bottom)
    pn.r(gx, gy, gw, gh, Gs.m); pn.r(gx, gy, gw, 3, Gs.l); pn.r(gx, gy + gh - 4, gw, 4, Gs.d);
    for (var k = 0; k < gh; k++) { pn.r(gx + 3 + (gh - k), gy + k, 2, 1, Gs.h); pn.p(gx + 8 + (gh - k), gy + k, Gs.l); }
    [gy + 1, gy + gh - 2].forEach(function (yy) { for (var rx = gx + 2; rx < gx + gw - 1; rx += 6) pn.p(rx, yy === gy + 1 ? bt + 1 : 57, I.h); });
    A.mark('gf0', gx, gy); A.mark('gf1', gx + gw, gy); A.mark('gf2', gx + gw, gy + gh); A.mark('gf3', gx, gy + gh); A.mark('core', 30, gy + gh / 2);
  };

  /* bake one pixel model: native canvas -> 1 px outline -> { raw (native + outline), veins layer, anchors (native px) } */
  function bakePix(type, take, state) {
    var c = document.createElement('canvas'); c.width = NW; c.height = NH; var g = c.getContext('2d'), pn = new Pn(g), v = document.createElement('canvas'); v.width = NW; v.height = NH; var vn = new Pn(v.getContext('2d')), anchors = [];
    PIX[type + '/' + take](pn, state === 'open', { mark: function (n, x, y) { anchors.push({ name: n, x: x + 1, y: y + 1 }); } }, vn);
    g.drawImage(v, 0, 0);   // the veins in their base colour, under the pulsing layer
    var raw = outline(c, INK[type]), veins = null;
    if (type === 'deepsea') { veins = document.createElement('canvas'); veins.width = NW + 2; veins.height = NH + 2; var gv = veins.getContext('2d'); gv.drawImage(v, 1, 1); gv.globalCompositeOperation = 'source-in'; gv.fillStyle = C.veinHi; gv.fillRect(0, 0, NW + 2, NH + 2); }
    /* crop to the drawn pixels (so w / h are the chest's own size) */
    var d = raw.getContext('2d').getImageData(0, 0, raw.width, raw.height).data, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (var y = 0; y < raw.height; y++) for (var x = 0; x < raw.width; x++) if (d[(y * raw.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    var cw = x1 - x0 + 1, ch = y1 - y0 + 1, cr = document.createElement('canvas'); cr.width = cw; cr.height = ch; cr.getContext('2d').drawImage(raw, -x0, -y0);
    if (veins) { var vc = document.createElement('canvas'); vc.width = cw; vc.height = ch; vc.getContext('2d').drawImage(veins, -x0, -y0); veins = vc; }
    return { raw: cr, ox: FX + 1 - x0, oy: FY + 1 - y0, ink: INK[type], veins: veins, anchors: anchors.map(function (a) { return { name: a.name, x: a.x - x0, y: a.y - y0 }; }), scaled: {}, pix: true };
  }

  /* ================= baking ================= */
  var STYLE = { v: 'pixel' };   // 'pixel' (the game's style, default) | 'sculpt' (brief 094's renders)
  var STORE = {}, times = {};
  function outline(src, ink) { var w = src.width + 2, h = src.height + 2, c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.drawImage(src, 1, 1);
    var im = g.getImageData(0, 0, w, h), d = im.data, A = new Uint8Array(w * h), x, y, i, col = hexRGB(ink); for (i = 0; i < w * h; i++) A[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (A[i]) continue; if ((x > 0 && A[i - 1]) || (x < w - 1 && A[i + 1]) || (y > 0 && A[i - w]) || (y < h - 1 && A[i + w])) { d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255; } }
    g.putImageData(im, 0, 0); return c; }
  function veinLayer(cv) {   // the vein pixels, one step brighter: blitted with a pulsing alpha
    var w = cv.width, h = cv.height, src = cv.getContext('2d').getImageData(0, 0, w, h).data, o = document.createElement('canvas'); o.width = w; o.height = h; var g = o.getContext('2d'), im = g.createImageData(w, h), d = im.data, V = PAL.vein.map(SC.hex), n = 0;
    for (var i = 0; i < w * h; i++) { var k = i * 4; for (var j = 0; j < V.length; j++) if (src[k] === V[j][0] && src[k + 1] === V[j][1] && src[k + 2] === V[j][2]) { var c = V[Math.min(V.length - 1, j + 1)]; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; n++; break; } }
    g.putImageData(im, 0, 0); return n ? o : null; }
  function bakeOne(type, take, state, small) {
    if (STYLE.v === 'pixel' && PIX[type + '/' + take]) { var pk = 'pix/' + type + '/' + take + '/' + state; if (STORE[pk]) return STORE[pk]; var t1 = performance.now(), P1 = bakePix(type, take, state); P1.ms = Math.round(performance.now() - t1); times[pk] = P1.ms; return (STORE[pk] = P1); }
    var key = type + '/' + take + '/' + state + (small ? '/small' : ''); if (STORE[key]) return STORE[key];
    var t0 = performance.now(), anchors = [], A = { small: !!small, mark: function (name, p) { anchors.push({ name: name, p: p }); } };
    var md = MODELS[type + '/' + take](state === 'open', A), rc = { bounds: BOUNDS, pitch: PITCH, mats: md.mats, light: md.light, root: { draw: md.draw } };
    var g = K.geo(rc, {}, { yaw: YAW }), r = K.bake(g, rc), bb = K.crop(r.cv), cw = bb[2] - bb[0], ch = bb[3] - bb[1];
    var raw = document.createElement('canvas'); raw.width = cw; raw.height = ch; raw.getContext('2d').drawImage(r.cv, bb[0], bb[1], cw, ch, 0, 0, cw, ch);
    var C = cam(), ox = -BOUNDS[0] - bb[0], oy = -BOUNDS[1] - bb[1];   // the floor origin inside raw
    var S = { raw: raw, ox: ox, oy: oy, ink: INK[type], veins: type === 'deepsea' ? veinLayer(raw) : null, anchors: anchors.map(function (a) { var P2 = F.ap(C, a.p); return { name: a.name, x: P2[0] + ox, y: P2[1] + oy }; }), scaled: {} };
    S.ms = Math.round(performance.now() - t0); times[key] = S.ms; STORE[key] = S; return S;
  }
  /* pixel chests: scale -> a WHOLE multiple of the native art px (scale 1 = 6x); on a screen-size ctx (>= 1000 px wide) an EVEN multiple, so 1 art px = 2 screen px */
  function mult(scale, g) { var m = Math.max(1, Math.round(scale * 220 / REF)); if (g && g.canvas && g.canvas.width >= 1000) m = Math.max(2, 2 * Math.round(m / 2)); return m; }
  function atScale(S, s, g) {
    if (S.pix) { var m = mult(s, g); if (S.scaled[m]) return S.scaled[m]; var w0 = S.raw.width * m, h0 = S.raw.height * m, cv = document.createElement('canvas'); cv.width = w0; cv.height = h0; var g0 = cv.getContext('2d'); g0.imageSmoothingEnabled = false; g0.drawImage(S.raw, 0, 0, w0, h0);
      var vv = null; if (S.veins) { vv = document.createElement('canvas'); vv.width = w0; vv.height = h0; var g1 = vv.getContext('2d'); g1.imageSmoothingEnabled = false; g1.drawImage(S.veins, 0, 0, w0, h0); }
      return (S.scaled[m] = { cv: cv, veins: vv, sx: m, sy: m, m: m }); }
    var k = s.toFixed(4); if (S.scaled[k]) return S.scaled[k];
    var w = Math.max(1, R(S.raw.width * s)), h = Math.max(1, R(S.raw.height * s)), c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(S.raw, 0, 0, w, h);
    var v = null; if (S.veins) { v = document.createElement('canvas'); v.width = w + 2; v.height = h + 2; var gv = v.getContext('2d'); gv.imageSmoothingEnabled = false; gv.drawImage(S.veins, 1, 1, w, h); }
    return (S.scaled[k] = { cv: outline(c, S.ink), veins: v, sx: w / S.raw.width, sy: h / S.raw.height });
  }

  /* ================= the idle glow (pixel rings, additive, whole pixels) ================= */
  function rgba(hex, a) { var c = hexRGB(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function disc(g, x, y, r, col, a) { if (r < 0.5 || a <= 0) return; g.fillStyle = rgba(col, a); for (var dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) { var hw = Math.sqrt(Math.max(0, r * r - dy * dy)); if (hw < 0.5) continue; g.fillRect(R(x - hw), R(y + dy), R(2 * hw), 1); } }
  function halo(g, x, y, r, col, a) { disc(g, x, y, r, col, a * 0.12); disc(g, x, y, r * 0.75, col, a * 0.16); disc(g, x, y, r * 0.5, col, a * 0.24); disc(g, x, y, r * 0.28, col, a * 0.4); }
  function star(g, x, y, L, col, a) { if (L < 1) return; g.fillStyle = rgba(col, a); g.fillRect(R(x - L), R(y), R(2 * L + 1), 1); g.fillRect(R(x), R(y - L), 1, R(2 * L + 1)); if (L > 3) { g.fillRect(R(x - 1), R(y - 1), 3, 3); } }
  var GLOW = { regular: null, gold: '#FFD860', diamond: '#BFF0FF', ruby: '#FF3A3A', deepsea: '#7FF6E6', lightning: '#8A6CFF' };
  var SMALL = 0.45;   // brief 099a: below this scale the deep-sea chests use their fight-size bake (fewer, thicker veins)

  /* o (optional, brief 099a): { noShadow } */
  function draw(g, type, take, x, y, scale, t, state, o) {
    state = state || 'closed'; t = t || 0; scale = scale || 1; o = o || {};
    var S = bakeOne(type, take, state, type === 'deepsea' && scale < SMALL), Z = atScale(S, scale, g), px = R(x - S.ox * Z.sx) - 1, py = R(y - S.oy * Z.sy) - 1;
    if (S.pix) { px = R(x) - S.ox * Z.m; py = R(y) - S.oy * Z.m; }
    var sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
    /* a soft floor shadow (solid bands, no dither) */
    var sw = S.raw.width * Z.sx * 0.5; g.fillStyle = 'rgba(8,4,12,0.28)'; if (!o.noShadow && S.pix) { var m2 = Z.m, hw2 = Math.round(S.raw.width * 0.42) * m2; g.fillRect(R(x) - hw2, R(y) - m2, 2 * hw2, 2 * m2); g.fillRect(R(x) - hw2 + 2 * m2, R(y) + m2, 2 * hw2 - 4 * m2, m2); }
    else if (!o.noShadow) for (var dy = -2; dy <= 2; dy++) { var hw = sw * Math.sqrt(1 - dy * dy / 9); g.fillRect(R(x - hw + sw * 0.05), R(y + dy * Math.max(1, scale * 3) + 2 * scale), R(2 * hw), Math.max(1, R(scale * 3))); }
    g.drawImage(Z.cv, px, py);
    var col = GLOW[type], s = Z.sx, prev = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    var an = {}; S.anchors.forEach(function (a) { an[a.name] = S.pix ? { x: px + a.x * s, y: py + a.y * s } : { x: px + 1 + a.x * s, y: py + 1 + a.y * s }; });
    if (S.pix) s = s / 6;   // the glow sizes below were written for scale 1 = 6x
    if (type === 'deepsea') {
      if (Z.veins) { g.globalAlpha = clamp(0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t / 700), 2), 0, 1); g.drawImage(Z.veins, px, py); g.globalAlpha = 1; }
      if (an.lure) { var fl = 0.8 + 0.2 * Math.sin(t / 130) * Math.sin(t / 370); halo(g, an.lure.x, an.lure.y, 46 * s * fl, col, 0.55); }
      if (an.focal) { halo(g, an.focal.x, an.focal.y, 70 * s, col, 0.4 + 0.15 * Math.sin(t / 500)); for (var b = 0; b < 6; b++) { var ph = ((t / 2400 + b / 6) % 1), bx = an.focal.x + (hash(b, 1, 7) - 0.5) * 90 * s + Math.sin(t / 300 + b) * 3 * s, by = an.focal.y - ph * 120 * s; disc(g, bx, by, Math.max(1, (2 + b % 3) * s), '#BFFFF6', 0.7 * (1 - ph)); } }
    } else if (type === 'gold' && an.focal) {
      if (state === 'closed') { var ph2 = (t % 2400) / 2400, L = ph2 < 0.18 ? Math.sin(ph2 / 0.18 * Math.PI) : 0; star(g, an.focal.x, an.focal.y, 14 * s * L, '#FFF6C0', 0.9 * L); halo(g, an.focal.x, an.focal.y, 22 * s, col, 0.12 + 0.3 * L); }
      else { halo(g, an.focal.x, an.focal.y, 80 * s, col, 0.3 + 0.08 * Math.sin(t / 400)); for (var k = 0; k < 4; k++) { var p3 = ((t + k * 677) % 1800) / 1800, L2 = p3 < 0.25 ? Math.sin(p3 / 0.25 * Math.PI) : 0; star(g, an.focal.x + (hash(k, Math.floor((t + k * 677) / 1800), 3) - 0.5) * 120 * s, an.focal.y + 10 * s + (hash(k, Math.floor((t + k * 677) / 1800), 4) - 0.3) * 30 * s, 10 * s * L2, '#FFF6C0', L2); } }
    } else if (type === 'diamond' && an.focal) {
      if (state === 'closed') { var pu = 0.5 + 0.5 * Math.sin(t / 900); halo(g, an.focal.x, an.focal.y, (26 + 8 * pu) * s, col, 0.35 + 0.25 * pu);
        g.fillStyle = rgba('#DFF8FF', 0.25 + 0.2 * pu); [[-1, 1], [1, 1], [-1.6, 0.2], [1.6, 0.2]].forEach(function (d) { for (var i = 6; i < 40; i += 2) g.fillRect(R(an.focal.x + d[0] * i * s * 0.8), R(an.focal.y + d[1] * i * s * 0.5 + 2 * s), Math.max(1, R(2 * s)), Math.max(1, R(2 * s))); }); }
      else { halo(g, an.focal.x, an.focal.y, 84 * s, col, 0.38 + 0.1 * Math.sin(t / 600)); for (var f = 0; f < 8; f++) { var p4 = ((t / 3000 + f / 8) % 1); disc(g, an.focal.x + (hash(f, 2, 9) - 0.5) * 130 * s + Math.sin(t / 500 + f) * 6 * s, an.focal.y + 20 * s - p4 * 130 * s, Math.max(1, 1.5 * s), '#FFFFFF', 0.8 * (1 - p4)); } }
    } else if (type === 'lightning') {
      if (an.core) halo(g, an.core.x, an.core.y, Math.max(10, 90 * s), col, 0.3 + 0.1 * Math.sin(t / 140));
    } else if (type === 'ruby' && an.focal) {
      var hb = (t % 1600) / 1600, beat = Math.exp(-hb * 14) + 0.7 * Math.exp(-Math.max(0, hb - 0.16) * 14) * (hb > 0.16 ? 1 : 0);
      if (take === 'B') { var hr = Math.max(9, 62 * s) * (1 + 0.12 * beat); halo(g, an.focal.x, an.focal.y, hr, col, 0.45 + 0.45 * beat); halo(g, an.focal.x, an.focal.y, hr * 0.45, '#FFB04A', 0.35 + 0.4 * beat); }   // brief 099a: the eye-lock GLOWS (its focal point)
      else if (state === 'closed') halo(g, an.focal.x, an.focal.y, 34 * s * (1 + 0.15 * beat), col, 0.25 + 0.45 * beat);
      if (state === 'open' && take === 'A') halo(g, an.focal.x, an.focal.y, 80 * s, col, 0.3 + 0.25 * beat);
    }
    g.globalCompositeOperation = prev; g.imageSmoothingEnabled = sm;
  }

  function bakeAll() { var t0 = performance.now(); ['regular', 'gold', 'diamond', 'ruby', 'deepsea'].forEach(function (ty) { ['A', 'B'].forEach(function (tk) { ['closed', 'open'].forEach(function (st) { bakeOne(ty, tk, st); }); }); }); return Math.round(performance.now() - t0); }
  function info(type, take, state) { var S = bakeOne(type, take, state || 'closed'), k = S.pix ? 6 : 1;   // sizes at scale 1 (pixel chests: 6x native)
    return { w: S.raw.width * k, h: S.raw.height * k, ms: S.ms, anchors: S.anchors.map(function (a) { return { name: a.name, x: a.x * k, y: a.y * k }; }), ox: S.ox * k, oy: S.oy * k, pix: !!S.pix, native: S.pix ? { w: S.raw.width, h: S.raw.height } : null }; }
  /* brief 099a: the anchors where draw() puts them on screen for this (x, y, scale): { name: { x, y } } */
  function anchors(type, take, x, y, scale, state, g) { state = state || 'closed'; scale = scale || 1; var S = bakeOne(type, take, state, type === 'deepsea' && scale < SMALL), Z = atScale(S, scale, g), px = R(x - S.ox * Z.sx) - 1, py = R(y - S.oy * Z.sy) - 1, o = {};
    if (S.pix) { px = R(x) - S.ox * Z.m; py = R(y) - S.oy * Z.m; S.anchors.forEach(function (a) { o[a.name] = { x: px + a.x * Z.m, y: py + a.y * Z.m }; }); o._box = { x: px, y: py, w: Z.cv.width, h: Z.cv.height }; o._m = Z.m; return o; }
    S.anchors.forEach(function (a) { o[a.name] = { x: px + 1 + a.x * Z.sx, y: py + 1 + a.y * Z.sy }; }); o._box = { x: px, y: py, w: Z.cv.width, h: Z.cv.height }; return o; }
  window.CHESTS = { types: ['regular', 'gold', 'diamond', 'ruby', 'deepsea'], takes: ['A', 'B'], draw: draw, bakeAll: bakeAll, times: times, info: info, anchors: anchors,
    pick: { regular: 'A', gold: 'B', diamond: 'B', ruby: 'B', deepsea: 'A' },   // brief 099: the lead's picks
    extra: ['lightning'], style: STYLE, mult: mult,   // brief 099a: models outside the five tiers (draw(g, 'lightning', 'A', ...)); not in types, so loops over the tiers are unchanged
    _models: MODELS, _cam: { PITCH: PITCH, YAW: YAW, BOUNDS: BOUNDS } };
})();
