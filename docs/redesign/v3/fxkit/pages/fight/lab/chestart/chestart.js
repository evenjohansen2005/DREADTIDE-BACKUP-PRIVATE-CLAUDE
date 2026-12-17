/* CHESTART (brief 122, experiment E12; Opus 5.5 helper, 2026-12-16). THE CHEST ART PASS: three chest designs x two tiers, drawn as pixel art
   by a tiny ruled-surface rasterizer, with a frame-by-frame OPENING (the lid is re-drawn at each hinge angle, never a rotated bitmap).
   window.CHESTART = { designs, tiers, draw(ctx, design, tier, x, y, opts), frames(design, tier), render(design, tier, size, pose), sprite(...) }
   Craft rules (docs/reports/Pixel art and 2D production craft.md), where they live in this file:
   - ONE LIGHT (top, from the front-left): shade() picks d / m / l from the surface normal (tops l, fronts m, faces turned away d);
     raised parts get a lit edge on the top / left and an ink edge on the bottom / right (lines()).
   - RAMPS: RAMP below, per material [ink, d, m, l, h], value rising, hue turning warm as it brightens, saturation peaking mid-ramp.
     Wood never reaches h (only metal, gems and glints do: "think in materials").
   - CLUSTERS: plank seams, grain dashes (3-8 px), rivets (2x2: one glint + a lit pair + a dark pair), barnacles, rope twists are motifs,
     never per-pixel noise; single pixels only as deliberate glints.
   - OUTLINE: computed AFTER compositing, 1 art px, the darkest step of the touching material (never #000).
   - No dither, no alpha inside a sprite, no pillow shading (no inset rings: the shade comes from the normal, not from the distance to the edge).
   Geometry: art px. A chest is surfaces extruded along x; each has a profile in (z = depth, y = up). Camera: front view with a thin strip of top
   (a point d px further back sits P*d px higher). The lid is a closed profile that rotates about the hinge (back top edge of the body). */
(function () {
  'use strict';
  var P = 0.3, LY = 0.848, LZ = 0.529;

  /* ---------------- ramps: [ink, d, m, l, h] (hue-shifted, from the game's chest family in chest/chests.js C + PAL) ---------------- */
  var RAMP = {
    oak: ['#1e0d0c', '#4a2a1c', '#7a4a28', '#a86e38', '#d8a45a'],
    walnut: ['#170707', '#3c1712', '#6a3020', '#985030', '#cc8048'],
    inside: ['#0c0606', '#1c0f0b', '#2c1a12', '#44281a', '#6a3e24'],
    iron: ['#0b0c16', '#262a3a', '#4a5064', '#7e8698', '#d0d4da'],
    gold: ['#2a0e04', '#9a4c0c', '#e09622', '#ffd040', '#fff4b8'],
    rope: ['#26160a', '#6a4a1e', '#a8823e', '#d8b874', '#f0dca0'],
    drift: ['#0e1216', '#343a38', '#5e6256', '#8c8a72', '#bcb498'],
    barn: ['#121816', '#3a443e', '#6e7a68', '#a0aa90', '#d4d8c4'],
    kelp: ['#081208', '#163012', '#2e5a1e', '#4a8a2c', '#7ab040'],
    ruby: ['#2a0006', '#7a0a18', '#d0182a', '#ff5a4a', '#ffd0c0'],
    teal: ['#061e26', '#1a6a78', '#36a6aa', '#86f2e0', '#e8fffa'],
    glowC: ['#1c2030', '#6c7890', '#a4b0c4', '#C8D0DC', '#f4f8ff'],   // COMMON light (tier hex at l)
    glowL: ['#3a1a04', '#c8780c', '#f0a820', '#FFD23C', '#fff6cc']    // LEGENDARY light (tier hex at l)
  };
  var MAXT = { oak: 3, walnut: 3, drift: 3, inside: 3, rope: 3, kelp: 3, barn: 4, iron: 4, gold: 4, ruby: 4, teal: 4, glowC: 4, glowL: 4 };
  var TIERS = { regular: { glow: 'glowC', rarity: 'COMMON', hex: '#C8D0DC' }, gold: { glow: 'glowL', rarity: 'LEGENDARY', hex: '#FFD23C' } };
  var RGB = {}; Object.keys(RAMP).forEach(function (k) { RGB[k] = RAMP[k].map(function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }); });
  function hash(a, b, c) { var h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var R = Math.round;

  /* ---------------- the rasterizer ---------------- */
  function Buf(w, h, cx, floorY, Dref) { this.w = w; this.h = h; this.cx = cx; this.floorY = floorY; this.Dref = Dref; var n = w * h;
    this.dep = new Float32Array(n).fill(-1e9); this.mat = new Array(n); this.tone = new Int8Array(n); this.part = new Int32Array(n).fill(-1); this.nl = new Uint8Array(n); }
  function shade(T, lam) { if (T.a != null) return T.a; if (T.spec) return 4; var b = lam >= 0.8 ? 3 : lam >= 0.4 ? 2 : 1; return clamp(b + (T.t || 0), 1, MAXT[T.m] || 3); }
  /* S = { pts: [[z, y], ...] (local), pivot: [z, y] (world), th: deg, ext(ly, s, seg, lz) -> [x0, x1] | null, tex(x, s, ly, seg, back, lz) -> T | null, id, bias }
     T = { m: material, t: tone offset, a: absolute tone, spec, p: sub-part id (a new part draws a line where it is raised), r: raise (depth bias), nl: no line } */
  Buf.prototype.splat = function (S) {
    var pts = S.pts, th = (S.th || 0) * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), pv = S.pivot || [0, 0], cum = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], dz = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dz, dy); if (!len) continue;
      var nz = dy / len, ny = -dz / len, rz = nz * c - ny * s, ry = nz * s + ny * c, back = rz + ry * P < 0, lam = (back ? -1 : 1) * (ry * LY + rz * LZ);
      var steps = Math.max(1, Math.ceil(len * 4));
      for (var k = 0; k <= steps; k++) {
        var u = k / steps, lz = a[0] + dz * u, ly = a[1] + dy * u, ss = cum + len * u, wz = lz * c - ly * s + pv[0], wy = lz * s + ly * c + pv[1];
        var sy = R(this.floorY - wy - (this.Dref - wz) * P), depth = wz + wy * P; if (sy < 0 || sy >= this.h) continue;
        var e = S.ext(ly, ss, i, lz); if (!e) continue;
        for (var x = e[0]; x <= e[1]; x++) { var sx = this.cx + x; if (sx < 0 || sx >= this.w) continue;
          var T = S.tex(x, ss, ly, i, back, lz); if (!T) continue;
          var d = depth + (T.r || 0) + (S.bias || 0), idx = sy * this.w + sx; if (d <= this.dep[idx]) continue;
          this.dep[idx] = d; this.mat[idx] = T.m; this.part[idx] = S.id * 64 + (T.p || 0); this.tone[idx] = shade(T, lam); this.nl[idx] = T.nl ? 1 : 0; }
      }
      cum += len;
    }
  };
  /* internal lines (one px, on the FAR pixel): where a raised part meets its ground. Lit side (the part is right of / below this px): one step darker;
     shadow side (the part is left of / above): the ink. Then the 1 px outer outline in the ink of the touching material. */
  var WOOD = { oak: 1, walnut: 1, drift: 1 };
  Buf.prototype.toCanvas = function (opt) {
    opt = opt || {}; var w = this.w, h = this.h, tone = Int8Array.from(this.tone), mat = this.mat, dep = this.dep, part = this.part, nl = this.nl, x, y, i;
    var N = [[-1, 0, 0], [0, -1, 0], [1, 0, 1], [0, 1, 1]];   // dx, dy, lit side?
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (!mat[i] || nl[i]) continue;
      for (var k = 0; k < 4; k++) { var X = x + N[k][0], Y = y + N[k][1]; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; var j = Y * w + X;
        if (!mat[j] || part[j] === part[i] || nl[j] || dep[j] - dep[i] < 0.6) continue;
        if (N[k][2]) { if (tone[i] > 1) tone[i] = Math.max(1, this.tone[i] - 1); } else tone[i] = 0; } }
    /* the dusk sky's warm rim: the top silhouette row of wood takes h, the left one l; metal on the top silhouette takes h. The gold SHEEN: a 2 px
       diagonal glint that sweeps across every gold part (opt.sheen = its position; the idle moves it). */
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (!mat[i] || tone[i] < 2) continue; var upE = y === 0 || !mat[i - w], lfE = x === 0 || !mat[i - 1];
      if (upE && (WOOD[mat[i]] || mat[i] === 'iron' || mat[i] === 'gold')) tone[i] = 4; else if (lfE && WOOD[mat[i]]) tone[i] = Math.max(tone[i], 3);
      if (opt.sheen != null && mat[i] === 'gold') { var dd = (x - y) - opt.sheen; if (dd === 0 || dd === 1) tone[i] = 4; else if (dd === 2 || dd === -1) tone[i] = Math.max(tone[i], 3); } }
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h; var g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    for (i = 0; i < w * h; i++) { if (!mat[i]) continue; var col = RGB[mat[i]][tone[i]]; d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (mat[i]) continue; var m = null;
      if (y < h - 1 && mat[i + w]) m = mat[i + w]; else if (y > 0 && mat[i - w]) m = mat[i - w]; else if (x > 0 && mat[i - 1]) m = mat[i - 1]; else if (x < w - 1 && mat[i + 1]) m = mat[i + 1];
      if (!m) continue; var oc = RGB[m][0]; d[i * 4] = oc[0]; d[i * 4 + 1] = oc[1]; d[i * 4 + 2] = oc[2]; d[i * 4 + 3] = 254; }
    g.putImageData(im, 0, 0); return cv;
  };

  /* ---------------- motifs (hand-designed clusters; letters = tone: 0 ink, 1 d, 2 m, 3 l, 4 h; '.' = not part of the motif) ---------------- */
  var MOTIF = {
    rivet: ['43', '11'],
    rivetS: ['3'],
    gem: ['..1..', '.412.', '12232', '.233.', '..3..'],
    gemS: ['41', '23'],
    barn: ['.343.', '32023', '22221', '.111.'],
    barnS: ['323', '111'],
    knot: ['.111.', '12321', '.111.']
  };
  function motif(name, lx, ly) { var M = MOTIF[name]; if (ly < 0 || ly >= M.length || lx < 0 || lx >= M[0].length) return null; var ch = M[ly][lx]; return ch === '.' ? null : +ch; }

  /* ---------------- shared texture helpers ---------------- */
  /* horizontal boards on a front face: row iy counted from the bottom; returns tone offset (+1 lit top row, -1 seam row) */
  function boards(iy, top, bh) { var r = (top - 1 - iy) % bh; return r === 0 ? 1 : r === bh - 1 ? -1 : 0; }
  function grain(x, iy, top, bh, hw, k, seed) {   // 3-8 px dashes, a few per board, never touching a seam
    if (k < 1.5) return false; var b = Math.floor((top - 1 - iy) / bh), r = (top - 1 - iy) % bh; if (r < 2 || r > bh - 3) return false;
    for (var j = 0; j < 3; j++) { var rr = 2 + Math.floor(hash(b, j, seed) * (bh - 4)), x0 = -hw + 4 + Math.floor(hash(b, j, seed + 1) * (2 * hw - 14)), L = 3 + Math.floor(hash(b, j, seed + 2) * 6); if (r === rr && x >= x0 && x < x0 + L) return true; }
    return false;
  }
  function ropeT(x, y, x0, w) { if (w <= 2) return ((y >> 1) & 1) ? (x === x0 ? 3 : 2) : (x === x0 ? 2 : 1); var q = ((x - x0) + y) % 3; return q === 0 ? 1 : x === x0 ? 3 : 2; }

  /* ---------------- geometry per design and size ----------------
     hw = half width, Hb = body height, D = depth, hf = lid front height, ov = lid overhang, k = detail scale (1 game, ~2.6 reveal) */
  var GEO = {
    A: { game: { hw: 20, Hb: 15, D: 12, hf: 6, ov: 1, k: 1 }, reveal: { hw: 52, Hb: 40, D: 38, hf: 14, ov: 1, k: 2.6 } },
    B: { game: { hw: 19, Hb: 13, D: 12, hf: 2, Hd: 9, trim: 4, ov: 1, k: 1 }, reveal: { hw: 49, Hb: 34, D: 38, hf: 5, Hd: 24, trim: 10, ov: 1, k: 2.6 } },
    C: { game: { hw: 22, Hb: 13, D: 12, hf: 6, ov: 1, k: 1 }, reveal: { hw: 56, Hb: 34, D: 38, hf: 13, ov: 1, k: 2.6 } }
  };
  var DESIGNS = [
    { id: 'A', name: 'SEA-CHEST', idea: 'sturdy oak planks, iron corners, a heavy hasp, rope beckets' },
    { id: 'B', name: 'TREASURE CHEST', idea: 'a high domed lid, banded, a carved lock plate; gold: trim, studs and gems' },
    { id: 'C', name: 'SALVAGE CHEST', idea: 'sea-worn driftwood, rope-bound, barnacles and kelp, glinting through the gaps' }
  ];

  function lidBox(G) { var D = G.D + G.ov, hf = G.hf; return [[D, 0], [D, hf - 1], [D - 1, hf], [1, hf], [0, hf - 1], [0, 0], [D, 0]]; }
  function lidDome(G) { var D = G.D + G.ov, pts = [[D, 0], [D, G.hf]], N = 28; for (var i = 1; i <= N; i++) { var f = Math.PI * i / N; pts.push([D / 2 + D / 2 * Math.cos(f), G.hf + G.Hd * Math.sin(f)]); } pts.push([0, 0], [D, 0]); return pts; }

  /* ================= build one chest: returns a canvas (art px) and the frame anchors ================= */
  function build(design, tier, size, pose) {
    pose = pose || {};
    var G0 = GEO[design][size], G = {}; for (var kk in G0) G[kk] = G0[kk];
    var sq = pose.sq || 0, st = pose.st || 0; G.Hb = G0.Hb - sq + st; G.hw = G0.hw + (sq > 1 ? 1 : 0) - (st > 1 ? 1 : 0); if (sq > 1) G.hf = G0.hf - 1;
    var gold = tier === 'gold', k = G.k, hw = G.hw, Hb = G.Hb, D = G.D, lit = pose.lit || 0, glow = TIERS[tier].glow;
    var W = 2 * hw + 40, Hc = Hb + G0.hf + (G.Hd || 0) + D + 30 + R(10 * k), cx = (W >> 1), floorY = Hc - 3;
    var B = new Buf(W, Hc, cx, floorY, D);
    var X = BUILD[design](G, gold, k, pose, glow);
    var wall = Math.max(1, R(0.8 * k)), th = pose.th || 0, piv = [0, Hb + (pose.lift || 0)];
    /* body front */
    B.splat({ id: 1, pts: [[D, 0], [D, Hb - 1]], ext: X.bodyExt || function () { return [-hw, hw - 1]; }, tex: X.body });
    /* body top: the rim around the opening (the hole is transparent) */
    B.splat({ id: 2, pts: [[0, Hb - 1], [D, Hb - 1]], bias: -0.01, ext: function () { return [-hw, hw - 1]; }, tex: function (x, s, ly, seg, back, lz) {
      var rim = lz <= wall || lz >= D - wall || x < -hw + wall || x > hw - 1 - wall; if (rim) return X.rim ? X.rim(x, lz) : { m: X.wood, t: 0 }; return null; } });
    /* inside: the back wall's inner face, lit from the treasure once the lid cracks */
    B.splat({ id: 3, pts: [[wall + 0.5, 1], [wall + 0.5, Hb - 1]], ext: function () { return [-hw + wall, hw - 1 - wall]; }, tex: function (x, s, ly) {
      var depthRow = Hb - 1 - R(ly);
      if (lit) return { m: glow, a: depthRow < 2 ? 1 : depthRow < 5 ? 2 : 3, nl: 1 };
      return { m: 'inside', a: depthRow % R(4 * Math.max(1, k * 0.8)) === 0 ? 1 : 2, nl: 1 }; } });
    /* the treasure heap (z mid-depth), shaped as a mound across x */
    if (X.heap) { var hz = D * 0.42, hh = X.heap.h; B.splat({ id: 4, pts: [[hz, Hb - 6 * k], [hz, Hb - 1 + hh]], ext: function (ly) { var u = (ly - (Hb - 1)) / Math.max(1, hh); if (u <= 0) return [-hw + wall, hw - 1 - wall]; var hwm = (hw - wall - 2) * Math.sqrt(Math.max(0, 1 - u * u)); return hwm < 1 ? null : [-R(hwm), R(hwm) - 1]; },
      tex: function (x, s, ly) { return X.heap.tex(x, R(ly), lit); } }); }
    /* the lid (and anything hinged to it), redrawn at this angle */
    function lid(thDeg, smear) { var o = { th: thDeg, pivot: [piv[0], piv[1]] }, lx = pose.lx || 0;
      var lt = smear ? function (x, s, ly, seg, back, lz) { var T = X.lid(x - lx, s, ly, seg, back, lz); return T ? { m: T.m === 'inside' ? X.wood : T.m === 'gold' || T.m === 'iron' ? T.m : X.wood, a: 2, p: 63 } : null; } : function (x, s, ly, seg, back, lz) { return X.lid(x - lx, s, ly, seg, back, lz); };
      B.splat({ id: smear ? 20 : 5, pts: X.lidPts, th: o.th, pivot: o.pivot, bias: smear ? -0.3 : 0, ext: function (ly, s, seg, lz) { var e = X.lidExt(ly, s, seg, lz); return e ? [e[0] + lx, e[1] + lx] : null; }, tex: lt });
      (X.hinged || []).forEach(function (H, j) { B.splat({ id: smear ? 21 + j : 6 + j, pts: H.pts, th: o.th, pivot: o.pivot, bias: smear ? -0.3 : 0, ext: function (ly, s, seg, lz) { var e = H.ext(ly, s, seg, lz); return e ? [e[0] + lx, e[1] + lx] : null; }, tex: smear ? function (x, s, ly, seg, back, lz) { var T = H.tex(x - lx, s, ly, seg, back, lz); return T ? { m: T.m, a: 2, p: 63 } : null; } : function (x, s, ly, seg, back, lz) { return H.tex(x - lx, s, ly, seg, back, lz); } }); });
    }
    if (pose.smear) for (var a = pose.smear[0]; a < pose.smear[1]; a += 5) lid(a, true);
    lid(th, false);
    (X.extra || []).forEach(function (E, j) { B.splat(Object.assign({ id: 40 + j }, E)); });
    var cv = B.toCanvas({ sheen: pose.sheen });
    /* anchors in the canvas: the floor point, the opening (front rim row, half width), the lid's top */
    return { cv: cv, fx: cx, fy: floorY, rimY: floorY - (Hb - 1), backRimY: R(floorY - (Hb - 1) - D * P), ow: hw - wall, Hb: Hb, D: D, k: k };
  }

  /* ================= the three designs ================= */
  /* the lid's underside, seen once the lid passes ~80 deg: a rim frame (the lid's walls, lit left / top), the hollow with planks, and the treasure's
     light on its lower part in hard bands (strongest nearest the opening). strap(x) -> metal on the rim where a band wraps round. */
  function underside(x, lz, e, D1, k, pose, glow, wood, metal, strap) {
    var rimW = Math.max(1, R(1.3 * k)), lipW = Math.max(2, R(2.4 * k)), xa = Math.min(x + e, e - 1 - x), lit = pose.lit > 1;
    if (lz > D1 - lipW) { if (strap && strap(x)) return { m: metal, a: lz > D1 - 0.8 ? 4 : 3, p: 30, r: 0.3 };   // the lid's far lip: its thickness, catching the sky
      return { m: wood, a: lz > D1 - 0.8 ? 3 : lz > D1 - lipW * 0.5 ? 2 : 1, p: 30, r: 0.3 }; }
    if (xa < rimW) return { m: wood, a: x < 0 ? 3 : 1, p: 30, r: 0.3 };
    var pl = R(lz) % R(Math.max(3, 4.5 * k)) === 0;
    if (lit && lz < D1 * 0.16) return { m: glow, a: 3, p: 31, nl: 1 };   // lit from below by the treasure: 3 hard bands
    if (lit && lz < D1 * 0.34) return { m: glow, a: pl ? 1 : 2, p: 31, nl: 1 };
    if (lit && lz < D1 * 0.56) return { m: glow, a: 1, p: 31, nl: 1 };
    if (xa < rimW + 1 && x > 0) return { m: 'inside', a: 1, p: 31 };   // the rim's shadow inside the hollow (light from the left)
    return { m: 'inside', a: pl ? 1 : 2, p: 31 }; }
  var BUILD = {};
  /* bevel: the tone of a pixel of a raised shape f(x, iy) (iy counts UP) lit from the top left: the top-left edge l, its corner a glint (metal),
     the bottom-right edge d, the rest m. Directional, never all-round (no pillow). */
  function bevel(f, x, iy, glint) { var L = !f(x - 1, iy), U = !f(x, iy + 1), Rr = !f(x + 1, iy), Dn = !f(x, iy - 1);
    if (L && U) return glint ? 4 : 3; if (U || L) return 3; if (Rr || Dn) return 1; return 2; }
  function rivetAt(x, iy, list, k) { if (k < 1.5) return null; for (var i = 0; i < list.length; i++) { var v = motif('rivet', x - list[i][0], list[i][1] - iy); if (v != null) return v; } return null; }
  /* wood on a front face: boards, grain, the lid's cast shadow under its lip, the lit left end and the shaded right end, a dark foot row */
  function woodFront(x, iy, top, hw, bh, k, seed, shadowRows) { var t = boards(iy, top, bh); if (grain(x, iy, top, bh, hw, k, seed)) t = -1;
    if (shadowRows && top - 1 - iy < shadowRows) t = -1; if (iy <= (k > 1.5 ? 1 : 0)) t = -1; if (x === -hw && t >= 0) t = 1; if (x === hw - 1) t = Math.min(t, -1); return t; }

  /* ---------- A: THE SEA-CHEST: plank oak, iron L corners, a heavy hinged hasp over a staple, rope beckets. GOLD: walnut, gold corners with two rivets, gold studs, a ruby in the hasp ---------- */
  BUILD.A = function (G, gold, k, pose, glow) {
    var hw = G.hw, Hb = G.Hb, D = G.D, hf = G.hf, ov = G.ov, wood = gold ? 'walnut' : 'oak', metal = gold ? 'gold' : 'iron', big = k > 1.5;
    var bh = big ? 10 : 5, arm = R((gold ? 6.5 : 5) * k), bt = Math.max(2, R((gold ? 2.2 : 1.8) * k)), hwH = Math.max(2, R(3.4 * k)), hl = R(6 * k), kn = big ? 4 : 1;
    function brBody(x, iy) { if (x < -hw || x > hw - 1 || iy < 0 || iy > Hb - 1) return false; var xa = Math.min(x + hw, hw - 1 - x), yb = Math.min(iy, Hb - 1 - iy); return (xa < bt && yb < arm) || (yb < bt && xa < arm); }
    var RIV = []; if (big) [[1, arm - 3], [arm - 4, (bt >> 1) + 1]].forEach(function (p) { [-1, 1].forEach(function (sg) { var xx = sg < 0 ? -hw + p[0] : hw - 2 - p[0]; [p[1], Hb - p[1]].forEach(function (yy) { RIV.push([xx, yy]); }); }); });
    var X = { wood: wood }, r0 = R(Hb * 0.5) - R(1.6 * k), r1 = r0 + R(3.4 * k), rw = Math.max(2, R(2.2 * k));
    X.bodyExt = function (ly) { var iy = R(ly); return iy >= r0 && iy <= r1 ? [-hw - rw, hw - 1 + rw] : [-hw, hw - 1]; };
    X.body = function (x, s, ly) { var iy = R(ly);
      if (x < -hw || x > hw - 1) { var ox = x < -hw ? -hw - 1 - x : x - hw, edge = ox === rw - 1, th2 = big ? 2 : 1, rows = iy - r0 < th2 || r1 - iy < th2;   // the rope becket: a C loop, twisted
        if (edge || rows) return { m: 'rope', a: iy - r0 < th2 && !edge ? ((ox + iy) % 3 === 0 ? 1 : 3) : r1 - iy < th2 && !edge ? ((ox + iy) % 3 === 0 ? 1 : 2) : ((iy % 3) === 0 ? 1 : x < 0 ? 3 : 2), p: 5 }; return null; }
      if (brBody(x, iy)) { var rv = rivetAt(x, iy, RIV, k); if (rv != null) return { m: metal, a: rv, p: 2, r: 0.8 }; return { m: metal, a: bevel(brBody, x, iy, true), p: 2, r: 0.8 }; }
      if (gold && iy < Math.max(1, R(0.8 * k))) return { m: 'gold', a: 1, p: 4, r: 0.5 };
      return { m: wood, t: woodFront(x, iy, Hb, hw, bh, k, 11, big ? 2 : 1), p: 0 }; };
    X.lidPts = lidBox(G);
    X.lidExt = function (ly, s, seg) { var e = hw + ov; return seg === 1 || seg === 3 ? [-e + 1, e - 2] : [-e, e - 1]; };
    var e = hw + ov, lip = Math.max(1, R(0.9 * k));
    function brLid(x, iy) { if (x < -e || x > e - 1 || iy < 0 || iy > hf - 1) return false; var xa = Math.min(x + e, e - 1 - x); return xa < bt || (hf - 1 - iy < bt && xa < arm) || (iy < lip); }
    X.lid = function (x, s, ly, seg, back, lz) {
      if (seg === 5 || back) return underside(x, lz, e, D + ov, k, pose, glow, wood, metal, function (xx) { return Math.min(xx + e, e - 1 - xx) < arm; });
      var xa = Math.min(x + e, e - 1 - x);
      if (seg === 0) { var iy = R(ly);
        if (brLid(x, iy)) return { m: metal, a: bevel(brLid, x, iy, true), p: 2, r: 0.8 };
        if (gold && big && (x + e) % 8 === 4 && xa > arm) { var sy = iy - R(hf * 0.5); if (sy === 0) return { m: 'gold', a: 1, p: 6, r: 0.6 }; if (sy === 1) return { m: 'gold', a: 4, p: 6, r: 0.6 }; }   // studs
        var t = boards(iy, hf, Math.max(3, R(hf / 2))); if (x === -e && t >= 0) t = 1; if (x === e - 1) t = -1; return { m: wood, t: t }; }
      if (seg === 1 || seg === 2) { if (xa < bt && lz > D + ov - arm) return { m: metal, a: xa === 0 && x < 0 ? 4 : 3, p: 2, r: 0.8 }; if (lz > D + ov - Math.max(1, R(0.6 * k)) && xa < arm) return { m: metal, a: 3, p: 2, r: 0.8 };
        return { m: wood, t: R(lz) % R(8 * Math.max(1, k * 0.6)) === 0 ? -1 : 0 }; }
      return { m: wood, t: -1 }; };
    /* THE HEAVY HASP: a hinge knuckle (a rolled barrel: l, h, m, d rows) on the lid front, a plate that tapers to a rounded tongue, a slot with the staple through it */
    var hTop = hf - Math.max(1, R(1.2 * k)), knT = hTop, knB = hTop - kn + 1;
    function hp(x, iy) { if (iy > knT || iy < -hl) return false; if (iy >= knB) return Math.abs(x + 0.5) < hwH + (big ? 1.5 : 0.5); var fromB = iy + hl, half = hwH - Math.max(0, (big ? 4 : 1) - fromB); return Math.abs(x + 0.5) < half; }
    X.hinged = [{ pts: [[D + ov + 1, hTop + 0.4], [D + ov + 1, -hl]], ext: function () { return [-hwH - 2, hwH + 1]; }, tex: function (x, s, ly) { var iy = R(ly); if (!hp(x, iy)) return null;
      if (iy >= knB) { var row = knT - iy; return { m: metal, a: big ? [3, 4, 2, 1][row] : 3, p: 1, r: 0.2 }; }   // the knuckle: a lit barrel with a hard specular line
      var sl = big ? [-hl + 2, -hl + 5] : [-hl + 1, -hl + 1];
      if (Math.abs(x + 0.5) < (big ? 1.5 : 0.5) + 0 && iy >= sl[0] && iy <= sl[1]) { if (big && Math.abs(x + 0.5) < 1 && iy > sl[0] && iy < sl[1]) return { m: 'iron', a: x < 0 ? 3 : 1, p: 4, r: 0.3 }; return { m: metal, a: 0, p: 3, r: 0.1 }; }   // slot + staple
      if (gold && big) { var gv = motif('gem', x + 2, knB - 3 - iy); if (gv != null) return { m: 'ruby', a: gv, p: 2, r: 0.7 }; }
      if (big) { var rv2 = rivetAt(x, iy, [[-hwH + 1, knB - 2], [hwH - 3, knB - 2]], k); if (rv2 != null) return { m: metal, a: rv2, p: 1, r: 0.2 }; }
      var b = bevel(hp, x, iy, false); if (big && x === -hwH + 2 && b === 2 && iy < knB - 3 && iy > -hl + 6) b = 3;   // a hard vertical streak: metal reads by reflection
      return { m: metal, a: b, p: 1, r: 0.2 }; } }];
    X.heap = gold ? { h: R(4 * k), tex: coinHeap(31, 'ruby', G) } : { h: R(1.6 * k), tex: function (x, iy) { var q = (x + 2 * (iy & 1)) & 3; return { m: 'iron', a: q === 0 ? 3 : q === 3 ? 1 : 2, nl: 1 }; } };
    return X;
  };
  /* a heap of coins: 4 x 2 coins (lit top row, darker bottom row, a dark gap), staggered, sparse glints; gems set into it as 5x5 motifs */
  function coinHeap(seed, gem, G) { var gems = gem && G.k > 1.5 ? [[-R(G.hw * 0.34), G.Hb + R(G.k * 1.2)], [R(G.hw * 0.22), G.Hb + R(G.k * 2.4)]] : [];
    return function (x, iy, lit) { for (var i = 0; i < gems.length; i++) { var v = motif('gem', x - gems[i][0], gems[i][1] - iy); if (v != null) return { m: i ? 'teal' : gem, a: v, nl: 1 }; }
      var pair = Math.floor(iy / 2), top = (iy & 1) === 1, c = (x + (pair & 1) * 2) & 3;
      if (c === 3) return { m: 'gold', a: 1, nl: 1 }; if (lit && top && hash(x >> 2, pair, seed) > 0.8 && c === 1) return { m: 'gold', a: 4, nl: 1 };
      return { m: 'gold', a: top ? (c === 0 ? 2 : 3) : 2 - (c === 2 ? 1 : 0), nl: 1 }; }; }

  /* ---------- B: THE TREASURE CHEST: a high domed lid, two banded straps, a carved shield lock plate. GOLD: walnut, gold edging along the arch, gold straps with studs, teal gems, a ruby lock ---------- */
  BUILD.B = function (G, gold, k, pose, glow) {
    var hw = G.hw, Hb = G.Hb, D = G.D, hf = G.hf, Hd = G.Hd, ov = G.ov, wood = gold ? 'walnut' : 'oak', metal = gold ? 'gold' : 'iron', big = k > 1.5;
    var bh = big ? 9 : 4, sw = Math.max(3, R(2.7 * k)), sx = R(hw * 0.52), trimW = Math.max(1, R(1.2 * k)), lw = Math.max(3, R(3.4 * k)), lh = Math.max(5, R(7 * k)), cap = R(4.5 * k);
    function inStrap(x) { return Math.abs(Math.abs(x + 0.5) - sx) < sw / 2; }
    function trimAt(ly) { if (ly <= hf) return 0; var u = (ly - hf) / Hd; return R(G.trim * (1 - Math.sqrt(Math.max(0, 1 - u * u)))); }
    function lock(x, iy) { var top = Hb - 1 - iy, l2 = top - (big ? 1 : 0), ax = Math.abs(x + 0.5); if (l2 < 0 || l2 >= lh) return false; var foot = l2 - (lh - lw); return ax < (foot > 0 ? lw - foot : lw); }
    function strapB(x, iy) { return iy >= 0 && iy <= Hb - 1 && inStrap(x) && x >= -hw && x <= hw - 1; }
    function capB(x, iy) { if (!gold || x < -hw || x > hw - 1 || iy < 0 || iy > Hb - 1) return false; var xa = Math.min(x + hw, hw - 1 - x); return xa + iy < cap; }
    var X = { wood: wood };
    X.body = function (x, s, ly) { var iy = R(ly), top = Hb - 1 - iy, ax = Math.abs(x + 0.5);
      if (lock(x, iy)) { var l2 = top - (big ? 1 : 0), kh = big ? 1.5 : 0.5, ky = R(lh * 0.5);
        if ((ax < kh && Math.abs(l2 - ky) <= (big ? 1 : 0)) || (ax < (big ? 1 : 0.5) && l2 > ky && l2 <= ky + R(1.6 * k))) return { m: metal, a: 0, p: 7, r: 0.9 };   // the keyhole
        if (gold && big) { var gv = motif('gem', x + 2, l2 - 2); if (gv != null) return { m: 'ruby', a: gv, p: 8, r: 1.0 }; }
        if (big && gold) { var inner = function (xx, yy) { return lock(xx - 1, yy) && lock(xx + 1, yy) && lock(xx, yy - 1) && lock(xx, yy + 1) && lock(xx - 2, yy) && lock(xx + 2, yy) && lock(xx, yy - 2) && lock(xx, yy + 2); }; if (!inner(x, iy) && lock(x - 1, iy) && lock(x + 1, iy) && lock(x, iy + 1) && lock(x, iy - 1)) return { m: metal, a: 1, p: 7, r: 0.9 }; }   // the engraved border
        return { m: metal, a: bevel(lock, x, iy, true), p: 7, r: 0.9 }; }
      if (strapB(x, iy)) { if (big && top % 7 === 3 && Math.abs(ax - sx) < 1) return { m: metal, a: 3, p: 3, r: 0.8 }; if (big && top % 7 === 4 && Math.abs(ax - sx) < 1) return { m: metal, a: 0, p: 3, r: 0.8 };
        return { m: metal, a: bevel(strapB, x, iy, true), p: 3, r: 0.8 }; }
      if (capB(x, iy)) return { m: 'gold', a: bevel(capB, x, iy, true), p: 5, r: 0.6 };
      if (gold && (iy < Math.max(1, R(0.8 * k)))) return { m: 'gold', a: 1, p: 4, r: 0.5 };
      return { m: wood, t: woodFront(x, iy, Hb, hw, bh, k, 23, big ? 2 : 1) }; };
    X.lidPts = lidDome(G);
    var nPts = X.lidPts.length, segBack = nPts - 3, segUnder = nPts - 2;
    function trimU(lz) { var T = G.trim, u = (lz - (D + ov - T)) / T; return u <= 0 ? 0 : R(T * 0.8 * (1 - Math.sqrt(Math.max(0, 1 - u * u)))); }   // the dome's hollow: round top corners once open
    X.lidExt = function (ly, s, seg, lz) { var e = hw + ov, t = seg === segUnder ? trimU(lz) : trimAt(ly); return [-e + t, e - 1 - t]; };
    X.lid = function (x, s, ly, seg, back, lz) { var e = hw + ov, t = trimAt(ly), xa = Math.min(x + e - t, e - 1 - t - x), ax = Math.abs(x + 0.5);
      if (seg === segUnder || back) { var tu = trimU(lz); return underside(x, lz, e - tu, D + ov, k, pose, glow, wood, metal, inStrap); }
      if (seg === segBack) return { m: wood, t: -1 };
      if (gold && xa < trimW + (ly > hf + 1 ? 1 : 0)) { var ga = xa === 0 ? (x < 0 ? 3 : 1) : 2; if (big && xa === 1 && R(s) % 6 === 2) ga = 4; return { m: 'gold', a: ga, p: 4, r: 0.5 }; }   // gold edging following the arch, studded
      var lipR = Math.max(1, R(0.9 * k)); if (s < lipR + 0.5) return { m: metal, a: s < 0.6 ? 1 : 3, p: 6, r: 0.5 };   // a band along the lip
      if (inStrap(x)) {
        if (gold && big && s > hf + 2 && s < hf + 9) { var gv = motif('gem', R(ax - sx + 2), R(hf + 8 - s)); if (gv != null) return { m: 'teal', a: gv, p: 9, r: 1.0 }; }
        var ss = R(s); if (big && ss % 7 === 3 && Math.abs(ax - sx) < 1) return { m: metal, a: 3, p: 3, r: 0.8 }; if (big && ss % 7 === 2 && Math.abs(ax - sx) < 1) return { m: metal, a: 0, p: 3, r: 0.8 };
        var edge = Math.abs(ax - sx) - (sw / 2 - 1); return { m: metal, a: edge > 0 ? ((x < 0) === (ax < sx) ? 1 : 3) : (big && Math.abs(ax - sx + (x < 0 ? 1 : -1) * 0) < 0.6 ? 3 : 2), p: 3, r: 0.8 }; }
      if (ax < Math.max(1.5, R(1.2 * k)) && s < hf + 0.5) return { m: metal, a: x < 0 ? 3 : 1, p: 6, r: 0.5 };   // the tongue over the lock plate
      var st2 = R(s) % R(Math.max(3, 3.2 * k)) === 0 ? -1 : 0; if (x === -e + t && st2 === 0) st2 = 1; if (x === e - 1 - t) st2 = -1; return { m: wood, t: st2 }; };
    X.heap = gold ? { h: R(4.5 * k), tex: coinHeap(7, 'ruby', G) } : { h: R(2 * k), tex: function (x, iy) { var q = (x + 2 * (iy & 1)) & 3; return { m: 'gold', a: q === 0 ? 2 : 1, nl: 1 }; } };
    return X;
  };

  /* ---------- C: THE SALVAGE CHEST: driftwood with open seams, a rope lashing tied in a knot, barnacles, kelp draped over the lid, a broken corner.
     GOLD: the lashing is a gold band (rope stays on the lid), gold corners under the crust, and gold glints through every seam ---------- */
  BUILD.C = function (G, gold, k, pose, glow) {
    var hw = G.hw, Hb = G.Hb, D = G.D, hf = G.hf, ov = G.ov, wood = 'drift', big = k > 1.5, e = hw + ov;
    var bh = big ? 11 : 5, gap = big ? 2 : 1, rw = Math.max(2, R(1.8 * k)), rv1 = -R(hw * 0.55), rv2 = R(hw * 0.3), nb = R(3.4 * k);
    var bandY = R(Hb * 0.42), bandH = Math.max(2, R(2 * k));
    function joint(b) { return R(hw * (hash(b, 3, 1) * 1.4 - 0.7)); }
    function seam(x, iy) { var b = Math.floor((Hb - 1 - iy) / bh), j = x > joint(b) ? 1 : 0, r = (Hb - 1 - iy + j) % bh; return r >= bh - gap; }
    function glint(x, iy, deep) { var q = hash(x >> 1, iy >> 1, 31);
      if (gold) return { m: 'gold', a: q > 0.7 ? (hash(x, iy, 5) > 0.6 ? 4 : 3) : q > 0.25 ? 2 : 1, p: 9, r: -0.6, nl: 1 };
      return q > 0.88 ? { m: 'gold', a: (x & 1) ? 3 : 2, p: 9, r: -0.6, nl: 1 } : { m: 'inside', a: deep ? 0 : 1, p: 9, r: -0.6, nl: 1 }; }
    function rp(v, iy, lit) { return big ? (((v + iy) % 3 === 0) ? 1 : lit ? 3 : 2) : (lit ? 3 : 1); }
    function vRope(x) { if (x >= rv1 && x < rv1 + rw) return x - rv1; if (x >= rv2 && x < rv2 + rw) return x - rv2; return -1; }
    function band(x, iy) { return x >= -hw && x <= hw - 1 && iy >= bandY && iy < bandY + bandH; }
    function knot(x, iy) { if (!big) return false; var cx = rv1 + (rw >> 1), cy = bandY + (bandH >> 1); return Math.abs(x - cx + 0.5) / 4.2 + Math.abs(iy - cy) / 3.6 < 1; }
    function barn(x, iy, pts) { for (var i = 0; i < pts.length; i++) { var v = motif(big ? 'barn' : 'barnS', x - pts[i][0], pts[i][1] - iy); if (v != null) return { m: 'barn', a: v, p: 12 + i, r: 1.2 }; } return null; }
    var BARN = big ? [[-hw - 3, 8], [-hw + 1, 4], [-hw + 5, 10], [-hw + 9, 3], [hw - 4, 4], [hw - 8, 3], [hw - 2, 7]] : [[-hw - 1, 3], [-hw + 2, 2], [hw - 2, 2]];
    var hole = big ? [R(hw * 0.25), R(hw * 0.25) + 11, 3, 9] : [R(hw * 0.3), R(hw * 0.3) + 4, 1, 3];   // a missing piece of plank
    function corner(x, iy) { if (!gold) return false; var xa = Math.min(x + hw, hw - 1 - x), yb = Math.min(iy, Hb - 1 - iy); return x >= -hw && x <= hw - 1 && iy >= 0 && iy < Hb && xa + yb < R(4.5 * k); }
    /* the lock (a child must read "chest" at once): a riveted plate under the lid with a keyhole, and the lid's tongue over it */
    var metal = gold ? 'gold' : 'iron', lw = Math.max(2, R(3.4 * k)), lh = Math.max(4, R(5.2 * k)), lip = Math.max(1, R(1.1 * k));
    function lockC(x, iy) { var t = Hb - 1 - iy - (big ? 1 : 0); return t >= 0 && t < lh && Math.abs(x + 0.5) < lw - (t >= lh - (big ? 2 : 1) && Math.abs(x + 0.5) > lw - (big ? 2 : 1) - 0.5 ? 1 : 0); }
    var X = { wood: wood };
    X.bodyExt = function (ly) { var iy = R(ly); return iy < (big ? 12 : 4) ? [-hw - (big ? 3 : 1), hw - 1 + (big ? 2 : 1)] : [-hw, hw - 1]; };
    X.body = function (x, s, ly) { var iy = R(ly), b = barn(x, iy, BARN); if (b) return b; if (x < -hw || x > hw - 1) return null;
      if (lockC(x, iy)) { var t2 = Hb - 1 - iy - (big ? 1 : 0), ax = Math.abs(x + 0.5), ky = R(lh * 0.55);
        if ((ax < (big ? 1.5 : 0.5) && Math.abs(t2 - ky) <= (big ? 1 : 0)) || (big && ax < 1 && t2 > ky && t2 <= ky + 3)) return { m: metal, a: 0, p: 20, r: 1.0 };
        var rvC = rivetAt(x, iy, big ? [[-lw + 1, Hb - 3], [lw - 3, Hb - 3]] : [], k); if (rvC != null) return { m: metal, a: rvC, p: 20, r: 1.0 };
        return { m: metal, a: bevel(lockC, x, iy, true), p: 20, r: 1.0 }; }
      if (knot(x, iy)) { var kx = x - (rv1 + (rw >> 1)); return { m: 'rope', a: (kx + iy) % 3 === 0 ? 1 : kx < 0 ? 3 : 2, p: 6, r: 1.3 }; }
      var vr = vRope(x); if (vr >= 0 && (iy >= bandY + bandH || !gold)) return { m: 'rope', a: rp(vr, iy, vr === 0), p: 5, r: 0.9 };
      if (band(x, iy)) return gold ? { m: 'gold', a: bevel(band, x, iy, true), p: 7, r: 1.0 } : { m: 'rope', a: big ? (((x + 2 * iy) % 3 === 0) ? 1 : iy === bandY + bandH - 1 ? 3 : 2) : (iy === bandY + bandH - 1 ? 3 : 1), p: 7, r: 1.0 };
      if (vr >= 0) return { m: 'rope', a: rp(vr, iy, vr === 0), p: 5, r: 0.9 };
      if (corner(x, iy)) return { m: 'gold', a: bevel(corner, x, iy, true), p: 8, r: 0.6 };
      if (x >= hole[0] && x < hole[1] && iy >= hole[2] && iy < hole[3]) return glint(x, iy, true);
      if (seam(x, iy)) return glint(x, iy, false);
      var t = woodFront(x, iy, Hb, hw, bh, k, 37, big ? 2 : 1), bb = Math.floor((Hb - 1 - iy) / bh), jx = joint(bb);
      if (x === jx + 1) t = -1; else if (x === jx + 2 && t >= 0) t = 1;   // the plank joint
      return { m: wood, t: t }; };
    X.lidPts = lidBox(G);
    X.lidExt = function (ly, s, seg, lz) { var iy = R(ly), right = e - 1;
      if (seg === 0 && iy > hf - nb - 1) right -= (iy - (hf - nb - 1)) * 2 + 1;   // the broken corner: a clean 2:1 break
      if ((seg === 1 || seg === 2 || seg === 3) && lz > (D + ov) * 0.3) right -= nb * 2 + 1;
      return [-e + (seg === 1 || seg === 3 ? 1 : 0), right]; };
    function lidRight(iy) { return e - 1 - (iy > hf - nb - 1 ? (iy - (hf - nb - 1)) * 2 + 1 : 0); }
    X.lid = function (x, s, ly, seg, back, lz) { var iy = R(ly);
      if (seg === 5 || back) return underside(x, lz, e, D + ov, k, pose, glow, wood, 'rope', function (xx) { return vRope(xx) >= 0; });
      var vr = vRope(x); if (vr >= 0) return { m: 'rope', a: rp(vr, seg === 0 ? iy : R(lz), vr === 0), p: 5, r: 0.9 };
      if (seg === 0) { var bb = barn(x, iy, big ? [[-e + 2, 8], [-e + 7, 5]] : [[-e + 1, 3]]); if (bb) return bb;
        if (iy < lip && x < lidRight(iy) - 1) return { m: metal, a: iy === 0 ? 1 : x === -e ? 4 : 3, p: 21, r: 0.6 };   // the lid's lip band: one clear lid line
        if (x >= lidRight(iy) - (big ? 1 : 0)) return { m: wood, a: 3, p: 0 };   // the broken edge catches the light (fresh, pale wood)
        if (gold && big && iy === 1 && x > R(hw * 0.05) && x < R(hw * 0.05) + 5) return { m: 'gold', a: x === R(hw * 0.05) + 1 ? 4 : x === R(hw * 0.05) + 4 ? 1 : 3, p: 10, r: 0.6 };   // a doubloon caught in the seam
        var t = boards(iy, hf, Math.max(3, R(hf / 2) + 1)); if (iy === 0) t = -1; if (x === -e && t >= 0) t = 1; return { m: wood, t: t }; }
      if (seg === 2 || seg === 1) { if (big && hash(x >> 2, R(lz) >> 2, 9) > 0.93) return { m: 'barn', a: 3, p: 14, r: 0.5 }; return { m: wood, t: R(lz) % R(8 * Math.max(1, k * 0.6)) === 0 ? -1 : 0 }; }
      return { m: wood, t: -1 }; };
    /* kelp draped over the lid lip, hinged to the lid: a clump of strands, thick at the top, thinning and waving down */
    var KX = R(hw * 0.5), KELP = big ? [[KX - 5, 15, 3], [KX - 1, 21, 4], [KX + 4, 12, 3], [KX + 8, 7, 2]] : [[KX - 1, 6, 2], [KX + 2, 4, 2]];
    var tw3 = Math.max(1, R(1.5 * k)), tl3 = Math.max(2, R(2.4 * k));
    function tongue(x, iy) { return Math.abs(x + 0.5) < tw3 && iy <= R(hf * 0.45) && iy >= -tl3; }
    X.hinged = [{ pts: [[D + ov + 1, R(hf * 0.45) + 0.4], [D + ov + 1, -tl3]], ext: function () { return [-tw3 - 1, tw3]; }, tex: function (x, s, ly) { var iy = R(ly); if (!tongue(x, iy)) return null;
      return { m: metal, a: bevel(tongue, x, iy, true), p: 22, r: 0.3 }; } }, { pts: [[D + ov + 0.6, (big ? 3 : 1) + 0.4], [D + ov + 0.6, -(big ? 22 : 7)]], ext: function () { return [-hw - 2, hw + 2]; }, tex: function (x, s, ly) { var iy = -R(ly);
      if (big && iy < 1 && iy >= -2 && x >= KX - 6 && x < KX + 11) return { m: 'kelp', a: iy === -2 ? 3 : 2, p: 0, r: 0.4 };   // the clump over the lip
      if (!big && iy <= 0 && iy >= -1 && x >= KX - 1 && x < KX + 4) return { m: 'kelp', a: iy === -1 ? 3 : 2, p: 0, r: 0.4 };
      for (var i = 0; i < KELP.length; i++) { var K = KELP[i]; if (iy < 0 || iy > K[1]) continue; var wav = big ? [0, 0, 0, 1, 1, 1, 0, 0, 0, -1, -1, -1][(iy + i * 4) % 12] : 0, x0 = K[0] + wav, w = iy > K[1] - 3 ? Math.max(1, K[2] - 1) : K[2];
        if (x >= x0 && x < x0 + w) return { m: 'kelp', a: iy >= K[1] - 1 ? 1 : x === x0 ? 3 : x === x0 + w - 1 ? 1 : 2, p: 0, r: 0.4 }; } return null; } }];
    X.heap = gold ? { h: R(4 * k), tex: coinHeap(9, 'ruby', G) } : { h: R(1.6 * k), tex: function (x, iy) { var q = (x + (iy & 1) * 2) & 3; return { m: q === 1 ? 'gold' : 'barn', a: q === 0 ? 3 : 2, nl: 1 }; } };
    return X;
  };

  /* ================= the light burst (tier colour, hard-edged bands, solid pixels) =================
     stage 1 a slab rising out of the opening; 2 a fan; 3 the fan at full reach; 4 it breaks into holes and shards; 5 shards fly, a glow dome; 6 the held glow + twinkles */
  function burst(g, F, tier, stage, tick, behind) {
    if (!stage) return; var col = RAMP[TIERS[tier].glow], core = col[4], mid = col[3], out = col[2], k = F.k, cx = F.cx, y0 = F.rimY, ow = F.ow, isG = tier === 'gold';
    function px(x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
    function quad(bx0, bx1, tx, ty, w1, len, holes) {   // a ray from the base [bx0, bx1] on row y0 to a tip centred at (tx, ty), half width w1
      var minY = Math.min(y0, ty - w1), maxY = y0, x0 = Math.min(bx0, tx - w1) - 1, x1 = Math.max(bx1, tx + w1) + 1;
      for (var y = R(minY); y < maxY; y++) { var u = (y0 - y) / Math.max(1, y0 - ty); if (u > 1) continue; var cxl = bx0 + (tx - w1 - bx0) * u, cxr = bx1 + (tx + w1 - bx1) * u;
        for (var x = R(cxl); x <= R(cxr); x++) { var dd = u; if (holes && (Math.floor(dd * len / (5 * k)) % 3 === 2)) continue; px(x, y, dd < 0.42 ? core : dd < 0.74 ? mid : out); } } }
    var rot = Math.sin(tick * 0.18) * 0.07, pls = 1 + 0.07 * Math.sin(tick * 0.9);   // the fan turns slowly and pulses
    if (behind) {   // only the glow dome sits behind the lid
      if (stage === 4 || stage === 5) { var rx = ow * (stage === 4 ? 0.95 : 0.8), ry = (stage === 4 ? 16 : 12) * k; for (var y6 = 0; y6 < ry; y6++) { var hwid = R(rx * Math.sqrt(1 - Math.pow(y6 / ry, 2))); for (var x6 = -hwid; x6 < hwid; x6++) { var d6 = Math.hypot(x6 / rx, y6 / ry); px(cx + x6, y0 - 1 - y6, d6 < 0.45 ? core : d6 < 0.75 ? mid : out); } } }
      return; }
    if (stage === 1) { var sh = R(18 * k), w = R(ow * 0.55); for (var y = 0; y < sh; y++) { var ww = w - (y > sh - 4 ? (y - (sh - 4)) * 2 : 0); for (var x = -ww; x < ww; x++) { var ax = Math.abs(x + 0.5) / ww; px(cx + x, y0 - 1 - y, ax < 0.4 ? core : ax < 0.75 ? mid : out); } } }
    if (stage >= 2 && stage <= 4) { var n = isG ? 7 : 5, reach = (stage === 2 ? 30 : 44) * k * (isG ? 1.15 : 1) * pls;
      for (var i = 0; i < n; i++) { var a = (-58 + 116 * i / (n - 1)) * Math.PI / 180 + rot, bxc = cx + (i - (n - 1) / 2) * (ow * 1.3 / n), bw = Math.max(1, R((stage === 2 ? 1.6 : 2.2) * k * 0.8));
        var tx = R(bxc + Math.sin(a) * reach), ty = R(y0 - Math.cos(a) * reach), tw = R((stage === 2 ? 2.8 : 4) * k * 0.8);
        quad(R(bxc - bw), R(bxc + bw), tx, ty, tw, reach, stage === 4);
        if (stage === 4) { var sx2 = R(bxc + Math.sin(a) * reach * 1.18), sy2 = R(y0 - Math.cos(a) * reach * 1.18), s2 = Math.max(2, R(1.6 * k)); for (var yy = -s2; yy <= s2; yy++) for (var xx = -s2 + Math.abs(yy); xx <= s2 - Math.abs(yy); xx++) px(sx2 + xx, sy2 + yy, Math.abs(xx) + Math.abs(yy) < s2 * 0.5 ? core : mid); } } }
    if (stage === 5) { var n5 = isG ? 7 : 5, rr = 52 * k * (isG ? 1.15 : 1); for (var i5 = 0; i5 < n5; i5++) { var a5 = (-58 + 116 * i5 / (n5 - 1)) * Math.PI / 180 + rot, bxc5 = cx + (i5 - (n5 - 1) / 2) * (ow * 1.3 / n5), s5 = Math.max(1, R(1.1 * k));
      var sx5 = R(bxc5 + Math.sin(a5) * rr), sy5 = R(y0 - Math.cos(a5) * rr); for (var y5 = -s5; y5 <= s5; y5++) for (var x5 = -s5 + Math.abs(y5); x5 <= s5 - Math.abs(y5); x5++) px(sx5 + x5, sy5 + y5, Math.abs(x5) + Math.abs(y5) < 1 ? core : mid); } }
    if (stage === 'leak') {   // light through the crack: a bright seam line and short thin rays fanning up over the lid face
      var y1 = F.seamY, nl2 = isG ? 7 : 5; for (var xs = -ow; xs < ow; xs++) px(cx + xs, y1, (xs + 400) % 9 < 6 ? core : mid);
      for (var il = 0; il < nl2; il++) { var al = (-55 + 110 * il / (nl2 - 1)) * Math.PI / 180, bxl = cx + R((il - (nl2 - 1) / 2) * (ow * 1.6 / nl2)), rl = R((9 + 5 * (il % 2)) * k);
        for (var j = 1; j < rl; j++) { var xl = R(bxl + Math.sin(al) * j), yl = R(y1 - Math.cos(al) * j); px(xl, yl, j < rl * 0.45 ? core : mid); px(xl + 1, yl, j < rl * 0.45 ? mid : out); } }
      return; }
    /* in front, from the bounce on: a column of light rising out of the chest (3 flat bands, tapering to a stepped tip) and motes drifting up (2x2, solid) */
    if (stage >= 5) { var cw = Math.max(3, R(ow * (isG ? 0.24 : 0.2))), chH = R((stage === 5 ? 34 : 58) * k * (isG ? 1.1 : 1)), base = y0 - R(2 * k), pulse = [0, 1, 1, 0, -1, -1][(tick >> 2) % 6];
      for (var yc = 0; yc < chH; yc++) { var u2 = yc / chH, half = R(cw * (1 - 0.55 * u2)) + (yc > chH * 0.5 ? pulse : 0); if (u2 > 0.82 && (yc & 1)) half -= 1;
        for (var xc = -half; xc < half; xc++) { var ax2 = Math.abs(xc + 0.5) / Math.max(1, half); px(cx + xc, base - yc, ax2 < 0.34 && u2 < 0.75 ? core : ax2 < 0.7 ? mid : out); } }
      var nm = isG ? 16 : 12; for (var im2 = 0; im2 < nm; im2++) { var rng = R(70 * k), yo = (tick * (2 + (im2 % 2)) + R(hash(im2, 1, 3) * rng)) % rng, xm = cx + R((hash(im2, 2, 3) - 0.5) * ow * 1.5), ym = base - yo, sz2 = yo > rng * 0.7 ? 1 : 2;
        for (var a2 = 0; a2 < sz2; a2++) for (var b2 = 0; b2 < sz2; b2++) px(xm + a2, ym + b2, yo < rng * 0.35 ? core : mid); } }
    /* in front: twinkles in the held glow (plus-shaped, 3 art px arms at reveal) */
    if (stage >= 5) { var tw2 = isG ? [[-0.55, 0.9], [0.4, 1.3], [0.75, 0.55], [-0.15, 1.7]] : [[-0.45, 0.9], [0.5, 1.2]];
      tw2.forEach(function (p, i) { var on = ((tick >> 2) + i) % 3 !== 0; if (!on) return; var X0 = R(cx + p[0] * ow), Y0 = R(y0 - p[1] * 14 * k), L = Math.max(1, R(1.3 * k)) - (((tick >> 2) + i) % 3 === 2 ? 1 : 0);
        for (var j = -L; j <= L; j++) { px(X0 + j, Y0, Math.abs(j) < 1 ? core : mid); px(X0, Y0 + j, Math.abs(j) < 1 ? core : mid); } }); }
  }

  /* ================= the opening: frames, holds (30 fps ticks) =================
     The HELD BREATH (lid cracked, light leaking) is a parameter: frames(d, t, { breathMs }) or CHESTART.breath.ms = n for every call (null = 200 / 267 ms):
     the reveal can hold there longer for better chests. */
  var BREATH = { ms: null };
  function frames(design, tier, opt) {
    var gold = tier === 'gold', breath = opt && opt.breathMs != null ? Math.max(1, R(opt.breathMs * 30 / 1000)) : BREATH.ms != null ? Math.max(1, R(BREATH.ms * 30 / 1000)) : (gold ? 8 : 6);
    var L = [
      { n: 'rest', ticks: 9, p: { th: 0 } },
      { n: 'rattle 1', ticks: 2, p: { th: 0, sq: 1, lift: 1, lx: 1 } },
      { n: 'rattle 2', ticks: 2, p: { th: 0, sq: 2, lift: 0, lx: -1 } },
      { n: 'rattle 3', ticks: 2, p: { th: 0, sq: 1, lift: 2, lx: 0, lit: 1 } },
      { n: 'held breath', ticks: breath, p: { th: 7, sq: 2, lit: 1, burst: 'leak' } },
      { n: 'swing', ticks: 1, p: { th: 38, st: 1, lit: 1 } },
      { n: 'smear', ticks: 1, p: { th: 92, smear: [42, 92], st: 2, lit: 2 } },
      { n: 'overshoot', ticks: 2, p: { th: 128, st: 1, lit: 2, burst: 1 } },
      { n: 'burst', ticks: 2, p: { th: 118, lit: 2, burst: 2 } },
      { n: 'burst full', ticks: gold ? 5 : 4, p: { th: 110, lit: 2, burst: 3 } },
      { n: 'break', ticks: 3, p: { th: 116, lit: 2, burst: 4 } },
      { n: 'bounce', ticks: 2, p: { th: 103, lit: 2, burst: 5 } },
      { n: 'bounce 2', ticks: 2, p: { th: 109, lit: 2, burst: 5 } },
      { n: 'settle', ticks: gold ? 18 : 15, p: { th: 106, lit: 2, burst: 6 } }
    ];
    var t = 0; L.forEach(function (f) { f.ms = R(f.ticks * 1000 / 30); f.at = R(t * 1000 / 30); t += f.ticks; }); return L;
  }

  /* ================= cache + draw ================= */
  var CACHE = {};
  function render(design, tier, size, pose) { if (Object.keys(CACHE).length > 600) CACHE = {}; var key = design + tier + size + JSON.stringify(pose || {}); if (CACHE[key]) return CACHE[key]; var r = build(design, tier, size, pose); CACHE[key] = r; return r; }
  /* a full frame (chest + burst) on its own canvas; F.cv has the chest's floor point at (F.fx, F.fy) */
  function composite(design, tier, size, pose, tick) {
    var S = render(design, tier, size, pose), k = S.k, pad = R(60 * k), W = S.cv.width + 2 * pad, H = S.cv.height + pad, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d'), F = { cx: S.fx + pad, rimY: S.rimY + pad, seamY: S.rimY + pad - 1, ow: S.ow, k: k };
    burst(g, F, tier, pose.burst || 0, tick || 0, true);
    g.drawImage(S.cv, pad, pad);
    burst(g, F, tier, pose.burst || 0, tick || 0, false);
    return { cv: cv, fx: S.fx + pad, fy: S.fy + pad, rimY: F.rimY, k: k, ow: S.ow };
  }
  /* draw(ctx, design, tier, x, y, opts): x, y = the floor point under the chest's centre, in ctx px.
     opts = { size: 'game' | 'reveal', frame: index into frames() (or pose: {...}), tick, scale: whole screen px per art px (default 1), pool: true (a light pool on the floor, 3 flat rings) } */
  function draw(ctx, design, tier, x, y, o) {
    o = o || {}; var size = o.size || 'game', m = Math.max(1, R(o.scale || 1)), pose = o.pose || (o.frame != null ? frames(design, tier, o)[o.frame].p : { th: 0 });
    if (tier === 'gold' && !pose.th && !pose.sq && !pose.lift && o.tick) { var span = 2 * GEO[design][size].hw + 120, sp = Math.floor(o.tick / 2) % (span + 40); if (sp < span) { pose = Object.assign({}, pose, { sheen: sp - 60 }); } }   // the idle gleam (every ~2.5-4 s)
    var C = composite(design, tier, size, pose, o.tick || 0), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    if (!o.noShadow) {   // contact shadow on the deck: 2 flat rings, on the m grid
      ctx.fillStyle = '#0a0612'; [[1, 0.3], [0.8, 0.3]].forEach(function (r) { ctx.globalAlpha = r[1]; var ry = Math.max(1, R(2 * C.k * r[0])), rx = (C.ow + 3) * r[0] * 1.08;
        for (var j = -ry; j <= ry; j++) { var hh = R(rx * Math.sqrt(Math.max(0, 1 - Math.pow(j / (ry + 0.5), 2)))); if (hh > 0) ctx.fillRect(R(x) - hh * m, R(y) + j * m, 2 * hh * m, m); } }); ctx.globalAlpha = 1; }
    if (o.pool && pose.burst) {   // a soft light pool on the floor: 3 flat rings (alpha only here, never inside the sprite), rows on the m grid
      var col = TIERS[tier].hex, rx0 = C.ow * 1.25, a0 = pose.burst >= 6 ? 0.16 : 0.24; ctx.fillStyle = col;
      [1, 0.7, 0.42].forEach(function (f) { ctx.globalAlpha = a0; var ry = Math.max(2, R(5 * C.k * f)), rx = rx0 * f;
        for (var j = -ry; j < ry; j++) { var hh = R(rx * Math.sqrt(Math.max(0, 1 - Math.pow((j + 0.5) / ry, 2)))); if (hh > 0) ctx.fillRect(R(x) - hh * m, R(y) + j * m, 2 * hh * m, m); } }); ctx.globalAlpha = 1; }
    ctx.drawImage(C.cv, R(x) - C.fx * m, R(y) - C.fy * m, C.cv.width * m, C.cv.height * m); ctx.imageSmoothingEnabled = sm; return C;
  }
  /* the bare chest sprite (no burst), for lint: canvas at art px */
  function sprite(design, tier, size, pose) { return render(design, tier, size, pose || { th: 0 }).cv; }

  window.CHESTART = { breath: BREATH, designs: DESIGNS, tiers: TIERS, ramps: RAMP, geo: GEO, draw: draw, frames: frames, render: render, composite: composite, sprite: sprite };
})();
