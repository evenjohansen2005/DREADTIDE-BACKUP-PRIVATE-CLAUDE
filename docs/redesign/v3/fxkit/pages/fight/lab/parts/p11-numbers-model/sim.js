/* P11 NUMBERS MODEL: sim.js. The fight's maths as one pure, seeded model (no DOM). Runs in the browser (window.NM) and in node (require).
   ONE stepper drives both the Monte Carlo (100s of runs, dt 0.05 s) and the live preview on the page (dt = frame time), so what you see IS the numbers.

   NM.BASE                    the brainstorm-31 starting numbers as a config (every number a knob)
   NM.merge(base, patch)      deep copy + patch (patches are small objects shaped like the config)
   NM.Fight(cfg, seed, opt)   a stepper: .step(dt), .t, .hero, .foes (present), .wave, .phase, .ev (events since the last drain; .drain())
                              opt = { from: first wave, to: last wave, hp: starting HP fraction }
   NM.run(cfg, seed, opt)     one whole run -> stats
   NM.monte(cfg, n, seed)     n runs -> aggregate { ttk, waveEnd, bossEnd, deaths, perWave, finish, procs, gaps, verdict }
   NM.verdict(agg, cfg)       CALM / TENSE / BRUTAL (good) or BORING / SLOW / CRUEL (bad) with the reasons, from the rules in NOTES.md
   NM.measure(log)            reads a fight page's CORE2.log() ({t,e,v}) into the same numbers (kills/10 s, longest dull gap, hurt per wave)
   Events (ev) have the CORE2 log shape {t, e, v} plus fields for the renderer: e = hit | crit | card | finish | hurt | proc | kill | wave | boss_in | boss_dead |
   seg | windup | break | window | missed | down | second | done. */
(function (root) {
  'use strict';
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function merge(base, patch) { var o = copy(base); (function m(a, b) { for (var k in b) { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) m(a[k], b[k]); else a[k] = copy(b[k] === undefined ? null : b[k]); } })(o, patch || {}); return o; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---------------------------------------------------------------- THE STARTING NUMBERS (brainstorm 31). Seconds, HP, fractions. */
  var BASE = {
    hero: { hp: 1000, bmin: 40, bmax: 60, aint: 0.6, crit: 0.15, critX: 2, cleave: 1, regen: 0, power: 1, hpX: 1,
      cardPow: 1, cardSpeed: 1, autoDelay: 0.6, gcd: 0.9,
      cards: [ { name: 'WEAPON', cd: 8, min: 250, max: 400, splash: 0.5, start: 0.5 },
               { name: 'STYLE', cd: 12, min: 300, max: 500, splash: 1, start: 0.3 },
               { name: 'FRUIT', cd: 16, min: 400, max: 600, splash: 0.3, start: 0.1 },
               { name: 'ULT', cd: 30, min: 1200, max: 1400, splash: 1, start: 0, finishOnly: 0 } ] },
    def: { dodge: 0, block: 0, blockCut: 0.5, parry: 0, armour: 0, armourPct: 0, lifesteal: 0, shield: 0, thorns: 0, secondWind: 0, swHp: 0.3, crewSave: 0, bigDodge: 0.5 },
    caps: { dodge: 0.40, block: 0.50, parry: 0.15, armourPct: 0.75, lifesteal: 0.15, thorns: 1, crewSave: 0.25, crit: 0.75, shieldMax: 0.5 },
    foe: { fodder: { hp: 60, dmg: 8, int: 1.0, wu: 0.2 },
           regular: { hp: 220, dmg: 25, int: 1.6, wu: 0.4 },
           elite: { hp: 900, dmg: 60, int: 2.4, wu: 0.8, guard: 0.25, breakT: 2, breakX: 1.5 },
           boss: { hp: 6000, segs: 4, dmg: 40, int: 1.6, wu: 0.5, big: 250, bigEvery: 9, bigWu: 1.5, enrageAt: 60, enrageX: 1.5, guard: 0, adds: 0 } },
    wave: { waves: 10, start: 1, bossEvery: 5, fodder: 4, regular: 2, growth: 0.5, eliteEvery: 3, eliteFrom: 3, hpScale: 1.10, dmgScale: 1.06, front: 3, maxFoes: 9, walk: 1.2, step: 0.4, gap: 1.5, healBetween: 0.25, healAfterBoss: 1 },
    finish: { at: 0.25, window: 2, mode: 0 },   // mode 0 = needs a READY card; 1 = AUTO holds its last ready card for a finisher; 2 = free (any hit in the window finishes)
    crew: { n: 0, hp: 300, aggro: 0.35 }        // crew bodies on deck: each enemy blow goes to a standing mate with chance aggro (entry 97: the crew fall first)
  };
  var TIERS = ['fodder', 'regular', 'elite', 'boss'];

  /* ---------------------------------------------------------------- the wave list */
  function waveList(cfg, n) {
    var W = cfg.wave, L = [], i;
    if (W.bossEvery && n % W.bossEvery === 0) { for (i = 0; i < (cfg.foe.boss.adds || 0); i++) L.push('fodder'); L.unshift('boss'); return L; }
    var nf = Math.round(W.fodder + W.growth * (n - 1)), nr = W.regular + Math.floor((n - 1) / 3);
    for (i = 0; i < nr; i++) L.push('regular');
    for (i = 0; i < nf; i++) L.splice(Math.min(L.length, i * 2 + 1), 0, 'fodder');
    if (W.eliteEvery && n >= W.eliteFrom && (n - W.eliteFrom) % W.eliteEvery === 0) L.splice(Math.min(2, L.length), 0, 'elite');
    while (L.length > (W.maxFoes || 99)) { var j = L.lastIndexOf('fodder'); L.splice(j >= 0 ? j : L.length - 1, 1); }
    return L;
  }

  /* ---------------------------------------------------------------- the stepper */
  function Fight(cfg, seed, opt) {
    opt = opt || {}; this.cfg = cfg; this.r = rng(seed || 1); this.t = 0; this.ev = []; this.log = opt.log !== false;
    var H = cfg.hero; this.from = opt.from || cfg.wave.start || 1; this.to = opt.to || (this.from + cfg.wave.waves - 1);
    var mx = Math.round(H.hp * (H.hpX || 1));
    this.hero = { hp: mx * (opt.hp === undefined ? 1 : opt.hp), max: mx, shield: 0, atkT: 0, gcd: 0, swUsed: 0, down: 0, act: null, actT: 0,
      cards: H.cards.map(function (c) { return { name: c.name, cd: c.cd / (H.cardSpeed || 1), ch: (c.start || 0) * c.cd / (H.cardSpeed || 1), min: c.min, max: c.max, splash: c.splash, finishOnly: c.finishOnly, readyT: 0 }; }) };
    this.crew = []; for (var i = 0; i < (cfg.crew.n || 0); i++) this.crew.push({ hp: cfg.crew.hp, max: cfg.crew.hp, i: i });
    this.foes = []; this.dead = []; this.wave = this.from - 1; this.phase = 'gap'; this.gapT = 0.3; this.uid = 0;
    this.S = { ttk: { fodder: [], regular: [], elite: [], boss: [] }, waveEnd: [], bossEnd: [], waveTime: [], bossTime: [], minHp: 1, deathWave: 0, win: 0,
      opened: 0, used: 0, procs: {}, taken: 0, raw: 0, dealt: 0, biggest: 0, biggestWu: 0, lowT: 0, kills: 0, payoffs: [], spreads: [], waveMinHp: [], waves: [], seconds: 0 };
  }
  var F = Fight.prototype;
  F.emit = function (e, v, o) { this.lastEv = this.t; if (!this.log) return; var x = { t: +this.t.toFixed(3), e: e, v: v }; if (o) for (var k in o) x[k] = o[k]; this.ev.push(x); };
  F.drain = function () { var e = this.ev; this.ev = []; return e; };
  F.proc = function (name) { this.S.procs[name] = (this.S.procs[name] || 0) + 1; };
  F.payoff = function () { this.S.payoffs.push(this.t); };
  F.engaged = function () { return this.foes.filter(function (f) { return f.eng && f.hp > 0; }); };

  F.startWave = function () {
    var cfg = this.cfg, n = ++this.wave, self = this, W = cfg.wave, lvl = n - 1;
    var hs = Math.pow(W.hpScale, lvl), ds = Math.pow(W.dmgScale, lvl), boss = W.bossEvery && n % W.bossEvery === 0;
    this.foes = waveList(cfg, n).map(function (tier, i) {
      var T = cfg.foe[tier], mx = Math.round(T.hp * hs);
      return { id: ++self.uid, tier: tier, hp: mx, max: mx, dmg: T.dmg * ds, int: T.int, wu: T.wu, big: (T.big || 0) * ds, bigT: 0, guard: Math.round((T.guard || 0) * mx), gmax: Math.round((T.guard || 0) * mx),
        atkT: -self.r() * T.int * 0.8, st: 'walk', stT: W.walk + i * 0.18, eng: false, first: -1, eT: 0, stun: 0, win: 0, winT: 0, segs: T.segs || 1, segDone: {}, slot: i, enr: 1 };
    });
    this.phase = 'fight'; this.waveT0 = this.t; this.isBoss = boss; this.hero.swWave = 0; this.waveMin = this.hero.hp / this.hero.max;
    this.emit(boss ? 'boss_in' : 'wave', n, { n: this.foes.length });
  };

  F.step = function (dt) {
    if (this.phase === 'done' || this.phase === 'dead') return;
    this.t += dt; var H = this.hero, cfg = this.cfg, S = this.S, self = this;
    if (H.act) { H.actT -= dt; if (H.actT <= 0) H.act = null; }
    if (this.phase === 'gap') { this.gapT -= dt; if (this.gapT <= 0) { if (this.wave >= this.to) { this.phase = 'done'; S.win = 1; this.emit('done', this.wave); } else this.startWave(); } return; }
    S.seconds += dt;
    if (H.hp / H.max < 0.3) S.lowT += dt;
    if (cfg.hero.regen) H.hp = Math.min(H.max, H.hp + cfg.hero.regen * dt);
    /* foes: walk in, step up into the front slots */
    var front = cfg.wave.front, nEng = 0;
    this.foes.forEach(function (f) {
      if (f.hp <= 0) return;
      if (f.st === 'walk') { f.stT -= dt; if (f.stT <= 0) f.st = 'wait'; }
      if (f.eng) nEng++;
    });
    this.foes.forEach(function (f) {
      if (f.hp <= 0 || f.eng || f.st !== 'wait') return;
      if (nEng < front || f.tier === 'boss') { f.eng = true; f.st = 'idle'; f.eT = self.t; nEng++; }
    });
    var eng = this.engaged();
    /* hero: cards first (AUTO), then the basic swing */
    H.gcd -= dt; H.cards.forEach(function (c) { c.ch = Math.min(c.cd, c.ch + dt); if (c.ch >= c.cd) c.readyT += dt; else c.readyT = 0; });
    if (eng.length && H.gcd <= 0) {
      var fin = eng.filter(function (f) { return f.win > 0; })[0];
      var ready = H.cards.filter(function (c) { return c.ch >= c.cd; });
      var mode = cfg.finish.mode;
      if (fin && (ready.length || mode === 2)) { this.finisher(fin, ready[0] || null); }
      else {
        var held = null;
        if (mode === 1) { var low = eng.some(function (f) { return (f.tier === 'elite' || f.tier === 'boss') && self.segLeft(f) < 0.5; }); if (low && ready.length === 1) held = ready[0]; }
        var go = ready.filter(function (c) { return c !== held && !c.finishOnly && c.readyT >= cfg.hero.autoDelay; })[0];
        if (go) this.card(go, eng);
      }
    }
    H.atkT += dt;
    eng = this.engaged();
    if (eng.length && H.atkT >= cfg.hero.aint && !H.down) {
      H.atkT = 0; if (!H.act || H.act === 'attack') { H.act = 'attack'; H.actT = 0.3; }
      for (var k = 0; k < Math.min(cfg.hero.cleave || 1, eng.length); k++) {
        var d = (cfg.hero.bmin + this.r() * (cfg.hero.bmax - cfg.hero.bmin)) * cfg.hero.power, crit = this.r() < cl(cfg.hero.crit, 0, cfg.caps.crit);
        if (crit) d *= cfg.hero.critX;
        this.dmgFoe(eng[k], d, crit ? 'crit' : 'hit');
      }
    }
    /* foes: wind-up, strike; boss big blow; finisher windows tick down */
    eng = this.engaged();
    eng.forEach(function (f) {
      if (f.win > 0) { f.win -= dt; if (f.win <= 0) { f.win = 0; self.emit('missed', f.tier, { id: f.id }); } }
      if (f.stun > 0) { f.stun -= dt; if (f.stun <= 0) { f.guard = f.gmax; f.st = 'idle'; } return; }
      if (f.tier === 'boss') {
        var B = cfg.foe.boss; if (B.enrageAt && self.t - f.eT > B.enrageAt && f.enr === 1) { f.enr = B.enrageX; self.emit('proc', 'ENRAGE', { id: f.id }); }
        if (B.big) { f.bigT += dt; if (f.st !== 'big' && f.bigT >= B.bigEvery) { f.st = 'big'; f.stT = B.bigWu; self.emit('windup', 'big', { id: f.id, dur: B.bigWu }); } }
        if (f.st === 'big') { f.stT -= dt; if (f.stT <= 0) { f.st = 'idle'; f.bigT = 0; f.atkT = 0; self.blow(f, f.big * f.enr, true, B.bigWu); } return; }
      }
      if (f.st === 'idle') { f.atkT += dt; if (f.atkT >= f.int) { f.st = 'wu'; f.stT = f.wu; self.emit('windup', f.tier, { id: f.id, dur: f.wu }); } }
      else if (f.st === 'wu') { f.stT -= dt; if (f.stT <= 0) { f.st = 'idle'; f.atkT = 0; self.blow(f, f.dmg * f.enr, false, f.wu); } }
    });
    /* wave over? */
    if (H.hp <= 0) return;
    if (this.foes.every(function (f) { return f.hp <= 0; })) this.endWave();
  };
  F.segLeft = function (f) { if (f.segs <= 1) return f.hp / f.max; var sm = f.max / f.segs, si = Math.ceil(f.hp / sm - 1e-9); return (f.hp - (si - 1) * sm) / sm; };

  F.card = function (c, eng) {
    var H = this.hero, cfg = this.cfg, self = this; c.ch = 0; c.readyT = 0; H.gcd = cfg.hero.gcd; H.act = 'cast'; H.actT = 0.5;
    var d = (c.min + this.r() * (c.max - c.min)) * cfg.hero.power * cfg.hero.cardPow, crit = this.r() < cl(cfg.hero.crit, 0, cfg.caps.crit); if (crit) d *= cfg.hero.critX;
    this.emit('card', c.name, { dmg: Math.round(d) }); this.payoff();
    if (cfg.def.shield) { var was = H.shield; H.shield = Math.min(H.max * cfg.caps.shieldMax, H.shield + cfg.def.shield); if (H.shield > was) { this.emit('proc', 'SHIELD', { v2: Math.round(H.shield - was) }); this.proc('SHIELD'); } }
    eng.forEach(function (f, i) { if (i === 0) self.dmgFoe(f, d, 'card'); else if (c.splash) self.dmgFoe(f, d * c.splash, 'card'); });
  };
  F.finisher = function (f, c) {
    var H = this.hero; if (c) { c.ch = 0; c.readyT = 0; } H.gcd = this.cfg.hero.gcd; H.act = 'cast'; H.actT = 0.6;
    var sm = f.max / f.segs, si = Math.ceil(f.hp / sm - 1e-9), floor = (si - 1) * sm, d = f.hp - floor;
    f.win = 0; this.S.used++; this.payoff();
    this.emit('finish', f.tier, { id: f.id, dmg: Math.round(d), card: c ? c.name : 'FREE' });
    f.guard = 0; this.dmgFoe(f, d + 0.01, 'finish');
  };
  F.dmgFoe = function (f, d, kind) {
    if (f.hp <= 0) return; var cfg = this.cfg, S = this.S;
    if (f.first < 0) f.first = this.t;
    if (f.stun > 0 && f.tier === 'elite') d *= cfg.foe.elite.breakX;
    if (f.guard > 0 && kind !== 'finish') { var a = Math.min(f.guard, d); f.guard -= a; d -= a * 0.8; if (f.guard <= 0) { f.stun = cfg.foe.elite.breakT; f.st = 'stun'; this.emit('break', f.tier, { id: f.id }); this.proc('BREAK'); this.payoff(); } }
    var segBefore = f.segs > 1 ? Math.ceil(f.hp / (f.max / f.segs) - 1e-9) : 1;
    var dealt = Math.min(f.hp, d); f.hp -= d; S.dealt += dealt;
    if (cfg.def.lifesteal) { var ls = dealt * cl(cfg.def.lifesteal, 0, cfg.caps.lifesteal), H = this.hero; if (ls > 0 && H.hp < H.max) { H.hp = Math.min(H.max, H.hp + ls); this.lsAcc = (this.lsAcc || 0) + ls; if (this.lsAcc >= 5) { this.emit('proc', 'LIFESTEAL', { v2: Math.round(this.lsAcc) }); this.proc('LIFESTEAL'); this.lsAcc = 0; } } }
    this.emit(kind, Math.round(d), { id: f.id });
    if (f.hp <= 0.001) { f.hp = 0; this.kill(f); return; }
    if (f.segs > 1) { var segNow = Math.ceil(f.hp / (f.max / f.segs) - 1e-9); if (segNow < segBefore) { this.emit('seg', segNow, { id: f.id }); this.payoff(); f.segDone[segBefore] = 1; f.st = 'idle'; f.atkT = -0.6; } }
    /* FINISH window: elites and boss segments, once per segment */
    if ((f.tier === 'elite' || f.tier === 'boss') && f.win <= 0) {
      var sm = f.max / f.segs, si = Math.ceil(f.hp / sm - 1e-9), left = (f.hp - (si - 1) * sm) / sm;
      if (left <= cfg.finish.at && !f['w' + si]) { f['w' + si] = 1; f.win = cfg.finish.window; S.opened++; this.emit('window', f.tier, { id: f.id, dur: cfg.finish.window }); }
    }
  };
  F.kill = function (f) {
    var S = this.S; S.kills++; f.st = 'dead'; f.eng = false; f.win = 0; f.dT = this.t;
    if (f.first >= 0) S.ttk[f.tier].push(this.t - f.first);
    this.emit(f.tier === 'boss' ? 'boss_dead' : 'kill', f.tier, { id: f.id }); this.payoff();
  };
  F.blow = function (f, raw, big, wu) {
    var H = this.hero, D = this.cfg.def, C = this.cfg.caps, S = this.S, r = this.r, self = this, d = raw;
    S.raw += raw;
    /* the crew take blows first while they stand (entry 97) */
    var up = this.crew.filter(function (m) { return m.hp > 0; });
    if (up.length && r() < this.cfg.crew.aggro) { var m = up[Math.floor(r() * up.length)]; m.hp -= raw; this.emit('crewhurt', Math.round(raw), { id: f.id, mate: m.i, big: big }); if (m.hp <= 0) { m.hp = 0; this.emit('proc', 'MATE DOWN', { mate: m.i }); this.proc('MATE DOWN'); } return; }
    if (r() < cl(D.dodge, 0, C.dodge) * (big ? D.bigDodge : 1)) { this.emit('proc', 'DODGE', { id: f.id, raw: Math.round(raw) }); this.proc('DODGE'); return; }
    if (raw >= H.max * 0.05 && r() < cl(D.crewSave, 0, C.crewSave)) { this.emit('proc', 'SAVED', { id: f.id, raw: Math.round(raw) }); this.proc('SAVED'); return; }
    if (!big && r() < cl(D.parry, 0, C.parry)) { this.emit('proc', 'PARRY', { id: f.id, raw: Math.round(raw) }); this.proc('PARRY'); this.dmgFoe(f, raw * 2, 'hit'); return; }
    var how = '';
    if (r() < cl(D.block, 0, C.block)) { d *= 1 - D.blockCut; how = 'BLOCK'; this.proc('BLOCK'); }
    if (D.armour) { var a0 = d; d = Math.max(1, d - D.armour); if (a0 > d && !how) { how = 'ARMOUR'; } this.proc('ARMOUR'); }
    if (D.armourPct) d *= 1 - cl(D.armourPct, 0, C.armourPct);
    if (H.shield > 0) { var s = Math.min(H.shield, d); H.shield -= s; d -= s; if (s > 0) { how = how || 'SHIELD'; this.proc('SHIELD HIT'); } }
    if (D.thorns && f.hp > 0) { var th = raw * cl(D.thorns, 0, C.thorns); this.proc('THORNS'); this.emit('proc', 'THORNS', { id: f.id, v2: Math.round(th) }); this.dmgFoe(f, th, 'thorns'); }
    H.hp -= d; S.taken += d; H.act = 'hurt'; H.actT = big ? 0.45 : 0.25;
    if (d > S.biggest) { S.biggest = d; S.biggestWu = wu; }
    this.emit('hurt', Math.round(d), { id: f.id, raw: Math.round(raw), how: how, big: big });
    if (H.hp / H.max < this.waveMin) this.waveMin = Math.max(0, H.hp / H.max);
    if (H.hp <= 0) {
      if (D.secondWind && !H.swWave) { H.swWave = 1; H.hp = H.max * D.swHp; this.proc('SECOND WIND'); this.emit('second', Math.round(H.hp)); this.payoff(); return; }
      H.hp = 0; this.phase = 'dead'; S.deathWave = this.wave; S.minHp = 0; this.emit('down', this.wave);
      S.waves.push({ n: this.wave, boss: this.isBoss, end: 0, t: this.t - this.waveT0, min: 0, died: 1 });
    }
  };
  F.endWave = function () {
    var H = this.hero, S = this.S, cfg = this.cfg, fr = H.hp / H.max, dur = this.t - this.waveT0;
    if (this.isBoss) { S.bossEnd.push(fr); S.bossTime.push(dur); } else { S.waveEnd.push(fr); S.waveTime.push(dur); }
    var kt = this.foes.map(function (f) { return f.dT; }).filter(function (x) { return x !== undefined; }); if (kt.length > 1) S.spreads.push(Math.max.apply(null, kt) - Math.min.apply(null, kt));
    S.minHp = Math.min(S.minHp, this.waveMin); S.waveMinHp.push(this.waveMin);
    S.waves.push({ n: this.wave, boss: this.isBoss, end: fr, t: dur, min: this.waveMin, died: 0 });
    this.emit('clear', this.wave, { hp: Math.round(fr * 100) });
    var heal = this.isBoss ? cfg.wave.healAfterBoss : cfg.wave.healBetween; H.hp = Math.min(H.max, H.hp + (H.max - H.hp) * heal); H.shield = 0;
    this.crew.forEach(function (m) { m.hp = m.max; });
    this.phase = 'gap'; this.gapT = cfg.wave.gap; H.cards.forEach(function (c) { c.ch = Math.min(c.cd, c.ch + 0.15 * c.cd); });
  };

  /* ---------------------------------------------------------------- whole runs */
  function run(cfg, seed, opt) {
    var f = new Fight(cfg, seed, Object.assign({ log: false }, opt || {})), guard = 0;
    while (f.phase !== 'done' && f.phase !== 'dead' && guard++ < 400000) f.step(0.05);
    var S = f.S; S.timeout = guard >= 400000;
    var p = [0].concat(S.payoffs), gaps = []; for (var i = 1; i < p.length; i++) gaps.push(p[i] - p[i - 1]); S.maxGap = gaps.length ? Math.max.apply(null, gaps) : S.seconds; S.payPerMin = S.payoffs.length / Math.max(1, S.seconds) * 60;
    return S;
  }
  function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
  function pct(a, q) { if (!a.length) return null; var b = a.slice().sort(function (x, y) { return x - y; }); return b[Math.min(b.length - 1, Math.floor(q * b.length))]; }
  function monte(cfg, n, seed) {
    n = n || 100; seed = seed || 7; var all = [], i;
    for (i = 0; i < n; i++) all.push(run(cfg, seed * 7919 + i * 104729));
    var A = { n: n, ttk: {}, deaths: 0, deathWaves: {}, perWave: [], procs: {}, opened: 0, used: 0, seconds: 0 };
    TIERS.forEach(function (t) { var x = []; all.forEach(function (s) { x = x.concat(s.ttk[t]); }); A.ttk[t] = avg(x); });
    var we = [], be = [], wt = [], bt = [], mins = [], gaps = [], pays = [], spreads = [], big = [], low = 0, sec = 0;
    all.forEach(function (s) {
      we = we.concat(s.waveEnd); be = be.concat(s.bossEnd); wt = wt.concat(s.waveTime); bt = bt.concat(s.bossTime); mins.push(s.minHp); gaps.push(s.maxGap); pays.push(s.payPerMin); spreads = spreads.concat(s.spreads);
      big.push(s.biggest); if (!s.win) { A.deaths++; A.deathWaves[s.deathWave] = (A.deathWaves[s.deathWave] || 0) + 1; }
      A.opened += s.opened; A.used += s.used; low += s.lowT; sec += s.seconds;
      for (var k in s.procs) A.procs[k] = (A.procs[k] || 0) + s.procs[k];
      s.waves.forEach(function (w) { var P = A.perWave[w.n] = A.perWave[w.n] || { n: w.n, boss: w.boss, ends: [], mins: [], died: 0, ran: 0, t: [] }; P.ran++; P.died += w.died; if (!w.died) { P.ends.push(w.end); P.t.push(w.t); } P.mins.push(w.min); });
    });
    A.perWave = A.perWave.filter(Boolean).map(function (P) { return { n: P.n, boss: P.boss, end: avg(P.ends), min: avg(P.mins), died: P.died, ran: P.ran, t: avg(P.t) }; });
    A.deaths = Math.round(A.deaths * 100 / n);
    A.waveEnd = avg(we); A.bossEnd = avg(be); A.waveTime = avg(wt); A.bossTime = avg(bt); A.minHp = avg(mins); A.minHp10 = pct(mins, 0.1);
    A.maxGap = avg(gaps); A.payPerMin = avg(pays); A.spread = avg(spreads); A.biggest = Math.max.apply(null, big) / (cfg.hero.hp * (cfg.hero.hpX || 1));
    A.finishPerMin = A.opened / Math.max(1, sec) * 60; A.finishUsed = A.opened ? A.used / A.opened : null; A.lowShare = low / Math.max(1, sec); A.seconds = sec / n;
    for (var k in A.procs) A.procs[k] = A.procs[k] / Math.max(1, sec) * 60;   // per minute
    A.verdict = verdict(A, cfg); return A;
  }

  /* ---------------------------------------------------------------- the verdict rules (NOTES.md: "what is boring, what is cruel") */
  function verdict(A, cfg) {
    var why = [], cruel = 0, boring = 0, slow = 0;
    if (A.deaths > 25) { cruel++; why.push(A.deaths + ' of 100 runs die'); }
    if (A.biggest > 0.35) { cruel++; why.push('one blow takes ' + Math.round(A.biggest * 100) + '% HP'); }
    if (A.bossEnd !== null && A.bossEnd < 0.1) { cruel++; why.push('boss won at ' + Math.round(A.bossEnd * 100) + '% HP'); }
    if (A.deaths === 0 && A.waveEnd !== null && A.waveEnd > 0.92 && (A.bossEnd === null || A.bossEnd > 0.7)) { boring++; why.push('no danger: waves end at ' + Math.round(A.waveEnd * 100) + '%'); }
    if (A.minHp !== null && A.minHp > 0.8 && A.deaths === 0) { boring++; why.push('HP never below ' + Math.round(A.minHp * 100) + '%'); }
    if (A.bossTime && A.bossTime > 70) { slow++; why.push('boss takes ' + Math.round(A.bossTime) + ' s'); }
    if (A.maxGap > 12) { slow++; why.push('dull gap ' + A.maxGap.toFixed(1) + ' s'); }
    if (A.ttk.regular !== null && A.ttk.regular < 0.7) { boring++; why.push('regulars die in ' + A.ttk.regular.toFixed(1) + ' s (no read)'); }
    var word = cruel ? 'CRUEL' : boring ? 'BORING' : slow ? 'SLOW' : A.deaths > 12 ? 'BRUTAL' : A.deaths >= 3 ? 'TENSE' : 'CALM';
    if (!why.length) why.push(word === 'TENSE' || word === 'BRUTAL' ? 'deaths ' + A.deaths + '/100, low HP ' + Math.round(A.minHp * 100) + '%' : 'safe, but HP moves (low ' + Math.round(A.minHp * 100) + '%)');
    return { word: word, why: why };
  }

  /* ---------------------------------------------------------------- read a fight page's event log (brief 062 CORE2.log()) in the same terms */
  function measure(log) {
    var kills = log.filter(function (e) { return e.e === 'kill' || e.e === 'boss_dead'; }), hurt = log.filter(function (e) { return e.e === 'hurt'; }), T = log.length ? log[log.length - 1].t : 0;
    var pay = log.filter(function (e) { return /kill|card|boss_dead|special|reward|wave/.test(e.e); }).map(function (e) { return e.t; }), gap = 0;
    for (var i = 1; i < pay.length; i++) gap = Math.max(gap, pay[i] - pay[i - 1]);
    return { seconds: T, killsPer10: kills.length / Math.max(1, T) * 10, hurtPerMin: hurt.reduce(function (a, e) { return a + (+e.v || 0); }, 0) / Math.max(1, T) * 60, longestDull: gap, firstKill: kills.length ? kills[0].t : null };
  }

  var NM = { BASE: BASE, TIERS: TIERS, merge: merge, copy: copy, rng: rng, waveList: waveList, Fight: Fight, run: run, monte: monte, verdict: verdict, measure: measure };
  if (typeof module !== 'undefined' && module.exports) module.exports = NM; else root.NM = NM;
})(typeof window !== 'undefined' ? window : this);
