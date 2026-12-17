/* REVEALKIT FX (D2): hard-pixel effects, every one a pure function of its age (seekable; no particle objects are created per frame, nothing to pool
   but the maths). Kinds (k = 'fx', a = kind, p = params; p.screen = 1 draws after the camera, else in the scene):
     burst {x, y, n, cols, sp, gr, sz, life}   sparks flying out and falling
     ring {x, y, col, r, sy, w}                  a stepped shockwave ring (the RARE deck wave; sy flattens it onto the deck)
     rays {x, y, col, col2, n, len, w, spin}     hard 2-tone light wedges
     pillar {x, y, col, w}                       a light column from the chest to the sky (the open)
     runes {x, y, r, col}                        a ring of runes drawn on, orbiting (EPIC)
     arcs {x, y, col, r}                         crackling arcs around the chest (EPIC, THUNDER aura)
     speed {x, y, col}                           radial speed lines rushing to a point (the punch-in)
     motes {x, y, col, n}                        the "Itano circus": motes on curved paths converging on a point
     coins {n}                                   chunky 4-frame spinning coins raining from the top (LEGENDARY)
     dust {x, y}                                 a landing puff left and right
     splash {x, y, col}                          water spray (DEEP-SEA, KRAKEN, CALAMITY)
     sunburst {x, y, c1, c2}                     the LEGENDARY white-gold sunburst that fills the whole frame (screen)
     veins {x, y, w, h, col}                     light surging into the chest's bands, left to right (UNCOMMON)
   RK.FX = { draw(g, S, t, screen, tq) } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R;
  var COIN = null;
  function coinSpr() { if (COIN) return COIN; COIN = [9, 7, 3, 7].map(function (w, f) { return U.bake(9, 9, function (g) { var rx = w / 2, cx = 4.5, cy = 4.5;
      for (var y = 0; y < 9; y++) for (var x = 0; x < 9; x++) { var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / 4.5, d = dx * dx + dy * dy; if (d > 1) continue; var edge = (dx * 1.2) * (dx * 1.2) + dy * dy > 0.55 && w > 3;
        g.fillStyle = d > 0.72 ? '#5A2C04' : edge ? '#C87A10' : f === 2 ? '#E8A818' : '#FFD23C'; g.fillRect(x, y, 1, 1); }
      if (w > 3) { g.fillStyle = '#FFF4B0'; g.fillRect(3, 2, 1, 2); g.fillStyle = '#C87A10'; g.fillRect(4, 3, 1, 3); } }); }); return COIN; }
  var RUNE = ['#.#.#', '.###.', '#.#.#', '..#..', '.#.#.'];
  function rune(g, x, y, col, s, k) { var r = U.hash(k, 3); for (var j = 0; j < 5; j++) for (var i = 0; i < 5; i++) { var on = U.hash(k * 25 + j * 5 + i, 7) > 0.5; if (on) U.rect(g, R(x + i * s), R(y + j * s), s, s, col); } }
  function draw(g, S, t, screen, tq) {
    tq = tq === undefined ? t : tq;
    S.active('fx', t).forEach(function (b) {
      var p = b.p; if (!!p.screen !== !!screen) return; var a = (p.q ? tq : t) - b.t, u = a / Math.max(1, b.d); if (a < 0) return;
      var k = b.a;
      if (k === 'burst') { var life = p.life || b.d, n = p.n || 16; for (var i = 0; i < n; i++) { var an = U.hash(i, b.t + 1) * Math.PI * 2, sp = (p.sp || 400) * (0.4 + U.hash(b.t, i) * 0.8), s = a / 1000, x = p.x + Math.cos(an) * sp * s, y = p.y + Math.sin(an) * sp * s * (p.sy || 0.8) + (p.gr === undefined ? 900 : p.gr) * s * s, sz = U.snap((p.sz || 6) * (1 - a / life) + 2, 2); if (a < life) U.prect(g, x, y, sz, sz, p.cols[i % p.cols.length]); } }
      else if (k === 'ring') { var rr = (p.r || 600) * U.eo(u), w = p.w || 6; g.save(); g.globalAlpha = 1 - U.step3(u); U.pring(g, p.x, p.y, rr, w, p.col, 2, p.sy || 0.25); U.pring(g, p.x, p.y, rr * 0.86, w / 2, p.col2 || '#FFFFFF', 2, p.sy || 0.25); g.restore(); }
      else if (k === 'rays') { var n2 = p.n || 12, rot = (p.spin || 0) * a / 1000, A = p.grow ? 1 : Math.min(1, a / 100) * (1 - Math.max(0, (a - b.d + 200) / 200)), L0 = p.grow ? U.ei(Math.min(1, a / b.d)) : 1; g.save(); g.globalAlpha = Math.max(0, A); for (var j = 0; j < n2; j++) U.wedge(g, p.x, p.y, rot + j / n2 * Math.PI * 2, (p.w || 0.08) * (0.7 + 0.6 * U.hash(j, 4)) * (p.grow ? 0.5 + L0 * 1.5 : 1), p.r0 || 30, Math.max((p.r0 || 30) + 4, (p.len || 900) * (0.7 + 0.5 * U.hash(j, 9)) * L0), j % 2 ? p.col : (p.col2 || p.col)); g.restore(); }
      else if (k === 'pillar') { var hw = (p.w || 120) * Math.min(1, a / 160) * (1 - Math.max(0, (a - b.d + 250) / 250)); if (hw > 0) { U.rect(g, U.snap(p.x - hw / 2, 2), -20, U.snap(hw, 2), p.y + 20, U.rgba(p.col, 0.45)); U.rect(g, U.snap(p.x - hw / 4, 2), -20, U.snap(hw / 2, 2), p.y + 20, U.rgba(p.col2 || '#FFFFFF', 0.55)); for (var q = 0; q < 10; q++) { var ph = ((tq / 700) + q / 10) % 1; U.prect(g, p.x + (U.hash(q, 2) - 0.5) * hw, p.y - ph * p.y, 4, 8, U.rgba(p.col2 || '#FFFFFF', 1 - ph)); } } }
      else if (k === 'runes') { var n3 = 8, draw0 = Math.min(1, a / 500); for (var m = 0; m < n3; m++) { if (m / n3 > draw0) break; var an3 = m / n3 * Math.PI * 2 + tq / 1400, x3 = p.x + Math.cos(an3) * p.r, y3 = p.y + Math.sin(an3) * p.r * 0.34; rune(g, U.snap(x3 - 10, 2), U.snap(y3 - 10, 2), p.col, 4, m); }
        U.pring(g, p.x, p.y, p.r, 4, U.rgba(p.col, 0.6 * draw0), 2, 0.34); }
      else if (k === 'arcs') { var fr = Math.floor(tq / 66); for (var c = 0; c < (p.n || 3); c++) { if (U.hash(c, fr) < 0.35) continue; var a0 = U.hash(c, fr + 9) * Math.PI * 2, pts = []; for (var z = 0; z < 6; z++) { var an4 = a0 + z * 0.22, rad = p.r * (0.9 + (U.hash(z + c * 7, fr) - 0.5) * 0.35); pts.push([p.x + Math.cos(an4) * rad, p.y + Math.sin(an4) * rad * 0.7]); } U.ppath(g, pts, 6, U.rgba(p.col, 0.5), 2); U.ppath(g, pts, 2, '#FFFFFF', 2); } }
      else if (k === 'speed') { g.save(); g.globalAlpha = Math.max(0, 1 - u); RK.IMPACT.speed(g, p.x, p.y, p.col, Math.floor(tq / 66), 46, 170); g.restore(); }
      else if (k === 'motes') { var n4 = p.n || 24; for (var v = 0; v < n4; v++) { var st = U.hash(v, 1) * 0.6, uu = U.clamp((u - st) / 0.4, 0, 1); if (uu <= 0 || uu >= 1) continue; var a5 = U.hash(v, 2) * Math.PI * 2, r0 = 500 + U.hash(v, 3) * 300, curl = (U.hash(v, 4) - 0.5) * 3, ang = a5 + curl * uu, rad5 = r0 * (1 - U.eio(uu)); U.prect(g, p.x + Math.cos(ang) * rad5, p.y + Math.sin(ang) * rad5 * 0.7, 6, 6, v % 3 ? p.col : '#FFFFFF'); } }
      else if (k === 'coins') { var cs = coinSpr(), n5 = p.n || 40; for (var w2 = 0; w2 < n5; w2++) { var dl = U.hash(w2, 1) * b.d * 0.6, ca = a - dl; if (ca < 0) continue; var cx = U.hash(w2, 2) * 1280, cy = -40 + ca * (0.5 + U.hash(w2, 3) * 0.4) + ca * ca * 0.0004; if (cy > 760) continue; g.drawImage(cs[Math.floor((tq + w2 * 50) / 90) % 4], U.snap(cx, 2), U.snap(cy, 2), 36, 36); } }
      else if (k === 'dust') { for (var d = 0; d < 14; d++) { var side = d % 2 ? 1 : -1, s2 = a / 1000, dx = p.x + side * (40 + (200 + U.hash(d, 1) * 300) * s2), dy = p.y - 10 - (60 + U.hash(d, 2) * 60) * s2 + 200 * s2 * s2, sz2 = U.snap(14 * (1 - u) + 4, 2); if (u < 1) U.prect(g, dx, dy, sz2, sz2, U.rgba(p.col || '#C8B89A', 1 - U.step3(u))); } }
      else if (k === 'splash') { for (var sp2 = 0; sp2 < 26; sp2++) { var an6 = -Math.PI / 2 + (U.hash(sp2, 1) - 0.5) * 2.2, v6 = 300 + U.hash(sp2, 2) * 500, s3 = a / 1000, x6 = p.x + Math.cos(an6) * v6 * s3, y6 = p.y + Math.sin(an6) * v6 * s3 + 1200 * s3 * s3; if (u < 1) U.prect(g, x6, y6, 8, 8, sp2 % 3 ? (p.col || '#8AF0E4') : '#E8FFF9'); } }
      else if (k === 'sunburst') { var n7 = 24, rot7 = a / 4000, A7 = Math.min(1, a / 66); g.save(); g.globalAlpha = A7; U.rect(g, 0, 0, 1280, 720, p.c2); for (var e = 0; e < n7; e += 2) U.wedge(g, p.x, p.y, rot7 + e / n7 * Math.PI * 2, Math.PI / n7, 0, 1600, p.c1);
        for (e = 1; e < n7; e += 4) U.wedge(g, p.x, p.y, rot7 * 1.6 + e / n7 * Math.PI * 2, Math.PI / n7 * 0.35, 60, 1600, p.c3 || '#FFF8D8'); U.pdisc(g, p.x, p.y, 150, U.rgba('#FFF4B0', 0.9), 4); U.pdisc(g, p.x, p.y, 100, '#FFF8E0', 4); g.restore(); }
      else if (k === 'veins') { var fill = U.clamp(u * 1.6, 0, 1), xe = p.x + p.w * fill; g.save(); g.globalAlpha = 1 - Math.max(0, (u - 0.6) / 0.4); for (var y7 = 0; y7 < 3; y7++) { var yy = p.y + p.h * (0.2 + y7 * 0.3); U.rect(g, U.snap(p.x, 2), U.snap(yy, 2), U.snap(xe - p.x, 2), 6, p.col); U.prect(g, xe - 4, yy - 2, 10, 10, '#FFFFFF'); } g.restore(); }
    });
  }
  RK.FX = { draw: draw, coinSpr: coinSpr };
})();
