/* CORE2 variant E "HORDE" (brief 062 + addendum 93). The idea: a lawnmower. 8-14 small enemies run in as a crowd, basic attacks cleave 2-3,
   every card clears a clump, bodies fly. Tougher enemies (full size, HP bars) are mixed in; when one is low it shows FINISH and the next card
   plays its full kill clip on the whole clump (FINISHER).
   World: 640 x 360 art px (one art px = 2, 3 or 4 screen px: the SIZE switch; hero 16 / 24 / 32 % of the screen height).
   Card skills are the swarm clips (dojo engine, 256 x 144) drawn into the world 1:1 at the place where their hero stands on our hero.
   The boss is an M2 boss loop (its own 320 x 180 world) shown full screen. Every number is a knob in KN. Nothing outside this folder is edited. */
(function () {
  'use strict';
  var KN = {
    heroHP: 1000, heal: 0.35, secondWind: 0.15,
    swing: 0.36, cleave: 3, reach: 50, basic: [22, 34], crit: 0.12,
    fodder: { hp: [24, 40], spd: [100, 125], dmg: 16, wind: 0.22, reach: 30, coins: 1 },
    brute: { hp: [130, 160], spd: [62, 70], dmg: 45, wind: 0.6, reach: 34, coins: 4 },
    elite: { hp: [300, 300], spd: [55, 55], dmg: 70, wind: 0.8, reach: 36, coins: 10 },
    waves: [14, 15, 16, 17], waveGrow: 3, onScreenMax: 14, clumpEvery: 0.8, finishAt: 0.35,
    cards: [ { slot: 'WEAPON', word: 'KEEL', key: 's1/keelS', icon: 'sword', col: '#FFB03C', charge: 7, dmg: 70 },
             { slot: 'STYLE', word: 'SMOKE', key: 's2/smokefan_s', icon: 'fist', col: '#C9C2D8', charge: 8, dmg: 65 },
             { slot: 'FRUIT', word: 'QUAKE', key: 's3/quakeS', icon: 'fruit', col: '#5FD4FF', charge: 10, dmg: 80 },
             { slot: 'ULT', word: 'SKYFIRE', key: 's2/skyfire_s', icon: 'ult', col: '#FF2E63', charge: 16, dmg: 170, ult: 1 } ],
    newCard: { slot: 'WEAPON', word: 'SNUFF', key: 's1/lanternS', icon: 'sword', col: '#FFE27A', charge: 7, dmg: 80 },
    killCharge: 0.01, autoDelay: 1.5, clumpW: 170,
    bossHP: 2600, bossHit: 34, bossTrickDmg: 260, bosses: ['hoard', 'beacon', 'hourglass'],
    reward: 'm6/sky_tear'
  };
  var SW = 1280, SH = 720, WW = 640, WH = 360, HXW = 192, GYW = 299, COX = 100, COY = 173;
  var scr = document.getElementById('scr'), D = scr.getContext('2d'), lab = document.getElementById('lab');
  var bgC = document.createElement('canvas'); bgC.width = WW; bgC.height = WH; var BG = bgC.getContext('2d');
  var fgC = document.createElement('canvas'); fgC.width = WW; fgC.height = WH; var X = fgC.getContext('2d');
  var bossC = document.createElement('canvas'); bossC.width = SW; bossC.height = SH; var BX = bossC.getContext('2d');
  [D, BG, X, BX].forEach(function (g) { g.imageSmoothingEnabled = false; });
  var T0 = performance.now(), LOG = [], P, E;
  function now() { return (performance.now() - T0) / 1000; }
  function log(e, v) { LOG.push({ t: +now().toFixed(2), g: +(G.t || 0).toFixed(2), e: e, v: v }); }   /* t = wall seconds from page open; g = fight seconds (game clock, 1x) */
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function R(v) { return Math.round(v); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ------------------------------------------------------------ fit the 1280 x 720 stage into the window */
  function fit() { var k = Math.min(innerWidth / SW, innerHeight / SH); scr.style.transform = 'translate(' + R((innerWidth - SW * k) / 2) + 'px,' + R((innerHeight - SH * k) / 2) + 'px) scale(' + k + ')'; G.fitK = k; }
  addEventListener('resize', fit);

  /* ------------------------------------------------------------ state */
  var G = { ready: false, fitK: 1, size: 1, sizes: [2, 3, 4], speed: 1, auto: true, sea: 1, wave: 1, coins: 0, coinShow: 0, coinBump: 0,
    hero: { hp: KN.heroHP, x: HXW, swingT: 0, anim: 'idle', at: 0, flinch: 0, lunge: 0, sw: 0 }, foes: [], bodies: [], coinsF: [], nums: [], words: [], fx: [],
    spawnLeft: 0, spawnT: 0, mode: 'fight', clip: null, boss: null, reward: null, cards: [], t: 0, shake: 0, youT: 0, handShown: false, lastKill: 0, newCardT: -9, kills: 0 };
  function scale() { return G.sizes[G.size]; }
  function view() { var s = scale(), vw = SW / s, vh = SH / s; return { s: s, w: vw, h: vh, x: R(clamp(HXW - 0.3 * vw, 0, WW - vw)), y: R(clamp(GYW - 0.83 * vh, 0, WH - vh)) }; }

  /* ------------------------------------------------------------ the background: the dojo clip deck, tiled, so the clip window has no seam */
  function deckTile(pal) {
    var p = E.PAL[pal] || E.PAL.deck, Wt = 280, c = document.createElement('canvas'); c.width = Wt; c.height = 168; var b = c.getContext('2d'), i, o = -12;
    b.fillStyle = p.sky; b.fillRect(0, 0, Wt, 168); b.fillStyle = p.sky2; b.fillRect(0, 60 + o, Wt, 40); b.fillStyle = p.sky3; b.fillRect(0, 88 + o, Wt, 22);
    b.fillStyle = p.sea; b.fillRect(0, 110 + o, Wt, 20); b.fillStyle = p.seaL; for (i = 0; i < 30; i++) b.fillRect((i * 37) % Wt, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = p.rail; b.fillRect(0, 124 + o, Wt, 6); b.fillStyle = p.post; for (i = 0; i < Wt; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 116 + o, Wt, 2);
    b.fillStyle = p.under; b.fillRect(0, 130 + o, Wt, 12);
    b.fillStyle = p.deck; b.fillRect(0, 142 + o, Wt, 80); b.fillStyle = p.deckL; b.fillRect(0, 142 + o, Wt, 2); b.fillStyle = p.deckD; for (i = 0; i < 8; i++) b.fillRect(0, 148 + o + i * 7, Wt, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % Wt, 148 + o + (i % 8) * 7, 1, 7);
    b.fillStyle = p.star; for (i = 0; i < 18; i++) b.fillRect((i * 71 + 13) % Wt, 6 + (i * 17) % 40, 1, 1);
    return { c: c, p: p };
  }
  function paintBG() {
    var t = deckTile('deck'), p = t.p, ty = COY - 12; BG.fillStyle = p.sky; BG.fillRect(0, 0, WW, WH);
    for (var i = 0; i < 18; i++) { BG.fillStyle = p.star; BG.fillRect((i * 97 + 31) % WW, 20 + (i * 41) % 120, 1, 1); }
    BG.fillStyle = '#E8D8A8'; BG.fillRect(470, 60, 14, 14); BG.fillStyle = p.sky; BG.fillRect(466, 58, 9, 12);   /* a moon */
    for (var k = -1; k < 3; k++) BG.drawImage(t.c, COX - 12 + k * 280, ty);
    BG.fillStyle = p.deck; BG.fillRect(0, ty + 168, WW, WH - ty - 168); BG.fillStyle = p.deckD; for (var y = ty + 168 + 4; y < WH; y += 7) BG.fillRect(0, y, WW, 1);
  }

  /* ------------------------------------------------------------ figures */
  var HALF = {};
  function half(h) { if (HALF[h.id]) return HALF[h.id]; var o = {}; for (var q in h) o[q] = h[q]; o.half = true; o.id = h.id + '_e'; return (HALF[h.id] = o); }
  var FODDER = ['m1_powder', 'm1_tin', 'm1_grunt', 'm1_hermit', 'm1_kelp'], BRUTE = ['m1_brawler', 'm1_barnacle', 'm1_puffer'], ELITE = ['m1_chief'];
  function handleFor(kind) { var ids = kind === 'fodder' ? FODDER : kind === 'brute' ? BRUTE : ELITE, h = E.foeH(ids[Math.floor(Math.random() * ids.length)]); return kind === 'fodder' ? half(h) : h; }
  function len(h, a) { return Math.max(1, P.len(h, a)); }
  function spr(h, anim, tick, flip, mode) { return E.spr(h, anim, tick, flip, flip ? '' : E.TRAIL, mode || ''); }
  function put(img, x, y, ctx) { (ctx || X).drawImage(img, R(x) - 100, R(y) - 130); }
  function shadow(x, w) { X.fillStyle = 'rgba(20,10,20,0.45)'; X.fillRect(R(x - w / 2), GYW - 1, R(w), 3); X.fillRect(R(x - w / 2 + 2), GYW + 2, R(w - 4), 1); }

  /* ------------------------------------------------------------ enemies */
  function spawnFoe(kind, x) { var k = KN[kind], h = handleFor(kind), hp = R(rnd(k.hp[0], k.hp[1])); var f = { kind: kind, h: h, x: x, lane: [-7, 0, 7][Math.floor(Math.random() * 3)], hp: hp, max: hp, spd: rnd(k.spd[0], k.spd[1]), st: 'run', t: 0, at: 0, flash: 0, kb: 0, id: Math.random() };
    G.foes.push(f); return f; }
  function spawnClump() {
    var v = view(), n = Math.min(G.spawnLeft, R(rnd(3, 5))), x0 = Math.min(v.x + v.w + 8, HXW + 236);
    for (var i = 0; i < n; i++) { var kind = 'fodder'; if (G.wave >= 2 && Math.random() < 0.2) kind = 'brute'; if (G.wave >= 3 && !G.eliteDone && Math.random() < 0.15) { kind = 'elite'; G.eliteDone = true; } spawnFoe(kind, x0 + i * 13 + rnd(0, 8)); }
    G.spawnLeft -= n;
  }
  function startWave(n) { G.wave = n; G.eliteDone = false; var base = KN.waves[(n - 1) % 5] || KN.waves[KN.waves.length - 1]; G.spawnLeft = base + KN.waveGrow * (G.sea - 1); G.spawnT = 0.2; log('wave', n); }
  function bw(f) { return f.kind === 'fodder' ? 14 : 26; }
  function front() { var best = null; G.foes.forEach(function (f) { if (f.st !== 'dead' && (!best || f.x < best.x)) best = f; }); return best; }

  function killFoe(f, power, fin) {
    if (f.st === 'dead') return; f.st = 'dead'; f.hp = 0; G.kills++; log('kill', f.kind === 'fodder' ? 1 : f.kind === 'brute' ? 2 : 3); G.lastKill = G.t;
    var p = power || 1, b = { h: f.h, x: f.x, y: GYW + f.lane, vx: rnd(150, 260) * p + (f.kind === 'fodder' ? 60 : 0), vy: -rnd(170, 290) * (f.kind === 'fodder' ? 1.1 : 0.8) * Math.min(1.4, p), t: 0, big: f.kind !== 'fodder' };
    G.bodies.push(b); var n = KN[f.kind].coins * (fin ? 3 : 1); for (var i = 0; i < n; i++) G.coinsF.push({ x: f.x, y: GYW - 14, vx: rnd(-50, 70), vy: -rnd(120, 220), t: -i * 0.03, land: false });
    G.cards.forEach(function (c) { c.ch = Math.min(1, c.ch + KN.killCharge); });
    if (f.kind !== 'fodder') G.shake = Math.max(G.shake, 0.12);
  }
  function hurtFoe(f, d, o) { if (f.st === 'dead') return; o = o || {}; f.hp -= d; f.flash = 0.09; f.kb = o.kb || 3; num(f.x, GYW - (f.kind === 'fodder' ? 34 : 64) + f.lane, d, o.col || '#FFF4D8', o.size || 1); G.fx.push({ k: 'spark', x: f.x - 4, y: GYW - (f.kind === 'fodder' ? 16 : 30), t: 0 });
    if (f.hp <= 0) killFoe(f, o.power, o.fin); }

  /* ------------------------------------------------------------ hero */
  function hurtHero(d) { var h = G.hero; h.hp -= d; h.flinch = 0.16; num(h.x, GYW - 66, d, '#FF5A4A', 1, true); log('hurt', d);
    if (h.hp <= KN.heroHP * KN.secondWind) { h.hp = KN.heroHP; G.words.push({ s: 'SECOND WIND', x: h.x, y: GYW - 90, t: 0, col: '#8CFF9A', size: 46 }); G.fx.push({ k: 'wind', t: 0 }); log('special', 'second_wind'); } }
  function heroSwing() {
    var h = G.hero, inReach = G.foes.filter(function (f) { return f.st !== 'dead' && f.x - h.x <= KN.reach; }).sort(function (a, b) { return a.x - b.x; });
    if (!inReach.length) return false;
    h.swingT = 0; h.sw++; var hits = inReach.slice(0, Math.random() < 0.5 ? KN.cleave : KN.cleave - 1);
    hits.forEach(function (f, i) { var crit = Math.random() < KN.crit, d = R(rnd(KN.basic[0], KN.basic[1]) * (crit ? 2.2 : 1)); hurtFoe(f, d, { col: crit ? '#FFD23C' : '#FFF4D8', size: crit ? 1.5 : 1, kb: 4 }); log('hit', d); });
    G.fx.push({ k: 'arc', x: h.x + 10, y: GYW - 24, t: 0, w: hits.length, flip: h.sw % 2 });
    return true;
  }

  /* ------------------------------------------------------------ numbers and words (drawn on the screen, in world positions) */
  function num(x, y, n, col, size, hero) { var near = G.nums.filter(function (o) { return o.t < 0.45 && Math.abs(o.x - x) < 16 && !!o.hero === !!hero; }).length; G.nums.push({ x: x + (near % 2 ? 8 : -4), y: y - near * 9, s: String(n), col: col, size: size || 1, t: 0, hero: hero }); }

  /* ------------------------------------------------------------ cards */
  function setupCards() { G.cards = KN.cards.map(function (c, i) { return { def: c, ch: i === 0 ? 0.65 : i === 1 ? 0.25 : 0.1, full: 0, shake: 0, fired: 0, msg: 0 }; }); }
  function clipInfo(key) { var sp = key.split('/'), c = E.get(sp[0], sp[1]), segs = c.segs.filter(function (s) { return s.kind === 'hit'; }).map(function (s) { return c.realOf(s.s); }), kills = c.kills.map(function (g) { return c.realOf(g); }), kill = kills.length ? kills[0] : c.realDur();
    var pre = segs.filter(function (r) { return r < kill - 30; }); return { real: c.realDur(), segs: segs, kill: kill, split: pre.length > 0, pre: pre }; }
  function fire(i, why) {
    var c = G.cards[i]; if (!c || c.ch < 1) { if (c) { c.shake = 0.3; c.msg = 0.9; } return false; }
    if (G.mode !== 'fight' && G.mode !== 'boss') return false;
    if (G.clip) { c.queued = true; return true; }
    c.ch = 0; c.full = 0; c.fired++; c.queued = false; log('card', c.def.word);
    if (G.mode === 'boss') { bossCard(c); return true; }
    var h = G.hero, clump = G.foes.filter(function (f) { return f.st !== 'dead' && f.x - h.x < KN.clumpW; });
    var low = clump.filter(function (f) { return f.kind !== 'fodder' && f.hp <= f.max * KN.finishAt; }), info = clipInfo(c.def.key), fin = low.length > 0;
    var full = fin || c.def.ult || !info.split, end = full ? info.real : info.kill - 30;
    var target = clump.filter(function (f) { return f.kind !== 'fodder'; }).sort(function (a, b) { return a.x - b.x; })[0] || clump[0] || null;
    var hits = full ? info.segs.concat([info.kill]) : info.pre; if (!hits.length) hits = [Math.min(end - 10, info.kill)];
    G.clip = { key: c.def.key, t: 0, end: end, full: full, fin: fin, card: c, clump: clump, target: target, hits: hits.map(function (r) { return { r: r, done: false }; }), killsAtStart: G.kills, col: c.def.col };
    if (fin) { log('special', 'finisher'); G.words.push({ s: 'FINISHER!', x: h.x + 60, y: GYW - 120, t: 0, col: '#FFD23C', size: 64 }); }
    return true;
  }
  function clipHit(cl, k, n) {
    var d = cl.card.def.dmg, last = k === n - 1;
    cl.clump.forEach(function (f) { if (f.st === 'dead') return;
      if (cl.fin && last) { killFoe(f, 1.4, true); return; }
      var dd = R(d * (cl.full && last ? 1.4 : 1) * rnd(0.9, 1.1)); hurtFoe(f, dd, { col: cl.col, size: 1.6, kb: 8, power: 1.3, fin: cl.fin }); });
    G.shake = Math.max(G.shake, 0.2);
  }
  function endClip() {
    var cl = G.clip; G.clip = null; var killed = G.kills - cl.killsAtStart; if (killed >= 4) { log('special', 'clump_clear'); G.words.push({ s: 'x' + killed, x: G.hero.x + 90, y: GYW - 100, t: 0, col: '#FFD23C', size: 72 }); }
    if (cl.onEnd) cl.onEnd();
  }

  /* ------------------------------------------------------------ the boss (M2 loop, full screen) */
  function bossWrap(id) { var B = M2.get(id), w = Object.create(B); w.scene = function (t) { var o = B.scene ? (B.scene(t) || {}) : {}; o.noHud = true; return o; }; w.text = function () { return []; }; return w; }
  function startBoss() {
    var id = KN.bosses[(G.sea - 1) % KN.bosses.length], B = M2.get(id);
    G.mode = 'boss'; G.foes = []; G.bodies = []; G.boss = { id: id, B: B, W: bossWrap(id), t: 0, hp: KN.bossHP * (1 + 0.5 * (G.sea - 1)), max: KN.bossHP * (1 + 0.5 * (G.sea - 1)), name: B.name, swing: 0, hurt: false, dying: false, fx: [] };
    log('boss_in', B.name);
  }
  function bossCard(c) { var b = G.boss, d = R(c.def.dmg * 4.2 * rnd(0.9, 1.1)); b.hp -= d; b.fx.push({ k: 'card', col: c.def.col, icon: c.def.icon, d: d, t: 0 }); }
  function tickBoss(dt) {
    var b = G.boss, B = b.B, k = B.keys, loopA = k.enter + 400; b.t += dt * 1000;
    var tr = k.trick; if (!b.hurt && b.t >= tr) { b.hurt = true; hurtHero(KN.bossTrickDmg); G.shake = 0.3; }
    if (!b.dying) {
      if (b.t > k.enter) { b.swing += dt; if (b.swing >= KN.swing * 1.1) { b.swing = 0; var d = R(KN.bossHit * rnd(0.85, 1.25)); b.hp -= d; log('hit', d); b.fx.push({ k: 'hit', d: d, t: 0, x: rnd(-30, 30), y: rnd(-30, 20) }); } }
      if (b.hp <= 0) { b.hp = 0; b.dying = true; b.t = Math.max(b.t, k.brk); G.shake = 0.4; }
      else if (b.t >= k.brk - 100) { b.t = loopA; b.hurt = false; }
    } else if (b.t >= B.dur - 200) { log('boss_dead', b.name); G.coins += 250 * G.sea; G.coinBump = 0.4; G.mode = 'fight'; G.boss = null; startReward(); }
    b.fx.forEach(function (f) { f.t += dt; }); b.fx = b.fx.filter(function (f) { return f.t < 0.9; });
  }

  /* ------------------------------------------------------------ the reward moment, then a NEW skill lands on a card */
  function startReward() {
    G.mode = 'reward'; var info = clipInfo(KN.reward);
    G.clip = { key: KN.reward, t: 0, end: info.real, full: true, fin: false, card: null, clump: [], hits: [], killsAtStart: G.kills, col: '#FF6FA8', reward: true,
      onEnd: function () { log('reward', 'DAWNSPLITTER'); G.coins += 120; G.coinBump = 0.4; var slot = 0; G.cards[slot] = { def: KN.newCard, ch: 1, full: 0, shake: 0, fired: 0, msg: 0, isNew: 1 }; G.newCardT = G.t; log('special', 'new_skill'); G.sea++; G.mode = 'fight'; G.seaT = G.t; startWave((G.sea - 1) * 5 + 1); } };
  }

  /* ------------------------------------------------------------ update */
  function update(dt) {
    G.t += dt; var h = G.hero;
    G.cards.forEach(function (c, i) { if (c.ch < 1) { c.ch = Math.min(1, c.ch + dt / c.def.charge); if (c.ch >= 1) c.full = 0; } else c.full += dt; c.shake = Math.max(0, c.shake - dt); c.msg = Math.max(0, c.msg - dt);
      if (G.auto && c.ch >= 1 && c.full >= KN.autoDelay && !G.clip && (G.mode === 'fight' && G.foes.filter(function (f) { return f.st !== 'dead' && f.x - h.x < (c.full > 4 ? KN.clumpW : 80); }).length >= (c.full > 4 ? 1 : 2) || G.mode === 'boss' && G.boss && !G.boss.dying && G.boss.t > G.boss.B.keys.enter)) fire(i, 'auto');
      if (c.queued && !G.clip) fire(i, 'queue'); });
    G.shake = Math.max(0, G.shake - dt); G.coinBump = Math.max(0, G.coinBump - dt);
    h.flinch = Math.max(0, h.flinch - dt);
    if (G.clip) { var cl = G.clip; cl.t += dt * 1000;
      /* the clump is pulled in round the skill's target spot (the clip's own foe stands at world x 236) and held there */
      cl.clump.forEach(function (f, i) { if (f.st === 'dead' || f === cl.target) return; var tx = 240 + Math.floor(i / 3) * 0.75 * 2 * bw(f) + (i % 3) * 4; f.x += (tx - f.x) * Math.min(1, dt * 9); }); var n = cl.hits.length; cl.hits.forEach(function (hh, k) { if (!hh.done && cl.t >= hh.r) { hh.done = true; clipHit(cl, k, n); } }); if (cl.t >= cl.end) endClip(); }
    else if (G.mode === 'boss') tickBoss(dt);
    else if (G.mode === 'fight') {
      if (G.spawnLeft > 0) { G.spawnT -= dt; if (G.spawnT <= 0 && G.foes.filter(function (f) { return f.st !== 'dead'; }).length < KN.onScreenMax - 3) { spawnClump(); G.spawnT = KN.clumpEvery; } }
      h.swingT += dt; if (h.swingT >= KN.swing) { if (!heroSwing()) h.swingT = KN.swing; }
      /* crowd movement: everyone runs at the hero, the front stops at its reach, the rest queue behind */
      var live = G.foes.filter(function (f) { return f.st !== 'dead'; }).sort(function (a, b) { return a.x - b.x; });
      live.forEach(function (f, i) { var k = KN[f.kind], stop = h.x + k.reach + (f.kind !== 'fodder' ? 4 : 0); if (i > 0) { for (var q = i - 1; q >= 0; q--) { var ah = live[q]; if (ah.lane === f.lane) { stop = Math.max(stop, ah.x + 0.75 * (bw(ah) + bw(f))); break; } } }
        f.t += dt; f.flash = Math.max(0, f.flash - dt); if (f.kb > 0) { f.x += f.kb * 20 * dt; f.kb = Math.max(0, f.kb - dt * 30); }
        if (f.st === 'run') { if (f.x > stop) f.x = Math.max(stop, f.x - f.spd * dt); if (f.x - h.x <= k.reach + 30) { f.at -= dt; if (f.at <= 0) { f.st = 'wind'; f.t = 0; G.winds = (G.winds || 0) + 1; } } }
        else if (f.st === 'wind') { if (f.t >= k.wind) { f.st = 'strike'; f.t = 0; hurtHero(R(k.dmg * rnd(0.85, 1.15))); } }
        else if (f.st === 'strike') { if (f.t >= 0.3) { f.st = 'run'; f.at = rnd(0.4, 1.0); } } });
      G.foes = G.foes.filter(function (f) { return f.st !== 'dead'; });
      var nx = G.wave + 1; if (G.spawnLeft <= 0 && (!G.foes.length || (G.foes.length <= 3 && nx % 5 !== 0))) { h.hp = Math.min(KN.heroHP, h.hp + KN.heroHP * KN.heal); if (nx % 5 === 0) { if (!G.m2) G.spawnLeft = 3; else { G.wave = nx; log('wave', nx); startBoss(); } } else startWave(nx); }
    }
    /* bodies, coins, fx */
    G.bodies.forEach(function (b) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 520 * dt; }); G.bodies = G.bodies.filter(function (b) { return b.t < 1.6 && b.y < GYW + 30; });
    G.coinsF.forEach(function (c) { c.t += dt; if (c.t < 0) return; if (!c.fly) { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 600 * dt; if (c.y > GYW - 2) { c.y = GYW - 2; c.vy *= -0.4; c.vx *= 0.6; } if (c.t > 0.5) { c.fly = 0; var v = view(); c.sx = (c.x - v.x) * v.s; c.sy = (c.y - v.y) * v.s; } } else c.fly += dt * 2.2; if (c.fly === 0) c.fly = 0.0001; if (c.fly >= 1 && !c.got) { c.got = 1; G.coins += 1; G.coinBump = 0.15; } });
    G.coinsF = G.coinsF.filter(function (c) { return !c.got; });
    G.nums.forEach(function (n) { n.t += dt; }); G.nums = G.nums.filter(function (n) { return n.t < 0.8; });
    G.words.forEach(function (w) { w.t += dt; }); G.words = G.words.filter(function (w) { return w.t < 1.3; });
    G.fx.forEach(function (f) { f.t += dt; }); G.fx = G.fx.filter(function (f) { return f.t < (f.k === 'wind' ? 0.6 : 0.25); });
    G.coinShow += (G.coins - G.coinShow) * Math.min(1, dt * 10); if (Math.abs(G.coins - G.coinShow) < 0.5) G.coinShow = G.coins;
  }

  /* ------------------------------------------------------------ draw */
  function drawWorld(v) {
    X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, WW, WH); var h = G.hero, inClip = !!G.clip;
    var list = G.foes.slice().sort(function (a, b) { return a.lane - b.lane; });
    list.forEach(function (f) { if (inClip && f === G.clip.target && !G.clip.reward) return; shadow(f.x, f.kind === 'fodder' ? 10 : 18);
      if (f.kind === 'elite') { X.fillStyle = 'rgba(122,63,208,0.35)'; X.fillRect(R(f.x - 16), GYW - 2, 32, 5); }
      var anim = 'walkin', tick = Math.floor(f.t * 10), mode = '';
      if (f.st === 'wind') { anim = 'windup'; tick = Math.min(len(f.h, 'windup') - 1, Math.floor(f.t / KN[f.kind].wind * len(f.h, 'windup'))); if (f.t > KN[f.kind].wind * 0.5 && Math.floor(f.t * 14) % 2) mode = 'tint:#FF4030:0.55'; }
      else if (f.st === 'strike') { anim = 'attack'; tick = Math.min(len(f.h, 'attack') - 1, Math.floor(f.t * 20)); }
      else if (inClip) { anim = 'idle'; tick = 0; }
      else if (Math.abs(f.x - (h.x + KN[f.kind].reach)) < 14 || f.st !== 'run') { anim = 'idle'; tick = Math.floor(f.t * 6); }
      tick = tick % len(f.h, anim); if (f.flash > 0 && !mode) mode = 'tint:#FFE0C0:0.45';
      put(spr(f.h, anim, tick, true, mode), f.x, GYW + f.lane); });
    /* the hero (the clip draws its own while a card plays) */
    if (!inClip && G.mode === 'fight') { shadow(h.x, 16); var a = 'idle', tk = Math.floor(G.t * 6) % len(E.hero, 'idle');
      var hm = '';   /* flinch = a red tint and a step back, never the white 'hit' frame (COMMON 23) */
      if (h.flinch > 0) { hm = 'tint:#FF4030:0.45'; } else if (h.swingT < KN.swing * 0.9 && G.foes.length) { a = 'attack'; var L = len(E.hero, 'attack'); tk = Math.min(L - 1, Math.floor(h.swingT / (KN.swing * 0.8) * L)); }
      put(spr(E.hero, a, tk, false, hm), h.x + (a === 'attack' ? 4 : 0) - (h.flinch > 0 ? 3 : 0), GYW); }
    /* flying bodies: a motion arc, speed lines, never spun upside down (COMMON 30) */
    G.bodies.forEach(function (b) { var tk = Math.floor(b.t * 10) % len(b.h, 'hurt_air');
      X.fillStyle = 'rgba(255,244,216,0.55)'; for (var i = 1; i <= 3; i++) X.fillRect(R(b.x - b.vx * 0.03 * i) - 6, R(b.y - 14 - b.vy * 0.03 * i), 10 - i * 2, 1);
      X.globalAlpha = 0.35; put(spr(b.h, 'hurt_air', tk, true), b.x - b.vx * 0.035, b.y - b.vy * 0.035); X.globalAlpha = 1; put(spr(b.h, 'hurt_air', tk, true), b.x, b.y); });
    G.fx.forEach(function (f) {
      if (f.k === 'arc') { var q = f.t / 0.2, r = 20 + f.w * 6; X.fillStyle = q < 0.5 ? '#FFFFFF' : '#5FD4FF'; for (var i = 0; i < 18; i++) { var an = (f.flip ? -1 : 1) * (-1.2 + i / 17 * 2.2) , rr = r + (i % 3 === 0 ? 1 : 0); if (i / 17 > q * 1.6) continue; X.fillRect(R(f.x + Math.cos(an) * rr * 0.9), R(f.y + Math.sin(an) * rr * 0.55), 3, 2); } }
      if (f.k === 'spark') { var s = R(6 * (1 - f.t / 0.25)) + 1; X.fillStyle = '#FFF4D8'; X.fillRect(R(f.x - s), R(f.y), 2 * s + 1, 1); X.fillRect(R(f.x), R(f.y - s), 1, 2 * s + 1); X.fillStyle = '#FFD23C'; X.fillRect(R(f.x) - 1, R(f.y) - 1, 3, 3); }
    });
    G.coinsF.forEach(function (c) { if (c.t < 0 || c.fly) return; X.fillStyle = '#C98A1C'; X.fillRect(R(c.x) - 2, R(c.y) - 2, 5, 5); X.fillStyle = '#FFD23C'; X.fillRect(R(c.x) - 2, R(c.y) - 2, 4, 4); X.fillStyle = '#FFF4D8'; X.fillRect(R(c.x) - 1, R(c.y) - 1, 1, 1); });
    /* HP bars over heads */
    G.foes.forEach(function (f) { if (inClip && f === G.clip.target && !G.clip.reward) return; var w = f.kind === 'fodder' ? 12 : f.kind === 'brute' ? 22 : 30, y = GYW + f.lane - (f.kind === 'fodder' ? 38 : 70), x = R(f.x - w / 2) - 2, p = clamp(f.hp / f.max, 0, 1), low = f.kind !== 'fodder' && p <= KN.finishAt;
      X.fillStyle = '#140C1C'; X.fillRect(x - 1, y - 1, w + 2, f.kind === 'fodder' ? 4 : 5); X.fillStyle = low && Math.floor(G.t * 8) % 2 ? '#FFF4D8' : (f.kind === 'elite' ? '#C9A0FF' : '#E8402C'); X.fillRect(x, y, R(w * p), f.kind === 'fodder' ? 2 : 3); });
    if (!inClip && G.mode === 'fight') { var p = h.hp / KN.heroHP, x0 = R(h.x - 14), y0 = GYW - 62; X.fillStyle = '#140C1C'; X.fillRect(x0 - 1, y0 - 1, 30, 5); X.fillStyle = p < 0.3 ? '#FF8A2C' : '#3FBF5F'; X.fillRect(x0, y0, R(28 * p), 3); }
  }
  function txt(s, x, y, size, col, align, stroke) { D.font = R(size) + "px 'Jersey 25', monospace"; D.textAlign = align || 'center'; D.textBaseline = 'middle'; D.lineJoin = 'round'; D.lineWidth = Math.max(5, size / 6); D.strokeStyle = stroke || '#140C1C'; D.strokeText(s, x, y); D.fillStyle = col; D.fillText(s, x, y); }
  var ICON = {};
  function icon(id, N) { var k = id + N; if (ICON[k]) return ICON[k]; var r = window.ICONKIT.render(id, N), c = document.createElement('canvas'); c.width = r.w; c.height = r.h; var g = c.getContext('2d'), im = g.createImageData(r.w, r.h); im.data.set(r.px); g.putImageData(im, 0, 0); return (ICON[k] = c); }
  var CARD = { w: 124, h: 124, gap: 14, y: 586 };
  function cardRect(i) { var tw = 4 * CARD.w + 3 * CARD.gap, x0 = R((SW - tw) / 2); return { x: x0 + i * (CARD.w + CARD.gap), y: CARD.y, w: CARD.w, h: CARD.h }; }
  var BTN = { auto: { x: 896, y: 14, w: 150, h: 52 }, spd: { x: 1054, y: 14, w: 64, h: 52 }, size: { x: 14, y: 14, w: 120, h: 52 } };
  function button(b, label, on) { D.fillStyle = '#140C1C'; D.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6); D.fillStyle = on ? '#FFC440' : '#1A2550'; D.fillRect(b.x, b.y, b.w, b.h); D.fillStyle = on ? '#E07A10' : '#0E1636'; D.fillRect(b.x, b.y + b.h - 5, b.w, 5); txt(label, b.x + b.w / 2, b.y + b.h / 2 - 2, 32, on ? '#3A1A02' : '#DCE6FF', 'center', on ? '#FFE9A0' : '#05070F'); }
  function drawHUD(v) {
    /* plate */
    var px = 400, pw = 480; D.fillStyle = '#140C1C'; D.fillRect(px - 4, 8, pw + 8, 66); D.fillStyle = '#1A2550'; D.fillRect(px, 12, pw, 58); D.fillStyle = '#C98A1C'; D.fillRect(px, 12, pw, 3); D.fillRect(px, 67, pw, 3);
    var w5 = G.wave % 5 === 0 ? 0 : 5 - G.wave % 5; txt('SEA ' + G.sea, px + 70, 41, 34, '#9FE8FF'); txt('WAVE ' + G.wave, px + 220, 41, 38, '#FFF4D8'); txt(G.mode === 'boss' ? 'BOSS!' : 'BOSS IN ' + w5, px + 390, 41, 34, w5 <= 1 || G.mode === 'boss' ? '#FF6A50' : '#FFB0A0');
    /* boss bar under the plate */
    if (G.mode === 'boss' && G.boss) { var b = G.boss, bw = 560, bx = (SW - bw) / 2, by = 84; D.fillStyle = '#140C1C'; D.fillRect(bx - 4, by - 4, bw + 8, 36); D.fillStyle = '#3A0C14'; D.fillRect(bx, by, bw, 28); D.fillStyle = '#E8402C'; D.fillRect(bx, by, R(bw * clamp(b.hp / b.max, 0, 1)), 28); D.fillStyle = '#FF8A7A'; D.fillRect(bx, by, R(bw * clamp(b.hp / b.max, 0, 1)), 5); txt(b.name, SW / 2, by + 13, 30, '#FFF4D8'); }
    /* coins */
    var cs = 1 + G.coinBump * 1.2; D.drawImage(icon('coin', 24), 1138, 20, 48, 48); txt(String(R(G.coinShow)), 1196, 44, 40 * cs, '#FFD23C', 'left');
    button(BTN.auto, G.auto ? 'AUTO' : 'MANUAL', G.auto); button(BTN.spd, G.speed + 'x', G.speed > 1); button(BTN.size, 'SIZE ' + (G.size + 1), false);
    /* hero HP, big, beside the cards */
    var hp = G.hero.hp / KN.heroHP, hx = 128, hy = 624, hw = 200; D.fillStyle = '#140C1C'; D.fillRect(hx - 4, hy - 4, hw + 8, 44); D.fillStyle = '#0E2A18'; D.fillRect(hx, hy, hw, 36); D.fillStyle = hp < 0.3 ? '#FF8A2C' : '#3FBF5F'; D.fillRect(hx, hy, R(hw * clamp(hp, 0, 1)), 36); D.fillStyle = '#B8F07C'; D.fillRect(hx, hy, R(hw * clamp(hp, 0, 1)), 5);
    txt(R(G.hero.hp) + '', hx + hw / 2, hy + 17, 32, '#FFF4D8'); txt('HP', hx - 30, hy + 17, 32, '#B8F07C');
    /* cards */
    G.cards.forEach(function (c, i) { var r = cardRect(i), sx = c.shake > 0 ? R(Math.sin(c.shake * 60) * 6) : 0, full = c.ch >= 1, pulse = full ? Math.floor(G.t * 4) % 2 : 0, x = r.x + sx, y = r.y - (full ? 6 : 0);
      D.fillStyle = '#140C1C'; D.fillRect(x - 4, y - 4, r.w + 8, r.h + 8); D.fillStyle = full ? (pulse ? '#FFF0A0' : '#FFC83A') : '#C98A1C'; D.fillRect(x - 1, y - 1, r.w + 2, r.h + 2); D.fillStyle = '#16204A'; D.fillRect(x + 3, y + 3, r.w - 6, r.h - 6);
      D.fillStyle = c.def.col; D.globalAlpha = 0.25; D.fillRect(x + 3, y + 3, r.w - 6, r.h - 6); D.globalAlpha = 1;
      D.drawImage(icon(c.def.icon, 32), x + r.w / 2 - 32, y + 8, 64, 64); txt(c.def.word, x + r.w / 2, y + 86, 30, '#FFF4D8');
      D.fillStyle = '#05070F'; D.fillRect(x + 8, y + r.h - 18, r.w - 16, 12); D.fillStyle = full ? '#FFD23C' : '#5FD4FF'; D.fillRect(x + 8, y + r.h - 18, R((r.w - 16) * c.ch), 12);
      if (full && !G.auto) txt('TAP', x + r.w / 2, y - 22, 40, '#FFD23C');
      if (c.msg > 0 && !full) txt(R(c.ch * 100) + '%', x + r.w / 2, y - 20, 32, '#9FE8FF');
      if (c.isNew && G.t - G.newCardT < 4) { txt('NEW', x + r.w / 2, y - 24, 42, '#FFD23C'); }
      if (full && !G.handShown && i === 0 && G.t < 6) { var hy2 = y - 46 + R(Math.sin(G.t * 10) * 6); D.fillStyle = '#FFF4D8'; D.fillRect(x + r.w / 2 - 8, hy2 - 22, 16, 26); D.fillRect(x + r.w / 2 - 14, hy2 - 4, 28, 14); D.fillStyle = '#140C1C'; D.fillRect(x + r.w / 2 - 8, hy2 + 10, 16, 3); txt('TAP', x + r.w / 2 + 52, hy2 - 6, 34, '#FFD23C'); } });
  }
  function drawScreenLayer(v) {
    /* FINISH over low tough enemies */
    if (G.mode === 'fight' && !G.clip) G.foes.forEach(function (f) { if (f.kind !== 'fodder' && f.hp <= f.max * KN.finishAt) { var sx = (f.x - v.x) * v.s, sy = (GYW + f.lane - 84 - v.y) * v.s; if (Math.floor(G.t * 5) % 2 || true) txt('FINISH', sx, sy, 30 + v.s * 2, Math.floor(G.t * 6) % 2 ? '#FFD23C' : '#FFF4D8'); } });
    G.nums.forEach(function (n) { var a = n.t, sx = (n.x - v.x) * v.s, sy = (n.y - v.y - Math.min(a, 0.3) * 40) * v.s, sz = (n.hero ? 34 : 30 + v.s * 3) * n.size * (a < 0.08 ? 1.35 : 1); D.globalAlpha = a > 0.6 ? 1 - (a - 0.6) / 0.2 : 1; txt(n.s, sx, sy, sz, n.col); D.globalAlpha = 1; });
    G.words.forEach(function (w) { var sx = (w.x - v.x) * v.s, sy = (w.y - v.y) * v.s, p = w.t < 0.12 ? 0.6 + w.t / 0.12 * 0.5 : 1; D.globalAlpha = w.t > 1.0 ? 1 - (w.t - 1.0) / 0.3 : 1; txt(w.s, clamp(sx, 200, 1080), clamp(sy, 120, 500), w.size * p, w.col); D.globalAlpha = 1; });
    G.coinsF.forEach(function (c) { if (!c.fly) return; var q = Math.min(1, c.fly), x = c.sx + (1162 - c.sx) * q * q, y = c.sy + (44 - c.sy) * q - Math.sin(q * Math.PI) * 120; D.drawImage(icon('coin', 24), R(x) - 12, R(y) - 12, 24, 24); });
    if (G.t < 2.8 && G.mode === 'fight' && !G.clip) { var hx = (G.hero.x - v.x) * v.s, hy = (GYW - 70 - v.y) * v.s - 40 + R(Math.sin(G.t * 8) * 6); D.globalAlpha = G.t > 2.2 ? (2.8 - G.t) / 0.6 : 1; txt('YOU', hx, hy - 30, 40, '#FFD23C'); D.fillStyle = '#FFD23C'; D.beginPath(); D.moveTo(hx - 14, hy - 8); D.lineTo(hx + 14, hy - 8); D.lineTo(hx, hy + 10); D.fill(); D.globalAlpha = 1; }
    G.fx.forEach(function (f) { if (f.k === 'wind') { D.fillStyle = 'rgba(140,255,154,' + (0.35 * (1 - f.t / 0.6)).toFixed(2) + ')'; D.fillRect(0, 0, SW, SH); } });
  }
  function draw() {
    var v = view(), s = v.s, sh = G.shake > 0 ? R(Math.sin(G.t * 90) * 3 * G.shake / 0.2) : 0;
    D.setTransform(1, 0, 0, 1, 0, 0); D.imageSmoothingEnabled = false; D.fillStyle = '#05070F'; D.fillRect(0, 0, SW, SH);
    if (G.mode === 'boss' && G.boss && !G.clip) {
      M2.render(G.boss.W, G.boss.t, BX); D.drawImage(bossC, sh, 0);
      G.boss.fx.forEach(function (f) { if (f.k === 'hit') { D.globalAlpha = 1 - f.t / 0.9; txt(String(f.d), 930 + f.x, 330 + f.y - f.t * 60, 40, '#FFF4D8'); D.globalAlpha = 1; if (f.t < 0.08) { D.fillStyle = '#FFF4D8'; D.fillRect(900 + f.x, 360 + f.y, 40, 4); D.fillRect(918 + f.x, 342 + f.y, 4, 40); } }
        if (f.k === 'card') { var q = f.t / 0.9; if (q < 0.35) { D.fillStyle = f.col; D.globalAlpha = 0.28 * (1 - q / 0.35); D.fillRect(0, 0, SW, SH); D.globalAlpha = 1; }
          D.save(); D.translate(900, 380); D.fillStyle = f.col; for (var i = 0; i < 16; i++) { var an = i / 16 * Math.PI * 2, r0 = 40 + q * 260, r1 = r0 + 60 * (1 - q); D.fillRect(R(Math.cos(an) * r0) - 6, R(Math.sin(an) * r0 * 0.7) - 6, 12, 12); D.fillRect(R(Math.cos(an) * r1) - 4, R(Math.sin(an) * r1 * 0.7) - 4, 8, 8); }
          D.fillRect(-R(300 * (1 - q)), -10, R(600 * (1 - q)), 20); D.restore(); txt(String(f.d), 900, 260 - q * 40, 96, f.col); } });
      if (G.hero.flinch > 0) { D.fillStyle = 'rgba(232,64,44,0.25)'; D.fillRect(0, 0, SW, SH); }
      G.nums.filter(function (n) { return n.hero; }).forEach(function (n) { txt(n.s, 330, 330 - n.t * 60, 56, '#FF5A4A'); });
    } else {
      D.drawImage(bgC, v.x, v.y, v.w, v.h, sh, 0, SW, SH);
      if (G.sea > 1) { D.fillStyle = 'rgba(255,110,40,0.10)'; D.fillRect(0, 0, SW, SH); }
      if (G.clip) {
        var cl = G.clip; E.seek(cl.key, Math.min(cl.t, cl.end - 1)); E.S.clip = null;
        var dx = (COX - v.x) * s + sh, dy = (COY - v.y) * s, dw = 256 * s, dh = 144 * s;
        /* spotlight: the world outside the skill's window dims, the crowd stays lit (it is drawn after) */
        D.drawImage(lab, 0, 0, 1280, 720, dx, dy, dw, dh);
        D.fillStyle = 'rgba(6,4,14,0.5)'; D.fillRect(0, 0, SW, dy); D.fillRect(0, dy + dh, SW, SH - dy - dh); D.fillRect(0, dy, dx, dh); D.fillRect(dx + dw, dy, SW - dx - dw, dh);
        if (cl.t < 160 && !cl.reward) { D.fillStyle = cl.col; D.globalAlpha = 0.22; D.fillRect(0, 0, SW, SH); D.globalAlpha = 1; }
      }
      if (G.ready) drawWorld(v); D.drawImage(fgC, v.x, v.y, v.w, v.h, sh, 0, SW, SH);
      drawScreenLayer(v);
    }
    drawHUD(v);
    
  }

  /* ------------------------------------------------------------ input */
  function hit(b, x, y) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }
  scr.addEventListener('pointerdown', function (e) { var r = scr.getBoundingClientRect(), x = (e.clientX - r.left) / G.fitK, y = (e.clientY - r.top) / G.fitK; if (!G.ready) return;
    if (hit(BTN.auto, x, y)) return api.auto(!G.auto); if (hit(BTN.spd, x, y)) return api.speed(G.speed > 1 ? 1 : 2); if (hit(BTN.size, x, y)) return api.size((G.size + 1) % 3 + 1);
    for (var i = 0; i < 4; i++) { var cr = cardRect(i); if (hit({ x: cr.x - 6, y: cr.y - 10, w: cr.w + 12, h: cr.h + 20 }, x, y)) { G.handShown = true; return fire(i, 'tap'); } }
    /* never a dead tap: anywhere else on the deck, the hero swings at once */
    if (G.mode === 'fight' && !G.clip) { G.hero.swingT = KN.swing; G.words.push({ s: 'HYAH!', x: G.hero.x + 10, y: GYW - 80, t: 0.4, col: '#9FE8FF', size: 34 }); } });
  addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') api.size(+e.key); });

  /* ------------------------------------------------------------ robots */
  var api = window.CORE2 = { ready: false,
    state: function () { return { winds: G.winds || 0, gt: +G.t.toFixed(2), warm: G.engineWarm || 0, mode: G.mode, sea: G.sea, wave: G.wave, coins: G.coins, hp: R(G.hero.hp), foes: G.foes.length, kills: G.kills, size: G.size + 1, heroPct: +(58 / (SH / scale()) * 100).toFixed(1), auto: G.auto, speed: G.speed, cards: G.cards.map(function (c) { return { word: c.def.word, ch: +c.ch.toFixed(2), fired: c.fired }; }), clip: G.clip ? G.clip.key : null, fx: G.foes.map(function (f) { return [R(f.x - G.hero.x), f.st, f.kind[0], R(f.at * 10) / 10]; }), boss: G.boss ? { name: G.boss.name, hp: R(G.boss.hp) } : null, t0: G.t0 }; },
    tap: function (i) { G.handShown = true; return fire(i, 'tap'); }, auto: function (b) { G.auto = !!b; }, speed: function (n) { G.speed = n; }, size: function (n) { G.size = clamp(n - 1, 0, 2); },
    log: function () { return LOG.slice(); }, clips: function () { var o = {}; KN.cards.concat([KN.newCard]).forEach(function (c) { var i = clipInfo(c.key); o[c.key] = { real: R(i.real), kill: R(i.kill), hitsBeforeKill: i.pre.map(R), split: i.split }; }); return o; } };

  /* ------------------------------------------------------------ boot: warm the crowd's sprites, then open mid-swing */
  var last = 0;
  function frame(ts) { var dt = last ? Math.min(0.1, (ts - last) / 1000) : 0.016; last = ts; if (G.ready) update(dt * G.speed); draw(); requestAnimationFrame(frame); }
  fit(); E = window.DJ; paintBG();
  /* PEEK fix: the fight starts the moment the figure builder is in (well under a second here); the dojo engine's sprite warm-up, the crowd's
     warm-up and the boss kit all load BEHIND the running fight (sprites are made on first use until then). */
  window.PEOPLE.ready(function () {
    P = window.PEOPLE; window.M1CAST.install(); E = window.DJ;
    /* the engine's warm-up runs 30 ms slices back to back (setTimeout 0); while it runs, zero-delay timeouts wait 60 ms so the fight keeps its frames */
    var st0 = window.setTimeout; window.setTimeout = function (fn, ms) { return st0(fn, ms ? ms : 60); };
    E.boot(function () { window.setTimeout = st0; E.S.clip = null; G.engineWarm = now(); });
    E.S.clip = null;
    setupCards(); startWave(1); G.spawnLeft -= 8;
    /* opens mid-fight: eight already on the deck, the hero mid-swing, one body already flying */
    for (var i = 0; i < 8; i++) { var f = spawnFoe(i === 3 ? 'brute' : 'fodder', HXW + 34 + i * 16 + rnd(0, 4)); f.lane = [-7, 0, 7][i % 3]; if (i === 3) { f.hp = R(f.max * 0.5); } f.at = 0.8 + i * 0.25; }
    G.foes[0].hp = 1; G.bodies.push({ h: half(E.foeH('m1_tin')), x: HXW + 40, y: GYW - 30, vx: 220, vy: -150, t: 0.1, big: false }); G.hero.swingT = KN.swing * 0.35;
    G.t0 = +now().toFixed(2); G.ready = true; api.ready = true;
    var jobs = []; FODDER.forEach(function (id) { var h = half(E.foeH(id)); ['walkin', 'idle', 'hurt_air', 'windup', 'attack'].forEach(function (a) { for (var k = 0; k < len(h, a); k++) jobs.push([h, a, k]); }); });
    BRUTE.concat(ELITE).forEach(function (id) { var h = E.foeH(id); ['walkin', 'idle', 'hurt_air', 'windup', 'attack'].forEach(function (a) { for (var k = 0; k < len(h, a); k++) jobs.push([h, a, k]); }); });
    var j = 0; (function step() { var t0 = performance.now(); while (j < jobs.length && performance.now() - t0 < 12) { var q = jobs[j++]; spr(q[0], q[1], q[2], true); } if (j < jobs.length) return setTimeout(step, 30); M2.boot(function () { G.m2 = true; }); })();
  });
  requestAnimationFrame(frame);
})();
