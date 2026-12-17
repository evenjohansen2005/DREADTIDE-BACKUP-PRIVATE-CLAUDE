/* S5 BEAST FRUITS (swarm lane, brief 039): the beast core. Shared by beasts_a/b/c.js.
   THE LANE RULE: the hero changes SHAPE for the move, and every beast keeps HIS marks (the orange spiked crest of his hair, the teal of his scarf),
   so a stranger still finds him in any still. The change itself is one lane cue, the same on every item: THE BITE (two rows of orange teeth
   close over him like jaws, hold one beat, open on the beast). It closes again to turn him back.
   Drawing: every beast part is drawn as plain shapes into a small scratch canvas, then stamped with a 1 px ink outline (the hero's own navy
   ink #0a1226) by drawing a filled copy at four offsets: one light (top-left), dark undersides, light rims. No anti-aliased paths: polygons
   and ellipses are filled scanline by scanline in whole pixels. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, rng = E.rng, pline = E.pline, disc = E.disc, FXT = E.FXT;
  var OUT = '#0a1226';
  var P = {
    hair: ['#912f0f', '#e2671f', '#f3a060'], scarf: ['#0c596a', '#17a79b', '#3ee0a3'], skin: ['#c4875b', '#eab58c', '#efcfb0'], pale: ['#c0a78a', '#efeadb', '#fffaf0'],
    kraken: ['#6a1a30', '#b83a48', '#f0806a'], storm: ['#141a44', '#2c3a78', '#5e7ab8'], crab: ['#7a2410', '#d0502a', '#f8946a'], serp: ['#0a3a48', '#167f86', '#3fc8b0'],
    wolf: ['#8a3410', '#d8641e', '#f4a45a'], whale: ['#10163a', '#28367a', '#5a74b4'], shrimp: ['#8a1e2a', '#f05a4a', '#ffb090'], puff: ['#9a6a1c', '#eec04a', '#fff0a8'],
    angler: ['#06040c', '#1c1434', '#3a2c60'], shark: ['#1e2840', '#4a5c80', '#9aaccc'], belly: ['#b8a890', '#efe2c8', '#fffaf0'], gold: ['#c98a1c', '#ffd23c', '#fff4d8']
  };

  /* ------------------------------------------------------------ scratch canvases */
  var TMP = {};
  function tmp(n, w, h) { var c = TMP[n]; if (!c) { c = TMP[n] = document.createElement('canvas'); } if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } var x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, w, h); x.imageSmoothingEnabled = false; return c; }
  /* draw fn(ctx) in a w x h box whose top-left lands at (ox, oy) on X, with a 1 px ink outline. o: { flip, ink, noOut } */
  function outlined(X, ox, oy, w, h, fn, o) { o = o || {}; w = Math.ceil(w); h = Math.ceil(h); var A = tmp('a', w, h), a = A.getContext('2d'); fn(a);
    ox = R(ox); oy = R(oy); X.save(); if (o.flip) { X.translate(ox * 2 + w, 0); X.scale(-1, 1); }
    if (!o.noOut) { var Bc = tmp('b', w, h), b = Bc.getContext('2d'); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = o.ink || OUT; b.fillRect(0, 0, w, h);
      X.drawImage(Bc, ox - 1, oy); X.drawImage(Bc, ox + 1, oy); X.drawImage(Bc, ox, oy - 1); X.drawImage(Bc, ox, oy + 1); if (o.thick) { X.drawImage(Bc, ox + 1, oy + 1); X.drawImage(Bc, ox - 1, oy - 1); } }
    X.drawImage(A, ox, oy); X.restore(); }

  /* ------------------------------------------------------------ whole-pixel primitives (local ctx) */
  function ell(c, x, y, rx, ry, col) { if (rx < 0.5 || ry < 0.5) { if (rx >= 0 && ry >= 0) { c.fillStyle = col; c.fillRect(R(x), R(y), 1, 1); } return; } x = R(x); y = R(y); var ryi = Math.round(ry); c.fillStyle = col;
    for (var dy = -ryi; dy <= ryi; dy++) { var w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - dy * dy / ((ry + 0.5) * (ry + 0.5))))); c.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  /* a lit volume: dark underside, base, light cap (light from top-left) */
  function vol(c, x, y, rx, ry, p, noLight) { ell(c, x, y, rx, ry, p[0]); ell(c, x - 0.5, y - 1, Math.max(0, rx - 1), Math.max(0, ry - 1.2), p[1]); if (!noLight && rx > 2 && ry > 2) ell(c, x - rx * 0.32, y - ry * 0.45, Math.max(0.5, rx * 0.36), Math.max(0.5, ry * 0.24), p[2]); }
  /* scanline polygon (even-odd) at pixel centres */
  function poly(c, pts, col) { var y0 = 1e9, y1 = -1e9, i; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); c.fillStyle = col;
    for (var y = Math.floor(y0); y <= Math.ceil(y1); y++) { var yc = y + 0.5, xs = []; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) { var xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]); if (xb > xa) c.fillRect(xa, y, xb - xa, 1); } } }
  /* a sphere-swept tube along pts with radius rf(u) (u 0..1 from the first point); light along the top, dark underneath */
  function tube(c, pts, rf, p, o) { o = o || {}; var S = [], i, L = 0; for (i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    var acc = 0; S.push([pts[0][0], pts[0][1], 0]); for (i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d)); for (var k = 1; k <= n; k++) { S.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), (acc + d * k / n) / Math.max(1, L)]); } acc += d; }
    S.forEach(function (s) { var r = rf(s[2]); c.fillStyle = p[0]; ell(c, s[0], s[1], r, r, p[0]); });
    S.forEach(function (s) { var r = rf(s[2]) - 1; if (r >= 0) ell(c, s[0] - 0.4, s[1] - 0.8, r, r, p[1]); });
    if (!o.noLight) S.forEach(function (s, j) { var r = rf(s[2]); if (r >= 2.2) { c.fillStyle = p[2]; c.fillRect(R(s[0] - r * 0.3), R(s[1] - r + 1), 1, 1); } });
    if (o.dots) S.forEach(function (s, j) { var r = rf(s[2]); if (j % o.dots.every === 0 && r >= 2) { c.fillStyle = o.dots.col; c.fillRect(R(s[0]) , R(s[1] + r * 0.45), r >= 3.5 ? 2 : 1, 1); } });
    return S; }
  function eye(c, x, y, s, look) { x = R(x); y = R(y); s = s || 1; c.fillStyle = '#fffaf0'; c.fillRect(x, y, 2 * s, 2 * s); c.fillStyle = OUT; c.fillRect(x + (look === -1 ? 0 : s), y + (s > 1 ? 1 : 0), s, s + (s > 1 ? 1 : 0)); }
  function angryEye(c, x, y, s, flip) { x = R(x); y = R(y); s = s || 1; c.fillStyle = '#fff4d8'; c.fillRect(x, y, 3 * s, 2 * s); c.fillStyle = OUT; c.fillRect(x + (flip ? 0 : 2 * s), y, s, 2 * s); c.fillRect(x - s, y - s, 4 * s, s); }
  /* his crest: the spiked hair, n spikes from (x, y) pointing along ang (radians, default up), size s */
  function crest(c, x, y, s, ang, n) { ang = ang === undefined ? -Math.PI / 2 : ang; n = n || 3; var i;
    for (i = 0; i < n; i++) { var a = ang + (i - (n - 1) / 2) * 0.42, bx = x + Math.cos(a + Math.PI / 2) * (i - (n - 1) / 2) * s * 0.9, by = y + Math.sin(a + Math.PI / 2) * (i - (n - 1) / 2) * s * 0.9, L = s * (i === (n - 1) / 2 || (n % 2 === 0 && i === n / 2) ? 3.2 : 2.5);
      var tip = [bx + Math.cos(a) * L, by + Math.sin(a) * L], w = s * 1.1, px1 = [bx + Math.cos(a + Math.PI / 2) * w, by + Math.sin(a + Math.PI / 2) * w], px2 = [bx - Math.cos(a + Math.PI / 2) * w, by - Math.sin(a + Math.PI / 2) * w];
      poly(c, [px1, tip, px2], P.hair[0]); poly(c, [[px1[0] - 0.5, px1[1] - 0.6], [tip[0] - 0.4, tip[1] - 0.3], [px2[0] - 0.5, px2[1] - 0.6]], P.hair[1]);
      c.fillStyle = P.hair[2]; c.fillRect(R(lerp(bx, tip[0], 0.4) - 1), R(lerp(by, tip[1], 0.4)), 1, 1); } }
  function scarfBand(c, x, y, w, h) { c.fillStyle = P.scarf[0]; c.fillRect(R(x), R(y), R(w), R(h)); c.fillStyle = P.scarf[1]; c.fillRect(R(x), R(y), R(w), Math.max(1, R(h) - 1)); c.fillStyle = P.scarf[2]; c.fillRect(R(x), R(y), R(w), 1); }
  /* rows of teeth: n triangles from x0 to x1 on y, pointing dir (1 down, -1 up), tooth height th */
  function teeth(c, x0, x1, y, n, th, dir, col) { var w = (x1 - x0) / n; for (var i = 0; i < n; i++) { var a = x0 + i * w, hgt = th * (0.75 + 0.25 * ((i * 7) % 3) / 2); poly(c, [[a, y], [a + w / 2, y + dir * hgt], [a + w, y]], col || '#fff4d8'); } }

  /* ------------------------------------------------------------ THE BITE: the lane's change cue (two rows of orange teeth close over him, hold, open) */
  // f: { x, y (centre), r, close (ms), hold (ms), open (ms) }; drawn in the front layer
  FXT.s5bite = function (X, f, a) { var cl = f.close || 90, ho = f.hold || 50, op = f.open || 110, q;
    if (a < cl) q = ei(a / cl); else if (a < cl + ho) q = 1; else q = 1 - eo((a - cl - ho) / op); if (q <= 0.02 && a > cl) return;
    var r = f.r || 30, x = f.x, y = f.y, gap = (1 - q) * r * 1.15, w = r * 1.3;
    outlined(X, x - w - 2, y - r - gap - 6, 2 * w + 4, 2 * r + 2 * gap + 14, function (c) { var cx = w + 2, cy = r + gap + 6;
      // upper jaw (an arc of gum + teeth pointing down), lower jaw mirrored
      var gw = 4, lo = cy + gap, up = cy - gap;
      poly(c, [[cx - w, up - 2], [cx - w * 0.7, up - r * 0.55], [cx, up - r * 0.72], [cx + w * 0.7, up - r * 0.55], [cx + w, up - 2], [cx + w, up], [cx - w, up]], P.hair[1]);
      poly(c, [[cx - w, up - 2], [cx - w * 0.7, up - r * 0.55], [cx, up - r * 0.72], [cx + w * 0.7, up - r * 0.55], [cx + w, up - 2], [cx + w * 0.7, up - r * 0.55 + gw], [cx, up - r * 0.72 + gw], [cx - w * 0.7, up - r * 0.55 + gw]], P.hair[2]);
      teeth(c, cx - w, cx + w, up, 7, 6, 1);
      poly(c, [[cx - w, lo + 2], [cx - w * 0.7, lo + r * 0.55], [cx, lo + r * 0.72], [cx + w * 0.7, lo + r * 0.55], [cx + w, lo + 2], [cx + w, lo], [cx - w, lo]], P.hair[0]);
      teeth(c, cx - w + 3, cx + w - 3, lo, 6, 5, -1);
    });
    if (a >= cl && a < cl + ho) { X.fillStyle = COL.pale; pline(X, x - w, y, x + w, y, 1); } };
  /* a burst of the fruit's colours when the beast pops out (no white silhouette, COMMON 23) */
  function popFx(c, g, x, y, cols, r) { c.fx.push({ type: 'puff', g0: g, x: x, y: y, n: 7, r: r || 18, seed: g + 11, life: 320, cols: cols || [P.hair[1], P.scarf[2], COL.pale] }); c.fx.push({ type: 'ring', g0: g, x: x, y: y, r0: 6, r1: (r || 18) * 1.8, th: 2, col: P.hair[1], col2: P.scarf[1], life: 220 }); c.fx.push({ type: 'parts', g0: g, x: x, y: y, n: 10, seed: g + 3, spd: [80, 200], ang: [-3.1, 0], grav: 300, life: 300, cols: [P.hair[1], P.hair[2], P.scarf[2]], size: 1 }); }
  /* the change: crouch with an orange outline flicker for d ms, then THE BITE (hero hidden from the bite's hold), beast pops at g0 + d + close + hold/2 */
  function change(T, g0, d, o) { o = o || {}; var x = o.x === undefined ? HX : o.x, y = o.y === undefined ? GY - 28 : o.y, r = o.r || 30, c = T.c;
    T.pose(g0, g0 + d + 90, function (g) { var a = g - g0; return { anim: o.anim || 'crouch', tick: o.tick === undefined ? Math.min(1, Math.floor(a / 80)) : o.tick, x: x + ((Math.floor(a / 33) & 1) && a > d * 0.5 ? 1 : 0), nw: 1, outline: a > d * 0.35 && (Math.floor(a / 45) & 1) ? P.hair[1] : null }; });
    c.fx.push({ type: 'gather', g0: g0, x: x + 2, y: y, r: 38, n: 22, seed: g0 + 7, life: d, cols: [P.hair[1], P.scarf[2], COL.pale] });
    c.fx.push({ type: 's5bite', g0: g0 + d, x: x + 2, y: y, r: r, close: 90, hold: 50, open: 110, life: 250 });
    var pop = g0 + d + 115; popFx(c, pop, x + 2, y, o.cols, r * 0.7); c.stop(g0 + d + 90, o.stop || 70); c.shakes.push({ g: pop, amp: 2, dur: 120, dir: 'xy' });
    return pop; }
  /* and back: the bite closes on the beast and opens on the hero, standing (or landing) at x */
  function back(T, g0, o) { o = o || {}; var x = o.x === undefined ? HX : o.x, y = o.y === undefined ? GY - 28 : o.y, c = T.c;
    c.fx.push({ type: 's5bite', g0: g0, x: x + 2, y: y, r: o.r || 28, close: 70, hold: 40, open: 100, life: 220 });
    popFx(c, g0 + 90, x + 2, y, null, 12);
    T.pose(g0 + 90, g0 + 400, function (g) { var a = g - g0 - 90; return { anim: a < 100 ? 'land' : 'victory', tick: a < 100 ? 0 : Math.min(5, Math.floor((a - 100) / 60)), x: x, sx: a < 60 ? 1.1 : 1, sy: a < 60 ? 0.9 : 1, nw: 1 }; });
    T.pose(g0 + 400, 1e9, function (g) { return { anim: 'victory', tick: 5, x: x, nw: 1 }; });
    return g0 + 90; }
  function hide(T, g0, g1) { T.pose(g0, g1, { anim: 'idle', tick: 0, x: HX, hide: 1 }); }

  /* the rail in front of things that live in the sea (behind the rail): repaint posts + rail + the under-plank strip over columns x0..x1 */
  function railOver(X, name, x0, x1) { var p = E.PAL[name] || E.PAL.deck; x0 = Math.max(0, Math.floor(x0)); x1 = Math.min(W, Math.ceil(x1));
    X.fillStyle = p.rail; X.fillRect(x0, 100, x1 - x0, 6); X.fillStyle = p.railL; X.fillRect(x0, 92, x1 - x0, 2); X.fillStyle = p.post; for (var i = 0; i < W + 24; i += 22) { var px0 = i - 12; if (px0 + 3 >= x0 && px0 <= x1) X.fillRect(px0, 92 + 2, 3, 8); }
    X.fillStyle = p.under; X.fillRect(x0, 106, x1 - x0, 12); }
  /* a ground shadow (solid band, not dither; COMMON 26) */
  function shadow(X, x, w, lv) { var c = lv === 2 ? '#1e1208' : '#2c1a0e'; X.fillStyle = c; X.fillRect(R(x - w / 2), GY + 1, R(w), 2); X.fillRect(R(x - w / 2 + 2), GY, R(w - 4), 1); X.fillRect(R(x - w / 2 + 2), GY + 3, R(w - 4), 1); }
  /* a water splash: f = { x, y, w, h, n } sheets that thin into drops (bible: never columns) */
  FXT.s5splash = function (X, f, a) { var life = f.life || 500, u = a / life, rr = rng(f.seed || 3), n = f.n || 7;
    for (var i = 0; i < n; i++) { var side = i % 2 ? 1 : -1, sp = 0.4 + rr() * 0.6, vx = side * (20 + rr() * 60) * (f.w || 1), vy = -(90 + rr() * 140) * (f.h || 1), t = a / 1000, x = f.x + vx * t, y = f.y + vy * t + 0.5 * 700 * t * t; if (y > (f.floor || GY + 4)) continue;
      var big = u < 0.4 ? 3 : u < 0.7 ? 2 : 1; X.fillStyle = OUT; X.fillRect(R(x) - 1, R(y) - 1, big + 2, big + 2); X.fillStyle = i % 3 ? '#9FE8FF' : '#FFFFFF'; X.fillRect(R(x), R(y), big, big);
      if (u < 0.35) { X.fillStyle = '#5FD4FF'; X.fillRect(R(x - vx * 0.03), R(y - vy * 0.03), 1, big + 1); } }
    if (u < 0.5) { var hh = (f.sheet || 16) * Math.sin(Math.PI * u * 2), ww = (f.sw || 14) * (0.6 + u); for (var s = -1; s <= 1; s += 2) { var bx = f.x + s * ww * 0.5; X.fillStyle = OUT; pline(X, bx, f.y, bx + s * ww * 0.6, f.y - hh, 3); X.fillStyle = '#9FE8FF'; pline(X, bx, f.y, bx + s * ww * 0.6, f.y - hh, 1); X.fillStyle = COL.white; X.fillRect(R(bx + s * ww * 0.6), R(f.y - hh), 1, 1); } } };
  /* teeth-marks left on the deck / the air after a bite: two short arcs of 4 pale ticks */
  FXT.s5marks = function (X, f, a) { var u = a / (f.life || 300); if (u > 0.8 && (Math.floor(a / 40) & 1)) return; for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 4; i++) { var x = f.x - 9 + i * 6, y = f.y + s * (5 - Math.abs(i - 1.5) * 1.5); X.fillStyle = OUT; X.fillRect(R(x) - 1, R(y) - 2, 3, 5); X.fillStyle = COL.pale; X.fillRect(R(x), R(y) - (s > 0 ? 0 : 2), 1, 3); } };

  window.S5B = { P: P, OUT: OUT, tmp: tmp, outlined: outlined, ell: ell, vol: vol, poly: poly, tube: tube, eye: eye, angryEye: angryEye, crest: crest, scarfBand: scarfBand, teeth: teeth, popFx: popFx, change: change, back: back, hide: hide, railOver: railOver, shadow: shadow };
})();
