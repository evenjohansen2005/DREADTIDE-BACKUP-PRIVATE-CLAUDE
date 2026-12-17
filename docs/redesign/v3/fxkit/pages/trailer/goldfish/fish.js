/* THE GOLD FISH (loop cycle 1, editor F1, 2026-12-16). 9.4 s, world 540x960 shown at 2x / 3x / 4x = 1080x1920.
   Scene 1 (0-4750 ms): a gold fish hangs on the line in front of loot rays, its eye snaps to the camera, then looks DOWN.
   Scene 2 (4750-7000): wide cut-through: the tiny ship, and under it the same fish 100x bigger. Its eye opens.
   Scene 3 (7000-9400): the mom breaches beside the ship, the little fish is dropped back, the big eye turns to the viewer.
   ?t=<ms> freezes a frame. ?v=2 : variant (the mom's eye is already staring in frame 0: a cold open is done in the edit). */
(function () {
  'use strict';
  var S = SHOT, R = S.R, SC = window.SCULPT, W = 540, H = 960, WORLD, wg, SKY, sg, SKYIM;
  var F1, MOM, SHIP, T2 = 4750, T3 = 7000, END = 9400;
  SHOT.dur = END;
  var GOLD = ['#2E1203', '#5A2A05', '#8A4A08', '#B87010', '#DC981C', '#F6BE2C', '#FFD84A', '#FFEE9A', '#FFFCE0'];
  /* ---------- the fish, baked once at scale k (head up, hanging by the mouth) ---------- */
  function smooth(pts, n) { for (var it = 0; it < (n || 2); it++) { var o = []; for (var i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } pts = o; } return pts; }
  function fish(k) {
    var bw = R(400 * k), bh = R(520 * k), ox = R(200 * k), oy = R(225 * k), s = SC.make(bw, bh, ox, oy);
    var mats = [
      { ramp: GOLD, ink: '#1E0A02', spec: 0.35, hi: '#FFFFFF', tex: function (c) {
          var y = c.y / (13 * k), row = Math.floor(y), fy = y - row, sx = c.x / (17 * k) + (row & 1) * 0.5, fx = sx - Math.floor(sx) - 0.5, d = Math.hypot(fx * 2, fy);
          var sc = c.y > -95 * k ? (Math.abs(d - 0.92) < 0.13 ? -0.2 : d < 0.4 ? 0.07 : 0) : 0;
          return sc + (SC.fbm(c.x / (40 * k), c.y / (40 * k), 3) - 0.5) * 0.16 + (c.x > 20 * k ? 0.08 : 0); } },
      { ramp: ['#5A0E04', '#8E1E06', '#C23A0A', '#EA6A14', '#FF9A2E', '#FFC860', '#FFE8A8'], ink: '#2A0602', tex: function (c) { return -0.22 + (Math.sin(c.u * 0.9 / k + c.v * 0.12 / k) > 0.55 ? -0.16 : 0) + (SC.fbm(c.u / (20 * k), c.v / (20 * k), 9) - 0.5) * 0.25; } },
      { ramp: ['#2A1002', '#4A2204', '#74400A', '#A06410', '#C88A1C'], ink: '#160802' },
      { ramp: ['#120402', '#2A0806', '#4A100A'], ink: '#080201', noInk: true }
    ];
    // fins behind the body
    s.poly(smooth([[-40, -120], [-120, -112], [-172, -60], [-158, -28], [-186, 14], [-164, 44], [-180, 88], [-140, 118], [-40, 140]]).map(function (p) { return [p[0] * k, p[1] * k]; }), { z: -20 * k, m: 1, n: [-0.3, -0.2, 1] });   // dorsal
    s.poly(smooth([[50, -30], [130, -6], [172, 44], [150, 76], [112, 62], [50, 60]]).map(function (p) { return [p[0] * k, p[1] * k]; }), { z: -20 * k, m: 1, n: [0.2, 0.1, 1] });   // pelvic
    s.poly(smooth([[30, 100], [110, 122], [136, 170], [104, 188], [70, 172], [20, 180]]).map(function (p) { return [p[0] * k, p[1] * k]; }), { z: -20 * k, m: 1, n: [0.2, 0.2, 1] });   // anal
    // body + tail stalk + head bulge
    s.ell(0, 0, 100 * k, 200 * k, { z: 0, dz: 70 * k, m: 0 });
    s.tube(function (t) { return [0, (120 + t * 140) * k]; }, function (t) { return (62 - t * 40) * k; }, { z: 0, m: 0 });
    s.ell(4 * k, -120 * k, 78 * k, 86 * k, { z: 6 * k, dz: 66 * k, m: 0 });
    // gill cover, lips, the mouth, a cheek
    s.tube(function (t) { var a = -0.15 + t * 1.3; return [(-6 + Math.cos(a * Math.PI) * 78) * k, (-92 + Math.sin(a * Math.PI) * 52) * k]; }, function (t) { return (3.2 + Math.sin(t * Math.PI) * 2.2) * k; }, { z: 62 * k, m: 2 });
    s.ell(0, -203 * k, 24 * k, 13 * k, { z: 50 * k, dz: 14 * k, m: 2 });
    s.ell(0, -205 * k, 15 * k, 7 * k, { z: 62 * k, dz: 3 * k, m: 3 });
    // pectoral fin on the flank
    s.poly(smooth([[24, -14], [50, -6], [74, 22], [80, 52], [62, 66], [40, 54], [22, 24]]).map(function (p) { return [p[0] * k, p[1] * k]; }), { z: 90 * k, m: 1, n: [0.3, 0.3, 1] });
    // the socket
    var E = [-14 * k, -128 * k], er = 34 * k;
    s.ell(E[0], E[1], er + 7 * k, er + 7 * k, { z: 70 * k, dz: 10 * k, m: 2 });
    var body = s.bake(mats, { light: [-0.5, -0.62, 0.6], amb: 0.3, wrap: 0.3, rim: { col: '#FFFCE0', nz: 0.5 }, shadowLen: 30 * k });
    var tails = [-1, 0, 1].map(function (sk) {
      var tw = R(300 * k), th = R(170 * k), t = SC.make(tw, th, tw / 2, R(14 * k));
      var pts = [[-14, -10], [14, -10], [40 + sk * 10, 40], [120 + sk * 34, 138], [60 + sk * 30, 118], [sk * 34, 132], [-60 + sk * 30, 118], [-120 + sk * 34, 138], [-40 + sk * 10, 40]].map(function (p) { return [p[0] * k, p[1] * k]; });
      t.poly(pts, { z: 0, m: 0, n: [0.1 * sk, 0.2, 1] });
      var m = [{ ramp: mats[1].ramp, ink: '#2A0602', tex: function (c) { var a = Math.atan2(c.u - sk * 30 * k * (c.v / (130 * k)), c.v + 30 * k); return -0.2 + (Math.sin(a * 34) > 0.5 ? -0.16 : 0) + (c.v > 100 * k ? 0.14 : 0); } }];
      return t.bake(m, { light: [-0.5, -0.62, 0.6], amb: 0.3 });
    });
    return { k: k, body: body, tails: tails, E: E, er: er, ox: ox, oy: oy, w: bw, h: bh };
  }
  /* the eye is drawn live so it can LOOK: (lx, ly) in -1..1, pup = pupil size 0..1, open 0..1 */
  function eye(g, cx, cy, r, lx, ly, pup, open, glow) {
    cx = R(cx); cy = R(cy);
    S.disc(g, cx, cy, r + Math.max(1.5, r * 0.09), '#1E0A02');
    S.disc(g, cx, cy, r, '#E8DCA8'); S.disc(g, cx - r * 0.04, cy - r * 0.06, r * 0.93, '#FFFDF0');
    var ri = r * 0.6, ix = cx + lx * r * 0.4, iy = cy + ly * r * 0.4;
    S.disc(g, ix, iy, ri, '#062E38'); S.disc(g, ix, iy, ri * 0.88, '#0E8C94'); S.disc(g, ix, iy, ri * 0.7, glow ? '#5AF0E8' : '#19D3C5');
    if (r > 30) { g.fillStyle = '#0A5E66'; for (var a = 0; a < 16; a++) { var an = a * Math.PI / 8; for (var q = 0.52; q < 0.86; q += 0.04) g.fillRect(R(ix + Math.cos(an) * ri * q), R(iy + Math.sin(an) * ri * q), Math.max(1, R(r / 40)), Math.max(1, R(r / 40))); } }
    S.disc(g, ix + lx * r * 0.05, iy + ly * r * 0.05, ri * pup, '#04060C');
    var hs = Math.max(1, R(r * 0.14)); g.fillStyle = '#FFFFFF'; g.fillRect(R(ix - ri * 0.5), R(iy - ri * 0.55), hs, hs); g.fillRect(R(ix + ri * 0.3), R(iy + ri * 0.34), Math.max(1, hs >> 1), Math.max(1, hs >> 1));
    if (open < 1) { var LC = eye.lid || ['#B87010', '#8A4A08']; var rr = Math.ceil(r + r * 0.09 + 1), band = open * r; for (var dy = -rr; dy <= rr; dy++) { if (Math.abs(dy) <= band) continue; var q2 = rr * rr - dy * dy; if (q2 < 0) continue; var w = Math.floor(Math.sqrt(q2)); g.fillStyle = Math.abs(dy) - band < Math.max(1, r * 0.08) ? '#1E0A02' : (dy < 0 ? LC[0] : LC[1]); g.fillRect(cx - w, cy + dy, 2 * w + 1, 1); } }
  }
  function star(g, x, y, s, col) { g.fillStyle = col; x = R(x); y = R(y); g.fillRect(x - s, y, 2 * s + 1, 1); g.fillRect(x, y - s, 1, 2 * s + 1); if (s > 2) g.fillRect(x - 1, y - 1, 3, 3); }
  /* draw a baked fish with a per-row wiggle; returns where the eye ended up */
  function drawFish(g, F, cx, cy, t, amp, swing) {
    var b = F.body.cv, k = F.k, x0 = cx - F.ox, y0 = cy - F.oy, step = Math.max(1, R(2 * k));
    function off(y) { var u = S.clamp((y - 40 * k) / (480 * k), 0, 1); return R(swing * (y / (520 * k)) + Math.sin(t / 150 - y / (70 * k)) * amp * u * u * k); }
    var ty = F.oy + 252 * k, to = off(ty), dv = Math.cos(t / 150 - ty / (70 * k)), tl = F.tails[dv > 0.4 ? 2 : dv < -0.4 ? 0 : 1];
    g.drawImage(tl.cv, R(cx + to - tl.ox), R(cy + 250 * k - tl.oy));
    for (var y = 0; y < F.h; y += step) g.drawImage(b, 0, y, F.w, step, R(x0 + off(y)), R(y0 + y), F.w, step);
    return [cx + F.E[0] + off(F.oy + F.E[1]), cy + F.E[1]];
  }
  /* ---------- sky with rotating loot rays (drawn at half res: chunky) ---------- */
  var SKYR = ['#0A2A66', '#0C3A7C', '#0E4C90', '#1062A0', '#1279AC', '#1590B4', '#19A6BA', '#27BCC0', '#46CEC6', '#78E0CE', '#A8EED8', '#D2F8E6'].map(S.hex), RAY = S.hex('#C8FFF0');
  function sky(g, t, hy, rc, rayA) {
    var d = SKYIM.data, w = 270, h = 480, hh = hy / 2, rot = t * 0.00035;
    for (var y = 0; y < h; y++) { var bi = Math.min(11, Math.floor(Math.pow(S.clamp(y / hh, 0, 1), 1.25) * 12)), c = SKYR[bi];
      for (var x = 0; x < w; x++) { var i = (y * w + x) * 4, r = c[0], gg = c[1], b = c[2];
        if (rc) { var dx = x - rc[0] / 2, dy = y - rc[1] / 2, dd = dx * dx + dy * dy; if (dd > 900) { var a = Math.atan2(dy, dx) + rot, wd = ((a / (Math.PI / 9)) % 2 + 2) % 2; if (wd < 1) { var q = rayA * (wd < 0.12 || wd > 0.88 ? 0.55 : 1); r += (RAY[0] - r) * q; gg += (RAY[1] - gg) * q; b += (RAY[2] - b) * q; } } }
        d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; } }
    sg.putImageData(SKYIM, 0, 0); g.drawImage(SKY, 0, 0, W, H);
  }
  function cloud(g, x, y, s, a) { g.globalAlpha = a; [[0, 0, 14], [16, -5, 18], [36, 0, 14], [54, 4, 9], [-14, 5, 8]].forEach(function (c) { S.disc(g, x + c[0] * s, y + c[1] * s + 3 * s, c[2] * s, '#8FDCD8'); }); [[0, 0, 14], [16, -5, 18], [36, 0, 14], [54, 4, 9], [-14, 5, 8]].forEach(function (c) { S.disc(g, x + c[0] * s, y + c[1] * s, c[2] * s, '#F4FFFA'); }); g.fillStyle = '#F4FFFA'; g.fillRect(R(x - 22 * s), R(y + 4 * s), R(86 * s), R(8 * s)); g.globalAlpha = 1; }
  function clouds(g, t, ymax, a) { var r = S.rng(21); for (var i = 0; i < 6; i++) { var y = 40 + r() * ymax, s = 0.7 + r() * 1.1, x = ((r() * 760 + t * 0.006 * (0.5 + s)) % 760) - 110; cloud(g, x, y, s, a); } }
  /* ---------- scene 1 ---------- */
  var WL1 = 884, FX = 270, FY = 420;
  function scene1(g, t) {
    sky(g, t, WL1, [FX, FY], 0.2 + 0.12 * S.seg(t, 300, 700));
    clouds(g, t, 300, 0.9);
    // the sea strip
    var bands = ['#0E7C92', '#0B6482', '#094E70', '#073C5E']; for (var i = 0; i < 4; i++) { g.fillStyle = bands[i]; g.fillRect(0, WL1 + [0, 8, 24, 48][i], W, H); }
    g.fillStyle = '#D2F8E6'; g.fillRect(0, WL1, W, 2);
    var r = S.rng(5); for (i = 0; i < 40; i++) { var y = WL1 + 5 + Math.floor(r() * 70), x = ((r() * 640 - t * 0.02 * (1 + (y - WL1) / 40)) % 640 + 640) % 640 - 50; g.fillStyle = i % 3 ? '#3CC8C0' : '#C8FFF0'; g.fillRect(R(x), y, 6 + (i % 5) * 4, 1 + (y > WL1 + 40 ? 1 : 0)); }
    for (i = 0; i < 3; i++) { var ph = ((t / 1100 + i / 3) % 1), rw = R(30 + ph * 190); g.globalAlpha = 1 - ph; g.fillStyle = '#E8FFF9'; g.fillRect(FX - rw, WL1 + 8 + i * 5, R(rw * 0.7), 2); g.fillRect(FX + R(rw * 0.3), WL1 + 8 + i * 5, R(rw * 0.7), 2); } g.globalAlpha = 1;
    // the fish comes up out of frame 0 with a splash and settles with a bounce
    var up = S.eo(S.seg(t, 0, 330)), yoff = R(250 * (1 - up) - 16 * Math.sin(Math.PI * S.seg(t, 330, 640)) + Math.sin(t / 520) * 3);
    var swing = Math.sin(t / 640) * 9 * (0.5 + 0.5 * (1 - S.seg(t, 0, 2500))) + (t < 700 ? Math.sin(t / 60) * 10 * (1 - t / 700) : 0);
    var cy = FY + yoff, mx = FX, my = cy - 207 * F1.k;
    g.fillStyle = '#F4FFFA'; for (var ly = 0; ly < my; ly++) g.fillRect(R(FX + 60 * (1 - ly / my) * (1 - ly / my)), ly, 2, 1);   // the line
    S.glow(g, FX, cy - 20, 250, '#FFE98A', 0.22 + 0.08 * Math.sin(t / 300), 6);
    if (t < 600) { var col = 1 - S.seg(t, 0, 600); g.globalAlpha = col; for (i = 0; i < 9; i++) { var hx = FX - 130 + i * 32, hh = R((120 + S.hash(i, 5, 2) * 260) * col); g.fillStyle = i % 2 ? '#F4FFFA' : '#9AF4EA'; g.fillRect(hx, WL1 - hh, 14, hh + 4); } g.globalAlpha = 1; }
    var e = drawFish(g, F1, FX, cy, t, t < 900 ? 16 : 7, swing);
    g.fillStyle = '#E8FFF9'; g.fillRect(mx - 1, R(my - 8), 3, 12); g.fillStyle = '#9AB0B8'; g.fillRect(mx + 2, R(my), 2, 6);   // the hook
    // the eye: up at the line, SNAPS to the camera at 420 ms, a slow stare, then DOWN at 3450 ms
    var lx, ly2, pup = 0.5, snap = t >= 420, down = S.eo(S.seg(t, 3450, 3560));
    if (!snap) { lx = 0.5; ly2 = -0.8; } else { lx = Math.sin(t / 900) * 0.04; ly2 = 0; pup = 0.5 - 0.18 * S.seg(t, 1700, 2900) + (t > 420 && t < 520 ? -0.2 : 0); }
    if (down > 0) { lx = S.lerp(lx, 0.25, down); ly2 = S.lerp(0, 1, down); pup = 0.3; }
    if (t > 3900) { lx += (S.hash(Math.floor(t / 66), 1, 3) - 0.5) * 0.12; }   // a tremble
    eye(g, e[0], e[1], F1.er, lx, ly2, pup, 1, false);
    // sparkles and drips
    var sr = S.rng(77); for (i = 0; i < 26; i++) { var a = sr() * 6.283, d = 110 + sr() * 190, ph2 = (t / (500 + sr() * 700) + sr()) % 1, sz = ph2 < 0.5 ? R(ph2 * 12) : R((1 - ph2) * 12); if (sz < 1) continue; star(g, FX + Math.cos(a) * d * 0.8, cy + Math.sin(a) * d * 1.25, sz, i % 3 ? '#FFFCE0' : '#FFD84A'); }
    for (i = 0; i < 9; i++) { var dph = ((t / 700 + i * 0.37) % 1), dx = FX + (S.hash(i, 3, 1) - 0.5) * 160, dy0 = cy + 250 + S.hash(i, 4, 1) * 120; var yy = dy0 + dph * dph * 300; if (yy < WL1) { g.fillStyle = '#E8FFF9'; g.fillRect(R(dx), R(yy), 2, 5); } }
    if (t < 900) { var pr = S.rng(9); for (i = 0; i < 90; i++) { var an = -Math.PI * (0.15 + pr() * 0.7), sp = 260 + pr() * 620, tt = t / 1000, px = FX + Math.cos(an) * sp * tt * 0.6, py = WL1 + Math.sin(an) * sp * tt + 900 * tt * tt; if (py < WL1 + 4) { g.fillStyle = i % 3 ? '#E8FFF9' : '#7AF0DC'; var s2 = 2 + (i % 3) * 2; g.fillRect(R(px), R(py), s2, s2); } }
}
    // a shadow slides in under the water when it looks down
    var sh = S.seg(t, 3700, 4700); if (sh > 0) { g.globalAlpha = 0.75; S.ell(g, FX + 40, WL1 + 150 - 70 * sh, 420 * sh, 90, '#041A3C'); g.globalAlpha = 1; g.fillStyle = '#D2F8E6'; g.fillRect(0, WL1, W, 2); }
    return { e: e, snapFlash: t >= 420 && t < 500 };
  }
  /* ---------- scenes 2 + 3 ---------- */
  var WL = 330, MX = 338, SHX = 16;
  var WAT = ['#1CA8B4', '#1792AC', '#127AA0', '#0E6492', '#0B5084', '#093E72', '#072E60', '#05224E', '#041A40'];
  function momTop(t) { var a = S.eio(S.seg(t, T2 + 50, T2 + 800)), b = S.seg(t, T3, T3 + 420), bb = 1 - Math.pow(1 - b, 3); return S.lerp(WL + 330, WL + 46, a) + Math.sin(t / 500) * 4 * (1 - b) + (104 - (WL + 46)) * bb + (b >= 1 ? Math.sin((t - T3 - 420) / 260) * 5 * Math.exp(-(t - T3 - 420) / 900) : 0); }
  function scene2(g, t) {
    var k = MOM.k, top = momTop(t), cy = top + 212 * k, br = S.seg(t, T3, T3 + 420), after = t - (T3 + 420);
    sky(g, t, WL, null, 0);
    S.glow(g, 430, 86, 120, '#FFFCE0', 0.5, 6); S.disc(g, 430, 86, 34, '#FFFCE0');
    clouds(g, t, 150, 0.95);
    // the water column
    for (var i = 0; i < 9; i++) { g.fillStyle = WAT[i]; g.fillRect(0, WL + i * 70, W, 80); }
    g.globalAlpha = 0.07; g.fillStyle = '#C8FFF0'; for (i = 0; i < 7; i++) { var sx = ((i * 97 + t * 0.012) % 700) - 80; for (var y = 0; y < 420; y += 4) g.fillRect(R(sx - y * 0.35), WL + y, 26 + (i % 3) * 14, 4); } g.globalAlpha = 1;
    // the mom
    var e = drawFish(g, MOM, MX, R(cy), t, 3, 0);
    if (t < T2 + 700) { eye.lid = ['#C88A1C', '#C88A1C']; eye(g, e[0], e[1], MOM.er, 0, 0, 0.4, 0, false); eye.lid = null; }
    // the water over her: stronger with depth
    for (i = 0; i < 9; i++) { g.globalAlpha = Math.min(0.86, 0.3 + i * 0.075); g.fillStyle = WAT[i]; g.fillRect(0, WL + i * 70, W, 70); } g.globalAlpha = 1;
    // her eye: shut until T2+700, opens with a flare, looks UP at the little fish; after the breach follows the fish down, then turns to YOU
    var open = S.eo(S.seg(t, T2 + 700, T2 + 900)), fishX = SHX + 92, fishY = WL - 34;
    var drop = S.seg(t, T3 + 1000, T3 + 1380), fy = fishY + drop * drop * 60, look = S.eo(S.seg(t, T3 + 1750, T3 + 1840));
    var dx = fishX - e[0], dy = fy - e[1], dl = Math.hypot(dx, dy) || 1, lx = dx / dl * 0.95, ly = dy / dl * 0.95, pup = 0.42;
    if (look > 0) { lx = S.lerp(lx, 0, look); ly = S.lerp(ly, 0, look); pup = 0.42 - 0.2 * look; }
    if (open > 0) { var under = e[1] > WL; S.glow(g, e[0], e[1], MOM.er * (2.2 + 0.5 * Math.sin(t / 200)), '#FFE98A', (under ? 0.5 : 0.25) + 0.6 * S.seg(t, T2 + 700, T2 + 780) * (1 - S.seg(t, T2 + 780, T2 + 1200)), 6); }
    if (open > 0) eye(g, e[0], e[1], MOM.er, lx, ly, pup, open, true);
    if (e[1] + MOM.er > WL && open > 0) { g.save(); g.beginPath(); g.rect(0, WL, W, H); g.clip(); g.globalAlpha = 0.22; S.disc(g, e[0], e[1], MOM.er, '#127AA0'); g.restore(); g.globalAlpha = 1; eyeTop(g, e, lx, ly, pup, open); }
    // bubbles
    var r = S.rng(31); for (i = 0; i < 40; i++) { var bx = r() * W, sp = 0.03 + r() * 0.06, by = H - ((r() * 700 + t * sp) % 660), s = 1 + (i % 3); if (by > WL + 6) { g.fillStyle = i % 4 ? '#7AF0DC' : '#E8FFF9'; g.globalAlpha = 0.6; g.fillRect(R(bx + Math.sin(t / 300 + i) * 3), R(by), s, s); } } g.globalAlpha = 1;
    // the surface
    g.fillStyle = '#D2F8E6'; g.fillRect(0, WL, W, 2); r = S.rng(6); for (i = 0; i < 30; i++) { var x = ((r() * 640 - t * 0.02) % 640 + 640) % 640 - 50; g.fillStyle = '#F4FFFA'; g.fillRect(R(x), WL - 1 + (i % 3), 8 + (i % 4) * 5, 1); }
    // breach: foam, spray, water pouring off her head
    if (br > 0) {
      var hw = 215, fr = S.rng(Math.floor(t / 66)); for (i = 0; i < 80; i++) { var fx = MX - hw + fr() * hw * 2, fw = 4 + R(fr() * 16); g.fillStyle = fr() < 0.6 ? '#F4FFFA' : '#9AF4EA'; g.fillRect(R(fx), WL - R(fr() * 7), fw, 2 + R(fr() * 3)); }
      var pt = (t - T3) / 1000, pr = S.rng(13); if (pt < 1.6) for (i = 0; i < 150; i++) { var an = -Math.PI * (0.1 + pr() * 0.8), spd = 200 + pr() * 520, px = MX + (pr() - 0.5) * 380 + Math.cos(an) * spd * pt * 0.5, py = WL + Math.sin(an) * spd * pt + 700 * pt * pt; if (py < WL) { g.fillStyle = i % 3 ? '#F4FFFA' : '#7AF0DC'; var s3 = 2 + (i % 3) * 2; g.fillRect(R(px), R(py), s3, s3); } }
      var wet = 1 - S.seg(t, T3 + 300, T3 + 1900); if (wet > 0) { for (i = 0; i < 46; i++) { var cx2 = MX - 190 + i * 8.4 + S.hash(i, 1, 4) * 5, rel = (cx2 - MX) / (100 * k), ytop = top + (1 - Math.sqrt(Math.max(0, 1 - rel * rel))) * 150 + 6; if (rel * rel > 0.96 || S.hash(i, 2, 4) < 0.35) continue; var len = (WL - ytop) * wet, ph = (t / 3 + S.hash(i, 3, 4) * 50) % 34; for (var yy = 0; yy < len; yy += 2) { if (((yy + ph) % 34) > 26) continue; g.fillStyle = yy < 8 ? '#FFFFFF' : '#C8FFF0'; g.globalAlpha = 0.85; g.fillRect(R(cx2), R(ytop + yy), 2, 2); } } g.globalAlpha = 1; }
    }
    // the tiny ship, the tiny captain, the rod, the tiny gold fish
    var bob = R(Math.sin(t / 380) * 2 + (br > 0 ? -14 * Math.sin(Math.PI * S.seg(t, T3 + 80, T3 + 900)) + Math.sin(t / 120) * 3 * Math.exp(-Math.max(0, after) / 700) : 0) + (t > T2 + 300 && t < T3 ? Math.sin(t / 110) * 1.5 : 0));
    var sy = WL - SHIP.wl + 3 + bob; g.drawImage(SHIP, SHX, sy);
    var px0 = SHX + 52, py0 = sy + 39; g.fillStyle = '#04050B'; g.fillRect(px0, py0 - 9, 4, 9); g.fillRect(px0 - 1, py0 - 13, 6, 4); g.fillRect(px0 - 2, py0 - 14, 8, 1); g.fillStyle = '#FF2E63'; g.fillRect(px0, py0 - 6, 4, 1);
    var tipx = SHX + 92, tipy = sy + 2; g.fillStyle = '#04050B'; for (i = 0; i <= 40; i++) g.fillRect(R(S.lerp(px0 + 4, tipx, i / 40)), R(S.lerp(py0 - 7, tipy, i / 40) - Math.sin(i / 40 * Math.PI) * 3), 1, 1);
    var fyy = fishY + bob;
    if (drop <= 0) { g.fillStyle = '#F4FFFA'; g.fillRect(tipx, tipy, 1, Math.max(0, fyy - tipy)); } else { fyy = fishY + drop * drop * (WL - fishY + 10); g.fillStyle = '#F4FFFA'; g.fillRect(tipx, tipy, 1, 12); }
    if (drop < 1) { S.glow(g, tipx, fyy + 6, 16, '#FFE98A', 0.6, 4); g.fillStyle = '#1E0A02'; g.fillRect(tipx - 3, fyy - 1, 7, 14); g.fillStyle = '#FFD84A'; g.fillRect(tipx - 2, fyy, 5, 9); g.fillStyle = '#FFFCE0'; g.fillRect(tipx - 2, fyy, 2, 5); g.fillStyle = '#EA6A14'; g.fillRect(tipx - 3, fyy + 9, 7, 3); g.fillStyle = '#04060C'; g.fillRect(tipx, fyy + 2, 1, 1); if ((Math.floor(t / 120) & 1)) star(g, tipx + 5, fyy - 3, 3, '#FFFCE0'); else star(g, tipx - 6, fyy + 6, 2, '#FFFCE0'); }
    else { var pl = S.seg(t, T3 + 1380, T3 + 1800); if (pl < 1) { g.fillStyle = '#F4FFFA'; for (i = 0; i < 12; i++) { var a2 = -Math.PI * (0.2 + i / 12 * 0.6), d2 = pl * 46; g.fillRect(R(tipx + Math.cos(a2) * d2), R(WL + Math.sin(a2) * d2 + pl * pl * 40), 3, 3); } g.fillRect(tipx - R(14 * pl) - 6, WL - 1, 12 + R(28 * pl), 2); } }
    return { e: e, top: top };
  }
  function eyeTop(g, e, lx, ly, pup, open) { /* re-draw the part of the eye above the waterline crisp (untinted) */ if (e[1] - MOM.er - 8 < WL) { g.save(); g.beginPath(); g.rect(0, 0, W, WL); g.clip(); eye(g, e[0], e[1], MOM.er, lx, ly, pup, open, true); g.restore(); } }
  /* ---------- boot + the camera ---------- */
  function boot() { F1 = fish(1.3); MOM = fish(2.3); SHIP = S.ship('R', '#F4FFFA'); WORLD = S.mk(W, H); wg = WORLD.getContext('2d'); SKY = S.mk(270, 480); sg = SKY.getContext('2d'); SKYIM = sg.createImageData(270, 480); }
  function cam(out, cx, cy, z) { var vw = 1080 / z, vh = 1920 / z, x = S.clamp(cx - vw / 2, 0, W - vw), y = S.clamp(cy - vh / 2, 0, H - vh); out.drawImage(WORLD, R(x), R(y), vw, vh, 0, 0, 1080, 1920); }
  function render(out, t) {
    var g = wg; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; out.imageSmoothingEnabled = false;
    var sh = 0, info;
    if (t < T2) {
      info = scene1(g, t);
      if (t < 1700) { sh = t < 350 ? 5 * (1 - t / 350) : 0; }
    } else {
      info = scene2(g, t);
      sh = t >= T3 && t < T3 + 700 ? 7 * (1 - (t - T3) / 700) + 1 : (t >= T2 + 700 && t < T2 + 900 ? 3 : (t >= T2 && t < T2 + 700 ? 1 : 0));
    }
    var ox = R((S.hash(Math.floor(t / 33), 1, 5) - 0.5) * 2 * sh), oy = R((S.hash(Math.floor(t / 33), 2, 5) - 0.5) * 2 * sh);
    out.fillStyle = '#0A2A66'; out.fillRect(0, 0, 1080, 1920);
    out.save(); out.translate(ox * 2, oy * 2);
    if (t < 1700) cam(out, 270, 480, 2);
    else if (t < 3150) { cam(out, info.e[0] + 10, info.e[1] + 60 - 20 * S.seg(t, 1700, 3150), 4); }
    else if (t < 3950) cam(out, 270, info.e[1] + 170, 3);
    else if (t < T2) cam(out, 270, 480, 2);
    else if (t < T2 + 700) cam(out, 180, WL + 90 + 40 * S.seg(t, T2, T2 + 700), 3);
    else if (t < T3 + 900) cam(out, 270, 480, 2);
    else if (t < T3 + 1900) cam(out, 180, WL - 30, 3);
    else cam(out, info.e[0] - 20, info.e[1] + 30, 4);
    out.restore();
    if (info.snapFlash) { out.fillStyle = 'rgba(255,252,224,' + (0.35 * (1 - (t - 420) / 80)).toFixed(2) + ')'; out.fillRect(0, 0, 1080, 1920); }
    var fl = t >= T2 + 700 && t < T2 + 800 ? 0.5 * (1 - (t - T2 - 700) / 100) : t >= T3 && t < T3 + 120 ? 0.7 * (1 - (t - T3) / 120) : 0;
    if (fl > 0) { out.fillStyle = 'rgba(255,255,255,' + fl.toFixed(2) + ')'; out.fillRect(0, 0, 1080, 1920); }
  }
  SHOT.setup(1080, 1920, 1, render, boot);
})();
