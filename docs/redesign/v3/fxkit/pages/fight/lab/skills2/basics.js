/* SKILLS 2, the six BASICS (COMMON to EPIC): one clear idea each, satisfying hits, readable at fight size.
   Numbers are in the fight's units (slice.js: fodder 60 HP, regular 220, elite 300; cards 120-170 power, 6-13 s; basic hit 66-86). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, pline = E.pline, disc = E.disc, swing2 = E.swing2, B = window.BEATS;
  var K = window.K2, T = K.T, hit = K.hit, kill = K.kill, fin = K.fin, OUT = K.OUT;
  function line(c, g, x0, y0, x1, y1, w, col, deep, life) { c.fx.push({ type: 'line', g0: g, x0: x0, y0: y0, x1: x1, y1: y1, w: w, col: col, deep: deep, life: life || 200 }); }

  /* ================================================================ 1. TRIPLE THRUST (common, weapon, single) */
  K.reg('thrust', { name: 'TRIPLE THRUST', rarity: 'common', slot: 'WEAPON', kind: 'SINGLE',
    see: 'Three fast stabs into the front enemy: 1, 2, 3. The numbers stack up and the third one knocks him back.',
    nums: { dmg: '160', hits: '3', rech: '6 s', reach: 'MELEE' } }, function () {
    var t = T({ name: 'TRIPLE THRUST', rarity: 'common', slot: 'WEAPON', trail: '#C8F4FF', crowd: [['m1_swinger', K.REG], ['m1_powder', K.FOD], ['m1_keg', K.REG]] }), c = t.c, f = t.f, X0 = 100;
    var B3 = [200, 420, 640], DM = [40, 50, 70], Y = [-34, -27, -31];
    t.pose(0, 120, { anim: 'crouch', tick: 3, x: HX - 2, sx: 1.06, sy: 0.94 });
    t.pose(120, 200, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, X0, eo((g - 120) / 70)), smear: 1, smearCol: '#C8F4FF' }; });
    c.fx.push({ type: 'dust', g0: 120, x: HX, y: GY, n: 5, dir: -1, seed: 4, life: 260 });
    B3.forEach(function (b, i) { var ct = b + 80, last = i === 2;
      t.pose(b, i < 2 ? B3[i + 1] : 1000, function (g) { return swing2(g, b, { kind: 'c', ant: 50, str: 30, lunge: [8, 10, 16][i], x: X0, trail: '#C8F4FF' }); });
      line(c, ct - 4, X0 + 14, GY + Y[i], X0 + (last ? 92 : 64), GY + Y[i] - 1, last ? 5 : 3, '#FFFFFF', '#5FD4FF', last ? 260 : 180);
      hit(t, f, ct, { dmg: DM[i], size: last ? 3 : 2, num: [-4 + i * 4, -i * 24], numLife: 1400 - i * 220, kb: last ? 18 : 4, stop: last ? 120 : 50, shake: last ? 6 : 2, star: last ? 16 : 9, col: last ? COL.gold : '#C8F4FF', sparks: last ? 14 : 6, ncol: COL.pale, nshade: last ? COL.gold : '#5FD4FF' });
      if (last) { c.fx.push({ type: 'ring', g0: ct, x: f.x - 6, y: GY + Y[i], r0: 4, r1: 26, th: 4, col: COL.gold, col2: COL.pale, life: 260 }); c.fx.push({ type: 'dust', g0: ct + 40, x: f.x + 10, y: GY, n: 7, dir: 1, seed: 9, life: 400 }); }
    });
    t.home(1000, 220, X0);
    return fin(t, 1500, [60, 160, 280, 300, 400, 510, 530, 640, 718, 720.5, 760, 820, 900, 1000, 1110, 1300], 880);
  });

  /* ================================================================ 2. GROG BOTTLE (common, crew: Sorrel the galley witch, single + dizzy) */
  K.reg('grog', { name: 'GROG BOTTLE', rarity: 'common', slot: 'CREW', kind: 'SINGLE + DIZZY',
    see: 'Sorrel lobs a green bottle over the captain. It smashes on the front enemy\'s head and he wobbles, seeing stars.',
    nums: { dmg: '90', hits: '1 + DIZZY', rech: '7 s', reach: 'LOB' } }, function () {
    var t = T({ name: 'GROG BOTTLE', rarity: 'common', slot: 'CREW', crowd: [['m1_brawler', K.REG], ['m1_flounder', K.FOD], ['m1_gunner', K.REG]] }), c = t.c, f = t.f, so = E.mateH('sorrel');
    var REL = 260, IMP = 620, SX = 54, bx0 = SX + 8, by0 = GY - 52, bx1 = f.x - 8, by1 = GY - 58;
    t.more.push(function (g) { var x = g < 160 ? lerp(18, SX, eo(g / 160)) : SX;
      if (g < 160) return { h: so, anim: 'walkin', tick: Math.floor(g / 45) & 3, x: x, trail: '#3FBF5F' };
      if (g < REL - 40) return { h: so, anim: 'crouch', tick: 3, x: x, sx: 1.06, sy: 0.94, trail: '#3FBF5F' };
      if (g < REL + 140) return { h: so, anim: 'flurry_a', tick: g < REL + 40 ? 0 : 1, x: x + 3, nw: 1, trail: '#3FBF5F', smear: g < REL + 30 ? 1 : 0, smearCol: '#9AF0A0' };
      if (g > IMP + 60) return { h: so, anim: 'victory', tick: Math.min(5, Math.floor((g - IMP - 60) / 60)), x: x, trail: '#3FBF5F' };
      return { h: so, anim: 'idle', tick: Math.floor(g / 100) % 8, x: x }; });
    t.paint('front', function (X, g) { if (g < REL || g >= IMP) return; var q = (g - REL) / (IMP - REL), x = lerp(bx0, bx1, q), y = lerp(by0, by1, q) - Math.sin(Math.PI * q) * 46;
      for (var i = 1; i <= 5; i++) { var q2 = Math.max(0, q - i * 0.04), xx = lerp(bx0, bx1, q2), yy = lerp(by0, by1, q2) - Math.sin(Math.PI * q2) * 46; X.fillStyle = i < 3 ? '#9AF0A0' : '#3FBF5F'; X.fillRect(R(xx) - 1, R(yy) - 1, i < 3 ? 3 : 2, i < 3 ? 3 : 2); }
      K.raster(X, K.bottleFn(2), x, y, g * 0.03, [-12, -8, 18, 8]); });
    hit(t, f, IMP, { dmg: 90, size: 3, kb: 5, stop: 100, shake: 4, star: 12, col: '#9AF0A0', sparks: 0, ncol: COL.pale, nshade: '#3FBF5F', num: [2, -10], numLife: 900 });
    c.fx.push({ type: 'parts', g0: IMP, x: bx1, y: by1, n: 24, seed: 31, spd: [100, 260], ang: [-3.0, -0.1], grav: 700, life: 520, cols: ['#FFFFFF', '#9AF0A0', '#3FBF5F', '#C8F4FF'], size: 2 });
    c.fx.push({ type: 'puff', g0: IMP, x: bx1, y: by1, n: 12, r: 22, seed: 5, life: 460, cols: ['#3FBF5F', '#9AF0A0'] });
    c.fx.push({ type: 'ring', g0: IMP, x: bx1, y: by1, r0: 3, r1: 26, th: 4, col: '#9AF0A0', col2: '#FFFFFF', life: 260 });
    c.fx.push({ type: 'dizzy', g0: IMP + 160, x: bx1 + 2, y: GY - 66, life: 1300 });
    f.pose = function (g) { if (g < IMP + 160) return null; var a = g - IMP - 160; if (a > 1300) return null; return { anim: a % 400 < 200 ? 'hit' : 'idle', tick: a % 400 < 200 ? 2 : 0, dx: R(Math.sin(a * 0.012) * 3), keep: 1 }; };
    t.paint('front', function (X, g) { if (g < IMP || g > IMP + 900) return; for (var i = 0; i < 4; i++) { var a = (g - IMP - i * 110), y = GY - 52 + a * 0.06; if (a < 0 || y > GY - 8) continue; X.fillStyle = '#3FBF5F'; X.fillRect(R(bx1 - 8 + i * 5), R(y), 1, 2); } });
    t.pose(0, 1e9, function (g) { return g > IMP + 80 && g < IMP + 700 ? { anim: 'victory', tick: Math.min(5, Math.floor((g - IMP - 80) / 70)), x: HX } : { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
    return fin(t, 2000, [80, 200, 300, 380, 460, 540, 600, 620.5, 680, 780, 900, 1050, 1200, 1400, 1600, 1850], 820);
  });

  /* ================================================================ 3. CHAIN SHOT (uncommon, weapon, line) */
  K.reg('chain', { name: 'CHAIN SHOT', rarity: 'uncommon', slot: 'WEAPON', kind: 'LINE',
    see: 'The captain whirls two cannonballs on a chain over his head and lets go. It spins along the deck and trips the whole line.',
    nums: { dmg: '120 EACH', hits: '1 PER ENEMY', rech: '9 s', reach: 'WHOLE LINE' } }, function () {
    var t = T({ name: 'CHAIN SHOT', rarity: 'uncommon', slot: 'WEAPON', trail: '#9AA6B8', crowd: [['m1_powder', K.FOD], ['m1_flounder', K.FOD], ['m1_brawler', K.REG]] }), c = t.c, fs = t.foes;
    var REL = 480, SP = 0.46, X0 = HX + 12, Y0 = GY - 15;   // art px per ms
    function cx(g) { return X0 + (g - REL) * SP; }
    t.pose(0, REL, function (g) { return { anim: 'victory', tick: 5, x: HX - 1 + (Math.floor(g / 60) & 1), nw: 1 }; });
    t.pose(REL, 900, function (g) { return { anim: 'flurry_c', tick: g < REL + 60 ? 0 : 1, x: HX + 6, nw: 1, smear: g < REL + 40 ? 1 : 0, smearCol: '#C8D0DC' }; });
    function balls(X, x, y, ang, r) { var dx = Math.cos(ang) * r, dy = Math.sin(ang) * r * 0.55;
      for (var i = 0; i <= 8; i++) { var q = i / 8, px = lerp(x - dx, x + dx, q), py = lerp(y - dy, y + dy, q); X.fillStyle = OUT; X.fillRect(R(px) - 2, R(py) - 2, 4, 4); X.fillStyle = i & 1 ? '#6A7488' : '#C8D0DC'; X.fillRect(R(px) - 1, R(py) - 1, 2, 2); }
      [[x - dx, y - dy], [x + dx, y + dy]].forEach(function (p) { X.fillStyle = OUT; disc(X, p[0], p[1], 6, 1); X.fillStyle = '#3A3E4E'; disc(X, p[0], p[1], 5, 1); X.fillStyle = '#6A7488'; disc(X, p[0] - 1, p[1] - 1, 3, 1); X.fillStyle = '#C8D0DC'; X.fillRect(R(p[0]) - 3, R(p[1]) - 3, 2, 2); }); }
    t.paint('front', function (X, g) {
      if (g < REL) { var u = g / REL, r = lerp(8, 15, u), a = g * (0.012 + 0.03 * u), hx = HX + 4, hy = GY - 66;
        X.fillStyle = '#C8D0DC'; E.ring(X, hx, hy, r, 1, 0.5, u > 0.5 ? 1 : 0.5); balls(X, hx, hy, a, r); return; }
      var x = cx(g); if (x > W + 20) return; var a2 = g * 0.06;
      for (var k = 1; k <= 3; k++) { X.fillStyle = k === 1 ? '#C8D0DC' : '#6A7488'; pline(X, x - 6 - k * 8, Y0 - 8 + k * 2, x - 2 - k * 8, Y0 - 8 + k * 2, 1); pline(X, x - 6 - k * 8, Y0 + 6 - k, x - 2 - k * 8, Y0 + 6 - k, 1); }
      balls(X, x, Y0, a2, 14); });
    fs.forEach(function (f, i) { var g = R(REL + (f.x - 6 - X0) / SP), last = i === 2;
      if (!last) kill(t, f, g, { dmg: 120, death: 'star', launch: [120 + i * 60, -560, 16], stop: 50, shake: 3, col: '#C8D0DC', star: 10 });
      else { hit(t, f, g, { dmg: 120, size: 3, kb: 6, stop: 90, shake: 5, star: 14, col: COL.gold, sparks: 10 });
        f.lift = function (gg) { var a = gg - g; return a < 0 || a > 300 ? 0 : -26 * Math.sin(Math.PI * a / 300); };
        f.pose = function (gg) { var a = gg - g; if (a < 0 || a > 520) return null; return a < 300 ? { anim: 'hurt_air', tick: a < 120 ? 0 : 2, keep: 1 } : { anim: 'hit', tick: 2, keep: 1 }; };
        c.fx.push({ type: 'dust', g0: g + 300, x: f.x - 4, y: GY, n: 8, dir: 1, seed: 7, life: 380 }); c.shakes.push({ g: g + 300, amp: 3, dur: 150, dir: 'x' }); }
      c.fx.push({ type: 'parts', g0: g, x: f.x - 6, y: Y0, n: 8, seed: 11 + i, spd: [90, 200], ang: [-2.6, -0.5], grav: 600, life: 360, cols: [COL.gold, COL.pale, '#C8D0DC'], size: 1, streak: 0.03 }); });
    t.home(1250, 200, HX + 6);
    return fin(t, 1650, [80, 200, 320, 440, 480.5, 520, 560, 600, 660, 700, 760, 820, 900, 1000, 1150, 1400], 700);
  });

  /* ================================================================ 4. TIDE SLAP (uncommon, fruit: the tide fruit, splash) */
  K.reg('slap', { name: 'TIDE SLAP', rarity: 'uncommon', slot: 'FRUIT', kind: 'SPLASH',
    see: 'A giant hand of sea water climbs over the rail behind the enemies, rears back, and slaps the whole row flat.',
    nums: { dmg: '130 EACH', hits: '1', rech: '10 s', reach: 'ALL 3' } }, function () {
    var t = T({ name: 'TIDE SLAP', rarity: 'uncommon', slot: 'FRUIT', trail: '#5FD4FF', crowd: [['m1_puffer', K.FOD], ['m1_hatch', K.REG], ['m1_gunner', K.REG]] }), c = t.c, fs = t.foes;
    var CH = 330, UP = 720, TOP = 900, IMP = 1010, WX = 206, SC = 1.7, BB = [-60, -138, 40, 16];
    t.pose(0, CH, function (g) { return { anim: 'palm', tick: Math.min(2, Math.floor(g / 110)), x: HX - 1 + (g > 180 && (Math.floor(g / 33) & 1) ? 1 : 0), nw: 1, trail: '#5FD4FF' }; });
    t.pose(CH, 1e9, function (g) { var a = g - CH; return a > 1000 ? { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX } : { anim: 'palm', tick: a < 60 ? 3 : a < 160 ? 4 : Math.min(7, 5 + Math.floor((a - 160) / 120)), x: HX, nw: 1, trail: '#5FD4FF', sx: a < 50 ? 1.12 : 1, sy: a < 50 ? 0.92 : 1 }; });
    c.fx.push({ type: 'gather', g0: 0, x: HX + 14, y: GY - 34, r: 22, n: 12, seed: 3, life: CH, cols: ['#C8F4FF', '#5FD4FF', '#2FA4C8'] });
    function wrist(g) { if (g < UP) return { x: WX, y: lerp(250, 112, eo((g - CH) / (UP - CH))), a: Math.sin(g * 0.02) * 0.04 };
      if (g < TOP) return { x: WX + 3 * eo((g - UP) / 180), y: 112, a: 0.22 * eo((g - UP) / (TOP - UP)) + (Math.floor(g / 40) & 1) * 0.02 };
      var q = clamp((g - TOP) / (IMP - TOP), 0, 1); return { x: lerp(WX + 3, 238, q), y: lerp(112, GY - 10, ei(q)), a: lerp(0.22, -1.5, ei(q)) }; }
    function foam(X, g, x) { var rr = E.rng(Math.floor(g / 50)); for (var i = 0; i < 16; i++) { X.fillStyle = i & 1 ? '#FFFFFF' : '#9FE8FF'; X.fillRect(R(x - 34 + rr() * 68), R(100 - rr() * 12), 2, 2); } }
    t.paint('back', function (X, g) { if (g < CH || g >= TOP) return; var w = wrist(g); X.save(); X.beginPath(); X.rect(0, 0, W, 102); X.clip(); K.raster(X, K.handFn(g, SC), w.x, w.y, w.a, BB); X.restore(); foam(X, g, WX); });
    t.paint('front', function (X, g) { if (g < TOP || g > IMP + 300) return; var w = wrist(g);
      if (g < IMP) { K.raster(X, K.handFn(g, SC), w.x, w.y, w.a, BB); return; }
      var a = g - IMP, lv = a / 300, fn0 = K.handFn(g, SC); K.raster(X, function (x, y) { var col = fn0(x, y); if (!col) return null; return K.hash(Math.floor(x / 4), Math.floor(y / 4)) < lv * 1.2 ? null : col; }, w.x, w.y + a * 0.03, w.a, BB, lv > 0.35); });
    fs.forEach(function (f, i) { var gi = IMP - (2 - i) * 24; if (i === 0) kill(t, f, gi, { dmg: 130, death: 'sink', stop: 170, shake: 9, star: 0, sparks: 1, col: '#9FE8FF', size: 2, num: [0, -4] });
      else hit(t, f, gi, { dmg: 130, size: 2, kb: 6 + i * 2, stop: 0, shake: 0, star: 0, sparks: 1, num: [4, -6 - i * 14], numLife: 900 });
      f.pose = f.pose || function (g) { var a = g - gi; if (a < 0 || a > 700) return null; return { anim: 'hit', tick: a < 260 ? 1 : 2, keep: 1 }; }; });
    c.fx.push({ type: 'parts', g0: IMP, x: 186, y: GY - 10, n: 40, seed: 21, spd: [110, 300], ang: [-3.0, -0.15], grav: 700, life: 640, cols: ['#FFFFFF', '#9FE8FF', '#2FA4C8', '#5FD4FF'], size: 2 });
    c.fx.push({ type: 'ring', g0: IMP, x: 176, y: GY, r0: 10, r1: 80, th: 4, sq: 0.22, col: '#9FE8FF', col2: '#FFFFFF', life: 420 });
    c.fx.push({ type: 'floor', g0: IMP, x: 176, y: GY + 3, r: 70, col: '#2FA4C8', life: 900, lv: 1 });
    t.bgAt(IMP, IMP + 120, 'k2deep');
    return fin(t, 2000, [100, 250, 400, 520, 640, 760, 860, 930, 960, 985, 1010.5, 1050, 1130, 1250, 1450, 1750], 1030);
  });

  /* ================================================================ 5. HAUL IN (rare, weapon: anchor and chain; pulls the line together, one cleave) */
  K.reg('haul', { name: 'HAUL IN', rarity: 'rare', slot: 'WEAPON', kind: 'PULL + CLEAVE',
    see: 'He throws an anchor past the last enemy, hauls the chain back and drags the whole line into a heap at his feet. One big swing.',
    nums: { dmg: '140 + 100', hits: '1', rech: '10 s', reach: 'WHOLE LINE' } }, function () {
    var t = T({ name: 'HAUL IN', rarity: 'rare', slot: 'WEAPON', trail: '#4AA0FF', crowd: [['m1_flounder', K.FOD], ['m1_keg', K.REG], ['m1_gunner', K.REG]] }), c = t.c, fs = t.foes;
    var THR = 220, LAND = 520, PULL = 700, END = 1040, SW = 1060, AX0 = 238, AX1 = 116;
    function ax(g) { if (g < LAND) { var q = clamp((g - THR) / (LAND - THR), 0, 1); return { x: lerp(HX + 10, AX0, q), y: lerp(GY - 44, GY - 8, q) - Math.sin(Math.PI * q) * 40, a: g * 0.025 }; }
      if (g < PULL) return { x: AX0, y: GY - 8, a: 0.15 };
      var u = clamp((g - PULL) / (END - PULL), 0, 1); return { x: lerp(AX0, AX1, eo(u * 0.9 + u * u * 0.1)), y: GY - 8, a: 0.15 - 0.9 * Math.min(1, u * 3) }; }
    function hand(g) { return { x: (g < PULL ? HX + 10 : lerp(HX + 10, HX + 2, clamp((g - PULL) / 120, 0, 1))), y: GY - 36 }; }
    t.pose(0, THR, function (g) { return { anim: 'crouch', tick: 3, x: HX - 3, nw: 1, sx: 1.06, sy: 0.94 }; });
    t.pose(THR, PULL, function (g) { return { anim: 'flurry_a', tick: g < THR + 60 ? 0 : 1, x: HX + 2, nw: 1, smear: g < THR + 40 ? 1 : 0, smearCol: '#9FD0FF' }; });
    t.pose(PULL, SW, function (g) { return { anim: 'crouch', tick: 0, x: HX - 8 + (Math.floor(g / 40) & 1), nw: 1, sx: 1.08, sy: 0.92 }; });
    t.pose(SW, 1500, function (g) { return swing2(g, SW, { kind: 'a', ant: 40, str: 30, lunge: 6, x: HX + 4, trail: '#4AA0FF' }); });
    t.paint('front', function (X, g) { if (g < THR || g > END + 60) return; var a = ax(g), h = hand(g), n = Math.max(2, Math.floor(Math.hypot(a.x - h.x, a.y - h.y) / 4)), sag = g < LAND ? 6 : g < PULL ? 10 : 1;
      if (g > END) { var q = (g - END) / 60; a = { x: lerp(a.x, h.x, q), y: lerp(a.y, h.y, q), a: a.a }; }
      for (var i = 0; i <= n; i++) { var q2 = i / n, x = lerp(h.x, a.x, q2), y = lerp(h.y, a.y - 12, q2) + Math.sin(Math.PI * q2) * sag; X.fillStyle = OUT; X.fillRect(R(x) - 2, R(y) - 1, 4, 3); X.fillStyle = i & 1 ? '#6A7488' : '#C8D0DC'; X.fillRect(R(x) - 1, R(y), i & 1 ? 2 : 1, 1); }
      K.raster(X, K.anchorFn(1.7), a.x, a.y - 10, a.a, [-24, -34, 24, 24]);
      if (g > PULL && g < END) { var rr = E.rng(Math.floor(g / 40)); for (var k = 0; k < 4; k++) { X.fillStyle = k & 1 ? COL.fire : COL.pale; X.fillRect(R(a.x + 8 + rr() * 10), R(GY - rr() * 5), 1, 1); } } });
    c.fx.push({ type: 'dust', g0: LAND, x: AX0, y: GY, n: 6, dir: 1, seed: 2, life: 320 }); c.shakes.push({ g: LAND, amp: 2, dur: 120, dir: 'x' });
    c.fx.push({ type: 'crack', g0: LAND, x: AX0, r: 16, n: 4, seed: 6, life: 900 });
    var PILE = [14, 22, 30];
    fs.forEach(function (f, i) { var bx = f.x;
      K.shiftFoe(f, function (g) { if (g < PULL) return null; var a = ax(Math.min(g, END)).x, nx = Math.min(bx, a + PILE[i]); return { x: nx - bx }; });
      f.pose = function (g) { if (g < PULL || g > SW + 120) return null; var a = ax(Math.min(g, END)).x; return a + PILE[i] < bx ? { anim: 'hurt_air', tick: (Math.floor(g / 90) + i) & 1 ? 0 : 2, keep: 1 } : null; };
      var ct = SW + 70; if (i === 0) kill(t, f, ct, { dmg: 140, death: 'star', launch: [220, -520, 14], stop: 130, shake: 7, big: 1, col: '#9FD0FF', num: [-26, -4] });
      else hit(t, f, ct + i * 40, { dmg: 100, size: 2, kb: 34 + i * 16, stop: i === 2 ? 60 : 0, shake: 4, star: 0, sparks: 6, num: [10 + i * 22, -2 - i * 6], numLife: 900 }); });
    c.fx.push({ type: 'arc', g0: SW + 66, x: HX + 30, y: GY - 34, r: 40, a0: -2.2, a1: 1.0, th: 9, life: 220, col: '#4AA0FF', edge: '#FFFFFF', deep: '#1E3E7A' });
    c.fx.push({ type: 'star', g0: SW + 70, x: 128, y: GY - 32, L: 18, col: '#9FD0FF', life: 160 });
    t.home(1420, 200, HX + 4);
    return fin(t, 1850, [100, 260, 380, 520.5, 620, 720, 800, 880, 960, 1040, 1100, 1130.5, 1180, 1260, 1400, 1700], 960);
  });

  /* ================================================================ 6. POWDER TRAIL (epic, crew: Oro the powder monk; delayed, travels the line) */
  K.reg('powder', { name: 'POWDER TRAIL', rarity: 'epic', slot: 'CREW', kind: 'DELAYED LINE',
    see: 'Oro runs under their feet pouring gunpowder and drops a keg at the end. The captain strikes a spark. You watch the fire run: boom, boom, BOOM.',
    nums: { dmg: '150 / 150 / 300', hits: '3 BLASTS', rech: '12 s', reach: 'WHOLE LINE' } }, function () {
    var t = T({ name: 'POWDER TRAIL', rarity: 'epic', slot: 'CREW', trail: COL.orange, crowd: [['m1_powder', K.FOD], ['m1_swinger', K.REG], ['m1_chief', K.ELI]] }), c = t.c, fs = t.foes, oro = E.mateH('oro');
    var RUN0 = 60, RUN1 = 520, KEG = 222, STRIKE = 700, S0 = HX + 18, LX = KEG - 8;
    function ox(g) { return lerp(40, W + 30, clamp((g - RUN0) / (RUN1 - RUN0), 0, 1)); }
    function sx(g) { var a = g - STRIKE; if (a < 0) return null; var x = S0 + 0.11 * a + 0.00032 * a * a; return Math.min(x, LX); }
    var TB = fs.slice(0, 2).map(function (f) { var target = f.x - 6, a = 0; while (S0 + 0.11 * a + 0.00032 * a * a < target) a++; return STRIKE + a; });
    var TK = (function () { var a = 0; while (S0 + 0.11 * a + 0.00032 * a * a < LX) a++; return STRIKE + a; })();
    t.more.push(function (g) { if (g < RUN0 || g > RUN1) return null; return { h: oro, anim: 'walkin', tick: Math.floor(g / 35) & 3, x: ox(g), sx: 1.06, sy: 0.96, trail: COL.orange }; });
    t.paint('back', function (X, g) { var end = Math.min(ox(g), LX), s = sx(g);
      if (g >= RUN0) for (var x = S0; x < end; x += 2) { if (s !== null && x < s) { X.fillStyle = (x + Math.floor(g / 60)) % 6 < 2 ? '#7A3018' : '#2A1A14'; X.fillRect(x, GY + 2, 2, 1); continue; } X.fillStyle = '#0E0A08'; X.fillRect(x, GY - 1, 2, 4); X.fillStyle = (x * 7) % 10 < 4 ? '#D8D0C0' : '#5A5048'; X.fillRect(x, GY - 1, 1, 1); }
    });
    t.paint('front', function (X, g) { if (ox(g) > KEG && g < TK) { X.fillStyle = OUT; X.fillRect(KEG - 7, GY - 15, 15, 16); X.fillStyle = '#6B4428'; X.fillRect(KEG - 6, GY - 14, 13, 14); X.fillStyle = '#8A5A34'; X.fillRect(KEG - 6, GY - 14, 3, 14); X.fillStyle = '#3A3E4E'; X.fillRect(KEG - 6, GY - 11, 13, 2); X.fillRect(KEG - 6, GY - 4, 13, 2); X.fillStyle = '#E8402C'; X.fillRect(KEG - 2, GY - 9, 5, 4); X.fillStyle = COL.pale; X.fillRect(KEG - 1, GY - 8, 1, 1); } });
    t.paint('front', function (X, g) { var s = sx(g); if (s === null || g > TK) return; var rr = E.rng(Math.floor(g / 33));
      X.fillStyle = COL.orange; disc(X, s, GY, 3, 1); X.fillStyle = COL.fire; disc(X, s, GY - 1, 2, 1); X.fillStyle = COL.white; X.fillRect(R(s), GY - 2, 1, 1);
      for (var i = 0; i < 5; i++) { X.fillStyle = i & 1 ? COL.fire : COL.pale; X.fillRect(R(s - 2 + rr() * 5), R(GY - 3 - rr() * 8), 1, 1); }
      fs.forEach(function (f, i) { var tb = i < 2 ? TB[i] : TK; if (g > tb - 220 && g < tb) { var x = R(f.x - 6), y = GY - 72 - (Math.floor(g / 60) & 1); X.fillStyle = OUT; X.fillRect(x - 3, y - 4, 7, 17); X.fillStyle = '#FF4A3C'; X.fillRect(x - 2, y - 3, 5, 10); X.fillRect(x - 2, y + 9, 5, 3); X.fillStyle = '#FFB0A0'; X.fillRect(x - 2, y - 3, 1, 10); } }); });
    fs.forEach(function (f, fi) { var tb0 = fi < 2 ? TB[fi] : TK; f.pose = function (g) { if (g > tb0 - 220 && g < tb0) return { anim: 'hit', tick: 1, dx: (Math.floor(g / 50) & 1) ? 1 : -1, keep: 1 }; return null; }; });
    t.pose(0, STRIKE - 120, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; });
    t.pose(STRIKE - 120, STRIKE + 300, function (g) { return { anim: 'downslash', tick: g < STRIKE - 40 ? 0 : g < STRIKE ? 2 : 3, x: HX + 4, trail: COL.orange }; });
    t.pose(STRIKE + 300, 1e9, function (g) { return g > TK + 100 ? { anim: 'victory', tick: Math.min(5, Math.floor((g - TK - 100) / 60)), x: HX } : { anim: 'crouch', tick: 0, x: HX + 2 }; });
    c.fx.push({ type: 'parts', g0: STRIKE, x: S0, y: GY - 1, n: 14, seed: 8, spd: [80, 200], ang: [-2.8, -0.6], grav: 600, life: 380, cols: [COL.fire, COL.pale, COL.orange], size: 1, streak: 0.03 });
    var FIRE = [COL.redD, COL.red, COL.orange, COL.fire];
    fs.slice(0, 2).forEach(function (f, i) { var tb = TB[i], x = f.x - 6;
      c.fx.push({ type: 'pillar', g0: tb, x: x, w: 11, h: 46, seed: 4 + i, life: 380, cols: FIRE });
      window.BEATS.boom(c, tb, x, GY - 20, { r: 26, n: 10, cols: [COL.fire, COL.orange] });
      if (i === 0) kill(t, f, tb, { dmg: 150, death: 'star', launch: [160, -560, 14], stop: 70, shake: 4, col: COL.fire });
      else hit(t, f, tb, { dmg: 150, size: 2, kb: 10, stop: 80, shake: 5, star: 10, col: COL.fire }); });
    var el = fs[2];
    c.fx.push({ type: 'pillar', g0: TK, x: KEG, w: 22, h: 96, seed: 19, life: 520, cols: FIRE });
    window.BEATS.boom(c, TK, KEG, GY - 26, { r: 54, n: 22, cols: [COL.fire, COL.red] });
    kill(t, el, TK, { dmg: 300, death: 'star', launch: [-60, -640, 12], stop: 200, shake: 10, big: 1, size: 4, col: COL.fire, ncol: COL.gold, nshade: COL.orange, num: [-20, -10], numLife: 1100 });
    c.flashes.push({ g0: TK, dur: 34, kind: 'invert', col: '#FFB03C' });
    t.bgAt(TK, TK + 260, 'ember');
    c.slow(TK + 1, 240, 0.4);
    var end = TK + 1000;
    return fin(t, end, [60, 200, 320, 440, 560, 700, STRIKE + 10, TB[0] - 100, TB[0] + 0.5, TB[1] - 60, TB[1] + 0.5, TB[1] + 120, TK - 30, TK + 0.5, TK + 200, TK + 600], TK + 240);
  });
})();
