/* M6 REWARD MOMENTS (swarm lane, brief 039): the reward kit, on top of m6base.js (deck dress + showreel, copied from m5base) and m6crew.js (mates + orb/column/sack/chest, copied from m5kit).
   - ITEMS: five mythical items drawn as SHAPES at any whole size s (s=1 about 16 art px, s=3 for the reveal): BLOOMHEART FRUIT, DAWNSPLITTER (blade), UNDERTOW TRIDENT,
     STARWARD COMPASS, TIDE WYRMLING (a living pet). Pixel-true: scanline polygons and discs, whole pixels, 1 px ink.
   - the HONEST CLIMB: steps common -> rare -> epic -> legendary -> mythical, one ring + sparks per step; the step list is data, it stops at the truth.
   - RAYS (wedges), a screen TINT (one flat colour frame), the BOOK (top-left tile, navy + gold rim: the item lands there) and the FINALE:
     the item flies to the hero's hand, he holds it up lit in its colour, and a small copy flies into the book (COMMON 13: the rolled item goes ON the hero).
   Every item: M6.reg(id, meta, build) -> clip 'm6/<id>'. */
(function () {
  'use strict';
  var E = DJ, B = window.M6B, M = window.M6K, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, FXT = E.FXT, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, px = E.px, K = E.K;
  var PK = '#FF2E63', PKL = '#FFB0C4', PKD = '#7A0A2A', PKM = '#C8124A', PKW = '#FFE4EC';
  var RORD = ['common', 'rare', 'epic', 'legendary', 'mythical'];
  var RC = { common: '#B8C4DC', rare: '#3E8BFF', epic: '#A64DFF', legendary: '#FF9A1F', mythical: PK };
  var RL = { common: '#F0F4FF', rare: '#A8D0FF', epic: '#E0B8FF', legendary: '#FFE08A', mythical: PKL };
  var RD = { common: '#5A6478', rare: '#1A3E8A', epic: '#4A1A8A', legendary: '#8A4A08', mythical: PKD };
  var RWORD = { common: 'COMMON', rare: 'RARE!', epic: 'EPIC!', legendary: 'LEGENDARY!', mythical: 'MYTHICAL!' };

  /* ------------------------------------------------------------ shapes */
  function P(pts, x, y, s, fl) { return pts.map(function (p) { return [x + (fl ? -p[0] : p[0]) * s, y + p[1] * s]; }); }
  function ellF(X, cx, cy, rx, ry, col) { for (var dy = -ry; dy <= ry; dy++) { var w = R(rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry + 0.5)))); X.fillStyle = col; X.fillRect(R(cx) - w, R(cy) + dy, 2 * w + 1, 1); } }
  function ellI(X, cx, cy, rx, ry, col, ink) { ellF(X, cx, cy, rx + 1, ry + 1, ink || COL.ink); ellF(X, cx, cy, rx, ry, col); }

  /* BLOOMHEART FRUIT: a pink fruit with dark swirls, a curled leaf; (x, y) = its centre. bite 0..3 = bites taken */
  function fruit(X, x, y, s, g, bite) { s = s || 1; x = R(x); y = R(y); var rx = R(7 * s), ry = R(6 * s);
    // leaf + stem
    B.inkPoly(X, P([[0, -6], [1, -9], [5, -11], [8, -9], [5, -7]], x, y, s), '#3FBF5F'); B.polyFill(X, P([[1, -8], [5, -10], [6, -9], [3, -8]], x, y, s), '#B8F07C');
    B.inkPoly(X, P([[-1, -6], [0, -10], [1, -10], [1, -6]], x, y, s), '#6B4428');
    ellI(X, x, y, rx, ry, PKM); ellF(X, x - R(s), y - R(s), rx - R(s), ry - R(s), PK);
    // swirls: two dark spirals
    X.fillStyle = PKD; for (var i = 0; i < 2; i++) { var cx = x + (i ? 3 : -3) * s, cy = y + (i ? 1 : -1) * s; for (var a = 0; a < 9; a += 0.25) { var r = 0.45 * a * s; if (r > 3.6 * s) break; X.fillRect(R(cx + Math.cos(a + i * 3) * r), R(cy + Math.sin(a + i * 3) * r * 0.8), Math.max(1, R(s * 0.7)), Math.max(1, R(s * 0.7))); } }
    X.fillStyle = PKL; X.fillRect(x - R(4 * s), y - R(4 * s), Math.max(1, R(2 * s)), Math.max(1, R(s))); X.fillStyle = PKW; X.fillRect(x - R(4 * s), y - R(4 * s), Math.max(1, R(s)), Math.max(1, R(s)));
    // bites: the flesh shows (cream with a pink core), never a hole in the world
    for (var b = 0; b < (bite || 0); b++) { var bx = x + rx - R(b * 2.5 * s), by = y - R(2 * s) + R(b * 2 * s), br = Math.max(2, R(2.6 * s)); X.fillStyle = COL.ink; disc(X, bx, by, br + 1, 1); X.fillStyle = '#FFF4D8'; disc(X, bx, by, br, 1); X.fillStyle = PKL; disc(X, bx - 1, by, Math.max(1, br - 2), 1); }
  }
  /* DAWNSPLITTER: a broad curved blade, pink edge, gold guard; (x, y) = the grip; it points up (dir 1) or down (-1) */
  function blade(X, x, y, s, dir) { s = s || 1; dir = dir || 1; x = R(x); y = R(y); var d = dir;
    var bl = [[-2, -3], [2, -3], [4, -10], [4, -17], [2, -22], [-1, -26], [-1, -20], [-2, -12]].map(function (p) { return [p[0], p[1] * d]; });
    B.inkPoly(X, P(bl, x, y, s), '#E8EEF8');
    B.polyFill(X, P([[2, -3], [4, -10], [4, -17], [2, -22], [-1, -26], [1, -20], [2, -12]].map(function (p) { return [p[0], p[1] * d]; }), x, y, s), PK);
    B.polyFill(X, P([[3, -10], [3, -16], [2, -19], [2, -11]].map(function (p) { return [p[0], p[1] * d]; }), x, y, s), PKW);
    B.inkPoly(X, P([[-6, -3], [6, -3], [7, -1], [-7, -1]].map(function (p) { return [p[0], p[1] * d]; }), x, y, s), COL.gold);
    B.inkPoly(X, P([[-1, -1], [1, -1], [1, 6], [-1, 6]].map(function (p) { return [p[0], p[1] * d]; }), x, y, s), '#5A2E1A');
    X.fillStyle = COL.ink; disc(X, x, y + 7 * s * d, R(2 * s) + 1, 1); X.fillStyle = PK; disc(X, x, y + 7 * s * d, R(2 * s), 1); X.fillStyle = PKW; X.fillRect(x - R(s * 0.6), y + R(7 * s * d) - R(s * 0.6), Math.max(1, R(s * 0.7)), Math.max(1, R(s * 0.7)));
  }
  /* UNDERTOW TRIDENT: a long shaft, three pink-tipped prongs; (x, y) = the grip; up */
  function trident(X, x, y, s) { s = s || 1; x = R(x); y = R(y);
    B.inkPoly(X, P([[-1, 10], [1, 10], [1, -14], [-1, -14]], x, y, s), '#2E6A80');
    X.fillStyle = '#5FD4FF'; X.fillRect(x - R(s) + (s > 1 ? 1 : 0), R(y - 14 * s), 1, R(24 * s));
    B.inkPoly(X, P([[-6, -14], [6, -14], [6, -16], [-6, -16]], x, y, s), COL.gold);
    [-5, 0, 5].forEach(function (o, i) { var L = i === 1 ? 12 : 9; B.inkPoly(X, P([[o - 1, -15], [o + 1, -15], [o + 1, -15 - L + 2], [o, -15 - L], [o - 1, -15 - L + 2]], x, y, s), i === 1 ? PK : PKM); X.fillStyle = PKW; X.fillRect(R(x + o * s), R(y + (-15 - L + 3) * s), Math.max(1, R(s * 0.6)), Math.max(1, R(2 * s))); });
    B.inkPoly(X, P([[-2, -14], [-6, -19], [-6, -22], [-4, -18], [-2, -16]], x, y, s), COL.gold); B.inkPoly(X, P([[2, -14], [6, -19], [6, -22], [4, -18], [2, -16]], x, y, s), COL.gold);
    X.fillStyle = COL.ink; disc(X, x, y - 14 * s, R(1.6 * s) + 1, 1); X.fillStyle = PK; disc(X, x, y - 14 * s, R(1.6 * s), 1);
  }
  /* STARWARD COMPASS: gold case, navy face, a pink star needle that turns with g; (x, y) = centre */
  function compass(X, x, y, s, g) { s = s || 1; x = R(x); y = R(y); var r = R(7 * s);
    X.fillStyle = COL.ink; disc(X, x, y - r - R(2 * s), R(2 * s) + 1, 1); X.fillStyle = COL.gold; disc(X, x, y - r - R(2 * s), R(2 * s), 1); X.fillStyle = COL.ink; disc(X, x, y - r - R(2 * s), Math.max(0, R(s) - 1), 1);
    X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = COL.goldD; disc(X, x, y, r, 1); X.fillStyle = COL.gold; disc(X, x - R(s * 0.5), y - R(s * 0.5), r - R(s * 0.6), 1);
    X.fillStyle = '#131C40'; disc(X, x, y, r - R(1.6 * s), 1); X.fillStyle = '#26306A'; disc(X, x - R(s), y - R(s), Math.max(1, r - R(3 * s)), 1);
    X.fillStyle = COL.pale; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; X.fillRect(R(x + Math.cos(a) * (r - 2.6 * s)), R(y + Math.sin(a) * (r - 2.6 * s)), Math.max(1, R(s * 0.6)), Math.max(1, R(s * 0.6))); }
    var an = (g || 0) / 260, L = r - 2 * s, ca = Math.cos(an), sa = Math.sin(an), w = 1.4 * s;
    B.polyFill(X, [[x + ca * L, y + sa * L], [x - sa * w, y + ca * w], [x - ca * L * 0.5, y - sa * L * 0.5], [x + sa * w, y - ca * w]], PK);
    B.polyFill(X, [[x + ca * L, y + sa * L], [x - sa * w * 0.5, y + ca * w * 0.5], [x, y]], PKW);
    X.fillStyle = COL.gold; X.fillRect(x - R(s * 0.5), y - R(s * 0.5), Math.max(1, R(s)), Math.max(1, R(s)));
  }
  /* TIDE WYRMLING: a small sea serpent: a chain of discs along a wavy body, a head with an eye and a frill; (x, y) = head; dir = facing; ph = swim phase */
  function wyrm(X, x, y, s, g, dir, coil) { s = s || 1; dir = dir || 1; var n = 9, pts = [];
    for (var i = 0; i < n; i++) { var q = i / (n - 1), bx = x - dir * (i * 2.6 * s) * (coil ? 0.6 : 1), by = y + Math.sin(g / 90 - i * 0.9) * 2.2 * s * q + (coil ? Math.sin(i * 0.8) * 3 * s : i * 0.6 * s); pts.push([bx, by, R((3.2 - 2 * q) * s)]); }
    for (i = n - 1; i >= 0; i--) { X.fillStyle = COL.ink; disc(X, pts[i][0], pts[i][1], pts[i][2] + 1, 1); }
    for (i = n - 1; i >= 0; i--) { X.fillStyle = i & 1 ? PKM : PK; disc(X, pts[i][0], pts[i][1], pts[i][2], 1); X.fillStyle = PKL; X.fillRect(R(pts[i][0]) - 1, R(pts[i][1] - pts[i][2] + 1), Math.max(1, R(s)), 1); }
    // fins on the back, a tail fan
    var t = pts[n - 1]; B.inkPoly(X, [[t[0], t[1]], [t[0] - dir * 4 * s, t[1] - 3 * s], [t[0] - dir * 4 * s, t[1] + 3 * s]], PKL);
    [2, 5].forEach(function (j) { var p = pts[j]; B.inkPoly(X, [[p[0] + dir * s, p[1] - p[2]], [p[0] - dir * 2 * s, p[1] - p[2] - 3 * s], [p[0] - dir * 2 * s, p[1] - p[2]]], '#5FD4FF'); });
    // head
    var hr = R(3.6 * s); X.fillStyle = COL.ink; disc(X, x + dir * s, y - s, hr + 1, 1); X.fillStyle = PK; disc(X, x + dir * s, y - s, hr, 1);
    B.inkPoly(X, [[x + dir * 2 * s, y], [x + dir * 7 * s, y + s], [x + dir * 2 * s, y + 2 * s]], PK);
    B.inkPoly(X, [[x - dir * 2 * s, y - 3 * s], [x - dir * 4 * s, y - 7 * s], [x - dir * s, y - 4 * s]], '#5FD4FF');
    X.fillStyle = COL.pale; X.fillRect(R(x + dir * 2 * s), R(y - 2 * s), Math.max(2, R(s * 1.4)), Math.max(2, R(s * 1.4))); X.fillStyle = COL.ink; X.fillRect(R(x + dir * 2 * s + (dir > 0 ? 1 : 0)), R(y - 2 * s), Math.max(1, R(s * 0.7)), Math.max(1, R(s * 1.2)));
  }
  var ITEMS = {
    fruit: { name: 'BLOOMHEART FRUIT', draw: function (X, x, y, s, g, o) { fruit(X, x, y, s, g, o && o.bite); }, grip: [0, 0] },
    blade: { name: 'DAWNSPLITTER', draw: function (X, x, y, s, g, o) { blade(X, x, y + 8 * s, s, o && o.down ? -1 : 1); }, grip: [0, 8] },
    trident: { name: 'UNDERTOW TRIDENT', draw: function (X, x, y, s) { trident(X, x, y + 6 * s, s); }, grip: [0, 6] },
    compass: { name: 'STARWARD COMPASS', draw: function (X, x, y, s, g) { compass(X, x, y, s, g); }, grip: [0, 0] },
    wyrm: { name: 'TIDE WYRMLING', draw: function (X, x, y, s, g) { wyrm(X, x + 6 * s, y, s, g, 1, true); }, grip: [0, 0] }
  };

  /* ------------------------------------------------------------ light */
  // n wedges from (x, y) between r0 and r1, turned by rot; every other wedge in col2 (a sprite of rays rotated, in Roblox)
  function rays(X, x, y, r0, r1, n, rot, col, w, col2) { w = w || 0.18; for (var i = 0; i < n; i++) { var a = rot + i * Math.PI * 2 / n; B.polyFill(X, [[x + Math.cos(a - w * 0.3) * r0, y + Math.sin(a - w * 0.3) * r0], [x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1], [x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1], [x + Math.cos(a + w * 0.3) * r0, y + Math.sin(a + w * 0.3) * r0]], (i & 1) && col2 ? col2 : col); } }
  function tint(X, col, a) { if (a <= 0) return; X.save(); X.globalAlpha = Math.min(1, a); X.fillStyle = col; X.fillRect(0, 0, W, H); X.restore(); }
  // a soft pool of light on the deck (three flat bands, no dither)
  function pool(X, x, w, col, a) { X.save(); X.globalAlpha = a === undefined ? 0.5 : a; ellF(X, x, GY + 2, R(w), Math.max(1, R(w / 6)), col); X.globalAlpha *= 0.6; ellF(X, x, GY + 2, R(w * 1.5), Math.max(1, R(w / 4)), col); X.restore(); }
  function lay(T, layer, g0, g1, fn) { T.paint(function (X, g, t, L) { if (L === layer && g >= g0 && g < g1) fn(X, g, g - g0, t); }); }

  /* ------------------------------------------------------------ the climb: steps [[g, rarity], ...]; rarAt(g) = the colour shown now; a step = ring + sparks + a tiny shake that grows */
  function climbPlan(c, steps, at, sq) { steps.forEach(function (st, i) { var p = at(st[0]), r = st[1], big = RORD.indexOf(r);
      c.fx.push({ type: 'ring', g0: st[0], x: p[0], y: p[1], r0: 3, r1: 10 + big * 5, th: 2 + (big > 2 ? 1 : 0), col: RC[r], col2: RL[r], life: 260 + big * 40, sq: sq || 1 });
      c.fx.push({ type: 'parts', g0: st[0], x: p[0], y: p[1], n: 4 + big * 3, seed: st[0], spd: [50, 120 + big * 30], ang: [-3.1, 0.05], grav: 260, life: 380, cols: [RC[r], RL[r]], streak: 0.02, size: 1 });
      if (big >= 2) c.shakes.push({ g: st[0], amp: big - 1, dur: 90 + big * 20, dir: 'x' }); });
    return function (g) { var r = 'common'; steps.forEach(function (st) { if (g >= st[0]) r = st[1]; }); return r; }; }

  /* ------------------------------------------------------------ the drop: out of the dying foe, an arc to (x1, y1) */
  function dropAt(g, k, x1, y1, h) { var q = clamp((g - k - 20) / 400, 0, 1), x0 = FX - 4, y0 = GY - 30, e = q; if (q < 1) return [lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(Math.PI * e) * (h || 26)];
    var b = g - k - 420; return [x1, y1 - Math.abs(Math.sin(b / 70)) * 4 * Math.max(0, 1 - b / 280)]; }

  /* ------------------------------------------------------------ the book: a tile top left (navy, gold rim) where the item lands; earlier pips on its right */
  function book(T, g0, item) { T.paint(function (X, g, t, L) { if (L !== 'top') return; var x = 3, y = 3, a = g - g0, pop = a >= 0 && a < 120 ? 1 : 0;
      X.fillStyle = COL.ink; X.fillRect(x - 1, y - 1, 24, 24); X.fillStyle = COL.gold; X.fillRect(x, y, 22, 22); X.fillStyle = '#131C40'; X.fillRect(x + 2, y + 2, 18, 18); X.fillStyle = '#26306A'; X.fillRect(x + 2, y + 2, 18, 3);
      if (a >= 0) { if (pop) { X.fillStyle = PK; X.fillRect(x + 2, y + 2, 18, 18); } X.save(); X.beginPath(); X.rect(x + 2, y + 2, 18, 18); X.clip(); ITEMS[item].draw(X, x + 11, y + 11 + (item === 'blade' ? -3 : item === 'trident' ? -2 : 0), item === 'blade' || item === 'trident' ? 0.55 : 0.85, g); X.restore();
        if (a < 300) { X.fillStyle = PKL; ring(X, x + 11, y + 11, R(10 + a / 15), 1, 1, a > 200 ? 0.5 : 1); } }
      // earlier finds as small pips (the book already has things: a head start)
      ['#3E8BFF', '#A64DFF', '#3E8BFF', '#FF9A1F'].forEach(function (cc, i) { X.fillStyle = COL.ink; X.fillRect(x + 25 + i * 6, y + 15, 5, 5); X.fillStyle = cc; X.fillRect(x + 26 + i * 6, y + 16, 3, 3); }); }); }
  function bookPip(T) { /* (book() draws them) */ }

  /* ------------------------------------------------------------ the finale: item (x, y, s) -> the hero's hand -> held up lit -> a small copy flies to the book
     o: { from(g) -> [x, y, s], g0, item, hold, use: fn(T, gUse) optional } returns the end time */
  function finale(T, o) { var c = T.c, g0 = o.g0, it = ITEMS[o.item], fly = 320, HOLD = o.hold || 760, gH = g0 + fly, gB = gH + HOLD, gE = gB + 380;
    T.over(g0, gH - 60, function (g) { return { anim: 'idle', tick: 0, x: HX }; });
    T.over(gH - 60, gB, function (g) { var a = g - gH; return { anim: 'victory', tick: clamp(Math.floor((a + 60) / 70), 0, 5), x: HX, outline: a < 360 && a > -60 ? PK : null }; });
    function hand(g) { var an = T.anc(g); return an.hand; }
    lay(T, 'front', g0, gH, function (X, g, a) { var f = o.from(g0), h = hand(gH), q = eo(a / fly), s = lerp(f[2], 1, q); it.draw(X, lerp(f[0], h[0], q), lerp(f[1], h[1] - it.grip[1], q) - Math.sin(Math.PI * q) * 14, Math.max(1, R(s)), g); });
    lay(T, 'front', gH, gB, function (X, g) { var h = hand(g); it.draw(X, h[0], h[1] - it.grip[1] - 2, 1, g, o.bite ? { bite: Math.min(3, Math.floor((g - gH) / 180)) } : null); });
    c.fx.push({ type: 'ring', g0: gH, x: HX, y: GY - 30, r0: 6, r1: 40, th: 3, col: PK, col2: PKL, life: 360 });
    c.fx.push({ type: 'parts', g0: gH, x: HX, y: GY - 34, n: 16, seed: 9, spd: [60, 180], ang: [-3.1, 0.05], grav: 300, life: 600, cols: [PK, PKL, COL.gold], streak: 0.02, size: 1 });
    c.stop(gH, 90);
    if (o.swing) { // USE IT: one swing with the new item; a big crescent in its colour cuts the air (the item works, at once)
      var gS = gB; gB += 420; gE = gB + 380;
      T.over(gS, gB, function (g) { var a = g - gS; return { anim: 'attack', tick: a < 90 ? 0 : a < 150 ? 2 : a < 300 ? 3 : 4, x: HX + (a < 90 ? -2 : a < 300 ? 6 : 3), trail: PK }; });
      c.stop(gS + 120, 70); c.shakes.push({ g: gS + 120, amp: 3, dur: 160, dir: 'x' });
      lay(T, 'front', gS + 90, gS + 420, function (X, g, a) { var u = a / 330, cx = HX + 16, cy = GY - 34, rO = 40 + 10 * eo(u), th = Math.max(2, R(12 * (1 - u))), a0 = -1.35, a1 = lerp(-0.6, 1.25, eo(Math.min(1, a / 60)));
        if (u > 0.75 && (Math.floor(a / 33) & 1)) return; var pts = [], i; for (i = 0; i <= 16; i++) { var an = lerp(a0, a1, i / 16); pts.push([cx + Math.cos(an) * rO, cy + Math.sin(an) * rO * 0.9]); }
        for (i = 16; i >= 0; i--) { var an2 = lerp(a0, a1, i / 16), w = th * Math.sin(Math.PI * i / 16); pts.push([cx + Math.cos(an2) * (rO - w), cy + Math.sin(an2) * (rO - w) * 0.9]); }
        B.polyFill(X, pts, PKM); B.polyFill(X, pts.map(function (p, j) { return j < 17 ? p : [lerp(p[0], cx + (p[0] - cx) * 1.02, 0.5), p[1]]; }), PK); X.fillStyle = PKW; for (i = 2; i < 15; i++) { var an3 = lerp(a0, a1, i / 16); X.fillRect(R(cx + Math.cos(an3) * rO), R(cy + Math.sin(an3) * rO * 0.9), 1, 1); } });
      lay(T, 'front', gS, gB, function (X, g, a) { var an = T.anc(g), h = an.hand; if (a < 100) it.draw(X, h[0], h[1] - it.grip[1] - 2, 1, g); });
    }
    lay(T, 'front', gB, gE, function (X, g, a) { var h = hand(gB), q = ei(a / 380); X.fillStyle = PKL; X.fillRect(R(lerp(h[0], 14, q)) - 1, R(lerp(h[1] - 8, 14, q)) - 1, 3, 3); X.fillStyle = PK; for (var i = 1; i < 4; i++) { var qq = Math.max(0, q - i * 0.06); X.fillRect(R(lerp(h[0], 14, qq)), R(lerp(h[1] - 8, 14, qq)), 1, 1); } });
    book(T, gE, o.item);
    T.over(gB, 99999, function (g) { var a = g - gB; return a < 140 ? { anim: 'victory', tick: 5, x: HX } : { anim: 'idle', tick: Math.floor(g / 110) % 8, x: HX }; });
    B.coinsTo(c, gH + 200, HX + 6, GY - 40, 8, { gap: 35 });
    return gE + 420; }

  /* the rarity WORD + the item's name: MYTHICAL in its colours, the name under it (display px; 96 = about 52 CSS px on a phone) */
  function shout(c, g, rar, name, y) { c.word(g, RWORD[rar], { y: y || 22, col: RL[rar], sh: RD[rar], size: rar === 'mythical' ? 104 : 80, dur: 1100 }); if (name) c.word(g + 200, name, { y: (y || 22) + 19, col: COL.pale, sh: RD[rar], size: 52, dur: 900 }); }

  var LIST = B.list;
  window.M6 = { PK: PK, PKL: PKL, PKD: PKD, PKM: PKM, PKW: PKW, RORD: RORD, RC: RC, RL: RL, RD: RD, RWORD: RWORD, ITEMS: ITEMS, fruit: fruit, blade: blade, trident: trident, compass: compass, wyrm: wyrm,
    ellF: ellF, ellI: ellI, rays: rays, tint: tint, pool: pool, lay: lay, climbPlan: climbPlan, dropAt: dropAt, book: book, finale: finale, shout: shout, P: P,
    list: LIST, reg: function (id, meta, build) { B.reg(id, meta, build); } };
})();
