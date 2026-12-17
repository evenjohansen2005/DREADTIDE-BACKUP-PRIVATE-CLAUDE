/* REVEALKIT / FX: particles and light shapes, all hard pixels, all a pure function of (beat, t): no per-frame allocation,
   no state to pool (each particle is computed from its beat's seed and age; counts are capped per effect). D1, brief 140.
   Beats on module 'FX' (world px unless params.screen):
     burst     { x, y, n, cols, sp, life, g, seed, s }    hard sparks flying out, gravity g
     coins     { x, y, n, sp, life }                      chunky 4-frame spinning coins popping out and bouncing on the deck (yDeck)
     coinrain  { ms, n }                                  coins RAIN from the top of the frame, spin, bounce (LEGENDARY)
     ring      { x, y, r, ms, col, th, sy }               a shockwave ring (RARE's ring wave across the deck: sy 0.25)
     dust      { x, y, n, spread }                        landing dust puffs
     bolt      { x0, y0, x1, y1, ms, col, w, seed, fork } a jagged lightning bolt with forks (lasts ms, flickers 2 frames)
     motes     { x, y, ms, col, n, r }                    motes fly on CURVED paths and converge into (x, y) (the Itano circus)
     speed     { x, y, ms, col }                          radial speed lines rushing to the centre (screen)
     sunburst  { x, y, ms, a, b, n }                      a slowly turning field of hard wedges, two tones (LEGENDARY's white-gold)
     runes     { x, y, r, ms, col }                       a ring of runes drawing itself, then orbiting (EPIC)
     arcs      { x, y, w, h, ms, col }                    arcane arcs crackling around a box (EPIC)
     spray     { x, y, ms, n, w }                         sea spray / water bursting up
     rays      { x, y, ms, col, n, len }                  a ray fan from a point (the open's pillar of light uses 'pillar')
     pillar    { x, y, ms, col, w }                       a pillar of light shooting up from (x, y)
   RK.FX.draw(g, tl, t, layer) draws every live FX beat of that layer ('world' default, 'screen', 'back' = behind the chest) */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round;
  var FX = RK.FX = {};
  var COIN = null;
  function coinFrames() {
    if (COIN) return COIN; COIN = [];
    var P = ['#5A2A06', '#C97A12', '#F2A81D', '#FFD23C', '#FFF6B0'], W = [5, 4, 2, 4];
    for (var f = 0; f < 4; f++) { var c = U.canvas(11, 11), g = c.g, w = W[f];
      for (var y = -5; y <= 5; y++) for (var x = -w; x <= w; x++) { var q = (x * x) / (w * w + 0.6) + (y * y) / 25.6; if (q > 1.02) continue; g.fillStyle = q > 0.66 ? P[0] : (x < 0 || f === 2 ? P[3] : P[2]); if (q > 0.66 && y > 0) g.fillStyle = P[0]; g.fillRect(5 + x, 5 + y, 1, 1); }
      if (w >= 4) { g.fillStyle = P[1]; g.fillRect(5, 3, 1, 5); g.fillStyle = P[4]; g.fillRect(5 - R(w / 2), 3, 1, 1); }
      COIN.push(c); }
    return COIN;
  }
  FX.coin = function (g, x, y, f, k) { var c = coinFrames()[((f % 4) + 4) % 4]; k = k || 4; g.drawImage(c, R(x - 5.5 * k), R(y - 5.5 * k), 11 * k, 11 * k); };
  FX.yDeck = 660;
  var DRAW = {
    burst: function (g, p, a) { var life = p.life || 600; if (a > life) return; var u = a / life, cols = p.cols || ['#FFFFFF'];
      for (var i = 0; i < (p.n || 16); i++) { var an = (p.a0 || 0) + (p.spread || U.PI2) * (i + U.hash(p.seed || 1, i) * 0.8) / (p.n || 16), v = (p.sp || 0.6) * (0.5 + U.hash(p.seed || 1, i + 50) * 0.9), d = v * a * (1 - 0.4 * u), gy = (p.g === undefined ? 0.0007 : p.g) * a * a;
        if (u > 0.7 && U.hash(p.seed || 1, i + 77) < (u - 0.7) * 3) continue; var s = (p.s || 6) * (u < 0.55 ? 1 : 0.5); U.px(g, p.x + Math.cos(an) * d, p.y + Math.sin(an) * d * (p.sy || 0.8) + gy, Math.max(2, R(s / 2) * 2), cols[i % cols.length]); } },
    coins: function (g, p, a) { var life = p.life || 1400; if (a > life) return; var n = p.n || 6, yD = p.floor || FX.yDeck;
      for (var i = 0; i < n; i++) { var an = -Math.PI / 2 + (U.hash(p.seed || 3, i) - 0.5) * 2.2, v = (p.sp || 0.55) * (0.6 + 0.6 * U.hash(p.seed || 3, i + 9)), vx = Math.cos(an) * v, vy = Math.sin(an) * v, gr = 0.0018;
        var x = p.x + vx * a, y = p.y + vy * a + gr * a * a, f = Math.floor(a / 70 + i);
        if (y > yD) { var tHit = (-vy + Math.sqrt(vy * vy + 4 * gr * (yD - p.y))) / (2 * gr), b = a - tHit, vb = -(vy + 2 * gr * tHit) * 0.4; y = yD + vb * b + gr * b * b; if (y > yD) { y = yD; f = 0; } x = p.x + vx * tHit + vx * 0.5 * b; }
        if (a > life - 200 && (Math.floor(a / 66) % 2)) continue; FX.coin(g, x, y, f, p.k || 4); } },
    coinrain: function (g, p, a) { var ms = p.ms || 1800; if (a > ms + 900) return; var n = p.n || 26;
      for (var i = 0; i < n; i++) { var st = U.hash(i, 61) * ms, b = a - st; if (b < 0) continue; var x = 60 + U.hash(i, 62) * 1160, v = 0.55 + U.hash(i, 63) * 0.35, y = -40 + v * b + 0.0006 * b * b; if (y > 760) continue; FX.coin(g, x + Math.sin(b / 200 + i) * 8, y, Math.floor(b / 60 + i), 4 + (i % 3 === 0 ? 1 : 0)); } },
    ring: function (g, p, a) { var ms = p.ms || 500; if (a > ms) return; var u = U.eo(a / ms); U.ring(g, p.x, p.y, 8 + u * (p.r || 300), p.th || 6, p.sy || 1, p.col || '#FFFFFF', 1 - a / ms); if (p.echo) U.ring(g, p.x, p.y, 8 + u * (p.r || 300) * 0.7, (p.th || 6) - 2, p.sy || 1, p.col || '#FFFFFF', 0.6 * (1 - a / ms)); },
    dust: function (g, p, a) { if (a > 700) return; var u = a / 700, n = p.n || 10;
      for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, sp = 30 + U.hash(i, 31) * (p.spread || 140), x = p.x + side * (20 + sp * U.eo(u)), y = p.y - 4 - U.hash(i, 32) * 14 - 30 * U.eo(u) * U.hash(i, 33), s = R((10 + U.hash(i, 34) * 14) * (1 - u * 0.8) / 4) * 4;
        if (s >= 4) U.box(g, x - s / 2, y - s / 2, s, s, u < 0.5 ? (p.col || '#D8B888') : (p.col2 || '#A88A68'), 2); } },
    bolt: function (g, p, a) { var ms = p.ms || 220; if (a > ms) return; if (Math.floor(a / 33) % 3 === 2 && a > 66) return;
      if (p.art) { var fr = RK.ART.frame('world', 'blood_lightning', (p.seed || 0) % 3); if (fr) { RK.ART.draw(g, fr, p.x1, p.y1, 2); return; } } var rr = U.rng(p.seed || 7), pts = [[p.x0, p.y0]], n = 9;
      for (var i = 1; i <= n; i++) { var u = i / n; pts.push([U.lerp(p.x0, p.x1, u) + (i < n ? (rr() - 0.5) * 70 : 0), U.lerp(p.y0, p.y1, u)]); }
      var w = p.w || 8, col = p.col || '#E6F2FF', glow = p.glow || '#7A9CFF';
      for (i = 1; i < pts.length; i++) U.pline(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w + 8, U.rgba(glow, 0.5));
      for (i = 1; i < pts.length; i++) U.pline(g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], w, col);
      if (p.fork !== false) for (var f = 2; f < n - 1; f += 3) { var q = pts[f], fx = q[0] + (rr() - 0.5) * 160, fy = q[1] + 60 + rr() * 60; U.pline(g, q[0], q[1], (q[0] + fx) / 2 + (rr() - 0.5) * 30, (q[1] + fy) / 2, R(w / 2), col); U.pline(g, (q[0] + fx) / 2, (q[1] + fy) / 2, fx, fy, R(w / 2), col); } },
    motes: function (g, p, a) { var ms = p.ms || 900; if (a > ms) return; var n = p.n || 18;
      for (var i = 0; i < n; i++) { var st = U.hash(i, 91) * ms * 0.5, b = a - st, life = ms * 0.5; if (b < 0 || b > life) continue; var u = U.ei(b / life), an = U.hash(i, 92) * U.PI2, r0 = (p.r || 420) * (0.7 + 0.5 * U.hash(i, 93)), sw = (U.hash(i, 94) - 0.5) * 3,
        r = r0 * (1 - u), ang = an + sw * u; U.px(g, p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r * 0.75, u > 0.8 ? 4 : 6, i % 3 ? (p.col || '#FFFFFF') : '#FFFFFF'); } },
    speed: function (g, p, a) { var ms = p.ms || 500; if (a > ms) return; var n = 48;
      for (var i = 0; i < n; i++) { var an = U.hash(i, Math.floor(a / 66)) * U.PI2, r0 = 260 + U.hash(i, 5) * 300, len = 80 + U.hash(i, 6) * 240, k = (a % 132) / 132, rr = r0 - k * 120;
        var x0 = p.x + Math.cos(an) * rr, y0 = p.y + Math.sin(an) * rr, x1 = p.x + Math.cos(an) * (rr + len), y1 = p.y + Math.sin(an) * (rr + len);
        g.strokeStyle = U.rgba(i % 4 ? (p.col || '#FFFFFF') : '#FFFFFF', 0.75 * (1 - a / ms)); g.lineWidth = 4 + (i % 3) * 2; g.beginPath(); g.moveTo(R(x0), R(y0)); g.lineTo(R(x1), R(y1)); g.stroke(); } },
    sunburst: function (g, p, a) { var ms = p.ms || 2000; if (a > ms) return; var n = p.n || 20, rot = a / 2400, grow = U.eo(a / 220), sh = a > ms - 400 ? U.ei((ms - a) / 400) : 1, Rr = 1500 * grow * sh;
      for (var i = 0; i < n; i++) U.wedge(g, p.x, p.y, rot + i * U.PI2 / n, rot + (i + 0.5) * U.PI2 / n, 0, Rr, i % 2 ? p.b : p.a);
      U.disc(g, p.x, p.y, 120 * grow * sh, p.core || '#FFF6C8', 1); U.disc(g, p.x, p.y, 170 * grow * sh, p.core || '#FFF6C8', 0.4); },
    runes: function (g, p, a) { var ms = p.ms || 2000; if (a > ms) return; var n = 12, drawn = U.clamp(a / 500, 0, 1), rot = a / 1300, al = a > ms - 300 ? (ms - a) / 300 : 1;
      for (var i = 0; i < n * drawn; i++) { var an = rot + i * U.PI2 / n, x = p.x + Math.cos(an) * p.r, y = p.y + Math.sin(an) * p.r * 0.32; rune(g, x, y, i, U.rgba(p.col || '#D0A0FF', al)); } },
    arcs: function (g, p, a) { var ms = p.ms || 1500; if (a > ms) return; var ph = Math.floor(a / 66);
      for (var i = 0; i < 3; i++) { if (U.hash(ph, i) < 0.35) continue; var side = U.hash(ph, i + 3), x = p.x - p.w / 2 + side * p.w, y = p.y - U.hash(ph, i + 4) * p.h, px = x, py = y;
        for (var s = 0; s < 5; s++) { var nx = px + (U.hash(ph, s + i * 7) - 0.5) * 50, ny = py - 18 - U.hash(ph, s + 30) * 20; U.pline(g, px, py, nx, ny, s % 2 ? 4 : 6, s % 2 ? '#F2E6FF' : (p.col || '#B060FF')); px = nx; py = ny; } } },
    spray: function (g, p, a) { var ms = p.ms || 900; if (a > ms) return; var n = p.n || 30;
      for (var i = 0; i < n; i++) { var an = -Math.PI / 2 + (U.hash(i, 21) - 0.5) * (p.w || 1.4), v = 0.4 + U.hash(i, 22) * 0.8, x = p.x + Math.cos(an) * v * a, y = p.y + Math.sin(an) * v * a + 0.0012 * a * a, s = U.hash(i, 23) < 0.3 ? 8 : 4;
        if (a / ms > 0.75 && U.hash(i, 24) < 0.5) continue; U.px(g, x, y, s, i % 3 ? '#E8FFF9' : (p.col || '#8EF0E0')); } },
    rays: function (g, p, a) { var ms = p.ms || 800; if (a > ms) return; var al = a < 100 ? a / 100 : a > ms - 300 ? (ms - a) / 300 : 1; U.rays(g, p.x, p.y, p.n || 12, (p.len || 500) * U.eo(a / 300), 0.12, [p.col || '#FFFFFF', U.mix(p.col || '#FFFFFF', '#FFFFFF', 0.5)], 0.6 * al, a / 3000, 30); },
    pillar: function (g, p, a) { var ms = p.ms || 1200; if (a > ms) return; var up = U.eo(a / 220), al = a > ms - 400 ? (ms - a) / 400 : 1, w = (p.w || 120) * (a < 120 ? a / 120 : 1) * (1 + 0.06 * Math.sin(a / 50));
      var top = p.y - 900 * up; g.fillStyle = U.rgba(p.col || '#FFFFFF', 0.35 * al); g.fillRect(R(p.x - w), R(top), R(w * 2), R(p.y - top));
      g.fillStyle = U.rgba(p.col || '#FFFFFF', 0.55 * al); g.fillRect(R(p.x - w * 0.6), R(top), R(w * 1.2), R(p.y - top));
      g.fillStyle = U.rgba(U.mix(p.col || '#FFFFFF', '#FFFFFF', 0.6), 0.8 * al); g.fillRect(R(p.x - w * 0.22), R(top), R(w * 0.44), R(p.y - top)); }
  };
  var RUNE = [['##.', '#.#', '##.'], ['###', '.#.', '.#.'], ['#.#', '###', '#.#'], ['.#.', '###', '#.#'], ['#..', '###', '..#']];
  function rune(g, x, y, i, col) { var r = RUNE[i % RUNE.length]; for (var j = 0; j < 3; j++) for (var k = 0; k < 3; k++) if (r[j][k] === '#') { g.fillStyle = col; g.fillRect(R(x - 6 + k * 4), R(y - 6 + j * 4), 4, 4); } }
  FX.draw = function (g, tl, t, layer) {
    layer = layer || 'world'; var L = tl.all('FX');
    for (var i = 0; i < L.length; i++) { var b = L[i]; if (b.t > t) break; var p = b.params; if ((p.layer || 'world') !== layer) continue; var a = t - b.t; if (a > 6000) continue; var f = DRAW[b.action]; if (f) f(g, p, a); }
  };
  FX.drawOne = function (g, kind, p, a) { if (DRAW[kind]) DRAW[kind](g, p, a); };
})();
