/* f3: the CALAMITY world for the weapon shots (replaces w2/b13's noon stage, the verdict "a MYTHICAL weapon on a noon deck loses the tier's world").
   Painted once into a 640x360 canvas on the deck's own grid: a navy night, a foam-white moon (the second light), and the frozen sea standing up as two
   walls left and right (b08's cathedral, seen from the deck), lit teal from below and foam-white on the moon side. Hard pixels, navy/teal/foam only. */
window.F3CAL = function (px, disc, hash, R) {
  var c = document.createElement('canvas'); c.width = 640; c.height = 360; var g = c.getContext('2d'), HZ = 155, y, x, i;
  var sky = ['#03050C', '#050814', '#070B1C', '#0B1026', '#0D1630', '#0F1D39', '#112642', '#13304A'];
  for (y = 0; y < HZ; y++) { var k = Math.min(sky.length - 1, Math.floor(Math.pow(y / HZ, 0.9) * sky.length)); px(g, 0, y, 640, 1, sky[k]); if (y % 7 === 3 && k + 1 < sky.length) for (x = 0; x < 640; x += 2) if (hash(x, y) < 0.35) px(g, x, y, 1, 1, sky[k + 1]); }
  for (i = 0; i < 260; i++) { var sx = hash(i, 71) * 640, sy = Math.pow(hash(i, 72), 1.3) * (HZ - 10); px(g, sx, sy, 1, 1, hash(i, 73) < 0.2 ? '#E8FFF9' : hash(i, 73) < 0.6 ? '#8FB8C8' : '#4C6E86'); }
  /* the moon: the second light (cool foam white), high between the walls */
  [[30, '#0F2138'], [24, '#142C46'], [19, '#1B3B56'], [15, '#2A5670']].forEach(function (s) { disc(g, 214, 122, s[0], s[1]); });
  disc(g, 214, 122, 11, '#E8FFF9'); disc(g, 217, 120, 9, '#E8FFF9'); disc(g, 210, 125, 3, '#C6E9E6'); disc(g, 218, 127, 2, '#C6E9E6'); disc(g, 207, 118, 2, '#D4F2EE');
  /* the frozen sea, flat ice to the horizon, the moon's path on it */
  var ice = ['#1C4A5E', '#173F52', '#133648', '#102D3E', '#0E2636'];
  for (y = HZ; y < 360; y++) { var kk = Math.min(ice.length - 1, Math.floor((y - HZ) / 9)); px(g, 0, y, 640, 1, ice[kk]); }
  for (i = 0; i < 120; i++) { var gx = hash(i, 81) * 640, gy = HZ + 1 + Math.pow(hash(i, 82), 1.5) * 50, gw = 2 + R(hash(i, 83) * 6); px(g, gx, gy, gw, 1, hash(i, 84) < 0.3 ? '#8FF5E8' : '#2E6E7E'); }
  for (y = HZ + 1; y < HZ + 45; y += 2) { var w = 4 + (y - HZ) * 0.5; px(g, 214 - w / 2 + R(Math.sin(y) * 3), y, w, 1, y % 4 ? '#BFEFE8' : '#5FC9C0'); }
  /* the two walls of standing, frozen sea (cathedral): base at the horizon, towering out of the top, curling in; streaks climb; moon side lit foam */
  function wall(side) {
    var dir = side < 0 ? 1 : -1, x0 = side < 0 ? 0 : 640;
    for (y = 0; y < HZ + 2; y++) {
      var u = y / HZ, depth = side < 0 ? 300 : 300;   // the wall's inner edge
      var inner = side < 0 ? 96 - 34 * Math.pow(1 - u, 2.2) + 10 * Math.sin(u * 9) + (u < 0.18 ? 40 * (0.18 - u) / 0.18 : 0) : 332 + 34 * Math.pow(1 - u, 2.2) - 10 * Math.sin(u * 9) - (u < 0.18 ? 40 * (0.18 - u) / 0.18 : 0);
      inner = R(inner);
      var a = side < 0 ? 0 : inner, b = side < 0 ? inner : 640;
      for (x = a; x < b; x++) { var d = side < 0 ? inner - x : x - inner, band = (x * 3 + y * 7 + R(Math.sin(x * 0.13 + y * 0.05) * 9)) % 23;
        var col = d < 2 ? '#E8FFF9' : d < 4 ? '#8FF5E8' : d < 9 ? '#19D3C5' : band < 3 ? '#0E4A55' : band < 9 ? '#12857F' : d < 30 ? '#11616A' : '#0C3A48';
        if (d > 4 && u > 0.82) col = band < 6 ? '#0B2E3C' : '#0E3A48';
        px(g, x, y, 1, 1, col); }
      if (y % 11 === 0) for (var s = 0; s < 3; s++) { var fx = inner - dir * (6 + s * 9 + R(hash(y, s) * 6)); px(g, fx, y, 1, 3, '#8FF5E8'); }
    }
    /* the curl at the top: a foam lip hanging inward with icicles */
    for (i = 0; i < 26; i++) { var cx2 = side < 0 ? 96 + 40 * (i / 26) : 332 - 40 * (i / 26), cy2 = 4 + Math.pow(i / 26, 1.6) * 30; px(g, cx2, cy2, 3, 2, '#E8FFF9'); px(g, cx2, cy2 + 2, 2, 1, '#19D3C5'); if (i % 3 === 0) px(g, cx2 + 1, cy2 + 3, 1, 2 + (i % 4), '#8FF5E8'); }
  }
  wall(-1); wall(1);
  return c;
};
/* moonlight on the deck layers: toward navy/teal, keeps the planks; plus a foam rim where the moon catches the tops (baked) */
window.F3RELIT = function (f) {
  var d = f.getImageData(0, 0, 640, 360), a = d.data;
  for (var p = 0; p < a.length; p += 4) { if (a[p + 3] < 8) continue; var L = 0.3 * a[p] + 0.55 * a[p + 1] + 0.15 * a[p + 2]; a[p] = Math.min(255, a[p] * 0.42 + L * 0.08 + 6); a[p + 1] = Math.min(255, a[p + 1] * 0.55 + L * 0.18 + 10); a[p + 2] = Math.min(255, a[p + 2] * 0.62 + L * 0.3 + 22); }
  for (var y = 1; y < 360; y++) for (var x = 0; x < 640; x++) { var o = (y * 640 + x) * 4, u = ((y - 1) * 640 + x) * 4; if (a[o + 3] > 8 && a[u + 3] < 8 && (x + y) % 3) { a[o] = 120; a[o + 1] = 190; a[o + 2] = 196; } }
  f.putImageData(d, 0, 0);
};
/* falling snow over a shot (deterministic in t), the world's life now that the sky no longer drifts */
window.F3SNOW = function (g, t, W, H, n) {
  for (var i = 0; i < n; i++) { var h1 = Math.sin(i * 12.9898) * 43758.5453, h2 = Math.sin(i * 78.233) * 12345.678; h1 -= Math.floor(h1); h2 -= Math.floor(h2);
    var sp = 0.006 + h2 * 0.01, y = ((h1 * H * 3 + t * sp) % (H + 8)) - 4, x = (h2 * (W + 40) + Math.sin(t / 700 + i) * 4 - t * 0.002) % (W + 40); if (x < 0) x += W + 40; x -= 20;
    g.fillStyle = h2 < 0.25 ? '#E8FFF9' : '#8FB8C8'; g.fillRect(Math.round(x), Math.round(y), h1 < 0.15 ? 2 : 1, 1); }
};
