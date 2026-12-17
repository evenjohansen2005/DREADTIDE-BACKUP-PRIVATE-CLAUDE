/* THE GRADE, SHOWN AS POWER (brief 128, 2026-12-16). Five motion variations of the grade beat F -> S, after the climb (the weapon is already out).
   window.GRADE = { ready, t(), seek(ms), plan, T }   URL: ?v=1..5 &g=F..S &rar=mythical|legendary
   Every frame is a pure function of (v, g, rar, ms). One pixel size: the world and every instrument on a 4 px grid (the deck backdrop is the deck's own 2 px art).
   The grade's language (DECISIONS 2026-12-16 14:55): cream letter #F4ECD8, 4 px dark outline, on a seal whose MATERIAL, FRAME and SIZE carry the rank
   (F/E driftwood, D/C iron, B steel + rivets, A silver double ring, S white-hot silver double ring + 8 hard rays + a larger letter). No rarity hue on the grade.
   Reuses read-only: shared/people.js + the dojo sprites (the captain), m4 weapon art (Starforge Blade = MYTHICAL, Lighthouse Lance = LEGENDARY), chest/deck-*.png. */
(function () {
  'use strict';
  var R = Math.round, PI2 = Math.PI * 2, D2R = Math.PI / 180;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function sm(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }
  function s4(v) { return R(v / 4) * 4; }
  function fmt(n) { return String(R(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ------------------------------------------------ knobs */
  var GL = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
  var GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7];             // finale2's grade multipliers (knobs)
  var GODDS = [15, 20, 22, 20, 13, 7.5, 2.5];                 // tools/chain-sim.py GRADE_P
  var RAR = { mythical: { n: 'MYTHICAL', c: '#FF2E63', d: '#6A0A26', base: 2900, id: 'starforge' }, legendary: { n: 'LEGENDARY', c: '#FFD23C', d: '#8A4A08', base: 1100, id: 'lighthouse' } };
  /* the seal's materials, F..S: base, light, dark */
  var MAT = [
    { n: 'DRIFTWOOD', b: '#7A5A3C', l: '#9E7C58', d: '#4E3826' }, { n: 'DRIFTWOOD', b: '#94704A', l: '#BC9870', d: '#5E442C' },
    { n: 'IRON', b: '#5C6068', l: '#80848E', d: '#3A3D44' }, { n: 'IRON', b: '#686C76', l: '#90949E', d: '#40434C' },
    { n: 'STEEL', b: '#8C98A8', l: '#C4CED8', d: '#5A6474' }, { n: 'SILVER', b: '#C4CCD4', l: '#F0F4F8', d: '#8890A0' },
    { n: 'WHITE-HOT SILVER', b: '#F4EEE2', l: '#FFFFFF', d: '#C0B8B0' }];
  var SEAL_R = [11, 11, 12, 13, 14, 15, 17], LET = [60, 60, 68, 72, 80, 88, 108];
  var INK = '#140C1C', CREAM = '#F4ECD8', FIELD = '#241A30', DIM = '#5A5068', UP = '#5CE06A', GREY = '#9A94A8', HOT = '#FFF4D8';
  var K4 = 4, HERO = { fx: 220, fy: 668 };
  function STEP(i) { return 170 + 70 * i; }                    // F->E 170 ms ... A->S 520 ms: the climb slows as it rises
  var LEAD = [0, 500, 900, 800, 500, 750];

  /* ------------------------------------------------ query */
  var Q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) Q[p[0]] = decodeURIComponent(p[1] || ''); });
  var ST = { v: clamp(+Q.v || 1, 1, 5), g: GL.indexOf(Q.g) >= 0 ? Q.g : 'A', rar: RAR[Q.rar] ? Q.rar : 'mythical' };

  /* ------------------------------------------------ setup */
  var E = null, M4 = null, ok = false, ERR = [], IMG = {}, BG = null, HIT_TICK = 5;
  window.addEventListener('error', function (e) { ERR.push(String(e.message)); });
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '') + '../chest/';
  ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = new Image(); im.src = base + 'deck-' + k + '.png'; IMG[k] = im; });

  /* ------------------------------------------------ the plan */
  function POW(r, gi) { return R(RAR[r].base * GMUL[gi] / 10) * 10; }
  function PCT(gi) { return R((GMUL[gi] / GMUL[0] - 1) * 100); }
  function plan(v, g, rar) {
    var gi = GL.indexOf(g), L0 = LEAD[v], s = [L0], i, P = { v: v, g: g, gi: gi, rar: rar, L0: L0, cross: [] };
    for (i = 0; i < 6; i++) s.push(s[i] + STEP(i));
    P.s = s;
    if (v === 3) {   // the bell: one thrown rise, decelerating; the peak is the grade (S = the bell above S)
      P.peak = gi === 6 ? 6.5 : gi; P.Dr = 560 + 250 * gi; P.tStop = L0 + P.Dr; P.tStamp = P.tStop + 90;
      for (i = 0; i <= Math.min(gi, 6); i++) P.cross[i] = L0 + P.Dr * (1 - Math.pow(1 - i / P.peak, 1 / 2.6));
      if (gi === 0) P.cross[0] = L0 + 60;
    } else {
      P.tReach = s[gi]; P.tStop = P.tReach + (gi < 6 ? 720 : 200); P.tStamp = P.tStop + 140;
      for (i = 0; i <= gi; i++) P.cross[i] = s[i];
    }
    P.hold = gi === 6 ? 1750 : gi === 5 ? 1450 : 1300;
    P.tNum = v === 4 ? P.tStamp + 450 : v === 2 ? P.tStop : P.tStamp + 60;
    P.T = Math.max(P.tStamp + P.hold, P.tNum + 420 + 1000);
    P.pow = POW(rar, gi); P.pct = PCT(gi);
    return P;
  }
  /* where the climb is (in letters, 0 = F .. 6 = S) */
  function pAt(P, t) {
    if (t < P.L0) return 0;
    if (P.v === 3) {
      var a = t - P.L0; if (a < P.Dr) return P.peak * (1 - Math.pow(1 - a / P.Dr, 2.6));
      var b = a - P.Dr; if (P.gi === 6) return 6.5 - 0.12 * Math.sin(Math.PI * clamp(b / 220, 0, 1)) * Math.exp(-b / 400);
      if (b < 300) return P.peak + 0.06 * Math.sin(Math.PI * b / 300);       // hang at the top
      var u = (b - 300) / (380 + 60 * P.gi); if (u < 1) return P.peak * (1 - u * u);
      var c = b - 300 - (380 + 60 * P.gi); return c < 260 ? 0.18 * Math.sin(Math.PI * c / 260) * (P.peak > 0 ? 1 : 0.3) : 0;   // it falls back and bounces once
    }
    for (var i = 0; i < P.gi; i++) if (t < P.s[i + 1]) { var w = (t - P.s[i]) / STEP(i); return i + (1 - Math.pow(1 - w, 2.2)); }
    var a2 = t - P.tReach;
    if (P.gi < 6) { if (a2 < 420) return P.gi + 0.42 * eo(a2 / 420); if (a2 < 720) return P.gi + 0.42 * (1 - sm((a2 - 420) / 300)); return P.gi; }   // it strains toward the next letter and sinks back
    return 6;
  }
  function litAt(P, k) { return P.cross[k] === undefined ? Infinity : P.cross[k]; }

  /* ------------------------------------------------ weapons and the captain (copied from chest/finale2.js, read-only) */
  var COPIES = {};
  function wdef(id) { return window.M4ART && M4ART[id]; }
  function wlen(id) { var d = wdef(id); return d ? (d.lenAt ? d.lenAt(0) : d.len) : 20; }
  function copyAt(id, k) { var key = id + R(k * 100); if (COPIES[key]) return COPIES[key]; var d = wdef(id), c = {}; for (var q in d) c[q] = d[q]; c.id = d.id + '_g8' + R(k * 100); c.k = k; return (COPIES[key] = c); }
  function heldDef(id) { return copyAt(id, Math.min(M4.SCALE, 1.25 * 58 / wlen(id))); }
  function kOf(d) { return d.k || M4.SCALE; }
  function q64(a) { return R(a / 5.625) * 5.625; }
  function holdAng(id) { return wlen(id) * kOf(heldDef(id)) > 48 ? 45 : 56.25; }
  function wGrip(V, d, ang, gx, gy, aura, alpha) {
    var r = M4.raster(d, ang, 0, 0, false); V.save(); V.imageSmoothingEnabled = false; var A0 = alpha === undefined ? 1 : alpha;
    if (aura) aura.forEach(function (col, i) { var sl = M4.silW(d, ang, 0, 0, false, col), o = (aura.length - i) * K4; V.globalAlpha = A0 * (i === aura.length - 1 ? 1 : 0.55);
      [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { V.drawImage(sl.c, R(gx - sl.ox * K4 + v[0] * o), R(gy - sl.oy * K4 + v[1] * o), sl.c.width * K4, sl.c.height * K4); }); });
    V.globalAlpha = A0; V.drawImage(r.c, R(gx - r.ox * K4), R(gy - r.oy * K4), r.c.width * K4, r.c.height * K4); V.restore();
    return { gx: gx, gy: gy, L: wlen(d.id.split('_g8')[0]) * kOf(d) * K4, ang: ang };
  }
  function plen(anim) { return Math.max(1, window.PEOPLE.len(E.hero, anim)); }
  function drawCap(V, anim, tick, fx, fy) { var s = E.spr(E.hero, anim, tick, false, '#010101', '', 1); V.save(); V.imageSmoothingEnabled = false; V.drawImage(s, 0, 0, 200, 150, R(fx - 100 * K4), R(fy - 130 * K4), 200 * K4, 150 * K4); V.restore(); }
  function gripOf(anim, tick) { return M4.grip(anim, tick, false) || M4.grip('idle', 0, false) || { dx: 8, dy: -30, ang: 40 }; }
  function capHold(V, id, anim, tick, fx, fy, ang, aura, behind) {
    var g = gripOf(anim, tick), hx = fx + g.dx * K4, hy = fy + g.dy * K4, d = heldDef(id), a = q64(ang === null ? g.ang : ang), back = g.dx < -1 || behind;
    if (back) wGrip(V, d, a, hx, hy, aura); drawCap(V, anim, tick, fx, fy); if (!back) wGrip(V, d, a, hx, hy, aura);
    var L = wlen(id) * kOf(d) * K4; return { gx: hx, gy: hy, tx: hx + L * Math.sin(a * D2R), ty: hy - L * Math.cos(a * D2R) };
  }
  /* the grade's charge on the weapon: nothing below B; B a steel line, A silver double, S white-hot triple */
  function auraOf(p) { var l = Math.floor(p + 1e-4); if (l >= 6) return ['#FFE8B0', HOT, '#FFFFFF']; if (l === 5) return [MAT[5].d, MAT[5].l]; if (l === 4) return [MAT[4].b]; return null; }

  /* ------------------------------------------------ pixel helpers (4 px grid) */
  function box(V, x, y, w, h, c) { V.fillStyle = c; V.fillRect(s4(x), s4(y), s4(w), s4(h)); }
  function ring(V, x, y, r, sy, col, a) { if (r <= 2) return; V.fillStyle = rgba(col, a); var n = Math.max(24, R(r * 1.6)); for (var q = 0; q < n; q++) { var an = q / n * PI2; V.fillRect(s4(x + Math.cos(an) * r) - 2, s4(y + Math.sin(an) * r * sy) - 2, 4, 4); } }
  function sparks(V, x, y, age, n, cols, seed, sp, life) {
    life = life || 600; if (age < 0 || age > life) return; var u = age / life;
    for (var i = 0; i < n; i++) { var an = hash(seed, i) * PI2, v = (0.5 + hash(seed + 1, i)) * sp, d = v * eo(u) * 120, px = x + Math.cos(an) * d, py = y + Math.sin(an) * d * 0.8 + 60 * u * u;
      V.fillStyle = rgba(cols[i % cols.length], 1 - u); var z = hash(seed + 2, i) < 0.3 ? 8 : 4; V.fillRect(s4(px), s4(py), z, z); }
  }
  function txt(V, s, x, y, size, fill, align, alpha) {
    V.save(); if (alpha !== undefined) V.globalAlpha *= clamp(alpha, 0, 1); V.font = size + 'px "Jersey 25"'; V.textAlign = align || 'center'; V.textBaseline = 'middle'; V.lineJoin = 'round';
    var ow = size >= 90 ? 6 : 4; x = R(x); y = R(y);
    V.fillStyle = INK; V.fillText(s, x + ow, y + ow); V.lineWidth = ow * 2; V.strokeStyle = INK; V.strokeText(s, x, y); V.fillStyle = fill; V.fillText(s, x, y); V.restore();
  }
  function tw(V, s, size) { V.font = size + 'px "Jersey 25"'; return V.measureText(s).width; }

  /* ------------------------------------------------ THE SEAL: built per pixel at art resolution, shown at 4x */
  var SEALS = {};
  function sealArt(gi, rayU) {
    var rq = gi === 6 ? R(clamp(rayU, 0, 1) * 8) : 0, key = gi + '|' + rq; if (SEALS[key]) return SEALS[key];
    var Rr = SEAL_R[gi], m = MAT[gi], ray = rq * 1.25, N = (Rr + 12) * 2, c = document.createElement('canvas'); c.width = N; c.height = N; var g = c.getContext('2d'), cx = N / 2, cy = N / 2;
    var px = function (x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    var inside = function (x, y) { var dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx), rr = Rr;
      if (gi <= 1) rr += (hash(R((an + 4) * 7), gi + 3) < 0.35 ? -1 : 0);             // driftwood: a rough edge
      if (gi === 6 && ray > 0) { var sec = ((an / PI2 * 8) % 1 + 1) % 1, w = 1 - Math.abs(sec - 0.5) * 2; if (d <= rr + ray * Math.pow(w, 3) && w > 0.55) return 2; }   // 8 hard-edged rays
      return d <= rr ? 1 : 0; };
    var x, y;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var k = inside(x, y); if (!k) { var nb = inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1); if (nb) px(x, y, INK); continue; }
      if (k === 2) { var an2 = Math.atan2(y + 0.5 - cy, x + 0.5 - cx), sec2 = ((an2 / PI2 * 8) % 1 + 1) % 1; px(x, y, sec2 < 0.5 ? HOT : '#E8CC98'); continue; }
      var dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy), lt = (-dx - dy) / (d || 1), col;
      var fw = gi >= 5 ? 5 : 4;
      if (d > Rr - fw) {                    // the frame: the material
        col = lt > 0.45 ? m.l : lt < -0.45 ? m.d : m.b;
        if (gi >= 5 && d > Rr - 3 && d <= Rr - 2) col = '#3A3448';               // the double ring's groove
        if (gi <= 1 && (y % 3 === 0) && hash(x, y + gi) < 0.7) col = m.d;           // wood grain
        if ((gi === 2 || gi === 3) && hash(x * 3, y * 5) < 0.07) col = '#8A4A2A';    // rust specks on iron
      } else { col = d > Rr - fw - 1 ? INK : (dy < -d * 0.2 && d > Rr - fw - 3 ? '#1A1224' : FIELD); }   // the dark field the letter sits on
      px(x, y, col);
    }
    var bolts = gi === 3 ? 4 : gi === 4 ? 8 : 0;   // C: 4 bolts, B: 8 rivets
    for (var b = 0; b < bolts; b++) { var an = (b / bolts) * PI2 + (bolts === 4 ? Math.PI / 4 : 0), bx = R(cx + Math.cos(an) * (Rr - 2) - 0.5), by = R(cy + Math.sin(an) * (Rr - 2) - 0.5); px(bx, by, '#EEF2F6'); px(bx + 1, by + 1, m.d); px(bx + 1, by, m.l); px(bx, by + 1, m.d); }
    SEALS[key] = { c: c, N: N };
    return SEALS[key];
  }
  /* the seal stamps: it falls 180 ms, lands at tStamp; dust ring, sparks in its material, S opens its rays */
  function seal(V, gi, x, y, t, tS, o) {
    o = o || {}; var a = t - tS; if (a < -180) return;
    var yy = a < 0 ? lerp(y - 150, y, ei((a + 180) / 180)) : y, al = a < 0 ? clamp((a + 180) / 90, 0, 1) : 1;
    if (a >= 0) {   // the impact, before the seal so the seal sits on top
      var big = gi >= 5;
      if (a < 460) ring(V, x, y + (SEAL_R[gi] - 2) * K4, eo(a / 460) * (big ? 170 : 110) + 30, 0.3, gi === 6 ? HOT : MAT[gi].l, 0.85 * (1 - a / 460));
      sparks(V, x, y, a, gi >= 5 ? 22 : 10 + gi, [MAT[gi].l, MAT[gi].b, CREAM], 40 + gi, gi >= 5 ? 1.5 : 0.9, 650);
      if (gi === 6) { var gl = 0.16 + 0.06 * Math.sin(t / 260); V.fillStyle = rgba(HOT, gl * eo(a / 300)); V.beginPath(); V.arc(x, y, (SEAL_R[6] + 14) * K4, 0, PI2); V.fill(); }
    }
    var art = sealArt(gi, gi === 6 ? eo((a - 40) / 320) : 0), S = art.N * K4;
    V.save(); V.globalAlpha = al * (o.alpha === undefined ? 1 : o.alpha); V.imageSmoothingEnabled = false; V.drawImage(art.c, s4(x - S / 2), s4(yy - S / 2), S, S);
    txt(V, GL[gi], x, yy + 2, LET[gi], CREAM);
    if (a > 500) { var gc = ((a - 500) % 1500) / 500; if (gc < 1) { var rr2 = SEAL_R[gi] * K4; V.save(); V.beginPath(); V.arc(x, yy, rr2, 0, PI2); V.clip(); V.fillStyle = rgba('#FFFFFF', 0.45); var gx2 = x - rr2 - 20 + gc * (rr2 * 2 + 40); V.beginPath(); V.moveTo(s4(gx2), yy - rr2); V.lineTo(s4(gx2) + 16, yy - rr2); V.lineTo(s4(gx2) - 24, yy + rr2); V.lineTo(s4(gx2) - 40, yy + rr2); V.fill(); V.restore(); } }   // a slow glint keeps the held seal alive
    V.restore();
    if (a > 260 && !o.noOdds) { if (o.side) { var dx = (SEAL_R[gi] + (gi === 6 ? 12 : 4)) * K4 + 8; txt(V, '1 in ' + R(100 / GODDS[gi]), o.left ? x - dx : x + dx, y, 34, gi >= 5 ? CREAM : GREY, o.left ? 'right' : 'left', eo((a - 260) / 300)); } else txt(V, '1 in ' + R(100 / GODDS[gi]), x, y + (SEAL_R[gi] + (gi === 6 ? 12 : 5)) * K4 + 4, 30, gi >= 5 ? CREAM : GREY, 'center', eo((a - 260) / 300)); }
  }
  function shakeOf(P, t) { var a = t - P.tStamp, m = [0, 0, 4, 4, 4, 8, 12][P.gi]; if (a < 0 || a > 260 || !m) return [0, 0]; var k = m * (1 - a / 260), b = Math.floor(t / 40); return [s4((hash(b, 1) - 0.5) * 2 * k), s4((hash(b, 2) - 0.5) * 2 * k)]; }

  /* ------------------------------------------------ THE POWER NUMBER: the biggest number on screen at the end */
  function power(V, P, t, x, y, o) {
    o = o || {}; var a = t - P.tNum; if (a < 0 && !o.live) return;
    var cnt = o.live !== undefined ? o.live : lerp(POW(P.rar, 0), P.pow, eo(a / 420)), size = 104 + 5 * P.gi, pop = a > 420 && a < 600 ? 1 + 0.1 * Math.sin(Math.PI * (a - 420) / 180) : 1;
    var al = o.live !== undefined ? 1 : clamp(a / 120, 0, 1), sz = R(size * pop / 2) * 2, col = P.gi === 6 ? '#FFFFFF' : CREAM, al2 = o.align || 'center';
    txt(V, 'POWER', x + (al2 === 'left' ? 4 : 0), y - sz * 0.62, 34, P.gi >= 5 ? CREAM : GREY, al2, al);
    txt(V, fmt(cnt), x, y, sz, col, al2, al);
    if (P.gi === 6 && a > 420) { var gx = ((a - 420) % 1800) / 700; if (gx < 1) { var w = tw(V, fmt(cnt), sz), x0 = al2 === 'left' ? x : x - w / 2; V.save(); V.beginPath(); V.rect(x0 + gx * (w + 80) - 80, y - sz / 2, 28, sz); V.clip(); txt(V, fmt(cnt), x, y, sz, HOT, al2); V.restore(); } }
    var b = t - (P.tNum + 380); if (b >= 0 && !o.noPct) {
      var line = P.gi === 0 ? 'THE LOWEST GRADE' : '+' + P.pct + '% vs F', c2 = P.gi === 0 ? GREY : UP;
      txt(V, line, x + (al2 === 'left' ? 4 : 0), y + sz * 0.6 + 8, 44, c2, al2, eo(b / 260));
    }
  }

  /* ------------------------------------------------ the world: the deck at dusk, sunk into the rarity's dark; a spotlight on the grade */
  var MASKS = {};
  function spot(cx, cy, rx, ry) { var key = [cx, cy, rx, ry].join(','); if (MASKS[key]) return MASKS[key]; var c = document.createElement('canvas'); c.width = 320; c.height = 180; var g = c.getContext('2d');
    g.fillStyle = '#05030A'; g.fillRect(0, 0, 320, 180); g.globalCompositeOperation = 'destination-out';
    [[1.25, 0.25], [1.0, 0.3], [0.8, 0.35], [0.6, 0.5]].forEach(function (q) { g.fillStyle = 'rgba(0,0,0,' + q[1] + ')'; g.beginPath(); g.ellipse(cx / 4, cy / 4, rx / 4 * q[0], ry / 4 * q[0], 0, 0, PI2); g.fill(); });
    return (MASKS[key] = c); }
  function world(V, P, t, sp) {
    if (!BG) { BG = document.createElement('canvas'); BG.width = 640; BG.height = 360; var b = BG.getContext('2d'); ['sky', 'ship', 'us', 'deck'].forEach(function (k) { if (IMG[k].naturalWidth) b.drawImage(IMG[k], 0, 0); }); }
    V.imageSmoothingEnabled = false; V.drawImage(BG, 0, 0, 640, 360, 0, 0, 1280, 720);
    var rr = RAR[P.rar]; V.fillStyle = rgba(rr.d, 0.5); V.fillRect(0, 0, 1280, 720);
    var u = eo(t / 450); V.globalAlpha = 0.62 * u; V.drawImage(spot(sp[0], sp[1], sp[2], sp[3]), 0, 0, 320, 180, 0, 0, 1280, 720); V.globalAlpha = 1;
    for (var i = 0; i < 26; i++) {   // the climb's embers still drift (in the rarity colour: they belong to the climb, not to the grade)
      var sp2 = 0.02 + hash(i, 7) * 0.03, x = (hash(i, 3) * 1280 + Math.sin(t / 900 + i) * 30), y = 720 - ((t * sp2 + hash(i, 5) * 760) % 760);
      V.fillStyle = rgba(i % 3 ? rr.c : '#FFC0A0', 0.35 + 0.3 * hash(i, 9)); V.fillRect(s4(x), s4(y), 4, 4);
    }
  }
  function header(V, P, t) {
    var rr = RAR[P.rar], name = M4.byId[rr.id] ? M4.byId[rr.id].name : rr.id;
    var w = tw(V, rr.n, 30) + 28; box(V, 28, 24, w + 8, 44, INK); box(V, 32, 28, w, 36, rr.d); txt(V, rr.n, 32 + w / 2, 46, 30, rr.c);
    txt(V, name, 48 + w, 46, 38, CREAM, 'left');
    txt(V, 'THE GRADE', 1252, 46, 34, GREY, 'right', eo(t / 400));
  }
  /* the captain, holding it; A and S lift it over his head after the stamp */
  function captain(V, P, t, o) {
    o = o || {}; var id = RAR[P.rar].id, p = pAt(P, t), aura = auraOf(p), tk = Math.floor(t / 110) % plen('idle'), fx = o.fx || HERO.fx;
    if (o.anim) return capHold(V, id, o.anim, o.tick, fx, HERO.fy, o.ang === undefined ? null : o.ang, aura, o.behind);
    var a = t - P.tStamp;
    if (P.gi >= 5 && a > 100 && a < 190) return capHold(V, id, 'crouch', 0, fx, HERO.fy, holdAng(id) - 20, aura);   // a dip before he lifts it
    if (P.gi >= 5 && a >= 190) { var vt = Math.min(plen('victory') - 1, Math.floor((a - 190) / 80)); return capHold(V, id, 'victory', vt, fx, HERO.fy, null, aura, true); }
    return capHold(V, id, 'idle', tk, fx, HERO.fy, holdAng(id), aura);
  }
  function weaponSparks(V, P, t, w) { if (!w || P.gi < 6 || t < P.tStamp) return; for (var i = 0; i < 6; i++) { var cyc = (t + i * 170) % 1000, u = cyc / 1000, f = hash(i, Math.floor((t + i * 170) / 1000)), x = lerp(w.gx, w.tx, 0.3 + 0.7 * f), y = lerp(w.gy, w.ty, 0.3 + 0.7 * f) - u * 40; V.fillStyle = rgba(i % 2 ? HOT : '#FFFFFF', 1 - u); V.fillRect(s4(x), s4(y), 4, 4); } }
  function inA(P, t, d) { return eo((t - 60) / (d || 420)); }   // instruments slide in during the first ~0.4 s

  /* ======================================================================= V1 THE RANGE BAR */
  var B1 = { x0: 528, x1: 1112, y: 404, h: 32 };
  function v1(V, P, t) {
    world(V, P, t, [836, 400, 470, 300]); header(V, P, t);
    var w = captain(V, P, t); weaponSparks(V, P, t, w);
    var u = inA(P, t), dy = s4((1 - u) * 40); V.save(); V.globalAlpha = u; V.translate(0, dy);
    var pos = function (k) { var lo = POW(P.rar, 0), hi = POW(P.rar, 6); return B1.x0 + (POW(P.rar, k) - lo) / (hi - lo) * (B1.x1 - B1.x0); };
    var xAt = function (p) { var k = Math.min(5, Math.floor(p)); return lerp(pos(k), pos(k + 1), p - k); };
    txt(V, RAR[P.rar].n + ' POWER RANGE', 820, 340, 34, GREY, 'center', 1 - clamp((t - P.L0) / 200, 0, 1) + clamp((t - P.tStamp - 300) / 300, 0, 1));
    txt(V, fmt(POW(P.rar, 0)), B1.x0 - 20, B1.y + 16, 40, CREAM, 'right'); txt(V, fmt(POW(P.rar, 6)), B1.x1 + 20, B1.y + 16, 40, CREAM, 'left');
    box(V, B1.x0 - 8, B1.y - 8, B1.x1 - B1.x0 + 16, B1.h + 16, INK); box(V, B1.x0 - 4, B1.y - 4, B1.x1 - B1.x0 + 8, B1.h + 8, '#3A3448'); box(V, B1.x0, B1.y, B1.x1 - B1.x0, B1.h, FIELD);
    var p = pAt(P, t), mx = xAt(p);
    for (var k = 0; k < 6; k++) { var a0 = pos(k), a1 = Math.min(pos(k + 1), mx); if (a1 <= a0) break; var m = MAT[k + 1]; box(V, a0, B1.y, a1 - a0, B1.h, m.b); box(V, a0, B1.y, a1 - a0, 8, m.l); box(V, a0, B1.y + B1.h - 8, a1 - a0, 8, m.d); }
    if (mx > B1.x0 + 4) box(V, mx - 4, B1.y, 8, B1.h, '#FFFFFF');
    for (k = 0; k <= 6; k++) { var lx = pos(k), lt = t - litAt(P, k), lit = lt >= 0, bump = lit && lt < 160 ? -8 * Math.sin(Math.PI * lt / 160) : 0;
      box(V, lx - 2, B1.y + B1.h, 4, 12, lit ? CREAM : DIM);
      txt(V, GL[k], lx, B1.y + B1.h + 44 + s4(bump), k === 6 ? 52 : 44, lit ? (k === P.gi && t > P.tStop ? '#FFFFFF' : CREAM) : DIM);
      if (lit && lt < 300) sparks(V, lx, B1.y + B1.h / 2, lt, 6, [MAT[k].l, CREAM], 70 + k, 0.5, 300); }
    /* the marker: a needle and an arrow, with the live power above it until the seal takes its place */
    var my = B1.y - 20, la = t < P.tStop ? 1 : 1 - clamp((t - P.tStop) / 120, 0, 1);
    box(V, mx - 4, my - 8, 8, B1.h + 36, INK); box(V, mx - 2, my - 4, 4, B1.h + 28, CREAM);
    V.fillStyle = INK; V.beginPath(); V.moveTo(s4(mx) - 20, my - 28); V.lineTo(s4(mx) + 20, my - 28); V.lineTo(s4(mx), my); V.fill(); V.fillStyle = CREAM; V.beginPath(); V.moveTo(s4(mx) - 12, my - 24); V.lineTo(s4(mx) + 12, my - 24); V.lineTo(s4(mx), my - 6); V.fill();
    if (t >= P.L0 && la > 0) txt(V, fmt(lerp(POW(P.rar, Math.min(6, Math.floor(p))), POW(P.rar, Math.min(6, Math.floor(p) + 1)), p - Math.floor(p))), mx, my - 56, 44, CREAM, 'center', la);
    V.restore();
    var sh = shakeOf(P, t); V.save(); V.translate(sh[0], sh[1]);
    seal(V, P.gi, xAt(P.gi), P.gi === 6 ? 196 : 228, t, P.tStamp, { side: true, left: P.gi >= 5 });
    V.restore();
    power(V, P, t, 820, 616);
  }

  /* ======================================================================= V2 THE TEST STRIKE */
  var DUM = { x: 452, y: 668 };
  function dummy(V, t, sway, hitA, P) {
    var x0 = DUM.x, y0 = DUM.y, H = 46;
    var row = function (ay) { return s4(sway * Math.pow(clamp(ay / H, 0, 1), 1.4) * 4); };   // rows lean more toward the top
    var r = function (ax, ay, w, h, c) { box(V, x0 + ax * 4 + row(ay + h / 2), y0 - (ay + h) * 4, w * 4, h * 4, c); };
    r(-6, 0, 12, 2, '#4E3826'); r(-2, 0, 4, 40, INK); r(-1, 0, 2, 40, '#7A5A3C');
    r(-13, 30, 26, 4, INK); r(-12, 31, 24, 2, '#7A5A3C');                                                   // the crossbar
    r(-9, 14, 18, 22, INK); r(-8, 15, 16, 20, '#C9A66B'); r(-8, 15, 4, 20, '#A8844E'); r(-8, 20, 16, 2, '#7A5A3C'); r(-8, 29, 16, 2, '#7A5A3C');   // the straw body, rope bands
    r(-6, 36, 12, 11, INK); r(-5, 37, 10, 9, '#D8B880'); r(-5, 37, 3, 9, '#B8945E');                          // the head
    r(-2, 40, 1, 1, '#8A2A2A'); r(1, 40, 1, 1, '#8A2A2A'); r(-1, 41, 2, 1, '#8A2A2A'); r(-2, 42, 1, 1, '#8A2A2A'); r(1, 42, 1, 1, '#8A2A2A');   // a painted X
    if (hitA >= 0 && hitA < 700) for (var i = 0; i < 14; i++) { var an = -0.5 + hash(i, 4) * 1.6 - 0.8, v = 0.5 + hash(i, 6), d = eo(hitA / 700) * 160 * v; V.fillStyle = rgba(i % 2 ? '#E8C890' : '#C9A66B', 1 - hitA / 700); V.fillRect(s4(x0 + Math.cos(an) * d + 20), s4(y0 - 100 + Math.sin(an) * d + 90 * Math.pow(hitA / 700, 2)), 8, 4); }
  }
  function v2(V, P, t) {
    world(V, P, t, [820, 360, 480, 320]); header(V, P, t);
    var th = P.L0 - 60, a0 = 180, per = (th - a0) / Math.max(1, HIT_TICK), w;
    /* he steps in and strikes, then settles back to the hold */
    if (t >= a0 && t < th + 4 * per) { var tk = Math.min(plen('attack') - 1, Math.floor((t - a0) / per)); w = captain(V, P, t, { anim: 'attack', tick: tk, fx: HERO.fx + 60 }); }
    else w = captain(V, P, t, { fx: t < a0 ? HERO.fx + s4(60 * eo(t / a0)) : HERO.fx + 60 });
    weaponSparks(V, P, t, w);
    /* the dummy: rocked by the strike, and jolted again by each letter the count passes */
    var sway = 0, ha = t - th; if (ha >= 0) sway += 4 * Math.exp(-ha / 380) * Math.sin(ha / 70);
    for (var k = 1; k <= P.gi; k++) { var la = t - litAt(P, k); if (la >= 0) sway += (1 + k * 0.4) * Math.exp(-la / 260) * Math.sin(la / 55); }
    if (P.gi === 6) { var sa = t - P.tStop; if (sa >= 0) sway += 6 * Math.exp(-sa / 500) * Math.sin(sa / 80); }
    dummy(V, t, sway, ha, P);
    if (ha >= 0 && ha < 260) { ring(V, DUM.x - 10, DUM.y - 130, 20 + eo(ha / 260) * 70, 1, CREAM, 1 - ha / 260); }
    /* the count and the bar beside it */
    var u = inA(P, t), p = pAt(P, t), BX = 1168, BY0 = 612, BY1 = 136, yAt = function (q) { return lerp(BY0, BY1, q / 6); };
    V.save(); V.globalAlpha = u;
    box(V, BX - 16, BY1 - 8, 56, BY0 - BY1 + 16, INK); box(V, BX - 12, BY1 - 4, 48, BY0 - BY1 + 8, '#3A3448'); box(V, BX - 8, BY1, 40, BY0 - BY1, FIELD);
    for (k = 0; k < 6; k++) { var b0 = yAt(k), b1 = Math.max(yAt(k + 1), yAt(p)); if (b1 >= b0 || t < P.L0) break; var m = MAT[k + 1]; box(V, BX - 8, b1, 40, b0 - b1, m.b); box(V, BX - 8, b1, 8, b0 - b1, m.l); box(V, BX + 24, b1, 8, b0 - b1, m.d); }
    if (t >= P.L0) box(V, BX - 8, yAt(p) - 4, 40, 8, '#FFFFFF');
    for (k = 0; k <= 6; k++) { var lt = t - litAt(P, k), lit = lt >= 0, bump = lit && lt < 160 ? 8 * Math.sin(Math.PI * lt / 160) : 0; txt(V, GL[k], BX + 64 + s4(bump), yAt(k), k === 6 ? 50 : 42, lit ? CREAM : DIM); box(V, BX + 32, yAt(k) - 2, 12, 4, lit ? CREAM : DIM); }
    V.restore();
    if (t >= th) {
      var live = t < P.tStop ? lerp(0, POW(P.rar, Math.min(6, Math.floor(p))), 1) : P.pow; if (t < P.tStop) { var f = Math.floor(p); live = f >= 6 ? POW(P.rar, 6) : lerp(POW(P.rar, f), POW(P.rar, f + 1), p - f); if (t < P.L0) live = lerp(0, POW(P.rar, 0), eo((t - th) / 60)); }
      if (t >= P.tReach || t >= P.tStop) live = P.pow;
      var lift = s4(-24 * eo(ha / 300)), tr = t > P.tReach && t < P.tStop && P.gi < 6 ? s4(Math.sin(t / 30) * 4 * (pAt(P, t) - P.gi) / 0.42) : 0; power(V, P, t, 700 + tr, 330 + lift, { live: live });
    }
    var sh = shakeOf(P, t); V.save(); V.translate(sh[0], sh[1]); seal(V, P.gi, 996, 316, t, P.tStamp); V.restore();
  }

  /* ======================================================================= V3 THE SHIP'S BELL */
  var COL = { x: 420, base: 640, y0: 584, dy: 68, bell: 118 };
  function v3(V, P, t) {
    world(V, P, t, [620, 380, 520, 340]); header(V, P, t);
    var yAt = function (q) { return COL.y0 - q * COL.dy; }, p = pAt(P, t), u = inA(P, t);
    /* the post, the plaques, the bell */
    box(V, COL.x - 16, COL.bell - 20, 32, COL.base - COL.bell + 28, INK); box(V, COL.x - 12, COL.bell - 16, 24, COL.base - COL.bell + 20, '#7A5A3C'); box(V, COL.x - 12, COL.bell - 16, 8, COL.base - COL.bell + 20, '#9E7C58'); box(V, COL.x + 4, COL.bell - 16, 8, COL.base - COL.bell + 20, '#5A4028');
    box(V, COL.x - 48, COL.bell - 36, 96, 20, INK); box(V, COL.x - 44, COL.bell - 32, 88, 12, '#5A4028');
    for (var k = 0; k <= 6; k++) { var lt = t - litAt(P, k), lit = lt >= 0 && t >= P.L0, y = yAt(k), bump = lit && lt < 160 ? 8 * Math.sin(Math.PI * lt / 160) : 0;
      box(V, COL.x + 16, y - 20, 60, 40, INK); box(V, COL.x + 16, y - 16, 56, 32, lit ? MAT[k].b : '#3A3448'); box(V, COL.x + 16, y - 16, 56, 8, lit ? MAT[k].l : '#4A4458'); box(V, COL.x + 16, y + 8, 56, 8, lit ? MAT[k].d : '#2A2438');
      txt(V, GL[k], COL.x + 112 + s4(bump), y, k === 6 ? 60 : 50, lit ? CREAM : DIM);
      if (lit && lt < 320) sparks(V, COL.x + 34, y, lt, 6, [MAT[k].l, CREAM], 90 + k, 0.5, 320); }
    /* the bell (it swings and its rings spread when S strikes it) */
    var ba = P.gi === 6 ? t - P.tStop : -1, swing = ba >= 0 ? 3 * Math.exp(-ba / 700) * Math.sin(ba / 90) : 0;
    var bell = function (ax, ay, w, h, c) { var off = s4(swing * (ay / 18) * 4); box(V, COL.x + ax * 4 + off, COL.bell - 20 + ay * 4, w * 4, h * 4, c); };
    bell(-1, 0, 2, 2, INK); bell(-4, 2, 8, 2, INK); bell(-5, 4, 10, 8, INK); bell(-7, 12, 14, 4, INK); bell(-3, 3, 6, 2, '#C8962E'); bell(-4, 5, 8, 7, '#C8962E'); bell(-6, 12, 12, 3, '#E0B048'); bell(-4, 5, 2, 7, '#F0D078'); bell(-1, 16, 2, 2, '#5A3A10');
    if (ba >= 0) for (var q = 0; q < 3; q++) { var ra = ba - q * 260; if (ra > 0 && ra < 900) ring(V, COL.x, COL.bell + 10, 40 + eo(ra / 900) * 200, 0.7, HOT, 0.8 * (1 - ra / 900)); }
    /* the puck: an iron collar on the post */
    var py = yAt(Math.min(p, 6.35)); if (P.gi === 6 && t >= P.tStop) py = yAt(6.35);
    box(V, COL.x - 32, py - 12, 64, 24, INK); box(V, COL.x - 28, py - 8, 56, 16, '#686C76'); box(V, COL.x - 28, py - 8, 56, 4, '#90949E');
    var vel = Math.abs(pAt(P, t) - pAt(P, t - 33)); if (vel > 0.03) for (var s = 1; s <= 3; s++) box(V, COL.x - 24, py + (pAt(P, t) > pAt(P, t - 33) ? 1 : -1) * (12 + s * 10), 48, 4, rgba(CREAM, 0.5 - s * 0.14));
    /* the strike plate at the foot of the post, and the captain hammering it */
    box(V, COL.x - 72, COL.base - 4, 144, 32, INK); box(V, COL.x - 68, COL.base, 136, 20, '#5C6068'); box(V, COL.x - 68, COL.base, 136, 4, '#80848E');
    var a0 = 200, per = (P.L0 - 60 - a0) / 4, w;
    if (t >= a0 && t < P.L0 + 240) { var tk = Math.min(plen('downslash') - 1, Math.max(0, Math.floor((t - a0) / per))); w = captain(V, P, t, { anim: 'downslash', tick: tk, fx: 260 }); }
    else w = captain(V, P, t, { fx: 260 });
    weaponSparks(V, P, t, w);
    var ia = t - (P.L0 - 40); if (ia >= 0 && ia < 400) { ring(V, COL.x, COL.base + 8, 30 + eo(ia / 400) * 120, 0.3, CREAM, 1 - ia / 400); sparks(V, COL.x - 20, COL.base, ia, 10, [CREAM, '#FFC440'], 31, 0.8, 400); }
    /* the seal stamps at the peak, beside the post; the power on the right */
    var sh = shakeOf(P, t); V.save(); V.translate(sh[0], sh[1]); seal(V, P.gi, 680, P.gi === 6 ? yAt(6) + 30 : clamp(yAt(P.gi), 220, 560), t, P.tStamp); V.restore();
    power(V, P, t, 960, 420);
    V.globalAlpha = 1; if (u < 1) {}
  }

  /* ======================================================================= V4 THE LETTER AND THE NUMBER */
  var DR = { x: 520, y: 290, w: 184, h: 200 };
  function v4(V, P, t) {
    world(V, P, t, [760, 380, 520, 330]); header(V, P, t);
    var w = captain(V, P, t); weaponSparks(V, P, t, w);
    var p = pAt(P, t), u = inA(P, t), x0 = DR.x - DR.w / 2, y0 = DR.y - DR.h / 2, BW = 360, bx = DR.x + DR.w / 2 + 28;
    var sa = t - P.tStamp, drumA = sa < 0 ? 1 : 1 - clamp(sa / 140, 0, 1);
    V.save(); V.globalAlpha = u;
    /* two windows: the letter drum and the bonus drum; they roll together, slowing down */
    [[x0, DR.w], [bx, BW]].forEach(function (q) { box(V, q[0] - 12, y0 - 12, q[1] + 24, DR.h + 24, INK); box(V, q[0] - 8, y0 - 8, q[1] + 16, DR.h + 16, '#686C76'); box(V, q[0] - 8, y0 - 8, q[1] + 16, 4, '#90949E'); box(V, q[0], y0, q[1], DR.h, FIELD); });
    V.save(); V.beginPath(); V.rect(x0, y0, DR.w, DR.h); V.rect(bx, y0, BW, DR.h); V.clip();
    for (var k = Math.max(0, Math.floor(p) - 1); k <= Math.min(6, Math.floor(p) + 2); k++) {
      var yy = DR.y + (p - k) * 150, near = 1 - Math.min(1, Math.abs(p - k)), col = near > 0.6 ? CREAM : DIM, stop = t >= P.tStop && k === P.gi;
      if (!(stop && sa >= 0)) txt(V, GL[k], DR.x, s4(yy), k === 6 ? 150 : 132, stop ? '#FFFFFF' : col, 'center', k === P.gi && sa >= 0 ? drumA : 1);
      txt(V, k === 0 ? 'BASE' : '+' + PCT(k) + '%', bx + 28, s4(yy) - 14, 92, stop ? (k ? UP : CREAM) : near > 0.6 ? CREAM : DIM, 'left');
      txt(V, k === 0 ? 'POWER' : 'DMG vs F', bx + 32, s4(yy) + 58, 32, stop ? (k ? UP : GREY) : DIM, 'left');
    }
    V.restore();
    box(V, x0, y0, DR.w, 8, 'rgba(5,3,10,0.6)'); box(V, x0, y0 + DR.h - 8, DR.w, 8, 'rgba(5,3,10,0.6)'); box(V, bx, y0, BW, 8, 'rgba(5,3,10,0.6)'); box(V, bx, y0 + DR.h - 8, BW, 8, 'rgba(5,3,10,0.6)');
    /* the ticks: a notch lights under the drum for each letter passed */
    for (k = 0; k <= 6; k++) { var lt = t - litAt(P, k), lit = lt >= 0 && t >= P.L0; box(V, x0 + 4 + k * 26, y0 + DR.h + 20, 20, 8, lit ? MAT[k].l : '#3A3448'); }
    V.restore();
    var sh = shakeOf(P, t); V.save(); V.translate(sh[0], sh[1]); seal(V, P.gi, DR.x, DR.y, t, P.tStamp, { noOdds: true }); V.restore();
    if (sa > 260) txt(V, '1 in ' + R(100 / GODDS[P.gi]), DR.x, y0 + DR.h + 64, 30, P.gi >= 5 ? CREAM : GREY, 'center', eo((sa - 260) / 300));
    /* the comparison: the same weapon at F (or, for an F, what an S would be) against yours */
    var ca = t - (P.tStamp + 300); if (ca >= 0) {
      var other = P.gi === 0 ? 6 : 0, cu = eo(ca / 300), cy = 588 + s4((1 - cu) * 24);
      txt(V, 'THE SAME ' + RAR[P.rar].n + ' AT ' + GL[other], 470, cy - 46, 32, GREY, 'left', cu);
      txt(V, fmt(POW(P.rar, other)), 470, cy + 14, 72, GREY, 'left', cu);
      txt(V, P.gi === 0 ? '>' : '<', 742, cy + 4, 72, DIM, 'center', cu);
      power(V, P, t, 800, cy + 4, { align: 'left', noPct: true });
      if (P.gi > 0 && t > P.tNum + 420) txt(V, '+' + fmt(P.pow - POW(P.rar, 0)), 1240, cy + 70, 40, UP, 'right', eo((t - P.tNum - 420) / 260));
    }
  }

  /* ======================================================================= V5 THE TEMPER: the blade itself is the meter */
  var BL = { gx: 372, gy: 330, len: 560 };
  function bladeDef(id, len) { return copyAt(id, Math.round(len / K4 / wlen(id) * 4) / 4); }
  function v5(V, P, t) {
    world(V, P, t, [700, 360, 560, 300]); header(V, P, t);
    var id = RAR[P.rar].id, big = bladeDef(id, BL.len), Lb = wlen(id) * kOf(big) * K4, p = pAt(P, t);
    var tk = Math.floor(t / 110) % plen('idle'), g0 = gripOf('idle', tk), hx = HERO.fx + g0.dx * K4, hy = HERO.fy + g0.dy * K4;
    var FLY0 = 80, FLY = 620, fu = clamp((t - FLY0) / FLY, 0, 1);
    var fracOf = function (q) { return 0.26 + 0.74 * q / 6; };   // F sits where the blade leaves the guard, S at the tip
    if (fu < 1) {   /* the blade leaves his hand and turns into the close-up; its art is redrawn at each size (the pixel stays 4 px) */
      drawCap(V, 'idle', tk, HERO.fx, HERO.fy);
      var e = eo(fu), k0 = kOf(heldDef(id)), k1 = kOf(big), kk = Math.round(lerp(k0, k1, e) * 4) / 4, d = copyAt(id, kk);
      wGrip(V, d, q64(lerp(holdAng(id), 90, e)), lerp(hx, BL.gx, e), lerp(hy, BL.gy, e) - Math.sin(Math.PI * fu) * 60, null);
      return;
    }
    drawCap(V, 'idle', tk, HERO.fx, HERO.fy);
    var bob = s4(Math.sin((t - FLY0 - FLY) / 500) * 4), gy = BL.gy + bob, front = BL.gx + Lb * fracOf(p);
    /* the F line: where the same blade at F would stop (stays as the comparison) */
    var fx = BL.gx + Lb * fracOf(0);
    if (P.gi === 6 && t > P.tStop) { var hs = M4.silW(big, 90, 0, 0, false, HOT), ga = eo((t - P.tStop) / 300) * (0.5 + 0.15 * Math.sin(t / 240)); V.save(); V.globalAlpha = ga; [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { V.drawImage(hs.c, R(BL.gx - hs.ox * K4 + v[0] * 8), R(gy - hs.oy * K4 + v[1] * 8), hs.c.width * K4, hs.c.height * K4); }); V.restore(); }
    wGrip(V, big, 90, BL.gx, gy, null);
    /* the temper: the blade's silhouette fills from the guard to the stop, each band in its grade's material, a white-hot front */
    if (t >= P.L0 - 100) {
      var sl = function (col) { return M4.silW(big, 90, 0, 0, false, col); };
      V.save(); V.imageSmoothingEnabled = false;
      for (var k = 0; k < 6; k++) { var a0 = BL.gx + Lb * (k === 0 ? 0.12 : fracOf(k)), a1 = Math.min(BL.gx + Lb * fracOf(k + 1), front); if (a1 <= a0) break; var s = sl(MAT[k + 1].b);
        V.save(); V.beginPath(); V.rect(s4(a0), 0, s4(a1 - a0), 720); V.clip(); V.globalAlpha = 0.88; V.drawImage(s.c, R(BL.gx - s.ox * K4), R(gy - s.oy * K4), s.c.width * K4, s.c.height * K4); V.restore(); }
      var s3 = sl(HOT); V.save(); V.beginPath(); V.rect(s4(front) - 28, 0, 24, 720); V.clip(); V.globalAlpha = 0.5; V.drawImage(s3.c, R(BL.gx - s3.ox * K4), R(gy - s3.oy * K4), s3.c.width * K4, s3.c.height * K4); V.restore();
      var s2 = sl('#FFFFFF'); V.save(); V.beginPath(); V.rect(s4(front) - 4, 0, 12, 720); V.clip(); V.globalAlpha = 1; V.drawImage(s2.c, R(BL.gx - s2.ox * K4), R(gy - s2.oy * K4), s2.c.width * K4, s2.c.height * K4); V.restore();
      V.restore();
    }
    if (t >= P.L0 && t < P.tStop + 200) for (var q = 0; q < 5; q++) { var ph = (t / 260 + q / 5) % 1, sx = front + ph * 40, sy2 = gy + (hash(q, Math.floor(t / 260 + q / 5)) - 0.5) * 40 - ph * 30; V.fillStyle = rgba(q % 2 ? HOT : '#FFFFFF', 1 - ph); V.fillRect(s4(sx), s4(sy2), 4, 4); }   // the front sheds sparks while it moves
    /* the notches under the blade */
    var NY = BL.gy + 92, u = inA(P, t, 300);
    V.save(); V.globalAlpha = u;
    box(V, BL.gx + Lb * fracOf(0) - 8, NY - 28, Lb * (fracOf(6) - fracOf(0)) + 16, 8, INK); box(V, BL.gx + Lb * fracOf(0) - 4, NY - 26, Lb * (fracOf(6) - fracOf(0)) + 8, 4, '#3A3448');
    for (k = 0; k <= 6; k++) { var lx = BL.gx + Lb * fracOf(k), lt = t - litAt(P, k), lit = lt >= 0 && t >= P.L0, bump = lit && lt < 160 ? -8 * Math.sin(Math.PI * lt / 160) : 0;
      box(V, lx - 4, NY - 36, 8, 24, lit ? MAT[k].l : DIM); txt(V, GL[k], lx, NY + 16 + s4(bump), k === 6 ? 50 : 42, lit ? CREAM : DIM);
      if (lit && lt < 300) sparks(V, lx, gy, lt, 7, [MAT[k].l, CREAM], 120 + k, 0.6, 300); }
    V.restore();
    if (P.gi > 0 && t > P.tStamp + 300) { var fa = eo((t - P.tStamp - 300) / 300); box(V, fx - 2, gy - 72, 4, 144, rgba(GREY, fa)); txt(V, 'AT F: ' + fmt(POW(P.rar, 0)), fx, gy - 96, 32, GREY, 'center', fa); }
    var sh = shakeOf(P, t); V.save(); V.translate(sh[0], sh[1]); seal(V, P.gi, clamp(BL.gx + Lb * fracOf(P.gi), 520, 1060), 186, t, P.tStamp); V.restore();
    power(V, P, t, 760, 584);
  }

  /* ------------------------------------------------ the frame, the page */
  var DRAW = [null, v1, v2, v3, v4, v5];
  function frame(V, P, t) {
    V.save(); V.imageSmoothingEnabled = false; V.clearRect(0, 0, 1280, 720);
    try { DRAW[P.v](V, P, t); } catch (e) { ERR.push(String(e && e.stack || e)); }
    V.restore();
  }
  var V = null, P = null, t0 = 0, live = false, seekT = null;
  function now() { return seekT !== null ? seekT : performance.now() - t0; }
  function loop() { if (!live) return; frame(V, P, now()); requestAnimationFrame(loop); }
  function go() { P = plan(ST.v, ST.g, ST.rar); window.GRADE.plan = P; window.GRADE.T = P.T; marks(); seekT = null; t0 = performance.now(); if (!live) { live = true; requestAnimationFrame(loop); } }
  function marks() { document.querySelectorAll('#bar .v').forEach(function (b) { b.classList.toggle('on', +b.dataset.v === ST.v); }); document.querySelectorAll('#bar .g').forEach(function (b) { b.classList.toggle('on', b.dataset.g === ST.g); }); document.querySelectorAll('#bar .r').forEach(function (b) { b.classList.toggle('on', b.dataset.r === ST.rar); }); }
  window.GRADE = {
    ready: false, plan: null, T: 0, errors: function () { return ERR.slice(); },
    t: function () { return now(); },
    seek: function (ms, o) { if (o) { for (var k in o) ST[k] = o[k]; P = plan(ST.v, ST.g, ST.rar); window.GRADE.plan = P; window.GRADE.T = P.T; marks(); } live = false; seekT = ms; frame(V, P, ms); return P.T; },
    play: function (o) { if (o) for (var k in o) ST[k] = o[k]; go(); },
    planOf: plan
  };
  function boot() {
    E = window.DJ; M4 = window.M4; if (!E || !M4 || !window.M4ART || !window.PEOPLE) { ERR.push('GRADE needs PEOPLE, DJ, M4, M4ART'); return; }
    V = document.getElementById('view').getContext('2d');
    document.querySelectorAll('#bar .v').forEach(function (b) { b.onclick = function () { ST.v = +b.dataset.v; go(); }; });
    document.querySelectorAll('#bar .g').forEach(function (b) { b.onclick = function () { ST.g = b.dataset.g; go(); }; });
    document.querySelectorAll('#bar .r').forEach(function (b) { b.onclick = function () { ST.rar = b.dataset.r; go(); }; });
    document.getElementById('replay').onclick = go; document.getElementById('view').onclick = go;
    window.PEOPLE.ready(function () {
      var fin = function () { (document.fonts ? document.fonts.load('40px "Jersey 25"') : Promise.resolve()).then(function () {
        /* the strike tick: where his weapon hand reaches furthest forward in the attack */
        var best = -1e9; for (var k = 0; k < plen('attack'); k++) { var g = gripOf('attack', k); if (g.dx > best) { best = g.dx; HIT_TICK = k; } }
        LEAD[2] = 180 + Math.max(3, HIT_TICK) * 80 + 60;
        document.getElementById('loading').style.display = 'none'; window.GRADE.ready = true; if (!/nostart/.test(location.search)) go(); else { P = plan(ST.v, ST.g, ST.rar); window.GRADE.plan = P; window.GRADE.T = P.T; marks(); } }); };
      var go2 = function () { M4.warm(function () { var n = 0; ['sky', 'ship', 'us', 'deck'].forEach(function (k) { var im = IMG[k]; if (im.complete && im.naturalWidth) n++; else im.addEventListener('load', function () { if (++n === 4) fin(); }); }); if (n === 4) fin(); }); };
      if (E.ready) go2(); else E.boot(go2);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
