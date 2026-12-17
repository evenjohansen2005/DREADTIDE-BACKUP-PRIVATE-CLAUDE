(function () { var K = DSKIT, Grid = K.Grid, q4 = K.q4, hs = K.hs, cache = K.cache, blit = K.blit, B = K.B;
  var ST = ['#0C2030', '#1E4258', '#4A8098'], ST2 = ['#081824', '#16303E', '#2E566A'], CY = '#67E8F9';
  function hand() { var g = new Grid(110, 150), i;
    g.poly([[30, 150], [34, 96], [74, 96], [80, 150]], 1); g.ell(54, 84, 30, 22, 1);
    var F = [[[30, 76], [22, 50], [22, 26], [30, 8]], [[44, 68], [42, 40], [46, 14], [56, 0]], [[60, 68], [62, 42], [68, 18], [78, 8]], [[74, 74], [80, 52], [88, 34], [98, 26]]];
    F.forEach(function (f) { g.curve(f, 12, 8, 1); }); g.curve([[78, 92], [94, 86], [104, 70], [104, 56]], 12, 8, 1);
    for (i = 0; i < 5; i++) g.rect(36 + i * 8, 112 + i * 6, 6, 2, 2); g.rect(40, 80, 28, 2, 3); g.rect(44, 88, 20, 2, 3); g.ell(54, 84, 6, 6, 2); g.ell(54, 84, 3, 3, 4);
    F.forEach(function (f, k) { g.rect(f[1][0] - 5, f[1][1] + 2, 10, 1, 3); g.rect(f[2][0] - 4, f[2][1] + 2, 9, 1, 3); }); return g; }
  DSVARS[5] = [
  { n: 'drowned temple face + columns', f: function (x, t, env, y) {
    var cv = cache('v5a', function () { var g = new Grid(100, 120);
      g.ell(50, 56, 40, 50, 1); g.rect(10, 56, 80, 50, 1); g.poly([[10, 106], [90, 106], [80, 120], [20, 120]], 1); g.poly([[6, 20], [94, 20], [86, 4], [70, 12], [50, 0], [30, 12], [14, 4]], 2);
      g.rect(20, 46, 22, 10, 3); g.rect(58, 46, 22, 10, 3); g.rect(26, 49, 10, 4, 4); g.rect(64, 49, 10, 4, 4); g.poly([[46, 50], [54, 50], [58, 78], [42, 78]], 2); g.rect(30, 90, 40, 5, 3); g.rect(16, 40, 28, 3, 2); g.rect(56, 40, 28, 3, 2);
      return g.bake({ 1: ST, 2: ['#16303E', '#2E566A', '#6AA4BC'], 3: '#061018', 4: CY }); });
    var pu = .5 + .5 * Math.sin(t / 700), i, k; blit(x, cv, 60, y - 250);
    env.glow(x, 60 + 124, y - 250 + 204, 150 + pu * 60, CY, .9); env.glow(x, 60 + 276, y - 250 + 204, 150 + pu * 60, CY, .9);
    for (i = 0; i < 3; i++) { var cx = [920, 1040, 1160][i], ch = [420, 300, 380][i]; B(x, ST[1], cx, y + 230 - ch, 64, ch); B(x, ST[2], cx, y + 230 - ch, 8, ch); B(x, ST[0], cx + 48, y + 230 - ch, 16, ch); B(x, ST[2], cx - 12, y + 230 - ch, 88, 16);
      for (k = 0; k < 5; k++) { x.globalAlpha = .3 + .7 * Math.abs(Math.sin(t / 700 + k + i)); B(x, CY, cx + 20, y + 260 - ch + k * 52, 20, 4); B(x, CY, cx + 28, y + 264 - ch + k * 52, 4, 16); B(x, CY, cx + 20, y + 280 - ch + k * 52, 20, 4); } x.globalAlpha = 1; } } },
  { n: 'two colossal stone hands rising', f: function (x, t, env, y) {
    var L = cache('v5b', function () { return hand().bake({ 1: ST, 2: '#0C2030', 3: '#0C2030', 4: CY }); }), R = cache('v5br', function () { return hand().flip().bake({ 1: ST, 2: '#0C2030', 3: '#0C2030', 4: CY }, { light: 1 }); });
    var b = Math.sin(t / 2200) * 8, pu = .5 + .5 * Math.sin(t / 600); blit(x, L, 60, y - 250 + b); blit(x, R, 1280 - 60 - 440, y - 290 - b);
    env.glow(x, 60 + 216, y - 250 + b + 336, 120 + pu * 60, CY, .8); env.glow(x, 1220 - 216, y - 290 - b + 336, 120 + pu * 60, CY, .8);
    env.glow(x, 640, y - 60, 300 + pu * 80, CY, .25); for (var k = 0; k < 14; k++) { var a = t / 1500 + k * .45, r = 70 + 30 * Math.sin(t / 900 + k); x.globalAlpha = .7; B(x, k % 3 ? CY : '#fff', 640 + Math.cos(a) * r * 1.4, y - 60 + Math.sin(a) * r * .6, 4, 4); } x.globalAlpha = 1; } },
  { n: 'rune ring gate (hook drops through it)', f: function (x, t, env, y) {
    var cv = cache('v5c', function () { var g = new Grid(150, 150), i; g.ell(75, 75, 72, 72, 1); g.ell(75, 75, 54, 54, 0);
      g.each(function (X, Y, v) { if (!v) return; var a = Math.atan2(Y - 75, X - 75), r = Math.hypot(X - 75, Y - 75), s = Math.floor((a + 3.1416) / 6.2832 * 16); if (Math.abs(((a + 3.1416) / 6.2832 * 16) % 1) < .06) return 2; if ((s === 3 || s === 11) && hs(X >> 1, Y >> 1) < .5 + (r - 54) / 30) return 0; if (r > 59 && r < 67 && hs(s, 5) > .2) { var u = ((a + 3.1416) / 6.2832 * 16) % 1; if (u > .3 && u < .7 && (Math.abs(r - 63) > 2 || Math.abs(u - .5) < .07)) return 3; } }); return g.bake({ 1: ST, 2: '#081824', 3: CY }); });
    var pu = .5 + .5 * Math.sin(t / 800), k; env.glow(x, 640, y - 40, 520, '#2AD0E8', .22 + .12 * pu);
    for (k = 0; k < 40; k++) { var a = k * .7 + t / 2400, r = 40 + ((k * 37 + t / 30) % 170); x.globalAlpha = .5 * (1 - r / 210); B(x, k % 4 ? CY : '#DFFBFF', 640 + Math.cos(a) * r, y - 40 + Math.sin(a) * r, 4, k % 2 ? 4 : 8); } x.globalAlpha = 1;
    blit(x, cv, 340, y - 340); for (k = 0; k < 16; k++) { var an = (k + .5) / 16 * 6.2832 - 3.1416; env.glow(x, 640 + Math.cos(an) * 252, y - 40 + Math.sin(an) * 252, 70, CY, Math.max(0, Math.sin(t / 500 - k * .8)) * .8); } } },
  { n: 'floating inverted pyramids with an eye', f: function (x, t, env, y) {
    var cv = cache('v5d', function () { var g = new Grid(110, 100), i; g.poly([[0, 4], [110, 4], [56, 98]], 1); g.poly([[0, 4], [110, 4], [104, 0], [6, 0]], 2); g.poly([[56, 4], [110, 4], [56, 98]], 3);
      for (i = 1; i < 6; i++) g.each(function (X, Y, v) { if (v && Y === 4 + i * 15) return 4; }); g.ell(55, 30, 14, 8, 5); g.ell(55, 30, 5, 6, 6); g.rect(54, 27, 2, 6, 5); return g.bake({ 1: ST, 2: ['#1E4258', '#4A8098', '#9AD0E0'], 3: ST2, 4: '#061018', 5: '#DFFBFF', 6: '#0A6E88' }); });
    var b = Math.sin(t / 1800) * 12, k; x.globalAlpha = .12; for (k = 0; k < 14; k++) B(x, CY, 300 - 12 - k * 2, y + 150 + b + k * 24, 24 + k * 4, 24); x.globalAlpha = 1;
    blit(x, cv, 80, y - 250 + b); env.glow(x, 300, y - 130 + b, 220, CY, .7); env.glow(x, 300, y + 150 + b, 160, CY, .6);
    for (k = 0; k < 7; k++) { var a = t / 1700 + k * .9, ox = 300 + Math.cos(a) * 250, oy = y - 60 + b + Math.sin(a) * 50, s = 16 + (k % 3) * 8; if (Math.sin(a) < 0) continue; B(x, ST[1], ox, oy, s, s); B(x, ST[2], ox, oy, s, 4); B(x, ST[0], ox, oy + s - 4, s, 4); }
    var b2 = Math.sin(t / 1800 + 2) * 10; x.save(); x.translate(q4(1060), q4(y - 200 + b2)); x.scale(.5, .5); blit(x, cv, 0, 0); x.restore(); env.glow(x, 1170, y - 140 + b2, 120, CY, .6); } }];
})();
