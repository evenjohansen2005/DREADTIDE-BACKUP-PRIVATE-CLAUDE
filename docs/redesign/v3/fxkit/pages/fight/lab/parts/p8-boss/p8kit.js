/* P8 BOSS (parts lane, brief 063): a LIVE boss fight on the swarm deck, built on the m2 swarm bosses (../../swarm/m2-bosses, not edited).
   The m2 bosses are scripted loops drawn as a function of time t; this kit drives them LIVE by mapping the boss's state (enter, idle, tell, attack,
   stun, dead) to a pose time inside its loop (POSE below). Everything else is new: boss HP in segments, the captain with HP, auto basic hits, four
   auto cards, telegraphed big attacks that hurt, auto-dodge as a chance, and every boss RULE an item can switch on (flags in p8items.js).
   P8K.World(item): step() advances 1/60 s (deterministic: seeded random), render(mainCtx) draws. P8K.KN = all the numbers (knobs). */
(function () {
  'use strict';
  var K = window.M2, W = 320, H = 180, S = 4, GY = K.GY, STEP = 1000 / 60;
  var clamp = K.clamp, seg = K.seg, lerp = K.lerp, eo = K.eo, eo3 = K.eo3, back = K.back;
  /* ------------------------------------------------------------------ KNOBS (brainstorm 31 numbers) */
  var KN = { heroHp: 1000, basicMin: 40, basicMax: 60, basicEvery: 600, crit: 0.15, critX: 2,
    cards: [{ n: 'STORM CUT', col: '#4AB8FF', dk: '#1A4A8A', dmg: 300, ch: 12000, fx: 'arc', st: 0.62 }, { n: 'FIRE PILLAR', col: '#FF7A2A', dk: '#8A2A10', dmg: 400, ch: 13000, fx: 'pillar', st: 0.42 },
      { n: 'ANCHOR X', col: '#C08AFF', dk: '#4A2A8A', dmg: 500, ch: 14000, fx: 'cross', st: 0.24 }, { n: 'GOLD RING', col: '#FFD23C', dk: '#8A5A10', dmg: 600, ch: 15000, fx: 'ring', st: 0.08 }],
    bossHp: 6000, segs: 4, swipeDmg: 25, swipeEvery: 3200, swipeWind: 500, bigDmg: 250, bigWind: 1500, bigEvery: 9000, firstBig: 6000, dodge: 0.3,
    finishAt: 0.25, secondWindAt: 0.15, secondWindTo: 0.6, openMs: 2500, openX: 1.5, breakMs: 4000, breakX: 2, guard: 700, staggerNeed: 450, staggerMs: 3000,
    phaseAt: 0.5, phaseSpeed: 0.6, enrageMs: 20000, enrageSpeed: 0.5, enrageDmg: 1.5, eyeOpen: 1600, eyeShut: 2600, eyeX: 2, addHp: 120, addDmg: 10, addEvery: 1500,
    tollEvery: 400, tollCoin: 10, par: 30000, payBase: 300, restartMs: 5200 };

  /* ------------------------------------------------------------------ boss table: where it stands, where it is hit, how its pose time is chosen */
  function pp(ms, span) { var k = (ms % (2 * span)); return k < span ? k : 2 * span - k; }
  function bTop(t) { if (t < 1000) return 200; if (t < 2200) return lerp(200, -2, eo3(seg(t, 1000, 2200))); if (t < 5000) return -2; if (t < 5450) return lerp(-2, 40, back(seg(t, 5000, 5450))); return 40; }
  var BOSS = {
    beacon: { name: 'OLD BEACON', layer: 'back', heroX: 182, big: 'beam', bigName: 'LIGHT BEAM',
      pose: function (st, ms, p) { switch (st) { case 'enter': return 1000 + p * 1350; case 'tell': return 3500 + p * 1040; case 'attack': return 4550 + p * 420;
        case 'stun': return ms < 450 ? 5000 + ms : 5450 + pp(ms - 450, 500); case 'dead': return 6800 + (ms % 1800); case 'phase': return 3600 + pp(ms, 500); default: return 2400 + pp(ms, 1000); } },
      hit: function (pt) { var y = bTop(pt); return [262, Math.round(y + 35)]; }, popDx: -34, popDy: 22 },
    hoard: { name: 'THE HOARD', layer: 'deck', heroX: 172, big: 'wheel', bigName: 'COIN SAW',
      pose: function (st, ms, p) { switch (st) { case 'enter': return 900 + p * 1700; case 'tell': return 3600 + p * 900; case 'attack': return 4500 + p * 1100;
        case 'stun': return 2600 + (ms % 300) / 10; case 'dead': return ms < 650 ? 6650 + ms : (ms < 1650 ? 7300 + (ms - 650) : 8400); case 'phase': return 3650 + pp(ms, 800); default: return 2600 + pp(ms, 990); } },
      hit: function () { return [250, 88]; } },
    hourglass: { name: 'BARON HOURGLASS', layer: 'deck', heroX: 170, big: 'sand', bigName: 'SAND WAVE',
      pose: function (st, ms, p) { switch (st) { case 'enter': return 200 + p * 1700; case 'tell': return 3500 + p * 660; case 'attack': return 4300 + p * 1000;
        case 'stun': return 1900 + (ms % 300) / 10; case 'dead': return ms < 700 ? 6500 + ms : 7200 + pp(ms - 700, 1500); case 'phase': return 3900 + pp(ms, 260); case 'rewind': return 4300 + p * 1000; default: return 1900 + pp(ms, 940); } },
      hit: function () { return [244, 74]; } } };

  /* ------------------------------------------------------------------ small drawing helpers (world pixels) */
  function px(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function pline(ctx, x0, y0, x1, y1, c, th) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); ctx.fillStyle = c; th = th || 1; for (var i = 0; i <= n; i++) ctx.fillRect(Math.round(lerp(x0, x1, i / n) - (th >> 1)), Math.round(lerp(y0, y1, i / n) - (th >> 1)), th, th); }
  function ring(ctx, x, y, r, th, c, a0, a1) { ctx.fillStyle = c; a0 = a0 === undefined ? 0 : a0; a1 = a1 === undefined ? Math.PI * 2 : a1; var n = Math.max(12, Math.round(r * 6)); for (var i = 0; i <= n; i++) { var a = lerp(a0, a1, i / n); for (var k = 0; k < th; k++) ctx.fillRect(Math.round(x + Math.cos(a) * (r - k)), Math.round(y + Math.sin(a) * (r - k) * 0.8), 1, 1); } }
  function coin(ctx, x, y, f) { x = Math.round(x); y = Math.round(y); var w = [5, 3, 1, 3][f & 3]; ctx.fillStyle = '#6A3A10'; ctx.fillRect(x - (w >> 1) - 1, y - 2, w + 2, 6); ctx.fillRect(x - (w >> 1), y - 3, w, 8); ctx.fillStyle = '#E8B030'; ctx.fillRect(x - (w >> 1), y - 2, w, 6); ctx.fillStyle = '#FFF4A0'; ctx.fillRect(x - (w >> 1), y - 2, Math.max(1, w - 3), 2); }
  function fmt(n) { n = Math.round(n); return n >= 1000 ? Math.floor(n / 1000) + ',' + ('00' + (n % 1000)).slice(-3) : String(n); }
  /* hi-res text (the HUD and numbers are drawn at 4x on the main canvas) */
  function texts(oc, items, z) { z = z || { s: S, ox: 0, oy: 0 }; items.forEach(function (it) { if (!it || !it.s) return; var sz = Math.round((it.size || 10) * z.s); oc.save(); oc.globalAlpha = it.a === undefined ? 1 : it.a; oc.font = sz + "px 'Jersey 25', monospace"; oc.textAlign = it.align || 'center'; oc.textBaseline = 'middle';
    oc.lineJoin = 'round'; oc.translate(Math.round(it.x * z.s - z.ox), Math.round(it.y * z.s - z.oy)); if (it.stroke !== false) { oc.lineWidth = Math.max(5, sz / 5); oc.strokeStyle = it.stroke || '#140C1C'; oc.strokeText(it.s, 0, 0); }
    oc.fillStyle = it.col || '#FFFFFF'; oc.fillText(it.s, 0, 0); oc.restore(); }); }

  /* ------------------------------------------------------------------ the world */
  function World(item) { this.item = item; this.f = item.flags || {}; this.r = K.rng(item.seed || (1234 + (window.P8ITEMS || []).indexOf(item) * 977)); this.t = 0; this.log = []; this.pops = []; this.fx = []; this.flyers = []; this.coins = 1250; this.coinShow = 1250; this.fights = 0;
    this.taken = 0; this.dealt = 0; this.stop = 0; this.ts = 1; this.cam = { z: 1, x: 160, y: 90, tz: 1 }; this.shake = 0; this.flash = null; this.tint = null; this.adds = []; this.hist = []; this.reset(true); }
  var P = World.prototype;
  P.reset = function (first) { var f = this.f, bd = BOSS[this.item.boss]; this.bd = bd; this.orig = K.get(this.item.boss);
    this.fights++; this.ft = 0; /* fight time */
    this.hero = { hp: KN.heroHp, max: KN.heroHp, home: bd.heroX, x: bd.heroX, act: null, nextBasic: 900, sw: false, cards: KN.cards.map(function (c) { return { c: c, v: c.st }; }), bigTaken: 0, ghost: KN.heroHp };
    var hp = f.hp || KN.bossHp;
    this.boss = { hp: hp, max: hp, segs: f.segs || KN.segs, ghost: hp, ghostT: 0, st: 'enter', stT: 0, stDur: f.entrance === 'full' ? 3400 : 1500, nextSwipe: 2200, nextBig: f.firstBig || KN.firstBig, phase: 1, enraged: false,
      guard: f.guard ? KN.guard : 0, guardMax: f.guard ? KN.guard : 0, stagger: 0, mult: 1, multT: 0, multWord: '', finishReady: false, finishSeg: -1, lastDone: false, rewound: false, shield: false, tollAcc: 0, combo: 0, nudge: 0, kb: 0, segLost: 0, phased: false };
    this.adds = []; this.hist = []; this.payT = -1; this.stars = null; this.eye = { open: false, t: 0 };
    if (!first) { this.pops = []; this.fx = []; this.ts = 1; this.cam.tz = 1; this.tint = null; }
    this.ev('boss_in', bd.name); };
  P.ev = function (e, v) { this.log.push({ t: +(this.t / 1000).toFixed(2), e: e, v: v }); };
  P.pop = function (s, x, y, col, size, o) { o = o || {}; this.pops.push({ s: s, x: x, y: Math.max(o.word ? 30 : 40, y), col: col, size: size || 9, t0: this.t, dur: o.dur || 760, rise: o.rise === undefined ? 12 : o.rise, word: !!o.word, a: 1, fly: o.fly }); };
  P.word = function (s, x, y, col, size, dur) { var t = this.t, n = this.pops.filter(function (p) { return p.word && t - p.t0 < p.dur - 200 && Math.abs(p.y - y) < 14 && Math.abs(p.x - x) < 60; }).length; y += n * 18; this.pop(s, x, y, col, size, { dur: dur || 1100, rise: 0, word: true }); };
  P.addFx = function (type, x, y, o) { o = o || {}; o.type = type; o.x = x; o.y = y; o.t0 = this.t; this.fx.push(o); };
  P.bossHit = function () { var b = this.boss, pt = this.poseT(); var h = this.bd.hit(pt); return [h[0] + Math.round(b.nudge), h[1]]; };
  P.attackable = function () { var s = this.boss.st; return s !== 'enter' && s !== 'dying' && s !== 'dead' && s !== 'phase' && s !== 'rewind'; };
  P.segOf = function (hp) { var sh = this.boss.max / this.boss.segs; return Math.max(0, Math.ceil(hp / sh - 1e-6)); };
  P.setSt = function (st, dur) { var b = this.boss; b.st = st; b.stT = 0; b.stDur = dur || 0; };

  /* ---------------------------------------------------------------- damage to the boss */
  P.dmgBoss = function (n, o) { o = o || {}; var b = this.boss, f = this.f, hx = this.bossHit(); if (!this.attackable()) return 0;
    if (b.shield && !o.ignoreShield) { this.pop('0', hx[0] + (this.r() * 20 - 10), hx[1] - 4, '#9FD8FF', 8); this.addFx('spark', hx[0] - 16, hx[1], { col: '#9FD8FF' }); return 0; }
    var mult = 1, col = o.col || '#FFF2C0', size = o.size || 9, tag = '';
    if (b.mult > 1) { mult *= b.mult; col = '#FFB020'; size += 2; }
    if (f.eye && this.eye.open && !o.fin) { mult *= KN.eyeX; col = '#FF5AD0'; size += 2; tag = 'WEAK'; }
    if (b.guard > 0 && !o.fin) { var g = Math.min(b.guard, n); b.guard -= g; mult *= 0.5; col = '#9FC8FF'; size = Math.max(8, size - 1);
      if (b.guard <= 0) { this.setSt('stun', KN.breakMs); b.mult = KN.breakX; b.multT = KN.breakMs; b.multWord = 'x2'; this.word('BREAK!', 160, 62, '#FFE070', 22, 1300); this.ev('special', 'break'); this.stop = 90; this.shake = 4; this.cam.tz = 1.08; this.addFx('shards', hx[0], hx[1], { col: '#9FD8FF', n: 16 }); } }
    var d = Math.round(n * mult); if (o.fin) d = Math.max(d, o.fin);
    if (b.st === 'tell' && f.interrupt) { b.stagger += d; if (b.stagger >= KN.staggerNeed) { b.stagger = 0; this.setSt('stun', KN.staggerMs); b.mult = 2; b.multT = KN.staggerMs; b.multWord = 'x2'; this.word('STAGGERED!', 160, 62, '#FFE070', 20, 1300); this.ev('special', 'interrupt'); this.stop = 110; this.shake = 4; this.cam.tz = 1.1; } }
    var before = b.hp; b.hp = Math.max(0, b.hp - d); this.dealt += before - b.hp; b.ghostT = 420; b.kb = Math.min(3, b.kb + (d > 200 ? 3 : 1));
    var off = [-12, 4, 18][this.pops.length % 3];
    this.pop(fmt(d) + (o.crit ? '!' : ''), hx[0] + off + (this.bd.popDx || 0), hx[1] - 6 - (this.pops.length % 2) * 6 + (this.bd.popDy || 0), col, size + (o.crit ? 3 : 0));
    if (tag && this.r() < .35) this.word(tag, hx[0] + 2, hx[1] - 22, '#FF5AD0', 11, 600);
    this.ev('hit', d);
    if (f.toll) { b.tollAcc += before - b.hp; while (b.tollAcc >= KN.tollEvery) { b.tollAcc -= KN.tollEvery; for (var i = 0; i < 3; i++) this.flyer(hx[0] + (i - 1) * 8, hx[1] + 10, KN.tollCoin, 120 * i); this.ev('special', 'toll'); this.pop('+' + KN.tollCoin * 3, hx[0] + 26, hx[1] + 8, '#FFE070', 10); } }
    /* segments */ var s0 = this.segOf(before), s1 = this.segOf(b.hp);
    if (s1 < s0 && b.hp > 0) { for (var k = s0; k > s1; k--) this.segBreak(k); }
    /* rules that trigger on HP */
    var fr = b.hp / b.max;
    if (f.phase && !b.phased && fr <= KN.phaseAt && b.hp > 0) { b.phased = true; this.setSt('phase', 1800); this.ev('special', 'phase'); this.word('PHASE 2', 160, 64, '#FF4A4A', 26, 1600); this.shake = 5; this.tint = { col: 'red', v: .75 }; this.cam.tz = 1.06; b.phase = 2; b.guard = 0; }
    if (f.rewind && !b.rewound && fr <= 0.5 && b.hp > 0) { b.rewound = true; this.startRewind(); }
    if (f.adds && b.hp > 0) { var lost = this.boss.segs - this.segOf(b.hp); if ((lost === 1 && !b.add1) || (lost === 2 && !b.add2)) { if (lost === 1) b.add1 = true; else b.add2 = true; this.spawnAdds(); } }
    if (f.last && !b.lastDone && this.segOf(b.hp) <= 1 && b.hp > 0) { b.lastDone = true; this.setSt('last', 0); b.combo = 0; this.word('LAST STAND', 160, 64, '#FF4A4A', 22, 1300); this.ev('special', 'last'); this.shake = 3; this.tint = { col: 'red', v: .25 }; }
    this.checkFinish();
    if (b.hp <= 0) this.bossDies(o);
    return d; };
  P.segBreak = function (k) { var b = this.boss, f = this.f; b.segLost++; this.ev('seg', k); var bx = this.barX(k - 1);
    if (f.segStagger && this.attackable() && b.st !== 'stun') { this.setSt('stun', 900); this.word('SEGMENT ' + (b.segs - k + 1) + '/' + b.segs, 160, 64, '#FFB0A0', 16, 900); this.stop = 80; this.shake = 3; }
    if (!f.body) this.addFx('chunk', bx.x + bx.w / 2, 17, { w: bx.w }); if (f.body) { var hx = this.bossHit(); this.addFx('puff', hx[0] - 24 + (k - 1) * 16, hx[1] + 10); } };
  P.checkFinish = function () { var b = this.boss, f = this.f; if (!f.finish) return; var sh = b.max / b.segs, s = this.segOf(b.hp), inSeg = b.hp - (s - 1) * sh;
    var ready = s >= 1 && inSeg / sh <= KN.finishAt && this.attackable(); if (ready && !b.finishReady) { b.finishReady = true; b.finishSeg = s; this.ev('special', 'finish_ready'); var hx = this.bossHit(); this.word('FINISH', hx[0], hx[1] - 30, '#FFE070', 14, 900); }
    if (!ready) b.finishReady = false; };
  P.bossDies = function (o) { var b = this.boss; if (b.st === 'dying' || b.st === 'dead') return; this.setSt('dying', 900); this.ts = 0.3; this.cam.tz = 1.18; this.stop = 140; this.shake = 5; this.ev('boss_dead', Math.round(this.ft / 100) / 10);
    this.adds = []; b.shield = false; var hx = this.bossHit(); this.addFx('shards', hx[0], hx[1], { col: '#FFE070', n: 28 }); };
  P.flyer = function (x, y, val, delay, o) { o = o || {}; this.flyers.push({ x: x, y: y, val: val, t0: this.t + (delay || 0), dur: o.dur || 700, tx: o.tx || 290, ty: o.ty || 8, arc: o.arc === undefined ? 30 : o.arc, item: o.item }); };

  /* ---------------------------------------------------------------- damage to the captain (the p3 ladder, short) */
  P.hurtHero = function (n, o) { o = o || {}; var h = this.hero, f = this.f; if (this.boss.st === 'dead' || this.boss.st === 'dying') return;
    if (o.big && f.dodge !== 0 && this.r() < (f.dodge || KN.dodge)) { h.act = { type: 'dodge', t0: this.t, dur: 760 }; this.word('DODGE', h.x - 4, GY - 58, '#9FE8FF', 14, 700); this.ev('special', 'dodge'); this.addFx('after', h.x, GY); return 0; }
    var mult = this.boss.enraged ? KN.enrageDmg : 1; if (this.boss.phase > 1) mult *= 1.2; var d = Math.round(n * mult);
    h.hp = Math.max(1, h.hp - d); /* he cannot fall here: losing is lane p9 */ this.taken += d; this.ev('hurt', d); var share = d / h.max;
    var size = share >= .12 ? 16 : share >= .05 ? 12 : 9; this.pop('-' + d, h.x - 22, GY - 40 - (this.pops.length % 2) * 6, '#FF4A4A', size);
    if (share >= .12) { h.act = { type: 'crush', t0: this.t, dur: 1300 }; this.shake = 5; this.stop = 110; this.flash = { c: 'rgba(200,20,30,0.22)', t: 160 }; if (o.big) h.bigTaken++; this.word('OUCH', h.x - 18, GY - 66, '#FF6A5A', 12, 600); }
    else if (share >= .025 && (!h.act || h.act.type === 'basic')) h.act = { type: 'hurt', t0: this.t, dur: 240 };
    if (!h.sw && h.hp <= h.max * KN.secondWindAt) { h.sw = true; h.hp = Math.round(h.max * KN.secondWindTo); this.word('SECOND WIND', h.x, GY - 70, '#6AFF7A', 14, 1300); this.ev('special', 'second_wind'); this.addFx('heal', h.x, GY); }
    return d; };

  /* ---------------------------------------------------------------- rules */
  P.spawnAdds = function () { var b = this.boss, hx = this.bossHit(); for (var i = 0; i < 3; i++) this.adds.push({ x: hx[0] - 10 - i * 6, y: GY, tx: this.hero.home + 34 + i * 18, hp: KN.addHp, max: KN.addHp, next: 900 + i * 400, born: this.t, id: i });
    b.shield = true; this.word('SHIELD', hx[0], hx[1] - 34, '#9FD8FF', 14, 1000); this.ev('special', 'adds'); };
  P.startRewind = function () { var b = this.boss, h = this.hero, ago = this.t - 5000, rec = null; for (var i = this.hist.length - 1; i >= 0; i--) { if (this.hist[i].t <= ago) { rec = this.hist[i]; break; } } if (!rec) rec = this.hist[0] || { bhp: b.hp, hhp: h.hp };
    b.rw = { from: b.hp, to: Math.min(b.max * .62, rec.bhp), hfrom: h.hp, hto: Math.max(h.hp, rec.hhp) }; this.setSt('rewind', 1600); this.ev('special', 'rewind'); this.tint = { col: 'sepia', v: 1 };
    var hx = this.bossHit(), self = this; this.pops.forEach(function (p) { p.fly = { x: self.hero.x + 14, y: GY - 30 }; p.t0 = self.t; p.dur = 900; }); };

  /* ---------------------------------------------------------------- one step */
  P.step = function () { if (this.stop > 0) { this.stop -= STEP; return; } var dt = STEP * this.ts; this.t += dt; var b = this.boss, h = this.hero, f = this.f, self = this;
    if (b.st !== 'dead' && b.st !== 'dying' && b.st !== 'enter') this.ft += dt;
    b.stT += dt; if (b.ghostT > 0) b.ghostT -= dt; else b.ghost = Math.max(b.hp, b.ghost - dt * 2.4); h.ghost = h.ghost > h.hp ? Math.max(h.hp, h.ghost - dt * .35) : h.hp;
    if (b.kb > 0) b.kb = Math.max(0, b.kb - dt / 60);
    if (b.multT > 0) { b.multT -= dt; if (b.multT <= 0) { b.mult = 1; if (b.guardMax) b.guard = b.guardMax; } }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt / 60); if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
    this.cam.z += (this.cam.tz - this.cam.z) * 0.12; if (this.cam.tz > 1 && b.st !== 'dying') this.cam.tz = Math.max(1, this.cam.tz - dt / 900);
    if (Math.floor(this.t / 100) !== Math.floor((this.t - dt) / 100)) { this.hist.push({ t: this.t, bhp: b.hp, hhp: h.hp }); if (this.hist.length > 120) this.hist.shift(); }
    /* weak-spot eye */ if (f.eye && this.attackable()) { this.eye.t += dt; var cyc = KN.eyeOpen + KN.eyeShut, ph = this.eye.t % cyc, op = ph >= KN.eyeShut; if (op && !this.eye.open) this.ev('special', 'eye_open'); this.eye.open = op; }
    /* enrage */ if (f.enrage && !b.enraged && this.ft >= KN.enrageMs && this.attackable() && b.st !== 'tell' && b.st !== 'attack') { b.enraged = true; this.setSt('phase', 1200); this.word('ENRAGED', 160, 64, '#FF3A2A', 26, 1500); this.ev('special', 'enrage'); this.tint = { col: 'red', v: 1 }; this.shake = 4; }
    this.stepBoss(dt); this.stepHero(dt); this.stepAdds(dt);
    /* pops, fx, flyers */ this.pops = this.pops.filter(function (p) { return self.t - p.t0 < p.dur; }); this.fx = this.fx.filter(function (x) { return self.t - x.t0 < (x.dur || 900); });
    this.flyers = this.flyers.filter(function (c) { if (self.t - c.t0 >= c.dur) { self.coins += c.val; if (c.item) self.word(c.item, self.hero.x, GY - 64, '#C08AFF', 13, 1200); return false; } return true; });
    if (this.chest) { if (b.st !== 'dead') this.chest = null; else if (this.t - this.chest.t0 > 1500 && !this.chest.sent) { this.chest.sent = true; this.flyer(this.chest.x, GY - 40, 0, 0, { tx: h.home, ty: GY - 30, dur: 900, arc: 40, item: 'EPIC CUTLASS' }); this.word('EPIC', this.chest.x, GY - 60, '#C08AFF', 18, 1300); this.ev('reward', 'epic'); } }
    this.coinShow += (this.coins - this.coinShow) * 0.15; if (Math.abs(this.coins - this.coinShow) < 1) this.coinShow = this.coins; };

  P.stepBoss = function (dt) { var b = this.boss, h = this.hero, f = this.f, sp = (b.phase > 1 ? KN.phaseSpeed : 1) * (b.enraged ? KN.enrageSpeed : 1);
    switch (b.st) {
      case 'enter': if (f.entrance === 'full') { if (b.stT > 2200 && !b.named) { b.named = true; this.word(this.bd.name, 160, 70, '#FF6A5A', 26, 1300); this.shake = 2; } if (b.stT > 2900 && !b.fought) { b.fought = true; this.word('FIGHT!', 160, 92, '#FFE070', 22, 700); } }
        else if (b.stT > 700 && !b.named) { b.named = true; this.word(this.bd.name, 160, 70, '#FF6A5A', 22, 1000); }
        if (b.stT >= b.stDur) { this.setSt('idle'); this.ev('special', 'boss_ready'); } break;
      case 'idle': b.nudge = 0; b.nextSwipe -= dt; b.nextBig -= dt;
        if (b.nextBig <= 0) { b.nextBig = KN.bigEvery * sp; this.setSt('tell', (f.interrupt ? 2000 : KN.bigWind) * (b.enraged ? .8 : 1)); b.stagger = 0; this.ev('special', 'tell'); if (f.bigWord !== false) this.word(this.bd.bigName, 160, 64, '#FF6A5A', 16, 900); }
        else if (b.nextSwipe <= 0) { b.nextSwipe = KN.swipeEvery * sp; this.setSt('swipe', KN.swipeWind); } break;
      case 'swipe': b.nudge = -Math.round(seg(b.stT, 0, KN.swipeWind) * 6); if (b.stT >= KN.swipeWind && !b.swung) { b.swung = true; this.hurtHero(KN.swipeDmg); this.addFx('slash', h.x + 6, GY - 22, { col: '#FF6A5A' }); }
        if (b.stT >= KN.swipeWind + 220) { b.swung = false; b.nudge = 0; this.setSt('idle'); } break;
      case 'tell': if (b.stT >= b.stDur) { this.setSt('attack', this.bd.big === 'beam' ? 420 : this.bd.big === 'wheel' ? 1100 : 900); b.struck = false; b.strikes = 0; } break;
      case 'attack': var at = this.bd.big === 'beam' ? 60 : this.bd.big === 'wheel' ? 134 : this.sandHitAt();
        if (!b.struck && b.stT >= at) { b.struck = true; this.hurtHero(KN.bigDmg, { big: true }); if (this.bd.big === 'beam') this.addFx('scorch', h.home, GY - 8, { dur: 3000 }); if (b.phase > 1 && this.bd.big === 'wheel' && !b.wasSecond) b.second = true; }
        if (b.stT >= b.stDur) { b.wasSecond = false; if (b.second) { b.second = false; b.wasSecond = true; this.setSt('attack', 1100); b.struck = false; this.word('AGAIN!', 160, 64, '#FF4A4A', 16, 700); break; }
          if (f.open) { this.setSt('stun', KN.openMs); b.mult = KN.openX; b.multT = KN.openMs; this.word('OPEN!', this.bossHit()[0], 52, '#FFE070', 18, 1000); this.ev('special', 'open'); } else this.setSt('recover', 500); } break;
      case 'recover': if (b.stT >= b.stDur) this.setSt('idle'); break;
      case 'stun': if (b.stT >= b.stDur) { this.setSt('idle'); b.nextSwipe = Math.max(b.nextSwipe, 1200); } break;
      case 'phase': if (b.stT >= b.stDur) { this.setSt('idle'); b.nextBig = Math.min(b.nextBig, 2500); } break;
      case 'rewind': var p = eo(seg(b.stT, 200, 1400)); b.hp = Math.round(lerp(b.rw.from, b.rw.to, p)); b.ghost = Math.max(b.ghost, b.hp); h.hp = Math.round(lerp(b.rw.hfrom, b.rw.hto, p));
        if (b.stT >= b.stDur) { this.setSt('idle'); this.tint = null; this.word('TIME HEALS BOTH', 160, 64, '#FFF4D8', 16, 1300); } break;
      case 'last': /* three quick beams, then exhausted: FINISH */ var per = 900; var k = Math.floor(b.stT / per);
        if (k < 3) { if (b.combo <= k) { b.combo = k + 1; b.cstruck = false; } if (!b.cstruck && b.stT - k * per >= 620) { b.cstruck = true; this.hurtHero(90, { big: true }); } }
        else { this.setSt('stun', 4200); b.exhaust = true; b.mult = 1; this.word('EXHAUSTED', this.bossHit()[0], 50, '#FFE070', 16, 1200); b.finishReady = true; this.ev('special', 'finish_ready'); } break;
      case 'dying': if (b.stT >= b.stDur) { this.setSt('dead'); this.ts = 1; this.cam.tz = 1; this.tint = null; this.payout(); } break;
      case 'dead': if (b.stT >= (f.payout === 'full' || f.par ? KN.restartMs + 2200 : KN.restartMs)) this.reset(false); break;
    }
    if (b.st === 'stun' && b.exhaust && b.stT > 4000) b.exhaust = false; };
  P.sandHitAt = function () { /* the wave runs from x 226 to 40 in 900 ms; it hits when it reaches the hero */ var p = (226 - this.hero.home) / 186; return p * 900; };
  P.sandX = function (ms) { return lerp(226, 40, ms / 900); };

  P.payout = function () { var f = this.f, hx = this.bossHit(), pay = KN.payBase, self = this; this.ev('reward', pay);
    if (f.payout === 'full') { this.word('BOSS DEFEATED', 160, 58, '#FFE070', 22, 2600); this.payT = this.t;
      for (var i = 0; i < 18; i++) this.flyer(hx[0] + (i % 6 - 3) * 6, hx[1] + 20 + (i % 3) * 4, 40, 300 + i * 50);
      this.chest = { t0: this.t + 400, x: hx[0] - 20 }; }
    else if (f.par) { this.payT = this.t; var fast = this.ft <= KN.par, clean = this.hero.bigTaken === 0; this.stars = [true, fast, clean]; this.word('BOSS DOWN', 160, 50, '#FFE070', 20, 2000);
      this.stars.forEach(function (on, i) { if (on) for (var k = 0; k < 4; k++) self.flyer(124 + i * 36, 86, 50, 700 + i * 500 + k * 60); }); this.ev('special', 'stars_' + this.stars.filter(Boolean).length); }
    else { this.word('BOSS DOWN', 160, 58, '#FFE070', 22, 1800); for (var j = 0; j < 10; j++) this.flyer(hx[0] + (j % 5 - 2) * 7, hx[1] + 20, pay / 10, 200 + j * 60); }
    this.hero.act = { type: 'win', t0: this.t, dur: 2000 }; };

  /* ---------------------------------------------------------------- the captain: auto basics + auto cards */
  P.stepHero = function (dt) { var h = this.hero, b = this.boss, f = this.f, self = this;
    if (h.act && this.t - h.act.t0 >= h.act.dur) { if (h.act.type === 'card' && !h.act.done) this.cardLand(h.act); h.act = null; }
    if (h.act && h.act.type === 'card' && !h.act.done && this.t - h.act.t0 >= 450) this.cardLand(h.act);
    if (b.st === 'enter' || b.st === 'dead' || b.st === 'dying') return;
    h.cards.forEach(function (c) { if (c.v < 1 && self.attackable()) c.v = Math.min(1, c.v + dt / c.c.ch); });
    if (h.act) return; var tgt = this.adds.filter(function (a) { return a.hp > 0; })[0];
    /* cards: auto fires when full; 'smart' holds for the right moment (max 4 s) */
    var full = h.cards.filter(function (c) { return c.v >= 1; }); if (full.length && (this.attackable() || tgt)) { var c = full[0], go = true;
      if (f.ai === 'smart' && !tgt) { c.held = (c.held || 0) + dt; var want = (f.finish && b.finishReady) || (f.eye && this.eye.open) || (f.interrupt && b.st === 'tell') || (b.mult > 1); go = want || c.held > 4000; }
      if (b.st === 'tell' && !f.interrupt && f.ai !== 'smart') go = false; /* auto waits out a big wind-up in place */
      if (go) { c.v = 0; c.held = 0; h.act = { type: 'card', t0: this.t, dur: 1000, card: c.c, fin: f.finish && b.finishReady, tgt: tgt }; this.ev('card', c.c.n); return; } }
    if (this.t >= h.nextBasic && (this.attackable() || tgt) && b.st !== 'tell') { h.nextBasic = this.t + KN.basicEvery; var crit = this.r() < KN.crit, n = Math.round(lerp(KN.basicMin, KN.basicMax, this.r())) * (crit ? KN.critX : 1);
      h.act = { type: 'basic', t0: this.t, dur: 300, k: (h.k = ((h.k || 0) + 1) % 3) };
      if (tgt) this.hitAdd(tgt, n, crit); else { this.dmgBoss(n, { crit: crit, col: crit ? '#FFD23C' : '#FFF2C0' }); var hx = this.bossHit(); this.addFx('spark', hx[0] - 14 + this.r() * 8, hx[1] + this.r() * 10 - 5, { col: crit ? '#FFD23C' : '#FFF6D0' }); } } };
  P.cardLand = function (a) { a.done = true; var c = a.card, b = this.boss, hx = this.bossHit(), self = this; this.flash = { c: 'rgba(' + hexRgb(c.col) + ',0.18)', t: 220 }; this.shake = 3; this.stop = 60;
    if (a.tgt || this.adds.length) { this.adds.forEach(function (ad) { if (ad.hp > 0) self.hitAdd(ad, c.dmg, false, c.col); }); this.addFx(c.fx, this.adds.length ? this.adds[0].x + 10 : hx[0], GY - 20, { col: c.col, dk: c.dk }); return; }
    if (a.fin && b.finishReady) { var sh = b.max / b.segs, s = this.segOf(b.hp), rest = b.exhaust ? b.hp : b.hp - (s - 1) * sh; b.finishReady = false;
      this.addFx('finisher', hx[0], hx[1], { col: c.col }); this.word('FINISHER', 160, 60, '#FFE070', 24, 1100); this.ev('special', 'finisher'); this.stop = 160; this.cam.tz = 1.14; this.shake = 6;
      this.dmgBoss(Math.max(c.dmg, Math.ceil(rest)), { col: '#FFE070', size: 20, fin: Math.ceil(rest) });
      for (var i = 0; i < 8; i++) this.flyer(hx[0] + (i - 4) * 5, hx[1] + 6, 15, 150 + i * 40); b.exhaust = false; return; }
    this.addFx(c.fx, hx[0], hx[1], { col: c.col, dk: c.dk }); this.dmgBoss(c.dmg, { col: c.col, size: 14 }); };
  P.hitAdd = function (ad, n, crit, col) { ad.hp = Math.max(0, ad.hp - n); this.pop(String(n) + (crit ? '!' : ''), ad.x, GY - 22, col || (crit ? '#FFD23C' : '#FFF2C0'), crit ? 11 : 9); this.addFx('spark', ad.x - 3, GY - 10, { col: '#FFF6D0' });
    if (ad.hp <= 0) { this.ev('kill', 'imp'); this.flyer(ad.x, GY - 10, 5, 0); this.addFx('shards', ad.x, GY - 8, { col: '#E8B030', n: 8 }); var left = this.adds.filter(function (a) { return a.hp > 0; }).length;
      if (!left) { this.adds = []; this.boss.shield = false; var hx = this.bossHit(); this.addFx('shards', hx[0], hx[1], { col: '#9FD8FF', n: 24 }); this.word('SHIELD BROKEN', 160, 64, '#9FD8FF', 18, 1200); this.ev('special', 'shield_broken'); this.setSt('stun', 1800); this.stop = 90; this.shake = 4; } } };
  P.stepAdds = function (dt) { var self = this; this.adds.forEach(function (a) { if (a.hp <= 0) return; if (a.x > a.tx) a.x = Math.max(a.tx, a.x - dt * 0.05); else { a.next -= dt; if (a.next <= 0) { a.next = KN.addEvery; a.lunge = self.t; self.hurtHero(KN.addDmg); } } }); };
  function hexRgb(h) { var A = parseInt(h.slice(1), 16); return (A >> 16) + ',' + ((A >> 8) & 255) + ',' + (A & 255); }

  /* ---------------------------------------------------------------- drawing */
  P.poseT = function () { var b = this.boss, bd = this.bd, p = b.stDur ? clamp(b.stT / b.stDur, 0, 1) : 0, st = b.st;
    if (st === 'swipe' || st === 'recover' || st === 'idle') st = 'idle'; if (st === 'last') { var k = b.stT % 900; return bd.pose(k < 620 ? 'tell' : 'attack', k, k < 620 ? k / 620 : (k - 620) / 280); }
    if (st === 'dying') return bd.pose('stun', b.stT, 0); if (st === 'rewind' && !bd.pose.length) st = 'tell';
    var ms = st === 'idle' ? this.t : b.stT; return bd.pose(st, ms, p); };
  P.heroState = function () { var h = this.hero, a = h.act, x = h.x = h.home, y = GY, an = 'idle', tick = this.t / 100, air = false;
    if (a) { var age = this.t - a.t0, hx = this.bossHit();
      if (a.type === 'basic') { an = ['flurry_a', 'flurry_b', 'flurry_c'][a.k]; tick = age / 100; x = h.home + Math.round(Math.sin(Math.PI * clamp(age / a.dur, 0, 1)) * 5); }
      else if (a.type === 'card') { var tx = (a.tgt ? a.tgt.x : hx[0]) - 34; if (age < 120) an = 'crouch'; else if (age < 420) { var p = (age - 120) / 300; an = 'jump'; x = lerp(h.home, tx, eo(p)); y = GY - Math.sin(p * Math.PI) * 34 - p * 0; air = true; }
        else if (age < 720) { an = 'downslash'; x = tx; tick = (age - 420) / 100; } else { var q = (age - 720) / 280; an = 'jump'; x = lerp(tx, h.home, eo(q)); y = GY - Math.sin(q * Math.PI) * 20; air = true; } }
      else if (a.type === 'hurt') { an = 'hit'; tick = age / 100; x = h.home - 3; }
      else if (a.type === 'crush') { if (age < 300) { an = 'tumble'; x = h.home - age / 300 * 18; y = GY - Math.sin(age / 300 * Math.PI) * 10; air = true; } else if (age < 750) { an = 'fall'; x = h.home - 18; tick = 3; } else if (age < 1050) { an = 'getup'; x = h.home - 18; tick = (age - 750) / 100; } else { an = 'dash'; x = lerp(h.home - 18, h.home, (age - 1050) / 250); } }
      else if (a.type === 'dodge') { if (age < 380) { var d = age / 380; an = 'jump'; x = h.home - eo(d) * 34; y = GY - Math.sin(d * Math.PI) * 28; air = true; } else if (age < 520) { an = 'land'; x = h.home - 34; } else { an = 'dash'; x = lerp(h.home - 34, h.home, (age - 520) / 240); } }
      else if (a.type === 'win') { an = 'victory'; tick = age / 100; } }
    h.x = x; return { x: Math.round(x), y: Math.round(y), anim: an, tick: tick, flip: false, air: air }; };

  /* the m2 boss drawn at its pose time, with live extras (nudge, cracks, shutters, shield) */
  P.drawBoss = function (ctx, layer) { var b = this.boss, o = this.orig, bd = this.bd; if (bd.layer !== layer) return; var pt = this.poseT(), dx = Math.round(b.nudge + b.kb), sw = b.st === 'stun' && this.item.boss !== 'beacon' ? Math.round(Math.sin(this.t / 120) * 2) : 0;
    ctx.save(); ctx.translate(dx + sw, 0); if (layer === 'back') o.back(ctx, pt, {}); else o.deck(ctx, pt, {});
    if (this.item.boss === 'hoard' && (b.st === 'enter' || b.st === 'dead')) o.fx(ctx, pt, {}); if (this.item.boss === 'hourglass' && (b.st === 'dead' || b.st === 'rewind')) o.fx(ctx, pt, {});
    if (b.st !== 'dead' && b.st !== 'dying') this.drawCracks(ctx, pt); ctx.restore(); };
  P.drawCracks = function (ctx, pt) { var b = this.boss, n = this.f.body ? Math.floor((1 - b.hp / b.max) * 9) : b.segLost * 2; if (n <= 0 || b.st === 'enter') return; var hx = this.bd.hit(pt), r = K.rng(77);
    for (var i = 0; i < n; i++) { var x0 = hx[0] + (r() - .5) * 26, y0 = hx[1] + (r() - .5) * 22, x1 = x0 + (r() - .5) * 14, y1 = y0 + (r() - .5) * 14; pline(ctx, x0 + 1, y0 + 1, x1 + 1, y1 + 1, '#1A0E1E'); pline(ctx, x0, y0, x1, y1, '#FFFFFF'); }
    if (this.f.body && b.hp / b.max < .5) { for (var s = 0; s < 4; s++) { var a = ((this.t / 900) + s / 4) % 1; px(ctx, hx[0] - 8 + s * 5 + Math.sin(a * 6 + s) * 2, hx[1] - 20 - a * 26, 3, 3, a < .5 ? '#5A5068' : '#8A8098'); } } };
  P.drawWorldBits = function (ctx, layer) { var b = this.boss, h = this.hero, f = this.f, t = this.t, hx = this.bossHit(), self = this;
    if (layer === 'deck') {
      /* telegraphs on the deck */ if (b.st === 'tell' || (b.st === 'last' && b.stT % 900 < 620)) { var p = b.st === 'last' ? (b.stT % 900) / 620 : clamp(b.stT / b.stDur, 0, 1), big = this.bd.big;
        if (big === 'beam') { K.telegraphLine(ctx, t, hx[0] - 10, hx[1], h.home, GY - 24); K.zone(ctx, t, h.home - 22, h.home + 22, 140, 163, p); }
        else if (big === 'wheel') { K.zone(ctx, t, 36, hx[0] + 30, 148, 163, p); for (var i = 0; i < 5; i++) { var ax = 200 - i * 30 - ((t / 30) % 30); px(ctx, ax, 154, 4, 2, '#FFE0D0'); px(ctx, ax - 2, 153, 2, 4, '#FFE0D0'); } }
        else { K.zone(ctx, t, 40, 226, 146, 163, p); }
        if (f.countdown && b.st === 'tell') { var left = Math.ceil((b.stDur - b.stT) / 500); this.cd = left; } }
      if (b.st !== 'tell') this.cd = 0;
      this.fx.forEach(function (x) { if (x.type === 'scorch') { var a = t - x.t0; ctx.fillStyle = a < 600 ? '#FF7A3A' : '#2A1410'; for (var k = -16; k < 16; k += 2) ctx.fillRect(x.x + k, GY + 1 + (k & 2 ? 1 : 0), 2, 1); } });
      /* sand wave */ if (b.st === 'attack' && this.bd.big === 'sand') { var sx = this.sandX(b.stT); for (var w = 0; w < 26; w++) { var hh = Math.round(Math.max(0, 20 - Math.abs(w - 6) * 1.6)); px(ctx, sx + w, GY + 2 - hh, 1, hh, w < 6 ? '#FFE8B0' : '#E8C078'); } px(ctx, sx, GY - 18, 4, 2, '#FFF4D8'); }
      /* adds */ this.adds.forEach(function (a) { if (a.hp <= 0) return; var lg = Math.floor(t / 120 + a.id) % 2, ly = a.lunge && t - a.lunge < 200 ? -3 : 0; K.shadow(ctx, a.x, 10); coin(ctx, a.x - 3, GY - 8 + ly, 0); coin(ctx, a.x + 3, GY - 8 + ly, 0);
        px(ctx, a.x - 5, GY - 16 + ly, 10, 9, '#E8B030'); px(ctx, a.x - 5, GY - 16 + ly, 10, 2, '#FFF4A0'); px(ctx, a.x - 3, GY - 13 + ly, 2, 2, '#1A0E1E'); px(ctx, a.x + 1, GY - 13 + ly, 2, 2, '#1A0E1E'); px(ctx, a.x - 4, GY - 7, 2, 7 - lg, '#6A3A10'); px(ctx, a.x + 2, GY - 7, 2, 6 + lg, '#6A3A10');
        px(ctx, a.x - 7, GY - 22, 14, 3, '#1A0E1E'); px(ctx, a.x - 6, GY - 21, Math.round(12 * a.hp / a.max), 1, '#E8343C'); }); }
    if (layer === 'fx') {
      /* shield bubble */ if (b.shield) { ring(ctx, hx[0], hx[1] + 14, 42, 2, Math.floor(t / 100) % 2 ? '#9FD8FF' : '#5AA8E8'); ring(ctx, hx[0], hx[1] + 14, 38, 1, 'rgba(159,216,255,0.5)'); }
      /* eye shutters (beacon weak spot) */ if (f.eye && this.attackable() && this.item.boss === 'beacon') { var e = this.eye, cyc = KN.eyeOpen + KN.eyeShut, ph = e.t % cyc, cl = ph < KN.eyeShut ? Math.min(1, ph / 200, (KN.eyeShut - ph) / 200) : 0, ly2 = hx[1] - 15, cx = hx[0];
        if (cl > 0) { var wv = Math.round(16 * cl); px(ctx, cx - 17, ly2, wv, 28, '#4A4458'); px(ctx, cx + 17 - wv, ly2, wv, 28, '#4A4458'); for (var r2 = 0; r2 < 28; r2 += 5) { px(ctx, cx - 17, ly2 + r2, wv, 1, '#2A2438'); px(ctx, cx + 17 - wv, ly2 + r2, wv, 1, '#2A2438'); } }
        else { var bl = Math.floor(t / 120) % 2; ring(ctx, cx, hx[1], 22 + bl, 1, '#FF5AD0'); px(ctx, cx - 26, hx[1], 6, 1, '#FF5AD0'); px(ctx, cx + 21, hx[1], 6, 1, '#FF5AD0'); px(ctx, cx, hx[1] - 26, 1, 6, '#FF5AD0'); px(ctx, cx, hx[1] + 14, 1, 6, '#FF5AD0');
          var left = 1 - (ph - KN.eyeShut) / KN.eyeOpen; px(ctx, cx - 16, hx[1] + 24, 32, 3, '#1A0E1E'); px(ctx, cx - 15, hx[1] + 25, Math.round(30 * left), 1, '#FF5AD0'); } }
      /* body pips (diegetic segments): four lamps on the gallery */ if (f.body && this.item.boss === 'beacon' && b.st !== 'enter') { var gy = Math.round(bTop(this.poseT()) + 46), segs = this.segOf(b.hp); for (var q = 0; q < 4; q++) { var on = q < segs, lx2 = 238 + q * 16; px(ctx, lx2, gy - 9, 8, 9, '#1A0E1E'); px(ctx, lx2 + 1, gy - 8, 6, 7, on ? (Math.floor(t / 150 + q) % 4 ? '#FFD86A' : '#FFF0B0') : '#3A3448'); if (on) { px(ctx, lx2 + 2, gy - 7, 2, 2, '#FFFFFF'); px(ctx, lx2 - 1, gy - 12, 10, 2, 'rgba(255,216,106,0.5)'); } } }
      /* beam */ if (b.st === 'attack' && this.bd.big === 'beam' || (b.st === 'last' && b.stT % 900 >= 620)) { var fp = b.st === 'last' ? ((b.stT % 900) - 620) / 280 : b.stT / 420, wd = fp < .2 ? lerp(2, 9, fp / .2) : lerp(9, 1, (fp - .2) / .8), tx2 = h.home - 6, ty3 = GY - 8, lx = hx[0] - 10, ly = hx[1];
        for (var bx = tx2; bx < lx; bx++) { var p2 = (bx - tx2) / (lx - tx2), yc = lerp(ty3, ly, p2), ww = wd * (0.5 + p2 * .5); ctx.fillStyle = '#FF8A3A'; ctx.fillRect(bx, Math.round(yc - ww - 1), 1, Math.round(ww * 2 + 2)); ctx.fillStyle = '#FFE89A'; ctx.fillRect(bx, Math.round(yc - ww * .6), 1, Math.max(1, Math.round(ww * 1.2))); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx, Math.round(yc - ww * .2), 1, Math.max(1, Math.round(ww * .4))); } }
      /* stun / break marks */ if (b.st === 'stun') K.dizzy(ctx, t, hx[0], hx[1] - 34, 14, b.exhaust || b.mult > 1 ? '#FFE070' : '#FFFFFF');
      if (b.finishReady && this.attackable()) { var fy = hx[1] - 40 + Math.round(Math.sin(t / 120) * 2); px(ctx, hx[0] - 1, fy - 8, 3, 9, '#FFE070'); px(ctx, hx[0] - 1, fy + 3, 3, 3, '#FFE070'); ring(ctx, hx[0], hx[1], 26 + (Math.floor(t / 100) % 2) * 2, 2, '#FFE070', 0, Math.PI * 2); }
      if (b.enraged && b.st !== 'dead') { for (var s = 0; s < 5; s++) { var a2 = ((t / 600) + s / 5) % 1; px(ctx, hx[0] - 20 + s * 10, hx[1] - 10 - a2 * 40, 2, 3, a2 < .5 ? '#FF5A3A' : '#A82A20'); } }
      /* effects list */ this.fx.forEach(function (x) { self.drawFx(ctx, x); });
      /* the chest of the full payout */ if (this.chest) { var ca = t - this.chest.t0; if (ca > 0 && b.st === 'dead') { var cyy = ca < 500 ? lerp(40, GY - 10, ca / 500 * ca / 500) : GY - 10 - (ca < 700 ? Math.sin((ca - 500) / 200 * Math.PI) * 6 : 0), cx2 = this.chest.x, open = ca > 1100;
          K.shadow(ctx, cx2, 18); px(ctx, cx2 - 9, cyy - 4, 18, 12, '#8A4A28'); px(ctx, cx2 - 9, cyy - 4, 18, 2, '#E8B030'); px(ctx, cx2 - 9, cyy + 3, 18, 1, '#E8B030'); px(ctx, cx2 - 10, cyy - 11 - (open ? 4 : 0), 20, 7, '#A85A30'); px(ctx, cx2 - 1, cyy - 5, 3, 4, '#FFE070');
          if (open && ca < 2600) { var bh = Math.min(70, (ca - 1100) / 4); for (var r3 = 0; r3 < bh; r3++) { px(ctx, cx2 - 5 + Math.round(Math.sin(r3 / 4 + t / 90) * 1), cyy - 12 - r3, 10, 1, r3 % 6 < 3 ? '#C08AFF' : '#E8C8FF'); } }
        } }
      /* flyers (coins and items in flight) */ this.flyers.forEach(function (c) { var a3 = t - c.t0; if (a3 < 0) return; var p3 = clamp(a3 / c.dur, 0, 1), e3 = p3 * p3 * (3 - 2 * p3), x3 = lerp(c.x, c.tx, e3), y3 = lerp(c.y, c.ty, e3) - Math.sin(p3 * Math.PI) * c.arc;
        if (c.item) { pline(ctx, x3 - 7, y3 + 5, x3 + 7, y3 - 5, '#E8E8F0', 2); px(ctx, x3 - 8, y3 + 4, 4, 3, '#C08AFF'); px(ctx, x3 - 4, y3 + 1, 2, 6, '#FFE070'); } else coin(ctx, x3, y3, Math.floor(t / 60 + c.x)); }); } };
  P.drawFx = function (ctx, x) { var a = this.t - x.t0, p, i;
    switch (x.type) {
      case 'spark': if (a < 140) K.spark(ctx, Math.round(x.x), Math.round(x.y), a < 60 ? 5 : 3, x.col); x.dur = 160; break;
      case 'slash': if (a < 200) { p = a / 200; ring(ctx, x.x, x.y, 12, 2, x.col, -1.2 + p, 0.4 + p); } x.dur = 220; break;
      case 'after': if (a < 400) { ctx.fillStyle = 'rgba(159,232,255,' + (0.5 - a / 800) + ')'; ctx.fillRect(x.x - 6, x.y - 34, 12, 34); } x.dur = 420; break;
      case 'heal': if (a < 900) { for (i = 0; i < 8; i++) { var hy = x.y - (a / 900) * 40 - i * 4; px(ctx, x.x - 12 + i * 3, hy, 2, 2, i % 2 ? '#6AFF7A' : '#C8FFC8'); } } x.dur = 920; break;
      case 'puff': if (a < 700) { for (i = 0; i < 5; i++) px(ctx, x.x + Math.cos(i * 1.3) * a / 40, x.y - a / 30 - i, 3, 3, '#8A8098'); } x.dur = 720; break;
      case 'shards': x.dur = 900; if (a < 900) { var r = K.rng(x.n * 7 + Math.round(x.x)); for (i = 0; i < x.n; i++) { var vx = (r() - .5) * 140, vy = -40 - r() * 100, s = a / 1000, sx = x.x + vx * s, sy = x.y + vy * s + 260 * s * s; if (sy > GY + 2) sy = GY + 2; px(ctx, sx, sy, 2, 2, i % 3 ? x.col : '#FFFFFF'); } } break;
      case 'chunk': x.dur = 1000; if (a < 1000) { p = a / 1000; var cx = lerp(x.x, x.x + 20, p), cy = x.y + 180 * p * p - 30 * p; px(ctx, cx - x.w / 2, cy, x.w, 5, '#E8343C'); px(ctx, cx - x.w / 2, cy, x.w, 1, '#FF8A70'); px(ctx, cx - x.w / 2, cy + 5, x.w, 1, '#1A0E1E'); } break;
      /* the four card shapes: ONE big shape, a third of the screen */
      case 'arc': x.dur = 420; if (a < 420) { p = a / 420; for (i = 0; i < 6; i++) ring(ctx, x.x - 6, x.y, 46 - i * 2, 1, i < 2 ? '#FFFFFF' : i < 4 ? x.col : x.dk, -1.9 + p * .6, 1.1 + p * .6); } break;
      case 'pillar': x.dur = 480; if (a < 480) { p = a / 480; var w = Math.round(lerp(34, 6, p)); px(ctx, x.x - w / 2, 0, w, GY, x.col); px(ctx, x.x - w / 4, 0, w / 2, GY, '#FFF0C0'); for (i = 0; i < 6; i++) px(ctx, x.x - 30 + i * 12, GY - 10 - (a / 6 + i * 13) % 50, 3, 6, x.col); } break;
      case 'cross': x.dur = 460; if (a < 460) { p = Math.min(1, a / 120); var L = 44 * p; pline(ctx, x.x - L, x.y - L, x.x + L, x.y + L, x.dk, 7); pline(ctx, x.x - L, x.y + L, x.x + L, x.y - L, x.dk, 7); pline(ctx, x.x - L, x.y - L, x.x + L, x.y + L, x.col, 4); pline(ctx, x.x - L, x.y + L, x.x + L, x.y - L, x.col, 4); pline(ctx, x.x - L, x.y - L, x.x + L, x.y + L, '#FFFFFF', 1); pline(ctx, x.x - L, x.y + L, x.x + L, x.y - L, '#FFFFFF', 1); } break;
      case 'ring': x.dur = 520; if (a < 520) { p = eo(a / 520); ring(ctx, x.x, x.y, 8 + p * 54, 4, x.col); ring(ctx, x.x, x.y, 6 + p * 40, 2, '#FFFFFF'); for (i = 0; i < 10; i++) { var an = i / 10 * Math.PI * 2; pline(ctx, x.x + Math.cos(an) * 10, x.y + Math.sin(an) * 8, x.x + Math.cos(an) * (16 + p * 40), x.y + Math.sin(an) * (12 + p * 32), x.col, 2); } } break;
      case 'finisher': x.dur = 700; if (a < 700) { p = Math.min(1, a / 140); var L2 = 70 * p; pline(ctx, x.x - L2, x.y - L2 * .7, x.x + L2, x.y + L2 * .7, '#8A5A10', 9); pline(ctx, x.x - L2, x.y - L2 * .7, x.x + L2, x.y + L2 * .7, '#FFE070', 5); pline(ctx, x.x - L2, x.y - L2 * .7, x.x + L2, x.y + L2 * .7, '#FFFFFF', 2);
        if (a > 120) { var q = eo((a - 120) / 580); ring(ctx, x.x, x.y, 10 + q * 60, 3, '#FFE070'); } } break; } };

  /* ---------------------------------------------------------------- the M2 render adapter */
  P.scene = function () { var o = { noHud: true, shake: this.shake }, b = this.boss; if (this.tint) { if (this.tint.col === 'red') o.red = this.tint.v; if (this.tint.col === 'sepia') o.sepia = this.tint.v; }
    if (b.st === 'tell' || (b.st === 'last')) o.red = Math.max(o.red || 0, .25); if (this.flash) o.flash = this.flash.c; if (b.st === 'enter' && this.f.entrance === 'full' && b.stT < 700) o.red = .5; return o; };
  P.render = function (oc, off) { var self = this, B = { name: this.bd.name,
      scene: function () { return self.scene(); }, back: function (ctx) { self.drawBoss(ctx, 'back'); },
      deck: function (ctx) { self.drawBoss(ctx, 'deck'); self.drawWorldBits(ctx, 'deck'); }, hero: function () { return self.heroState(); },
      fx: function (ctx) { self.drawWorldBits(ctx, 'fx'); }, text: function () { return []; } };
    var g = off.getContext('2d'); K.render(B, this.t, g);
    /* camera: zoom toward the boss on punches */ var z = this.cam.z, hx = this.bossHit(), cx = lerp(160, (hx[0] + this.hero.home) / 2, clamp((z - 1) * 5, 0, 1)), cy = lerp(90, 100, clamp((z - 1) * 5, 0, 1));
    var sw = W * S / z, sh = H * S / z, sx = clamp(cx * S - sw / 2, 0, W * S - sw), sy = clamp(cy * S - sh / 2, 0, H * S - sh);
    oc.imageSmoothingEnabled = false; oc.drawImage(off, sx, sy, sw, sh, 0, 0, W * S, H * S);
    var zt = { s: S * z, ox: sx * z, oy: sy * z }; texts(oc, this.popTexts(), zt); this.drawHud(oc); };
  P.popTexts = function () { var t = this.t, out = []; this.pops.forEach(function (p) { var a = t - p.t0, k = a < 110 ? 1 + .4 * Math.sin(a / 110 * Math.PI) : 1, x = p.x, y = p.y - (p.rise ? Math.min(a, 400) / 400 * p.rise : 0);
      if (p.fly) { var q = clamp(a / p.dur, 0, 1); x = lerp(p.x, p.fly.x, eo(q)); y = lerp(p.y, p.fly.y, eo(q)) - Math.sin(q * Math.PI) * 20; }
      out.push({ s: p.s, x: x, y: y, size: p.size * k, col: p.col, a: a > p.dur - 150 ? Math.max(0, (p.dur - a) / 150) : 1 }); }); return out; };

  /* ---------------------------------------------------------------- HUD (not zoomed): plate + segmented boss bar, captain bar, four cards, coins */
  var hud = document.createElement('canvas'); hud.width = W; hud.height = H; var hc = hud.getContext('2d');
  P.barX = function (k) { var x0 = 78, w = 146, n = this.boss.segs, sw = w / n; return { x: Math.round(x0 + (k - 1) * sw), w: Math.round(sw) }; };
  P.drawHud = function (oc) { var b = this.boss, h = this.hero, f = this.f, t = this.t, T = []; hc.clearRect(0, 0, W, H);
    var showBar = !f.body, fill = b.st === 'enter' ? clamp((b.stT - (f.entrance === 'full' ? 2000 : 300)) / (f.entrance === 'full' ? 900 : 900), 0, 1) : 1;
    if (b.st !== 'dead' || b.stT < 600) {
      /* portrait + name plate */ px(hc, 54, 3, 22, 22, '#0E0A1C'); px(hc, 54, 3, 22, 1, '#8A1622'); px(hc, 54, 24, 22, 1, '#8A1622'); if (this.orig._pt) hc.drawImage(this.orig._pt, 55, 4);
      if (b.enraged || b.phase > 1) { px(hc, 54, 3, 1, 22, '#FF3A2A'); px(hc, 75, 3, 1, 22, '#FF3A2A'); }
      T.push({ s: this.bd.name, x: 79, y: 7.5, size: 8, col: b.enraged ? '#FF8A5A' : '#FFE8D0', align: 'left' });
      if (showBar) { var x0 = 78, w = 146, y0 = 13, hh = 7, n = b.segs, segHp = b.max / n, pulse = Math.floor(t / 120) % 2;
        px(hc, x0 - 1, y0 - 1, w + 2, hh + 2, '#0E0A1C');
        for (var k = 1; k <= n; k++) { var bx = this.barX(k), lo = (k - 1) * segHp, frac = clamp((b.hp - lo) / segHp, 0, 1), gfrac = clamp((b.ghost - lo) / segHp, 0, 1), on = (k - 1) / n < fill;
          px(hc, bx.x, y0, bx.w - 1, hh, '#3A0A12'); if (!on) continue;
          var col = b.phase > 1 ? '#B0203A' : '#E8343C', hi = b.phase > 1 ? '#E85A70' : '#FF8A70';
          if (b.finishReady && k === b.finishSeg && pulse) { col = '#FFC83A'; hi = '#FFF0A0'; }
          if (f.last && b.lastDone && k === 1 && pulse) { col = '#FF5A3A'; }
          px(hc, bx.x, y0, Math.round((bx.w - 1) * gfrac), hh, '#FFD0C0'); px(hc, bx.x, y0, Math.round((bx.w - 1) * frac), hh, col); px(hc, bx.x, y0, Math.round((bx.w - 1) * frac), 1, hi);
          if (frac <= 0) { pline(hc, bx.x + 3, y0 + 1, bx.x + bx.w - 5, y0 + hh - 2, '#1A0E1E'); }
          if (f.finish && frac > 0) px(hc, bx.x + Math.round((bx.w - 1) * KN.finishAt), y0 + hh - 2, 1, 2, '#FFE070'); }
        if (b.shield) { px(hc, x0, y0, w, hh, 'rgba(90,200,255,0.55)'); px(hc, x0, y0, w, 1, '#DFF6FF'); T.push({ s: 'SHIELD', x: x0 + w / 2, y: y0 + 3.5, size: 7, col: '#FFFFFF' }); }
        if (b.enraged && pulse) { px(hc, x0 - 1, y0 - 1, w + 2, 1, '#FF5A3A'); px(hc, x0 - 1, y0 + hh, w + 2, 1, '#FF5A3A'); }
        var segsLeft = this.segOf(b.hp); T.push({ s: 'x' + segsLeft, x: x0 + w + 3, y: y0 + 3.5, size: 8, col: '#FFB0A0', align: 'left' });
        if (b.mult > 1 && b.st === 'stun') T.push({ s: 'x' + b.mult, x: x0 + w / 2, y: y0 + 3.5, size: 8, col: '#FFE070' });
        /* meters under the bar */ var my = y0 + hh + 2;
        if (f.guard) { px(hc, x0, my, w, 3, '#1A2440'); px(hc, x0, my, Math.round(w * b.guard / b.guardMax), 3, b.mult > 1 ? '#FFE070' : '#8FD0FF'); px(hc, x0, my, Math.round(w * b.guard / b.guardMax), 1, '#E0F4FF'); T.push({ s: b.guard > 0 ? 'GUARD' : 'BROKEN', x: x0 - 3, y: my + 1.5, size: 6.5, col: '#9FD8FF', align: 'right' }); }
        if (f.interrupt && b.st === 'tell') { var sp = clamp(b.stagger / KN.staggerNeed, 0, 1); px(hc, x0, my, w, 4, '#2A2440'); px(hc, x0, my, Math.round(w * sp), 4, '#FFFFFF'); px(hc, x0, my + 4, Math.round(w * (1 - b.stT / b.stDur)), 1, '#FF5A3A'); T.push({ s: 'STOP IT', x: x0 - 3, y: my + 2, size: 7, col: '#FFFFFF', align: 'right' }); }
        if (f.enrage && !b.enraged && b.st !== 'enter') { var left = Math.max(0, Math.ceil((KN.enrageMs - this.ft) / 1000)); this.sandIcon(hc, x0 + w + 16, 4, 1 - this.ft / KN.enrageMs); T.push({ s: left + 's', x: x0 + w + 24, y: 9, size: 8, col: left <= 5 && pulse ? '#FF5A3A' : '#FFE8D0', align: 'left' }); }
        if (f.par && b.st !== 'enter') { var sec = this.ft / 1000, ok = this.ft <= KN.par; T.push({ s: '0:' + ('0' + Math.floor(sec)).slice(-2), x: x0 + 2, y: my + 4, size: 8, col: ok ? '#FFE070' : '#FFB0A0', align: 'left' }); T.push({ s: 'PAR 0:' + KN.par / 1000, x: x0 + w, y: my + 4, size: 8, col: '#C8B8A0', align: 'right' }); } }
      else { /* diegetic: no bar, only the name */ }
    }
    /* AUTO chip */ px(hc, 4, 4, 26, 11, '#1C6A2A'); px(hc, 4, 4, 26, 1, '#6AE07A'); px(hc, 4, 14, 26, 1, '#0A3A14'); T.push({ s: f.ai === 'smart' ? 'SMART' : 'AUTO', x: 17, y: 9.5, size: 7.5, col: '#E8FFE8' });
    /* coins */ px(hc, 284, 3, 34, 12, '#0E0A1C'); px(hc, 284, 3, 34, 1, '#C89A30'); px(hc, 284, 14, 34, 1, '#C89A30'); coin(hc, 290, 9, Math.floor(t / 90) % 4 === 0 ? 1 : 0); T.push({ s: fmt(this.coinShow), x: 316, y: 9, size: 8, col: '#FFE070', align: 'right' });
    /* captain: over-head bar + big bar by the cards */ var hs = this.heroState(), hf = h.hp / h.max, low = hf < .3, hcol = low ? '#FF5A3A' : '#4ADE5A';
    px(hc, hs.x - 11, hs.y - 60, 22, 4, '#0E0A1C'); px(hc, hs.x - 10, hs.y - 59, Math.round(20 * h.ghost / h.max), 2, '#FFD0C0'); px(hc, hs.x - 10, hs.y - 59, Math.round(20 * hf), 2, hcol);
    px(hc, 6, 165, 100, 11, '#0E0A1C'); px(hc, 7, 166, Math.round(98 * h.ghost / h.max), 9, '#FFD0C0'); px(hc, 7, 166, Math.round(98 * hf), 9, hcol); px(hc, 7, 166, Math.round(98 * hf), 1, low ? '#FFB0A0' : '#B8FFB8');
    px(hc, 2, 166, 3, 3, '#FF4A5A'); px(hc, 5, 166, 0, 0, '#FF4A5A'); T.push({ s: Math.round(h.hp) + ' / ' + h.max, x: 56, y: 170.5, size: 7.5, col: '#FFFFFF' });
    /* cards */ h.cards.forEach(function (c, i) { var x = 116 + i * 23, y = 161, full = c.v >= 1, fh = Math.round(15 * c.v); px(hc, x, y, 20, 17, '#0E0A1C'); px(hc, x + 1, y + 1, 18, 15, '#141A34'); px(hc, x + 1, y + 1, 18, 1, c.c.dk); px(hc, x + 1, y + 16 - fh, 18, fh, c.c.col);
      if (full && Math.floor(t / 200) % 2) { px(hc, x, y, 20, 1, '#FFE070'); px(hc, x, y + 16, 20, 1, '#FFE070'); px(hc, x, y, 1, 17, '#FFE070'); px(hc, x + 19, y, 1, 17, '#FFE070'); }
      var gx = x + 10, gy = y + 8; hc.fillStyle = '#FFFFFF'; if (i === 0) { pline(hc, gx - 5, gy + 4, gx + 5, gy - 4, '#FFFFFF', 2); } else if (i === 1) { px(hc, gx - 2, gy - 6, 4, 12, '#FFFFFF'); } else if (i === 2) { pline(hc, gx - 4, gy - 4, gx + 4, gy + 4, '#FFFFFF', 2); pline(hc, gx - 4, gy + 4, gx + 4, gy - 4, '#FFFFFF', 2); } else { ring(hc, gx, gy, 5, 2, '#FFFFFF'); } });
    /* countdown digits over the danger zone */ if (this.cd) T.push({ s: String(this.cd), x: h.home + 30, y: 132, size: 22, col: '#FF4A4A' });
    /* par stars */ if (this.stars && b.st === 'dead') { var a = t - this.payT, names = ['KILL', 'FAST', 'CLEAN']; this.stars.forEach(function (on, i) { if (a < 400 + i * 500) return; var x = 124 + i * 36, y = 92, k = Math.min(1, (a - 400 - i * 500) / 150);
        for (var r = 0; r < 9 * k; r++) { var ww = Math.round((r < 4 ? r * 2 + 1 : (9 - r) * 2 + 4)); px(hc, x - ww / 2, y - 9 + r * 2, ww, 2, on ? (r < 2 ? '#FFF4A0' : '#FFD23C') : '#4A4060'); }
        T.push({ s: names[i], x: x, y: y + 16, size: 8, col: on ? '#FFE070' : '#A898C0' }); }); }
    oc.imageSmoothingEnabled = false; oc.drawImage(hud, 0, 0, W * S, H * S); texts(oc, T); };
  P.sandIcon = function (g, x, y, p) { px(g, x, y, 9, 1, '#D8A040'); px(g, x, y + 10, 9, 1, '#D8A040'); for (var r = 0; r < 4; r++) { px(g, x + 1 + r, y + 1 + r, 7 - r * 2, 1, r >= Math.round(4 * (1 - p)) ? '#E8C078' : '#3A3050'); px(g, x + 1 + r, y + 9 - r, 7 - r * 2, 1, r < Math.round(4 * (1 - p)) ? '#E8C078' : '#3A3050'); } px(g, x + 4, y + 5, 1, 1, '#E8C078'); };

  window.P8K = { World: World, KN: KN, BOSS: BOSS, STEP: STEP, W: W, H: H, S: S, boot: function (cb) { K.boot(cb); } };
})();
