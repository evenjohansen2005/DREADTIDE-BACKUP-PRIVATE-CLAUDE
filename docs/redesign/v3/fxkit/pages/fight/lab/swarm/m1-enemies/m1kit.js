/* M1 ENEMIES (swarm lane, brief 039): the kit, on the dojo engine (../../dojo/engine.js + clips.js), nothing there is edited.
   - the DECK DRESS (mast + sail, moon, far island, rail lanterns, a horizon ship): copied from ../s5-beast/kit.js (which copied S3) and trimmed.
   - MOBS: an enemy drawn by this kit, not by the engine (the engine's Foe is kept only for hit numbers and sparks): a timeline of states
     { x, y, anim, tick, rot, sx, sy, mode, hide, sea (= behind the rail, clipped above the water), clip (rows), keep (no hit pose) } plus overlays.
   - the four family ENTRANCES (swing, climb, unfold, leap) and DEATH VERBS (overboard, wash, burst, flop), the ELITE light, coins to the counter.
   Every item: M1.reg(id, meta, build) -> clip 'm1/<id>'. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, FXT = E.FXT, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, PAL = E.PAL, B = window.BEATS;
  var VIO = { d: '#2A1450', m: '#5A2EA0', b: '#7A3FD0', l: '#C9A0FF', w: '#F0E0FF' };
  var WATER = { d: '#1B4E8A', m: '#2FA4C8', l: '#9FE8FF', w: '#E8FCFF' };
  var RAIL_TOP = 104, WATERLINE = 118;
  var FAMCOL = { tar: '#B0522C', brine: '#5FD4C8', tick: '#E0A630', gill: '#49AB9C' };

  /* ------------------------------------------------------------ the deck dress (from S5/S3) */
  var LX = [60, 176, 240];
  var DK = { sail: '#D8C8A0', sailD: '#A8946C', sailL: '#F0E6C8', seam: '#8C7A58', mast: '#4A2E1A', mastL: '#7A4E2C', moon: '#FFF4D8', moonD: '#E0CFA0', isle: '#141A44', isleL: '#1E2660', ship: '#0C0E2A', shipL: '#2A2E5A' };
  function moonDisc(X, x, y, r) { x = R(x); y = R(y); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); X.fillStyle = DK.moon; X.fillRect(x - w, y + dy, 2 * w + 1, 1); }
    X.fillStyle = DK.moonD; [[-0.35, -0.3, 0.22], [0.3, 0.2, 0.18], [-0.1, 0.45, 0.12], [0.45, -0.4, 0.1]].forEach(function (q) { disc(X, x + q[0] * r, y + q[1] * r, Math.max(1, q[2] * r), 1); }); }
  function rivalShip(X, x, base, sails) {   // the Tarbacks' ship on the horizon: dark hull, rust sails
    var i; X.fillStyle = DK.ship; for (i = -18; i <= 18; i++) { var h = Math.abs(i) > 13 ? 8 - (Math.abs(i) - 13) : 8; X.fillRect(R(x + i), base - h, 1, h); }
    X.fillStyle = COL.fire; for (i = -12; i <= 12; i += 6) X.fillRect(R(x + i), base - 5, 1, 1);
    X.fillStyle = DK.shipL; X.fillRect(R(x) - 18, base - 8, 37, 1);
    X.fillStyle = DK.ship; X.fillRect(R(x) - 1, base - 34, 2, 26); X.fillRect(R(x) + 9, base - 26, 2, 18);
    if (sails) { X.fillStyle = '#6A2A18'; for (i = 0; i < 9; i++) { X.fillRect(R(x) - 8 + (i >> 2), base - 32 + i, 15 - (i >> 1), 1); X.fillRect(R(x) + 6, base - 24 + i, 9 - (i >> 1), 1); } X.fillStyle = '#B0522C'; X.fillRect(R(x) - 8, base - 32, 15, 1); }
    X.fillStyle = '#B0522C'; X.fillRect(R(x) + 1, base - 37, 5, 3); X.fillStyle = COL.ink; X.fillRect(R(x) + 2, base - 36, 1, 1); }
  function dress(c, X, g, t, ox, oy) {
    var x; X.save(); X.translate(ox, oy);
    X.fillStyle = DK.isle; for (x = 146; x < W + 14; x++) { var hh = R(5 + 4 * Math.sin((x - 146) * 0.045) + 2 * Math.sin(x * 0.17)); if (hh > 0) X.fillRect(x, 86 - hh, 1, hh); }
    X.fillStyle = DK.isleL; for (x = 150; x < W + 14; x += 7) X.fillRect(x, 86 - R(3 + 3 * Math.sin((x - 146) * 0.045)), 2, 1);
    if (!c.noMoon) moonDisc(X, 210, 24, 11);
    if (c.rival) { var rs = c.rival(g, t); if (rs) rivalShip(X, rs.x, rs.y, 1); }
    X.fillStyle = DK.mast; X.fillRect(15, 0, 6, 118); X.fillStyle = DK.mastL; X.fillRect(16, 0, 1, 118);
    X.fillStyle = DK.mast; X.fillRect(0, 11, 52, 3); X.fillStyle = DK.mastL; X.fillRect(0, 11, 52, 1);
    for (x = 0; x < 48; x++) { var bot = R(60 + 4 * Math.sin(x / 48 * Math.PI)), col = x > 40 ? DK.sailD : (x % 12 === 6 ? DK.seam : DK.sail); X.fillStyle = col; X.fillRect(x, 14, 1, bot - 14); X.fillStyle = DK.sailL; X.fillRect(x, 14, 1, 2); X.fillStyle = DK.sailD; X.fillRect(x, bot - 3, 1, 3); }
    X.restore();
  }
  function lanterns(c, X, g, t) { var lit = c.lit ? c.lit(g, t) : [1, 1, 1]; for (var i = 0; i < 3; i++) { var x = LX[i]; X.fillStyle = COL.ink; X.fillRect(x, 90, 1, 4); X.fillRect(x - 3, 93, 7, 8);
      if (lit[i]) { X.fillStyle = '#FFB03C'; disc(X, x, 97, 6, 0.25); X.fillStyle = COL.fire; X.fillRect(x - 2, 94, 5, 6); X.fillStyle = COL.pale; X.fillRect(x - 1, 95, 3, 3); }
      else { X.fillStyle = '#2A1E18'; X.fillRect(x - 2, 94, 5, 6); X.fillStyle = '#4A3A30'; X.fillRect(x - 1, 95, 1, 2); }
      X.fillStyle = COL.goldD; X.fillRect(x - 3, 92, 7, 2); } }
  /* the rail drawn again OVER things that are behind it (bodies falling into the sea, climbers, splashes): bars, posts, the bulwark strip */
  function railFront(X, ox, oy) { var p = PAL.deck, i; X.save(); X.translate(ox, oy);
    X.fillStyle = p.railL; X.fillRect(-12, 104, W + 24, 2); X.fillStyle = p.post; for (i = 0; i < W + 24; i += 22) X.fillRect(i - 12, 104, 3, 10);
    X.fillStyle = p.rail; X.fillRect(-12, 112, W + 24, 6); X.fillStyle = p.railL; X.fillRect(-12, 104, W + 24, 2); X.fillStyle = p.under; X.fillRect(-12, 118, W + 24, 12); X.restore(); }

  /* ------------------------------------------------------------ small drawing helpers (ink outline + fill, whole pixels) */
  function box(X, x, y, w, h, col, ink) { x = R(x); y = R(y); if (ink !== 0) { X.fillStyle = ink || COL.ink; X.fillRect(x - 1, y - 1, w + 2, h + 2); } X.fillStyle = col; X.fillRect(x, y, w, h); }
  function ball(X, x, y, r, col, light, ink) { X.fillStyle = ink || COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = col; disc(X, x, y, r, 1); if (light) { X.fillStyle = light; disc(X, x - r * 0.35, y - r * 0.35, Math.max(1, r * 0.35), 1); } }
  function inkLine(X, x0, y0, x1, y1, w, col) { X.fillStyle = COL.ink; pline(X, x0, y0, x1, y1, w + 2); X.fillStyle = col; pline(X, x0, y0, x1, y1, w); }
  function ellipse(X, cx, cy, rx, ry, col) { cx = R(cx); cy = R(cy); X.fillStyle = col; for (var dy = -ry; dy <= ry; dy++) { var w = R(rx * Math.sqrt(Math.max(0, 1 - dy * dy / ((ry + 0.5) * (ry + 0.5))))); if (w > 0) X.fillRect(cx - w, cy + dy, 2 * w + 1, 1); } }
  function gear(X, x, y, r, an, col, light) { x = R(x); y = R(y); var n = Math.max(6, R(r * 2)), i;
    X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); for (i = 0; i < n; i++) { var a = an + i / n * Math.PI * 2; X.fillRect(R(x + Math.cos(a) * (r + 1.5)) - 1, R(y + Math.sin(a) * (r + 1.5)) - 1, 3, 3); }
    X.fillStyle = col; disc(X, x, y, r, 1); for (i = 0; i < n; i++) { var b = an + i / n * Math.PI * 2; X.fillRect(R(x + Math.cos(b) * (r + 1)), R(y + Math.sin(b) * (r + 1)), 1, 1); }
    if (light) { X.fillStyle = light; disc(X, x - r * 0.3, y - r * 0.3, Math.max(1, r * 0.3), 1); } X.fillStyle = COL.ink; X.fillRect(x - (r > 3 ? 1 : 0), y - (r > 3 ? 1 : 0), r > 3 ? 2 : 1, r > 3 ? 2 : 1); }
  function spring(X, x0, y0, x1, y1, n, col) { var dx = x1 - x0, dy = y1 - y0, L = Math.max(1, Math.hypot(dx, dy)), nx = -dy / L, ny = dx / L, pts = [], i;
    for (i = 0; i <= n * 2; i++) { var q = i / (n * 2), s = i === 0 || i === n * 2 ? 0 : (i & 1 ? 3 : -3); pts.push([x0 + dx * q + nx * s, y0 + dy * q + ny * s]); }
    X.fillStyle = COL.ink; for (i = 0; i < pts.length - 1; i++) pline(X, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3);
    for (i = 0; i < pts.length - 1; i++) { X.fillStyle = i & 1 ? '#9AA6B8' : (col || '#D8E0EA'); pline(X, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1); } }
  /* a plain fish (the FLOP): body len L, colours from the figure, eye, forked tail, a fin. an = rotation, snapped to 1/8 turns (pixel-true enough) */
  var FISH = {};
  function fishSpr(L, col, dark, belly) { var k = L + '|' + col; if (FISH[k]) return FISH[k]; var w = L + 8, h = Math.ceil(L * 0.6) + 6, c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'), cx = w / 2 - 1, cy = h / 2, rx = L / 2 - 2, ry = Math.ceil(L * 0.22);
    g.fillStyle = COL.ink; ellipse(g, cx, cy, rx + 1, ry + 1, COL.ink); for (var i = 0; i < 5; i++) { g.fillRect(R(cx + rx + i), R(cy - 1 - i), 2, 2 + 2 * i); }
    ellipse(g, cx, cy, rx, ry, col); g.fillStyle = belly || '#E8E0C8'; g.fillRect(R(cx - rx + 2), R(cy + 1), R(rx * 1.6), Math.max(1, ry - 1)); g.fillStyle = dark; g.fillRect(R(cx - rx + 2), R(cy - ry), R(rx * 1.7), 1);
    g.fillStyle = col; for (i = 1; i < 5; i++) g.fillRect(R(cx + rx + i), R(cy - i), 1, 2 * i);
    g.fillStyle = COL.ink; g.fillRect(R(cx - 2), R(cy - ry - 3), Math.max(5, R(L * 0.35)) + 2, 3); g.fillStyle = dark; g.fillRect(R(cx - 1), R(cy - ry - 2), Math.max(4, R(L * 0.35)), 2); var es = L > 18 ? 3 : 2; g.fillStyle = COL.ink; g.fillRect(R(cx - rx + 1), R(cy - 3), es + 2, es + 2); g.fillStyle = COL.white; g.fillRect(R(cx - rx + 2), R(cy - 2), es, es); g.fillStyle = COL.ink; g.fillRect(R(cx - rx + 2), R(cy - 2) + es - 1, 1, 1); g.fillStyle = dark; g.fillRect(R(cx - rx / 3), R(cy - 1), 1, ry);
    g.fillStyle = COL.ink; g.fillRect(R(cx - rx), R(cy + 1), 2, 1);
    FISH[k] = c; return c; }
  function drawRot(X, img, x, y, an) { an = Math.round(an / (Math.PI / 8)) * (Math.PI / 8); X.save(); X.translate(R(x), R(y)); X.rotate(an); X.drawImage(img, -R(img.width / 2), -R(img.height / 2)); X.restore(); }

  /* a water crown (splash) behind or on the deck: sheets that thin into drops (never columns). a: age ms */
  function crown(X, x, y, a, size) { size = size || 1; var u = clamp(a / 560, 0, 1), up = Math.sin(Math.min(1, a / 240) * Math.PI / 2), fall = a > 240 ? ei((a - 240) / 320) : 0, i, dx;
    if (u >= 1) return; x = R(x); y = R(y);
    var hgt = 24 * size * up * (1 - fall), wid = R((7 + 9 * u) * size), lift = R(hgt * fall * 0.0);
    if (a < 420) { ellipse(X, x, y + 1, wid + 4, 2, WATER.d); ellipse(X, x, y, wid + 2, 1, WATER.m); }
    for (dx = -wid; dx <= wid; dx++) { var nx = dx / (wid + 0.5), prof = (0.42 + 0.58 * Math.pow(Math.abs(Math.cos(nx * Math.PI * 1.5)), 5)) * (1 - nx * nx * 0.6), hh = R(hgt * prof); if (hh < 2) continue;
      X.fillStyle = COL.ink; X.fillRect(x + dx, y - hh - 1, 1, 1); X.fillStyle = WATER.d; X.fillRect(x + dx, y - hh, 1, hh); X.fillStyle = Math.abs(nx) < 0.55 ? WATER.l : WATER.m; X.fillRect(x + dx, y - hh + 1, 1, Math.max(0, hh - 3)); if (prof > 0.7) { X.fillStyle = WATER.w; X.fillRect(x + dx, y - hh, 1, 2); } }
    var rr = rng(7 + x); for (i = 0; i < 12; i++) { var vx = (rr() - 0.5) * 110 * size, vy = -(110 + rr() * 140) * size, s = a / 1000 - 0.08, ddx = x + vx * s, ddy = y - hgt * 0.8 + vy * s + 0.5 * 700 * s * s; if (s < 0 || ddy > y || s > 0.6) continue; var big = i % 3 === 0 ? 2 : 1; X.fillStyle = COL.ink; X.fillRect(R(ddx) - 1, R(ddy) - 1, big + 2, big + 2); X.fillStyle = i & 1 ? WATER.l : WATER.w; X.fillRect(R(ddx), R(ddy), big, big); } }

  /* ------------------------------------------------------------ the timeline (hero) */
  function T0(o) {
    var c = new Clip('m1', o.name);
    c.mobs = []; c.sea = []; c.decals = []; c.overs = []; c.hudFns = []; c.coinsIn = []; c.coinBase = o.coinBase || 0; c.fam = o.fam; c.elite = !!o.elite;
    var T = { c: c, segs: [], o: o, mobs: c.mobs };
    T.pose = function (g0, g1, fn) { T.segs.push({ g0: g0, g1: g1, fn: typeof fn === 'function' ? fn : (function (p) { return function () { return p; }; })(fn) }); };
    T.idleFrom = function (g0, x) { T.pose(g0, 1e9, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: x === undefined ? HX : x }; }); };
    T.vict = function (g0, x) { T.pose(g0, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - g0) / 60)), x: x === undefined ? HX : x }; }); };
    /* a string of swings: kinds like ['a','b','c'], first wind-up at g0, every gap ms; returns contact times */
    T.combo = function (g0, kinds, gap, o2) { o2 = o2 || {}; var ct = []; kinds.forEach(function (k, i) { var b = g0 + i * gap, A = o2.ant || (i === 0 ? 70 : 45), S = 30; T.pose(b, b + gap + (i === kinds.length - 1 ? 380 : 0), function (g) { return E.swing2(g, b, { kind: k, ant: A, str: S, lunge: o2.lunge || [6, 8, 12, 9][i % 4], x: o2.x, trail: o2.trail }); }); ct.push(b + A + S); }); return ct; };
    T.hop = function (g0, d, x0, x1, hgt) { T.pose(g0, g0 + d, function (g) { return B.hop(g, g0, d, x0, x1, hgt || 12); }); };
    T.hurt = function (g0, d, x) { T.pose(g0, g0 + d, function (g) { var a = g - g0; return { anim: 'hit', tick: a < 90 ? 1 : 2, x: (x === undefined ? HX : x) - R(4 * eo(a / 90)) + (a > 120 ? R(4 * eo((a - 120) / 200)) : 0) }; }); };
    c.hero = function (g) { var p = null; for (var i = T.segs.length - 1; i >= 0; i--) { var s = T.segs[i]; if (g >= s.g0 && g < s.g1) { p = s.fn(g); break; } } if (!p) p = { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; if (!p.trail) p.trail = o.trail || COL.cyan; return p; };
    return T;
  }

  /* ------------------------------------------------------------ MOBS */
  function Mob(T, h, o) {
    o = o || {}; var c = T.c, m = { h: h, segs: [], hits: [], over: [], own: o.own || null, x0: o.x === undefined ? FX + 8 : o.x, elite: !!o.elite, shadow: o.shadow !== false, name: o.name };
    var f = new Foe(h || E.foeH('recruit'), m.x0, -1e9, 1); f.visible = function () { return false; }; m.f = f;
    m.seg = function (g0, g1, fn) { m.segs.push({ g0: g0, g1: g1, fn: typeof fn === 'function' ? fn : (function (p) { return function () { return p; }; })(fn) }); return m; };
    m.raw = function (g) { var s = null; for (var i = m.segs.length - 1; i >= 0; i--) { var q = m.segs[i]; if (g >= q.g0 && g < q.g1) { s = q.fn(g); break; } } if (!s) s = { x: m.x0, y: GY, anim: 'idle', tick: ((Math.floor(g / 100) % 8) + 8) % 8 }; if (s.y === undefined) s.y = GY; if (s.x === undefined) s.x = m.x0; return s; };
    m.at = function (g) { var s = m.raw(g), hg = null, kb = 0, i; for (i = 0; i < m.hits.length; i++) { var a = g - m.hits[i].g; if (a >= 0) { kb += m.hits[i].kb * eo(a / 90); hg = m.hits[i]; } }
      var o2 = {}; for (var k in s) o2[k] = s[k]; o2.x = s.x + (s.nokb ? 0 : kb); o2.hit = hg; if (hg && !s.keep && !s.hide && g - hg.g < (hg.react || 170) && h) { o2.anim = 'hit'; o2.tick = g - hg.g < 80 ? 1 : 2; } return o2; };
    f.posAt = function (g) { var s = m.at(g); return { x: s.x + (o.numDx || 0), y: s.y, rot: 0 }; };
    c.mobs.push(m); return m;
  }
  /* a hit on a mob: numbers/sparks/stop by the engine; recoil and a short pale flash by the kit (never a full white body: COMMON 23) */
  function hit(T, m, g, o) { o = o || {}; if (o.white === undefined) o.white = 0; if (o.star === undefined) o.star = 7; var kb = o.kb === undefined ? 3 : o.kb; o.kb = 0;
    m.hits.push({ g: g, kb: kb, react: o.react, flash: o.flash === undefined ? 40 : o.flash, nopose: o.nopose }); T.c.hit(m.f, g, o); }
  function drawMob(c, X, m, g, t, sea) {
    var s = m.at(g); if (s.hide || !!s.sea !== !!sea) return;
    if (m.shadow && !s.sea && !s.noShadow && s.y > GY - 40) { var w = R(Math.max(4, (s.shw || 11) - (GY - s.y) / 5)); ellipse(X, s.x - 6 + (s.shx || 0), GY + 1, w, 1, '#3A2214'); }
    if (m.elite && !s.sea && !s.noGlow) eliteBack(X, m, s, g);
    m.over.forEach(function (ov) { if (ov.back) ov.fn(X, g, s, t); });
    var mode = s.mode || '', rim = null, hg = s.hit; if (hg && t >= 0 && !s.hide) { var ra = t - c.realOf(hg.g); if (ra >= 0 && ra < hg.flash && !mode) rim = '#FFF4D8'; var st = c.stopAt(t); if (st && st.st.s === hg.g) s.x += (Math.floor(st.age / 33) & 1) ? 1 : -1; }
    if (m.own) m.own(X, g, s, t, mode);
    else if (m.h && !s.noFig) { var o = { anim: s.anim || 'idle', tick: s.tick || 0, x: s.x, y: s.y, flip: s.flip === undefined ? true : s.flip, sx: s.sx, sy: s.sy, rot: s.rot, mode: mode, clipY: s.clip, outline: rim };
      if (m.elite && !s.sea && !s.noGlow && !mode && !rim) { var o2 = {}; for (var k in o) o2[k] = o[k]; o2.x = s.x + 1; o2.mode = 'fill:' + VIO.l; o2.outline = null; E.fig(X, m.h, o2); }
      E.fig(X, m.h, o); }
    m.over.forEach(function (ov) { if (!ov.back) ov.fn(X, g, s, t); });
  }
  /* ELITE light: a violet pool on the deck, a rim of violet light on its back edge (drawn in drawMob), rising motes. No outline, no dither */
  function eliteBack(X, m, s, g) { var x = R(s.x - 6), y = GY + 1; if (s.y > GY - 30) { ellipse(X, x, y, 17, 2, VIO.d); ellipse(X, x, y, 11, 1, VIO.m); }
    for (var i = 0; i < 6; i++) { var ph = ((g * 0.03 + i * 23) % 60), mx = x - 14 + (i * 11) % 30 + R(Math.sin(g / 300 + i) * 2), my = R(s.y - 4 - ph); X.fillStyle = ph > 40 ? VIO.b : VIO.l; X.fillRect(mx, my, 1, ph < 20 ? 2 : 1); } }
  /* the ELITE word on a plate, once, when it lands (COMMON 25: one word the first time) */
  function eliteWord(T, g0, m) { T.c.hudFns.push(function (D, g, t) { var a = g - g0; if (a < 0 || a > 900) return; if (a > 700 && (Math.floor(a / 50) & 1)) return; var s = m.at(g), K = E.K, x = R((s.x - 6) * K), y = R((s.y - 74) * K) - (a < 80 ? R((1 - a / 80) * 20) : 0);
      D.save(); D.font = "44px 'Jersey 25', monospace"; D.textAlign = 'center'; D.textBaseline = 'middle'; var w = D.measureText('ELITE').width + 30; D.fillStyle = COL.ink; D.fillRect(x - w / 2 - 4, y - 26, w + 8, 52); D.fillStyle = VIO.m; D.fillRect(x - w / 2, y - 22, w, 44); D.fillStyle = VIO.l; D.fillRect(x - w / 2, y + 18, w, 4); D.fillStyle = COL.ink; D.fillText('ELITE', x + 3, y + 3); D.fillStyle = VIO.w; D.fillText('ELITE', x, y); D.restore(); }); }

  /* ------------------------------------------------------------ ENTRANCES (return the game time the mob stands ready) */
  /* TARBACKS: SWING IN on a rope from their ship (anchor above the top right), let go, land with dust */
  function enterSwing(T, m, g0, o) { o = o || {}; var ax = o.ax || W + 30, ay = o.ay || -40, Lr = o.L || 120, a0 = o.a0 === undefined ? -0.25 : o.a0, a1 = o.a1 === undefined ? 0.62 : o.a1, d = o.d || 520, rel = g0 + d, xl = m.x0, fall = o.fall || 150;
    function hand(g) { var q = eo(clamp((g - g0) / d, 0, 1)), an = lerp(a0, a1, q); return { x: ax - Math.sin(an) * Lr, y: ay + Math.cos(an) * Lr }; }
    var hr = hand(rel);
    m.seg(-1e9, g0, { hide: 1 });
    m.seg(g0, rel, function (g) { var p = hand(g); return { x: p.x + 4, y: p.y + 52, anim: 'jump', tick: 0, noShadow: g < rel - 120, keep: 1 }; });
    m.seg(rel, rel + fall, function (g) { var q = (g - rel) / fall; return { x: lerp(hr.x + 4, xl, q), y: lerp(hr.y + 52, GY, ei(q)) - Math.sin(q * Math.PI) * 8, anim: 'fall', tick: 0, keep: 1 }; });
    m.seg(rel + fall, rel + fall + 120, function (g) { var a = g - rel - fall; return { x: xl, anim: 'land', tick: a < 60 ? 0 : 2, sx: 1, sy: 1, keep: 1 }; });
    T.c.fx.push({ type: 'dust', g0: rel + fall, x: xl - 6, y: GY, n: 6, dir: -1, seed: 9, life: 300 });
    T.c.overs.push({ fn: function (X, g) { if (g < g0 || g > rel + 400) return; var p = g < rel ? hand(g) : null, tip = p || { x: lerp(hr.x, ax - 60, eo((g - rel) / 400)), y: lerp(hr.y, ay + 40, eo((g - rel) / 400)) }; inkLine(X, ax, ay, tip.x, tip.y, 1, '#C2A36A'); X.fillStyle = '#8A6A3A'; for (var i = 1; i < 8; i++) X.fillRect(R(lerp(ax, tip.x, i / 8)), R(lerp(ay, tip.y, i / 8)), 1, 1); } });
    T.c.rival = function () { return { x: 228, y: 86 }; };
    return rel + fall + 120; }
  /* BRINEBOUND: CLIMB OVER THE RAIL: hands grip the rail, head and shoulders rise behind it dripping, vault over, a puddle where he lands */
  function enterClimb(T, m, g0, o) { o = o || {}; var xr = o.xr || m.x0 + 20, xl = m.x0, d1 = o.d1 || 420, d2 = o.d2 || 260, g1 = g0 + d1, g2 = g1 + d2;
    m.seg(-1e9, g0, { hide: 1 });
    m.seg(g0, g1, function (g) { var q = eo((g - g0) / d1); return { x: xr, y: R(lerp(170, 132, q)), anim: 'jump', tick: 0, sea: 1, keep: 1 }; });
    m.seg(g1, g2, function (g) { var q = (g - g1) / d2, y = lerp(132, GY, q) - Math.sin(q * Math.PI) * 26; return { x: lerp(xr, xl, eo(q)), y: y, anim: q < 0.5 ? 'jump' : 'fall', tick: 0, sea: q < 0.25 ? 1 : 0, keep: 1 }; });
    m.seg(g2, g2 + 140, function (g) { return { x: xl, anim: 'land', tick: g - g2 < 70 ? 0 : 2, keep: 1 }; });
    T.c.sea.push({ fn: function (X, g) { if (g < g0 - 40 || g > g1 + 60) return; var q = clamp((g - g0 + 40) / 120, 0, 1); [-8, 6].forEach(function (dx, i) { var hx = xr - 6 + dx; X.fillStyle = COL.ink; X.fillRect(hx - 1, RAIL_TOP - 2, 5, 4); X.fillStyle = '#7FA39A'; X.fillRect(hx, RAIL_TOP - 1, 3, q > 0.5 || i ? 2 : 1); }); } });
    T.c.overs.push({ fn: function (X, g) { if (g < g0 || g > g2 + 200) return; var rr = rng(5); for (var i = 0; i < 8; i++) { var p = ((g - g0) / 1000 * (60 + rr() * 60) + rr()) % 1, sx = xr - 14 + rr() * 16, top = RAIL_TOP - 30 + rr() * 20; if (g > g1) { var s0 = m.at(g); sx = s0.x - 12 + rr() * 14; top = s0.y - 40 + rr() * 24; } X.fillStyle = i & 1 ? WATER.l : WATER.m; X.fillRect(R(sx), R(top + p * 26), 1, 2); } } });
    puddle(T, g2, xl - 6, 16, 900);
    return g2 + 140; }
  /* a puddle on the deck that spreads and dries (also the end of WASH AWAY) */
  function puddle(T, g0, x, w, life, o) { o = o || {}; T.c.decals.push({ fn: function (X, g) { var a = g - g0; if (a < 0 || a > life) return; var gr = eo(a / 160), dry = a > life * 0.55 ? (a - life * 0.55) / (life * 0.45) : 0, ww = R(w * gr * (1 - dry * 0.7)); if (ww < 1) return;
      ellipse(X, x, GY + 2, ww, 1, o.col || WATER.d); ellipse(X, x - 1, GY + 1, Math.max(1, R(ww * 0.6)), 0, o.light || WATER.m); if (!dry || (Math.floor(a / 120) & 1)) { X.fillStyle = WATER.w; X.fillRect(R(x - ww * 0.4), GY + 1, 2, 1); }
      if (o.drain && a > 200) { X.fillStyle = '#1A0E08'; for (var i = 0; i < 4; i++) { var dx = R(x - ww + (i + 0.5) * (2 * ww / 4)), q = ((a - 200) / 200 + i * 0.3) % 1; X.fillRect(dx, GY + 3 + R(q * 4), 1, 2); X.fillStyle = WATER.m; X.fillRect(dx, GY + 3 + R(q * 4), 1, 1); X.fillStyle = '#1A0E08'; } } } }); }
  /* TICK COURT: A CRATE drops on the deck, its walls fall open, the machine stands up out of it, lamp eyes switch on */
  function enterCrate(T, m, g0, o) { o = o || {}; var x = m.x0 - 6, drop = o.drop || 220, g1 = g0 + drop, g2 = g1 + 140, g3 = g2 + 260, cw = o.w || 26, ch = o.h || 24;
    m.seg(-1e9, g2, { hide: 1 });
    m.seg(g2, g3, function (g) { var q = eo((g - g2) / (g3 - g2)), y = R(GY + 40 * (1 - q)); return { x: m.x0, y: y, anim: 'crouch', tick: 0, clip: [0, 130 - (y - GY)], keep: 1, noShadow: 1 }; });
    T.c.shakes.push({ g: g1, amp: 2, dur: 140, dir: 'xy' });
    T.c.fx.push({ type: 'dust', g0: g1, x: x, y: GY, n: 8, dir: 1, seed: 4, life: 320 }); T.c.fx.push({ type: 'dust', g0: g1, x: x, y: GY, n: 8, dir: -1, seed: 6, life: 320 });
    T.c.decals.push({ fn: function (X, g) { if (g < g0 || g > g3 + 700) return; var a = g - g0;
        if (a < drop) { var q = ei(a / drop), y = R(lerp(-30, GY, q)); ellipse(X, x, GY + 1, R(4 + 10 * q), 1, '#3A2214'); crateBox(X, x, y, cw, ch, 0); return; }
        var b = g - g1, op = clamp((b - 140) / 180, 0, 1), fade = g > g3 + 400 ? 1 : 0; if (fade && (Math.floor(g / 50) & 1)) return;
        if (op <= 0) { crateBox(X, x, GY, cw, ch, b < 60 ? 1 : 0); return; }
        var an = eo(op) * Math.PI / 2; crateWall(X, x - cw / 2, GY, ch, -an); crateWall(X, x + cw / 2, GY, ch, an);
        X.fillStyle = COL.ink; X.fillRect(R(x - cw / 2) - 1, GY - 2, cw + 2, 3); X.fillStyle = '#6B4428'; X.fillRect(R(x - cw / 2), GY - 1, cw, 2);
        if (b < 260) { var ly = R(GY - ch - 30 * eo((b - 140) / 120)), lx = R(x + 14 * eo((b - 140) / 120)); box(X, lx - cw / 2, ly - 3, cw, 3, '#8A5A34'); } } });
    T.c.overs.push({ fn: function (X, g) { var a = g - g3; if (a < 0 || a > 260) return; var s = m.at(g); X.fillStyle = a < 90 ? COL.white : COL.gold; ring(X, s.x - 8, s.y - 44, 3 + a / 30, 1, 1, a > 160 ? 0.5 : 1); } });
    return g3; }
  function crateBox(X, x, y, w, h, squash) { var hh = squash ? h - 2 : h, ww = squash ? w + 2 : w; box(X, x - ww / 2, y - hh, ww, hh, '#8A5A34'); X.fillStyle = '#6B4428'; for (var i = 1; i < 3; i++) X.fillRect(R(x - ww / 2), R(y - hh + i * hh / 3), ww, 1); X.fillStyle = '#B98A3A'; X.fillRect(R(x - ww / 2), R(y - hh), 3, 3); X.fillRect(R(x + ww / 2) - 3, R(y - hh), 3, 3); X.fillRect(R(x - ww / 2), y - 3, 3, 3); X.fillRect(R(x + ww / 2) - 3, y - 3, 3, 3);
    gear(X, x, y - hh / 2, 4, 0, '#B98A3A', '#E0C070'); }
  function crateWall(X, px0, py0, h, an) { var dx = Math.sin(an) * h, dy = -Math.cos(an) * h; inkLine(X, px0, py0, px0 + dx, py0 + dy, 2, '#8A5A34'); X.fillStyle = '#B98A3A'; X.fillRect(R(px0 + dx * 0.9) - 1, R(py0 + dy * 0.9) - 1, 2, 2); }
  /* GILLFOLK: LEAP from the sea: a splash behind the rail, a high arc over it, a wet landing */
  function enterLeap(T, m, g0, o) { o = o || {}; var xs = o.xs || m.x0 + 46, d = o.d || 520, g1 = g0 + d, xl = m.x0, hgt = o.hgt || 70;
    function p(g) { var q = clamp((g - g0) / d, 0, 1); return { x: lerp(xs, xl, q), y: lerp(140, GY, q) - Math.sin(q * Math.PI) * hgt, q: q }; }
    m.seg(-1e9, g0, { hide: 1 });
    m.seg(g0, g1, function (g) { var pp = p(g); return { x: pp.x, y: pp.y, anim: pp.q < 0.45 ? 'jump' : 'fall', tick: 0, sea: pp.q < 0.2 ? 1 : 0, keep: 1 }; });
    m.seg(g1, g1 + 140, function (g) { return { x: xl, anim: 'land', tick: g - g1 < 70 ? 0 : 2, keep: 1 }; });
    T.c.sea.push({ fn: function (X, g) { var a = g - g0 + 60; if (a >= 0 && a < 520) crown(X, xs - 6, WATERLINE - 2, a, 1); } });
    T.c.overs.push({ fn: function (X, g) { if (g < g0 || g > g1) return; for (var i = 1; i <= 4; i++) { var pp = p(g - i * 26); if (pp.q <= 0) continue; X.fillStyle = i & 1 ? WATER.l : WATER.m; X.fillRect(R(pp.x - 6 + (i * 3) % 5), R(pp.y - 30 + i * 2), 1, 2); } } });
    puddle(T, g1, xl - 6, 12, 700);
    T.c.fx.push({ type: 'parts', g0: g1, x: xl - 6, y: GY - 2, n: 8, seed: 11, spd: [60, 140], ang: [-2.8, -0.4], grav: 600, life: 360, cols: [WATER.l, WATER.m, WATER.w], size: 1 });
    return g1 + 140; }

  /* ------------------------------------------------------------ DEATH VERBS. All start at the kill's game time g (after the engine's stop) */
  /* coins (3-5) pop out of the body and fly to the counter (rewards fly to where they are counted) */
  function coins(T, g, x, y, n, o) { o = o || {}; var c = T.c; c.fx.push({ type: 'm1coins', g0: g + (o.delay || 60), x0: x, y0: y, x1: W - 17, y1: 11, n: n, gap: 45, dur: 520, seed: g, col: o.col });
    for (var i = 0; i < n; i++) c.coinsIn.push({ g: g + (o.delay || 60) + i * 45 + 520, v: o.v || 7 }); }
  FXT.m1coins = function (X, f, a) { var rr = rng(f.seed || 5); for (var i = 0; i < f.n; i++) { var sx = f.x0 + (rr() - 0.5) * 14, sy = f.y0 + (rr() - 0.5) * 6, up = 22 + rr() * 26, q = (a - i * f.gap) / f.dur; if (q < 0 || q >= 1) continue; var e = ei(q), x = lerp(sx, f.x1, e), y = lerp(sy, f.y1, e) - Math.sin(Math.PI * q) * up;
      X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 2, 5, 5); X.fillStyle = f.col ? f.col[1] : COL.goldD; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = (Math.floor(a / 60 + i) & 1) ? (f.col ? f.col[0] : COL.gold) : COL.pale; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); } };
  /* motion arc for anything thrown: a short solid trail of darker dots + two spin lines (COMMON 30: a thrown body is never a sharp still in the sky) */
  function throwTrail(X, path, g, col) { for (var i = 1; i <= 3; i++) { var p = path(g - i * 30); if (!p) continue; X.fillStyle = col || '#C8D8F0'; X.fillRect(R(p.x) - 1, R(p.y) - 1, 4 - i, 4 - i); }
    var c0 = path(g); if (!c0) return; X.fillStyle = COL.pale; var an = g / 40; pline(X, c0.x + Math.cos(an) * 12, c0.y + Math.sin(an) * 12, c0.x + Math.cos(an + 0.7) * 13, c0.y + Math.sin(an + 0.7) * 13, 1); pline(X, c0.x - Math.cos(an) * 12, c0.y - Math.sin(an) * 12, c0.x - Math.cos(an + 0.7) * 13, c0.y - Math.sin(an + 0.7) * 13, 1); }
  /* OVERBOARD (Tarbacks): punted up and over the rail, tumbling with a motion arc, gone behind it, a white crown of water where he hit the sea */
  function dieOverboard(T, m, g, o) { o = o || {}; var s0 = m.raw(g), x0 = s0.x, y0 = s0.y, vx = o.vx || 95, vy = o.vy || -310, gr = 1000, i;
    function path(gg) { var s = (gg - g) / 1000; if (s < 0) return null; return { x: x0 + vx * s, y: y0 + vy * s + 0.5 * gr * s * s }; }
    var tLand = (-vy + Math.sqrt(vy * vy + 2 * gr * (WATERLINE - y0 + 30))) / gr, gEnd = g + tLand * 1000, apex = -vy / gr, xs = x0 + vx * (tLand * 0.92);
    m.seg(g, gEnd + 50, function (gg) { var p = path(gg), s = (gg - g) / 1000, beh = s > apex && p.y > RAIL_TOP - 34; return { x: p.x, y: p.y, anim: (gg - g) < 90 ? 'hurt_air' : 'tumble', tick: (gg - g) < 90 ? 0 : Math.floor((gg - g) / 55) & 3, sea: beh ? 1 : 0, keep: 1, noShadow: 1, nokb: 1 }; });
    m.seg(gEnd + 50, 1e9, { hide: 1 });
    T.c.overs.push({ fn: function (X, gg) { if (gg < g + 40 || gg > g + apex * 1000 + 160) return; throwTrail(X, function (q) { var p = path(q); return p ? { x: p.x - 6, y: p.y - 28 } : null; }, gg); } });
    T.c.sea.push({ fn: function (X, gg) { var a = gg - (g + tLand * 0.88 * 1000); if (a >= 0 && a < 560) crown(X, xs - 6, WATERLINE - 2, a, 1.5); } });
    coins(T, g, x0 - 6, y0 - 34, o.coins || 4, o);
    return gEnd; }
  /* WASH AWAY (Brinebound): the body slumps and pours into the deck as sea water: a sheet spreads, runs into the plank seams, a little crab walks off with his last coin */
  function dieWash(T, m, g, o) { o = o || {}; var s0 = m.raw(g), x0 = s0.x, d = o.d || 320, col = o.tint || '#5FD4C8';
    m.seg(g, g + 90, { x: x0, anim: 'hit', tick: 2, mode: 'tint:' + col + ':0.3', keep: 1 });
    m.seg(g + 90, g + 90 + d, function (gg) { var q = ei((gg - g - 90) / d), y = R(GY + 58 * q); return { x: x0, y: y, anim: 'hit', tick: 2, mode: 'tint:' + col + ':' + (0.35 + 0.4 * q).toFixed(2), clip: [0, 130 - (y - GY)], keep: 1, noShadow: 1, nokb: 1 }; });
    m.seg(g + 90 + d, 1e9, { hide: 1 });
    T.c.decals.push({ fn: function (X, gg) { var a = gg - g - 90; if (a < 0 || a > d + 220) return; var w = R(6 + 20 * eo(a / (d + 100))), up = a < d ? 1 : 1 - (a - d) / 220; X.fillStyle = WATER.m; for (var i = -w; i <= w; i += 3) { var hh = R((4 + 6 * Math.abs(Math.sin(i * 1.3 + a / 40))) * up * (1 - Math.abs(i) / (w + 1))); if (hh > 0) { X.fillStyle = WATER.d; X.fillRect(R(x0 - 6 + i), GY - hh, 2, hh); X.fillStyle = WATER.l; X.fillRect(R(x0 - 6 + i), GY - hh, 1, 1); } } } });
    puddle(T, g + 90, x0 - 6, o.w || 24, o.life || 1300, { drain: 1 });
    T.c.fx.push({ type: 'parts', g0: g + 100, x: x0 - 6, y: GY - 10, n: 14, seed: g + 3, spd: [80, 200], ang: [-2.9, -0.25], grav: 800, life: 460, cols: [WATER.l, WATER.m, WATER.w], size: 1 });
    if (o.crab !== false) crab(T, g + 90 + d, x0 - 4, o.crabTo || W + 10);
    coins(T, g, x0 - 6, GY - 20, o.coins || 4, o);
    return g + 90 + d; }
  function crab(T, g0, x0, x1) { T.c.decals.push({ fn: function (X, g) { var a = g - g0; if (a < 0 || a > 1100) return; var q = a / 1100, x = R(lerp(x0, x1, q)), y = GY - 1, st = Math.floor(a / 60) & 1;
      X.fillStyle = COL.ink; X.fillRect(x - 4, y - 4, 9, 5); X.fillStyle = '#E8402C'; X.fillRect(x - 3, y - 3, 7, 3); X.fillStyle = '#FF8A6C'; X.fillRect(x - 2, y - 3, 3, 1);
      X.fillStyle = COL.ink; X.fillRect(x - 6, y - 5 - st, 2, 2); X.fillRect(x + 5, y - 5 - (1 - st), 2, 2); X.fillRect(x - 3, y, 1, 1 + st); X.fillRect(x + 3, y, 1, 2 - st); X.fillRect(x - 1, y - 6, 1, 2); X.fillRect(x + 1, y - 6, 1, 2);
      X.fillStyle = COL.white; X.fillRect(x - 1, y - 6, 1, 1); X.fillRect(x + 1, y - 6, 1, 1);
      if (a < 500) { X.fillStyle = COL.ink; X.fillRect(x - 2, y - 9, 5, 4); X.fillStyle = COL.gold; X.fillRect(x - 1, y - 8, 3, 2); } } }); }
  /* BURST (Tick Court): springs give: the head flies up on a spring and wobbles, the body topples, gears roll across the deck and spin down */
  function dieBurst(T, m, g, o) { o = o || {}; var s0 = m.raw(g), x0 = s0.x, h = m.h, n = o.gears || 7, img = h ? E.spr(h, 'hit', 2, true, '', '') : null, hd = o.head || [70, 95], rr = rng(g + 31), gs = [], i;
    for (i = 0; i < n; i++) gs.push({ vx: (rr() - 0.3) * 220, vy: -(160 + rr() * 220), r: 2 + Math.floor(rr() * 3), col: rr() < 0.5 ? '#B98A3A' : (rr() < 0.5 ? '#D8E0EA' : '#4F9A86'), roll: 0.5 + rr() * 0.6 });
    m.seg(g, 1e9, { hide: 1 });
    T.c.decals.push({ fn: function (X, gg) { var a = o.age ? o.age(gg) : gg - g; if (a < 0 || a > 1500) return;
        gs.forEach(function (q, k) { var s = a / 1000, x = x0 - 6 + q.vx * s, y = GY - 28 + q.vy * s + 0.5 * 900 * s * s, an = a / 60 * (k & 1 ? 1 : -1), tg = (-q.vy + Math.sqrt(q.vy * q.vy + 2 * 900 * 26)) / 900;
          if (s > tg) { var s2 = s - tg, v = q.vx * q.roll, dx = v * (1 - Math.exp(-s2 * 2.2)) / 2.2; x = x0 - 6 + q.vx * tg + dx; y = GY - q.r; an = (q.vx * tg + dx) / q.r; if (a > 1200 && (Math.floor(a / 50) & 1)) return; }
          gear(X, x, y, q.r, an, q.col, '#F0E0B0'); }); } });
    if (img) T.c.overs.push({ fn: function (X, gg) { var a = o.age ? o.age(gg) : gg - g; if (a < 0 || a > 1400) return; if (a > 1150 && (Math.floor(a / 50) & 1)) return; var bx = R(x0) - 100, by = GY - 130;
        var top = hd[1], tilt = clamp((a - 120) / 380, 0, 1); X.save(); X.translate(R(x0 - 2), GY); X.rotate(eo(tilt) * 1.45); X.drawImage(img, 0, top, 200, 130 - top, -98, -130 + top, 200, 130 - top); X.restore();
        var ext = a < 160 ? eo(a / 160) * 26 : 26 + Math.sin((a - 160) / 45) * 9 * Math.exp(-(a - 160) / 300), base = { x: x0 - 6 + 10 * eo(tilt), y: GY - (130 - top) * (1 - eo(tilt) * 0.85) }, hx = base.x + (a > 600 ? (a - 600) * 0.05 : 0), hy = base.y - ext;
        spring(X, base.x, base.y, hx, hy, 4, '#D8E0EA'); X.drawImage(img, 70, hd[0], 60, top - hd[0], R(hx) - 30 - 4, R(hy) - (top - hd[0]), 60, top - hd[0]); } });
    if (o.noCoins) return g + 1200;
    T.c.fx.push({ type: 'puff', g0: g, x: x0 - 6, y: GY - 30, n: 7, r: 14, seed: g, life: 420 });
    T.c.fx.push({ type: 'parts', g0: g, x: x0 - 6, y: GY - 30, n: 12, seed: g + 5, spd: [100, 240], ang: [-3, -0.1], grav: 700, life: 400, cols: ['#D8E0EA', '#9AA6B8', COL.gold], size: 1 });
    coins(T, g, x0 - 6, GY - 34, o.coins || 4, o);
    return g + 1200; }
  /* FLOP (Gillfolk): a pop of water, and he is a plain fish: two flops on the boards, one big leap over the rail, a splash */
  function dieFlop(T, m, g, o) { o = o || {}; var s0 = m.raw(g), x0 = s0.x - 6, L = o.L || 14, img = fishSpr(L, o.col || '#49AB9C', o.dark || '#1E6A5A', o.belly), hops = o.hops || [[16, 12, 220], [18, 16, 240], [64, 52, 520]], i, t0 = g + 90, tl = [];
    var acc = t0, x = x0; hops.forEach(function (hp) { tl.push({ g0: acc, x0: x, x1: x + hp[0], h: hp[1], d: hp[2] }); acc += hp[2] + 40; x += hp[0]; });
    m.seg(g, g + 90, function (gg) { return { x: s0.x, anim: 'hit', tick: 2, keep: 1, sx: 1 - 0.5 * (gg - g) / 90, sy: 1 - 0.6 * (gg - g) / 90 }; });
    m.seg(g + 90, 1e9, { hide: 1 });
    function fp(gg) { for (var k = 0; k < tl.length; k++) { var h = tl[k]; if (gg < h.g0) return { x: h.x0, y: GY - 3, an: 0, k: k, ground: 1 }; if (gg < h.g0 + h.d) { var q = (gg - h.g0) / h.d; return { x: lerp(h.x0, h.x1, q), y: GY - 3 - Math.sin(q * Math.PI) * h.h - (k === tl.length - 1 ? q * 12 : 0), an: k === tl.length - 1 ? q * Math.PI * 2 : (k & 1 ? -1 : 1) * Math.sin(q * Math.PI) * 0.7, k: k, last: k === tl.length - 1, q: q }; } } return null; }
    var gEnd = tl[tl.length - 1].g0 + tl[tl.length - 1].d;
    T.c.decals.push({ fn: function (X, gg) { var p = fp(gg); if (!p || gg < t0) return; if (p.last && p.q > 0.55) return; drawRot(X, img, p.x, p.y, p.an); if (p.ground && Math.floor(gg / 40) & 1) { X.fillStyle = WATER.l; X.fillRect(R(p.x) - 4, R(p.y) - 6, 1, 2); X.fillRect(R(p.x) + 5, R(p.y) - 6, 1, 2); } } });
    T.c.sea.push({ fn: function (X, gg) { var p = fp(gg); if (p && p.last && p.q > 0.55) drawRot(X, img, p.x, p.y, p.an); var a = gg - (gEnd - 60); if (a >= 0 && a < 540) crown(X, tl[tl.length - 1].x1, WATERLINE - 2, a, 0.8); } });
    T.c.fx.push({ type: 'parts', g0: g, x: x0, y: GY - 24, n: 12, seed: g + 7, spd: [80, 180], ang: [-3, 0], grav: 600, life: 360, cols: [WATER.l, WATER.w, WATER.m], size: 1 });
    T.c.fx.push({ type: 'ring', g0: g + 20, x: x0, y: GY - 22, r0: 4, r1: 18, th: 1, col: WATER.l, life: 220 });
    tl.forEach(function (h, k) { if (k < tl.length - 1) puddle(T, h.g0 + h.d, h.x1, 4, 400); });
    coins(T, g, x0, GY - 30, o.coins || 4, o);
    return gEnd; }

  /* ------------------------------------------------------------ violet loot orb for elites: rises, hangs, flies to the book corner (top left) */
  function eliteOrb(T, g, x, y) { T.c.decals.push({ front: 1, fn: function (X, gg) { var a = gg - g; if (a < 0 || a > 1200) return; var px0 = x, py0 = y, q = a < 300 ? eo(a / 300) : 1, fx = px0, fy = py0 - 24 * q; if (a > 650) { var q2 = ei((a - 650) / 450); fx = lerp(px0, 14, q2); fy = lerp(py0 - 24, 10, q2) - Math.sin(q2 * Math.PI) * 16; }
      X.fillStyle = VIO.d; disc(X, fx, fy, 8, 1); X.fillStyle = VIO.m; disc(X, fx, fy, 6, 1); X.fillStyle = VIO.l; disc(X, fx - 1, fy - 1, 3, 1); X.fillStyle = VIO.w; X.fillRect(R(fx) - 2, R(fy) - 2, 2, 2);
      for (var i = 0; i < 4; i++) { var an = a / 200 + i * Math.PI / 2; X.fillStyle = VIO.l; X.fillRect(R(fx + Math.cos(an) * 11), R(fy + Math.sin(an) * 11), 1, 1); } } });
    T.c.hudFns.push(function (D, gg) { var a = gg - g - 1100; if (a < 0 || a > 500) return; var K = E.K; D.fillStyle = VIO.l; D.globalAlpha = 1; var r = R(8 + a / 20) * K / 2; D.fillRect(14 * K - r, 10 * K - 2, 2 * r, 4); D.fillRect(14 * K - 2, 10 * K - r, 4, 2 * r); }); }

  /* ------------------------------------------------------------ finish a clip: painters in order, the coin counter, keys and the best frame */
  function fin(T, dur, keys, best) { var c = T.c; c.dur = dur; c.keys = keys.filter(function (k) { return k >= 0 && k <= dur; }).sort(function (a, b) { return a - b; }); c.best = best; var own = c.paint;
    c.count = function (g) { var n = c.coinBase, bump = false; c.coinsIn.forEach(function (q) { if (g >= q.g) { n += q.v; if (g - q.g < 60) bump = true; } }); return { n: n, bump: bump }; };
    c.paint = function (X, g, t, layer, ox, oy) {
      if (layer === 'bg') { dress(c, X, g, t, ox, oy); X.save(); X.translate(ox, oy); X.beginPath(); X.rect(-20, -20, W + 40, WATERLINE + 20); X.clip(); c.sea.forEach(function (s) { s.fn(X, g, t); }); c.mobs.forEach(function (m) { drawMob(c, X, m, g, t, true); }); X.restore(); railFront(X, ox, oy); }
      if (layer === 'back') { lanterns(c, X, g, t); c.decals.forEach(function (d) { if (!d.front) d.fn(X, g, t); }); c.mobs.forEach(function (m) { drawMob(c, X, m, g, t, false); }); }
      if (layer === 'front') { c.overs.forEach(function (o) { o.fn(X, g, t); }); c.decals.forEach(function (d) { if (d.front) d.fn(X, g, t); }); }
      if (own) own(X, g, t, layer, ox, oy);
      if (layer === 'hud') c.hudFns.forEach(function (fn) { fn(X, g, t); });
    };
    return c; }

  var LIST = [];
  window.M1 = { list: LIST, VIO: VIO, WATER: WATER, FAMCOL: FAMCOL, RAIL_TOP: RAIL_TOP, WATERLINE: WATERLINE, T0: T0, Mob: Mob, hit: hit, fin: fin, coins: coins, box: box, ball: ball, inkLine: inkLine, ellipse: ellipse, gear: gear, spring: spring, fishSpr: fishSpr, drawRot: drawRot, crown: crown, puddle: puddle, crab: crab, throwTrail: throwTrail,
    enterSwing: enterSwing, enterClimb: enterClimb, enterCrate: enterCrate, enterLeap: enterLeap, dieOverboard: dieOverboard, dieWash: dieWash, dieBurst: dieBurst, dieFlop: dieFlop, eliteWord: eliteWord, eliteOrb: eliteOrb, crateBox: crateBox,
    reg: function (id, meta, build) { meta.id = id; LIST.push(meta); E.def('m1', id, function () { return build(); }); } };
})();
