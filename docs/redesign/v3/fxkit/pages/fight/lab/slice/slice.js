/* THE SLICE, FIGHT half (contract: SPEC.md in this folder). Canvas #fight: the world, the fighters, small bars over heads,
   damage numbers and deck words. No buttons, plates, counters or card art here: that is hud.js, which reads window.SLICE.
   Built on: the dojo engine (window.DJ), the swarm lanes s1-s3, the m1 enemy cast and the SPLIT kit (parts/p6-splitter):
   a card plays its swarm clip IN PLACE on the live enemies with the real damage numbers. Live loop after core2/f.
   Nothing outside this folder is edited. */
(function () {
  'use strict';
  /* ------------------------------------------------------------ knobs (every number in one place) */
  var KN = {
    sizes: { 1: 3, 2: 4, 3: 5 }, size0: 3, hxS: 300, gyS: 480, heroX: 92,          // camera scale per SIZE (hero 55 art px: 22.9 / 30.6 / 38.2 % of 720); captain's feet on the stage
    slots: [158, 199, 240], gap: 41, bossX: 176, walk: 0.14, feet: [0, -3, 2], maxAtk: 2, waveSpd: 0.5,                           // where enemies stand (art px; 44 apart = half a body of air), the boss's spot, walk-in speed (art px per ms)
    heroHp: 1000, swingEvery: 600, baseDmg: [40, 60], crit: 0.15, sweep: 0.5, sweep2: 0.7, lvDmg: 0.10, lvHp: 0.10, lastStand: 1.5,
    crewEvery: 1500, crewDmg: [26, 34], healWave: 0.10, secondWind: 0.15, secondWindTo: 0.5, pushedMs: 1500,
    tier: {
      fodder: { hp: 60, dmg: 12, tell: 250, dash: 150, gap: [1500, 2100], coin: 3, xp: 5, ids: ['m1_powder', 'm1_flounder', 'm1_puffer'] },
      regular: { hp: 220, dmg: 25, tell: 300, dash: 200, gap: [900, 1300], coin: 6, xp: 12, ids: ['m1_swinger', 'm1_keg', 'm1_gunner', 'm1_brawler', 'm1_hatch'], ranged: { m1_gunner: 1 } },
      elite: { hp: 900, dmg: 60, tell: 550, dash: 250, gap: [1300, 1800], coin: 20, xp: 40, ids: ['m1_chief'] },
      boss: { hp: 5400, dmg: 95, tell: 400, dash: 250, gap: [1300, 1800], coin: 0, xp: 80, ids: ['brasswick'] }
    },
    waveHp: 0.15, seaMul: 1.25, finishOne: 0.25, finishAll: 0.35,
    bossSegs: 3, breakAt: [0.5, 0.62, 0.62], crewHp: 220, crewShare: 0.4, openMul: 1.5, stageSpd: [1, 0.75, 0.6], bellDmg: 80, ultBoss: 0.4,
    deaths: [['s1/lanternS', 142], ['s3/wireS', 166], ['s1/keelS', 142]],   // the boss's last blow: cut in two / shattered / sent overboard, in rotation
    breakMs: 2500, blowWind: 1500, blowDmg: 0.35, blowDelay: 600, segCoin: 40, bossCoin: 150, rewardMs: 2600,
    autoDelay: 1200, charge0: 0.4, stopHit: 60, stopFin: 120, clipTailHit: 380, clipTailKill: 650,
    xpMax0: 60, xpGrow: 1.6, clearCoin: 10, rollCost: [150, 300, 500], rollMs: 1800, rollSwap: 1000,
    bossName: 'CAPTAIN BRASSWICK'
  };
  var CARD = {   // power = damage of the HIT form on the target; the KILL form is at least double and never less than the target's HP
    keel: { name: 'KEEL BREAKER', word: 'KEEL', clip: 's1/keelS', spread: 'splash', pct: 0.5, power: 150, sec: 4, fx: 142 },
    smoke: { name: 'SMOKE FAN', word: 'SMOKE', clip: 's2/smokefan_s', spread: 'chain', pct: 0.6, power: 130, sec: 7, fx: 142 },
    moon: { name: 'MOONWELL', word: 'MOON', clip: 's1/moonwellS', spread: 'all', pct: 0.8, power: 120, sec: 10, fx: 142 },
    sky: { name: 'SKYFIRE SALUTE', word: 'SKYFIRE', clip: 's2/skyfire_s', spread: 'all', pct: 1, power: 600, sec: 25, fx: 142, ult: 1 },
    snuff: { name: 'LANTERN SNUFF', word: 'SNUFF', clip: 's1/lanternS', spread: 'pierce', pct: 0.7, power: 160, sec: 10, fx: 142 },
    wire: { name: 'LIVE WIRE', word: 'WIRE', clip: 's3/wireS', spread: 'chain', pct: 0.7, power: 160, sec: 10, fx: 166 },
    beacon: { name: 'LIGHTHOUSE', word: 'BEACON', clip: 's3/lighthouseS', spread: 'pierce', pct: 0.7, power: 170, sec: 10, fx: 166 },
    forge: { name: 'FORGE FLOOR', word: 'FORGE', clip: 's3/forgeS', spread: 'all', pct: 0.8, power: 150, sec: 10, fx: 162 }
  };
  var ROLLS = ['snuff', 'wire', 'beacon', 'forge', 'moon'];
  var SLOTN = ['WEAPON', 'STYLE', 'FRUIT', 'ULTIMATE'];
  var DAWN = { sky: '#3A2A5A', sky2: '#7A4A6A', sky3: '#D88A5A', sea: '#3A5A8A', seaL: '#FFC890', rail: '#4A2E1A', post: '#6B4428', railL: '#9A6A3C', under: '#5A3A22', deck: '#7A5030', deckL: '#8E6038', deckD: '#54341C', star: '#FFE8C0' };

  var E = window.DJ, P = null, COL = null;
  var view = document.getElementById('fight'), V = view.getContext('2d');
  var wl = document.createElement('canvas'); wl.width = 432; wl.height = 244; var WL = wl.getContext('2d'); WL.imageSmoothingEnabled = false;
  var ovl = document.createElement('canvas'); ovl.width = 432; ovl.height = 244; var OV = ovl.getContext('2d'); OV.imageSmoothingEnabled = false;
  var LOG = [], ERR = [], LIS = {}, FAST = 1, FT = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function emit(n, d) { (LIS[n] || []).forEach(function (f) { try { f(d || {}); } catch (e) { ERR.push('listener ' + n + ': ' + e); } }); }
  function log(e, v) { LOG.push({ t: Math.round(S.g / 10) / 100, e: e, v: v }); if (LOG.length > 4000) LOG.splice(0, 1000); }

  function mkCard(slot, key) { var d = CARD[key]; return { slot: slot, key: key, name: d.name, word: d.word, d: d, charge: KN.charge0, ready: false, finish: false, queued: false, isNew: false, newT: 0, readyAt: 0 }; }
  var S = {
    started: false, g: 0, stop: 0, speed: 1, auto: true, size: KN.size0, kNow: KN.sizes[KN.size0], kT: KN.sizes[KN.size0], waveMode: 'together',
    phase: 'fight', phaseEnd: 0, sea: 1, palSea: 1, wave: 0, best: 0, coins: 0, lv: 1, xp: 0, xpMax: KN.xpMax0, goal: 'BEAT THE BOSS',
    hero: { hp: KN.heroHp, max: KN.heroHp, gh: KN.heroHp, ghT: 0, lastStand: false, act: null, cd: 0, swingN: 0, hurtT: -9999, num: null },
    foes: [], fx: [], cracks: [], nums: [], tracers: [], waves: [], timers: [], shake: { amp: 0, t: 0, ms: 0 }, hword: null, flash: null,
    clip: null, boss: null, atk: null, atkFree: 0, nextAt: 0, waveLive: false, swUsed: false, pushT: 0,
    rollUnlocked: false, rollN: 0, rollM: null, rollPending: null, stat: { minFight: 1, minBoss: 1 },
    crew: [{ id: 'wren', x: 40, bx: 40, head: 34, cd: 800, shot: -9999, hp: KN.crewHp, max: KN.crewHp, down: false, hopT: -9999, hurtT: -9999, num: null }, { id: 'sorrel', x: 62, bx: 62, head: 34, cd: 1500, shot: -9999, hp: KN.crewHp, max: KN.crewHp, down: false, hopT: -9999, hurtT: -9999, num: null }], mate: null,
    shots: [], bolts: [], scorch: [], storm: 0, farBolt: -9999, farNext: 0, farX: 230, gust: -9999, brace: 0, edge: null, deathN: 0
  };
  var cards = [mkCard('WEAPON', 'keel'), mkCard('STYLE', 'smoke'), mkCard('FRUIT', 'moon'), mkCard('ULTIMATE', 'sky')];

  /* ------------------------------------------------------------ camera: the world is drawn in the clips' own coordinates (hero home x 92, feet y 126) */
  function baseK() { return KN.sizes[S.size]; }
  function cam() { var k = S.kNow, fx = KN.heroX - KN.hxS / k, fy = 126 - KN.gyS / k, wx0 = Math.floor(fx), wy0 = Math.floor(fy); return { k: k, wx0: wx0, wy0: wy0, ox: (wx0 - fx) * k, oy: (wy0 - fy) * k, lw: Math.min(432, Math.ceil(1280 / k) + 2), lh: Math.min(244, Math.ceil(720 / k) + 2) }; }
  function toS(wx, wy) { var k = S.kNow; return { x: KN.hxS + (wx - KN.heroX) * k, y: KN.gyS + (wy - 126) * k }; }
  function rightEdge() { return KN.heroX + (1280 - KN.hxS) / S.kNow; }
  function pal() { return S.palSea % 2 === 1 ? 'night' : 'slicedawn'; }

  /* the dojo deck, tiled wider than a clip (same painter as the engine's own background, so a pasted clip has no edge) */
  function drawBg(c, x0, x1, y0, y1, name) {
    var p = E.PAL[name] || E.PAL.deck, i, x, w = x1 - x0;
    c.fillStyle = p.sky; c.fillRect(x0, y0, w, y1 - y0);
    c.fillStyle = p.sky2; c.fillRect(x0, 36, w, 40); c.fillStyle = p.sky3; c.fillRect(x0, 64, w, 22);
    c.fillStyle = p.sea; c.fillRect(x0, 86, w, 20);
    var t0 = Math.floor((x0 + 12) / 280) - 1, t1 = Math.ceil((x1 + 12) / 280) + 1, tile;
    for (tile = t0; tile <= t1; tile++) { var bx = tile * 280 - 12;
      c.fillStyle = p.seaL; for (i = 0; i < 30; i++) c.fillRect(bx + (i * 37) % 280, 90 + (i * 5) % 14, 6 + (i % 3) * 3, 1);
      c.fillStyle = p.star; for (i = 0; i < 18; i++) c.fillRect(bx + (i * 71 + 13) % 280, -6 + (i * 17) % 40, 1, 1); }
    skyLife(c, p, x0, x1);
    var sto = S.storm; if (sto > 0.01) { c.fillStyle = 'rgba(8,10,28,' + (0.45 * sto).toFixed(3) + ')'; c.fillRect(x0, y0, w, 86 - y0);
      c.fillStyle = mix(p.sky, '#05060F', 0.45); var shf = Math.round((1 - sto) * 300); for (i = 0; i < 10; i++) { var sx2 = -30 + i * 42 + shf + Math.round(Math.sin(S.g / 1900 + i) * 3), sy2 = 30 + (i % 3) * 5; c.fillRect(sx2, sy2, 54, 9); c.fillRect(sx2 + 8, sy2 - 4, 32, 5); c.fillRect(sx2 + 4, sy2 + 9, 40, 2); }
      if (S.g - S.farBolt < 120) { c.fillStyle = '#AFC0F0'; var lx = S.farX, ly = 44; for (i = 0; i < 7; i++) { c.fillRect(lx, ly, 1, 6); ly += 6; lx += ((i * 7 + S.farX) % 3) - 1; } } }   // far lightning: weather only, never damage
    c.fillStyle = p.rail; c.fillRect(x0, 100, w, 6);
    c.fillStyle = p.post; for (x = Math.floor((x0 + 12) / 22) * 22 - 12; x < x1; x += 22) c.fillRect(x, 92, 3, 10);
    c.fillStyle = p.railL; c.fillRect(x0, 92, w, 2);
    c.fillStyle = p.under; c.fillRect(x0, 106, w, 12);
    c.fillStyle = p.deck; c.fillRect(x0, 118, w, y1 - 118); c.fillStyle = p.deckL; c.fillRect(x0, 118, w, 2);
    c.fillStyle = p.deckD; for (i = 0; i < 8; i++) c.fillRect(x0, 124 + i * 7, w, 1);
    for (tile = t0; tile <= t1; tile++) for (i = 0; i < 50; i++) c.fillRect(tile * 280 - 12 + (i * 53) % 280, 124 + (i % 8) * 7, 1, 7);
  }

  /* life in the sky, all low contrast so numbers stay readable: drifting clouds, a moon between the captain and the first enemy, two far ships */
  var MIXC = {};
  function mix(a, b, u) { var k = a + b + u; if (MIXC[k]) return MIXC[k]; var A = hex(a), B = hex(b); return (MIXC[k] = 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * u) + ',' + Math.round(A[1] + (B[1] - A[1]) * u) + ',' + Math.round(A[2] + (B[2] - A[2]) * u) + ')'); }
  function skyLife(c, p, x0, x1) {
    var i, q, cl = mix(p.sky2, p.sky3, 0.55), t = S.g * 0.0022;
    for (i = 0; i < 5; i++) { var cx = ((i * 97 + t * (1 + (i % 3) * 0.4)) % 460) - 80, cy = 40 + (i * 7) % 16, cw = 26 + (i * 11) % 22; if (cx + cw < x0 || cx > x1) continue;
      c.fillStyle = cl; c.fillRect(Math.round(cx), cy, cw, 3); c.fillRect(Math.round(cx) + 5, cy - 2, cw - 12, 2); c.fillRect(Math.round(cx) + 3, cy + 3, cw - 9, 1); }
    c.fillStyle = mix(p.sky2, p.star, 0.75); for (q = -6; q <= 6; q++) { var hw = Math.round(Math.sqrt(49 - q * q)); c.fillRect(127 - hw, 52 + q, hw * 2, 1); }   // the moon
    c.fillStyle = mix(p.sky2, p.star, 0.5); c.fillRect(124, 49, 3, 2); c.fillRect(129, 54, 2, 2); c.fillRect(123, 55, 2, 1);
    var sh = mix(p.sea, p.rail, 0.7), sl = mix(p.sky3, p.rail, 0.45);
    [[268, 1], [18, 0.7]].forEach(function (d) { var bx = d[0] + Math.round(Math.sin(S.g / 2600 + d[0]) * 1), k = d[1];   // far ships on the horizon
      c.fillStyle = sh; c.fillRect(bx, 86 - Math.round(4 * k), Math.round(22 * k), Math.round(4 * k)); c.fillRect(bx + Math.round(10 * k), 86 - Math.round(20 * k), 1, Math.round(16 * k));
      c.fillStyle = sl; c.fillRect(bx + Math.round(3 * k), 86 - Math.round(18 * k), Math.round(6 * k), Math.round(12 * k)); c.fillRect(bx + Math.round(12 * k), 86 - Math.round(16 * k), Math.round(6 * k), Math.round(10 * k)); });
  }

  /* ------------------------------------------------------------ small helpers: fx, numbers, words, loot */
  function fx(o) { o.born = S.g; o.life = o.life || 300; S.fx.push(o); }
  function star(x, y, L, col) { fx({ type: 'star', x: x, y: y, L: L, col: col || COL.gold, life: 140 }); fx({ type: 'parts', x: x, y: y, n: 7, seed: (S.g | 0) + 7, spd: [90, 220], ang: [-1.6, 0.6], grav: 500, life: 280, cols: [COL.gold, COL.orange, COL.pale], streak: 0.035, size: 1 }); }
  function crack(x, r, glow) { S.cracks.push({ type: 'crack', x: x, y: 126, r: r, n: 6, seed: (S.g | 0) % 997 + 3, col: COL.woodD, glow: glow, born: S.g, life: 5000 }); if (S.cracks.length > 8) S.cracks.shift(); }
  function shake(a, ms) { var s = S.shake, left = s.ms ? s.amp * (1 - (S.g - s.t) / s.ms) : 0; if (a >= left) S.shake = { amp: a, t: S.g, ms: ms || a * 40 + 80 }; }
  function heroWord(s, col, dur) { S.hword = { s: s, col: col || '#FFF4D8', born: S.g, dur: dur || 900 }; }
  function addNum(t, d, o) {   // ONE counting number per target: blows closer than 650 ms add up
    o = o || {}; var n = t.num;
    if (!n || S.g - n.last > 650 || (o.big && !n.big)) { n = t.num = { v: 0, born: S.g, last: S.g, size: 0, col: '#FFF4D8', t: t, wx: t.bx === undefined ? KN.heroX : t.bx, hero: !!o.hero, big: !!o.big }; S.nums.push(n); }
    n.v += d; n.last = S.g; n.bump = S.g; n.size = Math.max(n.size, o.scale || (o.big ? 2 : o.crit ? 1.25 : 1)); if (o.red) { n.col = '#FF5A4A'; n.size = 0.75; } if (o.big) n.col = '#FFD23C'; else if (o.crit && n.col !== '#FFD23C') n.col = '#FF8A5A'; if (o.hero) n.col = '#FF5A4A';
  }
  function coin(n, wx, wy) { S.coins += n; var p = toS(wx, wy); emit('coin', { n: n, x: Math.round(clamp(p.x, 40, 1240)), y: Math.round(clamp(p.y, 110, 500)) });
    fx({ type: 'parts', x: wx, y: wy, n: Math.min(14, 4 + n), seed: (S.g | 0) + n, spd: [60, 200], ang: [-2.6, -0.5], grav: 520, life: 420, cols: [COL.gold, COL.goldD, COL.pale], streak: 0, size: 2 }); }
  function addXp(n) { S.xp += n; while (S.xp >= S.xpMax) { S.xp -= S.xpMax; S.xpMax = Math.round(S.xpMax * KN.xpGrow); S.lv++; var h = S.hero; h.max = Math.round(h.max * (1 + KN.lvHp)); h.hp = h.max; h.gh = h.max;
      S.flash = { col: '255,210,60', born: S.g, ms: 300 }; fx({ type: 'ring', x: KN.heroX, y: 126, r0: 4, r1: 40, th: 3, sq: 0.3, col: COL.gold, life: 380 }); emit('levelup', { lv: S.lv }); log('special', 'levelup'); } }
  function after(ms, fn) { S.timers.push({ at: S.g + ms, fn: fn }); }

  /* ------------------------------------------------------------ enemies */
  function Foe(id, tier, x) {
    var T = KN.tier[tier]; this.id = id; this.tier = tier; this.T = T; this.h = tier === 'boss' ? E.bossH(id) : E.foeH(id);
    var wi = (S.wave - 1) % 5, mul = (tier === 'boss' || tier === 'elite' || wi === 3 ? (tier === 'regular' ? 0.8 : 1) : 1 + KN.waveHp * wi) * Math.pow(KN.seaMul, S.sea - 1);   // +15% a wave; the elite wave's own men are not scaled (the elite is the weight)
    this.max = Math.round(T.hp * mul); this.hp = this.max; this.gh = this.max; this.ghT = 0; this.dmg = Math.round(T.dmg * Math.pow(KN.seaMul, S.sea - 1));
    this.x = x; this.tx = x; this.bx = x; this.st = 'walk'; this.age = 0; this.windCd = rnd(300, 900); this.hitT = -9999; this.kb = 0; this.dead = null; this.finish = false; this.num = null; this.head = tier === 'boss' ? 104 : 64; this.off = 0; this.hop = 0; this.dy = 0; this.ranged = !!(T.ranged && T.ranged[id]);
  }
  function alive() { return S.foes.filter(function (f) { return !f.dead && f.st !== 'leave'; }); }
  function atSlot(f) { return Math.abs(f.x - f.tx) < 0.5 && f.tx <= KN.slots[2] + 0.5; }
  function inReach() { var brk = S.boss && S.boss.breakOpen; return alive().filter(function (f) { return f.x <= KN.slots[2] + 14 && !(brk && f.tier === 'boss'); }); }   // a broken boss is left for the finisher
  function spawnWave() {
    var idx = (S.wave - 1) % 5, re = rightEdge() + 16, list;
    S.waveLive = true; emit('wave', { n: S.wave }); log('wave', S.wave); reviveCrew();
    if (idx === 4) {
      var f = new Foe('brasswick', 'boss', re + 14); f.st = 'enter'; f.ex = re + 14; f.tx = KN.bossX; S.foes.push(f); S.phase = 'boss'; S.kT = Math.max(3, baseK() - 1);
      S.boss = { foe: f, name: KN.bossName, seg: 0, breakOpen: false, breakT: 0, breakStart: 0, moveN: 0, t0: S.g };
      emit('boss_in', { name: KN.bossName }); log('boss_in', KN.bossName); return;
    }
    var R3 = KN.tier.regular.ids, F3 = KN.tier.fodder.ids, a = S.sea === 1 ? (idx === 1 ? 0 : idx === 2 ? 2 : 1) : Math.floor(Math.random() * 5);
    if (idx === 0) list = [['fodder', F3[0]], ['fodder', F3[1]], ['fodder', F3[2]]];   // every sea opens on easy prey: a kill inside 2 s of the reward
    else if (idx === 3) list = [['elite', 'm1_chief'], ['regular', R3[a % 5]], ['regular', R3[(a + 2) % 5]]];
    else list = [['regular', R3[a % 5]], ['regular', R3[(a + 1) % 5]], ['regular', R3[(a + 2) % 5]]];   // three different builds in a row
    list.forEach(function (d, i) { S.foes.push(new Foe(d[1], d[0], re + i * KN.gap)); });
    if (S.wave === 1 && S.g < 50) {   // the hook: one enemy is already at the captain's blade, the swing is in the air
      var a0 = S.foes[S.foes.length - 3], b0 = S.foes[S.foes.length - 2], c0 = S.foes[S.foes.length - 1];
      a0.x = a0.tx = KN.slots[0]; a0.st = 'idle'; b0.x = 300; c0.x = 340; S.hero.act = { k: 'swing', t: 40, kind: 'c', hit: false, crit: true }; S.hero.cd = 520;
    }
  }
  function computeFinish() {
    var r = inReach(), allLow = S.waveMode === 'together' && r.length > 0 && r.every(function (f) { return f.hp <= f.max * KN.finishAll; });
    S.foes.forEach(function (f) { if (f.dead) { f.finish = false; return; } if (f.tier === 'boss') { f.finish = !!(S.boss && S.boss.breakOpen); return; } f.finish = f.hp <= f.max * KN.finishOne || (allLow && r.indexOf(f) >= 0); });
  }
  function winder() { var w = null, wu = -1; S.foes.forEach(function (f) { if (f.dead) return; var u = -1, big = false;
      if (f.tier === 'boss') { if (f.st === 'tell' && f.move !== 'bell') { u = f.age / f.tellMs; big = f.move === 'slam'; } else if (/step1|hold|step2|leap/.test(f.st)) { u = 1; big = f.move === 'slam'; } }
      else if (f.st === 'wind' && !f.ranged && !(f.skill && /brawler|hatch/.test(f.id))) u = f.age / f.tellMs; else if (f.st === 'dash') u = 1;
      if (u < 0) return; if (big) u += 2; if (u > wu) { wu = u; w = { f: f, u: clamp(big ? u - 2 : u, 0, 1), big: big }; } }); return w; }
  function front() { var a = alive(); return a.length ? a[0] : null; }
  function finishExists() { var f = front(); return !!(f && f.finish && atSlot(f)); }

  function segFloor() { var b = S.boss; return b ? Math.round(b.foe.max * (1 - (b.seg + 1) / KN.bossSegs)) : 0; }
  function dmgFoe(f, d, o) {
    o = o || {}; d = Math.max(1, Math.round(d));
    if (f.tier === 'boss' && f.st === 'recover') d = Math.round(d * KN.openMul);   // he is open after his own attack
    if (f.tier === 'boss' && S.boss) { var fl = segFloor() + 1; if (f.hp - d < fl) d = Math.max(0, f.hp - fl); if (d <= 0) { f.hitT = S.g; return; } }
    f.hp = Math.max(0, f.hp - d); f.hitT = S.g; f.ghT = S.g; f.kb = o.crit ? 6 : o.crew ? 1 : 3; addNum(f, d, o); log('hit', d);
    if (!o.crew) star(f.x - 8, 126 - (f.tier === 'boss' ? 56 : 32), o.crit ? 9 : 6, o.crit ? COL.red : COL.gold); else fx({ type: 'star', x: f.x - 6, y: 126 - 36, L: 4, col: COL.pale, life: 90 });
    if (f.hp <= 0) killFoe(f, { fin: false });
  }
  function killFoe(f, o) {
    f.hp = 0; f.dead = { t: S.g, vx: 200 + rnd(0, 120), vy: -280 - rnd(0, 80), inClip: !!o.inClip }; if (S.atk === f) S.atk = null;
    var p = toS(f.bx, 126 - 30); emit('kill', { x: Math.round(p.x), y: Math.round(p.y), finisher: !!o.fin }); log('kill', f.id + (o.fin ? ' finisher' : ''));
    if (f.T.coin) coin(f.T.coin * (o.fin ? 2 : 1), f.bx, 126 - 30); addXp(f.T.xp);
    if (!o.inClip) star(f.x - 4, 126 - 30, 12, COL.pale);
  }

  function foeUpdate(f, dt) {
    f.age += dt; f.kb = Math.max(0, f.kb - dt * 0.05);
    if (S.g - f.ghT > 240) f.gh += (f.hp - f.gh) * Math.min(1, dt / 140);
    if (f.dead) return;
    if (f.st === 'leave') { f.x += dt * 0.3; return; }
    if (f.tier === 'boss') { bossAI(f, dt); return; }
    if (f.st === 'idle' || f.st === 'walk') {
      if (Math.abs(f.x - f.tx) > 0.5) { f.st = 'walk'; var sp = KN.walk * (f.tier === 'boss' ? 1.4 : 1) * dt; f.x = f.x > f.tx ? Math.max(f.tx, f.x - sp) : Math.min(f.tx, f.x + sp);
        if (Math.abs(f.x - f.tx) <= 0.5) { f.x = f.tx; f.st = 'idle'; f.age = 0; if (f.tier === 'boss') { shake(5, 200); crack(f.x, 26); } } }
      else if (f.st === 'walk') { f.st = 'idle'; f.age = 0; }
    }
    f.bx = f.x - f.tx > 24 ? f.x : f.tx;   // bars and numbers sit over the slot, so two men closing up never stack their numbers
    if (f.st === 'stagger') return;
    if (f.st === 'idle' && atSlot(f) && S.phase !== 'pushed') { f.windCd -= dt; if (f.windCd <= 0 && S.g >= S.atkFree && attackers() < KN.maxAtk) { f.st = 'wind'; f.age = 0; S.atkFree = S.g + 350; f.atkN = (f.atkN || 0) + 1; f.skill = f.tier === 'regular' && f.atkN % 3 === 2; f.tellMs = f.T.tell + (f.skill ? 220 : 0); } return; }   // one or two attackers at a time; every third attack of a regular is his skill
    var contact = KN.heroX + 24, T = f.T;
    if (f.st === 'wind') { if (f.age >= f.tellMs) { f.age = 0; f.struck = false;
        if (f.ranged) { f.st = 'shoot'; f.shots = f.skill ? 2 : 1; f.tgt = pickTarget(0.35); muzzle(f); }                                                    // flintlock from his spot (skill: a double shot)
        else if (f.skill && f.id === 'm1_brawler') { f.st = 'cast'; var dm = f.dmg * 1.2; S.shots.push({ kind: 'wave', x0: f.x - 14, y0: 126, x1: KN.heroX + 12, y1: 126, born: S.g, dur: (f.x - KN.heroX) / 0.3, hit: function () { hurtHero(dm, {}); } }); fx({ type: 'dust', x: f.x - 8, y: 126, n: 6, dir: -1, seed: 9, life: 300 }); }   // ground pound: a shock wave crosses the gap
        else if (f.skill && f.id === 'm1_hatch') { f.st = 'cast'; var tg = pickTarget(0.5), dl = f.dmg * 1.3; S.shots.push({ kind: 'lob', x0: f.x - 10, y0: 126 - 40, x1: tg ? tg.x : KN.heroX, y1: 126 - 18, born: S.g, dur: 560, arc: 30, col: COL.woodL, mark: 1, hit: function () { if (tg && !tg.down) hurtCrew(tg, dl); else hurtHero(dl, {}); } }); }   // a thrown plank, with a mark where it lands
        else { f.st = 'dash'; fx({ type: 'dust', x: f.x + 6, y: 126, n: 6, dir: 1, seed: (S.g | 0) % 97, life: 300 }); } } return; }
    if (f.st === 'dash') { var u = Math.min(1, f.age / T.dash); f.off = (f.x - contact) * u * u; if (f.skill && f.id === 'm1_keg') f.hop = Math.sin(u * Math.PI) * 20;      // keg: a belly bounce
      if (u >= 1) { f.st = 'strike'; f.age = 0; f.hop = 0; var d = f.dmg;
        if (f.skill && f.id === 'm1_keg') { d *= 1.4; fx({ type: 'ring', x: contact - 6, y: 126, r0: 4, r1: 26, th: 2, sq: 0.3, col: COL.dust, life: 260 }); shake(3, 160); }
        if (f.skill && f.id === 'm1_swinger') { d *= 0.6; after(120, function () { if (S.phase !== 'pushed' && !S.clip) hurtHero(f.dmg * 0.6, {}); }); fx({ type: 'arc', x: contact - 10, y: 126 - 30, r: 16, a0: 2.0, a1: 4.3, th: 4, life: 220, col: '#FF8A5A', edge: '#FFFFFF', deep: '#7A1622' }); }   // swinger: a two-cut spin
        hurtHero(f.tier === 'elite' ? share(d) : d, {}); } return; }   // the sprint in: the red number lands on contact
    if (f.st === 'strike') { if (f.age >= 170) { f.st = 'back'; f.age = 0; } return; }
    if (f.st === 'back') { var v = Math.min(1, f.age / 320); f.off = (f.x - contact) * (1 - v); f.hop = Math.sin(v * Math.PI) * 11; if (v >= 1) { f.off = 0; f.hop = 0; f.st = 'idle'; f.age = 0; f.windCd = rnd(T.gap[0], T.gap[1]); fx({ type: 'dust', x: f.x, y: 126, n: 4, dir: -1, seed: 3, life: 240 }); } return; }
    if (f.st === 'cast') { if (f.age >= 420) { f.st = 'idle'; f.age = 0; f.windCd = rnd(T.gap[0], T.gap[1]); } return; }
    if (f.st === 'shoot') { if (!f.struck && f.age >= 110) { f.struck = true; var ds = f.dmg * (f.skill ? 0.7 : 1); if (f.tgt && !f.tgt.down) hurtCrew(f.tgt, ds); else hurtHero(ds, {}); fx({ type: 'puff', x: (f.tgt && !f.tgt.down ? f.tgt.x : KN.heroX) + 6, y: 126 - 28, r: 6, col: COL.smokeL, life: 260 }); }
      if (f.age >= (f.shots > 1 ? 240 : 380)) { if (--f.shots > 0) { f.age = 0; f.struck = false; muzzle(f); } else { f.st = 'idle'; f.age = 0; f.windCd = rnd(T.gap[0], T.gap[1]); } } }
  }
  function muzzle(f) { var t = f.tgt && !f.tgt.down ? f.tgt : null; fx({ type: 'star', x: f.x - 16, y: 126 - 34, L: 7, col: COL.fire, life: 90 }); S.tracers.push({ x0: f.x - 16, y0: 126 - 34, x1: t ? t.x + 4 : KN.heroX + 8, y1: t ? 121 - 12 : 126 - 32, born: S.g, col: COL.fire }); }
  /* ---- crew: they have HP, they fall before the captain, they come back with the next wave */
  function standing() { return S.crew.filter(function (c) { return !c.down; }); }
  function pickTarget(p) { var st = standing(); return st.length && Math.random() < p ? pick(st) : null; }
  function hurtCrew(c, d) {   // returns what he could not take
    d = Math.round(d); if (c.down || d <= 0) return d; var take = Math.min(c.hp, d); c.hp -= take; c.hurtT = S.g; addNum(c, take, { red: true }); log('crewhurt', take);
    if (c.hp <= 0) { c.down = true; c.downT = S.g; log('special', 'crew_down'); emit('crewdown', { id: c.id }); fx({ type: 'star', x: c.x, y: 121 - 14, L: 8, col: COL.red, life: 140 });
      if (!standing().length && !S.hero.lastStand && S.phase !== 'pushed') { S.hero.lastStand = true; emit('laststand'); log('special', 'last_stand'); heroWord('LAST STAND', '#FFD23C', 1400); S.flash = { col: '255,210,60', born: S.g, ms: 350 }; fx({ type: 'ring', x: KN.heroX, y: 126, r0: 6, r1: 60, th: 3, sq: 0.3, col: COL.gold, life: 420 }); } }
    return d - take;
  }
  function share(d) { var st = standing(); if (!st.length) return d; var part = Math.round(d * KN.crewShare); return d - part + hurtCrew(st[st.length - 1], part); }   // a heavy blow is shared with a standing mate
  function reviveCrew() { S.crew.forEach(function (c) { if (c.down) { c.down = false; c.hopT = S.g; } c.hp = c.max; }); S.mate = null; S.hero.lastStand = false; }
  function attackers() { var n = 0; S.foes.forEach(function (f) { if (!f.dead && /wind|dash|strike|back|shoot|cast/.test(f.st)) n++; }); return n; }
  /* ---- the boss's moves. Each: a held tell, the strike, a recovery where he is open (x1.5 damage) */
  function bolt(x) { S.bolts.push({ x: x, born: S.g }); S.scorch.push({ x: x, born: S.g }); if (S.scorch.length > 5) S.scorch.shift(); S.flash = { col: '220,230,255', born: S.g, ms: 180 }; }
  function bossAI(f, dt) {
    var b = S.boss; if (!b) return; var spd = KN.stageSpd[Math.min(2, b.seg)], contact = KN.heroX + 36, a = f.age, u, T = f.T; f.bx = f.tx;
    if (f.st === 'enter') { u = a / 700;   // he jumps aboard: 1.2 s
      if (u < 1) { f.x = f.ex + (KN.bossX - f.ex) * u; f.hop = Math.sin(u * Math.PI) * 58; }
      else if (!f.landed) { f.landed = true; f.x = f.tx = KN.bossX; f.hop = 0; shake(9, 420); S.stop = Math.max(S.stop, 90); crack(f.x - 2, 34); S.brace = S.g + 520;
        fx({ type: 'ring', x: f.x - 2, y: 126, r0: 6, r1: 56, th: 3, sq: 0.3, col: COL.dust, life: 380 }); fx({ type: 'dust', x: f.x - 14, y: 126, n: 10, dir: -1, seed: 5, life: 420 }); fx({ type: 'dust', x: f.x + 10, y: 126, n: 10, dir: 1, seed: 8, life: 420 }); }
      if (a >= 1200) { f.st = 'idle'; f.age = 0; f.windCd = 350; } return; }
    if (f.st === 'roar') { f.off *= 0.86;   // the stage change: 1 s
      if (!f.roared && a >= 150) { f.roared = true; S.gust = S.g; S.brace = S.g + 650; shake(6, 420); bolt(132); emit('boss_stage', { stage: b.seg }); log('special', 'stage_' + (b.seg + 1));
        fx({ type: 'ring', x: f.x - 4, y: 126 - 50, r0: 8, r1: 70, th: 3, sq: 1, col: b.seg >= 2 ? COL.red : COL.orange, life: 420 });
        fx({ type: 'parts', x: f.x - 4, y: 132, n: 18, seed: 31, spd: [80, 260], ang: [-3.0, -0.1], grav: 520, life: 520, cols: [COL.red, COL.gold, COL.pale], streak: 0.02, size: 2 }); }   // his bar's segment shatters
      if (a >= 1000) { f.st = 'idle'; f.age = 0; f.windCd = 200; f.roared = false; f.off = 0; } return; }
    if (f.st === 'stagger') return;
    if (f.st === 'idle') { f.windCd -= dt; if (f.windCd <= 0 && S.phase !== 'pushed') { var list = b.seg === 0 ? ['swing'] : b.seg === 1 ? ['bell', 'swing'] : ['slam', 'swing', 'bell'];
        f.move = list[b.moveN++ % list.length]; f.st = 'tell'; f.age = 0; f.tellMs = f.move === 'slam' ? KN.blowWind : (f.move === 'bell' ? 520 : 460) * spd; f.tgt = f.move === 'bell' ? pickTarget(0.5) : null; } return; }
    if (f.st === 'tell') {
      if (f.move === 'slam' && a >= f.tellMs - 650 && !S.mate) { var st = standing(); if (st.length) S.mate = { born: S.g, hitAt: S.g + (f.tellMs - a) + 260, c: st[st.length - 1] }; }
      if (a >= f.tellMs) { f.age = 0;
        if (f.move === 'bell') { f.st = 'recover'; f.recMs = 480; var tg = f.tgt && !f.tgt.down ? f.tgt : null, d = KN.bellDmg * Math.pow(KN.seaMul, S.sea - 1);
          S.shots.push({ kind: 'lob', x0: f.x - 20, y0: 126 - 62, x1: tg ? tg.x : KN.heroX, y1: 126 - 16, born: S.g, dur: 440, arc: 34, col: COL.gold, mark: 1, hit: function () { fx({ type: 'ring', x: tg ? tg.x : KN.heroX, y: 126, r0: 3, r1: 22, th: 2, sq: 0.3, col: COL.gold, life: 260 }); if (tg && !tg.down) hurtCrew(tg, d); else hurtHero(d, {}); } }); }
        else if (f.move === 'slam') f.st = 'leap'; else { f.st = 'step1'; fx({ type: 'dust', x: f.x + 8, y: 126, n: 8, dir: 1, seed: 5, life: 320 }); } } return; }
    if (f.st === 'step1') { u = Math.min(1, a / 160); f.off = (f.x - contact) * 0.45 * u; if (u >= 1) { f.st = 'hold'; f.age = 0; shake(2, 100); } return; }
    if (f.st === 'hold') { if (a >= 120 * spd) { f.st = 'step2'; f.age = 0; } return; }
    if (f.st === 'step2') { u = Math.min(1, a / 130); f.off = (f.x - contact) * (0.45 + 0.55 * u * u); if (u >= 1) { f.st = 'recover'; f.age = 0; f.recMs = 620; hurtHero(share(f.dmg), {});
        fx({ type: 'arc', x: contact - 14, y: 126 - 34, r: 24, a0: 2.0, a1: 4.4, th: 7, life: 240, col: '#FF8A5A', edge: '#FFFFFF', deep: '#7A1622' }); } return; }
    if (f.st === 'leap') { u = Math.min(1, a / 260); f.off = (f.x - contact) * u; f.hop = Math.sin(u * Math.PI) * 34; if (u >= 1) { f.hop = 0; f.st = 'recover'; f.age = 0; f.recMs = 820; slamLand(); } return; }
    if (f.st === 'recover') { if (a >= f.recMs) { f.age = 0; if (f.off > 1) f.st = 'back'; else { f.st = 'idle'; f.windCd = rnd(T.gap[0], T.gap[1]) * spd * 0.7; } } return; }
    if (f.st === 'back') { u = Math.min(1, a / 320); f.off = (f.x - contact) * (1 - u); f.hop = Math.sin(u * Math.PI) * 10; if (u >= 1) { f.off = 0; f.hop = 0; f.st = 'idle'; f.age = 0; f.windCd = rnd(T.gap[0], T.gap[1]) * spd * 0.5; fx({ type: 'dust', x: f.x, y: 126, n: 6, dir: -1, seed: 3, life: 260 }); } }
  }
  function slamLand() {   // the slam: a crew mate who jumped in takes it first; what he cannot take reaches the captain. Lightning comes down with it.
    var h = S.hero, d = Math.round(h.max * KN.blowDmg), m = S.mate && S.mate.c && !S.mate.c.down ? S.mate.c : null, rest = m ? hurtCrew(m, d) : d; if (S.boss) S.boss.slammed = true;
    if (rest > 0) hurtHero(rest, { blow: true }); bolt(KN.heroX + 14);
    shake(9, 420); S.stop = Math.max(S.stop, 160); crack(KN.heroX + 12, 36, COL.gold); fx({ type: 'ring', x: KN.heroX + 10, y: 126, r0: 6, r1: 60, th: 3, sq: 0.3, col: COL.pale, life: 420 });
  }
  function bossPose(f) {
    var a = f.age, h = f.h, len = function (an) { return Math.max(1, P.len(h, an)); }, x = f.x + f.kb - f.off, y = 126 - f.hop, hitA = S.g - f.hitT, j = Math.floor(a / 45) & 1;
    switch (f.st) {
      case 'enter': return f.landed ? { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor((a - 700) / 90)), x: x + (a < 1000 ? j : 0), y: y, sx: 1.08, sy: a < 800 ? 0.9 : 1.04 } : { anim: 'attack', tick: 1, x: x, y: y, rot: -0.15 };
      case 'roar': return { anim: 'windup', tick: len('windup') - 1, x: x + j, y: y, sx: 1.1, sy: 1.08 };
      case 'stagger': return { anim: 'stagger', tick: Math.floor(a / 120) % len('stagger'), x: x + (Math.floor(a / 90) & 1), y: y };
      case 'tell': { var u = clamp(a / (f.tellMs * 0.45), 0, 1); return { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor(u * len('windup'))), x: x + 5 * u + (u >= 1 ? j : 0), y: y, sx: 1 + 0.08 * u, sy: 1 - 0.06 * u }; }
      case 'step1': case 'hold': return { anim: 'attack', tick: Math.min(len('attack') - 1, 1 + Math.floor(a / 80)), x: x, y: y, sx: 1.08, sy: 0.94 };
      case 'step2': case 'leap': return { anim: 'attack', tick: Math.min(len('attack') - 1, 3 + Math.floor(a / 40)), x: x, y: y };
      case 'recover': return a < 200 ? { anim: 'attack', tick: len('attack') - 1, x: x, y: y } : { anim: 'stagger', tick: Math.floor(a / 200) % len('stagger'), x: x, y: y };
      case 'back': return { anim: 'walkin', tick: 1, x: x, y: y, sx: 0.96, sy: 1.06 };
    }
    if (hitA < 170) return { anim: 'hit', tick: hitA < 85 ? 1 : 2, x: x, y: y, sx: 1 - 0.06 * (1 - hitA / 170), sy: 1 + 0.05 * (1 - hitA / 170) };
    var br = Math.sin(S.g / 420); return { anim: 'idle', tick: Math.floor(S.g / 110) % 8, x: x + Math.round(Math.sin(S.g / 1300) * 1.5), y: y, sx: 1 - 0.015 * br, sy: 1 + 0.025 * br };   // idle is alive: he breathes and shifts his weight
  }
  function foePose(f) {
    if (f.tier === 'boss' && !f.dead && f.st !== 'leave') return bossPose(f);
    var a = f.age, h = f.h, len = function (an) { return Math.max(1, P.len(h, an)); };
    if (f.dead) { var s = (S.g - f.dead.t) / 1000; return { anim: 'hit', tick: 2, x: f.x + f.dead.vx * s, y: Math.min(126, 126 + f.dead.vy * s + 0.5 * 1500 * s * s), rot: 0.6 * s * 6 }; }
    var x = f.x + f.kb - f.off, y = 126 + f.dy - f.hop, hitA = S.g - f.hitT;
    if (f.st === 'leave') return { anim: 'walkin', tick: Math.floor(S.g / 60) % len('walkin'), x: x, y: y, flip: false };
    if (f.st === 'walk') return { anim: 'walkin', tick: Math.floor(S.g / 60) % len('walkin'), x: x, y: y };
    if (f.st === 'stagger') return { anim: 'stagger', tick: Math.floor(a / 120) % len('stagger'), x: x + (Math.floor(a / 90) & 1), y: y };
    if (f.st === 'blow') { var ub = clamp(a / KN.blowWind, 0, 1); return { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor(ub * 2 * len('windup'))), x: x + 6 * ub + (a > 600 ? (Math.floor(a / 45) & 1) : 0), y: y, sx: 1 + 0.08 * ub, sy: 1 - 0.06 * ub }; }
    if (f.st === 'dash') return { anim: 'walkin', tick: Math.floor(a / 35) % len('walkin'), x: x, y: y, sx: 1.12, sy: 0.92 };
    if (f.st === 'strike' || f.st === 'shoot' || f.st === 'cast') return { anim: 'attack', tick: Math.min(len('attack') - 1, 3 + Math.floor(a / 40)), x: x, y: y };
    if (f.st === 'back') return { anim: 'walkin', tick: 1, x: x, y: y, sx: 0.96, sy: 1.06 };
    if (hitA < 170) return { anim: 'hit', tick: hitA < 85 ? 1 : 2, x: x, y: y, sx: 1 - 0.1 * (1 - hitA / 170), sy: 1 + 0.07 * (1 - hitA / 170) };
    if (f.st === 'wind') { var u = a / f.tellMs; return { anim: 'windup', tick: Math.min(len('windup') - 1, Math.floor(u * len('windup'))), x: x + 3 * u + (Math.floor(a / 40) & 1), y: y, sx: 1 + 0.06 * u, sy: 1 - 0.05 * u }; }
    if (f.finish && f.tier !== 'boss') return { anim: 'stagger', tick: Math.floor(S.g / 260) % len('stagger'), x: x, y: y };   // a low enemy pants and sways: no word needed
    return { anim: 'idle', tick: Math.floor(S.g / 100) % 8, x: x, y: y };
  }

  /* ------------------------------------------------------------ the captain */
  var KINDS = ['a', 'b', 'c', 'd'];
  function lvMul() { return (1 + KN.lvDmg * (S.lv - 1)) * (S.hero.lastStand ? KN.lastStand : 1); }
  function heroUpdate(dt) {
    var h = S.hero, a = h.act; h.cd -= dt;
    if (S.g - h.ghT > 240) h.gh += (h.hp - h.gh) * Math.min(1, dt / 140);
    if (a) { a.t += dt;
      if (a.k === 'swing') { if (!a.hit && a.t >= 85) { a.hit = true; basicHit(a); } if (a.t >= 380) h.act = null; }
      else if (a.k === 'punish') { if (!a.hit && a.t >= 360) { a.hit = true; punishLand(); } if (a.t >= 760) h.act = null; } }
    if (!h.act && h.cd <= 0 && inReach().length) { h.act = { k: 'swing', t: 0, kind: KINDS[h.swingN++ % 4], hit: false, crit: Math.random() < KN.crit }; h.cd = KN.swingEvery; }
  }
  function basicHit(a) {   // the swing throws a slash wave across the gap: each enemy's bar drops when the wave reaches him
    var r = inReach(); if (!r.length) return; var tg = S.waveMode === 'together' ? r : [r[0]], n = tg.length, mul = n === 1 ? 1 : n === 2 ? KN.sweep2 : KN.sweep;
    S.waves.push({ x: KN.heroX + 22, tg: tg, i: 0, base: rnd(KN.baseDmg[0], KN.baseDmg[1]) * lvMul() * (a.crit ? 2 : 1) * mul, crit: a.crit, born: S.g });
    if (a.crit) shake(2, 120);
  }
  function wavesUpdate(dt) {
    S.waves.forEach(function (w) { w.x += KN.waveSpd * dt;
      while (w.i < w.tg.length && (w.tg[w.i].dead || w.x >= w.tg[w.i].x - w.tg[w.i].off - 14)) { var f = w.tg[w.i++]; if (f.dead || f.st === 'leave') continue; dmgFoe(f, w.base, { crit: w.crit }); if (w.crit) S.stop = Math.max(S.stop, 30); } });
    S.waves = S.waves.filter(function (w) { return w.i < w.tg.length && w.x < 320; });
  }
  function punishLand() {   // the captain's own finisher on a broken boss when no card answered the break
    var b = S.boss; if (!b || b.foe.dead) return; var f = b.foe, rem = f.hp - segFloor();
    f.hitT = S.g; f.ghT = S.g; addNum(f, Math.max(1, rem), { big: true }); log('hit', rem); log('special', 'punish');
    shake(9, 380); S.stop = Math.max(S.stop, KN.stopFin); crack(f.x - 10, 40, COL.gold); fx({ type: 'ring', x: f.x - 10, y: 126, r0: 4, r1: 46, th: 3, sq: 0.3, col: COL.pale, life: 320 }); star(f.x - 8, 126 - 50, 20, COL.gold);
    segFinish(false);
  }
  function heroPose() {
    var h = S.hero, a = h.act;
    if (S.phase === 'pushed') { var u = clamp((S.g - S.pushT) / KN.pushedMs, 0, 1); return { anim: 'stagger', tick: Math.floor(S.g / 120) % 4, x: KN.heroX - Math.round(22 * Math.sin(u * Math.PI)) }; }
    if (a && a.k === 'swing') return E.swing2(a.t, 0, { kind: a.kind, lunge: 16 });
    if (a && a.k === 'punish') { var t = a.t, tx = (S.boss ? S.boss.foe.x - S.boss.foe.off : KN.bossX) - 42;
      if (t < 90) return { anim: 'crouch', tick: 0, x: KN.heroX - 2, sx: 1.08, sy: 0.92 };
      if (t < 300) { var u1 = (t - 90) / 210; return { anim: 'jump', tick: 1, x: KN.heroX + (tx - KN.heroX) * u1, y: 126 - Math.sin(u1 * Math.PI * 0.6) * 46 }; }
      if (t < 360) return { anim: 'downslash', tick: 1, x: tx, y: 126 - 46 * (1 - (t - 300) / 60), smear: 1 };
      if (t < 560) return { anim: 'downslash', tick: 3, x: tx, y: 126 };
      var u2 = (t - 560) / 200; return { anim: 'jump', tick: 2, x: tx + (KN.heroX - tx) * u2, y: 126 - Math.sin(u2 * Math.PI) * 14 }; }
    if (S.g - h.hurtT < 150) return { anim: 'hit', tick: 1, x: KN.heroX - 3 };
    if (S.g < S.brace || S.g - S.gust < 600) return { anim: 'crouch', tick: 0, x: KN.heroX - 3, sx: 1.06, sy: 0.94 };   // he braces
    return E.idle(S.g, KN.heroX);
  }
  function hurtHero(d, o) {
    var h = S.hero; d = Math.round(d); h.hp = Math.max(0, h.hp - d); h.hurtT = S.g; h.ghT = S.g; emit('hurt', { dmg: d }); log('hurt', d);
    var f0 = d / h.max, bigH = f0 >= 0.12, midH = f0 >= 0.05;   // the ladder: a bigger loss = bigger number, harder shake, a freeze, a red edge
    h.bx = KN.heroX; addNum(h, d, { hero: true, scale: bigH ? 1.7 : midH ? 1.25 : 1 }); shake(bigH ? 7 : midH ? 4 : 2, bigH ? 320 : 180); if (bigH) S.stop = Math.max(S.stop, 110); else if (midH) S.stop = Math.max(S.stop, 40);
    S.edge = { born: S.g, a: bigH ? 0.55 : midH ? 0.3 : 0.14 }; star(KN.heroX + 6, 126 - 34, bigH ? 12 : 6, COL.red);
    var fr = h.hp / h.max; if (S.phase === 'boss') S.stat.minBoss = Math.min(S.stat.minBoss, fr); else S.stat.minFight = Math.min(S.stat.minFight, fr);
    if (h.hp <= h.max * KN.secondWind) {
      if (!S.swUsed) { S.swUsed = true; h.hp = Math.round(h.max * KN.secondWindTo); S.flash = { col: '124,255,176', born: S.g, ms: 350 }; emit('secondwind'); log('special', 'second_wind'); heroWord('SECOND WIND', '#7CFFB0', 1300);
        fx({ type: 'ring', x: KN.heroX, y: 126, r0: 4, r1: 50, th: 3, sq: 0.3, col: '#7CFFB0', life: 420 }); }
      else if (h.hp <= 0) pushed();
    }
  }
  function pushed() {
    if (S.phase === 'pushed') return;
    S.phase = 'pushed'; S.phaseEnd = S.g + KN.pushedMs; S.pushT = S.g; emit('pushed'); log('special', 'pushed');
    S.foes.forEach(function (f) { if (!f.dead) { f.st = 'leave'; f.off = 0; f.hop = 0; } }); S.waves = []; S.boss = null; S.atk = null; S.hero.act = null; S.hero.lastStand = false; S.nextAt = 0; S.waveLive = false; S.kT = baseK(); S.mate = null; S.shots = [];
  }

  /* ------------------------------------------------------------ the boss: three segments, a break after each, one big blow */
  function bossUpdate() {
    var b = S.boss; if (!b) return; var f = b.foe; if (f.dead) return;
    var seg = f.max / KN.bossSegs, fl = segFloor();
    if (!b.breakOpen && f.landed && (b.seg < 2 || b.slammed) && f.hp <= fl + seg * KN.breakAt[Math.min(2, b.seg)] && (f.st === 'idle' || f.st === 'tell' || f.st === 'recover')) {
      b.breakOpen = true; b.breakT = S.g + KN.breakMs; b.breakStart = S.g; f.st = 'stagger'; f.age = 0; f.hop = 0;
      emit('boss_break', { seg: b.seg }); log('special', 'break'); S.stop = Math.max(S.stop, 100); shake(7, 300); crack(f.x - f.off - 4, 30);
      fx({ type: 'parts', x: f.x - f.off - 6, y: 126 - 60, n: 16, seed: 11, spd: [120, 300], ang: [-3.1, 0.1], grav: 300, life: 420, cols: ['#C8F4FF', COL.pale, '#7FD8FF'], streak: 0.03, size: 2 });
    }
    if (b.breakOpen && S.g >= b.breakT && !S.hero.act) { if (b.seg >= KN.bossSegs - 1) { if (canFire()) fire(-1); } else { S.hero.act = { k: 'punish', t: 0, hit: false }; S.hero.cd = 900; } }   // no card came: the captain ends it himself (the last stage always ends in a death clip)
  }
  function segFinish(inClip) {
    var b = S.boss; if (!b) return; var f = b.foe; f.hp = segFloor(); b.seg++; b.breakOpen = false; if (b.seg < KN.bossSegs) { f.st = 'roar'; f.age = 0; f.roared = false; f.hop = 0; b.moveN = 0; }   // stage 3 opens on the slam; it cannot break before the slam has landed
    log('payoff', 'segment'); coin(KN.segCoin, f.x - 6, 126 - 60); fx({ type: 'ring', x: f.x - 6, y: 126 - 50, r0: 6, r1: 54, th: 3, sq: 1, col: COL.gold, life: 360 });
    if (b.seg >= KN.bossSegs) bossDie(inClip);
  }
  function bossDie(inClip) {
    var b = S.boss, f = b.foe, wx = f.x - 4; f.hp = 0; f.dead = { t: S.g, vx: 150, vy: -360, inClip: !!inClip }; if (S.atk === f) S.atk = null;
    var p = toS(wx, 126 - 60); emit('kill', { x: Math.round(p.x), y: Math.round(p.y), finisher: true }); log('kill', 'boss finisher'); emit('boss_dead', {}); log('boss_dead', b.name); log('bosslen', Math.round((S.g - b.t0) / 100) / 10);
    S.hero.lastStand = false; S.boss = null; S.best = Math.max(S.best, S.wave); emit('cleared', { n: S.wave });
    var each = Math.round(KN.bossCoin / 10); for (var i = 0; i < 10; i++) (function (i) { after((inClip ? 520 : 0) + i * 90, function () { coin(each, wx - 20 + (i * 37) % 44, 126 - 20 - (i * 13) % 50); }); })(i);
    addXp(KN.tier.boss.xp); emit('reward', { coins: KN.bossCoin, xp: KN.tier.boss.xp }); log('reward', KN.bossCoin);
    S.rollUnlocked = true; if (S.goal === 'BEAT THE BOSS') S.goal = 'ROLL A NEW SKILL';
    S.phase = 'reward'; S.phaseEnd = S.g + KN.rewardMs; S.sea++; S.swUsed = false; S.kT = baseK(); S.waveLive = false; S.nextAt = S.g + 300;
    shake(10, 500); S.flash = { col: '255,244,216', born: S.g, ms: 300 };
  }

  /* ------------------------------------------------------------ crew: two small mates at the rail, a pot-shot every 1.5 s */
  function crewUpdate(dt) {
    S.crew.forEach(function (c) { c.cd -= dt; if (c.down || (S.mate && S.mate.c === c)) return; if (c.cd > 0) return; var r = inReach(); if (!r.length) { c.cd = 200; return; }
      var t = r[0]; if (S.waveMode === 'together') r.forEach(function (f) { if (f.hp > t.hp) t = f; });
      c.cd = KN.crewEvery + rnd(-150, 150); c.shot = S.g; S.tracers.push({ x0: c.x + 7, y0: 121 - 15, x1: t.x - t.off - 4, y1: 126 - 32, born: S.g });
      dmgFoe(t, rnd(KN.crewDmg[0], KN.crewDmg[1]) * (1 + KN.lvDmg * (S.lv - 1)), { crew: true }); });
    if (S.mate && S.g - S.mate.hitAt > 500 && !S.mate.c.down) S.mate = null;
  }
  function matePose(c) {   // a mate jumps in front of the slam and is knocked flat
    var m = S.mate, t = S.g - m.born, hit = m.hitAt - m.born, tx = KN.heroX + 22;
    if (S.g < m.hitAt) { var u = clamp(t / Math.max(1, hit - 120), 0, 1); return { anim: 'jump', tick: 1, x: c.x + (tx - c.x) * u, y: 121 + 5 * u - Math.sin(u * Math.PI) * 26, s: 0.5 + 0.3 * u }; }
    var a = S.g - m.hitAt, v = clamp(a / 350, 0, 1); return { anim: 'hit', tick: 2, x: tx + (c.x - 4 - tx) * v, y: (v < 1 ? 126 - Math.sin(v * Math.PI) * 18 : 123), rot: -1.5 * v, s: 0.8 - 0.3 * v };
  }

  /* ------------------------------------------------------------ cards: a swarm clip played in place by the SPLIT kit, real numbers on the live bars */
  function chargeCards(dt) { cards.forEach(function (c) { if (c.charge < 1) { c.charge = Math.min(1, c.charge + dt / 1000 / c.d.sec); if (c.charge >= 1) { c.ready = true; c.readyAt = S.g; } }
    if (c.isNew) { c.newT -= dt; if (c.newT <= 0) c.isNew = false; } }); }
  function cardFlags() { var boss = !!(S.boss && front() === S.boss.foe && atSlot(S.boss.foe)); cards.forEach(function (c) { c.finish = c.ready && !!(S.boss && S.boss.breakOpen && boss); }); }
  function canFire() {
    if (S.clip || S.rollM || S.stop > 0 || !S.started) return false; if (S.phase === 'pushed') return false; if (Math.abs(S.kNow - S.kT) > 0.001) return false;
    var a = alive(); if (!a.length) return false; if (S.hero.act && S.hero.act.k === 'punish') return false;
    for (var i = 0; i < Math.min(3, a.length); i++) { if (!atSlot(a[i]) && a[i].tier !== 'boss') return false; if (/dash|strike|back|shoot|cast|step1|hold|step2|leap|enter|roar/.test(a[i].st)) return false; }
    return true;
  }
  function autoCards() {
    if (!canFire()) return; var i, c, fin = finishExists(), b = S.boss;
    for (i = 0; i < 4; i++) if (cards[i].queued && cards[i].ready) { fire(i); return; }
    if (!S.auto) return;
    for (i = 0; i < 4; i++) { c = cards[i]; if (!c.ready) continue;
      if (c.d.ult) { var big = b && (b.breakOpen || (b.foe.hp - segFloor()) >= b.foe.max / KN.bossSegs * 0.5); if (!(fin || big)) continue; if (fin || S.g - c.readyAt >= KN.autoDelay) { fire(i); return; } continue; }
      if (fin || S.g - c.readyAt >= KN.autoDelay) { fire(i); return; } }
  }
  function tap(i) {
    var c = cards[i]; if (!c) return 'queued';
    if (c.ready && canFire()) { fire(i); return 'fired'; }
    c.queued = true; emit('queued', { i: i, ready: c.ready }); return 'queued';   // no tap is refused: an uncharged card fires the moment it is full
  }
  var DUMMY = document.createElement('canvas').getContext('2d');
  function fire(i) {
    var c = i >= 0 ? cards[i] : null, d = c ? c.d : { clip: 's1/keelS', fx: 142, spread: 'single', pct: 0, power: 1, name: '' }, a = alive(), tg = a[0], b = S.boss && S.boss.foe === tg ? S.boss : null, clipKey = d.clip, clipFx = d.fx, spread = d.spread, death = false;
    var others = a.slice(1).filter(function (f) { return f.x < 262; });
    var kill = !!(b ? b.breakOpen : (d.ult || tg.finish)), mode, power, bossFin = false, pw = d.power * lvMul();
    if (b) { var rem = tg.hp - segFloor();
      if (kill) { bossFin = true; if (b.seg >= KN.bossSegs - 1) { mode = 'kill'; power = Math.max(1, tg.hp); death = true; var dd = KN.deaths[S.deathN++ % KN.deaths.length]; clipKey = dd[0]; clipFx = dd[1]; spread = 'single'; } else { mode = 'hit'; power = Math.max(1, rem); } }
      else { mode = 'hit'; power = Math.max(1, Math.min(d.ult ? Math.max(pw, tg.max / KN.bossSegs * KN.ultBoss) : pw, rem - 1)); } }
    else if (kill) { mode = 'kill'; power = Math.max(pw * 2, tg.hp); }
    else { mode = 'hit'; power = pw; }
    power = Math.round(power);
    var tgX = Math.round(tg.x - tg.off), opt = { mode: mode, power: power, spread: spread, pct: d.pct, bars: false, tag: false, hero: { hp: S.hero.hp, max: S.hero.max },
      target: { id: 'recruit', hp: Math.max(1, Math.round(tg.hp)), max: tg.max, tier: tg.tier === 'fodder' ? 'fodder' : tg.tier === 'regular' ? 'regular' : 'elite' },
      crowd: others.map(function (f) { return { id: 'recruit', hp: Math.max(1, Math.round(f.hp)), max: f.max, tier: f.tier === 'fodder' ? 'fodder' : f.tier === 'elite' ? 'elite' : 'regular', x: f.x, row: 0 }; }) };
    if (clipFx !== tgX) opt.targetX = tgX;
    var plan = window.SPLIT.build(clipKey, opt), cl = plan.clip, list = [tg].concat(others);
    plan.enemies.forEach(function (e, q) { if (list[q]) { e.foe.h = list[q].h; if (list[q].h.half) e.foe.half = true; if (q > 0 && list[q].dy) (function (dy) { e.foe.lift = function () { return dy; }; })(list[q].dy); } });
    /* the clip keeps its figures and effects; its own numbers, name band, camera, counters and the kit's plates are taken out: the live bars and numbers are ours */
    cl.nums = []; cl.shouts = []; cl.words = []; cl.cutins = []; cl.count = null; cl.coins = null; cl.cam = null; cl.bg = function () { return pal(); };
    var op = cl.paint; cl.paint = function (X, g, t, layer, ox, oy) { if (layer === 'hud') return; if (op) op.call(cl, X, g, t, layer, ox, oy);
      if (layer === 'bg') { X.save(); X.translate(ox || 0, oy || 0); drawBg(X, -12, 268, -12, 156, pal()); X.restore(); } };   // one deck: the clip's own stage dressing (mast, moon, barrels) is painted over
    if (plan.dx) { var h0 = cl.hero; cl.hero = function (g) { var p = h0.call(cl, g); if (!p) return p; var q = {}; for (var k in p) q[k] = p[k]; var k = S.clip, w = k ? clamp(Math.min(k.t / 140, (k.end - k.t) / 160), 0, 1) : 1; q.x = (p.x === undefined ? KN.heroX : p.x) - plan.dx * (1 - w); return q; }; }   // the clip is shifted to the enemy's spot; the captain steps into the gap for it and back
    var lastG = 0, dieG = 0; plan.enemies.forEach(function (e) { e.ev.forEach(function (v) { lastG = Math.max(lastG, v.g); }); if (e.dies) dieG = Math.max(dieG, e.dieG); });
    var rd = cl.realDur(), end = Math.min(rd, Math.max(cl.realOf(lastG) + KN.clipTailHit, dieG ? cl.realOf(dieG) + KN.clipTailKill : 0));
    for (; end < rd; end += 30) { var hp = cl.hero(cl.warp(end)); if (!hp || (Math.abs((hp.x === undefined ? KN.heroX : hp.x) - KN.heroX) <= 4 && (hp.y === undefined || hp.y >= 124))) break; }
    end = Math.min(rd, end);
    if (c) { c.charge = 0; c.ready = false; c.queued = false; c.finish = false; }
    S.hero.act = null; S.waves = [];   // a wind-up that was running is not cancelled: it lands after the clip
    S.clip = { plan: plan, c: cl, t: 0, end: end, card: i, form: kill ? 'kill' : 'hit', fin: kill, boss: b, bossFin: bossFin, segDone: false, death: death, dieT: -1,
      list: plan.enemies.map(function (e, q) { return { e: e, f: list[q], idx: 0, dead: false }; }) };
    E.S.paused = true; E.S.list = [plan.key]; E.S.idx = 0; E.S.prev = null; E.S.clip = null; E.S.t = 0;
    if (c) { emit('card', { i: i, form: kill ? 'kill' : 'hit' }); log('card', c.word + ' ' + (kill ? 'kill' : 'hit')); heroWord(c.name, kill ? '#FFD23C' : '#C8F4FF', 800); } else log('special', 'captain_finisher');
    if (death) log('special', 'death_' + clipKey);
  }
  function clipStep() {
    var k = S.clip, cl = k.c, g = cl.warp(k.t), fl = k.boss ? segFloor() : 0;
    k.list.forEach(function (it) { var e = it.e, f = it.f; if (!f) return;
      while (it.idx < e.ev.length && e.ev[it.idx].g <= g) { var v = e.ev[it.idx++], shown = v.shown || v.dmg; if (f.dead) continue;
        f.hp = k.boss && f === k.boss.foe ? Math.max(fl, v.after) : Math.max(e.dies ? 0 : 1, v.after); f.hitT = S.g; f.ghT = S.g;
        addNum(f, shown, { big: k.fin && e.i === 0 }); log('hit', shown);
        if (shown >= k.plan.power * 0.3) S.stop = Math.max(S.stop, KN.stopHit); }
      if (e.dies && !it.dead && g >= e.dieG) { it.dead = true; S.stop = Math.max(S.stop, k.death ? 170 : KN.stopFin); if (k.death) k.dieT = k.t;
        if (k.boss && f === k.boss.foe) { if (!k.segDone) { k.segDone = true; segFinish(true); } }
        else if (!f.dead) killFoe(f, { fin: true, inClip: true }); } });
    if (k.t >= k.end) clipDone();
  }
  function clipDone() {
    var k = S.clip, plan = k.plan, res = window.SPLIT.after(plan), gEnd = k.c.warp(k.end);
    k.list.forEach(function (it) { var f = it.f, r = res[it.e.i]; if (!f || f.dead) return;
      if (k.boss && f === k.boss.foe) return;
      if (r.dead) { killFoe(f, { fin: true, inClip: true }); return; }
      f.hp = Math.max(1, Math.min(f.hp, r.hp)); var p = it.e.foe.posAt(gEnd); if (p && isFinite(p.x)) f.x = clamp(p.x + (it.e.inClip ? plan.dx : 0), KN.heroX + 30, 262); if (f.st !== 'wind') { f.st = 'idle'; f.age = 0; } });
    if (k.bossFin && !k.segDone && S.boss) { k.segDone = true; segFinish(true); }
    try { var uid = plan.key.split('/')[1]; if (E.DEFS.p6) delete E.DEFS.p6[uid]; delete window.SPLIT.plans[plan.key]; } catch (e) { /* the kit keeps its plan */ }
    E.S.clip = null; S.clip = null; S.hero.act = null; S.hero.cd = 150; S.atk = null;
    if (S.rollPending) startRoll();
  }

  /* ------------------------------------------------------------ roll: a new skill lands on the FRUIT card, in the running fight */
  function roll() {
    if (!S.rollUnlocked) return 'locked'; var cost = rollCost(); if (S.coins < cost) return 'poor'; if (S.rollM || S.rollPending) return 'locked';
    S.coins -= cost; var key = ROLLS[S.rollN % ROLLS.length]; if (cards[2].key === key) key = ROLLS[(S.rollN + 1) % ROLLS.length]; S.rollN++; S.rollPending = key;
    if (!S.clip) startRoll(); return 'rolled';
  }
  function rollCost() { var n = S.rollN; return n < KN.rollCost.length ? KN.rollCost[n] : Math.round(KN.rollCost[KN.rollCost.length - 1] * Math.pow(1.6, n - KN.rollCost.length + 1) / 50) * 50; }
  function startRoll() { S.rollM = { t: 0, key: S.rollPending, swapped: false }; S.rollPending = null; fx({ type: 'ring', x: KN.heroX, y: 126, r0: 30, r1: 4, th: 2, sq: 0.3, col: COL.gold, life: 500 }); log('special', 'roll_start'); }
  function rollStep(dt) {
    var m = S.rollM; m.t += dt;
    if (!m.swapped && m.t >= KN.rollSwap) { m.swapped = true; var c = mkCard('FRUIT', m.key); c.charge = 1; c.ready = true; c.readyAt = S.g; c.isNew = true; c.newT = 6000; cards[2] = c;
      if (S.goal === 'ROLL A NEW SKILL') S.goal = 'REACH WAVE 10';
      emit('rolled', { i: 2, name: c.name, word: c.word }); log('special', 'rolled'); log('payoff', 'rolled'); heroWord(c.name, '#FFD23C', 1300); S.flash = { col: '255,210,60', born: S.g, ms: 260 };
      fx({ type: 'ring', x: KN.heroX, y: 126 - 30, r0: 4, r1: 46, th: 3, sq: 1, col: COL.gold, life: 360 }); star(KN.heroX, 126 - 62, 16, COL.gold); }
    if (m.t >= KN.rollMs) S.rollM = null;
  }

  /* ------------------------------------------------------------ one step of the game (dt in game ms, at most 33) */
  function step(dt) {
    if (S.stop > 0) { S.stop -= dt; return; }
    S.g += dt;
    if (S.timers.length) { var due = S.timers.filter(function (t) { return t.at <= S.g; }); if (due.length) { S.timers = S.timers.filter(function (t) { return t.at > S.g; }); due.forEach(function (t) { t.fn(); }); } }
    if (!S.clip && S.kNow !== S.kT) { var dk = dt / 1000 * 1.1; S.kNow = S.kNow < S.kT ? Math.min(S.kT, S.kNow + dk) : Math.max(S.kT, S.kNow - dk); }
    if (S.clip) { var kc = S.clip; kc.t += dt * (kc.death && kc.dieT >= 0 && kc.t - kc.dieT < 100 ? 0.22 : 1); clipStep(); return; }   // the boss's last frame hangs in slow motion
    if (S.palSea !== S.sea) { S.palSea = S.sea; S.flash = { col: '255,244,216', born: S.g, ms: 400 }; }
    var wdt = dt; if (S.rollM) { rollStep(dt); wdt = dt * 0.35; }
    var stT = S.boss && !S.boss.foe.dead ? 1 : 0; S.storm = S.storm < stT ? Math.min(stT, S.storm + dt / 1200) : Math.max(stT, S.storm - dt / 1500);   // the storm front comes with the boss and clears as he dies
    if (S.storm > 0.6 && S.g >= S.farNext) { S.farBolt = S.g; S.farX = 150 + Math.floor(Math.random() * 120); S.farNext = S.g + rnd(2600, 5200); }
    if (S.shots.length && S.phase !== 'pushed') S.shots = S.shots.filter(function (q) { if (S.g - q.born >= q.dur) { q.hit(); return false; } return true; });
    if (S.phase === 'pushed') {
      S.foes.forEach(function (f) { foeUpdate(f, dt); }); S.foes = S.foes.filter(function (f) { return f.st === 'leave' ? f.x < rightEdge() + 40 : !f.dead || S.g - f.dead.t < 900; });
      if (S.g >= S.phaseEnd) { S.foes = []; S.hero.hp = S.hero.max; S.hero.gh = S.hero.max; S.phase = 'fight'; spawnWave(); }
      return;
    }
    if (S.phase === 'reward' && S.g >= S.phaseEnd) S.phase = S.boss ? 'boss' : 'fight';
    chargeCards(wdt);
    var a = alive(); a.forEach(function (f, i) { if (f.st !== 'leave') { f.tx = f.tier === 'boss' ? KN.bossX : i < 3 ? KN.slots[i] : KN.slots[2] + KN.gap * (i - 2); f.dy = f.tier === 'boss' ? 0 : KN.feet[i % 3]; } });
    heroUpdate(wdt); wavesUpdate(wdt); S.foes.forEach(function (f) { foeUpdate(f, wdt); }); crewUpdate(wdt); bossUpdate();
    S.foes = S.foes.filter(function (f) { return !f.dead || S.g - f.dead.t < 900; });
    a = alive();
    if (!a.length && S.waveLive && S.phase !== 'boss') { S.waveLive = false; S.best = Math.max(S.best, S.wave); emit('cleared', { n: S.wave }); log('payoff', 'cleared'); coin(KN.clearCoin, KN.slots[0], 126 - 30);
      var h = S.hero; h.hp = Math.min(h.max, h.hp + Math.round(h.max * KN.healWave)); S.nextAt = S.g + 250; }
    if (S.nextAt && S.g >= S.nextAt) { S.nextAt = 0; S.wave++; spawnWave(); }
    computeFinish(); cardFlags(); autoCards();
  }

  /* ------------------------------------------------------------ drawing */
  function shakeOff() { var s = S.shake, a = S.g - s.t; if (!s.ms || a > s.ms) return [0, 0]; var fall = 1 - a / s.ms, i = Math.floor(a / 33), k = Math.round(S.kNow); return [Math.round(s.amp * fall * (i & 1 ? -1 : 1)) * k / 2, Math.round(s.amp * 0.5 * fall * ((i >> 1) & 1 ? 1 : -1)) * k / 2]; }
  function shadowW(c, x, w) { c.fillStyle = 'rgba(10,6,14,0.45)'; c.fillRect(Math.round(x - w / 2), 127, w, 2); c.fillRect(Math.round(x - w / 2 + 3), 129, w - 6, 1); }
  /* a clip may darken or flash its whole frame (Skyfire's nightfall, Lantern Snuff's blackout). Two pixels of the drawn clip (sky, deck) against
     the plain palette give that veil's colour and strength; the same veil goes over the world around the clip, so no box shows. */
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var LABX = null;
  function clipVeil() {
    try { LABX = LABX || document.getElementById('lab').getContext('2d'); var p = E.PAL[pal()], b1 = hex(p.sky), b2 = hex(p.under), sa = 0.45 * S.storm; b1 = [b1[0] * (1 - sa) + 8 * sa, b1[1] * (1 - sa) + 10 * sa, b1[2] * (1 - sa) + 28 * sa]; var d1 = LABX.getImageData(4, 50, 1, 1).data, d2 = LABX.getImageData(4, 561, 1, 1).data, num = 0, den = 0, q;
      for (q = 0; q < 3; q++) { num += (d1[q] - d2[q]) * (b1[q] - b2[q]); den += (b1[q] - b2[q]) * (b1[q] - b2[q]); }
      var keep = clamp(num / den, 0, 1), a = 1 - keep; if (a < 0.08) return null; var o = [];
      for (q = 0; q < 3; q++) o.push(Math.round(clamp(((d1[q] - b1[q] * keep) + (d2[q] - b2[q] * keep)) / 2 / a, 0, 255)));
      return 'rgba(' + o.join(',') + ',' + a.toFixed(2) + ')'; } catch (e) { return null; }
  }
  function drawWorld() {
    var c = cam(), X = WL, inClip = !!S.clip, i; X.setTransform(1, 0, 0, 1, -c.wx0, -c.wy0);
    drawBg(X, c.wx0, c.wx0 + c.lw, c.wy0, c.wy0 + c.lh, pal());
    S.cracks = S.cracks.filter(function (f) { return S.g - f.born < f.life; });
    if (!inClip) S.cracks.forEach(function (f) { var a = S.g - f.born; E.FXT.crack(X, f, a, a / f.life, S.g); });
    S.scorch = S.scorch.filter(function (q) { return S.g - q.born < 4000; });
    if (!inClip) S.scorch.forEach(function (q) { var al = 0.6 * (1 - (S.g - q.born) / 4000); X.fillStyle = 'rgba(12,6,8,' + al.toFixed(2) + ')'; X.fillRect(q.x - 10, 127, 20, 2); X.fillRect(q.x - 7, 129, 14, 1); X.fillRect(q.x - 6, 126, 12, 1); });
    if (!inClip) S.shots.forEach(function (q) { var u = clamp((S.g - q.born) / q.dur, 0, 1), sx = q.x0 + (q.x1 - q.x0) * u, sy = q.y0 + (q.y1 - q.y0) * u - Math.sin(u * Math.PI) * (q.arc || 0);
      if (q.mark && (Math.floor(S.g / 80) & 1)) { X.fillStyle = '#E8402C'; X.fillRect(Math.round(q.x1 - 8), 127, 16, 1); X.fillRect(Math.round(q.x1 - 5), 129, 10, 1); }
      if (q.kind === 'wave') E.FXT.arc(X, { x: sx + 12, y: 126 - 10, r: 12, a0: 2.2, a1: 4.1, th: 4, life: 400, col: '#FF5A4A', edge: '#FFE0C0', deep: '#7A1622' }, 70, 0.2);
      else { X.fillStyle = COL.ink; X.fillRect(Math.round(sx) - 3, Math.round(sy) - 3, 6, 6); X.fillStyle = q.col; X.fillRect(Math.round(sx) - 2, Math.round(sy) - 2, 4, 4); } });
    var bf = S.boss && S.boss.foe; if (bf && !inClip && bf.st === 'tell' && bf.move === 'bell' && (Math.floor(S.g / 80) & 1)) { var mx = bf.tgt && !bf.tgt.down ? bf.tgt.x : KN.heroX; X.fillStyle = '#E8402C'; X.fillRect(mx - 8, 127, 16, 1); X.fillRect(mx - 5, 129, 10, 1); }   // the bell's ground mark
    var wf = winder(); if (wf && !inClip) { var big = wf.big, u = wf.u, w = big ? 44 + 30 * u : 30 + 10 * u;
      X.fillStyle = (Math.floor(S.g / 90) & 1) ? '#E8402C' : '#7A1622'; if (big) X.fillRect(30, 126, Math.round(86 + 10 * u), 3 + Math.round(3 * u)); else X.fillRect(Math.round(KN.heroX - w / 2), 126, Math.round(w), 2 + Math.round(u)); }   // the slam's red zone covers crew and captain
    var inC = inClip ? S.clip.list.map(function (it) { return it.f; }) : [];
    var fs = S.foes.slice().reverse();
    if (!inClip) fs.forEach(function (f) { if (!f.dead) { X.save(); X.translate(0, f.dy); shadowW(X, f.x + f.kb - f.off - 2, f.tier === 'boss' ? 40 : 22); X.restore(); } });
    fs.forEach(function (f) {
      if (inClip && (inC.indexOf(f) >= 0 || f.x < 262)) return; if (f.dead && f.dead.inClip) return;
      var p = foePose(f), mode = '', ha = S.g - f.hitT;
      if (ha >= 0 && ha < 50 && !f.dead) mode = 'tint:#FFE8C8:0.45';
      var stg = f.tier === 'boss' && S.boss ? S.boss.seg : 0, outl = null;
      if (stg === 1 && !mode) mode = 'tint:#FF8A2C:0.14'; if (stg >= 2 && !mode) mode = 'tint:#FF3A2A:0.2'; if (stg >= 2 && !f.dead) outl = (Math.floor(S.g / 140) & 1) ? '#FF3A2A' : '#7A1622';   // each stage he looks more dangerous
      if (f.tier === 'boss' && f.st === 'recover' && !f.dead) mode = 'tint:#C8F4FF:0.25';   // open
      if ((f.st === 'wind' || f.st === 'dash' || f.st === 'tell' || f.st === 'leap' || f.st === 'step1' || f.st === 'step2') && !f.dead && (Math.floor(S.g / 80) & 1)) mode = f.skill && f.st === 'wind' ? 'tint:#FF9A1F:0.45' : 'tint:#FF3A2A:0.35';
      E.fig(X, f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip === undefined ? true : p.flip, sx: p.sx, sy: p.sy, rot: p.rot, mode: mode, outline: outl });
    });
    if (!inClip) {
      if (S.rollM) { var rt = S.rollM.t, al = rt < 200 ? rt / 200 : rt > KN.rollMs - 300 ? Math.max(0, (KN.rollMs - rt) / 300) : 1; for (i = 0; i < 3; i++) { X.fillStyle = 'rgba(255,' + (210 - i * 30) + ',60,' + (0.18 * al + 0.05 * ((Math.floor(S.g / 60) + i) & 1)).toFixed(2) + ')'; X.fillRect(KN.heroX - 14 + i * 3, c.wy0, 28 - i * 6, 126 - c.wy0); }
        X.fillStyle = COL.pale; for (i = 0; i < 8; i++) { var py = 126 - ((S.g * 0.09 + i * 23) % 120); X.fillRect(KN.heroX - 12 + (i * 7) % 24, Math.round(py), 1, 3); } }
      var hp = heroPose(), h = S.hero; shadowW(X, hp.x, 22);
      var hm = (S.g - h.hurtT < 70) ? 'tint:#FF5A4A:0.45' : '';
      E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, sx: hp.sx, sy: hp.sy, flip: hp.flip, trail: hp.trail || E.TRAIL, mode: hm, outline: h.lastStand && (Math.floor(S.g / 160) & 1) ? '#FFD23C' : h.lastStand ? '#FF9A1F' : null });
      S.waves.forEach(function (w) { E.FXT.arc(X, { x: w.x - 12, y: 126 - 30, r: w.crit ? 18 : 14, a0: -1.15, a1: 1.15, th: w.crit ? 7 : 5, life: 400, col: w.crit ? '#FF8A5A' : '#5FD4FF', edge: '#FFFFFF', deep: w.crit ? '#7A1622' : '#2A6FB0' }, 70, 0.2); });
      S.fx = S.fx.filter(function (f) { return S.g - f.born < f.life; });
      S.fx.forEach(function (f) { var a = S.g - f.born, fn = E.FXT[f.type]; if (fn) fn(X, f, a, a / f.life, S.g); });
    } else S.fx = S.fx.filter(function (f) { return S.g - f.born < f.life; });
    X.setTransform(1, 0, 0, 1, 0, 0);
  }
  function drawOverlay() {   // the crew stand over a pasted clip too
    var c = cam(), X = OV; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, c.lw, c.lh); X.setTransform(1, 0, 0, 1, -c.wx0, -c.wy0);
    S.crew.forEach(function (m, i) { var h = E.mateH(m.id), sa = S.g - m.shot;
      if (S.mate && S.mate.c === m) { var p = matePose(m); X.fillStyle = 'rgba(10,6,14,0.4)'; X.fillRect(Math.round(p.x - 6), 127, 12, 1); E.fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, sx: p.s, sy: p.s, rot: p.rot }); return; }
      if (m.down) { E.fig(X, h, { anim: 'hit', tick: 2, x: m.x - 4, y: 122, sx: 0.5, sy: 0.5, rot: -1.5 }); return; }   // knocked flat until the next wave
      var pushedNow = S.phase === 'pushed', px = m.x, hu = (S.g - m.hopT) / 320, py = 121 - (hu >= 0 && hu < 1 ? Math.round(Math.sin(hu * Math.PI) * 7) : 0), braced = S.g < S.brace || S.g - S.gust < 600;
      if (pushedNow) { var u = clamp((S.g - S.pushT) / KN.pushedMs, 0, 1); px = m.x + Math.round((i ? 8 : 16) * Math.sin(u * Math.PI)); }
      X.fillStyle = 'rgba(10,6,14,0.4)'; X.fillRect(px - 5, 122, 10, 1);
      var md = S.g - m.hurtT < 70 ? 'tint:#FF5A4A:0.45' : '';
      if (sa >= 0 && sa < 320 && !S.clip) E.fig(X, h, { anim: 'attack', tick: Math.min(P.len(h, 'attack') - 1, 2 + Math.floor(sa / 45)), x: px, y: py, sx: 0.5, sy: 0.5, mode: md });
      else E.fig(X, h, { anim: pushedNow ? 'walkin' : 'idle', tick: Math.floor(S.g / (pushedNow ? 70 : 110) + i * 3) % 8, x: px, y: py, sx: braced ? 0.53 : 0.5, sy: braced ? 0.46 : 0.5, mode: md }); });
    var q, st = S.storm;
    if (st > 0.05) { X.fillStyle = 'rgba(170,195,235,' + (0.34 * st).toFixed(2) + ')'; for (q = 0; q < 54; q++) { var rx = c.wx0 + c.lw - ((q * 53 + S.g * 0.16) % (c.lw + 30)), ry = c.wy0 + ((q * 37 + S.g * 0.42) % 132); X.fillRect(Math.round(rx), Math.round(ry), 1, 4); X.fillRect(Math.round(rx) - 1, Math.round(ry) + 4, 1, 2); } }   // rain, low contrast
    S.bolts = S.bolts.filter(function (b) { return S.g - b.born < 170; });
    S.bolts.forEach(function (b) { var ly = c.wy0, lx = b.x + 14; while (ly < 126) { var nx = b.x + (((ly * 7 + b.x) % 9) - 4) * (126 - ly > 12 ? 1 : 0), ny = Math.min(126, ly + 9); X.fillStyle = '#FFF4A0'; X.fillRect(Math.min(lx, nx) - 1, ly, Math.abs(nx - lx) + 3, 2); X.fillRect(nx - 1, ly, 3, ny - ly); X.fillStyle = '#FFFFFF'; X.fillRect(nx, ly, 1, ny - ly); lx = nx; ly = ny; } X.fillStyle = '#FFFFFF'; X.fillRect(b.x - 5, 125, 11, 2); });   // lightning on the deck: only with his slam or a stage change
    var ga = S.g - S.gust; if (ga >= 0 && ga < 600) { X.fillStyle = 'rgba(255,244,216,0.55)'; for (q = 0; q < 12; q++) { var gx = 250 - ga * 0.55 - q * 19 + (q % 3) * 40, gy = 62 + (q * 23) % 60; X.fillRect(Math.round(gx), gy, 16 + (q % 4) * 5, 1); } }   // his roar pushes a wind across the deck
    S.tracers = S.tracers.filter(function (t) { return S.g - t.born < 90; });
    if (!S.clip) S.tracers.forEach(function (t) { var a = (S.g - t.born) / 90, n = 14; X.fillStyle = t.col || COL.pale; for (var q = 0; q < n; q++) { var u = a * 0.6 + q / n * 0.4; if (u > 1) break; X.fillRect(Math.round(t.x0 + (t.x1 - t.x0) * u), Math.round(t.y0 + (t.y1 - t.y0) * u), 2, 1); } });
    X.setTransform(1, 0, 0, 1, 0, 0);
  }
  function txt(s, x, y, size, col, align) {
    V.font = Math.round(size) + "px 'Jersey 25', monospace"; V.textAlign = align || 'center'; V.textBaseline = 'middle';
    V.lineJoin = 'round'; V.lineWidth = Math.max(5, size / 6); V.strokeStyle = '#140C1C'; V.strokeText(s, x, y); V.fillStyle = col; V.fillText(s, x, y);
  }
  function bar(x, y, w, h, u, gu, col, back, edge) {
    V.fillStyle = '#140C1C'; V.fillRect(x - 3, y - 3, w + 6, h + 6); V.fillStyle = back; V.fillRect(x, y, w, h);
    V.fillStyle = '#FFF4D8'; V.fillRect(x, y, Math.round(w * clamp(gu, 0, 1)), h);
    V.fillStyle = col; V.fillRect(x, y, Math.round(w * clamp(u, 0, 1)), h); V.fillStyle = edge; V.fillRect(x, y, Math.round(w * clamp(u, 0, 1)), Math.max(2, Math.round(h / 4)));
  }
  function barGeo(f) { var k = S.kNow, w = Math.round(30 * k - 34), h = 10, p; if (f.tier === 'fodder') w = Math.round(w * 0.72); if (f.tier === 'elite') h = 14;
    if (f.tier === 'boss') { w = Math.round(46 * k); p = toS(f.bx - 3, 126); return { x: Math.round(p.x - w / 2), y: Math.round(p.y + 14), w: w, h: 14, cx: p.x }; }   // the boss's small bar lies on the deck at his feet: the sky over his hat stays free (the HUD carries his big bar)
    p = toS(f.bx - 3, 126 - f.head); return { x: Math.round(p.x - w / 2), y: Math.round(Math.max(150, p.y)), w: w, h: h, cx: p.x }; }
  function overheads() {
    var re = rightEdge() - 6, k = S.kNow, blink = Math.floor(S.g / 130) & 1, b = S.boss;
    S.foes.forEach(function (f) { if (f.dead || f.st === 'leave' || f.bx > re) return; var g = barGeo(f), low = f.finish, brk = f.tier === 'boss' && low;
      if (f.tier === 'elite') { V.fillStyle = '#FFD23C'; V.fillRect(g.x - 6, g.y - 6, g.w + 12, g.h + 12); V.fillStyle = '#7A3FD0'; V.fillRect(g.x - 4, g.y - 4, g.w + 8, g.h + 8); }   // the elite's plate: gold and violet
      bar(g.x, g.y, g.w, g.h, f.hp / f.max, f.gh / f.max, brk ? (blink ? '#FFD23C' : '#FFF4A0') : low ? (blink ? '#FF9A8A' : '#E8402C') : '#E8402C', '#3A0A12', brk ? '#FFFFFF' : low && blink ? '#FFFFFF' : '#FF8A70');
      if (f.tier === 'boss') { V.fillStyle = '#140C1C'; for (var q = 1; q < KN.bossSegs; q++) V.fillRect(g.x + Math.round(g.w * q / KN.bossSegs) - 2, g.y, 4, g.h); } });
    if (b && b.breakOpen && !S.clip && !b.foe.dead) { var bp = toS(b.foe.bx + 46, 126 - 92); txt('BREAK', Math.min(1170, bp.x), Math.max(124, bp.y), 9 * k + 14, blink ? '#FFFFFF' : '#FFD23C'); }
    S.crew.forEach(function (m) { if (m.down || m.hp >= m.max) return; var cp = toS(m.x, 121 - 33), cw = Math.round((30 * k - 34) / 2); V.fillStyle = '#140C1C'; V.fillRect(Math.round(cp.x - cw / 2) - 2, Math.round(cp.y) - 2, cw + 4, 9); V.fillStyle = '#123A24'; V.fillRect(Math.round(cp.x - cw / 2), Math.round(cp.y), cw, 5); V.fillStyle = '#4ADE6A'; V.fillRect(Math.round(cp.x - cw / 2), Math.round(cp.y), Math.round(cw * m.hp / m.max), 5); });   // a crew mate's thin bar, only once he is hurt
    // the captain: a small bar over his head, the warning mark, his one word
    var h = S.hero, hs = toS(KN.heroX - 2, 126 - 66), bw = Math.round(22 * k), bx = Math.round(hs.x - bw / 2), by = Math.round(Math.max(150, hs.y));
    bar(bx, by, bw, 10, h.hp / h.max, h.gh / h.max, h.lastStand ? '#FFD23C' : '#4ADE6A', '#123A24', h.lastStand ? '#FFF4A0' : '#B8F07C');
    var wf = winder(); if (wf && !S.clip) { var big = wf.big, u = wf.u; txt('!', bx + bw + (big ? 30 : 20), by + 4, (big ? 80 : 44) + 16 * u, '#FF4A3A'); }
    var hw = S.hword; if (hw) { var a = S.g - hw.born; if (a >= hw.dur) S.hword = null; else if (!(a > hw.dur - 150 && (Math.floor(a / 45) & 1))) { var sc = a < 70 ? 1.3 - 0.3 * a / 70 : 1; var fs = (5 * k + 8) * sc; V.font = Math.round(fs) + "px 'Jersey 25', monospace"; var tw = V.measureText(hw.s).width; if (tw + 12 > bx - 16) txt(hw.s, 10, Math.max(118, by - 30), fs, hw.col, 'left'); else txt(hw.s, bx - 16, Math.max(118, by + 4), fs, hw.col, 'right'); } }   // left of his bar, over the crew's heads: never on a number
  }
  function numbers() {
    var k = S.kNow; S.nums = S.nums.filter(function (n) { return S.g - n.last < 700; });
    S.nums.forEach(function (n) { var a = S.g - n.born, la = S.g - n.last, ba = S.g - n.bump; if (la > 560 && (Math.floor(la / 40) & 1)) return;
      var t = n.t; if (!n.hero && t && !t.dead && t.bx !== undefined) n.wx = t.bx;
      var sc = ba < 60 ? 1.3 : ba < 120 ? 1.12 : 1, size = (26 + 3 * k) * n.size * sc, rise = 10 * eo(a / 200);
      if (n.hero) { var hs = toS(KN.heroX - 2, 126 - 54);   /* above the crew's own small numbers */ txt('-' + n.v, hs.x - 14 * k - 20, clamp(hs.y - rise, 120, 500), size, n.col, 'right'); return; }
      if (t && t.tier === 'boss') { var bp = toS(n.wx + 46, 126 - 52); txt(String(n.v), Math.min(1170, bp.x), bp.y - rise, size, n.col); return; }   // the boss's numbers stand beside him
      var p = toS(n.wx - 3, 126 - (t && t.head || 64)); txt(String(n.v), clamp(p.x, 60, 1220), Math.max(128, Math.max(150, p.y) - (n.size >= 2 ? 34 : 24) - rise), size, n.col); });
  }
  function render() {
    var c = cam(), so = shakeOff(), k = c.k;
    V.setTransform(1, 0, 0, 1, 0, 0); V.imageSmoothingEnabled = false;
    drawWorld(); V.drawImage(wl, 0, 0, c.lw, c.lh, c.ox + so[0], c.oy + so[1], c.lw * k, c.lh * k);
    if (S.clip) { E.S.t = S.clip.t; E.S.clip = S.clip.c; E.draw(); E.S.clip = null; var veil = clipVeil(); if (veil) { V.fillStyle = veil; V.fillRect(0, 0, 1280, 720); } V.drawImage(document.getElementById('lab'), 0, 0, 1280, 720, KN.hxS - KN.heroX * k + so[0], KN.gyS - 126 * k + so[1], 256 * k, 144 * k); }
    drawOverlay(); V.drawImage(ovl, 0, 0, c.lw, c.lh, c.ox + so[0], c.oy + so[1], c.lw * k, c.lh * k);
    var fl = S.flash; if (fl) { var fa = S.g - fl.born; if (fa >= fl.ms) S.flash = null; else { V.fillStyle = 'rgba(' + fl.col + ',' + (0.32 * (1 - fa / fl.ms)).toFixed(2) + ')'; V.fillRect(0, 0, 1280, 720); } }
    var ed = S.edge; if (ed) { var ea = S.g - ed.born; if (ea >= 380) S.edge = null; else { var al = ed.a * (1 - ea / 380); for (var q = 0; q < 4; q++) { V.fillStyle = 'rgba(232,40,30,' + (al * (1 - q / 4) * 0.5).toFixed(3) + ')'; var m = 14 + q * 14; V.fillRect(0, 92, m, 424); V.fillRect(1280 - m, 92, m, 424); V.fillRect(0, 92, 1280, m * 0.6); V.fillRect(0, 516 - m * 0.6, 1280, m * 0.6); } } }   // the red edge: how hard he was hit
    overheads(); numbers();
  }

  /* ------------------------------------------------------------ the contract */
  function state() {
    var h = S.hero, b = S.boss;
    return { t: Math.round(S.g) / 1000, phase: S.rollM ? 'roll' : S.phase, sea: S.sea, wave: Math.max(1, S.wave), bossIn: (5 - (Math.max(1, S.wave) % 5)) % 5, best: S.best, coins: S.coins, lv: S.lv, xp: S.xp, xpMax: S.xpMax,
      hero: { hp: Math.round(h.hp), max: h.max, lastStand: !!h.lastStand }, auto: S.auto, speed: S.speed, size: S.size, waveMode: S.waveMode,
      cards: cards.map(function (c) { return { slot: c.slot, name: c.name, word: c.word, key: c.key, charge: c.charge, ready: c.ready, finish: !!c.finish, queued: c.queued, isNew: c.isNew }; }),
      boss: b ? { name: b.name, hp: Math.round(b.foe.hp), max: b.foe.max, segs: KN.bossSegs, seg: b.seg, breakOpen: b.breakOpen } : null,
      roll: { unlocked: S.rollUnlocked, cost: rollCost(), canAfford: S.coins >= rollCost() }, goal: S.goal, clip: S.clip && S.clip.card >= 0 ? { card: S.clip.card } : null };
  }
  function setSize(n) { n = clamp(n | 0, 1, 3); S.size = n; S.kT = S.boss ? Math.max(3, baseK() - 1) : baseK(); }
  var SL = window.SLICE = {
    ready: false, insets: { top: 92, bottom: 204 }, knobs: KN,
    state: state, tap: tap, roll: roll,
    setAuto: function (b) { S.auto = !!b; }, setSpeed: function (n) { S.speed = n === 2 ? 2 : 1; }, setSize: setSize, setWaveMode: function (s) { S.waveMode = s === 'drip' ? 'drip' : 'together'; },
    on: function (n, f) { (LIS[n] = LIS[n] || []).push(f); }, log: function () { return LOG.slice(); },
    secondsLeft: function (i) { var c = cards[i]; return c ? Math.max(0, (1 - c.charge) * c.d.sec) : 0; },
    test: {
      hurt: function (n) { hurtHero(n, {}); },
      secondwind: function () { S.swUsed = false; hurtHero(Math.max(1, S.hero.hp - Math.round(S.hero.max * 0.1)), {}); },
      pushed: function () { S.swUsed = true; S.hero.hp = 0; pushed(); },
      coins: function (n) { coin(n, KN.slots[0], 126 - 40); }, fast: function (k) { FAST = Math.max(0.1, k); },
      boss: function () { var b = S.boss; return b ? { st: b.foe.st, move: b.foe.move, seg: b.seg, brk: b.breakOpen, hp: b.foe.hp } : null; }, crew: function () { return S.crew.map(function (c) { return { hp: c.hp, down: c.down }; }); }, clipInfo: function () { return S.clip ? { death: S.clip.death, t: S.clip.t, dieT: S.clip.dieT, end: S.clip.end } : null; },
      jump: function (w) { if (S.clip) return false; S.foes = []; S.boss = null; S.atk = null; S.phase = 'fight'; S.kT = baseK(); S.wave = Math.max(0, w - 1); S.sea = 1 + Math.floor((w - 1) / 5); S.waveLive = false; S.nextAt = S.g + 1; return true; },
      errors: function () { return ERR.slice(); }, stats: function () { return { minFight: S.stat.minFight, minBoss: S.stat.minBoss, fps: fps(), frameMax: FT.length ? Math.max.apply(null, FT) : 0 }; },
      resetStats: function () { S.stat = { minFight: 1, minBoss: 1 }; FT = []; }, foes: function () { return S.foes.map(function (f) { return { id: f.id, tier: f.tier, hp: f.hp, max: f.max, x: f.x, st: f.st, dead: !!f.dead, finish: f.finish }; }); }
    }
  };
  function fps() { if (FT.length < 5) return 0; var s = 0; FT.forEach(function (v) { s += v; }); return Math.round(10000 / (s / FT.length)) / 10; }

  /* ------------------------------------------------------------ boot: the fight runs as soon as the sprites exist; no stand-in scene */
  var last = 0;
  function frame(now) {
    var dtR = last ? now - last : 16; last = now; FT.push(dtR); if (FT.length > 600) FT.shift(); dtR = Math.min(120, dtR);
    try { var total = dtR * S.speed * FAST, n = 0; while (total > 0.01 && n++ < 40) { var st = Math.min(33, total); step(st); total -= st; } render(); }
    catch (e) { ERR.push(String(e && e.stack || e)); if (ERR.length <= 3) console.error(e); S.stop = 0; if (S.clip) { try { E.S.clip = null; S.clip = null; } catch (e2) { /* keep running */ } } }
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', function () { last = 0; });
  function warm() {
    var jobs = [], ids = [];
    ['fodder', 'regular', 'elite'].forEach(function (t) { KN.tier[t].ids.forEach(function (id) { ids.push(E.foeH(id)); }); }); ids.push(E.bossH('brasswick'));
    ids.forEach(function (h) { ['walkin', 'idle', 'hit', 'windup', 'attack', 'stagger'].forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, true]); }); });
    S.crew.forEach(function (m) { var h = E.mateH(m.id); ['idle', 'attack'].forEach(function (an) { for (var i = 0; i < P.len(h, an); i++) jobs.push([h, an, i, false]); }); });
    var i = 0; (function go() { var t0 = performance.now(); try { while (i < jobs.length && performance.now() - t0 < 6) { var j = jobs[i++]; E.spr(j[0], j[1], j[2], j[3], undefined, ''); } } catch (e) { i = jobs.length; } if (i < jobs.length) setTimeout(go, 40); })();
  }
  function start() {
    COL = E.COL; E.PAL.slicedawn = DAWN; S.started = true; S.wave = 1; spawnWave(); SL.ready = true;
    if (document.fonts && document.fonts.load) { try { document.fonts.load("40px 'Jersey 25'"); } catch (e) { /* the fallback font draws */ } }
    requestAnimationFrame(frame); setTimeout(warm, 300);
  }
  window.PEOPLE.ready(function () { P = window.PEOPLE; try { if (window.M1CAST) window.M1CAST.install(); } catch (e) { ERR.push('m1: ' + e); } E.boot(function () {}); start(); });
})();
