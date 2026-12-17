/* M6 REWARDS base (from M5 CREW base) (copied from ../m3-hero-looks/m3kit.js, 2026-12-14; renamed M3 -> M6B). Built on the dojo engine (../../dojo/engine.js + clips.js for BEATS), loaded, never edited.
   - the DECK DRESS (copied from ../s5-beast/kit.js and trimmed): mast + sail, moon, far island, three rail lanterns.
   - ANCHORS: where the hero's head, weapon hand, off hand, chest, pelvis and crest are on any (anim, tick, flip, sx, sy): read from the builder's own frame info,
     so worn pieces (a cape, a lantern, a gear) sit on HIM in every pose. Cached per pose.
   - the SHOWREEL: one shared choreography so items differ only in the look: idle -> crouch -> dash in -> rising cut, low chop, lunge thrust (kill) -> victory.
   - pixel drawing helpers: scanline polygons with a 1 px ink outline (whole pixels, no smoothing), cloth, rainbow, coins that fly to the counter.
   Every item: M3.reg(id, meta, build) -> clip 'm3/<id>'. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, FXT = E.FXT, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, dith = E.dith, PAL = E.PAL;
  var RB = ['#FF4A5A', '#FF9A2E', '#FFE14A', '#5FE08A', '#4AB8FF', '#A66BFF'], RBD = ['#8A1A2A', '#8A4A10', '#8A7A10', '#1E6A3A', '#1A4A8A', '#4A2A80'];
  var RARC = { common: '#8E9CBC', rare: '#3E8BFF', epic: '#A64DFF', legendary: '#FF9A1F', mythical: '#FF2E63' };

  /* ------------------------------------------------------------ the deck dress */
  var LX = [60, 176, 240];
  function dcols(name) {
    if (name === 'night') return { sail: '#8C8470', sailD: '#5E5644', sailL: '#B0A88E', seam: '#4A4232', mast: '#2E1C12', mastL: '#4A2E1A', moon: '#FFFBEA', moonD: '#D8CCA8', isle: '#080A22', isleL: '#10163A' };
    if (name === 'deck' || !PAL[name]) return { sail: '#D8C8A0', sailD: '#A8946C', sailL: '#F0E6C8', seam: '#8C7A58', mast: '#4A2E1A', mastL: '#7A4E2C', moon: '#FFF4D8', moonD: '#E0CFA0', isle: '#141A44', isleL: '#1E2660' };
    var p = PAL[name]; return { sail: p.railL, sailD: p.post, sailL: p.star, seam: p.rail, mast: p.rail, mastL: p.post, moon: p.star, moonD: p.seaL, isle: p.sky, isleL: p.sky2 };
  }
  function moonDisc(X, x, y, r, k) { x = R(x); y = R(y); r = Math.max(1, R(r));
    for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); X.fillStyle = k.moon; X.fillRect(x - w, y + dy, 2 * w + 1, 1); }
    X.fillStyle = k.moonD; [[-0.35, -0.3, 0.22], [0.3, 0.2, 0.18], [-0.1, 0.45, 0.12], [0.45, -0.4, 0.1]].forEach(function (q) { disc(X, x + q[0] * r, y + q[1] * r, Math.max(1, q[2] * r), 1); }); }
  function dressBg(c, X, g, t, ox, oy) {
    var name = c.bg ? c.bg(g, t) || 'deck' : 'deck', k = dcols(name), x;
    X.save(); X.translate(ox, oy);
    X.fillStyle = k.isle; for (x = 146; x < W + 14; x++) { var hh = R(5 + 4 * Math.sin((x - 146) * 0.045) + 2 * Math.sin(x * 0.17)); if (hh > 0) X.fillRect(x, 86 - hh, 1, hh); }
    X.fillStyle = k.isleL; for (x = 150; x < W + 14; x += 7) X.fillRect(x, 86 - R(3 + 3 * Math.sin((x - 146) * 0.045)), 2, 1);
    var m = c.moon ? c.moon(g, t) : { x: 210, y: 24, r: 11 }; if (m && !m.hide) moonDisc(X, m.x, m.y, m.r, k);
    if (c.sky) c.sky(X, g, t, k);
    X.fillStyle = k.mast; X.fillRect(15, 0, 6, 118); X.fillStyle = k.mastL; X.fillRect(16, 0, 1, 118);
    X.fillStyle = k.mast; X.fillRect(0, 11, 52, 3); X.fillStyle = k.mastL; X.fillRect(0, 11, 52, 1);
    for (x = 0; x < 48; x++) { var top = 14, bot = R(60 + 4 * Math.sin(x / 48 * Math.PI)), col = x > 40 ? k.sailD : (x % 12 === 6 ? k.seam : k.sail);
      X.fillStyle = col; X.fillRect(x, top, 1, bot - top); X.fillStyle = k.sailL; X.fillRect(x, top, 1, 2); X.fillStyle = k.sailD; X.fillRect(x, bot - 3, 1, 3); }
    X.restore();
  }
  function lanterns(c, X, g, t) { var lit = c.lit ? c.lit(g, t) : [1, 1, 1]; for (var i = 0; i < 3; i++) { var x = LX[i], sw = c.sway ? R(c.sway(g, i)) : 0; X.fillStyle = COL.ink; X.fillRect(x, 90, 1, 4); X.fillRect(x - 3 + sw, 93, 7, 8);
      if (lit[i]) { X.fillStyle = '#FFB03C'; disc(X, x + sw, 97, 6, 0.25); X.fillStyle = COL.fire; X.fillRect(x - 2 + sw, 94, 5, 6); X.fillStyle = COL.pale; X.fillRect(x - 1 + sw, 95, 3, 3); }
      else { X.fillStyle = '#2A1E18'; X.fillRect(x - 2 + sw, 94, 5, 6); }
      X.fillStyle = COL.goldD; X.fillRect(x - 3 + sw, 92, 7, 2); } }

  /* ------------------------------------------------------------ anchors on the hero (art px, k = 1, world coords) */
  var ACACHE = {}, scratch = null;
  function anc(h, p) {
    var an = p.anim || 'idle', tk = p.tick || 0, fl = !!p.flip, key = h.id + '|' + an + '|' + tk + '|' + (fl ? 1 : 0) + '|' + (p.nw ? 1 : 0), a = ACACHE[key];
    if (!a) { if (!scratch) { scratch = document.createElement('canvas'); scratch.width = 8; scratch.height = 8; }
      var f = window.PEOPLE.draw(scratch.getContext('2d'), h, 4, 4, { size: 'stage', anim: an, tick: tk, flip: fl, noWeapon: p.nw ? true : undefined }), inf = f && f.fr && f.fr.info || {};
      a = ACACHE[key] = { head: inf.head || [3, -39], hand: inf.hand || [0, -16], off: inf.off || [18, -32], chest: inf.chest || [2, -30], pel: inf.pel || [0, -16], top: inf.top || -49 }; }
    var d = fl ? -1 : 1, sx = p.sx || 1, sy = p.sy || 1, x = p.x, y = p.y === undefined ? GY : p.y;
    function P(v) { return [x + d * v[0] * sx, y + v[1] * sy]; }
    return { head: P(a.head), hand: P(a.hand), off: P(a.off), chest: P(a.chest), pel: P(a.pel), crest: [x + d * (a.head[0] - 1) * sx, y + a.top * sy + 3], dir: d,
      back: [x + d * (a.chest[0] - 7) * sx, y + (a.chest[1] - 6) * sy], neck: [x + d * (a.chest[0] - 1) * sx, y + (a.chest[1] - 7) * sy] };
  }

  /* ------------------------------------------------------------ pixel helpers */
  // scanline polygon: pts [[x, y]...], whole pixels, no smoothing
  function polyFill(X, pts, col, lv) { var y0 = 1e9, y1 = -1e9, i; pts.forEach(function (p) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); y0 = Math.floor(y0); y1 = Math.ceil(y1); X.fillStyle = col;
    for (var y = y0; y <= y1; y++) { var yc = y + 0.5, xs = []; for (i = 0; i < pts.length; i++) { var a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < xs.length; i += 2) { var xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]); if (xb <= xa) continue; if (lv === undefined || lv >= 1) X.fillRect(xa, y, xb - xa, 1); else for (var xx = xa; xx < xb; xx++) if (dith(lv, xx, y)) X.fillRect(xx, y, 1, 1); } } }
  function inkPoly(X, pts, col, ink) { [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { polyFill(X, pts.map(function (p) { return [p[0] + d[0], p[1] + d[1]]; }), ink || COL.ink); }); polyFill(X, pts, col); }
  function inkLine(X, x0, y0, x1, y1, w, col) { X.fillStyle = COL.ink; pline(X, x0, y0, x1, y1, w + 2); X.fillStyle = col; pline(X, x0, y0, x1, y1, w); }
  function inkDisc(X, x, y, r, col, hi) { X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = col; disc(X, x, y, r, 1); if (hi) { X.fillStyle = hi; px(X, x - r * 0.4, y - r * 0.4, r > 2 ? 2 : 1, 1); } }
  function rect(X, x, y, w, h, col) { X.fillStyle = col; X.fillRect(R(x), R(y), w, h); }
  /* a cloth hanging from (ax, ay): length L, width w0 at the top and w1 at the hem, blown back by `blow` (0 hangs, 1 flies flat behind) toward side `back` (-1 left);
     returns the four corners + a function to map (u across, v down) inside it, so a painter can print on the cloth. ph = flutter phase. */
  function cloth(ax, ay, L, w0, w1, blow, back, ph, lift) {
    var an = lerp(Math.PI / 2, Math.PI / 2 + back * (Math.PI / 2 - 0.15 - (lift || 0)), clamp(blow, 0, 1)), dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, fl = Math.sin(ph) * (1 + 2 * blow);
    var t0 = [ax - nx * w0 / 2, ay - ny * w0 / 2], t1 = [ax + nx * w0 / 2, ay + ny * w0 / 2], bx = ax + dx * L, by = ay + dy * L + fl * Math.abs(dx);
    var b1 = [bx + nx * w1 / 2 + fl * nx, by + ny * w1 / 2], b0 = [bx - nx * w1 / 2 + fl * nx * 0.4, by - ny * w1 / 2];
    function at(u, v) { var l = [lerp(t0[0], b0[0], v), lerp(t0[1], b0[1], v)], r = [lerp(t1[0], b1[0], v), lerp(t1[1], b1[1], v)]; return [lerp(l[0], r[0], u), lerp(l[1], r[1], u)]; }
    return { q: [t0, t1, b1, b0], at: at, dx: dx, dy: dy };
  }
  function rbCol(i, g, speed) { return RB[((i + Math.floor(g / (speed || 80))) % 6 + 6) % 6]; }
  // sprites with a builder FINISH (gold, diamond, stone...): one pre-made picture per (figure, pose, finish): the Roblox way
  var FCACHE = {};
  function finSpr(h, anim, tick, flip, fin) { var key = h.id + '|' + anim + '|' + tick + '|' + (flip ? 1 : 0) + '|' + fin; if (FCACHE[key]) return FCACHE[key];
    var c = document.createElement('canvas'); c.width = 200; c.height = 150; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; window.PEOPLE.draw(g, h, 100, 130, { size: 'stage', anim: anim, tick: tick, flip: flip, finish: fin, noAura: true }); return (FCACHE[key] = c); }
  function blit(X, img, x, y, sx, sy, rot) { x = R(x); y = R(y); if ((sx || 1) === 1 && (sy || 1) === 1 && !rot) { X.drawImage(img, x - 100, y - 130); return; } X.save(); X.translate(x, y - 28); if (rot) X.rotate(rot); X.scale(sx || 1, sy || 1); X.drawImage(img, -100, -102); X.restore(); }

  /* ------------------------------------------------------------ the counter: coins fly to it, the number ticks up as each lands */
  function counter(c, base) { c.coinsIn = c.coinsIn || []; c.count = function (g) { var n = base, bump = false; c.coinsIn.forEach(function (q) { if (g >= q) { n += 1; if (g - q < 60) bump = true; } }); return { n: n, bump: bump }; }; }
  // n coins from (x, y) at g0, arc to the counter (W - 17, 11), one every gap; cols for gems (rainbow) or coins (gold)
  function coinsTo(c, g0, x, y, n, o) { o = o || {}; var dur = o.dur || 420, gap = o.gap || 45; counter(c, c.cnt0 || 120); for (var i = 0; i < n; i++) c.coinsIn.push(g0 + i * gap + dur);
    c.fx.push({ type: 'm6coins', g0: g0, x0: x, y0: y, n: n, gap: gap, dur: dur, seed: g0, gem: o.gem, spread: o.spread || 14, life: n * gap + dur + 20 }); }
  FXT.m6coins = function (X, f, a) { var rr = rng(f.seed || 5); for (var i = 0; i < f.n; i++) { var sx = f.x0 + (rr() - 0.5) * f.spread, sy = f.y0 + (rr() - 0.5) * 6, up = 18 + rr() * 26, q = (a - i * f.gap) / f.dur; if (q < 0 || q >= 1) continue;
      var e = ei(q), x = lerp(sx, W - 17, e), y = lerp(sy, 11, e) - Math.sin(Math.PI * q) * up;
      if (f.gem) { var cI = i % 6; X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 3, 5, 7); X.fillStyle = RBD[cI]; X.fillRect(R(x) - 1, R(y) - 2, 3, 5); X.fillStyle = RB[cI]; X.fillRect(R(x) - 1, R(y) - 2, 2, 3); X.fillStyle = COL.white; X.fillRect(R(x) - 1, R(y) - 2, 1, 1); }
      else { X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 2, 5, 5); X.fillStyle = COL.goldD; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = (Math.floor(a / 60 + i) & 1) ? COL.gold : COL.pale; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); } } };
  // a generic painter fx: f.fn(X, a, g) drawn in the fx pass (over the figures) or, with back: 1, behind them
  FXT.m6fn = function (X, f, a, u, g) { f.fn(X, a, g, u); };

  /* ------------------------------------------------------------ the showreel */
  var HX0 = 62;
  /* o: { name, foe, hero (handle), reel: 'dash' | 'stand', kill: {death...}, victory: true, dur, bg, more } -> T
     T.pose(g) the hero pose (after overrides); T.over(g0, g1, fn) overrides a stretch; T.anc(g) anchors; T.vx(g) speed px/s; T.paint(fn(X, g, t, layer, ox, oy)) */
  function show(o) {
    var c = new Clip('m6', o.name), f = new Foe(E.foeH(o.foe || 'cadet'), FX + (o.dx || 0), o.enter === undefined ? -250 : o.enter, 200), h = o.hero || E.hero, T = { c: c, f: f, h: h, o: o, segs: [], painters: [] };
    c.foes.push(f); c.cnt0 = 120;
    var dash = o.reel !== 'stand', x0 = dash ? HX0 : HX, S0 = o.s0 || (dash ? 400 : 120), D1 = S0 + 160, D2 = D1 + 100, Pd = 290, K3 = ['a', 'b', 'c'], tr = o.trail || COL.cyan;
    T.b = [D2, D2 + Pd, D2 + 2 * Pd]; T.ct = T.b.map(function (b) { return b + 80; }); T.kill = T.ct[2]; T.vict = T.kill + (o.victAfter || 300); T.x0 = x0;
    function base(g) {
      if (g < S0) return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x0 };
      if (g < D1) { var u = (g - S0) / 160; return { anim: 'crouch', tick: u < 0.5 ? 0 : 3, x: x0 - 2 * eo(u), sx: 1 + 0.08 * eo(u), sy: 1 - 0.08 * eo(u) }; }
      if (g < D2) { var q = (g - D1) / 100; return dash ? { anim: 'dash', tick: 0, x: lerp(x0, HX, eo(q)), sx: 1.1, sy: 0.94 } : { anim: 'crouch', tick: 3, x: x0 - 2 }; }
      if (g < T.vict) { var i = Math.min(2, Math.floor((g - D2) / Pd)); return E.swing2(g, T.b[i], { kind: K3[i], ant: 50, str: 30, lunge: [6, 8, 14][i], trail: tr }); }
      var a = g - T.vict; return { anim: 'victory', tick: Math.min(5, Math.floor(a / 70)), x: HX };
    }
    T.base = base;
    T.over = function (g0, g1, fn) { T.segs.push({ g0: g0, g1: g1, fn: fn }); };
    T.pose = function (g) { var p = null; for (var i = T.segs.length - 1; i >= 0; i--) { var s = T.segs[i]; if (g >= s.g0 && g < s.g1) { p = s.fn(g, base(g)); break; } } p = p || base(g); if (!p.h) p.h = T.heroAt ? T.heroAt(g) : h; if (!p.trail) p.trail = tr; return p; };
    T.anc = function (g) { var p = T.pose(g); return anc(p.h, p); };
    T.vx = function (g) { return (T.pose(g).x - T.pose(g - 25).x) / 25 * 1000; };
    T.vy = function (g) { var a = T.pose(g), b = T.pose(g - 25); return ((a.y === undefined ? GY : a.y) - (b.y === undefined ? GY : b.y)) / 25 * 1000; };
    c.hero = T.pose;
    // the string: two light hits and the killing thrust (no white foe: COMMON 23)
    T.ct.forEach(function (ct, i) { if (i < 2) c.hit(f, ct, { dmg: (o.dmgs || [12, 14])[i], kb: 4, stop: 50, shake: 1, star: 7, sparks: 6, white: 0, sy: i === 1 ? 12 : -6, num: i === 1 ? [10, 8] : [-8, 0] }); });
    if (o.kill !== false) { var k = o.kill || {}; c.hit(f, T.kill, { dmg: k.dmg || 31, size: k.size || 3, plate: k.plate, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: k.stop || 110, shake: k.shake || 4, star: k.star === undefined ? 12 : k.star, sparks: k.sparks || 12, white: 0, kill: 1, launch: k.launch || [300, -360, 11], death: k.death || 'star', num: k.num });
      if (k.death === 'shatter') f.death.hold = k.hold || 0; else window.BEATS.deathFx(c, f, T.kill, k.death || 'star', {}); }
    c.dur = o.dur || (T.vict + 900);
    c.keys = [Math.max(0, S0 - 200), S0 + 120, D1 + 50, T.ct[0], T.ct[1] - 20, T.kill, T.kill + 150, T.vict + 120, T.vict + 450, c.dur - 60];
    c.best = o.best || T.vict + 300;
    if (o.bg) c.bg = o.bg;
    c.paint = function (X, g, t, layer, ox, oy) { if (layer === 'bg') dressBg(c, X, g, t, ox, oy); if (layer === 'back') lanterns(c, X, g, t); T.painters.forEach(function (fn) { fn(X, g, t, layer, ox, oy); }); };
    T.paint = function (fn) { T.painters.push(fn); };
    T.fx = function (g0, life, fn, back) { c.fx.push({ type: 'm6fn', g0: g0, life: life, fn: fn, back: back ? 1 : 0 }); };
    T.done = function (keys, best) { if (keys) c.keys = keys.filter(function (k) { return k >= 0 && k <= c.dur; }).sort(function (a, b) { return a - b; }); if (best !== undefined) c.best = best; return c; };
    return T;
  }

  var LIST = [];
  window.M6B = { list: LIST, RB: RB, RBD: RBD, RARC: RARC, HX0: HX0, LX: LX, anc: anc, show: show, polyFill: polyFill, inkPoly: inkPoly, inkLine: inkLine, inkDisc: inkDisc, rect: rect, cloth: cloth, rbCol: rbCol, finSpr: finSpr, blit: blit,
    coinsTo: coinsTo, counter: counter, dcols: dcols, lanterns: lanterns, moonDisc: moonDisc,
    reg: function (id, meta, build) { meta.id = id; LIST.push(meta); E.def('m6', id, build); } };
})();
