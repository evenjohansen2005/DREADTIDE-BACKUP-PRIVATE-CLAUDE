/* LOOP B, "THE ROTATION": the fight's rules with no drawing. One file for the node simulation (sim.js) and the playable proof (proof/).
   The fight is a pure function of (seed, build, list of timed inputs): the server can replay it tick for tick. Ticks are 0.1 s.
   Real data used (Skills.lua): names, DamagePercent, Cooldown (1 turn = 2 s here), statuses, ConditionBonus. Everything else is a KNOB. */
(function (root) {
  'use strict';
  var TURN = 2;
  /* src: S = fighting style, F = fruit, W = weapon. cd in turns (x2 = seconds). gives: statuses in turns. likes: statuses (or 'low' = target below 40%) that give +bonus. */
  var SKILLS = {
    crosscut:   { name: 'CROSS CUT',    src: 'S', from: 'Triple Blade Art', tag: 'PRESSURE', pct: 135, cd: 3, gives: { Exposed: 3 } },
    liondraw:   { name: 'LION DRAW',    src: 'S', from: 'Triple Blade Art', tag: 'BURST',    pct: 190, cd: 5, likes: ['Exposed'], bonus: 30 },
    demon:      { name: 'DEMON FINISH', src: 'S', from: 'Triple Blade Art', tag: 'FINISHER', pct: 235, cd: 6, likes: ['low'], bonus: 45 },
    flamefist:  { name: 'FLAME FIST',   src: 'F', from: 'Flame Fruit', tag: 'PRESSURE', pct: 320, cd: 4, gives: { Burn: 3 } },
    pillar:     { name: 'FLAME PILLAR', src: 'F', from: 'Flame Fruit', tag: 'PRESSURE', pct: 0,   cd: 5, gives: { Burn: 5 } },
    inferno:    { name: 'INFERNO',      src: 'F', from: 'Flame Fruit', tag: 'BURST',    pct: 385, cd: 6, gives: { Burn: 3, Exposed: 3 } },
    field:      { name: 'FROZEN FIELD', src: 'F', from: 'Ice Fruit',   tag: 'PRESSURE', pct: 0,   cd: 4, gives: { Bleed: 4, Slow: 3 } },
    lance:      { name: 'ICE LANCE',    src: 'F', from: 'Ice Fruit',   tag: 'PRESSURE', pct: 190, cd: 3, gives: { Bleed: 3 } },
    glacial:    { name: 'GLACIAL RUSH', src: 'F', from: 'Ice Fruit',   tag: 'BURST',    pct: 270, cd: 6, likes: ['Slow', 'Bleed'], bonus: 35 },
    crossfang:  { name: 'CROSS FANG',   src: 'W', from: 'Twin Blades', tag: 'BURST',    pct: 185, cd: 5, likes: ['Exposed'], bonus: 30 }
  };
  /* the fruit's big move: charged by LINKS (a skill that landed on what it likes), not by time. Real awakened skills. */
  var ULTS = {
    flame: { name: 'INFERNO STORM', pct: 735, gives: { Burn: 4 }, likes: ['Burn'], bonus: 35 },
    ice:   { name: 'ABSOLUTE ZERO', pct: 600, gives: { Slow: 3, Exposed: 3 }, likes: ['Slow', 'Bleed'], bonus: 35 }
  };
  /* ONE mate in the rotation (the "first mate" slot). The other mates stay passives, as in Crew.lua. */
  var MATES = {
    pim:  { name: 'PIM',  role: 'Kite Lookout', move: 'MARKED!',   cd: 18, pct: 120, gives: { Exposed: 3 } },
    oro:  { name: 'ORO',  role: 'Powder Monk',  move: 'BROADSIDE', cd: 22, pct: 480, armor: 30 },
    hale: { name: 'HALE', role: 'Bone-Setter',  move: 'PATCH UP',  cd: 20, pct: 150, heal: 0.14 },
    none: null
  };
  var LOADOUTS = {
    chain:   { label: 'CHAIN',    fruit: 'flame', slots: ['crosscut', 'liondraw', 'crossfang', 'demon'], mate: 'pim' },
    noorder: { label: 'NO ORDER', fruit: 'flame', slots: ['liondraw', 'crossfang', 'demon', 'crosscut'], mate: 'hale' },
    burn:    { label: 'BURN',     fruit: 'flame', slots: ['flamefist', 'inferno', 'crossfang', 'demon'], mate: 'oro' },
    frost:   { label: 'FROST',    fruit: 'ice',   slots: ['field', 'glacial', 'lance', 'demon'], mate: 'pim' }
  };
  var KNOB = {
    atk: 100, life: 1000, upMul: 1.08,
    basicPct: 65, basicEvery: 0.8,            /* the plain blow between skills (half of the style's BASIC skill) */
    castGap: 0.9,                              /* one skill at a time: the hero needs 0.9 s per move */
    chargeMax: 1, lockMax: 0.5,                              /* a ready skill that waits keeps charging: +100% at most, at its own cooldown speed (so waiting costs nothing) */
    linkWindow: 4, comboMult: 2, chainStep: 0.25, chainCap: 5, ultNeed: 5,   /* a LINKED hit: the skill's own bonus x2, +25% per step of the chain, +1 to the big move */
    crit: 0.08, critMult: 1.8, exposed: 1.2, carry: 0.7,
    dot: { Burn: 0.35, Bleed: 0.30 },          /* GameConstants.DOT_RATE, per turn */
    mobHp: 620, eliteHp: 2.6, bossHp: 13, hpGrow: 1.5, dmgGrow: 1.4, bountyGrow: 1.6,
    bounty: 100, eliteBounty: 4, bossBounty: 15, eliteOdds: 1 / 6, walk: 0.7,
    mobBlow: 0.012, mobEvery: 1.6, eliteHeavy: 0.14, eliteHeavyEvery: 6, eliteFirst: 2, teleFarm: 0.9, perfectFarm: 0.3,
    bossBlow: 0.03, bossEvery: 1.6, bossNuke: 0.30, bossNukeEvery: 14, bossFirst: 6, teleBoss: 1.2, perfectBoss: 0.35, enrage: 0.12,
    armor: 100, armorGrow: 1.2, armored: 0.8, broken: 1.6, breakFor: 5, armorHit: { BASIC: 1.2, PRESSURE: 11, BURST: 8, FINISHER: 6 },
    guard: { OK: { block: 0.5, counter: 0, pay: 0 }, GOOD: { block: 0.8, counter: 200, pay: 0.3 }, PERFECT: { block: 1, counter: 400, pay: 0.6, expose: 2, armor: 25 } },
    guardRest: 0.5, healOnKill: 0.05, stageKills: 10,
    drops: [['shard', 1 / 6, 0], ['chest', 1 / 45, 8], ['goldposter', 1 / 300, 50], ['weapon', 1 / 400, 0], ['scroll', 1 / 1200, 0]]   /* weapon = a NUMBERED weapon: the server stamps its world serial at the roll */
  };
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var FOES = [['recruit', 'cadet', 'fencer', 'taxsgt', 'officer'], ['juggler', 'firebreath', 'ropedancer', 'smuggler', 'lampcharm'], ['mate', 'bruiser', 'lancer', 'spitter', 'urchin'], ['stalker', 'glassduel', 'shadowop', 'skeleton', 'wraith']];

  /* which slots are LINKED: slot i likes a status that the mate, the fruit's big move or a slot to its LEFT gives. Order is the program. */
  function links(lo) {
    var out = [], m = MATES[lo.mate];
    lo.slots.forEach(function (id, i) { var s = SKILLS[id], from = -2; if (s && s.likes) { s.likes.forEach(function (st) { if (st === 'low') { if (from === -2) from = -1; return; } for (var j = i - 1; j >= 0; j--) { var a = SKILLS[lo.slots[j]]; if (a && a.gives && a.gives[st]) { from = Math.max(from, j); break; } } }); } out.push(from); });
    return out;       /* -2 = not linked (fires the moment it is ready; hits what it likes only by luck), -1 = a finisher (waits for a weak enemy), j = linked to slot j on its LEFT (waits for it) */
  }

  function create(o) {
    o = o || {};
    var lo = o.loadout || LOADOUTS.chain, R = rng(o.seed || 1), K = KNOB;
    var g = { t: 0, ev: [], lo: lo, island: o.island || 1, kills: 0, onIsland: 0, atkLvl: o.atkLvl || 0, lifeLvl: o.lifeLvl || 0, beli: 0, taps: 0, farmOnly: !!o.farmOnly, autoBoss: o.autoBoss !== false,
      stat: { dmg: 0, kills: 0, elites: 0, casts: 0, links: 0, chainMax: 0, ults: 0, mates: 0, guards: { OK: 0, GOOD: 0, PERFECT: 0 }, bossWin: 0, bossLoss: 0, drops: {}, oneShots: 0, bySrc: { basic: 0, S: 0, F: 0, W: 0, mate: 0, ult: 0, dot: 0, guard: 0, carry: 0 }, highlights: [], bossLog: [] } };
    g.maxLife = function () { return K.life * Math.pow(K.upMul, g.lifeLvl); }; g.atk = function () { return K.atk * Math.pow(K.upMul, g.atkLvl); }; g.power = function () { return Math.pow(K.upMul, g.atkLvl + g.lifeLvl * 0.5); };
    g.bossNeed = 0; g.bounty = 0;   /* after a loss the boss comes back by himself only when the build is strong enough for Auto (or when the player calls him: g.challenge) */
    g.challenge = function () { g.bossNeed = 0; };
    g.life = g.maxLife(); g.links = links(lo);
    g.slots = lo.slots.map(function (id, i) { var s = SKILLS[id]; return { id: id, s: s, cd: s ? 1.5 + i * 1.3 : 1e9, charge: 0, save: false, force: false, wait: 0 }; });
    g.mate = MATES[lo.mate] ? { m: MATES[lo.mate], id: lo.mate, cd: 7 } : null;
    g.ult = { u: ULTS[lo.fruit], gauge: 0, save: false, force: false, wait: 0 };
    g.carry = 0; g.chain = 0; g.lastLink = -99; g.castLock = 0; g.basicIn = 0.4; g.guardRest = 0; g.phase = 'walk'; g.walkT = 0.5; g.en = null; g.pendingBoss = false; g.over = false;
    function emit(k, d) { d = d || {}; d.k = k; d.t = g.t / 10; g.ev.push(d); }
    function hi(kind) { g.stat.highlights.push([g.t / 10, kind]); }
    function has(st) { var e = g.en; if (!e) return false; if (st === 'low') return e.hp < e.max * 0.4; return (e.st[st] || 0) > 0; }
    function likes(s) { if (!s.likes) return false; for (var i = 0; i < s.likes.length; i++) if (has(s.likes[i])) return s.likes[i]; return false; }
    function spawn() {
      var boss = g.pendingBoss, elite = !boss && R() < K.eliteOdds, hp = K.mobHp * Math.pow(K.hpGrow, g.island - 1) * (boss ? K.bossHp : elite ? K.eliteHp : 0.85 + R() * 0.3), fam = FOES[(g.island - 1) % FOES.length];
      g.en = { kind: boss ? 'boss' : elite ? 'elite' : 'mob', foe: boss ? 'brasswick' : fam[Math.floor(R() * fam.length)], hp: hp, max: hp, st: {}, dot: {}, born: g.t, blowIn: 1.2, heavyIn: boss ? K.bossFirst : elite ? K.eliteFirst : 1e9, tele: null, armor: boss ? K.armor : 0, armorMax: K.armor, brokenFor: 0, payMult: 1, dmgK: Math.pow(K.dmgGrow, g.island - 1) };
      g.pendingBoss = false; g.phase = 'fight'; emit('spawn', { kind: g.en.kind, foe: g.en.foe, hp: hp });
      if (g.carry > 0 && !boss) { var cd0 = Math.min(g.carry, hp); g.en.hp -= cd0; g.stat.dmg += cd0; g.stat.bySrc.carry += cd0; emit('carry', { dmg: cd0, dead: g.en.hp <= 0 }); if (g.en.hp <= 0) { g.stat.oneShots++; hi('oneshot'); } } g.carry = 0;
      if (elite) hi('elite'); if (boss) { hi('boss'); g.life = g.maxLife(); g.bossT0 = g.t; }
    }
    function hurt(raw, src, carry) {
      var e = g.en; if (!e || e.hp <= 0) return 0; var d = raw;
      if ((e.st.Exposed || 0) > 0) d *= K.exposed;
      if (e.kind === 'boss') { d *= e.brokenFor > 0 ? K.broken : K.armored; }
      if (carry && e.kind !== 'boss' && d > e.hp) g.carry = Math.min((d - e.hp) * K.carry, K.mobHp * Math.pow(K.hpGrow, g.island - 1) * 1.2);   /* a LINKED hit or the big move that kills carries its rest into the next enemy */
      d = Math.min(d, e.hp); e.hp -= d; g.stat.dmg += d; g.stat.bySrc[src] += d; return d;
    }
    function crack(n) { var e = g.en; if (!e || e.kind !== 'boss' || e.brokenFor > 0 || e.hp <= 0) return; e.armor -= n; if (e.armor <= 0) { e.armor = 0; e.brokenFor = K.breakFor; e.tele = null; e.heavyIn = Math.max(e.heavyIn, K.breakFor + 2); emit('break'); hi('break'); } }
    function give(gv, base) { var e = g.en; if (!e || !gv || e.hp <= 0) return; for (var st in gv) { e.st[st] = Math.max(e.st[st] || 0, gv[st] * TURN); if (K.dot[st]) e.dot[st] = Math.max(e.dot[st] || 0, base * K.dot[st] / TURN); emit('status', { st: st, sec: gv[st] * TURN }); } }
    function checkKill() {
      var e = g.en; if (!e || e.hp > 0) return; var kind = e.kind, pay = K.bounty * Math.pow(K.bountyGrow, g.island - 1) * (kind === 'boss' ? K.bossBounty : kind === 'elite' ? K.eliteBounty : 1) * e.payMult, drop = null;
      for (var i = K.drops.length - 1; i >= 0; i--) { var dr = K.drops[i]; if (R() < dr[1] * (kind === 'mob' ? 1 : 3)) { drop = dr[0]; g.stat.drops[drop] = (g.stat.drops[drop] || 0) + 1; pay += K.bounty * Math.pow(K.bountyGrow, g.island - 1) * dr[2]; if (i >= 1) hi(drop); break; } }
      g.beli += pay; g.bounty += pay - (drop ? K.bounty * Math.pow(K.bountyGrow, g.island - 1) * (K.drops.filter(function (x) { return x[0] === drop; })[0][2]) : 0); g.kills++; g.stat.kills++; if (kind === 'elite') g.stat.elites++;
      g.life = Math.min(g.maxLife(), g.life + g.maxLife() * K.healOnKill);
      emit('kill', { kind: kind, pay: pay, drop: drop, foe: e.foe, serial: drop === 'weapon' ? 1 + Math.floor(R() * 900) : 0 });
      if (kind === 'boss') { g.stat.bossWin++; g.stat.bossLog.push({ island: g.island, win: true, sec: (g.t - g.bossT0) / 10, life: g.life / g.maxLife() }); emit('bossWin', { island: g.island }); g.island++; g.onIsland = 0; g.walkT = 2.5; g.life = g.maxLife(); }
      else { g.onIsland++; g.walkT = K.walk; if (!g.farmOnly && g.onIsland >= K.stageKills && g.autoBoss && g.power() >= g.bossNeed) g.pendingBoss = true; }
      g.en = null; g.phase = 'walk';
    }
    function fire(sl, i) {
      var s = sl.s, e = g.en, liked = likes(s), mult = 1 + sl.charge, link = false, crit = false, d = 0, lucky = false;
      if (liked && g.links[i] === -2) { mult *= 1 + s.bonus / 100; liked = false; lucky = true; }
      if (liked) { link = true; mult *= K.comboMult; g.chain = (g.t / 10 - g.lastLink <= K.linkWindow) ? Math.min(K.chainCap, g.chain + 1) : 1; g.lastLink = g.t / 10; mult *= (1 + s.bonus / 100) * (1 + K.chainStep * (g.chain - 1)); g.ult.gauge = Math.min(K.ultNeed, g.ult.gauge + 1); g.stat.links++; g.stat.chainMax = Math.max(g.stat.chainMax, g.chain); if (g.chain >= 2) hi('chain' + g.chain); }
      if (s.pct > 0) { if (R() < K.crit) { crit = true; mult *= K.critMult; } d = hurt(g.atk() * s.pct / 100 * mult, s.src, link); }
      crack((K.armorHit[s.tag] || 0) * (link ? 2 : 1) * (1 + sl.charge));
      emit('cast', { slot: i, id: sl.id, name: s.name, src: s.src, dmg: d, link: link ? liked : null, chain: link ? g.chain : 0, crit: crit, charge: sl.charge, bonus: link ? s.bonus : 0, lucky: lucky });
      give(s.gives, g.atk() * Math.max(s.pct, 100) / 100);
      sl.cd = s.cd * TURN; sl.charge = 0; sl.save = false; sl.force = false; sl.byHand = false; sl.wait = 0; g.castLock = K.castGap; g.basicIn = Math.max(g.basicIn, 0.5); g.stat.casts++; checkKill();
    }
    function fireUlt() {
      var u = g.ult.u, liked = likes(u), mult = (liked ? 1 + u.bonus / 100 : 1) * (1 + 0.03 * Math.min(6, g.ult.wait)), d = hurt(g.atk() * u.pct / 100 * mult, 'ult', true); crack(40);
      emit('ult', { name: u.name, dmg: d, link: liked || null }); hi('ult'); give(u.gives, g.atk() * 2);
      g.ult.gauge = 0; g.ult.save = false; g.ult.force = false; g.ult.wait = 0; g.castLock = 1.4; g.basicIn = Math.max(g.basicIn, 1); g.stat.ults++; checkKill();
    }
    function fireMate() {
      var m = g.mate.m, d = 0; if (m.pct && !(m.heal && g.life < g.maxLife() * 0.7)) d = hurt(g.atk() * m.pct / 100, 'mate'); if (m.armor) crack(m.armor);
      if (m.heal && g.life < g.maxLife() * 0.7) { d = 0; } else if (m.heal) { m = { name: m.name, move: 'BONE SAW', pct: m.pct, cd: m.cd }; }
      if (m.heal) g.life = Math.min(g.maxLife(), g.life + g.maxLife() * m.heal);
      emit('mate', { id: g.mate.id, name: m.name, move: m.move, dmg: d, heal: m.heal || 0 }); hi('mate'); give(m.gives, g.atk());
      g.mate.cd = g.mate.m.cd; g.stat.mates++; checkKill();
    }
    function strike() {
      var e = g.en, tl = e.tele, gr = K.guard[tl.grade || 'OK'], raw = (e.kind === 'boss' ? K.bossNuke : K.eliteHeavy) * K.life * e.dmgK * (e.kind === 'boss' ? 1 + K.enrage * Math.floor((g.t - e.born) / 100) : 1), took = raw * (1 - gr.block);
      g.life -= took; g.stat.guards[tl.grade || 'OK']++; e.tele = null; e.heavyIn = e.kind === 'boss' ? K.bossNukeEvery : K.eliteHeavyEvery; e.blowIn = 1.2;
      var cd = 0; if (gr.counter) { cd = hurt(g.atk() * gr.counter / 100, 'guard'); e.payMult += gr.pay; } if (gr.expose) give({ Exposed: gr.expose }, g.atk()); if (gr.armor) crack(gr.armor);
      if (tl.grade === 'PERFECT') { g.ult.gauge = Math.min(K.ultNeed, g.ult.gauge + 1); }
      emit('strike', { grade: tl.grade || 'OK', took: took, counter: cd, auto: !tl.grade }); hi('guard'); checkKill();
    }
    function lose() {
      var e = g.en; g.stat.bossLoss += e.kind === 'boss' ? 1 : 0; if (e.kind === 'boss') g.stat.bossLog.push({ island: g.island, win: false, sec: (g.t - g.bossT0) / 10, left: e.hp / e.max });
      if (e.kind === 'boss') g.bossNeed = g.power() * (1.06 + 0.7 * e.hp / e.max); emit('lose', { kind: e.kind, left: e.hp / e.max, island: g.island, need: g.bossNeed / g.power() }); g.en = null; g.phase = 'walk'; g.walkT = 3; g.onIsland = 0; g.life = g.maxLife(); g.slots.forEach(function (s) { s.save = false; }); g.ult.save = false;
    }
    /* INPUTS. Three targets only. A tap can never make things worse than Auto by more than a bounded amount (a saved skill charges while it waits). */
    g.tapSlot = function (i) { var sl = g.slots[i]; if (!sl || !sl.s) return; g.taps++; sl.save = !sl.save; emit('tap', { what: sl.save ? 'save' : 'release', slot: i }); };   /* one meaning: a padlock. Locked = it waits and charges; unlocked = Auto has it again */
    g.tapUlt = function () { g.taps++; if (g.ult.gauge >= K.ultNeed) { g.ult.force = true; emit('tap', { what: 'fireUlt' }); } else { g.ult.save = !g.ult.save; emit('tap', { what: g.ult.save ? 'saveUlt' : 'unsaveUlt' }); } };
    g.tapGuard = function () {
      g.taps++; var e = g.en;
      if (g.guardRest > 0) { g.guardRest = K.guardRest; emit('tap', { what: 'rest' }); return; }
      if (e && e.tele && !e.tele.grade) { var left = e.tele.left, pw = e.kind === 'boss' ? K.perfectBoss : K.perfectFarm; e.tele.grade = left <= pw ? 'PERFECT' : 'GOOD'; emit('guard', { grade: e.tele.grade, left: left }); return; }
      g.guardRest = K.guardRest; emit('tap', { what: 'miss' });
    };
    g.step = function () {
      if (g.over) return; g.t++; var dt = 0.1, e, i, sl;
      g.guardRest = Math.max(0, g.guardRest - dt); g.castLock = Math.max(0, g.castLock - dt);
      for (i = 0; i < g.slots.length; i++) { sl = g.slots[i]; if (!sl.s) continue; if (sl.cd > 0) { sl.cd = Math.max(0, sl.cd - dt); if (sl.cd <= 0) emit('ready', { slot: i }); } else { sl.wait += dt; if (sl.s.pct > 0) sl.charge = Math.min(K.chargeMax, sl.charge + dt / (sl.s.cd * TURN)); } }
      if (g.mate) g.mate.cd = Math.max(0, g.mate.cd - dt);
      if (g.phase === 'walk') { g.walkT -= dt; if (g.walkT <= 0) { spawn(); checkKill(); } return; }
      e = g.en;
      /* statuses */
      for (var st in e.st) { if (e.st[st] > 0) { e.st[st] = Math.max(0, e.st[st] - dt); if (e.dot[st]) { var dd = hurt(e.dot[st] * dt, 'dot'); } if (e.st[st] <= 0) { e.dot[st] = 0; emit('statusEnd', { st: st }); } } }
      checkKill(); if (g.phase !== 'fight') return;
      if (e.brokenFor > 0) { e.brokenFor -= dt; if (e.brokenFor <= 0) { e.armorMax = e.armorMax * K.armorGrow; e.armor = e.armorMax; emit('breakEnd'); } }
      /* the enemy */
      if (e.tele) { e.tele.left -= dt; if (e.tele.left <= 0) { strike(); if (g.phase !== 'fight') return; } }
      else if (e.brokenFor <= 0) {
        e.heavyIn -= dt; e.blowIn -= dt;
        if (e.heavyIn <= 0) { var dur = e.kind === 'boss' ? K.teleBoss : K.teleFarm; e.tele = { left: dur, dur: dur, grade: null }; emit('tele', { dur: dur, kind: e.kind }); }
        else if (e.blowIn <= 0) { var b = (e.kind === 'boss' ? K.bossBlow * (1 + K.enrage * Math.floor((g.t - e.born) / 100)) : K.mobBlow) * K.life * e.dmgK * ((e.st.Slow || 0) > 0 ? 0.6 : 1); g.life -= b; e.blowIn = e.kind === 'boss' ? K.bossEvery : K.mobEvery; emit('blow', { dmg: b }); }
      }
      if (g.life <= 0) { lose(); return; }
      /* the hero: one move at a time. Order: a forced tap, the fruit's big move, the mate, then the slots from left to right. */
      if (g.castLock <= 0) {
        var done = false;
        if (g.ult.gauge >= K.ultNeed) { g.ult.wait += dt; if (g.ult.force || !g.ult.save || g.ult.wait > 6) { fireUlt(); done = true; } }
        if (!done) for (i = 0; i < g.slots.length && !done; i++) { sl = g.slots[i]; if (sl.s && sl.cd <= 0 && sl.force) { fire(sl, i); done = true; } }
        if (!done && g.mate && g.mate.cd <= 0) { fireMate(); done = true; g.castLock = 0.5; }
        if (!done) for (i = 0; i < g.slots.length && !done; i++) {
          sl = g.slots[i]; if (!sl.s || sl.cd > 0) continue;
          var full = sl.s.pct > 0 ? sl.charge >= K.chargeMax : sl.wait > 8;
          if (sl.save) { if (sl.s.pct > 0 ? sl.charge >= K.lockMax : sl.wait > 4) { sl.save = false; emit('unlock', { slot: i }); } else continue; }                         /* SAVED by the player: waits, charging, until tapped or full */
          if (sl.s.likes && g.links[i] > -2 && !likes(sl.s) && !full) continue;                       /* LINKED: waits for what it likes (set up by a slot to its left) */
          fire(sl, i); done = true;
        }
        if (done) return;
      }
      if (g.phase !== 'fight' || !g.en) return;
      g.basicIn -= dt; if (g.basicIn <= 0 && g.castLock <= 0.35) { var bd = hurt(g.atk() * K.basicPct / 100, 'basic'); crack(K.armorHit.BASIC); g.basicIn = K.basicEvery; emit('basic', { dmg: bd }); checkKill(); }
    };
    return g;
  }
  var CORE = { SKILLS: SKILLS, ULTS: ULTS, MATES: MATES, LOADOUTS: LOADOUTS, KNOB: KNOB, TURN: TURN, create: create, links: links, rng: rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = CORE; else root.CORE_B = CORE;
})(typeof window !== 'undefined' ? window : this);
