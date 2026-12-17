/* M4 items C: MYTHICAL (the weapon is alive or is a power; each has its own cut-in) */
(function () {
  'use strict';
  var E = DJ, M4 = window.M4, A = window.M4ART, COL = E.COL, GY = E.GY, HX = E.HX, FX = E.FX, W = E.W, H = E.H, R = E.R, lerp = E.lerp, eo = E.eo, ei = E.ei, clamp = E.clamp, rng = E.rng, disc = E.disc, pline = E.pline, ring = E.ring, B = window.BEATS, K = M4.keys, D2R = Math.PI / 180;
  function rect(X, x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }
  function tipAt(ctx, def, g, L) { var st = ctx.wstate(g); return st ? M4.tip(def, st.x, st.y, st.ang, L, st.flip) : null; }
  function along(st, u, v) { var a = st.ang * D2R, k = M4.SCALE, f = st.flip ? -1 : 1; return { x: st.x + (Math.sin(a) * u + Math.cos(a) * v) * k * f, y: st.y + (-Math.cos(a) * u + Math.sin(a) * v) * k }; }
  var MY = { band: '#5A0A18', band2: '#A3202E', col: '#FF8070' };

  /* 25 WATCHING BLADE: the foe reacts BEFORE the hit */
  M4.make({ id: 'watcher', name: 'WATCHING BLADE', rarity: 'mythical', kind: 'living sword', idea: 'the weapon INTIMIDATES: an eye opens on the blade (own cut-in: the eye opens huge), looks around, finds the foe; the foe sweats and backs away BEFORE any hit; one red cut; the eye closes, satisfied', port: 'easy: eye = 2 lid states x 16 angles + 1 iris image moved 1 px; sweat = 2 drop images', foeX: FX + 18 }, A.watcher, function (ctx, k) {
    var f = ctx.f, c = ctx.c, CI = 200, LOOK = 260, FIND = 640, CUT = 1150, CLOSE = CUT + 420;
    var end = k.seq([[CUT - 70, k.pose('flurry_c', 1, HX - 6)], [70, M4.slide(HX - 6, FX + 30, CUT - 70, 70, 'dash', 0)], [CLOSE - CUT, k.pose('flurry_c', 1, FX + 30, { flip: false })], [300, function (g) { return B.hop(g, CLOSE, 300, FX + 30, HX, 16); }], [300, k.idle()]]);
    M4.cutin(ctx, CI, 620, A.watcher, { k: 3.4, gx: 40, gy: 64, ang: 90, fr: function (age) { return age < 260 ? 1 : 0; }, band: MY.band, band2: MY.band2, col: MY.col, text: 'IT IS LOOKING.',
      draw: function (L, age, dur, ix) { if (age < 260) return; var x = R(ix + 40 + 8.2 * 3.4), y = 30 + 64 - 1; L.fillStyle = '#A3202E'; L.fillRect(x - 3 + (age > 420 ? 3 : 0), y - 2, 6, 5); L.fillStyle = COL.ink; L.fillRect(x - 1 + (age > 420 ? 3 : 0), y - 1, 2, 3); } });
    M4.wpn(ctx, A.watcher, { ang: K([[0, 80], [CUT - 70, 88], [CUT, 90], [CLOSE, 100], [CLOSE + 300, 62]]), fr: function (g) { return g < LOOK || g > CLOSE ? 1 : 0; },
      idle: function (X, st, g) { if (g < LOOK || g > CLOSE) return; var e = along(st, 8.2, -0.2), fp = f.posAt(g), look = g < FIND ? Math.round(Math.sin(g / 80) * 2) : (fp.x > e.x ? 1 : -1) * 2; X.fillStyle = '#A3202E'; X.fillRect(R(e.x) - 1 + look, R(e.y) - 1, 3, 3); X.fillStyle = COL.ink; X.fillRect(R(e.x) + look, R(e.y), 1, 1); } });
    ctx.path(FIND + 80, CUT, function (g) { return { x: f.x + 10 * eo(clamp((g - FIND - 80) / 300, 0, 1)), y: GY, rot: 0 }; });
    ctx.foePose(function (g) { if (g > FIND + 40 && g < CUT) return { anim: 'hit', tick: 1, keep: 1 }; return null; });
    ctx.draw(FIND + 60, CUT - FIND - 60, function (X, a, u, g) { var p = f.posAt(g); for (var i = 0; i < 3; i++) { var q = ((a / 400) + i / 3) % 1, x = p.x - 14 + i * 7, y = GY - 58 + q * 14; X.fillStyle = COL.ink; X.fillRect(R(x) - 1, R(y) - 1, 3, 4); X.fillStyle = '#9FE8FF'; X.fillRect(R(x), R(y), 1, 2); } });
    c.word(FIND + 100, 'GULP', { x: 196, y: 34, size: 30, col: '#9FE8FF', sh: COL.ink, dur: 360 });
    ctx.fx({ type: 'line', g0: CUT - 10, x0: HX - 10, y0: GY - 30, x1: FX + 40, y1: GY - 34, w: 3, life: 300, col: '#FF2E63' });
    k.hit(CUT, { dmg: 666, size: 4, kb: 0, stop: 160, shake: 6, star: 0, sparks: 10, sparkCols: ['#FF2E63', '#FFB0C0'] }); k.hit(CUT + 220, { dmg: 0, kb: 0, star: 0, sparks: 0, kill: 1, death: 'shatter' }); f.death.inPlace = true; B.deathFx(c, f, CUT + 220, 'shatter');
    ctx.key(100, CI + 0.3, CI + 0.7, LOOK + 200, FIND + 150, FIND + 400, CUT, CUT + 230, CLOSE + 40); ctx.best = FIND + 200; return ctx.finish(end);
  });

  /* 26 SERPENT WHIP: the weapon has its own will */
  M4.make({ id: 'serpent', name: 'SERPENT WHIP', rarity: 'mythical', kind: 'living whip', idea: 'the weapon has its OWN WILL: the coiled sea serpent lifts its head before the hero moves, looks at him, flicks its tongue; then strikes in an S, wraps the foe in coils and flings him to the sky', foeX: FX + 20, port: 'medium: 20 segment images on a curve (like a chain) + 3 head frames' }, A.serpent, function (ctx, k) {
    var f = ctx.f, c = ctx.c, WAKE = 200, CI = 620, STR = 700, BITE = STR + 90, FL = BITE + 380, HOME = FL + 300, N = 20;
    var end = k.seq([[STR, k.idle()], [BITE - STR, k.pose('flurry_c', 0, HX + 2)], [FL - BITE, k.pose('crouch', 3, HX - 2)], [120, k.pose('flurry_a', 0, HX + 4)], [HOME - FL - 120 + 300, k.idle()]]);
    M4.cutin(ctx, CI, 480, A.serpent, { k: 3, gx: 30, gy: 70, ang: 90, band: '#0E4A54', band2: '#1A8A8A', col: '#A8F4E8', text: 'IT MOVES ON ITS OWN.', draw: function (L, age, dur, ix) { var hx = R(ix + 70), hy = 62; for (var i = 0; i < 14; i++) { var x = hx + i * 8, y = hy + Math.sin(i * 0.7 + age / 60) * 6; L.fillStyle = COL.ink; disc(L, x, y, 5, 1); L.fillStyle = i & 1 ? '#1A8A8A' : '#3CC8B8'; disc(L, x, y, 4, 1); } var x2 = hx + 120, y2 = hy + Math.sin(14 * 0.7 + age / 60) * 6; L.fillStyle = COL.ink; L.fillRect(x2 - 2, y2 - 7, 18, 13); L.fillStyle = '#3CC8B8'; L.fillRect(x2 - 1, y2 - 6, 16, 11); L.fillStyle = COL.gold; L.fillRect(x2 + 8, y2 - 4, 3, 3); L.fillStyle = COL.red; L.fillRect(x2 + 15, y2 + 1, 6, 1); } });
    M4.wpn(ctx, A.serpent, { ang: K([[0, 62], [STR, 80], [BITE, 90], [FL, 100], [FL + 120, 20], [HOME, 62]]), smear: false });
    function body(g) { var st = ctx.wstate(g); if (!st) return null; var b = along(st, 6.4, 0), pts = [], fp = f.posAt(g), tx = fp.x - 6, ty = GY - 34, i, q;
      for (i = 0; i <= N; i++) { q = i / N; var x, y;
        if (g < WAKE) { var an = q * 9; x = b.x + Math.cos(an) * (4 + q * 3); y = b.y + 4 + Math.sin(an) * 3; }
        else if (g < STR) { var lift = eo(clamp((g - WAKE) / 300, 0, 1)); x = b.x + Math.sin(q * 3 + g / 120) * 6 * q + q * 6; y = b.y - q * 34 * lift + Math.sin(q * 6) * 2; if (i === N) x -= 4 * lift; }
        else if (g < BITE) { var r = eo((g - STR) / (BITE - STR)); x = lerp(b.x, tx, q * r); y = lerp(b.y, ty, q * r) + Math.sin(q * Math.PI * 2) * 10 * (1 - r * 0.5); }
        else if (g < FL) { if (q < 0.55) { x = lerp(b.x, tx - 12, q / 0.55); y = lerp(b.y, ty, q / 0.55) + Math.sin(q * 9) * 2; } else { var an2 = (q - 0.55) / 0.45 * Math.PI * 5 + g / 90; x = tx + Math.cos(an2) * 9; y = ty - 6 + ((q - 0.55) / 0.45) * 26 + Math.sin(an2) * 3; } }
        else { var r2 = eo(clamp((g - FL) / (HOME - FL), 0, 1)); var x2 = lerp(tx, b.x + q * 4, r2), y2 = lerp(ty - 40, b.y + 4, r2); x = lerp(b.x, x2, q); y = lerp(b.y, y2, q) - Math.sin(q * Math.PI) * 20 * (1 - r2); }
        pts.push([x, y]); } return pts; }
    ctx.paint(function (X, g, t, layer) { if (layer !== 'front') return; var P = body(g); if (!P) return; var i; for (i = 0; i < P.length - 1; i++) { var w = R(2 + (i / N) * 2); X.fillStyle = COL.ink; pline(X, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w + 2); } for (i = 0; i < P.length - 1; i++) { var w2 = R(2 + (i / N) * 2); X.fillStyle = '#1A8A8A'; pline(X, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w2); X.fillStyle = '#3CC8B8'; pline(X, P[i][0], P[i][1] - 1, P[i + 1][0], P[i + 1][1] - 1, Math.max(1, w2 - 2)); if (i % 3 === 0) { X.fillStyle = '#A8F4E8'; X.fillRect(R(P[i][0]), R(P[i][1]) + 1, 1, 1); } }
      var hd = P[N], nb = P[N - 1], dir = hd[0] >= nb[0] ? 1 : -1, x = R(hd[0]), y = R(hd[1]); if (g > WAKE && g < STR) dir = -1; rect(X, x - 4, y - 4, 10, 8, COL.ink); rect(X, x - 3, y - 3, 8, 6, '#3CC8B8'); rect(X, x - 3, y + 1, 8, 2, '#A8F4E8'); rect(X, dir > 0 ? x + 1 : x - 1, y - 2, 2, 2, COL.gold); if ((Math.floor(g / 160) & 1) && g < STR) { rect(X, dir > 0 ? x + 5 : x - 7, y + 1, 3, 1, COL.red); } if (g >= STR && g < BITE + 60) { rect(X, dir > 0 ? x + 4 : x - 5, y - 3, 2, 2, COL.white); } });
    k.hit(BITE, { dmg: 0, kb: 0, stop: 80, star: 9, sparks: 4, sparkCols: ['#3CC8B8', COL.pale] }); ctx.foePose(function (g) { return g > BITE && g < FL ? { anim: 'hit', tick: 2, keep: 1 } : null; });
    k.hit(FL, { dmg: 777, size: 4, kb: 0, stop: 140, shake: 6, star: 12, kill: 1, launch: [60, -520, 14], death: 'star' }); B.deathFx(c, f, FL, 'star');
    c.word(WAKE + 220, 'HSSS', { x: 70, y: 40, size: 30, col: '#A8F4E8', sh: '#0E4A54', dur: 380 });
    ctx.key(100, WAKE + 250, WAKE + 400, CI + 0.4, STR + 40, BITE + 10, BITE + 250, FL, FL + 200); ctx.best = BITE + 220; return ctx.finish(end);
  });

  /* 27 COMET FLAIL: the flail head is borrowed from the sky */
  M4.make({ id: 'comet', name: 'COMET FLAIL', rarity: 'mythical', kind: 'sky flail', idea: 'the flail head is BORROWED FROM THE SKY: he raises an empty chain, a comet streaks down and catches on it; he whirls the burning comet (the deck glows ember), slams a crater, then lets the comet fly home to the sky', port: 'medium: comet = 3-frame fire sheet + trail images; crater = deck dent images; ember palette' }, A.comet, function (ctx, k) {
    var f = ctx.f, c = ctx.c, UP = 180, FALL = 360, CATCH = 640, CI = 700, SL = 1400, HOME = SL + 360;
    var end = k.seq([[UP, k.idle()], [CATCH - UP, k.pose('victory', 1, HX - 4)], [SL - CATCH - 120, k.pose('victory', 2, HX - 4)], [60, k.pose('downslash', 0, HX)], [300, k.pose('downslash', 4, HX + 8)], [HOME - SL + 360, k.pose('victory', 1, HX)]]);
    M4.cutin(ctx, CI, 520, A.comet, { k: 3, gx: 34, gy: 92, ang: 20, band: '#7A1622', band2: '#E8402C', col: COL.gold, text: 'CAUGHT A COMET.', draw: function (L, age, dur, ix) { var x = R(ix + 150), y = 50; for (var i = 0; i < 8; i++) { L.fillStyle = i < 3 ? COL.gold : i < 6 ? COL.orange : COL.redD; disc(L, x - i * 9, y + i * 3, 9 - i, 1); } L.fillStyle = COL.pale; disc(L, x, y, 6, 1); L.fillStyle = COL.white; disc(L, x - 1, y - 1, 3, 1); } });
    c.bg = function (g) { return g > CATCH && g < HOME ? 'ember' : 'deck'; };
    M4.wpn(ctx, A.comet, { ang: K([[0, 62], [UP, 0], [SL - 60, 0], [SL, 330], [SL + 40, 150, 'cw'], [SL + 360, 160], [HOME + 200, 0]]) });
    function head(g) { var st = ctx.wstate(g); if (!st) return null; var b = along(st, 5, 0);
      if (g < FALL) return { chain: [b.x, b.y, b.x + 2, -10], x: null };
      if (g < CATCH) { var q = (g - FALL) / (CATCH - FALL); return { chain: [b.x, b.y, b.x + 2, -10], x: lerp(W + 30, b.x + 2, ei(q)), y: lerp(-30, b.y - 50, ei(q)), tail: [1, -0.5] }; }
      if (g < SL - 60) { var an = (g - CATCH) / 1000 * 2 * Math.PI * (1 + (g - CATCH) / 500), r = 24; return { x: b.x + Math.cos(an) * r, y: b.y - 18 + Math.sin(an) * r * 0.45, chain: null, tail: [-Math.sin(an), Math.cos(an) * 0.45] }; }
      if (g < SL + 40) { var q2 = (g - SL + 60) / 100; return { x: lerp(b.x - 20, f.x - 8, eo(q2)), y: lerp(b.y - 40, GY - 8, eo(q2)), tail: [-1, -1] }; }
      if (g < SL + 200) return { x: f.x - 8, y: GY - 8 };
      if (g < HOME) { var q3 = (g - SL - 200) / (HOME - SL - 200); return { x: lerp(f.x - 8, W + 40, ei(q3)), y: lerp(GY - 8, -40, ei(q3)), tail: [-1, 0.6] }; }
      return { chain: [b.x, b.y, b.x + 2, -10], x: null }; }
    ctx.paint(function (X, g, t, layer) { if (layer !== 'front') return; var h = head(g); if (!h) return; var st = ctx.wstate(g), b = along(st, 5, 0);
      if (h.x !== null && g < SL + 200) { var n = Math.floor(Math.hypot(h.x - b.x, h.y - b.y) / 3); for (var i = 1; i < n; i++) { X.fillStyle = i & 1 ? '#9AA6B8' : '#4A5468'; X.fillRect(R(lerp(b.x, h.x, i / n)), R(lerp(b.y, h.y, i / n)), 2, 2); } }
      else if (h.chain) { X.fillStyle = '#4A5468'; for (var y = R(b.y); y > -10; y -= 3) X.fillRect(R(b.x), y, 2, 2); }
      if (h.x === null) return; var tl = h.tail || [0, 0]; for (var j = 7; j >= 0; j--) { X.fillStyle = j < 2 ? COL.gold : j < 5 ? COL.orange : COL.redD; disc(X, h.x + tl[0] * j * 5, h.y + tl[1] * j * 5, Math.max(1, 6 - j * 0.7), 1); } X.fillStyle = COL.pale; disc(X, h.x, h.y, 4, 1); X.fillStyle = COL.white; X.fillRect(R(h.x) - 1, R(h.y) - 2, 2, 2); });
    ctx.paint(function (X, g, t, layer) { if (layer !== 'back' || g < CATCH || g > HOME) return; M4.pool(X, HX, GY + 2, 40, '#A83A1C', '#E8402C'); });
    k.hit(SL + 30, { dmg: 999, size: 4, kb: 0, stop: 180, shake: 8, dir: 'xy', star: 16, sparks: 20, sparkCols: [COL.gold, COL.orange, COL.pale], kill: 1, launch: [200, -480, 12], death: 'star' }); B.deathFx(c, f, SL + 30, 'star');
    ctx.fx({ type: 'pillar', g0: SL + 40, x: f.x - 8, w: 18, h: 70, life: 420, cols: [COL.redD, COL.orange, COL.gold, COL.pale] }); ctx.fx({ type: 'crack', g0: SL + 40, x: f.x - 8, n: 7, r: 40, life: 900, seed: 3, glow: COL.orange }); B.boom(c, SL + 40, f.x - 8, GY - 6, { r: 50 });
    ctx.key(100, FALL + 120, CATCH - 20, CI + 0.4, CATCH + 400, SL - 30, SL + 30, SL + 120, HOME - 100); ctx.best = CATCH + 420; return ctx.finish(end);
  });

  /* 28 SHADOW SPEAR: the shadow is the weapon */
  M4.make({ id: 'shadowspear', name: 'SHADOW SPEAR', rarity: 'mythical', kind: 'spear with a living shadow', idea: 'the attack happens ON THE FLOOR: the thrust falls short on purpose; his shadow keeps going: a dark tentacle runs along the deck, grips the foe\'s shadow and drags him down through the planks', foeX: FX + 24, port: 'easy: tentacle = 6 dark segment images on the deck line; sink = the existing sink death' }, A.shadowspear, function (ctx, k) {
    var f = ctx.f, c = ctx.c, TH = 380, RUN = TH + 120, GRAB = RUN + 300, CI = GRAB + 40, SINK = GRAB + 420;
    var end = k.seq([[TH - 60, k.idle()], [60, k.pose('crouch', 3, HX - 2)], [SINK - TH, k.pose('flurry_c', 1, HX + 6)], [700, k.idle()]]);
    M4.cutin(ctx, CI, 480, A.shadowspear, { k: 3, gx: 24, gy: 66, ang: 90, bg: '#05030A', band: '#140C1C', band2: '#3A2234', col: '#FF2E63', text: 'IT WAS THE SHADOW.', draw: function (L, age, dur, ix) { for (var i = 0; i < 24; i++) { var x = R(ix + 120 + i * 5), y = R(96 + Math.sin(i * 0.5 + age / 50) * 3); L.fillStyle = '#05030A'; L.fillRect(x, y - 3 + i / 8, 5, 6 - i / 5); } } });
    M4.wpn(ctx, A.shadowspear, { ang: K([[0, 62], [TH - 60, 70], [TH, 90]]) });
    c.dim = function (g) { return g > TH && g < SINK + 300 ? 0.25 : 0; };
    ctx.paint(function (X, g, t, layer) { if (layer !== 'back') return; var hx = HX + 4, L = 0, fp = f.posAt(g), tx = fp.x - 8;
      X.fillStyle = 'rgba(8,4,16,0.75)'; X.fillRect(hx - 12, GY + 1, 26, 3); if (g < RUN) return; L = g < GRAB ? eo((g - RUN) / (GRAB - RUN)) * (tx - hx) : (tx - hx) * (g < SINK ? 1 : Math.max(0, 1 - (g - SINK) / 300));
      for (var x = 0; x < L; x++) { var th = 3 + Math.sin(x / 5 + g / 60) * 1.4 - x / (tx - hx + 1) * 1.6; X.fillStyle = '#05030A'; X.fillRect(R(hx + x), GY + 1, 1, R(th) + 1); X.fillStyle = '#FF2E63'; X.fillRect(R(hx + x), GY, 1, 1); if (x % 7 === 3) { X.fillStyle = '#5A0A18'; X.fillRect(R(hx + x), GY + 2, 1, 1); } }
      if (g >= GRAB && g < SINK + 200) { X.fillStyle = '#05030A'; for (var a = 0; a < 6.28; a += 0.3) X.fillRect(R(tx + Math.cos(a + g / 80) * 7), R(GY - 2 + Math.sin(a) * 2), 2, 2); X.fillRect(R(tx - 2), GY - 8, 3, 8); } });
    ctx.draw(TH, 120, function (X, a) { X.fillStyle = COL.pale; X.fillRect(HX + 52, GY - 30, 3, 1); X.fillRect(HX + 50, GY - 34, 1, 2); });
    c.word(TH + 40, '...MISS?', { x: 190, y: 40, size: 28, col: COL.pale, sh: COL.ink, dur: 380 });
    k.hit(GRAB, { dmg: 0, kb: 0, stop: 90, star: 0, sparks: 6, sy: 28, sparkCols: ['#5A0A18', '#FF2E63'] }); ctx.foePose(function (g) { return g > GRAB && g < SINK ? { anim: 'hit', tick: 1, dx: (Math.floor(g / 30) & 1) ? 1 : -1, keep: 1 } : null; });
    k.hit(SINK, { dmg: 808, size: 4, kb: 0, stop: 120, shake: 5, star: 0, sparks: 0, kill: 1, death: 'sink' }); f.death.inPlace = false;
    ctx.key(100, TH + 30, TH + 160, RUN + 150, GRAB, CI + 0.4, GRAB + 200, SINK + 100, SINK + 300); ctx.best = GRAB + 60; return ctx.finish(end);
  });

  /* 29 AURORA GLAIVE: the weapon paints the sky */
  M4.make({ id: 'aurora', name: 'AURORA GLAIVE', rarity: 'mythical', kind: 'sky-painting glaive', idea: 'the weapon PAINTS THE SKY: each of three swings hangs a curtain of aurora across the night; then the curtains drop like a sheet over the foe and he dissolves into their colours', port: 'medium: 3 curtain images (vertical bands) slid and stretched; night palette; foe = shatter', noBackBarrels: 0 }, A.aurora, function (ctx, k) {
    var f = ctx.f, c = ctx.c, S1 = 300, S2 = 560, S3 = 820, CI = 1000, DROP = 1080;
    var end = k.seq([[S1 - 60, k.idle()], [60, k.pose('crouch', 0, HX)], [200, k.pose('flurry_a', 0, HX + 4)], [60, k.pose('flurry_b', 0, HX + 6)], [200, k.pose('flurry_b', 1, HX + 6)], [60, k.pose('downslash', 0, HX + 2)], [DROP - S3 + 100, k.pose('victory', 1, HX + 2)], [700, k.idle()]]);
    c.bg = function (g) { return g > S1 - 40 && g < DROP + 900 ? 'night' : 'deck'; };
    M4.wpn(ctx, A.aurora, { ang: K([[0, 62], [S1 - 60, 280], [S1 + 40, 20, 'cw'], [S2 - 60, 30], [S2 + 40, 150, 'cw'], [S3 - 60, 340, 'cw'], [S3 + 40, 0], [DROP + 600, 0], [DROP + 800, 62]]), fr: function (g) { return Math.floor(g / 160) % 3; } });
    var CUR = [['#3CC8B8', '#A8F4E8', 18], ['#A64DFF', '#E0C0FF', 40], ['#FF2E63', '#FFB0C0', 62]];
    ctx.paint(function (X, g, t, layer) { if (layer !== 'bg') return; [S1, S2, S3].forEach(function (s, i) { var a = g - s - 30; if (a < 0) return; var cu = CUR[i], drop = g > DROP ? eo(clamp((g - DROP) / 260, 0, 1)) : 0, gone = g > DROP + 500 ? clamp((g - DROP - 500) / 300, 0, 1) : 0; if (gone >= 1) return; var L = Math.min(1, a / 220);
      for (var x = 0; x < W * L; x += 2) { var top = cu[2] + Math.sin(x / 14 + g / 300 + i) * 5 + drop * 40, len = 22 + Math.sin(x / 9 + i * 2) * 8; if (drop > 0) { var cx = f.x - 6; if (Math.abs(x - cx) > 60 * (1 - drop * 0.6)) continue; } if ((x / 2 + i) % 5 === 0 && gone > 0.3) continue; X.fillStyle = cu[0]; X.fillRect(x, R(top), 2, R(len)); X.fillStyle = cu[1]; X.fillRect(x, R(top), 2, 2); } }); });
    k.hit(S1 + 40, { dmg: 0, kb: 2, stop: 40, star: 6, sparks: 4, sparkCols: ['#3CC8B8', '#A8F4E8'] }); k.hit(S2 + 40, { dmg: 0, kb: 2, stop: 40, star: 6, sparks: 4, sparkCols: ['#A64DFF', '#E0C0FF'] }); k.hit(S3 + 40, { dmg: 0, kb: 2, stop: 50, star: 7, sparks: 4, sparkCols: ['#FF2E63', '#FFB0C0'] });
    M4.cutin(ctx, CI, 480, A.aurora, { k: 3, gx: 40, gy: 90, ang: 30, band: '#0E4A54', band2: '#6A2AA8', col: '#A8F4E8', text: 'THE SKY FALLS.', fr: function (age) { return Math.floor(age / 100) % 3; } });
    k.hit(DROP + 260, { dmg: 1212, size: 4, kb: 0, stop: 120, shake: 4, star: 0, sparks: 0, kill: 1, death: 'shatter' }); f.death.inPlace = true; B.deathFx(c, f, DROP + 260, 'shatter');
    ctx.fx({ type: 'parts', g0: DROP + 260, x: f.x - 6, y: GY - 30, n: 26, seed: 8, spd: [20, 80], ang: [-3.1, 0], grav: -40, life: 900, cols: ['#3CC8B8', '#A64DFF', '#FF2E63', COL.pale], size: 1 });
    ctx.key(100, S1 + 100, S2 + 100, S3 + 100, CI + 0.4, DROP + 120, DROP + 260, DROP + 500); ctx.best = S3 + 160; return ctx.finish(end);
  });

  /* 30 STARFORGE BLADE: the weapon is its own charge meter */
  M4.make({ id: 'starforge', name: 'STARFORGE BLADE', rarity: 'mythical', kind: 'heating sword', idea: 'the weapon is its own CHARGE METER: every hit heats the blade one step (iron, red, orange, white): the rarity climb happens ON the object; white-hot, it melts straight through him; quenched in a hiss of steam', port: 'easy: 4 heat sprites x 16 angles; steam = smoke sheet; glowing cut edge = 1 line image' }, A.starforge, function (ctx, k) {
    var f = ctx.f, c = ctx.c, H1 = 280, H2 = 520, H3 = 760, CI = 900, FIN = 1000, QU = FIN + 400;
    var end = k.seq([[H1 - 50, k.idle()], [50, k.pose('crouch', 0, HX)], [240, k.pose('flurry_a', 0, HX + 6)], [240, k.pose('flurry_b', 0, HX + 8)], [FIN - H3 - 50, k.pose('flurry_c', 0, HX + 8)], [50, k.pose('downslash', 0, HX + 2)], [QU - FIN + 50, k.pose('downslash', 4, HX + 10)], [500, k.pose('cast', 3, HX)]]);
    M4.wpn(ctx, A.starforge, { ang: K([[0, 62], [H1 - 50, 290], [H1 + 10, 20, 'cw'], [H2 - 40, 330, 'ccw'], [H2 + 10, 150, 'cw'], [H3 - 30, 60], [H3 + 10, 92], [FIN, 330, 'ccw'], [FIN + 40, 150, 'cw'], [QU, 160], [QU + 300, 20]]), fr: function (g) { return g < H1 + 10 ? 0 : g < H2 + 10 ? 1 : g < H3 + 10 ? 2 : g < QU ? 3 : 0; },
      idle: function (X, st, g) { var fr = g < H1 + 10 ? 0 : g < H2 + 10 ? 1 : g < H3 + 10 ? 2 : g < QU ? 3 : 0; if (!fr) return; var rr = rng(Math.floor(g / 50)); for (var i = 0; i < fr * 2; i++) { var p = along(st, 6 + rr() * 22, (rr() - 0.5) * 4); X.fillStyle = rr() < 0.5 ? COL.gold : COL.orange; X.fillRect(R(p.x), R(p.y - rr() * 6), 1, 1); } } });
    [[H1, 41, 2, COL.redD], [H2, 87, 2, COL.orange], [H3, 148, 3, COL.gold]].forEach(function (h) { k.hit(h[0] + 10, { dmg: h[1], size: h[2], kb: 3, stop: 50 + h[2] * 15, shake: h[2] - 1, star: 8, sparks: 8, sparkCols: [h[3], COL.gold, COL.pale] }); });
    M4.cutin(ctx, CI, 480, A.starforge, { k: 3.2, gx: 34, gy: 70, ang: 90, fr: function () { return 3; }, band: '#7A1622', band2: '#FF8A2C', col: '#FFF4D8', text: 'WHITE HOT.' });
    k.hit(FIN + 40, { dmg: 2048, size: 4, kb: 0, stop: 170, shake: 6, star: 0, sparks: 14, sparkCols: [COL.white, COL.gold], kill: 1, death: 'split' }); f.death.inPlace = true; B.deathFx(c, f, FIN + 40, 'split', { col: COL.gold });
    ctx.smoke(QU, HX + 22, GY - 40, { n: 14, r: 12, life: 1000, rise: 22, cols: ['#C8D2E2', '#E8EEF8', '#8A96AC'] }); c.word(QU + 20, 'HSSSS', { x: 70, y: 40, size: 30, col: '#E8EEF8', sh: '#4A5468', dur: 400 });
    ctx.key(100, H1 + 10, H2 + 10, H3 + 10, CI + 0.4, FIN + 40, FIN + 200, QU + 100, QU + 400); ctx.best = H3 + 60; return ctx.finish(end);
  });
})();
