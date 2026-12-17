/* P7 ENEMY KINDS (parts lane, brief 063): the kit. A small REAL-TIME fight on the swarm deck: the real captain (PEOPLE.avatar), the m1 swarm enemies
   (../../swarm/m1-enemies/m1_cast.js + size tiers in p7cast.js), drawn with the dojo engine's own sprites and painters (../../dojo/engine.js, never edited).
   Deterministic: fixed 60 Hz steps + a seeded random, so seek(id, ms) always gives the same frame. World 426 x 240 art px shown at 3x (1278 x 720):
   the captain is ~58 art px = 24 % of the screen height (brief 062 default).

   NUMBERS (brainstorm 31, knobs in KN): captain 1,000 HP, basic 40-60 every 0.6 s, crit x2 at 15 %, card 300-500 every 4.5 s.
   fodder 60 HP / 8 dmg every 1.2 s; regular 220 / 25 every 1.6 s (wind-up 0.5 s); elite 900 + guard 300 / 60 every 2.2 s (wind-up 0.8 s).
   EVERY ENEMY HAS: an HP bar over its head sized by tier (fodder 16, regular 24, elite 36 art px), a ghost trail, a ROLE ICON at the left of the bar
   (shield, bow, bomb, cross, crate, drum, sack, coin, bolt, lamp, gear, skull), a telegraph before it hurts (red ! pip, sight line, chevrons).

   An item spawns enemies with w.spawn(spec) where spec = { id, tier, row:'front'|'back', x, hp, dmg, every, wind, speed, icon, prio, word, ranged,
   think(w,f,dt) (return true = skip the generic brain), onHit(w,f,o) (may change o.dmg, return false = no damage), onDeath(w,f,o), drawBack/drawFront(X,w,f), cardOk(w,f) }.
   window.P7K = { KN, W, H, K, GY, HX, World, render, boot, click, ICON, ... } */
(function () {
  'use strict';
  var E = window.DJ, COL = E.COL, R = Math.round, clamp = E.clamp, lerp = E.lerp, eo = E.eo, ei = E.ei;
  var W = 426, H = 240, K = 3, GY = 204, HX = 104, RAIL_TOP = 150, DECK_TOP = 172, STEP = 1000 / 60;
  var KN = {
    heroMax: 1000, heroDmg: [40, 60], heroEvery: 600, crit: 0.15, critMul: 2, reach: 66,
    cardEvery: 4500, cardDmg: [300, 500], cardCol: '#5FD4FF', lanes: 2,
    tier: { chip: 0.025, light: 0.05, heavy: 0.12 }, waveHeal: 0.12, secondWindAt: 0.12, secondWindTo: 0.6,
    T: {
      fodder: { hp: 60, dmg: 8, every: 1200, wind: 320, speed: 135, coins: 1, bw: 16, bh: 2 },
      regular: { hp: 220, dmg: 25, every: 1600, wind: 500, speed: 95, coins: 2, bw: 24, bh: 3 },
      elite: { hp: 900, guard: 300, dmg: 60, every: 2200, wind: 800, speed: 72, coins: 8, bw: 38, bh: 4 }
    }
  };
  var RED = '#E8402C', REDL = '#FF7A5A', REDD = '#7A1622', GRN = '#3FBF5F', GRNL = '#B8F07C', STEEL = '#9AA6B8', STEELL = '#D8E0EA', VIO = { d: '#2A1450', m: '#5A2EA0', b: '#7A3FD0', l: '#C9A0FF' };

  /* ------------------------------------------------------------ the deck at golden hour (COMMON 27: warm backlight, dark foes, bright hero; solid bands) */
  var BG = null;
  function deck() {
    if (BG) return BG; var c = document.createElement('canvas'); c.width = W + 16; c.height = H + 16; var b = c.getContext('2d'), i, x, o = 8;
    function band(y0, h, col) { b.fillStyle = col; b.fillRect(0, y0 + o, W + 16, h); }
    band(-8, 60, '#1B2350'); band(52, 22, '#2A2A5E'); band(74, 18, '#4A3060'); band(92, 12, '#7A3E54'); band(104, 8, '#B85A44'); band(112, 6, '#E0884C');
    b.fillStyle = '#FFE0A0'; E.disc(b, 340 + o, 108 + o, 12, 1); b.fillStyle = '#FFF4D8'; E.disc(b, 338 + o, 106 + o, 7, 1);
    band(116, 56, '#18457A'); b.fillStyle = '#2A6A9A'; for (i = 0; i < 40; i++) b.fillRect((i * 37) % (W + 16), 120 + o + (i * 5) % 28, 6 + (i % 3) * 3, 1);
    b.fillStyle = '#E0884C'; for (i = 0; i < 14; i++) b.fillRect(318 + o + (i * 13) % 50 - 10, 120 + o + i * 2, 4 + (i % 3) * 3, 1);
    b.fillStyle = '#141A44'; for (x = 0; x < 150; x++) { var hh = R(6 + 4 * Math.sin(x * 0.05) + 2 * Math.sin(x * 0.19)); b.fillRect(x + o, 116 + o - hh, 1, hh); }
    // mast + furled sail on the left (from the swarm deck dress)
    b.fillStyle = '#4A2E1A'; b.fillRect(18 + o, 0, 6, 160); b.fillStyle = '#7A4E2C'; b.fillRect(19 + o, 0, 1, 160);
    b.fillStyle = '#4A2E1A'; b.fillRect(o - 8, 14 + o, 64, 3); for (x = 0; x < 56; x++) { var bot = R(70 + 5 * Math.sin(x / 56 * Math.PI)); b.fillStyle = x > 46 ? '#A8946C' : (x % 14 === 7 ? '#8C7A58' : '#D8C8A0'); b.fillRect(x + o - 8, 17 + o, 1, bot - 17); b.fillStyle = '#A8946C'; b.fillRect(x + o - 8, bot + o - 3, 1, 3); }
    // the rail (bulwark + posts) and the deck
    b.fillStyle = '#4A2E1A'; b.fillRect(0, RAIL_TOP + o, W + 16, 4); b.fillStyle = '#8A5A34'; b.fillRect(0, RAIL_TOP + o, W + 16, 1);
    b.fillStyle = '#6B4428'; for (i = 0; i < W + 16; i += 24) b.fillRect(i, RAIL_TOP + 4 + o, 4, 10);
    b.fillStyle = '#4A2E1A'; b.fillRect(0, RAIL_TOP + 14 + o, W + 16, 8); b.fillStyle = '#5A3A22'; b.fillRect(0, RAIL_TOP + 16 + o, W + 16, 1);
    band(DECK_TOP, 80, '#6B4428'); band(DECK_TOP, 2, '#8A5A34'); b.fillStyle = '#4A2E1A'; for (i = 0; i < 10; i++) b.fillRect(0, DECK_TOP + 8 + o + i * 7, W + 16, 1); for (i = 0; i < 70; i++) b.fillRect((i * 53) % (W + 16), DECK_TOP + 8 + o + (i % 10) * 7, 1, 7);
    // a warm light pool where the fight is (solid)
    b.fillStyle = '#7A4E2C'; ell(b, 200 + o, GY + o + 2, 150, 10); b.fillStyle = '#86562F'; ell(b, 180 + o, GY + o + 2, 90, 6);
    // lanterns on the posts
    [72, 264, 408].forEach(function (lx) { b.fillStyle = COL.ink; b.fillRect(lx + o, RAIL_TOP - 8 + o, 1, 4); b.fillRect(lx - 3 + o, RAIL_TOP - 5 + o, 7, 8); b.fillStyle = '#FFB03C'; b.fillRect(lx - 2 + o, RAIL_TOP - 4 + o, 5, 6); b.fillStyle = '#FFF4D8'; b.fillRect(lx - 1 + o, RAIL_TOP - 3 + o, 3, 3); });
    b.fillStyle = '#E8D8A8'; for (i = 0; i < 22; i++) b.fillRect((i * 71 + 13) % (W + 16), 4 + (i * 17) % 48, 1, 1);
    BG = c; return c;
  }
  function ell(X, cx, cy, rx, ry) { cx = R(cx); cy = R(cy); for (var dy = -ry; dy <= ry; dy++) { var w = R(rx * Math.sqrt(Math.max(0, 1 - dy * dy / ((ry + 0.5) * (ry + 0.5))))); if (w > 0) X.fillRect(cx - w, cy + dy, 2 * w + 1, 1); } }

  /* ------------------------------------------------------------ sprite helpers */
  var TOP = {}, LEN = {};
  function topOf(h) { if (TOP[h.id] !== undefined) return TOP[h.id]; var c = E.spr(h, 'idle', 0, true), d = c.getContext('2d').getImageData(0, 0, 200, 150).data, y, x, top = 130;
    outer: for (y = 0; y < 150; y++) for (x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 60) { top = y; break outer; } TOP[h.id] = 130 - top; return TOP[h.id]; }
  function alen(h, an) { var k = h.id + '|' + an; if (LEN[k] === undefined) LEN[k] = Math.max(1, window.PEOPLE.len(h, an)); return LEN[k]; }
  function tk(h, an, ms, per, loop) { var n = alen(h, an), t = Math.floor(Math.max(0, ms) / (per || 80)); return loop ? t % n : Math.min(n - 1, t); }
  function fig(X, h, o) { E.fig(X, h, { anim: o.anim, tick: o.tick, x: o.x, y: o.y, flip: o.flip, trail: o.trail, sx: o.sx, sy: o.sy, rot: o.rot, mode: o.mode || '', clipY: o.clipY, outline: o.outline }); }

  /* ------------------------------------------------------------ role icons: 7 x 7 pixel pictures at the left end of every bar (a picture, not a word) */
  var ICON = {
    shield: ['  ###  ', ' #ooo# ', '#ooooo#', '#ooooo#', ' #ooo# ', '  #o#  ', '   #   ', '#9AA6B8'],
    bow: ['  ##   ', ' #  #  ', '#    # ', 'ooooooo', '#    # ', ' #  #  ', '  ##   ', '#FF7A5A'],
    bomb: ['    #o ', '   #   ', ' ###   ', '#ooo#  ', '#ooo#  ', '#ooo#  ', ' ###   ', '#A8A0B8'],
    cross: ['  ###  ', '  #o#  ', '###o###', '#ooooo#', '###o###', '  #o#  ', '  ###  ', '#3FBF5F'],
    crate: ['#######', '#o#o#o#', '##ooo##', '#oo#oo#', '##ooo##', '#o#o#o#', '#######', '#C98A1C'],
    drum: [' ##### ', '#ooooo#', '#######', '#o#o#o#', '#o#o#o#', '#######', '       ', '#E8402C'],
    sack: ['  ###  ', '   #   ', ' #ooo# ', '#ooooo#', '#ooooo#', '#ooooo#', ' ##### ', '#C9A87C'],
    coin: ['  ###  ', ' #ooo# ', '#oo#oo#', '#oo#oo#', '#oo#oo#', ' #ooo# ', '  ###  ', '#FFD23C'],
    bolt: ['   ### ', '  #oo# ', ' #oo#  ', '#ooooo#', '  #oo# ', ' #oo#  ', ' ##    ', '#FFB03C'],
    lamp: ['   #   ', '  ###  ', ' #ooo# ', ' #ooo# ', ' #ooo# ', '  ###  ', '   #   ', '#FFF4A0'],
    gear: [' # # # ', '#######', ' #o#o# ', '##ooo##', ' #o#o# ', '#######', ' # # # ', '#E0A630'],
    skull: [' ##### ', '#ooooo#', '#o#o#o#', '#ooooo#', ' #o#o# ', ' ##### ', '       ', '#C9A0FF'],
    ghost: [' ##### ', '#ooooo#', '#o#o#o#', '#ooooo#', '#ooooo#', '#o#o#o#', '# # # #', '#9FE8FF'],
    split: ['##   ##', '#o# #o#', '#oo#oo#', ' #ooo# ', '#oo#oo#', '#o# #o#', '##   ##', '#5FD4C8'],
    flag: ['#      ', '###### ', '#ooooo#', '#ooooo#', '###### ', '#      ', '#      ', '#C9A0FF'],
    chest: [' ##### ', '#ooooo#', '#######', '#oo#oo#', '#ooooo#', '#######', '       ', '#C98A1C'],
    rage: ['#  #  #', '#o #o #', ' #o#o# ', ' #ooo# ', '#ooooo#', ' ##### ', '       ', '#FF2E63'],
    fist: ['       ', ' ####  ', '#oooo# ', '#ooooo#', '#ooooo#', ' ##### ', '       ', '#C9A87C']
  };
  function icon(X, name, x, y) { var ic = ICON[name]; if (!ic) return; x = R(x); y = R(y); for (var r = 0; r < 7; r++) for (var q = 0; q < 7; q++) { var ch = ic[r][q]; if (ch === ' ') continue; X.fillStyle = ch === '#' ? COL.ink : ic[7]; X.fillRect(x + q, y + r, 1, 1); } }

  /* ------------------------------------------------------------ the world */
  function World(item, manual) { this.item = item; this.manual = !!manual; this.reset(); }
  var WP = World.prototype;
  WP.reset = function () {
    var it = this.item;
    this.t = 0; this.rt = 0; this.rnd = E.rng(it.seed || 11); this.stop = 0; this.shA = 0; this.shT = 0; this.shD = 1; this.edge = 0; this.edgeT = 0; this.flashT = -1e9;
    this.foes = []; this.proj = []; this.fx = []; this.nums = []; this.words = []; this.coins = []; this.timers = []; this.pending = 0; this.uid = 0;
    this.coinN = it.coinStart || 0; this.coinBump = -1e9; this.kills = 0; this.taken = 0; this.dealt = 0; this.healed = 0; this.blocked = 0; this.waveN = 0; this.clearT = null;
    this.marks = {}; this.log = []; this.focus = null; this.streak = 0; this.streakT = -1e9; this.dark = 0; this.missRate = 0; this.lastHeroNum = null; this.named = {};
    this.hero = { h: E.hero, x: HX, base: HX, y: GY, hp: KN.heroMax, max: KN.heroMax, ghost: KN.heroMax, ghostT: 0, atkCd: 350, swing: null, nSwing: 0, card: 0.3, shot: null, cardT: -1e9,
      hurtT: -1e9, tier: 0, down: 0, downT: 0, kb: 0, moving: 0, lastFlinch: -1e9, slow: 1, sw: false };
    if (it.setup) it.setup(this);
    this.nextWave();
  };
  WP.mark = function (k) { if (this.marks[k] === undefined) this.marks[k] = Math.round(this.rt); this.log.push([Math.round(this.rt), k]); };
  WP.at = function (ms, fn) { this.timers.push({ t: this.t + ms, fn: fn }); };
  WP.later = function (ms, spec) { var w = this; w.pending++; w.at(ms, function () { w.pending--; w.spawn(spec); }); };
  WP.nextWave = function () { this.waveN++; this.clearT = null; if (this.item.wave) this.item.wave(this, this.waveN); };
  WP.alive = function () { return this.foes.filter(function (f) { return !f.dead && !f.gone; }); };
  WP.spawn = function (s) {
    var T = KN.T[s.tier || 'regular'], f = { uid: ++this.uid, born: this.t, sa: 0, st: 'enter', atkCd: (s.firstAt !== undefined ? s.firstAt : 400 + this.rnd() * 500), kb: 0, hitT: -1e9, stun: 0, settled: false, dead: false, gone: false, flags: {} }, k;
    for (k in T) f[k] = T[k]; for (k in s) f[k] = s[k];
    f.h = E.foeH(s.id); f.max = f.hp; f.ghost = f.hp; f.ghostT = 0; f.gmax = f.guard || 0; f.guard = f.guard || 0; if (f.tier !== 'elite' && s.guard === undefined) { f.guard = 0; f.gmax = 0; }
    f.y = GY + (s.dy !== undefined ? s.dy : 0); f.x = s.x0 !== undefined ? s.x0 : W + 14; f.row = s.row || 'front'; f.top = s.top || topOf(f.h);
    this.foes.push(f); if (f.word && !this.named[f.word]) { this.named[f.word] = 1; this.say(f.x0 !== undefined ? f.x0 : W - 40, f.y - f.top - 16, f.word, { col: f.wordCol || '#FFD23C', size: 40, life: 1100, follow: f }); }
    if (f.onSpawn) f.onSpawn(this, f); return f;
  };
  /* text: numbers (pixel digits on the art layer) and words (Jersey on the 1280 layer) */
  WP.num = function (x, y, v, o) { o = o || {}; var n = { x: x, y: y, v: String(v), s: o.s || 2, col: o.col || COL.pale, shade: o.shade || null, t0: this.t, life: o.life || 700, plate: o.plate, rise: o.rise === undefined ? 10 : o.rise, key: o.key, val: o.val }; this.nums.push(n); return n; };
  WP.say = function (x, y, text, o) { o = o || {}; var wd = { x: x, y: y, text: text, col: o.col || '#FFD23C', sh: o.sh || COL.ink, size: o.size || 30, t0: this.t, life: o.life || 700, follow: o.follow, rise: o.rise || 0, plate: o.plate }; this.words.push(wd); return wd; };
  WP.shake = function (a, d) { if (a >= this.shA * Math.max(0, 1 - (this.t - this.shT) / this.shD)) { this.shA = a; this.shT = this.t; this.shD = d || 200; } };
  WP.fxAdd = function (o) { o.t0 = this.t; this.fx.push(o); return o; };
  WP.coinsAt = function (x, y, n, o) { o = o || {}; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (this.rnd() - 0.5) * 2.2; var sp = 60 + this.rnd() * 90; this.coins.push({ x: x, y: y, vx: Math.cos(a) * sp * (o.dir || 1), vy: Math.sin(a) * sp - 40, gy: GY + 2 + this.rnd() * 8, t0: this.t, st: 'fall', wait: (o.wait || 520) + i * 25, big: o.big }); } };

  /* ------------------------------------------------------------ damage to an enemy: o = { src: 'basic'|'card'|'blast'|..., crit, dmg } */
  WP.hurt = function (f, dmg, o) {
    o = o || {}; if (!f || f.dead) return 0; o.dmg = dmg; var w = this;
    if (f.onHit && f.onHit(w, f, o) === false) return 0; dmg = Math.max(0, Math.round(o.dmg));
    var hx = f.x - 4, hy = f.y - f.top * 0.55;
    if (f.guard > 0 && !o.pierce) {           // GUARD: a steel layer over the bar; basics chip it at 50 %, cards at 150 %; nothing reaches the HP
      var gd = Math.round(dmg * (o.src === 'card' ? 1.5 : o.src === 'basic' ? 0.5 : 1)); f.guard = Math.max(0, f.guard - gd); f.hitT = w.t; f.kb += 1;
      w.num(hx + 6, f.y - f.top - 12, gd, { s: o.src === 'card' ? 3 : 2, col: STEELL, shade: STEEL, life: 520 });
      w.fxAdd({ type: 'star', x: hx, y: hy, L: o.src === 'card' ? 14 : 7, col: STEELL, life: 120 }); if (o.src === 'basic' && w.rnd() < 0.5) w.say(f.x, f.y - f.top - 26, 'CLANG', { col: STEELL, size: 26, life: 380 });
      if (f.guard <= 0) { f.stun = f.breakMs || 2600; f.st = 'stun'; f.sa = 0; f.broken = w.t; w.say(f.x, f.y - f.top - 30, 'BREAK!', { col: '#FFD23C', size: 56, life: 1000, plate: VIO.m }); w.stop = Math.max(w.stop, 110); w.shake(4, 260); w.mark('break');
        w.fxAdd({ type: 'shards', x: f.x, y: f.y - f.top - 6, life: 600, seed: f.uid }); }
      return gd;
    }
    if (f.stun > 0 && f.broken !== undefined && f.tier === 'elite') dmg = Math.round(dmg * 1.5);
    if (f.open && w.t < f.open) dmg = Math.round(dmg * 2);
    var before = f.hp; f.hp -= dmg; f.hitT = w.t; w.dealt += Math.min(before, dmg); if (f.ghostT < w.t - 350 || f.ghost < before) f.ghostT = w.t; if (f.ghost < before) f.ghost = before;
    if (!f.noKb) f.kb += o.src === 'card' ? 8 : o.crit ? 5 : 3;
    var col = COL.pale, shade = null, s = 2, plate = null;
    if (o.src === 'card') { col = KN.cardCol; shade = '#2A6FB0'; s = 3; } if (o.crit) { col = '#FFD23C'; shade = '#FF8A2C'; s += 1; plate = 'crit'; }
    if (o.src === 'blast') { col = '#FFB03C'; shade = RED; s = 3; } if (o.col) { col = o.col; shade = o.shade || null; }
    w.num(hx + 6 + (w.rnd() - 0.5) * 6, f.y - f.top - 10, dmg, { s: s, col: col, shade: shade, plate: plate, life: o.src === 'card' ? 820 : 640 });
    w.fxAdd({ type: 'star', x: hx, y: hy, L: o.src === 'card' ? 16 : o.crit ? 11 : 7, col: o.src === 'card' ? KN.cardCol : '#FFD23C', life: o.src === 'card' ? 160 : 110 });
    if (o.crit && o.src !== 'card') w.stop = Math.max(w.stop, 45);
    if (f.hp <= 0) w.kill(f, o);
    return dmg;
  };
  WP.kill = function (f, o) {
    var w = this; o = o || {}; if (f.dead) return; f.over = Math.max(0, -f.hp); f.hp = 0; f.dead = true; f.deadT = w.t; f.st = 'dead';
    var dk = o.death || f.death || 'over'; f.dk = dk; f.dx = f.x; f.dy = f.y; f.vx = (o.src === 'card' ? 150 : 100) + w.rnd() * 60; f.vy = (f.tier === 'elite' ? -260 : -320) - w.rnd() * 60; f.up = true;
    w.kills++; if (w.t - w.streakT < 1400) w.streak++; else w.streak = 1; w.streakT = w.t;
    if (w.streak >= 3) w.say(w.hero.x + 4, GY - 92, 'x' + w.streak, { col: '#FFD23C', size: 34 + Math.min(20, w.streak * 2), life: 650 });
    if (f.coins && !o.noCoins) w.coinsAt(f.x, f.y - 20, f.coins * (o.coinMul || 1), { big: f.tier === 'elite', wait: f.coinWait });
    if (f.onDeath) f.onDeath(w, f, o);
    if (f.focus || w.focus === f) w.focus = null;
  };

  /* ------------------------------------------------------------ damage to the captain, by size (the p3 feedback ladder, so both lanes speak alike) */
  WP.hitHero = function (dmg, f, o) {
    o = o || {}; var w = this, h = w.hero; if (w.item.heroHit) { var r = w.item.heroHit(w, dmg, f, o); if (r === false) return 0; if (typeof r === 'number') dmg = r; }
    dmg = Math.round(dmg); if (dmg <= 0) return 0; var share = dmg / h.max, tier = share < KN.tier.chip ? 1 : share < KN.tier.light ? 2 : share < KN.tier.heavy ? 3 : 4;
    var before = h.hp; h.hp = Math.max(0, h.hp - dmg); w.taken += dmg; if (h.ghostT < w.t - 400) h.ghostT = w.t; if (h.ghost < before) h.ghost = before;
    var ln = w.lastHeroNum; if (ln && w.t - ln.t0 < 260 && ln.val !== undefined && tier < 3) { ln.val += dmg; ln.v = String(ln.val); ln.t0 = w.t - 40; }
    else w.lastHeroNum = w.num(h.x - 22 - w.rnd() * 6, GY - 70 + (tier >= 3 ? -4 : 0), dmg, { s: tier >= 4 ? 4 : tier >= 3 ? 3 : 2, col: tier >= 3 ? '#FF5A4A' : REDL, shade: REDD, plate: tier >= 3 ? 'dark' : null, life: tier >= 3 ? 900 : 650, val: dmg });
    if (tier >= 2 && w.t - h.lastFlinch > 260) { h.hurtT = w.t; h.tier = tier; h.lastFlinch = w.t; h.kb -= tier >= 3 ? 6 : 2; }
    if (tier === 3) { w.shake(2, 160); w.stop = Math.max(w.stop, 40); w.edge = 0.6; w.edgeT = w.t; }
    if (tier === 4) { w.shake(5, 300); w.stop = Math.max(w.stop, 110); w.edge = 1; w.edgeT = w.t; h.down = 1100; h.downT = w.t; h.kb -= 18; h.swing = null; }
    if (h.hp <= h.max * KN.secondWindAt) { var w2 = w; w.at(300, function () { if (w2.hero.hp <= w2.hero.max * KN.secondWindAt) { w2.hero.hp = Math.round(w2.hero.max * KN.secondWindTo); w2.say(w2.hero.x, GY - 96, 'SECOND WIND', { col: GRNL, size: 40, life: 1000 }); w2.mark('secondwind'); } }); }
    return dmg;
  };
  WP.healFoe = function (f, n, from) { if (!f || f.dead) return 0; var g = Math.min(n, f.max - f.hp); if (g <= 0) return 0; f.hp += g; f.healT = this.t; this.healed += g; this.num(f.x + 2, f.y - f.top - 12, '+' + g, { s: 2, col: GRNL, shade: GRN, life: 620 }); return g; };

  /* ------------------------------------------------------------ targeting */
  WP.inReach = function (f) { var d = f.x - this.hero.x; return d > -26 && d < KN.reach; };
  WP.targetable = function (f) { return !f.dead && !f.gone && !f.untarget && f.x < W - 6 && f.x > 4; };
  WP.basicTarget = function () { var w = this, best = null; if (w.focus && w.targetable(w.focus) && w.inReach(w.focus)) return w.focus;
    w.foes.forEach(function (f) { if (!w.targetable(f) || !w.inReach(f)) return; if (f.blocks && !best) { best = f; return; } if (!best || (!best.blocks && f.x < best.x)) best = f; }); return best; };
  WP.cardTarget = function () { var w = this; if (w.focus && w.targetable(w.focus)) return w.focus; if (w.item.cardPick) { var p = w.item.cardPick(w); if (p !== undefined) return p; }
    var best = null, bs = -1e9; w.foes.forEach(function (f) { if (!w.targetable(f)) return; var s = (f.prio || 0) * 1000 + (1 - f.hp / f.max) * 100 - f.x * 0.01; if (s > bs) { bs = s; best = f; } }); return best; };
  WP.fireCard = function (tgt) { var w = this, h = w.hero; tgt = tgt || w.cardTarget(); if (!tgt || h.card < 1 || h.shot || h.down > 0) return false;
    if (tgt.cardOk && !tgt.cardOk(w, tgt)) { h.held = w.t; return false; }
    h.card = 0; h.cardT = w.t; var d = Math.abs(tgt.x - h.x); h.shot = { t0: w.t, tgt: tgt, x0: h.x + 16, y0: GY - 30, dur: 120 + d * 0.5 }; w.mark('card'); return true; };

  /* ------------------------------------------------------------ the step */
  WP.step = function (dt) {
    var w = this; dt = dt || STEP; w.rt += dt;
    if (w.stop > 0) { w.stop -= dt; return; }
    w.t += dt; var t = w.t, h = w.hero, i;
    for (i = 0; i < w.timers.length; i++) { var tm = w.timers[i]; if (t >= tm.t) { w.timers.splice(i--, 1); tm.fn(); } }
    if (w.item.tick) w.item.tick(w, dt);
    /* front-row slots, in arrival order, relative to the captain */
    var fr = w.foes.filter(function (f) { return !f.dead && !f.gone && f.row === 'front' && !f.free; }).sort(function (a, b) { return a.uid - b.uid; });
    fr.forEach(function (f, k) { f.slot = k; f.tx = h.x + 48 + k * (f.gap || 26) + (f.dxSlot || 0); });
    w.foes.forEach(function (f) { if (f.row === 'back' && !f.free) { f.slot = 9; f.tx = f.homeX || 370; } });
    for (i = 0; i < w.foes.length; i++) w.think(w.foes[i], dt);
    w.heroStep(dt);
    /* projectiles */
    for (i = 0; i < w.proj.length; i++) { var p = w.proj[i], a = t - p.t0; if (a >= p.dur) { w.proj.splice(i--, 1); if (p.hit) p.hit(w, p); } }
    /* coins */
    w.coins.forEach(function (c) { var a = t - c.t0;
      if (c.st === 'fall') { c.vy += 700 * dt / 1000; c.x += c.vx * dt / 1000; c.y += c.vy * dt / 1000; if (c.y >= c.gy) { c.y = c.gy; if (Math.abs(c.vy) > 80) { c.vy = -c.vy * 0.35; c.vx *= 0.6; } else { c.vy = 0; c.vx = 0; c.st = 'ground'; c.gt = t; } } if (a > c.wait + 300 && c.st === 'fall') { c.st = 'ground'; c.gt = t; } }
      else if (c.st === 'ground') { if (t - c.t0 > c.wait) { c.st = 'fly'; c.ft = t; c.fx0 = c.x; c.fy0 = c.y; } }
      else if (c.st === 'fly') { var q = (t - c.ft) / 420; if (q >= 1) { c.st = 'done'; w.coinN += c.big ? 2 : 1; w.coinBump = t; } else { c.x = lerp(c.fx0, W - 30, ei(q)); c.y = lerp(c.fy0, 10, ei(q)) - Math.sin(q * Math.PI) * 24; } }
      else if (c.st === 'grab' && c.by) { var q2 = clamp((t - c.gt) / 260, 0, 1); c.x = lerp(c.x, c.by.x - 4, q2); c.y = lerp(c.y, c.by.y - 26, q2); if (q2 >= 1) { c.st = 'done'; c.by.sack = (c.by.sack || 0) + 1; } } });
    w.coins = w.coins.filter(function (c) { return c.st !== 'done'; });
    w.fx = w.fx.filter(function (f) { return t - f.t0 < (f.life || 300); });
    w.nums = w.nums.filter(function (n) { return t - n.t0 < n.life; });
    w.words = w.words.filter(function (n) { return t - n.t0 < n.life; });
    w.foes = w.foes.filter(function (f) { return !(f.dead && t - f.deadT > 2600) && !f.gone; });
    /* the wave */
    if (!w.alive().length && !w.pending) { if (w.clearT === null) w.clearT = t; else if (t - w.clearT > (w.item.gapMs || 900)) { var heal = Math.round(h.max * KN.waveHeal); if (h.hp < h.max) { var g = Math.min(heal, h.max - h.hp); h.hp += g; w.num(h.x - 8, GY - 76, '+' + g, { s: 2, col: GRNL, shade: GRN }); } w.nextWave(); } }
    else w.clearT = null;
  };

  /* the generic enemy brain: walk to its slot, wait its turn, wind up (telegraph), strike, recover. Ranged: the same from the back row with a shot */
  WP.think = function (f, dt) {
    var w = this, t = w.t; f.sa += dt; f.kb *= Math.pow(0.0001, dt / 1000 * 1.2);
    if (f.ghostT && t - f.ghostT > 380) f.ghost = Math.max(f.hp, f.ghost - f.max * 1.4 * dt / 1000); if (f.ghost < f.hp) f.ghost = f.hp;
    if (f.dead) { w.deathStep(f, dt); return; }
    if (f.think && f.think(w, f, dt) === true) return;
    if (f.stun > 0) { f.stun -= dt; if (f.stun <= 0) { f.st = 'ready'; f.sa = 0; f.atkCd = 500; if (f.broken !== undefined && f.gmax) { f.guard = Math.round(f.gmax * (f.reguard || 0.5)); } } else { f.st = 'stun'; return; } }
    var spd = (f.speed || 60) * (f.haste || 1), dx = f.tx - f.x;
    if (Math.abs(dx) > 1) { f.x += Math.sign(dx) * Math.min(Math.abs(dx), spd * dt / 1000); f.moving = 1; if (f.st === 'enter' || f.st === 'ready') { /* keep */ } }
    else { f.moving = 0; if (!f.settled) { f.settled = true; if (f.st === 'enter') { f.st = 'ready'; f.sa = 0; } } }
    if (!f.dmg) return;
    var canHit = f.settled && (f.ranged ? true : (f.slot < (f.lanes || KN.lanes) && Math.abs(dx) < 6));
    if (f.st === 'ready' || f.st === 'enter') { if (canHit) { f.atkCd -= dt * (f.haste || 1); if (f.atkCd <= 0) { f.st = 'wind'; f.sa = 0; } } }
    else if (f.st === 'wind') { if (f.sa >= f.wind / (f.haste || 1)) { f.st = 'strike'; f.sa = 0; if (f.ranged) w.shoot(f); else { var dm = typeof f.dmg === 'function' ? f.dmg(w, f) : f.dmg; if (f.onStrike) f.onStrike(w, f); w.hitHero(dm, f, { melee: true }); } } }
    else if (f.st === 'strike') { if (f.sa >= 200) { f.st = 'ready'; f.sa = 0; f.atkCd = (f.every || 1600) - f.wind; } }
  };
  WP.shoot = function (f) { var w = this, h = w.hero, x0 = f.x - 12, y0 = f.y - f.top * 0.6, d = Math.abs(x0 - h.x);
    w.proj.push({ kind: f.shot || 'ball', t0: w.t, dur: 90 + d * 0.9, x0: x0, y0: y0, x1: h.x + 4, y1: GY - 32, arc: f.shot === 'arrow' ? 18 : 0, hit: function (w2) { w2.hitHero(typeof f.dmg === 'function' ? f.dmg(w2, f) : f.dmg, f, { ranged: true }); w2.fxAdd({ type: 'star', x: h.x + 4, y: GY - 32, L: 6, col: REDL, life: 100 }); } });
    w.fxAdd({ type: 'puff', x: x0 - 4, y: y0, n: 5, r: 6, seed: w.t | 0, life: 260 }); };
  WP.deathStep = function (f, dt) {
    var w = this, s = dt / 1000;
    if (f.dk === 'over') { f.vy += 900 * s; f.dx += f.vx * s; f.dy += f.vy * s; if (f.vy > 0) f.up = false;
      if (!f.up && f.dy > RAIL_TOP + 26 && !f.splashed) { f.splashed = true; w.fxAdd({ type: 'splash', x: f.dx - 4, y: RAIL_TOP + 2, life: 560, back: true }); } }
    else if (f.dk === 'pop') { /* drawn as a squash + parts */ }
  };

  /* the captain's brain */
  WP.heroStep = function (dt) {
    var w = this, h = w.hero, t = w.t;
    if (t - h.ghostT > 420) h.ghost = Math.max(h.hp, h.ghost - h.max * 0.5 * dt / 1000); if (h.ghost < h.hp) h.ghost = h.hp;
    h.kb *= Math.pow(0.001, dt / 1000 * 1.5);
    h.card = Math.min(1, h.card + dt / KN.cardEvery * (w.item.cardRate || 1));
    if (h.down > 0) { h.down -= dt; return; }
    /* the card shot in flight */
    if (h.shot) { var sh = h.shot; if (t - sh.t0 >= sh.dur) { var tg = sh.tgt; if (tg.dead) tg = w.cardTarget(); h.shot = null;
        if (tg) { var dmg = KN.cardDmg[0] + Math.floor(w.rnd() * (KN.cardDmg[1] - KN.cardDmg[0])), cr = w.rnd() < KN.crit; if (cr) dmg *= KN.critMul;
          var wasWind = tg.st === 'wind'; w.hurt(tg, dmg, { src: 'card', crit: cr }); w.stop = Math.max(w.stop, 70); w.shake(3, 180); w.fxAdd({ type: 'ring', x: tg.x - 4, y: tg.y - tg.top * 0.55, r0: 4, r1: 26, th: 3, col: KN.cardCol, life: 260 });
          if (wasWind && tg.interrupt && !tg.dead) { tg.st = 'stun'; tg.stun = tg.interrupt; tg.sa = 0; w.say(tg.x, tg.y - tg.top - 30, 'STOPPED!', { col: '#FFD23C', size: 44, life: 900 }); w.mark('interrupt'); } } } }
    else if (h.card >= 1 && !w.manual) w.fireCard();
    /* move: stay home unless only far enemies are left */
    var tgt = w.basicTarget(), want = h.base;
    if (!tgt) { var near = null; w.foes.forEach(function (f) { if (w.targetable(f) && f.settled && (!near || f.x < near.x)) near = f; }); var walking = w.foes.some(function (f) { return !f.dead && !f.settled && f.row === 'front'; });
      if (near && !walking && near.x - h.base > KN.reach) want = near.x - 42; }
    if (w.item.heroWant) { var ww = w.item.heroWant(w); if (ww !== undefined) want = ww; }
    var dx = want - h.x; if (Math.abs(dx) > 1) { var sp = Math.abs(dx) > 40 ? 260 : 110; h.x += Math.sign(dx) * Math.min(Math.abs(dx), sp * dt / 1000); h.moving = Math.abs(dx) > 40 ? 2 : 1; h.flip = dx < 0 && Math.abs(dx) > 40; } else { h.moving = 0; h.flip = false; }
    /* basic swing */
    if (h.swing) { var a = t - h.swing.t0; if (!h.swing.done && a >= 90) { h.swing.done = true; var tg2 = h.swing.tgt; if (tg2 && !tg2.dead && w.inReach(tg2)) {
          var d2 = KN.heroDmg[0] + Math.floor(w.rnd() * (KN.heroDmg[1] - KN.heroDmg[0] + 1)), c2 = w.rnd() < KN.crit; if (c2) d2 *= KN.critMul;
          if (w.missRate && w.rnd() < w.missRate) { w.say(tg2.x, tg2.y - tg2.top - 20, 'MISS', { col: '#8E9CBC', size: 28, life: 450 }); w.fxAdd({ type: 'arc', x: tg2.x - 8, y: GY - 30, life: 140 }); }
          else w.hurt(tg2, d2, { src: 'basic', crit: c2 }); } }
      if (a >= 300) h.swing = null; }
    h.atkCd -= dt; if (!h.swing && !h.shot && tgt && h.atkCd <= 0 && h.moving < 2) { h.swing = { t0: t, tgt: tgt, k: ['a', 'b', 'c'][h.nSwing++ % 3] }; h.atkCd = KN.heroEvery * (h.slow || 1); }
  };

  /* ------------------------------------------------------------ drawing */
  function heroPose(w) {
    var h = w.hero, t = w.t, x = R(h.x + h.kb), tr = E.TRAIL;
    if (h.down > 0) { var a = t - h.downT; if (a < 420) return { anim: 'hurt_air', tick: a < 100 ? 0 : 2, x: x, y: GY - R(Math.sin(Math.min(1, a / 420) * Math.PI) * 10) }; if (a < 800) return { anim: 'defeated', tick: 9, x: x, y: GY }; return { anim: 'crouch', tick: 0, x: x, y: GY }; }
    if (h.shot || t - h.cardT < 320) { var a2 = t - h.cardT; return { anim: 'attack', tick: Math.min(alen(h.h, 'attack') - 1, 4 + Math.floor(a2 / 50)), x: x + 4, y: GY, trail: KN.cardCol }; }
    if (h.swing) { var a3 = t - h.swing.t0, an = 'flurry_' + h.swing.k; if (a3 < 60) return { anim: 'crouch', tick: 0, x: x - 2, y: GY, sx: 1.06, sy: 0.94 }; return { anim: an, tick: Math.min(alen(h.h, an) - 1, Math.floor((a3 - 60) / 55)), x: x + 3, y: GY, trail: tr }; }
    if (t - h.hurtT < 200 && h.tier >= 2) return { anim: 'hit', tick: t - h.hurtT < 90 ? 1 : 2, x: x, y: GY };
    if (h.moving === 2) return { anim: 'dash', tick: 0, x: x, y: GY, flip: h.flip };
    if (h.moving === 1) return { anim: 'walkin', tick: tk(h.h, 'walkin', t, 90, true), x: x, y: GY, flip: h.flip };
    return { anim: 'idle', tick: tk(h.h, 'idle', t, 100, true), x: x, y: GY };
  }
  function foePose(w, f) {
    var t = w.t, x = R(f.x + f.kb), p = { x: x, y: f.y, anim: 'idle', tick: tk(f.h, 'idle', t + f.uid * 130, 100, true), flip: true };
    if (f.pose) { var q = f.pose(w, f, p); if (q) return q; }
    if (f.st === 'stun') { p.anim = 'stagger'; p.tick = 0; }
    else if (f.st === 'wind') { p.anim = 'windup'; p.tick = 0; var u = f.sa / (f.wind / (f.haste || 1)); if (u > 0.6) p.x += (Math.floor(t / 45) & 1) ? 1 : -1; p.sx = 1 + 0.06 * u; p.sy = 1 - 0.05 * u; }
    else if (f.st === 'strike') { p.anim = 'attack'; p.tick = Math.min(alen(f.h, 'attack') - 1, 4 + Math.floor(f.sa / 45)); p.trail = f.trail || RED; p.x -= R(6 * Math.sin(Math.min(1, f.sa / 200) * Math.PI)); }
    else if (f.moving) { p.anim = 'walkin'; p.tick = tk(f.h, 'walkin', t + f.uid * 70, 80, true); }
    if (t - f.hitT < 150 && !f.noFlinch && f.st !== 'strike') { p.anim = 'hit'; p.tick = t - f.hitT < 70 ? 1 : 2; }
    if (t - f.hitT < 60) p.mode = 'tint:#FFF4D8:0.45';
    if (f.mode) { var m = f.mode(w, f); if (m !== undefined) p.mode = m; }
    return p;
  }
  function shadow(X, x, y, w) { X.fillStyle = '#3A2214'; ell(X, x - 4, y + 1, w, 1); }
  function bar(X, f, w) {
    var bw = f.bw, bh = f.bh, x = R(f.x + f.kb - 4 - bw / 2), y = R(f.y - f.top - 7 - (f.barDy || 0)), t = w.t;
    if (f.y - f.top < 8) y = 8;
    var gh = f.gmax ? 2 : 0, fin = f.finish && f.hp / f.max <= f.finish;
    X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1 - gh, bw + 2, bh + 2 + gh);
    if (fin && (Math.floor(t / 120) & 1)) { X.fillStyle = '#FFD23C'; X.fillRect(x - 2, y - 2 - gh, bw + 4, bh + 4 + gh); X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1 - gh, bw + 2, bh + 2 + gh); }
    X.fillStyle = '#2A0E14'; X.fillRect(x, y, bw, bh);
    var gw = R(bw * clamp(f.ghost / f.max, 0, 1)), hw = R(bw * clamp(f.hp / f.max, 0, 1));
    X.fillStyle = '#FFE0A0'; X.fillRect(x, y, gw, bh);
    var col = f.barCol || (fin ? '#FFD23C' : RED); if (f.healT && t - f.healT < 200) col = GRNL;
    X.fillStyle = col; X.fillRect(x, y, hw, bh); X.fillStyle = f.barCol ? '#FFF4D8' : (fin ? '#FFF4A0' : REDL); X.fillRect(x, y, hw, 1);
    if (f.tier === 'elite' && !f.gmax) { X.fillStyle = COL.ink; for (var s = 1; s < 4; s++) X.fillRect(x + R(bw * s / 4), y, 1, bh); }
    if (f.gmax) { var gg = R(bw * clamp(f.guard / f.gmax, 0, 1)); X.fillStyle = '#3A4050'; X.fillRect(x, y - gh - 1, bw, gh); X.fillStyle = STEEL; X.fillRect(x, y - gh - 1, gg, gh); X.fillStyle = STEELL; X.fillRect(x, y - gh - 1, gg, 1);
      if (f.stun > 0 && f.broken !== undefined) { X.fillStyle = (Math.floor(t / 100) & 1) ? '#FFD23C' : VIO.l; X.fillRect(x, y - gh - 1, bw, 1); } }
    if (f.icon) icon(X, f.icon, x - 9, y + R(bh / 2) - 3);
    if (f.barExtra) f.barExtra(X, w, f, x, y, bw, bh);
    if (w.focus === f) { X.fillStyle = '#FFD23C'; var ax = R(f.x - 4), ay = y - 9 - gh + (Math.floor(t / 200) & 1); X.fillRect(ax - 3, ay, 7, 1); X.fillRect(ax - 2, ay + 1, 5, 1); X.fillRect(ax - 1, ay + 2, 3, 1); X.fillRect(ax, ay + 3, 1, 1); }
  }
  function heroBar(X, w) { var h = w.hero, bw = 34, x = R(h.x + h.kb - 4 - bw / 2), y = GY - 66; X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, bw + 2, 5); X.fillStyle = '#0E2A18'; X.fillRect(x, y, bw, 3);
    X.fillStyle = '#FFB0A0'; X.fillRect(x, y, R(bw * h.ghost / h.max), 3); var r = h.hp / h.max; X.fillStyle = r > 0.5 ? GRN : r > 0.25 ? '#FFD23C' : RED; X.fillRect(x, y, R(bw * r), 3); X.fillStyle = r > 0.5 ? GRNL : '#FFF4A0'; X.fillRect(x, y, R(bw * r), 1); }
  function drawFx(X, f, w) {
    var a = w.t - f.t0, u = a / (f.life || 300);
    if (f.type === 'star') E.FXT.star(X, f, a, u);
    else if (f.type === 'ring') E.FXT.ring(X, f, a, u);
    else if (f.type === 'puff') E.FXT.puff(X, f, a, u);
    else if (f.type === 'parts') E.FXT.parts(X, f, a, u);
    else if (f.type === 'dust') E.FXT.dust(X, f, a, u);
    else if (f.type === 'crack') E.FXT.crack(X, f, a, u);
    else if (f.type === 'arc') { X.fillStyle = '#C8F4FF'; for (var i = 0; i < 10; i++) { var an = -1.2 + i * 0.25; X.fillRect(R(f.x + Math.cos(an) * 12), R(f.y + Math.sin(an) * 12), 1, 1); } }
    else if (f.type === 'shards') { var rr = E.rng(f.seed || 3); for (var j = 0; j < 10; j++) { var vx = (rr() - 0.5) * 120, vy = -60 - rr() * 80, s = a / 1000; X.fillStyle = j & 1 ? STEEL : STEELL; X.fillRect(R(f.x + vx * s), R(f.y + vy * s + 350 * s * s), 2, 2); } }
    else if (f.type === 'splash') splash(X, f.x, f.y, a);
    else if (f.type === 'boom') boom(X, f.x, f.y, a, f.r || 30);
    else if (f.type === 'thread') { var q = clamp(a / 160, 0, 1); X.fillStyle = f.col || GRNL; for (var k2 = 0; k2 < 24; k2++) { var p = k2 / 24; if (p > q) break; var xx = lerp(f.x0, f.x1, p), yy = lerp(f.y0, f.y1, p) - Math.sin(p * Math.PI) * (f.arc || 14); if (a > 220 && (k2 & 1)) continue; X.fillRect(R(xx), R(yy), 2, 2); } }
    else if (f.draw) f.draw(X, w, a, u);
  }
  function splash(X, x, y, a) { var u = clamp(a / 560, 0, 1), up = Math.sin(Math.min(1, a / 220) * Math.PI / 2), fall = a > 220 ? ei((a - 220) / 340) : 0, hgt = 22 * up * (1 - fall), wid = R(6 + 8 * u);
    for (var dx = -wid; dx <= wid; dx++) { var nx = dx / (wid + 0.5), hh = R(hgt * (0.45 + 0.55 * Math.pow(Math.abs(Math.cos(nx * Math.PI * 1.5)), 4)) * (1 - nx * nx * 0.6)); if (hh < 2) continue; X.fillStyle = COL.ink; X.fillRect(R(x + dx), R(y - hh - 1), 1, 1); X.fillStyle = '#1B4E8A'; X.fillRect(R(x + dx), R(y - hh), 1, hh); X.fillStyle = Math.abs(nx) < 0.55 ? '#9FE8FF' : '#2FA4C8'; X.fillRect(R(x + dx), R(y - hh + 1), 1, Math.max(0, hh - 3)); } }
  function boom(X, x, y, a, r) { var u = clamp(a / 420, 0, 1), rr = R(r * eo(u * 1.4)); if (u < 0.5) { X.fillStyle = '#7A1622'; E.disc(X, x, y, rr + 2, 1); X.fillStyle = '#FF8A2C'; E.disc(X, x, y, rr, 1); X.fillStyle = '#FFB03C'; E.disc(X, x, y, R(rr * 0.7), 1); X.fillStyle = '#FFF4D8'; E.disc(X, x, y, R(rr * 0.35 * (1 - u * 2)), 1); }
    else { X.fillStyle = '#5A5068'; E.disc(X, x, y - (u - 0.5) * 30, R(rr * (1.1 - u)), 1); X.fillStyle = '#857A92'; E.disc(X, x - 4, y - 4 - (u - 0.5) * 34, R(rr * (0.8 - u * 0.6)), 1); } }
  function drawProj(X, p, w) { var q = clamp((w.t - p.t0) / p.dur, 0, 1), x = lerp(p.x0, p.x1, q), y = lerp(p.y0, p.y1, q) - (p.arc || 0) * Math.sin(Math.PI * q);
    if (p.draw) return p.draw(X, w, x, y, q);
    if (p.kind === 'arrow') { var q0 = Math.max(0, q - 0.06), x0 = lerp(p.x0, p.x1, q0), y0 = lerp(p.y0, p.y1, q0) - (p.arc || 0) * Math.sin(Math.PI * q0); X.fillStyle = COL.ink; E.pline(X, x0, y0, x, y, 3); X.fillStyle = '#C9A87C'; E.pline(X, x0, y0, x, y, 1); X.fillStyle = '#E8D8C0'; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); return; }
    for (var i = 4; i >= 0; i--) { var tq = Math.max(0, q - i * 0.05); X.fillStyle = i > 2 ? '#7A1622' : i > 0 ? RED : '#FFB03C'; E.disc(X, lerp(p.x0, p.x1, tq), lerp(p.y0, p.y1, tq) - (p.arc || 0) * Math.sin(Math.PI * tq), i === 0 ? 2 : 1, 1); } }
  function cardShot(X, w) { var sh = w.hero.shot; if (!sh) return; var q = clamp((w.t - sh.t0) / sh.dur, 0, 1), tg = sh.tgt, x1 = tg.x - 6, y1 = tg.y - tg.top * 0.55, x = lerp(sh.x0, x1, eo(q)), y = lerp(sh.y0, y1, eo(q));
    // a big crescent wave in the skill colour (one big shape), with a trail
    for (var k = 3; k >= 0; k--) { var xk = x - k * 7, rr = 14 - k * 2; X.fillStyle = k === 0 ? '#C8F4FF' : k === 1 ? KN.cardCol : '#2A6FB0'; for (var i = -10; i <= 10; i++) { var an = i / 10 * 1.1; X.fillRect(R(xk + Math.cos(an) * rr), R(y + Math.sin(an) * rr * 1.3), k === 0 ? 2 : 2, 2); } }
    X.fillStyle = '#FFF4D8'; X.fillRect(R(x + 12), R(y - 1), 3, 3); }
  function numDraw(X, n, w) { var a = w.t - n.t0, life = n.life; if (a > life - 140 && (Math.floor(a / 40) & 1)) return; var s = n.s + (a < 50 ? 1 : 0), y = n.y - n.rise * eo(a / 160) + (a > 300 ? 0.00012 * (a - 300) * (a - 300) : 0);
    var wd = n.v.length * 4 * s - s; if (n.plate) { X.fillStyle = COL.ink; X.fillRect(R(n.x - wd / 2 - 3), R(y - s * 2.5 - 3), wd + 6, 5 * s + 6); X.fillStyle = n.plate === 'crit' ? '#A3202E' : n.plate === 'dark' ? '#2A0E14' : n.plate; X.fillRect(R(n.x - wd / 2 - 2), R(y - s * 2.5 - 2), wd + 4, 5 * s + 4); }
    E.digits(X, n.v, n.x, y - s * 2.5, s, n.col, n.shade, true); }

  var WC = null, WX = null;
  function render(w, D) {
    if (!WC) { WC = document.createElement('canvas'); WC.width = W; WC.height = H; WX = WC.getContext('2d'); WX.imageSmoothingEnabled = false; }
    var X = WX, t = w.t, it = w.item, i, sa = w.shA * Math.max(0, 1 - (t - w.shT) / w.shD), ox = sa > 0.3 ? R(sa * ((Math.floor(w.rt / 33) & 1) ? 1 : -1)) : 0, oy = sa > 2 ? R(sa * 0.4 * ((Math.floor(w.rt / 66) & 1) ? 1 : -1)) : 0;
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(deck(), -8 + ox, -8 + oy); X.setTransform(1, 0, 0, 1, ox, oy);
    if (it.paint) it.paint(X, w, 'back');
    w.fx.forEach(function (f) { if (f.back) drawFx(X, f, w); });
    w.foes.forEach(function (f) { if (f.dead && f.dk === 'over' && !f.up && !f.splashed) fig(X, f.h, { anim: 'tumble', tick: Math.floor((t - f.deadT) / 60) & 3, x: f.dx, y: f.dy, flip: true }); });
    X.drawImage(deck(), 0, RAIL_TOP + 8, W + 16, DECK_TOP - RAIL_TOP, -8, RAIL_TOP, W + 16, DECK_TOP - RAIL_TOP);   // the rail again, over what fell behind it
    if (it.paint) it.paint(X, w, 'deck');
    var h = w.hero, hp = heroPose(w), list = [];
    shadow(X, hp.x, GY, 12);
    w.foes.forEach(function (f) { if (f.dead || f.hide) return; var p = foePose(w, f); f._p = p; if (f.tier === 'elite' && f.glow !== false) { X.fillStyle = VIO.d; ell(X, p.x - 4, f.y + 1, 19, 2); X.fillStyle = VIO.m; ell(X, p.x - 4, f.y + 1, 12, 1); } else shadow(X, p.x, f.y, f.tier === 'fodder' ? 8 : 11); list.push({ y: f.y, f: f, p: p }); });
    list.push({ y: GY + 0.5, hero: true, p: hp }); list.sort(function (a, b) { return a.y - b.y; });
    list.forEach(function (e) { if (e.hero) { fig(X, h.h, { anim: e.p.anim, tick: e.p.tick, x: e.p.x, y: e.p.y, flip: e.p.flip, trail: e.p.trail || E.TRAIL, sx: e.p.sx, sy: e.p.sy }); return; }
      var f = e.f, p = e.p; if (f.drawBack) f.drawBack(X, w, f, p); if (!f.noFig) fig(X, f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, mode: p.mode, clipY: p.clipY, rot: p.rot });
      if (f.tier === 'elite' && f.glow !== false) { for (var m = 0; m < 6; m++) { var ph = ((t * 0.03 + m * 23) % 50), mx = p.x - 16 + (m * 11) % 28, my = R(f.y - 4 - ph); X.fillStyle = ph > 34 ? VIO.b : VIO.l; X.fillRect(mx, my, 1, ph < 16 ? 2 : 1); } }
      if (f.drawFront) f.drawFront(X, w, f, p); });
    w.foes.forEach(function (f) { if (!f.dead || f.dk !== 'over' || !f.up) return; fig(X, f.h, { anim: 'hurt_air', tick: 2, x: f.dx, y: f.dy, flip: true }); });
    w.foes.forEach(function (f) { if (!f.dead || f.dk !== 'pop') return; var a = t - f.deadT; if (a < 120) { var u = a / 120; fig(X, f.h, { anim: 'hit', tick: 2, x: f.x, y: f.y, flip: true, sx: 1 + u * 0.4, sy: 1 - u * 0.6, mode: 'tint:#FFD23C:0.5' }); } });
    cardShot(X, w);
    w.proj.forEach(function (p) { drawProj(X, p, w); });
    w.fx.forEach(function (f) { if (!f.back) drawFx(X, f, w); });
    /* telegraphs: a red ! over a winding enemy (bigger and blinking at the end) */
    w.foes.forEach(function (f) { if (f.dead || f.hide || f.st !== 'wind' || f.noBang) return; var u = f.sa / (f.wind / (f.haste || 1)), x = R(f.x - 4), y = R(f.y - f.top - 18 - (f.gmax ? 2 : 0) - (f.barDy || 0)); if (u > 0.7 && (Math.floor(t / 60) & 1)) return; E.digits(X, '!', x + 1, y - (u > 0.5 ? 3 : 0), u > 0.5 ? 2 : 1, u > 0.5 ? '#FF5A4A' : '#FFB03C', null, true); });
    if (it.paint) it.paint(X, w, 'front');
    if (it.paint) it.paint(X, w, 'veil');
    w.foes.forEach(function (f) { if (!f.dead && !f.hide && !f.noBar && f.x < W + 10) bar(X, f, w); });
    heroBar(X, w);
    w.coins.forEach(function (c) { var x = R(c.x), y = R(c.y), s = c.big ? 4 : 3; X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, s + 2, s + 2); X.fillStyle = '#C98A1C'; X.fillRect(x, y, s, s); X.fillStyle = '#FFD23C'; X.fillRect(x, y, s - 1, s - 1); if ((Math.floor((t + x * 7) / 160) & 3) === 0) { X.fillStyle = '#FFF4D8'; X.fillRect(x, y, 1, 1); } });
    w.nums.forEach(function (n) { numDraw(X, n, w); });
    X.setTransform(1, 0, 0, 1, 0, 0);
    D.imageSmoothingEnabled = false; D.fillStyle = '#05070F'; D.fillRect(0, 0, 1280, 720); D.drawImage(WC, 0, 0, W, H, 1, 0, W * K, H * K);
    /* the red edge when the captain takes a big hit */
    var ea = w.edge * Math.max(0, 1 - (t - w.edgeT) / 260); if (ea > 0.05) { D.fillStyle = ea > 0.7 ? '#7A1622' : '#A3202E'; var ew = R(10 + 14 * ea); D.fillRect(0, 0, ew, 720); D.fillRect(1280 - ew, 0, ew, 720); D.fillRect(0, 0, 1280, R(ew * 0.6)); D.fillRect(0, 720 - R(ew * 0.6), 1280, R(ew * 0.6)); }
    w.words.forEach(function (wd) { var a = t - wd.t0; if (a > wd.life - 140 && (Math.floor(a / 45) & 1)) return; var fx = wd.follow && !wd.follow.dead ? wd.follow.x : wd.x, sc = a < 70 ? 1.35 - 0.35 * eo(a / 70) : 1; word(D, wd.text, R(fx * K), R((wd.y - wd.rise * eo(a / 300)) * K), R(wd.size * sc), wd.col, wd.sh, wd.plate); });
    hud(D, w);
    if (it.hud) it.hud(D, w);
  }
  function word(D, text, x, y, size, col, sh, plate) {
    D.save(); D.font = size + "px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'middle';
    if (plate) { var tw = D.measureText(text).width + 28; D.fillStyle = COL.ink; D.fillRect(R(x - tw / 2 - 4), R(y - size * 0.55 - 4), R(tw + 8), R(size * 1.1 + 8)); D.fillStyle = plate; D.fillRect(R(x - tw / 2), R(y - size * 0.55), R(tw), R(size * 1.1)); }
    var o = Math.max(3, R(size / 12)); D.fillStyle = COL.ink; [[-o, 0], [o, 0], [0, -o], [0, o], [o, o], [o + 2, o + 2]].forEach(function (d) { D.fillText(text, x + d[0], y + d[1]); });
    D.fillStyle = col; D.fillText(text, x, y); D.restore();
  }
  function hud(D, w) {
    var h = w.hero, t = w.t;
    // WAVE plate, top centre
    D.fillStyle = COL.ink; D.fillRect(560, 8, 160, 52); D.fillStyle = '#131C40'; D.fillRect(564, 12, 152, 44); D.fillStyle = '#C98A1C'; D.fillRect(564, 12, 152, 3);
    word(D, 'WAVE ' + w.waveN, 640, 36, 36, '#FFD23C');
    // coins, top right
    var bump = t - w.coinBump < 120; D.fillStyle = COL.ink; D.fillRect(1104, 10, 164, 48); D.fillStyle = '#131C40'; D.fillRect(1108, 14, 156, 40);
    D.fillStyle = COL.ink; D.fillRect(1116, 20, 28, 28); D.fillStyle = '#C98A1C'; D.fillRect(1118, 22, 24, 24); D.fillStyle = '#FFD23C'; D.fillRect(1118, 22, 20, 20); D.fillStyle = '#FFF4D8'; D.fillRect(1122, 26, 4, 4);
    word(D, String(w.coinN), 1206, 34, bump ? 40 : 34, '#FFD23C');
    // the captain's plate, bottom left
    var r = h.hp / h.max; D.fillStyle = COL.ink; D.fillRect(16, 650, 380, 56); D.fillStyle = '#131C40'; D.fillRect(20, 654, 372, 48);
    D.fillStyle = COL.ink; D.fillRect(28, 682, 356, 14); D.fillStyle = '#0E2A18'; D.fillRect(30, 684, 352, 10); D.fillStyle = '#FFB0A0'; D.fillRect(30, 684, R(352 * h.ghost / h.max), 10);
    D.fillStyle = r > 0.5 ? GRN : r > 0.25 ? '#FFD23C' : RED; D.fillRect(30, 684, R(352 * r), 10); D.fillStyle = r > 0.5 ? GRNL : '#FFF4A0'; D.fillRect(30, 684, R(352 * r), 3);
    word(D, Math.round(h.hp) + ' / ' + h.max, 206, 668, 28, '#FFF4D8');
    // the card tile (skill colour fills up; AUTO fires it, MANUAL waits for a tap on an enemy)
    var cx = 420, cy = 620, cs = 86, full = h.card >= 1, hc = clamp(h.card, 0, 1); D.fillStyle = COL.ink; D.fillRect(cx - 4, cy - 4, cs + 8, cs + 8); D.fillStyle = full ? '#FFD23C' : '#24336A'; D.fillRect(cx - 2, cy - 2, cs + 4, cs + 4);
    D.fillStyle = '#0A1024'; D.fillRect(cx, cy, cs, cs); D.fillStyle = '#2A6FB0'; D.fillRect(cx, cy + R(cs * (1 - hc)), cs, R(cs * hc)); D.fillStyle = KN.cardCol; D.fillRect(cx, cy + R(cs * (1 - hc)), cs, Math.min(6, R(cs * hc)));
    // a crescent picture on the tile
    D.fillStyle = '#E8FCFF'; for (var i = -8; i <= 8; i++) { var an = i / 8 * 1.1; D.fillRect(R(cx + 34 + Math.cos(an) * 26), R(cy + 43 + Math.sin(an) * 30), 8, 8); }
    word(D, w.manual ? (full ? 'TAP' : 'MANUAL') : 'AUTO', cx + cs / 2, cy - 18, 26, w.manual && full ? '#FFD23C' : '#C9D6F0');
    if (w.manual && full && (Math.floor(t / 300) & 1)) { D.fillStyle = '#FFD23C'; D.fillRect(cx - 6, cy - 6, cs + 12, 3); D.fillRect(cx - 6, cy + cs + 3, cs + 12, 3); }
  }

  /* ------------------------------------------------------------ input: a tap on an enemy = FOCUS (gold arrow) and, if the card is full, fire it there */
  function click(w, px, py) { var x = px / K, y = py / K, best = null, bd = 1e9; w.foes.forEach(function (f) { if (!w.targetable(f)) return; var cx = f.x - 4, cy = f.y - f.top / 2, d = Math.abs(x - cx) + Math.abs(y - cy) * 0.6; if (Math.abs(x - cx) < 22 && y > f.y - f.top - 16 && y < f.y + 6 && d < bd) { bd = d; best = f; } });
    if (best) { w.focus = best; if (w.hero.card >= 1) w.fireCard(best); return true; } w.focus = null; return false; }

  /* ------------------------------------------------------------ boot: PEOPLE, the m1 cast + size tiers, the dojo sprites; then warm the kinds an item uses */
  var booted = false;
  function boot(cb) { if (booted) { cb(); return; } window.PEOPLE.ready(function () { window.P7CAST.install(); E.boot(function () { booted = true; cb(); }); }); }
  var WARM = {};
  function warm(ids, done) { var jobs = [], an = ['idle', 'walkin', 'windup', 'attack', 'hit', 'stagger', 'hurt_air', 'tumble'];
    ids.forEach(function (id) { if (WARM[id]) return; WARM[id] = 1; var h = E.foeH(id); topOf(h); an.forEach(function (a) { for (var i = 0; i < alen(h, a); i++) jobs.push([h, a, i, a === 'attack' ? RED : undefined]); }); });
    var i = 0; (function stepW() { var t0 = performance.now(); while (i < jobs.length && performance.now() - t0 < 25) { var j = jobs[i++]; E.spr(j[0], j[1], j[2], true, j[3]); } if (i < jobs.length) setTimeout(stepW, 0); else done(); })(); }

  window.P7K = { KN: KN, W: W, H: H, K: K, GY: GY, HX: HX, RAIL_TOP: RAIL_TOP, DECK_TOP: DECK_TOP, STEP: STEP, World: World, render: render, boot: boot, warm: warm, click: click, icon: icon, ICON: ICON, word: word, ell: ell, fig: fig, tk: tk, alen: alen, topOf: topOf, boom: boom, splash: splash, VIO: VIO, RED: RED, GRN: GRN, GRNL: GRNL, STEEL: STEEL };
})();
