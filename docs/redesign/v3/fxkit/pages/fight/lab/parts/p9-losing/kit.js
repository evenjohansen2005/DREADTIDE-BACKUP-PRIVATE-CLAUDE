/* P9 LOSING (parts lane, brief 063): THE KIT. A small LIVE fight on the swarm deck (dojo sprites from ../../dojo/engine.js + the m1 cast, loaded,
   never edited). The fight loop is COPIED from p4-defence's kit (itself adapted from p2-bars), renamed P9K; nothing outside this folder is touched.
   NEW HERE: the captain CAN go down, and every item decides what happens then:
     F.hitHero(amt, src, kind)  -> if the blow would empty his bar: item.onLethal(F, ev) may save him (return true), else F.down(src)
     F.down(src)                -> hero.down, 'defeated' pose, foes stop swinging; item.onDown(F, src) runs the comeback (default: pushBack after 1.4 s)
     F.revive(frac, o)          -> 'getup' pose, HP = frac of max, o.immune ms untouchable
     F.pushBack(n, o)           -> foes walk off right, the WAVE plate rolls back n waves (coins, everything kept), next wave starts
     F.slowmo(ms, rate)         -> the whole fight runs at rate (0.25 = quarter speed) for ms of REAL time; F.real counts real time
   Numbers (brainstorm 31): hero 1,000 HP, basic 40-60 / 0.6 s, crit x2 15 %, card 250-600; fodder 60 / regular 220 / elite 900 / boss 6,000;
   enemy hits 8 / 25 / 60 / 40 + slam 250, x dmgMul per item (items push him to 0 inside 6-10 s so the LOSING part can be seen; see NOTES).
   window.P9K = { boot, start(item), tick(), step(ms), draw(), F, txt, rect, hbar, ... } */
(function () {
  'use strict';
  var E = window.DJ, W = 256, H = 144, GY = 126, HX = 96, K = 5, COL = E.COL, R = Math.round, eo = E.eo, lerp = E.lerp, clamp = E.clamp, digits = E.digits;
  var STEP = 1000 / 60, DMG_MUL = 1.6;
  var TIERS = {
    fodder: { hp: 60, dmg: 8, every: 1400, wind: 400, coins: 1 },
    regular: { hp: 220, dmg: 25, every: 1600, wind: 550, coins: 2 },
    elite: { hp: 900, guard: 0, dmg: 60, every: 2400, wind: 800, coins: 6 },
    boss: { hp: 6000, segs: 4, dmg: 40, every: 2000, wind: 600, big: 250, bigEvery: 8000, bigWind: 1500, coins: 40 }
  };
  var D, X, wc, BG = null, TOPS = {};

  function rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(R(x), R(y), R(w), R(h)); }
  function txt(s, x, y, size, col, align, sh) {
    D.save(); D.font = R(size * K) + 'px "Jersey 25", monospace'; D.textAlign = align || 'center'; D.textBaseline = 'alphabetic';
    var px = R(x * K), py = R(y * K), o = Math.max(3, R(size * 0.5));
    D.fillStyle = sh || COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, px + d[0], py + d[1]); });
    D.fillText(s, px, py + o + 2); D.fillStyle = col; D.fillText(s, px, py); D.restore();
  }
  function fmt(n) { n = Math.max(0, Math.round(n)); return n >= 1000 ? Math.floor(n / 1000) + ',' + String(n % 1000 + 1000).slice(1) : String(n); }
  function hbar(c, x, y, w, h, e, pal) {
    pal = pal || { fill: '#E8402C', hi: '#FF8070', back: '#2A0C14', trail: '#FFD23C' };
    var x0 = R(x - w / 2), fr = Math.max(0, e.hp / e.max), tr = Math.max(fr, Math.min(1, e.trail / e.max));
    rect(c, x0 - 1, y - 1, w + 2, h + 2, COL.ink); rect(c, x0, y, w, h, pal.back); rect(c, x0, y, R(w * tr), h, pal.trail); rect(c, x0, y, R(w * fr), h, pal.fill); if (h >= 3) rect(c, x0, y, R(w * fr), 1, pal.hi);
    return x0;
  }
  function deckBg() {
    if (BG) return BG;
    var p = E.PAL.deck, c = document.createElement('canvas'); c.width = W + 24; c.height = H + 24; var b = c.getContext('2d'), i, o = GY - 150 + 12, WW = W + 24;
    b.fillStyle = p.sky; b.fillRect(0, 0, WW, H + 24); b.fillStyle = p.sky2; b.fillRect(0, 60 + o, WW, 40); b.fillStyle = p.sky3; b.fillRect(0, 88 + o, WW, 22);
    b.fillStyle = '#5A3A5A'; b.fillRect(0, 92 + o, WW, 18); b.fillStyle = '#8A4A44'; b.fillRect(0, 102 + o, WW, 8);
    b.fillStyle = '#FFB03C'; E.disc(b, 214, 104 + o, 9, 1); b.fillStyle = '#FFE08A'; E.disc(b, 214, 104 + o, 6, 1);
    b.fillStyle = p.sea; b.fillRect(0, 110 + o, WW, 20); b.fillStyle = '#C98A3C'; for (i = 0; i < 9; i++) b.fillRect(196 + (i * 7) % 40, 114 + o + (i * 5) % 14, 4 + (i % 3) * 3, 1);
    b.fillStyle = p.seaL; for (i = 0; i < 26; i++) b.fillRect((i * 37) % 180, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = p.rail; b.fillRect(0, 124 + o, WW, 6); b.fillStyle = p.post; for (i = 0; i < WW; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 116 + o, WW, 2);
    b.fillStyle = p.under; b.fillRect(0, 130 + o, WW, 12);
    b.fillStyle = p.deck; b.fillRect(0, 142 + o, WW, 80); b.fillStyle = p.deckL; b.fillRect(0, 142 + o, WW, 2); b.fillStyle = p.deckD; for (i = 0; i < 8; i++) b.fillRect(0, 148 + o + i * 7, WW, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % WW, 148 + o + (i % 8) * 7, 1, 7);
    b.fillStyle = p.star; for (i = 0; i < 18; i++) b.fillRect((i * 71 + 13) % WW, 6 + (i * 17) % 40, 1, 1);
    b.fillStyle = '#7A5230'; for (i = 0; i < 170; i++) b.fillRect(60 + i, 130 + o + 2 - (i % 2), 1, 1);
    BG = c; return c;
  }
  function topOf(h) { if (TOPS[h.id] !== undefined) return TOPS[h.id]; var c = E.spr(h, 'idle', 0, h !== E.hero, '', '', 0), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, y, x; for (y = 0; y < 150; y++) { for (x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3]) break; if (x < 200) break; } TOPS[h.id] = 130 - y; return TOPS[h.id]; }

  /* ------------------------------------------------------------ the fight */
  var F = null;
  function Fight(item) {
    var o = Object.assign({}, item.fight || {});
    this.item = item; this.o = o; this.rng = E.rng(o.seed || 7); this.now = 0; this.wave = (o.startWave || 1) - 1; this.coins = 0; this.waveT = 0; this.nextWaveT = 400;
    var hmax = o.heroMax || 1000, h0 = o.heroStart !== undefined ? o.heroStart : hmax;
    this.hero = { hp: h0, max: hmax, trail: h0, ghost: h0, heal: 0, shield: 0, shieldMax: o.shieldMax || 300, lastHitT: -9e9, hurtT: -9e9, atkT: -9e9, castT: -9e9, atkCd: 0, card: 0, swUsed: false, swT: -9e9, kb: 0, gain: 0, act: null, tier: 'hero' };
    this.saved = 0; this.taken = 0; this.procs = {}; this.procN = 0; this.lastProc = null;
    this.foes = []; this.nums = []; this.parts = []; this.words = []; this.later = []; this.coinsFly = []; this.fx = []; this.shake = []; this.log = []; this.tint = null; this.cardN = 0; this.mem = {};
    this.mates = []; this.real = 0; this.scale = 1; this.slowUntil = -1; this.heroMul = o.heroMul || 1; this.downs = 0; this.best = o.best || 0; this.waveShow = null;
  }
  Fight.prototype.r = function (a, b) { return a + (b - a) * this.rng(); };
  Fight.prototype.ev = function (e, v) { this.log.push({ t: +(this.now / 1000).toFixed(2), e: e, v: v }); if (this.item.on) this.item.on(this, e, v); };
  Fight.prototype.after = function (ms, fn) { this.later.push({ t: this.now + ms, fn: fn }); };
  Fight.prototype.spawn = function (spec, i) {
    var T = TIERS[spec.tier], h = spec.tier === 'boss' ? E.bossH(spec.id || 'brasswick') : E.foeH(spec.id), max = spec.hp || T.hp;
    var f = { spec: spec, h: h, tier: spec.tier, name: spec.name || '', hp: max, max: max, trail: max, guard: spec.guard || T.guard || 0, guardMax: spec.guard || T.guard || 0,
      shield: spec.shield || 0, shieldMax: spec.shield || 0, stagUntil: -1, finish: false, segs: spec.segs || T.segs || 0, ranged: !!spec.ranged,
      dmg: (spec.dmg || T.dmg) * (this.o.dmgMul || DMG_MUL), every: spec.every || T.every, wind: spec.wind || T.wind, state: 'enter', t0: this.now + (spec.delay || 0) + i * 120, atk: this.r(0.2, 0.7) * (spec.every || T.every),
      x: W + 40, y: GY, tx: 0, lastHitT: -9e9, hitT: -9e9, kb: 0, dead: false, deadT: -1, top: topOf(h), wt: 0, st: 0, bigT: 0, seg: spec.segs || T.segs || 0, uid: Math.floor(this.rng() * 1e6), burn: 0, burnT: 0, mark: null };
    this.foes.push(f); return f;
  };
  Fight.prototype.alive = function () { return this.foes.filter(function (f) { return !f.dead; }); };
  Fight.prototype.layout = function () {
    var a = this.alive().filter(function (f) { return f.tier !== 'boss'; }), n = a.length, boss = this.alive().filter(function (f) { return f.tier === 'boss'; })[0], x0 = boss ? 182 : 152;
    if (boss) boss.tx = 204;
    var gap = this.o.gap || Math.min(n > 3 ? 22 : 28, (238 - x0) / Math.max(1, n - 1));
    a.forEach(function (f, i) { f.tx = x0 + i * gap; f.y = n > 4 ? GY - ((i & 1) ? 5 : 0) : GY; });
  };
  Fight.prototype.nextWave = function () {
    this.wave++; var list = this.o.waves(this.wave, this), self = this;
    this.roster = list.map(function (s, i) { return self.spawn(s, i); });
    this.layout(); this.waveT = this.now; this.nextWaveT = -1; this.ev('wave', this.wave);
    if (this.item.onWave) this.item.onWave(this);
  };
  Fight.prototype.target = function () { var a = this.alive().filter(function (f) { return f.state !== 'enter'; }); a.sort(function (p, q) { return (p.tier === 'boss') - (q.tier === 'boss') || p.x - q.x; }); return a[0] || null; };
  Fight.prototype.num = function (x, y, v, s, col, shade, o) { o = o || {}; this.nums.push({ x: x, y: y, v: String(v), s: s, col: col, shade: shade, t0: this.now, life: o.life || (s >= 3 ? 900 : 650), vx: o.vx === undefined ? 6 : o.vx, plate: o.plate, strike: o.strike }); };
  Fight.prototype.word = function (text, x, y, size, col, life, o) { o = o || {}; this.words.push({ text: text, x: x, y: y, size: size, col: col, t0: this.now, life: life || 800, sh: o.sh, rise: o.rise === undefined ? 6 : o.rise, pop: o.pop !== false }); };
  Fight.prototype.burst = function (x, y, n, cols, spd, life, grav, size, a0, a1) { for (var i = 0; i < n; i++) { var a = this.r(a0 === undefined ? -Math.PI : a0, a1 === undefined ? 0.2 : a1), v = this.r(spd * 0.4, spd); this.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: cols[i % cols.length], t0: this.now, life: life * this.r(0.6, 1), g: grav === undefined ? 400 : grav, s: size || 1 }); } };
  Fight.prototype.shk = function (amp, dur) { this.shake.push({ t0: this.now, amp: amp, dur: dur || 160 }); };
  Fight.prototype.coin = function (x, y, n) { for (var i = 0; i < n; i++) this.coinsFly.push({ x: x + this.r(-6, 6), y: y + this.r(-8, 2), vx: this.r(-40, 60), vy: this.r(-120, -60), t0: this.now + i * 30, fly: 380 + this.r(0, 200) }); };
  /* a NAMED defence proc: the word pops over the captain's head in the same frame as the blow (seen and named in < 0.5 s) */
  Fight.prototype.proc = function (name, col, o) {
    o = o || {}; this.procs[name] = (this.procs[name] || 0) + 1; this.procN++; this.lastProc = { name: name, t: this.now, col: col };
    var same = this.words.filter(function (w) { return w.proc && w.text === name && this.now - w.t0 < 500; }, this)[0]; if (same) { same.t0 = this.now - 60; this.ev('proc', name); return; }
    var stack = this.words.filter(function (w) { return w.proc && this.now - w.t0 < 300; }, this).length;
    this.words.push({ text: name, x: o.x === undefined ? this.heroX() : o.x, y: (o.y === undefined ? GY - 64 : o.y) - stack * 9, size: o.size || 9, col: col, t0: this.now, life: o.life || 750, rise: 7, pop: true, proc: true, sh: o.sh });
    this.ev('proc', name);
  };
  Fight.prototype.heroX = function () { return HX + (this.hero.act && this.now < this.hero.act.until ? this.hero.act.dx || 0 : 0); };
  /* a short pose for the captain: { anim, tick, dx, dy, ghost (afterimage colour), mode, ms } */
  Fight.prototype.act = function (o) { o.t0 = this.now; o.until = this.now + (o.ms || 300); this.hero.act = o; };

  /* damage to an enemy. kind: basic | crit | card | thorns | reflect | counter */
  Fight.prototype.hitFoe = function (f, amt, kind, o) {
    if (f.dead) return 0; o = o || {}; var now = this.now, rest = amt, toHp;
    if (rest > 0 && f.shield > 0) { var a = Math.min(f.shield, rest); f.shield -= a; rest -= a; }
    var before = f.hp; f.hp = Math.max(0, f.hp - rest); toHp = before - f.hp;
    f.lastHitT = now; f.hitT = now; f.kb = Math.min(6, f.kb + (kind === 'card' || kind === 'reflect' ? 5 : 2));
    if (!f.finish && f.hp > 0 && f.tier !== 'fodder' && f.tier !== 'boss' && f.hp <= f.max * 0.25) { f.finish = true; f.finishT = now; this.ev('special', 'finish_open'); }
    var nx = f.x - 6 + this.r(-4, 4), ny = f.tier === 'boss' ? f.y - f.top * 0.55 : f.y - f.top - 12;
    if (!o.silent) {
      if (kind === 'card') this.num(nx, ny - 4, amt, 3, '#C8F4FF', '#5FD4FF');
      else if (kind === 'crit') this.num(nx, ny - 2, amt, 2, '#FFF4D8', COL.red, { plate: 'crit' });
      else if (kind === 'thorns') this.num(nx + 4, ny, amt, 2, '#E0B8FF', COL.vio);
      else if (kind === 'reflect') this.num(nx, ny - 4, amt, 3, '#FFF4D8', COL.gold, { plate: 'gold' });
      else if (kind === 'burn') this.num(nx + 4, ny + 2, amt, 1, '#FFD0A0', COL.orange);
      else this.num(nx, ny, amt, 2, COL.pale, COL.gold);
    }
    if (this.item.onDamage) this.item.onDamage(this, f, toHp, kind);
    this.ev('hit', amt);
    if (f.hp <= 0) this.kill(f, kind);
    return toHp;
  };
  Fight.prototype.kill = function (f, kind) {
    f.dead = true; f.deadT = this.now; f.dvx = this.r(70, 140); f.dvy = this.r(-200, -140); f.spin = this.r(6, 11);
    var T = TIERS[f.tier]; this.coin(f.x - 4, f.y - 20, Math.min(T.coins, 18));
    this.burst(f.x - 4, f.y - f.top * 0.5, 8, [COL.gold, COL.orange, COL.pale], 120, 500);
    if (kind === 'thorns' || kind === 'reflect' || kind === 'counter') { this.word(kind === 'thorns' ? 'THORN KILL' : kind === 'counter' ? 'COUNTER KILL' : 'SENT BACK', f.x - 4, Math.max(40, f.y - f.top - 26), 8, kind === 'thorns' ? COL.vioL : COL.gold, 900); this.coin(f.x - 4, f.y - 20, 3); }
    this.layout(); this.ev('kill', f.tier);
  };
  /* damage to the captain: THE DEFENCE PIPELINE */
  Fight.prototype.hitHero = function (amt, src, kind) {
    var h = this.hero, now = this.now, ev = { amt: amt, raw: amt, out: amt, src: src, kind: kind || 'melee', tags: [], noNum: false, toShield: 0 };
    if (this.item.defend) this.item.defend(this, ev);
    ev.out = Math.max(0, Math.round(ev.out));
    // the ghost: his HP if he had no build at all (heals move it too)
    h.ghost = Math.max(0, h.ghost - ev.raw);
    var saved = ev.raw - ev.out; this.saved += saved; this.taken += ev.out;
    if (ev.out <= 0) { this.ev('hurt', 0); this.ev('saved', saved); return ev; }
    var amtL = ev.out;
    if (h.shield > 0) { var a = Math.min(h.shield, amtL); h.shield -= a; amtL -= a; ev.toShield = a; h.shieldHitT = now; this.saved += a; h.ghost = Math.max(0, h.ghost); if (h.shield <= 0) { this.burst(HX, GY - 30, 14, ['#9FE8FF', '#5FD4FF', '#FFFFFF'], 130, 500, 300, 1); this.proc('SHIELD BROKEN', '#9FE8FF', { size: 7 }); } }
    if (h.down || (h.immuneUntil && now < h.immuneUntil)) { if (h.immuneUntil && now < h.immuneUntil && !h.down && now - (h.imT || 0) > 500) { h.imT = now; this.word('IMMUNE', this.heroX(), GY - 62, 6, COL.gold, 500); } return ev; }
    if (h.hp - amtL <= 0 && !ev.noKill) { ev.lethal = true; if (this.item.onLethal && this.item.onLethal(this, ev, amtL)) { this.ev('special', 'saved_lethal'); amtL = Math.min(amtL, Math.max(0, h.hp - 1)); if (ev.cancel) return ev; } }
    var before = h.hp; h.hp = Math.max(0, h.hp - amtL); ev.toHp = before - h.hp;
    h.trailFrom = before; h.lastHitT = now; h.hurtT = ev.toHp > 0 ? now : h.hurtT; h.kb = Math.min(5, h.kb + (ev.toHp > 100 ? 5 : 2));
    if (!ev.noNum) {
      var hx = this.heroX() - 16;
      if (ev.toShield) this.num(hx, GY - 52, ev.toShield, 2, '#C8F4FF', '#2A6FB0', { vx: -8 });
      if (ev.toHp) this.num(hx + this.r(-3, 3), GY - 44, ev.toHp, ev.toHp >= 100 ? 3 : 2, '#FFB0A0', COL.red, { vx: -10 });
    }
    if (ev.toHp) { this.shk(ev.toHp >= 200 ? 5 : ev.toHp >= 50 ? 2 : 1, ev.toHp >= 200 ? 320 : 140); if (ev.toHp >= 200) this.tint = { col: 'rgba(232,64,44,0.16)', t0: now, dur: 200 }; }
    this.ev('hurt', ev.toHp || 0); if (saved) this.ev('saved', saved);
    if (this.item.afterHurt) this.item.afterHurt(this, ev);
    if (h.hp <= 0 && !h.down) this.down(src);
    return ev;
  };
  Fight.prototype.down = function (src) {
    var h = this.hero, self = this; h.down = true; h.downT = this.now; h.hp = 0; h.gain = 0; this.downs++; this.killer = src || null; this.ev('special', 'down');
    this.shk(4, 300); this.burst(HX, GY - 20, 14, [COL.dust, COL.dustD, COL.pale], 120, 500, 400, 1);
    if (this.item.onDown) this.item.onDown(this, src); else this.after(1400, function () { self.pushBack(1); });
  };
  Fight.prototype.revive = function (frac, o) {
    o = o || {}; var h = this.hero; h.down = false; h.upT = this.now; h.hp = Math.max(1, Math.round(h.max * frac)); h.trail = h.hp; h.ghost = h.hp; h.gain = 0;
    h.immuneUntil = this.now + (o.immune === undefined ? 900 : o.immune); h.atkCd = 500; h.card = o.card || h.card; this.ev('special', 'revive');
    if (!o.silent) this.num(this.heroX() - 14, GY - 52, '+' + h.hp, 3, COL.grnL, COL.grn, { vx: -6, life: 1000 });
  };
  /* everything kept: foes walk off to the right, the wave number rolls back n, the hero heals to full, the next wave starts */
  Fight.prototype.pushBack = function (n, o) {
    o = o || {}; var self = this, from = this.wave, to = Math.max(1, this.wave - (n === undefined ? 1 : n));
    this.foes.forEach(function (f) { if (!f.dead) { f.leaving = true; f.leaveT = self.now; } });
    this.waveShow = { from: from, to: to, t0: this.now }; this.ev('special', 'pushed_back');
    this.wave = to - 1; this.nextWaveT = -2;
    this.after(o.gap || 1500, function () { self.foes = self.foes.filter(function (f) { return !f.leaving; }); if (!o.noRevive && self.hero.down) self.revive(o.hp || 1); self.nextWaveT = self.now + (o.walk || 300); });
  };
  Fight.prototype.slowmo = function (ms, rate) { this.slowUntil = this.real + ms; this.scale = rate; };
  Fight.prototype.healHero = function (amt, o) { o = o || {}; var h = this.hero, g = Math.min(amt, h.max - h.hp - h.gain); if (g <= 0) return 0; h.gain += g; h.gainT = this.now; h.ghost = Math.min(h.max, h.ghost + (o.build ? 0 : g)); if (!o.silent) this.num(this.heroX() - 16, GY - 50, '+' + Math.round(g), o.s || 2, COL.grnL, COL.grn, { vx: -6 }); this.ev('heal', Math.round(g)); if (o.build) this.saved += g; return g; };

  Fight.prototype.update = function () {
    this.real += STEP; if (this.slowUntil >= 0 && this.real >= this.slowUntil) { this.slowUntil = -1; this.scale = 1; }
    var self = this, dt = STEP * this.scale, now = (this.now += dt), h = this.hero, o = this.o;
    if (this.freezeUntil && now < this.freezeUntil) { this.frozen = true; this.later.forEach(function (l) { l.t += dt; }); this.foes.forEach(function (f) { f.t0 += dt; f.wt += dt; f.st += dt; f.hitT += dt; if (f.recoil) { f.recoil.t0 += dt; f.recoil.until += dt; } }); if (h.act) { h.act.t0 += dt; h.act.until += dt; } this.fx.forEach(function (x) { x.t0 += dt; }); h.atkT += dt; h.castT += dt; h.hurtT += dt; return; }
    this.frozen = false;
    var due = this.later.filter(function (l) { return now >= l.t; }); if (due.length) { this.later = this.later.filter(function (l) { return now < l.t; }); due.forEach(function (l) { l.fn(); }); }
    if (h.gain > 0) { var g = Math.min(h.gain, h.max * dt / 900 * 0.8 + 1); h.hp = Math.min(h.max, h.hp + g); h.gain -= g; if (h.hp >= h.max) h.gain = 0; h.trail = Math.max(h.trail, h.hp); }
    [h].concat(this.foes).forEach(function (e) { if (e.trail < e.hp) e.trail = e.hp; if (now - e.lastHitT > 450) e.trail = Math.max(e.hp, e.trail - e.max * dt / 1000 * 0.7); e.kb = Math.max(0, e.kb - dt * 0.03); });
    if (h.act && now > h.act.until) h.act = null;
    var alive = this.alive();
    if (!alive.length && this.nextWaveT === -1) { this.nextWaveT = now + (o.waveGap || 900); this.ev('wave_clear', this.wave); if (this.wave > 0 && o.healWave !== 0) this.after(300, function () { self.healHero(h.max * (o.healWave || 0.12)); }); }
    if (this.nextWaveT >= 0 && now >= this.nextWaveT) { this.foes = this.foes.filter(function (f) { return !f.dead || now - f.deadT < 900; }); this.nextWave(); }
    this.foes.forEach(function (f) {
      if (f.dead) return;
      if (f.leaving) { f.x += dt * 0.09; f.state = 'enter'; return; }
      if (h.down && !o.hitDown) { if (f.state !== 'enter') f.state = 'idle'; return; }
      if (f.burn > 0 && now >= f.burnT) { f.burnT = now + 500; f.burn--; self.hitFoe(f, Math.round(f.burnDmg || 10), 'burn'); if (f.dead) return; }
      if (f.state === 'enter') { var a = (now - f.t0) / 420; if (a < 0) { f.x = W + 40; return; } f.x = lerp(W + (f.tier === 'boss' ? 70 : 30), f.tx, eo(a)); if (a >= 1) { f.state = 'idle'; f.x = f.tx; } return; }
      if (Math.abs(f.x - f.tx) > 0.5 && f.state === 'idle') f.x += clamp(f.tx - f.x, -dt * 0.06, dt * 0.06);
      if (now < f.stagUntil) { if (f.state !== 'idle') f.state = 'idle'; return; }
      var T = TIERS[f.tier];
      if (f.state === 'idle') {
        f.atk += dt * (f.slow && now < f.slow ? 0.5 : 1); f.bigT += dt;
        if (T.big && f.bigT >= (o.bigEvery || T.bigEvery)) { f.state = 'big'; f.wt = now; f.bigT = 0; self.ev('tell', 'slam'); return; }
        var idx = self.alive().filter(function (q) { return q.tier !== 'boss' && q.state !== 'enter'; }).sort(function (p, q) { return p.x - q.x; }).indexOf(f);
        if (f.atk >= f.every && (f.tier === 'boss' || idx < (o.attackers || 3))) { f.state = 'wind'; f.wt = now; f.melee = !f.ranged && (f.tier === 'boss' || idx === 0 || o.allMelee); }
      } else if (f.state === 'wind') {
        if (now - f.wt >= f.wind) { f.state = 'strike'; f.st = now; f.atk = self.r(-200, 200);
          var dmg = Math.round(f.dmg * self.r(0.85, 1.15));
          if (f.melee) self.after(90, function () { if (!f.dead) self.hitHero(dmg, f, 'melee'); });
          else { var sh = { type: 'shot', x0: f.x - 10, y0: f.y - f.top * 0.6, x1: HX + 6, y1: GY - 32, t0: now, dur: 300, src: f, dmg: dmg }; self.fx.push(sh); self.after(300, function () { if (!sh.cut) self.hitHero(dmg, f, 'shot'); }); } }
      } else if (f.state === 'strike') { if (now - f.st > 280) f.state = 'idle'; }
      else if (f.state === 'big') {
        if (now - f.wt >= T.bigWind) { f.state = 'strike'; f.st = now; f.melee = true; self.hitHero(Math.round(T.big * (o.dmgMul || DMG_MUL)), f, 'slam'); self.burst(HX + 4, GY, 24, [COL.dust, COL.dustD, COL.pale], 160, 600, 500, 2); self.ev('special', 'slam'); }
      }
    });
    // the captain: basic attack every 0.6 s, a card every cardEvery ms
    var t = h.down || h.noAttack ? null : this.target();
    if (t && now - h.castT > 450 && !(h.act && h.act.busy && now < h.act.until)) {
      h.atkCd -= dt;
      if (h.atkCd <= 0) { h.atkCd = o.atkEvery || 600; h.atkT = now; this.after(140, function () {
        var tg = self.target(); if (!tg) return; if (h.down) return; var crit = self.rng() < (h.critNext ? 1 : (o.crit || 0.15)), d = Math.round(self.r(40, 60) * (o.heroDmg || 1) * self.heroMul); if (crit) d *= 2; h.critNext = false;
        self.hitFoe(tg, d, crit ? 'crit' : 'basic'); self.fx.push({ type: 'slash', x: tg.x - 6, y: tg.y - tg.top * 0.55, t0: self.now, dur: 140, big: crit });
        if (self.item.onBasic) self.item.onBasic(self, tg, d);
      }); }
    }
    if (!h.down) h.card += dt * (h.cardRate || 1);
    if (h.card >= (o.cardEvery || 4500) && t && now - h.atkT > 250) this.card(t);
    if (this.item.update) this.item.update(this);
    this.parts = this.parts.filter(function (p) { var a = now - p.t0; if (a > p.life) return false; p.vy += p.g * dt / 1000; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; if (p.floor !== undefined && p.y > p.floor) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.6; } if (p.to) { var u = Math.min(1, a / p.life); p.x = lerp(p.x0, p.to.x, eo(u)) + Math.sin(u * 9 + p.ph) * 3 * (1 - u); p.y = lerp(p.y0, p.to.y, u) - 10 * Math.sin(Math.PI * u); } return true; });
    this.nums = this.nums.filter(function (n) { return now - n.t0 < n.life; });
    this.words = this.words.filter(function (w) { return now - w.t0 < w.life; });
    this.fx = this.fx.filter(function (x) { return now - x.t0 < x.dur; });
    this.shake = this.shake.filter(function (s) { return now - s.t0 < s.dur; });
    this.coinsFly = this.coinsFly.filter(function (c) { var a = now - c.t0; if (a < 0) return true; if (a < c.fly) { c.vy += 500 * dt / 1000; c.x += c.vx * dt / 1000; c.y = Math.min(GY - 1, c.y + c.vy * dt / 1000); return true; } if (a > c.fly + 420) { self.coins++; return false; } return true; });
    this.foes = this.foes.filter(function (f) { return !f.dead || now - f.deadT < 1200; });
  };
  /* threads: little dots that travel from (x0,y0) to a point (used for lifesteal, absorb, crew) */
  Fight.prototype.thread = function (x0, y0, to, n, cols, life) { for (var i = 0; i < n; i++) this.parts.push({ x: x0, y: y0, x0: x0 + this.r(-3, 3), y0: y0 + this.r(-4, 4), to: to, vx: 0, vy: 0, g: 0, col: cols[i % cols.length], t0: this.now + i * 25, life: life || 420, s: 1, ph: this.r(0, 6) }); };
  Fight.prototype.card = function (tg) {
    var self = this, h = this.hero, now = this.now; h.card = 0; h.castT = now; this.cardN++; var kindN = this.cardN % 2;
    this.ev('card', kindN ? 'cleave' : 'wave'); if (this.item.onCard) this.item.onCard(this);
    this.after(200, function () {
      self.tint = { col: 'rgba(95,212,255,0.10)', t0: self.now, dur: 120 };
      if (kindN) { var tg2 = tg.dead ? self.target() : tg; if (!tg2) return; self.fx.push({ type: 'big', x: tg2.x - 6, y: tg2.y - tg2.top * 0.55, t0: self.now, dur: 360, col: COL.cyan }); self.hitFoe(tg2, Math.round(self.r(380, 600) * self.heroMul), 'card'); }
      else { self.fx.push({ type: 'wave', t0: self.now, dur: 420 }); self.alive().filter(function (q) { return q.state !== 'enter'; }).forEach(function (q, i) { self.after(40 + i * 35, function () { self.hitFoe(q, Math.round(self.r(250, 330) * self.heroMul), 'card'); }); }); }
    });
  };

  /* ------------------------------------------------------------ drawing */
  function shakeOff(F) { var ox = 0, oy = 0; F.shake.forEach(function (s) { var a = F.now - s.t0, fall = 1 - a / s.dur, i = Math.floor(a / 33); ox += R(s.amp * fall * (i & 1 ? -1 : 1)); oy += R(s.amp * 0.5 * fall * ((i >> 1) & 1 ? 1 : -1)); }); return [ox, oy]; }
  function heroPose(F) {
    var h = F.hero, now = F.now, a;
    if (h.act && now < h.act.until) { var u = (now - h.act.t0) / (h.act.until - h.act.t0), env = h.act.hold ? 1 : Math.sin(Math.PI * Math.min(1, u)); return { anim: h.act.anim || 'idle', tick: typeof h.act.tick === 'function' ? h.act.tick(u) : (h.act.tick || 0), x: HX + R((h.act.dx || 0) * (h.act.snap ? 1 : env)), y: GY + R((h.act.dy || 0) * env), ghost: h.act.ghost, mode: h.act.mode, u: u }; }
    if (h.down) { a = now - h.downT; return { anim: 'defeated', tick: Math.min(11, Math.floor(a / 70)), x: HX - R(Math.min(6, a / 40)), y: GY, mode: h.downMode }; }
    if (h.upT && (a = now - h.upT) < 560) return { anim: 'getup', tick: Math.min(7, Math.floor(a / 70)), x: HX, y: GY };
    if (now - h.hurtT < 220) return { anim: 'hit', tick: (now - h.hurtT) < 110 ? 1 : 2, x: HX - R(h.kb), y: GY };
    if ((a = now - h.castT) < 450) return { anim: 'cast', tick: Math.min(9, Math.floor(a / 45)), x: HX, y: GY };
    if ((a = now - h.atkT) < 300) return { anim: 'attack', tick: Math.min(9, Math.floor(a / 30)), x: HX + R(8 * Math.sin(Math.PI * a / 300)), y: GY };
    return { anim: 'idle', tick: Math.floor(now / 100) % 8, x: HX, y: GY };
  }
  function foePose(F, f) {
    var now = F.now, a, x = f.x + f.kb, y = f.y, anim = 'idle', tick = (Math.floor(now / 100) + (f.uid % 8)) % 8, rot = 0;
    if (f.dead) { a = (now - f.deadT) / 1000; x += f.dvx * a; y += f.dvy * a + 700 * a * a; rot = f.spin * a; anim = 'tumble'; tick = Math.floor(a * 20) & 3; if (f.tier === 'boss') { rot = 0; x = f.x; y = f.y + 60 * a * a; anim = 'defeated'; tick = Math.min(11, Math.floor(a * 12)); } return { anim: anim, tick: tick, x: x, y: y, rot: rot }; }
    if (f.cheer && !f.dead) return { anim: 'victory', tick: Math.floor(now / 120) % 6, x: x, y: y, rot: 0 };
    if (f.leaving) { return { anim: 'walkin', tick: Math.floor(now / 70) & 3, x: x, y: y, rot: 0, flip: false }; }
    if (f.state === 'enter') { anim = 'walkin'; tick = Math.floor(now / 50) & 3; }
    else if (now < f.stagUntil) { anim = f.tier === 'boss' || f.tier === 'elite' ? 'stagger' : 'hit'; tick = Math.floor(now / 140) % 4; if (anim === 'hit') tick = 2; x += (Math.floor(now / 60) & 1); }
    else if (f.state === 'wind' || f.state === 'big') { anim = 'windup'; a = now - f.wt; tick = Math.min(3, Math.floor(a / Math.max(60, (f.state === 'big' ? 1500 : f.wind) / 4))); x += 3; }
    else if (f.state === 'strike') { anim = 'attack'; a = now - f.st; tick = Math.min(8, 4 + Math.floor(a / 50)); if (f.melee) x -= R(Math.max(0, f.x - (HX + (f.tier === 'boss' ? 70 : 26))) * Math.sin(Math.PI * Math.min(1, a / 280))); }
    if (now - f.hitT < 180 && f.state !== 'strike') { anim = 'hit'; tick = now - f.hitT < 90 ? 1 : 2; }
    if (f.recoil && now < f.recoil.until) { var ru = (now - f.recoil.t0) / (f.recoil.until - f.recoil.t0); x += R(f.recoil.dx * Math.sin(Math.PI * Math.min(1, ru * 1.4))); anim = 'hit'; tick = 2; }
    return { anim: anim, tick: tick, x: x, y: y, rot: rot };
  }
  function drawFx(F, c) {
    var now = F.now;
    F.fx.forEach(function (f) {
      var a = (now - f.t0) / f.dur;
      if (f.type === 'slash') { c.fillStyle = f.big ? '#FFB0A0' : COL.cyanL; var r = f.big ? 13 : 9, n = 10; for (var i = 0; i < n; i++) { var u = i / n; if (u > a * 1.6) break; var an = lerp(-2.3, 0.7, u); c.fillRect(R(f.x + Math.cos(an) * r), R(f.y + Math.sin(an) * r), f.big ? 2 : 1, f.big ? 2 : 1); } }
      if (f.type === 'big') { var rr = R(6 + 22 * eo(a)); c.fillStyle = f.col; E.ring(c, f.x, f.y, rr, 2, 1, a < 0.6 ? 1 : 0.5); c.fillStyle = COL.pale; E.pline(c, f.x - rr, f.y + rr * 0.6, f.x + rr, f.y - rr * 0.6, a < 0.4 ? 3 : 1); }
      if (f.type === 'wave') { var x = R(lerp(HX + 10, W + 10, eo(a))); c.fillStyle = '#9FE8FF'; for (var k = 0; k < 7; k++) c.fillRect(x - k * 3, GY - 50 + k * 7, 3, 5); c.fillStyle = COL.cyan; for (k = 0; k < 7; k++) c.fillRect(x - 6 - k * 3, GY - 48 + k * 7, 2, 4); }
      if (f.type === 'shot' && !f.cut) { var sx = lerp(f.x0, f.x1, a), sy = lerp(f.y0, f.y1, a) - 14 * Math.sin(Math.PI * a); c.fillStyle = COL.ink; c.fillRect(R(sx) - 2, R(sy) - 2, 5, 5); c.fillStyle = '#FFB03C'; c.fillRect(R(sx) - 1, R(sy) - 1, 3, 3); c.fillStyle = 'rgba(255,176,60,0.5)'; c.fillRect(R(sx) + 3, R(sy), 4, 1); }
      if (f.type === 'draw') f.fn(c, a, F);
    });
  }
  function drawNum(F, n, c) {
    var a = F.now - n.t0, s = n.s + (a < 50 ? 1 : 0), x = n.x + n.vx * a / 1000, y = n.y - 10 * eo(a / 150) + (a > 350 ? 0.00012 * (a - 350) * (a - 350) : 0);
    if (a > n.life - 150 && (Math.floor(a / 40) & 1)) return;
    var w = n.v.length * 4 * s + 4, hh = 5 * s + 4;
    if (n.plate) { c.fillStyle = COL.ink; c.fillRect(R(x - w / 2) - 1, R(y - s * 2.5) - 3, w + 2, hh + 2); c.fillStyle = n.plate === 'gold' ? COL.goldD : n.plate === 'grey' ? '#3A3448' : n.plate === 'blue' ? '#1B4E8A' : COL.redD; c.fillRect(R(x - w / 2), R(y - s * 2.5) - 2, w, hh); }
    digits(c, n.v, x, Math.max(3, y - s * 2.5), s, n.col, n.shade, true);
    if (n.strike) { c.fillStyle = COL.ink; c.fillRect(R(x - w / 2), R(y - s * 2.5 + s * 2) - 1, w, s + 2); c.fillStyle = n.strike; c.fillRect(R(x - w / 2), R(y - s * 2.5 + s * 2), w, s); }
  }
  function drawHero(F, X, hp) {
    var it = F.item;
    if (hp.ghost) { for (var i = 2; i >= 1; i--) E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x + (HX - hp.x) * i * 0.4, y: hp.y, trail: E.TRAIL, mode: 'edge:' + hp.ghost }); }
    if (it.heroDraw) { it.heroDraw(F, X, hp); return; }
    E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL, mode: hp.mode || '' });
  }
  /* the captain's plate (top left): heart, bar, number, the GOLD part his build saved, SAVED n, and the build chips */
  function plate(F) {
    var h = F.hero, it = F.item, now = F.now, x0 = 16, w = 74, y = 6;
    rect(X, 2, 2, 94, 34, 'rgba(10,8,24,0.78)'); rect(X, 2, 36, 94, 1, COL.ink);
    // heart
    var hb = now - h.lastHitT < 160 ? 1 : 0; rect(X, 5 - hb, y + 0, 3, 2, COL.red); rect(X, 9 + hb, y, 3, 2, COL.red); rect(X, 4 - hb, y + 1, 9 + 2 * hb, 3, COL.red); rect(X, 5, y + 4, 7, 1, COL.red); rect(X, 6, y + 5, 5, 1, COL.red); rect(X, 7, y + 6, 3, 1, COL.redD); rect(X, 5, y + 1, 1, 1, '#FFB0A0');
    var fr = h.hp / h.max, gf = Math.max(0, Math.min(fr, h.ghost / h.max)), tr = Math.max(fr, Math.min(1, h.trail / h.max));
    rect(X, x0 - 1, y - 1, w + 2, 9, COL.ink); rect(X, x0, y, w, 7, '#0E2A18'); rect(X, x0, y, R(w * tr), 7, COL.red);
    rect(X, x0, y, R(w * fr), 7, COL.goldD); rect(X, x0, y, R(w * fr), 1, COL.gold);           // gold = saved by the build
    for (var k = 0; k < R(w * fr) - R(w * gf); k += 3) rect(X, x0 + R(w * gf) + k, y + 2, 1, 4, COL.gold);
    rect(X, x0, y, R(w * gf), 7, COL.grn); rect(X, x0, y, R(w * gf), 2, COL.grnL);
    if (h.shield > 0) { var sw = R(w * Math.min(1, h.shield / h.max)); rect(X, x0, y - 3, sw, 2, '#9FE8FF'); rect(X, x0, y - 2, sw, 1, '#2FA4C8'); }
    for (var t = 100; t < h.max; t += 100) rect(X, x0 + R(w * t / h.max), y + 5, 1, 2, 'rgba(20,12,28,0.6)');
    if (false) { var sx = x0 + 1, sy = y + 1; rect(X, sx, sy, 5, 4, COL.pale); rect(X, sx + 1, sy + 4, 3, 1, COL.pale); rect(X, sx + 1, sy + 1, 1, 1, COL.ink); rect(X, sx + 3, sy + 1, 1, 1, COL.ink); }
  }
  function plateText(F) {
    var h = F.hero, it = F.item;
    txt(fmt(h.hp) + '/' + fmt(h.max), 16, 24, 6.4, '#E8FFE0', 'left');
    var tl = it.tally ? it.tally(F) : null; if (tl) txt(tl[0], 93, 24, 6.4, tl[1], 'right');
    var ch = it.chips ? it.chips(F) : [], x = 5;
    ch.forEach(function (c) { txt(c[0], x, 34, 5.2, c[1], 'left'); D.save(); D.font = R(5.2 * K) + 'px "Jersey 25", monospace'; x += D.measureText(c[0]).width / K + 4; D.restore(); });
  }
  function draw(F) {
    var it = F.item, sh = shakeOff(F), now = F.now;
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(deckBg(), -12 + sh[0], -12 + sh[1]);
    X.setTransform(1, 0, 0, 1, sh[0], sh[1]);
    if (it.back) it.back(F, X);
    F.foes.forEach(function (f) { if (!f.dead && f.state === 'big') { var a = (now - f.wt) / TIERS.boss.bigWind, w = R(20 + 34 * a); if ((Math.floor(now / 90) & 1) || a > 0.7) { rect(X, HX - w / 2, GY - 1, w, 3, a > 0.75 ? '#FF5A3C' : COL.redD); rect(X, HX - w / 2 + 2, GY, w - 4, 1, COL.red); } } });
    var shd = function (x, y, w) { rect(X, x - w / 2, y - 1, w, 2, 'rgba(20,12,28,0.45)'); };
    var hp = heroPose(F); shd(hp.x, GY, 22);
    var list = F.foes.slice().sort(function (p, q) { return p.y - q.y || q.x - p.x; });
    list.forEach(function (f) { if (!f.dead) shd(f.x - 4, f.y, f.tier === 'boss' ? 50 : 22); });
    if (it.behind) it.behind(F, X, hp);
    list.forEach(function (f) { var p = foePose(F, f); if (p.y > H + 60) return; E.fig(X, f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip === undefined ? true : p.flip, rot: p.rot, mode: f.burn > 0 && !f.dead && (Math.floor(now / 120) & 1) ? 'tint:#FF8A2C:0.35' : '' }); });
    drawHero(F, X, hp);
    if (it.mid) it.mid(F, X, hp);
    drawFx(F, X);
    F.foes.forEach(function (f) { if (f.dead || (f.state !== 'wind' && f.state !== 'big')) return; var a = now - f.wt, y = f.y - f.top - 22; if (Math.floor(a / 80) & 1 && a > 200) return; digits(X, '!', f.x - 6, y, 2, '#FF8070', COL.red, true); });
    // every enemy has a bar (owner, entry 94)
    list.forEach(function (f) { if (f.dead && now - f.deadT > 150) return; var w = f.tier === 'fodder' ? 14 : f.tier === 'regular' ? 22 : f.tier === 'elite' ? 32 : 46; hbar(X, R(f.x + f.kb - 5), R(f.y - f.top - 5), w, f.tier === 'fodder' ? 2 : 3, f); if (f.tier === 'elite') { rect(X, R(f.x + f.kb - 5 - w / 2) - 2, R(f.y - f.top - 6), 1, 5, COL.vio); rect(X, R(f.x + f.kb - 5 + w / 2) + 1, R(f.y - f.top - 6), 1, 5, COL.vio); } });
    // the captain's small bar over his head
    var hh = F.hero; hbar(X, hp.x + 2, GY - topOf(E.hero) - 6, 26, 3, hh, { fill: COL.grn, hi: COL.grnL, back: '#0E2A18', trail: COL.red });
    if (hh.shield > 0) { var sw = R(26 * Math.min(1, hh.shield / hh.shieldMax)); rect(X, hp.x + 2 - 13, GY - topOf(E.hero) - 9, sw, 2, '#9FE8FF'); }
    if (it.front) it.front(F, X, hp);
    F.parts.forEach(function (p) { X.fillStyle = p.col; X.fillRect(R(p.x), R(p.y), p.s, p.s); });
    F.coinsFly.forEach(function (c) { var a = now - c.t0; if (a < 0) return; var x = c.x, y = c.y; if (a > c.fly) { var u = eo((a - c.fly) / 420); x = lerp(c.x, W - 12, u); y = lerp(c.y, 8, u); } rect(X, x - 1, y - 1, 3, 3, COL.goldD); rect(X, x - 1, y - 1, 2, 2, COL.gold); });
    F.nums.forEach(function (n) { drawNum(F, n, X); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (F.tint && now - F.tint.t0 < F.tint.dur) { X.fillStyle = F.tint.col; X.fillRect(0, 0, W, H); }
    if (it.over) it.over(F, X);
    plate(F);
    rect(X, W - 46, 3, 43, 11, 'rgba(10,8,24,0.7)'); rect(X, W - 13, 5, 7, 7, COL.goldD); rect(X, W - 13, 5, 6, 6, COL.gold);
    D.imageSmoothingEnabled = false; D.setTransform(1, 0, 0, 1, 0, 0); D.drawImage(wc, 0, 0, W * K, H * K);
    txt(String(F.coins), W - 16, 13, 9, COL.gold, 'right');
    var ws = F.waveShow, wl = it.waveLabel ? it.waveLabel(F) : 'WAVE ' + Math.max(1, F.wave);
    if (ws && now - ws.t0 < 1600) { var wa = (now - ws.t0) / 1600, sw = wa < 0.35 ? ws.from : ws.to, dy = wa < 0.35 ? -eo(wa / 0.35) * 0 : 0; wl = 'WAVE ' + sw; txt(wl, W / 2 + 8, 12 + dy, 9 + (wa > 0.35 && wa < 0.5 ? 2 : 0), wa < 0.35 ? '#FFB0A0' : '#FFF4D8'); if (wa > 0.3) txt(ws.from === ws.to ? 'SAME WAVE  ALL KEPT' : '-' + (ws.from - ws.to) + ' WAVE  ALL KEPT', W / 2 + 8, 22, 6, COL.gold); }
    else { txt(wl, W / 2 + 8, 12, 9, '#FFF4D8'); if (F.best && !it.noBest) txt('BEST ' + F.best, W / 2 + 8, 20, 5.2, '#C9D6F0'); }
    plateText(F);
    if (it.hud) it.hud(F, D);
    F.words.forEach(function (w) { var a = now - w.t0, s = w.size * (w.pop && a < 90 ? 1.3 : 1); if (a > w.life - 160 && (Math.floor(a / 50) & 1)) return; txt(w.text, w.x, w.y - w.rise * eo(a / 300), s, w.col, 'center', w.sh); });
  }

  window.P9K = {
    W: W, H: H, GY: GY, HX: HX, K: K, TIERS: TIERS, STEP: STEP, DMG_MUL: DMG_MUL, rect: rect, txt: txt, hbar: hbar, fmt: fmt, Fight: Fight,
    get F() { return F; }, get X() { return X; }, get D() { return D; },
    boot: function (cv) { D = cv.getContext('2d'); D.imageSmoothingEnabled = false; wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false; },
    start: function (item) { F = new Fight(item); if (item.init) item.init(F); return F; },
    step: function (ms) { var n = Math.round(ms / STEP); for (var i = 0; i < n; i++) F.update(); },
    tick: function () { F.update(); },
    draw: function () { draw(F); },
    pose: heroPose, foePose: foePose, topOf: topOf
  };
})();
