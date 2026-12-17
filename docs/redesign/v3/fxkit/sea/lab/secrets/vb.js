/* variants for zones 4 to 6 */
(function () {
  'use strict';
  var cl = SK.cl, L = SK.L, pulse = SK.pulse, phase = SK.phase, hs = SK.hs;
  function bubbles(p, t, n, ax, ay, rise, spread, per, col) { for (var i = 0; i < n; i++) { var b = ((t / per + i / n) % 1 + 1) % 1; p.a(1 - b); p(col || '#DFFBFF', ax + Math.sin(b * 7 + i * 2) * spread, ay - b * rise, 1, 1); } p.a(1); }
  function chain(p, t, ax, y0, y1, c0, c1) { for (var i = 0; y0 + i * 2 < y1; i++) p(i % 2 ? c1 : c0, ax + (i % 2 ? 0 : -1), y0 + i * 2, i % 2 ? 1 : 3, 2); }

  // ================= ZONE 4 =================
  SV[4] = [];
  // A: a big corked bottle drifts by the wreck. In it: a ship in a storm. Lightning flashes inside.
  SV[4].push({ n: 'THE STORM IN A BOTTLE', x: 868, y: 2700, tell: 180, quiet: 2600, f: function (p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1700) * 2), Y = bob, i, x = p.x, sun = ph < 0 ? 0 : cl((ph - 500) / 500), tl = ph < 0 ? phase(t, 4400, 520) : (ph < 500 ? ph / 500 : -1), fl = tl >= 0 && (tl < .25 || (tl > .5 && tl < .7)), G = '#8AE8D8', rk = Math.round(Math.sin(t / (sun ? 900 : 260)) * (sun ? 1 : 1.5)), sx = sun ? Math.round(Math.sin(t / 2600) * 5) : 0;
    if (sun) p.glow(-2, Y, 300 + Math.sin(t / 600) * 10 + (ph < 1300 ? (1 - ph / 1300) * 260 : 0), '#FFE08A', .8 * sun); if (fl) p.glow(-2, Y, 330, '#DCEBFF', .95);
    /* the inside: sky, cloud, sea, ship */
    p(sun ? '#6ED0F0' : fl ? '#C8DCF8' : '#1A2A4A', -15, Y - 7, 28, 14); if (sun) { p('#A8E8F8', -15, Y - 1, 28, 3); p('#FFE08A', 7, Y - 6, 4, 4); p('#FFFFFF', 8, Y - 5, 2, 2); p('#FFE08A', 5, Y - 4, 1, 1); p('#FFE08A', 8, Y - 1, 1, 1); p('#FFE08A', 6, Y - 2, 1, 1); p('#FFFFFF', -12, Y - 5, 5, 1); p('#FFFFFF', -11, Y - 6, 3, 1); }
    else { for (i = 0; i < 6; i++) { p(fl ? '#8A9AB8' : '#3A4662', -14 + i * 4.4 + Math.sin(t / 900 + i) * 1, Y - 7 + (i % 2), 6, 3 + (i % 2)); } for (i = 0; i < 9; i++) { var r = ((t / 400 + hs(i, 1)) % 1); p('#8AB8E8', -13 + hs(i, 2) * 25 - r * 2, Y - 3 + r * 6, 1, 1); } }
    for (i = 0; i < 14; i++) p(sun ? '#2A8AD8' : '#12366A', -15 + i * 2, Y + 4 + (Math.sin(t / (sun ? 500 : 190) + i * 1.3) > 0 ? 0 : 1), 2, 3); p(sun ? '#1A6AB8' : '#0A2248', -15, Y + 6, 28, 1);
    var hx = -4 + sx, hy = Y + 2 + (rk > 0 ? 1 : 0); p('#6A3A1A', hx - 3, hy + 1, 8, 2); p('#A8622A', hx - 4, hy, 10, 1); p('#6A3A1A', hx, hy - 6, 1, 6); p('#F4EAD0', hx + 1 + (rk > 0 ? 0 : 0), hy - 5, 3, 4); p('#F4EAD0', hx - 3, hy - 4, 3, 3); p('#B01E3C', hx, hy - 7, 2, 1);
    if (fl) { p('#FFFFFF', 2, Y - 4, 1, 2); p('#FFFFFF', 3, Y - 2, 1, 2); p('#FFFFFF', 2, Y, 1, 2); p('#FFFFFF', 3, Y + 2, 1, 2); p('#FFF6A8', 4, Y - 2, 1, 1); p('#FFF6A8', 1, Y, 1, 1); }
    /* the glass */
    x.globalAlpha = .16; p('#DFFBFF', -16, Y - 8, 30, 16); x.globalAlpha = 1;
    p(G, -15, Y - 9, 28, 1); p(G, -15, Y + 7, 28, 1); p(G, -16, Y - 8, 1, 15); p(G, 13, Y - 8, 1, 4); p(G, 13, Y + 3, 1, 4); p(G, 14, Y - 5, 1, 2); p(G, 14, Y + 2, 1, 2); p(G, 15, Y - 4, 6, 1); p(G, 15, Y + 3, 6, 1); x.globalAlpha = .3; p('#DFFBFF', 15, Y - 3, 6, 6); x.globalAlpha = 1;
    p('#FFFFFF', -13, Y - 7, 8, 1); p('#FFFFFF', -14, Y - 6, 1, 4); p('#FFFFFF', -3, Y - 7, 2, 1);
    p('#8A5A2A', 21, Y - 4, 4, 8); p('#C89A5A', 21, Y - 4, 4, 2); p('#5E3A16', 24, Y - 3, 1, 6);      /* the cork */
    p('#F4EAD0', 16, Y + 4, 3, 4); p('#B01E3C', 17, Y + 5, 1, 1);      /* a tag on the neck */
    if (ph >= 0 && ph < 1100) { for (i = 0; i < 10; i++) { var k = ph / 1100; p.a(1 - k); p('#FFF6C8', Math.cos(i * .63) * k * 30 - 2, Y + Math.sin(i * .63) * k * 20, 1, 1); } p.a(1); }
  } });
  // B: a treasure chest on a rock. It is alive.
  SV[4].push({ n: 'THE CHEST THAT BITES', x: 868, y: 2700, tell: 500, quiet: 2600, f: function (p, t, ph, e) {
    var i, tl = ph < 0 ? pulse(t, 5200, 1500) : 0, op = ph < 0 ? Math.round(tl * 2) : ph < 1200 ? Math.round(Math.sin(cl(ph / 700) * Math.PI * .5) * 9 - cl((ph - 700) / 500) * 5) : 4 + Math.round(Math.sin(t / 900) * .6), W0 = '#4A2A16', W1 = '#8A5228', W2 = '#B87A3A', Gd = '#FFD24A';
    for (i = 0; i < 6; i++) p(['#6CA6C4', '#2C5672', '#2C5672', '#143048', '#143048', '#143048'][i], -16 + i * 2, 8 + i, 32 - i * 5, 1);      /* its rock */
    if (op > 0) { p('#3A0A1E', -10, 0 - op, 21, op + 1); if (op > 3) { p('#FF6A9E', -6, 0 - Math.min(op, 3), 9, Math.min(op, 3) + 1); p('#FF6A9E', -4, 1, 6, 5); p('#C83A72', -1, 0, 1, 5); if (ph > 600) { p(Gd, -2, 3, 3, 3); p('#FFF6A8', -2, 3, 2, 1); } }
      for (i = 0; i < 6; i++) { p('#FFFFFF', -9 + i * 4, -op, 2, Math.min(2, op)); if (op > 4) p('#FFFFFF', -7 + i * 4, -1, 2, 2); }
      if (op <= 3) { p('#FFE08A', -6, -op + (op > 1 ? 1 : 0), 3, 1); p('#FFE08A', 3, -op + (op > 1 ? 1 : 0), 3, 1); p('#12060A', -5 + (e.dx > 0 ? 1 : 0), -op + (op > 1 ? 1 : 0), 1, 1); p('#12060A', 4 + (e.dx > 0 ? 1 : 0), -op + (op > 1 ? 1 : 0), 1, 1); p.glow(0, -op, 90, '#FFD24A', .5); } }
    /* lid */ var ly = -7 - op; p(W0, -9, ly - 1, 19, 1); p(W1, -11, ly, 23, 7); p(W2, -11, ly, 23, 1); p(W0, -11, ly + 6, 23, 1); p(Gd, -11, ly, 2, 7); p(Gd, 10, ly, 2, 7); p(Gd, -1, ly, 3, 7); p('#FFF6A8', -11, ly, 2, 1); p('#FFF6A8', -1, ly, 3, 1);
    /* box */ p(W1, -11, 1, 23, 8); p(W0, -11, 8, 23, 1); p(W2, -11, 1, 23, 1); p(Gd, -11, 1, 2, 8); p(Gd, 10, 1, 2, 8); p(Gd, -1, 1, 3, 4); p('#12060A', 0, 2, 1, 2); p(W0, -7, 4, 1, 3); p(W0, 5, 3, 1, 4);
    if (ph >= 1200) { var z = (t / 1500) % 1; p.a(1 - z); p.txt('#FFE9A8', 'Z', 10 + z * 4, -14 - z * 6); p.a(1); } else if (ph >= 600) bubbles(p, ph * 3, 5, 0, -8, 18, 5, 1500);
  } });
  // C: the captain's portrait still hangs on a piece of the cabin wall. Its eyes follow the hook.
  SV[4].push({ n: 'THE PAINTING THAT WATCHES', x: 868, y: 2700, tell: 500, quiet: 2600, f: function (p, t, ph, e) {
    var i, sw = Math.round(Math.sin(t / 1500) * 1), bl = pulse(t, 5000, 260) > .3, hat = ph < 0 ? 0 : ph < 1200 ? Math.round(Math.sin(ph / 1200 * Math.PI) * 5) : 0, Gd = '#FFD24A', G0 = '#B8862A';
    for (i = 0; i < 4; i++) { p(i % 2 ? '#34587A' : '#2A4A68', -16, -16 + i * 9, 33, 9); p('#16304A', -16, -8 + i * 9, 33, 1); } p('#16304A', -16, 20, 4, 2); p('#16304A', 10, 20, 7, 3); p('#7AB0D0', -16, -16, 33, 1);      /* the wall */
    p('#C8D8E8', 0, -14, 1, 1); p('#12060A', sw - 1, -13, 1, 2); p('#12060A', sw + 1, -13, 1, 2);
    var X = sw; p(G0, X - 9, -11, 19, 23); p(Gd, X - 9, -11, 19, 1); p(Gd, X - 9, -11, 1, 23); p('#FFF6A8', X - 8, -10, 2, 1); p('#3A2A4A', X - 7, -9, 15, 19);
    p('#1E3A6A', X - 5, 4, 11, 6); p(Gd, X - 1, 5, 1, 1); p(Gd, X - 1, 7, 1, 1); p('#E8B088', X - 3, -3, 7, 7); p('#F4EAD0', X - 3, 2, 7, 3); p('#F4EAD0', X - 2, 5, 5, 1);      /* coat, face, beard */
    p('#12060A', X - 5, -5 - hat, 11, 2); p('#12060A', X - 3, -8 - hat, 7, 3); p(Gd, X - 3, -6 - hat, 7, 1); p('#FFFFFF', X, -8 - hat, 1, 1);      /* the hat */
    if (bl && ph < 0) { p('#8A5A48', X - 2, -1, 2, 1); p('#8A5A48', X + 1, -1, 2, 1); } else { p('#FFFFFF', X - 2, -1, 2, 1); p('#FFFFFF', X + 1, -1, 2, 1); p('#12060A', X - 2 + (e.dx > 0 ? 1 : 0), -1, 1, 1); p('#12060A', X + 1 + (e.dx > 0 ? 1 : 0), -1, 1, 1); }
    if (ph >= 0) { p('#B01E3C', X - 1, 3, 3, 1); if (ph < 1200) p.glow(X, 0, 200, '#FFE08A', .6 * (1 - ph / 1200)); p('#FFF6A8', X - 9 + Math.floor(t / 90) % 19, -11, 2, 1); }
  } });

  // ================= ZONE 5 =================
  SV[5] = [];
  // A: a drinks machine hangs on a chain, just out of reach of the giant stone fingers. It still has power, sometimes.
  SV[5].push({ n: 'THE DRINKS MACHINE', x: 404, y: 3372, tell: 200, quiet: 2600, f: function (p, t, ph, e) {
    var sw = Math.round(Math.sin(t / 2100) * 1.5), X = sw, i, j, tl = ph < 0 ? phase(t, 5200, 800) : -1, fl = tl >= 0 && (Math.floor(tl * 9) % 3 !== 1), on = ph >= 0 ? (ph < 300 ? Math.floor(ph / 60) % 2 === 0 : true) : fl, B0 = '#122A3A', B1 = '#2A566E', B2 = '#5A9AB4', CAN = ['#FF5A78', '#FFD24A', '#6EF0C8', '#7AA8FF'];
    chain(p, t, Math.round(sw * .5), -40, -17, '#16283A', '#3E6078');
    if (on) { p.glow(X - 2, -5, ph >= 0 ? 330 + Math.sin(t / 400) * 10 + (ph < 1200 ? (1 - ph / 1200) * 240 : 0) : 210, '#8CF0FF', .85); }
    p(B0, X - 10, -17, 21, 34); p(B1, X - 10, -17, 20, 33); p(B2, X - 10, -17, 20, 1); p(B2, X - 10, -17, 1, 33); p(B0, X - 8, 13, 16, 1);
    p(on ? '#DFFBFF' : '#0A1A26', X - 8, -14, 12, 18);      /* the window */
    for (j = 0; j < 4; j++) { p(on ? '#5A9AB4' : '#16303E', X - 8, -10 + j * 4.5, 12, 1); for (i = 0; i < 4; i++) { if (ph >= 0 && j === 1 && i === 2) continue; var c = CAN[(i + j * 3) % 4]; p(on ? c : '#1E3E50', X - 7 + i * 3, -13 + j * 4.5, 2, 3); if (on) p('#FFFFFF', X - 7 + i * 3, -13 + j * 4.5, 1, 1); } }
    p(B0, X + 6, -14, 3, 9); p(on ? '#FF3C6E' : '#3A1622', X + 7, -13, 1, 1); p(on ? '#7CF29A' : '#16303E', X + 7, -11, 1, 1); p('#06101A', X + 7, -8, 1, 2);      /* the buttons and the coin slot */
    p('#06101A', X - 7, 7, 14, 4); p(B2, X - 7, 7, 14, 1);      /* the tray */
    p('#2E8E6E', X - 10, -18, 4, 1); p('#2E8E6E', X - 9, -19, 1, 1); p('#2E8E6E', X + 5, -18, 3, 1); p('#4A8098', X + 8, 2, 2, 2); p('#4A8098', X - 10, 10, 2, 3); for (i = 0; i < 4; i++) p('#1E6A5A', X + 9 + Math.round(Math.sin(t / 800 + i * .6) * (i * .4)), 16 + i, 1, 1);
    if (ph >= 0) { var k = cl((ph - 250) / 450), cy = ph < 700 ? L(-8, 8, k * k) : 8; if (ph > 250 && ph < 2200) { p('#FFD24A', X - 1, cy, 3, 2); p('#FFFFFF', X - 1, cy, 1, 1); }
      /* an arm comes up from below and takes the can */ var arm = ph < 700 ? 0 : ph < 1500 ? cl((ph - 700) / 500) : ph < 2200 ? 1 - cl((ph - 1700) / 500) : 0; if (arm > 0) for (i = 0; i < 16 * arm; i++) { p('#8A4AC8', X + 1 + Math.round(Math.sin(i * .5 + t / 200) * 1.2), 26 - i, 2, 1); p('#C89AF0', X + 1 + Math.round(Math.sin(i * .5 + t / 200) * 1.2), 26 - i, 1, 1); }
      if (ph > 1200) { p('#FF3C6E', X - 6, 14, 1, 1); p.a(.5 + .5 * Math.sin(t / 300)); p.txt('#7CF29A', 'OPEN', X - 8, -24); p.a(1); } }
  } });
  // B: a telephone on a chained shelf. It rings. Nobody is here to answer.
  SV[5].push({ n: 'THE PHONE THAT RINGS', x: 404, y: 3372, tell: 300, quiet: 2600, f: function (p, t, ph, e) {
    var i, tl = ph < 0 ? phase(t, 4600, 1100) : -1, sh = tl >= 0 && tl % .5 < .32 ? (Math.floor(t / 50) % 2 ? 1 : -1) : 0, R0 = '#7A1226', R1 = '#D82A48', R2 = '#FF7A8A', up = ph < 0 ? 0 : ph < 1200 ? cl(ph / 700) : 1, ry = -5 - Math.round(up * 14 + (up >= 1 ? Math.sin(t / 900) * 2 : 0)), rx = sh + Math.round(up * 6 + (up >= 1 ? Math.sin(t / 1300) * 2 : 0));
    chain(p, t, -10, -40, 6, '#16283A', '#3E6078'); chain(p, t, 10, -40, 6, '#16283A', '#3E6078'); p('#1E4258', -13, 6, 27, 3); p('#4A8098', -13, 6, 27, 1); p('#0C2030', -13, 9, 27, 1);
    p(R0, sh - 7, -1, 15, 7); p(R1, sh - 7, -1, 14, 6); p(R1, sh - 5, -3, 11, 2); p(R2, sh - 5, -3, 10, 1); p.ell('#F4EAD0', sh, 2, 3, 2); p('#12060A', sh, 2, 1, 1); p(R0, sh - 2, 0, 1, 1); p(R0, sh + 2, 0, 1, 1); p(R0, sh - 2, 4, 1, 1); p(R0, sh + 2, 4, 1, 1);
    for (i = 0; i < 8 + up * 12; i++) p(i % 2 ? '#12060A' : '#3A1622', L(sh + 7, rx + 7, i / (8 + up * 12)) + (i % 2), L(3, ry + 3, i / (8 + up * 12)), 1, 1);      /* the curly cord */
    p(R0, rx - 8, ry, 17, 2); p(R1, rx - 8, ry, 16, 1); p(R1, rx - 9, ry + 1, 4, 3); p(R1, rx + 6, ry + 1, 4, 3); p(R0, rx - 9, ry + 3, 4, 1); p(R0, rx + 6, ry + 3, 4, 1);
    if (sh) { for (i = 0; i < 3; i++) { p('#FFFFFF', -12 - i * 2, -7 + i, 1, 1); p('#FFFFFF', -13 - i * 2, -4 - i * 0 + i, 1, 1); p('#FFFFFF', 12 + i * 2, -7 + i, 1, 1); p('#FFFFFF', 13 + i * 2, -4 + i, 1, 1); } }
    if (ph >= 0) bubbles(p, t, ph < 1200 ? 7 : 3, rx - 7, ry, 20, 3, ph < 1200 ? 700 : 2200);
  } });
  // C: a stone head on chains, wearing headphones. It nods.
  SV[5].push({ n: 'THE HEAD THAT LISTENS', x: 404, y: 3376, tell: 400, quiet: 2600, f: function (p, t, ph, e) {
    var i, bt = ph < 0 ? (pulse(t, 5000, 1600) > 0 ? Math.round(Math.abs(Math.sin(t / 160)) * 1.4) : 0) : Math.round(Math.abs(Math.sin(t / 150)) * 2), Y = bt, S0 = '#0C2030', S1 = '#1E4258', S2 = '#4A8098', lit = ph >= 0;
    chain(p, t, -8, -42, -14, '#16283A', '#3E6078'); chain(p, t, 8, -42, -14, '#16283A', '#3E6078');
    if (lit) p.glow(0, Y - 4, 240 + (ph < 1200 ? (1 - ph / 1200) * 240 : 0), '#67E8F9', .7);
    p(S1, -8, Y - 14, 17, 28); p(S2, -8, Y - 14, 17, 1); p(S2, -8, Y - 14, 1, 28); p(S0, 8, Y - 14, 1, 28); p(S0, -8, Y + 13, 17, 1); p(S0, -7, Y - 8, 15, 2); p(S1, -2, Y - 6, 4, 9); p(S2, -2, Y - 6, 1, 9); p(S0, -3, Y + 3, 6, 1); p(S0, -4, Y + 7, 9, 1); p(S1, -6, Y + 14, 13, 3); p(S0, -6, Y + 16, 13, 1);
    p(lit ? '#DFFBFF' : S0, -6, Y - 6, 3, 2); p(lit ? '#DFFBFF' : S0, 3, Y - 6, 3, 2);
    p('#FF8A1E', -9, Y - 16, 19, 2); p('#FFB86A', -9, Y - 16, 19, 1); p('#FF8A1E', -11, Y - 9, 3, 8); p('#FF8A1E', 8, Y - 9, 3, 8); p('#12060A', -11, Y - 7, 1, 4); p('#12060A', 10, Y - 7, 1, 4); p('#FF8A1E', -10, Y - 14, 1, 5); p('#FF8A1E', 9, Y - 14, 1, 5);
    for (i = 0; i < (lit ? 4 : 1); i++) { var z = ((t / 1700 + i / 4) % 1); if (!lit && !pulse(t, 5000, 1600)) break; p.a(1 - z); var nx = 13 + i * 3 + Math.sin(z * 6 + i) * 2, ny = Y - 10 - z * 16; p(lit ? '#67E8F9' : '#DFFBFF', nx, ny, 1, 4); p(lit ? '#67E8F9' : '#DFFBFF', nx - 1, ny + 3, 2, 2); p(lit ? '#67E8F9' : '#DFFBFF', nx, ny, 3, 1); } p.a(1);
  } });

  // ================= ZONE 6 =================
  SV[6] = [];
  // A: a small anglerfish reads a book by its own lamp. Every few seconds it turns a page.
  SV[6].push({ n: 'THE ANGLER WHO READS', x: 330, y: 4656, tell: 150, quiet: 2600, f: function (p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1500) * 1.5), Y = bob, i, tl = ph < 0 ? phase(t, 5000, 500) : phase(t, 3800, 500), look = ph >= 0 && ph < 1200, F0 = '#120A22', F1 = '#34205A', F2 = '#6A4A9A', br = ph >= 0 ? 1 : .6;
    p.glow(-11, Y + 1, (150 + Math.sin(t / 300) * 8) * (ph >= 0 ? 1.6 : 1) + (look ? (1 - ph / 1200) * 220 : 0), '#FFE08A', .85 * br);
    if (ph >= 0) { for (i = 0; i < 4; i++) { p(['#B01E3C', '#2A6AD8', '#2E8E6E', '#B8862A'][i], -1 + (i % 2), Y + 13 + i * 2, 9, 2); p('#F4EAD0', 7 + (i % 2), Y + 13 + i * 2, 1, 2); } }      /* found: it has brought the rest of its books */
    p.ell(F0, 4, Y, 9, 8); p.ell(F1, 3, Y - 1, 8, 7); p(F2, -2, Y - 7, 7, 1); p(F0, 12, Y - 2, 3, 5); p(F1, 14, Y - 5, 3, 4); p(F1, 14, Y + 2, 3, 4); p(F0, 16, Y - 1, 1, 3);      /* body and tail */
    p(F0, 1, Y - 10, 1, 3); p(F0, -1, Y - 12, 2, 2); p(F0, -4, Y - 13, 3, 1); p(F0, -7, Y - 12, 3, 1); p(F0, -9, Y - 11, 2, 1); p(F0, -10, Y - 10, 1, 3);      /* the rod on its head bends forward over the book */
    p('#FFF6A8', -11, Y - 7, 3, 3); p('#FFFFFF', -10, Y - 6, 1, 1);
    p('#FFFFFF', -4, Y - 4, 4, 4); var ex = look ? -3 : -4 + (Math.floor(t / 500) % 3 === 2 ? 1 : 0), ey = look ? Y - 3 : Y - 2; p('#12060A', ex, ey, 2, 2);
    if (ph >= 0) { p('#FFD24A', -5, Y - 5, 6, 1); p('#FFD24A', -5, Y - 5, 1, 6); p('#FFD24A', 0, Y - 5, 1, 6); p('#FFD24A', -5, Y, 6, 1); p('#FFD24A', 1, Y - 3, 3, 1); }      /* reading glasses */
    p('#F4EAD0', -4, Y + 3, 2, 1); p('#F4EAD0', -2, Y + 4, 2, 1); p('#F4EAD0', 0, Y + 3, 1, 1);      /* small teeth */
    p(F2, -3, Y + 6, 4, 2); p(F2, -6, Y + 7, 3, 1);      /* a fin holds the book */
    p('#B01E3C', -16, Y + 4, 13, 1 + 4); p('#F4EAD0', -15, Y + 3, 5, 5); p('#F4EAD0', -9, Y + 3, 5, 5); p('#C8B890', -10, Y + 3, 1, 5); for (i = 0; i < 3; i++) { p('#8A7A5A', -14, Y + 4 + i * 1.4, 3, 1); p('#8A7A5A', -8, Y + 4 + i * 1.4, 3, 1); }
    if (tl >= 0) { var px = Math.round(L(-9, -15, tl)), pw = Math.max(1, Math.round(Math.abs(Math.cos(tl * Math.PI)) * 5)); p('#FFFFFF', tl < .5 ? -9 : -10 - pw + 1, Y + 2 - Math.round(Math.sin(tl * Math.PI) * 2), pw, 5); }      /* a page turns */
    if (look) { var s = cl(ph / 200); p.a(ph > 900 ? (1200 - ph) / 300 : 1); p('#F4EAD0', -30, Y - 16, 15, 9); p('#F4EAD0', -18, Y - 8, 2, 2); p.txt('#12060A', 'SHH', -28, Y - 14); p.a(1); }
  } });
  // B: a dead neon sign hangs under the ledge. A letter of it flickers.
  SV[6].push({ n: 'THE SIGN THAT SAYS OPEN', x: 318, y: 4640, tell: 200, quiet: 2600, f: function (p, t, ph, e) {
    var i, sw = Math.round(Math.sin(t / 1900) * 1), X = sw, tl = ph < 0 ? phase(t, 4200, 700) : -1, n = ph < 0 ? 0 : Math.floor(cl(ph / 800) * 4 + .01), all = ph >= 800, flick = ph >= 1200 && hs(Math.floor(t / 80), 5) < .04, Sg = 'OPEN';
    chain(p, t, -12, -30, -9, '#1B112E', '#3E2A5E'); chain(p, t, 12, -30, -9, '#1B112E', '#3E2A5E');
    p('#0A0614', X - 16, -9, 33, 17); p('#1B112E', X - 15, -8, 31, 15); p('#3E2A5E', X - 16, -9, 33, 1);
    if (all && !flick) { p.glow(X, -1, 420 + Math.sin(t / 250) * 14 + (ph < 1400 ? (1 - (ph - 800) / 600) * 200 : 0), '#FF4AB8', .9); p('#7CF2FF', X - 13, 5, 27, 1); p.glow(X, 5, 200, '#7CF2FF', .5); } else p('#22303E', X - 13, 5, 27, 1);
    for (i = 0; i < 4; i++) { var on = (ph >= 0 && i < n && !flick) || (ph < 0 && tl >= 0 && i === 1 && Math.floor(tl * 8) % 2 === 0), ax = X - 13 + i * 7; if (on && !all) p.glow(ax + 2, -2, 110, '#FF4AB8', .8);
      /* letters twice as big as the font: 6 x 10 */ var f = { O: '111101101101111', P: '111101111100100', E: '111100110100111', N: '111101101101101' }[Sg[i]], k; for (k = 0; k < 15; k++) if (f[k] === '1') { p(on ? '#FF4AB8' : '#3A2440', ax + (k % 3) * 2, -7 + Math.floor(k / 3) * 2, 2, 2); if (on) p('#FFD8F0', ax + (k % 3) * 2, -7 + Math.floor(k / 3) * 2, 1, 1); } }
    if (ph >= 1200) for (i = 0; i < 3; i++) { var a = t / (900 + i * 150) + i * 2, fx = X + Math.cos(a) * (20 + i * 2), fy = 10 + Math.sin(a) * 3 + i * 2; p('#05030A', fx, fy, 2, 1); p('#05030A', fx + (Math.sin(a) > 0 ? 2 : -1), fy, 1, 1); }
  } });
  // C: a black cat in a diver's helmet sits on the ledge. Two green eyes in the dark follow the hook.
  SV[6].push({ n: 'THE CAT IN A HELMET', x: 252, y: 4494, tell: 500, quiet: 2600, f: function (p, t, ph, e) {
    var i, tl = ph < 0 ? pulse(t, 4600, 1200) : 0, bl = pulse(t, 5300, 240) > .4, K0 = '#05030A', K1 = '#1B142E', tw = Math.round(Math.sin(t / (tl ? 140 : 900)) * (tl ? 2 : 1)), sl = ph >= 1200, sw = ph >= 0 && ph < 1200 ? Math.sin(cl(ph / 500) * Math.PI) : 0, B0 = '#8A5A18', B1 = '#D9A84A';
    if (sl) p.glow(-3, -4, 170 + Math.sin(t / 700) * 10, '#FFE08A', .6);
    if (!sl) { p(K0, -4, -1, 9, 9); p(K1, -4, -1, 1, 9); p(K0, -6, 6, 13, 2); p(K0, 4, 5, 6, 2); p(K0, 9, 4 - 0, 2, 2); p(K0, 10 + (tw > 0 ? 1 : 0), 2 - Math.abs(tw), 2, 3); p(K0, 11 + tw, -1 - Math.abs(tw), 2, 3);      /* body and the tail that flicks */
      if (sw) { p(K0, -6 - Math.round(sw * 5), 1 - Math.round(sw * 3), 3 + Math.round(sw * 5), 2); p('#F4EAD0', -7 - Math.round(sw * 5), 1 - Math.round(sw * 3), 1, 2); } }
    else { p.ell(K0, 2, 4, 8, 4); p(K1, -4, 1, 10, 1); p(K0, 8, 6, 4, 2); p(K0, -8, 7, 6, 1); }
    var hy = sl ? 0 : -8, hx = sl ? -5 : 0;
    p(K0, hx - 3, hy - 3, 7, 6); p(K0, hx - 3, hy - 5, 2, 2); p(K0, hx + 2, hy - 5, 2, 2);
    if (sl) { p('#3E9A5A', hx - 2, hy, 2, 1); p('#3E9A5A', hx + 1, hy, 2, 1); } else if (!bl) { p('#7CF29A', hx - 2, hy - 1, 2, 2); p('#7CF29A', hx + 1, hy - 1, 2, 2); p('#05030A', hx - 2 + (e.dx > 0 ? 1 : 0), hy - 1, 1, 2); p('#05030A', hx + 1 + (e.dx > 0 ? 1 : 0), hy - 1, 1, 2); p.glow(hx, hy, 70, '#7CF29A', .55); }
    /* the helmet: a brass ring and glass */ p(B1, hx - 5, hy - 7, 11, 1); p(B1, hx - 6, hy - 6, 1, 9); p(B0, hx + 5, hy - 6, 1, 9); p(B0, hx - 5, hy + 3, 11, 1); p(B1, hx - 7, hy + 4, 15, 2); p(B0, hx - 7, hy + 5, 15, 1); p('#FFF6A8', hx - 5, hy - 7, 3, 1); p.a(.14); p('#DFFBFF', hx - 5, hy - 6, 10, 9); p.a(1); p('#FFFFFF', hx - 4, hy - 5, 1, 3); p(B1, hx - 1, hy - 9, 3, 2); if (sl) p('#FFF6A8', hx, hy - 9, 1, 1);
    if (sl) { var z = (t / 1600) % 1; p.a(1 - z); p.txt('#FFE9A8', 'Z', hx + 8 + z * 4, hy - 12 - z * 6); p.a(1); } else if (ph >= 0) { var k = ph / 1200; p.a(1 - k); p('#FF5A78', -12, -14 - k * 8, 2, 1); p('#FF5A78', -9, -14 - k * 8, 2, 1); p('#FF5A78', -12, -13 - k * 8, 5, 2); p('#FF5A78', -11, -11 - k * 8, 3, 1); p('#FF5A78', -10, -10 - k * 8, 1, 1); p.a(1); }
    bubbles(p, t, 2, hx + 1, hy - 10, 12, 2, 2400);
  } });
})();
