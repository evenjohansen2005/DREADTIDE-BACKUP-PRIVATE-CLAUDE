/* S6 ULTIMATES, items 4-6: WORLD WRAP, FULL DAY, TORN PAGE. */
(function () {
  'use strict';
  var E = DJ, K = window.S6, W = E.W, H = E.H, GY = E.GY, HX = E.HX, COL = E.COL, rng = E.rng, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, B = window.BEATS, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px;
  var T0 = K.T0, hit = K.hit, kill = K.kill, fin = K.fin;
  var MY = '#FF2E63', MYD = '#5A0A18', MYL = '#FFC0D0';
  function cut(c, g, ms, text, art, o) { o = o || {}; c.stop(g, ms, 'cutin'); c.cutins.push({ g: g, text: text, tx: o.tx || 640, ty: o.ty || 610, size: o.size || 112, slide: false, textCol: o.col || '#FF8070', draw: function (L, age, dur) { L.fillStyle = COL.blk; L.fillRect(0, 0, W, H); art(L, age, dur); } }); }
  /* a hit at a free point (the skill draws the foe itself): star, sparks, stop, shake, number */
  function hitAt(c, g, x, y, o) { o = o || {}; if (o.stop) c.stop(g, o.stop); if (o.shake) c.shakes.push({ g: g, amp: o.shake, dur: o.shake * 50 + 60, dir: 'xy' });
    c.fx.push({ type: 'star', g0: g, x: x, y: y, L: o.star || 10, col: o.col || MYL, life: 110 }); c.fx.push({ type: 'parts', g0: g, x: x, y: y, n: o.sparks || 8, seed: g * 7 + 3, spd: [90, 220], ang: [-3, 0.2], grav: 500, life: 260, cols: [COL.gold, MY, COL.pale], streak: 0.035, size: 1 });
    if (o.dmg) c.nums.push({ g0: g, x: o.nx === undefined ? x : o.nx, y: o.ny === undefined ? y - 26 : o.ny, v: String(o.dmg), s: o.size || 2, col: o.ncol || COL.pale, shade: o.nshade || MY, life: o.life || 600, count: o.count, from: o.from, to: o.dmg, rd: o.rd || 0 });
    if (o.kill) c.kills.push(g); }
  function heroP(X, p) { if (!p || p.hide) return; E.fig(X, p.h || E.hero, { anim: p.anim, tick: p.tick, x: p.x, y: p.y === undefined ? GY : p.y, flip: p.flip, trail: p.trail || MY, sx: p.sx, sy: p.sy, rot: p.rot, nw: p.nw === undefined ? 1 : p.nw }); }
  function shatter(c, f, g, x, y, pow) { c.fx.push({ type: 'shards', g0: g, life: 760, blocks: E.shatterBlocks(f.h, 'hit', 1, true, R(x), R(y), x - 14, y - 30, g + 9, pow || 1) }); }

  /* ================================================================ 4. WORLD WRAP (the screen is a loop: what leaves one edge comes in at the other) */
  K.reg('wrap', { name: 'WORLD WRAP', rarity: 'mythical', foe: 'fencer',
    idea: 'the screen edges become one portal: a thrust sends him out of the right edge, he flies back in from the LEFT, behind the hero, who turns and cuts him as he passes; each lap faster (high, low, a streak), the fourth time the hero stops him dead with a slam into the deck; the portal edges close',
    ideaFull: 'NEW BEAT: the slam sends him through the deck and out of the BOTTOM edge; he drops in from the top of the sky, knocks the goal plate down on the way and lands on the hero\'s rising cut',
    port: 'easy: the foe is one moving label (tumble frames + 2 darker after-images); four edge glow strips; ripple sprite at the exits; nothing per pixel',
    weak: 'the second and third laps are fast enough that a still shows only a streak; the portal edges are thin strips (3 px)' }, function (full) {
    var T = T0({ name: 'WORLD WRAP', rarity: 'mythical', foe: 'fencer', trail: MY, noShout: 1, sword: 1, dx: 10 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 220, D0 = 240, H1 = 290, HC = 120, BL = HC - 14, LAPS = [[370, 150, GY - 20, 'a'], [520, 110, GY - 2, 'b'], [630, 80, GY - 12, 'c']], P4 = 710, FIN = 770, DN = 860, TOP = 900, RISE = 1000, END = full ? RISE : FIN;
    cut(c, CI, 600, 'WORLD WRAP!', function (L, age) { var bc = K.blank('ci4', 56, 56), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 2); L.fillStyle = MYD; L.fillRect(0, 30, W, 60); for (var i = -1; i < 4; i++) { var x = R(((i * 90 - age * 0.35) % 360 + 360) % 360) - 90; L.drawImage(bc, x, 32); } L.fillStyle = MY; L.fillRect(0, 30, 3, 60); L.fillRect(W - 3, 30, 3, 60); L.fillRect(0, 29, W, 1); L.fillRect(0, 90, W, 1); }, { ty: 600 });
    function cross(l) { return l[0] + l[1] * (BL + 30) / (W + 60); }
    var CON = LAPS.map(cross);
    /* the foe's flight */
    function fp(g) { if (g < H1) return null;
      if (g < LAPS[0][0]) { var q = (g - H1) / (LAPS[0][0] - H1); return { x: lerp(f.x, W + 30, ei(q)), y: GY - 20 * Math.sin(q * 1.5), an: 'tumble', lap: 0 }; }
      for (var i = 0; i < LAPS.length; i++) { var l = LAPS[i]; if (g < l[0] + l[1]) { var u = (g - l[0]) / l[1]; return { x: lerp(-30, W + 30, u), y: l[2], an: 'tumble', lap: i + 1 }; } }
      if (g < FIN) { var u2 = (g - P4) / (FIN - P4); return { x: lerp(-30, BL - 14, eo(u2)), y: GY - 30 + 10 * u2, an: 'hurt_air', lap: 4 }; }
      if (!full) return { x: BL - 14, y: GY, an: 'hit', lap: 5, dead: g >= FIN };
      if (g < DN) { var u3 = (g - FIN) / (DN - FIN); return { x: BL - 14, y: lerp(GY, H + 70, ei(u3)), an: 'hurt_air', lap: 5 }; }
      if (g < TOP) return null;
      if (g < RISE) { var u4 = (g - TOP) / (RISE - TOP); return { x: BL - 16, y: lerp(-10, GY - 24, ei(u4)), an: 'tumble', lap: 6 }; }
      return { x: BL - 16, y: GY - 24, an: 'hit', lap: 7, dead: true }; }
    T.own(H1, 1e9, function (X, g) { var p = fp(g); if (!p || p.dead) return; var tk = Math.floor(g / 40) & 3;
      if (p.lap >= 2 && p.lap <= 3) { if (p.lap === 3) { var q = fp(g - 22); if (q && q.lap === p.lap) E.fig(X, f.h, { anim: 'tumble', tick: tk, x: q.x, y: q.y, flip: true, mode: 'fill:' + MYD }); } X.fillStyle = MYL; for (var j = 0; j < 4; j++) X.fillRect(R(p.x) - 40 - j * 9, R(p.y) - 40 + j * 6, 26 - j * 4, 1); }
      if (p.lap >= 0 && p.lap <= 4 && p.lap !== 2 && p.lap !== 3 && !p.dead && p.an !== 'hit') { X.fillStyle = MYL; for (var j2 = 0; j2 < 4; j2++) X.fillRect(R(p.x) - 34 - j2 * 7, R(p.y) - 44 + j2 * 7, 20 - j2 * 3, 1); }
      E.fig(X, f.h, { anim: p.an, tick: p.an === 'hit' ? 1 : tk, x: p.x, y: p.y, flip: true }); });
    /* hero */
    T.pose(0, CI, function (g) { return { anim: 'crouch', tick: 3, x: HX - 3 * eo(g / CI), sx: 1.06, sy: 0.94 }; });
    c.fx.push({ type: 'glint', g0: 140, x: HX - 12, y: GY - 56, life: 90 });
    T.pose(CI, H1 + 1, function (g) { return g < D0 ? { anim: 'crouch', tick: 3, x: HX - 3 } : E.swing2(g, D0, { kind: 'c', ant: 20, str: 30, lunge: 16, x: lerp(HX, cx - 40, eo(clamp((g - D0) / 50, 0, 1))) }); });
    T.pose(H1, LAPS[0][0], function (g) { var q = (g - H1) / (LAPS[0][0] - H1); return { anim: q < 0.5 ? 'flurry_c' : 'idle', tick: q < 0.5 ? 2 : 0, x: lerp(cx - 30, HC, eo(q)), flip: q > 0.6 }; });
    LAPS.forEach(function (l, i) { var cc = CON[i], nx = i + 1 < LAPS.length ? CON[i + 1] - 60 : P4; T.pose(cc - 50, nx, function (g) { var p = E.swing2(g, cc - 50, { kind: l[3], ant: 30, str: 20, lunge: 4, x: HC, flip: true }); return p; }); });
    T.pose(P4, FIN + 300, function (g) { var a = g - FIN; return a < -40 ? { anim: 'jump', tick: 0, x: HC - 4, y: GY - R(12 * eo((g - P4) / (FIN - 40 - P4))), flip: true } : { anim: 'downslash', tick: a < 0 ? 2 : a < 120 ? 3 : 4, x: HC - 4, flip: true, y: a < 0 ? GY - 12 : GY }; });
    c.slow(LAPS[0][0] - 20, 80, 0.4);
    LAPS.forEach(function (l, i) { var cc = CON[i]; hitAt(c, cc, BL, l[2] - 30, { stop: [70, 60, 50][i], shake: 2 + i, star: 9 + i * 2 });
      c.fx.push({ type: 'arc', g0: cc - 14, x: BL, y: l[2] - 30, r: 26, a0: i === 1 ? 2.4 : 0.6, a1: i === 1 ? 4.6 : -1.6, th: 5, life: 130, col: MYL, edge: MY, deep: MYD }); });
    hitAt(c, H1, f.x - 6, GY - 30, { stop: 80, shake: 3 });
    /* portal ripples at the exits */
    [H1 + 70].concat(LAPS.map(function (l) { return l[0] + l[1] - 20; })).forEach(function (g, i) { c.fx.push({ type: 'ring', g0: g, x: W - 2, y: i === 0 ? GY - 34 : LAPS[Math.max(0, i - 1)][2] - 30, r0: 3, r1: 22, th: 2, sq: 1.6, col: MY, col2: MYL, life: 200 }); });
    LAPS.concat([[P4]]).forEach(function (l) { c.fx.push({ type: 'ring', g0: l[0] + 10, x: 1, y: (l[2] || GY - 10) - 30, r0: 3, r1: 22, th: 2, sq: 1.6, col: MY, col2: MYL, life: 200 }); });
    c.sway = function (g) { var a = -1; LAPS.forEach(function (l) { if (g >= l[0] && g < l[0] + 300) a = g - l[0]; }); return a < 0 ? 0 : R(6 * Math.sin(a / 40) * (1 - a / 300)); };
    if (!full) { hitAt(c, FIN, BL - 14, GY - 26, { stop: 200, shake: 7, dmg: 9999, size: 4, ncol: COL.gold, nshade: COL.orange, star: 16, sparks: 14, kill: 1, count: 260, from: 5600, life: 900 }); shatter(c, f, FIN, BL - 14, GY, 1.2); B.boom(c, FIN, BL - 14, GY - 6, { cols: [MY, MYL], r: 36 }); c.fx.push({ type: 'crack', g0: FIN, x: BL - 14, y: GY, n: 7, seed: 4, life: 900 }); }
    else { hitAt(c, FIN, BL - 14, GY - 26, { stop: 120, shake: 5, star: 12, sparks: 10 }); c.fx.push({ type: 'debris', g0: FIN + 20, x: BL - 14, y: GY, n: 14, seed: 6, spd: [130, 280], ang: [-2.8, -0.3], grav: 900, life: 560, cols: [COL.wood, COL.woodD, COL.woodL], size: 2 });
      c.fx.push({ type: 'ring', g0: DN - 10, x: BL - 14, y: H - 2, r0: 3, r1: 26, th: 2, sq: 0.5, col: MY, col2: MYL, life: 200 }); c.fx.push({ type: 'ring', g0: TOP + 5, x: BL - 16, y: 1, r0: 3, r1: 26, th: 2, sq: 0.5, col: MY, col2: MYL, life: 200 });
      T.pose(FIN + 120, RISE + 300, function (g) { var a = g - (RISE - 50); return a < 0 ? { anim: 'crouch', tick: 0, x: HC - 4, flip: true, sx: 1.06, sy: 0.94 } : { anim: 'flurry_a', tick: a < 50 ? 0 : a < 150 ? 1 : 2, x: HC - 4, flip: true }; });
      c.fx.push({ type: 'arc', g0: RISE - 10, x: BL - 16, y: GY - 44, r: 30, a0: 1.9, a1: 5.4, th: 6, life: 150, col: MYL, edge: MY, deep: MYD });
      hitAt(c, RISE, BL - 16, GY - 50, { stop: 220, shake: 8, dmg: 9999, size: 4, ncol: COL.gold, nshade: COL.orange, star: 18, sparks: 16, kill: 1, count: 260, from: 5600, life: 900, ny: 58 }); shatter(c, f, RISE, BL - 16, GY - 24, 1.3);
      c.hudAt = function (X, g, t) { var a = g - (TOP + 30), dy = a < 0 || a > 260 ? 0 : R(8 * Math.sin(a / 260 * Math.PI) * (1 - a / 260) * 2); K.hud(c, X, g, t, { only: 'top', dy: dy }); K.hud(c, X, g, t, { only: 'bot' }); }; }
    T.home(END + 220, 220, HC - 4); T.pose(END + 440, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - END - 440) / 60)), x: HX }; });
    T.coins(END + 120, BL - 14, GY - 30, 9, { gap: 36, per: 60 });
    /* the portal edges: open after the first thrust, close after the end */
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return; var o = g < H1 ? eo(clamp((g - CI) / 60, 0, 1)) * 0 : g < END + 200 ? 1 : 1 - eo((g - END - 200) / 160); if (g >= H1 && g < H1 + 60) o = eo((g - H1) / 60); if (o <= 0) return; var w = R(3 * o);
      X.fillStyle = MYD; X.fillRect(0, 0, w + 1, H); X.fillRect(W - w - 1, 0, w + 1, H); X.fillStyle = MY; X.fillRect(0, 0, w, H); X.fillRect(W - w, 0, w, H);
      X.fillStyle = MYL; for (var y = 0; y < H; y += 12) { var yy = R((y + g * 0.15) % H); X.fillRect(0, yy, w, 4); X.fillRect(W - w, H - yy, w, 4); }
      if (full && g >= FIN && g < RISE + 200) { X.fillStyle = MY; X.fillRect(0, H - w, W, w); X.fillRect(0, 0, W, w); } };
    var keys = [100, CI + 0.5, D0 + 40, H1 + 40, CON[0] - 40, CON[0], CON[0] + 30, CON[1] - 30, CON[1], CON[2] - 10, CON[2] + 20, P4 + 30, FIN, FIN + 0.6, FIN + 150, END + 500];
    if (full) keys = [100, CI + 0.5, H1 + 40, CON[0] - 40, CON[0], CON[1], CON[2] + 20, P4 + 30, FIN, DN - 40, TOP + 40, TOP + 80, RISE, RISE + 0.6, RISE + 150, RISE + 500];
    return fin(T, END + 900, keys, full ? TOP + 60 : CON[0]);
  });

  /* ================================================================ 5. FULL DAY (a whole day passes in one second; one cut for every light) */
  K.reg('day', { name: 'FULL DAY', rarity: 'mythical', foe: 'bruiser',
    idea: 'time-lapse: he raises the blade and a whole day races past in a second: the sun rises, arcs and sets, clouds streak, shadows SWING round the figures, the deck turns dawn-pink, noon-blue, dusk-orange, night; one cut in each light (rise, chop, thrust, spike) and one total number at night, where the foe becomes a star in the sky',
    ideaFull: 'NEW BEAT: it does not stop at night: the seasons race past (snow on the rail, blossom, falling leaves); the foe ages: a white beard grows, he nods off (Z Z Z) and topples over; the hero taps him with one finger',
    port: 'easy: four pre-made deck backgrounds swapped (dawn / noon / dusk / night), a sun and moon label on an arc, one shadow label per figure rotated about the feet, snow / petal / leaf particle sheets, a beard label in 4 lengths',
    weak: 'the shadows are flat dark ellipses (no shape of the figure); the palettes cut instead of blending (by design: portable)' }, function (full) {
    var T = T0({ name: 'FULL DAY', rarity: 'mythical', foe: 'bruiser', trail: '#FFD23C', noShout: 1, sword: 1, dx: 4 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 200, L0 = 260, PH = 200, NIGHT = L0 + 3 * PH, L1 = L0 + 4 * PH, HITS = [L0 + 110, L0 + PH + 110, L0 + 2 * PH + 110, L0 + 3 * PH + 130], S0 = L1, SP = 160, TAP = S0 + 3 * SP + 120, TOPPLE = TAP + 60, END = full ? TOPPLE : HITS[3];
    cut(c, CI, 600, 'FULL DAY!', function (L, age) { var u = clamp(age / 520, 0, 1), cols = ['#3A2050', '#5AB8E8', '#FF8A3C', '#0C1030'], k = Math.min(3, Math.floor(u * 4)); L.fillStyle = cols[k]; L.fillRect(0, 20, W, 80); var an = Math.PI * (1 - u * 2), sx = 128 + Math.cos(an) * 90, sy = 96 - Math.abs(Math.sin(an)) * 66; L.fillStyle = k < 3 ? '#FFF0A8' : COL.pale; disc(L, sx, sy, 8, 1); L.fillStyle = COL.ink; L.fillRect(0, 96, W, 4);
      var bc = K.blank('ci5', 84, 84), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 3); L.drawImage(bc, 86, 14); }, { ty: 620 });
    function phase(g) { if (g < L0) return -1; if (g < L1) return Math.floor((g - L0) / PH); if (full && g < S0 + 3 * SP) return 3; return 4; }
    var PALS = ['s6dawn', 's6noon', 's6dusk', 'night'];
    var b0 = c.bg; c.bg = function (g, t) { var p = phase(g); return p >= 0 && p < 4 ? PALS[p] : 'deck'; };
    /* the sun runs dawn -> dusk, the moon at night; the default moon hides during the lapse */
    function sun(g) { if (g < L0 || g >= NIGHT) return null; var u = (g - L0) / (3 * PH), an = Math.PI * (1 - u); return { x: 128 + Math.cos(an) * 104, y: 90 - Math.sin(an) * 76 }; }
    function moonP(g) { if (g < NIGHT || g >= (full ? S0 + 3 * SP : L1)) return null; var u = (g - NIGHT) / PH; return { x: 70 + u * 90, y: 60 - u * 30 }; }
    c.moon = function (g) { return g >= L0 && g < (full ? S0 + 3 * SP : L1) ? { hide: 1 } : null; };
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy);
      if (layer === 'bg') { var s = sun(g), m = moonP(g), i, rr = rng(Math.floor(g / 50));
        if (s) { X.fillStyle = '#FFB03C'; disc(X, s.x, s.y, 11, 1); X.fillStyle = '#FFF0A8'; disc(X, s.x, s.y, 9, 1); X.fillStyle = COL.white; disc(X, s.x - 2, s.y - 2, 4, 1); }
        if (m) { K.moonDisc(X, m.x, m.y, 10, K.dcols('night')); }
        if (g >= L0 && g < L1) { X.fillStyle = phase(g) === 1 ? '#FFFFFF' : phase(g) === 3 ? '#2A3060' : '#FFD8C8'; for (i = 0; i < 3; i++) { var cxl = R(((i * 97 + (g - L0) * 0.9) % (W + 60)) - 30), cyl = 22 + i * 13; X.fillRect(cxl, cyl, 28, 4); X.fillRect(cxl + 6, cyl - 3, 14, 3); } } }
      if (layer === 'back' && g >= L0 && g < L1) { var s2 = sun(g) || moonP(g); if (s2) { [HX, f.x - 6].forEach(function (fx0) { var dx = clamp((fx0 - s2.x) * 0.35, -26, 26); X.fillStyle = 'rgba(10,6,20,0.45)'; for (var k = 0; k < 4; k++) { var w2 = 9 + R(Math.abs(dx) * 0.8); X.fillRect(R(fx0 + dx * k / 4 - w2 / 2 + dx / 2), GY - 1 + (k & 1), w2, 2); } }); } }
      if (layer === 'front' && full && g >= S0 && g < S0 + 3 * SP + 200) { var se = Math.min(2, Math.floor((g - S0) / SP)), rr2 = rng(7), cols = [[COL.white, '#C8F4FF'], [COL.pink, COL.pale], ['#FF8A2C', '#C8501C']][se];
        for (var j = 0; j < 40; j++) { var x0 = rr2() * W, vy = 30 + rr2() * 50, a2 = (g - S0) / 1000, y = (rr2() * 160 + vy * a2 * 3) % 150 - 6, x = x0 + Math.sin(a2 * 6 + j) * 6 + (se === 2 ? a2 * 60 : 0); X.fillStyle = cols[j & 1]; X.fillRect(R(x) % W, R(y), se === 0 ? 1 : 2, se === 2 ? 1 : (se === 0 ? 1 : 2)); }
        if (se === 0) { X.fillStyle = COL.white; X.fillRect(0, 91, W, 2); X.fillStyle = '#C8F4FF'; X.fillRect(0, 117, W, 1); } }
    };
    T.pose(0, L0, function (g) { return g < CI ? { anim: 'idle', tick: 0, x: HX, sx: 1, sy: 1 } : { anim: 'cast', tick: 3, x: HX }; });
    c.fx.push({ type: 'glint', g0: 120, x: HX + 6, y: GY - 62, life: 120, col: COL.gold });
    var kinds = ['a', 'b', 'c'];
    T.pose(L0, HITS[0] - 60, function (g) { return { anim: 'dash', tick: 0, x: lerp(HX, cx - 40, eo((g - L0) / (HITS[0] - 60 - L0))), smear: 1 }; });
    kinds.forEach(function (k, i) { T.pose(HITS[i] - 60, HITS[i + 1] - 60, function (g) { return E.swing2(g, HITS[i] - 60, { kind: k, ant: 40, str: 20, lunge: 4, x: cx - 40 }); }); });
    T.pose(HITS[3] - 60, HITS[3] + 400, function (g) { var a = g - HITS[3]; return a < -20 ? { anim: 'jump', tick: 0, x: cx - 38, y: GY - 16 } : { anim: 'downslash', tick: a < 0 ? 2 : a < 120 ? 3 : 4, x: cx - 38 }; });
    var lightCol = ['#FFB08A', COL.white, '#FFB03C', '#C8F4FF'];
    HITS.forEach(function (g, i) { var last = i === 3; if (last && !full) return; hitAt(c, g, f.x - 6, GY - 30 - (i === 0 ? 10 : i === 1 ? -10 : 0), { stop: last ? 160 : 60, shake: last ? 5 : 2, star: last ? 14 : 9, col: lightCol[i] }); c.fx.push({ type: 'arc', g0: g - 14, x: f.x - 12, y: GY - 34, r: 28, a0: [1.2, -2.4, -0.2, -2.3][i], a1: [-2.2, 0.7, 0.2, 0.5][i], th: 5, life: 130, col: lightCol[i], edge: COL.gold, deep: COL.goldD }); });
    if (!full) { c.hit(f, HITS[3], { dmg: 9999, size: 4, ncol: COL.gold, nshade: COL.orange, kb: 0, stop: 220, shake: 7, dir: 'xy', star: 16, sparks: 14, col: '#C8F4FF', kill: 1, death: 'star', launch: [160, -520, 9], white: 0, count: 280, countFrom: 3000, num: [-6, -6] }); B.deathFx(c, f, HITS[3], 'star'); }
    else {
      /* the beard and the nap: the engine foe stays (his idle), the beard is drawn on him; he topples at TOPPLE */
      c.hit(f, HITS[3], { dmg: 6000, size: 3, kb: 2, stop: 160, shake: 5, star: 14, white: 0, col: '#C8F4FF', num: [-6, -6], numLife: 500 });
      T.own(S0, 1e9, function (X, g) { var age = clamp((g - S0) / (3 * SP), 0, 1), x = f.x, rot = g > TOPPLE ? -Math.min(1.45, ei((g - TOPPLE) / 160) * 1.45) : 0, asleep = g > S0 + 2 * SP;
        if (g > TOPPLE + 500) return; var cv = K.blank('nap', 200, 150), gg = cv.getContext('2d'); gg.drawImage(E.spr(f.h, asleep ? 'hit' : 'idle', asleep ? 2 : Math.floor(g / 160) % 8, true, '', ''), 0, 0);
        var bl = R(4 + 18 * age), bx = 93, by = 97; for (var r = 0; r < bl; r++) { var u2 = r / bl, w2 = Math.max(1, R(14 * (1 - u2) * (1 - u2 * 0.3))), sx2 = bx + 7 - R(w2 / 2) + R(u2 * u2 * 3); gg.fillStyle = COL.ink; gg.fillRect(sx2 - 1, by + r, w2 + 2, 1); for (var q = 0; q < w2; q++) { gg.fillStyle = (q + sx2) % 3 === 0 ? '#B8C0CC' : '#F4F4F8'; gg.fillRect(sx2 + q, by + r, 1, 1); } } gg.fillStyle = COL.ink; gg.fillRect(bx + 7 + R(3), by + bl, 2, 1);
        X.save(); X.translate(R(x + 10), GY); X.rotate(rot); X.drawImage(cv, -110, -130); X.restore();
        if (asleep && g < TOPPLE) { var za = (g - S0 - 2 * SP); for (var z = 0; z < 3; z++) { var zq = ((za / 300) + z / 3) % 1; K.txt(X, 'Z', R(x + 4 + zq * 14), R(GY - 70 - zq * 20), 1 + (z === 1 ? 1 : 0), COL.pale); } } });
      T.pose(HITS[3] + 400, TAP - 80, function (g) { return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: cx - 38 }; });
      T.pose(TAP - 80, TAP + 300, function (g) { var a = g - TAP; return { anim: 'palm', tick: a < 0 ? 2 : 4, x: cx - 30 + (a > 0 && a < 60 ? 2 : 0), nw: 1 }; });
      c.fx.push({ type: 'star', g0: TAP, x: f.x - 2, y: GY - 46, L: 6, col: COL.pale, life: 100 });
      c.stop(TAP, 160);
      c.nums.push({ g0: TOPPLE + 160, x: f.x - 6, y: GY - 60, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 260, from: 6000, to: 9999 }); c.kills.push(TOPPLE + 160);
      c.shakes.push({ g: TOPPLE + 160, amp: 5, dur: 260, dir: 'xy' }); c.fx.push({ type: 'dust', g0: TOPPLE + 160, x: f.x + 20, y: GY, n: 9, dir: 1, seed: 3, life: 400 });
      c.fx.push({ type: 'puff', g0: TOPPLE + 400, x: f.x + 20, y: GY - 8, n: 10, r: 18, seed: 5, life: 420 });
    }
    T.home(END + 260, 220, cx - 34); T.pose(END + 480, 1e9, function (g) { return { anim: 'victory', tick: Math.min(5, Math.floor((g - END - 480) / 60)), x: HX }; });
    T.coins(END + 200, f.x - 6, GY - 30, 9, { gap: 36, per: 60 });
    var keys = [100, CI + 0.3, CI + 0.8, L0 + 60, HITS[0], L0 + PH + 40, HITS[1], L0 + 2 * PH + 40, HITS[2], NIGHT + 60, HITS[3], HITS[3] + 0.6, HITS[3] + 200, END + 600];
    if (full) keys = [100, CI + 0.6, HITS[0], HITS[1], HITS[2], HITS[3], S0 + 60, S0 + SP + 60, S0 + 2 * SP + 80, TAP, TOPPLE + 120, TOPPLE + 160.5, TOPPLE + 400, END + 700];
    return fin(T, END + 1000, keys, full ? S0 + 2 * SP + 140 : HITS[2] + 20);
  });

  /* ================================================================ 6. TORN PAGE (the screen is paper and he rips the foe out of it) */
  var PAPER = '#E8DCC0', PAPERD = '#C8B48C', INK = '#5A4632';
  function chart(X, g) { X.fillStyle = PAPER; X.fillRect(0, 0, W, H); X.fillStyle = '#DCCCA8'; for (var y = 0; y < H; y += 9) X.fillRect(0, y, W, 1);
    X.fillStyle = INK; var rr = rng(21); [[150, 40, 18], [205, 95, 14], [120, 110, 10], [230, 30, 9]].forEach(function (s) { for (var a = 0; a < 40; a++) { var an = a / 40 * Math.PI * 2, r = s[2] * (0.8 + 0.3 * Math.sin(an * 3 + s[0])); px(X, s[0] + Math.cos(an) * r, s[1] + Math.sin(an) * r * 0.7, 1, 1); } });
    for (var i = 0; i < 18; i++) { var t = i / 18; if (i & 1) continue; px(X, lerp(140, 210, t), lerp(60, 92, t) + Math.sin(t * 6) * 4, 2, 1); }
    X.fillStyle = '#A0302C'; pline(X, 201, 89, 209, 97, 2); pline(X, 209, 89, 201, 97, 2);
    X.fillStyle = INK; var cx0 = 236, cy0 = 120; pline(X, cx0, cy0 - 12, cx0, cy0 + 12, 1); pline(X, cx0 - 12, cy0, cx0 + 12, cy0, 1); pline(X, cx0 - 6, cy0 - 6, cx0 + 6, cy0 + 6, 1); pline(X, cx0 - 6, cy0 + 6, cx0 + 6, cy0 - 6, 1); K.txt(X, 'N', cx0 - 1, cy0 - 20, 1, INK, false); }
  function tearX(y, x0, x1) { return lerp(x0, x1, y / H) + ((y * 7) % 5) - 2 + (((y * 13) % 11) > 8 ? 2 : 0); }
  /* keep only the left (keep < 0) or right (keep > 0) of the tear on canvas cv */
  function cutCanvas(cv, keep, x0, x1) { var g = cv.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (var y = 0; y < H; y++) { var tx = R(tearX(y, x0, x1)); if (keep < 0) g.fillRect(tx, y, W - tx + 40, 1); else g.fillRect(-40, y, tx + 40, 1); } g.restore();
    g.fillStyle = '#FFFFFF'; for (var y2 = 0; y2 < H; y2++) { var tx2 = R(tearX(y2, x0, x1)); if (keep < 0) g.fillRect(tx2 - 2, y2, 2, 1); else g.fillRect(tx2, y2, (y2 % 3) ? 2 : 3, 1); } }
  K.reg('tear', { name: 'TORN PAGE', rarity: 'mythical', foe: 'cadet',
    idea: 'the game is printed on paper: the top corner of the screen (the coin counter on it) curls up; the hero leaps over the foe, grabs the curl and RIPS the page down, the foe printed on the torn piece; the piece flaps away and an old sea chart shows behind; a fresh page slides in over it',
    ideaFull: 'NEW BEAT: in the air he rips the falling piece again and again: four strips flutter down, each one bursts into coins that fly to the counter on the new page',
    port: 'medium: the tear = 2 big image labels (left page, torn piece) with a pre-made jagged-edge sprite along the cut; the chart is one image; the curl a 4-frame sprite; the new page one label sliding in',
    weak: 'the torn piece rotates freely (rotation not whole-pixel); the curl is a flat triangle, not a rolled edge' }, function (full) {
    var T = T0({ name: 'TORN PAGE', rarity: 'mythical', foe: 'cadet', trail: MY, noShout: 1, dx: 2 }, full), c = T.c, f = T.f, cx = T.cx;
    var CI = 200, CURL0 = 240, J0 = 330, GRAB = 470, RIP = 560, FALL1 = 980, NEW0 = full ? 1180 : 900, NEW1 = NEW0 + 220, X0 = 140, X1 = 100, SH = [700, 780, 860];
    cut(c, CI, 600, 'TORN PAGE!', function (L, age, dur) { L.fillStyle = PAPER; L.fillRect(20, 6, 216, 104); var bc = K.blank('ci6', 84, 84), bg = bc.getContext('2d'); K.bust(bg, E.hero, 0, 0, 3); L.drawImage(bc, 86, 22); L.fillStyle = INK; L.fillRect(20, 6, 216, 1);
      if (age > 300) { var q = eo(clamp((age - 300) / 200, 0, 1)); L.fillStyle = COL.blk; for (var y = 6; y < 110; y++) { var tx = R(lerp(200, 160, (y - 6) / 104) + ((y * 7) % 5) - 2); L.fillRect(tx, y, 236 - tx, 1); } L.fillStyle = PAPER; L.save(); L.translate(200, 6); L.rotate(q * 0.5); L.translate(R(q * 20), R(q * 30)); for (var y2 = 0; y2 < 104; y2++) { var tx3 = R(lerp(0, -40, y2 / 104) + ((y2 * 7 + 6) % 5) - 2); L.fillRect(tx3, y2, 36 - tx3, 1); } L.restore(); } }, { ty: 640 });
    /* curl at the top-right corner: size s (a triangle of paper back) */
    function curl(g) { if (g < CURL0) return 0; if (g < GRAB) return R(4 + 22 * eo((g - CURL0) / (GRAB - CURL0)) + (Math.floor(g / 60) & 1)); return 26; }
    T.pose(0, CI, function (g) { return { anim: 'palm', tick: Math.min(2, Math.floor(g / 80)), x: HX }; });
    T.pose(CI, J0, function (g) { return { anim: 'crouch', tick: 0, x: HX, sx: 1.08, sy: 0.92 }; });
    T.pose(J0, GRAB, function (g) { var q = (g - J0) / (GRAB - J0); return { anim: 'jump', tick: 0, x: lerp(HX, 224, eo(q)), y: lerp(GY, 66, eo(q)) - Math.sin(Math.PI * q) * 20 }; });
    function heroHold(g) { var q = clamp((g - RIP) / 200, 0, 1); return { anim: 'cast', tick: 3, x: lerp(224, 168, eo(q)), y: lerp(66, 110, eo(q)) }; }
    T.pose(GRAB, RIP, function (g) { return { anim: 'cast', tick: 3, x: 224, y: 66 }; });
    T.pose(RIP, RIP + 200, heroHold);
    var LANDX = 80;
    T.pose(RIP + 200, RIP + 420, function (g) { var p = B.hop(g, RIP + 200, 220, 168, LANDX, 26, 110, GY); p.trail = MY; return p; });
    if (full) { T.pose(RIP + 200, SH[2] + 100, function (g) { var q = (g - RIP - 200) / (SH[2] + 100 - RIP - 200); var i = SH.filter(function (s) { return g >= s; }).length; return { anim: i & 1 ? 'flurry_b' : 'flurry_a', tick: (Math.floor(g / 40)) % 3, x: lerp(168, 150, q), y: lerp(110, 70, Math.sin(q * Math.PI)) }; }); T.pose(SH[2] + 100, SH[2] + 320, function (g) { var p = B.hop(g, SH[2] + 100, 220, 150, LANDX, 20, 80, GY); p.trail = MY; return p; }); }
    var LANDT = full ? SH[2] + 320 : RIP + 420;
    T.pose(LANDT, 1e9, function (g) { var a = g - LANDT; return a < 80 ? B.land(g, LANDT, LANDX, MY) : { anim: 'victory', tick: Math.min(5, Math.floor((a - 80) / 60)), x: LANDX }; });
    T.own(RIP, 1e9, function () {}); var hr = c.hero; c.hero = function (g) { return g >= GRAB ? { hide: 1, anim: 'idle', tick: 0, x: HX } : hr(g); };
    /* the torn piece: rotates about the grab point and falls */
    function pieceT(g) { var a = (g - RIP) / 1000; return { dx: 30 * a + 10 * Math.sin(a * 9), dy: 40 * a + 380 * a * a, rot: 0.6 * a + 0.12 * Math.sin(a * 11) }; }
    var own = c.paint; c.paint = function (X, g, t, layer, ox, oy) { if (own) own(X, g, t, layer, ox, oy); if (layer !== 'top') return;
      var s = curl(g);
      if (g < RIP) { if (s > 0) { X.fillStyle = COL.blk; for (var y = 0; y < s; y++) X.fillRect(W - (s - y), y, s - y, 1); X.fillStyle = PAPERD; for (var y2 = 0; y2 < s; y2++) X.fillRect(W - s, y2, s - y2, 1); X.fillStyle = PAPER; for (var y3 = 0; y3 < s - 3; y3++) X.fillRect(W - s, y3, s - y3 - 3, 1); X.fillStyle = INK; pline(X, W - s, 0, W, s, 1); } if (g >= GRAB) heroP(X, hr(g)); return; }
      var sn = K.snap(X, 'tp'), left = K.blank('tpl'), lg = left.getContext('2d'); lg.drawImage(sn, 0, 0); cutCanvas(left, -1, X0, X1);
      var piece = K.blank('tpp'), pg = piece.getContext('2d'); pg.drawImage(sn, 0, 0); E.fig(pg, f.h, { anim: 'hit', tick: 1, x: f.x, y: GY, flip: true }); cutCanvas(piece, 1, X0, X1);
      chart(X, g); X.fillStyle = 'rgba(40,24,10,0.35)'; for (var yy = 0; yy < H; yy++) X.fillRect(R(tearX(yy, X0, X1)), yy, 3, 1);
      X.drawImage(left, 0, 0);
      var pt = pieceT(g), shred = full ? SH.filter(function (q) { return g >= q; }).length : 0;
      if (g < FALL1) { X.save(); X.translate(224 + R(pt.dx), R(pt.dy)); X.rotate(pt.rot);
        if (!shred) X.drawImage(piece, -224, 0);
        else { for (var k = 0; k <= shred; k++) { var yA = R(k * H / (shred + 1)), yB = R((k + 1) * H / (shred + 1)), dk = (g - SH[Math.max(0, k - 1)]) / 1000; if (k > 0) { var stx = (k & 1 ? 1 : -1) * 30 * dk, sty = 200 * dk * dk + 20 * dk; X.save(); X.translate(stx, sty); X.rotate((k & 1 ? 1 : -1) * dk * 2); X.drawImage(piece, 0, yA, W, yB - yA, -224, yA, W, yB - yA); X.restore(); } else X.drawImage(piece, 0, yA, W, yB - yA, -224, yA, W, yB - yA); } }
        X.restore(); }
      if (g >= NEW0) { var nx = R(lerp(W, 0, eo(clamp((g - NEW0) / (NEW1 - NEW0), 0, 1)))); if (nx > 0) { X.fillStyle = 'rgba(40,24,10,0.5)'; X.fillRect(nx - 3, 0, 3, H); } X.drawImage(sn, 0, 0, W - nx, H, nx, 0, W - nx, H); if (nx > 0) { X.fillStyle = '#FFFFFF'; X.fillRect(nx, 0, 1, H); } }
      heroP(X, hr(g)); };
    c.stop(GRAB, 120); c.fx.push({ type: 'star', g0: GRAB, x: W - 10, y: 8, L: 8, col: COL.pale, life: 120 });
    c.stop(RIP + 60, 160); c.shakes.push({ g: RIP + 60, amp: 5, dur: 260, dir: 'xy' });
    if (!full) c.nums.push({ g0: NEW1, x: 190, y: 62, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 280, from: 3000, to: 9999 }); c.kills.push(RIP + 60);
    if (full) { SH.forEach(function (g, i) { c.stop(g, 60); c.fx.push({ type: 'star', g0: g, x: 190, y: 60 + i * 20, L: 8, col: COL.pale, life: 100 }); });
      c.nums.push({ g0: NEW1, x: 190, y: 62, v: '9999', s: 4, col: COL.gold, shade: COL.orange, life: 900, count: 260, from: 4000, to: 9999 });
      SH.forEach(function (g, i) { c.fx.push({ type: 'parts', g0: g + 160, x: 180 + i * 14, y: 100, n: 10, seed: g, spd: [80, 200], ang: [-2.8, -0.4], grav: 400, life: 500, cols: [COL.gold, COL.goldD, COL.pale], size: 2 }); });
      T.coins(NEW1 + 20, 190, 100, 14, { gap: 30, per: 60, spread: 40 }); }
    else T.coins(NEW1 + 20, 190, 110, 9, { gap: 36, per: 60, spread: 30 });
    var keys = [100, CI + 0.5, CURL0 + 100, J0 + 70, GRAB, GRAB + 0.6, RIP + 30, RIP + 60.5, RIP + 200, RIP + 330, NEW0 + 100, NEW1, NEW1 + 300];
    if (full) keys = [100, CI + 0.5, CURL0 + 100, GRAB, RIP + 60.5, RIP + 200, SH[0] + 20, SH[1] + 20, SH[2] + 40, SH[2] + 160, NEW0 + 100, NEW1, NEW1 + 300];
    return fin(T, NEW1 + 700, keys, full ? SH[1] + 30 : RIP + 200);
  });
})();
