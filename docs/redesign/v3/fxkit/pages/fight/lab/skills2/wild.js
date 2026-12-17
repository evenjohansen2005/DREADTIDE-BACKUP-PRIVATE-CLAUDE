/* SKILLS 2, the six OUT-OF-THE-BOX skills (LEGENDARY to MYTHICAL): one idea you get in a second, something huge next to something you know
   the size of, cause and effect you can follow, a payoff (docs/army/WHY-IT-WORKED.md). Numbers in the fight's units. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, pline = E.pline, disc = E.disc, swing2 = E.swing2, B = window.BEATS;
  var K = window.K2, T = K.T, hit = K.hit, kill = K.kill, fin = K.fin, OUT = K.OUT;
  function coin(X, x, y, a) { X.fillStyle = OUT; X.fillRect(R(x) - 2, R(y) - 2, 5, 5); X.fillStyle = COL.goldD; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = (Math.floor(a / 60) & 1) ? COL.gold : COL.pale; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); }
  function ringFx(c, g, x, y, r1, col, col2, life, sq) { c.fx.push({ type: 'ring', g0: g, x: x, y: y, r0: 4, r1: r1, th: 4, col: col, col2: col2, life: life || 320, sq: sq || 1 }); }

  /* ================================================================ 7. CANNONBALL CAPTAIN (legendary, crew: Brakka fires the deck cannon) */
  K.reg('cannon', { name: 'CANNONBALL CAPTAIN', rarity: 'legendary', slot: 'CREW', kind: 'LINE',
    see: 'The captain climbs into the deck cannon, Brakka lights it, and he is fired through the whole line like a bowling ball. STRIKE!',
    nums: { dmg: '300 EACH', hits: '1 PER ENEMY', rech: '18 s', reach: 'WHOLE LINE' } }, function () {
    var t = T({ name: 'CANNONBALL CAPTAIN', rarity: 'legendary', slot: 'CREW', trail: COL.gold, crowd: [['m1_keg', K.REG], ['m1_brawler', K.REG], ['m1_chief', K.ELI]] }), c = t.c, fs = t.foes, bk = E.mateH('brakka');
    var CX = 50, MOUTH = 86, IN = 300, LIT = 340, FIRE = 620, SP = 0.5, Y0 = GY - 24, BACK = 1300;
    function cx(g) { return MOUTH + (g - FIRE) * SP; }
    t.pose(0, IN, function (g) { if (g < 90) return { anim: 'crouch', tick: 3, x: HX, sx: 1.06, sy: 0.94 }; var p = B.hop(g, 90, IN - 90, HX, MOUTH - 6, 26); p.flip = true; if (g > IN - 60) p.clipY = [0, R(130 - (g - (IN - 60)) * 1.2)]; return p; });
    t.pose(IN, FIRE, { hide: 1, anim: 'idle', tick: 0, x: -99 });
    t.pose(FIRE, BACK, function (g) { var x = cx(g); if (x > W + 30) return { hide: 1, anim: 'idle', tick: 0, x: -99 }; return { anim: 'tumble', tick: Math.floor(g / 40) & 3, x: x, y: Y0 + 22, ghosts: 1, ghostCol: COL.goldD, trail: COL.gold }; });
    t.pose(BACK, 1e9, function (g) { var a = g - BACK; if (a < 260) return { anim: 'fall', tick: 0, x: HX, y: lerp(-30, GY, ei(a / 260)) }; if (a < 380) return B.land(g, BACK + 260, HX); return { anim: 'victory', tick: Math.min(5, Math.floor((a - 380) / 60)), x: HX }; });
    t.more.push(function (g) { if (g < LIT - 80) return { h: bk, anim: 'idle', tick: Math.floor(g / 100) % 8, x: 14 };
      if (g < FIRE + 100) return { h: bk, anim: 'cast', tick: Math.min(3, Math.floor((g - LIT + 80) / 80)), x: 14, nw: 1, trail: COL.orange };
      if (g > FIRE + 300) return { h: bk, anim: 'victory', tick: Math.min(5, Math.floor((g - FIRE - 300) / 70)), x: 14 };
      return { h: bk, anim: 'hit', tick: 2, x: 12 }; });
    t.paint('front', function (X, g) { var rec = g >= FIRE ? 9 * Math.max(0, 1 - (g - FIRE) / 260) : (g > LIT ? (Math.floor(g / 40) & 1) : 0), fl = g >= FIRE && g < FIRE + 90 ? 1 - (g - FIRE) / 90 : 0;
      K.cannon(X, CX, GY, rec, g > LIT && g < FIRE ? g - LIT : 0, fl);
      if (g >= FIRE && g < FIRE + 700) { var a = g - FIRE; for (var i = 0; i < 7; i++) { var q = a / 700, r = 4 + 10 * eo(q) + (i % 3) * 2; X.fillStyle = i & 1 ? COL.smokeL : COL.smoke; if (q < 0.8 || (i & 1)) disc(X, CX + 40 + i * 5 + a * 0.012 * i, GY - 26 - a * 0.02 * (i % 4) - (i % 2) * 4, r * (1 - q * 0.5), 1); } } });
    t.paint('back', function (X, g) { if (g < FIRE || g > FIRE + 600) return; var x = cx(g), y = Y0; if (x > W + 60) return; for (var k = 0; k < 9; k++) { var xx = x - 8 - k * 7; if (xx < MOUTH) break; var r = Math.max(1, 9 - k); X.fillStyle = k < 2 ? COL.pale : k < 5 ? COL.gold : COL.orange; disc(X, xx, y + (k & 1), r, 1); } });
    c.fx.push({ type: 'gather', g0: LIT, x: CX - 24, y: GY - 34, r: 10, n: 8, seed: 7, life: FIRE - LIT, cols: [COL.pale, COL.fire, COL.orange] });
    c.stop(FIRE, 80); c.shakes.push({ g: FIRE, amp: 7, dur: 300, dir: 'xy' });
    c.fx.push({ type: 'speed', g0: FIRE, x0: 0, x1: W, y0: GY - 50, y1: GY - 4, n: 14, seed: 5, life: 500, col: COL.pale });
    var LA = [[60, -760, 18], [220, -560, -15], [340, -700, 21]];
    fs.forEach(function (f, i) { var g = R(FIRE + (f.x - 6 - MOUTH) / SP), last = i === 2;
      kill(t, f, g, { dmg: 300, death: 'star', launch: LA[i], stop: last ? 130 : 60, shake: last ? 8 : 4, big: last, size: last ? 3 : 2, col: COL.gold, star: 16, num: [0, -6 - i * 6] }); });
    c.word(FIRE + (W - MOUTH) / SP - 40, 'STRIKE!', { x: 150, y: 50, size: 170, col: COL.gold, sh: '#7A4A08', dur: 900, tilt: -0.06 });
    return fin(t, 2050, [60, 200, 290, 400, 520, 600, 620.5, 680, 760, 840, 920, 1000, 1100, 1300, 1550, 1900], 980);
  });

  /* ================================================================ 8. GONE FISHING (legendary, weapon: the fishing rod; one target, landed on the others) */
  K.reg('fishing', { name: 'GONE FISHING', rarity: 'legendary', slot: 'WEAPON', kind: 'SINGLE + SLAM',
    see: 'He casts a fishing line, hooks the front enemy, yanks him off the deck into the sky, and lands him on his friends like a big catch.',
    nums: { dmg: '450 + 150', hits: '1 + SLAM', rech: '16 s', reach: 'FRONT' } }, function () {
    var t = T({ name: 'GONE FISHING', rarity: 'legendary', slot: 'WEAPON', trail: COL.gold, crowd: [['m1_chief', K.ELI], ['m1_swinger', K.REG], ['m1_puffer', K.FOD]] }), c = t.c, fs = t.foes, f = fs[0];
    var CAST = 240, HOOK = 520, YANK = 760, TOPT = 1000, SLAM = 1260, LX = 200, PK = -64;
    function hand(g) { return g < YANK ? { x: HX + 8, y: GY - 36 } : { x: HX + 2, y: GY - 34 }; }
    function tip(g) { var h = hand(g);
      if (g < CAST) return { x: h.x - 22, y: h.y - 38 };
      if (g < CAST + 80) { var q = (g - CAST) / 80, an = lerp(-2.05, -0.75, eo(q)); return { x: h.x + Math.cos(an) * 44, y: h.y + Math.sin(an) * 44 }; }
      if (g < YANK) return { x: h.x + 32, y: h.y - 30 };
      if (g < TOPT) { var b = Math.sin(clamp((g - YANK) / 150, 0, 1) * Math.PI / 2); return { x: h.x + lerp(32, 10, b), y: h.y - lerp(30, 42, b) }; }
      return { x: h.x + 8, y: h.y - 42 }; }
    var GO = f.x;
    K.shiftFoe(f, function (g) { if (g < YANK) return null; if (g < TOPT) { var q = (g - YANK) / (TOPT - YANK); return { x: lerp(0, (LX - GO) * 0.5, q), y: PK * eo(q) }; } if (g < SLAM) { var q2 = (g - TOPT) / (SLAM - TOPT); return { x: lerp((LX - GO) * 0.5, LX - GO, q2), y: lerp(PK, 0, q2 * q2) - Math.sin(Math.PI * q2) * 10 }; } return { x: LX - GO, y: 0 }; });
    f.pose = function (g) { if (g >= HOOK && g < YANK) return { anim: 'hit', tick: 1, keep: 1, dx: (Math.floor(g / 50) & 1) }; if (g >= YANK && g < SLAM) return { anim: 'tumble', tick: Math.floor(g / 60) & 3, keep: 1 }; return null; };
    function hookPt(g) { if (g < CAST + 40) return null; if (g < HOOK) { var q = (g - CAST - 40) / (HOOK - CAST - 40), tp = tip(g), hx = GO - 4, hy = GY - 54; return { x: lerp(tp.x, hx, q), y: lerp(tp.y, hy, q) - Math.sin(Math.PI * q) * 26 }; } var p = f.posAt(Math.min(g, SLAM - 1)); return { x: p.x - 4, y: p.y - 54 }; }
    t.pose(0, CAST, function (g) { return { anim: 'flurry_a', tick: 0, x: HX - 2, nw: 1, sx: 1.04, sy: 0.96 }; });
    t.pose(CAST, YANK, function (g) { return { anim: 'flurry_c', tick: g < CAST + 60 ? 0 : 1, x: HX + 2, nw: 1, smear: g < CAST + 40 ? 1 : 0, smearCol: COL.pale }; });
    t.pose(YANK, SLAM, function (g) { return { anim: 'crouch', tick: 0, x: HX - 6 + (Math.floor(g / 40) & 1), nw: 1, sx: 1.08, sy: 0.92 }; });
    t.pose(SLAM, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - SLAM) / 60)), x: HX }; });
    t.paint('front', function (X, g) { if (g > SLAM + 40) return; var h = hand(g), tp = tip(g), hk = hookPt(g), bend = g >= YANK && g < SLAM ? 7 : 0;
      function rodPt(q) { return { x: lerp(h.x, tp.x, q) + Math.sin(Math.PI * q) * bend * 0.8, y: lerp(h.y, tp.y, q) + Math.sin(Math.PI * q) * bend * 0.3 }; }
      for (var i = 0; i <= 22; i++) { var p0 = rodPt(i / 22), w = i < 8 ? 4 : 3; X.fillStyle = OUT; X.fillRect(R(p0.x) - 1, R(p0.y) - 1, w, w); }
      for (i = 0; i <= 22; i++) { var p1 = rodPt(i / 22); X.fillStyle = i < 7 ? '#6B4428' : (i % 5 === 0 ? '#C98A1C' : '#E8C070'); X.fillRect(R(p1.x), R(p1.y), i < 8 ? 2 : 1, i < 8 ? 2 : 1); }
      X.fillStyle = OUT; X.fillRect(R(h.x) + 1, R(h.y) - 4, 6, 6); X.fillStyle = '#9AA6B8'; X.fillRect(R(h.x) + 2, R(h.y) - 3, 4, 4); X.fillStyle = '#E8402C'; X.fillRect(R(h.x) + 3, R(h.y) - 2, 2, 2);
      X.fillStyle = COL.gold; X.fillRect(R(h.x) - 1, R(h.y) - 1, 3, 3);
      if (hk) { var taut = g >= HOOK, n = 16; n = Math.max(16, Math.floor(Math.hypot(hk.x - tp.x, hk.y - tp.y))); for (var j = 0; j <= n; j++) { var u = j / n, lx = lerp(tp.x, hk.x, u), ly = lerp(tp.y, hk.y, u) + (taut ? 0 : Math.sin(Math.PI * u) * 8); X.fillStyle = OUT; X.fillRect(R(lx), R(ly) + 1, 1, 1); X.fillStyle = taut && g < SLAM ? COL.white : '#E8E0D0'; X.fillRect(R(lx), R(ly), 1, 1); }
        X.fillStyle = OUT; X.fillRect(R(hk.x) - 2, R(hk.y) - 2, 5, 5); X.fillStyle = '#E8402C'; X.fillRect(R(hk.x) - 1, R(hk.y) - 1, 3, 2); X.fillStyle = COL.pale; X.fillRect(R(hk.x) - 1, R(hk.y) + 1, 3, 1); } });
    c.fx.push({ type: 'glint', g0: HOOK, x: GO - 4, y: GY - 54, s: 9, life: 180, col: COL.gold }); c.stop(HOOK, 90); c.shakes.push({ g: HOOK, amp: 2, dur: 100, dir: 'x' });
    c.word(HOOK + 10, 'HOOKED!', { x: 150, y: 34, size: 64, col: COL.pale, sh: '#1E3E7A', dur: 420 });
    c.fx.push({ type: 'speed', g0: YANK, x0: GO - 30, x1: GO + 20, y0: 0, y1: GY, n: 10, seed: 2, life: 300, col: COL.pale, dir: -1 });
    c.slow(TOPT - 80, 160, 0.3);
    c.fx.push({ type: 'vspeed', g0: TOPT + 60, x0: LX - 20, x1: LX + 20, n: 10, seed: 4, life: SLAM - TOPT - 60, col: COL.pale });
    kill(t, f, SLAM, { dmg: 450, size: 4, death: 'bounce', launch: [60, -220, 0], stop: 220, shake: 12, big: 1, col: COL.gold, ncol: COL.gold, nshade: COL.orange, num: [-6, -8], numLife: 1100 });
    fs.slice(1).forEach(function (o, i) { var gi = SLAM + 30 + i * 30; if (i === 1) kill(t, o, gi, { dmg: 150, death: 'star', launch: [260, -600, 14], stop: 0, shake: 0, num: [14, 6] }); else { hit(t, o, gi, { dmg: 150, size: 2, kb: 20, stop: 0, shake: 0, star: 0, num: [16, 4] }); o.lift = function (gg) { var a = gg - gi; return a < 0 || a > 320 ? 0 : -30 * Math.sin(Math.PI * a / 320); }; o.pose = function (gg) { var a = gg - gi; return a >= 0 && a < 320 ? { anim: 'hurt_air', tick: 2, keep: 1 } : null; }; } });
    B.boom(c, SLAM, LX - 6, GY - 10, { r: 60, n: 24, cols: [COL.gold, COL.pale] }); c.fx.push({ type: 'crack', g0: SLAM, x: LX - 6, r: 46, n: 7, seed: 3, life: 1200, glow: COL.gold });
    c.word(SLAM + 120, 'BIG CATCH!', { x: 128, y: 30, size: 96, col: COL.gold, sh: '#7A4A08', dur: 900 });
    return fin(t, 2350, [80, 240, 300, 400, 520.5, 600, 760, 840, 920, 980, 1060, 1160, 1260.5, 1380, 1600, 2100], 1400);
  });

  /* ================================================================ 9. THIRD BELL (legendary, ultimate: the bell grows each ring, then falls) */
  K.reg('bell', { name: 'THIRD BELL', rarity: 'legendary', slot: 'ULTIMATE', kind: 'DELAYED, ALL',
    see: 'He strikes the air three times. Each time the ship\'s bell above the enemies rings and grows. On the third it drops on all of them.',
    nums: { dmg: '600 EACH', hits: '3 + DROP', rech: '26 s', reach: 'ALL 3' } }, function () {
    var t = T({ name: 'THIRD BELL', rarity: 'legendary', slot: 'ULTIMATE', trail: COL.gold, crowd: [['m1_hatch', K.REG], ['m1_gunner', K.REG], ['m1_chief', K.ELI]] }), c = t.c, fs = t.foes;
    var D = [260, 720, 1180], SZ = [[9, 15], [19, 30], [56, 84]], CXB = 186, DROP = 1460, CLANG = 1640, LIFT = 2150, TOPS = [34, 18, -20];
    function bell(g) { var i = g < D[1] ? 0 : g < D[2] ? 1 : 2; if (g < D[0]) return null; var a = g - D[i], pop = a < 90 ? 1 + 0.25 * (1 - a / 90) : 1, w = R(SZ[i][0] * pop), h = R(SZ[i][1] * pop), top = TOPS[i], sw = Math.sin(a * 0.02) * 0.22 * Math.max(0, 1 - a / 500);
      if (g >= DROP) { sw = 0; if (g < CLANG) top = lerp(TOPS[2], GY - SZ[2][1], ei((g - DROP) / (CLANG - DROP))); else if (g < LIFT) top = GY - SZ[2][1]; else top = lerp(GY - SZ[2][1], -200, ei((g - LIFT) / 300)); }
      var jit = g >= CLANG && g < LIFT ? ((Math.floor(g / 30) & 1) ? 1 : -1) * Math.max(0, 2 - (g - CLANG) / 200) : 0; return { w: w, h: h, top: top, sw: sw, x: CXB + jit }; }
    t.paint('front', function (X, g) { var b = bell(g); if (!b || b.top < -260) return;
      for (var y = b.top - 2; y > -4; y -= 4) { X.fillStyle = OUT; X.fillRect(b.x - 1, R(y) - 3, 3, 4); X.fillStyle = (y / 4) & 1 ? '#6A7488' : '#9AA6B8'; X.fillRect(b.x, R(y) - 2, 1, 2); }
      K.raster(X, K.bellFn(b.w, b.h), b.x, b.top, b.sw, [-b.w - 3, -b.h * 0.2 - 3, b.w + 3, b.h + 3]); });
    t.paint('back', function (X, g) { var b = bell(g); if (!b || g >= CLANG) return; var r = b.w * (g >= DROP ? lerp(0.5, 1, (g - DROP) / (CLANG - DROP)) : 0.5); X.fillStyle = 'rgba(6,4,14,0.45)'; for (var dy = -2; dy <= 2; dy++) { var ww = R(r * Math.sqrt(1 - dy * dy / 6.25)); X.fillRect(b.x - ww, GY + 2 + dy, 2 * ww + 1, 1); } });
    D.forEach(function (d, i) { t.pose(d - 160, d + 300, function (g) { return swing2(g, d - 160, { kind: 'a', ant: 90, str: 40, lunge: 2, x: HX, trail: COL.gold }); });
      var b = { w: SZ[i][0], h: SZ[i][1] }, cy = TOPS[i] + b.h * 0.6;
      ringFx(c, d, CXB, cy, 20 + 22 * i, COL.gold, COL.pale, 380 + 80 * i, 0.7); ringFx(c, d + 90, CXB, cy, 14 + 18 * i, '#FFE2A8', null, 320, 0.7);
      c.shakes.push({ g: d, amp: 2 + 2 * i, dur: 220, dir: 'x' });
      c.word(d + 20, ['DONG', 'DONG!', 'DONG!!'][i], { x: 66, y: 30 + i * 4, size: 50 + i * 22, col: COL.gold, sh: '#7A4A08', dur: 380 });
      c.fx.push({ type: 'arc', g0: d - 120 + 90, x: HX + 6, y: GY - 34, r: 30, a0: -0.4, a1: -2.6, th: 6, life: 150, col: COL.gold, edge: COL.pale, deep: COL.goldD });
      if (i > 0) fs.forEach(function (f, j) { var a0 = d; f.pose = (function (prev) { return function (g) { if (g >= a0 && g < a0 + 260) return { anim: 'hit', tick: 1, keep: 1 }; return prev ? prev(g) : null; }; })(f.pose); }); });
    c.dim = function (g) { return g >= D[2] && g < CLANG ? 0.3 * clamp((g - D[2]) / 200, 0, 1) : 0; };
    t.pose(D[2] + 300, 1e9, function (g) { return g > CLANG ? { anim: 'victory', tick: Math.min(5, Math.floor((g - CLANG) / 60)), x: HX } : { anim: 'crouch', tick: 0, x: HX }; });
    c.stop(CLANG, 220); c.shakes.push({ g: CLANG, amp: 12, dur: 500, dir: 'xy' });
    ringFx(c, CLANG, CXB, GY - 40, 110, COL.gold, COL.pale, 520, 0.6); ringFx(c, CLANG + 120, CXB, GY - 40, 80, '#FFE2A8', null, 420, 0.6); ringFx(c, CLANG, CXB, GY, 120, COL.dust, null, 420, 0.2);
    c.fx.push({ type: 'debris', g0: CLANG, x: CXB, y: GY - 6, n: 26, seed: 8, spd: [140, 320], ang: [-3.0, -0.15], grav: 900, life: 700, cols: [COL.wood, COL.woodL, COL.dust, COL.gold], size: 2 });
    c.fx.push({ type: 'crack', g0: CLANG, x: CXB, r: 60, n: 8, seed: 5, life: 1400 });
    c.flashes.push({ g0: CLANG, dur: 34, kind: 'invert', col: '#FFD08A' });
    fs.forEach(function (f, i) { hit(t, f, CLANG + i * 60, { dmg: 600, size: 2, kb: 0, stop: 0, shake: 0, star: 0, sparks: 0, num: [0, 10 + (i & 1) * 16], numLife: 800, ncol: COL.gold, nshade: COL.orange }); K.hideFoe(f, CLANG, LIFT + 80);
      kill(t, f, LIFT + 80, { death: 'bounce', launch: [(i - 1) * 60, -160, 0], stop: 0, shake: 0, star: 0, sparks: 4 }); c.fx.push({ type: 'dizzy', g0: LIFT + 120, x: f.x - 6 + (i - 1) * 18, y: GY - 16, life: 520 }); });
    c.word(CLANG + 60, 'CLANG!', { x: 66, y: 40, size: 120, col: COL.gold, sh: '#7A4A08', dur: 800, tilt: 0.05 });
    return fin(t, 2850, [120, 270, 420, 730, 900, 1190, 1320, 1460, 1560, 1640.5, 1760, 1950, 2200, 2260, 2400, 2700], 1660);
  });

  /* ================================================================ 10. NARWHAL LANCE (mythical, fruit: the narwhal fruit; pierces the line, then the horn fires) */
  K.reg('narwhal', { name: 'NARWHAL LANCE', rarity: 'mythical', slot: 'FRUIT', kind: 'PIERCE + BEAM',
    see: 'A giant narwhal leaps out of the sea behind the captain and runs its horn through the whole line. Then the horn fires a beam.',
    nums: { dmg: '200 + 600 EACH', hits: '2 PER ENEMY', rech: '30 s', reach: 'WHOLE LINE' } }, function () {
    var t = T({ name: 'NARWHAL LANCE', rarity: 'mythical', slot: 'FRUIT', trail: '#5FD4FF', noShout: 1, crowd: [['m1_swinger', K.REG], ['m1_hatch', K.REG], ['m1_chief', K.ELI]] }), c = t.c, fs = t.foes;
    var CUT = 10, CH = 340, L0 = 380, L1 = 620, STOP = 620, GLOW = 900, BEAM = 1120, DIVE = 1500, SC = 1.25, HL = 78, END = 132;
    t.cut(CUT, 760, 'MYTHICAL FRUIT');
    function snout(g) { if (g < L0) return null; if (g < L1) { var q = (g - L0) / (L1 - L0); return { x: lerp(-30, END, eo(q)), y: lerp(150, GY - 34, eo(Math.min(1, q * 1.6))), a: lerp(-0.35, 0, eo(Math.min(1, q * 1.4))) }; }
      if (g < DIVE) return { x: END + (g > BEAM && g < BEAM + 200 ? -R(4 * (1 - (g - BEAM) / 200)) : 0), y: GY - 34, a: 0 };
      var q2 = (g - DIVE) / 400; return { x: END - 40 * q2, y: GY - 34 + 200 * ei(q2), a: 0.5 * q2 }; }
    var nf = function (g) { return K.narwhalFn(HL, g >= GLOW && g < BEAM + 300 ? ((g < BEAM && (Math.floor(g / 60) & 1)) || g >= BEAM ? 1 : 0) : 0); };
    function part(fn, horn) { return function (x, y) { x /= SC; y /= SC; if (horn ? x <= 0.5 : x > 0.5) return null; return fn(x, y); }; }
    t.paint('back', function (X, g) { var s = snout(g); if (!s) return; K.raster(X, part(nf(g), false), s.x, s.y, s.a, [-150, -26, 2, 26]); });
    t.paint('front', function (X, g) { var s = snout(g); if (!s) return; K.raster(X, part(nf(g), true), s.x, s.y, s.a, [0, -6, HL * SC + 4, 6]);
      if (g >= GLOW && g < BEAM) { var tipx = s.x + HL * SC, rr = E.rng(Math.floor(g / 40)); for (var i = 0; i < 8; i++) { var an = rr() * 6.28, d = 18 * (1 - ((g / 60 + i / 8) % 1)); X.fillStyle = i & 1 ? '#C8F4FF' : '#FFFFFF'; X.fillRect(R(tipx + Math.cos(an) * d), R(s.y + Math.sin(an) * d), 2, 2); } } });
    t.paint('back', function (X, g) { if (g < L0 - 120 || g > L0 + 60) return; var rr = E.rng(Math.floor(g / 50)); for (var i = 0; i < 14; i++) { X.fillStyle = i & 1 ? '#FFFFFF' : '#9FE8FF'; X.fillRect(R(rr() * 70), R(100 - rr() * 16), 2, 2); } });
    t.bgAt(CH, DIVE + 300, 'k2deep');
    var RIDE0 = L0 + 90, RIDE1 = L0 + 250, OFF = DIVE - 120;
    function back(g) { var sn = snout(Math.max(L0, g)); return { x: sn.x - 34 * SC, y: sn.y - 14 + (sn.a ? sn.a * 30 : 0) }; }
    t.pose(0, RIDE0, function (g) { return { anim: 'palm', tick: Math.min(2, Math.floor(g / 110)), x: HX, nw: 1, trail: '#5FD4FF' }; });
    t.pose(RIDE0, RIDE1, function (g) { var q = (g - RIDE0) / (RIDE1 - RIDE0), b = back(g); return { anim: q < 0.5 ? 'jump' : 'fall', tick: 0, x: lerp(HX, b.x, eo(q)), y: lerp(GY, b.y, eo(q)) - Math.sin(Math.PI * q) * 22, nw: 1 }; });
    t.pose(RIDE1, OFF, function (g) { var b = back(g), a = g - GLOW; return g < GLOW ? { anim: 'crouch', tick: 0, x: b.x, y: b.y, nw: 1 } : { anim: 'palm', tick: a < 60 ? 3 : a < 160 ? 4 : Math.min(7, 5 + Math.floor((a - 160) / 120)), x: b.x, y: b.y, nw: 1, trail: '#5FD4FF' }; });
    t.pose(OFF, 1e9, function (g) { var a = g - OFF; if (a < 260) { var b = back(OFF); return B.hop(g, OFF, 260, b.x, HX, 20, b.y, GY); } return { anim: 'victory', tick: Math.min(5, Math.floor((a - 260) / 60)), x: HX }; });
    c.fx.push({ type: 'gather', g0: CUT, x: HX + 14, y: GY - 34, r: 26, n: 14, seed: 6, life: CH - CUT, cols: ['#FFFFFF', '#5FD4FF', '#2FA4C8'] });
    fs.forEach(function (f, i) { var tx = f.x - 6, gp = L0; while (gp < L1 && snout(gp).x + HL * SC < tx) gp++;
      hit(t, f, gp, { dmg: 200, size: 2, kb: 0, stop: 40, shake: 3, star: 10, col: '#C8F4FF', num: [-6, -6 - i * 4], numLife: 520 });
      f.lift = function (g) { return g >= gp && g < BEAM ? -6 : 0; };
      f.pose = function (g) { return g >= gp && g < BEAM ? { anim: 'hurt_air', tick: (Math.floor(g / 120) + i) & 1 ? 0 : 2, keep: 1, dx: (Math.floor(g / 50) & 1) } : null; };
      kill(t, f, BEAM + i * 50, { dmg: 600, size: 2, death: 'star', launch: [200 + i * 80, -460 - i * 90, 14], stop: i === 2 ? 140 : 0, shake: i === 2 ? 10 : 0, star: 16, col: '#C8F4FF', ncol: COL.pale, nshade: '#5FD4FF', num: [0, -10 - (i & 1) * 16], numLife: 1000 }); });
    c.stop(STOP, 260);
    c.fx.push({ type: 'beam', g0: BEAM, x0: END + HL * SC - 6, x1: W + 20, y: GY - 35, th: 26, life: 520, cols: ['#1B4E8A', '#2FA4C8', '#5FD4FF', '#C8F4FF', '#FFFFFF'] });
    c.fx.push({ type: 'beam', g0: BEAM, x0: END, x1: END + HL * SC, y: GY - 35, th: 14, life: 520, cols: ['#2FA4C8', '#C8F4FF', '#FFFFFF'] });
    ringFx(c, BEAM, END + HL * SC, GY - 35, 40, '#C8F4FF', '#FFFFFF', 300);
    c.flashes.push({ g0: BEAM, dur: 34, kind: 'invert', col: '#5FD4FF' });
    return fin(t, 2400, [10.4, 200, 300, 400, 480, 560, 620.5, 700, 820, 960, 1060, 1120.5, 1200, 1360, 1600, 2000], 1180);
  });

  /* ================================================================ 11. MUTINY (mythical, ultimate: they fight each other for the gold) */
  K.reg('mutiny', { name: 'MUTINY', rarity: 'mythical', slot: 'ULTIMATE', kind: 'THEY HIT EACH OTHER',
    see: 'The captain throws a fistful of gold between the enemies. They turn on each other in a brawl cloud. When the dust clears, they are all down and the gold flies home.',
    nums: { dmg: '70-110 x9', hits: '9 (THEIR OWN)', rech: '28 s', reach: 'ALL 3' } }, function () {
    var t = T({ name: 'MUTINY', rarity: 'mythical', slot: 'ULTIMATE', trail: COL.gold, noShout: 1, crowd: [['m1_brawler', K.REG], ['m1_keg', K.REG], ['m1_chief', K.ELI]] }), c = t.c, fs = t.foes;
    var CUT = 10, TOSS = 200, LAND = 620, TURN = 700, LUNGE = 980, CLOUD = 1080, CLEAR = 2000, HOME = 2160;
    t.cut(CUT, 760, 'MYTHICAL ULTIMATE');
    var CN = [];
    for (var i = 0; i < 12; i++) CN.push({ x1: 150 + (i * 37) % 76, d: i * 12, up: 60 + (i * 13) % 30 });
    t.paint('front', function (X, g) { CN.forEach(function (q, k) { var a = g - TOSS - q.d; if (a < 0) return; var dur = LAND - TOSS, x, y;
        if (g < HOME) { var u = clamp(a / dur, 0, 1); x = lerp(HX + 6, q.x1, u); y = lerp(GY - 44, GY - 2, u) - Math.sin(Math.PI * u) * q.up; if (g > CLOUD && g < CLEAR) return; }
        else { var u2 = clamp((g - HOME - k * 25) / 380, 0, 1); if (u2 >= 1) return; x = lerp(q.x1, HX + 8, ei(u2)); y = lerp(GY - 2, GY - 40, ei(u2)) - Math.sin(Math.PI * u2) * 30; }
        coin(X, x, y, g + k * 30); }); });
    t.pose(0, TOSS, function (g) { return { anim: 'crouch', tick: 3, x: HX, nw: 1 }; });
    t.pose(TOSS, TOSS + 220, function (g) { return { anim: 'flurry_a', tick: g < TOSS + 60 ? 0 : 1, x: HX + 2, nw: 1 }; });
    t.pose(TOSS + 220, 1e9, function (g) { return g > CLEAR ? { anim: 'victory', tick: Math.min(5, Math.floor((g - CLEAR) / 70)), x: HX } : { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
    // the turn: the front man turns round to face the second; drawn by hand (the engine always draws enemies facing left)
    var f0 = fs[0]; K.hideFoe(f0, TURN, CLOUD);
    t.paint('back', function (X, g) { if (g < TURN || g >= CLOUD) return; var a = g - LUNGE, an = g < LUNGE ? 'idle' : 'flurry_c', tk = g < LUNGE ? Math.floor(g / 100) % 8 : 1; E.fig(X, f0.h, { anim: an, tick: tk, x: f0.x + (g >= LUNGE ? Math.min(8, a * 0.2) : 0), flip: false }); });
    fs.slice(1).forEach(function (f, j) { f.pose = function (g) { if (g >= LUNGE && g < CLOUD) return { anim: 'flurry_c', tick: 1, keep: 1, dx: -R(Math.min(8, (g - LUNGE) * 0.2)) }; return null; }; K.hideFoe(f, CLOUD, CLEAR); });
    K.hideFoe(f0, CLOUD, CLEAR);
    t.paint('front', function (X, g) { if (g < TURN || g >= LUNGE) return; fs.forEach(function (f, k) { var x = R(f.x - 6 + (k === 0 ? 2 : -2)), y = GY - 70 - (Math.floor(g / 80 + k) & 1); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var cx = x + d[0] * 3, cy = y + d[1] * 3; X.fillStyle = OUT; X.fillRect(cx - (d[0] < 0 ? 4 : 0) - 1, cy - 1, 6, 4); X.fillRect(cx - 1, cy - (d[1] < 0 ? 4 : 0) - 1, 4, 6); }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var cx = x + d[0] * 3, cy = y + d[1] * 3; X.fillStyle = '#FF3A3A'; X.fillRect(cx - (d[0] < 0 ? 4 : 0), cy, 4, 2); X.fillRect(cx, cy - (d[1] < 0 ? 4 : 0), 2, 4); }); });
      fs.forEach(function (f, k) { if (k === 2) return; var x = R(f.x + 12), y = GY - 60; if (Math.floor(g / 70) & 1) { X.fillStyle = COL.gold; X.fillRect(x, y, 2, 2); } }); });
    // the brawl cloud
    var CXC = 186, CYC = GY - 30;
    t.paint('front', function (X, g) { if (g < CLOUD || g > CLEAR + 260) return; var a = g - CLOUD, out = g > CLEAR ? (g - CLEAR) / 260 : 0, rr = E.rng(Math.floor(g / 70)), grow = Math.min(1, a / 120);
      for (var k = 0; k < 16; k++) { var an = k / 16 * 6.28 + Math.sin(g * 0.01 + k) * 0.2, d = (30 + (k % 3) * 8) * grow * (1 + out * 1.6), r = (12 + (k * 7) % 8) * grow * (1 - out); if (r < 1) continue; X.fillStyle = OUT; disc(X, CXC + Math.cos(an) * d * 0.9, CYC + Math.sin(an) * d * 0.55, r + 1, 1); }
      for (k = 0; k < 16; k++) { var an2 = k / 16 * 6.28 + Math.sin(g * 0.01 + k) * 0.2, d2 = (30 + (k % 3) * 8) * grow * (1 + out * 1.6), r2 = (12 + (k * 7) % 8) * grow * (1 - out); if (r2 < 1) continue; X.fillStyle = k % 3 === 0 ? '#E8D8B8' : k % 3 === 1 ? COL.dust : '#B8986C'; disc(X, CXC + Math.cos(an2) * d2 * 0.9, CYC + Math.sin(an2) * d2 * 0.55, r2, 1); }
      if (out === 0) { X.fillStyle = '#E8D8B8'; disc(X, CXC, CYC, 34 * grow, 1); X.fillStyle = '#F4E8CC'; disc(X, CXC - 8, CYC - 8, 16 * grow, 1);
        for (k = 0; k < 3; k++) { var pa = rr() * 6.28, px0 = CXC + Math.cos(pa) * 44, py0 = CYC + Math.sin(pa) * 26, kind = Math.floor(rr() * 3);
          if (kind === 0) { X.fillStyle = OUT; X.fillRect(R(px0) - 4, R(py0) - 4, 9, 8); X.fillStyle = '#E0A878'; X.fillRect(R(px0) - 3, R(py0) - 3, 7, 6); X.fillStyle = '#B07848'; X.fillRect(R(px0) - 3, R(py0) + 1, 7, 2); }
          else if (kind === 1) { X.fillStyle = OUT; X.fillRect(R(px0) - 5, R(py0) - 3, 11, 7); X.fillStyle = '#3A2A1A'; X.fillRect(R(px0) - 4, R(py0) - 2, 9, 5); X.fillStyle = '#6B4428'; X.fillRect(R(px0) - 4, R(py0) - 2, 9, 1); }
          else { X.fillStyle = OUT; pline(X, px0 - 9, py0 + 4, px0 + 9, py0 - 4, 3); X.fillStyle = '#D8E0EA'; pline(X, px0 - 8, py0 + 4, px0 + 8, py0 - 4, 1); } }
        if ((Math.floor(g / 110) % 2) === 0) { var sx = CXC + (rr() - 0.5) * 60, sy = CYC + (rr() - 0.5) * 30; X.fillStyle = OUT; disc(X, sx, sy, 8, 1); X.fillStyle = COL.gold; disc(X, sx, sy, 7, 1); X.fillStyle = COL.pale; disc(X, sx, sy, 3, 1); } } });
    var DM = [70, 110, 70, 70, 110, 70, 110, 70, 110];
    DM.forEach(function (d, k) { var g = CLOUD + 90 + k * 95, f = fs[(k * 2 + 1) % 3]; hit(t, f, g, { dmg: d, size: 2, kb: 0, stop: k === DM.length - 1 ? 120 : 30, shake: 3, star: 0, sparks: 0, num: [((k * 17) % 30) - 15, -((k * 11) % 16)], numLife: 520 }); });
    c.shakes.push({ g: CLOUD, amp: 2, dur: CLEAR - CLOUD, dir: 'xy' });
    fs.forEach(function (f, k) { kill(t, f, CLEAR, { death: 'bounce', launch: [(k - 1) * 120, -260, 0], stop: k === 2 ? 160 : 0, shake: k === 2 ? 8 : 0, star: 0, sparks: 3 }); c.fx.push({ type: 'dizzy', g0: CLEAR + 300, x: f.x - 6 + (k - 1) * 30, y: GY - 14, life: 600 }); });
    c.word(CLEAR + 40, 'MUTINY!', { x: 170, y: 32, size: 110, col: '#FF2E63', sh: '#5A0A18', dur: 1000, tilt: -0.05 });
    return fin(t, 3050, [10.4, 220, 380, 560, 740, 900, 1000, 1100, 1300, 1550, 1800, 2000.5, 2120, 2300, 2500, 2900], 1560);
  });

  /* ================================================================ 12. KING'S RANSOM (mythical, fruit: the gold fruit; every coin makes the blade bigger) */
  K.reg('ransom', { name: 'KING\'S RANSOM', rarity: 'mythical', slot: 'FRUIT', kind: 'STACKING',
    see: 'Every enemy he cuts bursts into coins, and the coins fly into his blade. The blade grows with each one until it is bigger than the ship. One last swing.',
    nums: { dmg: '+25 PER COIN', hits: '3', rech: '30 s', reach: 'FRONT' } }, function () {
    var t = T({ name: 'KING\'S RANSOM', rarity: 'mythical', slot: 'FRUIT', trail: COL.gold, noShout: 1, crowd: [['m1_powder', K.FOD], ['m1_puffer', K.FOD], ['m1_chief', K.ELI]] }), c = t.c, fs = t.foes;
    var CUT = 10, C1 = 220, C2 = 600, SUCK = 820, UP = 1050, SWING = 1500, HITG = 1580, FS = [];
    t.cut(CUT, 760, 'MYTHICAL FRUIT');
    // coin streams: from each kill (and then from the big one's pockets) into the blade's tip
    function stream(g0, x0, y0, n, gap, spread) { for (var i = 0; i < n; i++) FS.push({ g: g0 + i * gap, x: x0 + ((i * 37) % 11 - 5) * spread, y: y0 - ((i * 13) % 9) * spread, dur: 260 }); }
    stream(C1 + 80, fs[0].x - 6, GY - 30, 8, 22, 1.2); stream(C2 + 80, fs[1].x - 6, GY - 30, 12, 18, 1.4); stream(SUCK, fs[2].x - 6, GY - 40, 20, 18, 1.6);
    function coins(g) { var n = 0; FS.forEach(function (q) { if (g >= q.g + q.dur) n++; }); return n; }
    function L(g) { return g >= HITG + 260 ? Math.max(0, 14 + coins(g) * 6 - (g - HITG - 260) * 0.6) : 14 + coins(g) * 6; }
    c.count = function (g) { var n = coins(g); return { n: n, bump: FS.some(function (q) { return g >= q.g + q.dur && g < q.g + q.dur + 40; }) }; };
    function heroX(g) { if (g < C1 - 100) return HX; if (g < C2 - 100) return HX + 8; if (g < UP) return HX + 34; return HX + 10; }
    // hero poses (no weapon: the blade is drawn by hand so it can grow)
    t.pose(0, C1 - 100, function (g) { return { anim: 'crouch', tick: 3, x: HX, nw: 1 }; });
    t.pose(C1 - 100, C1 + 200, function (g) { var p = swing2(g, C1 - 100, { kind: 'b', ant: 60, str: 40, lunge: 8, x: HX + 8, trail: COL.gold }); p.nw = 1; return p; });
    t.pose(C1 + 200, C2 - 100, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX + 8, HX + 34, eo((g - C1 - 200) / 180)), nw: 1, smear: 1, smearCol: COL.gold }; });
    t.pose(C2 - 100, UP, function (g) { var p = swing2(g, C2 - 100, { kind: 'a', ant: 60, str: 40, lunge: 6, x: HX + 34, trail: COL.gold }); p.nw = 1; if (g > C2 + 150) p = { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX + 34, nw: 1 }; return p; });
    t.pose(UP, SWING, function (g) { var p = B.hop(g, UP, 180, HX + 34, HX + 10, 10); p.nw = 1; if (g >= UP + 180) p = { anim: 'victory', tick: 5, x: HX + 10, nw: 1 }; return p; });
    t.pose(SWING, 1e9, function (g) { if (g < HITG + 400) return { anim: 'downslash', tick: g < HITG ? 2 : 3, x: HX + 10, nw: 1 }; return { anim: 'victory', tick: Math.min(5, Math.floor((g - HITG - 400) / 70)), x: HX + 10 }; });
    function grip(g) { var x = heroX(g);
      if (g < SWING) { if (g >= UP + 180) return { x: x + 6, y: GY - 60, a: -Math.PI / 2 - 0.12 };
        var base = { x: x + 10, y: GY - 34, a: -0.5 }; if (g >= C1 - 40 && g < C1 + 120) base.a = lerp(-1.6, 0.5, eo((g - C1 + 40) / 80)); if (g >= C2 - 40 && g < C2 + 120) base.a = lerp(0.6, -1.4, eo((g - C2 + 40) / 80)); return base; }
      var q = clamp((g - SWING) / (HITG - SWING), 0, 1); return { x: x + 10, y: lerp(GY - 60, GY - 40, q), a: lerp(-Math.PI / 2 - 0.12, 0.08, ei(q)) }; }
    t.paint('front', function (X, g) { if (g < CUT) return; var gp = grip(g), len = L(g), bw = Math.min(14, 2 + len / 14), hot = FS.some(function (q) { return g >= q.g + q.dur && g < q.g + q.dur + 50; });
      if (len > 1) K.raster(X, K.bladeFn(len, bw, hot), gp.x, gp.y, gp.a, [-10, -bw - 5, len + 2, bw + 5]);
      FS.forEach(function (q, k) { var a = g - q.g; if (a < 0 || a >= q.dur) return; var u = a / q.dur, tl = Math.max(10, len * 0.7), tx = gp.x + Math.cos(gp.a) * tl, ty = gp.y + Math.sin(gp.a) * tl; coin(X, lerp(q.x, tx, ei(u)), lerp(q.y, ty, ei(u)) - Math.sin(Math.PI * u) * 24, g + k * 20); }); });
    kill(t, fs[0], C1, { dmg: 60, death: 'pop', stop: 70, shake: 3, col: COL.gold });
    kill(t, fs[1], C2, { dmg: 60, death: 'pop', stop: 70, shake: 4, col: COL.gold });
    fs[2].pose = function (g) { if (g >= SUCK && g < HITG) return { anim: 'hit', tick: 1, keep: 1, dx: (Math.floor(g / 40) & 1) ? 1 : -1 }; return null; };
    t.bgAt(UP, HITG + 700, 'k2gold');
    c.slow(SWING - 60, 120, 0.35);
    c.fx.push({ type: 'gather', g0: UP + 180, x: HX + 16, y: 20, r: 40, n: 16, seed: 9, life: SWING - UP - 180, cols: [COL.pale, COL.gold, COL.goldD] });
    kill(t, fs[2], HITG, { dmg: 1000, size: 4, death: 'shatter', stop: 240, shake: 14, big: 1, col: COL.gold, ncol: COL.gold, nshade: COL.orange, count: 500, countFrom: 0, num: [-40, -4], numLife: 1300 });
    c.flashes.push({ g0: HITG, dur: 34, kind: 'invert', col: '#FFD08A' });
    c.fx.push({ type: 'arc', g0: HITG - 40, x: HX + 20, y: GY - 20, r: 70, a0: -1.7, a1: 0.25, th: 12, life: 320, col: COL.gold, edge: COL.pale, deep: COL.goldD });
    c.fx.push({ type: 'parts', g0: HITG, x: fs[2].x - 6, y: GY - 20, n: 40, seed: 12, spd: [140, 340], ang: [-3.0, -0.15], grav: 800, life: 800, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
    ringFx(c, HITG, fs[2].x - 6, GY - 30, 90, COL.gold, COL.pale, 500);
    c.fx.push({ type: 'crack', g0: HITG, x: fs[2].x - 6, r: 50, n: 8, seed: 3, life: 1300, glow: COL.gold });
    return fin(t, 2700, [10.4, 160, 260, 400, 560, 640, 760, 900, 1040, 1250, 1450, 1540, 1580.5, 1700, 2000, 2500], 1420);
  });
})();
