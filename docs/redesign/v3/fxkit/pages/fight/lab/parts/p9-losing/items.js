/* P9 LOSING: the items. GOING DOWN AND COMING BACK, never a punishment. Every item is one LIVE fight that pushes the captain to 0 (or near it)
   inside 5-10 s and then shows ONE way of losing / being saved / coming back.
   Shape: { id, name, tag: safe|wild, idea, cost, rule (one line), fight: { seed, waves(n), dmgMul, heroStart, startWave, ... },
     onLethal(F, ev, amt) -> true = saved (ev.cancel = no damage at all), onDown(F, src), on(F, e, v), update(F),
     draw hooks behind/mid/front/over (pixel canvas 256x144) / hud (text pass), heroDraw, chips(F), tally(F), waveLabel(F), when(F) (the sheet frame) } */
(function () {
  'use strict';
  var K = window.P9K, E = window.DJ, COL = E.COL, R = Math.round, rect = K.rect, txt = K.txt, eo = E.eo, lerp = E.lerp, GY = K.GY, HX = K.HX, W = K.W, H = K.H;
  var GOLD = COL.gold, GRN = COL.grnL, VIO = '#C9A0FF', CY = '#9FE8FF', RED = '#FF8070';

  /* ------------------------------------------------------------ waves (dojo cast + m1 swarm cast), harder as n grows */
  var FOD = ['m1_tin', 'urchin', 'm1_puffer'], REG = ['m1_brawler', 'm1_kelp', 'cadet', 'smuggler', 'm1_grunt'], ELI = ['m1_quarter', 'm1_captain', 'm1_chief'], RNG = ['spitter', 'kiter'];
  function fod(i) { return { tier: 'fodder', id: FOD[i % FOD.length] }; } function reg(i) { return { tier: 'regular', id: REG[i % REG.length] }; }
  function eli(i, x) { var e = { tier: 'elite', id: ELI[i % ELI.length] }; if (x) for (var k in x) e[k] = x[k]; return e; } function rng(i) { return { tier: 'regular', id: RNG[i % RNG.length], ranged: true }; }
  function scale(list, n, hpk, dk) { return list.map(function (s) { var T = K.TIERS[s.tier]; if (!s.hp) s.hp = R(T.hp * (1 + (hpk || 0) * (n - 1))); if (!s.dmg) s.dmg = T.dmg * (1 + (dk || 0) * (n - 1)); return s; }); }
  var WAVES = {
    // the climb: easy below the wall, a heavy wall from wave 6 up
    climb: function (n) { if (n <= 5) return [reg(n), fod(n), fod(n + 1)]; if (n === 6) return [eli(0), reg(1), rng(0)]; return [eli(n), eli(n + 1), reg(n)]; },
    wall: function (n) { if (n < 8) return [reg(n), fod(n), reg(n + 1)]; return [eli(2, { name: 'IRON CHIEF', hp: 2600, dmg: 100 }), rng(1)]; },
    endless: function (n) { var a = n % 3 === 0 ? [eli(n), reg(n), fod(n)] : [reg(n), reg(n + 1), fod(n), fod(n + 1)]; return scale(a, n, 0.12, 0.5); },
    boss: function (n) { return n % 2 === 1 ? [reg(0), fod(1)] : [{ tier: 'boss', id: 'brasswick', name: 'BRASSWICK' }]; },
    crowd: function (n) { return n < 6 ? [reg(n), fod(n), fod(n + 1)] : [eli(0), reg(1), reg(2), rng(0), fod(1)]; }
  };

  /* ------------------------------------------------------------ small shared shows */
  function drawFx(F, ms, fn) { F.fx.push({ type: 'draw', t0: F.now, dur: ms, fn: fn }); }
  function since(F, k) { return F.mem[k] === undefined ? 9e9 : F.now - F.mem[k]; }
  function rsince(F, k) { return F.mem[k] === undefined ? 9e9 : F.real - F.mem[k]; }
  function win(k, lo, hi, real) { return function (F) { var a = real ? rsince(F, k) : since(F, k); return a >= lo && a <= hi; }; }
  function panel(X, x, y, w, h, fill, rim) { rect(X, x - 1, y - 1, w + 2, h + 2, COL.ink); rect(X, x, y, w, h, fill || '#1A1430'); rect(X, x, y, w, 1, rim || '#3A3060'); rect(X, x, y + h - 1, w, 1, 'rgba(0,0,0,0.35)'); }
  function dim(X, a, col) { X.fillStyle = col || 'rgba(8,6,20,' + a + ')'; X.fillRect(0, 0, W, H); }
  function bars(X, a) { var h = R(12 * eo(Math.min(1, a))); rect(X, 0, 0, W, h, COL.ink); rect(X, 0, H - h, W, h, COL.ink); }       // cinema bars
  function coinIcon(X, x, y) { rect(X, x - 1, y - 1, 7, 7, COL.ink); rect(X, x, y, 5, 5, COL.goldD); rect(X, x, y, 4, 4, GOLD); rect(X, x + 1, y + 1, 1, 2, '#FFF4A8'); }
  function skull(X, x, y, col) { rect(X, x, y, 5, 4, col); rect(X, x + 1, y + 4, 3, 1, col); rect(X, x + 1, y + 1, 1, 1, COL.ink); rect(X, x + 3, y + 1, 1, 1, COL.ink); }
  function star(X, x, y, col) { rect(X, x - 1, y, 3, 1, col); rect(X, x, y - 1, 1, 3, col); }
  function mate(id) { return E.mateH(id); }
  function drawMate(F, X, m, o) {
    o = o || {}; var h = mate(m.id), now = F.now;
    rect(X, m.x - 9, GY - 1, 18, 2, 'rgba(20,12,28,0.45)');
    E.fig(X, h, { anim: m.anim || 'idle', tick: m.tick === undefined ? Math.floor(now / 110) % 8 : m.tick, x: R(m.x), y: GY, trail: E.MATE_TRAIL, flip: !!m.flip });
    if (m.max && !o.noBar) K.hbar(X, R(m.x) + 2, GY - K.topOf(h) - 4, 16, 2, m, { fill: COL.orange, hi: '#FFD0A0', back: '#2A140C', trail: COL.red });
  }
  function bossBar(F, X, b, scar) { if (!b) return; var x = 78, w = 100; rect(X, x - 1, 25, w + 2, 6, COL.ink); rect(X, x, 26, w, 4, '#2A0C14');
    if (scar) rect(X, x + R(w * b.hp / b.max), 26, R(w * scar), 4, '#5A2030');
    rect(X, x, 26, R(w * b.trail / b.max), 4, GOLD); rect(X, x, 26, R(w * b.hp / b.max), 4, COL.red); rect(X, x, 26, R(w * b.hp / b.max), 1, '#FF8070'); for (var i = 1; i < 4; i++) rect(X, x + R(w * i / 4), 26, 1, 4, COL.ink); }
  function boss(F) { return F.alive().filter(function (f) { return f.tier === 'boss'; })[0]; }
  // the hand that taps (rule 23: a hand and the word TAP on the thing)
  function hand(X, x, y, a) { var p = R(2 * Math.sin(a * 12)); rect(X, x - 1, y + p - 1, 7, 10, COL.ink); rect(X, x, y + p, 5, 8, COL.pale); rect(X, x + 1, y + p - 4, 2, 5, COL.ink); rect(X, x + 1, y + p - 3, 1, 4, COL.pale); }
  function goldBtn(X, x, y, w, h, press) { rect(X, x - 1, y - 1, w + 2, h + 2, COL.ink); rect(X, x, y, w, h, press ? COL.goldD : '#FFC440'); rect(X, x, y + h - 2, w, 2, '#E07A10'); rect(X, x, y, w, 1, '#FFF0A8'); }

  var L = [];
  function add(m) { L.push(m); }

  /* 1 */ add({ id: 'laststand', allMs: 16000, name: 'LAST STAND', tag: 'safe', rule: 'at 0 HP: 3 s slow motion, the screen darkens, ONE free card fires; if it clears the wave he stands at 30%',
    idea: 'the killing blow does not kill: the fight drops to quarter speed, black bars slide in, he goes to one knee and a gold FREE card rises over him and fires on its own. The enemies were hurt, so the card clears the wave and he stands up. Loss turned into the best moment of the minute. Once per fight.',
    cost: 'medium: a time-scale knob in the fight loop, bars + dark overlay (2 rects), a card sprite, a kneel frame',
    fight: { seed: 4, waves: WAVES.climb, startWave: 6, dmgMul: 2.4, heroStart: 420, cardEvery: 99999 },
    chips: function (F) { return [[F.mem.used ? 'LAST STAND USED' : 'LAST STAND x1', F.mem.used ? '#8E9CBC' : GOLD]]; },
    onLethal: function (F, ev) { if (F.mem.used) return false; F.mem.used = true; F.mem.ls = F.real; F.mem.lsG = F.now; ev.cancel = true; var h = F.hero;
      h.hp = 1; h.immuneUntil = F.now + 1500; h.noAttack = true; F.slowmo(2600, 0.3); F.act({ anim: 'crouch', tick: 1, ms: 900, hold: true }); F.shk(3, 200);
      F.word('LAST STAND', W / 2 + 10, 46, 14, GOLD, 2600, { rise: 0 });
      F.after(520, function () { F.mem.fire = F.real; F.tint = { col: 'rgba(255,210,60,0.22)', t0: F.now, dur: 160 }; F.shk(5, 300);
        F.alive().forEach(function (q, i) { F.after(20 + i * 30, function () { F.hitFoe(q, R(F.r(560, 700)), 'card'); }); }); });
      F.after(900, function () { h.noAttack = false; if (!F.alive().length) { h.hp = R(h.max * 0.3); h.trail = h.hp; h.upT = F.now; F.word('STOOD UP', HX, GY - 70, 9, GRN, 1200); F.num(HX - 14, GY - 52, '+' + h.hp, 3, GRN, COL.grn, { vx: -6 }); } });
      return true; },
    over: function (F, X) { var a = rsince(F, 'ls'); if (a > 3200) return; var u = a < 2700 ? Math.min(1, a / 300) : 1 - (a - 2700) / 500; dim(X, 0.45 * u); bars(X, u); },
    front: function (F, X, hp) { var a = rsince(F, 'ls'), f = rsince(F, 'fire'); if (a > 2600) return; if (f < 9e8 && f > 400) return;
      var y = GY - 78 - R(10 * eo(Math.min(1, a / 600))), x = HX + 2, s = f < 9e8 ? 1 + f / 120 : 1, w = R(22 * s), h = R(30 * s);
      rect(X, x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2, COL.ink); rect(X, x - w / 2, y - h / 2, w, h, '#FFC440'); rect(X, x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, '#7A1622'); star(X, x, y, GOLD); if (Math.floor(F.real / 120) & 1) rect(X, x - w / 2, y - h / 2, w, 1, '#FFFFFF'); },
    hud: function (F) { var a = rsince(F, 'ls'); if (a < 2300 && rsince(F, 'fire') > 9e8) txt('FREE', HX + 2, 66, 7, '#FFFFFF', 'center', '#7A1622'); },
    when: win('ls', 1300, 1420, true) });

  /* 2 */ add({ id: 'breath', name: 'SECOND BREATH', tag: 'safe', rule: 'once a fight: a lethal blow leaves him at 1; he kneels, the bar REFILLS to 50% in 1.2 s, a shockwave pushes the foes back',
    idea: 'a visible resource: a gold lung pip sits on his plate. On the lethal blow he drops to a knee, breathes out three white puffs while his bar refills upward in gold, then stands and a ring of air shoves every foe back. The pip empties (and refills next wave): you can SEE you had one life spare.',
    cost: 'low: a pip on the plate, a kneel frame, puffs (3 sprites), a ring sprite; heal-over-time already exists',
    fight: { seed: 9, waves: WAVES.climb, startWave: 7, dmgMul: 2.2, heroStart: 380 },
    chips: function (F) { return [[F.mem.used ? 'BREATH 0' : 'BREATH 1', F.mem.used ? '#8E9CBC' : GOLD]]; },
    onLethal: function (F, ev) { if (F.mem.used) return false; F.mem.used = true; F.mem.b = F.now; ev.cancel = true; var h = F.hero; h.hp = 1; h.trail = 1; h.immuneUntil = F.now + 1700; h.noAttack = true;
      F.act({ anim: 'crouch', tick: 1, ms: 1250, hold: true }); F.word('SECOND BREATH', HX + 4, GY - 74, 9, GOLD, 1400, { rise: 3 });
      F.after(150, function () { F.healHero(h.max * 0.5, { s: 3 }); });
      F.after(1250, function () { h.noAttack = false; F.mem.ring = F.now; F.shk(3, 200); F.alive().forEach(function (q) { q.kb = 6; q.stagUntil = F.now + 900; q.recoil = { t0: F.now, until: F.now + 500, dx: 14 }; }); });
      return true; },
    on: function (F, e) { if (e === 'wave' && F.mem.used && F.hero.hp > 0) { F.mem.used = false; F.mem.refill = F.now; } },
    over: function (F, X) { var x = 6, y = 16; rect(X, x - 1, y - 1, 7, 7, COL.ink); rect(X, x, y, 5, 5, F.mem.used ? '#3A3448' : GOLD); if (since(F, 'refill') < 600 && (Math.floor(F.now / 80) & 1)) rect(X, x, y, 5, 5, '#FFFFFF'); },
    behind: function (F, X, hp) { var a = since(F, 'b'); if (a < 1250) { for (var i = 0; i < 3; i++) { var u = ((a + i * 400) % 1200) / 1200; rect(X, hp.x + 10 + u * 10, GY - 26 - u * 12, R(3 + u * 4), 2, 'rgba(255,255,255,' + (0.8 - u * 0.8) + ')'); }
        var hh = R(60 * Math.min(1, a / 1200)); for (var k = -2; k <= 2; k++) rect(X, hp.x + 2 + k * 5, GY - hh + Math.abs(k) * 6, 2, hh, 'rgba(255,210,60,0.35)'); }
      var r = since(F, 'ring'); if (r < 400) { X.fillStyle = '#FFFFFF'; E.ring(X, hp.x + 2, GY - 24, 8 + r / 4, 2, 0.6, 1 - r / 400); } },
    when: win('b', 700, 780) });

  /* 3 */ var DRAG = 'brakka';
  add({ id: 'drag', name: 'CREW DRAGS HIM BACK', tag: 'safe', rule: 'at 0: Brakka runs in, hauls him off by the collar; plate rolls back one wave; he walks back in at full HP',
    idea: 'the loss is a crew moment, not a screen: he falls, the foes cheer (victory poses), Brakka sprints in from the left, grabs him and drags him off-screen, dust trail on the planks. The plate rolls WAVE 8 > 7 with ALL KEPT under it, and both walk back in together, captain full. Under 4 s, no button.',
    cost: 'medium: the mate in run/drag poses, the hero defeated frame moved along the deck, foe victory frames; pushBack() in the fight',
    fight: { seed: 12, waves: WAVES.climb, startWave: 8, dmgMul: 2.6, heroStart: 360 },
    onDown: function (F) { F.mem.d = F.now; F.after(2300, function () { F.pushBack(1, { gap: 200, walk: 600 }); F.mem.back = F.now; }); },
    heroDraw: function (F, X, hp) { var a = since(F, 'd'), b = since(F, 'back');
      if (a < 2300) { var dx = a < 900 ? 0 : -R(Math.pow((a - 900) / 1400, 1.3) * 140); E.fig(X, E.hero, { anim: 'defeated', tick: Math.min(11, Math.floor(a / 70)), x: hp.x + dx, y: GY, trail: E.TRAIL }); if (a > 900) for (var i = 0; i < 4; i++) rect(X, hp.x + dx + 12 + i * 7, GY - 1 - (i & 1), 2, 1, COL.dust); return; }
      if (b < 900) { E.fig(X, E.hero, { anim: 'walkin', tick: Math.floor(F.now / 70) & 3, x: lerp(HX - 70, HX, eo(b / 900)), y: GY, trail: E.TRAIL }); return; }
      E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL }); },
    front: function (F, X) { var a = since(F, 'd'), b = since(F, 'back'), m = F.mem.m || (F.mem.m = { id: DRAG });
      if (a < 2300) { if (a < 500) return; if (a < 900) { m.x = lerp(-20, HX - 12, eo((a - 500) / 400)); m.anim = 'dash'; m.tick = 1; } else { m.x = HX - 12 - R(Math.pow((a - 900) / 1400, 1.3) * 140); m.anim = 'walkin'; m.tick = Math.floor(F.now / 60) & 3; m.flip = true; } drawMate(F, X, m); m.flip = false; return; }
      if (b < 1400) { m.x = lerp(HX - 90, HX - 30, eo(Math.min(1, b / 900))); m.anim = b < 900 ? 'walkin' : 'idle'; m.tick = b < 900 ? Math.floor(F.now / 70) & 3 : undefined; drawMate(F, X, m); } },
    behind: function (F, X) { var a = since(F, 'd'); if (a < 2300 && a > 300) F.alive().forEach(function (f) { f.cheer = true; }); else F.foes.forEach(function (f) { f.cheer = false; }); },
    hud: function (F) { var a = since(F, 'd'); if (a > 500 && a < 2000) txt('BRAKKA!', 40, 70, 8, COL.orange); },
    when: win('d', 1500, 1600) });

  /* 4 */ add({ id: 'kept', name: 'EVERYTHING KEPT', tag: 'safe', rule: 'at 0: a short board drops: coins, loot, XP, each STAMPED KEPT; then -1 wave and on',
    idea: 'answers the fear before it forms: the fight dims for 2 s and a wooden board drops in with three rows (coin + 184, chest + 3, star + XP). A gold KEPT stamp thunks onto each row, one per 250 ms. The coin counter top right does not move. Then -1 wave, full HP, fighting again.',
    cost: 'low: one board sprite, 3 icons, a stamp sprite, numbers; reads the run totals',
    fight: { seed: 15, waves: WAVES.climb, startWave: 7, dmgMul: 2.6, heroStart: 380 },
    init: function (F) { F.coins = 184; },
    onDown: function (F) { F.mem.k = F.now; F.after(2600, function () { F.pushBack(1, { gap: 300 }); }); },
    over: function (F, X) { var a = since(F, 'k'); if (a > 2600) return; dim(X, 0.4 * Math.min(1, a / 200)); var y = R(lerp(-60, 38, eo(Math.min(1, a / 300)))), x = 78;
      panel(X, x, y, 100, 62, '#5A3A22', '#8A5A34'); for (var i = 0; i < 3; i++) { var ry = y + 6 + i * 19; rect(X, x + 4, ry, 92, 16, '#3E2614');
        if (i === 0) coinIcon(X, x + 9, ry + 5); else if (i === 1) { rect(X, x + 8, ry + 4, 9, 8, COL.ink); rect(X, x + 9, ry + 5, 7, 6, '#B0702C'); rect(X, x + 9, ry + 7, 7, 1, GOLD); } else { star(X, x + 12, ry + 8, CY); star(X, x + 12, ry + 8, '#FFFFFF'); rect(X, x + 9, ry + 7, 7, 3, CY); rect(X, x + 11, ry + 5, 3, 7, CY); }
        var st = a - 450 - i * 260; if (st > 0) { var s = st < 90 ? 1.6 - st / 150 : 1, sw = R(30 * s), sh = R(11 * s), sx = x + 70 - sw / 2, sy = ry + 8 - sh / 2; rect(X, sx - 1, sy - 1, sw + 2, sh + 2, COL.ink); rect(X, sx, sy, sw, sh, GOLD); rect(X, sx + 1, sy + 1, sw - 2, sh - 2, '#E0A020'); } } },
    hud: function (F) { var a = since(F, 'k'); if (a > 2600) return; var y = lerp(-60, 38, eo(Math.min(1, a / 300))), lab = ['184', '+3', 'XP'];
      for (var i = 0; i < 3; i++) { var ry = y + 6 + i * 19; txt(lab[i], 108, ry + 12, 7, '#FFF4D8'); if (a - 450 - i * 260 > 0) txt('KEPT', 148, ry + 12, 6.5, '#3A1A02', 'center', '#FFF0A8'); } },
    when: win('k', 1350, 1450) });

  /* 5 */ add({ id: 'hint', name: 'THE HINT', tag: 'safe', rule: 'at 0: the foe that dropped him in a frame + ONE gold button with before > after; the upgrade is used at once',
    idea: 'the natural door to UPGRADES: his killer stands framed on the left with its hit number; on the right ONE gold button UPGRADE SWORD with ELITE 8.0 s > 6.1 s. A hand taps it (in the lab; in the game it waits, and the fight goes on after 3 s anyway). The new +30% shows on his plate and he beats that same elite on the retry.',
    cost: 'medium: a portrait frame (bust of the foe), one button, the before>after maths from the sim; a link to the upgrades page',
    fight: { seed: 21, waves: WAVES.climb, startWave: 6, dmgMul: 2.6, heroStart: 400 },
    chips: function (F) { return F.heroMul > 1 ? [['SWORD +30%', GOLD]] : []; },
    onDown: function (F, src) { F.mem.h = F.now; F.mem.kid = src ? src.h : null; F.mem.kd = src ? R(src.dmg) : 0; F.after(1500, function () { F.mem.tap = F.now; }); F.after(1900, function () { F.heroMul = 1.3; F.word('+30%', 40, 30, 8, GOLD, 1200); F.pushBack(0, { gap: 600 }); }); },
    over: function (F, X) { var a = since(F, 'h'); if (a > 1900) return; dim(X, 0.5 * Math.min(1, a / 250)); var u = eo(Math.min(1, a / 300));
      panel(X, R(lerp(-60, 46, u)), 44, 56, 60, '#2A0C14', COL.red); if (F.mem.kid) { var t0 = 130 - K.topOf(F.mem.kid); E.fig(X, F.mem.kid, { anim: 'idle', tick: 0, x: R(lerp(-60, 46, u)) + 32, y: 47 + 130 - t0, flip: true, clipY: [t0, t0 + 44] }); }
      var bx = R(lerp(W + 10, 124, u)); goldBtn(X, bx, 54, 88, 40, since(F, 'tap') < 250); if (since(F, 'tap') < 9e8 || a > 900) hand(X, bx + 64, 78, a / 1000); },
    hud: function (F) { var a = since(F, 'h'); if (a > 1900) return; var u = eo(Math.min(1, a / 300)), bx = lerp(W + 10, 124, u), px = lerp(-60, 46, u);
      txt(String(F.mem.kd || 60), px + 28, 100, 7, RED); txt('UPGRADE SWORD', bx + 44, 67, 6.4, '#3A1A02', 'center', '#FFF0A8'); txt('8.0s > 6.1s', bx + 44, 82, 7, '#FFFFFF', 'center', '#7A3A02'); if (a > 900) txt('TAP', bx + 76, 100, 6, '#FFFFFF'); },
    when: win('h', 1200, 1300) });

  /* 6 */ add({ id: 'close', allMs: 17000, name: 'SO CLOSE', tag: 'safe', rule: 'if the foe that dropped him had under 15% HP: freeze, its bar is blown up big with the HP left; retry the SAME wave at full',
    idea: 'the near miss is the strongest "one more" in games: the frame freezes on the killer, its HP bar grows to half the screen with a sliver of red and "54 LEFT", a ruler shows how little. No push back this time: same wave, full HP, and the foe comes back hurt. The retry wins in 2 s.',
    cost: 'low: freeze (exists), one big bar drawn from the foe numbers, a rule in the loss handler',
    fight: { seed: 25, waves: function (n) { return n === 6 ? [eli(1, { hp: 560, dmg: 140 })] : WAVES.climb(n); }, startWave: 6, dmgMul: 1, heroStart: 260, cardEvery: 7000, healWave: 0 },
    init: function (F) { F.hero.atkCd = 300; },
    onDown: function (F, src) { var e = src || F.alive()[0]; if (!e || e.hp > e.max * 0.15) { F.after(1400, function () { F.pushBack(1); }); return; } F.mem.c = F.now; F.mem.e = e ? { hp: e.hp, max: e.max, f: e } : null;
      F.after(1900, function () { var f = F.mem.e && F.mem.e.f; F.revive(1); F.word('ONE MORE', HX + 20, GY - 74, 10, GOLD, 1100); if (f && !f.dead) { f.hp = Math.min(f.hp, f.max * 0.3); f.trail = f.hp; } }); },
    over: function (F, X) { var a = since(F, 'c'), e = F.mem.e; if (a > 1900 || !e) return; dim(X, 0.55); var w = 180, x = 38, y = 58, fr = e.hp / e.max, g = R(w * fr);
      panel(X, x - 4, y - 18, w + 8, 44, '#1A1430'); rect(X, x - 1, y - 1, w + 2, 14, COL.ink); rect(X, x, y, w, 12, '#2A0C14'); rect(X, x, y, Math.max(2, g), 12, COL.red); rect(X, x, y, Math.max(2, g), 2, '#FF8070');
      if (Math.floor(a / 100) & 1) rect(X, x + g, y - 4, 1, 20, '#FFFFFF'); for (var i = 0; i <= 10; i++) rect(X, x + R(w * i / 10), y + 13, 1, i % 5 ? 2 : 4, '#8E9CBC'); },
    hud: function (F) { var a = since(F, 'c'), e = F.mem.e; if (a > 1900 || !e) return; txt('SO CLOSE!', W / 2, 52, 10, GOLD); txt(R(e.hp) + ' LEFT', 38 + R(180 * e.hp / e.max) + 22, 84, 7, RED, 'left'); },
    when: win('c', 600, 700) });

  /* 7 */ add({ id: 'revenge', allMs: 18000, name: 'REVENGE', tag: 'wild', rule: 'the foe that dropped him gets a WANTED poster; -1 wave; when it comes back it is marked, he hits it +25%, and it pays x3',
    idea: 'losing gives you a target: the killer gets a little WANTED poster pinned over its bar (its face, a skull, x3). Pushed back one wave, the next try meets the SAME foe, still wearing the poster. He hits it harder (REVENGE +25% shown on the hits) and its death throws a triple coin fountain with REVENGE! Grudges are fun for kids.',
    cost: 'medium: a poster sprite with the foe bust, a mark on one foe across waves, a bonus in the damage function',
    fight: { seed: 31, waves: function (n) { return n >= 7 ? [eli(1, { dmg: 95, hp: 700, wanted: true }), fod(2)] : [reg(n), fod(n)]; }, startWave: 7, dmgMul: 2.2, heroStart: 320 },
    onDown: function (F, src) { F.mem.r = F.now; F.mem.kid = src && src.h; F.after(1500, function () { F.pushBack(1); }); },
    on: function (F, e, v) { if (e === 'wave' && F.downs) { F.alive().forEach(function (f) { if (f.spec.wanted) { f.marked = true; F.mem.back = F.now; } }); } },
    onDamage: function (F, f, dealt, kind) { if (f.marked && kind !== 'revenge' && dealt > 0 && !f.dead) { var x = R(dealt * 0.25); F.mem.rv = F.now; f.hp = Math.max(0, f.hp - x); } },
    update: function (F) { F.foes.forEach(function (f) { if (f.marked && f.dead && !f.paid) { f.paid = true; F.mem.pay = F.now; F.coin(f.x, f.y - 24, 18); F.word('REVENGE!', f.x - 10, 54, 12, RED, 1300); F.shk(4, 260); } }); },
    front: function (F, X) { F.foes.forEach(function (f) { if (!(f.marked || (f.spec.wanted && F.mem.r !== undefined && since(F, 'r') < 1500 && since(F, 'r') > 300)) || f.dead) return; var x = R(f.x - 14), y = R(f.y - f.top - 34);
        rect(X, x - 1, y - 1, 20, 24, COL.ink); rect(X, x, y, 18, 22, '#E8D8B0'); rect(X, x + 2, y + 2, 14, 3, '#7A1622'); var t0 = 130 - f.top; E.fig(X, f.h, { anim: 'idle', tick: 0, x: x + 9 + 3, y: y + 133 - t0, flip: true, clipY: [t0, t0 + 11] }); skull(X, x + 7, y + 16, '#7A1622'); }); },
    hud: function (F) { if (since(F, 'r') < 1500) txt('WANTED', W / 2 + 40, 54, 9, '#E8D8B0', 'center', '#7A1622'); },
    when: function (F) { return F.downs && F.foes.some(function (f) { return f.marked && !f.dead && f.hp < f.max * 0.7; }) && since(F, 'rv') < 120; } });

  /* 8 */ add({ id: 'endless', allMs: 24000, name: 'ENDLESS: RUN END', tag: 'safe', rule: 'endless waves until he falls; then BEST rolls up, pay counts, idle rate before > after; RUN 2 starts at wave 1 with the BEST flag',
    idea: 'the endless mode ending (their rule: restart at 1, keep the best). He climbs fast, falls at wave 12-14; the fight dims, the wave reached rolls next to the old best, NEW BEST pops in gold, coins count up and fly to the counter, and the idle pay line shows the reason to care: IDLE 40/min > 56/min. Then run 2 starts by itself.',
    cost: 'medium: a tally card (3 lines), count-up numbers, coin flight; best wave stored per player',
    fight: { seed: 36, waves: WAVES.endless, startWave: 5, dmgMul: 1.3, heroStart: 1000, heroMul: 2.6, healWave: 0.02, waveGap: 300, best: 7, cardEvery: 3000 }, noBest: false,
    waveLabel: function (F) { return 'ENDLESS ' + Math.max(1, F.wave); },
    onDown: function (F) { var w = F.wave; F.mem.e = F.now; F.mem.w = w; F.mem.old = F.best; F.mem.pay = w * 22; F.after(1500, function () { if (w > F.best) F.best = w; F.coin(W / 2, 80, 16); F.coins += F.mem.pay - 16; });
      F.after(3600, function () { F.foes.forEach(function (f) { if (!f.dead) { f.leaving = true; } }); F.after(500, function () { F.foes = F.foes.filter(function (f) { return !f.leaving; }); F.wave = 0; F.revive(1); F.nextWaveT = F.now + 300; F.mem.run2 = F.now; }); }); },
    over: function (F, X) { var a = since(F, 'e'); if (a > 3600) return; dim(X, 0.55 * Math.min(1, a / 300)); panel(X, 58, 36, 140, 74, '#1A1430', GOLD); },
    hud: function (F) { var a = since(F, 'e'); if (a < 3600) { var w = F.mem.w, n = R(lerp(0, w, Math.min(1, a / 700)));
        txt('WAVE ' + n, W / 2, 54, 11, '#FFF4D8'); if (a > 800) txt(w > F.mem.old ? 'NEW BEST!' : 'BEST ' + F.mem.old, W / 2, 68, w > F.mem.old ? 9 + (a < 900 ? 2 : 0) : 7, w > F.mem.old ? GOLD : '#C9D6F0');
        if (a > 1200) txt('+' + R(lerp(0, F.mem.pay, Math.min(1, (a - 1200) / 600))), W / 2, 84, 8, GOLD); if (a > 1900) txt('IDLE ' + (F.mem.old * 4 + 4) + ' > ' + (Math.max(w, F.mem.old) * 4 + 4) + '/min', W / 2, 100, 6.5, GRN); }
      else if (since(F, 'run2') < 1600) txt('RUN 2', W / 2, 60, 12, GOLD); },
    when: win('e', 2300, 2400) });

  /* 9 */ add({ id: 'grog', allMs: 25000, name: 'GROG FLASKS', tag: 'safe', rule: 'three flasks on his plate; under 20% HP one flies in and he drinks (+40%); when all are gone, -1 wave and they refill',
    idea: 'a near-death save you can COUNT: three green bottles on the plate. Under 20% a bottle arcs in from a crate behind him, he tips it back (+400 GROG!), one bottle goes grey. The run ends only when the shelf is empty, so danger grows step by step and the player sees the ending coming. Refill on the push back.',
    cost: 'low: bottle icon x3 on the plate, a bottle flying on an arc, a heal; one threshold rule',
    fight: { seed: 41, waves: WAVES.crowd, startWave: 6, dmgMul: 3.6, heroStart: 900, healWave: 0 },
    init: function (F) { F.mem.f = 3; },
    chips: function (F) { return []; },
    update: function (F) { var h = F.hero; if (!h.down && F.mem.f > 0 && h.hp < h.max * 0.2 && since(F, 'drink') > 900) { F.mem.f--; F.mem.drink = F.now; F.act({ anim: 'victory', tick: 2, ms: 500, hold: true }); F.after(380, function () { F.healHero(h.max * 0.4, { s: 3 }); F.word('GROG!', HX, GY - 70, 9, GRN, 900); }); } },
    onDown: function (F) { F.mem.out = F.now; F.word('SHELF EMPTY', HX + 20, GY - 74, 8, '#C9D6F0', 1100); F.after(1500, function () { F.pushBack(1); F.mem.f = 3; F.mem.ref = F.now; }); },
    over: function (F, X) { for (var i = 0; i < 3; i++) { var x = 54 + i * 13, y = 15, on = i < F.mem.f; rect(X, x - 1, y - 1, 10, 18, COL.ink); rect(X, x + 2, y, 4, 4, on ? '#C8C8D8' : '#3A3448'); rect(X, x, y + 4, 8, 12, on ? COL.grn : '#3A3448'); if (on) { rect(X, x + 1, y + 6, 2, 7, GRN); rect(X, x, y + 9, 8, 2, '#E8D8B0'); } if (since(F, 'ref') < 700 && (Math.floor(F.now / 80) & 1)) rect(X, x, y + 4, 8, 12, '#FFFFFF'); } },
    front: function (F, X, hp) { var a = since(F, 'drink'); if (a > 520) return; var u = Math.min(1, a / 380), x = lerp(HX - 50, hp.x + 4, u), y = lerp(GY - 20, GY - 34, u) - 30 * Math.sin(Math.PI * u);
      rect(X, x - 3, y - 6, 9, 15, COL.ink); rect(X, x, y - 5, 3, 4, '#C8C8D8'); rect(X, x - 2, y - 1, 7, 9, COL.grn); rect(X, x - 2, y + 2, 7, 2, '#E8D8B0'); },
    behind: function (F, X) { var x = HX - 56; rect(X, x - 1, GY - 13, 16, 13, COL.ink); rect(X, x, GY - 12, 14, 12, '#7A5230'); rect(X, x, GY - 7, 14, 1, '#4A2E1A'); rect(X, x + 6, GY - 12, 1, 12, '#4A2E1A'); },
    when: win('drink', 220, 300) });

  /* 10 */ add({ id: 'rope', name: 'NOT TODAY', tag: 'wild', rule: 'a lethal blow: Hale\'s rope yanks him back out of the swing; the blade hits the deck; 20 s cooldown (rope icon)',
    idea: 'a crew save that SHOWS the danger: the killing blow is already coming down when a rope snaps round his waist from the left and yanks him back 30 px; the blade bites the empty deck (sparks, a crack), NOT TODAY! from Hale at the rail. The near miss is the show. A rope icon on the plate counts down 20 s.',
    cost: 'medium: the mate at the rail (2 poses), a rope line (1 px segments), a crack sprite; a cooldown',
    fight: { seed: 44, waves: WAVES.climb, startWave: 7, dmgMul: 2.4, heroStart: 300, healWave: 0.25 },
    chips: function (F) { var c = Math.max(0, 20 - since(F, 'y') / 1000); return [[c > 0 && since(F, 'y') < 9e8 ? 'ROPE ' + Math.ceil(c) + 's' : 'ROPE READY', c > 0 && since(F, 'y') < 9e8 ? '#8E9CBC' : COL.orange]]; },
    onLethal: function (F, ev) { if (since(F, 'y') < 20000) return false; F.mem.y = F.now; ev.cancel = true; F.hero.immuneUntil = F.now + 700; F.saved += ev.raw;
      F.act({ anim: 'hurt_air', tick: 1, dx: -30, ms: 520, hold: false }); F.word('NOT TODAY!', HX - 40, 62, 9, COL.orange, 1100); F.word('MISS', HX + 8, GY - 50, 7, '#C8D2E8', 600);
      F.burst(HX + 8, GY - 2, 14, [COL.pale, GOLD, COL.dust], 150, 400, 500, 1); F.shk(3, 200); F.mem.crack = F.now; return true; },
    behind: function (F, X, hp) { var m = F.mem.m || (F.mem.m = { id: 'hale', x: 22 }); var a = since(F, 'y'); m.anim = a < 600 ? 'attack' : 'idle'; m.tick = a < 600 ? 6 : undefined; drawMate(F, X, m, { noBar: true });
      if (since(F, 'crack') < 3000) { rect(X, HX + 4, GY, 12, 1, COL.ink); rect(X, HX + 8, GY + 1, 5, 1, COL.ink); }
      if (a < 600) { var hx = hp.x, hy = GY - 22; X.fillStyle = COL.ink; E.pline(X, 30, GY - 31, hx, hy - 1, 4); X.fillStyle = '#E8C890'; E.pline(X, 30, GY - 30, hx, hy, 2); rect(X, hx - 6, hy - 1, 12, 2, '#C9A87C'); } },
    when: win('y', 160, 240) });

  /* 11 */ add({ id: 'mist', allMs: 19000, name: 'RED MIST', tag: 'wild', rule: 'under 30% HP: attack speed x2, crit 45%, each kill heals 4%; red edge on the screen and on him; low HP becomes the fun part',
    idea: 'losing is turned into a comeback engine: once his bar goes under 30% the screen edges pulse red, he gets a red outline, swings twice as fast with red-gold crits, and every kill gives back a little. The player WANTS to be low. If he still falls, -1 wave, but most of the time he claws back.',
    cost: 'low: a red frame (4 rects), an outline copy of the hero, two numbers in the fight loop',
    fight: { seed: 47, waves: WAVES.crowd, startWave: 6, dmgMul: 2.2, heroStart: 520, healWave: 0.05 },
    update: function (F) { var h = F.hero, on = !h.down && h.hp > 0 && h.hp < h.max * 0.3; if (on && !F.mem.on) { F.mem.on = true; F.mem.t = F.now; F.word('RED MIST', HX + 6, GY - 74, 10, RED, 1200); } if (!on && F.mem.on && h.hp >= h.max * 0.3) { F.mem.on = false; }
      F.o.atkEvery = F.mem.on ? 300 : 600; F.o.crit = F.mem.on ? 0.45 : 0.15; },
    on: function (F, e) { if (e === 'kill' && F.mem.on) F.healHero(F.hero.max * 0.04, { s: 2 }); },
    over: function (F, X) { if (!F.mem.on) return; var p = 0.35 + 0.25 * Math.sin(F.now / 120); X.fillStyle = 'rgba(232,64,44,' + p + ')'; X.fillRect(0, 0, W, 4); X.fillRect(0, H - 4, W, 4); X.fillRect(0, 0, 4, H); X.fillRect(W - 4, 0, 4, H); },
    heroDraw: function (F, X, hp) { E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL, mode: hp.mode || '', outline: F.mem.on ? COL.red : undefined }); },
    when: function (F) { return F.mem.on && since(F, 't') > 900 && F.hero.atkT > F.now - 60; } });

  /* 12 */ var CREW = ['brakka', 'oro', 'hale'];
  add({ id: 'crewfights', name: 'CREW FIGHTS ON', tag: 'wild', rule: 'at 0 he lies down; three mates jump in and fight; every kill they make sends gold to his bar (+34%); full = he gets up',
    idea: 'the loss becomes the crew\'s turn: he goes down and Brakka, Oro and Hale leap in front of him with their own small bars. Each kill they make sends a gold thread into his empty bar; at three kills the bar is full, he rises (BACK UP) and they step back. The player learns the crew matter without a single menu.',
    cost: 'medium: 3 mate sprites fighting (dash, attack, hit), 3 small bars, a thread from each kill; the hero lies 4-6 s',
    fight: { seed: 52, waves: function (n) { return n >= 7 ? [eli(0, { dmg: 80 }), reg(1), fod(2), fod(0)] : [reg(n), fod(n)]; }, startWave: 7, dmgMul: 2.3, heroStart: 330 },
    init: function (F) { F.mem.cr = CREW.map(function (id, i) { return { id: id, x: -20 - i * 14, hp: 260, max: 260, trail: 260, lastHitT: -9e9, cd: 300 + i * 250 }; }); F.mem.fill = 0; },
    onDown: function (F) { F.mem.d = F.now; F.mem.fill = 0; F.word('CREW!', HX + 10, GY - 74, 10, COL.orange, 1000); },
    update: function (F) { if (!F.hero.down) return; var self = F, tg = F.target(); F.mem.cr.forEach(function (m, i) { if (m.trail < m.hp) m.trail = m.hp; if (F.now - m.lastHitT > 400) m.trail = Math.max(m.hp, m.trail - 3);
        m.cd -= K.STEP * F.scale; if (m.cd <= 0 && tg && since(F, 'd') > 600) { m.cd = 650; m.hitT = F.now; F.after(120, function () { var t = F.target(); if (!t) return; F.mem.by = true; F.hitFoe(t, R(F.r(70, 110)), 'basic'); F.mem.by = false; }); } });
      // one foe swings at the front mate now and then
      if (since(F, 'mh') > 1100 && since(F, 'd') > 900 && tg) { F.mem.mh = F.now; var m = F.mem.cr[0], d = R(F.r(20, 40)); m.hp = Math.max(30, m.hp - d); m.lastHitT = F.now; F.num(m.x - 4, GY - 46, d, 2, '#FFB0A0', COL.red, { vx: -4 }); } },
    on: function (F, e) { if (e === 'kill' && F.hero.down && F.mem.by === true) { var t = F.foes.filter(function (f) { return f.dead; }).sort(function (a, b) { return b.deadT - a.deadT; })[0]; F.mem.fill = Math.min(3, F.mem.fill + 1); F.mem.ft = F.now;
        if (t) F.thread(t.x - 4, t.y - 30, { x: 20, y: 9 }, 10, [GOLD, '#FFF4A8'], 520);
        if (F.mem.fill >= 3 || !F.alive().length) F.after(560, function () { if (F.hero.down) { F.revive(1); F.word('BACK UP!', HX, GY - 74, 10, GOLD, 1100); F.mem.up = F.now; } }); } },
    behind: function (F, X) { var d = F.hero.down, a = since(F, 'up'); F.mem.cr.forEach(function (m, i) { var tx = d ? HX + 22 + i * 14 : (a < 1200 ? HX - 24 - i * 14 : -30 - i * 16); m.x += (tx - m.x) * 0.12;
        m.anim = Math.abs(tx - m.x) > 2 ? 'walkin' : (F.now - (m.hitT || -9e9) < 260 ? 'attack' : F.now - m.lastHitT < 220 ? 'hit' : 'idle'); m.tick = m.anim === 'walkin' ? Math.floor(F.now / 60) & 3 : m.anim === 'attack' ? Math.min(9, Math.floor((F.now - m.hitT) / 30)) : m.anim === 'hit' ? 1 : undefined; if (m.x > -24) drawMate(F, X, m); }); },
    over: function (F, X) { if (!F.hero.down) return; var w = 74, g = R(w * F.mem.fill / 3); rect(X, 16, 6, g, 7, since(F, 'ft') < 160 ? '#FFFFFF' : GOLD); for (var i = 1; i < 3; i++) rect(X, 16 + R(w * i / 3), 6, 1, 7, COL.ink); },
    hud: function (F) { if (F.hero.down) txt('REVIVE ' + F.mem.fill + '/3', 16, 24, 6.4, GOLD, 'left'); },
    when: function (F) { return F.hero.down && F.mem.fill >= 1 && since(F, 'ft') > 150 && since(F, 'ft') < 260; } });

  /* 13 */ add({ id: 'bargain', name: "DAVY'S BARGAIN", tag: 'wild', rule: 'at 0: a sea locker rises with two offers: GOLD = -1 wave (safe), VIOLET = rise now, foes +50% HP, loot x2; auto takes gold',
    idea: 'a choice instead of a verdict: the deck darkens green, a barnacled locker bursts up behind him and opens on two plates: the gold safe step (-1 WAVE) and a violet risk (RISE NOW: foes tougher, loot x2). AUTO always takes gold (rule: gold = the free recommended step); MANUAL players can gamble. The lab shows the gamble: he rises violet, the foes turn violet, kills rain double coins.',
    cost: 'medium: a locker sprite (3 frames), two plates, a violet tint copy of the foes (pre-made on Roblox), x2 coin rule',
    fight: { seed: 57, waves: WAVES.climb, startWave: 7, dmgMul: 2.5, heroStart: 340 },
    onDown: function (F) { F.mem.b = F.now; F.after(1100, function () { F.mem.tap = F.now; }); F.after(1500, function () { F.mem.risk = true; F.revive(0.6); F.alive().forEach(function (f) { f.max = R(f.max * 1.5); f.hp = R(f.hp * 1.5); f.trail = f.hp; f.curse = true; }); F.word('RISE!', HX, GY - 74, 11, VIO, 1100); }); },
    on: function (F, e) { if (e === 'kill' && F.mem.risk) { var t = F.foes.filter(function (f) { return f.dead && f.curse && !f.paid2; })[0]; if (t) { t.paid2 = true; F.coin(t.x, t.y - 20, 6); F.word('x2', t.x - 4, t.y - t.top - 16, 8, VIO, 700); } } },
    behind: function (F, X, hp) { var a = since(F, 'b'); if (a > 1500) return; var u = eo(Math.min(1, a / 400)), x = HX - 36, y = GY - R(28 * u); rect(X, x - 1, y - 1, 26, 22, COL.ink); rect(X, x, y, 24, 20, '#2E4A3A'); rect(X, x, y + 6, 24, 2, '#5A7A50'); rect(X, x + 10, y + 8, 4, 4, '#C9A87C'); for (var i = 0; i < 5; i++) rect(X, x + 2 + i * 5, y + 15, 2, 2, '#8AB0A0'); },
    over: function (F, X) { var a = since(F, 'b'); if (a < 1500) { dim(X, 0, 'rgba(20,60,50,' + (0.45 * Math.min(1, a / 300)) + ')'); var u = eo(Math.min(1, (a - 200) / 300)); if (a > 200) { goldBtn(X, 54, R(lerp(150, 50, u)), 66, 34, false); rect(X, 135, R(lerp(150, 50, u)) - 1, 68, 36, COL.ink); rect(X, 136, R(lerp(150, 50, u)), 66, 34, since(F, 'tap') < 300 ? '#5A2A8A' : '#7A4AB0'); rect(X, 136, R(lerp(150, 50, u)), 66, 1, '#E0C8FF'); if (a > 700) hand(X, 180, 74, a / 1000); } }
      if (F.mem.risk && !F.hero.down) { X.fillStyle = 'rgba(120,60,200,0.10)'; X.fillRect(0, 0, W, H); } },
    hud: function (F) { var a = since(F, 'b'); if (a < 1500 && a > 450) { txt('-1 WAVE', 87, 70, 7, '#3A1A02', 'center', '#FFF0A8'); txt('SAFE', 87, 80, 5.5, '#7A3A02', 'center', '#FFF0A8'); txt('RISE NOW', 169, 66, 7, '#FFFFFF', 'center', '#2A1040'); txt('LOOT x2', 169, 78, 6, VIO, 'center', '#2A1040'); } },
    heroDraw: function (F, X, hp) { E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL, mode: hp.mode || '', outline: F.mem.risk && !F.hero.down ? '#9A60E0' : undefined }); },
    when: win('b', 1000, 1080) });

  /* 14 */ add({ id: 'sea', allMs: 20000, name: 'THE SEA SAVES', tag: 'wild', rule: 'once a fight, the lethal blow calls a wave: water sweeps the deck, throws every ordinary foe overboard (they pay), he clings to the rail at 1 HP + 25%',
    idea: 'the world rescues him: the killing blow lands, a green-blue wall of water rises over the rail and rolls across the deck; the foes tumble off the right edge (coins), he holds on. Spectacle as a save, and it explains nothing: you just watch the sea be on your side. Once per fight.',
    cost: 'medium: a wave strip (3-4 sprites moved across), foes in tumble, coin pay; one-shot rule',
    fight: { seed: 61, waves: WAVES.crowd, startWave: 6, dmgMul: 2.4, heroStart: 360 },
    chips: function (F) { return [[F.mem.used ? 'SEA USED' : 'SEA x1', F.mem.used ? '#8E9CBC' : CY]]; },
    onLethal: function (F, ev) { if (F.mem.used) return false; F.mem.used = true; F.mem.s = F.now; ev.cancel = true; var h = F.hero; h.hp = 1; h.immuneUntil = F.now + 1600; h.noAttack = true;
      F.word('THE SEA!', W / 2 + 30, 52, 12, CY, 1300); F.act({ anim: 'crouch', tick: 1, ms: 1200, hold: true });
      F.after(500, function () { F.alive().forEach(function (f, i) { F.after(i * 60, function () { if (f.dead) return; if (f.tier === 'elite' || f.tier === 'boss') { F.hitFoe(f, R(f.max * 0.3), 'card'); f.recoil = { t0: F.now, until: F.now + 500, dx: 20 }; } else { F.hitFoe(f, f.hp, 'card'); } }); }); });
      F.after(1200, function () { h.noAttack = false; F.healHero(h.max * 0.25, { s: 3 }); }); return true; },
    over: function (F, X) { var a = since(F, 's'); if (a > 1400) return; var u = Math.min(1, a / 1200), fx = R(lerp(-30, W + 110, eo(u))), hh = 78 * Math.sin(Math.PI * u);
      for (var c = 0; c < 110; c += 2) { var x = fx - c; if (x < -2 || x > W) continue; var pr = c < 22 ? Math.sin(c / 22 * Math.PI / 2) : 1 - (c - 22) / 140, top = R(GY + 14 - hh * pr - Math.sin(c / 7 + F.now / 90) * 2);
        rect(X, x, top, 2, GY + 20 - top, c < 30 ? '#3AA8B8' : '#2A8A9A'); rect(X, x, top, 2, 3, '#C8F4FF'); if ((c / 2) % 5 === 1) rect(X, x, top + 10 + (c % 7), 2, 2, '#9FE8FF'); }
      var cx = fx - 22, cy = R(GY + 14 - hh); rect(X, cx - 2, cy - 6, 18, 6, '#FFFFFF'); rect(X, cx + 12, cy - 2, 6, 6, '#C8F4FF'); rect(X, cx + 14, cy + 4, 3, 3, '#FFFFFF'); },
    when: win('s', 560, 640) });

  /* 15 */ add({ id: 'wall', allMs: 42000, name: 'THE WALL', tag: 'safe', rule: 'a wall wave beats him; -1 wave, the easy wave repeats fast and a POWER bar fills per kill up to the wall\'s mark; full = he walks up and breaks it',
    idea: 'the idle loop drawn as one bar: the IRON CHIEF at wave 8 drops him; the plate shows a power bar with a red notch = what the wall needs. Wave 7 repeats on its own, every kill adds a gold tick (+3% damage), the bar crosses the notch, READY, and he walks up to wave 8 and breaks the chief. This is what an AFK player sees over an hour, squeezed into 20 s.',
    cost: 'medium: a power bar with a notch, a repeat-wave rule (farm until ready), a power knob in the damage; the real game would use upgrades',
    fight: { seed: 66, waves: function (n, F) { if (n >= 8 && F.mem.farm && !F.mem.ready) { F.wave = 7; n = 7; } return WAVES.wall(n); }, startWave: 8, dmgMul: 1.5, heroStart: 650, waveGap: 400, healWave: 0.3 },
    init: function (F) { F.mem.p = 0; F.mem.need = 9; },
    onDown: function (F) { F.mem.d = F.now; F.mem.farm = true; F.word('THE WALL', 200, 50, 9, RED, 1300); F.after(1500, function () { F.pushBack(1); }); },
    on: function (F, e, v) { if (e === 'kill' && F.mem.farm) { F.mem.p = Math.min(F.mem.need + 2, F.mem.p + 1); F.mem.pt = F.now; F.heroMul = 1 + F.mem.p * 0.06; if (F.mem.p >= F.mem.need && !F.mem.ready) { F.mem.ready = F.now; F.word('READY', W / 2 + 8, 44, 9, GOLD, 1200); } }
      if (e === 'kill' && v === 'elite' && F.mem.ready) { F.mem.broke = F.now; F.word('WALL BROKEN', W / 2, 60, 12, GOLD, 1500); F.coin(190, 100, 14); } },
    over: function (F, X) { if (!F.mem.farm) return; var x = 100, y = 28, w = 72, g = R(w * Math.min(1, F.mem.p / (F.mem.need + 2))); panel(X, x - 2, y - 2, w + 4, 9, '#1A1430'); rect(X, x, y, g, 5, since(F, 'pt') < 120 ? '#FFFFFF' : GOLD); for (var i = 1; i <= F.mem.p; i++) rect(X, x + R(w * i / (F.mem.need + 2)), y, 1, 5, COL.goldD);
      var nx = x + R(w * F.mem.need / (F.mem.need + 2)); rect(X, nx, y - 3, 2, 11, RED); skull(X, nx + 4, y - 1, RED); },
    hud: function (F) { if (F.mem.farm && !F.mem.broke) txt('POWER +' + R(F.mem.p * 6) + '%', W / 2 + 8, 44, 6, GOLD); },
    when: function (F) { return F.mem.farm && F.mem.p >= 5 && F.mem.p < 9 && since(F, 'pt') < 100; } });

  /* 16 */ add({ id: 'silly', name: 'KNOCKED SILLY', tag: 'wild', rule: 'at 0: comic KO: stars circle his head, OOF!, the ship parrot flies down and pecks him awake (3 pecks); -1 wave',
    idea: 'a loss you laugh at (players 9-17): instead of DEFEAT a cartoon KO: little stars spin round his head, a big OOF!, the crew parrot swoops in from the mast and pecks his head three times (each peck a tiny +), he pops up rubbing his head and the plate rolls back a wave. Shame is replaced by a gag the player wants to see again.',
    cost: 'low: 3 star sprites on a circle, a 2-frame parrot, a word; pushBack',
    fight: { seed: 71, waves: WAVES.climb, startWave: 7, dmgMul: 2.6, heroStart: 340 },
    onDown: function (F) { F.mem.k = F.now; F.after(2500, function () { F.pushBack(1, { gap: 200 }); }); },
    front: function (F, X, hp) { var a = since(F, 'k'); if (a > 2700) return; var cx = hp.x - 2, cy = GY - 12;
      for (var i = 0; i < 4; i++) { var an = F.now / 180 + i * Math.PI / 2, x = cx + Math.cos(an) * 14, y = cy - 6 + Math.sin(an) * 4; star(X, x, y, i & 1 ? '#FFF4A8' : GOLD); star(X, x + 1, y, i & 1 ? '#FFF4A8' : GOLD); }
      if (a > 700) { var u = Math.min(1, (a - 700) / 500), px = lerp(-10, cx + 8, eo(u)), py = lerp(20, cy - 26, eo(u)), pk = a > 1200 ? Math.floor((a - 1200) / 220) : -1, dn = pk >= 0 && pk < 3 && ((a - 1200) % 220) < 90 ? 4 : 0, fl = Math.floor(F.now / 90) & 1;
        X.save(); X.translate(R(px), R(py)); X.scale(2, 2); X.translate(-R(px), -R(py));
        rect(X, px - 4, py - 1 + dn, 9, 8, COL.ink); rect(X, px - 3, py + dn, 7, 6, '#3AB050'); rect(X, px - 3, py + dn, 7, 2, '#E8402C'); rect(X, px - 5, py + 2 + dn, 2, 1, '#FFD23C'); rect(X, px - 4, py + 1 + dn, 1, 1, COL.ink); if (u < 1) rect(X, px - 1, py + (fl ? -3 : 6), 5, 2, '#2A8A40'); rect(X, px + 3, py + 6 + dn, 4, 2, '#3A8AE0'); X.restore();
        if (dn) { F.mem.pk = F.now; } } },
    hud: function (F) { var a = since(F, 'k'); if (a < 1300) txt('OOF!', HX - 4, GY - 66 - (a < 120 ? 4 : 0), 13 + (a < 120 ? 3 : 0), '#FFE08A', 'center', '#7A3A02'); if (a > 1200 && a < 1900) txt('PECK', HX + 22, GY - 52, 6, GRN); },
    when: win('k', 1230, 1280) });

  /* 17 */ add({ id: 'ember', name: 'EMBER REVIVE', tag: 'wild', rule: 'fire fruit build: at 0 his body becomes a flame pillar; 1 s later he steps out at 40% and the blast hits every foe for 300 + burn',
    idea: 'a fruit power that owns the loss: he falls, his body flares into a column of pixel flame (the screen tints orange), the foes stagger back from the heat; he steps out of the fire at 40% and the column explodes outward: 300 to every foe plus burning. Once per fight; the fruit icon on his plate dims after. Turns the bloodline/fruit roll into a reason to want a fruit.',
    cost: 'medium: a flame column (4 frames), orange tint, burn ticks (exist), a fruit pip on the plate',
    fight: { seed: 77, waves: WAVES.crowd, startWave: 6, dmgMul: 2.4, heroStart: 360 },
    chips: function (F) { return [[F.mem.used ? 'EMBER USED' : 'EMBER x1', F.mem.used ? '#8E9CBC' : COL.orange]]; },
    onDown: function (F) { if (F.mem.used) { F.after(1400, function () { F.pushBack(1); }); return; } F.mem.used = true; F.mem.e = F.now; F.word('EMBER', HX + 4, GY - 80, 11, COL.orange, 1300);
      F.alive().forEach(function (f) { f.stagUntil = F.now + 1200; f.recoil = { t0: F.now, until: F.now + 400, dx: 10 }; });
      F.after(1050, function () { F.revive(0.4, { immune: 800 }); F.shk(5, 320); F.tint = { col: 'rgba(255,138,44,0.25)', t0: F.now, dur: 220 }; F.burst(HX, GY - 30, 30, [COL.orange, GOLD, COL.red, COL.pale], 220, 600, 200, 2);
        F.alive().forEach(function (f, i) { F.after(60 + i * 40, function () { F.hitFoe(f, 300, 'card'); f.burn = 4; f.burnDmg = 18; f.burnT = F.now + 500; }); }); }); },
    front: function (F, X, hp) { var a = since(F, 'e'); if (a > 1150) return; var hh = R(90 * Math.min(1, a / 300)), fl = Math.floor(F.now / 60);
      for (var i = -3; i <= 3; i++) { var col = [COL.red, COL.orange, GOLD, '#FFF4A8'][(Math.abs(i) + fl) % 4], h2 = hh - Math.abs(i) * 10 + ((fl + i) & 3) * 3; if (h2 > 0) rect(X, HX + 1 + i * 4, GY - h2, 4, h2, col); } },
    over: function (F, X) { var a = since(F, 'e'); if (a < 1100) dim(X, 0, 'rgba(255,120,30,' + (0.18 * Math.min(1, a / 200)) + ')'); },
    when: win('e', 600, 680) });

  /* 18 */ add({ id: 'snap', name: 'SNAP BACK', tag: 'safe', rule: 'no ceremony at all: he falls, the scene REWINDS for 0.8 s (foes walk backwards out), -1 wave, fighting again 1.3 s after the fall',
    idea: 'respect for the AFK player: the shortest possible loss. A tape-rewind look (three horizontal bands sliding, the foes walking backwards off the right edge, the WAVE number rolling back) and he is standing and swinging 1.3 s after he fell. One word: AGAIN. Measures what a loss costs in seconds; the others are judged against it.',
    cost: 'low: 3 band rects, foes in reverse walk, pushBack with a short gap',
    fight: { seed: 81, waves: WAVES.climb, startWave: 7, dmgMul: 2.6, heroStart: 340 },
    onDown: function (F) { F.mem.s = F.now; F.after(250, function () { F.pushBack(1, { gap: 700, walk: 50 }); }); },
    over: function (F, X) { var a = since(F, 's'); if (a < 250 || a > 1000) return; for (var i = 0; i < 3; i++) { var y = R(((a / 4 + i * 48) % 160) - 10); X.fillStyle = 'rgba(200,220,255,0.18)'; X.fillRect(0, y, W, 5); X.fillStyle = 'rgba(255,255,255,0.35)'; X.fillRect(0, y + 2, W, 1); }
      rect(X, 8, 40, 3, 10, '#FFFFFF'); rect(X, 4, 44, 4, 2, '#FFFFFF'); },
    hud: function (F) { var a = since(F, 's'); if (a > 250 && a < 1100) txt('AGAIN', W / 2, 74, 12, '#FFFFFF'); },
    when: win('s', 600, 680) });

  /* 19 */ add({ id: 'scars', allMs: 22000, name: 'BOSS SCARS', tag: 'safe', rule: 'he falls on the boss: the boss keeps its wounds; -1 wave; the next try starts the boss at the HP it had (dark SCAR part on its bar)',
    idea: 'a boss loss that still counts: the boss laughs (victory pose) but its bar keeps a dark red SCAR where he hurt it, with SCARS KEPT under it. After one easy wave the boss walks back in with that damage still on its bar, and the captain finishes it. Progress is never wiped, so a boss wall feels like a countdown, not a wall.',
    cost: 'low: the boss HP carried across one push back + a dark segment on the boss bar',
    fight: { seed: 86, waves: function (n) { var a = WAVES.boss(n); if (a[0].tier === 'boss') a[0].hp = 3000; return a; }, startWave: 2, dmgMul: 1.6, heroStart: 600, heroMul: 1.0, cardEvery: 3500, bigEvery: 4200 },
    init: function (F) { F.mem.bh = 3000; },
    on: function (F, e) { if (e === 'wave') { var b = boss(F); if (b) { b.hp = F.mem.bh; b.trail = b.hp; if (F.downs) { F.mem.back = F.now; F.word('SCARS KEPT', 128, 40, 8, '#FF8070', 1400); b.dmg = b.dmg * 0.5; F.o.dmgMul = 0.8; } } } },
    onDown: function (F) { var b = boss(F); F.mem.d = F.now; if (b) { F.mem.bh = b.hp; F.mem.scar = 1 - b.hp / b.max; } F.after(2000, function () { F.pushBack(1); }); },
    over: function (F, X) { var b = boss(F); if (b) bossBar(F, X, b, 0); else if (F.downs && since(F, 'd') < 2600) bossBar(F, X, { hp: F.mem.bh, max: 3000, trail: F.mem.bh }, 0);
      if (F.mem.scar && (b || since(F, 'd') < 2600)) { var hp = b ? b.hp : F.mem.bh; var sx0 = 78 + R(100 * F.mem.bh / 3000), sw0 = R(100 * (3000 - F.mem.bh) / 3000); rect(X, sx0, 26, sw0, 4, '#6A1A2A'); for (var i = 0; i < sw0; i += 4) rect(X, sx0 + i, 26 + (i / 4 & 1) * 2, 2, 2, '#C04050'); if (b && b.hp < F.mem.bh) { } } },
    hud: function (F) { var a = since(F, 'd'); if (a < 2000) txt('SCARS KEPT ' + R(100 * (F.mem.scar || 0)) + '%', 128, 40, 7, '#FF8070'); },
    when: win('d', 900, 980) });

  window.P9ITEMS = { list: L, WAVES: WAVES };
})();
