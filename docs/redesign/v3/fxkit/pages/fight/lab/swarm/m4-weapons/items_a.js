/* M4 items A: COMMON (the ship's own tools: each tests a different enemy REACTION) and RARE (each weapon has one mechanical trick). */
(function () {
  'use strict';
  var E = DJ, M4 = window.M4, A = window.M4ART, COL = E.COL, GY = E.GY, HX = E.HX, FX = E.FX, W = E.W, R = E.R, lerp = E.lerp, eo = E.eo, ei = E.ei, clamp = E.clamp, rng = E.rng, disc = E.disc, pline = E.pline, ring = E.ring, B = window.BEATS, K = M4.keys;
  function rect(X, x, y, w, h, c) { X.fillStyle = c; X.fillRect(R(x), R(y), R(w), R(h)); }

  /* ================= COMMON ================= */
  /* 1 RUSTED CUTLASS: the baseline */
  M4.make({ id: 'rustcut', name: 'RUSTED CUTLASS', rarity: 'common', kind: 'cutlass', idea: 'the baseline: one clean rising cut; the blade sheds rust flakes on contact, so even the cheapest weapon reacts to the hit', port: 'easy: 1 sprite x 16 angles, 1 smear copy, flakes = debris' }, A.rustcut, function (ctx, k) {
    var S = 330, end = k.seq([[260, k.idle()], [70, k.pose('crouch', 1, HX - 3, { sx: 1.06, sy: 0.94 })], [35, k.pose('flurry_a', 0, HX + 6, { sx: 1.12, sy: 0.92 })], [110, k.pose('flurry_a', 0, HX + 7)], [110, k.pose('flurry_a', 1, HX + 5)], [300, k.idle()]]);
    M4.wpn(ctx, A.rustcut, {}); M4.glintRun(ctx, 60, A.rustcut, 200);
    k.hit(S + 15, { dmg: 34, size: 3, stop: 50, shake: 1, kill: 1, launch: [260, -300, 9], death: 'star', sparkCols: ['#B4703C', '#E0A060', '#8A4A2A'], sparks: 9 }); B.deathFx(ctx.c, ctx.f, S + 15, 'star');
    ctx.key(100, S - 20, S + 10, S + 15.5, S + 60, S + 200, end - 100); ctx.best = S + 22; return ctx.finish(end);
  });

  /* 2 BELAYING PIN: blunt = comedy timing. bonk, the foe wobbles with a bump and stars, a tiny tap topples him */
  M4.make({ id: 'belaypin', name: 'BELAYING PIN', rarity: 'common', kind: 'club', idea: 'blunt is COMEDY: BONK, a bump swells on his head, stars circle, he wobbles; then the lightest tap topples him like a plank', port: 'easy: bump = 3 sprite sizes, stars exist (dizzy), topple = his defeated frames' }, A.belaypin, function (ctx, k) {
    var f = ctx.f, B1 = 300, T2 = 900;
    var end = k.seq([[200, k.idle()], [100, k.pose('downslash', 0, HX + 2)], [130, k.pose('downslash', 2, HX + 8)], [220, k.pose('downslash', 4, HX + 6)], [250, k.idle()], [60, k.pose('cast', 1, HX + 6)], [140, k.pose('flurry_c', 1, HX + 9)], [520, k.idle()]]);
    M4.wpn(ctx, A.belaypin, { ang: M4.any(K([[200, 30], [300, 330, 'ccw'], [330, 150, 'cw'], [560, 160], [650, 62]]), K([[860, 62], [900, 95], [1040, 100]])) });
    k.hit(B1 + 25, { dmg: 12, size: 2, kb: 1, stop: 90, shake: 2, star: 10, sy: -20, sparks: 0 });
    ctx.fx({ type: 'dizzy', g0: B1 + 60, x: f.x - 6, y: GY - 62, life: T2 - B1 - 20 });
    ctx.draw(B1 + 25, T2 - B1 + 400, function (X, a) { var r = Math.min(4, 1 + a / 40), x = f.x - 4, y = GY - 59 - r; if (a > T2 - B1 + 60) return; X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = '#E87A8A'; disc(X, x, y, r, 1); X.fillStyle = '#FFC0C8'; X.fillRect(R(x - r / 2), R(y - r / 2), 2, 1); });
    ctx.foePose(function (g) { if (g > B1 + 120 && g < T2 + 10) return { anim: 'hit', tick: 2, dx: Math.round(Math.sin((g - B1) / 70) * 2), keep: 1 }; return null; });
    k.hit(T2 + 30, { dmg: 1, size: 2, kb: 0, stop: 40, star: 4, sparks: 0, kill: 1, launch: [60, -60, 2], death: 'launch', fall: 520, num: [0, 6] });
    ctx.c.word(T2 + 60, 'BONK', { x: 152, y: 34, size: 44, col: COL.pale, sh: '#8A5A34', dur: 360 });
    ctx.key(150, B1 + 10, B1 + 25, B1 + 25.5, B1 + 200, 700, T2 + 30, T2 + 120, T2 + 300); ctx.best = B1 + 140; return ctx.finish(end);
  });

  /* 3 BOAT HOOK: reach and pull */
  M4.make({ id: 'boathook', name: 'BOAT HOOK', rarity: 'common', kind: 'pole hook', idea: 'REACH: the foe stands too far away; the hook catches his collar from across the deck, a heave drags him onto the pole butt', foeX: FX + 30, port: 'easy: pole x 16 angles; the foe is moved on a path (no new frames)' }, A.boathook, function (ctx, k) {
    var f = ctx.f, TH = 320, PULL = 470, BUTT = 660, x0 = HX - 12;
    var end = k.seq([[220, k.idle(x0)], [100, k.pose('crouch', 0, x0 - 2)], [150, k.pose('flurry_c', 0, x0 + 6, { sx: 1.1 })], [190, k.pose('land', 0, x0 - 2)], [60, k.pose('crouch', 3, x0 + 2)], [150, k.pose('flurry_a', 0, x0 + 6)], [460, k.idle(x0)]]);
    M4.wpn(ctx, A.boathook, { ang: K([[220, 62], [320, 100], [470, 92], [600, 70], [660, 40], [700, 20], [900, 50]]) });
    ctx.path(PULL + 20, 2000, function (g) { var q = clamp((g - PULL - 20) / 170, 0, 1), x = lerp(f.x, x0 + 40, ei(q)); return { x: x, y: GY, rot: 0 }; });
    ctx.foePose(function (g) { if (g > TH + 60 && g < BUTT) return { anim: 'hurt_air', tick: 0, keep: 1 }; return null; });
    ctx.draw(TH + 60, 60, function (X, a) { X.fillStyle = COL.pale; X.fillRect(R(f.x - 10), GY - 48, 5, 1); X.fillRect(R(f.x - 8), GY - 50, 1, 5); });
    k.hit(TH + 60, { dmg: 0, kb: 0, stop: 60, star: 5, sparks: 3 });
    ctx.fx({ type: 'speed', g0: PULL + 20, x0: x0 + 40, x1: f.x + 10, y0: GY - 50, y1: GY - 10, n: 8, seed: 5, life: 170, col: COL.pale, dir: -1 });
    k.hit(BUTT + 10, { dmg: 46, size: 3, kb: 0, stop: 80, shake: 2, kill: 1, launch: [210, -380, 9], death: 'star' }); B.deathFx(ctx.c, f, BUTT + 10, 'star');
    ctx.key(150, TH + 40, TH + 60, PULL + 60, PULL + 150, BUTT + 10, BUTT + 10.5, BUTT + 150); ctx.best = PULL + 90; return ctx.finish(end);
  });

  /* 4 GALLEY CLEAVER: the weapon gets stuck: a recovery beat */
  M4.make({ id: 'cleaver', name: 'GALLEY CLEAVER', rarity: 'common', kind: 'cleaver', idea: 'WEIGHT has a cost: the chop splits him, the cleaver bites into the deck and twangs; he has to wrench it out (splinters) before he can pose', port: 'easy: cleaver stuck = the same sprite at 4 wobble angles; splinters = debris' }, A.cleaver, function (ctx, k) {
    var f = ctx.f, C = 380, STUCK = C + 40, WR = 900;
    var end = k.seq([[230, k.idle()], [150, k.pose('downslash', 0, HX + 2, { sx: 0.95, sy: 1.05 })], [50, k.pose('downslash', 2, HX + 10)], [440, k.pose('land', 0, HX + 10)], [120, k.pose('crouch', 1, HX + 8)], [120, k.pose('flurry_a', 0, HX + 8)], [300, k.idle()]]);
    var tipX = HX + 32, tipY = GY;
    M4.wpn(ctx, A.cleaver, { ang: M4.any(K([[230, 62], [380, 330, 'ccw'], [420, 150, 'cw']]), K([[WR, 150], [WR + 60, 120], [WR + 120, 20], [WR + 240, 50]])), hide: function (g) { return g >= STUCK && g < WR; } });
    ctx.draw(STUCK, WR - STUCK, function (X, a) { var wob = a < 300 ? Math.round(Math.sin(a / 22) * 18 * (1 - a / 300)) : 0, ang = 160 + wob; M4.drawW(X, A.cleaver, tipX - Math.sin(ang * Math.PI / 180) * 13, tipY + Math.cos(ang * Math.PI / 180) * 13, ang); if (a < 280 && (Math.floor(a / 40) & 1)) { X.fillStyle = COL.pale; X.fillRect(tipX - 10, tipY - 18, 2, 1); X.fillRect(tipX + 8, tipY - 16, 2, 1); } });
    k.hit(C + 30, { dmg: 58, size: 3, kb: 0, stop: 110, shake: 3, kill: 1, death: 'split', star: 0 }); f.death.inPlace = true; B.deathFx(ctx.c, f, C + 30, 'split', { col: COL.pale });
    ctx.fx({ type: 'crack', g0: STUCK, x: tipX, n: 4, len: 10, life: 700, seed: 3 }); ctx.c.fx.push({ type: 'debris', g0: WR + 60, x: tipX, y: GY - 2, n: 9, seed: 9, spd: [80, 200], ang: [-2.6, -0.6], grav: 700, life: 500, cols: [COL.wood, COL.woodL, COL.dust], size: 2 });
    ctx.c.word(STUCK + 80, 'TWANG', { x: 176, y: 60, size: 34, col: COL.pale, sh: '#4A5468', dur: 300, tilt: -0.1 });
    ctx.key(200, C - 10, C + 30, C + 30.5, STUCK + 60, STUCK + 200, WR + 40, WR + 120, WR + 300); ctx.best = STUCK + 70; return ctx.finish(end);
  });

  /* 5 OAR: a long flat sweep; the payoff is LATER: a far splash */
  M4.make({ id: 'oar', name: 'SHIP\'S OAR', rarity: 'common', kind: 'two-hand sweep', idea: 'a DELAYED payoff: a batter\'s sweep sends him in a long arc over the rail; a beat later a tiny splash rises on the horizon', port: 'easy: oar x 16 angles; splash = 1 sheet; the arc is a path' }, A.oar, function (ctx, k) {
    var f = ctx.f, S = 420, SPL = S + 640;
    var end = k.seq([[200, k.idle()], [220, k.pose('crouch', 1, HX - 4, { sx: 1.08, sy: 0.92 })], [40, k.pose('flurry_b', 0, HX + 4, { sx: 1.15 })], [160, k.pose('flurry_a', 0, HX + 6)], [200, k.pose('flurry_a', 1, HX + 6)], [560, k.idle()]]);
    M4.wpn(ctx, A.oar, { ang: K([[200, 62], [420, 250, 'cw'], [445, 100, 'cw'], [520, 20, 'ccw'], [720, 10], [900, 62]]) });
    k.hit(S + 25, { dmg: 40, size: 3, kb: 0, stop: 90, shake: 3, star: 12, kill: 1, launch: [230, -330, 7], death: 'launch', fall: 99999 });
    ctx.path(S + 25, 5000, function (g) { var s = (g - S - 25) / 1000, x = f.x + 190 * s, y = GY - 4 - 300 * s + 420 * s * s; return { x: Math.min(x, 238), y: y, rot: 8 * s }; });
    var vis = f.visible.bind(f); f.visible = function (g) { if (g > S + 25 && g > SPL - 10) return false; return vis(g); };
    ctx.fx({ type: 'splash', g0: SPL, x: 236, y: 98, h: 14, w: 3, life: 600, seed: 5, back: 1 });
    ctx.fx({ type: 'speed', g0: S + 20, x0: HX + 10, x1: W, y0: GY - 60, y1: GY - 20, n: 7, seed: 2, life: 160, col: COL.pale });
    ctx.c.word(SPL + 40, 'PLOP', { x: 230, y: 70, size: 28, col: COL.pale, sh: COL.seaD || '#0E3E66', dur: 380 });
    ctx.key(150, S - 40, S + 10, S + 25, S + 120, S + 360, SPL + 20, SPL + 200); ctx.best = S + 60; return ctx.finish(end);
  });

  /* 6 DECK MOP: the weapon changes the floor and the foe defeats himself */
  M4.make({ id: 'mop', name: 'DECK MOP', rarity: 'common', kind: 'mop', idea: 'the weapon changes the FLOOR: one low swipe leaves a wet shining streak; the foe steps on it, his feet fly up and he lands flat', port: 'easy: wet streak = 1 image revealed left to right; slip = his tumble frames on a path' }, A.mop, function (ctx, k) {
    var f = ctx.f, SW = 300, SLIP = 760;
    var end = k.seq([[180, k.idle()], [120, k.pose('crouch', 0, HX)], [220, k.pose('flurry_b', 0, HX + 8)], [180, k.pose('flurry_b', 1, HX + 6)], [620, k.pose('victory', 0, HX)]]);
    M4.wpn(ctx, A.mop, { ang: K([[180, 62], [300, 250, 'cw'], [360, 140, 'ccw'], [520, 100], [700, 160], [900, 10], [1300, 10]]), s: function (g) { return 0.5 + Math.sin(g / 60) * 0.5; } });
    ctx.draw(SW + 40, 1100, function (X, a) { var L = Math.min(1, a / 160) * 62, x0 = HX + 14; rect(X, x0, GY + 1, L, 2, '#2A6A9A'); rect(X, x0, GY + 1, L, 1, '#8AD4FF'); if ((Math.floor(a / 120) & 1)) for (var i = 0; i < 4; i++) rect(X, x0 + 8 + i * 15, GY + 1, 2, 1, COL.white); }, 1);
    ctx.path(SW + 300, 5000, function (g) { var a = g - SW - 300; if (a < 0) return { x: f.x, y: GY, rot: 0 }; var s = a / 1000; return { x: f.x - 30 * Math.min(1, s * 3), y: Math.min(GY, GY - 160 * s + 900 * s * s), rot: 0 }; });
    ctx.foePose(function (g) { var a = g - SW - 300; if (a >= 0 && a < 120) return { anim: 'hurt_air', tick: 0, keep: 1 }; if (a >= 120 && a < 700) return { anim: 'defeated', tick: Math.min(11, 6 + Math.floor((a - 120) / 40)), keep: 1 }; return null; });
    var vis = f.visible.bind(f); f.visible = function (g) { if (g > SW + 1000) return false; return vis(g); };
    k.hit(SW + 420, { dmg: 22, size: 3, kb: 0, stop: 70, shake: 3, star: 8, sy: 22, sparks: 0, num: [0, 10] });
    ctx.fx({ type: 'parts', g0: SW + 300, x: f.x - 6, y: GY, n: 8, seed: 4, spd: [60, 140], ang: [-2.6, -0.5], grav: 600, life: 400, cols: ['#8AD4FF', COL.white], size: 1 });
    ctx.c.word(SW + 310, 'SQUEAK', { x: 170, y: 52, size: 30, col: '#8AD4FF', sh: '#0E3E66', dur: 340, tilt: 0.12 });
    ctx.key(150, SW + 40, SW + 160, SW + 300, SW + 360, SW + 420, SW + 600, SW + 900); ctx.best = SW + 350; return ctx.finish(end);
  });

  /* ================= RARE ================= */
  /* 7 SPYGLASS BLADE: length is the trick */
  M4.make({ id: 'spyglass', name: 'SPYGLASS BLADE', rarity: 'rare', kind: 'telescoping sword', idea: 'LENGTH as the trick: he sights the far foe through it like a spyglass (lens glint), then CLICK-CLICK-CLICK it telescopes across the deck and stabs without a step', foeX: FX + 34, port: 'easy: 4 pre-drawn lengths x 16 angles (or 3 segment sprites slid along the axis)' }, A.spyglass, function (ctx, k) {
    var f = ctx.f, SIGHT = 200, C1 = 520, STAB = C1 + 90, BACK = STAB + 360;
    var end = k.seq([[200, k.idle()], [320, k.pose('flurry_c', 1, HX - 4)], [90, k.pose('flurry_c', 0, HX - 2)], [360, k.pose('flurry_c', 1, HX - 2)], [300, k.idle()]]);
    M4.wpn(ctx, A.spyglass, { ang: K([[0, 62], [SIGHT, 80], [C1, 88], [BACK, 88], [BACK + 200, 62]]), s: function (g) { if (g < C1) return 0; if (g < STAB) return Math.min(1, Math.floor((g - C1) / 30 + 1) / 3); if (g < BACK) return 1; return Math.max(0, 1 - (g - BACK) / 120); } });
    ctx.draw(SIGHT + 60, C1 - SIGHT - 60, function (X, a, u, g) { var st = ctx.wstate(g); if (!st) return; var tp = M4.tip(A.spyglass, st.x, st.y, st.ang, 12), on = Math.floor(a / 90) & 1; X.fillStyle = on ? COL.white : COL.cyanL; X.fillRect(R(tp.x), R(tp.y) - 2, 1, 5); X.fillRect(R(tp.x) - 2, R(tp.y), 5, 1); });
    ctx.draw(SIGHT + 120, C1 - SIGHT - 100, function (X, a) { var r = 14 - Math.min(8, Math.floor(a / 60) * 2); X.fillStyle = COL.pale; ring(X, f.x - 6, GY - 38, r, 1, 1, 1); });
    [0, 1, 2].forEach(function (i) { ctx.draw(C1 + i * 30, 70, function (X, a, u, g) { var st = ctx.wstate(g); var tp = M4.tip(A.spyglass, st.x, st.y, st.ang, 6 + (i + 1) * 9); X.fillStyle = COL.gold; X.fillRect(R(tp.x) - 1, R(tp.y) - 4, 3, 2); X.fillRect(R(tp.x) - 1, R(tp.y) + 3, 3, 2); }); });
    ctx.c.word(C1 + 20, 'CLICK', { x: 120, y: 48, size: 26, col: COL.gold, sh: '#8A5A14', dur: 120 });
    k.hit(STAB + 5, { dmg: 72, size: 3, kb: 3, stop: 100, shake: 2, star: 10, kill: 1, launch: [300, -240, 8], death: 'star' }); B.deathFx(ctx.c, f, STAB + 5, 'star');
    ctx.key(100, SIGHT + 200, C1 + 20, C1 + 50, STAB, STAB + 5.5, STAB + 200, BACK + 60, BACK + 200); ctx.best = STAB + 30; return ctx.finish(end);
  });

  /* 8 LANTERN FLAIL: the light source moves */
  M4.make({ id: 'lantern', name: 'LANTERN FLAIL', rarity: 'rare', kind: 'flail', idea: 'the weapon IS the light: the deck goes dark, a lit lantern on a chain whirls overhead and the pool of light and every shadow swing with it; the slam throws sparks', port: 'medium: light pool = 1 transparent ellipse image moved; shadows = 2 dark ellipse images; dark = a night palette', noBackBarrels: 1 }, A.lantern, function (ctx, k) {
    var f = ctx.f, c = ctx.c, WH = 260, SL = 900, L = 15;
    var end = k.seq([[WH, k.idle()], [SL - WH, k.pose('victory', 1, HX - 2)], [60, k.pose('downslash', 0, HX + 2)], [200, k.pose('downslash', 2, HX + 8)], [420, k.idle()]]);
    c.bg = function (g) { return g > 120 && g < SL + 600 ? 'night' : 'deck'; }; c.dim = function (g) { return g > 120 && g < SL + 600 ? 0.42 : 0; }; ctx.lanternLit = false;
    function head(g) { var st = ctx.wstate(g); if (!st) return null; var hx = st.x + Math.sin(st.ang * Math.PI / 180) * 4, hy = st.y - Math.cos(st.ang * Math.PI / 180) * 4, a;
      if (g < WH) a = Math.PI / 2 + Math.sin(g / 140) * 0.3; else if (g < SL) a = Math.PI / 2 + (g - WH) / 1000 * 2 * Math.PI * (1.2 + (g - WH) / 500); else if (g < SL + 120) a = lerp(Math.PI * 2.1, Math.PI * 2.5, eo((g - SL) / 120)) ; else a = Math.PI / 2 + Math.sin((g - SL) / 90) * 0.4 * Math.max(0, 1 - (g - SL - 120) / 500);
      var Lr = g >= SL && g < SL + 140 ? 22 : L; return { x: hx + Math.cos(a) * Lr, y: Math.min(GY - 16, hy + Math.sin(a) * Lr * (g >= WH && g < SL ? 0.55 : 1) - (g >= WH && g < SL ? 14 : 0)), hx: hx, hy: hy }; }
    M4.wpn(ctx, A.lantern, { ang: K([[0, 30], [WH, 0], [SL, 0], [SL + 60, 300], [SL + 120, 140, 'cw'], [SL + 500, 62]]) });
    ctx.paint(function (X, g, t, layer) { var h = head(g); if (!h) return; var lit = g > 60;
      if (layer === 'back' && lit) { var dx = h.x; X.fillStyle = '#3A2A3A'; disc(X, h.x, h.y + 4, 26, 1); X.fillStyle = '#5A3E3A'; disc(X, h.x, h.y + 4, 16, 1); X.fillStyle = '#7A5440'; disc(X, h.x, h.y + 4, 9, 1); M4.pool(X, dx, GY + 2, 40, '#7A4E2C', '#A8743C'); var sh = (HX - dx) * 0.5; rect(X, HX - 8 + sh, GY + 1, 18, 2, 'rgba(10,6,14,0.6)'); rect(X, f.posAt(g).x - 14 + (f.posAt(g).x - dx) * 0.4, GY + 1, 18, 2, 'rgba(10,6,14,0.6)'); }
      if (layer === 'front') { X.fillStyle = COL.ink; pline(X, h.hx, h.hy, h.x, h.y, 1); var n = Math.floor(Math.hypot(h.x - h.hx, h.y - h.hy) / 3); for (var i = 1; i < n; i++) { X.fillStyle = i & 1 ? '#9AA6B8' : '#4A5468'; X.fillRect(R(lerp(h.hx, h.x, i / n)), R(lerp(h.hy, h.y, i / n)), 1, 1); }
        var x = R(h.x), y = R(h.y); rect(X, x - 6, y - 1, 13, 16, COL.ink); rect(X, x - 5, y, 11, 14, '#8A5A14'); rect(X, x - 4, y + 2, 9, 10, lit ? COL.fire : '#3A3040'); if (lit) { rect(X, x - 2, y + 3, 5, 7, COL.pale); rect(X, x - 1, y + 5, 3, 3, COL.white); } rect(X, x - 1, y, 3, 14, '#8A5A14'); rect(X, x - 6, y - 3, 13, 3, '#C98A1C'); rect(X, x - 2, y - 5, 5, 2, '#C98A1C'); rect(X, x - 5, y + 13, 11, 2, '#C98A1C');
        if (lit && g > WH && g < SL) { X.fillStyle = COL.gold; for (var j = 1; j < 4; j++) { var hp = head(g - j * 25); if (hp) X.fillRect(R(hp.x), R(hp.y + 4), 2, 2); } } } });
    k.hit(SL + 110, { dmg: 88, size: 3, kb: 5, stop: 110, shake: 4, star: 12, kill: 1, launch: [240, -320, 9], death: 'star', sparkCols: [COL.gold, COL.fire, COL.pale], sparks: 14 }); B.deathFx(c, f, SL + 110, 'star');
    ctx.key(120, WH + 150, WH + 350, SL - 80, SL + 110, SL + 110.5, SL + 300); ctx.best = WH + 420; return ctx.finish(end);
  });

  /* 9 TIDE-GLASS SABRE: physics inside the weapon */
  M4.make({ id: 'tideglass', name: 'TIDE-GLASS SABRE', rarity: 'rare', kind: 'glass sabre', idea: 'PHYSICS INSIDE the weapon: sea water in a glass blade runs to the hilt as he raises it, rushes to the tip in the swing and bursts out on contact; spray from the sea refills it', port: 'easy: 8 water positions x 16 angles (or 1 water image slid inside the blade); spray = drops' }, A.tideglass, function (ctx, k) {
    var f = ctx.f, UP = 220, S = 560, REF = S + 300;
    var end = k.seq([[UP, k.idle()], [S - UP, k.pose('downslash', 0, HX)], [40, k.pose('downslash', 2, HX + 8)], [260, k.pose('downslash', 4, HX + 6)], [520, k.idle()]]);
    M4.wpn(ctx, A.tideglass, { ang: K([[0, 62], [UP, 62], [UP + 200, 345], [S, 335], [S + 40, 150, 'cw'], [S + 300, 160], [S + 500, 62]]),
      s: function (g) { if (g < UP) return 0.3; if (g < S) return 0; if (g < S + 40) return 1; return 0.9; }, fr: function (g) { return g > S + 35 && g < REF + 200 ? 1 : 0; } });
    k.hit(S + 30, { dmg: 64, size: 3, kb: 4, stop: 90, shake: 3, star: 10, kill: 1, launch: [280, -300, 9], death: 'star', sparkCols: ['#5FD4FF', '#C8F4FF', COL.white], sparks: 16, col: '#C8F4FF' }); B.deathFx(ctx.c, f, S + 30, 'star');
    ctx.fx({ type: 'splash', g0: S + 30, x: f.x - 4, y: GY - 6, h: 22, w: 5, life: 420, seed: 3 });
    ctx.draw(REF, 220, function (X, a, u, g) { var st = ctx.wstate(g); if (!st) return; var tp = M4.tip(A.tideglass, st.x, st.y, st.ang, 14); for (var i = 0; i < 6; i++) { var q = clamp(u * 1.4 - i * 0.07, 0, 1), sx = 60 + i * 26, sy = 98; X.fillStyle = i & 1 ? '#5FD4FF' : COL.white; X.fillRect(R(lerp(sx, tp.x, q)), R(lerp(sy, tp.y, q) - Math.sin(Math.PI * q) * 30), 2, 2); } });
    ctx.fx({ type: 'splash', g0: REF - 60, x: 80, y: 98, h: 10, w: 3, life: 300, seed: 8, back: 1 });
    ctx.key(100, UP + 250, S + 10, S + 30, S + 30.5, S + 160, REF + 100, REF + 230); ctx.best = S + 30.5; return ctx.finish(end);
  });

  /* 10 COMPASS RAPIER: the tell is on the weapon */
  M4.make({ id: 'compass', name: 'COMPASS RAPIER', rarity: 'rare', kind: 'rapier', idea: 'the TELL lives on the weapon: the compass in the guard spins wildly, then LOCKS on the foe with a red tick; the hit is certain: one thrust, a beat of nothing, he falls', foeX: FX + 18, port: 'easy: needle = 1 small image rotated in 16 steps; guard disc in the sword sprite' }, A.compass, function (ctx, k) {
    var f = ctx.f, LOCK = 520, TH = LOCK + 140, FALL = TH + 380;
    var end = k.seq([[LOCK - 60, k.pose('flurry_c', 1, HX - 4)], [140, k.pose('crouch', 3, HX - 4)], [70, M4.slide(HX - 4, HX + 26, LOCK + 80, 70, 'flurry_c', 0)], [380, k.pose('flurry_c', 1, HX + 26)], [160, M4.slide(HX + 26, HX, FALL, 160, 'jump', 0)], [300, k.idle()]]);
    M4.wpn(ctx, A.compass, { ang: K([[0, 75], [LOCK, 78], [LOCK + 80, 100], [TH, 90], [FALL, 90], [FALL + 200, 62]]),
      idle: function (X, st, g) { var a = st.ang * Math.PI / 180, cx = st.x + Math.sin(a) * 2.3, cy = st.y - Math.cos(a) * 2.3, fp = f.posAt(g), tgt = Math.atan2(GY - 34 - cy, fp.x - 6 - cx), na = g < LOCK ? g / 22 + Math.sin(g / 90) * 3 : tgt; if (g >= LOCK - 120 && g < LOCK) na = tgt + Math.sin((g - LOCK) / 12) * (LOCK - g) / 60;
        X.fillStyle = COL.red; pline(X, cx, cy, cx + Math.cos(na) * 3.6, cy + Math.sin(na) * 3.6, 1); X.fillStyle = COL.ink; X.fillRect(R(cx - Math.cos(na) * 1.5), R(cy - Math.sin(na) * 1.5), 1, 1); } });
    ctx.fx({ type: 'reticle', g0: LOCK - 20, x: f.x - 6, y: GY - 36, r0: 18, r1: 6, steps: 3, lock: 120, life: TH - LOCK + 40 });
    ctx.c.word(LOCK + 10, '!', { x: 120, y: 54, size: 40, col: COL.red, sh: COL.ink, dur: 200 });
    k.hit(TH, { dmg: 0, kb: 0, stop: 140, star: 7, sparks: 3 }); ctx.c.slow(TH + 10, 260, 0.35);
    ctx.foePose(function (g) { return g > TH && g < FALL ? { anim: 'idle', tick: 0, keep: 1 } : null; });
    k.hit(FALL, { dmg: 96, size: 3, kb: 2, stop: 60, star: 0, sparks: 6, kill: 1, launch: [120, -120, 5], death: 'launch', fall: 500 });
    ctx.key(120, LOCK - 140, LOCK, LOCK + 60, TH, TH + 150, FALL, FALL + 120); ctx.best = LOCK + 40; return ctx.finish(end);
  });

  /* 11 CORAL CLUB: grows on every hit */
  M4.make({ id: 'coral', name: 'CORAL CLUB', rarity: 'rare', kind: 'growing club', idea: 'a weapon that GROWS: every hit sprouts a new coral branch on the club, visibly bigger each swing; the third, fully grown, bursts into pink shards', port: 'easy: 4 growth sprites x 16 angles; shards = debris' }, A.coral, function (ctx, k) {
    var f = ctx.f, H1 = 300, H2 = 560, H3 = 860;
    var end = k.seq([[220, k.idle()], [60, k.pose('crouch', 0, HX)], [200, k.pose('flurry_a', 0, HX + 7)], [60, k.pose('flurry_a', 1, HX + 6)], [200, k.pose('flurry_b', 0, HX + 8)], [100, k.pose('downslash', 0, HX + 4)], [240, k.pose('downslash', 2, HX + 10)], [360, k.idle()]]);
    M4.wpn(ctx, A.coral, { ang: K([[220, 62], [280, 300], [H1, 10, 'cw'], [480, 20], [H2 - 20, 300, 'ccw'], [H2, 150, 'cw'], [720, 160], [H3 - 30, 330, 'ccw'], [H3, 155, 'cw'], [1200, 160], [1360, 62]]), fr: function (g) { return g < H1 + 10 ? 0 : g < H2 + 10 ? 1 : g < H3 + 10 ? 2 : g < H3 + 60 ? 4 : 0; } });
    k.hit(H1 + 10, { dmg: 18, size: 2, kb: 3, stop: 50, star: 7, sparkCols: ['#FF8A9A', '#FFD0D8'] }); k.hit(H2 + 10, { dmg: 31, size: 2, kb: 3, stop: 60, star: 9, shake: 1, sparkCols: ['#FF8A9A', '#FFD0D8'] });
    k.hit(H3 + 10, { dmg: 77, size: 3, kb: 0, stop: 110, shake: 4, star: 14, kill: 1, launch: [250, -330, 10], death: 'star', sparkCols: ['#FF8A9A', '#FFD0D8', COL.pale], sparks: 16 }); B.deathFx(ctx.c, f, H3 + 10, 'star');
    ctx.c.fx.push({ type: 'debris', g0: H3 + 60, x: HX + 30, y: GY - 30, n: 14, seed: 9, spd: [90, 230], ang: [-3, 0], grav: 700, life: 600, cols: ['#D8506A', '#FF8A9A', '#FFD0D8'], size: 2 });
    [H1, H2].forEach(function (h) { ctx.draw(h + 10, 160, function (X, a, u, g) { var st = ctx.wstate(g); var tp = M4.tip(A.coral, st.x, st.y, st.ang, 14); X.fillStyle = '#FFD0D8'; ring(X, tp.x, tp.y, 3 + u * 6, 1, 1, u > 0.6 ? 0.5 : 1); }); });
    ctx.key(150, H1 + 10, H1 + 100, H2 + 10, H2 + 120, H3 - 10, H3 + 10, H3 + 70, H3 + 300); ctx.best = H3 - 6; return ctx.finish(end);
  });

  /* 12 BOARDING AXE: throw on a rope, yank home */
  M4.make({ id: 'boardaxe', name: 'BOARDING AXE', rarity: 'rare', kind: 'thrown axe on a rope', idea: 'the weapon LEAVES the hand: thrown spinning on a rope, THUNK into him, the rope snaps taut, a yank pulls it home and spins him off his feet; caught with a glint', foeX: FX + 24, port: 'easy: axe x 16 angles (spin = cycle them); rope = segment images' }, A.boardaxe, function (ctx, k) {
    var f = ctx.f, TH = 300, HIT = TH + 160, YK = HIT + 260, HOME = YK + 160;
    var end = k.seq([[200, k.idle()], [100, k.pose('crouch', 0, HX - 2)], [160, k.pose('flurry_c', 0, HX + 4)], [260, k.pose('flurry_c', 1, HX + 3)], [160, k.pose('land', 0, HX - 4)], [400, k.pose('victory', 1, HX)]]);
    var handAt = function (g) { return M4.handOfPose(ctx.c.hero(g)); };
    function axePos(g) { var tx = f.x - 10, ty = GY - 34; if (g < TH || g >= HOME) return null; if (g < HIT) { var q = (g - TH) / (HIT - TH), h = handAt(TH); return { x: lerp(h.x, tx, q), y: lerp(h.y, ty, q) - Math.sin(Math.PI * q) * 16, ang: 90 + q * 1080 }; } if (g < YK) return { x: tx, y: ty, ang: 260 + (g < HIT + 120 ? Math.sin((g - HIT) / 15) * 10 * (1 - (g - HIT) / 120) : 0) }; var q2 = (g - YK) / (HOME - YK), h2 = handAt(g); return { x: lerp(tx, h2.x, ei(q2)), y: lerp(ty, h2.y, ei(q2)) - Math.sin(Math.PI * q2) * 10, ang: 260 - q2 * 720 }; }
    M4.wpn(ctx, A.boardaxe, { at: function (g) { var p = axePos(g); return p ? { x: p.x, y: p.y, ang: p.ang } : null; }, ang: function (g) { var p = axePos(g); return p ? p.ang : undefined; }, smear: false });
    M4.wpn(ctx, A.boardaxe, { hide: function (g) { return g >= TH && g < HOME; }, ang: K([[0, 62], [TH, 300], [TH + 10, 90]]) });
    ctx.fx({ type: 'rope', g0: TH, life: HOME - TH, ends: function (g) { var p = axePos(g), h = handAt(g); if (!p || !h) return null; var tight = g >= HIT + 140 && g < YK + 40; return { x0: h.x, y0: h.y, x1: p.x, y1: p.y, sag: tight ? 0 : 8, wave: g >= YK && g < YK + 60 ? 2 : 0 }; } });
    k.hit(HIT, { dmg: 26, size: 2, kb: 2, stop: 80, shake: 2, star: 8 }); ctx.c.word(HIT + 20, 'THUNK', { x: 178, y: 50, size: 30, col: COL.pale, sh: '#4A5468', dur: 260 });
    k.hit(YK + 30, { dmg: 54, size: 3, kb: 0, stop: 60, star: 0, kill: 1, launch: [-40, -380, 16], death: 'launch', fall: 700, num: [0, -6] });
    ctx.fx({ type: 'glint', g0: HOME, x: HX + 6, y: GY - 52, s: 7, life: 200, col: COL.pale });
    ctx.key(150, TH + 60, TH + 120, HIT, HIT + 160, YK + 40, YK + 120, HOME + 20); ctx.best = TH + 100; return ctx.finish(end);
  });
})();
