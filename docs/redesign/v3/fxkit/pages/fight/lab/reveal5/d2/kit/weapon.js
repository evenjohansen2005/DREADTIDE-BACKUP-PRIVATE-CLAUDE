/* REVEALKIT WEAPON (D2): the captain, the weapon (the game's m4 weapons), THE TEMPER (his pick, grade v5: the blade itself fills F -> S), the END card.
   Uses the game's own sprites read-only: PEOPLE + the dojo engine (DJ.spr, the captain at 4x) + the m4 weapons (M4.raster / M4.silW / M4.grip).
   Helpers copied from grade/grade.js v5 and chest/finale2.js (read-only).
   RK.WEAPON = { init(), ok, cap(g, anim, tick, fx, fy), hold(g, id, anim, tick, fx, fy, o), at(g, id, cx, cy, ang, sc, o), sil(g, id, cx, cy, ang, sc, col),
                 temper(g, P, a, o) (P = tplan(...)), tplan(tier, gi, slow), power(tier, gi), oneIn(tier, gi), card(g, ...), GL } */
(function () {
  'use strict';
  var RK = window.RK, U = RK.U, R = U.R, W = RK.WORDS, D2R = Math.PI / 180;
  var GL = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7], GODDS = [15, 20, 22, 20, 13, 7.5, 2.5];
  var BASE = [180, 320, 560, 800, 1100, 2900, 6800];
  /* how rare the result is, per chest dropped (tools/chain-sim.py, 36 an hour: EPIC 3/h, LEGENDARY 1/h, MYTHICAL 1 per 5 h, CALAMITY 1 per 9 days), times the grade */
  var ONE_IN = [2.6, 3.6, 5.1, 12, 36, 180, 7776];
  var WPN = ['rustcut', 'cleaver', 'tideglass', 'piston', 'lighthouse', 'starforge', 'worldanchor'];
  var MAT = [{ b: '#7A5A3C', l: '#9E7C58', d: '#4E3826' }, { b: '#94704A', l: '#BC9870', d: '#5E442C' }, { b: '#5C6068', l: '#80848E', d: '#3A3D44' }, { b: '#686C76', l: '#90949E', d: '#40434C' },
    { b: '#8C98A8', l: '#C4CED8', d: '#5A6474' }, { b: '#C4CCD4', l: '#F0F4F8', d: '#8890A0' }, { b: '#F4EEE2', l: '#FFFFFF', d: '#C0B8B0' }];
  var HOT = '#FFF4D8', INK = '#140C1C';
  var E = null, M4 = null, COP = {};
  var Wp = RK.WEAPON = { GL: GL, WPN: WPN, ok: false };
  Wp.init = function () { E = window.DJ; M4 = window.M4; Wp.ok = !!(E && M4 && window.M4ART && E.hero); return Wp.ok; };
  Wp.power = function (tier, gi) { return R(BASE[tier] * GMUL[gi] / 10) * 10; };
  Wp.pct = function (gi) { return R((GMUL[gi] / GMUL[0] - 1) * 100); };
  Wp.oneIn = function (tier, gi) { return R(ONE_IN[tier] * 100 / GODDS[gi]); };
  Wp.name = function (id) { return M4 && M4.byId && M4.byId[id] ? M4.byId[id].name : id.toUpperCase(); };
  function wdef(id) { return window.M4ART && M4ART[id]; }
  function wlen(id) { var d = wdef(id); return d ? (d.lenAt ? d.lenAt(0) : d.len) : 20; }
  function copyAt(id, k) { var key = id + R(k * 100); if (COP[key]) return COP[key]; var d = wdef(id), c = {}; for (var q in d) c[q] = d[q]; c.id = d.id + '_d2' + R(k * 100); c.k = k; return (COP[key] = c); }
  function kOf(d) { return d.k || M4.SCALE; }
  function q64(a) { return R(a / 5.625) * 5.625; }
  Wp.len = wlen;
  function heldDef(id) { return copyAt(id, Math.min(M4.SCALE, 1.25 * 58 / wlen(id))); }
  /* draw the weapon with its grip at (gx, gy), sc screen px per art px */
  function grip(g, d, ang, gx, gy, sc, aura, alpha, silCol) { var r = M4.raster(d, ang, 0, 0, false); g.save(); g.imageSmoothingEnabled = false; var A0 = alpha === undefined ? 1 : alpha;
    if (aura) aura.forEach(function (col, i) { var sl = M4.silW(d, ang, 0, 0, false, col), o = (aura.length - i) * sc; g.globalAlpha = A0 * (i === aura.length - 1 ? 1 : 0.55); [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { g.drawImage(sl.c, R(gx - sl.ox * sc + v[0] * o), R(gy - sl.oy * sc + v[1] * o), sl.c.width * sc, sl.c.height * sc); }); });
    g.globalAlpha = A0; var img = silCol ? M4.silW(d, ang, 0, 0, false, silCol).c : r.c; g.drawImage(img, R(gx - r.ox * sc), R(gy - r.oy * sc), r.c.width * sc, r.c.height * sc); g.restore(); }
  /* centred at (cx, cy), about L art px long scaled to fit `len` screen px */
  Wp.at = function (g, id, cx, cy, ang, len, o) { o = o || {}; var sc = o.k || 4, k = Math.max(0.5, Math.round(len / sc / wlen(id) * 4) / 4), d = copyAt(id, k), L = wlen(id) * kOf(d) * sc, a = q64(ang);
    grip(g, d, a, cx - 0.5 * L * Math.sin(a * D2R), cy + 0.5 * L * Math.cos(a * D2R), sc, o.aura, o.alpha, o.sil); return { L: L, gx: cx - 0.5 * L * Math.sin(a * D2R), gy: cy + 0.5 * L * Math.cos(a * D2R) }; };
  Wp.plen = function (anim) { return Math.max(1, window.PEOPLE.len(E.hero, anim)); };
  Wp.capSpr = function (anim, tick) { return E.spr(E.hero, anim, tick, false, '#010101', '', 1); };
  Wp.cap = function (g, anim, tick, fx, fy, o) { o = o || {}; var s = Wp.capSpr(anim, tick), k = o.k || 4; g.save(); g.imageSmoothingEnabled = false; if (o.alpha !== undefined) g.globalAlpha = o.alpha; g.drawImage(o.sil ? U.sil(s, o.sil, 'cap' + anim + tick) : s, 0, 0, 200, 150, R(fx - 100 * k), R(fy - 130 * k), 200 * k, 150 * k); g.restore(); return { img: s, x: R(fx - 100 * k), y: R(fy - 130 * k), w: 200 * k, h: 150 * k, key: 'cap' + anim + tick }; };
  function gripOf(anim, tick) { return M4.grip(anim, tick, false) || M4.grip('idle', 0, false) || { dx: 8, dy: -30, ang: 40 }; }
  /* the captain holding the weapon; o = { ang, aura, behind, sil } */
  Wp.hold = function (g, id, anim, tick, fx, fy, o) { o = o || {}; var K = o.k || 4, gr = gripOf(anim, tick), hx = fx + gr.dx * K, hy = fy + gr.dy * K, d = heldDef(id), a = q64(o.ang === undefined ? gr.ang : o.ang), back = gr.dx < -1 || o.behind;
    if (back) grip(g, d, a, hx, hy, K, o.aura, 1, o.sil); var c = Wp.cap(g, anim, tick, fx, fy, { sil: o.sil, k: K }); if (!back) grip(g, d, a, hx, hy, K, o.aura, 1, o.sil);
    var L = wlen(id) * kOf(d) * K; return { gx: hx, gy: hy, tx: hx + L * Math.sin(a * D2R), ty: hy - L * Math.cos(a * D2R), cap: c }; };
  Wp.holdAng = function (id) { return wlen(id) * kOf(heldDef(id)) > 48 ? 45 : 56.25; };

  /* ---------------------------------------------------------------- THE TEMPER (v5): plan + draw at age a (ms since the temper began) */
  function STEP(i, slow) { return (170 + 70 * i) * slow; }
  Wp.tplan = function (tier, gi, slow) { slow = slow || 1; var L0 = tier >= 4 ? 650 : 450, s = [L0]; for (var i = 0; i < 6; i++) s.push(s[i] + STEP(i, slow));
    var P = { tier: tier, gi: gi, slow: slow, L0: L0, s: s, cross: [] }; P.tReach = s[gi]; P.tStop = P.tReach + (gi < 6 ? 720 * slow : 200); P.tStamp = P.tStop + 140;
    for (i = 0; i <= gi; i++) P.cross[i] = s[i]; P.tNum = P.tStamp + 60; P.hold = gi === 6 ? 1400 : gi === 5 ? 1100 : 800; P.T = Math.max(P.tStamp + P.hold, P.tNum + 900); P.pow = Wp.power(tier, gi); return P; };
  function pAt(P, t) { if (t < P.L0) return 0; for (var i = 0; i < P.gi; i++) if (t < P.s[i + 1]) { var w = (t - P.s[i]) / STEP(i, P.slow); return i + (1 - Math.pow(1 - w, 2.2)); }
    var a2 = t - P.tReach; if (P.gi < 6) { var sl = P.slow; if (a2 < 420 * sl) return P.gi + 0.42 * U.eo(a2 / (420 * sl)); if (a2 < 720 * sl) return P.gi + 0.42 * (1 - U.sm((a2 - 420 * sl) / (300 * sl))); return P.gi; } return 6; }
  Wp.pAt = pAt;
  var BL = { gx: 360, gy: 330, len: 560 };
  function seal(g, gi, x, y, a) { if (a < -180) return; var yy = a < 0 ? U.lerp(y - 150, y, U.ei((a + 180) / 180)) : y, r = [44, 44, 48, 52, 56, 60, 68][gi], m = MAT[gi];
    if (a >= 0 && a < 460) U.pring(g, x, y + r - 8, U.eo(a / 460) * 150 + 30, 4, U.rgba(gi === 6 ? HOT : m.l, 0.85 * (1 - a / 460)), 4, 0.3);
    if (gi === 6 && a > 40) { for (var i = 0; i < 8; i++) U.wedge(g, x, yy, i / 8 * Math.PI * 2 + a / 2000, 0.12, r, r + 46 * U.eo((a - 40) / 320), i % 2 ? HOT : '#E8CC98'); }
    U.pdisc(g, x, yy, r + 4, INK, 4); U.pdisc(g, x, yy, r, m.b, 4); U.pdisc(g, x - 4, yy - 4, r - 12, m.l, 4); U.pdisc(g, x, yy, r - 16, '#241A30', 4);
    W.text(g, GL[gi], 64 + gi * 6, W.ST.cream, x, yy + 2, { k: 4 }); }
  /* the temper scene: the captain left, the blade big across the middle, the letters under it, the seal, POWER */
  Wp.temper = function (g, P, a, o) {
    o = o || {}; var id = o.id, tq = o.tq === undefined ? a : o.tq, Lw = wlen(id), k = Math.max(1, Math.round(BL.len / 4 / Lw * 4) / 4), big = copyAt(id, k), Lb = Lw * kOf(big) * 4, p = pAt(P, a);
    var fracOf = function (q) { return 0.26 + 0.74 * q / 6; };
    var tk = Math.floor(tq / 110) % Wp.plen('idle'); Wp.cap(g, 'idle', tk, 170, 668);
    var bob = U.snap(Math.sin(a / 500) * 4, 4), gy = BL.gy + bob, front = BL.gx + Lb * fracOf(p), fu = U.clamp(a / (P.L0 - 60), 0, 1);
    if (fu < 1) { var e = U.eo(fu); grip(g, copyAt(id, Math.round(U.lerp(1, k, e) * 4) / 4), q64(U.lerp(45, 90, e)), U.lerp(260, BL.gx, e), U.lerp(420, gy, e) - Math.sin(Math.PI * fu) * 60, 4); return; }
    if (P.gi === 6 && a > P.tStop) { var hs = M4.silW(big, 90, 0, 0, false, HOT), ga = U.eo((a - P.tStop) / 300) * (0.5 + 0.15 * Math.sin(a / 240)); g.save(); g.globalAlpha = ga; [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { g.drawImage(hs.c, R(BL.gx - hs.ox * 4 + v[0] * 8), R(gy - hs.oy * 4 + v[1] * 8), hs.c.width * 4, hs.c.height * 4); }); g.restore(); }
    grip(g, big, 90, BL.gx, gy, 4);
    if (a >= P.L0 - 100) { var sl = function (col) { return M4.silW(big, 90, 0, 0, false, col); }; g.save(); g.imageSmoothingEnabled = false;
      for (var q = 0; q < 6; q++) { var a0 = BL.gx + Lb * (q === 0 ? 0.12 : fracOf(q)), a1 = Math.min(BL.gx + Lb * fracOf(q + 1), front); if (a1 <= a0) break; var s = sl(MAT[q + 1].b); g.save(); g.beginPath(); g.rect(U.snap(a0, 4), 0, U.snap(a1 - a0, 4), 720); g.clip(); g.globalAlpha = 0.88; g.drawImage(s.c, R(BL.gx - s.ox * 4), R(gy - s.oy * 4), s.c.width * 4, s.c.height * 4); g.restore(); }
      var s3 = sl(HOT); g.save(); g.beginPath(); g.rect(U.snap(front, 4) - 28, 0, 24, 720); g.clip(); g.globalAlpha = 0.5; g.drawImage(s3.c, R(BL.gx - s3.ox * 4), R(gy - s3.oy * 4), s3.c.width * 4, s3.c.height * 4); g.restore();
      var s2 = sl('#FFFFFF'); g.save(); g.beginPath(); g.rect(U.snap(front, 4) - 4, 0, 12, 720); g.clip(); g.drawImage(s2.c, R(BL.gx - s2.ox * 4), R(gy - s2.oy * 4), s2.c.width * 4, s2.c.height * 4); g.restore(); g.restore(); }
    if (a >= P.L0 && a < P.tStop + 200) for (var z = 0; z < 6; z++) { var ph = (tq / 260 + z / 6) % 1; U.prect(g, front + ph * 40, gy + (U.hash(z, Math.floor(tq / 260 + z / 6)) - 0.5) * 40 - ph * 30, 4, 4, U.rgba(z % 2 ? HOT : '#FFFFFF', 1 - ph), 4); }
    /* the letters under the blade: each lights with a spark and a tiny tink as the heat passes */
    var NY = BL.gy + 96, iu = U.eo((a - 600) / 300);
    g.save(); g.globalAlpha = iu; U.prect(g, BL.gx + Lb * fracOf(0) - 8, NY - 28, Lb * (fracOf(6) - fracOf(0)) + 16, 8, INK, 4);
    for (var j = 0; j <= 6; j++) { var lx = BL.gx + Lb * fracOf(j), lt = a - (P.cross[j] === undefined ? 1e9 : P.cross[j]), lit = lt >= 0 && a >= P.L0, bump = lit && lt < 160 ? -8 * Math.sin(Math.PI * lt / 160) : 0;
      U.prect(g, lx - 4, NY - 36, 8, 24, lit ? MAT[j].l : '#5A5068', 4); W.text(g, GL[j], j === 6 ? 52 : 44, lit ? W.ST.cream : W.ST.grey, lx, NY + 18 + U.snap(bump, 4), { k: 4 });
      if (lit && lt < 400) for (var sp = 0; sp < 7; sp++) { var an = U.hash(sp, j) * Math.PI * 2, dd = U.eo(lt / 400) * 70 * (0.5 + U.hash(j, sp)); U.prect(g, lx + Math.cos(an) * dd, gy + Math.sin(an) * dd * 0.8, 4, 4, U.rgba(sp % 2 ? MAT[j].l : '#FFFFFF', 1 - lt / 400), 4); } }
    g.restore();
    /* the hope moment: near the top the heat flickers as if struggling (the climb really is slowing) */
    if (P.gi >= 4 && a > P.s[Math.max(0, P.gi - 1)] && a < P.tStop) { var fl = Math.floor(tq / 66) % 2; if (fl) U.prect(g, front - 8, gy - 30, 8, 60, U.rgba('#FFFFFF', 0.5), 4); }
    if (P.gi > 0 && a > P.tStamp + 300) { var fx = BL.gx + Lb * fracOf(0), fa = U.eo((a - P.tStamp - 300) / 300); U.prect(g, fx - 2, gy - 72, 4, 144, U.rgba('#9A94A8', fa), 4); W.text(g, 'AT F: ' + W.fmt(Wp.power(P.tier, 0)), 28, W.ST.grey, fx, gy - 96, { k: 2, a: fa }); }
    var shk = a - P.tStamp >= 0 && a - P.tStamp < 260 ? [0, 0, 4, 4, 4, 8, 12][P.gi] * (1 - (a - P.tStamp) / 260) : 0, sx = U.snap((U.hash(Math.floor(a / 40), 1) - 0.5) * 2 * shk, 4), sy = U.snap((U.hash(Math.floor(a / 40), 2) - 0.5) * 2 * shk, 4);
    g.save(); g.translate(sx, sy); seal(g, P.gi, U.clamp(BL.gx + Lb * fracOf(P.gi), 520, 1060), 180, a - P.tStamp); g.restore();
    var na = a - P.tNum; if (na >= 0) { var cnt = U.lerp(Wp.power(P.tier, 0), P.pow, U.eo(na / 420)), pop = na > 420 && na < 600 ? 1 + 0.1 * Math.sin(Math.PI * (na - 420) / 180) : 1; W.text(g, 'POWER', 32, W.ST.grey, 760, 520, { k: 2 }); W.text(g, W.fmt(cnt), R(104 * pop / 4) * 4, P.gi === 6 ? W.ST.gold : W.ST.cream, 760, 590, { k: 4 });
      if (na > 380) W.text(g, P.gi === 0 ? 'THE LOWEST GRADE' : '+' + Wp.pct(P.gi) + '% vs F', 40, P.gi === 0 ? W.ST.grey : W.ST.luck, 760, 660, { k: 2, a: U.eo((na - 380) / 260) }); }
  };
  RK.TEMPER_MAT = MAT;
})();
