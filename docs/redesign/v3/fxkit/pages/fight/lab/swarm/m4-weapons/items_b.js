/* M4 items B: EPIC (the weapon changes shape or moves its wielder mid-swing) and LEGENDARY (the weapon changes the scene). */
(function () {
  'use strict';
  var E = DJ, M4 = window.M4, A = window.M4ART, COL = E.COL, GY = E.GY, HX = E.HX, FX = E.FX, W = E.W, H = E.H, R = E.R, lerp = E.lerp, eo = E.eo, ei = E.ei, clamp = E.clamp, rng = E.rng, disc = E.disc, pline = E.pline, ring = E.ring, B = window.BEATS, K = M4.keys;
  function rect(X, x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }
  function tipAt(ctx, def, g, L) { var st = ctx.wstate(g); return st ? M4.tip(def, st.x, st.y, st.ang, L, st.flip) : null; }

  /* ================= EPIC ================= */
  /* 13 FANFOLD CUTLASS: one swing, three cuts */
  M4.make({ id: 'fanfold', name: 'FANFOLD CUTLASS', rarity: 'epic', kind: 'unfolding sword', idea: 'MECHANICAL UNFOLD: at the top of the swing the gear clicks three times and one blade fans into three; one swing leaves three parallel cuts; it folds back with a clack', port: 'easy: 4 fan states x 16 angles; 3 cut-line images' }, A.fanfold, function (ctx, k) {
    var f = ctx.f, OPEN = 380, S = 520, FOLD = 1000;
    var end = k.seq([[220, k.idle()], [S - 220, k.pose('victory', 1, HX + 2)], [40, k.pose('downslash', 2, HX + 10)], [260, k.pose('downslash', 4, HX + 8)], [160, k.idle()], [FOLD + 100 - 980, k.pose('cast', 3, HX)], [300, k.idle()]]);
    M4.wpn(ctx, A.fanfold, { ang: K([[0, 62], [220, 62], [360, 5], [S, 0], [S + 40, 150, 'cw'], [S + 300, 160], [S + 460, 62], [FOLD + 40, 62]]), s: function (g) { if (g < OPEN) return 0; if (g < OPEN + 120) return Math.floor((g - OPEN) / 40 + 1) / 3; if (g < FOLD) return 1; return Math.max(0, 1 - (g - FOLD) / 60); } });
    [0, 1, 2].forEach(function (i) { ctx.draw(OPEN + i * 40, 60, function (X, a, u, g) { var st = ctx.wstate(g); X.fillStyle = COL.gold; X.fillRect(R(st.x) - 3, R(st.y) - 5, 2, 2); X.fillRect(R(st.x) + 3, R(st.y) - 4, 2, 2); X.fillStyle = COL.pale; X.fillRect(R(st.x), R(st.y) - 7, 1, 2); }); });
    ctx.c.word(OPEN + 40, 'CLICK', { x: 76, y: 46, size: 24, col: '#E0C0FF', sh: '#4A2080', dur: 120 });
    [0, 1, 2].forEach(function (i) { ctx.fx({ type: 'line', g0: S + 30 + i * 30, x0: f.x - 30 + i * 5, y0: GY - 62 + i * 8, x1: f.x + 10 + i * 5, y1: GY - 14 + i * 8, w: 2, life: 320, col: '#E0C0FF' }); });
    k.hit(S + 30, { dmg: '33x3', size: 3, kb: 2, stop: 120, shake: 3, star: 0, sparks: 10, sparkCols: ['#E0C0FF', COL.pale] }); k.hit(S + 260, { dmg: 0, kb: 0, star: 0, sparks: 0, stop: 40, kill: 1, death: 'shatter' }); f.death.inPlace = true; B.deathFx(ctx.c, f, S + 260, 'shatter');
    ctx.draw(FOLD, 80, function (X, a, u, g) { var st = ctx.wstate(g); X.fillStyle = COL.pale; X.fillRect(R(st.x) - 4, R(st.y) - 6, 9, 1); });
    ctx.key(150, OPEN + 30, OPEN + 110, S + 10, S + 30, S + 80, S + 270, FOLD + 30); ctx.best = S + 46; return ctx.finish(end);
  });

  /* 14 POWDER-PISTON SWORD: the weapon is the engine */
  M4.make({ id: 'piston', name: 'POWDER-PISTON SWORD', rarity: 'epic', kind: 'rocket sword', idea: 'the weapon is an ENGINE: a charge fires out of the pommel BEHIND him and the recoil throws him through the foe; he skids to a stop carving grooves; the foe splits a beat later', port: 'easy: piston 2 states; muzzle + smoke sheets; grooves = 2 line images', noBackBarrels: 1 }, A.piston, function (ctx, k) {
    var f = ctx.f, BOOM = 460, PASS = BOOM + 70, SKID = BOOM + 300, SPLIT = SKID + 160, X1 = FX + 46;
    var end = k.seq([[200, k.idle()], [BOOM - 200, k.pose('crouch', 1, HX - 4, { sx: 1.08, sy: 0.92 })], [70, M4.slide(HX - 4, X1 - 20, BOOM, 70, 'dash', 0)], [230, M4.slide(X1 - 20, X1, PASS, 230, 'land', 0)], [160, k.pose('flurry_c', 1, X1)], [300, function (g) { return B.hop(g, SPLIT, 300, X1, HX, 14); }], [300, k.idle()]]);
    M4.wpn(ctx, A.piston, { ang: K([[0, 62], [200, 62], [BOOM - 40, 100], [BOOM, 90], [SKID, 95], [SPLIT, 90], [SPLIT + 300, 62]]), s: function (g) { return g > BOOM && g < BOOM + 200 ? 1 : 0; } });
    ctx.draw(BOOM, 130, function (X, a, u, g) { var st = ctx.wstate(BOOM); var x = st.x - 14, y = st.y + 2; X.fillStyle = COL.orange; disc(X, x, y, 7 - a / 30, 1); X.fillStyle = COL.gold; pline(X, x, y, x - 16 * (1 - u), y, 3); X.fillStyle = COL.pale; disc(X, x, y, Math.max(1, 4 - a / 30), 1); });
    ctx.smoke(BOOM, HX - 22, GY - 26, { n: 12, r: 12, life: 1100, drift: -3, rise: 8 });
    ctx.c.word(BOOM + 10, 'BOOM', { x: 46, y: 60, size: 40, col: COL.gold, sh: COL.redD, dur: 300, tilt: -0.1 });
    ctx.draw(PASS, 900, function (X, a) { var L = Math.min(1, a / 200) * 26; rect(X, X1 - 26, GY + 1, L, 1, '#2A180C'); rect(X, X1 - 26, GY + 3, L, 1, '#2A180C'); }, 1);
    ctx.c.fx.push({ type: 'parts', g0: PASS, x: X1 - 10, y: GY - 1, n: 12, seed: 3, spd: [60, 170], ang: [-3, -2], grav: 500, life: 400, cols: [COL.gold, COL.orange, COL.pale], size: 1, streak: 0.03 });
    ctx.fx({ type: 'speed', g0: BOOM, x0: HX - 10, x1: X1, y0: GY - 46, y1: GY - 8, n: 9, seed: 6, life: 160, col: COL.pale });
    k.hit(BOOM + 40, { dmg: 0, kb: 0, stop: 60, star: 10, sparks: 6, shake: 4 }); ctx.foePose(function (g) { return g > BOOM + 40 && g < SPLIT ? { anim: 'idle', tick: 0, keep: 1 } : null; });
    k.hit(SPLIT, { dmg: 140, size: 4, kb: 0, stop: 90, shake: 3, star: 0, kill: 1, death: 'split' }); f.death.inPlace = true; B.deathFx(ctx.c, f, SPLIT, 'split', { col: COL.gold });
    ctx.key(150, BOOM - 60, BOOM + 10, BOOM + 40, PASS + 60, SKID, SPLIT, SPLIT + 100, SPLIT + 300); ctx.best = BOOM + 45; return ctx.finish(end);
  });

  /* 15 LODESTONE MAUL: the weapon steals; coins travel foe -> weapon -> counter */
  M4.make({ id: 'lodestone', name: 'LODESTONE MAUL', rarity: 'epic', kind: 'magnet hammer', idea: 'the weapon STEALS: he points the magnet and coins rip out of the foe\'s pockets and stick to it; the slam knocks them loose into YOUR counter (object travels, counter ticks)', port: 'easy: 7 coin states x 16 angles; coins = the counter\'s own coin image on tweened paths' }, A.lodestone, function (ctx, k) {
    var f = ctx.f, c = ctx.c, P0 = 260, NC = 6, GAP = 80, SL = P0 + NC * GAP + 220;
    var end = k.seq([[P0, k.idle()], [SL - P0 - 100, k.pose('flurry_c', 1, HX - 2)], [100, k.pose('downslash', 0, HX + 2)], [40, k.pose('downslash', 2, HX + 10)], [300, k.pose('downslash', 4, HX + 8)], [600, k.idle()]]);
    function arrive(i) { return P0 + 80 + i * GAP + 110; }
    M4.wpn(ctx, A.lodestone, { ang: K([[0, 62], [P0, 92], [SL - 100, 90], [SL, 330, 'ccw'], [SL + 40, 150, 'cw'], [SL + 340, 160], [SL + 600, 62]]), fr: function (g) { if (g > SL + 40) return 0; var n = 0; for (var i = 0; i < NC; i++) if (g >= arrive(i)) n++; return n; } });
    for (var i = 0; i < NC; i++) (function (i) { var g0 = P0 + 80 + i * GAP; ctx.draw(g0, 110, function (X, a, u, g) { var tp = tipAt(ctx, A.lodestone, g, 18), sx = f.x - 6 + (i % 3) * 3, sy = GY - 28 - (i % 2) * 8, q = ei(u), x = lerp(sx, tp.x, q), y = lerp(sy, tp.y, q) - Math.sin(Math.PI * u) * 6; rect(X, x - 2, y - 2, 4, 4, COL.ink); rect(X, x - 1, y - 1, 3, 3, COL.gold); rect(X, x - 1, y - 1, 1, 1, COL.pale); X.fillStyle = COL.goldD; X.fillRect(R(lerp(sx, tp.x, Math.max(0, q - 0.2))), R(lerp(sy, tp.y, Math.max(0, q - 0.2))), 2, 1); }); })(i);
    ctx.foePose(function (g) { if (g > P0 + 60 && g < SL + 40) return { anim: 'hit', tick: 1, dx: (Math.floor(g / 40) & 1) ? 1 : 0, keep: 1 }; return null; });
    ctx.draw(P0 + 40, NC * GAP + 120, function (X, a, u, g) { var tp = tipAt(ctx, A.lodestone, g, 18); X.fillStyle = (Math.floor(a / 60) & 1) ? '#FF8070' : '#9FE8FF'; for (var j = 0; j < 3; j++) { var r = ((a / 4 + j * 9) % 26); ring(X, tp.x, tp.y, 28 - r, 1, 1, 0.5); } });
    k.hit(SL + 30, { dmg: 0, kb: 6, stop: 120, shake: 4, star: 14, sparks: 10, kill: 1, launch: [250, -340, 10], death: 'star' }); B.deathFx(c, f, SL + 30, 'star');
    M4.coins(c, SL + 40, HX + 34, GY - 26, NC + 6, 11, { base: 240, v: 10, up: 160, gap: 30 });
    c.word(SL + 60, '+120', { x: 200, y: 30, size: 36, col: COL.gold, sh: COL.redD, dur: 520 });
    ctx.key(150, P0 + 150, P0 + 300, P0 + 500, SL - 20, SL + 30, SL + 120, SL + 400, SL + 700); ctx.best = P0 + 430; return ctx.finish(end);
  });

  /* 16 CLAMSHELL BLADE: a blade that is a mouth */
  M4.make({ id: 'clamshell', name: 'CLAMSHELL BLADE', rarity: 'epic', kind: 'biting blade', idea: 'a blade that is a MOUTH: it opens slowly around the foe (a pearl glows inside: anticipation), SNAPS shut, and spits the pearl out as a prize that rolls to your purse', port: 'easy: 5 open states x 16 angles; pearl = 1 image on a path' }, A.clamshell, function (ctx, k) {
    var f = ctx.f, OP = 300, SNAP = 660, PR = SNAP + 260;
    var end = k.seq([[OP, k.idle()], [SNAP - OP, k.pose('flurry_c', 1, HX + 6)], [50, k.pose('flurry_c', 0, HX + 10)], [300, k.pose('flurry_c', 1, HX + 8)], [700, k.idle()]]);
    M4.wpn(ctx, A.clamshell, { ang: K([[0, 62], [OP, 88], [SNAP, 90], [SNAP + 300, 95], [SNAP + 500, 62]]), s: function (g) { if (g < OP) return 0; if (g < SNAP) return eo((g - OP) / (SNAP - OP)); if (g < SNAP + 40) return 1 - (g - SNAP) / 40; return 0; } });
    k.hit(SNAP + 40, { dmg: 118, size: 3, kb: 0, stop: 130, shake: 4, star: 12, sparkCols: ['#FFE0EC', '#B86A8A', COL.pale], kill: 1, launch: [260, -300, 9], death: 'star' }); B.deathFx(ctx.c, f, SNAP + 40, 'star');
    ctx.c.word(SNAP + 50, 'CHOMP', { x: 150, y: 44, size: 38, col: '#FFE0EC', sh: '#7A3A5A', dur: 320 });
    ctx.draw(PR, 900, function (X, a) { var tp = { x: HX + 34, y: GY - 34 }, x, y; if (a < 300) { var s = a / 1000; x = tp.x - 40 * s; y = Math.min(GY - 3, tp.y - 120 * s + 900 * s * s); } else if (a < 500) { x = tp.x - 12 - (a - 300) * 0.02; y = GY - 3; } else { var q = ei((a - 500) / 400); x = lerp(tp.x - 16, W - 17, q); y = lerp(GY - 3, 11, q) - Math.sin(Math.PI * q) * 20; if (q >= 1) return; }
      X.fillStyle = COL.ink; disc(X, x, y, 3, 1); X.fillStyle = '#F4F0FF'; disc(X, x, y, 2, 1); X.fillStyle = COL.white; X.fillRect(R(x) - 1, R(y) - 1, 1, 1); if (a > 300 && a < 500 && (Math.floor(a / 60) & 1)) { X.fillStyle = COL.pale; X.fillRect(R(x) - 4, R(y) - 4, 1, 3); X.fillRect(R(x) + 4, R(y) - 5, 1, 3); } });
    ctx.c.count = function (g) { return { n: g > PR + 900 ? 1 : 0, bump: g > PR + 900 && g < PR + 990 }; };
    ctx.key(150, OP + 150, SNAP - 40, SNAP + 20, SNAP + 40, PR + 100, PR + 380, PR + 900); ctx.best = SNAP - 30; return ctx.finish(end);
  });

  /* 17 SKYSAIL GLAIVE: the weapon moves its wielder */
  M4.make({ id: 'skysail', name: 'SKYSAIL GLAIVE', rarity: 'epic', kind: 'sail glaive', idea: 'the weapon MOVES ITS WIELDER: a gust fills the little sail on the shaft and drags him across the deck, heels skidding, the blade passing through the foe on the way', foeX: FX + 14, port: 'easy: 4 sail states x 16 angles; gust lines; heel dust' }, A.skysail, function (ctx, k) {
    var f = ctx.f, GUST = 250, GO = 520, PASS = GO + 160, X1 = FX + 44, STOP = GO + 300;
    var end = k.seq([[GUST, k.idle()], [GO - GUST, k.pose('cast', 3, HX - 2)], [STOP - GO, function (g) { var q = eo((g - GO) / (STOP - GO)); return { anim: 'land', tick: 0, x: lerp(HX - 2, X1, q), sx: 1.06, sy: 0.94 }; }], [260, k.pose('land', 2, X1)], [320, function (g) { return B.hop(g, STOP + 260, 320, X1, HX, 16); }], [300, k.idle()]]);
    M4.wpn(ctx, A.skysail, { ang: K([[0, 62], [GUST, 40], [GO, 55], [STOP, 70], [STOP + 260, 62]]), s: function (g) { if (g < GUST) return 0; if (g < GO) return eo((g - GUST) / (GO - GUST)); if (g < STOP + 150) return 1; return Math.max(0, 1 - (g - STOP - 150) / 200); } });
    ctx.fx({ type: 'speed', g0: GUST, x0: 0, x1: W, y0: GY - 80, y1: GY - 20, n: 10, seed: 4, life: STOP - GUST, col: COL.pale });
    ctx.c.fx.push({ type: 'dust', g0: GO, x: HX, y: GY, n: 6, seed: 2, dir: -1, life: 400 }); ctx.c.fx.push({ type: 'dust', g0: GO + 120, x: HX + 40, y: GY, n: 6, seed: 5, dir: -1, life: 400 });
    k.hit(PASS, { dmg: 92, size: 3, kb: 0, stop: 90, shake: 3, star: 10, kill: 1, launch: [-30, -420, 14], death: 'launch', fall: 900 });
    ctx.lantern = function (g) { return g > GUST && g < STOP + 200 ? 0.5 + Math.sin(g / 80) * 0.15 : Math.sin(g / 600) * 0.08; };
    ctx.key(120, GUST + 150, GO, GO + 100, PASS, PASS + 60, STOP + 60, STOP + 400); ctx.best = GO + 40; return ctx.finish(end);
  });

  /* 18 INK QUILL: the trail is the attack */
  M4.make({ id: 'quill', name: 'INK QUILL', rarity: 'epic', kind: 'giant pen', idea: 'the TRAIL is the attack: the nib writes one thick-thin stroke of ink through the air and through him; the stroke hangs, drips, then SNAPS and he splits along the written line', port: 'medium: the stroke = 1 pre-drawn calligraphy image revealed by a clipping frame; drips = 3 images' }, A.quill, function (ctx, k) {
    var f = ctx.f, W0 = 300, W1 = 680, SNAP = 1000;
    var end = k.seq([[200, k.idle()], [100, k.pose('downslash', 0, HX)], [130, k.pose('flurry_b', 0, HX + 6)], [120, k.pose('flurry_a', 0, HX + 8)], [130, k.pose('flurry_b', 1, HX + 8)], [SNAP - W1 + 100, k.pose('flurry_b', 1, HX + 8)], [600, k.idle()]]);
    M4.wpn(ctx, A.quill, { ang: K([[0, 62], [200, 62], [W0, 330, 'ccw'], [430, 125, 'cw'], [560, 30, 'ccw'], [W1, 150, 'cw'], [SNAP + 150, 150], [SNAP + 400, 62]]) });
    var pts = null; function stroke() { if (pts) return pts; pts = []; for (var g = W0; g <= W1; g += 12) { var t = tipAt(ctx, A.quill, g); if (t) pts.push([t.x, t.y]); } return pts; }
    ctx.draw(W0, SNAP - W0 + 40, function (X, a, u, g) { var P = stroke(), n = Math.min(P.length - 1, Math.floor((g - W0) / 12)); if (g >= SNAP) { if (g - SNAP < 34) { X.fillStyle = COL.pale; for (var j = 0; j < P.length - 1; j++) pline(X, P[j][0], P[j][1], P[j + 1][0], P[j + 1][1], 2); } return; }
      for (var i = 0; i < n; i++) { var d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), w = clamp(Math.round(5 - d / 4), 1, 4); X.fillStyle = COL.ink; pline(X, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], w + 1); X.fillStyle = '#2A2234'; pline(X, P[i][0], P[i][1] - 1, P[i + 1][0], P[i + 1][1] - 1, 1); }
      if (g > W1 + 100) { [3, Math.floor(P.length / 2), P.length - 2].forEach(function (j, q) { if (!P[j]) return; var dy = Math.min(GY - P[j][1], (g - W1 - 100) * 0.06 * (1 + q * 0.3)); X.fillStyle = COL.ink; X.fillRect(R(P[j][0]), R(P[j][1]), 1, R(dy)); X.fillRect(R(P[j][0]) - 1, R(P[j][1] + dy) - 1, 3, 3); }); } });
    ctx.draw(W1 + 300, 900, function (X, a) { var P = stroke(); [Math.floor(P.length / 2), P.length - 2].forEach(function (j) { if (!P[j]) return; X.fillStyle = COL.ink; X.fillRect(R(P[j][0]) - 3, GY + 1, 7, 2); X.fillRect(R(P[j][0]) - 1, GY, 3, 1); }); }, 1);
    k.hit(480, { dmg: 0, kb: 0, stop: 40, star: 0, sparks: 4, sparkCols: [COL.ink, '#4A4058'] }); ctx.foePose(function (g) { return g > 480 && g < SNAP ? { anim: 'hit', tick: 2, keep: 1 } : null; });
    k.hit(SNAP, { dmg: 160, size: 4, kb: 0, stop: 110, shake: 3, star: 0, kill: 1, death: 'split' }); f.death.inPlace = true; B.deathFx(ctx.c, f, SNAP, 'split', { col: COL.pale });
    ctx.c.word(SNAP + 20, 'SNAP', { x: 176, y: 40, size: 34, col: COL.pale, sh: COL.ink, dur: 280 });
    ctx.key(150, 380, 500, W1, W1 + 200, SNAP - 40, SNAP + 10, SNAP + 200); ctx.best = W1 + 200; return ctx.finish(end);
  });

  /* ================= LEGENDARY ================= */
  /* 19 LIGHTHOUSE LANCE */
  M4.make({ id: 'lighthouse', name: 'LIGHTHOUSE LANCE', rarity: 'legendary', kind: 'lance with a lamp', idea: 'the weapon is the SCENE\'S LIGHT: night falls, the lamp at the tip throws a turning beam across the deck, it finds the foe (he shields his eyes), he charges down the beam; the beam sweeps on and reveals a ship on the horizon', port: 'medium: beam = 1 transparent wedge image rotated; night palette; ship = 1 silhouette image' }, A.lighthouse, function (ctx, k) {
    var f = ctx.f, c = ctx.c, ON = 200, LOCK = 620, CH = 860, HIT = CH + 80, SHIP = HIT + 300;
    var end = k.seq([[CH, k.pose('victory', 1, HX - 22)], [80, M4.slide(HX - 22, FX - 34, CH, 80, 'flurry_c', 0)], [460, k.pose('flurry_c', 1, FX - 34)], [300, function (g) { return B.hop(g, HIT + 460, 300, FX - 34, HX, 12); }], [400, k.idle()]]);
    c.bg = function (g) { return g > 100 && g < SHIP + 700 ? 'night' : 'deck'; }; c.dim = function (g) { return g > 100 && g < SHIP + 700 ? 0.5 : 0; };
    M4.wpn(ctx, A.lighthouse, { ang: K([[0, 62], [ON, 20], [LOCK, 25], [CH, 90], [HIT + 460, 90], [HIT + 760, 62]]) });
    function beamDir(g) { if (g < LOCK) return lerp(-2.9, 0.22, eo((g - ON) / (LOCK - ON))); if (g < CH) return 0.22; if (g < HIT) return 0.1; return lerp(0.1, -0.05, clamp((g - HIT) / 400, 0, 1)); }
    ctx.paint(function (X, g, t, layer) { if (layer !== 'front' || g < ON || g > SHIP + 700) return; var tp = tipAt(ctx, A.lighthouse, g, 36); if (!tp) return; var d = beamDir(g), L = 260, sp = 0.12; X.fillStyle = 'rgba(255,240,168,0.28)'; X.beginPath(); X.moveTo(tp.x, tp.y); X.lineTo(tp.x + Math.cos(d - sp) * L, tp.y + Math.sin(d - sp) * L); X.lineTo(tp.x + Math.cos(d + sp) * L, tp.y + Math.sin(d + sp) * L); X.closePath(); X.fill();
      X.fillStyle = 'rgba(255,250,220,0.35)'; X.beginPath(); X.moveTo(tp.x, tp.y); X.lineTo(tp.x + Math.cos(d - sp * 0.4) * L, tp.y + Math.sin(d - sp * 0.4) * L); X.lineTo(tp.x + Math.cos(d + sp * 0.4) * L, tp.y + Math.sin(d + sp * 0.4) * L); X.closePath(); X.fill(); X.fillStyle = COL.white; disc(X, tp.x, tp.y, 2, 1); });
    ctx.paint(function (X, g, t, layer) { if (layer !== 'bg' || g < SHIP - 100 || g > SHIP + 700) return; var a = g - SHIP, lit = a > 0 && a < 600; var x = 196, y = 86; X.fillStyle = lit ? '#8A7A5A' : '#141A44'; X.fillRect(x - 16, y, 32, 4); X.fillRect(x - 12, y + 4, 24, 2); X.fillRect(x - 1, y - 18, 2, 18); X.fillRect(x - 9, y - 16, 8, 10); X.fillRect(x + 2, y - 14, 8, 9); if (lit) { X.fillStyle = '#E8DCC0'; X.fillRect(x - 8, y - 15, 6, 8); X.fillRect(x + 3, y - 13, 6, 7); X.fillStyle = COL.red; X.fillRect(x, y - 21, 5, 3); } });
    ctx.foePose(function (g) { return g > LOCK && g < HIT ? { anim: 'hit', tick: 1, keep: 1 } : null; });
    c.word(LOCK + 20, '!', { x: 140, y: 50, size: 40, col: COL.pale, sh: COL.ink, dur: 200 });
    k.hit(HIT, { dmg: 240, size: 4, kb: 0, stop: 140, shake: 5, star: 16, kill: 1, launch: [340, -260, 8], death: 'star', sparkCols: [COL.pale, COL.gold, '#FFF0A8'], sparks: 14 }); B.deathFx(c, f, HIT, 'star');
    c.word(SHIP + 120, 'A SHIP!', { x: 196, y: 56, size: 30, col: '#FFF0A8', sh: '#5A3A22', dur: 500 });
    ctx.key(100, ON + 150, LOCK - 100, LOCK + 60, CH + 40, HIT, HIT + 120, SHIP + 200, SHIP + 450); ctx.best = LOCK + 120; return ctx.finish(end);
  });

  /* 20 STARGLASS SABRE: a window into another sky */
  M4.make({ id: 'starglass', name: 'STARGLASS SABRE', rarity: 'legendary', kind: 'window blade', idea: 'a WINDOW, not a blade: the stars inside stay still while the sword moves (it shows another sky); the cut opens that sky across the foe and he falls into it as stars', port: 'HARD: the stars need a mask (Roblox: CanvasGroup clipping or a pre-baked frame per angle x 3 drift phases)' }, A.starglass, function (ctx, k) {
    var f = ctx.f, c = ctx.c, S = 520, OPEN = S + 40;
    var end = k.seq([[260, k.idle()], [S - 260, k.pose('crouch', 1, HX - 2)], [40, k.pose('flurry_a', 0, HX + 8, { sx: 1.12 })], [240, k.pose('flurry_a', 1, HX + 7)], [700, k.idle()]]);
    var rs = rng(77), STARS = []; for (var i = 0; i < 700; i++) STARS.push([rs() * 300 - 20, rs() * 160, rs() < 0.12 ? 2 : 1, rs()]);
    M4.wpn(ctx, A.starglass, { ang: K([[0, 62], [260, 62], [S - 40, 260, 'cw'], [S, 290], [S + 40, 20, 'cw'], [S + 280, 10], [S + 600, 62]]), idle: function (X, st, g) { var r = M4.raster(A.starglass, st.ang, st.s, st.fr, st.flip), x0 = R(st.x) - r.ox, y0 = R(st.y) - r.oy;
      STARS.forEach(function (s) { var sx = R(s[0] + g * 0.004), sy = R(s[1]), px = sx - x0, py = sy - y0; if (px < 0 || py < 0 || px >= r.S || py >= r.S) return; var m = r.mid[py * r.S + px]; if (m < 0 || !r.prims[m].win) return; X.fillStyle = s[3] < 0.3 ? COL.gold : s[3] < 0.5 ? '#C8F4FF' : COL.pale; X.fillRect(sx, sy, 1, 1); if (s[2] > 1 && (Math.floor(g / 200 + s[3] * 9) & 1)) { X.fillRect(sx - 1, sy, 3, 1); X.fillRect(sx, sy - 1, 1, 3); } }); } });
    ctx.draw(OPEN, 600, function (X, a, u, g) { var w = a < 140 ? eo(a / 140) * 7 : 7 * (1 - ei(clamp((a - 300) / 300, 0, 1))), x0 = f.x - 30, y0 = GY - 14, x1 = f.x + 18, y1 = GY - 66, n = 30; if (w < 0.5) return;
      for (var i = 0; i <= n; i++) { var q = i / n, x = lerp(x0, x1, q), y = lerp(y0, y1, q), ww = w * Math.sin(Math.PI * q); X.fillStyle = '#05061A'; X.fillRect(R(x - ww), R(y - ww * 0.4), R(2 * ww) + 1, R(ww * 0.8) + 2); }
      var rr = rng(5); for (var j = 0; j < 30; j++) { var q2 = rr(), x2 = lerp(x0, x1, q2) + (rr() - 0.5) * w * 1.6, y2 = lerp(y0, y1, q2) + (rr() - 0.5) * w * 0.6; X.fillStyle = j % 4 ? COL.pale : COL.gold; X.fillRect(R(x2), R(y2), 1, 1); } X.fillStyle = '#5A58B0'; pline(X, x0, y0, x1, y1, 1, 0.5); });
    k.hit(S + 30, { dmg: 0, kb: 0, stop: 120, shake: 2, star: 0, sparks: 0 }); c.slow(S + 40, 240, 0.4); ctx.foePose(function (g) { return g > S + 30 && g < S + 560 ? { anim: 'hit', tick: 2, keep: 1 } : null; });
    k.hit(S + 560, { dmg: 333, size: 4, kb: 0, stop: 80, star: 0, sparks: 0, kill: 1, death: 'shatter' }); f.death.inPlace = true; B.deathFx(c, f, S + 560, 'shatter');
    ctx.fx({ type: 'parts', g0: S + 560, x: f.x - 6, y: GY - 34, n: 30, seed: 4, spd: [30, 90], ang: [-3.1, 0], grav: -60, life: 900, cols: [COL.pale, COL.gold, '#C8F4FF'], size: 1 });
    ctx.key(150, 400, S + 10, S + 40, S + 120, S + 300, S + 560, S + 700); ctx.best = S + 140; return ctx.finish(end);
  });

  /* 21 BELLTOLL HAMMER: sound made visible; the whole world answers one hit */
  M4.make({ id: 'belltoll', name: 'BELLTOLL HAMMER', rarity: 'legendary', kind: 'bell hammer', idea: 'SOUND MADE VISIBLE: one hit rings the bell; rings of sound roll across the screen and everything they pass answers (lantern swings, mast shivers, sea ripples, stars blink); the foe hums, then drops', port: 'easy: ring = 1 circle image scaled by whole steps; world reactions are existing props moved' }, A.belltoll, function (ctx, k) {
    var f = ctx.f, c = ctx.c, S = 440, DROP = S + 640;
    var end = k.seq([[220, k.idle()], [S - 220, k.pose('downslash', 0, HX)], [40, k.pose('downslash', 2, HX + 10)], [400, k.pose('downslash', 4, HX + 8)], [700, k.idle()]]);
    M4.wpn(ctx, A.belltoll, { ang: K([[0, 62], [220, 62], [S - 20, 320, 'ccw'], [S + 40, 150, 'cw'], [S + 440, 160], [S + 700, 62]]), fr: function (g) { return g > S + 40 && g < S + 600 ? (Math.floor(g / 50) & 1) : 0; } });
    var cx = f.x - 10, cy = GY - 50;
    [0, 160, 320].forEach(function (d, i) { ctx.fx({ type: 'ring', g0: S + 40 + d, x: cx, y: cy, r0: 8, r1: 220, th: 3 - i, col: i ? '#E8B840' : '#FFE27A', col2: i ? null : COL.pale, life: 900 }); });
    ctx.lantern = function (g) { var a = g - S - 40 - 120; return a > 0 ? Math.sin(a / 70) * 0.5 * Math.max(0, 1 - a / 900) : Math.sin(g / 600) * 0.08; };
    ctx.mastShake = function (g) { var a = g - S - 40 - 150; return a > 0 && a < 400 ? (Math.floor(a / 33) & 1 ? 1 : -1) : 0; };
    ctx.fx({ type: 'reflect', g0: S + 200, x: 140, w: 200, n: 18, col: '#FFE27A', life: 700, seed: 3, back: 1 });
    ctx.draw(S + 300, 700, function (X, a) { var rr = rng(Math.floor(a / 100)); for (var i = 0; i < 6; i++) { var x = R(rr() * 250), y = R(4 + rr() * 40); X.fillStyle = COL.pale; X.fillRect(x - 1, y, 3, 1); X.fillRect(x, y - 1, 1, 3); } }, 1);
    k.hit(S + 40, { dmg: 0, kb: 0, stop: 150, shake: 3, star: 12, sparks: 0 }); ctx.foePose(function (g) { return g > S + 40 && g < DROP ? { anim: 'hit', tick: 1, dx: (Math.floor(g / 25) & 1) ? 1 : -1, keep: 1 } : null; });
    c.word(S + 60, 'DONNNG', { x: 150, y: 28, size: 40, col: '#FFE27A', sh: '#8A5A14', dur: 600 });
    k.hit(DROP, { dmg: 180, size: 4, kb: 0, stop: 60, star: 0, sparks: 6, kill: 1, launch: [80, -100, 3], death: 'launch', fall: 500 });
    ctx.key(150, S - 30, S + 40, S + 200, S + 400, S + 600, DROP, DROP + 200); ctx.best = S + 280; return ctx.finish(end);
  });

  /* 22 HELM DISC: steering the ship is the attack */
  M4.make({ id: 'helm', name: 'HELM DISC', rarity: 'legendary', kind: 'ship\'s wheel', idea: 'STEERING IS THE ATTACK: he spins the ship\'s wheel and the whole ship heels over (the world tilts, the sky slides); then he hurls the wheel as a grinding disc that comes back like a boomerang and the ship rights itself', port: 'medium: wheel 8 spin states; tilt = rotate the scene container (4 degrees); disc path = tween' }, A.helm, function (ctx, k) {
    var f = ctx.f, c = ctx.c, SP = 240, TH = 760, HIT = TH + 120, BACK = HIT + 280, HOME = BACK + 220;
    var end = k.seq([[SP, k.idle()], [TH - SP, k.pose('cast', 3, HX)], [120, k.pose('flurry_c', 0, HX + 6)], [HOME - TH - 120, k.pose('flurry_c', 1, HX + 6)], [400, k.idle()]]);
    function disc2(g) { if (g < TH || g >= HOME) return null; var h = M4.handOfPose(c.hero(TH)), tx = f.x - 20, ty = GY - 32; if (g < HIT) { var q = (g - TH) / (HIT - TH); return { x: lerp(h.x, tx, eo(q)), y: lerp(h.y, ty, q) - Math.sin(Math.PI * q) * 10, ang: 90 }; } if (g < BACK) return { x: tx + Math.sin((g - HIT) / 30), y: ty, ang: 90 }; var q2 = (g - BACK) / (HOME - BACK), h2 = M4.handOfPose(c.hero(g)); return { x: lerp(tx, h2.x, ei(q2)), y: lerp(ty, h2.y, q2) - Math.sin(Math.PI * q2) * 26, ang: 90 }; }
    var spin = function (g) { if (g < SP) return 0; if (g < TH) return ((g - SP) / 70) % 1; if (g < HOME) return ((g - SP) / 30) % 1; return 0; };
    M4.wpn(ctx, A.helm, { ang: K([[0, 62], [SP, 80], [TH, 90]]), s: spin, hide: function (g) { return g >= TH && g < HOME; }, smear: false });
    M4.wpn(ctx, A.helm, { at: function (g) { var p = disc2(g); return p ? { x: p.x - 18, y: p.y, ang: 90 } : null; }, ang: function () { return 90; }, s: spin, smear: false });
    function tilt(g) { if (g < SP) return 0; if (g < TH) return -0.07 * eo((g - SP) / (TH - SP)); if (g < HOME) return -0.07; return -0.07 * (1 - eo(clamp((g - HOME) / 300, 0, 1))); }
    var tmp = null; ctx.paint(function (X, g, t, layer) { if (layer !== 'top') return; var a = tilt(g); if (Math.abs(a) < 0.004) return; if (!tmp) { tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; } var tc = tmp.getContext('2d'); tc.clearRect(0, 0, W, H); tc.drawImage(X.canvas, 0, 0); X.fillStyle = '#1B2350'; X.fillRect(0, 0, W, H); X.save(); X.imageSmoothingEnabled = false; X.translate(W / 2, H * 0.8); X.rotate(a); X.scale(1.1, 1.1); X.drawImage(tmp, -W / 2, -H * 0.8); X.restore(); });
    ctx.fx({ type: 'speed', g0: SP + 100, x0: 0, x1: W, y0: 4, y1: 60, n: 10, seed: 3, life: TH - SP, col: '#5A6EB8', dir: -1 });
    k.hit(HIT, { dmg: 0, kb: 2, stop: 70, star: 9, sparks: 8 }); k.hit(HIT + 90, { dmg: 0, kb: 2, stop: 40, star: 7, sparks: 6 }); k.hit(HIT + 180, { dmg: '61x3', size: 3, kb: 4, stop: 90, shake: 3, star: 12, sparks: 10, kill: 1, launch: [300, -300, 10], death: 'star' }); B.deathFx(c, f, HIT + 180, 'star');
    c.word(SP + 120, 'HARD A-PORT!', { x: 128, y: 30, size: 30, col: COL.gold, sh: '#7A4A08', dur: 560 });
    ctx.key(150, SP + 200, TH - 40, TH + 60, HIT, HIT + 180, BACK + 100, HOME + 40, HOME + 280); ctx.best = TH - 60; return ctx.finish(end);
  });

  /* 23 FIGUREHEAD SPEAR: the carved head wakes */
  M4.make({ id: 'figurehead', name: 'FIGUREHEAD SPEAR', rarity: 'legendary', kind: 'living spear', idea: 'the weapon WAKES: the carved sea-hound on the spear opens a glowing eye, its wooden jaw creaks open and ROARS (the foe flinches back); it bites him and the spear flips him over the hero\'s head onto the deck behind', port: 'easy: 5 jaw states x 16 angles; roar = 3 arc images; the throw = a path' }, A.figurehead, function (ctx, k) {
    var f = ctx.f, c = ctx.c, WAKE = 240, ROAR = 560, BITE = 860, FLIP = BITE + 300, SLAM = FLIP + 10;
    var end = k.seq([[ROAR, k.pose('flurry_c', 1, HX - 4)], [BITE - ROAR - 60, k.pose('flurry_c', 1, HX - 4)], [60, k.pose('flurry_c', 0, HX + 4)], [FLIP - BITE, k.pose('flurry_c', 1, HX + 6)], [240, k.pose('victory', 1, HX + 2)], [500, k.idle()]]);
    M4.wpn(ctx, A.figurehead, { ang: K([[0, 85], [BITE, 85], [BITE + 120, 80], [FLIP - 40, 70], [FLIP + 120, 320, 'ccw'], [FLIP + 240, 300], [FLIP + 600, 62]]), s: function (g) { if (g < WAKE) return 0; if (g < ROAR) return eo((g - WAKE) / (ROAR - WAKE)) * 0.6; if (g < BITE) return 1; if (g < BITE + 50) return 1 - (g - BITE) / 50; return 0; } });
    ctx.draw(WAKE, 80, function (X, a, u, g) { var tp = tipAt(ctx, A.figurehead, g, 32); X.fillStyle = COL.gold; X.fillRect(R(tp.x) - 4, R(tp.y) - 5, 9, 1); X.fillRect(R(tp.x), R(tp.y) - 9, 1, 9); });
    ctx.draw(ROAR, BITE - ROAR - 40, function (X, a, u, g) { var tp = tipAt(ctx, A.figurehead, g, 38); X.fillStyle = '#FFD23C'; for (var i = 0; i < 3; i++) { var r = ((a / 3 + i * 14) % 42) + 4; for (var an = -0.6; an <= 0.6; an += 0.08) X.fillRect(R(tp.x + Math.cos(an) * r), R(tp.y + 4 + Math.sin(an) * r), 1, 1); } });
    c.word(ROAR + 20, 'ROAAR', { x: 166, y: 36, size: 38, col: COL.gold, sh: '#7A4A08', dur: 300 });
    ctx.foePose(function (g) { if (g > ROAR + 40 && g < BITE) return { anim: 'hit', tick: 1, dx: Math.round(-3 * eo(clamp((g - ROAR) / 200, 0, 1))), keep: 1 }; return null; });
    k.hit(BITE + 40, { dmg: 0, kb: 0, stop: 80, shake: 2, star: 9, sparks: 4 });
    ctx.path(BITE + 50, SLAM, function (g) { var tp = tipAt(ctx, A.figurehead, g, 36); return { x: tp.x + 8, y: tp.y + 30, rot: 0 }; });
    ctx.foePose(function (g) { return g > BITE + 50 && g < SLAM ? { anim: 'hurt_air', tick: 1, keep: 1 } : null; });
    k.hit(SLAM, { dmg: 260, size: 4, kb: 0, stop: 130, shake: 6, star: 0, sparks: 0, kill: 1, launch: [-60, 60, 0], death: 'launch', fall: 500 });
    ctx.path(SLAM, 5000, function (g) { var a = g - SLAM; return { x: HX - 34, y: Math.min(GY, GY - 20 + a * 0.4), rot: 0 }; });
    ctx.fx({ type: 'crack', g0: SLAM + 30, x: HX - 34, n: 5, r: 26, life: 800, seed: 7 }); B.boom(c, SLAM + 30, HX - 34, GY - 4, { r: 36 });
    ctx.key(100, WAKE + 30, ROAR + 60, BITE - 30, BITE + 40, BITE + 200, FLIP + 120, SLAM + 30, SLAM + 300); ctx.best = ROAR + 120; return ctx.finish(end);
  });

  /* 24 HOURGLASS DIRK: the weapon owns time */
  M4.make({ id: 'hourglass', name: 'HOURGLASS DIRK', rarity: 'legendary', kind: 'time dagger', idea: 'the weapon OWNS TIME and you can see the timer on it: he flips the dirk, sand starts to pour, the world slows to amber; four cuts hang frozen in the air until the last grain drops, then all land at once', port: 'easy: hourglass 9 sand states; slow = time scale; amber = palette swap; cut lines = 4 images' }, A.hourglass, function (ctx, k) {
    var f = ctx.f, c = ctx.c, FL = 220, ST = FL + 200, POS = [[-24, 0, 'flurry_b', 0], [26, -2, 'flurry_a', 0], [-20, -30, 'downslash', 2], [20, 0, 'flurry_c', 0]], CUT = ST + 80, GAP = 120, END = CUT + 4 * GAP + 120;
    var list = [[FL, k.idle()], [200, k.pose('cast', 3, HX)]];
    POS.forEach(function (p, i) { list.push([GAP, (function (p) { return function (g) { var fx = f.posAt(g).x - 6; return { anim: p[2], tick: p[3], x: fx + p[0], y: GY + p[1], flip: p[0] > 0 }; }; })(p)]); });
    list.push([END - CUT - 4 * GAP, k.pose('crouch', 3, HX + 50, { flip: false })]); list.push([300, function (g) { return B.hop(g, END, 300, HX + 50, HX, 12); }]); list.push([400, k.idle()]);
    var end = k.seq(list);
    M4.wpn(ctx, A.hourglass, { ang: M4.any(K([[FL, 62], [FL + 180, 62 + 720, 'cw', 'lin'], [ST, 782]])), s: function (g) { if (g < ST) return 0; return clamp((g - ST) / (END - ST), 0, 1); } });
    c.slow(ST, END - ST, 0.3); c.bg = function (g) { return g > ST && g < END ? 'gold' : 'deck'; };
    POS.forEach(function (p, i) { var g0 = CUT + i * GAP + 30, fx = f.x - 6, an = [0.5, -0.5, 1.4, 0][i]; ctx.draw(g0, END - g0 + 200, function (X, a, u, g) { var L = g < END ? 22 : 22 * (1 - (g - END) / 200); var x0 = fx - Math.cos(an) * L, y0 = GY - 32 - Math.sin(an) * L, x1 = fx + Math.cos(an) * L, y1 = GY - 32 + Math.sin(an) * L; X.fillStyle = COL.ink; pline(X, x0, y0 + 1, x1, y1 + 1, 3); X.fillStyle = g < END ? '#FFF0A8' : COL.white; pline(X, x0, y0, x1, y1, 2); if (g < END) { X.fillStyle = COL.gold; X.fillRect(R(x1), R(y1), 1, 1); } }); });
    ctx.foePose(function (g) { return g > ST && g < END ? { anim: 'idle', tick: 0, keep: 1 } : null; });
    k.hit(END, { dmg: '72x4', size: 3, kb: 0, stop: 140, shake: 5, star: 16, sparks: 14, kill: 1, death: 'shatter' }); f.death.inPlace = true; B.deathFx(c, f, END, 'shatter');
    c.word(ST + 10, 'TICK', { x: 60, y: 36, size: 28, col: '#FFF0A8', sh: '#7A4A10', dur: 700 });
    ctx.key(150, FL + 100, ST + 40, CUT + 60, CUT + GAP + 60, CUT + 3 * GAP + 60, END - 20, END, END + 150); ctx.best = CUT + 3 * GAP + 80; return ctx.finish(end);
  });
})();
