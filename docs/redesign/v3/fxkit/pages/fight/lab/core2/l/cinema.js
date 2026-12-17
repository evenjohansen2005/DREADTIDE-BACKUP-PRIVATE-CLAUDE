/* FIGHT CORE2, VARIANT L "CINEMA" (brief 062 + 061 + addendum entry 93). The camera is the idea:
   - a punch-in on every kill (zoom toward the body + a 70 ms hit-stop),
   - SLOW MOTION on the last enemy of a wave (0.25x, letterbox bars, the camera close on the last body),
   - each card has its OWN ANGLE: KEEL BREAKER = LOW (ground at the frame's bottom, tilt up with the leap), SMOKE FAN = WIDE (whole lane),
     MOONWELL = CLOSE-UP then a whip-pan to the sky, SKYFIRE SALUTE = TILT UP into the sky + a dutch roll, LANTERN SNUFF = a slow push in the dark,
   - a two-second boss entrance (bars, the camera on the sea, OLD BEACON rises, its name), a push-in on the red eye for its one big attack.
   Rule of the camera: the hero is never off screen (every shot is corrected to contain him; the boss lamp too during the boss).
   Reused, not edited: shared/people.js (hero + enemies), swarm/m1-enemies/m1_cast.js (enemy recipes), swarm/m2-bosses/kit.js + bosses_a.js
   (the golden-hour deck look and OLD BEACON, driven by its own time line). The four card skills are RE-STAGED here (after the swarm TOP
   cells KEEL BREAKER, SMOKE FAN, MOONWELL, SKYFIRE SALUTE; reward skill LANTERN SNUFF) because each needs a HIT form and a FINISH form.
   window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log() } */
(function () {
  'use strict';
  /* ---------------------------------------------------------------- world: M2's 320 x 180 deck widened and deepened (M2 y + DY = our y) */
  var W = 608, H = 342, DY = 108, GY = 160, HX = 230, BDX = HX - 78, SW = 1280, SH = 720, HEROH = 58;
  var SLOTX = [HX + 48, HX + 88, HX + 128, HX + 168];
  var SAFE_TOP = 0.13, SAFE_BOT = 0.79;   /* the plate above and the HP bar + cards below: the fight's feet must stay inside this band */
  var LAMPX = BDX + 262, LAMPY = 33, RAILY = 117, SEAY = 104;
  /* ---------------------------------------------------------------- knobs (every number in one place) */
  var KN = {
    sizes: [0.20, 0.24, 0.30], size0: 1,
    heroHp: 1000, secondWind: 0.15, regenWave: 160,
    atkMs: 450, killPause: 380, hit: [100, 132], critEvery: 6, critX: 2.2,
    foeHp: { fod: 200, norm: 480, elite: 1150 }, hpGrow: 0.07, lowAt: 0.35,
    foeDmg: { fod: 28, norm: 52, elite: 105 }, windMs: 460, atkGap: [1800, 3200],
    fill: { keel: 6, smoke: 7.5, moon: 9, sky: 14, snuff: 6.5 }, hitCharge: 0.035, killCharge: 0.05, autoDelay: 1500,
    skillPct: 0.5, skillMin: 200, bossSkill: [1000, 1300], finLoot: 3,
    bossHp: 6500, bossGrow: 1.25, bossLow: 0.2, bossFirstAtk: 2600, bossEvery: 6500, beamDmg: 240, bossEnter: 2000,
    slowRate: 0.25, slowReal: 950, bossSlowReal: 1700, punch: 0.2, punchHold: 190, punchOut: 260, stopKill: 70,
    tapCamDelay: 0,     /* COMMON 31 says no camera move within 1 s of a tap in the first minute; CINEMA breaks it on purpose (knob) */
    coinPer: { fod: 3, norm: 5, elite: 12, boss: 40 }
  };
  var COL = { ink: '#140C1C', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', pale: '#FFF4D8', cyan: '#5FD4FF', cyanL: '#C8F4FF', pink: '#FF3C6E', pinkL: '#FFB0C8', vio: '#7A3FD0', vioL: '#C9A0FF', smoke: '#5A5068', smokeL: '#8A7E96', green: '#5FD45F', navy: '#131C40', white: '#FFFFFF' };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function R(v) { return Math.round(v); }
  var seed = 12345; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function rr(a, b) { return a + (b - a) * rnd(); }

  var P, HEROF, B, cv, D, wc, X;
  var S = {
    G: 0, RT: 0, lastRT: 0, spd: 1, auto: true, size: KN.size0, sea: 1, wave: 1, coins: 0, coinsShown: 0, log: [], ev: [],
    hero: { hp: KN.heroHp, act: null, next: 900, flinch: -1e9, hits: 0, x: HX, y: GY, swHP: 0, sw: -1e9 },
    foes: [], fx: [], nums: [], words: [], fliers: [], cards: [], sk: null, slow: null, stopRT: 0, punch: null, boss: null, rew: null,
    cam: null, view: null, bars: 0, tint: null, shout: null, o: {}, dark: 0, lampsLit: [1, 1, 1], spawnLeft: 0, waveKills: 0,
    taps: 0, tapRT: -1e9, hand: true, firstFull: -1, cnt: { punch: 0, slowmo: 0, angle: 0, finisher: 0, second_wind: 0, boss_entrance: 0, eye_cam: 0 }
  };
  var T0 = null;
  function now() { return performance.now(); }
  function since() { return T0 === null ? 0 : (now() - T0) / 1000; }
  function log(e, v) { S.log.push({ t: +since().toFixed(2), e: e, v: v }); }
  function special(v) { S.cnt[v] = (S.cnt[v] || 0) + 1; log('special', v); }
  function at(dg, fn) { S.ev.push({ g: S.G + dg, fn: fn }); S.ev.sort(function (a, b) { return a.g - b.g; }); }

  /* ---------------------------------------------------------------- sprites */
  var SPR = {};
  function spr(h, anim, tick, flip) {
    var k = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0), s = SPR[k]; if (s) return s;
    s = document.createElement('canvas'); s.width = 200; s.height = 150; var g = s.getContext('2d'); g.imageSmoothingEnabled = false;
    P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip }); SPR[k] = s; return s;
  }
  var LENS = {};
  function alen(h, anim) { var k = h.id + anim; if (LENS[k] === undefined) LENS[k] = Math.max(1, P.len(h, anim)); return LENS[k]; }
  /* o = { anim, ms (age in the anim), loop, x, y, flip, rot, sx, sy, cut (split: [row, dx, dy] of the top half) } */
  function fig(c, h, o) {
    var n = alen(h, o.anim), tk = Math.floor((o.ms || 0) / 100); tk = o.loop ? tk % n : Math.min(tk, n - 1); if (tk < 0) tk = 0; if (o.anim === 'hit' && tk === 0 && n > 1) tk = 1;   /* tick 0 of PEOPLE's 'hit' is a full-white flash: never shown (COMMON 23) */
    var img = spr(h, o.anim, tk, o.flip), x = R(o.x), y = R(o.y);
    if (o.cut) { var cr = o.cut[0]; c.drawImage(img, 0, cr, 200, 150 - cr, x - 100, y - 130 + cr, 200, 150 - cr); c.drawImage(img, 0, 0, 200, cr, x - 100 + R(o.cut[1]), y - 130 + R(o.cut[2]), 200, cr); return; }
    if (o.rot || (o.sx && o.sx !== 1) || (o.sy && o.sy !== 1)) { c.save(); c.translate(x, y - (o.rot ? 28 : 0)); if (o.rot) c.rotate(o.rot); c.scale(o.sx || 1, o.sy || 1); c.drawImage(img, -100, o.rot ? -102 : -130); c.restore(); return; }
    c.drawImage(img, x - 100, y - 130);
  }

  /* ---------------------------------------------------------------- the place: M2's golden-hour deck, widened (copied look; M2.tone, lantern, shadow reused) */
  var SKY = [['#2B1B47', 0], ['#3B1F55', 12], ['#55265E', 24], ['#7A2F62', 36], ['#A63E60', 48], ['#CF5658', 60], ['#EB7650', 70], ['#F79C52', 80], ['#FFC468', 88], ['#FFDE8E', 93]];
  var SKY_N = ['#0B0C24', '#0F1230', '#13163A', '#181B44', '#1D204C', '#232654', '#2A2C5C', '#323366', '#3B3B70', '#45447A'];
  var SKY_R = ['#3A0A14', '#4A0C18', '#5A0E1C', '#6A1220', '#7C1624', '#901C26', '#A82428', '#C0302A', '#D8442C', '#EC5A30'];
  function q(p) { return Math.round(clamp(p, 0, 1) * 4) / 4; }
  function skyCol(i) { var c = SKY[i][0], o = S.o; if (o.night) c = M2.mixHex(c, SKY_N[i], q(o.night)); if (o.red) c = M2.mixHex(c, SKY_R[i], q(o.red)); return c; }
  function tone(c) { return M2.tone(c, S.o); }
  var SUNX = 400;
  var BGC = {};
  function bgKey() { return (S.o.night || 0) + '|' + (S.o.red || 0); }
  function cached(name, fn) { var k = name + bgKey(), cv2 = BGC[k]; if (!cv2) { cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H; var g = cv2.getContext('2d'); g.imageSmoothingEnabled = false; g.translate(0, DY); fn(g); BGC[k] = cv2; } return cv2; }
  function drawPlace(c, t) { c.drawImage(cached('sky', drawSkyStatic), 0, -DY); drawSkyLive(c, t); }
  function drawSkyLive(c, t) {
    var o = S.o, sx = SUNX;
    var cl = [[18, 30, 70, 4], [150, 22, 90, 3], [250, 40, 60, 3], [96, 52, 80, 3], [200, 64, 46, 2], [420, 18, 100, 3], [520, 46, 70, 2]];
    cl.forEach(function (q2, k) { var x = Math.round(q2[0] + ((t * 0.002 * (1 + k * 0.3)) % 680)) % 680 - 40; c.fillStyle = tone(k < 2 ? '#6A2A5E' : '#9A3A5E'); c.fillRect(x, q2[1], q2[2], q2[3]); c.fillStyle = tone(k < 2 ? '#C85A60' : '#F09060'); c.fillRect(x + 4, q2[1] + q2[3], q2[2] - 10, 1); });
    c.fillStyle = tone('#5E3A6C'); for (var k = 0; k < 24; k++) { var x2 = ((k * 53 + Math.floor(t / 90)) % (W + 20)) - 10; c.fillRect(x2, 98 + (k * 7) % 20, 6 + (k % 3) * 3, 1); }
    c.fillStyle = o.night ? '#C8C4F0' : '#FFD27A'; for (var j = 0; j < 9; j++) { var w = 16 - j * 1.2 + ((Math.floor(t / 140) + j) % 3) * 2; c.fillRect(Math.round(sx - w / 2 + ((j * 5 + Math.floor(t / 200)) % 5) - 2), Math.round(97 + j * 2.4), Math.round(w), 1); }
  }
  function drawSkyStatic(c) {
    var o = S.o, i, t = 0;
    /* the high sky above M2's frame */
    var hi = [['#140E2A', -DY], ['#1C1236', -70], ['#24163F', -36]];
    hi.forEach(function (b, k) { var y1 = k + 1 < hi.length ? hi[k + 1][1] : 0; c.fillStyle = o.night ? M2.mixHex(b[0], '#06071A', q(o.night)) : (o.red ? M2.mixHex(b[0], '#2A0610', q(o.red)) : b[0]); c.fillRect(0, b[1], W, y1 - b[1]); });
    c.fillStyle = '#E8D8F8'; for (i = 0; i < 26; i++) c.fillRect((i * 97 + 31) % W, -DY + 4 + (i * 41) % 96, 1, 1);
    for (i = 0; i < SKY.length; i++) { var y0 = SKY[i][1], y1 = i + 1 < SKY.length ? SKY[i + 1][1] : 96; c.fillStyle = skyCol(i); c.fillRect(0, y0, W, y1 - y0); }
    var sx = SUNX, sy = 95, r = 17, sc = o.night ? ['#E8E4FF', '#C8C4F0'] : ['#FFF1B8', '#FFE08A'];
    for (var y = -r; y <= 0; y++) { var hw = Math.floor(Math.sqrt(r * r - y * y)); c.fillStyle = y < -10 ? sc[0] : sc[1]; c.fillRect(sx - hw, sy + y, hw * 2 + 1, 1); }
    c.fillStyle = skyCol(8); c.fillRect(sx - r, 86, 2 * r + 1, 1); c.fillRect(sx - r, 90, 2 * r + 1, 1);
    var bands = ['#4A2F62', '#3E2958', '#35244F', '#2C1F46']; for (i = 0; i < 4; i++) { c.fillStyle = tone(bands[i]); c.fillRect(0, 96 + i * 6, W, 6); }
    /* far isle (left of the hero, on the horizon) */
    c.fillStyle = tone('#2E1C45'); c.fillRect(110, 92, 74, 4); c.fillRect(122, 88, 46, 4); c.fillRect(132, 84, 22, 4); c.fillRect(140, 81, 8, 3);
  }
  function drawRailDeck(c, t) { c.drawImage(cached('deck', drawDeckStatic), 0, -DY); [150, 330, 520].forEach(function (lx, k) { M2.lantern(c, lx, 104, t, !!S.lampsLit[k], S.o); }); }
  function drawDeckStatic(c) {
    var o = S.o, x, t = 0;
    c.fillStyle = tone('#4E2C20'); c.fillRect(0, 121, W, 14); c.fillStyle = tone('#3A2018'); for (x = 6; x < W; x += 34) c.fillRect(x, 121, 4, 14);
    c.fillStyle = tone('#5E3828'); c.fillRect(0, 126, W, 1); c.fillRect(0, 131, W, 1);
    c.fillStyle = tone('#8A5432'); c.fillRect(0, 117, W, 4); c.fillStyle = tone(o.night ? '#7A6A9A' : '#E0A05C'); c.fillRect(0, 117, W, 1); c.fillStyle = tone('#2A160F'); c.fillRect(0, 121, W, 1);
    var yy = 135, hs = [6, 7, 8, 9, 15, 16, 18, 20], k2 = 0;
    while (yy < H - DY + 2) { var h = hs[Math.min(k2, hs.length - 1)]; c.fillStyle = tone(k2 % 2 ? '#73442A' : '#7C4A2C'); c.fillRect(0, yy, W, h); c.fillStyle = tone('#4A2A1A'); c.fillRect(0, yy, W, 1); c.fillStyle = tone(o.night ? '#6A5070' : '#A8683C'); c.fillRect(0, yy + 1, W, 1);
      c.fillStyle = tone('#4A2A1A'); for (x = (k2 * 37) % 70; x < W; x += 70) c.fillRect(x, yy, 1, h); c.fillStyle = tone('#3E2216'); for (var n = 0; n < 6; n++) c.fillRect(((k2 * 91 + n * 83) % W), yy + 3, 1, 1); yy += h; k2++; }
    c.fillStyle = tone('#2A160F'); c.fillRect(0, 135, W, 1);
    /* mast + furled sail behind the hero (left) */
    var mx = 70; c.fillStyle = tone('#3E2618'); c.fillRect(mx, -DY, 8, 136 + DY); c.fillStyle = tone('#6A4228'); c.fillRect(mx + 5, -DY, 2, 136 + DY); c.fillStyle = tone('#22130C'); c.fillRect(mx, -DY, 1, 136 + DY);
    c.fillStyle = tone('#3E2618'); c.fillRect(mx - 40, -20, 110, 4); c.fillStyle = tone('#E8D0A0'); c.fillRect(mx - 38, -16, 106, 5); c.fillStyle = tone('#B89468'); c.fillRect(mx - 38, -12, 106, 1);
  }

  /* ---------------------------------------------------------------- figures: enemies */
  var FOD = ['m1_powder', 'm1_tin', 'm1_bottle'], NORM = ['m1_brawler', 'm1_grunt', 'm1_kelp', 'm1_flounder', 'm1_swinger', 'm1_eel', 'm1_dancer', 'm1_diver'], ELITE = ['m1_quarter', 'm1_captain'];
  var fid = 0;
  function Foe(id, kind, o) {
    o = o || {}; this.n = ++fid; this.id = id; this.h = P.enemy(id); this.kind = kind; var fam = (M1CAST.byId(id) || {}).fam || 'tar'; this.fam = fam;
    var grow = 1 + KN.hpGrow * (S.wave - 1); this.max = Math.round(KN.foeHp[kind] * grow); this.hp = o.hp !== undefined ? Math.round(this.max * o.hp) : this.max;
    this.st = o.st || 'enter'; this.g0 = S.G; this.ent = fam === 'gill' ? 'leap' : fam === 'tar' ? 'swing' : 'run';
    this.tx = SLOTX[0]; this.x = o.x || 0; this.y = GY; this.hitG = -1e9; this.kb = 0; this.atkNext = S.G + rr(KN.atkGap[0], KN.atkGap[1]); this.death = null; this.lift = 0; this.from = null;
  }
  Foe.prototype.alive = function () { return this.st !== 'dead'; };
  Foe.prototype.ready = function () { return this.st === 'stand' || this.st === 'wind' || this.st === 'atk'; };
  Foe.prototype.low = function () { return this.alive() && this.hp <= this.max * KN.lowAt; };
  function alive() { return S.foes.filter(function (f) { return f.alive(); }); }
  function front() { var a = alive().filter(function (f) { return f.ready(); }); a.sort(function (p, q2) { return p.x - q2.x; }); return a[0] || null; }

  function spawn(id, kind, delay) {
    S.spawnLeft++;
    at(delay, function () { S.spawnLeft--; var f = new Foe(id, kind); var vr = viewRect(); f.runFrom = Math.max(vr.x1 + 30, f.tx + 80); S.foes.push(f); if (kind === 'elite') sayWorld('ELITE', f, COL.vioL); });
  }
  function waveList(n) {
    if (n === 2) return [['m1_brawler', 'norm'], ['m1_powder', 'fod'], ['m1_grunt', 'norm']];
    if (n === 3) return [['m1_kelp', 'norm'], ['m1_tin', 'fod'], ['m1_flounder', 'norm']];
    if (n === 4) return [['m1_quarter', 'elite'], ['m1_powder', 'fod'], ['m1_eel', 'norm']];
    var L = [[FOD[n % FOD.length], 'fod']], k = 2 + (n % 3 === 0 ? 1 : 0);
    for (var i = 0; i < k; i++) L.push([NORM[(n * 3 + i) % NORM.length], 'norm']);
    if (n % 4 === 0) L[1] = [ELITE[(n / 4) % 2], 'elite'];
    return L;
  }
  function startWave(n) {
    S.wave = n; S.waveKills = 0; log('wave', n); S.platePulse = S.RT;
    if (n % 5 === 0) return bossWave();
    waveList(n).forEach(function (e, i) { spawn(e[0], e[1], 150 + i * 380); });
  }
  function waveClear() {
    if (S.boss) return;
    S.hero.hp = Math.min(KN.heroHp, S.hero.hp + KN.regenWave);
    at(300, function () { startWave(S.wave + 1); });
  }

  /* ---------------------------------------------------------------- the fight's rules */
  function heroPt() { return { x: S.hero.x + 14, y: S.hero.y - 34 }; }
  function num(x, y, v, o) { o = o || {}; var near = S.nums.filter(function (n) { return Math.abs(n.x - x) < 30 && S.G - n.g0 < 450; }).length; y -= near * 13; x += (near % 2) * 8; S.nums.push({ x: x, y: y, v: String(v), g0: S.G, size: o.size || 34, col: o.col || COL.pale, sh: o.sh || COL.goldD, crit: o.crit, life: o.life || 760 }); }
  function star(x, y, col, L) { var g0 = S.G; S.fx.push({ g0: g0, life: 150, fn: function (c, a) { var l = R((L || 8) * (1 - a / 150)) + 2; c.fillStyle = col || COL.goldL; c.fillRect(R(x) - l, R(y), 2 * l + 1, 1); c.fillRect(R(x), R(y) - l, 1, 2 * l + 1); c.fillRect(R(x) - 1, R(y) - 1, 3, 3); } }); }
  function sparks(x, y, n, cols, spd) { var g0 = S.G, ps = []; for (var i = 0; i < n; i++) { var an = rr(-2.6, 0.3), v = rr(60, spd || 200); ps.push([Math.cos(an) * v, Math.sin(an) * v, cols[i % cols.length]]); }
    S.fx.push({ g0: g0, life: 380, fn: function (c, a) { var s = a / 1000; ps.forEach(function (p) { c.fillStyle = p[2]; c.fillRect(R(x + p[0] * s), R(y + p[1] * s + 500 * s * s), 1, 1); }); } }); }
  function hitFoe(f, dmg, o) {
    o = o || {}; if (!f.alive()) return;
    f.hp -= dmg; f.hitG = S.G; f.kb = o.kb === undefined ? 3 : o.kb; log('hit', dmg);
    var top = f.y - 62 - f.lift; star(f.x - 6, f.y - 30 - f.lift, o.col); num(f.x + 12, top - 4, dmg, { size: o.big ? 54 : o.crit ? 46 : 34, col: o.crit ? '#FFD23C' : o.ncol, crit: o.crit });
    if (f.hp <= 0) { f.hp = 0; killFoe(f, o); }
  }
  function killFoe(f, o) {
    o = o || {}; if (f.st === 'dead') return;
    f.st = 'dead'; f.death = { g0: S.G, kind: o.death || 'launch', x0: f.x, y0: f.y - f.lift, vx: o.vx || rr(220, 330), vy: o.vy || rr(-330, -240), spin: rr(8, 12) };
    log('kill', f.id); S.waveKills++;
    var nC = KN.coinPer[f.kind] * (o.fin ? KN.finLoot : 1); coinBurst(f.x, f.y - 30, nC, f.kind === 'elite' ? 3 : 1);
    S.cards.forEach(function (c) { c.ch = Math.min(1, c.ch + KN.killCharge); });
    S.stopRT = Math.max(S.stopRT, S.RT + KN.stopKill);
    var last = alive().length === 0 && S.spawnLeft === 0 && !S.boss;
    if (last) { slowmo(f.x, f.y - 30, KN.slowReal, waveClear); }
    else { S.punch = { rt0: S.RT, x: f.x, y: f.y - 30 }; special('punch'); }
  }
  function coinBurst(x, y, n, val) {
    for (var i = 0; i < n; i++) (function (k) { var vx = rr(-90, 90), vy = rr(-260, -150), g0 = S.G, dl = k * 18;
      S.fx.push({ g0: g0 + dl, life: 460, coin: 1, fn: function (c, a) { var s = a / 1000, yy = y + vy * s + 700 * s * s; if (yy > GY - 2) yy = GY - 2; coinPx(c, R(x + vx * s), R(yy), a); }, end: function () { var p = w2s(x + vx * 0.46, Math.min(GY - 2, y + vy * 0.46 + 700 * 0.46 * 0.46)); S.fliers.push({ x: p[0], y: p[1], rt0: S.RT, v: val }); } }); })(i);
    S.coins += n * val;
  }
  function coinPx(c, x, y, a) { var fr = Math.floor(a / 80) % 4, w = [3, 2, 1, 2][fr]; c.fillStyle = COL.ink; c.fillRect(x - w - 1, y - 3, 2 * w + 3, 7); c.fillStyle = COL.gold; c.fillRect(x - w, y - 2, 2 * w + 1, 5); c.fillStyle = COL.goldL; c.fillRect(x - w, y - 2, 1, 2); }
  function hurtHero(d, why) {
    var h = S.hero; h.hp -= d; h.flinch = S.G; log('hurt', d); var p = heroPt(); num(h.x - 4, h.y - 70, '-' + d, { col: '#FF6A5A', sh: COL.redD, size: why === 'beam' ? 56 : 36 });
    if (h.hp <= KN.heroHp * KN.secondWind) { h.hp = KN.heroHp; h.sw = S.G; special('second_wind'); S.words.push({ txt: 'SECOND WIND', g0: S.G, dur: 1100, x: 640, y: 250, size: 64, col: '#9AFF8A' }); S.tint = { col: '#7AFF7A', a: 0.22, g0: S.G, dur: 260 }; }
  }
  function sayWorld(txt, f, col) { S.words.push({ txt: txt, g0: S.G, dur: 900, wx: f, size: 34, col: col }); }

  /* ---------------------------------------------------------------- cards and skills */
  var SK = {};
  var RARC = { rare: '#3C96FF', epic: '#AF5AFF', legendary: '#FFB428', mythical: '#FF3C6E' };
  function cardDef(sk) { return SK[sk]; }
  function targets() { if (S.boss && (S.boss.ph === 'idle' || S.boss.ph === 'tell')) return [BOSST]; return alive().filter(function (f) { return f.ready(); }); }
  var BOSST = { isBoss: true };
  function tX(t) { return t.isBoss ? LAMPX : t.x; }
  function tY(t) { return t.isBoss ? 121 : t.y - t.lift; }
  function tHead(t) { return t.isBoss ? LAMPY : t.y - 50 - t.lift; }
  function tLow(t) { return t.isBoss ? S.boss.hp <= S.boss.max * KN.bossLow : t.low(); }
  function skDmg(t) { return t.isBoss ? R(rr(KN.bossSkill[0], KN.bossSkill[1])) : Math.max(KN.skillMin, R(t.max * KN.skillPct + rr(0, 40))); }
  function hitT(t, d, o) { if (t.isBoss) return bossDamage(d, o); hitFoe(t, d, o); }
  function finT(t, o) { o = o || {}; o.fin = true; special('finisher'); if (t.isBoss) return bossKill(true); var x = t.x, y = t.y - 40; num(x, y - 40, Math.max(t.hp, 1) * 3, { size: 60, col: COL.goldL, sh: COL.redD }); killFoe(t, o); S.words.push({ txt: 'FINISH!', g0: S.G, dur: 800, wx: t, size: 48, col: COL.goldL }); }
  /* run every skill's damage the same way: hit all (heal-proof), then the finish beat kills the ones that were LOW when the card fired */
  function strikeAll(sk, o, frac) { sk.tg.forEach(function (t) { if (t.isBoss ? (S.boss && S.boss.ph !== 'dying') : t.alive()) { if (sk.form === 'finish' && sk.fin.indexOf(t) >= 0 && !t.isBoss) { hitFoe(t, Math.min(Math.max(1, t.hp - 1), R(skDmg(t) * (frac || 1))), o); return; } hitT(t, R(skDmg(t) * (frac || 1)), o); } }); }
  function finishAll(sk, o) { if (sk.form !== 'finish') return; sk.fin.forEach(function (t) { if (t.isBoss ? (S.boss && S.boss.ph !== 'dying') : t.alive()) finT(t, typeof o === 'function' ? o(t) : o); }); }
  function shake(a, d) { S.shk = { rt0: S.RT, a: a, d: d || 260 }; }
  function tint(col, a, dur) { S.tint = { col: col, a: a, g0: S.G, dur: dur }; }

  function vhBase() { return HEROH / KN.sizes[S.size]; }
  function midOf(sk) { var xs = sk.tg.map(tX); return { x0: Math.min.apply(0, xs), x1: Math.max.apply(0, xs) }; }

  /* 1. KEEL BREAKER (weapon, legendary, gold). ANGLE: LOW. drag, leap (the camera tilts up with him), slam the deck in front of them: a gold shock arc; FINISH: the plank catapults the low ones off to the horizon. */
  SK.keel = { name: 'KEEL BREAKER', slot: 'WEAPON', rar: 'legendary', col: COL.gold, icon: 'keel', angle: 'low',
    dur: function (sk) { return sk.form === 'finish' ? 1500 : 1150; },
    start: function (sk) {
      var m = midOf(sk), ix = sk.boss ? BDX + 196 : clamp(m.x0 - 4, HX + 30, W - 40); sk.ix = ix; sk.lx = sk.boss ? ix - 26 : ix - 26;
      at(640, function () { strikeAll(sk, { big: 1, kb: 8, col: COL.goldL }); shake(7, 320); tint(COL.gold, 0.26, 160); S.punch = { rt0: S.RT, x: ix, y: GY - 20 }; });
      if (sk.form === 'finish') at(930, function () { finishAll(sk, { death: 'far', vx: 420, vy: -560 }); shake(4, 200); });
    },
    pose: function (a, sk) {
      if (a < 300) return { anim: 'crouch', ms: a, x: HX - R(eo(a / 300) * 6), y: GY };
      if (a < 640) { var u = (a - 300) / 340; return { anim: u < 0.55 ? 'jump' : 'downslash', ms: u < 0.55 ? a - 300 : a - 490, x: lerp(HX - 6, sk.lx, eo(u)), y: GY - Math.sin(u * Math.PI) * 74 }; }
      var back = sk.form === 'finish' ? 1150 : 900;
      if (a < back) return { anim: 'downslash', ms: 300, x: sk.lx, y: GY };
      var v = (a - back) / 300; return { anim: v < 0.8 ? 'jump' : 'land', ms: a - back, x: lerp(sk.lx, HX, eo(v)), y: GY - Math.sin(clamp(v, 0, 1) * Math.PI) * 22 };
    },
    cam: function (a, sk) {
      var vh = vhBase() * 0.8, hp = sk.pose, cx = (HX + sk.ix) / 2 + 10, cy = GY - 0.22 * vh, rot = 0;
      if (a >= 300 && a < 640) { cy = Math.min(cy, hp.y - 20); vh *= 1.05; rot = -0.03 * Math.sin((a - 300) / 340 * Math.PI); }
      if (a > (sk.form === 'finish' ? 1150 : 900)) return null;
      return { cx: cx, cy: cy, vh: vh, rot: rot, tau: 70 };
    },
    back: function (c, a, sk) {
      if (a < 300) { c.fillStyle = COL.goldL; for (var i = 0; i < 5; i++) c.fillRect(R(HX + 18 + ((a / 7 + i * 5) % 18)), GY - 2 - (i % 2), 1, 1); }
      if (a >= 640) { var u = (a - 640) / 520; if (u < 1) { /* cracks in the deck */ c.fillStyle = '#2A160F'; [[-24, 3, -6], [-10, 5, 3], [6, 4, 8], [22, 2, -4]].forEach(function (k) { c.fillRect(R(sk.ix + k[0] * eo(u * 2)), GY + 1 + k[1] % 3, 9, 1); c.fillRect(R(sk.ix + k[0] * eo(u * 2) + 4), GY + 2 + k[1] % 3, 1, 3); }); } }
    },
    front: function (c, a, sk) {
      if (a >= 640 && a < 1060) { /* THE BIG SHAPE: a gold shock arc rising from the slam, a third of the screen */
        var u = (a - 640) / 420, r = 18 + eo(u) * 86, th = Math.max(2, R(12 * (1 - u))), cx = sk.ix, cy = GY;
        for (var k = 0; k < th; k++) { c.fillStyle = k < 2 ? COL.pale : k < th / 2 ? COL.goldL : COL.gold; for (var an = Math.PI; an <= 2 * Math.PI + 0.001; an += 0.012) c.fillRect(R(cx + Math.cos(an) * (r - k)), R(cy + Math.sin(an) * (r - k) * 0.9), 1, 1); }
        c.fillStyle = COL.gold; for (var p = 0; p < 10; p++) { var px = cx + (p - 5) * 9 * eo(u * 1.5), py = GY - 4 - Math.sin(u * Math.PI) * (20 + (p * 7) % 18); c.fillRect(R(px), R(py), 2, 2); }
      }
      if (sk.form === 'finish' && a >= 900 && a < 1250) { /* the plank flips up like a catapult */ var v = (a - 900) / 350, ang = -Math.min(1, v * 3) * 0.9 * (1 - Math.max(0, v - 0.6) * 2);
        c.save(); c.translate(R(sk.ix - 8), GY); c.rotate(ang); c.fillStyle = COL.ink; c.fillRect(-1, -4, 42, 6); c.fillStyle = '#B07A44'; c.fillRect(0, -3, 40, 4); c.fillStyle = '#FFD86A'; c.fillRect(0, -3, 40, 1); c.restore(); }
    } };

  /* 2. SMOKE FAN (style, rare, orange). ANGLE: WIDE. six shots build a smoke wall over them all, the last one lights it; FINISH: he dashes through the burning smoke. */
  SK.smoke = { name: 'SMOKE FAN', slot: 'STYLE', rar: 'rare', col: COL.orange, icon: 'smoke', angle: 'wide',
    dur: function (sk) { return sk.form === 'finish' ? 1750 : 1350; },
    start: function (sk) {
      sk.puffs = [];
      for (var i = 0; i < 6; i++) (function (k) { at(160 + k * 110, function () { var t = sk.tg[k % sk.tg.length]; var x = tX(t) + rr(-8, 8), y = (t.isBoss ? LAMPY + 20 : tY(t) - 30) + rr(-8, 8); sk.shot = { g0: S.G, x: x, y: y }; for (var j = 0; j < 4; j++) sk.puffs.push({ x: x + rr(-18, 18), y: y + rr(-22, 14), r: rr(8, 13), g0: S.G }); }); })(i);
      at(900, function () { sk.lit = S.G; strikeAll(sk, { big: 1, kb: 6, col: COL.orange, ncol: '#FFD8A0' }); shake(6, 300); tint(COL.orange, 0.28, 180); });
      if (sk.form === 'finish') at(1300, function () { finishAll(sk, { vx: 360, vy: -420 }); });
    },
    pose: function (a, sk) {
      if (sk.form === 'finish' && a >= 1100) { var m = midOf(sk), ex = Math.min(W - 30, m.x1 + 34); if (a < 1400) { var u = (a - 1100) / 300; return { anim: u < 0.6 ? 'dash' : 'attack', ms: a - 1100, x: lerp(HX, ex, eo(u)), y: GY }; }
        var v = (a - 1400) / 320; return { anim: 'jump', ms: a - 1400, x: lerp(ex, HX, eo(v)), y: GY - Math.sin(clamp(v, 0, 1) * Math.PI) * 26 }; }
      if (a < 900) return { anim: 'cast', ms: (a % 220), loop: 1, x: HX, y: GY };
      return { anim: 'idle', ms: a, loop: 1, x: HX, y: GY };
    },
    cam: function (a, sk) {
      var m = midOf(sk), span = Math.max(m.x1, sk.boss ? LAMPX + 40 : 0) - HX + 120, vh = clamp(Math.max(vhBase() * 1.3, span * 9 / 16), 0, H), vw = vh * 16 / 9;
      if (a > sk.def.dur(sk) - 250) return null;
      return { cx: HX - 60 + vw / 2, cy: GY - 0.2 * vh, vh: vh, rot: 0, tau: 110 };
    },
    back: function () {},
    front: function (c, a, sk) {
      var s = sk.shot; if (s && S.G - s.g0 < 70) { var hp = heroPt(); c.fillStyle = COL.goldL; var n = 40; for (var i = 0; i < n; i++) if (i % 3 !== 2) c.fillRect(R(lerp(hp.x + 4, s.x, i / n)), R(lerp(hp.y, s.y, i / n)), 2, 1); c.fillStyle = COL.pale; c.fillRect(R(hp.x + 4), R(hp.y - 2), 4, 4); }
      var lit = sk.lit ? S.G - sk.lit : -1;
      sk.puffs.forEach(function (p) { var age = S.G - p.g0, r = R(p.r * eo(age / 160) * (lit >= 0 ? 1 + eo(lit / 300) * 2.2 : 1)); if (lit > 700) r = R(r * (1 - (lit - 700) / 400)); if (r <= 0) return;
        var cols = lit < 0 ? [COL.smoke, COL.smokeL] : lit < 120 ? [COL.pale, COL.goldL] : lit < 450 ? [COL.orange, COL.gold] : [COL.smoke, COL.orange];
        c.fillStyle = cols[0]; disc(c, p.x, p.y, r); c.fillStyle = cols[1]; disc(c, p.x - R(r / 3), p.y - R(r / 3), Math.max(1, R(r / 2))); });
    } };

  /* 3. MOONWELL (fruit, mythical, cyan). ANGLE: CLOSE-UP on the hero, then a whip-pan up the crescent's path; FINISH: the cracked moon's halves fall and clap on the low ones. */
  SK.moon = { name: 'MOONWELL', slot: 'FRUIT', rar: 'mythical', col: COL.cyan, icon: 'moon', angle: 'close',
    dur: function (sk) { return sk.form === 'finish' ? 1900 : 1300; },
    start: function (sk) {
      sk.mx = clamp(midOf(sk).x0 + 40, HX + 90, W - 60); sk.my = -40; S.o.night = 0.5;
      at(600, function () { strikeAll(sk, { big: 1, kb: 5, col: COL.cyanL, ncol: COL.cyanL }); shake(5, 260); tint(COL.cyan, 0.24, 160); });
      if (sk.form === 'finish') at(1420, function () { finishAll(sk, { death: 'crush' }); shake(9, 380); tint(COL.cyanL, 0.3, 140); });
      at(sk.def.dur(sk) - 60, function () { S.o.night = S.sea === 2 ? 0.5 : 0; });
    },
    pose: function (a) {
      if (a < 250) return { anim: 'crouch', ms: a, x: HX, y: GY };
      if (a < 700) return { anim: 'downslash', ms: a - 250, x: HX + 4, y: GY };
      return { anim: 'idle', ms: a, loop: 1, x: HX, y: GY };
    },
    cam: function (a, sk) {
      if (a < 450) return { cx: HX + 22, cy: GY - 34, vh: 104, rot: 0.02, tau: 60 };
      if (a > sk.def.dur(sk) - 200) return null;
      var vh = Math.min(H, vhBase() * 1.3); return { cx: (HX + sk.mx) / 2 + 20, cy: GY - 0.2 * vh, vh: vh, rot: 0, tau: 45 };
    },
    back: function (c, a, sk) {
      /* the sky moon: big, pale; cracks at 800 */
      var mr = 16; c.fillStyle = '#E8F4FF'; disc(c, sk.mx, sk.my, mr); c.fillStyle = '#B8D8F0'; disc(c, sk.mx + 5, sk.my + 4, 5); disc(c, sk.mx - 6, sk.my - 3, 3);
      if (a > 800) { c.fillStyle = COL.ink; for (var y = -mr; y <= mr; y++) c.fillRect(R(sk.mx + Math.sin(y * 0.7) * 2), sk.my + y, 1, 1); }
    },
    front: function (c, a, sk) {
      /* the puddle with the moon's reflection */ var px = HX + 26; c.fillStyle = '#3A5A8A'; c.fillRect(px - 12, GY + 1, 24, 4); c.fillStyle = '#E8F4FF'; c.fillRect(px - 3, GY + 2, 6, 2); if (a > 380 && a < 600) { c.fillStyle = COL.cyanL; c.fillRect(px - 14, GY, 28, 1); }
      if (a >= 450 && a < 900) { /* THE BIG SHAPE: a crescent rises from the puddle through them into the moon */
        var u = (a - 450) / 450, x0 = HX + 26, y0 = GY, cx = lerp(x0, sk.mx, eo(u)), cy = lerp(y0, sk.my, eo(u)), r = 34;
        for (var k = 0; k < 6; k++) { var tx = lerp(x0, sk.mx, eo(Math.max(0, u - k * 0.05))), ty = lerp(y0, sk.my, eo(Math.max(0, u - k * 0.05))); c.fillStyle = k ? '#5FA8D8' : COL.cyanL; crescent(c, tx, ty, r - k * 2); }
        c.fillStyle = COL.pale; crescent(c, cx, cy, r);
      }
      if (sk.form === 'finish' && a >= 1000 && a < 1600) { /* the moon's halves fall, growing, and clap together on them */
        var v = seg(a, 1000, 1420), fin = sk.fin.filter(function (t) { return true; }), tx2 = fin.length ? tX(fin[0]) : sk.mx, ty2 = fin.length ? tHead(fin[0]) : GY - 50, gr = 16 + eo(v) * 26, gap = (1 - ei(v)) * 40;
        var mx = lerp(sk.mx, tx2, ei(v)), my = lerp(sk.my, ty2, ei(v)); if (a >= 1420) { gap = 0; gr = 42 - (a - 1420) / 180 * 42; }
        if (gr > 1) { c.fillStyle = '#E8F4FF'; halfDisc(c, mx - gap, my, gr, -1); halfDisc(c, mx + gap, my, gr, 1); c.fillStyle = '#B8D8F0'; c.fillRect(R(mx - gap - 1), R(my - gr), 2, R(gr * 2)); }
      }
    } };

  /* 4. SKYFIRE SALUTE (ultimate, mythical, pink). ANGLE: TILT UP into the sky + a dutch roll; three shells; FINISH: the low ones ARE the rockets; sparks form an anchor that rains coins. */
  SK.sky = { name: 'SKYFIRE SALUTE', slot: 'ULTIMATE', rar: 'mythical', col: COL.pink, icon: 'sky', angle: 'tilt',
    dur: function (sk) { return sk.form === 'finish' ? 2300 : 1900; },
    start: function (sk) {
      var m = midOf(sk); sk.bx = [m.x0 + 10, (m.x0 + m.x1) / 2 + 30, m.x1 + 20].map(function (x) { return clamp(x, HX + 40, W - 50); }); sk.by = [-30, -60, -20];
      [760, 1060, 1360].forEach(function (g, k) { at(g, function () { sk.burst = sk.burst || []; sk.burst.push({ g0: S.G, k: k }); strikeAll(sk, { big: k === 2, kb: 4, col: COL.pinkL, ncol: COL.pinkL }, 0.38); shake(4 + k * 2, 240); tint(k === 1 ? COL.gold : COL.pink, 0.24, 140); }); });
      if (sk.form === 'finish') at(320, function () { finishAll(sk, { death: 'far', vx: 90, vy: -720 }); });
      if (sk.form === 'finish') at(1700, function () { coinBurst(HX + 80, GY - 120, 16, 1); });
    },
    pose: function (a) {
      if (a < 320) return { anim: 'attack', ms: a, x: HX + R(eo(a / 160) * 8), y: GY };
      if (a < 1700) return { anim: 'victory', ms: a - 320, x: HX, y: GY };
      return { anim: 'idle', ms: a, loop: 1, x: HX, y: GY };
    },
    cam: function (a, sk) {
      if (a < 280) return null;
      if (a > sk.def.dur(sk) - 300) return null;
      var u = seg(a, 280, 700), vh = H, vw = vh * 16 / 9; return { cx: HX - 70 + vw / 2, cy: lerp(GY - 80, H / 2 - DY - 20, eo(u)), vh: lerp(vhBase(), vh, eo(u)), rot: 0.055 * eo(u) * (1 - seg(a, 1500, 1800)), tau: 90 };
    },
    back: function (c, a, sk) {
      var dim = seg(a, 400, 700) * (1 - seg(a, 1500, 1800)); if (dim > 0) { c.fillStyle = 'rgba(8,4,24,' + (0.5 * q(dim)).toFixed(2) + ')'; c.fillRect(0, -DY, W, H); }
      (sk.burst || []).forEach(function (b) { var age = S.G - b.g0, x = sk.bx[b.k], y = sk.by[b.k], cols = [[COL.pink, COL.pinkL], [COL.gold, COL.goldL], [COL.cyan, COL.cyanL]][b.k];
        if (age > 1100) return; var r = eo(age / 500) * (52 + b.k * 8);
        for (var i = 0; i < 28; i++) { var an = i / 28 * Math.PI * 2, rx = x + Math.cos(an) * r, ry = y + Math.sin(an) * r + ei(age / 1100) * 30; c.fillStyle = cols[i % 2]; var L = Math.max(1, R(6 * (1 - age / 1100))); for (var l = 0; l < L; l++) c.fillRect(R(rx - Math.cos(an) * l * 2), R(ry - Math.sin(an) * l * 2), 2, 2); }
        if (age < 90) { c.fillStyle = COL.pale; disc(c, x, y, 10); } });
      if (sk.form === 'finish' && a > 1500 && a < 2200) { /* the anchor of sparks */ var al = 1 - seg(a, 1900, 2200), ax = sk.bx[1], ay = -10; if (al > 0) { c.fillStyle = COL.goldL;
        for (var yy = -30; yy < 26; yy += 3) c.fillRect(ax, ay + yy, 2, 2); for (var xx = -16; xx <= 16; xx += 3) c.fillRect(ax + xx, ay - 22, 2, 2); for (var k = 0; k < 14; k++) { var an2 = Math.PI * (0.1 + k / 14 * 0.8); c.fillRect(R(ax + Math.cos(an2) * 24), R(ay + 18 + Math.sin(an2) * 12 - 12), 2, 2); } } }
    },
    front: function (c, a, sk) {
      if (a < 320 && a > 120) { c.fillStyle = COL.pinkL; for (var i = 0; i < 6; i++) c.fillRect(HX + 20 + i * 3, GY - 40 - i * 4, 2, 2); }
    } };

  /* 5. LANTERN SNUFF (the reward skill; weapon, legendary). ANGLE: a slow push-in while the lanterns go out; one line; lights on, he stands behind them; FINISH: CLICK, the line opens through the low ones. */
  SK.snuff = { name: 'LANTERN SNUFF', slot: 'WEAPON', rar: 'legendary', col: COL.goldL, icon: 'snuff', angle: 'dark',
    dur: function (sk) { return sk.form === 'finish' ? 1750 : 1350; },
    start: function (sk) {
      var m = midOf(sk); sk.bx = Math.min(W - 30, (sk.boss ? LAMPX - 40 : m.x1 + 30));
      [0, 150, 300].forEach(function (g, k) { at(g, function () { S.lampsLit[k] = 0; S.dark = k + 1; }); });
      at(700, function () { S.lampsLit = [1, 1, 1]; S.dark = 0; strikeAll(sk, { big: 1, kb: 4, col: COL.goldL }); shake(5, 240); tint(COL.goldL, 0.22, 140); });
      if (sk.form === 'finish') at(1000, function () { S.words.push({ txt: 'CLICK', g0: S.G, dur: 500, x: 640, y: 300, size: 40, col: COL.pale }); finishAll(sk, { death: 'split' }); shake(6, 260); });
    },
    pose: function (a, sk) {
      if (a < 520) return { anim: 'crouch', ms: a, x: HX, y: GY };
      var back = sk.form === 'finish' ? 1300 : 1000;
      if (a < back) return { anim: a < 1000 ? 'attack' : 'idle', ms: a < 1000 ? 300 : a, x: sk.bx, y: GY, flip: true };
      var v = (a - back) / 320; return { anim: 'jump', ms: a - back, x: lerp(sk.bx, HX, eo(v)), y: GY - Math.sin(clamp(v, 0, 1) * Math.PI) * 24 };
    },
    cam: function (a, sk) {
      if (a > (sk.form === 'finish' ? 1250 : 950)) return null;
      var u = eo(a / 600), vh = vhBase() * lerp(1, 0.78, u); if (a >= 700) vh = vhBase() * 1.05; var vw = vh * 16 / 9;
      return { cx: (HX + sk.bx) / 2 + 10, cy: GY - 0.2 * vh, vh: vh, rot: 0, tau: a >= 700 ? 0 : 140 };
    },
    back: function () {},
    front: function (c, a, sk) {
      if (S.dark) { c.fillStyle = 'rgba(4,2,12,' + (0.28 * S.dark).toFixed(2) + ')'; c.fillRect(0, -DY, W, H); }
      if (a >= 520 && a < 700) { var y = GY - 30; c.fillStyle = COL.goldD; c.fillRect(0, y - 1, W, 3); c.fillStyle = COL.white; c.fillRect(0, y, W, 1); }
      if (a >= 700 && a < 1000) { var u = (a - 700) / 300, y2 = GY - 30, hh = R(26 * (1 - u)); c.fillStyle = COL.goldL; c.fillRect(0, y2 - hh, W, hh * 2 + 1); c.fillStyle = COL.pale; c.fillRect(0, y2 - R(hh / 3), W, R(hh * 2 / 3) + 1); }
    } };

  function crescent(c, x, y, r) { x = R(x); y = R(y); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy)), r2 = r * 0.8, w2 = Math.abs(dy) < r2 ? Math.floor(Math.sqrt(r2 * r2 - dy * dy)) : -1, xi = x + R(r * 0.45); for (var dx = -w; dx <= w; dx++) { if (w2 >= 0 && dx - R(r * 0.45) >= -w2 && dx - R(r * 0.45) <= w2) continue; c.fillRect(x + dx, y + dy, 1, 1); } } }
  function disc(c, x, y, r) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); c.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  function halfDisc(c, x, y, r, side) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy)); if (side < 0) c.fillRect(x - w, y + dy, w, 1); else c.fillRect(x, y + dy, w + 1, 1); } }

  function fireCard(i, byTap) {
    var cd = S.cards[i]; if (!cd) return false;
    if (cd.ch < 1) { cd.nope = S.RT; return false; }
    if (S.sk || S.slow || S.rew || (S.boss && (S.boss.ph === 'enter' || S.boss.ph === 'dying' || S.boss.ph === 'sink'))) { if (byTap) cd.queued = true; return false; }
    var tg = targets(); if (!tg.length) { if (byTap) cd.queued = true; return false; }
    var def = SK[cd.sk], fin = tg.filter(tLow), sk = { def: def, g0: S.G, tg: tg, fin: fin, form: fin.length ? 'finish' : 'hit', boss: !!tg[0].isBoss, card: i };
    cd.ch = 0; cd.fullG = null; cd.queued = false; S.sk = sk; S.hero.act = null; log('card', def.name); special('angle_' + def.angle);
    S.shout = { txt: def.name, col: RARC[def.rar], g0: S.G }; if (byTap) S.tapRT = S.RT;
    def.start(sk); return true;
  }

  /* ---------------------------------------------------------------- the boss: OLD BEACON (swarm m2), driven by its own time line */
  function bossWave() {
    var grow = Math.pow(KN.bossGrow, Math.floor(S.wave / 5) - 1);
    S.boss = { ph: 'enter', g0: S.G, max: R(KN.bossHp * grow), hp: R(KN.bossHp * grow), atk: S.G + KN.bossEnter + KN.bossFirstAtk, hitG: -1e9, sinkY: 0 };
    log('boss_in', 'OLD BEACON'); special('boss_entrance');
    at(KN.bossEnter * 0.62, function () { S.words.push({ txt: 'OLD BEACON', g0: S.G, dur: 1300, x: 640, y: 230, size: 84, col: '#FF6A5A' }); });
    at(KN.bossEnter, function () { if (S.boss.ph === 'enter') { S.boss.ph = 'idle'; S.boss.g0 = S.G; } });
  }
  function beaconT() {
    var b = S.boss; if (!b) return 0; var a = S.G - b.g0;
    if (b.ph === 'enter') return lerp(700, 2450, a / KN.bossEnter);
    if (b.ph === 'idle') return 2450 + (a % 1000);
    if (b.ph === 'tell') return Math.min(4990, 3500 + a);
    if (b.ph === 'dying') return Math.min(8800, 5000 + a * 1.25);
    return 8800;
  }
  function bossDamage(d, o) {
    var b = S.boss; if (!b || b.ph === 'dying' || b.ph === 'sink' || b.ph === 'enter') return; o = o || {};
    b.hp -= d; b.hitG = S.G; log('hit', d); star(LAMPX - 4, LAMPY + rr(-6, 6), COL.goldL, 10); num(LAMPX + rr(-14, 14), LAMPY - 26, d, { size: o.big ? 58 : o.crit ? 46 : 36, col: o.crit ? COL.gold : COL.pale });
    if (b.hp <= 0) { b.hp = 0; bossKill(false); }
  }
  function bossKill(fin) {
    var b = S.boss; if (!b || b.ph === 'dying' || b.ph === 'sink') return;
    b.ph = 'dying'; b.g0 = S.G; b.hp = 0; log('boss_dead', 'OLD BEACON');
    coinBurst(LAMPX, LAMPY + 10, KN.coinPer.boss * (fin ? 2 : 1), 1);
    slowmo(LAMPX, LAMPY + 20, KN.bossSlowReal, null);
    S.words.push({ txt: 'BREAK!', g0: S.G, dur: 1300, x: 640, y: 230, size: 84, col: COL.goldL });
    at(3000, function () { b.ph = 'sink'; b.g0 = S.G; });
    at(4200, function () { S.boss = null; startReward(); });
  }
  function bossLogic() {
    var b = S.boss; if (!b) return;
    if (b.ph === 'idle' && S.G >= b.atk && !S.sk) { b.ph = 'tell'; b.g0 = S.G; S.bossBeamDone = false; special('eye_cam'); }
    if (b.ph === 'tell') { var a = S.G - b.g0;
      if (a >= 1050 && !S.bossBeamDone) { S.bossBeamDone = true; hurtHero(KN.beamDmg, 'beam'); shake(8, 420); tint('#FF5030', 0.3, 160); S.hero.knock = S.G; }
      if (a >= 1490) { b.ph = 'idle'; b.g0 = S.G; b.atk = S.G + KN.bossEvery; } }
    if (b.ph === 'sink') b.sinkY = ei((S.G - b.g0) / 1200) * 150;
    S.o.red = b.ph === 'tell' && S.G - b.g0 < 1490 ? 0.25 : 0;
  }

  /* ---------------------------------------------------------------- slow motion + the reward */
  function slowmo(x, y, real, cb) { S.slow = { rt0: S.RT, dur: real, x: x, y: y, cb: cb }; special('slowmo'); }
  function startReward() {
    S.rew = { g0: S.G, orb: { x: LAMPX, y: LAMPY } }; var R0 = S.rew;
    at(2000, function () { log('reward', 'LANTERN SNUFF'); S.words.push({ txt: 'LEGENDARY!', g0: S.G, dur: 1500, x: 640, y: 170, size: 72, col: RARC.legendary }); S.words.push({ txt: 'LANTERN SNUFF', g0: S.G + 150, dur: 1400, x: 640, y: 236, size: 50, col: COL.pale }); });
    at(2700, function () { var p = w2s(HX + 6, GY - 70); R0.fly = { rt0: S.RT, x: p[0], y: p[1] }; });
    at(3300, function () { var cd = S.cards[0]; cd.sk = 'snuff'; cd.ch = 1; cd.flip = S.RT; cd.fullG = S.G; R0.fly = null; });
    at(3600, function () { S.rew = null; S.sea = 2; S.o.night = 0.5; S.hero.hp = KN.heroHp; startWave(S.wave + 1); });
  }

  /* ---------------------------------------------------------------- step */
  function step(dg) {
    S.G += dg; var G = S.G;
    while (S.ev.length && S.ev[0].g <= G) { var e = S.ev.shift(); e.fn(); }
    var h = S.hero, sk = S.sk;
    if (sk && G - sk.g0 >= sk.def.dur(sk)) { S.sk = null; sk = null; h.next = Math.max(h.next, G + 200); }
    bossLogic();
    /* foes */
    var al = alive().filter(function (f) { return f.st !== 'enter'; }); al.sort(function (a, b) { return a.n - b.n; });
    var rank = 0; S.foes.forEach(function (f) { if (!f.alive()) return; f.tx = SLOTX[Math.min(rank, 3)] + Math.max(0, rank - 3) * 40; rank++; });
    S.foes.forEach(function (f) {
      var a = G - f.g0;
      if (f.st === 'enter') {
        var dur = f.ent === 'run' ? 700 : f.ent === 'leap' ? 650 : 720;
        if (!f.from) { f.from = f.ent === 'leap' ? { x: f.tx + 70, y: 112 } : f.ent === 'swing' ? { x: f.tx + 120, y: GY - 120 } : { x: f.runFrom || W + 20, y: GY }; }
        var u = clamp(a / dur, 0, 1);
        if (f.ent === 'run') { f.x = lerp(f.from.x, f.tx, eo(u)); f.y = GY; f.anim = 'walkin'; f.ams = a; }
        else if (f.ent === 'leap') { f.x = lerp(f.from.x, f.tx, u); f.y = lerp(f.from.y, GY, u) - Math.sin(u * Math.PI) * 70; f.anim = u < 0.5 ? 'jump' : u < 0.95 ? 'fall' : 'land'; f.ams = a; }
        else { var an = lerp(-1.1, 0, eo(u)); f.x = lerp(f.from.x, f.tx, eo(u)); f.y = lerp(f.from.y, GY, ei(u)) - Math.sin(u * Math.PI) * 18; f.anim = 'jump'; f.ams = a; f.rope = u < 0.92; }
        if (u >= 1) { f.st = 'stand'; f.g0 = G; f.rope = false; f.atkNext = G + rr(900, 1800); }
        return;
      }
      if (f.st === 'fly') { var v = clamp(a / 600, 0, 1); f.x = lerp(f.from.x, f.tx, eo(v)); f.y = GY - Math.sin(v * Math.PI) * 34; f.anim = 'hurt_air'; f.ams = a; f.rot = (1 - v) * 0.6; if (v >= 1) { f.st = 'getup'; f.g0 = G; f.rot = 0; } return; }
      if (f.st === 'getup') { f.anim = 'getup'; f.ams = a; f.y = GY; if (a > 360) { f.st = 'stand'; f.g0 = G; } return; }
      if (f.st === 'dead') return;
      /* walk up to its slot */
      if (f.x > f.tx + 1 && f.st === 'stand') { f.x = Math.max(f.tx, f.x - dg * 0.16); f.anim = 'walkin'; f.ams = G; } else if (f.st === 'stand') { f.anim = G - f.hitG < 170 ? 'hit' : 'idle'; f.ams = G - f.hitG < 170 ? G - f.hitG : G; }
      /* hit back: wind-up (the white tell), strike, recover */
      var inFront = f.x <= SLOTX[1] + 4;
      if (f.st === 'stand' && inFront && G >= f.atkNext && !sk && !S.rew && !S.slow) { f.st = 'wind'; f.g0 = G; }
      if (f.st === 'wind') { f.anim = 'windup'; f.ams = a * 0.8; if (a >= KN.windMs) { f.st = 'atk'; f.g0 = G; hurtHero(R(KN.foeDmg[f.kind] * rr(0.85, 1.15) * (1 + 0.05 * (S.wave - 1))), 'foe'); sparks(h.x + 8, h.y - 32, 6, ['#FF6A5A', COL.pale], 160); } }
      if (f.st === 'atk') { f.anim = 'attack'; f.ams = a; if (a >= 380) { f.st = 'stand'; f.g0 = G; f.atkNext = G + rr(KN.atkGap[0], KN.atkGap[1]); } }
    });
    S.foes = S.foes.filter(function (f) { return !(f.st === 'dead' && G - f.death.g0 > 1800); });
    /* hero basic attacks */
    if (!sk && !S.rew && !h.act && G >= h.next && !(S.boss && (S.boss.ph === 'enter' || S.boss.ph === 'dying' || S.boss.ph === 'sink'))) {
      var tgt = S.boss && (S.boss.ph === 'idle' || S.boss.ph === 'tell') ? BOSST : front();
      if (tgt) { h.hits++; var anims = ['flurry_a', 'flurry_b', 'flurry_c', 'attack']; h.act = { g0: G, anim: anims[h.hits % 4], tgt: tgt, done: false, crit: h.hits % KN.critEvery === 0 }; h.next = G + KN.atkMs; }
    }
    if (h.act) { var aa = G - h.act.g0;
      if (!h.act.done && aa >= 90) { h.act.done = true; var dmg = R(rr(KN.hit[0], KN.hit[1]) * (h.act.crit ? KN.critX : 1));
        S.cards.forEach(function (c) { c.ch = Math.min(1, c.ch + KN.hitCharge); });
        if (h.act.tgt.isBoss) { var g1 = G; S.fx.push({ g0: g1, life: 260, fn: function (c, a2) { var u = a2 / 260, x = lerp(HX + 20, LAMPX, u), y = lerp(GY - 36, LAMPY + 6, u); c.fillStyle = COL.cyanL; crescent(c, x, y, 7); }, end: function () { bossDamage(dmg, { crit: h.act && h.act.crit }); } }); }
        else if (h.act.tgt.alive()) { var wasAlive = h.act.tgt; hitFoe(wasAlive, dmg, { crit: h.act.crit }); if (!wasAlive.alive()) h.next = G + KN.killPause; } }
      if (aa > 300) h.act = null; }
    /* hero pose */
    var pose;
    if (sk) { pose = sk.def.pose(G - sk.g0, sk); sk.pose = pose; }
    else if (S.rew) { var ra = G - S.rew.g0; pose = ra > 1900 && ra < 3000 ? { anim: 'victory', ms: ra - 1900, x: HX, y: GY } : { anim: 'idle', ms: G, loop: 1, x: HX, y: GY }; }
    else if (h.knock && G - h.knock < 420) pose = { anim: 'hit', ms: (G - h.knock) / 3, x: HX - R(eo((G - h.knock) / 150) * 10 * (1 - seg(G - h.knock, 200, 420))), y: GY };
    else if (h.act) { var a3 = G - h.act.g0; pose = { anim: h.act.anim, ms: a3, x: HX + R(Math.sin(clamp(a3 / 300, 0, 1) * Math.PI) * 7), y: GY }; }
    else if (G - h.flinch < 150) pose = { anim: 'hit', ms: G - h.flinch, x: HX - 3, y: GY };
    else pose = { anim: 'idle', ms: G, loop: 1, x: HX, y: GY };
    h.pose = pose; h.x = pose.x; h.y = pose.y;
    /* cards */
    S.cards.forEach(function (c, i) {
      if (c.ch < 1) { c.ch = Math.min(1, c.ch + dg / 1000 / KN.fill[c.sk]); if (c.ch >= 1) { c.fullG = G; if (S.firstFull < 0) S.firstFull = S.RT; } }
      else if (c.fullG === null) c.fullG = G;
    });
    if (!S.sk) { var best = -1, bg = 1e18; S.cards.forEach(function (c, i) { if (c.ch >= 1 && ((S.auto && G - c.fullG >= KN.autoDelay) || c.queued) && c.fullG < bg) { bg = c.fullG; best = i; } }); if (best >= 0) fireCard(best, false); }
    /* fx life */
    S.fx = S.fx.filter(function (f) { if (G - f.g0 >= f.life) { if (f.end) f.end(); return false; } return true; });
  }

  /* ---------------------------------------------------------------- camera */
  function baseShot() {
    var vh = vhBase(); if (S.boss) vh *= 1.1; var vw = vh * 16 / 9;
    return { cx: HX + (0.5 - 0.34) * vw, cy: GY + (0.5 - 0.76) * vh, vh: vh, rot: 0, tau: 220 };
  }
  function wantShot() {
    var b = S.boss, G = S.G;
    if (b && b.ph === 'enter') { var a = (G - b.g0) / KN.bossEnter, vh = lerp(H, Math.min(H, vhBase() * 1.25), seg(a, 0.75, 1)); return { cx: lerp(LAMPX + 20, HX + vh * 0.62, seg(a, 0.75, 1)), cy: lerp(20, GY - 0.2 * vh, eo(seg(a, 0.1, 0.8))), vh: vh, rot: 0, tau: 160, bars: 1 }; }
    if (S.slow) { var bs = baseShot(); return { cx: lerp(bs.cx, S.slow.x, 0.6), cy: lerp(bs.cy, S.slow.y, 0.5), vh: bs.vh * 0.6, rot: -0.02, tau: 90, bars: 1 }; }
    if (S.sk) { var s = S.sk.def.cam(G - S.sk.g0, S.sk); if (s && !(S.RT - S.tapRT < KN.tapCamDelay)) return s; }
    if (b && b.ph === 'tell' && G - b.g0 < 1050) { var bs2 = baseShot(); return { cx: lerp(bs2.cx, LAMPX, 0.5), cy: lerp(bs2.cy, LAMPY, 0.45), vh: bs2.vh * 0.82, rot: 0.025, tau: 240 }; }
    if (b && b.ph === 'tell') { var bs3 = baseShot(); bs3.vh *= 1.12; bs3.tau = 50; return bs3; }
    if (b && (b.ph === 'dying' || b.ph === 'sink')) { var bs4 = baseShot(); return { cx: lerp(bs4.cx, LAMPX, 0.4), cy: bs4.cy - 20, vh: bs4.vh * 1.05, rot: 0, tau: 300, bars: 1 }; }
    if (S.rew) { var bs5 = baseShot(); return { cx: HX + 40, cy: GY - 70 - 0.1 * bs5.vh, vh: bs5.vh * 0.9, rot: 0, tau: 400 }; }
    return baseShot();
  }
  function viewRect() { var v = S.view || baseShot(), vw = v.vh * 16 / 9; return { x0: v.cx - vw / 2, x1: v.cx + vw / 2, y0: v.cy - v.vh / 2, y1: v.cy + v.vh / 2 }; }
  function camera(dtr) {
    var t = wantShot(); if (!S.cam) S.cam = { cx: t.cx, cy: t.cy, vh: t.vh, rot: 0 };
    var k = t.tau <= 0 ? 1 : 1 - Math.exp(-dtr / t.tau), c = S.cam;
    c.cx = lerp(c.cx, t.cx, k); c.cy = lerp(c.cy, t.cy, k); c.vh = lerp(c.vh, t.vh, k); c.rot = lerp(c.rot, t.rot || 0, k);
    S.bars = lerp(S.bars, t.bars ? 1 : 0, 1 - Math.exp(-dtr / 120));
    var v = { cx: c.cx, cy: c.cy, vh: c.vh, rot: c.rot };
    if (S.punch) { var pa = S.RT - S.punch.rt0, p = pa < 70 ? pa / 70 : pa < 70 + KN.punchHold ? 1 : 1 - (pa - 70 - KN.punchHold) / KN.punchOut; if (p <= 0) S.punch = null; else { p = clamp(p, 0, 1); v.vh *= 1 - KN.punch * p; v.cx = lerp(v.cx, S.punch.x, 0.3 * p); v.cy = lerp(v.cy, S.punch.y, 0.3 * p); } }
    /* keep the hero (and the boss lamp) in the frame; then keep the frame inside the world */
    var bx = [S.hero.x - 18, S.hero.y - 62, S.hero.x + 18, S.hero.y + 3];
    if (S.boss && S.boss.ph !== 'sink') bx = [Math.min(bx[0], LAMPX - 24), Math.min(bx[1], LAMPY - 26), Math.max(bx[2], LAMPX + 24), bx[3]];
    var ov = 1 + Math.abs(v.rot) * 2.2, st = SAFE_TOP, sb = SAFE_BOT;
    var nvh = Math.max(v.vh, (bx[2] - bx[0] + 8) * 9 / 16, (bx[3] - bx[1]) / (sb - st)); nvh = Math.min(nvh, H / ov); var nvw = nvh * 16 / 9;
    v.vh = nvh; v.cx = clamp(v.cx, bx[2] + 4 - nvw / 2, bx[0] - 4 + nvw / 2); v.cy = clamp(v.cy, bx[3] - (sb - 0.5) * nvh, bx[1] + (0.5 - st) * nvh);
    v.vh = Math.min(v.vh, H / ov); var vw2 = v.vh * 16 / 9 * ov, vh2 = v.vh * ov;
    v.cx = clamp(v.cx, vw2 / 2, W - vw2 / 2); v.cy = clamp(v.cy, -DY + vh2 / 2, H - DY - vh2 / 2);
    if (S.shk) { var sa = S.RT - S.shk.rt0; if (sa > S.shk.d) S.shk = null; else { var f = 1 - sa / S.shk.d, idx = Math.floor(sa / 33); v.cx += S.shk.a * f * f * (idx & 1 ? -1 : 1) * 0.5; v.cy += S.shk.a * 0.4 * f * f * ((idx >> 1) & 1 ? 1 : -1) * 0.5; } }
    S.view = v;
  }
  function w2s(x, y) { var v = S.view || baseShot(), s = SH / v.vh, dx = (x - v.cx) * s, dy = (y + DY - (v.cy + DY)) * s, c = Math.cos(v.rot), sn = Math.sin(v.rot); return [SW / 2 + dx * c - dy * sn, SH / 2 + dx * sn + dy * c]; }

  /* ---------------------------------------------------------------- render */
  function renderWorld() {
    var c = X, G = S.G, t = G; c.setTransform(1, 0, 0, 1, 0, DY); c.imageSmoothingEnabled = false;
    drawPlace(c, t);
    var b = S.boss; if (b) { var bt = beaconT(); c.save(); c.translate(BDX + (G - b.hitG < 80 ? (Math.floor(G / 30) % 2 ? 1 : -1) : 0), R(b.sinkY)); if (B.bg && b.ph === 'enter') B.bg(c, bt, S.o); B.back(c, bt, S.o); c.restore(); }
    if (S.sk && S.sk.def.icon === 'moon') { c.save(); S.sk.def.back(c, G - S.sk.g0, S.sk); c.restore(); }
    drawRailDeck(c, t);
    if (b && b.ph === 'tell') { c.save(); c.translate(BDX, 0); B.deck(c, beaconT(), S.o); c.restore(); }
    c.setTransform(1, 0, 0, 1, 0, DY);
    var sk = S.sk; if (sk && sk.def.icon !== 'moon') sk.def.back(c, G - sk.g0, sk);
    /* shadows + figures, back to front */
    var foes = S.foes.slice().sort(function (p, q2) { return q2.x - p.x; });
    foes.forEach(function (f) { if (f.st !== 'dead' && f.y >= GY - 40) M2.shadow(c, f.x, 22, GY); if (f.kind === 'elite' && f.st !== 'dead') { c.fillStyle = 'rgba(122,63,208,0.45)'; c.fillRect(R(f.x) - 16, GY - 1, 32, 3); c.fillRect(R(f.x) - 12, GY + 2, 24, 1); } });
    M2.shadow(c, S.hero.x, 22, GY);
    foes.forEach(function (f) { drawFoe(c, f); });
    if (sk) sk.def.front(c, G - sk.g0, sk);
    var hp = S.hero.pose || { anim: 'idle', ms: 0, x: HX, y: GY };
    fig(c, HEROF, { anim: hp.anim, ms: hp.ms, loop: hp.loop, x: hp.x, y: hp.y, flip: hp.flip });
    if (S.hero.sw > 0 && G - S.hero.sw < 600) { var sa = G - S.hero.sw; c.fillStyle = '#9AFF8A'; for (var i = 0; i < 12; i++) { var an = i / 12 * 6.283; c.fillRect(R(HX + Math.cos(an) * (10 + sa / 20)), R(GY - 30 + Math.sin(an) * (14 + sa / 20)), 2, 2); } }
    S.fx.forEach(function (f) { var a = G - f.g0; if (a >= 0) f.fn(c, a); });
    if (b) { c.save(); c.translate(BDX, R(b.sinkY)); B.fx(c, beaconT(), S.o); c.restore(); }
    if (S.rew) drawRewardWorld(c);
    /* small HP bars over heads (world pixels) */
    foes.forEach(function (f) { if (f.st === 'dead' || f.st === 'enter') return; var w = f.kind === 'elite' ? 30 : 22, x0 = R(f.x - w / 2), y0 = R(f.y - 66 - f.lift), lo = f.low(), fl = lo && Math.floor(G / 120) % 2;
      c.fillStyle = COL.ink; c.fillRect(x0 - 1, y0 - 1, w + 2, 5); c.fillStyle = '#3A0A12'; c.fillRect(x0, y0, w, 3); c.fillStyle = fl ? COL.white : lo ? '#FF5A3A' : f.kind === 'elite' ? COL.vioL : '#E8402C'; c.fillRect(x0, y0, Math.max(1, R(w * f.hp / f.max)), 3); });
    var hh = S.hero, hw = 26, hx0 = R(hh.x - hw / 2), hy0 = R(hh.y - 68); c.fillStyle = COL.ink; c.fillRect(hx0 - 1, hy0 - 1, hw + 2, 5); c.fillStyle = '#123A1A'; c.fillRect(hx0, hy0, hw, 3); c.fillStyle = hh.hp < KN.heroHp * 0.3 ? '#FFB03C' : COL.green; c.fillRect(hx0, hy0, Math.max(1, R(hw * hh.hp / KN.heroHp)), 3);
  }
  function drawFoe(c, f) {
    var G = S.G;
    if (f.st === 'dead') { var d = f.death, a = G - d.g0, s = a / 1000;
      if (d.kind === 'launch' || d.kind === 'far') { var x = d.x0 + d.vx * s, y = d.y0 + d.vy * s + (d.kind === 'far' ? 300 : 700) * s * s, sc = d.kind === 'far' ? Math.max(0.15, 1 - s * 1.1) : 1;
        if (d.kind === 'launch' && y > RAILY + 6 && d.vy * s + 1400 * s * s > 0 && s > 0.2) { if (!d.splash) { d.splash = G; splash(x); } return; }
        if (d.kind === 'far' && s > 0.85) { if (!d.tw) { d.tw = G; star(x, y, COL.pale, 10); } return; }
        c.fillStyle = 'rgba(255,240,200,0.55)'; for (var k = 1; k < 7; k++) { var s2 = Math.max(0, s - k * 0.025); c.fillRect(R(d.x0 + d.vx * s2), R(d.y0 + d.vy * s2 + (d.kind === 'far' ? 300 : 700) * s2 * s2) - 30, 2, 2); }
        fig(c, f.h, { anim: 'tumble', ms: a, loop: 1, x: x, y: y, flip: true, rot: d.spin * s, sx: sc, sy: sc }); return; }
      if (d.kind === 'split') { if (a > 700) return; var sl = eo(a / 500); fig(c, f.h, { anim: 'hit', ms: 0, x: d.x0, y: GY, flip: true, cut: [100, sl * 14, -sl * 10 + ei(a / 700) * 30] }); if (a < 90) { c.fillStyle = COL.white; c.fillRect(R(d.x0) - 18, GY - 30, 36, 1); } return; }
      if (d.kind === 'crush') { if (a > 420) return; var sy = Math.max(0.15, 1 - eo(a / 160) * 0.85); fig(c, f.h, { anim: 'hit', ms: 0, x: d.x0, y: GY, flip: true, sx: 1 + (1 - sy) * 0.5, sy: sy }); return; }
      if (d.kind === 'burst') { return; }
      return; }
    if (f.rope) { c.fillStyle = COL.ink; var ax = f.tx + 40, ay = -DY + 10; for (var i = 0; i <= 40; i++) c.fillRect(R(lerp(ax, f.x + 4, i / 40)), R(lerp(ay, f.y - 46, i / 40)), 1, 1); }
    var kbx = 0, ha = G - f.hitG; if (ha < 220) kbx = R(f.kb * (1 - ha / 220));
    fig(c, f.h, { anim: f.anim || 'idle', ms: f.ams === undefined ? G : f.ams, loop: f.anim === 'idle' || f.anim === 'walkin', x: f.x + kbx, y: f.y - f.lift, flip: true, rot: f.rot });
    if (f.st === 'wind') { var wa = G - f.g0; if (Math.floor(wa / 80) % 2 === 0) { c.fillStyle = '#FF5A3A'; c.fillRect(R(f.x) - 1, R(f.y) - 74, 3, 6); c.fillRect(R(f.x) - 1, R(f.y) - 66, 3, 2); } }
  }
  function splash(x) { var g0 = S.G, xs = R(x); S.fx.push({ g0: g0, life: 560, fn: function (c, a) { var u = a / 560; c.fillStyle = '#BFE8FF'; for (var i = 0; i < 9; i++) { var dx = (i - 4) * 3, h = Math.sin(u * Math.PI) * (10 + (i % 3) * 5) * (1 - Math.abs(i - 4) / 6); c.fillRect(xs + dx, R(SEAY + 8 - h), 2, R(h) + 1); } c.fillStyle = '#FFFFFF'; c.fillRect(xs - 8, SEAY + 8, 18, 1); } }); }
  function drawRewardWorld(c) {
    var r = S.rew, a = S.G - r.g0, ox = HX + 34, oy = GY - 110;
    var steps = ['#3C96FF', '#AF5AFF', '#FFB428'], k = clamp(Math.floor((a - 700) / 330), 0, 2), col = a < 700 ? '#3C96FF' : steps[k];
    var x = a < 700 ? lerp(LAMPX, ox, eo(a / 700)) : ox, y = a < 700 ? lerp(LAMPY, oy, eo(a / 700)) - Math.sin(a / 700 * Math.PI) * 40 : oy + Math.sin(a / 160) * 2;
    if (a < 1900) { c.fillStyle = col; disc(c, x, y, 7); c.fillStyle = COL.pale; c.fillRect(R(x) - 3, R(y) - 4, 3, 2); if (a > 700) { var ra = (a - 700) % 330; c.fillStyle = col; var rr2 = 8 + ra / 10; for (var i = 0; i < 24; i++) { var an = i / 24 * 6.283; c.fillRect(R(x + Math.cos(an) * rr2), R(y + Math.sin(an) * rr2), 1, 1); } } }
    if (a >= 1700 && a < 3000) { /* sky tear + beam onto the hero */ var u = seg(a, 1700, 1900), bw = R(14 * u); c.fillStyle = RARC.legendary; for (var j = -18; j <= 18; j++) c.fillRect(ox + j * 2, -DY + 30 + Math.abs((j * 7) % 9) - 4, 2, R(8 * u)); c.fillStyle = 'rgba(255,214,100,0.5)'; c.fillRect(ox - bw, -DY + 34, 2 * bw, GY - (-DY + 34)); c.fillStyle = COL.goldL; c.fillRect(ox - R(bw / 3), -DY + 34, R(bw * 2 / 3) + 1, GY + DY - 34); }
    if (a >= 1900 && a < 2700) { var v = seg(a, 1900, 2300), iy = lerp(-DY + 40, GY - 70, eo(v)); drawIcon(c, 'snuff', ox - 16, R(iy) - 16, 2); }
  }

  /* ---------------------------------------------------------------- icons (16 x 16 art px, drawn at k) */
  function drawIcon(c, id, x, y, k) {
    function r(a, b, w, h, col) { c.fillStyle = col; c.fillRect(x + a * k, y + b * k, w * k, h * k); }
    if (id === 'keel') { for (var i = 0; i < 10; i++) { r(4 + i, 11 - i, 2, 2, i > 7 ? COL.white : '#D8E4F0'); r(5 + i, 12 - i, 1, 1, '#8A9AB0'); } r(2, 10, 5, 2, COL.gold); r(4, 8, 2, 6, COL.gold); r(1, 13, 3, 2, '#6B4428'); }
    else if (id === 'smoke') { r(1, 9, 4, 4, COL.smokeL); r(3, 6, 4, 4, COL.smoke); r(9, 3, 5, 5, COL.orange); r(10, 4, 3, 3, COL.gold); r(4, 10, 8, 2, '#3A3448'); r(10, 10, 2, 4, '#3A3448'); r(12, 9, 3, 1, COL.goldL); }
    else if (id === 'moon') { for (var yy = -6; yy <= 6; yy++) { var w = Math.floor(Math.sqrt(36 - yy * yy)), w2 = Math.abs(yy) < 5 ? Math.floor(Math.sqrt(25 - yy * yy)) : -1; for (var xx = -w; xx <= w; xx++) { if (w2 >= 0 && xx - 3 >= -w2 && xx - 3 <= w2) continue; r(8 + xx, 8 + yy, 1, 1, xx < -2 ? COL.cyanL : COL.cyan); } } r(12, 3, 1, 1, COL.white); r(14, 6, 1, 1, COL.white); }
    else if (id === 'sky') { r(7, 7, 3, 3, COL.white); for (var a = 0; a < 8; a++) { var an = a / 8 * 6.283; for (var l = 2; l < 7; l++) r(8 + R(Math.cos(an) * l), 8 + R(Math.sin(an) * l), 1, 1, a % 2 ? COL.pink : COL.gold); } r(8, 12, 1, 4, COL.pinkL); }
    else if (id === 'snuff') { r(7, 1, 2, 2, '#3E2618'); r(4, 3, 8, 11, '#3E2618'); r(5, 4, 6, 9, COL.goldL); r(6, 5, 4, 6, COL.white); r(4, 8, 8, 1, '#3E2618'); r(5, 14, 6, 1, '#2A160F'); }
  }

  /* ---------------------------------------------------------------- HUD (stage px, 1280 x 720) */
  function font(sz) { return sz + "px 'Jersey 25', monospace"; }
  function txt(s, x, y, sz, col, al, sc) { D.save(); D.font = font(sz); D.textAlign = al || 'center'; D.textBaseline = 'middle'; D.lineJoin = 'round'; if (sc && sc !== 1) { D.translate(x, y); D.scale(sc, sc); x = 0; y = 0; } D.lineWidth = Math.max(5, sz / 5); D.strokeStyle = COL.ink; D.strokeText(s, x, y); D.fillStyle = col; D.fillText(s, x, y); D.restore(); }
  function plate(x, y, w, h, fill, rim) { D.fillStyle = COL.ink; D.fillRect(x - 3, y - 3, w + 6, h + 6); D.fillStyle = rim || '#FFC440'; D.fillRect(x, y, w, h); D.fillStyle = fill || COL.navy; D.fillRect(x + 3, y + 3, w - 6, h - 6); D.fillStyle = 'rgba(255,255,255,0.08)'; D.fillRect(x + 3, y + 3, w - 6, 4); }
  var UI = {};
  function cardRect(i) { var w = 150, h = 118, gap = 12, x0 = 640 - (4 * w + 3 * gap) / 2; return { x: x0 + i * (w + gap), y: 720 - h - 8, w: w, h: h }; }
  function renderHud() {
    var G = S.G, RT = S.RT;
    /* letterbox bars (slow motion, boss entrance) */
    if (S.bars > 0.01) { var bh = R(70 * S.bars); D.fillStyle = '#05030A'; D.fillRect(0, 0, SW, bh); D.fillRect(0, SH - bh, SW, bh); }
    /* skill tint */
    if (S.tint && G - S.tint.g0 < S.tint.dur) { D.fillStyle = S.tint.col; D.globalAlpha = S.tint.a; D.fillRect(0, 0, SW, SH); D.globalAlpha = 1; }
    /* numbers anchored in the world */
    S.nums = S.nums.filter(function (n) { return G - n.g0 < n.life; });
    S.nums.forEach(function (n) { var a = G - n.g0, p = w2s(n.x, n.y - Math.min(a, 400) / 22), sc = a < 110 ? 1 + 0.45 * Math.sin(a / 110 * Math.PI) : 1; txt(n.v, p[0], p[1], n.size, n.col, 'center', sc); });
    /* FINISH over low enemies; YOU over the hero in the first seconds */
    alive().forEach(function (f) { if (f.low() && f.ready() && Math.floor(G / 200) % 2 === 0) { var p = w2s(f.x, f.y - 76 - f.lift); txt('FINISH', p[0], p[1], 28, '#FFE070'); } });
    var hp = w2s(S.hero.x, S.hero.y - 74);
    if (G < 2600) { var al = 1 - seg(G, 2000, 2600); D.globalAlpha = al; var bob = R(Math.sin(G / 120) * 4); txt('YOU', hp[0], hp[1] - 52 + bob, 40, COL.goldL); D.fillStyle = COL.ink; D.fillRect(hp[0] - 11, hp[1] - 30 + bob, 22, 14); D.fillStyle = COL.gold; for (var k = 0; k < 7; k++) D.fillRect(hp[0] - 8 + k, hp[1] - 28 + bob + k, 16 - 2 * k, 2); D.globalAlpha = 1; }
    /* words */
    S.words = S.words.filter(function (w) { return G - w.g0 < w.dur; });
    S.words.forEach(function (w) { var a = G - w.g0; if (a < 0) return; var p = w.wx ? w2s(w.wx.x, w.wx.y - 90) : [w.x, w.y], sc = a < 140 ? 0.6 + 0.4 * eo(a / 140) + 0.15 * Math.sin(a / 140 * Math.PI) : 1; D.globalAlpha = 1 - seg(a, w.dur - 200, w.dur); txt(w.txt, p[0], p[1], w.size, w.col, 'center', sc); D.globalAlpha = 1; });
    if (S.shout) { var sa = G - S.shout.g0; if (sa > 1000) S.shout = null; else { D.globalAlpha = 1 - seg(sa, 800, 1000); txt(S.shout.txt, 640, 128 + (S.bars > 0.3 ? 30 : 0), 66, S.shout.col, 'center', sa < 120 ? 1.3 - 0.3 * eo(sa / 120) : 1); D.globalAlpha = 1; } }
    /* top plate */
    plate(420, 10, 440, 58); var boss = S.boss, pw = RT - (S.platePulse || -1e9), psc = pw < 300 ? 1 + 0.12 * Math.sin(pw / 300 * Math.PI) : 1;
    var right = boss ? 'BOSS!' : 'BOSS IN ' + (5 - ((S.wave - 1) % 5) - 1); D.font = font(36); var w1 = D.measureText('SEA ' + S.sea).width, w2 = D.measureText('WAVE ' + S.wave).width, w3 = D.measureText(right).width, gap = 26, face = boss ? 0 : 36, tot = w1 + w2 + w3 + face + 2 * gap, xx = 640 - tot / 2;
    txt('SEA ' + S.sea, xx, 40, 36, '#BFE8FF', 'left'); xx += w1 + gap; txt('WAVE ' + S.wave, xx + w2 / 2, 40, 36, COL.pale, 'center', psc); xx += w2 + gap;
    if (face && B._pt) { D.imageSmoothingEnabled = false; D.drawImage(B._pt, R(xx), 24, 30, 30); } txt(right, xx + face, 40, 36, boss ? '#FF6A5A' : '#FFB0A0', 'left');
    /* buttons: AUTO / MANUAL, 2x, SIZE */
    UI.auto = { x: 876, y: 14, w: 132, h: 50 }; plate(UI.auto.x, UI.auto.y, UI.auto.w, UI.auto.h, S.auto ? '#2E8A3E' : '#C8641A', S.auto ? '#9AFF8A' : '#FFC440'); txt(S.auto ? 'AUTO' : 'MANUAL', UI.auto.x + 66, UI.auto.y + 26, 32, COL.pale);
    UI.spd = { x: 1022, y: 14, w: 70, h: 50 }; plate(UI.spd.x, UI.spd.y, UI.spd.w, UI.spd.h, S.spd > 1 ? '#2A6FB0' : COL.navy); txt(S.spd > 1 ? '2x' : '1x', UI.spd.x + 35, UI.spd.y + 26, 34, COL.pale);
    UI.size = { x: 16, y: 14, w: 104, h: 44 }; plate(UI.size.x, UI.size.y, UI.size.w, UI.size.h, COL.navy, '#7A86B0'); txt('SIZE ' + (S.size + 1), UI.size.x + 52, UI.size.y + 23, 28, '#C8D4F0');
    /* coins */
    S.fliers = S.fliers.filter(function (f) { var a = RT - f.rt0; if (a >= 420) { S.coinsShown += f.v; return false; } return true; });
    S.fliers.forEach(function (f) { var u = eo((RT - f.rt0) / 420), x = lerp(f.x, 1132, u), y = lerp(f.y, 38, u) - Math.sin(u * Math.PI) * 60; D.fillStyle = COL.ink; D.fillRect(R(x) - 9, R(y) - 9, 18, 18); D.fillStyle = COL.gold; D.fillRect(R(x) - 7, R(y) - 7, 14, 14); D.fillStyle = COL.goldL; D.fillRect(R(x) - 7, R(y) - 7, 5, 5); });
    if (S.coinsShown > S.coins) S.coinsShown = S.coins;
    plate(1110, 14, 156, 50); D.fillStyle = COL.ink; D.fillRect(1116, 25, 28, 28); D.fillStyle = COL.gold; D.fillRect(1119, 28, 22, 22); D.fillStyle = COL.goldL; D.fillRect(1119, 28, 8, 8); txt(String(S.coinsShown), 1256, 40, 38, COL.goldL, 'right');
    /* boss bar under the plate */
    if (boss) { var bx = 420, by = 82, bw = 440; plate(bx, by, bw, 50, '#1A0A14', '#C8303A'); if (B._pt) { D.imageSmoothingEnabled = false; D.drawImage(B._pt, bx + 6, by + 5, 40, 40); }
      txt('OLD BEACON', bx + 54, by + 16, 26, '#FFB0A0', 'left'); var f = boss.hp / boss.max, lo = f <= KN.bossLow && f > 0; D.fillStyle = '#3A0A12'; D.fillRect(bx + 54, by + 30, bw - 64, 12); D.fillStyle = lo && Math.floor(G / 150) % 2 ? COL.white : '#E8343C'; D.fillRect(bx + 54, by + 30, R((bw - 64) * f), 12); D.fillStyle = '#FF8A70'; D.fillRect(bx + 54, by + 30, R((bw - 64) * f), 3);
      if (lo && boss.ph !== 'dying') txt('FINISH', bx + bw - 12, by + 16, 26, '#FFE070', 'right'); }
    /* the captain's big HP bar over the cards */
    var hx = 56, hw = cardRect(0).x - 22 - 56, hy = 720 - 60, hf = S.hero.hp / KN.heroHp;
    D.fillStyle = COL.ink; D.fillRect(hx - 3, hy - 3, hw + 6, 26); D.fillStyle = '#123A1A'; D.fillRect(hx, hy, hw, 20); D.fillStyle = hf < 0.3 ? '#FFB03C' : COL.green; D.fillRect(hx, hy, R(hw * hf), 20); D.fillStyle = '#B8FFB0'; D.fillRect(hx, hy, R(hw * hf), 4);
    D.fillStyle = '#E8343C'; D.fillRect(hx - 30, hy + 2, 7, 6); D.fillRect(hx - 21, hy + 2, 7, 6); D.fillRect(hx - 31, hy + 6, 18, 6); D.fillRect(hx - 28, hy + 12, 12, 4); D.fillRect(hx - 25, hy + 16, 6, 3);
    txt(String(Math.max(0, R(S.hero.hp))), hx + hw - 8, hy + 10, 24, COL.pale, 'right'); if (S.firstHurtShown === undefined && S.hero.hp < KN.heroHp) S.firstHurtShown = S.RT;
    /* cards */
    S.cards.forEach(function (cd, i) { var r = cardRect(i), def = SK[cd.sk], full = cd.ch >= 1, rc = RARC[def.rar], pulse = full ? Math.floor(RT / 160) % 2 : 0, fsc = 1, nope = RT - (cd.nope || -1e9) < 260 ? R(Math.sin((RT - cd.nope) / 20) * 5) : 0;
      if (cd.flip && RT - cd.flip < 500) fsc = Math.abs(Math.cos((RT - cd.flip) / 500 * Math.PI));
      D.save(); D.translate(r.x + r.w / 2 + nope, r.y + r.h / 2); D.scale(fsc, 1); D.translate(-r.w / 2, -r.h / 2);
      D.fillStyle = COL.ink; D.fillRect(-4, -4, r.w + 8, r.h + 8); D.fillStyle = full ? (pulse ? COL.white : rc) : '#FFC440'; D.fillRect(-1, -1, r.w + 2, r.h + 2); D.fillStyle = COL.navy; D.fillRect(3, 3, r.w - 6, r.h - 6);
      D.fillStyle = rc; D.globalAlpha = 0.25; D.fillRect(3, 3, r.w - 6, r.h - 6); D.globalAlpha = 1;
      D.imageSmoothingEnabled = false; var ox = D; X2.clearRect(0, 0, 16, 16); drawIconTo(def.icon); D.drawImage(ic, r.w / 2 - 32, 8, 64, 64);
      var word = def.slot; D.restore(); txt(word, r.x + r.w / 2 + nope, r.y + 82, 28, COL.pale);
      D.fillStyle = COL.ink; D.fillRect(r.x + 10, r.y + r.h - 20, r.w - 20, 12); D.fillStyle = full ? COL.goldL : rc; D.fillRect(r.x + 12, r.y + r.h - 18, R((r.w - 24) * cd.ch), 8);
      if (full && (!S.auto || S.hand)) { var b2 = R(Math.sin(RT / 120) * 3); plate(r.x + r.w / 2 - 38, r.y - 30 + b2, 76, 36, '#C8641A', COL.goldL); txt('TAP', r.x + r.w / 2, r.y - 12 + b2, 30, COL.pale); }
      UI['card' + i] = r; });
    if (S.rew && S.rew.fly) { var fu = eo((RT - S.rew.fly.rt0) / 600), c0 = cardRect(0), fx = lerp(S.rew.fly.x, c0.x + 75, fu), fy = lerp(S.rew.fly.y, c0.y + 40, fu) - Math.sin(fu * Math.PI) * 90; X2.clearRect(0, 0, 16, 16); drawIconTo('snuff'); D.imageSmoothingEnabled = false; D.drawImage(ic, R(fx) - 32, R(fy) - 32, 64, 64); }
    /* the hand: points at the first full card the first time */
    if (S.hand && S.firstFull > 0) { var fi = S.cards.findIndex(function (c) { return c.ch >= 1; }); if (fi >= 0) { var cr = cardRect(fi), hb = R(Math.abs(Math.sin(RT / 200)) * 14), hx2 = cr.x + cr.w - 26, hy2 = cr.y - 70 + hb; hand(hx2, hy2); } if (RT - S.firstFull > 9000) S.hand = false; }
  }
  var ic = document.createElement('canvas'); ic.width = 16; ic.height = 16; var X2 = ic.getContext('2d');
  function drawIconTo(id) { drawIcon(X2, id, 0, 0, 1); }
  function hand(x, y) { D.fillStyle = COL.ink; D.fillRect(x + 6, y - 2, 12, 26); D.fillRect(x - 2, y + 18, 32, 30); D.fillStyle = COL.white; D.fillRect(x + 9, y + 1, 6, 22); D.fillRect(x + 1, y + 21, 26, 24); D.fillStyle = '#C8D4F0'; D.fillRect(x + 1, y + 40, 26, 5); D.fillRect(x + 15, y + 21, 2, 10); D.fillRect(x + 21, y + 21, 2, 10); }

  function render(dtr) {
    camera(dtr);
    X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, W, H); renderWorld();
    var v = S.view, s = SH / v.vh;
    D.setTransform(1, 0, 0, 1, 0, 0); D.imageSmoothingEnabled = false; D.fillStyle = '#0A0614'; D.fillRect(0, 0, SW, SH);
    D.translate(SW / 2, SH / 2); D.rotate(v.rot); D.scale(s, s); D.translate(-v.cx, -(v.cy + DY)); D.drawImage(wc, 0, 0);
    D.setTransform(1, 0, 0, 1, 0, 0);
    renderHud();
  }

  /* ---------------------------------------------------------------- loop, input, robots */
  var WARM = [];
  function warmQueue() { var ids = ['m1_grunt', 'm1_brawler', 'm1_powder', 'm1_tin'].concat(NORM, FOD, ELITE), an = ['idle', 'walkin', 'windup', 'attack', 'hit', 'jump', 'fall', 'land', 'hurt_air', 'tumble', 'getup'], seen = {};
    ids.forEach(function (id) { if (seen[id]) return; seen[id] = 1; var h = P.enemy(id); an.forEach(function (a) { for (var i = 0; i < alen(h, a); i++) WARM.push([h, a, i, true]); }); });
    ['idle', 'attack', 'flurry_a', 'flurry_b', 'flurry_c', 'crouch', 'jump', 'downslash', 'cast', 'dash', 'victory', 'hit', 'land'].forEach(function (a) { for (var i = 0; i < alen(HEROF, a); i++) WARM.push([HEROF, a, i, false]); }); }
  function frame(t) {
    var w0 = performance.now(); while (WARM.length && performance.now() - w0 < 5) { var j = WARM.shift(); spr(j[0], j[1], j[2], j[3]); }
    var dtr = S.lastRT ? Math.min(150, t - S.lastRT) : 16; S.lastRT = t; S.RT = t;
    var ts = S.spd; if (S.slow) { ts *= KN.slowRate; if (t - S.slow.rt0 >= S.slow.dur) { var cb = S.slow.cb; S.slow = null; if (cb) cb(); } }
    if (t < S.stopRT) ts = 0; if (S.hold) ts = 0;
    var dg = dtr * ts; while (dg > 0) { var d = Math.min(20, dg); step(d); dg -= d; }
    render(dtr); requestAnimationFrame(frame);
  }
  function fit() { var w = window.innerWidth, h = window.innerHeight, k = Math.min(w / SW, h / SH); cv.style.width = R(SW * k) + 'px'; cv.style.height = R(SH * k) + 'px'; cv.style.left = R((w - SW * k) / 2) + 'px'; cv.style.top = R((h - SH * k) / 2) + 'px'; }
  function inR(p, r) { return r && p[0] >= r.x && p[0] < r.x + r.w && p[1] >= r.y && p[1] < r.y + r.h; }
  function onTap(e) {
    var b = cv.getBoundingClientRect(), p = [(e.clientX - b.left) * SW / b.width, (e.clientY - b.top) * SH / b.height]; S.taps++;
    if (inR(p, UI.auto)) return CORE2.auto(!S.auto);
    if (inR(p, UI.spd)) return CORE2.speed(S.spd > 1 ? 1 : 2);
    if (inR(p, UI.size)) return CORE2.size((S.size + 1) % 3);
    for (var i = 0; i < 4; i++) if (inR(p, UI['card' + i])) { fireCard(i, true); S.hand = false; return; }
    /* no dead taps: an enemy tapped is focused (the hero hits it next); anything else answers with a small ring */
    var hit = null; alive().forEach(function (f) { var s = w2s(f.x, f.y - 30); if (Math.abs(s[0] - p[0]) < 50 && Math.abs(s[1] - p[1]) < 80) hit = f; });
    if (hit) { S.words.push({ txt: '!', g0: S.G, dur: 500, wx: hit, size: 48, col: COL.gold }); hit.focus = S.G; }
    else S.words.push({ txt: '+', g0: S.G, dur: 300, x: p[0], y: p[1], size: 34, col: COL.pale });
  }
  function opening() {
    S.cards = [{ sk: 'keel', ch: 0.4, fullG: null }, { sk: 'smoke', ch: 0.3, fullG: null }, { sk: 'moon', ch: 0.12, fullG: null }, { sk: 'sky', ch: 0, fullG: null }];
    log('wave', 1);
    /* mid-swing: the captain's cut has just thrown one Tarback back; one Gill Raider in front is already hurt */
    var Bf = new Foe('m1_grunt', 'norm', { hp: 0.42, st: 'stand' }); Bf.x = SLOTX[0]; Bf.atkNext = 2600; S.foes.push(Bf);
    var A = new Foe('m1_brawler', 'norm', { hp: 0.62, st: 'fly' }); A.from = { x: HX + 34, y: GY }; A.x = HX + 34; A.g0 = 0; S.foes.push(A);
    S.hero.act = { g0: -160, anim: 'attack', tgt: A, done: true }; S.hero.next = 860;
    num(HX + 40, GY - 78, 128, { size: 46, col: COL.gold, crit: 1 }); S.nums[0].g0 = -120; star(HX + 30, GY - 30, COL.goldL, 12);
    spawn('m1_powder', 'fod', 1900); spawn('m1_tin', 'fod', 2300);
  }
  function boot() {
    cv = document.getElementById('c'); D = cv.getContext('2d'); D.imageSmoothingEnabled = false;
    wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false;
    fit(); window.addEventListener('resize', fit); cv.addEventListener('pointerdown', onTap);
    window.addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') CORE2.size(+e.key - 1); });
    try { S.view = baseShot(); X.setTransform(1, 0, 0, 1, 0, DY); drawPlace(X, 0); drawRailDeck(X, 0); var v0 = S.view, s0 = SH / v0.vh; D.setTransform(1, 0, 0, 1, 0, 0); D.translate(SW / 2, SH / 2); D.scale(s0, s0); D.translate(-v0.cx, -(v0.cy + DY)); D.drawImage(wc, 0, 0); D.setTransform(1, 0, 0, 1, 0, 0); } catch (e) {}   /* the deck shows at once, before the figures have loaded */
    PEOPLE.ready(function (Pp) {
      P = Pp; M1CAST.install(); HEROF = P.avatar();
      M2.boot(function () {
        B = M2.get('beacon');
        /* warm the sprite cache a little (figures used in the first seconds) */
        warmQueue(); if (document.fonts) document.fonts.load("40px 'Jersey 25'");
        T0 = now(); CORE2.loadMs = R(T0); opening(); CORE2.ready = true; S.lastRT = 0; requestAnimationFrame(frame);
      });
    });
  }
  var CORE2 = window.CORE2 = {
    ready: false, KN: KN,
    state: function () { var v = S.view || baseShot(); return { t: +since().toFixed(2), load: T0 === null ? null : +(T0 / 1000).toFixed(2), G: R(S.G), sea: S.sea, wave: S.wave, coins: S.coins, heroHp: R(S.hero.hp), foes: alive().length, boss: S.boss ? { ph: S.boss.ph, hp: S.boss.hp, max: S.boss.max } : null,
      cards: S.cards.map(function (c) { return { sk: c.sk, ch: +c.ch.toFixed(2) }; }), skill: S.sk ? S.sk.def.name : null, slow: !!S.slow, auto: S.auto, speed: S.spd, size: S.size, heroPct: +(100 * HEROH / v.vh).toFixed(1), restPct: +(100 * KN.sizes[S.size]).toFixed(0), cnt: S.cnt, reward: !!S.rew }; },
    hold: function (b) { S.hold = !!b; }, snap: function () { S.cam = null; },
    anyLow: function () { return alive().some(function (f) { return f.low(); }) || !!(S.boss && S.boss.hp <= S.boss.max * KN.bossLow); },
    tap: function (i) { S.hand = false; return fireCard(i, true); },
    auto: function (b) { S.auto = !!b; },
    speed: function (n) { S.spd = n > 1 ? 2 : 1; },
    size: function (n) { S.size = clamp(n | 0, 0, 2); },
    log: function () { return S.log.slice(); },
    errors: function () { return (P ? P.errors.slice() : []).concat(M2.errors || []); }
  };
  boot();
})();
