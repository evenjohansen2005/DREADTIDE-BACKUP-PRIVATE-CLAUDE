/* SKILLS 2 (brief 271, job B): the kit. Built on the dojo engine (../dojo/engine.js + clips.js for BEATS) and the m1 enemy cast, all loaded, none edited.
   - a dusk deck (the fight's golden-hour colours, slice.js DAWN) registered at run time as palette 'k2dusk', + a low sun, a far island, rail lanterns
   - a CROWD: the fight's own enemies (fodder 60 HP, regular 220, elite 300) at three slots, so line / splash / chain skills can be seen working
   - raster(): draws any shape function rotated on the art-pixel grid with a 1-px #0A1226 outline (no smoothing, one pixel size) for big props
   - shapes: water hand, narwhal, anchor, bell, gold blade, bottle, cannon, fishing rod
   Every skill: K2.reg(id, meta, build) -> clip 'k2/<id>'. */
(function () {
  'use strict';
  var E = DJ, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, Clip = E.Clip, Foe = E.Foe, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, pline = E.pline, disc = E.disc;
  var OUT = '#0A1226';
  /* rarity ladder (ART-DIRECTION rule 3 = slice2 plunder LAD) */
  var RAR = { common: { col: '#C8D0DC', band: '#3A4660', word: 'COMMON' }, uncommon: { col: '#5CE06A', band: '#1E5A2A', word: 'UNCOMMON' }, rare: { col: '#4AA0FF', band: '#1E3E7A', word: 'RARE' },
    epic: { col: '#B060FF', band: '#4A2080', word: 'EPIC' }, legendary: { col: '#FFD23C', band: '#7A4A08', word: 'LEGENDARY' }, mythical: { col: '#FF2E63', band: '#5A0A18', word: 'MYTHICAL' } };
  E.PAL.k2dusk = { sky: '#3A2A5A', sky2: '#5A3A66', sky3: '#9A5A62', sea: '#3A5A8A', seaL: '#FFC890', rail: '#4A2E1A', post: '#6B4428', railL: '#9A6A3C', under: '#5A3A22', deck: '#7A5030', deckL: '#8E6038', deckD: '#54341C', star: '#FFE8C0' };
  E.PAL.k2gold = { sky: '#5A3208', sky2: '#8A5410', sky3: '#C08A20', sea: '#9A6414', seaL: '#FFE08A', rail: '#3A2208', post: '#7A4A10', railL: '#C98A1C', under: '#4A2A08', deck: '#7A4A10', deckL: '#9A6418', deckD: '#3A2208', star: '#FFF4D8' };
  E.PAL.k2deep = { sky: '#081A30', sky2: '#0C2A48', sky3: '#124066', sea: '#0E3A60', seaL: '#5FD4FF', rail: '#0E2230', post: '#1C3E52', railL: '#2E6078', under: '#10283A', deck: '#1C3E52', deckL: '#2A546C', deckD: '#0E2230', star: '#C8F4FF' };
  var FOD = 60, REG = 220, ELI = 300;   // the fight's enemy HP (slice.js KN tiers)
  var SLOT = [146, 186, 226];

  /* ------------------------------------------------------------ raster: shape function on the art grid, rotated, outlined */
  function raster(X, fn, cx, cy, ang, bb, noOut) {
    var c = Math.cos(ang || 0), s = Math.sin(ang || 0), l = bb[0], t = bb[1], r = bb[2], b = bb[3], pts = [[l, t], [r, t], [l, b], [r, b]], x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(function (p) { var wx = cx + p[0] * c - p[1] * s, wy = cy + p[0] * s + p[1] * c; x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); y0 = Math.min(y0, wy); y1 = Math.max(y1, wy); });
    x0 = Math.floor(x0) - 2; x1 = Math.ceil(x1) + 2; y0 = Math.floor(y0) - 2; y1 = Math.ceil(y1) + 2;
    function at(x, y) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy; return fn(dx * c + dy * s, -dx * s + dy * c); }
    var w = x1 - x0 + 1, h = y1 - y0 + 1, grid = new Array(w * h), i, j;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) grid[j * w + i] = at(x0 + i, y0 + j);
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var col = grid[j * w + i];
      if (col) { X.fillStyle = col; X.fillRect(x0 + i, y0 + j, 1, 1); }
      else if (!noOut && ((i > 0 && grid[j * w + i - 1]) || (i < w - 1 && grid[j * w + i + 1]) || (j > 0 && grid[(j - 1) * w + i]) || (j < h - 1 && grid[(j + 1) * w + i]))) { X.fillStyle = OUT; X.fillRect(x0 + i, y0 + j, 1, 1); } }
  }
  function hash(x, y) { var n = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263) | 0; n = (n ^ (n >> 13)) * 1274126177; return ((n ^ (n >> 16)) >>> 0) / 4294967296; }

  /* ------------------------------------------------------------ shapes (local coords, return a colour or null) */
  // a hand of sea water. wrist at (0,0), fingers toward -y. tm = time for the moving bands
  function handFn(tm, sc) { sc = sc || 1; var FG = [[-11, -56], [-5, -61], [1, -59], [7, -52]];
    return function (x, y) { x /= sc; y /= sc; var inn = false;
      if (y <= 4 && y >= -32 && x >= -13 + (y > -4 ? (y + 4) * 0.5 : 0) && x <= 12 - (y > -4 ? (y + 4) * 0.4 : 0)) inn = true;
      for (var k = 0; k < 4 && !inn; k++) { var f = FG[k]; if (x >= f[0] && x < f[0] + 5 && y <= -30 && y >= f[1] + 2) inn = true; else { var dx = x - f[0] - 2.5, dy = y - f[1] - 2.5; if (dx * dx + dy * dy <= 7 && y < f[1] + 3) inn = true; } }
      var tx = x + 13, ty = y + 18; if (!inn && x < -10 && x > -26 && y < -6 && y > -30 && Math.abs((ty + tx * 0.9) - (-4)) < 4.5 && tx > -15) inn = true;   // the thumb, out to the left and up
      if (!inn) return null;
      var band = Math.sin((y * 0.35 + x * 0.12) + tm * 0.012);
      if (x > 8 || (y < -30 && ((x + 13) % 6) > 3.6)) return '#1B4E8A';
      if (x < -9 && y > -30) return '#9FE8FF';
      if (hash(Math.floor(x / 3), Math.floor(y / 3) + Math.floor(tm / 120)) < 0.04 && ((x + y) & 1)) return '#FFFFFF';
      return band > 0.55 ? '#5FD4FF' : band < -0.6 ? '#1F7AAA' : '#2FA4C8'; }; }
  // the narwhal: snout at (0,0), body toward -x, horn toward +x (len hl). glow 0..1 lights the horn
  function narwhalFn(hl, glow) { hl = hl || 64; return function (x, y) {
      if (x >= 1 && x <= hl) { var hw = 2.6 * (1 - x / (hl + 4)) + 0.6; if (Math.abs(y + 1) <= hw) { if (glow > 0.5) return ((x + Math.floor(y * 2)) % 6 < 2) ? '#FFFFFF' : '#C8F4FF'; return ((x - y * 2.2) % 6 < 2) ? '#B8A47C' : (y < -1 ? '#FFF8E8' : '#EADCB8'); } return null; }
      if (x > 0) return null;
      var u = -x, hh;
      if (u <= 52) hh = 14 * Math.sqrt(Math.max(0, 1 - Math.pow((u - 50) / 51, 2))); else if (u <= 96) hh = lerp(14, 4.5, (u - 52) / 44); else hh = 0;
      var fl = u > 92 && u < 116 && Math.abs(y) <= (u - 92) * 0.75 + 2 && Math.abs(y) >= (u - 98) * 0.9;   // tail flukes
      if (!(Math.abs(y - 1) <= hh) && !fl) { if (u > 26 && u < 40 && y > 6 && y < 16 + (u - 26) * 0.2 && y - 6 < (40 - u) * 0.9) return '#3A4A6A'; return null; }   // the flipper
      if (u > 8 && u < 13 && y > -7 && y < -1) return (u > 10.5 && y < -4.5) ? '#FFFFFF' : '#0A1226'; if (u < 9 && Math.abs(y - 3) < 0.7) return '#2E3A56';
      if (y > 5 + u * 0.02) return (y > 9) ? '#B8C2D2' : '#DCE2EC';
      if (y < 2 && y > -11 && hash(Math.floor((x + 200) / 6), Math.floor((y + 40) / 4)) < 0.22 && ((Math.floor(x) + 200) % 6) < 4) return '#2E3A56';
      return y < -6 ? '#4A5A7A' : '#6A7A9A'; }; }
  function anchorFn(sc) { sc = sc || 1; return function (x, y) { x /= sc; y /= sc; var d = Math.hypot(x, y - 1);
      if (Math.hypot(x, y + 15) <= 3.6 && Math.hypot(x, y + 15) >= 1.6) return '#9AA6B8';
      if (Math.abs(x) <= 1.5 && y >= -12 && y <= 10) return x < 0 ? '#C8D0DC' : '#6A7488';
      if (Math.abs(x) <= 8 && y >= -10 && y <= -8) return '#8A5A34';
      if (y >= 2 && d >= 9 && d <= 12) return y > 8 ? '#6A7488' : '#9AA6B8';
      if (Math.abs(Math.abs(x) - 11) <= 2.5 && y >= -2 && y <= 3 && (y + 2) >= Math.abs(Math.abs(x) - 11) * 1.2) return '#C8D0DC';
      return null; }; }
  // a ship's bell, w = half-width of the lip, h = height; origin = the crown (top centre)
  function bellFn(w, h) { return function (x, y) {
      if (y < 0 && y > -h * 0.16 && Math.abs(Math.hypot(x, y) - h * 0.1) < Math.max(1, h * 0.04)) return '#7A4A10';
      if (y < 0 || y > h) return null; var q = y / h, hw = w * (0.42 + 0.22 * q + 0.36 * Math.pow(q, 4)); if (Math.abs(x) > hw) return null;
      if (y > h - Math.max(2, h * 0.1)) return x < -hw * 0.4 ? '#FFD08A' : x > hw * 0.5 ? '#7A4A10' : '#E0A030';
      if (Math.abs(y - h * 0.32) < Math.max(1, h * 0.03)) return '#7A4A10';
      if (x < -hw * 0.55) return '#FFE2A8'; if (x < -hw * 0.25) return '#E8A83A'; if (x > hw * 0.55) return '#7A4A10'; if (x > hw * 0.2) return '#A86A18'; return '#C98A1C'; }; }
  // a gold blade: grip at the origin, blade toward +x, length L, half-width bw
  function bladeFn(L, bw, hot) { return function (x, y) {
      if (x >= -9 && x < -1 && Math.abs(y) <= 1.5) return (x % 3 < 1.5) ? '#4A2E1A' : '#6B4428';
      if (x >= -1 && x <= 2 && Math.abs(y) <= bw + 4) return Math.abs(y) > bw + 2 ? '#C98A1C' : '#FFD23C';
      if (x > 2 && x <= L) { var tip = x > L - bw * 2.2 ? (L - x) / (bw * 2.2) : 1, hw = bw * tip; if (Math.abs(y) > hw) return null;
        if (y < -hw + 1.2) return '#FFFFFF'; if (Math.abs(y) < 0.8) return hot ? '#FFFFFF' : '#FFF4D8'; if (y < 0) return '#FFE27A'; if (y > hw - 1.5) return '#A86A18'; return '#E8A82A'; }
      return null; }; }
  function bottleFn(sc) { sc = sc || 1; return function (x, y) { x /= sc; y /= sc; if (x >= -5 && x <= 3 && Math.abs(y) <= 3) return y < -1 ? '#9AF0A0' : '#3FBF5F'; if (x > 3 && x <= 7 && Math.abs(y) <= 1.2) return '#2E8A44'; if (x > 7 && x <= 8.5 && Math.abs(y) <= 1.5) return '#C9A87C'; return null; }; }

  function cannon(X, x, y, recoil, glowFuse, mouthFlash) {   // a deck cannon pointing right; x = carriage centre, y = deck line
    var bx = x - R(recoil || 0);
    X.fillStyle = OUT; X.fillRect(bx - 22, y - 30, 52, 17); X.fillRect(bx + 28, y - 33, 6, 23);
    X.fillStyle = '#3A3E4E'; X.fillRect(bx - 21, y - 29, 50, 15); X.fillStyle = '#5A6074'; X.fillRect(bx - 21, y - 29, 50, 4); X.fillStyle = '#24283A'; X.fillRect(bx - 21, y - 17, 50, 3);
    X.fillStyle = '#3A3E4E'; X.fillRect(bx + 29, y - 32, 4, 21); X.fillStyle = '#5A6074'; X.fillRect(bx + 29, y - 32, 4, 2);
    X.fillStyle = '#0A0A12'; X.fillRect(bx + 31, y - 27, 3, 11);
    X.fillStyle = '#C98A1C'; X.fillRect(bx - 6, y - 29, 2, 15); X.fillRect(bx + 14, y - 29, 2, 15); X.fillRect(bx - 21, y - 29, 2, 15);
    X.fillStyle = OUT; X.fillRect(bx - 24, y - 15, 40, 9); X.fillStyle = '#6B4428'; X.fillRect(bx - 23, y - 14, 38, 7); X.fillStyle = '#8A5A34'; X.fillRect(bx - 23, y - 14, 38, 2);
    [bx - 15, bx + 8].forEach(function (wx) { X.fillStyle = OUT; disc(X, wx, y - 5, 6, 1); X.fillStyle = '#4A2E1A'; disc(X, wx, y - 5, 5, 1); X.fillStyle = '#8A5A34'; disc(X, wx, y - 5, 2, 1); });
    X.fillStyle = OUT; X.fillRect(bx - 24, y - 33, 2, 5);
    if (glowFuse) { X.fillStyle = (Math.floor(glowFuse / 40) & 1) ? '#FFFFFF' : '#FFB03C'; X.fillRect(bx - 24, y - 35, 2, 2); X.fillStyle = '#FFD23C'; X.fillRect(bx - 26 + (Math.floor(glowFuse / 30) % 3), y - 37, 1, 1); }
    if (mouthFlash) { var m = mouthFlash; X.fillStyle = '#FF8A2C'; disc(X, bx + 44, y - 22, 16 * m, 1); X.fillStyle = '#FFB03C'; disc(X, bx + 42, y - 22, 11 * m, 1); X.fillStyle = '#FFF4D8'; disc(X, bx + 40, y - 22, 6 * m, 1); }
  }

  /* ------------------------------------------------------------ the deck dress (bg layer): low sun, far island, lanterns */
  function dress(c, X, g, t, ox, oy, pal) {
    X.save(); X.translate(ox, oy);
    var sunC = pal === 'k2gold' ? '#FFF4D8' : pal === 'k2deep' ? '#9FE8FF' : '#FFB878', i, x;
    if (pal !== 'ink') { X.fillStyle = sunC; for (var dy = -12; dy <= 0; dy++) { var w = Math.floor(Math.sqrt(144 - dy * dy)); X.fillRect(56 - w, 86 + dy, 2 * w + 1, 1); } X.fillStyle = pal === 'k2deep' ? '#5FD4FF' : '#FFD8A0'; X.fillRect(44, 84, 26, 1); X.fillRect(48, 81, 18, 1); }
    X.fillStyle = pal === 'k2deep' ? '#06142A' : pal === 'k2gold' ? '#4A2A08' : '#2A1E44';
    for (x = 150; x < W + 14; x++) { var hh = R(5 + 4 * Math.sin((x - 150) * 0.05) + 2 * Math.sin(x * 0.17)); if (hh > 0) X.fillRect(x, 86 - hh, 1, hh); }
    X.restore();
  }
  function lanterns(X) { [24, 120, 236].forEach(function (x) { X.fillStyle = OUT; X.fillRect(x, 90, 1, 4); X.fillRect(x - 3, 93, 7, 8); X.fillStyle = '#FFB03C'; X.fillRect(x - 2, 94, 5, 6); X.fillStyle = '#FFF4D8'; X.fillRect(x - 1, 95, 3, 3); X.fillStyle = '#C98A1C'; X.fillRect(x - 3, 92, 7, 2); }); }

  /* ------------------------------------------------------------ the timeline: hero segments, a crowd of real enemies */
  function T(o) {
    var c = new Clip('k2', o.name), rr = RAR[o.rarity], foes = [];
    (o.crowd || [['m1_swinger', REG]]).forEach(function (q, i) { var f = new Foe(E.foeH(q[0]), q[2] !== undefined ? q[2] : SLOT[i], -300, 200); f.hp0 = q[1]; f.slotI = i; c.foes.push(f); foes.push(f); });
    var tt = { c: c, f: foes[0], foes: foes, h: E.hero, segs: [], o: o, rr: rr, painters: { bg: [], back: [], front: [], top: [], hud: [] }, more: [] };
    tt.pose = function (g0, g1, fn) { tt.segs.push({ g0: g0, g1: g1, fn: typeof fn === 'function' ? fn : (function (p) { return function () { return p; }; })(fn) }); };
    tt.home = function (g0, d, x0, y0) { tt.pose(g0, g0 + d + 1, function (g) { return window.BEATS.hop(g, g0, d, x0, HX, 12, y0); }); tt.pose(g0 + d, 1e9, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; }); };
    tt.paint = function (layer, fn) { tt.painters[layer].push(fn); };
    tt.bgAt = function (a0, a1, pal) { var b0 = c.bg; c.bg = function (g, t) { return g >= a0 && g < a1 ? pal : (b0 ? b0(g, t) : 'k2dusk'); }; };
    tt.cut = function (g, ms, sub) { c.stop(g, ms, 'cutin'); c.cutins.push({ g: g, style: 'band', text: o.name + '!', band: rr.band, band2: '#00000044', col: rr.col, textCol: rr.col, sub: sub || (rr.word + ' ' + o.slot), bust: tt.h }); };
    if (!o.noShout) c.shoutAt(o.shoutAt || 0, o.name + '!', { band: rr.band, col: rr.col, dur: o.shoutDur || 700 });
    c.hero = function (g) { var p = null; for (var i = tt.segs.length - 1; i >= 0; i--) { var s = tt.segs[i]; if (g >= s.g0 && g < s.g1) { p = s.fn(g); break; } } if (!p) p = { anim: 'idle', tick: Math.floor(g / 100) % 8, x: HX }; if (!p.h) p.h = tt.h; if (!p.trail) p.trail = o.trail || COL.cyan; return p; };
    c.bg = function () { return 'k2dusk'; };
    return tt;
  }
  function hit(tt, f, g, o) { o = o || {}; if (o.white === undefined) o.white = 0; if (o.star === undefined) o.star = 8; if (o.kb === undefined) o.kb = 3; if (o.dmg && !o.size) o.size = 2; tt.c.hit(f, g, o); }
  function kill(tt, f, g, o) { o = o || {}; var d = o.death || 'star', big = o.big;
    var h = { dmg: o.dmg, size: o.size || (big ? 3 : 2), ncol: o.ncol || COL.pale, nshade: o.nshade || COL.gold, kb: 0, stop: o.stop === undefined ? (big ? 140 : 80) : o.stop, shake: o.shake === undefined ? (big ? 6 : 3) : o.shake, dir: 'xy', star: o.star === undefined ? 12 : o.star, sparks: o.sparks || 10, sparkCols: o.sparkCols, col: o.col || COL.gold, kill: 1, launch: o.launch || [260, -420, 11], death: d, white: 0, num: o.num, numLife: o.numLife || 700, numDelay: o.numDelay, count: o.count, countFrom: o.countFrom, plate: o.plate };
    tt.c.hit(f, g, h); if (f.death.hold === undefined) f.death.hold = h.stop || 60;
    window.BEATS.deathFx(tt.c, f, g, d, { col: o.col || COL.pale }); }
  function fin(tt, dur, keys, best) { var c = tt.c, P = tt.painters; c.dur = dur; c.keys = keys.filter(function (k) { return k >= 0 && k <= dur; }).sort(function (a, b) { return a - b; }); c.best = best;
    c.paint = function (X, g, t, layer, ox, oy) { if (layer === 'bg') dress(c, X, g, t, ox, oy, c.bg(g, t)); if (layer === 'back' && !tt.o.noLanterns) lanterns(X); (P[layer] || []).forEach(function (fn) { fn(X, g, t, ox, oy); }); };
    if (tt.more.length) c.more = tt.more;
    return c; }
  /* a figure the kit draws by hand (enemies turned round, crew, a foe carried by a prop); hide the engine's copy with hideFoe */
  function hideFoe(f, g0, g1) { var v0 = f.visible; f.visible = function (g) { if (g >= g0 && g < g1) return false; return v0.call(this, g); }; }
  function shiftFoe(f, fn) { var p0 = f.posAt; f.posAt = function (g) { var p = p0.call(this, g), d = fn(g); if (d) { p.x += d.x || 0; p.y += d.y || 0; if (d.rot !== undefined) p.rot = d.rot; } return p; }; }

  var LIST = [];
  window.K2 = { list: LIST, RAR: RAR, OUT: OUT, SLOT: SLOT, FOD: FOD, REG: REG, ELI: ELI, T: T, hit: hit, kill: kill, fin: fin, raster: raster, hash: hash, hideFoe: hideFoe, shiftFoe: shiftFoe,
    handFn: handFn, narwhalFn: narwhalFn, anchorFn: anchorFn, bellFn: bellFn, bladeFn: bladeFn, bottleFn: bottleFn, cannon: cannon,
    reg: function (id, meta, build) { meta.id = id; LIST.push(meta); E.def('k2', id, build); } };
})();
