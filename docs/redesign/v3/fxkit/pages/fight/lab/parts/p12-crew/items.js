/* P12 CREW IN COMBAT: the items. Each item is ONE idea about what a mate does in a LIVE fight, with no button.
   Shape: { id, name, tag: safe|wild, idea, cost, stat (one line), fight: { seed, waves(n), dmgMul, hx, ... }, init(F) (add the mates), + kit hooks (see kit.js),
     when(F) (the sheet frame rule) }.
   The jobs are written as small ROLE functions (roleCannon, roleFinisher, roleMedic, roleWall, roleAssist) so a fight page can give any mate any job:
     in item.update: roleCannon(F, F.mate('oro'), { every: 3000 }) etc. Item 18 runs four roles at once. */
(function () {
  'use strict';
  var K = window.P12K, E = window.DJ, COL = E.COL, R = Math.round, rect = K.rect, eo = E.eo, lerp = E.lerp, GY = K.GY, W = K.W, STEP = K.STEP;
  var GOLD = COL.gold, CY = '#9FE8FF', GRN = COL.grnL;
  function HX() { return K.HX; }

  /* ------------------------------------------------------------ waves (dojo cast + m1 swarm cast, as in the other parts lanes) */
  var FOD = ['m1_tin', 'urchin', 'm1_puffer'], REG = ['m1_brawler', 'm1_kelp', 'cadet', 'smuggler', 'm1_grunt'], ELI = ['m1_quarter', 'm1_captain', 'm1_chief'], RNG = ['spitter', 'kiter'];
  function fod(i) { return { tier: 'fodder', id: FOD[i % FOD.length] }; } function reg(i) { return { tier: 'regular', id: REG[i % REG.length] }; } function eli(i) { return { tier: 'elite', id: ELI[i % ELI.length] }; }
  function rng(i) { return { tier: 'regular', id: RNG[i % RNG.length], ranged: true }; }
  var WAVES = {
    mix: function (n) { return [[reg(0), fod(1), rng(0)], [reg(1), reg(2), fod(2)], [eli(0), reg(3), rng(1)], [reg(4), fod(0), reg(0), fod(1)]][(n - 1) % 4]; },
    regs: function (n) { return [[reg(0), reg(1), reg(2)], [reg(3), fod(0), reg(4), fod(1)], [eli(0), reg(1), reg(2)], [reg(0), reg(3), reg(4), reg(1)]][(n - 1) % 4]; },
    melee: function (n) { return [[reg(0), reg(1), fod(0)], [eli(0), reg(2)], [reg(3), reg(4), fod(1), fod(2)], [eli(1), fod(0)]][(n - 1) % 4]; },
    horde: function (n) { var a = []; for (var i = 0; i < 5; i++) a.push(fod(i + n)); a.push(reg(n)); a.push(reg(n + 1)); return a; },
    ranged: function (n) { return [[reg(0), rng(0), rng(1), rng(0)], [fod(0), rng(1), rng(0), reg(1)]][(n - 1) % 2]; },
    boss: function (n) { return n === 1 ? [reg(0), fod(1)] : [{ tier: 'boss', id: 'brasswick', name: 'BRASSWICK', hp: 4000 }]; },
    heavy: function (n) { return [[eli(0), reg(1)], [eli(1), reg(2), fod(0)], [reg(2), eli(2), reg(3)]][(n - 1) % 3]; },
    deep: function (n) { return [[reg(0), reg(1), reg(2), reg(3), rng(0)], [fod(0), reg(4), reg(1), eli(0), reg(2)]][(n - 1) % 2]; }
  };

  /* ------------------------------------------------------------ small helpers */
  function aTick(u) { return Math.min(9, Math.floor(u * 10)); }
  function dTick(u) { return Math.floor(u * 14) % 4; }
  function hand(F, m) { var p = F.matePose(m); return { x: p.x + (m.flip ? -6 : 6) * (m.size === 'full' ? 1.6 : 1), y: p.y - K.mateTop(m) * 0.6 }; }
  function specWhen(name, lo, hi, min) { return function (F) { return F.now > (min || 1500) && F.lastSpec && F.lastSpec.name === name && F.now - F.lastSpec.t >= lo && F.now - F.lastSpec.t <= hi; }; }
  function ready(F, m) { return m && m.state === 'up' && !(m.act && F.now < m.act.until); }
  function inPlay(F) { return F.alive().filter(function (f) { return f.state !== 'enter'; }); }
  function lowest(F) { var a = inPlay(F); a.sort(function (p, q) { return p.hp - q.hp; }); return a[0] || null; }
  function star(c, x, y, r, col) { c.fillStyle = col; c.fillRect(R(x - r), R(y), R(2 * r + 1), 1); c.fillRect(R(x), R(y - r), 1, R(2 * r + 1)); var d = R(r * 0.5); for (var i = 1; i <= d; i++) { c.fillRect(R(x - i), R(y - i), 1, 1); c.fillRect(R(x + i), R(y - i), 1, 1); c.fillRect(R(x - i), R(y + i), 1, 1); c.fillRect(R(x + i), R(y + i), 1, 1); } }
  function bigWord(F, text, col, size, y) { F.word(text, W / 2 + 8, y || 46, size || 12, col, 1000, { rise: 4 }); }
  function cdBar(c, F, m, frac, col) { if (m.state !== 'up') return; var p = F.matePose(m), w = m.size === 'full' ? 20 : 12, x0 = R(p.x - w / 2 + 1), y = R(m.hy + 3); rect(c, x0 - 1, y - 1, w + 2, 3, COL.ink); rect(c, x0, y, R(w * Math.min(1, frac)), 1, frac >= 1 ? '#FFFFFF' : col); }
  /* a dash out and back for a half-size mate: o = { to (x), ms, then (fn at arrival) } */
  function dashTo(F, m, x, ms, then, y) { var x0 = F.matePose(m).x, y0 = F.matePose(m).y; F.mAct(m, { anim: 'dash', tick: dTick, x: function (u) { return lerp(x0, x, eo(u)); }, y: function (u) { return lerp(y0, y === undefined ? GY : y, u) - 6 * Math.sin(Math.PI * u); }, ms: ms || 280, front: true, flip: x < x0, done: then }); }

  /* ------------------------------------------------------------ ROLES (reusable jobs) */
  /* CANNON: a shot on a timer at the front enemy. o = { every, dmg: [lo, hi], arc, kind, fire, word } */
  function roleCannon(F, m, o) {
    if (!m || m.state !== 'up') return; m.cd += STEP; var t = F.target(); if (m.cd < (o.every || 3000) || !t || !ready(F, m)) return; m.cd = 0;
    F.mAct(m, { anim: 'cast', tick: aTick, ms: 380 }); var hp = hand(F, m);
    F.burst(hp.x + 3, hp.y - 2, 8, [COL.fire, COL.pale, COL.smokeL], 70, 300, -40, 1, -1.2, 0.2);
    F.shot({ x0: hp.x + 3, y0: hp.y, tg: t, dur: o.dur || 380, arc: o.arc === undefined ? 18 : o.arc, kind: o.kind || 'ball', fire: o.fire, onHit: function () {
      if (t.dead) return; F.mateHit(m, t, F.r(o.dmg[0], o.dmg[1]), { s: o.s || 3 }); t.kb = 6; F.shk(2, 140); F.burst(t.x - 6, t.y - t.top * 0.55, 12, [COL.smokeL, COL.fire, COL.ink], 110, 400, 100, 2);
      F.fxDraw(200, function (c, a) { c.fillStyle = a < 0.4 ? '#FFFFFF' : COL.fire; E.ring(c, t.x - 6, t.y - t.top * 0.55, R(3 + 10 * a), 1, 1, 1); }); F.spec(o.spec || 'cannon'); } });
    if (o.word !== false) F.say(m);
  }
  /* FINISHER: when an enemy is low (<= 30 %), the mate dashes in and takes the kill; pays double. o = { cd, thr } */
  function roleFinisher(F, m, o) {
    o = o || {}; if (!m) return; m.cd += STEP; if (!ready(F, m) || m.cd < (o.cd || 1800)) return;
    var c = inPlay(F).filter(function (f) { return f.tier !== 'boss' && f.hp <= f.max * (o.thr || 0.3) && !f.claimed; })[0]; if (!c) return;
    m.cd = 0; c.claimed = m; F.say(m); var home = m.hx;
    dashTo(F, m, c.x - 16, 260, function () {
      F.mAct(m, { anim: 'attack', tick: aTick, x: c.x - 15, y: GY, ms: 300, front: true, done: function () { dashTo(F, m, home, 380, null, m.hy); } });
      F.after(110, function () { if (c.dead) { c.claimed = null; return; } var amt = Math.max(1, Math.ceil(c.hp)); F.mateHit(m, c, amt, { s: 3, plate: 'gold', col: '#FFF4D8', shade: GOLD });
        F.word('FINISH!', c.x - 6, Math.max(26, c.y - c.top - 24), 8, GOLD, 800); F.coin(c.x - 4, c.y - 20, 4); F.shk(2, 120); F.freezeUntil = F.now + 70;
        F.fxDraw(180, function (cx, a) { cx.fillStyle = a < 0.5 ? '#FFFFFF' : GOLD; E.pline(cx, c.x + 6, c.y - 44, c.x - 18, c.y - 8, a < 0.4 ? 2 : 1); }); F.spec(o.spec || 'mate_finish'); });
    });
  }
  /* MEDIC: lobs a vial at the captain under a HP line. o = { cd, below, heal: [lo, hi] } */
  function roleMedic(F, m, o) {
    o = o || {}; if (!m) return; m.cd += STEP; var h = F.hero; if (!ready(F, m) || m.cd < (o.cd || 4500) || h.hp > h.max * (o.below || 0.7)) return; m.cd = 0;
    F.mAct(m, { anim: 'cast', tick: aTick, ms: 420 }); F.say(m); var hp = hand(F, m);
    F.after(160, function () { F.shot({ x0: hp.x, y0: hp.y - 4, x1: F.heroX() + 2, y1: GY - 36, dur: 440, arc: 26, kind: 'vial', trail: false, onHit: function () {
      var g = F.healHero(F.r(o.heal ? o.heal[0] : 130, o.heal ? o.heal[1] : 170), { crew: true, s: 3 }); var x = F.heroX();
      F.burst(x + 2, GY - 36, 18, ['#5AE07A', '#C8FFD8', '#FFFFFF'], 110, 520, -60, 2); for (var i = 0; i < 4; i++) F.parts.push({ x: x - 10 + i * 7, y: GY - 20, vx: 0, vy: -26 - i * 4, g: 0, col: '#5AE07A', t0: F.now + i * 60, life: 700, s: 2 });
      F.fxDraw(260, function (c, a) { c.fillStyle = '#8AF0AA'; E.ring(c, x + 2, GY - 30, R(6 + 16 * a), 1, 0.7, a < 0.5 ? 1 : 0.5); }); F.spec(o.spec || 'heal'); } }); });
  }
  /* WALL: a full-size mate stands in front of the captain; melee blows land on him (use with foeTarget: wallTarget). Swings on a timer. */
  function roleWall(F, m, o) {
    o = o || {}; if (!m || m.state !== 'up') return; m.cd += STEP; var t = F.target(); if (!t || m.cd < (o.every || 1400) || !ready(F, m)) return; m.cd = 0;
    F.mAct(m, { anim: 'attack', tick: aTick, ms: 320 }); F.after(120, function () { if (!t.dead) { F.mateHit(m, t, F.r(30, 45)); t.kb = 4; } });
  }
  function wallTarget(F, f, id) { var m = F.mate(id); return m && m.state === 'up' && f.melee ? m : null; }
  /* ASSIST: a small shot every few seconds at a chosen enemy. o = { every, dmg, kind, pick: 'front'|'low', merge } */
  function roleAssist(F, m, o) {
    if (!m || m.state !== 'up') return; m.cd += STEP; var t = o.pick === 'low' ? lowest(F) : F.target(); if (!t || m.cd < (o.every || 2200) || !ready(F, m)) return; m.cd = 0;
    F.mAct(m, { anim: o.anim || 'cast', tick: aTick, ms: 300 }); var hp = hand(F, m);
    F.shot({ x0: hp.x, y0: hp.y, tg: t, dur: o.dur || 320, arc: o.arc === undefined ? 10 : o.arc, kind: o.kind || 'dart', col: m.col, fire: o.fire, onHit: function () { if (t.dead) return; F.mateHit(m, t, typeof o.dmg === 'function' ? o.dmg(m) : F.r(o.dmg[0], o.dmg[1]), { s: o.s || 2, plate: o.plate }); if (o.onHit) o.onHit(t); } });
  }

  var L = [];
  function add(m) { L.push(m); }

  /* 1 */ add({ id: 'cannon', name: "ORO'S CANNON", tag: 'safe', stat: 'ORO: a 90-120 shot every 3 s, no button',
    idea: 'the plainest assist: Oro stands at the rail with a deck gun; a white line under his feet fills; when full he fires, the ball arcs over the captain and knocks the front enemy back with an ORANGE number (his colour). The plate counts CREW damage, so you see what he is worth.',
    cost: 'low: one mate, one ball sprite, a 12 px fill line, one timer',
    fight: { seed: 3, waves: WAVES.mix }, init: function (F) { F.addMate('oro', { x: 54, max: 300, cd: 1500 }); },
    update: function (F) { roleCannon(F, F.mate('oro'), { every: 3000, dmg: [90, 120], spec: 'oro_shot' }); },
    back: function (F, X) { var m = F.mate('oro'); rect(X, m.hx + 4, GY - 7, 9, 4, COL.ink); rect(X, m.hx + 5, GY - 6, 7, 2, '#3A3448'); rect(X, m.hx + 10, GY - 10, 4, 4, COL.ink); rect(X, m.hx + 11, GY - 9, 2, 2, '#5A5068'); rect(X, m.hx + 5, GY - 4, 3, 3, '#6B4428'); },
    front: function (F, X) { var m = F.mate('oro'); cdBar(X, F, m, m.cd / 3000, COL.fire); },
    when: specWhen('oro_shot', 30, 140) });

  /* 2 */ add({ id: 'quill', name: "QUILL'S CLEAN-UP", tag: 'safe', stat: 'QUILL: takes any enemy under 30 %, x2 coins, every 1.8 s',
    idea: 'a mate who FINISHES: when an enemy bar blinks gold (low), Quill dashes out from the rail, stabs it (gold FINISH! number = all its HP left), coins burst, and he runs home. Cards that leave survivors now feed him: the captain wounds, the crew cleans.',
    cost: 'low: dash/attack poses exist; one check per frame for a low enemy; the gold FINISH number',
    fight: { seed: 9, waves: WAVES.regs }, init: function (F) { F.addMate('quill', { x: 62, max: 260, cd: 1000 }); },
    update: function (F) { roleFinisher(F, F.mate('quill'), { cd: 1800, thr: 0.3, spec: 'quill_finish' }); },
    front: function (F, X) { inPlay(F).forEach(function (f) { if (f.claimed && !f.dead) { var y = f.y - f.top - 14; rect(X, f.x - 7, y - 4, 3, 7, COL.ink); rect(X, f.x - 6, y - 3, 1, 5, '#E8E8F0'); rect(X, f.x - 8, y + 1, 5, 1, GOLD); } }); },
    tally: function (F) { return ['FINISHED ' + F.crewKills, GOLD]; },
    when: specWhen('quill_finish', 40, 160) });

  /* 3 */ add({ id: 'wall', name: 'BRAKKA HOLDS THE LINE', tag: 'safe', stat: 'BRAKKA (600 HP) in front: every melee blow hits him first',
    idea: 'a tank mate: big Brakka stands between the captain and the enemies; their swords land on HIM (his green bar, his red numbers) while the captain swings from behind. When his bar empties he falls (KNOCKED OUT, stars) and the blows suddenly reach the captain; 6 s later BACK UP with half.',
    cost: 'medium: a full-size mate in 5 poses, a second target for enemy attacks, a KO timer',
    fight: { seed: 12, waves: WAVES.melee, dmgMul: 1.7, hx: 74, x0: 162, allMelee: true }, init: function (F) { F.addMate('brakka', { x: 122, size: 'full', max: 600, koMs: 6000 }); },
    foeTarget: function (F, f) { return wallTarget(F, f, 'brakka'); },
    mateDefend: function (F, m, amt) { F.mem.took = (F.mem.took || 0) + amt; F.spec('wall'); return amt; },
    update: function (F) { roleWall(F, F.mate('brakka'), { every: 1400 }); },
    tally: function (F) { return ['BRAKKA TOOK ' + K.fmt(F.mem.took || 0), '#FF9A6A']; },
    when: specWhen('wall', 50, 170, 3000) });

  /* 4 */ add({ id: 'medic', name: 'HALE PATCHES HIM UP', tag: 'safe', stat: 'HALE: +130-170 when he is under 70 %, every 4.5 s',
    idea: 'the healer mate: when the captain bar drops under 70 % Hale lobs a spinning green vial from the rail; it bursts over his head, a big green +number, crosses float up. Heavier enemies here so you feel her: the plate counts HEALED.',
    cost: 'low: vial sprite in 2 frames, a green burst, one rule',
    fight: { seed: 14, waves: WAVES.heavy, dmgMul: 2.2 }, init: function (F) { F.addMate('hale', { x: 48, max: 260, cd: 2000 }); },
    update: function (F) { roleMedic(F, F.mate('hale'), { cd: 4500, below: 0.7, spec: 'hale_heal' }); },
    front: function (F, X) { var m = F.mate('hale'); cdBar(X, F, m, m.cd / 4500, '#5AE07A'); },
    tally: function (F) { return ['HEALED ' + K.fmt(F.crewHealed), GRN]; },
    when: specWhen('hale_heal', 40, 200) });

  /* 5 */ add({ id: 'volley', name: 'BROADSIDE ON CARD', tag: 'safe', stat: 'every captain card: 3 mates fire 60-90 each, counted into ONE number per enemy',
    idea: 'the crew answers the captain: each time a card fires, Oro, Pim and Quill fire with it (cannonball, dart, knife) at the enemies; their hits land as ONE gold number per enemy that counts up. The card is no longer one man\'s move: it is the ship\'s.',
    cost: 'low: three mates, three projectile sprites, the counting number (mnum)',
    fight: { seed: 21, waves: WAVES.regs }, init: function (F) { F.addMate('oro', { x: 22 }); F.addMate('pim', { x: 42 }); F.addMate('quill', { x: 62 }); },
    onCard: function (F) { var ks = ['ball', 'dart', 'knife'];
      F.word('BROADSIDE!', 46, GY - 44, 8, GOLD, 900);
      F.mates.forEach(function (m, i) { F.after(260 + i * 90, function () { var a = inPlay(F); if (!a.length || m.state !== 'up') return; var t = a[(i + F.cardN) % a.length];
        F.mAct(m, { anim: 'cast', tick: aTick, ms: 320 }); var hp = hand(F, m); F.burst(hp.x, hp.y, 5, [COL.fire, COL.pale], 60, 250, -30, 1);
        for (var k = 0; k < 2; k++) (function (k) { F.after(k * 110, function () { F.shot({ x0: hp.x, y0: hp.y, tg: t, dur: 300, arc: 14 + k * 6, kind: ks[i], col: m.col, onHit: function () { if (t.dead) return; F.mateHit(m, t, F.r(60, 90), { merge: 'volley', col: '#FFF4D8', shade: GOLD, s: 3, plate: 'gold' }); t.kb = 5; F.burst(t.x - 6, t.y - t.top * 0.5, 5, [GOLD, COL.pale], 80, 250); F.spec('volley'); } }); }); })(k); }); }); },
    when: specWhen('volley', 40, 140) });

  /* 6 */ add({ id: 'launch', name: 'BRAKKA LIFTS, YOU SLAM', tag: 'wild', stat: 'COMBO: a card on a launched enemy does x1.6',
    idea: 'a crew COMBO with the card: just before the captain\'s card is ready, Brakka charges in and uppercuts the front enemy into the air (LAUNCH); the card lands on him mid-air: x1.6, a gold-plated number, a short freeze, COMBO!, and he slams into the deck.',
    cost: 'medium: enemies need an airborne pose (hurt_air exists) and a height; the card checks the flag',
    fight: { seed: 33, waves: WAVES.heavy, cardEvery: 4200 }, init: function (F) { F.addMate('brakka', { x: 56, size: 'full', max: 500 }); },
    cardKind: function () { return 1; },
    preCard: function (F, t) { var m = F.mate('brakka'); if (!ready(F, m) || t.tier === 'boss') return; var home = m.hx, tx = t.x - 22;
      F.say(m); F.mAct(m, { anim: 'walkin', tick: dTick, x: function (u) { return lerp(home, tx, eo(u)); }, ms: 250, front: true, done: function () {
        F.mAct(m, { anim: 'attack', tick: aTick, x: tx, ms: 320, front: true, done: function () { F.mAct(m, { anim: 'walkin', tick: dTick, x: function (u) { return lerp(tx, home, eo(u)); }, ms: 520, flip: true, front: true }); } });
        F.after(120, function () { if (t.dead) return; t.air = { t0: F.now, until: F.now + 1350, h: 30 }; t.comboPlate = 'gold'; F.mateHit(m, t, F.r(30, 40)); F.word('LAUNCH', t.x - 6, Math.max(34, t.y - t.top - 30), 8, '#FF9A6A', 700); F.burst(t.x - 6, GY - 2, 12, [COL.dust, COL.dustD], 100, 400, 300, 2);
          t.landFx = function () { F.burst(t.x - 6, GY - 1, 16, [COL.dust, COL.dustD, COL.pale], 140, 500, 300, 2); F.shk(3, 160); }; }); } }); },
    cardMul: function (F, f, d) { if (!f.air) return d; F.freezeUntil = F.now + 110; F.shk(4, 240); F.tint = { col: 'rgba(255,210,60,0.18)', t0: F.now, dur: 220 }; bigWord(F, 'COMBO!', GOLD, 13, 50); F.spec('combo'); F.after(10, function () { f.comboPlate = null; }); return d * 1.6; },
    when: specWhen('combo', 120, 260) });

  /* 7 */ add({ id: 'kofight', name: 'DOWN, NOT OUT (AVENGE)', tag: 'safe', stat: '3 mates of 110 HP; shooters aim at the crew; a KO gives the captain 3 sure crits',
    idea: 'the crew can be hurt: the shooters at the back aim at the mates too; each mate has a small green bar; at zero he drops (KNOCKED OUT, stars circling) and the captain turns red: AVENGE! his next three hits are crits. 5 s later the mate gets up (BACK UP). Never a loss, always a reaction.',
    cost: 'medium: mate bars + defeated/getup poses + a second target list for enemy shots',
    fight: { seed: 41, waves: WAVES.ranged, dmgMul: 1.5 }, init: function (F) { F.addMate('brakka', { x: 20, max: 110 }); F.addMate('oro', { x: 40, max: 110, cd: 700 }); F.addMate('wren', { x: 62, max: 110, cd: 1400 }); },
    foeTarget: function (F, f) { if (!f.ranged || F.rng() > 0.7) return null; var up = F.mates.filter(function (m) { return m.state === 'up'; }); return up.length ? up[Math.floor(F.rng() * up.length)] : null; },
    update: function (F) { var ks = ['knife', 'ball', 'dart']; F.mates.forEach(function (m, i) { roleAssist(F, m, { every: 2200, dmg: [25, 35], kind: ks[i] }); }); },
    onKO: function (F, m) { F.hero.critN = 3; F.word('AVENGE!', F.heroX() + 2, GY - 70, 10, '#FF6A5A', 1000); F.tint = { col: 'rgba(232,64,44,0.14)', t0: F.now, dur: 260 }; F.spec('avenge'); },
    behind: function (F, X, hp) { if (F.hero.critN > 0) { var t = F.now; for (var i = 0; i < 6; i++) { var y = GY - ((t / 6 + i * 11) % 50); rect(X, hp.x - 12 + (i * 5) % 24, R(y), 2, 3, i & 1 ? COL.red : '#FF8070'); } } },
    tally: function (F) { return ['CREW ' + K.fmt(F.crewDmg), COL.orange]; },
    when: specWhen('avenge', 150, 330, 2000) });

  /* 8 */ add({ id: 'mark', name: "PIM'S SPYGLASS", tag: 'safe', stat: 'PIM marks the toughest enemy: +50 % damage to it; killing it = BOUNTY (x3 coins)',
    idea: 'a spotter mate: Pim hangs from his kite above the deck, looks through his spyglass and a red sight snaps onto the toughest enemy (MARKED). Every hit on it does +50 %; when it dies BOUNTY pays three times and the sight jumps to the next.',
    cost: 'low: a kite sprite, a 4-corner sight sprite, one damage multiplier',
    fight: { seed: 52, waves: WAVES.heavy }, markMul: 1.5,
    init: function (F) { var m = F.addMate('pim', { x: 50, max: 200, y: GY - 66 }); m.noBar = true; },
    update: function (F) { var m = F.mate('pim'); m.y = R(GY - 66 + 2 * Math.sin(F.now / 400)); m.cd += STEP; var cur = inPlay(F).filter(function (f) { return f.mark; })[0];
      if ((!cur && m.cd > 600) || m.cd > 6000) { var a = inPlay(F); if (!a.length) return; a.sort(function (p, q) { return q.hp - p.hp; }); var t = a[0]; m.cd = 0; F.foes.forEach(function (f) { f.mark = false; }); t.mark = true; t.markT = F.now;
        F.mAct(m, { anim: 'cast', tick: 4, ms: 500 }); F.say(m); F.word('MARKED', t.x - 6, Math.max(22, t.y - t.top - 26), 7, '#FF6A5A', 800); F.spec('mark'); } },
    onKill: function (F, f) { if (!f.mark) return; F.word('BOUNTY', f.x - 6, Math.max(22, f.y - f.top - 26), 9, GOLD, 900); F.coin(f.x - 4, f.y - 20, 8); F.mate('pim').cd = 0; F.spec('bounty'); },
    back: function (F, X) { var m = F.mate('pim'), x = R(m.x + 4), y = R(m.y - 34); // kite + string
      X.fillStyle = '#C8C8D8'; E.pline(X, x, y + 8, m.x, m.y - 18, 1); for (var i = 0; i < 6; i++) { rect(X, x - i, y + i - 6, 2 * i + 1, 1, '#FF6A5A'); rect(X, x - (5 - i), y + i + 1, 2 * (5 - i) + 1, 1, '#E8402C'); } rect(X, x, y - 6, 1, 13, '#7A1622'); rect(X, x + 1, y + 7, 1, 6, '#FFD23C'); },
    mid: function (F, X) { var t = inPlay(F).filter(function (f) { return f.mark; })[0]; if (!t) return; var m = F.mate('pim'), a = Math.min(1, (F.now - t.markT) / 250), cx = t.x - 6, cy = t.y - t.top * 0.5, r = R(lerp(26, 13, eo(a))), cl = '#FF4A3A';
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var x = cx + d[0] * r, y = cy + d[1] * r; rect(X, x - (d[0] < 0 ? 1 : 6), y - 1, 8, 4, COL.ink); rect(X, x - (d[1] < 0 ? 0 : 0) - 1, y - (d[1] < 0 ? 1 : 6), 4, 8, COL.ink); rect(X, x - (d[0] < 0 ? 0 : 5), y, 6, 2, cl); rect(X, x, y - (d[1] < 0 ? 0 : 5), 2, 6, cl); });
      rect(X, cx - 1, cy, 3, 1, cl); rect(X, cx, cy - 1, 1, 3, cl);
      if (F.now - t.markT < 400) { X.fillStyle = 'rgba(255,106,90,0.6)'; for (var i = 0; i < 20; i += 2) { var u = i / 20; rect(X, lerp(m.x + 4, cx, u), lerp(m.y - 20, cy, u), 1, 1, '#FF6A5A'); } } },
    when: specWhen('mark', 260, 420) });

  /* 9 */ add({ id: 'tempo', name: "TIDE'S WAR SONG", tag: 'wild', stat: 'TIDE: every 4th hit on her beat = ENCORE x2.5',
    idea: 'a rhythm mate (from the judged-top singing tempo): Tide sings at the rail, notes fly to a ring over the captain in time with his swings; four pips fill, and the 4th hit is ENCORE: x2.5 in a gold plate and a burst of notes. You learn the rhythm by watching it.',
    cost: 'low: note sprite on a path, a ring + 4 pips, a hit counter',
    fight: { seed: 61, waves: WAVES.regs, atkEvery: 600 }, init: function (F) { F.addMate('tide', { x: 44, max: 240 }); F.mem.beat = 0; },
    basicMul: function (F, t, d) { var m = F.mate('tide'); F.mem.beat++; F.mem.beatT = F.now; F.mAct(m, { anim: 'cast', tick: 3 + (F.mem.beat & 1), ms: 300 }); var hp = hand(F, m);
      F.shot({ x0: hp.x, y0: hp.y - 6, x1: F.heroX() + 2, y1: GY - 76, dur: 460, arc: 12, kind: 'note', col: F.mem.beat % 4 === 3 ? GOLD : '#FFB0A0', trail: false });
      if (F.mem.beat % 4 === 0) { F.word('ENCORE', t.x - 6, Math.max(24, t.y - t.top - 30), 9, GOLD, 800); F.shk(3, 160); F.tint = { col: 'rgba(255,176,160,0.14)', t0: F.now, dur: 180 }; F.spec('encore');
        for (var i = 0; i < 8; i++) F.shot({ x0: F.heroX() + 2, y0: GY - 76, x1: F.heroX() + 2 + Math.cos(i * 0.8) * 30, y1: GY - 76 + Math.sin(i * 0.8) * 20, dur: 400, kind: 'note', col: GOLD, trail: false });
        F.crewDmg += Math.round(d * 1.5); F.mem.encore = true; return d * 2.5; } F.mem.encore = false; return d; },
    onBasic: function (F, t, d) { if (F.mem.encore) { var n = F.nums[F.nums.length - 1]; if (n) { n.plate = 'gold'; n.s = 3; n.col = '#FFF4D8'; n.shade = GOLD; } } },
    front: function (F, X) { var x = F.heroX() + 2, y = GY - 76, p = F.now - (F.mem.beatT || -9e9), r = 5 + (p < 120 ? 2 : 0); X.fillStyle = '#FFB0A0'; E.ring(X, x, y, r, 1, 1, 1);
      for (var i = 0; i < 4; i++) { var on = i < (F.mem.beat % 4 === 0 && p < 300 ? 4 : F.mem.beat % 4); rect(X, x - 8 + i * 4, y + 9, 3, 3, COL.ink); rect(X, x - 7 + i * 4, y + 10, 1, 1, on ? (i === 3 ? GOLD : '#FFB0A0') : '#3A3448'); if (on) rect(X, x - 8 + i * 4, y + 9, 3, 3, i === 3 ? GOLD : '#FFB0A0'); } },
    when: specWhen('encore', 40, 160) });

  /* 10 */ add({ id: 'keg', name: "ORO'S POWDER KEG", tag: 'wild', stat: 'ORO rolls a keg into the enemies: BOOM 150 each; hit it with a card = CHAIN BOOM x1.8',
    idea: 'a crew trap the card can cash in: Oro rolls a powder keg into the middle of the enemy line; its fuse fizzes. If it burns down: BOOM, 150 to each enemy near it. If the captain\'s card hits it first: CHAIN BOOM, x1.8 and the whole line flies (judged-top powder break, turned into a fight move).',
    cost: 'medium: keg sprite, a fuse spark, one big blast shape (a third of the screen), an orange tint',
    fight: { seed: 71, waves: WAVES.deep, cardEvery: 4500, attackers: 2 }, init: function (F) { F.addMate('oro', { x: 46, max: 300 }); F.mem.kegN = 0; },
    update: function (F) { var m = F.mate('oro'), h = F.hero, k = F.mem.keg;
      if (!k && !F.mem.rolling && h.card >= 2300 && h.card < 2340 && ready(F, m) && inPlay(F).length >= 2) { F.mem.rolling = true; F.mem.kegN++; var a = inPlay(F), mx = a.reduce(function (s, f) { return s + f.x; }, 0) / a.length - 4, fuse = F.mem.kegN % 2 ? 1300 : 3400;
        F.mAct(m, { anim: 'attack', tick: aTick, ms: 300 }); F.say(m);
        F.shot({ x0: m.x + 8, y0: GY - 4, x1: mx, y1: GY - 4, dur: 700, arc: 6, kind: 'keg', trail: false, onHit: function () { F.mem.rolling = false; F.mem.keg = { x: mx, t0: F.now, fuse: fuse }; } }); }
      if (k && F.now - k.t0 > k.fuse) boom(F, 1, 'BOOM'); },
    afterCard: function (F) { if (F.mem.keg) F.after(120, function () { if (F.mem.keg) boom(F, 1.8, 'CHAIN BOOM!'); }); },
    behind: function (F, X) { var k = F.mem.keg; if (!k) return; var x = R(k.x), y = GY - 4, b = Math.floor(F.now / (F.now - k.t0 > k.fuse - 500 ? 60 : 140)) & 1;
      rect(X, x - 5, y - 5, 11, 10, COL.ink); rect(X, x - 4, y - 4, 9, 8, b ? '#B07A44' : '#8A5A34'); rect(X, x - 4, y - 2, 9, 1, '#4A2E1A'); rect(X, x - 4, y + 2, 9, 1, '#4A2E1A'); rect(X, x - 1, y - 1, 3, 2, COL.ink); rect(X, x, y - 1, 1, 1, '#FFD23C');
      var fl = 1 - (F.now - k.t0) / k.fuse; rect(X, x + 3, y - 5 - R(5 * fl), 1, R(5 * fl) + 1, '#C8C8D8'); rect(X, x + 2, y - 7 - R(5 * fl), 3, 2, b ? '#FFFFFF' : COL.fire); },
    when: specWhen('chain', 60, 180) });
  function boom(F, mul, word) { var k = F.mem.keg, m = F.mate('oro'); F.mem.keg = null; if (!k) return; var x = k.x, y = GY - 14;
    F.tint = { col: mul > 1 ? 'rgba(255,176,60,0.26)' : 'rgba(255,138,44,0.16)', t0: F.now, dur: 260 }; F.shk(mul > 1 ? 6 : 3, 360); F.freezeUntil = F.now + (mul > 1 ? 120 : 50);
    F.fxDraw(520, function (c, a) { var r = R((mul > 1 ? 44 : 30) * eo(a)); c.fillStyle = a < 0.3 ? '#FFF4D8' : a < 0.6 ? COL.fire : COL.orange; E.disc(c, x, y, Math.max(2, r * (1 - a * 0.5)), 1); c.fillStyle = COL.smoke; if (a > 0.4) E.ring(c, x, y, r, 2, 0.8, 1); });
    F.burst(x, y, mul > 1 ? 36 : 20, [COL.fire, COL.orange, COL.pale, COL.smokeL], mul > 1 ? 220 : 150, 700, 300, 2);
    F.word(word, x, 40, mul > 1 ? 13 : 9, mul > 1 ? GOLD : COL.orange, 1000);
    inPlay(F).forEach(function (f) { if (Math.abs(f.x - x) < (mul > 1 ? 70 : 34)) { F.mateHit(m, f, 150 * mul, { s: mul > 1 ? 3 : 2, plate: mul > 1 ? 'gold' : null, col: '#FFF4D8', shade: COL.orange }); f.kb = 6; if (!f.dead && f.tier !== 'boss' && mul > 1) f.air = { t0: F.now, until: F.now + 700, h: 16 }; } });
    F.spec(mul > 1 ? 'chain' : 'boom'); }

  /* 11 */ add({ id: 'rally', name: 'THE CREW CHEERS (RALLY)', tag: 'wild', stat: 'under 40 % HP: RALLY = +250 shield and faster swings for 6 s (once per 15 s)',
    idea: 'witnesses that matter (from the judged-top rail wave): five mates line the back; every kill makes them hop and cheer. When the captain sinks under 40 %, the cheer runs down the rail left to right, a gold ripple follows it, RALLY!: a blue shield over his bar and quick swings. The crew turns danger into a comeback.',
    cost: 'low: five idle mates with a hop, one gold strip on the rail, a shield layer',
    fight: { seed: 81, waves: WAVES.melee, dmgMul: 2.6, attackers: 3, heroStart: 520 },
    init: function (F) { ['brakka', 'sorrel', 'oro', 'wren', 'tide'].forEach(function (id, i) { F.addMate(id, { x: 8 + i * 15, max: 200 }).noBar = true; }); F.mem.rallyAt = -9e9; },
    onKill: function (F) { F.mates.forEach(function (m, i) { F.cheer(m, i * 40); }); },
    atkEvery: function (F) { return F.now < (F.mem.rallyUntil || 0) ? 360 : 600; },
    update: function (F) { var h = F.hero; if (h.hp < h.max * 0.4 && F.now - F.mem.rallyAt > 15000) { F.mem.rallyAt = F.now; F.mem.rallyUntil = F.now + 6000; F.mates.forEach(function (m, i) { F.cheer(m, i * 90); });
        F.after(450, function () { h.shield = 250; h.shieldMax = 250; bigWord(F, 'RALLY!', GOLD, 13, 50); F.tint = { col: 'rgba(255,210,60,0.14)', t0: F.now, dur: 220 }; F.burst(F.heroX(), GY - 30, 20, [GOLD, '#FFF0A8', CY], 120, 600, -80, 2); F.spec('rally'); });
        var t0 = F.now; F.fxDraw(900, function (c, a) { var x = R(lerp(0, F.heroX() + 10, a)); rect(c, x - 14, GY - 14, 14, 2, GOLD); rect(c, x - 22, GY - 14, 8, 1, '#FFF0A8'); }); } },
    behind: function (F, X, hp) { if (F.now < (F.mem.rallyUntil || 0)) { for (var i = 0; i < 5; i++) { var y = GY - ((F.now / 8 + i * 13) % 56); rect(X, hp.x - 12 + (i * 7) % 26, R(y), 1, 3, GOLD); } } },
    when: specWhen('rally', 80, 300, 2000) });

  /* 12 */ add({ id: 'tag', name: 'TAG TEAM: WREN STEPS IN', tag: 'wild', stat: 'under 45 % HP: Wren fights in his place 6 s while he recovers +40 / 0.5 s',
    idea: 'a mate who REPLACES the captain for a moment: when he is hurt he slaps hands with Wren (TAG!), steps back to the rail and gets his breath (green ticks) while full-size Wren takes the front with her staff, her own bar taking the blows; then he tags back in, fresh. Nobody presses anything.',
    cost: 'medium: a full-size mate with attack/cast/hit poses; the captain gets a resting spot; enemy blows reroute to her',
    fight: { seed: 91, waves: WAVES.melee, dmgMul: 2.4, heroStart: 560 }, init: function (F) { F.addMate('wren', { x: 30, size: 'full', max: 500, koMs: 0 }); F.mem.tagAt = -9e9; },
    heroAt: function (F) { return F.mem.tag ? 34 : null; },
    defend: function (F, ev) { if (!F.mem.tag) return; ev.out = 0; F.hitMate(F.mate('wren'), ev.raw, ev.src); },
    onKO: function (F) { tagBack(F); },
    update: function (F) { var h = F.hero, m = F.mate('wren');
      if (!F.mem.tag && h.hp < h.max * 0.45 && F.now - F.mem.tagAt > 12000 && m.state === 'up') { F.mem.tag = true; F.mem.tagAt = F.now; F.heroOff = true; F.mem.tick = 0; F.mem.wn = 0;
        F.word('TAG!', 64, GY - 64, 11, GOLD, 900); F.burst(64, GY - 40, 16, [GOLD, COL.pale], 100, 400, 0, 2); F.say(m); F.spec('tag');
        F.mAct(m, { anim: 'dash', tick: dTick, x: function (u) { return lerp(30, 96, eo(u)); }, ms: 260, front: true, done: function () { m.x = 96; } }); }
      if (F.mem.tag) { F.mem.tick += STEP; if (F.mem.tick > 500) { F.mem.tick = 0; F.healHero(40, { crew: true, s: 1 }); }
        m.cd += STEP; var t = F.target(); if (t && m.cd > 520 && ready(F, m) && m.x === 96) { m.cd = 0; F.mem.wn++; var big = F.mem.wn % 4 === 0;
          F.mAct(m, { anim: big ? 'cast' : 'attack', tick: aTick, ms: big ? 420 : 300 }); F.after(140, function () { if (t.dead) return; F.mateHit(m, t, big ? F.r(150, 190) : F.r(45, 70), { s: big ? 3 : 2, plate: big ? '#4A2A6A' : null }); t.kb = big ? 6 : 3; if (big) F.burst(t.x - 6, t.y - t.top * 0.5, 14, ['#C99AE8', '#FFFFFF'], 120, 400); }); }
        if (F.now - F.mem.tagAt > 6000) tagBack(F); } },
    heroDraw: function (F, X, hp) { if (F.mem.tag) { E.fig(X, E.hero, { anim: 'crouch', tick: 1, x: 34, y: GY, trail: E.TRAIL }); if (Math.floor(F.now / 200) & 1) rect(X, 30 + (F.now / 50 % 10), GY - 40, 1, 3, GRN); return; } E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL }); },
    when: specWhen('tag', 600, 900, 2000) });
  function tagBack(F) { if (!F.mem.tag) return; var m = F.mate('wren'); F.mem.tag = false; F.heroOff = false; F.word('TAG BACK', 64, GY - 64, 8, GOLD, 800); F.burst(64, GY - 40, 10, [GOLD, COL.pale], 80, 300, 0, 1);
    if (m.state === 'up') F.mAct(m, { anim: 'dash', tick: dTick, x: function (u) { return lerp(96, 30, eo(u)); }, ms: 300, flip: true, done: function () { m.x = 30; } }); else m.x = 96;
    F.after(6500, function () { if (m.state !== 'up' || m.x !== 30) { m.x = 30; } }); }

  /* 13 */ add({ id: 'hands', name: 'ALL HANDS!', tag: 'wild', stat: 'a crew meter fills with every hit and kill; full = the whole crew charges through the line',
    idea: 'a crew ultimate with no button: a rope meter under the plate fills as the captain fights; when full, four mates leap off the rail and charge across the deck one behind the other, each hitting every enemy they pass; the hits land as ONE counting number per enemy, gold tint, ALL HANDS!',
    cost: 'medium: four mates running a path, a pass-through hit check, one meter on the plate',
    fight: { seed: 101, waves: WAVES.horde }, init: function (F) { ['brakka', 'oro', 'quill', 'wren'].forEach(function (id, i) { F.addMate(id, { x: 14 + i * 16 }); }); F.mem.meter = 0; },
    onBasic: function (F) { if (!F.mem.charging) F.mem.meter = Math.min(100, F.mem.meter + 4); },
    onKill: function (F, f, kind, by) { if (!by && !F.mem.charging) F.mem.meter = Math.min(100, F.mem.meter + 8); },
    update: function (F) {
      if (F.mem.meter >= 100 && !F.mem.charging && inPlay(F).length >= 2) { F.mem.charging = true; F.mem.meter = 0; bigWord(F, 'ALL HANDS!', GOLD, 13, 46); F.tint = { col: 'rgba(255,210,60,0.16)', t0: F.now, dur: 300 }; F.spec('hands');
        F.mates.forEach(function (m, i) { m.passed = {}; F.after(i * 140, function () { var x0 = m.hx; F.mAct(m, { anim: 'dash', tick: dTick, x: function (u) { return lerp(x0, W + 16, u); }, y: function (u) { return GY - 2 - 4 * Math.abs(Math.sin(u * 12)); }, ms: 900, front: true, charge: true,
          done: function () { F.mAct(m, { anim: 'walkin', tick: dTick, x: function (u) { return lerp(-16, x0, u); }, y: m.hy, ms: 600, done: function () { if (i === 3) F.mem.charging = false; } }); } }); }); }); }
      F.mates.forEach(function (m) { if (!m.act || !m.act.charge) return; var p = F.matePose(m); inPlay(F).forEach(function (f) { if (m.passed[f.uid] || Math.abs(p.x - (f.x - 4)) > 6) return; m.passed[f.uid] = 1; F.mateHit(m, f, F.r(70, 100), { merge: 'hands', col: '#FFF4D8', shade: GOLD, s: 3, plate: 'gold' }); f.kb = 6; F.burst(f.x - 6, f.y - f.top * 0.5, 6, [GOLD, COL.pale, m.col], 100, 300); }); }); },
    over: function (F, X) { var y = 40, w = 60, x0 = 18, f = F.mem.meter / 100, full = f >= 1 || F.mem.charging; rect(X, 2, y - 3, 94, 8, 'rgba(10,8,24,0.78)'); rect(X, x0 - 1, y - 1, w + 2, 4, COL.ink); rect(X, x0, y, w, 2, '#3A2A1A'); rect(X, x0, y, R(w * f), 2, full && (Math.floor(F.now / 90) & 1) ? '#FFFFFF' : GOLD);
      for (var k = 0; k < w; k += 4) rect(X, x0 + k, y + 2, 2, 1, '#8A5A34'); rect(X, 6, y - 2, 2, 6, '#E8E8F0'); rect(X, 4, y, 6, 1, '#8A5A34'); rect(X, 10, y - 2, 2, 6, '#E8E8F0'); rect(X, 8, y, 6, 1, '#8A5A34'); },
    when: specWhen('hands', 520, 700) });

  /* 14 */ add({ id: 'rope', name: "BRAKKA'S ROPE (HOLD THE BIG ONE)", tag: 'wild', stat: 'an elite is roped for 5 s: it cannot attack and takes +50 %',
    idea: 'crowd control by a mate: when an elite walks in, Brakka throws a rope round it and hauls; the elite is tied (HELD!), struggles, cannot swing, and every hit on it does +50 %. Its struggles drain Brakka\'s bar; at zero or after 5 s it BREAKS FREE and he tumbles back.',
    cost: 'medium: a rope line + two loops, a held pose (the hit pose shaking), a tug-of-war bar',
    fight: { seed: 111, waves: WAVES.heavy, dmgMul: 1.3, hx: 84 }, init: function (F) { F.addMate('brakka', { x: 40, size: 'full', max: 420, koMs: 5000 }); },
    update: function (F) { var m = F.mate('brakka'), g = F.mem.grab;
      if (!g && ready(F, m) && F.now - (F.mem.gT || -9e9) > 3000) { var e = inPlay(F).filter(function (f) { return f.tier === 'elite' && f.state === 'idle'; })[0];
        if (e) { F.mem.grab = g = { f: e, t0: F.now, tug: 0 }; F.say(m); F.mAct(m, { anim: 'cast', tick: aTick, ms: 380 }); F.after(380, function () { if (e.dead || F.mem.grab !== g) return; e.held = true; g.on = true; g.onT = F.now; F.word('HELD!', e.x - 6, e.y - e.top - 28, 10, '#FF9A6A', 900); F.shk(2, 140); F.spec('held'); }); } }
      if (g && g.on) { var e2 = g.f; g.tug += STEP; if (g.tug > 700) { g.tug = 0; F.hitMate(m, F.r(30, 45), e2); }
        if (e2.dead || m.state !== 'up' || F.now - g.onT > 5000) { e2.held = false; F.mem.grab = null; F.mem.gT = F.now; if (!e2.dead) { F.word('BROKE FREE', e2.x - 6, e2.y - e2.top - 28, 7, '#C8D2E8', 800); if (m.state === 'up') F.mAct(m, { anim: 'tumble', tick: dTick, x: function (u) { return lerp(m.hx + 6, m.hx, u); }, ms: 400 }); } } } },
    basicMul: function (F, t, d) { return t.held ? d * 1.5 : d; }, cardMul: function (F, t, d) { return t.held ? d * 1.5 : d; },
    mid: function (F, X) { var g = F.mem.grab, m = F.mate('brakka'); if (!g || !g.on || g.f.dead) return; var e = g.f, p = F.matePose(m), ex = e.x - 4, ey = e.y - e.top * 0.5, bx = p.x + 10, by = GY - 30, sag = 6 + 3 * Math.sin(F.now / 90);
      for (var i = 0; i <= 40; i++) { var u = i / 40, rx = lerp(bx, ex, u), ry = lerp(by, ey, u) + sag * Math.sin(Math.PI * u) * 0.5; rect(X, rx - 1, ry - 1, 3, 4, COL.ink); } for (i = 0; i <= 40; i++) { u = i / 40; rx = lerp(bx, ex, u); ry = lerp(by, ey, u) + sag * Math.sin(Math.PI * u) * 0.5; rect(X, rx, ry, 1, 2, (i & 2) ? '#C9A87C' : '#8C6B4A'); }
      [ey - 4, ey + 4].forEach(function (yy, k) { rect(X, ex - 11 + k, yy - 1, 22 - 2 * k, 4, COL.ink); rect(X, ex - 10 + k, yy, 20 - 2 * k, 2, '#C9A87C'); for (var q = 0; q < 20 - 2 * k; q += 3) rect(X, ex - 10 + k + q, yy + 1, 1, 1, '#8C6B4A'); }); },
    heroDraw: null,
    when: specWhen('held', 250, 450, 2000) });

  /* 15 */ add({ id: 'anchor', name: 'ANCHOR STOPS THE SLAM', tag: 'wild', stat: 'every other boss slam: Brakka throws the anchor = INTERRUPTED + 2 s BREAK (hits x2)',
    idea: 'a mate who reads the boss: when Brasswick raises his arms for the big slam (red mark under the captain), Brakka hurls the ship\'s anchor on its chain; it rings off the boss: INTERRUPTED!, the slam never comes and the boss reels for 2 s (BREAK: hits do double). Every other slam he is too slow, so you also see what he saved you from.',
    cost: 'medium: anchor + chain sprite, a cancel of the boss tell, a stagger window',
    fight: { seed: 121, waves: WAVES.boss, bigEvery: 5000, dmgMul: 1.0 }, init: function (F) { F.addMate('brakka', { x: 44, size: 'full', max: 500 }); F.mem.tells = 0; F.mem.stop = 0; },
    onTell: function (F, b) { F.mem.tells++; if (F.mem.tells % 2 === 0) return; var m = F.mate('brakka'); if (m.state !== 'up') return;
      F.after(350, function () { if (b.dead || b.state !== 'big') return; F.say(m); F.mAct(m, { anim: 'cast', tick: aTick, ms: 420 }); var hp = hand(F, m);
        F.shot({ x0: hp.x, y0: hp.y - 6, tg: b, dur: 460, arc: 30, kind: 'anchor', trail: false, onHit: function () { if (b.dead) return; b.state = 'idle'; b.bigT = 0; b.stagUntil = F.now + 2000; F.mem.breakUntil = F.now + 2000; F.mem.stop++;
          F.freezeUntil = F.now + 140; F.shk(5, 300); F.tint = { col: 'rgba(255,210,60,0.18)', t0: F.now, dur: 220 }; F.mateHit(m, b, 200, { s: 3 }); bigWord(F, 'INTERRUPTED!', GOLD, 12, 46); F.word('BREAK', b.x - 6, b.y - b.top * 0.9, 9, '#FF9A6A', 1600);
          F.burst(b.x - 10, b.y - b.top * 0.7, 20, [COL.pale, GOLD, '#C8C8D8'], 160, 500, 200, 2); F.spec('interrupt'); } }); }); },
    basicMul: function (F, t, d) { return F.now < (F.mem.breakUntil || 0) ? d * 2 : d; }, cardMul: function (F, t, d) { return F.now < (F.mem.breakUntil || 0) ? d * 2 : d; },
    tally: function (F) { return ['STOPPED ' + F.mem.stop, GOLD]; },
    when: specWhen('interrupt', 60, 200) });

  /* 16 */ add({ id: 'rank', name: 'CREW RANKS UP MID-FIGHT', tag: 'wild', stat: 'each mate KILL = a star; 3 stars = RANK UP: bigger, harder shots',
    idea: 'progress inside the fight: three mates snipe the weakest enemy; every kill they steal puts a gold star over their head; the third star bursts into RANK UP (gold column, chevron on the bar) and from then on that mate fires twice, then fire shots. You watch your crew get stronger in one run.',
    cost: 'medium: stars and chevrons on the mate bar, a gold column, shot upgrades per rank',
    fight: { seed: 131, waves: WAVES.horde }, init: function (F) { F.addMate('oro', { x: 22, cd: 0 }); F.addMate('quill', { x: 42, cd: 700 }); F.addMate('wren', { x: 62, cd: 1400 }); },
    update: function (F) { var ks = ['ball', 'knife', 'dart']; F.mates.forEach(function (m, i) { roleAssist(F, m, { every: m.lvl >= 1 ? 1500 : 2100, pick: 'low', kind: ks[i], fire: m.lvl >= 2, dmg: function (mm) { return F.r(28, 38) * (1 + mm.lvl * 0.7); }, s: m.lvl >= 2 ? 3 : 2, plate: m.lvl >= 2 ? COL.redD : null }); }); },
    onKill: function (F, f, kind, by) { if (!by) return; by.stars++; var p = F.matePose(by); F.word('+', p.x, p.y - K.mateTop(by) - 12, 6, GOLD, 500);
      if (by.stars >= 3 && by.lvl < 3) { by.stars = 0; by.lvl++; F.word('RANK UP', p.x + 4, p.y - K.mateTop(by) - 18, 8, GOLD, 1100); F.say(by, by.name + ' ' + ['', 'II', 'III', 'IV'][by.lvl], { dy: 12 }); F.burst(p.x, p.y - 20, 20, [GOLD, '#FFF0A8', COL.pale], 100, 600, -100, 2); var mx = p.x; F.fxDraw(600, function (c, a) { var w = R(10 * (1 - a)) + 2; rect(c, mx - w / 2, 0, w, GY, a < 0.3 ? '#FFF0A8' : GOLD); }); F.spec('rank'); } },
    front: function (F, X) { F.mates.forEach(function (m) { var p = F.matePose(m), y = R(p.y - K.mateTop(m) - 9); for (var i = 0; i < m.stars; i++) star(X, p.x - 4 + i * 5, y, 1, GOLD); }); },
    when: specWhen('rank', 120, 320) });

  /* 17 */ add({ id: 'flank', name: 'PIM FLANKS THEM', tag: 'wild', stat: 'PIM lands behind the enemy line: the back two turn round; turned enemies take x2 (BACKSTAB)',
    idea: 'position as a mate\'s job: each wave Pim sails over everyone on his kite and drops BEHIND the enemies; the two at the back turn to fight him (they leave the captain alone) and their backs are open: every hit on a turned enemy is BACKSTAB x2. When his bar runs low the kite lifts him home (ESCAPE).',
    cost: 'medium: enemies need a turned pose (flip) and a second target; kite flight path',
    fight: { seed: 141, waves: WAVES.deep, dmgMul: 1.3, attackers: 2, x1: 210 }, init: function (F) { var m = F.addMate('pim', { x: 30, max: 220 }); F.mem.flank = false; },
    onWave: function (F) { var m = F.mate('pim'); F.after(1300, function () { if (m.state !== 'up' || F.mem.flank || m.hp < m.max * 0.5) return; F.say(m);
      F.mAct(m, { anim: 'jump', tick: 1, x: function (u) { return lerp(30, 238, eo(u)); }, y: function (u) { return lerp(GY - 4, GY, u) - 70 * Math.sin(Math.PI * u); }, ms: 1100, front: true, kite: true, done: function () { m.x = 238; m.y = GY; m.flip = true; m.front = true; F.mem.flank = true;
        var a = inPlay(F).filter(function (f) { return f.tier !== 'boss'; }).sort(function (p, q) { return q.x - p.x; }).slice(0, 2); a.forEach(function (f) { f.turned = true; F.word('!', f.x - 6, f.y - f.top - 20, 9, '#FF8070', 500); }); F.spec('flank'); } }); }); },
    foeTarget: function (F, f) { var m = F.mate('pim'); return f.turned && m.state === 'up' && F.mem.flank ? m : null; },
    update: function (F) { var m = F.mate('pim');
      if (F.mem.flank && m.state === 'up') { m.cd += STEP; var t = inPlay(F).filter(function (f) { return f.turned; })[0]; if (t && m.cd > 900 && ready(F, m)) { m.cd = 0; F.mAct(m, { anim: 'attack', tick: aTick, ms: 300 }); F.after(120, function () { if (!t.dead) F.mateHit(m, t, F.r(22, 32)); }); }
        if (m.hp < m.max * 0.35 || !inPlay(F).filter(function (f) { return f.turned; }).length) escape(F, m); }
      if (!F.mem.flank && m.state === 'up' && m.hp < m.max) m.hp = Math.min(m.max, m.hp + 0.25); },
    onKO: function (F, m) { F.foes.forEach(function (f) { f.turned = false; }); F.mem.flank = false; F.after(5600, function () { m.x = 30; m.y = GY - 4; m.flip = false; m.front = false; }); },
    basicMul: function (F, t, d) { if (!t.turned) return d; backstab(F, t); return d * 2; }, cardMul: function (F, t, d) { if (!t.turned) return d; backstab(F, t); return d * 2; },
    back: function (F, X) { var m = F.mate('pim'); if (m.state === 'ko') return; var p = F.matePose(m), x = R(p.x + 4), y = R(p.y - 44), fold = !(m.act && m.act.kite);
      X.fillStyle = '#C8C8D8'; E.pline(X, x, y + 8, p.x, p.y - 18, 1); var s = fold ? 3 : 6; for (var i = 0; i < s; i++) { rect(X, x - i, y + i - s, 2 * i + 1, 1, '#5FC8FF'); rect(X, x - (s - 1 - i), y + i + 1, 2 * (s - 1 - i) + 1, 1, '#2A6FB0'); } },
    when: specWhen('flank', 700, 1100, 2000) });
  function backstab(F, t) { if (F.now - (t.bsT || -9e9) < 700) return; t.bsT = F.now; F.word('BACKSTAB', t.x - 6, Math.max(22, t.y - t.top - 30), 7, '#FF8070', 700); }
  function escape(F, m) { F.mem.flank = false; m.front = false; F.foes.forEach(function (f) { f.turned = false; }); F.word('ESCAPE', m.x, GY - 60, 7, '#8AD8FF', 700); var x0 = m.x;
    F.mAct(m, { anim: 'jump', tick: 1, x: function (u) { return lerp(x0, 30, eo(u)); }, y: function (u) { return lerp(GY, GY - 4, u) - 70 * Math.sin(Math.PI * u); }, ms: 1100, front: true, kite: true, flip: true, done: function () { m.x = 30; m.y = GY - 4; m.flip = false; } }); }

  /* 18 */ add({ id: 'whole', name: 'THE WHOLE CREW (COMBINED)', tag: 'safe', stat: 'four roles at once: wall Brakka, cannon Oro, medic Hale, finisher Quill',
    idea: 'the combine test: the four jobs that read best alone run together on harder waves (x1.8 damage): Brakka takes the swords in front, Oro shells the front enemy, Hale heals under 60 %, Quill takes every low kill. Does it read, or is it noise? The plate shows how much of the work the crew did.',
    cost: 'the sum of items 1-4; four mates on screen (Roblox: about 10 animated figures is the limit, this is 4 + captain + up to 4 enemies)',
    fight: { seed: 151, waves: WAVES.mix, dmgMul: 2.6, hx: 74, x0: 162 },
    init: function (F) { F.addMate('brakka', { x: 122, size: 'full', max: 600, koMs: 6000 }); F.addMate('oro', { x: 18, cd: 1200 }); F.addMate('hale', { x: 38, cd: 1500 }); F.addMate('quill', { x: 58, cd: 800 }); },
    foeTarget: function (F, f) { return wallTarget(F, f, 'brakka'); },
    update: function (F) { roleWall(F, F.mate('brakka'), { every: 1500 }); roleCannon(F, F.mate('oro'), { every: 3200, dmg: [80, 110], word: false }); roleMedic(F, F.mate('hale'), { cd: 5000, below: 0.6 }); roleFinisher(F, F.mate('quill'), { cd: 1800, thr: 0.3, spec: 'mate_finish' }); },
    tally: function (F) { var all = F.crewDmg + F.log.filter(function (l) { return l.e === 'hit'; }).reduce(function (s, l) { return s + l.v; }, 0) - F.crewDmg; return ['CREW ' + R(100 * F.crewDmg / Math.max(1, all)) + '%', COL.orange]; },
    when: specWhen('mate_finish', 40, 160, 4000) });

  window.P12ITEMS = { list: L, WAVES: WAVES, roles: { roleCannon: roleCannon, roleFinisher: roleFinisher, roleMedic: roleMedic, roleWall: roleWall, roleAssist: roleAssist, wallTarget: wallTarget } };
})();
