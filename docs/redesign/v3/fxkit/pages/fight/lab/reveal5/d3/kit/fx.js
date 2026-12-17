/* REVEALKIT FX (d3): particles and light, every one a pure function of (origin, age, seed): no per-frame allocation, no state,
   so seek(ms) is exact and nothing leaks ("pooled" = nothing is ever created per frame). q = the pixel grid of the layer
   (1 on the 640x360 world, 4 on the screen). All hard pixels, no blur.
   RK.FX.burst(g, x, y, age, o)     sparks flying out and falling: o = { n, cols, sp, grav, life, q, z, seed }
   RK.FX.coins(g, age, o)           big chunky coins RAINING from the top (4-frame spin), bouncing once: o = { n, x0, x1, floor, q, seed, life }
   RK.FX.coin(g, x, y, fr, q)       one coin, spin frame fr (0..3)
   RK.FX.dust(g, x, y, age, o)      dust puffs left and right (a landing)
   RK.FX.bolt(g, x0, y0, x1, y1, seed, w, cols, q)  a jagged lightning bolt with forks
   RK.FX.speedLines(g, cx, cy, age, o)   radial lines rushing to the centre (screen layer)
   RK.FX.sunburst(g, cx, cy, rot, o)     alternating wedges over the whole frame (LEGENDARY's white-gold burst)
   RK.FX.godRays(g, x, y, ang, age, o)   slanted light shafts from one corner (stepped alpha)
   RK.FX.converge(g, tx, ty, age, o)     motes on curved paths converging into one point (the Itano circus: light gathering into the lock)
   RK.FX.spray(g, x, y, age, o)          water spray and foam
   RK.FX.sparkle(g, x, y, s, col, q)     a 4-point twinkle */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round, PI2 = Math.PI * 2;
  function sq(g, x, y, z, c, q) { g.fillStyle = c; g.fillRect(Math.floor(x / q) * q, Math.floor(y / q) * q, z, z); }
  function burst(g, x, y, age, o) {
    o = o || {}; var life = o.life || 650; if (age < 0 || age > life) return;
    var rr = U.rng((o.seed || 1) * 7919 + 13), s = age / 1000, n = o.n || 16, q = o.q || 1, cols = o.cols || ['#FFFFFF'], z0 = o.z || 2 * q;
    for (var i = 0; i < n; i++) {
      var an = o.up ? -Math.PI / 2 + (rr() - 0.5) * (o.spread || 2.2) : rr() * PI2, v = (o.sp || 160) * (0.4 + rr() * 0.9);
      var px = x + Math.cos(an) * v * s, py = y + Math.sin(an) * v * s * (o.flat || 0.8) + (o.grav === undefined ? 260 : o.grav) * s * s;
      var z = age > life * 0.66 ? Math.max(q, z0 - q) : z0; sq(g, px, py, z, cols[i % cols.length], q);
    }
  }
  var CC = ['#FFF6C8', '#FFD23C', '#E09A10', '#8A4A08', '#3A1C02'];
  function coin(g, x, y, fr, q) {
    q = q || 1; var w = [6, 4, 2, 4][fr % 4] * q, h = 6 * q; x = R(x / q) * q; y = R(y / q) * q;
    g.fillStyle = CC[4]; g.fillRect(x - w / 2 - q, y - h / 2 - q, w + 2 * q, h + 2 * q);
    g.fillStyle = CC[2]; g.fillRect(x - w / 2, y - h / 2, w, h);
    g.fillStyle = CC[1]; g.fillRect(x - w / 2, y - h / 2, Math.max(q, w - q), h - q);
    if (fr % 4 !== 2) { g.fillStyle = CC[0]; g.fillRect(x - w / 2, y - h / 2, q, q * 2); }
  }
  function coins(g, age, o) {
    var n = o.n || 30, q = o.q || 1, rr = U.rng((o.seed || 5) * 31), floor = o.floor || 330, life = o.life || 2400;
    for (var i = 0; i < n; i++) {
      var x = U.lerp(o.x0 || 0, o.x1 || 640, rr()), delay = rr() * (o.spread || 900), v = 120 + rr() * 120, a = age - delay, sp = rr();
      if (a < 0 || a > life) continue; var s = a / 1000, y = -20 + v * s + 320 * s * s;
      if (y > floor) { var tb = (Math.sqrt(v * v + 4 * 320 * (floor + 20)) - v) / 640, after = s - tb; if (after > 0.5) continue; y = floor - Math.max(0, 140 * after - 320 * after * after); x += after * (sp - 0.5) * 80; }
      coin(g, x, y, Math.floor(a / 70 + sp * 4), q);
    }
  }
  function dust(g, x, y, age, o) {
    o = o || {}; var life = o.life || 700; if (age < 0 || age > life) return; var rr = U.rng((o.seed || 3) * 101), u = age / life, q = o.q || 1;
    for (var i = 0; i < (o.n || 14); i++) { var side = i % 2 ? 1 : -1, sp = 10 + rr() * (o.spread || 60), px = x + side * (8 + sp * U.eo(u)), py = y - 2 - rr() * 7 - 14 * U.eo(u) * rr(), s = Math.max(q, R((4 + rr() * 6) * (1 - u * 0.8) / q) * q);
      g.fillStyle = u < 0.5 ? (o.c1 || '#D8B888') : (o.c2 || '#A88A68'); g.fillRect(R((px - s / 2) / q) * q, R((py - s / 2) / q) * q, s, s); }
  }
  function boltPts(x0, y0, x1, y1, seed, n) {
    var pts = [[x0, y0]]; n = n || 9; var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    for (var i = 1; i < n; i++) { var u = i / n, j = (U.hash(seed, i) - 0.5) * L * 0.16; pts.push([x0 + dx * u + nx * j, y0 + dy * u + ny * j]); }
    pts.push([x1, y1]); return pts;
  }
  function bolt(g, x0, y0, x1, y1, seed, w, cols, q) {
    cols = cols || ['#3A2A7A', '#B8C8FF', '#FFFFFF']; w = w || 3; var pts = boltPts(x0, y0, x1, y1, seed);
    RK.P.path(g, pts, w + 4, cols[0]); RK.P.path(g, pts, w + 1, cols[1]); RK.P.path(g, pts, Math.max(1, w - 1), cols[2]);
    for (var f = 0; f < 2; f++) { var k = 2 + Math.floor(U.hash(seed, 40 + f) * (pts.length - 4)), p = pts[k], ang = Math.atan2(y1 - y0, x1 - x0) + (f ? 0.7 : -0.7), l = Math.hypot(x1 - x0, y1 - y0) * 0.25;
      var fp = boltPts(p[0], p[1], p[0] + Math.cos(ang) * l, p[1] + Math.sin(ang) * l, seed + 9 + f, 4); RK.P.path(g, fp, w, cols[0]); RK.P.path(g, fp, Math.max(1, w - 2), cols[1]); }
    return pts;
  }
  function speedLines(g, cx, cy, age, o) {
    o = o || {}; var n = o.n || 36, col = o.col || '#FFFFFF', r0 = o.r0 || 220, a = o.a === undefined ? 0.9 : o.a;
    for (var i = 0; i < n; i++) {
      var an = U.hash(i, Math.floor(age / 50)) * PI2, len = 160 + U.hash(i, 7 + Math.floor(age / 50)) * 380, w = 4 + Math.floor(U.hash(i, 3) * 3) * 4, r1 = r0 + U.hash(i, 5) * 160;
      g.fillStyle = U.rgba(i % 3 ? col : (o.col2 || col), a);
      g.beginPath(); var c = Math.cos(an), s = Math.sin(an), px = -s * w / 2, py = c * w / 2;
      g.moveTo(cx + c * r1, cy + s * r1); g.lineTo(cx + c * (r1 + len) + px, cy + s * (r1 + len) + py); g.lineTo(cx + c * (r1 + len) - px, cy + s * (r1 + len) - py); g.closePath(); g.fill();
    }
  }
  function sunburst(g, cx, cy, rot, o) {
    o = o || {}; var n = o.n || 18, cols = o.cols || ['#FFE680', '#FFF6C8'];
    g.fillStyle = o.bg || cols[0]; g.fillRect(0, 0, o.w || 1280, o.h || 720);
    RK.P.rays(g, cx, cy, n, o.len || 1600, Math.PI / n * 0.55, [cols[1]], 1, rot, 0, false);
    if (o.core) { RK.P.disc(g, cx, cy, o.core, o.coreCol || '#FFFBE0', 4); RK.P.disc(g, cx, cy, o.core * 0.7, '#FFFFFF', 4); }
  }
  function godRays(g, x, y, ang, age, o) {
    o = o || {}; var n = o.n || 5, col = o.col || '#FFE680';
    for (var i = 0; i < n; i++) {
      var a = ang + (i - n / 2) * 0.09 + Math.sin(age / 900 + i) * 0.01, w = 10 + U.hash(i, 1) * 16, L = 700, al = (o.a || 0.22) * (0.6 + 0.4 * U.hash(i, 2 + Math.floor(age / 400)));
      var c = Math.cos(a), s = Math.sin(a), px = -s * w, py = c * w, x0 = x + U.hash(i, 3) * 60;
      g.fillStyle = U.rgba(col, U.step(al / 0.4, 4) * 0.4);
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + px, y + py); g.lineTo(x0 + c * L + px * 3, y + s * L + py * 3); g.lineTo(x0 + c * L, y + s * L); g.closePath(); g.fill();
    }
  }
  function converge(g, tx, ty, age, o) {
    o = o || {}; var n = o.n || 24, cols = o.cols || ['#FFFFFF'], rad = o.r || 260, per = o.per || 700, q = o.q || 1;
    for (var i = 0; i < n; i++) {
      var ph = ((age + i * per / n) % per) / per; if (age < i * per / n * 0.5) continue;
      var a0 = U.hash(i, 17) * PI2, swirl = (o.swirl || 1.6) * (1 - ph), r = rad * (1 - U.ei(ph)) * (0.6 + 0.4 * U.hash(i, 18));
      var x = tx + Math.cos(a0 + swirl) * r, y = ty + Math.sin(a0 + swirl) * r * (o.sy || 0.7);
      sq(g, x, y, (ph > 0.7 ? 1 : 2) * q, cols[i % cols.length], q);
    }
  }
  function spray(g, x, y, age, o) {
    o = o || {}; burst(g, x, y, age, { n: o.n || 24, cols: ['#E8FFF9', '#19D3C5', '#FFFFFF', '#8AF2E8'], sp: o.sp || 200, grav: 300, life: o.life || 900, up: true, spread: o.spread || 1.6, q: o.q || 1, seed: o.seed || 4, z: o.z });
  }
  function sparkle(g, x, y, s, col, q) { q = q || 1; g.fillStyle = col; x = R(x / q) * q; y = R(y / q) * q; g.fillRect(x - s * q, y, (2 * s + 1) * q, q); g.fillRect(x, y - s * q, q, (2 * s + 1) * q); }
  RK.FX = { burst: burst, coins: coins, coin: coin, dust: dust, bolt: bolt, boltPts: boltPts, speedLines: speedLines, sunburst: sunburst, godRays: godRays, converge: converge, spray: spray, sparkle: sparkle };
})();
