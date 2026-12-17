/* THE KIT'S TEST SCENE: thirty seconds of the game built only from kit.js.
   Tap the coin (Beli flies to the counter, a lucky tap pays five times), fill the ring, press ROLL, and the light climbs
   rarity by rarity. Every rarity has its own size of show: the ladder from a small pop to the whole screen breaking.
   Rarities, colours, chances, fruits and sounds are the game's own (docs/redesign/v3/rolls5/logic.js). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, R = K.rnd, lerp = K.lerp, E = K.ease;
  var C = [640, 318];
  var RAR = [['COMMON', '#AAB2BE', 53.9], ['UNCOMMON', '#50D76E', 25], ['RARE', '#3C96FF', 14], ['EPIC', '#AF5AFF', 5], ['LEGENDARY', '#FFB428', 1.5], ['MYTHICAL', '#FF3C6E', 0.5], ['SECRET', '#FFFFFF', 0.1]];
  var FRUIT = ['BOMB FRUIT', 'FLOWER FRUIT', 'ICE FRUIT', 'FLAME FRUIT', 'DARKNESS FRUIT', 'LIGHTNING FRUIT', 'SUN GOD FRUIT'], DMG = [12, 22, 36, 58, 92, 124, 156];
  var ODDS = ['1 IN 2', '1 IN 4', '1 IN 7', '1 IN 20', '1 IN 67', '1 IN 200', '1 IN 1,000'], SELL = [60, 140, 400, 1200, 6000, 30000, 0], BONUS = [0, 0, 150, 400, 2500, 12000, 100000];
  var SC = [0.75, 0.84, 0.94, 1, 1.12, 1.26, 1.335], D = [250, 290, 350, 440, 560, 760];
  var TIER = [[['reveal_low', .5, 1, 0]], [['reveal_low', .5, 1.12, 0], ['ding', .3, 1, .05]], [['reveal_rare', .5, 1, 0]], [['reveal_epic', .7, 1, 0]],
    [['reveal_legend', .8, 1, 0], ['glory', .4, 1, .2]], [['reveal_mythic', .9, 1, 0], ['horn', .4, 1, .9]], [['hit', .9, 1, 0], ['fanfare', .85, 1, .12]]];
  var S = { beli: 0, gauge: 2, taps: 0, busy: false, mode: 'coin', have: -1, rolls: 0, next: -1, seq: [2, 0, 1, 3, 0, 4], started: false };
  var I = { x: C[0], y: C[1], s: 1, kick: 0, trem: 0, ang: 0, vel: 0, coinA: 1, fs: 1, fx: C[0], fy: C[1], fruitA: 0, darkA: 0, fkick: 0 };
  var coinEl = $('coin'), fruitEl = $('fruit'), darkEl = $('fruitDark'), pips = [], counter, orb = null, halo, haloRays, sunRays = [], MUSIC = .3, coinFrames = [], spinFrames = [];

  // ---------- pictures and sounds
  var pics = { glow: 'sprites/glow.png', spark: 'sprites/spark.png', rays: 'sprites/rays.png', ring: 'sprites/ring.png', puff: 'sprites/puff.png', shard: 'sprites/shard.png', streak: 'sprites/streak.png' }, i;
  for (i = 0; i < 24; i++) pics['big' + i] = 'coin/big_' + (i < 10 ? '0' : '') + i + '.png';
  for (i = 0; i < 16; i++) pics['spin' + i] = 'coin/spin_' + (i < 10 ? '0' : '') + i + '.png';
  for (i = 0; i < 7; i++) pics['fruit' + i] = 'art/fruit_' + i + '.webp';
  var sfx = {}; ['ui_tap', 'coins', 'ding', 'slam', 'hit', 'unlock', 'horn', 'roll_start', 'ring_lock', 'hum', 'heartbeat', 'cut', 'drum', 'fanfare', 'glory', 'luck_on', 'music', 'reveal_low', 'reveal_rare', 'reveal_epic', 'reveal_legend', 'reveal_mythic', 'ignite']
    .forEach(function (k) { sfx[k] = 'sfx/' + k + '.webm'; });
  K.sounds(sfx); K.onSound = function (k) { if (k === 'music' && S.started) K.loop('music', MUSIC, 1, 2.5); };
  $('bg').style.backgroundImage = 'url(art/harbour.jpg)';

  // ---------- the frame fits the window
  function fit() {
    var devH = $('dev').offsetHeight + 14, w = window.innerWidth, h = window.innerHeight - devH, k = Math.min(w / 1280, h / 720);
    $('frame').style.width = 1280 * k + 'px'; $('frame').style.height = 720 * k + 'px'; $('stage').style.transform = 'scale(' + k + ')';
  }
  window.addEventListener('resize', fit);
  function pos(el) { var r = el.getBoundingClientRect(), o = K.over.getBoundingClientRect(); return [(r.left + r.width / 2 - o.left) / o.width * 1280, (r.top + r.height / 2 - o.top) / o.height * 720]; }

  K.load(pics).then(function () {
    for (var i = 0; i < 24; i++) coinFrames.push(K.img['big' + i]); for (i = 0; i < 16; i++) spinFrames.push(K.img['spin' + i]);
    $('beliI').src = pics.spin2;
    K.setup({ world: $('world'), over: $('over'), text: $('text'), flash: $('flash'), dim: $('dim'), barTop: $('barT'), barBottom: $('barB'), back: $('fxBack'), add: $('fxAdd'), top: $('fxTop') });
    fit(); build(); K.onTick(tick);
  });

  function build() {
    // depth: the painting slides a little; the lights in front of it slide more
    K.parallax([{ el: $('bg'), depth: 14 }, { el: $('inst'), depth: -5 }, { el: $('pips'), depth: -5 }, { el: $('hud'), depth: -9 }]);
    // the ring of ten under the coin
    for (var i = 0; i < 10; i++) {
      var a = (152 - i * (124 / 9)) * Math.PI / 180, el = document.createElement('div'); el.className = 'pip';
      var p = [C[0] + Math.cos(a) * 214, C[1] + Math.sin(a) * 214]; el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px'; el.style.transform = 'rotate(' + (a * 180 / Math.PI - 90) + 'deg)';
      $('pips').appendChild(el); pips.push({ el: el, p: p });
    }
    counter = K.counter($('beliN'), 0);
    // light that is always there: the sun's shafts, the halo behind the coin
    sunRays.push(K.light({ layer: 'back', sprite: 'rays', color: '#FFD9A0', x: 1068, y: 378, s0: 980, a: .2, vr: 2.2 }));
    sunRays.push(K.light({ layer: 'back', sprite: 'rays', color: '#FFB070', x: 1068, y: 378, s0: 760, a: .16, vr: -3.1 }));
    K.light({ layer: 'back', sprite: 'glow', color: '#FFE2A8', x: 1068, y: 378, s0: 420, a: .35 });
    halo = K.light({ layer: 'back', sprite: 'glow', color: '#FFD070', x: C[0], y: C[1], s0: 560, a: .32 });
    haloRays = K.light({ layer: 'back', sprite: 'rays', color: '#FFE9A8', x: C[0], y: C[1], s0: 640, a: .16, vr: 7 });
    K.lantern = K.light({ layer: 'back', sprite: 'glow', color: '#FFB84A', x: 200, y: 190, s0: 220, a: .5 });
    gauge(); feedLoop();
    // buttons
    K.button($('roll'), function () { if (!S.busy && S.gauge >= 10) roll(S.next >= 0 ? S.next : pick()); }, { sparks: 16, sound: 'roll_start', vol: .5 });
    $('coinHit').addEventListener('pointerdown', function (ev) { ev.preventDefault(); tapCoin(K.pt(ev)); });
    $('start').addEventListener('pointerdown', function () {
      K.wake(); S.started = true; K.loop('music', MUSIC, 1, 2.5); var el = $('start');
      K.tw(350, function (e) { el.style.opacity = 1 - e; }).then(function () { el.remove(); });
    });
    $('stage').addEventListener('pointerdown', function () { if (S.mode === 'climb') K.fast = 3.2; });       // a veteran can hurry the climb
    RAR.forEach(function (r, n) { var b = document.createElement('button'); b.textContent = r[0]; b.style.borderColor = r[1]; b.onclick = function () { if (S.busy || !S.started) return; S.gauge = 10; gauge(); roll(n); }; $('devR').appendChild(b); });
    $('devSlow').onclick = function () { K.user = K.user === 1 ? .25 : 1; this.classList.toggle('act', K.user !== 1); };
    $('devMute').onclick = function () { K.mute(!K.muted); this.classList.toggle('act', K.muted); };
  }

  // ---------- every frame: the coin turns in real 3D (24 rendered frames), everything breathes, the sea glitters
  var acc = { glint: 0, dust: 0, ready: 0 };
  function tick(dt, t) {
    var s = dt / 1000;
    I.ang += I.vel * s; I.vel *= Math.exp(-s * 2.6);
    if (Math.abs(I.vel) < 2.2 && S.mode === 'coin') { var rest = Math.round(I.ang / Math.PI) * Math.PI; I.ang += (rest - I.ang) * Math.min(1, s * 5); }
    var a = I.ang + Math.sin(t / 1500) * .26, f = Math.round((((a % Math.PI) + Math.PI) % Math.PI) / Math.PI * 24) % 24;
    if (coinEl._f !== f && coinFrames[f]) { coinEl._f = f; coinEl.src = coinFrames[f].src; }
    I.kick *= Math.exp(-s * 9); I.fkick *= Math.exp(-s * 7);
    var bob = Math.sin(t / 950) * 7, tx = R(-1, 1) * I.trem, ty = R(-1, 1) * I.trem;
    coinEl.style.opacity = I.coinA; coinEl.style.transform = 'translate(' + (I.x + tx) + 'px,' + (I.y + bob + ty) + 'px) scale(' + (I.s * (1 + I.kick)) + ')';
    var ft = 'translate(' + (I.fx + tx) + 'px,' + (I.fy + bob * .7 + ty) + 'px) scale(' + (I.fs * (1 + I.fkick)) + ') rotate(' + (Math.sin(t / 1300) * 3) + 'deg)';
    fruitEl.style.opacity = I.fruitA; fruitEl.style.transform = ft; darkEl.style.opacity = I.darkA; darkEl.style.transform = ft;
    // the halo breathes; it is hotter when a roll is ready
    var rdy = S.gauge >= 10 && !S.busy ? 1 : 0; acc.ready += (rdy - acc.ready) * Math.min(1, s * 4);
    var show = S.mode === 'coin' ? 1 : 0;
    halo.a = show * (.30 + .08 * Math.sin(t / 700) + acc.ready * .28); halo.s0 = 560 + acc.ready * 120; haloRays.a = show * (.14 + acc.ready * .30); haloRays.vr = 7 + acc.ready * 22;
    var dk = 1 - Math.min(1, (parseFloat($('dim').style.opacity) || 0) * 1.5); sunRays[0].a = .2 * dk; sunRays[1].a = .16 * dk;
    K.lantern.a = .42 + .1 * Math.sin(t / 130) * Math.sin(t / 370) + R(0, .05);
    // glitter on the water, in the sun's path most of all
    acc.glint += dt; while (acc.glint > 70) { acc.glint -= 70; var onPath = Math.random() < .6;
      K.p({ layer: 'back', img: K.tint('spark', onPath ? '#FFF1C8' : '#CFF4FF'), x: onPath ? 1068 + R(-70, 70) * R(.3, 1) : R(520, 1280), y: R(446, 700), life: R(500, 1300), s0: 2, s1: R(10, onPath ? 30 : 18), a: R(.5, 1), fin: .4, fout: .5, rot: R(0, 90) }); }
    // dust in the evening light
    acc.dust += dt; while (acc.dust > 260) { acc.dust -= 260;
      K.p({ layer: 'add', img: K.tint('glow', '#FFE2B0'), x: R(0, 1280), y: R(120, 720), vx: R(-14, 22), vy: R(-26, -8), life: R(3500, 7000), s0: R(5, 12), s1: R(3, 8), a: R(.25, .6), fin: .3, fout: .4 }); }
  }

  function gauge() {
    for (var i = 0; i < 10; i++) pips[i].el.classList.toggle('on', i < S.gauge);
    var left = Math.max(0, 10 - S.gauge), b = $('roll'); b.classList.toggle('on', left === 0 && !S.busy); b.classList.toggle('off', left > 0 || S.busy);
    $('rollT').textContent = S.busy ? 'ROLLING' : left === 0 ? 'ROLL!' : 'TAP THE COIN'; $('rollS').textContent = S.busy ? 'TAP ANYWHERE TO HURRY' : left === 0 ? 'A FRUIT IS WAITING' : left + ' MORE TO ROLL';
  }

  // ---------- TAP: more than a tap should give, and never the same twice
  function tapCoin(pt) {
    if (S.busy || !S.started || S.mode !== 'coin') return;
    K.wake(); S.taps++;
    var mult = 1; if (S.taps === 1) mult = 5; else if (S.taps > 4 && Math.random() < 1 / 40) mult = 50; else if (Math.random() < 1 / 6) mult = 5;
    var gain = Math.round(R(22, 38)) * mult, n = mult === 1 ? Math.round(R(5, 8)) : mult === 5 ? 18 : 46, to = pos($('beliI')), each = gain / n;
    I.kick = mult > 1 ? .22 : .12; I.vel += mult > 1 ? 16 : 6.5;
    K.snd('ui_tap', .4, R(.92, 1.1)); K.snd('coins', mult > 1 ? .5 : .22, R(.95, 1.1)); K.buzz(mult > 1 ? [20, 30, 40] : 10);
    K.burst({ layer: 'add', x: pt[0], y: pt[1], n: mult > 1 ? 30 : 11, color: '#FFE9A8', speed: [180, mult > 1 ? 760 : 460], life: [300, 700], size: [12, mult > 1 ? 38 : 26] });
    K.fly({ frames: spinFrames, from: [C[0] + R(-40, 40), C[1] + R(-40, 40)], to: to, n: n, size: 46, spread: mult > 1 ? 210 : 130, ms: 560,
      onHit: function (i) { counter.add(each); K.snd('ui_tap', .13, 1.25 + i / n * .55); K.burst({ layer: 'add', x: to[0], y: to[1], n: 3, color: '#FFE27A', speed: [60, 200], life: [200, 420], size: [8, 18] }); } });
    if (mult === 1) K.pop('+' + gain, { x: pt[0] + R(-30, 30), y: pt[1] - 60, size: 40 });
    else if (mult === 5) {
      K.freeze(70); K.shake(8); K.snd('slam', .6); K.ring(C[0], C[1], '#FFE27A', 620, 520);
      K.pop('LUCKY TAP  x5', { x: C[0], y: C[1] - 190, size: 62, color: '#FFFFFF', stroke: '#B85A00', ms: 1100, rise: 40 }); K.pop('+' + gain, { x: pt[0], y: pt[1] - 50, size: 48 });
    } else {
      K.freeze(130); K.shake(18); K.flash('#FFD070', .45, 500); K.snd('hit', .8); K.snd('glory', .45, 1, .15); K.ring(C[0], C[1], '#FFFFFF', 900, 700); K.ring(C[0], C[1], '#FFC440', 640, 560);
      var sl = K.slam('JACKPOT  x50', { x: C[0], y: 130, size: 92, color: '#FFE27A', stroke: '#7A3A04', glow: '#FFB428', hit: function () { K.shake(5); } }); K.wait(1500).then(function () { sl.out(); });
      rain(40);
    }
    var add = mult > 1 ? 2 : 1, was = S.gauge; S.gauge = Math.min(10, S.gauge + add);
    for (var g = was; g < S.gauge; g++) { K.burst({ layer: 'add', x: pips[g].p[0], y: pips[g].p[1], n: 8, color: '#FFE27A', speed: [80, 260], life: [250, 520], size: [10, 22] }); K.snd('ring_lock', .22, .8 + g * .055, (g - was) * .07); }
    gauge();
    if (was < 10 && S.gauge >= 10) { K.snd('unlock', .5, 1, .1); K.shake(4); K.ring(640, 646, '#FFE27A', 620, 600); K.pop('ROLL READY!', { x: 640, y: 560, size: 46, color: '#FFFFFF', stroke: '#B85A00', ms: 900, rise: 30 }); K.buzz([15, 40, 30]); }
  }
  function rain(n) {             // coins from the sky, over everything, the HUD too
    for (var i = 0; i < n; i++) K.p({ layer: 'top', frames: spinFrames, fps: R(20, 34), f0: Math.floor(R(0, 16)), x: R(20, 1260), y: R(-260, -30), vx: R(-40, 40), vy: R(300, 620), g: 900, life: R(1500, 2300), s0: R(34, 66), s1: 50, a: 1, fin: 0, fout: .12, rot: R(-30, 30), vr: R(-90, 90), delay: R(0, 900) });
  }
  function pick() {
    if (S.seq.length) return S.seq.shift();
    var x = Math.random() * 100, acc = 0; for (var i = 0; i < 7; i++) { acc += RAR[i][2]; if (x < acc) return i; } return 0;
  }

  // ---------- the HUD can leave the picture and come back (the frame breaks for the big ones)
  var hudOut = 0;
  function hud(out, ms, far) {
    var a = hudOut, b = out ? 1 : 0, d = far || 260;
    return K.tw(ms || 380, function (e) { hudOut = lerp(a, b, e);
      $('slot').style.transform = 'translate(' + (-hudOut * d * .6) + 'px,' + (-hudOut * d) + 'px) rotate(' + (-hudOut * (far ? 24 : 0)) + 'deg)';
      $('beli').style.transform = 'translate(' + (hudOut * d * .6) + 'px,' + (-hudOut * d) + 'px) rotate(' + (hudOut * (far ? 20 : 0)) + 'deg)';
      $('roll').style.transform = 'translateY(' + (hudOut * d) + 'px) rotate(' + (hudOut * (far ? -9 : 0)) + 'deg) scale(var(--press,1))';
      $('feed').style.transform = 'translateX(' + (hudOut * 560) + 'px)'; $('pips').style.opacity = 1 - hudOut;
    }, out ? E.in : E.back);
  }

  // ---------- ROLL: the peak is the wait
  function setOrb(col, n) {
    if (orb) orb.forEach(function (q) { q.dead = true; });
    orb = [K.light({ layer: 'back', sprite: 'rays', color: col, x: C[0], y: C[1], s0: 520 + n * 80, a: .16 + n * .07, vr: 20 + n * 16 }),
      K.light({ layer: 'back', sprite: 'glow', color: col, x: C[0], y: C[1], s0: 380 + n * 46, a: .85 }),
      K.light({ layer: 'add', sprite: 'glow', color: '#FFFFFF', x: C[0], y: C[1], s0: 120 + n * 8, a: .95 })];
  }
  async function roll(res) {
    S.busy = true; S.mode = 'climb'; S.rolls++; S.next = -1; K.fast = 1; gauge();
    K.loop('music', MUSIC * .35, 1, .4);
    // the ring pours into the coin
    for (var g = 9; g >= 0; g--) (function (g) { K.wait((9 - g) * 28).then(function () { pips[g].el.classList.remove('on'); K.p({ layer: 'add', img: K.tint('spark', '#FFE27A'), x: pips[g].p[0], y: pips[g].p[1], vx: (C[0] - pips[g].p[0]) * 3.4, vy: (C[1] - pips[g].p[1]) * 3.4, life: 300, s0: 34, s1: 8, a: 1 }); }); })(g);
    S.gauge = 0; I.vel = 46;
    await K.tw(520, function (e) { I.s = lerp(1, .5, e); I.trem = e * 4; }, E.in);
    K.flash('#FFFFFF', .5, 260); K.ring(C[0], C[1], '#FFFFFF', 520, 420); I.coinA = 0; I.s = 1; I.trem = 0; K.shake(5);
    fruitEl.src = K.img['fruit' + res].src; darkEl.src = fruitEl.src; I.fx = C[0]; I.fy = C[1]; I.fs = 1; I.fruitA = 0; I.darkA = 0;
    K.dim(.42, 300);
    // the climb: one colour per step, and at each step nobody knows if it stops here
    for (var n = 0; n <= res && n < 6; n++) {
      var col = RAR[n][1]; setOrb(col, n);
      K.ring(C[0], C[1], col, 420 + n * 90, 460, 'back'); K.ring(C[0], C[1], col, 300 + n * 60, 380);
      K.burst({ layer: 'add', x: C[0], y: C[1], n: 8 + n * 5, color: col, speed: [200, 520 + n * 90], life: [300, 650], size: [12, 26 + n * 3] });
      K.snd('ring_lock', .5, SC[n]); K.loop('hum', .16 + n * .07, SC[n], .1); K.shake(1.5 + n * 1.3); K.buzz(10 + n * 6); K.dim(.42 + n * .07, 200);
      I.trem = 1 + n * 1.5;
      var hold = D[n] * (n === res ? 1.35 : 1), t0 = K.t, glow = orb[1], core = orb[2], base = glow.s0;
      while (K.t - t0 < hold) { var p = (K.t - t0) / hold; glow.s0 = base * (1 - .22 * p + .05 * Math.sin(K.t / (40 - n * 4))); core.s0 = (120 + n * 8) * (1 + .5 * p); await K.wait(16);
        if (Math.random() < .25 + n * .08) { var an = R(0, 6.283), rr = R(230, 330); K.p({ layer: 'add', img: K.tint('streak', col), x: C[0] + Math.cos(an) * rr, y: C[1] + Math.sin(an) * rr, vx: -Math.cos(an) * rr * 3.2, vy: -Math.sin(an) * rr * 3.2, life: 300, s0: 70, s1: 20, sx: .5, rot: an * 180 / Math.PI + 90, a: .9, fout: .3 }); } }
      if (n === 5 && res === 6) return secret();
    }
    K.loop('hum', 0, 1, .05); I.trem = 0; K.fast = 1; S.mode = 'reveal';
    await K.wait(res >= 3 ? 200 : 90);        // one beat of nothing
    reveal(res);
  }

  function showFruit() { I.fruitA = 1; I.darkA = 0; if (orb) orb.forEach(function (q) { q.dead = true; }); orb = null; }
  function nameAndTag(r, y, size, slam) {
    var col = RAR[r][1], tag = $('tag'), h;
    if (slam) h = K.slam(FRUIT[r], { x: 640, y: y, size: size, color: '#FFFFFF', stroke: r === 6 ? '#B85A00' : '#0A1024', glow: col, stagger: r >= 4 ? 70 : 34,
      hit: function (i, n) { K.shake(r >= 4 ? 6 : 2.5); if (r >= 4) { K.snd('slam', .32, .9 + i * .03); K.buzz(12); } } });
    else { h = K.slam(FRUIT[r], { x: 640, y: y, size: size, color: '#FFFFFF', stroke: '#0A1024', stagger: 0, from: 1.5 }); }
    tag.textContent = RAR[r][0] + '  ·  ' + ODDS[r]; tag.style.color = col === '#FFFFFF' ? '#FFE27A' : col; tag.style.borderColor = tag.style.color; tag.style.top = (y + size * .5 + 38) + 'px';
    K.tw(240, function (e) { tag.style.opacity = e; tag.style.transform = 'translate(-50%,-50%) scale(' + lerp(.6, 1, e) + ')'; }, E.back, slam ? FRUIT[r].length * (r >= 4 ? 70 : 34) + 120 : 140);
    return h;
  }
  async function reveal(r) {
    var col = RAR[r][1], big = r >= 4;
    TIER[r].forEach(function (c) { K.snd(c[0], c[1], c[2], c[3]); });
    if (big) { hud(true, 300); K.bars(true, 260); }
    if (r >= 3) K.freeze(r >= 5 ? 110 : 70);
    showFruit(); I.fs = big ? 1.18 : 1; I.fkick = .12 + r * .06;
    // the ladder: each step up adds a layer, nothing below it is taken away
    K.burst({ layer: 'add', x: C[0], y: C[1], n: 8, sprite: 'puff', color: col, speed: [60, 220], life: [400, 800], size: [50, 110], grow: 1.6, a: .5 });
    if (r >= 1) K.burst({ layer: 'add', x: C[0], y: C[1], n: 16 + r * 14, color: col, speed: [240, 620 + r * 150], life: [450, 1000 + r * 120], size: [12, 26 + r * 5], g: 260 });
    if (r >= 2) { K.flash(col, .28 + r * .07, 300 + r * 60); K.ring(C[0], C[1], col, 620 + r * 150, 520 + r * 40); K.shake(3 + r * 3.2); K.buzz([20 + r * 10]); }
    var lights = [K.light({ layer: 'back', sprite: 'glow', color: col, x: C[0], y: C[1], s0: 520 + r * 60, a: r >= 2 ? .7 : .4 })];
    if (r >= 3) lights.push(K.light({ layer: 'back', sprite: 'rays', color: col, x: C[0], y: C[1], s0: 820 + r * 110, a: .55, vr: 14 }));
    if (r >= 4) { lights.push(K.light({ layer: 'back', sprite: 'rays', color: '#FFFFFF', x: C[0], y: C[1], s0: 1180, a: .3, vr: -9 })); K.slow(.3, 480); K.ring(C[0], C[1], '#FFFFFF', 1300, 800); K.dim(.55, 200); K.wait(160).then(function () { rain(26); }); }
    else K.dim(r >= 2 ? .42 : .2, 200);
    if (r >= 5) {
      for (var b = 0; b < 8; b++) (function (b) { K.wait(b * 85 + R(0, 50)).then(function () { var an = R(0, 6.283); K.bolt(C[0], C[1], C[0] + Math.cos(an) * 760, C[1] + Math.sin(an) * 520, col, 280, 3.5); K.flash(col, .14, 140); K.shake(7); }); })(b);
      K.wait(240).then(function () { K.flash('#FFFFFF', .6, 420); K.ring(C[0], C[1], col, 1500, 900); });
      var emb = K.onTick(function () { if (Math.random() < .6) K.p({ layer: 'add', img: K.tint('shard', Math.random() < .5 ? col : '#FFD0A0'), x: R(0, 1280), y: 740, vx: R(-50, 50), vy: R(-420, -160), life: R(1400, 2600), s0: R(8, 20), s1: 4, vr: R(-200, 200), a: .9, fout: .5 }); });
      K.wait(2600).then(function () { K.offTick(emb); });
    }
    var h = nameAndTag(r, big ? 118 : 96, [44, 46, 58, 66, 80, 80][r], r >= 2);
    if (big) feed('YOU', r, true);
    await K.wait([1000, 1150, 1500, 1800, 2700, 3200][r]);
    await leave(r, h, lights);
  }
  async function leave(r, h, lights) {
    var col = RAR[r][1], big = r >= 4, tag = $('tag');
    h.out(220); K.tw(200, function (e) { tag.style.opacity = 1 - e; });
    if (big) { K.bars(false, 300); await hud(false, 420); }
    K.dim(0, 400); lights.forEach(function (q) { K.tw(350, function (e) { q.a *= (1 - e); }).then(function () { q.dead = true; }); });
    if (r > S.have) {                         // better than what you hold: it flies to YOUR FRUIT
      var to = pos($('slotPic')), x0 = I.fx, y0 = I.fy, s0 = I.fs;
      await K.tw(460, function (e) { I.fx = lerp(x0, to[0], e); I.fy = lerp(y0, to[1], e) - Math.sin(e * Math.PI) * 60; I.fs = lerp(s0, .27, e); }, E.io);
      I.fruitA = 0; S.have = r; $('slotImg').src = K.img['fruit' + r].src; $('slotImg').style.display = 'block'; $('slotN').textContent = FRUIT[r]; $('slotR').textContent = RAR[r][0] + '  ·  +' + DMG[r] + '% DAMAGE'; $('slotR').style.color = col === '#FFFFFF' ? '#FFE27A' : col; $('slotPic').style.borderColor = $('slotR').style.color;
      K.ring(to[0], to[1], col, 300, 420); K.burst({ layer: 'add', x: to[0], y: to[1], n: 16, color: col, speed: [120, 380], life: [300, 600], size: [10, 24] }); K.snd('ding', .35, 1.1); K.shake(3);
      K.pop('+' + DMG[r] + '% DAMAGE', { x: to[0] + 150, y: to[1] + 90, size: 36, color: '#FFFFFF', stroke: '#0A1024', ms: 1100, rise: 30 });
    } else {                                  // weaker: it turns into Beli, which flies to the counter
      var cto = pos($('beliI')), each = SELL[r] / 10;
      K.tw(200, function (e) { I.fs = lerp(1, .2, e); I.fruitA = 1 - e; }, E.in); K.burst({ layer: 'add', x: C[0], y: C[1], n: 14, color: col, speed: [120, 420], life: [300, 600], size: [10, 24] });
      K.pop('SOLD  +' + SELL[r], { x: C[0], y: C[1] - 40, size: 42 }); K.snd('coins', .35);
      K.fly({ frames: spinFrames, from: C, to: cto, n: 10, size: 44, onHit: function (i) { counter.add(each); K.snd('ui_tap', .13, 1.3 + i * .05); } });
      await K.wait(260);
    }
    if (BONUS[r]) { var bt = pos($('beliI')), n = r >= 4 ? 30 : 12, ea = BONUS[r] / n; K.fly({ frames: spinFrames, from: C, to: bt, n: n, size: 48, spread: 220, onHit: function (i) { counter.add(ea); K.snd('ui_tap', .12, 1.2 + i / n * .6); } }); K.pop('+' + K.fmt(BONUS[r]) + ' BELI', { x: C[0], y: C[1] + 150, size: 44, ms: 1000 }); }
    I.coinA = 0; I.s = .4; I.x = C[0]; I.y = C[1]; S.mode = 'coin'; I.vel = 20;
    K.tw(420, function (e) { I.coinA = Math.min(1, e * 2); I.s = lerp(.4, 1, e); }, E.back);
    K.loop('music', MUSIC, 1, 1.2); S.busy = false; S.gauge = 2; gauge();
    for (var g = 0; g < 2; g++) K.burst({ layer: 'add', x: pips[g].p[0], y: pips[g].p[1], n: 6, color: '#FFE27A', speed: [60, 220], life: [250, 500], size: [10, 20] });
  }

  // ---------- SECRET: the light refuses to stop, the screen goes dark, the frame breaks
  async function secret() {
    S.mode = 'reveal'; K.fast = 1; var blk = $('black'), cracks = [];
    K.snd('cut', .8); K.loop('hum', 0, 1, .05); K.loop('music', 0, 1, .1); I.trem = 0;
    if (orb) orb.forEach(function (q) { q.dead = true; }); orb = null;
    await K.tw(120, function (e) { blk.style.opacity = e; }, E.in);
    hud(true, 10, 900); K.dim(.6, 10);
    var core = K.light({ layer: 'add', sprite: 'glow', color: '#FFFFFF', x: C[0], y: C[1], s0: 30, a: .0 });
    // four heartbeats in the dark
    var beats = [550, 900, 1700, 2000], t0 = K.t;
    for (var i = 0; i < beats.length; i++) { await K.wait(beats[i] - (K.t - t0)); K.snd('heartbeat', .9, 1); K.buzz(40); K.ring(C[0], C[1], '#FFFFFF', 700 + i * 160, 620, 'add', .35); core.a = .5 + i * .12; core.s0 = 40 + i * 26; K.shake(2 + i); }
    await K.wait(2600 - (K.t - t0)); K.snd('ignite', .6);
    // the dark cracks, one drum at a time, over everything
    var drums = [3200, 3550, 3720, 4100, 4400, 4570, 4800, 4920, 5020, 5100];
    for (i = 0; i < drums.length; i++) {
      await K.wait(drums[i] - (K.t - t0)); var an = i * 2.39996 + R(-.3, .3), ex = C[0] + Math.cos(an) * 900, ey = C[1] + Math.sin(an) * 620;
      K.bolt(C[0], C[1], ex, ey, '#FFD98A', 5300 - drums[i] + 250, 2.6); K.snd('drum', .55 + i * .04, .9 + i * .03); K.shake(5 + i * 1.6); K.buzz(25); K.flash('#FFE9B0', .06 + i * .018, 120);
      core.s0 = 150 + i * 34; core.a = 1;
    }
    await K.wait(5200 - (K.t - t0));
    // the hit
    TIER[6].forEach(function (c) { K.snd(c[0], c[1], c[2], c[3]); }); K.buzz([60, 40, 120]);
    core.dead = true; blk.style.opacity = 0; K.freeze(150); K.flash('#FFFFFF', 1, 900); K.shake(30, 1.6); K.bars(true, 10); K.dim(.5, 10);
    fruitEl.src = K.img.fruit6.src; showFruit(); I.fs = 1.24; I.fkick = .5; K.slow(.3, 650);
    var lights = [K.light({ layer: 'back', sprite: 'glow', color: '#FFE9B0', x: C[0], y: C[1], s0: 980, a: .9 }), K.light({ layer: 'back', sprite: 'rays', color: '#FFD27A', x: C[0], y: C[1], s0: 1700, a: .75, vr: 12 }), K.light({ layer: 'back', sprite: 'rays', color: '#FFFFFF', x: C[0], y: C[1], s0: 1250, a: .5, vr: -18 })];
    [0, 180, 380].forEach(function (d, k) { K.wait(d).then(function () { K.ring(C[0], C[1], k === 1 ? '#FFD27A' : '#FFFFFF', 1500, 900); }); });
    K.burst({ layer: 'add', x: C[0], y: C[1], n: 120, color: '#FFE9B0', speed: [300, 1500], life: [700, 1900], size: [14, 52], g: 200 });
    K.burst({ layer: 'add', x: C[0], y: C[1], n: 40, sprite: 'streak', color: '#FFFFFF', speed: [900, 1900], life: [300, 600], size: [90, 200], grow: .6, align: true, drag: 1, sx: .35 });
    rain(70); K.wait(900).then(function () { rain(50); });
    var emb = K.onTick(function () { if (Math.random() < .7) K.p({ layer: 'add', img: K.tint('shard', Math.random() < .5 ? '#FFD27A' : '#FFFFFF'), x: R(0, 1280), y: 740, vx: R(-50, 50), vy: R(-460, -180), life: R(1400, 2800), s0: R(8, 22), s1: 4, vr: R(-200, 200), a: .9, fout: .5 }); });
    await K.wait(500);
    var h = nameAndTag(6, 118, 92, true);
    await K.wait(1900);
    // the whole server is told, and paid
    var ban = $('banner'); ban.textContent = 'SERVER LUCK x2  ·  5:00  ·  FOR EVERYONE HERE'; ban.style.top = '628px'; K.snd('luck_on', .5);
    K.tw(320, function (e) { ban.style.opacity = e; ban.style.transform = 'translate(-50%,-50%) scale(' + lerp(.5, 1, e) + ')'; }, E.back); K.ring(640, 628, '#FFE27A', 900, 600); K.shake(6);
    feed('YOU', 6, true);
    await K.wait(2600);
    K.offTick(emb); K.tw(260, function (e) { ban.style.opacity = 1 - e; });
    await leave(6, h, lights);
  }

  // ---------- the server is in the room: one-way lines about what others found (Roblox: developer announcements need no chat filter)
  var NAMES = ['SterkVin', 'partialvenus', 'MarineHunter', 'x_Kaido', 'NamiGold', 'BigMom77', 'ZoroLost'];
  function feed(who, r, mine) {
    var el = document.createElement('div'), col = RAR[r][1] === '#FFFFFF' ? '#FFE27A' : RAR[r][1]; el.className = 'line'; el.style.borderColor = col;
    el.innerHTML = '<b style="color:' + (mine ? '#FFFFFF' : '#A9BBDB') + '">' + who + '</b> found ' + (r === 3 || r === 1 ? 'an ' : 'a ') + '<b style="color:' + col + '">' + RAR[r][0] + '</b>  ·  ' + ODDS[r];
    var f = $('feed'); f.insertBefore(el, f.firstChild); while (f.children.length > 2) f.lastChild.remove();
    K.tw(360, function (e) { el.style.transform = 'translateX(' + lerp(480, 0, e) + 'px)'; el.style.opacity = e; }, E.back);
    K.wait(6500).then(function () { K.tw(400, function (e) { el.style.opacity = 1 - e; }).then(function () { el.remove(); }); });
  }
  function feedLoop() { K.wait(R(5000, 11000)).then(function () { if (S.started && S.mode === 'coin') { var x = Math.random(); feed(NAMES[Math.floor(R(0, NAMES.length))], x < .5 ? 3 : x < .85 ? 4 : 5); } feedLoop(); }); }
})();
