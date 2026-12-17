/* LOOP A: "THE CREW FIGHTS". The rules, in one file, used by BOTH sim.js (node) and proof/ (browser), so the numbers in sim.txt are the fight you play.
   Deterministic: a seed, a build, a crew line-up and the rounds the captain's call was fired on give the same fight every time (this is what the server would run).
   Time moves in steps of 0.1 s (one server "tick"); nothing reads a clock. */
(function (root) {
  'use strict';
  function RNG(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* THE EIGHT MATES. role = the real game's crew member (Data/Crew.lua) whose passive the job is drawn from. period = seconds between moves in the middle slot. */
  var CREW = {
    quill:  { name: 'Quill',  role: 'Swordsman (+10% damage)',          job: 'FINISHER', move: 'BACKSTAB',    period: 3.2, col: '#B9A7FF', does: 'Stabs the front enemy. Finishes anyone under a quarter life.' },
    oro:    { name: 'Oro',    role: 'Sniper (crit, anti-dodge)',        job: 'BREAKER',  move: 'DECK CANNON', period: 7.0, col: '#FF9D3C', does: 'Cannon hits ALL enemies and cracks SHIELDS.' },
    hale:   { name: 'Hale',   role: 'Doctor (2% life a round)',         job: 'HEALER',   move: 'PATCH UP',    period: 6.0, col: '#7BE38B', does: 'Heals you when you are hurt. Gets fallen mates up.' },
    tide:   { name: 'Tide',   role: 'Knight of the Sea (defense, life)', job: 'GUARD',   move: 'SHELL SONG',  period: 9.0, col: '#5FD4E8', does: 'Waits for a HEAVY blow, then sings a shell: the blow bounces back.' },
    brakka: { name: 'Brakka', role: 'Shipwright (cooldowns tick faster)', job: 'ENGINE', move: 'FULL STEAM',  period: 8.0, col: '#FF6A55', does: 'Hammer blow. Everyone else is ready 1.5 s sooner.' },
    sorrel: { name: 'Sorrel', role: 'Cook (+8% XP)',                    job: 'BURNER',   move: 'HOT STEW',    period: 8.0, col: '#FF7FC2', does: 'Burns ALL enemies. Fire ignores shields and dodging.' },
    wren:   { name: 'Wren',   role: 'Navigator (+8% Beli)',             job: 'GOLD',     move: 'TIDE MARK',   period: 12.0, col: '#FFD23C', does: 'Marks one enemy: DOUBLE Beli. Gold carriers cannot run.' },
    pim:    { name: 'Pim',    role: 'Marine Captain (Haki sight)',      job: 'SPOTTER',  move: 'KITE DIVE',   period: 4.5, col: '#E8F06A', does: 'Dives and SPOTS an enemy: it cannot dodge, takes +30%. Finds rare things.' }
  };
  var CREW_IDS = Object.keys(CREW);
  var SLOT = [{ name: 'FRONT', speed: 0.8 }, { name: 'MID', speed: 1 }, { name: 'REAR', speed: 1 }];   /* front: acts 25% faster, takes hits for you, can be knocked down. rear: never hit. */

  /* ENEMY KINDS. One wave = ONE kind = one problem, so the deck is never two puzzles at once. hp, dmg, beli are multiples of the island's base. */
  var KIND = {
    grunt:  { label: 'BRAWLERS',  hp: 1.00, dmg: 1.0, period: 2.4, n: 3, beli: 1.0, answer: null,     tip: 'nothing special' },
    shield: { label: 'SHIELDS',   hp: 1.00, dmg: 1.0, period: 2.6, n: 3, beli: 1.3, answer: 'oro',    tip: 'take 60% less damage until CRACKED' },
    dodger: { label: 'DODGERS',   hp: 0.80, dmg: 1.1, period: 2.0, n: 3, beli: 1.3, answer: 'pim',    tip: 'dodge almost half your hits until SPOTTED' },
    brute:  { label: 'BRUTES',    hp: 1.90, dmg: 6.0, period: 4.2, n: 2, beli: 2.2, answer: 'tide',   tip: 'slow HEAVY blows that knock mates down' },
    swarm:  { label: 'A SWARM',   hp: 0.38, dmg: 0.6, period: 1.8, n: 7, beli: 0.5, answer: 'sorrel', tip: 'seven small ones' }
  };
  var ISLANDS = [
    { name: 'BRASSGATE DOCK',  mix: { grunt: 5, shield: 5 },             foes: { grunt: 'recruit', shield: 'recruit', dodger: 'recruit', brute: 'recruit', swarm: 'recruit' } },
    { name: 'TUMBLEDOWN FAIR', mix: { dodger: 5, swarm: 3, grunt: 2 } },
    { name: 'IRON ARMADA',     mix: { brute: 5, shield: 3, grunt: 2 } },
    { name: 'FOGBANK',         mix: { dodger: 4, brute: 4, grunt: 2 } },
    { name: 'DROWNED STAIR',   mix: { swarm: 4, shield: 4, grunt: 2 } },
    { name: 'GLASS DUNES',     mix: { dodger: 3, shield: 3, brute: 3, swarm: 1 } }
  ];
  function island(i) { var b = ISLANDS[i % ISLANDS.length]; return { index: i, name: b.name + (i >= ISLANDS.length ? ' ' + (Math.floor(i / ISLANDS.length) + 1) : ''), mix: b.mix }; }

  /* KNOBS (the server would read these from Shared/Economy.lua) */
  var K = {
    dt: 0.1, heroAtk: 100, heroLife: 1000, heroPeriod: 1.0, lvAtk: 0.06, lvLife: 0.06, upCost: 500, upGrow: 1.17,
    foeHp: 520, foeDmg: 13, foeBeli: 100, hpGrow: 1.55, dmgGrow: 1.42, beliGrow: 1.6,
    enter: 1.3, enterGap: 0.5, onDeck: 3, wavesPerIsland: 5, waveGap: 0.6,
    skills: [ { id: 'style',  name: 'RISING CUT',   cd: 5,  mult: 2.0, stun: 1.5 }, { id: 'fruit',  name: 'EMBER BURST',  cd: 7,  mult: 1.2, all: true }, { id: 'weapon', name: 'SUNFANG DROP', cd: 11, mult: 3.0 } ],
    shieldTake: 0.4, crackSecs: 7, dodge: 0.45, spotSecs: 3, spotMult: 1.3, burnSecs: 4, burnPerSec: 0.32, execute: 0.25, executeCracked: 0.5,
    frontTakes: 0.35, downSecs: 6, shellSecs: 4, shellCut: 0.6, healPct: 0.08, healBelow: 0.85, steam: 1.5, bondStep: 0.05, bondWaves: 12,
    callPerMove: 0.07, callPerKill: 0.015, callAutoDelay: 3, callTap: 1.3, callHero: 3.0,
    weapon: 1 / 300, richEvery: 14, richBeli: 5, richFlee: 7, golden: 1 / 200, goldenBeli: 25, scroll: 1 / 25, stowaway: 1 / 200, luck: 1.5,
    boss: { hp: 17, blow: 3.2, blowPeriod: 2.5, sweepPeriod: 9, sweep: 9, nukeFirst: 12, nukeEvery: 20, nukeWind: 3, nukePct: 0.42, nukeBreak: 0.06, stun: 4, stunTake: 1.5, enrage: 0.15, enrageEvery: 10, escape: 80, beli: 30, legend: 1 / 200 },
    washBack: 2, lossPause: 4
  };

  /* A NUMBERED WEAPON (owner, entry 68): base x finish, and a world serial. PLACEHOLDER: the real serial is one global counter per weapon on the server, raised atomically at the roll and never reset. */
  var W_BASE = ['SUNFANG', 'TOLLBREAKER', 'REEF NEEDLE', 'BOILER AXE', 'KITE HOOK', 'GLASS SABRE', 'DROWNED CUTLASS', 'BELL HAMMER'], W_FIN = [['', 60], ['RUSTED', 14], ['GILDED', 10], ['CORAL-GROWN', 8], ['STORM-CHARGED', 5], ['GHOST', 2], ['BLOOD-MOON', 1]];
  function rollWeapon(rng) { var r = rng() * 100, i = 0; while (i < W_FIN.length - 1 && (r -= W_FIN[i][1]) > 0) i++; var made = 300 + Math.floor(rng() * rng() * 60000), serial = 1 + Math.floor(rng() * made), base = W_BASE[Math.floor(rng() * W_BASE.length)];
    return { name: (W_FIN[i][0] ? W_FIN[i][0] + ' ' : '') + base, serial: serial, made: made, mark: serial <= 100 ? 'EARLY' : (serial % 1000 === 0 || /^(\d)\1+$/.test(String(serial))) ? 'LUCKY NUMBER' : '' }; }

  /* A FIGHT SESSION: farm waves on an island, then its boss; loops. o = { seed, island, crew: [front, mid, rear], atkLv, lifeLv, bond: {id: level}, auto: true|false, pushBoss: true } */
  function Fight(o) {
    var F = this; F.o = o; F.rng = RNG(o.seed || 1); F.t = 0; F.ev = []; F.kills = 0; F.beli = 0; F.wave = 0; F.wavesDone = 0; F.mode = 'farm'; F.boss = null; F.gap = 0.8; F.bossWon = 0; F.bossLost = 0;
    F._uid = 0; F.atkLv = o.atkLv || 0; F.lifeLv = o.lifeLv || 0; F.bond = o.bond || {}; F.bondXp = {}; F.auto = o.auto !== false; F.pushBoss = o.pushBoss === undefined ? 'ready' : o.pushBoss; F.wantCall = false;
    F.stats = { dmg: {}, heal: 0, cracked: 0, spotted: 0, blocked: 0, executed: 0, bounty: 0, downs: 0, calls: 0, callsTapped: 0, drops: { weapon: 0, golden: 0, scroll: 0, rich: 0, richGot: 0, stowaway: 0, legend: 0, chest: 0 } };
    F.setIsland(o.island || 0); F.setCrew(o.crew || ['quill', 'oro', 'hale']); F.heroReset();
  }
  var P = Fight.prototype;
  P.emit = function (type, d) { d = d || {}; d.type = type; d.t = Math.round(this.t * 10) / 10; this.ev.push(d); };
  P.setIsland = function (i) { this.isl = island(i); this.wave = 0; this.enemies = []; this.queue = []; this.mode = 'farm'; this.boss = null; this.gap = 0.8; this.emit('island', { index: i, name: this.isl.name }); };
  P.setCrew = function (ids) { var F = this, old = F.mates || []; F.mates = ids.map(function (id, s) { var m = old.filter(function (x) { return x.id === id; })[0]; return { id: id, slot: s, t: m ? m.t : F.rng() * 0.6, down: 0, hold: 0 }; }); F.emit('crew', { ids: ids.slice() }); };
  P.atk = function () { return K.heroAtk * (1 + K.lvAtk * this.atkLv); };
  P.life = function () { return Math.round(K.heroLife * (1 + K.lvLife * this.lifeLv)); };
  P.heroReset = function () { this.hero = { hp: this.life(), max: this.life(), t: 0.4, cd: K.skills.map(function (s) { return s.cd * 0.6; }), shell: 0 }; this.call = this.call || 0; this.callReady = this.callReady || 0; };
  P.base = function () { var i = this.isl.index; return { hp: K.foeHp * Math.pow(K.hpGrow, i), dmg: K.foeDmg * Math.pow(K.dmgGrow, i), beli: K.foeBeli * Math.pow(K.beliGrow, i) }; };
  P.has = function (id) { return this.mates.some(function (m) { return m.id === id; }); };
  P.luck = function () { return this.has('pim') ? K.luck : 1; };
  P.bondOf = function (id) { return 1 + K.bondStep * (this.bond[id] || 0); };

  function pick(rng, mix) { var tot = 0, k; for (k in mix) tot += mix[k]; var r = rng() * tot; for (k in mix) { r -= mix[k]; if (r <= 0) return k; } return 'grunt'; }
  P.startWave = function () {
    var F = this, b = F.base(), kind, i; F.wave++; F.wavesDone++;
    if (F.wave > K.wavesPerIsland) { F.ready = F.trial(); F.emit('ready', { pct: F.ready.pct, win: F.ready.win });      /* the server asks itself: would Auto win this boss now? */
      if (F.pushBoss === true || (F.pushBoss === 'ready' && F.ready.win) || F.wantBoss) { F.wantBoss = false; return F.startBoss(); } }
    if (F.wave > K.wavesPerIsland) F.wave = 1;
    if (F.wave === 1) { F.hero.hp = F.hero.max = F.life(); }
    do { kind = pick(F.rng, F.isl.mix); } while (kind === F.lastKind); F.lastKind = kind; var kd = KIND[kind]; F.queue = [];
    for (i = 0; i < kd.n; i++) F.queue.push({ kind: kind, hp: b.hp * kd.hp, max: b.hp * kd.hp, dmg: b.dmg * kd.dmg, period: kd.period, t: 0, beli: b.beli * kd.beli, enter: 0, crack: 0, spot: 0, burn: 0, stun: 0, wind: 0, bounty: false, rich: false, uid: ++F._uid });
    F.emit('wave', { n: F.wave, kind: kind, label: kd.label, answer: kd.answer, tip: kd.tip, has: kd.answer ? F.has(kd.answer) : true });
    if (F.rng() < F.luck() / K.richEvery) { var r = F.queue[0]; r.rich = true; r.beli *= K.richBeli; r.flee = K.richFlee; r.hp *= 1.5; r.max = r.hp; F.stats.drops.rich++; F.emit('rare', { what: 'rich', text: 'GOLD CARRIER! Catch him before he runs' }); }
    if (F.rng() < K.stowaway * F.luck()) { F.stats.drops.stowaway++; F.emit('rare', { what: 'stowaway', text: 'A STOWAWAY CAPTAIN! (secret boss: FIGHT or IGNORE)' }); }
    F.fill();
  };
  P.fill = function () { var F = this, n = 0; while (F.enemies.length < K.onDeck && F.queue.length) { var e = F.queue.shift(); e.enter = K.enter + K.enterGap * n++; e.t = e.period * (0.5 + 0.5 * F.rng()); F.enemies.push(e); F.emit('enter', { uid: e.uid, kind: e.kind, rich: e.rich }); } };
  P.startBoss = function () {
    var F = this, b = F.base(), B = K.boss; F.mode = 'boss'; F.queue = [];
    F.boss = { kind: 'boss', hp: b.hp * B.hp, max: b.hp * B.hp, dmg: b.dmg * B.blow, period: B.blowPeriod, t: B.blowPeriod, beli: b.beli * B.beli, enter: 2.2, crack: 0, spot: 0, burn: 0, stun: 0, wind: 0, sweepT: B.sweepPeriod, nukeT: B.nukeFirst, nuke: 0, nukeNeed: 0, age: 0, uid: ++F._uid };
    F.enemies = [F.boss]; F.emit('boss', { name: 'ISLAND BOSS', hp: F.boss.max });
  };
  P.trial = function () { var F = this, r = bossTrial({ seed: 1000 + F.isl.index, island: F.isl.index, crew: F.mates.map(function (m) { return m.id; }), atkLv: F.atkLv, lifeLv: F.lifeLv, bond: F.bond }); r.pct = Math.round(100 * (1 - r.left)); return r; };
  P.inRange = function () { return this.enemies.filter(function (e) { return e.enter <= 0 && e.hp > 0; }); };
  P.front = function () { var a = this.inRange(); return a.length ? a[0] : null; };

  /* every point of damage goes through here */
  P.hit = function (e, amount, src, o) {
    var F = this; o = o || {}; if (!e || e.hp <= 0) return 0;
    if (e.kind === 'dodger' && e.spot <= 0 && !o.sure && F.rng() < K.dodge) { F.emit('dodge', { uid: e.uid, src: src }); return 0; }
    var note = null;
    if (e.kind === 'shield' && e.crack <= 0 && !o.sure) { amount *= K.shieldTake; note = 'clang'; }
    if (e.spot > 0) { amount *= K.spotMult; note = note || 'spotted'; }
    if (e.kind === 'boss' && e.stun > 0) amount *= K.boss.stunTake;
    amount = Math.round(amount); e.hp -= amount; F.stats.dmg[src] = (F.stats.dmg[src] || 0) + amount;
    if (e.nuke > 0) { e.nukeNeed -= amount; if (e.nukeNeed <= 0) { e.nuke = 0; e.stun = K.boss.stun; e.nukeT = K.boss.nukeEvery; F.emit('break', { uid: e.uid, src: src }); } }
    F.emit('hit', { uid: e.uid, src: src, amount: amount, note: o.burn ? 'burn' : note, big: !!o.big });
    if (e.hp <= 0) F.kill(e, src);
    return amount;
  };
  P.kill = function (e, src) {
    var F = this, beli = e.beli * (e.bounty ? 2 : 1), i = F.enemies.indexOf(e); if (i >= 0) F.enemies.splice(i, 1);
    if (e.kind === 'boss') { F.bossWon++; F.stats.drops.chest++; var leg = F.rng() < K.boss.legend * F.luck(); if (leg) F.stats.drops.legend++; F.beli += beli; F.emit('bosswin', { beli: beli, secs: Math.round(e.age * 10) / 10, legend: leg, hpLeft: F.hero.hp / F.hero.max }); F.mode = 'won'; F.gap = 3; return; }
    F.kills++; F.call = Math.min(1, F.call + K.callPerKill); if (e.bounty) F.stats.bounty++; if (e.rich) F.stats.drops.richGot++;
    if (F.rng() < K.golden * F.luck()) { beli += e.beli * K.goldenBeli; F.stats.drops.golden++; F.emit('rare', { what: 'golden', text: 'GOLDEN POSTER! x' + K.goldenBeli }); }
    if (F.rng() < K.weapon * F.luck()) { F.stats.drops.weapon++; F.emit('rare', { what: 'weapon', weapon: rollWeapon(F.rng), text: '' }); }      /* THE lottery tail of a kill: a numbered weapon */
    F.beli += beli; F.emit('kill', { uid: e.uid, src: src, beli: Math.round(beli), rich: e.rich, bounty: e.bounty });
    F.fill();
    if (!F.enemies.length && !F.queue.length) F.endWave();
  };
  P.endWave = function () {
    var F = this; F.gap = K.waveGap; F.emit('waveclear', { n: F.wave });
    F.mates.forEach(function (m) { F.bondXp[m.id] = (F.bondXp[m.id] || 0) + 1; var lv = F.bond[m.id] || 0; if (F.bondXp[m.id] >= K.bondWaves * (lv + 1)) { F.bondXp[m.id] = 0; F.bond[m.id] = lv + 1; F.emit('bond', { id: m.id, level: lv + 1 }); } });
    if (F.rng() < K.scroll * F.luck()) { var m = F.mates[Math.floor(F.rng() * F.mates.length)]; F.stats.drops.scroll++; F.bondXp[m.id] = (F.bondXp[m.id] || 0) + 4; F.emit('rare', { what: 'scroll', id: m.id, text: CREW[m.id].name.toUpperCase() + ' FOUND A MOVE SCROLL' }); }
  };

  /* a mate's move. mult = 1 on its own timer, more inside a captain's call */
  P.mateMove = function (m, mult, called) {
    var F = this, c = CREW[m.id], A = F.atk() * F.bondOf(m.id) * mult, es = F.inRange(), e = es[0], did = { id: m.id, move: c.move, called: !!called };
    if (m.id === 'quill') { if (e) { var lim = (e.crack > 0 ? K.executeCracked : K.execute); if (e.kind !== 'boss' && e.hp / e.max < lim) { did.finish = true; F.stats.executed++; F.emit('move', did); F.hit(e, e.hp + 1, m.id, { sure: true, big: true }); return; } F.emit('move', did); F.hit(e, 1.25 * A, m.id); return; } }
    else if (m.id === 'oro') { F.emit('move', did); es.slice().forEach(function (x) { if (x.kind === 'shield' && x.crack <= 0) { F.stats.cracked++; F.emit('crack', { uid: x.uid }); } x.crack = K.crackSecs; F.hit(x, (x.burn > 0 ? 1.5 : 1) * 1.15 * A, m.id, { big: x.burn > 0, sure: false }); }); return; }
    else if (m.id === 'hale') { var h = Math.round(F.hero.max * K.healPct * F.bondOf(m.id) * mult), got = Math.min(h, F.hero.max - F.hero.hp); F.hero.hp += got; F.stats.heal += got; did.heal = got; F.mates.forEach(function (x) { if (x.down > 0) { x.down = 0; did.raised = x.id; } }); F.emit('move', did); return; }
    else if (m.id === 'tide') { F.hero.shell = K.shellSecs * (called ? 1.5 : 1); F.emit('move', did); return; }
    else if (m.id === 'brakka') { F.emit('move', did); F.mates.forEach(function (x) { if (x !== m) x.t += K.steam; }); for (var i = 0; i < F.hero.cd.length; i++) F.hero.cd[i] -= K.steam; if (e) F.hit(e, 1.5 * A, m.id); return; }
    else if (m.id === 'sorrel') { F.emit('move', did); es.forEach(function (x) { x.burn = K.burnSecs; x.burnA = K.burnPerSec * A; }); return; }
    else if (m.id === 'wren') { var tgt = es.filter(function (x) { return !x.bounty && x.kind !== 'boss'; }).sort(function (a, b) { return (b.rich ? 1e9 : 0) + b.hp - (a.rich ? 1e9 : 0) - a.hp; })[0] || e; F.emit('move', did); if (tgt) { if (tgt.kind !== 'boss') { tgt.bounty = true; tgt.flee = 1e9; F.emit('bounty', { uid: tgt.uid }); } F.hit(tgt, 0.9 * A, m.id); } return; }
    else if (m.id === 'pim') { F.emit('move', did); if (e) { if (e.spot <= 0) { F.stats.spotted++; F.emit('spot', { uid: e.uid }); } e.spot = K.spotSecs; F.hit(e, 0.8 * A, m.id, { sure: true }); } return; }
    F.emit('move', did);
  };
  /* does this mate want to act now, or hold the ready move for the right moment (at most 4 s)? This is what makes a mate look clever. */
  P.wants = function (m) {
    var F = this, es = F.inRange(); if (m.id === 'hale') return F.hero.hp < F.hero.max * K.healBelow || F.mates.some(function (x) { return x.down > 0; });
    if (m.id === 'tide') return F.enemies.some(function (e) { return e.wind > 0 || e.nuke > 0; });
    return es.length > 0;
  };
  P.fireCall = function (tapped) {
    var F = this; if (F.call < 1) return false; var mult = tapped ? K.callTap : 1; F.call = 0; F.callReady = 0; F.stats.calls++; if (tapped) F.stats.callsTapped++;
    F.emit('call', { tapped: !!tapped });
    F.mates.forEach(function (m) { if (m.down <= 0) F.mateMove(m, mult * 1.5, true); });
    F.inRange().slice().forEach(function (e) { F.hit(e, K.callHero * F.atk() * mult, 'hero', { big: true, sure: true }); });
    return true;
  };
  P.hurtHero = function (amount, heavy, from) {
    var F = this, front = F.mates[0], mid = F.mates[1];
    if (F.hero.shell > 0) { amount *= (1 - K.shellCut); F.stats.blocked++; F.emit('shell', { heavy: heavy }); if (heavy && from && from.hp > 0) { if (from.kind !== 'boss') from.stun = 2.5; F.hit(from, 2.5 * F.atk() * F.bondOf('tide'), 'tide', { big: true, sure: true }); } }   /* a heavy blow bounces off the shell */
    else if (front && front.down <= 0 && F.rng() < K.frontTakes) {                        /* the front mate takes it for you */
      if (heavy) { front.down = K.downSecs; F.stats.downs++; F.emit('down', { id: front.id }); amount *= 0.3; } else { F.emit('guard', { id: front.id }); return; }
    }
    amount = Math.round(amount); F.hero.hp -= amount; F.emit('hurt', { amount: amount, heavy: heavy });
  };

  P.step = function () {
    var F = this, dt = K.dt, i, e, m; F.t += dt;
    if (F.mode === 'won' || F.mode === 'lost') { F.gap -= dt; if (F.gap <= 0) { if (F.mode === 'won') F.setIsland(F.isl.index + (F.o.stay ? 0 : 1)); else { F.mode = 'farm'; F.wave = Math.max(0, K.wavesPerIsland - K.washBack); F.enemies = []; F.boss = null; } F.heroReset(); F.gap = 0.5; } return; }
    if (!F.enemies.length && !F.queue.length) { F.gap -= dt; if (F.gap <= 0) F.startWave(); return; }
    /* statuses */
    F.hero.shell = Math.max(0, F.hero.shell - dt);
    for (i = F.enemies.length - 1; i >= 0; i--) { e = F.enemies[i]; if (e.enter > 0) { e.enter -= dt; continue; } e.crack = Math.max(0, e.crack - dt); e.spot = Math.max(0, e.spot - dt); e.stun = Math.max(0, e.stun - dt);
      if (e.burn > 0) { e.burn -= dt; e._b = (e._b || 0) + e.burnA * dt; if (e._b >= e.burnA * 0.5) { var b = e._b; e._b = 0; F.hit(e, b, 'sorrel', { sure: true, burn: true }); if (e.hp <= 0) continue; } }
      if (e.rich && e.flee < 1e8) { e.flee -= dt; if (e.flee <= 0) { F.enemies.splice(i, 1); F.emit('fled', { uid: e.uid }); F.fill(); if (!F.enemies.length && !F.queue.length) F.endWave(); } } }
    var es = F.inRange();
    /* hero: blows and the three build skills, by themselves */
    if (es.length) { F.hero.t -= dt; for (i = 0; i < K.skills.length; i++) F.hero.cd[i] -= dt;
      if (F.hero.t <= 0) { F.hero.t += K.heroPeriod; var used = false;
        for (i = K.skills.length - 1; i >= 0 && !used; i--) if (F.hero.cd[i] <= 0) { var s = K.skills[i]; F.hero.cd[i] = s.cd; used = true; F.emit('skill', { id: s.id, name: s.name });
          if (s.all) es.slice().forEach(function (x) { F.hit(x, s.mult * F.atk(), 'hero', { big: true }); }); else { e = es[0]; if (s.stun && e.kind !== 'boss') e.stun = s.stun; F.hit(e, s.mult * F.atk(), 'hero', { big: true }); } }
        if (!used) { F.emit('blow', {}); F.hit(es[0], F.atk(), 'hero'); } } }
    /* mates, each on its own timer */
    for (i = 0; i < F.mates.length; i++) { m = F.mates[i]; if (m.down > 0) { m.down -= dt; if (m.down <= 0) F.emit('up', { id: m.id }); continue; }
      var per = CREW[m.id].period * SLOT[m.slot].speed; m.t += dt;
      if (m.t >= per) { if (F.wants(m) || m.t >= per + 4) { if (F.inRange().length || m.id === 'hale' || m.id === 'tide') { m.t = 0; F.call = Math.min(1, F.call + K.callPerMove); F.mateMove(m, 1, false); } } } }
    /* enemies */
    es = F.inRange();
    for (i = 0; i < es.length; i++) { e = es[i]; if (e.hp <= 0) continue; if (e.kind === 'boss') { F.bossStep(e, dt); continue; } if (e.stun > 0) continue;
      if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) F.hurtHero(e.dmg, true, e); continue; }
      e.t -= dt; if (e.t <= 0) { e.t += e.period; if (e.kind === 'brute') { e.wind = 1.2; F.emit('tell', { uid: e.uid, secs: 1.2, heavy: true }); } else { F.emit('foeblow', { uid: e.uid }); F.hurtHero(e.dmg, false, e); } } }
    /* the captain's call */
    if (F.call >= 1) { F.callReady += dt; if (F.callReady <= dt * 1.5) F.emit('callready', {});
      if (F.wantCall) { F.wantCall = false; F.fireCall(true); }
      else if (F.auto) { var b2 = F.boss; if (F.mode === 'boss' && b2) { if (b2.nuke > 0 && b2.nuke <= K.boss.nukeWind - 1.5) F.fireCall(false); } else if (F.callReady >= K.callAutoDelay && F.inRange().length) F.fireCall(false); } }
    else F.wantCall = false;
    if (F.hero.hp <= 0 && F.mode !== 'lost') F.lose('down');
  };
  P.bossStep = function (e, dt) {
    var F = this, B = K.boss; e.age += dt; if (e.age >= B.escape) return F.lose('escaped'); if (e.stun > 0) return;
    var rage = 1 + B.enrage * Math.floor(e.age / B.enrageEvery);
    if (e.nuke > 0) { e.nuke -= dt; if (e.nuke <= 0) { e.nukeT = B.nukeEvery; F.emit('nuke', {}); var a = F.hero.max * B.nukePct * rage, sh = F.hero.shell > 0; if (sh) { a *= (1 - K.shellCut); F.stats.blocked++; } else F.mates.forEach(function (m) { if (m.slot < 2 && m.down <= 0) { m.down = K.downSecs; F.stats.downs++; F.emit('down', { id: m.id }); } }); F.hero.hp -= Math.round(a); F.emit('hurt', { amount: Math.round(a), heavy: true, shell: sh }); } return; }
    if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) F.hurtHero(e.dmg * B.sweep / B.blow * rage, true, e); return; }
    e.nukeT -= dt; if (e.nukeT <= 0) { e.nuke = B.nukeWind; e.nukeNeed = e.max * B.nukeBreak; F.emit('nukewind', { secs: B.nukeWind, need: Math.round(e.nukeNeed) }); return; }
    e.sweepT -= dt; if (e.sweepT <= 0) { e.sweepT = B.sweepPeriod; e.wind = 1.2; F.emit('tell', { uid: e.uid, secs: 1.2, heavy: true }); F.emit('sweep', {}); return; }
    e.t -= dt; if (e.t <= 0) { e.t += e.period; F.emit('foeblow', { uid: e.uid }); F.hurtHero(e.dmg * rage, false, e); }
  };
  P.lose = function (why) {
    var F = this, b = F.boss; if (F.mode === 'boss') { F.bossLost++; F.emit('bossloss', { why: why, bossLeft: b ? Math.max(0, b.hp / b.max) : 0 }); } else F.emit('washed', {});
    F.mode = 'lost'; F.gap = K.lossPause; F.enemies = []; F.queue = [];
  };
  P.drain = function () { var e = this.ev; this.ev = []; return e; };

  /* THE HONEST NEXT STEP. After a lost boss the server replays the SAME fight (same seed) on Auto with one change at a time and names the first change that wins.
     Returns { text, change } or the size of the gap. Cheap: one boss fight is at most 800 steps. */
  function bossTrial(o) { var F = new Fight({ seed: o.seed, island: o.island, crew: o.crew, atkLv: o.atkLv, lifeLv: o.lifeLv, bond: Object.assign({}, o.bond), auto: true }); F.heroReset(); F.startBoss(); F.boss.enter = 0; F.ev = []; var n = 0; while (F.mode === 'boss' && n++ < 1200) F.step(); return { win: F.mode === 'won', left: F.boss ? Math.max(0, F.boss.hp / F.boss.max) : 0, secs: F.boss ? F.boss.age : 0 }; }
  function advise(o, owned) {
    var tries = [], c = o.crew, i, j;
    for (i = 0; i < 3; i++) for (j = i + 1; j < 3; j++) { var sw = c.slice(); sw[i] = c[j]; sw[j] = c[i]; tries.push({ crew: sw, text: 'PUT ' + CREW[c[j]].name.toUpperCase() + ' IN THE ' + SLOT[i].name + ' SLOT' }); }
    (owned || CREW_IDS).forEach(function (id) { if (c.indexOf(id) < 0) for (i = 2; i >= 0; i--) { var nw = c.slice(); nw[i] = id; tries.push({ crew: nw, text: 'BRING ' + CREW[id].name.toUpperCase() + ' (' + CREW[id].job + ') INSTEAD OF ' + CREW[c[i]].name.toUpperCase() }); } });
    for (i = 0; i < tries.length; i++) { var r = bossTrial(Object.assign({}, o, { crew: tries[i].crew })); if (r.win) return { text: tries[i].text, crew: tries[i].crew, kind: 'crew' }; }
    for (i = 1; i <= 12; i++) { if (bossTrial(Object.assign({}, o, { atkLv: o.atkLv + i, lifeLv: o.lifeLv + i })).win) return { text: 'YOU NEED +' + i + ' ATTACK AND +' + i + ' LIFE LEVELS', levels: i, kind: 'levels' }; }
    return { text: 'THIS BOSS IS FAR ABOVE YOU: FARM THIS ISLAND (about +13 levels)', kind: 'far' };
  }

  var API = { CREW: CREW, CREW_IDS: CREW_IDS, SLOT: SLOT, KIND: KIND, ISLANDS: ISLANDS, K: K, Fight: Fight, RNG: RNG, island: island, bossTrial: bossTrial, advise: advise };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.LOOPA = API;
})(this);
