/* M3 HERO LOOKS: OUTFITS 1-7. Each outfit tests a different MECHANISM (what the clothing does in a fight), never a colour.
   The coat itself is a builder recipe (m3_items.js); the living part is painted here at the hero's real anchors (M3.anc). */
(function () {
  'use strict';
  var E = DJ, K = window.M3, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, rng = E.rng, dith = E.dith;
  function bmp(X, rows, x, y, cols, s) { s = s || 1; for (var j = 0; j < rows.length; j++) for (var i = 0; i < rows[j].length; i++) { var ch = rows[j][i], c = cols[ch]; if (!c) continue; X.fillStyle = c; X.fillRect(R(x) + i * s, R(y) + j * s, s, s); } }
  var CREST = ['..ggg..', '.g...g.', 'g..g..g', '..ggg..', '.ggggg.'];          // his sign: a wave over an anchor-foot, used as the EARNED gold mark
  function crest(X, x, y, s) { bmp(X, CREST, x - 3 * (s || 1) - 1, y - 2 * (s || 1) - 1, { g: COL.ink }, s); bmp(X, CREST, x - 3 * (s || 1) + 1, y - 2 * (s || 1) + 1, { g: COL.ink }, s); bmp(X, CREST, x - 3 * (s || 1), y - 2 * (s || 1), { g: COL.gold }, s); }
  window.M3X = { bmp: bmp, crest: crest };

  /* ================================================================ 1. SAILCLOTH RIG: the coat is a sail; speed fills it */
  K.reg('sail', { cat: 'outfit', name: 'SAILCLOTH RIG', rarity: 'rare', pay: 'earned', idea: 'cloth that answers SPEED: a short canvas cape at rest; on the dash it unfurls into a full bellied sail on a spar with rigging; at the kill it snaps full and shows his gold crest like a flag',
    weak: 'the sail is a flat polygon with seams; from the front the spar reads as a stick behind his head', port: 'easy: 5 pre-drawn sail states (furled, half, full, flag a/b) swapped on the shoulder anchor' },
    function () {
      var T = K.show({ name: 'SAILCLOTH RIG', hero: M3I.hero('m3sail'), foe: 'cadet' });
      function amt(g) { var b = T.b, D1 = b[0] - 100; if (g < D1 - 160) return 0.05; if (g < D1) return 0.05 - 0.05 * (g - D1 + 160) / 160; if (g < b[0] + 60) return eo((g - D1) / 120); if (g < T.kill) return lerp(1, 0.45, eo((g - b[0] - 60) / 200)); if (g < T.kill + 200) return lerp(0.45, 1, eo((g - T.kill) / 60)); if (g < T.vict) return lerp(1, 0.7, (g - T.kill - 200) / 200); return 0.75; }
      T.paint(function (X, g, t, layer) { if (layer !== 'back') return; var s = amt(g), a = T.anc(g), d = a.dir, n = a.neck, flap = g > T.vict ? Math.sin(g / 70) : Math.sin(g / 110) * 0.4;
        var top = R(n[1] - 3 - 20 * s), xr = n[0] - d * 2, w = lerp(7, 40, s), hgt = lerp(15, 40, s), bel = lerp(1, 8, s), pts = [[xr, top], [xr - d * 2, top + hgt * 0.88]], k;
        for (k = 6; k >= 0; k--) { var v2 = k / 6, wv = Math.sin(v2 * 6 + g / 60) * flap * 1.5; pts.push([xr - d * (w + bel * Math.sin(Math.PI * v2) + wv), top + hgt * v2 + (k === 6 ? flap : 0)]); }
        K.inkPoly(X, pts, '#E8DCC0');
        K.polyFill(X, [[xr - d * w * 0.7, top + 1]].concat(pts.slice(2)), '#C9B48A');
        X.fillStyle = '#A8946C'; for (k = 1; k <= 2; k++) { var u = k / 3; pline(X, xr - d * w * u, top + 1, xr - d * (w + bel) * u - d * 0, top + hgt * 0.92, 1); }
        X.fillStyle = '#F8F0DC'; pline(X, xr - d * 2, top + 1, xr - d * (w - 1), top + 1, 1);
        if (s > 0.25) { X.fillStyle = COL.ink; pline(X, xr + d * 3, top - 2, xr - d * (w + 3), top - 2, 3); X.fillStyle = '#7A4E2C'; pline(X, xr + d * 3, top - 2, xr - d * (w + 3), top - 2, 1);
          X.fillStyle = '#C2A36A'; pline(X, xr - d * (w + 2), top - 1, a.chest[0], a.chest[1], 1); }
        if (s > 0.8 && g > T.kill) crest(X, xr - d * w * 0.52, top + hgt * 0.42, 2);
        if (s > 0.6 && g < T.vict) { X.fillStyle = '#F0E6C8'; for (k = 0; k < 4; k++) { var ly = top + 4 + k * 7, lx = xr - d * (w + 8 + ((g / 3 + k * 17) % 30)); X.fillRect(R(Math.min(lx, lx - d * 9)), ly, 9, 1); } } });
      return T.done(null, T.kill + 60);
    });

  /* ================================================================ 2. LAMPLIGHTER'S OILSKIN: he carries the light of the fight */
  K.reg('lamp', { cat: 'outfit', name: "LAMPLIGHTER'S OILSKIN", rarity: 'epic', pay: 'earned', idea: 'an outfit that LIGHTS the scene: a night deck, the rail lanterns out; his lantern on a shoulder pole swings with his speed and throws the only pool of light; the kill flares it and relights the rail lanterns one by one',
    weak: 'the light pool is three flat translucent ellipses; the foe is never really in the dark', port: 'easy: lantern + 3 pool images (alpha), pole sprite rotated in 8 steps' },
    function () {
      var T = K.show({ name: "LAMPLIGHTER'S OILSKIN", hero: M3I.hero('m3lamp'), foe: 'smuggler', bg: function () { return 'night'; } }), c = T.c;
      c.dim = function () { return 0.42; };
      c.lit = function (g) { return [0, 1, 2].map(function (i) { return g > T.kill + 120 + i * 110 ? 1 : 0; }); };
      function swing(g) { var v = (T.vx(g - 60) + T.vx(g - 30)) / 2; return clamp(-v / 500, -1.1, 1.1) + Math.sin(g / 260) * 0.15; }
      function lamp(g) { var a = T.anc(g), d = a.dir, b = a.back, tipx = b[0] - d * 13, tipy = b[1] - 9, p = T.pose(g);
        var an = swing(g), L = 8; return { b: b, tip: [tipx, tipy], lx: tipx + Math.sin(an) * L, ly: tipy + Math.cos(an) * L, an: an, vict: false }; }
      function flare(g) { var f = 0; T.ct.forEach(function (ct, i) { var a = g - ct; if (a >= 0 && a < 160) f = Math.max(f, (i === 2 ? 1 : 0.5) * (1 - a / 160)); }); return f; }
      T.paint(function (X, g, t, layer) { var L = lamp(g), fl = flare(g);
        if (layer === 'back') { var cx = L.lx, r = 34 + fl * 20;   // the pool: on the deck under the lantern, and a halo on the night behind
          X.save(); X.globalAlpha = 0.16; X.fillStyle = '#FFB03C'; disc(X, cx, L.ly, r * 0.9, 1); X.globalAlpha = 0.18; disc(X, cx, L.ly, r * 0.55, 1); X.restore();
          X.save(); [[r * 1.3, 0.16], [r * 0.9, 0.2], [r * 0.5, 0.26]].forEach(function (q) { X.globalAlpha = q[1]; X.fillStyle = '#FFD27A'; for (var dy = -4; dy <= 4; dy++) { var w = R(q[0] * Math.sqrt(1 - dy * dy / 20.25)); X.fillRect(R(cx - w), GY + 1 + dy, 2 * w, 1); } }); X.restore();
          if (!L.vict) { X.fillStyle = COL.ink; pline(X, L.b[0], L.b[1] + 4, L.tip[0], L.tip[1], 3); X.fillStyle = '#7A4E2C'; pline(X, L.b[0], L.b[1] + 4, L.tip[0], L.tip[1], 1); }
          X.fillStyle = '#3A3040'; pline(X, L.tip[0], L.tip[1], L.lx, L.ly - 3, 1);
          var x = R(L.lx), y = R(L.ly); X.fillStyle = COL.ink; X.fillRect(x - 4, y - 4, 9, 11); X.fillStyle = COL.goldD; X.fillRect(x - 3, y - 3, 7, 2); X.fillRect(x - 3, y + 5, 7, 1);
          X.fillStyle = '#FFB03C'; X.fillRect(x - 3, y - 1, 7, 6); X.fillStyle = COL.pale; X.fillRect(x - 1, y, 3, 4); X.fillStyle = COL.ink; X.fillRect(x, y - 1, 1, 6);
          if (fl > 0.05 || (Math.floor(g / 90) % 5 === 0)) { X.fillStyle = COL.pale; var s = R(4 + fl * 10); pline(X, x - s, y + 2, x + s, y + 2, 1); pline(X, x, y + 2 - s, x, y + 2 + s, 1); } } });
      // light passes from his lamp to the rail lanterns: three sparks fly after the kill
      [0, 1, 2].forEach(function (i) { T.fx(T.kill + 20, 110 + i * 110, function (X, a, g) { var L = lamp(T.kill), tx = K.LX[i], q = eo(a / (100 + i * 110)), x = lerp(L.lx, tx, q), y = lerp(L.ly, 97, q) - Math.sin(Math.PI * q) * 20; X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 2, 4, 4); X.fillStyle = COL.fire; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); }); });
      return T.done(null, T.kill + 140);
    });

  /* ================================================================ 3. BOUNTY COAT: his bounty is pinned to his back and goes up with every kill */
  K.reg('bounty', { cat: 'outfit', name: 'BOUNTY COAT', rarity: 'legendary', pay: 'earned', idea: 'a NUMBER worn on the body: his own wanted poster is pinned to the coat tail and flaps behind him; the kill rolls the number up, a gold stamp slams on it and +500 flies off it',
    weak: 'the digits on the poster are 1 px tall per stroke at phone size: the poster reads, the number only when enlarged', port: 'easy: poster sprite + digit sprites (a TextLabel would do the number); flutter = 3 pre-drawn row-shift frames' },
    function () {
      var T = K.show({ name: 'BOUNTY COAT', hero: M3I.hero('m3bounty'), foe: 'fencer', kill: { dmg: 31, launch: [300, -360, 11] } });
      function val(g) { if (g < T.kill + 60) return 2500; var q = clamp((g - T.kill - 60) / 300, 0, 1); return 2500 + R(500 * eo(q) / 50) * 50; }
      function poster(X, g) { var a = T.anc(g), d = a.dir, p = a.pel, v = T.vx(g), blow = clamp(Math.abs(v) / 300, 0, 1), vict = g > T.vict;
        var Wd = 22, Ht = 26, x0 = R(a.chest[0] - d * 8 - (d > 0 ? Wd + blow * 8 : -blow * 8)), y0 = R(a.chest[1] - 6 - blow * 6 - (vict ? 2 : 0)), ph = g / (vict ? 60 : 110);
        var cv = document.createElement('canvas'); cv.width = Wd; cv.height = Ht; var q = cv.getContext('2d');
        q.fillStyle = '#E8D8A8'; q.fillRect(0, 0, Wd, Ht); q.fillStyle = '#C9B48A'; q.fillRect(0, Ht - 2, Wd, 2); q.fillRect(Wd - 2, 0, 2, Ht);
        q.fillStyle = '#5A1A22'; q.fillRect(2, 2, Wd - 4, 4); q.fillStyle = '#E8D8A8'; [[4, 3], [7, 3], [10, 3], [13, 3], [16, 3]].forEach(function (s) { q.fillRect(s[0], s[1], 2, 2); });
        q.fillStyle = '#7A6A54'; q.fillRect(6, 8, 10, 9); q.fillStyle = '#E8A060'; q.fillRect(8, 10, 6, 6); q.fillStyle = '#FF8A2C'; q.fillRect(7, 8, 8, 3); q.fillRect(14, 9, 2, 2); q.fillStyle = '#2AA79C'; q.fillRect(8, 15, 6, 2);
        E.digits(q, String(val(g)), 3, 19, 1, '#3A1A02', null, false);
        var sa = g - T.kill - 60; if (sa > 0) { var sc = sa < 80 ? 2 - eo(sa / 80) : 1; q.save(); q.translate(17, 13); q.scale(sc, sc); q.fillStyle = COL.gold; q.fillRect(-3, -1, 7, 3); q.fillRect(-1, -3, 3, 7); q.fillStyle = COL.goldD; q.fillRect(-2, -2, 5, 5); q.fillStyle = COL.gold; q.fillRect(-1, -1, 3, 3); q.restore(); }
        X.fillStyle = COL.ink; for (var r = -1; r <= Ht; r++) { var sh = R(Math.sin(ph + r * 0.25) * (0.6 + blow * 1.6)); X.fillRect(x0 - 1 + sh, y0 + r, Wd + 2, 1); }
        for (r = 0; r < Ht; r++) { var s2 = R(Math.sin(ph + r * 0.25) * (0.6 + blow * 1.6)); X.drawImage(cv, 0, r, Wd, 1, x0 + s2, y0 + r, Wd, 1); }
        X.fillStyle = COL.ink; X.fillRect(x0 + (d > 0 ? Wd - 3 : 1), y0 - 1, 3, 3); X.fillStyle = COL.gold; X.fillRect(x0 + (d > 0 ? Wd - 2 : 2), y0, 1, 1); }
      T.paint(function (X, g, t, layer) { if (layer === 'back') poster(X, g); });
      T.c.word(T.kill + 120, '+500', { x: 62, y: 46, size: 90, col: COL.gold, sh: '#5A1A22', dur: 700 });
      return T.done(null, T.kill + 260);
    });

  /* ================================================================ 4. CHARTMAKER'S JACKET: the belt compass draws a chart on the deck; every hit adds a step of the route */
  K.reg('chart', { cat: 'outfit', name: "CHARTMAKER'S JACKET", rarity: 'rare', pay: 'earned', idea: 'the body as a PROGRESS METER on the world: a brass compass on his belt projects a chart onto the planks; each hit lays one more dotted step toward the foe; the kill lands on the X, which flares gold',
    weak: 'the coastline is a few light lines; with the deck grain it reads as a pattern until the X lights', port: 'easy: route dots and the X are small sprites placed on the deck; the coast is one image' },
    function () {
      var T = K.show({ name: "CHARTMAKER'S JACKET", hero: M3I.hero('m3chart', { trinket: 'compass' }), foe: 'recruit' }), fx = FX + 6;
      var route = [[56, 136], [66, 131], [78, 134], [90, 138], [102, 135], [114, 131], [126, 134], [fx, 137]];
      function on(g) { return g > 140 ? eo((g - 140) / 200) : 0; }
      function steps(g) { if (g < T.b[0] - 100) return 1; var n = 2; T.ct.forEach(function (ct) { if (g >= ct) n += 2; }); return Math.min(route.length, n + (g >= T.kill ? 1 : 0)); }
      T.paint(function (X, g, t, layer) { if (layer !== 'back') return; var o = on(g); if (o <= 0) return; var a = T.anc(g), cmp = [a.pel[0] + 3, a.pel[1] + 2];
        X.save(); X.globalAlpha = 0.18 * o; X.fillStyle = '#9FE8FF'; E.pline(X, cmp[0], cmp[1], 50, GY + 13, 1); E.pline(X, cmp[0], cmp[1], fx + 20, GY + 13, 1); X.restore();
        X.fillStyle = '#5FD4FF'; var coast = [[42, 140], [48, 137], [52, 139], [60, 138], [63, 141]]; for (var i = 0; i + 1 < coast.length; i++) if (dith(o, i, 0)) pline(X, coast[i][0], coast[i][1], coast[i + 1][0], coast[i + 1][1], 1);
        X.fillStyle = '#9FE8FF'; [[150, 141], [160, 139], [170, 140], [176, 142]].forEach(function (p, i, A) { if (i) pline(X, A[i - 1][0], A[i - 1][1], p[0], p[1], 1); });
        var n = steps(g); for (i = 0; i < n - 1 && i < route.length - 1; i++) { var p0 = route[i], p1 = route[i + 1]; for (var k = 0; k < 4; k++) { var q = (k + 0.5) / 4; X.fillStyle = COL.ink; X.fillRect(R(lerp(p0[0], p1[0], q)) - 1, R(lerp(p0[1], p1[1], q)) - 1, 3, 2); X.fillStyle = '#E8402C'; X.fillRect(R(lerp(p0[0], p1[0], q)), R(lerp(p0[1], p1[1], q)), 2, 1); } }
        var xg = g >= T.kill, bl = xg && g < T.kill + 500 ? (Math.floor(g / 60) & 1) : 0, cx = fx, cy = 138, L = xg ? 5 : 4;
        [[-1, -1, 1, 1], [1, -1, -1, 1]].forEach(function (dd) { X.fillStyle = COL.ink; pline(X, cx + dd[0] * L, cy + dd[1] * L * 0.6, cx + dd[2] * L, cy + dd[3] * L * 0.6, 4); X.fillStyle = xg ? (bl ? COL.pale : COL.gold) : '#E8402C'; pline(X, cx + dd[0] * L, cy + dd[1] * L * 0.6, cx + dd[2] * L, cy + dd[3] * L * 0.6, 2); });
        if (xg && g < T.kill + 300) { X.fillStyle = COL.gold; ring(X, cx, cy, 6 + (g - T.kill) / 12, 1, 0.35, 1); }
        // the compass on his belt: a brass disc whose needle points at the X
        var nx = cmp[0], ny = cmp[1]; X.fillStyle = COL.ink; disc(X, nx, ny, 3, 1); X.fillStyle = COL.gold; disc(X, nx, ny, 2, 1); X.fillStyle = '#E8402C'; var an = Math.atan2(cy - ny, cx - nx); X.fillRect(R(nx + Math.cos(an) * 2), R(ny + Math.sin(an) * 2), 1, 1); });
      K.coinsTo(T.c, T.kill + 120, FX + 6, 132, 3);
      return T.done(null, T.kill + 140);
    });

  /* ================================================================ 5. CLOCKWORK HARNESS: the gears on his back spin with the combo */
  K.reg('clock', { cat: 'outfit', name: 'CLOCKWORK HARNESS', rarity: 'epic', pay: 'earned', idea: 'a RHYTHM readout on the body: two brass gears on his back turn slowly at rest and jump faster with every hit of the string; the kill blows the steam whistle and spins the wind-up key',
    weak: 'gear teeth are 1 px at phone size; the speed reads by the spoke blur more than by the teeth', port: 'easy: 2 gear sprites rotated (free rotation of a round thing is fine), steam puffs, key in 4 frames' },
    function () {
      var T = K.show({ name: 'CLOCKWORK HARNESS', hero: M3I.hero('m3clock'), foe: 'windup' });
      function rate(g) { var r = 1.2; T.ct.forEach(function (ct, i) { if (g >= ct) r += [3, 5, 9][i] * Math.max(i === 2 ? 0.35 : 0.6, 1 - (g - ct) / 1600); }); return r; }
      function ang(g) { var a = 0, s = 0; for (var k = 0; k < g; k += 20) a += rate(k) * 0.02; return a + rate(g) * (g - Math.floor(g / 20) * 20) / 1000; }
      var AC = {}; function angC(g) { var k = Math.floor(g / 10); return AC[k] !== undefined ? AC[k] : (AC[k] = ang(k * 10)); }
      function gear(X, x, y, r, n, a, rt, col, colD) { var i; X.fillStyle = COL.ink; for (i = 0; i < n; i++) { var aa = a + i * 6.283 / n; X.fillRect(R(x + Math.cos(aa) * (r + 1)) - 2, R(y + Math.sin(aa) * (r + 1)) - 2, 4, 4); } disc(X, x, y, r + 1, 1);
        for (i = 0; i < n; i++) { var ab = a + i * 6.283 / n; X.fillStyle = colD; X.fillRect(R(x + Math.cos(ab) * (r + 1)) - 1, R(y + Math.sin(ab) * (r + 1)) - 1, 2, 2); }
        X.fillStyle = col; disc(X, x, y, r, 1); X.fillStyle = colD; disc(X, x, y, r - 2, 1); var sp = rt > 6 ? 0.5 : 0; X.fillStyle = col;
        for (i = 0; i < 4; i++) { var as = a + i * 1.5708; if (sp) { E.FXT; for (var w = 0; w < 4; w++) pline(X, x, y, x + Math.cos(as - w * 0.12) * (r - 2), y + Math.sin(as - w * 0.12) * (r - 2), 1); } else pline(X, x, y, x + Math.cos(as) * (r - 2), y + Math.sin(as) * (r - 2), 1); }
        X.fillStyle = COL.ink; disc(X, x, y, 1, 1); X.fillStyle = COL.pale; X.fillRect(R(x - r * 0.5), R(y - r * 0.6), 2, 1); }
      T.paint(function (X, g, t, layer) { if (layer !== 'back') return; var a = T.anc(g), d = a.dir, b = a.back, rt = rate(g), an = angC(g);
        X.fillStyle = COL.ink; pline(X, b[0] - d * 13, b[1] + 1, b[0] - d * 19, b[1] - 1, 4); X.fillStyle = COL.gold; pline(X, b[0] - d * 13, b[1] + 1, b[0] - d * 19, b[1] - 1, 2);   // key shaft
        var ka = g > T.kill ? (g - T.kill) / 40 : an * 0.5, kw = R(Math.abs(Math.cos(ka)) * 4) + 1; X.fillStyle = COL.ink; X.fillRect(R(b[0] - d * 21) - kw - 1, R(b[1] - 5), 2 * kw + 3, 9); X.fillStyle = COL.gold; X.fillRect(R(b[0] - d * 21) - kw, R(b[1] - 4), 2 * kw + 1, 7); X.fillStyle = COL.goldD; X.fillRect(R(b[0] - d * 21) - kw, R(b[1] + 1), 2 * kw + 1, 2);
        gear(X, b[0] - d * 4, b[1] - 6, 11, 11, an * d, rt, '#E0A630', '#9A6418'); gear(X, b[0] - d * 15, b[1] + 8, 7, 8, -an * 1.6 * d + 0.3, rt * 1.6, '#C98A1C', '#7A4A10');
        if (g >= T.kill) { var wa = g - T.kill; X.fillStyle = COL.ink; X.fillRect(R(b[0] + d * 1) - 1, R(b[1] - 18), 4, 8); X.fillStyle = COL.gold; X.fillRect(R(b[0] + d * 1), R(b[1] - 17), 2, 7); } });
      for (var i = 0; i < 6; i++) (function (i) { T.fx(T.kill + 20 + i * 70, 520, function (X, a, g) { var an = T.anc(T.kill), b = an.back, x = b[0] + 2 + a / 60 - i, y = b[1] - 20 - a / 14, r = 2 + a / 120 + (i & 1); X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = a > 380 ? COL.smokeL : '#E8E4F0'; disc(X, x, y, r, 1); X.fillStyle = COL.white; px(X, x - r * 0.4, y - r * 0.4); }); })(i);
      T.ct.forEach(function (ct, i) { T.fx(ct, 120, function (X, a) { var an = T.anc(ct), b = an.back; X.fillStyle = COL.pale; var s = 6 - a / 24; pline(X, b[0] - 2 - s, b[1] - 12, b[0] - 2 + s, b[1] - 12, 1); pline(X, b[0] - 2, b[1] - 12 - s, b[0] - 2, b[1] - 12 + s, 1); }); });
      return T.done(null, T.kill + 200);
    });

  /* ================================================================ 6. SHROUD OF THE LOST CREW: three small ghosts live in his cape */
  K.reg('ghost', { cat: 'outfit', name: 'SHROUD OF THE LOST CREW', rarity: 'legendary', pay: 'earned', idea: 'a costume with CHARACTERS in it: three little ghosts hide in his tattered cape (only their eyes blink at rest), peek out flinching at each hit, pour out cheering at the kill, loop round him once and dive back in',
    weak: 'the ghosts are 6 px sheets: their faces need the enlarged view; the cape hem is plain', port: 'easy: cape 3 frames + ghost sprite 3 poses (peek, cheer, dive) moved on paths' },
    function () {
      var T = K.show({ name: 'SHROUD OF THE LOST CREW', hero: M3I.hero('m3ghost'), foe: 'stitched', victAfter: 520 });
      var GC = '#C8F4E8', GD = '#5FA8A0';
      function capeQ(g) { var a = T.anc(g), d = a.dir, n = a.neck, v = T.vx(g), blow = clamp(Math.abs(v) / 350, 0, 1) * 0.8 + 0.12; return K.cloth(n[0] - d * 2, n[1] + 1, 26, 8, 15, blow, -d, g / 120); }
      function ghost(X, x, y, pose, d, ph) { x = R(x); y = R(y); var w = 7, h = 8;
        X.fillStyle = COL.ink; X.fillRect(x - 4, y - 5, 9, 8); X.fillRect(x - 3, y - 6, 7, 1); for (var i = 0; i < 4; i++) X.fillRect(x - 4 + i * 2, y + 3, 2, 2 + ((i + ph) & 1));
        X.fillStyle = GC; X.fillRect(x - 3, y - 5, 7, 8); X.fillRect(x - 2, y - 6 + 1, 5, 1); for (i = 0; i < 4; i++) X.fillRect(x - 3 + i * 2, y + 3, 1, 1 + ((i + ph) & 1));
        X.fillStyle = GD; X.fillRect(x + 2 * d, y - 4, 1, 6);
        X.fillStyle = COL.ink; X.fillRect(x - 2 + d, y - 3, 1, 2); X.fillRect(x + 1 + d, y - 3, 1, 2);
        if (pose === 'cheer') { X.fillStyle = COL.ink; X.fillRect(x - 1 + d, y, 2, 2); X.fillRect(x - 6, y - 8, 2, 4); X.fillRect(x + 5, y - 8, 2, 4); X.fillStyle = GC; X.fillRect(x - 5, y - 7, 1, 3); X.fillRect(x + 5, y - 7, 1, 3); }
        if (pose === 'flinch') { X.fillStyle = COL.ink; X.fillRect(x - 1 + d, y + 1, 2, 1); } }
      var paths = [0, 1, 2].map(function (i) { return { peek: T.ct[i] || T.kill, u: [0.25, 0.6, 0.9][i] }; });
      T.paint(function (X, g, t, layer) { var Q = capeQ(g), a = T.anc(g), d = a.dir;
        if (layer === 'back') { var q = Q.q, hem = [];
          for (var k = 0; k <= 6; k++) { var p = Q.at(1 - k / 6, 1); hem.push([p[0], p[1] + ((k & 1) ? -3 : 1)]); }
          K.inkPoly(X, [q[0], q[1]].concat(hem.reverse().map(function (p, i) { return p; })).concat([]), '#3A4656');
          K.polyFill(X, [Q.at(0.55, 0.05), Q.at(1, 0.05), Q.at(1, 0.95), Q.at(0.55, 0.95)], '#2A3442');
          if (g < T.kill) [0, 1, 2].forEach(function (i) { var p = Q.at(0.25 + i * 0.25, 0.55 + (i & 1) * 0.15); if ((Math.floor(g / 400) + i) % 3 !== 0) { X.fillStyle = GC; X.fillRect(R(p[0]) - 1, R(p[1]), 1, 1); X.fillRect(R(p[0]) + 1, R(p[1]), 1, 1); } }); }
        if (layer === 'front') [0, 1, 2].forEach(function (i) { var hp = Q.at(paths[i].u, 1), pk = paths[i].peek;
          if (g >= pk && g < pk + 260 && g < T.kill) { var u = (g - pk) / 260, up = Math.sin(Math.PI * u) * 7; ghost(X, hp[0], hp[1] - 2 + 4 - up, 'flinch', -d, Math.floor(g / 90)); }
          if (g >= T.kill) { var a2 = g - T.kill - i * 40; if (a2 < 0) return; var tot = 900; if (a2 > tot) return; var q = a2 / tot, an = q * 6.283 * 1.2 + i * 2.1, cx = a.chest[0], cy = a.chest[1] - 6, rx = 22 * Math.sin(Math.PI * Math.min(1, q * 1.4)), ry = 14 * Math.sin(Math.PI * Math.min(1, q * 1.4));
            var x = lerp(hp[0], cx + Math.cos(an) * rx, Math.min(1, q * 5)), y = lerp(hp[1], cy - 8 + Math.sin(an) * ry, Math.min(1, q * 5)); if (q > 0.8) { var r2 = (q - 0.8) / 0.2; x = lerp(x, hp[0], r2); y = lerp(y, hp[1], r2); }
            ghost(X, x, y, q < 0.8 ? 'cheer' : 'flinch', Math.cos(an) > 0 ? 1 : -1, Math.floor(g / 80) + i); } }); });
      return T.done(null, T.kill + 260);
    });

  /* ================================================================ 7. FIN-BACK DIVESUIT: the fin cuts the deck like water */
  K.reg('shark', { cat: 'outfit', name: 'FIN-BACK DIVESUIT', rarity: 'epic', pay: 'earned', idea: 'an outfit that changes the GROUND: the dorsal fin on his back makes the deck behave like water: the dash leaves a V of splinter spray and planks that bob; the kill sends a fin of splinters racing ahead into the foe',
    weak: 'the plank bob is 1-2 px; the splinter fin is a triangle of debris, it reads as a fin mostly in motion', port: 'easy: fin sprite, splinter sprites, plank strips moved 1-2 px' },
    function () {
      var T = K.show({ name: 'FIN-BACK DIVESUIT', hero: M3I.hero('m3shark'), foe: 'bruiser', kill: { death: 'star', launch: [260, -460, 12] } }), c = T.c;
      T.paint(function (X, g, t, layer) { var a = T.anc(g), d = a.dir, b = a.back;
        if (layer === 'back') { var tilt = clamp(T.vx(g) / 400, -0.6, 0.6), h = 17, bx = b[0] - d * 3, by = b[1] + 4;
          K.inkPoly(X, [[bx - d * 6, by], [bx - d * 9 - d * tilt * 6, by - h], [bx - d * 11 - d * tilt * 8, by - h - 2], [bx + d * 1, by + 1]], '#2E4A6A'); X.fillStyle = '#6A8AAA'; pline(X, bx - d * 5, by - 1, bx - d * 10 - d * tilt * 7, by - h - 1, 1);
          // the bob: planks behind him dip in a travelling wave for a while after the dash
          var w0 = T.b[0] - 100; if (g > w0 && g < w0 + 700) { var ag = g - w0; for (var x = 20; x < 120; x += 6) { var ph = ag / 1000 * 10 - (x - 20) / 12, amp = Math.max(0, 1 - ag / 700) * (x < a.pel[0] ? 2 : 0); var dy = R(Math.sin(ph) * amp); if (!dy) continue; X.fillStyle = dy > 0 ? '#4A2E1A' : '#7A4E2C'; X.fillRect(x, GY + 2 + (dy > 0 ? 0 : dy), 5, Math.abs(dy)); } } } });
      var D1 = T.b[0] - 100; c.fx.push({ type: 'debris', g0: D1 + 30, x: E.HX - 20, y: GY - 2, n: 12, seed: 4, spd: [90, 200], ang: [-2.8, -2.0], grav: 700, life: 520, cols: ['#7A4E2C', '#A8743C', '#4A2E1A', '#C9F0FF'], size: 2 });
      c.fx.push({ type: 'debris', g0: D1 + 60, x: E.HX - 8, y: GY - 2, n: 8, seed: 7, spd: [80, 170], ang: [-2.6, -1.9], grav: 700, life: 460, cols: ['#7A4E2C', '#A8743C', '#C9F0FF'], size: 1 });
      // the splinter fin runs ahead into the foe at the kill (a new beat on the finisher)
      var k0 = T.kill - 140; T.fx(k0, 420, function (X, a, g) { var q = clamp(a / 140, 0, 1), x = lerp(E.HX + 10, FX + 4, eo(q)), h = a < 140 ? 10 + q * 8 : 18 * Math.max(0, 1 - (a - 140) / 160); if (h <= 0) return;
        K.inkPoly(X, [[x - 10, GY + 1], [x - 2, GY - h], [x + 3, GY - h + 3], [x + 4, GY + 1]], '#A8743C'); X.fillStyle = '#D8A060'; pline(X, x - 8, GY, x - 2, GY - h + 1, 1); X.fillStyle = '#C9F0FF'; X.fillRect(R(x + 3), GY - 2, 3, 1); X.fillRect(R(x - 12), GY - 1, 3, 1);
        if (a < 140 && (Math.floor(a / 30) & 1)) { X.fillStyle = '#7A4E2C'; X.fillRect(R(x - 16), GY - 3, 2, 2); X.fillRect(R(x - 22), GY - 5, 2, 1); } });
      c.fx.push({ type: 'debris', g0: T.kill, x: FX + 4, y: GY - 4, n: 16, seed: 9, spd: [140, 300], ang: [-2.4, -0.6], grav: 800, life: 600, cols: ['#7A4E2C', '#A8743C', '#4A2E1A'], size: 2 });
      return T.done(null, T.kill - 20);
    });
})();
