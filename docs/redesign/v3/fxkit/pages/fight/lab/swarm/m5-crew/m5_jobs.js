/* M5 CREW AS HELPERS: THE EIGHT JOBS (brainstorm 25 lane M5). One mate, one job, one place in the loot chain. Mates are half the hero's size and live at the rail.
   Every clip: the hero's normal string kills a foe (m5base showreel), the mate NOTICES (a "!" or a glint: anticipation), DOES the job (the action), the result FLIES to
   where it is kept (the counter), the mate goes back (settle). */
(function () {
  'use strict';
  var E = DJ, B = window.M5B, M = window.M5, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, px = E.px, RY = M.RY;
  function lay(T, layer, g0, g1, fn) { T.paint(function (X, g, t, L) { if (L === layer && g >= g0 && g < g1) fn(X, g, g - g0); }); }
  function headOf(id, p) { var a = M.manc(id, p); return [a.head[0], a.head[1] - 10]; }

  /* ================================================================ 1. ORO: the mid-air shot that upgrades a drop */
  M.reg('oro_shot', { name: 'MID-AIR SHOT', cat: 'job', rarity: 'epic', mate: 'ORO . GUNNER', idea: 'UPGRADE BY A SKILL SHOT: the drop pops up blue, time slows, Oro tracks it with his deck cannon and hits it at the top of its arc: the shell breaks and it is EPIC inside (one honest step up).',
    weak: 'the aim line is a 1 px dotted line; Oro is small, so the cannon reads mostly by the muzzle burst', port: 'easy: orb sprites per rarity, a shell-break sheet, a dotted line as 8 small dots; slow motion = the fight clock at 0.3' }, function () {
    var T = B.show({ name: 'oro_shot', reel: 'stand', victAfter: 260, dur: 3300 }), c = T.c, k = T.kill, OX = 208, FIRE = k + 440, ox = [178, 34];
    c.slow(k + 240, 200, 0.3);
    c.stop(FIRE, 130);
    c.shakes.push({ g: FIRE, amp: 2, dur: 140, dir: 'x' });
    function oro(g) { if (g < k + 150) return M.idleAt(OX, g, true); if (g < FIRE) return { anim: 'attack', tick: 0, x: OX, flip: true }; if (g < FIRE + 70) return { anim: 'attack', tick: 2, x: OX + 2, flip: true }; if (g < FIRE + 240) return { anim: 'attack', tick: 4, x: OX + 3 - (g - FIRE - 70) / 60, flip: true };
      if (g > k + 1100 && g < k + 1700) return { anim: 'victory', tick: Math.min(5, Math.floor((g - k - 1100) / 70)), x: OX, flip: true }; return M.idleAt(OX, g, true); }
    M.rail(T, [['oro', OX, true]], function (id, g) { return oro(g); });
    function orbAt(g) { if (g < k + 40) return null; if (g < FIRE + 20) { var q = eo(clamp((g - k - 40) / 400, 0, 1)); return [lerp(FX - 4, ox[0], q), lerp(GY - 34, ox[1], q)]; }
      var a = g - FIRE - 20; if (a < 330) { var u = a / 330; return [lerp(ox[0], 172, u), ox[1] + (GY - 6 - ox[1]) * u * u]; } var b = a - 330; return [172, GY - 6 - Math.abs(Math.sin(b / 80)) * 6 * Math.max(0, 1 - b / 300)]; }
    lay(T, 'front', k + 40, k + 1150, function (X, g) { var p = orbAt(g); M.orb(X, p[0], p[1], g < FIRE + 20 ? 'rare' : 'epic', g, { r: g < FIRE + 20 ? 4 : 5 }); });
    // the aim: a dotted line from the muzzle to the orb, a ring closing on it
    lay(T, 'front', k + 170, FIRE, function (X, g, a) { var mu = M.manc('oro', oro(g)).hand, p = orbAt(g), n = 9; X.fillStyle = (Math.floor(g / 40) & 1) ? COL.red : COL.pale;
      for (var i = 1; i < n; i++) { var q = i / n; if ((i + Math.floor(g / 50)) % 2) X.fillRect(R(lerp(mu[0] - 4, p[0], q)), R(lerp(mu[1] - 1, p[1], q)), 2, 1); }
      var r = R(lerp(14, 7, eo(a / (FIRE - k - 170)))); X.fillStyle = COL.red; ring(X, p[0], p[1], r, 1, 1, 1); X.fillRect(R(p[0]) - r - 3, R(p[1]), 4, 1); X.fillRect(R(p[0]) + r, R(p[1]), 4, 1); X.fillRect(R(p[0]), R(p[1]) - r - 3, 1, 4); });
    lay(T, 'front', k + 60, k + 420, function (X, g, a) { var p = M.manc('oro', oro(g)).head; M.bang(X, p[0], p[1] - 6, a); });
    // the shot: muzzle burst, a tracer, the shell breaks
    lay(T, 'front', FIRE, FIRE + 90, function (X, g, a) { var mu = M.manc('oro', oro(FIRE)).hand; X.fillStyle = COL.fire; disc(X, mu[0] - 4, mu[1] - 1, a < 40 ? 5 : 3, 1); X.fillStyle = COL.pale; disc(X, mu[0] - 4, mu[1] - 1, a < 40 ? 3 : 1, 1);
      if (a < 60) { X.fillStyle = COL.gold; pline(X, mu[0] - 6, mu[1] - 1, ox[0] + 4, ox[1] + 1, 2); X.fillStyle = COL.pale; pline(X, mu[0] - 6, mu[1] - 1, ox[0] + 4, ox[1] + 1, 1); } });
    c.fx.push({ type: 'star', g0: FIRE + 10, x: ox[0], y: ox[1], L: 18, col: M.RARC.epic, life: 180 });
    c.fx.push({ type: 'ring', g0: FIRE + 10, x: ox[0], y: ox[1], r0: 4, r1: 26, th: 3, col: M.RARC.epic, col2: M.RARL.epic, life: 320 });
    c.fx.push({ type: 'parts', g0: FIRE + 10, x: ox[0], y: ox[1], n: 12, seed: 41, spd: [80, 200], ang: [-3.1, 0.1], grav: 420, life: 520, cols: [M.RARC.rare, M.RARL.rare, M.RARD.rare], streak: 0.03, size: 2 });
    c.word(FIRE + 30, 'EPIC!', { x: 150, y: 16, col: M.RARL.epic, sh: M.RARD.epic, size: 89, dur: 760 });
    B.coinsTo(c, k + 1150, 172, GY - 8, 7, { gap: 40 });
    c.fx.push({ type: 'ring', g0: k + 1150, x: 172, y: GY - 6, r0: 3, r1: 12, th: 2, col: M.RARC.epic, life: 200 });
    M.plate(T, 'oro', k + 120, 1100, function (g) { return M.manc('oro', oro(g)).head; });
    return T.done([k - 300, k + 100, k + 200, k + 330, FIRE - 10, FIRE + 25, FIRE + 200, k + 900, k + 1250, k + 1600], FIRE + 25);
  });

  /* ================================================================ 2. BRAKKA: the shipwright's patch (the world breaks, the mate mends it, the mend pays) */
  M.reg('brakka_patch', { name: "SHIPWRIGHT'S PATCH", cat: 'job', rarity: 'rare', mate: 'BRAKKA . SHIPWRIGHT', idea: 'THE WORLD BREAKS AND IS MENDED: the killing blow snaps a plank (a real hole in the deck); Brakka stomps over and nails a new plank in three bangs; the bent nails pop out as coins.',
    weak: 'the hole is a small dark slot at phone size; Brakka walks a few frames in front of the foe line', port: 'easy: 4 plank states swapped (whole, broken, 1/3, 2/3, new), nail coins' }, function () {
    var T = B.show({ name: 'brakka_patch', reel: 'stand', victAfter: 260, dur: 3300, kill: { dmg: 38, shake: 5, stop: 140, launch: [260, -420, 11] } }), c = T.c, k = T.kill, HX0 = 100, HX1 = 134, BX = 184, bangs = [k + 760, k + 960, k + 1160];
    c.fx.push({ type: 'debris', g0: k, x: 117, y: GY + 2, n: 16, seed: 77, spd: [120, 300], ang: [-2.8, -0.4], grav: 900, life: 700, cols: [COL.wood, COL.woodL, COL.woodD, COL.dust], size: 2 });
    c.fx.push({ type: 'crack', g0: k, x: 117, y: GY + 3, n: 6, r: 26, seed: 5, life: 700 });
    lay(T, 'front', k, k + 700, function (X, g, a) { var s = a / 1000, x = 117 + 70 * s, y = GY + 2 - 260 * s + 600 * s * s; if (y > H + 10) return; X.save(); X.translate(R(x), R(y)); X.rotate(Math.floor(a / 50) * 0.5); X.fillStyle = COL.ink; X.fillRect(-11, -3, 22, 6); X.fillStyle = COL.woodL; X.fillRect(-10, -2, 20, 4); X.fillStyle = COL.woodD; X.fillRect(-10, 1, 20, 1); X.fillRect(4, -2, 1, 4); X.restore(); });
    function done(g) { var n = 0; bangs.forEach(function (b) { if (g >= b) n++; }); return n; }
    // the plank: whole -> a hole -> filled a third per bang (new wood with gold nail heads) -> it flashes gold
    lay(T, 'back', k, 99999, function (X, g) { var n = done(g), y = GY + 2, w = HX1 - HX0;
      X.fillStyle = COL.ink; X.fillRect(HX0 - 1, y - 1, w + 2, 8); X.fillStyle = '#05030A'; X.fillRect(HX0, y, w, 6); X.fillStyle = '#2A4A80'; X.fillRect(HX0 + 3, y + 3, w - 6, 1);
      X.fillStyle = COL.woodL; for (var i = 0; i < 6; i++) { X.fillRect(HX0 + (i * 5) % w, y - 1 + (i & 1), 2, 2); X.fillRect(HX0 - 1 + (i & 1), y + i % 5, 2, 1); X.fillRect(HX1 - 1 - (i & 1), y + (i * 3) % 5, 2, 1); }
      var fw = R(w * n / 3); if (fw > 0) { var flash = n === 3 && g - bangs[2] < 120; X.fillStyle = flash ? COL.gold : '#B88A50'; X.fillRect(HX0, y, fw, 6); X.fillStyle = flash ? COL.pale : '#D8AA68'; X.fillRect(HX0, y, fw, 1); X.fillStyle = '#7A5428'; X.fillRect(HX0, y + 5, fw, 1);
        X.fillStyle = COL.gold; for (var j = 0; j < n; j++) { X.fillRect(HX0 + 4 + j * 11, y + 2, 2, 2); X.fillRect(HX0 + 8 + j * 11, y + 2, 2, 2); } } });
    function bk(g) { var a = g - k;
      if (a < 280) return M.idleAt(BX, g, true);
      if (a < 640) { var q = (a - 280) / 360; return { anim: 'walkin', tick: Math.floor(g / 70) & 3, x: lerp(BX, HX1 + 10, q), y: lerp(RY, GY + 14, q), flip: true, ground: lerp(RY, GY + 14, q) }; }
      if (a < 1300) { var bt = null; bangs.forEach(function (b) { if (g >= b - 160 && g < b + 120) bt = b; }); var tk = bt === null ? 0 : (g < bt - 40 ? 0 : g < bt ? 2 : 4); return { anim: 'attack', tick: tk, x: HX1 + 8, y: GY + 14, flip: true, ground: GY + 14 }; }
      if (a < 1750) return { anim: 'victory', tick: Math.min(5, Math.floor((a - 1300) / 70)), x: HX1 + 8, y: GY + 14, flip: true, ground: GY + 14 };
      if (a < 2100) { var q2 = (a - 1750) / 350; return { anim: 'walkin', tick: Math.floor(g / 70) & 3, x: lerp(HX1 + 8, BX, q2), y: lerp(GY + 14, RY, q2), ground: lerp(GY + 14, RY, q2) }; }
      return M.idleAt(BX, g, true); }
    M.rail(T, [['brakka', BX, true]], function (id, g) { var a = g - k; return a >= 280 && a < 2100 ? null : bk(g); });
    M.front(T, 'brakka', function (g) { var a = g - k; return a >= 280 && a < 2100 ? bk(g) : null; });
    lay(T, 'front', k + 100, k + 380, function (X, g, a) { var p = M.manc('brakka', bk(g)).head; M.bang(X, p[0], p[1] - 6, a); });
    bangs.forEach(function (b, i) { c.stop(b, i === 2 ? 110 : 50); c.shakes.push({ g: b, amp: i === 2 ? 3 : 1, dur: 120, dir: 'x' });
      c.fx.push({ type: 'star', g0: b, x: HX0 + 6 + i * 11, y: GY + 3, L: i === 2 ? 16 : 10, col: COL.gold, life: 120 });
      c.fx.push({ type: 'parts', g0: b, x: HX0 + 6 + i * 11, y: GY + 2, n: 6, seed: b, spd: [60, 160], ang: [-2.8, -0.3], grav: 700, life: 300, cols: [COL.gold, COL.pale, COL.orange], size: 1 }); });
    bangs.forEach(function (b, i) { c.fx.push({ type: 'ring', g0: b, x: HX0 + 6 + i * 11, y: GY + 3, r0: 3, r1: 14 + i * 4, th: 2, sq: 0.5, col: COL.pale, life: 160 }); });
    c.fx.push({ type: 'ring', g0: bangs[2], x: 117, y: GY + 4, r0: 6, r1: 34, th: 3, sq: 0.3, col: COL.gold, col2: COL.pale, life: 320 });
    B.coinsTo(c, bangs[2] + 120, 117, GY - 2, 6, { gap: 45, spread: 20 });
    M.plate(T, 'brakka', k + 260, 1200, function (g) { return M.manc('brakka', bk(g)).head; });
    return T.done([k - 200, k + 20, k + 200, k + 450, k + 700, bangs[0] + 10, bangs[1] + 10, bangs[2] + 10, bangs[2] + 200, k + 1900, k + 2200], bangs[2] + 30);
  });

  /* ================================================================ 3. SORREL: the meal toss (a buff that arrives as an object and is USED on the next hit) */
  M.reg('sorrel_toss', { name: 'MEAL TOSS', cat: 'job', rarity: 'rare', mate: 'SORREL . COOK', idea: 'A BUFF IS AN OBJECT THAT TRAVELS: Sorrel flips a fish skewer from her pot across the whole deck, he catches it, eats it in three bites, glows, and the next string ends in a red crit.',
    weak: 'the skewer is 9 px long; the bites are small; the glow is sparks, not a body light', port: 'easy: skewer in 4 spin frames, 3 bitten frames, spark sprites' }, function () {
    var S0 = 1350, T = B.show({ name: 'sorrel_toss', reel: 'dash', s0: S0, victAfter: 320, dur: 3500, dmgs: [24, 28], kill: { dmg: 96, size: 4, plate: 'burst', shake: 5, stop: 150, death: 'shatter' }, dur: 3900 }), c = T.c, k = T.kill, SX = 188, POT = 206, THROW = 420, CATCH = 900, x0 = T.x0;
    function so(g) { if (g < 260) return { anim: (Math.floor(g / 160) & 1) ? 'attack' : 'idle', tick: 0, x: SX, flip: true }; if (g < THROW) return { anim: 'cast', tick: 0, x: SX, flip: true }; if (g < THROW + 260) return { anim: 'cast', tick: 3, x: SX, flip: true };
      if (g > CATCH + 150 && g < CATCH + 650) return { anim: 'victory', tick: Math.min(5, Math.floor((g - CATCH - 150) / 70)), x: SX, flip: true }; return M.idleAt(SX, g, true); }
    M.rail(T, [['sorrel', SX, true]], function (id, g) { return so(g); });
    // the pot: steam that puffs on a beat, a ladle handle
    lay(T, 'back', 0, 99999, function (X, g) { var x = POT, y = RY; X.fillStyle = COL.ink; X.fillRect(x - 7, y - 9, 15, 10); X.fillStyle = '#3A3A48'; X.fillRect(x - 6, y - 8, 13, 8); X.fillStyle = '#5A5A6E'; X.fillRect(x - 6, y - 8, 13, 2); X.fillStyle = '#FF8A2C'; X.fillRect(x - 5, y - 8, 11, 1);
      X.fillStyle = COL.fire; X.fillRect(x - 4, y, 3, 2); X.fillRect(x + 2, y, 3, 2);
      for (var i = 0; i < 3; i++) { var a = (g + i * 260) % 780, u = a / 780; X.fillStyle = i & 1 ? '#D8D0E0' : '#F4ECF8'; if (u < 0.8) disc(X, x - 3 + i * 3 + Math.sin(a / 120) * 2, y - 11 - u * 18, 1 + u * 3 * (1 - u), 1); } });
    function skewer(X, x, y, rot, bites) { x = R(x); y = R(y); var dx = Math.cos(rot), dy = Math.sin(rot); X.fillStyle = COL.ink; pline(X, x - dx * 11, y - dy * 11, x + dx * 11, y + dy * 11, 3); X.fillStyle = '#C8A070'; pline(X, x - dx * 11, y - dy * 11, x + dx * 11, y + dy * 11, 1);
      for (var i = 0; i < 3 - (bites || 0); i++) { var fx = x + dx * (6 - i * 6), fy = y + dy * (6 - i * 6); X.fillStyle = COL.ink; disc(X, fx, fy, 4, 1); X.fillStyle = i === 1 ? '#FF8A2C' : '#E8B050'; disc(X, fx, fy, 3, 1); X.fillStyle = '#C86A20'; X.fillRect(R(fx) - 1, R(fy) + 1, 3, 1); X.fillStyle = COL.pale; X.fillRect(R(fx) - 1, R(fy) - 2, 1, 1); } }
    function hand(g) { return B.anc(T.h, T.pose(g)); }
    lay(T, 'front', THROW, CATCH, function (X, g) { var tgt = hand(CATCH).off, p = M.arcAt(g, THROW, CATCH - THROW, SX - 6, RY - 26, tgt[0], tgt[1] - 2, 62); skewer(X, p[0], p[1], g / 45, 0);
      if (p[2] > 0.1) { X.fillStyle = '#F4ECF8'; for (var i = 1; i < 4; i++) { var q = M.arcAt(g - i * 40, THROW, CATCH - THROW, SX - 6, RY - 26, tgt[0], tgt[1] - 2, 62); px(X, q[0], q[1], 1, 1); } } });
    // catch, three bites, the glow
    T.over(CATCH - 60, CATCH + 60, function (g, b) { return { anim: 'palm', tick: 1, x: x0, nw: false }; });
    T.over(CATCH + 60, CATCH + 380, function (g, b) { return { anim: 'idle', tick: 3, x: x0, sy: 1 - 0.04 * (Math.floor((g - CATCH) / 100) & 1) }; });
    lay(T, 'front', CATCH, CATCH + 380, function (X, g, a) { var h = hand(g), hd = h.head, bites = Math.min(3, Math.floor(a / 110)); if (bites < 3) skewer(X, hd[0] + 5, hd[1] + 5, -0.4, bites);
      if (a % 110 < 40 && a > 60) { X.fillStyle = '#E8B050'; px(X, hd[0] + 8, hd[1] + 2, 1, 1); px(X, hd[0] + 10, hd[1] + 5, 1, 1); } });
    lay(T, 'back', CATCH + 330, k + 200, function (X, g, a) { var p = T.pose(g), x = p.x; for (var i = 0; i < 8; i++) { var q = ((a + i * 97) % 520) / 520; X.fillStyle = i & 1 ? COL.orange : COL.gold; X.fillRect(R(x - 14 + (i * 37) % 26), R(GY - 4 - q * 52), 1 + (i % 3 === 0 ? 1 : 0), 2); } });
    c.fx.push({ type: 'ring', g0: CATCH + 330, x: x0 - 2, y: GY, r0: 4, r1: 26, th: 3, sq: 0.28, col: COL.orange, col2: COL.gold, life: 340 });
    c.fx.push({ type: 'ring', g0: CATCH + 330, x: x0, y: GY - 30, r0: 6, r1: 30, th: 2, col: COL.gold, life: 260 });
    B.coinsTo(c, k + 250, FX, GY - 20, 8, { gap: 35 }); window.BEATS.deathFx(c, T.f, k, 'shatter', {});
    lay(T, 'front', 160, 420, function (X, g, a) { var p = M.manc('sorrel', so(g)).head; M.bang(X, p[0], p[1] - 6, a, COL.orange); });
    M.plate(T, 'sorrel', 200, 1000, function (g) { return M.manc('sorrel', so(g)).head; });
    return T.done([100, 300, THROW + 60, 640, CATCH - 20, CATCH + 150, CATCH + 360, T.ct[0], k, k + 120, k + 500, k + 900], 640);
  });

  /* ================================================================ 4. TIDE: the singer's tempo (the hits land on her beat; each beat pays double) */
  M.reg('tide_tempo', { name: 'SINGING TEMPO', cat: 'job', rarity: 'epic', mate: 'TIDE . SINGER', idea: 'RHYTHM YOU CAN SEE COMING: Tide sings notes that slide along a line of light to a ring over the hero; every hit lands exactly when a note arrives, and each beat pays double the last (1, 2, 4, then 8 on the kill).',
    weak: 'four lines of light over the sky read as UI more than as song; notes are 5 px', port: 'easy: note sprites tweened on a line, a ring sprite, coin sprites' }, function () {
    var T = B.show({ name: 'tide_tempo', reel: 'stand', s0: 400, victAfter: 300, dur: 2900 }), c = T.c, k = T.kill, TX = 214, LY = 44, TGX = HX + 4, beats = [T.ct[0] - 290, T.ct[0], T.ct[1], k], TRV = 620;
    function ti(g) { var bi = -1; beats.forEach(function (b, i) { if (g >= b - 120) bi = i; }); if (g > k + 160) return { anim: 'victory', tick: Math.min(5, Math.floor((g - k - 160) / 70)), x: TX, flip: true }; return { anim: 'cast', tick: bi >= 0 && (g - beats[bi] + 120) < 150 ? 3 : 0, x: TX, flip: true }; }
    M.rail(T, [['tide', TX, true]], function (id, g) { return g < beats[0] - TRV - 100 ? M.idleAt(TX, g, true) : ti(g); });
    function note(X, x, y, big, col) { x = R(x); y = R(y); var s = big ? 2 : 1; X.fillStyle = COL.ink; X.fillRect(x - 2 * s - 1, y - 1, 4 * s + 2, 3 * s + 1); X.fillRect(x + 2 * s - 1, y - 9 * s, 3, 9 * s + 1);
      X.fillStyle = col; X.fillRect(x - 2 * s, y, 4 * s, 2 * s); X.fillRect(x + 2 * s - 1 + 1, y - 9 * s + 1, 1, 9 * s); X.fillRect(x + 2 * s, y - 9 * s + 1, 3 * s, 2); if (big) { X.fillRect(x + 2 * s, y - 9 * s + 4, 3 * s, 2); } }
    var cols = ['#FF8A7A', '#FFB09A', '#FFD23C', '#FFD23C'];
    // the lane: three thin lines of light from her to the ring over him (they fade in with the first note)
    lay(T, 'back', beats[0] - TRV - 60, k + 500, function (X, g, a) { var v = g > k + 200 ? 1 - (g - k - 200) / 300 : Math.min(1, a / 200); if (v <= 0.1) return; X.fillStyle = v > 0.6 ? '#3A5AA0' : '#2A3A70'; for (var i = 0; i < 3; i++) X.fillRect(TGX, LY - 4 + i * 4, TX - 10 - TGX, 1);
      var pulse = 0; beats.forEach(function (b) { if (g >= b && g - b < 120) pulse = 1 - (g - b) / 120; }); X.fillStyle = pulse ? COL.gold : '#5A7AC0'; ring(X, TGX, LY, 6 + R(pulse * 4), 1, 1, 1); });
    beats.forEach(function (b, i) { var big = i === 3;
      lay(T, 'front', b - TRV, b + 1, function (X, g, a) { var u = a / TRV, x = lerp(TX - 10, TGX, u), y = LY + 2 - Math.abs(Math.sin(u * Math.PI * 3)) * 3; note(X, x, y, big, cols[i]); });
      c.fx.push({ type: 'ring', g0: b, x: HX + 10, y: GY, r0: 6, r1: big ? 56 : 26, th: big ? 4 : 2, sq: 0.25, col: cols[i], col2: big ? COL.pale : null, life: big ? 420 : 260 });
      c.fx.push({ type: 'star', g0: b, x: TGX, y: LY, L: big ? 16 : 8, col: cols[i], life: 140 });
      if (i > 0) B.coinsTo(c, b + 60, FX - 4, GY - 32, [0, 1, 2, 8][i], { gap: 28, dur: 380 }); });
    c.sway = function (g, i) { var s = 0; beats.forEach(function (b, j) { var a = g - b; if (a > 0 && a < 500) s += (j === 3 ? 4 : 1.5) * Math.sin(a / 60) * (1 - a / 500); }); return s; };
    c.word(k + 20, 'x8', { x: TGX + 18, y: 30, col: COL.gold, sh: COL.redD, size: 70, dur: 600 });
    M.plate(T, 'tide', beats[0] - TRV - 60, 1100, function (g) { return M.manc('tide', ti(g)).head; });
    return T.done([beats[0] - TRV, beats[0] - 200, beats[0], beats[1] - 120, beats[1] + 10, beats[2] + 10, k - 100, k + 20, k + 300, k + 800], k + 20);
  });

  /* ================================================================ 5. HALE: the bone-setter's revive (a setback erased, turned into a comeback) */
  M.reg('hale_revive', { name: 'BONE-SETTER', cat: 'job', rarity: 'rare', mate: 'HALE . DOCTOR', idea: 'A SETBACK BECOMES A COMEBACK: the foe lands a hit and the hero reels with stars over his head; Hale lobs a green vial, it bursts over him, he springs up and finishes the foe harder than before. Nothing is ever lost.',
    weak: 'the vial is 4 px; the hero standing dazed reads as "waiting" if you miss the hit', port: 'easy: vial spin frames, a burst sheet, cross sprites; the hero needs his stagger and getup poses (exist)' }, function () {
    var S0 = 1260, T = B.show({ name: 'hale_revive', reel: 'stand', s0: S0, victAfter: 300, dur: 3700, dmgs: [20, 22], kill: { dmg: 64, size: 4, shake: 5, stop: 140, death: 'split' } }), c = T.c, f = T.f, k = T.kill, HLX = 40, HIT = 400, THROW = 640, BURST = 960;
    f.pose = function (g) { if (g >= 180 && g < 330) return { anim: 'windup', tick: 0, keep: 1 }; if (g >= 330 && g < 560) return { anim: 'attack', tick: Math.min(6, 3 + Math.floor((g - 330) / 70)), keep: 1 }; return null; };
    c.stop(HIT, 80); c.shakes.push({ g: HIT, amp: 2, dur: 130, dir: 'x' });
    c.fx.push({ type: 'star', g0: HIT, x: HX + 6, y: GY - 34, L: 10, col: COL.red, life: 120 });
    T.over(HIT, HIT + 180, function (g) { var a = g - HIT; return { anim: 'hit', tick: a < 90 ? 1 : 2, x: HX - 7 * eo(a / 120) }; });
    T.over(HIT + 180, BURST + 40, function (g) { return { anim: 'stagger', tick: 0, x: HX - 7 + (Math.floor(g / 160) & 1) }; });
    T.over(BURST + 40, BURST + 240, function (g) { return { anim: 'getup', tick: g - BURST < 140 ? 0 : 1, x: HX - 7 + 7 * eo((g - BURST - 40) / 200) }; });
    T.over(BURST + 240, S0, function (g) { return { anim: 'victory', tick: 2, x: HX }; });
    c.fx.push({ type: 'dizzy', g0: HIT + 160, x: HX - 6, y: GY - 62, life: BURST - HIT - 160 });
    function ha(g) { if (g < THROW - 120) return M.idleAt(HLX, g, false); if (g < THROW) return { anim: 'cast', tick: 0, x: HLX }; if (g < THROW + 260) return { anim: 'cast', tick: 3, x: HLX }; if (g > k + 100 && g < k + 600) return { anim: 'victory', tick: Math.min(5, Math.floor((g - k - 100) / 70)), x: HLX }; return M.idleAt(HLX, g, false); }
    M.rail(T, [['hale', HLX, false]], function (id, g) { return ha(g); });
    lay(T, 'front', HIT + 60, THROW, function (X, g, a) { var p = M.manc('hale', ha(g)).head; M.bang(X, p[0], p[1] - 6, a, COL.green || '#3CCB6A'); });
    lay(T, 'front', THROW, BURST, function (X, g) { var p = M.arcAt(g, THROW, BURST - THROW, HLX + 6, RY - 30, HX - 4, GY - 70, 40), x = R(p[0]), y = R(p[1]), ph = Math.floor(g / 60) & 3;
      X.fillStyle = COL.ink; X.fillRect(x - 3, y - 4, 7, 9); X.fillStyle = '#3CCB6A'; X.fillRect(x - 2, y - 1, 5, 5); X.fillStyle = '#A8F4C0'; X.fillRect(x - 2, y - 1, 2, 2); X.fillStyle = '#D8C8A0'; X.fillRect(x - 1, y - 3, 3, 2);
      if (ph & 1) { X.fillStyle = '#A8F4C0'; px(X, x - 5, y + 3); px(X, x - 8, y + 6); } });
    c.stop(BURST, 90);
    c.fx.push({ type: 'ring', g0: BURST, x: HX - 4, y: GY - 66, r0: 3, r1: 26, th: 3, col: '#3CCB6A', col2: '#A8F4C0', life: 300 });
    c.fx.push({ type: 'parts', g0: BURST, x: HX - 4, y: GY - 66, n: 18, seed: 9, spd: [40, 150], ang: [-3.1, 0.1], grav: 260, life: 640, cols: ['#3CCB6A', '#A8F4C0', COL.pale], size: 1 });
    lay(T, 'front', BURST, BURST + 700, function (X, g, a) { for (var i = 0; i < 6; i++) { var q = ((a + i * 90) % 700) / 700, x = HX - 20 + i * 7, y = GY - 10 - q * 60; if (q > 0.85 && (Math.floor(a / 40) & 1)) continue; X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 1, 5, 3); X.fillRect(R(x) - 1, R(y) - 2, 3, 5); X.fillStyle = i & 1 ? '#3CCB6A' : '#A8F4C0'; X.fillRect(R(x) - 1, R(y), 3, 1); X.fillRect(R(x), R(y) - 1, 1, 3); } });
    B.coinsTo(c, k + 200, FX, GY - 20, 6, { gap: 40 });
    M.plate(T, 'hale', THROW - 140, 1000, function (g) { return M.manc('hale', ha(g)).head; });
    return T.done([150, HIT + 10, HIT + 300, THROW + 40, 800, BURST + 10, BURST + 200, S0 + 300, k, k + 300, k + 700], BURST + 12);
  });

  /* ================================================================ 6. PIM: the lookout's warning (a tell BEFORE the payoff: the elite is announced, then arrives) */
  M.reg('pim_warn', { name: 'LOOKOUT CRY', cat: 'job', rarity: 'epic', mate: 'PIM . LOOKOUT', idea: 'ANTICIPATION BEFORE THE PAYOFF: Pim, on his kite above the mast, spots something; "!", an arrow pulses at the edge, footsteps shake the deck, the hero gets ready, and only THEN a violet ELITE walks in. The elite pays an epic drop.',
    weak: 'the kite string is 1 px; Pim is small up there; the edge arrow could read as UI', port: 'easy: kite + Pim sprite bobbing, arrow sprite blinking, violet light sprite behind the elite' }, function () {
    var S0 = 1300, T = B.show({ name: 'pim_warn', reel: 'stand', s0: S0, foe: 'bruiser', dx: 12, enter: 960, victAfter: 320, dur: 4000, dmgs: [30, 34], kill: { dmg: 88, size: 4, shake: 5, stop: 150, death: 'shatter' } }), c = T.c, f = T.f, k = T.kill, KX = 62, KY = 18, SPOT = 260, ENT = 960;
    f.slide = 280;
    function kite(g) { return [KX + R(Math.sin(g / 420) * 2), KY + R(Math.sin(g / 300) * 2)]; }
    function pim(g) { var kp = kite(g); return { anim: g >= SPOT && g < SPOT + 500 ? 'attack' : g > k + 120 && g < k + 700 ? 'victory' : 'jump', tick: g >= SPOT && g < SPOT + 500 ? 0 : g > k + 120 ? Math.min(5, Math.floor((g - k - 120) / 70)) : 0, x: kp[0] + 1, y: kp[1] + 38, flip: false, shadow: false }; }
    lay(T, 'bg', 0, 99999, function (X, g) { var kp = kite(g), x = kp[0], y = kp[1];
      X.fillStyle = '#C8C0A8'; pline(X, 18, 2, x - 1, y + 9, 1);
      var pts = [[x, y - 9], [x + 9, y + 1], [x, y + 13], [x - 9, y + 1]]; B.inkPoly(X, pts, '#5FC8FF'); B.polyFill(X, [[x, y - 8], [x + 8, y + 1], [x, y + 1]], '#A8E4FF'); X.fillStyle = '#F0ECE0'; X.fillRect(x - 8, y + 1, 17, 1); X.fillRect(x, y - 8, 1, 21);
      for (var i = 0; i < 4; i++) { var tx = x - 3 - i * 4 + R(Math.sin(g / 140 + i) * 2), ty = y + 15 + i * 4; X.fillStyle = COL.ink; X.fillRect(tx - 2, ty - 1, 5, 3); X.fillStyle = i & 1 ? '#FF9A2E' : '#F0ECE0'; X.fillRect(tx - 1, ty, 3, 1); }
      X.fillStyle = '#8A5A34'; X.fillRect(x - 5, y + 13, 11, 1); });
    lay(T, 'bg', 0, 99999, function (X, g) { M.drawMate(X, 'pim', pim(g)); });
    c.fx.push({ type: 'glint', g0: SPOT, x: KX + 9, y: KY + 22, s: 7, life: 220, col: COL.pale });
    lay(T, 'front', SPOT + 80, ENT + 200, function (X, g, a) { var p = M.manc('pim', pim(g)).head; M.bang(X, p[0] + 2, p[1] - 4, a); });
    // the edge: a violet light and a blinking arrow where the threat will come from; footsteps shake the deck harder each time
    lay(T, 'back', SPOT + 200, ENT + 120, function (X, g, a) { var on = Math.floor(a / 130) & 1; X.fillStyle = '#4A1A8A'; X.fillRect(W - 8, 30, 8, GY - 30); X.fillStyle = '#A66BFF'; X.fillRect(W - 4 - on * 2, 30, 4 + on * 2, GY - 30); X.fillStyle = '#E0B8FF'; X.fillRect(W - 2, 30, 2, GY - 30); });
    lay(T, 'front', SPOT + 200, ENT + 60, function (X, g, a) { if ((Math.floor(a / 130) & 1) === 0) return; var x = W - 24 + (Math.floor(a / 130) % 4 === 1 ? 2 : 0), y = 84; B.inkPoly(X, [[x, y - 9], [x + 10, y], [x, y + 9], [x, y + 4], [x - 10, y + 4], [x - 10, y - 4], [x, y - 4]], '#A66BFF'); X.fillStyle = '#E0B8FF'; X.fillRect(x - 9, y - 3, 10, 1); });
    [SPOT + 360, SPOT + 560, SPOT + 740, ENT - 40].forEach(function (g, i) { c.shakes.push({ g: g, amp: 1 + (i > 1 ? 1 : 0), dur: 100, dir: 'xy' }); c.fx.push({ type: 'dust', g0: g, x: W - 6, y: GY, n: 3 + i, dir: -1, seed: g, life: 260 }); });
    c.sway = function (g, i) { var s = 0; [SPOT + 360, SPOT + 560, SPOT + 740, ENT - 40].forEach(function (b, j) { var a = g - b; if (a > 0 && a < 400) s += (1 + j) * Math.sin(a / 70) * (1 - a / 400); }); return s; };
    T.over(SPOT + 420, S0, function (g) { var a = g - SPOT - 420; return { anim: 'crouch', tick: 0, x: HX - 2 * eo(a / 160), sx: 1 + 0.05 * eo(a / 160), sy: 1 - 0.05 * eo(a / 160) }; });
    window.BEATS.deathFx(c, f, k, 'shatter', {});
    // the elite: violet light from below + violet embers (light, not an outline)
    lay(T, 'back', ENT, k + 10, function (X, g, a) { var p = f.posAt(g), x = R(p.x) + 2; X.fillStyle = '#2A0E4A'; disc(X, x, GY + 1, 16, 1); X.fillStyle = '#4A1A8A'; disc(X, x, GY + 1, 11, 1);
      for (var i = 0; i < 7; i++) { var q = ((a + i * 113) % 640) / 640; X.fillStyle = i & 1 ? '#A66BFF' : '#E0B8FF'; X.fillRect(R(x - 12 + (i * 29) % 24), R(GY - 6 - q * 62), 1, 2); } });
    c.word(ENT + 200, 'ELITE', { x: 196, y: 30, col: '#E0B8FF', sh: '#4A1A8A', size: 67, dur: 700 });
    lay(T, 'front', k + 60, k + 900, function (X, g, a) { M.column(X, FX + 2, 'epic', a, 840, 5); M.climb(X, FX + 2, GY - 40 - Math.min(20, a / 20), 'epic', a, 130); });
    B.coinsTo(c, k + 860, FX + 2, GY - 50, 8, { gap: 35 });
    M.plate(T, 'pim', SPOT + 60, 900, function (g) { return M.manc('pim', pim(g)).head; });
    return T.done([100, SPOT + 40, SPOT + 300, SPOT + 560, ENT - 30, ENT + 230, S0 + 200, k, k + 300, k + 600, k + 1000], SPOT + 580);
  });

  /* ================================================================ 7. QUILL: the quartermaster's kick (the haul fills a sack you can see grow, then is kicked to the counter) */
  M.reg('quill_kick', { name: "QUARTERMASTER'S KICK", cat: 'job', rarity: 'rare', mate: 'QUILL . QUARTERMASTER', idea: 'THE HAUL IS AN OBJECT THAT GROWS: every hit knocks a coin into Quill\'s sack at the rail, the kill fills it, it swells and jiggles; Quill takes a run-up and boots it into the counter, where it bursts.',
    weak: 'Quill has no kick pose: he strikes with his knife pose and the dust sells the kick', port: 'easy: sack in 4 sizes, a burst sheet at the counter' }, function () {
    var T = B.show({ name: 'quill_kick', reel: 'stand', victAfter: 300, dur: 3300 }), c = T.c, k = T.kill, SKX = 224, QX = 204, KICK = k + 820, LAND = KICK + 520, flights = [];
    function addCoin(g0, x, y) { flights.push([g0, x, y]); }
    addCoin(T.ct[0] + 20, FX - 4, GY - 34); addCoin(T.ct[1] + 20, FX - 4, GY - 34); for (var i = 0; i < 6; i++) addCoin(k + 30 + i * 40, FX - 4, GY - 34);
    function inSack(g) { var n = 0; flights.forEach(function (q) { if (g >= q[0] + 340) n++; }); return n; }
    lay(T, 'front', 0, KICK, function (X, g) { flights.forEach(function (q, i) { var a = g - q[0]; if (a < 0 || a >= 340) return; var p = M.arcAt(g, q[0], 340, q[1], q[2], SKX, RY - 10, 30 + (i % 3) * 8); M.coin(X, p[0], p[1], g, i); }); });
    function sackS(g) { var n = inSack(g), last = 0; flights.forEach(function (q) { if (g >= q[0] + 340) last = q[0] + 340; }); var j = g - last < 120 ? Math.sin((g - last) / 20) * 0.12 * (1 - (g - last) / 120) : 0; return { s: 1 + n * 0.11, j: j }; }
    lay(T, 'back', 0, KICK, function (X, g) { var s = sackS(g); X.save(); X.translate(SKX, RY + 1); X.scale(1 - s.j, 1 + s.j); M.sack(X, 0, 0, s.s); X.restore(); });
    lay(T, 'front', KICK, LAND, function (X, g, a) { var p = M.arcAt(g, KICK, LAND - KICK, SKX, RY - 6, W - 18, 14, 34); X.save(); X.translate(R(p[0]), R(p[1]) + 8); X.rotate(Math.floor(a / 60) * Math.PI / 4); M.sack(X, 0, 8, 1.8); X.restore();
      X.fillStyle = COL.gold; for (var i = 1; i < 4; i++) { var q = M.arcAt(g - i * 30, KICK, LAND - KICK, SKX, RY - 6, W - 18, 14, 34); px(X, q[0], q[1], 2, 2); } });
    c.stop(KICK, 90); c.shakes.push({ g: KICK, amp: 2, dur: 120, dir: 'x' }); c.fx.push({ type: 'dust', g0: KICK, x: SKX - 4, y: RY, n: 6, dir: 1, seed: 3, life: 300 }); c.fx.push({ type: 'star', g0: KICK, x: SKX - 4, y: RY - 8, L: 12, col: COL.gold, life: 120 });
    c.stop(LAND, 70);
    c.fx.push({ type: 'ring', g0: LAND, x: W - 18, y: 12, r0: 4, r1: 30, th: 3, col: COL.gold, col2: COL.pale, life: 320 });
    c.fx.push({ type: 'parts', g0: LAND, x: W - 18, y: 12, n: 20, seed: 12, spd: [60, 180], ang: [-3.1, 3.1], grav: 300, life: 600, cols: [COL.gold, COL.goldD, COL.pale], size: 2 });
    B.counter(c, 120); for (var j = 0; j < 24; j++) c.coinsIn.push(LAND + j * 18);
    c.word(LAND + 40, '+24', { x: 200, y: 36, col: COL.gold, sh: COL.redD, size: 86, dur: 600 });
    function qu(g) { var a = g - KICK; if (a < -380) return g > k + 300 ? { anim: 'victory', tick: Math.floor(g / 90) % 2 ? 2 : 1, x: QX } : M.idleAt(QX, g, false);
      if (a < -160) return { anim: 'crouch', tick: 3, x: QX - 6 * eo((a + 380) / 220) }; if (a < 0) return { anim: 'dash', tick: 0, x: lerp(QX - 6, SKX - 12, eo((a + 160) / 160)) };
      if (a < 200) return { anim: 'attack', tick: a < 60 ? 2 : 4, x: SKX - 12 }; if (a < 600) return { anim: 'victory', tick: Math.min(5, Math.floor((a - 200) / 70)), x: SKX - 12 }; return M.idleAt(SKX - 12, g, false); }
    M.rail(T, [['quill', QX, false]], function (id, g) { return qu(g); });
    lay(T, 'front', k + 260, k + 520, function (X, g, a) { var p = M.manc('quill', qu(g)).head; M.bang(X, p[0], p[1] - 6, a, COL.gold); });
    M.plate(T, 'quill', k + 300, 1000, function (g) { return M.manc('quill', qu(g)).head; });
    return T.done([T.ct[0], T.ct[1] + 200, k + 100, k + 380, KICK - 200, KICK + 20, KICK + 250, LAND + 10, LAND + 200, LAND + 600], KICK + 250);
  });

  /* ================================================================ 8. WREN: the navigator's glint (she finds a drop nobody could see) */
  M.reg('wren_glint', { name: "NAVIGATOR'S GLINT", cat: 'job', rarity: 'epic', mate: 'WREN . NAVIGATOR', idea: 'REVEAL WHAT NOBODY SAW: after the kill the deck looks empty; Wren lifts her tide-staff, it catches the moon, and a beam walks the planks until it stops on a hidden hatch; a chest rises and climbs to EPIC.',
    weak: 'the beam is a thin line, not a wedge of light; the hatch outline is small', port: 'easy: beam = one stretched, rotated sprite; hatch/chest frames; a column sprite per rarity' }, function () {
    var T = B.show({ name: 'wren_glint', reel: 'stand', victAfter: 300, dur: 4300 }), c = T.c, k = T.kill, WX = 226, CX = 160, RAISE = k + 260, SWEEP = k + 420, STOP = k + 980, OPEN = STOP + 220;
    function wr(g) { if (g < RAISE) return M.idleAt(WX, g, true); if (g < OPEN + 300) return { anim: 'victory', tick: 2, x: WX, flip: true }; if (g < OPEN + 800) return { anim: 'victory', tick: 3 + (Math.floor((g - OPEN - 300) / 90) & 1), x: WX, flip: true }; return M.idleAt(WX, g, true); }
    M.rail(T, [['wren', WX, true]], function (id, g) { return wr(g); });
    function tip(g) { var a = M.manc('wren', wr(g)); return [a.hand[0], a.hand[1] - 13]; }
    lay(T, 'front', k + 120, RAISE + 80, function (X, g, a) { var p = M.manc('wren', wr(g)).head; M.bang(X, p[0], p[1] - 6, a, '#B07ACC'); });
    lay(T, 'front', RAISE + 60, SWEEP + 40, function (X, g, a) { var t = tip(g); if (a < 90) { X.fillStyle = '#FFF4D8'; pline(X, 210, 24, t[0], t[1], 1); } });
    lay(T, 'front', RAISE + 120, OPEN + 300, function (X, g, a) { var t = tip(g); if (a < 260) { var s = a < 60 ? a / 60 * 8 : 8 * (1 - (a - 60) / 200); X.fillStyle = COL.pale; pline(X, t[0] - s, t[1], t[0] + s, t[1], 1); pline(X, t[0], t[1] - s, t[0], t[1] + s, 1); } X.fillStyle = (Math.floor(g / 80) & 1) ? '#FFF4D8' : '#C8F4FF'; X.fillRect(R(t[0]) - 1, R(t[1]) - 1, 3, 3); });
    function foot(g) { var q = eo(clamp((g - SWEEP) / (STOP - SWEEP), 0, 1)); return lerp(WX - 12, CX, q) + (g < STOP ? Math.sin((g - SWEEP) / 50) * 3 * (1 - q) : 0); }
    lay(T, 'back', SWEEP, OPEN + 260, function (X, g, a) { var t = tip(g), fx2 = foot(g), fade = g > OPEN ? 1 - (g - OPEN) / 260 : 1; if (fade <= 0) return;
      X.fillStyle = '#C8F4FF'; pline(X, t[0], t[1], fx2 - 8, GY + 3, 1); pline(X, t[0], t[1], fx2 + 8, GY + 3, 1); X.fillStyle = '#FFF4D8'; pline(X, t[0], t[1], fx2, GY + 3, 2);
      X.fillStyle = '#8AB8E0'; for (var dy = -2; dy <= 2; dy++) { var w = R(Math.sqrt(1 - dy * dy / 6.25) * 12); X.fillRect(R(fx2) - w, GY + 3 + dy, 2 * w, 1); } X.fillStyle = '#FFF4D8'; X.fillRect(R(fx2) - 6, GY + 2, 12, 2); });
    c.stop(STOP, 140);
    // the hatch: an outline of gold dashes appears in the planks, it flips open, a chest rises and climbs to epic
    lay(T, 'back', STOP, 99999, function (X, g, a) { var y = GY + 1; if (g < OPEN) { X.fillStyle = (Math.floor(a / 70) & 1) ? COL.gold : COL.goldD; for (var x = CX - 11; x <= CX + 11; x += 3) { X.fillRect(x, y, 2, 1); X.fillRect(x, y + 6, 2, 1); } X.fillRect(CX - 12, y, 1, 7); X.fillRect(CX + 12, y, 1, 7); return; }
      if (g < OPEN + 200) { X.fillStyle = COL.ink; X.fillRect(CX - 10, y, 21, 6); X.fillStyle = '#2A1808'; X.fillRect(CX - 9, y + 1, 19, 4); } });
    lay(T, 'front', OPEN, 99999, function (X, g, a) { var rise = eo(clamp(a / 180, 0, 1)), y = GY + 6 - R(rise * 6); M.chest(X, CX, y, a > 900, a > 900 ? 'epic' : null);
      var lidA = clamp((a) / 120, 0, 1); if (a < 160) { X.fillStyle = COL.ink; X.fillRect(CX - 12, GY - 8 * lidA, 25, 2); X.fillStyle = COL.woodL; X.fillRect(CX - 11, GY - 8 * lidA, 23, 1); } });
    lay(T, 'back', OPEN + 180, OPEN + 1500, function (X, g, a) { var steps = Math.min(2, Math.floor(a / 230)), rar = M.RORD[steps]; M.column(X, CX, rar, a % 230 + (steps === 2 ? a - 460 : 0), steps === 2 ? 1300 : 230, 6 + steps * 2); });
    lay(T, 'front', OPEN + 180, OPEN + 1500, function (X, g, a) { M.climb(X, CX, GY - 30 - Math.min(10, a / 30), 'epic', a, 230); });
    c.word(OPEN + 640, 'EPIC!', { x: CX - 20, y: 22, col: M.RARL.epic, sh: M.RARD.epic, size: 89, dur: 700 });
    c.stop(OPEN + 640, 100);
    B.coinsTo(c, OPEN + 1000, CX, GY - 14, 8, { gap: 35 });
    M.plate(T, 'wren', RAISE, 1200, function (g) { return M.manc('wren', wr(g)).head; });
    return T.done([k - 100, k + 200, RAISE + 140, SWEEP + 200, SWEEP + 400, STOP + 20, OPEN + 100, OPEN + 400, OPEN + 660, OPEN + 1100, OPEN + 1500], SWEEP + 420);
  });
})();
