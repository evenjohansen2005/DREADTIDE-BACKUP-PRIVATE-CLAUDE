/* M1 ENEMIES: the BRINEBOUND (sailors the sea kept). Enter: CLIMB OVER THE RAIL, dripping. Die: WASH AWAY (a sheet of water that drains). */
(function () {
  'use strict';
  var E = DJ, M = M1, W = E.W, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, R = E.R, eo = E.eo, ei = E.ei, lerp = E.lerp, clamp = E.clamp, pline = E.pline, disc = E.disc, ring = E.ring, rng = E.rng, WA = M.WATER;
  function H(id) { return E.foeH(id); }
  function sw(n) { return { dmg: n, kb: 3, stop: 50, shake: 1, sparks: 6, sparkCols: [WA.l, WA.w, COL.gold] }; }
  function killo(n, o) { var k = { dmg: n, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 100, shake: 4, star: 12, sparks: 12, sparkCols: [WA.l, WA.w, WA.m], kill: 1, dir: 'xy' }; for (var q in o || {}) k[q] = o[q]; return k; }
  /* drips from the hair / body while standing */
  function drips(T, m, from, to, dx) { T.c.overs.push({ fn: function (X, g) { if (g < from || g > to) return; var s = m.at(g); if (s.hide || s.sea) return; for (var i = 0; i < 3; i++) { var p = ((g / 700) + i * 0.33) % 1, x = R(s.x - 10 + (dx || 0) + i * 5), y = R(s.y - 46 + p * 44); X.fillStyle = WA.m; X.fillRect(x, y, 1, 2); X.fillStyle = WA.l; X.fillRect(x, y, 1, 1); } } }); }

  /* 1. KELP SHAMBLER: the plain one */
  M.reg('kelp', { name: 'KELP SHAMBLER', fam: 'brine', rarity: 'common', idea: 'BASELINE: hands grip the rail, a kelp-haired head rises dripping, he vaults aboard into a puddle; three cuts and he pours into the planks as water; a little crab walks off with his coin.', weak: 'the slump into water is the hit pose sinking into the deck (one clipped sprite), not a drawn melt', port: 'easy: clipped sprite (frame with ClipsDescendants) + puddle 4 sizes + crab 2 frames' }, function () {
    var T = M.T0({ name: 'kelp', fam: 'brine' }), m = M.Mob(T, H('m1_kelp'));
    var r = M.enterClimb(T, m, 0); drips(T, m, r, 9e9);
    m.seg(r, r + 380, function (g) { var q = (g - r) / 380; return { x: m.x0 - R(6 * q), anim: 'walkin', tick: Math.floor(g / 95) & 3 }; }); m.seg(r + 380, 1e9, { x: m.x0 - 6, anim: 'idle', tick: 0 }); m.x0 -= 6;
    var ct = T.combo(r + 300, ['a', 'b', 'c'], 280);
    M.hit(T, m, ct[0], sw(12)); M.hit(T, m, ct[1], sw(14)); M.hit(T, m, ct[2], killo(31));
    var end = M.dieWash(T, m, ct[2]);
    return M.fin(T, end + 1200, [150, 330, 520, r, ct[0], ct[2], ct[2] + 150, ct[2] + 300, ct[2] + 520, ct[2] + 900], ct[2] + 260);
  });

  /* 2. BARNACLE HULK: his armour is barnacles: each hit knocks a crust off; health you can see on the body */
  M.reg('barnacle', { name: 'BARNACLE HULK', fam: 'brine', rarity: 'rare', idea: 'HEALTH AS CRUST: five barnacle clusters grow on him; every hit knocks one off (they fly and roll on the deck); when the last is gone he is bare, and the next cut washes him away.', weak: 'the clusters are small (6-8 px each); a judge may read them as spots', port: 'easy: 5 cluster sprites hidden one by one + debris' }, function () {
    var T = M.T0({ name: 'barnacle', fam: 'brine' }), m = M.Mob(T, H('m1_barnacle'));
    var r = M.enterClimb(T, m, 0, { d1: 520 });
    var CL = [[-16, -44, 4], [-4, -52, 3], [-10, -30, 4], [2, -36, 3], [-2, -18, 3]];
    var ct = T.combo(r + 200, ['a', 'b', 'a', 'b', 'c'], 250), off = [ct[0], ct[0], ct[1], ct[2], ct[3]];
    off[1] = ct[0] + 1;
    function cluster(X, x, y, n, seed) { var rr = rng(seed); for (var i = 0; i < n; i++) { var dx = R((rr() - 0.5) * 6), dy = R((rr() - 0.5) * 5), rad = 1 + (i & 1); X.fillStyle = COL.ink; disc(X, x + dx, y + dy, rad + 1, 1); X.fillStyle = '#D9CFB4'; disc(X, x + dx, y + dy, rad, 1); X.fillStyle = '#8C8470'; X.fillRect(x + dx, y + dy, 1, 1); X.fillStyle = '#F4ECD8'; X.fillRect(x + dx - rad + 1, y + dy - rad, 1, 1); } }
    m.over.push({ fn: function (X, g, s) { if (s.hide || s.sea) return; CL.forEach(function (c0, i) { if (g >= off[i]) return; cluster(X, R(s.x + c0[0]), R(s.y + c0[1]), c0[2], i * 13 + 3); }); } });
    CL.forEach(function (c0, i) { var g0 = off[i]; T.c.decals.push({ front: 1, fn: function (X, g) { var a = g - g0; if (a < 0 || a > 900) return; var s = (a / 1000), vx = 60 + i * 25, vy = -170 - i * 20, x = FX + 8 + c0[0] + vx * s, y = GY + c0[1] + vy * s + 0.5 * 900 * s * s; if (y > GY - 2) { y = GY - 2; x = FX + 8 + c0[0] + vx * Math.min(s, 0.45) + (s - 0.45) * 20; } if (a > 700 && (Math.floor(a / 50) & 1)) return; cluster(X, R(x), R(y), 2, i * 7 + 1); } }); });
    M.hit(T, m, ct[0], { dmg: 6, kb: 1, stop: 60, shake: 1, sparks: 4, sparkCols: ['#D9CFB4', '#8C8470'] }); M.hit(T, m, ct[1], { dmg: 7, kb: 1, stop: 55, shake: 1, sparks: 4, sparkCols: ['#D9CFB4', '#8C8470'] }); M.hit(T, m, ct[2], { dmg: 8, kb: 1, stop: 55, shake: 1, sparks: 4, sparkCols: ['#D9CFB4', '#8C8470'] }); M.hit(T, m, ct[3], { dmg: 9, kb: 2, stop: 70, shake: 2, sparks: 6, sparkCols: ['#D9CFB4', '#8C8470'] });
    M.hit(T, m, ct[4], killo(44, { stop: 120, shake: 5 }));
    var end = M.dieWash(T, m, ct[4], { w: 30, coins: 5, tint: '#8CA8A0' });
    return M.fin(T, end + 1200, [r - 200, r, r + 150, ct[0], ct[1], ct[2], ct[3], ct[3] + 80, ct[4], ct[4] + 300, ct[4] + 700], ct[3] - 40);
  });

  /* 3. ANCHOR WIDOW: a thrown anchor that leaves its mark in the deck */
  function anchorSpr() { var c = document.createElement('canvas'); c.width = 21; c.height = 23; var g = c.getContext('2d'), x = 10;
    g.fillStyle = COL.ink; g.fillRect(x - 2, 3, 5, 16); ring(g, x, 3, 3, 3, 1, 1); g.fillRect(x - 6, 6, 13, 4); for (var i = -8; i <= 8; i++) { var y = 18 - R(Math.sqrt(Math.max(0, 64 - i * i)) * 0.55); g.fillRect(x + i - 1, y - 1, 3, 4); }
    g.fillRect(x - 10, 12, 4, 5); g.fillRect(x + 7, 12, 4, 5);
    g.fillStyle = '#5C6676'; g.fillRect(x - 1, 4, 3, 14); g.fillRect(x - 5, 7, 11, 2); for (i = -8; i <= 8; i++) { var y2 = 18 - R(Math.sqrt(Math.max(0, 64 - i * i)) * 0.55); g.fillRect(x + i, y2, 1, 2); } g.fillRect(x - 9, 13, 2, 3); g.fillRect(x + 8, 13, 2, 3);
    g.fillStyle = '#9AA6B8'; g.fillRect(x - 1, 4, 1, 13); g.fillRect(x - 5, 7, 5, 1); ring(g, x, 3, 2, 1, 1, 1); return c; }
  var ANC = null;
  M.reg('anchor', { name: 'ANCHOR WIDOW', fam: 'brine', rarity: 'rare', idea: 'A THROW THAT MARKS THE WORLD: she swings the anchor that drowned her and throws it; it smashes a hole in the deck where the hero stood (he hops back); the chain is a road: he dashes along it and cuts her down.', weak: 'the chain is a dotted line, the hole is 3 dark strokes; no splinters stay', port: 'easy: anchor 1 sprite rotated in 8 steps; chain = dot images on a curve; hole decal' }, function () {
    var T = M.T0({ name: 'anchor', fam: 'brine' }), m = M.Mob(T, H('m1_anchorw'), { x: FX + 26 });
    if (!ANC) ANC = anchorSpr();
    var r = M.enterClimb(T, m, 0), wind = r + 120, thr = wind + 380, land = thr + 260, hx = HX + 4, hand = { x: FX + 26 - 18, y: GY - 34 };
    m.seg(wind, thr, function (g) { return { anim: 'crouch', tick: 0 }; }); m.seg(thr, land + 600, function (g) { return { anim: 'attack', tick: 7 }; });
    function anc(g) { if (g < wind) return { x: hand.x + 2, y: hand.y + 12, an: 0 }; if (g < thr) { var a = (g - wind) / 70; return { x: hand.x + 4 + Math.cos(a) * 12, y: hand.y - 14 + Math.sin(a) * 6, an: a + 1.6 }; } if (g < land) { var q = (g - thr) / (land - thr); return { x: lerp(hand.x, hx, q), y: lerp(hand.y - 14, GY - 8, ei(q)) - Math.sin(q * Math.PI) * 30, an: lerp(0, Math.PI * 2.75, q) }; } return { x: hx, y: GY - 6, an: Math.PI * 0.75, stuck: 1 }; }
    T.c.overs.push({ fn: function (X, g) { if (g < r - 100 || g > land + 1400) return; var s = m.at(g), p = anc(g), h0 = { x: s.x - 18, y: s.y - 34 }; if (s.hide) return;
      if (g > thr) { var n = 12, sag = g > land ? 6 : 2; for (var i = 0; i <= n; i++) { var q = i / n, x = lerp(h0.x, p.x, q), y = lerp(h0.y, p.y - 6, q) + Math.sin(q * Math.PI) * sag; X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = i & 1 ? '#5C6676' : '#9AA6B8'; X.fillRect(R(x), R(y), 1, 1); } }
      M.drawRot(X, ANC, p.x, p.y - 6, p.stuck ? 0.6 : p.an); } });
    T.c.decals.push({ fn: function (X, g) { if (g < land) return; X.fillStyle = '#1A0E08'; X.fillRect(hx - 9, GY, 18, 3); X.fillStyle = COL.woodL; pline(X, hx - 12, GY - 1, hx - 6, GY + 2, 1); pline(X, hx + 6, GY + 2, hx + 13, GY - 1, 1); X.fillStyle = '#1A0E08'; pline(X, hx - 16, GY + 3, hx - 9, GY + 1, 1); pline(X, hx + 9, GY + 1, hx + 18, GY + 4, 1); } });
    T.c.stop(land, 120); T.c.shakes.push({ g: land, amp: 4, dur: 220, dir: 'xy' });
    T.c.fx.push({ type: 'debris', g0: land, x: hx, y: GY - 2, n: 14, seed: 5, spd: [100, 240], ang: [-2.8, -0.3], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 });
    T.c.fx.push({ type: 'dust', g0: land, x: hx, y: GY, n: 7, dir: -1, seed: 2, life: 320 }); T.c.fx.push({ type: 'dust', g0: land, x: hx, y: GY, n: 7, dir: 1, seed: 8, life: 320 });
    /* the hero hops back from the throw, then runs the chain */
    T.pose(land - 200, land + 100, function (g) { var q = (g - land + 200) / 300; return { anim: q < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(HX, HX - 26, eo(q)), y: GY - Math.sin(q * Math.PI) * 18 }; });
    T.pose(land + 100, land + 260, function (g) { return { anim: 'land', tick: g - land - 100 < 60 ? 0 : 2, x: HX - 26 }; });
    T.pose(land + 260, land + 420, function (g) { var q = (g - land - 260) / 160; return { anim: 'dash', tick: 0, x: lerp(HX - 26, FX - 14, eo(q)), y: GY - 8 * Math.sin(q * Math.PI), smear: 1 }; });
    var ct = T.combo(land + 420, ['c', 'a'], 260, { x: FX - 14, lunge: 8 });
    T.pose(ct[1] + 300, ct[1] + 600, function (g) { var q = (g - ct[1] - 300) / 300; return { anim: q < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(FX - 14, HX, q), y: GY - Math.sin(q * Math.PI) * 12 }; }); T.idleFrom(ct[1] + 600);
    M.hit(T, m, ct[0], sw(16)); M.hit(T, m, ct[1], killo(38));
    var end = M.dieWash(T, m, ct[1]);
    return M.fin(T, end + 1200, [r, wind + 200, thr + 120, land, land + 60, land + 340, ct[0], ct[1], ct[1] + 300, ct[1] + 800], thr + 160);
  });

  /* 4. BELL DIVER: a world inside him: a fish swims in his flooded helmet */
  M.reg('diver', { name: 'BELL DIVER', fam: 'brine', rarity: 'epic', idea: 'A WORLD INSIDE THE ENEMY: his brass helmet is still full of sea water and a small fish swims behind the glass; the first cut cracks the glass and water squirts out; the kill pops the helmet off, it rolls away and the fish flops out on the deck.', weak: 'the helmet is a drawn ball on a rig body (a different hand from the figure)', port: 'easy: helmet 3 states + fish 2 frames + water jet particles' }, function () {
    var T = M.T0({ name: 'diver', fam: 'brine' }), m = M.Mob(T, H('m1_diverb'));
    var r = M.enterClimb(T, m, 0), ct = T.combo(r + 420, ['a', 'b', 'c'], 300), kg = ct[2];
    function helm(X, hx, hy, g, cracked, an) { X.save(); X.translate(R(hx), R(hy)); if (an) X.rotate(Math.round(an / (Math.PI / 8)) * Math.PI / 8);
      M.ball(X, 0, 0, 12, '#B98A3A', '#E8C070'); X.fillStyle = '#8A5A20'; X.fillRect(-11, 8, 23, 3); X.fillStyle = '#E8C070'; X.fillRect(-6, -9, 6, 1);
      X.fillStyle = COL.ink; disc(X, -4, 0, 6, 1); X.fillStyle = '#5C6676'; disc(X, -4, 0, 5, 1); X.fillStyle = cracked > 1 ? '#0E2A50' : WA.d; disc(X, -4, 0, 4, 1);
      if (cracked < 2) { var fx = -4 + R(Math.sin(g / 260) * 2), fl = Math.cos(g / 260) > 0 ? 1 : -1; X.fillStyle = COL.orange; X.fillRect(fx - 1, -1, 3, 2); X.fillRect(fx + (fl > 0 ? -2 : 2), -1, 1, 2); X.fillStyle = COL.ink; X.fillRect(fx + (fl > 0 ? 1 : -1), -1, 1, 1);
        X.fillStyle = WA.l; X.fillRect(-6, -3 - (Math.floor(g / 150) % 3), 1, 1); X.fillRect(-2, 2 - (Math.floor(g / 110) % 4), 1, 1); X.fillStyle = WA.w; X.fillRect(-6, -3, 2, 1); }
      X.fillStyle = '#E8C070'; [[-10, 0], [2, 0], [-4, -6], [-4, 6]].forEach(function (p) { X.fillRect(p[0], p[1], 1, 1); });
      if (cracked) { X.fillStyle = COL.white; pline(X, -7, -3, -4, 0, 1); pline(X, -4, 0, -1, -2, 1); pline(X, -4, 0, -5, 4, 1); }
      X.restore(); }
    var off = kg + 10;
    m.over.push({ fn: function (X, g, s) { if (s.hide || g >= off) return; helm(X, s.x - 2, s.y - 50, g, g >= ct[0] ? 1 : 0, 0); } });
    T.c.overs.push({ fn: function (X, g) { var a = g - ct[0]; if (a < 0 || g > kg) return; var s = m.at(g), sx = s.x - 10, sy = s.y - 50; for (var i = 0; i < 8; i++) { var p = ((a / 260) + i / 8) % 1, x = sx - p * 22, y = sy + p * p * 26 - p * 6; X.fillStyle = i & 1 ? WA.l : WA.w; X.fillRect(R(x), R(y), 2, 1); } } });
    function hp(g) { var a = (g - off) / 1000, x = FX + 2 + 70 * a, y = GY - 48 - 200 * a + 0.5 * 1100 * a * a, tg = 0.42; if (a > tg) { var a2 = a - tg; x = FX + 2 + 70 * tg + 60 * (1 - Math.exp(-a2 * 2)); y = GY - 10; } return { x: x, y: Math.min(y, GY - 10), an: (x - FX) / 10 }; }
    T.c.decals.push({ front: 1, fn: function (X, g) { if (g < off || g > off + 1500) return; if (g > off + 1250 && (Math.floor(g / 50) & 1)) return; var p = hp(g); helm(X, p.x, p.y, g, 2, p.an); } });
    var fish = M.fishSpr(7, COL.orange, '#C04A10', '#FFD8A0');
    T.c.decals.push({ fn: function (X, g) { var a = g - off - 140; if (a < 0 || a > 1300) return; var k = Math.floor(a / 220), q = (a % 220) / 220, x = FX - 14 - k * 3 - q * 3, y = GY - 3 - Math.sin(q * Math.PI) * (8 - k); if (a > 1100 && (Math.floor(a / 50) & 1)) return; M.drawRot(X, fish, x, y, (k & 1 ? 1 : -1) * q * 3); } });
    M.hit(T, m, ct[0], { dmg: 12, kb: 2, stop: 70, shake: 1, sparks: 8, sparkCols: [WA.l, COL.white, COL.gold] }); M.hit(T, m, ct[1], sw(15)); M.hit(T, m, kg, killo(40));
    T.c.fx.push({ type: 'ring', g0: ct[0], x: FX - 4, y: GY - 48, r0: 2, r1: 10, th: 1, col: COL.white, life: 140 });
    var end = M.dieWash(T, m, kg, { crab: false });
    return M.fin(T, end + 1300, [r, r + 300, ct[0], ct[0] + 160, ct[1], kg, kg + 160, kg + 400, kg + 800, kg + 1200], ct[0] + 180);
  });

  /* 5. BOTTLE WISP: lives in a message bottle: it pours out of it, and washes back into it */
  function bottleSpr(cork) { var c = document.createElement('canvas'); c.width = 12; c.height = 20; var g = c.getContext('2d');
    g.fillStyle = COL.ink; g.fillRect(1, 6, 10, 14); g.fillRect(3, 3, 6, 4); g.fillRect(4, 0, 4, 4); g.fillStyle = '#3F8F5F'; g.fillRect(2, 7, 8, 12); g.fillRect(4, 4, 4, 3); g.fillStyle = '#7CD09A'; g.fillRect(3, 8, 1, 9); g.fillRect(5, 5, 1, 2);
    g.fillStyle = '#E8DCC0'; g.fillRect(5, 10, 3, 6); g.fillStyle = '#C8B48C'; g.fillRect(5, 12, 3, 1); g.fillStyle = '#2E6A4A'; g.fillRect(8, 8, 1, 10);
    if (cork) { g.fillStyle = '#A8784A'; g.fillRect(5, 1, 2, 3); } return c; }
  M.reg('bottle', { name: 'BOTTLE WISP', fam: 'brine', rarity: 'rare', idea: 'A FOE THAT LIVES IN AN OBJECT: a message bottle flies out of the sea and lands upright; the cork pops and a sailor\'s ghost pours up out of it; killed, he washes back INTO the bottle, the cork jumps back in, and the bottle hops overboard.', weak: 'the ghost is the builder\'s see-through stripes look; he floats, so no feet on the wood', port: 'easy: bottle 2 sprites (cork/no cork); the pour = a clipped rising sprite + a swirl strip' }, function () {
    var T = M.T0({ name: 'bottle', fam: 'brine' }), m = M.Mob(T, H('m1_bottle'));
    var bx = FX + 2, fly = 480, pop = fly + 260, out = pop + 420, B0 = bottleSpr(1), B1 = bottleSpr(0);
    function bot(g) { if (g < fly) { var q = g / fly; return { x: lerp(bx + 50, bx, q), y: lerp(GY + 10, GY - 10, q) - Math.sin(q * Math.PI) * 60, an: q * Math.PI * 3 }; } return { x: bx, y: GY - 10, an: g < fly + 160 ? Math.sin((g - fly) / 25) * 0.3 * (1 - (g - fly) / 160) : 0 }; }
    m.seg(-1e9, pop, { hide: 1 });
    m.seg(pop, out, function (g) { var q = eo((g - pop) / (out - pop)), y = R(GY + 58 * (1 - q)); return { x: m.x0, y: y, anim: 'idle', tick: 0, clip: [0, Math.max(0, 120 - (y - GY))], keep: 1, noShadow: 1 }; });
    var ct = T.combo(out + 260, ['a', 'b', 'c'], 280), kg = ct[2], back = kg + 90, gone = back + 420, hop = gone + 200;
    M.hit(T, m, ct[0], sw(11)); M.hit(T, m, ct[1], sw(13)); M.hit(T, m, kg, killo(30));
    m.seg(kg, back, function () { return { anim: 'hit', tick: 2, keep: 1, mode: 'tint:#5FD4C8:0.35' }; });
    m.seg(back, gone, function (g) { var q = ei((g - back) / (gone - back)), y = R(GY + 58 * q); return { x: m.x0 + R(Math.sin((g - back) / 30) * 2 * (1 - q)), y: y, anim: 'hit', tick: 2, mode: 'tint:#5FD4C8:0.5', clip: [0, Math.max(0, 120 - (y - GY))], keep: 1, noShadow: 1, nokb: 1 }; });
    m.seg(gone, 1e9, { hide: 1 });
    function hopP(g) { var q = clamp((g - hop) / 520, 0, 1); return { x: lerp(bx, bx + 70, q), y: GY - 10 - Math.sin(q * Math.PI) * 44 + q * 22, an: q * Math.PI * 2, q: q }; }
    T.c.decals.push({ fn: function (X, g) { var b = bot(g), corked = g < pop || (g >= gone && g < hop + 2000); if (g >= hop) { var h = hopP(g); if (h.q > 0.6) return; M.drawRot(X, B0, h.x, h.y, h.an); return; } if (g >= fly) M.ellipse(X, bx, GY + 1, 6, 1, '#3A2214'); M.drawRot(X, corked ? B0 : B1, b.x, b.y, b.an); } });
    T.c.sea.push({ fn: function (X, g) { if (g < fly) { var b = bot(g); if (b.y > 104) M.drawRot(X, B0, b.x, b.y, b.an); var a0 = g + 60; if (a0 < 500) M.crown(X, bx + 50, M.WATERLINE - 2, a0, 0.7); } if (g >= hop) { var h = hopP(g); if (h.q > 0.6) M.drawRot(X, B0, h.x, h.y, h.an); var a = g - hop - 440; if (a >= 0 && a < 520) M.crown(X, bx + 70, M.WATERLINE - 2, a, 0.8); } } });
    /* the swirl between the mouth and the ghost: out and back in */
    T.c.overs.push({ fn: function (X, g) { var on = (g >= pop && g < out + 100) || (g >= back && g < gone); if (!on) return; for (var i = 0; i < 10; i++) { var q = ((g / 300) + i / 10) % 1, up = g >= back ? 1 - q : q, y = GY - 18 - up * 30, x = bx + Math.sin(up * 9 + g / 80) * (2 + up * 8); X.fillStyle = i & 1 ? '#9FE0D0' : WA.w; X.fillRect(R(x), R(y), 1 + (i % 3 === 0 ? 1 : 0), 1); } } });
    function cork(g0, up) { T.c.decals.push({ front: 1, fn: function (X, g) { var a = g - g0; if (a < 0 || a > 300) return; var q = a / 300, y = up ? GY - 20 - Math.sin(q * Math.PI) * 26 - q * 6 : GY - 50 + q * 30, x = bx + (up ? q * 14 : 14 - q * 14); X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 4, 5); X.fillStyle = '#A8784A'; X.fillRect(R(x), R(y), 2, 3); } }); }
    cork(pop, 1); cork(gone - 300, 0);
    T.c.fx.push({ type: 'ring', g0: pop, x: bx, y: GY - 21, r0: 2, r1: 9, th: 1, col: WA.w, life: 140 }); T.c.fx.push({ type: 'ring', g0: gone, x: bx, y: GY - 21, r0: 2, r1: 9, th: 1, col: WA.w, life: 140 });
    M.coins(T, kg, bx, GY - 30, 4);
    return M.fin(T, hop + 1100, [200, fly, pop + 60, pop + 260, out, ct[0], kg, back + 200, gone, hop + 200, hop + 520], pop + 250);
  });

  /* 6. SHROUD NETTER: his net lands over the hero, the hero cuts out of it */
  M.reg('netter', { name: 'SHROUD NETTER', fam: 'brine', rarity: 'rare', idea: 'THE FOE TRAPS YOU, YOU BREAK OUT: he whirls a weighted net and throws it; it drops over the hero; a beat of struggle, then a spin cut rips it to rags and the hero is on him.', weak: 'the net covers the hero for ~450 ms (rule: never bury the hero long): kept thin and short on purpose', port: 'easy: net 3 sprites (ball, flying, draped) + shred debris' }, function () {
    var T = M.T0({ name: 'netter', fam: 'brine' }), m = M.Mob(T, H('m1_netter'), { x: FX + 22 });
    var r = M.enterClimb(T, m, 0), whirl = r + 80, thr = whirl + 420, land = thr + 240, rip = land + 460;
    m.seg(whirl, thr, { anim: 'crouch', tick: 0 }); m.seg(thr, rip + 200, { anim: 'attack', tick: 7 });
    function net(X, cx, top, w, h, g, sag) { var cols = 6, rows = 6, i, j, pts = []; for (j = 0; j <= rows; j++) { pts.push([]); for (i = 0; i <= cols; i++) { var u = i / cols, v = j / rows, x = cx - w / 2 + u * w + (v - 0.5) * Math.sin(u * 3) * 2, y = top + v * h + Math.sin(u * Math.PI) * sag * (1 - v); pts[j].push([x, y]); } }
      X.fillStyle = '#5A4A30'; for (j = 0; j <= rows; j++) for (i = 0; i < cols; i++) pline(X, pts[j][i][0], pts[j][i][1], pts[j][i + 1][0], pts[j][i + 1][1], 1); for (i = 0; i <= cols; i++) for (j = 0; j < rows; j++) pline(X, pts[j][i][0], pts[j][i][1], pts[j + 1][i][0], pts[j + 1][i][1], 1);
      X.fillStyle = '#C2A36A'; for (j = 0; j <= rows; j++) for (i = 0; i <= cols; i++) X.fillRect(R(pts[j][i][0]), R(pts[j][i][1]), 1, 1);
      [[0, rows], [cols, rows], [R(cols / 2), rows]].forEach(function (q) { var p = pts[q[1]][q[0]]; X.fillStyle = COL.ink; X.fillRect(R(p[0]) - 2, R(p[1]) - 1, 4, 4); X.fillStyle = '#9AA6B8'; X.fillRect(R(p[0]) - 1, R(p[1]), 2, 2); }); }
    T.c.overs.push({ fn: function (X, g) { var s = m.at(g); if (g >= whirl && g < thr) { var a = (g - whirl) / 60, cx = s.x - 10 + Math.cos(a) * 10, cy = s.y - 62 + Math.sin(a) * 4; M.ball(X, cx, cy, 5, '#5A4A30', '#C2A36A'); X.fillStyle = '#C2A36A'; X.fillRect(R(cx) - 2, R(cy) - 1, 1, 1); X.fillRect(R(cx) + 2, R(cy) + 1, 1, 1); M.inkLine(X, s.x - 14, s.y - 40, cx, cy, 1, '#C2A36A'); }
      if (g >= thr && g < land) { var q = (g - thr) / (land - thr), w = lerp(8, 34, q), x = lerp(s.x - 14, HX - 2, q), top = lerp(s.y - 62, GY - 66, q) - Math.sin(q * Math.PI) * 18; net(X, x, top, w, lerp(6, 30, q), g, 4); }
      if (g >= land && g < rip) { var b = g - land, dr = eo(b / 120); net(X, HX - 4 + ((Math.floor(b / 50) & 1) ? 1 : -1) * (b > 150 ? 1 : 0), GY - 62 + 6 * dr, 32 - 6 * dr, 62 - 4 * dr, g, 3 - 3 * dr); } } });
    T.hurt(land, 140); T.pose(land + 140, rip - 60, function (g) { return { anim: 'crouch', tick: 0, x: HX + ((Math.floor(g / 50) & 1) ? 1 : -1) }; });
    T.pose(rip - 60, rip + 260, function (g) { return E.swing2(g, rip - 60, { kind: 'a', ant: 30, str: 30, lunge: 2 }); });
    T.c.stop(rip, 100); T.c.fx.push({ type: 'ring', g0: rip, x: HX - 2, y: GY - 32, r0: 6, r1: 30, th: 2, col: COL.cyanL, life: 220 });
    T.c.fx.push({ type: 'debris', g0: rip, x: HX - 2, y: GY - 34, n: 18, seed: 14, spd: [120, 260], ang: [-3.1, 0], grav: 700, life: 620, cols: ['#5A4A30', '#C2A36A', '#9AA6B8'], size: 2 });
    T.pose(rip + 260, rip + 400, function (g) { var q = (g - rip - 260) / 140; return { anim: 'dash', tick: 0, x: lerp(HX, FX - 4, eo(q)), smear: 1 }; });
    var ct = T.combo(rip + 400, ['c', 'b'], 250, { x: FX - 4 }); T.pose(ct[1] + 300, ct[1] + 560, function (g) { var q = (g - ct[1] - 300) / 260; return { anim: q < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(FX - 4, HX, q), y: GY - Math.sin(q * Math.PI) * 12 }; }); T.idleFrom(ct[1] + 560);
    M.hit(T, m, ct[0], sw(18)); M.hit(T, m, ct[1], killo(36));
    var end = M.dieWash(T, m, ct[1]);
    return M.fin(T, end + 1200, [r, whirl + 200, thr + 120, land, land + 200, rip, rip + 80, ct[0], ct[1], ct[1] + 400, ct[1] + 900], land + 260);
  });

  /* 7. ELITE: THE DROWNED CAPTAIN: beaten once, the water gathers him back up; the second time he boils away */
  M.reg('captain', { name: 'THE DROWNED CAPTAIN', fam: 'brine', rarity: 'epic', elite: 1, idea: 'ELITE = A SECOND PHASE: violet light, ELITE on landing; he washes away like any Brinebound... then the puddle runs BACK together, swells and he stands up out of it; the second kill boils him into pieces and violet mist, his orb flies to the book.', weak: 'the re-forming mound is a plain water dome; the second death reuses the dojo shatter', port: 'medium: the reverse wash is the wash played backwards (same frames); shatter = ~60 block sprites' }, function () {
    var T = M.T0({ name: 'captain', fam: 'brine', elite: 1 }), m = M.Mob(T, H('m1_captain'), { elite: 1 });
    var r = M.enterClimb(T, m, 0); M.eliteWord(T, r - 100, m); drips(T, m, r, 9e9, 4);
    var ct = T.combo(r + 260, ['a', 'b', 'c'], 270, { trail: COL.cyan });
    M.hit(T, m, ct[0], sw(18)); M.hit(T, m, ct[1], sw(21)); M.hit(T, m, ct[2], killo(52));
    var w1 = M.dieWash(T, m, ct[2], { crab: false, life: 900, coins: 2 }), g0 = w1 + 220, g1 = g0 + 380, g2 = g1 + 360, x0 = m.x0;
    T.c.decals.push({ fn: function (X, g) { var a = g - g0; if (a < 0 || a > g2 - g0) return; var q = clamp(a / (g1 - g0), 0, 1), w = R(lerp(24, 10, eo(q))), hh = R(lerp(1, 12, eo(q))); M.ellipse(X, x0 - 6, GY + 1, w + 2, 2, WA.d); for (var dx = -w; dx <= w; dx++) { var h = R(hh * Math.sqrt(1 - (dx * dx) / ((w + 0.5) * (w + 0.5)))); if (h <= 0) continue; X.fillStyle = WA.d; X.fillRect(x0 - 6 + dx, GY - h, 1, h); X.fillStyle = WA.m; X.fillRect(x0 - 6 + dx, GY - h + 1, 1, Math.max(0, h - 2)); X.fillStyle = WA.l; X.fillRect(x0 - 6 + dx, GY - h, 1, 1); }
      if (a > 120) { X.fillStyle = M.VIO.l; X.fillRect(x0 - 9, GY - hh - 3, 1, 1); X.fillRect(x0 - 4, GY - hh - 3, 1, 1); } } });
    T.c.hudFns.push(function () {});
    m.seg(g1, g2, function (g) { var q = eo((g - g1) / (g2 - g1)), y = R(GY + 58 * (1 - q)); return { x: x0, y: y, anim: 'crouch', tick: 0, mode: 'tint:#5FD4C8:' + (0.6 * (1 - q)).toFixed(2), clip: [0, 130 - (y - GY)], keep: 1, noShadow: 1 }; });
    m.seg(g2, g2 + 260, function (g) { return { x: x0, anim: 'victory', tick: Math.min(4, Math.floor((g - g2) / 60)), keep: 1 }; });
    m.seg(g2 + 260, 1e9, { x: x0, anim: 'idle', tick: 0 });
    T.c.fx.push({ type: 'ring', g0: g2, x: x0 - 6, y: GY - 44, r0: 3, r1: 16, th: 1, col: M.VIO.l, life: 220 });
    T.c.shakes.push({ g: g2, amp: 2, dur: 140 });
    var c2 = T.combo(g2 + 300, ['c', 'a', 'c'], 250, { trail: COL.cyan, lunge: 10 }), k2 = c2[2];
    M.hit(T, m, c2[0], sw(24)); M.hit(T, m, c2[1], sw(26)); M.hit(T, m, k2, killo(128, { stop: 170, shake: 6, size: 4 }));
    m.seg(k2, 1e9, { hide: 1 });
    T.c.fx.push({ type: 'shards', g0: k2, life: 760, blocks: E.shatterBlocks(m.h, 'hit', 1, true, R(x0), GY, x0 - 20, GY - 30, k2 + 9, 1.1) });
    T.c.fx.push({ type: 'puff', g0: k2 + 40, x: x0 - 6, y: GY - 30, n: 9, r: 16, seed: k2, life: 520 });
    T.c.fx.push({ type: 'parts', g0: k2, x: x0 - 6, y: GY - 30, n: 16, seed: k2 + 1, spd: [40, 120], ang: [-2.2, -0.9], grav: -60, life: 700, cols: [M.VIO.l, M.VIO.b, M.VIO.w], size: 1 });
    M.coins(T, k2, x0 - 6, GY - 34, 6); M.eliteOrb(T, k2 + 80, x0 - 6, GY - 40);
    return M.fin(T, k2 + 1500, [r - 100, ct[0], ct[2], ct[2] + 300, g0 + 100, g1, g1 + 200, g2, c2[0], k2, k2 + 150, k2 + 700], g1 + 260);
  });
})();
