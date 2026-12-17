/* FIGHT CORE 2, variant J "MARCH" (brief 062 + addendum, owner entry 93).
   The idea: the captain ADVANCES. Every cleared wave, the ground scrolls left and he runs right into the next spot
   (PIER, BEACH, GATE, FORT), the plate's route marker hops one node, and the lighthouse on the horizon grows. At the end
   of the route the lighthouse wakes up: OLD BEACON (swarm m2). Then a reward (m6 Sky Tear), a new card, SEA 2, a new route.
   Two-way fight (addendum): HP bars on everyone, enemies wind up and hit back, 2-6 hits to kill, cards = big damage,
   a card fired while an enemy is low (FINISH) plays its full kill clip (finisher), otherwise only the clip's hit part.
   Robots: window.CORE2 = { ready, state(), tap(i), auto(b), speed(n), size(n), log() }. All knobs in KN. */
(function () {
  'use strict';
  var KN = {
    PW: 600,                 // world art px per place
    marchS: 1.6,             // seconds of running between waves
    heroHp: 1000, regen: 250, secondWindAt: 150,
    heroCd: 0.5, heroDmg: [110, 150], critEvery: 6,
    foe: { fod: 220, norm: 520, elite: 1100 },           // fodder 2 hits, normal ~4, elite ~8
    foeHit: [38, 62], foeAtk: [1.9, 3.0], windup: 0.55,
    low: 0.35,               // FINISH threshold
    cards: [                 // charge seconds of fight time; dmg = fraction of max hp; aoe
      { slot: 'WEAPON', key: 's1/keelF', word: 'KEEL', still: 1, charge: 14, init: 0.82, dmg: 0.6, aoe: false, col: '#5FD4FF' },
      { slot: 'STYLE', key: 's2/smokefan_f', word: 'SMOKE', still: 7, charge: 16, init: 0.35, dmg: 0.45, aoe: true, col: '#C9A0FF' },
      { slot: 'FRUIT', key: 's1/moonwellF', word: 'MOONWELL', still: 2, charge: 18, init: 0.2, dmg: 0.5, aoe: true, col: '#9FE8FF' },
      { slot: 'ULT', key: 's2/skyfire_f', word: 'SKYFIRE', still: 8, charge: 24, init: 0.1, dmg: 0.7, aoe: true, col: '#FF6FA8' }],
    newCard: { slot: 'WEAPON', key: 's1/lanternF', word: 'SNUFF', still: 0, charge: 14, init: 1, dmg: 0.65, aoe: false, col: '#FFD23C' },
    autoDelay: 1.5, cardGap: 0.6,
    coin: 5, finisherCoins: 14,
    boss: { hp: 3400, tellAt: 0.6, brawlMax: 4, beam: 380, lift: 70 },
    sizes: [{ k: 2.5, name: 'S' }, { k: 3, name: 'M' }, { k: 4, name: 'L' }], size0: 1
  };
  var PLACES = ['PIER', 'BEACH', 'GATE', 'FORT', 'BEACON'];
  var PAL = [
    { sky: ['#2B2350', '#4A3366', '#8A4A6A', '#D8705A', '#FFB070'], sun: '#FFE6A0', sunC: '#FFF6D0', sea: '#3A4A7A', seaL: '#F0A070', water: '#2A3868', isle: '#3A2A4A', tint: null },
    { sky: ['#0E1230', '#1A2050', '#2A2E6A', '#4A3A7A', '#9A5A8A'], sun: '#DDE6FF', sunC: '#FFFFFF', sea: '#1A2450', seaL: '#9FB8FF', water: '#141C40', isle: '#141030', tint: 'rgba(30,30,90,0.22)' }];

  var $ = function (id) { return document.getElementById(id); };
  var DJ = window.DJ, PE = window.PEOPLE;
  var stage = $('stage'), WC = $('world'), WD = WC.getContext('2d'), FC = $('fx'), FX = FC.getContext('2d'), LAB = $('lab');
  WD.imageSmoothingEnabled = false; FX.imageSmoothingEnabled = false;
  var art = document.createElement('canvas'), A = art.getContext('2d');
  var LOG = [], t0r = 0, started = false;
  function rt() { return started ? (performance.now() - t0r) / 1000 : 0; }
  function L(e, v) { LOG.push({ t: Math.round(rt() * 100) / 100, e: e, v: v }); }
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function rr(a, b) { return a + (b - a) * rnd(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); }

  /* ---------------------------------------------------------------- state */
  var G = {
    mode: 'load', gt: 0, speed: 1, auto: true, size: KN.size0, wave: 1, sea: 1, coins: 0, coinsShow: 0,
    hero: { x: 200, hp: KN.heroHp, anim: 'attack', at: 0.12, cd: 0.38, flinch: 0, lunge: 0, swing: 0, flash: 0 },
    foes: [], flyers: [], nums: [], coinsFly: [], words: [],
    cards: [], lastCard: -9, queue: -1, skill: null, march: null, boss: null, reward: null, camX: 0, cropK: 0
  };
  var HERO, FOEH = {};
  function foeH(id) { return FOEH[id] || (FOEH[id] = PE.enemy(id)); }
  function len(h, a) { return Math.max(1, PE.len(h, a)); }
  function placeOf(w) { return (w - 1) % 5; }
  function spotOf(w) { return (w - 1) * KN.PW + 200; }

  /* ---------------------------------------------------------------- cards (DOM) */
  function buildCards() {
    var box = $('cards'); box.innerHTML = '';
    G.cards.forEach(function (cd, i) {
      var d = document.createElement('div'); d.className = 'c'; d.innerHTML = '<div class="p"></div><div class="w"></div><div class="bar"><div class="f"></div></div><div class="tap">TAP</div>';
      box.appendChild(d); cd.el = d; skin(cd);
      d.addEventListener('pointerdown', function (ev) { ev.preventDefault(); tap(i); });
    });
  }
  function skin(cd) { var c = cd.still % 12, r = Math.floor(cd.still / 12); cd.el.querySelector('.p').style.backgroundPosition = (-c * 119) + 'px ' + (-r * 67.5) + 'px'; cd.el.querySelector('.w').textContent = cd.word; }
  function mkCard(def) { var o = {}; for (var k in def) o[k] = def[k]; o.v = def.init; o.readyAt = def.init >= 1 ? 0 : -1; o.fired = 0; return o; }

  /* ---------------------------------------------------------------- foes */
  var POOL = { fod: ['urchin', 'recruit'], norm: ['cadet', 'smuggler', 'fencer'], elite: ['bruiser'] };
  function spawnWave(w) {
    var spot = spotOf(w), n = w === 1 ? 3 : 2 + Math.floor(rnd() * 3), kinds = [];
    if (w === 1) kinds = ['fod', 'norm', 'norm'];
    else { for (var i = 0; i < n; i++) kinds.push(rnd() < 0.35 ? 'fod' : 'norm'); if (placeOf(w) >= 2) kinds[n - 1] = 'elite'; }
    kinds.forEach(function (k, i) {
      var id = POOL[k][Math.floor(rnd() * POOL[k].length)], hpm = KN.foe[k];
      var f = { h: foeH(id), id: id, kind: k, hpMax: hpm, hp: hpm, slot: spot + 54 + i * 44, x: spot + 54 + i * 44 + (w === 1 ? 0 : 260 + i * 40), st: w === 1 ? 'stand' : 'run',
        atk: rr(0.7, 1.4) + i * 0.5, wind: 0, swing: 0, hit: 0, born: G.gt };
      if (w === 1 && i === 0) f.hp = 3 * 75;   // the opening fodder: three quick hits, dies at 1.5 s
      if (w === 1 && i === 1) f.hp = hpm * 0.9; if (w === 1 && i === 2) f.hp = hpm * 0.6;
      G.foes.push(f);
    });
  }
  function alive() { return G.foes.filter(function (f) { return f.st !== 'dead'; }); }
  function standing() { return G.foes.filter(function (f) { return f.st === 'stand'; }); }
  function front() { var s = standing(); s.sort(function (a, b) { return a.x - b.x; }); return s[0] || null; }
  function isLow(f) { return f.st === 'stand' && f.hp <= f.hpMax * KN.low; }

  function damage(f, d, o) {
    o = o || {}; if (f.st === 'dead') return;
    f.hp -= d; f.hit = 0.16; L('hit', Math.round(d));
    num(f.x + 2, -46, Math.round(d), o.crit ? 3 : 2, o.col || '#FFF4D8', o.crit ? '#FF8A2C' : '#FFD23C');
    if (o.clamp && f.hp < 1) f.hp = Math.max(1, f.hpMax * 0.12);
    if (f.hp <= 0) kill(f, o.fin);
  }
  function kill(f, fin) {
    f.st = 'dead'; L('kill', f.id);
    G.flyers.push({ h: f.h, x: f.x, y: 0, vx: rr(360, 420), vy: rr(-400, -340), t: 0, coins: fin ? KN.finisherCoins : (f.kind === 'elite' ? 8 : 4), paid: false, elite: f.kind === 'elite' });
  }

  /* ---------------------------------------------------------------- numbers, coins, words */
  function num(x, y, v, s, col, shade) { var k = G.nums.filter(function (n) { return Math.abs(n.x - x) < 20 && n.t < 0.45; }).length; G.nums.push({ x: x + (k % 2 ? 6 : 0), y: y - k * 12, v: String(v), s: s, col: col, shade: shade, t: 0 }); }
  function coinsFrom(sx, sy, n) { for (var i = 0; i < n; i++) G.coinsFly.push({ x: sx, y: sy, vx: rr(-180, 180), vy: rr(-420, -200), t: -i * 0.03, v: KN.coin }); }
  function word(text, col, life) { G.words.push({ text: text, col: col || '#FFD23C', t: 0, life: life || 1.1 }); }

  /* ---------------------------------------------------------------- world painter (art px; crop cw x ch) */
  function paintWorld(cw, ch) {
    var pal = PAL[(G.sea - 1) % 2], gr = Math.round(ch * 0.74), hz = gr - 34, camX = G.camX, i, x;
    var bands = pal.sky, bh = Math.ceil(hz / bands.length);
    for (i = 0; i < bands.length; i++) { A.fillStyle = bands[i]; A.fillRect(0, i * bh, cw, bh + 1); }
    // sun / moon low, behind the destination
    var sx = Math.round(cw * 0.7), sy = hz - 14; A.fillStyle = pal.sun; disc(sx, sy, 13); A.fillStyle = pal.sunC; disc(sx, sy, 8);
    // far islands (parallax 0.12)
    A.fillStyle = pal.isle; for (i = -1; i < 6; i++) { x = Math.round(i * 260 - (camX * 0.12) % 260); A.fillRect(x, hz - 6, 70, 6); A.fillRect(x + 14, hz - 11, 34, 5); A.fillRect(x + 24, hz - 15, 12, 4); }
    // THE DESTINATION: the lighthouse on the horizon, bigger at every stop (whole-number scale)
    var ri = placeOf(G.wave), prog = G.march ? eio(G.march.t / KN.marchS) : 0, s = [1, 2, 2, 3, 4][Math.min(4, ri)];
    var lx = Math.round(cw * 0.9 - (ri + prog) * cw * 0.04); lighthouse(lx, hz, s);
    // sea
    A.fillStyle = pal.sea; A.fillRect(0, hz, cw, gr - hz); A.fillStyle = pal.water; A.fillRect(0, gr, cw, ch - gr);
    A.fillStyle = pal.seaL; for (i = 0; i < 26; i++) { x = Math.round(((i * 53) - camX * 0.4) % (cw + 40)); if (x < 0) x += cw + 40; A.fillRect(x - 20, hz + 3 + (i * 7) % (gr - hz - 6), 5 + (i % 3) * 3, 1); }
    // places
    var p0 = Math.floor(camX / KN.PW) - 1, p1 = Math.floor((camX + cw) / KN.PW) + 1;
    for (var p = p0; p <= p1; p++) if (p >= 0) place(p, Math.round(p * KN.PW - camX), gr, ch);
    if (pal.tint) { A.fillStyle = pal.tint; A.fillRect(0, gr - 80, cw, ch); }
    return gr;
  }
  function disc(x, y, r) { for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy)); A.fillRect(x - w, y + dy, 2 * w + 1, 1); } }
  function lighthouse(x, hz, s) {
    var w = 4 * s, h = 16 * s, t = G.gt;
    A.fillStyle = '#2A1E34'; A.fillRect(x - w / 2 - s, hz - 2 * s, w + 2 * s, 2 * s);
    for (var i = 0; i < 4; i++) { A.fillStyle = i % 2 ? '#E8E0E8' : '#C83A3A'; A.fillRect(x - w / 2 + Math.floor(i * s * 0.25), hz - 2 * s - (i + 1) * (h / 4), w - Math.floor(i * s * 0.5), h / 4); }
    A.fillStyle = '#2A1E34'; A.fillRect(x - w / 2, hz - 2 * s - h - 3 * s, w, 3 * s);
    var on = Math.floor(t * 2) % 2; A.fillStyle = on ? '#FFF0A0' : '#FFD86A'; A.fillRect(x - w / 2 + s, hz - 2 * s - h - 3 * s + s, w - 2 * s, s);
    // the slow beam sweep (solid band)
    var bx = Math.round(Math.cos(t * 1.2) * 60 * s); if (bx < 0) { A.fillStyle = 'rgba(255,240,180,0.22)'; var y0 = hz - 2 * s - h - 2 * s; for (var k = 0; k < Math.abs(bx); k++) A.fillRect(x - k, y0 - Math.round(k * 0.08), 1, 1 + Math.round(k * 0.06)); }
  }
  function place(p, x0, gr, ch) {
    var type = p % 5, W = KN.PW, i, t = G.gt;
    if (type === 0) {   // PIER: planks on posts over the water, a moored ship behind
      A.fillStyle = '#3A2030'; for (i = 0; i < 20; i++) A.fillRect(x0 + 330 + Math.round(i * 0.6), gr - 60 + i, 140 - Math.round(i * 1.2) + (i < 4 ? 10 : 0), 1); A.fillStyle = '#5A3040'; A.fillRect(x0 + 330, gr - 60, 150, 2); A.fillRect(x0 + 360, gr - 98, 4, 40); A.fillRect(x0 + 420, gr - 92, 4, 34); A.fillStyle = '#D8C8A8'; A.fillRect(x0 + 340, gr - 94, 20, 26); A.fillRect(x0 + 400, gr - 88, 18, 22);
      A.fillStyle = '#3E2618'; for (i = 0; i < W; i += 34) { A.fillRect(x0 + i, gr - 16, 3, 14); A.fillRect(x0 + i + 2, gr + 9, 4, ch); }
      A.fillStyle = '#6A4A30'; A.fillRect(x0, gr - 14, W, 1);
      A.fillStyle = '#7C4A2C'; A.fillRect(x0, gr - 3, W, 12); A.fillStyle = '#A8683C'; A.fillRect(x0, gr - 3, W, 1); A.fillStyle = '#4A2A1A'; A.fillRect(x0, gr + 3, W, 1); A.fillRect(x0, gr + 9, W, 1);
      for (i = 7; i < W; i += 23) A.fillRect(x0 + i, gr - 2, 1, 5);
    } else if (type === 1) {   // BEACH: sand, foam, palms
      for (i = 0; i < 2; i++) palm(x0 + 70 + i * 380, gr - 4, t + i);
      A.fillStyle = '#FFF0D8'; for (i = 0; i < W; i += 6) A.fillRect(x0 + i, gr - 6 + Math.round(Math.sin((i + t * 30) / 18)), 6, 1);
      A.fillStyle = '#B89060'; A.fillRect(x0, gr - 5, W, 3); A.fillStyle = '#E0B878'; A.fillRect(x0, gr - 2, W, ch); A.fillStyle = '#C89860'; for (i = 0; i < 4; i++) A.fillRect(x0, gr + 6 + i * 9, W, 1);
      A.fillStyle = '#F4D49A'; for (i = 0; i < 30; i++) A.fillRect(x0 + (i * 71) % W, gr + 2 + (i * 13) % 30, 2, 1);
    } else if (type === 2) {   // GATE: a town wall with an arch, cobbles
      A.fillStyle = '#5A4E6A'; A.fillRect(x0 + 260, gr - 74, W - 260, 72); A.fillStyle = '#6A5E7A'; for (i = 0; i < 6; i++) A.fillRect(x0 + 260, gr - 70 + i * 12, W - 260, 1);
      A.fillStyle = '#5A4E6A'; for (i = x0 + 260; i < x0 + W; i += 16) A.fillRect(i, gr - 82, 9, 8);
      A.fillStyle = '#1E1828'; A.fillRect(x0 + 380, gr - 50, 60, 48); disc(x0 + 410, gr - 50, 30); A.fillStyle = '#5A4E6A'; A.fillRect(x0 + 370, gr - 84, 80, 4);
      A.fillStyle = Math.floor(t * 8) % 2 ? '#FFD86A' : '#FF8A2C'; A.fillRect(x0 + 362, gr - 44, 4, 6); A.fillRect(x0 + 454, gr - 44, 4, 6);
      A.fillStyle = '#6E6680'; A.fillRect(x0, gr - 3, W, ch); A.fillStyle = '#4A4458'; for (i = 0; i < 5; i++) { A.fillRect(x0, gr + 3 + i * 8, W, 1); for (var k = (i * 9) % 20; k < W; k += 20) A.fillRect(x0 + k, gr + 3 + i * 8, 1, 8); }
      A.fillStyle = '#8A82A0'; A.fillRect(x0, gr - 3, W, 1);
    } else if (type === 3) {   // FORT: parapet with merlons, a flag, a cannon
      A.fillStyle = '#4A3E3A'; A.fillRect(x0 + 520, gr - 110, 3, 108); A.fillStyle = '#D83A3A'; var fw = Math.floor(t * 6) % 2; A.fillRect(x0 + 523, gr - 110, 22, 12 - fw); A.fillRect(x0 + 523, gr - 99 - fw, 16 + fw * 4, 2);
      A.fillStyle = '#7A6A5A'; A.fillRect(x0, gr - 24, W, 22); for (i = 0; i < W; i += 22) A.fillRect(x0 + i, gr - 32, 13, 8); A.fillStyle = '#5A4A40'; for (i = 0; i < 3; i++) A.fillRect(x0, gr - 20 + i * 7, W, 1);
      A.fillStyle = '#2A2228'; A.fillRect(x0 + 60, gr - 14, 26, 8); A.fillRect(x0 + 84, gr - 13, 10, 5); disc(x0 + 66, gr - 6, 4);
      A.fillStyle = '#8C7C68'; A.fillRect(x0, gr - 3, W, ch); A.fillStyle = '#6A5A4C'; for (i = 0; i < 4; i++) { A.fillRect(x0, gr + 4 + i * 10, W, 1); for (var q = (i * 17) % 34; q < W; q += 34) A.fillRect(x0 + q, gr + 4 + i * 10, 1, 10); }
    } else {   // BEACON: the sea wall at the end of the route
      A.fillStyle = '#6A6270'; A.fillRect(x0, gr - 12, W, 10); A.fillStyle = '#8A8290'; A.fillRect(x0, gr - 12, W, 1);
      A.fillStyle = '#7A7280'; A.fillRect(x0, gr - 3, W, ch); A.fillStyle = '#5A5260'; for (i = 0; i < 4; i++) A.fillRect(x0, gr + 4 + i * 9, W, 1);
    }
  }
  function palm(x, y, t) { A.fillStyle = '#5A3A24'; for (var i = 0; i < 46; i++) A.fillRect(x + Math.round(Math.sin(i / 20) * 8), y - i, 4, 1);
    var tx = x + Math.round(Math.sin(46 / 20) * 8) + 2, ty = y - 46, sw = Math.round(Math.sin(t * 2) * 2); A.fillStyle = '#2E6A3A';
    [[-1, 0.3], [1, 0.3], [-1, -0.4], [1, -0.5], [0.2, -1]].forEach(function (d) { for (var k = 0; k < 18; k++) A.fillRect(tx + Math.round(d[0] * k) + (d[0] ? 0 : sw), ty + Math.round(d[1] * k + k * k * 0.025), 3, 2); }); }

  function shadow(x, gr, w) { A.fillStyle = 'rgba(20,10,24,0.35)'; A.fillRect(x - w / 2 + 2, gr, w - 4, 1); A.fillRect(x - w / 2, gr + 1, w, 2); A.fillRect(x - w / 2 + 3, gr + 3, w - 6, 1); }
  function bar(x, y, w, h, frac, col, flash) { A.fillStyle = '#140C1C'; A.fillRect(x - 1, y - 1, w + 2, h + 2); A.fillStyle = '#3A0A12'; A.fillRect(x, y, w, h); A.fillStyle = flash ? '#FFF4D8' : col; A.fillRect(x, y, Math.max(0, Math.round(w * clamp(frac, 0, 1))), h); }
  function fig(h, anim, tick, x, gr, flip, mode, trail) { var img = DJ.spr(h, anim, Math.floor(tick) % len(h, anim), flip, trail || '', mode || ''); A.drawImage(img, Math.round(x) - 100, gr - 130); }

  function drawWorld() {
    var k = KN.sizes[G.size].k, kk = G.cropK || k, cw = Math.round(1280 / kk), ch = Math.round(720 / kk);
    if (art.width !== cw || art.height !== ch) { art.width = cw; art.height = ch; A.imageSmoothingEnabled = false; }
    var hx = G.hero.x; G.camX = Math.round(hx - cw * 0.3);
    var gr = paintWorld(cw, ch), cx = G.camX, t = G.gt, h = G.hero;
    // foes
    G.foes.forEach(function (f) {
      if (f.st === 'dead') return; var sx = f.x - cx; shadow(sx, gr, 22);
      var an = 'idle', tk = t * 10, ox = 0;
      if (f.st === 'run') { an = 'walkin'; tk = t * 16; }
      else if (f.hit > 0) { an = 'hit'; tk = 0; ox = 3; }
      else if (f.wind > 0) { an = 'windup'; tk = 0; ox = Math.floor(t * 30) % 2; }
      else if (f.swing > 0) { an = 'attack'; tk = (0.3 - f.swing) / 0.3 * len(f.h, 'attack'); ox = -6; }
      fig(f.h, an, tk, sx + ox, gr, true, f.kind === 'elite' ? 'tint:#7A3FD0:0.35' : '', '#FF5A4A');
      var low = isLow(f), fl = low && Math.floor(t * 6) % 2;
      bar(sx - 9, gr - 64, 18, 2, f.hp / f.hpMax, low ? '#FF8A2C' : '#E8402C', fl);
      if (f.wind > 0) { A.fillStyle = '#FF3A2E'; A.fillRect(sx - 1, gr - 76, 3, 7); A.fillRect(sx - 1, gr - 67, 3, 2); }
      f.sx = sx; f.gr = gr;
    });
    // hero
    shadow(hx - cx, gr, 24);
    var han = 'idle', htk = t * 10, hox = 0;
    if (G.mode === 'march') { han = 'walkin'; htk = t * 22; }
    else if (h.flinch > 0) { han = 'stagger'; htk = 0; hox = -3; }
    else if (h.swing > 0) { han = h.anim; htk = (1 - h.swing / 0.36) * len(HERO, h.anim); hox = h.lunge * Math.sin((1 - h.swing / 0.36) * Math.PI); }
    fig(HERO, han, htk, hx - cx + hox, gr, false, '', '#5FD4FF');
    bar(hx - cx - 13, gr - 66, 26, 3, h.hp / KN.heroHp, '#3FBF5F', h.flash > 0);
    // flyers (killed foes): motion arc + trail
    G.flyers.forEach(function (fl) { var p = fly(fl); var sx = p.x - cx, sy = gr + p.y;
      A.fillStyle = 'rgba(255,230,160,0.7)'; for (var i = 1; i <= 3; i++) { var q = fly(fl, fl.t - i * 0.035); A.fillRect(Math.round(q.x - cx) - 1, Math.round(gr + q.y - 28), 3, 3); }
      A.drawImage(DJ.spr(fl.h, 'tumble', Math.floor(fl.t * 14) % len(fl.h, 'tumble'), true, '#FF5A4A', ''), Math.round(sx) - 100, Math.round(sy) - 130); fl.sx = sx; fl.sy = sy - 30; });
    // dust while marching
    if (G.mode === 'march') { A.fillStyle = '#C9A87C'; for (var d = 0; d < 4; d++) { var a = (t * 3 + d / 4) % 1; A.fillRect(Math.round(hx - cx - 10 - a * 26), gr - 2 - Math.round(a * 5), 3 - Math.floor(a * 2), 2); } }
    // numbers
    G.nums.forEach(function (n) { var ra = n.t; DJ.digits(A, n.v, n.x - cx, gr + n.y - Math.min(ra, 0.3) * 30, n.s, n.col, n.shade, true); });
    // blit with nearest neighbour
    WD.setTransform(1, 0, 0, 1, 0, 0); WD.imageSmoothingEnabled = false; WD.drawImage(art, 0, 0, cw, ch, 0, 0, cw * kk, ch * kk);
    G.view = { k: kk, cw: cw, ch: ch, gr: gr };
  }
  function fly(fl, tt) { var s = tt === undefined ? fl.t : Math.max(0, tt); return { x: fl.x + fl.vx * s, y: fl.vy * s + 0.5 * 900 * s * s }; }
  function toScreen(ax, ay) { var v = G.view; return { x: (ax - G.camX) * v.k, y: (v.gr + ay) * v.k }; }

  /* ---------------------------------------------------------------- top layer (screen px): coins, FINISH, words, boss numbers */
  function drawFx() {
    FX.setTransform(1, 0, 0, 1, 0, 0); FX.clearRect(0, 0, 1280, 720);
    FX.textAlign = 'center'; FX.textBaseline = 'middle';
    if (G.mode === 'fight' || G.mode === 'march' || (G.mode === 'skill' && G.skill.ph === 'in')) {
      G.foes.forEach(function (f) { if (isLow(f) && f.sx !== undefined && Math.floor(G.gt * 6) % 2 === 0) { var k = G.view.k; outl('FINISH', f.sx * k, (f.gr - 74) * k, 34, '#FF8A2C'); } });
    }
    G.coinsFly.forEach(function (c) { if (c.t < 0) return; FX.fillStyle = '#5A3A0A'; FX.fillRect(Math.round(c.x) - 8, Math.round(c.y) - 8, 16, 16); FX.fillStyle = '#FFD23C'; FX.fillRect(Math.round(c.x) - 6, Math.round(c.y) - 6, 12, 12); FX.fillStyle = '#FFF0A8'; FX.fillRect(Math.round(c.x) - 6, Math.round(c.y) - 6, 4, 4); });
    G.words.forEach(function (w) { var u = w.t / w.life, s = u < 0.12 ? 0.6 + u / 0.12 * 0.4 : 1; if (u > 0.85) FX.globalAlpha = (1 - u) / 0.15; outl(w.text, 640, 250, Math.round(92 * s), w.col); FX.globalAlpha = 1; });
    if (G.boss && G.mode === 'boss') bossFx();
  }
  function outl(s, x, y, size, col) { FX.font = size + 'px "Jersey 25", monospace'; FX.fillStyle = '#140C1C'; [[-4, 0], [4, 0], [0, -4], [0, 4], [3, 3], [-3, 3]].forEach(function (d) { FX.fillText(s, x + d[0], y + d[1]); }); FX.fillStyle = col; FX.fillText(s, x, y); }

  /* ---------------------------------------------------------------- the fight */
  function heroAttack() {
    var h = G.hero, f = front(); if (!f) return;
    h.n = (h.n || 0) + 1; var crit = h.n % KN.critEvery === 0, an = ['attack', 'flurry_a', 'flurry_b', 'flurry_c'][h.n % 4];
    h.anim = an; h.swing = 0.36; h.lunge = Math.max(0, Math.min(18, f.x - h.x - 30)); h.pending = { f: f, at: 0.22, crit: crit };
    h.cd = KN.heroCd;
  }
  function updFight(dt) {
    var h = G.hero;
    // foes arrive
    G.foes.forEach(function (f) {
      if (f.st === 'run') { f.x -= 260 * dt; if (f.x <= f.slot) { f.x = f.slot; f.st = 'stand'; } }
      if (f.hit > 0) f.hit -= dt;
      if (f.st !== 'stand') return;
      if (f.swing > 0) { var b = f.swing; f.swing -= dt; if (b > 0.18 && f.swing <= 0.18) heroHurt(rr(KN.foeHit[0], KN.foeHit[1]) * (f.kind === 'elite' ? 1.6 : f.kind === 'fod' ? 0.6 : 1)); return; }
      if (f.wind > 0) { f.wind -= dt; if (f.wind <= 0) f.swing = 0.3; return; }
      var reach = f.x - h.x < 110; f.atk -= dt * (reach ? 1 : 0.5);
      if (f.atk <= 0 && reach) { f.wind = KN.windup; f.atk = rr(KN.foeAtk[0], KN.foeAtk[1]); }
    });
    // hero swings
    if (h.swing > 0) { var b0 = h.swing; h.swing -= dt; var p = h.pending; if (p && (0.36 - h.swing) >= p.at) { h.pending = null; if (p.f.st === 'stand') damage(p.f, rr(KN.heroDmg[0], KN.heroDmg[1]) * (p.crit ? 2.2 : 1), { crit: p.crit }); } }
    h.cd -= dt; if (h.cd <= 0 && h.swing <= 0 && front()) heroAttack();
    // cards charge
    G.cards.forEach(function (cd) { if (cd.v < 1) { cd.v = Math.min(1, cd.v + dt / cd.charge); if (cd.v >= 1) cd.readyAt = G.gt; } });
    // auto fire / queued tap
    if (G.gt - G.lastCard > KN.cardGap && standing().length) {
      if (G.queue >= 0 && G.cards[G.queue].v >= 1) { var q = G.queue; G.queue = -1; fire(q); }
      else if (G.auto) { for (var i = 0; i < G.cards.length; i++) { var cd = G.cards[i]; if (cd.v >= 1 && G.gt - cd.readyAt >= KN.autoDelay) { fire(i); break; } } }
    }
    // wave cleared?
    if (!alive().length && G.mode === 'fight') { G.clearT = (G.clearT || 0) + dt; if (G.clearT > 0.35) { G.clearT = 0; endWave(); } }
  }
  function heroHurt(d) {
    var h = G.hero; d = Math.round(d); h.hp -= d; h.flinch = 0.18; L('hurt', d);
    num(h.x - 4, -52, d, 2, '#FF5A4A', '#7A1622');
    if (h.hp <= KN.secondWindAt) { h.hp = KN.heroHp; h.flash = 0.5; L('special', 'second_wind'); word('SECOND WIND', '#B8F07C', 1.0); }
  }
  function endWave() {
    var next = G.wave + 1;
    G.hero.hp = Math.min(KN.heroHp, G.hero.hp + KN.regen); G.hero.flash = 0.25;
    if (placeOf(next) === 4) startMarch(next, true); else startMarch(next, false);
  }

  /* ---------------------------------------------------------------- MARCH: the idea */
  function startMarch(next, toBoss) {
    G.mode = 'march'; G.march = { t: 0, from: G.hero.x, to: spotOf(next), next: next, toBoss: toBoss, spawned: false };
    G.foes = G.foes.filter(function (f) { return f.st !== 'dead'; });
    L('special', 'march:' + PLACES[placeOf(next)]);
    word(PLACES[placeOf(next)], toBoss ? '#FF6A5A' : '#FFD23C', 1.3);
  }
  function updMarch(dt) {
    var m = G.march; m.t += dt; var u = m.t / KN.marchS;
    G.hero.x = m.from + (m.to - m.from) * eio(u);
    if (!m.toBoss && !m.spawned && u > 0.45) { m.spawned = true; spawnWave(m.next); }
    if (!m.toBoss) G.foes.forEach(function (f) { if (f.st === 'run') { f.x -= 260 * dt; if (f.x <= f.slot) { f.x = f.slot; f.st = 'stand'; } } });
    drawRoute(placeOf(m.next) - 1 + eio(u));
    if (u >= 1) {
      G.wave = m.next; G.march = null; L('wave', G.wave); hud();
      if (m.toBoss) startBoss(); else { G.mode = 'fight'; G.hero.cd = 0.15; }
    }
  }

  /* ---------------------------------------------------------------- card skills: engine clips (hit part or full finisher) */
  function tap(i) {
    var cd = G.cards[i]; if (!cd) return false;
    if (cd.v < 1) { cd.el.classList.remove('shake'); void cd.el.offsetWidth; cd.el.classList.add('shake'); return false; }
    if (G.mode === 'fight' && standing().length && !G.skill && G.gt - G.lastCard > 0.25) { fire(i); return true; }
    if (G.mode === 'boss' && G.boss.canCard()) { bossCard(i); return true; }
    G.queue = i; cd.el.classList.add('land'); setTimeout(function () { cd.el.classList.remove('land'); }, 500); return true;
  }
  function clipOf(key) { var sp = key.split('/'); return DJ.get(sp[0], sp[1]); }
  function splitAt(c) { if (!c.kills.length) return null; var r = c.realOf(c.kills[0]) + 60; return r >= 450 ? r : null; }
  function fire(i) {
    var cd = G.cards[i];
    var lows = standing().filter(isLow), c = clipOf(cd.key), cut = splitAt(c), fin = lows.length > 0, full = fin || cut === null;
    var impact = c.kills.length ? c.realOf(c.kills[0]) : c.realDur() * 0.7;
    cd.v = 0; cd.fired++; cd.readyAt = -1; G.lastCard = G.gt; G.queue = -1;
    L('card', cd.word); if (fin) L('special', 'finisher');
    G.skill = { cd: cd, c: c, ph: 'in', t: 0, end: full ? c.realDur() : cut, impact: impact, fin: fin, done: false };
    G.mode = 'skill';
  }
  function applyCard(s) {
    var cd = s.cd, tg = standing(); if (!tg.length) return;
    tg.sort(function (a, b) { return a.x - b.x; });
    if (s.fin) {
      var lows = tg.filter(isLow);
      lows.forEach(function (f) { damage(f, f.hp + 1, { fin: true, crit: true, col: '#FFD23C' }); });
      tg.forEach(function (f) { if (f.st === 'stand' && (cd.aoe || f === tg[0])) damage(f, f.hpMax * cd.dmg * 0.6, { crit: true }); });
    } else {
      (cd.aoe ? tg : tg.slice(0, 2)).forEach(function (f, j) { damage(f, f.hpMax * cd.dmg * (j === 0 || cd.aoe ? 1 : 0.5), { crit: true, clamp: true }); });
    }
  }
  function updSkill(dtReal) {
    var s = G.skill, dt = dtReal * G.speed;
    if (s.ph === 'in') { s.t += dt; G.cropK = KN.sizes[G.size].k + (5 - KN.sizes[G.size].k) * eio(s.t / 0.14); if (s.t >= 0.14) { s.ph = 'clip'; s.t = 0; DJ.S.list = [s.cd.key]; DJ.S.idx = 0; DJ.setClip(s.cd.key); DJ.S.prev = null; DJ.S.paused = true; DJ.S.t = 0; LAB.style.display = 'block'; $('cards').classList.add('low'); $('hp').classList.add('low'); } return; }
    if (s.ph === 'clip') {
      s.t += dt * 1000; DJ.S.t = Math.min(s.t, s.end - 1); if (!DJ.ready) DJ.draw();   // the engine's own loop starts only after its warm-up
      if (!s.done && s.t >= s.impact) { s.done = true; applyCard(s); }
      if (s.t >= s.end) { if (!s.done) { s.done = true; applyCard(s); } DJ.S.clip = null; DJ.S.prev = null; LAB.style.display = 'none'; $('cards').classList.remove('low'); $('hp').classList.remove('low'); s.ph = 'out'; s.t = 0;
        G.flyers.forEach(function (fl) { fl.t = Math.max(fl.t, 0.05); }); }
      return;
    }
    if (s.ph === 'out') { s.t += dt; G.cropK = 5 + (KN.sizes[G.size].k - 5) * eio(s.t / 0.16); if (s.t >= 0.16) { G.cropK = 0; G.skill = null; G.mode = 'fight'; } }
  }

  /* ---------------------------------------------------------------- the boss: OLD BEACON (swarm m2), driven phase by phase */
  var BEA = null, BP = null, BC = document.createElement('canvas'); BC.width = 1280; BC.height = 720; var BX = BC.getContext('2d');
  function startBoss() {
    G.mode = 'boss'; G.foes = []; L('boss_in', 'OLD BEACON'); $('boss').style.display = 'block';
    var b = G.boss = { ph: 'rise', bt: 0, pt: 0, hp: KN.boss.hp, hx: 78, han: 'idle', hat: 0, swing: 0, cd: 0.6, nums: [], tint: null, card: null, hurt: false, beamHit: false,
      canCard: function () { return (b.ph === 'brawl1' || b.ph === 'brawl2') && !b.card; } };
    word('OLD BEACON', '#FF6A5A', 1.6);
  }
  function bossM2t(b) {
    if (b.ph === 'rise') return Math.min(2350, b.pt);
    if (b.ph === 'brawl1') return 2400 + (b.pt % 1000);
    if (b.ph === 'tell') return 3500 + b.pt;
    if (b.ph === 'slump') return 5000 + b.pt;
    if (b.ph === 'brawl2') return 5460 + (b.pt % 400);
    if (b.ph === 'finish') return 5500 + b.pt;
    return 0;
  }
  function bossHero(b) {
    var K = M2;
    if (b.ph === 'finish') return BEA.hero(5500 + b.pt);
    if (b.card) { var c = b.card; return K.path(c.t * 1000, c.keys); }
    if (b.ph === 'tell') { var mt = 3500 + b.pt; if (mt < 4590) return { x: 78, y: K.GY, anim: 'crouch', tick: 0 }; return K.path(mt - 4590, [[0, 78, K.GY, 'stagger'], [300, 54, K.GY, 'stagger'], [700, 54, K.GY, 'stagger'], [900, 60, K.GY, 'idle']]); }
    if (b.ph === 'slump') return { x: 60, y: K.GY, anim: 'getup', tick: b.pt / 100 };
    if (b.swing > 0) { var u = 1 - b.swing / 0.36; return { x: Math.round(b.hx + Math.sin(u * Math.PI) * 14), y: K.GY, anim: b.han, tick: u * len(HERO, b.han) }; }
    return { x: Math.round(b.hx), y: K.GY, anim: b.hx > 100 ? 'idle' : 'dash', tick: G.gt * 10 };
  }
  function bossHit(b, d, big) { b.hp = Math.max(0, b.hp - d); L('hit', Math.round(d)); b.nums.push({ v: String(Math.round(d)), t: 0, x: 900 + rr(-60, 60), y: 300 + rr(-40, 40), big: big }); }
  function bossCard(i) {
    var cd = G.cards[i], b = G.boss; cd.v = 0; cd.fired++; cd.readyAt = -1; G.lastCard = G.gt; G.queue = -1; L('card', cd.word);
    var k = M2.counter(0, 236, { jump: 30, y: 90 }); b.card = { t: 0, keys: k.keys, hits: k.hits.map(function (h) { return h / 1000; }), end: k.end / 1000, cd: cd, n: 0 };
    b.tint = cd.col; word(cd.word, cd.col, 1.0);
  }
  function updBoss(dt) {
    var b = G.boss; b.bt += dt * 1000; b.pt += dt * 1000;
    b.nums.forEach(function (n) { n.t += dt; }); b.nums = b.nums.filter(function (n) { return n.t < 0.9; });
    if (b.card) {   // a card in the boss scene: dash, three cuts, a finisher; big numbers; screen tint
      var c = b.card; c.t += dt; while (c.n < c.hits.length && c.t >= c.hits[c.n]) { bossHit(b, (c.n === c.hits.length - 1 ? 0.5 : 0.17) * 1500 * (c.cd.slot === 'ULT' ? 1.5 : 1), c.n === c.hits.length - 1); c.n++; }
      if (c.t >= c.end) { b.card = null; b.tint = null; b.hx = 78; }
    }
    if (b.ph === 'rise') { if (b.pt >= 2350) { b.ph = 'brawl1'; b.pt = 0; b.bstart = 0; } }
    else if (b.ph === 'brawl1' || b.ph === 'brawl2') {
      if (!b.card) {
        // walk up and hit the stone hand on our rail
        if (b.hx < 196) b.hx = Math.min(196, b.hx + 260 * dt);
        else { if (b.swing > 0) { var s0 = b.swing; b.swing -= dt; if (s0 > 0.14 && b.swing <= 0.14) bossHit(b, rr(200, 260), false); } b.cd -= dt; if (b.cd <= 0 && b.swing <= 0) { b.han = ['flurry_a', 'flurry_b', 'flurry_c'][Math.floor(rnd() * 3)]; b.swing = 0.36; b.cd = KN.heroCd; } }
        G.cards.forEach(function (cd) { if (cd.v < 1) { cd.v = Math.min(1, cd.v + dt / cd.charge * 1.5); if (cd.v >= 1) cd.readyAt = G.gt; } });
        if (G.gt - G.lastCard > KN.cardGap) { if (G.queue >= 0 && G.cards[G.queue].v >= 1) bossCard(G.queue); else if (G.auto) for (var i = 0; i < G.cards.length; i++) { var cd = G.cards[i]; if (cd.v >= 1 && G.gt - cd.readyAt >= KN.autoDelay) { bossCard(i); break; } } }
      }
      if (!b.card && b.ph === 'brawl1' && (b.hp <= KN.boss.hp * KN.boss.tellAt || b.pt > KN.boss.brawlMax * 1000)) { b.ph = 'tell'; b.pt = 0; b.hx = 78; }
      if (!b.card && b.ph === 'brawl2' && b.hp <= 0) { b.ph = 'finish'; b.pt = 0; }
    } else if (b.ph === 'tell') {
      if (!b.beamHit && 3500 + b.pt >= 4590) { b.beamHit = true; var h = G.hero, d = KN.boss.beam; h.hp -= d; L('hurt', d); b.nums.push({ v: String(d), t: 0, x: 320, y: 420, big: true, red: true }); if (h.hp <= KN.secondWindAt) { h.hp = KN.heroHp; h.flash = 0.5; L('special', 'second_wind'); word('SECOND WIND', '#B8F07C', 1.0); } }
      if (3500 + b.pt >= 5000) { b.ph = 'slump'; b.pt = 0; }
    } else if (b.ph === 'slump') { if (b.pt >= 450) { b.ph = 'brawl2'; b.pt = 0; b.hx = 60; } }
    else if (b.ph === 'finish') {
      if (!b.dead && 5500 + b.pt >= 6700) { b.dead = true; b.hp = 0; L('boss_dead', 'OLD BEACON'); L('kill', 'beacon'); coinsFrom(1000, 260, 24); }
      if (5500 + b.pt >= 8700) { $('boss').style.display = 'none'; G.boss = null; startReward(); }
    }
    if (G.boss) $('bossf').style.width = (100 * b.hp / KN.boss.hp) + '%';
  }
  function drawBoss() {
    var b = G.boss, mt = bossM2t(b);
    BP.hero = function () { return bossHero(b); };
    BP.hp = function () { return b.hp / KN.boss.hp; };
    BX.setTransform(1, 0, 0, 1, 0, 0); M2.render(BP, mt, BX); WD.setTransform(1, 0, 0, 1, 0, 0); WD.fillStyle = '#4A2A1A'; WD.fillRect(0, 720 - KN.boss.lift, 1280, KN.boss.lift); WD.drawImage(BC, 0, -KN.boss.lift);
    if (b.tint) { WD.fillStyle = b.tint; WD.globalAlpha = 0.18; WD.fillRect(0, 0, 1280, 720); WD.globalAlpha = 1; }
    if (PAL[(G.sea - 1) % 2].tint) { WD.fillStyle = PAL[1].tint; WD.fillRect(0, 0, 1280, 720); }
  }
  function bossFx() {
    var b = G.boss, hs = bossHero(b), h = G.hero, x = hs.x * 4, y = (hs.y - 66) * 4 - KN.boss.lift;
    FX.fillStyle = '#140C1C'; FX.fillRect(x - 54, y - 4, 108, 16); FX.fillStyle = h.flash > 0 ? '#FFF4D8' : '#3FBF5F'; FX.fillRect(x - 50, y, Math.round(100 * h.hp / KN.heroHp), 8);
    b.nums.forEach(function (n) { DJ.digits(FX, n.v, n.x, n.y - n.t * 60, n.big ? 12 : 7, n.red ? '#FF5A4A' : '#FFF4D8', n.red ? '#7A1622' : '#FFD23C', true); });
  }

  /* ---------------------------------------------------------------- reward (m6 Sky Tear) + the new card lands */
  function startReward() {
    G.mode = 'reward'; var c = clipOf('m6/sky_tear'); var end = Math.min(c.realDur(), 6200);
    G.reward = { c: c, t: 0, end: end }; DJ.S.list = ['m6/sky_tear']; DJ.setClip('m6/sky_tear'); DJ.S.prev = null; DJ.S.paused = true; DJ.S.t = 0; LAB.style.display = 'block'; $('cards').classList.add('low'); $('hp').classList.add('low');
  }
  function updReward(dtReal) {
    var r = G.reward; r.t += dtReal * G.speed * 1000; DJ.S.t = Math.min(r.t, r.end - 1); if (!DJ.ready && DJ.S.clip) DJ.draw();
    if (r.t >= r.end && !r.landed) {
      r.landed = true; DJ.S.clip = null; LAB.style.display = 'none'; $('cards').classList.remove('low'); $('hp').classList.remove('low');
      var nc = mkCard(KN.newCard); nc.el = G.cards[0].el; G.cards[0] = nc; skin(nc); nc.readyAt = G.gt; nc.el.classList.add('land'); setTimeout(function () { nc.el.classList.remove('land'); }, 600);
      L('reward', 'NEW: ' + nc.word); word('NEW SKILL', '#FFD23C', 1.3); G.coins += 200;
      G.sea++; hud(); G.reward = null;
      // next sea: a new route starts; he marches off the sea wall into the next PIER
      G.hero.x = spotOf(G.wave); G.mode = 'pause'; G.pauseT = 1.0;
    }
  }

  /* ---------------------------------------------------------------- HUD */
  var routeC = $('route').getContext('2d');
  function drawRoute(pos) {
    var c = routeC, w = 232; c.clearRect(0, 0, w, 24); c.imageSmoothingEnabled = false;
    var xs = [12, 62, 112, 162, 216];
    c.fillStyle = '#4A4E7A'; c.fillRect(12, 11, 204, 2);
    c.fillStyle = '#FFD23C'; c.fillRect(12, 11, Math.round(clamp(pos, 0, 4) / 4 * 204), 2);
    xs.forEach(function (x, i) { var done = i <= pos; c.fillStyle = '#05070F'; c.fillRect(x - 5, 6, 10, 12); c.fillStyle = i === 4 ? '#E8402C' : done ? '#FFD23C' : '#8E9CBC'; c.fillRect(x - 4, 7, 8, 10);
      if (i === 4) { c.fillStyle = '#05070F'; c.fillRect(x - 4, 0, 1, 18); c.fillStyle = '#E8402C'; c.fillRect(x - 3, 0, 8, 5); } });
    var hx = 12 + clamp(pos, 0, 4) / 4 * 204; c.fillStyle = '#05070F'; c.fillRect(Math.round(hx) - 4, 2, 9, 9); c.fillStyle = '#FFF4D8'; c.fillRect(Math.round(hx) - 3, 3, 7, 7); c.fillStyle = '#E07A10'; c.fillRect(Math.round(hx) - 3, 3, 7, 3);
  }
  function hud() {
    $('sea').textContent = G.sea; $('wave').textContent = G.wave; var left = 5 - ((G.wave - 1) % 5) - 1;
    $('bin').innerHTML = left > 0 ? 'BOSS IN <i>' + left + '</i>' : '<i>BOSS!</i>';
    if (G.mode !== 'march') drawRoute(placeOf(G.wave));
  }
  var lastHud = {};
  function hudTick() {
    G.cards.forEach(function (cd) { var e = cd.el; e.querySelector('.f').style.width = Math.round(cd.v * 100) + '%';
      var full = cd.v >= 1; e.classList.toggle('full', full); e.classList.toggle('man', !G.auto || G.wave === 1); e.classList.toggle('fin', full && standing().some(isLow)); });
    var h = G.hero; $('hpf').style.width = (100 * clamp(h.hp / KN.heroHp, 0, 1)) + '%'; $('hp').classList.toggle('flash', h.flash > 0);
    $('hpt').textContent = 'HP ' + Math.max(0, Math.round(h.hp));
    if (G.coinsShow !== lastHud.c) { $('coins').textContent = G.coinsShow; lastHud.c = G.coinsShow; }
    // the hand: points at the first full card in the first wave, and in MANUAL
    var hand = $('hand'), show = -1; G.cards.forEach(function (cd, i) { if (show < 0 && cd.v >= 1 && (!G.auto || (G.wave === 1 && rt() < 6))) show = i; });
    if (show >= 0 && (G.mode === 'fight' || G.mode === 'boss')) { hand.style.display = 'block'; hand.style.left = (366 + show * 139 + 70) + 'px'; hand.style.top = (560 - Math.abs(Math.sin(G.gt * 6)) * 12) + 'px'; } else hand.style.display = 'none';
  }
  function drawHand() { var c = $('hand').getContext('2d'), m = ['....XX......', '...XWWX.....', '...XWWX.....', '...XWWXXX...', '...XWWXWWXX.', '.XXXWWXWWXWX', 'XWWXWWWWWWWX', 'XWWWWWWWWWWX', '.XWWWWWWWWX.', '..XWWWWWWWX.', '...XWWWWWX..', '...XXXXXXX..'];
    m.forEach(function (r, y) { for (var x = 0; x < 12; x++) { var ch = r[x]; if (ch === '.') continue; c.fillStyle = ch === 'X' ? '#140C1C' : '#FFF4D8'; c.fillRect(x, y, 1, 1); } }); }

  /* ---------------------------------------------------------------- main loop */
  var last = 0;
  function frame(now) {
    var dtr = last ? Math.min(0.1, (now - last) / 1000) : 0.016; last = now;
    if (G.mode !== 'load') step(dtr);
    render();
    requestAnimationFrame(frame);
  }
  function step(dtr) {
    var dt = dtr * G.speed; G.gt += dt; var h = G.hero;
    if (h.flinch > 0) h.flinch -= dt; if (h.flash > 0) h.flash -= dt;
    if (G.mode === 'fight') updFight(dt);
    else if (G.mode === 'march') updMarch(dt);
    else if (G.mode === 'skill') updSkill(dtr);
    else if (G.mode === 'boss') updBoss(dt);
    else if (G.mode === 'reward') updReward(dtr);
    else if (G.mode === 'pause') { G.pauseT -= dt; if (G.pauseT <= 0) { G.foes = []; startMarch(G.wave + 1, false); } }
    if (G.mode !== 'skill' && G.mode !== 'reward') {
      G.flyers.forEach(function (fl) { fl.t += dt; if (!fl.paid && fl.t > 0.12 && G.view) { fl.paid = true; var s = toScreen(fly(fl).x, fly(fl).y - 30); coinsFrom(s.x, s.y, fl.coins); } });
      G.flyers = G.flyers.filter(function (fl) { return fl.t < 1.4; });
    }
    G.nums.forEach(function (n) { n.t += dt; }); G.nums = G.nums.filter(function (n) { return n.t < 0.75; });
    G.words.forEach(function (w) { w.t += dtr; }); G.words = G.words.filter(function (w) { return w.t < w.life; });
    G.coinsFly.forEach(function (c) { c.t += dtr; if (c.t < 0) return; if (c.t < 0.28) { c.x += c.vx * dtr; c.y += c.vy * dtr; c.vy += 1400 * dtr; } else { var tx = 1180, ty = 44, k = Math.min(1, dtr * 9); c.x += (tx - c.x) * k; c.y += (ty - c.y) * k; if (Math.abs(tx - c.x) + Math.abs(ty - c.y) < 24) { c.done = true; G.coins += c.v; } } });
    G.coinsFly = G.coinsFly.filter(function (c) { return !c.done; });
    if (G.coinsShow < G.coins) G.coinsShow = Math.min(G.coins, G.coinsShow + Math.max(1, Math.ceil((G.coins - G.coinsShow) * 0.2)));
    hudTick();
  }
  function render() {
    if (!HERO) { loadScene(); return; }
    if (G.mode === 'boss') drawBoss(); else if (G.mode !== 'skill' || G.skill.ph !== 'clip') drawWorld();
    drawFx();
  }
  function loadScene() { if (art.width !== 427) { art.width = 427; art.height = 240; } G.camX = 0; paintWorld(427, 240); WD.imageSmoothingEnabled = false; WD.drawImage(art, 0, 0, 1281, 720); }

  /* ---------------------------------------------------------------- fit, buttons, keys */
  function fit() { var s = Math.min(window.innerWidth / 1280, window.innerHeight / 720); stage.style.transform = 'scale(' + s + ')'; stage.style.left = Math.round((window.innerWidth - 1280 * s) / 2) + 'px'; stage.style.top = Math.round((window.innerHeight - 720 * s) / 2) + 'px'; }
  window.addEventListener('resize', fit); fit();
  function setAuto(on) { G.auto = !!on; var b = $('bauto'); b.textContent = G.auto ? 'AUTO' : 'MANUAL'; b.className = 'b' + (G.auto ? ' on' : ''); b.style.background = G.auto ? '' : '#FF8A2C'; return G.auto; }
  function setSpeed(n) { G.speed = n === 2 ? 2 : 1; $('bsp').className = 'b' + (G.speed === 2 ? ' on' : ''); return G.speed; }
  function setSize(n) { G.size = clamp(n | 0, 0, 2); $('bsz').textContent = 'SIZE ' + (G.size + 1); return G.size; }
  $('bauto').onclick = function () { setAuto(!G.auto); };
  $('bsp').onclick = function () { setSpeed(G.speed === 2 ? 1 : 2); };
  $('bsz').onclick = function () { setSize((G.size + 1) % 3); };
  window.addEventListener('keydown', function (e) { if (e.key === '1' || e.key === '2' || e.key === '3') setSize(+e.key - 1); });
  $('bsz').textContent = 'SIZE ' + (KN.size0 + 1);
  drawHand(); drawRoute(0);
  requestAnimationFrame(frame);

  /* ---------------------------------------------------------------- boot: fight starts as soon as the figures exist (engine warms in the background) */
  PE.ready(function () {
    DJ.boot(function () { M2.boot(function () { BEA = M2.list.filter(function (b) { return b.id === 'beacon'; })[0]; BP = Object.create(BEA); BP.scene = function (t) { var o = BEA.scene(t) || {}; o.noMast = true; o.noHud = true; return o; }; BP.text = function () { return []; }; }); });
    HERO = DJ.hero || PE.avatar();
    go(); warmMine(function () {});   // the fight runs at once; sprite variants are made behind it
  });
  /* my own sprite variants (no white tell: every figure is drawn with a streak colour), made before the clock starts so the first 5 s run at full speed */
  function warmMine(done) {
    var jobs = [], ids = POOL.fod.concat(POOL.norm, POOL.elite);
    ids.forEach(function (id) { var h = foeH(id); ['idle', 'walkin', 'hit', 'windup', 'attack', 'tumble'].forEach(function (an) { for (var i = 0; i < len(h, an); i++) { jobs.push([h, an, i, '']); if (id === 'bruiser') jobs.push([h, an, i, 'tint:#7A3FD0:0.35']); } }); });
    ['idle', 'walkin', 'stagger', 'attack', 'flurry_a', 'flurry_b', 'flurry_c'].forEach(function (an) { for (var i = 0; i < len(HERO, an); i++) jobs.push([HERO, an, i, '', '#5FD4FF']); });
    var i = 0; (function stepW() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 40) { var j = jobs[i++]; DJ.spr(j[0], j[1], j[2], j[0] !== HERO, j[4] || '#FF5A4A', j[3]); } if (i < jobs.length) setTimeout(stepW, 0); else done(); })();
  }
  function go() {
    G.cards = KN.cards.map(mkCard); buildCards();
    spawnWave(1);
    // OPENING, mid-swing: the hero is in a flurry, an enemy is already flying
    G.flyers.push({ h: foeH('recruit'), x: 262, y: 0, vx: 380, vy: -380, t: 0.16, coins: 4, paid: false });
    G.hero.anim = 'flurry_b'; G.hero.swing = 0.2; G.hero.cd = 0.5; G.hero.n = 1;
    t0r = performance.now(); started = true; G.mode = 'fight'; L('wave', 1); hud();
    window.CORE2.ready = true;
  }

  window.CORE2 = { ready: false,
    state: function () { return { mode: G.mode, t: rt(), gt: G.gt, wave: G.wave, sea: G.sea, place: PLACES[placeOf(G.wave)], coins: G.coins, hp: Math.round(G.hero.hp), foes: alive().map(function (f) { return { id: f.id, hp: Math.round(f.hp), max: f.hpMax, st: f.st }; }),
      cards: G.cards.map(function (c) { return { word: c.word, v: +c.v.toFixed(2), fired: c.fired }; }), boss: G.boss ? { ph: G.boss.ph, hp: Math.round(G.boss.hp) } : null, size: G.size + 1, heroPct: Math.round(58 / (720 / KN.sizes[G.size].k) * 1000) / 10, auto: G.auto, speed: G.speed, engine: !!DJ.ready }; },
    tap: tap, auto: setAuto, speed: setSpeed, size: function (n) { return setSize(n - 1) + 1; }, log: function () { return LOG.slice(); },
    split: function () { return KN.cards.concat([KN.newCard]).map(function (cd) { var c = clipOf(cd.key); return { key: cd.key, real: Math.round(c.realDur()), kills: c.kills.map(function (k) { return Math.round(c.realOf(k)); }), split: splitAt(c) }; }); }
  };
})();
