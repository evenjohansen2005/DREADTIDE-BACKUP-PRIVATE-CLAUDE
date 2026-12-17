/* DREADTIDE trailer, skill-e (brief 244): the pieces the three shots share (MOONFALL, STORM IN A BOTTLE, MEGALODON).
   Built on kit.js (SKB, copied from skill-b). Everything is whole art pixels; nothing here is anti-aliased.
   SKE.cam      a whole-scene 2x push-in (answers skill-b's weak point: the captain is tiny in 9:16)
   SKE.foes     the boarders, each with its own spot, its own hits and its own launch
   SKE.numbers  one number per hit AT THE TARGET'S OWN SPOT + a big xN counter, then they fly into ONE total that slams
   SKE.band     the name band + rarity tag */
(function () {
  'use strict';
  var K = window.SKB, R = K.R;
  var E = window.SKE = { GOLD: '#FFD23C', GOLDD: '#FF8A2C', MYTH: '#FF2E63', INK: '#0A1226' };

  E.tint = function (g, W, H, M, col, a) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(-M, -M, W + 2 * M, H + 2 * M); g.restore(); };
  E.fill = function (g, W, H, M, col) { g.fillStyle = col; g.fillRect(-M * 2, -M * 2, W + 4 * M, H + 4 * M); };

  /* camera: z = 1 or 2 (whole pixels only), looking at (fx, fy); the view never leaves the frame */
  E.cam = function (g, z, fx, fy, W, H) { if (z === 1) return; var tx = K.clamp(R(W / 2 - fx * z), W - W * z, 0), ty = K.clamp(R(H / 2 - fy * z), H - H * z, 0); g.translate(tx, ty); g.scale(z, z); };

  /* ---------------- the boarders */
  E.foes = function (ids, xs, dys) { var P = window.PEOPLE; var list = ids.map(function (id, i) { return { h: P.enemy(id), x: xs[i], dy: dys[i], hits: [], seed: i * 7 + 3, i: i, launch: 1e9, vx: 0.05 + K.hash(i, 1, 1) * 0.08, vy: -(0.25 + K.hash(i, 2, 1) * 0.12) }; }); return list; };
  /* o: { inv (ink silhouettes), rim, gone (game ms after which nobody is drawn), fill } */
  E.drawFoes = function (g, foes, gm, GY, o) {
    foes.slice().sort(function (a, b) { return a.dy - b.dy; }).forEach(function (fo) {
      if (fo.hide !== undefined && gm >= fo.hide) return;
      var fy = GY + fo.dy, x = fo.x, anf = 'idle', tkf = Math.floor(gm / 100 + fo.i * 3) % 8, wh = 0;
      fo.hits.forEach(function (ht) { var a = gm - ht; if (a >= 0 && a < 220) { anf = 'hit'; tkf = Math.min(3, Math.floor(a / 55)); x += R(4 * (1 - a / 220)); if (a < 66) wh = 1; } });
      var la = gm - fo.launch; if (la >= 0) { if (la > 1700) return; anf = la < 160 ? 'hurt_air' : 'tumble'; tkf = la < 160 ? 1 : Math.floor(la / 60); x += fo.vx * la * 1.6; fy += fo.vy * la + 0.00016 * la * la; if (la < 66) wh = 1; }
      if (o.inv) { K.drawFig(g, fo.h, x, fy, { anim: anf, tick: tkf, flip: true, fill: E.INK }); return; }
      if (o.fill) { K.drawFig(g, fo.h, x, fy, { anim: anf, tick: tkf, flip: true, fill: o.fill, rim: o.rim, rimDir: [[0, -1]] }); return; }
      K.drawFig(g, fo.h, x, fy, { anim: anf, tick: tkf, flip: true, rim: o.rim, rimDir: [[0, -1]], white: wh });
    });
  };

  /* ---------------- an impact burst in a colour set C = { hi, mid, lo } (starburst, ring, sparks, deck ripple) */
  E.blast = function (g, x, y, B, a, GY, C, seed) {
    if (a < 0 || a > 520) return; var k;
    if (a < 200) { var u = a / 200, sp = (1 - u) * 15 * B + 3, wd = (1 - u) * 3 * B + 1;
      for (k = 0; k < 8; k++) { var an = k * Math.PI / 4 + seed * 0.7, L2 = sp * (k & 1 ? 0.6 : 1), cx = Math.cos(an), cy = Math.sin(an); K.poly(g, [[x + cx * L2, y + cy * L2], [x - cy * wd, y + cx * wd], [x + cy * wd, y - cx * wd]], u < 0.4 ? C.hi : C.mid); }
      K.disc(g, x, y, (a < 70 ? 6 : 4 * (1 - u) + 1) * B, a < 70 ? '#FFFFFF' : C.mid); }
    if (a > 30 && a < 330) { var u2 = (a - 30) / 300; K.ring(g, x, y, (7 + u2 * 16) * B, 2, u2 < 0.5 ? C.mid : C.lo); }
    if (a < 280) K.ring(g, x, GY + 2, (7 + a * 0.07) * B, 2, a < 120 ? C.mid : C.lo, 0.25);
    for (var s2 = 0; s2 < 9 * B; s2++) { var an2 = K.hash(s2, 3, seed) * Math.PI * 2, sp2 = (0.05 + K.hash(s2, 4, seed) * 0.11) * B, sx = x + Math.cos(an2) * sp2 * a, sy = y + Math.sin(an2) * sp2 * a * 0.8 + 0.0002 * a * a; if (a > 400 && (s2 & 1)) continue; g.fillStyle = s2 % 3 ? C.mid : C.hi; g.fillRect(R(sx), R(sy), 2, 2); }
  };
  /* the inverted mega frame's black starburst */
  E.inkBurst = function (g, cx, cy, big, n) { n = n || 12; for (var k = 0; k < n; k++) { var a = k / n * Math.PI * 2 + 0.2, L = (k & 1 ? 0.55 : 1) * big, c = Math.cos(a), s = Math.sin(a); K.poly(g, [[cx + c * L, cy + s * L], [cx - s * big * 0.12, cy + c * big * 0.12], [cx + s * big * 0.12, cy - c * big * 0.12]], E.INK); } K.disc(g, cx, cy, big * 0.27, E.INK); };

  /* ---------------- numbers
     o: { hits: [{ t, x, y, num, k }], count: [x, y] (the xN counter), merge: [g0, g1] (game ms), slam (game ms), slamReal (real ms), total, at: [x, y], big, label, c1, c2, sz } */
  E.numbers = function (g, t, gm, W, H, V, sh, o) {
    var list = o.hits, m = K.seg(gm, o.merge[0], o.merge[1]), SZ = o.sz || 14, tx = o.at[0], ty = o.at[1];
    list.forEach(function (h, i) { var a = gm - h.t; if (a < 0 || m >= 1) return;
      var newer = list.some(function (q) { return q.k === h.k && q.t > h.t && q.t <= gm; }); if (newer) return;      // one number per spot: the newest
      var x = h.x, y = h.y - 12 - (h.k & 1) * 15 - R(K.eo(K.seg(a, 0, 180)) * 7);
      if (m > 0) { var mu = K.ei(m); x = K.lerp(x, tx, mu); y = K.lerp(y, ty, mu); }
      K.text(g, K.fmt(h.num), K.clamp(x, 20, W - 20) + sh[0], y + sh[1], SZ + (a < 66 ? 6 : 0), '#FFFFFF', o.c1, { ow: 1 }); });
    var nh = list.filter(function (q) { return q.t <= gm; }).length;
    if (nh > 0 && gm < o.merge[0]) { var ha = gm - list[nh - 1].t, big = nh >= list.length; K.text(g, 'x' + nh, o.count[0] + sh[0], o.count[1] + sh[1], (ha < 66 ? 40 : 30) + (big ? 4 : 0), E.GOLD, E.GOLDD, { ow: 2 });
      K.text(g, 'HITS', o.count[0] + sh[0], o.count[1] + 17 + sh[1], 12, '#FFFFFF', o.c1, { ow: 1 }); }
    if (gm >= (o.from || o.merge[0] + (o.merge[1] - o.merge[0]) * 0.7)) { var pre = gm < o.slam, cu = K.seg(gm, o.merge[0], o.slam), v = pre ? o.total * K.eo(cu) * 0.93 : o.total, a2 = t - o.slamReal, B = o.big || (V ? 46 : 56);
      var sz = pre ? R(B * 0.6) : a2 < 70 ? R(B * 1.3) : a2 < 140 ? R(B * 1.12) : B, cy = ty + sh[1], str = K.fmt(v);
      K.text(g, str, tx + sh[0], cy, sz, pre ? '#FFFFFF' : E.GOLD, pre ? o.c1 : E.GOLDD, { ow: 2, drop: 1 });
      var sa = a2 - 520; if (!pre && sa > 0 && sa < 300) { var c = K.ptext(str, B, E.GOLD, E.GOLDD, { ow: 2, drop: 1 }), sx2 = R(tx - c.width / 2) + R(sa / 300 * (c.width + 20)) - 10; g.save(); g.beginPath(); g.rect(sx2, 0, 6, H); g.clip(); K.text(g, str, tx + sh[0], cy, B, '#FFF6C0', '#FFD8A0', { ow: 2, drop: 1 }); g.restore(); }
      if (!pre && o.label) K.text(g, o.label, tx + sh[0], cy + (V ? 33 : 37), V ? 18 : 20, '#FFFFFF', o.c1, { ow: 1 }); }
  };

  /* ---------------- the name band: slides in, holds, slides out. o: { a0, a1, l1, l2 (9:16 second line), one (16:9 single line), c1, c2 (stripe), bg, cy } */
  E.band = function (g, t, W, H, V, o) {
    var a0 = o.a0, a1 = o.a1; if (t < a0 || t > a1 + 100) return;
    var inU = K.eo(K.seg(t, a0, a0 + 90)), outU = K.ei(K.seg(t, a1, a1 + 100)), cy = o.cy || (V ? 284 : 30), bh = V ? 50 : 40, off = R((1 - inU) * -W + outU * W);
    g.save(); g.translate(off, 0);
    g.fillStyle = o.bg || '#0B1026'; g.fillRect(-4, cy - bh / 2, W + 8, bh); g.fillStyle = o.c1; g.fillRect(-4, cy - bh / 2, W + 8, 2); g.fillRect(-4, cy + bh / 2 - 2, W + 8, 2);
    g.fillStyle = o.c2; for (var k = 0; k < 6; k++) g.fillRect(R(((k * 61 + t * 0.4) % (W + 40)) - 20), cy - bh / 2 + 6 + k * 5, 18 + k * 3, 1);
    if (V && o.l2) { K.text(g, o.l1, W / 2, cy - 7, o.s1 || 26, '#FFFFFF', o.c1); K.text(g, o.l2, W / 2, cy + 13, 20, '#FFFFFF', o.c1, { ow: 1 }); }
    else K.text(g, V ? o.l1 : o.one, W / 2, cy - 1, V ? (o.s1 || 30) : 26, '#FFFFFF', o.c1);
    g.restore();
    if (inU >= 1 && outU <= 0) K.text(g, o.tag || 'MYTHICAL SKILL', W / 2, V ? cy - bh / 2 - 8 : cy + bh / 2 + 8, 12, E.MYTH, '#B01C44', { ow: 1 });
  };
  /* the captain's cutlass tip in a pose (topmost opaque pixel) */
  E.tip = function (h, anim, tick) { var f = K.fig(h, anim, tick, false), d = f.cv.getContext('2d').getImageData(0, 0, 200, 160).data; for (var y = 0; y < 160; y++) for (var x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 0) return [x - f.ox, y - f.oy + 1]; return [0, -50]; };
})();
