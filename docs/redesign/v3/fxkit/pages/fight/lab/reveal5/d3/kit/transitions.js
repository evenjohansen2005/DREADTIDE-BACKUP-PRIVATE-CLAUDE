/* REVEALKIT TRANSITIONS (d3): the black, the quiet lamp, the line, the EYELID, and CALAMITY's world (the maelstrom seen from ABOVE).
   RK.TRANS.black(ctx)                         every pixel black (#000000: the measured black)
   RK.TRANS.lamp(ctx, age)                     ONE teal pixel in the exact centre (a 4x4 screen pixel), lit in a single frame
   RK.TRANS.line(ctx, u)                       the pixel stretches into a 4 px horizon line across the full width (u 0..1, from the centre out)
   RK.TRANS.eyelid(ctx, u, drawInside)         the line SPLITS open top and bottom like an eye opening (u 0..1); drawInside(ctx) paints the iris
                                               (the new world) first; the lids are black with a teal lash line; staircase edges (8 px columns)
   RK.TRANS.maelstrom(g, age, o)               the maelstrom from above on the world canvas: o = { scale (1 = the whole spiral, 4 = deep in), cx, cy, ship: bool, spin }
                                               3 pre-baked ring layers that rotate at different speeds (nearest-neighbour: pixels stay one size)
   RK.TRANS.bakeMaelstrom()                    makes the layers once (also called lazily) */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, P = RK.P, R = Math.round;
  function black(ctx) { ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 1280, 720); }
  function lamp(ctx, age) { if (age < 0) return; ctx.fillStyle = '#19D3C5'; ctx.fillRect(636, 356, 8, 8); if (age > 160) { ctx.fillStyle = U.rgba('#19D3C5', 0.25); ctx.fillRect(632, 352, 16, 16); ctx.fillStyle = '#E8FFF9'; ctx.fillRect(638, 358, 4, 4); } }
  function line(ctx, u) { var w = R(U.eo(u) * 640 / 8) * 8; ctx.fillStyle = '#19D3C5'; ctx.fillRect(640 - w, 358, w * 2, 4); ctx.fillStyle = '#E8FFF9'; ctx.fillRect(640 - R(w * 0.4 / 4) * 4, 358, R(w * 0.8 / 4) * 4, 4); ctx.fillRect(636, 356, 8, 8); }
  function eyelid(ctx, u, drawInside) {
    var e = U.eo(u), H = 360 * e * 1.15;
    if (drawInside) drawInside(ctx);
    ctx.fillStyle = '#000000';
    for (var x = 0; x < 1280; x += 8) {
      var nx = (x + 4 - 640) / 640, hh = H * Math.sqrt(Math.max(0, 1 - nx * nx)) * (1 + 0.15 * e), top = R((360 - hh) / 4) * 4, bot = R((360 + hh) / 4) * 4;
      if (hh < 2) { top = 358; bot = 362; }
      ctx.fillRect(x, 0, 8, Math.max(0, top)); ctx.fillRect(x, bot, 8, 720 - bot);
      if (e < 1) { ctx.fillStyle = '#19D3C5'; ctx.fillRect(x, top - 4, 8, 4); ctx.fillRect(x, bot, 8, 4); ctx.fillStyle = '#000000'; }
    }
  }
  /* ---- the maelstrom from above */
  var LAY = null, SZ = 720;
  function hx(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function bakeMaelstrom() {
    if (LAY) return LAY; LAY = [];
    var C = { navy: hx('#0B1026'), deep: hx('#070A1A'), d2: hx('#0E1E3A'), teal: hx('#19D3C5'), tealD: hx('#0E6A70'), tealM: hx('#128A8E'), foam: hx('#E8FFF9'), black: hx('#020208') };
    for (var L = 0; L < 3; L++) {
      var c = P.canvas(SZ, SZ), g = c.getContext('2d', { willReadFrequently: true }), id = g.createImageData(SZ, SZ), d = id.data;
      for (var y = 0; y < SZ; y++) for (var x = 0; x < SZ; x++) {
        var dx = x - SZ / 2 + 0.5, dy = y - SZ / 2 + 0.5, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx), o = (y * SZ + x) * 4, col = null;
        var s = th + Math.log(Math.max(4, r)) * 2.3, arms = 5;
        if (L === 0) {   /* the ocean: navy with concentric current rings, darker toward the eye; the eye is a black funnel */
          if (r < 26) col = C.black; else if (r < 40) col = C.deep;
          else { var ringv = Math.sin(r / 9 + th * 0.5); col = ringv > 0.82 ? C.d2 : (r < 120 ? C.deep : C.navy); }
        } else if (L === 1) {   /* the arms: teal bands of current */
          var v = Math.sin(s * arms + 0.0);
          if (r > 30 && r < 352 && v > 0.55) col = v > 0.86 ? C.teal : (r < 90 ? C.tealM : C.tealD);
        } else {   /* foam lines riding the arm edges, and sparks */
          var v2 = Math.sin(s * arms + 0.35), w = Math.sin(s * 2 + r / 40);
          if (r > 34 && r < 350 && v2 > 0.93 && w > -0.3) col = C.foam;
          else if (r > 40 && r < 340 && U.hash(x, y) > 0.9985) col = C.teal;
        }
        if (col) { d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; }
      }
      g.putImageData(id, 0, 0); LAY.push(c);
    }
    return LAY;
  }
  function maelstrom(g, age, o) {
    o = o || {}; var L = bakeMaelstrom(), sc = o.scale || 1, cx = o.cx === undefined ? 320 : o.cx, cy = o.cy === undefined ? 180 : o.cy, spin = o.spin || 1;
    var art = RK.ART.find('world', ['maelstrom']);
    g.fillStyle = '#0B1026'; g.fillRect(0, 0, 640, 360);
    g.save(); g.imageSmoothingEnabled = false;
    [0.00004, 0.00016, 0.00024].forEach(function (w, i) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.translate(cx, cy); g.rotate(-age * w * spin * (1 + sc * 0.4)); g.scale(sc * 0.62, sc * 0.62);
      g.drawImage(L[i], -SZ / 2, -SZ / 2);
    });
    g.restore();
    /* bioluminescent sparks swimming along the arms */
    for (var i = 0; i < 40; i++) { var a = U.hash(i, 3) * U.PI2 - age * 0.0009 * (1 + U.hash(i, 4)), r = (40 + U.hash(i, 5) * 300) * sc * 0.62, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (x < 0 || x > 640 || y < 0 || y > 360) continue; g.fillStyle = i % 3 ? '#19D3C5' : '#E8FFF9'; g.fillRect(R(x), R(y), 1 + (i % 4 === 0 ? 1 : 0), 1); }
    /* the tiny ship at the edge (only in the wide view) */
    if (o.ship && sc < 1.6) { var sa = -age * 0.00012 + 2.2, sr = 260 * sc * 0.62, sx = R(cx + Math.cos(sa) * sr), sy = R(cy + Math.sin(sa) * sr);
      P.rect(g, sx - 5, sy - 2, 10, 4, '#3A2414'); P.rect(g, sx - 4, sy - 1, 8, 2, '#6A4A2A'); P.rect(g, sx - 1, sy - 5, 2, 4, '#F4ECD8'); P.rect(g, sx + 6, sy - 1, 6, 1, '#E8FFF9'); }
    if (art) RK.ART.draw(g, art, 0, cx, cy, sc);
  }
  RK.TRANS = { black: black, lamp: lamp, line: line, eyelid: eyelid, maelstrom: maelstrom, bakeMaelstrom: bakeMaelstrom };
})();
