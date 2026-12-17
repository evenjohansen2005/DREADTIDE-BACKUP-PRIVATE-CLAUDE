/* THE RARITY SECOND CUE (brief 115, Opus 5.5 helper, 2026-12-16). Seven rarity BADGES whose SHAPE alone tells the tier,
   so the ladder reads without colour (colour-blind players) and at a glance for everyone. Three shape SYSTEMS:
     A = GEM CUT      round -> square -> diamond -> hexagon -> star -> crown -> wave-spiral
     B = SEA OBJECTS  pebble -> shell -> pearl in clam -> compass -> sun -> anchor-crown -> maelstrom eye
     C = FRAME        plain plate -> notched -> riveted -> winged -> crowned shield -> spiked coral -> breaking wave
   Drawn at ART resolution (16x16 or 24x24 art px), whole pixels only, 1-art-px dark hue-shifted outline (never #000),
   flat tones: base (the fixed rarity colour, ART-DIRECTION rule 3) + shade + highlight. CALAMITY is always two-tone:
   abyss navy body + bioluminescent teal light + white foam edge, so it can never read as COMMON's pale grey.
   Shapes are defined in a unit square (u, v in -1..1, v down) and sampled at pixel centres, so 16 and 24 share one design.
   window.RARITY = { tiers, colors, variants, grid(tier, variant, size) -> {n, px[], sil[]}, badge(ctx, tier, x, y, scale, opts) }
     opts: { variant: 'A'|'B'|'C' (default 'A'), size: 16|24 (default 24), silhouette: false, fill: '#0A1226' (silhouette colour) }
     x, y = top-left in ctx pixels; scale = whole screen px per art px (2 on the game's grid). */
(function () {
  'use strict';
  var TIERS = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
  // c = the fixed rarity colour; s = shade; h = highlight; o = outline (very dark, hue-shifted, luma < 0.16)
  var COLORS = [
    { c: '#C8D0DC', s: '#8A94A8', h: '#F4F7FB', o: '#1A1E2C', k: '#5A6478' },
    { c: '#5CE06A', s: '#2E9A48', h: '#C8F8B4', o: '#0A2616', k: '#1E6A34' },
    { c: '#4AA0FF', s: '#2A62C8', h: '#C2E2FF', o: '#0A1838', k: '#1A3E8A' },
    { c: '#B060FF', s: '#7036C2', h: '#E8C8FF', o: '#1C0A38', k: '#4A2080' },
    { c: '#FFD23C', s: '#C88A1A', h: '#FFF6B8', o: '#2C1606', k: '#8A5A0E' },
    { c: '#FF2E63', s: '#B0123E', h: '#FFB4C8', o: '#2C0614', k: '#6A0A24' },
    // CALAMITY: body = abyss navy, s = deep teal, h = foam edge, t = teal light, o = darkest navy
    { c: '#0B1026', s: '#0B4F5E', h: '#E8FFF9', t: '#19D3C5', o: '#02040E', k: '#118E92' }
  ];

  /* ---------------- shape primitives in unit space (u, v in -1..1, v points down) */
  function circ(cx, cy, r) { return function (u, v) { var x = u - cx, y = v - cy; return x * x + y * y <= r * r; }; }
  function ell(cx, cy, rx, ry) { return function (u, v) { var x = (u - cx) / rx, y = (v - cy) / ry; return x * x + y * y <= 1; }; }
  function box(x0, y0, x1, y1) { return function (u, v) { return u >= x0 && u <= x1 && v >= y0 && v <= y1; }; }
  function poly(pts) { return function (u, v) { var inn = false; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { var a = pts[i], b = pts[j];
      if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) inn = !inn; } return inn; }; }
  function star(cx, cy, ro, ri, n, rot) { var p = []; for (var i = 0; i < n * 2; i++) { var a = (rot || -Math.PI / 2) + i * Math.PI / n, r = i % 2 ? ri : ro; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return poly(p); }
  function ngon(cx, cy, r, n, rot) { var p = []; for (var i = 0; i < n; i++) { var a = (rot || -Math.PI / 2) + i * 2 * Math.PI / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return poly(p); }
  function ann(cx, cy, ro, ri, a0, a1) { return function (u, v) { var x = u - cx, y = v - cy, d = x * x + y * y; if (d > ro * ro || d < ri * ri) return false;
      if (a0 === undefined) return true; var a = Math.atan2(y, x); while (a < a0) a += 2 * Math.PI; return a <= a1; }; }
  function or() { var f = [].slice.call(arguments); return function (u, v) { for (var i = 0; i < f.length; i++) if (f[i](u, v)) return true; return false; }; }
  function minus(a, b) { return function (u, v) { return a(u, v) && !b(u, v); }; }
  function and(a, b) { return function (u, v) { return a(u, v) && b(u, v); }; }
  // a ray/trapezoid from radius r0 to r1 at angle a, width w0 -> w1
  function ray(a, r0, r1, w0, w1) { var c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c;
    return poly([[c * r0 + nx * w0 / 2, s * r0 + ny * w0 / 2], [c * r1 + nx * w1 / 2, s * r1 + ny * w1 / 2], [c * r1 - nx * w1 / 2, s * r1 - ny * w1 / 2], [c * r0 - nx * w0 / 2, s * r0 - ny * w0 / 2]]); }
  function crownPts(x0, x1, yb, yv, yt, ym) { var w = x1 - x0; return [[x0, yb], [x0, yt], [x0 + w * 0.25, yv], [x0 + w * 0.5, ym], [x0 + w * 0.75, yv], [x1, yt], [x1, yb]]; }

  /* ---------------- the 21 designs: body = silhouette fn; det = [[fn, colourKey], ...] painted over the lit body */
  var D = { A: [], B: [], C: [] };
  // ===== A: GEM CUT (gains facets and points; grows with rank)
  D.A[0] = { body: circ(0, 0.08, 0.52), det: [[circ(-0.16, -0.1, 0.17), 'h']] };
  D.A[1] = { body: box(-0.6, -0.55, 0.6, 0.65), det: [[box(-0.3, -0.25, 0.3, 0.35), 'k'], [box(-0.3, -0.25, 0.0, 0.05), 'h']] };
  D.A[2] = { body: poly([[0, -1], [0.62, 0], [0, 1], [-0.62, 0]]), det: [[poly([[0, -0.55], [0.36, 0], [0, 0.55], [-0.36, 0]]), 'k'], [poly([[0, -0.55], [0, 0], [-0.36, 0]]), 'h']] };
  D.A[3] = { body: ngon(0, 0, 0.9, 6, 0), det: [[ngon(0, 0, 0.45, 6, 0), 'k'], [poly([[-0.45, 0], [0, 0], [-0.22, -0.39]]), 'h']] };
  D.A[4] = { body: star(0, 0.08, 1.0, 0.5, 5), det: [[star(0, 0.08, 0.45, 0.24, 5), 'h']] };
  D.A[5] = { body: or(poly(crownPts(-0.95, 0.95, 0.8, -0.1, -0.95, -1.0)), box(-0.95, 0.3, 0.95, 0.8)),
    det: [[box(-0.95, 0.3, 0.95, 0.8), 'k'], [circ(0, 0.55, 0.22), 'h'], [box(-0.75, 0.45, -0.45, 0.65), 'h'], [box(0.45, 0.45, 0.75, 0.65), 'h']] };
  // CALAMITY gem: a round wave-spiral (a whirl with a breaking curl bitten out of its rim)
  D.A[6] = { body: minus(circ(0, 0, 1.0), or(circ(0.62, -0.42, 0.36), box(0.62, -0.78, 1.0, -0.42))),
    det: [[ann(0, 0, 0.66, 0.4, -Math.PI * 0.1, Math.PI * 1.2), 't'], [circ(0, 0, 0.22), 'h'], [ann(0, 0, 1.0, 0.8, Math.PI * 0.95, Math.PI * 1.55), 'h']] };

  // ===== B: SEA OBJECTS
  D.B[0] = { body: ell(0, 0.25, 0.72, 0.42), det: [[ell(-0.25, 0.1, 0.25, 0.12), 'h']] };
  (function () { var p = []; for (var i = 0; i <= 20; i++) { var a = Math.PI * (1.12 + 0.76 * i / 20), r = 0.95 - (i % 4 === 2 ? 0.12 : 0); p.push([Math.cos(a) * r, 0.45 + Math.sin(a) * r]); }
    p.push([0.28, 0.5], [0.28, 0.85], [-0.28, 0.85], [-0.28, 0.5]);
    D.B[1] = { body: poly(p) };
    // ribs are measured from the hinge (0, 0.45)
    D.B[1].det = [[shift(ray(-Math.PI / 2, 0.2, 0.8, 0.2, 0.3), 0, 0.45), 'k'], [shift(ray(-Math.PI * 0.75, 0.2, 0.8, 0.2, 0.3), 0, 0.45), 'k'], [shift(ray(-Math.PI * 0.25, 0.2, 0.8, 0.2, 0.3), 0, 0.45), 'k'], [box(-0.28, 0.55, 0.28, 0.85), 's']];
  })();
  function shift(f, dx, dy) { return function (u, v) { return f(u - dx, v - dy); }; }
  D.B[2] = { body: or(circ(0, -0.2, 0.46), and(ell(0, 0.3, 1.0, 0.55), box(-1, 0.3, 1, 1))), det: [[and(ell(0, 0.3, 1.0, 0.55), box(-1, 0.3, 1, 1)), 'k'], [circ(-0.15, -0.35, 0.16), 'h']] };
  D.B[3] = { body: or(circ(0, 0, 0.56), ray(-Math.PI / 2, 0.3, 1.0, 0.6, 0.1), ray(Math.PI / 2, 0.3, 1.0, 0.6, 0.1), ray(0, 0.3, 1.0, 0.6, 0.1), ray(Math.PI, 0.3, 1.0, 0.6, 0.1)),
    det: [[circ(0, 0, 0.44), 'k'], [poly([[0, -0.42], [0.18, 0], [-0.18, 0]]), 'h'], [poly([[0, 0.42], [0.18, 0], [-0.18, 0]]), 's']] };
  D.B[4] = { body: (function () { var f = [circ(0, 0, 0.5)]; for (var i = 0; i < 8; i++) f.push(ray(i * Math.PI / 4 + Math.PI / 8, 0.4, 0.98, 0.4, 0.3)); return or.apply(null, f); })(),
    det: [[circ(0, 0, 0.32), 'h'], [circ(0, 0, 0.16), 'c']] };
  D.B[5] = { body: or(poly(crownPts(-0.5, 0.5, -0.5, -0.78, -1.0, -1.0)), box(-0.17, -0.55, 0.17, 0.8),
      and(ann(0, 0.0, 0.98, 0.66), box(-1, 0.0, 1, 1)), poly([[-1.0, -0.25], [-0.62, 0.1], [-1.0, 0.1]]), poly([[1.0, -0.25], [0.62, 0.1], [1.0, 0.1]])),
    det: [[box(-0.5, -0.78, 0.5, -0.5), 'h'], [box(-0.1, -0.95, 0.1, -0.7), 'k']] };
  // CALAMITY sea object: the maelstrom eye (a whirl with four flung spray hooks, pinwheel)
  D.B[6] = { body: (function () { var f = [circ(0, 0, 0.62)]; for (var i = 0; i < 3; i++) { var a = i * Math.PI * 2 / 3 + 0.4; f.push(and(ann(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.66, 0.3, a - 0.1, a + 2.0), circ(0, 0, 1.02))); } return or.apply(null, f); })(),
    det: [[ann(0, 0, 0.5, 0.28, 0, 4.4), 't'], [circ(0, 0, 0.18), 'h']] };

  // ===== C: FRAME / PLATE (the border escalates; the CALAMITY plate is a breaking wave)
  D.C[0] = { body: box(-0.5, -0.36, 0.5, 0.44), det: [[box(-0.24, -0.1, 0.24, 0.18), 'k']] };
  D.C[1] = { body: minus(box(-0.75, -0.62, 0.75, 0.68), or(box(-1, -1, -0.38, -0.25), box(0.38, -1, 1, -0.25), box(-1, 0.3, -0.38, 1), box(0.38, 0.3, 1, 1), box(-0.12, -1, 0.12, -0.4))),
    det: [[box(-0.18, -0.25, 0.18, 0.3), 'k']] };
  D.C[2] = { body: or(box(-0.62, -0.62, 0.62, 0.62), circ(-0.66, -0.66, 0.32), circ(0.66, -0.66, 0.32), circ(-0.66, 0.66, 0.32), circ(0.66, 0.66, 0.32)),
    det: [[circ(-0.66, -0.66, 0.15), 'h'], [circ(0.66, -0.66, 0.15), 'h'], [circ(-0.66, 0.66, 0.15), 'h'], [circ(0.66, 0.66, 0.15), 'h'], [box(-0.22, -0.22, 0.22, 0.22), 'k']] };
  D.C[3] = { body: or(box(-0.45, -0.6, 0.45, 0.6), poly([[0.4, -0.35], [1.0, -0.85], [1.0, -0.1], [0.8, 0.2], [0.4, 0.4]]), poly([[-0.4, -0.35], [-1.0, -0.85], [-1.0, -0.1], [-0.8, 0.2], [-0.4, 0.4]])),
    det: [[poly([[0.5, -0.3], [0.85, -0.6], [0.85, -0.2]]), 'h'], [poly([[-0.5, -0.3], [-0.85, -0.6], [-0.85, -0.2]]), 'h'], [box(-0.18, -0.25, 0.18, 0.25), 'k']] };
  D.C[4] = { body: or(poly([[-0.68, -0.3], [0.68, -0.3], [0.68, 0.3], [0, 1.0], [-0.68, 0.3]]), poly(crownPts(-0.68, 0.68, -0.25, -0.62, -1.0, -1.0))),
    det: [[box(-0.68, -0.42, 0.68, -0.22), 'k'], [poly([[0, -0.05], [0.3, 0.25], [0, 0.6], [-0.3, 0.25]]), 'h']] };
  D.C[5] = { body: (function () { var f = [box(-0.56, -0.56, 0.56, 0.56)]; [-0.4, 0.4].forEach(function (t) {
      f.push(poly([[t - 0.2, -0.55], [t, -1.0], [t + 0.2, -0.55]]), poly([[t - 0.2, 0.55], [t, 1.0], [t + 0.2, 0.55]]), poly([[-0.55, t - 0.2], [-1.0, t], [-0.55, t + 0.2]]), poly([[0.55, t - 0.2], [1.0, t], [0.55, t + 0.2]])); });
      f.push(poly([[-0.2, -0.55], [0, -0.85], [0.2, -0.55]])); return or.apply(null, f); })(),
    det: [[box(-0.25, -0.25, 0.25, 0.25), 'k'], [box(-0.25, -0.25, 0.0, 0.0), 'h']] };
  // CALAMITY plate: a breaking wave (crest curls over at top right, foam lip, a full-width body)
  D.C[6] = { body: or(box(-1, -0.1, 1, 0.95), poly([[-1, 0.05], [-0.7, -0.35], [-0.2, -0.75], [0.3, -1.0], [0.8, -0.95], [1.0, -0.7], [0.95, -0.35], [0.7, -0.45], [0.55, -0.2], [0.75, 0.05]])),
    det: [[box(-1, 0.4, 1, 0.68), 't'], [poly([[-0.4, -0.6], [0.3, -1.0], [0.8, -0.95], [1.0, -0.7], [0.95, -0.4], [0.6, -0.7], [0.1, -0.7]]), 'h']] };

  /* ---------------- rasteriser: body -> lit tones -> details -> outline ring */
  var CACHE = {};
  function grid(tier, variant, size) {
    variant = variant || 'A'; size = size || 24; var key = tier + variant + size; if (CACHE[key]) return CACHE[key];
    var N = size, n = N - 2, des = D[variant][tier], C = COLORS[tier], px = new Array(N * N), sil = new Array(N * N), body = new Array(N * N), cal = tier === 6;
    function uv(i) { return ((i - 1 + 0.5) / n) * 2 - 1; }
    function inB(x, y) { return x >= 0 && y >= 0 && x < N && y < N && body[y * N + x]; }
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) body[y * N + x] = x >= 1 && y >= 1 && x < N - 1 && y < N - 1 && des.body(uv(x), uv(y));
    var lw = Math.max(1, Math.round(N / 12));   // light/shade rim width in art px (2 at 24, 1 at 16)
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { if (!body[y * N + x]) continue; var col = C.c;
      // directional light from the top-left: rim pixels whose neighbour toward the light is outside = highlight; away from it = shade
      var lit = !inB(x - 1, y) || !inB(x, y - 1), dark = false; for (var k = 1; k <= lw; k++) if (!inB(x + k, y) || !inB(x, y + k) || !inB(x + k, y + k)) dark = true;
      if (dark) col = C.s; if (lit) col = C.h;
      var u = uv(x), v = uv(y); for (var d = 0; d < des.det.length; d++) if (des.det[d][0](u, v)) col = C[des.det[d][1]];
      if (cal && col === C.c && !lit && (!inB(x - 2, y) || !inB(x, y - 2))) col = C.t;   // CALAMITY: teal light just inside the foam edge
      px[y * N + x] = col; sil[y * N + x] = 1; }
    // clean-up: an inner pixel whose colour matches none of its 8 neighbours (an orphan, noise at small sizes) takes its commonest neighbour
    var fix = [];
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var c0 = px[y * N + x]; if (!c0) continue; var cnt = {}, same = false, best = null;
      for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) { if (!i && !j) continue; var q = inB(x + i, y + j) ? px[(y + j) * N + x + i] : null; if (!q) continue; if (q === c0) same = true; cnt[q] = (cnt[q] || 0) + 1; if (!best || cnt[q] > cnt[best]) best = q; }
      if (!same && best) fix.push([y * N + x, best]); }
    fix.forEach(function (f) { px[f[0]] = f[1]; });
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) { if (body[y * N + x]) continue; var touch = false;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (inB(x + dx, y + dy)) touch = true;
      if (touch) { px[y * N + x] = C.o; sil[y * N + x] = 1; } }
    return (CACHE[key] = { n: N, px: px, sil: sil });
  }
  function badge(ctx, tier, x, y, scale, opts) { opts = opts || {}; scale = Math.max(1, Math.round(scale || 2)); var g = grid(tier, opts.variant || 'A', opts.size || 24), N = g.n;
    x = Math.round(x); y = Math.round(y);
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { var c = g.px[j * N + i]; if (!c) continue; ctx.fillStyle = opts.silhouette ? (opts.fill || '#0A1226') : c; ctx.fillRect(x + i * scale, y + j * scale, scale, scale); } }

  window.RARITY = { tiers: TIERS, colors: COLORS.map(function (c, i) { return { name: TIERS[i], base: c.c, shade: c.s, light: c.h, outline: c.o, teal: c.t }; }),
    variants: { A: 'gem cut', B: 'sea objects', C: 'frame' }, grid: grid, badge: badge };
})();
