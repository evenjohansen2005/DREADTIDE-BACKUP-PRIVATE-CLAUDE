/* REVEALKIT / CHEST: the six chest TYPES on the round-2 seven-rung ladders (art/chests/<TYPE>/ladder-1..7.png, made by tools/make_chests.py).
   D1 THE BLUEPRINT, brief 140. Every chest starts at COMMON (rung 1); the rung IS the rarity; each rung is a bigger, richer sprite.
   The OPEN is built from the closed rung: the lid (rows above the seam, inside the box's columns) lifts FRONTALLY, the mouth is dark,
   and a baked HOARD (few big pieces: a hero gem in the rarity colour on the centre axis, white/silver shards, big coins) fills it.
   RK.CHEST = { TYPES, load(base) -> Promise, bake(), spr(type, tier), dims(type, tier) -> { w, h, k, seam, bx0, bx1 },
                draw(g, type, tier, x, y, o), sil(type, tier, col) }
   draw: x, y = bottom-centre in screen px; o = { k (screen px per art px, default per type), sx, sy (squash), open: 0..1 (lid lift),
         white: col (draw as one-colour silhouette), alpha, lidRot } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var CH = RK.CHEST = {};
  CH.TYPES = ['REGULAR', 'GOLD', 'DIAMOND', 'RUBY', 'DEEPSEA', 'KRAKEN'];
  CH.NAMES = { REGULAR: 'REGULAR CHEST', GOLD: 'GOLD CHEST', DIAMOND: 'DIAMOND CHEST', RUBY: 'RUBY CHEST', DEEPSEA: 'DEEP-SEA CHEST', KRAKEN: "KRAKEN'S CHEST" };
  CH.K = { REGULAR: 4, GOLD: 4, DIAMOND: 4, RUBY: 4, DEEPSEA: 4, KRAKEN: 4 };   /* one pixel size for every subject: chest, captain and seals all at 4 screen px per art px */
  CH.SEALS = { REGULAR: 3, GOLD: 4, DIAMOND: 4, RUBY: 5, DEEPSEA: 5, KRAKEN: 6 };
  CH.COL = { REGULAR: '#B8B0A0', GOLD: '#FFC440', DIAMOND: '#A8D8FF', RUBY: '#FF4A6A', DEEPSEA: '#2EC8B0', KRAKEN: '#19D3C5' };
  var RAR = RK.RAR = ['#C8D0DC', '#5CE06A', '#4AA0FF', '#B060FF', '#FFD23C', '#FF2E63', '#19D3C5'];
  RK.RARD = ['#5A6478', '#1E7A30', '#1A4E9A', '#5A2098', '#A46A08', '#8A0A2E', '#0B1026'];
  RK.RARN = ['COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHICAL', 'CALAMITY'];
  var IMG = {}, META = null, BAKE = {};
  CH.load = function (base) {
    return fetch(base + 'chests.json').then(function (r) { return r.json(); }).then(function (m) {
      META = m; var ps = [];
      CH.TYPES.forEach(function (T) { IMG[T] = []; for (var n = 1; n <= 7; n++) (function (T, n) { ps.push(new Promise(function (ok, no) { var im = new Image(); im.onload = function () { IMG[T][n - 1] = im; ok(); }; im.onerror = function () { no(new Error('chest ' + T + n)); }; im.src = base + T + '/ladder-' + n + '.png'; })); })(T, n); });
      return Promise.all(ps);
    });
  };
  /* ------------------------------------------------ gems and coins at art resolution */
  var GEM = [['#2A3040', '#6C7890', '#A0ACC0', '#DCE4F0', '#FFFFFF'], ['#06301A', '#1E8A38', '#3CC050', '#7CF08A', '#E0FFE4'], ['#0A1E4A', '#1E58B8', '#3482EA', '#84C0FF', '#E6F2FF'],
    ['#200A40', '#5A22A8', '#8840E0', '#C494FF', '#F2E6FF'], ['#4A2606', '#C8860E', '#F2B01E', '#FFE06A', '#FFFBE0'], ['#3A0612', '#A00E36', '#E01A50', '#FF6A86', '#FFE0E8'], ['#04101C', '#0C6C7C', '#12A8A8', '#5CF0E0', '#E8FFF9']];
  var SILV = ['#1C2030', '#6A7890', '#A8B4C8', '#DCE4F0', '#FFFFFF'], COIN = ['#5A2A06', '#C97A12', '#F2A81D', '#FFD23C', '#FFF6B0'];
  function gem(g, cx, cy, r, P) {   // an octagon cut, light from the upper left, a table facet, a glint
    var c = Math.max(1, R(r * 0.42));
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) {
      if (Math.abs(x) + Math.abs(y) > 2 * r - c) continue;
      var edge = Math.abs(x) === r || Math.abs(y) === r || Math.abs(x) + Math.abs(y) === 2 * r - c, col;
      if (edge) col = P[0]; else if (Math.abs(x) < r * 0.5 && Math.abs(y) < r * 0.5) col = (x + y < 0) ? P[3] : P[2]; else col = (x + y < 0) ? P[2] : P[1];
      g.fillStyle = col; g.fillRect(cx + x, cy + y, 1, 1);
    }
    g.fillStyle = P[4]; g.fillRect(cx - R(r * 0.4), cy - R(r * 0.4), Math.max(1, R(r * 0.3)), Math.max(1, R(r * 0.3)));
  }
  function coin(g, cx, cy, w, h, P) {
    for (var y = -h; y <= h; y++) for (var x = -w; x <= w; x++) { var q = (x * x) / (w * w + 0.5) + (y * y) / (h * h + 0.5); if (q > 1.05) continue; g.fillStyle = q > 0.62 ? P[0] : (y < 0 ? P[3] : P[2]); if (q > 0.62 && q <= 0.8) g.fillStyle = P[1]; g.fillRect(cx + x, cy + y, 1, 1); }
    g.fillStyle = P[4]; g.fillRect(cx - R(w * 0.4), cy - R(h * 0.4), 1, 1);
  }
  function shard(g, cx, by, w, h, P) {   // a tall white crystal: a pointed column
    for (var y = 0; y < h; y++) { var hw = y < h * 0.3 ? Math.max(0, R(w * y / (h * 0.3))) : w; for (var x = -hw; x <= hw; x++) { g.fillStyle = (Math.abs(x) === hw || y === 0) ? P[0] : (x < 0 ? P[4] : P[2]); g.fillRect(cx + x, by - h + y, 1, 1); } }
  }
  /* the hoard for a mouth of width w (art px), rarity tier n: returns { c, ox (centre), base (row of the rim) } */
  function hoard(w, n, seed) {
    var H = 26, c = U.canvas(w + 8, H + 8), g = c.g, cx = R((w + 8) / 2), base = H + 4, rr = U.rng(seed);
    // the coin bed: a mound, tallest in the middle
    for (var x = 4; x < w + 4; x++) { var u = (x - cx) / (w / 2), top = R(base - 6 - 7 * (1 - u * u)); g.fillStyle = '#C97A12'; g.fillRect(x, top, 1, base - top); g.fillStyle = '#5A2A06'; g.fillRect(x, top, 1, 1); }
    for (var row = 0; row < 3; row++) for (var xx = 6 + row * 2; xx < w + 2; xx += 5) { var uu = (xx - cx) / (w / 2), yy = R(base - 5 - 7 * (1 - uu * uu) + row * 3 + rr() * 1.5); coin(g, xx, yy, 3, 2, rr() < 0.15 ? SILV : COIN); }
    // silver and white for contrast, then the hero gem on the centre axis in the rarity colour
    if (n >= 1) shard(g, cx - R(w * 0.24), base - 8, 2, 11 + n, SILV);
    if (n >= 2) shard(g, cx + R(w * 0.25), base - 7, 2, 9 + n, SILV);
    if (n >= 3) gem(g, cx - R(w * 0.36), base - 9, 3, GEM[R(rr() * 2) + 1]);
    if (n >= 4) gem(g, cx + R(w * 0.37), base - 9, 3, GEM[3]);
    gem(g, cx, base - 13 - Math.min(5, n), 4 + Math.min(3, Math.ceil(n / 2)), GEM[n]);
    for (var k = 0; k < 3 + n; k++) { var x2 = 8 + R(rr() * (w - 8)), u2 = (x2 - cx) / (w / 2); coin(g, x2, R(base - 3 - 4 * (1 - u2 * u2) + rr() * 2), 3, 2, rr() < 0.3 ? SILV : COIN); }
    return { c: c, ox: cx, base: base };
  }
  /* ------------------------------------------------ bake: lid / body split + hoard + silhouettes */
  CH.bake = function () {
    CH.TYPES.forEach(function (T) {
      BAKE[T] = [];
      for (var n = 0; n < 7; n++) {
        var im = IMG[T][n], m = META[T].rungs[n], seam = m.seam, W = im.width, H = im.height;
        var probe = U.canvas(W, H, true); probe.g.drawImage(im, 0, 0); var d = probe.g.getImageData(0, Math.min(H - 1, seam + 2), W, 1).data, bx0 = 0, bx1 = W - 1, mid = R(W / 2);
        for (var x = mid; x >= 0; x--) if (d[x * 4 + 3] > 0) bx0 = x; else break;
        for (x = mid; x < W; x++) if (d[x * 4 + 3] > 0) bx1 = x; else break;
        var lid = U.canvas(W, seam), body = U.canvas(W, H);
        lid.g.drawImage(im, 0, 0, W, seam, 0, 0, W, seam);
        lid.g.globalCompositeOperation = 'destination-in'; lid.g.fillRect(bx0 - 1, 0, bx1 - bx0 + 3, seam);
        body.g.drawImage(im, 0, 0);
        body.g.clearRect(bx0 - 1, 0, bx1 - bx0 + 3, seam);
        var hd = hoard(bx1 - bx0 - 6, n, 31 + n * 7 + T.length);
        BAKE[T][n] = { img: im, W: W, H: H, seam: seam, bx0: bx0, bx1: bx1, lid: lid, body: body, hoard: hd };
      }
    });
  };
  CH.dims = function (T, n) { var b = BAKE[T][n], k = CH.K[T]; return { w: b.W * k, h: b.H * k, k: k, seam: b.seam * k, bx0: b.bx0 * k, bx1: b.bx1 * k, W: b.W, H: b.H }; };
  CH.spr = function (T, n) { return BAKE[T][n].img; };
  CH.sil = function (T, n, col) { return U.sil(BAKE[T][n].img, col); };
  CH.draw = function (g, T, n, x, y, o) {
    o = o || {}; n = U.clamp(n, 0, 6); var b = BAKE[T][n], k = o.k || CH.K[T], sx = o.sx || 1, sy = o.sy || 1;
    var q = Math.max(1, R(k)), w = R(b.W * k * sx / 2) * 2, h = R(b.H * k * sy / 2) * 2, X = R((x - w / 2) / q) * q, Y = R((y - h) / q) * q;   /* snapped to its own pixel grid */
    g.save(); g.imageSmoothingEnabled = false; if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
    if (o.white) { g.drawImage(U.sil(b.img, o.white), X, Y, w, h); g.restore(); return { x0: X, y0: Y, w: w, h: h }; }
    if (!o.open) { g.drawImage(b.img, X, Y, w, h); g.restore(); return { x0: X, y0: Y, w: w, h: h }; }
    /* open: body, dark mouth, hoard, lid lifted (frontal, foreshortened by the lift) */
    var blast = Math.max(0, o.open - 1), op = Math.min(1, o.open);
    var kx = w / b.W, ky = h / b.H, seamY = Y + b.seam * ky, lift = R(op * b.seam * ky * 0.9 / 2) * 2, mx0 = X + (b.bx0 + 2) * kx, mx1 = X + (b.bx1 - 1) * kx;
    var mh = blast > 0 ? Math.min(lift, 8 * ky) : lift; g.fillStyle = '#0A0610'; g.fillRect(R(mx0), R(seamY - mh - 4), R(mx1 - mx0), mh + 8);
    if (o.light) { g.fillStyle = U.rgba(o.light, 0.4 * op); g.fillRect(R(mx0 + kx * 2), R(seamY - Math.min(lift, 6 * ky)), R(mx1 - mx0 - kx * 4), Math.min(lift, 6 * ky)); }
    var hd = b.hoard, hk = kx, rise = R(Math.min(1, op * 1.4) * 6 * ky);
    if (op > 0.15) g.drawImage(hd.c, R((x - hd.ox * hk) / hk) * hk, R((seamY + 4 * ky - hd.base * hk - rise + ky * 2) / hk) * hk, hd.c.width * hk, hd.c.height * hk);
    g.drawImage(b.body, X, Y, w, h);
    var lidH = b.seam * ky * (1 - 0.18 * op), fly = blast > 0 ? R(blast * blast * 2600 / 2) * 2 : 0;   /* a BLAST: the lid flies off its hinges, up and out of the frame */
    if (fly < 900) g.drawImage(b.lid, 0, 0, b.W, b.seam, X + R(blast * 160), R(seamY - lift - lidH - fly), w, R(lidH));
    g.restore();
    return { x0: X, y0: Y, w: w, h: h, mouthY: seamY - lift / 2 };
  };
})();
