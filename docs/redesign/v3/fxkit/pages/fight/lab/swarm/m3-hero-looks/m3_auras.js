/* M3 HERO LOOKS: AURAS AND TRAILS. Each one is a different KIND of trail (from his own mark, a painted mark, creatures, the ground, a charge, a drawing, a ribbon, a rhythm, a payoff).
   All on the plain Salvager so the aura is the only change. */
(function () {
  'use strict';
  var E = DJ, K = window.M3, W = E.W, H = E.H, GY = E.GY, HX = E.HX, FX = E.FX, COL = E.COL, clamp = E.clamp, eo = E.eo, ei = E.ei, lerp = E.lerp, R = E.R, pline = E.pline, disc = E.disc, ring = E.ring, px = E.px, rng = E.rng;
  function base(name, o) { o = o || {}; o.name = name; o.hero = o.hero || M3I.hero('salvager'); return K.show(o); }

  /* ================================================================ 1. COMET CREST */
  K.reg('comet', { cat: 'aura', name: 'COMET CREST', rarity: 'epic', pay: 'earned', idea: 'a trail from HIS OWN MARK: the copper crest of his hair streams a comet tail of embers when he moves fast; at rest only two sparks drift off it; the kill makes the crest flare like a struck match',
    weak: 'at rest it is almost nothing (on purpose); the tail is round embers, no flame shape', port: 'easy: 8 ember sprites placed on the crest anchor history (a small ring buffer)' },
    function () {
      var T = base('COMET CREST', { foe: 'recruit' });
      T.paint(function (X, g, t, layer) { if (layer !== 'back' && layer !== 'front') return; var cur = T.anc(g).crest, sp = Math.abs(T.vx(g)) + Math.abs(T.vy(g)), fl = g >= T.kill && g < T.kill + 300 ? 1 - (g - T.kill) / 300 : 0;
        if (layer === 'back') { var n = Math.min(12, Math.round(sp / 45) + 4 + R(fl * 8)); for (var k = n; k >= 1; k--) { var p = T.anc(g - k * 18).crest, q = k / n, r = Math.max(1, R((1 - q) * (4 + fl * 3) + 0.5)), x = p[0] - k * 2.5, y = p[1] - k * 0.6 + Math.sin(g / 40 + k) * 0.8;
            X.fillStyle = COL.ink; disc(X, x, y, r + 1, 1); X.fillStyle = q < 0.3 ? '#FFF0A8' : q < 0.6 ? '#FFB03C' : '#E0561A'; disc(X, x, y, r, 1); }
          if (fl > 0) { X.fillStyle = '#FFB03C'; disc(X, cur[0], cur[1] - 2, 5 + fl * 5, 0.5); } }
        if (layer === 'front') { for (var i = 0; i < 2; i++) { var a = (g + i * 350) % 700, sx = cur[0] - 2 + i * 4 - a / 90, sy = cur[1] - 3 - a / 25; X.fillStyle = a > 400 ? '#E0561A' : '#FFB03C'; X.fillRect(R(sx), R(sy), 1, 1); } } });
      return T.done(null, T.b[0] - 40);
    });

  /* ================================================================ 2. INK BRUSH */
  K.reg('ink', { cat: 'aura', name: 'INK BRUSH', rarity: 'legendary', pay: 'earned', idea: 'a trail that is a PAINTED MARK: his blade leaves one thick calligraphy stroke in the air (thick where fast, dry-brush gaps where slow); it hangs over the whole string, then flakes away as paper ash after the kill',
    weak: 'the stroke follows the grip anchor, not the true blade tip; at phone size the dry-brush gaps vanish', port: 'medium: the stroke is a polyline of round stamps (a pool of ~40 small images) placed from the hand history' },
    function () {
      var T = base('INK BRUSH', { foe: 'fencer', victAfter: 420 }), g0 = T.b[0] - 100;
      var PTS = null; function pts() { if (PTS) return PTS; PTS = []; for (var g = g0; g <= T.kill + 60; g += 6) { var a = T.anc(g), p = T.pose(g), d = a.dir, tip = [a.hand[0] + d * 10, a.hand[1] - 4]; PTS.push({ g: g, x: tip[0], y: tip[1] }); } return PTS; }
      T.paint(function (X, g, t, layer) { if (layer !== 'front' || g < g0) return; var P = pts(), fade = g > T.kill + 200 ? (g - T.kill - 200) / 600 : 0; if (fade >= 1) return; var rr = rng(7);
        for (var i = 1; i < P.length && P[i].g <= g; i++) { var a = P[i - 1], b = P[i], sp = Math.hypot(b.x - a.x, b.y - a.y), w = clamp(R(1 + sp * 0.5), 1, 5), dry = sp < 1.2 && (i % 3 === 0); if (dry) continue; if (rr() < fade * 1.3) continue;
          X.fillStyle = '#140C1C'; pline(X, a.x, a.y, b.x, b.y, w); if (w > 2) { X.fillStyle = '#3A3040'; pline(X, a.x, a.y - 1, b.x, b.y - 1, 1); } }
        if (fade > 0) { var r2 = rng(3); for (var k = 0; k < 24; k++) { var p = P[Math.floor(r2() * P.length)], fy = p.y + fade * (30 + r2() * 40), fx = p.x + Math.sin(fade * 6 + k) * 4; X.fillStyle = (k & 1) ? '#E8DCC0' : '#140C1C'; X.fillRect(R(fx), R(fy), 2, 1); } } });
      return T.done(null, T.kill + 40);
    });

  /* ================================================================ 3. GULL WAKE */
  K.reg('gulls', { cat: 'aura', name: 'GULL WAKE', rarity: 'rare', pay: 'earned', idea: 'a trail made of CREATURES: three gulls ride his slipstream; they string out in a line behind the dash, flap round him during the string, wheel up into the sky at the kill and glide back to his shoulder',
    weak: 'gulls are 7 px V shapes; they can cross his head for a frame or two', port: 'easy: gull sprite 2 flap frames moved on paths' },
    function () {
      var T = base('GULL WAKE', { foe: 'cadet', victAfter: 380 });
      function gull(X, x, y, f, s) { x = R(x); y = R(y); var up = f ? -2 : 1; X.fillStyle = COL.ink; pline(X, x - 5, y + up - 1, x, y, 3); pline(X, x, y, x + 5, y + up - 1, 3); X.fillStyle = COL.white; pline(X, x - 4, y + up, x, y + 1, 1); pline(X, x, y + 1, x + 4, y + up, 1); X.fillStyle = '#FFB03C'; X.fillRect(x + (s || 1), y + 1, 1, 1); }
      T.paint(function (X, g, t, layer) { if (layer !== 'front') return; [0, 1, 2].forEach(function (i) { var lag = 90 + i * 70, a = T.anc(g - lag), x = a.head[0] - 10 - i * 6, y = a.head[1] - 12 - i * 4 + Math.sin(g / 150 + i * 2) * 2;
          if (g > T.kill) { var q = clamp((g - T.kill) / 700, 0, 1), an = q * 6.283 + i * 2.1, cx = 128, cy = 36; var ox = cx + Math.cos(an) * (40 - q * 10), oy = cy + Math.sin(an) * 14; var back = g > T.vict ? clamp((g - T.vict) / 500, 0, 1) : 0; var hd = T.anc(g).head; x = lerp(lerp(x, ox, Math.min(1, q * 3)), hd[0] - 8 - i * 7, eo(back)); y = lerp(lerp(y, oy, Math.min(1, q * 3)), hd[1] - 14 - i * 3, eo(back)); }
          gull(X, x, y, Math.floor(g / 80 + i) & 1, 1); }); });
      return T.done(null, T.kill + 260);
    });

  /* ================================================================ 4. GOLD FOOTPRINTS */
  K.reg('steps', { cat: 'aura', name: 'GILDED STRIDE', rarity: 'legendary', pay: 'earned', idea: 'a trail on the GROUND: every footfall leaves a glowing gold bootprint on the planks that pops a tiny glint and cools to bronze; the dash leaves a stride of them, the kill stamp leaves a gold star',
    weak: 'prints are 3x2 px; a stranger may read them as coins on the floor (which is half the idea)', port: 'easy: one print sprite in 3 colours (gold, amber, bronze) swapped, placed at foot positions' },
    function () {
      var T = base('GILDED STRIDE', { foe: 'smuggler' }), PR = [], D1 = T.b[0] - 100;
      [T.x0 - 4, T.x0 + 4].forEach(function (x, i) { PR.push({ g: -2000, x: x }); });
      for (var k = 0; k < 4; k++) PR.push({ g: D1 + k * 25, x: lerp(T.x0, HX, (k + 1) / 4) + (k & 1 ? 3 : -3) });
      T.b.forEach(function (b, i) { PR.push({ g: b + 60, x: HX + [6, 8, 14][i] }); });
      T.paint(function (X, g, t, layer) { if (layer !== 'back') return; PR.forEach(function (p, i) { if (g < p.g) return; var a = g - p.g, c = a < 120 ? '#FFF0A8' : a < 600 ? COL.gold : a < 1400 ? '#C98A1C' : '#8A5A1C', y = GY + 2 + (i & 1);
          X.fillStyle = COL.ink; X.fillRect(R(p.x) - 2, y - 1, 6, 3); X.fillStyle = c; X.fillRect(R(p.x) - 1, y, 4, 1); X.fillRect(R(p.x) + 3, y, 1, 1);
          if (a > 40 && a < 200) { var s = 4 - a / 50; X.fillStyle = COL.pale; pline(X, p.x + 1 - s, y - 3, p.x + 1 + s, y - 3, 1); pline(X, p.x + 1, y - 3 - s, p.x + 1, y - 3 + s, 1); } });
        if (g > T.kill) { var a2 = g - T.kill, sx = HX + 14, c2 = a2 < 300 ? COL.gold : '#C98A1C'; [[0, -3], [3, 0], [0, 3], [-3, 0]].forEach(function (d) { X.fillStyle = COL.ink; pline(X, sx, GY + 3, sx + d[0] * 2, GY + 3 + d[1] * 0.5, 3); }); X.fillStyle = c2; X.fillRect(sx - 6, GY + 3, 13, 1); X.fillRect(sx - 1, GY + 2, 3, 3); } });
      return T.done(null, T.kill + 200);
    });

  /* ================================================================ 5. TIDE RING */
  K.reg('tide', { cat: 'aura', name: 'TIDE RING', rarity: 'epic', pay: 'earned', idea: 'an aura that answers the CHARGE: a ring of water turns at his feet; the wind-up winds it up into a spiral round his body; the dash throws it behind him as a wave; the kill bursts it into a splash crown',
    weak: 'the spiral is 3 flat ellipses stacked; water is two blues and white', port: 'easy: ring sprite 4 frames, spiral 3 sprites, splash crown sheet' },
    function () {
      var T = base('TIDE RING', { foe: 'lancer' }), S0 = T.b[0] - 260;
      var HALF = 0; function ell(X, x, y, rx, ry, ph, lv) { for (var k = 0; k < 40; k++) { var an = k / 40 * 6.283, xx = x + Math.cos(an) * rx, yy = y + Math.sin(an) * ry; if ((Math.sin(an) > 0) !== (HALF > 0)) continue; X.fillStyle = COL.ink; X.fillRect(R(xx) - 1, R(yy) - 1, 3, 3); }
        for (k = 0; k < 40; k++) { an = k / 40 * 6.283; xx = x + Math.cos(an) * rx; yy = y + Math.sin(an) * ry; if ((Math.sin(an) > 0) !== (HALF > 0)) continue; X.fillStyle = ((k + Math.floor(ph)) % 8 === 0) ? COL.white : (Math.sin(an) > 0 ? '#5FD4FF' : '#2A6FB0'); X.fillRect(R(xx), R(yy), 2, 1); } }
      T.paint(function (X, g, t, layer) { if (layer !== 'back' && layer !== 'front') return; HALF = layer === 'front' ? 1 : 0; var p = T.pose(g), x = p.x, ph = g / 40;
        if (g < S0 || g > T.vict) { ell(X, x, GY + 1, 18, 4, ph); return; }
        if (g < T.b[0] - 100) { var q = eo((g - S0) / 160); [0, 1].forEach(function (i) { ell(X, x, GY - q * (5 + i * 13), 19 - i * 2 * q, 4, ph + i * 3); }); return; }
        if (g < T.kill) { var a = g - (T.b[0] - 100), wx = x - 18 - a / 20; if (a < 500) { var hh = 10 * (1 - a / 500); K.inkPoly(X, [[wx - 10, GY + 1], [wx - 2, GY - hh], [wx + 4, GY - hh + 2], [wx + 6, GY + 1]], '#2A6FB0'); X.fillStyle = COL.white; pline(X, wx - 2, GY - hh, wx + 4, GY - hh + 2, 1); }
          ell(X, x, GY, 10, 2, ph); return; }
        var k2 = (g - T.kill) / 400; if (k2 < 1) { for (var i = 0; i < 9; i++) { var an = -Math.PI + i * Math.PI / 8, hh2 = Math.sin(Math.PI * k2) * (10 + (i & 1) * 6), rx = 12 + k2 * 16; X.fillStyle = COL.ink; pline(X, x + Math.cos(an) * rx, GY, x + Math.cos(an) * (rx + 3), GY - hh2, 3); X.fillStyle = (i & 1) ? '#5FD4FF' : COL.white; pline(X, x + Math.cos(an) * rx, GY, x + Math.cos(an) * (rx + 3), GY - hh2, 1); } }
        else ell(X, x, GY, 14 * Math.min(1, k2 - 1 + 0.4), 3, ph); });
      return T.done(null, S0 + 150);
    });

  /* ================================================================ 6. STAR-CHART ECHO */
  K.reg('stars', { cat: 'aura', name: 'STAR-CHART ECHO', rarity: 'mythical', pay: 'earned', idea: 'an after-image that is a DRAWING: where he was a moment ago stays as a constellation of him (stars at head, hand, chest, hips, feet, joined by thin lines) that twinkles out; the kill leaves the whole string as a sky chart that rises to the stars',
    weak: 'a constellation of a figure is abstract: it reads as "him" only beside him', port: 'easy: star sprites + 1 px line images placed from the anchor history' },
    function () {
      var T = base('STAR-CHART ECHO', { foe: 'wraith', victAfter: 420 }), D1 = T.b[0] - 100, MARKS = [D1 - 60, D1 + 40, T.ct[0], T.ct[1], T.kill];
      function fig(X, g, lift, lv, flash) { var a = T.anc(g), p = T.pose(g), ft = [[p.x - 6, GY], [p.x + 6, GY]], pts = [a.head, a.chest, a.pel, a.hand, ft[0], ft[1]].map(function (q) { return [q[0], q[1] - lift]; }), L = [[0, 1], [1, 2], [1, 3], [2, 4], [2, 5]];
        X.fillStyle = '#4A5A9A'; L.forEach(function (l) { if (E.dith(lv, l[0], 1)) pline(X, pts[l[0]][0], pts[l[0]][1], pts[l[1]][0], pts[l[1]][1], 1); });
        pts.forEach(function (q, i) { var s = flash ? 3 : (Math.floor(g / 90 + i) & 1) ? 2 : 1; X.fillStyle = COL.ink; X.fillRect(R(q[0]) - 1, R(q[1]) - 1, 3, 3); X.fillStyle = '#C8F4FF'; X.fillRect(R(q[0]) - s, R(q[1]), 2 * s + 1, 1); X.fillRect(R(q[0]), R(q[1]) - s, 1, 2 * s + 1); X.fillStyle = COL.white; X.fillRect(R(q[0]), R(q[1]), 1, 1); }); }
      T.paint(function (X, g, t, layer) { if (layer !== 'back') return; MARKS.forEach(function (m, i) { if (g < m) return; var a = g - m; var rise = g > T.kill + 100 ? eo(clamp((g - T.kill - 100) / 700, 0, 1)) * 60 : 0, life = g > T.kill ? 1600 : 700; if (a > life) return; fig(X, m, rise, a > life - 200 ? 0.5 : 1, a < 50); });
        if (g > T.kill + 100) { X.fillStyle = '#4A5A9A'; var rise2 = eo(clamp((g - T.kill - 100) / 700, 0, 1)) * 60; for (var i = 1; i < MARKS.length; i++) { var a0 = T.anc(MARKS[i - 1]).chest, a1 = T.anc(MARKS[i]).chest; pline(X, a0[0], a0[1] - rise2, a1[0], a1[1] - rise2, 1); } } });
      return T.done(null, T.kill + 40);
    });

  /* ================================================================ 7. PRISM RIBBON (Robux) */
  K.reg('ribbon', { cat: 'aura', name: 'PRISM RIBBON', rarity: 'mythical', pay: 'robux', idea: 'the BOUGHT trail: a rainbow ribbon tied to his sword hand follows every swing with a lag, its colours running along it (the one shimmer on the screen); at the kill it wraps the foe once and unties',
    weak: 'six colours on a 3 px band: up close it reads, at phone size it is a candy stripe', port: 'medium: ~16 ribbon segment sprites pre-coloured in 6 phases, placed on the hand history' },
    function () {
      var T = base('PRISM RIBBON', { foe: 'gladiator', victAfter: 400 });
      T.paint(function (X, g, t, layer) { if (layer !== 'front') return; var n = 16, P = []; for (var k = 0; k < n; k++) { var gg = g - k * 16, a = T.anc(gg), d = a.dir; P.push([a.hand[0] + d * 2 - k * 0.6, a.hand[1] + k * 0.5 + Math.sin(g / 70 - k * 0.6) * k * 0.25]); }
        if (g > T.kill && g < T.kill + 500) { var q = (g - T.kill) / 500, cx = FX + 6, cy = GY - 30; for (k = 6; k < n; k++) { var an = (k - 6) / (n - 6) * 6.283 * (q < 0.5 ? q * 2 : 1) + g / 80, rr = 12 * (q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4 * 0.5); P[k] = [lerp(P[k][0], cx + Math.cos(an) * rr, Math.sin(Math.PI * q)), lerp(P[k][1], cy + Math.sin(an) * rr * 0.6, Math.sin(Math.PI * q))]; } }
        for (k = 1; k < n; k++) { X.fillStyle = COL.ink; pline(X, P[k - 1][0], P[k - 1][1], P[k][0], P[k][1], 5); }
        for (k = 1; k < n; k++) { X.fillStyle = K.rbCol(k, g, 60); pline(X, P[k - 1][0], P[k - 1][1], P[k][0], P[k][1], 3); X.fillStyle = COL.white; if ((k + Math.floor(g / 60)) % 6 === 0) px(X, P[k][0], P[k][1] - 1); } });
      return T.done(null, T.ct[2] - 30);
    });

  /* ================================================================ 8. HEARTBEAT */
  K.reg('pulse', { cat: 'aura', name: 'HEARTBEAT DECK', rarity: 'legendary', pay: 'earned', idea: 'an aura that is RHYTHM, felt by the world: a slow pulse ring breathes at his feet; every hit sends a ring along the deck that makes the planks hop one by one and the lanterns swing; the kill sends a double beat to the rail',
    weak: 'the plank hop is 2 px; the ring is flat (squashed) so it reads as a ripple more than a beat', port: 'easy: ring sprite scaled, plank strips moved 2 px, lanterns rotated a few degrees' },
    function () {
      var T = base('HEARTBEAT DECK', { foe: 'mate' }), c = T.c, beats = T.ct.slice(0, 2).concat([T.kill, T.kill + 160]);
      c.sway = function (g, i) { var s = 0; beats.forEach(function (b, j) { var a = g - b - Math.abs(K.LX[i] - HX) * 4; if (a > 0 && a < 600) s += Math.sin(a / 60) * (1 - a / 600) * (j >= 2 ? 2.4 : 1.2); }); return s; };
      T.paint(function (X, g, t, layer) { if (layer !== 'back') return; var p = T.pose(g), x0 = p.x;
        var a0 = g % 800; if (a0 < 300) { X.fillStyle = '#FF6A8A'; ring(X, x0, GY + 1, 6 + a0 / 20, 1, 0.25, a0 > 200 ? 0.5 : 1); }
        beats.forEach(function (b, j) { var a = g - b; if (a < 0 || a > 360) return; var r = a / 5, cx = j < 2 ? T.anc(b).hand[0] : HX + 10; X.fillStyle = j >= 2 ? '#FF2E63' : '#FF6A8A'; ring(X, cx, GY + 2, r, a > 300 ? 1 : 2, 0.18, 1);
          for (var x = 4; x < W; x += 11) { var dd = Math.abs(x - cx) - r; if (dd > -6 && dd < 6) { var hgt = R((6 - Math.abs(dd)) / 3 * (j >= 2 ? 1.5 : 1)); X.fillStyle = COL.ink; X.fillRect(x - 1, GY + 3 - hgt, 11, 2); X.fillStyle = '#9A6438'; X.fillRect(x, GY + 3 - hgt, 9, 1); } } }); });
      return T.done(null, T.kill + 90);
    });

  /* ================================================================ 9. LIGHTNING STITCH */
  K.reg('stitch', { cat: 'aura', name: 'LIGHTNING STITCH', rarity: 'epic', pay: 'earned', idea: 'a trail that PAYS OFF at the end: every move pins a spark in the air and zig-zag stitches join them; on the kill a spark zips the whole seam shut from the first stitch to the foe and it cracks',
    weak: 'between the pins the stitches are a thin zig-zag; without the zip it is a doodle', port: 'easy: pin and stitch sprites, the zip spark moved along the stored points' },
    function () {
      var T = base('LIGHTNING STITCH', { foe: 'eel' }), D1 = T.b[0] - 100, PIN = [];
      [[T.x0, -100], [D1 + 60, 0], [T.ct[0], 1], [T.ct[1], 1], [T.kill - 20, 0]].forEach(function (q, i) { var g = q[0], a = T.anc(Math.max(0, g)); PIN.push({ g: Math.max(120, g), x: q[1] ? FX + 2 : a.chest[0], y: q[1] ? GY - 34 + (i & 1) * 10 : a.chest[1] }); });
      PIN.push({ g: T.kill, x: FX + 6, y: GY - 26 });
      function seg(X, p0, p1, col, n) { var L = Math.hypot(p1.x - p0.x, p1.y - p0.y), k = Math.max(2, Math.floor(L / 5)), nx = -(p1.y - p0.y) / L, ny = (p1.x - p0.x) / L, pts = []; for (var i = 0; i <= k; i++) { var q = i / k, o = i === 0 || i === k ? 0 : (i & 1 ? 2 : -2); pts.push([lerp(p0.x, p1.x, q) + nx * o, lerp(p0.y, p1.y, q) + ny * o]); }
        for (i = 1; i < pts.length; i++) { X.fillStyle = COL.ink; pline(X, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 4); } for (i = 1; i < pts.length; i++) { X.fillStyle = col; pline(X, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2); } }
      T.paint(function (X, g, t, layer) { if (layer !== 'front') return; var zip = g >= T.kill ? clamp((g - T.kill) / 160, 0, 1) : -1, n = PIN.length - 1;
        for (var i = 1; i < PIN.length; i++) { if (g < PIN[i].g) break; if (zip >= 0 && i / n <= zip) continue; seg(X, PIN[i - 1], PIN[i], '#FFF9A8'); }
        PIN.forEach(function (p, i) { if (g < p.g || (zip >= 0 && i / n < zip)) return; X.fillStyle = COL.ink; X.fillRect(R(p.x) - 2, R(p.y) - 2, 5, 5); X.fillStyle = (Math.floor(g / 60 + i) & 1) ? COL.white : '#FFF9A8'; X.fillRect(R(p.x) - 1, R(p.y) - 1, 3, 3); });
        if (zip >= 0 && zip < 1) { var f = zip * n, i0 = Math.floor(f), p0 = PIN[i0], p1 = PIN[Math.min(n, i0 + 1)], zx = lerp(p0.x, p1.x, f - i0), zy = lerp(p0.y, p1.y, f - i0); X.fillStyle = COL.white; X.fillRect(R(zx) - 3, R(zy) - 1, 7, 3); X.fillRect(R(zx) - 1, R(zy) - 3, 3, 7); X.fillStyle = '#FFF9A8'; pline(X, zx - 8, zy, zx + 8, zy, 1); } });
      return T.done(null, T.kill + 70);
    });
})();
