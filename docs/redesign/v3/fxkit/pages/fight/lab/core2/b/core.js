/* FIGHT CORE, variant B "CLOSE DECK" (brief 061 + 062 event log + owner entry 93 addendum).
   The captain is the star: the camera sits close (hero 30 % of the screen height by default), two crew stand small at the rail behind him
   and throw now and then, and the camera breathes: it pulls out smoothly for the boss and for wide skills, and pushes back in after.
   How it works: the dojo engine renders ONE clip at a time into a hidden 1280 x 720 canvas (256 x 144 art px). Ordinary fighting is a stream
   of short clips this file builds on the fly ("segments": a few swings, an enemy wind-up and strike); a card plays a judged swarm clip
   with the live enemies put into it. The boss is the m2 lane's own renderer (320 x 180 art px). This file then draws that frame through a
   camera onto the visible canvas; the world outside the clip frame is continued by repeating each row's edge colour (only where the
   three outermost art pixels agree, so passing figures do not smear). HUD, coins, HP bars and our own numbers are drawn on top in screen space.
   window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log(), hold(b), step(ms) }. */
(function () {
  'use strict';
  var E = window.DJ;
  /* ------------------------------------------------------------ knobs (every number in one place) */
  var KN = {
    sizes: [0.24, 0.30, 0.36],          // hero height / screen height at rest, keys 1 2 3
    wideMul: 0.74,                      // pull-out = rest size x this
    camRate: 2.6,                       // camera ease per second
    heroArt: 58,                        // hero height in art px (PEOPLE 'stage')
    feetY: 0.82, feetYPhone: 0.79, heroX: 0.27, heroXPhone: 0.25,
    autoDelay: 1500,                    // a full card fires itself after this (AUTO)
    hpHero: 1000, regenWave: 160, secondWind: 0.15,
    foeHp: { fodder: 40, normal: 100, elite: 200 },
    basicDmg: [26, 36], swingGap: 390, swingsPerSeg: 3,
    enemyHit: [50, 80], enemyEvery: 2,  // an enemy strike every n segments
    cardDmgFront: 70, cardDmgOther: 55,
    crewEvery: 2600, crewDmg: 12,
    coin: 5, coinsBasic: 3, coinsSkill: 4, coinsFinisher: 12, coinsBoss: 26,
    bossEvery: 5, bossHurt: 380, bossStrike: 0.12,
    firstLowAt: 0
  };
  var SLOT_X = [136, 182, 228], SHOWN = 3;   /* at most three enemies stand in front of him, a body width apart; the rest wait off screen */
  var SK = {
    keel: { key: 's1/keelF', word: 'KEEL', still: 1, rar: 'legendary', wide: false },
    smoke: { key: 's2/smokefan_f', word: 'SMOKE', still: 7, rar: 'epic', wide: false },
    light: { key: 's3/lighthouseF', word: 'BEACON', still: 22, rar: 'legendary', wide: false },
    skyfire: { key: 's2/skyfire_f', word: 'SKYFIRE', still: 8, rar: 'mythical', wide: true },
    moon: { key: 's1/moonwellF', word: 'MOONWELL', still: 2, rar: 'mythical', wide: true },
    lantern: { key: 's1/lanternF', word: 'SNUFF', still: 0, rar: 'legendary', wide: false }
  };
  var RCOL = { common: '#8E9CBC', rare: '#3E8BFF', epic: '#A64DFF', legendary: '#FF9A1F', mythical: '#FF2E63' };
  var CARDS = [
    { slot: 'WEAPON', sk: 'keel', time: 10, charge: 0.30 },
    { slot: 'STYLE', sk: 'smoke', time: 9, charge: 0.73 },     // full at about 2.5 s: the first card of the first 5 seconds
    { slot: 'FRUIT', sk: 'light', time: 12, charge: 0.22 },
    { slot: 'ULTIMATE', sk: 'skyfire', time: 20, charge: 0.05 }
  ];
  var REWARDS = [{ clip: 'm6/sky_tear', sk: 'moon', card: 2 }, { clip: 'm6/sky_tear', sk: 'lantern', card: 0 }];
  var BOSSES = ['hourglass', 'hoard', 'beacon'];
  var FOE_IDS = { fodder: ['m1_powder', 'm1_tin', 'm1_puffer', 'm1_flounder'], normal: ['m1_brawler', 'm1_kelp', 'm1_grunt', 'm1_swinger', 'm1_diver', 'm1_eel', 'm1_dancer'], elite: ['m1_quarter', 'm1_captain'] };
  var CREW = [{ id: 'wren', x: 40 }, { id: 'sorrel', x: 62 }];

  /* ------------------------------------------------------------ state */
  var cv, ctx, W = 1280, H = 720, PHONE = false, hs = 1, VW = 1280, VH = 720;
  var B2 = document.createElement('canvas'); B2.width = 1280; B2.height = 720; var B2x = B2.getContext('2d');
  var STILLS = new Image(); STILLS.src = '../../../../lab/swarmbest/stills.png';
  var LOG = [], ERR = [], held = false, lastNow = 0, segN = 0, rnd = mulberry(7);
  var G = null, FPS = { n: 0, t0: 0, v: 0, all: [] };
  function fresh() {
    return { t: 0, mode: 'fight', wave: 1, sea: 1, coins: 0, coinsShown: 0, coinBump: 0, kills: 0, live: [], seg: null, queue: [], auto: true, speed: 1,
      sizeIdx: 1, camP: KN.sizes[1], wide: false, hp: KN.hpHero, hpShown: KN.hpHero, hurtT: -9999, swT: -9999, coinsFly: [], nums: [], sparks: [],
      boss: null, bt: 0, bossDone: false, land: null, nRewards: 0, flash: null, crewT: 1200, crewI: 0, throwFx: [], segCount: 0, handT: -1,
      lastTapT: -99999, tint: 0, cards: CARDS.map(function (c) { return { slot: c.slot, sk: c.sk, time: c.time, charge: c.charge, fullT: c.charge >= 1 ? 0 : -1, fires: 0, wig: -9999, newT: -9999, queued: false }; }),
      sizesUsed: {}, finishers: 0, secondWinds: 0 };
  }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ri(a, b) { return Math.round(a + rnd() * (b - a)); }
  function lg(e, v) { LOG.push({ t: Math.round(G.t) / 1000, e: e, v: v === undefined ? null : v }); }
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });

  /* ------------------------------------------------------------ enemies */
  function newFoe(kind) { var ids = FOE_IDS[kind], id = ids[Math.floor(rnd() * ids.length)]; return { id: id, h: E.foeH(id), kind: kind, hp: KN.foeHp[kind], max: KN.foeHp[kind], fresh: true, x: 300, cf: null, dead: false, atkCD: 0 }; }
  function waveFoes(n) { var o = [], w = G.wave; for (var i = 0; i < n; i++) { var k = (i === n - 1 && w % 3 === 0) ? 'elite' : (i % 2 === 1 ? 'fodder' : 'normal'); o.push(newFoe(k)); } return o; }
  function firstAlive() { for (var i = 0; i < G.live.length; i++) if (!G.live[i].dead) return i; return -1; }
  function isLow(f) { return f.hp > 0 && f.hp <= KN.cardDmgFront; }

  /* ------------------------------------------------------------ segments (clips built on the fly) */
  function defClip(build) { var name = 'q' + (segN++); E.def('cb', name, build); return 'cb/' + name; }
  function startClip(key, seg) {
    E.S.list = [key]; E.S.idx = 0; E.S.paused = true; E.setClip(key); E.S.t = 0;
    seg.key = key; seg.clip = E.S.clip; seg.tPrev = -1; G.seg = seg;
  }
  /* basic: the front enemy takes swings; maybe it winds up and strikes back. Kills are decided here, applied when their time passes. */
  function playBasic(opts) {
    opts = opts || {};
    var seg = { kind: 'basic', ev: [] }, first = !!opts.first;
    var key = defClip(function () {
      var c = new E.Clip('basic', 'B'), live = G.live, gStart = first ? -70 : 160;
      var foes = live.map(function (lf, i) {
        if (i >= SHOWN) { lf.cf = null; return null; }
        var sx = SLOT_X[i], f;
        if (lf.fresh) { f = new E.Foe(lf.h, sx, i * 130, 260); gStart = Math.max(gStart, 300 + i * 40); lf.fresh = false; }
        else { f = new E.Foe(lf.h, sx, -1000, 200); var from = lf.x; if (Math.abs(from - sx) > 1) { gStart = Math.max(gStart, 240); (function (f, from, sx) { f.pose = function (g) { if (g < 0 || g >= 260) return null; return { anim: 'walkin', tick: Math.floor(g / 45) & 3, dx: Math.round((from - sx) * Math.pow(1 - g / 260, 3)) }; }; })(f, from, sx); } }
        lf.cf = f; lf.x = sx; c.foes.push(f); return f;
      });
      if (first) { var gone = new E.Foe(E.foeH('m1_powder'), 150, -1000, 200); c.foes.push(gone); c.hit(gone, -170, { dmg: 0, size: 3, kb: 0, stop: 0, kill: 1, launch: [240, -360, 11], star: 0, sparks: 0 }); gone._pre = true; }
      var fr = live[0], hero = { flinch: null };
      if (fr && !first && fr.atkCD <= 0) {     /* the enemy winds up and strikes FIRST, then the captain answers */
        fr.atkCD = KN.enemyEvery - 1; var w = gStart - 100, st = w + 440, f2 = fr.cf, ed = ri(KN.enemyHit[0], KN.enemyHit[1]) * (fr.kind === 'elite' ? 1.5 : 1);
        f2.pose = (function (old) { return function (q) { if (q >= w && q < st) return { anim: 'windup', tick: Math.min(3, Math.floor((q - w) / 110)), dx: 3, keep: 1 }; if (q >= st && q < st + 220) return { anim: 'attack', tick: Math.min(5, 3 + Math.floor((q - st) / 70)), dx: -16, keep: 1 }; return old ? old(q) : null; }; })(f2.pose);
        seg.ev.push({ g: w, type: 'windup', lf: fr }); seg.ev.push({ g: st, type: 'ehit', lf: fr, dmg: Math.round(ed) });
        c.fx.push({ type: 'star', g0: st, x: E.HX + 4, y: E.GY - 34, L: 10, col: E.COL.red, life: 120 }); c.stop(st, 60); c.shakes.push({ g: st, amp: 3, dur: 200, dir: 'x' });
        hero.flinch = st; gStart = st + 360;
      } else if (fr) fr.atkCD--;
      var swings = [], hp = fr ? fr.hp : 0, g = gStart, k, n = first ? 4 : KN.swingsPerSeg, killed = false;
      for (k = 0; k < n && fr; k++) {
        var b = g - 80, kind = ['a', 'b', 'c'][(G.segCount + k) % 3], dmg = ri(KN.basicDmg[0], KN.basicDmg[1]); swings.push({ b: b, kind: kind });
        hp -= dmg; var kill = hp <= 0, f = fr.cf;
        c.fx.push(kind === 'b' ? { type: 'arc', g0: g - 22, x: E.HX + 20, y: E.GY - 18, r: 18, a0: -2.4, a1: 0.7, th: 5, life: 110, sq: 0.7 } : kind === 'a' ? { type: 'arc', g0: g - 22, x: E.HX + 14, y: E.GY - 34, r: 30, a0: 1.2, a1: -2.2, th: 6, life: 120 } : { type: 'line', g0: g - 16, x0: E.HX + 18, y0: E.GY - 30, x1: f.x + 24, y1: E.GY - 30, w: 3, life: 140 });
        c.hit(f, g, { dmg: dmg, size: kill ? 4 : 3, ncol: kill ? E.COL.gold : E.COL.pale, nshade: kill ? E.COL.orange : E.COL.gold, kb: kill ? 0 : 3, stop: kill ? 70 : 30, shake: kill ? 3 : 1, star: kill ? 12 : 7, sparks: kill ? 9 : 5, kill: kill ? 1 : 0, launch: [230 + k * 20, -420, 11], white: 33, numLife: kill ? 700 : 330, num: [k % 2 ? 7 : -7, 0] });
        seg.ev.push({ g: g, type: 'swing', lf: fr, dmg: dmg, kill: kill });
        g += KN.swingGap; if (kill) { killed = true; break; }
      }
      var end = g - KN.swingGap + 380;
      if (!fr) end = 700;
      c.dur = Math.max(end, 400);
      c.hero = function (q) { if (hero.flinch !== null && q >= hero.flinch && q < hero.flinch + 200) return { anim: 'hit', tick: 1, x: E.HX - 5 }; var s = null; for (var i = swings.length - 1; i >= 0; i--) if (q >= swings[i].b) { s = swings[i]; break; } if (!s) return E.idle(q); return E.swing2(q, s.b, { kind: s.kind, ant: 50, str: 30, lunge: 6 }); };
      c.paint = paint; return c;
    });
    G.segCount++; startClip(key, seg); seg.clip.foes.forEach(function (f) { f._seg = seg; });
  }
  function playIdle(ms, kind) { var seg = { kind: kind || 'idle', ev: [] }; var key = defClip(function () { var c = new E.Clip('idle', 'I'); c.dur = ms; c.paint = paint; return c; }); startClip(key, seg); }

  /* a card skill: the live enemies are put into the clip (front one = the clip's foe). Low front enemy = FINISHER (the clip's own kill);
     otherwise the clip's kill is switched off and the enemy only takes the hit. */
  function playSkill(ci, how) {
    var card = G.cards[ci], sk = SK[card.sk], sp = sk.key.split('/'), c = E.get(sp[0], sp[1]);
    if (!c._b) { c._b = 1; var op = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (op) op.apply(this, arguments); paint(X, g, t, layer, ox, oy); };
      c.foes.forEach(function (f) { f._h0 = f.h; f._d0 = f.death; f._e0 = f.enter; }); }
    var mapped = c.foes.filter(function (f) { return f._d0 && f.h && f._h0.kind === 'enemy' && !f.half; });
    G.live = G.live.filter(function (lf) { return !lf.dead; });
    var front = G.live[0] || null, fin = !!(front && (front.hp <= KN.cardDmgFront));
    c.foes.forEach(function (f) { f.h = f._h0; f.death = f._d0; f.enter = f._e0; });
    var seg = { kind: 'skill', ev: [], card: ci, fin: fin, extras: [], mapped: null, killG: 0 };
    if (mapped.length && front) { var mf = mapped[0]; mf.h = front.h; if (mf.enter > -500) mf.enter = -1000; if (!fin) mf.death = null; seg.mapped = { f: mf, lf: front }; }
    var hitG = 0; c.foes.forEach(function (f) { f.hits.forEach(function (h) { if (h.g > hitG) hitG = h.g; }); });
    if (c.kills.length) hitG = Math.max.apply(null, c.kills);
    seg.killG = hitG;
    G.live.forEach(function (lf, i) { if (i >= SHOWN || (seg.mapped && lf === front)) return; seg.extras.push({ lf: lf, x: SLOT_X[i] + (i === 0 ? 0 : 6), dieT: null }); });
    if (fin) { G.finishers++; lg('special', 'finisher'); }
    lg('card', sk.word);
    card.fires++; card.charge = 0; card.fullT = -1; card.queued = false;
    if (sk.wide && !(how === 'tap' && G.t < 61000)) setWide(true, 'skill');
    startClip(sk.key, seg);
  }

  /* ------------------------------------------------------------ painting inside the clip world (art px): crew at the rail, extras, throws */
  function paint(X, g, t, layer) {
    if (layer === 'back') {
      CREW.forEach(function (m, i) { var h = E.mateH(m.id), at = G.crewI === i && G.t - G.crewLast < 360; E.fig(X, h, { anim: at ? 'attack' : 'idle', tick: at ? Math.min(7, Math.floor((G.t - G.crewLast) / 45)) : Math.floor(G.t / 120 + i * 3) % 8, x: m.x, y: 121, sx: 0.5, sy: 0.5 }); });
      var seg = G.seg; if (seg && seg.kind === 'skill') seg.extras.forEach(function (ex) {
        var lf = ex.lf; if (ex.dieT !== null && t >= ex.dieT) { var s = (t - ex.dieT) / 1000; if (s > 1.4) return; E.fig(X, lf.h, { anim: 'tumble', tick: Math.floor(s * 20) % 4, x: ex.x + 220 * s, y: E.GY - 380 * s + 700 * s * s, rot: 9 * s, flip: true }); }
        else E.fig(X, lf.h, { anim: 'idle', tick: Math.floor(t / 100) % 8, x: ex.x, y: E.GY, flip: true });
      });
    }
    if (layer === 'front') G.throwFx.forEach(function (p) { var u = (G.t - p.t0) / 420; if (u < 0 || u > 1) return; var x = p.x0 + (p.x1 - p.x0) * u, y = p.y0 + (p.y1 - p.y0) * u - 26 * Math.sin(Math.PI * u); X.fillStyle = '#140C1C'; X.fillRect(Math.round(x) - 2, Math.round(y) - 2, 5, 5); X.fillStyle = p.col; X.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); X.fillStyle = '#FFF4D8'; X.fillRect(Math.round(x) - 1, Math.round(y) - 1, 1, 1); });
  }

  /* ------------------------------------------------------------ flow */
  function nextUp() {
    if (G.mode !== 'fight') return;
    G.live = G.live.filter(function (lf) { return !lf.dead; });
    var q = G.queue.shift(); if (q !== undefined) { playSkill(q.i, q.how); return; }
    if (!G.live.length) { nextWave(); return; }
    playBasic();
  }
  function nextWave() {
    G.wave++; lg('wave', G.wave);
    if (G.wave % KN.bossEvery === 0) { lg('boss_in', BOSSES[(G.wave / KN.bossEvery - 1) % BOSSES.length]); setWide(true, 'boss'); playIdle(900, 'bossin'); return; }
    G.hp = Math.min(KN.hpHero, G.hp + KN.regenWave);
    var n = 2 + (G.wave % 3); G.live = waveFoes(n); playBasic();
  }
  function segEnd() {
    var seg = G.seg;
    if (seg.kind === 'bossin') { startBoss(); return; }
    if (seg.kind === 'reward') { startLand(); return; }
    if (seg.kind === 'land') { return; }
    if (seg.kind === 'skill') { var sk = SK[G.cards[seg.card].sk]; if (sk.wide && G.wide === 'skill') setWide(false); if (seg.mapped && !seg.fin) seg.mapped.lf.x = SLOT_X[0] + 8; }
    nextUp();
  }
  function setWide(on, why) { if (on && !G.wide) lg('special', 'pull_out'); G.wide = on ? why : false; }
  function startBoss() {
    var id = BOSSES[(G.wave / KN.bossEvery - 1) % BOSSES.length]; G.boss = M2.get(id);
    if (!G.boss._b) { G.boss._b = 1; var sc0 = G.boss.scene; G.boss.scene = function (t) { var o = sc0 ? (sc0.call(this, t) || {}) : {}; o.noHud = true; return o; }; }   /* our boss bar under the plate replaces the lane's own */ G.bt = 0; G.mode = 'boss'; G.bossDone = false; G.bossHurt = false; G.flash = { t0: G.t, col: '#FFF4D8', dur: 220 };
  }
  function startReward() { G.mode = 'reward'; var r = REWARDS[G.nRewards % REWARDS.length], sp = r.clip.split('/'), c = E.get(sp[0], sp[1]);
    if (!c._b) { c._b = 1; var op = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (op) op.apply(this, arguments); paint(X, g, t, layer, ox, oy); }; c.foes.forEach(function (f) { f._h0 = f.h; f._d0 = f.death; f._e0 = f.enter; }); }
    startClip(r.clip, { kind: 'reward', ev: [] }); }
  function startLand() { var r = REWARDS[G.nRewards % REWARDS.length]; G.nRewards++; G.mode = 'land'; G.land = { t0: G.t, r: r }; lg('reward', SK[r.sk].word); lg('special', 'new_skill'); playIdle(1600, 'land'); }
  function endLand() { var r = G.land.r, cd = G.cards[r.card]; cd.sk = r.sk; cd.charge = 1; cd.fullT = G.t; cd.newT = G.t; G.land = null; G.sea++; lg('special', 'sea_' + G.sea); setWide(false); G.mode = 'fight'; G.flash = { t0: G.t, col: RCOL[SK[r.sk].rar], dur: 260 }; nextWave(); }

  /* ------------------------------------------------------------ cards */
  function request(i, how) {
    var cd = G.cards[i]; if (!cd) return 'none';
    if (how === 'tap') G.lastTapT = G.t;
    if (cd.charge < 1) { cd.wig = G.t; return 'charging'; }
    if (G.mode === 'boss') { bossStrike(i); return 'strike'; }
    if (G.mode === 'fight' && G.seg && (G.seg.kind === 'basic' || G.seg.kind === 'idle') && !G.queue.length) { flushSeg(); playSkill(i, how); return 'fired'; }
    if (!cd.queued) { cd.queued = true; G.queue.push({ i: i, how: how }); } return 'queued';
  }
  function flushSeg() {   /* a basic segment is cut short: what has not happened yet does not happen */
    var seg = G.seg; if (!seg || seg.kind !== 'basic') return;
    seg.clip.foes.forEach(function (f) { if (f.death && seg.clip.realOf(f.death.g) > E.S.t) f.death = null; });
  }
  function bossStrike(i) {
    var cd = G.cards[i], sk = SK[cd.sk]; cd.fires++; cd.charge = 0; cd.fullT = -1; lg('card', sk.word); lg('hit', 'boss');
    G.flash = { t0: G.t, col: RCOL[sk.rar], dur: 200 }; G.strikeT = G.t; G.strikeCol = RCOL[sk.rar];
    var p = proj(250, 90); addNum(p.x, p.y, String(ri(3800, 5200)), '#FFD23C', 74); G.bossBonus = (G.bossBonus || 0) + KN.bossStrike;
  }

  /* ------------------------------------------------------------ the tick */
  function step(dt) {
    G.t += dt;
    var charging = G.mode === 'boss' || (G.mode === 'fight' && G.seg && G.seg.kind !== 'skill');
    G.cards.forEach(function (cd, i) {
      if (cd.charge < 1 && charging) { cd.charge = Math.min(1, cd.charge + dt / 1000 / cd.time); if (cd.charge >= 1) { cd.fullT = G.t; if (G.handT < 0) G.handT = G.t; } }
      if (G.auto && cd.charge >= 1 && !cd.queued && G.t - cd.fullT >= KN.autoDelay) request(i, 'auto');
    });
    if (G.mode === 'boss') stepBoss(dt);
    else if (G.seg) stepClip(dt);
    if (G.mode === 'land' && G.land && G.t - G.land.t0 >= 1500) endLand();
    // crew throws
    if (G.mode === 'fight' && G.seg && G.seg.kind === 'basic' && G.live.length) { G.crewT -= dt; if (G.crewT <= 0) { G.crewT = KN.crewEvery; G.crewI = (G.crewI + 1) % CREW.length; G.crewLast = G.t; var m = CREW[G.crewI], fr = G.live[0];
      G.throwFx.push({ t0: G.t + 120, x0: m.x + 4, y0: 104, x1: SLOT_X[0] - 6, y1: 96, col: G.crewI ? '#3FBF5F' : '#FFB03C', lf: fr, done: false }); } }
    G.throwFx.forEach(function (p) { if (!p.done && G.t - p.t0 >= 420) { p.done = true; if (!p.lf.dead && p.lf.hp > 1) { var d = Math.min(KN.crewDmg, p.lf.hp - 1); p.lf.hp -= d; var q = proj(SLOT_X[0] - 14, 104); addNum(q.x, q.y, String(KN.crewDmg), '#B8F07C', 30); addSpark(q.x, q.y, '#B8F07C'); lg('hit', 'crew'); } } });
    G.throwFx = G.throwFx.filter(function (p) { return G.t - p.t0 < 700; });
    // camera
    var rest = KN.sizes[G.sizeIdx], tgt = G.wide || G.mode === 'boss' ? rest * KN.wideMul : rest;
    G.camP += (tgt - G.camP) * Math.min(1, dt / 1000 * KN.camRate);
    G.hpShown += (G.hp - G.hpShown) * Math.min(1, dt / 160);
    G.coinsFly.forEach(function (cn) { var a = G.t - cn.t0; if (!cn.home && a >= cn.burst + cn.fly) { cn.home = true; G.coinsShown += KN.coin; G.coinBump = G.t; } });
    G.coinsFly = G.coinsFly.filter(function (cn) { return !cn.home; });
    G.nums = G.nums.filter(function (n) { return G.t - n.t0 < 900; }); G.sparks = G.sparks.filter(function (s) { return G.t - s.t0 < 260; });
  }
  function stepClip(dt) {
    var seg = G.seg, c = seg.clip, t0 = E.S.t, t1 = t0 + dt; E.S.t = t1;
    // events of our own (swings, wind-ups, strikes)
    seg.ev.forEach(function (ev) { if (ev.done) return; var r = c.realOf(ev.g); if (r > t1) return; ev.done = true;
      if (ev.type === 'swing') { if (ev.lf.dead) return; ev.lf.hp = Math.max(0, ev.lf.hp - ev.dmg); lg('hit', ev.dmg); if (ev.kill || ev.lf.hp <= 0) killFoe(ev.lf, ev.lf.cf, c, KN.coinsBasic); }
      else if (ev.type === 'windup') { ev.lf.warnT = G.t; }
      else if (ev.type === 'ehit') { if (!ev.lf.dead) hurt(ev.dmg); }
    });
    // kills inside card clips: the mapped enemy (finisher) and the extras at the kill moment
    if (seg.kind === 'skill') {
      var kr = c.realOf(seg.killG);
      if (!seg.hitDone && kr <= t1) { seg.hitDone = true;
        if (seg.mapped) { var lf = seg.mapped.lf; if (seg.fin) { lf.hp = 0; killFoe(lf, seg.mapped.f, c, KN.coinsFinisher); } else { lf.hp = Math.max(1, lf.hp - KN.cardDmgFront); } }
        seg.extras.forEach(function (ex) { ex.lf.hp -= KN.cardDmgOther; if (ex.lf.hp <= 0) { ex.dieT = kr; var p = proj(ex.x - 6, E.GY - 30); killAt(ex.lf, p, KN.coinsSkill); } else { var q = proj(ex.x - 6, E.GY - 70); addNum(q.x, q.y, String(KN.cardDmgOther), '#FFF4D8', 40); } });
        if (!seg.mapped && !seg.extras.length) { /* nothing live: the clip's own enemy counts */ c.foes.forEach(function (f) { if (f.death) { G.kills++; lg('kill', 'clip'); coinsFrom(proj(f.posAt(f.death.g).x - 6, E.GY - 30), KN.coinsSkill); } }); }
      }
    }
    if (seg.kind === 'reward' && !seg.paid) { var kk = c.kills.length ? c.realOf(c.kills[0]) : 0; if (kk <= t1) { seg.paid = true; coinsFrom({ x: W * 0.62, y: H * 0.4 }, 16); } }
    if (t1 >= c.realDur()) segEnd();
  }
  function killFoe(lf, f, c, nCoins) { var p = f ? f.posAt(f.death ? f.death.g : 0) : { x: SLOT_X[0], y: E.GY }; killAt(lf, proj(p.x - 6, E.GY - 30), nCoins); }
  function killAt(lf, p, nCoins) { if (lf.dead) return; lf.dead = true; lf.hp = 0; G.kills++; lg('kill', lf.id); coinsFrom(p, nCoins); }
  function coinsFrom(p, n) { for (var i = 0; i < n; i++) { G.coins += KN.coin; G.coinsFly.push({ t0: G.t, x: p.x, y: p.y, vx: (-60 + rnd() * 220) * sc(), vy: (-260 - rnd() * 220) * sc(), burst: 220 + rnd() * 80, fly: 380 + i * 30, home: false }); } }
  function hurt(d) {
    G.hp -= d; G.hurtT = G.t; lg('hurt', d); var p = proj(E.HX - 4, E.GY - 66, 'hero'); addNum(p.x, p.y, '-' + d, '#FF5A4A', 46);
    if (G.hp <= KN.hpHero * KN.secondWind) { G.hp = KN.hpHero; G.swT = G.t; G.secondWinds++; lg('special', 'second_wind'); G.flash = { t0: G.t, col: '#9FE8FF', dur: 300 }; }
  }
  function stepBoss(dt) {
    var B = G.boss; G.bt += dt;
    if (!G.bossHurt && G.bt >= B.keys.trick) { G.bossHurt = true; hurt(KN.bossHurt); G.flash = { t0: G.t, col: '#E8402C', dur: 160 }; }
    if (!G.bossDone && G.bt >= B.keys.brk) { G.bossDone = true; lg('boss_dead', B.name); G.kills++; lg('kill', B.id); coinsFrom(proj(250, 100), KN.coinsBoss); }
    if (G.bt >= B.dur) { G.bossBonus = 0; startReward(); }
  }

  /* ------------------------------------------------------------ camera + drawing */
  var CAM = { s: 1, x0: 0, y0: 0 };
  function sc() { return H / 720; }
  function proj(ax, ay) { return { x: (ax - CAM.x0) * CAM.s, y: (ay - CAM.y0) * CAM.s }; }
  var rowR = [], rowL = [], topC = null, botC = null, pr = [], pl = [], hr = [], hl = [];   /* a colour must hold 4 frames: a figure flying past the edge does not smear */
  function sample(src, Ks, AW, AH) {
    var g = src.getContext('2d'), R = g.getImageData((AW - 3) * Ks, 0, 3 * Ks, AH * Ks).data, L = g.getImageData(0, 0, 3 * Ks, AH * Ks).data, w = 3 * Ks, h2 = Ks >> 1;
    function col(D, x, y) { var o = ((y * Ks + h2) * w + x * Ks + h2) * 4; return (D[o] << 16) | (D[o + 1] << 8) | D[o + 2]; }
    function ok(v) { return ((v >> 16) & 255) + ((v >> 8) & 255) + (v & 255) > 40; }   /* black = a flash or a letterbox: keep the last good colour */
    /* a candidate row colour must be the same in the three edge pixels, not black, and shared by a neighbouring row (bands are thick; a sword or a spark is 1-2 px) */
    var cr = [], cl = [], y;
    for (y = 0; y < AH; y++) { var a = col(R, 2, y), b = col(R, 1, y), c = col(R, 0, y); cr[y] = a === b && b === c && ok(a) ? a : -1; a = col(L, 0, y); b = col(L, 1, y); c = col(L, 2, y); cl[y] = a === b && b === c && ok(a) ? a : -1; }
    for (y = 0; y < AH; y++) {
      hr[y] = cr[y] >= 0 && cr[y] === pr[y] ? (hr[y] || 0) + 1 : 0; pr[y] = cr[y]; hl[y] = cl[y] >= 0 && cl[y] === pl[y] ? (hl[y] || 0) + 1 : 0; pl[y] = cl[y];
      if (rowR[y] === undefined || (hr[y] >= 4 && cr[y] >= 0 && (cr[y] === cr[y - 1] || cr[y] === cr[y + 1]) && (cr[y] === cr[y - 2] || cr[y] === cr[y + 2] || cr[y] === cr[y - 1] && cr[y] === cr[y + 1]))) rowR[y] = cr[y] >= 0 ? cr[y] : col(R, 2, y);
      if (rowL[y] === undefined || (hl[y] >= 4 && cl[y] >= 0 && (cl[y] === cl[y - 1] || cl[y] === cl[y + 1]) && (cl[y] === cl[y - 2] || cl[y] === cl[y + 2] || cl[y] === cl[y - 1] && cl[y] === cl[y + 1]))) rowL[y] = cl[y] >= 0 ? cl[y] : col(L, 0, y); }
    for (y = AH - 3; y < AH; y++) { rowR[y] = rowR[AH - 4]; rowL[y] = rowL[AH - 4]; }
    topC = rowR[1]; botC = rowR[AH - 1];
  }
  function hex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
  function drawWorld(src, Ks, AW, AH, ax, ay) {
    var s = H * G.camP / KN.heroArt, hx = W * (PHONE ? KN.heroXPhone : KN.heroX), fy = H * (PHONE ? KN.feetYPhone : KN.feetY);
    CAM.s = s; CAM.x0 = ax - hx / s; CAM.y0 = ay - fy / s;
    var dx = -CAM.x0 * s, dy = -CAM.y0 * s, dw = AW * s, dh = AH * s;
    sample(src, Ks, AW, AH);
    ctx.fillStyle = hex(topC); ctx.fillRect(0, 0, W, Math.ceil(dy) + 1);
    ctx.fillStyle = hex(botC); ctx.fillRect(0, Math.floor(dy + dh) - 1, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (var k = 1; k < 12; k++) { var ly = Math.round(dy + dh + k * 7 * s); if (ly > H) break; ctx.fillRect(0, ly, W, Math.max(1, Math.round(s * 0.6))); }
    for (var y = 0; y < AH; y++) { var y0 = Math.floor(dy + y * s), y1 = Math.floor(dy + (y + 1) * s) + 1;
      if (dx + dw < W) { ctx.fillStyle = hex(rowR[y]); ctx.fillRect(Math.floor(dx + dw) - 1, y0, W, y1 - y0); }
      if (dx > 0) { ctx.fillStyle = hex(rowL[y]); ctx.fillRect(0, y0, Math.ceil(dx) + 1, y1 - y0); } }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(src, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  }
  function render() {
    var lab = document.getElementById('lab');
    if (G.mode === 'boss') { try { M2.render(G.boss, Math.min(G.bt, G.boss.dur - 1), B2x); } catch (e) { ERR.push('m2 ' + e); } drawWorld(B2, 4, 320, 180, M2.HX, M2.GY); }
    else { E.draw(); drawWorld(lab, 5, 256, 144, E.HX, E.GY); }
    if (G.sea > 1) { ctx.fillStyle = G.sea % 2 === 0 ? 'rgba(40,70,150,0.16)' : 'rgba(150,40,90,0.14)'; ctx.fillRect(0, 0, W, H); }
    if (G.flash) { var a = (G.t - G.flash.t0) / G.flash.dur; if (a < 1) { ctx.globalAlpha = 0.55 * (1 - a); ctx.fillStyle = G.flash.col; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } }
    if (G.t - G.hurtT < 260) { ctx.fillStyle = 'rgba(232,64,44,' + (0.28 * (1 - (G.t - G.hurtT) / 260)).toFixed(2) + ')'; ctx.fillRect(0, 0, W, 10 * hs); ctx.fillRect(0, H - 10 * hs, W, 10 * hs); ctx.fillRect(0, 0, 10 * hs, H); ctx.fillRect(W - 10 * hs, 0, 10 * hs, H); }
    hud();
  }

  /* ------------------------------------------------------------ HUD (virtual units, 1 u = hs px) */
  function font(px) { return Math.round(px * hs) + "px 'Jersey 25', monospace"; }
  function txt(s, x, y, px, col, align, stroke) { ctx.font = font(px); ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, px * hs / 6); ctx.strokeStyle = stroke || '#140C1C'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
  function plate(x, y, w, h, fill, rim) { ctx.fillStyle = '#140C1C'; ctx.fillRect(x - 3 * hs, y - 3 * hs, w + 6 * hs, h + 6 * hs); ctx.fillStyle = rim || '#C98A1C'; ctx.fillRect(x - 1 * hs, y - 1 * hs, w + 2 * hs, h + 2 * hs); ctx.fillStyle = fill || '#1B2350'; ctx.fillRect(x + 2 * hs, y + 2 * hs, w - 4 * hs, h - 4 * hs); }
  function U(v) { return v * hs; }
  var BTN = {};
  function bar(x, y, w, h, f, col, back) { ctx.fillStyle = '#140C1C'; ctx.fillRect(x - U(2), y - U(2), w + U(4), h + U(4)); ctx.fillStyle = back || '#3A1E2C'; ctx.fillRect(x, y, w, h); ctx.fillStyle = col; ctx.fillRect(x, y, Math.round(w * Math.max(0, Math.min(1, f))), h); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, Math.round(w * Math.max(0, Math.min(1, f))), Math.max(1, Math.round(h * 0.3))); }
  function hud() {
    var cx = W / 2, top = U(10);
    // world-attached: enemy HP bars, FINISH, wind-up "!", hero bar over head
    if (G.mode === 'fight' && G.seg) {
      var c = G.seg.clip, g = c.warp(E.S.t);
      G.live.forEach(function (lf, i) { if (lf.dead) return; var ax, ay;
        if (G.seg.kind === 'basic' && lf.cf) { if (!lf.cf.visible(g)) return; var pp = lf.cf.posAt(g), pd = lf.cf.pose ? lf.cf.pose(g) : null; ax = pp.x - 6 + (pd && pd.dx ? pd.dx : 0); ay = pp.y - 60; }
        else if (G.seg.kind === 'skill') { var ex = G.seg.extras.filter(function (e) { return e.lf === lf; })[0]; if (ex) { if (ex.dieT !== null && E.S.t >= ex.dieT) return; ax = ex.x - 6; ay = E.GY - 60; } else if (G.seg.mapped && G.seg.mapped.lf === lf) { var mp = G.seg.mapped.f.posAt(g); if (G.seg.fin && G.seg.hitDone) return; ax = mp.x - 6; ay = mp.y - 60; } else return; }
        else return;
        ay -= (i % 2) * 7; var p = proj(ax, ay), bw = U(lf.kind === 'elite' ? 84 : 64), low = isLow(lf), fl = low && i === firstAlive() && Math.floor(G.t / 160) % 2;
        bar(p.x - bw / 2, p.y, bw, U(9), lf.hp / lf.max, fl ? '#FFFFFF' : (lf.kind === 'elite' ? '#C9A0FF' : '#E8402C'));
        if (low && i === firstAlive()) txt('FINISH', p.x + bw / 2 + U(8), p.y + U(4), 24, Math.floor(G.t / 160) % 2 ? '#FFD23C' : '#FFF4D8', 'left');
        if (lf.warnT !== undefined && G.t - lf.warnT < 420) txt('!', p.x + bw / 2 + U(12), p.y - U(6), 44, '#FF5A4A');
      });
    }
    if (G.mode !== 'land') {   // hero bar over his head
      var hp = G.mode === 'boss' ? proj(M2.HX - 2, M2.GY - 54) : proj(E.HX - 4, E.GY - 54), hw = U(80);
      bar(hp.x - hw / 2, hp.y, hw, U(10), G.hpShown / KN.hpHero, G.t - G.swT < 900 && Math.floor(G.t / 90) % 2 ? '#9FE8FF' : '#3FBF5F');
      if (G.t - G.swT < 1400) txt('SECOND WIND', hp.x, hp.y - U(22), 30, '#9FE8FF');
    }
    // the plate
    var bossIn = KN.bossEvery - (G.wave % KN.bossEvery), boss = G.mode === 'boss' || (G.seg && G.seg.kind === 'bossin');
    var s1 = 'SEA ' + G.sea + '   WAVE ' + G.wave + '   ', s2 = boss ? 'BOSS!' : 'BOSS IN ' + bossIn;
    ctx.font = font(34); var w1 = ctx.measureText(s1).width, w2 = ctx.measureText(s2).width, pw = w1 + w2 + U(40), ph = U(52);
    plate(cx - pw / 2, top, pw, ph, '#1B2350', boss ? '#E8402C' : '#C98A1C');
    txt(s1, cx - pw / 2 + U(20), top + ph / 2, 34, '#FFF4D8', 'left'); txt(s2, cx - pw / 2 + U(20) + w1, top + ph / 2, 34, boss || bossIn === 1 ? '#FF5A4A' : '#FFD23C', 'left');
    // boss bar under the plate
    if (G.mode === 'boss') { var B = G.boss, f = G.bossDone ? 0 : Math.max(0.05, B.hp ? B.hp(G.bt) - (G.bossBonus || 0) : 1), bw2 = Math.min(U(560), W * 0.6); txt(B.name, cx, top + ph + U(24), 28, '#FFB0A0'); bar(cx - bw2 / 2, top + ph + U(40), bw2, U(14), f, '#E8402C'); }
    // AUTO / MANUAL + speed, right of the plate
    var bx = cx + pw / 2 + U(14), bh = U(52), bwA = U(118), bwS = U(60);
    plate(bx, top, bwA, bh, G.auto ? '#2E8A3E' : '#C86A10', G.auto ? '#7CE07C' : '#FFB03C'); txt(G.auto ? 'AUTO' : 'MANUAL', bx + bwA / 2, top + bh / 2, 30, '#FFF4D8'); BTN.auto = [bx, top, bwA, bh];
    plate(bx + bwA + U(10), top, bwS, bh, '#2A6FB0', '#9FE8FF'); txt(G.speed + 'x', bx + bwA + U(10) + bwS / 2, top + bh / 2, 30, '#FFF4D8'); BTN.speed = [bx + bwA + U(10), top, bwS, bh];
    // SIZE, small, top left
    plate(U(12), top, U(84), U(44), '#1B2350', '#5A6A8A'); txt('SIZE', U(12) + U(42), top + U(22), 24, '#C8D4F0'); BTN.size = [U(12), top, U(84), U(44)];
    // coins, top right
    var cn = String(G.coinsShown), bump = G.t - G.coinBump < 110 ? 1.15 : 1; ctx.font = font(44 * bump); var cw = ctx.measureText(cn).width;
    var cxr = W - U(16), cy = top + U(26); txt(cn, cxr, cy, 44 * bump, '#FFD23C', 'right'); coinIcon(cxr - cw - U(24), cy, U(15)); G.counterAt = { x: cxr - cw - U(24), y: cy };
    // cards
    var n = G.cards.length, cw2 = U(132), ch = U(100), gap = U(12), tw = n * cw2 + (n - 1) * gap, x0 = cx - tw / 2, y0 = H - ch - U(8);
    // the captain's large HP bar near the cards
    var hb = Math.min(x0 - U(64), U(300)), hbx = x0 - U(16) - hb, hby = y0 + ch / 2 - U(9); heart(hbx - U(22), hby + U(9), U(3)); bar(hbx, hby, hb, U(18), G.hpShown / KN.hpHero, G.t - G.swT < 900 ? '#9FE8FF' : (G.hpShown < KN.hpHero * 0.35 ? '#E8402C' : '#3FBF5F'), '#1A0E14'); txt(String(Math.max(0, Math.round(G.hpShown))), hbx + hb / 2, hby + U(9), 22, '#FFF4D8');
    BTN.cards = [];
    G.cards.forEach(function (cd, i) {
      var sk = SK[cd.sk], x = x0 + i * (cw2 + gap), y = y0, full = cd.charge >= 1, wig = G.t - cd.wig < 220 ? Math.round(Math.sin((G.t - cd.wig) / 18) * U(4)) : 0, pulse = full ? Math.floor(G.t / 180) % 2 : 0;
      x += wig; BTN.cards.push([x, y, cw2, ch]);
      plate(x, y, cw2, ch, '#141A3A', full ? (pulse ? '#FFF0A8' : '#FFD23C') : RCOL[sk.rar]);
      var px = x + U(5), py = y + U(5), pw2 = cw2 - U(10), ph2 = U(56);
      if (STILLS.complete && STILLS.naturalWidth) { var si = sk.still, sx = (si % 12) * 192, sy = Math.floor(si / 12) * 108; ctx.imageSmoothingEnabled = false; ctx.drawImage(STILLS, sx + 10, sy + 22, 172, 75, px, py, pw2, ph2); }
      if (!full) { ctx.fillStyle = 'rgba(10,8,24,0.28)'; ctx.fillRect(px, py, pw2, ph2); }
      txt(sk.word, x + cw2 / 2, y + U(70), sk.word.length > 7 ? 22 : 26, full ? '#FFD23C' : '#FFF4D8');
      bar(x + U(8), y + ch - U(16), cw2 - U(16), U(8), cd.charge, full ? '#FFD23C' : RCOL[sk.rar], '#2A2440');
      if (full && G.auto && !cd.queued && G.mode !== 'land') { var u = Math.min(1, (G.t - cd.fullT) / KN.autoDelay); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + U(8), y + ch - U(16), Math.round((cw2 - U(16)) * u), U(3)); }
      if (full && !G.auto) { plate(x + cw2 / 2 - U(34), py + U(10), U(68), U(34), '#C86A10', '#FFF0A8'); txt('TAP', x + cw2 / 2, py + U(27), 30, '#FFF4D8'); }
      if (cd.queued) txt('NEXT', x + cw2 / 2, py + U(14), 26, '#9FE8FF');
      if (G.t - cd.newT < 4000) { plate(x + cw2 - U(52), y - U(16), U(56), U(28), '#FF2E63', '#FFB0C8'); txt('NEW', x + cw2 - U(24), y - U(2), 24, '#FFF4D8'); }
    });
    // hand: points at the first full card for 2.5 s (rule 23)
    if (G.handT >= 0 && G.t - G.handT < 2500) { var fi = G.cards.findIndex(function (cd) { return cd.charge >= 1; }); if (fi >= 0) { var b = BTN.cards[fi]; hand(b[0] + b[2] * 0.62, b[1] - U(8) - Math.abs(Math.sin(G.t / 140)) * U(10)); } }
    // the new skill flying to its card
    if (G.land) { var a = Math.min(1, (G.t - G.land.t0) / 1400), r = G.land.r, tb = BTN.cards[r.card], skn = SK[r.sk], e = a < 0.45 ? 0 : (a - 0.45) / 0.55, ee = e * e, scl = 2.4 - 1.4 * ee;
      var fx = (W / 2) * (1 - ee) + (tb[0] + tb[2] / 2) * ee, fy = (H * 0.42) * (1 - ee) + (tb[1] + tb[3] / 2) * ee, ww = tb[2] * scl, hh = tb[3] * scl;
      if (a < 0.45) { ctx.fillStyle = RCOL[skn.rar]; for (var k = 0; k < 12; k++) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(k / 12 * Math.PI * 2 + G.t / 900); ctx.fillRect(0, -U(6), W * 0.5, U(12)); ctx.restore(); } }
      plate(fx - ww / 2, fy - hh / 2, ww, hh, '#141A3A', RCOL[skn.rar]); if (STILLS.complete) { var sj = skn.still; ctx.drawImage(STILLS, (sj % 12) * 192 + 10, Math.floor(sj / 12) * 108 + 22, 172, 75, fx - ww / 2 + U(5) * scl, fy - hh / 2 + U(5) * scl, ww - U(10) * scl, U(56) * scl); }
      txt(skn.word, fx, fy + hh * 0.2, 26 * scl, '#FFD23C'); if (a < 0.45) txt(skn.rar.toUpperCase(), fx, fy - hh / 2 - U(26) * scl * 0.6, 40, RCOL[skn.rar]); }
    // coins in flight, our numbers, sparks
    var ct = G.counterAt || { x: W - 60, y: 30 };
    G.coinsFly.forEach(function (c2) { var a = G.t - c2.t0, x, y; if (a < c2.burst) { var s = a / 1000; x = c2.x + c2.vx * s; y = c2.y + c2.vy * s + 0.5 * 1500 * sc() * s * s; } else { var s0 = c2.burst / 1000, bx2 = c2.x + c2.vx * s0, by2 = c2.y + c2.vy * s0 + 0.5 * 1500 * sc() * s0 * s0, q = Math.min(1, (a - c2.burst) / c2.fly), qq = q * q; x = bx2 + (ct.x - bx2) * qq; y = by2 + (ct.y - by2) * qq - Math.sin(Math.PI * q) * U(40); } coinIcon(x, y, U(8)); });
    G.nums.forEach(function (nm) { var a = (G.t - nm.t0) / 900, p = a < 0.12 ? 1 + 0.3 * Math.sin(a / 0.12 * Math.PI) : 1; txt(nm.s, nm.x, nm.y - a * U(30), nm.px * p, nm.col); });
    G.sparks.forEach(function (sp) { var a = (G.t - sp.t0) / 260, r = U(10 + 14 * a); ctx.fillStyle = sp.col; ctx.fillRect(sp.x - r, sp.y - U(2), 2 * r, U(4)); ctx.fillRect(sp.x - U(2), sp.y - r, U(4), 2 * r); });
  }
  function coinIcon(x, y, r) { r = Math.max(3, Math.round(r)); ctx.fillStyle = '#140C1C'; ctx.fillRect(Math.round(x - r - 2), Math.round(y - r - 2), 2 * r + 4, 2 * r + 4); ctx.fillStyle = '#C98A1C'; ctx.fillRect(Math.round(x - r), Math.round(y - r), 2 * r, 2 * r); ctx.fillStyle = '#FFD23C'; ctx.fillRect(Math.round(x - r), Math.round(y - r), 2 * r - Math.ceil(r / 3), 2 * r - Math.ceil(r / 3)); ctx.fillStyle = '#FFF4D8'; ctx.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), Math.ceil(r / 3), Math.ceil(r / 3)); }
  function heart(x, y, u) { var P = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']; ctx.fillStyle = '#140C1C'; ctx.fillRect(x - 4.5 * u, y - 4 * u, 9 * u, 8 * u); ctx.fillStyle = '#E8402C'; for (var r = 0; r < 6; r++) for (var q = 0; q < 7; q++) if (P[r][q] === '1') ctx.fillRect(x + (q - 3.5) * u, y + (r - 3) * u, u, u); }
  function hand(x, y) {   /* a pointing hand, finger down, tip at (x, y) */
    var P = ['....##.....', '...#ww#....', '...#ww#....', '...#ww#....', '.#.#ww###..', '#w##ww#ww##', '#ww#ww#ww#w#', '#wwwwwwwwww#', '#wwwwwwwwww#', '.#wwwwwwww#.', '..#wwwwww#..', '...######...'], u = Math.max(3, Math.round(U(6)));
    for (var r = 0; r < P.length; r++) for (var q = 0; q < P[r].length; q++) { var ch = P[r][q]; if (ch === '.') continue; ctx.fillStyle = ch === '#' ? '#140C1C' : '#FFF4D8'; ctx.fillRect(x + (q - 5) * u, y - (r + 1) * u, u, u); } }
  function addNum(x, y, s, col, px) { for (var k = 0; k < 4; k++) { var hit = G.nums.some(function (n) { return G.t - n.t0 < 500 && Math.abs(n.x - x) < U(60) && Math.abs(n.y - y) < U(34); }); if (!hit) break; y -= U(36); } G.nums.push({ x: x, y: y, s: s, col: col, px: px, t0: G.t }); }
  function addSpark(x, y, col) { G.sparks.push({ x: x, y: y, col: col, t0: G.t }); }

  /* ------------------------------------------------------------ input */
  function inside(b, x, y) { return b && x >= b[0] && x < b[0] + b[2] && y >= b[1] && y < b[1] + b[3]; }
  function onDown(ev) {
    var r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * (W / r.width), y = (ev.clientY - r.top) * (H / r.height); G.lastDown = [Math.round(x), Math.round(y), ''];
    var res = 'fight';
    if (BTN.cards) for (var i = 0; i < BTN.cards.length; i++) if (inside(BTN.cards[i], x, y)) { res = 'card' + i + ':' + request(i, 'tap'); break; }
    if (res === 'fight') { if (inside(BTN.auto, x, y)) { api.auto(!G.auto); res = 'auto'; } else if (inside(BTN.speed, x, y)) { api.speed(G.speed === 1 ? 2 : 1); res = 'speed'; } else if (inside(BTN.size, x, y)) { api.size((G.sizeIdx + 1) % 3 + 1); res = 'size'; }
      else { addSpark(x, y, '#FFF4D8'); addNum(x, y - U(20), String(ri(4, 9)), '#FFF4D8', 28); res = 'fight:spark'; } }
    G.lastDown[2] = res; ev.preventDefault();
  }
  function fit() { var w = window.innerWidth, h = window.innerHeight; W = w; H = h; cv.width = w; cv.height = h; cv.style.width = w + 'px'; cv.style.height = h + 'px'; ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false; PHONE = h < 500; hs = Math.min(w / 1280, h / 720); if (PHONE) hs = Math.min(w / 1000, h / 520); VW = w / hs; VH = h / hs; }

  /* ------------------------------------------------------------ loop + robot API */
  function frame(now) {
    var dt = lastNow ? Math.min(50, now - lastNow) : 16; lastNow = now; FPS.n++; if (now - FPS.t0 >= 1000) { FPS.v = Math.round(FPS.n * 1000 / (now - FPS.t0)); FPS.t0 = now; FPS.n = 0; FPS.all.push(FPS.v); }
    if (!held && G) { try { step(dt * G.speed); } catch (e) { ERR.push('step ' + e.stack); console.error(e); } }
    if (!G && ctx) loadingFrame(now);
    if (G) { try { render(); } catch (e) { ERR.push('render ' + e.stack); console.error(e); } }
    requestAnimationFrame(frame);
  }
  function loadingFrame(now) {   /* drawn from the first frame: the deck at dusk and the plate, so the page is never blank while the clips load */
    var p = (E && E.PAL && E.PAL.deck) || {}, b = [[0, p.sky || '#1B2350'], [0.45, p.sky2 || '#26306A'], [0.6, p.sky3 || '#34407A'], [0.66, p.sea || '#1B4E8A'], [0.76, p.rail || '#4A2E1A'], [0.8, p.deck || '#6B4428']];
    b.forEach(function (r, i) { ctx.fillStyle = r[1]; ctx.fillRect(0, Math.floor(H * r[0]), W, H); });
    ctx.fillStyle = p.post || '#4A2E1A'; for (var x = (now / 20) % 80; x < W; x += 80) ctx.fillRect(Math.round(x), Math.floor(H * 0.70), Math.max(4, U(10)), Math.floor(H * 0.06));
    var pw = U(420), ph = U(52); plate(W / 2 - pw / 2, U(10), pw, ph, '#1B2350', '#C98A1C'); txt('SEA 1   WAVE 1', W / 2, U(10) + ph / 2, 34, '#FFF4D8');
  }
  var api = window.CORE2 = { ready: false,
    state: function () { return { t: Math.round(G.t), mode: G.mode, seg: G.seg && G.seg.kind, wave: G.wave, sea: G.sea, coins: G.coins, coinsShown: G.coinsShown, kills: G.kills, hp: G.hp, live: G.live.filter(function (l) { return !l.dead; }).map(function (l) { return l.id + ':' + l.hp; }),
      auto: G.auto, speed: G.speed, size: G.sizeIdx + 1, heroPct: Math.round(G.camP * 1000) / 10, camS: Math.round(CAM.s * 100) / 100, fps: FPS.v, fpsMedian: FPS.all.slice().sort(function (a, b) { return a - b; })[FPS.all.length >> 1] || 0, screenH: H, sizesUsed: Object.keys(G.sizesUsed), finishers: G.finishers, secondWinds: G.secondWinds,
      cards: G.cards.map(function (c) { return { slot: c.slot, word: SK[c.sk].word, charge: Math.round(c.charge * 100) / 100, fires: c.fires, queued: c.queued }; }), lastDown: G.lastDown || null, errors: ERR.concat(PEOPLE.errors || [], M2.errors || []) }; },
    tap: function (i) { return request(i, 'tap'); }, auto: function (b) { G.auto = !!b; return G.auto; }, speed: function (n) { G.speed = n >= 2 ? 2 : 1; return G.speed; },
    snap: function () { G.camP = G.wide || G.mode !== 'fight' ? KN.sizes[G.sizeIdx] * KN.wideMul : KN.sizes[G.sizeIdx]; render(); },
    size: function (n) { G.sizeIdx = Math.max(0, Math.min(2, (n | 0) - 1)); G.sizesUsed[G.sizeIdx + 1] = 1; return G.sizeIdx + 1; },
    log: function () { return LOG.slice(); }, hold: function (b) { held = !!b; }, step: function (ms) { for (var a = 0; a < ms; a += 16) step(Math.min(16, ms - a)); render(); }, cards: function () { return BTN.cards; }, buttons: function () { return BTN; }
  };
  window.addEventListener('resize', function () { if (cv) fit(); });
  window.addEventListener('keydown', function (e) { if (!G) return; if (e.key === '1' || e.key === '2' || e.key === '3') api.size(+e.key); });
  window.addEventListener('DOMContentLoaded', function () {
    cv = document.getElementById('view'); fit(); cv.addEventListener('pointerdown', onDown);
    /* the engine's boot sets up its canvases at once and then warms its sprites in slices; we do not wait for that warm-up: the fight starts
       as soon as the people are loaded, and sprites not yet warmed are drawn on first use */
    var go = function () { window.PEOPLE.ready(function () { E.boot(function () {}); M2.boot(function () {
      if (window.M1CAST) M1CAST.install();
      /* warm the enemy and crew sprites BEHIND the running fight, a few per frame (the fight must be visible at once) */
      var jobs = []; [].concat(FOE_IDS.fodder, FOE_IDS.normal, FOE_IDS.elite).forEach(function (id) { var h = E.foeH(id); ['idle', 'walkin', 'hit', 'tumble', 'windup', 'attack', 'hurt_air'].forEach(function (an) { for (var t = 0; t < 8; t++) jobs.push([h, an, t, true]); }); });
      CREW.forEach(function (m) { var h = E.mateH(m.id); ['idle', 'attack'].forEach(function (an) { for (var t = 0; t < 8; t++) jobs.push([h, an, t, false]); }); });
      (function slice() { var t0 = performance.now(); while (jobs.length && performance.now() - t0 < 6) { var j = jobs.shift(); E.spr(j[0], j[1], j[2], j[3]); } if (jobs.length) setTimeout(slice, 30); })();
      G = fresh(); G.sizesUsed[2] = 1; G.live = [newFoe('normal'), newFoe('normal'), newFoe('fodder'), newFoe('fodder')]; G.live.forEach(function (l, i) { l.fresh = false; l.x = SLOT_X[Math.min(i, 2)]; }); G.live[0].hp = 100; G.live[1].hp = G.live[1].max = 160;   /* the first 5 s: one basic kill, then the first card FINISHES the big one and bursts the two small ones */
      playIdle(10, 'idle'); E.draw(); sample(document.getElementById('lab'), 5, 256, 144);   /* the row colours start from the empty deck */
      lg('wave', 1); playBasic({ first: true }); coinsFrom({ x: W * 0.62, y: H * 0.42 }, 3); if (/[?&]hold=1/.test(location.search)) held = true; api.ready = true; api.readyAt = Math.round(performance.now());
    }); }); };
    if (document.fonts && document.fonts.load) document.fonts.load("40px 'Jersey 25'").then(go, go); else go();
    requestAnimationFrame(frame);
  });
})();
