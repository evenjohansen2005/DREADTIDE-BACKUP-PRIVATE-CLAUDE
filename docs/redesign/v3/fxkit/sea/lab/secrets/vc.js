/* variants for zones 7 to 9 */
(function () {
  'use strict';
  var cl = SK.cl, L = SK.L, pulse = SK.pulse, phase = SK.phase, hs = SK.hs;
  function bubbles(p, t, n, ax, ay, rise, spread, per, col) { for (var i = 0; i < n; i++) { var b = ((t / per + i / n) % 1 + 1) % 1; p.a(1 - b); p(col || '#DFFBFF', ax + Math.sin(b * 7 + i * 2) * spread, ay - b * rise, 1, 1); } p.a(1); }
  var RK0 = '#12070A', RK1 = '#2C100C', RK2 = '#6A2A16', H0 = '#FF5A1E', H1 = '#FFB02A', H2 = '#FFF0A8', BN0 = '#5A7A74', BN1 = '#B8D8CC', BN2 = '#F4FFF8';
  /* a chimney of black rock that comes up out of the dark; its top is at art y = top, w wide */
  function chimney(p, t, top, w, hgt) { var i; for (i = 0; i < hgt; i++) { var ww = w + Math.round(i * .25 + hs(i, 3) * 2), k = i / hgt; if (k > .55 && hs(i, 7) < (k - .55) * 2.2) continue; p.a(k > .5 ? 1 - (k - .5) * 1.6 : 1); p(RK1, -ww / 2, top + i, ww, 1); p(RK2, -ww / 2, top + i, 1, 1); p(RK0, ww / 2 - 2, top + i, 2, 1); if (hs(i, 9) < .3) p('#8A2410', -ww / 2 + 2 + hs(i, 4) * (ww - 5), top + i, 1, 2); } p.a(1); }

  // ================= ZONE 7 =================
  SV[7] = [];
  // A: on top of a vent chimney: a pool of lava, and a skeleton having a bath in it, with a towel on its head and a drink
  SV[7].push({ n: 'THE HOT BATH', x: 884, y: 5330, tell: 800, quiet: 2800, f: function (p, t, ph, e) {
    var i, tl = ph < 0 ? pulse(t, 5200, 1700) : (ph < 1200 ? Math.sin(cl(ph / 900) * Math.PI) : pulse(t, 4200, 1500)), up = Math.round(tl * 5), cool = ph >= 600, lk = e.dx > .2 ? 1 : 0, bobd = Math.round(Math.sin(t / 500) * .6);
    p.glow(0, 3, 300 + Math.sin(t / 350) * 16 + (ph >= 0 && ph < 1200 ? (1 - ph / 1200) * 240 : 0), H0, .75);
    chimney(p, t, 6, 30, 70);
    p(RK2, -17, 2, 35, 1); p(RK1, -18, 3, 37, 4); p(RK0, -18, 6, 37, 1); p(RK1, -17, 1, 3, 2); p(RK1, 14, 1, 4, 2); p(RK2, -17, 1, 3, 1);      /* the rim */
    for (i = 0; i < 14; i++) p(Math.floor(t / 160 + i * 1.7) % 5 === 0 ? H2 : (i + Math.floor(t / 400)) % 3 ? H1 : H0, -14 + i * 2, 2 + ((i + Math.floor(t / 300)) % 4 === 0 ? 1 : 0), 2, 2);
    /* the skeleton: ribs, arms on the rim, the skull */
    p(BN1, -1, -2, 1, 4); p(BN1, -3, -1, 5, 1); p(BN1, -3, 1, 5, 1); p(BN0, -3, 0, 1, 1); p(BN0, 1, 0, 1, 1);
    p(BN1, -9, 0, 6, 1); p(BN1, -11, 0, 2, 2); p(BN2, -9, 0, 3, 1);      /* the arm that rests */
    var gx = 9 - Math.round(tl * 5), gy = -1 - up; p(BN1, 2, 0, 3, 1); p.line(BN1, 4, 0, gx - 1, gy + 2); p(BN1, gx - 1, gy + 1, 2, 2);      /* the arm with the drink */
    p('#DFFBFF', gx, gy - 3, 3, 1); p('#DFFBFF', gx, gy - 2, 3, 2); p('#7CF29A', gx, gy - 2, 3, 1); p('#DFFBFF', gx + 1, gy, 1, 2); p('#DFFBFF', gx, gy + 2, 3, 1); p('#FF3C6E', gx + 2, gy - 6, 3, 1); p('#FF3C6E', gx + 1, gy - 5, 5, 1); p('#8A5A2A', gx + 3, gy - 4, 1, 2);      /* a glass with a paper parasol */
    var sx = -3 + lk, sy0 = -10; p(BN1, sx, sy0, 7, 6); p(BN2, sx, sy0, 7, 1); p(BN2, sx, sy0, 1, 5); p(BN0, sx + 6, sy0 + 1, 1, 5); p(BN1, sx + 1, sy0 + 6, 5, 2); p(RK0, sx + 2, sy0 + 6, 1, 1); p(RK0, sx + 4, sy0 + 6, 1, 1);
    if (cool) { p('#05030A', sx, sy0 + 2, 7, 2); p('#05030A', sx + 1, sy0 + 4, 2, 1); p('#05030A', sx + 4, sy0 + 4, 2, 1); p('#5A6C9A', sx + 1, sy0 + 2, 1, 1); p('#5A6C9A', sx + 4, sy0 + 2, 1, 1); } else { p(RK0, sx + 1, sy0 + 2, 2, 2); p(RK0, sx + 4, sy0 + 2, 2, 2); p(H1, sx + 1 + lk, sy0 + 3, 1, 1); p(H1, sx + 4 + lk, sy0 + 3, 1, 1); p(RK0, sx + 3, sy0 + 4, 1, 1); }
    p('#F4FAFF', sx - 1, sy0 - 3, 9, 3); p('#7AA8FF', sx - 1, sy0 - 2, 9, 1); p('#F4FAFF', sx + 1, sy0 - 4, 5, 1); p('#C8D8E8', sx + 7, sy0 - 1, 2, 3);      /* the towel */
    if (ph >= 600) { var dx = -11 + Math.round(Math.sin(t / 1600) * 2); p('#FFD83A', dx, -1 + bobd, 5, 3); p('#FFD83A', dx - 1, -3 + bobd, 3, 3); p('#FF8A1E', dx - 3, -2 + bobd, 2, 1); p('#12060A', dx, -2 + bobd, 1, 1); p('#FFEE8A', dx + 1, -1 + bobd, 3, 1); }      /* found: a rubber duck in the lava */
    for (i = 0; i < 5; i++) { var s = ((t / 2600 + i / 5) % 1); p.a((1 - s) * .5); p('#F4EAD0', -10 + i * 5 + Math.sin(s * 5 + i) * 2, -6 - s * 18, 1 + (s > .5 ? 1 : 0), 1 + (s > .5 ? 1 : 0)); } p.a(1);
    if (ph >= 0 && ph < 1200) { var k = ph / 1200; for (i = 0; i < 8; i++) { p.a(1 - k); p(i % 2 ? H2 : '#FFFFFF', gx + 1 + Math.cos(i * .8) * k * 12, gy - 3 + Math.sin(i * .8) * k * 12, 1, 1); } p.a(1); }
  } });
  // B: somebody toasts a marshmallow over a small vent. Only the stick shows, from behind a rock.
  SV[7].push({ n: 'THE MARSHMALLOW', x: 884, y: 5330, tell: 700, quiet: 2800, f: function (p, t, ph, e) {
    var i, tl = ph < 0 ? phase(t, 5600, 1800) : -1, burn = tl >= 0 && tl < .55, shake = tl >= .55 ? Math.round(Math.sin(t / 45) * 1.5) : 0, out = ph < 0 ? 0 : cl(ph / 600), fl = Math.floor(t / 110) % 3;
    p.glow(-6, 0, 200 + Math.sin(t / 240) * 12, H0, .7); chimney(p, t, 6, 34, 70);
    p(RK2, -18, 4, 37, 1); p(RK1, -19, 5, 39, 3); p(H0, -9, 3, 7, 2); p(H1, -8, 3 - (fl ? 1 : 0), 5, 2); p(H2, -7, 2 - fl, 2, 2); p(H1, -5, 1 - (fl === 1 ? 2 : 0), 1, 2);      /* the small vent */
    /* the rock it hides behind */ var rx = 6; p(RK1, rx, -8, 12, 12); p(RK2, rx, -8, 12, 1); p(RK2, rx, -8, 1, 12); p(RK1, rx + 2, -11, 8, 3); p(RK2, rx + 2, -11, 8, 1); p(RK0, rx + 10, -7, 2, 11);
    var ix = rx + 3 - Math.round(out * 9), iy = -9 - Math.round(out * 2);
    if (out > 0) { p(RK0, ix, iy, 8, 11); p(RK1, ix, iy, 7, 10); p(RK2, ix, iy, 7, 1); p(RK0, ix + 1, iy - 2, 2, 2); p(RK0, ix + 4, iy - 2, 2, 2); p(H1, ix + 1, iy + 2, 2, 2); p(H1, ix + 4, iy + 2, 2, 2); p(H2, ix + 1, iy + 2, 1, 1); p(H2, ix + 4, iy + 2, 1, 1); p(H0, ix + 2, iy + 6, 3, 1); p('#8A2410', ix + 1, iy + 8, 1, 2); p('#8A2410', ix + 5, iy + 7, 1, 3); p(RK0, ix + 1, iy + 11, 2, 2); p(RK0, ix + 4, iy + 11, 2, 2); }
    else if (tl >= 0 || pulse(t, 2800, 500) > .2) { p(H1, rx + 1, -6, 1, 1); p(H1, rx + 3, -6, 1, 1); }      /* two eyes peep over the rock... no: round it */
    var hx = out > 0 ? ix : rx, hy = out > 0 ? iy + 5 : -3, mx = -6 + shake, my = -3 - (tl >= .55 ? 2 : 0); p.line('#8A5A2A', hx, hy, mx + 2, my + 1);
    p('#FFFFFF', mx - 1, my - 1, 4, 3); p('#F4EAD0', mx - 1, my + 1, 4, 1); if (ph >= 0) { p('#FFFFFF', mx - 1, my - 5, 4, 3); p('#C8A878', mx - 1, my - 3, 4, 1); }
    if (burn) { p(H0, mx - 1, my - 3, 4, 2); p(H1, mx, my - 4 - (fl ? 1 : 0), 2, 2); p(H2, mx, my - 2, 1, 1); p.glow(mx, my - 2, 90, H1, .8); p('#6A4A2A', mx - 1, my, 4, 2); }
    if (tl >= .55) bubbles(p, t, 4, mx, my - 3, 12, 3, 600, '#8A7A6A');
    if (ph >= 0 && ph < 1200) { p.a(1 - ph / 1200); p.txt(H2, '!', ix + 3, iy - 9); p.a(1); }
  } });
  // C: a kettle stands on a vent and boils. It whistles.
  SV[7].push({ n: 'THE KETTLE', x: 884, y: 5330, tell: 500, quiet: 2800, f: function (p, t, ph, e) {
    var i, tl = ph < 0 ? pulse(t, 5000, 1600) : 0, rt = tl > .1 ? Math.round(Math.sin(t / 40)) : 0, K0 = '#3A4654', K1 = '#7A8EA6', K2 = '#C8D8E8', tip = ph >= 0 && ph < 1200 ? Math.sin(cl(ph / 1000) * Math.PI) : 0, X = -2 + Math.round(tip * 4), Y = -Math.round(tip * 5);
    p.glow(0, 4, 220, H0, .7); chimney(p, t, 6, 30, 70); p(RK2, -16, 4, 33, 1); p(RK1, -17, 5, 35, 3); for (i = 0; i < 6; i++) p((i + Math.floor(t / 120)) % 3 ? H1 : H2, -7 + i * 2, 3 - ((i + Math.floor(t / 150)) % 2), 2, 2);
    p.ell(K0, X, Y - 4, 8, 6); p.ell(K1, X - 1, Y - 5, 7, 5); p(K2, X - 5, Y - 8, 3, 2); p(K0, X - 6, Y + 2, 13, 1); p(K0, X - 3, Y - 11 - rt, 7, 2); p(K2, X - 3, Y - 11 - rt, 6, 1); p('#B01E3C', X - 1, Y - 13 - rt, 3, 2);
    p(K1, X - 11, Y - 7, 2, 1); p(K1, X - 10, Y - 6, 2, 3); p(K0, X - 12, Y - 8, 2, 1); p('#12060A', X + 2, Y - 14, 7, 1); p('#12060A', X + 8, Y - 13, 1, 6); p('#12060A', X + 2, Y - 13, 1, 2);
    if (tl > .1) { for (i = 0; i < 9; i++) { p.a(1 - i / 9); p('#FFFFFF', X - 13 - i * 2, Y - 9 - i * 1.5 + Math.sin(t / 80 + i), 1 + (i > 4 ? 1 : 0), 1); } p.a(1); p('#FFFFFF', X + 3, Y - 18, 1, 3); p('#FFFFFF', X + 6, Y - 19, 1, 3); }
    if (ph >= 0) { p('#F4EAD0', -15, 0, 6, 4); p('#C8B890', -15, 3, 6, 1); p('#F4EAD0', -17, 1, 2, 2); p('#B86A2A', -14, 0, 4, 1); if (tip) p.line('#B86A2A', X - 11, Y - 6, -13, -1); bubbles(p, t, 3, -12, -2, 10, 2, 1500, '#F4EAD0'); }
  } });

  // ================= ZONE 8 =================
  SV[8] = [];
  // A: a skeleton in a straw hat sits on the tip of a rib and fishes. His line goes UP.
  SV[8].push({ n: 'THE FISHERMAN WHO FISHES UP', x: 484, y: 5852, tell: 400, quiet: 2800, f: function (p, t, ph, e) {
    var i, tl = ph < 0 ? phase(t, 5200, 1100) : -1, jerk = tl >= 0 ? (tl % .5 < .2 ? 2 : 0) : 0, lk = e.dx > 0 ? 1 : 0, k = ph < 0 ? 0 : cl(ph / 1000), pull = ph >= 0 && ph < 1000 ? Math.sin(k * Math.PI) : 0, sw = Math.sin(t / 700), tx = -9 + Math.round(pull * 2), ty = -22 + Math.round(pull * 5), fy = ph < 0 ? -46 - jerk + Math.round(Math.sin(t / 900) * 1) : 0, by = ph < 0 ? 0 : Math.round(L(-90, -14, k * k)) + (k >= 1 ? Math.round(Math.sin(t / 600) * 1) : 0);
    p.glow(0, -4, 170, '#8CFFE0', .22);
    /* the line: up and away */ for (i = (ph < 0 ? fy + 3 : by + 4); i < ty; i++) p('#DFFBFF', tx, i, 1, 1); if (ph < 0) { for (i = 0; i < 26; i++) { p.a(1 - i / 26); if (i % 3 !== 2) p('#DFFBFF', tx, fy - 2 - i * 2, 1, 2); } } else if (k < 1) { for (i = 0; i < 20; i++) { p.a(1 - i / 20); p('#DFFBFF', tx, by - 2 - i * 2, 1, 2); } } p.a(1);
    if (ph < 0) { p('#FF3C6E', tx - 1, fy - 2, 3, 2); p('#FFFFFF', tx - 1, fy, 3, 2); p('#12060A', tx, fy - 3, 1, 1); if (jerk) { p('#DFFBFF', tx - 4, fy - 1, 2, 1); p('#DFFBFF', tx + 3, fy - 1, 2, 1); } }
    else { /* what he caught: a small rowing boat, and it still rows */ var ox = Math.round(Math.sin(t / 260) * 2); p('#6A3A1A', tx - 5, by + 4, 11, 1); p('#A8622A', tx - 6, by + 2, 13, 2); p('#C88A48', tx - 6, by + 2, 13, 1); p('#6A3A1A', tx - 4, by + 5, 9, 1); p('#F4EAD0', tx - 8 - ox, by + 3 + Math.abs(ox), 3, 1); p('#F4EAD0', tx + 6 + ox, by + 3 + Math.abs(ox), 3, 1); p('#DFFBFF', tx, by, 1, 2); }
    p.line('#C89A5A', 3, 1, tx, ty); p.line('#C89A5A', 3, 2, tx + 3, ty + 6);      /* the rod */
    /* legs dangle */ var lg = Math.round(sw * 1); p(BN1, 0, 8, 6, 1); p(BN1, 5 + (lg > 0 ? 1 : 0), 9, 1, 6); p(BN1, 5 + (lg > 0 ? 1 : 0), 15, 2, 1); p(BN1, 1, 9, 4, 1); p(BN1, 3 - (lg > 0 ? 1 : 0), 10, 1, 5); p(BN1, 3 - (lg > 0 ? 1 : 0), 15, 2, 1);
    p(BN1, -1, 6, 3, 2); p(BN1, 0, -2, 1, 8); p(BN1, -2, 0, 5, 1); p(BN1, -2, 2, 5, 1); p(BN1, -2, 4, 4, 1); p(BN0, -2, 1, 1, 1); p(BN0, 2, 1, 1, 1);      /* hip, spine, ribs */
    p(BN1, 1, 0, 3, 1); p(BN1, 3, 0, 1, 3); p(BN2, 3, 1, 2, 2);      /* arms to the rod */
    var sx = -3 + lk; p(BN1, sx, -9, 7, 6); p(BN2, sx, -9, 7, 1); p(BN0, sx + 6, -8, 1, 5); p(BN1, sx + 1, -3, 5, 1); p('#04141A', sx + 1 + lk, -7, 2, 2); p('#04141A', sx + 4 + lk, -7, 2, 2); p('#8CFFE0', sx + 2, -6, 1, 1); p('#8CFFE0', sx + 5, -6, 1, 1); p('#04141A', sx + 2, -3, 1, 1); p('#04141A', sx + 4, -3, 1, 1);
    var ht = ph >= 1000 ? Math.round(pulse(t, 4000, 900) * 3) : 0; p('#E0B84A', sx - 3, -10 - ht, 13, 1); p('#C89A2A', sx - 1, -13 - ht, 9, 3); p('#FFE08A', sx - 1, -13 - ht, 9, 1); p('#B01E3C', sx - 1, -11 - ht, 9, 1);      /* the straw hat */
    if (ph >= 0 && ph < 1100) { p.a(1 - ph / 1100); p.txt('#FFFFFF', '!', sx + 9, -16); p.a(1); bubbles(p, ph * 3, 6, tx, by, 16, 5, 1500); }
  } });
  // B: a coffin floats upright. Something knocks from inside.
  SV[8].push({ n: 'THE COFFIN THAT KNOCKS', x: 440, y: 5850, tell: 250, quiet: 2800, f: function (p, t, ph, e) {
    var i, bob = Math.round(Math.sin(t / 1800) * 2), Y = bob, tl = ph < 0 ? phase(t, 4800, 900) : -1, kn = tl >= 0 && (tl % .5) < .25 ? 1 : 0, op = ph < 0 ? 0 : cl(ph / 500), W0 = '#1E2A2E', W1 = '#3E5A5A', W2 = '#6E9A8E', w = [8, 10, 12, 14, 14, 13, 13, 12, 12, 11, 11, 10, 10, 9, 9, 8];
    p.glow(0, Y, 160, '#8CFFE0', op ? .5 : .15 + kn * .3);
    for (i = 0; i < 16; i++) { p(op ? '#04141A' : W1, -w[i] / 2, Y - 15 + i * 2, w[i], 2); p(W0, -w[i] / 2 - 1, Y - 15 + i * 2, 1, 2); p(W0, w[i] / 2, Y - 15 + i * 2, 1, 2); } p(W0, -4, Y - 16, 8, 1); p(W0, -4, Y + 17, 8, 1);
    if (!op) { for (i = 0; i < 16; i++) p(W2, -w[i] / 2 + kn, Y - 15 + i * 2, 1, 2); p(W2, -1 + kn, Y - 10, 2, 9); p(W2, -4 + kn, Y - 7, 8, 2); if (kn) { p('#FFFFFF', 8, Y - 8, 2, 1); p('#FFFFFF', 9, Y - 4, 3, 1); p('#FFFFFF', 8, Y, 2, 1); p('#FFFFFF', -10, Y - 6, 2, 1); p('#FFFFFF', -12, Y - 2, 3, 1); } }
    else { var wv = Math.round(Math.sin(t / 220) * 1.4); p(BN1, -3, Y - 11, 7, 6); p(BN2, -3, Y - 11, 7, 1); p('#04141A', -2, Y - 9, 2, 2); p('#04141A', 1, Y - 9, 2, 2); p('#8CFFE0', -1 + (e.dx > 0 ? 0 : -1), Y - 8, 1, 1); p('#8CFFE0', 2 + (e.dx > 0 ? 0 : -1), Y - 8, 1, 1); p(BN1, -2, Y - 5, 5, 1); p(BN1, 0, Y - 4, 1, 9); p(BN1, -3, Y - 2, 7, 1); p(BN1, -3, Y, 7, 1); p(BN1, -3, Y + 2, 7, 1);
      p('#FF5A78', -2, Y - 14, 5, 3); p('#FFD24A', -1, Y - 17, 3, 3); p('#FF5A78', 0, Y - 19, 1, 2);      /* a party hat */
      p.line(BN1, 4, Y - 2, 9, Y - 6 - wv); p(BN2, 9, Y - 8 - wv, 2, 2);      /* it waves */
      for (i = 0; i < 16; i++) { p(W1, w[i] / 2 + 2 + (i < 8 ? i * .3 : 2.4), Y - 15 + i * 2, 3, 2); p(W2, w[i] / 2 + 2 + (i < 8 ? i * .3 : 2.4), Y - 15 + i * 2, 1, 2); }      /* the lid, open */
      for (i = 0; i < 18; i++) { var a = hs(i, 1) * 6.283, d = (ph < 1200 ? ph / 1200 : 1) * (10 + hs(i, 2) * 18), fall = ph < 1200 ? 0 : ((t / 9000 + hs(i, 3)) % 1) * 20 - 6; p(['#FF5A78', '#FFD24A', '#8CFFE0', '#FFFFFF'][i % 4], Math.cos(a) * d, Y - 12 + Math.sin(a) * d * .7 + fall, 1, 1); } }
  } });
  // C: a ghost sits in a rocking chair and knits a scarf that never ends
  SV[8].push({ n: 'THE GHOST THAT KNITS', x: 440, y: 5850, tell: 500, quiet: 2800, f: function (p, t, ph, e) {
    var i, rk = Math.round(Math.sin(t / 700) * 1.4), tl = ph < 0 ? pulse(t, 4800, 1000) : 0, G1 = '#B8F0E0', G2 = '#F4FFF8', W0 = '#3E2A1E', cols = ['#FF5A78', '#FFD24A'], st = Math.floor(t / 600);
    p.glow(0, -2, 200, '#8CFFE0', .3 + (ph >= 0 ? .2 : 0));
    p(W0, 5 + rk, -12, 1, 20); p(W0, -6 + rk, 3, 12, 1); p(W0, -6, 3, 1, 6); p(W0, 5, 3, 1, 6); for (i = 0; i < 14; i++) p(W0, -8 + i, 9 + Math.round(Math.abs(i - 6.5) * -.3) + 2 - (i < 2 || i > 11 ? 1 : 0), 1, 1); p(W0, 2 + rk, -12, 4, 1); p(W0, 2 + rk, -8, 4, 1); p(W0, 2 + rk, -4, 4, 1);
    p.a(.88); p(G1, -4 + rk, -8, 8, 12); p(G2, -3 + rk, -10, 6, 2); p(G2, -4 + rk, -8, 1, 11); for (i = 0; i < 4; i++) p(G1, -4 + rk + i * 2, 4, 1, 1 + ((i + Math.floor(t / 300)) % 2)); p.a(1);
    p('#04141A', -3 + rk, -6, 2, 2); p('#04141A', 0 + rk, -6, 2, 2); if (tl > .3) p('#8CFFE0', -3 + rk + (e.dx > 0 ? 1 : 0), -6, 1, 1);
    var nk = Math.floor(t / 180) % 2; p('#C8D8E8', -8 + rk, -2 + nk, 5, 1); p('#C8D8E8', -8 + rk, -1 - nk, 5, 1); if (tl > .5) p('#FFFFFF', -9 + rk, -3, 1, 1);
    for (i = 0; i < 22; i++) { var sx = -9 + rk - (i < 4 ? 0 : (i - 4)), sy = 0 + Math.min(i, 4) * 2 + (i >= 4 ? Math.round(Math.sin(t / 500 + i * .5) * 1.2) + 8 - 8 : 0); p(cols[(i + st) % 2], sx - 2, sy + (i >= 4 ? 8 : 0) * 0 + (i >= 4 ? 8 : 0), 3, 2); }
    if (ph >= 0) { p(cols[0], -4 + rk, -4, 8, 1); p(cols[1], -4 + rk, -3, 8, 1); p(cols[0], 3 + rk, -2, 2, 4); }
  } });

  // ================= ZONE 9 =================
  SV[9] = [];
  // A: at the very bottom of the sea, among the stars, floats a cow. She chews.
  SV[9].push({ n: 'THE COW AT THE END OF THE SEA', x: 330, y: 6540, tell: 600, quiet: 2800, f: function (p, t, ph, e) {
    var i, k = ph < 0 ? -1 : ph / 1200, jump = k >= 0 && k < 1 ? Math.sin(k * Math.PI) * 14 : 0, bob = Math.round(Math.sin(t / 1700) * 2 - jump), Y = bob, tl = ph < 0 ? phase(t, 5600, 1500) : -1, ch = Math.floor(t / 320) % 2, tw = Math.round(Math.sin(t / (tl >= 0 ? 130 : 600)) * 2), lg = Math.round(Math.sin(t / 900)), W = '#F4F4F8', Wd = '#B8B8D0', Kk = '#1A1626', Pk = '#FF9AB0', hel = ph >= 300;
    p.glow(0, Y, 260 + (k >= 0 && k < 1 ? (1 - k) * 260 : 0), '#C9B8FF', hel ? .5 : .3);
    if (hel) { for (i = 0; i < 16; i++) { var a = t / 1500 + i / 16 * 6.283, f = Math.sin(a) > 0; if (i % 4 === 0) continue; p.a(f ? .9 : .35); p(i % 3 ? '#C9B8FF' : '#FFFFFF', Math.cos(a) * 22, Y + 1 + Math.sin(a) * 6, 1, 1); } p.a(1); }
    /* tail */ p(W, 9, Y - 4, 2, 1); p(W, 11, Y - 4 + (tw > 0 ? 1 : 0), 1, 3); p(W, 12 + (tw > 0 ? 1 : 0), Y - 1 + (tw > 0 ? 1 : 0), 1, 3); p(Kk, 12 + tw, Y + 2, 2, 2);
    /* legs */ p(Wd, -6, Y + 4, 2, 5 + (lg > 0 ? 1 : 0)); p(Kk, -6, Y + 8 + (lg > 0 ? 1 : 0), 2, 2); p(W, -3, Y + 4, 2, 5 - (lg > 0 ? 1 : 0)); p(Kk, -3, Y + 8 - (lg > 0 ? 1 : 0), 2, 2); p(Wd, 4, Y + 4, 2, 5 - (lg > 0 ? 1 : 0)); p(Kk, 4, Y + 8 - (lg > 0 ? 1 : 0), 2, 2); p(W, 7, Y + 4, 2, 5 + (lg > 0 ? 1 : 0)); p(Kk, 7, Y + 8 + (lg > 0 ? 1 : 0), 2, 2);
    /* body */ p(W, -8, Y - 5, 18, 9); p(W, -7, Y - 6, 16, 1); p(Wd, -7, Y + 4, 16, 1); p(Wd, 9, Y - 4, 1, 8); p(Kk, -3, Y - 6, 5, 4); p(Kk, -2, Y - 2, 3, 1); p(Kk, 4, Y - 1, 4, 4); p(Kk, 5, Y - 2, 2, 1); p(Kk, -8, Y, 2, 3); p(Pk, 0, Y + 4, 4, 2); p(Pk, 1, Y + 6, 1, 1); p(Pk, 3, Y + 6, 1, 1);
    /* head */ var hx = -15, hy = Y - 8; p(W, hx, hy, 7, 7); p(Kk, hx + 4, hy, 3, 3); p(Pk, hx - 1, hy + 4 + (ch ? 0 : 0), 6, 3); p('#C8607A', hx, hy + 5, 1, 1); p('#C8607A', hx + 3, hy + 5, 1, 1); if (ch) p(Pk, hx, hy + 7, 4, 1); p('#F4EAD0', hx, hy - 2, 1, 2); p('#F4EAD0', hx + 5, hy - 2, 1, 2); p(Kk, hx + 6, hy - 1, 2, 2); p(Wd, hx - 2, hy, 2, 2);
    p('#FFFFFF', hx + 1, hy + 1, 2, 2); p(Kk, hx + 1 + (e.dx > 0 ? 1 : 0), hy + 1 + (e.dy > 0 ? 1 : 0), 1, 1);
    p('#B01E3C', hx + 5, hy + 6, 3, 1); p('#FFD24A', hx + 5, hy + 7, 2, 2); if (tl >= 0 && tl < .3) p('#FFFFFF', hx + 5, hy + 7, 1, 1);      /* the bell */
    if (hel) { p.a(.2); p('#DFFBFF', hx - 3, hy - 4, 12, 13); p.a(1); p('#DFFBFF', hx - 2, hy - 5, 10, 1); p('#DFFBFF', hx - 3, hy - 4, 1, 12); p('#DFFBFF', hx + 8, hy - 4, 1, 12); p('#DFFBFF', hx - 2, hy + 8, 10, 1); p('#FFFFFF', hx - 1, hy - 3, 1, 4); p('#8A93A6', hx - 3, hy + 9, 12, 1); }      /* found: a glass helmet */
    if (tl >= .15 && tl < .9) { p.a(tl > .7 ? (0.9 - tl) * 5 : 1); p.txt('#FFFFFF', 'MOO', hx - 10, hy - 13 - Math.round(tl * 4)); p.a(1); }
    if (k >= 0 && k < 1) { for (i = 0; i < 10; i++) { p.a(1 - k); p(i % 2 ? '#FFD24A' : '#FFFFFF', Math.cos(i * .63) * k * 28, Y + Math.sin(i * .63) * k * 18, 1, 1); } p.a(1); }
    else if (k >= 1) { var ma = t / 1100; p('#FFFFFF', Math.cos(ma) * 24 - 1, Y - 12 + Math.sin(ma) * 4, 3, 4); p('#DFFBFF', Math.cos(ma) * 24, Y - 14 + Math.sin(ma) * 4, 1, 2); p('#7AA8FF', Math.cos(ma) * 24 - 1, Y - 10 + Math.sin(ma) * 4, 3, 1); }      /* a milk bottle goes round her */
  } });
  // B: a door stands in the void, with a dead EXIT sign. Warm light comes out under it.
  SV[9].push({ n: 'THE WAY OUT', x: 330, y: 6540, tell: 300, quiet: 2800, f: function (p, t, ph, e) {
    var i, op = ph < 0 ? 0 : cl(ph / 700), tl = ph < 0 ? phase(t, 4600, 800) : -1, fl = tl >= 0 && Math.floor(tl * 9) % 3 !== 1, sign = ph >= 400 || fl, F0 = '#2A2440', F1 = '#4A4270', F2 = '#8A80C0', warm = .5 + .5 * Math.sin(t / 700);
    p.glow(0, 13, 110 + warm * 40, '#FFB86A', op ? 0 : .55); if (op) p.glow(0, 0, 380 + warm * 20 + (ph < 1400 ? (1 - ph / 1400) * 300 : 0), '#FFB86A', .85);
    p(F0, -10, -15, 21, 30); p(F1, -10, -15, 20, 29); p(F2, -10, -15, 21, 1); p(F2, -10, -15, 1, 30);      /* the frame */
    if (op) { /* the first screen of the game is behind it: the sunset, the sea, the pier */ var cols = ['#FF8A5A', '#FF9A5A', '#FFB05A', '#FFC46A', '#FFD88A', '#FFE8A8']; for (i = 0; i < 12; i++) p(cols[Math.floor(i / 2)], -8, -13 + i, 17, 1);
      p('#FFFFFF', 2, -6, 4, 4); p('#FFF6A8', 1, -5, 6, 2); p('#C86A5A', -8, -3, 7, 2); p('#C86A5A', -6, -5, 3, 2); p('#EFFFFF', -8, -1, 17, 1); p('#6EE8DE', -8, 0, 17, 5); p('#34C4D0', -8, 5, 17, 5); p('#1B9EC2', -8, 10, 17, 4);
      for (i = 0; i < 5; i++) p('#DFFBFF', -6 + ((i * 5 + Math.floor(t / 500)) % 14), 2 + i * 2, 2, 1); p('#5E3A16', -8, -5, 2, 19); p('#5E3A16', -8, -6, 6, 1); p('#12060A', -4, -8, 1, 2); var gx = ((t / 260) % 22) - 10; if (gx > -8 && gx < 7) { p('#FFFFFF', gx, -10 + Math.round(Math.sin(t / 200)), 1, 1); p('#FFFFFF', gx + 1, -11, 1, 1); p('#FFFFFF', gx + 2, -10 + Math.round(Math.sin(t / 200)), 1, 1); }
      var dw = Math.round(L(17, 3, op)); p('#3A2A4A', -8 - (op >= 1 ? 3 : 0), -13, dw, 27); p('#5A4470', -8 - (op >= 1 ? 3 : 0), -13, 1, 27); }
    else { p('#3A2A4A', -8, -13, 17, 27); p('#5A4470', -8, -13, 17, 1); p('#5A4470', -8, -13, 1, 27); p('#2A1E38', -5, -10, 11, 9); p('#2A1E38', -5, 2, 11, 9); p('#FFD24A', 5, 0, 2, 2); p('#FFE8A8', 6, 3, 1, 1); p('#FFE8A8', -8, 14, 17, 1); p.a(warm); p('#FFFFFF', -6, 14, 13, 1); p.a(1); }
    p('#0A1A12', -8, -22, 17, 6); p(sign ? '#7CF29A' : '#1E3A2A', -8, -22, 17, 1); p.txt(sign ? '#7CF29A' : '#1E4A32', 'EXIT', -7, -21); if (sign) p.glow(0, -19, 130, '#7CF29A', .6);
    p(F0, -12, 15, 25, 2); p(F2, -12, 15, 25, 1);
    if (op) for (i = 0; i < 6; i++) { var z = ((t / 2600 + i / 6) % 1); p.a((1 - z) * .8); p('#FFE8A8', -6 + i * 3 + Math.sin(z * 5 + i) * 3, 12 - z * 30, 1, 1); } p.a(1);
  } });
  // C: a goldfish in a glass bowl, in the void. It brought its own water.
  SV[9].push({ n: 'THE FISH WITH ITS OWN WATER', x: 330, y: 6540, tell: 500, quiet: 2800, f: function (p, t, ph, e) {
    var i, bob = Math.round(Math.sin(t / 1600) * 2), Y = bob, tl = ph < 0 ? pulse(t, 5000, 1200) : 0, fx = tl > .2 || ph >= 0 ? Math.round(e.dx * 5) : Math.round(Math.sin(t / 1200) * 4), fy = Y + 1 + Math.round(Math.sin(t / 700)), d = (tl > .2 || ph >= 0) ? (e.dx > 0 ? 1 : -1) : (Math.cos(t / 1200) > 0 ? 1 : -1);
    p.glow(0, Y, 240 + (ph >= 0 && ph < 1200 ? (1 - ph / 1200) * 260 : 0), '#6EE8DE', ph >= 0 ? .7 : .4);
    p.ell('#34C4D0', 0, Y + 1, 10, 8); p.ell('#6EE8DE', 0, Y, 9, 6); p('#EFFFFF', -8, Y - 5, 17, 1); p('#C8B890', -6, Y + 8, 13, 1); p('#E8D8A8', -4, Y + 7, 9, 1);
    if (ph >= 0) { p('#C8C8E0', 4, Y + 2, 4, 5); p('#C8C8E0', 4, Y, 1, 2); p('#C8C8E0', 7, Y, 1, 2); p('#12060A', 5, Y + 5, 2, 2); p('#2E8E6E', -6, Y + 3 + Math.round(Math.sin(t / 600)), 1, 4); p('#2E8E6E', -5, Y + 2, 1, 5); }
    p('#FF8A1E', fx - 2, fy - 1, 5, 3); p('#FFD24A', fx - 2, fy - 1, 4, 1); p('#FF8A1E', fx - d * 4, fy - 2 + (Math.floor(t / 150) % 2), 2, 4); p('#12060A', fx + d * 2, fy - 1, 1, 1); if (ph >= 0) { p('#FFD24A', fx - 1, fy - 3, 3, 1); p('#FFD24A', fx - 1, fy - 4, 1, 1); p('#FFD24A', fx + 1, fy - 4, 1, 1); }
    p.a(.9); p('#DFFBFF', -5, Y - 9, 11, 1); p('#DFFBFF', -6, Y - 8, 1, 1); p('#DFFBFF', 6, Y - 8, 1, 1); for (i = -8; i <= 8; i++) { var hw = Math.round(11 * Math.sqrt(1 - i * i / 81)); p('#DFFBFF', -hw - 1, Y + 1 + i, 1, 1); p('#DFFBFF', hw + 1, Y + 1 + i, 1, 1); } p('#FFFFFF', -7, Y - 4, 1, 4); p.a(1);
    if (tl > .2) { p.a(tl); p('#FFFFFF', fx + d * 6, fy - 2, 1, 1); p('#FFFFFF', fx + d * 7, fy, 1, 1); p('#FFFFFF', fx + d * 6, fy + 2, 1, 1); p.a(1); }
  } });
})();
