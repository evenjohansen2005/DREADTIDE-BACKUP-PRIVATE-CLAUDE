/* FIGHT CORE 2, VARIANT C "COMBO" (brief 062 + addendum 93). One file. Numbers are knobs in KN.
   The idea: the four cards CHAIN. A card fired while another card's chain window is open (its clip + 2 s) makes a LINK
   (a gold chain yanks the enemies up: launch, then the next card slams them, x1.5); a third makes a COMBO FINISHER
   (gold world, one giant cut through every enemy on screen, x3 loot). AUTO fires full cards (chains by luck);
   MANUAL lets the player hold full cards and fire them in a row.
   Addendum 93: HP bars (hero over his head + big near the cards; enemies small; boss under the plate); enemies hit back
   (wind-up, number, flinch); ordinary enemies take 3-5 basic hits; a card on a healthy enemy plays the HIT part of its clip,
   on a low enemy (FINISH) the whole KILL clip. SECOND WIND at 15 % HP.
   Built on the dojo engine (DJ) for the fight and on M2 for the boss (both loaded, never edited). The engine draws into a
   hidden 1280x720 canvas; this file composes it at 2/3/4 screen px per art px (SIZE) over a wider backdrop and draws the HUD. */
(function () {
  'use strict';
  var KN = {
    heroMax: 1000, regen: 0.2, secondWind: 0.15,
    low: 0.4,                                  // an enemy at or under 40 % HP shows FINISH: the next card plays its kill clip
    basic: [70, 105], enemyHit: [38, 62], atkEvery: 2,
    hpOf: { fodder: 120, normal: 300, elite: 650 },
    cardDmg: [190, 170, 210, 330], splash: 0.5, linkMult: 1.5, bossCardMult: 3.5, autoGap: 0.6, bossOpen: 4000,
    charge: [9, 10, 11, 16],                   // seconds to fill
    charge0: [0.72, 0.54, 0.33, 0],            // opening: WEAPON full at 2.5 s, STYLE at 4.6 s, FRUIT at 7.4 s (first chain in AUTO)
    autoDelay: 1.5, window: 2.0, tapNudge: 0.04,
    coins: { fodder: 3, normal: 5, elite: 12 }, finLoot: 3,
    boss: { hp: 2600, hit: 380 },
    pxa: [2, 3, 4], size0: 1,                  // screen px per art px; hero is 57 art px tall -> 16 / 24 / 32 % of 720
    anchor: [146, 482]                         // art x 146 (between hero and foes) at screen x 640; the deck line at screen y 482
  };
  var CARDS = [
    { slot: 'WEAPON', key: 's1/keelS', name: 'KEEL BREAKER', col: '#5FD4FF', verb: 'SLAM' },
    { slot: 'STYLE', key: 's2/smokefan_s', name: 'SMOKE FAN', col: '#C9A0FF', verb: 'SMOKE' },
    { slot: 'FRUIT', key: 's3/hourglassS', name: 'HOURGLASS', col: '#FFB03C', verb: 'SAND' },
    { slot: 'ULTIMATE', key: 's2/skyfire_f', name: 'SKYFIRE SALUTE', col: '#FF6FA8', verb: 'BLAST', finisherOnly: true }
  ];
  var NEWSKILL = { slot: 'WEAPON', key: 's1/moonwellF', name: 'MOONWELL', col: '#C8F4FF', verb: 'MOON' };
  var BOSSES = [
    { id: 'beacon', hurt: 4700, open: [5000, 5440], brk: 6700, end: 8800, hits: [6020, 6190, 6360, 6560] },
    { id: 'hourglass', hurt: 4400, open: [5300, 5600], brk: 6500, end: 9300, hits: [5750, 5920, 6090, 6300] },
    { id: 'hoard', hurt: 4950, open: [5050, 5500], brk: 6650, end: 9100, hits: [5900, 6070, 6240, 6450] }
  ];
  var FODDER = ['urchin'], NORMAL = ['recruit', 'cadet', 'smuggler', 'fencer', 'bruiser'], ELITE = ['officer'];
  var SLOTX = [138, 178, 218, 258], ONSCREEN = 3;   // 40 art px apart: half a body between fighters; at most three on screen, the rest queue off screen

  var E, COL, GY, HX, W = 256, H = 144;
  var lab, scr, X, hud, Hc, back, BX;
  var REAL = 0, G = 0;                         // seconds: real (log clock) and game (charges, windows; x speed)
  var LOG = [];
  var T0W = 0; function log(e, v) { LOG.push({ t: +((ADV ? REAL : (performance.now() - T0W) / 1000)).toFixed(2), e: e, v: v }); }
  var ADV = false;
  var seed = 1234567; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  function ri(a, b) { return Math.round(a + (b - a) * rnd()); }

  var ST = { sea: 1, wave: 0, Q: [], uid: 0, hero: { hp: KN.heroMax, max: KN.heroMax, flash: 0 }, auto: true, speed: 1, size: KN.size0,
    phase: 'fight', coins: 0, coinShow: 0, chain: { n: 0, until: -1, lastCard: -1 }, plan: [], cur: null, curT: 0, prev: null, prevT: 0, paused: false,
    boss: null, bossN: 0, words: [], parts: [], strikes: [], shake: 0, ready: false, rewardT: 0 };
  var cards = [];

  /* ---------------------------------------------------------------- enemies */
  function mkEnemy(kind) { var pool = kind === 'fodder' ? FODDER : kind === 'elite' ? ELITE : NORMAL, id = pool[ri(0, pool.length - 1)], m = KN.hpOf[kind];
    return { uid: ++ST.uid, id: id, kind: kind, hp: m, max: m, show: m, atkN: 0, placed: false, dead: false }; }
  function spawnWave() {
    ST.wave++;
    if (ST.wave === 5) { startBoss(); return false; }
    var n = ST.wave === 1 ? 3 : ri(2, 4), Q = [];
    for (var i = 0; i < n; i++) Q.push(mkEnemy(ST.wave >= 3 && i === n - 1 && ST.wave % 2 === 0 ? 'elite' : (i === 0 && ST.wave === 1) || rnd() < 0.3 ? 'fodder' : 'normal'));
    ST.Q = Q; log('wave', ST.wave + (ST.sea - 1) * 5);
    if (ST.wave > 1) { var h = ST.hero, add = Math.round(h.max * KN.regen); add = Math.min(add, h.max - h.hp); if (add > 0) { h.hp += add; heroNum('+' + add, '#7CF0A0'); } }
    plateUpdate(); return true;
  }
  function front() { return ST.Q[0]; }
  function isLow(e) { return e.hp > 0 && e.hp <= e.max * KN.low; }

  /* ---------------------------------------------------------------- clip helpers */
  var NCLIP = 0;
  function reg(c) { var k = 'k' + (++NCLIP); c.fx.forEach(function (f) { f.clip = c; }); E.DEFS.c2 = E.DEFS.c2 || {}; E.def('c2', k, function () { return c; }); return E.get('c2', k); }
  function foeFor(e, i, entering, c) { var f = new E.Foe(E.foeH(e.id), SLOTX[i], !e.placed ? 40 + (c._nIn = (c._nIn || 0) + 1) * 90 - 90 : -1000, 260); f._en = e; e.placed = true; return f; }
  function onScreen() { return ST.Q.slice(0, ONSCREEN); }
  function anyEntering() { return onScreen().some(function (e) { return !e.placed; }); }
  function ev(c, g, fn) { (c._ev = c._ev || []).push({ g: g, fn: fn }); }
  function hitNum(c, f, g, d, o) { o = o || {}; c.hit(f, g, { dmg: d, size: o.size || 2, ncol: o.ncol || COL.pale, nshade: o.nshade || COL.gold, kb: o.kb === undefined ? 2 : o.kb, stop: o.stop || 30, shake: o.shake || 1, star: o.star || 7, sparks: 5, white: 0, kill: o.kill ? 1 : 0, death: o.death, launch: o.launch, col: o.col }); }
  function killFx(c, f, g, kind) { if (kind === 'split' || kind === 'shatter') f.death.hold = 40; window.BEATS.deathFx(c, f, g, kind, { life: 380 }); }
  function enemyDies(c, f, g, e, fin) { ev(c, g, function () { e.hp = 0; e.dead = true; ST.Q = ST.Q.filter(function (q) { return q !== e; }); log('kill', e.id); loot(f, e, fin ? KN.finLoot : 1); plateUpdate(); }); }
  function dmgEv(c, g, e, d) { ev(c, g, function () { e.hp = Math.max(0, e.hp - d); log('hit', d); }); }

  /* the enemy's attack: wind-up (lean back), strike (lunge), the hero flinches, a red number */
  function enemyAttack(c, f, e, w0) {
    var s = w0 + 380, d = ri(KN.enemyHit[0], KN.enemyHit[1]) * (e.kind === 'elite' ? 2 : e.kind === 'fodder' ? 0.6 : 1) | 0;
    f.pose = function (g) { if (g >= w0 && g < s) return { anim: 'windup', tick: 0, dx: 3, keep: 1 }; if (g >= s && g < s + 160) return { anim: 'attack', tick: 6, dx: -18, keep: 1 }; if (g >= s + 160 && g < s + 260) return { anim: 'attack', tick: 8, dx: -8, keep: 1 }; return null; };
    f._tell = [w0, s];
    c.nums.push({ g0: s, x: HX + 2, y: GY - 66, v: String(d), s: 3, col: '#FF8A70', shade: COL.red, life: 620 });
    c.shakes.push({ g: s, amp: 3, dur: 160, dir: 'x' });
    c.fx.push({ type: 'star', g0: s, x: HX + 10, y: GY - 34, L: 8, col: COL.red, life: 110 });
    c._flinch = [s, s + 240];
    ev(c, s, function () { heroHurt(d); });
    return s;
  }
  function heroHurt(d) { var h = ST.hero; h.hp = Math.max(0, h.hp - d); h.flash = REAL; log('hurt', d);
    if (h.hp <= h.max * KN.secondWind) { h.hp = h.max; h.sw = REAL; log('special', 'second_wind'); word('SECOND WIND', '#7CF0A0', 64, 0.9); } }
  function heroPoseFn(c, base) { return function (g) { var fl = c._flinch; if (fl && g >= fl[0] && g < fl[1]) return { anim: 'hit', tick: g < fl[0] + 120 ? 1 : 2, x: HX - 5 }; return base(g); }; }

  /* ---------------------------------------------------------------- BASIC: two swings at the front enemy, maybe its attack */
  function buildBasic(opening) {
    var c = new E.Clip('c2', 'basic'); c._kind = 'basic';
    var entering = anyEntering();
    onScreen().forEach(function (e, i) { c.foes.push(foeFor(e, i, entering, c)); });
    var f = c.foes[0], e = f._en, hp = e.hp, t0 = entering ? 420 : 40, swings = [], g, end, kind = ['a', 'b', 'c'];
    if (opening) {   /* opens mid-swing: an enemy already flying off, the hero in his follow-through */
      var fly = new E.Foe(E.foeH('urchin'), 132, -1000, 200); c.foes.push(fly); var ef = mkEnemy('fodder'); fly._en = ef;
      c.hit(fly, 30, { dmg: 118, size: 3, kb: 0, stop: 40, shake: 2, star: 10, sparks: 7, white: 0, kill: 1, death: 'star', launch: [240, -380, 12] }); killFx(c, fly, 30, 'star');
      ev(c, 30, function () { log('hit', 118); log('kill', 'urchin'); loot(fly, ef, 1); });
      swings.push({ b: -60, kind: 'c' }); t0 = 520;
    }
    for (var k = 0; k < 2 && hp > 0; k++) {
      var b = t0 + k * 380; g = b + 75; swings.push({ b: b, kind: kind[(ST.uid + k) % 3] });
      var d = ri(KN.basic[0], KN.basic[1]); hp -= d;
      c.fx.push({ type: 'arc', g0: g - 22, x: HX + 14, y: GY - 34, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 120 });
      var kill = hp <= 0, dk = ['star', 'split', 'star'][ST.uid % 3];
      hitNum(c, f, g, d, { kill: kill, death: dk, launch: [220, -420, 12], stop: kill ? 60 : 30, shake: kill ? 2 : 1 });
      if (kill) killFx(c, f, g, dk);
      dmgEv(c, g, e, d); if (kill) enemyDies(c, f, g, e, false);
    }
    if (hp > 0) { e.atkN++; if (e.atkN % KN.atkEvery === 1 || e.kind === 'elite') end = enemyAttack(c, f, e, g + 230) + 380; else end = g + 330; }
    else end = g + 420;
    c.dur = end;
    var base = function (q) { var s = null; for (var i = swings.length - 1; i >= 0; i--) if (q >= swings[i].b) { s = swings[i]; break; } if (!s || q > s.b + 600) return E.idle(q); return E.swing2(q, s.b, { kind: s.kind, ant: 45, str: 30, lunge: 6 }); };
    c.hero = heroPoseFn(c, base);
    return reg(c);
  }

  /* ---------------------------------------------------------------- CARD: the swarm clip, HIT part or whole KILL clip */
  function buildCard(ci, mult) {
    var cd = cards[ci].def, sp = cd.key.split('/'), c = E.DEFS[sp[0]][sp[1]](); c._kind = 'card'; c._card = ci;
    var e0 = front(), dmg = Math.round(KN.cardDmg[ci] * mult), f0 = c.foes[0];
    var kill = cd.finisherOnly || isLow(e0) || e0.hp - dmg <= 0;
    var kg = f0.death ? f0.death.g : (c.kills[0] || c.dur * 0.6);
    f0.h = E.foeH(e0.id); f0._en = e0; e0.placed = true; f0.enter = -1000;
    var tgtNums = c.nums.filter(function (n) { return n.g0 <= (kill ? c.dur : kg + 1) && /^\d+$/.test(String(n.to || n.v)); });
    if (!kill) {   /* HIT part: cut right after the big hit, the enemy stays */
      f0.death = null; c.kills = []; c.dur = Math.min(c.dur, kg + 280);
      c.fx = c.fx.filter(function (f) { return !(f.type === 'halves' || f.type === 'shards') && f.g0 <= c.dur; });
      c.nums = c.nums.filter(function (n) { return n.g0 <= c.dur; }); tgtNums = tgtNums.filter(function (n) { return n.g0 <= c.dur; });
      c.words = c.words.filter(function (w) { return w.g <= c.dur; });
    }
    var shown = Math.max(dmg, kill ? e0.hp : 0), tot = 0; tgtNums.forEach(function (n) { tot += +(n.to || n.v); });
    var left = shown; tgtNums.forEach(function (n, i) { var v = i === tgtNums.length - 1 ? left : Math.max(1, Math.round(shown * (+(n.to || n.v)) / (tot || 1))); left -= v; if (n.count) { n.to = v; } n.v = String(v); if (mult > 1) { n.col = COL.gold; n.shade = COL.orange; } });
    var hitG = tgtNums.length ? tgtNums[0].g0 : kg;
    if (kill) { dmgEv(c, kg, e0, e0.hp); enemyDies(c, f0, kg, e0, true); ev(c, kg, function () { log('special', 'finisher'); }); c.word(Math.max(0, kg - 10), 'FINISH!', { x: 150, y: 30, col: COL.gold, sh: COL.redD, size: 90, dur: 650 }); }
    else dmgEv(c, hitG, e0, Math.min(dmg, e0.hp - 1));
    /* the rest of the wave stands behind and takes the splash */
    var sg = kill ? kg : Math.min(kg, c.dur - 60);
    ST.Q.slice(1, ONSCREEN).forEach(function (e, i) {
      var f = new E.Foe(E.foeH(e.id), f0.x + 40 * (i + 1), -1000, 200); f._en = e; e.placed = true; c.foes.push(f);
      var d = Math.round(dmg * KN.splash * (cd.finisherOnly ? 1.6 : 1)), g = sg + 50 + i * 50, die = e.hp - d <= 0;
      hitNum(c, f, g, die ? e.hp : d, { kill: die, death: 'star', launch: [260, -400, 10], ncol: mult > 1 ? COL.gold : COL.pale });
      if (die) { killFx(c, f, g, 'star'); dmgEv(c, g, e, e.hp); enemyDies(c, f, g, e, false); } else dmgEv(c, g, e, d);
    });
    if (c.dur < sg + 50 + ONSCREEN * 50 + 200) c.dur = sg + 50 + ONSCREEN * 50 + 200;
    return reg(c);
  }

  /* ---------------------------------------------------------------- LINK: a gold chain yanks the enemies up (launch), the next card slams them */
  function buildLink(n, nextCard, fromCard) {
    var c = new E.Clip('c2', 'link'); c._kind = 'link';
    var entering = anyEntering();
    onScreen().forEach(function (e, i) { c.foes.push(foeFor(e, i, entering, c)); });
    var t0 = entering ? 300 : 0, yank = t0 + 230;
    c.hero = function (g) { if (g < t0 + 120) return { anim: 'crouch', tick: 0, x: HX - 3 }; if (g < yank + 120) return { anim: 'cast', tick: 4, x: HX, trail: E.TRAIL }; return E.idle(g); };
    var f0 = c.foes[0];
    if (f0) {
      c.fx.push({ type: 'chain', g0: t0 + 120, x0: HX + 12, y0: GY - 30, x1: f0.x - 4, y1: GY - 32, grow: 110, life: 240 });
      c.foes.forEach(function (f, i) { f.lift = function (g) { var a = g - yank - i * 30; if (a < 0 || a > 380) return 0; return -Math.round(26 * Math.sin(Math.PI * a / 380)); };
        var d = 25 + i * 3; hitNum(c, f, yank + i * 30, d, { kb: -4, stop: i ? 0 : 80, shake: 3, star: 9, ncol: COL.gold, col: COL.gold }); dmgEv(c, yank + i * 30, f._en, Math.min(d, f._en.hp - 1)); });
    }
    c.fx.push({ type: 'ring', g0: yank, x: f0 ? f0.x - 4 : 170, y: GY - 30, r0: 4, r1: 40, th: 4, life: 260, col: COL.gold, col2: COL.pale });
    c.word(yank, 'LINK x' + n, { x: 128, y: 44, col: COL.gold, sh: COL.redD, size: 110, dur: 560, tilt: -0.06 });
    c.word(yank + 60, CARDS_VERB(fromCard) + ' > ' + cards[nextCard].def.verb, { x: 128, y: 70, col: COL.pale, sh: COL.seaD, size: 56, dur: 500 });
    ev(c, yank, function () { log('special', 'link'); });
    c.dur = yank + 400;
    return reg(c);
  }
  function CARDS_VERB(i) { return i >= 0 ? cards[i].def.verb : 'HIT'; }

  /* ---------------------------------------------------------------- COMBO FINISHER (3 in a chain): the world turns gold, one cut through everything */
  function buildCombo() {
    var c = new E.Clip('c2', 'combo'); c._kind = 'combo';
    var entering = anyEntering();
    onScreen().forEach(function (e, i) { c.foes.push(foeFor(e, i, entering, c)); });
    var t0 = entering ? 360 : 60, cut = t0 + 260, die = cut + 260, far = Math.max(180, SLOTX[Math.max(0, c.foes.length - 1)] + 20);
    c.cutins.push({ g: t0, style: 'band', text: 'COMBO FINISHER', sub: 'CHAIN x3', col: COL.gold, band: '#7A4A10', band2: '#B07A1C' }); c.stop(t0, 760, 'cutin');
    c.bg = function (g) { return g >= t0 && g < die + 300 ? 'gold' : 'deck'; };
    c.hero = function (g) { if (g < t0) return { anim: 'crouch', tick: 0, x: HX - 3 }; if (g < cut) return { anim: 'dash', tick: 0, x: E.lerp(HX, far, E.eo((g - t0) / (cut - t0))), trail: E.TRAIL, ghosts: 1 };
      if (g < die + 200) return { anim: 'flurry_c', tick: 2, x: far, trail: E.TRAIL }; if (g < die + 420) return { anim: 'jump', tick: 0, x: E.lerp(far, HX, (g - die - 200) / 220), y: GY - 14 }; return E.idle(g); };
    c.fx.push({ type: 'speed', g0: t0, x0: 0, x1: W, y0: 40, y1: 130, n: 18, life: 300, seed: 5, col: COL.pale });
    c.fx.push({ type: 'arc', g0: cut, x: 150, y: GY + 6, r: 64, a0: -2.8, a1: 0.2, th: 13, life: 420, col: COL.gold, edge: COL.pale, deep: COL.goldD });
    c.slow(cut + 2, 220, 0.3);
    c.flashes.push({ g0: die, dur: 70, kind: 'neg', ink: COL.pale, col: COL.blk });
    var total = 0;
    c.foes.forEach(function (f, i) { var e = f._en, d = Math.max(e.hp, 1); total += d;
      c.fx.push({ type: 'line', g0: cut + 20 + i * 30, x0: f.x - 30, y0: GY - 50 + i * 6, x1: f.x + 18, y1: GY - 14 - i * 4, w: 3, life: 300, col: COL.pale, deep: COL.gold });
      c.hit(f, die + i * 40, { kb: 0, stop: i ? 0 : 90, shake: 6, dir: 'xy', star: 14, col: COL.gold, sparks: 12, white: 0, kill: 1, death: 'shatter' }); killFx(c, f, die + i * 40, 'shatter');
      dmgEv(c, die + i * 40, e, d); enemyDies(c, f, die + i * 40, e, true); });
    c.nums.push({ g0: die + 60, x: 150, y: 52, v: String(total || 999), s: 5, col: COL.gold, shade: COL.orange, life: 1000, count: 400, from: 0, to: total || 999, plate: 'burst' });
    c.word(die, 'FINISHER', { x: 128, y: 30, col: COL.gold, sh: COL.redD, size: 150, dur: 800 });
    ev(c, die, function () { log('special', 'combo_finisher'); });
    c.dur = die + 760;
    return reg(c);
  }

  /* ---------------------------------------------------------------- the reward clip (m6) */
  function buildReward() { var c = E.DEFS.m6.sky_tear(); c._kind = 'reward'; var kg = c.kills[0] || 1040; c.foes.forEach(function (f) { f._en = null; }); return reg(c); }

  /* ---------------------------------------------------------------- the director */
  function setCur(c) { ST.prev = ST.cur; ST.prevT = ST.curT; ST.cur = c; ST.curT = 0; c._ei = 0; if (c._ev) c._ev.sort(function (a, b) { return a.g - b.g; }); }
  function nextClip() {
    if (ST.phase !== 'fight') return;
    if (!ST.Q.length) { if (!spawnWave()) return; }
    var p = ST.plan.shift();
    if (!p) { setCur(buildBasic(false)); return; }
    if (p.k === 'card') { cardFires(p.i); setCur(buildCard(p.i, p.mult)); }
    else if (p.k === 'link') setCur(buildLink(p.n, p.next, p.from));
    else if (p.k === 'combo') setCur(buildCombo());
  }
  function cardFires(i) { var cd = cards[i]; log('card', cd.def.slot); cd.firedAt = REAL; }
  /* a card is fired (tap or AUTO) */
  function fire(i, by) {
    var cd = cards[i]; if (!ST.ready) return 'notready';
    if (cd.charge < 1) { cd.charge = Math.min(0.999, cd.charge + KN.tapNudge); nope(i); return 'charging'; }
    if (cd.queued) return 'queued';
    if (ST.phase === 'reward' || (ST.phase === 'boss' && (ST.boss.dead || ST.boss.finished && ST.boss.t >= ST.boss.cfg.open[1]))) { nope(i); return 'wait'; }
    cd.charge = 0; cd.queued = true; cd.fullAt = null;
    var ch = ST.chain, inWin = ch.n > 0 && (G <= ch.until || busyCard());
    ch.n = inWin ? ch.n + 1 : 1; var n = ch.n, mult = n >= 2 ? KN.linkMult : 1;
    if (ST.phase === 'boss') { bossStrike(i, n, mult); cd.queued = false; ch.lastCard = i; ch.until = G + 0.8 + KN.window; if (n >= 3) ch.n = 0; return 'boss'; }
    if (ST.phase !== 'fight') { cd.queued = false; cd.charge = 1; return 'wait'; }
    if (n >= 2) ST.plan.push({ k: 'link', n: n, next: i, from: ch.lastCard });
    ST.plan.push({ k: 'card', i: i, mult: mult });
    ch.show = n; if (n >= 3) { ST.plan.push({ k: 'combo' }); ch.n = 0; }
    ch.lastCard = i;
    ch.until = G + 30;   // stays open while the queue plays; set to end + window when the card clip ends
    if (ST.cur && ST.cur._kind === 'basic') nextClip();   // a tap fires it at once
    return 'fired';
  }
  function busyCard() { if (ST.phase !== 'fight') return false; return (ST.cur && ST.cur._kind !== 'basic') || ST.plan.length > 0; }

  /* ---------------------------------------------------------------- the boss (M2), pulled out wide */
  function startBoss() {
    var bc = BOSSES[ST.bossN % BOSSES.length], B = M2.get(bc.id); if (!B) { ST.wave = 0; return; }
    var W2 = Object.create(B); W2.scene = function (t) { var o = B.scene ? (B.scene(t) || {}) : {}; var q = {}; for (var k in o) q[k] = o[k]; q.noHud = true; return q; };
    W2.hp = function () { return ST.boss ? ST.boss.hp / ST.boss.max : 1; };
    ST.boss = { cfg: bc, B: W2, t: 0, hp: KN.boss.hp * (1 + 0.5 * ST.bossN), max: KN.boss.hp * (1 + 0.5 * ST.bossN), hurtDone: false, openT: 0, finished: false, dead: false, counterDmg: 0 };
    ST.phase = 'boss'; ST.Q = []; ST.plan = []; ST.chain.n = 0; ST.chain.show = 0; ST.chain.until = -1; cards.forEach(function (c) { c.queued = false; });
    log('boss_in', B.name); plateUpdate(); cards.forEach(function (cd) { if (cd.charge < 0.8) cd.charge = 0.8; });
    var bb = document.getElementById('bossbar'); bb.style.display = 'block'; bb.querySelector('.nm').textContent = B.name;
  }
  function bossTick(dtms) {
    var b = ST.boss, c = b.cfg, t = b.t, rate = 1;
    if (t >= c.open[0] && t < c.open[1] && !b.finished) { rate = 0.1; b.openT += dtms; if (b.openT > KN.bossOpen) b.finished = true; }
    b.t += dtms * rate;
    if (!b.hurtDone && b.t >= c.hurt) { b.hurtDone = true; heroHurt(KN.boss.hit); bossHeroNum('-' + KN.boss.hit); ST.shake = REAL; }
    c.hits.forEach(function (h, i) { if (t < h && b.t >= h) { var d = Math.round(b.hp / (c.hits.length - i)); if (i === c.hits.length - 1) d = b.hp; b.hp -= d; log('hit', d); } });
    if (!b.dead && b.t >= c.brk) { b.dead = true; b.hp = 0; log('boss_dead', b.B.name); loot(null, { kind: 'elite' }, 4); }
    if (b.t >= c.end) endBoss();
  }
  function bossStrike(i, n, mult) {
    var b = ST.boss, cd = cards[i]; cardFires(i);
    var low = b.hp <= b.max * KN.low, d = Math.round(KN.cardDmg[i] * KN.bossCardMult * mult * (n >= 3 ? 2 : 1));
    if (!low && b.hp - d < b.max * 0.25) d = Math.max(0, b.hp - Math.round(b.max * 0.25));
    if ((low || n >= 3) && !b.finished) { b.finished = true; log('special', 'finisher'); word('FINISH!', COL.gold, 110, 0.8); if (b.t < b.cfg.open[0]) b.t = b.cfg.open[1]; else if (b.t < b.cfg.open[1]) b.t = b.cfg.open[1]; }
    else { b.hp -= d; log('hit', d); }
    if (n === 2) { log('special', 'link'); word('LINK x2', COL.gold, 110, 0.6); }
    if (n >= 3) { log('special', 'combo_finisher'); word('FINISHER', COL.gold, 150, 0.9); loot(null, { kind: 'elite' }, 2); }
    ST.strikes.push({ t: REAL, col: cd.def.col, d: low ? 'FINISH' : String(d), big: n >= 3, img: cd.thumb });
    ST.shake = REAL;
  }
  function endBoss() {
    document.getElementById('bossbar').style.display = 'none';
    ST.phase = 'reward'; ST.bossN++; setCur(buildReward()); ST.prev = null; log('reward', 'sky_tear');
  }
  function afterReward() {
    /* the new skill lands on the WEAPON card by itself (first boss only), then the next sea */
    if (ST.bossN === 1) { var cd = cards[0]; cd.def = NEWSKILL; cd.thumb = THUMBS[NEWSKILL.key]; drawCard(0, true); cd.charge = 1; cd.fullAt = G; log('reward', 'new_skill:' + NEWSKILL.name); word('NEW SKILL', '#FF6FA8', 80, 1.2); flyNew(); }
    ST.sea++; ST.wave = 0; ST.phase = 'fight'; ST.boss = null; ST.prev = null;
    document.getElementById('tint').style.opacity = ST.sea === 2 ? 0.16 : ST.sea >= 3 ? 0.22 : 0;
    document.getElementById('tint').style.background = ST.sea === 2 ? '#0E6A7A' : '#7A1E4A';
    log('special', 'sea_' + ST.sea);
    nextClip();
  }

  /* ---------------------------------------------------------------- loot (coins fly to the counter) */
  function loot(f, e, mult) {
    var n = (KN.coins[e.kind] || 3) * mult, p;
    if (f && ST.cur) { var g = ST.cur.warp(ST.curT), pp = f.posAt(Math.min(g, f.death ? f.death.g : g)); p = proj(pp.x - 4, pp.y - 30); }
    else p = ST.phase === 'boss' ? [900, 360] : [760, 380];
    for (var i = 0; i < Math.min(40, n); i++) ST.parts.push({ t0: REAL, x: p[0], y: p[1], vx: -180 + rnd() * 420, vy: -260 - rnd() * 300, burst: 0.25 + rnd() * 0.12, fly: 0.35 + i * 0.012, v: 1 });
    ST.coins += n;
  }
  function word(s, col, size, dur) { ST.words.push({ t: REAL, s: s, col: col, size: size, dur: dur || 0.8 }); }
  var HNUM = []; function heroNum(s, col) { HNUM.push({ t: REAL, s: s, col: col }); }
  function bossHeroNum(s) { HNUM.push({ t: REAL, s: s, col: '#FF8A70', boss: 1 }); }

  /* ---------------------------------------------------------------- camera */
  function pxa() { return KN.pxa[ST.size]; }
  function camDJ() { var s = pxa(); return { s: s, x0: Math.round(KN.anchor[0] ? 640 - KN.anchor[0] * s : 0), y0: Math.round(KN.anchor[1] - GY * s) }; }
  function camM2() { var s = pxa() * 0.8, gy = M2.GY; return { s: s, x0: Math.round(640 - 175 * s), y0: Math.round(KN.anchor[1] - gy * s) }; }
  function proj(ax, ay) { var c = camDJ(); return [c.x0 + ax * c.s, c.y0 + ay * c.s]; }

  /* the wide backdrop: the engine's own band layout, as wide as the screen, in the clip's palette */
  var BACKS = {};
  function backdrop(pal, s, x0, y0) {
    var key = pal + '|' + s + '|' + x0 + '|' + y0; if (BACKS[key]) return BACKS[key];
    var p = E.PAL[pal] || E.PAL.deck, ox = Math.ceil(x0 / s) + 2, oy = Math.ceil(y0 / s) + 2, AW = Math.ceil(1280 / s) + 4, AH = Math.ceil(720 / s) + 4;
    var cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; var b = cv.getContext('2d'), i, o = GY - 150 + oy;
    b.fillStyle = p.sky; b.fillRect(0, 0, AW, AH); b.fillStyle = p.sky2; b.fillRect(0, 60 + o, AW, 40); b.fillStyle = p.sky3; b.fillRect(0, 88 + o, AW, 22);
    b.fillStyle = p.sea; b.fillRect(0, 110 + o, AW, 20); b.fillStyle = p.seaL; for (i = 0; i < 60; i++) b.fillRect((i * 37) % AW, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = p.rail; b.fillRect(0, 124 + o, AW, 6); b.fillStyle = p.post; for (i = (ox % 22); i < AW; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 116 + o, AW, 2);
    b.fillStyle = p.under; b.fillRect(0, 130 + o, AW, 12);
    b.fillStyle = p.deck; b.fillRect(0, 142 + o, AW, AH); b.fillStyle = p.deckL; b.fillRect(0, 142 + o, AW, 2); b.fillStyle = p.deckD; for (i = 0; i < 30; i++) b.fillRect(0, 148 + o + i * 7, AW, 1); for (i = 0; i < 200; i++) b.fillRect((i * 53) % AW, 148 + o + (i % 30) * 7, 1, 7);
    b.fillStyle = p.star; for (i = 0; i < 40; i++) b.fillRect((i * 71 + 13) % AW, 6 + (i * 17) % Math.max(8, 40 + oy), 1, 1);
    BACKS[key] = { cv: cv, dx: x0 - ox * s, dy: y0 - oy * s, s: s }; return BACKS[key];
  }

  /* ---------------------------------------------------------------- frame */
  var last = 0, lastAuto = -9;
  function tick(dtReal) {
    REAL += dtReal / 1000; var dt = dtReal * ST.speed; G += dt / 1000;
    if (!ST.ready) return;
    /* cards charge; AUTO fires a full card after 1.5 s */
    cards.forEach(function (cd, i) {
      if (cd.queued) return;
      if (cd.charge < 1) { cd.charge = Math.min(1, cd.charge + dt / 1000 / KN.charge[i]); if (cd.charge >= 1) cd.fullAt = G; }
      if (cd.charge >= 1 && ST.auto && ST.phase !== 'reward' && G - cd.fullAt >= KN.autoDelay && G - lastAuto >= KN.autoGap && (ST.phase !== 'boss' || ST.boss.t >= ST.boss.cfg.hurt)) { if (fire(i, 'auto') === 'fired' || ST.phase === 'boss') lastAuto = G; }
    });
    if (ST.phase === 'boss') { bossTick(dt); return; }
    var c = ST.cur; if (!c) return;
    ST.curT += dt; ST.prevT += dt;
    var g = c.warp(ST.curT);
    while (c._ev && c._ei < c._ev.length && c._ev[c._ei].g <= g) { var e = c._ev[c._ei++]; e.fn(); }
    if (ST.curT >= c.realDur()) {
      while (c._ev && c._ei < c._ev.length) { c._ev[c._ei++].fn(); }
      if (c._kind === 'card') { cards[c._card].queued = false; if (ST.chain.n > 0 || ST.plan.length) ST.chain.until = G + KN.window; if (!ST.plan.length) ST.chain.until = G + KN.window; }
      if (c._kind === 'combo') { ST.chain.n = 0; ST.chain.show = 0; ST.chain.until = -1; }
      if (c._kind === 'reward') { afterReward(); return; }
      nextClip();
    }
  }
  var PRE = { ok: false }, preCv = null;
  function drawPre() {
    var cam = camDJ(), bk = backdrop('deck', cam.s, cam.x0, cam.y0);
    X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false; X.drawImage(bk.cv, bk.dx, bk.dy, bk.cv.width * cam.s, bk.cv.height * cam.s);
    if (PRE.ok) { if (!preCv) { preCv = document.createElement('canvas'); preCv.width = W; preCv.height = H; } var g = preCv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, W, H);
      var t = performance.now(), ph = (t % 800) / 800, P = window.PEOPLE;
      P.draw(g, PRE.hero, HX, GY, { size: 'stage', anim: 'attack', tick: 4 + Math.floor(ph * 6), trail: '#5FD4FF' });
      PRE.foes.forEach(function (h, i) { var hit = i === 0 && ph > 0.3 && ph < 0.6; P.draw(g, h, SLOTX[i], GY, { size: 'stage', anim: hit ? 'hit' : 'idle', tick: hit ? 1 + (Math.floor(ph * 20) & 1) : Math.floor(t / 100) % 8, flip: true }); });
      X.drawImage(preCv, 0, 0, W, H, cam.x0, cam.y0, W * cam.s, H * cam.s); }
    Hc.setTransform(1, 0, 0, 1, 0, 0); Hc.clearRect(0, 0, 1280, 720); hudDom();
  }
  function render() {
    if (!ST.ready) { drawPre(); return; }
    var c;
    X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = false;
    var shk = REAL - ST.shake < 0.2 ? Math.round((1 - (REAL - ST.shake) / 0.2) * 6) * (Math.floor(REAL * 60) & 1 ? 1 : -1) : 0;
    if (ST.phase === 'boss') {
      var b = ST.boss, cm = camM2(); M2.render(b.B, b.t, lab.getContext('2d'));
      /* stretch the M2 frame's edges for the wide backdrop */
      var w = 1280 * cm.s / 4, h = 720 * cm.s / 4, L = lab;
      X.drawImage(L, 0, 0, 1, 720, 0, cm.y0, cm.x0 + 2, h); X.drawImage(L, 1279, 0, 1, 720, cm.x0 + w - 2, cm.y0, 1280 - cm.x0 - w + 4, h);
      var px0 = lab.getContext('2d').getImageData(4, 4, 1, 1).data; X.fillStyle = 'rgb(' + px0[0] + ',' + px0[1] + ',' + px0[2] + ')'; X.fillRect(0, 0, 1280, Math.max(0, cm.y0 + 2));
      X.drawImage(L, 0, 700, 1280, 1, 0, cm.y0 + h - 2, 1280, 720 - cm.y0 - h + 4);
      X.drawImage(L, 0, 0, 1280, 720, cm.x0 + shk, cm.y0, w, h);
    } else if ((c = ST.cur)) {
      var S = E.S; S.clip = c; S.t = ST.curT; S.list = []; S.prev = ST.prev; S.prevDur = ST.prev ? ST.prev.realDur() : 0;
      var g = c.warp(ST.curT), pal = c.bg ? (c.bg(g, ST.curT) || 'deck') : 'deck', cam = camDJ(), bk = backdrop(pal, cam.s, cam.x0, cam.y0);
      E.draw(); S.clip = null;
      X.drawImage(bk.cv, bk.dx, bk.dy, bk.cv.width * cam.s, bk.cv.height * cam.s);
      X.drawImage(lab, 0, 0, 1280, 720, cam.x0 + shk, cam.y0, 256 * cam.s, 144 * cam.s);
    }
    drawHud();
  }
  function frame(now) { var dt = last ? Math.min(100, now - last) : 16; last = now; if (!ST.paused) tick(dt); render(); requestAnimationFrame(frame); }

  /* ---------------------------------------------------------------- HUD canvas: bars over heads, tells, coins, words, boss strikes */
  function bar(x, y, w, h, v, col, back, flash) { Hc.fillStyle = '#140C1C'; Hc.fillRect(Math.round(x - w / 2) - 3, Math.round(y) - 3, w + 6, h + 6); Hc.fillStyle = back; Hc.fillRect(Math.round(x - w / 2), Math.round(y), w, h); Hc.fillStyle = flash ? '#FFF4D8' : col; Hc.fillRect(Math.round(x - w / 2), Math.round(y), Math.round(w * Math.max(0, Math.min(1, v))), h); }
  function txt(s, x, y, size, col, al) { Hc.font = size + "px 'Jersey 25', monospace"; Hc.textAlign = al || 'center'; Hc.textBaseline = 'middle'; Hc.lineJoin = 'round'; Hc.lineWidth = Math.max(6, size / 6); Hc.strokeStyle = '#140C1C'; Hc.strokeText(s, x, y); Hc.fillStyle = col; Hc.fillText(s, x, y); }
  function drawHud() {
    Hc.setTransform(1, 0, 0, 1, 0, 0); Hc.clearRect(0, 0, 1280, 720); Hc.imageSmoothingEnabled = false;
    var h = ST.hero, blink = Math.floor(REAL * 8) & 1;
    if (ST.phase === 'fight' && ST.cur) {
      var c = ST.cur, g = c.warp(ST.curT), cam = camDJ(), s = cam.s;
      c.foes.forEach(function (f) { var e = f._en; if (!e || !f.visible(g) || (f.death && g >= f.death.g)) return; var p = f.posAt(g), x = cam.x0 + (p.x - 2) * s, y = cam.y0 + (p.y - 66) * s;
        var shown = e.hp; if (e.dead) return; var low = isLow(e);
        bar(x, y, e.kind === 'elite' ? 84 : 60, 9, shown / e.max, low ? '#FF4A3A' : e.kind === 'elite' ? '#C9A0FF' : '#E8402C', '#3A0A12', low && blink);
        if (low) txt('FINISH', x, cam.y0 + (p.y + 9) * s, 34, blink ? '#FFD23C' : '#FFF4D8');
        if (f._tell && g >= f._tell[0] && g < f._tell[1]) txt('!', x + 40, y - 10, 54, blink ? '#FF3A3A' : '#FFF4D8'); });
      var hp = c.hero(g) || { x: E.HX }, hx = cam.x0 + ((hp.x || E.HX) + 2) * s, hy = cam.y0 + ((hp.y || GY) - 64) * s;
      bar(hx, hy, 70, 10, h.hp / h.max, h.hp < h.max * 0.3 ? '#E8402C' : '#3FBF5F', '#0E2A18', REAL - h.flash < 0.15);
      HNUM.forEach(function (n) { var a = REAL - n.t; if (a < 0.9 && !n.boss) txt(n.s, hx - 70, hy - 10 - a * 50, 40, n.col); });
    }
    if (ST.phase === 'boss') {
      var b = ST.boss, cm = camM2(), hs = b.B.hero ? b.B.hero(b.t) : { x: M2.HX, y: M2.GY }, bx = cm.x0 + hs.x * cm.s, by = cm.y0 + (hs.y - 66) * cm.s;
      bar(bx, by, 70, 10, h.hp / h.max, h.hp < h.max * 0.3 ? '#E8402C' : '#3FBF5F', '#0E2A18', REAL - h.flash < 0.15);
      HNUM.forEach(function (n) { var a = REAL - n.t; if (a < 1.0) txt(n.s, bx, by - 30 - a * 50, n.boss ? 64 : 40, n.col); });
      var tel = b.t > b.cfg.hurt - 900 && b.t < b.cfg.hurt; if (tel) txt('!', bx, by - 70, 90, blink ? '#FF3A3A' : '#FFF4D8');
      var bb = document.getElementById('bossbar'), low = b.hp <= b.max * KN.low && !b.dead; bb.querySelector('.fill').style.width = (100 * b.hp / b.max) + '%'; bb.className = 'ink' + (low ? ' fin' : '');
      ST.strikes = ST.strikes.filter(function (k) { return REAL - k.t < 0.9; });
      ST.strikes.forEach(function (k) { var a = REAL - k.t, u = a / 0.9, tx = cm.x0 + 250 * cm.s, ty = cm.y0 + 95 * cm.s;
        if (a < 0.3) { Hc.globalAlpha = 0.28 * (1 - a / 0.3); Hc.fillStyle = k.col; Hc.fillRect(0, 0, 1280, 720); Hc.globalAlpha = 1; }
        if (a < 0.45) { /* one big shape: a slash band across the boss, a third of the screen */ var L2 = 520 * Math.min(1, a / 0.08), th = (k.big ? 60 : 38) * (1 - a / 0.45);
          Hc.save(); Hc.translate(tx, ty); Hc.rotate(-0.55); Hc.fillStyle = '#140C1C'; Hc.fillRect(-L2 / 2 - 6, -th / 2 - 6, L2 + 12, th + 12); Hc.fillStyle = k.col; Hc.fillRect(-L2 / 2, -th / 2, L2, th); Hc.fillStyle = '#FFF4D8'; Hc.fillRect(-L2 / 2, -th / 6, L2, th / 3); Hc.restore(); }
        if (a < 0.25 && k.img) { var q = a / 0.25, ix = 640 + (tx - 640) * q, iy = 620 + (ty - 620) * q; Hc.drawImage(k.img, ix - 68, iy - 40, 136, 80); }
        txt(k.d, tx, ty - 120 - u * 40, k.big ? 120 : 84, k.d === 'FINISH' ? '#FFD23C' : '#FFF4D8'); });
    }
    /* coins in flight */
    var cx = 1280 - 16 - 30 - String(ST.coinShow).length * 22 - 40, cy = 36, arrived = 0;
    ST.parts = ST.parts.filter(function (p) { var a = REAL - p.t0, x, y; if (a < p.burst) { x = p.x + p.vx * a; y = p.y + p.vy * a + 900 * a * a; } else { var bx2 = p.x + p.vx * p.burst, by2 = p.y + p.vy * p.burst + 900 * p.burst * p.burst, q = (a - p.burst) / p.fly; if (q >= 1) { arrived++; return false; } q = q * q; x = bx2 + (cx - bx2) * q; y = by2 + (cy - by2) * q - Math.sin(Math.PI * q) * 60; }
      Hc.fillStyle = '#140C1C'; Hc.fillRect(Math.round(x) - 8, Math.round(y) - 8, 16, 16); Hc.fillStyle = '#C98A1C'; Hc.fillRect(Math.round(x) - 6, Math.round(y) - 6, 12, 12); Hc.fillStyle = '#FFD23C'; Hc.fillRect(Math.round(x) - 6, Math.round(y) - 6, 8, 8); return true; });
    if (arrived) { ST.coinShow = Math.min(ST.coins, ST.coinShow + arrived * Math.max(1, Math.round((ST.coins - ST.coinShow) / Math.max(1, ST.parts.length + arrived)))); bumpCoins(); }
    if (!ST.parts.length) ST.coinShow = ST.coins;
    ST.words = ST.words.filter(function (w) { return REAL - w.t < w.dur; });
    ST.words.forEach(function (w, i) { var a = REAL - w.t, sc = a < 0.08 ? 1.4 - 5 * a : 1; txt(w.s, 640, 250 - i * 10, Math.round(w.size * sc), w.col); });
    HNUM = HNUM.filter(function (n) { return REAL - n.t < 1.2; });
    hudDom();
  }
  var coinT = 0; function bumpCoins() { var el = document.getElementById('coins'); el.className = 'ink bump'; clearTimeout(coinT); coinT = setTimeout(function () { el.className = 'ink'; }, 90); }

  /* ---------------------------------------------------------------- DOM HUD */
  function plateUpdate() {
    document.getElementById('pSea').textContent = 'SEA ' + ST.sea;
    var w = ST.phase === 'boss' ? 5 : Math.max(1, ST.wave);
    document.getElementById('pWave').textContent = 'WAVE ' + w;
    var pb = document.getElementById('pBoss'), bc = BOSSES[ST.bossN % BOSSES.length], B = M2.get(bc.id), left = 5 - w;
    pb.innerHTML = ST.phase === 'boss' ? '<span class="boss">BOSS!</span>' : '<b>BOSS IN ' + left + '</b>';
    if (B && B._pt) { var cv = document.createElement('canvas'); cv.width = 20; cv.height = 20; cv.getContext('2d').drawImage(B._pt, 0, 0); pb.appendChild(cv); }
  }
  var lastDom = {};
  function hudDom() {
    var h = ST.hero, hb = document.getElementById('hpbig');
    var hw = (100 * h.hp / h.max).toFixed(1); if (lastDom.hw !== hw) { hb.querySelector('.fill').style.width = hw + '%'; hb.querySelector('.num').textContent = h.hp; hb.className = 'ink' + (h.hp < h.max * 0.3 ? ' low' : ''); lastDom.hw = hw; }
    var cn = String(ST.coinShow); if (lastDom.cn !== cn) { document.getElementById('coinN').textContent = cn; lastDom.cn = cn; }
    var ch = ST.chain, open = ch.n > 0 && (G <= ch.until || busyCard()), showN = open ? ch.n : (ch.show >= 3 && busyCard() ? 3 : 0), chEl = document.getElementById('chain');
    if (showN) { chEl.style.display = 'block'; chEl.querySelector('.n').textContent = 'CHAIN x' + showN; var left = busyCard() ? 1 : Math.max(0, (ch.until - G) / KN.window); chEl.querySelector('.wf').style.width = (100 * Math.min(1, left)) + '%'; }
    else chEl.style.display = 'none';
    var handAt = null;
    cards.forEach(function (cd, i) {
      var full = cd.charge >= 1 && !cd.queued, cls = 'card' + (full ? ' full' : '') + (full && (!ST.auto || G - cd.fullAt < KN.autoDelay) ? ' ask pulse' : '') + (full && open ? ' chainable' : '') + (cd.queued || REAL - (cd.firedAt || -9) < 0.25 ? ' fired' : '') + (cd.isNew && REAL - cd.isNew < 3 ? ' isnew' : '') + (cd.nope && REAL - cd.nope < 0.2 ? ' nope' : '');
      if (cd.cls !== cls) { cd.el.className = cls; cd.cls = cls; }
      var pc = Math.round(cd.charge * 100); if (cd.pc !== pc) { cd.fill.style.width = pc + '%'; cd.pc = pc; }
      if (full && handAt === null && (!ST.auto || G - cd.fullAt < KN.autoDelay) && REAL < 40) handAt = i;
    });
    var hand = document.getElementById('hand');
    if (handAt !== null) { var r = cards[handAt].el; hand.style.display = 'block'; hand.style.left = (306 + handAt * 170 + 96) + 'px'; hand.style.top = (600 + (Math.floor(REAL * 4) & 1) * 6) + 'px'; }
    else hand.style.display = 'none';
  }
  function nope(i) { cards[i].nope = REAL; }
  var THUMBS = {};
  function drawCard(i, isNew) { var cd = cards[i]; cd.el.querySelector('.wd').textContent = cd.def.slot; var t = cd.el.querySelector('canvas.th'), g = t.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, t.width, t.height); if (cd.thumb) g.drawImage(cd.thumb, 0, 0, t.width, t.height); if (isNew) cd.isNew = REAL; }
  function flyNew() { /* nothing extra: the card shows NEW and pulses; the reward clip already put the blade in his hand */ }
  function buildCards() {
    var box = document.getElementById('cards');
    CARDS.forEach(function (def, i) {
      var el = document.createElement('div'); el.className = 'card'; el.innerHTML = '<canvas class="th" width="136" height="80"></canvas><div class="wd ink"></div><div class="cb"><div class="cf"></div></div><div class="tap ink">TAP</div><div class="lk">LINK</div><div class="new ink">NEW</div>';
      box.appendChild(el); var cd = { def: def, el: el, fill: el.querySelector('.cf'), charge: KN.charge0[i], queued: false, fullAt: null, thumb: THUMBS[def.key] };
      cards.push(cd); drawCard(i);
      el.addEventListener('pointerdown', function (ev2) { ev2.preventDefault(); fire(i, 'tap'); });
    });
  }
  /* thumbnails: the skill's own key frame, cropped round the fight */
  function thumb(key) {
    var sp = key.split('/'), c = E.get(sp[0], sp[1]), ks = E.keys(key), ms = ks.length ? ks[Math.floor(ks.length * (key.indexOf('skyfire') >= 0 ? 0.75 : 0.55))] : c.realDur() / 2;
    var S = E.S; S.clip = c; S.t = ms; S.list = []; S.prev = null; E.draw(); S.clip = null;
    var t = document.createElement('canvas'); t.width = 136; t.height = 80; var g = t.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(lab, 55 * 5, 45 * 5, 170 * 5, 100 * 5, 0, 0, 136, 80); return t;
  }
  function pixIcons() {
    var cc = document.getElementById('coinIc').getContext('2d'); cc.fillStyle = '#140C1C'; cc.fillRect(1, 0, 8, 10); cc.fillRect(0, 1, 10, 8); cc.fillStyle = '#C98A1C'; cc.fillRect(1, 1, 8, 8); cc.fillStyle = '#FFD23C'; cc.fillRect(2, 1, 6, 6); cc.fillStyle = '#FFF4D8'; cc.fillRect(3, 2, 2, 2);
    var hc = document.getElementById('hand').getContext('2d'), rows = ['....11......', '...1ww1.....', '...1ww1.....', '...1ww1111..', '...1ww1ww1111', '.111ww1ww1ww1', '1ww1wwwwwwww1', '1wwwwwwwwwww1', '.1wwwwwwwwww1', '..1wwwwwwww1.', '...1wwwwww1..', '....111111...'];
    rows.forEach(function (r, y) { for (var x = 0; x < r.length && x < 12; x++) { if (r[x] === '1') { hc.fillStyle = '#140C1C'; hc.fillRect(x, y, 1, 1); } else if (r[x] === 'w') { hc.fillStyle = '#FFF4D8'; hc.fillRect(x, y, 1, 1); } } });
  }

  /* ---------------------------------------------------------------- fit + buttons */
  function fit() { var w = window.innerWidth, h = window.innerHeight, k = Math.min(w / 1280, h / 720), st = document.getElementById('stage'); st.style.transform = 'translate(' + Math.round((w - 1280 * k) / 2) + 'px,' + Math.round((h - 720 * k) / 2) + 'px) scale(' + k + ')'; }
  function setAuto(on) { ST.auto = !!on; var b = document.getElementById('bAuto'); b.textContent = on ? 'AUTO' : 'MANUAL'; b.className = 'btn ' + (on ? 'on' : 'man'); }
  function setSpeed(n) { ST.speed = n; document.getElementById('bSpd').className = 'btn' + (n > 1 ? ' on' : ''); }
  function setSize(n) { ST.size = ((n % 3) + 3) % 3; document.getElementById('bSize').textContent = 'SIZE ' + (ST.size + 1); }

  function boot() {
    E = window.DJ; COL = E.COL; GY = E.GY; HX = E.HX;
    lab = document.getElementById('lab'); scr = document.getElementById('scr'); X = scr.getContext('2d'); hud = document.getElementById('hud'); Hc = hud.getContext('2d');
    fit(); window.addEventListener('resize', fit); pixIcons();
    document.getElementById('bAuto').onclick = function () { setAuto(!ST.auto); };
    document.getElementById('bSpd').onclick = function () { setSpeed(ST.speed > 1 ? 1 : 2); };
    document.getElementById('bSize').onclick = function () { setSize(ST.size + 1); };
    window.addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') setSize(+e.key - 1); });
    scr.addEventListener('pointerdown', function () { /* never a dead tap: a tap on the fight adds a little charge to the emptiest card */ var lo = null; cards.forEach(function (cd, i) { if (!cd.queued && cd.charge < 1 && (lo === null || cd.charge < cards[lo].charge)) lo = i; }); if (lo !== null) { cards[lo].charge = Math.min(0.999, cards[lo].charge + KN.tapNudge); nope(lo); } });
    setSize(KN.size0);
    /* draw first (peek rule): the deck, the HUD and wave 1 at once; the captain and the wave as soon as PEOPLE is ready; the engine warms behind */
    buildCards(); spawnWave(); requestAnimationFrame(frame);
    window.PEOPLE.ready(function () { PRE.hero = PEOPLE.avatar(); PRE.foes = onScreen().map(function (e) { return PEOPLE.enemy(e.id); }); PRE.ok = true; E.boot(function () {
      E.S.paused = true; E.S.list = [];
      [CARDS[0].key, CARDS[1].key, CARDS[2].key, CARDS[3].key, NEWSKILL.key].forEach(function (k) { THUMBS[k] = thumb(k); });
      cards.forEach(function (cd, i) { cd.thumb = THUMBS[cd.def.key]; drawCard(i); });
      M2.boot(function () {
        ST.Q.forEach(function (e, i) { if (i < ONSCREEN) e.placed = true; }); setCur(buildBasic(true)); plateUpdate();
        window.CORE2.loadSec = +(performance.now() / 1000).toFixed(2); T0W = performance.now(); REAL = 0; G = 0; LOG.length = 0; log('wave', 1);
        ST.ready = true; window.CORE2.ready = true;
      });
    }); });
  }

  window.CORE2 = {
    ready: false, KN: KN,
    state: function () { return { t: +REAL.toFixed(2), sea: ST.sea, wave: ST.wave, phase: ST.phase, coins: ST.coins, hero: ST.hero.hp, heroMax: ST.hero.max, auto: ST.auto, speed: ST.speed, size: ST.size, heroPct: Math.round(57 * KN.pxa[ST.size] / 7.2),
      enemies: ST.Q.map(function (e) { return { id: e.id, kind: e.kind, hp: e.hp, max: e.max }; }), cards: cards.map(function (c) { return { slot: c.def.slot, name: c.def.name, charge: +c.charge.toFixed(2), queued: c.queued }; }),
      chain: ST.chain.n, clip: ST.cur ? ST.cur._kind : null, boss: ST.boss ? { name: ST.boss.B.name, hp: ST.boss.hp, max: ST.boss.max, t: Math.round(ST.boss.t) } : null }; },
    tap: function (i) { return fire(i, 'tap'); }, auto: function (on) { setAuto(on); return ST.auto; }, speed: function (n) { setSpeed(n); return ST.speed; }, size: function (n) { setSize(n); return ST.size; },
    log: function () { return LOG.slice(); }, pause: function (on) { ST.paused = !!on; return ST.paused; },
    advance: function (ms) { ADV = true; var n = Math.ceil(ms / 16); for (var i = 0; i < n; i++) tick(16); render(); },
    errors: function () { return (window.PEOPLE && PEOPLE.errors || []).concat(window.M2 && M2.errors || []); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
