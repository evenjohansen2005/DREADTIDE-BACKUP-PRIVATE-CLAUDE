/* REVEALKIT / HERO: the captain, the weapon, THE TEMPER (his pick: grade v5, the blade fills F -> S) and the grade seal.
   D1 THE BLUEPRINT, brief 140. Built on the dojo captain sprites (DJ) and the 36 pixel weapons (M4, rasterised per angle, never rotated),
   with helpers copied from fight/lab/chest/finale2.js and fight/lab/grade/grade.js (read-only originals).
   RK.HERO = { init(), WEAPONS, GL, cap(g, anim, tick, fx, fy, k), hold(g, wid, anim, tick, fx, fy, o), weapon(g, wid, ang, cx, cy, sc, o),
               len(wid), plen(anim), seal(g, gi, x, y, t, tStamp, k), sealArt(gi, rayU), MAT, power(rar, gi), pct(gi) }
   The grade's language (DECISIONS 2026-12-16 14:55): a cream letter on a stamped SEAL whose MATERIAL, FRAME and SIZE carry the rank
   (F/E driftwood, D/C iron, B steel + rivets, A silver double ring, S white-hot silver + 8 hard rays). Never a rarity hue. */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = Math.round, D2R = Math.PI / 180, PI2 = Math.PI * 2;
  var H = RK.HERO = {}, E = null, M4 = null;
  H.WEAPONS = [{ id: 'rustcut', n: 'RUSTED CUTLASS', base: 140 }, { id: 'cleaver', n: 'GALLEY CLEAVER', base: 240 }, { id: 'tideglass', n: 'TIDE-GLASS SABRE', base: 420 },
    { id: 'fanfold', n: 'FANFOLD CUTLASS', base: 700 }, { id: 'lighthouse', n: 'LIGHTHOUSE LANCE', base: 1100 }, { id: 'starforge', n: 'STARFORGE BLADE', base: 2900 }, { id: 'worldanchor', n: 'THE WORLD ANCHOR', base: 9860 }];
  H.GL = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
  H.GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7];
  H.GODDS = [15, 20, 22, 20, 13, 7.5, 2.5];                   // tools/chain-sim.py GRADE share, %
  H.RODDS = [39.0973, 28.7008, 19.9149, 8.8649, 2.8160, 0.5933, 0.0127];   // tools/chain-sim.py 36: RARITY over all chests, %
  H.YOURS = 120;                                              // the power of the weapon he holds now (knob: a starter cutlass)
  H.power = function (rar, gi) { return R(H.WEAPONS[rar].base * H.GMUL[gi] / 10) * 10; };
  H.pct = function (gi) { return R((H.GMUL[gi] / H.GMUL[0] - 1) * 100); };
  H.oneIn = function (rar, gi) { return Math.max(2, R(1 / (H.RODDS[rar] / 100 * H.GODDS[gi] / 100))); };
  H.MAT = [{ b: '#7A5A3C', l: '#9E7C58', d: '#4E3826' }, { b: '#94704A', l: '#BC9870', d: '#5E442C' }, { b: '#5C6068', l: '#80848E', d: '#3A3D44' }, { b: '#686C76', l: '#90949E', d: '#40434C' },
    { b: '#8C98A8', l: '#C4CED8', d: '#5A6474' }, { b: '#C4CCD4', l: '#F0F4F8', d: '#8890A0' }, { b: '#F4EEE2', l: '#FFFFFF', d: '#C0B8B0' }];
  var INK = '#140C1C', CREAM = '#F4ECD8', FIELD = '#241A30', HOT = '#FFF4D8', SEAL_R = [11, 11, 12, 13, 14, 15, 17];
  H.init = function () { E = window.DJ; M4 = window.M4; H.ok = !!(E && M4 && window.M4ART && E.hero); return H.ok; };
  var COPIES = {};
  function wdef(id) { return window.M4ART && M4ART[id]; }
  H.len = function (id) { var d = wdef(id); return d ? (d.lenAt ? d.lenAt(0) : d.len) : 20; };
  function copyAt(id, k, tag) { var key = id + tag + R(k * 100); if (COPIES[key]) return COPIES[key]; var d = wdef(id), c = {}; for (var q in d) c[q] = d[q]; c.id = d.id + '_' + tag + R(k * 100); c.k = k; return (COPIES[key] = c); }
  function kOf(d) { return d.k || M4.SCALE; }
  function heldDef(id) { return copyAt(id, Math.min(M4.SCALE, 1.25 * 58 / H.len(id)), 'd1h'); }
  H.q64 = function (a) { return R(a / 5.625) * 5.625; };
  H.plen = function (anim) { return Math.max(1, window.PEOPLE.len(E.hero, anim)); };
  H.cap = function (g, anim, tick, fx, fy, k, sil) { k = k || 4; var s = E.spr(E.hero, anim, tick, false, '#010101', '', 1); if (sil) s = U.sil(s, sil); g.save(); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 200, 150, R(fx - 100 * k), R(fy - 130 * k), 200 * k, 150 * k); g.restore(); };
  H.grip = function (anim, tick) { return M4.grip(anim, tick, false) || M4.grip('idle', 0, false) || { dx: 8, dy: -30, ang: 40 }; };
  /* a weapon with its grip at (gx, gy); sc screen px per art px; o = { sil: col (flat silhouette), aura: [cols], alpha, k: def scale } */
  H.weaponGrip = function (g, def, ang, gx, gy, sc, o) {
    o = o || {}; var r = o.sil ? M4.silW(def, ang, 0, 0, false, o.sil) : M4.raster(def, ang, 0, 0, false); g.save(); g.imageSmoothingEnabled = false; var A0 = o.alpha === undefined ? 1 : o.alpha;
    if (o.aura) o.aura.forEach(function (col, i) { var sl = M4.silW(def, ang, 0, 0, false, col), off = (o.aura.length - i) * sc; g.globalAlpha = A0 * (i === o.aura.length - 1 ? 1 : 0.55);
      [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { g.drawImage(sl.c, R(gx - sl.ox * sc + v[0] * off), R(gy - sl.oy * sc + v[1] * off), sl.c.width * sc, sl.c.height * sc); }); });
    g.globalAlpha = A0; g.drawImage(r.c, R(gx - r.ox * sc), R(gy - r.oy * sc), r.c.width * sc, r.c.height * sc); g.restore();
    return { gx: gx, gy: gy, L: H.len(def.id.split('_')[0]) * kOf(def) * sc, ang: ang };
  };
  /* the weapon centred on (cx, cy), about `artLen` art px long (k chosen to fit), angle in degrees (0 = up) */
  H.weapon = function (g, id, ang, cx, cy, sc, o) {
    o = o || {}; var k = U.clamp((o.artLen || 60) / H.len(id), 0.8, 8), def = o.held ? heldDef(id) : copyAt(id, R(k * 4) / 4, 'd1w'), L = H.len(id) * kOf(def), a = H.q64(ang) * D2R;
    return H.weaponGrip(g, def, H.q64(ang), cx - 0.5 * L * Math.sin(a) * sc, cy + 0.5 * L * Math.cos(a) * sc, sc, o);
  };
  H.hold = function (g, id, anim, tick, fx, fy, o) {
    o = o || {}; var K = o.k || 4, gr = H.grip(anim, tick), hx = fx + gr.dx * K, hy = fy + gr.dy * K, d = heldDef(id), ang = H.q64(o.ang === undefined ? gr.ang : o.ang), back = gr.dx < -1 || !!o.behind;
    if (back) H.weaponGrip(g, d, ang, hx, hy, K, o); H.cap(g, anim, tick, fx, fy, K, o.capSil); var w = back ? { gx: hx, gy: hy, L: H.len(id) * kOf(d) * K, ang: ang } : H.weaponGrip(g, d, ang, hx, hy, K, o);
    w.tx = hx + w.L * Math.sin(ang * D2R); w.ty = hy - w.L * Math.cos(ang * D2R); return w;
  };
  /* ------------------------------------------------ THE SEAL: per pixel at art res (from grade.js) */
  var SEALS = {};
  H.sealArt = function (gi, rayU) {
    var rq = gi === 6 ? R(U.clamp(rayU, 0, 1) * 8) : 0, key = gi + '|' + rq; if (SEALS[key]) return SEALS[key];
    var Rr = SEAL_R[gi], m = H.MAT[gi], ray = rq * 1.25, N = (Rr + 12) * 2, c = U.canvas(N, N), g = c.g, cx = N / 2, cy = N / 2;
    var px = function (x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    var inside = function (x, y) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx), rr = Rr;
      if (gi <= 1) rr += (U.hash(R((an + 4) * 7), gi + 3) < 0.35 ? -1 : 0);
      if (gi === 6 && ray > 0) { var sec = ((an / PI2 * 8) % 1 + 1) % 1, w = 1 - Math.abs(sec - 0.5) * 2; if (d <= rr + ray * Math.pow(w, 3) && w > 0.55) return 2; }
      return d <= rr ? 1 : 0; };
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var k = inside(x, y); if (!k) { if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) px(x, y, INK); continue; }
      if (k === 2) { var an2 = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), sec2 = ((an2 / PI2 * 8) % 1 + 1) % 1; px(x, y, sec2 < 0.5 ? HOT : '#E8CC98'); continue; }
      var dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy), lt = (-dx - dy) / (d || 1), col, fw = gi >= 5 ? 5 : 4;
      if (d > Rr - fw) { col = lt > 0.45 ? m.l : lt < -0.45 ? m.d : m.b; if (gi >= 5 && d > Rr - 3 && d <= Rr - 2) col = '#3A3448'; if (gi <= 1 && (y % 3 === 0) && U.hash(x, y + gi) < 0.7) col = m.d; if ((gi === 2 || gi === 3) && U.hash(x * 3, y * 5) < 0.07) col = '#8A4A2A'; }
      else col = d > Rr - fw - 1 ? INK : (dy < -d * 0.2 && d > Rr - fw - 3 ? '#1A1224' : FIELD);
      px(x, y, col);
    }
    var bolts = gi === 3 ? 4 : gi === 4 ? 8 : 0;
    for (var b = 0; b < bolts; b++) { var an = (b / bolts) * PI2 + (bolts === 4 ? Math.PI / 4 : 0), bx = R(cx + Math.cos(an) * (Rr - 2) - 0.5), by = R(cy + Math.sin(an) * (Rr - 2) - 0.5); px(bx, by, '#EEF2F6'); px(bx + 1, by + 1, m.d); px(bx + 1, by, m.l); px(bx, by + 1, m.d); }
    return (SEALS[key] = { c: c, N: N });
  };
  var LET = [60, 60, 68, 72, 80, 88, 108];
  var GST = { fill: [[0, '#FFFFFF'], [0.4, CREAM]], o: 4, line: INK, sh: 3 };
  /* the seal stamps: it falls 180 ms, lands at tS; ring + sparks in its material; S opens its rays */
  H.seal = function (g, gi, x, y, t, tS, k) {
    k = k || 4; var a = t - tS; if (a < -180) return;
    var yy = a < 0 ? U.lerp(y - 150, y, U.ei((a + 180) / 180)) : y;
    if (a >= 0) { if (a < 460) U.ring(g, x, y + (SEAL_R[gi] - 2) * k, U.eo(a / 460) * (gi >= 5 ? 170 : 110) + 30, 4, 0.3, gi === 6 ? HOT : H.MAT[gi].l, 0.85 * (1 - a / 460));
      RK.FX.drawOne(g, 'burst', { x: x, y: y, n: gi >= 5 ? 22 : 10 + gi, cols: [H.MAT[gi].l, H.MAT[gi].b, CREAM], sp: gi >= 5 ? 0.9 : 0.6, life: 650, seed: 40 + gi, s: 6 }, a); }
    var art = H.sealArt(gi, gi === 6 ? U.eo((a - 40) / 320) : 0), S = art.N * k;
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(art.c, R(x - S / 2), R(yy - S / 2), S, S); U.text(g, H.GL[gi], LET[gi] * k / 4, GST, x, yy + 2, 'c'); g.restore();
  };
  /* ------------------------------------------------ THE TEMPER (v5): the blade fills from the guard toward the tip, a white-hot front
     sheds sparks; letters F..S tick as it passes; it slows near the top (the hope moment, his 155); it stops at the grade.
     plan = { gi, t0, steps[], tStop, tStamp }   built by H.temperPlan(gi, grand) */
  H.temperPlan = function (gi, grand, t0, tier) {
    var k = grand ? 1.3 : tier >= 4 ? 1 : tier >= 2 ? 0.85 : 0.7, s = [t0], i;   // F..C ~250 ms each, B 400, A 700, the approach to S 1000 (loop 3, question 48)
    var STEP = [250, 250, 250, 260, 400, 700].map(function (v) { return v * k; });
    for (i = 0; i < 6; i++) s.push(s[i] + STEP[i]);
    var tReach = s[gi], tStop = tReach + (gi < 6 ? 620 * Math.max(0.75, k) : 260), tStamp = tStop + 120;
    return { gi: gi, t0: t0, s: s, STEP: STEP, tReach: tReach, tStop: tStop, tStamp: tStamp, grand: grand, end: tStamp + (gi >= 5 || grand ? 1600 : tier >= 2 ? 1150 : 950) };
  };
  H.temperAt = function (P, t) {   /* where the front is, in letters (0 = F .. 6 = S) */
    if (t < P.t0) return -0.25;
    for (var i = 0; i < P.gi; i++) if (t < P.s[i + 1]) { var w = (t - P.s[i]) / P.STEP[i]; return i + (1 - Math.pow(1 - w, 2.2)); }
    var a = t - P.tReach;
    if (P.gi < 6) { var hold = P.tStop - P.tReach; if (a < hold * 0.58) return P.gi + 0.42 * U.eo(a / (hold * 0.58)); if (a < hold) return P.gi + 0.42 * (1 - U.sm((a - hold * 0.58) / (hold * 0.42))); return P.gi; }   // it strains toward the next letter and sinks back
    return 6;
  };
  H.temperDraw = function (g, P, t, id, gx, gy, len, o) {
    o = o || {}; var def = heldDef(id), SC = Math.max(4, Math.floor(len / (H.len(id) * kOf(def)))), Lb = H.len(id) * kOf(def) * SC, p = H.temperAt(P, t);   /* THE SAME sprite as in his hand, at a bigger whole-number scale */
    var fracOf = function (q) { return 0.26 + 0.74 * q / 6; }, front = gx + Lb * fracOf(p), i;
    if (P.gi === 6 && t > P.tStop) { var hs = M4.silW(def, 90, 0, 0, false, HOT), ga = U.eo((t - P.tStop) / 300) * (0.5 + 0.15 * Math.sin(t / 240)); g.save(); g.globalAlpha = ga; [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { g.drawImage(hs.c, R(gx - hs.ox * SC + v[0] * SC * 2), R(gy - hs.oy * SC + v[1] * SC * 2), hs.c.width * SC, hs.c.height * SC); }); g.restore(); }
    H.weaponGrip(g, def, 90, gx, gy, SC, { sil: o.dark ? '#2A2436' : null });
    if (o.dark) H.weaponGrip(g, def, 90, gx, gy, SC, { alpha: 0.35 });
    if (t >= P.t0 - 100) {
      var sl = function (col) { return M4.silW(def, 90, 0, 0, false, col); };
      g.save();
      for (i = 0; i < 6; i++) { var a0 = gx + Lb * (i === 0 ? 0.12 : fracOf(i)), a1 = Math.min(gx + Lb * fracOf(i + 1), front); if (a1 <= a0) break; var s = sl(H.MAT[i + 1].b);
        g.save(); g.beginPath(); g.rect(R(a0 / 4) * 4, 0, R((a1 - a0) / 4) * 4, 720); g.clip(); g.globalAlpha = 0.88; g.drawImage(s.c, R(gx - s.ox * SC), R(gy - s.oy * SC), s.c.width * SC, s.c.height * SC); g.restore(); }
      if (t < P.tStop + 300) { var s3 = sl(HOT); g.save(); g.beginPath(); g.rect(R(front / 4) * 4 - 28, 0, 24, 720); g.clip(); g.globalAlpha = 0.6; g.drawImage(s3.c, R(gx - s3.ox * SC), R(gy - s3.oy * SC), s3.c.width * SC, s3.c.height * SC); g.restore();
        var s2 = sl('#FFFFFF'); g.save(); g.beginPath(); g.rect(R(front / 4) * 4 - 4, 0, 8, 720); g.clip(); g.drawImage(s2.c, R(gx - s2.ox * SC), R(gy - s2.oy * SC), s2.c.width * SC, s2.c.height * SC); g.restore(); }
      g.restore();
    }
    if (t >= P.t0 && t < P.tStop + 200) for (var q = 0; q < 6; q++) { var ph = (t / 220 + q / 6) % 1, sx = front + ph * 46, sy = gy + (U.hash(q, Math.floor(t / 220 + q / 6)) - 0.5) * 44 - ph * 34; U.px(g, sx, sy, 4, U.rgba(q % 2 ? HOT : (o.spark || '#FFFFFF'), 1 - ph)); }
    /* the notches and letters under the blade */
    var NY = gy + 92;
    U.box(g, gx + Lb * fracOf(0) - 8, NY - 28, Lb * (fracOf(6) - fracOf(0)) + 16, 8, INK, 4); U.box(g, gx + Lb * fracOf(0) - 4, NY - 26, Lb * (fracOf(6) - fracOf(0)) + 8, 4, '#3A3448', 4);
    for (i = 0; i <= 6; i++) { var lx = gx + Lb * fracOf(i), lt = t - (i <= P.gi ? P.s[i] : 1e12), lit = lt >= 0 && t >= P.t0, bump = lit && lt < 160 ? -8 * Math.sin(Math.PI * lt / 160) : 0;
      U.box(g, lx - 4, NY - 36, 8, 24, lit ? H.MAT[i].l : '#5A5068', 4); U.text(g, H.GL[i], i === 6 ? 50 : 42, lit ? GST : { fill: [[0, '#5A5068']], o: 3, line: INK, sh: 2 }, lx, NY + 16 + R(bump / 4) * 4, 'c');
      if (lit && lt < 300) RK.FX.drawOne(g, 'burst', { x: lx, y: gy, n: 7, cols: [H.MAT[i].l, CREAM], sp: 0.5, life: 300, seed: 120 + i, s: 4, g: 0.0004 }, lt);
      if (lit && lt < 200 && P.grand) RK.FX.drawOne(g, 'bolt', { x0: lx + 10, y0: gy - 160, x1: lx, y1: gy - 10, ms: 160, w: 4, col: '#FFFFFF', glow: o.spark || '#FFD23C', seed: 300 + i, fork: false }, lt);
    }
    return { front: front, Lb: Lb, fx: gx + Lb * fracOf(0), sx: function (q) { return gx + Lb * fracOf(q); } };
  };
})();
