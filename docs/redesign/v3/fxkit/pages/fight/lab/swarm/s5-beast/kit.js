/* S5 BEAST FRUITS (swarm lane, brief 039): the kit. Built on the dojo engine (../../dojo/engine.js + clips.js for BEATS), nothing there is edited.
   - the DECK DRESS: mast + sail, moon, a far island, three rail lanterns, an optional ship on the horizon. Every clip of this lane is shown on it,
     and skills can act on it (snuff the lanterns, cut the sail, crack the moon, sink the ship).
   - extra weapons added at run time to the builder's item table (rapier, chain-sickle, ribbon blade): no builder file is touched.
   - new fx painters (prefix s5): scissor, constellation, thrown blade, tether chain, map route, chest, coin flight, ribbon, cannonball, crescent, plank, shadow.
   - a tiny timeline helper T (hero pose segments; the last added segment wins) and kill() with the death pieces.
   Every skill: S5.reg(id, meta, build(full)) -> clips 's5/<id>S' (short form) and 's5/<id>F' (full form = the short form + a NEW BEAT). */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, FXT = E.FXT, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, dith = E.dith, PAL = E.PAL;
  var RAR = { common: { band: '#3A4660', col: '#D8E0EA' }, rare: { band: '#1E4E8A', col: '#9FE8FF' }, epic: { band: '#4A2080', col: '#E0C0FF' }, legendary: { band: '#7A4A08', col: COL.gold }, mythical: { band: '#5A0A18', col: '#FF8070' } };

  /* ------------------------------------------------------------ extra weapons (run time only) */
  var added = false;
  function addItems() { if (added) return; added = true; var I = window.RIG && window.RIG.ITEMS; if (!I) return;
    I.s5rapier = { id: 's5rapier', slot: 'weapon', sh: 'long blade', name: 'Needle Rapier', r: 'legendary', k: 'blade', len: 26, w: 1, curve: 0, guard: 'cup', g: 'brass', glow: 1 };
    I.s5sickle = { id: 's5sickle', slot: 'weapon', sh: 'staff or trident', name: 'Gull Sickle', r: 'rare', k: 'pole', len: 12, head: 'w_scythe', h: 'rope', m: 'iron', g: 'iron' };
    I.s5ribbon = { id: 's5ribbon', slot: 'weapon', sh: 'cutlass', name: 'Tide Ribbon', r: 'epic', k: 'blade', len: 20, w: 3, curve: 1, guard: 'bar', g: 'brass', glow: 1 };
  }
  var HER = {};
  function heroW(w) { if (!w) return E.hero; addItems(); if (!HER[w]) { var P = window.PEOPLE, pg = (window.PLAYER && PLAYER.gear) || {}, g = {}; for (var k in pg) g[k] = pg[k]; g.weapon = w; var h = P.avatar((window.PLAYER && PLAYER.look) || null, g); h.id = 's5_' + w; HER[w] = h; } return HER[w]; }

  /* ------------------------------------------------------------ the deck dress */
  var LX = [60, 176, 240];   // lantern x (they hang from the rail top, screen y 92)
  function dcols(name) { var p = PAL[name] || PAL.deck;
    if (name === 'deck') return { sail: '#D8C8A0', sailD: '#A8946C', sailL: '#F0E6C8', seam: '#8C7A58', mast: '#4A2E1A', mastL: '#7A4E2C', moon: '#FFF4D8', moonD: '#E0CFA0', isle: '#141A44', isleL: '#1E2660', ship: '#0C0E2A', shipL: '#2A2E5A' };
    if (name === 'night') return { sail: '#8C8470', sailD: '#5E5644', sailL: '#B0A88E', seam: '#4A4232', mast: '#2E1C12', mastL: '#4A2E1A', moon: '#FFFBEA', moonD: '#D8CCA8', isle: '#080A22', isleL: '#10163A', ship: '#05061A', shipL: '#1A1E44' };
    return { sail: p.railL, sailD: p.post, sailL: p.star, seam: p.rail, mast: p.rail, mastL: p.post, moon: p.star, moonD: p.seaL, isle: p.sky, isleL: p.sky2, ship: p.rail, shipL: p.post }; }
  function moonDisc(X, x, y, r, k, half, crack) {   // half: -1 left half only, 1 right half only
    x = R(x); y = R(y); r = Math.max(1, R(r));
    for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)), a = half === 1 ? 0 : -w, b = half === -1 ? 0 : w; X.fillStyle = k.moon; X.fillRect(x + a, y + dy, b - a + 1, 1); }
    X.fillStyle = k.moonD; [[-0.35, -0.3, 0.22], [0.3, 0.2, 0.18], [-0.1, 0.45, 0.12], [0.45, -0.4, 0.1]].forEach(function (q) { var cx = x + q[0] * r, cy = y + q[1] * r; if ((half === -1 && cx > x) || (half === 1 && cx < x)) return; disc(X, cx, cy, Math.max(1, q[2] * r), 1); });
    if (crack) { X.fillStyle = COL.ink; pline(X, x - r * 0.8, y + r * 0.7, x + r * 0.15, y - r * 0.1, 1); pline(X, x + r * 0.15, y - r * 0.1, x + r * 0.6, y - r * 0.8, 1); }
  }
  function dressBg(c, X, g, t, ox, oy) {
    var name = c.bg ? c.bg(g, t) || 'deck' : 'deck', k = dcols(name), i, x;
    X.save(); X.translate(ox, oy);
    // far island on the horizon (sea top at y 86)
    X.fillStyle = k.isle; for (x = 146; x < W + 14; x++) { var hh = R(5 + 4 * Math.sin((x - 146) * 0.045) + 2 * Math.sin(x * 0.17)); if (hh > 0) X.fillRect(x, 86 - hh, 1, hh); }
    X.fillStyle = k.isleL; for (x = 150; x < W + 14; x += 7) X.fillRect(x, 86 - R(3 + 3 * Math.sin((x - 146) * 0.045)), 2, 1);
    // the moon (a skill may move, crack, halve or hide it)
    var m = c.moon ? c.moon(g, t) : null; if (!m) m = { x: 210, y: 24, r: 11 };
    if (!m.hide) {
      if (m.halves) { moonDisc(X, m.halves.lx, m.halves.ly, m.r * m.halves.s, k, -1); moonDisc(X, m.halves.rx, m.halves.ry, m.r * m.halves.s, k, 1); }
      else if (m.r > 0) { X.fillStyle = k.moonD; if (m.glow) { E.ring(X, m.x, m.y, m.r + 3, 1, 1, 0.5); } moonDisc(X, m.x, m.y, m.r, k, 0, m.crack); }
    }
    if (c.ship) drawShip(X, c.ship(g, t), k);
    // mast, yard and sail on the left (behind the hero, never over him)
    X.fillStyle = k.mast; X.fillRect(15, 0, 6, 118); X.fillStyle = k.mastL; X.fillRect(16, 0, 1, 118);
    X.fillStyle = k.mast; X.fillRect(0, 11, 52, 3); X.fillStyle = k.mastL; X.fillRect(0, 11, 52, 1);
    var sc = c.sail ? c.sail(g, t) : null;
    for (x = 0; x < 48; x++) { var top = 14, bot = R(60 + 4 * Math.sin(x / 48 * Math.PI)), col = x > 40 ? k.sailD : (x % 12 === 6 ? k.seam : k.sail);
      if (!sc) { X.fillStyle = col; X.fillRect(x, top, 1, bot - top); X.fillStyle = k.sailL; X.fillRect(x, top, 1, 2); X.fillStyle = k.sailD; X.fillRect(x, bot - 3, 1, 3); continue; }
      var yl = R(sc.y0 + sc.k * (x - sc.x0)), cut = clamp(yl, top, bot);
      X.fillStyle = col; X.fillRect(x, top, 1, cut - top); X.fillStyle = k.sailL; X.fillRect(x, top, 1, 2);
      if (cut < bot) { var dy = R(sc.dy), dx = R(sc.dx), y0 = cut + dy, y1 = Math.min(bot + dy, 118); if (y1 > y0) { X.fillStyle = col; X.fillRect(x + dx, y0, 1, y1 - y0); X.fillStyle = k.sailD; X.fillRect(x + dx, Math.max(y0, y1 - 3), 1, Math.min(3, y1 - y0)); } }
      if (sc.glow && cut > top && cut < bot) { X.fillStyle = COL.pale; X.fillRect(x, cut, 1, 1); } }
    X.restore();
  }
  function drawShip(X, s, k) { if (!s || s.hide) return; var x = R(s.x), base = R(s.y), sink = s.sink || 0, tilt = s.tilt || 0, split = s.split || 0, i;
    function put(xx, yy, w, h, col) { yy = R(yy + sink); var y1 = Math.min(yy + h, 86); if (y1 <= yy) return; X.fillStyle = col; X.fillRect(R(xx), yy, w, y1 - yy); }
    for (var side = -1; side <= 1; side += 2) { var off = split * side;
      for (i = 0; i <= 16; i++) { var xx = x + side * i, h = i > 12 ? 7 - (i - 12) : 7, ty = split ? tilt * i * 1.2 : tilt * side * i * 0.5; put(xx + off, base - h + ty, 1, h, k.ship); if (i % 4 === 2) put(xx + off, base - h + 2 + ty, 1, 1, COL.fire); put(xx + off, base - h + ty, 1, 1, k.shipL); }
      put(x + off - (side < 0 ? 0 : 0), base - 7 + (split ? 0 : 0), 1, 1, k.ship); }
    var mo = split ? -split : 0, lean = tilt * (split ? -1.5 : 1);
    for (i = 0; i < 22; i++) put(x - 1 + mo + lean * i * 0.5, base - 7 - i, 2, 1, k.ship);
    for (i = 0; i < 8; i++) { put(x + 2 + mo + lean * (14 - i) * 0.5, base - 21 + i, 9 - (i >> 1), 1, i < 2 ? k.sailL : k.sail); put(x - 9 + mo + lean * (14 - i) * 0.5, base - 18 + i, 7 - (i >> 1), 1, k.sailD); }
    put(x + mo + lean * 11, base - 31, 5, 2, COL.red);
  }
  function lanterns(c, X, g, t) { var lit = c.lit ? c.lit(g, t) : [1, 1, 1]; for (var i = 0; i < 3; i++) { var x = LX[i]; X.fillStyle = COL.ink; X.fillRect(x, 90, 1, 4); X.fillRect(x - 3, 93, 7, 8);
      if (lit[i]) { if (lit[i] > 1) { X.fillStyle = COL.fire; disc(X, x, 97, 9, 0.25); } X.fillStyle = '#FFB03C'; disc(X, x, 97, 6, 0.25); X.fillStyle = COL.fire; X.fillRect(x - 2, 94, 5, 6); X.fillStyle = COL.pale; X.fillRect(x - 1, 95, 3, 3); }
      else { X.fillStyle = '#2A1E18'; X.fillRect(x - 2, 94, 5, 6); X.fillStyle = '#4A3A30'; X.fillRect(x - 1, 95, 1, 2); }
      X.fillStyle = COL.goldD; X.fillRect(x - 3, 92, 7, 2); } }

  /* ------------------------------------------------------------ fx painters */
  function inkLine(X, x0, y0, x1, y1, w, col, lv) { X.fillStyle = COL.ink; pline(X, x0, y0, x1, y1, w + 2, lv); X.fillStyle = col; pline(X, x0, y0, x1, y1, w, lv); }
  // scissors: two blades crossing at a pivot open, then SNAP shut into one line. a: g, f.tOpen, f.snap
  FXT.s5scissor = function (X, f, a) { var k, so = f.tOpen + f.snap, after = a - so;
    if (a < f.tOpen) k = lerp(f.open0, f.open1, eo(a / f.tOpen)); else if (a < so) k = f.open1 * (1 - ei((a - f.tOpen) / f.snap)); else k = 0;
    var fade = after > 0 ? clamp(after / (f.life - so), 0, 1) : 0, L = f.L * (a < 60 ? eo(a / 60) : 1), lv = fade > 0.6 ? 0.5 : 1;
    if (after > 0 && after < 60) { var cb = Math.cos(f.base), sb = Math.sin(f.base), LL = f.L * 1.5; X.fillStyle = COL.ink; pline(X, f.x - cb * LL, f.y - sb * LL, f.x + cb * LL, f.y + sb * LL, 6); X.fillStyle = COL.white; pline(X, f.x - cb * LL, f.y - sb * LL, f.x + cb * LL, f.y + sb * LL, after < 30 ? 4 : 2); return; }
    [1, -1].forEach(function (s) { var an = f.base + s * k, dx = Math.cos(an) * L, dy = Math.sin(an) * L, w = after > 0 ? Math.max(1, R(3 * (1 - fade))) : 3;
      X.fillStyle = COL.ink; pline(X, f.x - dx, f.y - dy, f.x + dx, f.y + dy, w + 2, lv); X.fillStyle = s > 0 ? f.col : f.deep; pline(X, f.x - dx, f.y - dy, f.x + dx, f.y + dy, w, lv);
      X.fillStyle = f.edge; pline(X, f.x + dx * 0.15, f.y + dy * 0.15 - 1, f.x + dx * 0.95, f.y + dy * 0.95 - 1, 1, lv); });
    if (after < 0) { X.fillStyle = COL.ink; X.fillRect(R(f.x) - 2, R(f.y) - 2, 5, 5); X.fillStyle = COL.gold; X.fillRect(R(f.x) - 1, R(f.y) - 1, 3, 3); if (Math.floor(a / 50) & 1) { X.fillStyle = COL.white; X.fillRect(R(f.x), R(f.y), 1, 1); } } };
  // a constellation: points appear (pts[i] at app[i]), lines grow, the whole thing may lift into the sky (lift), one star may fall (fallIdx from fallAt)
  FXT.s5cons = function (X, f, a, u, g) { if (g < 0) return;
    function pos(i) { var p = f.pts[i], bx = f.cx + p[0], by = f.cy + p[1]; if (f.lift && g > f.lift.g0) { var q = eo((g - f.lift.g0) / (f.lift.g1 - f.lift.g0)); bx = lerp(bx, f.lift.tx + p[0] * f.lift.sc, q); by = lerp(by, f.lift.ty + p[1] * f.lift.sc, q); } if (f.lift2 && g > f.lift2.g0) { var q2 = ei(clamp((g - f.lift2.g0) / (f.lift2.g1 - f.lift2.g0), 0, 1)), s2 = lerp(f.lift.sc, f.lift2.sc, q2); bx = lerp(f.lift.tx + p[0] * f.lift.sc, f.lift2.tx + p[0] * s2, q2); by = lerp(f.lift.ty + p[1] * f.lift.sc, f.lift2.ty + p[1] * s2, q2); } return [bx, by]; }
    var gone = f.endAt && g > f.endAt, fadeLv = f.fade && g > f.fade.g0 ? (g > f.fade.g1 ? 0 : (g - f.fade.g0) / (f.fade.g1 - f.fade.g0) > 0.5 ? 0.5 : 1) : 1; if (gone || fadeLv === 0) return;
    f.lines.forEach(function (ln) { if (g < ln[2]) return; if (f.fallIdx !== undefined && g >= f.fallAt && (ln[0] === f.fallIdx || ln[1] === f.fallIdx)) return; var q = eo((g - ln[2]) / 30), p0 = pos(ln[0]), p1 = pos(ln[1]), x1 = lerp(p0[0], p1[0], q), y1 = lerp(p0[1], p1[1], q);
      X.fillStyle = f.deep; pline(X, p0[0], p0[1] + 1, x1, y1 + 1, 1, fadeLv); X.fillStyle = (f.flash && g >= f.flash && g < f.flash + 80) ? COL.white : f.col; pline(X, p0[0], p0[1], x1, y1, 1, fadeLv); });
    f.pts.forEach(function (p, i) { if (g < f.app[i]) return; if (f.fallIdx === i && g >= f.fallAt) return; var q = pos(i), age = g - f.app[i], big = age < 60 || (f.flash && g >= f.flash && g < f.flash + 90), tw = (Math.floor(g / 90 + i) & 1), Lp = big ? 5 : tw ? 2 : 1, x = R(q[0]), y = R(q[1]);
      X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, 3, 3); X.fillStyle = f.col; X.fillRect(x - Lp, y, 2 * Lp + 1, 1); X.fillRect(x, y - Lp, 1, 2 * Lp + 1); X.fillStyle = COL.white; X.fillRect(x, y, 1, 1);
      if (big) { X.fillStyle = f.col; X.fillRect(x - 1, y - 1, 3, 3); X.fillStyle = COL.white; X.fillRect(x, y, 1, 1); } }); };
  // a thrown spinning blade along f.path(g) -> {x, y} (absolute game time); solid darker trail dots (bible: no dithered ghosts)
  function bladeSpr(X, x, y, an, len, col) { var dx = Math.cos(an), dy = Math.sin(an); X.fillStyle = COL.ink; pline(X, x - dx * 3, y - dy * 3, x + dx * len, y + dy * len, 3); X.fillStyle = col || '#D8E0EA'; pline(X, x, y, x + dx * len, y + dy * len, 1); X.fillStyle = COL.white; px(X, x + dx * (len - 1), y + dy * (len - 1)); X.fillStyle = COL.gold; px(X, x - dy, y + dx, 1, 1); px(X, x + dy, y - dx, 1, 1); X.fillStyle = COL.woodL; pline(X, x - dx * 3, y - dy * 3, x - dx, y - dy, 1); }
  function gullSpr(X, x, y, an, len, col) { [0, 2.3].forEach(function (d) { var dx = Math.cos(an + d), dy = Math.sin(an + d); X.fillStyle = COL.ink; pline(X, x, y, x + dx * len, y + dy * len, 4); });
    [0, 2.3].forEach(function (d) { var dx = Math.cos(an + d), dy = Math.sin(an + d); X.fillStyle = col || '#D8E0EA'; pline(X, x, y, x + dx * len, y + dy * len, 2); X.fillStyle = COL.white; px(X, x + dx * (len - 1), y + dy * (len - 1), 1, 1); });
    X.fillStyle = COL.gold; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); }
  FXT.s5spin = function (X, f, a, u, g) { if (g < 0) return; var p = f.path(g); if (!p) return; if (p.stuck) { bladeSpr(X, p.x, p.y, p.ang, (f.len || 8) + 2, f.col); return; }
    for (var i = 2; i >= 1; i--) { var q = f.path(g - i * 18); if (q && !q.stuck && Math.abs(q.x - p.x) + Math.abs(q.y - p.y) > 4) { X.fillStyle = f.trail || COL.cyanD; X.fillRect(R(q.x) - 1, R(q.y) - 1, i === 1 ? 3 : 2, i === 1 ? 3 : 2); } }
    (f.gull ? gullSpr : bladeSpr)(X, p.x, p.y, p.ang !== undefined ? p.ang : g * (f.spin || 0.05), f.len || 8, f.col); if (p.glint) { X.fillStyle = COL.pale; pline(X, p.x - 5, p.y, p.x + 5, p.y, 1); pline(X, p.x, p.y - 5, p.x, p.y + 5, 1); } };
  // a chain from f.hand(g) to f.head(g), a sickle head, and coils (rings round the foe) that appear at their time and go at f.unravel
  FXT.s5tether = function (X, f, a, u, g) { if (g < 0) return;
    f.coils.forEach(function (cl0) { if (g < cl0.g || (f.unravel && g >= f.unravel)) return; var cl = cl0; if (f.foe) { var fp = f.foe.posAt(g); cl = { x: fp.x - 6, y: fp.y - (GY - cl0.y), rx: cl0.rx, ry: cl0.ry }; } X.fillStyle = COL.ink; ring(X, cl.x, cl.y + 1, cl.rx + 1, 3, cl.ry / cl.rx, 1); X.fillStyle = '#D8E0EA'; ring(X, cl.x, cl.y, cl.rx, 2, cl.ry / cl.rx, 1); X.fillStyle = '#D8E0EA'; for (var i = 0; i < 5; i++) { var an = i * 1.25 + g * 0.01; px(X, cl.x + Math.cos(an) * cl.rx, cl.y + Math.sin(an) * cl.ry); } });
    var h = f.hand(g), hd = f.head(g); if (!h || !hd) return; var d = Math.hypot(hd.x - h.x, hd.y - h.y), n = Math.max(1, Math.floor(d / 4)), sag = f.sag ? f.sag(g) : 0;
    for (var i = 0; i <= n; i++) { var q = i / n, x = lerp(h.x, hd.x, q), y = lerp(h.y, hd.y, q) + Math.sin(Math.PI * q) * sag; X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 1, 4, 3); X.fillStyle = i & 1 ? '#9AA6B8' : '#D8E0EA'; X.fillRect(R(x) - 1, R(y), i & 1 ? 2 : 1, 1); }
    var an = hd.ang !== undefined ? hd.ang : g * 0.04; X.fillStyle = COL.ink; for (var j = 0; j <= 9; j++) { var aa = an + j * 0.35; X.fillRect(R(hd.x + Math.cos(aa) * 5) - 1, R(hd.y + Math.sin(aa) * 5) - 1, 3, 3); }
    for (j = 0; j <= 9; j++) { var ab = an + j * 0.35; X.fillStyle = j > 6 ? COL.white : '#D8E0EA'; X.fillRect(R(hd.x + Math.cos(ab) * 5), R(hd.y + Math.sin(ab) * 5), 1, 1); } X.fillStyle = COL.woodL; X.fillRect(R(hd.x) - 1, R(hd.y) - 1, 2, 2); };
  // a dotted map route along f.pts, grows from g0 over f.grow; dots passed (f.lit(g) = index) turn gold
  FXT.s5route = function (X, f, a, u, g) { var n = f.pts.length, shown = Math.floor(n * clamp(a / f.grow, 0, 1)), lit = f.lit ? f.lit(g) : -1, lv = u > 0.85 ? 0.5 : 1;
    for (var i = 0; i < shown; i += 3) { var p = f.pts[i]; if (!dith(lv, R(p[0]), R(p[1]))) continue; X.fillStyle = COL.ink; X.fillRect(R(p[0]) - 1, R(p[1]) - 1, 3, 3); X.fillStyle = i <= lit ? COL.gold : '#E8402C'; X.fillRect(R(p[0]), R(p[1]), 1 + (i % 6 === 0 ? 1 : 0), 1); } };
  // an X mark (two thick red strokes) that can slide down to the deck and lie flat (f.down = { g0, g1 } in game time)
  FXT.s5xmark = function (X, f, a, u, g) { var cx = f.x, cy = f.y, s = 1, sy = 1; if (f.down && g > f.down.g0) { var q = eo((g - f.down.g0) / (f.down.g1 - f.down.g0)); cy = lerp(f.y, GY + 4, q); sy = lerp(1, 0.3, q); }
    var L = f.L, blink = f.glowAt && g > f.glowAt && (Math.floor(g / 50) & 1);
    [[-1, -1, 1, 1, 0], [1, -1, -1, 1, 30]].forEach(function (d) { var age = a - d[4]; if (age < 0) return; var q = eo(age / 40); X.fillStyle = COL.ink; pline(X, cx + d[0] * L, cy + d[1] * L * sy, cx + lerp(d[0], d[2], q) * L, cy + lerp(d[1], d[3], q) * L * sy, 6); X.fillStyle = blink ? COL.gold : '#E8402C'; pline(X, cx + d[0] * L, cy + d[1] * L * sy, cx + lerp(d[0], d[2], q) * L, cy + lerp(d[1], d[3], q) * L * sy, 4); X.fillStyle = blink ? COL.pale : '#FF8070'; pline(X, cx + d[0] * L, cy + d[1] * L * sy - 1, cx + lerp(d[0], d[2], q) * L, cy + lerp(d[1], d[3], q) * L * sy - 1, 1); }); };
  // a treasure chest bursting up out of the deck: rise in 60, lid flips, glow, sinks at f.sinkAt (game ms age)
  FXT.s5chest = function (X, f, a, u) { var up = a < 60 ? eo(a / 60) : 1, sink = f.sinkAt && a > f.sinkAt ? ei((a - f.sinkAt) / 200) : 0, y = R(GY + 14 - 16 * up + 18 * sink), x = R(f.x), open = a > 70;
    if (open && a < 600) { X.fillStyle = COL.gold; disc(X, x, y - 8, 12 + (Math.floor(a / 60) & 1), 0.25); for (var i = 0; i < 5; i++) { var an = -Math.PI / 2 + (i - 2) * 0.35; X.fillStyle = i & 1 ? COL.pale : COL.gold; pline(X, x + Math.cos(an) * 8, y - 8 + Math.sin(an) * 8, x + Math.cos(an) * (16 + (a % 90) / 9), y - 8 + Math.sin(an) * (16 + (a % 90) / 9), 1); } }
    X.fillStyle = COL.ink; X.fillRect(x - 11, y - 11, 23, 13); X.fillStyle = COL.wood; X.fillRect(x - 10, y - 10, 21, 11); X.fillStyle = COL.woodL; X.fillRect(x - 10, y - 10, 21, 2); X.fillStyle = COL.gold; X.fillRect(x - 10, y - 6, 21, 2); X.fillRect(x - 1, y - 7, 3, 4); X.fillStyle = COL.goldD; X.fillRect(x - 10, y - 10, 2, 11); X.fillRect(x + 9, y - 10, 2, 11);
    if (open) { X.fillStyle = COL.ink; X.fillRect(x - 11, y - 21, 23, 10); X.fillStyle = COL.woodD; X.fillRect(x - 10, y - 20, 21, 8); X.fillStyle = COL.gold; X.fillRect(x - 10, y - 14, 21, 2); X.fillStyle = COL.gold; X.fillRect(x - 9, y - 12, 19, 2); X.fillStyle = COL.pale; X.fillRect(x - 6, y - 12, 2, 1); X.fillRect(x + 3, y - 12, 2, 1); }
    else { X.fillStyle = COL.ink; X.fillRect(x - 11, y - 15, 23, 5); X.fillStyle = COL.woodD; X.fillRect(x - 10, y - 14, 21, 3); } };
  // coins that fly in arcs from (x0, y0) to (x1, y1), one every f.gap, each f.dur long (rewards fly to where they are counted)
  FXT.s5coins = function (X, f, a) { var rr = rng(f.seed || 5); for (var i = 0; i < f.n; i++) { var sx = f.x0 + (rr() - 0.5) * (f.spread || 10), sy = f.y0 + (rr() - 0.5) * 6, up = 20 + rr() * 30, q = (a - i * f.gap) / f.dur; if (q < 0 || q >= 1) continue; var e = ei(q), x = lerp(sx, f.x1, e), y = lerp(sy, f.y1, e) - Math.sin(Math.PI * q) * up;
      X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 2, 5, 5); X.fillStyle = COL.goldD; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = (Math.floor(a / 60 + i) & 1) ? COL.gold : COL.pale; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); } };
  // a ribbon blade: plates along f.pts(g) (an array of [x, y] from the hand to the head)
  FXT.s5ribbon = function (X, f, a, u, g) { if (g < 0) return; var pts = f.pts(g); if (!pts || pts.length < 2) return; var i;
    for (i = 0; i < pts.length; i++) { X.fillStyle = COL.ink; X.fillRect(R(pts[i][0]) - 3, R(pts[i][1]) - 2, 7, 5); }
    for (i = 0; i < pts.length - 1; i++) { X.fillStyle = COL.ink; pline(X, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 4); }
    for (i = 0; i < pts.length - 1; i++) { X.fillStyle = f.col; pline(X, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1); }
    for (i = 0; i < pts.length; i++) { X.fillStyle = (i + Math.floor(g / 40)) % 4 === 0 ? COL.white : i & 1 ? f.col : f.light; X.fillRect(R(pts[i][0]) - 2, R(pts[i][1]) - 1, 5, 3); X.fillStyle = COL.white; X.fillRect(R(pts[i][0]) - 2, R(pts[i][1]) - 1, 2, 1); }
    var hd = pts[pts.length - 1]; X.fillStyle = COL.white; X.fillRect(R(hd[0]) - 1, R(hd[1]) - 1, 3, 3); };
  // a cannonball along f.path(g) -> {x, y, r}; smoke dots behind it
  FXT.s5ball = function (X, f, a, u, g) { if (g < 0) return; var p = f.path(g); if (!p) return; for (var i = 3; i >= 1; i--) { var q = f.path(g - i * 22); if (q) { X.fillStyle = i & 1 ? COL.smokeL : COL.smoke; disc(X, q.x, q.y, Math.max(1, q.r - 1), 1); } }
    X.fillStyle = COL.ink; disc(X, p.x, p.y, p.r + 1, 1); X.fillStyle = f.col || '#4A5468'; disc(X, p.x, p.y, p.r, 1); X.fillStyle = f.light || '#9AA6B8'; px(X, p.x - p.r * 0.4, p.y - p.r * 0.4, p.r > 2 ? 2 : 1, 1); if (f.hot) { X.fillStyle = COL.fire; px(X, p.x + 1, p.y, 1, 1); } };
  // a rising crescent along f.path(g) (pale, edged), r
  FXT.s5cres = function (X, f, a, u, g) { if (g < 0) return; var p = f.path(g); if (!p) return; var r = f.r, x0 = R(p.x), y0 = R(p.y), oc = r * 0.55;
    for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) { var in1 = dx * dx + dy * dy <= r * r, in2 = (dx + oc) * (dx + oc) + (dy - oc * 0.3) * (dy - oc * 0.3) <= r * r * 0.72; if (!in1 || in2) continue; var edge = (dx + 1) * (dx + 1) + dy * dy > r * r || (dx + oc - 1) * (dx + oc - 1) + (dy - oc * 0.3) * (dy - oc * 0.3) <= r * r * 0.72; X.fillStyle = edge ? f.edge : f.col; X.fillRect(x0 + dx, y0 + dy, 1, 1); }
    var q = f.path(g - 30); if (q) { X.fillStyle = f.edge; pline(X, q.x + r * 0.6, q.y, p.x + r * 0.6, p.y, 1, 0.5); } };
  // a deck plank that rotates up round its left end like a catapult arm
  FXT.s5plank = function (X, f, a) { var an = a < 50 ? -f.up * eo(a / 50) : a < f.hold ? -f.up : -f.up * (1 - eo((a - f.hold) / 120)), dx = Math.cos(an) * f.len, dy = Math.sin(an) * f.len;
    X.fillStyle = COL.ink; pline(X, f.x, f.y, f.x + dx, f.y + dy, 6); X.fillStyle = COL.wood; pline(X, f.x, f.y, f.x + dx, f.y + dy, 4); X.fillStyle = COL.woodL; pline(X, f.x, f.y - 1, f.x + dx, f.y + dy - 1, 1); X.fillStyle = '#1A0E08'; X.fillRect(R(f.x), GY - 4, R(f.len), 3); };
  // a shadow on the deck that grows as something falls (f.r(g), f.x(g))
  FXT.s5shadow = function (X, f, a, u, g) { var r = f.r(g); if (r <= 0) return; var x = f.x(g); X.fillStyle = COL.blk; for (var dy = -2; dy <= 2; dy++) { var w = R(r * Math.sqrt(1 - dy * dy / 6.25)); for (var xx = -w; xx <= w; xx++) if (dith(r > f.rMax * 0.7 ? 0.75 : 0.5, R(x + xx), GY + 1 + dy)) X.fillRect(R(x + xx), GY + 1 + dy, 1, 1); } };
  // a sword spinning through the air along f.path(g) -> {x, y, ang, stuck}
  FXT.s5fly = function (X, f, a, u, g) { if (g < 0) return; var p = f.path(g); if (!p) return; var an = p.ang, dx = Math.cos(an), dy = Math.sin(an), L = f.len || 14;
    X.fillStyle = COL.ink; pline(X, p.x - dx * 5, p.y - dy * 5, p.x + dx * L, p.y + dy * L, 4); X.fillStyle = '#D8E0EA'; pline(X, p.x, p.y, p.x + dx * L, p.y + dy * L, 2); X.fillStyle = COL.white; pline(X, p.x + dx * 2, p.y + dy * 2 - 1, p.x + dx * (L - 1), p.y + dy * (L - 1) - 1, 1);
    X.fillStyle = COL.gold; pline(X, p.x - dy * 3, p.y + dx * 3, p.x + dy * 3, p.y - dx * 3, 2); X.fillStyle = COL.woodD; pline(X, p.x - dx * 5, p.y - dy * 5, p.x - dx, p.y - dy, 2);
    if (!p.stuck && f.glint && (Math.floor(g / 60) & 1)) { X.fillStyle = COL.pale; px(X, p.x + dx * L, p.y + dy * L - 2, 1, 5); px(X, p.x + dx * L - 2, p.y + dy * L, 5, 1); } };

  /* ------------------------------------------------------------ the timeline helper */
  function T0(o, full) {
    var c = new Clip('s5', o.name), f = new Foe(E.foeH(o.foe || 'cadet'), FX + (o.dx === undefined ? 6 : o.dx), -250, 200);
    c.foes.push(f); c.rarity = o.rarity; c.full = !!full;
    var T = { c: c, f: f, h: heroW(o.weapon), segs: [], full: !!full, o: o, cx: f.x + 6, cy: GY - 30, rr: RAR[o.rarity] };
    T.pose = function (g0, g1, fn) { T.segs.push({ g0: g0, g1: g1, fn: typeof fn === 'function' ? fn : (function (p) { return function () { return p; }; })(fn) }); };
    T.home = function (g0, d, x0, y0) { T.pose(g0, g0 + d + 1, function (g) { return B.hop(g, g0, d, x0, HX, 12, y0); }); T.pose(g0 + d, 1e9, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; }); };
    T.vict = function (g0, x) { T.pose(g0, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - g0) / 60)), x: x === undefined ? HX : x }; }); };
    T.cam = function (at, ms) { var c0 = c.cam; c.cam = function (g, t) { var a = t < 0 ? -1 : t - c.realOf(at); if (a >= 0 && a < (ms || 110)) { var hp = c.hero(g); return { z: 2, x: ((hp ? hp.x : HX) + f.posAt(g).x - 6) / 2, y: GY - 34 }; } return c0 ? c0(g, t) : null; }; };
    T.bgAt = function (a0, a1, pal) { var b0 = c.bg; c.bg = function (g, t) { return g >= a0 && g < a1 ? pal : (b0 ? b0(g, t) : 'deck'); }; };
    if (!o.noShout) c.shoutAt(o.shoutAt || 0, o.name + '!', { band: T.rr.band, col: T.rr.col, dur: 620 });
    c.hero = function (g) { var p = null; for (var i = T.segs.length - 1; i >= 0; i--) { var s = T.segs[i]; if (g >= s.g0 && g < s.g1) { p = s.fn(g); break; } } if (!p) p = { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; if (!p.h) p.h = T.h; if (p.nw === undefined) p.nw = 1; if (!p.trail) p.trail = o.trail || COL.cyan; return p; };
    return T;
  }
  function big(T) { return T.o.rarity === 'legendary' || T.o.rarity === 'mythical'; }
  function hit(T, g, o) { o = o || {}; if (o.white === undefined) o.white = 0; if (o.star === undefined) o.star = 7; if (o.kb === undefined) o.kb = 2; T.c.hit(T.f, g, o); }
  function kill(T, g, o) { o = o || {}; var d = o.death || 'star', bg2 = big(T);
    var h = { dmg: o.dmg || 100, size: o.size || (bg2 ? 4 : 3), ncol: o.ncol || COL.gold, nshade: o.nshade || COL.orange, kb: 0, stop: o.stop || (bg2 ? 160 : 110), shake: o.shake || (bg2 ? 7 : 4), shakeDur: o.shakeDur, dir: 'xy', star: o.star === undefined ? 14 : o.star, sparks: o.sparks || 12, sparkCols: o.sparkCols, col: o.col || COL.pale, kill: 1, launch: o.launch || [300, -420, 11], death: d, white: o.white === undefined ? 0 : o.white, num: o.num || [-4, -6], numLife: o.numLife || (bg2 ? 800 : 600), numDelay: o.numDelay || 0, count: o.count, countFrom: o.countFrom };
    T.c.hit(T.f, g, h); if (d === 'shatter' || d === 'split') T.f.death.hold = h.stop; if (T.f.death.hold === undefined) T.f.death.hold = 100;
    B.deathFx(T.c, T.f, g, d, { col: o.col || COL.pale, pow: o.pow }); }
  function fin(T, dur, keys, best) { var c = T.c; c.dur = dur; c.keys = keys.filter(function (k) { return k >= 0 && k <= dur; }).sort(function (a, b) { return a - b; }); c.best = best; var own = c.paint;
    c.paint = function (X, g, t, layer, ox, oy) { if (layer === 'bg') dressBg(c, X, g, t, ox, oy); if (layer === 'back' && !c.lanternFront) lanterns(c, X, g, t); if (own) own(X, g, t, layer, ox, oy); if (layer === 'front' && c.lanternFront) lanterns(c, X, g, t); };
    return c; }
  /* first game time in [a, b] where fn(g) crosses x (for hits along a path) */
  function crossAt(fn, x, a, b) { var prev = fn(a).x - x; for (var g = a + 1; g <= b; g++) { var v = fn(g).x - x; if ((v >= 0) !== (prev >= 0)) return g; prev = v; } return b; }

  var LIST = [];
  window.S5 = { list: LIST, RAR: RAR, LX: LX, T0: T0, hit: hit, kill: kill, fin: fin, crossAt: crossAt, heroW: heroW, inkLine: inkLine, bladeSpr: bladeSpr, moonDisc: moonDisc, dcols: dcols, lanterns: lanterns,
    reg: function (id, meta, build) { meta.id = id; LIST.push(meta); E.def('s5', id + 'S', function () { return build(false); }); E.def('s5', id + 'F', function () { return build(true); }); } };
})();
