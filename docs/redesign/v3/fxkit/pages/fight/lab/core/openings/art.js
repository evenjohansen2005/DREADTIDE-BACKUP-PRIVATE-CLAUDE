/* THE SHIP SAILS THROUGH THEM: art (brief 029, toy-maker). Pure drawing: helpers, palettes, our ship, the sea, islands, boats, items, gull, net, chest.
   Everything is drawn in whole art pixels on a 422 x 195 world (phone: 2x = 844 x 390). Helpers copied from seatoy/toy.js (animlab). */
(function () {
  'use strict';
  var A = window.SAIL_ART = {};
  var W = A.W = 422, H = A.H = 195;
  A.HZ = 92; A.GY = 134; A.WL = 154;            // horizon, our deck (the hero's feet), our waterline (the near lane starts here)

  /* ---------------------------------------------------------------- helpers */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }
  function ei(u) { u = clamp(u, 0, 1); return u * u; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function dith(level, x, y) { if (level >= 1) return true; if (level <= 0) return false; if (level >= 0.75) return ((x + 2 * y) & 3) !== 0; if (level >= 0.5) return ((x + y) & 1) === 0; return (x & 1) === 0 && (y & 1) === 0; }
  function px(c, x, y, w, h) { c.fillRect(R(x), R(y), w || 1, h || 1); }
  function dpx(c, x, y, lv, s) { x = R(x); y = R(y); if (dith(lv, x, y)) c.fillRect(x, y, s || 1, s || 1); }
  function disc(c, x, y, r, lv) { x = R(x); y = R(y); r = R(r); for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); if (lv >= 1) c.fillRect(x - w, y + dy, 2 * w + 1, 1); else for (var dx = -w; dx <= w; dx++) if (dith(lv, x + dx, y + dy)) c.fillRect(x + dx, y + dy, 1, 1); } }
  function pline(c, x0, y0, x1, y1, w, lv) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = Math.floor((w || 1) / 2); for (var i = 0; i <= n; i++) { var x = R(lerp(x0, x1, i / n)) - o, y = R(lerp(y0, y1, i / n)) - o; if (lv === undefined || dith(lv, x, y)) c.fillRect(x, y, w || 1, w || 1); } }
  function ring(c, x, y, r, th, sq, lv) { var n = Math.max(12, Math.ceil(r * 7)); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dpx(c, x + Math.cos(a) * r, y + Math.sin(a) * r * (sq || 1), lv === undefined ? 1 : lv, th); } }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  A.rng = rng; A.clamp = clamp; A.eo = eo; A.ei = ei; A.lerp = lerp; A.R = R; A.dith = dith; A.px = px; A.dpx = dpx; A.disc = disc; A.pline = pline; A.ring = ring; A.cv = cv;

  var COL = A.COL = { ink: '#140C1C', cyan: '#5FD4FF', cyanL: '#C8F4FF', cyanD: '#2A6FB0', gold: '#FFD23C', goldD: '#C98A1C', goldL: '#FFF0A0', orange: '#FF8A2C', red: '#E8402C', redD: '#7A1622', fire: '#FFB03C', smoke: '#5A5068', smokeL: '#857A92', dust: '#C9A87C', dustD: '#8C6B4A', wood: '#6B4428', woodD: '#4A2E1A', woodL: '#8A5A34', woodLL: '#A8743F', pale: '#FFF4D8', violet: '#B06CFF', violetL: '#E0C8FF', violetD: '#5A2E9A', paper: '#EFE6CF', foam: '#E8F6FF', teal: '#2FB5A8', tealD: '#1C6E6A' };
  /* the rarity ladder: the SAME colours as the approved fishing page (sea/out/sea.js TIER) */
  A.RAR = [
    { n: 'COMMON', c: '#C3CBD8', d: '#6F7890', l: '#F2F5FA' },
    { n: 'UNCOMMON', c: '#50D76E', d: '#1F7A3A', l: '#C8FFD2' },
    { n: 'RARE', c: '#3C96FF', d: '#1A4CA8', l: '#BFE0FF' },
    { n: 'EPIC', c: '#AF5AFF', d: '#5A2398', l: '#E6CCFF' },
    { n: 'LEGENDARY', c: '#FFB428', d: '#A8600A', l: '#FFF0B0' },
    { n: 'MYTHICAL', c: '#FF3C6E', d: '#8A1034', l: '#FFC8D6' }
  ];
  A.SEAS = [
    { sky: ['#152048', '#1F2E62', '#2C4280', '#3E5A98', '#5A78A8'], sun: '#FFE9B0', isl: '#101838', isl2: '#1C2A58', sea: '#1A4E86', seaM: '#164376', seaD: '#0F3260', seaL: '#4E9ACB', foam: '#DDF2FF', cloud: '#4A64A0', cloudL: '#6C88BC' },
    { sky: ['#1A0C28', '#2E1640', '#4A2050', '#6E2F58', '#94445E'], sun: '#FF8A5C', isl: '#12081C', isl2: '#24102E', sea: '#1E4A54', seaM: '#173E48', seaD: '#102E36', seaL: '#4C9A8A', foam: '#E0FFF0', cloud: '#5A2A58', cloudL: '#7E3E6A' },
    { sky: ['#0A2028', '#15394A', '#1F5664', '#2C7682', '#4A9696'], sun: '#E8FFD8', isl: '#08181E', isl2: '#10303A', sea: '#165A62', seaM: '#114C54', seaD: '#0C3A40', seaL: '#4FB0A8', foam: '#E8FFF8', cloud: '#245A66', cloudL: '#3E7A84' }
  ];

  /* pixel digits 3 x 5 (+ : x) */
  var DIG = { '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', '+': '000010111010000', 'x': '000101010101000', ':': '000010000010000', '%': '101001010100101' };
  A.digits = function (c, str, x, y, s, col, shade, center) {
    var w = str.length * 4 * s - s; if (center) x -= Math.floor(w / 2);
    x = R(x); y = R(y);
    c.fillStyle = COL.ink; for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < str.length; i++) { var b = DIG[str[i]]; if (!b) continue; for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (b[r * 3 + q] === '1') {
        var X0 = x + i * 4 * s + q * s, Y0 = y + r * s;
        if (pass === 0) { var ow = s >= 3 ? 2 : 1; c.fillRect(X0 - ow, Y0 - ow, s + 2 * ow, s + 2 * ow); }
        else { c.fillStyle = r >= 3 && shade ? shade : col; c.fillRect(X0, Y0, s, s); } } }
    }
    return w;
  };
  A.map = function (c, map, x, y, sc, pal) { for (var r = 0; r < map.length; r++) for (var q = 0; q < map[r].length; q++) { var ch = map[r][q]; if (ch === '.' || !pal[ch]) continue; c.fillStyle = pal[ch]; c.fillRect(R(x) + q * sc, R(y) + r * sc, sc, sc); } };

  /* ---------------------------------------------------------------- sky + far islands (one canvas per sea) */
  var SKYC = {};
  A.sky = function (si) {
    if (SKYC[si]) return SKYC[si];
    var p = A.SEAS[si % 3], k = cv(W, A.HZ + 2), s = k[1], r = rng(si * 31 + 5), i, HZ = A.HZ;
    var bands = [[0, 20], [20, 20], [40, 18], [58, 18], [76, HZ - 74]];
    bands.forEach(function (b, n) { s.fillStyle = p.sky[n]; s.fillRect(0, b[0], W, b[1] + 2); if (n > 0) { for (var x = 0; x < W; x++) if ((x & 1) === 0) s.fillRect(x, b[0] - 1, 1, 1); for (x = 1; x < W; x += 4) s.fillRect(x, b[0] - 2, 1, 1); } });
    s.fillStyle = '#E8D8A8'; for (i = 0; i < 34; i++) s.fillRect(Math.floor(r() * W), Math.floor(r() * 40), 1, 1);
    s.fillStyle = p.sun; disc(s, 120, 66, 11, 1); s.fillStyle = p.sky[4]; for (i = 0; i < 5; i++) s.fillRect(104, 62 + i * 3, 34, 1);
    SKYC[si] = k[0]; return k[0];
  };
  var FARC = {};
  A.farIslands = function (si, which) {   // a 640-wide loop of low islands; which 0 = far, 1 = nearer
    var key = si + ':' + which; if (FARC[key]) return FARC[key];
    var p = A.SEAS[si % 3], k = cv(640, 30), g = k[1], rr = rng(si * 7 + which + 1), n = which ? 4 : 7, hMax = which ? 16 : 9;
    g.fillStyle = which ? p.isl : p.isl2;
    for (var j = 0; j < n; j++) { var cx = rr() * 640, w = 18 + rr() * 46, h = 3 + rr() * hMax; for (var dx = -w; dx <= w; dx++) { var u = dx / w, hh = R(h * Math.max(0, 1 - Math.pow(Math.abs(u), 1.6)) + (rr() < 0.15 ? 1 : 0)); for (var rep = -640; rep <= 640; rep += 640) g.fillRect(R(cx + dx + rep), 30 - hh, 1, hh); } }
    FARC[key] = k[0]; return k[0];
  };
  /* clouds: flat pixel puffs */
  A.clouds = function (c, si, scroll) {
    var p = A.SEAS[si % 3], r = rng(17 + si);
    for (var i = 0; i < 6; i++) { var w = 30 + r() * 40, y = 12 + r() * 46, base = r() * 700, x = ((base - scroll * (0.05 + y / 900)) % 700 + 700) % 700 - 120;
      c.fillStyle = p.cloud; c.fillRect(R(x), R(y), R(w), 4); c.fillRect(R(x + w * 0.2), R(y - 3), R(w * 0.45), 3); c.fillRect(R(x + w * 0.5), R(y - 5), R(w * 0.3), 5);
      c.fillStyle = p.cloudL; c.fillRect(R(x + w * 0.2), R(y - 3), R(w * 0.45), 1); c.fillRect(R(x + w * 0.5), R(y - 5), R(w * 0.3), 1); }
  };

  /* ---------------------------------------------------------------- islands that pass by (mid distance) and the boss island that grows */
  var MIDC = {};
  A.midIsland = function (si, kind) {
    var key = si + ':' + kind; if (MIDC[key]) return MIDC[key];
    var p = A.SEAS[si % 3], k = cv(120, 50), g = k[1], r = rng(kind * 13 + 3), w = kind ? 46 : 34, h = kind ? 20 : 14, cx = 60;
    for (var dx = -w; dx <= w; dx++) { var u = dx / w, hh = R(h * Math.max(0, 1 - Math.pow(Math.abs(u), 2.2))); g.fillStyle = '#2C3A2A'; g.fillRect(cx + dx, 46 - hh, 1, hh); g.fillStyle = '#4C6A34'; if (hh > 2) g.fillRect(cx + dx, 46 - hh, 1, 2); }
    g.fillStyle = '#D9C48A'; g.fillRect(cx - w, 44, 2 * w, 2);                                      // sand
    for (var t = 0; t < (kind ? 3 : 2); t++) { var tx = cx - 14 + t * 14 + R(r() * 6), th = 14 + R(r() * 8); g.fillStyle = '#5A3A22'; for (var y = 0; y < th; y++) g.fillRect(tx + R(Math.sin(y / 6) * 2), 46 - h + 6 - y, 2, 1);
      g.fillStyle = '#3E8A3A'; var top = 46 - h + 6 - th; [[-7, 2], [-5, 0], [0, -2], [5, 0], [7, 2], [-3, 3], [3, 3]].forEach(function (d) { g.fillRect(tx + d[0] - 2, top + d[1], 5, 2); }); g.fillStyle = '#6CC05A'; g.fillRect(tx - 4, top - 1, 9, 1); }
    MIDC[key] = k[0]; return k[0];
  };
  var BIC = {};
  A.bossIsland = function (h) {   // the sea boss's fortress island, drawn at an integer height h (a sprite sheet of growth steps in Roblox)
    h = Math.max(4, R(h)); if (BIC[h]) return BIC[h];
    var w = R(h * 2.4), k = cv(w + 8, h + 30), g = k[1], cx = R((w + 8) / 2), base = h + 28, i;
    var rock = '#1E1828', rockL = '#3A2E44', stone = '#5A5468', stoneL = '#8A8498';
    for (var dx = -R(w / 2); dx <= R(w / 2); dx++) { var u = Math.abs(dx) / (w / 2), hh = R(h * 0.62 * Math.max(0, 1 - Math.pow(u, 1.5)) + (u < 0.3 ? h * 0.08 : 0)); g.fillStyle = rock; g.fillRect(cx + dx, base - hh, 1, hh); g.fillStyle = rockL; if (hh > 1) g.fillRect(cx + dx, base - hh, 1, 1); }
    // the fort: a keep and two towers, sized by h
    var kw = Math.max(2, R(h * 0.34)), kh = Math.max(2, R(h * 0.42)), ky = base - R(h * 0.62) - kh + 2;
    g.fillStyle = stone; g.fillRect(cx - R(kw / 2), ky, kw, kh); g.fillStyle = stoneL; g.fillRect(cx - R(kw / 2), ky, kw, 1);
    [-1, 1].forEach(function (sd) { var tw = Math.max(1, R(h * 0.14)), th = Math.max(2, R(h * 0.58)), tx = cx + sd * R(h * 0.34) - R(tw / 2), ty = base - R(h * 0.42) - th + 2; g.fillStyle = stone; g.fillRect(tx, ty, tw, th); g.fillStyle = stoneL; g.fillRect(tx, ty, tw, 1); if (h > 14) { g.fillStyle = rock; for (i = 0; i < tw; i += 2) g.fillRect(tx + i, ty - 1, 1, 1); } });
    if (h > 10) { g.fillStyle = '#FFD23C'; for (i = 0; i < 3; i++) g.fillRect(cx - R(kw / 2) + 1 + i * Math.max(2, R(kw / 3)), ky + R(kh / 3), Math.max(1, R(h / 30)), Math.max(1, R(h / 24))); }   // lit windows
    var fx = cx, fy = ky - Math.max(3, R(h * 0.3)); g.fillStyle = COL.ink; g.fillRect(fx, fy, 1, ky - fy); g.fillStyle = COL.red; g.fillRect(fx + 1, fy, Math.max(2, R(h * 0.16)), Math.max(1, R(h * 0.09)));   // the red flag (boss = red)
    if (h > 24) { g.fillStyle = '#D9C48A'; g.fillRect(cx - R(w * 0.32), base - 2, R(w * 0.64), 2); g.fillStyle = '#4A3424'; for (i = 0; i < 4; i++) g.fillRect(cx + R(w * 0.12) + i * 4, base - 5, 1, 5); g.fillRect(cx + R(w * 0.12), base - 5, 14, 1); }   // beach and a pier
    BIC[h] = { c: k[0], cx: cx, base: base, top: fy }; return BIC[h];
  };

  /* ---------------------------------------------------------------- the ship (parametric: s = 1 ours, 0.5 an ally far off), pre-rendered per (s, sail colour) */
  var SHIPC = {};
  A.ship = function (s, sail, flag, noSail) {
    var key = s + sail + flag + (noSail ? 'N' : ''); if (SHIPC[key]) return SHIPC[key];
    // local frame: bow tip at x = 260*s, deck at y = 150*s, waterline at y = 170*s (canvas 300*s x 200*s)
    var CW = R(300 * s), CH = R(200 * s), k = cv(CW, CH), g = k[1], i, y, x;
    var deck = R(150 * s), wl = R(170 * s), bow = R(260 * s), stern = 0;
    function S(v) { return R(v * s); }
    // brief 035: a SMALL sail (about 6 % of the screen, the rule is at most 1/6): short mast, a 64 px sail low on the mast
    var mx = S(118), mtop = S(46), yy = S(66), sb = S(118), sxl = S(86), sxr = S(150), box = null;
    if (!noSail) {
      g.fillStyle = COL.woodD; g.fillRect(mx - Math.max(1, S(2)), mtop, Math.max(2, S(4)), deck - mtop);
      g.fillStyle = COL.woodL; g.fillRect(mx - Math.max(1, S(2)), mtop, 1, deck - mtop);
      g.fillStyle = COL.woodD; g.fillRect(sxl - S(4), yy, sxr - sxl + S(8), Math.max(1, S(3)));
      for (y = yy + Math.max(1, S(3)); y < sb; y++) { var u = (y - yy) / (sb - yy), bul = Math.sin(Math.PI * u) * S(6), xl = sxl + R(bul * 0.4), xr = sxr + R(bul);
        g.fillStyle = '#E6DABC'; g.fillRect(xl, y, xr - xl, 1); g.fillStyle = '#C9B98E'; g.fillRect(xl, y, Math.max(1, S(5)), 1); g.fillRect(xr - Math.max(1, S(4)), y, Math.max(1, S(4)), 1);
        if (u > 0.36 && u < 0.62) { g.fillStyle = sail; g.fillRect(xl + Math.max(1, S(5)), y, xr - xl - Math.max(1, S(9)), 1); } }
      if (s >= 1) { var ex = S(119), ey = S(91); g.fillStyle = COL.ink; disc(g, ex, ey, 6, 1); g.fillStyle = COL.gold; disc(g, ex, ey, 5, 1); g.fillStyle = COL.ink; g.fillRect(ex - 3, ey - 1, 2, 2); g.fillRect(ex + 2, ey - 1, 2, 2); g.fillRect(ex - 1, ey + 2, 3, 1);
        g.fillStyle = COL.pale; pline(g, ex - 10, ey - 7, ex + 10, ey + 7, 1); pline(g, ex + 10, ey - 7, ex - 10, ey + 7, 1); }
      g.fillStyle = flag; g.fillRect(mx + 1, mtop, Math.max(3, S(12)), Math.max(2, S(6))); g.fillStyle = COL.ink; g.fillRect(mx + 1, mtop + Math.max(2, S(6)), Math.max(3, S(12)), 1);
      box = { x: sxl - S(4), y: mtop, w: sxr + S(7) - (sxl - S(4)), h: sb - mtop };   // mast top to sail foot, yard end to bulge
    }
    // rigging
    if (!noSail) { g.fillStyle = '#3A2414'; pline(g, mx, mtop + S(4), bow - S(8), deck - S(14), 1); pline(g, mx, mtop + S(4), S(10), deck - S(4), 1); pline(g, mx, mtop + S(30), bow - S(26), deck - S(6), 1); }
    // bowsprit
    g.fillStyle = COL.woodD; pline(g, bow - S(14), deck - S(4), bow + S(18), deck - S(22), Math.max(1, S(3)));
    // rail (behind the hero's legs)
    g.fillStyle = COL.woodD; g.fillRect(stern, deck - S(9), bow - S(10) - stern, Math.max(1, S(2))); for (x = stern + S(4); x < bow - S(10); x += Math.max(3, S(9))) g.fillRect(x, deck - S(9), 1, S(9));
    // hull: from deck down past the waterline; the bow curves back toward the keel
    for (y = deck; y < CH; y++) { var v = (y - deck) / (wl + S(14) - deck), xr2 = bow - R(Math.pow(clamp(v, 0, 1), 1.6) * S(30)), xl2 = stern;
      var band = (y - deck) % Math.max(2, S(5)) === 0;
      g.fillStyle = y < deck + Math.max(1, S(2)) ? COL.woodLL : band ? COL.woodD : (y < deck + S(9) ? COL.woodL : COL.wood); g.fillRect(xl2, y, xr2 - xl2, 1);
      g.fillStyle = COL.ink; g.fillRect(xr2, y, 1, 1); }
    g.fillStyle = COL.gold; g.fillRect(stern, deck + S(6), bow - S(4) - stern, Math.max(1, S(2)));     // gold trim
    g.fillStyle = COL.goldD; g.fillRect(stern, deck + S(6) + Math.max(1, S(2)), bow - S(6) - stern, 1);
    if (s >= 1) for (x = 14; x < 200; x += 26) { g.fillStyle = COL.goldD; g.fillRect(x - 1, deck + 11, 9, 8); g.fillStyle = COL.ink; g.fillRect(x, deck + 12, 7, 6); g.fillStyle = '#2A1A10'; g.fillRect(x + 1, deck + 13, 5, 1); }   // gunports
    // figurehead: a gold serpent at the bow
    g.fillStyle = COL.ink; disc(g, bow + S(2), deck + S(2), Math.max(1, S(5)), 1); g.fillStyle = COL.gold; disc(g, bow + S(2), deck + S(2), Math.max(1, S(4)), 1); g.fillStyle = COL.ink; g.fillRect(bow + S(3), deck, 1, 1);
    SHIPC[key] = { c: k[0], deck: deck, wl: wl, bow: bow, yardY: yy, yardX: sxr, mastX: mx, sailBox: box };
    return SHIPC[key];
  };

  /* ---------------------------------------------------------------- the sea: far bands, scrolling waves, the near lane in front of our hull */
  /* ---------------------------------------------------------------- brief 035: THE DECK (everyone stands on wood; boarders leap from an enemy ship alongside) */
  A.RAILB = 112; A.DECK0 = 124; A.RY = 106;            // our back rail top, the deck floor's far edge, the enemy ship's rail (where boarders crouch)
  A.SAILBOX = { x: 66, y: 14, w: 72, h: 74 };          // mast top to sail foot: 72 x 74 = 5328 art px = 6.5 % of the 422 x 195 screen (the rule: at most 1/6)
  A.deckBack = function (c, sailU, showSail) {   // our back rail, the mast and a SMALL sail (sailU 0..1 = furled .. full)
    var RB = A.RAILB, D0 = A.DECK0, x, y;
    if (showSail) {
      var mx = 100, mtop = 14, yy = 40, sb = 86, xl0 = 70, xr0 = 130;
      c.fillStyle = COL.woodD; c.fillRect(mx - 2, mtop, 4, D0 - mtop); c.fillStyle = COL.woodL; c.fillRect(mx - 2, mtop, 1, D0 - mtop);
      c.fillStyle = COL.teal; c.fillRect(mx + 2, mtop, 12, 6); c.fillStyle = COL.ink; c.fillRect(mx + 2, mtop + 6, 12, 1);
      c.fillStyle = '#3A2414'; pline(c, mx, mtop + 4, 6, RB, 1); pline(c, mx, mtop + 4, 196, RB, 1);
      var bot = R(yy + 3 + (sb - yy - 3) * clamp(sailU, 0, 1));
      for (y = yy + 3; y < bot; y++) { var u = (y - yy) / (sb - yy), bul = Math.sin(Math.PI * u) * 5, xl = xl0 + R(bul * 0.4), xr = xr0 + R(bul);
        c.fillStyle = '#E6DABC'; c.fillRect(xl, y, xr - xl, 1); c.fillStyle = '#C9B98E'; c.fillRect(xl, y, 4, 1); c.fillRect(xr - 3, y, 3, 1);
        if (u > 0.38 && u < 0.62) { c.fillStyle = COL.teal; c.fillRect(xl + 4, y, xr - xl - 7, 1); } }
      if (sailU >= 1) { var ex = 101, ey = 64; c.fillStyle = COL.ink; disc(c, ex, ey, 5, 1); c.fillStyle = COL.gold; disc(c, ex, ey, 4, 1); c.fillStyle = COL.ink; c.fillRect(ex - 2, ey - 1, 2, 2); c.fillRect(ex + 1, ey - 1, 2, 2); }
      c.fillStyle = '#C9B98E'; c.fillRect(xl0 - 2, yy - 2, xr0 - xl0 + 6, 4); c.fillStyle = COL.ink; c.fillRect(xl0 - 2, yy + 2, xr0 - xl0 + 6, 1);   // the furled roll on the yard
      c.fillStyle = COL.woodD; c.fillRect(xl0 - 4, yy, xr0 - xl0 + 10, 2);
    }
    // the back rail: a bar and posts, the sea shows between them
    c.fillStyle = COL.woodD; c.fillRect(0, RB, W, 3); c.fillStyle = COL.woodLL; c.fillRect(0, RB, W, 1);
    for (x = 3; x < W; x += 15) { c.fillStyle = COL.woodD; c.fillRect(x, RB + 3, 3, D0 - RB - 3); c.fillStyle = COL.woodL; c.fillRect(x, RB + 3, 1, D0 - RB - 3); }
    c.fillStyle = COL.woodD; c.fillRect(0, D0 - 4, W, 4);
  };
  A.deckFloor = function (c) {   // planks from the far edge (y 124) to the bottom, wider toward the viewer
    var D0 = A.DECK0, y = D0, row = 0, x;
    while (y < H) { var hgt = 5 + Math.floor(row / 2); c.fillStyle = row & 1 ? COL.wood : '#7A4E2E'; c.fillRect(0, y, W, hgt); c.fillStyle = COL.woodD; c.fillRect(0, y + hgt - 1, W, 1); c.fillStyle = row & 1 ? COL.woodL : COL.woodLL; c.fillRect(0, y, W, 1);
      for (x = (row * 37) % 70; x < W; x += 70) { c.fillStyle = COL.woodD; c.fillRect(x, y, 1, hgt); c.fillStyle = '#3A2414'; c.fillRect(x + 3, y + 2, 1, 1); }
      y += hgt; row++; }
  };
  A.deckFront = function (c) {   // the near rail at the bottom edge
    var y = H - 9, x; c.fillStyle = COL.ink; c.fillRect(0, y - 1, W, 1); c.fillStyle = COL.woodD; c.fillRect(0, y, W, 9); c.fillStyle = COL.woodL; c.fillRect(0, y, W, 2); c.fillStyle = COL.woodLL; c.fillRect(0, y, W, 1);
    for (x = 10; x < W; x += 46) { c.fillStyle = COL.ink; c.fillRect(x, y - 1, 5, 10); c.fillStyle = COL.wood; c.fillRect(x + 1, y, 3, 9); }
  };
  A.enemyShip = function (c, x0) {   // the enemy ship alongside, behind our rail: its rail at A.RY, a dark furled sail, a red flag (red = danger)
    var RY = A.RY, y, x, hb = A.DECK0;
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, RY - 1, W - x0 + 60, hb - RY + 1);
    for (y = RY; y < hb; y++) { var band = (y - RY) % 5 === 4; c.fillStyle = y < RY + 2 ? '#22100E' : band ? '#2A1210' : (y & 1 ? '#4A2018' : '#52241C'); c.fillRect(x0, y, W - x0 + 60, 1); }
    c.fillStyle = '#8A2A1E'; c.fillRect(x0, RY + 5, W - x0 + 60, 1);
    for (x = x0 + 8; x < W + 40; x += 22) { c.fillStyle = '#22100E'; c.fillRect(x, RY + 8, 6, 5); c.fillStyle = '#100606'; c.fillRect(x + 1, RY + 9, 4, 3); }
    c.fillStyle = COL.ink; c.fillRect(x0 - 3, RY - 2, 5, hb - RY + 2); c.fillStyle = '#6A3428'; c.fillRect(x0 - 2, RY - 1, 3, hb - RY);
    var mx = x0 + 62; c.fillStyle = '#2A1410'; c.fillRect(mx - 2, 10, 4, RY - 10); c.fillStyle = '#4A2A20'; c.fillRect(mx - 2, 10, 1, RY - 10);
    c.fillStyle = '#2A2430'; c.fillRect(mx - 30, 30, 62, 5); c.fillStyle = '#18141C'; c.fillRect(mx - 30, 35, 62, 1); c.fillStyle = '#2A1410'; c.fillRect(mx - 32, 29, 66, 2);
    c.fillStyle = COL.red; c.fillRect(mx + 2, 10, 13, 7); c.fillStyle = COL.ink; c.fillRect(mx + 7, 12, 3, 2); c.fillRect(mx + 2, 17, 13, 1);
    c.fillStyle = '#1A0C0A'; pline(c, mx, 14, x0 + 6, RY - 1, 1); pline(c, mx, 14, Math.min(W + 20, mx + 90), RY - 1, 1);
  };
  A.barrel = function (c, cx, by, glow, a) {   // an open barrel on the deck; glow = the light inside (a colour) or null
    var x0 = cx - 10, y0 = by - 22, y;
    c.fillStyle = COL.ink; c.fillRect(x0 - 1, y0 - 1, 22, 24);
    for (y = 0; y < 22; y++) { var bul = Math.round(Math.sin(Math.PI * y / 21) * 2); c.fillStyle = y % 7 === 3 ? COL.goldD : (y & 1 ? COL.wood : COL.woodL); c.fillRect(x0 - bul, y0 + y, 20 + 2 * bul, 1); c.fillStyle = COL.woodD; c.fillRect(x0 - bul, y0 + y, 2, 1); c.fillRect(x0 + 18 + bul, y0 + y, 2, 1); }
    c.fillStyle = '#2A1410'; c.fillRect(x0 + 1, y0, 18, 3);
    if (glow) { c.fillStyle = glow; c.fillRect(x0 + 2, y0, 16, 2); var r = rng(Math.floor(a / 90)); for (var i = 0; i < 6; i++) c.fillRect(R(x0 + 2 + r() * 16), R(y0 - 2 - r() * 14), 1, 2); }
  };
  A.seaBack = function (c, si, scroll, g) {
    var p = A.SEAS[si % 3], HZ = A.HZ, i, r = rng(9);
    c.fillStyle = p.sea; c.fillRect(0, HZ, W, A.WL - HZ);
    c.fillStyle = p.seaM; c.fillRect(0, HZ + 26, W, A.WL - HZ - 26);
    for (i = 0; i < 46; i++) { var y = HZ + 1 + Math.floor(r() * (A.WL - HZ - 2)), depth = (y - HZ) / (A.WL - HZ), sp = 0.15 + depth * 0.9, len = 3 + R(depth * 10) + (i % 3) * 2, x = ((r() * 900 - scroll * sp - g * 0.004) % 470 + 470) % 470 - 30;
      c.fillStyle = (i % 3) ? p.seaL : p.sky[4]; c.fillRect(R(x), y, len, 1); }
  };
  A.seaFront = function (c, si, scroll, g) {   // the near lane, drawn over our hull below the waterline
    var p = A.SEAS[si % 3], WL = A.WL, i, r = rng(19);
    c.fillStyle = p.seaD; c.fillRect(0, WL, W, H - WL);
    c.fillStyle = p.seaM; c.fillRect(0, WL, W, 3);
    for (i = 0; i < 40; i++) { var y = WL + 2 + Math.floor(r() * (H - WL - 3)), depth = (y - WL) / (H - WL), sp = 1 + depth * 0.9, len = 6 + R(depth * 14) + (i % 4) * 2, x = ((r() * 900 - scroll * sp) % 480 + 480) % 480 - 40;
      c.fillStyle = (i % 4) ? p.seaL : p.foam; c.fillRect(R(x), y, len, 1); if (i % 5 === 0) c.fillRect(R(x) + 2, y - 1, len - 4, 1); }
  };
  A.wake = function (c, si, bowX, scroll, g) {   // white water peeling off the bow and the wake trailing left: the ship is MOVING
    var p = A.SEAS[si % 3], WL = A.WL, i, r = rng(5);
    for (i = 0; i < 26; i++) { var ph = ((g / 600 + r()) % 1), x = bowX - 8 - ph * 180 - r() * 20, y = WL + 1 + R(ph * 6 + r() * 3); c.fillStyle = ph < 0.4 ? p.foam : p.seaL; if (dith(ph < 0.6 ? 1 : 0.5, R(x), y)) c.fillRect(R(x), y, 3 + R((1 - ph) * 6), 1); }
    for (i = 0; i < 9; i++) { var q = ((g / 260 + i / 9) % 1), sx = bowX - 4 + q * 10, sy = WL - 2 - Math.sin(q * Math.PI) * 7; c.fillStyle = p.foam; c.fillRect(R(sx), R(sy), 2, 2); }   // the bow spray
  };

  /* ---------------------------------------------------------------- enemy boat + wreck */
  A.boat = function (c, x, y, kind, broken, a) {   // x = centre, y = the boat's deck (the foe's feet); kind: 0 dinghy, 1 sloop (with a red-gold toll flag), 2 treasure
    var w = kind === 1 ? 22 : 18, i;
    function hull(dx0, dx1, rot) {
      for (var row = 0; row < 9; row++) { var inset = R(row * row / 12), xl = x + dx0 + inset, xr = x + dx1 - inset; if (xr <= xl) continue; var yy = y + row + R(rot * (xl - x) / 10);
        c.fillStyle = row === 0 ? COL.woodLL : row === 1 ? COL.woodL : row % 3 === 0 ? COL.woodD : COL.wood; c.fillRect(xl, yy, xr - xl, 1); c.fillStyle = COL.ink; c.fillRect(xl - 1, yy, 1, 1); c.fillRect(xr, yy, 1, 1); }
    }
    if (!broken) {
      hull(-w, w, 0); c.fillStyle = COL.ink; c.fillRect(x - w, y - 1, 2 * w, 1);
      if (kind === 1) { c.fillStyle = COL.woodD; c.fillRect(x + w - 6, y - 30, 2, 30); c.fillStyle = COL.red; c.fillRect(x + w - 4, y - 30, 10, 6); c.fillStyle = COL.gold; c.fillRect(x + w - 4, y - 27, 10, 1); }
      if (kind === 2) { c.fillStyle = COL.gold; c.fillRect(x - w, y + 2, 2 * w, 1); }
      return;
    }
    // broken: two halves drifting apart and tilting down (a = 0..1)
    var sp = R(a * 10), dn = R(a * a * 10);
    c.save(); c.beginPath(); c.rect(0, 0, W, A.H); c.clip();
    hull(-w - sp, -2 - sp, 0); hull(2 + sp, w + sp, 0);
    c.restore();
    c.fillStyle = COL.woodD; for (i = 0; i < 4; i++) c.fillRect(R(x - 14 + i * 9 + Math.sin(a * 6 + i) * 4), y + 9 + dn - (i & 1) * 2, 5, 1);
  };

  /* ---------------------------------------------------------------- items (16 x 16), recoloured by rarity; golden = the gold re-skin */
  var ITEMS = A.ITEMS = {
    gem: ['................', '......kkkk......', '.....kccaak.....', '....kcwcaaak....', '...kccccaaabk...', '..kaaaaaaaabbk..', '..kkkkkkkkkkkk..', '..kbaaaaaabbbk..', '...kbaaaabbbk...', '....kbaabbbk....', '.....kbabbk.....', '......kbbk......', '.......kk.......', '................', '................', '................'],
    blade: ['..............kk', '.............kwk', '............kwck', '...........kwck.', '..........kwck..', '.........kwck...', '........kwck....', '.......kwcak....', '..kk..kwcak.....', '..kgkkwcak......', '...kgwcak.......', '...kgaak........', '..kdkgk.........', '.knnkkgk........', 'knnk..kk........', 'kkk.............'],
    relic: ['................', '.....kkkkkk.....', '...kkggggggkk...', '..kgdkkkkkkdgk..', '..kgkaaaaaakgk..', '.kgkacccaaaakgk.', '.kgkaacwkaaakgk.', '.kgkaaakkcaakgk.', '.kgkaaaakccakgk.', '.kgkbaaaaaabkgk.', '..kgkbbbbbbkgk..', '..kgdkkkkkkdgk..', '...kkggggggkk...', '.....kkkkkk.....', '................', '................'],
    crown: ['................', '..k....kk....k..', '.kak..kwak..kak.', '.kaak.kaak.kaak.', '.kgaakggggkaagk.', '.kggggggggggggk.', '.kgkcakgkcakggk.', '.kgkaakgkaakggk.', '.kggkkggggkkggk.', '.kddddddddddddk.', '.kkkkkkkkkkkkkk.', '................', '................', '................', '................', '................'],
    storm: ['......kk........', '.....knnk.......', '......knk.......', '....kkkkkkkk....', '...kbaaaaaaabk..', '..kaacaaaaaaabk.', '..kacwcaagaaabk.', '.kaaccaagaaaaabk', '.kaaaaagggaaaabk', '.kaaaaaagaaaaabk', '.kbaaaagaaaaabbk', '..kbaaaaaaaabbk.', '..kbbaaaaaabbk..', '...kkbbbbbbkk...', '.....kkkkkk.....', '................']
  };
  A.itemPal = function (rar, golden) {
    var r = A.RAR[rar];
    if (golden) return { k: COL.ink, a: COL.gold, b: COL.goldD, c: COL.goldL, w: '#FFFFFF', g: COL.goldL, d: COL.gold, n: COL.goldD };
    return { k: COL.ink, a: r.c, b: r.d, c: r.l, w: '#FFFFFF', g: COL.gold, d: COL.goldD, n: COL.wood };
  };
  A.item = function (c, id, cx, cy, sc, rar, golden) { var m = ITEMS[id]; A.map(c, m, cx - 8 * sc, cy - 8 * sc, sc, A.itemPal(rar, golden)); };

  /* a sealed clam (the drop before it is opened): glowing seam in the rarity colour */
  var CLAM = ['....kkkkkkkk....', '..kkNnnnnnnNkk..', '.kNnnwnnnnnnnNk.', 'kNnnnnnnwnnnnnNk', 'kaaaaaaaaaaaaaak', 'kNnnnnnnnnnnnnNk', '.kNNnnnnnnnnNNk.', '..kkNNNNNNNNkk..', '....kkkkkkkk....'];
  A.clam = function (c, cx, cy, rar, open, sc) { sc = sc || 1; var r = A.RAR[rar]; A.map(c, CLAM, cx - 8 * sc, cy - 4 * sc - (open ? 3 * sc : 0), sc, { k: COL.ink, N: '#5A6A78', n: '#8A9AA8', w: '#DDE6EE', a: r.c }); };

  /* the chest (roll, raid) 22 x 16 */
  var CHEST = ['..kkkkkkkkkkkkkkkkkk..', '.kNnnnnnnnnnnnnnnnnnNk.', 'kNnwnnnnnnnnnnnnnnnnnNk', 'kggggggggggggggggggggk', 'kNnnnnnnnkkkknnnnnnnNk', 'kkkkkkkkkkggkkkkkkkkkk', 'kNnnnnnnnnkknnnnnnnnNk', 'kNnnnnnnnnnnnnnnnnnnNk', 'kggggggggggggggggggggk', 'kNnnnnnnnnnnnnnnnnnnNk', 'kNnnnnnnnnnnnnnnnnnnNk', 'kNNNNNNNNNNNNNNNNNNNNk', 'kkkkkkkkkkkkkkkkkkkkkk'];
  A.chest = function (c, cx, by, sc, lid, gold) { sc = sc || 1; var pal = { k: COL.ink, N: COL.woodD, n: gold ? COL.goldD : COL.wood, w: COL.woodLL, g: COL.gold };
    A.map(c, CHEST.slice(5), cx - 11 * sc, by - 8 * sc, sc, pal);
    A.map(c, CHEST.slice(0, 5), cx - 11 * sc, by - 13 * sc - R(lid || 0), sc, pal); };

  /* gull (flies left or right), 3x3 blocks like the seatoy gull */
  A.gull = function (c, x, y, up, dir) {
    x = R(x); y = R(y); var B = up ? ['W.......W', 'WW.....WW', '.WWWWWWW.', '..WWWWW..'] : ['.........', '.WWWWWWW.', 'WWWWWWWWW', 'W.......W'], r, q;
    c.fillStyle = COL.ink; for (r = 0; r < 4; r++) for (q = 0; q < 9; q++) if (B[r][q] === 'W') c.fillRect(x - 14 + q * 3 - 1, y - 6 + r * 3 - 1, 5, 5);
    for (r = 0; r < 4; r++) for (q = 0; q < 9; q++) if (B[r][q] === 'W') { c.fillStyle = r === 0 ? '#D8E0EA' : '#FFFFFF'; c.fillRect(x - 14 + q * 3, y - 6 + r * 3, 3, 3); }
    c.fillStyle = COL.ink; if (dir > 0) { c.fillRect(x + 13, y - 2, 6, 4); c.fillStyle = COL.orange; c.fillRect(x + 13, y - 1, 5, 2); } else { c.fillRect(x - 20, y - 2, 6, 4); c.fillStyle = COL.orange; c.fillRect(x - 19, y - 1, 5, 2); }
  };
  /* the net: a rope from (x0, y0) and a bag at (x, y) */
  A.net = function (c, x0, y0, x, y, full) {
    c.fillStyle = COL.ink; pline(c, x0 + 1, y0, x + 1, y - 10, 1); c.fillStyle = '#E8D8A8'; pline(c, x0, y0, x, y - 10, 1);
    c.fillStyle = COL.ink; disc(c, x, y, 10, 1); c.fillStyle = '#8A7A5A'; disc(c, x, y, 9, 1);
    c.fillStyle = '#E8D8A8'; for (var i = -8; i <= 8; i += 4) { c.fillRect(R(x + i), R(y - 8), 1, 17); c.fillRect(R(x - 8), R(y + i), 17, 1); }
    c.fillStyle = COL.ink; c.fillRect(R(x - 4), R(y - 11), 9, 3); c.fillStyle = COL.woodL; c.fillRect(R(x - 3), R(y - 10), 7, 1);
  };

  /* skill icons (12 x 12, drawn at 2x) */
  A.ICONS = {
    fruit: ['.....gg.....', '....gGg.....', '...ooGoooo..', '..oyooooooo.', '.oyoodddoooo', '.oooddoddooo', '.ooodoooddoo', '.oooddddoooo', '.ooooooodooo', '..oooodddoo.', '...oooooooo.', '....ooooo...'],
    storm: ['.....gg.....', '....gGg.....', '...bbGbbbb..', '..bwbbbYbbb.', '.bwbbbYYbbbb', '.bbbbYYbbbbb', '.bbbYYYYbbbb', '.bbbbbYYbbbb', '.bbbbbYbbbbb', '..bbbbYbbbb.', '...bbbbbbbb.', '....bbbbb...'],
    style: ['............', '...ss.ss....', '..sSSsSSs...', '..sSSsSSss..', '.ssssssssss.', '.sSSSSSSSss.', '.ssssssssss.', '..sssssssss.', '...ssssss...', '....cccc....', '...cccccc...', '...cc..cc...'],
    weapon: ['..........ww', '.........wlw', '........wlw.', '.......wlw..', '......wlw...', '.....wlw....', '..g.wlw.....', '...gww......', '...bgg......', '..bb..g.....', '.bb.........', 'bb..........'],
    ult: ['.....y......', '.....Y......', '....yYy.....', '....YWY.....', 'yyyYYWYYyyy.', '.yYYWWWYYy..', '..yYYWYYy...', '...yYYYy....', '..yYy.yYy...', '..yy...yy...', '.y.......y..', '............']
  };
  A.ICOL = { g: '#4CC06A', G: '#2A7A40', o: '#FF8A2C', y: '#FFE0A0', d: '#B03A10', s: '#FFD0A0', S: '#C98A5C', c: '#5FD4FF', w: '#C8F4FF', l: '#FFFFFF', b: '#3C96FF', Y: '#FFD23C', W: '#FFF4D8' };
  A.ICOL_FRUIT = { g: '#4CC06A', G: '#2A7A40', o: '#FF8A2C', y: '#FFE0A0', d: '#B03A10' };
  A.ICOL_STORM = { g: '#4CC06A', G: '#2A7A40', b: '#2A5AD0', w: '#BFE0FF', Y: '#FFF26A' };
})();
