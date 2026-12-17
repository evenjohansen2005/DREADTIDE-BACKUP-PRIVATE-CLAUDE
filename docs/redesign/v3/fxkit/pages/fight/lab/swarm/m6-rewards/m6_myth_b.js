/* M6 REWARD MOMENTS: MYTHICAL REVEALS, part B. Same rules as part A: colour first, an honest climb, the world reacts, the pink before the item, the item on the hero. */
(function () {
  'use strict';
  var E = DJ, B = window.M6B, K6 = window.M6K, M = window.M6, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, disc = E.disc, pline = E.pline, ring = E.ring, px = E.px;
  var PK = M.PK, PKL = M.PKL, PKD = M.PKD, PKM = M.PKM, PKW = M.PKW, lay = M.lay;
  function idleP(g) { return { anim: 'idle', tick: Math.floor(g / 110) % 8, x: HX }; }
  function brace() { return { anim: 'crouch', tick: 0, x: HX - 1, sx: 1.03, sy: 0.97 }; }

  /* ================================================================ 6. HEARTBEAT */
  M.reg('heartbeat', { name: 'HEARTBEAT', cat: 'myth', rarity: 'mythical', item: 'BLOOMHEART FRUIT',
    idea: 'THE CLIMB IS A PULSE YOU FEEL: the drop beats like a heart; every beat it swells, steps up one colour and the edges of the screen close in (tunnel vision); the gaps between beats grow longer; then a long SILENCE in near darkness; the last beat is pink and blows the whole screen open.',
    weak: 'the vignette is four dark bars, not a round tunnel; the silence frame is mostly black by design and looks empty as a still', port: 'easy: the vignette = 4 dark frames sized per beat (or one pre-made ring sprite scaled); the orb swells by whole-number scale; dim = one dark frame' }, function () {
    var T = B.show({ name: 'heartbeat', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, LX0 = 152, LY = GY - 8;
    var BEATS = [[k + 700, 'rare'], [k + 1120, 'epic'], [k + 1640, 'legendary']], SIL = k + 1950, B4 = k + 2750;
    function at(g) { return M.dropAt(g, k, LX0, LY); }
    var rar = M.climbPlan(c, BEATS.concat([[B4, 'mythical']]), at);
    function pulse(g) { var p = 0; BEATS.concat([[k + 450, 'common'], [B4, 'mythical']]).forEach(function (b) { var a = g - b[0]; if (a < 0 || a > 300) return; var e = a < 50 ? a / 50 : 1 - (a - 50) / 250; p = Math.max(p, e); /* the double thump of a heart */ var a2 = a - 130; if (a2 > 0 && a2 < 160) p = Math.max(p, 0.6 * (a2 < 40 ? a2 / 40 : 1 - (a2 - 40) / 120)); }); return p; }
    function base(g) { return g < BEATS[0][0] ? 0 : g < BEATS[1][0] ? 0.22 : g < BEATS[2][0] ? 0.42 : g < SIL ? 0.6 : g < B4 ? 0.86 : 0; }
    c.dim = function (g) { return g >= B4 ? Math.max(0, 0.4 - (g - B4) / 1500) : Math.min(0.92, base(g) + 0.18 * pulse(g)); };
    T.over(k + 260, B4, function (g) { return g < BEATS[1][0] ? idleP(g) : brace(); }); T.over(B4, B4 + 1200, brace);
    BEATS.forEach(function (b, i) { c.fx.push({ type: 'ring', g0: b[0], x: LX0, y: GY + 1, r0: 6, r1: 30 + i * 14, th: 2, sq: 0.3, col: M.RC[b[1]], life: 320 }); c.shakes.push({ g: b[0], amp: 1 + i, dur: 110, dir: 'xy' }); });
    lay(T, 'front', k, B4, function (X, g) { var p = at(g), r = R(4 + 4 * pulse(g)), rr = rar(g); if (g > SIL) { X.fillStyle = M.RC[rr]; ring(X, p[0], p[1], r + 3, 1, 1, 1); } K6.orb(X, p[0], p[1], rr, g, { r: r, glow: false });
      if (g > k + 450) { var s = 1 + R(pulse(g) * 2); X.fillStyle = COL.ink; X.fillRect(R(p[0]) - 5 * s - 1, R(p[1]) - r - 9 * s, 1, 1); } });
    // tunnel vision: four dark bars close in on every beat (solid, alpha, no dither)
    lay(T, 'top', k + 400, B4 + 60, function (X, g) { var v = R(8 + 40 * base(g) + 16 * pulse(g)), vy = R(v * 0.56); X.save(); X.globalAlpha = 0.82; X.fillStyle = '#06040C'; X.fillRect(0, 0, W, vy); X.fillRect(0, H - vy, W, vy); X.fillRect(0, vy, v, H - 2 * vy); X.fillRect(W - v, vy, v, H - 2 * vy);
      X.globalAlpha = 0.5; X.fillRect(v, vy, 4, H - 2 * vy); X.fillRect(W - v - 4, vy, 4, H - 2 * vy); X.fillRect(v, vy, W - 2 * v, 3); X.fillRect(v, H - vy - 3, W - 2 * v, 3); X.restore(); });
    // the last beat
    c.flashes.push({ g0: B4, dur: 90, kind: 'invert', col: PK });
    c.stop(B4, 160); c.shakes.push({ g: B4, amp: 7, dur: 420, dir: 'xy' });
    c.fx.push({ type: 'ring', g0: B4, x: LX0, y: LY, r0: 8, r1: 120, th: 5, col: PK, col2: PKL, life: 520 });
    c.fx.push({ type: 'ring', g0: B4 + 90, x: LX0, y: GY + 1, r0: 8, r1: 90, th: 3, sq: 0.3, col: PKL, life: 420 });
    lay(T, 'top', B4, B4 + 600, function (X, g, a) { M.tint(X, PK, 0.45 * (1 - a / 600)); });
    lay(T, 'back', B4, B4 + 1150, function (X, g, a) { var y = lerp(LY, 58, eo(Math.min(1, a / 420))); M.rays(X, LX0, y, 10, 80, 14, g / 800, PKM, 0.12, PK); M.pool(X, LX0, 32, PK, 0.55); });
    lay(T, 'front', B4, B4 + 1100, function (X, g, a) { var y = lerp(LY, 58, eo(Math.min(1, a / 420))), sc = 3 + (Math.floor(a / 180) % 3 === 0 && a < 900 ? 0 : 0); M.fruit(X, LX0, y + R(Math.sin(a / 70) * 1), sc, g); });
    M.shout(c, B4 + 30, 'mythical', 'BLOOMHEART FRUIT');
    var END = M.finale(T, { g0: B4 + 1100, item: 'fruit', bite: true, from: function () { return [LX0, 58, 3]; } });
    c.dur = END;
    return T.done([k - 200, k + 500, BEATS[0][0] + 40, BEATS[0][0] + 250, BEATS[1][0] + 40, BEATS[2][0] + 40, BEATS[2][0] + 250, SIL + 200, SIL + 600, B4 + 5, B4 + 120, B4 + 500, B4 + 900, B4 + 1500, END - 60], B4 + 160);
  });

  /* ================================================================ 7. LANTERNS OUT */
  M.reg('lanterns_out', { name: 'LANTERNS OUT', cat: 'myth', rarity: 'mythical', item: 'STARWARD COMPASS',
    idea: 'THE CREW HOLDS ITS BREATH: three mates at the rail spot the drop and lean in; every colour step blows out one lantern and the deck goes darker, until the drop is the only light; then it turns pink and relights every lantern PINK at once, the mates jump and cheer lit in pink: witnesses make it status.',
    weak: 'the mates are half size at the rail and partly behind the lanterns; the pink lanterns are small (the pools of light do the work)', port: 'easy: lantern frames (lit, out, pink) swapped; mates are pre-halved sprites; dim = one dark frame; pools are flat ellipse sprites' }, function () {
    var T = B.show({ name: 'lanterns_out', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, LX0 = 150, LY = GY - 6, LXS = K6.M6 ? [] : B.LX;
    var O = [k + 750, k + 1100, k + 1450], PKT = k + 2200, GIVE = PKT + 1000;
    function at(g) { return M.dropAt(g, k, LX0, LY); }
    var rar = M.climbPlan(c, [[O[0], 'rare'], [O[1], 'epic'], [O[2], 'legendary'], [PKT, 'mythical']], at);
    c.lit = function (g) { return [g < O[2] ? 1 : 0, g < O[1] ? 1 : 0, g < O[0] ? 1 : 0]; };
    c.dim = function (g) { return g < O[0] ? 0 : g < O[1] ? 0.25 : g < O[2] ? 0.45 : g < PKT ? 0.7 : g < PKT + 600 ? 0.3 : 0.2; };
    T.over(k + 260, PKT, function (g) { return g < O[1] ? idleP(g) : brace(); }); T.over(PKT, GIVE, idleP);
    var MATES = [['wren', 170, true], ['oro', 206, true], ['pim', 232, true]];
    K6.rail(T, MATES, function (id, g, b) { var i = MATES.findIndex(function (m) { return m[0] === id; }), a = g - k;
      if (a < 250 + i * 60) return b;
      if (g < PKT) return { anim: 'crouch', tick: 0, x: b.x - 2, flip: true, sx: 1, sy: 1 };
      var a2 = g - PKT - i * 70; if (a2 < 0) return { anim: 'crouch', tick: 0, x: b.x - 2, flip: true };
      var hop = a2 < 600 ? Math.abs(Math.sin(a2 / 600 * Math.PI * 2)) * 8 : 0; return { anim: 'victory', tick: Math.min(5, Math.floor(a2 / 70)), x: b.x, y: K6.RY - R(hop), ground: K6.RY, flip: true, outline: a2 < 900 ? PK : null }; });
    lay(T, 'front', k + 250, k + 650, function (X, g, a) { MATES.forEach(function (m, i) { if (a < i * 60) return; var p = K6.manc(m[0], { anim: 'idle', tick: 0, x: m[1], flip: true }).head; K6.bang(X, p[0], p[1] - 8, a - i * 60, COL.gold); }); });
    // a puff of smoke from each lantern as it goes out
    O.forEach(function (o, i) { var lx = B.LX[2 - i]; c.fx.push({ type: 'puff', g0: o, x: lx, y: 90, n: 6, seed: o, r: 10, life: 500, cols: ['#5A5068', '#857A92'] }); });
    lay(T, 'front', k, PKT + 60, function (X, g) { var p = at(g), tr = g > O[2] + 300 ? (Math.floor(g / 30) & 1 ? 1 : -1) : 0, rr = rar(g); if (g >= O[2]) { X.fillStyle = M.RC[rr]; ring(X, p[0], p[1], 9 + (Math.floor(g / 100) & 1), 1, 1, 1); M.pool(X, p[0], 16, M.RC[rr], 0.5); } K6.orb(X, p[0] + tr, p[1], rr, g, { r: 5 }); });
    // relit PINK: the lanterns, their pools on the deck, the moon tinted
    lay(T, 'back', PKT, 99999, function (X, g, a) { B.LX.forEach(function (x, i) { var on = a > i * 50; if (!on) return; M.pool(X, x, 22, PK, 0.45); X.save(); X.globalAlpha = 0.35; X.fillStyle = PK; disc(X, x, 97, 8, 1); X.restore(); X.fillStyle = COL.ink; X.fillRect(x - 3, 93, 7, 8); X.fillStyle = PK; X.fillRect(x - 2, 94, 5, 6); X.fillStyle = PKW; X.fillRect(x - 1, 95, 3, 3); X.fillStyle = COL.goldD; X.fillRect(x - 3, 92, 7, 2); if (a - i * 50 < 200) { X.fillStyle = PKL; ring(X, x, 97, R(6 + (a - i * 50) / 12), 1, 1, 1); } }); });
    lay(T, 'top', PKT, PKT + 700, function (X, g, a) { M.tint(X, PK, 0.4 * (1 - a / 700)); });
    c.stop(PKT, 140); c.shakes.push({ g: PKT, amp: 5, dur: 300, dir: 'xy' });
    c.fx.push({ type: 'ring', g0: PKT, x: LX0, y: LY, r0: 8, r1: 110, th: 4, col: PK, col2: PKL, life: 480 });
    lay(T, 'back', PKT, GIVE, function (X, g, a) { var y = lerp(LY, 60, eo(Math.min(1, a / 420))); M.rays(X, LX0, y, 10, 70, 12, g / 800, PKM, 0.12, PK); });
    lay(T, 'front', PKT, GIVE, function (X, g, a) { var y = lerp(LY, 60, eo(Math.min(1, a / 420))); M.compass(X, LX0, y + R(Math.sin(a / 160)), 3, g); });
    M.shout(c, PKT + 30, 'mythical', 'STARWARD COMPASS');
    var END = M.finale(T, { g0: GIVE, item: 'compass', from: function () { return [LX0, 60, 3]; } });
    c.dur = END;
    return T.done([k - 200, k + 400, O[0] + 60, O[1] + 60, O[2] + 60, O[2] + 500, PKT - 100, PKT + 40, PKT + 300, PKT + 700, GIVE + 300, GIVE + 800, END - 60], O[2] + 500);
  });

  /* ================================================================ 8. CARD FLIP */
  M.reg('card_flip', { name: 'THE WORLD FLIPS', cat: 'myth', rarity: 'mythical', item: 'UNDERTOW TRIDENT',
    idea: 'THE GAME ITSELF IS A CARD: the drop climbs to gold and trembles; then the WHOLE SCREEN (deck, sea, counter) turns over like a trading card; on its back is the mythical card: pink rays, a gold frame, the trident huge; it holds, then turns back to the deck where the hero is already holding the trident.',
    weak: 'the card back is a flat poster (no hero on it); the turn is a width squash with no perspective; a stranger may read the card as a menu', port: 'easy in Roblox: the world lives in one frame whose width is tweened to 0 and back (a classic card flip); the card face is one pre-made image + a rays sprite' }, function () {
    var T = B.show({ name: 'card_flip', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, LX0 = 152, LY = GY - 6;
    var F1 = k + 1450, FL = 280, HOLD = 1100, F2 = F1 + FL + HOLD;
    function at(g) { return M.dropAt(g, k, LX0, LY); }
    var rar = M.climbPlan(c, [[k + 600, 'rare'], [k + 850, 'epic'], [k + 1100, 'legendary']], at);
    c.dim = function (g) { return g < k + 850 ? 0 : g < F1 ? 0.45 : 0; };
    T.over(k + 260, F1, function (g) { return g < k + 850 ? idleP(g) : brace(); });
    lay(T, 'front', k, F1 + 140, function (X, g) { var p = at(g), tr = g > k + 1200 ? (Math.floor(g / 30) & 1 ? 1 : -1) : 0; K6.orb(X, p[0] + tr, p[1], rar(g), g, { r: 5 }); });
    // the hero gets the trident while the card is up (hidden), so the deck comes back with it in his hand
    var END = M.finale(T, { g0: F2 + FL / 2 - 330, item: 'trident', from: function () { return [HX, 40, 2]; } });
    var snap = document.createElement('canvas'), card = document.createElement('canvas'); snap.width = card.width = W; snap.height = card.height = H; var sx = snap.getContext('2d'), cx = card.getContext('2d'); sx.imageSmoothingEnabled = cx.imageSmoothingEnabled = false;
    function face(g) { var X = cx; X.fillStyle = PKD; X.fillRect(0, 0, W, H); M.rays(X, 128, 74, 8, 200, 16, g / 1200, '#9A1040', 0.1, PKM);
      X.fillStyle = COL.ink; X.fillRect(0, 0, W, 6); X.fillRect(0, H - 6, W, 6); X.fillRect(0, 0, 6, H); X.fillRect(W - 6, 0, 6, H);
      X.fillStyle = COL.gold; X.fillRect(2, 2, W - 4, 2); X.fillRect(2, H - 4, W - 4, 2); X.fillRect(2, 2, 2, H - 4); X.fillRect(W - 4, 2, 2, H - 4);
      X.fillStyle = PK; X.fillRect(7, 7, W - 14, 1); X.fillRect(7, H - 8, W - 14, 1); X.fillRect(7, 7, 1, H - 14); X.fillRect(W - 8, 7, 1, H - 14);
      [[10, 10], [W - 11, 10], [10, H - 11], [W - 11, H - 11]].forEach(function (p) { M.ellI(X, p[0], p[1], 3, 3, PK); X.fillStyle = PKW; X.fillRect(p[0] - 1, p[1] - 1, 1, 1); });
      X.fillStyle = PKM; M.ellF(X, 128, 126, 46, 6, '#5A0820'); M.ellF(X, 128, 126, 30, 4, PKM);
      M.trident(X, 128, 98 + R(Math.sin(g / 200) * 2), 3);
      var r9 = rng(Math.floor(g / 90)); X.fillStyle = PKW; for (var i = 0; i < 14; i++) { var x = 12 + r9() * (W - 24), y = 12 + r9() * (H - 24); X.fillRect(R(x), R(y), 1, 1); if (i < 4) { X.fillRect(R(x) - 1, R(y), 3, 1); X.fillRect(R(x), R(y) - 1, 1, 3); } } }
    lay(T, 'top', F1, F2 + FL, function (X, g) { var a = g - F1, showCard, w;
      if (a < FL) { var u = a / FL; w = Math.abs(Math.cos(u * Math.PI)); showCard = u >= 0.5; }
      else if (g < F2) { w = 1; showCard = true; }
      else { var u2 = (g - F2) / FL; w = Math.abs(Math.cos(u2 * Math.PI)); showCard = u2 < 0.5; }
      var src; if (showCard) { face(g); src = card; } else { sx.clearRect(0, 0, W, H); sx.drawImage(X.canvas, 0, 0); src = snap; }
      var ww = Math.max(1, R(W * w)), hh = R(H * (1 - 0.08 * (1 - w)));
      X.fillStyle = '#06040C'; X.fillRect(0, 0, W, H); if (w < 1) { X.fillStyle = '#140C1C'; for (var i = 0; i < 18; i++) X.fillRect((i * 37) % W, (i * 23) % H, 1, 1); }
      X.drawImage(src, 0, 0, W, H, R(W / 2 - ww / 2), R((H - hh) / 2), ww, hh);
      if (w < 0.1) { X.fillStyle = COL.gold; X.fillRect(R(W / 2 - ww / 2) - 1, R((H - hh) / 2), Math.max(2, ww + 2), hh); } });
    c.shakes.push({ g: F1 + FL, amp: 4, dur: 240, dir: 'xy' }); c.stop(F1 + FL, 120);
    M.shout(c, F1 + FL + 20, 'mythical', 'UNDERTOW TRIDENT');
    c.dur = Math.max(END, F2 + FL + 600);
    return T.done([k - 200, k + 400, k + 650, k + 900, k + 1250, F1 + 70, F1 + 130, F1 + 200, F1 + FL + 60, F1 + FL + 400, F2 + 70, F2 + 200, F2 + FL + 40, F2 + FL + 400, c.dur - 60], F1 + FL + 300);
  });

  /* ================================================================ 9. CONSTELLATION */
  M.reg('constellation', { name: 'CONSTELLATION', cat: 'myth', rarity: 'mythical', item: 'DAWNSPLITTER',
    idea: 'THE SKY DRAWS THE PRIZE: night falls, the drop floats up and becomes a star; star after star lights and lines join them; the colour of the new stars climbs (white, blue, purple, gold) and you start to see a giant BLADE across the sky; a long gap before the last star; it is pink: the whole drawing turns pink and the stars become steel.',
    weak: 'lines are 1 px until the pink turn; the blade drawing needs most of the stars before it reads', port: 'easy: star sprites appear on a timer; lines = thin stretched sprites rotated; the final blade one sprite' }, function () {
    var T = B.show({ name: 'constellation', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, OX = 190;
    var S = [[150, 10], [158, 24], [161, 42], [159, 62], [174, 66], [126, 66], [141, 62], [139, 42], [142, 24], [150, 68], [150, 82], [150, 92]].map(function (p) { return [R(190 + (p[0] - 150) * 1.3), R(22 + (p[1] - 10) * 1.05)]; });
    var LINES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0], [9, 10], [10, 11]];
    var COLS = ['common', 'common', 'common', 'rare', 'rare', 'rare', 'epic', 'epic', 'epic', 'legendary', 'legendary', 'mythical'];
    var S0 = k + 800, ST = 150, TS = S.map(function (p, i) { return i < 11 ? S0 + i * ST : S0 + 10 * ST + 650; }), PKT = TS[11], STEEL = PKT + 750, GIVE = STEEL + 450;
    c.bg = function (g) { return g >= k + 250 ? 'night' : 'deck'; };
    c.dim = function (g) { return g < k + 250 ? 0 : g < PKT ? Math.min(0.5, (g - k - 250) / 500 * 0.5) : Math.max(0.15, 0.5 - (g - PKT) / 2000); };
    c.moon = function () { return { hide: true }; };
    T.over(k + 260, GIVE, function (g) { return { anim: 'idle', tick: g > PKT ? Math.floor(g / 110) % 8 : 0, x: HX }; });
    function orbP(g) { var q = eo(clamp((g - k) / 780, 0, 1)); return [lerp(FX - 4, S[0][0], q), lerp(GY - 30, S[0][1] + 10, q)]; }
    lay(T, 'front', k, S0, function (X, g) { var p = orbP(g); K6.orb(X, p[0], p[1], 'common', g, { r: 3 }); });
    function colOf(i, g) { return g >= PKT ? 'mythical' : COLS[i]; }
    lay(T, 'back', S0, STEEL + 200, function (X, g) { var pk = g >= PKT, fade = g > STEEL ? (Math.floor(g / 40) & 1) : 0; if (fade) return;
      LINES.forEach(function (l) { var t0 = Math.max(TS[l[0]], TS[l[1]]); if (g < t0) return; var q = clamp((g - t0) / 120, 0, 1), a = S[l[0]], b = S[l[1]], bx = lerp(a[0], b[0], q), by = lerp(a[1], b[1], q);
        if (pk) { X.fillStyle = PKD; pline(X, a[0], a[1] + 1, bx, by + 1, 3); X.fillStyle = PK; pline(X, a[0], a[1], bx, by, 2); } else { X.fillStyle = M.RL[COLS[l[1]]]; pline(X, a[0], a[1], bx, by, 1); } });
      S.forEach(function (p, i) { if (g < TS[i]) return; var a = g - TS[i], rr = colOf(i, g), big = a < 120 ? 3 : (Math.floor(g / 160 + i) % 5 === 0 ? 2 : 1) + (pk ? 1 : 0), col = M.RC[rr];
        X.fillStyle = COL.ink; X.fillRect(p[0] - big - 1, p[1] - 1, 2 * big + 3, 3); X.fillRect(p[0] - 1, p[1] - big - 1, 3, 2 * big + 3);
        X.fillStyle = col; X.fillRect(p[0] - big, p[1], 2 * big + 1, 1); X.fillRect(p[0], p[1] - big, 1, 2 * big + 1); X.fillStyle = M.RL[rr]; X.fillRect(p[0], p[1], 1, 1); });
      if (g > TS[10] + 150 && g < PKT) { var b = S[11], on = Math.floor(g / 120) & 1; if (on) { X.fillStyle = COL.pale; X.fillRect(b[0], b[1], 1, 1); } } });
    S.forEach(function (p, i) { if (i === 0) return; if (i === 3 || i === 6 || i === 9 || i === 11) { var r = COLS[i]; c.fx.push({ type: 'ring', g0: TS[i], x: p[0], y: p[1], r0: 2, r1: i === 11 ? 30 : 10, th: 2, col: M.RC[r], col2: M.RL[r], life: 300 }); } });
    c.fx.push({ type: 'ring', g0: S0, x: S[0][0], y: S[0][1], r0: 2, r1: 12, th: 2, col: COL.pale, life: 260 });
    lay(T, 'top', PKT, PKT + 600, function (X, g, a) { M.tint(X, PK, 0.35 * (1 - a / 600)); });
    c.stop(PKT, 150); c.shakes.push({ g: PKT, amp: 4, dur: 300, dir: 'xy' });
    M.shout(c, PKT + 30, 'mythical', 'DAWNSPLITTER', 24);
    // the stars become steel: a flash along the drawing, then the real blade, big, where the drawing was
    c.fx.push({ type: 'star', g0: STEEL, x: OX, y: 54, L: 30, col: PKW, life: 160 });
    lay(T, 'back', STEEL, GIVE, function (X, g, a) { M.rays(X, OX, 54, 8, 70, 12, g / 900, PKM, 0.1, PK); });
    lay(T, 'front', STEEL, GIVE, function (X, g, a) { M.blade(X, OX, 81 + R(Math.sin(a / 150)), 2, 1); });
    var END = M.finale(T, { g0: GIVE, item: 'blade', swing: true, from: function () { return [OX, 81 - 16, 2]; } });
    c.dur = END;
    return T.done([k - 200, k + 400, S0 + 100, TS[3] + 40, TS[6] + 40, TS[9] + 40, TS[10] + 300, PKT + 20, PKT + 300, PKT + 650, STEEL + 200, GIVE + 300, GIVE + 1000, END - 60], PKT + 260);
  });

  /* ================================================================ 10. THE EGG */
  M.reg('egg_hatch', { name: 'THE EGG HATCHES', cat: 'myth', rarity: 'mythical', item: 'TIDE WYRMLING',
    idea: 'THE REWARD IS ALIVE: the foe drops a plain egg; it rocks; each crack leaks light of the next colour (blue, purple, gold) and it hops; it rocks harder; it bursts pink and a baby sea wyrm uncoils, flies one loop around the hero and curls up on his shoulder, where it stays.',
    weak: 'the wyrm is small at the shoulder (8 px tall); its loop crosses the hero\'s body twice (split into behind/in front, but busy for a moment)', port: 'easy: egg frames (whole, crack 1/2/3, halves), light-leak ray sprites per colour, the wyrm as a 4-frame swim sheet on a path; behind/in front = two z-index values' }, function () {
    var T = B.show({ name: 'egg_hatch', reel: 'stand', victAfter: 99999, dur: 9000 }), c = T.c, k = T.kill, EX = 150;
    var CK = [[k + 900, 'rare'], [k + 1350, 'epic'], [k + 1800, 'legendary']], BURST = k + 2450, UP = BURST + 450, LOOP = UP + 900, PERCH = LOOP, END0 = PERCH + 1000;
    function eggP(g) { var q = clamp((g - k - 20) / 420, 0, 1); if (q < 1) return [lerp(FX - 4, EX, q), lerp(GY - 30, GY, q) - Math.sin(Math.PI * q) * 24, 0];
      var a = g - k - 440, rock = 0, hop = 0; if (a > 300) rock = Math.sin(a / (g > CK[2][0] ? 45 : 90)) * (g > CK[2][0] + 100 ? 2 : 1); CK.forEach(function (ck) { var b = g - ck[0]; if (b >= 0 && b < 160) hop = Math.sin(Math.PI * b / 160) * 5; }); return [EX + R(rock), GY - R(hop), rock]; }
    var rar = M.climbPlan(c, CK, function (g) { var p = eggP(g); return [p[0], p[1] - 10]; });
    c.dim = function (g) { return g < CK[0][0] ? 0 : g < BURST ? Math.min(0.6, 0.2 + 0.15 * (rar(g) === 'rare' ? 0 : rar(g) === 'epic' ? 1 : 2.6)) : Math.max(0, 0.5 - (g - BURST) / 1600); };
    T.over(k + 260, BURST + 600, function (g) { return g < CK[1][0] ? idleP(g) : brace(); }); T.over(BURST + 600, PERCH, idleP);
    var CR = [[[-3, -12], [-1, -9], [-3, -6], [0, -4]], [[2, -14], [4, -11], [2, -8], [5, -5], [3, -2]], [[-5, -8], [-2, -7], [0, -10], [3, -9], [6, -11]]];
    function egg(X, g) { var p = eggP(g), x = p[0], y = p[1]; M.ellI(X, x, y - 12, 9, 12, '#EDE3CC'); M.ellF(X, x - 3, y - 16, 5, 6, '#FFF8E8'); X.fillStyle = '#B8AC90'; [[3, -6], [-4, -4], [2, -15], [-1, -2]].forEach(function (s) { X.fillRect(x + s[0], y + s[1], 2, 2); });
      CK.forEach(function (ck, i) { if (g < ck[0]) return; var col = M.RC[ck[1]], p2 = CR[i]; X.fillStyle = COL.ink; for (var j = 0; j < p2.length - 1; j++) pline(X, x + p2[j][0], y + p2[j][1], x + p2[j + 1][0], y + p2[j + 1][1], 1);
        X.fillStyle = col; for (j = 0; j < p2.length - 1; j++) pline(X, x + p2[j][0] + 1, y + p2[j][1], x + p2[j + 1][0] + 1, y + p2[j + 1][1], 1);
        var cur = rar(g); if (ck[1] === cur || i === CK.length - 1) { var mx = x + p2[1][0], my = y + p2[1][1], L = 10 + (Math.floor(g / 70) & 1) * 3 + i * 4; X.fillStyle = M.RC[cur]; [-2.4, -1.6, -0.8].forEach(function (an, q) { pline(X, mx, my, mx + Math.cos(an + i * 0.4) * L, my + Math.sin(an + i * 0.4) * L, 1); }); } }); }
    lay(T, 'front', k, BURST, function (X, g) { egg(X, g); if (g > CK[0][0]) M.pool(X, eggP(g)[0], 12 + 4 * K6.RORD.indexOf(rar(g)), M.RC[rar(g)], 0.45); });
    c.flashes.push({ g0: BURST, dur: 70, kind: 'invert', col: PK });
    c.stop(BURST, 160); c.shakes.push({ g: BURST, amp: 6, dur: 380, dir: 'xy' });
    c.fx.push({ type: 'ring', g0: BURST, x: EX, y: GY - 10, r0: 8, r1: 100, th: 4, col: PK, col2: PKL, life: 480 });
    c.fx.push({ type: 'parts', g0: BURST, x: EX, y: GY - 10, n: 18, seed: 5, spd: [90, 230], ang: [-3.0, -0.15], grav: 600, life: 800, cols: ['#EDE3CC', '#FFF8E8', '#B8AC90'], size: 2 });
    lay(T, 'front', BURST, BURST + 700, function (X, g, a) { var s = a / 1000; [-1, 1].forEach(function (d) { var x = EX + d * 70 * s, y = GY - 12 - 140 * s + 500 * s * s; if (y > GY - 2) y = GY - 2; B.inkPoly(X, [[x - d * 6, y - 6], [x + d * 6, y - 2], [x + d * 4, y + 6], [x - d * 5, y + 4]], '#EDE3CC'); }); });
    lay(T, 'top', BURST, BURST + 600, function (X, g, a) { M.tint(X, PK, 0.4 * (1 - a / 600)); });
    lay(T, 'back', BURST, UP + 300, function (X, g, a) { M.rays(X, EX, lerp(GY - 10, 60, eo(Math.min(1, a / 450))), 8, 70, 12, g / 800, PKM, 0.12, PK); M.pool(X, EX, 28, PK, 0.5); });
    M.shout(c, BURST + 30, 'mythical', 'TIDE WYRMLING');
    // it uncoils and rises, then loops around the hero (behind him on the far half), then perches on his shoulder
    function wP(g) { if (g < UP) { var q = eo(clamp((g - BURST) / 450, 0, 1)); return { x: EX, y: lerp(GY - 6, 60, q), s: 2, dir: -1, front: 1 }; }
      if (g < LOOP) { var u = (g - UP) / (LOOP - UP), th = -Math.PI / 2 + u * Math.PI * 2.2, cx = lerp(EX - 10, HX, eo(Math.min(1, u * 2))), rx = 34, ry = 16; var x = cx + Math.cos(th) * rx, y = GY - 44 + Math.sin(th) * ry - (1 - u) * 10; return { x: x, y: y, s: u < 0.15 ? 2 : 1, dir: Math.sin(th) > 0 ? 1 : -1, front: Math.sin(th) > 0 ? 1 : 0 }; }
      var an = T.anc(g); return { x: an.head[0] - 6, y: an.head[1] + 3, s: 1, dir: 1, front: 1, perch: 1 }; }
    function drawW(X, g, front) { if (g < BURST) return; var p = wP(g); if (!!p.front !== front) return; M.wyrm(X, p.x, p.y, p.s, g, p.dir, !!p.perch); }
    T.paint(function (X, g, t, L) { if (L === 'back') drawW(X, g, false); if (L === 'front') drawW(X, g, true); });
    T.over(PERCH, END0, function (g) { var a = g - PERCH; return { anim: 'victory', tick: clamp(Math.floor(a / 70), 0, 5), x: HX, outline: a < 360 ? PK : null }; });
    T.over(END0, 99999, idleP);
    c.fx.push({ type: 'ring', g0: PERCH, x: HX, y: GY - 30, r0: 6, r1: 40, th: 3, col: PK, col2: PKL, life: 360 });
    c.stop(PERCH, 80);
    M.book(T, END0, 'wyrm');
    B.coinsTo(c, PERCH + 200, HX + 6, GY - 40, 8, { gap: 35 });
    c.dur = END0 + 900;
    return T.done([k - 200, k + 500, CK[0][0] + 60, CK[1][0] + 60, CK[2][0] + 60, BURST - 200, BURST + 30, BURST + 250, UP + 100, UP + 350, UP + 600, PERCH + 200, END0 + 100, c.dur - 60], CK[2][0] + 300);
  });
})();
