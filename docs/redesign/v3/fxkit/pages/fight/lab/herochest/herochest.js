/* THE HERO CHEST, LIT (brief 131, method M1 SCULPT). B TREASURE (dome lid, banded body) + A's heavy hinged hasp, in a 3/4 view,
   built in 3D and BAKED ONCE at load into pixel art with one story light (the dusk sky key) + one focal light (a point light INSIDE the chest
   in the rarity colour). Nothing here runs per frame: window.HEROCHEST.frame(rar, lid, fin) returns a cached canvas.

   How it is built (the sculpt method, extended to a real 3/4 camera):
   - Every part is a convex solid in its own frame (body or lid): boxes, slabs, elliptic half-cylinders (the dome), cylinders (hinge, knuckle),
     ellipsoids (studs, coins, gems, the treasure mound), with CSG holes (the hollow lid shell, straps and edging that hug the dome).
   - Each art pixel casts one orthographic ray (yaw 24 deg, pitch 27 deg) and writes its nearest hit into a SCULPT depth buffer
     (art/seaking/sculpt.js make() + put(): depth, material, normal, uv, part id). The lid frame rotates about the back hinge.
   - Bake: key = warm dusk sky (upper left, slightly back) with ray-cast cast shadows; fill = cool sky from above; screen-space crevice AO
     (as SCULPT.bake); metal = env reflection (sky above / deck below) + key glints so gold is a material; INNER LIGHT = point light in the
     lid cavity with ray-cast shadows (it only escapes through the gap, the keyhole and, open, over the rim), plus a weak seam leak in front
     of the hasp when closed. Light amounts are quantised to bands (clusters, no noise); colours come from hand-set hue-shifted ramps.
   - Outline: the game's ink #0A1226 outside the silhouette; inner lines = a darker step of the farther material where depth jumps.
   - The deck: contact shadow + AO + the key's cast shadow + the inner light pool, baked on the deck plane as banded overlays.
   window.HEROCHEST = { ready, bakeMs, RAR, LIDS, frame(rar, lid, fin, opts) -> canvas, layers(rar, lid, fin) -> { chest, under, over, ox, oy } } */
(function () {
  'use strict';
  var SC = window.SCULPT, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(a, b, c) { var h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function hex(h) { var n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /* ---------------- the rarity lights (ART-DIRECTION 3, fixed) ---------------- */
  var RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical', 'calamity'];
  var RHEX = { common: '#C8D0DC', uncommon: '#5CE06A', rare: '#4AA0FF', epic: '#B060FF', legendary: '#FFD23C', mythical: '#FF2E63', calamity: '#19D3C5' };
  function lightRamp(r) {   // [deep, mid, BASE, light, core]: the emissive ramp of one rarity
    if (r === 'calamity') return ['#0B1026', '#0E5A63', '#19D3C5', '#7FF0E2', '#E8FFF9'];
    var b = hex(RHEX[r]), k = [0, 0, 0], w = [255, 255, 255], deep = mixc(b, [12, 8, 30], 0.62), mid = mixc(b, [20, 10, 40], 0.3);
    function h2(c) { return '#' + c.map(function (v) { return ('0' + Math.round(clamp(v, 0, 255)).toString(16)).slice(-2); }).join(''); }
    return [h2(deep), h2(mid), RHEX[r], h2(mixc(b, w, 0.5)), h2(mixc(b, w, 0.86))];
  }

  /* ---------------- material ramps (dark -> light, hue-shifted: cool purple shadows, warm lights) ---------------- */
  var RAMPS = {
    oak: ['#1E0E12', '#341A18', '#52291E', '#744026', '#98592E', '#BC7A3C', '#DCA055'],
    walnut: ['#1A0A10', '#2E1214', '#481C18', '#66291C', '#863A22', '#A8522C', '#C87038'],
    inside: ['#120A12', '#1E1016', '#2E1A1A', '#44281E', '#5E3A24', '#7C502C', '#9C6834'],
    iron: ['#0E1020', '#1C2034', '#2C3248', '#434A60', '#5E667A', '#828A9A', '#B4BAC4'],
    gold: ['#2A1008', '#55240A', '#87420C', '#B86A12', '#E0961E', '#F8C238', '#FFE47A'],
    ruby: ['#24040E', '#4E0818', '#860E22', '#C21E2C', '#EE4A3E', '#FF9A7A'],
    teal: ['#04161E', '#0A3A46', '#127068', '#24A890', '#5CDCBC', '#B6FFEA'],
    dark: ['#0E0A14', '#1A1218', '#28181C', '#3A2220', '#4E2E24', '#643C2A', '#7A4C30']
  };
  var HI = { gold: '#FFFBE6', iron: '#EEF2F6', ruby: '#FFE6DA', teal: '#F0FFFA' };
  var INK = '#0A1226';
  var MAT = { oak: 0, walnut: 1, inside: 2, iron: 3, gold: 4, ruby: 5, teal: 6, glow: 7, dark: 8 };
  var MATN = ['oak', 'walnut', 'inside', 'iron', 'gold', 'ruby', 'teal', 'glow', 'dark'];
  var METAL = { 3: 1, 4: 1 }, GEM = { 5: 1, 6: 1 };
  var ALB = [0.55, 0.5, 0.85, 0.55, 0.95, 0.5, 0.5, 1, 0.4];   // how much each material takes the coloured light

  /* ---------------- dimensions (world units = art px before the camera turn) ---------------- */
  var W = 128, D = 66, H = 54, WT = 4, OV = 2, LIP = 6, DRY = 26, LT = 3;
  var RZ = D / 2 + OV, EX = W / 2 + OV, SX = 36, SW = 8;   // lid half-depth, lid half-width, strap x and width
  var YAW = 24 * PI / 180, PITCH = 27 * PI / 180, cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  function toWorld(v) { var y = v[1] * cp + v[2] * sp, z1 = -v[1] * sp + v[2] * cp; return [v[0] * cy + z1 * sy, y, -v[0] * sy + z1 * cy]; }   // view -> world
  function toView(p) { var x = p[0] * cy - p[2] * sy, z1 = p[0] * sy + p[2] * cy; return [x, p[1] * cp - z1 * sp, p[1] * sp + z1 * cp]; }
  var VIEW = toWorld([0, 0, 1]);   // toward the camera
  var KEY = nrm(toWorld(nrm([-0.62, 0.72, 0.22])));   // the dusk sky: upper left, a little toward us
  var CW = 250, CH = 236, OX = 126, OY = 172;   // the art canvas and where the world origin (floor, chest centre) lands

  /* ---------------- convex solids: constraints return [tIn, nIn, tOut, nOut] ---------------- */
  var ALL = [-1e9, null, 1e9, null];
  function slab(ax, lo, hi) { var n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[ax] = -1; n2[ax] = 1;
    return function (o, d) { var dd = d[ax], oo = o[ax]; if (Math.abs(dd) < 1e-9) return (oo < lo || oo > hi) ? null : ALL; var t1 = (lo - oo) / dd, t2 = (hi - oo) / dd; return t1 < t2 ? [t1, n1, t2, n2] : [t2, n2, t1, n1]; }; }
  function ecyl(ax, c1, c2, r1, r2) {   // elliptic cylinder along axis ax (0 = x, 1 = y); the other two axes with centres c1 c2 and radii r1 r2
    var A1 = ax === 0 ? 1 : 0, A2 = 2;
    return function (o, d) { var p1 = (o[A1] - c1) / r1, q1 = d[A1] / r1, p2 = (o[A2] - c2) / r2, q2 = d[A2] / r2, a = q1 * q1 + q2 * q2, b = 2 * (p1 * q1 + p2 * q2), c = p1 * p1 + p2 * p2 - 1;
      if (a < 1e-12) return c <= 0 ? ALL : null; var disc = b * b - 4 * a * c; if (disc < 0) return null; var s = Math.sqrt(disc), t1 = (-b - s) / (2 * a), t2 = (-b + s) / (2 * a);
      function N(t) { var n = [0, 0, 0]; n[A1] = (o[A1] + t * d[A1] - c1) / (r1 * r1); n[A2] = (o[A2] + t * d[A2] - c2) / (r2 * r2); return nrm(n); }
      return [t1, N(t1), t2, N(t2)]; }; }
  function ell(c, r, Rm) {   // ellipsoid: centre, radii, rotation (columns = local axes) or null
    Rm = Rm || [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    return function (o, d) { var q = [o[0] - c[0], o[1] - c[1], o[2] - c[2]], O = [], Dd = [], i;
      for (i = 0; i < 3; i++) { O.push(dot(Rm[i], q) / r[i]); Dd.push(dot(Rm[i], d) / r[i]); }
      var a = dot(Dd, Dd), b = 2 * dot(O, Dd), cc = dot(O, O) - 1, disc = b * b - 4 * a * cc; if (disc < 0) return null; var s = Math.sqrt(disc), t1 = (-b - s) / (2 * a), t2 = (-b + s) / (2 * a);
      function N(t) { var n = [0, 0, 0]; for (var k = 0; k < 3; k++) { var g = (O[k] + t * Dd[k]) / r[k]; n[0] += Rm[k][0] * g; n[1] += Rm[k][1] * g; n[2] += Rm[k][2] * g; } return nrm(n); }
      return [t1, N(t1), t2, N(t2)]; }; }
  function hspace(ax, lo) { var n = [0, 0, 0]; n[ax] = -1; return function (o, d) { var dd = d[ax], oo = o[ax]; if (Math.abs(dd) < 1e-9) return oo < lo ? null : ALL; var t = (lo - oo) / dd; return dd > 0 ? [t, n, 1e9, null] : [-1e9, null, t, n]; }; }
  function inter(cons, o, d) { var a = -1e9, b = 1e9, na = null, nb = null; for (var i = 0; i < cons.length; i++) { var r = cons[i](o, d); if (!r) return null; if (r[0] > a) { a = r[0]; na = r[1]; } if (r[2] < b) { b = r[2]; nb = r[3]; } if (a > b) return null; } return [a, na, b, nb]; }
  function union(pieces, o, d) { var best = null; for (var i = 0; i < pieces.length; i++) { var r = inter(pieces[i], o, d); if (!r) continue; if (!best) best = r.slice(); else { if (r[0] < best[0]) { best[0] = r[0]; best[1] = r[1]; } if (r[2] > best[2]) { best[2] = r[2]; best[3] = r[3]; } } } return best; }
  function hitPrim(P, o, d, tmin) {
    var O = union(P.pieces, o, d); if (!O) return null; var t = O[0], n = O[1], inner = false;
    if (P.hole) { var Hh = union(P.hole, o, d); if (Hh && Hh[0] <= t && t < Hh[2]) { t = Hh[2]; n = Hh[3] ? [-Hh[3][0], -Hh[3][1], -Hh[3][2]] : null; inner = true; if (t >= O[2]) return null; } }
    if (t < tmin || !n) return null;
    return [t, n, inner];
  }
  /* the dome shape (lid frame): a straight lip y0..y0+lh then a half ellipse (rz, ry) on top, x from x0 to x1 */
  function dome(x0, x1, rz, ry, y0, lh) { var yc = y0 + lh; return [[slab(0, x0, x1), slab(1, y0, yc), slab(2, -rz, rz)], [slab(0, x0, x1), hspace(1, yc), ecyl(0, yc, 0, ry, rz)]]; }
  function box(x0, y0, z0, x1, y1, z1) { return [[slab(0, x0, x1), slab(1, y0, y1), slab(2, z0, z1)]]; }

  /* ---------------- the model ---------------- */
  function build(fin, ang) {
    var gold = fin === 'gold', P = [], wood = gold ? MAT.walnut : MAT.oak, metal = gold ? MAT.gold : MAT.iron;
    function add(frame, pieces, m, o) { o = o || {}; var p = { frame: frame, pieces: pieces, hole: o.hole || null, m: m, tex: o.tex || null, facet: o.facet || null, emisOnly: !!o.emis, noShadow: !!o.noShadow, b: o.b, id: P.length }; P.push(p); return p; }
    /* bounds: a sphere around the corner points */
    function bnd(c, r) { return { c: c, r: r }; }
    var BODYB = bnd([0, H / 2, 0], Math.hypot(W / 2 + 3, H / 2 + 3, D / 2 + 3));
    /* the wooden body: 4 walls + floor, planks */
    function planks(p, n, m) {
      var along, up = p[1], face = Math.abs(n[0]) > 0.5 ? 'x' : Math.abs(n[2]) > 0.5 ? 'z' : 'y';
      if (face === 'y') { var gr = hash(Math.floor(p[0] / 9), Math.floor(p[2] / 3), 7); return { dl: (gr - 0.5) * 0.12 - 0.06 }; }   // wall tops: end grain
      along = face === 'z' ? p[0] : p[2];
      var ph = 10.6, k = Math.floor(up / ph), f = up - k * ph, dl = (hash(k, face === 'z' ? 1 : 2, 3) - 0.5) * 0.10;
      if (f > ph - 1.3) dl -= 0.42; else if (f > ph - 2.6) dl -= 0.08; else if (f < 1.4) dl += 0.12;   // seam: dark gap, shade under the plank above, lit top edge
      var gx = Math.floor((along + hash(k, 9, 1) * 40) / 7), g = hash(gx, k, 11);
      if (g > 0.72 && Math.abs(f - ph * (0.3 + 0.4 * hash(gx, k, 5))) < 0.7) dl -= 0.16;   // grain dashes
      if (g < 0.06 && Math.abs(f - ph * 0.5) < 1.1 && Math.abs((along % 7) - 3.5) < 1.2) dl -= 0.28;   // a knot
      return { dl: dl };
    }
    var wx0 = -W / 2, wx1 = W / 2, wz0 = -D / 2, wz1 = D / 2;
    add('B', box(wx0, 0, wz1 - WT, wx1, H, wz1), wood, { tex: planks, b: BODYB });            // front wall
    add('B', box(wx0, 0, wz0, wx1, H, wz0 + WT), wood, { tex: planks, b: BODYB });            // back wall
    add('B', box(wx0, 0, wz0, wx0 + WT, H, wz1), wood, { tex: planks, b: BODYB });            // left wall
    add('B', box(wx1 - WT, 0, wz0, wx1, H, wz1), wood, { tex: planks, b: BODYB });            // right wall
    add('B', box(wx0, 0, wz0, wx1, WT, wz1), MAT.inside, { b: BODYB });                       // floor
    /* inner faces of the walls read as the inside wood: a thin inner lining */
    var IN = 0.6; add('B', box(wx0 + WT, WT, wz1 - WT - IN, wx1 - WT, H - 0.5, wz1 - WT), MAT.inside, { tex: planks, b: BODYB });
    add('B', box(wx0 + WT, WT, wz0 + WT, wx1 - WT, H - 0.5, wz0 + WT + IN), MAT.inside, { tex: planks, b: BODYB });
    add('B', box(wx0 + WT, WT, wz0 + WT, wx0 + WT + IN, H - 0.5, wz1 - WT), MAT.inside, { tex: planks, b: BODYB });
    add('B', box(wx1 - WT - IN, WT, wz0 + WT, wx1 - WT, H - 0.5, wz1 - WT), MAT.inside, { tex: planks, b: BODYB });
    /* plinth (base band) */
    var pb = 1.6; add('B', box(wx0 - pb, 0, wz0 - pb, wx1 + pb, 5, wz1 + pb), gold ? MAT.gold : MAT.dark, { b: BODYB, tex: gold ? null : function (p, n) { return { dl: (hash(Math.floor((p[0] + p[2]) / 11), 2, 4) - 0.5) * 0.1 }; } });
    /* the lip band round the top of the body (hollow: 4 pieces) */
    var lb = 1.6, ly0 = H - 6;
    function lipTex(p, n) { var a = Math.abs(n[2]) > 0.5 ? p[0] : p[2], k = ((a % 12) + 12) % 12; if (Math.abs(n[1]) < 0.5 && Math.abs(p[1] - (ly0 + 3)) < 1.0 && (k < 1.3)) return { stud: 1 }; return { dl: p[1] > H - 1.2 ? 0.1 : 0 }; }
    add('B', box(wx0 - lb, ly0, wz1 - WT, wx1 + lb, H, wz1 + lb), metal, { b: BODYB, tex: lipTex });
    add('B', box(wx0 - lb, ly0, wz0 - lb, wx1 + lb, H, wz0 + WT), metal, { b: BODYB, tex: lipTex });
    add('B', box(wx0 - lb, ly0, wz0, wx0 + WT, H, wz1), metal, { b: BODYB, tex: lipTex });
    add('B', box(wx1 - WT, ly0, wz0, wx1 + lb, H, wz1), metal, { b: BODYB, tex: lipTex });
    /* two straps round the body (front, top edge, back) */
    [-SX, SX].forEach(function (x) {
      add('B', box(x - SW / 2, 4, wz1 - WT, x + SW / 2, ly0, wz1 + 1.4), metal, { b: BODYB });
      add('B', box(x - SW / 2, 4, wz0 - 1.4, x + SW / 2, ly0, wz0 + WT), metal, { b: BODYB });
      for (var yy = 11; yy < ly0 - 3; yy += 11) add('B', [[ell([x, yy, wz1 + 1.4], [1.7, 1.7, 1.2])]], metal, { b: bnd([x, yy, wz1 + 1.4], 2), tex: function () { return { stud: 1 }; } });   // rivets
    });
    if (gold) {   /* GOLD: corner guards on the 4 vertical edges */
      var cg = 8, ct = 1.5;
      [[wx0, -1], [wx1, 1]].forEach(function (e) { var X = e[0], s = e[1];
        [[wz1, 1], [wz0, -1]].forEach(function (f) { var Z = f[0], t = f[1];
          add('B', box(Math.min(X, X - s * cg), 4, Math.min(Z, Z + t * ct), Math.max(X, X - s * cg), ly0, Math.max(Z, Z + t * ct)), MAT.gold, { b: BODYB });
          add('B', box(Math.min(X, X + s * ct), 4, Math.min(Z, Z - t * cg), Math.max(X, X + s * ct), ly0, Math.max(Z, Z - t * cg)), MAT.gold, { b: BODYB });
          add('B', [[ell([X + s * 0.6 - s * 4.5, ly0 - 6, Z + t * ct], [1.6, 1.6, 1.1])]], MAT.gold, { b: bnd([X, ly0 - 6, Z], 8), tex: function () { return { stud: 1 }; } });
          add('B', [[ell([X + s * 0.6 - s * 4.5, 10, Z + t * ct], [1.6, 1.6, 1.1])]], MAT.gold, { b: bnd([X, 10, Z], 8), tex: function () { return { stud: 1 }; } }); }); });
    }
    /* the lock plate with its keyhole (the light leaks through it) */
    var lpY0 = H - 34, lpY1 = ly0;
    add('B', box(-11, lpY0, wz1, 11, lpY1, wz1 + 2.2), metal, { b: BODYB, tex: function (p, n) {
      if (n[2] < 0.5) return null; var x = p[0], y = p[1];
      if ((Math.hypot(x, y - (lpY0 + 9)) < 1.9) || (Math.abs(x) < 0.85 && y > lpY0 + 4 && y < lpY0 + 9)) return { emis: 1 };   // keyhole
      if (Math.abs(x) > 9.2 || y < lpY0 + 1.6) return { dl: -0.12 };   // the plate's bevel
      if (Math.abs(Math.abs(x) - 7.5) < 1.1 && (Math.abs(y - (lpY0 + 3.5)) < 1.1)) return { stud: 1 };
      return null; } });
    add('B', box(-2.4, H - 17, wz1 + 2, 2.4, H - 12, RZ + 5.2), metal, { b: BODYB });   // the staple through the hasp
    /* back hinges */
    [-SX, SX].forEach(function (x) { add('B', [[slab(0, x - 5, x + 5), ecyl(0, H, -RZ, 2.4, 2.4)]], metal, { b: bnd([x, H, -RZ], 7) }); });

    /* the treasure inside: a glowing mound + coins + two gems */
    var mR = [W / 2 - WT - 0.5, 18, D / 2 - WT - 0.5], mC = [0, H - 9, 0];
    add('B', [[ell(mC, mR), slab(0, wx0 + WT, wx1 - WT), slab(2, wz0 + WT, wz1 - WT)]], MAT.glow, { emis: 1, b: bnd(mC, mR[0] + 1), noShadow: true });
    var coins = 0, tries = 0;
    while (coins < 130 && tries < 6000) {
      tries++; var u = hash(tries, 3, 91) * 2 - 1, v = hash(tries, 5, 92) * 2 - 1; if (u * u + v * v > 0.9) continue;
      var cx = u * mR[0], cz = v * mR[2], q = 1 - u * u - v * v, cyy = mC[1] + mR[1] * Math.sqrt(q);
      if (cyy < H - 3) continue;
      var nn = nrm([cx / (mR[0] * mR[0]), (cyy - mC[1]) / (mR[1] * mR[1]), cz / (mR[2] * mR[2])]);
      nn = nrm([nn[0] + (hash(tries, 7, 1) - 0.5) * 1.1, nn[1] + 0.2, nn[2] + (hash(tries, 8, 1) - 0.5) * 1.1]);
      var t1 = nrm(Math.abs(nn[0]) < 0.9 ? [1 - nn[0] * nn[0], -nn[0] * nn[1], -nn[0] * nn[2]] : [0, 1, 0]), t2 = [nn[1] * t1[2] - nn[2] * t1[1], nn[2] * t1[0] - nn[0] * t1[2], nn[0] * t1[1] - nn[1] * t1[0]];
      var cc = [cx, cyy + 0.3, cz];
      add('B', [[ell(cc, [4.4, 1.1, 4.4], [t1, nn, t2])]], MAT.gold, { b: bnd(cc, 4), tex: (function (C, N) { return function (p, n) { var dd = [p[0] - C[0], p[1] - C[1], p[2] - C[2]], h = dot(dd, N), rr = Math.hypot(dd[0] - N[0] * h, dd[1] - N[1] * h, dd[2] - N[2] * h); return { dl: (rr > 2.9 && rr < 3.6) ? -0.16 : rr < 1.3 ? 0.06 : 0, coin: 1 }; }; })(cc, nn) });
      coins++;
    }
    var FAC = []; for (var a = 0; a < 8; a++) { var aa = a * PI / 4 + PI / 8; FAC.push(nrm([Math.cos(aa) * 0.75, 0.62, Math.sin(aa) * 0.75])); FAC.push(nrm([Math.cos(aa + PI / 8) * 0.8, -0.55, Math.sin(aa + PI / 8) * 0.8])); } FAC.push([0, 1, 0]);
    function facet(n) { var best = FAC[0], bd = -2; for (var i = 0; i < FAC.length; i++) { var dd = dot(FAC[i], n); if (dd > bd) { bd = dd; best = FAC[i]; } } return best; }
    var tilt1 = [[0.94, 0.34, 0], [-0.34, 0.94, 0], [0, 0, 1]], tilt2 = [[0.95, -0.3, 0.1], [0.3, 0.95, 0], [-0.1, 0, 0.99]];
    add('B', [[ell([-22, H + 13, 4], [6.5, 5.2, 6.5], tilt1)]], MAT.ruby, { facet: function (n) { return facet(n); }, b: bnd([-22, H + 13, 4], 8) });
    add('B', [[ell([24, H + 11, -3], [5.2, 4.4, 5.2], tilt2)]], MAT.teal, { facet: function (n) { return facet(n); }, b: bnd([24, H + 11, -3], 7) });

    /* ---------- the lid (frame L: origin = the top centre of the body when closed, y up) ---------- */
    var LIDB = bnd([0, 14, 0], Math.hypot(EX + 4, 22, RZ + 6));
    function staves(p, n, inner) {
      var yc = LIP, ry = inner ? DRY - LT : DRY, rz = inner ? RZ - LT : RZ;
      if (Math.abs(n[0]) > 0.6) {   // the end panels: horizontal planks
        var k = Math.floor((p[1] + 2) / 8.5), f = p[1] + 2 - k * 8.5; return { dl: (f > 7.3 ? -0.4 : f < 1.3 ? 0.1 : 0) + (hash(k, 4, 2) - 0.5) * 0.1 };
      }
      if (p[1] < yc) { var f2 = p[1]; return { dl: f2 > yc - 1.2 ? -0.3 : 0 }; }
      var ph = Math.atan2(p[2] / rz, (p[1] - yc) / ry), arc = ph * (ry + rz) / 2, sw = 9.2, k2 = Math.floor(arc / sw + 0.5), f3 = arc - (k2 - 0.5) * sw, dl = (hash(k2, inner ? 5 : 6, 3) - 0.5) * 0.1;
      if (f3 < 1.2) dl -= 0.4; else if (f3 > sw - 1.3) dl += 0.1;
      var gx = Math.floor((p[0] + hash(k2, 2, 2) * 30) / 8), g = hash(gx, k2, 12); if (g > 0.75 && Math.abs(f3 - sw * (0.35 + 0.3 * hash(gx, k2, 6))) < 0.7) dl -= 0.15;
      return { dl: dl };
    }
    var lidO = dome(-EX, EX, RZ, DRY, 0, LIP), lidI = dome(-EX + LT, EX - LT, RZ - LT, DRY - LT, -1, LIP + 1);
    var lidP = add('L', lidO, wood, { hole: lidI, b: LIDB, tex: function (p, n, inner) { var r = staves(p, n, inner); if (inner) r.m = MAT.inside; return r; } });
    /* lid lip band (metal, proud) */
    var bandO = box(-EX - 1.3, 0, -RZ - 1.3, EX + 1.3, LIP, RZ + 1.3), bandI = box(-EX + LT, -1, -RZ + LT, EX - LT, LIP + 1, RZ - LT);
    add('L', bandO, metal, { hole: bandI, b: LIDB, tex: function (p, n) { var a = Math.abs(n[2]) > 0.5 ? p[0] : p[2], k = ((a % 12) + 12) % 12; if (n[1] < -0.5) return { dl: -0.1 }; if (Math.abs(n[1]) < 0.5 && Math.abs(p[1] - 3) < 1.0 && k < 1.3 && (Math.abs(n[2]) < 0.5 || Math.abs(p[0]) > 12)) return { stud: 1 }; return { dl: p[1] > LIP - 1.1 ? 0.1 : p[1] < 1 ? -0.1 : 0 }; } });
    /* straps over the dome */
    var outerHole = dome(-EX - 9, EX + 9, RZ, DRY, -1, LIP + 1);
    [-SX, SX].forEach(function (x) {
      add('L', dome(x - SW / 2, x + SW / 2, RZ + 1.4, DRY + 1.4, LIP - 0.5, 0.5), metal, { hole: outerHole, b: LIDB, tex: function (p, n) { var ph = Math.atan2(p[2] / RZ, (p[1] - LIP) / DRY), s = ph * 30; var k = ((s % 9) + 9) % 9; if (Math.abs(p[0] - x) < 1.3 && k < 1.2 && gold) return { stud: 1 }; return null; } });
      if (gold) { var ga = 0.62, gp = [x, LIP + Math.cos(ga) * (DRY + 2.6), Math.sin(ga) * (RZ + 2.6)]; add('L', [[ell(gp, [2.8, 2.8, 2.0], [[1, 0, 0], [0, Math.cos(ga), Math.sin(ga)], [0, -Math.sin(ga), Math.cos(ga)]])]], MAT.teal, { facet: facet, b: bnd(gp, 4) }); }
      else { [0.25, 0.75, 1.2].forEach(function (aa) { var rp = [x, LIP + Math.cos(aa) * (DRY + 1.6), Math.sin(aa) * (RZ + 1.6)]; add('L', [[ell(rp, [1.6, 1.6, 1.6])]], metal, { b: bnd(rp, 2), tex: function () { return { stud: 1 }; } }); }); }
    });
    if (gold) {   /* GOLD: edging along both arches (over the arc and round onto the end panel) */
      [-1, 1].forEach(function (s) {
        var xa = s > 0 ? EX - 3.4 : -EX - 1, xb = s > 0 ? EX + 1 : -EX + 3.4;
        add('L', dome(xa, xb, RZ + 1.2, DRY + 1.2, LIP - 0.5, 0.5), MAT.gold, { hole: outerHole, b: LIDB });
        var xe0 = s > 0 ? EX : -EX - 1.0, xe1 = s > 0 ? EX + 1.0 : -EX;
        add('L', dome(xe0, xe1, RZ + 1.2, DRY + 1.2, LIP - 0.5, 0.5), MAT.gold, { hole: dome(xe0 - 1, xe1 + 1, RZ - 3.6, DRY - 3.6, -1, LIP + 1.5), b: LIDB, tex: function (p, n) { var ph = Math.atan2(p[2] / RZ, (p[1] - LIP) / DRY), k = (((ph * 30) % 10) + 10) % 10; if (Math.abs(n[0]) > 0.5 && k < 1.4 && Math.hypot(p[2] / RZ, (p[1] - LIP) / DRY) > 0.92) return { stud: 1 }; return null; } });
      });
    }
    /* A's heavy hinged hasp hanging from the lid lip */
    var hz0 = RZ + 1.3, hz1 = RZ + 3.8;
    add('L', [[slab(0, -7.5, 7.5), slab(1, -19, 2), slab(2, hz0, hz1)], [ell([0, -19, (hz0 + hz1) / 2], [7.5, 4.5, 1.25])]], metal, { b: bnd([0, -8, RZ + 3], 16), tex: function (p, n) {
      if (n[2] < 0.5) return null; var x = p[0], y = p[1];
      if (Math.abs(x) < 2.6 && y > -17.6 && y < -11.4) return { hole: 1 };   // the slot (the staple shows through)
      if (Math.abs(x) > 5.9 || y < -21.5) return { dl: 0.12 * (x < 0 ? 1 : -1) };   // the bevel edge, lit left
      if (gold && Math.abs(x) < 3.3 && Math.abs(y + 5) < 3.3 && Math.abs(x) + Math.abs(y + 5) < 4) return { ruby: 1 };
      if (Math.abs(Math.abs(x) - 4.3) < 0.9 && Math.abs(y + 0.5) < 0.9) return { stud: 1 };
      return null; } });
    add('L', [[slab(0, -8.5, 8.5), ecyl(0, 2.2, (hz0 + hz1) / 2, 2.7, 2.7)]], metal, { b: bnd([0, 2, RZ + 2.5], 10) });   // the knuckle
    if (gold) add('L', [[ell([0, -5, hz1 + 0.6], [3.0, 3.0, 1.5])]], MAT.ruby, { facet: function (n) { return facet([n[0], n[2], -n[1]]).map(function (v, i, a) { return [a[0], -a[2], a[1]][i]; }); }, b: bnd([0, -5, hz1], 4) });
    return { P: P, ang: ang };
  }

  /* ---------------- frames ---------------- */
  function lidXf(ang) { var c = Math.cos(ang), s = Math.sin(ang);
    return { toL: function (p) { var y = p[1] - H, z = p[2] + RZ; return [p[0], y * c - z * s, y * s + z * c - RZ]; },
      dirL: function (d) { return [d[0], d[1] * c - d[2] * s, d[1] * s + d[2] * c]; },
      nW: function (n) { return [n[0], n[1] * c + n[2] * s, -n[1] * s + n[2] * c]; } }; }

  function trace(M, X, o, d, tmin, tmax, any, skipEmis) {
    var oL = X.toL(o), dL = X.dirL(d), best = null, bt = tmax, P = M.P;
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; if (skipEmis && p.noShadow) continue; var L = p.frame === 'L', oo = L ? oL : o, dd = L ? dL : d;
      if (p.b) { var q = [oo[0] - p.b.c[0], oo[1] - p.b.c[1], oo[2] - p.b.c[2]], bb = dot(q, dd), cc = dot(q, q) - p.b.r * p.b.r, disc = bb * bb - cc; if (disc < 0) continue; var tf = -bb + Math.sqrt(disc); if (tf < tmin) continue; if (-bb - Math.sqrt(disc) > bt) continue; }
      var h = hitPrim(p, oo, dd, tmin); if (!h || h[0] >= bt) continue;
      if (any) return true; bt = h[0]; best = { t: h[0], nL: h[1], p: p, inner: h[2] };
    }
    if (any) return false;
    if (best) { var pl = best.p.frame === 'L'; best.loc = pl ? [oL[0] + dL[0] * best.t, oL[1] + dL[1] * best.t, oL[2] + dL[2] * best.t] : [o[0] + d[0] * best.t, o[1] + d[1] * best.t, o[2] + d[2] * best.t]; best.nW = pl ? X.nW(best.nL) : best.nL; }
    return best;
  }

  /* ---------------- geometry + light bake for one (finish, lid angle) ---------------- */
  var LIDS = { 0: 1.4, 8: 8, 35: 35, 100: 100 };
  function bakeGeo(fin, lidDeg) {
    var ang = (lidDeg <= 0 ? 2.4 : lidDeg) * PI / 180, M = build(fin, ang), X = lidXf(ang), w = CW, h = CH, n = w * h;
    var S = SC.make(w, h, OX, OY), dir = toWorld([0, 0, -1]);
    var G = { w: w, h: h, mat: new Int8Array(n).fill(-1), key: new Float32Array(n), env: new Float32Array(n), spec: new Uint8Array(n), inner: new Float32Array(n), emis: new Float32Array(n), flag: new Uint8Array(n), fl: new Uint8Array(n), T: new Float32Array(n).fill(1e9), part: new Int16Array(n).fill(-1), deckSh: new Float32Array(n), deckLt: new Float32Array(n), ny: new Float32Array(n), dl: new Float32Array(n) };
    var open = clamp(lidDeg / 100, 0, 1), LP = [0, H + 15 - 4 * open, 2], LPOW = 1.0, LEAK = [0, H - 25, D / 2 + 7], leakPow = lidDeg <= 0 ? 0.9 : lidDeg <= 8 ? 0.6 : lidDeg <= 35 ? 0.3 : 0;
    var hinge = X;
    function innerAt(P, N, self) {   // the coloured light at a world point with normal N
      var v = [LP[0] - P[0], LP[1] - P[1], LP[2] - P[2]], dist = Math.hypot(v[0], v[1], v[2]), l = [v[0] / dist, v[1] / dist, v[2] / dist], nd = dot(N, l), I = 0;
      if (nd > 0) { var o = [P[0] + N[0] * 0.35, P[1] + N[1] * 0.35, P[2] + N[2] * 0.35]; if (!trace(M, hinge, o, l, 0.05, dist - 0.5, true, true)) I = LPOW * (0.4 + 0.6 * nd) / (1 + Math.pow(dist / 44, 2)) * 2.4; }
      if (leakPow > 0) { var v2 = [LEAK[0] - P[0], LEAK[1] - P[1], LEAK[2] - P[2]], d2 = Math.hypot(v2[0], v2[1], v2[2]), l2 = [v2[0] / d2, v2[1] / d2, v2[2] / d2], nd2 = dot(N, l2);
        if (nd2 > 0) { var o2 = [P[0] + N[0] * 0.35, P[1] + N[1] * 0.35, P[2] + N[2] * 0.35]; if (!trace(M, hinge, o2, l2, 0.05, d2 - 0.3, true, true)) I += leakPow * nd2 / (1 + Math.pow(d2 / 11, 2)); } }
      return I;
    }
    for (var py = 0; py < h; py++) for (var px = 0; px < w; px++) {
      var i = py * w + px, o = toWorld([px + 0.5 - OX, -(py + 0.5 - OY), 400]);
      var hit = trace(M, X, o, dir, 0, 1e9, false, false);
      if (!hit) {   /* the deck plane y = 0 */
        if (dir[1] >= 0) continue; var td = -o[1] / dir[1], Pd = [o[0] + dir[0] * td, 0, o[2] + dir[2] * td];
        var ex = Math.max(0, Math.abs(Pd[0]) - (W / 2 + 1.6)), ez = Math.max(0, Math.abs(Pd[2]) - (D / 2 + 1.6)), dd = Math.hypot(ex, ez);
        if (dd > 70) continue;
        var shd = 0; if (dd < 2) shd = 0.62; else if (dd < 5) shd = 0.44; else if (dd < 9) shd = 0.24;
        if (dd < 60 && trace(M, X, [Pd[0], 0.2, Pd[2]], KEY, 0.05, 1e9, true, true)) shd = Math.max(shd, 0.3);
        G.deckSh[i] = shd;
        var lt = innerAt(Pd, [0, 1, 0]), r0 = Math.hypot(Pd[0] / (W / 2 + 4), Pd[2] / (D / 2 + 4));
        lt += (0.05 + 0.5 * open) / (1 + Math.pow(Math.max(0, r0 - 1) * 3, 2)) * (r0 > 0.98 ? 1 : 0);
        G.deckLt[i] = lt; continue;
      }
      var p = hit.p, nW = nrm(hit.nW), tx = p.tex ? p.tex(hit.loc, hit.nL, hit.inner) : null, m = p.m, Pw = [o[0] + dir[0] * hit.t, o[1] + dir[1] * hit.t, o[2] + dir[2] * hit.t];
      if (tx && tx.m !== undefined) m = tx.m;
      if (tx && tx.ruby) m = MAT.ruby;
      if (p.facet) { var fl = p.frame === 'L' ? X.nW(p.facet(hit.nL)) : p.facet(nW); nW = nrm(fl); }
      if (tx && tx.hole) { G.flag[i] = 4; }   // the hasp slot: shade as a dark recess
      G.mat[i] = m; G.fl[i] = p.frame === 'L' ? 1 : 0; G.T[i] = hit.t; G.part[i] = p.id; G.ny[i] = nW[1]; G.dl[i] = tx && tx.dl ? tx.dl : 0;
      S.put(i, -hit.t, m, nW[0], nW[1], nW[2], hit.loc[0], hit.loc[1], p.id);
      if (p.emisOnly) {   /* the glowing mound: brighter toward the top centre */
        var rr = Math.hypot(Pw[0] / (W / 2), Pw[2] / (D / 2)), e = clamp((Pw[1] - (H - 9)) / 18, 0, 1) * 0.5 + (1 - rr) * 0.5; G.emis[i] = 1 + e; continue; }
      if (tx && tx.emis) { G.emis[i] = 2.5; continue; }
      if (tx && tx.stud) G.flag[i] = 1;
      if (tx && tx.coin) G.flag[i] = 2;
      /* key light with a cast shadow */
      var nd = dot(nW, KEY), wrap = 0.2, dif = Math.max(0, (nd + wrap) / (1 + wrap)), lit = 1;
      if (nd > -0.1) { var so = [Pw[0] + nW[0] * 0.4, Pw[1] + nW[1] * 0.4, Pw[2] + nW[2] * 0.4]; if (trace(M, X, so, KEY, 0.05, 1e9, true, true)) lit = 0; } else lit = 0;
      var fill = 0.5 + 0.5 * nW[1];
      G.key[i] = 0.14 + 0.22 * fill + 0.68 * dif * (lit ? 1 : 0.18); if (m === MAT.inside) G.key[i] = 0.12 + 0.16 * fill + 0.22 * dif;
      if (METAL[m] || GEM[m]) {   /* env reflection: dusk sky above (bright), horizon, deck below (dark) */
        var vd = dot(nW, VIEW), r = [2 * vd * nW[0] - VIEW[0], 2 * vd * nW[1] - VIEW[1], 2 * vd * nW[2] - VIEW[2]], ry = r[1] + r[0] * -0.25;
        var env = ry > 0.55 ? 1.0 : ry > 0.22 ? 0.78 : ry > -0.08 ? 0.52 : ry > -0.4 ? 0.3 : 0.16;
        G.env[i] = env * (lit ? 1 : 0.55);
        var hv = nrm([KEY[0] + VIEW[0], KEY[1] + VIEW[1], KEY[2] + VIEW[2]]), nh = dot(nW, hv);
        if (lit && nh > (m === MAT.gold ? 0.975 : 0.985)) G.spec[i] = 2; else if (lit && nh > (m === MAT.gold ? 0.93 : 0.95)) G.spec[i] = 1;
      }
      G.inner[i] = innerAt(Pw, nW);
      if (open > 0.2 && (m === MAT.inside || p.frame === 'L')) {   /* bounce: the lit treasure lights the lid's inside softly (no shadow) */
        var bv = [-Pw[0] * 0.5, H + 4 - Pw[1], -Pw[2]], bd = Math.hypot(bv[0], bv[1], bv[2]), bn = (nW[0] * bv[0] + nW[1] * bv[1] + nW[2] * bv[2]) / bd;
        if (bn > 0) G.inner[i] += 0.75 * open * bn / (1 + Math.pow(bd / 46, 2)); }
    }
    /* crevice AO + inner lines from the depth buffer (as SCULPT.bake) */
    var AO = new Float32Array(n), LINE = new Uint8Array(n), Z = S.Z;
    for (py = 0; py < h; py++) for (px = 0; px < w; px++) { i = py * w + px; if (G.mat[i] < 0) continue; var occ = 0, zz = Z[i];
      for (var a = 0; a < 8; a++) { var ca = Math.cos(a * 0.785), sa = Math.sin(a * 0.785); for (var rr2 = 2; rr2 <= 6; rr2 += 4) { var ax = Math.round(px + ca * rr2), ay = Math.round(py + sa * rr2); if (ax < 0 || ay < 0 || ax >= w || ay >= h) continue; var aq = ay * w + ax; if (G.mat[aq] >= 0) occ += clamp((Z[aq] - zz - 1) / 10, 0, 1); } }
      AO[i] = occ / 16;
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (q) { var qx = px + q[0], qy = py + q[1]; if (qx < 0 || qy < 0 || qx >= w || qy >= h) return; var j = qy * w + qx; if (G.mat[j] >= 0 && Z[j] - zz > 2.2 && G.part[j] !== G.part[i]) LINE[i] = 1; });
    }
    var SEAM = new Uint8Array(n), seamK = lidDeg <= 0 ? 2 : lidDeg <= 8 ? 3 : 0;
    if (seamK) for (px = 0; px < w; px++) for (py = 1; py < h; py++) { i = py * w + px; if (G.mat[i] < 0 || G.fl[i] || !G.fl[i - w]) continue; if (G.emis[i]) continue;
      for (var s2 = 0; s2 < seamK && py + s2 < h; s2++) { var j2 = i + s2 * w; if (G.mat[j2] < 0 || G.fl[j2]) break; SEAM[j2] = s2 + 1; } }
    G.AO = AO; G.LINE = LINE; G.S = S; G.SEAM = SEAM;
    return G;
  }

  /* ---------------- colour one baked geometry with one rarity ---------------- */
  var RGBR = {}; Object.keys(RAMPS).forEach(function (k) { RGBR[k] = RAMPS[k].map(hex); });
  var INKC = hex(INK);
  function q4(v, steps) { return Math.floor(clamp(v, 0, 1.6) * steps + 0.5) / steps; }
  function colour(G, rar) {
    var w = G.w, h = G.h, n = w * h, LR = lightRamp(rar).map(hex), lc = hex(RHEX[rar]), cal = rar === 'calamity';
    var chest = document.createElement('canvas'); chest.width = w; chest.height = h; var cg = chest.getContext('2d'), im = cg.createImageData(w, h), d = im.data;
    var under = document.createElement('canvas'); under.width = w; under.height = h; var ug = under.getContext('2d'), uim = ug.createImageData(w, h), ud = uim.data;
    for (var i = 0; i < n; i++) {
      var m = G.mat[i], o4 = i * 4;
      if (m < 0) {
        /* deck overlays: banded shadow (dark ink-violet) and banded inner light */
        var sh = G.deckSh[i], lt = q4(G.deckLt[i] * 0.95, 4), c, a = 0;
        if (lt >= 0.25) { var li = lt >= 1 ? 3 : lt >= 0.75 ? 2 : lt >= 0.5 ? 1 : 0; c = li >= 2 ? LR[3] : LR[2]; a = [0.18, 0.3, 0.42, 0.55][li]; if (sh > 0.3) a *= 0.6; }
        if (sh > 0 && a < 0.2) { c = cal ? hex('#0B1026') : [14, 10, 30]; a = sh; }
        if (a > 0) { ud[o4] = c[0]; ud[o4 + 1] = c[1]; ud[o4 + 2] = c[2]; ud[o4 + 3] = Math.round(a * 255); }
        continue;
      }
      var col;
      if (G.emis[i] > 0) {   /* emissive: the mound, the keyhole */
        var e = G.emis[i]; var ei = e >= 2 ? 4 : e >= 1.85 ? 4 : e >= 1.62 ? 3 : e >= 1.32 ? 2 : 1;
        if (G.LINE[i]) ei = Math.max(0, ei - 2);
        col = LR[ei];
      } else {
        var name = MATN[m], R = RGBR[name], N = R.length, lum;
        if (METAL[m] || GEM[m]) lum = 0.35 * G.key[i] + 0.65 * G.env[i]; else lum = G.key[i];
        lum = lum * (1 - 0.7 * G.AO[i]) + G.dl[i];
        if (G.flag[i] === 4) lum = 0.02;
        if (GEM[m]) lum = 1 - lum * 0.8 + 0.1;   // gems: dark on the lit side, bright where light passes through
        var idx = clamp(Math.round(lum * (N - 1)), 0, N - 1);
        if (G.flag[i] === 1) idx = clamp(idx + (G.ny[i] > 0.3 || G.key[i] > 0.5 ? 2 : -1), 0, N - 1);   // studs and rivets pop
        if (G.LINE[i]) idx = Math.max(0, Math.min(idx - 2, 1));
        col = R[idx];
        if (G.spec[i] === 2 && HI[name]) col = hex(HI[name]); else if (G.spec[i] === 1) col = R[N - 1];
        /* the inner light: banded, added in the rarity colour */
        var I = q4(G.inner[i] * (0.9 + 0.2 * ALB[m]), 4);
        if (I > 0) {
          var alb = R[Math.min(N - 1, idx + 2)], lcol = LR[2], kk = I * ALB[m];   // light x albedo (the surface's own lit colour) + a little pure light
          col = [col[0] * (1 - 0.25 * Math.min(1, I)) + (alb[0] * lcol[0] / 255 * 1.7 + lcol[0] * 0.22) * kk, col[1] * (1 - 0.25 * Math.min(1, I)) + (alb[1] * lcol[1] / 255 * 1.7 + lcol[1] * 0.22) * kk, col[2] * (1 - 0.25 * Math.min(1, I)) + (alb[2] * lcol[2] / 255 * 1.7 + lcol[2] * 0.22) * kk];
          if (I >= 1.5 && G.spec[i] && (METAL[m] || m === MAT.gold)) col = LR[4];
        }
      }
      if (G.SEAM[i]) col = G.SEAM[i] === 1 ? LR[4] : G.SEAM[i] === 2 ? LR[3] : LR[2];
      d[o4] = clamp(Math.round(col[0]), 0, 255); d[o4 + 1] = clamp(Math.round(col[1]), 0, 255); d[o4 + 2] = clamp(Math.round(col[2]), 0, 255); d[o4 + 3] = 255;
    }
    /* outline: the game's ink outside the silhouette */
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var j = y * w + x; if (G.mat[j] >= 0) continue;
      if ((x > 0 && G.mat[j - 1] >= 0) || (x < w - 1 && G.mat[j + 1] >= 0) || (y > 0 && G.mat[j - w] >= 0) || (y < h - 1 && G.mat[j + w] >= 0)) { var q = j * 4; d[q] = INKC[0]; d[q + 1] = INKC[1]; d[q + 2] = INKC[2]; d[q + 3] = 255; ud[q + 3] = 0; } }
    /* sky rim: the top-left silhouette pixels facing the key get one warm step */
    cg.putImageData(im, 0, 0); ug.putImageData(uim, 0, 0);
    return { chest: chest, under: under };
  }

  /* the focal glow: hard rings of the rarity light rising from the open chest (drawn BEHIND the chest, like the Maw's lure) */
  function glow(rar, lidDeg) {
    var c = document.createElement('canvas'); c.width = CW; c.height = CH; if (lidDeg < 8) return c; var g = c.getContext('2d'), LR = lightRamp(rar), cpos = toView([0, H + 14, 0]), cx = OX + cpos[0], cyy = OY - cpos[1];
    var k = lidDeg >= 100 ? 1 : lidDeg >= 35 ? 0.72 : 0.42, rings = [[62, 0.08, 2], [47, 0.12, 2], [34, 0.17, 3], [23, 0.22, 3]];
    rings.forEach(function (r) { var R = Math.round(r[0] * k); g.globalAlpha = r[1]; g.fillStyle = LR[r[2]]; for (var yy = -R; yy <= R; yy++) { var hw = Math.floor(Math.sqrt(R * R - yy * yy)); g.fillRect(Math.round(cx - hw), Math.round(cyy - 10 + yy * 0.9), hw * 2, 1); } });
    g.globalAlpha = 1; return c;
  }

  /* ---------------- the cache + API ---------------- */
  var GEO = {}, OUT = {}, T0 = performance.now(), bakeMs = { geo: 0, colour: 0 };
  function geo(fin, lid) { var k = fin + ':' + lid; if (!GEO[k]) { var t = performance.now(); GEO[k] = bakeGeo(fin, lid); bakeMs.geo += performance.now() - t; } return GEO[k]; }
  function layers(rar, lid, fin) {
    lid = +lid || 0; fin = fin === 'reg' || fin === 'regular' ? 'reg' : 'gold'; rar = RAR.indexOf(rar) >= 0 ? rar : 'common';
    var k = rar + ':' + lid + ':' + fin; if (OUT[k]) return OUT[k];
    var G = geo(fin, lid), t = performance.now(), c = colour(G, rar); bakeMs.colour += performance.now() - t;
    return (OUT[k] = { chest: c.chest, under: c.under, over: glow(rar, lid), ox: OX, oy: OY, w: CW, h: CH });
  }
  /* frame(rar, lid, fin) -> one art-px canvas: the glow, the deck light and shadow, the chest. opts.bare = the chest only */
  function frame(rar, lid, fin, opts) { var L = layers(rar, lid, fin); if (opts && opts.bare) return L.chest; var c = document.createElement('canvas'); c.width = CW; c.height = CH; var g = c.getContext('2d'); g.drawImage(L.over, 0, 0); g.drawImage(L.under, 0, 0); g.drawImage(L.chest, 0, 0); return c; }
  var API = { ready: false, bakeMs: bakeMs, RAR: RAR, RHEX: RHEX, LIDS: [0, 8, 35, 100], frame: frame, layers: layers, ox: OX, oy: OY, w: CW, h: CH, lightRamp: lightRamp };
  window.HEROCHEST = API;
  /* bake everything at load: 2 finishes x 4 lids (geometry + light), x 7 rarities (colour) */
  API.bakeAll = function () { var t = performance.now(); ['gold', 'reg'].forEach(function (f) { API.LIDS.forEach(function (l) { RAR.forEach(function (r) { layers(r, l, f); }); }); }); bakeMs.total = performance.now() - t; API.ready = true; return bakeMs; };
})();
