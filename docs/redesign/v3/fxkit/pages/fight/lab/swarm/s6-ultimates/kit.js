/* S6 STRANGE FRUITS (swarm lane, brief 039): the kit. Built ON the dojo engine (../../dojo/engine.js + clips.js for BEATS); nothing there is edited.
   - the DECK DRESS (same deck as the fight staging): mast + furled sail on the left, moon, far island, three rail lanterns; optional props a skill can
     use or move (barrels, a crate, the anchor over the rail). Skills act on it through hooks on the clip: c.lit, c.moon, c.props, c.sail.
   - extra scene palettes added at run time (paper day, brass sepia, gravity violet, dice gold): one pre-made background each (portable).
   - a timeline helper T (hero pose segments, the last added wins; poses default to NO weapon: every item here is a fruit cast).
   - T.own(g0, g1, fn): the engine's foe is hidden in [g0, g1) and the skill draws him itself (inside a bubble, shrunk, folded, in the glass...).
   - fx 's6fn': an inline painter fn(X, g, a, u) (game time g, age a) so each skill owns its drawing without a new engine type.
   - a piecewise TIMELINE for clips whose game time runs BACKWARDS (the clockwork rewind): c.timeline([[realMs, g0, g1, kind], ...]).
   Every skill: S6.reg(id, meta, build(full)) -> clips 's6/<id>S' (short) and 's6/<id>F' (full = the short form + a NEW BEAT). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, FXT = E.FXT, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, dith = E.dith, PAL = E.PAL;
  var RAR = { common: { band: '#3A4660', col: '#D8E0EA' }, rare: { band: '#1E4E8A', col: '#9FE8FF' }, epic: { band: '#4A2080', col: '#E0C0FF' }, legendary: { band: '#7A4A08', col: COL.gold }, mythical: { band: '#5A0A18', col: '#FF8070' } };

  /* ------------------------------------------------------------ extra palettes (pre-made recoloured decks) */
  PAL.s6paper = { sky: '#E8DCC0', sky2: '#DCCCA8', sky3: '#CDB98E', sea: '#9FB4B8', seaL: '#E8F0E8', rail: '#5A4632', post: '#7A6046', railL: '#A08462', under: '#6A5440', deck: '#B89C74', deckL: '#D0B890', deckD: '#8A7456', star: '#C8B48C' };
  PAL.s6brass = { sky: '#2A1A0C', sky2: '#3E2812', sky3: '#5A3A18', sea: '#4A3214', seaL: '#C98A1C', rail: '#24160A', post: '#4A2E12', railL: '#8A5A24', under: '#2E1C0C', deck: '#4A2E12', deckL: '#5E3C18', deckD: '#24160A', star: '#FFD23C' };
  PAL.s6grav = { sky: '#120A24', sky2: '#1E1038', sky3: '#2C1850', sea: '#1A0E36', seaL: '#5A3AA0', rail: '#100820', post: '#2A1848', railL: '#46307A', under: '#180C2C', deck: '#2A1848', deckL: '#3A2460', deckD: '#100820', star: '#C9A0FF' };
  PAL.s6gold = PAL.gold;

  /* ------------------------------------------------------------ the deck dress */
  var LX = [60, 176, 240];
  function dcols(name) { var p = PAL[name] || PAL.deck;
    if (name === 'deck') return { sail: '#D8C8A0', sailD: '#A8946C', sailL: '#F0E6C8', seam: '#8C7A58', mast: '#4A2E1A', mastL: '#7A4E2C', moon: '#FFF4D8', moonD: '#E0CFA0', isle: '#141A44', isleL: '#1E2660' };
    if (name === 'night') return { sail: '#8C8470', sailD: '#5E5644', sailL: '#B0A88E', seam: '#4A4232', mast: '#2E1C12', mastL: '#4A2E1A', moon: '#FFFBEA', moonD: '#D8CCA8', isle: '#080A22', isleL: '#10163A' };
    if (name === 's6paper') return { sail: '#FFF8E8', sailD: '#D8C8A8', sailL: '#FFFFFF', seam: '#B8A684', mast: '#5A4632', mastL: '#8A7456', moon: '#FFFFFF', moonD: '#E8DCC0', isle: '#B8A684', isleL: '#CDB98E' };
    return { sail: p.railL, sailD: p.post, sailL: p.star, seam: p.rail, mast: p.rail, mastL: p.post, moon: p.star, moonD: p.seaL, isle: p.sky, isleL: p.sky2 }; }
  function moonDisc(X, x, y, r, k) { x = R(x); y = R(y); r = Math.max(1, R(r)); X.fillStyle = k.moon; disc(X, x, y, r, 1); X.fillStyle = k.moonD; [[-0.35, -0.3, 0.22], [0.3, 0.2, 0.18], [-0.1, 0.45, 0.12], [0.45, -0.4, 0.1]].forEach(function (q) { disc(X, x + q[0] * r, y + q[1] * r, Math.max(1, q[2] * r), 1); }); }
  function dressBg(c, X, g, t, ox, oy) {
    var name = c.bg ? c.bg(g, t) || 'deck' : 'deck', k = dcols(name), x;
    X.save(); X.translate(ox, oy);
    X.fillStyle = k.isle; for (x = 146; x < W + 14; x++) { var hh = R(5 + 4 * Math.sin((x - 146) * 0.045) + 2 * Math.sin(x * 0.17)); if (hh > 0) X.fillRect(x, 86 - hh, 1, hh); }
    X.fillStyle = k.isleL; for (x = 150; x < W + 14; x += 7) X.fillRect(x, 86 - R(3 + 3 * Math.sin((x - 146) * 0.045)), 2, 1);
    var m = c.moon ? c.moon(g, t) : null; if (!m) m = { x: 210, y: 24, r: 11 };
    if (!m.hide) moonDisc(X, m.x, m.y, m.r, k);
    var sw = c.sway ? c.sway(g, t) : 0;
    X.fillStyle = k.mast; X.fillRect(15, 0, 6, 118); X.fillStyle = k.mastL; X.fillRect(16, 0, 1, 118);
    X.fillStyle = k.mast; X.fillRect(0, 11, 52, 3); X.fillStyle = k.mastL; X.fillRect(0, 11, 52, 1);
    for (x = 0; x < 48; x++) { var top = 14, bot = R(60 + 4 * Math.sin(x / 48 * Math.PI) + sw * Math.sin(x / 48 * Math.PI)), col = x > 40 ? k.sailD : (x % 12 === 6 ? k.seam : k.sail);
      X.fillStyle = col; X.fillRect(x, top, 1, bot - top); X.fillStyle = k.sailL; X.fillRect(x, top, 1, 2); X.fillStyle = k.sailD; X.fillRect(x, bot - 3, 1, 3); }
    X.restore();
  }
  /* lanterns: lit[i] 0 off, 1 on, 2 flare; c.flame(g) = 'up' | 'down' | number (sideways) bends the flames (gravity reads in the flames) */
  function lanterns(c, X, g, t) { var lit = c.lit ? c.lit(g, t) : [1, 1, 1], fl = c.flame ? c.flame(g, t) : 0, sw = c.lswing ? c.lswing(g, t) : [0, 0, 0];
    for (var i = 0; i < 3; i++) { var x = R(LX[i] + (sw[i] || 0)), top = 90; X.fillStyle = COL.ink; pline(X, LX[i], top, x, top + 3, 1); X.fillRect(x - 3, 93, 7, 8);
      if (lit[i]) { if (lit[i] > 1) { X.fillStyle = COL.fire; disc(X, x, 97, 9, 0.25); } X.fillStyle = '#FFB03C'; disc(X, x, 97, 6, 0.25); X.fillStyle = COL.fire; X.fillRect(x - 2, 94, 5, 6); X.fillStyle = COL.pale; X.fillRect(x - 1, 95, 3, 3);
        if (fl === 'up') { X.fillStyle = COL.fire; X.fillRect(x - 1, 90, 3, 4); X.fillStyle = COL.pale; X.fillRect(x, 89, 1, 3); }
        else if (fl === 'down') { X.fillStyle = COL.fire; X.fillRect(x - 1, 100, 3, 4); X.fillStyle = COL.pale; X.fillRect(x, 101, 1, 3); } }
      else { X.fillStyle = '#2A1E18'; X.fillRect(x - 2, 94, 5, 6); X.fillStyle = '#4A3A30'; X.fillRect(x - 1, 95, 1, 2); }
      X.fillStyle = COL.goldD; X.fillRect(x - 3, 92, 7, 2); } }

  /* ------------------------------------------------------------ props (barrels, crate, anchor): c.props(g) -> [{k, x, y, rot, sq}] */
  function barrel(X, x, y, rot, sq) { x = R(x); y = R(y); var h = R(22 * (sq || 1)), w0 = 9;
    X.save(); X.translate(x, y); if (rot) X.rotate(rot);
    for (var r = 0; r < h; r++) { var u = r / (h - 1), w = R(w0 * (0.78 + 0.22 * Math.sin(Math.PI * u))), yy = -h + r;
      X.fillStyle = COL.ink; X.fillRect(-w - 1, yy, 2 * w + 2, 1); X.fillStyle = COL.wood; X.fillRect(-w, yy, 2 * w, 1); X.fillStyle = COL.woodL; X.fillRect(-w + 2, yy, 3, 1); X.fillStyle = COL.woodD; X.fillRect(w - 3, yy, 3, 1); X.fillRect(-1, yy, 1, 1);
      var hoop = r === 3 || r === 4 || r === h - 5 || r === h - 4; if (hoop) { X.fillStyle = r === 3 || r === h - 5 ? '#9AA6B8' : '#5A6478'; X.fillRect(-w, yy, 2 * w, 1); } }
    X.fillStyle = COL.ink; X.fillRect(-w0 + 1, -h - 1, 2 * w0 - 2, 1); X.fillRect(-w0 + 1, 0, 2 * w0 - 2, 1);
    X.restore(); }
  function crate(X, x, y, rot) { x = R(x); y = R(y); X.save(); X.translate(x, y); if (rot) X.rotate(rot);
    X.fillStyle = COL.ink; X.fillRect(-9, -17, 18, 18); X.fillStyle = '#A0703C'; X.fillRect(-8, -16, 16, 16); X.fillStyle = '#C8904C'; X.fillRect(-8, -16, 16, 2); X.fillStyle = '#6B4428'; X.fillRect(-8, -16, 2, 16); X.fillRect(6, -16, 2, 16); pline(X, -6, -14, 5, -2, 2); X.restore(); }
  function anchor(X, x, y, rot, s) { x = R(x); y = R(y); s = s || 1; X.save(); X.translate(x, y); if (rot) X.rotate(rot);
    function bar(x0, y0, x1, y1, w) { X.fillStyle = COL.ink; pline(X, x0 * s, y0 * s, x1 * s, y1 * s, w + 2); }
    function bar2(x0, y0, x1, y1, w, col) { X.fillStyle = col; pline(X, x0 * s, y0 * s, x1 * s, y1 * s, w); }
    bar(0, -26, 0, 8, 4); bar(-9, -18, 9, -18, 3); bar(-14, 0, 0, 10, 4); bar(14, 0, 0, 10, 4); bar(-14, 0, -16, -6, 4); bar(14, 0, 16, -6, 4);
    bar2(0, -26, 0, 8, 4, '#5A6478'); bar2(-9, -18, 9, -18, 3, '#5A6478'); bar2(-14, 0, 0, 10, 4, '#5A6478'); bar2(14, 0, 0, 10, 4, '#5A6478'); bar2(-14, 0, -16, -6, 4, '#5A6478'); bar2(14, 0, 16, -6, 4, '#5A6478');
    bar2(-1, -26, -1, 6, 1, '#9AA6B8'); bar2(-13, 0, -1, 8, 1, '#9AA6B8');
    X.fillStyle = COL.ink; disc(X, 0, -30 * s, 5 * s, 1); X.fillStyle = '#5A6478'; disc(X, 0, -30 * s, 4 * s, 1); X.fillStyle = COL.ink; disc(X, 0, -30 * s, 2 * s, 1);
    X.restore(); }
  function props(c, X, g, t) { if (!c.props) return; c.props(g, t).forEach(function (p) { if (p.hide) return; if (p.k === 'barrel') barrel(X, p.x, p.y, p.rot, p.sq); else if (p.k === 'crate') crate(X, p.x, p.y, p.rot); else if (p.k === 'anchor') anchor(X, p.x, p.y, p.rot, p.s); }); }

  /* ------------------------------------------------------------ generic painters */
  FXT.s6fn = function (X, f, a, u, g) { if (g < -1e8) return; f.fn(X, g, a, u); };
  function ink1(X, x0, y0, x1, y1, w, col, lv) { X.fillStyle = COL.ink; pline(X, x0, y0, x1, y1, w + 2, lv); X.fillStyle = col; pline(X, x0, y0, x1, y1, w, lv); }
  /* coins that fly in arcs to the counter (rewards fly to where they are counted) */
  FXT.s6coins = function (X, f, a) { var rr = rng(f.seed || 5); for (var i = 0; i < f.n; i++) { var sx = f.x0 + (rr() - 0.5) * (f.spread || 12), sy = f.y0 + (rr() - 0.5) * 6, up = 20 + rr() * 30, q = (a - i * f.gap) / f.dur; if (q < 0 || q >= 1) continue; var e = ei(q), x = lerp(sx, W - 16, e), y = lerp(sy, 12, e) - Math.sin(Math.PI * q) * up;
      X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 2, 5, 5); X.fillStyle = COL.goldD; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = (Math.floor(a / 60 + i) & 1) ? COL.gold : COL.pale; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); } };
  /* a big pixel fist (the hero's skin + sleeve), pointing dir (1 right, -1 left, 'down', 'up'), at (x, y) = the knuckles */
  function fist(X, x, y, dir, s) { s = s || 2; x = R(x); y = R(y); X.save(); X.translate(x, y);
    if (dir === 'down') X.rotate(Math.PI / 2); else if (dir === 'up') X.rotate(-Math.PI / 2); else if (dir === -1) X.scale(-1, 1);
    var rows = ['..oooooo....', '.osssssso...', 'osssSssSso..', 'osssssssssoo', 'oSsssssssbbb', 'osssssssbbbb', '.osssssssbbb', '..ooooooo...'], cl = { o: COL.ink, s: '#F2B48C', S: '#C8805C', b: '#2E8C8C' };
    for (var r = 0; r < rows.length; r++) for (var q = 0; q < rows[r].length; q++) { var ch = rows[r][q]; if (ch === '.') continue; X.fillStyle = cl[ch]; X.fillRect(-q * s, (r - 4) * s, s, s); }
    X.restore(); }

  /* ------------------------------------------------------------ the timeline helper */
  var HER = {};
  function T0(o, full) {
    var c = new Clip('s6', o.name), f = new Foe(E.foeH(o.foe || 'cadet'), FX + (o.dx === undefined ? 6 : o.dx), -250, 200);
    c.foes.push(f); c.rarity = o.rarity; c.full = !!full;
    var T = { c: c, f: f, h: E.hero, segs: [], full: !!full, o: o, cx: f.x - 6, cy: GY - 30, rr: RAR[o.rarity], tr: o.trail || COL.orange, owns: [] };
    T.pose = function (g0, g1, fn) { T.segs.push({ g0: g0, g1: g1, fn: typeof fn === 'function' ? fn : (function (p) { return function () { return p; }; })(fn) }); };
    T.home = function (g0, d, x0, y0) { T.pose(g0, g0 + d + 1, function (g) { var p = B.hop(g, g0, d, x0, HX, 12, y0); p.trail = T.tr; return p; }); T.pose(g0 + d, 1e9, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; }); };
    T.cam = function (at, ms, z) { var c0 = c.cam; c.cam = function (g, t) { var a = t < 0 ? -1 : t - c.realOf(at); if (a >= 0 && a < (ms || 110)) { var hp = c.hero(g); return { z: z || 2, x: ((hp ? hp.x : HX) + f.posAt(g).x - 6) / 2, y: GY - 34 }; } return c0 ? c0(g, t) : null; }; };
    T.bgAt = function (a0, a1, pal) { var b0 = c.bg; c.bg = function (g, t) { return g >= a0 && g < a1 ? pal : (b0 ? b0(g, t) : 'deck'); }; };
    /* the foe is the skill's own drawing in [g0, g1): fn(X, g) is called in the 'back' layer (or 'front' with front: 1) */
    T.own = function (g0, g1, fn, front) { T.owns.push({ g0: g0, g1: g1, fn: fn, front: front }); var v0 = f.visible; f.visible = function (g) { for (var i = 0; i < T.owns.length; i++) if (g >= T.owns[i].g0 && g < T.owns[i].g1) return false; return Foe.prototype.visible.call(f, g); }; };
    T.foe = function (X, g, o) { o = o || {}; var p = f.posAt(g); E.fig(X, f.h, { anim: o.anim || 'hit', tick: o.tick === undefined ? 1 : o.tick, x: o.x === undefined ? p.x : o.x, y: o.y === undefined ? p.y : o.y, flip: true, sx: o.sx, sy: o.sy, rot: o.rot, mode: o.mode || '', clipY: o.clipY, outline: o.outline }); };
    /* fruit cast poses (no weapon): a charge with sparks pulled in, then the open palm */
    T.charge = function (g0, g1, x, col) { T.pose(g0, g1, function (g) { var a = g - g0, tr2 = Math.floor(g / 33) & 1 && a > (g1 - g0) * 0.4 ? 1 : 0; return { anim: 'palm', tick: Math.min(2, Math.floor(a / 90)), x: (x === undefined ? HX : x) + tr2 - 1, outline: a > (g1 - g0) * 0.55 && (Math.floor(g / 50) & 1) ? (col || T.rr.col) : null }; }); c.fx.push({ type: 'gather', g0: g0, x: (x === undefined ? HX : x) + 12, y: GY - 34, r: 26, n: 12, seed: g0 + 3, life: g1 - g0, cols: o.gcols || [COL.pale, T.tr, COL.gold] }); };
    T.palm = function (g0, g1, x) { T.pose(g0, g1, function (g) { var a = g - g0; return { anim: 'palm', tick: a < 50 ? 3 : a < 160 ? 4 : Math.min(7, 5 + Math.floor((a - 160) / 120)), x: x === undefined ? HX : x, sx: a < 50 ? 1.12 : 1, sy: a < 50 ? 0.92 : 1 }; }); };
    T.hold = function (g0, g1, p) { T.pose(g0, g1, p); };
    T.coins = function (g, x, y, n, o) { o = o || {}; c.fx.push({ type: 's6coins', g0: g, x0: x, y0: y, n: n || 6, gap: o.gap || 50, dur: o.dur || 520, seed: g, spread: o.spread || 14, life: (n || 6) * (o.gap || 50) + (o.dur || 520) + 20 }); var base = o.base === undefined ? 1240 : o.base, per = o.per || 25, gap = o.gap || 50, dur = o.dur || 520, n2 = n || 6, c0 = c.hcount;
      c.count = function (gg) { var k = 0, bump = false; for (var i = 0; i < n2; i++) { var arr = g + i * gap + dur; if (gg >= arr) { k++; if (gg - arr < 60) bump = true; } } var pr = c0 ? c0(gg) : { n: base, bump: false }; return { n: pr.n + k * per, bump: bump || pr.bump }; }; c.hcount = c.count; c.count = null; };
    if (!o.noShout) c.shoutAt(o.shoutAt || 0, o.name + '!', { band: T.rr.band, col: T.rr.col, dur: 620 });
    c.hero = function (g) { var p = null; for (var i = T.segs.length - 1; i >= 0; i--) { var s = T.segs[i]; if (g >= s.g0 && g < s.g1) { p = s.fn(g); break; } } if (!p) p = { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; if (!p.h) p.h = T.h; if (!p.trail) p.trail = T.tr; if (p.nw === undefined) p.nw = o.sword ? 0 : 1; return p; };
    return T;
  }
  function big(T) { return T.o.rarity === 'legendary' || T.o.rarity === 'mythical'; }
  function hit(T, g, o) { o = o || {}; if (o.white === undefined) o.white = 0; if (o.star === undefined) o.star = 7; if (o.kb === undefined) o.kb = 2; T.c.hit(T.f, g, o); }
  function kill(T, g, o) { o = o || {}; var d = o.death || 'star', bg2 = big(T);
    var h = { dmg: o.dmg || 100, size: o.size || (bg2 ? 4 : 3), ncol: o.ncol || COL.gold, nshade: o.nshade || COL.orange, kb: 0, stop: o.stop === undefined ? (bg2 ? 160 : 110) : o.stop, shake: o.shake === undefined ? (bg2 ? 6 : 3) : o.shake, shakeDur: o.shakeDur, dir: 'xy', star: o.star === undefined ? 14 : o.star, sparks: o.sparks || 12, sparkCols: o.sparkCols, col: o.col || COL.pale, kill: 1, launch: o.launch || [300, -420, 11], death: d, white: o.white === undefined ? 0 : o.white, num: o.num || [-4, -6], numLife: o.numLife || (bg2 ? 800 : 600), numDelay: o.numDelay || 0, count: o.count, countFrom: o.countFrom, sx: o.sx, sy: o.sy };
    T.c.hit(T.f, g, h); if (d === 'shatter' || d === 'split') T.f.death.hold = h.stop; if (T.f.death.hold === undefined) T.f.death.hold = 100; if (o.inPlace) T.f.death.inPlace = 1;
    if (!o.noFx) B.deathFx(T.c, T.f, g, d, { col: o.col || COL.pale, pow: o.pow }); }
  function fin(T, dur, keys, best) { var c = T.c; c.dur = dur; c.keys = keys.filter(function (k) { return k >= 0 && k <= dur; }).sort(function (a, b) { return a - b; }); c.best = best; var own = c.paint;
    c.paint = function (X, g, t, layer, ox, oy) {
      if (layer === 'bg') dressBg(c, X, g, t, ox, oy);
      if (layer === 'back') { props(c, X, g, t); if (!c.lanternFront) lanterns(c, X, g, t); T.owns.forEach(function (w) { if (!w.front && g >= w.g0 && g < w.g1) w.fn(X, g, t); }); }
      if (layer === 'top' && !c.noHud) { if (c.hudAt) c.hudAt(X, g, t); else hud(c, X, g, t); }
      if (own) own(X, g, t, layer, ox, oy);
      if (layer === 'front') { if (c.lanternFront) lanterns(c, X, g, t); T.owns.forEach(function (w) { if (w.front && g >= w.g0 && g < w.g1) w.fn(X, g, t); }); } };
    return c; }

  /* ------------------------------------------------------------ a piecewise timeline (game time may run backwards). pieces: [realMs, g0, g1, kind] */
  function timeline(c, pieces) { var P2 = [], t = 0; pieces.forEach(function (p) { P2.push({ t0: t, d: p[0], g0: p[1], g1: p[2], kind: p[3] || (p[1] === p[2] ? 'hit' : 'run') }); t += p[0]; }); var total = t;
    c.warp = function (tt) { for (var i = 0; i < P2.length; i++) { var p = P2[i]; if (tt < p.t0 + p.d || i === P2.length - 1) return p.g0 + (p.g1 - p.g0) * clamp((tt - p.t0) / p.d, 0, 1); } return P2[P2.length - 1].g1; };
    c.realOf = function (g) { for (var i = 0; i < P2.length; i++) { var p = P2[i]; if (p.g1 === p.g0) { if (g === p.g0) return p.t0; continue; } if (p.g1 < p.g0) continue; if (g >= p.g0 && g <= p.g1) return p.t0 + (g - p.g0) / (p.g1 - p.g0) * p.d; } return g < P2[0].g0 ? g : total + g; };
    c.stopAt = function (tt) { for (var i = 0; i < P2.length; i++) { var p = P2[i]; if (tt >= p.t0 && tt < p.t0 + p.d) return p.g0 === p.g1 ? { st: { s: p.g0, len: 0, real: p.d, kind: p.kind }, age: tt - p.t0 } : null; } return null; };
    c.slowAt = function (tt) { for (var i = 0; i < P2.length; i++) { var p = P2[i]; if (tt >= p.t0 && tt < p.t0 + p.d && p.g1 !== p.g0 && Math.abs(p.g1 - p.g0) < p.d * 0.9 && p.kind !== 'rev') return { st: p, age: tt - p.t0, u: (tt - p.t0) / p.d }; } return null; };
    c.pieceAt = function (tt) { for (var i = 0; i < P2.length; i++) { var p = P2[i]; if (tt >= p.t0 && tt < p.t0 + p.d) return { p: p, u: (tt - p.t0) / p.d, age: tt - p.t0 }; } return null; };
    c.realDur = function () { return total; }; c.realKeys = true; return c; }


  /* ------------------------------------------------------------ S6: the HUD (drawn in the 'top' layer on the composed frame, so an ultimate can CUT, TEAR, CRACK or COVER it) */
  var GL = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
    S: '111100111001111', H: '101101111101101', I: '111010010010111', P: '111101111100100', '/': '001001010100100', B: '110101110101110', O: '111101101101111', N: '101111111111101', ' ': '000000000000000', A: '010101111101101', E: '111100110100111', R: '110101110101101', T: '111010010010010', D: '110101101101110', '!': '010010010000010', X: '101101010101101', '+': '000010111010000', Z: '111001010100111', K: '101110100110101', U: '101101101101111', L: '100100100100111', C: '111100100100111', Y: '101101010010010', W: '101101111111101', M: '101111111101101', G: '111100101101111', F: '111100110100100', V: '101101101101010', J: '001001001101111', Q: '111101101111001' };
  function txt(X, str, x, y, s, col, ink) { x = R(x); y = R(y); s = s || 1; for (var pass = ink === false ? 1 : 0; pass < 2; pass++) for (var i = 0; i < str.length; i++) { var b = GL[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') { var X0 = x + i * 4 * s + q * s, Y0 = y + r * s; if (pass === 0) { X.fillStyle = COL.ink; X.fillRect(X0 - 1, Y0 - 1, s + 2, s + 2); } else { X.fillStyle = col; X.fillRect(X0, Y0, s, s); } } } }
  function txtW(str, s) { return str.length * 4 * (s || 1) - (s || 1); }
  var ICO = { fist: ['..ooooo..', '.osssSso.', 'osssssSso', 'osSsSsSso', 'osssssssso', '.osssssso', '..oooooo.'], sword: ['.......oo', '......oLo', '.....oLo.', '..o.oLo..', '..ooLo...', '...oo....', '..ogoo...', '.ogo..o..', '.oo......'], fruit: ['....oo...', '...ogo...', '..ooooo..', '.ofFffFo.', 'offFffffo', 'ofFfffFfo', 'offfFfffo', '.offfffo.', '..ooooo..'],
    ult: ['....o....', '...oPo...', '..oPpPo..', 'ooPpppPoo', 'oPpppppPo', 'ooPpppPoo', '..oPpPo..', '...oPo...', '....o....'] };
  var ICOL = { o: COL.ink, s: '#F2B48C', S: '#C8805C', L: '#D8E0EA', g: COL.gold, f: '#FF8A2C', F: '#FFD23C', p: '#FF2E63', P: '#FFC0D0' };
  function icon(X, k, x, y) { var rows = ICO[k]; for (var r = 0; r < rows.length; r++) for (var q = 0; q < rows[r].length; q++) { var ch = rows[r][q]; if (ch === '.') continue; X.fillStyle = ICOL[ch]; X.fillRect(x + q, y + r, 1, 1); } }
  var TILE = { y: 127, x: [189, 206, 223, 240], w: 15 };
  function tile(X, i, g, c) { var x = TILE.x[i], y = TILE.y, w = TILE.w, ult = i === 3, pr = ult && g >= 0 && g < 90, fill = ult ? (g < 0 ? 1 : clamp((g - (c.dur - 600)) / 600, 0, 1)) : 1;
    X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, w + 2, w + 2); X.fillStyle = ult ? (pr ? COL.pale : '#FF2E63') : COL.goldD; X.fillRect(x, y, w, w); X.fillStyle = '#131C40'; X.fillRect(x + 1, y + 1, w - 2, w - 2);
    if (ult && fill < 1) { X.fillStyle = '#5A0A18'; X.fillRect(x + 1, y + 1 + R((w - 2) * (1 - fill)), w - 2, R((w - 2) * fill)); } else if (ult) { X.fillStyle = (Math.floor(g / 120) & 1) ? '#3A0A28' : '#2A0C30'; X.fillRect(x + 1, y + 1, w - 2, w - 2); }
    X.fillStyle = '#24336A'; X.fillRect(x + 1, y + 1, w - 2, 1); icon(X, ['fist', 'sword', 'fruit', 'ult'][i], x + 3, y + 3); if (pr) { X.fillStyle = COL.pale; ring(X, x + 7, y + 7, 9 + g / 12, 1, 1, 1); } }
  function coinCount(c, g) { return c.hcount ? c.hcount(g) : { n: 1240, bump: false }; }
  /* hud(c, X, g, t, o): o = { only: 'top'|'bot', dx, dy } (an ultimate can draw the parts separately and move them) */
  function hud(c, X, g, t, o) { o = o || {}; var dx = o.dx || 0, dy = o.dy || 0, i;
    if (o.only !== 'bot') { var gx = 92 + dx, gy = 3 + dy; X.fillStyle = COL.ink; X.fillRect(gx - 1, gy - 1, 74, 17); X.fillStyle = '#131C40'; X.fillRect(gx, gy, 72, 15); X.fillStyle = COL.goldD; X.fillRect(gx, gy + 14, 72, 1); X.fillStyle = '#24336A'; X.fillRect(gx, gy, 72, 1); var gtx = c.goal ? c.goal(g) : 'SHIP 6/10'; txt(X, gtx, gx + 3, gy + 3, 2, gtx === 'SHIP 6/10' ? COL.pale : COL.gold);
      var cn = coinCount(c, g), s = cn.bump ? 3 : 2, str = String(cn.n), cx2 = W - 11 + dx, cy2 = 9 + dy; X.fillStyle = COL.ink; disc(X, cx2, cy2, 6, 1); X.fillStyle = COL.goldD; disc(X, cx2, cy2, 5, 1); X.fillStyle = COL.gold; disc(X, cx2 - 1, cy2 - 1, 4, 1); X.fillStyle = COL.pale; X.fillRect(cx2 - 3, cy2 - 3, 2, 2);
      E.digits(X, str, cx2 - 9 - txtW(str, s) + 0, cy2 - R(5 * s / 2), s, COL.gold, COL.orange, false); }
    if (o.only !== 'top') { X.save(); X.translate(dx, dy); for (i = 0; i < 4; i++) tile(X, i, g, c); X.restore(); }
    if (o.only !== 'top' && !o.noOrb && g >= 0 && g < 200) { var q = eo(g / 200), ox2 = lerp(TILE.x[3] + 7, HX + 8, q) + dx, oy2 = lerp(TILE.y + 7, GY - 36, q) - Math.sin(Math.PI * q) * 30 + dy; X.fillStyle = '#5A0A18'; disc(X, ox2 - 3, oy2 + 2, 3, 1); X.fillStyle = '#FF2E63'; disc(X, ox2, oy2, 4, 1); X.fillStyle = '#FFC0D0'; disc(X, ox2 + 1, oy2 - 1, 2, 1); } }
  /* snapshots of the composed frame (for cutting, tearing, sliding it) */
  var SNAPS = {};
  function snap(X, name) { var cv = SNAPS[name || 'a']; if (!cv) { cv = SNAPS[name || 'a'] = document.createElement('canvas'); cv.width = W; cv.height = H; } var g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(X.canvas, 0, 0); return cv; }
  function blank(name, w, h) { var cv = SNAPS[name]; if (!cv) { cv = SNAPS[name] = document.createElement('canvas'); cv.width = w || W; cv.height = h || H; } var g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); return cv; }
  /* draw the hero again on top (the one thing an ultimate never cuts, tears or covers) */
  function heroOn(c, X, g, o) { var p = c.hero(g); if (!p || p.hide) return; o = o || {}; E.fig(X, p.h || E.hero, { anim: p.anim, tick: p.tick, x: p.x + (o.dx || 0), y: (p.y === undefined ? GY : p.y) + (o.dy || 0), flip: p.flip, trail: p.trail, sx: p.sx, sy: p.sy, rot: p.rot, nw: p.nw, mode: o.mode || p.mode || '', outline: o.outline }); }
  PAL.s6dawn = { sky: '#3A2050', sky2: '#7A3A6A', sky3: '#E0706A', sea: '#5A3A6A', seaL: '#FFB08A', rail: '#3A2030', post: '#5A3440', railL: '#8A5060', under: '#3E2434', deck: '#5A3440', deckL: '#7A4A50', deckD: '#3A2030', star: '#FFD8C8' };
  PAL.s6noon = { sky: '#5AB8E8', sky2: '#7ACCF0', sky3: '#B8E8FF', sea: '#2A8AC8', seaL: '#E8FFFF', rail: '#5A3A1E', post: '#8A5A30', railL: '#C08A4A', under: '#6A4424', deck: '#9A6838', deckL: '#C08A50', deckD: '#6A4424', star: '#FFFFFF' };
  PAL.s6dusk = { sky: '#4A1A30', sky2: '#9A3A30', sky3: '#FF8A3C', sea: '#6A2A28', seaL: '#FFC060', rail: '#3A1810', post: '#6A3018', railL: '#A05A28', under: '#4A2010', deck: '#6A3018', deckL: '#8A4420', deckD: '#3A1810', star: '#FFD23C' };
  PAL.s6film = { sky: '#6A5A44', sky2: '#7A6A50', sky3: '#8A7A5C', sea: '#5A4C3A', seaL: '#C8B48C', rail: '#2A2018', post: '#3A3024', railL: '#5A4C3A', under: '#2E2620', deck: '#4A3E30', deckL: '#5A4C3A', deckD: '#2A2018', star: '#E8DCC0' };
  /* a mythical cut-in frame helper: black screen, the hero's bust at k in a box, then the custom draw on top */
  function bust(L, h, x, y, k) { E.fig; window.PEOPLE.draw(L, h || E.hero, R(x), R(y), { size: 'bust', k: k || 2 }); }

  var LIST = [];
  window.S6 = { list: LIST, hud: hud, txt: txt, txtW: txtW, snap: snap, blank: blank, heroOn: heroOn, bust: bust, TILE: TILE, tile: tile, icon: icon, RAR: RAR, LX: LX, T0: T0, hit: hit, kill: kill, fin: fin, ink1: ink1, fist: fist, barrel: barrel, crate: crate, anchor: anchor, moonDisc: moonDisc, dcols: dcols, timeline: timeline,
    reg: function (id, meta, build) { meta.id = id; LIST.push(meta); E.def('s6', id + 'S', function () { return build(false); }); E.def('s6', id + 'F', function () { return build(true); }); } };
})();
