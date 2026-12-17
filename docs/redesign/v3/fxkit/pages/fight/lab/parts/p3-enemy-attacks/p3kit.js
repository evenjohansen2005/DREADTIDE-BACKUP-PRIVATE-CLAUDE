/* P3 ENEMY ATTACKS (parts lane, brief 063): the kit. A small REAL-TIME fight on the swarm deck, drawn with the dojo engine's own sprites
   (DJ.fig / DJ.spr / DJ.digits; ../../dojo/engine.js is loaded, never edited) and the m1 swarm enemies (../../swarm/m1-enemies/m1_cast.js).
   Deterministic: fixed 60 Hz steps and a seeded random, so seek(id, ms) always gives the same frame.

   The numbers (brainstorm 31): captain 1,000 HP, basic hit 40-60 every 0.6 s, crit x2 at 15 %. Fodder 60 HP / 8 dmg, regular 220 / 25 every 1.6 s,
   elite 900 / 60 (wind-up 0.8 s), boss 6,000 in 4 segments (big attack 250, wind-up 1.5 s).

   FEEDBACK LADDER (one rule for every attack, by the damage's share of the captain's max HP):
     CHIP   < 2.5 %  : tiny red number, no flinch, 1 px nudge
     LIGHT  < 5 %    : red number size 2, flinch pose 180 ms, 2 px knockback
     HEAVY  < 12 %   : number size 3 on a dark plate, stagger 320 ms, 6 px knockback, 2 px shake 160 ms, 40 ms hit-stop, red edge bands 120 ms
     CRUSH  >= 12 %  : number size 4 + '!', knocked down (air, lie, get up ~1.2 s), 4-5 px shake, 120 ms hit-stop, red edge + dark-red frame 200 ms
   A flinch budget (one new flinch per 260 ms) stops a crowd from making him vibrate; numbers inside a merge window add into ONE counting number.

   window.P3K = { boot, World, tierOf, ... } (used by p3items.js and page.js). */
(function () {
  'use strict';
  var E = window.DJ, W = 256, H = 144, K = 5, GY = 126, COL = E.COL, R = Math.round, clamp = E.clamp, lerp = E.lerp, eo = E.eo, ei = E.ei;
  var STEP = 1000 / 60;
  var HERO_X = 64;

  /* ------------------------------------------------------------ knobs (every number in one place) */
  var KN = {
    heroMax: 1000, heroDmg: [40, 60], heroEvery: 600, crit: 0.15, critMul: 2,
    tier: { chip: 0.025, light: 0.05, heavy: 0.12 },
    flinchBudget: 260, waveHeal: 0.12, secondWindAt: 0.15, secondWindTo: 0.6,
    respawn: 900
  };

  /* ------------------------------------------------------------ the deck (a copy of the dojo's deck picture: bgCanvas is not exported) */
  var BG = null;
  function deckBg() {
    if (BG) return BG; var p = E.PAL.deck, c = document.createElement('canvas'); c.width = W + 24; c.height = H + 24; var b = c.getContext('2d'), i, o = GY - 150 + 12, WW = W + 24;
    b.fillStyle = p.sky; b.fillRect(0, 0, WW, H + 24); b.fillStyle = p.sky2; b.fillRect(0, 60 + o, WW, 40); b.fillStyle = p.sky3; b.fillRect(0, 88 + o, WW, 22);
    b.fillStyle = p.sea; b.fillRect(0, 110 + o, WW, 20); b.fillStyle = p.seaL; for (i = 0; i < 30; i++) b.fillRect((i * 37) % WW, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = p.rail; b.fillRect(0, 124 + o, WW, 6); b.fillStyle = p.post; for (i = 0; i < WW; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 116 + o, WW, 2);
    b.fillStyle = p.under; b.fillRect(0, 130 + o, WW, 12);
    b.fillStyle = p.deck; b.fillRect(0, 142 + o, WW, 80); b.fillStyle = p.deckL; b.fillRect(0, 142 + o, WW, 2); b.fillStyle = p.deckD; for (i = 0; i < 8; i++) b.fillRect(0, 148 + o + i * 7, WW, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % WW, 148 + o + (i % 8) * 7, 1, 7);
    b.fillStyle = p.star; for (i = 0; i < 18; i++) b.fillRect((i * 71 + 13) % WW, 6 + (i * 17) % 40, 1, 1);
    // a moon and the warm backlight pool where the fight is (COMMON 27): solid bands, no gradient
    b.fillStyle = '#FFF4D8'; E.disc(b, 222, 30, 10, 1); b.fillStyle = '#E0CFA0'; E.disc(b, 218, 27, 2, 1); E.disc(b, 226, 34, 2, 1);
    b.fillStyle = '#3A2A3A'; b.fillRect(0, 98 + o, WW, 2);
    BG = c; return c;
  }

  /* ------------------------------------------------------------ sprite helpers */
  var TOP = {};
  function topOf(h) {   // art px from the feet to the top of the head (measured once from the idle frame)
    if (TOP[h.id] !== undefined) return TOP[h.id];
    var c = E.spr(h, 'idle', 0, true), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, y, x, top = 130;
    outer: for (y = 0; y < 150; y++) for (x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 60) { top = y; break outer; }
    TOP[h.id] = 130 - top; return TOP[h.id];
  }
  var LEN = {};
  function alen(h, an) { var k = h.id + '|' + an; if (LEN[k] === undefined) LEN[k] = Math.max(1, window.PEOPLE.len(h, an)); return LEN[k]; }
  function tk(h, an, ms, per, loop) { var n = alen(h, an), t = Math.floor(ms / (per || 80)); return loop ? t % n : Math.min(n - 1, t); }

  /* ------------------------------------------------------------ text on the 1280 x 720 layer */
  function word(D, text, x, y, size, col, sh) {
    D.save(); D.font = size + "px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'middle';
    var o = Math.max(3, R(size / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [o + 2, o + 2]].forEach(function (d) { D.fillText(text, x + d[0], y + d[1]); });
    if (sh) { D.fillStyle = sh; D.fillText(text, x + 2, y + 2); } D.fillStyle = col; D.fillText(text, x, y); D.restore();
  }

  /* ------------------------------------------------------------ the world */
  function World(item) {
    this.item = item; this.reset();
  }
  World.prototype.reset = function () {
    var it = this.item;
    this.t = 0; this.rnd = E.rng(it.seed || 7); this.stop = 0; this.shakeA = 0; this.shakeT = 0; this.shakeD = 1; this.edge = 0; this.edgeD = 1; this.edgeK = 0; this.tint = 0;
    this.foes = []; this.proj = []; this.fx = []; this.nums = []; this.words = []; this.marks = []; this.coins = 0; this.coinFly = [];
    this.log = []; this.taken = 0; this.dealt = 0; this.kills = 0; this.lastSpawn = -1e9; this.emptySince = null; this.wave = 1;
    this.hero = { h: E.hero, x: HERO_X, base: HERO_X, ox: 0, vx: 0, y: GY, hp: KN.heroMax, max: KN.heroMax, ghost: KN.heroMax, ghostT: 0, st: 'idle', sa: 0, sd: 0, atkCd: 300, swing: null, flip: false, lastFlinch: -1e9, soot: 0, stun: 0, grabbed: null, passive: !!it.passive, turn: 0 };
    this.lastHeroNum = null;
    if (it.setup) it.setup(this);
  };
  World.prototype.r = function (a, b) { return a + (b - a) * this.rnd(); };
  World.prototype.ev = function (e, v) { this.log.push({ t: +(this.t / 1000).toFixed(2), e: e, v: v }); if (this.log.length > 400) this.log.shift(); };

  /* a foe. o = { id (enemy recipe), x (home), hp, tier: fodder|regular|elite|boss, atk: attack def, cd0, enter: 'walk'|'drop'|'here', y, small, name, boss } */
  World.prototype.addFoe = function (o) {
    if (!o.raw) { o.raw = 1; o.x = R(HERO_X + (o.x - 78) * 1.3); }   // item x values were laid out for a captain at 78: spread 1.3x from him
    var h = o.boss ? E.bossH(o.id) : E.foeH(o.id), f = { o: o, h: h, home: o.x, x: o.enter === 'here' ? o.x : W + 30, y: o.y || GY, hp: o.hp, max: o.hp, ghost: o.hp, ghostT: 0, tier: o.tier || 'regular',
      atk: o.atk, st: o.enter === 'here' ? 'idle' : 'walk', sa: 0, cd: o.cd0 !== undefined ? o.cd0 : 700 + this.rnd() * 900, hurtT: -1e9, dead: false, flip: o.flip === undefined ? true : o.flip, id: o.id, seq: 0, wob: 0, guard: o.guard || 0, gmax: o.guard || 0, half: !!o.boss, tag: o.tag || '', stunT: 0 };
    f.top = o.boss ? 100 : topOf(h);
    this.foes.push(f); return f;
  };
  World.prototype.alive = function () { return this.foes.filter(function (f) { return !f.dead; }); };
  World.prototype.front = function () { var a = this.alive().filter(function (f) { return f.st !== 'walk' || f.x < W - 10; }); a.sort(function (p, q) { return Math.abs(p.x - this.hero.x) - Math.abs(q.x - this.hero.x); }.bind(this)); return a[0] || null; };

  /* ------------------------------------------------------------ damage tiers */
  function tierOf(d, max) { var s = d / (max || KN.heroMax); return s < KN.tier.chip ? 'chip' : s < KN.tier.light ? 'light' : s < KN.tier.heavy ? 'heavy' : 'crush'; }

  /* the captain is hit. o = { kind, from (x), kb, down, stun, word, col, merge (ms), soot, noFlinch, plate, label } */
  World.prototype.hurtHero = function (dmg, o) {
    o = o || {}; var hr = this.hero, t = this.t, tier = o.tier || tierOf(dmg, hr.max); dmg = Math.max(1, R(dmg));
    if (this.item.hurtHook) { var r = this.item.hurtHook(this, dmg, o, tier); if (r === false) return; if (typeof r === 'number') dmg = r; }
    hr.hp = Math.max(0, hr.hp - dmg); hr.ghostT = t + 380; this.taken += dmg; this.ev('hurt', dmg);
    var dir = o.from !== undefined && o.from < hr.x ? 1 : -1, kb = o.kb !== undefined ? o.kb : { chip: 1, light: 2, heavy: 6, crush: 14 }[tier];
    // knockback + pose
    var canFlinch = t - hr.lastFlinch > KN.flinchBudget && hr.st !== 'down' && hr.st !== 'grab';
    if ((tier === 'crush' || o.down) && hr.st !== 'grab') { hr.st = 'down'; hr.sa = t; hr.sd = 1300; hr.vx = dir * (o.kbV || 70); hr.swing = null; hr.lastFlinch = t; }
    else if (canFlinch && !o.noFlinch && tier !== 'chip') { hr.st = tier === 'heavy' ? 'stagger' : 'flinch'; hr.sa = t; hr.sd = tier === 'heavy' ? 320 : 180; hr.swing = null; hr.lastFlinch = t; hr.ox += dir * kb; }
    else hr.ox += dir * Math.min(kb, 1);
    if (o.stun) { hr.stun = t + o.stun; }
    if (o.soot) hr.soot = t + o.soot;
    // screen
    if (tier === 'heavy') { this.shake(2, 160); this.hitstop(40); this.flashEdge(120, 1); }
    if (tier === 'crush') { this.shake(o.shake || 5, 320); this.hitstop(o.stop || 120); this.flashEdge(220, 2); }
    // the number (left of him, red), merged inside a window
    var top = topOf(hr.h), merge = o.merge !== undefined ? o.merge : (this.item.merge || 0), n = this.lastHeroNum;
    if (merge && n && t - n.last < merge && n.age < 1400) { n.to += dmg; n.hits++; n.last = t; n.bump = t; n.tier = tierOf(n.to, hr.max); n.age = Math.min(n.age, 200); }
    else { n = { hero: true, x: hr.x - 18 + (this.rnd() * 4 - 2), y: hr.y - top - 4, to: dmg, from: 0, hits: 1, last: t, bump: t, age: 0, tier: tier, col: o.col || COL.red, sh: o.sh || COL.redD, label: o.label || null, plate: o.plate }; this.nums.push(n); this.lastHeroNum = n; }
    if (o.word) this.say(o.word, hr.x, hr.y - top - 20, o.wordCol || COL.red, o.wordSize);
    // second wind keeps the loop alive (losing is lane p9's job)
    if (hr.hp <= hr.max * KN.secondWindAt && !this.item.noSecondWind) { var w = this; w.later(500, function () { hr.hp = R(hr.max * KN.secondWindTo); hr.ghost = hr.hp; w.say('SECOND WIND', hr.x, hr.y - top - 30, COL.grnL, 54); w.ev('special', 'second_wind'); w.burst(hr.x, hr.y - 20, [COL.grnL, COL.grn, COL.pale], 14); }); }
    if (this.item.afterHurt) this.item.afterHurt(this, dmg, o, tier);
  };
  World.prototype.heal = function (v) { var hr = this.hero; v = R(v); if (v <= 0) return; hr.hp = Math.min(hr.max, hr.hp + v); hr.ghost = Math.max(hr.ghost, hr.hp); this.nums.push({ hero: true, heal: true, x: hr.x - 18, y: hr.y - topOf(hr.h) - 4, to: v, from: 0, hits: 1, last: this.t, bump: this.t, age: 0, tier: 'light', col: COL.grnL, sh: COL.grnD }); };

  /* a foe is hit by the captain (or by anything) */
  World.prototype.hurtFoe = function (f, dmg, o) {
    if (f.dead) return; o = o || {}; dmg = R(dmg); var t = this.t;
    if (f.guard > 0 && !o.pierce) { var g = Math.min(f.guard, dmg); f.guard -= g; dmg -= g; this.numFoe(f, g, '#9AA6B8', '#3A4660', 1); if (f.guard <= 0) this.say('BREAK', f.x, f.y - f.top - 18, COL.gold, 44); if (dmg <= 0) { f.hurtT = t; return; } }
    f.hp -= dmg; f.ghostT = t + 380; f.hurtT = t; this.dealt += dmg; this.ev('hit', dmg);
    if (!o.noKb && f.tier !== 'boss') f.x += (o.kb || 2);
    var crit = o.crit; this.numFoe(f, dmg, crit ? COL.gold : (o.col || COL.pale), crit ? COL.orange : (o.sh || '#8E9CBC'), crit ? 3 : 2, crit ? 'burst' : null);
    if (o.interrupt && f.st === 'wind' && f.cur && f.cur.interruptible && (o.crit || f.cur.interruptAny)) { f.st = 'recover'; f.sa = t; f.sd = 500; this.say('STOPPED', f.x, f.y - f.top - 18, COL.cyanL, 40); this.ev('special', 'interrupt'); if (f.cur.onInterrupt) f.cur.onInterrupt(this, f); }
    if (f.hp <= 0) this.killFoe(f, o);
  };
  World.prototype.numFoe = function (f, v, col, sh, s, plate) { this.nums.push({ x: f.x + 6 + (this.rnd() * 6 - 3), y: f.y - f.top - 6 - (this.rnd() * 4), to: v, from: v, hits: 1, last: this.t, bump: this.t, age: 0, s: s, col: col, sh: sh, plate: plate }); };
  World.prototype.killFoe = function (f, o) {
    f.dead = true; f.deadAt = this.t; f.hp = 0; f.st = 'dead'; this.kills++; this.ev('kill', f.id);
    f.vx = f.half ? 0 : (o && o.flingL ? -120 : 110 + this.rnd() * 60); f.vy = f.half ? 0 : -190 - this.rnd() * 60; f.dx = 0; f.dy = 0;
    var c = f.tier === 'boss' ? 30 : f.tier === 'elite' ? 8 : f.tier === 'fodder' ? 1 : 3; this.coins += c; for (var i = 0; i < Math.min(c, 8); i++) this.coinFly.push({ x: f.x, y: f.y - 20, t0: this.t + i * 40, sx: (this.rnd() - 0.5) * 30 });
    if (this.item.onKill) this.item.onKill(this, f);
  };

  /* ------------------------------------------------------------ screen helpers */
  World.prototype.shake = function (a, d) { if (a >= this.shakeA * (1 - clamp((this.t - this.shakeT) / this.shakeD, 0, 1))) { this.shakeA = a; this.shakeT = this.t; this.shakeD = d; } };
  World.prototype.hitstop = function (ms) { this.stop = Math.max(this.stop, ms); };
  World.prototype.flashEdge = function (ms, k) { this.edge = this.t; this.edgeD = ms; this.edgeK = k; };
  World.prototype.say = function (text, x, y, col, size) { this.words.push({ text: text, x: x, y: Math.max(14, y), col: col || COL.gold, size: size || 44, t0: this.t }); };
  World.prototype.later = function (ms, fn) { this.fx.push({ kind: 'later', t0: this.t, at: this.t + ms, fn: fn }); };
  World.prototype.burst = function (x, y, cols, n, spd) { for (var i = 0; i < n; i++) { var a = this.rnd() * Math.PI * 2, s = (spd || 90) * (0.4 + this.rnd()); this.fx.push({ kind: 'part', t0: this.t, life: 260 + this.rnd() * 200, x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, col: cols[i % cols.length], g: 360 }); } };
  World.prototype.dust = function (x, y, n, dir) { for (var i = 0; i < n; i++) this.fx.push({ kind: 'part', t0: this.t, life: 300 + this.rnd() * 200, x: x + (this.rnd() - 0.5) * 8, y: y, vx: (dir || (this.rnd() - 0.5) * 2) * (30 + this.rnd() * 50), vy: -20 - this.rnd() * 40, col: i & 1 ? COL.dust : COL.dustD, g: 120, size: 2 }); };
  World.prototype.ring = function (x, y, r0, r1, life, col) { this.fx.push({ kind: 'ring', t0: this.t, life: life, x: x, y: y, r0: r0, r1: r1, col: col || COL.pale }); };
  World.prototype.slashFx = function (x, y, dir, col, big) { this.fx.push({ kind: 'slash', t0: this.t, life: 140, x: x, y: y, dir: dir, col: col || COL.red, big: big }); };
  World.prototype.boom = function (x, y, r) { this.fx.push({ kind: 'draw', t0: this.t, life: 260, fn: function (X, a) { var u = a / 260, rr = r * (0.6 + 0.4 * eo(Math.min(1, a / 80))); if (u > 0.7 && (Math.floor(a / 40) & 1)) return; X.fillStyle = COL.ink; E.disc(X, x, y, rr + 1, 1); X.fillStyle = u < 0.3 ? COL.pale : COL.orange; E.disc(X, x, y, rr, 1); X.fillStyle = u < 0.3 ? COL.gold : COL.red; E.disc(X, x, y + 2, rr * 0.6, 1); X.fillStyle = COL.smoke; if (u > 0.5) E.disc(X, x - rr * 0.4, y - rr * 0.5, rr * 0.4, 1); } }); };
  World.prototype.mark = function (m) { m.t0 = this.t; this.marks.push(m); return m; };

  /* projectiles: p = { x0, y0, x1, y1, dur, arc, draw(X, p, u, w), hit(w, p), spin, t0 } (a pure path from its start) */
  World.prototype.shoot = function (p) { p.t0 = this.t; this.proj.push(p); return p; };

  /* ------------------------------------------------------------ update */
  World.prototype.step = function () {
    var dt = STEP;
    if (this.stop > 0) { this.stop -= dt; this.tReal = (this.tReal || 0) + dt; return; }
    this.t += dt; var t = this.t, w = this, hr = this.hero, it = this.item;
    if (it.tick) it.tick(this, dt);
    // later-calls
    this.fx.forEach(function (f) { if (f.kind === 'later' && !f.done && t >= f.at) { f.done = true; f.fn(); } });
    // --- the captain
    if (hr.ghost > hr.hp && t > hr.ghostT) hr.ghost = Math.max(hr.hp, hr.ghost - hr.max * 0.9 * dt / 1000);
    if (hr.st === 'down') { var da = t - hr.sa; if (da < 320) { hr.ox += hr.vx * dt / 1000; } if (da >= hr.sd) { hr.st = 'idle'; } }
    else if ((hr.st === 'flinch' || hr.st === 'stagger') && t - hr.sa >= hr.sd) hr.st = 'idle';
    if (hr.st === 'grab') { /* item controls release */ }
    var busy = hr.st === 'down' || hr.st === 'grab' || hr.stun > t;
    // walk back to his spot after a knockback (the RECOVER)
    if (!busy && hr.st !== 'flinch' && hr.st !== 'stagger' && Math.abs(hr.ox) > 0.5 && !hr.swing) { var sp = 46 * dt / 1000; hr.ox = Math.abs(hr.ox) <= sp ? 0 : hr.ox - Math.sign(hr.ox) * sp; hr.walking = Math.abs(hr.ox) > 2; } else hr.walking = false;
    hr.x = hr.base + hr.ox;
    // basic attack
    hr.atkCd -= dt;
    if (!busy && !hr.passive && hr.st === 'idle' && !hr.walking && hr.atkCd <= 0 && !hr.swing) {
      var tg = it.target ? it.target(this) : this.front();
      if (tg && tg.x < W - 6) { hr.swing = { t0: t, tg: tg, done: false, far: Math.abs(tg.x - hr.x) > 40 }; hr.flip = tg.x < hr.x; hr.atkCd = KN.heroEvery; }
    }
    if (hr.swing) { var sa = t - hr.swing.t0;
      if (!hr.swing.done && sa >= 110) { hr.swing.done = true; var tg2 = hr.swing.tg, crit = this.rnd() < KN.crit, d = this.r(KN.heroDmg[0], KN.heroDmg[1]) * (crit ? KN.critMul : 1);
        if (!tg2.dead) { if (hr.swing.far) { this.shoot({ x0: hr.x + (hr.flip ? -10 : 10), y0: hr.y - 20, tg: tg2, dur: 140, kind: 'wave', crit: crit, d: d, hit: function (w2, p) { if (!p.tg.dead) w2.hurtFoe(p.tg, p.d, { crit: p.crit, interrupt: true }); } }); }
          else { this.slashFx(tg2.x - 6, tg2.y - tg2.top * 0.55, 1, crit ? COL.gold : COL.cyanL, crit); this.hurtFoe(tg2, d, { crit: crit, interrupt: true }); } } }
      if (sa > 330) hr.swing = null; }
    // --- foes
    this.foes.forEach(function (f) { w.stepFoe(f, dt); });
    // --- projectiles
    this.proj = this.proj.filter(function (p) { var u = (t - p.t0) / p.dur; if (p.tg) { p.x1 = p.tg.x - 4; p.y1 = p.tg.y - p.tg.top * 0.55; } if (u >= 1) { if (p.hit) p.hit(w, p); return !!p.stay && t - p.t0 < p.dur + p.stay; } return true; });
    // fx life
    this.fx = this.fx.filter(function (f) { return f.kind === 'later' ? !f.done : t - f.t0 < f.life; });
    this.marks = this.marks.filter(function (m) { return !m.end || t < m.end; });
    this.nums.forEach(function (n) { n.age += dt; }); this.nums = this.nums.filter(function (n) { return n.age < (n.hero ? 1150 : 760); });
    this.words = this.words.filter(function (q) { return t - q.t0 < 800; });
    this.coinFly = this.coinFly.filter(function (c) { return t - c.t0 < 700; });
    this.foes = this.foes.filter(function (f) { return !f.dead || t - f.deadAt < 900; });
    // waves: when the deck is empty, a breath, a small heal, the next wave
    var al = this.alive().length;
    if (!al) { if (this.emptySince === null) { this.emptySince = t; if (!it.noWaveHeal) this.heal(hr.max * KN.waveHeal); } if (t - this.emptySince > (it.gap || KN.respawn)) { this.emptySince = null; this.wave++; this.ev('wave', this.wave); if (it.spawn) it.spawn(this, this.wave); } }
    else this.emptySince = null;
  };

  World.prototype.stepFoe = function (f, dt) {
    var t = this.t, w = this, hr = this.hero, a = f.atk;
    if (f.ghost > f.hp && t > f.ghostT) f.ghost = Math.max(f.hp, f.ghost - f.max * 1.2 * dt / 1000);
    if (f.dead) { var s = dt / 1000; if (!f.half) { f.dx += f.vx * s; f.dy += f.vy * s; f.vy += 900 * s; } return; }
    if (f.st === 'walk') { f.x -= (f.o.speed || 120) * dt / 1000; if (f.x <= f.home) { f.x = f.home; f.st = 'idle'; f.sa = t; } return; }
    // drift back home after knockback
    if (f.st === 'idle' && Math.abs(f.x - f.home) > 0.5) f.x += (f.home - f.x) * Math.min(1, dt / 120);
    if (f.stunT > t) return;
    if (!a) return;
    if (f.st === 'idle') { f.cd -= dt; if (f.cd <= 0 && !(hr.st === 'down' && a.waitDown)) { var go = a.pick ? a.pick(this, f) : a; f.cur = go; f.st = 'wind'; f.sa = t; f.sd = go.wind; if (go.onWind) go.onWind(this, f); this.ev('windup', f.id); } }
    else if (f.st === 'wind') { if (f.cur.windTick) f.cur.windTick(this, f, t - f.sa); if (t - f.sa >= f.sd) { f.st = 'strike'; f.sa = t; f.sd = f.cur.strikeMs || 160; f.struck = false; } }
    else if (f.st === 'strike') { var sa = t - f.sa;
      if (f.cur.lunge) { var to = hr.x + (f.flip ? 22 : -22), q = clamp(sa / 70, 0, 1); f.x = lerp(f.home, Math.abs(to - f.home) > f.cur.lunge ? f.home + Math.sign(to - f.home) * f.cur.lunge : to, eo(q)); }
      if (!f.struck && sa >= (f.cur.hitAt || 60)) { f.struck = true; f.cur.strike(this, f); }
      if (sa >= f.sd) { f.st = 'recover'; f.sa = t; f.sd = f.cur.rec || 300; } }
    else if (f.st === 'recover') { if (f.cur && f.cur.lunge) f.x = lerp(f.x, f.home, Math.min(1, dt / 90)); if (t - f.sa >= f.sd) { f.st = 'idle'; f.cd = (f.cur.cd || 1600) * (0.85 + this.rnd() * 0.3); } }
  };

  /* standard melee strike: hit if the captain is in reach */
  function melee(dmg, o) { return function (w, f) { var hr = w.hero; w.slashFx(hr.x + 2, hr.y - 22, -1, (o && o.col) || COL.red, dmg >= 60); var d = typeof dmg === 'function' ? dmg(w, f) : dmg; var oo = {}; for (var k in o) oo[k] = o[k]; oo.from = f.x; w.hurtHero(d, oo); }; }

  /* ------------------------------------------------------------ draw */
  World.prototype.heroPose = function () {
    var hr = this.hero, t = this.t, h = hr.h, p = { anim: 'idle', tick: tk(h, 'idle', t, 100, true), x: hr.x, y: hr.y, flip: hr.flip };
    if (hr.swing) { var a = t - hr.swing.t0, f = hr.flip ? -1 : 1; p.anim = 'attack'; p.trail = E.TRAIL; if (a < 60) { p.tick = 2; p.x -= 2 * f; } else if (a < 110) { p.tick = 4; p.x += 4 * f; } else if (a < 200) { p.tick = 5; p.x += 5 * f; } else if (a < 280) p.tick = 7; else p.tick = 9; }
    if (hr.walking) { p.anim = 'walkin'; p.tick = tk(h, 'walkin', t, 110, true); p.flip = hr.ox > 0; }
    if (hr.st === 'flinch') { p.anim = 'hit'; p.tick = Math.min(K3HIT(h), 1 + Math.floor((t - hr.sa) / 60)); }
    if (hr.st === 'stagger') { p.anim = 'stagger'; p.tick = tk(h, 'stagger', t - hr.sa, 70); }
    if (hr.st === 'grab') { p.anim = 'stagger'; p.tick = tk(h, 'stagger', 120 + (Math.floor(t / 90) & 1) * 80, 70); p.x += (Math.floor(t / 70) & 1) ? 1 : -1; }
    if (hr.st === 'down') { var da = t - hr.sa; if (da < 320) { p.anim = 'hurt_air'; p.tick = tk(h, 'hurt_air', da, 80); p.y = hr.y - R(Math.sin(da / 320 * Math.PI) * 12); } else if (da < hr.sd - 380) { p.anim = 'defeated'; p.tick = alen(h, 'defeated') - 1; } else { p.anim = 'getup'; p.tick = tk(h, 'getup', da - (hr.sd - 380), 70); } }
    if (hr.stun > t && hr.st === 'idle') { p.anim = 'stagger'; p.tick = 1; }
    if (hr.flashT && t - hr.flashT < 60) p.mode = 'tint:#FF5A2C:0.5';
    return p;
  };
  World.prototype.foePose = function (f) {
    var t = this.t, h = f.h, p = { anim: 'idle', tick: tk(h, 'idle', t + f.home * 7, 100, true), x: f.x, y: f.y, flip: f.flip, sx: 1, sy: 1 };
    if (f.st === 'walk') { p.anim = 'walkin'; p.tick = tk(h, 'walkin', t, 110, true); }
    if (f.st === 'wind') { var wa = t - f.sa; p.anim = 'windup'; p.tick = tk(h, 'windup', wa, Math.max(60, f.sd / alen(h, 'windup'))); if (f.cur.shiver && wa > f.sd * 0.5) p.x += (Math.floor(t / 50) & 1) ? 1 : 0; }
    if (f.st === 'strike') { var sa = t - f.sa; p.anim = 'attack'; p.trail = '#E8402C'; p.tick = sa < 50 ? 4 : sa < 120 ? 5 : 7; }
    if (f.st === 'recover') { p.anim = 'attack'; p.trail = '#E8402C'; p.tick = 9; if (t - f.sa > 150) { p.anim = 'idle'; p.tick = tk(h, 'idle', t, 100, true); p.trail = null; } }
    if (f.stunT > t) { p.anim = 'stagger'; p.tick = 1; }
    if (t - f.hurtT < 160 && f.st !== 'strike') { p.anim = 'hit'; p.tick = Math.min(K3HIT(h), 2 + Math.floor((t - f.hurtT) / 50)); }
    if (f.dead) { var da = t - f.deadAt; p.anim = da < 250 ? 'hurt_air' : 'tumble'; p.tick = tk(h, p.anim, da % 400, 60); p.x = f.x + f.dx; p.y = Math.min(f.y + 40, f.y + f.dy); p.rot = f.half ? 0 : R((da / 1000) * 9 / (Math.PI / 2)) * (Math.PI / 2) * 0.5; if (f.half) { p.anim = 'hit'; p.tick = 2; p.y = f.y + R(ei(da / 900) * 40); } }
    if (f.tint && !p.mode) p.mode = f.tint;
    return p;
  };
  function K3HIT(h) { return alen(h, 'hit') - 1; }
  function drawPose(X, h, p) { E.fig(X, h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail || undefined, sx: p.sx, sy: p.sy, rot: p.rot, mode: p.mode || '' }); }
  function shadow(X, x, y, w) { X.fillStyle = 'rgba(10,6,20,0.45)'; X.fillRect(R(x - w / 2), y, R(w), 2); X.fillRect(R(x - w / 2) + 2, y + 2, R(w) - 4, 1); }

  /* a bar in art pixels: fill, ghost trail, ink frame. o = { w, h, col, colD, ghost, back } */
  function bar(X, x, y, w, h, v, max, ghost, col, colD, back) {
    x = R(x); y = R(y); X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, w + 2, h + 2); X.fillStyle = back || '#2A1E2E'; X.fillRect(x, y, w, h);
    var gw = R(w * clamp(ghost / max, 0, 1)), fw = Math.max(v > 0 ? 1 : 0, R(w * clamp(v / max, 0, 1)));
    if (gw > fw) { X.fillStyle = '#FFF4D8'; X.fillRect(x + fw, y, gw - fw, h); }
    X.fillStyle = col; X.fillRect(x, y, fw, h); if (h > 1) { X.fillStyle = colD; X.fillRect(x, y + h - 1, fw, 1); }
  }
  World.prototype.drawWorld = function (X) {
    var w = this, t = this.t, hr = this.hero, it = this.item, i;
    // shake offset
    var sa = this.shakeA * (1 - clamp((t - this.shakeT) / this.shakeD, 0, 1)), ox = 0, oy = 0; if (sa > 0.3) { var idx = Math.floor((t - this.shakeT) / 33); ox = R(sa * (idx & 1 ? -1 : 1)); oy = R(sa * 0.5 * ((idx >> 1) & 1 ? 1 : -1)); }
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(deckBg(), -12 + ox, -12 + oy);
    X.setTransform(1, 0, 0, 1, ox, oy);
    if (it.drawBack) it.drawBack(this, X);
    this.marks.forEach(function (m) { if (m.draw) m.draw(X, t - m.t0, w); });
    // shadows, then bodies from far to near (bigger x first), the captain last among equals
    var bodies = this.foes.slice().sort(function (p, q) { return (q.y - p.y) !== 0 ? p.y - q.y : q.x - p.x; });
    bodies.forEach(function (f) { if (!f.dead) shadow(X, f.x - 6, f.y + 1, f.half ? 40 : 18); });
    shadow(X, hr.x - 6, hr.y + 1, 18);
    bodies.forEach(function (f) { if (f.y <= hr.y) w.drawFoe(X, f); });
    if (it.drawUnderHero) it.drawUnderHero(this, X);
    drawPose(X, hr.h, this.heroPose());
    if (hr.soot > t) { var ht0 = topOf(hr.h), sr = E.rng(7); for (i = 0; i < 9; i++) { var sx0 = hr.x - 14 + sr() * 16, sy0 = hr.y - ht0 + 6 + sr() * (ht0 - 10); X.fillStyle = i & 1 ? '#2E2A36' : '#4A4450'; X.fillRect(R(sx0), R(sy0), 3, 2); } }
    bodies.forEach(function (f) { if (f.y > hr.y) w.drawFoe(X, f); });
    if (it.drawFront) it.drawFront(this, X);
    // projectiles
    this.proj.forEach(function (p) { var u = clamp((t - p.t0) / p.dur, 0, 1); var x = lerp(p.x0, p.x1, u), y = lerp(p.y0, p.y1, u) - (p.arc || 0) * Math.sin(u * Math.PI); if (p.draw) p.draw(X, p, u, w, x, y); else drawProj(X, p, u, x, y, t); });
    // fx
    this.fx.forEach(function (f) { if (f.kind === 'later') return; var a = t - f.t0, u = a / f.life;
      if (f.kind === 'part') { var s = a / 1000, x = f.x + f.vx * s, y = f.y + f.vy * s + 0.5 * f.g * s * s; if (u > 0.7 && (Math.floor(a / 40) & 1)) return; X.fillStyle = f.col; X.fillRect(R(x), R(y), f.size || 1, f.size || 1); }
      if (f.kind === 'ring') { var r = lerp(f.r0, f.r1, eo(u)), ln = R(lerp(8, 3, u)); if (u > 0.75 && (Math.floor(a / 40) & 1)) return; X.fillStyle = COL.ink; X.fillRect(R(f.x - r - ln) - 1, R(f.y) - 1, ln + 2, 3); X.fillRect(R(f.x + r) - 1, R(f.y) - 1, ln + 2, 3); X.fillStyle = f.col; X.fillRect(R(f.x - r - ln), R(f.y), ln, 1); X.fillRect(R(f.x + r), R(f.y), ln, 1); X.fillRect(R(f.x - r - ln * 0.6), R(f.y) - 3, R(ln * 0.6), 1); X.fillRect(R(f.x + r), R(f.y) - 3, R(ln * 0.6), 1); }
      if (f.kind === 'slash') { var d = f.dir, L = f.big ? 16 : 11; X.fillStyle = COL.ink; for (var k = -L; k <= L; k++) { var yy = f.y + k, xx = f.x + d * R(Math.sqrt(Math.max(0, L * L - k * k)) * 0.55); X.fillRect(R(xx) - 1, R(yy), u < 0.5 ? 4 : 3, 1); } X.fillStyle = f.col; for (k = -L + 1; k < L; k++) { var y2 = f.y + k, x2 = f.x + d * R(Math.sqrt(Math.max(0, L * L - k * k)) * 0.55); X.fillRect(R(x2), R(y2), u < 0.5 ? 2 : 1, 1); } }
      if (f.kind === 'draw') f.fn(X, a, u, w); });
    // bars over heads
    this.foes.forEach(function (f) { if (f.dead || f.st === 'walk' && f.x > W - 4 || f.half) return; var bw = f.tier === 'fodder' ? 12 : f.tier === 'elite' ? 26 : 18, bh = f.tier === 'fodder' ? 1 : 2, by = f.y - f.top - 5;
      bar(X, f.x - 6 - bw / 2, by, bw, bh, f.hp, f.max, f.ghost, '#E8402C', '#7A1622');
      if (f.gmax) { X.fillStyle = COL.ink; X.fillRect(R(f.x - 6 - bw / 2) - 1, by - 3, bw + 2, 3); X.fillStyle = '#9AA6B8'; X.fillRect(R(f.x - 6 - bw / 2), by - 2, R(bw * f.guard / f.gmax), 1); }
      if (it.drawFoeHud) it.drawFoeHud(w, X, f, by); });
    // the captain's small bar over his head
    var ht = topOf(hr.h); if (!it.noHeadBar) bar(X, hr.x - 6 - 11, hr.y - ht - 6, 22, 2, hr.hp, hr.max, hr.ghost, '#3FBF5F', '#1E6A3A');
    if (it.drawHeroHud) it.drawHeroHud(this, X, hr.y - ht - 6);
    // stun stars
    if (hr.stun > t) { for (i = 0; i < 3; i++) { var an = t / 160 + i * 2.1; X.fillStyle = i ? COL.gold : COL.pale; X.fillRect(R(hr.x - 6 + Math.cos(an) * 7), R(hr.y - ht - 2 + Math.sin(an) * 2), 2, 2); } }
    // coins flying to the counter
    this.coinFly.forEach(function (c) { var a = t - c.t0; if (a < 0) return; var u = eo(a / 700), x = lerp(c.x + c.sx * Math.min(1, a / 150), W - 18, u), y = lerp(c.y - 14 * Math.sin(Math.min(1, a / 150) * Math.PI), 10, u); X.fillStyle = COL.goldD; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = COL.gold; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    // numbers (screen-fixed so a shake does not smear them)
    this.nums.forEach(function (n) { w.drawNum(X, n); });
    // the big captain plate: bottom-left, on the deck
    if (!it.noPlate) { var px = 4, py = 131; X.fillStyle = COL.ink; X.fillRect(px - 2, py - 2, 84, 12); X.fillStyle = '#1B2350'; X.fillRect(px - 1, py - 1, 82, 10);
      bar(X, px + 1, py + 1, 50, 6, hr.hp, hr.max, hr.ghost, '#3FBF5F', '#1E6A3A'); E.digits(X, String(R(hr.hp)), px + 55, py + 1, 1, hr.hp < hr.max * 0.3 ? '#FF8070' : COL.pale, null, false);
      if (it.drawPlate) it.drawPlate(this, X, px, py); }
    // coin counter
    X.fillStyle = COL.goldD; E.disc(X, W - 10, 9, 4, 1); X.fillStyle = COL.gold; E.disc(X, W - 11, 8, 3, 1); E.digits(X, String(this.coins), W - 18 - String(this.coins).length * 8 + 1, 5, 2, COL.gold, COL.orange, false);
    if (it.drawTop) it.drawTop(this, X);
  };
  World.prototype.drawFoe = function (X, f) { var p = this.foePose(f); if (f.dead) { var da = this.t - f.deadAt; if (da > 600 && (Math.floor(da / 50) & 1)) return; // trail dots on the death arc (COMMON 30)
      X.fillStyle = COL.pale; for (var i = 1; i <= 3; i++) { var s = Math.max(0, da / 1000 - i * 0.04); X.fillRect(R(f.x + f.vx * s), R(f.y - 20 + f.vy * s + 450 * s * s), 2, 2); } }
    drawPose(X, f.h, p); if (this.item.drawOnFoe) this.item.drawOnFoe(this, X, f, p); };
  World.prototype.drawNum = function (X, n) {
    var a = n.age, life = n.hero ? 1150 : 760; if (a > life - 140 && (Math.floor(a / 40) & 1)) return;
    var v = n.hero && n.to !== n.from ? R(lerp(n.from, n.to, eo(clamp((this.t - n.bump) / 160 + 0.3, 0, 1)))) : n.to; if (n.hero && n.hits === 1) v = n.to;
    var s = n.s || { chip: 1, light: 2, heavy: 3, crush: 4 }[n.tier] || 2, pop = this.t - n.bump < 60 ? 1 : 0, y = n.y - 8 * eo(Math.min(1, a / 140)) - (n.hero ? 0 : a * 0.01), str = (n.heal ? '+' : '') + v + (n.tier === 'crush' && n.hero && !n.heal ? '!' : '');
    s += pop; var wdt = str.length * 4 * s;
    if ((n.plate || (n.hero && (n.tier === 'heavy' || n.tier === 'crush'))) && !n.heal) { X.fillStyle = COL.ink; X.fillRect(R(n.x - wdt / 2) - 3, R(y - s * 2.5) - 3, wdt + 5, 5 * s + 6); X.fillStyle = n.plate === 'burst' ? '#E8402C' : '#4A0E16'; X.fillRect(R(n.x - wdt / 2) - 2, R(y - s * 2.5) - 2, wdt + 3, 5 * s + 4); }
    E.digits(X, str, n.x, y - s * 2.5, s, n.col, n.sh, true);
    if (n.hero && n.hits > 1) E.digits(X, 'x' + n.hits, n.x, y + s * 2.5 + 3, 1, COL.pale, null, true);
  };
  World.prototype.drawHud = function (D) {
    var t = this.t, it = this.item;
    // red edge bands on heavy/crush (solid, stepped: no gradient)
    var ea = t - this.edge; if (this.edge && ea < this.edgeD && !(this.edgeK === 1 && ea > 60 && ea < 90)) { var th = this.edgeK === 2 ? 22 : 12; D.fillStyle = '#7A1622'; D.fillRect(0, 0, 1280, th); D.fillRect(0, 720 - th, 1280, th); D.fillRect(0, 0, th, 720); D.fillRect(1280 - th, 0, th, 720); D.fillStyle = '#E8402C'; D.fillRect(th, th, 1280 - 2 * th, 4); D.fillRect(th, 720 - th - 4, 1280 - 2 * th, 4); if (this.edgeK === 2 && ea < 110) { D.fillStyle = 'rgba(122,22,34,0.22)'; D.fillRect(0, 0, 1280, 720); } }
    this.words.forEach(function (q) { var a = t - q.t0, sc = a < 60 ? 1.3 - 0.3 * a / 60 : 1; if (a > 640 && (Math.floor(a / 45) & 1)) return; word(D, q.text, q.x * K - 30, (q.y - a * 0.012) * K, R(q.size * sc), q.col); });
    if (it.drawHud) it.drawHud(this, D);
  };

  /* default projectile looks */
  function drawProj(X, p, u, x, y, t) {
    if (p.kind === 'wave') { X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 6, 4, 12); X.fillStyle = p.crit ? COL.gold : COL.cyanL; X.fillRect(R(x), R(y) - 5, 2, 10); return; }
  }

  /* ------------------------------------------------------------ boot */
  var booted = false;
  function boot(cb) { if (booted) { cb(); return; } window.PEOPLE.ready(function () { if (window.M1CAST) window.M1CAST.install(); E.boot(function () { booted = true; cb(); }); }); }

  window.P3K = { KN: KN, W: W, H: H, K: K, GY: GY, HERO_X: HERO_X, STEP: STEP, World: World, tierOf: tierOf, melee: melee, topOf: topOf, word: word, bar: bar, boot: boot, tk: tk, alen: alen };
})();
