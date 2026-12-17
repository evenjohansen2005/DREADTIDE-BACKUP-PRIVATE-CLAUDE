(function () { var K = DSKIT, Grid = K.Grid, q4 = K.q4, hs = K.hs, cache = K.cache, blit = K.blit, B = K.B;
  var RK = ['#12070A', '#2A0E0C', '#5A2416'], HOT = ['#FF5A1E', '#FFB02A', '#FFF0A8'];
  function fall(x, t, px, y0, y1, w) { for (var k = 0; k < (y1 - y0) / 8; k++) { var ly = y0 + k * 8, ph = ((Math.floor(k * 3 - t / 40) % 6) + 6) % 6, o = Math.round(Math.sin(k * .5) * 1) * 4; x.fillStyle = ph === 0 ? HOT[2] : ph < 3 ? HOT[1] : HOT[0]; x.fillRect(q4(px) + o, q4(ly), w, 8); x.fillStyle = '#B8341A'; x.fillRect(q4(px) - 4 + o, q4(ly), 4, 8); x.fillRect(q4(px) + w + o, q4(ly), 4, 8); } }
  DSVARS[7] = [
  { n: 'lava fall down the wall', f: function (x, t, env, y) { fall(x, t, 28, y - 30, y + 240, 52); env.glow(x, 22, y + 100, 420, HOT[0], .5); env.glow(x, 22, y + 230, 260 + Math.sin(t / 200) * 30, '#FFD24A', .8); } },
  { n: 'volcano erupting behind', f: function (x, t, env, y) {
    var cv = cache('v7b', function () { var g = new Grid(200, 110), i; g.poly([[0, 110], [30, 84], [58, 50], [78, 16], [86, 6], [96, 10], [106, 4], [114, 8], [124, 22], [146, 56], [176, 88], [200, 110]], 1);
      for (i = 0; i < 5; i++) { var px = 90 + i * 5, py = 8, k; for (k = 0; k < 60 + i * 9; k++) { g.rect(Math.round(px), py + k, i % 2 ? 2 : 3, 1, 2); px += (hs(i, k) - .5 + (i - 2) * .22) * 2.2; } } g.rect(88, 6, 24, 3, 3); return g.bake({ 1: RK, 2: '#FF5A1E', 3: '#FFF0A8' }, { noise: .1 }); });
    var ox = 0, oy = y - 180, cx = ox + 400, cy = oy + 20, k, er = Math.max(0, Math.sin(t / 900)); blit(x, cv, ox, oy);
    env.glow(x, cx, cy, 520 + er * 160, HOT[0], .7); env.glow(x, cx, cy - 20, 200, HOT[2], .5 + er * .4);
    for (k = 0; k < 10; k++) { var h = 30 + k * 26; x.globalAlpha = 1 - k / 12; B(x, k < 3 ? HOT[2] : k < 6 ? HOT[1] : HOT[0], cx - 28 + Math.sin(t / 130 + k) * 8 - k * 2, cy - h, 56 + k * 4, 28); } x.globalAlpha = 1;
    for (k = 0; k < 18; k++) { var p = ((t / (1700 + hs(k, 1) * 900) + hs(k, 2)) % 1), vx = (hs(k, 3) - .4) * 900, bx = cx + vx * p, by = cy - 250 - 420 * (hs(k, 4) + .5) * p + 900 * p * p, s = 8 + (k % 3) * 8; B(x, '#2A0E0C', bx, by, s, s); B(x, HOT[k % 3], bx, by, s, 4); B(x, HOT[1], bx - vx * .02, by - 12 + p * 30, 4, 8); env.glow(x, bx + s / 2, by + s / 2, 60, HOT[0], .6); }
    for (k = 0; k < 9; k++) { var sp = ((t / 5200 + k / 9) % 1), sz = 40 + Math.floor(sp * 6) * 16; x.globalAlpha = (1 - sp) * .5; B(x, k % 2 ? '#1A0A0C' : '#3A1612', cx - sz / 2 + Math.sin(sp * 5 + k) * 60, cy - 250 - sp * 300, sz, sz); } x.globalAlpha = 1; } },
  { n: 'magma titan: a face in the wall vomits lava', f: function (x, t, env, y) {
    var cv = cache('v7c', function () { var g = new Grid(130, 130), i; g.poly([[36, 16], [70, 4], [130, 0], [130, 130], [60, 130], [40, 112], [30, 92], [20, 84], [22, 70], [14, 52], [22, 34]], 1);
      g.poly([[40, 18], [26, -2], [54, 10]], 1); g.poly([[84, 4], [96, -14], [108, 2]], 1); g.poly([[30, 44], [56, 52], [54, 62], [36, 60]], 2); g.poly([[78, 54], [108, 46], [106, 60], [82, 64]], 2);
      g.poly([[28, 92], [44, 86], [96, 88], [104, 96], [98, 122], [52, 124], [38, 112]], 3); for (i = 0; i < 6; i++) { g.poly([[42 + i * 10, 87], [50 + i * 10, 87], [46 + i * 10, 97 + (i % 2) * 4]], 1); g.poly([[46 + i * 9, 124], [54 + i * 9, 124], [50 + i * 9, 114]], 1); }
      for (i = 0; i < 7; i++) { var px = 60 + hs(i, 1) * 60, py = 8 + hs(i, 2) * 30, k; for (k = 0; k < 26; k++) { if (g.get(Math.round(px), Math.round(py)) === 1) g.set(px, py, 4); px += (hs(i, k + 5) - .5) * 2.4; py += .9; } } return g.bake({ 1: RK, 2: '#FFF0A8', 3: '#FF7A2A', 4: '#FF5A1E' }, { noise: .1, light: -1 }); });
    var ox = 1280 - 520, oy = y - 300, pu = .5 + .5 * Math.sin(t / 420); blit(x, cv, ox, oy);
    fall(x, t, ox + 190, oy + 430, y + 380, 200); x.fillStyle = '#FFF0A8'; x.fillRect(ox + 200, oy + 390, 180, 48);
    env.glow(x, ox + 170, oy + 220, 200 + pu * 50, HOT[1], .9); env.glow(x, ox + 380, oy + 220, 200 + pu * 50, HOT[1], .9); env.glow(x, ox + 290, oy + 440, 460, HOT[0], .8); env.glow(x, ox + 290, y + 300, 500, HOT[0], .5);
    for (var k = 0; k < 14; k++) { var p = ((t / (1200 + k * 130) + hs(k, 3)) % 1); x.globalAlpha = 1 - p; B(x, HOT[k % 3], ox + 190 + hs(k, 4) * 200 - p * (60 + hs(k, 5) * 200), oy + 430 - Math.sin(p * 3) * 90 + p * 60, 8, 8); } x.globalAlpha = 1; } },
  { n: 'fire geysers burst from both sides', f: function (x, t, env, y) { [170, 1110].forEach(function (gx, i) { var ph = ((t / 2600 + i * .5) % 1), pw = ph < .5 ? Math.sin(ph * 2 * Math.PI) : 0, h = pw * 480, k; B(x, RK[1], gx - 60, y + 200, 120, 60); B(x, RK[2], gx - 60, y + 200, 120, 8); B(x, RK[1], gx - 36, y + 170, 72, 30);
      for (k = 0; k < h / 16; k++) { var w = 72 - k * 1.6 + Math.sin(t / 60 + k) * 12; B(x, HOT[0], gx - w / 2, y + 160 - k * 16, q4(w), 16); B(x, HOT[1], gx - w / 4, y + 160 - k * 16, q4(w / 2), 16); if (k < h / 24) B(x, HOT[2], gx - 8, y + 160 - k * 16, 16, 16); }
      env.glow(x, gx, y + 160 - h / 2, 300 + h, HOT[0], .3 + pw * .6); for (k = 0; k < 10; k++) { var p = ((t / 900 + hs(k, i)) % 1); x.globalAlpha = (1 - p) * pw; B(x, HOT[1], gx + (hs(k, 7) - .5) * 300 * p, y + 160 - h - 60 * p + 200 * p * p, 8, 8); } x.globalAlpha = 1; }); } }];
})();
