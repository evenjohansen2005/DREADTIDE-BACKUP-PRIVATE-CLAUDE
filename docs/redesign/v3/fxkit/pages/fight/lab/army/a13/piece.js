/* a13 THE WEAPON AND THE END (army round 1, Opus 5.5 soldier a13, 2026-12-16).
   One reveal ending, start to "choose": the lid, the silhouette, the ignite, the catch, THE TEMPER, the hero pose, the end card.
   Every shot is drawn into ONE low-res art canvas and scaled by a whole number (4 px, or 6 px for the hero shot), so each frame has one pixel size.
   URL knobs: ?tier=MYTHICAL|LEGENDARY|CALAMITY &g=F..S  (default MYTHICAL, S). Every frame is a pure function of (tier, grade, t). */
(function () {
  'use strict';
  var R = Math.round, PI2 = Math.PI * 2, D2R = Math.PI / 180;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function sm(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) / 4294967296; }
  function fmt(n) { return String(R(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + clamp(a, 0, 1).toFixed(3) + ')'; }

  /* ------------------------------------------------ knobs */
  var Q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) Q[p[0]] = decodeURIComponent(p[1] || ''); });
  var GL = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
  var GMUL = [0.8, 0.9, 1, 1.1, 1.25, 1.4, 1.7], GP = [0.15, 0.20, 0.22, 0.20, 0.13, 0.075, 0.025];    // finale2 multipliers, chain-sim GRADE_P
  var TIERS = {
    LEGENDARY: { n: 'LEGENDARY', p: 0.028160, base: 1100, id: 'lighthouse', name: 'LIGHTHOUSE LANCE', c: '#FFD23C', hi: '#FFF0B0', mid: '#FFB020', lo: '#8A4A08', ink: '#1A0E04',
      ramp: ['#120A10', '#3A1E1A', '#7A4422', '#C8782E', '#F4B850', '#FFE6A0'], k: 1.9 },
    MYTHICAL: { n: 'MYTHICAL', p: 0.005933, base: 2900, id: 'starforge', name: 'STARFORGE BLADE', c: '#FF2E63', hi: '#FFD0DC', mid: '#FF5A7A', lo: '#8A1030', ink: '#0A0410',
      ramp: ['#08030C', '#22061A', '#4A0C24', '#8A1630', '#D2304A', '#FF7A86'], k: 2.6 },
    CALAMITY: { n: 'CALAMITY', p: 0.000127, base: 7400, id: 'worldanchor', name: 'THE WORLD ANCHOR', c: '#19D3C5', hi: '#E8FFF9', mid: '#5AE8DA', lo: '#0B4A5A', ink: '#050814',
      ramp: ['#03050E', '#0B1026', '#0E2440', '#11506A', '#19A6A8', '#9AF4E8'], k: 1.0 }
  };
  var TI = TIERS[(Q.tier || '').toUpperCase()] || TIERS.MYTHICAL, GI = Math.max(0, GL.indexOf((Q.g || 'S').toUpperCase())); if (GL.indexOf((Q.g || 'S').toUpperCase()) < 0) GI = 6;
  var YOURS = 1580;                                                     // the power of the weapon he holds now (a placeholder)
  function POW(gi) { return R(TI.base * GMUL[gi] / 10) * 10; }
  var ONE_IN = R(1 / (TI.p * GP[GI]));                                  // honest: P(this rarity) x P(this grade), from tools/chain-sim.py
  var CREAM = '#F4ECD8', INK = '#140C1C', DIM = '#4A4058', UP = '#5CE06A', HOT = '#FFF4D8';
  /* the grade seal's materials (the language he liked in v5) */
  var MAT = [['#7A5A3C', '#9E7C58', '#4E3826'], ['#94704A', '#BC9870', '#5E442C'], ['#5C6068', '#80848E', '#3A3D44'], ['#686C76', '#90949E', '#40434C'],
    ['#8C98A8', '#C4CED8', '#5A6474'], ['#C4CCD4', '#F0F4F8', '#8890A0'], ['#F4EEE2', '#FFFDF6', '#C0B8B0']];

  /* ------------------------------------------------ THE PLAN (ms). Built once from the grade, so a lower grade is the same film up to its stop. */
  var T = {};
  (function () {
    T.strain = 700; T.inhale = 1700; T.blast = 1950; T.rise0 = 2250; T.rise1 = 3650; T.ign0 = 4450; T.ign1 = 4950; T.turn = 5350; T.drop = 5600; T.cut1 = 5800;
    T.catchT = 5900; T.fly0 = 7300; T.fly1 = 8250; T.L0 = 8550;
    var SURGE = [260, 260, 280, 320, 440, 760], PAUSE = [0, 90, 90, 110, 170, 280, 0];
    T.reach = [T.L0]; T.leave = [T.L0 + 120];
    for (var i = 0; i < 6; i++) { T.reach.push(T.leave[i] + SURGE[i]); T.leave.push(T.reach[i + 1] + PAUSE[i + 1]); }
    T.SURGE = SURGE;
    T.res = GI === 6 ? T.reach[6] : T.leave[GI] + 120;                    // the resolve: at S the arrival is the burst; below S the front rests, then cools
    T.quench = T.res + (GI === 6 ? 900 : 350);
    T.hero = T.quench + 1100;                                             // cut to the hero pose
    T.word = T.hero + 350; T.name = T.word + 400; T.seal = T.name + 400; T.pow0 = T.seal + 350; T.pow1 = T.pow0 + 1200; T.vs = T.pow1 + 150;
    T.odds0 = T.vs + 400; T.odds1 = T.odds0 + 1500; T.btn = T.odds1 + 450; T.end = T.btn + 3800;
  })();

  /* ------------------------------------------------ canvases */
  var A4 = document.createElement('canvas'); A4.width = 320; A4.height = 180; var g4 = A4.getContext('2d');
  var A6 = document.createElement('canvas'); A6.width = 214; A6.height = 120; var g6 = A6.getContext('2d');
  var SKY = null, FG = null, CH = {}, PX = {}, ok = false, ERR = [];

  function px(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(R(x), R(y), R(w), R(h)); }
  function disc(g, cx, cy, r, col) { g.fillStyle = col; for (var y = -r; y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y + r * 0.8)); g.fillRect(R(cx - w), R(cy + y), w * 2 + 1, 1); } }
  function ringE(g, cx, cy, rx, ry, col, th) { g.fillStyle = col; var n = Math.max(24, R(rx * 3)); for (var q = 0; q < n; q++) { var a = q / n * PI2; g.fillRect(R(cx + Math.cos(a) * rx), R(cy + Math.sin(a) * ry), th || 1, th || 1); } }
  /* a pixel line (bresenham) */
  function line(g, x0, y0, x1, y1, col, w) { x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1); w = w || 1; g.fillStyle = col; var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, o = Math.floor(w / 2);
    for (var n = 0; n < 2000; n++) { g.fillRect(x0 - o, y0 - o, w, w); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }

  /* recolour the deck into the tier's night: luminance -> the tier ramp (baked once) */
  function bakeWorld() {
    var lay = function (names) { var c = document.createElement('canvas'); c.width = 640; c.height = 360; var g = c.getContext('2d'); names.forEach(function (n) { var im = STAGE.img('deck-' + n); if (im && im.width) g.drawImage(im, 0, 0); }); return c; };
    var rec = function (c, sky) { var g = c.getContext('2d'), d = g.getImageData(0, 0, 640, 360), a = d.data, r0 = TI.ramp.map(function (h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }), rp = [];
      for (var z = 0; z < 12; z++) { var f = z / 11 * (r0.length - 1), i0 = Math.floor(f), i1 = Math.min(r0.length - 1, i0 + 1), w = f - i0; rp.push([R(lerp(r0[i0][0], r0[i1][0], w)), R(lerp(r0[i0][1], r0[i1][1], w)), R(lerp(r0[i0][2], r0[i1][2], w))]); }
      for (var i = 0; i < a.length; i += 4) { if (a[i + 3] < 8) continue; var L = (0.3 * a[i] + 0.55 * a[i + 1] + 0.15 * a[i + 2]) / 255; L = sky ? L * 0.85 : Math.pow(L, 0.95) * 0.97; var k = Math.min(rp.length - 1, Math.floor(L * rp.length)); a[i] = rp[k][0]; a[i + 1] = rp[k][1]; a[i + 2] = rp[k][2]; }
      g.putImageData(d, 0, 0); return c; };
    SKY = rec(lay(['sky']), true); FG = rec(lay(['ship', 'deck', 'us']), false);
  }
  /* the chest of this tier, split into a body and a lid (the lid without its baked rays) */
  function bakeChest() {
    var rung = TI.n === 'LEGENDARY' ? 5 : TI.n === 'MYTHICAL' ? 6 : 7, im = STAGE.chest('r2a', rung), w = im.width, h = im.height, seam = { 5: 58, 6: 59, 7: 60 }[rung];
    var mk = function () { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    var full = mk(); full.getContext('2d').drawImage(im, 0, 0);
    var d = full.getContext('2d').getImageData(0, 0, w, h).data;
    /* find the chest box (the widest run of dark outline in the body rows) */
    var x0 = w, x1 = 0; for (var y = seam + 4; y < h - 4; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; if (d[o + 3] > 200 && d[o] + d[o + 1] + d[o + 2] < 140) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } }
    var body = mk(), lid = mk(), sil = mk(), bg = body.getContext('2d'), lg = lid.getContext('2d'), sg = sil.getContext('2d'), cx = (x0 + x1) / 2;
    var lidTop = seam; for (y = 0; y < seam; y++) { var cnt = 0; for (x = x0; x <= x1; x++) { o = (y * w + x) * 4; if (d[o + 3] > 200 && d[o] + d[o + 1] + d[o + 2] < 140) cnt++; } if (cnt > (x1 - x0) * 0.6) { lidTop = y; break; } }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { o = (y * w + x) * 4; if (d[o + 3] < 128) continue; var col = 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')';
      sg.fillStyle = '#000'; sg.fillRect(x, y, 1, 1);
      if (y >= seam) { bg.fillStyle = col; bg.fillRect(x, y, 1, 1); }
      else if ((y >= lidTop - 1 && x >= x0 - 1 && x <= x1 + 1) || (y >= lidTop - 22 && Math.abs(x - cx) < (x1 - x0) * 0.2)) { lg.fillStyle = col; lg.fillRect(x, y, 1, 1); } }
    CH = { full: full, body: body, lid: lid, sil: sil, w: w, h: h, seam: seam, x0: x0, x1: x1, lidTop: lidTop };
  }
  /* weapons: copies of the m4 art at any size; every size is rasterised natively (never scaled) */
  var COP = {};
  function wdef(k) { var key = TI.id + '@' + k; if (COP[key]) return COP[key]; var d = M4ART[TI.id], o = {}; for (var q in d) o[q] = d[q]; o.id = d.id + '_a13_' + R(k * 100); o.k = k; return (COP[key] = o); }
  function q64(a) { a = ((a % 360) + 360) % 360; return R(a / 5.625) * 5.625 % 360; }
  function wlen(k) { var d = M4ART[TI.id]; return (d.lenAt ? d.lenAt(0) : d.len) * k; }
  var FR = TI.n === 'MYTHICAL' ? 1 : 0;                                  // the starforge's own heat state: MYTHICAL wakes it red-hot
  function wr(k, ang, fr) { return M4.raster(wdef(k), q64(ang), 0, fr === undefined ? FR : fr, false); }
  function wsil(k, ang, col, fr) { return M4.silW(wdef(k), q64(ang), 0, fr === undefined ? FR : fr, false, col); }
  function blit(g, r, gx, gy, a) { if (a !== undefined) g.globalAlpha = a; g.drawImage(r.c, R(gx - r.ox), R(gy - r.oy)); g.globalAlpha = 1; }
  /* the weapon by its centre (so it spins about its middle) */
  function gripFromCentre(k, ang, cx, cy) { var L = wlen(k), a = q64(ang) * D2R; return { x: cx - Math.sin(a) * L / 2, y: cy + Math.cos(a) * L / 2 }; }
  /* the pixels of the weapon at one angle, with their distance along the blade (for the tip-first ignite); baked once */
  function wpix(k, ang, fr) {
    var key = k + '|' + ang + '|' + fr; if (PX[key]) return PX[key]; var r = wr(k, ang, fr), w = r.c.width, h = r.c.height, d = r.c.getContext('2d').getImageData(0, 0, w, h).data, a = q64(ang) * D2R, ex = Math.sin(a), ey = -Math.cos(a), out = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var o = (y * w + x) * 4; if (d[o + 3] < 128) continue; out.push({ x: x - r.ox, y: y - r.oy, u: (x - r.ox) * ex + (y - r.oy) * ey, c: 'rgb(' + d[o] + ',' + d[o + 1] + ',' + d[o + 2] + ')' }); }
    return (PX[key] = out);
  }
  /* the captain (dojo sprite, 1 art px) and his grip */
  function capSpr(anim, tick) { return DJ.spr(DJ.hero, anim, tick, false, '#010101', '', 1); }
  function grip(anim, tick) { return M4.grip(anim, tick, false) || { dx: 0, dy: -46, ang: 0 }; }
  /* the grade seal, baked per grade at art size (one pixel = the shot's pixel) */
  var SEALS = {};
  function sealArt(gi) {
    if (SEALS[gi]) return SEALS[gi]; var Rr = [8, 8, 9, 9, 10, 11, 13][gi], spike = gi === 6 ? 5 : gi === 5 ? 2 : 0, S2 = (Rr + spike + 2) * 2 + 1, c = document.createElement('canvas'); c.width = c.height = S2; var g = c.getContext('2d'), m = MAT[gi], cc = (S2 - 1) / 2;
    for (var y = 0; y < S2; y++) for (var x = 0; x < S2; x++) { var dx = x - cc, dy = y - cc, dd = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx), rr = Rr;
      if (spike) { var f = Math.abs(((an / PI2 * 8) % 1 + 1) % 1 - 0.5) * 2; rr = Rr + spike * Math.pow(Math.max(0, 1 - f * 1.6), 1.2); }
      if (gi <= 1) rr += (hash(R(an * 9), 3) - 0.5) * 1.6;                  // driftwood: a rough edge
      if (dd > rr + 1) continue; var col = dd > rr ? INK : (dx + dy < -rr * 0.5 ? m[1] : dx + dy > rr * 0.6 ? m[2] : m[0]);
      if (gi >= 5 && Math.abs(dd - (Rr - 3)) < 0.6) col = m[2];               // silver: the double ring
      if (gi >= 2 && gi <= 3 && dd < rr && dd > rr - 1.2) col = m[2];
      g.fillStyle = col; g.fillRect(x, y, 1, 1); }
    return (SEALS[gi] = { c: c, r: (S2 - 1) / 2 });
  }

  /* ------------------------------------------------ shared effects (art space) */
  function embers(g, t, W, H, n, cols, wind, seed) {
    for (var i = 0; i < n; i++) { var life = 2200 + hash(i, seed) * 1800, ph = ((t + hash(i, seed + 1) * life) % life) / life, x = hash(i, seed + 2) * (W + 40) - 20 + wind * ph * 60 + Math.sin(ph * 6 + i) * 3, y = H + 4 - ph * (H + 20);
      g.fillStyle = cols[i % cols.length]; g.globalAlpha = ph < 0.1 ? ph * 10 : ph > 0.8 ? (1 - ph) * 5 : 1; g.fillRect(R(x), R(y), hash(i, seed + 3) < 0.25 ? 2 : 1, 1); }
    g.globalAlpha = 1;
  }
  function burst(g, x, y, age, n, cols, seed, sp, life, grav) {
    life = life || 600; if (age < 0 || age > life) return; var u = age / life;
    for (var i = 0; i < n; i++) { var an = hash(seed, i) * PI2, v = (0.4 + hash(seed + 1, i)) * sp, d = v * eo(u) * 30, X = x + Math.cos(an) * d, Y = y + Math.sin(an) * d * 0.85 + (grav === undefined ? 14 : grav) * u * u;
      g.globalAlpha = 1 - u * u; g.fillStyle = cols[i % cols.length]; var z = hash(seed + 2, i) < 0.3 ? 2 : 1; g.fillRect(R(X), R(Y), z, z); }
    g.globalAlpha = 1;
  }
  function bolt(g, x0, y0, x1, y1, seed, core, glow) {
    var pts = [[x0, y0]], n = 9; for (var i = 1; i < n; i++) { var u = i / n; pts.push([lerp(x0, x1, u) + (hash(seed, i) - 0.5) * 22 * (1 - u * 0.5), lerp(y0, y1, u)]); } pts.push([x1, y1]);
    for (i = 0; i < pts.length - 1; i++) line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], glow, 4);
    for (i = 0; i < pts.length - 1; i++) line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], core, 2);
    var bi = 3 + Math.floor(hash(seed, 99) * 3); line(g, pts[bi][0], pts[bi][1], pts[bi][0] + (hash(seed, 7) - 0.5) * 30, pts[bi][1] + 16, glow, 2);
  }
  function letterbox(g, W, H, h) { if (h <= 0) return; px(g, 0, 0, W, h, '#000'); px(g, 0, H - h, W, h, '#000'); }
  /* the moon of the tier's night */
  function moon(g, x, y, r, t) {
    if (TI.n === 'LEGENDARY') { disc(g, x, y, r + 3, rgba('#FFB020', 0.25)); disc(g, x, y, r, '#FFD86A'); disc(g, x - 2, y - 2, r - 3, '#FFF0B0'); return; }
    if (TI.n === 'CALAMITY') { disc(g, x, y, r, '#BFF6EE'); disc(g, x + 2, y + 1, r - 2, '#E8FFF9'); ringE(g, x, y, r + 4, r + 4, '#19D3C5', 1); return; }
    var p = 0.5 + 0.5 * Math.sin(t / 700); disc(g, x, y, r + 4, rgba('#FF2E63', 0.12 + 0.06 * p)); disc(g, x, y, r + 2, rgba('#FF2E63', 0.25)); disc(g, x, y, r, '#C8203E'); disc(g, x - 1, y - 1, r - 2, '#FF4A6A');
    disc(g, x + r * 0.3, y - r * 0.2, Math.max(1, r * 0.22), '#C8203E'); disc(g, x - r * 0.35, y + r * 0.3, Math.max(1, r * 0.15), '#C8203E'); disc(g, x - r * 0.1, y - r * 0.5, 1, '#FF7A8A');
  }
  /* storm cloud bands that slide across the sky */
  function clouds(g, t, W, y0, n, col) { for (var i = 0; i < n; i++) { var y = y0 + i * 9 + hash(i, 4) * 4, w = 50 + hash(i, 5) * 60, sp = 0.004 + hash(i, 6) * 0.006, x = ((hash(i, 7) * (W + w) - t * sp) % (W + w) + (W + w)) % (W + w) - w; px(g, x, y, w, 3, col); px(g, x + 6, y - 2, w * 0.6, 2, col); } }

  /* ======================================================== SHOT 1: THE LID, THE SILHOUETTE, THE IGNITE (4 px) */
  var CX = 160, CB = 168;                                                 // the chest's centre x and bottom in the art canvas
  function chestXY() { return { x: R(CX - CH.w / 2), y: CB - CH.h }; }
  function shot1(g, t) {
    var W = 320, H = 180, shake = [0, 0];
    /* shake: the blast is the biggest; the catch has its own */
    var sa = t - T.blast; if (sa > 0 && sa < 500) { var m = (TI.n === 'LEGENDARY' ? 2 : 4) * (1 - sa / 500), b = Math.floor(t / 33); shake = [R((hash(b, 1) - 0.5) * 2 * m), R((hash(b, 2) - 0.5) * 2 * m)]; }
    var st = seg(t, T.strain, T.inhale); [850, 1180, 1420, 1580, 1690].forEach(function (kt, i) { var ka = t - kt; if (ka >= 0 && ka < 120) shake = [0, R((1 + i * 0.5) * Math.sin(Math.PI * ka / 120))]; });
    g.save(); g.translate(shake[0], shake[1]);
    /* the world: the tier's night, cropped at 2x (4 px) */
    g.drawImage(SKY, 160, 120, 320, 180, 0, 0, 320, 180);
    moon(g, 262, 30, 13, t); clouds(g, t, W, 22, 3, TI.ramp[1]);
    g.drawImage(FG, 160, 120, 320, 180, 0, 0, 320, 180);
    /* the inhale: the light of the scene sinks for a moment before the blast */
    var dark = 0.25 + 0.35 * seg(t, T.inhale, T.blast) * (t < T.blast ? 1 : 0); if (t >= T.blast) dark = 0.25 + 0.3 * (1 - seg(t, T.blast, T.blast + 400));
    px(g, -8, -8, W + 16, H + 16, rgba(TI.ink, dark));
    var P = chestXY(), mouthY = P.y + CH.seam, open = t >= T.blast;
    /* the light pillar out of the open chest (light going UP: the gift leaves the chest) */
    if (open) {
      var pu = eo(seg(t, T.blast, T.blast + 350)), pw = R(lerp(4, 30, pu) * (1 - 0.35 * seg(t, T.turn, T.cut1))), fl = Math.floor(t / 66);
      for (var y = -8; y < mouthY + 2; y++) { var j = R((hash(y >> 2, fl) - 0.5) * 3), wv = pw + j + R(Math.sin(y / 7 + t / 120) * 1.5);
        px(g, CX - wv / 2 - 2, y, wv + 4, 1, rgba(TI.lo, 0.55)); px(g, CX - wv / 2, y, wv, 1, TI.c); px(g, CX - wv / 4, y, wv / 2, 1, TI.mid); px(g, CX - Math.max(1, wv / 8), y, Math.max(2, wv / 4), 1, TI.hi); }
      /* the glow on the deck around the chest */
      for (var q = 0; q < 3; q++) ringE(g, CX, CB - 1, 40 + q * 14 + pu * 10, 5 + q * 2, rgba(TI.c, 0.35 - q * 0.1), 1);
    }
    /* the chest: whole until the blast, then the body (the lid is gone) */
    var hop = 0; if (st > 0 && t < T.inhale - 150) { var k = Math.floor(t / (st > 0.6 ? 66 : 133)); hop = hash(k, 5) < 0.3 + st * 0.4 ? -1 : 0; if (st > 0.85) hop = -(k % 2); }
    if (!open) {
      var lift = 0, KN = [850, 1180, 1420, 1580, 1690], kn = -1;
      for (var ki = 0; ki < KN.length; ki++) { var ka = t - KN[ki]; if (ka >= 0 && ka < 150) { lift = R((2 + ki * 0.8) * Math.sin(Math.PI * ka / 150)); kn = ki; } }
      g.drawImage(CH.full, 0, CH.seam, CH.w, CH.h - CH.seam, P.x, P.y + CH.seam + hop, CH.w, CH.h - CH.seam);
      if (lift > 0) { var sy0 = P.y + CH.seam + hop - lift; px(g, P.x + CH.x0 + 2, sy0, CH.x1 - CH.x0 - 4, lift, TI.hi); px(g, P.x + CH.x0 + 4, sy0 + R(lift / 2), CH.x1 - CH.x0 - 8, 1, HOT);
        for (var rk = 0; rk < 9; rk++) { var rx0 = P.x + CH.x0 + 4 + rk * (CH.x1 - CH.x0 - 8) / 8, dir = (rk - 4) / 4; line(g, rx0, sy0, rx0 + dir * 14, sy0 - 10 - lift * 2, rgba(TI.c, 0.8), 1); } }
      g.drawImage(CH.full, 0, 0, CH.w, CH.seam, P.x, P.y + hop - lift, CH.w, CH.seam);
      if (kn >= 0) burst(g, CX, P.y + CH.seam - lift, t - KN[kn], 10 + kn * 3, [TI.hi, TI.c, '#FFD34D'], 200 + kn, 1 + kn * 0.25, 420, 10);
      var br = 0.5 + 0.5 * Math.sin(t / 260); for (var q2 = 0; q2 < 2; q2++) ringE(g, CX, CB - 1, 44 + q2 * 12 + br * 2, 5 + q2 * 2, rgba(TI.c, (0.18 - q2 * 0.06) * (0.6 + 0.4 * br)), 1);
      /* light leaks at the seam while it strains */
      if (st > 0) { var la = st * (0.6 + 0.4 * Math.sin(t / 45)), sy = P.y + CH.seam + hop - 1; px(g, P.x + CH.x0 + 3, sy, CH.x1 - CH.x0 - 6, 1, rgba(TI.hi, la));
        for (var r2 = 0; r2 < 7; r2++) { var rx = P.x + CH.x0 + 6 + r2 * (CH.x1 - CH.x0 - 12) / 6, ln = R(4 + 10 * st * hash(r2, Math.floor(t / 90))); for (var s2 = 0; s2 < ln; s2++) px(g, rx + (r2 - 3) * s2 * 0.25, sy - s2, 1, 1, rgba(TI.c, la * (1 - s2 / ln))); } }
    } else {
      g.drawImage(CH.body, P.x, P.y);
      /* the mouth: a hot slit of light */
      px(g, P.x + CH.x0 + 3, mouthY - 1, CH.x1 - CH.x0 - 6, 2, TI.hi);
    }
    if (TI.n === 'LEGENDARY') {
      var dsc = seg(t, T.inhale - 100, T.blast), bw = R(lerp(6, 34, eo(seg(t, T.blast, T.blast + 300)))) , by1 = R(lerp(-10, P.y + CH.seam, ei(dsc)));
      if (t > T.inhale - 100 && t < T.blast + 60) { px(g, CX - 5, -10, 10, by1 + 10, rgba('#FFE6A0', 0.55)); px(g, CX - 2, -10, 4, by1 + 10, '#FFF4D0'); burst(g, CX, by1, (t % 120), 4, ['#FFF0B0'], Math.floor(t / 120), 0.6, 120, 0); }
      var la3 = t - T.blast; if (open && la3 < 420) { var fu2 = eo(la3 / 420), hh = R(CH.seam * (1 - fu2)); if (hh > 0) g.drawImage(CH.lid, 0, 0, CH.w, CH.seam, P.x, P.y + CH.seam - hh - R(fu2 * 8), CH.w, hh); }
      if (open) { for (var cn = 0; cn < 34; cn++) { var cs0 = T.blast + 60 + cn * 26, ca2 = t - cs0; if (ca2 < 0) continue; var vx = (hash(cn, 1) - 0.5) * 0.16, vy = -0.17 - hash(cn, 2) * 0.09, cxp = CX + vx * ca2, cyp = mouthY + vy * ca2 + 0.00026 * ca2 * ca2, floor = CB - 2 - R(hash(cn, 3) * 5);
          if (cyp > floor && ca2 > 300) cyp = floor; var spin = Math.floor(ca2 / 70 + cn) % 4, cw = [3, 2, 1, 2][spin]; if (cyp < floor || ca2 < 300) { px(g, cxp - 1, cyp - 1, cw, 3, '#FFD34D'); px(g, cxp - 1, cyp - 1, 1, 1, '#FFF4D6'); } else { px(g, cxp - 1, cyp, 3, 2, '#E8A820'); px(g, cxp - 1, cyp, 1, 1, '#FFE27A'); } } }
    }
    /* the lid flies off, spinning (rotated at art size, so it stays on the grid) */
    var la2 = t - T.blast; if (TI.n !== 'LEGENDARY' && open && la2 < 900) { var u = la2 / 900, lx = CX + 70 * eo(u) * 1.2, ly = P.y + CH.seam / 2 - 150 * eo(u) + 60 * u * u, ang = -u * 4.2;
      g.save(); g.translate(R(lx), R(ly)); g.rotate(R(ang / (PI2 / 16)) * (PI2 / 16)); g.drawImage(CH.lid, -R(CH.w / 2), -R(CH.seam / 2)); g.restore(); }
    /* splinters and coins out of the blast */
    if (open && TI.n !== 'LEGENDARY') { burst(g, CX, mouthY, t - T.blast, 26, [TI.c, TI.hi, '#C8782E', '#FFD34D'], 11, 2.4, 900, 40); burst(g, CX, mouthY, t - T.blast - 60, 14, ['#FFD34D', '#B8860B'], 12, 1.6, 1100, 70); }
    /* MYTHICAL: lightning comes DOWN into the chest. LEGENDARY: light from above. CALAMITY: the sea (variant) */
    if (TI.n === 'MYTHICAL') { var ba = t - T.blast; if (ba >= -66 && ba < 200) { bolt(g, CX + 31, -10, CX + 1, mouthY, 7, TI.lo, TI.lo); bolt(g, CX + 30, -10, CX, mouthY, 7, ba < 100 ? '#FFE6EC' : TI.mid, TI.c); }
      [2600, 3900].forEach(function (bt, i) { var a3 = t - bt; if (a3 >= 0 && a3 < 130) bolt(g, CX + (i ? -60 : 70), -10, CX + (i ? -20 : 25), 60 + i * 20, 20 + i, TI.mid, TI.lo); }); }
    if (TI.n === 'LEGENDARY' && open) { for (var gr = 0; gr < 5; gr++) { var gx = CX - 60 + gr * 30 + Math.sin(t / 900 + gr) * 6; for (var yy = 0; yy < mouthY; yy += 1) px(g, gx + yy * 0.15 * (gr - 2), yy, 3, 1, rgba('#FFE6A0', 0.10 + 0.05 * Math.sin(t / 300 + gr))); } }
    /* embers rising in the pillar */
    if (open) for (var e = 0; e < 18; e++) { var life = 900 + hash(e, 2) * 700, ph = ((t - T.blast + hash(e, 3) * life) % life) / life, ex = CX + (hash(e, 4) - 0.5) * 26 + Math.sin(ph * 8 + e) * 2, ey = mouthY - ph * (mouthY + 10); g.globalAlpha = 1 - ph; px(g, ex, ey, 1, hash(e, 5) < 0.3 ? 2 : 1, e % 3 ? TI.hi : TI.c); } g.globalAlpha = 1;
    /* THE WEAPON: rises as a black silhouette, spinning slower and slower, holds tilted, ignites tip-first, turns upright, drops */
    if (t >= T.rise0) weapon1(g, t, mouthY);
    g.restore();
    /* impact frames: two-tone, 2 + 1 frames (never a white screen) */
    var ia = t - T.blast; if (ia >= 0 && ia < 100) { var inv = ia >= 66; px(g, 0, 0, W, H, inv ? TI.lo : TI.ink); var cs = CH.sil; g.save(); g.drawImage(tint(cs, inv ? TI.ink : TI.c), P.x, P.y); g.restore(); if (!inv && TI.n === 'MYTHICAL') bolt(g, CX + 30, -10, CX, mouthY, 7, TI.c, TI.lo); if (!inv && TI.n === 'LEGENDARY') px(g, CX - 6, 0, 12, mouthY, TI.c); }
    letterbox(g, W, H, 12);
  }
  var TINTS = {};
  function tint(c, col) { var key = (c.__id || (c.__id = Math.random().toString(36).slice(2))) + col; if (TINTS[key]) return TINTS[key]; var o = document.createElement('canvas'); o.width = c.width; o.height = c.height; var g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height); return (TINTS[key] = o); }

  var HOLD_ANG = 30;
  function weapon1(g, t, mouthY) {
    var k = TI.k, L = wlen(k), cy, ang, ru = seg(t, T.rise0, T.rise1);
    cy = lerp(mouthY + L * 0.3, 70, eo(ru)) + (ru >= 1 ? R(Math.sin((t - T.rise1) / 380) * 1) : 0);
    ang = HOLD_ANG - 450 * (1 - eo(ru));                                  // a spin that slows to a tilted rest (so the head of the weapon reads)
    if (t >= T.turn) { var tu = seg(t, T.turn, T.drop); ang = lerp(HOLD_ANG, 0, sm(tu)); cy -= 5 * sm(tu); }
    var drop = t >= T.drop; if (drop) { var du = seg(t, T.drop, T.cut1); cy = 65 + 230 * ei(du); ang = 0; }
    var G = gripFromCentre(k, ang, CX, cy);
    if (t < T.ign0) {                                                      /* the silhouette: pure dark, with a 1 px rim of the tier's light */
      var rim = wsil(k, ang, TI.c), sil = wsil(k, ang, TI.ink);
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, rim, G.x + v[0], G.y + v[1]); }); blit(g, sil, G.x, G.y);
      /* rising: the chest's mouth hides the hilt end (it comes OUT of the chest) */
      if (ru < 0.35) { var P = chestXY(); g.drawImage(CH.body, 0, CH.seam, CH.w, CH.h - CH.seam, P.x, P.y + CH.seam, CH.w, CH.h - CH.seam); px(g, P.x + CH.x0 + 3, mouthY - 1, CH.x1 - CH.x0 - 6, 2, TI.hi); }
      return;
    }
    if (t < T.ign1) {                                                      /* the ignite: colour floods from the TIP down to the hilt, behind a hot front */
      var pix = wpix(k, HOLD_ANG, FR), maxU = L + 2, minU = -6, f = lerp(maxU, minU, sm(seg(t, T.ign0, T.ign1))), rimc = TI.c;
      var rim2 = wsil(k, HOLD_ANG, rimc); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, rim2, G.x + v[0], G.y + v[1]); });
      for (var i = 0; i < pix.length; i++) { var p = pix[i], d = p.u - f, col = d > 3 ? p.c : d > 0 ? HOT : d > -2 ? TI.hi : TI.ink; g.fillStyle = col; g.fillRect(R(G.x + p.x), R(G.y + p.y), 1, 1); }
      var a = HOLD_ANG * D2R, fx = G.x + Math.sin(a) * f, fy = G.y - Math.cos(a) * f;
      burst(g, fx, fy, (t - T.ign0) % 160, 6, [HOT, TI.hi, TI.c], Math.floor((t - T.ign0) / 160), 1.2, 160, 4);
      return;
    }
    /* ignited: full colour, a living aura, a glint; then it turns and drops */
    var au = 0.5 + 0.5 * Math.sin(t / 90), auraC = wsil(k, ang, TI.c), auraH = wsil(k, ang, TI.hi), ia = t - T.ign1;
    if (drop) { for (var s = 1; s <= 3; s++) { var G2 = gripFromCentre(k, 0, CX, cy - s * 14 * seg(t, T.drop, T.cut1) * 3); blit(g, auraC, G2.x, G2.y, 0.5 - s * 0.12); } }
    [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v, i) { blit(g, auraC, G.x + v[0], G.y + v[1], i < 4 ? 0.5 + 0.4 * au : 1); });
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, auraH, G.x + v[0], G.y + v[1], ia < 150 ? 1 : 0.6); });
    blit(g, wr(k, ang), G.x, G.y);
    if (ia >= 0 && ia < 400) burst(g, CX, cy, ia, 30, [HOT, TI.hi, TI.c, TI.mid], 31, 3, 400, 6);
    /* the glint: a 2 px light running hilt to tip */
    var gl = ((t - T.ign1 - 200) % 1400) / 300; if (gl >= 0 && gl <= 1 && !drop) { var a2 = q64(ang) * D2R, u2 = gl * L; px(g, G.x + Math.sin(a2) * u2 - 1, G.y - Math.cos(a2) * u2 - 1, 2, 2, HOT); }
    if (ia >= 0 && ia < 66) { /* ignite impact: the weapon as a dark shape on the tier colour (1 frame), then the light frame */ }
  }

  /* ======================================================== SHOT 2: THE CATCH, then THE TEMPER (4 px, one continuous shot) */
  var CAP = { x: 78, fy: 166 };
  function shot2(g, t) {
    var W = 320, H = 180, shake = [0, 0], ca = t - T.catchT;
    if (ca > 66 && ca < 520) { var m = 3 * (1 - (ca - 66) / 454), b = Math.floor(t / 33); shake = [R((hash(b, 1) - 0.5) * 2 * m), R((hash(b, 2) - 0.5) * 2 * m)]; }
    var rs = t - T.res; if (GI >= 5 && rs > 0 && rs < 420) { var m2 = (GI === 6 ? 3 : 1) * (1 - rs / 420), b2 = Math.floor(t / 33); shake = [R((hash(b2, 4) - 0.5) * 2 * m2), R((hash(b2, 5) - 0.5) * 2 * m2)]; }
    g.save(); g.translate(shake[0], shake[1]);
    g.drawImage(SKY, 60, 120, 320, 180, 0, 0, 320, 180); moon(g, 250, 26, 11, t); clouds(g, t, W, 18, 3, TI.ramp[1]); g.drawImage(FG, 60, 120, 320, 180, 0, 0, 320, 180);
    /* the forge: from the fly-out on, the world sinks to near-black so only the blade and the heat are lit */
    var fd = sm(seg(t, T.fly0, T.fly1)); px(g, -8, -8, W + 16, H + 16, rgba(TI.ink, 0.2 + 0.62 * fd));
    if (fd > 0) { for (var q = 4; q >= 0; q--) { g.globalAlpha = 0.10 * fd; disc(g, 176, 80, 30 + q * 16, TI.lo); } g.globalAlpha = 1; }
    /* the shock ring on the deck from the catch */
    if (ca > 66 && ca < 700) { var ru = eo((ca - 66) / 634); ringE(g, CAP.x, CAP.fy - 1, 8 + ru * 70, 2 + ru * 9, rgba(TI.c, 1 - ru), 2); ringE(g, CAP.x, CAP.fy - 1, 4 + ru * 40, 1 + ru * 5, rgba(TI.hi, 1 - ru), 1); }
    /* the captain: arm up for the catch, then his victory loop; he stays, darkened, through the temper */
    var tick = ca < 0 ? 1 : ca < 160 ? 2 : Math.min(10, 3 + Math.floor((ca - 160) / 90)); if (ca > 880) tick = 6 + (Math.floor((ca - 880) / 300) % 5);
    var gp = grip('victory', tick), hx = CAP.x + gp.dx, hy = CAP.fy + gp.dy, k0 = 1.35, flying = t >= T.fly0;
    if (!flying) {
      if (ca < 0) { /* the weapon falls in from the top, hilt first, into the raised fist */
        var fu = seg(t, T.cut1, T.catchT), wy = lerp(-60, hy, ei(fu)); var sm1 = wsil(k0, 0, TI.c); for (var s = 1; s <= 3; s++) blit(g, sm1, hx, wy - s * 10, 0.6 - s * 0.15); blit(g, wr(k0, 0), hx, wy);
      } else { var au = wsil(k0, 0, TI.c); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, au, hx + v[0], hy + v[1], 0.6 + 0.3 * Math.sin(t / 90)); }); blit(g, wr(k0, 0), hx, hy); }
    }
    g.drawImage(capSpr('victory', tick), R(CAP.x - 100), R(CAP.fy - 130));
    if (fd > 0) { px(g, CAP.x - 30, CAP.fy - 70, 60, 74, rgba(TI.ink, 0)); }
    if (ca >= 66 && ca < 600) { burst(g, hx, hy - 4, ca - 66, 26, [HOT, TI.hi, TI.c], 41, 2.6, 520, 10); }
    if (ca > 0 && !flying) { for (var dd = 0; dd < 3; dd++) { var dph = ((ca + dd * 260) % 780) / 780; g.globalAlpha = 1 - dph; px(g, hx + (hash(dd, Math.floor((ca + dd * 260) / 780)) - 0.5) * 6, hy - 30 + dph * 26, 1, 1, dd % 2 ? TI.hi : '#FFB060'); } g.globalAlpha = 1;
      for (var du = 0; du < 8; du++) { var dua = (ca - 60) / 900; if (dua > 0 && dua < 1) { g.globalAlpha = (1 - dua) * 0.7; px(g, CAP.x + (du - 3.5) * (6 + dua * 14), CAP.fy - 2 - dua * 6 * hash(du, 3), 2, 1, '#8A6A70'); } } g.globalAlpha = 1; }
    embers(g, t, W, H, 34, [TI.c, TI.mid, TI.lo], -0.6, 3);
    if (flying) temper(g, t, hx, hy, k0);
    g.restore();
    /* the catch impact: 2 frames, the captain and blade as one shape in two tones */
    if (ca >= 0 && ca < 100) { var inv = ca >= 66; px(g, 0, 0, W, H, inv ? TI.lo : TI.ink); var cs = tint(capSpr('victory', 2), inv ? TI.ink : TI.c); g.drawImage(cs, R(CAP.x - 100), R(CAP.fy - 130)); blit(g, wsil(k0, 0, inv ? TI.ink : TI.c), hx, hy); }
    letterbox(g, W, H, R(12 * (1 - 0.5 * fd)));
  }

  /* THE TEMPER (his pick, v5): the blade itself is the meter. The heat front runs hilt -> tip and each letter it reaches lights; the power climbs with it.
     Honest: every surge and every pause is the same length whatever the final grade; a stop is only told when the front cools (the quench). */
  var BL = { gx: 88, gy: 78, len: 160 };
  var NOTCH_Y = 106;
  function fracOf(q) { return 0.22 + 0.78 * q / 6; }
  function frontAt(t) {                                                    // where the heat is, in letters (0 = F .. 6 = S)
    if (t < T.reach[0]) return -0.4 + 0.4 * seg(t, T.L0 - 300, T.reach[0]);
    for (var i = 0; i < GI; i++) { if (t < T.leave[i]) return i; if (t < T.reach[i + 1]) { var u = seg(t, T.leave[i], T.reach[i + 1]); return i + (i >= 4 ? sm(u) : eo(u)); } }
    return GI;
  }
  function temper(g, t, hx, hy, k0) {
    var kb = R(BL.len / wlen(1) * 4) / 4, fu = seg(t, T.fly0, T.fly1), e = sm(fu), p = frontAt(t);
    if (fu < 1) { /* the blade leaves his hand and turns into the close-up; redrawn at each size step (the pixel never changes) */
      var kk = R(lerp(k0, kb, e) * 4) / 4, ang = lerp(0, 90, e), gx = lerp(hx, BL.gx, e), gy = lerp(hy, BL.gy, e) - Math.sin(Math.PI * fu) * 20;
      var au = wsil(kk, ang, TI.c); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, au, gx + v[0], gy + v[1], 0.7); }); blit(g, wr(kk, ang, 0), gx, gy); if (FR) blit(g, wr(kk, ang, FR), gx, gy, 1 - sm(fu * 1.3)); return;
    }
    var Lb = wlen(kb), bob = R(Math.sin((t - T.fly1) / 520)), gy2 = BL.gy + bob, front = BL.gx + Lb * fracOf(Math.max(0, p)), cool = seg(t, T.quench, T.quench + 900);
    var hotEdge = (GI === 6 && t >= T.res) ? 1 : 0;
    /* S: the whole blade goes white-hot and throws hard rays */
    if (hotEdge) { var ra = eo(seg(t, T.res, T.res + 300)) * (1 - 0.6 * cool), cx = BL.gx + Lb * 0.6; for (var r = 0; r < 12; r++) { var an = r / 12 * PI2 + t / 4000, l = (60 + 40 * hash(r, 1)) * ra; g.globalAlpha = 0.55 * ra; line(g, cx, gy2, cx + Math.cos(an) * l, gy2 + Math.sin(an) * l * 0.8, r % 2 ? '#FFE8B0' : HOT, r % 3 ? 3 : 4); } g.globalAlpha = 1;
      var hs = wsil(kb, 90, HOT, 0); [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(function (v) { blit(g, hs, BL.gx + v[0], gy2 + v[1], 0.75 * ra + 0.25); }); }
    blit(g, wr(kb, 90, 0), BL.gx, gy2);
    /* the tempered bands: each grade's material from the guard to the front */
    var sl = function (col) { return wsil(kb, 90, col, 0); };
    for (var q = 0; q < 6; q++) { var a0 = BL.gx + Lb * (q === 0 ? 0.12 : fracOf(q)), a1 = Math.min(BL.gx + Lb * fracOf(q + 1), front); if (a1 <= a0) break; var s = sl(MAT[q + 1][0]), r0 = R(a0), w0 = R(a1) - r0;
      g.save(); g.beginPath(); g.rect(r0, 0, w0, 180); g.clip(); g.globalAlpha = 0.9; g.drawImage(s.c, R(BL.gx - s.ox), R(gy2 - s.oy)); g.restore();
      g.save(); g.beginPath(); g.rect(r0, 0, 1, 180); g.clip(); g.globalAlpha = 0.35; var s4 = sl(INK); g.drawImage(s4.c, R(BL.gx - s4.ox), R(gy2 - s4.oy)); g.restore(); }
    /* the front: a white-hot band with an orange skirt; it flickers harder as it nears the top */
    if (p > -0.4 && cool < 1) { var hot = (1 - cool), fl = 0.75 + 0.25 * Math.sin(t / (p > 4 ? 30 : 60)), fx = R(front);
      var s3 = sl('#FF9A3C'); g.save(); g.beginPath(); g.rect(fx - 9, 0, 7, 180); g.clip(); g.globalAlpha = 0.7 * hot; g.drawImage(s3.c, R(BL.gx - s3.ox), R(gy2 - s3.oy)); g.restore();
      var s2 = sl(HOT); g.save(); g.beginPath(); g.rect(fx - 2, 0, 3, 180); g.clip(); g.globalAlpha = fl * hot; g.drawImage(s2.c, R(BL.gx - s2.ox), R(gy2 - s2.oy)); g.restore();
      if (cool === 0 && t < T.res + 200) for (var sp = 0; sp < 7; sp++) { var ph = (t / 220 + sp / 7) % 1, sx = fx + ph * 10, sy = gy2 + (hash(sp, Math.floor(t / 220 + sp / 7)) - 0.5) * 12 - ph * 10; g.globalAlpha = 1 - ph; px(g, sx, sy, 1, 1, sp % 2 ? HOT : '#FFB060'); } g.globalAlpha = 1; }
    /* the quench: steam rises off the blade as it sets (every grade) */
    var qa = t - T.quench; if (qa > 0 && qa < 1600) for (var st = 0; st < 22; st++) { var life = 700 + hash(st, 2) * 700, a3 = qa - hash(st, 3) * 500; if (a3 < 0 || a3 > life) continue; var u = a3 / life, sx2 = BL.gx + Lb * (0.2 + 0.8 * hash(st, 4)) + Math.sin(u * 5 + st) * 3, sy2 = gy2 - 4 - u * 34, z = 1 + R(u * 3);
      g.globalAlpha = (1 - u) * 0.8; px(g, sx2 - z / 2, sy2, z + 1, z, st % 3 ? '#B8B0C8' : '#E0DAE8'); } g.globalAlpha = 1;
    /* the notches and letters (letters themselves are drawn on the screen layer) */
    px(g, BL.gx + Lb * fracOf(0) - 2, NOTCH_Y - 6, Lb * (fracOf(6) - fracOf(0)) + 4, 2, INK); px(g, BL.gx + Lb * fracOf(0) - 1, NOTCH_Y - 6, Lb * (fracOf(6) - fracOf(0)) + 2, 1, '#3A3448');
    for (q = 0; q <= 6; q++) { var lx = BL.gx + Lb * fracOf(q), lit = t >= T.reach[q] && q <= GI; px(g, lx - 1, NOTCH_Y - 9, 2, 6, lit ? MAT[q][1] : DIM); if (lit) burst(g, lx, gy2, t - T.reach[q], 8, [MAT[q][1], CREAM, '#FFB060'], 120 + q, 1.1, 340, 8); }
    /* the F line: where this same blade would have stopped at F */
    if (GI > 0 && t > T.quench + 300) { var fa = eo(seg(t, T.quench + 300, T.quench + 600)), fx2 = R(BL.gx + Lb * fracOf(0)); g.globalAlpha = fa; px(g, fx2, gy2 - 16, 1, 32, '#9A94A8'); g.globalAlpha = 1; }
    /* the seal slams beside the tip */
    if (t >= T.res) { var sa = t - T.res, fall = sa < 180 ? -40 * (1 - eo(sa / 180)) : 0, SA = sealArt(GI), sx3 = R(BL.gx + Lb * fracOf(GI)) , sy3 = 40 + R(fall);
      if (GI === 6) { var rr = eo(seg(t, T.res, T.res + 500)); ringE(g, sx3, sy3, 6 + rr * 26, 6 + rr * 26, rgba(HOT, 1 - rr), 1); }
      g.drawImage(SA.c, R(sx3 - SA.r), R(sy3 - SA.r)); if (sa > 180 && sa < 600) burst(g, sx3, sy3 + 6, sa - 180, GI >= 5 ? 20 : 10, [MAT[GI][1], CREAM], 77, 1.6, 420, 12); }
  }
  /* the temper's screen layer: letters, power, "1 in" stays OFF until the end card */
  function temperUI(c, t, S) {
    var fu = seg(t, T.fly1 - 100, T.fly1 + 250); if (fu <= 0) return; var kb = R(BL.len / wlen(1) * 4) / 4, Lb = wlen(kb), p = frontAt(t);
    c.globalAlpha = fu;
    for (var q = 0; q <= 6; q++) { var lx = (BL.gx + Lb * fracOf(q)) * 4, lt = t - T.reach[q], lit = lt >= 0 && q <= GI, bump = lit && lt < 180 ? -10 * Math.sin(Math.PI * lt / 180) : 0;
      S.text(c, GL[q], lx, NOTCH_Y * 4 + 34 + bump, q === 6 ? 58 : 46, lit ? CREAM : '#5A5068', INK); }
    /* the power climbs WITH the front: the grade is the reason for the strength */
    var pv = p < 0 ? POW(0) * 0 : (function () { var i = Math.min(5, Math.floor(p)), f = p - i; return i >= 6 ? POW(6) : lerp(POW(i), POW(Math.min(6, i + 1)), f); })();
    if (p >= GI) pv = POW(GI);
    if (t < T.reach[0]) { c.globalAlpha = 1; return; }
    var cnt = p < 0 ? POW(0) : pv, land = t - T.res, pop = land > 0 && land < 220 ? 1 + 0.25 * Math.sin(Math.PI * land / 220) : 1, lp = 0;
    for (q = 0; q <= GI; q++) { var a = t - T.reach[q]; if (a >= 0 && a < 140) lp = Math.max(lp, Math.sin(Math.PI * a / 140)); }
    S.text(c, 'POWER', 900, 520, 34, '#B8AEC8', INK);
    S.text(c, fmt(cnt), 900, 590 - lp * 6, R((84 + lp * 10) * pop), t >= T.res ? CREAM : '#E8DCC8', INK);
    if (t >= T.res + 200 && GI > 0) { var va = eo(seg(t, T.res + 200, T.res + 450)); c.globalAlpha = fu * va; S.text(c, '+' + R((GMUL[GI] / GMUL[0] - 1) * 100) + '% vs F', 900, 646, 34, UP, INK); }
    if (t > T.quench + 300 && GI > 0) { c.globalAlpha = fu * eo(seg(t, T.quench + 300, T.quench + 600)); S.text(c, 'AT F: ' + fmt(POW(0)), (BL.gx + Lb * fracOf(0)) * 4, (BL.gy - 22) * 4, 28, '#9A94A8', INK); }
    /* the seal's letter (the seal art is on the art layer) */
    if (t >= T.res + 120) { var sa2 = eo(seg(t, T.res + 120, T.res + 280)); c.globalAlpha = fu * sa2; S.text(c, GL[GI], R(BL.gx + Lb * fracOf(GI)) * 4, 40 * 4 + 2, GI === 6 ? 70 : 54, CREAM, INK); }
    c.globalAlpha = 1;
  }

  /* ======================================================== SHOT 3: THE HERO POSE AND THE END CARD (6 px) */
  var HC = { x: 58, fy: 116 };
  function shot3(g, t) {
    var W = 214, H = 120, a = t - T.hero;
    g.drawImage(SKY, 84, 90, 213, 120, 0, 0, 213, 120);
    /* the tier's sky behind the hero: MYTHICAL = the red moon (light from above), with storm bands crossing it */
    moon(g, HC.x + 4, 40, 27, t); clouds(g, t * 1.4, W, 30, 4, TI.ramp[1]);
    if (TI.n === 'MYTHICAL') { var bt = (a % 3400); if (a > 600 && bt < 100) bolt(g, 150 + hash(Math.floor(a / 3400), 1) * 50, -4, 170 + hash(Math.floor(a / 3400), 2) * 30, 60, Math.floor(a / 3400), TI.mid, TI.lo); }
    g.drawImage(FG, 84, 90, 213, 120, 0, 0, 213, 120);
    px(g, 0, 0, W, H, rgba(TI.ink, 0.18));
    /* the card's ground: a dark slab on the right so the words read (pixel art, on this shot's grid) */
    var cu = eo(seg(t, T.hero + 150, T.hero + 500)); if (cu > 0) { var x0 = R(lerp(W, 98, cu)); px(g, x0, 10, W - x0, H - 20, rgba(TI.ink, 0.72)); px(g, x0, 10, 1, H - 20, TI.c); px(g, x0 + 2, 10, 1, H - 20, rgba(TI.c, 0.4)); }
    /* the pose: weapon up, the arm locked; the scarf and his breathing keep moving */
    var tick = a < 120 ? 1 : 6 + (Math.floor(t / 450) % 5), gp = grip('victory', tick), hx = HC.x + gp.dx, hy = HC.fy + gp.dy, k = 1.35;
    var gauraC = GI === 6 ? ['#FFE8B0', HOT] : GI === 5 ? [MAT[5][2], MAT[5][1]] : GI === 4 ? [MAT[4][0]] : [];
    var tc = wsil(k, 0, TI.c); [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(function (v) { blit(g, tc, hx + v[0], hy + v[1], 0.45 + 0.25 * Math.sin(t / 160)); });
    gauraC.forEach(function (col, i) { var s = wsil(k, 0, col); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (v) { blit(g, s, hx + v[0] * (gauraC.length - i), hy + v[1] * (gauraC.length - i), 0.9); }); });
    blit(g, wr(k, 0, TI.n === 'MYTHICAL' ? (GI === 6 ? 2 : GI >= 4 ? 1 : 0) : 0), hx, hy);
    var gl = ((a - 300) % 1800) / 260, L = wlen(k); if (gl >= 0 && gl <= 1) { px(g, hx - 1, hy - gl * L - 1, 2, 2, HOT); px(g, hx - 2, hy - gl * L, 4, 1, rgba(HOT, 0.6)); }
    g.drawImage(capSpr('victory', tick), R(HC.x - 100), R(HC.fy - 130));
    /* the light under his feet */
    ringE(g, HC.x, HC.fy - 1, 22 + Math.sin(t / 300) * 1, 3, rgba(TI.c, 0.6), 1);
    embers(g, t, W, H, 30, [TI.c, TI.mid, TI.hi], -0.8, 9);
    /* the seal, on this shot's grid */
    if (t >= T.seal) { var sa = t - T.seal, fall = sa < 160 ? -30 * (1 - eo(sa / 160)) : 0, SA = sealArt(GI); var sx = 190, sy = 58 + R(fall);
      if (GI === 6) { var rot = t / 1800; for (var r = 0; r < 8; r++) { var an = r / 8 * PI2 + rot; g.globalAlpha = 0.35; line(g, sx, sy, sx + Math.cos(an) * 22, sy + Math.sin(an) * 22, '#FFE8B0', 1); } g.globalAlpha = 1; }
      g.drawImage(SA.c, R(sx - SA.r), R(sy - SA.r)); if (sa > 160 && sa < 600) burst(g, sx, sy, sa - 160, 16, [MAT[GI][1], CREAM, TI.c], 55, 1.2, 440, 6); }
    /* the trophy burst when 1 in N lands */
    var oa = t - T.odds1; if (oa > 0 && oa < 700) burst(g, 160, 76, oa, 30, ['#FFD34D', CREAM, TI.c, '#FFF0A8'], 66, 2.2, 700, 6);
    var pa = t - T.pow1; if (pa > 0 && pa < 500) burst(g, 150, 58, pa, 20, [CREAM, TI.hi, '#FFD34D'], 67, 1.8, 500, 6);
    /* the buttons, as pixel slabs */
    if (t >= T.btn) { var ba = eo(seg(t, T.btn, T.btn + 260)), by = R(lerp(H, 96, ba)), glow = 0.5 + 0.5 * Math.sin((t - T.btn) / 260);
      px(g, 104, by - 1, 64, 16, INK); px(g, 105, by, 62, 14, '#E8A820'); px(g, 105, by, 62, 2, '#FFE27A'); px(g, 105, by + 12, 62, 2, '#9A6410'); ringE(g, 136, by + 7, 36 + glow * 2, 11 + glow, rgba('#FFD34D', 0.35 * glow), 1);
      px(g, 172, by + 1, 36, 13, INK); px(g, 173, by + 2, 34, 11, '#2A2438'); px(g, 173, by + 2, 34, 1, '#4A4060'); }
    /* the letterbox opens: the world is bigger than the frame now */
    letterbox(g, W, H, R(8 * (1 - eo(seg(t, T.hero, T.hero + 500)))));
  }
  function shot3UI(c, t, S) {
    var SC = 6;
    /* the rarity word: MYTHICAL shakes in (it is the world going wrong); LEGENDARY slams with a shine; CALAMITY rolls in like a wave */
    if (t >= T.word) { var wa = t - T.word, sh = wa < 380 ? (1 - wa / 380) * 10 : 0, b = Math.floor(t / 33), dx = TI.n === 'MYTHICAL' ? R((hash(b, 1) - 0.5) * 2 * sh) : 0, dy = TI.n === 'MYTHICAL' ? R((hash(b, 2) - 0.5) * 2 * sh) : -R(sh * 4);
      var sz = wa < 90 ? 130 : 104; S.text(c, TI.n, 900 + dx, 120 + dy, sz, TI.c, '#0A0410'); }
    if (t >= T.name) { var na = eo(seg(t, T.name, T.name + 220)); c.globalAlpha = na; S.text(c, TI.name, 880, 196 + R((1 - na) * 16), 54, CREAM, INK); c.globalAlpha = 1; }
    if (t >= T.seal + 60) { var sa = eo(seg(t, T.seal + 60, T.seal + 260)); c.globalAlpha = sa; S.text(c, GL[GI], 190 * SC, 58 * SC + 2, GI === 6 ? 84 : 66, CREAM, INK); S.text(c, 'GRADE', 190 * SC, 58 * SC + 76, 22, '#B8AEC8', INK); c.globalAlpha = 1; }
    /* POWER: the biggest number on the screen */
    if (t >= T.pow0) { var pu = seg(t, T.pow0, T.pow1), v = R(POW(GI) * eo(pu)), land = t - T.pow1, pop = land > 0 && land < 240 ? 1 + 0.18 * Math.sin(Math.PI * land / 240) : 1, jig = pu < 1 ? R(Math.sin(t / 25) * 2) : 0;
      S.text(c, 'POWER', 760, 276, 30, '#B8AEC8', INK, 'left'); S.text(c, fmt(v), 760, 350 + jig, R(120 * pop), pu < 1 ? '#E8DCC8' : CREAM, INK, 'left'); }
    if (t >= T.vs) { var va = eo(seg(t, T.vs, T.vs + 220)); c.globalAlpha = va; var dv = R((POW(GI) / YOURS - 1) * 100); S.text(c, (dv >= 0 ? '+' : '') + dv + '% vs yours', 762, 420, 38, dv >= 0 ? UP : '#E07A7A', INK, 'left'); c.globalAlpha = 1; }
    /* 1 in N: it ROLLS UP, the digits growing longer, and lands as a trophy */
    if (t >= T.odds0) { var ou = seg(t, T.odds0, T.odds1), e = ou < 1 ? (ou < 0.5 ? 2 * ou * ou : 1 - Math.pow(-2 * ou + 2, 2) / 2) : 1, n = ou < 1 ? Math.max(1, R(Math.exp(Math.log(ONE_IN) * e))) : ONE_IN, la = t - T.odds1, pop2 = la > 0 && la < 260 ? 1 + 0.3 * Math.sin(Math.PI * la / 260) : 1;
      var col = la > 0 ? '#FFD34D' : '#E8DCC8'; S.text(c, '1 in', 762, 486, 48, '#B8AEC8', INK, 'left'); S.text(c, fmt(n), 852, 480 - (pop2 - 1) * 12, R(76 * pop2), col, INK, 'left');
      if (la > 120) { c.globalAlpha = eo(seg(t, T.odds1 + 120, T.odds1 + 400)); S.text(c, TI.n + ' + ' + GL[GI] + ' GRADE', 764, 534, 26, '#9A90AE', INK, 'left'); c.globalAlpha = 1; } }
    if (t >= T.btn) { var ba = eo(seg(t, T.btn, T.btn + 260)); c.globalAlpha = ba; var by = R(lerp(120, 96, ba)) * SC; var better = POW(GI) >= YOURS; S.text(c, better ? 'EQUIP NOW' : 'COLLECT', 136 * SC, by + 7 * SC, 50, INK, null); S.text(c, better ? 'COLLECT' : 'EQUIP', 190 * SC, by + 8 * SC, 34, '#C8C0D8', INK); c.globalAlpha = 1; }
  }

  /* ======================================================== the frame */
  var PIECE = {
    dur: T.end,
    T: T, ok: false,
    boot: function () { var P = this; window.PEOPLE.ready(function () { var go = function () { (function (cb) { cb(); })(function () { try { bakeWorld(); bakeChest(); wpix(TI.k, HOLD_ANG, FR); P.ok = true; ok = true; window.PIECE = P; } catch (e) { ERR.push(String(e.stack || e)); console.error(e); } }); }; if (DJ.ready) go(); else DJ.boot(go); }); },
    draw: function (c, t, S) {
      if (!ok) { c.fillStyle = '#000'; c.fillRect(0, 0, 1280, 720); S.text(c, 'LOADING', 640, 360, 40, '#888'); return; }
      try {
        c.imageSmoothingEnabled = false;
        if (t < T.cut1) { g4.save(); g4.imageSmoothingEnabled = false; g4.clearRect(0, 0, 320, 180); shot1(g4, t); g4.restore(); c.drawImage(A4, 0, 0, 1280, 720); }
        else if (t < T.hero) { g4.save(); g4.imageSmoothingEnabled = false; g4.clearRect(0, 0, 320, 180); shot2(g4, t); g4.restore(); c.drawImage(A4, 0, 0, 1280, 720);
          var ca = t - T.catchT; if (ca >= 100 && t < T.fly0 + 200) { var na = eo(seg(t, T.catchT + 100, T.catchT + 260)), out = 1 - seg(t, T.fly0, T.fly0 + 200);
            c.globalAlpha = na * out; S.text(c, TI.n, 880, 230 - R((1 - na) * 30), 40, TI.c, '#0A0410'); S.text(c, TI.name, 880, 300 - R((1 - na) * 30), ca < 180 ? 92 : 80, CREAM, INK); c.globalAlpha = 1; }
          temperUI(c, t, S); }
        else { g6.save(); g6.imageSmoothingEnabled = false; g6.clearRect(0, 0, 214, 120); shot3(g6, t); g6.restore(); c.drawImage(A6, 0, 0, 1284, 720); shot3UI(c, t, S); }
      } catch (e) { ERR.push(String(e.stack || e)); c.fillStyle = '#f00'; c.fillText(String(e), 20, 20); }
    }
  };
  STAGE.ready(function () { PIECE.boot(); });
  window.A13 = { T: T, err: ERR, oneIn: ONE_IN };
})();
