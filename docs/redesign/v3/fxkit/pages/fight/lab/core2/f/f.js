/* FIGHT CORE 2, VARIANT F "HEAVY" (brief 062 + 061 + addendum 93). One idea: few foes, each one matters.
   One or two big foes at a time; every foe has HP + a GUARD bar; foes wind up (red band under the captain, "!") and hit back;
   every hit lands with a freeze frame and knockback; guard empty = BREAK!
   (freeze, stagger, cracked deck, FINISH) and the captain leaps for a PUNISH slam (x3), or a card fired on him is a FINISHER
   (the swarm clip played whole, with its kill). A card on a healthy foe plays the same clip's hit part only (cut 40 ms before its kill).
   Live world drawn in the dojo clip's own coordinates (hero home x 92, feet y 126) so swarm clips paste in place at the camera's scale.
   Boss = OLD BEACON (m2 lane) on its own full-screen stage. Nothing outside this folder is edited. */
(function () {
  'use strict';
  /* ------------------------------------------------------------ knobs (all numbers in one place) */
  var KN = {
    sizes: { 1: 2, 2: 3, 3: 4 }, size0: 2, hxS: 444, gyS: 576,     // camera scale per SIZE; hero home / feet on screen (px of 1280 x 720)
    heroHp: 1000, swingEvery: 560, baseDmg: [70, 95], crit: 0.15, regen: 0.22, secondWind: 0.15,
    brokenMul: 2, punishMul: 3, stopHit: 60, stopCrit: 110, stopBreak: 230, stopPunish: 200,
    staggerMs: 3000, windMs: 900, strikeMs: 320, windGap: [3000, 4200], strikeDmg: [60, 95],
    cardHit: 0.42, cardGuard: 3, finishAt: 0.3, autoDelay: 1500,
    waveGap: 700, engageX: 142, waitX: 282, heroX: 92,
    coinKill: 6, coinFinisher: 18, coinBoss: 60,
    bossBeamDmg: 280, bossLift: 64, bossCardChunk: 0.07, boss: 'beacon'
  };
  var FOES = {   // heavy foes: hp, guard pips
    colossus: { hp: 330, g: 4 }, oni: { hp: 360, g: 4 }, warder: { hp: 330, g: 4 }, tallfolk: { hp: 420, g: 5 }, juggler: { hp: 340, g: 4 }, reaper: { hp: 340, g: 4 },
    brasswick: { hp: 900, g: 6, elite: 1 }
  };
  var WAVES = [['colossus', 'oni'], ['warder', 'tallfolk'], ['juggler', 'oni'], ['brasswick'], 'BOSS'];
  var SEA2 = [['reaper', 'colossus'], ['tallfolk', 'warder'], ['oni', 'juggler'], ['brasswick', 'oni'], 'BOSS'];
  var CARDS = [
    { slot: 'WEAPON', word: 'KEEL', icon: 'sword', s: 's1/keelS', f: 's1/keelS', sec: 6.5, c0: 1 - 2.5 / 6.5 },
    { slot: 'STYLE', word: 'SMOKE', icon: 'fist', s: 's2/smokefan_s', f: 's2/smokefan_s', sec: 7.5, c0: 0.25 },
    { slot: 'FRUIT', word: 'SAND', icon: 'fruit', s: 's3/hourglassS', f: 's3/hourglassS', sec: 9, c0: 0.1 },
    { slot: 'ULT', word: 'SKYFIRE', icon: 'ult', s: null, f: 's2/skyfire_s', sec: 16, c0: 0, ult: 1 }
  ];
  var NEWCARD = { idx: 2, word: 'QUAKE', s: 's3/quakeS', f: 's3/quakeS' };

  var E = window.DJ, P, COL;
  var view = document.getElementById('view'), V = view.getContext('2d');
  var off = document.createElement('canvas'); off.width = 1280; off.height = 720; var O = off.getContext('2d');   // boss stage
  var ovl = document.createElement('canvas'); ovl.width = 320; ovl.height = 180; var OV = ovl.getContext('2d'); OV.imageSmoothingEnabled = false;
  var wl = document.createElement('canvas'), WL = null;
  var LOG = [], ERR = [], T0 = performance.now();
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  function now() { return (performance.now() - T0) / 1000; }
  function log(e, v) { LOG.push({ t: Math.round(now() * 100) / 100, e: e, v: v }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }

  var S = {
    mode: 'boot', g: 0, stop: 0, speed: 1, auto: true, size: KN.size0, k: 3, sea: 1, wave: 1, waveIdx: 0, coins: 0, coinShow: 0, coinBump: 0,
    hero: null, foes: [], fx: [], cracks: [], nums: [], words: [], coins3: [], shake: { amp: 0, t: 0 }, clip: null, boss: null, queue: null,
    tapHint: 0, newCard: null, waveT: 0, lastCard: -9999, flashT: -9999, firstReady: {}, bump: [0, 0, 0, 0], refuse: [-9999, -9999, -9999, -9999]
  };
  var cards = CARDS.map(function (c) { var o = {}; for (var q in c) o[q] = c[q]; o.ch = c.c0; o.readyAt = null; o.icon24 = null; return o; });

  /* ------------------------------------------------------------ camera */
  function cam() { var k = S.k; return { k: k, wx0: KN.heroX - KN.hxS / k, wy0: 126 - KN.gyS / k, lw: Math.ceil(1280 / k), lh: Math.ceil(720 / k) }; }
  function toS(wx, wy) { var c = cam(); return { x: (wx - c.wx0) * c.k, y: (wy - c.wy0) * c.k }; }
  function setSize(n) { n = clamp(n | 0, 1, 3); S.size = n; S.k = KN.sizes[n]; var c = cam(); wl.width = c.lw; wl.height = c.lh; WL = wl.getContext('2d'); WL.imageSmoothingEnabled = false; }

  /* ------------------------------------------------------------ background: the dojo deck palette, tiled wider (matches every clip's own bg) */
  function pal() { return S.sea === 1 ? 'deck' : 'tide'; }
  function drawBg(c, x0, x1, y0, y1, name) {
    var p = E.PAL[name] || E.PAL.deck, i, x, w = x1 - x0;
    c.fillStyle = p.sky; c.fillRect(x0, y0, w, y1 - y0);
    c.fillStyle = p.sky2; c.fillRect(x0, 36, w, 40); c.fillStyle = p.sky3; c.fillRect(x0, 64, w, 22);
    c.fillStyle = p.sea; c.fillRect(x0, 86, w, 20);
    var t0 = Math.floor((x0 + 12) / 280) - 1, t1 = Math.ceil((x1 + 12) / 280) + 1, tile;
    for (tile = t0; tile <= t1; tile++) { var bx = tile * 280 - 12;
      c.fillStyle = p.seaL; for (i = 0; i < 30; i++) c.fillRect(bx + (i * 37) % 280, 90 + (i * 5) % 14, 6 + (i % 3) * 3, 1);
      c.fillStyle = p.star; for (i = 0; i < 18; i++) c.fillRect(bx + (i * 71 + 13) % 280, -6 + (i * 17) % 40, 1, 1); }
    c.fillStyle = p.rail; c.fillRect(x0, 100, w, 6);
    c.fillStyle = p.post; for (x = Math.floor((x0 + 12) / 22) * 22 - 12; x < x1; x += 22) c.fillRect(x, 92, 3, 10);
    c.fillStyle = p.railL; c.fillRect(x0, 92, w, 2);
    c.fillStyle = p.under; c.fillRect(x0, 106, w, 12);
    c.fillStyle = p.deck; c.fillRect(x0, 118, w, y1 - 118); c.fillStyle = p.deckL; c.fillRect(x0, 118, w, 2);
    c.fillStyle = p.deckD; for (i = 0; i < 8; i++) c.fillRect(x0, 124 + i * 7, w, 1);
    for (tile = t0; tile <= t1; tile++) for (i = 0; i < 50; i++) c.fillRect(tile * 280 - 12 + (i * 53) % 280, 124 + (i % 8) * 7, 1, 7);
  }

  /* ------------------------------------------------------------ entities */
  function Foe(id, x, st) {
    var d = FOES[id]; this.id = id; this.h = d.elite ? E.bossH(id) : E.foeH(id); this.elite = !!d.elite;
    var sc = 1 + 0.08 * (S.wave - 1); this.max = Math.round(d.hp * sc); this.hp = this.max; this.gmax = d.g; this.guard = d.g;
    this.x = x; this.tx = x; this.st = st || 'idle'; this.age = 0; this.windCd = rnd(300, 700); this.hitT = -9999; this.kb = 0; this.broken = 0; this.dead = null; this.flash = -9999;
  }
  function engaged() { for (var i = 0; i < S.foes.length; i++) { var f = S.foes[i]; if (!f.dead && Math.abs(f.x - KN.engageX) < 3 && f.st !== 'walk') return f; } return null; }
  function front() { for (var i = 0; i < S.foes.length; i++) if (!S.foes[i].dead) return S.foes[i]; return null; }
  function finishable(f) { return f && (f.broken || f.hp <= f.max * KN.finishAt); }

  function spawnWave() {
    var list = (S.sea === 1 ? WAVES : SEA2)[S.waveIdx % 5];
    log('wave', S.wave);
    if (list === 'BOSS') { startBoss(); return; }
    list.forEach(function (id, i) { var f = new Foe(id, 360 + i * 60, 'walk'); f.tx = i === 0 ? KN.engageX : KN.waitX; S.foes.push(f); });
  }

  /* ------------------------------------------------------------ fx helpers (low-res world fx use the dojo painters) */
  function fx(o) { o.born = S.g; o.life = o.life || 300; S.fx.push(o); }
  function star(x, y, L, col) { fx({ type: 'star', x: x, y: y, L: L, col: col || COL.gold, life: 140 }); fx({ type: 'parts', x: x, y: y, n: 9, seed: (S.g | 0) + 7, spd: [90, 240], ang: [-1.6, 0.6], grav: 500, life: 300, cols: [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 }); }
  function crack(x, r, glow) { S.cracks.push({ type: 'crack', x: x, y: 126, r: r, n: 6, seed: (S.g | 0) % 997 + 3, col: COL.woodD, glow: glow, born: S.g, life: 6000 }); }
  function shake(a, ms) { if (a >= S.shake.amp * (1 - (S.g - S.shake.t) / S.shake.ms || 0)) S.shake = { amp: a, t: S.g, ms: ms || a * 40 + 80 }; }
  function num(wx, wy, v, col, size, sub) { var p = toS(wx, wy); S.nums.forEach(function (n) { if (S.g - n.born < 700 && Math.abs(n.x - p.x) < 160 && Math.abs(n.y - p.y) < 70) p.y = n.y - 70; }); S.nums.push({ x: p.x, y: p.y, v: v, col: col || '#FFF4D8', size: size || 44, born: S.g, sub: sub }); }
  function word(txt, x, y, col, size, dur) { S.words.push({ s: txt, x: x, y: y, col: col || COL.gold, size: size || 80, born: S.g, dur: dur || 900 }); }
  function coins(wx, wy, n, val) { var p = toS(wx, wy); for (var i = 0; i < n; i++) S.coins3.push({ x: p.x, y: p.y, vx: rnd(-260, 260), vy: rnd(-520, -220), born: S.g + i * 25, val: val }); }

  /* ------------------------------------------------------------ hero */
  function heroInit() { S.hero = { x: KN.heroX, hp: KN.heroHp, max: KN.heroHp, act: { k: 'swing', t: -150, kind: 'a', hit: false }, swingN: 1, hurtT: -9999, cd: 0 }; }
  var KINDS = ['a', 'b', 'c', 'd'];
  function heroUpdate(dt) {
    var h = S.hero, a = h.act, f = engaged();
    if (a) { a.t += dt;
      if (a.k === 'swing') { if (!a.hit && a.t >= 85) { a.hit = true; if (f) basicHit(f, false); } if (a.t >= 380) h.act = null; }
      else if (a.k === 'punish') { if (!a.hit && a.t >= 360) { a.hit = true; var tf = a.foe; if (tf && !tf.dead) basicHit(tf, true); } if (a.t >= 760) h.act = null; }
      else if (a.k === 'hurt') { if (a.t >= 300) h.act = null; }
    }
    if (!h.act && f) { h.cd -= dt; if (h.cd <= 0) {
      if (f.broken && f.st === 'stagger' && !pendingFinisher()) h.act = { k: 'punish', t: 0, foe: f, hit: false };
      else { h.act = { k: 'swing', t: 0, kind: KINDS[h.swingN++ % 4], hit: false }; }
      h.cd = KN.swingEvery - 380; } }
  }
  function pendingFinisher() { if (S.queue !== null) return true; if (!S.auto) return cards.some(function (c) { return c.ch >= 1; }) && S.g - S.punishWaitT < 1200; return cards.some(function (c) { return c.ch >= 1; }); }
  function heroPose() {
    var h = S.hero, a = h.act;
    if (a && a.k === 'swing') { var p = E.swing2(a.t, 0, { kind: a.kind, lunge: 8 }); return p; }
    if (a && a.k === 'punish') { var t = a.t, tx = KN.heroX + 30;
      if (t < 90) return { anim: 'crouch', tick: 0, x: KN.heroX - 2, sx: 1.08, sy: 0.92 };
      if (t < 300) { var u = (t - 90) / 210; return { anim: 'jump', tick: 1, x: KN.heroX + (tx - KN.heroX) * u, y: 126 - Math.sin(u * Math.PI * 0.6) * 46 }; }
      if (t < 360) return { anim: 'downslash', tick: 1, x: tx, y: 126 - 46 * (1 - (t - 300) / 60), trail: E.TRAIL, smear: 1 };
      if (t < 560) return { anim: 'downslash', tick: 3, x: tx, y: 126, trail: E.TRAIL };
      var u2 = (t - 560) / 200; return { anim: 'jump', tick: 2, x: tx + (KN.heroX - tx) * u2, y: 126 - Math.sin(u2 * Math.PI) * 14 }; }
    if (a && a.k === 'hurt') return { anim: 'hit', tick: a.t < 120 ? 1 : 2, x: KN.heroX - 6 * (1 - a.t / 300) };
    return E.idle(S.g, KN.heroX);
  }
  function hurtHero(dmg, wx) {
    var h = S.hero; h.hp -= dmg; h.hurtT = S.g; h.act = { k: 'hurt', t: 0 }; h.cd = 250; log('hurt', dmg);
    num(KN.heroX - 4, 70, '-' + dmg, '#FF5A4A', 48); shake(5, 220); S.stop = Math.max(S.stop, 90);
    if (h.hp <= h.max * KN.secondWind) { h.hp = h.max; S.flashT = S.g; word('SECOND WIND', 640, 250, '#7CFFB0', 84, 1300); log('special', 'second_wind'); }
  }

  /* ------------------------------------------------------------ a hit on a foe */
  function basicHit(f, punish) {
    var crit = !punish && Math.random() < KN.crit, d = Math.round(rnd(KN.baseDmg[0], KN.baseDmg[1]) * (1 + 0.06 * (S.wave - 1)));
    if (crit) d *= 2; if (punish) d *= KN.punishMul; if (f.broken) d *= KN.brokenMul;
    var cy = 126 - (f.elite ? 60 : 36);
    f.hp -= d; f.hitT = S.g; f.kb = punish ? 22 : crit ? 9 : 5; log('hit', d);
    star(f.x - 8, cy, punish ? 22 : crit ? 15 : 10, punish ? COL.gold : crit ? COL.red : COL.gold);
    num(f.x + 6, cy - 6, String(d), punish ? COL.gold : crit ? '#FF6A5A' : '#FFF4D8', punish ? 96 : crit ? 64 : 46, crit ? 'CRIT' : null);
    S.stop = Math.max(S.stop, punish ? KN.stopPunish : crit ? KN.stopCrit : KN.stopHit);
    if (punish) { shake(9, 380); crack(f.x - 10, 40, COL.gold); fx({ type: 'ring', x: f.x - 10, y: 126, r0: 4, r1: 46, th: 3, sq: 0.3, col: COL.pale, life: 320 }); fx({ type: 'dust', x: f.x - 10, y: 126, n: 10, dir: 1, seed: 5, life: 420 }); log('special', 'punish'); }
    else shake(crit ? 4 : 2, crit ? 160 : 90);
    if (!f.broken) { f.guard -= 1; if (f.guard <= 0) breakFoe(f); }
    if (f.hp <= 0) killFoe(f, punish ? 'punish' : 'basic');
  }
  function breakFoe(f) {
    f.guard = 0; f.broken = 1; f.st = 'stagger'; f.age = 0; S.stop = Math.max(S.stop, KN.stopBreak); shake(7, 300); crack(f.x - 4, 30);
    var p = toS(f.x, 60); word('BREAK!', p.x, p.y - 150, '#FFE070', 76, 800); log('special', 'break'); S.punishWaitT = S.g;
    fx({ type: 'parts', x: f.x - 6, y: 126 - 40, n: 16, seed: 11, spd: [120, 300], ang: [-3.1, 0.1], grav: 300, life: 420, cols: ['#C8F4FF', COL.pale, '#7FD8FF'], streak: 0.03, size: 2 });
  }
  function killFoe(f, how, inClip) {
    f.hp = 0; f.dead = { t: S.g, vx: 240 + rnd(0, 80), vy: -300, inClip: !!inClip };
    log('kill', f.id); var fin = how === 'finisher';
    coins(f.x, 90, fin ? KN.coinFinisher : f.elite ? 14 : KN.coinKill, fin ? 3 : 2);
    if (fin) log('special', 'finisher');
  }

  /* ------------------------------------------------------------ foe AI */
  function foeUpdate(f, dt) {
    f.age += dt; f.kb = Math.max(0, f.kb - dt * 0.06);
    if (f.dead) return;
    if (f.st === 'walk') { var sp = 0.5 * dt; if (f.x > f.tx) f.x = Math.max(f.tx, f.x - sp); else f.x = Math.min(f.tx, f.x + sp); if (f.x === f.tx) { f.st = 'idle'; f.age = 0; if (f.tx === KN.engageX) { shake(f.elite ? 5 : 2, 160); crack(f.x, f.elite ? 26 : 14); } } return; }
    if (f.x !== KN.engageX) return;   // waiting in line
    if (f.st === 'stagger') { if (f.age >= KN.staggerMs) { f.st = 'idle'; f.age = 0; f.broken = 0; f.guard = f.gmax; f.windCd = rnd(900, 1500); } return; }
    if (f.st === 'idle') { f.windCd -= dt; if (f.windCd <= 0) { f.st = 'wind'; f.age = 0; } return; }
    if (f.st === 'wind') { if (f.age >= KN.windMs * (f.elite ? 1.25 : 1)) { f.st = 'strike'; f.age = 0; f.struck = false; } return; }
    if (f.st === 'strike') { if (!f.struck && f.age >= 90) { f.struck = true; var d = Math.round(rnd(KN.strikeDmg[0], KN.strikeDmg[1]) * (f.elite ? 1.8 : 1) * (1 + 0.05 * (S.wave - 1))); hurtHero(d, f.x); if (f.elite) crack(KN.heroX + 10, 34); }
      if (f.age >= KN.strikeMs) { f.st = 'idle'; f.age = 0; f.windCd = rnd(KN.windGap[0], KN.windGap[1]); } }
  }
  function foePose(f) {
    var a = f.age, h = f.h, len = function (an) { return Math.max(1, P.len(h, an)); };
    if (f.dead) { var s = (S.g - f.dead.t) / 1000; return { anim: 'hit', tick: 2, x: f.x + f.dead.vx * s, y: Math.min(126, 126 + f.dead.vy * s + 0.5 * 1500 * s * s), rot: 0.25 * s, air: 1 }; }
    var x = f.x + f.kb, hitA = S.g - f.hitT;
    if (f.st === 'walk') return { anim: 'walkin', tick: Math.floor(S.g / 60) % len('walkin'), x: x, sx: 1.06, sy: 0.96 };
    if (f.st === 'stagger') return { anim: 'stagger', tick: Math.floor(a / 120) % len('stagger'), x: x + (Math.floor(a / 90) & 1) };
    if (hitA < 170) return { anim: 'hit', tick: hitA < 85 ? 1 : 2, x: x, sx: 1 - 0.12 * (1 - hitA / 170), sy: 1 + 0.08 * (1 - hitA / 170) };
    if (f.st === 'wind') { var u = a / (KN.windMs * (f.elite ? 1.25 : 1)); return { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor(u * len('windup'))), x: x + 4 * u, sx: 1 + 0.06 * u, sy: 1 - 0.05 * u }; }
    if (f.st === 'strike') return { anim: 'attack', tick: Math.min(len('attack') - 1, Math.floor(a / 50)), x: x - (a < 120 ? 18 * a / 120 : 18 * (1 - (a - 120) / 200)) };
    return { anim: 'idle', tick: Math.floor(S.g / 100) % 8, x: x };
  }

  /* ------------------------------------------------------------ cards */
  function chargeCards(dt) { cards.forEach(function (c, i) { if (c.ch < 1) { c.ch = Math.min(1, c.ch + dt / 1000 / c.sec); if (c.ch >= 1) { c.readyAt = S.g; if (!S.firstReady[i]) S.firstReady[i] = S.g; } } }); }
  function tapCard(i) {
    var c = cards[i]; if (!c) return;
    if (c.ch < 1) { S.refuse[i] = S.g; return 'charging'; }
    if (S.mode === 'boss') { bossCard(i); return 'boss'; }
    if (S.mode !== 'live') { S.queue = i; return 'queued'; }
    S.queue = i; return 'fire';
  }
  function tryQueue() {
    if (S.queue === null || S.mode !== 'live') return;
    var f = engaged(), h = S.hero; if (!f || f.st === 'walk' || (h.act && h.act.k === 'punish')) return;
    var i = S.queue; S.queue = null; fireCard(i, f);
  }
  function autoCards() {
    if (!S.auto || S.mode !== 'live' || S.queue !== null) return;
    var f = engaged(); if (!f) return;
    for (var i = 0; i < 4; i++) { var c = cards[i]; if (c.ch < 1) continue;
      if (finishable(f) || S.g - c.readyAt >= KN.autoDelay) { S.queue = i; return; } }
  }
  function fireCard(i, f) {
    var c = cards[i], fin = !!(c.ult || !c.s || finishable(f) || f.hp <= f.max * KN.cardHit);
    c.ch = 0; c.readyAt = null; S.bump[i] = S.g; S.lastCard = S.g; log('card', c.word);
    var key = fin ? c.f : c.s, sp = key.split('/'), clip = E.get(sp[0], sp[1]);
    clip.foes[0].h = f.h; clip.foes[0].half = !!f.h.half;
    if (!clip._seaWrap) { var ob = clip.bg; clip._seaWrap = 1; clip.bg = function (g, t) { var n = ob ? ob.call(clip, g, t) : 'deck'; return (S.sea > 1 && (!n || n === 'deck')) ? 'tide' : n; }; }
    var kill = clip.kills.length ? clip.realOf(clip.kills[0]) : clip.realDur();
    S.clip = { c: clip, key: key, t: 0, end: fin ? clip.realDur() : Math.max(200, kill - 40), fin: fin, foe: f, card: i };
    S.mode = 'clip'; E.S.paused = true; E.S.list = [key]; E.S.idx = 0; E.S.prev = null; E.S.clip = clip; E.S.t = 0;
  }
  function clipDone() {
    var cl = S.clip, f = cl.foe; E.S.clip = null; S.clip = null; S.mode = 'live';
    if (cl.reward) { rewardDone(); return; }
    if (cl.fin) { killFoe(f, 'finisher', true); f.dead.inClip = true; }
    else { var d = Math.round(f.max * KN.cardHit); f.hp -= d; f.hitT = S.g; f.kb = 14; log('hit', d); num(f.x, 60, String(d), COL.gold, 80);
      S.stop = 160; shake(6, 260); crack(f.x - 6, 24); if (f.st === 'wind' || f.st === 'strike') { f.st = 'idle'; f.age = 0; f.windCd = rnd(1200, 1800); }
      if (!f.broken) { f.guard -= KN.cardGuard; if (f.guard <= 0) breakFoe(f); } if (f.hp <= 0) killFoe(f, 'card'); }
    S.hero.act = null; S.hero.cd = 120;
  }

  /* ------------------------------------------------------------ boss: OLD BEACON on its own stage */
  function startBoss() {
    var B = M2.get(KN.boss), TT = { tell0: 3500, fire0: 4550, fire1: 4980, brk: 7000 };
    var W = Object.create(B);
    W.scene = function (t) { var o = B.scene(t) || {}; o.noHud = true; return o; };
    W.hero = function (t) { if (t >= TT.fire0 - 40 && t < 5500) { var a = t - TT.fire0; if (a < 430) return { x: 74 - Math.round(6 * Math.min(1, a / 120)), y: 160, anim: 'hit', tick: a < 150 ? 1 : 2 }; return { x: 66 - Math.round(16 * (a - 430) / 520), y: 160, anim: 'stagger', tick: (a / 120) | 0 }; } return B.hero(t); };
    S.boss = { B: W, t: 0, hurt: false, brk: false, punish: null, chunk: 0, dead: false, TT: TT };
    S.mode = 'boss'; S.foes = []; log('boss_in', B.name); word(B.name, 640, 300, '#FF6A5A', 110, 1500);
  }
  function bossHp() { var b = S.boss; if (!b) return 0; if (b.dead) return 0; return Math.max(0.04, b.B.hp(b.t) - b.chunk); }
  function bossCard(i) {
    var c = cards[i], b = S.boss; if (!b || b.dead) return; c.ch = 0; c.readyAt = null; S.bump[i] = S.g; log('card', c.word);
    b.chunk += KN.bossCardChunk * (c.ult ? 2.5 : 1); b.strike = { t: S.g, ult: c.ult }; var d = c.ult ? 3200 : 1400; log('hit', d);
    S.bossNum = { v: d, born: S.g }; shake(c.ult ? 9 : 6, 300); S.stop = 140;
  }
  function bossUpdate(dt) {
    var b = S.boss; if (b.punish) { b.punish.t += dt; var pt = b.punish.t;
      if (!b.dead && pt >= 280) { b.dead = true; log('hit', 12800); log('boss_dead', b.B.name); log('special', 'finisher'); shake(12, 500); S.stop = 260; coins(260, 40, KN.coinBoss, 5); }
      if (pt >= 1100) { b.punish = null; b.t = Math.max(b.t, b.B.dur - 700); } return; }
    b.t += dt;
    if (!b.hurt && b.t >= b.TT.fire0 + 40) { b.hurt = true; var h = S.hero, d = Math.round(KN.bossBeamDmg * (1 + 0.1 * (S.sea - 1))); h.hp -= d; log('hurt', d); S.heroHurtNum = { v: d, born: S.g }; shake(8, 400);
      if (h.hp <= h.max * KN.secondWind) { h.hp = h.max; S.flashT = S.g; word('SECOND WIND', 640, 250, '#7CFFB0', 84, 1300); log('special', 'second_wind'); } }
    if (!b.brk && b.t >= b.TT.brk) { b.brk = true; log('special', 'break'); }
    if (b.brk && !b.dead && !b.punish && b.t >= b.TT.brk + 350) { b.punish = { t: 0 }; log('special', 'punish'); }
    if (S.auto) cards.forEach(function (c, i) { if (c.ch >= 1 && S.g - c.readyAt >= KN.autoDelay && b.t > 1800 && !b.brk) bossCard(i); });
    if (b.t >= b.B.dur) { S.boss = null; startReward(); }
  }
  function startReward() {
    var clip = E.get('m6', 'sky_tear'); S.clip = { c: clip, key: 'm6/sky_tear', t: 1250, end: clip.realDur(), reward: true, foe: null };
    S.mode = 'clip'; E.S.paused = true; E.S.list = ['m6/sky_tear']; E.S.idx = 0; E.S.prev = null; E.S.clip = clip; E.S.t = 0;
  }
  function rewardDone() {
    log('reward', 'SKY TEAR'); var c = cards[NEWCARD.idx]; S.newCard = { born: S.g, from: { x: 640, y: 300 }, idx: NEWCARD.idx };
    S.sea = 2; S.waveIdx = -1; S.hero.hp = S.hero.max; S.waveT = S.g + 1600;
    word('SEA 2', 640, 220, '#9FE8FF', 110, 1400);
  }

  /* ------------------------------------------------------------ main update */
  function update(dtR) {
    var dt = dtR * S.speed;
    if (S.stop > 0) { S.stop -= dtR; tickHud(dtR); return; }   // freeze frame: the world stops, the HUD lives
    S.g += dt; tickHud(dtR);
    if (S.mode === 'clip') { S.clip.t += dt; if (S.clip.t >= S.clip.end) clipDone(); return; }
    if (S.mode === 'boss') { chargeCards(dt); bossUpdate(dt); return; }
    if (S.mode !== 'live') return;
    chargeCards(dt); heroUpdate(dt); S.foes.forEach(function (f) { foeUpdate(f, dt); });
    S.foes = S.foes.filter(function (f) { return !f.dead || S.g - f.dead.t < 900; });
    var alive = S.foes.filter(function (f) { return !f.dead; });
    if (alive.length && !engaged() && alive[0].st !== 'walk' && alive[0].x !== KN.engageX) { alive[0].tx = KN.engageX; alive[0].st = 'walk'; }
    if (!alive.length && S.waveT === 0) { S.waveT = S.g + KN.waveGap; S.hero.hp = Math.min(S.hero.max, S.hero.hp + S.hero.max * KN.regen); }
    if (S.waveT && S.g >= S.waveT) { S.waveT = 0; S.wave++; S.waveIdx++; spawnWave(); }
    autoCards(); tryQueue();
  }
  function tickHud(dtR) {
    S.coins3.forEach(function (c) { var a = (S.g - c.born) / 1000; if (a < 0) return; if (a < 0.32) { c.x += c.vx * dtR / 1000; c.y += c.vy * dtR / 1000; c.vy += 1600 * dtR / 1000; } else { var tx = 1178, ty = 44, q = Math.min(1, dtR / 1000 * 9); c.x += (tx - c.x) * q; c.y += (ty - c.y) * q; if (Math.abs(c.x - tx) < 14 && Math.abs(c.y - ty) < 14) { c.done = 1; S.coins += c.val; S.coinBump = S.g; } } });
    S.coins3 = S.coins3.filter(function (c) { return !c.done; });
    S.coinShow += (S.coins - S.coinShow) * Math.min(1, dtR / 120); if (Math.abs(S.coins - S.coinShow) < 0.5) S.coinShow = S.coins;
  }

  /* ------------------------------------------------------------ drawing */
  function shakeOff() { var s = S.shake, a = S.g - s.t; if (!s.ms || a > s.ms) return [0, 0]; var fall = 1 - a / s.ms, i = Math.floor(a / 33); return [Math.round(s.amp * fall * (i & 1 ? -1 : 1)) * S.k / 2, Math.round(s.amp * 0.5 * fall * ((i >> 1) & 1 ? 1 : -1)) * S.k / 2]; }
  function shadowW(c, x, w, y) { c.fillStyle = '#2A1810'; c.fillRect(Math.round(x - w / 2), (y || 126) + 1, w, 2); c.fillRect(Math.round(x - w / 2 + 3), (y || 126) + 3, w - 6, 1); }
  /* while a clip plays, the world around it takes the clip's own scene palette (a legendary turns the deck gold), so no box shows at its edge */
  function clipPal() { if (S.mode !== 'clip') return null; var c = S.clip.c, g = c.warp(S.clip.t); var n = c.bg ? c.bg(g, S.clip.t) : null; return n || null; }
  function drawWorld(hideEngaged) {
    var c = cam(), X = WL; X.setTransform(1, 0, 0, 1, -c.wx0, -c.wy0);
    drawBg(X, c.wx0, c.wx0 + c.lw, c.wy0, c.wy0 + c.lh, clipPal() || pal());
    S.cracks = S.cracks.filter(function (f) { return S.g - f.born < f.life; });
    S.cracks.forEach(function (f) { var a = S.g - f.born; E.FXT.crack(X, f, a, a / f.life, S.g); });
    // telegraph: a solid red band on the deck under the captain while a foe winds up
    var wf = S.foes.filter(function (f) { return f.st === 'wind' && !f.dead; })[0];
    if (wf && S.mode === 'live') { var u = wf.age / (KN.windMs * (wf.elite ? 1.25 : 1)); X.fillStyle = (Math.floor(S.g / 90) & 1) ? '#E8402C' : '#7A1622'; X.fillRect(KN.heroX - 20 - 6 * u, 126, 40 + 12 * u, 3 + Math.round(2 * u)); }
    if (!hideEngaged) S.foes.forEach(function (f) { if (!f.dead) shadowW(X, f.x + f.kb - 2, f.elite ? 40 : 26); });
    S.foes.forEach(function (f) {
      if (hideEngaged && (f === hideEngaged || f.x < 262)) return;
      if (f.dead && f.dead.inClip) return;
      var p = foePose(f), mode = '', ha = S.g - f.hitT;
      if (ha >= 0 && ha < 50 && !f.dead) mode = 'tint:#FFE8C8:0.45';
      if (f.st === 'wind' && !f.dead && (Math.floor(S.g / 80) & 1)) mode = 'tint:#FF3A2A:0.35';
      if (f.dead) { var s = (S.g - f.dead.t) / 1000; X.fillStyle = COL.pale; for (var i = 0; i < 4; i++) X.fillRect(Math.round(p.x - 26 - i * 7), Math.round(p.y - 30 - i * 9 + i * 3), 14, 1); }
      E.fig(X, f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: true, sx: p.sx, sy: p.sy, rot: p.rot, mode: mode });
    });
    if (!hideEngaged) { var hp = heroPose(); shadowW(X, hp.x, 24); var hm = (S.g - S.hero.hurtT < 60) ? 'tint:#FF5A4A:0.4' : ''; E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, sx: hp.sx, sy: hp.sy, trail: hp.trail || E.TRAIL, mode: hm }); }
    S.fx = S.fx.filter(function (f) { return S.g - f.born < f.life; });
    S.fx.forEach(function (f) { var a = S.g - f.born, fn = E.FXT[f.type]; if (fn) fn(X, f, a, a / f.life, S.g); });
    X.setTransform(1, 0, 0, 1, 0, 0);
  }
  function txt(s, x, y, size, col, align, stroke) {
    V.save(); V.font = Math.round(size) + "px 'Jersey 25', monospace"; V.textAlign = align || 'center'; V.textBaseline = 'middle';
    V.lineJoin = 'round'; V.lineWidth = Math.max(5, size / 6); V.strokeStyle = stroke || '#140C1C'; V.strokeText(s, x, y); V.fillStyle = col; V.fillText(s, x, y); V.restore();
  }
  function bar(x, y, w, h, u, col, back, edge) { V.fillStyle = '#140C1C'; V.fillRect(x - 3, y - 3, w + 6, h + 6); V.fillStyle = back || '#3A0A12'; V.fillRect(x, y, w, h); V.fillStyle = col; V.fillRect(x, y, Math.round(w * clamp(u, 0, 1)), h); if (edge) { V.fillStyle = edge; V.fillRect(x, y, Math.round(w * clamp(u, 0, 1)), Math.max(2, h / 4)); } }
  function overheads() {
    var k = S.k;
    S.foes.forEach(function (f) { if (f.dead) return; var top = toS(f.x + f.kb - 4, 126 - (f.elite ? 100 : P.len ? 78 : 78)); var w = f.elite ? 150 : 96, x = Math.round(top.x - w / 2), y = Math.round(top.y);
      var low = finishable(f), fl = low && (Math.floor(S.g / 140) & 1);
      bar(x, y, w, 12, f.hp / f.max, fl ? '#FFD23C' : '#E8402C', '#3A0A12', fl ? '#FFF4A0' : '#FF8A70');
      for (var i = 0; i < f.gmax; i++) { var pw = Math.floor((w - (f.gmax - 1) * 4) / f.gmax); V.fillStyle = '#140C1C'; V.fillRect(x + i * (pw + 4) - 2, y + 17, pw + 4, 10); V.fillStyle = i < f.guard ? '#9FE8FF' : '#26306A'; V.fillRect(x + i * (pw + 4), y + 19, pw, 6); }
      if (f.elite) txt('ELITE', x + w / 2, y - 18, 30, '#C9A0FF');
      if (low) txt('FINISH', x + w / 2, y - (f.elite ? 48 : 22), 40, fl ? '#FFFFFF' : '#FFD23C');
      if (f.st === 'wind' && S.mode === 'live') { var u = f.age / (KN.windMs * (f.elite ? 1.25 : 1)); txt('!', x + w / 2 + 70, y + 10, 70 + 30 * u, '#FF4A3A'); }
      if (f.st === 'stagger') { for (var s = 0; s < 3; s++) { var an = S.g / 200 + s * 2.1, sx = x + w / 2 + Math.cos(an) * 34, sy = y + 46 + Math.sin(an) * 8; V.fillStyle = '#140C1C'; V.fillRect(sx - 6, sy - 6, 13, 13); V.fillStyle = '#FFD23C'; V.fillRect(sx - 4, sy - 1, 9, 3); V.fillRect(sx - 1, sy - 4, 3, 9); } }
    });
    if (S.mode === 'live') { var hp = heroPose(), ht = toS(hp.x - 2, (hp.y || 126) - 66), hh = S.hero; bar(Math.round(ht.x - 44), Math.round(ht.y), 88, 10, hh.hp / hh.max, '#4ADE6A', '#123A24', '#B8F07C');
      if (now() < 2.4) { var bob = Math.round(Math.sin(S.g / 120) * 5); txt('YOU', ht.x, ht.y - 50 + bob, 46, '#FFD23C'); V.fillStyle = '#FFD23C'; V.beginPath(); V.moveTo(ht.x - 12, ht.y - 26 + bob); V.lineTo(ht.x + 12, ht.y - 26 + bob); V.lineTo(ht.x, ht.y - 12 + bob); V.fill(); } }
  }
  function numsWords() {
    S.nums = S.nums.filter(function (n) { return S.g - n.born < 750; });
    S.nums.forEach(function (n) { var a = S.g - n.born, sc = a < 60 ? 1.35 : a < 120 ? 1.1 : 1; if (a > 600 && (Math.floor(a / 40) & 1)) return; txt(n.v, n.x, n.y - 30 * eo(a / 200), n.size * sc, n.col); if (n.sub) txt(n.sub, n.x, n.y - 30 * eo(a / 200) - n.size * 0.8, 34, '#FF6A5A'); });
    S.words = S.words.filter(function (w) { return S.g - w.born < w.dur; });
    S.words.forEach(function (w) { var a = S.g - w.born, sc = a < 70 ? 1.4 - 0.4 * a / 70 : 1; if (a > w.dur - 150 && (Math.floor(a / 45) & 1)) return; txt(w.s, w.x, w.y, w.size * sc, w.col); });
  }
  var ICON = {};
  function icon(id) { if (ICON[id]) return ICON[id]; var r = window.ICONKIT.render(id, 24), c = document.createElement('canvas'); c.width = r.w; c.height = r.h; var g = c.getContext('2d'), im = g.createImageData(r.w, r.h); im.data.set(r.px); g.putImageData(im, 0, 0); ICON[id] = c; return c; }
  var CARD = { w: 128, h: 124, gap: 14, y: 590 };
  function cardRect(i) { var tw = 4 * CARD.w + 3 * CARD.gap, x0 = 640 - tw / 2; return { x: x0 + i * (CARD.w + CARD.gap), y: CARD.y, w: CARD.w, h: CARD.h }; }
  var BTN = { auto: { x: 862, y: 12, w: 150, h: 54 }, spd: { x: 1022, y: 12, w: 76, h: 54 }, size: { x: 12, y: 12, w: 130, h: 54 } };
  function button(b, label, on) { V.fillStyle = '#140C1C'; V.fillRect(b.x - 3, b.y - 3, b.w + 6, b.h + 6); V.fillStyle = on ? '#FFC440' : '#131C40'; V.fillRect(b.x, b.y, b.w, b.h); V.fillStyle = on ? '#E07A10' : '#0A1024'; V.fillRect(b.x, b.y + b.h - 5, b.w, 5); txt(label, b.x + b.w / 2, b.y + b.h / 2 - 2, 36, on ? '#3A1A02' : '#DCE6FF', 'center', on ? '#FFF0A8' : '#140C1C'); }
  function hud() {
    // plate
    var bossIn = 5 - Math.max(0, S.waveIdx % 5), plate = S.mode === 'boss' ? 'SEA ' + S.sea + '   BOSS WAVE' : 'SEA ' + S.sea + '   WAVE ' + S.wave + '   BOSS IN ' + bossIn;
    V.fillStyle = '#140C1C'; V.fillRect(436, 8, 408, 62); V.fillStyle = S.mode === 'boss' ? '#5A0A18' : '#131C40'; V.fillRect(440, 12, 400, 54); V.fillStyle = '#C98A1C'; V.fillRect(440, 12, 400, 3); V.fillRect(440, 63, 400, 3);
    txt(plate, 640, 38, 40, S.mode === 'boss' ? '#FF8070' : '#FFF4D8');
    button(BTN.auto, S.auto ? 'AUTO' : 'MANUAL', S.auto); button(BTN.spd, '2x', S.speed === 2); button(BTN.size, 'SIZE ' + S.size, false);
    // coins
    var cb = S.g - S.coinBump < 120 ? 1.15 : 1; V.fillStyle = '#140C1C'; V.fillRect(1124, 12, 148, 58); V.fillStyle = '#0E1430'; V.fillRect(1127, 15, 142, 52);
    V.fillStyle = '#C98A1C'; V.fillRect(1162, 26, 30, 30); V.fillStyle = '#FFD23C'; V.fillRect(1164, 28, 24, 24); V.fillStyle = '#FFF4A0'; V.fillRect(1168, 32, 6, 6);
    txt(String(Math.round(S.coinShow)), 1236, 41, 42 * cb, '#FFD23C');
    S.coins3.forEach(function (c) { if (S.g < c.born) return; var sp = Math.abs(Math.sin((S.g - c.born) / 70)); V.fillStyle = '#140C1C'; V.fillRect(c.x - 9, c.y - 9, 18, 18); V.fillStyle = '#C98A1C'; V.fillRect(c.x - 7 * sp, c.y - 7, Math.max(3, 14 * sp), 14); V.fillStyle = '#FFD23C'; V.fillRect(c.x - 5 * sp, c.y - 5, Math.max(2, 10 * sp), 10); });
    // big hero HP near the cards
    var hh = S.hero; txt('HP', 108, 648, 36, '#B8F07C', 'right'); bar(122, 636, 214, 26, hh.hp / hh.max, S.g - S.flashT < 400 && (Math.floor(S.g / 60) & 1) ? '#FFFFFF' : '#4ADE6A', '#123A24', '#B8F07C'); txt(Math.max(0, Math.round(hh.hp)) + '', 229, 650, 28, '#FFFFFF');
    // cards
    cards.forEach(function (c, i) { var r = cardRect(i), ready = c.ch >= 1, pulse = ready && (Math.floor(S.g / 220) & 1), ref = S.g - S.refuse[i] < 350, dx = ref ? Math.round(Math.sin(S.g / 25) * 5) : 0, bump = S.g - S.bump[i] < 160 ? 4 : 0;
      var x = r.x + dx, y = r.y + bump;
      V.fillStyle = '#140C1C'; V.fillRect(x - 4, y - 4, r.w + 8, r.h + 8); V.fillStyle = ready ? (pulse ? '#FFE070' : '#FFC440') : '#8A6A3A'; V.fillRect(x - 1, y - 1, r.w + 2, r.h + 2);
      V.fillStyle = '#131C40'; V.fillRect(x + 4, y + 4, r.w - 8, r.h - 8);
      V.imageSmoothingEnabled = false; V.drawImage(icon(c.icon), x + r.w / 2 - 30, y + 8, 60, 60);
      txt(c.word, x + r.w / 2, y + 84, 32, ready ? '#FFE070' : '#DCE6FF');
      bar(x + 12, y + r.h - 20, r.w - 24, 9, c.ch, ready ? '#FFD23C' : '#5FD4FF', '#0A1024');
      if (ready && (!S.auto || (S.firstReady[i] && S.g - S.firstReady[i] < 1500))) { var bob = Math.round(Math.sin(S.g / 110) * 6); txt('TAP', x + r.w / 2, y - 30 + bob, 46, '#FFFFFF'); }
      if (ref) txt('SOON', x + r.w / 2, y - 26, 34, '#9FE8FF');
    });
    if (S.newCard) { var a = S.g - S.newCard.born, r2 = cardRect(S.newCard.idx); if (a < 1400) { var u = eo(a / 900), x2 = 640 + (r2.x + 34 - 640) * u, y2 = 300 + (r2.y + 8 - 300) * u; V.drawImage(icon('fruit'), x2 - 30 * (2 - u), y2 - 30 * (2 - u) + 30, 60 * (2 - u), 60 * (2 - u)); if (a < 900) txt('NEW SKILL: ' + NEWCARD.word, 640, 230, 70, '#FF8070'); }
      if (a >= 900 && !S.newCard.done) { S.newCard.done = 1; var c2 = cards[S.newCard.idx]; c2.word = NEWCARD.word; c2.s = NEWCARD.s; c2.f = NEWCARD.f; c2.ch = 1; c2.readyAt = S.g; S.bump[S.newCard.idx] = S.g; log('special', 'new_skill'); }
      if (a < 1600) { var rr = cardRect(S.newCard.idx); if (a > 900) txt('NEW', rr.x + rr.w / 2, rr.y - 30, 44, '#FF8070'); } }
  }
  function bossHud() {
    var b = S.boss; if (!b) return; var u = bossHp(); txt(b.B.name, 640, 96, 40, '#FF8070');
    bar(390, 116, 500, 22, u, '#E8402C', '#3A0A12', '#FF8A70');
    var hh = S.hero, hp = b.B.hero(b.t); var hx = hp.x * 4, hy = (hp.y - 50) * 4 - KN.bossLift; bar(Math.round(hx - 44), Math.round(hy), 88, 10, hh.hp / hh.max, '#4ADE6A', '#123A24', '#B8F07C');
    if (S.heroHurtNum && S.g - S.heroHurtNum.born < 800) { var a = S.g - S.heroHurtNum.born; txt('-' + S.heroHurtNum.v, hx, hy - 30 - 30 * eo(a / 200), 64, '#FF5A4A'); }
    if (S.bossNum && S.g - S.bossNum.born < 700) { var a2 = S.g - S.bossNum.born; txt(String(S.bossNum.v), 1000, 300 - 30 * eo(a2 / 200), 90, '#FFD23C'); }
  }
  function bossOverlay() {
    var b = S.boss; OV.clearRect(0, 0, 320, 180); var any = false;
    if (b.strike && S.g - b.strike.t < 380) { any = true; var a = S.g - b.strike.t; E.FXT.arc(OV, { x: 246, y: 96, r: b.strike.ult ? 80 : 56, a0: -2.2, a1: 0.9, th: b.strike.ult ? 14 : 9, life: 380, col: b.strike.ult ? '#FF6FA8' : '#5FD4FF', edge: '#FFFFFF', deep: b.strike.ult ? '#7A1622' : '#2A6FB0' }, a, a / 380); }
    if (b.punish) { any = true; var pt = b.punish.t; if (pt < 900) { OV.fillStyle = 'rgba(255,200,60,0.22)'; OV.fillRect(0, 0, 320, 180);
        E.FXT.arc(OV, { x: 250, y: 70, r: 96, a0: -2.5, a1: 1.0, th: 18, life: 700, col: '#FFD23C', edge: '#FFFFFF', deep: '#C98A1C' }, Math.max(0, pt - 180), Math.max(0, pt - 180) / 700);
        if (pt > 260) E.FXT.star(OV, { x: 262, y: 56, L: 30, col: '#FFD23C', life: 400 }, pt - 260, (pt - 260) / 400); } }
    if (any) { V.imageSmoothingEnabled = false; V.drawImage(ovl, 0, -KN.bossLift, 1280, 720); }
    if (b.punish && b.punish.t > 260) { var q = Math.min(1, (b.punish.t - 260) / 500); txt(String(Math.round(12800 * eo(q))), 900, 230, 130, '#FFD23C'); if (b.punish.t > 300) txt('FINISHER!', 640, 380, 100, '#FFFFFF'); }
    if (!b.punish && b.brk && !b.dead) txt('FINISH', 1040, 140, 60, '#FFD23C');
  }
  function render() {
    var so = shakeOff(), c = cam();
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false;
    if (S.mode === 'boss' || (S.mode === 'live' && false)) {
      var b = S.boss, bt = b.punish ? b.t : b.t; M2.render(b.B, Math.min(bt, b.B.dur - 1), O);
      V.fillStyle = '#5A3420'; V.fillRect(0, 0, 1280, 720); V.drawImage(off, so[0], so[1] - KN.bossLift); bossOverlay(); bossHud();
    } else {
      var hideF = S.mode === 'clip' ? (S.clip.foe || true) : null;
      drawWorld(hideF);
      V.drawImage(wl, 0, 0, c.lw, c.lh, so[0], so[1], c.lw * c.k, c.lh * c.k);
      if (S.mode === 'clip') { E.S.t = S.clip.t; E.S.clip = S.clip.c; E.draw(); V.drawImage(document.getElementById('lab'), 0, 0, 1280, 720, KN.hxS - 92 * c.k + so[0], KN.gyS - 126 * c.k + so[1], 256 * c.k, 144 * c.k); }
      if (S.mode === 'live') overheads();
    }
    if (S.g - S.flashT < 250) { V.fillStyle = 'rgba(124,255,176,' + (0.3 * (1 - (S.g - S.flashT) / 250)).toFixed(2) + ')'; V.fillRect(0, 0, 1280, 720); }
    numsWords(); hud();
  }

  /* ------------------------------------------------------------ input */
  function fit() { var sw = window.innerWidth, sh = window.innerHeight, s = Math.min(sw / 1280, sh / 720); view.style.width = Math.round(1280 * s) + 'px'; view.style.height = Math.round(720 * s) + 'px'; view.style.marginLeft = -Math.round(640 * s) + 'px'; view.style.marginTop = -Math.round(360 * s) + 'px'; }
  window.addEventListener('resize', fit); fit();
  function inR(p, r) { return p.x >= r.x - 6 && p.x <= r.x + r.w + 6 && p.y >= r.y - 6 && p.y <= r.y + r.h + 6; }
  var TAPS = [];
  function onTap(p) {
    var what = 'none';
    if (inR(p, BTN.auto)) { S.auto = !S.auto; what = 'auto'; }
    else if (inR(p, BTN.spd)) { S.speed = S.speed === 2 ? 1 : 2; what = 'speed'; }
    else if (inR(p, BTN.size)) { setSize(S.size % 3 + 1); what = 'size'; }
    else { for (var i = 0; i < 4; i++) if (inR(p, cardRect(i))) { what = 'card' + i + ':' + tapCard(i); break; } }
    if (what === 'none') { // the fight answers: a tap on a foe shows its name and guard; anywhere else a dust puff at the captain
      var f = engaged(); if (f && S.mode === 'live') { var q = toS(f.x, 40); word(f.id.toUpperCase(), q.x, q.y - 60, '#FFF4D8', 44, 700); what = 'foe'; }
      else { word('FIGHTING!', 640, 200, '#FFF4D8', 44, 600); what = 'scene'; } }
    TAPS.push(what); return what;
  }
  view.addEventListener('pointerdown', function (e) { var r = view.getBoundingClientRect(); onTap({ x: (e.clientX - r.left) * 1280 / r.width, y: (e.clientY - r.top) * 720 / r.height }); });
  window.addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') setSize(+e.key); });

  /* ------------------------------------------------------------ boot */
  var last = 0;
  function frame(t) { var dt = last ? Math.min(120, t - last) : 16;   /* real time even when the first frames are slow (sprites drawn on first use) */ last = t; try { if (S.mode !== 'boot') { update(dt); render(); } } catch (e) { ERR.push(String(e && e.stack || e)); } requestAnimationFrame(frame); }
  function warm(done) {
    var ids = Object.keys(FOES), jobs = [], an = ['idle', 'walkin', 'hit', 'windup', 'attack', 'stagger', 'hurt_air'];
    ids.forEach(function (id) { var h = FOES[id].elite ? E.bossH(id) : E.foeH(id); an.forEach(function (a) { for (var i = 0; i < P.len(h, a); i++) jobs.push([h, a, i, true]); }); });
    ['hit', 'stagger'].forEach(function (a) { for (var i = 0; i < P.len(E.hero, a); i++) jobs.push([E.hero, a, i, false]); });
    var i = 0; (function step() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 30) { var j = jobs[i++]; E.spr(j[0], j[1], j[2], j[3], j[3] ? '' : E.TRAIL, '', false); } if (i < jobs.length) setTimeout(step, 0); else done(); })();
  }
  function start() {
    COL = E.COL; setSize(KN.size0); heroInit(); T0 = performance.now(); S.g = 0;
    // opens mid-fight: one foe already flying off, the next one guard-cracked and hurting, the captain mid-swing
    var gone = new Foe('oni', KN.engageX + 10, 'idle'); gone.dead = { t: -260, vx: 260, vy: -300 }; S.foes.push(gone);
    var f1 = new Foe('colossus', KN.engageX, 'idle'); f1.hp = 230; f1.guard = 3; f1.windCd = 2600; S.foes.push(f1);
    var f2 = new Foe('oni', KN.waitX, 'idle'); S.foes.push(f2);
    S.waveIdx = 0; S.wave = 1; log('wave', 1); S.mode = 'live'; S.punishWaitT = -9999;
    window.CORE2.ready = true;
  }
  window.CORE2 = {
    ready: false,
    state: function () { var f = engaged(); return { t: now(), mode: S.mode, sea: S.sea, wave: S.wave, bossIn: 5 - Math.max(0, S.waveIdx % 5), coins: S.coins, auto: S.auto, speed: S.speed, size: S.size, scale: S.k,
      heroPct: Math.round(55 * S.k / 720 * 1000) / 10, heroHp: Math.round(S.hero ? S.hero.hp : 0), foes: S.foes.filter(function (q) { return !q.dead; }).map(function (q) { return { id: q.id, hp: q.hp, max: q.max, guard: q.guard, st: q.st, x: q.x }; }),
      cards: cards.map(function (c) { return { word: c.word, ch: Math.round(c.ch * 100) / 100 }; }), clip: S.clip ? S.clip.key : null, boss: S.boss ? { t: Math.round(S.boss.t), hp: bossHp() } : null, errors: ERR.slice(), engineErrors: E.errors ? E.errors() : [], taps: TAPS.slice() }; },
    tap: function (i) { return tapCard(i); }, auto: function (b) { S.auto = !!b; }, speed: function (n) { S.speed = n === 2 ? 2 : 1; }, size: function (n) { setSize(n); },
    log: function () { return LOG.slice(); }, click: function (x, y) { return onTap({ x: x, y: y }); }, cardRect: cardRect, BTN: BTN, KN: KN
  };
  /* draw first: the engine sets up its canvases and the captain synchronously inside boot (only its sprite warm-up is slow), so the fight starts
     the moment PEOPLE is ready and every sprite is drawn on first use; the warm-ups run behind. */
  function sky() { V.fillStyle = '#1B2350'; V.fillRect(0, 0, 1280, 720); V.fillStyle = '#4A2E1A'; V.fillRect(0, 560, 1280, 160); }
  sky();
  window.PEOPLE.ready(function () { P = window.PEOPLE; E.boot(function () {}); M2.boot(function () {}); start(); setTimeout(function () { warm(function () {}); }, 6000); });
  requestAnimationFrame(frame);
})();
