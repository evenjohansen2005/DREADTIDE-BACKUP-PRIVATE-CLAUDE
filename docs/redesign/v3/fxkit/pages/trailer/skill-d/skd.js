/* DREADTIDE trailer, skill-d (brief 244): pieces shared by the three skill shots (GHOST FLEET: AWAKENED, LIGHTHOUSE, ANCHOR RAIN).
   Built on kit.js (SKB). Fixes skill-b's weak points: boarders SPREAD over the deck and the rail (each hit gets its own spot),
   each hit pops its own number AT its spot (no pile of numbers), one running TOTAL + xN counter at the top, then one slam. */
(function () {
  'use strict';
  var K = window.SKB, R = K.R;
  var SKD = window.SKD = {};

  /* the boarders: 3 on the deck (front), 2 standing on the rail bar (back, higher), so every hit has its own place on screen */
  SKD.foes = function (V, GY, ids) {
    var P = window.PEOPLE, railTop = GY - 18;
    var spots = V ? [[96, GY + 1, 0], [128, GY - 3, 0], [162, GY + 2, 0], [112, railTop, 1], [146, railTop, 1]]
                  : [[196, GY + 1, 0], [236, GY - 3, 0], [282, GY + 2, 0], [216, railTop, 1], [258, railTop, 1]];
    ids = ids || ['m1_kelp', 'm1_captain', 'm1_brawler', 'm1_barnacle', 'm1_grunt'];
    var list = ids.map(function (id, i) { var s = spots[i]; return { h: P.enemy(id), x: s[0], y: s[1], back: s[2], hits: [], seed: i * 7 + 3, i: i }; });
    return list;
  };
  /* drawing order: back row (on the rail) first */
  SKD.order = function (foes) { return foes.slice().sort(function (a, b) { return (b.back - a.back) || (a.y - b.y); }); };

  /* a boarder: idle / hit flinch / launched (tumbling away) */
  SKD.drawFoe = function (g, fo, gm, o) {
    o = o || {}; var x = fo.x, fy = fo.y, anf = 'idle', tkf = Math.floor((gm + fo.seed * 37) / 100) % 8, wh = 0;
    fo.hits.forEach(function (ht) { var a = gm - ht; if (a >= 0 && a < 200) { anf = 'hit'; tkf = Math.min(3, Math.floor(a / 50)); x += R(4 * (1 - a / 200)); if (a < 66) wh = 1; } });
    if (fo.launch !== undefined) { var la = gm - fo.launch; if (la >= 0) { if (la > 1500) return; anf = la < 160 ? 'hurt_air' : 'tumble'; tkf = la < 160 ? 1 : Math.floor(la / 60); x += fo.vx * la; fy += fo.vy * la + 0.0005 * la * la; if (la < 66) wh = 1; } }
    if (o.hide && o.hide(fo)) return;
    if (o.fill) { K.drawFig(g, fo.h, x, fy, { anim: anf, tick: tkf, flip: true, fill: o.fill }); return; }
    K.drawFig(g, fo.h, x, fy, { anim: anf, tick: tkf, flip: true, rim: o.rim, rimDir: [[0, -1], [1, 0]], white: wh });
  };

  /* hit numbers: each pops at its own spot (beside the boarder's head), jumps, holds 380 ms, drops away */
  SKD.hitNums = function (g, gm, hits, sh, c1, c2, V) {
    hits.forEach(function (h) { var life = h.life || 520, a = gm - h.t; if (a < 0 || a > life || !h.num) return;
      var x = h.nx, y = h.ny - R(K.eo(K.seg(a, 0, 160)) * 10) + R(K.ei(K.seg(a, life - 140, life)) * 6), sz = a < 60 ? 19 : 15;
      if (a > life - 80 && (Math.floor(a / 33) & 1)) return;
      K.text(g, K.fmt(h.num), x + sh[0], y + sh[1], sz, a < 60 ? '#FFFFFF' : c1, c2, { ow: 1 }); });
  };

  /* the running total at the top + the xN hit counter. o: { hits, y, total0 (start), final, countA, countB (the final count-up), slam (ms), c1, c2, label } */
  SKD.counter = function (g, t, gm, W, V, sh, o) {
    var done = o.hits.filter(function (h) { return h.t <= gm && h.num; }), sum = 0; done.forEach(function (h) { sum += h.num; });
    var y = o.y, cx = W / 2;
    if (gm < o.countA) {
      if (!done.length) return; var last = gm - done[done.length - 1].t, pop = last < 70;
      K.text(g, K.fmt(sum), cx - (V ? 10 : 14) + sh[0], y + sh[1], pop ? 30 : 26, pop ? '#FFFFFF' : o.c1, o.c2, { ow: 2, drop: 1 });
      var c = K.ptext(K.fmt(sum), 26, o.c1, o.c2, { ow: 2, drop: 1 });
      K.text(g, 'x' + done.length, cx - (V ? 10 : 14) + c.width / 2 + (V ? 14 : 18) + sh[0], y + 2 + sh[1], pop ? 24 : 19, '#FFD23C', '#FF8A2C', { ow: 1 });
      return;
    }
    var big = V ? 44 : 54, a2 = gm - o.slam, v = gm < o.slam ? K.lerp(o.total0, o.final, K.eo(K.seg(gm, o.countA, o.slam))) : o.final;
    var sz = gm < o.slam ? R(big * 0.66) : a2 < 70 ? R(big * 1.3) : a2 < 140 ? R(big * 1.12) : big, yy = gm < o.slam ? y : (o.yFinal || y);
    K.text(g, K.fmt(v), cx + sh[0], yy + sh[1], sz, gm < o.slam ? '#FFFFFF' : '#FFD23C', gm < o.slam ? o.c1 : '#FF8A2C', { ow: 2, drop: 1 });
    var sa = gm - o.slam - 420; if (sa > 0 && sa < 300) { var c2 = K.ptext(K.fmt(o.final), big, '#FFD23C', '#FF8A2C', { ow: 2, drop: 1 }), sx2 = R(cx - c2.width / 2) + R(sa / 300 * (c2.width + 20)) - 10; g.save(); g.beginPath(); g.rect(sx2, 0, 6, 400); g.clip(); K.text(g, K.fmt(o.final), cx + sh[0], yy + sh[1], big, '#FFF6C0', '#FFD8A0', { ow: 2, drop: 1 }); g.restore(); }
    if (gm >= o.slam && o.label) K.text(g, o.label, cx + sh[0], yy + (V ? 31 : 36) + sh[1], V ? 17 : 20, o.c1, o.c2, { ow: 1 });
  };

  /* the name band (screen layer): slides in, holds, slides out. o: { a0, a1, l1, l2, c1, c2, cDark, tag } */
  SKD.band = function (g, t, W, H, V, o) {
    var a0 = o.a0, a1 = o.a1; if (t < a0 || t > a1 + 100) return;
    var inU = K.eo(K.seg(t, a0, a0 + 90)), outU = K.ei(K.seg(t, a1, a1 + 100)), cy = o.cy || (V ? 290 : 18), bh = V ? 46 : 30, off = R((1 - inU) * -W + outU * W);
    g.save(); g.translate(off, 0);
    g.fillStyle = '#0B1026'; g.fillRect(-4, cy - bh / 2, W + 8, bh); g.fillStyle = o.c1; g.fillRect(-4, cy - bh / 2, W + 8, 2); g.fillRect(-4, cy + bh / 2 - 2, W + 8, 2);
    g.fillStyle = o.cDark; for (var k = 0; k < 6; k++) g.fillRect(R(((k * 61 + t * 0.4) % (W + 40)) - 20), cy - bh / 2 + 5 + k * (V ? 6 : 4), 18 + k * 3, 1);
    if (V) { K.text(g, o.l1, W / 2, cy - 7, 24, '#FFFFFF', o.c1); K.text(g, o.l2, W / 2, cy + 12, 18, o.c1, o.c2, { ow: 1 }); }
    else K.text(g, o.l1 + ' ' + o.l2, W / 2, cy - 1, 24, '#FFFFFF', o.c1);
    g.restore();
    if (inU >= 1 && outU <= 0 && o.tag) K.text(g, o.tag, W / 2, V ? cy - bh / 2 - 7 : cy + bh / 2 + 7, 12, '#FF2E63', '#B01C44', { ow: 1 });
  };

  /* a full-screen coloured flash ('lighter'), never white */
  SKD.flash = function (g, col, a, W, H, M) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(-M, -M, W + 2 * M, H + 2 * M); g.restore(); };

  /* a starburst impact (pixel spikes, ring, sparks), colours: [core, main, dark] */
  SKD.blast = function (g, x, y, a, B, C, seed, GY) {
    if (a < 0 || a > 560) return; var k;
    if (a < 190) { var u = a / 190, sp = (1 - u) * 15 * B + 3, wd = (1 - u) * 3 * B + 1;
      for (k = 0; k < 8; k++) { var an = k * Math.PI / 4 + seed * 0.37, L2 = sp * (k & 1 ? 0.6 : 1), cx = Math.cos(an), cy = Math.sin(an);
        K.poly(g, [[x + cx * L2, y + cy * L2], [x - cy * wd, y + cx * wd], [x + cy * wd, y - cx * wd]], u < 0.4 ? C[0] : C[1]); }
      K.disc(g, x, y, (a < 70 ? 6 : 4 * (1 - u) + 1) * B, a < 70 ? C[0] : C[1]); if (a < 70) K.disc(g, x, y, 2.5 * B, '#FFFFFF'); }
    if (a > 30 && a < 340) { var u2 = (a - 30) / 310; K.ring(g, x, y, (7 + u2 * 17) * B, B > 0.9 ? 2 : 1, u2 < 0.5 ? C[1] : C[2]); }
    for (var s2 = 0; s2 < 9 * B; s2++) { var an2 = K.hash(s2, 3, seed) * Math.PI * 2, sp2 = (0.05 + K.hash(s2, 4, seed) * 0.11) * B, sx = x + Math.cos(an2) * sp2 * a, sy = y + Math.sin(an2) * sp2 * a * 0.8 + 0.00018 * a * a; if (a > 440 && (s2 & 1)) continue; g.fillStyle = s2 % 3 ? C[1] : C[0]; g.fillRect(R(sx), R(sy), 2, 2); }
    if (GY && a < 280) K.ring(g, x, GY + 2, (6 + a * 0.07) * B, 1, a < 120 ? C[1] : C[2], 0.25);
  };

  /* a camera that cuts between 1x and 2x (hard cuts only): list of [from ms, to ms, cx, cy] at 2x */
  SKD.cam = function (list) { return function (t) { for (var i = 0; i < list.length; i++) { var c = list[i]; if (t >= c[0] && t < c[1]) return [2, c[2], c[3]]; } return [1, 0, 0]; }; };

  /* accelerating hit times: n hits from a to b, gaps shrinking */
  SKD.accel = function (n, a, b, p) { var out = []; p = p || 0.55; for (var i = 0; i < n; i++) out.push(R(a + (b - a) * Math.pow(i / (n - 1), p))); return out; };
  /* numbers that add up exactly to sum (n values, around sum/n, wobbling, last one fixes the rest) */
  SKD.split = function (sum, n, seed) { var r = K.rng(seed || 3), w = [], tw = 0, out = [], left = sum, i; for (i = 0; i < n; i++) { w.push(0.7 + 0.07 * i + 0.25 * r()); tw += w[i]; } for (i = 0; i < n - 1; i++) { var v = R(sum * w[i] / tw / 111) * 111; out.push(v); left -= v; } out.push(left); return out; };
  /* a target order that never hits the same boarder twice in a row */
  SKD.order5 = [1, 3, 0, 4, 2, 1, 0, 3, 2, 4, 1, 3, 0, 4, 2, 0, 3, 1, 4, 2];
})();
