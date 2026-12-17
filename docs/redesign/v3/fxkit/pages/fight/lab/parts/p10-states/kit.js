/* P10 STATES (parts lane, brief 063): THE KIT. A small LIVE fight on the swarm deck (dojo sprites from ../../dojo/engine.js and the m1 cast,
   loaded, never edited). The fight loop is adapted from the p4-defence kit (itself from p2-bars), COPIED here and renamed P10K; nothing outside
   this folder is touched.
   NEW HERE: a STATE ENGINE that works on enemies AND on the captain.
     F.addState(e, id, o)      o = { ms, n (stacks), dmg, src, loud }   -> e.sts[id] = { n, until, dmg, ... }; the WORD pops, the icon joins the row under the bar
     F.hitFoe(f, amt, kind, o) o = { elem: 'fire'|'water'|'ice'|'shock'|'heavy'|'cut'|'oil'|'poison', apply: stateId, applyO, chained }
     REACTIONS (two states, or a state + an element) live in ONE table, REACT['<have>+<incoming>'] (incoming = 'apply:<state>' or 'hit:<elem>'):
       soak+hit:shock = CHAIN (x2 and jumps to every soaked foe)   oil+apply:burn = BLAZE (150 + double burn, spreads to oiled neighbours)
       freeze+hit:heavy = SHATTER (x3, ends the ice)               soak+apply:burn = STEAM (90, foe BLINDED: its next blows MISS)
       freeze+apply:burn = MELT (120, leaves him SOAKED)          soak+apply:freeze = DEEP FREEZE (ice lasts x1.8)
       poison+apply:burn = FLARE (gas ignites: stacks x20 to everything within 30 px)
     On kill: CURSE jumps to the nearest foe, MARK pays a bounty, and (item knob) BURN spreads.
   Every state has: a WORD (on first apply), a LOOK on the body (tint + an object: flames, drips, ice block, stars, reticle, skull, tar, bubbles),
   an ICON in the row under the HP bar (stack number + a draining line for the time left), and TICK NUMBERS in its colour
   (each tick, or one number that counts up per foe: item knob tickMode 'sum').
   Numbers (brainstorm 31): hero 1,000 HP, basic 40-60 / 0.6 s, crit x2 15 %, card 250-600; fodder 60 / regular 220 / elite 900 / boss 6,000;
   enemy hits 8 / 25 / 60 / 40 + slam 250, x DMG_MUL 1.3.
   window.P10K = { boot, start(item), tick(), step(ms), draw(), F, ST, REACT, txt, rect, hbar, ... } */
(function () {
  'use strict';
  var E = window.DJ, W = 256, H = 144, GY = 126, HX = 96, K = 5, COL = E.COL, R = Math.round, eo = E.eo, lerp = E.lerp, clamp = E.clamp, digits = E.digits;
  var STEP = 1000 / 60, DMG_MUL = 1.3;
  var TIERS = {
    fodder: { hp: 60, dmg: 8, every: 1400, wind: 400, coins: 1 },
    regular: { hp: 220, dmg: 25, every: 1600, wind: 550, coins: 2 },
    elite: { hp: 900, dmg: 60, every: 2400, wind: 800, coins: 6 },
    boss: { hp: 6000, segs: 4, dmg: 40, every: 2000, wind: 600, big: 250, bigEvery: 8000, bigWind: 1500, coins: 40 }
  };
  /* ------------------------------------------------------------ THE STATES (knobs) */
  var ST = {
    burn:   { word: 'BURNING', col: '#FF8A2C', sh: '#7A1622', ms: 4000, tick: 500, dmg: 12, tint: 'tint:#FF8A2C:0.35', flick: true },
    soak:   { word: 'SOAKED', col: '#5FD4FF', sh: '#1B4E8A', ms: 6000, tint: 'tint:#2FA4C8:0.35' },
    freeze: { word: 'FROZEN', col: '#C8F4FF', sh: '#2A6FB0', ms: 2600, tint: 'tint:#9FE8FF:0.55', hold: true },
    bleed:  { word: 'BLEEDING', col: '#FF5A4A', sh: '#7A1622', ms: 5000, tick: 500, dmg: 6, max: 5, perStack: true },
    weak:   { word: 'WEAK', col: '#C8C8D8', sh: '#3A3448', ms: 6000, tint: 'tint:#5A5068:0.45', dealt: 0.5 },
    stun:   { word: 'STUNNED', col: '#FFD23C', sh: '#C98A1C', ms: 1500, hold: true },
    mark:   { word: 'MARKED', col: '#FFD23C', sh: '#C98A1C', ms: 12000, taken: 1.5 },
    curse:  { word: 'CURSED', col: '#C9A0FF', sh: '#3A1E6C', ms: 12000, tint: 'tint:#7A3FD0:0.4', taken: 1.25 },
    slow:   { word: 'SLOWED', col: '#D8B070', sh: '#4A2E1A', ms: 5000, tint: 'tint:#3A2A1A:0.4', speed: 0.5 },
    oil:    { word: 'OILED', col: '#B8A8D8', sh: '#140C1C', ms: 9000, tint: 'tint:#1A1420:0.55' },
    poison: { word: 'POISON', col: '#B8F07C', sh: '#1E6A3A', ms: 6000, tick: 500, dmg: 3, max: 10, perStack: true, tint: 'tint:#3FBF5F:0.3' },
    blind:  { word: 'BLINDED', col: '#FFF4D8', sh: '#5A5068', ms: 3200 },
    fury:   { word: 'FURY', col: '#FF5A3C', sh: '#7A1622', ms: 5000, buff: true, tint: 'tint:#FF3A2C:0.3' },
    ward:   { word: 'WARDED', col: '#FFF4D8', sh: '#C98A1C', ms: 4000, buff: true }
  };
  var ORDER = ['freeze', 'oil', 'curse', 'weak', 'poison', 'soak', 'slow', 'fury', 'burn'];   // whose tint wins on the body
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

  /* ------------------------------------------------------------ REACTIONS: fn(F, e, o) returns true if it CONSUMED the incoming state/hit */
  function rxShow(F, e, name, col, sh, big) {
    var x = e === F.hero ? F.heroX() : e.x - 4, top = e === F.hero ? topOf(E.hero) : e.top, y = Math.max(30, (e.y || GY) - top - 30);
    F.word(name, x, y, big ? 12 : 10, col, 1100, { sh: sh, react: true });
    F.burst(x, (e.y || GY) - top * 0.5, 18, [col, COL.pale, sh], 150, 600, 200, 2);
    F.tint = { col: col, a: 0.16, t0: F.now, dur: 220 }; F.shk(big ? 4 : 3, 260); F.freezeUntil = F.now + (big ? 110 : 80);
    F.reacts[name] = (F.reacts[name] || 0) + 1; F.lastReact = { name: name, t: F.now }; F.ev('special', name); F.ev('react', name);
    if (F.item.onReact) F.item.onReact(F, e, name);
  }
  var REACT = {
    'soak+hit:shock': function (F, f, o) {
      if (o.chained) { o.mul = (o.mul || 1) * 2; return false; }
      o.mul = (o.mul || 1) * 2; o.react = 'CHAIN'; var self = F, list = F.alive().filter(function (q) { return q !== f && q.sts && q.sts.soak && q.state !== 'enter'; }), prev = f, n = 1;
      list.sort(function (a, b) { return Math.abs(a.x - f.x) - Math.abs(b.x - f.x); });
      list.forEach(function (q, i) { var from = prev; n++; F.after(90 * (i + 1), function () { if (q.dead) return; self.fx.push({ type: 'zap', x0: from.x - 4, y0: from.y - from.top * 0.55, x1: q.x - 4, y1: q.y - q.top * 0.55, t0: self.now, dur: 260 }); self.hitFoe(q, o.base || 120, 'react', { elem: 'shock', chained: true, col: '#FFF4A0', sh: '#C98A1C' }); }); prev = q; });
      rxShow(F, f, list.length ? 'CHAIN x' + (list.length + 1) : 'CHAIN', '#FFF4A0', '#C98A1C', list.length >= 2);
      return false;
    },
    'freeze+hit:heavy': function (F, f, o) {
      o.mul = (o.mul || 1) * 3; o.react = 'SHATTER'; delete f.sts.freeze; f.hold = null;
      F.shards(f); rxShow(F, f, 'SHATTER', '#C8F4FF', '#2A6FB0', true); return false;
    },
    'oil+apply:burn': function (F, f, o) {
      delete f.sts.oil; var self = F;
      F.fx.push({ type: 'pillar', x: f.x - 4, t0: F.now, dur: 520, col: '#FF8A2C' });
      rxShow(F, f, 'BLAZE', '#FFB03C', '#7A1622', true);
      F.hitFoe(f, 150, 'react', { col: '#FFE08A', sh: '#E8402C', s: 3 });
      if (!f.dead) F.addState(f, 'burn', { raw: true, dmg: 24, ms: 5000, silent: true });
      F.alive().forEach(function (q) { if (q !== f && Math.abs(q.x - f.x) < 30 && q.sts && q.sts.oil) self.after(220, function () { if (!q.dead) { self.fx.push({ type: 'hop', x0: f.x - 4, x1: q.x - 4, y: GY - 20, t0: self.now, dur: 200, col: '#FF8A2C' }); self.addState(q, 'burn', { src: 'spread' }); } }); });
      return true;
    },
    'soak+apply:burn': function (F, f, o) {
      delete f.sts.soak; F.puffs(f, 10, '#FFF4D8'); rxShow(F, f, 'STEAM', '#FFF4D8', '#5A5068');
      F.hitFoe(f, 90, 'react', { col: '#FFF4D8', sh: '#857A92' }); if (!f.dead) F.addState(f, 'blind', { raw: true, silent: true });
      return true;
    },
    'freeze+apply:burn': function (F, f, o) {
      delete f.sts.freeze; f.hold = null; F.puffs(f, 6, '#C8F4FF'); rxShow(F, f, 'MELT', '#9FE8FF', '#1B4E8A');
      F.hitFoe(f, 120, 'react', { col: '#C8F4FF', sh: '#2FA4C8' }); if (!f.dead) F.addState(f, 'soak', { raw: true, silent: true });
      return true;
    },
    'soak+apply:freeze': function (F, f, o) { delete f.sts.soak; o.ms = (o.ms || ST.freeze.ms) * 1.8; o.word = 'DEEP FREEZE'; F.reacts['DEEP FREEZE'] = (F.reacts['DEEP FREEZE'] || 0) + 1; F.lastReact = { name: 'DEEP FREEZE', t: F.now }; F.ev('special', 'DEEP FREEZE'); F.ev('react', 'DEEP FREEZE'); F.tint = { col: '#9FE8FF', a: 0.16, t0: F.now, dur: 200 }; F.freezeUntil = F.now + 70; return false; },
    'poison+apply:burn': function (F, f, o) {
      var n = f.sts.poison.n, self = F; delete f.sts.poison; F.fx.push({ type: 'boom', x: f.x - 4, y: f.y - f.top * 0.5, t0: F.now, dur: 420, col: '#B8F07C', col2: '#FFB03C', r: 30 });
      rxShow(F, f, 'FLARE', '#D8FF7C', '#1E6A3A', n >= 6);
      F.alive().forEach(function (q, i) { if (Math.abs(q.x - f.x) <= 30) self.after(40 + i * 30, function () { self.hitFoe(q, n * 20, 'react', { col: '#E8FFB0', sh: '#3FBF5F', s: 3 }); }); });
      return true;
    }
  };

  /* on the CAPTAIN the same pairs read as protection, never as extra damage */
  var HREACT = {
    'soak+apply:burn': function (F, h) { F.puffs(h, 8, '#FFF4D8'); F.word('FIZZ', F.heroX(), GY - topOf(E.hero) - 20, 8, '#FFF4D8', 700, { sh: '#5A5068' }); F.reacts.FIZZ = (F.reacts.FIZZ || 0) + 1; F.lastReact = { name: 'FIZZ', t: F.now }; F.ev('special', 'FIZZ'); return true; },
    'burn+apply:soak': function (F, h) { delete h.sts.burn; F.puffs(h, 8, '#FFF4D8'); F.word('PUT OUT', F.heroX(), GY - topOf(E.hero) - 26, 8, '#9FE8FF', 800, { sh: '#1B4E8A' }); F.reacts['PUT OUT'] = (F.reacts['PUT OUT'] || 0) + 1; F.lastReact = { name: 'PUT OUT', t: F.now }; F.ev('special', 'PUT OUT'); return false; }
  };
  /* ------------------------------------------------------------ the fight */
  var F = null;
  function Fight(item) {
    var o = item.fight || {};
    this.item = item; this.o = o; this.rng = E.rng(o.seed || 7); this.now = 0; this.wave = 0; this.coins = 0; this.waveT = 0; this.nextWaveT = 400;
    var hmax = o.heroMax || 1000, h0 = o.heroStart !== undefined ? o.heroStart : hmax;
    this.hero = { hp: h0, max: hmax, trail: h0, heal: 0, shield: 0, lastHitT: -9e9, hurtT: -9e9, atkT: -9e9, castT: -9e9, atkCd: 0, card: o.cardStart || 0, act: null, tier: 'hero', sts: {}, gain: 0, y: GY, x: HX, top: 0 };
    this.taken = 0; this.reacts = {}; this.lastReact = null; this.lastWord = null; this.kills = 0; this.tickDmg = 0;
    this.foes = []; this.nums = []; this.parts = []; this.words = []; this.later = []; this.coinsFly = []; this.fx = []; this.shake = []; this.log = []; this.tint = null; this.cardN = 0; this.mem = {}; this.shoutT = -9e9;
  }
  Fight.prototype.r = function (a, b) { return a + (b - a) * this.rng(); };
  Fight.prototype.ev = function (e, v) { this.log.push({ t: +(this.now / 1000).toFixed(2), e: e, v: v }); if (this.item.on) this.item.on(this, e, v); };
  Fight.prototype.after = function (ms, fn) { this.later.push({ t: this.now + ms, fn: fn }); };
  Fight.prototype.spawn = function (spec, i) {
    var T = TIERS[spec.tier], h = spec.tier === 'boss' ? E.bossH(spec.id || 'brasswick') : E.foeH(spec.id), max = spec.hp || T.hp;
    var f = { spec: spec, h: h, tier: spec.tier, name: spec.name || '', hp: max, max: max, trail: max, shield: 0, segs: spec.segs || T.segs || 0, ranged: !!spec.ranged,
      dmg: (spec.dmg || T.dmg) * (this.o.dmgMul || DMG_MUL), every: spec.every || T.every, wind: spec.wind || T.wind, state: 'enter', t0: this.now + (spec.delay || 0) + i * 120, atk: this.r(0.2, 0.7) * (spec.every || T.every),
      x: W + 40, y: GY, tx: 0, lastHitT: -9e9, hitT: -9e9, kb: 0, dead: false, deadT: -1, top: topOf(h), wt: 0, st: 0, bigT: 0, uid: Math.floor(this.rng() * 1e6), sts: {}, gauge: {} };
    this.foes.push(f); if (spec.sts) for (var k in spec.sts) this.addState(f, k, Object.assign({ silent: true }, spec.sts[k])); return f;
  };
  Fight.prototype.alive = function () { return this.foes.filter(function (f) { return !f.dead; }); };
  Fight.prototype.layout = function () {
    var a = this.alive().filter(function (f) { return f.tier !== 'boss'; }), n = a.length, boss = this.alive().filter(function (f) { return f.tier === 'boss'; })[0], x0 = boss ? 182 : 140;
    if (boss) boss.tx = 204;
    var gap = this.o.gap || Math.min(n > 4 ? 19 : 26, (240 - x0) / Math.max(1, n - 1));
    a.forEach(function (f, i) { f.tx = x0 + i * gap; f.y = n > 4 ? GY - ((i & 1) ? 5 : 0) : GY; });
  };
  Fight.prototype.nextWave = function () {
    this.wave++; var list = this.o.waves(this.wave, this), self = this;
    list.map(function (s, i) { return self.spawn(s, i); });
    this.layout(); this.waveT = this.now; this.nextWaveT = -1; this.ev('wave', this.wave);
    if (this.item.onWave) this.item.onWave(this);
  };
  Fight.prototype.target = function () { var a = this.alive().filter(function (f) { return f.state !== 'enter'; }); if (this.item.pick) { var p = this.item.pick(this, a); if (p) return p; } a.sort(function (p, q) { return (p.tier === 'boss') - (q.tier === 'boss') || p.x - q.x; }); return a[0] || null; };
  /* a number. o.key: numbers with the same key ADD UP into one counting number (tickMode 'sum') */
  Fight.prototype.num = function (x, y, v, s, col, shade, o) {
    o = o || {};
    if (o.key) { var old = this.nums.filter(function (n) { return n.key === o.key && this.now - n.t0 < n.life - 120; }, this)[0]; if (old) { old.val += v; old.v = (o.pre || '') + fmt(old.val); old.t0 = Math.max(old.t0, this.now - 200); old.bump = this.now; old.life = Math.max(old.life, this.now - old.t0 + 700); return old; } }
    var n = { x: x, y: y, val: typeof v === 'number' ? v : 0, v: (o.pre || '') + (typeof v === 'number' ? fmt(v) : String(v)), s: s, col: col, shade: shade, t0: this.now, life: o.life || (s >= 3 ? 900 : 650), vx: o.vx === undefined ? 6 : o.vx, plate: o.plate, strike: o.strike, key: o.key, still: o.still, bump: -9e9 };
    this.nums.push(n); return n;
  };
  Fight.prototype.word = function (text, x, y, size, col, life, o) {
    o = o || {}; var now = this.now, same = this.words.filter(function (w) { return w.text === text && Math.abs(w.x - x) < 6 && now - w.t0 < 400; })[0]; if (same) { same.t0 = now - 60; return same; }
    var stack = this.words.filter(function (w) { return Math.abs(w.x - x) < 22 && now - w.t0 < 450; }).length;
    var wy = y - stack * (size + 1); if (wy < 38) wy = 38 + (38 - wy) * 0.6;
    var w = { text: text, x: clamp(x, 18, W - 18), y: wy, size: size, col: col, t0: now, life: life || 800, sh: o.sh, rise: o.rise === undefined ? 6 : o.rise, pop: o.pop !== false, react: o.react };
    this.words.push(w); this.lastWord = { text: text, t: now }; return w;
  };
  Fight.prototype.burst = function (x, y, n, cols, spd, life, grav, size, a0, a1) { for (var i = 0; i < n; i++) { var a = this.r(a0 === undefined ? -Math.PI : a0, a1 === undefined ? 0.2 : a1), v = this.r(spd * 0.4, spd); this.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: cols[i % cols.length], t0: this.now, life: life * this.r(0.6, 1), g: grav === undefined ? 400 : grav, s: size || 1 }); } };
  Fight.prototype.puffs = function (e, n, col) { var x = e === this.hero ? this.heroX() : e.x - 4, top = e === this.hero ? topOf(E.hero) : e.top; for (var i = 0; i < n; i++) this.parts.push({ x: x + this.r(-8, 8), y: (e.y || GY) - this.r(4, top), vx: this.r(-14, 14), vy: this.r(-30, -12), col: col, t0: this.now + i * 20, life: this.r(500, 800), g: -10, s: 3, puff: true }); };
  Fight.prototype.shards = function (f) { this.burst(f.x - 4, f.y - f.top * 0.5, 22, ['#C8F4FF', '#FFFFFF', '#5FD4FF', '#9FE8FF'], 170, 700, 520, 2); this.fx.push({ type: 'ring', x: f.x - 4, y: f.y - f.top * 0.5, t0: this.now, dur: 300, col: '#C8F4FF', r: 22 }); };
  Fight.prototype.shk = function (amp, dur) { this.shake.push({ t0: this.now, amp: amp, dur: dur || 160 }); };
  Fight.prototype.coin = function (x, y, n) { for (var i = 0; i < n; i++) this.coinsFly.push({ x: x + this.r(-6, 6), y: y + this.r(-8, 2), vx: this.r(-40, 60), vy: this.r(-120, -60), t0: this.now + i * 30, fly: 380 + this.r(0, 200) }); };
  Fight.prototype.heroX = function () { return HX + (this.hero.act && this.now < this.hero.act.until ? this.hero.act.dx || 0 : 0); };
  Fight.prototype.act = function (o) { o.t0 = this.now; o.until = this.now + (o.ms || 300); this.hero.act = o; };
  Fight.prototype.shout = function (name, col) { this.shoutName = name; this.shoutCol = col || COL.gold; this.shoutT = this.now; this.ev('card', name); };
  Fight.prototype.thread = function (x0, y0, to, n, cols, life) { for (var i = 0; i < n; i++) this.parts.push({ x: x0, y: y0, x0: x0 + this.r(-3, 3), y0: y0 + this.r(-4, 4), to: to, vx: 0, vy: 0, g: 0, col: cols[i % cols.length], t0: this.now + i * 25, life: life || 420, s: 1, ph: this.r(0, 6) }); };

  /* ------------------------------------------------------------ STATE ENGINE */
  Fight.prototype.has = function (e, id) { return !!(e && e.sts && e.sts[id]); };
  Fight.prototype.stacks = function (e, id) { return e && e.sts && e.sts[id] ? e.sts[id].n : 0; };
  Fight.prototype.react = function (e, key, o) {
    var off = this.item.reacts, consumed = false, ks = Object.keys(e.sts || {});
    if (e === this.hero) { for (var j = 0; j < ks.length; j++) { var hf = HREACT[ks[j] + '+' + key]; if (hf && hf(this, e, o)) consumed = true; } return consumed; }
    for (var i = 0; i < ks.length; i++) { var fn = REACT[ks[i] + '+' + key]; if (!fn || !e.sts[ks[i]]) continue; if (off && off.indexOf(ks[i] + '+' + key) < 0) continue; if (fn(this, e, o)) consumed = true; if (e.dead) return true; }
    return consumed;
  };
  Fight.prototype.addState = function (e, id, o) {
    o = Object.assign({}, o || {}); var Dd = ST[id], now = this.now, isH = e === this.hero; if (!e || e.dead || !Dd) return null;
    e.sts = e.sts || {};
    if (!o.raw && this.react(e, 'apply:' + id, o)) return null;
    if (e.dead) return null;
    var res = isH ? 1 : e.tier === 'boss' ? (this.o.bossRes || 0.45) : e.tier === 'elite' ? 0.75 : 1, ms = (o.ms || Dd.ms) * (Dd.hold ? res : 1);
    if (e.tier === 'boss' && Dd.hold && this.item.bossGauge) { /* the boss does not freeze/stun at once: a gauge fills */ var g = e.gauge[id] = (e.gauge[id] || 0) + (o.gauge || 34); e.gaugeT = now; if (g < 100) { this.word(id === 'freeze' ? 'CHILL ' + Math.min(99, R(g)) + '%' : 'DAZE ' + Math.min(99, R(g)) + '%', e.x - 4, e.y - e.top * 0.6 - 10, 6, Dd.col, 600, { sh: Dd.sh }); this.ev('gauge', R(g)); return null; } e.gauge[id] = 0; ms = (o.ms || Dd.ms) * 0.85; o.word = 'FROZEN SOLID'; o.loud = true; }
    var s = e.sts[id], fresh = !s;
    if (!s) s = e.sts[id] = { id: id, t0: now, n: 0, next: now + (Dd.tick || 0), src: o.src };
    s.until = Math.max(s.until || 0, now + ms); s.ms = Math.max(s.ms || 0, ms); s.n = Math.min(Dd.max || 1, s.n + (o.n || 1)); if (o.dmg) s.dmg = Math.max(s.dmg || 0, o.dmg); s.lastAdd = now;
    if (fresh) s.ms = ms; else s.ms = s.until - now;
    if (Dd.hold) { if (!isH) { if (e.state === 'wind' || e.state === 'big') { e.state = 'idle'; e.atk = 0; this.word('INTERRUPTED', e.x - 4, e.y - e.top - 34, 7, '#FFF4D8', 900, { sh: COL.red }); this.ev('special', 'interrupt'); } e.hold = e.hold || null; } }
    var x = isH ? this.heroX() : e.x - 4, top = isH ? topOf(E.hero) : e.top, wy = Math.max(26, (e.y || GY) - top - 18);
    if (!o.silent) { if (fresh || o.loud) this.word(o.word || Dd.word, x, wy, o.word ? 9 : 7, Dd.col, 800, { sh: Dd.sh }); else if (Dd.max && s.n > 1) this.word('x' + s.n, x + 10, wy + 4, 7, Dd.col, 420, { sh: Dd.sh, rise: 3 }); }
    if (fresh) this.ev('state', id);
    if (this.item.onState) this.item.onState(this, e, id, s, fresh);
    return s;
  };
  Fight.prototype.clearState = function (e, id, word) { if (!e.sts || !e.sts[id]) return; delete e.sts[id]; if (id === 'freeze') e.hold = null; if (word) this.word(word, e === this.hero ? this.heroX() : e.x - 4, (e.y || GY) - (e === this.hero ? topOf(E.hero) : e.top) - 18, 7, ST[id].col, 700, { sh: ST[id].sh }); };
  Fight.prototype.held = function (e) { return this.has(e, 'freeze') || this.has(e, 'stun'); };
  Fight.prototype.takenMul = function (e) { var m = 1; for (var k in e.sts) if (ST[k] && ST[k].taken) m *= ST[k].taken; return m; };
  Fight.prototype.tickStates = function (e) {
    var now = this.now, isH = e === this.hero, self = this;
    Object.keys(e.sts).forEach(function (k) {
      var s = e.sts[k], Dd = ST[k]; if (!s || e.dead) return;
      if (Dd.tick && now >= s.next) {
        s.next += Dd.tick; var d = R((s.dmg || Dd.dmg) * (Dd.perStack ? s.n : 1) * (self.o.tickMul || 1));
        if (isH) self.hitHero(d, null, 'state', { col: Dd.col, sh: Dd.sh, st: k });
        else { self.tickDmg += d; self.hitFoe(e, d, 'tick', { st: k, col: Dd.col, sh: Dd.sh }); if (e.dead) return; }
      }
      if (now >= s.until) { delete e.sts[k]; if (k === 'freeze') { e.hold = null; if (!isH) self.burst(e.x - 4, e.y - e.top * 0.5, 8, ['#C8F4FF', '#FFFFFF'], 80, 400, 400, 1); } if (self.item.onExpire) self.item.onExpire(self, e, k); }
    });
  };

  /* damage to an enemy. kind: basic | crit | card | tick | react */
  Fight.prototype.hitFoe = function (f, amt, kind, o) {
    if (f.dead) return 0; o = Object.assign({}, o || {}); var now = this.now, mul = 1;
    if (o.elem) { this.react(f, 'hit:' + o.elem, o); if (f.dead) return 0; }
    if (o.heavy && o.elem !== 'heavy') { this.react(f, 'hit:heavy', o); if (f.dead) return 0; }
    mul = (o.mul || 1) * (kind === 'tick' ? 1 : this.takenMul(f));
    if (this.item.dmgMod) mul *= this.item.dmgMod(this, f, kind, o) || 1;
    amt = R(amt * mul);
    var before = f.hp; f.hp = Math.max(0, f.hp - amt); var toHp = before - f.hp;
    f.lastHitT = now; if (kind !== 'tick') { f.hitT = now; f.kb = Math.min(6, f.kb + (kind === 'card' || kind === 'react' ? 5 : 2)); }
    var nx = f.x - 6 + this.r(-4, 4), ny = f.tier === 'boss' ? f.y - f.top * 0.55 : f.y - f.top - 12;
    if (!o.silent) {
      var big = mul >= 1.45;
      if (kind === 'tick') { var Dd = ST[o.st]; if (this.o.tickMode === 'sum') this.num(f.x + 6, f.y - f.top * 0.45, amt, 2, Dd.col, Dd.sh, { key: f.uid + o.st, vx: 0, still: true, life: 900 }); else this.num(f.x + 2 + this.r(-3, 5), f.y - f.top * 0.45 + this.r(-4, 4), amt, 1, Dd.col, Dd.sh, { vx: 10, life: 520 }); }
      else if (kind === 'react') this.num(nx, ny - 6, amt, o.s || 3, o.col || COL.pale, o.sh || COL.gold, { plate: o.s >= 3 ? 'dark' : null });
      else if (kind === 'card') this.num(nx, ny - 4, amt, big ? 4 : 3, o.col || '#C8F4FF', o.sh || '#5FD4FF', { plate: big ? 'gold' : null });
      else if (kind === 'crit') this.num(nx, ny - 2, amt, 3, '#FFF4D8', COL.red, { plate: 'crit' });
      else this.num(nx, ny, amt, big ? 3 : 2, big ? COL.gold : COL.pale, big ? COL.goldD : COL.gold);
    }
    if (o.react && kind !== 'react') { /* the number that the reaction made, already sized */ }
    if (this.item.onDamage) this.item.onDamage(this, f, toHp, kind, o);
    this.ev('hit', amt);
    if (f.hp <= 0) this.kill(f, kind, o);
    else if (o.apply) this.addState(f, o.apply, o.applyO || {});
    return toHp;
  };
  Fight.prototype.kill = function (f, kind, o) {
    o = o || {}; var self = this;
    f.dead = true; f.deadT = this.now; f.dvx = this.r(70, 140); f.dvy = this.r(-200, -140); f.spin = this.r(6, 11); this.kills++;
    var T = TIERS[f.tier], bounty = this.has(f, 'mark') ? 3 : 1; this.coin(f.x - 4, f.y - 20, Math.min(T.coins * bounty, 24));
    this.burst(f.x - 4, f.y - f.top * 0.5, 8, [COL.gold, COL.orange, COL.pale], 120, 500);
    if (kind === 'tick' && o.st) { this.word(o.st === 'burn' ? 'BURNED OUT' : o.st === 'poison' ? 'POISONED' : o.st === 'bleed' ? 'BLED OUT' : 'DOWN', f.x - 4, Math.max(30, f.y - f.top - 24), 7, ST[o.st].col, 800, { sh: ST[o.st].sh }); this.ev('special', 'tick_kill'); }
    if (bounty > 1) { this.word('BOUNTY x3', f.x - 4, Math.max(30, f.y - f.top - 30), 10, COL.gold, 1100, { sh: COL.goldD, react: true }); this.fx.push({ type: 'ring', x: f.x - 4, y: f.y - f.top * 0.5, t0: this.now, dur: 360, col: COL.gold, r: 26 }); this.reacts.BOUNTY = (this.reacts.BOUNTY || 0) + 1; this.lastReact = { name: 'BOUNTY', t: this.now }; this.ev('special', 'bounty'); }
    if (this.has(f, 'curse')) { var nx = this.alive().filter(function (q) { return q !== f && !self.has(q, 'curse'); }).sort(function (a, b) { return Math.abs(a.x - f.x) - Math.abs(b.x - f.x); })[0];
      if (nx) { this.fx.push({ type: 'skull', x0: f.x - 4, y0: f.y - f.top - 6, x1: nx.x - 4, y1: nx.y - nx.top - 6, t0: this.now, dur: 360 }); this.after(360, function () { if (!nx.dead) { self.addState(nx, 'curse', { loud: true, word: 'CURSE JUMPS' }); self.reacts.JUMP = (self.reacts.JUMP || 0) + 1; self.lastReact = { name: 'CURSE JUMPS', t: self.now }; self.ev('special', 'curse_jump'); } }); } }
    if (this.o.spreadBurn && this.has(f, 'burn')) { this.alive().forEach(function (q, i) { if (q !== f && Math.abs(q.x - f.x) < 26) { self.fx.push({ type: 'hop', x0: f.x - 4, x1: q.x - 4, y: GY - 16, t0: self.now, dur: 220, col: '#FF8A2C' }); self.after(200, function () { if (!q.dead) { self.addState(q, 'burn', { src: 'spread' }); self.reacts.SPREAD = (self.reacts.SPREAD || 0) + 1; } }); } }); }
    if (this.item.onKill) this.item.onKill(this, f, kind, o);
    this.layout(); this.ev('kill', f.tier);
  };
  /* damage to the captain */
  Fight.prototype.hitHero = function (amt, src, kind, o) {
    o = o || {}; var h = this.hero, now = this.now, ev = { amt: amt, raw: amt, out: amt, src: src, kind: kind || 'melee', noNum: false };
    if (src && kind !== 'state') { if (this.has(src, 'blind') && this.rng() < 0.8) { this.word('MISS', src.x - 6, src.y - src.top - 16, 8, '#FFF4D8', 600, { sh: '#5A5068' }); this.ev('special', 'blind_miss'); ev.out = 0; ev.miss = true; } else if (this.has(src, 'weak')) { ev.out = R(amt * ST.weak.dealt); ev.weak = true; } }
    if (this.has(h, 'ward') && kind !== 'state') { ev.out = R(ev.out * 0.4); ev.ward = true; }
    if (this.item.defend) this.item.defend(this, ev);
    ev.out = Math.max(0, R(ev.out)); this.taken += ev.out;
    if (ev.out <= 0) { this.ev('hurt', 0); return ev; }
    var before = h.hp; h.hp = Math.max(1, h.hp - ev.out); ev.toHp = before - h.hp;
    h.lastHitT = now; if (kind !== 'state') { h.hurtT = now; h.kb = Math.min(5, h.kb + (ev.toHp > 100 ? 5 : 2)); }
    var hx = this.heroX() - 16;
    if (!ev.noNum) {
      if (kind === 'state') this.num(hx + this.r(-3, 3), GY - 40 + this.r(-4, 4), ev.toHp, 1, o.col || '#FFB0A0', o.sh || COL.red, { vx: -10, life: 520, key: this.o.tickMode === 'sum' ? 'hero' + o.st : null });
      else if (ev.weak || ev.ward) { this.num(hx - 2, GY - 56, ev.raw, 2, '#8E9CBC', '#3A3448', { vx: -6, strike: COL.red, life: 750 }); this.num(hx, GY - 45, ev.toHp, 2, '#E0E0F0', '#5A5068', { vx: -10 }); }
      else this.num(hx + this.r(-3, 3), GY - 44, ev.toHp, ev.toHp >= 100 ? 3 : 2, '#FFB0A0', COL.red, { vx: -10 });
    }
    if (kind !== 'state') { this.shk(ev.toHp >= 200 ? 5 : ev.toHp >= 50 ? 2 : 1, ev.toHp >= 200 ? 320 : 140); if (ev.toHp >= 200) this.tint = { col: '#E8402C', a: 0.16, t0: now, dur: 200 }; }
    this.ev('hurt', ev.toHp || 0);
    if (src && src.spec && src.spec.applies && kind !== 'state') this.addState(h, src.spec.applies, src.spec.appliesO || {});
    if (this.item.afterHurt) this.item.afterHurt(this, ev);
    return ev;
  };
  Fight.prototype.healHero = function (amt, o) { o = o || {}; var h = this.hero, g = Math.min(amt, h.max - h.hp - h.gain); if (g <= 0) return 0; h.gain += g; if (!o.silent) this.num(this.heroX() - 16, GY - 50, '+' + R(g), o.s || 2, COL.grnL, COL.grn, { vx: -6 }); this.ev('heal', R(g)); return g; };

  Fight.prototype.update = function () {
    var self = this, now = (this.now += STEP), dt = STEP, h = this.hero, o = this.o;
    if (this.freezeUntil && now < this.freezeUntil) { this.frozen = true; var sh = function (s) { for (var k in s) { s[k].until += dt; if (s[k].next) s[k].next += dt; } }; this.later.forEach(function (l) { l.t += dt; }); this.foes.forEach(function (f) { f.t0 += dt; f.wt += dt; f.st += dt; f.hitT += dt; sh(f.sts); }); sh(h.sts); if (h.act) { h.act.t0 += dt; h.act.until += dt; } this.fx.forEach(function (x) { x.t0 += dt; }); h.atkT += dt; h.castT += dt; h.hurtT += dt; return; }
    this.frozen = false;
    var due = []; this.later = this.later.filter(function (l) { if (now >= l.t) { due.push(l); return false; } return true; }); due.forEach(function (l) { l.fn(); });   // (callbacks may schedule more: never lose them)
    if (h.gain > 0) { var g = Math.min(h.gain, h.max * dt / 900 * 0.8 + 1); h.hp = Math.min(h.max, h.hp + g); h.gain -= g; if (h.hp >= h.max) h.gain = 0; h.trail = Math.max(h.trail, h.hp); }
    [h].concat(this.foes).forEach(function (e) { if (e.trail < e.hp) e.trail = e.hp; if (now - e.lastHitT > 450) e.trail = Math.max(e.hp, e.trail - e.max * dt / 1000 * 0.7); e.kb = Math.max(0, (e.kb || 0) - dt * 0.03); });
    if (h.act && now > h.act.until) h.act = null;
    this.tickStates(h);
    var alive = this.alive();
    if (!alive.length && this.nextWaveT < 0) { this.nextWaveT = now + (o.waveGap || 900); this.ev('wave_clear', this.wave); if (this.item.onClear) this.item.onClear(this); if (this.wave > 0 && o.healWave !== 0) this.after(300, function () { self.healHero(h.max * (o.healWave || 0.12)); }); }
    if (this.nextWaveT >= 0 && now >= this.nextWaveT) { this.foes = this.foes.filter(function (f) { return !f.dead || now - f.deadT < 900; }); this.nextWave(); }
    this.foes.forEach(function (f) {
      if (f.dead) return;
      self.tickStates(f); if (f.dead) return;
      if (f.state === 'enter') { var a = (now - f.t0) / 420; if (a < 0) { f.x = W + 40; return; } f.x = lerp(W + (f.tier === 'boss' ? 70 : 30), f.tx, eo(a)); if (a >= 1) { f.state = 'idle'; f.x = f.tx; } return; }
      if (self.held(f)) { if (f.state !== 'idle') f.state = 'idle'; return; }
      var spd = self.has(f, 'slow') ? ST.slow.speed : 1;
      if (Math.abs(f.x - f.tx) > 0.5 && f.state === 'idle') f.x += clamp(f.tx - f.x, -dt * 0.06 * spd, dt * 0.06 * spd);
      var T = TIERS[f.tier];
      if (f.state === 'idle') {
        f.atk += dt * spd; f.bigT += dt * spd;
        if (T.big && f.bigT >= (o.bigEvery || T.bigEvery)) { f.state = 'big'; f.wt = now; f.bigT = 0; self.ev('tell', 'slam'); return; }
        var idx = self.alive().filter(function (q) { return q.tier !== 'boss' && q.state !== 'enter'; }).sort(function (p, q) { return p.x - q.x; }).indexOf(f);
        if (f.atk >= f.every && (f.tier === 'boss' || idx < (o.attackers || 3))) { f.state = 'wind'; f.wt = now; f.melee = !f.ranged && (f.tier === 'boss' || idx === 0 || o.allMelee); }
      } else if (f.state === 'wind') {
        if (now - f.wt >= f.wind / spd) { f.state = 'strike'; f.st = now; f.atk = self.r(-200, 200);
          var dmg = R(f.dmg * self.r(0.85, 1.15));
          if (self.has(f, 'bleed')) { var bs = f.sts.bleed.n; self.after(60, function () { if (!f.dead) { self.hitFoe(f, bs * 15, 'tick', { st: 'bleed' }); self.word('BLEEDS', f.x - 4, f.y - f.top - 20, 6, ST.bleed.col, 500, { sh: ST.bleed.sh }); self.burst(f.x - 4, f.y - f.top * 0.5, 4 + bs * 2, ['#FF5A4A', '#7A1622'], 90, 500, 500, 1); } }); }
          if (f.melee) self.after(90, function () { if (!f.dead) self.hitHero(dmg, f, 'melee'); });
          else { var sh2 = { type: 'shot', x0: f.x - 10, y0: f.y - f.top * 0.6, x1: HX + 6, y1: GY - 32, t0: now, dur: 300, src: f, dmg: dmg, col: f.spec.shotCol }; self.fx.push(sh2); self.after(300, function () { self.hitHero(dmg, f, 'shot'); }); } }
      } else if (f.state === 'strike') { if (now - f.st > 280) f.state = 'idle'; }
      else if (f.state === 'big') {
        if (now - f.wt >= T.bigWind / spd) { f.state = 'strike'; f.st = now; f.melee = true; self.hitHero(R(T.big * (o.dmgMul || DMG_MUL)), f, 'slam'); self.burst(HX + 4, GY, 24, [COL.dust, COL.dustD, COL.pale], 160, 600, 500, 2); self.ev('special', 'slam'); }
      }
    });
    // the captain: basic attack every 0.6 s, a card every cardEvery ms (both stop while HE is frozen or stunned)
    var t = this.target(), hHeld = this.held(h), fury = this.has(h, 'fury');
    if (t && !hHeld && now - h.castT > 450 && !(h.act && h.act.busy && now < h.act.until)) {
      h.atkCd -= dt;
      if (h.atkCd <= 0) { h.atkCd = (o.atkEvery || 600) * (fury ? 0.5 : 1) * (this.has(h, 'slow') ? 2 : 1); h.atkT = now; this.after(140, function () {
        var tg = self.target(); if (!tg) return; var crit = self.rng() < (o.crit === undefined ? 0.15 : o.crit), d = self.r(40, 60) * (o.heroDmg || 1) * (fury ? 1.3 : 1) * (self.has(h, 'weak') ? 0.6 : 1); if (crit) d *= 2; d = R(d);
        var ho = self.item.basicO ? self.item.basicO(self, tg, crit) : {}; if (crit && o.critHeavy !== false) ho.heavy = true;
        self.hitFoe(tg, d, crit ? 'crit' : 'basic', ho); self.fx.push({ type: 'slash', x: tg.x - 6, y: tg.y - tg.top * 0.55, t0: self.now, dur: 140, big: crit, col: fury ? '#FF8A6A' : null });
        if (self.item.onBasic) self.item.onBasic(self, tg, d, crit);
      }); }
    }
    if (!hHeld) h.card += dt;
    if (h.card >= (o.cardEvery || 4000) && t && now - h.atkT > 250 && !hHeld) this.card(t);
    if (this.item.update) this.item.update(this);
    this.parts = this.parts.filter(function (p) { var a = now - p.t0; if (a > p.life) return false; if (a < 0) return true; p.vy += p.g * dt / 1000; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; if (p.floor !== undefined && p.y > p.floor) { p.y = p.floor; p.vy *= -0.35; p.vx *= 0.6; } if (p.to) { var u = Math.min(1, a / p.life); p.x = lerp(p.x0, p.to.x, eo(u)) + Math.sin(u * 9 + p.ph) * 3 * (1 - u); p.y = lerp(p.y0, p.to.y, u) - 10 * Math.sin(Math.PI * u); } return true; });
    this.nums = this.nums.filter(function (n) { return now - n.t0 < n.life; });
    this.words = this.words.filter(function (w) { return now - w.t0 < w.life; });
    this.fx = this.fx.filter(function (x) { return now - x.t0 < x.dur; });
    this.shake = this.shake.filter(function (s) { return now - s.t0 < s.dur; });
    this.coinsFly = this.coinsFly.filter(function (c) { var a = now - c.t0; if (a < 0) return true; if (a < c.fly) { c.vy += 500 * dt / 1000; c.x += c.vx * dt / 1000; c.y = Math.min(GY - 1, c.y + c.vy * dt / 1000); return true; } if (a > c.fly + 420) { self.coins++; return false; } return true; });
    this.foes = this.foes.filter(function (f) { return !f.dead || now - f.deadT < 1200; });
  };
  Fight.prototype.card = function (tg) {
    var self = this, h = this.hero, now = this.now; h.card = 0; h.castT = now; this.cardN++;
    if (this.item.card) { this.item.card(this, tg, this.cardN); return; }
    this.shout('TIDE CUT', COL.cyan);
    this.after(200, function () { var tg2 = tg.dead ? self.target() : tg; if (!tg2) return; self.fx.push({ type: 'big', x: tg2.x - 6, y: tg2.y - tg2.top * 0.55, t0: self.now, dur: 360, col: COL.cyan }); self.hitFoe(tg2, R(self.r(300, 450)), 'card'); });
  };

  /* ------------------------------------------------------------ drawing: the LOOK of each state on a body */
  function shakeOff(F) { var ox = 0, oy = 0; F.shake.forEach(function (s) { var a = F.now - s.t0, fall = 1 - a / s.dur, i = Math.floor(a / 33); ox += R(s.amp * fall * (i & 1 ? -1 : 1)); oy += R(s.amp * 0.5 * fall * ((i >> 1) & 1 ? 1 : -1)); }); return [ox, oy]; }
  function bodyMode(F, e) {
    var now = F.now;
    for (var i = 0; i < ORDER.length; i++) { var k = ORDER[i]; if (!e.sts[k]) continue; var Dd = ST[k]; if (!Dd.tint) continue;
      if (Dd.flick) { if (Math.floor(now / 110) & 1) return Dd.tint; continue; }
      if (k === 'curse' && (Math.floor(now / 300) % 3 === 0)) continue;
      return Dd.tint; }
    return '';
  }
  function backLook(F, c, e, x, y) {      // on the deck under the feet
    var now = F.now, s = e.sts;
    if (s.soak) { rect(c, x - 10, y - 1, 20, 2, '#2FA4C8'); rect(c, x - 7, y - 1, 6, 1, '#9FE8FF'); }
    if (s.bleed) { var w = 6 + s.bleed.n * 3; rect(c, x - w / 2 + 2, y - 1, w, 2, '#7A1622'); rect(c, x - w / 2 + 3, y - 1, 3, 1, '#E8402C'); }
    if (s.oil) { rect(c, x - 13, y - 1, 26, 3, '#140C1C'); rect(c, x - 11, y - 1, 22, 1, '#3A2A4A'); var gx = (Math.floor(now / 60) % 30) - 13; if (gx < 11) rect(c, x + gx, y - 1, 2, 1, '#B8A8D8'); }
    if (s.slow) { rect(c, x - 12, y - 2, 24, 4, '#2A1A0E'); rect(c, x - 10, y - 2, 20, 1, '#5A3A1E'); }
    if (s.poison) { rect(c, x - 9, y - 1, 18, 2, '#1E6A3A'); }
  }
  function frontLook(F, c, e, x, y, top, isH) {
    var now = F.now, s = e.sts, i, ph = (e.uid || 3) % 7;
    if (s.freeze) { var bw = isH ? 24 : 22, bh = top + 6, bx = R(x - bw / 2), by = R(y - bh);
      c.fillStyle = 'rgba(159,232,255,0.38)'; c.fillRect(bx, by, bw, bh); rect(c, bx, by, bw, 1, '#FFFFFF'); rect(c, bx, by, 1, bh, '#C8F4FF'); rect(c, bx + bw - 1, by, 1, bh, '#5FD4FF'); rect(c, bx, by + bh - 1, bw, 1, '#2FA4C8');
      E.pline(c, bx + 3, by + 6, bx + 8, by + 1, 1); c.fillStyle = '#FFFFFF'; E.pline(c, bx + 4, by + 12, bx + 12, by + 4, 1);
      if (s.freeze.until - now < 700) { c.fillStyle = '#FFFFFF'; E.pline(c, bx + bw / 2, by, bx + bw / 2 - 3, by + bh * 0.5, 1); E.pline(c, bx + bw / 2 - 3, by + bh * 0.5, bx + bw / 2 + 2, by + bh, 1); }
      rect(c, bx - 2, by + bh - 3, 3, 3, '#C8F4FF'); rect(c, bx + bw - 1, by + bh - 4, 3, 4, '#9FE8FF'); }
    if (s.burn) { var n = 5; for (i = 0; i < n; i++) { var fx = x - 8 + i * 4 + ((ph + i) % 2), hgt = 5 + ((Math.floor(now / 70) + i * 3 + ph) % 5) + (i === 2 ? 3 : 0), fy = y - top * (0.35 + 0.12 * Math.sin(i * 1.7)) ;
        rect(c, fx, fy - hgt, 2, hgt, '#E8402C'); rect(c, fx, fy - hgt + 2, 2, hgt - 3, '#FF8A2C'); rect(c, fx, fy - hgt + 3, 1, Math.max(1, hgt - 5), '#FFE08A'); }
      if ((Math.floor(now / 90) + ph) % 3 === 0) rect(c, x - 3 + ((now / 40) % 8), y - top - 4 - ((now / 30) % 8), 1, 1, '#FFB03C'); }
    if (s.soak) { for (i = 0; i < 3; i++) { var dy = ((now / 6 + i * 31 + ph * 9) % (top * 0.8)); rect(c, x - 6 + i * 6, y - top * 0.85 + dy, 1, 2, '#9FE8FF'); } }
    if (s.bleed) { for (i = 0; i < Math.min(4, s.bleed.n + 1); i++) { var by2 = ((now / 5 + i * 23 + ph * 7) % (top * 0.6)); rect(c, x - 5 + i * 4, y - top * 0.6 + by2, 1, 2, '#E8402C'); } }
    if (s.poison) { for (i = 0; i < 2 + Math.min(4, (s.poison.n / 2) | 0); i++) { var py = ((now / 14 + i * 37 + ph * 11) % 20); var r = py > 16 ? 0 : 1; rect(c, x - 7 + (i * 5) % 15, y - top * 0.5 - py, 2 - r + 1, 2 - r + 1, py > 14 ? '#B8F07C' : '#3FBF5F'); } }
    if (s.stun) { for (i = 0; i < 3; i++) { var an = now / 160 + i * 2.09, sx = x + Math.cos(an) * 9, sy = y - top - 4 + Math.sin(an) * 2.5; rect(c, sx - 1, sy, 3, 1, '#FFD23C'); rect(c, sx, sy - 1, 1, 3, '#FFD23C'); rect(c, sx, sy, 1, 1, '#FFFFFF'); } }
    if (s.mark) { var age = now - s.mark.t0, sz = R(Math.max(7, 22 - age / 20)), cy = y - top * 0.55, rot = (Math.floor(now / 250) & 1); c.fillStyle = COL.gold; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var cx2 = x + d[0] * sz, cy2 = cy + d[1] * sz; rect(c, cx2 - (d[0] > 0 ? 3 : 0), cy2, 4, 1, rot ? COL.gold : '#FFF4A0'); rect(c, cx2, cy2 - (d[1] > 0 ? 3 : 0), 1, 4, rot ? COL.gold : '#FFF4A0'); }); rect(c, x - 1, cy, 3, 1, '#FFF4A0'); rect(c, x, cy - 1, 1, 3, '#FFF4A0'); }
    if (s.curse) { var kx = x - 3, ky = R(y - top - 12 + Math.sin(now / 200) * 2); rect(c, kx - 1, ky - 1, 8, 8, COL.ink); rect(c, kx, ky, 6, 5, '#C9A0FF'); rect(c, kx + 1, ky + 5, 4, 2, '#C9A0FF'); rect(c, kx + 1, ky + 2, 1, 2, COL.ink); rect(c, kx + 4, ky + 2, 1, 2, COL.ink); rect(c, kx + 2, ky + 6, 1, 1, COL.ink);
      for (i = 0; i < 3; i++) { var wy2 = (now / 20 + i * 13 + ph * 5) % 16; rect(c, x - 6 + i * 6 + Math.sin(now / 150 + i) * 2, y - top * 0.3 - wy2, 1, 2, '#7A3FD0'); } }
    if (s.weak) { var ay = R(y - top - 10 + ((Math.floor(now / 250)) & 1)); rect(c, x - 2, ay - 4, 5, 4, '#C8C8D8'); rect(c, x - 4, ay, 9, 1, '#C8C8D8'); rect(c, x - 3, ay + 1, 7, 1, '#C8C8D8'); rect(c, x - 2, ay + 2, 5, 1, '#C8C8D8'); rect(c, x - 1, ay + 3, 3, 1, '#C8C8D8'); rect(c, x, ay + 4, 1, 1, '#C8C8D8'); }
    if (s.slow) { rect(c, x - 12, y - 4, 24, 3, '#2A1A0E'); rect(c, x - 10, y - 4, 4, 1, '#5A3A1E'); rect(c, x + 3, y - 4, 5, 1, '#5A3A1E');
      var cx3 = x + 8, cy3 = y - top - 8; rect(c, cx3 - 3, cy3 - 3, 7, 7, COL.ink); rect(c, cx3 - 2, cy3 - 2, 5, 5, '#D8B070'); rect(c, cx3, cy3 - 2, 1, 3, COL.ink); rect(c, cx3, cy3, 2, 1, COL.ink); }
    if (s.blind) { for (i = 0; i < 3; i++) { var bx2 = x - 6 + i * 5 + Math.sin(now / 200 + i) * 2, by3 = y - top + 2 - ((now / 30 + i * 9) % 6); rect(c, bx2, by3, 4, 3, 'rgba(255,244,216,0.75)'); } }
    if (s.ward) { var wr = 15 + ((Math.floor(now / 120)) & 1); c.fillStyle = 'rgba(255,244,216,0.8)'; E.ring(c, x, y - top * 0.5, wr, 1, 1.25, 1); }
    if (s.fury) { for (i = 0; i < 4; i++) { var fy2 = (now / 8 + i * 17) % 22; rect(c, x - 9 + i * 6, y - fy2, 1, 3, i & 1 ? '#FF5A3C' : '#FFB03C'); } }
  }
  /* the icon row under a bar: a 5x5 picture per state, stack number, a draining line for time left */
  function icon(c, k, x, y) {
    var Dd = ST[k], col = Dd.col; rect(c, x - 1, y - 1, 7, 7, COL.ink); rect(c, x, y, 5, 5, Dd.sh);
    var P = { burn: ['00100', '01100', '01110', '11111', '01110'], soak: ['00100', '01110', '01110', '11111', '01110'], freeze: ['10101', '01110', '11111', '01110', '10101'], bleed: ['00100', '01110', '11111', '11111', '01110'],
      weak: ['01110', '01110', '11111', '01110', '00100'], stun: ['00100', '10101', '01110', '10101', '00100'], mark: ['11011', '10001', '00100', '10001', '11011'], curse: ['01110', '10101', '11111', '01110', '01010'],
      slow: ['01110', '10011', '10101', '10001', '01110'], oil: ['00100', '01110', '11011', '11111', '01110'], poison: ['01010', '00000', '01110', '11111', '01110'], blind: ['00000', '01110', '10101', '01110', '00000'],
      fury: ['10101', '11111', '01110', '01110', '00100'], ward: ['11111', '11111', '11111', '01110', '00100'] }[k];
    c.fillStyle = col; for (var r = 0; r < 5; r++) for (var q = 0; q < 5; q++) if (P[r][q] === '1') c.fillRect(x + q, y + r, 1, 1);
  }
  function iconRow(F, c, e, cx, y, max) {
    var ks = Object.keys(e.sts).filter(function (k) { return ST[k]; }); if (!ks.length) return; var n = Math.min(ks.length, max || 4), x0 = R(cx - (n * 8 - 2) / 2), now = F.now;
    ks.slice(0, n).forEach(function (k, i) { var s = e.sts[k], x = x0 + i * 8; icon(c, k, x, y); var left = clamp((s.until - now) / Math.max(1, s.ms), 0, 1); rect(c, x, y + 6, 5, 1, COL.ink); rect(c, x, y + 6, R(5 * left), 1, ST[k].col); if (ST[k].max && s.n > 1) digits(c, String(s.n), x + 7, y + 3, 1, '#FFFFFF', null, false); });
  }
  function heroPose(F) {
    var h = F.hero, now = F.now, a;
    if (F.has(h, 'freeze')) return h.holdP || (h.holdP = { anim: 'hit', tick: 1, x: HX, y: GY });
    h.holdP = null;
    if (F.has(h, 'stun')) return { anim: 'hit', tick: 2, x: HX + (Math.floor(now / 90) & 1), y: GY };
    if (h.act && now < h.act.until) { var u = (now - h.act.t0) / (h.act.until - h.act.t0), env = h.act.hold ? 1 : Math.sin(Math.PI * Math.min(1, u)); return { anim: h.act.anim || 'idle', tick: typeof h.act.tick === 'function' ? h.act.tick(u) : (h.act.tick || 0), x: HX + R((h.act.dx || 0) * (h.act.snap ? 1 : env)), y: GY + R((h.act.dy || 0) * env), ghost: h.act.ghost, mode: h.act.mode, u: u }; }
    if (now - h.hurtT < 220) return { anim: 'hit', tick: (now - h.hurtT) < 110 ? 1 : 2, x: HX - R(h.kb), y: GY };
    if ((a = now - h.castT) < 450) return { anim: 'cast', tick: Math.min(9, Math.floor(a / 45)), x: HX, y: GY };
    if ((a = now - h.atkT) < 300) return { anim: 'attack', tick: Math.min(9, Math.floor(a / 30)), x: HX + R(8 * Math.sin(Math.PI * a / 300)), y: GY };
    return { anim: 'idle', tick: Math.floor(now / (F.has(h, 'slow') ? 200 : 100)) % 8, x: HX, y: GY };
  }
  function foePose(F, f) {
    var now = F.now, a, x = f.x + f.kb, y = f.y, slow = F.has(f, 'slow') ? 2 : 1, anim = 'idle', tick = (Math.floor(now / (100 * slow)) + (f.uid % 8)) % 8, rot = 0;
    if (f.dead) { a = (now - f.deadT) / 1000; x += f.dvx * a; y += f.dvy * a + 700 * a * a; rot = f.spin * a; anim = 'tumble'; tick = Math.floor(a * 20) & 3; if (f.tier === 'boss') { rot = 0; x = f.x; y = f.y + 60 * a * a; anim = 'defeated'; tick = Math.min(11, Math.floor(a * 12)); } return { anim: anim, tick: tick, x: x, y: y, rot: rot }; }
    if (F.has(f, 'freeze')) { if (!f.hold) f.hold = { anim: now - f.hitT < 180 ? 'hit' : 'idle', tick: now - f.hitT < 180 ? 1 : 2 }; return { anim: f.hold.anim, tick: f.hold.tick, x: R(f.x) + (now - f.hitT < 120 ? (Math.floor(now / 30) & 1) : 0), y: y, rot: 0 }; }
    if (F.has(f, 'stun')) return { anim: f.tier === 'boss' || f.tier === 'elite' ? 'stagger' : 'hit', tick: f.tier === 'boss' || f.tier === 'elite' ? Math.floor(now / 160) % 4 : 2, x: x + (Math.floor(now / 90) & 1), y: y, rot: 0 };
    if (f.state === 'enter') { anim = 'walkin'; tick = Math.floor(now / 50) & 3; }
    else if (f.state === 'wind' || f.state === 'big') { anim = 'windup'; a = now - f.wt; tick = Math.min(3, Math.floor(a / Math.max(60, (f.state === 'big' ? TIERS.boss.bigWind : f.wind) * slow / 4))); x += 3; }
    else if (f.state === 'strike') { anim = 'attack'; a = now - f.st; tick = Math.min(8, 4 + Math.floor(a / 50)); if (f.melee) x -= R(Math.max(0, f.x - (HX + (f.tier === 'boss' ? 70 : 26))) * Math.sin(Math.PI * Math.min(1, a / 280))); }
    if (now - f.hitT < 180 && f.state !== 'strike') { anim = 'hit'; tick = now - f.hitT < 90 ? 1 : 2; }
    return { anim: anim, tick: tick, x: x, y: y, rot: rot };
  }
  function drawFx(F, c) {
    var now = F.now;
    F.fx.forEach(function (f) {
      var a = (now - f.t0) / f.dur, i, k;
      if (f.type === 'slash') { c.fillStyle = f.col || (f.big ? '#FFB0A0' : COL.cyanL); var r = f.big ? 13 : 9, n = 10; for (i = 0; i < n; i++) { var u = i / n; if (u > a * 1.6) break; var an = lerp(-2.3, 0.7, u); c.fillRect(R(f.x + Math.cos(an) * r), R(f.y + Math.sin(an) * r), f.big ? 2 : 1, f.big ? 2 : 1); } }
      if (f.type === 'big') { var rr = R(6 + 22 * eo(a)); c.fillStyle = f.col; E.ring(c, f.x, f.y, rr, 2, 1, a < 0.6 ? 1 : 0.5); c.fillStyle = COL.pale; E.pline(c, f.x - rr, f.y + rr * 0.6, f.x + rr, f.y - rr * 0.6, a < 0.4 ? 3 : 1); }
      if (f.type === 'ring') { c.fillStyle = f.col; E.ring(c, f.x, f.y, R(4 + (f.r || 20) * eo(a)), a < 0.5 ? 2 : 1, 1, 1); }
      if (f.type === 'wave') { var x = R(lerp(HX + 10, W + 10, eo(a))); c.fillStyle = f.col || '#9FE8FF'; for (k = 0; k < 9; k++) c.fillRect(x - k * 3, GY - 62 + k * 7, 4, 6); c.fillStyle = f.col2 || COL.cyan; for (k = 0; k < 9; k++) c.fillRect(x - 6 - k * 3, GY - 60 + k * 7, 3, 5); c.fillStyle = '#FFFFFF'; c.fillRect(x - 2, GY - 64, 4, 2); }
      if (f.type === 'shot') { var sx = lerp(f.x0, f.x1, a), sy = lerp(f.y0, f.y1, a) - 14 * Math.sin(Math.PI * a); c.fillStyle = COL.ink; c.fillRect(R(sx) - 2, R(sy) - 2, 5, 5); c.fillStyle = f.col || '#FFB03C'; c.fillRect(R(sx) - 1, R(sy) - 1, 3, 3); }
      if (f.type === 'ball') { var bx = lerp(f.x0, f.x1, eo(a)), by = lerp(f.y0, f.y1, a) - (f.arc || 10) * Math.sin(Math.PI * a), br = f.r || 4; c.fillStyle = COL.ink; E.disc(c, bx, by, br + 1, 1); c.fillStyle = f.col; E.disc(c, bx, by, br, 1); c.fillStyle = f.col2 || COL.pale; E.disc(c, bx - 1, by - 1, Math.max(1, br - 2), 1); for (i = 1; i < 5; i++) { c.fillStyle = f.col; c.fillRect(R(bx - i * 3), R(by + Math.sin(i + now / 40)), 2, 2); } }
      if (f.type === 'bolt') { if (a > 0.7 && (Math.floor(now / 40) & 1)) return; var bx0 = f.x + 10, yy = 0; c.fillStyle = '#FFFFFF'; var px0 = bx0, py0 = -4; for (k = 1; k <= 8; k++) { var px1 = f.x + ((k * 7 + f.seed) % 11) - 5, py1 = R(lerp(-4, f.y, k / 8)); E.pline(c, px0, py0, px1, py1, 3); px0 = px1; py0 = py1; } c.fillStyle = '#FFF4A0'; px0 = bx0; py0 = -4; for (k = 1; k <= 8; k++) { var qx = f.x + ((k * 7 + f.seed) % 11) - 5, qy = R(lerp(-4, f.y, k / 8)); E.pline(c, px0, py0, qx, qy, 1); px0 = qx; py0 = qy; } }
      if (f.type === 'zap') { if (Math.floor(now / 35) & 1) return; var zx0 = f.x0, zy0 = f.y0; for (k = 1; k <= 6; k++) { var zx = lerp(f.x0, f.x1, k / 6), zy = lerp(f.y0, f.y1, k / 6) + (k < 6 ? ((k * 13) % 7) - 3 : 0); c.fillStyle = '#FFF4A0'; E.pline(c, zx0, zy0, zx, zy, 2); c.fillStyle = '#FFFFFF'; E.pline(c, zx0, zy0, zx, zy, 1); zx0 = zx; zy0 = zy; } }
      if (f.type === 'pillar') { var ph = R(80 * eo(Math.min(1, a * 2.5))), pw = R(16 * (1 - a * 0.5)); rect(c, f.x - pw / 2, GY - ph, pw, ph, '#E8402C'); rect(c, f.x - pw / 2 + 2, GY - ph + 3, pw - 4, ph - 3, '#FF8A2C'); rect(c, f.x - 2, GY - ph + 6, 4, ph - 6, '#FFE08A'); }
      if (f.type === 'boom') { c.fillStyle = f.col; E.disc(c, f.x, f.y, R(f.r * eo(Math.min(1, a * 2)) * (1 - a * 0.3)), a < 0.5 ? 1 : 0.5); c.fillStyle = f.col2; E.disc(c, f.x, f.y, R(f.r * 0.55 * eo(Math.min(1, a * 2.5)) * (1 - a)), 1); }
      if (f.type === 'hop') { var hx = lerp(f.x0, f.x1, a), hy = f.y - 14 * Math.sin(Math.PI * a); rect(c, hx - 2, hy - 3, 4, 5, f.col); rect(c, hx - 1, hy - 2, 2, 2, '#FFE08A'); }
      if (f.type === 'skull') { var kx = R(lerp(f.x0, f.x1, eo(a))), ky = R(lerp(f.y0, f.y1, a) - 22 * Math.sin(Math.PI * a)); for (i = 1; i < 6; i++) rect(c, kx - i * 4 * Math.sign(f.x1 - f.x0 || 1) - 2, ky + i * 2 - 2, 4 - (i >> 1), 4 - (i >> 1), i & 1 ? '#7A3FD0' : '#C9A0FF'); rect(c, kx - 7, ky - 7, 15, 15, COL.ink); rect(c, kx - 6, ky - 6, 13, 9, '#C9A0FF'); rect(c, kx - 4, ky + 3, 9, 3, '#C9A0FF'); rect(c, kx - 4, ky - 2, 3, 3, COL.ink); rect(c, kx + 2, ky - 2, 3, 3, COL.ink); rect(c, kx, ky + 1, 1, 2, COL.ink); rect(c, kx - 2, ky + 4, 1, 2, COL.ink); rect(c, kx + 2, ky + 4, 1, 2, COL.ink); rect(c, kx - 5, ky - 5, 4, 1, '#FFFFFF'); }
      if (f.type === 'spikes') { for (i = 0; i < f.xs.length; i++) { var sh = R(26 * eo(Math.min(1, a * 3)) * (a > 0.8 ? (1 - a) * 5 : 1)); c.fillStyle = '#5FD4FF'; for (k = 0; k < sh; k++) c.fillRect(f.xs[i] - 4 + R(k / 6), GY - k, R(8 - k / 3.5), 1); c.fillStyle = '#FFFFFF'; c.fillRect(f.xs[i] - 1, GY - sh, 1, sh); } }
      if (f.type === 'splash') { for (i = 0; i < 6; i++) { var ang = -Math.PI * (0.15 + 0.7 * i / 5), d = 4 + 18 * eo(a); rect(c, f.x + Math.cos(ang) * d, f.y + Math.sin(ang) * d * 0.8 + a * a * 10, 2, 2, f.col); } }
      if (f.type === 'draw') f.fn(c, a, F);
    });
  }
  function drawNum(F, n, c) {
    var a = F.now - n.t0, s = n.s + (a < 50 || F.now - n.bump < 70 ? 1 : 0), x = n.x + (n.still ? 0 : n.vx * a / 1000), y = n.still ? n.y - 4 * eo(Math.min(1, a / 150)) : n.y - 10 * eo(a / 150) + (a > 350 ? 0.00012 * (a - 350) * (a - 350) : 0);
    if (a > n.life - 150 && (Math.floor(a / 40) & 1)) return;
    var w = n.v.length * 4 * s + 4, hh = 5 * s + 4;
    if (n.plate) { c.fillStyle = COL.ink; c.fillRect(R(x - w / 2) - 1, R(y - s * 2.5) - 3, w + 2, hh + 2); c.fillStyle = n.plate === 'gold' ? COL.goldD : n.plate === 'grey' ? '#3A3448' : n.plate === 'dark' ? '#1A1030' : COL.redD; c.fillRect(R(x - w / 2), R(y - s * 2.5) - 2, w, hh); }
    digits(c, n.v, x, Math.max(3, y - s * 2.5), s, n.col, n.shade, true);
    if (n.strike) { c.fillStyle = COL.ink; c.fillRect(R(x - w / 2), R(y - s * 2.5 + s * 2) - 1, w, s + 2); c.fillStyle = n.strike; c.fillRect(R(x - w / 2), R(y - s * 2.5 + s * 2), w, s); }
  }
  function drawHero(F, X, hp) {
    var it = F.item, h = F.hero, m = hp.mode || bodyMode(F, h);
    if (hp.ghost) { for (var i = 2; i >= 1; i--) E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x + (HX - hp.x) * i * 0.4, y: hp.y, trail: E.TRAIL, mode: 'edge:' + hp.ghost }); }
    if (it.heroDraw) { it.heroDraw(F, X, hp); return; }
    E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL, mode: m });
  }
  function plate(F) {
    var h = F.hero, now = F.now, x0 = 16, w = 74, y = 6;
    rect(X, 2, 2, 94, 36, 'rgba(10,8,24,0.78)'); rect(X, 2, 38, 94, 1, COL.ink);
    var hb = now - h.lastHitT < 160 ? 1 : 0; rect(X, 5 - hb, y + 0, 3, 2, COL.red); rect(X, 9 + hb, y, 3, 2, COL.red); rect(X, 4 - hb, y + 1, 9 + 2 * hb, 3, COL.red); rect(X, 5, y + 4, 7, 1, COL.red); rect(X, 6, y + 5, 5, 1, COL.red); rect(X, 7, y + 6, 3, 1, COL.redD); rect(X, 5, y + 1, 1, 1, '#FFB0A0');
    var fr = h.hp / h.max, tr = Math.max(fr, Math.min(1, h.trail / h.max)), stc = null;
    for (var k in h.sts) if (ST[k] && !ST[k].buff) { stc = ST[k]; break; }
    rect(X, x0 - 1, y - 1, w + 2, 9, COL.ink); rect(X, x0, y, w, 7, '#0E2A18'); rect(X, x0, y, R(w * tr), 7, COL.red);
    rect(X, x0, y, R(w * fr), 7, stc && (Math.floor(now / 250) & 1) ? stc.sh : COL.grn); rect(X, x0, y, R(w * fr), 2, stc ? stc.col : COL.grnL);
    for (var t = 100; t < h.max; t += 100) rect(X, x0 + R(w * t / h.max), y + 5, 1, 2, 'rgba(20,12,28,0.6)');
    iconRow(F, X, h, 5 + 18, 29, 6);
  }
  function draw(F) {
    var it = F.item, sh = shakeOff(F), now = F.now;
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(deckBg(), -12 + sh[0], -12 + sh[1]);
    X.setTransform(1, 0, 0, 1, sh[0], sh[1]);
    if (it.back) it.back(F, X);
    F.foes.forEach(function (f) { if (!f.dead && f.state === 'big') { var a = (now - f.wt) / TIERS.boss.bigWind, w = R(20 + 34 * a); if ((Math.floor(now / 90) & 1) || a > 0.7) { rect(X, HX - w / 2, GY - 1, w, 3, a > 0.75 ? '#FF5A3C' : COL.redD); rect(X, HX - w / 2 + 2, GY, w - 4, 1, COL.red); } } });
    var shd = function (x, y, w) { rect(X, x - w / 2, y - 1, w, 2, 'rgba(20,12,28,0.45)'); };
    var hp = heroPose(F); shd(hp.x, GY, 22); backLook(F, X, F.hero, hp.x, GY);
    var list = F.foes.slice().sort(function (p, q) { return p.y - q.y || q.x - p.x; });
    list.forEach(function (f) { if (!f.dead) { shd(f.x - 4, f.y, f.tier === 'boss' ? 50 : 22); backLook(F, X, f, f.x - 4, f.y); } });
    if (it.behind) it.behind(F, X, hp);
    list.forEach(function (f) { var p = foePose(F, f); if (p.y > H + 60) return; E.fig(X, f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: true, rot: p.rot, mode: f.dead ? '' : bodyMode(F, f) }); if (!f.dead) frontLook(F, X, f, R(p.x - 4), p.y, f.top, false); });
    drawHero(F, X, hp); frontLook(F, X, F.hero, hp.x + 2, hp.y, topOf(E.hero), true);
    if (it.mid) it.mid(F, X, hp);
    drawFx(F, X);
    F.foes.forEach(function (f) { if (f.dead || (f.state !== 'wind' && f.state !== 'big')) return; var a = now - f.wt, y = f.y - f.top - 22; if (Math.floor(a / 80) & 1 && a > 200) return; digits(X, '!', f.x - 6, y, 2, '#FF8070', COL.red, true); });
    // every enemy has a bar (owner, entry 94) and the state icons under it
    list.forEach(function (f) { if (f.dead && now - f.deadT > 150) return; var w = f.tier === 'fodder' ? 14 : f.tier === 'regular' ? 22 : f.tier === 'elite' ? 32 : 60, by = f.tier === 'boss' ? R(f.y - f.top - 8) : R(f.y - f.top - 5), bx = R(f.x + f.kb - 5); hbar(X, bx, by, w, f.tier === 'fodder' ? 2 : 3, f);
      if (f.tier === 'elite') { rect(X, R(bx - w / 2) - 2, by - 1, 1, 5, COL.vio); rect(X, R(bx + w / 2) + 1, by - 1, 1, 5, COL.vio); }
      if (f.tier === 'boss' && it.bossGauge) { var gk = it.bossGauge, g = Math.min(100, f.gauge[gk] || 0), Dd = ST[gk]; rect(X, bx - w / 2 - 1, by + 4, w + 2, 4, COL.ink); rect(X, bx - w / 2, by + 5, R(w * g / 100), 2, Dd.col); if (F.has(f, gk)) rect(X, bx - w / 2, by + 5, R(w * (f.sts[gk].until - now) / f.sts[gk].ms), 2, (Math.floor(now / 100) & 1) ? '#FFFFFF' : Dd.col); }
      if (!f.dead && f.state !== 'enter') iconRow(F, X, f, bx, by + (f.tier === 'boss' && it.bossGauge ? 10 : f.tier === 'fodder' ? 4 : 5), 4); });
    var hh = F.hero; hbar(X, hp.x + 2, GY - topOf(E.hero) - 6, 26, 3, hh, { fill: COL.grn, hi: COL.grnL, back: '#0E2A18', trail: COL.red });
    if (it.front) it.front(F, X, hp);
    F.parts.forEach(function (p) { if (now < p.t0) return; if (p.puff) { var u = (now - p.t0) / p.life; X.fillStyle = p.col; X.globalAlpha = Math.max(0, 0.85 - u * 0.85); X.fillRect(R(p.x - 2), R(p.y - 2), 4 + R(u * 3), 3 + R(u * 2)); X.globalAlpha = 1; return; } X.fillStyle = p.col; X.fillRect(R(p.x), R(p.y), p.s, p.s); });
    F.coinsFly.forEach(function (c) { var a = now - c.t0; if (a < 0) return; var x = c.x, y = c.y; if (a > c.fly) { var u = eo((a - c.fly) / 420); x = lerp(c.x, W - 12, u); y = lerp(c.y, 8, u); } rect(X, x - 1, y - 1, 3, 3, COL.goldD); rect(X, x - 1, y - 1, 2, 2, COL.gold); });
    F.nums.forEach(function (n) { drawNum(F, n, X); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    if (F.tint && now - F.tint.t0 < F.tint.dur) { X.globalAlpha = F.tint.a || 0.12; X.fillStyle = F.tint.col; X.fillRect(0, 0, W, H); X.globalAlpha = 1; }
    if (it.over) it.over(F, X);
    plate(F);
    rect(X, W - 46, 3, 43, 11, 'rgba(10,8,24,0.7)'); rect(X, W - 13, 5, 7, 7, COL.goldD); rect(X, W - 13, 5, 6, 6, COL.gold);
    D.imageSmoothingEnabled = false; D.setTransform(1, 0, 0, 1, 0, 0); D.drawImage(wc, 0, 0, W * K, H * K);
    txt(String(F.coins), W - 16, 13, 9, COL.gold, 'right');
    txt('WAVE ' + F.wave, W / 2 + 8, 12, 9, '#FFF4D8');
    txt(fmt(h0(F)) + '/' + fmt(F.hero.max), 16, 24, 6.4, '#E8FFE0', 'left');
    var tl = it.tally ? it.tally(F) : null; if (tl) txt(tl[0], 93, 24, 6.4, tl[1], 'right');
    if (now - F.shoutT < 1100) { var sa = now - F.shoutT, sx = sa < 120 ? lerp(-40, 0, sa / 120) : 0, scx = W / 2 + 34; D.fillStyle = 'rgba(10,8,24,0.8)'; D.fillRect(R((scx - 48 + sx) * K), R(17 * K), R(96 * K), R(12 * K)); D.fillStyle = F.shoutCol; D.fillRect(R((scx - 48 + sx) * K), R(17 * K), R(96 * K), 8); txt(F.shoutName, scx + sx, 27, 8, F.shoutCol); }
    if (it.hud) it.hud(F, D);
    F.words.forEach(function (w) { var a = now - w.t0, s = w.size * (w.pop && a < 90 ? 1.3 : 1); if (a > w.life - 160 && (Math.floor(a / 50) & 1)) return; txt(w.text, w.x, w.y - w.rise * eo(a / 300), s, w.col, 'center', w.sh); });
  }
  function h0(F) { return F.hero.hp; }

  window.P10K = {
    W: W, H: H, GY: GY, HX: HX, K: K, TIERS: TIERS, STEP: STEP, DMG_MUL: DMG_MUL, ST: ST, REACT: REACT, rect: rect, txt: txt, hbar: hbar, fmt: fmt, Fight: Fight, icon: icon,
    get F() { return F; }, get X() { return X; }, get D() { return D; },
    boot: function (cv) { D = cv.getContext('2d'); D.imageSmoothingEnabled = false; wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false; },
    start: function (item) { F = new Fight(item); if (item.init) item.init(F); return F; },
    step: function (ms) { var n = R(ms / STEP); for (var i = 0; i < n; i++) F.update(); },
    tick: function () { F.update(); },
    draw: function () { draw(F); },
    pose: heroPose, foePose: foePose, topOf: topOf
  };
})();
