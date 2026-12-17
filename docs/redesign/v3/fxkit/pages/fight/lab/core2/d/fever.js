/* CORE2 variant D "FEVER" (brief 062 + addendum, owner entry 93). One live fight on a deck; card skills are the swarm clips
   (dojo engine, played through DJ.seek into a hidden canvas and zoomed in from the live camera). THE IDEA: every kill fills a
   meter under the plate; full = 6 s of FEVER (gold world, double attack speed, enemies pour in and die in one hit, coins everywhere).
   Everything else is kept plain. Knobs: KN. Robots: window.CORE2. Nothing outside this folder is edited. */
(function () {
  'use strict';
  var KN = {
    heroHp: 1000, heroDmg: [62, 88], crit: 0.12, atkMs: 560, feverAtkMs: 250, reach: 62,
    foes: { fodder: { hp: 80, ids: ['m1_powder', 'm1_grunt'] }, normal: { hp: 230, ids: ['m1_brawler', 'm1_kelp', 'm1_tin'] }, elite: { hp: 520, ids: ['m1_quarter'] } },
    waves: [['fodder', 'normal', 'fodder'], ['normal', 'fodder', 'normal'], ['normal', 'fodder', 'normal', 'fodder'], ['elite', 'fodder', 'normal']],
    foeSpeed: 140, foeAtkEvery: 2500, foeWind: 650, foeDmg: [52, 70], waveRegen: 0.2, secondWind: 0.15, finishAt: 0.35,
    cards: [
      { type: 'WEAPON', key: 's1/keelS', word: 'KEEL', col: '#FFD23C', ms: 10000, split: 600, icon: 'blade', bossShape: 'crescent' },
      { type: 'STYLE', key: 's2/smokefan_s', word: 'SMOKE', col: '#C8C0D8', ms: 12000, split: 820, icon: 'fan', bossShape: 'smoke' },
      { type: 'FRUIT', key: 's1/moonwellS', word: 'MOON', col: '#5FD4FF', ms: 13000, split: 0, icon: 'moon', bossShape: 'moon' },
      { type: 'ULT', key: 's2/skyfire_s', word: 'SKYFIRE', col: '#FF6FA8', ms: 21000, split: 0, icon: 'fire', bossShape: 'burst' }],
    startCharge: [0.76, 0.3, 0.25, 0.0], autoDelay: 1500, cardFront: 0.45, cardSplash: 0.22, finisherCoins: 14,
    newSkills: [{ slot: 1, type: 'STYLE', key: 's3/quakeS', word: 'QUAKE', col: '#E8A870', ms: 12000, split: 680, icon: 'quake', bossShape: 'smoke' },
      { slot: 2, type: 'FRUIT', key: 's3/lighthouseS', word: 'LIGHT', col: '#FFF0A0', ms: 13000, split: 780, icon: 'light', bossShape: 'beam' }],
    fever: { need: [7, 14, 18, 20], dur: 6000, spawnMs: 210, speed: 175, coins: 6 },
    boss: { hp: 3800, every: 4600, tell: 1500, dmg: 0.34, x: 122, shotDmg: [70, 95], minionMs: 2600 },
    coinVal: 1, sizes: [2, 3, 4], seaPal: ['deck', 'ember', 'tide', 'bloom']
  };
  var VW = 1280, VH = 720, AXF = 0.30, AYF = 0.78;
  var view = document.getElementById('view'), V = view.getContext('2d'), lab = document.getElementById('lab');
  var wc = document.createElement('canvas'), W = wc.getContext('2d');
  var P, hero, B, T0 = performance.now(), DJ = window.DJ, COL;
  var S = null;
  function now() { return performance.now(); }
  function tsec() { return Math.round((now()) / 10) / 100; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function R(v) { return Math.round(v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function log(e, v) { S.log.push({ t: tsec(), e: e, v: v, g: Math.round(S.T / 10) / 100 }); }

  /* ---------------------------------------------------------------- state */
  function fresh() {
    return { T: 0, log: [], auto: true, speed: 1, sizeI: 1, s: 3, sea: 1, wave: 1, waveQ: [], waveSpawned: 0, waveGap: 0, coins: 0, coinShown: 0, bump: 0,
      hero: { hp: KN.heroHp, max: KN.heroHp, anim: 'attack', a0: -300, adur: 560, atk: 260, hitAt: 0, flash: 0, sw: -9999 },
      foes: [], fx: [], nums: [], coinsF: [], shots: [], words: [],
      cards: KN.cards.map(function (c, i) { var o = {}; for (var k in c) o[k] = c[k]; o.charge = KN.startCharge[i]; o.fullAt = -1; o.fired = 0; o.wob = -9999; o.newAt = -9999; o.queued = false; return o; }),
      fever: { kills: 0, needI: 0, on: false, t0: 0, spawn: 0, count: 0, ready: false }, clip: null, moment: null, boss: null, reward: null, pal: 'deck', youT: 0, handShown: false, tapHint: 0, sizeT: -9999 };
  }

  /* ---------------------------------------------------------------- foes */
  var FID = 0;
  function mkFoe(kind, x, o) {
    var d = KN.foes[kind], id = pick(d.ids); o = o || {};
    var f = { n: FID++, kind: kind, id: id, h: DJ.foeH(id), hp: o.hp || d.hp, max: d.hp, x: x, y: 0, state: 'walk', st: 0, atk: rnd(450, 1000) + (o.late || 0), dead: false, fly: null, pour: !!o.pour, wave: !o.pour, flash: 0, low: false, sp: o.pour ? KN.fever.speed : KN.foeSpeed };
    S.foes.push(f); return f;
  }
  function alive() { return S.foes.filter(function (f) { return !f.dead; }); }
  function front() { var a = alive(), b = null; a.forEach(function (f) { if (!b || f.x < b.x) b = f; }); return b; }
  function damageFoe(f, dmg, o) {
    o = o || {}; if (f.dead) return;
    f.hp -= dmg; f.flash = S.T; if (f.state !== 'wind' && f.state !== 'atk') { f.state = 'hit'; f.st = 0; }
    addNum(f.x, -40 - rnd(0, 8), String(Math.round(dmg)), o.crit ? '#FF6A3C' : (o.col || '#FFF4D8'), o.size || (o.crit ? 58 : 42));
    S.fx.push({ type: 'spark', x: f.x - 6, y: -30, t0: S.T, col: o.sparkCol || '#FFF4D8' });
    log('hit', Math.round(dmg));
    if (f.hp <= 0) killFoe(f, o); else if (f.hp <= f.max * KN.finishAt && !f.low) { f.low = true; }
  }
  function killFoe(f, o) {
    o = o || {}; f.dead = true; f.hp = 0;
    if (!o.inClip) f.fly = { t0: S.T, x0: f.x, vx: rnd(150, 230) * (S.fever.on ? 1.3 : 1), vy: -rnd(170, 240), spin: rnd(-12, -6) };
    else f.gone = true;
    var n = o.coins || (S.fever.on ? KN.fever.coins : 3);
    coinBurst(f.x, -24, n);
    log('kill', f.id);
    if (!S.fever.on && !S.boss) { S.fever.kills++; }
  }

  /* ---------------------------------------------------------------- coins (display space) */
  function w2d(x, y) { var a = anchor(); return { x: a.x + x * S.s, y: a.y + y * S.s }; }
  function anchor() { return { x: R(VW * AXF), y: R(VH * AYF) }; }
  function coinBurst(x, y, n) { var p = w2d(x, y); for (var i = 0; i < n; i++) S.coinsF.push({ x: p.x, y: p.y, vx: rnd(-260, 260), vy: -rnd(260, 520), t0: S.T + i * 25, home: 380 + rnd(0, 200), val: KN.coinVal }); }
  function coinLogic(dt) {
    var tx = 1180, ty = 40;
    S.coinsF = S.coinsF.filter(function (c) {
      var a = S.T - c.t0; if (a < 0) return true;
      if (a < c.home) { c.x += c.vx * dt / 1000; c.y += c.vy * dt / 1000; c.vy += 1500 * dt / 1000; c.hx = c.x; c.hy = c.y; return true; }
      var u = (a - c.home) / 420; if (u >= 1) { S.coins += c.val; S.bump = S.T; return false; }
      c.x = lerp(c.hx, tx, eo(u)); c.y = lerp(c.hy, ty, u * u); return true;
    });
    if (S.coinShown < S.coins) S.coinShown = Math.min(S.coins, S.coinShown + Math.max(1, Math.ceil((S.coins - S.coinShown) * 0.2)));
  }
  function addNum(x, y, s, col, size, o) { var p = w2d(x, y), k = S.nums.filter(function (n) { return Math.abs(n.x0 - p.x) < 90 && S.T - n.t0 < 420; }).length; S.nums.push({ x0: p.x, x: p.x + 28 + (k % 2) * 40, y: p.y + 20 - k * 46, s: s, col: col, size: size, t0: S.T, life: (o && o.life) || 750 }); }
  function word(s, col, size, dur, y) { S.words.push({ s: s, col: col, size: size, t0: S.T, dur: dur || 1000, y: y || 300 }); }

  /* ---------------------------------------------------------------- hero */
  function heroAnim(an, dur) { var h = S.hero; h.anim = an; h.a0 = S.T; h.adur = dur; }
  function hurtHero(dmg, big) {
    var h = S.hero; h.hp -= dmg; h.flash = S.T; heroAnim('stagger', big ? 450 : 260);
    addNum(-2, -62, '-' + Math.round(dmg), '#FF4A3C', big ? 64 : 46); log('hurt', Math.round(dmg));
    if (big) shake(9, 420); else shake(3, 160);
    if (h.hp <= h.max * KN.secondWind) { h.hp = h.max; h.sw = S.T; word('SECOND WIND', '#9CFF8A', 74, 1300, 250); log('special', 'second_wind'); }
  }
  var SH = { amp: 0, t0: 0, dur: 1 };
  function shake(a, d) { if (a >= SH.amp * (1 - (S.T - SH.t0) / SH.dur)) { SH.amp = a; SH.t0 = S.T; SH.dur = d; } }
  function heroLogic(dt) {
    var h = S.hero, fev = S.fever.on, period = fev ? KN.feverAtkMs : KN.atkMs;
    if (S.T - h.a0 < h.adur && (h.anim === 'stagger' || h.anim === 'cast')) return;
    h.atk -= dt;
    if (h.atk > 0) return;
    var ff = front();
    if (S.boss && S.boss.phase !== 'dead' && S.boss.phase !== 'enter' && !(ff && ff.x <= KN.reach)) {
      h.atk = period; heroAnim(fev ? pick(['flurry_a', 'flurry_b', 'flurry_c']) : 'attack', period * 0.95);
      S.shots.push({ t0: S.T + period * 0.35, dmg: rnd(KN.boss.shotDmg[0], KN.boss.shotDmg[1]) * (fev ? 1.2 : 1) }); return;
    }
    var f = front(); if (!f || f.x > KN.reach + (fev ? 14 : 0)) { if (h.anim !== 'idle' && S.T - h.a0 >= h.adur) heroAnim('idle', 1e9); h.atk = 0; return; }
    h.atk = period; heroAnim(fev ? pick(['flurry_a', 'flurry_b', 'flurry_c']) : 'attack', period * 0.95);
    h.pending = { at: S.T + period * (fev ? 0.3 : 0.42) };
  }
  function heroStrike() {
    var h = S.hero; if (!h.pending || S.T < h.pending.at) return; h.pending = null;
    var fev = S.fever.on, tg = alive().filter(function (f) { return f.x <= KN.reach + (fev ? 22 : 4); }).sort(function (a, b) { return a.x - b.x; });
    if (!tg.length) return; tg = tg.slice(0, fev ? 2 : 1);
    S.fx.push({ type: 'arc', x: tg[0].x - 10, y: -30, t0: S.T, col: fev ? '#FFD23C' : '#5FD4FF', big: fev });
    tg.forEach(function (f) { var crit = Math.random() < KN.crit, d = rnd(KN.heroDmg[0], KN.heroDmg[1]) * (crit ? 2 : 1); if (fev) d = Math.max(d, f.hp); damageFoe(f, d, { crit: crit, col: fev ? '#FFE070' : null }); });
    shake(fev ? 3 : 2, 90);
  }

  /* ---------------------------------------------------------------- foes logic */
  function foeLogic(dt) {
    var a = alive().sort(function (p, q) { return p.x - q.x; });
    a.forEach(function (f, i) {
      var tx = 46 + i * (f.pour ? 24 : 34); f.st += dt;
      if (f.x > tx + 0.5) { f.x = Math.max(tx, f.x - f.sp * dt / 1000); if (f.state === 'idle') f.state = 'walk'; }
      else if (f.state === 'walk') { f.state = 'idle'; f.st = 0; }
      if (f.state === 'hit' && f.st > 220) { f.state = 'idle'; f.st = 0; }
      if (i === 0 && !f.pour && !S.fever.on && f.x <= tx + 2 && (f.state === 'idle' || f.state === 'hit')) {
        f.atk -= dt; if (f.atk <= 0) { f.state = 'wind'; f.st = 0; }
      }
      if (f.state === 'wind' && f.st >= KN.foeWind) { f.state = 'atk'; f.st = 0; hurtHero(rnd(KN.foeDmg[0], KN.foeDmg[1]) * (f.kind === 'elite' ? 1.5 : f.kind === 'fodder' ? 0.6 : 1), false); }
      if (f.state === 'atk' && f.st >= 320) { f.state = 'idle'; f.st = 0; f.atk = KN.foeAtkEvery * rnd(0.8, 1.2); }
      if (S.fever.on && (f.state === 'wind' || f.state === 'atk')) { f.state = 'idle'; f.st = 0; }
    });
    S.foes = S.foes.filter(function (f) { return !f.dead || (f.fly && S.T - f.fly.t0 < 1300); });
  }

  /* ---------------------------------------------------------------- waves */
  function startWave(first) {
    var list = KN.waves[(S.wave - 1) % KN.waves.length].slice(); S.waveQ = list; S.waveSpawned = 0;
    if (first) {   // the page opens INSIDE a fight: foes already on the deck, the front one nearly done, one already flying
      list.forEach(function (k, i) { mkFoe(k, 46 + i * 34, { hp: i === 0 ? 40 : null }); }); S.waveSpawned = list.length;
      var g = mkFoe('fodder', 70); g.dead = true; g.fly = { t0: -350, x0: 56, vx: 200, vy: -230, spin: -9 };
    } else log('wave', S.wave);
  }
  function waveLogic(dt) {
    if (S.boss || S.reward || S.fever.on) return;
    if (S.wave % 5 === 4 && S.waveSpawned >= S.waveQ.length && !B) return;
    if (S.waveSpawned < S.waveQ.length) { S.spawnT = (S.spawnT || 0) - dt; if (S.spawnT <= 0) { var vw = VW * (1 - AXF) / S.s; mkFoe(S.waveQ[S.waveSpawned], Math.min(vw + 10, 190), { late: 400 }); S.waveSpawned++; S.spawnT = 450; } return; }
    var left = alive().length;
    if (left === 0) {
      S.waveGap += dt; if (S.waveGap < 700) return; S.waveGap = 0;
      var h = S.hero; h.hp = Math.min(h.max, h.hp + h.max * KN.waveRegen);
      S.wave++;
      if (S.wave % 5 === 0) startBoss(); else startWave(false);
    }
  }

  /* ---------------------------------------------------------------- FEVER (the idea) */
  function feverNeed() { return KN.fever.need[Math.min(S.fever.needI, KN.fever.need.length - 1)]; }
  function feverLogic(dt) {
    var F = S.fever;
    if (!F.on) {
      if (F.kills >= feverNeed()) { F.kills = feverNeed(); F.ready = true; }
      if (F.ready && !S.boss && !S.reward && !S.clip && !S.moment) startFever();
      return;
    }
    var a = S.T - F.t0;
    if (a < KN.fever.dur - 500) { F.spawn -= dt; if (F.spawn <= 0) { F.spawn = KN.fever.spawnMs * rnd(0.7, 1.3); var vw = VW * (1 - AXF) / S.s; mkFoe('fodder', vw + rnd(10, 40), { pour: true, hp: 60 }); } }
    if (a >= KN.fever.dur) endFever();
  }
  function startFever() {
    var F = S.fever; F.on = true; F.ready = false; F.t0 = S.T; F.spawn = 0; F.count++; F.kills = 0; F.needI++;
    S.hero.atk = 0; word('FEVER!', '#FFD23C', 130, 1100, 300); shake(8, 400); log('special', 'fever');
  }
  function endFever() {
    var F = S.fever; F.on = false;
    alive().filter(function (f) { return f.pour; }).forEach(function (f, i) { f.hp = 1; damageFoe(f, 1, { col: '#FFE070' }); });
  }

  /* ---------------------------------------------------------------- cards */
  function cardLogic(dt) {
    S.cards.forEach(function (c, i) {
      if (c.charge < 1) { c.charge = Math.min(1, c.charge + dt / c.ms); if (c.charge >= 1) c.fullAt = S.T; }
      if (c.charge >= 1 && S.auto && !S.fever.on && S.T - c.fullAt >= KN.autoDelay && canFire(c)) fire(i, false);
      else if (c.charge >= 1 && c.queued && canFire(c)) fire(i, true);
    });
  }
  function busy() { return S.clip || S.moment || S.reward || (S.boss && (S.boss.phase === 'enter' || S.boss.phase === 'dead')); }
  function canFire(c) { if (busy()) return false; if (S.boss) return true; var f = front(); return !!f && f.x < 120; }
  function fire(i, byTap) {
    var c = S.cards[i]; c.charge = 0; c.fired++; c.queued = false; log('card', c.word);
    if (S.boss) { bossMoment(c); return; }
    var f = front(), fin = f.hp <= f.max * KN.finishAt || !c.split;
    var info = DJ.info(c.key);
    S.clip = { key: c.key, card: c, t: 0, phase: 'in', pt: 0, end: fin ? info.real : c.split, target: f, fin: fin, finisher: f.hp <= f.max * KN.finishAt, real: info.real };
    f.x = 50; f.held = true;
  }
  function tap(i) {
    var c = S.cards[i]; if (!c) return 'none';
    if (c.charge >= 1) { if (canFire(c)) { fire(i, true); return 'fired'; } c.queued = true; c.wob = S.T; return 'queued'; }
    c.wob = S.T; return 'charging';
  }
  function clipLogic(dt) {
    var C = S.clip; if (!C) return; C.pt += dt;
    if (C.phase === 'in') { C.t += dt; if (C.pt >= 220) { C.phase = 'play'; C.pt = 0; } }
    else if (C.phase === 'play') { C.t += dt; if (C.t >= C.end) { C.t = C.end; C.phase = 'out'; C.pt = 0; } }
    else if (C.phase === 'out' && C.pt >= 220) { S.clip = null; DJ.S.clip = null; clipResult(C); }
  }
  function clipResult(C) {
    if (!C.card) { rewardLand(); return; }
    var c = C.card, f = C.target;
    S.fx.push({ type: 'tint', t0: S.T, col: c.col, dur: 260 });
    if (f && !f.dead) {
      f.held = false;
      if (C.fin) { addNum(f.x, -50, String(Math.round(f.hp)), c.col, 80); killFoe(f, { inClip: true, coins: C.finisher ? KN.finisherCoins : 5 }); if (C.finisher) { log('special', 'finisher'); word('FINISH!', c.col, 96, 900, 280); } }
      else damageFoe(f, f.max * KN.cardFront, { size: 76, col: c.col });
    }
    alive().forEach(function (o) { if (o !== f) damageFoe(o, o.max * KN.cardSplash, { col: c.col, size: 48 }); });
    S.foes = S.foes.filter(function (o) { return !o.gone; });
  }

  /* ---------------------------------------------------------------- the boss (Baron Hourglass from swarm m2, drawn into our deck) */
  function startBoss() { S.boss = { hp: KN.boss.hp * (1 + (S.sea - 1) * 0.25), max: KN.boss.hp * (1 + (S.sea - 1) * 0.25), phase: 'enter', pt: 0, next: KN.boss.every * 0.6 }; log('wave', S.wave); log('boss_in', 'BARON HOURGLASS'); word('BOSS', '#FF4A3C', 120, 1000, 260); }
  function bossLogic(dt) {
    var b = S.boss; if (!b) return; b.pt += dt;
    if (b.phase === 'enter') { if (b.pt >= 2100) { b.phase = 'fight'; b.pt = 0; } return; }
    if (b.phase === 'dead') { if (b.pt >= 1700 && !S.reward) startReward(); return; }
    S.shots = S.shots.filter(function (s) { if (S.T >= s.t0 + 150) { bossDamage(s.dmg, {}); return false; } return true; });
    if (b.phase !== 'dead') { b.minT = (b.minT === undefined ? 1500 : b.minT) - dt; if (b.minT <= 0 && alive().length < 2) { b.minT = KN.boss.minionMs; mkFoe('fodder', KN.boss.x - 20, {}); S.fx.push({ type: 'spark', x: KN.boss.x - 20, y: -20, t0: S.T, col: '#E8C078' }); } }
    if (b.phase === 'fight') { if (!S.moment) b.next -= dt; if (b.next <= 0) { b.phase = 'tell'; b.pt = 0; } }
    else if (b.phase === 'tell' && b.pt >= KN.boss.tell) { b.phase = 'blast'; b.pt = 0; hurtHero(S.hero.max * KN.boss.dmg, true); S.fx.push({ type: 'sand', t0: S.T }); }
    else if (b.phase === 'blast' && b.pt >= 600) { b.phase = 'fight'; b.pt = 0; b.next = KN.boss.every; }
  }
  function bossDamage(d, o) {
    var b = S.boss; if (!b || b.phase === 'dead' || b.phase === 'enter') return; b.hp -= d; b.flash = S.T;
    addNum(KN.boss.x - 8, -95 - rnd(0, 20), String(Math.round(d)), o.col || '#FFF4D8', o.size || 44); log('hit', Math.round(d));
    S.fx.push({ type: 'spark', x: KN.boss.x - 12, y: -80, t0: S.T, col: '#FFF4D8' });
    if (b.hp <= 0) { b.hp = 0; b.phase = 'dead'; b.pt = 0; log('boss_dead', 'BARON HOURGLASS'); word('BREAK!', '#FFE070', 120, 1300, 280); shake(10, 600); coinBurst(KN.boss.x, -60, 30); S.shots = []; alive().forEach(function (f) { f.hp = 1; damageFoe(f, 1, {}); }); }
  }
  function bossMoment(c) { S.moment = { card: c, t0: S.T, dur: 950, hit: false }; heroAnim('cast', 700); }
  function momentLogic() {
    var m = S.moment; if (!m) return; var a = S.T - m.t0;
    if (!m.hit && a >= 380) { m.hit = true; shake(10, 450); bossDamage(rnd(820, 1100) * (m.card.type === 'ULT' ? 1.5 : 1), { col: m.card.col, size: 96 }); }
    if (a >= m.dur) S.moment = null;
  }
  function startReward() { S.reward = { t0: S.T }; S.clip = { key: 'm6/sky_tear', card: null, t: 0, phase: 'in', pt: 0, end: DJ.info('m6/sky_tear').real, real: DJ.info('m6/sky_tear').real }; }
  function rewardLand() {
    var nk = KN.newSkills[(S.sea - 1) % KN.newSkills.length], slot = nk.slot, c = S.cards[slot], k;
    for (k in nk) if (k !== 'slot') c[k] = nk[k]; c.charge = 1; c.fullAt = S.T; c.newAt = S.T; c.fired = c.fired || 0;
    log('reward', nk.word); word('NEW SKILL', '#FFD23C', 90, 1400, 300);
    S.boss = null; S.reward = null; S.sea++; S.pal = KN.seaPal[(S.sea - 1) % KN.seaPal.length]; S.wave++; startWave(false);
  }

  /* ---------------------------------------------------------------- drawing: world */
  var BGC = {}, BC = document.createElement('canvas');
  function bgLive(pal, w, h, gy) {
    var key = pal + w + 'x' + h; if (BGC[key]) return BGC[key];
    var p = DJ.PAL[pal] || DJ.PAL.deck, c = document.createElement('canvas'); c.width = w; c.height = h; var b = c.getContext('2d'), i;
    var o = gy - 126;   // engine rows are measured on a 144-high stage with ground 126 and the bg drawn 12 px up
    b.fillStyle = p.sky; b.fillRect(0, 0, w, h); b.fillStyle = p.sky2; b.fillRect(0, 36 + o, w, 40); b.fillStyle = p.sky3; b.fillRect(0, 64 + o, w, 22);
    b.fillStyle = p.sea; b.fillRect(0, 86 + o, w, 20); b.fillStyle = p.seaL; for (i = 0; i < w / 8; i++) b.fillRect((i * 37) % w, 90 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = p.rail; b.fillRect(0, 100 + o, w, 6); b.fillStyle = p.post; for (i = 0; i < w; i += 22) b.fillRect(i, 92 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 92 + o, w, 2);
    b.fillStyle = p.under; b.fillRect(0, 106 + o, w, 12);
    b.fillStyle = p.deck; b.fillRect(0, 118 + o, w, h); b.fillStyle = p.deckL; b.fillRect(0, 118 + o, w, 2); b.fillStyle = p.deckD; for (i = 0; i < 40; i++) b.fillRect(0, 124 + o + i * 7, w, 1); for (i = 0; i < w / 5; i++) b.fillRect((i * 53) % w, 124 + o + (i % 8) * 7, 1, 7);
    b.fillStyle = p.star; for (i = 0; i < w / 14; i++) b.fillRect((i * 71 + 13) % w, 6 + (i * 17) % Math.max(10, 36 + o), 1, 1);
    BGC[key] = c; return c;
  }
  function shadowAt(x, w) { W.fillStyle = 'rgba(10,4,16,0.45)'; W.fillRect(R(x - w / 2) + 2, 0, w - 4, 1); W.fillRect(R(x - w / 2), 1, w, 2); W.fillRect(R(x - w / 2) + 3, 3, w - 6, 1); }
  function drawWorld() {
    var s = S.s, ww = Math.ceil(VW / s), wh = Math.ceil(VH / s); if (wc.width !== ww || wc.height !== wh) { wc.width = ww; wc.height = wh; W.imageSmoothingEnabled = false; }
    var ax = R(ww * AXF), ay = R(wh * AYF), sa = SH.amp * Math.max(0, 1 - (S.T - SH.t0) / SH.dur), ox = sa ? R(sa * ((Math.floor(S.T / 33) & 1) ? 1 : -1) / s * 1.5) : 0;
    W.setTransform(1, 0, 0, 1, 0, 0);
    W.drawImage(bgLive(S.fever.on ? 'gold' : S.pal, ww, wh, ay), 0, 0);
    if (S.clip) return;
    W.setTransform(1, 0, 0, 1, ax + ox, ay);
    // boss
    if (S.boss) drawBoss();
    // foes (back to front: far first)
    var fs = S.foes.slice().sort(function (a, b) { return b.x - a.x; });
    fs.forEach(function (f) { if (f.dead && !f.fly) return; drawFoe(f); });
    // hero
    var h = S.hero, ha = S.T - h.a0, an = h.anim, len = P.len(hero, an) || 8, tick;
    if (an === 'idle') tick = Math.floor(S.T / 100) % 8; else tick = Math.min(len - 1, Math.floor(ha / Math.max(1, h.adur) * len));
    shadowAt(0, 24);
    DJ.fig(W, hero, { anim: an, tick: tick, x: 0, y: 0, trail: S.fever.on ? '#FFD23C' : DJ.TRAIL, mode: S.T - h.flash < 120 ? 'tint:#FF4A3C:0.45' : '' });
    if (S.T - h.sw < 900) { W.fillStyle = 'rgba(156,255,138,' + (0.5 * (1 - (S.T - h.sw) / 900)).toFixed(2) + ')'; W.fillRect(-16, -62, 32, 62); }
    drawFx();
    W.setTransform(1, 0, 0, 1, 0, 0);
  }
  function drawFoe(f) {
    var an = 'idle', tick = Math.floor((S.T / 100 + f.n)) % 8, rot = 0, x = R(f.x), y = 0, mode = '';
    if (f.fly) {
      var a = (S.T - f.fly.t0) / 1000; x = R(f.fly.x0 + f.fly.vx * a); y = R(f.fly.vy * a + 520 * a * a); rot = f.fly.spin * a; an = 'tumble'; tick = Math.floor(a * 20) & 3;
      if (y > 30) return;
      W.fillStyle = 'rgba(255,244,216,0.55)'; for (var k = 1; k <= 3; k++) { var b = Math.max(0, a - k * 0.035); W.fillRect(R(f.fly.x0 + f.fly.vx * b) - 2, R(f.fly.vy * b + 520 * b * b) - 30, 4 - (k > 1 ? 1 : 0), 2); }
      DJ.fig(W, f.h, { anim: an, tick: tick, x: x, y: y, flip: true, rot: rot }); return;
    }
    if (f.state === 'walk') { an = 'walkin'; tick = Math.floor(S.T / (f.pour ? 30 : 60)) & 7; }
    if (f.state === 'wind') { an = 'windup'; tick = Math.min(3, Math.floor(f.st / KN.foeWind * 4)); x += (Math.floor(f.st / 50) & 1) ? 1 : 0; }
    if (f.state === 'atk') { an = 'attack'; tick = Math.min(9, 4 + Math.floor(f.st / 50)); x -= 6; }
    if (f.state === 'hit') { an = 'hit'; tick = f.st < 100 ? 1 : 2; x += f.st < 80 ? 3 : 1; }
    if (S.T - f.flash < 60) mode = 'tint:#FFE8C0:0.55';
    shadowAt(x, 22);
    if (f.kind === 'elite') { W.fillStyle = 'rgba(122,63,208,0.35)'; W.fillRect(x - 16, -2, 32, 4); }
    DJ.fig(W, f.h, { anim: an, tick: tick, x: x, y: 0, flip: true, mode: mode });
    if (f.state === 'wind') { var bl = Math.floor(f.st / 90) & 1; W.fillStyle = '#140C1C'; W.fillRect(x - 223, -62, 6, 13); W.fillRect(x - 223, -46, 6, 6); W.fillStyle = bl ? '#FF4A3C' : '#FFE070'; W.fillRect(x - 22, -61, 4, 11); W.fillRect(x - 22, -45, 4, 4); }
  }
  function drawBoss() {
    var b = S.boss, tb;
    if (b.phase === 'enter') tb = Math.min(2000, b.pt);
    else if (b.phase === 'fight') tb = 2250 + 200 * Math.sin(S.T / 900);
    else if (b.phase === 'tell') tb = 3500 + 660 * clamp(b.pt / KN.boss.tell, 0, 1);
    else if (b.phase === 'blast') tb = 4200;
    else tb = 6500 + Math.min(900, b.pt);
    if (b.phase === 'tell') { var p = b.pt / KN.boss.tell, on = Math.floor(b.pt / 110) & 1; W.fillStyle = 'rgba(220,30,40,' + (0.22 + 0.25 * p).toFixed(2) + ')'; W.fillRect(-34, -2, KN.boss.x - 30, 12); W.fillStyle = on ? '#FF4040' : '#FFB0A0'; W.fillRect(-34, -2, KN.boss.x - 30, 1); W.fillRect(-34, 9, KN.boss.x - 30, 1); }
    BC.width = 320; BC.height = 180; var bg2 = BC.getContext('2d'); bg2.imageSmoothingEnabled = false; B.deck(bg2, tb);   // drawn at one whole step smaller than the world (see compose)
    if (b.flash && S.T - b.flash < 50) { /* the hit lands: a spark only (no white fill) */ }
  }
  function drawFx() {
    S.fx = S.fx.filter(function (f) {
      var a = S.T - f.t0; if (a < 0) return true;
      if (f.type === 'spark') { if (a > 160) return false; var r = R(3 + a / 25); W.fillStyle = f.col; W.fillRect(R(f.x) - r, R(f.y), 2 * r + 1, 1); W.fillRect(R(f.x), R(f.y) - r, 1, 2 * r + 1); if (a < 70) W.fillRect(R(f.x) - 1, R(f.y) - 1, 3, 3); return true; }
      if (f.type === 'arc') { if (a > 140) return false; var rr = f.big ? 30 : 22, th = f.big ? 6 : 4, n = 40; W.fillStyle = f.col; for (var i = 0; i < n; i++) { var an = -1.9 + (i / n) * 2.8; if (i / n > a / 70) break; var t2 = th * Math.sin(Math.PI * i / n); W.fillRect(R(f.x + Math.cos(an) * rr), R(f.y + Math.sin(an) * rr), 2, Math.max(1, R(t2))); } return true; }
      if (f.type === 'ring') return a < 500;
      if (f.type === 'tint') return a < f.dur;
      if (f.type === 'sand') { if (a > 520) return false; var u = a / 260, x = lerp(KN.boss.x - 30, -40, Math.min(1, u)); W.fillStyle = '#E8C078'; W.fillRect(R(x), -34, R(KN.boss.x - 30 - x), 34); W.fillStyle = '#FFE8B0'; W.fillRect(R(x), -34, 4, 34); W.fillRect(R(x), -36, R(KN.boss.x - 30 - x), 2); return true; }
      return a < 1000;
    });
  }

  /* ---------------------------------------------------------------- drawing: display (camera + HUD) */
  function compose() {
    var s = S.s, a = anchor();
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false;
    V.drawImage(wc, 0, 0, wc.width * s, wc.height * s);
    if (S.boss && !S.clip) { var bs = Math.max(1, s - 1), fp = w2d(KN.boss.x, 0); V.drawImage(BC, R(fp.x - 244 * bs), R(fp.y - 160 * bs), 320 * bs, 180 * bs); }
    if (S.clip) {   // the clip: zoom from the live camera to the clip stage (5x, hero at 460, 630)
      var C = S.clip, u = C.phase === 'in' ? eo(C.pt / 220) : C.phase === 'out' ? 1 - eo(C.pt / 220) : 1;
      DJ.seek(C.key, Math.min(C.t, C.real - 1));
      var z = lerp(s, 5, u), hx = lerp(a.x, 460, u), hy = lerp(a.y, 630, u);
      V.drawImage(lab, R(hx - 92 * z), R(hy - 126 * z), R(256 * z), R(144 * z));
    }
    // fever: the whole world in gold light
    if (S.fever.on) { var fa = S.T - S.fever.t0; V.fillStyle = 'rgba(255,196,40,' + (0.14 + 0.05 * Math.sin(S.T / 90)).toFixed(3) + ')'; V.fillRect(0, 0, VW, VH); if (fa < 160) { V.fillStyle = 'rgba(255,240,180,0.35)'; V.fillRect(0, 0, VW, VH); } }
    S.fx.forEach(function (f) { if (f.type === 'tint') { V.fillStyle = f.col; V.globalAlpha = 0.22 * (1 - (S.T - f.t0) / f.dur); V.fillRect(0, 0, VW, VH); V.globalAlpha = 1; } });
    if (S.moment) drawMoment();
    if (!S.clip) { drawBars(); drawYou(); }
    drawNums(); drawCoins(); drawHud(); drawWords();
  }
  function txt(s, x, y, size, col, align, stroke) {
    V.font = size + "px 'Jersey 25', monospace"; V.textAlign = align || 'center'; V.textBaseline = 'middle'; V.lineJoin = 'round';
    V.lineWidth = Math.max(5, size / 6); V.strokeStyle = stroke || '#140C1C'; V.strokeText(s, x, y); V.fillStyle = col; V.fillText(s, x, y);
  }
  function bar(x, y, w, h, v, col, back) { V.fillStyle = '#140C1C'; V.fillRect(x - 3, y - 3, w + 6, h + 6); V.fillStyle = back || '#3A1A22'; V.fillRect(x, y, w, h); V.fillStyle = col; V.fillRect(x, y, R(w * clamp(v, 0, 1)), h); V.fillStyle = 'rgba(255,255,255,0.25)'; V.fillRect(x, y, R(w * clamp(v, 0, 1)), Math.max(2, R(h / 4))); }
  function drawBars() {
    var s = S.s, h = S.hero, p = w2d(0, -66);
    bar(p.x - 36, p.y - 10, 72, 9, h.hp / h.max, h.hp < h.max * 0.35 ? '#FF6A3C' : '#5FE05F');
    alive().forEach(function (f) {
      if (f.held) return; var q = w2d(f.x, -64), low = f.hp <= f.max * KN.finishAt, bl = low && (Math.floor(S.T / 160) & 1);
      bar(q.x - 24, q.y - 8, 48, 7, f.hp / f.max, bl ? '#FFF4D8' : (f.kind === 'elite' ? '#B070FF' : '#E8402C'));
      if (low && !f.pour) txt('FINISH', q.x, q.y - 26, 30, bl ? '#FFE070' : '#FFF4D8');
    });
  }
  function drawYou() { var a = S.T; if (a > 2600) return; var p = w2d(0, -78), al = a > 2000 ? 1 - (a - 2000) / 600 : 1; V.globalAlpha = al; txt('YOU', p.x, p.y - 56, 40, '#FFD23C'); V.fillStyle = '#FFD23C'; for (var i = 0; i < 6; i++) V.fillRect(p.x - 6 + i, p.y - 34 + i, 12 - 2 * i, 2); V.globalAlpha = 1; }
  function drawMoment() {   // a card on the boss: ONE big shape (a third of the screen), its colour over the screen, a big number
    var m = S.moment, a = S.T - m.t0, c = m.card, bp = w2d(KN.boss.x - 10, -80), u = clamp((a - 250) / 300, 0, 1), fade = a > 750 ? 1 - (a - 750) / 200 : 1;
    V.fillStyle = c.col; V.globalAlpha = 0.18 * fade; V.fillRect(0, 0, VW, VH); V.globalAlpha = fade;
    var r = R(lerp(30, 250, eo(u))); V.fillStyle = c.col;
    if (a >= 250) {
      if (c.bossShape === 'crescent') { for (var i = 0; i < 60; i++) { var an = -1.6 + i / 60 * 3.2, th = R(40 * Math.sin(Math.PI * i / 60)); V.fillRect(R(bp.x - 60 + Math.cos(an) * r * 0.8), R(bp.y + Math.sin(an) * r), 14, th + 4); } }
      else if (c.bossShape === 'moon') { V.beginPath(); V.arc(bp.x, bp.y, r * 0.9, 0, 7); V.fill(); V.fillStyle = '#0A1430'; V.beginPath(); V.arc(bp.x + r * 0.35, bp.y - r * 0.15, r * 0.8, 0, 7); V.fill(); }
      else if (c.bossShape === 'beam') { V.fillRect(0, bp.y - R(r * 0.35), VW, R(r * 0.7)); V.fillStyle = '#FFFFFF'; V.fillRect(0, bp.y - R(r * 0.1), VW, R(r * 0.2)); }
      else { for (var k = 0; k < 14; k++) { var an2 = k / 14 * Math.PI * 2, rr = r * (k & 1 ? 0.6 : 1); V.fillRect(R(bp.x + Math.cos(an2) * rr) - 18, R(bp.y + Math.sin(an2) * rr) - 18, 36, 36); } V.beginPath(); V.arc(bp.x, bp.y, r * 0.45, 0, 7); V.fill(); }
    }
    V.globalAlpha = 1;
    if (a < 700) txt(c.word, VW / 2, 200, 90, c.col);
  }
  function drawNums() {
    S.nums = S.nums.filter(function (n) { var a = S.T - n.t0; if (a > n.life) return false; if (a < 0) return true; var sc = a < 60 ? 1.35 : 1, y = n.y - 40 * eo(a / 250); txt(n.s, R(n.x), R(y), R(n.size * sc), n.col); return true; });
  }
  function coinPx(x, y, k) { V.fillStyle = '#140C1C'; V.fillRect(x - 2 * k - 1, y - 2 * k - 1, 4 * k + 2, 4 * k + 2); V.fillStyle = '#C98A1C'; V.fillRect(x - 2 * k, y - 2 * k, 4 * k, 4 * k); V.fillStyle = '#FFD23C'; V.fillRect(x - 2 * k, y - 2 * k, 3 * k, 3 * k); V.fillStyle = '#FFF4B0'; V.fillRect(x - k, y - k, k, k); }
  function drawCoins() { S.coinsF.forEach(function (c) { if (S.T < c.t0) return; coinPx(R(c.x), R(c.y), 3); }); }
  /* layout (1280 x 720 units) */
  var L = { plate: { x: 410, y: 8, w: 460, h: 58 }, meter: { x: 440, y: 76, w: 400, h: 22 }, auto: { x: 884, y: 12, w: 150, h: 56 }, spd: { x: 1044, y: 12, w: 80, h: 56 }, size: { x: 16, y: 12, w: 110, h: 56 },
    cards: function (i) { return { x: 396 + i * 126, y: 598, w: 116, h: 112 }; }, hp: { x: 120, y: 650, w: 250, h: 26 } };
  function btn(r, label, on) { V.fillStyle = '#05070F'; V.fillRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6); V.fillStyle = on ? '#FFC440' : '#131C40'; V.fillRect(r.x, r.y, r.w, r.h); V.fillStyle = on ? '#E07A10' : '#0A1024'; V.fillRect(r.x, r.y + r.h - 5, r.w, 5); txt(label, r.x + r.w / 2, r.y + r.h / 2 - 2, 34, on ? '#3A1A02' : '#DCE6FF', 'center', on ? '#FFF0A8' : '#05070F'); }
  function drawHud() {
    var pl = L.plate; V.fillStyle = '#140C1C'; V.fillRect(pl.x - 3, pl.y - 3, pl.w + 6, pl.h + 6); V.fillStyle = '#C98A1C'; V.fillRect(pl.x - 1, pl.y - 1, pl.w + 2, pl.h + 2); V.fillStyle = '#16204A'; V.fillRect(pl.x + 2, pl.y + 2, pl.w - 4, pl.h - 4);
    var bossW = S.wave % 5 === 0, rest = 5 - (S.wave % 5);
    txt('SEA ' + S.sea + '   WAVE ' + S.wave + '   ' + (bossW ? 'BOSS!' : 'BOSS IN ' + rest), pl.x + pl.w / 2, pl.y + pl.h / 2 - 2, 40, bossW ? '#FF6A5A' : '#FFF4D8');
    // FEVER meter
    var m = L.meter, F = S.fever, v = F.on ? 1 - (S.T - F.t0) / KN.fever.dur : F.kills / feverNeed(), gl = F.on || F.ready;
    bar(m.x, m.y, m.w, m.h, v, gl ? ((Math.floor(S.T / 80) & 1) ? '#FFE070' : '#FFB020') : '#E8A020', '#2A1A30');
    if (!F.on && !F.ready) { V.fillStyle = 'rgba(20,12,28,0.6)'; for (var k = 1; k < feverNeed(); k++) V.fillRect(R(m.x + m.w * k / feverNeed()), m.y, 2, m.h); }
    txt('FEVER', m.x + m.w / 2, m.y + m.h / 2, 30, gl ? '#FFFFFF' : '#FFE8B0');
    // boss bar
    if (S.boss) { var b = S.boss; txt('BARON HOURGLASS', VW / 2, 124, 34, '#FF8A7A'); bar(390, 142, 500, 18, b.hp / b.max, '#E8402C'); }
    // coins
    var bump = S.T - S.bump < 120 ? 6 : 0; coinPx(1236, 38, 5); txt(String(S.coinShown), 1210, 38, 48 + bump, '#FFD23C', 'right');
    // buttons
    btn(L.auto, S.auto ? 'AUTO' : 'MANUAL', S.auto); btn(L.spd, S.speed + 'x', S.speed > 1); btn(L.size, 'SIZE', S.T - S.sizeT < 400);
    // captain HP (big, near the cards)
    var hp = L.hp, h = S.hero; V.fillStyle = '#140C1C'; V.fillRect(hp.x - 70, hp.y - 26, 64, 64); P.draw(V, hero, hp.x - 68, hp.y - 24, { size: 'bust', k: 2 });
    bar(hp.x, hp.y, hp.w, hp.h, h.hp / h.max, h.hp < h.max * 0.35 ? ((Math.floor(S.T / 150) & 1) ? '#FF6A3C' : '#FFB070') : '#5FE05F');
    txt(Math.max(0, Math.round(h.hp)) + '', hp.x + hp.w / 2, hp.y + hp.h / 2, 28, '#FFFFFF');
    S.cards.forEach(function (c, i) { drawCard(c, i); });
  }
  function drawCard(c, i) {
    var r = L.cards(i), full = c.charge >= 1, wob = S.T - c.wob < 300 ? R(Math.sin((S.T - c.wob) / 25) * 5) : 0, x = r.x + wob, pulse = full ? (Math.floor(S.T / 200) & 1) : 0;
    V.fillStyle = '#05070F'; V.fillRect(x - 3, r.y - 3 - (full ? 6 : 0), r.w + 6, r.h + 6); V.fillStyle = full ? c.col : '#C98A1C'; V.fillRect(x - 1, r.y - 1 - (full ? 6 : 0), r.w + 2, r.h + 2);
    var y = r.y - (full ? 6 : 0); V.fillStyle = '#16204A'; V.fillRect(x + 2, y + 2, r.w - 4, r.h - 4);
    icon(c.icon, x + r.w / 2, y + 36, c.col);
    txt(c.word, x + r.w / 2, y + 74, 30, '#FFF4D8');
    bar(x + 10, y + r.h - 18, r.w - 20, 8, c.charge, full ? '#FFFFFF' : c.col, '#0A1024');
    if (full && (!S.auto || S.fever.on || c.queued || S.T - c.fullAt < KN.autoDelay)) { txt('TAP', x + r.w / 2, y - 22, 40, pulse ? '#FFFFFF' : '#FFD23C'); }
    if (full && !S.handShown && i === 0 && S.T < 8000) { var hb = Math.sin(S.T / 120) * 6; hand(x + r.w - 10, y + 40 + hb); }
    if (S.T - c.newAt < 3500) { txt('NEW', x + r.w - 14, y + 10, 30, '#FFD23C'); }
  }
  function hand(x, y) { var k = 4, m = ['..1..', '.121.', '.121.', '.1221', '12221', '12221', '.122.', '.111.']; for (var r = 0; r < m.length; r++) for (var q = 0; q < 5; q++) { var ch = m[r][q]; if (ch === '.') continue; V.fillStyle = ch === '1' ? '#140C1C' : '#FFE8C8'; V.fillRect(R(x + q * k), R(y + r * k), k, k); } }
  function icon(kind, cx, cy, col) {   // 16 x 16 pictures at 3x
    var k = 3, G = {
      blade: ['...............1', '..............1.', '.............1..', '............1...', '...........1....', '..........1.....', '.........1......', '........1.......', '.......1........', '..1...1.........', '...111..........', '...11...........', '..1..1..........', '.1..............', '1...............', '................'],
      fan: ['................', '.......1........', '.....11111......', '...111111111....', '..11111111111...', '.1111111111111..', '11111111111111..', '.111111111111...', '...11111111.....', '.....1111.......', '.......11.......', '.......11.......', '.......11.......', '................', '................', '................'],
      moon: ['................', '.....11111......', '...1111.........', '..111...........', '.111............', '.111............', '111.............', '111.............', '111.............', '.111............', '.111............', '..111...........', '...1111.........', '.....11111......', '................', '................'],
      fire: ['.......1........', '.......1........', '..1....1....1...', '...1...1...1....', '....1.111.1.....', '.....11111......', '1111111111111111', '.....11111......', '....1.111.1.....', '...1...1...1....', '..1....1....1...', '.......1........', '.......1........', '................', '................', '................'],
      light: ['......1111......', '.....111111.....', '......1111......', '......1..1......', '.....111111.....', '.....1....1.....', '.....1....1.....', '.....1....1.....', '....11111111....', '....1......1....', '....1......1....', '...1111111111...', '...1........1...', '..111111111111..', '................', '................'],
      quake: ['................', '................', '.......1........', '......1.1.......', '.....1...1......', '....1.....1.1...', '...1.......1.1..', '1111111111111111', '1111111.11111111', '11111.1.1.111111', '1111.11.11.11111', '111.111.111.1111', '1111111111111111', '................', '................', '................'] }[kind] || [];
    var x0 = R(cx - 8 * k), y0 = R(cy - 8 * k);
    for (var r = 0; r < G.length; r++) for (var q = 0; q < 16; q++) if (G[r][q] === '1') { V.fillStyle = '#140C1C'; V.fillRect(x0 + q * k - 2, y0 + r * k - 2, k + 4, k + 4); }
    for (r = 0; r < G.length; r++) for (q = 0; q < 16; q++) if (G[r][q] === '1') { V.fillStyle = col; V.fillRect(x0 + q * k, y0 + r * k, k, k); }
  }
  function drawWords() {
    S.words = S.words.filter(function (w) { var a = S.T - w.t0; if (a > w.dur) return false; var sc = a < 90 ? 1.5 - 0.5 * eo(a / 90) : 1; if (a > w.dur - 150 && (Math.floor(a / 50) & 1)) return true; txt(w.s, VW / 2, w.y, R(w.size * sc), w.col); return true; });
    S.fx.forEach(function (f) { if (f.type !== 'ring') return; var a = S.T - f.t0, p = w2d(0, -30), r = 40 + a * 2.4; V.strokeStyle = f.col; V.globalAlpha = 1 - a / 500; V.lineWidth = 10; V.strokeRect(R(p.x - r), R(p.y - r * 0.6), R(2 * r), R(1.2 * r)); V.globalAlpha = 1; });
  }

  /* ---------------------------------------------------------------- loop */
  var last = 0;
  function frame(t) {
    var dtr = last ? Math.min(100, t - last) : 16; last = t;
    var dt = dtr * S.speed;
    S.T += dt;
    if (S.clip) clipLogic(dt);
    else {
      heroLogic(dt); heroStrike(); foeLogic(dt); waveLogic(dt); bossLogic(dt); momentLogic(); feverLogic(dt);
      if (!S.fever.on || true) cardLogic(dt);
      if (S.boss && S.boss.phase === 'dead' && S.reward) { /* reward clip running via S.clip */ }
    }
    coinLogic(dt);
    drawWorld(); compose();
    requestAnimationFrame(frame);
  }
  function fit() { var k = Math.min(innerWidth / VW, innerHeight / VH), w = R(VW * k), h = R(VH * k); view.style.width = w + 'px'; view.style.height = h + 'px'; view.style.left = R((innerWidth - w) / 2) + 'px'; view.style.top = R((innerHeight - h) / 2) + 'px'; }
  function setSize(i) { S.sizeI = ((i % 3) + 3) % 3; S.s = KN.sizes[S.sizeI]; S.sizeT = S.T; }
  function inR(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y - 10 && p.y <= r.y + r.h; }
  view.addEventListener('pointerdown', function (e) {
    var rc = view.getBoundingClientRect(), p = { x: (e.clientX - rc.left) * VW / rc.width, y: (e.clientY - rc.top) * VH / rc.height };
    if (inR(p, L.auto)) { S.auto = !S.auto; return; } if (inR(p, L.spd)) { S.speed = S.speed > 1 ? 1 : 2; return; } if (inR(p, L.size)) { setSize(S.sizeI + 1); return; }
    for (var i = 0; i < 4; i++) if (inR(p, L.cards(i))) { S.handShown = true; tap(i); return; }
    if (inR(p, L.meter) || inR(p, L.plate)) { S.fever.wob = S.T; word(S.fever.on ? 'FEVER!' : 'KILLS FILL FEVER', '#FFD23C', 48, 900, 140); return; }
    // anywhere in the fight: the captain swings at once (never a dead tap)
    S.hero.atk = 0; S.fx.push({ type: 'spark', x: 30, y: -40, t0: S.T, col: '#FFD23C' });
  });
  addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') setSize(+e.key - 1); });
  addEventListener('resize', fit);

  window.CORE2 = { ready: false, KN: KN,
    state: function () { return { T: Math.round(S.T), sea: S.sea, wave: S.wave, coins: S.coins, heroHp: Math.round(S.hero.hp), auto: S.auto, speed: S.speed, size: S.sizeI, heroPct: Math.round(58 * S.s / VH * 1000) / 10,
      fever: { on: S.fever.on, kills: S.fever.kills, need: feverNeed(), count: S.fever.count }, clip: S.clip ? S.clip.key : null, boss: S.boss ? { hp: Math.round(S.boss.hp), phase: S.boss.phase } : null,
      cards: S.cards.map(function (c) { return { word: c.word, charge: Math.round(c.charge * 100) / 100, fired: c.fired }; }), foes: alive().map(function (f) { return { id: f.id, hp: Math.round(f.hp), max: f.max, x: Math.round(f.x), low: f.hp <= f.max * KN.finishAt, pour: f.pour }; }) }; },
    tap: function (i) { S.handShown = true; return tap(i); }, auto: function (b) { S.auto = !!b; }, speed: function (n) { S.speed = n > 1 ? 2 : 1; }, size: function (n) { setSize(n); }, log: function () { return S.log.slice(); } };

  fit();
  /* draw first: the deck and the plate are on screen before the people are loaded (brief 062 peek) */
  var preOn = true;
  (function pre() { if (!preOn) return; var s0 = 3, ww = Math.ceil(VW / s0), wh = Math.ceil(VH / s0); V.imageSmoothingEnabled = false; V.drawImage(bgLive('deck', ww, wh, R(wh * AYF)), 0, 0, ww * s0, wh * s0);
    var pl = { x: 410, y: 8, w: 460, h: 58 }; V.fillStyle = '#C98A1C'; V.fillRect(pl.x - 1, pl.y - 1, pl.w + 2, pl.h + 2); V.fillStyle = '#16204A'; V.fillRect(pl.x + 2, pl.y + 2, pl.w - 4, pl.h - 4); txt('SEA 1   WAVE 1   BOSS IN 4', VW / 2, 35, 40, '#FFF4D8'); requestAnimationFrame(pre); })();
  window.PEOPLE.ready(function () {
    if (window.M1CAST) window.M1CAST.install();
    M2.boot(function () { B = M2.get('hourglass'); });
    DJ.boot(function () { DJ.S.clip = null; });   // the sprite warm-up runs behind; the fight starts now (P and the hero are set inside boot at once)
    P = window.PEOPLE; hero = DJ.hero; COL = DJ.COL;
    S = fresh(); setSize(1); S.sizeT = -9999; startWave(true); log('wave', 1);
    preOn = false; window.CORE2.ready = true; requestAnimationFrame(frame);
  });
})();
