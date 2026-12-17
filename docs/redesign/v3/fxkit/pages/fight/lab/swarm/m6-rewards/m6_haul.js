/* M6 REWARD MOMENTS: THE HAUL OPENS (brainstorm 25 lane M6). A haul is several drops at once; each opening is a different MECHANISM. Rules: the order climbs
   (cheapest first, best last, so the order leaks nothing false), only the best one (epic and up) gets a hold and a word, every item ends as an object flying to the
   book (top left), coins fly to the counter (top right). */
(function () {
  'use strict';
  var E = DJ, B = window.M6B, K6 = window.M6K, M = window.M6, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, px = E.px;
  var lay = M.lay, RO = M.RORD;
  function idleP(g) { return { anim: 'idle', tick: Math.floor(g / 110) % 8, x: HX }; }

  /* the book for hauls: each landing pops the tile in its colour and adds a pip */
  function hbook(T, entries) { T.paint(function (X, g, t, L) { if (L !== 'top') return; var x = 3, y = 3, last = null, n = 0;
      entries.forEach(function (e) { if (g >= e[0]) { last = e; n++; } });
      X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, 24, 24); X.fillStyle = COL.gold; X.fillRect(x, y, 22, 22); X.fillStyle = '#131C40'; X.fillRect(x + 2, y + 2, 18, 18); X.fillStyle = '#26306A'; X.fillRect(x + 2, y + 2, 18, 3);
      if (last) { var a = g - last[0]; if (a < 100) { X.fillStyle = M.RC[last[1]]; X.fillRect(x + 2, y + 2, 18, 18); } K6.orb(X, x + 11, y + 12, last[1], g, { r: 5, glow: false }); if (a < 260) { X.fillStyle = M.RL[last[1]]; ring(X, x + 11, y + 11, R(10 + a / 14), 1, 1, a > 180 ? 0.5 : 1); } }
      for (var i = 0; i < Math.max(4, n); i++) { var e = entries[i], cc = i < n ? M.RC[e[1]] : '#26306A'; X.fillStyle = COL.ink; X.fillRect(x + 25 + i * 6, y + 15, 5, 5); X.fillStyle = cc; X.fillRect(x + 26 + i * 6, y + 16, 3, 3); } }); }
  /* an orb flies from (x, y) to the book; returns its landing time */
  function toBook(T, g0, from, rar, entries) { var d = 380; lay(T, 'front', g0, g0 + d, function (X, g, a) { var p = typeof from === 'function' ? from(g0) : from, q = ei(a / d); K6.orb(X, lerp(p[0], 14, q), lerp(p[1], 14, q) - Math.sin(Math.PI * q) * 10, rar, g, { r: 3, glow: false }); }); entries.push([g0 + d, rar]); return g0 + d; }
  function openFx(c, g, x, y, rar) { var lv = RO.indexOf(rar); c.fx.push({ type: 'ring', g0: g, x: x, y: y, r0: 3, r1: 10 + lv * 8, th: 2 + (lv > 1 ? 1 : 0), col: M.RC[rar], col2: M.RL[rar], life: 260 + lv * 50 });
    c.fx.push({ type: 'parts', g0: g, x: x, y: y, n: 5 + lv * 4, seed: g, spd: [50, 120 + lv * 40], ang: [-3.1, 0.05], grav: 300, life: 420, cols: [M.RC[rar], M.RL[rar]], streak: 0.02, size: 1 }); if (lv >= 2) c.shakes.push({ g: g, amp: lv, dur: 140, dir: 'x' }); }

  /* ================================================================ H1. FIREWORK SALUTE */
  M.reg('h_fireworks', { name: 'FIREWORK SALUTE', cat: 'haul', rarity: 'legendary', item: '5 DROPS: C R R E L',
    idea: 'THE HAUL IS A FIREWORKS SHOW: the loot sack is stuffed into the deck cannon, the fuse burns, and each drop is fired into the night sky as a shell; each bursts in ITS rarity colour, bigger the rarer (a grey puff ... a gold chrysanthemum), sparks rain down as coins; the last, gold one floats down on a little parachute into the hero\'s hand.',
    weak: 'the early bursts are small dots far up; the cannon is a plain dark tube', port: 'easy: shell = sprite on a path; each burst a pre-made sheet per rarity scaled by whole numbers; parachute a sprite' }, function () {
    var T = B.show({ name: 'h_fireworks', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, CX = 204, BK = [], RARS = ['common', 'rare', 'rare', 'epic', 'legendary'];
    var BP = [[86, 44], [132, 34], [176, 42], [112, 30], [158, 54]], F = RARS.map(function (r, i) { return k + 1050 + i * 430 + (i === 4 ? 380 : 0); }), FLY = 280, LEG = F[4] + FLY, CATCH = LEG + 1000;
    T.over(k + 260, CATCH - 200, idleP);
    function cannon(X, g) { var rec = 0; F.forEach(function (f) { var a = g - f; if (a >= 0 && a < 120) rec = Math.max(rec, 3 * (1 - a / 120)); }); var x = CX + R(rec * 0.5), y = GY + R(rec * 0.2);
      B.inkPoly(X, [[x - 5, y - 6], [x + 3, y - 30], [x + 10, y - 28], [x + 4, y - 4]], '#3A3048'); B.polyFill(X, [[x - 3, y - 8], [x + 4, y - 28], [x + 6, y - 27], [x - 1, y - 7]], '#5A5068'); X.fillStyle = COL.goldD; pline(X, x - 1, y - 14, x + 6, y - 12, 2); pline(X, x + 2, y - 24, x + 8, y - 22, 1);
      B.inkPoly(X, [[x - 10, y - 4], [x + 10, y - 4], [x + 10, y + 1], [x - 10, y + 1]], COL.woodD); K6.ell(X, x - 6, y - 1, 3, 3, COL.ink); K6.ell(X, x - 6, y - 1, 2, 2, COL.wood); K6.ell(X, x + 6, y - 1, 3, 3, COL.ink); K6.ell(X, x + 6, y - 1, 2, 2, COL.wood); }
    lay(T, 'back', 0, 99999, function (X, g) { cannon(X, g); });
    // the sack hops into the cannon; the fuse burns
    lay(T, 'front', k, k + 620, function (X, g, a) { var p = K6.arcAt(g, k + 80, 520, FX - 4, GY - 20, CX + 6, GY - 30, 30); if (g < k + 80) p = [FX - 4, GY - 20]; K6.sack(X, p[0], p[1], 1.2); });
    lay(T, 'front', k + 650, F[0], function (X, g, a) { var u = a / (F[0] - k - 650), x = lerp(CX + 12, CX + 4, u), y = lerp(GY - 2, GY - 6, u); X.fillStyle = COL.ink; pline(X, CX + 4, GY - 6, CX + 12, GY - 2, 1); X.fillStyle = (Math.floor(g / 40) & 1) ? COL.fire : COL.pale; X.fillRect(R(x) - 1, R(y) - 2, 3, 3); });
    var ent = [];
    RARS.forEach(function (r, i) { var f = F[i], lv = RO.indexOf(r), b = BP[i], top = [CX + 6, GY - 30];
      c.shakes.push({ g: f, amp: 1 + (lv > 2 ? 1 : 0), dur: 100, dir: 'x' });
      c.fx.push({ type: 'puff', g0: f, x: top[0], y: top[1] - 2, n: 5, seed: f, r: 8, life: 380, cols: [COL.smokeL, COL.smoke] });
      lay(T, 'front', f, f + FLY, function (X, g, a) { var q = eo(a / FLY), x = lerp(top[0], b[0], q), y = lerp(top[1], b[1], q); X.fillStyle = M.RD[r]; for (var j = 1; j < 6; j++) { var qq = Math.max(0, q - j * 0.05); X.fillRect(R(lerp(top[0], b[0], qq)), R(lerp(top[1], b[1], qq)), 1, 2); } X.fillStyle = M.RC[r]; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = M.RL[r]; X.fillRect(R(x), R(y) - 1, 1, 1); });
      var bg = f + FLY, n = 14 + lv * 8, rad = 14 + lv * 11, life = 700 + lv * 150;
      lay(T, 'front', bg, bg + life, function (X, g, a) { var s = a / 1000, rr = rng(i + 3); for (var j = 0; j < n; j++) { var an = j / n * Math.PI * 2 + rr() * 0.2, sp = rad * (0.85 + rr() * 0.3) / 0.35, d = sp * (1 - Math.exp(-s / 0.12)) * 0.35, x = b[0] + Math.cos(an) * d, y = b[1] + Math.sin(an) * d + 30 * s * s * (1 + lv * 0.2);
          if (a > life * 0.7 && ((j + Math.floor(a / 50)) & 1)) continue; X.fillStyle = j & 1 ? M.RL[r] : M.RC[r]; X.fillRect(R(x), R(y), lv >= 3 ? 3 : 2, lv >= 3 ? 3 : 2); if (a < 200) { X.fillStyle = M.RD[r]; X.fillRect(R(x - Math.cos(an) * 3), R(y - Math.sin(an) * 3), 1, 1); } }
        if (lv >= 3 && a > 160 && a < 520) { var r2 = rad * 0.6 * eo((a - 160) / 360), rr2 = rng(9); for (j = 0; j < 14; j++) { var an2 = j / 14 * Math.PI * 2; X.fillStyle = (Math.floor(a / 40) + j) & 1 ? COL.pale : COL.gold; X.fillRect(R(b[0] + Math.cos(an2) * r2), R(b[1] + Math.sin(an2) * r2), 1, 1); } }
        if (a < 90) { X.fillStyle = M.RL[r]; disc(X, b[0], b[1], 2 + lv, 1); } });
      B.coinsTo(c, bg + 300, b[0], b[1] + 10, 2 + lv, { gap: 40, spread: rad });
      if (i < 4) toBook(T, bg + 120, b, r, ent);
    });
    c.dim = function (g) { return g < F[3] ? 0.15 : g < LEG + 900 ? 0.45 : Math.max(0, 0.45 - (g - LEG - 900) / 600); };
    c.stop(LEG, 140); c.slow(LEG + 140, 400, 0.5);
    lay(T, 'top', LEG, LEG + 400, function (X, g, a) { M.tint(X, M.RC.legendary, 0.25 * (1 - a / 400)); });
    c.word(LEG + 40, 'LEGENDARY!', { y: 22, col: M.RL.legendary, sh: M.RD.legendary, size: 84, dur: 1000 });
    // the parachute: the gold drop floats down into the hero's hand
    function chute(g) { var q = clamp((g - LEG - 200) / (CATCH - LEG - 200), 0, 1); return [lerp(BP[4][0], HX + 4, eo(q)) + Math.sin(g / 160) * 4 * (1 - q), lerp(BP[4][1] + 6, GY - 54, q)]; }
    lay(T, 'front', LEG + 200, CATCH, function (X, g) { var p = chute(g); X.fillStyle = COL.ink; pline(X, p[0] - 7, p[1] - 9, p[0], p[1], 1); pline(X, p[0] + 7, p[1] - 9, p[0], p[1], 1); B.inkPoly(X, [[p[0] - 9, p[1] - 9], [p[0] - 6, p[1] - 15], [p[0], p[1] - 17], [p[0] + 6, p[1] - 15], [p[0] + 9, p[1] - 9]], COL.pale); X.fillStyle = COL.red; X.fillRect(R(p[0]) - 2, R(p[1]) - 16, 4, 7); K6.orb(X, p[0], p[1] + 3, 'legendary', g, { r: 5 }); });
    T.over(CATCH - 200, CATCH + 700, function (g) { return { anim: 'victory', tick: clamp(Math.floor((g - CATCH + 200) / 70), 0, 5), x: HX, outline: g > CATCH && g < CATCH + 300 ? M.RC.legendary : null }; });
    lay(T, 'front', CATCH, CATCH + 500, function (X, g) { var h = T.anc(g).hand; K6.orb(X, h[0], h[1] - 4, 'legendary', g, { r: 5 }); });
    c.fx.push({ type: 'ring', g0: CATCH, x: HX + 4, y: GY - 50, r0: 4, r1: 30, th: 3, col: M.RC.legendary, col2: M.RL.legendary, life: 320 });
    toBook(T, CATCH + 500, function () { return T.anc(CATCH + 500).hand; }, 'legendary', ent);
    hbook(T, ent);
    c.dur = CATCH + 1300;
    return T.done([k - 200, k + 400, k + 800, F[0] + 150, F[0] + FLY + 120, F[1] + FLY + 150, F[2] + FLY + 200, F[3] + FLY + 220, F[4] + 100, LEG + 60, LEG + 300, LEG + 700, CATCH - 100, CATCH + 300, c.dur - 60], LEG + 300);
  });

  /* ================================================================ H2. THE NET */
  M.reg('h_net', { name: 'HAUL THE NET', cat: 'haul', rarity: 'epic', item: '5 DROPS + 2 FISH',
    idea: 'THE HAUL COMES FROM THE SEA, HEAVY: a dripping net is winched up from behind the rail, swung over the deck and dumped; drops and two flapping fish spill out, the drops hop into a ROW sorted cheapest to best, then pop open left to right, the last (purple) one with a hold; the fish flop back over the rail.',
    weak: 'the net mesh is a thin grid; the spill and the sort are quick and busy for a moment', port: 'easy: net frames (full, open), orbs on paths, column sprites per rarity, fish 2-frame flop' }, function () {
    var T = B.show({ name: 'h_net', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, ent = [];
    var RISE = k + 250, SWING = RISE + 650, DROP = SWING + 420, SPILL = DROP + 160, SORT = SPILL + 500, OPEN0 = SORT + 450, RARS = ['common', 'common', 'rare', 'rare', 'epic'];
    var OP = RARS.map(function (r, i) { return OPEN0 + i * 300 + (i === 4 ? 450 : 0); });
    T.over(k + 260, 99999, idleP);
    function netP(g) { if (g < SWING) { var q = eo(clamp((g - RISE) / 650, 0, 1)); return [204, lerp(116, 44, q)]; } if (g < DROP) { var u = eo((g - SWING) / 420); return [lerp(204, 156, u) + Math.sin(u * Math.PI) * 6, 44 - Math.sin(u * Math.PI) * 6]; } var d = clamp((g - DROP) / 160, 0, 1); return [156, lerp(44, GY - 10, d * d)]; }
    function net(X, g, open) { var p = netP(g), x = R(p[0]), y = R(p[1]); X.fillStyle = '#C8C0A8'; if (!open) pline(X, x, -4, x, y - 12, 1);
      if (!open) { M.ellI(X, x, y, 13, 11, '#5A4A3A'); X.save(); X.beginPath(); X.rect(x - 13, y - 11, 27, 23); X.clip(); var rr = rng(4); ['rare', 'common', 'epic', 'rare', 'common'].forEach(function (r, i) { K6.orb(X, x - 8 + i * 4 + rr() * 2, y - 2 + (i & 1) * 5, r, g, { r: 3, glow: false, spark: false }); }); X.fillStyle = '#B8C4D0'; K6.ell(X, x + 4, y + 6, 4, 2, '#B8C4D0'); X.restore();
        X.save(); X.beginPath(); X.ellipse(x, y, 13, 11, 0, 0, Math.PI * 2); X.clip(); X.fillStyle = '#C8B48C'; for (var d = -26; d < 26; d += 5) { pline(X, x + d, y - 11, x + d + 22, y + 11, 1); pline(X, x - d, y - 11, x - d - 22, y + 11, 1); } X.restore(); X.fillStyle = '#8A6A44'; X.fillRect(x - 5, y - 13, 11, 3);
        X.fillStyle = '#9FE8FF'; for (var j = 0; j < 4; j++) { var dy = ((g / 3 + j * 17) % 24); X.fillRect(x - 8 + j * 5, y + 11 + R(dy), 1, 2); } }
      else { X.fillStyle = '#C8B48C'; for (var d2 = -14; d2 < 14; d2 += 4) pline(X, x + d2, GY - 2, x + d2 + 6, GY, 1); } }
    lay(T, 'bg', RISE, SWING, function (X, g) { X.save(); X.beginPath(); X.rect(0, -10, W, 102); X.clip(); net(X, g); X.restore(); });
    lay(T, 'back', SWING, DROP + 160, function (X, g) { net(X, g); });
    lay(T, 'back', DROP + 160, OP[4] + 600, function (X, g) { net(X, g, true); });
    c.shakes.push({ g: DROP + 160, amp: 3, dur: 160, dir: 'xy' });
    c.fx.push({ type: 'parts', g0: DROP + 160, x: 156, y: GY - 2, n: 18, seed: 3, spd: [80, 180], ang: [-3.0, -0.1], grav: 600, life: 600, cols: ['#9FE8FF', '#5FD4FF', COL.pale], size: 1 });
    // the drops: spill (scatter), sort (hop into a row by rarity), open one by one
    var SC = [[134, GY - 3], [178, GY - 2], [146, GY - 1], [168, GY - 4], [158, GY - 2]], ROW = RARS.map(function (r, i) { return [122 + i * 18, GY - 5]; });
    var MAP = [1, 4, 0, 3, 2]; // spill slot -> row slot (the row is sorted cheapest first)
    function dP(i, g) { var slot = MAP.indexOf(i), s0 = SC[slot], from = [156, GY - 8];
      if (g < SORT) { var q = clamp((g - SPILL) / 380, 0, 1); return [lerp(from[0], s0[0], q), lerp(from[1], s0[1], q) - Math.sin(Math.PI * q) * 12]; }
      var u = clamp((g - SORT - i * 50) / 260, 0, 1); return [lerp(s0[0], ROW[i][0], u), lerp(s0[1], ROW[i][1], u) - Math.sin(Math.PI * u) * 10]; }
    RARS.forEach(function (r, i) { var op = OP[i];
      lay(T, 'front', SPILL, op, function (X, g) { var p = dP(i, g), tr = i === 4 && g > OP[3] + 150 ? (Math.floor(g / 30) & 1 ? 1 : -1) : 0; K6.orb(X, p[0] + tr, p[1], g < SORT ? 'common' : r, g, { r: 4 }); });
      lay(T, 'back', op, op + 500 + (i === 4 ? 300 : 0), function (X, g, a) { K6.column(X, ROW[i][0], r, a, 500 + (i === 4 ? 300 : 0), i === 4 ? 9 : 4); });
      openFx(c, op, ROW[i][0], ROW[i][1], r); B.coinsTo(c, op + 80, ROW[i][0], ROW[i][1], 1 + RO.indexOf(r) * 2, { gap: 40 });
      toBook(T, op + 220, ROW[i], r, ent); });
    c.dim = function (g) { return g > OP[3] + 150 && g < OP[4] + 700 ? 0.4 : 0; };
    c.stop(OP[4], 120); c.word(OP[4] + 20, 'EPIC!', { y: 22, col: M.RL.epic, sh: M.RD.epic, size: 84, dur: 900 });
    // two fish flop out of the net and back over the rail
    [0, 1].forEach(function (j) { var g0 = SPILL + j * 120; lay(T, 'front', g0, g0 + 1700, function (X, g, a) { var hops = Math.floor(a / 300), q = (a % 300) / 300, x0 = 156 + (j ? 8 : -6) + hops * (j ? 14 : 12), y = GY - 2 - Math.sin(Math.PI * q) * (10 + hops * 6), x = x0 + q * (j ? 14 : 12); if (a > 1200) { var f = (a - 1200) / 500; y = lerp(y, 120, f); x += f * 20; if (y > 100) return; }
      var fl = (Math.floor(a / 80) & 1), d = j ? 1 : -1; K6.ell(X, x, y, 5, 3, COL.ink); K6.ell(X, x, y, 4, 2, j ? '#B8C4D0' : '#FF9A5A'); X.fillStyle = COL.ink; B.polyFill(X, [[x - d * 4, y], [x - d * 8, y - 3 - fl], [x - d * 8, y + 3 + fl]], j ? '#8A96A8' : '#C86A3A'); X.fillStyle = COL.ink; X.fillRect(R(x + d * 2), R(y) - 1, 1, 1); }); });
    hbook(T, ent);
    c.dur = OP[4] + 1300;
    return T.done([k - 200, RISE + 200, RISE + 550, SWING + 200, DROP + 170, SPILL + 250, SORT + 300, OP[0] + 60, OP[2] + 60, OP[3] + 60, OP[3] + 400, OP[4] + 40, OP[4] + 300, c.dur - 60], OP[4] + 60);
  });

  /* ================================================================ H3. CARD FAN */
  M.reg('h_cards', { name: 'CARD FAN', cat: 'haul', rarity: 'legendary', item: '5 DROPS: C R R E L',
    idea: 'THE HAUL IS A HAND OF CARDS: five face-down cards fan out in an arc over the deck; they flip one by one from the left, each face is its rarity colour; the last card shivers for a beat (gold light leaks from its edges) and flips to GOLD; then the whole hand fans closed and flies into the book.',
    weak: 'cards are 15 px: at phone size the faces read by colour, not by the item on them; the shiver is a 1 px jitter', port: 'easy: card back + 5 face sprites, rotated; the flip = width tween to 0 and back with a sprite swap at the middle' }, function () {
    var T = B.show({ name: 'h_cards', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, ent = [], RARS = ['common', 'rare', 'rare', 'epic', 'legendary'];
    var FAN = k + 300, FL = [0, 1, 2, 3, 4].map(function (i) { return FAN + 650 + i * 380 + (i === 4 ? 650 : 0); }), CLOSE = FL[4] + 1300, CXp = 172, CYp = 126, RAD = 62;
    T.over(k + 260, 99999, idleP);
    function cardPose(i, g) { var spread = eo(clamp((g - FAN) / 400, 0, 1)) * (g > CLOSE ? 1 - eo(clamp((g - CLOSE) / 250, 0, 1)) : 1), an = (-36 + i * 18) * Math.PI / 180 * spread, rise = eo(clamp((g - k) / 300, 0, 1));
      var x = CXp + Math.sin(an) * RAD, y = lerp(GY - 10, CYp - Math.cos(an) * RAD, rise); return { x: x, y: y, an: an }; }
    function card(X, p, w, face, rar, g, glow) { var hw = 8 * w, hh = 11, ca = Math.cos(p.an), sa = Math.sin(p.an); function T2(u, v) { return [p.x + u * ca - v * sa, p.y + u * sa + v * ca]; }
      if (glow) { X.fillStyle = M.RC[rar]; B.polyFill(X, [T2(-hw - 3, -hh - 3), T2(hw + 3, -hh - 3), T2(hw + 3, hh + 3), T2(-hw - 3, hh + 3)], M.RC[rar]); }
      B.inkPoly(X, [T2(-hw, -hh), T2(hw, -hh), T2(hw, hh), T2(-hw, hh)], face ? M.RC[rar] : '#131C40');
      if (w < 0.3) return;
      if (!face) { B.polyFill(X, [T2(-hw + 2, -hh + 2), T2(hw - 2, -hh + 2), T2(hw - 2, hh - 2), T2(-hw + 2, hh - 2)], '#26306A'); var a1 = T2(0, -5), a2 = T2(0, 5); X.fillStyle = COL.gold; pline(X, a1[0], a1[1], a2[0], a2[1], 1); var b1 = T2(-3, -2), b2 = T2(3, -2); pline(X, b1[0], b1[1], b2[0], b2[1], 1); var c1 = T2(-4, 3), c2 = T2(0, 6), c3 = T2(4, 3); pline(X, c1[0], c1[1], c2[0], c2[1], 1); pline(X, c2[0], c2[1], c3[0], c3[1], 1); }
      else { B.polyFill(X, [T2(-hw + 2, -hh + 2), T2(hw - 2, -hh + 2), T2(hw - 2, hh - 2), T2(-hw + 2, hh - 2)], M.RD[rar]); var o = T2(0, -1); K6.orb(X, o[0], o[1], rar, g, { r: 4, glow: false }); var s1 = T2(-hw + 2, hh - 3), s2 = T2(hw - 2, hh - 3); X.fillStyle = M.RL[rar]; pline(X, s1[0], s1[1], s2[0], s2[1], 1); } }
    lay(T, 'front', k, CLOSE + 260, function (X, g) { RARS.forEach(function (r, i) { var p = cardPose(i, g), f = FL[i], w = 1, face = g >= f; if (g >= f - 80 && g < f + 80) { var u = (g - f + 80) / 160; w = Math.abs(Math.cos(u * Math.PI)); face = u >= 0.5; }
        if (i === 4 && g > FL[3] + 250 && g < f - 80) { p.x += (Math.floor(g / 30) & 1) ? 1 : -1; } card(X, p, Math.max(0.08, w), face, r, g, i === 4 && g > FL[3] + 350 && (g < f || g > f + 80) && (Math.floor(g / 90) & 1)); }); });
    lay(T, 'back', FL[4], CLOSE, function (X, g) { var p = cardPose(4, g); M.rays(X, p.x, p.y, 8, 56, 12, g / 900, M.RD.legendary, 0.12, M.RC.legendary); });
    RARS.forEach(function (r, i) { var p = cardPose(i, FL[i] + 200); openFx(c, FL[i] + 80, p.x, p.y, r); B.coinsTo(c, FL[i] + 200, p.x, p.y, 1 + RO.indexOf(r) * 2, { gap: 40 }); });
    c.dim = function (g) { return g > FL[3] + 300 && g < CLOSE ? 0.45 : 0; };
    c.stop(FL[4] + 80, 140); c.shakes.push({ g: FL[4] + 80, amp: 4, dur: 220, dir: 'xy' });
    lay(T, 'top', FL[4] + 80, FL[4] + 480, function (X, g, a) { M.tint(X, M.RC.legendary, 0.25 * (1 - a / 400)); });
    c.word(FL[4] + 100, 'LEGENDARY!', { y: 22, col: M.RL.legendary, sh: M.RD.legendary, size: 84, dur: 1000 });
    RARS.forEach(function (r, i) { toBook(T, CLOSE + 260 + i * 70, [CXp, CYp - RAD], r, ent); });
    hbook(T, ent);
    c.dur = CLOSE + 260 + 5 * 70 + 900;
    return T.done([k - 200, k + 250, FAN + 200, FAN + 500, FL[0] + 100, FL[1] + 100, FL[2] + 100, FL[3] + 100, FL[3] + 500, FL[4] - 60, FL[4] + 100, FL[4] + 600, CLOSE + 150, CLOSE + 500, c.dur - 60], FL[4] + 250);
  });

  /* ================================================================ H4. PINATA SACK */
  M.reg('h_pinata', { name: 'BEAT THE SACK', cat: 'haul', rarity: 'legendary', item: '5 DROPS: C R R E L',
    idea: 'THE PLAYER\'S OWN STRING OPENS THE HAUL: the sack hangs from the yard instead of a foe; every hit of the hero\'s normal combo knocks coins out and tears it more (it swings wilder); the third hit bursts it, the drops rain down, and the gold one falls slowest in its own light into his hand.',
    weak: 'the sack is a foe-sized bag on a rope: in a still it may read as a punching bag, not loot; the tears are dark lines', port: 'easy: sack frames (whole, torn 1/2, burst) rotated about the rope top; orbs on paths; gold column sprite' }, function () {
    var T = B.show({ name: 'h_pinata', reel: 'dash', dx: 400, kill: false, victAfter: 99999, dur: 9000 }), c = T.c, ent = [], SX = 124, TOPY = -2, LEN = 84, HITS = T.ct, BURST = HITS[2], RARS = ['common', 'rare', 'rare', 'epic', 'legendary'];
    function ang(g) { var a = 0; HITS.forEach(function (h, i) { var d = g - h; if (d > 0 && (i < 2 || d < 0)) a += (0.22 + i * 0.1) * Math.exp(-d / 600) * Math.sin(d / 120); }); return a; }
    function sackP(g) { var a = ang(g); return [SX + Math.sin(a) * LEN, TOPY + Math.cos(a) * LEN]; }
    lay(T, 'back', 0, BURST, function (X, g) { var p = sackP(g); X.fillStyle = '#C8C0A8'; pline(X, SX, TOPY, p[0], p[1] - 14, 1); K6.sack(X, p[0], p[1] + 8, 2.1);
      var n = 0; HITS.forEach(function (h) { if (g >= h) n++; }); X.fillStyle = COL.ink; if (n >= 1) { pline(X, p[0] + 4, p[1] - 6, p[0] + 9, p[1] - 1, 1); pline(X, p[0] + 9, p[1] - 1, p[0] + 6, p[1] + 3, 1); } if (n >= 2) { pline(X, p[0] - 7, p[1] + 1, p[0] - 2, p[1] + 5, 1); pline(X, p[0] - 2, p[1] + 5, p[0] - 5, p[1] + 9, 1); X.fillStyle = COL.gold; X.fillRect(R(p[0]) - 4, R(p[1]) + 4, 2, 2); } });
    HITS.forEach(function (h, i) { var p = sackP(h); c.stop(h, i === 2 ? 150 : 60); c.shakes.push({ g: h, amp: i === 2 ? 5 : 1, dur: 120 + i * 60, dir: 'x' }); c.fx.push({ type: 'star', g0: h, x: p[0] - 6, y: p[1], L: i === 2 ? 22 : 9, col: COL.gold, life: 120 });
      c.fx.push({ type: 'parts', g0: h, x: p[0], y: p[1], n: 4 + i * 4, seed: h, spd: [80, 200], ang: [-2.8, -0.3], grav: 600, life: 500, cols: [COL.gold, COL.pale, COL.goldD], size: 2 }); B.coinsTo(c, h + 60, p[0], p[1], 2 + i * 2, { gap: 35 }); });
    var bp = sackP(BURST);
    c.fx.push({ type: 'parts', g0: BURST, x: bp[0], y: bp[1], n: 14, seed: 7, spd: [100, 240], ang: [-3.1, 0.05], grav: 600, life: 700, cols: ['#B08850', '#D8B478', '#7A5830'], size: 3 });
    c.fx.push({ type: 'ring', g0: BURST, x: bp[0], y: bp[1], r0: 6, r1: 46, th: 3, col: COL.gold, col2: COL.pale, life: 320 });
    // the rain: four drops fall fast and bounce, the gold one floats down slowest in its column, into his hand
    var LAND = [], VX = [-60, 70, -30, 40];
    RARS.forEach(function (r, i) { if (i === 4) return; var land = BURST + 380 + i * 60; LAND.push(land);
      lay(T, 'front', BURST, land + 400, function (X, g, a) { var s = Math.min(a, land - BURST) / 1000, x = bp[0] + VX[i] * s, y = bp[1] - 80 * s + 500 * s * s; if (g > land) { var b = (g - land) / 1000; y = GY - 4 - Math.abs(Math.sin(b * 12)) * 6 * Math.max(0, 1 - b * 3); } else y = Math.min(y, GY - 4); K6.orb(X, x, y, g > land ? r : 'common', g, { r: 4 }); });
      var lx = bp[0] + VX[i] * (land - BURST) / 1000; openFx(c, land, lx, GY - 4, r); toBook(T, land + 400, [lx, GY - 4], r, ent); });
    var GOLD = BURST + 1500, HAND = GOLD + 300;
    function gP(g) { var q = clamp((g - BURST) / (GOLD - BURST), 0, 1); return [lerp(bp[0], HX + 6, eo(q)), lerp(bp[1] - 10, GY - 56, q) + Math.sin(g / 120) * 2]; }
    lay(T, 'back', BURST + 200, GOLD + 200, function (X, g, a) { var p = gP(g); K6.column(X, p[0], 'legendary', Math.min(a, 600), 1600, 6); });
    lay(T, 'front', BURST, GOLD, function (X, g) { var p = gP(g); K6.orb(X, p[0], p[1], g > BURST + 500 ? 'legendary' : g > BURST + 300 ? 'epic' : 'rare', g, { r: 6 }); });
    c.slow(BURST + 300, 700, 0.5); c.dim = function (g) { return g > BURST + 300 && g < HAND + 400 ? 0.4 : 0; };
    c.word(BURST + 520, 'LEGENDARY!', { y: 22, col: M.RL.legendary, sh: M.RD.legendary, size: 84, dur: 1100 });
    T.over(T.vict, GOLD - 150, function (g) { return { anim: 'idle', tick: 0, x: HX }; });
    T.over(GOLD - 150, HAND + 600, function (g) { return { anim: 'victory', tick: clamp(Math.floor((g - GOLD + 150) / 70), 0, 5), x: HX, outline: g > GOLD && g < GOLD + 300 ? M.RC.legendary : null }; });
    T.over(HAND + 600, 99999, idleP);
    lay(T, 'front', GOLD, HAND + 400, function (X, g) { var h = T.anc(g).hand; K6.orb(X, h[0], h[1] - 4, 'legendary', g, { r: 6 }); });
    c.fx.push({ type: 'ring', g0: GOLD, x: HX + 4, y: GY - 50, r0: 4, r1: 30, th: 3, col: M.RC.legendary, col2: M.RL.legendary, life: 320 });
    toBook(T, HAND + 400, function () { return T.anc(HAND + 400).hand; }, 'legendary', ent);
    hbook(T, ent);
    c.dur = HAND + 1300;
    return T.done([200, HITS[0] + 10, HITS[1] + 10, HITS[1] + 200, BURST + 5, BURST + 150, BURST + 350, BURST + 600, BURST + 1000, GOLD - 100, GOLD + 100, HAND + 500, c.dur - 60], BURST + 5);
  });

  /* ================================================================ H5. KEG TAP */
  M.reg('h_keg', { name: 'TAP THE KEG', cat: 'haul', rarity: 'epic', item: 'COINS + 3 DROPS + 1 EPIC',
    idea: 'THE HAUL POURS: a cargo keg drops onto the deck, the hero slices its tap off and a fountain of coins arcs straight into the counter for two seconds; drops ride the stream one at a time (it glows their colour while they pass) and peel off to the book; the keg runs dry, hiccups, shakes... and spits out one big purple last drop.',
    weak: 'the stream is a dotted arc of coins over the sky (busy at the top right); the keg is a plain barrel', port: 'easy: coins as a pool of sprites moved along one curve; keg frames (whole, tapless, squash); a ribbon sprite tinted per drop' }, function () {
    var T = B.show({ name: 'h_keg', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, ent = [], KX = 170;
    var FALL = k + 150, LANDK = FALL + 260, DASH = LANDK + 300, CUT = DASH + 150, P0 = CUT + 60, P1 = P0 + 2000, LAST = P1 + 700;
    var RIDE = [[P0 + 250, 'common'], [P0 + 800, 'rare'], [P0 + 1350, 'rare']];
    T.over(k + 260, DASH, idleP);
    T.over(DASH, CUT + 300, function (g) { var a = g - DASH; if (a < 100) return { anim: 'dash', tick: 0, x: lerp(HX, 136, eo(a / 100)), sx: 1.1, sy: 0.94 }; var b = g - DASH - 100; return { anim: 'attack', tick: b < 40 ? 0 : b < 80 ? 2 : 4, x: 138, trail: COL.cyan }; });
    T.over(CUT + 300, CUT + 500, function (g) { return { anim: 'walkin', tick: Math.floor(g / 70) & 3, x: lerp(138, HX, (g - CUT - 300) / 200) }; });
    T.over(CUT + 500, 99999, idleP);
    function keg(X, g) { var y = g < LANDK ? lerp(-30, GY, ei(clamp((g - FALL) / 260, 0, 1))) : GY, sq = 0, tr = 0; if (g >= LANDK && g < LANDK + 120) sq = 2 * (1 - (g - LANDK) / 120);
      if (g > P1 + 200 && g < LAST) { tr = (Math.floor(g / 30) & 1) ? 1 : -1; sq = g > LAST - 120 ? 2 : 0; } if (g >= LAST && g < LAST + 150) sq = -2;
      var x = KX + tr, h = 26 - sq, w = 11 + (sq > 0 ? 1 : 0); M.ellI(X, x, y - h / 2, w, h / 2, '#8A5A34'); X.fillStyle = '#A8723E'; X.fillRect(x - w + 3, R(y - h + 2), 4, h - 4); X.fillStyle = '#4A2E1A'; [0.22, 0.78].forEach(function (f) { X.fillRect(x - w, R(y - h * f) - 1, 2 * w + 1, 2); }); X.fillStyle = '#6B4428'; X.fillRect(x - w + 1, R(y - h * 0.5), 2 * w - 1, 1);
      if (g < CUT) { X.fillStyle = COL.ink; X.fillRect(x - w - 5, R(y - 12), 6, 4); X.fillStyle = COL.goldD; X.fillRect(x - w - 4, R(y - 11), 5, 2); X.fillRect(x - w - 5, R(y - 15), 2, 4); } else { X.fillStyle = COL.ink; X.fillRect(x - w - 1, R(y - 12), 3, 3); } }
    lay(T, 'back', FALL, 99999, function (X, g) { keg(X, g); });
    c.shakes.push({ g: LANDK, amp: 3, dur: 160, dir: 'xy' }); c.fx.push({ type: 'dust', g0: LANDK, x: KX, y: GY, n: 8, seed: 2, dir: 1, life: 400 });
    c.stop(CUT, 80); c.fx.push({ type: 'star', g0: CUT, x: KX - 14, y: GY - 12, L: 12, col: COL.gold, life: 120 });
    lay(T, 'front', CUT, CUT + 600, function (X, g, a) { var s = a / 1000; X.fillStyle = COL.goldD; X.fillRect(R(KX - 16 - 60 * s), R(GY - 14 - 120 * s + 400 * s * s), 3, 2); });
    var SP = [KX - 13, GY - 11], CT = [W - 17, 11];
    function bez(s) { var c1 = [SP[0] - 30, -14]; return [(1 - s) * (1 - s) * SP[0] + 2 * (1 - s) * s * c1[0] + s * s * CT[0], (1 - s) * (1 - s) * SP[1] + 2 * (1 - s) * s * c1[1] + s * s * CT[1]]; }
    function riding(g) { var r = null; RIDE.forEach(function (rd) { if (g >= rd[0] && g < rd[0] + 520) r = rd; }); return r; }
    lay(T, 'front', P0, P1 + 300, function (X, g, a) { var on = g < P1, rd = riding(g), n = 22;
      if (rd) { X.fillStyle = M.RC[rd[1]]; for (var q = 0; q < 40; q++) { var p0 = bez(q / 40); X.fillRect(R(p0[0]) - 1, R(p0[1]) - 1, 3, 3); } }
      if (on) { for (var q2 = 0; q2 < 60; q2++) { var pa = bez(q2 / 60), pb = bez((q2 + 1) / 60), w2 = q2 < 6 ? 4 : 3; X.fillStyle = COL.goldD; pline(X, pa[0], pa[1] + 1, pb[0], pb[1] + 1, w2); X.fillStyle = (Math.floor(g / 60 + q2) % 6) ? COL.gold : COL.pale; pline(X, pa[0], pa[1], pb[0], pb[1], w2 - 2 || 1); } X.fillStyle = COL.pale; var r7 = rng(Math.floor(g / 50)); for (var q3 = 0; q3 < 5; q3++) X.fillRect(R(SP[0] - 2 - r7() * 6), R(SP[1] - r7() * 6), 1, 1); }
      n = 30; for (var i = 0; i < n; i++) { var s = ((a / 900) + i / n) % 1, born = a - s * 900; if (!on && born > P1 - P0) continue; if (born < 0) continue; var p = bez(s); K6.coin(X, p[0], p[1], g, i); } });
    // the counter really counts: one coin per 60 ms of pour
    for (var gq = P0 + 900; gq < P1 + 900; gq += 60) { c.coinsIn = c.coinsIn || []; B.counter(c, c.cnt0 || 120); c.coinsIn.push(gq); }
    RIDE.forEach(function (rd, i) { lay(T, 'front', rd[0], rd[0] + 520, function (X, g, a) { var s = a < 260 ? 0.42 * eo(a / 260) : 0.42, p = bez(s); if (a >= 260) { var q = (a - 260) / 260; p = [lerp(p[0], 14, ei(q)), lerp(p[1], 14, ei(q))]; } K6.orb(X, p[0], p[1], rd[1], g, { r: 4 }); }); var top = bez(0.42); openFx(c, rd[0] + 260, top[0], top[1], rd[1]); ent.push([rd[0] + 520, rd[1]]); });
    // dry: a hiccup (a single coin), then the shake and the big last drop
    lay(T, 'front', P1 + 100, P1 + 500, function (X, g, a) { var s = a / 1000; K6.coin(X, SP[0] - 20 * s, SP[1] - 40 * s + 300 * s * s, g, 0); });
    c.dim = function (g) { return g > P1 + 200 && g < LAST + 800 ? 0.4 : 0; };
    c.stop(LAST, 130); c.shakes.push({ g: LAST, amp: 4, dur: 220, dir: 'xy' });
    function lP(g) { var q = clamp((g - LAST) / 400, 0, 1); return [lerp(SP[0], 140, q), lerp(SP[1], 56, eo(q)) - Math.sin(Math.PI * q) * 10]; }
    lay(T, 'back', LAST, LAST + 900, function (X, g, a) { var p = lP(g); M.rays(X, p[0], p[1], 6, 40, 10, g / 900, M.RD.epic, 0.12, M.RC.epic); });
    lay(T, 'front', LAST, LAST + 900, function (X, g, a) { var p = lP(g); K6.orb(X, p[0], p[1], 'epic', g, { r: 8 }); });
    c.fx.push({ type: 'ring', g0: LAST, x: SP[0], y: SP[1], r0: 4, r1: 40, th: 3, col: M.RC.epic, col2: M.RL.epic, life: 360 });
    c.word(LAST + 30, 'EPIC!', { y: 22, col: M.RL.epic, sh: M.RD.epic, size: 84, dur: 1000 });
    toBook(T, LAST + 900, [140, 56], 'epic', ent);
    hbook(T, ent);
    c.dur = LAST + 1900;
    return T.done([k - 200, FALL + 150, LANDK + 50, CUT + 10, P0 + 300, RIDE[0][0] + 260, RIDE[1][0] + 260, RIDE[2][0] + 100, P1 - 100, P1 + 300, LAST - 60, LAST + 60, LAST + 500, c.dur - 60], RIDE[1][0] + 270);
  });
})();
