/* CORE2 K "BASELINE" (brief 062): the closest honest copy of how Anime Pixel Legends fights, with our art.
   Four of ours in a staggered line on the left, up to four enemies in a line on the right, everybody auto-attacks FAST on its own clock,
   numbers on every hit, HP bars over every head, enemies hit back. A card firing = a full-width NAME BANNER across the sky (their ult banner)
   while the skill plays IN THE LANE (no cut-away). After every wave: level-up lines stacked in the lane. Wave 5 = Baron Hourglass (swarm m2).
   Robots: window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log() }.  All numbers: KN. */
(function () {
  'use strict';
  /* ============================================================ KNOBS */
  var KN = {
    zooms: [2, 3, 4], zoomI: 1,                                   // camera px per art px; the hero is 58 art px: 16% / 24% / 32% of 720
    team: {                                                       // period ms between basic attacks (their game: 0.7-1.3 s; "very fast")
      cap: { name: 'CAPTAIN', hp: 600, atk: 24, per: 700, kind: 'blade' },
      oro: { name: 'ORO', hp: 380, atk: 11, per: 620, kind: 'gun' },
      brakka: { name: 'BRAKKA', hp: 520, atk: 26, per: 1150, kind: 'quake' },
      sorrel: { name: 'SORREL', hp: 340, atk: 9, per: 1250, kind: 'witch', healEvery: 3, heal: 46 }
    },
    crit: 0.15, critX: 2,
    foes: { normal: 200, fodder: 75, elite: 460, grow: 1.10, atk: [11, 17], per: [1700, 2300], wind: 420 },
    waveCounts: [3, 2, 4, 3], bossEvery: 5, nextWaveMs: 750, regenPct: 0.3,
    boss: { hp: 1800, addEvery: 4500, adds: 2, grow: 1.2, bigEvery: 8000, firstBig: 3200, tell: 1500, bigCap: 0.30, bigCrew: 0.20, puffEvery: 1800, puffDmg: 22 },
    finishAt: 0.30, bossFinishAt: 0.15, secondWindAt: 0.15,
    cards: [ // slot order on screen
      { slot: 'WEAPON', sk: 'keel', ms: 8000, init: 0.125 },
      { slot: 'STYLE', sk: 'smoke', ms: 6000, init: 1 - 2500 / 6000 },     // full at 2.5 s, AUTO fires it at 4.0 s
      { slot: 'FRUIT', sk: 'moon', ms: 10000, init: 0 },
      { slot: 'ULTIMATE', sk: 'sky', ms: 14000, init: 0 }
    ],
    autoDelay: 1500, cardGap: 1300, bannerMs: 1150,
    coin: 3, coinFinisher: 4, waveBonus: [20, 40], bossCoins: 400,
    tapStrikeCd: 300
  };
  var SK = {
    smoke: { name: 'SMOKE FAN', col: '#FF8A2C', dark: '#7A3010', sub: 'CAPTAIN - AOE', icon: 'fan' },
    keel: { name: 'KEEL BREAKER', col: '#5FA8FF', dark: '#1C3A7A', sub: 'CAPTAIN - FRONT TWO', icon: 'sword' },
    moon: { name: 'MOONWELL', col: '#BFE4FF', dark: '#2A4A7A', sub: 'CAPTAIN - SINGLE TARGET', icon: 'moon' },
    sky: { name: 'SKYFIRE SALUTE', col: '#FF5AA8', dark: '#6A1440', sub: 'CAPTAIN - AOE', icon: 'star' },
    snuff: { name: 'LANTERN SNUFF', col: '#FFD23C', dark: '#6A4A08', sub: 'CAPTAIN - AOE', icon: 'lantern' },
    storm: { name: 'STORM CALL', col: '#B89CFF', dark: '#3A2A7A', sub: 'CAPTAIN - AOE', icon: 'bolt' }
  };
  var SEAFOES = [['m1_brawler', 'm1_keg', 'm1_powder', 'm1_gunner', 'm1_hatch', 'm1_swinger'], ['m1_kelp', 'm1_barnacle', 'm1_netter', 'm1_diver', 'm1_anchor', 'm1_kelp']];
  var FODDER = { m1_powder: 1, m1_netter: 1 }, RANGED = { m1_gunner: 1, m1_diver: 1 };
  var REWARDS = [{ sk: 'snuff', slot: 0, rar: 'LEGENDARY!', col: '#FFD23C' }, { sk: 'storm', slot: 2, rar: 'LEGENDARY!', col: '#FFD23C' }];

  /* ============================================================ WORLD (art px) */
  var WW = 640, WH = 360, GY = 262, CXF = 320, HZ = 172, RAILY = 206, DECKY = 226;
  var TEAMPOS = { cap: [CXF - 40, GY], oro: [CXF - 82, GY - 10], brakka: [CXF - 124, GY], sorrel: [CXF - 166, GY - 10] };   // 42 art px apart: half a body between fighters
  var FOEPOS = [[CXF + 40, GY], [CXF + 82, GY - 10], [CXF + 124, GY], [CXF + 166, GY - 10]];
  var BOSSX = CXF + 104;
  var LANTERNS = [CXF - 150, CXF - 10, CXF + 150];
  function R(v) { return Math.round(v); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  var seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  function disc(c, x, y, r, col, sq) { c.fillStyle = col; x = R(x); y = R(y); sq = sq || 1; var ry = Math.max(0, R(r * sq)); for (var dy = -ry; dy <= ry; dy++) { var v = ry ? dy / (r * sq) : 0, w = Math.floor(Math.sqrt(Math.max(0, 1 - v * v)) * r + 0.35); c.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  function line(c, x0, y0, x1, y1, w, col) { c.fillStyle = col; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) c.fillRect(R(lerp(x0, x1, i / n)) - o, R(lerp(y0, y1, i / n)) - o, w || 1, w || 1); }
  function ring(c, x, y, r, th, col, sq) { c.fillStyle = col; var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; c.fillRect(R(x + Math.cos(a) * r), R(y + Math.sin(a) * r * (sq || 1)), th || 1, th || 1); } }
  function star(c, x, y, L, col) { c.fillStyle = col; x = R(x); y = R(y); c.fillRect(x - L, y, 2 * L + 1, 1); c.fillRect(x, y - L, 1, 2 * L + 1); var d = R(L * 0.45); for (var i = -d; i <= d; i++) { c.fillRect(x + i, y + i, 1, 1); c.fillRect(x + i, y - i, 1, 1); } c.fillRect(x - 1, y - 1, 3, 3); }

  /* ============================================================ STATE */
  var P, HERO, CV, DX, world, W, BG = [], M2B = null, BUST = null;
  var S = {
    G: 0, T0: 0, lastReal: 0, speed: 1, auto: true, stopUntil: 0, ready: false,
    sea: 1, wave: 1, coins: 0, coinShow: 0, coinBump: -9999,
    team: [], foes: [], boss: null, fx: [], tev: [], nums: [], coins3: [], fly: [], lines: [], shakes: [],
    cards: [], lastCard: -9999, banner: null, tint: [], dark: 0, lanternsOut: 0,
    phase: 'fight', waveClearT: null, reward: null, seaBand: null, hand: true, firstFull: null,
    log: [], kills: 0, tapT: -9999, errors: []
  };
  function now() { return (performance.now() - S.T0) / 1000; }
  function L(e, v) { S.log.push({ t: Math.round(now() * 100) / 100, e: e, v: v }); }
  function at(dt, fn) { S.tev.push({ g: S.G + dt, fn: fn }); }
  function fx(o) { o.t0 = S.G; S.fx.push(o); return o; }
  function shake(a, d) { S.shakes.push({ t0: S.G, a: a, d: d || 200 }); }
  function tint(col, a, d, hold) { S.tint.push({ t0: S.G, col: col, a: a, d: d, hold: hold || 0 }); }
  function hitStop(ms) { S.stopUntil = Math.max(S.stopUntil, performance.now() + ms); }

  /* ============================================================ SPRITES: PEOPLE.draw cached (feet at 100,130); light by mode */
  var SPR = {};
  var SPRMS = window.CORE2_SPRMS = { n: 0, ms: 0 };
  function spr(h, anim, tick, flip, mode, trail) { var key0 = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (mode || '') + '|' + (trail || ''); if (SPR[key0]) return SPR[key0]; var t0 = performance.now(), r = spr0(h, anim, tick, flip, mode, trail); if (mode) { SPRMS.n++; SPRMS.ms += performance.now() - t0; } return r; }
  function spr0(h, anim, tick, flip, mode, trail) {
    var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (mode || '') + '|' + (trail || ''), s = SPR[key];
    if (s) return s;
    var c = mk(200, 150), g = c.getContext('2d');
    if (!mode) { P.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: trail || undefined, noWeapon: anim === 'palm' }); SPR[key] = c; return c; }
    var tb = performance.now(); var base = spr(h, anim, tick, flip, '', trail); SPRMS.base = (SPRMS.base || 0) + performance.now() - tb;
    // only the figure's bounding box is processed (the 200 x 150 frame is mostly empty)
    var bg = base.getContext('2d'), im = bg.getImageData(0, 0, 200, 150), d = im.data, out = new Uint8ClampedArray(d.length), M = new Uint8Array(202 * 152);
    var x0 = 200, x1 = -1, y0 = 150, y1 = -1, x, y, o;
    for (y = 0; y < 150; y++) for (x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 60) { M[(y + 1) * 202 + x + 1] = 1; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    function A(x, y) { return M[(y + 1) * 202 + x + 1] === 1; }
    function mix(o, r, gg, b, a) { out[o] = R(out[o] + (r - out[o]) * a); out[o + 1] = R(out[o + 1] + (gg - out[o + 1]) * a); out[o + 2] = R(out[o + 2] + (b - out[o + 2]) * a); }
    var elite = mode.indexOf('elite') >= 0, flash = mode.indexOf('flash') >= 0, back = mode.indexOf('back') >= 0 || elite, sun = mode.indexOf('sun') >= 0, fx = flip ? -1 : 1;
    for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
      if (!A(x, y)) continue; o = (y * 200 + x) * 4; out[o] = d[o]; out[o + 1] = d[o + 1]; out[o + 2] = d[o + 2]; out[o + 3] = 255;
      if (elite) mix(o, 70, 24, 130, 0.5); else if (back) mix(o, 34, 16, 44, 0.36);
      var lum = d[o] + d[o + 1] + d[o + 2];
      if (sun && lum > 90 && (!A(x + fx, y) || (!A(x + fx, y - 1) && !A(x, y - 1)))) mix(o, 255, 214, 140, 0.8);          // the hero: the low sun ahead of him lights his front edge
      if (back && lum > 60 && (!A(x - fx, y) || !A(x, y - 1))) mix(o, elite ? 224 : 255, elite ? 160 : 150, elite ? 255 : 80, 0.85);   // enemies: the sun is behind them
      if (flash) mix(o, 255, 240, 210, 0.35);
    }
    g.putImageData(new ImageData(out, 200, 150), 0, 0);
    SPR[key] = c; return c;
  }
  var LEN = {};
  var STARTS = {};
  function normTick(h, anim, tick) {   // map a tick to the FIRST tick of its frame, so every frame is baked once (not once per tick)
    var k = h.id + '|' + anim, n = LEN[k], st = STARTS[k];
    if (n === undefined) { n = LEN[k] = Math.max(1, P.len(h, anim) || 1); st = STARTS[k] = []; var acc = 0; try { window.RIG.anim(h.rc, anim).forEach(function (f) { for (var i = 0; i < f.hold; i++) st.push(acc); acc += f.hold; }); } catch (e) {} }
    tick = Math.max(0, tick | 0); tick = (anim === 'idle' || anim === 'walkin' || anim === 'tumble') ? tick % n : Math.min(tick, n - 1);
    return st && st.length > tick ? st[tick] : tick; }
  var BAKES = { frame: 0 };
  function cached(h, anim, tick, flip, mode, trail) { return SPR[h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (mode || '') + '|' + (trail || '')]; }
  function drawFig(c, h, x, y, anim, tick, flip, mode, alpha, trail) {
    // at most ONE new frame is baked per screen frame (a bake costs ~45 ms); until then the figure shows its nearest baked frame
    var tk = normTick(h, anim, tick), img = cached(h, anim, tk, flip, mode, trail);
    if (!img && BAKES.frame >= 1) img = cached(h, anim, 0, flip, mode, trail) || cached(h, 'idle', 0, flip, mode, trail);
    if (!img) { BAKES.frame++; img = spr(h, anim, tk, flip, mode, trail); }
    if (alpha !== undefined && alpha < 1) { c.globalAlpha = Math.max(0, alpha); c.drawImage(img, R(x) - 100, R(y) - 130); c.globalAlpha = 1; }
    else c.drawImage(img, R(x) - 100, R(y) - 130);
  }
  function shadow(c, x, y, w) { c.fillStyle = 'rgba(40,14,24,0.42)'; var hw = R(w / 2); c.fillRect(R(x) - hw + 2, R(y), hw * 2 - 4, 1); c.fillRect(R(x) - hw, R(y) + 1, hw * 2, 2); c.fillRect(R(x) - hw + 3, R(y) + 3, hw * 2 - 6, 1); }

  /* ============================================================ 3x5 pixel digits (damage numbers, world space) */
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', '!': '010010010000010' };
  function digits(c, str, x, y, s, col, shade) {
    var w = str.length * 4 * s - s; x = R(x - w / 2); y = R(y);
    for (var pass = 0; pass < 2; pass++) for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
      var X0 = x + i * 4 * s + q * s, Y0 = y + r * s;
      if (pass === 0) { c.fillStyle = '#1A0E1C'; c.fillRect(X0 - 1, Y0 - 1, s + 2, s + 2); } else { c.fillStyle = r >= 3 && shade ? shade : col; c.fillRect(X0, Y0, s, s); } } }
  }
  function num(x, y, v, o) { o = o || {};   // stack: a new number never sits on a young one
    var tries = 0; while (tries++ < 6 && S.nums.some(function (n) { return Math.abs(n.x - x) < 16 && Math.abs(n.y - y) < 10 && S.G - n.t0 < 400; })) y -= 11;
    S.nums.push({ t0: S.G, x: x, y: y, v: String(Math.round(v)), s: o.s || 2, col: o.col || '#FFF4D8', shade: o.shade || '#FFD23C', life: o.life || 650, up: o.up || 14, pre: o.pre || '' }); }

  /* ============================================================ BACKGROUND: golden hour on our deck (sea 1), moonlit (sea 2). Solid bands, no dither. */
  function paintBG(sea) {
    var c = mk(WW, WH), g = c.getContext('2d');
    var sky = sea === 1 ? ['#2A1838', '#3E1E44', '#5A2848', '#7E3448', '#A84A44', '#D06A3C', '#F0943C', '#FFC060'] : ['#0A0C22', '#10142E', '#161C3C', '#1E2850', '#283864', '#344A78', '#42608A', '#5A7AA0'];
    var y0 = 0, bandH = [40, 30, 24, 20, 18, 16, 14, 10];
    for (var i = 0; i < sky.length; i++) { g.fillStyle = sky[i]; g.fillRect(0, y0, WW, bandH[i]); y0 += bandH[i]; }
    g.fillStyle = sky[7]; g.fillRect(0, y0, WW, HZ - y0);
    if (sea === 1) { disc(g, CXF + 150, HZ - 6, 34, '#FFD88A'); disc(g, CXF + 150, HZ - 6, 26, '#FFF0B8'); }          // the low sun behind the enemies
    else { disc(g, CXF + 120, 70, 18, '#E8F0FF'); disc(g, CXF + 126, 66, 16, sky[2]); for (var s2 = 0; s2 < 40; s2++) { g.fillStyle = '#C8D8FF'; g.fillRect(R(rnd() * WW), R(rnd() * 120), 1, 1); } }
    // far island + an enemy ship on the horizon (right)
    g.fillStyle = sea === 1 ? '#5A2A44' : '#141C34'; g.fillRect(60, HZ - 6, 90, 6); g.fillRect(74, HZ - 11, 54, 5); g.fillRect(90, HZ - 15, 20, 4);
    var sx = CXF + 210; g.fillStyle = sea === 1 ? '#3A1A2E' : '#0C1022'; g.fillRect(sx - 40, HZ - 10, 80, 8); g.fillRect(sx - 34, HZ - 2, 68, 3); g.fillRect(sx - 2, HZ - 58, 3, 48); g.fillRect(sx - 22, HZ - 54, 20, 26); g.fillRect(sx + 3, HZ - 50, 18, 22);
    // sea bands
    var seaC = sea === 1 ? ['#C86A4A', '#9A4A48', '#7A3A48', '#5E2E44'] : ['#2A4A70', '#223C60', '#1A3050', '#142644'];
    for (i = 0; i < 4; i++) { g.fillStyle = seaC[i]; g.fillRect(0, HZ + i * 9, WW, 9); }
    // our rail (bulwark) and deck
    var wood = sea === 1 ? ['#5A3020', '#4A2618', '#6E3C24', '#3A1C12'] : ['#3A2A30', '#2E2026', '#463440', '#221820'];
    g.fillStyle = wood[0]; g.fillRect(0, RAILY, WW, DECKY - RAILY); g.fillStyle = wood[2]; g.fillRect(0, RAILY, WW, 3); g.fillStyle = wood[3]; g.fillRect(0, DECKY - 2, WW, 2);
    for (var x = 8; x < WW; x += 40) { g.fillStyle = wood[1]; g.fillRect(x, RAILY + 3, 5, DECKY - RAILY - 5); }
    var deckC = sea === 1 ? ['#8A5432', '#7C4A2C', '#8A5432', '#73442A', '#6A3E26', '#5E3622', '#52301E'] : ['#4E3E48', '#463840', '#4E3E48', '#40323A', '#3A2E36', '#342830', '#2E242A'];
    var yy = DECKY, hh = [8, 9, 10, 12, 14, 18, 63];
    for (i = 0; i < deckC.length; i++) { g.fillStyle = deckC[i]; g.fillRect(0, yy, WW, hh[i]); g.fillStyle = 'rgba(30,12,10,0.35)'; g.fillRect(0, yy, WW, 1); yy += hh[i]; }
    // a warm pool of light where the fight is (solid, two steps)
    g.fillStyle = sea === 1 ? 'rgba(255,190,110,0.14)' : 'rgba(150,190,255,0.10)'; g.beginPath(); g.ellipse(CXF, GY + 2, 200, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = sea === 1 ? 'rgba(255,210,140,0.12)' : 'rgba(170,210,255,0.08)'; g.beginPath(); g.ellipse(CXF, GY + 2, 130, 16, 0, 0, Math.PI * 2); g.fill();
    // mast + furled sail far left
    g.fillStyle = wood[3]; g.fillRect(CXF - 250, 0, 9, DECKY + 4); g.fillStyle = wood[2]; g.fillRect(CXF - 244, 0, 2, DECKY + 4);
    g.fillStyle = sea === 1 ? '#D8B890' : '#8A8C9A'; g.fillRect(CXF - 290, 30, 90, 10); g.fillStyle = sea === 1 ? '#B8946C' : '#6A6C7A'; g.fillRect(CXF - 290, 38, 90, 3);
    return c;
  }
  function lanternsDraw(c, t) {
    LANTERNS.forEach(function (x, i) {
      var lit = S.lanternsOut <= i; c.fillStyle = '#2A160F'; c.fillRect(x, RAILY - 14, 1, 6); c.fillStyle = '#3E2618'; c.fillRect(x - 3, RAILY - 8, 7, 9);
      c.fillStyle = lit ? (Math.floor(t / 130 + i) % 6 ? '#FFD86A' : '#FFF0B0') : '#3A3448'; c.fillRect(x - 2, RAILY - 7, 5, 7);
      if (lit) { c.fillStyle = 'rgba(255,200,100,0.18)'; c.fillRect(x - 6, RAILY - 11, 13, 13); }
    });
  }
  function seaGlints(c, t) { c.fillStyle = S.sea === 1 ? '#FFD8A0' : '#A8C8F0'; for (var i = 0; i < 14; i++) { var x = (i * 47 + Math.floor(t / 60) * (i % 3 + 1)) % WW, y = HZ + 3 + (i % 4) * 9; if ((Math.floor(t / 300) + i) % 3) c.fillRect(x, y, 4 + (i % 3) * 2, 1); } }

  /* ============================================================ FIGHTERS */
  function Fighter(o) { for (var k in o) this[k] = o[k]; this.act = null; this.flashT = -9999; this.kb = 0; this.kbT = -9999; this.seed = R(rnd() * 7); }
  function makeTeam() {
    ['sorrel', 'brakka', 'oro', 'cap'].forEach(function (id) {
      var d = KN.team[id], h = id === 'cap' ? HERO : P.crewmate(id);
      var f = new Fighter({ id: id, side: 'us', h: h, name: d.name, x: TEAMPOS[id][0], y: TEAMPOS[id][1], hx: TEAMPOS[id][0], hp: d.hp, max: d.hp, atk: d.atk, per: d.per, kind: d.kind, next: 300 + rnd() * 400, lv: 1, casts: 0 });
      if (id === 'cap') { f.next = 520; f.act = { kind: 'blade', t0: -220, tgt: null, hit: true }; }
      S.team.push(f);
    });
  }
  function cap() { return S.team.filter(function (f) { return f.id === 'cap'; })[0]; }
  function liveFoes() { return S.foes.filter(function (f) { return !f.dead && f.in; }); }
  function targets() { var l = liveFoes(); if (S.boss && S.boss.live && S.boss.in) l.push(S.boss); return l; }
  function frontFoe() { var l = targets(); l.sort(function (a, b) { return a.x - b.x; }); return l[0] || null; }
  function spawnWave() {
    var n = KN.waveCounts[(S.wave - 1) % KN.waveCounts.length], pool = SEAFOES[(S.sea - 1) % 2], scale = Math.pow(KN.foes.grow, S.wave - 1 - (S.sea - 1) * 2);
    var elite = S.wave % 5 === 4 && S.sea >= 1;
    for (var i = 0; i < n; i++) {
      var id = pool[(S.wave * 3 + i) % pool.length], isE = elite && i === 0;
      if (isE) id = S.sea === 1 ? 'm1_quarter' : 'm1_captain';
      var base = isE ? KN.foes.elite : FODDER[id] ? KN.foes.fodder : KN.foes.normal, hp = R(base * scale);
      var f = new Fighter({ id: id, side: 'foe', h: P.enemy(id), name: id, slot: i, x: WW + 30 + i * 30, y: FOEPOS[i][1], hx: FOEPOS[i][0], hp: hp, max: hp, atk: R(lerp(KN.foes.atk[0], KN.foes.atk[1], rnd()) * (isE ? 1.6 : 1) * Math.pow(1.06, S.wave - 1)), per: lerp(KN.foes.per[0], KN.foes.per[1], rnd()), kind: RANGED[id] ? 'shoot' : 'melee', elite: isE, in: false, runT: S.G + i * 140, next: S.G + 900 + i * 380 + rnd() * 500 });
      S.foes.push(f);
    }
    L('wave', S.wave);
  }
  function openScene() {   // the hook: the page opens INSIDE wave 1: captain mid-swing, an enemy already flying
    spawnWave();
    S.foes.forEach(function (f) { f.x = f.hx; f.in = true; f.runT = -9999; });
    var f0 = S.foes[0]; f0.hp = 100; f0.next = 1200;
    var fl = new Fighter({ id: 'm1_powder', side: 'foe', h: P.enemy('m1_powder'), x: CXF + 70, y: GY, hp: 0, max: 1, dead: true, deathT: -260, vx: 230, vy: -250, in: true, ghost: true });
    S.foes.push(fl);
    fx({ dur: 260, layer: 'front', draw: function (c, a) { star(c, CXF + 52, GY - 34, R(14 * (1 - a / 260)) + 2, '#FFF0A0'); } });
  }

  /* ============================================================ DAMAGE */
  function headY(f) { return f.boss ? GY - 150 : f.y - 64; }
  function damage(f, v, o) {
    o = o || {}; if (!f || (f.dead && !f.boss) || (f.boss && !f.live)) return false;
    var crit = o.crit, dmg = R(v);
    f.hp -= dmg; f.flashT = S.G; f.kb = o.kb === undefined ? 3 : o.kb; f.kbT = S.G;
    var hx = f.boss ? f.x - 10 : f.x, hy = f.boss ? GY - 90 : f.y - 34;
    if (!o.noNum) num(hx, (f.boss ? GY - 110 : f.y - 70) - (o.big ? 10 : 0), dmg, { s: o.big ? 4 : crit ? 3 : 2, col: crit ? '#FFE070' : o.col || '#FFF4D8', shade: crit ? '#FF8A2C' : o.shade || '#FFD23C', life: o.big ? 900 : 650 });
    if (!o.noSpark) fx({ dur: 120, layer: 'front', draw: function (c, a) { star(c, hx + (rnd() - 0.5) * 2, hy, R((crit ? 12 : 8) * (1 - a / 120)) + 1, crit ? '#FFE070' : '#FFF0C8'); } });
    L('hit', dmg);
    if (f.boss) { if (f.hp <= 0) { f.hp = 0; bossDie(o.finisher); } return true; }
    if (f.hp <= 0) { kill(f, o); return true; }
    return true;
  }
  function isFinish(f) { return f && !f.dead && (f.boss ? f.live && f.hp <= f.max * KN.bossFinishAt : f.hp <= f.max * KN.finishAt); }
  function kill(f, o) {
    f.hp = 0; f.dead = true; f.deathT = S.G; f.vx = (o.finisher ? 300 : 190) + rnd() * 80; f.vy = o.finisher ? -360 : -230 - rnd() * 60; S.kills++;
    L('kill', f.id);
    var n = o.finisher ? KN.coinFinisher * 3 : KN.coin; if (f.elite) n += 4;
    for (var i = 0; i < n; i++) dropCoin(f.x, f.y - 30, 1 + (o.finisher ? 1 : 0));
    if (o.finisher) {
      L('special', 'finisher'); hitStop(90); shake(4, 260);
      var fx0 = f.x, fy0 = f.y - 32;
      fx({ dur: 520, layer: 'front', draw: function (c, a) { var u = a / 520; ring(c, fx0, fy0, 6 + u * 40, 2, '#FFE070'); ring(c, fx0, fy0, 3 + u * 26, 1, '#FFFFFF'); if (a < 140) star(c, fx0, fy0, 22, '#FFFFFF'); } });
      S.lines.push({ t0: S.G, s: 'FINISH!', col: '#FFD23C', wx: f.x, wy: f.y - 112, size: 54 });
    } else hitStop(30);
    at(260, closeRanks);
    if (!liveFoes().length && !(S.boss && S.boss.live)) waveClear();
  }
  function closeRanks() {
    var l = liveFoes().sort(function (a, b) { return a.slot - b.slot; });
    l.forEach(function (f, i) { if (f.slot !== i) { f.slot = i; f.hx = FOEPOS[i][0]; f.y = FOEPOS[i][1]; f.moveT = S.G; f.fromX = f.x; } });
  }
  function hurtUs(f, v, o) {
    o = o || {}; v = R(v); f.hp -= v; f.flashT = S.G; f.kb = -3; f.kbT = S.G;
    num(f.x, f.y - 70, v, { col: '#FF7A6A', shade: '#C0242C', s: o.big ? 3 : 2 });
    if (f.id === 'cap') {
      L('hurt', v);
      if (f.hp <= f.max * KN.secondWindAt) {   // he cannot lose in this rough: SECOND WIND
        f.hp = f.max; L('special', 'second_wind'); tint('#FFFFFF', 0.25, 300);
        S.lines.push({ t0: S.G, s: 'SECOND WIND!', col: '#7CFF8A', wx: f.x, wy: f.y - 90, size: 50 });
        fx({ dur: 600, layer: 'front', draw: function (c, a) { var u = a / 600; ring(c, f.x, f.y - 30, 10 + u * 40, 2, '#7CFF8A'); } });
      }
    } else f.hp = Math.max(f.hp, R(f.max * 0.12));
  }
  function heal(f, v) { v = Math.min(R(v), f.max - f.hp); if (v <= 0) return; f.hp += v; num(f.x, f.y - 74, v, { col: '#7CFF8A', shade: '#2A9A3A', pre: '+' });
    fx({ dur: 600, layer: 'front', draw: function (c, a) { for (var i = 0; i < 4; i++) { var px = f.x - 10 + i * 7, py = f.y - 20 - i * 6 - a / 20; c.fillStyle = '#7CFF8A'; c.fillRect(R(px) - 1, R(py), 3, 1); c.fillRect(R(px), R(py) - 1, 1, 3); } } }); }

  /* ============================================================ COINS: pop, bounce, fly to the counter */
  function dropCoin(x, y, val) { S.coins3.push({ t0: S.G, x: x, y: y, vx: (rnd() - 0.3) * 90, vy: -120 - rnd() * 90, val: val, bounced: false }); }
  function updCoins(dt) {
    S.coins3 = S.coins3.filter(function (k) {
      var a = S.G - k.t0;
      if (a < 520) { k.vy += 900 * dt; k.x += k.vx * dt; k.y += k.vy * dt; if (k.y > GY + 4) { k.y = GY + 4; k.vy = -k.vy * 0.4; k.vx *= 0.6; } return true; }
      var p = w2s(k.x, k.y); S.fly.push({ t0: S.G, x0: p[0], y0: p[1], val: k.val, dur: 520 + rnd() * 120 }); return false;
    });
    S.fly = S.fly.filter(function (k) { if (S.G - k.t0 >= k.dur) { S.coins += k.val; S.coinBump = S.G; return false; } return true; });
  }
  function coinIcon(c, x, y, s) { disc(c, x, y, 3 * s, '#6A3A10'); disc(c, x, y, 3 * s - 1, '#E8B030'); disc(c, x - s, y - s, s, '#FFF4A0'); }

  /* ============================================================ BASIC ATTACKS (everybody, on its own clock) */
  function teamThink() {
    S.team.forEach(function (f) {
      if (f.act && S.G - f.act.t0 > 520) f.act = null;
      if (S.G < f.next || f.busy) return;
      var tg = f.kind === 'blade' || f.kind === 'quake' ? frontFoe() : pickFoe();
      if (!tg || S.phase !== 'fight') { f.next = S.G + 200; return; }
      f.next = S.G + f.per * (0.9 + rnd() * 0.2); attack(f, tg);
    });
  }
  function pickFoe() { var l = targets(); return l.length ? l[Math.floor(rnd() * l.length)] : null; }
  function basicDmg(f) { var c = rnd() < KN.crit; return { v: f.atk * (0.85 + rnd() * 0.3) * (c ? KN.critX : 1) * (1 + (f.lv - 1) * 0.06), crit: c }; }
  function attack(f, tg) {
    var d = basicDmg(f);
    if (f.kind === 'blade') {   // dash in, cut, hop home
      f.act = { kind: 'blade', t0: S.G, tgt: tg, alt: (f.alt = !f.alt), tx: tg.boss ? tg.x - 52 : tg.x - 26 };
      at(150, function () { damage(tg, d.v, { crit: d.crit }); var hx = f.act ? f.act.tx + 16 : tg.x - 10;
        fx({ dur: 120, layer: 'front', draw: function (c, a) { var u = a / 120; for (var i = 0; i < 9; i++) { var an = -1.2 + i * 0.3, r = 18; c.fillStyle = i % 2 ? '#FFF0C8' : '#FFFFFF'; c.globalAlpha = 1 - u; c.fillRect(R(hx + Math.cos(an) * r * 0.7), R(GY - 34 + Math.sin(an) * r), 2, 2); } c.globalAlpha = 1; } }); });
    } else if (f.kind === 'gun') {   // golden tracer across the lane (their beams)
      f.act = { kind: 'gun', t0: S.G };
      var x0 = f.x + 12, y0 = f.y - 33, x1 = tg.boss ? tg.x - 20 : tg.x - 6, y1 = tg.boss ? GY - 80 : tg.y - 32;
      fx({ dur: 130, layer: 'front', draw: function (c, a) { c.globalAlpha = 1 - a / 130; line(c, x0, y0, x1, y1 + 1, 3, '#C98A1C'); line(c, x0, y0, x1, y1, 1, '#FFF4A0'); c.globalAlpha = 1; if (a < 50) star(c, x0, y0, 4, '#FFE070'); } });
      at(60, function () { damage(tg, d.v, { crit: d.crit, kb: 2 }); });
    } else if (f.kind === 'quake') {   // hammer on the deck, a ripple runs to the front foe
      f.act = { kind: 'quake', t0: S.G };
      var sx = f.x + 14, ex = tg.boss ? tg.x - 30 : tg.x;
      fx({ dur: 420, layer: 'back', draw: function (c, a) { var u = seg(a, 120, 380); if (a < 120) return; var px = lerp(sx, ex, u); for (var i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#C89060' : '#8A5A34'; c.fillRect(R(px - i * 6), GY - 3 - (i === 0 ? 3 : 1), 4, 3 + (i === 0 ? 2 : 0)); } } });
      at(380, function () { damage(tg, d.v, { crit: d.crit, kb: 5 }); });
    } else if (f.kind === 'witch') {
      f.casts++; f.act = { kind: 'witch', t0: S.G };
      if (f.casts % KN.team.sorrel.healEvery === 0) { var low = S.team.slice().sort(function (a, b) { return a.hp / a.max - b.hp / b.max; })[0]; if (low.hp < low.max) { at(200, function () { heal(low, KN.team.sorrel.heal); }); return; } }
      var ox = f.x + 10, oy = f.y - 34, tx = tg.boss ? tg.x - 20 : tg.x, ty = tg.boss ? GY - 90 : tg.y - 34;
      fx({ dur: 320, layer: 'front', draw: function (c, a) { var u = a / 320, x = lerp(ox, tx, u), y = lerp(oy, ty, u) - Math.sin(u * Math.PI) * 24; disc(c, x, y, 3, '#2A9A3A'); disc(c, x, y, 2, '#7CFF8A'); c.fillStyle = '#C8FFD0'; c.fillRect(R(x), R(y) - 1, 1, 1); } });
      at(320, function () { damage(tg, d.v, { crit: d.crit, kb: 1 }); });
    }
  }
  function foeThink() {
    liveFoes().forEach(function (f) {
      if (S.phase !== 'fight') return;
      if (f.wind) { if (S.G >= f.wind.strike) { var tg = f.wind.tgt; f.wind = null; f.atkT = S.G; if (f.kind === 'shoot') { var x0 = f.x - 12, y0 = f.y - 33; fx({ dur: 120, layer: 'front', draw: function (c, a) { c.globalAlpha = 1 - a / 120; line(c, x0, y0, tg.x + 6, tg.y - 33, 2, '#FF5A4A'); c.globalAlpha = 1; } }); }
        hurtUs(tg, f.atk * (0.85 + rnd() * 0.3)); } return; }
      if (S.G < f.next) return;
      var team = S.team.filter(function (q) { return q.hp > 0; }), tg2 = rnd() < 0.65 ? cap() : team[Math.floor(rnd() * team.length)];
      f.wind = { t0: S.G, strike: S.G + KN.foes.wind, tgt: tg2 }; f.next = S.G + f.per;
    });
  }

  /* ============================================================ WAVES */
  function waveClear() {
    if (S.phase !== 'fight' || S.waveClearT) return;
    S.waveClearT = S.G;
    var bonus = R(lerp(KN.waveBonus[0], KN.waveBonus[1], rnd()));
    at(260, function () {   // their level-up lines, stacked in the lane
      var ups = S.team.slice().reverse(); var k = 0;
      ups.forEach(function (f, i) { if ((S.wave + i) % 2 === 0 || S.wave <= 2) { f.lv++; S.lines.push({ t0: S.G + k * 90, s: f.name + ' LEVEL ' + f.lv + '!', col: '#FFE070', row: k++ }); } });
      S.lines.push({ t0: S.G + k * 90, s: '+' + bonus + ' COINS!', col: '#FFFFFF', row: k });
      S.team.forEach(function (f) { f.hp = Math.min(f.max, f.hp + R(f.max * KN.regenPct)); });
      for (var i = 0; i < 4; i++) dropCoin(CXF + 60, GY - 40, R(bonus / 4));
      L('reward', 'wave' + S.wave);
    });
    at(KN.nextWaveMs, function () {
      S.waveClearT = null; S.foes = S.foes.filter(function (f) { return !f.dead || S.G - f.deathT < 1200; });
      S.wave++;
      if (S.wave % KN.bossEvery === 0) startBoss(); else spawnWave();
    });
  }
  function bossesToGo() { var w = S.wave % KN.bossEvery; return w === 0 ? 0 : KN.bossEvery - w; }

  /* ============================================================ THE BOSS: Baron Hourglass (swarm m2), driven by mapping our state onto his own timeline */
  function startBoss() {
    var hp = R(KN.boss.hp * Math.pow(KN.boss.grow, S.sea - 1));
    S.boss = { boss: true, live: true, in: false, x: BOSSX, y: GY, hp: hp, max: hp, t0: S.G, nextBig: S.G + 1800 + KN.boss.firstBig, nextPuff: S.G + 2600, tell: null, flashT: -9999, kb: 0, kbT: -9999, name: 'BARON HOURGLASS' };
    L('wave', S.wave); L('boss_in', 'BARON HOURGLASS');
    tint('#3A0A14', 0.25, 600);
    S.lines.push({ t0: S.G + 900, s: 'BARON HOURGLASS', col: '#FF6A5A', big: true, row: 0, size: 72, hold: 1300 });
    at(1800, function () { S.boss.in = true; S.boss.nextAdd = S.G; });
  }
  function bossT() {   // his own clock value for the current state
    var b = S.boss, a = S.G - b.t0;
    if (b.deadT) return 6500 + Math.min(1400, S.G - b.deadT);
    if (!b.in) return 200 + a / 1800 * 1700;
    if (b.tell) { var u = (S.G - b.tell.t0) / KN.boss.tell; if (u < 1) return 3500 + u * 399; var u2 = (S.G - b.tell.t0 - KN.boss.tell) / 260; if (u2 < 1) return 3900 + u2 * 260; }
    if (S.G - b.flashT < 40) return 2905;
    return 2000 + 200 * (1 + Math.sin(S.G / 700));
  }
  function bossThink() {
    var b = S.boss; if (!b || !b.live || !b.in || S.phase !== 'fight') return;
    if (b.tell) {
      if (!b.tell.hitDone && S.G >= b.tell.t0 + KN.boss.tell + 150) { b.tell.hitDone = true; sandWave(); }
      if (S.G >= b.tell.t0 + KN.boss.tell + 700) { b.tell = null; b.nextBig = S.G + KN.boss.bigEvery; }
      return;
    }
    if (S.G >= b.nextAdd && liveFoes().length < KN.boss.adds) { b.nextAdd = S.G + KN.boss.addEvery; spawnAdd(); }
    if (S.G >= b.nextBig) { b.tell = { t0: S.G }; L('special', 'boss_tell'); return; }
    if (S.G >= b.nextPuff) { b.nextPuff = S.G + KN.boss.puffEvery; var tg = rnd() < 0.6 ? cap() : S.team[Math.floor(rnd() * 4)], x0 = b.x - 40, y0 = GY - 100;
      fx({ dur: 360, layer: 'front', draw: function (c, a) { var u = a / 360, x = lerp(x0, tg.x, u), y = lerp(y0, tg.y - 34, u) - Math.sin(u * Math.PI) * 20; disc(c, x, y, 4, '#B88A48'); disc(c, x, y, 3, '#E8C078'); } });
      at(360, function () { hurtUs(tg, KN.boss.puffDmg * Math.pow(1.3, S.sea - 1)); }); }
  }
  function sandWave() {   // the ONE big telegraphed attack: a wall of sand sweeps our whole line
    shake(5, 420); tint('#C89048', 0.3, 500, 100); hitStop(80);
    var x0 = BOSSX - 50;
    fx({ dur: 700, layer: 'front', draw: function (c, a) { var u = a / 700, x = lerp(x0, CXF - 220, eio(u)), h = 74 - u * 20;
      c.fillStyle = '#8A5A28'; c.fillRect(R(x), R(GY + 6 - h), 70, R(h)); c.fillStyle = '#C89048'; c.fillRect(R(x + 6), R(GY + 6 - h + 6), 60, R(h - 6)); c.fillStyle = '#F0D090'; c.fillRect(R(x + 10), R(GY + 6 - h + 6), 52, 6);
      for (var i = 0; i < 10; i++) { c.fillStyle = '#F0D090'; c.fillRect(R(x + 70 + i * 6), R(GY - h + ((i * 13 + a / 10) % h)), 2, 2); } } });
    S.team.forEach(function (f, i) { at(200 + (3 - i) * 50, function () { var big = f.id === 'cap'; hurtUs(f, f.max * (big ? KN.boss.bigCap : KN.boss.bigCrew) * Math.pow(1.25, S.sea - 1), { big: big }); }); });
  }
  function spawnAdd() {   // the boss's minions (their boss waves have them too): fodder, so something still dies every few seconds
    var used = liveFoes().map(function (f) { return f.slot; }), slot = used.indexOf(0) < 0 ? 0 : 1, id = S.sea === 1 ? 'm1_powder' : 'm1_netter', hp = R(KN.foes.fodder * 1.4 * Math.pow(KN.foes.grow, S.wave - 1 - (S.sea - 1) * 2));
    var f = new Fighter({ id: id, side: 'foe', h: P.enemy(id), name: id, slot: slot, x: WW + 30, y: FOEPOS[slot][1], hx: FOEPOS[slot][0], hp: hp, max: hp, atk: KN.foes.atk[0], per: KN.foes.per[1], kind: 'melee', in: false, runT: S.G, next: S.G + 1400 });
    S.foes.push(f);
  }
  function bossDie(fin) {
    var b = S.boss; if (!b.live) return; b.live = false; b.deadT = S.G; L('boss_dead', b.name); if (fin) L('special', 'finisher');
    hitStop(160); shake(6, 500); tint('#FFF0C0', 0.35, 300);
    S.lines.push({ t0: S.G + 100, s: fin ? 'FINISH!' : 'BREAK!', col: '#FFE070', big: true, row: 0, size: 84, hold: 900 });
    S.phase = 'reward'; liveFoes().forEach(function (f) { kill(f, {}); }); at(1200, startReward);
  }

  /* ============================================================ REWARD MOMENT: an orb climbs one rarity a step and stops at the truth; the new skill flies onto a card */
  function startReward() {
    var rw = REWARDS[(S.sea - 1) % REWARDS.length];
    S.reward = { t0: S.G, rw: rw };
    for (var i = 0; i < 16; i++) dropCoin(BOSSX - 10, GY - 50, R(KN.bossCoins * Math.pow(1.5, S.sea - 1) / 16));
    at(2900, function () { var c = S.cards[rw.slot]; c.sk = rw.sk; c.charge = 1; c.fullT = S.G; c.newT = S.G; L('reward', SK[rw.sk].name); });
    at(3800, function () { S.reward = null; S.boss = null; S.sea++; S.seaBand = { t0: S.G }; L('special', 'sea' + S.sea); });
    at(4900, function () { S.phase = 'fight'; S.wave++; spawnWave(); });
  }

  /* ============================================================ CARD SKILLS: banner across the sky + the skill in the lane (rule 32: one big shape, a tint, a big number, the foe struck) */
  function fire(i, why) {
    var cd = S.cards[i]; if (!cd || cd.charge < 1 || S.phase !== 'fight' || !targets().length) return false;
    if (S.G - S.lastCard < KN.cardGap) return false;
    cd.charge = 0; cd.fullT = null; cd.firedT = S.G; S.lastCard = S.G; S.hand = false;
    var sk = SK[cd.sk]; S.banner = { t0: S.G, sk: sk };
    L('card', sk.name); L('special', 'banner');
    var c = cap(); c.busy = true; c.act = null;
    RUN[cd.sk](c);
    return true;
  }
  function hitAll(list, v, o) { var tot = 0; list.forEach(function (f) { if (isFinish(f)) { var hp = f.hp; damage(f, Math.max(v, f.hp), Object.assign({ finisher: true, big: true }, o)); tot += hp; } else { tot += Math.min(v, f.hp); damage(f, v, o); } }); return tot; }
  function bigNum(x, y, v, col) { if (v > 0) num(x, y, v, { s: 5, col: '#FFFFFF', shade: col, life: 1100, up: 8 }); }
  function capPose(c, list) { c.pose = list; c.poseT = S.G; }
  function done(c, ms) { at(ms, function () { c.busy = false; c.pose = null; c.px = null; c.next = S.G + 200; }); }
  var RUN = {
    smoke: function (c) {   // six shots build a smoke wall, the last one lights it
      capPose(c, [[0, 'attack'], [700, 'cast'], [1100, 'idle']]);
      var pts = []; for (var i = 0; i < 6; i++) pts.push([CXF + 30 + rnd() * 120, GY - 20 - rnd() * 50]);
      pts.forEach(function (p, i) { at(i * 110, function () { var x0 = c.x + 12, y0 = c.y - 33;
        fx({ dur: 110, layer: 'front', draw: function (cc, a) { cc.globalAlpha = 1 - a / 110; line(cc, x0, y0, p[0], p[1], 2, '#FFE070'); cc.globalAlpha = 1; } }); }); });
      fx({ dur: 1300, layer: 'front', draw: function (cc, a) {
        var lit = a >= 760, n = Math.min(6, Math.floor(a / 110) + 1), fade = seg(a, 1050, 1300);
        cc.globalAlpha = 1 - fade;
        for (var i = 0; i < n; i++) { var p = pts[i], r = 20 + i * 2 + (lit ? seg(a, 760, 900) * 10 : 0); disc(cc, p[0], p[1], r, lit ? '#C8401C' : '#4A3448'); disc(cc, p[0] - 3, p[1] - 4, r - 5, lit ? '#FF8A2C' : '#7A5A70'); disc(cc, p[0] - 6, p[1] - 8, r - 12, lit ? '#FFE070' : '#9A8090'); }
        if (lit && a < 900) { disc(cc, CXF + 90, GY - 45, 70 * seg(a, 760, 860), 'rgba(255,230,140,0.5)'); }
        cc.globalAlpha = 1; } });
      at(760, function () { tint('#FF8A2C', 0.25, 400); shake(3, 260); var tot = hitAll(targets(), 46, { kb: 6 }); bigNum(CXF + 90, GY - 120, tot, '#FF8A2C'); });
      done(c, 1100);
    },
    keel: function (c) {   // crouch, leap, slam the greatsword into the deck in front of them: the planks fly, the front two are thrown
      var l = targets().sort(function (a, b) { return a.x - b.x; }).slice(0, 2), fx0 = l.length ? l[0].x - (l[0].boss ? 60 : 30) : CXF + 10;
      capPose(c, [[0, 'crouch'], [200, 'jump'], [420, 'fall'], [540, 'downslash'], [760, 'land'], [960, 'jump'], [1180, 'idle']]);
      c.path = { t0: S.G, k: [[0, c.hx, 0], [200, c.hx, 0], [540, fx0, 56], [960, fx0, 0], [1180, c.hx, 26]] };
      fx({ dur: 1200, layer: 'front', draw: function (cc, a) {
        if (a < 600) return; var u = seg(a, 600, 1150), x = fx0 + 20;
        cc.globalAlpha = 1 - seg(a, 950, 1200);
        for (var k = 0; k < 2; k++) { var r = 30 + u * 90 - k * 18; if (r > 0) ring(cc, x, GY, r, 3, k ? '#FFF0A0' : '#5FA8FF', 0.3); }
        if (a < 780) { cc.fillStyle = 'rgba(200,230,255,0.85)'; var h = 150 * (1 - seg(a, 600, 780)); cc.fillRect(R(x - 7), R(GY - h), 14, R(h)); cc.fillStyle = '#FFFFFF'; cc.fillRect(R(x - 2), R(GY - h), 4, R(h)); }
        for (var i = 0; i < 6; i++) { var px = x - 30 + i * 13 + u * (i - 2.5) * 30, py = GY - 4 - Math.sin(u * Math.PI) * (40 + i * 9); cc.fillStyle = i % 2 ? '#8A5432' : '#6E3C24'; cc.fillRect(R(px), R(py), 12, 3); }
        cc.fillStyle = '#2A1408'; for (i = 0; i < 5; i++) line(cc, x, GY + 2, x + (i - 2) * 40, GY + 6 + (i % 2) * 6, 1, '#2A1408');
        cc.globalAlpha = 1; } });
      at(600, function () { tint('#BFE0FF', 0.28, 300); shake(5, 360); hitStop(70); var tot = hitAll(l, 115, { kb: 10 }); bigNum(fx0 + 30, GY - 130, tot, '#5FA8FF'); });
      done(c, 1180);
    },
    moon: function (c) {   // stab the moon in a deck puddle: a crescent rises through him into the sky moon, which cracks
      var l = targets(), tg = l.sort(function (a, b) { return (isFinish(b) ? 1 : 0) - (isFinish(a) ? 1 : 0) || a.hp - b.hp; })[0]; if (!tg) return;
      var tx = tg.boss ? tg.x - 10 : tg.x;
      capPose(c, [[0, 'palm'], [900, 'idle']]);
      tint('#0A1A40', 0.45, 1300, 900);
      fx({ dur: 1300, layer: 'back', draw: function (cc, a) { var u = eo(seg(a, 0, 300)), my = lerp(70, 100, 1 - u); cc.globalAlpha = 1 - seg(a, 1050, 1300);
        disc(cc, tx, my, 44, '#9AB8E0'); disc(cc, tx, my, 40, '#E8F4FF'); disc(cc, tx - 10, my - 8, 10, '#C8DCF0'); disc(cc, tx + 14, my + 10, 7, '#C8DCF0');
        if (a > 800) { line(cc, tx - 30, my - 20, tx + 4, my + 6, 2, '#2A3A60'); line(cc, tx + 4, my + 6, tx + 28, my - 4, 2, '#2A3A60'); line(cc, tx + 4, my + 6, tx - 2, my + 40, 2, '#2A3A60'); }
        disc(cc, tx, GY + 4, 24, '#2A4A7A', 0.2); disc(cc, tx, GY + 4, 18, '#BFE4FF', 0.15); cc.globalAlpha = 1; } });
      fx({ dur: 1300, layer: 'front', draw: function (cc, a) { if (a < 500 || a > 1000) return; var u = seg(a, 500, 800), top = lerp(GY, 90, eo(u));
        cc.globalAlpha = 1 - seg(a, 850, 1000);
        for (var y = R(top); y < GY; y++) { var k = (y - top) / (GY - top + 1), w = R(10 * Math.sin(Math.PI * clamp(k, 0, 1)) + 3), off = R(Math.sin(k * 3) * 10); cc.fillStyle = '#BFE4FF'; cc.fillRect(tx + off - w, y, w * 2, 1); cc.fillStyle = '#FFFFFF'; cc.fillRect(tx + off - 1, y, 3, 1); }
        cc.globalAlpha = 1; } });
      at(560, function () { shake(4, 300); hitStop(60); var tot = hitAll([tg], 170, { kb: 4 }); tot += hitAll(targets().filter(function (f) { return f !== tg; }), 36, { kb: 2 }); bigNum(tx, GY - 150, tot, '#5FA8FF'); });
      done(c, 950);
    },
    sky: function (c) {   // powder uppercut, rockets, three shells over their line, sparks rain on all
      capPose(c, [[0, 'flurry_a'], [300, 'victory'], [1400, 'idle']]);
      var shells = [[CXF + 50, 80, '#FF5AA8'], [CXF + 110, 60, '#FFD23C'], [CXF + 80, 104, '#5FD4FF']];
      fx({ dur: 1600, layer: 'front', draw: function (cc, a) {
        shells.forEach(function (s, i) { var t0 = 400 + i * 180, b = a - t0;
          if (b < 0 && b > -300) { var u = 1 + b / 300; cc.fillStyle = '#FFF0C0'; cc.fillRect(R(s[0]), R(lerp(GY - 30, s[1], u)), 2, 6); }
          if (b >= 0 && b < 900) { var r = 10 + eo(b / 400) * 52, f = 1 - seg(b, 500, 900); cc.globalAlpha = f;
            for (var k = 0; k < 16; k++) { var an = k / 16 * Math.PI * 2, x = s[0] + Math.cos(an) * r, y = s[1] + Math.sin(an) * r + b * b / 30000 * 20; line(cc, s[0] + Math.cos(an) * r * 0.6, s[1] + Math.sin(an) * r * 0.6 + b * b / 30000 * 20, x, y, 2, s[2]); cc.fillStyle = '#FFFFFF'; cc.fillRect(R(x), R(y), 2, 2); }
            if (b < 90) disc(cc, s[0], s[1], 16, '#FFFFFF'); cc.globalAlpha = 1; } });
        if (a > 1000 && a < 1500) { for (var i = 0; i < 24; i++) { var x = CXF + 20 + (i * 37) % 150, y = 90 + ((a - 1000) * (0.3 + (i % 5) * 0.08) + i * 11) % 180; if (y < GY) { cc.fillStyle = i % 2 ? '#FFD23C' : '#FF5AA8'; cc.fillRect(R(x), R(y), 2, 3); } } } } });
      at(120, function () { var f = frontFoe(); if (f) damage(f, 20, { kb: 6 }); });
      at(400, function () { tint('#FF5AA8', 0.22, 900, 300); shake(3, 900); });
      at(1000, function () { hitStop(80); var tot = hitAll(targets(), 120, { kb: 6 }); bigNum(CXF + 80, GY - 140, tot, '#FF5AA8'); });
      done(c, 1300);
    },
    snuff: function (c) {   // the lanterns go out one by one, one hair line crosses the black, lights on: he is behind them; they open
      capPose(c, [[0, 'crouch'], [450, 'dash'], [560, 'idle'], [800, 'victory'], [1300, 'idle']]);
      var l = targets(), far = l.reduce(function (m, f) { return Math.max(m, f.x); }, CXF + 60);
      at(100, function () { S.lanternsOut = 1; }); at(200, function () { S.lanternsOut = 2; }); at(300, function () { S.lanternsOut = 3; });
      S.darkT = { t0: S.G, a: 0.78, d: 760 };
      at(450, function () { c.px = far + 34; });
      fx({ dur: 1300, layer: 'top', draw: function (cc, a) { if (a < 440 || a > 1100) return; var u = seg(a, 440, 520), y = GY - 32; cc.fillStyle = '#FFF4C0'; cc.fillRect(R(c.hx), y, R((far + 40 - c.hx) * u), 1); if (a > 780) { var o = seg(a, 780, 1100); cc.globalAlpha = 1 - o; cc.fillStyle = '#FFD23C'; cc.fillRect(R(c.hx), y - R(o * 6), R(far + 40 - c.hx), 2 + R(o * 12)); cc.globalAlpha = 1; } } });
      at(760, function () { S.lanternsOut = 0; tint('#FFD23C', 0.22, 300); shake(4, 300); hitStop(80); var tot = hitAll(targets(), 125, { kb: 8 }); bigNum(CXF + 80, GY - 130, tot, '#FFD23C'); });
      at(1200, function () { c.px = null; });
      done(c, 1250);
    },
    storm: function (c) {   // four bolts walk toward them, the last one inverts the frame
      capPose(c, [[0, 'cast'], [1100, 'idle']]);
      tint('#1A1040', 0.4, 1100, 700);
      var xs = [CXF + 20, CXF + 60, CXF + 100, CXF + 130];
      xs.forEach(function (x, i) { var t0 = 200 + i * 150; fx({ dur: t0 + 240, layer: 'front', draw: function (cc, a) { var b = a - t0; if (b < 0 || b > 240) return; var y = 20, px = x; cc.globalAlpha = 1 - b / 240; for (var k = 0; k < 10; k++) { var nx = x + (((k * 7 + i * 3) % 5) - 2) * 6, ny = y + (GY - 20) / 10; line(cc, px, y, nx, ny, i === 3 ? 4 : 3, '#B89CFF'); line(cc, px, y, nx, ny, 1, '#FFFFFF'); px = nx; y = ny; } cc.globalAlpha = 1; } });
        at(t0, function () { shake(2 + i, 160); if (i === 3) tint('#FFFFFF', 0.4, 80); }); });
      at(650, function () { hitStop(70); var tot = hitAll(targets(), 125, { kb: 6 }); bigNum(CXF + 80, GY - 130, tot, '#B89CFF'); });
      done(c, 1100);
    }
  };

  /* ============================================================ CARDS (state) */
  function cardsThink(dt) {
    S.cards.forEach(function (cd, i) {
      if (S.phase === 'fight' && cd.charge < 1) { cd.charge = Math.min(1, cd.charge + dt * 1000 / cd.ms); if (cd.charge >= 1) { cd.fullT = S.G; if (S.firstFull === null) S.firstFull = S.G; } }
    });
    if (!S.auto) return;
    var ready = S.cards.filter(function (cd) { return cd.charge >= 1 && S.G - cd.fullT >= KN.autoDelay; }).sort(function (a, b) { return a.fullT - b.fullT; });
    if (ready.length) fire(S.cards.indexOf(ready[0]), 'auto');
  }

  /* ============================================================ CAMERA */
  var CAM = { z: 3, x0: 0, y0: 0, sw: 0, sh: 0 };
  function camera() {
    var z = KN.zooms[KN.zoomI]; if (S.boss) z = Math.min(z, 3); CAM.z = z; /* the boss (2.6x a man) never leaves the frame: size 3 shows him at size 2's camera */ CAM.sw = Math.ceil(1280 / z); CAM.sh = Math.ceil(720 / z);
    CAM.x0 = R(CXF - CAM.sw / 2); CAM.y0 = clamp(R(GY + 8 - 0.78 * CAM.sh), 0, WH - CAM.sh);
  }
  function w2s(x, y) { return [(x - CAM.x0) * CAM.z, (y - CAM.y0) * CAM.z]; }

  /* ============================================================ UPDATE */
  function update(dtReal) {
    var stop = performance.now() < S.stopUntil; if (stop) return;
    var dt = dtReal * S.speed; S.G += dt * 1000;
    S.tev.sort(function (a, b) { return a.g - b.g; });
    while (S.tev.length && S.tev[0].g <= S.G) { var e = S.tev.shift(); try { e.fn(); } catch (err) { S.errors.push(String(err && err.stack || err)); } }
    S.foes.forEach(function (f) { if (!f.in && S.G >= f.runT) { var u = seg(S.G, f.runT, f.runT + 520); f.x = lerp(WW * 0.5 + CXF * 0 + 360, f.hx, eo(u)); if (u >= 1) { f.in = true; f.x = f.hx; } }
      if (f.in && !f.dead && f.moveT) { var u2 = seg(S.G, f.moveT, f.moveT + 300); f.x = lerp(f.fromX, f.hx, eio(u2)); if (u2 >= 1) f.moveT = null; }
      if (f.dead) { var a = (S.G - f.deathT) / 1000; f.dx = f.vx * a; f.dy = f.vy * a + 0.5 * 900 * a * a; } });
    S.foes = S.foes.filter(function (f) { return !f.dead || S.G - f.deathT < 1400; });
    if (S.phase === 'fight') { teamThink(); foeThink(); bossThink(); }
    cardsThink(dt);
    updCoins(dt);
    S.fx = S.fx.filter(function (o) { return S.G - o.t0 < o.dur; });
    S.nums = S.nums.filter(function (n) { return S.G - n.t0 < n.life; });
    S.lines = S.lines.filter(function (l) { return S.G - l.t0 < (l.hold || 1300) + 300; });
    S.tint = S.tint.filter(function (t) { return S.G - t.t0 < t.d + t.hold; });
    S.shakes = S.shakes.filter(function (s) { return S.G - s.t0 < s.d; });
    if (S.coinShow < S.coins) S.coinShow = Math.min(S.coins, S.coinShow + Math.max(1, (S.coins - S.coinShow) * 0.15));
  }

  /* ============================================================ DRAW: world */
  function capState(f) {
    var x = f.px != null ? f.px : f.hx, y = f.y, anim = 'idle', tick = Math.floor(S.G / 100) + f.seed, a;
    if (f.pose) { var e = S.G - f.poseT, cur = f.pose[0]; f.pose.forEach(function (p) { if (e >= p[0]) cur = p; }); anim = cur[1]; tick = Math.floor((e - cur[0]) / 100); }
    if (f.path && S.G - f.path.t0 < f.path.k[f.path.k.length - 1][0]) { var e2 = S.G - f.path.t0, k = f.path.k, i = 0; while (i + 1 < k.length && k[i + 1][0] <= e2) i++; var p0 = k[i], p1 = k[Math.min(i + 1, k.length - 1)], u = p1[0] > p0[0] ? (e2 - p0[0]) / (p1[0] - p0[0]) : 1; x = lerp(p0[1], p1[1], eio(u)); y = f.y - Math.sin(Math.PI * u) * p1[2]; }
    else if (f.path) f.path = null;
    if (!f.busy && f.act) {
      a = S.G - f.act.t0;
      if (f.act.kind === 'blade') { var tx = f.act.tx != null ? f.act.tx : f.hx + 40;
        if (a < 110) { x = lerp(f.hx, tx, eo(a / 110)); anim = 'dash'; tick = 0; } else if (a < 330) { x = tx; anim = f.act.alt ? 'flurry_b' : 'flurry_a'; tick = Math.floor((a - 110) / 100); } else if (a < 470) { x = lerp(tx, f.hx, eio((a - 330) / 140)); anim = 'idle'; } }
      else if (a < 300) { anim = f.kind === 'witch' ? 'cast' : 'attack'; tick = Math.floor(a / 60); }
    }
    if (S.G - f.kbT < 200) x += f.kb * (1 - (S.G - f.kbT) / 200);
    return { x: x, y: y, anim: anim, tick: tick };
  }
  function foeState(f) {
    var x = f.x, y = f.y, anim = 'idle', tick = Math.floor(S.G / 100) + f.seed, white = 0;
    if (!f.in) { anim = 'walkin'; tick = Math.floor(S.G / 90); }
    if (f.wind) { var u = (S.G - f.wind.t0) / KN.foes.wind; anim = 'windup'; tick = 0; x += u * 3; }
    else if (S.G - (f.atkT || -9999) < 260) { var a = S.G - f.atkT; anim = 'attack'; tick = 4 + Math.floor(a / 60); x -= f.kind === 'melee' ? Math.sin(Math.PI * a / 260) * 16 : 0; }
    if (S.G - f.kbT < 200) x += f.kb * (1 - (S.G - f.kbT) / 200);
    if (f.dead) { x += f.dx; y += f.dy; anim = 'hurt_air'; tick = 1; }
    return { x: x, y: y, anim: anim, tick: tick };
  }
  function drawWorld(t) {
    var c = W; c.drawImage(BG[(S.sea - 1) % 2], 0, 0); seaGlints(c, t); lanternsDraw(c, t);
    S.fx.forEach(function (o) { if (o.layer === 'back') o.draw(c, S.G - o.t0); });
    // boss danger band (the tell)
    var b = S.boss;
    if (b && b.tell && S.G - b.tell.t0 < KN.boss.tell + 150) { var p = seg(S.G, b.tell.t0, b.tell.t0 + KN.boss.tell); c.fillStyle = 'rgba(200,20,30,' + (0.2 + 0.25 * p) + ')'; c.fillRect(CXF - 150, GY - 6, 136, 14); c.fillStyle = Math.floor(S.G / 90) % 2 ? '#FF4040' : '#FFB0A0'; c.fillRect(CXF - 150, GY - 6, 136, 1); c.fillRect(CXF - 150, GY + 7, 136, 1); }
    // figures by depth
    var list = [];
    S.team.forEach(function (f) { var s = capState(f); list.push({ y: f.y, d: function () { shadow(c, s.x, f.y, 22); drawFig(c, f.h, s.x, s.y, s.anim, s.tick, false, (f.id === 'cap' ? 'sun' : '')); }, f: f, s: s }); });
    S.foes.forEach(function (f) { var s = foeState(f); var al = f.dead ? 1 - seg(S.G, f.deathT + 350, f.deathT + 900) : 1;
      list.push({ y: f.y, d: function () { if (!f.dead) shadow(c, s.x, f.y, 22);
        if (f.dead) { c.fillStyle = 'rgba(255,240,200,' + (0.5 * al) + ')'; for (var k = 1; k < 4; k++) c.fillRect(R(s.x - f.vx * 0.03 * k) - 6, R(s.y - 34 - f.vy * 0.03 * k + k * 3), 10 - k * 2, 1); }
        drawFig(c, f.h, s.x, s.y, s.anim, s.tick, true, (f.elite ? 'elite' : 'back'), al, '#FF6A4A'); }, f: f, s: s }); });
    if (b) list.push({ y: GY, d: function () { var B = M2B; c.save(); c.translate(R(b.x - 244 + (S.G - b.kbT < 160 ? 2 : 0)), GY - 160); try { B.deck(c, bossT()); } catch (e) { S.errors.push('boss ' + e); } c.restore(); } });
    list.sort(function (a, b2) { return a.y - b2.y; }).forEach(function (q) { q.d(); });
    // HP bars over heads (theirs: one over every fighter)
    list.forEach(function (q) { var f = q.f; if (!f || f.dead || f.ghost) return; if (f.side === 'foe' && !f.in) return; var x = R(q.s.x) - 12, y = R(f.y - 66), w = 24, pc = clamp(f.hp / f.max, 0, 1);
      var fin = f.side === 'foe' && isFinish(f), blink = fin && Math.floor(S.G / 120) % 2;
      c.fillStyle = '#1A0E1C'; c.fillRect(x - 1, y - 1, w + 2, 5); c.fillStyle = '#3A2030'; c.fillRect(x, y, w, 3);
      c.fillStyle = f.side === 'us' ? '#5ADC5A' : blink ? '#FFFFFF' : f.elite ? '#C07CFF' : '#E8402C'; c.fillRect(x, y, Math.max(1, R(w * pc)), 3);
      if (f.side === 'us') { c.fillStyle = '#B8FFB0'; c.fillRect(x, y, Math.max(1, R(w * pc)), 1); }
      if (f.wind) { c.fillStyle = Math.floor(S.G / 70) % 2 ? '#FF3A3A' : '#FFE070'; c.fillRect(R(q.s.x) - 1, y - 9, 3, 5); c.fillRect(R(q.s.x) - 1, y - 3, 3, 1); } });
    S.fx.forEach(function (o) { if (o.layer === 'front') o.draw(c, S.G - o.t0); });
    // coins in the world
    S.coins3.forEach(function (k) { var f = Math.floor((S.G - k.t0) / 90) % 4, w = [3, 2, 1, 2][f]; c.fillStyle = '#6A3A10'; c.fillRect(R(k.x) - w - 1, R(k.y) - 3, 2 * w + 3, 6); c.fillStyle = '#E8B030'; c.fillRect(R(k.x) - w, R(k.y) - 2, 2 * w + 1, 4); c.fillStyle = '#FFF4A0'; c.fillRect(R(k.x) - w, R(k.y) - 2, 1, 2); });
    // reward orb (world)
    if (S.reward) drawRewardWorld(c);
    // tints and darkness
    S.tint.forEach(function (t) { var a = S.G - t.t0, k = a < 60 ? a / 60 : a < 60 + t.hold ? 1 : 1 - (a - 60 - t.hold) / (t.d - 60); c.globalAlpha = clamp(k, 0, 1) * t.a; c.fillStyle = t.col; c.fillRect(0, 0, WW, WH); c.globalAlpha = 1; });
    if (S.darkT) { var a2 = S.G - S.darkT.t0; if (a2 < S.darkT.d) { c.globalAlpha = S.darkT.a * seg(a2, 0, 300) * (1 - seg(a2, S.darkT.d - 40, S.darkT.d)); c.fillStyle = '#06040C'; c.fillRect(0, 0, WW, WH); c.globalAlpha = 1; lanternsDraw(c, t); } else S.darkT = null; }
    S.fx.forEach(function (o) { if (o.layer === 'top') o.draw(c, S.G - o.t0); });
    // numbers last (above tints)
    S.nums.forEach(function (n) { var a = S.G - n.t0, pop = a < 90 ? 1 + 0.5 * Math.sin(a / 90 * Math.PI) : 1, s = Math.max(1, R(n.s * pop)); digits(c, n.pre + n.v, n.x, n.y - Math.min(a, 300) / 300 * n.up - 5 * s, s, n.col, n.shade); });
  }
  function drawRewardWorld(c) {
    var r = S.reward, a = S.G - r.t0, x = BOSSX - 10, y = lerp(GY - 40, 120, eo(seg(a, 0, 600)));
    if (a > 2700) return;
    var step = a < 700 ? 0 : a < 1400 ? 1 : 2, cols = [['#2A6FB0', '#5FB4FF'], ['#5A2A9A', '#B06CFF'], ['#C98A1C', '#FFD23C']][step];
    if (step === 2) { c.globalAlpha = 0.5; for (var i = 0; i < 12; i++) { var an = i / 12 * Math.PI * 2 + a / 900; line(c, x, y, x + Math.cos(an) * 90, y + Math.sin(an) * 90, 3, '#FFE070'); } c.globalAlpha = 1; }
    [700, 1400].forEach(function (t0) { var b = a - t0; if (b >= 0 && b < 400) ring(c, x, y, 10 + b / 400 * 40, 2, '#FFFFFF'); });
    var sz = 10 + Math.sin(a / 80) * (step + 1) * 0.6;
    if (a < 2100) { disc(c, x, y, sz + 2, '#1A0E1C'); disc(c, x, y, sz, cols[0]); disc(c, x - 2, y - 2, sz - 3, cols[1]); c.fillStyle = '#FFFFFF'; c.fillRect(R(x - 4), R(y - 5), 3, 2); }
  }

  /* ============================================================ DRAW: screen HUD */
  function txt(c, s, x, y, size, col, align, stroke) {
    c.font = size + "px 'Jersey 25', monospace"; c.textAlign = align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (stroke !== false) { c.lineWidth = Math.max(6, size / 6); c.strokeStyle = stroke || '#140C1C'; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y);
  }
  function plateBox(c, x, y, w, h, fill, rim) { c.fillStyle = '#140C1C'; c.fillRect(x - 4, y - 4, w + 8, h + 8); c.fillStyle = rim || '#C98A1C'; c.fillRect(x - 2, y - 2, w + 4, h + 4); c.fillStyle = fill || '#1E1A40'; c.fillRect(x, y, w, h); }
  var BTN = { auto: [880, 16, 130, 70], speed: [1022, 16, 80, 70], size: [16, 16, 120, 70] };
  function cardRect(i) { var w = 164, h = 124, gap = 14, x0 = (1280 - (4 * w + 3 * gap)) / 2; return [x0 + i * (w + gap), 584, w, h]; }
  var ICON = {
    sword: ['.......11', '......1W1', '.....1W1.', '....1W1..', '...1W1...', '1.1W1....', '.1Y1.....', '.YY1.....', 'Y..1.....'],
    fan: ['..YYYYY..', '.Y1Y1Y1Y.', 'Y1.1.1.1Y', '..1.1.1..', '...111...', '....1....', '....W....', '...WWW...', '.........'],
    moon: ['...WWW...', '..WW.....', '.WW......', '.WW......', '.WW......', '.WW......', '..WW.....', '...WWW...', '.........'],
    star: ['....Y....', '....Y....', '..Y.Y.Y..', '...YYY...', 'YYYYWYYYY', '...YYY...', '..Y.Y.Y..', '....Y....', '....Y....'],
    lantern: ['...111...', '...1.1...', '..11111..', '..1YYY1..', '..1YWY1..', '..1YYY1..', '..11111..', '...111...', '.........'],
    bolt: ['....YY...', '...YY....', '..YY.....', '.YYYYY...', '...YY....', '..YY.....', '.YY......', 'Y........', '.........']
  };
  function drawIcon(c, name, x, y, s, col) { var m = ICON[name]; m.forEach(function (row, r) { for (var q = 0; q < row.length; q++) { var ch = row[q]; if (ch === '.') continue; c.fillStyle = ch === 'W' ? '#FFFFFF' : ch === 'Y' ? col : '#FFE7A8'; c.fillRect(x + q * s, y + r * s, s, s); } }); }
  function drawHUD(c, t) {
    // the plate: SEA n  WAVE n / BOSS IN n
    plateBox(c, 440, 14, 400, 78);
    txt(c, 'SEA ' + S.sea + '   WAVE ' + S.wave, 640, 38, 42, '#FFE070');
    var bw = S.wave % KN.bossEvery === 0;
    if (S.phase === 'reward') txt(c, 'BOSS DOWN!', 640, 74, 30, '#7CFF8A');
    else if (bw) txt(c, 'BOSS WAVE!', 640, 74, 30, Math.floor(t / 300) % 2 ? '#FF5A4A' : '#FFB0A0');
    else { txt(c, 'BOSS IN ' + bossesToGo(), 626, 74, 30, '#FF7A6A'); var B = M2B; if (B && B._pt) { c.imageSmoothingEnabled = false; c.drawImage(B._pt, 692, 60, 28, 28); } }
    // boss bar under the plate
    if (S.boss && S.boss.in) { var b = S.boss, pc = clamp(b.hp / b.max, 0, 1); plateBox(c, 400, 104, 480, 40, '#2A0A14', '#7A1622'); txt(c, 'BARON HOURGLASS', 640, 116, 24, '#FFD0C0'); c.fillStyle = '#3A1020'; c.fillRect(408, 128, 464, 10); c.fillStyle = isFinish(b) && Math.floor(t / 120) % 2 ? '#FFFFFF' : '#E8402C'; c.fillRect(408, 128, R(464 * pc), 10); c.fillStyle = '#FF9A80'; c.fillRect(408, 128, R(464 * pc), 2); }
    // coins
    plateBox(c, 1114, 16, 150, 70); var bump = S.G - S.coinBump < 120 ? 1.15 : 1; coinIcon(c, 1144, 51, 5); txt(c, String(Math.floor(S.coinShow)), 1210, 51, R(40 * bump), '#FFE070');
    // buttons
    var A = BTN.auto; plateBox(c, A[0], A[1], A[2], A[3], S.auto ? '#2A8A3A' : '#C86A1C', '#140C1C'); txt(c, S.auto ? 'AUTO' : 'MANUAL', A[0] + A[2] / 2, A[1] + A[3] / 2, S.auto ? 38 : 32, '#FFFFFF');
    var Sp = BTN.speed; plateBox(c, Sp[0], Sp[1], Sp[2], Sp[3], '#2A5AA8', '#140C1C'); txt(c, S.speed + 'x', Sp[0] + Sp[2] / 2, Sp[1] + Sp[3] / 2, 38, '#FFFFFF');
    var Z = BTN.size; plateBox(c, Z[0], Z[1], Z[2], Z[3], '#3A2A5A', '#140C1C'); txt(c, 'SIZE ' + (KN.zoomI + 1), Z[0] + Z[2] / 2, Z[1] + Z[3] / 2, 32, '#FFFFFF');
    // captain's big HP bar beside the cards
    var cp = cap(), hp = clamp(cp.hp / cp.max, 0, 1); plateBox(c, 40, 640, 210, 34, '#140C1C', '#1A4A1A');
    if (BUST) c.drawImage(BUST, 28, 594, 56, 56);
    c.fillStyle = '#2A1A20'; c.fillRect(44, 646, 202, 22); c.fillStyle = hp < 0.3 ? '#E8402C' : '#5ADC5A'; c.fillRect(44, 646, R(202 * hp), 22); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(44, 646, R(202 * hp), 5);
    txt(c, Math.max(0, R(cp.hp)) + '', 150, 657, 26, '#FFFFFF');
    // cards
    S.cards.forEach(function (cd, i) {
      var r = cardRect(i), sk = SK[cd.sk], full = cd.charge >= 1, wig = S.G - (cd.denyT || -9999) < 250 ? R(Math.sin((S.G - cd.denyT) / 25) * 5) : 0, flash = S.G - (cd.firedT || -9999) < 200;
      var x = r[0] + wig, y = r[1] - (full ? 6 : 0);
      plateBox(c, x, y, r[2], r[3], flash ? '#FFFFFF' : '#1A2340', full ? (Math.floor(t / 200) % 2 ? '#FFE070' : '#FFFFFF') : '#C98A1C');
      c.fillStyle = sk.dark; c.fillRect(x + 6, y + 6, r[2] - 12, 70);
      drawIcon(c, sk.icon, x + r[2] / 2 - 27, y + 9, 6, sk.col);
      txt(c, cd.slot, x + r[2] / 2, y + 90, 28, '#FFFFFF');
      c.fillStyle = '#0A0E20'; c.fillRect(x + 8, y + 106, r[2] - 16, 12); c.fillStyle = full ? '#FFE070' : '#5FB4FF'; c.fillRect(x + 8, y + 106, R((r[2] - 16) * cd.charge), 12);
      if (full && (!S.auto || S.hand)) txt(c, 'TAP', x + r[2] / 2, y + 42, 50, '#FFE070');
      if (cd.newT && S.G - cd.newT < 6000) { plateBox(c, x + r[2] - 62, y - 18, 64, 30, '#E8402C', '#140C1C'); txt(c, 'NEW', x + r[2] - 30, y - 3, 26, '#FFFFFF'); }
    });
    // the hand on the first full card (first time only)
    if (S.hand && S.firstFull !== null) { var cr = cardRect(1), hy = cr[1] - 70 + Math.sin(t / 120) * 8; drawHand(c, cr[0] + cr[2] / 2 - 18, hy); }
    // YOU marker
    var yu = now(); if (yu < 2.6) { var p = w2s(cap().hx, GY - 80), al = 1 - seg(yu, 2.0, 2.6); c.globalAlpha = al; txt(c, 'YOU', p[0], p[1] - 46 + Math.sin(t / 150) * 4, 40, '#FFE070'); c.fillStyle = '#FFE070'; for (var k = 0; k < 6; k++) c.fillRect(R(p[0] - 12 + k * 2), R(p[1] - 24 + k * 2), R(24 - k * 4), 3); c.globalAlpha = 1; }
  }
  function drawHand(c, x, y) { var m = ['..11....', '.1WW1...', '.1WW1...', '.1WW111.', '11WWWWW1', '1WWWWWW1', '.1WWWWW1', '..11111.']; c.save(); c.translate(x, y); m.forEach(function (row, r) { for (var q = 0; q < row.length; q++) { if (row[q] === '.') continue; c.fillStyle = row[q] === 'W' ? '#FFF4D8' : '#140C1C'; c.fillRect(q * 5, r * 5, 5, 5); } }); c.restore(); }
  function drawBanner(c) {   // their ult banner: a full-width band across the sky, the captain left, the skill name big
    var bn = S.banner; if (!bn) return; var a = S.G - bn.t0, d = KN.bannerMs; if (a > d) { S.banner = null; return; }
    var off = a < 120 ? (1 - eo(a / 120)) * -1280 : a > d - 150 ? eo((a - d + 150) / 150) * 1280 : 0, y = 196, h = 96, sk = bn.sk;
    c.save(); c.translate(R(off), 0);
    c.fillStyle = '#140C1C'; c.fillRect(0, y - 6, 1280, h + 12); c.fillStyle = sk.col; c.fillRect(0, y, 1280, 8); c.fillRect(0, y + h - 8, 1280, 8);
    c.fillStyle = sk.dark; c.fillRect(0, y + 8, 1280, h - 16); c.fillStyle = 'rgba(255,255,255,0.08)'; for (var i = 0; i < 1280; i += 64) c.fillRect(i + (a / 4) % 64, y + 8, 22, h - 16);
    if (BUST) c.drawImage(BUST, 70, y - 30, 126, 126);
    txt(c, sk.name, 760, y + 40, 70, '#FFFFFF'); txt(c, sk.sub, 760, y + 78, 26, sk.col);
    c.restore();
  }
  function drawLines(c) {   // level-up lines and big words, in the lane
    S.lines.forEach(function (l) { var a = S.G - l.t0; if (a < 0) return; var hold = l.hold || 1300, al = a > hold ? 1 - (a - hold) / 300 : 1, pop = a < 120 ? 0.6 + 0.4 * eo(a / 120) : 1;
      c.globalAlpha = clamp(al, 0, 1);
      if (l.wx !== undefined) { var p = w2s(l.wx, l.wy); txt(c, l.s, p[0], p[1] - a / 30, R((l.size || 40) * pop), l.col); }
      else if (l.big) txt(c, l.s, 640, 340, R((l.size || 72) * pop), l.col);
      else txt(c, l.s, 640, 330 + l.row * 38 - Math.min(a, 400) / 40, R(34 * pop), l.col);
      c.globalAlpha = 1; });
  }
  function drawFly(c) {
    S.fly.forEach(function (k) { var u = eio((S.G - k.t0) / k.dur), x = lerp(k.x0, 1144, u), y = lerp(k.y0, 51, u) - Math.sin(u * Math.PI) * 80; coinIcon(c, R(x), R(y), 3); });
    if (S.reward) { var r = S.reward, a = S.G - r.t0, sk = SK[r.rw.sk];
      if (a > 1400 && a < 2900) { txt(c, r.rw.rar, 640, 330, R(80 * (a < 1520 ? 0.6 + 0.4 * eo((a - 1400) / 120) : 1)), r.rw.col); }
      if (a > 2100) { var p = w2s(BOSSX - 10, 120), cr = cardRect(r.rw.slot), u = eio(seg(a, 2300, 2900)), x = lerp(p[0] - 54, cr[0] + cr[2] / 2 - 27, u), y = lerp(p[1] - 54, cr[1] + 9, u), s = R(lerp(12, 6, u));
        if (a < 2950) { plateBox(c, x - 8, y - 8, 9 * s + 16, 9 * s + 16, sk.dark, sk.col); drawIcon(c, sk.icon, x, y, s, sk.col); }
        if (a < 2400) txt(c, sk.name, p[0], p[1] + 80, 48, '#FFFFFF'); } }
    if (S.seaBand) { var a2 = S.G - S.seaBand.t0; if (a2 < 1600) { var al = a2 < 200 ? a2 / 200 : a2 > 1300 ? 1 - (a2 - 1300) / 300 : 1; c.globalAlpha = al; c.fillStyle = '#140C1C'; c.fillRect(0, 290, 1280, 110); txt(c, 'SEA ' + S.sea, 640, 345, 88, '#FFE070'); c.globalAlpha = 1; } else S.seaBand = null; }
  }
  function render(t) {
    camera();
    drawWorld(t);
    var sx = 0, sy = 0; S.shakes.forEach(function (s) { var k = 1 - (S.G - s.t0) / s.d; sx += R(Math.sin(S.G * 0.21) * s.a * k); sy += R(Math.cos(S.G * 0.17) * s.a * k * 0.5); });
    var c = DX; c.imageSmoothingEnabled = false; c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720);
    c.drawImage(world, CAM.x0, CAM.y0, CAM.sw, CAM.sh, sx * CAM.z / 2, sy * CAM.z / 2, CAM.sw * CAM.z, CAM.sh * CAM.z);
    drawBanner(c); drawLines(c); drawFly(c); drawHUD(c, t);
  }

  /* ============================================================ INPUT */
  function inRect(x, y, r) { return x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]; }
  function tapAt(x, y) {
    if (inRect(x, y, BTN.auto)) { setAuto(!S.auto); return; }
    if (inRect(x, y, BTN.speed)) { S.speed = S.speed === 1 ? 2 : 1; return; }
    if (inRect(x, y, BTN.size)) { setSize((KN.zoomI + 1) % 3 + 1); return; }
    for (var i = 0; i < 4; i++) if (inRect(x, y, cardRect(i))) { tapCard(i); return; }
    // the fight answers a tap: the captain strikes at once (no dead taps)
    var c = cap(); if (S.phase === 'fight' && !c.busy && S.G - S.tapT > KN.tapStrikeCd) { var tg = frontFoe(); if (tg) { S.tapT = S.G; attack(c, tg); c.next = S.G + c.per; } }
  }
  function tapCard(i) { if (!fire(i, 'tap')) S.cards[i].denyT = S.G; }
  function setAuto(b) { S.auto = !!b; }
  function setSize(n) { KN.zoomI = clamp((n | 0) - 1, 0, 2); }
  function fit() { var w = window.innerWidth, h = window.innerHeight, k = Math.min(w / 1280, h / 720); CV.style.width = R(1280 * k) + 'px'; CV.style.height = R(720 * k) + 'px'; CV.style.left = R((w - 1280 * k) / 2) + 'px'; CV.style.top = R((h - 720 * k) / 2) + 'px'; }

  /* ============================================================ BOOT + LOOP */
  function loop(ts) {
    var pn = performance.now(), dt = clamp((pn - S.lastReal) / 1000 || 0, 0, 1); S.lastReal = pn; ts = pn;   // the game clock follows the real clock even through a slow frame (first bakes)
    try { BAKES.frame = 0; update(dt); render(ts); warmSlice(); } catch (e) { S.errors.push(String(e && e.stack || e)); }
    requestAnimationFrame(loop);
  }
  var WARM = [];
  function prewarm() {   // queue the frames of the first seconds; they are baked in idle slices AFTER the fight is already drawing (never block the first frame)
    var an = ['idle', 'dash', 'flurry_a', 'flurry_b', 'attack', 'cast', 'palm', 'crouch', 'jump', 'fall', 'downslash', 'land', 'victory'];
    S.foes.forEach(function (f) { ['idle', 'walkin', 'windup', 'attack', 'hurt_air'].forEach(function (a) { var n = Math.max(1, P.len(f.h, a) || 1); for (var t = 0; t < n; t++) if (normTick(f.h, a, t) === t) WARM.push([f.h, a, t, true, f.elite ? 'elite' : 'back', '#FF6A4A']); }); });
    S.team.forEach(function (f) { an.forEach(function (a) { var n = Math.max(1, P.len(f.h, a) || 1); for (var t = 0; t < n; t++) if (normTick(f.h, a, t) === t) WARM.push([f.h, a, t, false, f.id === 'cap' ? 'sun' : '']); }); });
  }
  function warmSlice() { if (BAKES.frame) return; var t0 = performance.now(); while (WARM.length && performance.now() - t0 < 6) { var q = WARM.shift(); spr(q[0], q[1], q[2], q[3], q[4], q[5]); } }
  var MARK = window.CORE2_MARK = {};
  function boot() {
    MARK.people = performance.now();
    P = window.PEOPLE; HERO = P.avatar(); window.M1CAST.install();
    BUST = mk(28, 28); P.draw(BUST.getContext('2d'), HERO, 0, 0, { size: 'bust' });
    CV = document.getElementById('k'); DX = CV.getContext('2d'); world = mk(WW, WH); W = world.getContext('2d');
    BG = [paintBG(1), paintBG(2)];
    MARK.bg = performance.now();
    window.M2.boot(function () {
      MARK.m2 = performance.now();
      M2B = window.M2.get('hourglass');
      KN.cards.forEach(function (d) { S.cards.push({ slot: d.slot, sk: d.sk, ms: d.ms, charge: d.init, fullT: null }); });
      S.T0 = performance.now(); makeTeam(); openScene(); prewarm(); MARK.warm = performance.now();
      fit(); window.addEventListener('resize', fit);
      CV.addEventListener('pointerdown', function (e) { var r = CV.getBoundingClientRect(); tapAt((e.clientX - r.left) / r.width * 1280, (e.clientY - r.top) / r.height * 720); });
      window.addEventListener('keydown', function (e) { if (e.key >= '1' && e.key <= '3') setSize(+e.key); });
      S.T0 = performance.now(); S.lastReal = performance.now(); S.ready = true; window.CORE2.ready = true;
      requestAnimationFrame(loop);
    });
  }
  window.CORE2 = {
    ready: false,
    state: function () { var c = cap(); return { t: now(), sea: S.sea, wave: S.wave, phase: S.phase, coins: S.coins, auto: S.auto, speed: S.speed, size: KN.zoomI + 1, heroHeightPct: Math.round(58 * KN.zooms[KN.zoomI] / 720 * 1000) / 10,
      hero: c ? { hp: R(c.hp), max: c.max } : null, foes: liveFoes().map(function (f) { return { id: f.id, hp: f.hp, max: f.max, finish: isFinish(f) }; }), boss: S.boss ? { hp: S.boss.hp, max: S.boss.max, live: S.boss.live } : null,
      cards: S.cards.map(function (c2) { return { slot: c2.slot, skill: SK[c2.sk].name, charge: Math.round(c2.charge * 100) / 100 }; }), kills: S.kills, errors: S.errors.slice(), peopleErrors: (window.PEOPLE.errors || []).slice() }; },
    tap: function (i) { tapCard(i); }, auto: setAuto, speed: function (n) { S.speed = n >= 2 ? 2 : 1; }, size: setSize,
    log: function () { return S.log.slice(); }, KN: KN
  };
  window.addEventListener('DOMContentLoaded', function () {
    var go = function () { window.PEOPLE.ready(boot); };
    if (document.fonts && document.fonts.load) document.fonts.load("40px 'Jersey 25'").then(go, go); else go();
  });
})();
