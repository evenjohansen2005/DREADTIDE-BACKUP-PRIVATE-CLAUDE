/* P2 BARS (parts lane, brief 063): THE KIT. A small LIVE fight (not a timeline clip) on the swarm deck, drawn with the dojo engine's sprites
   (../../dojo/engine.js, loaded, never edited) and the m1 cast (../../swarm/m1-enemies/m1_cast.js). Nothing outside this folder is touched.
   - one world of 256 x 144 art px shown at 5x (1280 x 720), the dojo's deck palette, the captain at x 92, enemies in slots on the right
   - starting numbers from brainstorm 31: hero 1,000 HP, basic 40-60 / 0.6 s, crit x2 at 15 %, card 250-600; fodder 60, regular 220, elite 900 + guard,
     boss 6,000 in 4 segments; enemy hits 8 / 25 / 60 / 40 (+ a 250 slam after a 1.5 s wind-up); FINISH at 25 %
   - every enemy and the captain carry the same bar data: { hp, max, trail, shield, guard, stun, finish, ... } so ANY bar painter (bars.js) fits ANY fight
   - deterministic: a seeded random and a fixed 60 Hz step, so seek(ms) gives the same frame every time (sheets, strips)
   window.P2K = { boot, start(item), step(ms), draw(), F (the live fight), txt(), rect(), ... } */
(function () {
  'use strict';
  var E = window.DJ, W = 256, H = 144, GY = 126, HX = 92, K = 5, COL = E.COL, R = Math.round, eo = E.eo, lerp = E.lerp, clamp = E.clamp, digits = E.digits;
  var STEP = 1000 / 60;
  var TIERS = {
    fodder: { hp: 60, dmg: 8, every: 1400, wind: 350, coins: 1 },
    regular: { hp: 220, dmg: 25, every: 1600, wind: 500, coins: 2 },
    elite: { hp: 900, guard: 300, dmg: 60, every: 2600, wind: 800, coins: 6 },
    boss: { hp: 6000, segs: 4, dmg: 40, every: 2000, wind: 500, big: 250, bigEvery: 9000, bigWind: 1500, coins: 40 }
  };
  var D, X, wc, BG = null, TOPS = {};

  /* ------------------------------------------------------------ drawing helpers (world px) */
  function rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(R(x), R(y), R(w), R(h)); }
  function frame(c, x, y, w, h, col) { rect(c, x - 1, y - 1, w + 2, 1, col); rect(c, x - 1, y + h, w + 2, 1, col); rect(c, x - 1, y, 1, h, col); rect(c, x + w, y, 1, h, col); }
  /* text on the DISPLAY canvas at world coords (size in world px; 6 world px = 30 px at 1280, 16 px at 844 x 390) */
  function txt(s, x, y, size, col, align, sh) {
    D.save(); D.font = R(size * K) + 'px "Jersey 25", monospace'; D.textAlign = align || 'center'; D.textBaseline = 'alphabetic';
    var px = R(x * K), py = R(y * K), o = Math.max(3, R(size * 0.5));
    D.fillStyle = sh || COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, o], [o, -o], [-o, o]].forEach(function (d) { D.fillText(s, px + d[0], py + d[1]); });
    D.fillStyle = sh || COL.ink; D.fillText(s, px, py + o + 2);
    D.fillStyle = col; D.fillText(s, px, py); D.restore();
  }
  function txtW(s, size) { D.save(); D.font = R(size * K) + 'px "Jersey 25", monospace'; var w = D.measureText(s).width / K; D.restore(); return w; }

  function deckBg() {
    if (BG) return BG;
    var p = E.PAL.deck, c = document.createElement('canvas'); c.width = W + 24; c.height = H + 24; var b = c.getContext('2d'), i, o = GY - 150 + 12, WW = W + 24;
    b.fillStyle = p.sky; b.fillRect(0, 0, WW, H + 24); b.fillStyle = p.sky2; b.fillRect(0, 60 + o, WW, 40); b.fillStyle = p.sky3; b.fillRect(0, 88 + o, WW, 22);
    // warm low sun behind the enemies (COMMON 27: warm backlight, dark foes, bright hero)
    b.fillStyle = '#5A3A5A'; b.fillRect(0, 92 + o, WW, 18); b.fillStyle = '#8A4A44'; b.fillRect(0, 102 + o, WW, 8);
    b.fillStyle = '#FFB03C'; E.disc(b, 214, 104 + o, 9, 1); b.fillStyle = '#FFE08A'; E.disc(b, 214, 104 + o, 6, 1);
    b.fillStyle = p.sea; b.fillRect(0, 110 + o, WW, 20); b.fillStyle = '#C98A3C'; for (i = 0; i < 9; i++) b.fillRect(196 + (i * 7) % 40, 114 + o + (i * 5) % 14, 4 + (i % 3) * 3, 1);
    b.fillStyle = p.seaL; for (i = 0; i < 26; i++) b.fillRect((i * 37) % 180, 114 + o + (i * 5) % 14, 6 + (i % 3) * 3, 1);
    b.fillStyle = p.rail; b.fillRect(0, 124 + o, WW, 6); b.fillStyle = p.post; for (i = 0; i < WW; i += 22) b.fillRect(i, 116 + o, 3, 10); b.fillStyle = p.railL; b.fillRect(0, 116 + o, WW, 2);
    b.fillStyle = p.under; b.fillRect(0, 130 + o, WW, 12);
    b.fillStyle = p.deck; b.fillRect(0, 142 + o, WW, 80); b.fillStyle = p.deckL; b.fillRect(0, 142 + o, WW, 2); b.fillStyle = p.deckD; for (i = 0; i < 8; i++) b.fillRect(0, 148 + o + i * 7, WW, 1); for (i = 0; i < 50; i++) b.fillRect((i * 53) % WW, 148 + o + (i % 8) * 7, 1, 7);
    b.fillStyle = p.star; for (i = 0; i < 18; i++) b.fillRect((i * 71 + 13) % WW, 6 + (i * 17) % 40, 1, 1);
    // a lantern pool of light on the deck where the fight is
    b.fillStyle = '#7A5230'; for (i = 0; i < 160; i++) b.fillRect(60 + i, 130 + o + 2 - (i % 2), 1, 1);
    BG = c; return c;
  }
  /* the top of a sprite (art px above the feet), measured once */
  function topOf(h) { if (TOPS[h.id] !== undefined) return TOPS[h.id]; var c = E.spr(h, 'idle', 0, h !== E.hero, '', '', 0), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, y, x; for (y = 0; y < 150; y++) { for (x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3]) break; if (x < 200) break; } TOPS[h.id] = 130 - y; return TOPS[h.id]; }

  /* ------------------------------------------------------------ the fight */
  var F = null;
  function Fight(item) {
    var o = item.fight || {};
    this.item = item; this.o = o; this.rng = E.rng(o.seed || 7); this.now = 0; this.wave = 0; this.coins = 0; this.waveT = 0; this.nextWaveT = 400;
    var hmax = o.heroMax || 1000;
    this.hero = { hp: o.heroStart !== undefined ? o.heroStart : hmax, max: hmax, trail: o.heroStart !== undefined ? o.heroStart : hmax, heal: 0, shield: 0, shieldMax: 300, lastHitT: -9e9, hurtT: -9e9, atkT: -9e9, castT: -9e9, atkCd: 0, card: 0, swUsed: false, swT: -9e9, kb: 0, healT: -9e9, gain: 0, gainT: -9e9, tier: 'hero' };
    this.foes = []; this.nums = []; this.parts = []; this.words = []; this.later = []; this.coinsFly = []; this.fx = []; this.shake = []; this.log = []; this.tint = null; this.cardN = 0; this.marks = [];
  }
  Fight.prototype.r = function (a, b) { return a + (b - a) * this.rng(); };
  Fight.prototype.ev = function (e, v) { this.log.push({ t: +(this.now / 1000).toFixed(2), e: e, v: v }); if (this.item.on) this.item.on(this, e, v); };
  Fight.prototype.spawn = function (spec, i, n) {
    var T = TIERS[spec.tier], h = spec.tier === 'boss' ? E.bossH(spec.id || 'brasswick') : E.foeH(spec.id), f = {};
    var max = spec.hp || T.hp;
    f = { spec: spec, h: h, tier: spec.tier, name: spec.name || '', hp: max, max: max, trail: max, guard: spec.guard !== undefined ? spec.guard : (T.guard || 0), guardMax: spec.guard !== undefined ? spec.guard : (T.guard || 0),
      shield: spec.shield || 0, shieldMax: spec.shield || 0, stun: 0, stunMax: spec.stunMax || 100, stagUntil: -1, finish: false, finishT: -1, segs: spec.segs || T.segs || 0,
      dmg: (spec.dmg || T.dmg) * (this.o.dmgMul || 1), every: spec.every || T.every, wind: spec.wind || T.wind, state: 'enter', t0: this.now + (spec.delay || 0) + i * 120, atk: this.r(0, 0.6) * (spec.every || T.every),
      x: W + 40, y: GY, tx: 0, lastHitT: -9e9, hitT: -9e9, kb: 0, dead: false, deadT: -1, top: topOf(h), wt: 0, st: 0, bigT: 0, bigAt: (T.bigEvery || 0) * 0.6, seg: spec.segs || T.segs || 0, segT: -9e9, breakT: -9e9, guardT: -9e9, regrowT: -1, uid: Math.floor(this.rng() * 1e6), born: this.now };
    this.foes.push(f); return f;
  };
  Fight.prototype.alive = function () { return this.foes.filter(function (f) { return !f.dead; }); };
  Fight.prototype.layout = function () {
    var a = this.alive().filter(function (f) { return f.tier !== 'boss'; }), n = a.length, boss = this.alive().filter(function (f) { return f.tier === 'boss'; })[0], x0 = boss ? 178 : 150;
    if (boss) boss.tx = 200;
    var gap = this.o.gap || Math.min(n > 3 ? 24 : 30, (236 - x0) / Math.max(1, n - 1));
    a.forEach(function (f, i) { f.tx = x0 + i * gap; f.y = n > 4 ? GY - ((i & 1) ? 6 : 0) : GY; });
  };
  Fight.prototype.nextWave = function () {
    this.wave++; var list = this.o.waves(this.wave, this), self = this;
    this.roster = list.map(function (s, i) { return self.spawn(s, i, list.length); });
    this.layout(); this.waveT = this.now; this.nextWaveT = -1; this.ev('wave', this.wave);
    if (this.item.onWave) this.item.onWave(this);
  };
  Fight.prototype.target = function () { var a = this.alive().filter(function (f) { return f.state !== 'enter'; }); a.sort(function (p, q) { return (p.tier === 'boss') - (q.tier === 'boss') || p.x - q.x; }); return a[0] || null; };
  Fight.prototype.num = function (x, y, v, s, col, shade, o) { o = o || {}; this.nums.push({ x: x, y: y, v: String(v), s: s, col: col, shade: shade, t0: this.now, life: o.life || (s >= 3 ? 900 : 650), vx: o.vx === undefined ? 6 : o.vx, plate: o.plate, word: o.word }); };
  Fight.prototype.word = function (text, x, y, size, col, life, o) { o = o || {}; this.words.push({ text: text, x: x, y: y, size: size, col: col, t0: this.now, life: life || 800, sh: o.sh, rise: o.rise === undefined ? 6 : o.rise, pop: o.pop !== false }); };
  Fight.prototype.burst = function (x, y, n, cols, spd, life, grav, size) { for (var i = 0; i < n; i++) { var a = this.r(-Math.PI, 0.2), v = this.r(spd * 0.4, spd); this.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: cols[i % cols.length], t0: this.now, life: life * this.r(0.6, 1), g: grav === undefined ? 400 : grav, s: size || 1, bounce: 0 }); } };
  Fight.prototype.shk = function (amp, dur) { this.shake.push({ t0: this.now, amp: amp, dur: dur || 160 }); };
  Fight.prototype.coin = function (x, y, n) { for (var i = 0; i < n; i++) this.coinsFly.push({ x: x + this.r(-6, 6), y: y + this.r(-8, 2), vx: this.r(-40, 60), vy: this.r(-120, -60), t0: this.now + i * 30, fly: 380 + this.r(0, 200) }); };

  /* damage to an enemy. kind: basic | crit | card | finish */
  Fight.prototype.hitFoe = function (f, amt, kind) {
    if (f.dead) return; var self = this, now = this.now, info = { kind: kind, amt: amt, x: f.x, y: f.y - f.top, toShield: 0, toGuard: 0, toHp: 0, stag: false };
    if (now < f.stagUntil) { amt = Math.round(amt * 2); info.stag = true; }
    var rest = amt;
    if (f.shield > 0) { var a = Math.min(f.shield, rest); f.shield -= a; rest -= a; info.toShield = a; f.shieldHitT = now; if (f.shield <= 0) { f.shield = 0; this.ev('shield_break', f.tier); info.shieldBroke = true; this.burst(f.x - 4, f.y - f.top - 6, 14, ['#9FE8FF', '#5FD4FF', '#FFFFFF'], 140, 600, 300, 1); this.word('SHIELD BROKEN', f.x - 4, f.y - f.top - 14, 7, '#9FE8FF', 900); } }
    if (rest > 0 && f.guard > 0) { var g = Math.min(f.guard, rest); f.guard -= g; info.toGuard = g; rest = Math.round(rest * 0.15); f.guardT = now; if (f.guard <= 0) { f.guard = 0; f.stagUntil = now + 3000; f.breakT = now; f.regrowT = now + 7000; this.ev('special', 'break'); this.word('BREAK!', f.x - 4, f.y - f.top - 14, 10, '#FF8A2C', 1000); this.burst(f.x - 4, f.y - f.top + 6, 18, ['#C8C8D8', '#8E9CBC', '#FFFFFF'], 160, 700, 420, 2); this.shk(3, 220); } }
    var before = f.hp; f.hp = Math.max(0, f.hp - rest); info.toHp = before - f.hp;
    f.trailFrom = before; f.lastHitT = now; f.hitT = now; f.kb = Math.min(6, f.kb + (kind === 'card' || kind === 'finish' ? 5 : 2));
    // stagger meter
    if (this.o.stun && f.stagUntil < now) { f.stun = Math.min(f.stunMax, f.stun + (kind === 'card' ? 26 : kind === 'crit' ? 9 : 4)); if (f.stun >= f.stunMax) { f.stagUntil = now + 3000; f.stun = f.stunMax; f.stunT = now; this.ev('special', 'stagger'); this.word('STAGGER!', f.x - 4, f.y - f.top - 18, 10, '#FFD23C', 1000); this.shk(3, 200); } }
    // boss segments
    if (f.segs) { var per = f.max / f.segs, seg = Math.ceil(f.hp / per - 1e-6); if (seg < f.seg && f.hp > 0) { f.seg = seg; f.segT = now; f.stagUntil = Math.max(f.stagUntil, now + 2000); f.segFinish = now + 2000; this.ev('special', 'segment'); if (this.item.onSeg) this.item.onSeg(this, f); } }
    // FINISH state
    if (!f.finish && f.hp > 0 && f.tier !== 'fodder' && f.tier !== 'boss' && f.hp <= f.max * 0.25) { f.finish = true; f.finishT = now; this.ev('special', 'finish_open'); if (this.item.onFinish) this.item.onFinish(this, f); }
    // numbers
    var nx = f.x - 6 + this.r(-4, 4), ny = f.tier === 'boss' ? f.y - f.top * 0.55 : f.y - f.top - 10;
    if (this.item.number) this.item.number(this, f, info, nx, ny);
    else if (info.toShield && !info.toHp && !info.toGuard) this.num(nx, ny, info.toShield, 2, '#C8F4FF', '#2A6FB0');
    else if (info.toGuard && info.toHp < 30 && kind !== 'card') this.num(nx, ny, amt, 1, '#C8C8D8', '#5A5068');
    else if (kind === 'finish') this.num(nx, ny - 6, amt, 3, '#FFF4D8', COL.gold);
    else if (kind === 'card') this.num(nx, ny - 4, amt, 3, '#C8F4FF', '#5FD4FF');
    else if (kind === 'crit') this.num(nx, ny - 2, amt, 2, '#FFF4D8', COL.red, { plate: 'crit' });
    else this.num(nx, ny, amt, 2, info.stag ? '#FFD0A0' : COL.pale, info.stag ? COL.orange : COL.gold);
    if (this.item.onDamage) this.item.onDamage(this, f, info);
    this.ev('hit', amt);
    if (f.hp <= 0) this.kill(f, kind);
  };
  Fight.prototype.kill = function (f, kind) {
    f.dead = true; f.deadT = this.now; f.dvx = this.r(70, 140) * (kind === 'finish' ? 1.6 : 1); f.dvy = this.r(-200, -140) * (kind === 'finish' ? 1.3 : 1); f.spin = this.r(6, 11);
    var T = TIERS[f.tier], n = T.coins * (kind === 'finish' ? 3 : 1); this.coin(f.x - 4, f.y - 20, Math.min(n, 18));
    this.burst(f.x - 4, f.y - f.top * 0.5, kind === 'finish' ? 22 : 8, kind === 'finish' ? [COL.gold, '#FFF4D8', COL.orange] : [COL.gold, COL.orange, COL.pale], kind === 'finish' ? 200 : 120, 500);
    if (kind === 'finish') { this.ev('special', 'finisher'); this.word('FINISH!', f.x - 4, Math.max(30, f.y - f.top - 30), 10, COL.gold, 1000); this.shk(4, 260); this.tint = { col: 'rgba(255,200,60,0.10)', t0: this.now, dur: 120 }; }
    this.layout(); this.ev('kill', f.tier);
  };
  /* damage to the captain */
  Fight.prototype.hitHero = function (amt, src) {
    var h = this.hero, now = this.now, info = { amt: amt, toShield: 0, toHp: 0 };
    if (h.shield > 0) { var a = Math.min(h.shield, amt); h.shield -= a; amt -= a; info.toShield = a; h.shieldHitT = now; if (h.shield <= 0) { this.burst(HX, GY - 30, 12, ['#9FE8FF', '#5FD4FF', '#FFFFFF'], 130, 500, 300, 1); } }
    var before = h.hp; h.hp = Math.max(1, h.hp - amt); info.toHp = before - h.hp;
    h.trailFrom = before; h.lastHitT = now; h.hurtT = now; h.kb = Math.min(5, h.kb + (amt > 100 ? 5 : 2));
    if (this.item.heroNumber) this.item.heroNumber(this, info);
    else { if (info.toShield) this.num(HX - 18, GY - 52, info.toShield, 2, '#C8F4FF', '#2A6FB0', { vx: -8 }); if (info.toHp) this.num(HX - 18 + this.r(-3, 3), GY - 46, info.toHp, amt >= 100 ? 3 : 2, '#FFB0A0', COL.red, { vx: -10 }); }
    this.shk(amt >= 200 ? 5 : amt >= 50 ? 2 : 1, amt >= 200 ? 320 : 140);
    if (amt >= 200) this.tint = { col: 'rgba(232,64,44,0.16)', t0: now, dur: 200 };
    this.ev('hurt', info.toHp);
    if (!h.swUsed && h.hp <= h.max * 0.15) { h.swUsed = true; h.swT = now; h.trailFrom = h.hp; h.gain = h.max * 0.6 - h.hp; h.gainT = now; this.ev('special', 'second_wind'); this.word('SECOND WIND', HX, GY - 66, 9, COL.gold, 1300); this.burst(HX, GY - 30, 20, [COL.gold, '#FFF4D8', COL.grnL], 150, 700, 150, 1); }
  };
  Fight.prototype.healHero = function (amt) { var h = this.hero, g = Math.min(amt, h.max - h.hp); if (g <= 0) return; h.gain = g; h.gainT = this.now; this.num(HX - 18, GY - 50, '+' + Math.round(g), 2, COL.grnL, COL.grn, { vx: -6 }); this.ev('heal', g); };

  Fight.prototype.update = function () {
    var self = this, now = (this.now += STEP), dt = STEP, h = this.hero, o = this.o;
    // scheduled things
    this.later = this.later.filter(function (l) { if (now >= l.t) { l.fn(); return false; } return true; });
    // heal gain animates in over 500 ms
    if (h.gain > 0) { var g = Math.min(h.gain, h.max * dt / 900 * 0.8 + 1); h.hp = Math.min(h.max, h.hp + g); h.gain -= g; if (h.hp >= h.max) h.gain = 0; h.trail = Math.max(h.trail, h.hp); }
    // trails (ghost damage): hold 450 ms after the last hit, then drain
    [h].concat(this.foes).forEach(function (e) { if (e.trail < e.hp) e.trail = e.hp; if (now - e.lastHitT > (o.trailHold || 450)) e.trail = Math.max(e.hp, e.trail - e.max * dt / 1000 * (o.trailRate || 0.7)); e.kb = Math.max(0, e.kb - dt * 0.03); });
    // waves
    var alive = this.alive();
    if (!alive.length && this.nextWaveT < 0) { this.nextWaveT = now + (o.waveGap || 900); this.ev('wave_clear', this.wave); if (this.wave > 0 && o.healWave !== 0) this.later.push({ t: now + 300, fn: function () { self.healHero(h.max * (o.healWave || 0.15)); } }); }
    if (this.nextWaveT >= 0 && now >= this.nextWaveT) { this.foes = this.foes.filter(function (f) { return !f.dead || now - f.deadT < 900; }); this.nextWave(); }
    if (o.reSecondWind && h.swUsed && now - h.swT > o.reSecondWind) h.swUsed = false;
    // enemies
    this.foes.forEach(function (f) {
      if (f.dead) return;
      if (f.state === 'enter') { var a = (now - f.t0) / 420; if (a < 0) { f.x = W + 40; return; } f.x = lerp(W + (f.tier === 'boss' ? 70 : 30), f.tx, eo(a)); if (a >= 1) { f.state = 'idle'; f.x = f.tx; } return; }
      if (Math.abs(f.x - f.tx) > 0.5 && f.state === 'idle') f.x += clamp(f.tx - f.x, -dt * 0.06, dt * 0.06);
      if (f.guardMax && f.guard <= 0 && f.regrowT > 0 && now > f.regrowT) { f.guard = Math.min(f.guardMax, f.guard + f.guardMax / 4); f.regrowT = f.guard < f.guardMax ? now + 500 : -1; f.guardT = now; }
      if (o.stun && f.stagUntil < now && f.stun > 0 && now - f.lastHitT > 1200) f.stun = Math.max(0, f.stun - dt * 0.012);
      if (o.stun && f.stunT && now > f.stagUntil && f.stun >= f.stunMax) f.stun = 0;
      if (now < f.stagUntil) { if (f.state !== 'idle') f.state = 'idle'; return; }
      var T = TIERS[f.tier];
      if (f.state === 'idle') {
        f.atk += dt; f.bigT += dt;
        if (T.big && f.bigT >= T.bigEvery) { f.state = 'big'; f.wt = now; f.bigT = 0; self.ev('tell', 'slam'); return; }
        var idx = self.alive().filter(function (q) { return q.tier !== 'boss' && q.state !== 'enter'; }).sort(function (p, q) { return p.x - q.x; }).indexOf(f);
        if (f.atk >= f.every && (f.tier === 'boss' || idx < (o.attackers || 3))) { f.state = 'wind'; f.wt = now; f.melee = f.tier === 'boss' || idx === 0; }
      } else if (f.state === 'wind') {
        if (now - f.wt >= f.wind) { f.state = 'strike'; f.st = now; f.atk = self.r(-200, 200);
          if (f.melee) self.later.push({ t: now + 70, fn: function () { if (!f.dead) self.hitHero(Math.round(f.dmg * self.r(0.85, 1.15)), f); } });
          else { self.fx.push({ type: 'shot', x0: f.x - 10, y0: f.y - f.top * 0.6, x1: HX + 6, y1: GY - 32, t0: now, dur: 220 }); self.later.push({ t: now + 220, fn: function () { self.hitHero(Math.round(f.dmg * self.r(0.85, 1.15)), f); } }); } }
      } else if (f.state === 'strike') { if (now - f.st > 260) f.state = 'idle'; }
      else if (f.state === 'big') {
        if (now - f.wt >= T.bigWind) { f.state = 'strike'; f.st = now; self.hitHero(Math.round(T.big * (o.dmgMul || 1)), f); self.burst(HX + 4, GY, 24, [COL.dust, COL.dustD, COL.pale], 160, 600, 500, 2); self.ev('special', 'slam'); }
      }
    });
    // the captain: basic attack every 0.6 s, a card every cardEvery ms
    var t = this.target();
    if (t && now - h.castT > 450) {
      h.atkCd -= dt;
      if (h.atkCd <= 0) { h.atkCd = o.atkEvery || 600; h.atkT = now; this.later.push({ t: now + 140, fn: function () {
        var tg = self.target(); if (!tg) return; var targets = [tg]; if (o.cleave) targets = self.alive().filter(function (q) { return q.state !== 'enter'; }).sort(function (p, q) { return p.x - q.x; }).slice(0, o.cleave);
        targets.forEach(function (q, i) { var crit = self.rng() < 0.15, d = Math.round(self.r(40, 60) * (o.heroDmg || 1)); if (crit) d *= 2; self.hitFoe(q, d, crit ? 'crit' : 'basic'); self.fx.push({ type: 'slash', x: q.x - 6, y: q.y - q.top * 0.55, t0: self.now, dur: 140, big: crit, flip: i & 1 }); });
      } }); }
    }
    h.card += dt;
    var ce = o.cardEvery || 4500;
    if (h.card >= ce && t && now - h.atkT > 250) {
      var fin = this.alive().filter(function (q) { return (q.finish || (q.segFinish && now < q.segFinish)) && q.state !== 'enter'; })[0];
      if (!o.cardWait || fin || h.card >= ce * 2.2) this.card(fin || t, !!fin);
    }
    // effects life
    this.parts = this.parts.filter(function (p) { var a = now - p.t0; if (a > p.life) return false; p.vy += p.g * dt / 1000; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; if (p.floor !== undefined && p.y > p.floor) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.6; } return true; });
    this.nums = this.nums.filter(function (n) { return now - n.t0 < n.life; });
    this.words = this.words.filter(function (w) { return now - w.t0 < w.life; });
    this.fx = this.fx.filter(function (x) { return now - x.t0 < x.dur; });
    this.shake = this.shake.filter(function (s) { return now - s.t0 < s.dur; });
    this.coinsFly = this.coinsFly.filter(function (c) { var a = now - c.t0; if (a < 0) return true; if (a < c.fly) { c.vy += 500 * dt / 1000; c.x += c.vx * dt / 1000; c.y = Math.min(GY - 1, c.y + c.vy * dt / 1000); return true; } if (a > c.fly + 420) { self.coins++; return false; } return true; });
    this.foes = this.foes.filter(function (f) { return !f.dead || now - f.deadT < 1200; });
    if (this.item.update) this.item.update(this);
  };
  Fight.prototype.card = function (tg, fin) {
    var self = this, h = this.hero, now = this.now, o = this.o; h.card = 0; h.castT = now; this.cardN++; var kindN = this.cardN % 2;
    this.ev('card', kindN ? 'cleave' : 'wave');
    if (o.cardShield && this.cardN % 2 === 1) { this.later.push({ t: now + 150, fn: function () { h.shield = h.shieldMax; h.shieldT = self.now; self.word('SHIELD', HX, GY - 68, 8, '#9FE8FF', 800); } }); }
    this.later.push({ t: now + 200, fn: function () {
      self.tint = { col: fin ? 'rgba(255,210,60,0.10)' : 'rgba(95,212,255,0.10)', t0: self.now, dur: 120 };
      if (fin && !tg.dead) {
        self.fx.push({ type: 'big', x: tg.x - 6, y: tg.y - tg.top * 0.55, t0: self.now, dur: 380, col: COL.gold });
        if (tg.tier === 'boss') { var bonus = Math.round(self.r(700, 900)); tg.segFinish = 0; self.hitFoe(tg, bonus, 'finish'); self.word('FINISH!', tg.x - 10, tg.y - tg.top * 0.7, 10, COL.gold, 1000); self.coin(tg.x - 10, tg.y - 40, 10); self.ev('special', 'finisher'); }
        else self.hitFoe(tg, Math.max(tg.hp, Math.round(self.r(250, 600))), 'finish');
        return;
      }
      if (kindN) { var tg2 = tg.dead ? self.target() : tg; if (!tg2) return; self.fx.push({ type: 'big', x: tg2.x - 6, y: tg2.y - tg2.top * 0.55, t0: self.now, dur: 360, col: COL.cyan }); self.hitFoe(tg2, Math.round(self.r(380, 600)), 'card'); }
      else { self.fx.push({ type: 'wave', t0: self.now, dur: 420 }); self.alive().filter(function (q) { return q.state !== 'enter'; }).forEach(function (q, i) { self.later.push({ t: self.now + 40 + i * 35, fn: function () { self.hitFoe(q, Math.round(self.r(250, 330)), 'card'); } }); }); }
    } });
  };

  /* ------------------------------------------------------------ drawing */
  function shakeOff(F) { var ox = 0, oy = 0; F.shake.forEach(function (s) { var a = F.now - s.t0, fall = 1 - a / s.dur, i = Math.floor(a / 33); ox += R(s.amp * fall * (i & 1 ? -1 : 1)); oy += R(s.amp * 0.5 * fall * ((i >> 1) & 1 ? 1 : -1)); }); return [ox, oy]; }
  function heroPose(F) {
    var h = F.hero, now = F.now, a;
    if (now - h.hurtT < 220) return { anim: 'hit', tick: (now - h.hurtT) < 110 ? 1 : 2, x: HX - h.kb };
    if ((a = now - h.castT) < 450) return { anim: 'cast', tick: Math.min(9, Math.floor(a / 45)), x: HX };
    if ((a = now - h.atkT) < 300) return { anim: 'attack', tick: Math.min(9, Math.floor(a / 30)), x: HX + R(8 * Math.sin(Math.PI * a / 300)) };
    return { anim: 'idle', tick: Math.floor(now / 100) % 8, x: HX };
  }
  function foePose(F, f) {
    var now = F.now, a, x = f.x + f.kb, y = f.y, anim = 'idle', tick = (Math.floor(now / 100) + (f.uid % 8)) % 8, rot = 0, mode = '';
    if (f.dead) { a = (now - f.deadT) / 1000; x += f.dvx * a; y += f.dvy * a + 700 * a * a; rot = f.spin * a; anim = f.tier === 'boss' ? 'stagger' : 'tumble'; tick = Math.floor(a * 20) & 3; if (f.tier === 'boss') { rot = 0; x = f.x + R(Math.sin(a * 60)); y = f.y + 60 * a * a; anim = 'defeated'; tick = Math.min(11, Math.floor(a * 12)); } return { anim: anim, tick: tick, x: x, y: y, rot: rot, mode: '' }; }
    if (f.state === 'enter') { anim = 'walkin'; tick = Math.floor(now / 50) & 3; }
    else if (now < f.stagUntil) { anim = f.tier === 'boss' || f.tier === 'elite' ? 'stagger' : 'hit'; tick = Math.floor(now / 140) % 4; if (anim === 'hit') tick = 2; x += (Math.floor(now / 60) & 1); }
    else if (f.state === 'wind' || f.state === 'big') { anim = 'windup'; a = now - f.wt; tick = Math.min(3, Math.floor(a / Math.max(60, (f.state === 'big' ? 1500 : f.wind) / 4))); x += 3; }
    else if (f.state === 'strike') { anim = 'attack'; a = now - f.st; tick = Math.min(8, 4 + Math.floor(a / 50)); if (f.melee) x -= R(Math.max(0, f.x - (HX + (f.tier === 'boss' ? 80 : 50))) * Math.sin(Math.PI * Math.min(1, a / 260))); }
    else if (f.finish && f.tier !== 'boss') { anim = 'stagger'; tick = Math.floor(now / 160) % 4; }
    if (now - f.hitT < 180 && f.state !== 'strike') { anim = 'hit'; tick = now - f.hitT < 90 ? 1 : 2; }
    return { anim: anim, tick: tick, x: x, y: y, rot: rot, mode: mode };
  }
  function drawFx(F, c) {
    var now = F.now;
    F.fx.forEach(function (f) {
      var a = (now - f.t0) / f.dur;
      if (f.type === 'slash') { c.fillStyle = f.big ? '#FFB0A0' : COL.cyanL; var r = f.big ? 13 : 9, n = 10; for (var i = 0; i < n; i++) { var u = i / n; if (u > a * 1.6) break; var an = lerp(-2.3, 0.7, u) * (f.flip ? -1 : 1); c.fillRect(R(f.x + Math.cos(an) * r), R(f.y + Math.sin(an) * r), f.big ? 2 : 1, f.big ? 2 : 1); } }
      if (f.type === 'big') { var rr = R(6 + 22 * eo(a)); c.fillStyle = f.col; E.ring(c, f.x, f.y, rr, 2, 1, a < 0.6 ? 1 : 0.5); c.fillStyle = COL.pale; E.pline(c, f.x - rr, f.y + rr * 0.6, f.x + rr, f.y - rr * 0.6, a < 0.4 ? 3 : 1); }
      if (f.type === 'wave') { var x = R(lerp(HX + 10, W + 10, eo(a))); c.fillStyle = '#9FE8FF'; for (var k = 0; k < 7; k++) c.fillRect(x - k * 3, GY - 50 + k * 7, 3, 5); c.fillStyle = COL.cyan; for (k = 0; k < 7; k++) c.fillRect(x - 6 - k * 3, GY - 48 + k * 7, 2, 4); }
      if (f.type === 'shot') { var sx = lerp(f.x0, f.x1, a), sy = lerp(f.y0, f.y1, a) - 14 * Math.sin(Math.PI * a); c.fillStyle = COL.ink; c.fillRect(R(sx) - 2, R(sy) - 2, 4, 4); c.fillStyle = '#FFB03C'; c.fillRect(R(sx) - 1, R(sy) - 1, 2, 2); }
    });
  }
  function drawNum(F, n, c) {
    var a = F.now - n.t0, s = n.s + (a < 50 ? 1 : 0), x = n.x + n.vx * a / 1000, y = n.y - 10 * eo(a / 150) + (a > 350 ? 0.00012 * (a - 350) * (a - 350) : 0);
    if (a > n.life - 150 && (Math.floor(a / 40) & 1)) return;
    if (n.plate === 'crit' || n.plate === 'gold') { var w = n.v.length * 4 * s + 4, hh = 5 * s + 4; c.fillStyle = COL.ink; c.fillRect(R(x - w / 2) - 1, R(y - s * 2.5) - 3, w + 2, hh + 2); c.fillStyle = n.plate === 'gold' ? COL.goldD : COL.redD; c.fillRect(R(x - w / 2), R(y - s * 2.5) - 2, w, hh); }
    digits(c, n.v, x, Math.max(3, y - s * 2.5), s, n.col, n.shade, true);
  }
  function draw(F) {
    var it = F.item, sh = shakeOff(F), X0 = X, now = F.now;
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(deckBg(), -12 + sh[0], -12 + sh[1]);
    X.setTransform(1, 0, 0, 1, sh[0], sh[1]);
    if (it.back) it.back(F, X);
    // boss slam ground mark
    F.foes.forEach(function (f) { if (!f.dead && f.state === 'big') { var a = (now - f.wt) / TIERS.boss.bigWind, w = R(20 + 34 * a); if ((Math.floor(now / 90) & 1) || a > 0.7) { rect(X, HX - w / 2, GY - 1, w, 3, a > 0.75 ? '#FF5A3C' : COL.redD); rect(X, HX - w / 2 + 2, GY, w - 4, 1, COL.red); } } });
    // shadows
    var sh2 = function (x, y, w) { rect(X, x - w / 2, y - 1, w, 2, 'rgba(20,12,28,0.45)'); };
    var hp = heroPose(F); if (!it.noShadow) sh2(hp.x, GY, 22);
    var list = F.foes.slice().sort(function (p, q) { return p.y - q.y || q.x - p.x; });
    list.forEach(function (f) { if (!f.dead && !it.noShadow) sh2(f.x - 4, f.y, f.tier === 'boss' ? 50 : 22); });
    list.forEach(function (f) { var p = foePose(F, f); if (p.y > H + 60) return; E.fig(X, f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: true, rot: p.rot, mode: p.mode }); });
    E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: GY, trail: E.TRAIL, mode: '' });
    if (it.mid) it.mid(F, X, hp);
    drawFx(F, X);
    // tells: a red "!" over an enemy in wind-up
    F.foes.forEach(function (f) { if (f.dead || (f.state !== 'wind' && f.state !== 'big') || it.noTell) return; var a = now - f.wt, y = f.y - f.top - (it.tellY || 20); if (Math.floor(a / 80) & 1 && a > 200) return; digits(X, '!', f.x - 6, y, 2, '#FF8070', COL.red, true); });
    // bars
    if (it.foeBar) list.forEach(function (f) { if (!f.dead || now - f.deadT < 150) it.foeBar(F, X, f, R(f.x + f.kb - 5), R(f.y - f.top - 4)); });
    if (it.heroBar) it.heroBar(F, X, hp);
    F.parts.forEach(function (p) { X.fillStyle = p.col; X.fillRect(R(p.x), R(p.y), p.s, p.s); });
    F.coinsFly.forEach(function (c) { var a = now - c.t0; if (a < 0) return; var x = c.x, y = c.y; if (a > c.fly) { var u = eo((a - c.fly) / 420); x = lerp(c.x, W - 12, u); y = lerp(c.y, 8, u); } rect(X, x - 1, y - 1, 3, 3, COL.goldD); rect(X, x - 1, y - 1, 2, 2, COL.gold); });
    F.nums.forEach(function (n) { drawNum(F, n, X); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (F.tint && now - F.tint.t0 < F.tint.dur) { X.fillStyle = F.tint.col; X.fillRect(0, 0, W, H); }
    if (it.over) it.over(F, X);
    // coin counter (top right) + wave plate (top centre)
    rect(X, W - 46, 3, 43, 11, 'rgba(10,8,24,0.7)'); rect(X, W - 13, 5, 7, 7, COL.goldD); rect(X, W - 13, 5, 6, 6, COL.gold);
    D.imageSmoothingEnabled = false; D.setTransform(1, 0, 0, 1, 0, 0); D.drawImage(wc, 0, 0, W * K, H * K);
    txt(String(F.coins), W - 16, 13, 9, COL.gold, 'right');
    if (!it.noPlate) txt('WAVE ' + F.wave + (it.plateExtra ? it.plateExtra(F) : ''), W / 2, 12, it.plateSize || 9, '#FFF4D8');
    if (it.hud) it.hud(F, D);
    F.words.forEach(function (w) { var a = now - w.t0, s = w.size * (w.pop && a < 90 ? 1.25 : 1); if (a > w.life - 160 && (Math.floor(a / 50) & 1)) return; txt(w.text, w.x, w.y - w.rise * eo(a / 300), s, w.col, 'center', w.sh); });
  }

  var P2K = window.P2K = {
    W: W, H: H, GY: GY, HX: HX, K: K, TIERS: TIERS, STEP: STEP, rect: rect, frame: frame, txt: txt, txtW: txtW, Fight: Fight,
    get F() { return F; }, get X() { return X; }, get D() { return D; },
    boot: function (cv) { D = cv.getContext('2d'); D.imageSmoothingEnabled = false; wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false; },
    start: function (item) { F = new Fight(item); if (item.init) item.init(F); return F; },
    step: function (ms) { var n = Math.round(ms / STEP); for (var i = 0; i < n; i++) F.update(); },
    tick: function () { F.update(); },
    draw: function () { draw(F); },
    pose: heroPose, topOf: topOf
  };
})();
