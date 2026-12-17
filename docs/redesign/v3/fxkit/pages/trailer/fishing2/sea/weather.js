/* WEATHER ART for the fishing page (owner, 2026-12-14: "weather events that changes the look of the page"; "FESTIVE, like christmas festive").
   Everything is drawn on the sea's art-pixel grid (one art pixel = PX screen pixels), so it belongs to the same picture as the fish.
   The sky is not tinted: the sunset painting is REPAINTED through a colour ladder per weather (dark parts of the painting take the ladder's dark end),
   which is how pixel art changes the time of day. Roblox: one sky picture per weather, small pictures for moon, clouds, flakes, drops, bulbs.
   Used by sea.js: WXART.sky (behind the pier), WXART.front (in front of it), WXART.water (on the sea), WXART.flash (0..1, lightning). */
(function () {
  'use strict';
  var PIX = window.PIX, PX = PIX.PX, W = 1280, TAU = Math.PI * 2, A = {}, baked = {};
  function hash(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function sn(v) { return Math.round(v / PX) * PX; }
  function R(x, c, a, b, w, h) { x.fillStyle = c; x.fillRect(sn(a), sn(b), w, h); }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var LAD = {
    starry: [[8, 10, 34], [14, 20, 62], [24, 34, 98], [38, 52, 140], [62, 80, 184], [104, 124, 226], [176, 192, 255]],
    blood: [[20, 2, 8], [52, 6, 16], [96, 10, 24], [150, 18, 34], [206, 36, 46], [244, 84, 62], [255, 170, 120]],
    storm: [[10, 13, 20], [18, 24, 34], [28, 36, 50], [40, 50, 68], [54, 66, 86], [70, 84, 106], [92, 106, 128]],
    xmas: [[5, 12, 34], [8, 24, 58], [12, 40, 88], [18, 60, 122], [30, 88, 158], [70, 136, 196], [170, 220, 240]]
  };
  var GAIN = { starry: [.02, .7], blood: [.03, .72], storm: [.1, .62], xmas: [.01, .66] }, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // the sunset painting through a weather's colour ladder; also where the open sky is (for stars)
  function bake(id, low) {
    if (baked[id]) return baked[id];
    var w = low.width, h = low.height, c = cv(w, h), x = c.getContext('2d'), src = low.getContext('2d').getImageData(0, 0, w, h), d = src.data, lad = LAD[id], g = GAIN[id], sky = [], X, Y, j, l, k, q;
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
      j = (Y * w + X) * 4; l = (d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11) / 255;
      if (l > .42 && Y < h - 14) sky.push(X, Y);
      k = g[0] + l * g[1] + (BAY[(Y & 3) * 4 + (X & 3)] / 16 - .5) * .09;          // an ordered pattern between two steps of the ladder (pixel art's way to blend)
      q = lad[Math.max(0, Math.min(lad.length - 1, Math.floor(k * lad.length)))]; d[j] = q[0]; d[j + 1] = q[1]; d[j + 2] = q[2];
    }
    x.putImageData(src, 0, 0);
    var st = [], i, n = id === 'storm' ? 0 : id === 'blood' ? 46 : 120;
    for (i = 0; i < n && sky.length; i++) { k = Math.floor(hash(i, 7) * sky.length / 2) * 2; st.push({ x: sky[k], y: sky[k + 1], p: hash(i, 3) * TAU, big: hash(i, 5) > .88 }); }
    return (baked[id] = { c: c, st: st, h: h });
  }
  function disc(x, cx, cy, r, c0, c1, c2) {                                 // a pixel moon: a lit side, a shaded rim, craters
    var ix, iy, d; for (iy = -r; iy <= r; iy += PX) for (ix = -r; ix <= r; ix += PX) { d = Math.hypot(ix, iy); if (d > r) continue;
      x.fillStyle = (Math.hypot(ix + r * .3, iy + r * .28) < r * .26 || Math.hypot(ix - r * .36, iy - r * .14) < r * .18 || Math.hypot(ix - r * .05, iy - r * .5) < r * .13) ? c1 : (d > r - 8 && ix + iy > 0) ? c1 : (d < r * .7 && ix + iy < -r * .5) ? c2 : c0; x.fillRect(cx + ix, cy + iy, PX, PX); } }
  function halo(x, cx, cy, r, col, a) { var g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); }
  function stars(x, b, t, top, k, cols) { var i, s, tw; for (i = 0; i < b.st.length; i++) { s = b.st[i]; tw = Math.sin(t / 420 + s.p); if (tw < -.45) continue; x.fillStyle = cols[i % cols.length]; x.globalAlpha = k * (tw > .3 ? 1 : .55);
    var X = s.x * PX, Y = top + s.y * PX; x.fillRect(X, Y, PX, PX); if (s.big && tw > .55) { x.fillRect(X - PX, Y, PX * 3, PX); x.fillRect(X, Y - PX, PX, PX * 3); } } x.globalAlpha = 1; }
  function clouds(x, t, top, k, rows) {                                     // banks of cloud: columns of different depth, sliding
    rows.forEach(function (r) { var off = (t / r.sp) % 48, i, n; for (i = -1; i < W / 48 + 2; i++) { n = Math.floor(t / r.sp / 48) - i; var hgt = r.h * (.45 + .55 * hash(n, r.seed)) + 12 * hash(n, r.seed + 9), X = i * 48 + off;
      x.globalAlpha = k; R(x, r.c, X, top + r.y, 52, sn(hgt)); R(x, r.c, X + 12, top + r.y + sn(hgt), 28, PX * 2); R(x, r.edge, X + 12, top + r.y + sn(hgt) + PX * 2, 28, PX); R(x, r.edge, X, top + r.y + sn(hgt), 12, PX); R(x, r.edge, X + 40, top + r.y + sn(hgt), 12, PX); } }); x.globalAlpha = 1; }
  var SLEIGH = ['...B.....B..............', '..BB....BB..............', '.BBBB..BBBB......RR.....', 'BBBBBBBBBBBB....RRRW....', '.BBBB..BBBB...RRRRRRR...', '.B..B..B..B..YYYYYYYYY..'], sleigh;
  var BULB = ['#FF4A4A', '#FFD84A', '#5AC8FF', '#6AF08A'];

  // behind the pier: the repainted sky, its moon and stars, clouds, aurora
  A.sky = function (x, id, k, t, wl, low, SKYH) {
    var b = bake(id, low), top = wl - SKYH, vt = wl - 232, i;
    x.globalAlpha = k; x.drawImage(b.c, 0, top, W, SKYH); x.globalAlpha = 1;
    if (id === 'starry') {
      for (i = 0; i < 70; i++) { var mxs = (hash(i, 21) * 900 + 60), mys = vt + 20 + (mxs - 60) * .13 + (hash(i, 22) - .5) * 70; x.globalAlpha = k * .35; R(x, i % 3 ? '#8E9CFF' : '#D6C8FF', mxs, mys, PX, PX); } x.globalAlpha = 1;    // the milky way: a faint slanted river
      stars(x, b, t, top, k, ['#FFFFFF', '#FFFFFF', '#BFE8FF', '#FFF2B8']);
      halo(x, 968, wl - 150, 250, '#9FB4FF', .5 * k); x.globalAlpha = k; disc(x, 968, wl - 150, 44, '#F4F8FF', '#C2D0EE', '#FFFFFF'); x.globalAlpha = 1;
      var ph = t % 5200, sn0 = Math.floor(t / 5200); if (ph < 620) { var sx0 = 200 + hash(sn0, 1) * 700 + ph * .5, sy0 = vt + 12 + hash(sn0, 2) * 60 + ph * .16; for (i = 0; i < 9; i++) { x.globalAlpha = k * (1 - i / 9) * (1 - ph / 620); R(x, i < 2 ? '#FFFFFF' : '#A9C4FF', sx0 - i * 12, sy0 - i * 4, i < 2 ? 8 : 12, PX); } x.globalAlpha = 1; }
    } else if (id === 'blood') {
      stars(x, b, t, top, k * .8, ['#FF9A9A', '#FFC8B0']);
      halo(x, 968, wl - 146, 330, '#FF2A3A', .6 * k); x.globalAlpha = k; disc(x, 968, wl - 146, 60, '#FF4654', '#B8142A', '#FF8E8E'); x.globalAlpha = 1;
      for (i = 0; i < 4; i++) { var cx0 = ((t / (70 + i * 22) + i * 430) % 1700) - 220, cy0 = wl - 190 + i * 26; x.globalAlpha = k * .85; R(x, '#2A040C', cx0, cy0, 180 - i * 20, PX * 2); R(x, '#2A040C', cx0 + 28, cy0 - PX * 2, 96, PX * 2); R(x, '#4A0812', cx0 + 16, cy0 + PX * 2, 120, PX); } x.globalAlpha = 1;
    } else if (id === 'storm') {
      clouds(x, t, vt, k, [{ y: -8, h: 70, sp: 46, seed: 3, c: '#1E2636', edge: '#35415A' }, { y: -8, h: 44, sp: 28, seed: 5, c: '#0E131E', edge: '#232C3E' }]);
      var P = 3300, n = Math.floor(t / P), q = t % P; A.flash = 0;
      if (hash(n, 4) > .3 && q < 300) { var f = q < 50 ? 1 : q < 110 ? .25 : q < 170 ? .85 : (300 - q) / 300 * .4; A.flash = f * k; A.bolt = n; x.globalAlpha = .5 * f * k; x.fillStyle = '#C8D8FF'; x.fillRect(0, vt, W, 236); x.globalAlpha = k * (f > .2 ? 1 : .5);
        var bx = 260 + hash(n, 6) * 760, by = vt + 40, fk = 8 + Math.floor(hash(n, 8) * 8), fx = 0, fy = 0; for (i = 0; by < wl - 6; i++) { R(x, '#FFFFFF', bx, by, 8, 8); R(x, '#FFF26A', bx - 4, by, 4, 8); R(x, '#FFF26A', bx + 8, by, 4, 8); if (i === fk) { fx = bx; fy = by; } by += 8; bx += (Math.floor(hash(n * 31 + i, 9) * 5) - 2) * PX; }
        for (i = 0; fx && i < 9; i++) { R(x, '#FFF26A', fx, fy, 4, 8); fy += 8; fx += (1 + Math.floor(hash(n * 17 + i, 2) * 2)) * PX * (hash(n, 12) > .5 ? 1 : -1); } x.globalAlpha = 1; }
    } else if (id === 'xmas') {
      for (i = 0; i < W / 8; i++) { var ah = 70 + Math.sin(i * .21 + t / 1100) * 26 + Math.sin(i * .07 - t / 1900) * 22 + hash(i, 40) * 10, ay = vt + 64 + Math.sin(i * .05 + t / 2600) * 14 + Math.sin(i * .017 + 1) * 22;       // the northern lights: a curtain, three steps of light
        x.globalAlpha = k * .16; R(x, '#6A8CFF', i * 8, ay, 8, sn(ah * .3)); x.globalAlpha = k * .34; R(x, '#3CD8C0', i * 8, ay + sn(ah * .3), 8, sn(ah * .36)); x.globalAlpha = k * .55; R(x, '#58F0A8', i * 8, ay + sn(ah * .66), 8, sn(ah * .2)); x.globalAlpha = k * .8; R(x, '#C8FFE0', i * 8, ay + sn(ah * .86), 8, PX); } x.globalAlpha = 1;
      stars(x, b, t, top, k, ['#FFFFFF', '#FFFFFF', '#CFF4FF']);
      halo(x, 968, wl - 150, 210, '#CFE8FF', .4 * k); x.globalAlpha = k; disc(x, 968, wl - 150, 36, '#F6FBFF', '#C8DCF0', '#FFFFFF');
      var sp = t % 15000; if (sp < 5600) { if (!sleigh) sleigh = PIX.sprite(SLEIGH, { B: '#3A2412', R: '#E2283A', W: '#FFFFFF', Y: '#FFD24A' }); var e = sp / 5600; x.imageSmoothingEnabled = false; x.drawImage(sleigh, sn(-110 + e * 1500), sn(wl - 128 - Math.sin(e * Math.PI) * 74), 96, 24); }
      x.globalAlpha = 1;
    }
  };
  // in front of the pier: rain, snow, snow on the wood, a string of lights, ice on the water
  A.front = function (x, id, k, t, wl) {
    var vt = wl - 232, i;
    if (id === 'storm') { for (i = 0; i < 150; i++) { var far = i % 3 === 0, sp = far ? .9 : 1.5, ry = (hash(i, 1) * 300 + t * sp) % 262, rx = ((hash(i, 2) * 1500 - ry * .45 + 1500) % 1500) - 60, Y = vt - 20 + ry; if (Y > wl - 4) continue; x.globalAlpha = k * (far ? .3 : .6);
        R(x, '#BFD4F2', rx, Y, PX, far ? 8 : 12); R(x, '#BFD4F2', rx - PX, Y + (far ? 8 : 12), PX, far ? 4 : 8); }
      for (i = 0; i < 16; i++) { var sp2 = (t / 90 + i * 37) % 9; if (sp2 < 3) { x.globalAlpha = k * .7; var spx = hash(i, Math.floor(t / 810 + i)) * W; R(x, '#E6F0FF', spx - 4 - sp2 * 4, wl - 6 - sp2 * 2, PX, PX); R(x, '#E6F0FF', spx + 4 + sp2 * 4, wl - 6 - sp2 * 2, PX, PX); } } x.globalAlpha = 1; }
    if (id === 'xmas') {
      x.globalAlpha = k;                                                     // snow lying on the pier
      R(x, '#F2F8FF', 0, wl - 184, 212, 8); R(x, '#C2D8EE', 0, wl - 176, 212, PX); for (i = 0; i < 9; i++) R(x, '#F2F8FF', 8 + i * 24 + hash(i, 60) * 8, wl - 188, 12 + hash(i, 61) * 8, PX); for (i = 0; i < 5; i++) R(x, '#F2F8FF', 20 + i * 44, wl - 172, 8, PX * (1 + (i % 2)));
      R(x, '#F2F8FF', 176, wl - 152, 36, PX);
      for (i = 0; i < 12; i++) { var lx = 8 + i * 20, ly = wl - 132 + Math.sin(i / 11 * Math.PI) * 26, on = (i + Math.floor(t / 420)) % 3 !== 0, col = BULB[i % 4];   // fairy lights hung from the pier: they take turns
        R(x, '#0C3A22', lx - 8, ly - PX, 20, PX); if (on) { x.globalAlpha = k * .3; R(x, col, lx - 8, ly - 4, 24, 24); x.globalAlpha = k; } R(x, on ? col : '#3A4660', lx, ly, 8, 12); if (on) R(x, '#FFFFFF', lx, ly, PX, PX); }
      R(x, '#F2F8FF', 88, wl - 144, 56, 8); R(x, '#C2D8EE', 88, wl - 136, 56, PX); R(x, '#F2F8FF', 96, wl - 148, 36, PX);
      if (!A.tree) { A.tree = PIX.sprite(['....Y....', '...YYY...', '....G....', '...GGG...', '..GRGGG..', '...GGG...', '..GGGYG..', '.GGBGGGG.', '..GGGGG..', '.GGGGRGG.', 'GGYGGGGGG', '....T....', '....T....'], { Y: '#FFE27A', G: '#1E9A52', R: '#FF4A4A', B: '#5AC8FF', T: '#6A4222' }); A.man = PIX.sprite(['...KKK...', '...KKK...', '..KKKKK..', '...WWW...', '..WKWKW..', '..WWOOW..', '...WWW...', '.RRRRRR..', '.WWWWWWW.', 'WWWKWWWWW', 'WWWWWWWWW', 'WWWKWWWWW', '.WWWWWWW.'], { K: '#1A2238', W: '#F4FAFF', O: '#FF9A2A', R: '#E2283A' }); }
      for (i = 0; i < 6; i++) { var fw = (i < 2 ? 72 : 44) + hash(i, 70) * 56, fx = ((hash(i, 71) * 1500 + t / (90 + i * 14)) % 1500) - 110, fy = wl - 6 + Math.round(Math.sin(t / 700 + i * 2)) * PX; if (fx < 230) continue; if (i < 2) { x.imageSmoothingEnabled = false; x.drawImage(i ? A.man : A.tree, sn(fx + fw / 2 - 18), fy - 52, 36, 52); if (!i && Math.floor(t / 300) % 2) R(x, '#FFFFFF', fx + fw / 2 - 2, fy - 52, PX, PX); } R(x, '#F2F8FF', fx, fy, sn(fw), PX * 2); R(x, '#FFFFFF', fx + 8, fy - PX, sn(fw * .5), PX); R(x, '#8EC0E6', fx + 4, fy + PX * 2, sn(fw) - 8, PX); }   // ice drifting
      for (i = 0; i < 110; i++) { var ly2 = i % 3, vy = [.022, .034, .05][ly2], fl = (hash(i, 80) * 250 + t * vy) % 250, X = (hash(i, 81) * W + Math.sin(t / 1100 + i) * (10 + ly2 * 8) + t * .008 * (ly2 + 1)) % W, Y2 = vt - 10 + fl; if (Y2 > wl - 4) continue;
        x.globalAlpha = k * [.5, .8, 1][ly2]; R(x, '#FFFFFF', X, Y2, ly2 === 2 ? 8 : PX, ly2 === 2 ? 8 : PX); if (ly2 === 2 && i % 4 === 0) { R(x, '#FFFFFF', X - 4, Y2 + 4, 16, PX); R(x, '#FFFFFF', X + 4, Y2 - 4, PX, 16); } }
      x.globalAlpha = 1;
    }
    if (id === 'blood') { for (i = 0; i < 26; i++) { var ey = (hash(i, 90) * 240 + t * (.02 + hash(i, 91) * .03)) % 240, ex = (hash(i, 92) * W + Math.sin(t / 600 + i) * 14); x.globalAlpha = k * (1 - ey / 240); R(x, i % 3 ? '#FF5A4A' : '#FFB070', ex, wl - 8 - ey, PX, PX); } x.globalAlpha = 1; }
  };
  // on the sea: the moon's road on the water, lightning through the water
  A.water = function (x, id, k, t, wl, Wd, Hd) {
    var i;
    if ((id === 'starry' || id === 'blood' || id === 'xmas') && wl > -80) { var col = id === 'blood' ? '#FF6A6A' : '#E6EEFF'; for (i = 0; i < 11; i++) { var wv = Math.sin(t / 260 + i * 1.7), ww = (60 - i * 4) * (.6 + .4 * wv); x.globalAlpha = k * (.6 - i * .045) * (wv > -.6 ? 1 : .3); R(x, col, 968 - ww / 2 + Math.sin(t / 500 + i) * 8, wl + 8 + i * 8, sn(ww), PX); } x.globalAlpha = 1; }
    if (id === 'starry') { for (i = 0; i < 26; i++) { var tw = Math.sin(t / 380 + i * 2.3); if (tw < .6) continue; x.globalAlpha = k * (tw - .6) * 2; R(x, '#DDE6FF', hash(i, 95) * W, Math.max(wl, 0) + 16 + hash(i, 96) * 280, PX, PX); } x.globalAlpha = 1; }
    if (id === 'storm' && A.flash > 0) { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = .22 * A.flash; x.fillStyle = '#9FC0FF'; x.fillRect(0, 0, Wd, Hd); x.restore(); }
  };
  // life above the water in fair weather: gulls crossing, a ship far out (k = how clear the sky is)
  var GULL = [['W.....W', '.W...W.', '..WWW..', '...W...'], ['.......', '..W.W..', 'WWWWWWW', '...W...'], ['.......', '.......', '.WWWWW.', 'W..W..W']], gulls, SHIP = ['....K......', '...KWK.....', '..KWWK.K...', '.KWWWK.WK..', '.KWWWKWWK..', 'KKKKKKKKKKK', '.KBBBBBBBK.', '..KKKKKKK..'], ship;
  A.life = function (x, t, wl, k) {
    if (!gulls) { gulls = GULL.map(function (g) { return PIX.sprite(g, { W: '#F4F8FF' }); }); ship = PIX.sprite(SHIP, { K: '#2A1808', W: '#FFF3D6', B: '#6A4222' }); }
    x.imageSmoothingEnabled = false; var sxp = ((t / 240) % 1700) - 120; x.globalAlpha = .9; x.drawImage(ship, Math.round(sxp / 2) * 2, wl - 36 + Math.round(Math.sin(t / 700)) * 2, 44, 32); x.globalAlpha = 1;
    if (k < .3) return; for (var i = 0; i < 3; i++) { var gx = ((t / (26 + i * 9) + i * 520) % 1900) - 200, gy = wl - 150 + i * 24 + Math.sin(t / 600 + i * 2) * 14, f = [0, 1, 2, 1][Math.floor(t / 150 + i) % 4]; x.globalAlpha = k; x.drawImage(gulls[f], Math.round(gx / 2) * 2, Math.round(gy / 2) * 2, 28, 16); } x.globalAlpha = 1;
  };
  A.flash = 0; A.bolt = 0;
  window.WXART = A;
})();
