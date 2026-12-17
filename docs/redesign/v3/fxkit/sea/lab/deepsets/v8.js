(function () { var K = DSKIT, Grid = K.Grid, q4 = K.q4, hs = K.hs, cache = K.cache, blit = K.blit, B = K.B;
  var GH = ['#3E9A8A', '#8CFFE0', '#EFFFF8'], BN = ['#5A7A74', '#B8D8CC', '#F4FFF8'], T = '#8CFFE0';
  function whale() { var g = new Grid(230, 80), i;
    g.poly([[0, 34], [20, 22], [50, 16], [70, 20], [74, 40], [50, 46], [20, 44]], 1); g.poly([[4, 46], [50, 50], [72, 46], [60, 56], [24, 56]], 1); g.ell(56, 28, 5, 4, 0); g.rect(54, 27, 3, 3, 3);
    for (i = 0; i < 40; i++) { var sx = 76 + i * 3.6, sy = 26 + Math.sin(i / 40 * 2.6) * -8 + i * .22; g.rect(Math.round(sx), Math.round(sy), 3, 4, 1); if (i % 2) g.rect(Math.round(sx), Math.round(sy) - 3, 2, 3, 1); }
    for (i = 0; i < 10; i++) { var rx = 82 + i * 8, ry = 24 - Math.sin((i * 2.2) / 40 * 2.6) * 8, L = 40 - Math.abs(i - 3) * 3.2; g.curve([[rx, ry], [rx - 4, ry + L * .5], [rx + 2, ry + L * .85], [rx + 10, ry + L]], 3, 1, 1); }
    g.curve([[80, 44], [70, 60], [56, 70], [40, 74]], 3, 2, 1); g.curve([[78, 46], [74, 64], [64, 76]], 2, 1, 1); g.curve([[76, 46], [64, 58], [50, 64]], 2, 1, 1);
    g.curve([[218, 34], [226, 22], [230, 12]], 3, 1, 1); g.curve([[218, 36], [228, 42], [230, 52]], 3, 1, 1); return g; }
  DSVARS[8] = [
  { n: 'ghost ship sails through', f: function (x, t, env, y) {
    var cv = cache('v8a', function () { var g = new Grid(120, 90), i; g.poly([[4, 56], [20, 62], [100, 62], [118, 48], [116, 60], [104, 84], [22, 84], [10, 72]], 1); g.rect(38, 4, 3, 58, 1); g.rect(74, 12, 3, 50, 1); g.line(22, 14, 58, 14, 2, 1); g.line(60, 22, 92, 22, 2, 1);
      g.poly([[24, 16], [56, 16], [54, 44], [44, 40], [36, 48], [26, 42]], 2); g.poly([[62, 24], [90, 24], [88, 46], [80, 42], [70, 50]], 2); g.poly([[41, 4], [54, 7], [41, 10]], 2); for (i = 0; i < 6; i++) g.rect(30 + i * 12, 68, 3, 3, 3); return g.bake({ 1: GH, 2: ['#6ACCB8', '#BFFFEE', '#FFFFFF'], 3: '#04141A' }); });
    var gx = ((t / 38) % 2200) - 500, gy = y - 200 + Math.sin(t / 1300) * 12; blit(x, cv, gx, gy, .55 + .12 * Math.sin(t / 600)); env.glow(x, gx + 240, gy + 200, 620, T, .3); for (var k = 0; k < 8; k++) { x.globalAlpha = .5 * (1 - k / 8); B(x, T, gx - 30 - k * 34, gy + 330 + (k % 2) * 8, 24, 4); } x.globalAlpha = 1; } },
  { n: 'ghost of a whale: a swimming skeleton', f: function (x, t, env, y) {
    var cv = cache('v8b', function () { return whale().bake({ 1: BN, 3: T }, { noise: 0 }); }), gx = 1280 - ((t / 34) % 2600) + 100, gy = y - 220, i, s = x.imageSmoothingEnabled; x.imageSmoothingEnabled = false; x.globalAlpha = .78;
    for (i = 0; i < 23; i++) { var off = Math.sin(t / 700 - i * .32) * (4 + i * 1.6); x.drawImage(cv, i * 10, 0, 10, 80, q4(gx + i * 40), q4(gy + off), 40, 320); } x.globalAlpha = 1; x.imageSmoothingEnabled = s;
    env.glow(x, gx + 440, gy + 150, 300 + Math.sin(t / 500) * 40, T, .7); env.glow(x, gx + 220, gy + 110, 90, T, .9); env.glow(x, gx + 460, gy + 160, 900, '#2AA08A', .25);
    for (i = 0; i < 12; i++) { var p = ((t / 2400 + i / 12) % 1); x.globalAlpha = (1 - p) * .8; B(x, '#EFFFF8', gx + 500 + p * 500 + hs(i, 1) * 300, gy + 60 + hs(i, 2) * 200 + Math.sin(p * 6 + i) * 20, 8, 8); } x.globalAlpha = 1; } },
  { n: 'hooded colossus holds a soul lantern', f: function (x, t, env, y) {
    var cv = cache('v8c', function () { var g = new Grid(110, 170); g.poly([[40, 0], [58, 4], [70, 20], [72, 44], [88, 56], [96, 170], [0, 170], [10, 60], [26, 44], [28, 16]], 1); g.poly([[36, 14], [56, 12], [64, 26], [62, 44], [38, 46], [34, 28]], 2); g.rect(42, 26, 5, 3, 3); g.rect(54, 26, 5, 3, 3);
      g.curve([[84, 62], [100, 60], [108, 52]], 9, 6, 1); g.each(function (X, Y, v) { if (v === 1 && Y > 60 && (X + ((Y / 9) | 0) * 3) % 17 === 0) return 4; }); return g.bake({ 1: ['#081418', '#14282E', '#2C4A4E'], 2: '#020608', 3: T, 4: '#081418' }); });
    var ox = 20, oy = y - 330, sw = Math.sin(t / 1100) * .22, k, hx = ox + 108 * 4, hy = oy + 54 * 4, lx, ly; blit(x, cv, ox, oy);
    for (k = 0; k < 12; k++) B(x, '#5E8A82', hx + Math.sin(sw) * k * 16, hy + Math.cos(sw) * k * 16, 4, 12); lx = hx + Math.sin(sw) * 200; ly = hy + Math.cos(sw) * 200;
    B(x, '#2C4A4E', lx - 28, ly - 8, 56, 8); B(x, '#2C4A4E', lx - 20, ly + 64, 44, 8); B(x, T, lx - 16, ly, 36, 64); B(x, '#EFFFF8', lx - 8, ly + 12, 20, 36); B(x, '#2C4A4E', lx - 20, ly, 4, 64); B(x, '#2C4A4E', lx + 20, ly, 4, 64);
    env.glow(x, lx, ly + 32, 420 + Math.sin(t / 300) * 50, T, .9); env.glow(x, ox + 200, oy + 110, 110, T, .7);
    for (k = 0; k < 10; k++) { var p = ((t / 3000 + k / 10) % 1), a = p * 9 + k; x.globalAlpha = Math.sin(p * Math.PI) * .9; B(x, '#EFFFF8', lx + 500 * (1 - p) * Math.cos(a * .4 + k) + 200 * (1 - p), ly + 32 + Math.sin(a) * 200 * (1 - p), 8, 8); } x.globalAlpha = 1; } },
  { n: 'procession of the drowned, with lanterns', f: function (x, t, env, y) { for (var i = 0; i < 14; i++) { var p = ((t / 16000 + i / 14) % 1), gx = 100 + p * 1080, gy = y + 220 - p * 440 + Math.sin(p * 14) * 50 + Math.sin(t / 600 + i) * 8, a = Math.sin(p * Math.PI) * .8; if (gx > 560 && gx < 720) a *= .4; x.globalAlpha = a;
      B(x, GH[1], gx - 16, gy - 40, 32, 32); B(x, GH[2], gx - 16, gy - 40, 32, 8); B(x, GH[1], gx - 20, gy - 8, 40, 48); B(x, GH[0], gx - 20, gy + 40, 12, 12); B(x, GH[0], gx + 4, gy + 40, 12, 16); B(x, '#04141A', gx - 8, gy - 28, 8, 8); B(x, '#04141A', gx + 4, gy - 28, 8, 8); B(x, GH[1], gx + 20, gy, 16, 8); B(x, '#FFE9A8', gx + 32, gy + 8, 12, 16); x.globalAlpha = 1; env.glow(x, gx + 38, gy + 16, 120, '#FFE9A8', a); env.glow(x, gx, gy, 160, T, a * .4); } } }];
})();
