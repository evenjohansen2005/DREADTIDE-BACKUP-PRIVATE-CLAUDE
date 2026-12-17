/* M5 CREW AS HELPERS: SECOND JOBS and THE WHOLE CREW. Ideas beyond the eight listed jobs, each a different MECHANISM (steal, relay, witness, tilt the world,
   save a falling drop, call the sea, blast a lock, shake a foe down, an arrival, a night of work in two seconds). */
(function () {
  'use strict';
  var E = DJ, B = window.M5B, M = window.M5, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, px = E.px, RY = M.RY;
  function lay(T, layer, g0, g1, fn) { T.paint(function (X, g, t, L) { if (L === layer && g >= g0 && g < g1) fn(X, g, g - g0); }); }
  function cheer(x, g, g0, flip) { var a = g - g0; return { anim: 'victory', tick: Math.min(5, Math.floor(a / 70)), x: x, flip: flip }; }

  /* ================================================================ 9. QUILL: pickpocket (a steal bonus on the hero's launch) */
  M.reg('quill_pick', { name: 'PICKPOCKET', cat: 'more', rarity: 'rare', mate: 'QUILL . QUARTERMASTER', idea: 'A STEAL ON THE KILL: the launched foe\'s purse snaps off his belt; Quill sprints out low, slides under it, catches it, and shakes it out over his head: a bonus nobody ordered.',
    weak: 'the purse is 5 px; the slide is the dash pose, not a real slide', port: 'easy: purse sprite on an arc; Quill on a path' }, function () {
    var T = B.show({ name: 'quill_pick', reel: 'stand', victAfter: 300, dur: 3300, kill: { launch: [230, -330, 9] } }), c = T.c, k = T.kill, QX = 214, CATCHX = 176, CATCH = k + 430;
    function purse(g) { if (g < k) return null; if (g < CATCH) { var s = (g - k) / 1000; return [FX - 2 + 70 * s, GY - 30 - 150 * s + 560 * s * s]; } return null; }
    function qu(g) { var a = g - k; if (a < 120) return M.idleAt(QX, g, true); if (a < 380) return { anim: 'dash', tick: 0, x: lerp(QX, CATCHX + 4, eo((a - 120) / 260)), flip: true, sx: 1.1, sy: 0.9 };
      if (a < 520) return { anim: 'crouch', tick: 3, x: CATCHX + 4, flip: true }; if (a < 1100) return { anim: 'victory', tick: a < 600 ? 2 : 2 + (Math.floor((a - 600) / 80) & 1), x: CATCHX + 4, flip: true };
      if (a < 1400) return { anim: 'walkin', tick: Math.floor(g / 70) & 3, x: lerp(CATCHX + 4, QX, (a - 1100) / 300) }; return M.idleAt(QX, g, true); }
    M.rail(T, [['quill', QX, true]], function (id, g) { var a = g - k; return a >= 120 && a < 1400 ? null : qu(g); });
    M.front(T, 'quill', function (g) { var a = g - k; return a >= 120 && a < 1400 ? qu(g) : null; });
    function pdraw(X, x, y) { x = R(x); y = R(y); X.fillStyle = COL.ink; X.fillRect(x - 4, y - 4, 9, 8); X.fillStyle = '#8A3A2A'; X.fillRect(x - 3, y - 3, 7, 6); X.fillStyle = '#B85A3A'; X.fillRect(x - 3, y - 3, 7, 1); X.fillStyle = COL.gold; X.fillRect(x - 1, y - 5, 3, 2); X.fillRect(x, y, 1, 1); }
    lay(T, 'front', k, CATCH, function (X, g) { var p = purse(g); pdraw(X, p[0], p[1]); if (g - k < 120) { X.fillStyle = COL.pale; X.fillRect(R(p[0]) + 5, R(p[1]) - 2, 3, 1); } });
    lay(T, 'front', CATCH, k + 1100, function (X, g) { var a = M.manc('quill', qu(g)); pdraw(X, a.off[0], a.off[1] - 4); });
    c.stop(CATCH, 90); c.fx.push({ type: 'star', g0: CATCH, x: CATCHX, y: RY - 18, L: 10, col: COL.gold, life: 120 });
    c.fx.push({ type: 'dust', g0: k + 380, x: CATCHX + 8, y: RY, n: 6, dir: 1, seed: 4, life: 300 });
    [0, 1, 2].forEach(function (i) { c.fx.push({ type: 'parts', g0: k + 640 + i * 160, x: CATCHX + 2, y: RY - 34, n: 5, seed: 30 + i, spd: [60, 140], ang: [-2.6, -0.5], grav: 500, life: 400, cols: [COL.gold, COL.goldD, COL.pale], size: 2 }); });
    B.coinsTo(c, k + 700, CATCHX, RY - 34, 9, { gap: 40 });
    c.word(k + 700, 'STOLEN!', { x: 186, y: 34, col: COL.gold, sh: '#3A4A20', size: 75, dur: 650 });
    M.plate(T, 'quill', k + 140, 1000, function (g) { return M.manc('quill', qu(g)).head; });
    return T.done([k - 100, k + 60, k + 200, k + 320, CATCH + 10, k + 600, k + 800, k + 1200, k + 1600], k + 340);
  });

  /* ================================================================ 10. ALL HANDS RELAY: the crew as a conveyor at the rail */
  M.reg('crew_relay', { name: 'ALL HANDS RELAY', cat: 'crew', rarity: 'epic', mate: 'FOUR MATES', idea: 'THE CREW IS A CONVEYOR: the drop is tossed hand to hand along four mates at the rail (each catch a bounce and a spark), the last one slams it into the chest. More crew = a longer, richer chain.',
    weak: 'four half-size mates in 75 px read as a row, not as four people at phone size', port: 'easy: one orb on four hop arcs; mates swap to the cast pose on the catch' }, function () {
    var T = B.show({ name: 'crew_relay', reel: 'stand', victAfter: 300, dur: 3900 }), c = T.c, k = T.kill, LINE = [['sorrel', 158], ['tide', 177], ['oro', 197], ['brakka', 216]], CHX = 236, T0 = k + 160, HOP = 210;
    var pts = [[FX - 2, GY - 32]].concat(LINE.map(function (m) { return [m[1], RY - 33]; })), hops = pts.length;
    function orbAt(g) { var i = Math.floor((g - T0) / HOP); if (i < 0) return null; if (i >= hops) return null; var a = pts[i], b = i < hops - 1 ? pts[i + 1] : [CHX, RY - 10]; return M.arcAt(g, T0 + i * HOP, HOP, a[0], a[1], b[0], b[1], i === 0 ? 26 : 14); }
    M.rail(T, LINE.map(function (m) { return [m[0], m[1], true]; }), function (id, g, b) { var i = LINE.map(function (m) { return m[0]; }).indexOf(id), tc = T0 + (i + 1) * HOP;
      if (g >= tc - 50 && g < tc + 120) return { anim: 'cast', tick: 3, x: b.x, flip: true, y: RY - (g < tc + 40 ? 2 : 0) }; if (g > T0 + hops * HOP + 100 && g < T0 + hops * HOP + 700) return cheer(b.x, g, T0 + hops * HOP + 100 + i * 60, true); return b; });
    lay(T, 'back', 0, 99999, function (X, g) { var open = g > T0 + hops * HOP + 300; M.chest(X, CHX, RY + 1, open, open ? 'epic' : null); });
    lay(T, 'front', T0, T0 + hops * HOP, function (X, g) { var p = orbAt(g); if (p) M.orb(X, p[0], p[1], 'epic', g, { r: 4 }); });
    pts.slice(1).forEach(function (p, i) { var tc = T0 + (i + 1) * HOP; c.fx.push({ type: 'star', g0: tc, x: p[0], y: p[1], L: 6 + i * 2, col: M.RARC.epic, life: 110 }); c.fx.push({ type: 'parts', g0: tc, x: p[0], y: p[1], n: 3 + i, seed: tc, spd: [40, 110], ang: [-2.8, -0.3], grav: 300, life: 300, cols: [COL.gold, COL.pale], size: 1 }); });
    var SLAM = T0 + hops * HOP; c.stop(SLAM, 100); c.shakes.push({ g: SLAM, amp: 2, dur: 120, dir: 'x' });
    c.fx.push({ type: 'ring', g0: SLAM, x: CHX, y: RY - 8, r0: 4, r1: 24, th: 3, col: M.RARC.epic, col2: COL.pale, life: 300 });
    lay(T, 'back', SLAM + 300, SLAM + 1000, function (X, g, a) { M.column(X, CHX, 'epic', a, 700, 6); });
    B.coinsTo(c, SLAM + 450, CHX, RY - 14, 10, { gap: 35 });
    c.word(SLAM + 60, 'x4 HANDS', { x: 196, y: 34, col: COL.gold, sh: COL.redD, size: 67, dur: 650 });
    return T.done([k - 80, T0 + 100, T0 + HOP + 60, T0 + 2 * HOP + 60, T0 + 3 * HOP + 60, T0 + 4 * HOP + 100, SLAM + 10, SLAM + 360, SLAM + 800, SLAM + 1200], T0 + 2 * HOP + 100);
  });

  /* ================================================================ 11. RAIL WAVE: eight witnesses (a rare kill makes the whole crew react) */
  M.reg('crew_wave', { name: 'RAIL WAVE', cat: 'crew', rarity: 'legendary', mate: 'ALL EIGHT', idea: 'WITNESSES TURN A KILL INTO STATUS: on a rare kill the whole crew along the rail does a wave left to right, the lanterns swing in turn, a gold ripple runs down the rail; then each mate settles into his own idle.',
    weak: 'mates behind the hero and foe are half hidden; the wave is clear only in motion', port: 'easy: eight sprites, a jump offset per mate on a delay; lanterns rotate' }, function () {
    var T = B.show({ name: 'crew_wave', reel: 'stand', victAfter: 300, dur: 3100, kill: { dmg: 250, size: 4, plate: 'burst', shake: 6, stop: 170, death: 'shatter' } }), c = T.c, k = T.kill;
    window.BEATS.deathFx(c, T.f, k, 'shatter', {});
    var ROW = [['wren', 26], ['hale', 46], ['sorrel', 70], ['pim', 114], ['quill', 160], ['tide', 186], ['oro', 210], ['brakka', 236]], W0 = k + 220, STEP = 70;
    function wave(i, g) { var a = g - W0 - i * STEP; return a > 0 && a < 260 ? Math.sin(Math.PI * a / 260) : 0; }
    M.rail(T, ROW.map(function (m, i) { return [m[0], m[1], i > 3]; }), function (id, g, b) { var i = ROW.map(function (m) { return m[0]; }).indexOf(id), w = wave(i, g);
      if (w > 0) return { anim: 'victory', tick: 2, x: b.x, y: RY - R(w * 9), flip: b.flip, ground: RY }; if (g > W0 + i * STEP + 260 && g < W0 + 1400) return cheer(b.x, g, W0 + i * STEP + 260, b.flip); return b; });
    c.sway = function (g, i) { var x = M5B.LX[i], a = g - W0 - (x / 32) * STEP; return a > 0 && a < 600 ? 4 * Math.sin(a / 70) * (1 - a / 600) : 0; };
    lay(T, 'back', W0, W0 + 8 * STEP + 300, function (X, g, a) { var x = R(a / (8 * STEP) * 260) - 6; X.fillStyle = COL.gold; X.fillRect(x, 100, 18, 2); X.fillStyle = COL.pale; X.fillRect(x + 6, 100, 8, 1); });
    for (var i = 0; i < 8; i++) c.fx.push({ type: 'parts', g0: W0 + i * STEP + 120, x: ROW[i][1], y: RY - 34, n: 4, seed: 70 + i, spd: [50, 120], ang: [-2.6, -0.5], grav: 260, life: 520, cols: [COL.gold, '#FF5A8A', '#5FC8FF', COL.pale], size: 1 });
    c.word(W0 + 80, 'WHAT A HIT!', { x: 128, y: 26, col: COL.gold, sh: COL.redD, size: 78, dur: 900 });
    B.coinsTo(c, k + 300, FX, GY - 26, 10, { gap: 30 });
    return T.done([k - 100, k + 20, W0 + 60, W0 + 2 * STEP + 120, W0 + 4 * STEP + 120, W0 + 6 * STEP + 120, W0 + 9 * STEP, W0 + 1300], W0 + 3 * STEP + 120);
  });
  var M5B = window.M5B;

  /* ================================================================ 12. WREN: the tide-reader's tilt (the ship rolls and the loot slides to her) */
  M.reg('wren_tilt', { name: 'ROLL THE DECK', cat: 'more', rarity: 'epic', mate: 'WREN . NAVIGATOR', idea: 'TILT THE WORLD TO COLLECT: the kill scatters coins on the planks; Wren plants her tide-staff, the whole ship rolls, the coins slide and tumble down the deck into her bucket at the rail; the ship rights itself.',
    weak: 'rotating the whole frame is a big move for a common job; the bucket is small', port: 'medium: rotate the world frame (one ViewportFrame-like container or every layer rotated about one point); coins on a path' }, function () {
    var T = B.show({ name: 'wren_tilt', reel: 'stand', victAfter: 300, dur: 3600 }), c = T.c, k = T.kill, WX = 222, BKX = 238, PLANT = k + 600, TILT0 = PLANT + 120, TILT1 = TILT0 + 900, CO = [];
    for (var i = 0; i < 9; i++) CO.push({ x0: FX - 6 + (i - 4) * 9, land: k + 120 + i * 30, d: 0.6 + (i % 3) * 0.2 });
    function tilt(g) { if (g < TILT0) return 0; if (g < TILT0 + 220) return eo((g - TILT0) / 220); if (g < TILT1 - 200) return 1 + 0.08 * Math.sin((g - TILT0) / 90); if (g < TILT1) return 1 - eo((g - TILT1 + 200) / 200); return 0; }
    function coinX(o, g) { if (g < TILT0 + 120) return o.x0; var s = (g - TILT0 - 120) / 1000; return Math.min(BKX, o.x0 + 260 * o.d * s * s * 2.2); }
    lay(T, 'front', k, TILT1 + 200, function (X, g) { CO.forEach(function (o, i) { if (g < o.land - 200) return; var y; if (g < o.land) { var u = (g - o.land + 200) / 200; y = lerp(GY - 30, GY - 2, u) - Math.sin(Math.PI * u) * 20; } else y = GY - 2 - (g - o.land < 120 ? Math.abs(Math.sin((g - o.land) / 25)) * 3 : 0);
      var x = coinX(o, g); if (x >= BKX) return; M.coin(X, x, y, g, i); }); });
    lay(T, 'back', 0, 99999, function (X, g) { var x = BKX, y = RY + 1, n = 0; CO.forEach(function (o) { if (coinX(o, g) >= BKX) n++; }); X.fillStyle = COL.ink; X.fillRect(x - 6, y - 9, 13, 10); X.fillStyle = '#7A5428'; X.fillRect(x - 5, y - 8, 11, 8); X.fillStyle = '#9A6E3A'; X.fillRect(x - 5, y - 8, 11, 1); X.fillStyle = '#C8C8D8'; X.fillRect(x - 5, y - 5, 11, 1);
      if (n) { X.fillStyle = COL.gold; X.fillRect(x - 4, y - 8 - Math.min(3, R(n / 3)), 9, Math.min(3, R(n / 3)) + 1); } });
    function wr(g) { if (g < PLANT - 200) return M.idleAt(WX, g, true); if (g < TILT1) return { anim: 'victory', tick: g < PLANT ? 1 : 2, x: WX, flip: true }; if (g < TILT1 + 600) return cheer(WX, g, TILT1, true); return M.idleAt(WX, g, true); }
    M.rail(T, [['wren', WX, true]], function (id, g) { return wr(g); });
    c.stop(PLANT, 90); c.fx.push({ type: 'ring', g0: PLANT, x: WX, y: RY, r0: 3, r1: 18, th: 2, sq: 0.3, col: '#B07ACC', col2: COL.pale, life: 280 }); c.fx.push({ type: 'star', g0: PLANT, x: WX - 2, y: RY - 2, L: 8, col: COL.pale, life: 100 });
    // the roll: the finished world frame is rotated about the deck centre (the HUD in 'hud' stays level)
    var TMP = null;
    T.paint(function (L, g, t, layer) { if (layer !== 'top') return; var a = tilt(g) * 0.06; if (!a) return; if (!TMP) { TMP = document.createElement('canvas'); TMP.width = W; TMP.height = H; }
      var tx = TMP.getContext('2d'); tx.clearRect(0, 0, W, H); tx.drawImage(L.canvas, 0, 0); L.save(); L.setTransform(1, 0, 0, 1, 0, 0); L.fillStyle = '#0C1030'; L.fillRect(0, 0, W, H); L.imageSmoothingEnabled = false; L.translate(W / 2, GY); L.rotate(a); L.drawImage(TMP, -W / 2, -GY); L.restore(); });
    lay(T, 'front', PLANT - 200, PLANT + 60, function (X, g, a) { var p = M.manc('wren', wr(g)).head; M.bang(X, p[0], p[1] - 6, a, '#B07ACC'); });
    CO.forEach(function (o, i) { c.coinsIn = c.coinsIn || []; });
    B.counter(c, 120); for (var j = 0; j < 9; j++) c.coinsIn.push(TILT0 + 500 + j * 50);
    c.word(TILT1 - 300, '+9', { x: BKX - 14, y: 60, col: COL.gold, sh: COL.redD, size: 75, dur: 600 });
    M.plate(T, 'wren', PLANT - 200, 1000, function (g) { return M.manc('wren', wr(g)).head; });
    return T.done([k, k + 300, PLANT - 100, PLANT + 20, TILT0 + 200, TILT0 + 450, TILT0 + 700, TILT1 - 100, TILT1 + 300, TILT1 + 700], TILT0 + 520);
  });

  /* ================================================================ 13. PIM: the kite catch (a drop about to be lost overboard is saved) */
  M.reg('pim_catch', { name: 'KITE CATCH', cat: 'more', rarity: 'legendary', mate: 'PIM . LOOKOUT', idea: 'A NEAR-LOSS SAVED: the kill knocks a LEGENDARY drop over the rail toward the sea; it falls, the hero reaches, and Pim dives from the sky on his kite and snatches it a hand above the waves, then flies it up to the counter.',
    weak: 'the dive is a curve of a small kite; behind the rail the orb is partly hidden by posts', port: 'easy: orb + kite on paths; behind-the-rail = draw in the background layer, rail repainted over it (no masks)' }, function () {
    var T = B.show({ name: 'pim_catch', reel: 'stand', victAfter: 900, dur: 3600, kill: { launch: [320, -300, 9] } }), c = T.c, k = T.kill, SNAP = k + 640, UP = SNAP + 600;
    var OB = [232, 100];
    function orb(g) { if (g < k + 40) return null; if (g < SNAP) { var p = M.arcAt(g, k + 40, SNAP - k - 40, FX + 2, GY - 34, OB[0], OB[1], 84); return [p[0], p[1]]; } return null; }
    function kp(g) { if (g < k + 150) return [60 + R(Math.sin(g / 420) * 2), 18 + R(Math.sin(g / 300) * 2)];
      if (g < SNAP) { var u = eo((g - k - 150) / (SNAP - k - 150)); var p0 = [60, 18], p1 = [140, 10], p2 = [OB[0] - 4, OB[1] - 44]; return [lerp(lerp(p0[0], p1[0], u), lerp(p1[0], p2[0], u), u), lerp(lerp(p0[1], p1[1], u), lerp(p1[1], p2[1], u), u)]; }
      var q = eo(clamp((g - SNAP) / 600, 0, 1)); return [lerp(OB[0] - 4, W - 40, q), lerp(OB[1] - 44, 6, q)]; }
    function railOver(X) { X.fillStyle = '#6B4428'; for (var x = 0; x < W + 22; x += 22) X.fillRect(x - 12, 92, 3, 10); X.fillStyle = '#4A2E1A'; X.fillRect(0, 100, W, 6); X.fillStyle = '#8A5A34'; X.fillRect(0, 92, W, 2); X.fillStyle = '#5A3A22'; X.fillRect(0, 106, W, 12); }
    function pim(g) { var p = kp(g); return { anim: g >= SNAP - 60 && g < SNAP + 300 ? 'cast' : 'jump', tick: g >= SNAP - 60 && g < SNAP + 300 ? 3 : 0, x: p[0] + 1, y: p[1] + 38, shadow: false }; }
    // the orb: in front until it passes the rail, then BEHIND the rail (drawn in bg, the rail strip repainted over it)
    lay(T, 'front', k + 40, SNAP, function (X, g) { var p = orb(g); if (p[1] < 92) M.orb(X, p[0], p[1], 'legendary', g, { r: 5 }); });
    lay(T, 'bg', 0, 99999, function (X, g) { var p = kp(g), o = orb(g), low = (o && o[1] >= 92) || (g >= SNAP - 120 && g < SNAP + 200); if (o && o[1] >= 92) M.orb(X, o[0], o[1], 'legendary', g, { r: 5 }); M.kite(X, p[0], p[1], g, g < k + 150 ? [18, 2] : null); M.drawMate(X, 'pim', pim(g)); if (low) railOver(X); });
    lay(T, 'bg', SNAP, UP, function (X, g) { var a = M.manc('pim', pim(g)); M.orb(X, a.hand[0], a.hand[1] + 4, 'legendary', g, { r: 5 }); if (g < SNAP + 200) railOver(X); });
    lay(T, 'bg', SNAP - 30, SNAP + 300, function (X, g, a) { for (var i = 0; i < 6; i++) { var s = a / 1000, x = orb(SNAP - 1)[0] - 8 + i * 3, y = 96 - (40 + i * 9) * s + 300 * s * s; if (y < 100) { X.fillStyle = i & 1 ? '#A8E4FF' : '#5FC8FF'; X.fillRect(R(x), R(y), 1, 2); } } });
    T.over(k + 300, SNAP + 120, function (g) { return { anim: 'palm', tick: 1, x: HX + 4 }; });
    lay(T, 'front', k + 380, SNAP - 160, function (X, g, a) { M.bang(X, HX + 2, GY - 66, a, M.RARC.legendary); });
    c.slow(SNAP - 160, 220, 0.3); c.stop(SNAP, 110);
    c.fx.push({ type: 'star', g0: SNAP, x: OB[0], y: OB[1] - 6, L: 16, col: M.RARC.legendary, life: 140 });
    c.word(SNAP + 40, 'SAVED!', { x: 120, y: 30, col: M.RARL.legendary, sh: M.RARD.legendary, size: 83, dur: 760 });
    c.fx.push({ type: 'ring', g0: UP, x: W - 18, y: 12, r0: 4, r1: 26, th: 3, col: M.RARC.legendary, col2: COL.pale, life: 320 });
    B.counter(c, 120); for (var j = 0; j < 20; j++) c.coinsIn.push(UP + 40 + j * 20);
    M.plate(T, 'pim', k + 200, 1200, function (g) { return M.manc('pim', pim(g)).head; });
    return T.done([k - 100, k + 100, k + 300, k + 450, SNAP - 100, SNAP - 20, SNAP + 10, SNAP + 300, UP + 50, UP + 500], SNAP - 20);
  });

  /* ================================================================ 14. TIDE: the siren's gift (she calls the sea and the sea throws loot on deck) */
  M.reg('tide_sea', { name: "SIREN'S GIFT", cat: 'more', rarity: 'legendary', mate: 'TIDE . SINGER', idea: 'THE SEA IS A LOOT SOURCE: Tide leans on the rail and sings out to sea; a wave answers, rises behind the ship higher than the rail, curls, and throws a dripping chest onto the deck at the hero\'s feet.',
    weak: 'the wave is a flat polygon with one foam lip; drops are single pixels', port: 'easy: 5 wave frames behind the rail; chest on an arc; splash sheet' }, function () {
    var T = B.show({ name: 'tide_sea', reel: 'stand', victAfter: 300, dur: 4600 }), c = T.c, k = T.kill, TX = 200, SING = k + 200, RISE = SING + 500, THROW = RISE + 520, LAND = THROW + 420, CX = 150;
    function ti(g) { if (g < SING) return M.idleAt(TX, g, false); if (g < THROW + 200) return { anim: 'cast', tick: (Math.floor((g - SING) / 180) & 1) ? 3 : 0, x: TX }; if (g < LAND + 700) return cheer(TX, g, LAND, true); return M.idleAt(TX, g, false); }
    M.rail(T, [['tide', TX, false]], function (id, g) { return ti(g); });
    lay(T, 'front', SING, THROW, function (X, g, a) { for (var i = 0; i < 4; i++) { var q = ((a + i * 160) % 640) / 640, x = TX + 6 + q * 40, y = RY - 30 - q * 20 + Math.sin(q * 9) * 2; if (q > 0.9) continue; X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 1, 5, 4); X.fillRect(R(x) + 1, R(y) - 6, 2, 6); X.fillStyle = '#FF8A7A'; X.fillRect(R(x) - 1, R(y), 3, 2); X.fillRect(R(x) + 1, R(y) - 5, 1, 5); } });
    function wh(g) { if (g < RISE) return 0; if (g < THROW) return eo((g - RISE) / (THROW - RISE)); if (g < THROW + 500) return 1 - ei((g - THROW) / 500); return 0; }
    lay(T, 'bg', RISE, THROW + 500, function (X, g) { var h = wh(g) * 62, base = 100, x0 = 150, x1 = 250, cx = 206; if (h < 2) return;
      var prof = function (x) { var d = (x - cx) / 46; return Math.exp(-d * d * (d < 0 ? 4.5 : 1.4)); };
      var pts = [[x0 - 10, base]]; for (var x = x0; x <= x1; x += 2) pts.push([x, base - h * prof(x)]); pts.push([x1 + 10, base]);
      var top = base - h, lip = [[cx - 2, top], [cx - 16, top + 3], [cx - 22, top + 10], [cx - 18, top + 9], [cx - 12, top + 6], [cx - 4, top + 6]];
      B.inkPoly(X, pts, '#0E3A6A'); [[0.8, '#18457A'], [0.55, '#215A8E'], [0.3, '#2A6A9A']].forEach(function (b) { B.polyFill(X, pts.map(function (p) { return [p[0], base - (base - p[1]) * b[0]]; }), b[1]); });
      X.fillStyle = '#5FA8D8'; for (var x2 = cx - 8; x2 < x1 - 6; x2 += 9) { var y2 = base - h * prof(x2) * 0.75; X.fillRect(x2, R(y2), 5, 1); }
      if (h > 20) { B.inkPoly(X, lip, '#E8F4FF'); X.fillStyle = '#A8E4FF'; X.fillRect(cx - 14, R(top) + 5, 10, 1); X.fillStyle = '#E8F4FF'; for (var i = 0; i < 6; i++) X.fillRect(R(cx - 24 + i * 5 + Math.sin(g / 60 + i) * 2), R(top - 3 - (i % 3) * 2), 2, 2); }
      if (g < THROW) M.chest(X, cx + 4, R(top) + 3, false); });
    lay(T, 'front', THROW, LAND, function (X, g) { var p = M.arcAt(g, THROW, LAND - THROW, 210, 41, CX, GY, 26); X.save(); X.translate(R(p[0]), R(p[1])); M.chest(X, 0, 0, false); X.restore(); for (var i = 0; i < 5; i++) { X.fillStyle = i & 1 ? '#A8E4FF' : '#5FC8FF'; X.fillRect(R(p[0] + 10 + i * 3), R(p[1] - 14 + i * 4), 1, 2); } });
    lay(T, 'front', LAND, 99999, function (X, g, a) { var open = a > 520; M.chest(X, CX, GY, open, open ? 'legendary' : null); if (a < 500) { X.fillStyle = '#5FC8FF'; for (var i = 0; i < 4; i++) X.fillRect(CX - 8 + i * 5, GY - 10 + ((a / 20 + i * 3) % 10), 1, 2); } });
    c.stop(LAND, 110); c.shakes.push({ g: LAND, amp: 3, dur: 140, dir: 'xy' });
    c.fx.push({ type: 'parts', g0: LAND, x: CX, y: GY - 4, n: 16, seed: 8, spd: [80, 200], ang: [-3, -0.1], grav: 700, life: 500, cols: ['#5FC8FF', '#A8E4FF', '#E8F4FF'], size: 2 });
    c.fx.push({ type: 'ring', g0: LAND, x: CX, y: GY, r0: 4, r1: 34, th: 3, sq: 0.3, col: '#5FC8FF', col2: '#E8F4FF', life: 300 });
    lay(T, 'back', LAND + 520, LAND + 1400, function (X, g, a) { M.column(X, CX, 'legendary', a, 900, 7); });
    c.word(LAND + 560, 'LEGENDARY!', { x: 150, y: 22, col: M.RARL.legendary, sh: M.RARD.legendary, size: 78, dur: 760 });
    B.coinsTo(c, LAND + 700, CX, GY - 14, 12, { gap: 30 });
    M.plate(T, 'tide', SING, 1100, function (g) { return M.manc('tide', ti(g)).head; });
    return T.done([k, SING + 200, RISE + 200, RISE + 420, THROW - 20, THROW + 200, LAND + 10, LAND + 300, LAND + 600, LAND + 1100], THROW + 220);
  });

  /* ================================================================ 15. ORO: the powder break (the crew OPENS what the hero cannot) */
  M.reg('oro_break', { name: 'POWDER BREAK', cat: 'more', rarity: 'legendary', mate: 'ORO . GUNNER', idea: 'OPENING IS A CREW JOB: the foe drops an iron-bound chest with a padlock; Oro rolls a powder keg next to it, the fuse fizzes, everyone covers up, BOOM: the lid flies off and the light that climbs out stops at LEGENDARY.',
    weak: 'smoke is solid grey discs; the keg and the chest crowd one spot for a beat', port: 'easy: chest frames (locked / blown), keg + fuse spark on a path, a smoke sheet' }, function () {
    var T = B.show({ name: 'oro_break', reel: 'stand', victAfter: 300, dur: 5100 }), c = T.c, k = T.kill, CX = 150, OX = 214, DROP = k + 120, KEG = k + 700, LIT = KEG + 300, BOOM = LIT + 600;
    function ironChest(X, x, y, blown) { M.chest(X, x, y, false); X.fillStyle = '#5A6476'; X.fillRect(x - 8, y - 14, 2, 14); X.fillRect(x + 7, y - 14, 2, 14); X.fillRect(x - 8, y - 9, 17, 1);
      if (!blown) { X.fillStyle = COL.ink; X.fillRect(x - 3, y - 9, 7, 7); X.fillStyle = '#9AA6B8'; X.fillRect(x - 2, y - 8, 5, 5); X.fillStyle = COL.ink; X.fillRect(x, y - 6, 1, 2); X.fillStyle = '#9AA6B8'; X.fillRect(x - 2, y - 11, 1, 3); X.fillRect(x + 2, y - 11, 1, 3); X.fillRect(x - 2, y - 12, 5, 1); } }
    lay(T, 'front', DROP, BOOM, function (X, g, a) { var p = a < 300 ? M.arcAt(g, DROP, 300, FX - 2, GY - 30, CX, GY, 30) : [CX, GY]; ironChest(X, p[0], p[1], false); if (a > 360 && (Math.floor(a / 300) % 3) === 0) { X.fillStyle = COL.pale; X.fillRect(CX + 1, GY - 12, 1, 1); } });
    c.stop(DROP + 300, 70); c.shakes.push({ g: DROP + 300, amp: 2, dur: 100, dir: 'x' }); c.fx.push({ type: 'dust', g0: DROP + 300, x: CX, y: GY, n: 5, dir: 1, seed: 2, life: 260 });
    function keg(g) { if (g < KEG) return null; var u = eo(clamp((g - KEG) / 260, 0, 1)); return [lerp(OX - 8, CX + 15, u), GY, u < 1 ? (g - KEG) / 40 : 0]; }
    lay(T, 'front', KEG, BOOM, function (X, g) { var p = keg(g), x = R(p[0]), y = R(p[1]); X.fillStyle = COL.ink; X.fillRect(x - 5, y - 11, 11, 12); X.fillStyle = '#6B4428'; X.fillRect(x - 4, y - 10, 9, 10); X.fillStyle = '#9AA6B8'; X.fillRect(x - 4, y - 8, 9, 1); X.fillRect(x - 4, y - 3, 9, 1); X.fillStyle = COL.ink; X.fillRect(x - 1, y - 6, 3, 2);
      if (g >= LIT) { var u = clamp((g - LIT) / 600, 0, 1), fx2 = x + 2 + R(6 * (1 - u)), fy = y - 11 - R(4 * (1 - u)); X.fillStyle = '#C8A070'; pline(X, x + 1, y - 11, x + 8, y - 15, 1); X.fillStyle = (Math.floor(g / 40) & 1) ? COL.pale : COL.fire; X.fillRect(fx2 - 1, fy - 1, 3, 3); X.fillStyle = COL.orange; px(X, fx2 + 2, fy - 2); px(X, fx2 - 2, fy - 3); } });
    function oro(g) { if (g < KEG - 400) return M.idleAt(OX, g, true); if (g < KEG) return { anim: 'walkin', tick: Math.floor(g / 70) & 3, x: lerp(OX, OX - 14, (g - KEG + 400) / 400), flip: true }; if (g < LIT) return { anim: 'attack', tick: 0, x: OX - 14, flip: true }; if (g < BOOM + 100) return { anim: 'crouch', tick: 3, x: OX - 8, flip: true }; if (g < BOOM + 900) return cheer(OX - 8, g, BOOM + 400, true); return M.idleAt(OX - 8, g, true); }
    M.rail(T, [['oro', OX, true]], function (id, g) { return oro(g); });
    T.over(LIT + 200, BOOM + 160, function (g) { return { anim: 'crouch', tick: 0, x: HX - 3 }; });
    c.stop(BOOM, 160); c.shakes.push({ g: BOOM, amp: 6, dur: 300, dir: 'xy' });
    c.fx.push({ type: 'star', g0: BOOM, x: CX + 6, y: GY - 10, L: 26, col: COL.fire, life: 160 });
    c.fx.push({ type: 'ring', g0: BOOM, x: CX + 6, y: GY - 10, r0: 6, r1: 64, th: 4, col: COL.orange, col2: COL.pale, life: 360 });
    lay(T, 'front', BOOM, BOOM + 900, function (X, g, a) { var cx = CX + 6, cy = GY - 16, rr = rng(11);
      for (var i = 0; i < 9; i++) { var an = rr() * 6.28, d = 10 + rr() * 18, sp = a / 900, x = cx + Math.cos(an) * d * (0.6 + sp), y = cy + Math.sin(an) * d * 0.6 - sp * 40, r = R((6 + rr() * 6) * (a < 200 ? a / 200 : 1) * (1 - sp * 0.5)); if (r < 1) continue;
        X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = i % 3 ? '#5A5068' : '#8C8494'; disc(X, x, y, r, 1); X.fillStyle = '#B8B0C0'; disc(X, x - r / 3, y - r / 3, Math.max(1, r / 2), 1); }
      if (a < 240) { var q = a / 240, R0 = R(8 + 26 * eo(q)); X.fillStyle = COL.orange; disc(X, cx, cy, R0, 1); X.fillStyle = COL.fire; disc(X, cx, cy, R(R0 * 0.75), 1); X.fillStyle = COL.pale; disc(X, cx, cy, R(R0 * 0.45 * (1 - q)), 1); } });
    c.fx.push({ type: 'debris', g0: BOOM, x: CX + 10, y: GY - 6, n: 10, seed: 6, spd: [120, 260], ang: [-2.8, -0.3], grav: 800, life: 600, cols: [COL.wood, COL.woodD, '#9AA6B8'], size: 2 });
    lay(T, 'front', BOOM, BOOM + 700, function (X, g, a) { var s = a / 1000, x = CX + 30 * s, y = GY - 16 - 260 * s + 600 * s * s; X.save(); X.translate(R(x), R(y)); X.rotate(Math.floor(a / 50) * 0.6); X.fillStyle = COL.ink; X.fillRect(-10, -3, 20, 6); X.fillStyle = '#8A5226'; X.fillRect(-9, -2, 18, 4); X.fillStyle = '#5A6476'; X.fillRect(-9, -2, 2, 4); X.fillRect(7, -2, 2, 4); X.restore(); });
    lay(T, 'front', BOOM, 99999, function (X, g, a) { M.chest(X, CX, GY, true, a > 300 ? M.RORD[Math.min(3, 1 + Math.floor((a - 300) / 200))] : null); X.fillStyle = '#2A2A30'; X.fillRect(CX - 9, GY - 12, 19, 1); });
    lay(T, 'back', BOOM + 300, BOOM + 1600, function (X, g, a) { var st = Math.min(3, 1 + Math.floor(a / 200)); M.column(X, CX, M.RORD[st], st < 3 ? a % 200 + 80 : a - 400, st < 3 ? 400 : 1200, 5 + st * 2); });
    lay(T, 'front', BOOM + 300, BOOM + 1300, function (X, g, a) { M.climb(X, CX, GY - 34 - Math.min(14, a / 30), 'legendary', a + 200, 200); });
    c.word(BOOM + 720, 'LEGENDARY!', { x: 140, y: 22, col: M.RARL.legendary, sh: M.RARD.legendary, size: 78, dur: 760 }); c.stop(BOOM + 720, 100);
    B.coinsTo(c, BOOM + 1000, CX, GY - 16, 12, { gap: 30 });
    M.plate(T, 'oro', KEG - 400, 1100, function (g) { return M.manc('oro', oro(g)).head; });
    return T.done([k, DROP + 320, KEG - 200, KEG + 200, LIT + 100, LIT + 400, BOOM + 20, BOOM + 300, BOOM + 520, BOOM + 740, BOOM + 1300], BOOM + 30);
  });

  /* ================================================================ 16. BRAKKA: the cargo winch (a comic shake-down) */
  M.reg('brakka_winch', { name: 'CARGO WINCH', cat: 'more', rarity: 'epic', mate: 'BRAKKA . SHIPWRIGHT', idea: 'LOOT SHAKEN OUT OF THE FOE: the beaten foe staggers; a cargo hook drops from the yard, Brakka cranks the winch, the foe is hoisted upside down and shaken (coins rain on the deck), then swung out over the rail and dropped in the sea.',
    weak: 'an upside-down foe is close to the "upside-down glitch" judges hated: here he is on a visible rope and hook', port: 'easy: rope = one stretched sprite, hook sprite, the foe sprite rotated 180 (one pre-made frame)' }, function () {
    var T = B.show({ name: 'brakka_winch', reel: 'stand', victAfter: 300, dur: 4600, kill: false }), c = T.c, f = T.f, k = T.kill, BX = 214, HOOK = k + 350, LIFT = HOOK + 300, SHAKE = LIFT + 420, SWING = SHAKE + 700, DROP = SWING + 400;
    c.hit(f, k, { dmg: 31, size: 3, ncol: COL.gold, nshade: COL.orange, kb: 6, stop: 110, shake: 4, star: 12, sparks: 12, white: 0 });
    var fx0 = f.posAt(k + 300).x;
    f.visible = function (g) { return g >= f.enter && g < LIFT; };
    f.pose = function (g) { if (g > k + 200) return { anim: 'stagger', tick: 0, keep: 1 }; return null; };
    c.fx.push({ type: 'dizzy', g0: k + 200, x: fx0 - 6, y: GY - 62, life: LIFT - k - 200 });
    function foe(g) { if (g < LIFT) return null; var x = fx0, y = GY, rot = 0, a = g - LIFT;
      if (g < SHAKE) { var u = eo(a / 420); y = lerp(GY + 30, 72, u); rot = Math.PI * Math.min(1, a / 200); }
      else if (g < SWING) { y = 72 + (Math.floor((g - SHAKE) / 60) & 1) * 4; rot = Math.PI + (Math.floor((g - SHAKE) / 60) & 1 ? 0.15 : -0.15); }
      else if (g < DROP) { var q = eo((g - SWING) / 400); x = lerp(fx0, 214, q); y = 72 - Math.sin(q * Math.PI) * 10; rot = Math.PI; }
      else { var s = (g - DROP) / 1000; x = 214; y = 72 + 400 * s * s; rot = Math.PI; if (y > 110) return null; } return { x: x, y: y, rot: rot }; }
    function hookPos(g) { if (g < HOOK) return null; if (g < LIFT) return [fx0 - 4, lerp(-10, GY - 30, eo((g - HOOK) / 300))]; var p = foe(g); if (!p) { var q = clamp((g - DROP) / 400, 0, 1); return [214, lerp(78, -10, q)]; } return [p.x - 4 + Math.sin(p.rot) * 0, p.y - 2]; }
    lay(T, 'front', HOOK, DROP + 400, function (X, g) { var h = hookPos(g); if (!h) return; X.fillStyle = '#C8A070'; X.fillRect(R(h[0]), 0, 1, R(h[1]) - 4); X.fillStyle = COL.ink; X.fillRect(R(h[0]) - 2, R(h[1]) - 5, 5, 4); X.fillStyle = '#9AA6B8'; X.fillRect(R(h[0]) - 1, R(h[1]) - 4, 3, 2); X.fillStyle = COL.ink; X.fillRect(R(h[0]) - 3, R(h[1]) - 1, 2, 4); X.fillRect(R(h[0]) - 3, R(h[1]) + 2, 6, 2); X.fillStyle = '#9AA6B8'; X.fillRect(R(h[0]) - 2, R(h[1]), 1, 2); X.fillRect(R(h[0]) - 2, R(h[1]) + 2, 4, 1); });
    lay(T, 'front', LIFT, DROP + 400, function (X, g) { var p = foe(g); if (!p) return; E.fig(X, f.h, { anim: 'hurt_air', tick: 2, x: p.x, y: p.y + 14, flip: true, rot: p.rot }); });
    lay(T, 'bg', DROP, DROP + 500, function (X, g, a) { var u = a / 500; X.fillStyle = '#E8F4FF'; for (var i = 0; i < 6; i++) { var h = R(Math.sin(Math.PI * u) * (8 + i * 2)); X.fillRect(204 + i * 4, 98 - h, 2, h); } });
    var shakes = [0, 1, 2, 3, 4].map(function (i) { return SHAKE + 40 + i * 120; });
    shakes.forEach(function (s, i) { c.fx.push({ type: 'debris', g0: s, x: fx0 - 2, y: 64, n: 3, seed: 40 + i, spd: [30, 90], ang: [-2.2, -0.9], grav: 700, life: 700, cols: [COL.gold, COL.goldD, COL.pale], size: 2 }); });
    c.shakes.push({ g: SHAKE, amp: 1, dur: 600, dir: 'x' });
    B.coinsTo(c, SHAKE + 700, fx0 - 2, GY - 6, 10, { gap: 35 });
    function bk(g) { if (g >= HOOK - 100 && g < DROP) return { anim: 'attack', tick: Math.floor(g / 90) % 2 ? 0 : 4, x: BX, flip: true }; if (g >= DROP && g < DROP + 600) return cheer(BX, g, DROP, true); return M.idleAt(BX, g, true); }
    M.rail(T, [['brakka', BX, true]], function (id, g) { return bk(g); });
    lay(T, 'back', 0, 99999, function (X, g) { var x = BX - 10, y = RY, a = g >= HOOK - 100 && g < DROP ? g / 70 : 0; X.fillStyle = COL.ink; X.fillRect(x - 4, y - 10, 9, 11); X.fillStyle = '#5A6476'; X.fillRect(x - 3, y - 9, 7, 9); X.fillStyle = '#C8A070'; X.fillRect(x - 3, y - 7, 7, 3); X.fillStyle = '#9AA6B8'; X.fillRect(R(x + Math.cos(a) * 3), R(y - 6 + Math.sin(a) * 3), 2, 2); });
    c.word(SHAKE + 100, 'SHAKE!', { x: 150, y: 30, col: COL.gold, sh: COL.redD, size: 75, dur: 600 });
    M.plate(T, 'brakka', HOOK - 100, 1100, function (g) { return M.manc('brakka', bk(g)).head; });
    return T.done([k, k + 250, HOOK + 200, LIFT + 200, SHAKE + 100, SHAKE + 420, SWING + 200, DROP + 100, DROP + 500, DROP + 900], SHAKE + 300);
  });

  /* ================================================================ 17. A NEW HAND: the hire arrives (the HIRE button's payoff) */
  M.reg('crew_hire', { name: 'A NEW HAND', cat: 'crew', rarity: 'epic', mate: 'TIDE JOINS', idea: 'THE ARRIVAL IS A CEREMONY: a rope swings in from the yard, the new mate rides it across the moon, lets go, flips, lands at the rail in a cheer; the crew already there cheers back and her name stamps in: TIDE JOINS.',
    weak: 'the flip is the builder\'s tumble pose halved: a small spin; her name plate is the only text', port: 'easy: rope sprite rotated about one point, the mate on its end, a tumble, a plate' }, function () {
    var T = B.show({ name: 'crew_hire', reel: 'stand', victAfter: 300, dur: 3600 }), c = T.c, k = T.kill, SW = k + 250, LET = SW + 600, LAND = LET + 360, NX = 196, PIV = [150, -20];
    function rope(g) { var u = clamp((g - SW) / 600, 0, 1), an = lerp(1.15, -0.55, eo(u)), L = 96; return [PIV[0] - Math.sin(an) * L * 1.2, PIV[1] + Math.cos(an) * L]; }
    function tide(g) { if (g < SW) return null; if (g < LET) { var e = rope(g); return { anim: 'jump', tick: 0, x: e[0], y: e[1] + 30, shadow: false }; }
      if (g < LAND) { var p0 = rope(LET), q = (g - LET) / 360; return { anim: 'tumble', tick: Math.floor((g - LET) / 60) & 3, x: lerp(p0[0], NX, q), y: lerp(p0[1] + 30, RY, q) - Math.sin(Math.PI * q) * 18, shadow: false }; }
      if (g < LAND + 120) return { anim: 'land', tick: 0, x: NX, sx: 1.1, sy: 0.9 }; if (g < LAND + 900) return cheer(NX, g, LAND + 120, true); return M.idleAt(NX, g, true); }
    lay(T, 'bg', SW, LET + 300, function (X, g) { var e = g < LET ? rope(g) : null, u = clamp((g - LET) / 300, 0, 1); X.fillStyle = '#C8A070'; if (e) pline(X, PIV[0], PIV[1], e[0], e[1], 1); else { var r = rope(LET), q = [lerp(r[0], PIV[0] - 10, u), lerp(r[1], 40, u)]; pline(X, PIV[0], PIV[1], q[0], q[1], 1); } });
    lay(T, 'bg', SW, LAND, function (X, g) { M.drawMate(X, 'tide', tide(g)); });
    M.rail(T, [['tide', NX, true]], function (id, g) { return g >= LAND ? tide(g) : null; });
    M.rail(T, [['sorrel', 166, false], ['quill', 226, true]], function (id, g, b) { if (g > LAND + 60 && g < LAND + 800) return cheer(b.x, g, LAND + 60 + (id === 'quill' ? 80 : 0), b.flip); return b; });
    c.stop(LAND, 90); c.fx.push({ type: 'dust', g0: LAND, x: NX, y: RY, n: 6, dir: 1, seed: 3, life: 300 }); c.fx.push({ type: 'dust', g0: LAND, x: NX, y: RY, n: 6, dir: -1, seed: 4, life: 300 });
    c.fx.push({ type: 'ring', g0: LAND, x: NX, y: RY, r0: 4, r1: 26, th: 2, sq: 0.3, col: '#FF8A7A', col2: COL.pale, life: 320 });
    for (var i = 0; i < 3; i++) c.fx.push({ type: 'parts', g0: LAND + 120 + i * 100, x: NX, y: RY - 30, n: 6, seed: 90 + i, spd: [50, 120], ang: [-2.8, -0.3], grav: 220, life: 600, cols: ['#FF8A7A', COL.gold, '#5FC8FF', COL.pale], size: 1 });
    M.plate(T, 'tide', LAND + 60, 1400, function () { return [NX, RY - 30]; }, 'TIDE JOINS!');
    T.over(LAND, LAND + 700, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - LAND) / 70)), x: HX }; });
    return T.done([k, SW + 100, SW + 300, SW + 500, LET + 100, LET + 250, LAND + 20, LAND + 300, LAND + 700, LAND + 1300], SW + 420);
  });

  /* ================================================================ 18. NIGHT SHIFT: what the crew did while you were away, in two seconds */
  M.reg('crew_night', { name: 'NIGHT SHIFT', cat: 'crew', rarity: 'legendary', mate: 'ALL EIGHT (AFK)', idea: 'THE CREW WORKS WHILE YOU SLEEP: on return, the night plays back in two seconds: the moon wheels over, lanterns flicker, mates zip around the deck in fast motion and the haul piles up; dawn breaks and the pile is kicked into the counter.',
    weak: 'fast-motion mates are a jitter of poses, not real jobs; the pile is a stack of sacks', port: 'medium: a sky colour per phase (pre-made backgrounds), moon on an arc, mates on fast paths' }, function () {
    var T = B.show({ name: 'crew_night', reel: 'stand', s0: 2600, victAfter: 300, dur: 4800 }), c = T.c, k = T.kill, N0 = 120, N1 = 2200, PX = 186;
    T.f.enter = N1 + 60;
    var ROW = [['wren', 30], ['hale', 54], ['sorrel', 150], ['quill', 172], ['tide', 200], ['oro', 226], ['brakka', 246]];
    function u(g) { return clamp((g - N0) / (N1 - N0), 0, 1); }
    c.moon = function (g) { var q = u(g); if (g < N0) return { x: 210, y: 24, r: 11 }; if (q >= 1) return { hide: 1 }; return { x: lerp(230, 20, q), y: 40 - Math.sin(q * Math.PI) * 30, r: 11 }; };
    c.bg = function (g) { var q = u(g); return q > 0.15 && q < 0.85 ? 'night' : 'deck'; };
    c.dim = function (g) { var q = u(g); return q > 0 && q < 1 ? 0.25 * Math.sin(q * Math.PI) : 0; };
    c.lit = function (g) { var q = u(g); return q > 0 && q < 1 ? [Math.floor(g / 50) % 3 ? 1 : 0, Math.floor(g / 70) % 4 ? 1 : 0, 1] : [1, 1, 1]; };
    lay(T, 'bg', N0, N1 + 600, function (X, g, a) { var q = u(g); if (q < 0.8) return; var d = (g - N0 - 0.8 * (N1 - N0)) / 700; X.fillStyle = '#FF9A3C'; X.fillRect(0, 84, W, 2); X.fillStyle = '#FFD27A'; var r = R(Math.min(14, d * 20)); disc(X, 60, 88, r, 1); X.fillStyle = '#FFF0C0'; disc(X, 60, 88, Math.max(1, r - 4), 1); });
    M.rail(T, ROW.map(function (m) { return [m[0], m[1], m[1] > 128]; }), function (id, g, b) { var q = u(g); if (q <= 0 || q >= 1) return b; var i = ROW.map(function (m) { return m[0]; }).indexOf(id), r = rng(i * 31 + Math.floor(g / 90))();
      var AN = ['walkin', 'attack', 'cast', 'crouch', 'victory'], an = AN[Math.floor(r * 5)]; return { anim: an, tick: Math.floor(g / 45) % 4, x: b.x + R(Math.sin(g / 70 + i) * 8), flip: Math.floor(g / 150 + i) & 1 ? true : false }; });
    lay(T, 'back', 0, k + 900, function (X, g) { var q = u(g), n = Math.floor(q * 7); if (g > k + 600) return; for (var i = 0; i < n; i++) { var sx = PX - 14 + (i % 4) * 9 + (i >= 4 ? 4 : 0), sy = RY + 1 - (i >= 4 ? 9 : 0); M.sack(X, sx, sy, 0.8); } if (n >= 7) { M.chest(X, PX + 26, RY + 1, true, 'legendary'); } });
    lay(T, 'hud', N0, N1, function (D, g, a) { var q = u(g), hr = Math.floor(q * 8); D.save(); D.font = "44px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'middle'; var txt = (hr + 1) + 'H AWAY'; var w = D.measureText(txt).width + 30; D.fillStyle = '#140C1C'; D.fillRect(640 - w / 2 - 5, 100, w + 10, 60); D.fillStyle = '#FFC440'; D.fillRect(640 - w / 2 - 3, 102, w + 6, 56); D.fillStyle = '#131C40'; D.fillRect(640 - w / 2, 105, w, 50); D.fillStyle = '#FFF4D8'; D.fillText(txt, 640, 130); D.restore(); });
    lay(T, 'front', N0, N1, function (X, g, a) { var q = u(g); for (var i = 0; i < 4; i++) { var rr = rng(Math.floor(g / 120) * 7 + i); if (rr() < 0.5) continue; var x = 140 + rr() * 110, y = RY - 30 - rr() * 10; X.fillStyle = COL.gold; X.fillRect(R(x), R(y), 2, 2); } });
    c.word(N1 + 40, 'GOOD MORNING!', { x: 128, y: 26, col: COL.gold, sh: COL.redD, size: 78, dur: 800 });
    B.counter(c, 120); for (var j = 0; j < 30; j++) c.coinsIn.push(N1 + 300 + j * 20);
    lay(T, 'front', N1 + 200, N1 + 900, function (X, g, a) { for (var i = 0; i < 10; i++) { var q = (a - i * 40) / 400; if (q < 0 || q > 1) continue; var x = lerp(PX + (i % 4) * 6, W - 17, ei(q)), y = lerp(RY - 10, 11, ei(q)) - Math.sin(Math.PI * q) * 24; M.coin(X, x, y, g, i); } });
    return T.done([N0 + 100, N0 + 500, N0 + 900, N0 + 1300, N0 + 1700, N1 - 100, N1 + 100, N1 + 500, k, k + 600], N0 + 1250);
  });
})();
