(function () { var K = DSKIT, Grid = K.Grid, q4 = K.q4, hs = K.hs, cache = K.cache, blit = K.blit, B = K.B;
  var STEEL = ['#16304A', '#34587A', '#7AB0D0'], WOOD = ['#12233C', '#24405F', '#4C7096'], STONE = ['#1C3A52', '#3A6480', '#8CC0D8'];
  DSVARS[4] = [
  { n: 'giant anchor + chain', f: function (x, t, env, y) {
    var cv = cache('v4a', function () { var g = new Grid(80, 120), a; g.ell(40, 11, 10, 10, 1); g.ell(40, 11, 5, 5, 0); g.rect(36, 20, 8, 84, 1); g.rect(16, 27, 48, 5, 1); g.rect(13, 25, 5, 9, 1); g.rect(62, 25, 5, 9, 1);
      for (a = 0; a <= 40; a++) { var an = a / 40 * Math.PI, px = 40 + Math.cos(an) * 31, py = 90 + Math.sin(an) * 20; g.rect(Math.round(px - 4), Math.round(py - 4), 8, 8, 1); }
      g.poly([[2, 96], [10, 66], [22, 92]], 1); g.poly([[78, 96], [70, 66], [58, 92]], 1); g.poly([[34, 104], [46, 104], [40, 118]], 1); return g.bake({ 1: STEEL }); });
    var sw = Math.sin(t / 2400) * 10, ax = 880 + sw, k; for (k = 0; k < 9; k++) { var cx = ax + 148 - sw * (1 - k / 9) * .6, cy = y - 430 + k * 26; if (k % 2) { B(x, STEEL[1], cx, cy, 8, 28); B(x, STEEL[2], cx, cy, 4, 28); } else { B(x, STEEL[1], cx - 8, cy, 24, 28); B(x, '#09346A', cx, cy + 8, 8, 12); B(x, STEEL[2], cx - 8, cy, 4, 28); } }
    blit(x, cv, ax, y - 200); } },
  { n: 'second ship broken in half', f: function (x, t, env, y) {
    var cv = cache('v4b', function () { var g = new Grid(250, 130), i, j;
      g.poly([[8, 62], [100, 74], [96, 84], [104, 96], [92, 118], [36, 112], [14, 86]], 1); g.poly([[8, 62], [100, 74], [100, 79], [8, 67]], 2);
      g.poly([[140, 58], [240, 40], [246, 46], [236, 70], [214, 104], [150, 110], [144, 92], [152, 80]], 1); g.poly([[140, 58], [240, 40], [241, 45], [140, 63]], 2); g.poly([[214, 22], [244, 18], [244, 42], [214, 46]], 1);
      g.line(60, 68, 44, 6, 4, 1); g.line(24, 26, 68, 18, 3, 1); g.line(190, 50, 198, 0, 4, 1); g.line(172, 14, 226, 6, 3, 1); g.line(180, 30, 220, 24, 2, 1);
      g.poly([[28, 28], [62, 22], [58, 50], [46, 44], [36, 54]], 3); g.poly([[176, 16], [222, 9], [218, 26], [204, 22], [190, 30], [180, 24]], 3);
      for (i = 0; i < 5; i++) { g.rect(160 + i * 13, 70 - i * 2, 4, 4, 4); if (i < 3) g.rect(30 + i * 16, 84 + i * 2, 4, 4, 4); } g.rect(222, 28, 5, 6, 4); g.rect(232, 27, 5, 6, 4);
      for (i = 0; i < 26; i++) g.rect(96 + hs(i, 1) * 12, 74 + hs(i, 2) * 44, 3, 2, 0); for (i = 0; i < 26; i++) g.rect(138 + hs(i, 3) * 14, 60 + hs(i, 4) * 50, 3, 2, 0);
      for (j = 0; j < 130; j += 9) g.each(function (X, Y, v) { if (v === 1 && ((Y - X * (X < 120 ? .13 : -.18)) | 0) % 9 === 0 && hs(X, Y) < .75) return 5; });
      return g.bake({ 1: WOOD, 2: ['#24405F', '#4C7096', '#8CC0D8'], 3: ['#3A5A78', '#6A90AC', '#A8CCE0'], 4: '#FFD86A', 5: '#12233C' }); });
    blit(x, cv, 140, y - 280); var i; env.glow(x, 640, y + 20, 300, '#FFC93C', .25 + .1 * Math.sin(t / 600));
    for (i = 0; i < 16; i++) { var p = ((t / (2600 + i * 170) + hs(i, 9)) % 1), cx = 560 + hs(i, 5) * 150 + Math.sin(p * 6 + i) * 10, cy = y - 20 + p * 260; x.globalAlpha = Math.sin(p * Math.PI); B(x, (Math.floor(t / 160 + i) % 3) ? '#FFC93C' : '#FFF2B0', cx, cy, (Math.floor(t / 160 + i) % 3) ? 8 : 4, 8); } x.globalAlpha = 1;
    [[792, -24], [844, -32], [896, -40], [1040, -172]].forEach(function (p, i) { env.glow(x, p[0], y + p[1], 60 + Math.sin(t / 400 + i) * 10, '#FFC93C', .7); }); } },
  { n: 'fallen lighthouse, lamp still sweeping', f: function (x, t, env, y) {
    var cv = cache('v4c', function () { var g = new Grid(190, 140), ux = .82, uy = -.57, i;
      g.poly([[4, 118], [30, 134], [150, 44], [136, 26]], 1); g.each(function (X, Y, v) { if (v === 1) { var s = (X - 10) * ux + (Y - 126) * uy; return (Math.floor(s / 22) % 2) ? 2 : 1; } });
      g.poly([[130, 22], [156, 46], [160, 40], [136, 16]], 3); g.poly([[140, 18], [158, 36], [172, 22], [156, 6]], 4); g.poly([[152, 2], [176, 26], [186, 8], [170, -2]], 3); g.line(178, 6, 188, 0, 2, 3);
      g.line(146, 12, 164, 30, 1, 3); g.line(152, 8, 168, 24, 1, 3);
      for (i = 0; i < 4; i++) g.rect(44 + i * 26, 100 - i * 19, 4, 6, 5);
      g.poly([[0, 128], [10, 112], [26, 108], [44, 122], [60, 128], [70, 140], [0, 140]], 6); g.poly([[52, 140], [64, 126], [84, 130], [92, 140]], 6); return g.bake({ 1: ['#5A7A94', '#A8C4D4', '#E8F4F8'], 2: ['#5A1E2E', '#A83A48', '#E0707A'], 3: STEEL, 4: '#FFF2B0', 5: '#0A2038', 6: STONE }); });
    var lx = 140 + 158 * 4, ly = y - 330 + 20 * 4, a = -.55 + Math.sin(t / 1700) * .5, k, dx = Math.cos(a), dy = Math.sin(a);
    for (k = 1; k < 30; k++) { var d = k * 24, w = 8 + k * 6; x.globalAlpha = .2 * (1 - k / 30); for (var j = -1; j <= 1; j++) { if ((k + j) % 2) continue; } x.fillStyle = '#FFF2B0'; x.fillRect(q4(lx + dx * d - w / 2 * Math.abs(dy) - 4), q4(ly + dy * d - w / 2 * Math.abs(dx) - 4), q4(w * Math.abs(dy) + 24), q4(w * Math.abs(dx) + 24)); } x.globalAlpha = 1;
    blit(x, cv, 140, y - 330); env.glow(x, lx, ly, 260 + Math.sin(t / 300) * 30, '#FFE9A8', .9); env.glow(x, lx + dx * 260, ly + dy * 260, 420, '#FFE9A8', .25); } },
  { n: 'vault door in the rock, gold behind', f: function (x, t, env, y) {
    var cv = cache('v4d', function () { var g = new Grid(120, 130), i;
      g.poly([[18, 6], [50, 0], [120, 0], [120, 130], [30, 130], [8, 104], [0, 70], [6, 30]], 1); g.ell(66, 64, 50, 50, 2); g.ell(66, 64, 44, 44, 3); g.ell(66, 64, 30, 30, 2); g.ell(66, 64, 27, 27, 3);
      for (i = 0; i < 12; i++) { var a = i / 12 * 6.283; g.rect(Math.round(66 + Math.cos(a) * 37) - 1, Math.round(64 + Math.sin(a) * 37) - 1, 3, 3, 4); }
      g.rect(108, 44, 12, 8, 2); g.rect(108, 76, 12, 8, 2); return g.bake({ 1: STONE, 2: ['#3A2A10', '#7A5A1E', '#C89A3A'], 3: ['#5A4014', '#A87E28', '#F0CC60'], 4: '#3A2A10' }, { noise: .08 }); });
    var ox = 1280 - 480, oy = y - 260, cx = ox + 66 * 4, cy = oy + 64 * 4, k, pu = .5 + .5 * Math.sin(t / 500);
    blit(x, cv, ox, oy); var an = t / 2600; for (k = 0; k < 6; k++) { var a = an + k * Math.PI / 3, j; for (j = 2; j < 9; j++) B(x, j === 8 ? '#F0CC60' : '#3A2A10', cx + Math.cos(a) * j * 10 - 6, cy + Math.sin(a) * j * 10 - 6, 12, 12); } B(x, '#C89A3A', cx - 16, cy - 16, 32, 32); B(x, '#F0CC60', cx - 16, cy - 16, 32, 8);
    for (k = 0; k < 26; k++) { x.globalAlpha = .4 + .6 * pu * hs(k, Math.floor(t / 200)); B(x, k % 3 ? '#FFD86A' : '#FFF8D0', cx - 204 + Math.abs(k - 13) * Math.abs(k - 13) * .5, cy - 104 + k * 8, 8, 8); } x.globalAlpha = 1; env.glow(x, cx - 200, cy, 360, '#FFC93C', .4 + .3 * pu);
    for (k = 0; k < 8; k++) { var p = ((t / 1800 + hs(k, 3)) % 1); x.globalAlpha = 1 - p; B(x, '#FFE9A8', cx - 210 - p * 120, cy - 90 + hs(k, 4) * 180 + p * 40, 4, 4); } x.globalAlpha = 1; } }];
})();
