/* M6 REWARD MOMENTS: MYTHICAL REVEALS, part A (brainstorm 25 lane M6). Each one: a kill -> the drop shows its COLOUR first and climbs one honest step at a time
   (common -> rare -> epic -> legendary), the WORLD reacts in a way no other reveal does, the mythical pink arrives BEFORE the item, then the item goes ON the hero
   and a small copy flies into the book (m6kit finale). */
(function () {
  'use strict';
  var E = DJ, B = window.M6B, K6 = window.M6K, M = window.M6, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, px = E.px;
  var PK = M.PK, PKL = M.PKL, PKD = M.PKD, PKM = M.PKM, PKW = M.PKW, lay = M.lay;
  function hold(T, g0, g1, fn) { T.over(g0, g1, fn); }
  function idleP(g) { return { anim: 'idle', tick: Math.floor(g / 110) % 8, x: HX }; }
  function brace(g) { return { anim: 'crouch', tick: 0, x: HX - 1, sx: 1.03, sy: 0.97 }; }
  function jag(seed, n, amp) { var r = rng(seed), a = []; for (var i = 0; i <= n; i++) a.push((r() - 0.5) * 2 * amp); return a; }

  /* ================================================================ 1. INK SPILL */
  M.reg('ink_spill', { name: 'INK SPILL', cat: 'myth', rarity: 'mythical', item: 'BLOOMHEART FRUIT',
    idea: 'THE WORLD LOSES ITS COLOUR AND THE PRIZE PAINTS IT BACK: the drop climbs to gold and trembles; the whole world freezes to paper and ink; only the drop is still in colour, pink cracks run out of it across the paper, the pink spills like ink in water until it floods the screen, and colour comes back FROM the fruit.',
    weak: 'the spill is a flat pink blob growing; while frozen the hero is an ink silhouette (he is not the one coloured thing)', port: 'medium: the freeze needs an ink copy of every visible sprite frame (the deck staging already does it); cracks = 7 line sprites scaled out; the spill = 4 pre-drawn blob frames scaled' }, function () {
    var T = B.show({ name: 'ink_spill', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, LX0 = 152, LY = GY - 6;
    function at(g) { return M.dropAt(g, k, LX0, LY); }
    var rar = M.climbPlan(c, [[k + 650, 'rare'], [k + 900, 'epic'], [k + 1150, 'legendary']], at);
    var INK = k + 1650, IG = 700, RV = INK + IG;
    c.slow(INK, IG, 0.35);
    c.flashes.push({ g0: INK, dur: Math.round(IG / 0.35), kind: 'invert', col: '#E8DCC0' });
    c.dim = function (g) { return g >= k + 900 && g < INK ? lerp(0.2, 0.55, clamp((g - k - 900) / 600, 0, 1)) : 0; };
    hold(T, k + 260, k + 900, idleP); hold(T, k + 900, RV + 1100, brace);
    lay(T, 'front', k, INK, function (X, g) { var p = at(g), tr = g > k + 1250 ? (Math.floor(g / 30) & 1 ? 1 : -1) : 0; K6.orb(X, p[0] + tr, p[1], rar(g), g, { r: 4 + K6.RORD.indexOf(rar(g) === 'legendary' ? 'legendary' : rar(g)) * 0 }); });
    var CR = []; (function () { var r = rng(77); for (var i = 0; i < 9; i++) { var a = -Math.PI + i * Math.PI / 8 + (r() - 0.5) * 0.3, pts = [[0, 0]], L = 0; for (var j = 0; j < 7; j++) { L += 14 + r() * 10; var aa = a + (r() - 0.5) * 0.6; pts.push([Math.cos(aa) * L, Math.sin(aa) * L * 0.8]); } CR.push(pts); } })();
    // the ink frame: only pink is in colour (drawn on the composed frame, after the camera)
    lay(T, 'top', INK, RV, function (X, g, a) {
      var n = Math.floor(a / 50); CR.forEach(function (pts, ci) { var grow = clamp((a - ci * 25) / 380, 0, 1) * (pts.length - 1); for (var j = 0; j < Math.floor(grow); j++) { X.fillStyle = PKD; pline(X, LX0 + pts[j][0], LY + pts[j][1] + 1, LX0 + pts[j + 1][0], LY + pts[j + 1][1] + 1, 2); X.fillStyle = PK; pline(X, LX0 + pts[j][0], LY + pts[j][1], LX0 + pts[j + 1][0], LY + pts[j + 1][1], j < 2 ? 2 : 1); } });
      if (a > 300) { var u = eo(clamp((a - 300) / 400, 0, 1)), rr = 6 + 110 * u, r9 = rng(5), pts2 = []; for (var i = 0; i < 28; i++) { var an = i / 28 * Math.PI * 2; pts2.push([LX0 + Math.cos(an) * rr * (1 + 0.12 * Math.sin(an * 5 + a / 90)), LY + Math.sin(an) * rr * 0.75 * (1 + 0.12 * Math.cos(an * 4))]); }
        B.polyFill(X, pts2, PKM); B.polyFill(X, pts2.map(function (p) { return [LX0 + (p[0] - LX0) * 0.8, LY + (p[1] - LY) * 0.8]; }), PK);
        for (i = 0; i < 12; i++) { var an2 = r9() * Math.PI * 2, d = rr * (1.05 + r9() * 0.25); X.fillStyle = PK; disc(X, LX0 + Math.cos(an2) * d, LY + Math.sin(an2) * d * 0.75, 2 + r9() * 3 * u, 1); } }
      var pr = 5 + Math.min(3, a / 120); X.fillStyle = PKL; disc(X, LX0, LY, pr + 3, 0.5); K6.orb(X, LX0, LY, 'mythical', g, { r: R(pr), glow: false });
    });
    // colour comes back from the fruit: a pink wash that fades, rays, the fruit rises big
    lay(T, 'top', RV, RV + 500, function (X, g, a) { M.tint(X, PK, 0.55 * (1 - a / 500)); });
    lay(T, 'back', RV, RV + 1150, function (X, g, a) { var y = lerp(LY, 60, eo(Math.min(1, a / 500))); M.rays(X, LX0, y, 10, 70 + 20 * eo(Math.min(1, a / 300)), 12, g / 900, PKM, 0.12, PK); M.pool(X, LX0, 30, PK, 0.5); });
    lay(T, 'front', RV, RV + 1100, function (X, g, a) { var y = lerp(LY, 60, eo(Math.min(1, a / 500))); M.fruit(X, LX0, y + R(Math.sin(a / 160) * 2), 3, g); });
    c.fx.push({ type: 'ring', g0: RV, x: LX0, y: LY, r0: 6, r1: 70, th: 4, col: PK, col2: PKL, life: 420 });
    c.stop(RV, 120); c.shakes.push({ g: RV, amp: 5, dur: 260, dir: 'xy' });
    M.shout(c, RV + 20, 'mythical', 'BLOOMHEART FRUIT');
    var END = M.finale(T, { g0: RV + 1100, item: 'fruit', bite: true, from: function () { return [LX0, 60, 3]; } });
    c.dur = END;
    return T.done([k - 200, k + 200, k + 700, k + 950, k + 1200, k + 1500, INK + 60, INK + 250, INK + 450, INK + 640, RV + 60, RV + 450, RV + 1000, RV + 1300, RV + 1700, END - 60], INK + 260);
  });

  /* ================================================================ 2. SKY TEAR */
  M.reg('sky_tear', { name: 'SKY TEAR', cat: 'myth', rarity: 'mythical', item: 'DAWNSPLITTER',
    idea: 'THE PRIZE COMES FROM ABOVE THE GAME: the drop flies UP instead of falling, climbing colours on the way; it stops high and trembles, then bursts and the sky itself cracks open in a jagged pink rift; a beam falls onto the hero and the blade sinks slowly down it into his hand; he swings it once.',
    weak: 'the rift is a flat polygon (no depth inside); the descending blade is small against the beam until it reaches him', port: 'easy: the rift = 4 pre-drawn frames (crack, opening, open, closing) scaled in x; the beam = one stretched sprite; the blade a sprite on a path' }, function () {
    var T = B.show({ name: 'sky_tear', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, TX = 128, TY = 34;
    function at(g) { var q = eo(clamp((g - k) / 600, 0, 1)); return [lerp(FX - 4, TX, q), lerp(GY - 30, TY + 10, q) - Math.sin(Math.PI * q) * 6]; }
    var rar = M.climbPlan(c, [[k + 200, 'rare'], [k + 420, 'epic'], [k + 640, 'legendary']], at);
    var TEAR = k + 1000, OPEN = TEAR + 220, BEAM = OPEN + 90, LAND = BEAM + 1000, CLOSE = LAND + 200, JT = jag(31, 20, 3), JB = jag(32, 20, 3);
    c.dim = function (g) { return g < k + 500 ? 0 : g < TEAR ? 0.5 * (g - k - 500) / 500 : g < CLOSE + 300 ? 0.55 : Math.max(0, 0.55 - (g - CLOSE - 300) / 600); };
    hold(T, k + 260, BEAM, idleP); hold(T, BEAM, LAND, function (g) { return { anim: 'idle', tick: 0, x: HX, outline: (Math.floor(g / 120) & 1) ? PK : PKM }; });
    lay(T, 'front', k, TEAR, function (X, g) { var p = at(g), tr = g > k + 650 ? (Math.floor(g / 30) & 1 ? 1 : -1) : 0; K6.orb(X, p[0] + tr, p[1], rar(g), g, { r: 5 }); });
    c.fx.push({ type: 'star', g0: TEAR, x: TX, y: TY + 10, L: 20, col: PKL, life: 160 });
    c.shakes.push({ g: TEAR, amp: 2, dur: 200, dir: 'x' }); c.stop(TEAR, 80);
    // the rift: a crack grows both ways, then opens (top and bottom jagged edges part); it closes like a zip after the catch
    lay(T, 'bg', TEAR, CLOSE + 400, function (X, g, a) {
      var half = 92 * eo(clamp(a / 220, 0, 1)), hh = g < OPEN ? 0 : 9 * eo(clamp((g - OPEN) / 200, 0, 1)), zip = g > CLOSE ? clamp((g - CLOSE) / 400, 0, 1) : 0, n = 20, top = [], bot = [], i;
      hh *= (1 - zip); half *= (1 - zip * 0.4);
      for (i = 0; i <= n; i++) { var x = TX - half + 2 * half * i / n, f = Math.sin(Math.PI * i / n); top.push([x, TY + JT[i] - hh * f]); bot.push([x, TY + JT[i] + JB[i] * 0.3 + hh * f]); }
      if (hh > 1) { var poly = top.concat(bot.slice().reverse()); M.rays(X, TX, TY, 4, 40 + 30 * eo(clamp((g - OPEN) / 300, 0, 1)), 10, g / 1400, '#3A0A24', 0.1); B.polyFill(X, poly.map(function (p) { return [p[0], TY + (p[1] - TY) * 1.25]; }), PKD); B.polyFill(X, poly, PKM); B.polyFill(X, poly.map(function (p) { return [p[0], TY + (p[1] - TY) * 0.55]; }), PK); B.polyFill(X, poly.map(function (p) { return [TX + (p[0] - TX) * 0.7, TY + (p[1] - TY) * 0.2]; }), PKW); }
      X.fillStyle = COL.pale; for (i = 0; i < n; i++) { pline(X, top[i][0], top[i][1], top[i + 1][0], top[i + 1][1], 1); if (hh > 1) pline(X, bot[i][0], bot[i][1], bot[i + 1][0], bot[i + 1][1], 1); }
    });
    // the beam onto the hero (behind him: he stands lit in it)
    lay(T, 'back', BEAM, CLOSE + 260, function (X, g, a) { var grow = eo(clamp(a / 150, 0, 1)), w = 11 * (g > CLOSE ? Math.max(0, 1 - (g - CLOSE) / 260) : 1), bx = HX + 2, y0 = TY + 6, y1 = lerp(y0, GY + 2, grow);
      if (w < 1) return; X.fillStyle = PKD; X.fillRect(R(bx - w - 2), y0, R(2 * w + 4), R(y1 - y0)); X.fillStyle = PKM; X.fillRect(R(bx - w), y0, R(2 * w), R(y1 - y0)); X.fillStyle = PK; X.fillRect(R(bx - w * 0.6), y0, R(w * 1.2), R(y1 - y0)); X.fillStyle = PKW; X.fillRect(R(bx - w * 0.2), y0, Math.max(1, R(w * 0.4)), R(y1 - y0));
      if (grow >= 1) M.pool(X, bx, 26, PK, 0.6);
      var r9 = rng(Math.floor(g / 60)); X.fillStyle = PKW; for (var i = 0; i < 6; i++) X.fillRect(R(bx - w + r9() * 2 * w), R(y0 + ((r9() * 200 + a * 0.12) % (y1 - y0 || 1))), 1, 2); });
    c.fx.push({ type: 'ring', g0: BEAM + 150, x: HX + 2, y: GY + 1, r0: 6, r1: 50, th: 3, sq: 0.3, col: PK, col2: PKL, life: 360 });
    c.shakes.push({ g: BEAM + 150, amp: 4, dur: 220, dir: 'xy' });
    M.shout(c, BEAM + 150, 'mythical', 'DAWNSPLITTER');
    // the blade sinks down the beam, point down, slowly turning to point up as it nears
    lay(T, 'front', BEAM + 100, LAND, function (X, g, a) { var u = a / (LAND - BEAM - 100), y = lerp(TY + 12, 56, eo(u)); M.blade(X, HX + 2, y + R(Math.sin(a / 140)), 2, u < 0.55 ? -1 : 1); });
    var END = M.finale(T, { g0: LAND, item: 'blade', swing: true, from: function () { return [HX + 2, 56 - 16, 2]; } });
    c.dur = END;
    return T.done([k - 200, k + 150, k + 400, k + 700, k + 950, TEAR + 100, OPEN + 120, BEAM + 120, BEAM + 400, BEAM + 800, LAND + 100, LAND + 500, LAND + 1000, LAND + 1300, END - 60], BEAM + 420);
  });

  /* ================================================================ 3. SEA PARTS */
  M.reg('sea_parts', { name: 'THE SEA PARTS', cat: 'myth', rarity: 'mythical', item: 'UNDERTOW TRIDENT',
    idea: 'THE SEA IS THE CHEST: the drop flies over the rail and SINKS; rings of colour climb on the water where it fell; then the sea splits open in two walls taller than the ship, pink light from the seabed, a stone pillar rises with the trident; the trident flies to the hero and the sea slams shut with spray over the deck.',
    weak: 'the walls are flat blue slopes with a foam cap, not water with volume; the climb on the water is small and far away (rings at the horizon)', port: 'easy: the walls = 2 sprites raised and slid apart (clipped by a frame at the rail line); pillar a sprite moved up; rings on the water are flat ellipse sprites' }, function () {
    var T = B.show({ name: 'sea_parts', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, SX = 194, SY = 88;
    function dropP(g) { var q = clamp((g - k) / 520, 0, 1); return [lerp(FX - 4, SX, q), lerp(GY - 30, SY + 6, q) - Math.sin(Math.PI * q) * 44]; }
    var steps = [[k + 850, 'rare'], [k + 1150, 'epic'], [k + 1450, 'legendary']], rar = M.climbPlan(c, steps, function () { return [SX, SY]; }, 0.25);
    var PART = k + 1850, RISE = PART + 250, GIVE = RISE + 750, SHUT = GIVE + 300;
    c.dim = function (g) { return g < k + 1150 ? 0 : g < PART ? 0.45 * (g - k - 1150) / 700 : g < SHUT + 500 ? 0.45 : 0; };
    hold(T, k + 260, PART, idleP); hold(T, PART, GIVE, brace);
    lay(T, 'front', k, k + 520, function (X, g) { var p = dropP(g); if (p[1] < 90) K6.orb(X, p[0], p[1], 'common', g, { r: 4 }); });
    function clipSea(X, fn) { X.save(); X.beginPath(); X.rect(0, -20, W, SY + 4 + 20); X.clip(); fn(); X.restore(); }
    // splash + a glow on the water that climbs (behind the rail)
    lay(T, 'bg', k + 520, PART + 200, function (X, g, a) { clipSea(X, function () {
      if (a < 320) { var r9 = rng(3); X.fillStyle = COL.pale; for (var i = 0; i < 10; i++) { var vx = (r9() - 0.5) * 60, vy = -60 - r9() * 70, s = a / 1000; X.fillRect(R(SX + vx * s), R(SY + vy * s + 300 * s * s), 1, 2); } }
      var r = rar(g); if (g > k + 700) { var pul = 1 + 0.15 * Math.sin(g / 70); X.save(); var lv = K6.RORD.indexOf(r), hgt = 10 + lv * 10; X.globalAlpha = 0.9; M.ellF(X, SX, SY + 2, R(14 * pul + lv * 6), 3, K6.RARD[r]); M.ellF(X, SX, SY + 2, R(10 * pul + lv * 5), 2, K6.RARC[r]); M.ellF(X, SX, SY + 2, R(5 * pul), 1, K6.RARL[r]);
        X.fillStyle = K6.RARC[r]; X.fillRect(SX - 3 - lv, SY - hgt, 7 + 2 * lv, hgt); X.fillStyle = K6.RARL[r]; X.fillRect(SX - 1, SY - hgt, 3, hgt); X.restore(); } }); });
    // the parting: two walls rise and slide apart, pink light in the gap, a pillar rises with the trident; then they slam shut
    function walls(g) { if (g < PART) return null; var a = g - PART, open = eo(clamp(a / 380, 0, 1)), h = 60 * eo(clamp(a / 450, 0, 1));
      if (g > SHUT) { var z = clamp((g - SHUT) / 260, 0, 1); open *= 1 - ei(z); h = h * (1 - z) + 20 * Math.sin(Math.PI * z); } return { gw: 4 + 24 * open, h: h }; }
    lay(T, 'bg', PART, SHUT + 600, function (X, g, a) { var w = walls(g); if (!w) return; clipSea(X, function () {
      var gl = SX - w.gw, gr = SX + w.gw, top = SY - w.h;
      if (w.gw > 6) { var gw2 = gr - gl; [[PKD, 0, 0], [PKM, 0.18, 6], [PK, 0.34, 14], [PKL, 0.44, 24]].forEach(function (b) { X.fillStyle = b[0]; X.fillRect(R(gl + gw2 * b[1]), R(top + b[2]), Math.max(1, R(gw2 * (1 - 2 * b[1]))), R(SY + 4 - top - b[2])); });
        var r8 = rng(Math.floor(g / 80)); X.fillStyle = PKW; for (var q = 0; q < 6; q++) X.fillRect(R(gl + r8() * gw2), R(SY - r8() * (SY - top)), 1, 2); }
      [-1, 1].forEach(function (d) { var inner = d < 0 ? gl : gr, outer = inner + d * 60, body = [[outer, SY + 4], [outer + (-d) * 18, top + w.h * 0.55], [inner + d * 6, top], [inner, top + 4], [inner, SY + 4]];
        B.polyFill(X, body, '#18457A'); X.save(); X.beginPath(); body.forEach(function (p, i) { if (i) X.lineTo(p[0], p[1]); else X.moveTo(p[0], p[1]); }); X.closePath(); X.clip();
        for (var yy = R(top); yy < SY + 4; yy += 5) { X.fillStyle = (yy / 5) & 1 ? '#1E5A8A' : '#2A6A9A'; var sh = R(Math.sin(yy * 0.7 + g / 120) * 4); X.fillRect(R(Math.min(inner, outer)) + sh, yy, R(Math.abs(outer - inner)), 2); X.fillStyle = '#9FE8FF'; X.fillRect(R(inner - d * (8 + ((yy * 7) % 20))) + sh, yy, 4, 1); }
        X.restore(); B.polyFill(X, [[inner, SY + 4], [inner, top + 4], [inner + d * 6, top], [inner + d * 14, top + 8], [inner + d * 10, SY + 4]], '#2A6A9A');
        B.polyFill(X, [[inner + d * 4, SY + 4], [inner + d * 3, top + 10], [inner + d * 7, top + 12], [inner + d * 6, SY + 4]], '#5FD4FF');
        X.fillStyle = '#C8F4FF'; pline(X, inner, top + 4, inner + d * 6, top, 2); pline(X, inner + d * 6, top, outer + (-d) * 18, top + w.h * 0.55, 1);
        var r9 = rng(d + 9 + Math.floor(g / 70)); X.fillStyle = COL.pale; for (var i = 0; i < 5; i++) X.fillRect(R(inner + d * (r9() * 10)), R(top - 1 - r9() * 4), 1, 1);
        X.fillStyle = PKL; X.fillRect(R(inner) - (d > 0 ? 0 : 1), R(top + 8), 1, R(SY - top - 8)); }); }); });
    function pillarTop(g) { if (g < RISE) return SY + 30; var u = eo(clamp((g - RISE) / 520, 0, 1)), down = g > SHUT ? ei(clamp((g - SHUT) / 300, 0, 1)) : 0; return lerp(SY + 30, 70, u) + 50 * down; }
    lay(T, 'bg', RISE, SHUT + 400, function (X, g) { var ty = pillarTop(g); clipSea(X, function () { X.fillStyle = COL.ink; X.fillRect(SX - 7, R(ty), 15, SY + 6 - R(ty)); X.fillStyle = '#5A5068'; X.fillRect(SX - 6, R(ty) + 1, 13, SY + 6 - R(ty)); X.fillStyle = '#857A92'; X.fillRect(SX - 6, R(ty) + 1, 4, SY + 6 - R(ty)); X.fillStyle = '#3A3048'; for (var y = R(ty) + 6; y < SY + 6; y += 6) X.fillRect(SX - 6, y, 13, 1); X.fillStyle = '#C8F4FF'; X.fillRect(SX - 7, R(ty), 15, 1); });
      if (g < GIVE) { M.rays(X, SX, ty - 14, 6, 46, 10, g / 800, PKM, 0.12, PK); M.trident(X, SX, ty - 4, 2); } });
    c.shakes.push({ g: PART, amp: 3, dur: 400, dir: 'xy' }); c.shakes.push({ g: RISE + 520, amp: 3, dur: 200, dir: 'x' });
    M.shout(c, RISE + 400, 'mythical', 'UNDERTOW TRIDENT');
    var END = M.finale(T, { g0: GIVE, item: 'trident', from: function () { return [SX, 70 - 10, 2]; } });
    // the slam: spray over the rail onto the deck
    c.fx.push({ type: 'parts', g0: SHUT + 220, x: SX, y: SY - 6, n: 40, seed: 12, spd: [120, 260], ang: [-2.9, -0.4], grav: 520, life: 900, cols: ['#C8F4FF', '#5FD4FF', COL.pale, '#2A6A9A'], streak: 0.03, size: 2 });
    c.shakes.push({ g: SHUT + 220, amp: 5, dur: 300, dir: 'xy' });
    c.dur = Math.max(END, SHUT + 1300);
    return T.done([k - 200, k + 300, k + 600, k + 900, k + 1200, k + 1500, PART + 150, PART + 400, RISE + 300, RISE + 650, GIVE + 200, SHUT + 100, SHUT + 300, SHUT + 600, c.dur - 60], RISE + 200);
  });

  /* ================================================================ 4. THE MOON BREAKS */
  M.reg('moon_break', { name: 'THE MOON BREAKS', cat: 'myth', rarity: 'mythical', item: 'STARWARD COMPASS',
    idea: 'A THING YOU HAVE STARED AT FOR MINUTES IS THE CONTAINER: the drop flies into the moon; the MOON climbs the colours (halo by halo), cracks in pink, a piece breaks off and falls as a meteor onto the deck (impact, crater, pink frame); the rock splits and the compass rises. The moon stays cracked and glowing afterwards.',
    weak: 'the meteor is a small rock with a streak; the moon is 22 px, so the cracks are short lines', port: 'easy: moon frames (whole, tinted per rarity, cracked, broken) swapped; meteor = sprite + a stretched streak sprite; crater + cracks as deck decals' }, function () {
    var T = B.show({ name: 'moon_break', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, MX = 178, MY = 30, MR = 12, IX = 128, kc = B.dcols('deck');
    c.moon = function () { return { hide: true }; };
    function at(g) { var q = eo(clamp((g - k) / 550, 0, 1)); return [lerp(FX - 4, MX, q), lerp(GY - 30, MY, q) - Math.sin(Math.PI * q) * 20]; }
    var rar = M.climbPlan(c, [[k + 680, 'rare'], [k + 930, 'epic'], [k + 1180, 'legendary']], function () { return [MX, MY]; });
    var CRK = [k + 1380, k + 1480, k + 1580], BRK = k + 1760, IMP = BRK + 360, OPEN = IMP + 650, GIVE = OPEN + 700;
    c.slow(BRK + 200, 160, 0.3);
    c.dim = function (g) { return g < k + 930 ? 0 : g < IMP ? 0.5 : g < IMP + 900 ? 0.35 : Math.max(0, 0.35 - (g - IMP - 900) / 800); };
    hold(T, k + 260, IMP, function (g) { var p = idleP(g); return g > CRK[0] ? { anim: 'idle', tick: 0, x: HX } : p; }); hold(T, IMP, IMP + 500, brace); hold(T, IMP + 500, GIVE, idleP);
    lay(T, 'front', k, k + 560, function (X, g) { var p = at(g); K6.orb(X, p[0], p[1], 'common', g, { r: 4 }); });
    c.fx.push({ type: 'ring', g0: k + 560, x: MX, y: MY, r0: 8, r1: 22, th: 2, col: COL.pale, life: 260 });
    var CR = [[[0, 0], [-4, 3], [-7, 2], [-10, 5]], [[0, 0], [3, -4], [2, -8], [5, -10]], [[0, 0], [-2, 5], [1, 8], [-1, 11]]];
    // the moon, drawn after the dim (it stays the brightest thing in the sky)
    lay(T, 'back', 0, 99999, function (X, g) { var tr = g > CRK[0] && g < BRK ? (Math.floor(g / 30) & 1 ? 1 : -1) : 0, r = rar(g), lv = K6.RORD.indexOf(r);
      if (g >= k + 680 && lv > 0 && g < BRK) { X.fillStyle = K6.RARD[r]; ring(X, MX, MY, MR + 6 + (Math.floor(g / 90) & 1), 3, 1, 1); X.fillStyle = K6.RARC[r]; ring(X, MX, MY, MR + 4 + (Math.floor(g / 90) & 1), 2, 1, 1); }
      B.moonDisc(X, MX + tr, MY, MR, kc);
      if (g >= k + 560 && g < BRK) { X.save(); X.globalAlpha = 0.35 + 0.1 * lv; X.fillStyle = K6.RARL[r]; disc(X, MX + tr, MY, MR, 1); X.restore(); }
      CRK.forEach(function (cg, i) { if (g < cg) return; var p = CR[i]; X.fillStyle = PK; for (var j = 0; j < p.length - 1; j++) pline(X, MX + tr + p[j][0], MY + p[j][1], MX + tr + p[j + 1][0], MY + p[j + 1][1], 1); });
      if (g >= BRK) { X.fillStyle = COL.ink; disc(X, MX - 5, MY + 5, 6, 1); X.fillStyle = PKM; disc(X, MX - 5, MY + 5, 5, 1); X.fillStyle = PK; disc(X, MX - 6, MY + 5, 3, 1); X.fillStyle = PKW; X.fillRect(MX - 7, MY + 4, 2, 2); if (Math.floor(g / 150) & 1) { X.fillStyle = PK; ring(X, MX - 5, MY + 5, 9, 1, 1, 1); } } });
    // the meteor
    function rock(X, x, y, s, col) { B.inkPoly(X, M.P([[-5, -3], [-1, -6], [4, -5], [6, -1], [4, 4], [-2, 5], [-6, 2]], x, y, s), '#3A3048'); B.polyFill(X, M.P([[-4, -3], [-1, -5], [3, -4], [1, -1], [-3, 0]], x, y, s), '#5A5068'); X.fillStyle = col || PK; X.fillRect(R(x + 2 * s), R(y), R(2 * s), R(2 * s)); X.fillRect(R(x - 3 * s), R(y + 2 * s), R(s) + 1, R(s) + 1); }
    lay(T, 'front', BRK, IMP, function (X, g, a) { var u = ei(a / 360), x = lerp(MX - 6, IX, u), y = lerp(MY + 6, GY - 6, u), dx = IX - MX + 6, dy = GY - MY - 12, L = Math.hypot(dx, dy), nx = dx / L, ny = dy / L, tl = 10 + 60 * u;
      X.fillStyle = PKD; pline(X, x - nx * tl, y - ny * tl, x, y, 7); X.fillStyle = PKM; pline(X, x - nx * tl * 0.8, y - ny * tl * 0.8, x, y, 5); X.fillStyle = PK; pline(X, x - nx * tl * 0.55, y - ny * tl * 0.55, x, y, 3); X.fillStyle = PKW; pline(X, x - nx * tl * 0.3, y - ny * tl * 0.3, x, y, 1);
      rock(X, x, y, 1 + u); });
    c.fx.push({ type: 'speed', g0: BRK + 200, x0: 0, x1: W, y0: 10, y1: 120, n: 14, seed: 4, life: 200, col: PKL, dir: -1 });
    c.stop(IMP, 200); c.shakes.push({ g: IMP, amp: 7, dur: 420, dir: 'xy' });
    c.flashes.push({ g0: IMP, dur: 70, kind: 'invert', col: PK });
    c.fx.push({ type: 'star', g0: IMP, x: IX, y: GY - 8, L: 30, col: PKL, life: 200 });
    c.fx.push({ type: 'ring', g0: IMP, x: IX, y: GY, r0: 8, r1: 90, th: 4, sq: 0.3, col: PK, col2: PKL, life: 520 });
    c.fx.push({ type: 'crack', g0: IMP, x: IX, y: GY + 2, n: 8, r: 40, seed: 3, life: 9000 });
    c.fx.push({ type: 'debris', g0: IMP, x: IX, y: GY - 2, n: 26, seed: 8, spd: [140, 320], ang: [-2.9, -0.25], grav: 820, life: 900, cols: [COL.wood, COL.woodL, COL.woodD, PK], size: 2 });
    M.shout(c, IMP + 40, 'mythical', 'STARWARD COMPASS');
    // the rock on the deck: cracks, light leaks, it splits; the compass rises
    lay(T, 'back', IMP, OPEN, function (X, g, a) { M.pool(X, IX, 26, PK, 0.55); rock(X, IX, GY - 8, 2.2, PKL); if (a > 300) { X.fillStyle = PK; pline(X, IX, GY - 20, IX + 2, GY - 8, 1); pline(X, IX + 2, GY - 8, IX - 1, GY + 1, 1); } if (a > 480) { M.rays(X, IX, GY - 10, 4, 24, 6, 0.3, PKL, 0.06); } });
    lay(T, 'back', OPEN, GIVE, function (X, g, a) { var q = eo(Math.min(1, a / 260)); M.pool(X, IX, 30, PK, 0.6); M.rays(X, IX, lerp(GY - 10, 62, eo(Math.min(1, a / 450))), 8, 60, 12, g / 900, PKM, 0.12, PK);
      [-1, 1].forEach(function (d) { B.inkPoly(X, M.P([[0, -6], [d * 6, -4], [d * 6, 4], [0, 5]], IX + d * 10 * q, GY - 8 + 2 * q, 2.2), '#3A3048'); }); });
    c.fx.push({ type: 'ring', g0: OPEN, x: IX, y: GY - 10, r0: 6, r1: 40, th: 3, col: PK, col2: PKL, life: 360 });
    lay(T, 'front', OPEN, GIVE, function (X, g, a) { M.compass(X, IX, lerp(GY - 10, 62, eo(Math.min(1, a / 450))) + R(Math.sin(a / 150)), 3, g); });
    var END = M.finale(T, { g0: GIVE, item: 'compass', from: function () { return [IX, 62, 3]; } });
    c.dur = END;
    return T.done([k - 200, k + 300, k + 700, k + 1000, k + 1250, CRK[2] + 60, BRK + 120, BRK + 300, IMP + 10, IMP + 200, OPEN - 100, OPEN + 200, OPEN + 500, GIVE + 400, END - 60], BRK + 330);
  });

  /* ================================================================ 5. RING TOWER */
  M.reg('ring_tower', { name: 'RING TOWER', cat: 'myth', rarity: 'mythical', item: 'DAWNSPLITTER',
    idea: 'THE CLIMB AS A BUILDING YOU WATCH GROW: every rarity step stacks a bigger glowing ring higher over the drop (grey, blue, purple, gold); the tower sways at gold; a giant pink ring slams on top, turns every ring below pink one by one, the tower collapses like a spring into the drop and the blade shoots out of it.',
    weak: 'rings are outlines, so the tower is thin lines over the sky; the spring-collapse reads only in motion', port: 'easy: 5 ring sprites (one per rarity, a pre-made pink copy) placed and moved; the sway is position only' }, function () {
    var T = B.show({ name: 'ring_tower', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, LX0 = 152;
    var RG = [['common', GY - 14, 9, k + 550], ['rare', GY - 34, 13, k + 800], ['epic', GY - 56, 17, k + 1050], ['legendary', GY - 80, 22, k + 1300]], MYT = k + 2000, CMP = MYT + 420, BURST = CMP + 200, GIVE = BURST + 700;
    function at(g) { return M.dropAt(g, k, LX0, GY - 4); }
    RG.forEach(function (r) { c.fx.push({ type: 'parts', g0: r[3], x: LX0, y: r[1], n: 6 + K6.RORD.indexOf(r[0]) * 3, seed: r[3], spd: [60, 140], ang: [-3.1, 0.05], grav: 200, life: 380, cols: [M.RC[r[0]], M.RL[r[0]]], streak: 0.02, size: 1 }); if (r[0] !== 'common') c.shakes.push({ g: r[3], amp: K6.RORD.indexOf(r[0]), dur: 120, dir: 'x' }); });
    c.dim = function (g) { return g < k + 1050 ? 0 : g < MYT ? 0.4 : g < BURST + 600 ? 0.55 : Math.max(0, 0.55 - (g - BURST - 600) / 600); };
    hold(T, k + 260, k + 1050, idleP); hold(T, k + 1050, GIVE, function (g) { return g < BURST ? { anim: 'idle', tick: 0, x: HX } : brace(g); });
    lay(T, 'front', k, BURST, function (X, g) { var p = at(g); K6.orb(X, p[0], p[1], g < MYT ? 'common' : 'mythical', g, { r: 4 }); });
    function oval(X, x, y, rx, ry, th, col, col2) { for (var t = 0; t < th; t++) { X.fillStyle = t === th - 1 && col2 ? col2 : col; for (var i = 0; i < 64; i++) { var a = i / 64 * Math.PI * 2; X.fillRect(R(x + Math.cos(a) * (rx - t)), R(y + Math.sin(a) * (ry - t * 0.4)), 2, 1); } } }
    lay(T, 'front', k + 500, BURST, function (X, g) {
      var sway = g > k + 1300 && g < MYT ? Math.sin((g - k - 1300) / 110) : 0, comp = g > CMP ? ei(clamp((g - CMP) / 200, 0, 1)) : 0;
      RG.forEach(function (r, i) { if (g < r[3]) return; var a = g - r[3], pop = a < 90 ? 1.25 - 0.25 * a / 90 : 1, pk = g >= MYT + 80 + (3 - i) * 60, y = lerp(r[1], GY - 6, comp), rx = r[2] * pop * (1 - comp * 0.5), x = LX0 + sway * i * 1.2;
        M.ellF(X, x, y + 3, R(rx * 0.7), 1, 'rgba(20,12,28,0.0)'); oval(X, x, y, rx + 1, Math.max(2, rx * 0.3) + 1, 5, COL.ink); oval(X, x, y, rx, Math.max(2, rx * 0.3), 4, pk ? PK : M.RC[r[0]], pk ? PKW : M.RL[r[0]]);
        X.fillStyle = pk ? PKM : M.RC[r[0]]; if (i > 0 && comp < 0.2) { X.fillRect(R(x) - 1, R(y), 1, R(RG[i - 1][1] - y)); } });
      if (g >= MYT) { var a2 = g - MYT, drop = a2 < 110 ? ei(a2 / 110) : 1, y2 = lerp(-20, lerp(GY - 106, GY - 6, comp), drop), rx2 = 44 * (1 - comp * 0.6); oval(X, LX0, y2, rx2 + 1, rx2 * 0.28 + 1, 8, COL.ink); oval(X, LX0, y2, rx2, rx2 * 0.28, 7, PK, PKW);  } });
    c.stop(MYT + 110, 160); c.shakes.push({ g: MYT + 110, amp: 5, dur: 300, dir: 'xy' });
    c.fx.push({ type: 'parts', g0: MYT + 110, x: LX0, y: GY - 106, n: 24, seed: 61, spd: [80, 220], ang: [-3.1, 3.1], grav: 300, life: 600, cols: [PK, PKL, PKW], streak: 0.02, size: 1 });
    lay(T, 'top', MYT + 110, MYT + 600, function (X, g, a) { M.tint(X, PK, 0.25 * (1 - a / 490)); });
    M.shout(c, MYT + 120, 'mythical', 'DAWNSPLITTER');
    c.stop(BURST, 110); c.shakes.push({ g: BURST, amp: 4, dur: 200, dir: 'xy' });
    c.fx.push({ type: 'ring', g0: BURST, x: LX0, y: GY - 6, r0: 6, r1: 60, th: 4, sq: 0.4, col: PK, col2: PKL, life: 400 });
    lay(T, 'back', BURST, GIVE, function (X, g, a) { var y = lerp(GY - 6, 46, eo(Math.min(1, a / 260))); M.rays(X, LX0, y, 8, 64, 12, g / 800, PKM, 0.12, PK); M.pool(X, LX0, 30, PK, 0.55); });
    lay(T, 'front', BURST, GIVE, function (X, g, a) { var y = lerp(GY - 6, 46, eo(Math.min(1, a / 260))); M.blade(X, LX0, y + 22, 2, 1); });
    var END = M.finale(T, { g0: GIVE, item: 'blade', swing: true, from: function () { return [LX0, 46 + 6, 2]; } });
    c.dur = END;
    return T.done([k - 200, k + 600, k + 850, k + 1100, k + 1350, k + 1700, MYT + 60, MYT + 115, MYT + 300, CMP + 100, BURST + 60, BURST + 300, GIVE + 200, GIVE + 900, END - 60], MYT + 200);
  });
})();
