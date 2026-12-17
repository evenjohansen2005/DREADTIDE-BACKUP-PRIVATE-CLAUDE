/* P12 CREW IN COMBAT (parts lane, brief 063): THE KIT. A small LIVE fight on the swarm deck (dojo sprites from ../../dojo/engine.js and the m1 cast,
   loaded, never edited). The fight loop is copied from ../p4-defence/kit.js (itself from p2-bars) into this folder and renamed P12K; nothing outside
   this folder is touched.
   NEW HERE: THE CREW. Mates are bodies in the fight with no buttons:
     m = F.addMate(id, { x, size: 'half'|'full', max, y })   the builder's crewmates (Brakka, Oro, Hale, Quill, Wren, Pim, Tide, Sorrel)
     F.mAct(m, { anim, tick, x, y, ms, front, rot, busy })   a short action (x/y/tick may be fn(u), u 0..1)
     F.mateHit(m, foe, amt, o)                              crew damage: a number in the MATE's colour, counted in F.crewDmg (the plate's proof)
     F.hitMate(m, amt, src)                                 crew get hurt: own green bar, own red number; at 0 KNOCKED OUT, BACK UP after koMs with half
     F.healMate(m, amt), F.say(m, word), F.shot({ x0, y0, tg|x1,y1, dur, arc, col, r, onHit })
   Rules of the lane: allies have GREEN bars, enemies RED; every mate's number is in his own colour; a mate's name pops only while he acts.
   Item hooks (all optional): init, update, onWave, onCard, preCard (700 ms before a card), cardMul(F, foe, amt) -> amt, onKill(F, foe, kind, by),
     onTell(F, boss) (boss slam wind-up), foeTarget(F, foe) -> mate or null, defend(F, ev), heroAt(F) -> x, behind/mid/front/over/hud/heroDraw, tally, chips, when.
   Numbers (brainstorm 31): hero 1,000 HP, basic 40-60 / 0.6 s, crit x2 15 %, card 250-600; fodder 60 / regular 220 / elite 900 / boss 6,000;
   enemy hits 8 / 25 / 60 / 40 + slam 250, x DMG_MUL (1.3 here; items raise it where the crew must have something to save). Mates 240-600 HP.
   window.P12K = { boot, start(item), tick(), step(ms), draw(), F, txt, rect, hbar, CREW, ... } */
(function () {
  'use strict';
  var E = window.DJ, W = 256, H = 144, GY = 126, HX = 96, K = 5, COL = E.COL, R = Math.round, eo = E.eo, lerp = E.lerp, clamp = E.clamp, digits = E.digits;
  var STEP = 1000 / 60, DMG_MUL = 1.3, MT = '#FFB03C';
  var TIERS = {
    fodder: { hp: 60, dmg: 8, every: 1400, wind: 400, coins: 1 },
    regular: { hp: 220, dmg: 25, every: 1600, wind: 550, coins: 2 },
    elite: { hp: 900, guard: 0, dmg: 60, every: 2400, wind: 800, coins: 6 },
    boss: { hp: 6000, segs: 4, dmg: 40, every: 2000, wind: 600, big: 250, bigEvery: 8000, bigWind: 1500, coins: 40 }
  };
  var CREW = {
    wren:   { name: 'WREN',   col: '#C99AE8', sh: '#6A3A8A' },
    brakka: { name: 'BRAKKA', col: '#FF9A6A', sh: '#8A2E14' },
    sorrel: { name: 'SORREL', col: '#FF9AC8', sh: '#8A2A5A' },
    quill:  { name: 'QUILL',  col: '#C8E07A', sh: '#4A6A1A' },
    tide:   { name: 'TIDE',   col: '#FFB0A0', sh: '#8A3A2A' },
    oro:    { name: 'ORO',    col: '#FFB03C', sh: '#8A4A08' },
    hale:   { name: 'HALE',   col: '#8AF0AA', sh: '#1E6A3A' },
    pim:    { name: 'PIM',    col: '#8AD8FF', sh: '#1A5A8A' }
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
    var x0 = R(x - w / 2), fr = Math.max(0, e.hp / e.max), tr = Math.max(fr, Math.min(1, (e.trail === undefined ? e.hp : e.trail) / e.max));
    rect(c, x0 - 1, y - 1, w + 2, h + 2, COL.ink); rect(c, x0, y, w, h, pal.back); rect(c, x0, y, R(w * tr), h, pal.trail); rect(c, x0, y, R(w * fr), h, pal.fill); if (h >= 3) rect(c, x0, y, R(w * fr), 1, pal.hi);
    return x0;
  }
  var GREEN = { fill: COL.grn, hi: COL.grnL, back: '#0E2A18', trail: COL.red };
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
  function topOfImg(c) { var d = c.getContext('2d').getImageData(0, 0, 200, 150).data, y, x; for (y = 0; y < 150; y++) { for (x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3]) break; if (x < 200) break; } return 130 - y; }
  function topOf(h) { if (TOPS[h.id] !== undefined) return TOPS[h.id]; TOPS[h.id] = topOfImg(E.spr(h, 'idle', 0, h !== E.hero, '', '', 0)); return TOPS[h.id]; }

  /* ------------------------------------------------------------ mates: the builder's stage sprites, HALVED like the m5 lane (copied: halve + mspr), or full size */
  var MH = {}, MS = {};
  function mh(id) { return MH[id] || (MH[id] = E.mateH(id)); }
  function halve(src) { var w = src.width / 2, h = src.height / 2, si = src.getContext('2d').getImageData(0, 0, src.width, src.height).data, c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, sw = src.width;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var cnt = 0, dark = -1, best = -1, bestN = 0, cols = [], o;
      for (var k = 0; k < 4; k++) { o = ((2 * y + (k >> 1)) * sw + 2 * x + (k & 1)) * 4; if (si[o + 3] > 100) { cnt++; cols.push(o); if (si[o] + si[o + 1] + si[o + 2] < 140) dark = o; } }
      if (cnt < 2) continue; if (dark >= 0) best = dark; else { for (var i = 0; i < cols.length; i++) { var n = 0; for (var j = 0; j < cols.length; j++) if (si[cols[i]] === si[cols[j]] && si[cols[i] + 1] === si[cols[j] + 1] && si[cols[i] + 2] === si[cols[j] + 2]) n++; if (n > bestN) { bestN = n; best = cols[i]; } } }
      var q = (y * w + x) * 4; d[q] = si[best]; d[q + 1] = si[best + 1]; d[q + 2] = si[best + 2]; d[q + 3] = 255; }
    g.putImageData(im, 0, 0); return c; }
  function mspr(id, anim, tick, flip, fill) { var key = id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + (fill || ''); if (MS[key]) return MS[key];
    var c;
    if (!fill) { var big = document.createElement('canvas'); big.width = 400; big.height = 300; var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; window.PEOPLE.draw(bg, mh(id), 200, 260, { size: 'stage', anim: anim, tick: tick, flip: flip, trail: MT }); c = halve(big); }
    else { c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'); g.drawImage(mspr(id, anim, tick, flip, ''), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = fill; g.fillRect(0, 0, 200, 150); }
    return (MS[key] = c); }
  var MTOP = {};
  function mateTop(m) { var k = m.id + m.size; if (MTOP[k] === undefined) MTOP[k] = m.size === 'full' ? topOf(mh(m.id)) : topOfImg(mspr(m.id, 'idle', 0, false, '')); return MTOP[k]; }
  function drawMateFig(c, m, p) {
    var x = R(p.x), y = R(p.y);
    if (m.size === 'full') { E.fig(c, mh(m.id), { anim: p.anim, tick: p.tick, x: x, y: y, flip: !!p.flip, rot: p.rot, trail: E.MATE_TRAIL, outline: p.outline }); return; }
    function put(im, dx, dy) { if (!p.rot) c.drawImage(im, x - 100 + dx, y - 130 + dy); else { c.save(); c.translate(x + dx, y + dy - 14); c.rotate(p.rot); c.drawImage(im, -100, -116); c.restore(); } }
    if (p.outline) { var ol = mspr(m.id, p.anim, p.tick, !!p.flip, p.outline); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { put(ol, d[0], d[1]); }); }
    put(mspr(m.id, p.anim, p.tick, !!p.flip, ''), 0, 0);
  }

  /* ------------------------------------------------------------ the fight */
  var F = null;
  function Fight(item) {
    var o = item.fight || {};
    HX = o.hx || 96;
    this.item = item; this.o = o; this.rng = E.rng(o.seed || 7); this.now = 0; this.wave = 0; this.coins = 0; this.waveT = 0; this.nextWaveT = 400;
    var hmax = o.heroMax || 1000, h0 = o.heroStart !== undefined ? o.heroStart : hmax;
    this.hero = { hp: h0, max: hmax, trail: h0, heal: 0, shield: 0, shieldMax: o.shieldMax || 300, lastHitT: -9e9, hurtT: -9e9, atkT: -9e9, castT: -9e9, atkCd: 0, card: 0, gain: 0, act: null, tier: 'hero', preDone: false, critN: 0 };
    this.crewDmg = 0; this.crewKills = 0; this.crewSaved = 0; this.crewHealed = 0; this.taken = 0; this.lastSpec = null; this.specs = {};
    this.foes = []; this.nums = []; this.parts = []; this.words = []; this.later = []; this.coinsFly = []; this.fx = []; this.shake = []; this.log = []; this.tint = null; this.cardN = 0; this.mem = {};
    this.mates = []; this.plates = [];
  }
  Fight.prototype.r = function (a, b) { return a + (b - a) * this.rng(); };
  Fight.prototype.ev = function (e, v) { this.log.push({ t: +(this.now / 1000).toFixed(2), e: e, v: v }); if (this.item.on) this.item.on(this, e, v); };
  /* the item's idea happening: logged as e:'special' (same log as the fight pages) and remembered for the sheet frame */
  Fight.prototype.spec = function (name) { this.specs[name] = (this.specs[name] || 0) + 1; this.lastSpec = { name: name, t: this.now }; this.ev('special', name); };
  Fight.prototype.after = function (ms, fn) { this.later.push({ t: this.now + ms, fn: fn }); };
  Fight.prototype.spawn = function (spec, i) {
    var T = TIERS[spec.tier], h = spec.tier === 'boss' ? E.bossH(spec.id || 'brasswick') : E.foeH(spec.id), max = spec.hp || T.hp;
    var f = { spec: spec, h: h, tier: spec.tier, name: spec.name || '', hp: max, max: max, trail: max, stagUntil: -1, finish: false, segs: spec.segs || T.segs || 0, ranged: !!spec.ranged,
      dmg: (spec.dmg || T.dmg) * (this.o.dmgMul || DMG_MUL), every: spec.every || T.every, wind: spec.wind || T.wind, state: 'enter', t0: this.now + (spec.delay || 0) + i * 120, atk: this.r(0.2, 0.7) * (spec.every || T.every),
      x: W + 40, y: GY, tx: 0, lastHitT: -9e9, hitT: -9e9, kb: 0, dead: false, deadT: -1, top: topOf(h), wt: 0, st: 0, bigT: 0, uid: Math.floor(this.rng() * 1e6), air: null, turned: false, held: false, mark: false };
    this.foes.push(f); return f;
  };
  Fight.prototype.alive = function () { return this.foes.filter(function (f) { return !f.dead; }); };
  Fight.prototype.layout = function () {
    var a = this.alive().filter(function (f) { return f.tier !== 'boss' && !f.pinned; }), n = a.length, boss = this.alive().filter(function (f) { return f.tier === 'boss'; })[0], x0 = this.o.x0 || (boss ? 182 : 152);
    if (boss) boss.tx = 204;
    var gap = this.o.gap || Math.min(n > 3 ? 22 : 28, ((this.o.x1 || 238) - x0) / Math.max(1, n - 1));
    a.forEach(function (f, i) { f.tx = x0 + i * gap; f.y = n > 4 ? GY - ((i & 1) ? 5 : 0) : GY; });
  };
  Fight.prototype.nextWave = function () {
    this.wave++; var list = this.o.waves(this.wave, this), self = this;
    this.roster = list.map(function (s, i) { return self.spawn(s, i); });
    this.layout(); this.waveT = this.now; this.nextWaveT = -1; this.ev('wave', this.wave);
    if (this.item.onWave) this.item.onWave(this);
  };
  Fight.prototype.target = function () { var a = this.alive().filter(function (f) { return f.state !== 'enter'; }); a.sort(function (p, q) { return (p.tier === 'boss') - (q.tier === 'boss') || p.x - q.x; }); return a[0] || null; };
  Fight.prototype.num = function (x, y, v, s, col, shade, o) { o = o || {}; var n = { x: x, y: y, v: String(v), s: s, col: col, shade: shade, t0: this.now, life: o.life || (s >= 3 ? 900 : 650), vx: o.vx === undefined ? 6 : o.vx, plate: o.plate, key: o.key, amt: o.amt }; this.nums.push(n); return n; };
  /* ONE number that counts up: hits with the same key on the same foe within 450 ms add into it (volleys, charges) */
  Fight.prototype.mnum = function (f, amt, key, col, shade, o) {
    o = o || {}; var now = this.now, k = key + '|' + f.uid, n = this.nums.filter(function (q) { return q.key === k && now - q.t0 < 450; })[0];
    if (n) { n.amt += amt; n.v = String(Math.round(n.amt)); n.t0 = now - 40; n.s = Math.min(4, n.s + (n.amt > 300 ? 1 : 0)); n.bump = now; return n; }
    return this.num(f.x - 6, (f.tier === 'boss' ? f.y - f.top * 0.55 : f.y - f.top - 14) - (o.dy || 0), Math.round(amt), o.s || 2, col, shade, { key: k, amt: amt, plate: o.plate, life: o.life || 800, vx: 0 });
  };
  Fight.prototype.word = function (text, x, y, size, col, life, o) { o = o || {}; var w = { text: text, x: x, y: y, size: size, col: col, t0: this.now, life: life || 800, sh: o.sh, rise: o.rise === undefined ? 6 : o.rise, pop: o.pop !== false }; this.words.push(w); return w; };
  Fight.prototype.burst = function (x, y, n, cols, spd, life, grav, size, a0, a1) { for (var i = 0; i < n; i++) { var a = this.r(a0 === undefined ? -Math.PI : a0, a1 === undefined ? 0.2 : a1), v = this.r(spd * 0.4, spd); this.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: cols[i % cols.length], t0: this.now, life: life * this.r(0.6, 1), g: grav === undefined ? 400 : grav, s: size || 1 }); } };
  Fight.prototype.shk = function (amp, dur) { this.shake.push({ t0: this.now, amp: amp, dur: dur || 160 }); };
  Fight.prototype.coin = function (x, y, n) { for (var i = 0; i < n; i++) this.coinsFly.push({ x: x + this.r(-6, 6), y: y + this.r(-8, 2), vx: this.r(-40, 60), vy: this.r(-120, -60), t0: this.now + i * 30, fly: 380 + this.r(0, 200) }); };
  Fight.prototype.heroX = function () { var ax = this.item.heroAt ? this.item.heroAt(this) : null; if (ax !== null && ax !== undefined) return ax; return HX + (this.hero.act && this.now < this.hero.act.until ? this.hero.act.dx || 0 : 0); };
  Fight.prototype.act = function (o) { o.t0 = this.now; o.until = this.now + (o.ms || 300); this.hero.act = o; };
  Fight.prototype.fxDraw = function (ms, fn) { this.fx.push({ type: 'draw', t0: this.now, dur: ms, fn: fn }); };

  /* ---------------- the crew */
  Fight.prototype.addMate = function (id, o) {
    o = o || {}; var C = CREW[id], max = o.max || 300;
    var m = { id: id, name: C.name, col: C.col, sh: C.sh, size: o.size || 'half', hp: max, max: max, trail: max, hx: o.x, x: o.x, y: o.y === undefined ? GY - 4 : o.y, hy: o.y === undefined ? GY - 4 : o.y,
      state: 'up', act: null, koT: -1, upT: -9e9, lastHitT: -9e9, hurtT: -9e9, cd: o.cd || 0, lvl: 0, stars: 0, dmg: 0, kills: 0, flip: !!o.flip, uid: this.mates.length * 31 + 5, hidden: false, cheerT: -9e9, koMs: o.koMs || 5000, noBar: !!o.noBar };
    this.mates.push(m); return m;
  };
  Fight.prototype.mate = function (id) { return this.mates.filter(function (m) { return m.id === id; })[0]; };
  Fight.prototype.mAct = function (m, o) { o.t0 = this.now; o.until = this.now + (o.ms || 400); m.act = o; return o; };
  Fight.prototype.mBusy = function (m) { return m.state !== 'up' || (m.act && this.now < m.act.until); };
  Fight.prototype.say = function (m, text, o) { o = o || {}; var p = this.matePose(m); this.plates.push({ text: text || m.name, m: m, t0: this.now, life: o.life || 900, col: o.col || m.col, size: o.size || 7.5, dy: o.dy || 0 }); };
  Fight.prototype.mateHit = function (m, f, amt, o) {
    if (!f || f.dead) return 0; o = o || {}; amt = Math.round(amt);
    if (this.item.mateMul) amt = Math.round(this.item.mateMul(this, m, f, amt));
    var dealt = this.hitFoe(f, amt, 'mate', { by: m, silent: true });
    m.dmg += amt; this.crewDmg += amt;
    if (!o.silent) { if (o.merge) this.mnum(f, amt, o.merge, o.col || m.col, o.shade || m.sh, { s: o.s || 2, plate: o.plate }); else { var n = this.num(f.x - 6 + this.r(-3, 3), (f.tier === 'boss' ? f.y - f.top * 0.55 : f.y - f.top - 12) - (o.dy || 0), amt, o.s || 2, o.col || m.col, o.shade || m.sh, { plate: o.plate }); } }
    return dealt;
  };
  Fight.prototype.hitMate = function (m, amt, src) {
    if (m.state !== 'up') return 0; var now = this.now; amt = Math.round(amt);
    if (this.item.mateDefend) amt = this.item.mateDefend(this, m, amt, src);
    var before = m.hp; m.hp = Math.max(0, m.hp - amt); m.lastHitT = now; m.hurtT = now; this.crewSaved += 0;
    var p = this.matePose(m); this.num(p.x - 4 + this.r(-2, 2), p.y - mateTop(m) - 10, amt, amt >= 100 ? 3 : 2, '#FFB0A0', COL.red, { vx: -6 });
    this.ev('mate_hurt', amt);
    if (m.hp <= 0) this.koMate(m);
    return before - m.hp;
  };
  Fight.prototype.koMate = function (m) {
    var self = this; m.state = 'ko'; m.koT = this.now; m.act = null; var p = this.matePose(m);
    this.word('KNOCKED OUT', p.x, p.y - mateTop(m) - 14, 6.5, '#C8D2E8', 1100);
    this.burst(p.x, p.y - 8, 10, [COL.dust, COL.dustD, COL.pale], 90, 500, 300, 1); this.ev('special', 'mate_ko'); this.specs.mate_ko = (this.specs.mate_ko || 0) + 1;
    if (this.item.onKO) this.item.onKO(this, m);
    if (m.koMs > 0) this.after(m.koMs, function () { self.upMate(m, 0.5); });
  };
  Fight.prototype.upMate = function (m, frac) {
    if (m.state !== 'ko') return; m.state = 'getup'; m.upT = this.now; var self = this;
    this.after(520, function () { m.state = 'up'; m.hp = Math.max(m.hp, m.max * frac); m.trail = m.hp; var p = self.matePose(m); self.word('BACK UP', p.x, p.y - mateTop(m) - 14, 6.5, COL.grnL, 900); self.burst(p.x, p.y - 10, 10, [COL.grnL, COL.gold, COL.pale], 80, 500, -60, 1); self.ev('special', 'mate_up'); if (self.item.onUp) self.item.onUp(self, m); });
  };
  Fight.prototype.healMate = function (m, amt) { var g = Math.min(amt, m.max - m.hp); if (g <= 0) return 0; m.hp += g; var p = this.matePose(m); this.num(p.x - 4, p.y - mateTop(m) - 10, '+' + Math.round(g), 2, COL.grnL, COL.grn, { vx: -4 }); return g; };
  Fight.prototype.matePose = function (m) {
    var now = this.now, u, a = m.act;
    if (m.state === 'ko') { var ka = now - m.koT; return { anim: 'defeated', tick: Math.min(11, Math.floor(ka / 60)), x: m.x, y: m.y, flip: m.flip, ko: true }; }
    if (m.state === 'getup') { return { anim: 'getup', tick: Math.min(7, Math.floor((now - m.upT) / 65)), x: m.x, y: m.y, flip: m.flip }; }
    if (a && now < a.until) { u = (now - a.t0) / (a.until - a.t0);
      var px = typeof a.x === 'function' ? a.x(u) : (a.x === undefined ? m.x : a.x), py = typeof a.y === 'function' ? a.y(u) : (a.y === undefined ? m.y : a.y);
      return { anim: a.anim || 'idle', tick: typeof a.tick === 'function' ? a.tick(u) : (a.tick || 0), x: px, y: py, flip: a.flip === undefined ? m.flip : a.flip, rot: typeof a.rot === 'function' ? a.rot(u) : a.rot, front: a.front, u: u, outline: a.outline }; }
    if (now - m.hurtT < 200) return { anim: 'hit', tick: now - m.hurtT < 100 ? 1 : 2, x: m.x - 1, y: m.y, flip: m.flip, front: m.front };
    if (now - m.cheerT < 500) { var ca = (now - m.cheerT) / 500; return { anim: 'victory', tick: Math.min(7, Math.floor(ca * 8)), x: m.x, y: m.y - R(6 * Math.sin(Math.PI * ca)), flip: m.flip }; }
    return { anim: 'idle', tick: (Math.floor(now / 110) + m.uid) % 8, x: m.x, y: m.y, flip: m.flip, front: m.front };
  };
  Fight.prototype.cheer = function (m, delay) { var self = this; this.after(delay || 0, function () { if (m.state === 'up' && !(m.act && self.now < m.act.until)) m.cheerT = self.now; }); };
  /* a thrown / fired object: { x0, y0, tg (foe), x1, y1, dur, arc, col, col2, r, kind: ball|vial|dart|keg|anchor, spin, onHit } */
  Fight.prototype.shot = function (o) {
    var s = { type: 'ball', t0: this.now, dur: o.dur || 360, o: o }, self = this; this.fx.push(s);
    this.after(o.dur || 360, function () { if (o.onHit) o.onHit(); });
    return s;
  };
  Fight.prototype.shotPos = function (s, a) { var o = s.o, x1 = o.tg ? o.tg.x - 6 : o.x1, y1 = o.tg ? (o.tg.y - (o.tg.top || 30) * 0.55 - (o.tg.airY || 0)) : o.y1; return { x: lerp(o.x0, x1, a), y: lerp(o.y0, y1, a) - (o.arc || 0) * Math.sin(Math.PI * a) }; };

  /* damage to an enemy. kind: basic | crit | card | mate | burn */
  Fight.prototype.hitFoe = function (f, amt, kind, o) {
    if (f.dead) return 0; o = o || {}; var now = this.now;
    if (f.mark && this.item.markMul) amt = Math.round(amt * this.item.markMul);
    var before = f.hp; f.hp = Math.max(0, f.hp - amt); var toHp = before - f.hp;
    f.lastHitT = now; f.hitT = now; f.kb = Math.min(6, f.kb + (kind === 'card' ? 5 : 2));
    if (!f.finish && f.hp > 0 && f.tier !== 'boss' && f.hp <= f.max * 0.25) { f.finish = true; f.finishT = now; this.ev('finish_open', f.tier); }
    var nx = f.x - 6 + this.r(-4, 4), ny = f.tier === 'boss' ? f.y - f.top * 0.55 : f.y - f.top - 12 - (f.airY || 0);
    if (!o.silent) {
      if (kind === 'card') this.num(nx, ny - 4, amt, 3, '#C8F4FF', '#5FD4FF', { plate: o.plate });
      else if (kind === 'crit') this.num(nx, ny - 2, amt, 2, '#FFF4D8', COL.red, { plate: 'crit' });
      else if (kind === 'burn') this.num(nx + 4, ny + 2, amt, 1, '#FFD0A0', COL.orange);
      else this.num(nx, ny, amt, 2, COL.pale, COL.gold);
    }
    this.ev('hit', amt);
    if (f.hp <= 0) this.kill(f, kind, o.by);
    return toHp;
  };
  Fight.prototype.kill = function (f, kind, by) {
    f.dead = true; f.deadT = this.now; f.dvx = this.r(70, 140); f.dvy = this.r(-200, -140); f.spin = this.r(6, 11); f.killedBy = by || null;
    var T = TIERS[f.tier]; this.coin(f.x - 4, f.y - 20 - (f.airY || 0), Math.min(T.coins, 18));
    this.burst(f.x - 4, f.y - f.top * 0.5 - (f.airY || 0), 8, [COL.gold, COL.orange, COL.pale], 120, 500);
    if (by) { by.kills++; this.crewKills++; }
    this.layout(); this.ev('kill', f.tier);
    if (this.item.onKill) this.item.onKill(this, f, kind, by);
  };
  /* damage to the captain */
  Fight.prototype.hitHero = function (amt, src, kind) {
    var h = this.hero, now = this.now, ev = { amt: amt, raw: amt, out: amt, src: src, kind: kind || 'melee', noNum: false, toShield: 0 };
    if (this.item.defend) this.item.defend(this, ev);
    ev.out = Math.max(0, Math.round(ev.out));
    if (ev.out <= 0) { this.ev('hurt', 0); return ev; }
    var amtL = ev.out;
    if (h.shield > 0) { var a = Math.min(h.shield, amtL); h.shield -= a; amtL -= a; ev.toShield = a; h.shieldHitT = now; if (h.shield <= 0) this.burst(HX, GY - 30, 14, ['#9FE8FF', '#5FD4FF', '#FFFFFF'], 130, 500, 300, 1); }
    var floor = this.o.noFloor ? 0 : 1, before = h.hp; h.hp = Math.max(floor, h.hp - amtL); ev.toHp = before - h.hp; this.taken += ev.toHp;
    h.lastHitT = now; h.hurtT = ev.toHp > 0 ? now : h.hurtT; h.kb = Math.min(5, h.kb + (ev.toHp > 100 ? 5 : 2));
    if (!ev.noNum) {
      var hx = this.heroX() - 16;
      if (ev.toShield) this.num(hx, GY - 52, ev.toShield, 2, '#C8F4FF', '#2A6FB0', { vx: -8 });
      if (ev.toHp) this.num(hx + this.r(-3, 3), GY - 44, ev.toHp, ev.toHp >= 100 ? 3 : 2, '#FFB0A0', COL.red, { vx: -10 });
    }
    if (ev.toHp) { this.shk(ev.toHp >= 200 ? 5 : ev.toHp >= 50 ? 2 : 1, ev.toHp >= 200 ? 320 : 140); if (ev.toHp >= 200) this.tint = { col: 'rgba(232,64,44,0.16)', t0: now, dur: 200 }; }
    this.ev('hurt', ev.toHp || 0);
    if (this.item.afterHurt) this.item.afterHurt(this, ev);
    return ev;
  };
  Fight.prototype.healHero = function (amt, o) { o = o || {}; var h = this.hero, g = Math.min(amt, h.max - h.hp - h.gain); if (g <= 0) return 0; h.gain += g; h.gainT = this.now; if (!o.silent) this.num(this.heroX() - 16, GY - 50, '+' + Math.round(g), o.s || 2, COL.grnL, COL.grn, { vx: -6, plate: o.plate }); this.ev('heal', Math.round(g)); if (o.crew) this.crewHealed += g; return g; };

  Fight.prototype.update = function () {
    var self = this, now = (this.now += STEP), dt = STEP, h = this.hero, o = this.o, it = this.item;
    if (this.freezeUntil && now < this.freezeUntil) { this.frozen = true; this.later.forEach(function (l) { l.t += dt; }); this.foes.forEach(function (f) { f.t0 += dt; f.wt += dt; f.st += dt; f.hitT += dt; if (f.air) { f.air.t0 += dt; f.air.until += dt; } }); this.mates.forEach(function (m) { if (m.act) { m.act.t0 += dt; m.act.until += dt; } m.koT += dt; m.upT += dt; }); if (h.act) { h.act.t0 += dt; h.act.until += dt; } this.fx.forEach(function (x) { x.t0 += dt; }); h.atkT += dt; h.castT += dt; h.hurtT += dt; return; }
    this.frozen = false;
    var due = this.later; this.later = []; var keep = due.filter(function (l) { if (now >= l.t) { l.fn(); return false; } return true; }); this.later = keep.concat(this.later);
    if (h.gain > 0) { var g = Math.min(h.gain, h.max * dt / 900 * 0.8 + 1); h.hp = Math.min(h.max, h.hp + g); h.gain -= g; if (h.hp >= h.max) h.gain = 0; h.trail = Math.max(h.trail, h.hp); }
    [h].concat(this.foes, this.mates).forEach(function (e) { if (e.trail < e.hp) e.trail = e.hp; if (now - e.lastHitT > 450) e.trail = Math.max(e.hp, e.trail - e.max * dt / 1000 * 0.7); e.kb = Math.max(0, (e.kb || 0) - dt * 0.03); });
    if (h.act && now > h.act.until) h.act = null;
    this.mates.forEach(function (m) { if (m.act && now > m.act.until) { var a = m.act; m.act = null; if (a.done) a.done(); } });
    var alive = this.alive();
    if (!alive.length && this.nextWaveT < 0) { this.nextWaveT = now + (o.waveGap || 900); this.ev('wave_clear', this.wave); if (it.onClear) it.onClear(this); if (this.wave > 0 && o.healWave !== 0) this.after(300, function () { self.healHero(h.max * (o.healWave || 0.12)); }); }
    if (this.nextWaveT >= 0 && now >= this.nextWaveT) { this.foes = this.foes.filter(function (f) { return !f.dead || now - f.deadT < 900; }); this.nextWave(); }
    this.foes.forEach(function (f) {
      if (f.dead) return;
      if (f.burn > 0 && now >= f.burnT) { f.burnT = now + 500; f.burn--; self.hitFoe(f, Math.round(f.burnDmg || 10), 'burn'); if (f.dead) return; }
      if (f.air && now > f.air.until) { f.air = null; f.airY = 0; if (f.air === null && f.landFx) { f.landFx(); f.landFx = null; } }
      if (f.air) { var au = (now - f.air.t0) / (f.air.until - f.air.t0); f.airY = R(f.air.h * (au < 0.25 ? eo(au / 0.25) : au < 0.75 ? 1 : 1 - (au - 0.75) / 0.25 * ((au - 0.75) / 0.25))); }
      if (f.state === 'enter') { var a = (now - f.t0) / 420; if (a < 0) { f.x = W + 40; return; } f.x = lerp(W + (f.tier === 'boss' ? 70 : 30), f.tx, eo(a)); if (a >= 1) { f.state = 'idle'; f.x = f.tx; } return; }
      if (Math.abs(f.x - f.tx) > 0.5 && f.state === 'idle' && !f.held) f.x += clamp(f.tx - f.x, -dt * 0.06, dt * 0.06);
      if (now < f.stagUntil || f.air || f.held) { if (f.state !== 'idle') f.state = 'idle'; return; }
      var T = TIERS[f.tier];
      if (f.state === 'idle') {
        f.atk += dt * (f.slow && now < f.slow ? 0.5 : 1); f.bigT += dt;
        if (T.big && f.bigT >= (o.bigEvery || T.bigEvery)) { f.state = 'big'; f.wt = now; f.bigT = 0; self.ev('tell', 'slam'); if (it.onTell) it.onTell(self, f); return; }
        var idx = self.alive().filter(function (q) { return q.tier !== 'boss' && q.state !== 'enter'; }).sort(function (p, q) { return p.x - q.x; }).indexOf(f);
        if (f.atk >= f.every && (f.tier === 'boss' || idx < (o.attackers || 3) || f.turned)) { f.state = 'wind'; f.wt = now; f.melee = !f.ranged && (f.tier === 'boss' || idx === 0 || o.allMelee || f.turned); f.tgM = it.foeTarget ? it.foeTarget(self, f) : null; }
      } else if (f.state === 'wind') {
        if (now - f.wt >= f.wind) { f.state = 'strike'; f.st = now; f.atk = self.r(-200, 200);
          var dmg = Math.round(f.dmg * self.r(0.85, 1.15)), m = f.tgM && f.tgM.state === 'up' ? f.tgM : null;
          if (f.melee) self.after(90, function () { if (f.dead) return; if (m && m.state === 'up') self.hitMate(m, dmg, f); else self.hitHero(dmg, f, 'melee'); });
          else { var mp = m ? self.matePose(m) : null, sh = { type: 'shot', x0: f.x - 10, y0: f.y - f.top * 0.6, x1: mp ? mp.x + 2 : self.heroX() + 6, y1: mp ? mp.y - mateTop(m) * 0.6 : GY - 32, t0: now, dur: 300, src: f, dmg: dmg }; self.fx.push(sh); self.after(300, function () { if (sh.cut) return; if (m && m.state === 'up') self.hitMate(m, dmg, f); else self.hitHero(dmg, f, 'shot'); }); } }
      } else if (f.state === 'strike') { if (now - f.st > 280) f.state = 'idle'; }
      else if (f.state === 'big') {
        if (now - f.wt >= T.bigWind) { f.state = 'strike'; f.st = now; f.melee = true; self.hitHero(Math.round(T.big * (o.dmgMul || DMG_MUL)), f, 'slam'); self.burst(HX + 4, GY, 24, [COL.dust, COL.dustD, COL.pale], 160, 600, 500, 2); self.ev('special', 'slam'); }
      }
    });
    // the captain: basic attack every 0.6 s, a card every cardEvery ms
    var t = this.target();
    if (t && now - h.castT > 450 && !(h.act && h.act.busy && now < h.act.until) && !this.heroOff) {
      h.atkCd -= dt;
      if (h.atkCd <= 0) { h.atkCd = o.atkEvery || 600; if (it.atkEvery) h.atkCd = it.atkEvery(this); h.atkT = now; this.after(140, function () {
        var tg = self.target(); if (!tg) return; var crit = self.rng() < (h.critN > 0 ? 1 : 0.15), d = Math.round(self.r(40, 60) * (o.heroDmg || 1)); if (crit) d *= 2; if (h.critN > 0) h.critN--;
        if (it.basicMul) d = Math.round(it.basicMul(self, tg, d));
        self.hitFoe(tg, d, crit ? 'crit' : 'basic'); self.fx.push({ type: 'slash', x: tg.x - 6, y: tg.y - tg.top * 0.55 - (tg.airY || 0), t0: self.now, dur: 140, big: crit });
        if (it.onBasic) it.onBasic(self, tg, d);
      }); }
    }
    if (!this.heroOff) h.card += dt;
    var cE = o.cardEvery || 4500;
    if (it.preCard && !h.preDone && h.card >= cE - 700 && t) { h.preDone = true; it.preCard(this, t); }
    if (h.card >= cE && t && now - h.atkT > 250) this.card(t);
    this.mates.forEach(function (m) { if (m.trail < m.hp) m.trail = m.hp; });
    if (it.update) it.update(this);
    this.parts = this.parts.filter(function (p) { var a = now - p.t0; if (a > p.life) return false; p.vy += p.g * dt / 1000; p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; if (p.to) { var u = Math.min(1, a / p.life); p.x = lerp(p.x0, p.to.x, eo(u)) + Math.sin(u * 9 + p.ph) * 3 * (1 - u); p.y = lerp(p.y0, p.to.y, u) - 10 * Math.sin(Math.PI * u); } return true; });
    this.nums = this.nums.filter(function (n) { return now - n.t0 < n.life; });
    this.words = this.words.filter(function (w) { return now - w.t0 < w.life; });
    this.plates = this.plates.filter(function (w) { return now - w.t0 < w.life; });
    this.fx = this.fx.filter(function (x) { return now - x.t0 < x.dur; });
    this.shake = this.shake.filter(function (s) { return now - s.t0 < s.dur; });
    this.coinsFly = this.coinsFly.filter(function (c) { var a = now - c.t0; if (a < 0) return true; if (a < c.fly) { c.vy += 500 * dt / 1000; c.x += c.vx * dt / 1000; c.y = Math.min(GY - 1, c.y + c.vy * dt / 1000); return true; } if (a > c.fly + 420) { self.coins++; return false; } return true; });
    this.foes = this.foes.filter(function (f) { return !f.dead || now - f.deadT < 1200; });
  };
  Fight.prototype.thread = function (x0, y0, to, n, cols, life) { for (var i = 0; i < n; i++) this.parts.push({ x: x0, y: y0, x0: x0 + this.r(-3, 3), y0: y0 + this.r(-4, 4), to: to, vx: 0, vy: 0, g: 0, col: cols[i % cols.length], t0: this.now + i * 25, life: life || 420, s: 1, ph: this.r(0, 6) }); };
  Fight.prototype.card = function (tg) {
    var self = this, h = this.hero, now = this.now, it = this.item; h.card = 0; h.preDone = false; h.castT = now; this.cardN++; var kindN = it.cardKind ? it.cardKind(this) : this.cardN % 2;
    this.ev('card', kindN ? 'cleave' : 'wave'); if (it.onCard) it.onCard(this, kindN ? 'cleave' : 'wave', tg);
    this.after(200, function () {
      self.tint = { col: 'rgba(95,212,255,0.10)', t0: self.now, dur: 120 };
      function dmg(q, base) { var d = Math.round(base); if (it.cardMul) d = Math.round(it.cardMul(self, q, d)); return d; }
      if (kindN) { var tg2 = tg.dead ? self.target() : tg; if (!tg2) return; self.fx.push({ type: 'big', x: tg2.x - 6, y: tg2.y - tg2.top * 0.55 - (tg2.airY || 0), t0: self.now, dur: 360, col: COL.cyan }); self.hitFoe(tg2, dmg(tg2, self.r(380, 600)), 'card', { plate: tg2.comboPlate }); }
      else { self.fx.push({ type: 'wave', t0: self.now, dur: 420 }); self.alive().filter(function (q) { return q.state !== 'enter'; }).forEach(function (q, i) { self.after(40 + i * 35, function () { self.hitFoe(q, dmg(q, self.r(250, 330)), 'card'); }); }); }
      if (it.afterCard) it.afterCard(self, kindN ? 'cleave' : 'wave');
    });
  };

  /* ------------------------------------------------------------ drawing */
  function shakeOff(F) { var ox = 0, oy = 0; F.shake.forEach(function (s) { var a = F.now - s.t0, fall = 1 - a / s.dur, i = Math.floor(a / 33); ox += R(s.amp * fall * (i & 1 ? -1 : 1)); oy += R(s.amp * 0.5 * fall * ((i >> 1) & 1 ? 1 : -1)); }); return [ox, oy]; }
  function heroPose(F) {
    var h = F.hero, now = F.now, a, bx = F.heroX();
    if (h.act && now < h.act.until) { var u = (now - h.act.t0) / (h.act.until - h.act.t0), env = h.act.hold ? 1 : Math.sin(Math.PI * Math.min(1, u)), ox = F.item.heroAt ? bx : HX; return { anim: h.act.anim || 'idle', tick: typeof h.act.tick === 'function' ? h.act.tick(u) : (h.act.tick || 0), x: ox + R((h.act.dx || 0) * (h.act.snap ? 1 : env)), y: GY + R((h.act.dy || 0) * env), ghost: h.act.ghost, mode: h.act.mode, u: u, flip: h.act.flip }; }
    if (now - h.hurtT < 220) return { anim: 'hit', tick: (now - h.hurtT) < 110 ? 1 : 2, x: bx - R(h.kb), y: GY };
    if ((a = now - h.castT) < 450) return { anim: 'cast', tick: Math.min(9, Math.floor(a / 45)), x: bx, y: GY };
    if ((a = now - h.atkT) < 300) return { anim: 'attack', tick: Math.min(9, Math.floor(a / 30)), x: bx + R(8 * Math.sin(Math.PI * a / 300)), y: GY };
    return { anim: 'idle', tick: Math.floor(now / 100) % 8, x: bx, y: GY };
  }
  function foePose(F, f) {
    var now = F.now, a, x = f.x + f.kb, y = f.y - (f.airY || 0), anim = 'idle', tick = (Math.floor(now / 100) + (f.uid % 8)) % 8, rot = 0;
    if (f.dead) { a = (now - f.deadT) / 1000; x += f.dvx * a; y += f.dvy * a + 700 * a * a; rot = f.spin * a; anim = 'tumble'; tick = Math.floor(a * 20) & 3; if (f.tier === 'boss') { rot = 0; x = f.x; y = f.y + 60 * a * a; anim = 'defeated'; tick = Math.min(11, Math.floor(a * 12)); } return { anim: anim, tick: tick, x: x, y: y, rot: rot }; }
    if (f.air) { var au = (now - f.air.t0) / (f.air.until - f.air.t0); return { anim: au < 0.75 ? 'hurt_air' : 'tumble', tick: au < 0.75 ? 2 : Math.floor(now / 50) & 3, x: x, y: y, rot: 0 }; }
    if (f.state === 'enter') { anim = 'walkin'; tick = Math.floor(now / 50) & 3; }
    else if (f.held) { anim = 'hit'; tick = 2; x += (Math.floor(now / 70) & 1) ? 1 : -1; }
    else if (now < f.stagUntil) { anim = f.tier === 'boss' || f.tier === 'elite' ? 'stagger' : 'hit'; tick = Math.floor(now / 140) % 4; if (anim === 'hit') tick = 2; x += (Math.floor(now / 60) & 1); }
    else if (f.state === 'wind' || f.state === 'big') { anim = 'windup'; a = now - f.wt; tick = Math.min(3, Math.floor(a / Math.max(60, (f.state === 'big' ? 1500 : f.wind) / 4))); x += f.turned ? -3 : 3; }
    else if (f.state === 'strike') { anim = 'attack'; a = now - f.st; tick = Math.min(8, 4 + Math.floor(a / 50));
      if (f.melee) { var lx = f.tgM ? F.matePose(f.tgM).x + (f.turned ? -22 : 22) : HX + (f.tier === 'boss' ? 70 : 26); if (f.turned) x += R(Math.max(0, lx - f.x) * Math.sin(Math.PI * Math.min(1, a / 280))); else x -= R(Math.max(0, f.x - lx) * Math.sin(Math.PI * Math.min(1, a / 280))); } }
    if (now - f.hitT < 180 && f.state !== 'strike') { anim = 'hit'; tick = now - f.hitT < 90 ? 1 : 2; }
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
      if (f.type === 'ball') drawBall(F, c, f, a);
      if (f.type === 'draw') f.fn(c, a, F);
    });
  }
  /* thrown objects, all pixel shapes: ball (cannon), vial (green), dart, knife, keg, anchor, note */
  function drawBall(F, c, s, a) {
    var o = s.o, p = F.shotPos(s, a), x = R(p.x), y = R(p.y), k = o.kind || 'ball', col = o.col || '#2A2230', i;
    if (o.trail !== false) { var q = F.shotPos(s, Math.max(0, a - 0.12)); c.fillStyle = o.trailCol || 'rgba(255,240,200,0.55)'; E.pline(c, q.x, q.y, x, y, 1); }
    if (k === 'ball') { rect(c, x - 3, y - 2, 6, 5, COL.ink); rect(c, x - 2, y - 3, 4, 7, COL.ink); rect(c, x - 2, y - 2, 4, 4, col); rect(c, x - 1, y - 2, 1, 1, '#8A8098'); if (o.fire) { rect(c, x + 2, y - 1, 3, 2, COL.orange); rect(c, x + 4, y - 2, 2, 1, COL.fire); } }
    else if (k === 'vial') { var sp = Math.floor(a * 8) & 1; rect(c, x - 2, y - 3, 5, 7, COL.ink); rect(c, x - 1, y - 1, 3, 4, '#5AE07A'); rect(c, x - 1, y - 2 - sp, 3, 1, '#C8C8D8'); rect(c, x, y - 1, 1, 1, '#E8FFE0'); }
    else if (k === 'dart' || k === 'knife') { rect(c, x - 4, y - 1, 9, 3, COL.ink); rect(c, x - 3, y, 7, 1, k === 'knife' ? '#E8E8F0' : col); rect(c, x + 3, y - 1, 1, 3, COL.pale); }
    else if (k === 'keg') { rect(c, x - 4, y - 4, 9, 9, COL.ink); rect(c, x - 3, y - 3, 7, 7, '#8A5A34'); rect(c, x - 3, y - 1, 7, 1, '#4A2E1A'); rect(c, x - 3, y + 2, 7, 1, '#4A2E1A'); }
    else if (k === 'anchor') { c.fillStyle = '#5A5068'; E.pline(c, o.x0, o.y0, x, y, 1); var rot = a * 10; for (i = -5; i <= 5; i++) { rect(c, x + R(Math.cos(rot) * i) - 1, y + R(Math.sin(rot) * i) - 1, 3, 3, COL.ink); } for (i = -5; i <= 5; i++) rect(c, x + R(Math.cos(rot) * i), y + R(Math.sin(rot) * i), 1, 1, '#C8C8D8'); rect(c, x - 2, y - 2, 5, 5, '#C8C8D8'); }
    else if (k === 'note') { rect(c, x - 2, y, 4, 3, COL.ink); rect(c, x + 1, y - 6, 2, 8, COL.ink); rect(c, x - 1, y + 1, 3, 1, col); rect(c, x + 1, y - 5, 1, 6, col); }
  }
  function drawNum(F, n, c) {
    var a = F.now - n.t0, s = n.s + (a < 50 || (n.bump && F.now - n.bump < 60) ? 1 : 0), x = n.x + n.vx * a / 1000, y = n.y - 10 * eo(a / 150) + (a > 350 ? 0.00012 * (a - 350) * (a - 350) : 0);
    if (a > n.life - 150 && (Math.floor(a / 40) & 1)) return;
    var w = n.v.length * 4 * s + 4, hh = 5 * s + 4;
    if (n.plate) { c.fillStyle = COL.ink; c.fillRect(R(x - w / 2) - 1, R(y - s * 2.5) - 3, w + 2, hh + 2); c.fillStyle = n.plate === 'gold' ? COL.goldD : n.plate === 'grey' ? '#3A3448' : n.plate === 'blue' ? '#1B4E8A' : n.plate === 'crit' ? COL.redD : n.plate; c.fillRect(R(x - w / 2), R(y - s * 2.5) - 2, w, hh); }
    digits(c, n.v, x, Math.max(3, y - s * 2.5), s, n.col, n.shade, true);
  }
  function drawHero(F, X, hp) {
    var it = F.item;
    if (hp.ghost) { for (var i = 2; i >= 1; i--) E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x + (HX - hp.x) * i * 0.4, y: hp.y, trail: E.TRAIL, mode: 'edge:' + hp.ghost }); }
    if (it.heroDraw) { it.heroDraw(F, X, hp); return; }
    E.fig(X, E.hero, { anim: hp.anim, tick: hp.tick, x: hp.x, y: hp.y, trail: E.TRAIL, mode: hp.mode || '', flip: hp.flip });
  }
  function drawMate(F, X, m) {
    if (m.hidden) return; var p = F.matePose(m), now = F.now;
    if (!p.ko && p.y > GY - 30) rect(X, p.x - (m.size === 'full' ? 11 : 6), Math.max(p.y, m.hy) - 1, m.size === 'full' ? 22 : 12, 2, 'rgba(20,12,28,0.45)');
    drawMateFig(X, m, p);
    if (p.ko) { var tp = p.y - 10; for (var i = 0; i < 3; i++) { var an = now / 260 + i * 2.1; rect(X, p.x + R(Math.cos(an) * 7) - 1, tp + R(Math.sin(an) * 2), 3, 1, COL.gold); rect(X, p.x + R(Math.cos(an) * 7), tp + R(Math.sin(an) * 2) - 1, 1, 3, COL.gold); } }
  }
  function mateBar(F, X, m) {
    if (m.hidden || m.noBar) return; var p = F.matePose(m), w = m.size === 'full' ? 22 : 14, y = R(p.y - mateTop(m) - 5);
    if (p.ko) y = R(p.y - 16);
    var x0 = hbar(X, R(p.x + 1), y, w, 2, m, GREEN); rect(X, x0 - 3, y - 1, 2, 4, COL.ink); rect(X, x0 - 3, y, 1, 2, m.col);
    if (m.lvl > 0) for (var i = 0; i < m.lvl; i++) { rect(X, x0 + i * 4, y - 4, 3, 2, COL.ink); rect(X, x0 + i * 4, y - 4, 3, 1, COL.gold); }
  }
  /* the captain's plate (top left): heart, bar, number; under it the crew: one mini bar per mate in his colour; right: CREW DMG (the proof the crew matters) */
  function plate(F) {
    var h = F.hero, now = F.now, x0 = 16, w = 74, y = 6, n = F.mates.length;
    rect(X, 2, 2, 94, 30 + (n ? 6 : 0), 'rgba(10,8,24,0.78)'); rect(X, 2, 32 + (n ? 6 : 0), 94, 1, COL.ink);
    var hb = now - h.lastHitT < 160 ? 1 : 0; rect(X, 5 - hb, y + 0, 3, 2, COL.red); rect(X, 9 + hb, y, 3, 2, COL.red); rect(X, 4 - hb, y + 1, 9 + 2 * hb, 3, COL.red); rect(X, 5, y + 4, 7, 1, COL.red); rect(X, 6, y + 5, 5, 1, COL.red); rect(X, 7, y + 6, 3, 1, COL.redD); rect(X, 5, y + 1, 1, 1, '#FFB0A0');
    var fr = h.hp / h.max, tr = Math.max(fr, Math.min(1, h.trail / h.max));
    rect(X, x0 - 1, y - 1, w + 2, 9, COL.ink); rect(X, x0, y, w, 7, '#0E2A18'); rect(X, x0, y, R(w * tr), 7, COL.red);
    rect(X, x0, y, R(w * fr), 7, COL.grn); rect(X, x0, y, R(w * fr), 2, COL.grnL);
    if (h.shield > 0) { var sw = R(w * Math.min(1, h.shield / h.max)); rect(X, x0, y - 3, sw, 2, '#9FE8FF'); rect(X, x0, y - 2, sw, 1, '#2FA4C8'); }
    for (var t = 100; t < h.max; t += 100) rect(X, x0 + R(w * t / h.max), y + 5, 1, 2, 'rgba(20,12,28,0.6)');
    if (n) { var cw = Math.min(20, Math.floor((90 - 4 * (n - 1)) / n)); F.mates.forEach(function (m, i) { var mx = 5 + i * (cw + 4), my = 31; rect(X, mx - 1, my - 1, cw + 2, 4, COL.ink); rect(X, mx, my, cw, 2, m.state === 'up' ? '#0E2A18' : '#2A2A3A'); if (m.state === 'up') rect(X, mx, my, R(cw * m.hp / m.max), 2, COL.grn); rect(X, mx, my + 2, cw, 1, m.state === 'up' ? m.col : '#5A5068'); }); }
  }
  function plateText(F) {
    var h = F.hero, it = F.item;
    txt(fmt(h.hp) + '/' + fmt(h.max), 16, 24, 6.4, '#E8FFE0', 'left');
    var tl = it.tally ? it.tally(F) : ['CREW ' + fmt(F.crewDmg), COL.orange]; txt(tl[0], 93, 24, 6.4, tl[1], 'right');
  }
  function draw(F) {
    var it = F.item, sh = shakeOff(F), now = F.now;
    X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(deckBg(), -12 + sh[0], -12 + sh[1]);
    X.setTransform(1, 0, 0, 1, sh[0], sh[1]);
    if (it.back) it.back(F, X);
    F.foes.forEach(function (f) { if (!f.dead && f.state === 'big') { var a = (now - f.wt) / TIERS.boss.bigWind, w = R(20 + 34 * a); if ((Math.floor(now / 90) & 1) || a > 0.7) { rect(X, HX - w / 2, GY - 1, w, 3, a > 0.75 ? '#FF5A3C' : COL.redD); rect(X, HX - w / 2 + 2, GY, w - 4, 1, COL.red); } } });
    var shd = function (x, y, w) { rect(X, x - w / 2, y - 1, w, 2, 'rgba(20,12,28,0.45)'); };
    var hp = heroPose(F); if (!it.noHero) shd(hp.x, GY, 22);
    var list = F.foes.slice().sort(function (p, q) { return p.y - q.y || q.x - p.x; });
    list.forEach(function (f) { if (!f.dead && !f.airY) shd(f.x - 4, f.y, f.tier === 'boss' ? 50 : 22); });
    // the crew at the back of the deck first (behind everyone), unless a mate is acting in front
    var back = F.mates.filter(function (m) { var p = F.matePose(m); return !p.front; }), fr = F.mates.filter(function (m) { return F.matePose(m).front; });
    back.forEach(function (m) { drawMate(F, X, m); });
    if (it.behind) it.behind(F, X, hp);
    list.forEach(function (f) { var p = foePose(F, f); if (p.y > H + 60) return; E.fig(X, f.h, { anim: p.anim, tick: p.tick, x: p.x, y: p.y, flip: !f.turned, rot: p.rot, mode: f.burn > 0 && !f.dead && (Math.floor(now / 120) & 1) ? 'tint:#FF8A2C:0.35' : '' }); });
    if (!it.noHero) drawHero(F, X, hp);
    fr.forEach(function (m) { drawMate(F, X, m); });
    if (it.mid) it.mid(F, X, hp);
    drawFx(F, X);
    F.foes.forEach(function (f) { if (f.dead || (f.state !== 'wind' && f.state !== 'big')) return; var a = now - f.wt, y = f.y - f.top - 22; if (Math.floor(a / 80) & 1 && a > 200) return; digits(X, '!', f.x - 6, y, 2, '#FF8070', COL.red, true); });
    // every enemy has a RED bar; FINISH (25 %) makes it blink gold
    list.forEach(function (f) { if (f.dead && now - f.deadT > 150) return; var w = f.tier === 'fodder' ? 14 : f.tier === 'regular' ? 22 : f.tier === 'elite' ? 32 : 46, by = R(f.y - f.top - 5 - (f.airY || 0)), pal = f.finish && !f.dead && (Math.floor(now / 160) & 1) ? { fill: COL.gold, hi: '#FFF0A8', back: '#2A0C14', trail: COL.gold } : null; hbar(X, R(f.x + f.kb - 5), by, w, f.tier === 'fodder' ? 2 : 3, f, pal); if (f.tier === 'elite') { rect(X, R(f.x + f.kb - 5 - w / 2) - 2, by - 1, 1, 5, COL.vio); rect(X, R(f.x + f.kb - 5 + w / 2) + 1, by - 1, 1, 5, COL.vio); } });
    // the captain's GREEN bar over his head; mates' green bars
    var hh = F.hero; if (!it.noHero) hbar(X, hp.x + 2, GY - topOf(E.hero) - 6, 26, 3, hh, GREEN);
    if (hh.shield > 0 && !it.noHero) { var sw = R(26 * Math.min(1, hh.shield / hh.shieldMax)); rect(X, hp.x + 2 - 13, GY - topOf(E.hero) - 9, sw, 2, '#9FE8FF'); }
    F.mates.forEach(function (m) { mateBar(F, X, m); });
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
    txt('WAVE ' + F.wave, W / 2 + 8, 12, 9, '#FFF4D8');
    plateText(F);
    if (it.hud) it.hud(F, D);
    // mate name plates (navy with a gold rim, only while he acts)
    F.plates.forEach(function (pl) { var a = now - pl.t0, p = F.matePose(pl.m), s = pl.size * (a < 90 ? 1.25 : 1), y = Math.max(16, p.y - mateTop(pl.m) - 12 - pl.dy - 4 * eo(a / 250)); if (a > pl.life - 150 && (Math.floor(a / 50) & 1)) return;
      D.save(); D.font = R(s * K) + 'px "Jersey 25", monospace'; var tw = D.measureText(pl.text).width, px = R(p.x * K), py = R(y * K); D.fillStyle = '#05070F'; D.fillRect(px - tw / 2 - 10, py - s * K * 0.78 - 6, tw + 20, s * K * 0.95 + 10); D.fillStyle = '#C98A1C'; D.fillRect(px - tw / 2 - 7, py - s * K * 0.78 - 3, tw + 14, s * K * 0.95 + 4); D.fillStyle = '#131C40'; D.fillRect(px - tw / 2 - 5, py - s * K * 0.78 - 1, tw + 10, s * K * 0.95); D.fillStyle = pl.col; D.textAlign = 'center'; D.fillText(pl.text, px, py); D.restore(); });
    F.words.forEach(function (w) { var a = now - w.t0, s = w.size * (w.pop && a < 90 ? 1.3 : 1); if (a > w.life - 160 && (Math.floor(a / 50) & 1)) return; txt(w.text, w.x, w.y - w.rise * eo(a / 300), s, w.col, 'center', w.sh); });
  }

  window.P12K = {
    W: W, H: H, GY: GY, get HX() { return HX; }, K: K, TIERS: TIERS, CREW: CREW, STEP: STEP, DMG_MUL: DMG_MUL, rect: rect, txt: txt, hbar: hbar, fmt: fmt, Fight: Fight, GREEN: GREEN,
    get F() { return F; }, get X() { return X; }, get D() { return D; },
    boot: function (cv) { D = cv.getContext('2d'); D.imageSmoothingEnabled = false; wc = document.createElement('canvas'); wc.width = W; wc.height = H; X = wc.getContext('2d'); X.imageSmoothingEnabled = false; },
    start: function (item) { F = new Fight(item); if (item.init) item.init(F); return F; },
    step: function (ms) { var n = Math.round(ms / STEP); for (var i = 0; i < n; i++) F.update(); },
    tick: function () { F.update(); },
    draw: function () { draw(F); },
    pose: heroPose, foePose: foePose, topOf: topOf, mateTop: mateTop, mspr: mspr, drawMateFig: drawMateFig
  };
})();
