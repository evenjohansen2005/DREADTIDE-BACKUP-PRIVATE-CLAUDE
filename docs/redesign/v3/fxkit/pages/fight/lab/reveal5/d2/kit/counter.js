/* REVEALKIT COUNTER (D2): the LUCK counter as a CHARACTER (the Snipe-style "LUCK xN" he loves, luck-size-v1).
   It POPS on every luck change: squash, LEAP (24-64 px by size), shake in the air while the digits ROLL like reels left to right, clover sparks, land with a bounce.
   It LEVELS UP by magnitude (x1-9 calm, x10+ swaying clovers, x100+ gold rim and dripping sparks, x1,000+ heartbeat, x10,000+ shimmering and twitching on its own).
   It shrinks to the top-left during the seals and sends the LUCK STREAM into the chest at every strain; cheers on a climb; catches FIRE at MYTHICAL;
   STRAINS, rolls BACKWARDS, CRACKS and SHATTERS just before the black (it causes the black); returns TRANSFORMED (teal, cracked) after CALAMITY; drains at the end.
   Beats (k = 'cnt'): enter | pop {v, cause} (t = the impact; the cause flies up during the 260 ms before) | small (go to the corner) | big | stream {tx, ty} over d |
                      cheer | fire | strain over d | shatter | gone | ret (transformed return) | drain over d
   RK.COUNTER = { draw(g, S, t, o) -> { x, y, F } } (o.target = the chest lock in screen px, o.tq = the escalation clock) */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R, W = RK.WORDS;
  var BIG = { x: 640, y: 118 }, SMALL = { x: 186, y: 74 };
  function level(v) { return v >= 10000 ? 4 : v >= 1000 ? 3 : v >= 100 ? 2 : v >= 10 ? 1 : 0; }
  var SIZES = [84, 96, 112, 132, 150];
  var CLOVER = null;
  function clover(col, dark) { return U.bake(9, 9, function (g) { var P = [[3, 0], [4, 0], [5, 0], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [0, 3], [1, 2], [1, 3], [1, 4], [2, 3], [0, 5], [8, 3], [7, 2], [7, 3], [7, 4], [6, 3], [8, 5], [2, 7], [3, 6], [3, 7], [4, 7], [5, 6], [5, 7], [6, 7], [3, 8], [4, 8], [5, 8], [4, 2], [4, 3], [4, 4], [3, 4], [5, 4], [2, 5], [6, 5], [1, 5], [7, 5], [4, 5], [4, 6]];
    g.fillStyle = dark; P.forEach(function (p) { g.fillRect(p[0], p[1], 1, 1); }); g.fillStyle = col; [[3, 1], [4, 1], [5, 1], [2, 3], [1, 3], [6, 3], [7, 3], [3, 7], [4, 7], [5, 7], [4, 3], [3, 4], [5, 4], [4, 5], [2, 5], [6, 5]].forEach(function (p) { g.fillRect(p[0], p[1], 1, 1); }); g.fillStyle = '#E2FFB0'; g.fillRect(3, 1, 1, 1); g.fillRect(1, 3, 1, 1); }); }
  function valueAt(S, t) { var v = 1, from = 1, roll = null; S.of('cnt').forEach(function (b) { if (b.a === 'pop' && b.t <= t) { from = v; v = b.p.v; roll = b; } if (b.a === 'drain' && b.t <= t) { from = v; v = 1; roll = b; } }); return { v: v, from: from, b: roll }; }
  /* where and how big: blends between BIG and SMALL by the latest small/big beat */
  function place(S, t) { var pos = 1, list = S.of('cnt').filter(function (b) { return (b.a === 'small' || b.a === 'big' || b.a === 'enter' || b.a === 'ret') && b.t <= t; }); list.forEach(function (b) { var from = pos, to = b.a === 'small' ? 0 : 1; pos = U.lerp(from, to, U.eio((t - b.t) / 400)); }); return pos; }
  function draw(g, S, t, o) {
    o = o || {}; var en = S.last('cnt', t, 'enter'); if (!en) return null;
    var gone = S.last('cnt', t, 'gone'), ret = S.last('cnt', t, 'ret'); if (gone && (!ret || ret.t < gone.t)) return null;
    var VA = valueAt(S, t), v = VA.v, lv = level(v), tq = o.tq === undefined ? t : o.tq;
    var bigU = place(S, t), F = Math.round(U.lerp(SIZES[lv] * 0.5, SIZES[lv], bigU) / 16) * 16, x = U.lerp(SMALL.x, BIG.x, bigU), y = U.lerp(SMALL.y, BIG.y, bigU);
    var ea = t - en.t; if (ea < 420) { y = U.lerp(-80, y, U.bounce(ea / 420)); }
    var transformed = ret && ret.t <= t;
    var st = transformed ? W.ST.teal : lv >= 2 ? { fill: W.ST.luck.fill, o: 2, line: '#0B2414', sh: 1, line2: '#FFD23C' } : W.ST.luck;
    var sx = 1, sy = 1, dy = 0, dx = 0;
    /* the latest pop drives the squash, leap, shake and land */
    var pop = S.last('cnt', t, 'pop'), cheer = S.last('cnt', t, 'cheer'), pa = pop ? t - pop.t : 1e9;
    if (pa >= 0 && pa < 700) { var L = U.clamp(24 + 10 * Math.log10(Math.max(1, pop.p.v / Math.max(1, VA.from))) * 3, 24, 64) * (bigU > 0.5 ? 1 : 0.6);
      if (pa < 66) { sy = 0.85; sx = 1.08; dy = 4; } else if (pa < 186) { var u = (pa - 66) / 120; dy = -L * U.eo(u); sy = 1.15 - 0.1 * u; sx = 0.92; }
      else if (pa < 430) { dy = -L; var q = Math.floor(pa / 33); dx = (q % 2 ? 1 : -1) * 3 * (1 + lv * 0.4); dy += (U.hash(q, 3) - 0.5) * 4; }
      else { var u2 = (pa - 430) / 270; dy = -L * (1 - U.bounce(u2)); if (u2 > 0.55 && u2 < 0.75) { sy = 0.9; sx = 1.06; } } }
    var ca = cheer ? t - cheer.t : 1e9; if (ca >= 0 && ca < 420 && pa > 700) { dy -= Math.sin(ca / 420 * Math.PI) * 16 * (bigU > 0.5 ? 1 : 0.7); }
    /* level 3+: a heartbeat; level 4: it twitches on its own */
    var hb = lv >= 3 ? Math.max(0, Math.sin(tq / 1000 * Math.PI * 2 * 1.2)) : 0; if (lv >= 3 && pa > 700) { sx *= 1 + hb * 0.03; sy *= 1 + hb * 0.03; }
    if (lv >= 4 && pa > 700 && Math.floor(tq / 1700) % 3 === 1 && (tq % 1700) < 200) dx += (Math.floor(tq / 33) % 2 ? 2 : -2);
    /* strain (before the shatter): it shakes harder and harder; the reels spin BACKWARDS */
    var strain = S.active('cnt', t).filter(function (b) { return b.a === 'strain'; })[0], back = 0;
    if (strain) { var su = (t - strain.t) / strain.d, q2 = Math.floor(t / 33); dx += (U.hash(q2, 7) - 0.5) * 2 * (2 + su * 10); dy += (U.hash(q2, 9) - 0.5) * 2 * (2 + su * 8); back = su; sx *= 1 + su * 0.12; sy *= 1 + su * 0.12; }
    var shat = S.last('cnt', t, 'shatter');
    var X = R(x + dx), Y = R(y + dy);
    var label = transformed ? 'LUCK' : 'LUCK', str = 'x' + W.fmt(v), FF = F * sy;
    /* the label with two clovers */
    if (!CLOVER) CLOVER = { g: clover('#72E05E', '#0B2414'), t: clover('#19D3C5', '#0B1026') };
    var cl = transformed ? CLOVER.t : CLOVER.g, lab = R(F * 0.36), ly = Y - R(FF * 0.62), sway = lv >= 1 ? Math.sin(tq / 300) * 2 : 0, ck = Math.max(2, R(F / 36) * 2);
    if (!(shat && shat.t <= t)) {
      var lw = W.text(g, label, lab, transformed ? W.ST.teal : W.ST.luck, X, ly, { k: 2 });
      var spin = lv >= 3 ? Math.floor(tq / 120) % 4 : 0;
      [[lw.x0 - 14 - 9 * ck, -1], [lw.x1 + 14, 1]].forEach(function (c, i) { g.save(); g.translate(R(c[0] + 4.5 * ck), R(ly + sway * c[1])); if (spin) g.rotate(spin * Math.PI / 2 * c[1]); g.drawImage(cl, R(-4.5 * ck), R(-4.5 * ck), 9 * ck, 9 * ck); g.restore(); });
    }
    /* the number: digits roll like reels, left to right, while the pop is in the air */
    /* HONEST digits (army round 1, a10): the number only ever shows real values: it COUNTS UP from the old luck to the new one during the pop (never random reels, never above the real luck, never backwards) */
    var rb = VA.b, ra = rb ? t - rb.t : 1e9, rollD = 420; if (rb && ra >= 0 && ra < rollD && rb.a === 'pop') str = 'x' + W.fmt(W.roll(VA.from, v, ra / rollD));
    var chars = str.split(''), widths = [], xs = [], acc = 0, k = F >= 100 ? 4 : 2;
    var full = W.width(str, F, st, k) * sx; for (var i = 0; i < chars.length; i++) { var wi = W.width(chars[i], F, st, k) * sx; xs.push(acc); widths.push(wi); acc += wi; }
    var x0 = X - full / 2;
    if (shat && shat.t <= t) { /* SHATTER: shards of the number fly out, tumble and fall */
      var sa = t - shat.t; if (sa > 900) return null;
      for (i = 0; i < chars.length; i++) { for (var s = 0; s < 3; s++) { var an = U.hash(i, s) * Math.PI * 2, sp = 300 + U.hash(s, i) * 500, px = x0 + xs[i] + widths[i] / 2 + Math.cos(an) * sp * sa / 1000, py = Y + Math.sin(an) * sp * sa / 1000 + 900 * (sa / 1000) * (sa / 1000);
        g.save(); g.translate(R(px), R(py)); g.rotate(U.hash(i, s + 9) * 6 * sa / 300); U.rect(g, -10, -6, 20, 12, '#0B2414'); U.rect(g, -8, -4, 16, 8, s ? '#72E05E' : '#E2FFB0'); g.restore(); } }
      return { x: X, y: Y, F: F };
    }
    for (i = 0; i < chars.length; i++) {
      var ch = chars[i], ddy = 0, landT = rollD + i * 40;
      if (rb && rb.a === 'pop' && ra >= landT && ra < landT + 120) ddy = -Math.sin((ra - landT) / 120 * Math.PI) * 6;
      W.text(g, ch, F, st, x0 + xs[i] + widths[i] / 2, Y + ddy, { k: k, sx: sx, sy: sy, align: 'c' });
    }
    /* cracks while straining (the number is about to break) */
    if (strain) { var su2 = (t - strain.t) / strain.d; if (su2 > 0.35) { var n = Math.floor((su2 - 0.35) / 0.65 * 6) + 1; for (var c = 0; c < n; c++) { var cx = x0 + U.hash(c, 1) * full, cy = Y - F * 0.3, pts = [[cx, cy]]; for (var j = 1; j < 5; j++) pts.push([cx + (U.hash(c, j) - 0.5) * 40, cy + j * F * 0.16]); U.ppath(g, pts, 4, '#0B2414', 2); U.ppath(g, pts.map(function (p) { return [p[0] + 2, p[1]]; }), 2, '#FFFFFF', 2); } } }
    if (transformed) { for (var c2 = 0; c2 < 3; c2++) { var cx2 = x0 + (0.2 + c2 * 0.3) * full, pts2 = [[cx2, Y - F * 0.32]]; for (var j2 = 1; j2 < 4; j2++) pts2.push([cx2 + (U.hash(c2, j2) - 0.5) * 30, Y - F * 0.32 + j2 * F * 0.2]); U.ppath(g, pts2, 4, '#0B1026', 2); } }
    /* sparks: a ring of clover sparks at the leap; level 2+ drips sparks; fire at MYTHICAL */
    if (pa >= 66 && pa < 600) { var sa2 = pa - 66, nS = 10 + lv * 4; for (var p = 0; p < nS; p++) { var a2 = p / nS * Math.PI * 2 + U.hash(p, pop.t) * 0.4, sp2 = 260 + U.hash(pop.t, p) * 260, d2 = sp2 * sa2 / 1000; U.prect(g, X + Math.cos(a2) * d2 * 1.4, Y + Math.sin(a2) * d2 * 0.7 + 300 * (sa2 / 1000) * (sa2 / 1000), 6, 6, p % 3 ? (transformed ? '#19D3C5' : '#72E05E') : '#E2FFB0'); } }
    if (lv >= 2 && bigU > 0.3) for (var dq = 0; dq < 4; dq++) { var ph = ((tq / 900) + dq / 4) % 1, ddx = x0 + U.hash(dq, Math.floor(tq / 900 + dq / 4)) * full; U.prect(g, ddx, Y + F * 0.3 + ph * 60, 4, 4, U.rgba('#FFD23C', 1 - ph)); }
    var fire = S.last('cnt', t, 'fire');
    if (fire && fire.t <= t && !transformed) { var fa = t - fire.t; for (var f = 0; f < 22; f++) { var per = 520 + U.hash(f, 3) * 300, ph2 = ((tq + U.hash(f, 1) * per) % per) / per, fx = x0 + U.hash(f, 2) * full, fy = Y - F * 0.3 - ph2 * (50 + U.hash(f, 4) * 50) * Math.min(1, fa / 300), sz = U.snap((1 - ph2) * 14 + 2, 2);
      U.rect(g, U.snap(fx + Math.sin(ph2 * 9 + f) * 6, 2), U.snap(fy, 2), sz, sz, ph2 < 0.3 ? '#E2FFB0' : ph2 < 0.6 ? '#72E05E' : '#2E8C46'); } }
    /* the transformed counter spills digits into the sea */
    if (transformed) { var ra2 = t - ret.t; for (var dd = 0; dd < 8; dd++) { var per2 = 1400, ph3 = ((ra2 + dd * 175) % per2) / per2; if (ra2 < dd * 175) continue; var ddx2 = x0 + U.hash(dd, 5) * full; W.text(g, String(Math.floor(U.hash(dd, 8) * 10)), 40, W.ST.teal, ddx2, Y + F * 0.4 + ph3 * ph3 * 420, { k: 2, a: 1 - ph3 }); } }
    /* the cause label flies from the chest up into the counter during the 260 ms before a pop */
    var nx = S.next('cnt', t, 'pop'); if (nx && nx.p.cause && nx.t - t <= 260 && o.target) { var u3 = 1 - (nx.t - t) / 260, cx3 = U.lerp(o.target.x, X, U.eio(u3)), cy3 = U.lerp(o.target.y, Y + F * 0.2, U.eio(u3)) - Math.sin(u3 * Math.PI) * 80; W.text(g, nx.p.cause, 32, W.ST.luck, cx3, cy3, { k: 2 }); }
    if (pop && pa >= 0 && pa < 650 && pop.p.cause) W.text(g, pop.p.cause, 28, W.ST.luck, X, Y + F * 0.62 + 10, { k: 2, a: 1 - Math.max(0, pa - 450) / 200 });
    return { x: X, y: Y, F: F, x0: x0, w: full, lv: lv, transformed: transformed };
  }
  /* the LUCK STREAM: clover sparks flowing on a curve from the counter into the chest's lock (thickness = the luck level) */
  function stream(g, S, t, from, to, tq) {
    var b = S.active('cnt', t).filter(function (q) { return q.a === 'stream'; })[0]; if (!b || !from || !to) return;
    var u = (t - b.t) / b.d, a = Math.min(1, (t - b.t) / 150) * Math.min(1, (b.t + b.d - t) / 150), v = valueAt(S, t).v, lv = level(v), n = 8 + lv * 7, w = 4 + lv * 2;
    var mx = (from.x + to.x) / 2 + 120, my = Math.min(from.y, to.y) - 40 + 160;
    for (var i = 0; i < n; i++) { var ph = ((tq / (700 - lv * 60)) + i / n) % 1, s = ph, x = (1 - s) * (1 - s) * from.x + 2 * (1 - s) * s * mx + s * s * to.x, y = (1 - s) * (1 - s) * from.y + 2 * (1 - s) * s * my + s * s * to.y;
      var wob = Math.sin(i * 2.3 + tq / 120) * (6 + lv * 3); g.save(); g.globalAlpha = a; U.prect(g, x + wob, y - wob * 0.5, w, w, i % 3 ? '#72E05E' : '#E2FFB0'); if (lv >= 2) U.prect(g, x - wob, y + wob * 0.4, w - 2, w - 2, '#B4F57A'); g.restore(); }
  }
  RK.COUNTER = { draw: draw, stream: stream, level: level, valueAt: valueAt, BIG: BIG, SMALL: SMALL };
})();
