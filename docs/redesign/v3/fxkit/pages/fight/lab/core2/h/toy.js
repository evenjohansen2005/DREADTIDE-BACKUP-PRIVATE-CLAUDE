/* FIGHT CORE 2, VARIANT H "STATES" (brief 062 + addendum entry 93). One idea: big status words and visible states.
   SOAKED (blue), BURNING (orange), FROZEN (ice), WEAK (violet). One card SETS a state, another CASHES it in:
     FLOOD (fruit, s3 Bilge Flood)  sets SOAKED on everyone and floods the deck (new arrivals get soaked too); on BURNING foes -> STEAM -> WEAK
     SMOKE (style, s2 Smoke Fan)    sets BURNING on everyone;                                               on SOAKED foes  -> STEAM -> WEAK
     KEEL  (weapon, s1 Keel Breaker) heavy hit + WEAK on the target;                                        on FROZEN foes  -> SHATTER (x3 on every frozen foe)
     WIRE  (ultimate, s3 Live Wire) big hit;                                                                on SOAKED foes  -> CHAIN (x3, a bolt jumps to every soaked foe)
     ICE   (s3 Black Ice, the NEW skill after the first boss, lands on the STYLE card) sets FROZEN;      on SOAKED foes  -> FROZEN SOLID (x2, longer)
   WEAK = takes x1.5 from everything. Cards show the colour of the state they set (corner diamond) and light up with "x3" when a cash-in is live.
   Engine: the dojo engine (unchanged) renders ONE endless live clip; foes are drawn by this file (so states can tint them); card skills play the
   swarm clips themselves (target swapped in, other foes painted frozen behind), hit-only (death removed) or as a full FINISHER. Knobs in KN. */
(function () {
  'use strict';
  var KN = {
    sizes: [0.524, 0.628, 0.785],      // camera zoom: hero 20 / 24 / 30 % of the screen height (hero = 55 art px)
    sizeDefault: 1,
    anchor: [150, 126, 640, 478],       // world point (x, y) shown at screen (x, y)
    heroHp: 1000, swing: 380, heroDmg: [100, 134], crit: 0.12, regen: 220, secondWind: 0.15,
    foeAtk: [1800, 2600], foeWind: 650, foeDmg: [38, 62],
    types: { fodder: { ids: ['m1_powder', 'm1_tin'], hp: 190, coins: 2 }, normal: { ids: ['m1_brawler', 'm1_kelp', 'm1_swinger', 'm1_diver'], hp: 340, coins: 3 }, elite: { ids: ['m1_barnacle'], hp: 1000, coins: 8 } },
    waves: [['normal', 'fodder', 'normal'], ['fodder', 'normal', 'fodder', 'normal'], ['normal', 'normal', 'fodder', 'normal'], ['fodder', 'elite', 'normal', 'fodder']],
    slots: [136, 172, 208], heroX: 100, maxOn: 3,
    autoDelay: 1500, finishAt: 0.32,
    states: { SOAKED: { col: '#5FD4FF', dark: '#1B4E8A', ms: 9000 }, BURNING: { col: '#FF8A2C', dark: '#7A1622', ms: 6000, tick: 500, dot: 38 }, FROZEN: { col: '#C8F4FF', dark: '#2A6FB0', ms: 5000 }, WEAK: { col: '#C9A0FF', dark: '#3A1E6C', ms: 7000, mult: 1.5 } },
    floodMs: 9000,
    boss: { hp: 4500, every: 5200, dmg: 230, x: 192, finishAt: 0.2 },
    cards: {
      keel: { name: 'KEEL BREAKER', word: 'KEEL', slot: 'WEAPON', clip: 's1/keel', cd: 11000, dmg: 560, splash: 0, sets: 'WEAK', cashes: 'FROZEN', first: 5200 },
      smoke: { name: 'SMOKE FAN', word: 'SMOKE', slot: 'STYLE', clip: 's2/smokefan', cd: 10000, dmg: 300, splash: 170, sets: 'BURNING', cashes: 'SOAKED', first: 7000 },
      flood: { name: 'BILGE FLOOD', word: 'FLOOD', slot: 'FRUIT', clip: 's3/bilge', cd: 12000, dmg: 260, splash: 160, sets: 'SOAKED', cashes: 'BURNING', first: 1500 },
      wire: { name: 'LIVE WIRE', word: 'WIRE', slot: 'ULTIMATE', clip: 's3/wire', cd: 16000, dmg: 640, splash: 130, sets: null, cashes: 'SOAKED', first: 7000 },
      ice: { name: 'BLACK ICE', word: 'ICE', slot: 'STYLE', clip: 's3/ice', cd: 12000, dmg: 280, splash: 160, sets: 'FROZEN', cashes: 'SOAKED', first: 3500 }
    },
    cashMult: 3, chainDmg: 460, reward: 'm6/sky_tear'
  };
  var E, P, COL, W = 256, H = 144, GY = 126, HX = 92;
  var LOG = [], errs = [];
  function now() { return performance.now(); }
  function log(e, v) { LOG.push({ t: +(now() / 1000).toFixed(2), e: e, v: v === undefined ? null : v }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ri(a, b) { return Math.round(rnd(a, b)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ------------------------------------------------------------------ state */
  var G = {
    mode: 'live', liveT: 0, g: 0, speed: 1, auto: true, size: KN.sizeDefault, sea: 1, wave: 1, waveQ: [], waveDone: false, nextWaveAt: 0,
    hero: { hp: KN.heroHp, x: 100, tx: 100, sw: null, nextSw: 0, hurtAt: -9999, kind: 0, swAt: -1 },
    foes: [], coins: 0, coinShown: 0, flyCoins: [], words: [], floodUntil: -1e9, boss: null, cur: null, queued: [], cards: [], kills: 0, nid: 1,
    fxs: [], ready: false, cardsOn: true
  };
  var live, view, V, ov, O, lab;

  /* ------------------------------------------------------------------ foes */
  var HCACHE = {};
  function figH(h) { if (HCACHE[h.id]) return HCACHE[h.id]; var c = E.spr(h, 'idle', 0, true), d = c.getContext('2d').getImageData(0, 0, 200, 150).data; for (var y = 0; y < 150; y++) for (var x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 0) return (HCACHE[h.id] = 130 - y); return 50; }
  function spawn(type, g, slotX) {
    var T = KN.types[type], id = T.ids[Math.floor(Math.random() * T.ids.length)], h = E.foeH(id), F = new E.Foe(h, slotX, g, 220);
    var f = { id: G.nid++, type: type, F: F, h: h, hp: T.hp, max: T.hp, x: slotX, st: {}, nextAtk: g + rnd(600, 1300), wind: null, strike: -9999, lastHit: -9999, dead: false, gone: false, coins: T.coins, burnTick: 0 };
    if (G.floodUntil > g) setState(f, 'SOAKED', g + 400, true);
    G.foes.push(f); return f;
  }
  function alive() { return G.foes.filter(function (f) { return !f.dead; }); }
  function front() { var a = alive().filter(function (f) { return G.g - f.F.enter > f.F.slide; }); a.sort(function (p, q) { return p.x - q.x; }); return a[0] || null; }
  function has(f, s, g) { return f.st[s] && f.st[s] > (g === undefined ? G.g : g); }
  function setState(f, s, g, quiet) {
    if (s === 'SOAKED' && has(f, 'BURNING', g)) { delete f.st.BURNING; f.st.WEAK = g + KN.states.WEAK.ms; return 'STEAM'; }
    if (s === 'BURNING' && has(f, 'SOAKED', g)) { delete f.st.SOAKED; f.st.WEAK = g + KN.states.WEAK.ms; return 'STEAM'; }
    if (s === 'FROZEN' && has(f, 'SOAKED', g)) { delete f.st.SOAKED; f.st.FROZEN = g + KN.states.FROZEN.ms * 1.6; f.frozePose = curPose(f, g); return 'SOLID'; }
    f.st[s] = g + KN.states[s].ms; if (s === 'FROZEN') f.frozePose = curPose(f, g); return s;
  }
  function mult(f) { return has(f, 'WEAK') ? KN.states.WEAK.mult : 1; }

  /* damage in live time. o: { size, crit, quiet, col, kb, launch } */
  function hurtFoe(f, amt, g, o) {
    o = o || {}; if (f.dead) return; amt = Math.round(amt * mult(f)); f.hp -= amt; f.lastHit = g;
    if (f.boss) { bossHit(amt, g, o); return; }
    var kill = f.hp <= 0, big = o.size || (o.crit ? 4 : 3);
    live.hit(f.F, g, { dmg: amt, size: big, kb: kill ? 0 : (o.kb || 3), stop: kill ? 70 : (o.crit ? 50 : 28), shake: kill ? 3 : o.crit ? 2 : 0, star: o.crit ? 13 : 8, sparks: o.crit ? 10 : 6, col: o.col || (o.crit ? COL.red : COL.gold), ncol: o.ncol, kill: kill, launch: [ri(220, 300), ri(-300, -220), 0], death: 'launch', white: 0, num: [10, -4], plate: o.crit ? 'burst' : undefined }); dedupe(f.F, g);
    log('hit', amt);
    if (kill) killFoe(f, g, o.finisher);
  }
  function dedupe(F, g) {   // one number per figure: a new hit replaces the one shown there
    var n = live.nums[live.nums.length - 1]; if (!n) return; live.nums = live.nums.filter(function (q) { return q === n || q.g0 < g - 700 || Math.abs(q.x - n.x) > 12 || q.col !== n.col; }); }
  function killFoe(f, g, fin) {
    f.dead = true; f.deadAt = g; G.kills++; log('kill', f.type);
    var p = f.F.posAt(g); burstCoins(p.x, p.y - 30, fin ? f.coins * 4 + 6 : f.coins, fin);
    if (fin) { log('special', 'finisher'); word('FINISHER!', '#FFD23C', '#7A4A08'); }
  }

  /* ------------------------------------------------------------------ boss (THE HOARD, m2-bosses, drawn by its own painter into our world) */
  var HOARD, BDX = KN.boss.x - 250, BDY = GY - 160;
  function bossStart(g) {
    var F = new E.Foe(E.foeH('m1_brawler'), KN.boss.x, -1e7, 1); F.half = true;
    G.boss = { f: null, ph: 'in', t0: g, nextAtk: g + 3600, hit: false };
    var f = { id: G.nid++, boss: true, type: 'boss', F: F, hp: KN.boss.hp, max: KN.boss.hp, x: KN.boss.x - 30, st: {}, dead: false, lastHit: -9999, coins: 30 };
    G.boss.f = f; G.foes.push(f); G.hero.tx = 114;
    if (G.floodUntil > g) setState(f, 'SOAKED', g);
    log('boss_in', 'THE HOARD'); word('THE HOARD', '#FF6A5A', '#5A0A18', 1400);
    document.getElementById('bossbar').style.display = 'flex';
    var bf = document.getElementById('bface').getContext('2d'); bf.clearRect(0, 0, 20, 20); if (HOARD._pt) bf.drawImage(HOARD._pt, 0, 0);
  }
  function bossTb(g) {   // the hoard's own clock for a game time
    var b = G.boss; if (!b) return 0; var a = g - b.t0;
    if (b.ph === 'in') return 900 + Math.min(1700, a);
    if (b.ph === 'tell') return 3600 + Math.min(900, a);
    if (b.ph === 'throw') return 4500 + Math.min(1100, a);
    if (b.ph === 'dead') return 6650 + Math.min(1850, a);
    return 2600 + (a % 1000);
  }
  function bossUpdate(g) {
    var b = G.boss; if (!b) return; var a = g - b.t0;
    if (b.ph === 'in' && a >= 1700) { b.ph = 'idle'; b.t0 = g; }
    else if (b.ph === 'idle' && g >= b.nextAtk && !has(b.f, 'FROZEN')) { b.ph = 'tell'; b.t0 = g; word('!', '#FF4040', '#5A0A18', 700); }
    else if (b.ph === 'tell' && a >= 900) { b.ph = 'throw'; b.t0 = g; b.hit = false; }
    else if (b.ph === 'throw') { if (!b.hit && a >= 125) { b.hit = true; hurtHero(Math.round(KN.boss.dmg / (has(b.f, 'WEAK') ? 1.5 : 1)), g, true); } if (a >= 1100) { b.ph = 'idle'; b.t0 = g; b.nextAtk = g + KN.boss.every; } }
    else if (b.ph === 'dead' && a >= 1900 && !b.over) { b.over = true; bossOver(g); }
    if (b.ph === 'idle' && has(b.f, 'FROZEN')) b.nextAtk = Math.max(b.nextAtk, g + 1200);
    document.getElementById('bfill').style.width = Math.max(0, 100 * b.f.hp / b.f.max) + '%';
  }
  function bossHit(amt, g, o) {
    var b = G.boss; live.hit(b.f.F, g, { dmg: amt, size: o.crit ? 4 : 3, kb: 0, stop: o.crit ? 50 : 26, shake: o.crit ? 2 : 0, star: 11, sparks: 7, col: o.col || COL.gold, white: 0, sx: -12, sy: 10, num: [-14, 34] }); dedupe(b.f.F, g);
    log('hit', amt);
    if (b.f.hp <= 0 && !b.f.dead) bossDie(g);
  }
  function bossDie(g) { var b = G.boss; b.f.dead = true; b.ph = 'dead'; b.t0 = g; G.kills++; log('kill', 'boss'); log('boss_dead', 'THE HOARD'); word('BREAK!', '#FFE070', '#7A4A08', 1100); burstCoins(KN.boss.x, GY - 50, 30, true); }
  function bossOver(g) {
    document.getElementById('bossbar').style.display = 'none';
    G.foes = G.foes.filter(function (f) { return !f.boss; }); G.boss = null; G.hero.tx = KN.heroX;
    playReward();
  }

  /* ------------------------------------------------------------------ hero */
  function hurtHero(amt, g, big) {
    var h = G.hero; h.hp -= amt; h.hurtAt = g; log('hurt', amt);
    live.nums.push({ g0: g, x: h.x - 16, y: GY - 74, v: String(amt), s: big ? 4 : 3, col: '#FF6A5A', shade: COL.redD, life: 700 });
    live.shakes.push({ g: g, amp: big ? 4 : 2, dur: big ? 260 : 140, dir: 'x' });
    if (h.hp <= KN.heroHp * KN.secondWind) { h.hp = KN.heroHp; log('special', 'second_wind'); word('SECOND WIND', '#7CFF8A', '#1E6A3A', 1100); G.fxs.push({ k: 'wind', g: g }); }
  }
  function heroPose(g) {
    var h = G.hero;
    if (g - h.hurtAt < 220) return { anim: 'hit', tick: g - h.hurtAt < 110 ? 1 : 2, x: h.x - 3 };
    if (h.sw && g - h.sw.b < 330) return E.swing2(g, h.sw.b, { kind: h.sw.k, x: h.x, lunge: 8 });
    if (G.mode === 'live' && G.boss && G.boss.ph === 'dead') return { anim: 'victory', tick: Math.min(9, Math.floor((g - G.boss.t0) / 100)), x: h.x };
    return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: h.x };
  }
  function heroUpdate(g, dg) {
    var h = G.hero; if (Math.abs(h.tx - h.x) > 0.5) h.x += clamp(h.tx - h.x, -dg * 0.12, dg * 0.12);
    if (h.sw && !h.sw.done && g >= h.sw.b + 80) { h.sw.done = true; var t = h.sw.t; if (t && !t.dead) { var cr = Math.random() < KN.crit; hurtFoe(t, ri(KN.heroDmg[0], KN.heroDmg[1]) * (cr ? 2 : 1), g, { crit: cr }); } }
    if (g < h.nextSw || g - h.hurtAt < 220) return;
    var t2 = G.boss && !G.boss.f.dead && G.boss.ph !== 'in' ? G.boss.f : front();
    if (!t2 || Math.abs(h.x - h.tx) > 2) return;
    h.sw = { b: g, k: 'abc'[h.kind++ % 3], t: t2 }; h.nextSw = g + KN.swing;
  }

  /* ------------------------------------------------------------------ waves */
  function startWave(g) {
    G.waveQ = (KN.waves[(G.wave - 1) % 4] || KN.waves[0]).slice(); G.waveDone = false; log('wave', (G.sea - 1) * 5 + G.wave); plate();
    if (G.wave === 5) { G.waveQ = []; bossStart(g); }
  }
  function waveUpdate(g) {
    if (G.boss) return;
    var a = alive();
    if (G.waveQ.length && a.length < KN.maxOn && g >= (G.lastSpawn || -1e9) + 450) {
      G.lastSpawn = g; var s = spawn(G.waveQ.shift(), g, KN.slots[a.length]); s.x = s.F.x;   // queue behind the others (they move up by order)
    }
    // move up: everyone takes the nearest free slot toward the hero
    var al = alive().sort(function (p, q) { return p.x - q.x; }); al.forEach(function (f, i) { var tx = KN.slots[i]; if (f.x > tx) { f.x = Math.max(tx, f.x - 0.09 * 16); f.F.x = f.x; } });
    if (!G.waveQ.length && !a.length && !G.waveDone) { G.waveDone = true; G.nextWaveAt = g + 650; var h = G.hero; h.hp = Math.min(KN.heroHp, h.hp + KN.regen); G.fxs.push({ k: 'heal', g: g }); }
    if (G.waveDone && g >= G.nextWaveAt && G.mode === 'live') { G.wave++; startWave(g); }
  }
  function foeUpdate(g) {
    G.foes.forEach(function (f) {
      if (f.boss) return;
      if (f.dead) { if (g - f.deadAt > 1200) f.gone = true; return; }
      if (has(f, 'BURNING', g) && g >= f.burnTick) { if (f.burnTick) hurtFoe(f, KN.states.BURNING.dot, g, { size: 2, col: COL.orange, kb: 1 }); f.burnTick = g + KN.states.BURNING.tick; }
      if (f.dead) return;
      var entered = g - f.F.enter > f.F.slide; if (!entered) return;
      if (has(f, 'FROZEN', g)) { f.wind = null; f.nextAtk = Math.max(f.nextAtk, g + 600); return; }
      if (f.wind === null && g >= f.nextAtk && f.x <= KN.slots[1] + 1) f.wind = g;
      if (f.wind !== null && g - f.wind >= KN.foeWind) { f.wind = null; f.strike = g; f.nextAtk = g + rnd(KN.foeAtk[0], KN.foeAtk[1]); var d = ri(KN.foeDmg[0], KN.foeDmg[1]); if (has(f, 'WEAK', g)) d = Math.round(d * 0.6); if (f.type === 'elite') d *= 2; hurtHero(d, g); }
    });
    G.foes = G.foes.filter(function (f) { return !f.gone; });
  }

  /* ------------------------------------------------------------------ drawing foes (with their states) */
  function curPose(f, g) {
    var F = f.F, a = g - F.enter;
    if (a < F.slide) return { anim: 'walkin', tick: Math.floor(g / 45) & 3 };
    if (f.wind !== null && f.wind !== undefined) return { anim: 'windup', tick: Math.min(P.len(f.h, 'windup') - 1, Math.floor((g - f.wind) / 90)), wind: true };
    if (g - f.strike < 260) return { anim: 'attack', tick: Math.min(P.len(f.h, 'attack') - 1, 3 + Math.floor((g - f.strike) / 70)), dx: -10 };
    if (g - f.lastHit < 200) return { anim: 'hit', tick: g - f.lastHit < 100 ? 1 : 2 };
    return { anim: 'idle', tick: ((Math.floor(g / 100) + f.id * 3) % 8 + 8) % 8 };
  }
  function stateMode(f, g) {
    if (g - f.lastHit < 60) return 'tint:#FFF4D8:0.45';
    if (has(f, 'FROZEN', g)) return 'tint:#C8F4FF:0.55';
    if (has(f, 'WEAK', g)) return 'tint:#7A3FD0:0.38';
    if (has(f, 'BURNING', g)) return (Math.floor(g / 120) & 1) ? 'tint:#FF8A2C:0.42' : 'tint:#E8402C:0.3';
    if (has(f, 'SOAKED', g)) return 'tint:#2FA4C8:0.42';
    return '';
  }
  function topState(f, g) { var o = ['FROZEN', 'WEAK', 'BURNING', 'SOAKED']; for (var i = 0; i < o.length; i++) if (has(f, o[i], g)) return o[i]; return null; }
  function drawFoe(X, f, g, react) {
    var F = f.F, p = F.posAt(g), pose, x = p.x, y = p.y, mode = '', sx = 1, sy = 1;
    if (f.dead) { var da = g - f.deadAt; if (da > 900 || p.x > W + 40 || p.y < -60) return; pose = { anim: 'hurt_air', tick: 2 }; X.fillStyle = COL.pale; for (var i = 0; i < 4; i++) X.fillRect(Math.round(x - 14 - i * 7), Math.round(y - 30 + i * 6 + (da / 20) % 4), 8, 1); }
    else if (has(f, 'FROZEN', g)) pose = f.frozePose || { anim: 'idle', tick: 0 };
    else pose = curPose(f, g);
    if (react && !f.dead) { pose = { anim: 'hit', tick: 2 }; x += (Math.floor(react / 33) & 1) ? 1 : -1; mode = 'tint:#FFF4D8:0.5'; }
    if (!mode && !f.dead) mode = stateMode(f, g);
    if (pose.dx) x += pose.dx;
    if (!f.dead) { X.fillStyle = 'rgba(20,8,24,0.45)'; X.fillRect(Math.round(x) - 9, GY, 18, 2); X.fillRect(Math.round(x) - 6, GY + 2, 12, 1); }
    if (!f.dead && has(f, 'SOAKED', g)) { X.fillStyle = '#2FA4C8'; X.fillRect(Math.round(x) - 12, GY + 1, 24, 2); X.fillStyle = '#9FE8FF'; X.fillRect(Math.round(x) - 9, GY + 1, 8, 1); }
    E.fig(X, f.h, { anim: pose.anim, tick: pose.tick, x: x, y: y, flip: true, mode: mode, sx: sx, sy: sy });
    if (f.dead) return;
    var hh = figH(f.h), top = Math.round(y - hh);
    if (has(f, 'FROZEN', g)) { X.fillStyle = 'rgba(200,244,255,0.35)'; X.fillRect(Math.round(x) - 13, top - 3, 26, hh + 3); X.fillStyle = '#E8FBFF'; X.fillRect(Math.round(x) - 13, top - 3, 26, 1); X.fillRect(Math.round(x) - 13, top - 3, 1, hh + 3); X.fillRect(Math.round(x) + 12, top - 3, 1, hh + 3); X.fillStyle = '#FFFFFF'; X.fillRect(Math.round(x) - 9, top + 4, 1, 8); X.fillRect(Math.round(x) - 8, top + 3, 1, 4); }
    if (has(f, 'SOAKED', g)) { X.fillStyle = '#9FE8FF'; for (var d = 0; d < 3; d++) { var dy = ((g / 4 + d * 17 + f.id * 5) % 26); X.fillRect(Math.round(x) - 7 + d * 7, top + 6 + dy, 1, 2); } }
    if (has(f, 'BURNING', g)) { for (var k = 0; k < 4; k++) { var fy = (g / 6 + k * 9) % 14; X.fillStyle = k & 1 ? '#FFB03C' : '#FF5A2C'; X.fillRect(Math.round(x) - 8 + k * 5, top + 2 - fy, 2, 3); X.fillStyle = '#FFE070'; X.fillRect(Math.round(x) - 8 + k * 5, top + 4 - fy, 1, 1); } }
    if (has(f, 'WEAK', g)) { X.fillStyle = '#C9A0FF'; var ay = top - 2 + (Math.floor(g / 150) % 3); X.fillRect(Math.round(x) + 9, ay, 3, 4); X.fillRect(Math.round(x) + 8, ay + 4, 5, 1); X.fillRect(Math.round(x) + 9, ay + 5, 3, 1); X.fillRect(Math.round(x) + 10, ay + 6, 1, 1); }
    if (pose.wind) { var wa = g - f.wind, on = Math.floor(wa / 80) & 1; X.fillStyle = COL.ink; X.fillRect(Math.round(x) - 2, top - 16, 5, 11); X.fillStyle = on ? '#FF4040' : '#FFD0C0'; X.fillRect(Math.round(x) - 1, top - 15, 3, 6); X.fillRect(Math.round(x) - 1, top - 8, 3, 2); }
  }
  function bar(X, x, y, w, frac, col, flash) {
    x = Math.round(x - w / 2); y = Math.round(y); X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, w + 2, 5); X.fillStyle = '#3A1020'; X.fillRect(x, y, w, 3);
    X.fillStyle = flash ? '#FFF4D8' : col; X.fillRect(x, y, Math.max(0, Math.round(w * clamp(frac, 0, 1))), 3); X.fillStyle = 'rgba(255,255,255,0.35)'; X.fillRect(x, y, Math.max(0, Math.round(w * clamp(frac, 0, 1))), 1);
  }
  function drawBars(X, g, skip) {
    G.foes.forEach(function (f) { if (f.dead || f.boss || f === skip) return; var p = f.F.posAt(g), top = p.y - figH(f.h); var fin = f.hp / f.max <= KN.finishAt; bar(X, p.x, top - 7, 22, f.hp / f.max, fin ? '#FFD23C' : '#E8402C', fin && (Math.floor(g / 140) & 1)); });
    var h = G.hero, fr = h.hp / KN.heroHp; bar(X, h.x, GY - 55 - 8, 26, fr, fr < 0.35 ? '#E8402C' : '#3FBF5F', false);
  }
  function drawLabels(D, g, skip, lift) {   // state words + FINISH over heads, in 1280 space (the world is x5)
    D.save(); D.font = "46px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'top';
    G.foes.forEach(function (f) { if (f.dead || f === skip) return; var p = f.boss ? { x: KN.boss.x, y: GY } : f.F.posAt(g), y = (GY + 5) * 5 - (lift || 0), s = topState(f, g), fin = f.hp / f.max <= (f.boss ? KN.boss.finishAt : KN.finishAt);
      if (s) { D.fillStyle = COL.ink; D.fillText(s, p.x * 5 + 3, y + 3); D.fillStyle = KN.states[s].col; D.fillText(s, p.x * 5, y); y += 44; }
      if (fin && (Math.floor(g / 160) & 1)) { D.fillStyle = COL.ink; D.fillText('FINISH', p.x * 5 + 3, y + 3); D.fillStyle = '#FFD23C'; D.fillText('FINISH', p.x * 5, y); } });
    D.restore();
  }
  function drawBoss(X, g, tb) {
    if (!G.boss) return; X.save(); X.translate(BDX, BDY);
    try { HOARD.deck(X, tb, {}); if (tb < 2600 || tb >= 6650) HOARD.fx(X, tb, {}); } catch (e) { errs.push('boss ' + e); }
    X.restore();
    var b = G.boss, f = b.f;
    if (b.ph === 'tell') { var p = (g - b.t0) / 900; X.fillStyle = 'rgba(200,20,30,' + (0.2 + 0.25 * p).toFixed(2) + ')'; X.fillRect(40, GY - 1, KN.boss.x - 60, 6); X.fillStyle = Math.floor(g / 90) & 1 ? '#FF4040' : '#FFB0A0'; X.fillRect(40, GY - 1, KN.boss.x - 60, 1); X.fillRect(40, GY + 4, KN.boss.x - 60, 1); }
    var cx = KN.boss.x, top = GY - 92;
    if (has(f, 'SOAKED', g)) { X.fillStyle = '#9FE8FF'; for (var d = 0; d < 6; d++) X.fillRect(cx - 30 + d * 12, top + 20 + ((g / 4 + d * 13) % 60), 1, 3); X.fillStyle = '#2FA4C8'; X.fillRect(cx - 44, GY + 1, 88, 2); }
    if (has(f, 'BURNING', g)) for (var k = 0; k < 8; k++) { var fy = (g / 6 + k * 9) % 18; X.fillStyle = k & 1 ? '#FFB03C' : '#FF5A2C'; X.fillRect(cx - 34 + k * 9, top + 30 - fy, 2, 4); }
    if (has(f, 'FROZEN', g)) { X.fillStyle = 'rgba(200,244,255,0.35)'; X.fillRect(cx - 46, top + 6, 92, GY - top - 6); X.fillStyle = '#E8FBFF'; X.fillRect(cx - 46, top + 6, 92, 1); }
    if (has(f, 'WEAK', g)) { X.fillStyle = '#C9A0FF'; X.fillRect(cx + 40, top + 10 + (Math.floor(g / 150) % 3), 3, 5); }
  }
  function drawFlood(X, g, until) {
    if (until <= g) return; var left = until - g, a = left < 800 ? left / 800 : 1, x0 = 60;
    X.fillStyle = 'rgba(47,164,200,' + (0.55 * a).toFixed(2) + ')'; X.fillRect(x0, GY - 1, W - x0, 5);
    X.fillStyle = 'rgba(159,232,255,' + (0.8 * a).toFixed(2) + ')'; for (var i = 0; i < 12; i++) { var rx = x0 + ((i * 37 + g / 30) % (W - x0)); X.fillRect(Math.round(rx), GY - 1, 6, 1); }
  }
  function drawFxs(X, g) {
    G.fxs = G.fxs.filter(function (q) { return g - q.g < 900; });
    G.fxs.forEach(function (q) { var a = g - q.g, h = G.hero;
      if (q.k === 'heal' || q.k === 'wind') { X.fillStyle = q.k === 'wind' ? '#FFF4D8' : '#7CFF8A'; for (var i = 0; i < 6; i++) { var yy = GY - 10 - ((a / 12 + i * 11) % 50); X.fillRect(Math.round(h.x - 12 + i * 5), Math.round(yy), 1, 3); X.fillRect(Math.round(h.x - 13 + i * 5), Math.round(yy + 1), 3, 1); } }
    });
  }

  /* ------------------------------------------------------------------ the live clip */
  function makeLive() {
    live = new E.Clip('live', 'LIVE'); live.dur = 1e12;
    live.hero = function (g) { return heroPose(g); };
    live.bg = function () { return G.sea > 1 ? 'ember' : 'deck'; };
    live.paint = function (X, g, t, layer) {
      if (layer === 'back') { drawFlood(X, g, G.floodUntil); if (G.boss) drawBoss(X, g, bossTb(g)); G.foes.forEach(function (f) { if (!f.boss) drawFoe(X, f, g); }); }
      if (layer === 'front') { drawBars(X, g); drawFxs(X, g); }
      if (layer === 'hud') drawLabels(X, g);
    };
    window.S3.fin({ c: live }, 1e12, [], 0);
  }
  function E_D() { return lab.getContext('2d'); }
  function prune() {
    var g = G.g; live.fx = live.fx.filter(function (f) { return g - f.g0 < (f.life || 300) + 100; }); live.nums = live.nums.filter(function (n) { return g - n.g0 < (n.life || 600) + 100; });
    live.shakes = live.shakes.filter(function (s) { return g - s.g < 1500; }); G.foes.forEach(function (f) { if (f.F.hits.length > 12) f.F.hits = f.F.hits.slice(-6); });
  }

  /* ------------------------------------------------------------------ cards */
  var ICON = {
    keel: function (c) { c.fillStyle = '#7A4A08'; for (var i = 0; i < 20; i++) c.fillRect(6 + i, 24 - i, 4, 4); c.fillStyle = '#FFD23C'; for (i = 0; i < 20; i++) c.fillRect(7 + i, 24 - i, 2, 2); c.fillStyle = '#6B4428'; c.fillRect(4, 25, 6, 3); c.fillRect(2, 27, 3, 3); },
    smoke: function (c) { c.fillStyle = '#5A5068'; c.fillRect(4, 14, 24, 10); c.fillRect(8, 9, 10, 6); c.fillRect(17, 11, 8, 4); c.fillStyle = '#857A92'; c.fillRect(6, 15, 18, 4); c.fillRect(10, 10, 6, 3); c.fillStyle = '#FF8A2C'; c.fillRect(13, 22, 6, 6); c.fillStyle = '#FFE070'; c.fillRect(15, 23, 2, 3); },
    flood: function (c) { c.fillStyle = '#1B4E8A'; c.fillRect(2, 18, 28, 12); c.fillStyle = '#2FA4C8'; for (var x = 0; x < 28; x++) c.fillRect(2 + x, 14 + Math.round(3 * Math.sin(x / 3)), 1, 8); c.fillStyle = '#C8F4FF'; for (x = 0; x < 28; x += 2) c.fillRect(2 + x, 14 + Math.round(3 * Math.sin(x / 3)), 1, 1); },
    wire: function (c) { c.fillStyle = '#3A1E6C'; var p = [[18, 2], [10, 15], [16, 15], [8, 30], [24, 12], [17, 12], [22, 2]]; c.fillStyle = '#FFE070'; for (var i = 0; i < 14; i++) { c.fillRect(17 - i * 0.6, 2 + i, 5, 1); } for (i = 0; i < 15; i++) c.fillRect(16 - i * 0.5, 15 + i, 4, 1); c.fillRect(10, 14, 12, 2); c.fillStyle = '#FFFFFF'; c.fillRect(15, 6, 1, 4); },
    ice: function (c) { c.fillStyle = '#2A6FB0'; c.fillRect(6, 6, 20, 22); c.fillStyle = '#C8F4FF'; c.fillRect(8, 8, 16, 18); c.fillStyle = '#FFFFFF'; c.fillRect(10, 10, 2, 8); c.fillRect(12, 9, 3, 2); }
  };
  function buildCards() {
    var box = document.getElementById('cards'); box.innerHTML = '';
    ['keel', 'smoke', 'flood', 'wire'].forEach(function (id, i) { G.cards.push({ id: id, ch: KN.cards[id].cd - KN.cards[id].first, readyAt: null, uses: 0, el: null }); });
    G.cards.forEach(function (cd, i) {
      var el = document.createElement('div'); el.className = 'card'; el.innerHTML = '<canvas width="32" height="32"></canvas><div class="w"></div><div class="ch"><div></div></div><div class="veil"></div><div class="sets"></div><div class="cash"></div><div class="tap">TAP</div>';
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); tapCard(i, true); }); box.appendChild(el); cd.el = el; paintCard(cd);
    });
  }
  function paintCard(cd) { var k = KN.cards[cd.id], el = cd.el, c = el.querySelector('canvas').getContext('2d'); c.clearRect(0, 0, 32, 32); c.imageSmoothingEnabled = false; ICON[cd.id](c); el.querySelector('.w').textContent = k.word; var s = el.querySelector('.sets'); s.style.display = k.sets ? 'block' : 'none'; if (k.sets) s.style.background = KN.states[k.sets].col; }
  function cashLive(cd, g) {   // what this card would cash in right now
    var k = KN.cards[cd.id], fs = alive().filter(function (f) { return G.g - f.F.enter > f.F.slide || f.boss; });
    if (!k.cashes || !fs.length) return null;
    var n = fs.filter(function (f) { return has(f, k.cashes, g); }).length; if (!n) return null;
    return { st: k.cashes, n: n, word: cd.id === 'wire' ? 'CHAIN x3' : cd.id === 'keel' ? 'SHATTER' : cd.id === 'ice' ? 'SOLID' : 'STEAM' };
  }
  function cardsUpdate(g, dg) {
    var busy = G.mode !== 'live' || (G.boss && (G.boss.ph === 'in' || G.boss.ph === 'dead')) || (!alive().length && !G.boss);
    G.cards.forEach(function (cd, i) {
      var k = KN.cards[cd.id];
      if (cd.ch < k.cd) { if (G.mode === 'live') cd.ch = Math.min(k.cd, cd.ch + dg); if (cd.ch >= k.cd) cd.readyAt = g; }
      var full = cd.ch >= k.cd, cash = full ? cashLive(cd, g) : cashLive(cd, g), el = cd.el;
      el.classList.toggle('ready', full); el.classList.toggle('manual', !G.auto);
      el.querySelector('.ch div').style.width = (100 * cd.ch / k.cd) + '%';
      el.querySelector('.veil').style.height = full ? '0' : (100 * (1 - cd.ch / k.cd) * 0.62) + '%';
      var ce = el.querySelector('.cash'); el.classList.toggle('cashon', !!cash && full); if (cash) { ce.textContent = cash.word; ce.style.color = KN.states[cash.st].col; }
      if (full && !busy && G.mode === 'live') {
        var qi = G.queued.indexOf(i);
        if (qi >= 0) { G.queued.splice(qi, 1); fire(i, g); }
        else if (G.auto && g - cd.readyAt >= KN.autoDelay) fire(i, g);
      }
    });
    var hand = document.getElementById('hand'), first = G.cards.filter(function (cd) { return cd.ch >= KN.cards[cd.id].cd && cd.uses === 0; })[0];
    if (first && G.mode === 'live') { var r = first.el.getBoundingClientRect(), sr = document.getElementById('stage').getBoundingClientRect(), sc = sr.width / 1280; hand.style.display = 'block'; hand.style.left = ((r.left - sr.left) / sc + 28) + "px"; hand.style.top = ((r.top - sr.top) / sc - 100 + (Math.floor(now() / 250) & 1) * 8) + "px"; } else hand.style.display = 'none';
  }
  function tapCard(i, human) {
    var cd = G.cards[i]; if (!cd) return;
    var k = KN.cards[cd.id];
    if (cd.ch < k.cd) { cd.el.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 160 }); return; }
    if (G.mode === 'live' && (alive().length || G.boss) && !(G.boss && (G.boss.ph === 'in' || G.boss.ph === 'dead'))) fire(i, G.g);
    else if (G.queued.indexOf(i) < 0) { G.queued.push(i); cd.el.animate([{ transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 200 }); }
  }

  /* fire: plan the outcome now, play the swarm clip, apply it at the clip's impact frame */
  function fire(i, g) {
    var cd = G.cards[i], k = KN.cards[cd.id];
    var fs = alive().filter(function (f) { return f.boss || g - f.F.enter > f.F.slide; }); if (!fs.length) return;
    var boss = G.boss && !G.boss.f.dead ? G.boss.f : null;
    var tgt = boss || fs.filter(function (f) { return f.hp / f.max <= KN.finishAt; }).sort(function (p, q) { return p.x - q.x; })[0] || fs.slice().sort(function (p, q) { return p.x - q.x; })[0];
    cd.ch = 0; cd.uses++; cd.readyAt = null; log('card', k.name);
    // the plan
    var plan = { card: cd.id, tgt: tgt, others: [], words: [], bolts: [], puffs: [], shards: [] };
    var cash = k.cashes ? fs.filter(function (f) { return has(f, k.cashes, g); }) : [];
    var tDmg = k.dmg, isCash = false;
    if (cd.id === 'wire' && cash.length) { isCash = true; tDmg = k.dmg * (has(tgt, 'SOAKED', g) ? KN.cashMult : 1); plan.cash = 'CHAIN'; }
    if (cd.id === 'keel' && cash.length) { isCash = true; tDmg = k.dmg * (has(tgt, 'FROZEN', g) ? KN.cashMult : 1); plan.cash = 'SHATTER'; }
    if (cd.id === 'ice' && has(tgt, 'SOAKED', g)) tDmg = k.dmg * 2;
    var tFinal = Math.round(tDmg * mult(tgt)), finishing = tgt.hp / tgt.max <= (tgt.boss ? KN.boss.finishAt : KN.finishAt);
    plan.tDmg = tFinal; plan.kill = tgt.hp - tFinal <= 0; plan.finisher = plan.kill && finishing;
    fs.forEach(function (f) { if (f === tgt) return; var d = 0, how = null;
      if (cd.id === 'wire') { if (has(f, 'SOAKED', g)) { d = KN.chainDmg; how = 'bolt'; } else d = k.splash; }
      else if (cd.id === 'keel') { if (has(f, 'FROZEN', g)) { d = k.dmg * KN.cashMult; how = 'shard'; } }
      else { d = k.splash; if (cd.id === 'ice' && has(f, 'SOAKED', g)) d *= 2; }
      if (d) plan.others.push({ f: f, d: Math.round(d * mult(f)), how: how }); });
    // states the card sets (applied at impact)
    plan.sets = k.sets;
    G.cur = { clip: null, key: k.clip + (plan.kill ? (k.clip.indexOf('s2/') === 0 ? '_f' : 'F') : (k.clip.indexOf('s2/') === 0 ? '_f' : 'F')), t: 0, plan: plan, g: g, applied: false, tb: bossTb(g) };
    startClip(G.cur);
  }
  function startClip(cur) {
    var sp = cur.key.split('/'), c = E.get(sp[0], sp[1]), f0 = c.foes[0], plan = cur.plan, killG = c.kills.length ? c.kills[0] : c.dur * 0.6;
    cur.clip = c; cur.killG = killG; cur.impact = c.realOf(killG); cur.dur = c.realDur();
    cur.stash = { h: f0.h, death: f0.death, fx: c.fx, nums: c.nums, paint: c.paint, vis: f0.hasOwnProperty('visible') ? f0.visible : null };
    if (plan.tgt.boss) f0.visible = function () { return false; }; else f0.h = plan.tgt.h;
    if (!plan.kill) { f0.death = null; c.fx = c.fx.filter(function (q) { return !/halves|shards|coin|split|sink|drain/i.test(q.type) && q.g0 <= killG + 40; }); }
    var p0 = f0.posAt(killG);
    c.nums = [{ g0: killG, x: (plan.tgt.boss ? KN.boss.x - 20 : p0.x) + 6, y: 26, v: String(plan.tDmg), s: plan.cash || plan.finisher ? 5 : 4, col: plan.cash ? KN.states[KN.cards[plan.card].cashes].col : COL.pale, shade: COL.gold, life: 950 }];
    var gL = cur.g, orig = cur.stash.paint;
    plan.others.forEach(function (o) { var pp = o.f.boss ? { x: KN.boss.x, y: GY } : o.f.F.posAt(gL); c.nums.push({ g0: killG + 30, x: pp.x + 4, y: Math.max(14, pp.y - 64), v: String(o.d), s: o.how ? 4 : 3, col: o.how === 'bolt' ? '#FFE070' : o.how === 'shard' ? '#C8F4FF' : COL.pale, shade: COL.gold, life: 850 }); });
    c.paint = function (X, gg, t, layer, ox, oy) {
      var after = t - cur.impact;
      if (layer === 'back') { if (orig) orig.call(c, X, gg, t, layer, ox, oy); drawFlood(X, gL, G.floodUntil); if (G.boss) drawBoss(X, gL, cur.tb); G.foes.forEach(function (f) { if (f === plan.tgt || f.boss) return; var hit = after >= 0 && after < 380 && plan.others.some(function (o) { return o.f === f; }); drawFoe(X, f, gL, hit ? after + 1 : 0); }); return; }
      if (orig) orig.call(c, X, gg, t, layer, ox, oy);
      if (layer === 'front') { drawBars(X, gL, plan.tgt.boss ? null : plan.tgt); if (after >= 0 && after < 650) cashFx(X, plan, after, f0.posAt(killG)); }
      if (layer === 'hud') drawLabels(X, gL, plan.tgt.boss ? null : plan.tgt);
    };
    G.mode = 'clip';
  }
  function cashFx(X, plan, a, tp) {
    var sx = plan.tgt.boss ? KN.boss.x - 20 : tp.x, sy = GY - 28;
    plan.others.forEach(function (o, i) { var p = o.f.boss ? { x: KN.boss.x, y: GY } : o.f.F.posAt(G.cur.g), ex = p.x, ey = p.y - 28;
      if (o.how === 'bolt') { if (a > 60 + i * 70) { var r = E.rng(Math.floor(a / 40) + i), px0 = sx, py0 = sy; for (var s = 1; s <= 6; s++) { var nx = E.lerp(sx, ex, s / 6), ny = E.lerp(sy, ey, s / 6) + (s < 6 ? (r() - 0.5) * 14 : 0); X.fillStyle = '#3A1E6C'; E.pline(X, px0 + 1, py0 + 1, nx + 1, ny + 1, 3); X.fillStyle = a < 300 ? '#FFFFFF' : '#FFE070'; E.pline(X, px0, py0, nx, ny, 1); px0 = nx; py0 = ny; } } sx = ex; sy = ey; }
      else if (o.how === 'shard') { var u = a / 650; X.fillStyle = '#E8FBFF'; for (var k = 0; k < 10; k++) { var an = k * 0.63, d = 4 + u * 30; X.fillRect(Math.round(ex + Math.cos(an) * d), Math.round(ey + Math.sin(an) * d * 0.8 + u * u * 20), 3, 2); } }
      else { X.fillStyle = 'rgba(255,244,216,' + (1 - a / 650).toFixed(2) + ')'; E.ring(X, ex, ey, 4 + a / 30, 1, 1, 1); } });
  }
  function clipUpdate(dt) {
    var cur = G.cur; cur.t += dt;
    if (!cur.applied && cur.t >= cur.impact) { cur.applied = true; applyPlan(cur); }
    if (cur.t >= cur.dur) endClip(cur);
  }
  function applyPlan(cur) {
    var plan = cur.plan, g = G.g, k = KN.cards[plan.card], t = plan.tgt, statesHit = {};
    // the target
    t.hp -= plan.tDmg; t.lastHit = g; log('hit', plan.tDmg);
    if (t.boss) { if (t.hp <= 0 && !t.dead) { G.cur.bossDies = true; } }
    else if (t.hp <= 0) { t.dead = true; t.gone = true; G.kills++; log('kill', t.type); var p = t.F.posAt(g); burstCoins(p.x + 30, p.y - 30, plan.finisher ? t.coins * 4 + 6 : t.coins, plan.finisher); if (plan.finisher) log('special', 'finisher'); }
    plan.others.forEach(function (o) { o.f.hp -= o.d; o.f.lastHit = g; log('hit', o.d); });
    // states
    var everyone = alive().filter(function (f) { return f !== t || !t.dead; });
    var res = [];
    if (plan.cash === 'CHAIN') { res.push('CHAIN'); everyone.forEach(function (f) { delete f.st.SOAKED; }); G.floodUntil = -1e9; }
    if (plan.cash === 'SHATTER') { res.push('SHATTER'); everyone.forEach(function (f) { delete f.st.FROZEN; }); }
    if (k.sets === 'WEAK') { if (!t.dead) res.push(setState(t, 'WEAK', g)); }
    else if (k.sets) everyone.forEach(function (f) { if (f.dead) return; res.push(setState(f, k.sets, g)); });
    var shown = {}; res.forEach(function (r) { shown[r] = (shown[r] || 0) + 1; });
    if (k.sets === 'SOAKED') { G.floodUntil = g + KN.floodMs; if (!shown.SOAKED && !shown.STEAM) { shown.SOAKED = 1; } }
    var nb = plan.others.filter(function (o) { return o.how === 'bolt'; }).length + 1, big = shown.CHAIN ? [nb > 1 ? 'CHAIN x' + nb + '!' : 'SHOCK x3!', '#FFE070', '#3A1E6C'] : shown.SHATTER ? ['SHATTER!', '#C8F4FF', '#1B4E8A'] : shown.STEAM ? ['STEAM: WEAK!', '#C9A0FF', '#3A1E6C'] : shown.SOLID ? ['FROZEN SOLID!', '#C8F4FF', '#1B4E8A'] : null;
    ['CHAIN', 'SHATTER', 'STEAM', 'SOLID'].forEach(function (c) { if (shown[c]) log('special', c.toLowerCase()); });
    ['SOAKED', 'BURNING', 'FROZEN', 'WEAK'].forEach(function (s) { if (shown[s]) log('special', 'set:' + s); });
    if (big) word(big[0], big[1], big[2], 1100);
    else if (plan.finisher) word('FINISHER!', '#FFD23C', '#7A4A08');
    else { var s1 = ['SOAKED', 'BURNING', 'FROZEN', 'WEAK'].filter(function (s) { return shown[s]; })[0]; if (s1) word(s1 + '!', KN.states[s1].col, KN.states[s1].dark, 1000); }
  }
  function endClip(cur) {
    var c = cur.clip, st = cur.stash, f0 = c.foes[0];
    f0.h = st.h; f0.death = st.death; c.fx = st.fx; c.nums = st.nums; c.paint = st.paint; if (st.vis) f0.visible = st.vis; else delete f0.visible;
    G.mode = 'live'; var g = G.g;
    cur.plan.others.forEach(function (o) { if (o.f.boss || o.f.dead) return; if (o.f.hp <= 0) { o.f.hp = 0; live.hit(o.f.F, g, { dmg: 0, kill: true, launch: [ri(240, 320), ri(-320, -240), 0], star: 10, sparks: 8, stop: 0 }); killFoe(o.f, g, false); } });
    if (cur.bossDies) bossDie(g);
    G.cur = null;
  }

  /* reward moment (m6 Sky Tear), then the NEW skill lands on a card, then SEA 2 */
  function playReward() {
    var c = E.get('m6', KN.reward.split('/')[1]); G.cur = { reward: true, clip: c, t: 0, dur: c.realDur(), stashCount: c.count }; c.count = null; G.mode = 'reward'; G.cards.forEach(function (cd) { cd.el.style.opacity = 0.6; });
  }
  function endReward() {
    var cur = G.cur; cur.clip.count = cur.stashCount; G.cur = null; G.mode = 'live'; log('reward', 'SKY TEAR');
    G.cards.forEach(function (cd) { cd.el.style.opacity = 1; });
    var cd = G.cards[1]; if (cd.id !== 'ice') { cd.id = 'ice'; cd.ch = KN.cards.ice.cd - KN.cards.ice.first; cd.uses = 0; paintCard(cd); cd.el.animate([{ transform: 'translateY(-260px) scale(1.6)', filter: 'brightness(2)' }, { transform: 'none', filter: 'none' }], { duration: 700, easing: 'steps(6)' }); word('NEW: BLACK ICE', '#C8F4FF', '#1B4E8A', 1500); log('special', 'new_skill'); }
    G.sea++; G.wave = 1; startWave(G.g);
  }

  /* ------------------------------------------------------------------ overlay: coins + big words */
  function w2s(x, y) { var z = KN.sizes[G.size], A = KN.anchor; return { x: A[2] + (x - A[0]) * 5 * z, y: A[3] + (y - A[1]) * 5 * z }; }
  function burstCoins(x, y, n, big) {
    var s = w2s(x, y), t = now(); for (var i = 0; i < Math.min(n, 24); i++) G.flyCoins.push({ x0: s.x, y0: s.y, vx: rnd(-260, 260), vy: rnd(-520, -260), t0: t + i * 30, v: Math.max(1, Math.round(n / Math.min(n, 24))), big: big });
    log('reward_coins', n);
  }
  function word(text, col, sh, dur) { G.words = [{ text: text, col: col, sh: sh || '#140C1C', t0: now(), dur: dur || 900 }]; }
  function drawOverlay() {
    O.clearRect(0, 0, 1280, 720); var t = now(), cx = 1190, cy = 34;
    G.flyCoins = G.flyCoins.filter(function (c) { var a = (t - c.t0) / 1000 * G.speed; if (a < 0) return true; var x, y, sz = c.big ? 16 : 12;
      if (a < 0.35) { x = c.x0 + c.vx * a; y = c.y0 + c.vy * a + 1400 * a * a; } else { var u = Math.min(1, (a - 0.35) / 0.45), x1 = c.x0 + c.vx * 0.35, y1 = c.y0 + c.vy * 0.35 + 1400 * 0.1225; u = u * u; x = x1 + (cx - x1) * u; y = y1 + (cy - y1) * u; if (u >= 1) { G.coins += c.v; return false; } }
      O.fillStyle = '#6A3A10'; O.fillRect(Math.round(x) - sz / 2 - 3, Math.round(y) - sz / 2 - 3, sz + 6, sz + 6); O.fillStyle = '#FFD23C'; O.fillRect(Math.round(x) - sz / 2, Math.round(y) - sz / 2, sz, sz); O.fillStyle = '#FFF4A0'; O.fillRect(Math.round(x) - sz / 2, Math.round(y) - sz / 2, sz / 2, 3); return true; });
    G.words.forEach(function (w) { var a = t - w.t0; if (a > w.dur) return; if (a > w.dur - 150 && (Math.floor(a / 50) & 1)) return; var sc = a < 90 ? 1.5 - 0.5 * a / 90 : 1, size = Math.round(84 * sc);
      O.save(); O.font = size + "px 'Jersey 25', monospace"; O.textAlign = 'center'; O.textBaseline = 'middle'; O.fillStyle = '#140C1C'; [[-7, 0], [7, 0], [0, -7], [0, 7], [8, 8], [10, 10]].forEach(function (d) { O.fillText(w.text, 640 + d[0], 262 + d[1]); }); O.fillStyle = w.sh; O.fillText(w.text, 643, 265); O.fillStyle = w.col; O.fillText(w.text, 640, 262); O.restore(); });
    G.words = G.words.filter(function (w) { return t - w.t0 <= w.dur; });
  }

  /* ------------------------------------------------------------------ view: the 1280 world drawn at the size zoom, edges stretched */
  var EDGE = null, EDGEL = null;
  function compose() {
    var z = KN.sizes[G.size], A = KN.anchor, w = 1280 * z, h = 720 * z, l = Math.round(A[2] - A[0] * 5 * z), tp = Math.round(A[3] - A[1] * 5 * z);
    V.imageSmoothingEnabled = false; V.drawImage(lab, l, tp, w, h);
    var busyL = G.mode === 'live' && G.boss && G.boss.ph === 'throw';
    if (!EDGEL) { EDGEL = document.createElement('canvas'); EDGEL.width = 1; EDGEL.height = 720; }
    if (!busyL || !EDGEL.ok) { EDGEL.getContext('2d').clearRect(0, 0, 1, 720); EDGEL.getContext('2d').drawImage(lab, 1, 0, 1, 720, 0, 0, 1, 720); EDGEL.ok = !busyL; }
    if (l > 0) V.drawImage(EDGEL, 0, 0, 1, 720, 0, tp, l, h);
    var busyEdge = G.mode === 'live' && G.foes.some(function (f) { var p = f.F.posAt(G.g); return !f.boss && (p.x > 226 || f.dead); });
    if (!EDGE) { EDGE = document.createElement('canvas'); EDGE.width = 1; EDGE.height = 720; }
    if (!busyEdge || !EDGE.ok) { EDGE.getContext('2d').clearRect(0, 0, 1, 720); EDGE.getContext('2d').drawImage(lab, 1278, 0, 1, 720, 0, 0, 1, 720); EDGE.ok = !busyEdge; }
    if (l + w < 1280) V.drawImage(EDGE, 0, 0, 1, 720, Math.floor(l + w), tp, 1280 - Math.floor(l + w), h);
    if (tp > 0) V.drawImage(lab, 1200, 6, 1, 1, 0, 0, 1280, tp);   // the sky's top colour (sail and name band stay out)
    if (tp + h < 720) V.drawImage(view, 0, Math.floor(tp + h) - 2, 1280, 1, 0, Math.floor(tp + h) - 1, 1280, 720 - Math.floor(tp + h) + 1);
  }

  /* ------------------------------------------------------------------ HUD */
  function plate() { document.getElementById('pSea').textContent = G.sea; document.getElementById('pWave').textContent = G.wave; document.getElementById('pBoss').textContent = G.wave >= 5 ? 'BOSS!' : 'BOSS IN ' + (5 - G.wave); }
  function hud() {
    var h = G.hero, fr = h.hp / KN.heroHp; document.getElementById('hpf').style.width = Math.max(0, fr * 100) + '%'; document.getElementById('hpn').textContent = Math.max(0, Math.round(h.hp)); document.getElementById('hp').classList.toggle('low', fr < 0.35);
    if (G.coinShown !== G.coins) { G.coinShown += Math.max(1, Math.ceil((G.coins - G.coinShown) / 6)); if (G.coinShown > G.coins) G.coinShown = G.coins; document.getElementById('cnum').textContent = G.coinShown; var ce = document.getElementById('coins'); ce.classList.add('bump'); clearTimeout(ce._t); ce._t = setTimeout(function () { ce.classList.remove('bump'); }, 90); }
  }
  function fit() { var st = document.getElementById('stage'), s = Math.min(innerWidth / 1280, innerHeight / 720); st.style.transform = 'translate(' + Math.round((innerWidth - 1280 * s) / 2) + 'px,' + Math.round((innerHeight - 720 * s) / 2) + 'px) scale(' + s + ')'; }

  /* ------------------------------------------------------------------ loop */
  var last = 0;
  function frame(ts) {
    var dt = last ? Math.min(120, ts - last) : 16; last = ts; var ds = dt * G.speed; if (G.paused) ds = 0;
    try {
      if (G.mode === 'live') {
        var g0 = G.g; G.liveT += ds; G.g = live.warp(G.liveT); var dg = G.g - g0;
        if (!G.paused) { heroUpdate(G.g, dg); foeUpdate(G.g); waveUpdate(G.g); bossUpdate(G.g); cardsUpdate(G.g, dg); }
        if ((G.frameN = (G.frameN || 0) + 1) % 60 === 0) prune();
        E.S.clip = live; E.S.t = G.liveT;
      } else if (G.mode === 'clip') { clipUpdate(ds); cardsUpdate(G.g, 0); if (G.cur) { E.S.clip = G.cur.clip; E.S.t = G.cur.t; } else { E.S.clip = live; E.S.t = G.liveT; } }
      else if (G.mode === 'reward') { G.cur.t += ds; cardsUpdate(G.g, 0); if (G.cur.t >= G.cur.dur) { endReward(); E.S.clip = live; E.S.t = G.liveT; } else { E.S.clip = G.cur.clip; E.S.t = G.cur.t; } }
      E.S.prev = null; E.S.list = []; E.draw(); E.S.clip = null;   // the engine's own loop then draws nothing (one render a frame)
      G.fps = (G.fps || 60) * 0.95 + (1000 / dt) * 0.05;
      compose(); drawOverlay(); hud();
    } catch (e) { errs.push(String(e && e.stack || e)); }
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ boot */
  function setSize(n) { G.size = ((n % 3) + 3) % 3; log('size', G.size + 1); }
  function boot() {
    E = window.DJ; COL = E.COL; P = window.PEOPLE; lab = document.getElementById('lab'); view = document.getElementById('view'); V = view.getContext('2d'); ov = document.getElementById('ov'); O = ov.getContext('2d');
    window.M1CAST.install(); HOARD = window.M2.get('hoard');
    makeLive(); buildCards(); fit(); addEventListener('resize', fit);
    // the opening: mid-swing, one enemy already flying
    var ghost = spawn('normal', -2000, KN.slots[0]); ghost.hp = 0; ghost.dead = true; ghost.deadAt = -140; ghost.F.death = { g: -140, vx: 280, vy: -260, spin: 0, kind: 'launch' };
    G.foes = G.foes.filter(function (f) { return f !== ghost; }); G.foes.push(ghost);
    G.wave = 1; G.waveQ = KN.waves[0].slice(); log('wave', 1); plate();
    var a = spawn(G.waveQ.shift(), -900, KN.slots[0]); a.hp = Math.round(a.max * 0.5); a.nextAtk = 900;
    var b = spawn(G.waveQ.shift(), -600, KN.slots[1]); b.nextAtk = 2600; G.lastSpawn = 0;
    G.hero.sw = { b: -60, k: 'a', t: a }; G.hero.nextSw = KN.swing - 60;
    document.getElementById('bAuto').onclick = function () { G.auto = !G.auto; this.textContent = G.auto ? 'AUTO' : 'MANUAL'; this.classList.toggle('on', G.auto); };
    document.getElementById('bSpd').onclick = function () { G.speed = G.speed === 1 ? 2 : 1; this.classList.toggle('on', G.speed === 2); };
    document.getElementById('sizeb').onclick = function () { setSize(G.size + 1); };
    addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') setSize(+e.key - 1); });
    G.ready = true; window.CORE2.ready = true; requestAnimationFrame(frame);
  }
  window.CORE2 = { ready: false, log: function () { return LOG.slice(); }, errors: function () { return errs.concat(P ? P.errors : []); },
    state: function () { return { mode: G.mode, sea: G.sea, wave: G.wave, hp: Math.round(G.hero.hp), coins: G.coins, kills: G.kills, foes: alive().map(function (f) { return { type: f.type, hp: f.hp, max: f.max, st: Object.keys(f.st).filter(function (s) { return has(f, s); }) }; }), boss: G.boss ? { ph: G.boss.ph, hp: G.boss.f.hp } : null, cards: G.cards.map(function (c) { return { id: c.id, ready: c.ch >= KN.cards[c.id].cd, uses: c.uses }; }), fps: Math.round(G.fps || 0), g: Math.round(G.g), size: G.size + 1, auto: G.auto, speed: G.speed }; },
    tap: function (i) { tapCard(i, false); }, auto: function (b) { G.auto = !!b; var e = document.getElementById('bAuto'); e.textContent = G.auto ? 'AUTO' : 'MANUAL'; e.classList.toggle('on', G.auto); }, speed: function (n) { G.speed = n; }, size: function (n) { setSize(n - 1); },
    pause: function (b) { G.paused = b; }, KN: KN, G: G };
  window.PEOPLE.ready(function () { window.DJ.boot(function () { window.DJ.S.paused = true; }); window.M2.boot(function () { E = window.DJ; E.S.paused = true; boot(); }); });   // draw at once: the engine's sprite warm-up runs behind
})();
