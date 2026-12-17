/* M3 HERO LOOKS: SKILL FINISHES. A finish is a cosmetic the player OWNS: what his killing blow turns the foe into. Each is a different verb
   (becomes the reward, is captured, is bottled, is signed, is refracted, is eaten by the sea, is filed, is fired into the sky). Earned = gold, bought = rainbow. */
(function () {
  'use strict';
  var E = DJ, K = window.M3, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, rng = E.rng;
  /* the shared start: the string on the plain hero; the killing thrust hides the engine's foe and hands him to the finish (fp = where he stood) */
  function start(name, o) { o = o || {}; var T = K.show({ name: name, hero: M3I.hero('salvager'), foe: o.foe || 'recruit', reel: 'stand', victAfter: o.victAfter || 700, kill: { death: 'shatter', hold: 0, launch: [0, 0, 0], stop: o.stop || 130, shake: o.shake || 5, star: o.star === undefined ? 10 : o.star, sparks: 8, num: [-4, -10] }, dur: o.dur });
    T.fp = T.f.posAt(T.kill - 1); T.fp = { x: T.fp.x, y: GY }; T.img = function (fin) { return fin ? K.finSpr(T.f.h, 'hit', 1, true, fin) : E.spr(T.f.h, 'hit', 1, true, '', ''); }; return T; }

  /* ================================================================ 1. GOLD STATUE */
  K.reg('statue', { cat: 'finish', name: 'GOLDEN STATUE', rarity: 'legendary', pay: 'earned', idea: 'the foe BECOMES THE REWARD: frozen mid-flinch he turns to solid gold, a shine runs over him, cracks spread, and he bursts into coins that fly to the counter',
    weak: 'the gold figure uses the builder finish ramp (flat-ish); the burst is round coins, no gold chunks', port: 'easy: one pre-made gold copy of the hit frame (no runtime tint), crack lines, coin sprites' },
    function () {
      var T = start('GOLDEN STATUE', { foe: 'mate', victAfter: 900 }), k = T.kill, fp = T.fp;
      T.fx(k, 620, function (X, a) { if (a > 560) return; var img = T.img('gold'), sh = a < 40 ? 1 : 0; K.blit(X, img, fp.x + sh, GY);
        var sx = fp.x - 16 + a / 6; if (a < 300) { X.fillStyle = '#FFF8D8'; pline(X, sx, GY - 52, sx - 8, GY - 4, 2); }
        if (a > 280) { var rr = rng(5), n = Math.min(7, Math.floor((a - 280) / 35)); X.fillStyle = '#5A3A08'; for (var i = 0; i < n; i++) { var x0 = fp.x - 12 + rr() * 22, y0 = GY - 50 + rr() * 44; pline(X, x0, y0, x0 + (rr() - 0.5) * 12, y0 + rr() * 10, 1); } } });
      T.c.stop(k + 300, 70);
      T.c.fx.push({ type: 'debris', g0: k + 560, x: fp.x - 6, y: GY - 28, n: 22, seed: 3, spd: [120, 300], ang: [-2.9, -0.2], grav: 800, life: 600, cols: [COL.gold, COL.goldD, COL.pale, '#FFF0A8'], size: 2 });
      T.c.fx.push({ type: 'ring', g0: k + 560, x: fp.x - 6, y: GY - 28, r0: 6, r1: 34, th: 3, col: COL.gold, col2: COL.pale, life: 260 });
      T.c.shakes.push({ g: k + 560, amp: 4, dur: 160, dir: 'xy' });
      K.coinsTo(T.c, k + 600, fp.x - 6, GY - 30, 8, { gap: 40 });
      return T.done([200, T.ct[0], k - 10, k + 60, k + 200, k + 420, k + 600, k + 760, k + 980], k + 420);
    });

  /* ================================================================ 2. THE BELL */
  K.reg('bell', { cat: 'finish', name: 'THE TOLLING BELL', rarity: 'rare', pay: 'earned', idea: 'a comic CAPTURE with a sound gag: a big brass bell drops out of the sky over the foe, BONG (rings of sound, the deck jumps), it wobbles, lifts away: he is gone, one gold coin spins where he stood',
    weak: 'the bell is a drawn shape at a larger scale than the figures (one pixel size kept, but it is plainer than the cast)', port: 'easy: bell sprite moved, 3 sound-ring sprites, coin sprite' },
    function () {
      var T = start('THE TOLLING BELL', { foe: 'cadet', stop: 90, star: 8 }), k = T.kill, fp = T.fp, bx = fp.x - 6;
      function bell(X, x, y, wob) { var pts = [[x - 6, y - 40], [x + 6, y - 40], [x + 10, y - 30], [x + 12, y - 12], [x + 18, y - 2], [x + 18, y + 1], [x - 18, y + 1], [x - 18, y - 2], [x - 12, y - 12], [x - 10, y - 30]].map(function (p) { return [p[0] + wob * (y - p[1]) / 40, p[1]]; });
        K.inkPoly(X, pts, '#B98A3A'); K.polyFill(X, pts.map(function (p) { return [p[0] > x + wob ? p[0] : lerp(x + wob, p[0], 0.4), p[1]]; }), '#E0A630'); X.fillStyle = '#7A5A1A'; X.fillRect(R(x - 17 + wob * 0.1), R(y - 4), 35, 2); X.fillStyle = '#FFE9A0'; pline(X, x - 6 + wob, y - 36, x - 9 + wob * 0.5, y - 14, 1);
        X.fillStyle = COL.ink; X.fillRect(R(x - 3 + wob), R(y - 45), 7, 6); X.fillStyle = '#7A5A1A'; X.fillRect(R(x - 2 + wob), R(y - 44), 5, 4); }
      T.fx(k, 1300, function (X, a) { var drop = 110, y; if (a < 40) { K.blit(X, T.img(), fp.x, GY); }
        if (a < drop) y = lerp(-10, GY, ei(a / drop)); else if (a < 750) y = GY; else y = GY - ei((a - 750) / 300) * 160;
        if (a >= drop && a < 750) { var w = Math.sin((a - drop) / 30) * 3 * Math.max(0, 1 - (a - drop) / 500); bell(X, bx, y, w); for (var i = 0; i < 3; i++) { var ra = a - drop - i * 90; if (ra < 0 || ra > 330) continue; X.fillStyle = i === 0 ? COL.gold : '#FFE9A0'; ring(X, bx, GY - 22, 22 + ra / 6, 2, 0.8, ra > 220 ? 0.5 : 1); } }
        else if (a < 1100) bell(X, bx, y, 0);
        if (a > 760) { var sp = Math.floor(a / 60) % 4, cw = [3, 2, 1, 2][sp]; X.fillStyle = COL.ink; X.fillRect(R(bx) - cw - 1, GY - 7, 2 * cw + 3, 7); X.fillStyle = COL.gold; X.fillRect(R(bx) - cw, GY - 6, 2 * cw + 1, 5); X.fillStyle = COL.pale; X.fillRect(R(bx) - cw, GY - 6, 1, 2); } });
      T.c.stop(k + 110, 120); T.c.shakes.push({ g: k + 110, amp: 5, dur: 220, dir: 'xy' }); T.c.fx.push({ type: 'dust', g0: k + 112, x: bx, y: GY, n: 8, dir: 1, seed: 4, life: 360 }); T.c.fx.push({ type: 'dust', g0: k + 112, x: bx, y: GY, n: 8, dir: -1, seed: 6, life: 360 });
      K.coinsTo(T.c, k + 1150, bx, GY - 5, 1);
      return T.done([200, T.ct[1], k - 10, k + 60, k + 115, k + 300, k + 800, k + 1000, k + 1250], k + 200);
    });

  /* ================================================================ 3. BOTTLED */
  K.reg('bottled', { cat: 'finish', name: 'MESSAGE IN A BOTTLE', rarity: 'epic', pay: 'earned', idea: 'the foe becomes a COLLECTIBLE OBJECT: he is sucked down in a swirl into a glass bottle, a cork pops in, the bottle hops twice along the deck, over the rail, plop',
    weak: 'the shrinking figure is scaled (non-whole steps: 1, 3/4, 1/2, 1/4 snapped); the tiny foe in the bottle is a blot', port: 'easy: 4 pre-shrunk copies of the hit frame, bottle sprite, splash sheet' },
    function () {
      var T = start('MESSAGE IN A BOTTLE', { foe: 'juggler', victAfter: 600 }), k = T.kill, fp = T.fp, b0 = fp.x - 6;
      function path(a) { if (a < 520) return [b0, GY]; var q = (a - 520) / 700; if (q >= 1) return null; var hx = lerp(b0, 214, q), hop = q < 0.35 ? Math.sin(Math.PI * q / 0.35) * 14 : q < 0.6 ? Math.sin(Math.PI * (q - 0.35) / 0.25) * 8 : Math.sin(Math.PI * Math.min(1, (q - 0.6) / 0.25)) * 26; var y = GY - hop; if (q > 0.85) y = GY - 26 + (q - 0.85) / 0.15 * 30; return [hx, y, q]; }
      function bottle(X, x, y, cork, tiny, rot) { x = R(x); y = R(y); X.fillStyle = COL.ink; X.fillRect(x - 6, y - 15, 13, 16); X.fillRect(x - 3, y - 21, 7, 7); X.fillStyle = '#5FB0A0'; X.fillRect(x - 5, y - 14, 11, 14); X.fillRect(x - 2, y - 20, 5, 6); X.fillStyle = '#2E7A70'; X.fillRect(x + 3, y - 13, 2, 12);
        if (tiny) { X.fillStyle = '#7A1622'; X.fillRect(x - 2, y - 9, 3, 4); X.fillStyle = '#E8A060'; X.fillRect(x - 2, y - 11, 3, 2); X.fillStyle = '#5A3A22'; X.fillRect(x - 2, y - 5, 1, 3); X.fillRect(x, y - 5, 1, 3); }
        X.fillStyle = '#E8F8F4'; X.fillRect(x - 4, y - 12, 1, 8); if (cork) { X.fillStyle = COL.ink; X.fillRect(x - 3, y - 24, 7, 5); X.fillStyle = '#A8743C'; X.fillRect(x - 2, y - 23, 5, 3); } }
      T.fx(k, 1300, function (X, a) { var p = path(a); if (a < 330) { var st = Math.min(3, Math.floor(a / 80)), sc = [1, 0.75, 0.5, 0.25][st], img = T.img(); X.save(); X.translate(R(fp.x), GY - 2); X.scale(sc, sc); X.drawImage(img, -100, -128); X.restore();
          for (var i = 0; i < 10; i++) { var an = a / 40 + i * 0.63, rr = 24 * (1 - a / 330) + 4; X.fillStyle = i & 1 ? '#9FE8FF' : COL.white; px(X, b0 + Math.cos(an) * rr, GY - 14 + Math.sin(an) * rr * 0.6, 2, 1); } }
        if (a > 200 && p) bottle(X, p[0], p[1], a > 420, a > 320); if (a > 420 && a < 520) { X.fillStyle = COL.pale; pline(X, b0 - 5, GY - 26, b0 + 5, GY - 26, 1); pline(X, b0, GY - 31, b0, GY - 21, 1); } });
      T.fx(k + 1150, 500, function (X, a) { var x = 214, q = a / 500; for (var i = 0; i < 7; i++) { var an = -Math.PI + i * Math.PI / 6, hh = Math.sin(Math.PI * q) * (8 + (i & 1) * 6); X.fillStyle = COL.ink; pline(X, x + Math.cos(an) * 5, 112, x + Math.cos(an) * (7 + q * 4), 112 - hh, 3); X.fillStyle = i & 1 ? '#5FD4FF' : COL.white; pline(X, x + Math.cos(an) * 5, 112, x + Math.cos(an) * (7 + q * 4), 112 - hh, 1); } });
      return T.done([200, k - 10, k + 120, k + 280, k + 440, k + 700, k + 950, k + 1200, k + 1400], k + 460);
    });

  /* ================================================================ 4. SIGNATURE */
  K.reg('sign', { cat: 'finish', name: 'SIGNATURE CREST', rarity: 'legendary', pay: 'earned', idea: 'an AUTOGRAPH on every kill: the killing cut does not stop; the blade light keeps going and writes his gold crest (a wave over an anchor) in one stroke in the air behind the flying foe; it hangs, then falls apart as sparks',
    weak: 'the crest is a fixed polyline (same every time); it is gold-on-night only, untested on bright scenes', port: 'medium: the stroke = ~60 dot sprites revealed in order, or a sprite sheet of 12 frames' },
    function () {
      var T = start('SIGNATURE CREST', { foe: 'fencer', victAfter: 700 }), k = T.kill, cx = 150, cy = 52, S = 1.6;
      T.f.death.kind = 'star'; T.f.death.vx = 260; T.f.death.vy = -380; T.f.death.spin = 11;
      var P = [], i; for (i = 0; i <= 20; i++) { var an = Math.PI * 1.1 - i / 20 * Math.PI * 1.6; P.push([cx - 4 + Math.cos(an) * 12, cy - 8 + Math.sin(an) * 9]); }
      [[8, -8], [12, -2], [6, 2], [0, 0]].forEach(function (q) { P.push([cx + q[0], cy + q[1]]); }); P.push([cx, cy + 22]); P.push([cx - 12, cy + 14]); P.push([cx - 14, cy + 18]); P.push([cx, cy + 26]); P.push([cx + 14, cy + 18]); P.push([cx + 12, cy + 14]); P.push([cx, cy + 22]); P.push([cx, cy + 8]); P.push([cx - 8, cy + 8]); P.push([cx + 8, cy + 8]);
      P = P.map(function (p) { return [cx + (p[0] - cx) * S, cy + (p[1] - cy) * S]; });
      var Ls = [0]; for (i = 1; i < P.length; i++) Ls.push(Ls[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); var TOT = Ls[Ls.length - 1];
      T.fx(k + 40, 1300, function (X, a) { var draw = 380, q = clamp(a / draw, 0, 1) * TOT, fall = a > 900 ? (a - 900) / 400 : 0, rr = rng(9);
        var head = null; for (var j = 1; j < P.length; j++) { if (Ls[j - 1] > q) break; var u = clamp((q - Ls[j - 1]) / (Ls[j] - Ls[j - 1]), 0, 1), x1 = lerp(P[j - 1][0], P[j][0], u), y1 = lerp(P[j - 1][1], P[j][1], u); head = [x1, y1];
          if (fall > 0) { for (var s = 0; s < 3; s++) { var t2 = rr(), xx = lerp(P[j - 1][0], P[j][0], t2), yy = lerp(P[j - 1][1], P[j][1], t2) + fall * fall * 60 * (0.5 + rr()); X.fillStyle = rr() > 0.5 ? COL.gold : '#FFF0A8'; px(X, xx, yy, 1, 1); } continue; }
          X.fillStyle = COL.ink; pline(X, P[j - 1][0], P[j - 1][1], x1, y1, 4); }
        if (fall > 0) return; for (j = 1; j < P.length; j++) { if (Ls[j - 1] > q) break; var u2 = clamp((q - Ls[j - 1]) / (Ls[j] - Ls[j - 1]), 0, 1); X.fillStyle = a > 380 && a < 440 ? COL.white : COL.gold; pline(X, P[j - 1][0], P[j - 1][1], lerp(P[j - 1][0], P[j][0], u2), lerp(P[j - 1][1], P[j][1], u2), 2); }
        if (head && a < draw) { X.fillStyle = COL.white; X.fillRect(R(head[0]) - 2, R(head[1]), 5, 1); X.fillRect(R(head[0]), R(head[1]) - 2, 1, 5); } });
      T.c.stop(k + 420, 90);
      return T.done([200, k - 10, k + 120, k + 260, k + 430, k + 700, k + 1000, k + 1250], k + 600);
    });

  /* ================================================================ 5. PRISM SHATTER (Robux) */
  K.reg('prismkill', { cat: 'finish', name: 'PRISM SHATTER', rarity: 'mythical', pay: 'robux', idea: 'the BOUGHT finish: the foe turns to crystal, a rainbow runs through him (the one shimmer), and he shatters into gems of six colours that fly to the counter',
    weak: 'the crystal is the builder diamond ramp; the rainbow sweep is 6 bands drawn over the sprite', port: 'medium: diamond copy of the frame + 6 band sprites masked by a pre-cut crystal silhouette (one extra image), gem sprites' },
    function () {
      var T = start('PRISM SHATTER', { foe: 'glassduel', victAfter: 900 }), k = T.kill, fp = T.fp;
      T.fx(k, 520, function (X, a) { if (a > 480) return; var img = T.img('diamond'); K.blit(X, img, fp.x, GY);
        var sweep = -20 + a / 5; for (var b = 0; b < 6; b++) { X.save(); X.globalAlpha = 0.65; X.fillStyle = K.rbCol(b, a, 1e9); for (var y = GY - 54; y < GY; y += 1) { var x = fp.x - 18 + sweep + b * 2 + (GY - y) * 0.4; X.fillRect(R(x), y, 2, 1); } X.restore(); } });
      T.c.stop(k + 300, 70);
      T.c.fx.push({ type: 'm3fn', g0: k + 480, life: 600, fn: function (X, a) { var rr = rng(4); for (var i = 0; i < 18; i++) { var an = rr() * 6.283, sp = 60 + rr() * 120, s = a / 1000, x = fp.x - 6 + Math.cos(an) * sp * s, y = GY - 28 + Math.sin(an) * sp * s + 300 * s * s, ci = i % 6; X.fillStyle = COL.ink; X.fillRect(R(x) - 2, R(y) - 2, 5, 5); X.fillStyle = K.RBD[ci]; X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = K.RB[ci]; X.fillRect(R(x) - 1, R(y) - 1, 2, 2); } } });
      T.c.fx.push({ type: 'ring', g0: k + 480, x: fp.x - 6, y: GY - 28, r0: 6, r1: 36, th: 3, col: '#C8F4FF', col2: COL.white, life: 240 });
      K.coinsTo(T.c, k + 640, fp.x - 6, GY - 30, 6, { gem: 1, gap: 50 });
      return T.done([200, k - 10, k + 80, k + 220, k + 380, k + 520, k + 700, k + 900, k + 1100], k + 220);
    });

  /* ================================================================ 6. SEA GULP */
  K.reg('gulp', { cat: 'finish', name: 'THE SEA TAKES HIM', rarity: 'mythical', pay: 'earned', idea: 'the WORLD finishes the kill: the thrust throws the foe high over the rail; a huge fish head bursts out of the sea, gulps him in mid-air and sinks back; one burp bubble pops',
    weak: 'the fish is a flat-shaded polygon head, plainer than the sea-monster lane; it is cut by the rail line (behind it, by design)', port: 'easy: fish head 3 frames (open, shut, sinking) in a clipping frame behind the rail' },
    function () {
      var T = start('THE SEA TAKES HIM', { foe: 'bruiser', victAfter: 900 }), k = T.kill, fp = T.fp;
      function fpath(a) { var s = a / 1000; return [fp.x + 150 * s, GY - 30 - 360 * s + 520 * s * s]; }
      T.fx(k, 700, function (X, a) { if (a > 560) return; var p = fpath(a), img = E.spr(T.f.h, 'tumble', Math.floor(a / 50) & 3, true, '', ''); K.blit(X, img, p[0], p[1] + 28); });
      T.fx(k + 380, 1000, function (X, a) { if (a > 815 && a < 820) return; var cx = 214, rise = a < 140 ? eo(a / 140) : a < 520 ? 1 : 1 - ei((a - 520) / 300), top = a < 520 ? 116 - rise * 58 : 58 + ei(clamp((a - 520) / 300, 0, 1)) * 92, open = a < 180 ? 1 : a < 230 ? 1 - (a - 180) / 50 : 0;
        if (a < 815) { X.save(); X.beginPath(); X.rect(0, 0, W, 117); X.clip();
        var jaw = open * 14, body = [], k2; for (k2 = 0; k2 <= 12; k2++) { var an = Math.PI + Math.PI * k2 / 12; body.push([cx + Math.cos(an) * 28, top + 14 + Math.sin(an) * 18]); } body.push([cx + 30, 140]); body.push([cx - 30, 140]);
        K.inkPoly(X, body, '#1E5A6A'); K.polyFill(X, [[cx - 2, top + 16], [cx + 27, top + 12], [cx + 30, 140], [cx, 140]], '#16465A'); K.polyFill(X, [[cx - 22, top + 20], [cx + 20, top + 20], [cx + 18, 140], [cx - 20, 140]], '#8FC8B8');
        K.inkPoly(X, [[cx - 6, top - 2], [cx - 14, top - 14], [cx + 4, top - 4]], '#1E5A6A');
        var up = []; for (k2 = 0; k2 <= 12; k2++) { var an2 = Math.PI + Math.PI * k2 / 12; up.push([cx + Math.cos(an2) * 28, top + 14 - jaw + Math.sin(an2) * 18]); } if (jaw > 2) K.inkPoly(X, up.concat([[cx + 28, top + 16 - jaw], [cx - 28, top + 16 - jaw]]), '#2A7A8A');
        if (jaw > 2) { X.fillStyle = '#5A0A18'; X.fillRect(cx - 24, R(top + 15 - jaw), 49, R(jaw + 4)); X.fillStyle = '#F0ECE0'; for (var i = 0; i < 8; i++) { X.fillRect(cx - 22 + i * 6, R(top + 15 - jaw), 2, 3); X.fillRect(cx - 19 + i * 6, top + 16, 2, 3); } }
        X.fillStyle = '#5FA8A0'; for (i = 0; i < 4; i++) X.fillRect(cx - 16 + i * 4, R(top + 2 - jaw) + 4, 2, 1);
        K.inkDisc(X, cx + 8, R(top + 4 - jaw), 3, '#FFD23C'); X.fillStyle = COL.ink; X.fillRect(cx + 8, R(top + 3 - jaw), 2, 3);
        X.restore(); }
        if (a < 160) { for (i = 0; i < 9; i++) { var an = -Math.PI + i * Math.PI / 8, hh = Math.sin(Math.PI * a / 160) * 16; X.fillStyle = i & 1 ? '#5FD4FF' : COL.white; pline(X, cx + Math.cos(an) * 24, 115, cx + Math.cos(an) * 30, 115 - hh, 2); } }
        if (a > 820 && a < 1000) { var bq = (a - 820) / 180; X.fillStyle = COL.ink; E.ring(X, cx, 108 - bq * 10, 3 + bq * 2, 1, 1, 1); X.fillStyle = '#C9F0FF'; E.ring(X, cx, 108 - bq * 10, 2 + bq * 2, 1, 1, 1); } });
      T.c.stop(k + 560, 120); T.c.shakes.push({ g: k + 560, amp: 4, dur: 200, dir: 'xy' });
      return T.done([200, k - 10, k + 200, k + 420, k + 520, k + 562, k + 800, k + 1100, k + 1300], k + 540);
    });

  /* ================================================================ 7. WANTED POSTER */
  K.reg('poster', { cat: 'finish', name: 'CASE CLOSED', rarity: 'epic', pay: 'earned', idea: 'the kill becomes a RECORD: a wanted poster slaps around the frozen foe, a red stamp slams on it, it tears in two and the halves flutter away over the sea',
    weak: 'the poster frame is drawn around the sprite (not a portrait); the tear is a straight vertical cut', port: 'easy: poster frame sprite, stamp sprite, two half sprites moved' },
    function () {
      var T = start('CASE CLOSED', { foe: 'taxsgt', victAfter: 800 }), k = T.kill, fp = T.fp, Pw = 40, Ph = 58;
      var cv = null; function poster() { if (cv) return cv; cv = document.createElement('canvas'); cv.width = Pw; cv.height = Ph; var q = cv.getContext('2d'); q.imageSmoothingEnabled = false; q.fillStyle = COL.ink; q.fillRect(0, 0, Pw, Ph); q.fillStyle = '#E8D8A8'; q.fillRect(1, 1, Pw - 2, Ph - 2); q.fillStyle = '#C9B48A'; q.fillRect(1, Ph - 4, Pw - 2, 3);
        q.fillStyle = '#5A1A22'; q.fillRect(3, 3, Pw - 6, 6); q.fillStyle = '#E8D8A8'; for (var i = 0; i < 6; i++) q.fillRect(5 + i * 5, 5, 3, 2); q.fillStyle = '#7A6A54'; q.fillRect(5, 11, Pw - 10, 36);
        q.drawImage(E.spr(T.f.h, 'hit', 1, true, '', ''), 100 - Pw / 2 + 6 - 1, 130 - 48, Pw - 10, 36, 5, 11, Pw - 10, 36); q.fillStyle = '#3A1A02'; for (i = 0; i < 4; i++) q.fillRect(6 + i * 7, 50, 5, 3); return cv; }
      T.fx(k, 1500, function (X, a) { var x0 = R(fp.x - 6 - Pw / 2), y0 = GY - Ph - 4, slap = a < 60 ? 1 + (1 - a / 60) * 0.5 : 1;
        if (a < 50) K.blit(X, T.img(), fp.x, GY);
        var img = poster(); if (a < 620) { if (slap !== 1) { X.save(); X.translate(x0 + Pw / 2, y0 + Ph / 2); X.scale(slap, slap); X.drawImage(img, -Pw / 2, -Ph / 2); X.restore(); } else X.drawImage(img, x0, y0); }
        else { var q = (a - 620) / 880; if (q < 1) { var dx = q * 60, dy = q * q * 40 - Math.sin(q * 9) * 4; X.drawImage(img, 0, 0, Pw / 2, Ph, R(x0 - dx * 0.3), R(y0 + dy + q * 10), Pw / 2, Ph); X.drawImage(img, Pw / 2, 0, Pw / 2, Ph, R(x0 + Pw / 2 + dx), R(y0 + dy - q * 30), Pw / 2, Ph); } }
        if (a > 260 && a < 620 + 880) { var sa = a - 260, sc = sa < 70 ? 2.2 - 1.2 * eo(sa / 70) : 1, sx = x0 + Pw / 2 + 4, sy = y0 + Ph / 2 + 4; if (a > 620) { var q2 = (a - 620) / 880; sx += q2 * 60; sy += q2 * q2 * 40 - q2 * 30; }
          X.save(); X.translate(R(sx), R(sy)); X.scale(sc, sc); X.fillStyle = '#B8322A'; E.ring(X, 0, 0, 9, 2, 1, 1); X.fillStyle = '#B8322A'; pline(X, -5, -5, 5, 5, 3); pline(X, 5, -5, -5, 5, 3); X.restore(); } });
      T.c.stop(k + 262, 110); T.c.shakes.push({ g: k + 262, amp: 3, dur: 120 });
      K.coinsTo(T.c, k + 700, fp.x - 6, GY - 40, 4);
      return T.done([200, k - 10, k + 30, k + 200, k + 300, k + 560, k + 800, k + 1100, k + 1400], k + 420);
    });

  /* ================================================================ 8. FIREWORK (Robux) */
  K.reg('firework', { cat: 'finish', name: 'SKY FIREWORK', rarity: 'mythical', pay: 'robux', idea: 'celebration in the SKY, bought: the thrust fires the foe straight up on a fuse of sparks; high above the mast he bursts into a rainbow firework that lights the sail and rains coins down to the counter',
    weak: 'the burst is radial dots, no secondary crackle; the deck light is a flat tint on the sail', port: 'easy: rocket sprite, burst sheet (8 frames, pre-coloured), coins' },
    function () {
      var T = start('SKY FIREWORK', { foe: 'runner', victAfter: 900 }), k = T.kill, fp = T.fp, top = 26, up = 340;
      T.fx(k, up + 40, function (X, a) { var q = clamp(a / up, 0, 1), y = lerp(GY - 30, top, eo(q)), x = fp.x - 6 + q * 8;
        if (a < up) { var img = E.spr(T.f.h, 'tumble', Math.floor(a / 40) & 3, true, '', ''); X.save(); X.translate(R(x), R(y)); X.scale(0.5, 0.5); X.drawImage(img, -100, -102); X.restore();
          for (var i = 1; i < 8; i++) { var yy = lerp(GY - 30, top, eo(clamp((a - i * 20) / up, 0, 1))); X.fillStyle = i < 3 ? '#FFF0A8' : i < 5 ? COL.fire : '#E0561A'; px(X, x + (i & 1 ? 1 : -1), yy + 12, 1, 2); } } });
      T.fx(k + up, 1100, function (X, a) { var cx = fp.x + 2, cy = top, rr = rng(2), s = a / 1000;
        if (a < 60) { X.fillStyle = COL.white; disc(X, cx, cy, 6 + a / 6, 1); }
        for (var i = 0; i < 24; i++) { var an = i / 24 * 6.283, sp = 70 + (i & 1) * 30, x = cx + Math.cos(an) * sp * eo(Math.min(1, s * 2.2)), y = cy + Math.sin(an) * sp * eo(Math.min(1, s * 2.2)) * 0.8 + 40 * s * s, ci = i % 6;
          if (a > 700 && rr() < (a - 700) / 400) continue; var tlx = cx + Math.cos(an) * sp * eo(Math.min(1, s * 2.2)) * 0.6, tly = cy + Math.sin(an) * sp * eo(Math.min(1, s * 2.2)) * 0.48 + 40 * s * s; X.fillStyle = COL.ink; E.pline(X, tlx, tly, x, y, 3); X.fillStyle = K.RB[(ci + Math.floor(a / 80)) % 6]; E.pline(X, tlx, tly, x, y, 1); X.fillRect(R(x) - 1, R(y) - 1, 3, 3); X.fillStyle = COL.white; X.fillRect(R(x), R(y), 1, 1);
          var tx = cx + Math.cos(an) * sp * eo(Math.min(1, s * 2.2)) * 0.8, ty = cy + Math.sin(an) * sp * eo(Math.min(1, s * 2.2)) * 0.64 + 40 * s * s; X.fillStyle = K.RBD[ci]; px(X, tx, ty, 1, 1); }
        if (a < 300) { X.save(); X.globalAlpha = 0.3 * (1 - a / 300); X.fillStyle = K.rbCol(0, a, 50); X.fillRect(0, 14, 48, 50); X.restore(); } });
      T.c.stop(k + up, 90);
      K.coinsTo(T.c, k + up + 300, fp.x, top + 30, 7, { spread: 40, gap: 40 });
      return T.done([200, k - 10, k + 120, k + 300, k + up + 30, k + up + 200, k + up + 450, k + up + 800], k + up + 180);
    });
})();
