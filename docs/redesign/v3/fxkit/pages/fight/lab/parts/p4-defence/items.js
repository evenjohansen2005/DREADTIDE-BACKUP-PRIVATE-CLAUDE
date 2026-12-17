/* P4 DEFENCE: the items. Every item is a BUILD (a stat the player owns, no button) living in one LIVE fight.
   Shape of an item: { id, name, tag: safe|wild, idea, cost, stat (one line: what the number is and its cap), chips(F) -> [[text, colour]],
     fight: { seed, waves(n), dmgMul, ... }, defend(F, ev) (THE hook: change ev.out, call F.proc), + optional draw hooks behind/mid/front/over/hud/heroDraw,
     onDamage(F, foe, dealt, kind), onCard(F), update(F), when(F) (the sheet frame rule) }
   ev = { amt, raw, out, src (the foe), kind: 'melee'|'shot'|'slam', noNum } */
(function () {
  'use strict';
  var K = window.P4K, E = window.DJ, COL = E.COL, R = Math.round, rect = K.rect, txt = K.txt, eo = E.eo, lerp = E.lerp, GY = K.GY, HX = K.HX, W = K.W;
  var CY = '#9FE8FF', GOLD = COL.gold, VIO = '#C9A0FF', GRN = COL.grnL, STEEL = '#C8C8D8';

  /* ------------------------------------------------------------ waves (dojo cast + m1 swarm cast) */
  var FOD = ['m1_tin', 'urchin', 'm1_puffer'], REG = ['m1_brawler', 'm1_kelp', 'cadet', 'smuggler', 'm1_grunt'], ELI = ['m1_quarter', 'm1_captain', 'm1_chief'], RNG = ['spitter', 'kiter', 'm1_kelp'];
  function fod(i) { return { tier: 'fodder', id: FOD[i % FOD.length] }; } function reg(i) { return { tier: 'regular', id: REG[i % REG.length] }; } function eli(i) { return { tier: 'elite', id: ELI[i % ELI.length] }; }
  function rng(i) { return { tier: 'regular', id: RNG[i % RNG.length], ranged: true }; }
  var WAVES = {
    mix: function (n) { return [[reg(0), fod(1), rng(0)], [reg(1), reg(2), fod(2)], [eli(0), reg(3), rng(1)], [reg(4), fod(0), reg(0), fod(1)]][(n - 1) % 4]; },
    melee: function (n) { return [[reg(0), reg(1), fod(0)], [eli(0), reg(2)], [reg(3), reg(4), fod(1), fod(2)], [eli(1), fod(0)]][(n - 1) % 4]; },
    horde: function (n) { var a = []; for (var i = 0; i < 6; i++) a.push(fod(i + n)); a.push(reg(n)); return a; },
    ranged: function (n) { return [[reg(0), rng(0), rng(1), rng(2)], [fod(0), rng(1), rng(2), reg(1)]][(n - 1) % 2]; },
    boss: function (n) { return n === 1 ? [reg(0), fod(1)] : [{ tier: 'boss', id: 'brasswick', name: 'BRASSWICK' }]; },
    heavy: function (n) { return [[eli(0), reg(1)], [eli(1), eli(2)], [reg(2), eli(0), reg(3)]][(n - 1) % 3]; }
  };

  /* ------------------------------------------------------------ small shared shows */
  function drawFx(F, ms, fn) { F.fx.push({ type: 'draw', t0: F.now, dur: ms, fn: fn }); }
  function star(c, x, y, r, col) { c.fillStyle = col; c.fillRect(R(x - r), R(y), R(2 * r + 1), 1); c.fillRect(R(x), R(y - r), 1, R(2 * r + 1)); var d = R(r * 0.5); for (var i = 1; i <= d; i++) { c.fillRect(R(x - i), R(y - i), 1, 1); c.fillRect(R(x + i), R(y - i), 1, 1); c.fillRect(R(x - i), R(y + i), 1, 1); c.fillRect(R(x + i), R(y + i), 1, 1); } }
  function contact(F) { return { x: F.heroX() + 10, y: GY - 30 }; }
  function procWhen(name, lo, hi) { lo = lo || 60; hi = hi || 180; return function (F) { return F.now > 2500 && F.lastProc && F.lastProc.name === name && F.now - F.lastProc.t >= lo && F.now - F.lastProc.t <= hi && F.alive().length >= 1; }; }
  function pct(F, p) { return F.rng() < p; }
  function strikeNum(F, raw, out, col, shade, plate) { var x = F.heroX() - 18; F.num(x - 2, GY - 58, raw, 2, '#8E9CBC', '#3A3448', { vx: -6, strike: COL.red, life: 750 }); if (out > 0) F.num(x, GY - 46, out, 2, col || '#FFB0A0', shade || COL.red, { vx: -10, plate: plate }); }

  var L = [];
  function add(m) { m.when = m.when || procWhen(m.procName); L.push(m); }

  /* 1 */ add({ id: 'sidestep', name: 'SIDE-STEP DODGE', tag: 'safe', procName: 'DODGE', stat: 'DODGE 30% (cap 40%)',
    idea: 'a dodge stat: on a proc the captain hops back out of the swing with two cyan afterimages, the blade cuts air (a white whoosh where he stood), MISS over the attacker, DODGE over him. No damage at all.',
    cost: 'low: two outline copies of one hero frame + one whoosh sprite; one random roll in the damage function',
    chips: function () { return [['DODGE 30%', CY]]; }, fight: { seed: 3, waves: WAVES.mix },
    defend: function (F, ev) { if (!pct(F, 0.30)) return; ev.out = 0; F.act({ anim: 'jump', tick: 1, dx: -16, dy: -4, ghost: CY, ms: 300 }); F.proc('DODGE', CY);
      var src = ev.src; if (src) F.word('MISS', src.x - 6, src.y - src.top - 16, 7, '#C8D2E8', 600);
      drawFx(F, 220, function (c, a) { var x = HX + 6; c.fillStyle = 'rgba(255,255,255,' + (0.9 - a * 0.9) + ')'; for (var i = 0; i < 4; i++) c.fillRect(R(x - 10 + i * 6 + a * 8), GY - 40 + i * 6, 10, 1); }); } });

  /* 2 */ add({ id: 'vanish', name: 'SHADOW STEP', tag: 'wild', procName: 'VANISH', stat: 'DODGE 22% (cap 40%), each dodge = a free counter cut',
    idea: 'the dodge is an ATTACK: on a proc he becomes a violet outline, reappears BEHIND the attacker and cuts him in the back (gold COUNTER number), then hops home. A melee foe at low HP dies to its own swing.',
    cost: 'medium: violet outline copy of 2 frames, a puff sprite, a teleport tween; the counter is one extra damage call',
    chips: function () { return [['DODGE 22%', VIO], ['+COUNTER', GOLD]]; }, fight: { seed: 5, waves: WAVES.melee },
    defend: function (F, ev) { if (!pct(F, 0.22)) return; ev.out = 0; var s = ev.src;
      if (ev.kind !== 'melee' || !s || s.dead) { F.act({ anim: 'jump', tick: 1, dx: -14, ghost: VIO, ms: 260 }); F.proc('DODGE', VIO); return; }
      F.proc('VANISH', VIO); F.burst(HX, GY - 26, 12, [COL.vio, VIO, COL.ink], 70, 400, -30, 2);
      var dx = s.x + 16 - HX; F.act({ anim: 'attack', tick: function (u) { return Math.min(9, Math.floor(u * 14)); }, dx: dx, snap: true, ms: 420, busy: true, mode: '' });
      F.after(140, function () { if (s.dead) return; var d = Math.round(F.r(110, 150)); F.hitFoe(s, d, 'counter'); F.num(s.x - 4, s.y - s.top - 18, d, 3, '#FFF4D8', GOLD, { plate: 'gold' }); F.proc('COUNTER', GOLD, { x: s.x, y: s.y - s.top - 26 }); F.shk(2, 140);
        drawFx(F, 160, function (c, a) { c.fillStyle = COL.pale; E.pline(c, s.x + 6, s.y - 46, s.x - 14, s.y - 10, a < 0.5 ? 2 : 1); }); });
      F.after(420, function () { F.burst(HX, GY - 26, 8, [COL.vio, VIO], 50, 300, -20, 1); }); },
    heroDraw: function (F, X, hp) { var a = F.hero.act; if (a && a.busy && hp.u < 0.12) { E.fig(X, E.hero, { anim: 'idle', tick: 0, x: HX, y: GY, trail: E.TRAIL, mode: 'edge:' + VIO }); return; } E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL, flip: a && a.busy ? true : false }); } });

  /* 3 */ add({ id: 'block', name: 'BLADE BLOCK', tag: 'safe', procName: 'BLOCK', stat: 'BLOCK 35% (cap 50%), a block halves the blow',
    idea: 'a block stat: he braces low, the blow lands on his blade in a fan of white-gold sparks, CLANG. The number shows the deal: the full blow struck through in grey, the half he takes in red under it.',
    cost: 'low: one brace frame + a spark burst; the struck-through number is two labels',
    chips: function () { return [['BLOCK 35%', STEEL], ['HALF DMG', '#FFB0A0']]; }, fight: { seed: 8, waves: WAVES.melee },
    defend: function (F, ev) { if (!pct(F, 0.35)) return; ev.out = ev.raw * 0.5; ev.noNum = true; F.act({ anim: 'crouch', tick: 1, dx: -3, ms: 240 }); F.proc('BLOCK', STEEL);
      var c = contact(F); F.burst(c.x, c.y, 14, [COL.pale, GOLD, '#FFFFFF'], 150, 300, 200, 1, -2.4, 0.6); F.shk(1, 100);
      drawFx(F, 160, function (cx, a) { star(cx, c.x, c.y, R(4 + 5 * a), a < 0.5 ? '#FFFFFF' : GOLD); });
      strikeNum(F, ev.raw, R(ev.out)); } });

  /* 4 */ add({ id: 'parry', name: 'PARRY', tag: 'safe', procName: 'PARRY!', stat: 'PARRY 20% (cap 20%), sends x2 back',
    idea: 'the rare one: the world stops for 0.12 s on a gold star at the blades, PARRY!, the attacker is thrown back staggered and takes DOUBLE his own blow as a gold number. Rare procs look rare (rule 6).',
    cost: 'medium: a hit-stop (freeze the fight 120 ms), a star sprite, a gold tint frame; reflect = one damage call',
    chips: function () { return [['PARRY 20%', GOLD], ['x2 BACK', GOLD]]; }, fight: { seed: 21, waves: WAVES.melee },
    defend: function (F, ev) { if (ev.kind === 'shot' || !ev.src || !pct(F, 0.2)) return; ev.out = 0; var s = ev.src, c = contact(F);
      F.freezeUntil = F.now + 130; F.act({ anim: 'attack', tick: 6, dx: 2, ms: 360, hold: true }); F.proc('PARRY!', GOLD, { size: 11 }); F.tint = { col: 'rgba(255,210,60,0.16)', t0: F.now, dur: 200 };
      drawFx(F, 360, function (cx, a) { star(cx, c.x + 2, c.y - 2, R(5 + 12 * eo(a)), a < 0.4 ? '#FFFFFF' : GOLD); E.ring(cx, c.x + 2, c.y - 2, R(4 + 18 * a), 1, 1, 1); });
      F.after(140, function () { if (s.dead) return; s.recoil = { t0: F.now, until: F.now + 500, dx: 16 }; s.stagUntil = F.now + 1200; F.hitFoe(s, ev.raw * 2, 'reflect'); F.shk(3, 200); }); } });

  /* 5 */ add({ id: 'armour', name: 'IRON PLATES', tag: 'safe', procName: 'ARMOUR', stat: 'ARMOUR 14 flat per blow (max 75% of a blow)',
    idea: 'flat armour, seen on EVERY blow: a small grey plate chip "-14" pings off his shoulder and falls on the deck while the red number shows what got through. Small hits (fodder 13) do 3: you SEE the crabs stop mattering.',
    cost: 'low: one grey shard sprite + a small grey number per blow',
    chips: function () { return [['ARMOUR 14', STEEL]]; }, fight: { seed: 4, waves: WAVES.horde, attackers: 4 },
    defend: function (F, ev) { var cut = Math.min(14, ev.raw * 0.75); ev.out = ev.raw - cut; var x = F.heroX() + 4;
      F.num(x + 8, GY - 50, '-' + R(cut), 1, '#E8E8F0', '#5A5068', { vx: 14, plate: 'grey', life: 600 }); if (!F.mem.armT || F.now - F.mem.armT > 900) { F.mem.armT = F.now; F.proc('ARMOUR', STEEL, { size: 7 }); }
      F.parts.push({ x: x + 2, y: GY - 40, vx: 40, vy: -80, col: STEEL, t0: F.now, life: 700, g: 500, s: 2, floor: GY - 1 }); F.burst(x + 2, GY - 40, 4, ['#FFFFFF', STEEL], 60, 200, 0, 1); } });

  /* 6 */ add({ id: 'lifesteal', name: 'BLOOD THREADS', tag: 'safe', procName: 'LIFESTEAL', stat: 'LIFESTEAL 12% of damage dealt (cap 15%)',
    idea: 'lifesteal you can watch: every hit he lands pulls green threads out of the foe that snake into his chest; the heals add up into ONE green number every 0.8 s (not twenty "+6"s). Cards pull a thick rope.',
    cost: 'low: a pool of ~10 dot labels on tweened paths + one summed number',
    chips: function () { return [['LIFESTEAL 12%', GRN]]; }, fight: { seed: 9, waves: WAVES.mix, dmgMul: 2.0 },
    onDamage: function (F, f, dealt, kind) { if (kind === 'burn' || dealt <= 0) return; F.mem.ls = (F.mem.ls || 0) + dealt * 0.12; F.thread(f.x - 6, f.y - f.top * 0.6, { x: HX + 2, y: GY - 30 }, kind === 'card' ? 10 : 4, [GRN, COL.grn, '#E8FFC0'], 460); },
    update: function (F) { if ((F.mem.ls || 0) >= 8 && (!F.mem.lsT || F.now - F.mem.lsT > 800)) { F.mem.lsT = F.now; var g = F.healHero(F.mem.ls, { build: true, s: F.mem.ls > 40 ? 3 : 2 }); F.mem.ls = 0; if (g > 0) F.proc('LIFESTEAL', GRN, { size: 7 }); } } });

  /* 7 */ add({ id: 'bubble', name: 'TIDE BUBBLE', tag: 'safe', procName: 'SHIELD', stat: 'SHIELD 220 from each card (decays after 6 s)',
    idea: 'a shield that is a THING: each card wraps him in a blue water bubble (and a blue layer over his bar); blows hit the bubble with a ripple where they land and blue numbers; the last blow pops it into droplets.',
    cost: 'low: a ring sprite at 3 sizes + a ripple; the shield layer is one more bar row',
    chips: function () { return [['SHIELD 220', CY], ['PER CARD', CY]]; }, fight: { seed: 12, waves: WAVES.mix, cardEvery: 4000, shieldMax: 220 },
    onCard: function (F) { F.after(150, function () { F.hero.shield = 220; F.hero.shieldT = F.now; F.proc('SHIELD', CY); F.burst(HX + 2, GY - 28, 14, [CY, COL.sea, '#FFFFFF'], 80, 400, -40, 1); }); },
    update: function (F) { var h = F.hero; if (h.shield > 0 && F.now - h.shieldT > 6000) h.shield = Math.max(0, h.shield - 2); },
    defend: function (F, ev) { if (F.hero.shield > 0) { F.mem.ripT = F.now; F.mem.ripY = GY - 24 - F.r(0, 14); } },
    mid: function (F, X, hp) { var h = F.hero; if (h.shield <= 0) return; var cx = hp.x + 2, cy = GY - 27, r = 22 + (Math.floor(F.now / 300) & 1), hit = F.now - (F.mem.ripT || -9e9) < 200;
      for (var i = 0; i < 64; i++) { var a = i / 64 * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * (r + 3); if (y > GY + 1) continue; X.fillStyle = hit ? '#FFFFFF' : (i % 8 < 5 ? CY : COL.sea); X.fillRect(R(x), R(y), 1, 1); }
      X.fillStyle = 'rgba(159,232,255,0.16)'; for (var yy = -r - 3; yy <= r + 3; yy++) { var ww = Math.floor(Math.sqrt(Math.max(0, (r + 3) * (r + 3) - yy * yy)) * r / (r + 3)); if (cy + yy <= GY) X.fillRect(R(cx - ww), R(cy + yy), ww * 2, 1); }
      X.fillStyle = '#FFFFFF'; X.fillRect(R(cx - r * 0.5), R(cy - r * 0.6), 3, 1); X.fillRect(R(cx - r * 0.6), R(cy - r * 0.45), 1, 2);
      if (hit) { var a2 = (F.now - F.mem.ripT) / 200; E.ring(X, cx + r, F.mem.ripY, R(2 + 6 * a2), 1, 1, 1); } },
    when: function (F) { return F.now > 2500 && F.hero.shield > 0 && F.now - (F.mem.ripT || -9e9) < 120 && F.now - (F.mem.ripT || 0) > 30; } });

  /* 8 */ add({ id: 'thorns', name: 'URCHIN COAT', tag: 'safe', procName: 'THORNS', stat: 'THORNS 40% of a melee blow + 10 back',
    idea: 'thorns: when a foe hits him up close, violet spikes burst out of his coat and stab back (violet number on the attacker). Fodder that bite him die on their own bite: THORN KILL.',
    cost: 'low: a spike-burst sprite (8 lines) + a violet number',
    chips: function () { return [['THORNS 40%', VIO]]; }, fight: { seed: 6, waves: WAVES.horde, attackers: 3, allMelee: true },
    defend: function (F, ev) { if (ev.kind === 'shot' || !ev.src) return; var s = ev.src, back = R(ev.raw * 0.4 + 10), x = F.heroX() + 2, y = GY - 28; F.proc('THORNS', VIO, { size: 7 });
      drawFx(F, 220, function (c, a) { c.fillStyle = a < 0.5 ? '#FFFFFF' : VIO; for (var i = 0; i < 9; i++) { var an = -Math.PI * 0.85 + i * Math.PI * 0.21, L1 = 8, L2 = 8 + 12 * eo(Math.min(1, a * 2)); E.pline(c, x + Math.cos(an) * L1, y + Math.sin(an) * L1, x + Math.cos(an) * L2, y + Math.sin(an) * L2, 1); } });
      F.after(60, function () { if (!s.dead) F.mem.ret = (F.mem.ret || 0) + F.hitFoe(s, back, 'thorns'); }); },
    tally: function (F) { return ['RETURNED ' + K.fmt(F.mem.ret || 0), VIO]; } });

  /* 9 */ add({ id: 'secondwind', name: 'SECOND WIND', tag: 'safe', procName: 'SECOND WIND', stat: 'once a fight: a blow that would drop him leaves 1 HP, then +50% and 2 s untouchable',
    idea: 'the save you remember: the killing blow stops at 1 HP, the fight freezes 0.4 s, a gold pillar of light, SECOND WIND, the bar refills to half and he is untouchable for 2 s (blows show IMMUNE). Once per fight, then the gold heart on the plate goes grey.',
    cost: 'medium: freeze, a pillar sprite (3 frames), a gold outline copy of the idle frames',
    chips: function (F) { return [['SECOND WIND', F.hero.swUsed ? '#5A6478' : GOLD], [F.hero.swUsed ? 'USED' : 'READY', F.hero.swUsed ? '#5A6478' : GOLD]]; }, fight: { seed: 14, waves: WAVES.heavy, dmgMul: 2.0, heroStart: 420, healWave: 0.12 },
    defend: function (F, ev) { var h = F.hero;
      if (h.immune && F.now < h.immune) { ev.out = 0; F.proc('IMMUNE', GOLD, { size: 7 }); return; }
      if (!h.swUsed && h.hp + h.shield - ev.out <= 0) { h.swUsed = true; ev.out = Math.max(0, h.hp - 1); F.freezeUntil = F.now + 420; h.immune = F.now + 2400; F.proc('SECOND WIND', GOLD, { size: 11, life: 1300 }); F.tint = { col: 'rgba(255,210,60,0.18)', t0: F.now, dur: 420 };
        F.after(450, function () { F.healHero(h.max * 0.5, { build: true, s: 3 }); F.burst(HX, GY - 20, 26, [GOLD, '#FFF4D8', GRN], 160, 800, 120, 2); F.foes.forEach(function (f) { if (!f.dead) f.recoil = { t0: F.now, until: F.now + 500, dx: 10 }; }); });
        drawFx(F, 1500, function (c, a) { var w = R(16 * (1 - a) + 4); c.fillStyle = 'rgba(255,210,60,' + (0.55 * (1 - a)) + ')'; c.fillRect(HX + 2 - w, 0, w * 2, GY); c.fillStyle = 'rgba(255,244,216,' + (0.8 * (1 - a)) + ')'; c.fillRect(HX + 2 - R(w / 3), 0, R(w * 2 / 3), GY); }); } },
    heroDraw: function (F, X, hp) { var h = F.hero, im = h.immune && F.now < h.immune; E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL, outline: im && (Math.floor(F.now / 100) & 1) ? GOLD : null }); },
    when: procWhen('SECOND WIND', 200, 380) });

  /* 10 */ var MATE = { id: 'brakka', max: 420 };
  function mateSave(F) { return F.mem.mate || (F.mem.mate = { hp: MATE.max, max: MATE.max, trail: MATE.max, lastHitT: -9e9, x: HX - 26, state: 'back', t: 0, ko: -1 }); }
  add({ id: 'crewsave', name: 'BRAKKA TAKES IT', tag: 'safe', procName: 'BRAKKA!', stat: 'CREW SAVE 35% of big blows (40+), the mate has his own 420 HP',
    idea: 'a crew mate is part of the build: on a big blow Brakka jumps in front with his wrench and takes it (his own small bar, his own red number). If his bar empties he is KNOCKED OUT, lies on the deck 5 s, gets up with half. Shows the crew is worth having.',
    cost: 'medium: the mate sprite in 4 poses (idle, dash, hit, defeated/getup) + a second small bar',
    chips: function (F) { var m = mateSave(F); return [['CREW SAVE 35%', COL.orange], [m.ko > 0 ? 'BRAKKA OUT' : 'BRAKKA ' + R(m.hp), m.ko > 0 ? '#8E9CBC' : COL.orange]]; }, fight: { seed: 31, waves: WAVES.heavy, dmgMul: 1.5 },
    defend: function (F, ev) { var m = mateSave(F); if (m.ko > 0 || ev.raw < 40 || m.state !== 'back' || !pct(F, 0.35)) return; ev.out = 0; m.state = 'front'; m.t = F.now; m.lastHitT = F.now; m.trailFrom = m.hp;
      var d = R(ev.raw * 0.8); m.hp = Math.max(0, m.hp - d); F.proc('BRAKKA!', COL.orange); F.num(HX + 14, GY - 48, d, 2, '#FFB0A0', COL.red, { vx: 8 }); F.shk(2, 140); F.burst(HX + 18, GY - 30, 10, [COL.pale, COL.orange], 120, 300, 300, 1);
      if (m.hp <= 0) { m.ko = F.now; F.word('KNOCKED OUT', HX + 16, GY - 66, 7, '#C8D2E8', 1000); } },
    update: function (F) { var m = mateSave(F); if (m.trail < m.hp) m.trail = m.hp; if (F.now - m.lastHitT > 450) m.trail = Math.max(m.hp, m.trail - m.max * 0.0117); if (m.state === 'front' && F.now - m.t > 700) { m.state = 'back'; m.t = F.now; }
      if (m.ko > 0 && F.now - m.ko > 5000) { m.ko = -1; m.hp = m.max / 2; m.upT = F.now; F.word('BACK UP', HX - 26, GY - 62, 7, COL.orange, 900); } },
    behind: function (F, X) { var m = mateSave(F); if (m.state === 'front' && m.ko < 0) return; drawMate(F, X, m); },
    front: function (F, X) { var m = mateSave(F); if (m.state === 'front' && m.ko < 0) drawMate(F, X, m); if (m.ko > 0 && m.state === 'front') drawMate(F, X, m); },
    when: procWhen('BRAKKA!', 80, 200) });
  function drawMate(F, X, m) {
    var h = E.mateH(MATE.id), now = F.now, x = HX - 26, anim = 'idle', tick = Math.floor(now / 110) % 8, a;
    if (m.ko > 0) { anim = 'defeated'; tick = Math.min(11, Math.floor((now - m.ko) / 80)); x = m.state === 'front' ? HX + 18 : HX - 26; }
    else if (m.upT && now - m.upT < 600) { anim = 'getup'; tick = Math.min(7, Math.floor((now - m.upT) / 75)); }
    else if (m.state === 'front') { a = (now - m.t) / 700; x = lerp(HX - 26, HX + 18, eo(Math.min(1, a * 6))); anim = a < 0.12 ? 'dash' : 'hit'; tick = a < 0.12 ? 1 : (a < 0.4 ? 1 : 2); if (a > 0.75) { x = lerp(HX + 18, HX - 26, (a - 0.75) / 0.25); anim = 'walkin'; tick = Math.floor(now / 60) & 3; } }
    K.rect(X, x - 11, GY - 1, 22, 2, 'rgba(20,12,28,0.45)');
    E.fig(X, h, { anim: anim, tick: tick, x: x, y: GY, trail: E.MATE_TRAIL });
    K.hbar(X, x + 2, GY - K.topOf(h) - 4, 20, 2, m, { fill: COL.orange, hi: '#FFD0A0', back: '#2A140C', trail: COL.red });
  }

  /* 11 */ var BRACERS = ['brakka', 'oro', 'hale'];
  add({ id: 'brace', name: 'CREW BRACE', tag: 'wild', procName: 'BRACE!', stat: 'BRACE: the boss SLAM is split 4 ways (crew 3 x 25%)',
    idea: 'only for the BIG blow: when the boss winds up his slam, three mates run in and lock shoulders behind the captain; the slam lands on all four, the damage SPLITS into four small numbers instead of one huge one. Ordinary hits are his alone.',
    cost: 'medium: 3 mate sprites (run, brace, hit) + 3 small bars; triggered by the boss tell event',
    chips: function () { return [['CREW BRACE', COL.orange], ['SLAM /4', COL.orange]]; }, fight: { seed: 2, waves: WAVES.boss, bigEvery: 6000, dmgMul: 1.1 },
    init: function (F) { F.mem.cr = BRACERS.map(function (id, i) { return { id: id, hp: 300, max: 300, trail: 300, lastHitT: -9e9, x: -20 - i * 14 }; }); F.mem.brace = -9e9; },
    on: function (F, e) { if (e === 'tell') F.mem.brace = F.now; },
    defend: function (F, ev) { if (ev.kind !== 'slam') return; ev.out = ev.raw * 0.25; F.proc('BRACE!', COL.orange, { size: 11 }); F.mem.cr.forEach(function (m, i) { var d = R(ev.raw * 0.25); m.trailFrom = m.hp; m.hp = Math.max(20, m.hp - d); m.lastHitT = F.now; F.num(HX - 16 - i * 14, GY - 40 - i * 10, d, 2, '#FFB0A0', COL.red, { vx: -4 }); }); },
    update: function (F) { F.mem.cr.forEach(function (m) { if (m.trail < m.hp) m.trail = m.hp; if (F.now - m.lastHitT > 450) m.trail = Math.max(m.hp, m.trail - 4); if (F.now - m.lastHitT > 2500) m.hp = Math.min(m.max, m.hp + 0.5); }); },
    behind: function (F, X) { var now = F.now, a = now - F.mem.brace, home = a >= 0 && a < 2600; F.mem.cr.forEach(function (m, i) { var tx = home ? HX - 12 - i * 13 : -30 - i * 16, anim = 'walkin', tick = Math.floor(now / 60) & 3; m.x += (tx - m.x) * 0.18; if (Math.abs(tx - m.x) < 1.5) { anim = home ? (now - m.lastHitT < 220 ? 'hit' : 'crouch') : 'idle'; tick = home ? 1 : 0; } if (m.x < -24) return;
        var h = E.mateH(m.id); E.fig(X, h, { anim: anim, tick: tick, x: R(m.x), y: GY, trail: E.MATE_TRAIL }); K.hbar(X, R(m.x) + 2, GY - K.topOf(h) - 4, 16, 2, m, { fill: COL.orange, hi: '#FFD0A0', back: '#2A140C', trail: COL.red }); }); },
    over: function (F, X) { var b = F.alive().filter(function (f) { return f.tier === 'boss'; })[0]; if (!b) return; rect(X, 78, 18, 100, 6, COL.ink); rect(X, 79, 19, R(98 * b.hp / b.max), 4, COL.red); for (var i = 1; i < 4; i++) rect(X, 79 + R(98 * i / 4), 19, 1, 4, COL.ink); },
    when: procWhen('BRACE!', 60, 160) });

  /* 12 */ add({ id: 'smoke', name: 'SMOKE BODY', tag: 'wild', procName: 'SMOKE', stat: 'FRUIT: 35% of blows pass through (shots 60%)',
    idea: 'a fruit body: a smoke user does not dodge, the blow goes THROUGH him. His body turns to grey smoke where the blade enters, a hole puffs open and closes; SMOKE. Thin smoke always curls off his shoulders so the build is visible before any proc.',
    cost: 'medium: a grey tinted copy of the hit frames + a puff sprite pool; the curl is 6 rising dots',
    chips: function () { return [['SMOKE 35%', '#C8C0D8'], ['SHOTS 60%', '#C8C0D8']]; }, fight: { seed: 17, waves: WAVES.mix, dmgMul: 2.0 },
    defend: function (F, ev) { if (!pct(F, ev.kind === 'shot' ? 0.6 : 0.35)) return; ev.out = 0; F.proc('SMOKE', '#C8C0D8'); F.act({ anim: 'idle', tick: 0, ms: 380, mode: 'tint:#857A92:0.75', smoke: true }); F.mem.holeT = F.now;
      for (var i = 0; i < 16; i++) F.parts.push({ x: HX + 4 + F.r(-6, 6), y: GY - 30 + F.r(-10, 10), vx: F.r(-30, 50), vy: F.r(-40, -5), col: i & 1 ? COL.smokeL : '#C8C0D8', t0: F.now, life: 500, g: -60, s: 2 }); },
    front: function (F, X, hp) { if (Math.floor(F.now / 160) % 2) return; for (var i = 0; i < 3; i++) { var u = ((F.now / 900) + i / 3) % 1; X.fillStyle = u < 0.5 ? '#C8C0D8' : COL.smokeL; X.fillRect(R(hp.x - 6 + i * 5 + Math.sin(u * 6 + i) * 2), R(GY - 44 - u * 14), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1); }
      var a = F.now - (F.mem.holeT || -9e9); if (a < 380) { var r = R(6 * Math.sin(Math.PI * a / 380)); X.fillStyle = '#2A2238'; E.disc(X, hp.x + 3, GY - 30, r, 1); X.fillStyle = COL.smokeL; E.ring(X, hp.x + 3, GY - 30, r + 1, 1, 1, 1); } } });

  /* 13 */ add({ id: 'water', name: 'WATER BODY', tag: 'wild', procName: 'SPLASH', stat: 'FRUIT: 60% of every blow is DELAYED as water and 40% of that washes off',
    idea: 'a water body: blows splash through him and only 40% hits now; the rest becomes a PUDDLE under his feet (a blue part of his bar) that drips into him slowly, and 40% of the puddle drains away into the deck. Big blows become slow, survivable trickles.',
    cost: 'medium: splash burst, a puddle sprite in 4 sizes, a blue segment on the bar; the delay is one number ticking down',
    chips: function () { return [['WATER 60%', CY], ['WASH 40%', CY]]; }, fight: { seed: 19, waves: WAVES.heavy, dmgMul: 1.6 },
    defend: function (F, ev) { var d = ev.raw * 0.6; ev.out = ev.raw - d; F.mem.pool = (F.mem.pool || 0) + d; F.proc('SPLASH', CY, { size: 7 }); F.act({ anim: 'hit', tick: 1, ms: 220, mode: 'tint:#2FA4C8:0.45' });
      for (var i = 0; i < 14; i++) F.parts.push({ x: HX + 6, y: GY - 30, vx: F.r(-90, 60), vy: F.r(-140, -40), col: i & 1 ? CY : COL.sea, t0: F.now, life: 600, g: 500, s: 1, floor: GY }); },
    update: function (F) { var p = F.mem.pool || 0; if (p <= 0.5) return; var drip = Math.max(0.4, p * 0.012); F.mem.pool -= drip; var hurt = drip * 0.6; F.saved -= hurt; F.taken += hurt; var h = F.hero; h.hp = Math.max(1, h.hp - hurt); F.mem.dripAcc = (F.mem.dripAcc || 0) + hurt; if (F.mem.dripAcc > 12) { F.num(F.heroX() - 14, GY - 40, R(F.mem.dripAcc), 1, '#9FE8FF', COL.seaD, { vx: -6, life: 500 }); F.mem.dripAcc = 0; } },
    behind: function (F, X, hp) { var p = F.mem.pool || 0; if (p <= 1) return; var w = Math.min(46, 10 + p * 0.25); rect(X, HX - w / 2 + 2, GY - 1, w, 3, COL.seaD); rect(X, HX - w / 2 + 4, GY - 1, w - 4, 1, CY); if (Math.floor(F.now / 200) & 1) rect(X, HX - w / 2 + 6 + (F.now / 40) % (w - 8), GY, 2, 1, '#FFFFFF'); },
    over: function (F, X) { var p = F.mem.pool || 0, h = F.hero; if (p < 1) return; var x0 = 16, w = 74, a = R(w * h.hp / h.max), b = R(w * Math.max(0, h.hp - p) / h.max); for (var x = b; x < a; x++) rect(X, x0 + x, 6 + ((x & 1) ? 0 : 4), 1, 3, COL.sea); } });

  /* 14 */ add({ id: 'fire', name: 'FLAME BODY', tag: 'wild', procName: 'SCORCH', stat: 'FRUIT: melee blows -25%, the attacker burns 4 x 14',
    idea: 'a fire body: the blow MELTS into him (-25%) and the attacker\'s arm catches fire: he flickers orange and takes four small burn ticks. Flames lick off the captain\'s shoulders always. Defence that kills crowds.',
    cost: 'low: an orange tinted frame for the burning foe, flame dot pool, small tick numbers',
    chips: function () { return [['FLAME -25%', COL.orange], ['BURN 4x14', COL.orange]]; }, fight: { seed: 23, waves: WAVES.horde, allMelee: true, attackers: 3 },
    defend: function (F, ev) { if (ev.kind === 'shot' || !ev.src) return; ev.out = ev.raw * 0.75; var s = ev.src; s.burn = 4; s.burnT = F.now + 400; s.burnDmg = 14; F.proc('SCORCH', COL.orange, { size: 8 });
      F.burst(HX + 12, GY - 30, 16, [COL.fire, COL.orange, '#FFF4D8', COL.red], 110, 450, -120, 1, -1.2, 0.8); },
    front: function (F, X, hp) { var n = F.now; for (var i = 0; i < 5; i++) { var u = ((n / 500) + i * 0.21) % 1; X.fillStyle = u < 0.35 ? '#FFF4D8' : u < 0.7 ? COL.fire : COL.orange; X.fillRect(R(hp.x - 7 + i * 4 + Math.sin(u * 9 + i) * 1.5), R(GY - 42 - u * 10), 1, u < 0.5 ? 2 : 1); }
      F.alive().forEach(function (f) { if (f.burn > 0) for (var j = 0; j < 3; j++) { var v = ((n / 300) + j / 3) % 1; X.fillStyle = v < 0.5 ? COL.fire : COL.orange; X.fillRect(R(f.x - 8 + j * 4), R(f.y - f.top * 0.6 - v * 8), 1, 2); } }); } });

  /* 15 */ add({ id: 'iron', name: 'IRON SKIN STACKS', tag: 'wild', procName: 'GRIT', stat: 'GRIT: each blow taken +1 stack (-6% each, max 8 = -48%), one falls off per 1.2 s unhit',
    idea: 'defence that BUILDS UP in the fight: every blow turns more of him to grey iron (a big "x5" beside him), each stack cuts 6%. Leave him alone and the iron flakes off. Crowds make him tougher: the opposite of being overwhelmed.',
    cost: 'low: 8 pre-made grey-tint steps of his frames (or one overlay at 8 alphas) + a stack number',
    chips: function (F) { return [['GRIT x' + (F.mem.st || 0), STEEL], ['-' + 6 * (F.mem.st || 0) + '%', STEEL]]; }, fight: { seed: 27, waves: WAVES.horde, attackers: 4, dmgMul: 2.2 },
    defend: function (F, ev) { var s = F.mem.st || 0; ev.out = ev.raw * (1 - 0.06 * s); if (s < 8) { F.mem.st = s + 1; F.proc('GRIT', STEEL, { size: 7 }); F.mem.stT = F.now; } F.mem.lastHit = F.now; F.burst(HX + 8, GY - 30, 5, [STEEL, '#FFFFFF'], 60, 250, 200, 1); },
    update: function (F) { if ((F.mem.st || 0) > 0 && F.now - (F.mem.lastHit || 0) > 1200 && F.now - (F.mem.dec || 0) > 1200) { F.mem.dec = F.now; F.mem.st--; for (var i = 0; i < 4; i++) F.parts.push({ x: HX + F.r(-6, 8), y: GY - F.r(10, 44), vx: F.r(-20, 20), vy: -20, col: '#8E9CBC', t0: F.now, life: 600, g: 300, s: 1, floor: GY }); } },
    heroDraw: function (F, X, hp) { var s = F.mem.st || 0; E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL, mode: s ? 'tint:#8E9CBC:' + (0.08 * s).toFixed(2) : '' }); },
    hud: function (F) { var s = F.mem.st || 0; if (!s) return; var p = F.now - (F.mem.stT || 0) < 120 ? 1.3 : 1; txt('x' + s, HX - 22, GY - 20, 10 * p, STEEL, 'center'); },
    when: function (F) { return F.now > 2500 && (F.mem.st || 0) >= 5 && F.now - (F.mem.stT || 0) < 150 && F.now - (F.mem.stT || 0) > 40; } });

  /* 16 */ add({ id: 'regen', name: 'TIDE REGEN', tag: 'safe', procName: 'REGEN', stat: 'REGEN 1.8% max HP per second (pulses every 1 s)',
    idea: 'healing over time you can see beat: once a second a green ring pulses out of the deck under his feet and a small "+18" rises; against fodder he out-heals the chip damage, against an elite he only slows the drop. A calm, steady build.',
    cost: 'low: a ring sprite (4 frames) + a small number every second',
    chips: function () { return [['REGEN 18/s', GRN]]; }, fight: { seed: 33, waves: WAVES.mix, dmgMul: 1.8 },
    update: function (F) { if (F.now - (F.mem.rg || 0) >= 1000) { F.mem.rg = F.now; var g = F.healHero(18, { build: true, s: 1 }); if (g > 0) { F.mem.rgT = F.now; F.proc('REGEN', GRN, { size: 6, life: 500 }); } } },
    behind: function (F, X, hp) { var a = (F.now - (F.mem.rgT || -9e9)) / 500; if (a > 1) return; var w = R(10 + 26 * eo(a)); rect(X, hp.x + 2 - w, GY - 1, w * 2, 1, a < 0.5 ? GRN : COL.grn); rect(X, hp.x + 2 - w + 3, GY, w * 2 - 6, 1, COL.grnD); for (var i = 0; i < 4; i++) rect(X, hp.x - 6 + i * 5, GY - 8 - a * 26 - i * 3, 1, 2, GRN); },
    when: function (F) { return F.now > 2500 && F.now - (F.mem.rgT || -9e9) > 120 && F.now - (F.mem.rgT || -9e9) < 200 && F.hero.hp < F.hero.max * 0.9; } });

  /* 17 */ add({ id: 'cap', name: 'UNBREAKABLE', tag: 'safe', procName: 'CAPPED', stat: 'CAP: no single blow takes more than 9% of max HP (90)',
    idea: 'a cap on the size of a blow, made for bosses: the 400 slam lands, its number cracks like glass and falls apart, and a grey plate "90" is all that reaches him. Ordinary hits under 90 are untouched, so it only shows when it matters.',
    cost: 'low: a cracked-number sprite (2 frames) + a grey plate number',
    chips: function () { return [['CAP 90', STEEL], ['PER BLOW', STEEL]]; }, fight: { seed: 41, waves: WAVES.boss, bigEvery: 5500, dmgMul: 1.0 },
    defend: function (F, ev) { if (ev.raw <= 90) return; ev.out = 90; ev.noNum = true; F.proc('CAPPED', STEEL, { size: 9 }); var x = F.heroX() - 16, raw = ev.raw;
      drawFx(F, 520, function (c, a) { var s = 3, str = String(raw), w = str.length * 12; c.save(); if (a < 0.3) E.digits(c, str, x + 2, GY - 66, s, '#FFB0A0', COL.red, true); else { var u = (a - 0.3) / 0.7; c.globalAlpha = 1 - u; E.digits(c, str.slice(0, 2), x - w / 4 - u * 8, GY - 66 + u * 30, s, '#FFB0A0', COL.red, true); E.digits(c, str.slice(2), x + w / 4 + u * 8, GY - 66 + u * 36, s, '#FFB0A0', COL.red, true); } c.restore(); if (a < 0.35) { c.fillStyle = '#FFFFFF'; E.pline(c, x - 8, GY - 66, x + 4, GY - 52, 1); E.pline(c, x + 4, GY - 52, x + 10, GY - 60, 1); } });
      F.after(170, function () { F.num(x + 4, GY - 46, 90, 3, '#E8E8F0', '#5A5068', { plate: 'grey', vx: -6 }); }); },
    over: function (F, X) { var b = F.alive().filter(function (f) { return f.tier === 'boss'; })[0]; if (!b) return; rect(X, 78, 18, 100, 6, COL.ink); rect(X, 79, 19, R(98 * b.hp / b.max), 4, COL.red); for (var i = 1; i < 4; i++) rect(X, 79 + R(98 * i / 4), 19, 1, 4, COL.ink); },
    when: procWhen('CAPPED', 90, 150) });

  /* 18 */ add({ id: 'cutshot', name: 'CUT THE SHOT', tag: 'wild', procName: 'CUT!', stat: 'DEFLECT 45% of shots (thrown, spat, fired)',
    idea: 'a defence for ranged foes only: as a shot flies in he swings and SPLITS it in the air, the two halves drop on the deck either side, CUT!. A back line of spitters becomes a show instead of chip damage.',
    cost: 'low: one swing frame + two half-ball sprites; the roll happens while the shot flies',
    chips: function () { return [['DEFLECT 45%', COL.cyanL], ['SHOTS ONLY', COL.cyanL]]; }, fight: { seed: 44, waves: WAVES.ranged, attackers: 4 },
    update: function (F) { F.fx.forEach(function (s) { if (s.type !== 'shot' || s.decided) return; var a = (F.now - s.t0) / s.dur; if (a < 0.62) return; s.decided = true; if (!pct(F, 0.45)) return;
      s.cut = true; var x = lerp(s.x0, s.x1, a), y = lerp(s.y0, s.y1, a) - 14 * Math.sin(Math.PI * a), h = F.hero; F.act({ anim: 'attack', tick: 6, dx: 3, ms: 220, hold: true }); F.proc('CUT!', COL.cyanL);
      F.saved += s.dmg; h.ghost = Math.max(0, h.ghost - s.dmg); F.ev('saved', s.dmg);
      F.parts.push({ x: x, y: y - 1, vx: -30, vy: -90, col: '#FFB03C', t0: F.now, life: 600, g: 500, s: 2, floor: GY - 1 }); F.parts.push({ x: x, y: y + 1, vx: 40, vy: -60, col: '#FFB03C', t0: F.now, life: 600, g: 500, s: 2, floor: GY - 1 });
      drawFx(F, 140, function (c, u) { c.fillStyle = '#FFFFFF'; E.pline(c, x - 6, y + 7, x + 6, y - 7, u < 0.5 ? 2 : 1); }); }); } });

  /* 19 */ add({ id: 'lucky', name: 'LUCKY DOUBLOON', tag: 'wild', procName: 'LUCKY!', stat: 'LUCK 20%: a coin takes the blow and pays +3 coins',
    idea: 'a pirate dodge that PAYS: on a proc a gold doubloon flips up in front of him, the blow rings off it (PING), it spins off with LUCKY! and three coins fly to the counter. Defence that feeds the economy, a reason to love getting hit.',
    cost: 'low: a 4-frame spinning coin + the existing coin flight',
    chips: function () { return [['LUCKY 20%', GOLD], ['+3 COINS', GOLD]]; }, fight: { seed: 47, waves: WAVES.mix },
    defend: function (F, ev) { if (!pct(F, 0.2)) return; ev.out = 0; F.proc('LUCKY!', GOLD); F.mem.coinT = F.now; F.after(200, function () { F.coin(HX + 10, GY - 40, 3); }); F.burst(HX + 12, GY - 34, 10, [GOLD, '#FFFFFF'], 120, 300, 200, 1); },
    front: function (F, X) { var a = (F.now - (F.mem.coinT || -9e9)) / 600; if (a > 1) return; var x = HX + 12 + a * 30, y = GY - 34 - 30 * Math.sin(Math.PI * Math.min(1, a * 1.2)), w = R(Math.abs(Math.cos(a * 18)) * 4) + 1;
      rect(X, x - w - 1, y - 5, w * 2 + 2, 10, COL.ink); rect(X, x - w, y - 4, w * 2, 8, COL.goldD); rect(X, x - w, y - 4, Math.max(1, w * 2 - 1), 7, GOLD); if (w > 2) rect(X, x - 1, y - 2, 2, 4, COL.goldD); },
    when: procWhen('LUCKY!', 100, 180) });

  /* 20 */ add({ id: 'ledger', name: 'THE DAMAGE RECEIPT', tag: 'wild', procName: 'RECEIPT', stat: 'FULL BUILD: dodge 12%, block 25% (half), armour 10, shield 150 per card, lifesteal 8%',
    idea: 'every stat at once, and a tiny paper RECEIPT beside him for each blow: 66 > BLOCK 33 > ARMOUR 23 > SHIELD 0. It answers "how much damage did I take and why" in one look and makes each upgrade an item on the bill.',
    cost: 'medium: a parchment plate + 2-4 text rows per blow (pre-rendered words); all the procs of the other items',
    chips: function () { return [['DG 12', CY], ['BL 25', STEEL], ['AR 10', STEEL], ['LS 8', GRN]]; }, fight: { seed: 51, waves: WAVES.mix, dmgMul: 2.0, shieldMax: 150 },
    onCard: function (F) { F.after(150, function () { F.hero.shield = 150; }); },
    onDamage: function (F, f, dealt, kind) { if (kind === 'burn' || dealt <= 0) return; F.mem.ls = (F.mem.ls || 0) + dealt * 0.08; F.thread(f.x - 6, f.y - f.top * 0.6, { x: HX + 2, y: GY - 30 }, 2, [GRN], 420); },
    update: function (F) { if ((F.mem.ls || 0) >= 10 && F.now - (F.mem.lsT || 0) > 900) { F.mem.lsT = F.now; F.healHero(F.mem.ls, { build: true, s: 1 }); F.mem.ls = 0; } },
    defend: function (F, ev) { var rows = [[String(ev.raw), '#FFB0A0']];
      if (pct(F, 0.12)) { ev.out = 0; rows.push(['DODGE 0', CY]); F.act({ anim: 'jump', tick: 1, dx: -14, ghost: CY, ms: 280 }); }
      else { if (pct(F, 0.25)) { ev.out = ev.raw / 2; rows.push(['BLOCK ' + R(ev.out), STEEL]); F.act({ anim: 'crouch', tick: 1, ms: 200 }); F.burst(HX + 10, GY - 30, 8, [COL.pale, GOLD], 120, 250, 200, 1); }
        ev.out = Math.max(ev.out * 0.25, ev.out - 10); rows.push(['ARMOUR ' + R(ev.out), STEEL]);
        if (F.hero.shield > 0) { var left = Math.max(0, ev.out - F.hero.shield); rows.push(['SHIELD ' + R(left), CY]); } }
      F.mem.rc = { t: F.now, rows: rows }; F.lastProc = { name: 'RECEIPT', t: F.now }; F.procs.RECEIPT = (F.procs.RECEIPT || 0) + 1; F.ev('proc', 'RECEIPT'); },
    hud: function (F) { var r = F.mem.rc; if (!r) return; var a = F.now - r.t; if (a > 1100) return; var x = HX - 52, y = GY - 78, h = 8 + r.rows.length * 7.5, D = K.D;
      D.save(); D.fillStyle = '#140C1C'; D.fillRect(R(x * 5) - 4, R(y * 5) - 4, 46 * 5 + 8, R(h * 5) + 8); D.fillStyle = '#E8D8B0'; D.fillRect(R(x * 5), R(y * 5), 46 * 5, R(h * 5)); D.fillStyle = '#C8B48C'; for (var z = 0; z < 46 * 5; z += 20) D.fillRect(R(x * 5) + z, R((y + h) * 5) - 6, 10, 6); D.restore();
      r.rows.forEach(function (row, i) { if (a < i * 90) return; txt(row[0], x + 23, y + 8 + i * 7.5, 6.2, i === r.rows.length - 1 ? '#FFFFFF' : row[1], 'center'); }); },
    when: function (F) { var r = F.mem.rc; return F.now > 2500 && r && r.rows.length >= 4 && F.now - r.t > 380 && F.now - r.t < 480; } });

  /* 21 */ add({ id: 'wall', name: 'BACK TO THE WALL', tag: 'wild', procName: 'GRIT UP', stat: 'DESPERATION: damage cut grows as HP falls (0% at 60% HP, up to 50% at 10%)',
    idea: 'the lower he gets, the harder he is to finish: under 60% a steel frame grows round his bar and a dark-gold aura stands up behind him; every blow shows its cut ("-38%"). Builds tension without a death screen: the fight gets close, then holds.',
    cost: 'low: an aura sprite at 3 heights + a percent word; one formula in the damage function',
    chips: function (F) { return [['WALL ' + wallCut(F) + '%', COL.orange]]; }, fight: { seed: 55, waves: WAVES.heavy, dmgMul: 1.6, heroStart: 640, healWave: 0.05 },
    defend: function (F, ev) { var c = wallCut(F); if (!c) return; ev.out = ev.raw * (1 - c / 100); if (F.now - (F.mem.wT || 0) > 700) { F.mem.wT = F.now; F.proc('-' + c + '%', COL.orange, { size: 8 }); } F.lastProc = { name: 'GRIT UP', t: F.now }; },
    behind: function (F, X, hp) { var c = wallCut(F); if (!c) return; var hgt = R(14 + c * 0.8), fl = Math.floor(F.now / 120) & 1; for (var i = -3; i <= 3; i++) { var hh = hgt - Math.abs(i) * 5 + (fl && i & 1 ? 3 : 0); if (hh <= 0) continue; rect(X, hp.x + 2 + i * 4 - 1, GY - hh, 3, hh, i & 1 ? 'rgba(201,138,28,0.55)' : 'rgba(255,210,60,0.45)'); } },
    over: function (F, X) { var c = wallCut(F); if (!c) return; X.fillStyle = c > 30 ? '#C8C8D8' : '#8E9CBC'; X.fillRect(14, 4, 78, 1); X.fillRect(14, 14, 78, 1); X.fillRect(14, 4, 1, 11); X.fillRect(91, 4, 1, 11); },
    when: function (F) { return F.now > 2500 && wallCut(F) >= 30 && F.now - (F.mem.wT || -9e9) > 60 && F.now - (F.mem.wT || -9e9) < 160; } });
  function wallCut(F) { var f = F.hero.hp / F.hero.max; if (f >= 0.6) return 0; return Math.min(50, R((0.6 - f) / 0.5 * 50)); }

  window.P4ITEMS = { list: L, WAVES: WAVES };
})();
