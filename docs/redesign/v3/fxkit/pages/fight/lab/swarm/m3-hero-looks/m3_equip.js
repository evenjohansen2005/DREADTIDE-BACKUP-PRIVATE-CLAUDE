/* M3 HERO LOOKS: PUTTING IT ON. The moment a new look goes ON the hero (COMMON 13: the rolled item goes on the hero and is used).
   Three different mechanisms: it falls into his hands, it is woven onto him from the feet up, he steps through a mirror into it. Then one string to USE it. */
(function () {
  'use strict';
  var E = DJ, K = window.M3, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, rng = E.rng;
  function start(name, from, to, swap, s0) { var T = K.show({ name: name, hero: M3I.hero(from), foe: 'recruit', reel: 'stand', s0: s0, enter: s0 - 450, victAfter: 380 }), A = M3I.hero(from), B = M3I.hero(to); T.heroAt = function (g) { return g < swap ? A : B; }; T.A = A; T.B = B; return T; }

  /* ================================================================ 1. SKY DROP */
  K.reg('eqdrop', { cat: 'equip', name: 'FROM THE SKY', rarity: 'legendary', pay: 'earned', idea: 'the look ARRIVES: a column of its rarity colour (legendary orange) opens in the sky, a bundle tied with gold drops into his raised hands, he swings it round his shoulders and the new coat is on, with a gold ring on the deck',
    weak: 'the swing-on is a cloth polygon spinning round him; the change itself is a sprite swap on one frame (hidden by the cloth)', port: 'easy: column image, bundle sprite, cloth 4 frames, ring' },
    function () {
      var SW = 980, T = start('FROM THE SKY', 'salvager', 'm3bounty', SW, 1500), c = T.c, X0 = E.HX;
      T.over(500, 860, function (g) { return { anim: 'victory', tick: 3, x: X0 }; });
      T.over(860, 1100, function (g) { var u = (g - 860) / 240; return { anim: u < 0.5 ? 'crouch' : 'idle', tick: 0, x: X0, sx: u < 0.3 ? 1.1 : 1, sy: u < 0.3 ? 0.9 : 1 }; });
      T.fx(120, 900, function (X, a, g) { var w = a < 120 ? a / 10 : a < 640 ? 12 : 12 * (1 - (a - 640) / 260); if (w <= 0) return; X.save(); X.globalAlpha = 0.35; X.fillStyle = '#FF9A1F'; X.fillRect(R(X0 - w), 0, R(2 * w), GY); X.globalAlpha = 0.5; X.fillStyle = '#FFD27A'; X.fillRect(R(X0 - w / 3), 0, R(2 * w / 3), GY); X.restore(); }, 1);
      T.fx(250, 620, function (X, a, g) { var hd = T.anc(Math.max(500, g)).head, y = a < 330 ? lerp(-20, hd[1] - 24, ei(a / 330)) : hd[1] - 24, x = X0 + 2; if (a > 610) return;
        X.fillStyle = COL.ink; X.fillRect(R(x) - 9, R(y) - 6, 19, 13); X.fillStyle = '#5A1A22'; X.fillRect(R(x) - 8, R(y) - 5, 17, 11); X.fillStyle = '#7A2A32'; X.fillRect(R(x) - 8, R(y) - 5, 17, 3); X.fillStyle = COL.gold; X.fillRect(R(x) - 1, R(y) - 5, 3, 11); X.fillRect(R(x) - 8, R(y), 17, 2); X.fillStyle = COL.pale; X.fillRect(R(x), R(y) - 7, 1, 2); });
      T.fx(860, 200, function (X, a) { var an = a / 200 * 6.283 * 1.1, cx = X0, cy = GY - 26; for (var s = 0; s < 2; s++) { var aa = an + s * Math.PI, x = cx + Math.cos(aa) * 18, w = Math.abs(Math.sin(aa)) * 4 + 2; if (Math.abs(Math.cos(aa)) < 0.5) continue; K.inkPoly(X, [[x - w, cy - 14], [x + w, cy - 14], [x + w + 2, cy + 16], [x - w - 2, cy + 16]], Math.sin(aa) > 0 ? '#5A1A22' : '#E8D8A8'); } });
      c.fx.push({ type: 'ring', g0: SW, x: X0, y: GY, r0: 4, r1: 40, th: 3, sq: 0.25, col: COL.gold, col2: COL.pale, life: 320 });
      c.fx.push({ type: 'parts', g0: SW, x: X0, y: GY - 30, n: 14, seed: 2, spd: [80, 200], ang: [-3, 0], grav: 400, life: 500, cols: [COL.gold, COL.pale, '#FF9A1F'], size: 1 });
      return T.done([100, 300, 560, 760, 900, 1000, 1200, T.ct[0], T.kill, T.vict + 200], 700);
    });

  /* ================================================================ 2. THREAD WEAVE */
  K.reg('eqweave', { cat: 'equip', name: 'WOVEN ON', rarity: 'legendary', pay: 'earned', idea: 'the look is MADE on him: his teal scarf unwinds into gold threads that spiral round him from the boots up; a bright seam rises and below it he is already wearing the new coat, above it still the old one',
    weak: 'the seam is a hard horizontal line through the figure; threads are 1 px', port: 'easy: the new figure in a clipping frame whose height grows (ClipsDescendants), thread sprites on a spiral' },
    function () {
      var SW = 1260, T = start('WOVEN ON', 'salvager', 'm3ghost', SW, 1500), X0 = E.HX, g0 = 300, g1 = 1240;
      T.paint(function (X, g, t, layer) { if (layer !== 'front' || g < g0 || g >= SW) return; var q = clamp((g - g0) / (g1 - g0), 0, 1), p = T.pose(g), img = E.spr(T.B, p.anim, p.tick, false, p.trail, '', 0), topRow = 130 - 60, line = R(lerp(131, topRow, eo(q)));
        X.drawImage(img, 0, line, 200, 131 - line, R(p.x) - 100, GY - 130 + line, 200, 131 - line);
        var ly = GY - 130 + line; X.fillStyle = COL.ink; X.fillRect(R(p.x) - 19, ly - 1, 38, 4); X.fillStyle = COL.gold; X.fillRect(R(p.x) - 18, ly, 36, 2); X.fillStyle = COL.pale; X.fillRect(R(p.x) - 8, ly, 16, 1);
        for (var k = 0; k < 3; k++) { var an = g / 50 + k * 2.09, x = p.x + Math.cos(an) * 15, y = ly - 2 + Math.sin(an) * 3; X.fillStyle = Math.sin(an) > 0 ? COL.gold : COL.goldD; pline(X, p.x - 6, ly - 8 - k * 4, x, y, 1); X.fillStyle = COL.pale; px(X, x, y); } });
      T.paint(function (X, g, t, layer) { if (layer !== 'back' || g < g0 - 150 || g > SW) return; var a = T.anc(g); X.fillStyle = '#2AA79C'; var u = clamp((g - g0 + 150) / 150, 0, 1); for (var k = 0; k < 5; k++) pline(X, a.neck[0] - 4 - k * 3 * u, a.neck[1] + k * 2, a.neck[0] - 10 - k * 5 * u, a.neck[1] + 6 + k * 4, 1); });
      T.c.fx.push({ type: 'ring', g0: SW, x: X0, y: GY - 30, r0: 8, r1: 30, th: 2, col: COL.gold, col2: COL.pale, life: 260 });
      return T.done([200, 420, 650, 900, 1150, 1300, T.ct[0], T.kill, T.vict + 200], 760);
    });

  /* ================================================================ 3. MIRROR STEP (Robux) */
  K.reg('eqmirror', { cat: 'equip', name: 'THROUGH THE MIRROR', rarity: 'mythical', pay: 'robux', idea: 'a PREVIEW you walk into (the bought look sells by proof): a tall rainbow-framed mirror rises from the deck; his reflection already wears the new coat and copies him; he steps through the ripple and comes out as the reflection',
    weak: 'the reflection is the mirrored sprite (one figure facing back), the glass is flat colour; the ripple is 3 rings', port: 'easy: mirror frame sprite, the second figure in a clipping frame, ripple rings' },
    function () {
      var SW = 1150, T = start('THROUGH THE MIRROR', 'salvager', 'm3prism', SW, 1550), X0 = E.HX, MX = X0 + 22, c = T.c;
      T.over(0, 1150, function (g) { if (g < 900) return { anim: 'idle', tick: Math.floor(g / 100) % 8, x: X0 - 18 }; var u = (g - 900) / 250; return { anim: 'walkin', tick: Math.floor(g / 60) & 3, x: lerp(X0 - 18, MX + 6, u) }; });
      T.over(1150, 1500, function (g) { var u = (g - 1150) / 350; return { anim: u < 0.4 ? 'walkin' : 'idle', tick: Math.floor(g / 60) & 3, x: lerp(MX + 6, X0, eo(u)) }; });
      function rise(g) { if (g < 150) return 0; if (g < 450) return eo((g - 150) / 300); if (g < 1350) return 1; return 1 - ei((g - 1350) / 250); }
      T.paint(function (X, g, t, layer) { var r = rise(g); if (r <= 0) return; var top = R(GY - 62 * r), x0 = MX - 13, x1 = MX + 13;
        if (layer === 'back') { X.fillStyle = COL.ink; X.fillRect(x0 - 3, top - 3, 33, GY - top + 3); for (var i = 0; i < 6; i++) { X.fillStyle = K.rbCol(i, g, 90); X.fillRect(x0 - 2 + (i % 2), top - 2 + i * 0, 31 - 2 * (i % 2), 1); }
          X.fillStyle = K.rbCol(0, g, 90); X.fillRect(x0 - 2, top - 2, 2, GY - top + 2); X.fillStyle = K.rbCol(3, g, 90); X.fillRect(x1 + 1, top - 2, 2, GY - top + 2); X.fillStyle = K.rbCol(1, g, 90); X.fillRect(x0 - 2, top - 2, 31, 2);
          X.fillStyle = '#1E2E5A'; X.fillRect(x0, top, 27, GY - top); X.fillStyle = '#2E4A7A'; for (var y = top + 2; y < GY; y += 6) X.fillRect(x0 + 2 + ((y / 6) & 1) * 3, y, 4, 1);
          if (g < SW && r > 0.9) { var p = T.pose(g), rx = 2 * MX - p.x, img = E.spr(T.B, p.anim, p.tick, true, p.trail, '', 0); X.save(); X.beginPath(); X.rect(x0, top, 27, GY - top + 1); X.clip(); X.drawImage(img, R(rx) - 100, GY - 130); X.restore(); }
          X.fillStyle = '#DFF6FF'; X.fillRect(x0 + 2, top + 3, 1, 10); X.fillRect(x0 + 4, top + 3, 1, 4); }
        if (layer === 'front' && g > 1050 && g < 1450) { var a = g - 1050; for (var k = 0; k < 3; k++) { var ra = a - k * 70; if (ra < 0 || ra > 250) continue; X.fillStyle = k ? '#9FE8FF' : COL.white; ring(X, MX, GY - 28, 4 + ra / 10, 1, 1.8, ra > 180 ? 0.5 : 1); } } });
      return T.done([200, 500, 800, 1000, 1100, 1200, 1400, T.ct[0], T.kill, T.vict + 200], 800);
    });
})();
