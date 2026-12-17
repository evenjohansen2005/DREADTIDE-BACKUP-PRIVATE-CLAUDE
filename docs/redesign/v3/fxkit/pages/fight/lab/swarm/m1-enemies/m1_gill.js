/* M1 ENEMIES: the GILLFOLK (reef fish people). Enter: LEAP from the sea in a high arc. Die: FLOP (a plain fish that flops home over the rail). */
(function () {
  'use strict';
  var E = DJ, M = M1, W = E.W, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, R = E.R, eo = E.eo, ei = E.ei, lerp = E.lerp, clamp = E.clamp, pline = E.pline, disc = E.disc, ring = E.ring, rng = E.rng, WA = M.WATER, V = M.VIO;
  function H(id) { return E.foeH(id); }
  function sw(n, o) { var k = { dmg: n, kb: 3, stop: 50, shake: 1, sparks: 6, sparkCols: [WA.l, COL.gold, COL.pale] }; for (var q in o || {}) k[q] = o[q]; return k; }
  function killo(n, o) { var k = { dmg: n, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 100, shake: 4, star: 12, sparks: 12, sparkCols: [WA.l, WA.w, COL.gold], kill: 1, dir: 'xy' }; for (var q in o || {}) k[q] = o[q]; return k; }

  /* 1. GILL RAIDER: the plain one */
  M.reg('grunt', { name: 'GILL RAIDER', fam: 'gill', rarity: 'common', idea: 'BASELINE: a splash behind the rail, he arcs over it and lands wet; trident thrust; beaten, POP: he is just a fish, flops twice on the boards and leaps home over the rail.', weak: 'the fish is a small (14 px) plain sprite: the transformation reads by the pop, not by a morph', port: 'easy: fish 1 sprite rotated in 8 steps + pop ring + splash sheet' }, function () {
    var T = M.T0({ name: 'grunt', fam: 'gill' }), m = M.Mob(T, H('m1_grunt'), { x: FX + 12 });
    var r = M.enterLeap(T, m, 0), at = r + 160;
    m.seg(at, at + 700, function (g) { var a = g - at; return { anim: 'attack', tick: Math.min(9, 4 + Math.floor(a / 70)) }; });
    T.hurt(at + 330, 200);
    var ct = T.combo(at + 620, ['a', 'b', 'c'], 280);
    M.hit(T, m, ct[0], sw(12)); M.hit(T, m, ct[1], sw(14)); M.hit(T, m, ct[2], killo(31));
    var end = M.dieFlop(T, m, ct[2], { col: '#49AB9C', dark: '#1E6A5A' });
    return M.fin(T, end + 500, [80, 260, 460, at + 330, ct[0], ct[2], ct[2] + 150, ct[2] + 400, ct[2] + 700, end - 100], 300);
  });

  /* 2. PUFFER BRUTE: his body is the telegraph */
  function puff(X, x, y, r, g, o) { o = o || {}; x = R(x); y = R(y); var n = 14, i;
    for (i = 0; i < n; i++) { var a = i / n * Math.PI * 2 + (o.spin || 0), L = r + 4; X.fillStyle = COL.ink; pline(X, x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), x + Math.cos(a) * (L + 1), y + Math.sin(a) * (L + 1), 3); X.fillStyle = '#8A6A30'; pline(X, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * L, y + Math.sin(a) * L, 1); X.fillStyle = COL.pale; X.fillRect(R(x + Math.cos(a) * L), R(y + Math.sin(a) * L), 1, 1); }
    M.ball(X, x, y, r, '#D8B060', '#F4DC90'); X.fillStyle = '#F4ECD8'; M.ellipse(X, x, y + R(r * 0.45), R(r * 0.7), R(r * 0.3), '#F4ECD8');
    X.fillStyle = '#A88040'; for (i = 0; i < 4; i++) X.fillRect(R(x - r * 0.5 + i * r * 0.3), R(y - r * 0.4 + (i & 1) * 3), 2, 2);
    var ex = x - R(r * 0.45), ey = y - R(r * 0.25); X.fillStyle = COL.ink; X.fillRect(ex - 2, ey - 2, 5, 5); X.fillStyle = COL.white; X.fillRect(ex - 1, ey - 1, 3, 3); X.fillStyle = COL.ink; X.fillRect(ex - 1, ey, 2, 2);
    X.fillStyle = COL.ink; X.fillRect(x - r - 1, y + 1, 3, 3); X.fillStyle = '#B8323C'; X.fillRect(x - r, y + 2, 1, 1); }
  M.reg('puffer', { name: 'PUFFER BRUTE', fam: 'gill', rarity: 'rare', idea: 'THE BODY IS THE WARNING: he gulps three times and swells a size each gulp into a spiked ball (no number, no bar: you see it coming), rolls at the hero; one thrust and the air rushes out: he zips round like a loose balloon and lands as a fish.', weak: 'the ball is drawn, the man is the rig: the swap is a cut, not a morph', port: 'easy: ball at 3 whole sizes (pre-made, no scaling) + spikes; zip = path tween' }, function () {
    var T = M.T0({ name: 'puffer', fam: 'gill' }), m = M.Mob(T, H('m1_puffer'), { x: FX + 28 });
    var r = M.enterLeap(T, m, 0, { hgt: 60 }), g1 = r + 200, sizes = [[g1, 9], [g1 + 260, 13], [g1 + 520, 17]], roll = g1 + 800, hitg = roll + 300, zip = hitg + 120, zend = zip + 760;
    function rad(g) { var rr = 0; sizes.forEach(function (s) { if (g >= s[0]) rr = s[1]; }); return rr; }
    m.seg(g1, hitg, function (g) { var rr = rad(g), x = g < roll ? m.x0 : lerp(m.x0, HX + 34, eo((g - roll) / 300)); return { x: x, noFig: rr > 0, y: GY, shw: rr + 2, keep: 1 }; });
    m.over.push({ fn: function (X, g, s) { if (!s.noFig || g >= hitg + 20) return; var rr = rad(g), j = g - sizes.filter(function (q) { return g >= q[0]; }).pop()[0], bump = j < 60 ? 2 : 0; puff(X, s.x - 6, GY - rr - 4 - bump, rr + bump, g, { spin: g >= roll ? -(g - roll) / 60 : 0 }); } });
    T.c.hudFns.push(function () {});
    sizes.forEach(function (s, i) { T.c.fx.push({ type: 'ring', g0: s[0], x: m.x0 - 6, y: GY - s[1] - 4, r0: s[1], r1: s[1] + 6, th: 1, col: COL.pale, life: 120 }); });
    T.pose(roll + 140, hitg + 300, function (g) { return E.swing2(g, roll + 140, { kind: 'c', ant: 130, str: 30, lunge: 6 }); });
    T.c.stop(hitg, 130); T.c.shakes.push({ g: hitg, amp: 3, dur: 140 });
    M.hit(T, m, hitg, killo(36, { stop: 0 }));
    function zp(g) { var q = clamp((g - zip) / (zend - zip), 0, 1), pts = [[HX + 28, GY - 24], [HX + 70, GY - 70], [HX + 20, GY - 90], [HX + 110, GY - 60], [HX + 80, GY - 30], [HX + 120, GY - 6]], n = pts.length - 1, f = q * n, i = Math.min(n - 1, Math.floor(f)), u = f - i; return { x: lerp(pts[i][0], pts[i + 1][0], u), y: lerp(pts[i][1], pts[i + 1][1], u), r: R(lerp(15, 6, q)), q: q }; }
    m.seg(hitg, 1e9, { hide: 1 });
    T.c.decals.push({ front: 1, fn: function (X, g) { if (g < hitg || g >= zend) return; if (g < zip) { puff(X, HX + 28, GY - 20, 17, g); return; } var p = zp(g); for (var i = 1; i <= 4; i++) { var q = zp(g - i * 25); X.fillStyle = i & 1 ? COL.pale : WA.l; X.fillRect(R(q.x), R(q.y), 2, 1); } puff(X, p.x, p.y, p.r, g, { spin: g / 30 }); } });
    var fx = HX + 120; var fm = M.Mob(T, null, { x: fx + 6, shadow: false }); fm.seg(-1e9, 1e9, { hide: 1 }); fm.seg(zend, 1e9, { x: fx + 6, hide: 1 });
    var end = M.dieFlop(T, fm, zend, { col: '#D8B060', dark: '#A88040', L: 12, hops: [[16, 10, 220], [60, 50, 520]], coins: 4 });
    return M.fin(T, end + 400, [r, sizes[0][0] + 40, sizes[1][0] + 40, sizes[2][0] + 60, roll + 150, hitg, zip + 200, zip + 500, zend + 200, end - 50], sizes[2][0] + 200);
  });

  /* 3. LAMP ANGLER: he brings his own light: the deck goes dark around his lamp */
  M.reg('angler', { name: 'LAMP ANGLER', fam: 'gill', rarity: 'epic', idea: 'THE ENEMY CHANGES THE LIGHT: he lands and the ship\'s lanterns gutter out; only his lamp lights the fight; beaten, the lamp floats up like a firefly and flies into the coin counter, and the lanterns come back on one by one.', weak: 'the dark is a flat veil with a round hole (no soft edge, on purpose: no blur in Roblox)', port: 'medium: darkness = one dark image with a transparent hole moved with the lamp; lanterns 2 frames' }, function () {
    var T = M.T0({ name: 'angler', fam: 'gill' }), m = M.Mob(T, H('m1_angler'), { x: FX + 16 });
    var r = M.enterLeap(T, m, 0), dark0 = r - 60, dark1 = dark0 + 300, ct = T.combo(r + 720, ['a', 'b', 'c'], 290), kg = ct[2], lightBack = kg + 900;
    function lamp(g) { if (g < kg) { var s = m.at(g); return { x: s.x - 22 + R(Math.sin(g / 300) * 2), y: s.y - 64 + R(Math.cos(g / 260) * 2) }; } var a = (g - kg) / 1000, s0 = { x: m.x0 - 22, y: GY - 64 }; if (a < 0.45) return { x: s0.x + R(Math.sin(a * 20) * 3), y: s0.y - 30 * eo(a / 0.45) }; var q = ei(clamp((a - 0.45) / 0.5, 0, 1)); return { x: lerp(s0.x, W - 17, q), y: lerp(s0.y - 30, 11, q) - Math.sin(q * Math.PI) * 14, done: q >= 1 }; }
    function darkness(g) { if (g < dark0) return 0; if (g < dark1) return (g - dark0) / (dark1 - dark0); if (g < kg + 300) return 1; return clamp(1 - (g - kg - 300) / 600, 0, 1); }
    T.c.lit = function (g) { var d = darkness(g); if (g >= kg + 300) { var b = g - kg - 300; return [b > 400 ? 1 : 0, b > 200 ? 1 : 0, b > 0 ? 1 : 0]; } return d > 0.5 ? [0, 0, 0] : [1, 1, 1]; };
    m.over.push({ fn: function (X, g, s) { if (s.hide) return; var p = lamp(g), bx = s.x - 2, by = s.y - 52; X.fillStyle = COL.ink; pline(X, bx, by, bx - 6, by - 12, 3); pline(X, bx - 6, by - 12, p.x, p.y, 3); X.fillStyle = '#4A5470'; pline(X, bx, by, bx - 6, by - 12, 1); pline(X, bx - 6, by - 12, p.x, p.y, 1);
      if (g >= ct[0] - 100 && g < kg) { var jx = R(s.x - 16), jy = R(s.y - 40), op = 4 + R(Math.abs(Math.sin(g / 90)) * 3); M.box(X, jx - 4, jy - op, 11, op * 2, '#2A0E18'); X.fillStyle = '#F4ECD8'; for (var i = 0; i < 4; i++) { X.fillRect(jx - 3 + i * 3, jy - op, 1, 2); X.fillRect(jx - 2 + i * 3, jy + op - 2, 1, 2); } } } });
    T.c.overs.push({ fn: function (X, g) { if (g < r - 300) return; var p = lamp(g); if (p.done) return; var fl = Math.floor(g / 90) & 1; X.fillStyle = '#7A4A10'; disc(X, p.x, p.y, 5 + fl, 1); X.fillStyle = COL.gold; disc(X, p.x, p.y, 3, 1); X.fillStyle = COL.pale; disc(X, p.x - 1, p.y - 1, 1, 1); } });
    T.c.paint = function (X, g, t, layer) { if (layer !== 'front') return; var d = darkness(g); if (d <= 0) return; var p = lamp(g), rr = 60, a = d > 0.66 ? 0.8 : d > 0.33 ? 0.52 : 0.26; X.save(); X.beginPath(); X.rect(0, 0, W, E.H); X.moveTo(p.x + rr, p.y + 34); X.arc(p.x, p.y + 34, rr, 0, Math.PI * 2, true); X.fillStyle = 'rgba(4,6,22,' + a + ')'; X.fill('evenodd'); X.restore();
      X.fillStyle = 'rgba(255,200,90,' + (0.18 * d).toFixed(2) + ')'; X.beginPath(); X.arc(p.x, p.y + 34, rr, 0, Math.PI * 2); X.arc(p.x, p.y + 34, rr - 6, 0, Math.PI * 2, true); X.fill('evenodd'); };
    M.hit(T, m, ct[0], sw(16)); M.hit(T, m, ct[1], sw(18)); M.hit(T, m, kg, killo(48));
    T.c.coinsIn.push({ g: kg + 950, v: 25 });
    var end = M.dieFlop(T, m, kg, { col: '#4A5470', dark: '#2A2E44', belly: '#8A94A4', L: 16 });
    return M.fin(T, Math.max(end, lightBack + 500) + 300, [r - 100, dark1, r + 300, ct[0], ct[1], kg, kg + 300, kg + 600, kg + 900, kg + 1300], ct[0] + 60);
  });

  /* 4. FLOUNDER FENCER: turns side-on and is a line */
  M.reg('flounder', { name: 'FLOUNDER FENCER', fam: 'gill', rarity: 'rare', idea: 'A DODGE BY SILHOUETTE: as the cut comes he turns edge-on and is nothing but a thin line (the blade whiffs: 0); he turns back and lunges; the hero answers from above; he flops down flat as a flatfish and skates across the boards over the rail.', weak: 'the edge-on frame is a hand-drawn 3 px sliver, not a rig pose', port: 'easy: 1 sliver sprite + the flatfish sprite sliding' }, function () {
    var T = M.T0({ name: 'flounder', fam: 'gill' }), m = M.Mob(T, H('m1_flounder'), { x: FX + 14 });
    var r = M.enterLeap(T, m, 0), a1 = r + 200, edge0 = a1 + 40, edge1 = edge0 + 300, lunge = edge1 + 80;
    T.pose(a1, a1 + 300, function (g) { return E.swing2(g, a1, { kind: 'a', ant: 50, str: 30, lunge: 10 }); });
    m.seg(edge0, edge1, function (g) { return { noFig: 1, keep: 1 }; });
    m.over.push({ fn: function (X, g, s) { if (!s.noFig || g < edge0 || g >= edge1) return; var x = R(s.x - 6), turn = g - edge0 < 50 || edge1 - g < 50; var w = turn ? 6 : 2; M.box(X, x - w / 2, s.y - 52, w, 48, '#B89A70'); X.fillStyle = '#6A4A8A'; X.fillRect(x - w / 2, s.y - 28, w, 14); X.fillStyle = COL.ink; X.fillRect(x - 1, s.y - 46, 1, 2); X.fillStyle = '#8A6A48'; X.fillRect(x - w / 2, s.y - 58, w, 6); X.fillStyle = COL.ink; X.fillRect(x - 1, s.y - 4, 3, 4); X.fillStyle = '#DCE6FF'; pline(X, x, s.y - 30, x - 16, s.y - 30, 1); } });
    T.c.nums.push({ g0: a1 + 90, x: FX + 6, y: GY - 74, v: '0', s: 2, col: '#8E9CBC', shade: '#5A6680', life: 400 });
    T.c.fx.push({ type: 'speed', g0: edge0, x0: FX - 20, x1: FX + 20, y0: GY - 50, y1: GY - 10, n: 4, seed: 3, life: 140 });
    m.seg(lunge, lunge + 340, function (g) { var a = g - lunge; return { anim: 'attack', tick: Math.min(9, 4 + Math.floor(a / 60)), x: m.x0 - R(10 * eo(Math.min(1, a / 120))) }; });
    var j0 = lunge + 60; T.pose(j0, j0 + 260, function (g) { var q = (g - j0) / 260; return { anim: q < 0.6 ? 'jump' : 'downslash', tick: q < 0.6 ? 0 : 1, x: lerp(HX, HX + 26, q), y: GY - Math.sin(q * Math.PI * 0.8) * 36 }; });
    var kg = j0 + 300; T.pose(j0 + 260, kg + 260, function (g) { return { anim: 'downslash', tick: g < kg ? 2 : 3, x: HX + 26, y: GY - lerp(20, 0, clamp((g - j0 - 260) / 60, 0, 1)), smear: g < kg ? 1 : 0 }; });
    T.pose(kg + 260, kg + 560, function (g) { var q = (g - kg - 260) / 300; return { anim: q < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(HX + 26, HX, q), y: GY - Math.sin(q * Math.PI) * 10 }; }); T.idleFrom(kg + 560);
    M.hit(T, m, kg, killo(38, { stop: 130 }));
    /* the flatfish: lies flat and skates to the rail, flips over it */
    m.seg(kg, kg + 90, function (g) { return { anim: 'hit', tick: 2, keep: 1, sy: 1 - (g - kg) / 120 }; }); m.seg(kg + 90, 1e9, { hide: 1 });
    var flat = M.fishSpr(20, '#B89A70', '#6A4A30', '#F0E6C8'), x0 = m.x0 - 6, slide = kg + 140, over = slide + 560;
    T.c.decals.push({ fn: function (X, g) { if (g < kg + 90 || g >= over) return; var q = clamp((g - slide) / (over - slide), 0, 1), x = lerp(x0, x0 + 70, ei(q)); X.save(); X.translate(R(x), GY - 2); X.scale(1, 1); X.drawImage(flat, -R(flat.width / 2), -R(flat.height / 2) + 2, flat.width, flat.height); X.restore(); if (g > slide) { X.fillStyle = WA.l; X.fillRect(R(x) + 12, GY - 1, 3, 1); X.fillRect(R(x) - 14 - R(q * 10), GY, 6, 1); } } });
    T.c.sea.push({ fn: function (X, g) { var a = g - over; if (a < 0) return; if (a < 300) M.drawRot(X, flat, x0 + 70 + a * 0.06, M.RAIL_TOP - 6 - Math.sin(a / 300 * Math.PI) * 14 + a * 0.06, a / 60); var b = a - 220; if (b >= 0 && b < 540) M.crown(X, x0 + 88, M.WATERLINE - 2, b, 0.8); } });
    M.coins(T, kg, x0, GY - 30, 4);
    return M.fin(T, over + 1000, [r, a1 + 60, edge0 + 120, lunge + 100, j0 + 150, kg, kg + 200, slide + 300, over + 100, over + 400], edge0 + 140);
  });

  /* 5. EEL LASHER: a charged whip with reach; the fish he becomes slithers */
  M.reg('eel', { name: 'EEL LASHER', fam: 'gill', rarity: 'rare', idea: 'REACH + CHARGE: sparks crawl up a long whip until it crackles, then it cracks across the deck and jolts the hero (a zig-zag of light on him, never a white body); the hero dashes in under the next lash; beaten, he is an eel that slithers over the side.', weak: 'the hero being hit costs him nothing (no HP shown): it is only a stagger', port: 'easy: whip = 8 segment sprites on a curve; bolt 3 frames; eel 2 wiggle frames' }, function () {
    var T = M.T0({ name: 'eel', fam: 'gill' }), m = M.Mob(T, H('m1_eel'), { x: FX + 40 });
    var r = M.enterLeap(T, m, 0, { xs: FX + 70 }), ch0 = r + 80, crack = ch0 + 520, back = crack + 200;
    function whip(g) { var s = m.at(g), hx = s.x - 20, hy = s.y - 30, pts = [], n = 14, i;
      if (g < crack) { for (i = 0; i <= n; i++) { var q = i / n; pts.push([hx + q * 18, hy + q * 26 + Math.sin(q * 5 + g / 120) * 3]); } }
      else if (g < back) { var u = eo((g - crack) / 80); for (i = 0; i <= n; i++) { var q2 = i / n; pts.push([lerp(hx + q2 * 18, hx - q2 * (hx - HX - 8), u), lerp(hy + q2 * 26, hy - 4 + Math.sin(q2 * Math.PI) * -10 + q2 * 2, u)]); } }
      else { var v = eo(clamp((g - back) / 200, 0, 1)); for (i = 0; i <= n; i++) { var q3 = i / n; pts.push([lerp(hx - q3 * (hx - HX - 8), hx + q3 * 14, v), lerp(hy - 4 + q3 * 2, hy + q3 * 26, v)]); } }
      return pts; }
    var kill = 9e9;
    T.c.overs.push({ fn: function (X, g) { if (g < r - 100 || g >= kill) return; var s = m.at(g); if (s.hide) return; var p = whip(g), i; X.fillStyle = COL.ink; for (i = 0; i < p.length - 1; i++) pline(X, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 3); for (i = 0; i < p.length - 1; i++) { X.fillStyle = i & 1 ? '#C8A030' : '#8A6A20'; pline(X, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 1); }
      if (g >= ch0 && g < back) { var lit = Math.min(p.length - 1, Math.floor((g - ch0) / 30)); for (i = 0; i <= lit; i++) { if ((i + Math.floor(g / 40)) % 3) continue; X.fillStyle = (Math.floor(g / 50) & 1) ? COL.pale : '#FFE060'; X.fillRect(R(p[i][0]) - 1, R(p[i][1]) - 2, 3, 1); X.fillRect(R(p[i][0]), R(p[i][1]) - 3, 1, 3); } } } });
    function bolt(X, x0, y0, x1, y1, seed) { var rr = rng(seed), px0 = x0, py0 = y0; for (var i = 1; i <= 6; i++) { var q = i / 6, x = lerp(x0, x1, q) + (i < 6 ? (rr() - 0.5) * 8 : 0), y = lerp(y0, y1, q); X.fillStyle = COL.ink; pline(X, px0, py0, x, y, 3); X.fillStyle = '#FFE060'; pline(X, px0, py0, x, y, 1); px0 = x; py0 = y; } }
    T.c.overs.push({ fn: function (X, g) { var a = g - crack - 60; if (a < 0 || a > 260) return; var sd = Math.floor(g / 45); bolt(X, HX + 4, GY - 56, HX - 2, GY - 6, sd); bolt(X, HX - 8, GY - 40, HX + 10, GY - 20, sd + 9); } });
    T.c.stop(crack + 60, 110); T.c.shakes.push({ g: crack + 60, amp: 3, dur: 140 }); T.c.fx.push({ type: 'star', g0: crack + 60, x: HX + 8, y: GY - 34, L: 10, col: '#FFE060', life: 140 });
    T.hurt(crack + 60, 260);
    m.seg(ch0, crack, function (g) { return { anim: 'crouch', tick: 0 }; }); m.seg(crack, back + 200, { anim: 'attack', tick: 7 });
    var d0 = back + 120; T.pose(d0, d0 + 160, function (g) { var q = (g - d0) / 160; return { anim: 'dash', tick: 0, x: lerp(HX, FX + 6, eo(q)), y: GY - 4 * Math.sin(q * Math.PI), smear: 1 }; });
    var ct = T.combo(d0 + 160, ['c', 'a'], 250, { x: FX + 6, lunge: 10 }); kill = ct[1];
    T.pose(ct[1] + 300, ct[1] + 600, function (g) { var q = (g - ct[1] - 300) / 300; return { anim: q < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(FX + 6, HX, q), y: GY - Math.sin(q * Math.PI) * 12 }; }); T.idleFrom(ct[1] + 600);
    M.hit(T, m, ct[0], sw(17)); M.hit(T, m, kill, killo(40));
    /* the eel: an S body slithering to the rail and over */
    m.seg(kill, kill + 90, function (g) { return { anim: 'hit', tick: 2, keep: 1 }; }); m.seg(kill + 90, 1e9, { hide: 1 });
    var ex0 = m.x0 - 6, sl0 = kill + 120, sl1 = sl0 + 700;
    function eel(X, x, y, g, up) { var n = 12; for (var i = n; i >= 0; i--) { var q = i / n, xx = x + i * 2.2, yy = y + Math.sin(q * 6 - g / 50) * 3 - up * q * 10; X.fillStyle = COL.ink; X.fillRect(R(xx) - 2, R(yy) - 2, 5, 5); } for (i = n; i >= 0; i--) { var q2 = i / n, x2 = x + i * 2.2, y2 = y + Math.sin(q2 * 6 - g / 50) * 3 - up * q2 * 10; X.fillStyle = i === 0 ? '#5A8A6A' : '#3A6A5A'; X.fillRect(R(x2) - 1, R(y2) - 1, 3, 3); X.fillStyle = '#C8A030'; X.fillRect(R(x2), R(y2) - 1, 1, 1); } X.fillStyle = COL.white; X.fillRect(R(x) - 1, R(y) - 1, 1, 1); }
    T.c.decals.push({ fn: function (X, g) { if (g < kill + 90 || g >= sl1) return; var q = clamp((g - sl0) / (sl1 - sl0), 0, 1); eel(X, lerp(ex0, ex0 + 60, q), GY - 3, g, 0); } });
    T.c.sea.push({ fn: function (X, g) { var a = g - sl1; if (a < 0) return; if (a < 260) eel(X, ex0 + 60 + a * 0.05, GY - 3 - Math.sin(a / 260 * Math.PI) * 26 - a * 0.02, g, 1); var b = a - 200; if (b >= 0 && b < 540) M.crown(X, ex0 + 80, M.WATERLINE - 2, b, 0.8); } });
    M.coins(T, kill, ex0, GY - 30, 4);
    return M.fin(T, sl1 + 1000, [r, ch0 + 200, crack + 40, crack + 100, d0 + 100, ct[0], kill, sl0 + 300, sl1 + 100, sl1 + 400], crack + 90);
  });

  /* 6. CONCH HERMIT: hides in his shell; the hero flips the shell */
  function conch(X, x, y, an, g) { X.save(); X.translate(R(x), R(y)); if (an) X.rotate(Math.round(an / (Math.PI / 8)) * Math.PI / 8);
    var pts = [[-14, 6], [-12, -4], [-6, -12], [4, -14], [12, -8], [14, 2], [10, 8], [-2, 10]]; X.fillStyle = COL.ink; X.beginPath(); X.moveTo(pts[0][0] - 1, pts[0][1] + 1); pts.forEach(function (p) { X.lineTo(p[0] * 1.08, p[1] * 1.1); }); X.closePath(); X.fill();
    X.fillStyle = '#F0C8A8'; X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); pts.forEach(function (p) { X.lineTo(p[0], p[1]); }); X.closePath(); X.fill();
    X.fillStyle = '#D89878'; for (var i = 0; i < 3; i++) { X.fillRect(-10 + i * 7, -8 + i * 2, 5, 2); X.fillRect(-8 + i * 7, -2 + i * 2, 4, 1); } X.fillStyle = '#FFE8D8'; X.fillRect(-6, -11, 8, 2); X.fillStyle = '#B86878'; M.ellipse(X, -9, 4, 4, 3, '#B86878'); X.fillStyle = '#5A2030'; M.ellipse(X, -9, 4, 2, 2, '#5A2030');
    X.fillStyle = '#F0C8A8'; [[12, -10], [6, -15], [-2, -15]].forEach(function (p) { X.fillStyle = COL.ink; X.fillRect(p[0] - 1, p[1] - 2, 3, 4); X.fillStyle = '#FFE8D8'; X.fillRect(p[0], p[1] - 1, 1, 2); });
    X.restore(); }
  M.reg('hermit', { name: 'CONCH HERMIT', fam: 'gill', rarity: 'common', idea: 'A GUARD YOU HAVE TO OPEN: a reef kid wearing a giant conch; the first cut and he vanishes inside it, the next blade only CLANGS on the shell (no number); the hero flips the shell into the air with a rising cut, he tumbles out, and the shell and the fish go home separately.', weak: 'the shell is a polygon drawn on a canvas (slightly smoother than the pixel figures)', port: 'easy: shell 1 sprite rotated + kid; flip = a tween' }, function () {
    var T = M.T0({ name: 'hermit', fam: 'gill' }), m = M.Mob(T, H('m1_hermit'), { x: FX + 6 });
    var r = M.enterLeap(T, m, 0), ct = T.combo(r + 200, ['a', 'b', 'a'], 300), hide0 = ct[0] + 20, flip = ct[2], out = flip + 260, x0 = m.x0;
    function sh(g) { if (g < flip) { var s = m.at(g), hid = g >= hide0; return { x: s.x + 4, y: hid ? GY - 9 : s.y - 26, an: hid ? (g < ct[1] + 120 && g > ct[1] ? Math.sin(g / 20) * 0.3 : 0) : 0 }; } var a = (g - flip) / 1000, x = x0 + 4 + 50 * a, y = GY - 9 - 260 * a + 0.5 * 900 * a * a; if (y > GY - 9) { y = GY - 9; x = x0 + 4 + 50 * 0.58 + (a - 0.58) * 70; } return { x: x, y: y, an: a * 14 }; }
    m.over.push({ back: 1, fn: function (X, g, s) { if (g >= hide0 || s.hide) return; var p = sh(g); conch(X, p.x, p.y, 0, g); } });
    T.c.decals.push({ front: 1, fn: function (X, g) { if (g < hide0) return; var p = sh(g); if (g > flip + 1300) { var q = (g - flip - 1300) / 400; if (q > 1) return; p = { x: p.x + q * 40, y: p.y - Math.sin(q * Math.PI) * 30, an: p.an + q * 6 }; if (q > 0.6) return; } conch(X, p.x, p.y, p.an, g); } });
    m.seg(hide0, out, { hide: 1 });
    m.seg(out, out + 300, function (g) { var q = (g - out) / 300; return { x: x0, y: GY - 30 * Math.sin(q * Math.PI) + (q > 0.8 ? 0 : 0), anim: 'hurt_air', tick: 1, keep: 1 }; });
    M.hit(T, m, ct[0], sw(10)); M.hit(T, m, ct[1], { kb: 0, stop: 70, shake: 1, sparks: 10, sparkCols: [COL.pale, '#F0C8A8'], star: 10, col: COL.pale, nopose: 1 });
    T.c.fx.push({ type: 'ring', g0: ct[1], x: x0 - 2, y: GY - 12, r0: 3, r1: 14, th: 1, col: COL.pale, life: 160 });
    M.hit(T, m, flip, { kb: 0, stop: 90, shake: 2, sparks: 8, star: 10, nopose: 1 });
    var c2 = T.combo(out + 160, ['c'], 300, { lunge: 10 }); M.hit(T, m, c2[0], killo(30));
    var end = M.dieFlop(T, m, c2[0], { col: '#C9645C', dark: '#8A3A34', L: 10, hops: [[12, 8, 200], [20, 12, 220], [60, 48, 520]] });
    return M.fin(T, Math.max(end, flip + 1800) + 300, [r, ct[0], hide0 + 100, ct[1], flip, flip + 200, out + 100, c2[0], c2[0] + 300, end - 50], out + 120);
  });

  /* 7. ELITE: THE TIDE CHIEFTAIN becomes a fish nobody has seen; the hero catches it in the air */
  M.reg('chief', { name: 'TIDE CHIEFTAIN', fam: 'gill', rarity: 'epic', elite: 1, idea: 'ELITE = A CHASE AFTER THE KILL: violet light, ELITE on landing; beaten, he pops into a big violet-gold fish that flops for the rail; on its last leap the hero jumps after it and cuts it in mid-air: it bursts into scales and the violet orb.', weak: 'the hero leaves his spot for ~600 ms (the chase); the big fish is the plain fish sprite at 26 px', port: 'easy: big fish 1 sprite rotated; scales = debris sprites' }, function () {
    var T = M.T0({ name: 'chief', fam: 'gill', elite: 1 }), m = M.Mob(T, H('m1_chief'), { x: FX + 14, elite: 1 });
    var r = M.enterLeap(T, m, 0, { hgt: 80 }); M.eliteWord(T, r - 80, m);
    var ct = T.combo(r + 240, ['a', 'b', 'c'], 280, { trail: COL.cyan }), k1 = ct[2];
    M.hit(T, m, ct[0], sw(18)); M.hit(T, m, ct[1], sw(21)); M.hit(T, m, k1, killo(56));
    m.seg(k1, k1 + 90, function (g) { return { anim: 'hit', tick: 2, keep: 1 }; }); m.seg(k1 + 90, 1e9, { hide: 1 });
    var big = M.fishSpr(26, '#7A3FD0', '#3A1E6C', '#FFD23C'), x0 = m.x0 - 6, hops = [[k1 + 120, 18, 16, 240], [k1 + 400, 20, 20, 260]], lp = k1 + 700, cut = lp + 230;
    function fp(g) { var x = x0; for (var i = 0; i < hops.length; i++) { var h = hops[i]; if (g < h[0]) return { x: x, y: GY - 6, an: 0 }; if (g < h[0] + h[3]) { var q = (g - h[0]) / h[3]; return { x: x + h[1] * q, y: GY - 6 - Math.sin(q * Math.PI) * h[2], an: (i & 1 ? -1 : 1) * Math.sin(q * Math.PI) * 0.6 }; } x += h[1]; } if (g < lp) return { x: x, y: GY - 6, an: 0 }; var q2 = (g - lp) / 460; return { x: x + 40 * q2, y: GY - 6 - Math.sin(Math.min(q2, 0.5) * Math.PI) * 56, an: -Math.sin(q2 * Math.PI) * 0.8, air: 1 }; }
    T.c.decals.push({ front: 1, fn: function (X, g) { if (g < k1 + 90 || g >= cut) return; var p = fp(g); M.drawRot(X, big, p.x, p.y, p.an); if (!p.air) { X.fillStyle = V.l; X.fillRect(R(p.x) - 10, R(p.y) - 10, 1, 1); X.fillRect(R(p.x) + 9, R(p.y) - 8, 1, 1); } } });
    T.c.fx.push({ type: 'ring', g0: k1 + 40, x: x0, y: GY - 24, r0: 4, r1: 20, th: 2, col: V.l, life: 220 });
    var pc = fp(cut - 1);
    T.pose(lp - 40, cut, function (g) { var q = (g - lp + 40) / (cut - lp + 40); return { anim: q < 0.7 ? 'jump' : 'downslash', tick: q < 0.7 ? 0 : 1, x: lerp(HX, pc.x - 22, eo(q)), y: lerp(GY, pc.y + 26, eo(q)) - Math.sin(q * Math.PI) * 10 }; });
    T.pose(cut, cut + 160, function (g) { return { anim: 'downslash', tick: 2, x: pc.x - 22, y: pc.y + 26, smear: g < cut + 40 ? 1 : 0 }; });
    T.pose(cut + 160, cut + 560, function (g) { var q = (g - cut - 160) / 400; return { anim: q < 0.85 ? 'fall' : 'land', tick: 0, x: lerp(pc.x - 22, HX, q), y: lerp(pc.y + 26, GY, ei(q)) }; }); T.idleFrom(cut + 560);
    T.c.stop(cut, 180); T.c.shakes.push({ g: cut, amp: 5, dur: 220, dir: 'xy' }); T.c.slow(cut + 1, 260, 0.4);
    T.c.fx.push({ type: 'line', g0: cut - 20, x0: pc.x - 20, y0: pc.y - 14, x1: pc.x + 20, y1: pc.y + 14, w: 3, life: 160, col: COL.white });
    T.c.fx.push({ type: 'debris', g0: cut, x: pc.x, y: pc.y, n: 22, seed: 31, spd: [90, 260], ang: [-3.1, 0.3], grav: 700, life: 700, cols: [V.b, V.l, COL.gold, V.m], size: 2 });
    T.c.nums.push({ g0: cut, x: pc.x - 24, y: pc.y - 6, v: '140', s: 4, col: COL.gold, shade: COL.orange, life: 800 });
    M.coins(T, cut, pc.x, pc.y, 6, { delay: 120 }); M.eliteOrb(T, cut + 150, pc.x, pc.y - 4);
    return M.fin(T, cut + 1600, [r - 80, ct[0], k1, k1 + 200, hops[1][0] + 130, lp + 100, cut - 20, cut + 60, cut + 300, cut + 900], cut - 70);
  });
})();
