/* DAILY concept 274-A: THE DEEP HAUL. The page is a cut through the sea under our ship: today's prize hangs on the winch chain in a shaft of light, tomorrow's waits
   deeper in the dark, the KRAKEN'S CHEST glows on the sea bed. One lime button: HAUL IT UP! The winch pulls it through the surface (the heavier the prize, the
   longer the pull and the bigger the splash), then the shared pay-off. LAB ONLY. Art canvas 640 x 292 at 2x. */
(function () {
  'use strict';
  var K = window.K274, S = K.S, INK = K.INK, bg = null, ship = null, me = null, CXH = 392, SURF = 56, NY = 278, fishS = null, weed = null;
  var WATER = [[56, '#46AFC6'], [70, '#2C8CB2'], [96, '#1F6C9C'], [130, '#175284'], [170, '#113E6A'], [210, '#0C2B50'], [250, '#081C3A']];
  function todayY(r) { return Math.min(244, 84 + K.prizeH(r) * 2); }

  function bake() {
    bg = K.cv(640, 292); var g = bg.getContext('2d'), i, x, y;
    /* dawn sky in flat bands, a low sun, two cloud banks, a far island */
    [[0, '#3A2A6A'], [12, '#6A3A7E'], [24, '#B8527A'], [36, '#F08A5A'], [46, '#FFC86A']].forEach(function (b, j, a) { g.fillStyle = b[1]; g.fillRect(0, b[0], 640, (a[j + 1] ? a[j + 1][0] : SURF) - b[0]); });
    g.fillStyle = '#FFF0A8'; for (y = 0; y < 22; y++) { var hw = Math.round(Math.sqrt(22 * 22 - (22 - y) * (22 - y))); g.fillRect(530 - hw, SURF - 22 + y, hw * 2, 1); } g.fillStyle = '#FFFFFF'; g.fillRect(520, 44, 20, 12);
    function cloud(cx, cy, w, col) { g.fillStyle = col; g.fillRect(cx - w, cy, w * 2, 4); g.fillRect(cx - w + 8, cy - 4, w * 2 - 20, 4); g.fillRect(cx - w + 20, cy - 8, w - 8, 4); }
    cloud(90, 20, 44, '#7A4486'); cloud(470, 14, 36, '#8A4A86'); cloud(600, 30, 30, '#D8688A');
    g.fillStyle = '#5A3A72'; for (x = 0; x < 70; x++) { var hh = Math.round(10 * Math.sin(x / 70 * 3.14) + 3 * Math.sin(x / 9)); g.fillRect(556 + x, SURF - Math.max(0, hh), 1, Math.max(0, hh)); }
    /* the sea: flat bands, darker with every fathom */
    WATER.forEach(function (b, j, a) { g.fillStyle = b[1]; g.fillRect(0, b[0], 640, (a[j + 1] ? a[j + 1][0] : 292) - b[0]); });
    /* band edges break up in steps so the bands do not read as stripes */
    WATER.forEach(function (b, j) { if (!j) return; g.fillStyle = b[1]; for (x = 0; x < 640; x += 8) { var up = Math.floor(K.hash(x, j) * 3) * 2; g.fillRect(x, b[0] - up, 8, up); } });
    /* shafts of light from the surface (light may be soft: one flat tone each) */
    function shaft(x0, x1, x2, x3, yb, a) { g.fillStyle = 'rgba(200,246,255,' + a + ')'; for (y = SURF; y < yb; y += 2) { var u = (y - SURF) / (yb - SURF); g.fillRect(Math.round((x0 + (x2 - x0) * u) / 2) * 2, y, Math.round(((x1 + (x3 - x1) * u) - (x0 + (x2 - x0) * u)) / 2) * 2, 2); } }
    shaft(330, 450, 286, 500, 236, 0.10); shaft(356, 424, 330, 456, 216, 0.10); shaft(120, 160, 70, 130, 170, 0.06); shaft(520, 548, 540, 590, 150, 0.05);
    /* the sea bed: dark rock in two tones, a few hard-lit tops */
    g.fillStyle = '#050E22'; for (x = 0; x < 640; x += 2) { var h1 = 14 + Math.round(5 * Math.sin(x / 37) + 4 * Math.sin(x / 11 + 2) + (x < 220 ? (220 - x) / 16 : 0)); g.fillRect(x, 292 - h1, 2, h1); }
    g.fillStyle = '#0D2A48'; for (x = 0; x < 640; x += 2) { h1 = 14 + Math.round(5 * Math.sin(x / 37) + 4 * Math.sin(x / 11 + 2) + (x < 220 ? (220 - x) / 16 : 0)); if (K.hash(x, 77) > 0.45) g.fillRect(x, 292 - h1, 2, 2); }
    g.fillStyle = '#03081A'; [[8, 30, 26], [596, 34, 30], [206, 16, 18], [338, 12, 14]].forEach(function (r) { for (x = 0; x < r[1]; x += 2) { var rh = Math.round(r[2] * Math.sin((x + 1) / r[1] * 3.14)); g.fillRect(r[0] + x, 292 - rh, 2, rh); } });
    /* our ship, seen from the side, bow to the right: built once */
    ship = K.sprite(340, 100, function (x, y) { var X = x + 20, Y = y - 12, top = X < 96 ? 24 : 36, bot = 82; if (X > 318) top = 36 - Math.round((X - 318) * 0.22); if (X < 74) bot = 82 - Math.round(Math.pow((74 - X) / 44, 1.6) * 34); if (X > 282) bot = 82 - Math.round(Math.pow((X - 282) / 70, 2) * 50);
      if (X < 30 || X > 352 || Y < top || Y > bot) return null;
      var dxp, on = false; [112, 160, 208, 256].forEach(function (px) { dxp = (X - px) * (X - px) + (Y - 49) * (Y - 49); if (dxp < 7) on = 1; else if (dxp < 14) on = on || 2; }); if (Y < SURF - 2 && on === 1) return '#1A1024'; if (Y < SURF - 2 && on === 2) return '#FFC440';
      if (X < 96 && Y >= 29 && Y <= 33 && ((X - 40) % 14) < 8 && X > 40 && X < 90) return '#FFE89A';
      if (Y - top < 2) return '#F4C46A'; if (Y - top < 3) return '#B8762E';
      if (Y >= 40 && Y <= 42 && Y < SURF) return '#FFC440'; if (Y === 43 && Y < SURF) return '#C8780E';
      var seam = (Y % 6) === 0, shade = (Math.floor(Y / 6) % 2);
      if (Y >= SURF) { if (Y > bot - 3) return '#1C2C46'; return seam ? '#22344E' : shade ? '#34506E' : '#2C4462'; }
      return seam ? '#5E2C12' : shade ? '#9A5226' : '#8A481F'; });
    fishS = K.sprite(11, 7, function (x, y) { var b = (x - 6) * (x - 6) / 16 + (y - 3) * (y - 3) / 6 < 1, tl = x < 3 && Math.abs(y - 3) <= x + 1 && Math.abs(y - 3) >= 0; return b || tl ? '#0C2B50' : null; }, false);
    weed = [0, 1].map(function (f) { return K.sprite(9, 30, function (x, y) { var c = 4 + Math.round(Math.sin(y / 5 + f * 1.6) * 2 * (1 - y / 30)); return Math.abs(x - c) <= (y > 22 ? 1 : 0.6) ? (y < 8 ? '#1E7A6A' : '#125A5A') : null; }, '#04101E'); });
  }

  function chain(g, x, y0, y1, jit) { for (var y = y0, i = 0; y < y1; y += 5, i++) { var deep = y > SURF, ox = jit && (i % 2) ? jit : 0; g.fillStyle = INK; g.fillRect(x - 3 + ox, y, 6, 6); g.fillStyle = i % 2 ? (deep ? '#8AA6C8' : '#D8DCEC') : (deep ? '#5E7EA6' : '#A8AEC8'); if (i % 2) g.fillRect(x - 1 + ox, y + 1, 2, 4); else g.fillRect(x - 2 + ox, y + 1, 4, 4); } }
  function sling(g, x, yHook, w, yTop) { var n = Math.max(1, yTop - yHook); for (var i = 0; i < n; i += 2) { var u = i / n, dx = Math.round(u * w / 2 / 2) * 2; g.fillStyle = INK; g.fillRect(x - dx - 3, yHook + i, 4, 3); g.fillRect(x + dx - 1, yHook + i, 4, 3); g.fillStyle = '#E8C888'; g.fillRect(x - dx - 2, yHook + i, 2, 2); g.fillRect(x + dx, yHook + i, 2, 2); }
    g.fillStyle = INK; g.fillRect(x - 5, yHook - 6, 10, 8); g.fillStyle = '#FFC440'; g.fillRect(x - 4, yHook - 5, 8, 6); g.fillStyle = '#FFF0A8'; g.fillRect(x - 4, yHook - 5, 3, 2); }
  function beam(g, x, y, w, h, c) { g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = c || '#7A4420'; g.fillRect(x, y, w, h); g.fillStyle = '#A8642E'; g.fillRect(x, y, w, 1); }
  function drawShip(g, t, dy, crank) {
    g.drawImage(ship, 20, -12 + dy);
    /* mast and the furled sail */
    beam(g, 196, 0, 6, 36 + dy, '#6A3A1A'); beam(g, 146, 6 + dy, 106, 4, '#6A3A1A'); g.fillStyle = INK; g.fillRect(151, 9 + dy, 96, 9); g.fillStyle = '#F4E6C8'; g.fillRect(152, 10 + dy, 94, 7); g.fillStyle = '#C8B48E'; for (var i = 0; i < 6; i++) g.fillRect(160 + i * 16, 10 + dy, 2, 7); g.fillStyle = '#FFFFFF'; g.fillRect(152, 10 + dy, 94, 2);
    /* the davit over the bow with its pulley, and the winch with its crank */
    beam(g, 326, 12 + dy, 5, 24); beam(g, 326, 8 + dy, 70, 5); beam(g, 331, 26 + dy, 4, 4); beam(g, 336, 21 + dy, 4, 4); beam(g, 341, 16 + dy, 4, 4);
    g.fillStyle = INK; g.fillRect(387, 6 + dy, 11, 11); g.fillStyle = '#FFC440'; g.fillRect(388, 7 + dy, 9, 9); g.fillStyle = '#8A4A08'; g.fillRect(391, 10 + dy, 3, 3);
    g.fillStyle = INK; g.fillRect(297, 22 + dy, 20, 14); g.fillStyle = '#8A90B0'; g.fillRect(298, 23 + dy, 18, 12); g.fillStyle = '#C8CCE0'; for (i = 0; i < 4; i++) g.fillRect(299 + i * 5, 23 + dy + ((i + crank) % 2), 2, 11);
    var ca = crank * 0.785, hx = Math.round(307 + Math.cos(ca) * 7), hy = Math.round(28 + dy + Math.sin(ca) * 7); g.fillStyle = INK; g.fillRect(Math.min(306, hx - 1), Math.min(27 + dy, hy - 1), Math.abs(hx - 306) + 4, Math.abs(hy - 27 - dy) + 4); g.fillStyle = '#FFC440'; g.fillRect(hx - 1, hy - 1, 4, 4);
  }

  var el = {};
  function build() { K.clearUI(); var ui = K.ui, r = K.today(), n = K.tomorrow(), c = S.claimed, show = c ? n : r;
    K.luckPos = { x: 392, y: 40 };
    el.day = K.txt(ui, 'DAY ' + S.day, { x: 44, y: 172, size: 76, col: '#FFE08A', st: 8 });
    K.sticker(ui, c ? 'CLAIMED!' : (S.streak > 0 ? 'STREAK ' + S.streak + '!' : 'FIRST DAY!'), { x: 250, y: 186, size: 30, rot: -5, bg: c ? '#5CE06A' : '#FF4A8A', col: c ? '#06280E' : '#FFFFFF' });
    K.txt(ui, c ? 'TOMORROW:' : null, { x: 46, y: 250, size: 30, col: '#BFE8FF' }).textContent = c ? 'TOMORROW:' : '';
    K.txt(ui, show.name + (c ? '' : '!'), { x: 44, y: c ? 284 : 254, size: 56, col: show.col, st: 7 });
    K.getLine(ui, show, { x: 46, y: c ? 344 : 318, size: 36, long: true });
    if (!c && r.floor) { var f = K.txt(ui, null, { x: 46, y: 360, size: 26 }); var a = K.mk('i', '', f); a.textContent = r.floor[0]; a.style.color = r.floor[1]; K.mk('i', '', f).textContent = ' OR BETTER INSIDE'; }
    if (c) el.btn = K.button(ui, { x: 40, y: 400, w: 372, h: 84, label: 'BACK IN ' + K.back(), look: 'dull', size: 44 });
    else el.btn = K.button(ui, { x: 40, y: r.floor ? 398 : 388, w: 372, h: 104, label: 'HAUL IT UP!', look: 'lime', go: true, size: 60, onClick: K.claim });
    el.btn.id = 'claim';
    /* the sounding line on the right: the week at a glance */
    for (var i = 0; i < 7; i++) { var y = 122 + i * 62, d = K.reward(i, S.total - (S.day - 1) + i), done = i + 1 < S.day || (c && i + 1 === S.day); K.txt(ui, '' + (i + 1), { x: 1262, y: y + 14, size: 30, align: 'r', col: i + 1 === S.day && !c ? '#C8FF5A' : done ? '#7C8AB8' : '#FFFFFF' }); }
    /* the two far prizes of the month, named where they lie */
    var tot = S.total + (c ? 1 : 0); K.sticker(ui, 'DAY 30', { x: 1060, y: 412, size: 24, rot: -4, bg: '#F06AC0', col: '#2A0624' }); if (tot < 15) K.sticker(ui, 'DAY 15', { x: 430, y: 408, size: 24, rot: 4, bg: '#3CE0C4', col: '#04282A' });
    K.sticker(ui, c ? 'DAY ' + ((S.day + 1) % 7 + 1) : 'TOMORROW', { x: 610, y: 508, size: 24, rot: -4, bg: '#FFE23C' });
    if (c) K.sticker(ui, 'TOMORROW', { x: 560, y: 150, size: 34, rot: -6, bg: '#FFE23C' });
  }

  function bubbles(g, t, x, y, n, seed, spread) { for (var i = 0; i < n; i++) { var per = 2600 + K.hash(seed, i) * 2400, age = (t + K.hash(seed + 1, i) * per) % per, by = y - age * 0.045, bx = x + (K.hash(seed + 2, i) - 0.5) * spread + Math.round(Math.sin(age / 300 + i) * 2); if (by < SURF + 2) continue; var big = K.hash(seed + 3, i) > 0.6; g.fillStyle = 'rgba(210,246,255,.75)'; g.fillRect(Math.round(bx / 2) * 2, Math.round(by / 2) * 2, big ? 4 : 2, big ? 4 : 2); if (big) { g.fillStyle = '#FFFFFF'; g.fillRect(Math.round(bx / 2) * 2, Math.round(by / 2) * 2, 2, 2); } } }

  function draw(g, t, tc) {
    var r = S.phase === 'claim' ? S.r : K.today(), nx = K.tomorrow(), c = S.claimed, tier = r.tier, i;
    var TY = todayY(r), py = TY, dip = 0, shipDy = Math.floor(t / 900) % 2, crank = Math.floor(t / 600) % 8, jit = 0, gap = 0, out = false, tA = 450, rise = 1050 + 280 * tier, tSurf = tA + rise, tF = tSurf + 420, T = null;
    if (tc >= 0) { crank = Math.floor(tc / (70 + tier * 12)) % 8;
      if (tc < tA) { var a = tc / tA; dip = Math.round(Math.sin(a * 3.14) * 4); py = TY + dip; jit = Math.floor(tc / 50) % 2 ? 1 : -1; gap = a > 0.5 ? 1 : 0; }
      else if (tc < tSurf) { var u = (tc - tA) / rise, e = u * u * (tier >= 2 ? (0.6 + 0.4 * u) : 1); /* the heavy ones hang back, then come */ if (tier >= 2) e = Math.min(1, e + 0.03 * Math.sin(u * 3.14 * (3 + tier))); py = Math.round(TY + (SURF + 26 - TY) * e); jit = Math.floor(tc / 40) % 2 ? 1 : -1; shipDy = 1 + Math.min(3, 1 + (tier >> 1)) * (u < 0.9 ? 1 : 0); gap = 1; }
      else if (tc < tF) { u = (tc - tSurf) / (tF - tSurf); py = Math.round(SURF + 26 - 34 * K.ease(u)); shipDy = 1; gap = 2; }
      else out = true; }
    g.drawImage(bg, 0, 0);
    /* surface glints */
    g.fillStyle = '#E8FFF9'; for (i = 0; i < 26; i++) { var gx = (i * 53 + Math.floor(t / 700 + i) % 3 * 6) % 640; g.fillRect(gx, SURF + (i % 3) * 4, 10 + (i % 4) * 4, 2); }
    /* sea weed, fish */
    [[30, 0], [246, 1], [612, 0], [356, 1], [182, 0]].forEach(function (w, j) { g.drawImage(weed[(Math.floor(t / 800) + w[1]) % 2], w[0], 252 + (j % 2) * 6); });
    for (i = 0; i < 5; i++) { var per = 26000 + i * 7000, fu = ((t + i * 9000) % per) / per, fx = Math.round((i % 2 ? 1 - fu : fu) * 700 - 30), fy = 100 + i * 34 + Math.round(Math.sin(t / 900 + i) * 3); g.save(); if (i % 2) { g.translate(fx + 11, fy); g.scale(-1, 1); g.drawImage(fishS, 0, 0); } else g.drawImage(fishS, fx, fy); g.restore(); }
    /* the two far prizes of the month on the sea bed: the DEEP-SEA CHEST (day 15) and the KRAKEN'S CHEST (day 30) with its own glow */
    var tot = S.total + (c ? 1 : 0); if (tot < 15) K.prize(g, { chest: 'deepsea' }, 262, 284, { dim: ['#081C3A', 0.5] });
    var gl = Math.floor(t / 500) % 2; K.glow(g, 506, 250, 96, 46, '240,106,192', gl ? 0.09 : 0.07, 4);
    K.prize(g, { chest: 'kraken' }, 506, 286, { dim: ['#081C3A', 0.34] }); K.orbit(g, 506, 246, 70, 30, t * 0.6, 4, '#F06AC0');
    /* tomorrow's prize, deeper on the chain (after the claim: the day after) */
    var deeper = c ? K.reward((S.day + 1) % 7, S.total + 2) : nx; chain(g, CXH, (c ? todayY(nx) : py) - 2, NY - K.prizeH(deeper) - 10, 0); sling(g, CXH, NY - K.prizeH(deeper) - 8, K.prizeW(deeper) - 14, NY - K.prizeH(deeper) + 4);
    K.prize(g, deeper, CXH, NY, { dim: ['#0C2B50', 0.34] });
    /* the ship above, the chain down to today's prize */
    drawShip(g, t, shipDy, crank);
    if (me) PEOPLE.draw(g, me, 284, 36 + shipDy, { size: 'small', anim: tc >= 0 ? 'cheer' : 'idle', tick: Math.floor(t / 200), k: 1 });
    var show = c ? nx : r, sy = c ? todayY(nx) : py, hTop = sy - K.prizeH(show) * 2;
    if (!out) { chain(g, CXH, 17 + shipDy, hTop - 14, jit); sling(g, CXH, hTop - 12, K.prizeW(show) * 2 - 30, hTop + 8);
      if (!c) { /* the pool of light behind today's prize */ K.glow(g, CXH, sy - K.prizeH(show), K.prizeW(show) * 1.9, K.prizeH(show) * 1.8, '255,246,176', 0.07, 5); }
      var bob = tc < 0 ? Math.round(Math.sin(t / 700)) : 0;
      K.prize(g, show, CXH, sy + bob, { k: 2, gap: gap, gapCol: show.col, dim: c ? ['#175284', 0.22] : null });
      if (!c) { K.orbit(g, CXH, sy - K.prizeH(show), K.prizeW(show) * 1.2, K.prizeH(show) * 0.9, t, 7, show.col); bubbles(g, t, CXH, sy - K.prizeH(show) * 2, 7, 5, K.prizeW(show) * 1.6); }
    } else chain(g, CXH, 17 + shipDy, 40, 0);
    bubbles(g, t, 506, 210, 4, 21, 90); bubbles(g, t, 120, 270, 3, 31, 60);
    /* the film: a trail of bubbles on the way up, the splash at the surface */
    if (tc >= tA && tc < tSurf + 500) { g.fillStyle = '#E8FFF9'; for (i = 0; i < 26 + tier * 10; i++) { var born = tA + K.hash(i, 41) * rise, age = tc - born; if (age < 0 || age > 900) continue; var u2 = (born - tA) / rise, e2 = u2 * u2, y0 = TY + (SURF + 26 - TY) * e2, bx = CXH + (K.hash(i, 42) - 0.5) * K.prizeW(r) * 2.2, by = y0 + 6 + age * 0.02, sz = K.hash(i, 43) > 0.6 ? 4 : 2; if (by > SURF + 2) g.fillRect(Math.round(bx / 2) * 2, Math.round(by / 2) * 2, sz, sz); } }
    if (tc >= tSurf - 120 && tc < tSurf + 1100) { var s = tc - (tSurf - 120), W = K.prizeW(r); g.fillStyle = '#FFFFFF'; for (i = 0; i < 22 + tier * 12; i++) { var dir = (K.hash(i, 51) - 0.5) * 2, vx = dir * (0.05 + tier * 0.012 + K.hash(i, 52) * 0.07), vy = -(0.16 + K.hash(i, 53) * (0.16 + tier * 0.035)), px = CXH + dir * W + vx * s, py2 = SURF + 4 + vy * s + 0.00042 * s * s; if (py2 > SURF + 8) continue; sz = K.hash(i, 54) > 0.5 ? 4 : 2; g.fillStyle = K.hash(i, 55) > 0.4 ? '#FFFFFF' : '#9EE6F4'; g.fillRect(Math.round(px / 2) * 2, Math.round(py2 / 2) * 2, sz, sz); }
      /* a white foam crown on the water line */ var fw = Math.min(W * 2.4 + tier * 16, W + s * 0.3), fa = 1 - K.cl((s - 500) / 500); g.fillStyle = 'rgba(255,255,255,' + fa + ')'; g.fillRect(Math.round((CXH - fw) / 2) * 2, SURF - 2, Math.round(fw) * 2, 6); g.fillRect(Math.round((CXH - fw * 0.6) / 2) * 2, SURF - 6, Math.round(fw * 0.6) * 2, 4); }
    /* the week on the sounding line (right edge): a plate, a knot per day, the prize beside its number */
    g.fillStyle = INK; g.fillRect(588, 58, 50, 228); g.fillStyle = '#FFC440'; g.fillRect(590, 60, 46, 224); g.fillStyle = '#101838'; g.fillRect(592, 62, 42, 220);
    for (i = 0; i < 7; i++) { var yy = 64 + i * 31, d = K.reward(i, S.total - (S.day - 1) + i), done = i + 1 < S.day || (c && i + 1 === S.day), now = i + 1 === S.day && !c;
      if (now) { g.fillStyle = Math.floor(t / 400) % 2 ? '#C8FF5A' : '#4CCB18'; g.fillRect(592, yy, 42, 30); g.fillStyle = '#16305A'; g.fillRect(594, yy + 2, 38, 26); }
      else if (i % 2) { g.fillStyle = '#16204A'; g.fillRect(592, yy, 42, 30); }
      var m = K.mini(d); g.save(); if (done) g.globalAlpha = 0.4; g.drawImage(m, 596, yy + 7); g.restore(); if (done) g.drawImage(K.TICK, 598, yy + 9); }
    if (tc >= 0 && tc < tSurf + 300) { var shk = tc > tSurf - 60 ? Math.round((2 + tier) * Math.exp(-(tc - tSurf + 60) / 150)) : (tier >= 2 && tc > tA ? (Math.floor(tc / 60) % 2) : 0); K.cvEl.style.transform = shk ? 'translate(0,' + ((Math.floor(tc / 40) % 2 ? 1 : -1) * shk * 2) + 'px)' : ''; }
    if (tc >= 0) { T = K.finale(g, t, tc, { t0: tF, from: { x: CXH, y: SURF - 8, k: 2 } }); }
  }

  K.boot(function () { bake(); try { me = PEOPLE.avatar(); } catch (e) { me = null; } K.run(build, draw); });
})();
