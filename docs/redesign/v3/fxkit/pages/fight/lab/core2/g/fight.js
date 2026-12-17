/* CORE2 variant G "BOARDING" (brief 062 + addendum, entry 93). One idea: the fight is a BOARDING ACTION.
   An enemy ship is grappled to our deck on the right; its crew SWING on a rope from its yard or JUMP its rail onto our deck;
   kill the crew and the ship SINKS (the wave's end beat); a bigger ship brings the boss (a swarm boss, m2 lane, drawn into this scene).
   Two-way fight (addendum): HP bars on everyone, enemies wind up and hit back, enemies take 3-5 basic hits, a card on a low enemy
   is a FINISHER (the full swarm clip, its death); a card on a healthy enemy plays only the clip's hit part and leaves him hurt.
   Code reused unedited: dojo engine + clips (cards), swarm s1/s2/s3 (skills), m1 Tarbacks (enemies), m2 bosses, m6 Sky Tear (reward).
   Robots: window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log() }. Every number is a knob in KN. */
(function () {
  'use strict';
  var E = window.DJ, P, HERO;
  var WW = 512, WH = 288, GY = 228, HX = 150, HXB = 212, DECK_END = 330, HULL0 = 352, BWY = 192;
  var SIZES = [{ k: 2.5, l: 0, hero: 0 }, { k: 3, l: 35 }, { k: 4, l: 85 }], sizeI = 1;
  var KN = {
    heroMax: 1000, heroHit: [9, 12], crit: 0.15, critX: 2, atkGap: 0.45, reach: 54, regen: 0.12, secondWindAt: 0.15,
    foeHit: [35, 55], foeGap: [1.3, 1.9], windup: 0.55, hp: { fodder: 16, normal: 34, heavy: 56, elite: 100 },
    bossHp: [520, 680, 820], bossHit: 300, bossAtkEvery: 7, escortEvery: 4.5, bossTellSlow: 0.45, finishAt: 0.35, bossFinishAt: 0.2, bossCardX: 4,
    autoDelay: 1.5, cardGap: 0.6, sendGap: 0.6, slide: 0.75, onDeck: 3,
    coinKill: 6, finishX: 3, coinSink: 14, coinBoss: 80, bossEvery: 5
  };
  var SK = {
    keel: { name: 'KEEL BREAKER', w: 'KEEL', key: 's1/keelS', dmg: 26, spl: 16, ch: 5 },
    smoke: { name: 'SMOKE FAN', w: 'SMOKE', key: 's2/smokefan_s', dmg: 20, spl: 20, ch: 6.5 },
    moon: { name: 'MOONWELL', w: 'MOON', key: 's1/moonwellS', dmg: 30, spl: 14, ch: 8 },
    sky: { name: 'SKYFIRE SALUTE', w: 'SKYFIRE', key: 's2/skyfire_s', fin: 's2/skyfire_f', dmg: 45, spl: 35, ch: 13 },
    lantern: { name: 'LANTERN SNUFF', w: 'SNUFF', key: 's1/lanternS', dmg: 34, spl: 16, ch: 5 },
    light: { name: 'LIGHTHOUSE', w: 'LIGHT', key: 's3/lighthouseS', dmg: 36, spl: 20, ch: 7.5 },
    quake: { name: 'ROLLING DECK', w: 'QUAKE', key: 's3/quakeS', dmg: 26, spl: 26, ch: 6 }
  };
  var NEWSK = [[0, 'lantern'], [2, 'light'], [1, 'quake']];   // boss n gives: card slot, skill
  var BOSSES = ['hoard', 'hourglass', 'beacon'];
  var CREW = { fodder: ['m1_powder'], normal: ['m1_brawler', 'm1_swinger', 'm1_keg', 'm1_gunner'], heavy: ['m1_hatch'], elite: ['m1_quarter'] };
  var SEAS = [
    { sky: ['#2A1A4A', '#4A2456', '#7A3458', '#B8504A', '#E8803C', '#FFB050'], sea: ['#6A3450', '#7E3E4E', '#A0524C', '#5A2E48'], sun: '#FFE6A0', glit: '#FFD080', isle: '#3A1E3E', hull: '#24162A', sail: '#5A2418', rim: '#FFB060' },
    { sky: ['#160A26', '#34123A', '#64183A', '#9A2634', '#D24A34', '#FF8040'], sea: ['#4A1830', '#5E2034', '#7E2E38', '#3A1228'], sun: '#FFD0A0', glit: '#FF9A60', isle: '#2A0E22', hull: '#1E0E1E', sail: '#4A1414', rim: '#FF8050' },
    { sky: ['#08081E', '#10163A', '#1C2252', '#2C306E', '#463E86', '#6E5AA8'], sea: ['#1A2048', '#222A58', '#2E3870', '#141838'], sun: '#F0E8FF', glit: '#B8B0FF', isle: '#0E1030', hull: '#0E0C20', sail: '#2A2244', rim: '#B8A8FF' }
  ];

  /* ------------------------------------------------------------ state */
  var T = 0, speed = 1, auto = true, LOG = [], seaI = 0, wave = 1, coins = 0, coinShown = 0, started = false;
  var hero, foes = [], fx = [], flyC = [], ship = null, wreck = null, boss = null, cards = [], lastCard = -9, mode = 'live', clip = null;
  var engineOk = false, thumbsOk = false, events = [], shake = 0, firstFullShown = false, rewardBusy = false, nextWaveAt = -1, bossN = 0;
  var live, lc, labC, flyCv, fc, world, wc, bgC = [], deckC, shipC = {}, bB, bBc, bF, bFc;
  function log(e, v) { LOG.push({ t: Math.round(T * 100) / 100, e: e, v: v }); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function eo(u) { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function at(dt, fn) { events.push({ t: T + dt, fn: fn }); }
  function R(v) { return Math.round(v); }

  /* ------------------------------------------------------------ painting: backdrop, our deck, their ship (pre-made images) */
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
  function paintBg(s) {
    var c = mk(WW, WH), g = c.getContext('2d'), y = 0, hs = [26, 26, 24, 20, 18, 16];
    s.sky.forEach(function (col, i) { g.fillStyle = col; g.fillRect(0, y, WW, hs[i] + (i === 5 ? 30 : 0)); y += hs[i]; });
    g.fillStyle = s.sun; for (var dy = -24; dy <= 24; dy++) { var w = Math.floor(Math.sqrt(576 - dy * dy)); if (148 + dy < 160) g.fillRect(440 - w, 148 + dy, 2 * w, 1); }
    g.fillStyle = s.isle; for (var x = 0; x < 300; x++) { var hh = R(6 + 5 * Math.sin(x * 0.03) + 2 * Math.sin(x * 0.13)); g.fillRect(x, 160 - hh, 1, hh); }
    var sy = 160; s.sea.forEach(function (col, i) { g.fillStyle = col; g.fillRect(0, sy, WW, 200); sy += [14, 18, 24, 200][i]; });
    g.fillStyle = s.glit; for (var i = 0; i < 40; i++) { var gx = 380 + ((i * 37) % 120), gy = 162 + ((i * 13) % 60); g.fillRect(gx, gy, 3 + (i % 4), 1); }
    return c;
  }
  function paintDeck() {
    var c = mk(WW, WH), g = c.getContext('2d');
    // mast + sail on the left, lit from behind
    g.fillStyle = '#E8D0A0'; for (var y = 18; y < 92; y++) { var p = (y - 18) / 74, x1 = 92 + R(Math.sin(p * Math.PI) * 10); g.fillRect(0, y, x1, 1); }
    g.fillStyle = '#FFF0CC'; for (y = 22; y < 88; y++) g.fillRect(56, y, 22, 1);
    g.fillStyle = '#B89468'; for (y = 30; y < 92; y += 14) g.fillRect(0, y, 96, 1);
    g.fillStyle = '#3E2618'; g.fillRect(34, 0, 9, BWY); g.fillStyle = '#7A4E2C'; g.fillRect(40, 0, 2, BWY); g.fillRect(0, 14, 104, 4);
    // bulwark (behind the fighters), cap with a warm rim, posts, two lanterns
    g.fillStyle = '#4E2C20'; g.fillRect(0, BWY, DECK_END, 26); g.fillStyle = '#3A2018'; for (var x = 8; x < DECK_END; x += 34) g.fillRect(x, BWY, 4, 26);
    g.fillStyle = '#5E3828'; g.fillRect(0, BWY + 9, DECK_END, 1); g.fillRect(0, BWY + 17, DECK_END, 1);
    g.fillStyle = '#8A5432'; g.fillRect(0, BWY - 4, DECK_END + 4, 5); g.fillStyle = '#FFB868'; g.fillRect(0, BWY - 4, DECK_END + 4, 1);
    [[110, 1], [256, 1]].forEach(function (L) { var lx = L[0]; g.fillStyle = '#2A160F'; g.fillRect(lx, BWY - 12, 1, 8); g.fillStyle = '#3E2618'; g.fillRect(lx - 4, BWY - 4, 9, 11); g.fillStyle = '#FFD86A'; g.fillRect(lx - 3, BWY - 3, 7, 9); g.fillStyle = '#FFF4C0'; g.fillRect(lx - 1, BWY - 1, 3, 4); });
    // deck floor: solid plank rows, a warm pool of lantern light where the fight is
    var rows = [['#7C4A2C', 218, 6], ['#73442A', 224, 8], ['#7C4A2C', 232, 10], ['#73442A', 242, 14], ['#7C4A2C', 256, 32]];
    rows.forEach(function (r, i) { g.fillStyle = r[0]; g.fillRect(0, r[1], DECK_END, r[2]); g.fillStyle = '#4A2A1A'; g.fillRect(0, r[1], DECK_END, 1); g.fillStyle = '#A8683C'; g.fillRect(0, r[1] + 1, DECK_END, 1);
      g.fillStyle = '#4A2A1A'; for (var x2 = (i * 37) % 70; x2 < DECK_END; x2 += 70) g.fillRect(x2, r[1], 1, r[2]); });
    g.fillStyle = 'rgba(255,190,110,0.16)'; for (var yy = 218; yy < 248; yy++) { var hw = R(150 * Math.sqrt(Math.max(0, 1 - Math.pow((yy - 230) / 18, 2)))); g.fillRect(220 - hw, yy, 2 * hw, 1); }
    // our ship's end: a dark post and the side of the hull going down into the water
    g.fillStyle = '#2A160F'; g.fillRect(DECK_END - 2, BWY - 4, 6, WH); g.fillStyle = '#8A5432'; g.fillRect(DECK_END - 1, BWY - 4, 2, 4);
    return c;
  }
  function paintShip(s, big) {
    // origin: canvas x 60 = hull's left edge (ship.x); canvas y 0 = world y 20
    var c = mk(240, 268), g = c.getContext('2d'), rail = big ? 174 : 184, bot = 250;
    var mastX = big ? 96 : 110;
    g.fillStyle = '#140A10'; for (var i = 0; i < 40; i++) { g.fillRect(R(mastX - i * 1.4), 14 + i * 4, 1, 1); g.fillRect(R(mastX + i * 2.4), 14 + i * 4, 1, 1); }
    g.fillStyle = s.hull; g.fillRect(mastX, 4, 6, rail); g.fillStyle = s.rim; g.fillRect(mastX, 4, 1, rail);
    if (big) { g.fillStyle = s.hull; g.fillRect(170, 30, 5, rail - 30); g.fillStyle = s.rim; g.fillRect(170, 30, 1, rail - 30); }
    g.fillStyle = s.hull; g.fillRect(0, 31, 200, 4); g.fillStyle = s.rim; g.fillRect(0, 31, 200, 1);
    var sail = big ? '#7A1414' : s.sail, sailL = big ? '#C83A2A' : s.rim;
    for (var y = 36; y < 120; y++) { var p = (y - 36) / 84, x0 = 40 + R(p * 6), x1 = 168 - R(Math.sin(p * Math.PI) * 8); g.fillStyle = sail; g.fillRect(x0, y, x1 - x0, 1); g.fillStyle = sailL; g.fillRect(x0, y, 1, 1); g.fillRect(x1 - 1, y, 1, 1); }
    g.fillStyle = sailL; g.fillRect(40, 36, 128, 1); g.fillRect(46, 119, 116, 1);
    if (big) { g.fillStyle = '#100810'; g.fillRect(mastX + 6, 4, 22, 14); g.fillStyle = '#F0E8D8'; g.fillRect(mastX + 14, 7, 6, 5); g.fillRect(mastX + 15, 12, 4, 2); g.fillStyle = '#100810'; g.fillRect(mastX + 15, 9, 1, 1); g.fillRect(mastX + 18, 9, 1, 1); }
    for (y = rail; y < bot; y++) { var xs = 60 + R(Math.max(0, (y - rail - 30)) * 0.55); g.fillStyle = (y - rail) % 7 === 0 ? '#120810' : s.hull; g.fillRect(xs, y, 240 - xs, 1); }
    g.fillStyle = s.rim; g.fillRect(60, rail, 180, 2); g.fillStyle = '#8A5432'; g.fillRect(60, rail - 2, 180, 2);
    g.fillStyle = '#3A2230'; g.fillRect(60, rail + 14, 180, 3); g.fillRect(64, rail + 34, 176, 2);
    for (var gx = 78; gx < 230; gx += 26) { g.fillStyle = '#0A0408'; g.fillRect(gx, rail + 20, 8, 7); g.fillStyle = s.rim; g.fillRect(gx, rail + 18, 8, 1); }
    c.rail = rail + 20; return c;
  }
  function shipImg(big) { var k = seaI + (big ? 'B' : 'N'); return shipC[k] || (shipC[k] = paintShip(SEAS[seaI], big)); }

  /* ------------------------------------------------------------ figures */
  function Foe(type, id) { this.type = type; this.id = id; this.h = P.enemy(id); this.max = this.hp = KN.hp[type]; this.state = 'rail'; this.x = 0; this.y = 0; this.t = T; this.slot = -1; this.hitT = -9; this.kb = 0; this.atkAt = T + rnd(0.6, 1.2); this.rx = 0; }
  function deckFoes() { return foes.filter(function (f) { return f.state !== 'rail' && f.state !== 'dead'; }); }
  function slotX(i) { return (boss ? HXB : HX) + 58 + i * 42; }
  function front() { var o = null; foes.forEach(function (f) { if ((f.state === 'idle' || f.state === 'windup' || f.state === 'strike') && f.slot === 0 && Math.abs(f.x - slotX(0)) < 6) o = f; }); return o; }
  function target() { var f = front(); if (f) return f; if (boss && (boss.phase === 'fight' || boss.phase === 'attack')) return boss; return null; }
  function freeSlot() { var used = {}; foes.forEach(function (f) { if (f.state !== 'rail' && f.state !== 'dead') used[f.slot] = 1; }); for (var i = 0; i < KN.onDeck; i++) if (!used[i]) return i; return -1; }

  function newShip(n, big) {
    var crew = [];
    if (big) crew = ['fodder', 'fodder'];
    else { var cnt = 3 + Math.floor(Math.random() * 2); for (var i = 0; i < cnt; i++) crew.push(Math.random() < 0.45 ? 'fodder' : (n >= 3 && Math.random() < 0.2 ? 'heavy' : 'normal')); if (n > 5 && n % 4 === 3) crew[crew.length - 1] = 'elite'; }
    return { x: HULL0, off: 230, state: 'arrive', t: T, big: big, rot: 0, sink: 0, hook: 0, crew: crew, sent: 0, nextSend: T + 0.75, img: shipImg(big) };
  }
  function railFoes() { return foes.filter(function (f) { return f.state === 'rail'; }); }
  function topUpRail() { if (!ship || ship.state === 'sink') return; while (railFoes().length < 2 && ship.crew.length) { var ty = ship.crew.shift(), f = new Foe(ty, pick(CREW[ty])); f.rx = 14 + railFoes().length * 26; foes.push(f); } }
  function startWave(n) {
    wave = n; var big = n % KN.bossEvery === 0; ship = newShip(n, big); if (big) log('special', 'bigship');
    topUpRail();
  }
  function sendBoarder() {
    var rf = railFoes(); if (!rf.length) return false; var sl = freeSlot(); if (sl < 0) return false;
    var f = rf[0]; f.slot = sl; f.sx = ship.x + f.rx; f.sy = ship.img.rail; f.t = T;
    if (Math.random() < 0.55) { f.state = 'swing'; log('special', 'swing'); } else { f.state = 'jump'; }
    rf.slice(1).forEach(function (o) { o.rx = 14; }); topUpRail(); return true;
  }
  function pivot() { return { x: ship.x - 50, y: 52 }; }

  /* ------------------------------------------------------------ hero */
  function heroHurt(n) {
    hero.hp -= n; hero.hitT = T; shake = Math.max(shake, n > 150 ? 8 : 3); log('hurt', n);
    num(hero.x, GY - 64, '-' + n, '#FF6A5A', n > 150 ? 64 : 40);
    if (hero.hp <= hero.max * KN.secondWindAt) { hero.hp = hero.max; hero.wind = T; log('special', 'second_wind'); word('SECOND WIND', hero.x, GY - 90, '#B8F07C'); }
  }
  function num(x, y, s, col, size) { var n = fx.filter(function (q) { return q.k === 'num' && T - q.t0 < 0.45 && Math.abs(q.bx - x) < 24; }).length; fx.push({ k: 'num', bx: x, x: x + 12, y: y - n * 9, s: s, col: col, size: size || 34, t0: T }); }
  function word(s, x, y, col) { fx.push({ k: 'word', x: x, y: y, s: s, col: col, t0: T }); }
  function spark(x, y, big) { fx.push({ k: 'spark', x: x, y: y, big: big, t0: T }); }
  function splash(x) { fx.push({ k: 'splash', x: x, t0: T }); }

  function hitFoe(f, dmg, crit, src) {
    if (f.boss) { f.hp -= dmg; num(f.cx, 140, String(dmg), crit ? '#FFD23C' : '#FFF4D8', crit ? 50 : 36); spark(f.cx - 30, 180, crit); log('hit', dmg); return; }
    f.hp -= dmg; f.hitT = T; f.kb = crit ? 8 : 4; log('hit', dmg);
    num(f.x, GY - 62, String(dmg), crit ? '#FFD23C' : '#FFF4D8', src === 'card' ? 64 : crit ? 50 : 34); spark(f.x - 6, GY - 30, crit || src === 'card');
    if (f.hp <= 0) kill(f, src === 'finisher');
  }
  function kill(f, fin) {
    if (f.state === 'dead') return; f.state = 'dead'; f.t = T; f.dx0 = f.x; f.dy0 = f.y || GY; log('kill', f.type);
    var v = (KN.coinKill + wave) * (fin ? KN.finishX : 1) * (f.type === 'elite' ? 3 : 1); coinsFrom(f.x, GY - 30, v, fin ? 14 : 5);
  }
  function coinsFrom(wx, wy, value, n) { var s = toScreen(wx, wy); for (var i = 0; i < n; i++) flyC.push({ x: s.x, y: s.y, vx: rnd(-260, 260), vy: rnd(-520, -220), t0: T + i * 0.03, v: value / n }); }

  /* ------------------------------------------------------------ camera */
  function cam() { var s = SIZES[sizeI], k = s.k; return { k: k, l: s.l, t: GY - 570 / k }; }
  function toScreen(wx, wy) { var c = cam(); return { x: (wx - c.l) * c.k, y: (wy - c.t) * c.k }; }

  /* ------------------------------------------------------------ the boss (m2 lane, drawn into our scene) */
  function startBoss() {
    var id = BOSSES[bossN % BOSSES.length], B = M2.get(id);
    boss = { boss: true, B: B, id: id, max: KN.bossHp[Math.min(bossN, 2)], phase: 'enter', bt: 0, hitDone: false, lastAtk: T, cx: 300 };
    boss.hp = boss.max; document.getElementById('bossNm').textContent = B.name; document.getElementById('boss').style.display = 'block'; log('boss_in', B.name); hero.tx = HXB;
  }
  function updBoss(dt) {
    var b = boss, K = b.B.keys, ms = dt * 1000;
    if (b.phase === 'enter') { b.bt += ms; if (b.bt >= K.enter + 300) b.phase = 'fight'; }
    else if (b.phase === 'fight') {
      b.bt += ms; if (b.bt > K.tell - 60) b.bt = K.enter + 300;
      if (b.hp > 0 && T - b.lastAtk > (b.atkN ? KN.bossAtkEvery : 4)) { b.phase = 'attack'; b.bt = K.tell; b.hitDone = false; b.atkN = (b.atkN || 0) + 1; word('!', b.cx, 120, '#FF4A3A'); }
    } else if (b.phase === 'attack') {
      b.bt += ms * (b.bt < K.trick ? KN.bossTellSlow : 1);
      if (!b.hitDone && b.bt >= K.trick + 220) { b.hitDone = true; heroHurt(KN.bossHit); }
      if (b.bt >= K.trick + 900) { b.phase = 'fight'; b.bt = K.enter + 300; b.lastAtk = T; }
    } else if (b.phase === 'break') { b.bt += ms; if (b.bt >= b.B.dur - 300) { b.phase = 'done'; bossDead(); } }
    if (b.hp <= 0 && (b.phase === 'fight' || b.phase === 'attack')) { b.phase = 'break'; b.bt = K.brk; }
  }
  function bossDead() {
    log('boss_dead', boss.B.name); coinsFrom(300, 160, KN.coinBoss + wave * 4, 24);
    document.getElementById('boss').style.display = 'none'; boss = null; hero.tx = HX; bossN++; rewardBusy = true;
  }
  function drawBossLayers(front) {
    var b = boss, B = b.B, g = front ? bFc : bBc, t = b.bt, o = B.scene ? (B.scene(t) || {}) : {};
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 180);
    try { if (!front) { if (B.back) B.back(g, t, o); if (B.deck) B.deck(g, t, o); } else { if (B.front) B.front(g, t, o); if (B.fx) B.fx(g, t, o); } } catch (e) { (window.CORE2.errs = window.CORE2.errs || []).push(String(e)); }
    if (o.shake && front) shake = Math.max(shake, Math.min(5, o.shake));
    wc.drawImage(front ? bF : bB, 60, GY - 160);
  }

  /* ------------------------------------------------------------ cards */
  function setCard(i, id, keepCharge) { var c = cards[i], s = SK[id]; c.id = id; c.s = s; if (!keepCharge) c.charge = 0; c.el.querySelector('.w').textContent = s.w; if (thumbsOk) drawThumb(c); }
  function clipInfo(key) {
    var sp = key.split('/'), c = E.get(sp[0], sp[1]), hs = c.segs.filter(function (s) { return s.kind === 'hit'; })[0], full = c.realDur();
    var hitAt = hs ? c.realOf(hs.s) : full * 0.5, cut = hs ? hitAt + hs.real + 320 : full * 0.6;
    return { full: full, hit: Math.min(cut, full - 60), thumb: hs ? hitAt + hs.real + 150 : full * 0.5 };
  }
  var THUMB = {};
  function drawThumb(c) {
    var key = c.s.key; if (!THUMB[key]) { var inf = clipInfo(key); E.seek(key, inf.thumb); var t = mk(134, 72); t.getContext('2d').drawImage(labC, 330, 250, 560, 300, 0, 0, 134, 72); THUMB[key] = t; E.S.clip = null; E.S.paused = true; }
    var g = c.cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(THUMB[key], 0, 0);
  }
  function fireCard(i, byTap) {
    var c = cards[i]; if (mode !== 'live' || rewardBusy || !engineOk) { nope(c); return false; }
    if (c.charge < 1) { nope(c); return false; }
    var tg = target(); if (!tg) { nope(c); return false; }
    c.charge = 0; c.fullAt = -1; lastCard = T; log('card', c.s.w);
    var inf = clipInfo(c.s.key), fin;
    if (tg.boss) fin = tg.hp <= tg.max * KN.bossFinishAt || c.s.dmg * KN.bossCardX >= tg.hp;
    else fin = tg.hp <= tg.max * KN.finishAt || c.s.dmg >= tg.hp;
    if (fin && c.s.fin) inf = clipInfo(c.s.fin);
    playClip(fin && c.s.fin ? c.s.fin : c.s.key, fin ? inf.full - 40 : inf.hit, function () { resolveCard(c, tg, fin); });
    return true;
  }
  function nope(c) { c.el.classList.remove('nope'); void c.el.offsetWidth; c.el.classList.add('nope'); }
  function resolveCard(c, tg, fin) {
    shake = 6;
    if (tg.boss) {
      if (fin) { tg.hp = 0; log('special', 'finisher'); word('FINISHER!', 300, 120, '#FFD23C'); coinsFrom(300, 150, 40 + wave * 4, 18); }
      else hitFoe(tg, c.s.dmg * KN.bossCardX, true, 'card');
      foes.forEach(function (f) { if (f.state !== 'rail' && f.state !== 'dead') hitFoe(f, c.s.spl, false, 'card'); });
      return;
    }
    if (fin) { log('special', 'finisher'); word('FINISHER!', tg.x, GY - 84, '#FFD23C'); num(tg.x, GY - 62, String(Math.max(c.s.dmg, tg.hp)), '#FFD23C', 72); kill(tg, true); }
    else hitFoe(tg, c.s.dmg, true, 'card');
    foes.forEach(function (f) { if (f !== tg && f.state !== 'rail' && f.state !== 'dead') hitFoe(f, c.s.spl, false, 'card'); });
  }
  function playClip(key, cut, done) {
    clip = { key: key, cut: cut, el: 0, done: done }; mode = 'clip';
    E.S.clip = null; E.S.prev = null; E.S.list = [key]; E.S.idx = 0; E.S.speed = speed; E.S.paused = false; E.setClip(key); labC.style.visibility = 'visible';
  }
  function endClip() { E.S.paused = true; E.S.clip = null; labC.style.visibility = 'hidden'; mode = 'live'; var d = clip.done; clip = null; if (d) d(); }

  /* ------------------------------------------------------------ the reward after a boss: Sky Tear, then a new skill lands on a card */
  function reward() {
    log('reward', 'sky_tear');
    playClip('m6/sky_tear', clipInfo('m6/sky_tear').full - 40, function () {
      var ns = NEWSK[(bossN - 1) % NEWSK.length], slot = ns[0], c = cards[slot], r = c.el.getBoundingClientRect(), st = document.getElementById('stage').getBoundingClientRect(), sc = st.width / 1280;
      var tx = (r.left - st.left) / sc + 67, ty = (r.top - st.top) / sc + 36;
      flyC.push({ skill: SK[ns[1]], x: 640, y: 300, tx: tx, ty: ty, t0: T, dur: 0.9, done: function () { setCard(slot, ns[1]); c.charge = 1; c.fullAt = T; c.el.classList.add('newc'); setTimeout(function () { c.el.classList.remove('newc'); }, 2600); log('reward', 'new_skill:' + ns[1]); } });
      seaI = Math.min(SEAS.length - 1, seaI + 1); log('special', 'sea_' + (seaI + 1));
      at(1.0, function () { rewardBusy = false; wave++; log('wave', wave); startWave(wave); });
    });
  }

  /* ------------------------------------------------------------ simulation */
  function update(dt) {
    T += dt; for (var i = events.length - 1; i >= 0; i--) if (T >= events[i].t) { var ev = events[i]; events.splice(i, 1); ev.fn(); }
    // ship
    if (ship) {
      var st = T - ship.t;
      if (ship.state === 'arrive') { ship.off = 230 * (1 - eo(st / KN.slide)); ship.hook = Math.max(0, Math.min(1, (st - KN.slide + 0.1) / 0.3)); if (st >= KN.slide + 0.2) { ship.state = 'hold'; ship.off = 0; ship.hook = 1; log('special', 'grapple'); } }
      ship.x = HULL0 + ship.off;
      if (ship.state !== 'sink' && st > 0.45 && T >= ship.nextSend && !(ship.state === 'arrive' && st < KN.slide * 0.6)) { if (sendBoarder()) ship.nextSend = T + KN.sendGap; }
      var alive = foes.filter(function (f) { return f.state !== 'dead'; }).length;
      if (ship.big && ship.state === 'hold' && !boss && !ship.bossDone && alive === 0 && !ship.crew.length) { ship.bossDone = true; startBoss(); }
      if (ship.state === 'hold' && alive === 0 && !ship.crew.length && !boss && (!ship.big || ship.bossDone) && !ship.sinkAt) ship.sinkAt = T + 0.25;
      if (ship.sinkAt && T >= ship.sinkAt && ship.state === 'hold') {
        ship.state = 'sink'; ship.t = T; wreck = ship; log('special', 'sink'); if (!ship.big) { wave++; log('wave', wave); } coinsFrom(400, 200, KN.coinSink + wave * 2, 8); splash(DECK_END + 12);
        hero.hp = Math.min(hero.max, hero.hp + hero.max * KN.regen); var was = ship; ship = null; foes = foes.filter(function (f) { return f.state !== 'dead' || T - f.t < 1.2; });
        if (was.big) at(1.4, reward); else at(0.55, function () { startWave(wave); });
      }
    }
    if (wreck) { var ws = T - wreck.t; wreck.hook = Math.max(0, 1 - ws / 0.2); wreck.rot = 0.22 * eo(ws / 1.4); wreck.sink = 90 * Math.pow(Math.min(1, ws / 1.6), 1.6); if (ws > 1.7) wreck = null; }
    if (boss) { updBoss(dt); if (boss && ship && (boss.phase === 'fight' || boss.phase === 'attack') && T - (boss.esc || boss.lastAtk) > KN.escortEvery && deckFoes().length + railFoes().length < 2) { boss.esc = T; ship.crew.push('fodder'); topUpRail(); } }
    // hero
    hero.x += Math.sign(hero.tx - hero.x) * Math.min(Math.abs(hero.tx - hero.x), 90 * dt);
    var tg = target();
    if (tg && Math.abs(hero.x - hero.tx) < 2 && T >= hero.next) { hero.at = T; hero.next = T + KN.atkGap; hero.pend = { t: T + 0.18, tg: tg }; }
    if (hero.pend && T >= hero.pend.t) { var p = hero.pend; hero.pend = null; if (p.tg && (p.tg.boss ? boss === p.tg && boss.hp > 0 : p.tg.state !== 'dead')) { var crit = Math.random() < KN.crit, d = R(rnd(KN.heroHit[0], KN.heroHit[1] + 1)) * (crit ? KN.critX : 1); hitFoe(p.tg, Math.floor(d), crit, 'basic'); } }
    // foes
    foes.forEach(function (f) { updFoe(f, dt); });
    foes = foes.filter(function (f) { return !(f.state === 'dead' && T - f.t > 1.0); });
    // compact slots toward the hero
    var dk = foes.filter(function (f) { return f.slot >= 0 && f.state !== 'rail' && f.state !== 'dead'; }).sort(function (a, b) { return a.slot - b.slot; });
    dk.forEach(function (f, i) { if (f.slot !== i && (f.state === 'idle')) { f.slot = i; f.state = 'walk'; } });
    // cards
    cards.forEach(function (c) {
      if (mode === 'live' && !rewardBusy && c.charge < 1) { c.charge = Math.min(1, c.charge + dt / c.s.ch); if (c.charge >= 1) c.fullAt = T; }
    });
    if (auto && mode === 'live' && !rewardBusy && T - lastCard >= KN.cardGap) {
      var best = -1; cards.forEach(function (c, i) { if (c.charge >= 1 && T - c.fullAt >= KN.autoDelay && (best < 0 || c.fullAt < cards[best].fullAt)) best = i; });
      if (best >= 0 && target()) fireCard(best, false);
    }
    fx = fx.filter(function (q) { return T - q.t0 < (q.k === 'word' ? 1.2 : q.k === 'splash' ? 0.7 : 0.9); });
    if (shake > 0) shake = Math.max(0, shake - dt * 30);
  }
  function updFoe(f, dt) {
    var st = T - f.t; f.kb = Math.max(0, f.kb - dt * 40);
    if (f.state === 'rail') { if (ship) { f.x = ship.x + f.rx; f.y = ship.img.rail; } return; }
    if (f.state === 'swing') {
      var pv = pivot(), rr = Math.hypot(f.sx - pv.x, f.sy - pv.y), a0 = Math.atan2(f.sx - pv.x, f.sy - pv.y), a1 = -a0 * 0.85, u = Math.min(1, st / 0.85), a = a0 + (a1 - a0) * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
      f.x = pv.x + Math.sin(a) * rr; f.y = pv.y + Math.cos(a) * rr; f.rope = pv; if (u >= 1) { f.state = 'fall'; f.t = T; f.fx0 = f.x; f.fy0 = f.y; f.rope = null; } return;
    }
    if (f.state === 'jump') { var u2 = Math.min(1, st / 0.7), tx = slotX(f.slot); f.x = f.sx + (tx - f.sx) * u2; f.y = f.sy + (GY - f.sy) * u2 - Math.sin(u2 * Math.PI) * 48; if (u2 >= 1) { f.state = 'land'; f.t = T; f.y = GY; } return; }
    if (f.state === 'fall') { var u3 = Math.min(1, st / 0.28), tx2 = slotX(f.slot); f.x = f.fx0 + (tx2 - f.fx0) * u3; f.y = f.fy0 + (GY - f.fy0) * u3 * u3; if (u3 >= 1) { f.state = 'land'; f.t = T; f.y = GY; } return; }
    if (f.state === 'land') { f.y = GY; if (st > 0.2) { f.state = 'walk'; f.t = T; } return; }
    if (f.state === 'walk') { var tx3 = slotX(f.slot), d = tx3 - f.x; f.x += Math.sign(d) * Math.min(Math.abs(d), 80 * dt); if (Math.abs(d) < 1) { f.state = 'idle'; f.t = T; f.atkAt = Math.max(f.atkAt, T + 0.15); } return; }
    if (f.state === 'idle' && f.slot <= 1 && T >= f.atkAt && mode === 'live' && Math.abs(f.x - slotX(f.slot)) < 4) { f.state = 'windup'; f.t = T; return; }
    if (f.state === 'windup' && st >= KN.windup) { f.state = 'strike'; f.t = T; f.dealt = false; return; }
    if (f.state === 'strike') { if (!f.dealt && st >= 0.2) { f.dealt = true; heroHurt(R(rnd(KN.foeHit[0], KN.foeHit[1])) * (f.type === 'elite' ? 2 : f.type === 'fodder' ? 0.6 : 1) | 0); } if (st >= 0.45) { f.state = 'idle'; f.t = T; f.atkAt = T + rnd(KN.foeGap[0], KN.foeGap[1]); } return; }
  }

  /* ------------------------------------------------------------ drawing */
  function fig(h, o) { E.fig(wc, h, o); }
  function shadowAt(x, y, w) { wc.fillStyle = 'rgba(30,10,20,0.4)'; wc.fillRect(R(x - w / 2), R(y), R(w), 2); wc.fillRect(R(x - w / 2 + 3), R(y + 2), R(w - 6), 1); }
  function drawShip(s) {
    var img = s.img, sx = s.x - 60, sy = 20 + (s.sink || 0);
    wc.save(); if (s.rot) { wc.translate(s.x + 80, 250 + (s.sink || 0)); wc.rotate(-s.rot); wc.translate(-(s.x + 80), -(250 + (s.sink || 0))); }
    wc.drawImage(img, R(sx), R(sy)); wc.restore();
  }
  function drawHooks(s) {
    if (!s.hook) return; [[12, DECK_END - 24], [44, DECK_END - 70]].forEach(function (h, i) {
      var x0 = s.x + h[0], y0 = s.img.rail - 1 + (s.sink || 0), x1 = h[1], y1 = BWY - 3, u = s.hook, xe = x0 + (x1 - x0) * u, ye = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 16 * (s.state === 'arrive' ? 1 : 0);
      var n = Math.max(2, R(Math.hypot(xe - x0, ye - y0))); for (var j = 0; j <= n; j++) { var q = j / n, sag = Math.sin(q * Math.PI) * 3; wc.fillStyle = j % 3 ? '#2A1A10' : '#C8A070'; wc.fillRect(R(x0 + (xe - x0) * q), R(y0 + (ye - y0) * q + sag), 1, 1); }
      wc.fillStyle = '#20242E'; wc.fillRect(R(xe) - 2, R(ye) - 1, 5, 3); wc.fillStyle = '#9AA6B8'; wc.fillRect(R(xe) - 3, R(ye) + 1, 2, 3); wc.fillRect(R(xe) + 2, R(ye) + 1, 2, 3);
    });
  }
  function foePose(f) {
    var st = T - f.t, o = { x: f.x + f.kb, y: f.y || GY, flip: true, anim: 'idle', tick: Math.floor(T * 10) % 8 };
    if (f.state === 'swing') { o.anim = 'jump'; o.tick = 1; }
    else if (f.state === 'jump') { o.anim = st < 0.35 ? 'jump' : 'fall'; o.tick = 1; }
    else if (f.state === 'fall') { o.anim = 'fall'; o.tick = 1; }
    else if (f.state === 'land') { o.anim = 'land'; o.tick = Math.min(3, Math.floor(st / 0.05)); }
    else if (f.state === 'walk') { o.anim = 'walkin'; o.tick = Math.floor(T * 12) % 8; }
    else if (f.state === 'windup') { o.anim = 'crouch'; o.tick = Math.min(4, Math.floor(st / 0.12)); o.x += 2; }
    else if (f.state === 'strike') { o.anim = 'attack'; o.tick = Math.min(9, Math.floor(st / 0.045)); o.x -= R((f.slot === 1 ? 26 : 12) * Math.sin(Math.min(1, st / 0.4) * Math.PI)); }
    if (T - f.hitT < 0.2 && f.state !== 'dead') { o.anim = 'hit'; o.tick = 1 + Math.min(3, Math.floor((T - f.hitT) / 0.05)); }
    if (f.state === 'dead') { var u = Math.min(1, st / 0.85), tx = DECK_END + 14 + (f.slot % 2) * 6; o.anim = 'hurt_air'; o.tick = st < 0.1 ? 0 : 1; o.x = f.dx0 + (tx - f.dx0) * u; o.y = f.dy0 + (262 - f.dy0) * u * u - Math.sin(u * Math.PI) * 30; o.rot = 0.2 * u; o.u = u; }
    return o;
  }
  function drawFoe(f) {
    var o = foePose(f);
    if (f.state === 'dead') { if (o.u >= 1) { if (!f.splashed) { f.splashed = 1; splash(o.x); } return; }
      wc.fillStyle = '#FFE6B8'; for (var i = 1; i <= 3; i++) { var bu = Math.max(0, o.u - i * 0.06), bx = f.dx0 + (DECK_END + 14 - f.dx0) * bu, by = f.dy0 + (262 - f.dy0) * bu * bu - Math.sin(bu * Math.PI) * 30; wc.fillRect(R(bx) - 6, R(by) - 30 - i * 2, 10 - i * 2, 1); }
      if (o.y > 240) { wc.save(); wc.beginPath(); wc.rect(0, 0, WW, 246); wc.clip(); fig(f.h, o); wc.restore(); } else fig(f.h, o); return; }
    if (f.rope) { var pv = f.rope, hx = o.x - 2, hy = o.y - 44, n = R(Math.hypot(hx - pv.x, hy - pv.y)); for (var j = 0; j <= n; j++) { var q = j / n; wc.fillStyle = j % 3 ? '#1A100A' : '#B08A5A'; wc.fillRect(R(pv.x + (hx - pv.x) * q), R(pv.y + (hy - pv.y) * q), 1, 1); } }
    var onDeck = f.state !== 'rail' && f.state !== 'swing' && !(f.state === 'jump' && o.y < GY - 4);
    if (f.state === 'rail' || onDeck) shadowAt(o.x, (f.state === 'rail' ? f.y : GY), 22); else shadowAt(o.x, GY, 12);
    if (T - f.hitT < 0.06) o.mode = 'tint:#FFF4D8:0.45';
    fig(f.h, o);
    if (f.state === 'windup') { var bl = Math.floor(T * 12) % 2; wc.fillStyle = bl ? '#FF3A2A' : '#FFD0A0'; wc.fillRect(R(o.x) - 1, R(o.y) - 72, 3, 8); wc.fillRect(R(o.x) - 1, R(o.y) - 62, 3, 3); }
    if (f.state !== 'rail' && f.state !== 'swing') hpBar(o.x, o.y - 66, 20, f.hp / f.max, '#E8402C', f.hp <= f.max * KN.finishAt);
  }
  function hpBar(x, y, w, u, col, flash) {
    x = R(x - w / 2); y = R(y); wc.fillStyle = '#140A14'; wc.fillRect(x - 1, y - 1, w + 2, 5); wc.fillStyle = '#3A0A14'; wc.fillRect(x, y, w, 3);
    wc.fillStyle = flash && Math.floor(T * 8) % 2 ? '#FFF4D8' : col; wc.fillRect(x, y, Math.max(0, R(w * u)), 3);
  }
  function heroPose() {
    var o = { x: hero.x, y: GY, anim: 'idle', tick: Math.floor(T * 10) % 8 }, as = T - hero.at;
    if (Math.abs(hero.tx - hero.x) > 1) { o.anim = 'dash'; o.tick = Math.floor(T * 8) % 2; }
    else if (as < 0.44) { o.anim = 'attack'; o.tick = Math.min(9, Math.floor(as / 0.044)); o.x += R(7 * Math.sin(Math.min(1, as / 0.44) * Math.PI)); }
    if (T - hero.hitT < 0.22) { o.anim = 'hit'; o.tick = 1 + Math.min(3, Math.floor((T - hero.hitT) / 0.055)); o.x -= 3; }
    if (hero.wind && T - hero.wind < 0.5) o.mode = 'tint:#B8F07C:0.5';
    return o;
  }
  function render() {
    var s = SEAS[seaI]; wc.setTransform(1, 0, 0, 1, 0, 0);
    wc.drawImage(bgC[seaI] || (bgC[seaI] = paintBg(s)), 0, 0);
    if (wreck) { drawShip(wreck); }
    if (ship) drawShip(ship);
    wc.fillStyle = s.sea[1]; wc.fillRect(DECK_END, 246, WW, 50); wc.fillStyle = s.sea[2]; wc.fillRect(DECK_END, 258, WW, 40); wc.fillStyle = '#E8D8C8'; for (var x = DECK_END; x < WW; x += 9) wc.fillRect(x + R(Math.sin(T * 3 + x) * 2), 246, 5, 1);
    wc.drawImage(deckC, 0, 0);
    if (wreck) drawHooks(wreck); if (ship) drawHooks(ship);
    if (boss) drawBossLayers(false);
    foes.filter(function (f) { return f.state === 'rail'; }).forEach(drawFoe);
    var ho = heroPose(); shadowAt(ho.x, GY, 24); fig(HERO, ho); hpBar(ho.x, GY - 66, 26, hero.hp / hero.max, '#3FD46A', false);
    foes.filter(function (f) { return f.state !== 'rail'; }).sort(function (a, b) { return a.slot - b.slot; }).forEach(drawFoe);
    if (boss) drawBossLayers(true);
    fx.forEach(function (q) {
      var a = T - q.t0;
      if (q.k === 'spark') { var L = (q.big ? 10 : 6) * (a < 0.05 ? 1 : Math.max(0, 1 - a / 0.15)); if (L > 0) { wc.fillStyle = a < 0.04 ? '#FFFFFF' : '#FFE27A'; wc.fillRect(R(q.x - L), R(q.y), R(2 * L), 2); wc.fillRect(R(q.x), R(q.y - L), 2, R(2 * L)); } }
      if (q.k === 'splash') { var u = a / 0.7; for (var i = -3; i <= 3; i++) { var hh = R(Math.sin(Math.min(1, u * 1.4) * Math.PI) * (16 - Math.abs(i) * 3)); wc.fillStyle = i % 2 ? '#9FE8FF' : '#E8FCFF'; if (hh > 0) wc.fillRect(R(q.x + i * 3), 246 - hh, 2, hh); } }
    });
    // to the screen
    var c = cam(), sh = shake ? R((Math.random() - 0.5) * shake) : 0;
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.imageSmoothingEnabled = false; lc.fillStyle = '#07060C'; lc.fillRect(0, 0, 1280, 720);
    lc.drawImage(world, c.l, c.t, 1280 / c.k, 720 / c.k, sh, sh * 0.5, 1280, 720);
    // words and numbers in screen space
    lc.textAlign = 'center'; lc.textBaseline = 'middle'; lc.lineJoin = 'round';
    foes.forEach(function (f) { if (f.state !== 'dead' && f.state !== 'rail' && f.state !== 'swing' && f.hp <= f.max * KN.finishAt) { var p = toScreen(f.x - 4, GY - 76); txt('FINISH', p.x - 30, p.y, 28, Math.floor(T * 6) % 2 ? '#FFD23C' : '#FFF4B0'); } });
    if (boss && boss.hp <= boss.max * KN.bossFinishAt && boss.hp > 0) { var bp = toScreen(300, 108); txt('FINISH', bp.x, bp.y, 40, Math.floor(T * 6) % 2 ? '#FFD23C' : '#FFF4B0'); }
    fx.forEach(function (q) {
      var a = T - q.t0, p = toScreen(q.x, q.y);
      if (q.k === 'num') { var pop = a < 0.1 ? 1 + 0.4 * Math.sin(a / 0.1 * Math.PI) : 1; txt(q.s, p.x, p.y - Math.min(a, 0.4) * 70, q.size * pop, q.col); }
      if (q.k === 'word') { var sc = a < 0.12 ? 0.6 + a / 0.12 * 0.5 : 1.1; txt(q.s, p.x, p.y, 52 * sc, q.col); }
    });
    if (T < 2.2) { var hp = toScreen(hero.x, GY - 84); txt('YOU', hp.x, hp.y - 26, 40, '#FFE27A'); lc.fillStyle = '#FFE27A'; for (var k = 0; k < 10; k++) lc.fillRect(R(hp.x - 10 + k), R(hp.y + k), 20 - 2 * k, 2); }
  }
  function txt(s, x, y, size, col) { lc.font = R(size) + "px 'Jersey 25', monospace"; lc.lineWidth = Math.max(5, size / 6); lc.strokeStyle = '#140C1C'; lc.strokeText(s, R(x), R(y)); lc.fillStyle = col; lc.fillText(s, R(x), R(y)); }

  function drawFly(dt) {
    fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, 1280, 720);
    var CX = 1180, CY = 40;
    flyC = flyC.filter(function (q) {
      var a = T - q.t0; if (a < 0) return true;
      if (q.skill) { var u = Math.min(1, a / q.dur), x = q.x + (q.tx - q.x) * eo(u), y = q.y + (q.ty - q.y) * eo(u) - Math.sin(u * Math.PI) * 120; fc.fillStyle = '#FF6FA8'; fc.fillRect(R(x) - 56, R(y) - 34, 112, 68); var th = THUMB[q.skill.key]; if (th) fc.drawImage(th, R(x) - 52, R(y) - 30, 104, 60); fc.font = "34px 'Jersey 25', monospace"; fc.textAlign = 'center'; fc.lineWidth = 6; fc.strokeStyle = '#140C1C'; fc.strokeText('NEW: ' + q.skill.w, R(x), R(y) - 52); fc.fillStyle = '#FFB0D0'; fc.fillText('NEW: ' + q.skill.w, R(x), R(y) - 52); if (u >= 1) { q.done(); return false; } return true; }
      var b = 0.35, px, py;
      if (a < b) { px = q.x + q.vx * a; py = q.y + q.vy * a + 1400 * a * a; q.px = px; q.py = py; }
      else { var u2 = Math.min(1, (a - b) / 0.45); px = q.px + (CX - q.px) * u2 * u2; py = q.py + (CY - q.py) * u2 * u2; if (u2 >= 1) { coins += q.v; bump(); return false; } }
      var w = R(Math.abs(Math.cos(a * 14)) * 10) + 3; fc.fillStyle = '#7A4A08'; fc.fillRect(R(px - w / 2) - 2, R(py) - 9, w + 4, 18); fc.fillStyle = '#FFD23C'; fc.fillRect(R(px - w / 2), R(py) - 7, w, 14); fc.fillStyle = '#FFF4B0'; fc.fillRect(R(px - w / 2), R(py) - 7, Math.max(1, R(w / 3)), 6);
      return true;
    });
  }
  var bumpT = 0; function bump() { bumpT = 0.12; }

  /* ------------------------------------------------------------ HUD */
  var el = {};
  function hud(dt) {
    coinShown += (coins - coinShown) * Math.min(1, dt * 10); if (Math.abs(coins - coinShown) < 0.5) coinShown = coins;
    el.coinN.textContent = Math.round(coinShown).toLocaleString('en-US'); bumpT -= dt; el.coins.className = bumpT > 0 ? 'bump' : '';
    el.pSea.textContent = 'SEA ' + (seaI + 1); el.pWave.textContent = 'WAVE ' + wave;
    var bi = KN.bossEvery - (wave % KN.bossEvery); if (wave % KN.bossEvery === 0) { el.pBoss.textContent = 'BOSS!'; el.pBoss.className = 'bi hot'; } else { el.pBoss.textContent = 'BOSS IN ' + bi % KN.bossEvery; el.pBoss.className = 'bi' + (bi === 1 ? ' hot' : ''); }
    el.hpBar.style.width = (100 * Math.max(0, hero.hp) / hero.max) + '%'; el.hpw.className = (hero.hp < hero.max * 0.3 ? 'low' : '') + (hero.wind && T - hero.wind < 0.6 ? ' flash' : '');
    el.bSize.style.visibility = mode === 'clip' ? 'hidden' : 'visible';
    if (boss) el.bossBar.style.width = (100 * Math.max(0, boss.hp) / boss.max) + '%';
    var handOn = null;
    cards.forEach(function (c, i) {
      var full = c.charge >= 1; c.bar.style.width = (100 * c.charge) + '%'; c.veil.style.height = (72 * (1 - c.charge)) + 'px';
      var cls = 'card' + (full ? ' full pulse' : '') + ((full && (!auto || !firstFullShown || c.firstShow)) ? ' showtap' : '') + (c.el.classList.contains('nope') ? ' nope' : '') + (c.el.classList.contains('newc') ? ' newc' : '');
      if (full && !firstFullShown) { firstFullShown = true; c.firstShow = true; }
      if (c.firstShow && !full) c.firstShow = false;
      if (c.el.className !== cls) c.el.className = cls;
      if (full && (c.firstShow || !auto) && !handOn) handOn = c;
    });
    if (handOn && mode === 'live') { var r = handOn.el.offsetLeft + el.cards.offsetLeft - el.cards.offsetWidth / 2; el.hand.style.display = 'block'; el.hand.style.left = (r + 80) + 'px'; el.hand.style.top = (560 + Math.round(Math.sin(T * 8) * 6) + 8) + 'px'; } else el.hand.style.display = 'none';
  }
  function fit() { var w = window.innerWidth, h = window.innerHeight, s = Math.min(w / 1280, h / 720), st = document.getElementById('stage'); st.style.transform = 'scale(' + s + ')'; st.style.left = R((w - 1280 * s) / 2) + 'px'; st.style.top = R((h - 720 * s) / 2) + 'px'; }
  function setSize(i) { sizeI = (i + 3) % 3; el.bSize.textContent = 'SIZE ' + (sizeI + 1); }
  function setAuto(b) { auto = !!b; el.bAuto.textContent = auto ? 'AUTO' : 'MANUAL'; el.bAuto.className = 'btn ' + (auto ? 'on' : 'man'); }
  function setSpeed(n) { speed = n; el.bSpeed.className = 'btn' + (n > 1 ? ' on' : ''); E.S.speed = n; }

  /* ------------------------------------------------------------ loop */
  var last = 0;
  function frame(now) {
    var rdt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; var dt = rdt * speed;
    if (mode === 'clip') { E.S.speed = speed; clip.el += dt * 1000; if (clip.el >= clip.cut) endClip(); T += dt; for (var i = events.length - 1; i >= 0; i--) if (T >= events[i].t && events[i].clipOk) { var ev = events[i]; events.splice(i, 1); ev.fn(); } }
    else update(dt);
    if (mode === 'live') render();
    drawFly(dt); hud(rdt); requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------ the first five seconds (scripted opening) */
  function opening() {
    hero = { x: HX, tx: HX, hp: 1000, max: 1000, at: -0.22, next: 0.23, hitT: -9 };
    ship = newShip(1, false); ship.state = 'hold'; ship.off = 0; ship.hook = 1; ship.x = HULL0; ship.crew = []; ship.nextSend = 1.0; log('wave', 1);
    var A = new Foe('normal', 'm1_brawler'); A.hp = 31; A.state = 'idle'; A.slot = 0; A.x = slotX(0); A.y = GY; A.atkAt = 0.9; foes.push(A);
    var D0 = new Foe('normal', 'm1_keg'); D0.state = 'dead'; D0.t = -0.25; D0.dx0 = slotX(0) + 10; D0.dy0 = GY; D0.slot = 1; foes.push(D0);
    var B = new Foe('normal', 'm1_swinger'); B.max = B.hp = 75; B.slot = 1; B.sx = ship.x + 14; B.sy = ship.img.rail; B.state = 'swing'; B.t = -0.15; foes.push(B);
    var C = new Foe('fodder', 'm1_powder'); C.rx = 14; foes.push(C);
    var D = new Foe('fodder', 'm1_keg'); D.rx = 40; foes.push(D);
    ship.nextSend = 1.1;
  }

  function boot() {
    P = window.PEOPLE; live = document.getElementById('live'); lc = live.getContext('2d'); labC = document.getElementById('lab'); flyCv = document.getElementById('fly'); fc = flyCv.getContext('2d');
    world = mk(WW, WH); wc = world.getContext('2d'); bB = mk(320, 180); bBc = bB.getContext('2d'); bF = mk(320, 180); bFc = bF.getContext('2d');
    ['coinN', 'coins', 'pSea', 'pWave', 'pBoss', 'hpBar', 'hpw', 'bossBar', 'cards', 'hand', 'bAuto', 'bSpeed', 'bSize'].forEach(function (id) { el[id] = document.getElementById(id); });
    fit(); window.addEventListener('resize', fit);
    E.boot(function () { engineOk = true; if (mode !== 'clip') { E.S.clip = null; E.S.paused = true; } });
    if (window.M1CAST) M1CAST.install(); HERO = E.hero;
    document.getElementById('loadw').style.display = 'none';
      M2.boot(function () {
        deckC = deckC || paintDeck(); bgC[0] = bgC[0] || paintBg(SEAS[0]);
        ['WEAPON', 'STYLE', 'FRUIT', 'ULTIMATE'].forEach(function (slot, i) {
          var d = document.createElement('div'); d.className = 'card'; d.innerHTML = '<canvas width="134" height="72"></canvas><div class="veil"></div><div class="w"></div><div class="ch"><div></div></div><div class="tap">TAP</div>';
          el.cards.appendChild(d); var c = { el: d, cv: d.querySelector('canvas'), veil: d.querySelector('.veil'), bar: d.querySelector('.ch div'), charge: 0, fullAt: -1, slot: slot }; cards.push(c);
          d.addEventListener('pointerdown', function (e) { e.stopPropagation(); fireCard(i, true); });
        });
        setCard(0, 'keel'); setCard(1, 'smoke'); setCard(2, 'moon'); setCard(3, 'sky');
        setTimeout(function thumbs() { if (mode === 'clip') return setTimeout(thumbs, 300); thumbsOk = true; cards.forEach(function (c) { drawThumb(c); }); ['lantern', 'light', 'quake'].forEach(function (k) { drawThumb({ s: SK[k], cv: mk(134, 72) }); }); clipInfo('m6/sky_tear'); }, 400);
        cards[0].charge = 0.5; cards[1].charge = 0.15; cards[2].charge = 0.1; cards[3].charge = 0.0;
        labC.style.visibility = 'hidden';
        el.bAuto.addEventListener('pointerdown', function (e) { e.stopPropagation(); setAuto(!auto); });
        el.bSpeed.addEventListener('pointerdown', function (e) { e.stopPropagation(); setSpeed(speed > 1 ? 1 : 2); });
        el.bSize.addEventListener('pointerdown', function (e) { e.stopPropagation(); setSize(sizeI + 1); });
        el.coins.addEventListener('pointerdown', function () { bump(); });
        document.getElementById('plate').addEventListener('pointerdown', function (e) { e.stopPropagation(); var p = document.getElementById('plate'); p.style.transform = 'translateX(-50%) scale(1.06)'; setTimeout(function () { p.style.transform = 'translateX(-50%)'; }, 120); });
        document.getElementById('stage').addEventListener('pointerdown', function () { if (mode === 'live' && hero) { hero.next = Math.min(hero.next, T); if (!target()) { hero.at = T; } } });
        window.addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') setSize(+e.key - 1); });
        opening(); started = true; window.CORE2.ready = true; requestAnimationFrame(frame);
      });
  }
  window.CORE2 = {
    ready: false, errs: [],
    state: function () { return { t: Math.round(T * 100) / 100, sea: seaI + 1, wave: wave, mode: mode, clip: clip && clip.key, hp: Math.round(hero.hp), coins: Math.round(coins), auto: auto, speed: speed, size: sizeI + 1, heroPct: Math.round(55 * SIZES[sizeI].k / 7.2), foes: foes.map(function (f) { return f.type + ':' + f.state + ':' + Math.max(0, f.hp); }), ship: ship && ship.state, boss: boss && { name: boss.B.name, hp: Math.round(boss.hp), phase: boss.phase }, cards: cards.map(function (c) { return { w: c.s.w, charge: Math.round(c.charge * 100) / 100 }; }) }; },
    tap: function (i) { return fireCard(i, true); }, auto: setAuto, speed: setSpeed, size: function (n) { setSize(n - 1); }, log: function () { return LOG.slice(); }, KN: KN
  };
  window.addEventListener('DOMContentLoaded', function () {
    var lv = document.getElementById('live'), g = lv.getContext('2d'), w0 = mk(WW, WH), x0 = w0.getContext('2d'); fit();
    bgC[0] = paintBg(SEAS[0]); deckC = paintDeck(); x0.drawImage(bgC[0], 0, 0); x0.drawImage(paintShip(SEAS[0], false), HULL0 - 60, 20); x0.drawImage(deckC, 0, 0);
    var c = SIZES[sizeI]; g.imageSmoothingEnabled = false; g.drawImage(w0, c.l, GY - 570 / c.k, 1280 / c.k, 720 / c.k, 0, 0, 1280, 720);
    window.PEOPLE.ready(boot); });
})();
