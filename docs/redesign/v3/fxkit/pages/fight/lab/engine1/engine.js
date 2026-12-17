/* FIGHT ENGINE v1 (brief 066): ONE shared fight; every variation is a CONFIG. window.FIGHT.
   Built on: the dojo engine (../dojo/engine.js: sprites, FX painters, clip player), the P6 SPLITTER (../parts/p6-splitter/kit.js:
   any swarm clip played as HIT or KILL on live enemies with real HP), the swarm lanes s1/s2/s3/s5 (card clips) and the m1 cast
   (enemies). None of them is edited.
   HOW A CARD PLAYS IN PLACE: the clip is rendered by the dojo engine into its own art canvas, which this file enlarges to the size of
   OUR world and shifts (setTransform offset) so that clip coordinates land exactly on our deck (clip hero x 92 / feet 126 = our captain).
   The clip's background, dims, camera zoom, cut-ins, coin counter and HUD are switched off; its figures, effects and (rewritten, real)
   numbers are laid over our running world. Same deck, same palette, the enemies that are really there, numbers = real damage.
   Everything is in art pixels on one canvas shown at a WHOLE number scale k (hero 58 art px tall: k picks the size). */
(function () {
  'use strict';
  var FIGHT = window.FIGHT = { ready: false };
  var E, P, SPL;                    // DJ, PEOPLE, SPLIT
  var view = document.getElementById('view'), V = view.getContext('2d');
  var A = document.createElement('canvas'), AX = A.getContext('2d');
  var STEP = 1000 / 60, HERO_H = 58;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function R(v) { return Math.round(v); }
  function rnd() { S.seed = (S.seed * 16807) % 2147483647; return (S.seed - 1) / 2147483646; }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ================================================================ CONFIG (every field has a default; FIGHT.set(axis, value) changes it live) */
  var C = null;
  function mergeCfg(base, over) { var c = clone(base); for (var k in over) { if (k === 'extras') { for (var x in over.extras) c.extras[x] = over.extras[x]; } else c[k] = over[k]; } return c; }

  /* ================================================================ NUMBERS (brainstorm 31; knobs, not truth). pace = 'tense' | 'calm'; hpMul / dmgMul on top */
  var PACE = {
    tense: { heroHp: 1000, basic: [40, 56], basicEvery: 640, crit: 0.15, waveHeal: 0.12, secondWind: 0.15, secondTo: 0.6,
      fodder: { hp: 60, atk: 10, every: 2300, wind: 420 }, regular: { hp: 300, atk: 36, every: 2200, wind: 600 }, elite: { hp: 820, atk: 58, every: 2800, wind: 850 },
      boss: { hp: 9000, segs: 4, swipe: 26, swipeEvery: 2900, swipeWind: 650, big: 150, bigWind: 1500, bigEvery: 7600, firstBig: 4200, breakMs: 2400, breakX: 1.5 },
      charge: [13000, 15000, 18000, 30000], mate: { hp: 360, atk: [16, 24], every: 2000 }, rail: { atk: [16, 26], every: 3000 } },
    calm: { heroHp: 1000, basic: [44, 60], basicEvery: 620, crit: 0.15, waveHeal: 0.2, secondWind: 0.15, secondTo: 0.6,
      fodder: { hp: 50, atk: 5, every: 2600, wind: 450 }, regular: { hp: 220, atk: 14, every: 2800, wind: 650 }, elite: { hp: 640, atk: 30, every: 3200, wind: 900 },
      boss: { hp: 6200, segs: 4, swipe: 20, swipeEvery: 3800, swipeWind: 700, big: 130, bigWind: 1700, bigEvery: 9500, firstBig: 5500, breakMs: 3000, breakX: 1.5 },
      charge: [12000, 14000, 17000, 28000], mate: { hp: 360, atk: [16, 24], every: 2000 }, rail: { atk: [16, 26], every: 3000 } } };
  var KN = null;
  function knobs() { KN = clone(PACE[C.pace] || PACE.tense); }

  /* ================================================================ CARDS: judged TOP swarm skills, played through SPLIT */
  var CARD0 = [
    { slot: 'WEAPON', icon: 'sword', name: 'KEEL', full: 'KEEL BREAKER', clip: 's1/keelF', spread: 'splash', power: 430, col: '#FFC83A', dk: '#8A5A10' },
    { slot: 'STYLE', icon: 'fist', name: 'SMOKE', full: 'SMOKE FAN', clip: 's2/smokefan_f', spread: 'chain', power: 340, col: '#9AD8FF', dk: '#1C58B8' },
    { slot: 'FRUIT', icon: 'fruit', name: 'FORGE', full: 'FORGE FLOOR', clip: 's3/forgeF', spread: 'all', power: 300, col: '#FF8A2C', dk: '#8A2A10' },
    { slot: 'ULTIMATE', icon: 'ult', name: 'WHALE', full: 'WHALE FALL', clip: 's5/whaleF', spread: 'all', power: 950, col: '#C9A0FF', dk: '#4A2A8A' }];
  var REWARD_SKILLS = [ { at: 1, name: 'NEEDLE', full: 'NEEDLEPOINT', clip: 's1/needleF', spread: 'chain', power: 380, col: '#9AD8FF', dk: '#1C58B8' },
    { at: 2, name: 'MOON', full: 'MOONWELL', clip: 's1/moonwellF', spread: 'all', power: 330, col: '#FFF4D8', dk: '#6A5A9A' } ];

  /* ================================================================ ENEMIES (m1 cast). sea 1 Tarbacks, sea 2 Gillfolk, sea 3 Brinebound */
  var CAST = [ { reg: ['m1_brawler', 'm1_hatch', 'm1_swinger', 'm1_gunner', 'm1_keg'], fod: ['m1_powder'], eli: 'm1_quarter' },
    { reg: ['m1_grunt', 'm1_puffer', 'm1_flounder', 'm1_eel'], fod: ['m1_hermit'], eli: 'm1_chief' },
    { reg: ['m1_kelp', 'm1_barnacle', 'm1_anchor', 'm1_diver'], fod: ['m1_bottle'], eli: 'm1_captain' } ];
  var SKY = [ { s: ['#2A1630', '#4A1E36', '#7A2C3A', '#C2543A', '#F0904A'], sun: '#FFD27A', sunL: '#FFF0B0', sea: ['#5A2A44', '#7A3A48', '#B0604A'], glint: '#FFC07A' },
    { s: ['#0E1430', '#1A2050', '#2A2E6A', '#4A3E7A', '#7A5A9A'], sun: '#E8E4FF', sunL: '#FFFFFF', sea: ['#1A2450', '#24346A', '#3A5A8A'], glint: '#C8F4FF' },
    { s: ['#1A0A10', '#3A1018', '#6A1C1C', '#A8341C', '#E8602A'], sun: '#FFB03C', sunL: '#FFE0A0', sea: ['#3A1414', '#5A1E18', '#8A3A1C'], glint: '#FFB03C' } ];

  /* ================================================================ STATE */
  var S = null, G = { k: 3, AW: 427, AH: 240, HX: 128, GY: 173, u: 1, W: 1280, H: 720, dpr: 1 };
  var LOG = [];
  function T() { return +(S.time / 1000).toFixed(2); }
  function log(e, v) { LOG.push({ t: T(), e: e, v: v === undefined ? null : v }); if (e === 'payoff') S.lastPayoff = S.time; }

  /* ================================================================ SPRITES: draw through the dojo cache, baking with a time budget per frame */
  var BAKED = {}, bakeMs = 0, QUEUE = [];
  function skey(h, anim, tick, flip, trail, mode) { return (h.id + (h.half ? 'H' : '')) + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (trail || '') + '|' + (mode || ''); }
  function bake(h, anim, tick, flip, trail, mode) { var k = skey(h, anim, tick, flip, trail, mode); if (BAKED[k]) return true; var t0 = performance.now(); E.spr(h, anim, tick, !!flip, trail || '', mode || '', false); bakeMs += performance.now() - t0; BAKED[k] = 1; return true; }
  function fig(h, anim, tick, x, y, o) {
    o = o || {}; var k = skey(h, anim, tick, o.flip, o.trail, o.mode);
    if (!BAKED[k]) { if (bakeMs > 9) { if (!BAKED[skey(h, 'idle', 0, o.flip, '', '')]) return; anim = 'idle'; tick = 0; o = { flip: o.flip, sx: o.sx, sy: o.sy }; } else bake(h, anim, tick, o.flip, o.trail, o.mode); }
    E.fig(AX, h, { anim: anim, tick: tick, x: R(x), y: R(y), flip: !!o.flip, trail: o.trail, mode: o.mode || '', sx: o.sx, sy: o.sy });
  }
  function queueAnims(h, anims, flip, trail) { anims.forEach(function (an) { var n = P.len(h, an); for (var i = 0; i < n; i++) QUEUE.push([h, an, i, flip, trail]); }); }
  function bakeIdle() { var t0 = performance.now(); if (G.lazy && G.lazy.length && (G.frames = (G.frames || 0) + 1) > 4 && bakeMs < 6) { G.lazy.shift()(); if (G.lazy.length) G.lazy.shift()(); return; } while (QUEUE.length && performance.now() - t0 < 4 && bakeMs < 8) { var q = QUEUE.shift(); bake(q[0], q[1], q[2], q[3], q[4], ''); } }
  function half(h) { return { rc: h.rc, kind: h.kind, id: h.id + 'h', name: h.name, half: true }; }

  /* ================================================================ BOOT */
  function boot() {
    FIGHT.marks = { peopleReady: R(performance.now() - window.FIGHT_T0) }; E = window.DJ; P = window.PEOPLE;
    if (window.M1CAST) window.M1CAST.install();
    var len0 = P.len; P.len = function () { return 0; };          // skip the dojo's 13 s sprite warm-up: we bake on demand with a budget
    try { E.boot(function () {}); } finally { P.len = len0; }
    E.S.paused = true; E.S.list = []; E.S.shake = 0;
    var fh0 = E.foeH; E.foeH = function (id) { if (id === 'BOSS1') return G.boss1; if (id === 'BOSS2') return G.boss2; if (/\|h$/.test(id)) return half(fh0(id.slice(0, -2))); return fh0(id); };
    var b1 = P.boss('brasswick', 1), b2 = P.boss('brasswick', 2);
    G.boss1 = { rc: b1.rc, kind: 'boss', id: 'brass1H', name: 'BRASSWICK', half: true }; G.boss2 = { rc: b2.rc, kind: 'boss', id: 'brass2H', name: 'BRASSWICK', half: true };
    G.hero = E.hero || P.avatar();
    G.crewIds = ['brakka', 'oro', 'sorrel'];
    // icons and busts are made after the first frames (lazy): the fight must be on screen first
    G.icons = {}; G.iconS = {}; G.lazy = ['sword', 'fist', 'fruit', 'ult', 'coin', 'roll', 'boss', 'auto', 'crew', 'gem', 'new', 'haul', 'hero', 'locked'].map(function (id) { return function () { G.icons[id] = icon(id, 44); }; })
      .concat(['coin', 'boss', 'gem'].map(function (id) { return function () { G.iconS[id] = icon(id, 24); }; }))
      .concat([function () { G.bust = bustOf(G.hero); }, function () { G.bossBust = bustOf(P.boss('brasswick', 1)); }]);
    FIGHT.marks.assets = R(performance.now() - window.FIGHT_T0);
    var q = new URLSearchParams(location.search), pre = q.get('preset') || 'default', over = (window.FIGHT_PRESETS || {})[pre] || {};
    var cfg = mergeCfg(window.FIGHT_DEFAULT, over); cfg.preset = pre; if (q.get('dev') === '0') cfg.dev = false;
    ['wave', 'crew', 'boss', 'pace', 'frame'].forEach(function (k) { if (q.get(k)) cfg[k] = q.get(k); }); if (q.get('size')) cfg.size = +q.get('size');
    start(cfg); FIGHT.marks.started = R(performance.now() - window.FIGHT_T0);
    FIGHT.ready = true; FIGHT.firstFrameMs = null;
    window.FIGHT_LOAD_LANES(function () { SPL = window.SPLIT; S.lanes = true; FIGHT.lanesMs = R(performance.now() - window.FIGHT_T0); queueClipWarm(); });
    requestAnimationFrame(frame);
  }
  function bustOf(h) { var c = document.createElement('canvas'); c.width = 56; c.height = 56; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; P.draw(g, h, 0, 0, { size: 'bust', k: 2 }); return c; }
  function icon(id, n) { var K = window.ICONKIT, c = document.createElement('canvas'); c.width = n; c.height = n; if (!K || !K.defs[id]) return c; var r = K.render(id, n, {}), g = c.getContext('2d'), im = g.createImageData(r.w, r.h); im.data.set(r.px); g.putImageData(im, 0, 0); return c; }
  function queueClipWarm() { var h = G.hero; queueAnims(h, ['attack', 'dash', 'jump', 'fall', 'land', 'downslash', 'crouch', 'cast', 'palm', 'victory'], false, E.TRAIL); }

  /* ================================================================ START / RESET */
  function start(cfg) {
    C = cfg; knobs(); LOG.length = 0; LATER.length = 0;
    S = { seed: 4242, time: 0, wave: 0, sea: 1, killed: 0, coins: 0, coinShow: 0, xp: 0, lv: 3, foes: [], fx: [], nums: [], words: [], tags: [], coinsFx: [], proj: [], queue: [], clip: null,
      hero: { hp: KN.heroHp, max: KN.heroHp, ghost: KN.heroHp, act: null, actT: 0, nextBasic: 400, sw: false, hitT: -9999, lowest: 1, kb: 0 },
      cards: CARD0.map(function (d, i) { return { d: clone(d), v: i === 0 ? 0.8 : i === 1 ? 0.4 : i === 2 ? 0.18 : 0.05, fullAt: -1, wig: -9999, isNew: false, fired: 0 }; }),
      mates: [], boss: null, bossN: 0, waveState: 'fight', nextWaveAt: 0, lanes: !!SPL, slow: null, fever: 0, feverOn: -1, chain: 0, lastClipEnd: -9999, ship: { y: 0, sink: -1, arrive: 0, big: false },
      lastPayoff: 0, autoOn: true, speed: 1, zoomOut: false, shakeT: -1, shakeA: 0, toasts: [], loot: { t0: 0 }, lowWave: 1, lowBoss: 1, inBoss: false, finishers: 0, rewardAt: -1, lastKillT: -9999,
      waveKills: 0, waveHurt: 0, stats: { firstKill: null, firstCard: null, bossDead: [], frames: 0, fpsT0: 0, fpsN: 0, fps: [] } };
    S.autoOn = C.auto !== false;
    makeMates(); layout(); nextWave(true); devStrip();
    // open mid-swing (brief 061): the first wave is already on the deck, one hit has landed, a coin is in the air
    S.foes.forEach(function (f) { f.x = f.home; f.state = 'idle'; f.enterAt = 0; f.nextAtk = 900 + rnd() * 900; });
    if (S.foes[0]) { S.foes[0].hp = S.foes[0].ghost = R(S.foes[0].max * 0.22); }
    if (S.foes[0]) { S.hero.act = 'attack'; S.hero.actT = -250; }
  }
  function makeMates() {
    S.mates = []; if (C.crew === 'none') return;
    G.crewIds.forEach(function (id, i) { var h = P.crewmate(id); var line = C.crew === 'line';
      S.mates.push({ h: line ? h : half(h), id: id, line: line, x: line ? -48 - i * 46 : -44 - i * 22, y: line ? 0 : -22, hp: KN.mate.hp, max: KN.mate.hp, ghost: KN.mate.hp, ko: false, koT: -1, upT: -1, next: 1200 + i * 700, act: null, actT: 0 }); });
  }

  /* ================================================================ LAYOUT: whole-number scale k from the size axis; the frame decides where the deck line is */
  function layout() {
    var dpr = window.devicePixelRatio || 1, W = Math.floor(innerWidth * dpr), H = Math.floor(innerHeight * dpr);
    if (view.width !== W || view.height !== H) { view.width = W; view.height = H; view.style.width = innerWidth + 'px'; view.style.height = innerHeight + 'px'; }
    G.W = W; G.H = H; G.dpr = dpr;
    G.u = clamp(Math.min(H / 720, W / 1180), 0.62, 2);
    var want = (C.size || 27) / 100 * H / HERO_H, k = Math.max(1, Math.floor(want + 0.55));
    if (S && S.zoomOut && (k - 1) * HERO_H / H >= 0.2) k -= 1;   // pull-out for the boss, one whole step, only while the captain stays >= 20% tall
    G.k = k; G.kRest = Math.max(1, Math.floor(want + 0.55));
    G.UI = uiRects();
    G.AW = Math.ceil(W / k); G.AH = Math.ceil(H / k);
    G.GY = Math.floor(G.UI.feet / k);
    G.HX = Math.max(C.crew === 'line' ? 168 : 96, Math.round(G.AW * (C.crew === 'line' ? 0.4 : 0.3)));
    if (G.HX + 190 > G.AW - 8) G.HX = Math.max(C.crew === 'line' ? 150 : 70, G.AW - 198);
    if (A.width !== G.AW || A.height !== G.AH) { A.width = G.AW; A.height = G.AH; AX.imageSmoothingEnabled = false; G.bg = null; }
    G.OX = G.HX - 92; G.OY = G.GY - 126;
    if (G.wc && (G.wc.width !== G.AW || G.wc.height !== G.AH)) { G.wc.width = G.AW; G.wc.height = G.AH; G.wx.imageSmoothingEnabled = false; }
    G.heroPct = +(HERO_H * k / H * 100).toFixed(1);
  }
  window.addEventListener('resize', function () { if (S) layout(); });

  /* ================================================================ WAVES */
  function shapeOf(n) { if (C.wave === 'mixed') return ['together', 'drip', 'horde'][(n - 1) % 3]; return C.wave; }
  function bossEvery() { return 5; }
  function isBossWave(n) { return n % bossEvery() === 0; }
  function cast() { return CAST[(S.sea - 1) % CAST.length]; }
  function newFoe(id, tier, slot, o) {
    o = o || {}; var T0 = KN[tier] || KN.regular, mul = C.hpMul * (1 + 0.04 * (S.wave - 1)) * (1 + 0.1 * (S.sea - 1)), hp = R(T0.hp * mul);
    var h = P.enemy(id); if (o.small) h = half(h);
    var f = { id: id, h: h, sid: o.small ? id + '|h' : id, tier: tier, small: !!o.small, hp: hp, max: hp, ghost: hp, ghostT: 0, home: slot, x: G.AW - G.HX + 8 + (o.delay || 0) * 0.04, y: o.y || 0, state: 'walk',
      speed: (o.small ? 130 : 110) * (0.9 + rnd() * 0.25), stT: 0, nextAtk: 1200 + rnd() * 1400, kb: 0, hitT: -9999, dead: false, deadT: -1, vx: 0, vy: 0, dx: 0, dy: 0, wave: S.wave, enterAt: S.time + (o.delay || 0), barT: -9999, num: null };
    S.foes.push(f); queueAnims(h, ['walkin', 'idle', 'windup', 'attack', 'hit', 'hurt_air', 'tumble'], true); return f;
  }
  function nextWave(first) {
    S.wave++; S.waveKills = 0; S.waveHurt = 0; S.waveHp0 = S.hero.hp; S.waveLow = S.hero.hp / S.hero.max; S.secondUsed = false;
    var n = S.wave, cs = cast(); S.shape = shapeOf(n); S.waveState = 'fight'; S.waveStart = S.time; S.fodderLeft = 0;
    log('wave', n);
    if (C.extras.sink) { S.ship = { arrive: S.time, sink: -1, big: isBossWave(n) }; }
    if (isBossWave(n)) { startBoss(); return; }
    var sh = S.shape;
    if (sh === 'together') { var cnt = 3 + (n % 2); var slots = slotsFor(cnt);
      slots.forEach(function (sl, i) { var el = n % 5 === 4 && i === 1; newFoe(el ? cs.eli : cs.reg[(n + i) % cs.reg.length], el ? 'elite' : 'regular', sl, { delay: i * 120 }); }); }
    else if (sh === 'drip') { slotsFor(4).forEach(function (sl, i) { var tier = i === 2 ? 'fodder' : (n % 5 === 4 && i === 3 ? 'elite' : 'regular'); newFoe(tier === 'elite' ? cs.eli : tier === 'fodder' ? cs.fod[0] : cs.reg[(n + i) % cs.reg.length], tier, sl, { delay: i * 260 }); }); }
    else if (sh === 'horde') { var reals = [['regular', 70], ['regular', 160]].concat(n % 5 === 4 ? [['elite', 236]] : []);
      reals.forEach(function (r, i) { newFoe(r[0] === 'elite' ? cs.eli : cs.reg[(n + i) % cs.reg.length], r[0], r[1], { delay: i * 200 }); });
      S.fodderLeft = 12; for (var i = 0; i < 8; i++) spawnFodder(i * 90); }
    if (!first) S.hero.hp = Math.min(S.hero.max, S.hero.hp);
  }
  function slotsFor(n) { var room = G.AW - G.HX - 30, sp = Math.min(58, Math.max(44, (room - 58) / Math.max(1, n - 1))), out = []; for (var i = 0; i < n; i++) out.push(R(58 + i * sp)); return out; }
  var FODDER_SLOTS = [34, 50, 104, 88, 124, 140, 194, 178, 214, 232, 250, 268];   // even index = front row, odd = back row (7 px up)
  function spawnFodder(delay) {
    if (S.fodderLeft <= 0) return; var used = S.foes.filter(function (f) { return !f.dead && f.small; }).map(function (f) { return f.home; });
    var free = FODDER_SLOTS.filter(function (s) { return used.indexOf(s) < 0; }); if (!free.length) return; S.fodderLeft--;
    var sl = free[0], row = FODDER_SLOTS.indexOf(sl) % 2; newFoe(cast().fod[0], 'fodder', sl, { small: true, delay: delay || 0, y: row ? -7 : 0 });
  }
  function aliveFoes() { return S.foes.filter(function (f) { return !f.dead && f.state !== 'walk' || (!f.dead && f.x < f.home + 40); }); }
  function standing() { return S.foes.filter(function (f) { return !f.dead && S.time >= f.enterAt && f.x < f.home + 24; }); }

  /* ================================================================ BOSS */
  function startBoss() {
    S.bossN++; S.inBoss = true; S.bossLow = S.hero.hp / S.hero.max;
    var B = KN.boss, hp = R(B.hp * C.hpMul * (1 + 0.25 * (S.sea - 1)));
    var f = { id: 'BOSS1', sid: 'BOSS1', h: G.boss1, tier: 'boss', boss: true, hp: hp, max: hp, ghost: hp, ghostT: 0, home: 92, x: G.AW - G.HX + 50, y: 0, state: 'walk', speed: 130, stT: 0,
      nextAtk: 2600, nextBig: B.firstBig, tell: -1, brk: -1, seg: B.segs, kb: 0, hitT: -9999, dead: false, deadT: -1, dx: 0, dy: 0, wave: S.wave, enterAt: S.time, phase: 1, num: null };
    S.boss = f; S.foes.push(f); queueAnims(f.h, ['walkin', 'idle', 'windup', 'attack', 'hit', 'stagger', 'defeated'], true);
    if (C.boss === 'adds') { S.addNext = S.time + 2500; newFoe(cast().reg[0], 'regular', 168, { delay: 700 }); }
    S.zoomOut = true; layout(); S.bossIn = S.time; log('boss_in', 'BRASSWICK'); toast('BOSS', '#E8402C', 1400);
    S.mates.forEach(function (m) { m.ko = false; m.hp = m.max; });
  }

  /* ================================================================ DAMAGE */
  function heroPower() { var n = S.mates.filter(function (m) { return m.line && m.ko; }).length; return (1 + 0.3 * n) * (1 + 0.03 * (S.lv - 3)) * (S.feverOn >= 0 ? 2 : 1); }
  function hurtFoe(f, d, o) {
    o = o || {}; if (f.dead || d <= 0) return; d = R(d * (f.boss && f.brk >= 0 ? KN.boss.breakX : 1));
    var before = f.hp; f.hp = Math.max(0, f.hp - d); f.hitT = S.time; f.ghostT = S.time; if (!o.noKb) f.kb = Math.min(10, f.kb + (o.kb || 3));
    if (f.state === 'wind' && !f.boss && o.big) { f.state = 'idle'; f.nextAtk = 1200; }
    num(f, d, o);
    if (f.boss) bossSegCheck(f, before);
    if (f.hp <= 0) killFoe(f, o);
  }
  function killFoe(f, o) {
    o = o || {}; if (f.dead) return; f.dead = true; f.deadT = S.time; f.state = 'dead'; S.killed++; S.waveKills++; S.lastKillT = S.time;
    f.vx = 140 + rnd() * 90; f.vy = -(170 + rnd() * 90); f.dx = 0; f.dy = 0;
    if (S.stats.firstKill === null) S.stats.firstKill = T();
    log('kill', f.id); if (f.boss) { log('boss_dead', 'BRASSWICK'); S.stats.bossDead.push(T()); log('payoff', 'boss_dead'); word('BOSS DOWN', '#FFD23C', 1100); }
    var pay = f.tier === 'elite' ? 18 : f.tier === 'regular' ? 6 : f.tier === 'boss' ? 120 : 2; if (o.finisher) pay *= 3; if (S.feverOn >= 0) pay *= 2;
    S.xp += f.tier === 'fodder' ? 2 : 8; if (S.xp >= 100) { S.xp -= 100; S.lv++; S.lvT = S.time; }
    coinsFrom(f, pay, o.finisher);
    if (!f.small || S.foes.filter(function (q) { return q.small && q.dead && S.time - q.deadT < 500; }).length >= 2) log('payoff', o.finisher ? 'finisher' : 'kill');
    if (C.extras.fever && S.feverOn < 0) { S.fever = Math.min(1, S.fever + (f.small ? 0.05 : f.tier === 'elite' ? 0.3 : 0.16)); if (S.fever >= 1) { S.feverOn = S.time; S.fever = 1; log('special', 'fever'); log('payoff', 'fever'); toast('FEVER', '#FFC83A', 1000); } }
    if (f.small) spawnFodder(300);
  }
  function hurtHero(d, src, o) {
    o = o || {}; var h = S.hero; d = R(d * C.dmgMul); if (d <= 0) return;
    h.hp = Math.max(1, h.hp - d); h.hitT = S.time; h.kb = Math.min(6, h.kb + (o.big ? 6 : 3)); S.waveHurt += d;
    pushNum(G.HX - 16, G.GY - 62, '-' + d, o.big ? 4 : 2, '#FF7A5A', '#7A1622', { hurt: true, life: o.big ? 1000 : 700 });
    shake(o.big ? 4 : 1.5, o.big ? 260 : 120); log('hurt', d);
    if (!S.secondUsed && h.hp / h.max <= KN.secondWind) { S.secondUsed = true; h.hp = R(h.max * KN.secondTo); log('special', 'second_wind'); log('payoff', 'second_wind'); word('SECOND WIND', '#7CE0A0', 1300); burst(G.HX, G.GY - 30, ['#7CE0A0', '#FFF4D8', '#3FBF5F'], 24); }
    var p = h.hp / h.max; if (S.inBoss) S.bossLow = Math.min(S.bossLow, p); else S.waveLow = Math.min(S.waveLow, p);
  }
  function bossSegCheck(f, before) {
    var B = KN.boss, seg = f.max / B.segs, s0 = Math.ceil(before / seg - 1e-6), s1 = Math.ceil(f.hp / seg - 1e-6);
    if (s1 < s0 && f.hp > 0) { f.seg = s1; f.brk = S.time; f.tell = -1; f.state = 'stagger'; f.stT = S.time; log('special', 'break'); log('payoff', 'break'); word('BREAK!', '#FFC83A', 900);
      S.segFly = { t: S.time, i: s1 }; burst(G.HX + f.x, G.GY - 50, ['#FFC83A', '#FFF4D8', '#E8402C'], 20); coinsFrom(f, 20);
      if (s1 <= B.segs / 2 && f.phase === 1) { f.phase = 2; f.h = G.boss2; f.id = 'BOSS2'; f.sid = 'BOSS2'; bake(f.h, 'stagger', 0, true); queueAnims(f.h, ['idle', 'windup', 'attack', 'hit', 'stagger', 'defeated'], true); } }
  }

  /* ================================================================ NUMBERS, WORDS, FX */
  function pushNum(x, y, v, s, col, shade, o) { o = o || {}; S.nums.push({ x: x, y: y, v: String(v), s: s, col: col, shade: shade, t0: S.time, life: o.life || 700, hurt: o.hurt, plate: o.plate }); }
  function num(f, d, o) {
    var top = G.GY + f.y - (f.boss ? 100 : f.small ? 34 : 64), x = G.HX + f.x + 8, big = o.card || o.finisher;
    if (!big && f.num && S.time - f.num.t0 < 600 && !o.crit) { var n = f.num; n.sum += d; n.v = String(n.sum); n.t0 = S.time - 60; n.bump = S.time; return; }
    var s = o.finisher ? 4 : o.crit ? 3 : f.small ? 1 : 2, col = o.finisher ? '#FFD23C' : o.crit ? '#FFD23C' : '#FFF4D8', sh = o.crit || o.finisher ? '#E07A10' : '#857A92';
    var n2 = { x: x, y: top, v: String(d), sum: d, s: s, col: col, shade: sh, t0: S.time, life: o.crit ? 820 : 640, plate: o.crit ? 'crit' : null };
    S.nums.push(n2); f.num = o.crit ? null : n2;
  }
  function word(text, col, dur) { S.words.push({ text: text, col: col, t0: S.time, dur: dur || 900 }); }
  function tag(x, y, text, col, dur) { S.tags.push({ x: x, y: y, text: text, col: col, t0: S.time, dur: dur || 900 }); }
  function toast(text, col, dur) { S.toasts.push({ text: text, col: col, t0: S.time, dur: dur || 900 }); }
  function burst(x, y, cols, n) { S.fx.push({ type: 'parts', g0: S.time, x: x, y: y, n: n || 12, seed: R(S.time) + n, spd: [60, 190], ang: [-3.1, 0.1], grav: 420, life: 520, cols: cols, size: 1 }); }
  function star(x, y, col, L) { S.fx.push({ type: 'star', g0: S.time, x: x, y: y, L: L || 7, col: col || '#FFD23C', life: 110 }); }
  function shake(a, d) { if (a >= S.shakeA || S.time - S.shakeT > 120) { S.shakeA = a; S.shakeT = S.time; S.shakeD = d; } }
  function coinsFrom(f, pay, big) {
    S.coins += pay; var sx = (G.HX + f.x) * G.k, sy = (G.GY + f.y - 20) * G.k;
    if (!C.extras.loot) { S.coinPulse = S.time; return; }
    var n = Math.min(big ? 14 : 8, 2 + Math.ceil(pay / 4));
    for (var i = 0; i < n; i++) S.coinsFx.push({ x: sx, y: sy, vx: (rnd() - 0.3) * 260 * G.k / 3, vy: -(200 + rnd() * 260) * G.k / 3, t0: S.time + i * 25, floor: (G.GY + 4) * G.k, bounced: 0, fly: -1, v: pay / n, gold: big });
  }

  /* ================================================================ THE SIM (fixed 60 Hz steps, deterministic) */
  function tick(dt) {
    S.time += dt; var t = S.time, h = S.hero;
    if (S.feverOn >= 0 && t - S.feverOn > 6000) { S.feverOn = -1; S.fever = 0; }
    cardsTick(dt);
    if (S.clip) { var K0 = S.clip; clipTick(dt); S.foes.forEach(function (f) { if (f.dead || (f.state === 'walk' && K0.foes.indexOf(f) < 0)) foeTick(f, dt, S.time); }); projTick(dt); fxTick(dt); return; }
    // the captain
    h.kb = Math.max(0, h.kb - dt * 0.03);
    var st = standing().filter(function (f) { return !f.boss || f.state !== 'walk'; });
    if (h.act === 'attack' && t - h.actT > 520) h.act = null;
    if (!h.act && t >= h.nextBasic && st.length) { h.act = 'attack'; h.actT = t; h.nextBasic = t + KN.basicEvery / (S.feverOn >= 0 ? 2 : 1); h.swung = false; }
    if (h.act === 'attack' && !h.swung && t - h.actT >= 170) { h.swung = true; basicSwing(st); }
    // crew
    S.mates.forEach(function (m) { mateTick(m, t, st); });
    // enemies
    S.foes.forEach(function (f) { foeTick(f, dt, t); });
    S.foes = S.foes.filter(function (f) { return !f.dead || t - f.deadT < 1400; });
    // boss adds
    if (S.boss && !S.boss.dead && C.boss === 'adds' && t >= S.addNext && S.boss.state !== 'walk') { var adds = S.foes.filter(function (f) { return !f.dead && !f.boss; }).length; if (adds < 2) { var sl = 168; if (S.foes.some(function (q) { return !q.dead && !q.boss && Math.abs(q.home - sl) < 20; })) sl = 222; newFoe(pick(cast().reg), rnd() < 0.4 ? 'fodder' : 'regular', sl); } S.addNext = t + 5000; }
    // wave end
    waveTick(t);
    projTick(dt);
    fxTick(dt);
    // low HP tracking
    var p = h.hp / h.max; if (S.inBoss) S.bossLow = Math.min(S.bossLow, p); else S.waveLow = Math.min(S.waveLow, p);
  }
  function basicSwing(st) {
    var h = S.hero, B = KN.basic, base = (B[0] + rnd() * (B[1] - B[0])) * heroPower(), crit = rnd() < KN.crit, sh = S.shape, targets;
    if (crit) base *= 2;
    var front = st.slice().sort(function (a, b) { return a.x - b.x; });
    if (S.boss && !S.boss.dead) targets = front.slice(0, 2);
    else if (sh === 'together') targets = front;
    else if (sh === 'horde') targets = front.slice(0, 4);
    else targets = front.slice(0, 1);
    var reach = targets.length ? Math.max.apply(null, targets.map(function (f) { return f.x; })) + 20 : 60;
    S.fx.push({ type: 'crescent', g0: S.time, x0: 18, x1: reach, life: 120 + reach * 0.9, crit: crit });
    targets.forEach(function (f, i) { var share = sh === 'together' && !S.boss ? 0.75 : i === 0 ? 1 : 0.55; var d = base * share * (f.small ? 1.6 : 1);
      later((f.x - 18) * 0.9, function () { if (!f.dead) { hurtFoe(f, d, { crit: crit, kb: crit ? 5 : 3 }); star(G.HX + f.x - 6, G.GY + f.y - (f.small ? 14 : f.boss ? 50 : 30), crit ? '#FFD23C' : '#C8F4FF', crit ? 9 : 6); } }); });
    S.cards.forEach(function (c) { if (c.v < 1) c.v = Math.min(1, c.v + 0.004); });
  }
  var LATER = [];
  function later(ms, fn) { LATER.push({ at: S.time + ms, fn: fn }); }
  function laterTick() { for (var i = 0; i < LATER.length; i++) if (S.time >= LATER[i].at) { var f = LATER[i].fn; LATER.splice(i--, 1); f(); } }
  function foeTick(f, dt, t) {
    if (f.dead) { var s = dt / 1000; f.dx += f.vx * s; f.dy += f.vy * s; f.vy += 900 * s; return; }
    if (t < f.enterAt) return;
    f.kb = Math.max(0, f.kb - dt * 0.03);
    if (f.ghost > f.hp && t - f.ghostT > 420) f.ghost = Math.max(f.hp, f.ghost - f.max * 0.9 * dt / 1000);
    if (f.state === 'walk') { f.x -= f.speed * dt / 1000; if (f.x <= f.home) { f.x = f.home; f.state = 'idle'; f.stT = t; if (f.boss) { f.nextAtk = t + 1800; f.nextBig = t + KN.boss.firstBig; } } return; }
    if (f.x > f.home) f.x = Math.max(f.home, f.x - 60 * dt / 1000);
    if (f.boss) return bossTick(f, dt, t);
    var T0 = KN[f.tier] || KN.regular;
    var meleeOK = f.x < 100 || f.small;
    if (f.state === 'idle' && t >= f.nextAtk && t - f.enterAt > 600) { f.state = 'wind'; f.stT = t; f.melee = meleeOK; }
    if (f.state === 'wind' && t - f.stT >= T0.wind) { f.state = 'strike'; f.stT = t; f.struck = false; if (!f.melee) throwAt(f, T0.atk); }
    if (f.state === 'strike') { if (f.melee && !f.struck && t - f.stT >= 90) { f.struck = true; hitLineTarget(T0.atk * (1 + 0.02 * (S.wave - 1)), f); }
      if (t - f.stT >= 360) { f.state = 'idle'; f.nextAtk = t + T0.every * (0.85 + rnd() * 0.3); } }
  }
  function hitLineTarget(d, f, o) {
    o = o || {}; var mates = S.mates.filter(function (m) { return m.line && !m.ko; });
    if (mates.length && rnd() < 0.3 && !o.big) { var m = pick(mates); m.hp = Math.max(1, m.hp - R(d * C.dmgMul)); m.hitT = S.time; pushNum(G.HX + m.x - 10, G.GY - 60, '-' + R(d * C.dmgMul), 1, '#FF7A5A', '#7A1622', { life: 600 }); return; }
    hurtHero(d, f, o); star(G.HX + 4, G.GY - 34, '#E8402C', o.big ? 12 : 7);
  }
  function throwAt(f, d) { S.proj.push({ x0: G.HX + f.x - 8, y0: G.GY + f.y - 36, x1: G.HX + 4, y1: G.GY - 30, t0: S.time, dur: 520, arc: 26, d: d * (1 + 0.02 * (S.wave - 1)), f: f, kind: 'bomb' }); }
  function projTick() {
    for (var i = 0; i < S.proj.length; i++) { var p = S.proj[i]; if (S.time - p.t0 >= p.dur) { S.proj.splice(i--, 1);
      if (p.kind === 'bomb') { hitLineTarget(p.d, p.f); S.fx.push({ type: 'puff', g0: S.time, x: p.x1, y: p.y1, n: 8, r: 10, seed: R(S.time), life: 360, cols: ['#FFB03C', '#5A5068', '#857A92'] }); }
      else if (p.kind === 'mate' && p.f && !p.f.dead && !(S.clip && S.clip.foes.indexOf(p.f) >= 0)) { hurtFoe(p.f, p.d * heroPower(), { kb: 2 }); star(p.x1, p.y1, '#FFB03C', 5); } } }
  }
  function mateTick(m, t, st) {
    if (m.ko) { return; }
    if (m.ghost > m.hp) m.ghost = Math.max(m.hp, m.ghost - 300 * STEP / 1000);
    if (m.act && t - m.actT > 500) m.act = null;
    if (t >= m.next && st.length) { var tg = pick(st), K0 = m.line ? KN.mate : KN.rail; m.act = 'attack'; m.actT = t; m.next = t + K0.every * (0.85 + rnd() * 0.3);
      var d = K0.atk[0] + rnd() * (K0.atk[1] - K0.atk[0]), x0 = G.HX + m.x + 6, y0 = G.GY + m.y - (m.line ? 34 : 18);
      S.proj.push({ x0: x0, y0: y0, x1: G.HX + tg.x - 6, y1: G.GY + tg.y - (tg.small ? 14 : tg.boss ? 50 : 30), t0: t + 160, dur: 300 + (tg.x - m.x) * 0.8, arc: m.line ? 10 : 22, d: d, f: tg, kind: 'mate', col: m.id === 'oro' ? '#FFB03C' : m.id === 'sorrel' ? '#7CE0A0' : '#C8F4FF' }); }
  }
  function bossTick(f, dt, t) {
    var B = KN.boss;
    if (f.brk >= 0) { if (t - f.brk < B.breakMs) return; f.brk = -1; f.state = 'idle'; f.nextAtk = t + 900; f.nextBig = Math.max(f.nextBig, t + 2600); }
    if (f.state === 'tell') { if (t - f.stT >= B.bigWind) { f.state = 'slam'; f.stT = t; f.struck = false; } return; }
    if (f.state === 'slam') { if (!f.struck && t - f.stT >= 120) { f.struck = true; bossSlam(f); } if (t - f.stT >= 520) { f.state = 'idle'; f.nextAtk = t + 1400; f.nextBig = t + B.bigEvery; } return; }
    if (f.state === 'wind') { if (t - f.stT >= B.swipeWind) { f.state = 'strike'; f.stT = t; f.struck = false; } return; }
    if (f.state === 'strike') { if (!f.struck && t - f.stT >= 100) { f.struck = true; hitLineTarget(B.swipe, f); } if (t - f.stT >= 380) { f.state = 'idle'; f.nextAtk = t + B.swipeEvery; } return; }
    if (t >= f.nextBig) { f.state = 'tell'; f.stT = t; log('special', 'boss_tell'); return; }
    if (t >= f.nextAtk) { f.state = 'wind'; f.stT = t; }
  }
  function bossSlam(f) {
    var B = KN.boss, mates = S.mates.filter(function (m) { return m.line && !m.ko; });
    shake(6, 420); S.fx.push({ type: 'crack', g0: S.time, x: G.HX + 10, life: 2200 });
    burst(G.HX + 6, G.GY - 6, ['#C9A87C', '#8C6B4A', '#FFF4D8'], 18);
    if (mates.length) { var m = mates[0]; m.ko = true; m.koT = S.time; m.hp = 0; log('special', 'crew_down'); tag(G.HX + m.x - 6, G.GY - 70, 'KO', '#FF7A5A', 1600);
      hurtHero(B.big * 0.6, f, { big: true });
      var left = S.mates.filter(function (q) { return q.line && !q.ko; }).length; word(left ? 'CREW DOWN: POWER UP' : 'LAST STAND', left ? '#FFB03C' : '#FFD23C', 1200); if (!left) log('special', 'last_stand'); }
    else hurtHero(B.big, f, { big: true });
    star(G.HX + 4, G.GY - 34, '#E8402C', 14);
  }
  function waveTick(t) {
    if (S.waveState === 'fight') {
      if (S.boss && !S.boss.dead) return;
      if (S.boss && S.boss.dead) { if (t - S.boss.deadT > 900 && !S.bossRewarded) bossReward(); return; }
      var left = S.foes.filter(function (f) { return !f.dead; }).length + (S.shape === 'horde' ? S.fodderLeft : 0);
      if (left === 0 && S.foes.length >= 0 && t - S.waveStart > 1200) waveClear();
    } else if (S.waveState === 'clear' && t >= S.nextWaveAt) { nextWave(); }
  }
  function waveClear() {
    S.clearT = S.time; S.waveState = 'clear'; S.nextWaveAt = S.time + 350; log('payoff', 'wave_clear'); log('special', 'wave_clear');
    S.lowWave = Math.min(S.lowWave, S.waveLow); S.waveLows = (S.waveLows || []).concat([+(S.waveLow * 100).toFixed(1)]);
    S.hero.hp = Math.min(S.hero.max, S.hero.hp + R(S.hero.max * KN.waveHeal)); S.mates.forEach(function (m) { m.hp = m.max; });
    if (C.extras.loot) chest(); if (C.extras.sink) S.ship.sink = S.time;
    if (C.extras.cinema && S.lastKillT > S.time - 60) { S.slow = { t0: S.time, dur: 900 }; log('special', 'slowmo'); }
  }
  function chest() { S.chest = { t0: S.time, x: G.HX + 120 }; later(520, function () { S.coins += 15 * S.sea; var sx = S.chest.x * G.k, sy = (G.GY - 10) * G.k; for (var i = 0; i < 10; i++) S.coinsFx.push({ x: sx, y: sy, vx: (rnd() - 0.5) * 300 * G.k / 3, vy: -(300 + rnd() * 200) * G.k / 3, t0: S.time + i * 30, floor: (G.GY + 4) * G.k, bounced: 0, fly: -1, v: 0, gold: true }); log('special', 'chest'); }); }
  function bossReward() {
    S.bossRewarded = true; S.inBoss = false; S.bossLows = (S.bossLows || []).concat([+(S.bossLow * 100).toFixed(1)]);
    var rw = REWARD_SKILLS.filter(function (r) { return r.at === S.bossN; })[0];
    if (rw) { var slot = rw.at === 1 ? 1 : 2; S.newCard = { t0: S.time, slot: slot, d: rw }; later(1100, function () { var c = S.cards[slot]; var keep = c.d.slot, icon0 = c.d.icon; c.d = clone(rw); c.d.slot = keep; c.d.icon = icon0; c.v = 1; c.fullAt = S.time; c.isNew = true; log('reward', rw.full); log('special', 'new_skill'); log('payoff', 'reward'); }); }
    else later(1100, function () { log('reward', 'coins'); log('payoff', 'reward'); });
    S.hero.hp = S.hero.max;   // the reward heals him fully: the next sea starts fresh
    later(1300, function () { S.sea++; S.boss = null; S.bossRewarded = false; S.zoomOut = false; layout(); S.mates.forEach(function (m) { if (m.ko) { m.ko = false; m.upT = S.time; m.hp = m.max; } }); nextWave(); });
  }

  /* ================================================================ CARDS */
  function cardsTick(dt) {
    S.cards.forEach(function (c, i) { if (c.v < 1) { c.v = Math.min(1, c.v + dt / (KN.charge[i] || 8000) * (S.feverOn >= 0 ? 2 : 1) * (S.clip ? 0.5 : 1) * (S.boss && !S.boss.dead ? 1.4 : 1) * (S.time - S.lastPayoff > (S.boss ? 2800 : 3400) ? 2.5 : 1)); if (c.v >= 1) c.fullAt = S.time; } });
    if (!S.lanes || S.clip) return;
    if (S.queue.length) { var qi = S.queue[0]; if (fire(qi, 'queue')) S.queue.shift(); return; }
    if (!S.autoOn) return;
    var full = S.cards.map(function (c, i) { return c.v >= 1 && S.time - c.fullAt > 450 ? i : -1; }).filter(function (i) { return i >= 0; });
    if (full.length) fire(full[0], 'auto');
  }
  function targetsFor() {
    var st = standing().filter(function (f) { return !f.small && f.state !== 'walk' && !(f.boss && f.state === 'walk'); });
    return st;
  }
  function fire(i, why) {
    var c = S.cards[i]; if (c.v < 1) return false;
    var st = targetsFor(); if (!st.length) return false;
    var fins = st.filter(function (f) { return f.hp / f.max <= 0.25; });
    var tgt = S.boss && !S.boss.dead && st.indexOf(S.boss) >= 0 ? S.boss : (fins.length ? fins.sort(function (a, b) { return a.x - b.x; })[0] : st.slice().sort(function (a, b) { return a.x - b.x; })[0]);
    var crowd = st.filter(function (f) { return f !== tgt; }).sort(function (a, b) { return a.x - b.x; }).slice(0, 4);
    var finish = tgt.hp / tgt.max <= 0.25;
    var chainN = C.extras.chain && S.time - S.lastClipEnd < 2000 ? S.chain + 1 : 0;
    var power = R(c.d.power * heroPower() * (1 + 0.25 * Math.min(2, chainN)) * (tgt.boss && tgt.brk >= 0 ? KN.boss.breakX : 1) * (1 + 0.15 * (S.sea - 1)));
    var mode = finish ? 'kill' : 'auto';
    var tx = tgt.x + 92, plan;
    try {
      plan = SPL.build(c.d.clip, { mode: mode, power: power, target: { id: tgt.sid, hp: tgt.hp, max: tgt.max, tier: tgt.boss ? 'elite' : tgt.tier }, crowd: crowd.map(function (f) { return { id: f.sid, hp: f.hp, max: f.max, tier: f.tier, x: f.x + 92 }; }),
        spread: S.shape === 'together' && !S.boss ? 'all' : c.d.spread, hero: { hp: S.hero.hp, max: S.hero.max }, counter: false, bars: false, tag: false, crit: 0.12, targetX: tx });
    } catch (err) { FIGHT.errors.push('build ' + c.d.clip + ': ' + err.message); c.v = 0; return true; }
    prepClip(plan);
    var plf = [tgt].concat(crowd);
    S.clip = { plan: plan, t: 0, dur: plan.real, card: i, foes: plf, done: {}, finish: finish, chain: chainN, fodderHit: {} };
    c.v = 0; c.fullAt = -1; c.fired++; c.isNew = false; S.chain = chainN;
    if (S.stats.firstCard === null) S.stats.firstCard = T();
    log('card', c.d.full); log('payoff', 'card');
    if (finish) { log('special', 'finisher'); S.finishers++; }
    if (chainN) { log('special', 'chain'); word('CHAIN x' + (chainN + 1), '#FFD23C', 800); }
    S.cardFlash = { i: i, t0: S.time };
    return true;
  }
  function prepClip(plan) {
    var c = plan.clip, kitPaint = c.paint, dim0 = c.dim;
    c.cam = null; c.count = null; c.cutins = []; c.shouts = []; c.words = [];
    c.dim = function (g, t) { G.clipDim = dim0 ? dim0(g, t) : 0; return 0; };
    c.paint = function (X, g, t, layer, ox, oy) {
      if (layer === 'bg') { grabWC(X); if (kitPaint) kitPaint(X, g, t, layer, ox, oy); G.st0.call(X, 1, 0, 0, 1, 0, 0); X.clearRect(0, 0, G.wc.width, G.wc.height); return; }
      if (layer === 'hud' || layer === 'top') return;
      if (kitPaint) kitPaint(X, g, t, layer, ox, oy);
    };
  }
  function grabWC(X) {
    if (G.wc) return; G.wc = X.canvas; G.wx = X; var st0 = X.setTransform; G.st0 = st0;
    X.setTransform = function (a, b, c, d, e, f) { return st0.call(this, a, b, c, d, (e || 0) + G.OX, (f || 0) + G.OY); };
    G.wc.width = G.AW; G.wc.height = G.AH; X.imageSmoothingEnabled = false;
  }
  function clipTick(dt) {
    var K = S.clip, pl = K.plan, c = pl.clip; K.t += dt; var g = c.warp(Math.min(K.t, K.dur));
    // deaths and FINISH pay at the real moment they happen in the clip
    pl.enemies.forEach(function (e, i) { var f = K.foes[i]; if (!f || K.done[i]) return; if (e.dies && g >= e.dieG) { K.done[i] = 1; f.hp = 0; killFoe(f, { finisher: K.finish && i === 0 || (K.finish && f.hp <= 0) }); f.inClipDeath = true; }
      else { var hp = SPL.hpAt(pl, i, g); if (hp < f.hp) { var b = f.hp; f.hp = hp; f.hitT = S.time; f.ghostT = S.time; if (f.boss) bossSegCheck(f, b); } } });
    // small fodder (horde) are not in the clip: they are blown away on the clip's big blows
    var tE = pl.enemies[0]; (tE.ev || []).forEach(function (v, j) { if (K.fodderHit[j] || g < v.g) return; K.fodderHit[j] = 1; if (v.dmg < pl.power * 0.12) return;
      S.foes.forEach(function (f) { if (f.dead || !f.small || f.x > 260) return; if (pl.spread === 'single' || (pl.spread === 'splash' && f.x > K.foes[0].x + 60)) return; f.kb = 4; hurtFoe(f, f.max, { noKb: false }); }); });
    if (K.t >= K.dur) endClip();
  }
  function endClip() {
    var K = S.clip, pl = K.plan, after = SPL.after(pl), c = pl.clip, gEnd = c.dur;
    after.forEach(function (a, i) { var f = K.foes[i]; if (!f) return;
      if (a.dead) { if (!f.dead) killFoe(f, { finisher: K.finish }); f.deadT = S.time - 2000; f.inClipDeath = true; }
      else { f.hp = Math.max(1, a.hp); var e = pl.enemies[i], p = e.foe.posAt(gEnd); var nx = p.x + pl.dx - 92; f.x = clamp(nx, f.home, f.home + 30); f.kb = 0; f.state = 'idle'; f.stT = S.time; f.nextAtk = Math.max(f.nextAtk || 0, S.time + 700); if (f.boss) f.brk = f.brk; } });
    if (K.finish) { var killedN = after.filter(function (a) { return a.dead; }).length; word(killedN > 1 ? 'FINISH x' + killedN : 'FINISHER!', '#FFD23C', 900); }
    S.clip = null; S.lastClipEnd = S.time; S.hero.act = null; S.hero.nextBasic = S.time + 260;
  }

  /* ================================================================ FX + coins */
  function fxTick(dt) {
    laterTick();
    S.fx = S.fx.filter(function (f) { return S.time - f.g0 < (f.life || 300); });
    S.nums = S.nums.filter(function (n) { return S.time - n.t0 < n.life; });
    S.words = S.words.filter(function (w) { return S.time - w.t0 < w.dur; });
    S.toasts = S.toasts.filter(function (w) { return S.time - w.t0 < w.dur; });
    S.tags = S.tags.filter(function (w) { return S.time - w.t0 < w.dur; });
    var s = dt / 1000, CX = G.UI.coins.x + 30 * G.u, CY = G.UI.coins.y + G.UI.coins.h / 2;
    S.coinsFx.forEach(function (c) { if (S.time < c.t0) return; var age = S.time - c.t0;
      if (c.fly < 0) { c.vy += 1500 * s * G.k / 3; c.x += c.vx * s; c.y += c.vy * s; if (c.y > c.floor) { c.y = c.floor; c.vy = -c.vy * 0.45; c.vx *= 0.6; c.bounced++; } if (age > 520 || c.bounced >= 2) { c.fly = S.time; c.fx0 = c.x; c.fy0 = c.y; } }
      else { var u = (S.time - c.fly) / 380; c.x = lerp(c.fx0, CX, ei(u)); c.y = lerp(c.fy0, CY, ei(u)) - Math.sin(Math.PI * clamp(u, 0, 1)) * 60 * G.u; if (u >= 1) { c.done = true; S.coinPulse = S.time; } } });
    S.coinsFx = S.coinsFx.filter(function (c) { return !c.done; });
    S.coinShow += (S.coins - S.coinShow) * Math.min(1, dt / 160);
  }

  /* ================================================================ FRAME LOOP */
  var last = 0, acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var rdt = last ? Math.min(100, now - last) : 16; last = now; bakeMs = 0;
    var sp = FIGHT.held ? 0 : S.speed, slow = S.slow && S.time - S.slow.t0 < S.slow.dur ? 0.3 : 1;
    acc += rdt * sp * slow; var n = 0;
    while (acc >= STEP && n < 12) { tick(STEP); acc -= STEP; n++; }
    if (n >= 12) acc = 0;
    try { render(); } catch (err) { FIGHT.errors.push('render: ' + err.message); if (FIGHT.errors.length < 4) console.warn(err); }
    bakeIdle();
    if (FIGHT.firstFrameMs === null) FIGHT.firstFrameMs = R(performance.now() - window.FIGHT_T0);
    var st = S.stats; st.frames++; if (!st.fpsT0) st.fpsT0 = now; if (now - st.fpsT0 >= 1000) { st.fps.push(R(st.frames * 1000 / (now - st.fpsT0))); st.frames = 0; st.fpsT0 = now; }
  }

  /* ================================================================ RENDER: the world in art px */
  function backdrop() {
    var key = G.AW + 'x' + G.AH + '|' + G.GY + '|' + S.sea; if (G.bg && G.bgKey === key) return G.bg;
    var c = document.createElement('canvas'); c.width = G.AW; c.height = G.AH; var b = c.getContext('2d'), W = G.AW, GY = G.GY, sk = SKY[(S.sea - 1) % SKY.length], i;
    var hz = GY - 44;                               // horizon
    var bands = sk.s; for (i = 0; i < bands.length; i++) { b.fillStyle = bands[i]; var y0 = Math.round(hz * i / bands.length * 1.02); b.fillRect(0, y0, W, hz - y0); }
    // low sun behind the enemies: warm backlight (COMMON 27)
    var sx = Math.round(W * 0.72), sy = hz - 4; b.fillStyle = sk.sun; for (var dy = -16; dy <= 0; dy++) { var w = Math.floor(Math.sqrt(256 - dy * dy)); b.fillRect(sx - w, sy + dy, 2 * w + 1, 1); }
    b.fillStyle = sk.sunL; for (dy = -12; dy <= 0; dy++) { var w2 = Math.floor(Math.sqrt(144 - dy * dy)); b.fillRect(sx - w2, sy + dy, 2 * w2 + 1, 1); }
    b.fillStyle = bands[bands.length - 2]; for (i = 0; i < 5; i++) b.fillRect(sx - 30 + i * 9, sy - 9 + (i % 2) * 3, 22, 1);
    // stars in the high sky
    b.fillStyle = '#FFF4D8'; for (i = 0; i < 22; i++) b.fillRect((i * 71 + 13) % W, 4 + (i * 17) % Math.max(10, hz * 0.4), 1, 1);
    // sea: solid bands + sun glints
    b.fillStyle = sk.sea[0]; b.fillRect(0, hz, W, GY - hz); b.fillStyle = sk.sea[1]; b.fillRect(0, hz + 8, W, GY - hz - 8); b.fillStyle = sk.sea[2]; b.fillRect(0, hz, W, 2);
    b.fillStyle = sk.glint; for (i = 0; i < 26; i++) { var gx = sx - 40 + (i * 37) % 80 + ((i * 13) % 7), gy = hz + 3 + (i * 5) % 16; b.fillRect(gx, gy, 3 + (i % 3) * 2, 1); }
    b.fillStyle = sk.sea[2]; for (i = 0; i < 40; i++) b.fillRect((i * 53) % W, hz + 6 + (i * 7) % 20, 4 + (i % 4), 1);
    // our rail + posts (the deck edge), then the deck planks
    var ry = GY - 22; b.fillStyle = '#2A1410'; b.fillRect(0, ry, W, 4); b.fillStyle = '#8A5A34'; b.fillRect(0, ry, W, 1);
    b.fillStyle = '#4A2E1A'; for (i = 0; i < W; i += 22) b.fillRect(i, ry + 4, 3, 14); b.fillStyle = '#3A2416'; b.fillRect(0, ry + 16, W, 6);
    b.fillStyle = '#6B4428'; b.fillRect(0, GY - 2, W, G.AH - GY + 2); b.fillStyle = '#8A5A34'; b.fillRect(0, GY - 2, W, 2);
    b.fillStyle = '#4A2E1A'; for (i = 0; i < 12; i++) b.fillRect(0, GY + 4 + i * 7, W, 1); for (i = 0; i < 80; i++) b.fillRect((i * 53) % W, GY + 4 + (i % 12) * 7, 1, 7);
    // pool of warm light on the fight (a solid lighter band on the planks)
    b.fillStyle = '#7A5030'; b.fillRect(G.HX - 40, GY, 260, 1); b.fillRect(G.HX - 30, GY + 1, 240, 2);
    G.bg = c; G.bgKey = key; return c;
  }
  function render() {
    var k = G.k, X = AX, t = S.time, h = S.hero, K = S.clip;
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(backdrop(), 0, 0);
    if (C.extras.sink) drawShip(X, t);
    if (S.feverOn >= 0) { X.fillStyle = 'rgba(255,190,60,0.13)'; X.fillRect(0, 0, G.AW, G.AH); }
    var inClip = {}; if (K) K.foes.forEach(function (f) { inClip[S.foes.indexOf(f)] = 1; });
    // shadows (soft, solid) under every standing figure
    X.fillStyle = 'rgba(20,8,6,0.35)';
    if (!K) shadow(X, G.HX, G.GY, 14);
    S.mates.forEach(function (m) { if (m.line) shadow(X, G.HX + m.x, G.GY + m.y, 12); });
    S.foes.forEach(function (f, i) { if (!f.dead && !inClip[i] && t >= f.enterAt) shadow(X, G.HX + f.x - 6, G.GY + f.y, f.boss ? 34 : f.small ? 7 : 13); });
    if (S.boss && S.boss.state === 'tell') tellZone(X, t);
    // crew at the rail (behind), enemies by depth, crew in line, captain
    S.mates.forEach(function (m) { if (!m.line) drawMate(X, m, t); });
    var order = S.foes.map(function (f, i) { return i; }).sort(function (a, b) { return (S.foes[a].y - S.foes[b].y) || (S.foes[b].x - S.foes[a].x); });
    order.forEach(function (i) { if (!inClip[i]) drawFoe(X, S.foes[i], t); });
    S.mates.forEach(function (m) { if (m.line) drawMate(X, m, t); });
    if (!K) drawHero(X, h, t);
    if (lastStand()) aura(X, t);
    // the card clip, in place
    if (K) drawClip(X, K);
    drawFx(X, t);
    drawProj(X, t);
    if (S.chest && t - S.chest.t0 < 1400) drawChest(X, t);
    drawBars(X, t, inClip);
    drawNums(X, t);
    // to the screen: whole-number scale, shake in whole art px
    var ox = 0, oy = 0; if (S.shakeT >= 0 && t - S.shakeT < S.shakeD) { var fall = 1 - (t - S.shakeT) / S.shakeD, idx = Math.floor((t - S.shakeT) / 33); ox = R(S.shakeA * fall * fall * (idx & 1 ? -1 : 1)); oy = R(S.shakeA * 0.4 * fall * fall * ((idx >> 1) & 1 ? 1 : -1)); }
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false; V.fillStyle = '#1A0E1C'; V.fillRect(0, 0, G.W, G.H);
    V.drawImage(A, ox * k, oy * k, G.AW * k, G.AH * k);
    hud(t);
  }
  function lastStand() { return C.crew === 'line' && S.mates.length && S.mates.some(function (m) { return m.ko; }); }
  function shadow(X, x, y, w) { X.fillRect(R(x - w), R(y - 1), 2 * w, 3); X.fillRect(R(x - w + 3), R(y - 2), 2 * w - 6, 5); }
  function tellZone(X, t) { var f = S.boss, u = (t - f.stT) / KN.boss.bigWind, on = (Math.floor(t / 110) & 1) || u > 0.75; if (!on) return;
    var x0 = G.HX - (C.crew === 'line' ? 130 : 30), x1 = G.HX + 34; X.fillStyle = u > 0.75 ? '#FF3A2A' : '#B8201C'; X.fillRect(x0, G.GY - 1, x1 - x0, 4); X.fillStyle = 'rgba(232,64,44,0.28)'; X.fillRect(x0, G.GY - 30, x1 - x0, 29); }
  function drawHero(X, h, t) {
    var anim = 'idle', tick = Math.floor(t / 100) % 8, x = G.HX - R(h.kb), mode = '';
    if (h.act === 'attack') { var e = t - h.actT; anim = 'attack'; tick = clamp(Math.floor(e / 52), 0, 9); }
    if (t - h.hitT < 240 && h.act !== 'attack') { anim = 'hit'; tick = t - h.hitT < 110 ? 1 : 2; }
    if (S.clearT && t - S.clearT < 650 && !h.act) { anim = 'victory'; tick = clamp(Math.floor((t - S.clearT) / 60), 0, 10); }
    fig(G.hero, anim, tick, x, G.GY, { trail: E.TRAIL, mode: mode });
  }
  function drawMate(X, m, t) {
    var anim = 'idle', tick = Math.floor((t + m.x * 13) / 110) % 8, x = G.HX + m.x, y = G.GY + m.y;
    if (m.ko) { anim = 'defeated'; tick = clamp(Math.floor((t - m.koT) / 70), 0, 11); x -= 14; }
    else if (m.upT >= 0 && t - m.upT < 360) { anim = 'getup'; tick = clamp(Math.floor((t - m.upT) / 60), 0, 5); }
    else if (m.act === 'attack') { anim = 'attack'; tick = clamp(Math.floor((t - m.actT) / 50), 0, 9); }
    else if (m.hitT && t - m.hitT < 200) { anim = 'hit'; tick = 1; }
    fig(m.h, anim, tick, x, y, { trail: '#FFB03C' });
  }
  function drawFoe(X, f, t) {
    if (t < f.enterAt) return; var x = G.HX + f.x + R(f.kb), y = G.GY + f.y, anim = 'idle', tick = (Math.floor(t / 100) + (f.home | 0)) % 8, mode = '';
    if (f.dead) { if (f.inClipDeath) return; var a = t - f.deadT; if (a > 900 || (a > 640 && (Math.floor(a / 50) & 1))) return; anim = a < 120 ? 'hurt_air' : 'tumble'; tick = anim === 'tumble' ? Math.floor(a / 60) % 4 : 1;
      // motion arc: two fading copies along the path + spin lines (COMMON 30)
      X.fillStyle = 'rgba(255,244,216,0.5)'; for (var q = 1; q <= 3; q++) { X.fillRect(R(x + f.dx - f.vx * q * 0.02) - 2, R(y + f.dy - (f.small ? 12 : 26) - (f.vy) * q * 0.012), 4, 1); }
      fig(f.h, anim, tick, x + f.dx, y + f.dy, { flip: true }); return; }
    if (f.state === 'walk') { anim = 'walkin'; tick = Math.floor(t / 90) % 8; }
    else if (f.boss && f.brk >= 0) { anim = 'stagger'; tick = Math.floor(t / 120) % 4; }
    else if (f.state === 'wind' || f.state === 'tell') { anim = 'windup'; tick = Math.min(3, Math.floor((t - f.stT) / 140)); x += (Math.floor(t / 40) & 1) && t - f.stT > 250 ? 1 : 0; }
    else if (f.state === 'strike' || f.state === 'slam') { var e = t - f.stT, u = e < 90 ? eo(e / 90) : 1 - ei((e - 90) / 270); anim = 'attack'; tick = Math.min(5, 2 + Math.floor(e / 60));
      if (f.melee || f.boss) x -= R(Math.max(0, f.x - (f.boss ? 70 : 30)) * u * (f.boss ? 0.6 : 0.85)); }
    if (t - f.hitT < 200 && f.state !== 'strike' && f.state !== 'slam' && !(f.boss && f.brk >= 0)) { anim = 'hit'; tick = t - f.hitT < 100 ? 1 : 2; }
    fig(f.h, anim, tick, x, y, { flip: true, mode: mode });
    if (f.boss && f.brk >= 0) { E.FXT.dizzy && E.FXT.dizzy(X, { x: x - 6, y: y - 96 }, t - f.brk, 0.5, t); }
    if ((f.state === 'wind' || f.state === 'tell') && (Math.floor(t / 90) & 1 || f.state === 'tell')) bang(X, x - 6, y - (f.boss ? 112 : f.small ? 40 : 74), f.state === 'tell' ? 2 : 1);
  }
  function bang(X, x, y, s) { X.fillStyle = '#140C1C'; X.fillRect(x - 2 * s, y - 1, 4 * s + 1, 9 * s + 2); X.fillStyle = '#FF3A2A'; X.fillRect(x - s, y, 2 * s + 1, 5 * s); X.fillRect(x - s, y + 6 * s, 2 * s + 1, 2 * s); }
  function aura(X, t) { var r = E.rng(Math.floor(t / 80)); X.fillStyle = '#FFD23C'; for (var i = 0; i < 8; i++) { var px = G.HX - 14 + r() * 26, py = G.GY - 4 - ((t * 0.04 + i * 9) % 54); X.fillRect(R(px), R(py), 1, 2); } }
  function drawClip(X, K) {
    var c = K.plan.clip, t = Math.min(K.t, K.dur);
    if (G.wc) { G.st0.call(G.wx, 1, 0, 0, 1, 0, 0); G.wx.clearRect(0, 0, G.wc.width, G.wc.height); }
    E.S.clip = c; E.S.t = t; E.S.prev = null; E.S.list = []; G.clipDim = 0;
    try { E.draw(); } catch (err) { FIGHT.errors.push('clip ' + K.plan.src + ': ' + err.message); K.t = K.dur; }
    E.S.clip = null;
    if (!G.wc) return;
    var inv = null; c.flashes.forEach(function (fl) { var ra = t - c.realOf(fl.g0); if (ra >= 0 && ra < fl.dur && (fl.kind === 'invert' || fl.kind === 'neg')) inv = fl; });
    if (inv) { X.fillStyle = inv.col || (inv.kind === 'neg' ? '#06040C' : '#FFF4D8'); X.fillRect(0, 0, G.AW, G.AH); }
    else if (G.clipDim > 0) { X.fillStyle = 'rgba(6,4,14,' + Math.min(0.6, G.clipDim).toFixed(2) + ')'; X.fillRect(0, 0, G.AW, G.AH); }
    X.drawImage(G.wc, 0, 0);
    // the clip's shake moves our whole world
    c.shakes.forEach(function (s) { var ra = t - c.realOf(s.g); if (ra >= 0 && ra < 40) shake(Math.min(5, s.amp), s.dur); });
  }
  function drawShip(X, t) {
    var sh = S.ship, W = G.AW, hz = G.GY - 44, big = sh.big, w = big ? 92 : 64, x = W - w - 18 + R(Math.max(0, 1 - (t - sh.arrive) / 1400) * (w + 30)), sink = sh.sink >= 0 ? clamp((t - sh.sink) / 1500, 0, 1) : 0, y = hz + 2 + R(sink * 34);
    X.save(); X.beginPath(); X.rect(0, 0, W, hz + 10); X.clip();
    X.fillStyle = '#2A1420'; X.fillRect(x, y - 10, w, 10); X.fillRect(x + 6, y, w - 12, 3);
    X.fillStyle = '#3A1E2A'; X.fillRect(x + R(w * 0.45), y - 52 + R(sink * 6), 3, 42);
    X.fillStyle = big ? '#8A1C1C' : '#C8B48C'; X.fillRect(x + R(w * 0.2), y - 48 + R(sink * 8), R(w * 0.55), 26); X.fillStyle = big ? '#5A1010' : '#A8987C'; X.fillRect(x + R(w * 0.2), y - 24 + R(sink * 8), R(w * 0.55), 3);
    X.fillStyle = '#140C1C'; X.fillRect(x + R(w * 0.45) - 2, y - 58 + R(sink * 6), 10, 6);
    X.restore();
    if (sink > 0 && sink < 1) { X.fillStyle = '#FFF4D8'; for (var i = 0; i < 6; i++) X.fillRect(x + 6 + i * (w / 6), hz + 9 - ((t / 40 + i * 3) % 6), 3, 1); }
  }
  function drawFx(X, t) {
    S.fx.forEach(function (f) { var a = t - f.g0, u = a / (f.life || 300); if (a < 0) return;
      if (f.type === 'crescent') { crescent(X, f, a, u); return; }
      if (f.type === 'crack') { if (u > 1) return; X.fillStyle = '#2A1410'; [[-1, -0.2], [1, 0.25], [-0.6, 0.5], [0.8, -0.4]].forEach(function (d) { for (var s = 0; s < 18; s++) X.fillRect(R(f.x + d[0] * s * 1.6), R(G.GY + 2 + d[1] * s * 0.5), 2, 1); }); return; }
      var fn = E.FXT[f.type]; if (fn) fn(X, f, a, u, t); });
  }
  function crescent(X, f, a, u) {   // the captain's basic: a cyan sword wave that flies through the line
    var dist = f.x1 - f.x0, x = G.HX + f.x0 + dist * eo(Math.min(1, a / f.life)), y = G.GY - 30, r = f.crit ? 17 : 14, cols = f.crit ? ['#FFF4D8', '#FFD23C', '#C98A1C'] : ['#C8F4FF', '#5FD4FF', '#2A6FB0'];
    if (u > 1) return;
    for (var gh = 2; gh >= 0; gh--) { var gx = x - gh * 7; if (gh && u > 0.8) continue; for (var i = 0; i <= 26; i++) { var an = -1.15 + 2.3 * i / 26, th = Math.max(1, R((gh ? 1 : 3) * Math.sin(Math.PI * i / 26))), co = Math.cos(an), si = Math.sin(an);
      for (var d = 0; d < th; d++) { X.fillStyle = gh ? cols[2] : d === 0 ? cols[0] : d === th - 1 ? cols[2] : cols[1]; X.fillRect(R(gx + co * (r - d)), R(y + si * (r - d) * 1.5), 1, 1); } } }
  }
  function drawProj(X, t) {
    S.proj.forEach(function (p) { var a = t - p.t0; if (a < 0) return; var u = clamp(a / p.dur, 0, 1), x = lerp(p.x0, p.x1, u), y = lerp(p.y0, p.y1, u) - p.arc * Math.sin(Math.PI * u);
      if (p.kind === 'bomb') { X.fillStyle = '#140C1C'; X.fillRect(R(x) - 3, R(y) - 3, 6, 6); X.fillStyle = '#3A3040'; X.fillRect(R(x) - 2, R(y) - 2, 4, 4); X.fillStyle = (Math.floor(t / 60) & 1) ? '#FFD23C' : '#FF6A2A'; X.fillRect(R(x) + 1, R(y) - 5, 2, 2); }
      else { X.fillStyle = '#140C1C'; X.fillRect(R(x) - 2, R(y) - 2, 5, 4); X.fillStyle = p.col || '#FFB03C'; X.fillRect(R(x) - 1, R(y) - 1, 3, 2); X.fillRect(R(x - (p.x1 - p.x0) / p.dur * 30), R(y), 3, 1); } });
  }
  function drawChest(X, t) { var a = t - S.chest.t0, x = S.chest.x, y = G.GY - 2 - (a < 300 ? R((1 - a / 300) * 40) : 0), open = a > 520;
    X.fillStyle = '#140C1C'; X.fillRect(x - 9, y - 11, 18, 12); X.fillStyle = '#A8642C'; X.fillRect(x - 8, y - 10, 16, 10); X.fillStyle = '#FFC83A'; X.fillRect(x - 8, y - 7, 16, 2); X.fillRect(x - 1, y - 8, 3, 4);
    X.fillStyle = '#140C1C'; X.fillRect(x - 9, open ? y - 20 : y - 15, 18, 5); X.fillStyle = '#C87A3A'; X.fillRect(x - 8, open ? y - 19 : y - 14, 16, 3);
    if (open && a < 900) { X.fillStyle = '#FFF0A0'; for (var i = 0; i < 5; i++) X.fillRect(x - 6 + i * 3, y - 14 - ((a / 30 + i * 5) % 12), 1, 3); } }
  function bar(X, x, y, w, hgt, v, gh, fill, light, back) { X.fillStyle = '#140C1C'; X.fillRect(x - 1, y - 1, w + 2, hgt + 2); X.fillStyle = back || '#3A1E2A'; X.fillRect(x, y, w, hgt); X.fillStyle = '#FFF4D8'; X.fillRect(x, y, R(w * clamp(gh, 0, 1)), hgt); X.fillStyle = fill; X.fillRect(x, y, R(w * clamp(v, 0, 1)), hgt); X.fillStyle = light; X.fillRect(x, y, R(w * clamp(v, 0, 1)), 1); }
  function drawBars(X, t, inClip) {
    var K = S.clip;
    S.foes.forEach(function (f, i) { if (f.dead || f.boss || t < f.enterAt || f.state === 'walk' && f.x > f.home + 30) return; if (f.small) return;
      var x = G.HX + f.x + R(f.kb), y = G.GY + f.y;
      if (inClip[i] && K) { var pi = K.foes.indexOf(f), e = K.plan.enemies[pi]; if (!e) return; var g = K.plan.clip.warp(Math.min(K.t, K.dur)); if (!e.foe.visible(g)) return; var p = e.foe.posAt(g); x = R(p.x + K.plan.dx - 92 + G.HX); y = R(p.y - 126 + G.GY + f.y); }
      var w = f.small ? 10 : f.tier === 'elite' ? 26 : 18, hgt = f.small ? 2 : f.tier === 'elite' ? 4 : 3, bx = x - 6 - w / 2, by = y - (f.small ? 34 : 66), low = f.hp / f.max <= 0.25, blink = low && (Math.floor(t / 120) & 1);
      bar(X, R(bx), by, w, hgt, f.hp / f.max, f.ghost / f.max, blink ? '#FFD23C' : low ? '#C98A1C' : '#E8402C', blink ? '#FFF4D8' : low ? '#FFD23C' : '#FF7A5A');
      if (f.tier === 'elite') { X.fillStyle = '#140C1C'; X.fillRect(R(bx) - 5, by - 1, 4, hgt + 2); X.fillStyle = '#C9A0FF'; X.fillRect(R(bx) - 4, by, 2, hgt); }
    });
    // captain bar over his head + crew bars (line)
    var h = S.hero; if (!K) bar(X, G.HX - 16, G.GY - 66, 22, 3, h.hp / h.max, h.ghost / h.max, '#3FBF5F', '#B8F07C', '#1E3A2A');
    if (h.ghost > h.hp) h.ghost = Math.max(h.hp, h.ghost - h.max * 0.5 * STEP / 1000); else h.ghost = h.hp;
    S.mates.forEach(function (m) { if (!m.line || m.ko) return; bar(X, G.HX + m.x - 14, G.GY - 64, 16, 2, m.hp / m.max, m.ghost / m.max, '#3FBF5F', '#B8F07C', '#1E3A2A'); });
  }
  function drawNums(X, t) {
    S.nums.forEach(function (n) { var a = t - n.t0; if (a < 0) return; var s = n.s + (a < 45 ? 1 : 0) + (n.bump && t - n.bump < 60 ? 1 : 0), y = n.y - 10 * eo(a / 140) + (n.hurt ? a * 0.02 : 0), x = n.x + (n.hurt ? -a * 0.01 : a * 0.008);
      if (a > n.life - 150 && (Math.floor(a / 40) & 1)) return;
      if (n.plate === 'crit') { X.fillStyle = '#7A1622'; var w = n.v.length * 4 * s + 4; X.fillRect(R(x - w / 2), R(y - 3), w, 5 * s + 6); }
      E.digits(X, n.v.replace('-', ''), x, y, s, n.col, n.shade, true);
      if (n.v[0] === '-') { X.fillStyle = '#140C1C'; X.fillRect(R(x - n.v.length * 2 * s - 2 * s) - 1, R(y + 2 * s) - 1, 2 * s + 2, s + 2); X.fillStyle = n.col; X.fillRect(R(x - n.v.length * 2 * s - 2 * s), R(y + 2 * s), 2 * s, s); } });
  }

  /* ================================================================ HUD (screen px, Jersey 25). Three frames: bare | full | theirs */
  function rect(x, y, w, h) { return { x: R(x), y: R(y), w: R(w), h: R(h) }; }
  function uiRects() {
    var u = G.u, W = G.W, H = G.H, fr = C.frame, r = { u: u, all: [] }, top = C.dev !== false && !FIGHT.devHidden ? 16 * G.dpr : 0;
    function add(name, rr) { r[name] = rr; r.all.push(rr); return rr; }
    if (fr === 'theirs') {
      var cw = 226 * u, ch = 104 * u, gap = 10 * u, sw2 = 120 * u, tot = 4 * cw + 3 * gap + gap + sw2, x0 = (W - tot) / 2 + 50 * u, cy = H - ch - 8 * u;
      r.cards = []; for (var i = 0; i < 4; i++) r.cards.push(add('card' + i, rect(x0 + i * (cw + gap), cy, cw, ch)));
      add('roll', rect(x0 + 4 * (cw + gap), cy, sw2, ch));
      add('level', rect(100 * u, top + 10 * u, 260 * u, 50 * u));
      add('plate', rect(W / 2 - 260 * u, top + 8 * u, 520 * u, 82 * u));
      add('pause', rect(W / 2 - 240 * u, top + 98 * u, 150 * u, 40 * u)); add('x2', rect(W / 2 - 75 * u, top + 98 * u, 150 * u, 40 * u)); add('auto', rect(W / 2 + 90 * u, top + 98 * u, 150 * u, 40 * u));
      add('coins', rect(W - 330 * u, top + 10 * u, 320 * u, 50 * u));
      add('players', rect(W - 230 * u, top + 74 * u, 220 * u, 44 * u)); add('stats', rect(W - 190 * u, top + 126 * u, 180 * u, 40 * u));
      add('event', rect(100 * u, top + 92 * u, 260 * u, 30 * u));
      r.left = []; for (var j = 0; j < 7; j++) r.left.push(add('left' + j, rect(6 * u, top + 70 * u + j * 72 * u, 82 * u, 66 * u)));
      r.hp = null; r.feet = cy - 6 * u; r.bossbar = rect(W / 2 - 230 * u, top + 146 * u, 460 * u, 26 * u);
    } else {
      var dock = fr === 'full' ? 70 * u : 0, cw2 = 112 * u, ch2 = 90 * u, gap2 = 8 * u, row = 4 * cw2 + 3 * gap2, cx0 = (W - row) / 2, cy2 = H - dock - ch2 - 8 * u;
      r.cards = []; for (var q = 0; q < 4; q++) r.cards.push(add('card' + q, rect(cx0 + q * (cw2 + gap2), cy2, cw2, ch2)));
      add('plate', rect(W / 2 - 180 * u, top + 8 * u, 360 * u, 66 * u));
      add('auto', rect(W / 2 - 160 * u, top + 80 * u, 100 * u, 34 * u)); add('x2', rect(W / 2 - 50 * u, top + 80 * u, 100 * u, 34 * u));
      if (fr === 'full') {
        add('mode', rect(W / 2 + 60 * u, top + 80 * u, 100 * u, 34 * u));
        add('level', rect(10 * u, top + 8 * u, 236 * u, 56 * u)); add('goal', rect(10 * u, top + 70 * u, 300 * u, 32 * u));
        add('coins', rect(W - 236 * u, top + 8 * u, 226 * u, 48 * u));
        add('hp', rect(cx0 - 8 * u - 176 * u, cy2, 176 * u, ch2)); add('loot', rect(cx0 - 16 * u - 176 * u - 120 * u, cy2, 120 * u, ch2));
        add('roll', rect(cx0 + row + 8 * u, cy2, 150 * u, ch2));
        add('dock', rect(0, H - dock, W, dock));
      } else { r.coins = rect(W - 236 * u, top + 8 * u, 226 * u, 48 * u); }
      r.feet = cy2 - 8 * u; r.bossbar = rect(W / 2 - 220 * u, top + 120 * u, 440 * u, 26 * u);
      if (!r.coins) r.coins = rect(W - 236 * u, top + 8 * u, 226 * u, 48 * u);
    }
    if (!r.coins) r.coins = rect(W - 236 * u, 8 * u, 226 * u, 48 * u);
    var area = 0; r.all.forEach(function (q) { area += q.w * q.h; }); r.cover = +(area / (W * H) * 100).toFixed(1);
    return r;
  }
  function font(px) { return R(px) + "px 'Jersey 25', monospace"; }
  function txt(s, x, y, px, col, al, ol) { V.font = font(px); V.textAlign = al || 'center'; V.textBaseline = 'middle'; var o = Math.max(2, R(px / 11)); V.fillStyle = ol || '#140C1C';
    for (var dx = -o; dx <= o; dx += o) for (var dy = -o; dy <= o; dy += o) if (dx || dy) V.fillText(s, R(x + dx), R(y + dy)); V.fillStyle = col; V.fillText(s, R(x), R(y)); }
  function plate(r, fill, rim, inner) { V.fillStyle = '#140C1C'; V.fillRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6); V.fillStyle = rim || '#C98A1C'; V.fillRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2); V.fillStyle = fill || '#1C2650'; V.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4); if (inner) { V.fillStyle = inner; V.fillRect(r.x + 2, r.y + 2, r.w - 4, Math.max(2, R(r.h * 0.12))); } }
  function hpBar(x, y, w, h, v, g, a, b) { V.fillStyle = '#140C1C'; V.fillRect(x - 2, y - 2, w + 4, h + 4); V.fillStyle = '#1E3A2A'; V.fillRect(x, y, w, h); V.fillStyle = '#FFF4D8'; V.fillRect(x, y, R(w * clamp(g, 0, 1)), h); V.fillStyle = a; V.fillRect(x, y, R(w * clamp(v, 0, 1)), h); V.fillStyle = b; V.fillRect(x, y, R(w * clamp(v, 0, 1)), Math.max(2, R(h * 0.25))); }
  function img(c, x, y, s) { if (!c) return; V.imageSmoothingEnabled = false; V.drawImage(c, R(x), R(y), R(c.width * s), R(c.height * s)); }
  function hud(t) {
    var U = G.UI, u = G.u, fr = C.frame, h = S.hero; V.setTransform(1, 0, 0, 1, 0, 0);
    // words over the fight: FINISH on the deck under low enemies; big event words
    finishWords(t);
    S.words.forEach(function (w, i) { var a = t - w.t0, sc = a < 90 ? 1.35 - 0.35 * a / 90 : 1; if (a > w.dur - 160 && (Math.floor(a / 50) & 1)) return; txt(w.text, Math.max(170 * u, (G.HX - 30) * G.k), (G.GY - 96) * G.k - i * 50 * u, 46 * u * sc, w.col); });
    S.tags.forEach(function (w) { var a = t - w.t0; txt(w.text, w.x * G.k, (w.y - a * 0.01) * G.k, 26 * u, w.col); });
    S.toasts.forEach(function (w) { var a = t - w.t0; if (a > w.dur - 160 && (Math.floor(a / 50) & 1)) return; txt(w.text, G.W / 2, G.H * 0.36, 72 * u, w.col, 'center'); });
    // plate: SEA n  WAVE n  + BOSS IN pips
    var pr = U.plate, boss = S.boss && !S.boss.dead, bossIn = bossEvery() - ((S.wave - 1) % bossEvery()) - 1;
    plate(pr, boss ? '#4A1020' : '#1C2650', boss ? '#E8402C' : '#C98A1C', boss ? '#7A1622' : '#2A3A70');
    if (fr === 'theirs') { txt('WAVE ' + S.wave, pr.x + pr.w / 2, pr.y + pr.h * 0.38, 52 * u, '#FFD23C'); txt('BEST ' + Math.max(S.wave - 1, 11), pr.x + 70 * u, pr.y + pr.h * 0.8, 24 * u, '#DCE6FF'); txt(boss ? 'BOSS WAVE!' : 'BOSS IN ' + (bossIn + 1), pr.x + pr.w / 2, pr.y + pr.h * 0.8, 24 * u, '#FF7A5A'); txt('SEA ' + S.sea, pr.x + pr.w - 60 * u, pr.y + pr.h * 0.8, 24 * u, '#9AD8FF'); }
    else { txt('SEA ' + S.sea + '   WAVE ' + S.wave, pr.x + pr.w / 2, pr.y + pr.h * 0.36, 34 * u, '#FFD23C');
      if (boss) txt('BOSS!', pr.x + pr.w / 2, pr.y + pr.h * 0.74, 26 * u, '#FF7A5A');
      else { var pw = 16 * u, n = bossEvery() - 1, x0 = pr.x + pr.w / 2 - (n * (pw + 6 * u) + 24 * u) / 2; for (var i = 0; i < n; i++) { var done = i < (S.wave - 1) % bossEvery(); V.fillStyle = '#140C1C'; V.fillRect(R(x0 + i * (pw + 6 * u)) - 2, R(pr.y + pr.h * 0.66) - 2, R(pw) + 4, R(pw * 0.6) + 4); V.fillStyle = done ? '#FFD23C' : '#3A4A80'; V.fillRect(R(x0 + i * (pw + 6 * u)), R(pr.y + pr.h * 0.66), R(pw), R(pw * 0.6)); }
        img(G.iconS.boss, x0 + n * (pw + 6 * u), pr.y + pr.h * 0.56, u); } }
    if (C.extras.fever) { var fx = pr.x + 10 * u, fw = pr.w - 20 * u, fy = pr.y + pr.h - 7 * u; V.fillStyle = '#140C1C'; V.fillRect(R(fx) - 1, R(fy) - 1, R(fw) + 2, R(5 * u) + 2); V.fillStyle = S.feverOn >= 0 ? ((Math.floor(t / 80) & 1) ? '#FFF0A0' : '#FFC83A') : '#FF8A2C'; V.fillRect(R(fx), R(fy), R(fw * (S.feverOn >= 0 ? 1 - (t - S.feverOn) / 6000 : S.fever)), R(5 * u)); }
    // AUTO / 2x / mode
    button(U.auto, S.autoOn ? 'AUTO' : 'MANUAL', S.autoOn ? '#2E8A3E' : '#C8641C', '#FFF4D8');
    button(U.x2, S.speed > 1 ? '2x  ON' : '2x', S.speed > 1 ? '#3C9CF0' : '#24306A', '#FFF4D8');
    if (U.mode) button(U.mode, 'STORY', '#5A3A8A', '#FFF4D8');
    if (U.pause) button(U.pause, 'PAUSE', '#5A4AB0', '#FFF4D8');
    // boss bar under the plate: name + 4 segments
    if (S.boss) bossBar(U.bossbar, t);
    // coins
    var cr = U.coins; if (fr !== 'bare') { plate(cr, '#2A1E4A', '#C98A1C'); var pulse = S.coinPulse && t - S.coinPulse < 120 ? 1.15 : 1; img(G.icons.coin, cr.x + 8 * u, cr.y + cr.h / 2 - 22 * u * 0.8, 0.8 * u * pulse); txt(fmt(R(S.coinShow)), cr.x + cr.w - 14 * u, cr.y + cr.h / 2, 34 * u, '#FFD23C', 'right'); }
    if (fr === 'full') {
      var lr = U.level; plate(lr, '#2A1E4A', '#C98A1C'); V.fillStyle = '#140C1C'; V.fillRect(lr.x + 6 * u, lr.y + 4 * u, R(48 * u), R(48 * u)); img(G.bust, lr.x + 6 * u, lr.y + 4 * u, 48 * u / 56);
      txt('LV ' + S.lv, lr.x + 66 * u, lr.y + 18 * u, 28 * u, S.lvT && t - S.lvT < 900 && (Math.floor(t / 90) & 1) ? '#FFFFFF' : '#FFD23C', 'left');
      hpBar(R(lr.x + 66 * u), R(lr.y + 36 * u), R(lr.w - 78 * u), R(10 * u), S.xp / 100, S.xp / 100, '#9A6AF0', '#E0A8FF');
      var gr = U.goal; plate(gr, '#14203E', '#3A4A80'); img(G.iconS.boss, gr.x + 6 * u, gr.y + gr.h / 2 - 12 * u, u); txt(boss ? 'NEXT: BREAK HIS GUARD' : S.bossN ? 'NEXT: SEA ' + S.sea + ' BOSS' : 'NEXT: BEAT THE BOSS', gr.x + 36 * u, gr.y + gr.h / 2, 22 * u, '#B8F07C', 'left');
      hpBlock(U.hp, t); lootBag(U.loot, t); rollBtn(U.roll, t); dockBar(U.dock);
    } else if (fr === 'theirs') {
      var lr2 = U.level; plate(lr2, '#1C1640', '#FFC83A'); txt('LV ' + S.lv, lr2.x + 16 * u, lr2.y + lr2.h / 2, 30 * u, '#FFD23C', 'left'); hpBar(R(lr2.x + 90 * u), R(lr2.y + lr2.h / 2 - 7 * u), R(lr2.w - 104 * u), R(14 * u), S.xp / 100, S.xp / 100, '#9A6AF0', '#E0A8FF');
      hpBar(R(lr2.x), R(lr2.y + lr2.h + 8 * u), R(lr2.w), R(14 * u), h.hp / h.max, h.ghost / h.max, '#3FBF5F', '#B8F07C');
      plate(U.event, '#1C1A2E', '#3A3A5A'); txt('SEA KING RISES IN 25:24', U.event.x + U.event.w / 2, U.event.y + U.event.h / 2, 20 * u, '#DCE6FF');
      plate(U.players, '#5A4AB0', '#FFC83A'); txt('CREW ONLINE 17', U.players.x + U.players.w / 2, U.players.y + U.players.h / 2, 24 * u, '#FFF4D8');
      plate(U.stats, '#24306A', '#3A4A80'); txt('STATS', U.stats.x + U.stats.w / 2, U.stats.y + U.stats.h / 2, 24 * u, '#FFF4D8');
      var names = ['PLAY', 'CREW', 'BAG', 'SHIP', 'GUILD', 'MORE', 'SHOP'], ic = ['sword', 'crew', 'haul', 'roll', 'hero', 'auto', 'gem'];
      U.left.forEach(function (q, i) { plate(q, i === 6 ? '#8A1C4A' : '#24306A', '#C98A1C'); img(G.icons[ic[i]], q.x + q.w / 2 - 15 * u, q.y + 4 * u, 0.7 * u); txt(names[i], q.x + q.w / 2, q.y + q.h - 13 * u, 18 * u, '#FFF4D8'); });
      rollBtn(U.roll, t, true);
    }
    // the captain's HP: over his head (world) + in the frame; bare + theirs put a big bar left of the cards in the card row
    cards(t);
    if (fr !== 'full') { var cr0 = U.cards[0]; var bw = fr === 'theirs' ? 0 : 150 * u; if (bw) { var bx = cr0.x - bw - 14 * u, by = cr0.y + cr0.h / 2 - 12 * u; hpBar(R(bx), R(by), R(bw), R(24 * u), h.hp / h.max, h.ghost / h.max, '#3FBF5F', '#B8F07C'); txt(R(h.hp) + '', bx + bw / 2, by + 12 * u, 22 * u, '#FFF4D8'); } }
    if (S.newCard && t - S.newCard.t0 < 1500) newCardFly(t);
    // the captain marked for a stranger in the first seconds (COMMON 23)
    if (t < 2600) { var a2 = t / 2600, hx = G.HX * G.k, hy = (G.GY - 72) * G.k - Math.sin(t / 120) * 6 * u; V.globalAlpha = a2 > 0.7 ? (1 - a2) / 0.3 : 1; txt('YOU', hx - 6 * G.k, hy - 26 * u, 30 * u, '#FFD23C'); V.fillStyle = '#FFD23C'; for (var r2 = 0; r2 < 8 * u; r2++) V.fillRect(R(hx - 6 * G.k - r2), R(hy - 6 * u + r2), R(2 * r2 + 1), 1); V.globalAlpha = 1; }
    // coins in flight (screen space)
    S.coinsFx.forEach(function (c) { if (t < c.t0) return; var s = Math.max(3, R(2 * G.k * (c.gold ? 1.3 : 1))); V.fillStyle = '#7A4A10'; V.fillRect(R(c.x) - 1, R(c.y) - 1, s + 2, s + 2); V.fillStyle = '#FFC83A'; V.fillRect(R(c.x), R(c.y), s, s); V.fillStyle = '#FFF0A0'; V.fillRect(R(c.x), R(c.y), R(s / 2), R(s / 2)); });
  }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function button(r, label, fill, col) { if (!r) return; plate(r, fill, '#140C1C', 'rgba(255,255,255,0.18)'); txt(label, r.x + r.w / 2, r.y + r.h / 2, Math.min(28 * G.u, r.h * 0.75), col); }
  function finishWords(t) {
    var K = S.clip, u = G.u, lows = S.foes.filter(function (f) { return !f.dead && !f.small && t >= f.enterAt && f.state !== 'walk' && f.hp / f.max <= 0.25 && !(K && K.foes.indexOf(f) >= 0); });
    if (!lows.length || (Math.floor(t / 160) & 1)) return;
    var mid = lows[Math.floor(lows.length / 2)], x = (G.HX + mid.x - 6) * G.k, y = (G.GY + 7) * G.k;
    txt(lows.length > 1 ? 'FINISH x' + lows.length : 'FINISH', x, y, 30 * u, '#FFD23C');
  }
  function bossBar(r, t) {
    var f = S.boss, u = G.u, segs = KN.boss.segs; plate(r, '#2A0A14', '#E8402C');
    var bx = r.x + 120 * u, bw = r.w - 130 * u, by = r.y + 5 * u, bh = r.h - 10 * u; V.fillStyle = '#3A1E2A'; V.fillRect(R(bx), R(by), R(bw), R(bh));
    V.fillStyle = '#FFF4D8'; V.fillRect(R(bx), R(by), R(bw * f.ghost / f.max), R(bh)); if (f.ghost > f.hp && t - f.ghostT > 420) f.ghost = Math.max(f.hp, f.ghost - f.max * 0.6 * STEP / 1000);
    var low = f.hp / f.max <= 0.25 && !f.dead; V.fillStyle = low && (Math.floor(t / 120) & 1) ? '#FFD23C' : f.brk >= 0 ? '#FF8A2C' : '#E8402C'; V.fillRect(R(bx), R(by), R(bw * f.hp / f.max), R(bh));
    V.fillStyle = '#140C1C'; for (var i = 1; i < segs; i++) V.fillRect(R(bx + bw * i / segs) - 2, R(by), 4, R(bh));
    img(G.bossBust, r.x - 4 * u, r.y - 14 * u, 0.85 * u); txt('BRASSWICK', r.x + 46 * u, r.y + r.h / 2, 22 * u, '#FFD23C', 'left');
    if (f.state === 'tell') { var left = Math.ceil((KN.boss.bigWind - (t - f.stT)) / 500); txt('!' + ' ' + left, r.x + r.w + 26 * u, r.y + r.h / 2, 34 * u, '#FF3A2A'); }
    if (S.segFly && t - S.segFly.t < 700) { var a = (t - S.segFly.t) / 700; V.fillStyle = '#FFD23C'; V.fillRect(R(bx + bw * S.segFly.i / segs + a * 60 * u), R(by + a * a * 120 * u), R(bw / segs * (1 - a * 0.5)), R(bh)); }
  }
  function hpBlock(r, t) { var h = S.hero, u = G.u, hit = t - h.hitT < 160; plate(r, hit ? '#5A1420' : '#2A1E2A', hit ? '#E8402C' : '#C98A1C');
    txt('HP', r.x + 22 * u, r.y + 22 * u, 24 * u, '#FF7A5A'); txt(R(h.hp) + ' / ' + h.max, r.x + r.w - 10 * u, r.y + 22 * u, 24 * u, '#FFF4D8', 'right');
    hpBar(R(r.x + 10 * u), R(r.y + 40 * u), R(r.w - 20 * u), R(16 * u), h.hp / h.max, h.ghost / h.max, '#3FBF5F', '#B8F07C');
    if (S.mates.length) S.mates.forEach(function (m, i) { var cx = r.x + 22 * u + i * 26 * u, cy = r.y + r.h - 16 * u; V.fillStyle = '#140C1C'; V.fillRect(R(cx - 8 * u), R(cy - 8 * u), R(16 * u), R(16 * u)); V.fillStyle = m.ko ? '#5A4A5A' : '#3FBF5F'; V.fillRect(R(cx - 6 * u), R(cy - 6 * u), R(12 * u), R(12 * u)); });
    if (lastStand()) txt('POWER x' + heroPower().toFixed(1), r.x + r.w - 10 * u, r.y + r.h - 16 * u, 20 * u, '#FFD23C', 'right'); }
  function lootBag(r, t) { var u = G.u, ready = S.time - S.loot.t0 > 20000; plate(r, '#3A2A10', ready ? '#FFC83A' : '#8A5A10'); img(G.icons.haul, r.x + r.w / 2 - 22 * u, r.y + 4 * u, u); txt(ready ? 'COLLECT' : '+576/h', r.x + r.w / 2, r.y + r.h - 16 * u, 22 * u, ready ? '#FFD23C' : '#FFF4D8'); }
  function rollBtn(r, t, big) { var u = G.u, w = S.rollT && t - S.rollT < 300 ? R(Math.sin((t - S.rollT) / 30) * 4 * u) : 0; plate({ x: r.x + w, y: r.y, w: r.w, h: r.h }, '#C8901C', '#FFF0A0', '#FFD86A'); img(G.icons.roll, r.x + w + r.w / 2 - 22 * u, r.y + 4 * u, u); txt(big ? 'SUMMON' : 'ROLL', r.x + w + r.w / 2, r.y + r.h - 18 * u, 30 * u, '#3A1A02', 'center', '#FFF0A0');
    if (S.rollT && t - S.rollT < 1400) txt('FRUIT + WEAPON ROLLS', r.x + r.w / 2, r.y - 22 * u, 22 * u, '#FFD23C'); }
  function dockBar(r) { if (!r) return; var u = G.u, tabs = ['HOME', 'FIGHT', 'JOBS', 'REROLLS', 'TRAIN', 'MORE'], w = r.w / tabs.length; V.fillStyle = '#0E1226'; V.fillRect(r.x, r.y, r.w, r.h);
    tabs.forEach(function (n, i) { var q = { x: R(r.x + i * w + 4 * u), y: R(r.y + 6 * u), w: R(w - 8 * u), h: R(r.h - 12 * u) }; plate(q, i === 1 ? '#C8901C' : '#1C2240', i === 1 ? '#FFF0A0' : '#2A3460'); txt(n, q.x + q.w / 2, q.y + q.h / 2, 26 * u, i === 1 ? '#3A1A02' : '#8E9CBC', 'center', i === 1 ? '#FFF0A0' : '#140C1C'); });
    if (S.dockT && S.time - S.dockT < 1200) txt(S.dockMsg, G.W / 2, r.y - 22 * u, 22 * u, '#DCE6FF'); }
  function cards(t) {
    var U = G.UI, u = G.u, theirs = C.frame === 'theirs', finishNow = S.foes.some(function (f) { return !f.dead && !f.small && f.state !== 'walk' && f.hp / f.max <= 0.25 && t >= f.enterAt; });
    U.cards.forEach(function (r, i) { var c = S.cards[i], full = c.v >= 1, wig = t - c.wig < 260 ? R(Math.sin((t - c.wig) / 25) * 4 * u) : 0, fl = S.cardFlash && S.cardFlash.i === i && t - S.cardFlash.t0 < 300;
      var q = { x: r.x + wig, y: r.y - (full ? R(4 * u) : 0), w: r.w, h: r.h };
      plate(q, fl ? '#FFF4D8' : full ? '#24306A' : '#1C2650', full ? (Math.floor(t / 200) & 1 ? '#FFF0A0' : '#FFC83A') : '#C98A1C', 'rgba(255,255,255,0.12)');
      var iconS = theirs ? 0.95 * u : 0.95 * u, ix = theirs ? q.x + 8 * u : q.x + q.w / 2 - 21 * u, iy = q.y + 6 * u; img(G.icons[c.d.icon], ix, iy, iconS);
      if (theirs) { txt(c.d.full, q.x + 62 * u, q.y + 20 * u, 22 * u, '#FFF4D8', 'left'); txt(c.d.slot, q.x + 62 * u, q.y + 44 * u, 18 * u, c.d.col, 'left'); }
      else txt(c.d.name, q.x + q.w / 2, q.y + q.h - 32 * u, 26 * u, '#FFF4D8');
      // charge bar: bright fill, never a dark box (COMMON 29)
      var bx = q.x + 8 * u, bw = q.w - 16 * u, by = q.y + q.h - 16 * u, bh = 9 * u; V.fillStyle = '#140C1C'; V.fillRect(R(bx) - 2, R(by) - 2, R(bw) + 4, R(bh) + 4); V.fillStyle = '#3A4A80'; V.fillRect(R(bx), R(by), R(bw), R(bh));
      V.fillStyle = full ? '#FFF0A0' : c.d.col; V.fillRect(R(bx), R(by), R(bw * c.v), R(bh));
      if (full && !S.autoOn) txt('TAP', q.x + q.w / 2, q.y - 16 * u, 26 * u, '#FFD23C');
      if (full && finishNow) txt('FINISH', q.x + q.w / 2, q.y + q.h * 0.42, 22 * u, '#FFD23C');
      if (c.isNew) { V.fillStyle = '#E8402C'; V.fillRect(R(q.x + q.w - 44 * u), R(q.y - 8 * u), R(44 * u), R(20 * u)); txt('NEW', q.x + q.w - 22 * u, q.y + 2 * u, 20 * u, '#FFF4D8'); }
      if (S.queue.indexOf(i) >= 0) txt('NEXT', q.x + q.w / 2, q.y - 14 * u, 22 * u, '#9AD8FF');
      if (t - c.wig < 600 && !full) txt(R(c.v * 100) + '%', q.x + q.w / 2, q.y - 14 * u, 22 * u, '#DCE6FF');
      if (C.extras.chain && S.clip && S.clip.chain && S.clip.card === i) txt('CHAIN', q.x + q.w / 2, q.y - 14 * u, 22 * u, '#FFD23C');
    });
  }
  function newCardFly(t) { var nc = S.newCard, a = (t - nc.t0) / 1100, r = G.UI.cards[nc.slot], u = G.u; if (a > 1) return; var x = lerp(G.W / 2, r.x + r.w / 2, ei(a)), y = lerp(G.H * 0.38, r.y + r.h / 2, ei(a));
    plate({ x: R(x - 60 * u), y: R(y - 45 * u), w: R(120 * u), h: R(90 * u) }, '#24306A', '#FFF0A0'); txt(nc.d.name, x, y + 20 * u, 28 * u, '#FFD23C'); if (a < 0.5) txt('NEW SKILL', x, y - 66 * u, 40 * u, '#FFD23C'); }

  /* ================================================================ INPUT: never a dead tap */
  view.addEventListener('pointerdown', function (ev) {
    if (!S) return; var x = ev.clientX * G.dpr, y = ev.clientY * G.dpr, U = G.UI;
    function inR(r) { return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
    for (var i = 0; i < 4; i++) if (inR(U.cards[i])) { FIGHT.tap(i); return; }
    if (inR(U.auto)) { FIGHT.auto(!S.autoOn); return; }
    if (inR(U.x2)) { FIGHT.speed(S.speed > 1 ? 1 : 2); return; }
    if (inR(U.mode) || inR(U.pause)) { toast(inR(U.pause) ? 'THE FIGHT NEVER STOPS' : 'ENDLESS OPENS AFTER SEA 1', '#DCE6FF', 1100); return; }
    if (inR(U.roll)) { S.rollT = S.time; return; }
    if (inR(U.loot)) { if (S.time - S.loot.t0 > 20000) { S.loot.t0 = S.time; S.coins += 120; var r0 = U.loot; for (var q = 0; q < 12; q++) S.coinsFx.push({ x: r0.x + r0.w / 2, y: r0.y, vx: (rnd() - 0.5) * 300, vy: -(300 + rnd() * 200), t0: S.time + q * 20, floor: r0.y, bounced: 2, fly: -1, v: 0, gold: true }); } else toast('THE BAG FILLS WHILE YOU FIGHT', '#DCE6FF', 1000); return; }
    if (inR(U.dock)) { S.dockT = S.time; S.dockMsg = x < G.W / 3 ? 'HOME OPENS AT SEA 2' : 'BEAT THE BOSS TO OPEN THIS'; return; }
    if (inR(U.coins) || inR(U.level) || inR(U.goal) || inR(U.hp) || inR(U.plate)) { toast(inR(U.coins) ? 'COINS: SPEND THEM ON UPGRADES' : inR(U.level) ? 'YOUR CAPTAIN' : inR(U.hp) ? 'HP: HE CANNOT FALL' : 'BOSS EVERY 5 WAVES', '#DCE6FF', 1000); return; }
    // a tap in the fight: the captain throws an extra cut at the nearest enemy
    var wx = x / G.k, best = null, bd = 1e9; S.foes.forEach(function (f) { if (f.dead || S.time < f.enterAt) return; var d = Math.abs(G.HX + f.x - 6 - wx); if (d < bd) { bd = d; best = f; } });
    if (best && !S.clip) { hurtFoe(best, 6, { kb: 1 }); star(G.HX + best.x - 6, G.GY + best.y - (best.small ? 14 : 30), '#FFF4D8', 5); }
    else burst(wx, y / G.k, ['#FFF4D8', '#FFD23C'], 6);
  });
  window.addEventListener('keydown', function (e) { if (e.key === 'h' || e.key === 'H') { FIGHT.devHidden = !FIGHT.devHidden; document.getElementById('dev').style.display = FIGHT.devHidden ? 'none' : 'flex'; layout(); }
    if (e.key >= '1' && e.key <= '4') FIGHT.tap(+e.key - 1); if (e.key === 'a') FIGHT.auto(!S.autoOn); });

  /* ================================================================ DEV strip: one row of tiny buttons at the very top edge (H hides it) */
  var AXES = { wave: ['together', 'drip', 'horde', 'mixed'], size: [22, 27, 32], crew: ['none', 'rail', 'line'], boss: ['alone', 'adds'], pace: ['calm', 'tense'], frame: ['bare', 'full', 'theirs'] };
  function devStrip() {
    var d = document.getElementById('dev'); if (!d) return; d.innerHTML = ''; if (C.dev === false || FIGHT.devHidden) { d.style.display = 'none'; return; } d.style.display = 'flex';
    function b(label, cls, fn) { var e = document.createElement('button'); e.textContent = label; if (cls) e.className = cls; e.onclick = function (ev) { ev.stopPropagation(); fn(); }; d.appendChild(e); }
    Object.keys(window.FIGHT_PRESETS).forEach(function (p) { b(p, C.preset === p ? 'on' : '', function () { FIGHT.preset(p); }); });
    Object.keys(AXES).forEach(function (k) { b(k + ':' + C[k], 'k', function () { var L = AXES[k], i = (L.indexOf(C[k]) + 1) % L.length; FIGHT.set(k, L[i]); }); });
    ['fever', 'chain', 'loot', 'sink', 'cinema'].forEach(function (x) { b(x, C.extras[x] ? 'on' : '', function () { var e = {}; e[x] = !C.extras[x]; FIGHT.set('extras', e); }); });
    b('hp x' + C.hpMul, '', function () { FIGHT.set('hpMul', C.hpMul >= 2 ? 0.5 : C.hpMul + 0.5); }); b('dmg x' + C.dmgMul, '', function () { FIGHT.set('dmgMul', C.dmgMul >= 2 ? 0.5 : C.dmgMul + 0.5); });
    b('restart', '', function () { start(C); }); b('H hides', '', function () { FIGHT.devHidden = true; d.style.display = 'none'; layout(); });
  }

  /* ================================================================ API */
  FIGHT.errors = [];
  FIGHT.start = function (cfg) { var c = mergeCfg(window.FIGHT_DEFAULT, cfg || {}); c.preset = (cfg && cfg.preset) || 'custom'; start(c); return FIGHT; };
  FIGHT.preset = function (name) { var c = mergeCfg(window.FIGHT_DEFAULT, window.FIGHT_PRESETS[name] || {}); c.preset = name; c.dev = C.dev; start(c); };
  FIGHT.set = function (k, v) { if (k === 'extras') { for (var x in v) C.extras[x] = v[x]; } else C[k] = v; if (k === 'pace' || k === 'hpMul' || k === 'dmgMul') { knobs(); } if (k === 'crew') makeMates(); layout(); devStrip(); return C; };
  FIGHT.config = function () { return clone(C); };
  FIGHT.log = function () { return LOG.slice(); };
  FIGHT.tap = function (i) { var c = S.cards[i]; if (!c) return; if (c.v < 1) { c.wig = S.time; c.v = Math.min(1, c.v + 0.04); return; } if (S.clip || !S.lanes) { if (S.queue.indexOf(i) < 0) S.queue.push(i); return; } if (!fire(i, 'tap')) { if (S.queue.indexOf(i) < 0) S.queue.push(i); } };
  FIGHT.auto = function (b) { S.autoOn = !!b; return S.autoOn; };
  FIGHT.hold = function (b) { FIGHT.held = !!b; acc = 0; return FIGHT.held; };
  FIGHT.step = function (ms) { var n = Math.max(1, Math.round(ms / STEP)); for (var i = 0; i < n; i++) tick(STEP); render(); return S.time / 1000; };
  FIGHT.speed = function (n) { S.speed = n; return n; };
  FIGHT.state = function () { return { time: S.time / 1000, wave: S.wave, sea: S.sea, hp: S.hero.hp, max: S.hero.max, foes: S.foes.filter(function (f) { return !f.dead; }).length, boss: S.boss ? { hp: S.boss.hp, max: S.boss.max, state: S.boss.state } : null, clip: S.clip ? S.clip.plan.src : null,
    cards: S.cards.map(function (c) { return { name: c.d.name, v: +c.v.toFixed(2), fired: c.fired }; }), coins: S.coins, k: G.k, heroPct: G.heroPct, cover: G.UI.cover, lanes: S.lanes, bossLow: S.inBoss ? S.bossLow : null, lowWave: S.lowWave, waveLows: S.waveLows || [], bossLows: S.bossLows || [], stats: S.stats, errors: FIGHT.errors.slice(), auto: S.autoOn, preset: C.preset, config: C }; };
  window.FIGHT_BOOT = function () { if (window.PEOPLE) window.PEOPLE.ready(function () { boot(); }); };
  window.FIGHT_BOOT();
})();
