/* variants for zones 0 to 3. Each: { n, x, y (world middle), tell (ms at which the still shows the tell), f(p, t, ph, e) } */
(function () {
  'use strict';
  var cl = SK.cl, L = SK.L, pulse = SK.pulse, phase = SK.phase, hs = SK.hs, spr = SK.spr;
  function bubbles(p, t, n, ax, ay, rise, spread, per, col) { for (var i = 0; i < n; i++) { var b = ((t / per + i / n) % 1 + 1) % 1; p.a(1 - b); p(col || '#DFFBFF', ax + Math.sin(b * 7 + i * 2) * spread, ay - b * rise, 1, 1); } p.a(1); }

  // ================= ZONE 0 =================
  SV[0] = [];
  // A: a ship's lantern hangs under the pier on a rope, under water. Now and then a spark jumps in it.
  SV[0].push({ n: 'THE LAMP UNDER THE PIER', x: 192, y: 96, tell: 250, quiet: 1500, f: function (p, t, ph, e) {
    var sw = Math.round(Math.sin(t / 1100) * 1.4), i, lit = ph < 0 ? 0 : cl((ph - 250) / 250), tl = ph < 0 ? phase(t, 4300, 520) : -1, X;
    for (i = -24; i < -9; i++) p(i % 2 ? '#C89A5A' : '#8A6232', Math.round(sw * (i + 24) / 15), i, 1, 1);
    X = sw; if (lit) p.glow(X, 0, 300 + Math.sin(t / 130) * 14 + (ph < 900 ? (1 - ph / 900) * 260 : 0), '#FFD24A', .9 * lit);
    p('#1A2430', X - 1, -9, 3, 1); p('#1A2430', X - 3, -8, 7, 1); p('#3E4E62', X - 4, -7, 9, 2); p('#6E86A0', X - 4, -7, 9, 1); p('#1A2430', X - 5, -5, 11, 1);
    p(lit ? '#FFE9A0' : '#0C5468', X - 4, -4, 9, 9); p(lit ? '#FFF8D8' : '#1A7A8C', X - 3, -4, 2, 9); if (!lit) p('#0A4050', X + 2, -4, 2, 9);
    p('#1A2430', X - 5, -4, 1, 9); p('#1A2430', X + 5, -4, 1, 9); p('#1A2430', X, -4, 1, 9); p('#1A2430', X - 4, 0, 9, 1);
    p('#3E4E62', X - 5, 5, 11, 2); p('#6E86A0', X - 5, 5, 11, 1); p('#1A2430', X - 3, 7, 7, 1);
    if (!lit) { p('#2E9E6E', X - 5, 6, 2, 1); p('#2E9E6E', X - 4, 7, 1, 2 + Math.round(Math.sin(t / 700))); p('#E8F4F0', X + 3, -7, 2, 1); }      /* weed and a barnacle: it has hung here a long time */
    if (tl >= 0) { var f = Math.floor(tl * 6) % 2; p('#FFF6A8', X - 2 + f * 3, 1 - f * 2, 1, 1); p('#FFFFFF', X + 1 - f * 2, 2, 1, 1); p.glow(X, 1, 90, '#FFE9A8', .9 * Math.sin(tl * Math.PI)); }
    if (ph >= 0 && ph < 500) { for (i = 0; i < 8; i++) { var k = ph / 500; p.a(1 - k); p(i % 2 ? '#FFF6A8' : '#FFB02A', X + Math.cos(i * .8) * k * 12, Math.sin(i * .8) * k * 12, 1, 1); } p.a(1); }
    if (lit) { var fl = Math.floor(t / 110) % 3; p('#FF8A1E', X - 1, 1, 3, 3); p('#FFD24A', X - 1 + (fl === 1 ? 1 : 0), -1 - (fl === 2 ? 1 : 0), 2, 3); p('#FFFFFF', X, 2, 1, 1);
      for (i = 0; i < 3; i++) { var a = t / (700 + i * 160) + i * 2.1, fx = X + Math.cos(a) * (9 + i * 2), fy = Math.sin(a) * 5 + Math.sin(a * 2.3) * 2, d = Math.sin(a) > 0 ? -1 : 1; p('#0A3A56', fx, fy, 2, 1); p('#0A3A56', fx - d, fy - (Math.floor(t / 160) % 2), 1, 1); } }
  } });
  // B: a bottle floats by. Somebody lives in it.
  SV[0].push({ n: 'THE BOTTLE WITH A TENANT', x: 884, y: 150, tell: 450, quiet: 2500, f: function (p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1300) * 1.5), tl = ph < 0 ? pulse(t, 5200, 1300) : 0, k = ph < 0 ? 0 : cl(ph / 1200), i, G = '#0E6A5A', x = p.x;
    function bottle(Y) { x.globalAlpha = .38; p('#C8FFF0', -5, Y - 3, 11, 15); p('#C8FFF0', -2, Y - 9, 5, 6); x.globalAlpha = 1;
      p(G, -2, Y - 10, 1, 6); p(G, 2, Y - 10, 1, 6); p(G, -3, Y - 4, 1, 1); p(G, 3, Y - 4, 1, 1); p(G, -4, Y - 3, 1, 1); p(G, 4, Y - 3, 1, 1); p(G, -5, Y - 2, 1, 13); p(G, 5, Y - 2, 1, 13); p(G, -4, Y + 11, 9, 1);
      p('#FFFFFF', -3, Y - 1, 1, 6); p('#FFFFFF', -3, Y + 7, 1, 2); p('#FFFFFF', -1, Y - 8, 1, 2); }
    var Y = bob, O = '#FF6A9E', O2 = '#C83A72';
    if (k === 0) { /* the tenant, folded up at the bottom; at the tell two eyes open and look at the hook */
      var up = tl > .2 ? 1 : 0; p(O2, -3, Y + 7 - up, 7, 4 + up); p(O, -3, Y + 7 - up, 6, 3); p(O2, -4, Y + 10, 9, 1);
      if (tl > .2) { p('#FFFFFF', -2, Y + 7, 2, 2); p('#FFFFFF', 1, Y + 7, 2, 2); p('#12060A', -2 + (e.dx > 0 ? 1 : 0), Y + 7 + (e.dy > 0 ? 1 : 0), 1, 1); p('#12060A', 1 + (e.dx > 0 ? 1 : 0), Y + 7 + (e.dy > 0 ? 1 : 0), 1, 1); } else { p(O2, -2, Y + 8, 2, 1); p(O2, 1, Y + 8, 2, 1); }
      bottle(Y); p('#B07A3A', -2, Y - 13, 5, 3); p('#E0AA60', -2, Y - 13, 5, 1); if (tl > .5) { p.a(tl); p('#FFFFFF', -4, Y - 1, 1, 1); p('#FFFFFF', -3, Y - 2, 1, 3); p('#FFFFFF', -2, Y - 1, 1, 1); p.a(1); }
    } else { /* found: the cork flew off, the octopus squeezed out through the neck and now sits on the bottle with the cork as a hat */
      var q = cl(ph / 700), out = cl((ph - 500) / 500), wv = Math.round(Math.sin(t / 240) * 1.2), hy = Y - 15 - Math.round(out * 4);
      if (q < 1) { p(O2, -1, Y + 8 - q * 16, 3, 6); p(O, -1, Y + 8 - q * 16, 2, 5); }
      bottle(Y);
      if (ph < 900) { var c = ph / 900; p.a(1 - c * .3); p('#B07A3A', -2 + c * 14, Y - 13 - Math.sin(c * 3.1) * 16, 5, 3); p.a(1); bubbles(p, ph * 4, 6, 0, Y - 12, 18, 4, 1800); }
      if (out > 0) { p(O2, -3, hy, 7, 5); p(O, -3, hy, 6, 4); p(O, -2, hy - 1, 5, 1); p('#FFFFFF', -2, hy + 1, 2, 2); p('#FFFFFF', 1, hy + 1, 2, 2); p('#12060A', -2 + (e.dx > 0 ? 1 : 0), hy + 2, 1, 1); p('#12060A', 1 + (e.dx > 0 ? 1 : 0), hy + 2, 1, 1);
        p(O, -4, hy + 5, 2, 2); p(O, -5, hy + 7, 1, 2); p(O, 3, hy + 5, 2, 2); p(O, 5, hy + 6, 1, 2); p(O2, 0, hy + 5, 1, 3);
        p(O, 4, hy + 2 - 0, 2, 1); p(O, 6, hy + 1 - wv, 1, 2); p(O, 7, hy - 1 - wv, 1, 2);      /* the arm that waves */
        if (ph >= 900) { p('#B07A3A', -2, hy - 4, 5, 3); p('#E0AA60', -2, hy - 4, 5, 1); } }
      if (ph > 1200) bubbles(p, t, 2, 0, Y - 11, 14, 2, 2600);
    } } });
  // C: a duck paddles on the surface. Sometimes it puts its head under to look at you.
  SV[0].push({ n: 'THE DUCK THAT LOOKS DOWN', x: 884, y: 6, tell: 600, quiet: 2600, f: function (p, t, ph, e) {
    var tl = phase(t, ph < 0 ? 6000 : 4200, 1500), dn = tl < 0 ? 0 : tl < .2 ? tl / .2 : tl > .8 ? (1 - tl) / .2 : 1, pd = Math.sin(t / (tl >= 0 ? 90 : 260)), i, n = ph < 0 ? 1 : 4, show = ph >= 0 && ph < 1200 ? ph / 1200 : -1, Yc = '#FFD83A', Yd = '#D89A1A';
    for (i = n - 1; i >= 0; i--) { var s = i ? .55 : 1, bx = i ? 12 + i * 9 - (show >= 0 ? (1 - show) * 30 : 0) : 0, w = i ? 6 : 13, sub = i ? 0 : 0, dv = (!i && show >= 0) ? Math.sin(show * Math.PI) * 14 : 0, ddn = cl(dn * 1 - i * .0);
      if (i && show >= 0 && show < i * .25) continue;
      /* above the water: back, tail, and the head when it is up */
      p(Yc, bx - w / 2, -4 * s - 1 + dv, w, 4 * s + 1); p(Yc, bx + w / 2 - 1, -5 * s - 2 + dv, 2, 2); p('#FFEE8A', bx - w / 2 + 1, -4 * s - 1 + dv, w - 3, 1);
      if (ddn < .5 && !dv) { p(Yc, bx - w / 2 - 2, -8 * s - 2, i ? 3 : 5, i ? 4 : 6); p('#12060A', bx - w / 2 - 1, -8 * s, 1, 1); p('#FF8A1E', bx - w / 2 - (i ? 4 : 5), -8 * s + 1 + (i ? 0 : 1), i ? 2 : 3, i ? 1 : 2); }
      /* under the water: the belly and two paddling feet */
      p(Yd, bx - w / 2 + 1, 0 + dv, w - 2, i ? 1 : 2); p(Yd, bx - w / 2 + 3, 2 + dv, w - 6, 1);
      p('#FF8A1E', bx - 1 + Math.round(pd * 1.5), (i ? 1 : 3) + dv, 1, 2); p('#FF8A1E', bx - 2 + Math.round(pd * 1.5), (i ? 3 : 5) + dv, 3, 1); p('#FF8A1E', bx + 3 - Math.round(pd * 1.5), (i ? 1 : 3) + dv, 1, 2); p('#FF8A1E', bx + 2 - Math.round(pd * 1.5), (i ? 3 : 5) + dv, 3, 1);
      if (ddn >= .5 || dv) { var hx = bx - w / 2 - 3, hy = 1 + dv + (i ? 0 : 1); p(Yc, hx, hy, i ? 3 : 5, i ? 3 : 5); p(Yc, hx + 1, hy - 2, i ? 2 : 3, 2); p('#FFFFFF', hx + 1, hy + 1, i ? 1 : 2, i ? 1 : 2); p('#12060A', hx + 1 + (e.dx > 0 && !i ? 1 : 0), hy + (i ? 1 : 2), 1, 1); p('#FF8A1E', hx - (i ? 1 : 2), hy + (i ? 2 : 3), i ? 2 : 3, i ? 1 : 2); if (!i) bubbles(p, t, 3, hx, hy, 6, 2, 900); } }
  } });

  // ================= ZONE 1 =================
  SV[1] = [];
  // A: a big clam on the rock. It opens a crack, an eye looks out, warm light leaks. Inside is a furnished room.
  SV[1].push({ n: 'THE CLAM WITH A ROOM INSIDE', x: 204, y: 662, tell: 500, quiet: 2500, f: function (p, t, ph, e) {
    var tl = ph < 0 ? pulse(t, 5600, 1400) : 0, op = ph < 0 ? Math.round(tl * 2.4) : Math.round(L(0, 12, cl(ph / 600)) - (ph > 600 && ph < 900 ? Math.sin((ph - 600) / 300 * Math.PI) * -2 : 0)), i, S0 = '#7A3A8A', S1 = '#C86AC0', S2 = '#FFB0E8';
    function shell(Y, top) { for (i = 0; i < 7; i++) { var w = [10, 16, 20, 22, 24, 24, 24][top ? i : 6 - i]; p(i === (top ? 0 : 6) ? (top ? S2 : S0) : S1, -w / 2, Y + i, w, 1); }
      for (i = -4; i <= 4; i++) { var xx = i * 2.6; p(top ? S2 : S0, xx, Y + (top ? 1 + Math.abs(i) * .7 : 0), 1, top ? 6 - Math.abs(i) * .7 : 5 - Math.abs(i) * .6); } if (top) { p(S0, -12, Y + 6, 24, 1); for (i = -5; i <= 5; i++) p(S1, i * 2.2, Y + 7, 1, 1); } else p(S2, -12, Y, 24, 1); }
    if (op > 0) { /* the inside */
      p.glow(0, 0, 150 + op * 26, '#FFD890', ph < 0 ? .7 * tl : .9); p('#3A1630', -11, 1 - op, 22, op + 1);
      if (op > 5) { p('#FFE2A8', -10, 2 - op, 20, op - 1); p('#F0C078', -10, 2 - op, 20, 1); p('#E89AB8', -10, -1, 20, 2);
        p('#5A8AD8', 3, -6, 6, 3); p('#FFFFFF', 3, -6, 2, 3); p('#8A5A2A', 2, -3, 8, 1); p('#8A5A2A', 2, -3, 1, 2); p('#8A5A2A', 9, -3, 1, 2);      /* a bed with a blue blanket */
        p('#FFFFFF', 4, -8, 3, 2); p('#12060A', 5, -7, 1, 1);      /* the pearl sleeps in it */
        p('#8A5A2A', -7, -4, 1, 3); p('#FF8A1E', -8, -6, 3, 2); p('#FFF6A8', -7, -5, 1, 1);      /* a lamp */
        p('#8A5A2A', -3, -9, 4, 4); p('#6ED8F0', -2, -8, 2, 2);      /* a picture of the sea */
        if (ph > 900) { var z = (t / 1400) % 1; p.a(1 - z); p.txt('#5A3A6E', 'Z', 7 + z * 3, -14 - z * 6); p.a(1); } }
      else { p('#FFE2A8', -9, 1 - op, 18, op); p('#FFFFFF', -2, 0 - op + 1, 3, Math.min(2, op)); if (op > 1) p('#12060A', -1 + (e.dx > 0 ? 1 : 0), 0, 1, 1); } }
    shell(-7 - op, true); shell(1, false); p('#4A1E5A', -12, 8, 24, 1);
    if (ph >= 0 && ph < 700) { for (i = 0; i < 8; i++) { var k = ph / 700; p.a(1 - k); p('#FFF6C8', (i - 3.5) * 4 * k * 1.4, -6 - k * 16 - (i % 3) * 3, 1, 1); } p.a(1); }
  } });
  // B: a pufferfish tied to a rock like a balloon
  SV[1].push({ n: 'THE BALLOON FISH', x: 204, y: 640, tell: 500, quiet: 2600, f: function (p, t, ph, e) {
    var tl = ph < 0 ? pulse(t, 5000, 1300) : 0, bobx = Math.sin(t / 1500) * 3, boby = Math.sin(t / 900) * 1.5, i, r = ph < 0 ? 6 + Math.round(tl * 2) : 3, cx = bobx, cy = -8 + boby, Yc = '#FFC83A', Yd = '#C8841A', k = ph < 0 ? -1 : ph / 1200;
    if (k >= 0 && k < 1) { var a = k * 14, rr = (1 - k) * 22 + 2; cx = Math.cos(a) * rr * (1 - k * .3) + 4; cy = -10 + Math.sin(a) * rr * .6; for (i = 1; i < 7; i++) { var a2 = a - i * .25; p.a(1 - i / 7); p('#DFFBFF', Math.cos(a2) * rr + 4, -10 + Math.sin(a2) * rr * .6, 1, 1); } p.a(1); r = Math.round(L(7, 3, k)); }
    else if (k >= 1) { cx = 4 + Math.sin(t / 1200) * 3; cy = 2 + Math.sin(t / 800); }
    p('#DDE8F0', 0, 11, 1, 1); if (k < 0) for (i = 0; i < 12; i++) p(i % 2 ? '#FFFFFF' : '#C8D8E8', L(0, cx, 1 - i / 12) + Math.sin(i * .9 + t / 600) * (i > 1 && i < 10 ? 1 : 0), L(11, cy + r, 1 - i / 12)); else for (i = 0; i < 5; i++) p('#FFFFFF', Math.sin(i + t / 700) * 1, 10 - i);
    p.ell(Yd, cx, cy, r, r); p.ell(Yc, cx - .6, cy - .6, r - 1, r - 1); p.ell('#FFF3C0', cx, cy + r * .45, r - 2, Math.max(1, Math.round(r * .4)));
    if (r > 4) for (i = 0; i < 10; i++) { var an = i / 10 * 6.283 + .3; p(Yd, cx + Math.cos(an) * (r + 1.2), cy + Math.sin(an) * (r + 1.2)); }
    var ex = cx + (e.dx > 0 ? 2 : -3); p('#FFFFFF', ex, cy - 2, 2, 2); p('#12060A', ex + (e.dx > 0 ? 1 : 0), cy - 2 + (e.dy > 0 ? 1 : 0), 1, 1); p('#FF8A5A', cx + (e.dx > 0 ? r : -r - 1), cy + 1, 2, 1); p(Yd, cx + (e.dx > 0 ? -r - 2 : r + 1), cy, 2, 2);
    if (k >= 1) { p('#FF5A78', cx - 1, cy + r + 1, 1, 1); p('#FF5A78', cx + 1, cy + r + 1, 1, 1); p('#FFFFFF', cx, cy + r + 1, 1, 1); }      /* the string is now a bow */
  } });
  // C: a teapot on the rock. A hermit crab lives in it.
  SV[1].push({ n: 'THE TEAPOT THAT WALKS', x: 204, y: 668, tell: 500, quiet: 2600, f: function (p, t, ph, e) {
    var tl = ph < 0 ? pulse(t, 5400, 1500) : 0, up = ph < 0 ? Math.round(tl * 2) : 3, wk = ph < 0 ? 0 : Math.round(Math.sin(t / 600) * 4), X = wk, lift = ph >= 0 ? 2 : 0, Y = -lift, st = Math.floor(t / 150) % 2, i, C0 = '#8AA6C8', C1 = '#EAF2FA', C2 = '#FFFFFF', BL = '#2A6AD8';
    if (ph >= 0) for (i = 0; i < 3; i++) { p('#FF6A4A', X - 5 + i * 4, 3 + ((i + st) % 2 ? 0 : 0), 1, 2); p('#FF6A4A', X - 6 + i * 4 + ((i + st) % 2), 5, 2, 1); }
    p.ell(C0, X, Y - 2, 8, 6); p.ell(C1, X - 1, Y - 3, 7, 5); p(C2, X - 5, Y - 6, 3, 2); p(C0, X - 5, Y + 4, 11, 1);
    p(BL, X - 3, Y - 2, 1, 1); p(BL, X - 2, Y - 3, 1, 1); p(BL, X - 2, Y - 1, 1, 1); p(BL, X - 1, Y - 2, 1, 1); p(BL, X + 3, Y, 1, 1); p(BL, X + 4, Y - 1, 1, 1); p(BL, X + 4, Y + 1, 1, 1); p(BL, X + 5, Y, 1, 1); p(BL, X - 6, Y + 1, 2, 1);
    p(C1, X - 11, Y - 4, 2, 1); p(C1, X - 10, Y - 3, 2, 2); p(C0, X - 9, Y - 1, 2, 2); p(C0, X - 12, Y - 5, 2, 1);      /* the spout */
    p(C0, X + 8, Y - 5, 3, 1); p(C0, X + 10, Y - 4, 1, 4); p(C0, X + 8, Y, 3, 1);      /* the handle */
    if (up) { p('#3A1620', X - 4, Y - 8 - up + 1, 8, up); p('#FF6A4A', X - 2, Y - 8 - up, 1, up + 1); p('#FF6A4A', X + 1, Y - 8 - up, 1, up + 1); p('#FFFFFF', X - 3, Y - 10 - up, 2, 2); p('#FFFFFF', X + 1, Y - 10 - up, 2, 2); p('#12060A', X - 3 + (e.dx > 0 ? 1 : 0), Y - 9 - up, 1, 1); p('#12060A', X + 1 + (e.dx > 0 ? 1 : 0), Y - 9 - up, 1, 1); }
    var ly = Y - 9 - up - (up ? 2 : 0), lx = X + (ph >= 0 ? 2 : 0); p(C0, lx - 4, ly + 1, 8, 1); p(C1, lx - 3, ly, 6, 1); p(BL, lx - 1, ly - 1, 2, 1);
    if (tl > .1 || ph >= 0) bubbles(p, t, 3, X - 13, Y - 6, 14, 2, 1300);
    if (ph >= 0 && ph < 600) { p.a(1 - ph / 600); p.txt('#FFFFFF', '!', X + 12, Y - 14); p.a(1); }
  } });

  // ================= ZONE 2 =================
  SV[2] = [];
  var SH = { q: ['..#####..', '.##...##.', '.##...##.', '......##.', '.....##..', '....##...', '....##...', '.........', '....##...', '....##...'],
    f: ['..........###.......', '......#########....#', '....#############.##', '..######.##########.', '.###################', '..#################.', '....#############.##', '......#########....#', '..........###.......'],
    x: ['....##....', '....##....', '....##....', '....##....', '....##....', '....##....', '..........', '....##....', '....##....'] };
  function pts(k, n) { var a = [], r = SH[k], y, x; for (y = 0; y < r.length; y++) for (x = 0; x < r[y].length; x++) if (r[y][x] === '#') a.push([(x - r[y].length / 2) * 2.2, (y - r.length / 2) * 2.2]); var o = []; for (x = 0; x < n; x++) o.push(a[Math.floor(x * a.length / n + hs(x, 3) * .9) % a.length]); return o; }
  var PQ, PF, PX2;
  // A: a school of small fish. For a moment they swim in the shape of a question mark.
  SV[2].push({ n: 'THE SCHOOL THAT ASKS', x: 890, y: 1400, tell: 1700, quiet: 0, f: function (p, t, ph, e) {
    var N = 46, i; PQ = PQ || pts('q', N); PF = PF || pts('f', N); PX2 = PX2 || pts('x', N);
    var c = (t % 7000), q = ph >= 0 ? 0 : c > 600 && c < 3000 ? cl(Math.min((c - 600) / 600, (3000 - c) / 500)) : 0, k = ph < 0 ? 0 : cl(ph / 1200), ex = ph >= 0 && ph < 700 ? cl(Math.min(ph / 250, (700 - ph) / 200)) : 0, fk = ph < 0 ? 0 : cl((ph - 600) / 600), sw = Math.sin(t / 1800) * 5;
    for (i = 0; i < N; i++) { var a = hs(i, 1) * 6.283 + t / (900 + hs(i, 2) * 900), rx = 10 + hs(i, 4) * 12, bx = Math.cos(a) * rx + Math.sin(t / 2300 + i) * 3, by = Math.sin(a * 1.3) * (5 + hs(i, 5) * 6), dir = Math.sin(a) > 0 ? -1 : 1, tx, ty, X, Y, wob = Math.sin(t / 300 + i);
      if (ph < 0) { X = L(bx, PQ[i][0] + wob * .4, q); Y = L(by, PQ[i][1] - 2, q); if (q > .5) dir = 1; }
      else { var tail = PF[i][0] > 12 ? Math.sin(t / 220) * 2.5 : Math.sin(t / 220 + PF[i][0] * .15) * .6; tx = PF[i][0] * 1.0 + sw; ty = PF[i][1] + tail; X = L(L(bx, PX2[i][0], ex), tx, fk); Y = L(L(by, PX2[i][1], ex), ty, fk); dir = -1; if (fk >= 1 && i === 7) continue; }
      var col = hs(i, 9) < .3 ? '#BFF0FF' : hs(i, 9) < .65 ? '#7AD0F0' : '#E8FBFF'; if (ph >= 0 && fk > .5 && hs(i, 9) < .5) col = '#FFE08A';
      p(col, X, Y, 2, 1); p(col, X + (dir > 0 ? -1 : 2), Y - (Math.floor(t / 140 + i) % 2), 1, 1); }
    if (ph >= 0 && fk >= 1) { p('#FFFFFF', -13 + sw, -3, 2, 2); p('#05203A', -13 + sw, -2, 1, 1); }      /* together they are one big fish, and it has an eye */
  } });
  // B: an old sea mine on a chain. Somebody painted a grin on it. Its fuse spits a spark now and then.
  SV[2].push({ n: 'THE MINE THAT WANTS A PARTY', x: 890, y: 1396, tell: 300, quiet: 2600, f: function (p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1400) * 1.5), Y = bob, i, tl = ph < 0 ? phase(t, 4600, 700) : -1, I0 = '#1E2E3E', I1 = '#3E566E', I2 = '#7A9AB4';
    for (i = 0; i < 16; i++) { p(i % 2 ? I1 : I0, (i % 2 ? 0 : -1) + Math.sin(t / 1400 + i * .2) * (i / 16), Y + 10 + i * 2, i % 2 ? 1 : 3, 2); }
    for (i = 0; i < 8; i++) { var a = i / 8 * 6.283 + .4; p(I0, Math.cos(a) * 11 - 1, Y + Math.sin(a) * 11 - 1, 3, 3); p(I2, Math.cos(a) * 11 - 1, Y + Math.sin(a) * 11 - 1, 2, 1); }
    p.ell(I0, 0, Y, 10, 10); p.ell(I1, -1, Y - 1, 9, 9); p.ell(I2, -4, Y - 5, 2, 2); p('#B03A2A', 5, Y + 5, 2, 2); p('#B03A2A', -7, Y + 2, 1, 2);      /* rust */
    p('#FFFFFF', -5, Y - 3, 3, 3); p('#FFFFFF', 2, Y - 3, 3, 3); p('#12060A', -4 + Math.round(e.dx), Y - 2 + Math.round(e.dy * .6), 1, 1); p('#12060A', 3 + Math.round(e.dx), Y - 2 + Math.round(e.dy * .6), 1, 1);
    p('#FFFFFF', -6, Y + 3, 12, 3); p('#B01E3C', -6, Y + 2, 12, 1); p('#B01E3C', -6, Y + 6, 12, 1); for (i = 0; i < 6; i++) p('#12060A', -6 + i * 2 + 1, Y + 3 + (i % 2 ? 0 : 2), 1, 1);      /* the painted grin */
    if (ph < 0) { p('#8A6232', 0, Y - 13, 1, 3); p('#8A6232', 1, Y - 15, 1, 2); if (tl >= 0) { var f = Math.floor(tl * 8) % 2; p('#FFF6A8', 1 + f, Y - 17, 1, 1); p('#FFB02A', 0 + f * 2, Y - 16 - f, 1, 1); p('#FFFFFF', 2 - f, Y - 18 + f, 1, 1); p.glow(1, Y - 16, 80, '#FFD24A', .9); } }
    else { var k = cl(ph / 1200), cols = ['#FF5A78', '#FFD24A', '#6EF0C8', '#7AA8FF', '#FFFFFF'];
      p('#FF5A78', -3, Y - 13, 7, 3); p('#FFD24A', -2, Y - 16, 5, 3); p('#FF5A78', -1, Y - 19, 3, 3); p('#FFFFFF', 0, Y - 21, 1, 2); p('#FFD24A', -3, Y - 11, 7, 1);      /* a party hat */
      for (i = 0; i < 26; i++) { var a2 = hs(i, 1) * 6.283, d = k < 1 ? k * (18 + hs(i, 2) * 22) : 18 + hs(i, 2) * 22, fall = k < 1 ? 0 : ((t / 9000 + hs(i, 3)) % 1) * 30 - 10; p.a(k < 1 ? 1 : .85); p(cols[i % 5], Math.cos(a2) * d + Math.sin(t / 700 + i) * 2, Y - 8 + Math.sin(a2) * d * .7 + fall, 1, (i % 3) ? 1 : 2); } p.a(1);
      if (k < .25) p.glow(0, Y - 14, 300, '#FFFFFF', 1 - k * 4); }
  } });
  // C: a paper plane, folded from a wanted poster, flies in circles down here
  SV[2].push({ n: 'THE PAPER PLANE', x: 890, y: 1400, tell: 600, quiet: 2600, f: function (p, t, ph, e) {
    var sp = ph < 0 ? 2600 - pulse(t, 5000, 1500) * 0 : 1700, a = t / sp * 6.283 + (ph < 0 ? pulse(t, 5000, 1500) * 2 : 0), cx = Math.cos(a) * 26, cy = Math.sin(a) * 10 + Math.sin(a * 2) * 3, d = Math.sin(a) > 0 ? -1 : 1, i, W0 = '#F4EAD0', W1 = '#C8B890';
    for (i = 1; i < 9; i++) { var a2 = a - i * .22; p.a(.7 - i * .07); p(ph >= 0 ? '#FFD24A' : '#DFFBFF', Math.cos(a2) * 26, Math.sin(a2) * 10 + Math.sin(a2 * 2) * 3 + 1, i % 2 ? 2 : 1, 1); } p.a(1);
    for (i = 0; i < 9; i++) { p(W0, cx + d * (i - 4), cy - Math.floor(i / 3), 1, 1 + Math.floor(i / 2.2)); } p(W1, cx - d * 4, cy + 1, 1, 3); p(W1, cx - d * 2, cy + 1, 5 * 1, 1); p('#B01E3C', cx, cy, 1, 1);
    if (ph >= 0) { p('#FF6A4A', cx - d, cy - 3, 3, 2); p('#FFFFFF', cx - d + (d > 0 ? 2 : 0), cy - 4, 1, 1); p('#12060A', cx - d + (d > 0 ? 2 : 0), cy - 4, 1, 1); p('#FF3C6E', cx - d * 2, cy - 2, 1, 1); p('#FF3C6E', cx - d * 3, cy - 2 + (Math.floor(t / 120) % 2), 1, 1); }
  } });

  // ================= ZONE 3 =================
  SV[3] = [];
  // A: one of the jellyfish is a lamp. It has a pull cord with a brass knob.
  SV[3].push({ n: 'THE JELLYFISH WITH A SWITCH', x: 872, y: 1830, tell: 250, quiet: 2600, f: function (p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1600) * 2), Y = bob, i, tl = ph < 0 ? phase(t, 4800, 700) : -1, fl = tl >= 0 && (Math.floor(tl * 7) % 2 === 0), on = ph >= 0 && ph > 420, pull = ph >= 0 && ph < 420 ? Math.sin(ph / 420 * Math.PI) * 4 : 0, lit = on || fl, J0 = '#6A3AA8', J1 = '#A87AE8', J2 = '#E0C8FF', sw = Math.sin(t / 700) * (tl >= 0 ? 2.5 : 1);
    if (lit) { p.glow(0, Y + 2, on ? 330 + Math.sin(t / 300) * 12 + (ph < 1000 ? (1 - ph / 1000) * 300 : 0) : 150, '#FFE08A', on ? .95 : .7); }
    if (on) for (i = 0; i < 9; i++) { p.a(.16 - i * .016); p('#FFE08A', -8 - i * 1.2, Y + 4 + i * 3, 17 + i * 2.4, 3); } p.a(1);
    for (i = 0; i < 4; i++) { var tx = [-6, -3, 5, 2][i], ln = [9, 13, 10, 7][i], j; for (j = 0; j < ln; j++) p(j % 3 === 2 ? J0 : J1, tx + Math.round(Math.sin(t / 800 + j * .5 + i) * (j / ln) * 2), Y + 4 + j, 1, 1); }
    for (i = 0; i < 15 + pull; i++) p(i % 2 ? '#F4EAD0' : '#C8B890', Math.round(sw * i / 15), Y + 4 + i, 1, 1); p('#B8862A', Math.round(sw) - 1, Y + 19 + pull, 3, 3); p('#FFE08A', Math.round(sw) - 1, Y + 19 + pull, 2, 1);      /* the cord and its knob */
    var w = [8, 12, 14, 16, 18, 18, 18, 20, 20]; for (i = 0; i < 9; i++) p(lit ? (i < 2 ? '#FFFFFF' : i < 6 ? '#FFF2B8' : '#FFD86A') : (i < 2 ? J2 : i < 6 ? J1 : J0), -w[i] / 2, Y - 6 + i, w[i], 1);
    for (i = -4; i <= 4; i++) p(lit ? '#FFB02A' : J0, i * 2 - .5, Y + 3, 1, 2); p(lit ? '#FFFFFF' : J2, -6, Y - 4, 2, 3); p(lit ? '#FFFFFF' : J2, -3, Y - 5, 3, 1);
    if (on) for (i = 0; i < 4; i++) { var a = t / (800 + i * 130) + i * 1.7, fx = Math.cos(a) * (13 + i * 2), fy = Y + 10 + Math.sin(a) * 5 + i; p('#2A1E5A', fx, fy, 2, 1); p('#2A1E5A', fx + (Math.sin(a) > 0 ? 2 : -1), fy - (Math.floor(t / 150 + i) % 2), 1, 1); }      /* small fish come to the light like moths */
  } });
  // B: a cuckoo clock hangs in the water and still goes
  SV[3].push({ n: 'THE CLOCK THAT STILL GOES', x: 872, y: 1830, tell: 400, quiet: 2600, f: function (p, t, ph, e) {
    var i, pd = Math.round(Math.sin(t / 420) * 3), tl = ph < 0 ? pulse(t, 5000, 900) : 0, out = ph < 0 ? 0 : ph < 1200 ? Math.abs(Math.sin(ph / 1200 * Math.PI * 2.5)) * 7 : 5 + Math.round(Math.sin(t / 500)), W0 = '#4A2A16', W1 = '#8A5228', W2 = '#C88A48';
    p(W0, 0, 6, 1, 8); p('#FFD24A', pd - 1, 14, 3, 3); p(W0, pd, 9, 1, 5); p(W0, -5, 6, 1, 10); p(W1, -6, 16, 3, 4); p(W0, 5, 6, 1, 7); p(W1, 4, 13, 3, 4);
    for (i = 0; i < 7; i++) p(i === 0 ? W2 : W0, -1 - i * 1.4, -16 + i, 2 + i * 2.8, 1); p(W1, -8, -9, 17, 15); p(W2, -8, -9, 1, 15); p(W0, 8, -9, 1, 15); p(W0, -8, 5, 17, 1);
    p('#F4EAD0', -4, -3, 9, 7); p('#12060A', 0, 0, 1, 1); var ha = ph < 0 ? t / 9000 : t / 300; p('#12060A', Math.round(Math.cos(ha) * 2), Math.round(Math.sin(ha) * 2), 1, 1); p('#B01E3C', Math.round(Math.cos(ha * 12) * 3), Math.round(Math.sin(ha * 12) * 3), 1, 1);
    var dr = Math.round(tl * 1.4); p('#12060A', -2, -8, 5, 4); if (!out) { p(W0, -2 + dr, -8, 5 - dr, 4); p(W2, -2 + dr, -8, 1, 4); if (dr) { p('#FFFFFF', -1, -7, 1, 1); } }
    if (out) { for (i = 0; i < out; i++) p(i % 2 ? '#C8D8E8' : '#8AA6C8', -3 - i, -6 + (i % 2), 1, 1); var fx = -4 - out; p('#FF8A1E', fx - 4, -7, 4, 3); p('#FFD24A', fx - 4, -7, 3, 1); p('#FF8A1E', fx, -6 - (Math.floor(t / 140) % 2), 2, 1); p('#12060A', fx - 3, -6, 1, 1); if (ph < 1200) bubbles(p, t, 3, fx - 5, -6, 8, 2, 500); }
  } });
  // C: the crescent moon fell into the sea and went to sleep here
  SV[3].push({ n: 'THE MOON THAT FELL IN', x: 872, y: 1830, tell: 600, quiet: 2600, f: function (p, t, ph, e) {
    var bob = Math.round(Math.sin(t / 1900) * 2), Y = bob, i, aw = ph < 0 ? 0 : cl(ph / 500), M0 = aw ? '#FFD86A' : '#A8A088', M1 = aw ? '#FFF2B8' : '#D8D0B0', M2 = aw ? '#FFFFFF' : '#F0E8C8', z;
    p.glow(-2, Y, aw ? 360 + Math.sin(t / 500) * 16 + (ph < 1000 ? (1 - ph / 1000) * 300 : 0) : 150, '#FFE9A8', aw ? .9 : .28 + pulse(t, 5200, 900) * .4);
    for (i = -10; i <= 10; i++) { var o = Math.sqrt(100 - i * i), xi = -o, xo = -o * .45 + 4 - Math.abs(i) * .12; p(M1, xi, Y + i, Math.max(1, xo - xi), 1); p(M2, xi, Y + i, 1, 1); p(M0, xo - 1, Y + i, 1, 1); }
    p(M0, -7, Y + 3, 1, 1); p(M0, -6, Y - 5, 2, 1);
    if (aw) { p('#FFFFFF', -7, Y - 2, 3, 3); p('#12060A', -6 + Math.round(e.dx), Y - 1 + Math.round(e.dy * .7), 1, 1); p('#B8862A', -6, Y + 3, 3, 1); p('#B8862A', -3, Y + 2, 1, 1); } else { p('#5A5244', -7, Y - 1, 3, 1); p('#5A5244', -5, Y + 3, 2, 1); }
    if (!aw) { p('#B01E3C', -6, Y - 11, 6, 2); p('#B01E3C', -1, Y - 13, 4, 3); p('#B01E3C', 3, Y - 12, 3, 2); p('#FFFFFF', 6, Y - 11, 2, 2);      /* a nightcap */
      for (i = 0; i < 2; i++) { z = ((t / 2600 + i * .5) % 1); p.a(1 - z); p.txt('#E0C8FF', 'Z', 2 + z * 8 + i * 2, Y - 6 - z * 12); } p.a(1); }
    else if (ph < 1200) { z = ph / 1200; p('#B01E3C', -6 + z * 20, Y - 11 + z * z * 30, 6, 2); p('#FFFFFF', 0 + z * 20, Y - 11 + z * z * 30, 2, 2); for (i = 0; i < 8; i++) { p.a(1 - z); p('#FFF6C8', Math.cos(i * .8) * z * 20 - 3, Y + Math.sin(i * .8) * z * 20, 1, 1); } p.a(1); }
    else for (i = 0; i < 4; i++) { z = ((t / 1800 + i / 4) % 1); p.a(Math.sin(z * 3.14)); p('#FFFFFF', Math.cos(i * 1.7) * 14 - 2, Y + Math.sin(i * 1.7) * 13 - z * 3, 1, 1); } p.a(1);
  } });
})();
