/* M3 HERO LOOKS: OUTFITS 8-13. Bought (Robux) looks carry the ONE rainbow shimmer of the screen (COMMON 14/17); earned looks carry gold. */
(function () {
  'use strict';
  var E = DJ, K = window.M3, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, rng = E.rng;
  var RB = K.RB;

  /* ================================================================ 8. ADMIRAL OF PRISMS (Robux): a white coat whose lining is a rainbow, seen only in motion */
  K.reg('prism', { cat: 'outfit', name: 'ADMIRAL OF PRISMS', rarity: 'mythical', pay: 'robux', idea: 'the LINING REVEAL: at rest a plain white admiral coat; when it flares (dash, kill, victory twirl) the inside is a moving rainbow and it throws a rainbow band of light across the planks: the bought colour is only shown in motion',
    weak: 'the flare is one polygon behind him; the rainbow band on the deck is six flat stripes', port: 'medium: 3 flare sprites x 6 pre-coloured band phases (a sprite sheet), deck band = 1 image moved' },
    function () {
      var T = K.show({ name: 'ADMIRAL OF PRISMS', hero: M3I.hero('m3prism'), foe: 'gladiator', victAfter: 380 });
      function flare(g) { var D1 = T.b[0] - 100; if (g > D1 && g < T.b[0] + 160) return Math.sin(Math.PI * clamp((g - D1) / 260, 0, 1)); if (g > T.kill - 20 && g < T.kill + 260) return Math.sin(Math.PI * clamp((g - T.kill + 20) / 280, 0, 1)); if (g > T.vict) { var a = g - T.vict; return a < 500 ? Math.sin(Math.PI * a / 500) : 0.12; } return 0.08; }
      T.paint(function (X, g, t, layer) { var f = flare(g), a = T.anc(g), d = a.dir, p0 = a.pel;
        if (layer === 'back' && f > 0.1) { var L = 14 + 14 * f, top = [p0[0] - d * 2, a.chest[1] + 2], an = 0.3 + 1.0 * f, sp = 0.5 + 0.5 * f, pts = [top];
          for (var k = 0; k <= 6; k++) { var q = an - sp + 2 * sp * k / 6, rr = L + Math.sin(k * 1.7 + g / 60) * 1.5; pts.push([top[0] - d * Math.sin(q) * rr * 1.2, top[1] + Math.cos(q) * rr]); }
          K.inkPoly(X, pts, '#1E2660');
          for (var b = 5; b >= 0; b--) { var s2 = (b + 1) / 7, inner = [top].concat(pts.slice(1).map(function (p) { return [lerp(top[0], p[0], s2), lerp(top[1], p[1], s2)]; })); K.polyFill(X, inner, K.rbCol(b, g, 70)); }
          X.fillStyle = '#F0ECE0'; for (k = 1; k < pts.length; k++) pline(X, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 1); }
        if (layer === 'back' && f > 0.35) { var bx = R(p0[0] - d * 18), bw = R(40 * f); for (var i = 0; i < 6; i++) { X.fillStyle = K.rbCol(i, g, 70); X.fillRect(d > 0 ? bx - bw : bx, GY + 2 + i, bw, 1); } }
        if (layer === 'front' && f > 0.6) { var r = rng(Math.floor(g / 60)); for (i = 0; i < 4; i++) { X.fillStyle = RB[(i + Math.floor(g / 60)) % 6]; px(X, p0[0] - d * (6 + r() * 30), p0[1] - 20 + r() * 30, 1, 1); } } });
      return T.done(null, T.vict + 250);
    });

  /* ================================================================ 9. REEFGROWN PLATE: coral grows on him while he fights */
  K.reg('coral', { cat: 'outfit', name: 'REEFGROWN PLATE', rarity: 'epic', pay: 'earned', idea: 'an outfit that GROWS during the fight: bare at the start; each hit pops a coral branch out of his shoulders (three sizes); at the victory the polyps bloom and a little fish that lives in it does a loop',
    weak: 'branches are thin 2 px lines; the fish is 4 px', port: 'easy: coral in 4 grown states per shoulder (sprite swap) + fish sprite on a path' },
    function () {
      var T = K.show({ name: 'REEFGROWN PLATE', hero: M3I.hero('m3coral'), foe: 'lancer', victAfter: 380 });
      function stage(g) { var n = 0; T.ct.forEach(function (ct) { if (g >= ct) n++; }); return n; }
      function branch(X, x, y, d, sz, bloom, col, colL) { var seg = [[0, 0, -2 * d, -5 * sz], [-2 * d, -5 * sz, -5 * d, -9 * sz], [-2 * d, -5 * sz, 1 * d, -10 * sz], [-5 * d, -9 * sz, -8 * d, -11 * sz], [1 * d, -10 * sz, 3 * d, -13 * sz]];
        var n = sz < 0.7 ? 2 : sz < 1.1 ? 3 : 5; for (var i = 0; i < n; i++) { var s = seg[i]; X.fillStyle = COL.ink; pline(X, x + s[0], y + s[1], x + s[2], y + s[3], 4); }
        for (i = 0; i < n; i++) { s = seg[i]; X.fillStyle = col; pline(X, x + s[0], y + s[1], x + s[2], y + s[3], 2); X.fillStyle = colL; px(X, x + s[2], y + s[3]); }
        if (bloom) for (i = 0; i < n; i++) { s = seg[i]; X.fillStyle = COL.ink; X.fillRect(R(x + s[2]) - 2, R(y + s[3]) - 2, 5, 5); X.fillStyle = (i & 1) ? '#FFF0F4' : '#FFB0C8'; X.fillRect(R(x + s[2]) - 1, R(y + s[3]) - 1, 3, 3); X.fillStyle = '#FF4A7A'; X.fillRect(R(x + s[2]), R(y + s[3]), 1, 1); } }
      T.paint(function (X, g, t, layer) { var a = T.anc(g), d = a.dir, n = stage(g), bl = g > T.vict + 100;
        var szOf = function (i) { var ct = T.ct[i], sz = i === 2 ? 1.3 : i === 1 ? 1 : 0.6; if (g < ct) return 0; var u = (g - ct) / 90; return u < 1 ? sz * (0.5 + 0.7 * eo(u)) : sz; };
        if (layer === 'back') { var s1 = szOf(1); if (s1) branch(X, a.back[0] - d * 1, a.back[1] + 2, d, s1, bl, '#E0566A', '#FF9AA8'); var s0 = szOf(0); if (s0) branch(X, a.back[0] + d * 3, a.back[1] - 1, -d, s0, bl, '#FF8A5A', '#FFC090'); }
        if (layer === 'back') { var s2 = szOf(2); if (s2) branch(X, a.back[0] - d * 6, a.back[1] + 6, d, s2, bl, '#FF6A8A', '#FFC0D0'); }
        if (layer === 'front') {
          // the fish: circles his head, loops at the victory
          var fa = g / 400 + (bl ? (g - T.vict) / 120 : 0), fx = a.head[0] + Math.cos(fa) * 14, fy = a.head[1] - 4 + Math.sin(fa) * 6, fd = -Math.sin(fa) > 0 ? 1 : -1;
          if (Math.sin(fa) > -0.2 || true) { X.fillStyle = COL.ink; X.fillRect(R(fx) - 3, R(fy) - 2, 7, 4); X.fillStyle = '#FF8A2C'; X.fillRect(R(fx) - 2, R(fy) - 1, 5, 2); X.fillStyle = COL.white; X.fillRect(R(fx), R(fy) - 1, 1, 2); X.fillStyle = '#FF8A2C'; X.fillRect(R(fx) - 3 * fd, R(fy) - 2, 1, 4); X.fillStyle = COL.ink; X.fillRect(R(fx) + 2 * fd, R(fy) - 1, 1, 1); }
          if (bl) for (var i = 0; i < 4; i++) { var by = a.head[1] - 6 - ((g - T.vict) / 12 + i * 9) % 30; X.fillStyle = '#C9F0FF'; E.ring(X, a.chest[0] - d * (4 - i * 3), by, 1.5, 1, 1, 1); } } });
      T.ct.forEach(function (ct, i) { T.c.fx.push({ type: 'parts', g0: ct + 4, x: E.HX + 2, y: E.GY - 38, n: 6, seed: ct, spd: [50, 120], ang: [-2.6, -0.6], grav: 300, life: 300, cols: ['#FF9AA8', '#FFC090', COL.pale], size: 1 }); });
      return T.done(null, T.vict + 280);
    });

  /* ================================================================ 10. SQUALL CAPTAIN'S COAT (Robux): a pet thundercloud that gets the last word, then a rainbow */
  K.reg('storm', { cat: 'outfit', name: "SQUALL CAPTAIN'S COAT", rarity: 'mythical', pay: 'robux', idea: 'a piece that ACTS: a small thundercloud rides above his shoulder (lags behind on the dash, drizzles at rest); at the kill it throws its own bolt into the foe; then it clears and a small RAINBOW arcs over him: the bought mark',
    weak: 'the cloud is three discs; the rainbow is a thin arc of 6 rows, small at phone size', port: 'easy: cloud 2 frames, bolt 2 frames, rainbow 1 image (6 colour rows) faded in' },
    function () {
      var T = K.show({ name: "SQUALL CAPTAIN'S COAT", hero: M3I.hero('m3storm'), foe: 'raider', victAfter: 340, kill: { death: 'star', launch: [260, -420, 12] } });
      function cpos(g) { var a = T.anc(g - 90), b = T.anc(g), x = lerp(a.head[0], b.head[0], 0.35) - 10 * b.dir, y = b.head[1] - 22 + Math.sin(g / 300) * 2; return [x, y]; }
      function cloud(X, x, y, s, dark) { var c1 = dark ? '#3A3A50' : '#8C8CA8', c2 = dark ? '#5A5A74' : '#B8B8D0'; [[0, 0, 6], [-6, 2, 4], [6, 2, 5], [2, -3, 5]].forEach(function (q) { X.fillStyle = COL.ink; disc(X, x + q[0] * s, y + q[1] * s, q[2] * s + 1, 1); });
        [[0, 0, 6], [-6, 2, 4], [6, 2, 5], [2, -3, 5]].forEach(function (q) { X.fillStyle = c1; disc(X, x + q[0] * s, y + q[1] * s, q[2] * s, 1); }); X.fillStyle = c2; disc(X, x + 1 * s, y - 4 * s, 3 * s, 1); X.fillStyle = '#26263C'; X.fillRect(R(x - 9 * s), R(y + 5 * s), R(18 * s), 1); }
      T.paint(function (X, g, t, layer) { if (layer !== 'front') return; var c = cpos(g), clear = g > T.vict ? clamp((g - T.vict) / 300, 0, 1) : 0, a = T.anc(g);
        if (clear < 1) { var s = 1 - clear * 0.6; cloud(X, c[0], c[1], s, g < T.kill + 300);
          if (g < T.kill) for (var i = 0; i < 5; i++) { var rx = c[0] - 7 + i * 3.5, ry = c[1] + 7 + ((g / 6 + i * 11) % 16); X.fillStyle = '#9FE8FF'; X.fillRect(R(rx), R(ry), 1, 2); }
          T.ct.forEach(function (ct) { if (g >= ct && g < ct + 70) { X.fillStyle = COL.gold; pline(X, c[0] - 2, c[1] + 4, c[0] + 1, c[1] + 9, 1); } }); }
        if (clear > 0) { var hx = a.head[0], hy = a.head[1] - 10, R0 = 20, lv = clear; for (var b = 0; b < 6; b++) { X.fillStyle = K.rbCol(b, 0, 1); for (var k = 0; k <= 40; k++) { var an = Math.PI + Math.PI * k / 40; if (k / 40 > lv) break; X.fillRect(R(hx + Math.cos(an) * (R0 - b)), R(hy + Math.sin(an) * (R0 - b) * 0.8), 1, 1); } }
          var sh = Math.floor(g / 90) % 6; X.fillStyle = COL.white; var an2 = Math.PI + Math.PI * sh / 6; px(X, hx + Math.cos(an2) * (R0 - 2), hy + Math.sin(an2) * (R0 - 2) * 0.8, 2, 1); } });
      // the cloud's own bolt at the kill (a beat the outfit owns)
      T.fx(T.kill - 30, 140, function (X, a, g) { var c = cpos(T.kill - 30), fx = FX + 6, fy = GY - 34, n = 6, r = rng(Math.floor(a / 33) + 3), pts = [[c[0], c[1] + 5]]; for (var i = 1; i < n; i++) pts.push([lerp(c[0], fx, i / n) + (r() - 0.5) * 10, lerp(c[1] + 5, fy, i / n)]); pts.push([fx, fy]);
        for (i = 1; i < pts.length; i++) { X.fillStyle = COL.ink; pline(X, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 4); } for (i = 1; i < pts.length; i++) { X.fillStyle = a < 60 ? COL.white : '#FFF9A8'; pline(X, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2); } });
      return T.done(null, T.vict + 380);
    });

  /* ================================================================ 11. MIRRORSCALE MAIL: the armour throws the moon around */
  K.reg('mirror', { cat: 'outfit', name: 'MIRRORSCALE MAIL', rarity: 'legendary', pay: 'earned', idea: 'REFLECTED LIGHT: glints run over the scales as he moves; at the kill the armour catches the moon and bounces a beam into the foe; at the victory it scatters moon spots over the deck and the sail like a mirror ball',
    weak: 'the beam is a straight pale band; the spots are squares', port: 'easy: glint sprite on anchors, beam = a stretched 3 px image, spots = 10 small sprites moved' },
    function () {
      var T = K.show({ name: 'MIRRORSCALE MAIL', hero: M3I.hero('m3mirror'), foe: 'glassduel', victAfter: 340 }), MOON = [210, 24];
      T.paint(function (X, g, t, layer) { var a = T.anc(g), d = a.dir;
        if (layer === 'front') { var u = (g / 380) % 1, gx = lerp(a.neck[0] + d * 3, a.pel[0] - d * 2, u), gy = lerp(a.neck[1] + 2, a.pel[1], u), s = Math.sin(Math.PI * u) * 4;
          X.fillStyle = COL.white; pline(X, gx - s, gy, gx + s, gy, 1); pline(X, gx, gy - s, gx, gy + s, 1);
          if (g > T.kill - 60 && g < T.kill + 220) { var q = g < T.kill ? (g - T.kill + 60) / 60 : 1, ch = a.chest, w = g > T.kill + 140 ? 1 : 3;
            [[MOON[0], MOON[1], ch[0], ch[1]], [ch[0], ch[1], FX + 6, GY - 32]].forEach(function (L, i) { if (i === 1 && g < T.kill) return; X.save(); X.globalAlpha = 0.85; X.fillStyle = '#FFF4D8'; pline(X, L[0], L[1], lerp(L[0], L[2], i ? 1 : q), lerp(L[1], L[3], i ? 1 : q), w + 2); X.fillStyle = COL.white; pline(X, L[0], L[1], lerp(L[0], L[2], i ? 1 : q), lerp(L[1], L[3], i ? 1 : q), w); X.restore(); });
            K.inkDisc(X, ch[0], ch[1], 3, COL.white); }
          if (g > T.vict + 60) { var r = rng(11), age = g - T.vict - 60; for (var i = 0; i < 12; i++) { var bx = 10 + r() * 236, by = 20 + r() * 110, spd = 0.02 + r() * 0.03, x = (bx + age * spd * (i & 1 ? 1 : -1) + 256) % 256, lv = age < 200 ? age / 200 : 1; if (r() > lv) continue;
              X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(by) - 1, 4, 4); X.fillStyle = (i % 3) ? '#FFF4D8' : COL.white; X.fillRect(R(x), R(by), 2, 2); } } } });
      return T.done(null, T.kill + 60);
    });

  /* ================================================================ 12. BOTTLE-GARDEN PACK: a little ship in a bottle on his back, its sea sloshing with every move */
  K.reg('bottle', { cat: 'outfit', name: 'BOTTLE-GARDEN PACK', rarity: 'rare', pay: 'earned', idea: 'a MINIATURE WORLD worn on the body: a big bottle on his back with a tiny ship on a tiny sea; the water tilts and slops with his speed; at the kill the cork pops and the little ship fires a cannon of its own',
    weak: 'the ship is 6 px; the glass is a plain outline; slosh is a tilted line', port: 'easy: bottle sprite + water sprite rotated (8 steps) + ship sprite on the waterline' },
    function () {
      var T = K.show({ name: 'BOTTLE-GARDEN PACK', hero: M3I.hero('m3bottle'), foe: 'juggler', victAfter: 340 });
      function tilt(g) { var acc = (T.vx(g) - T.vx(g - 60)) / 60; return clamp(-acc * 0.12 + Math.sin(g / 240) * 0.08, -0.7, 0.7); }
      T.paint(function (X, g, t, layer) { if (layer !== 'back') return; var a = T.anc(g), d = a.dir, b = a.back, cx = R(b[0] - d * 10), cy = R(b[1] - 1), bw = 11, bh = 24, top = cy - bh / 2, tl = tilt(g), i;
        X.fillStyle = COL.ink; X.fillRect(cx - bw - 1, top - 1, 2 * bw + 3, bh + 2); X.fillRect(cx - 3, top - 7, 7, 7);
        X.fillStyle = '#1E3A5A'; X.fillRect(cx - bw, top, 2 * bw + 1, bh);
        for (var x = -bw; x <= bw; x++) { var wl = R(cy - 1 + x * tl + Math.sin(g / 90 + x * 0.6) * 0.8); X.fillStyle = '#2A8AB0'; X.fillRect(cx + x, Math.max(top, wl), 1, cy + bh / 2 - Math.max(top, wl)); X.fillStyle = '#9FE8FF'; if (wl >= top) X.fillRect(cx + x, wl, 1, 1); }
        var sx = cx + R(Math.sin(g / 300) * 2), sy = R(cy - 1 + (sx - cx) * tl); X.fillStyle = '#4A2E1A'; X.fillRect(sx - 3, sy - 2, 7, 2); X.fillStyle = '#F0E6C8'; X.fillRect(sx - 1, sy - 7, 3, 4); X.fillStyle = '#4A2E1A'; X.fillRect(sx, sy - 8, 1, 6); X.fillStyle = COL.red; X.fillRect(sx, sy - 9, 2, 1);
        X.fillStyle = 'rgba(255,255,255,0.0)'; X.fillStyle = '#DFF6FF'; X.fillRect(cx - bw + 1, top + 2, 1, bh - 5); X.fillRect(cx - bw + 2, top + 1, 2, 1);
        X.fillStyle = '#7FB0C8'; X.fillRect(cx - 2, top - 6, 5, 6); var pop = g > T.kill ? g - T.kill : -1;
        if (pop < 0 || pop > 900) { X.fillStyle = '#A8743C'; X.fillRect(cx - 2, top - 9, 5, 4); }
        X.fillStyle = '#C2A36A'; X.fillRect(cx - bw, top + 4, 2 * bw + 1, 1); X.fillRect(cx - bw, cy + bh / 2 - 4, 2 * bw + 1, 1); });
      // the cork flies, the tiny cannon fires out of the neck: a ball arcs into the foe
      T.fx(T.kill, 900, function (X, a, g) { var an = T.anc(T.kill), b = an.back, cx = b[0] - 10 * an.dir, top = b[1] - 1 - 12; var q = a / 500, kx = cx - 10 * q * 3, ky = top - 9 - 60 * q + 120 * q * q; if (a < 500) { X.fillStyle = COL.ink; X.fillRect(R(kx) - 3, R(ky) - 2, 7, 6); X.fillStyle = '#A8743C'; X.fillRect(R(kx) - 2, R(ky) - 1, 5, 4); }
        if (a < 260) { var p = a / 260, bx = lerp(cx, FX + 6, p), by = lerp(top - 10, GY - 30, p) - Math.sin(Math.PI * p) * 34; X.fillStyle = COL.smokeL; E.disc(X, cx, top - 12, 3 + a / 60, 1); K.inkDisc(X, bx, by, 2, '#4A5468', '#9AA6B8'); }
        if (a > 250 && a < 400) { X.fillStyle = COL.gold; E.ring(X, FX + 6, GY - 30, 4 + (a - 250) / 10, 1, 1, 1); } });
      return T.done(null, T.kill + 120);
    });

  /* ================================================================ 13. FORGE-APRON: the blade heats up hit by hit (a weapon SWAP per heat) */
  K.reg('smith', { cat: 'outfit', name: 'FORGE-APRON', rarity: 'rare', pay: 'earned', idea: 'the WEAPON as a combo meter: a smith\'s apron and glove; each hit heats the cutlass one step (iron, red, orange, white-hot) with anvil sparks; at the victory he holds it up and it cools in a hiss of steam, step by step',
    weak: 'the heat shows on a 3 px blade: the colour reads, its glow is a few pixels', port: 'easy: 4 pre-made weapon sprites swapped (no runtime tint) + spark and steam sprites' },
    function () {
      var T = K.show({ name: 'FORGE-APRON', hero: M3I.hero('m3smith', { weapon: 'm3heat0' }), foe: 'firebreath', victAfter: 340 });
      var HS = [0, 1, 2, 3].map(function (i) { return M3I.hero('m3smith', { weapon: 'm3heat' + i }); });
      function heat(g) { var n = 0; T.ct.forEach(function (ct) { if (g >= ct) n++; }); if (g > T.vict + 250) n = Math.max(0, 3 - Math.floor((g - T.vict - 250) / 180)); return n; }
      T.heroAt = function (g) { return HS[heat(g)]; };
      T.ct.forEach(function (ct, i) { T.c.fx.push({ type: 'parts', g0: ct, x: E.HX + 18, y: E.GY - 30, n: 8 + i * 4, seed: ct + 1, spd: [80, 220], ang: [-2.8, -0.4], grav: 600, life: 380, cols: ['#FFF0A8', '#FF8A2C', '#FFB03C'], streak: 0.03, size: 1 }); });
      T.paint(function (X, g, t, layer) { if (layer !== 'front') return; var h = heat(g), a = T.anc(g); if (h > 0) { var r = rng(Math.floor(g / 70)); for (var i = 0; i < h * 2; i++) { X.fillStyle = ['#FF8A2C', '#FFB03C', '#FFF0A8'][h - 1]; px(X, a.hand[0] + (r() - 0.3) * 20 * a.dir, a.hand[1] - 4 - r() * 18, 1, 1 + (r() > 0.6 ? 1 : 0)); } }
        if (g > T.vict + 200 && g < T.vict + 900) { for (var k = 0; k < 6; k++) { var age = (g - T.vict - 200 + k * 90) % 540, sx = a.hand[0] + (k - 3) * 2, sy = a.hand[1] - 12 - age / 18, rr = 2 + age / 160; X.fillStyle = COL.ink; disc(X, sx, sy, rr + 1, 1); X.fillStyle = age > 300 ? '#B8B8D0' : '#E8E4F0'; disc(X, sx, sy, rr, 1); } } });
      return T.done(null, T.kill + 40);
    });
})();
