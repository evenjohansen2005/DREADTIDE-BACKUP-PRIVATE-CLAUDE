/* THE BLACK SUN WHALE: the entrance (9.0 s), a pure function of time. ?v=1 = native 9:16 (360x640 art px x3 = 1080x1920), else 16:9 (640x360 x3 = 1920x1080).
   ?t=<ms> freezes that frame. SHOT.png(t) is what film.js records.
   BEATS  0.00 a crescent moon being eaten by a black disc            0.70 TOTAL ECLIPSE: flash + shake, the teal corona ignites
          1.15 the whale's silhouette slides across the black sun    1.65-2.70 its star-map ribs light one by one (tick, tick, tick)
          3.30 CUT: close on its head, eye shut                        3.55 the lid cracks (a white slit)      3.87 THE EYE OPENS: flash, shake, shockwave
          5.00 CUT wide: it falls out of the sky into the sea         5.45 IMPACT: the whole sea lights teal
          5.65 the giant tail rises, raining stars                     6.62 the tail SLAMS down: flash, shake, splash
          7.00 the head surfaces, eye blazing; NAME CARD slams          7.50 title line        8.20 the eye flares again */
(function () {
  'use strict';
  var S = window.SHOT, R = Math.round, clamp = S.clamp, lerp = S.lerp, eo = S.eo, ei = S.ei, seg = S.seg, hash = S.hash, disc = S.disc;
  var Q = new URLSearchParams(location.search), V = Q.get('v') === '1', W = V ? 360 : 640, H = V ? 640 : 360, SC = 3, DUR = 9000;
  var NAVY = '#0B1026', TEAL = '#19D3C5', FOAM = '#E8FFF9';
  var B = null, NZ = null, NZW = 256, sceneC = S.mk(W, H), sg = sceneC.getContext('2d'), bgC = S.mk(W, H), bgg = bgC.getContext('2d'), bgI = bgg.createImageData(W, H), SHIP = null, TXT = {};
  /* ---------- layouts ---------- */
  var L = V ? {
    ecl: [180, 210, 66], hz: 448, ship: [64, 448],
    wy: 262, wx0: 600, wx1: 200,                       // whale crossing: local (0,0) y, x from -> to
    eye3: [196, 470],                                  // close-up eye position
    hz4: 300, wl4: 452, ecl4: [180, 232, 62], fall0: [250, -40], fall1: [150, 520], fx: 180,
    eye5: [180, 268], wl5: 418, name: 476
  } : {
    ecl: [320, 128, 56], hz: 262, ship: [470, 262],
    wy: 150, wx0: 900, wx1: 330,
    eye3: [330, 176],
    hz4: 196, wl4: 262, ecl4: [330, 128, 52], fall0: [420, -60], fall1: [300, 380], fx: 330,
    eye5: [320, 118], wl5: 232, name: 246
  };
  /* ---------- noise table (periodic, cheap per pixel) ---------- */
  function noiseTable() { NZ = new Float32Array(NZW * NZW); for (var y = 0; y < NZW; y++) for (var x = 0; x < NZW; x++) NZ[y * NZW + x] = S.pfbm(x / 16, y / 16, 16, 7); }
  function nz(x, y) { var fx = Math.floor(x), fy = Math.floor(y), ax = x - fx, ay = y - fy, x0 = ((fx % NZW) + NZW) % NZW, y0 = ((fy % NZW) + NZW) % NZW, x1 = (x0 + 1) % NZW, y1 = (y0 + 1) % NZW;
    var a = NZ[y0 * NZW + x0], b = NZ[y0 * NZW + x1], c = NZ[y1 * NZW + x0], d = NZ[y1 * NZW + x1]; return a + (b - a) * ax + (c - a) * ay + (a - b - c + d) * ax * ay; }
  /* ---------- events: shake + flash ---------- */
  var SHAKES = [[700, 9, 420], [1650, 1, 90], [1780, 1, 90], [1910, 1, 90], [2040, 1, 90], [2170, 1, 90], [2300, 1, 90], [2430, 1, 90], [2560, 2, 120], [2690, 3, 200],
    [3866, 11, 520], [5450, 12, 600], [6620, 13, 560], [7000, 10, 520], [7500, 2, 150], [8200, 4, 260]];
  var FLASH = [[700, 100, 170, FOAM], [3866, 66, 200, FOAM], [5450, 66, 200, '#BFFFF6'], [6620, 66, 180, FOAM], [7000, 66, 160, FOAM], [8200, 0, 160, '#8FF5EC']];
  function shake(t) { var x = 0, y = 0; SHAKES.forEach(function (s) { var u = (t - s[0]) / s[2]; if (u < 0 || u > 1) return; var a = s[1] * (1 - u) * (1 - u), f = Math.floor(t / 33.33); x += (hash(f, 1, s[0]) - 0.5) * 2 * a; y += (hash(f, 2, s[0]) - 0.5) * 2 * a; }); return [R(x), R(y)]; }
  function flash(g, t) { FLASH.forEach(function (f) { var d = t - f[0]; if (d < 0 || d > f[1] + f[2]) return; var a = d < f[1] ? 1 : 1 - (d - f[1]) / f[2]; a = Math.floor(a * 6) / 6; if (a <= 0) return; g.globalAlpha = a * (f[1] ? 1 : 0.55); g.fillStyle = f[3]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }); }
  /* ---------- sky + sea per pixel ---------- */
  var SKY = ['#010207', '#02030A', '#03050D', '#050812', '#070B18', '#090E1F', '#0B1026'].map(S.hex), TE = S.hex(TEAL), FO = S.hex(FOAM), MOON = S.hex('#B8C8D4');
  function bg(t, P) {
    var d = bgI.data, hz = P.hz, lc = P.lightCol, x, y;
    for (y = 0; y < H; y++) {
      var sea = hz !== null && y > hz, dd = sea ? (y - hz) / (H - hz) : 0, band = SKY[clamp(Math.floor((hz === null ? y / H : Math.min(1, y / hz)) * 6.99), 0, 6)];
      for (x = 0; x < W; x++) {
        var i = (y * W + x) * 4, r, g, b;
        if (!sea) {
          r = band[0]; g = band[1]; b = band[2];
          if (P.glow) { var gd = Math.hypot(x - P.glow[0], y - P.glow[1]) / P.glow[2], gv = Math.floor(clamp(1 - gd, 0, 1) * clamp(1 - gd, 0, 1) * 7) / 7 * P.glow[3]; r += (lc[0] - r) * gv * 0.42; g += (lc[1] - g) * gv * 0.42; b += (lc[2] - b) * gv * 0.42; }
          if (P.stars && hash(x, y, 77) < 0.0035) { var tw = 0.5 + 0.5 * Math.sin(t * 0.004 + hash(x, y, 78) * 30), sv = (0.3 + 0.7 * hash(x, y, 79)) * tw * P.stars; r += (FO[0] - r) * sv; g += (FO[1] - g) * sv; b += (FO[2] - b) * sv; }
        } else {
          var base0 = 3 + dd * 4, br = [base0 * 0.4, base0 * 0.7, base0 * 1.6 + 6];
          var wv = nz(x / (7 + 60 * dd) + 40 + t * 0.002, (y - hz) / (0.6 + 1.5 * dd) - t * 0.004), crest = Math.abs(wv - 0.56) < 0.018 + dd * 0.012 ? 1 : Math.abs(wv - 0.44) < 0.012 + dd * 0.008 ? 0.55 : 0;
          var refl = 0; if (P.refl) { var rw = P.refl[1] * (0.25 + dd * 1.4), q = (x - P.refl[0]) / rw; refl = Math.exp(-q * q) * P.refl[2] * (0.6 + 0.4 * dd); }
          var ring = 0; if (P.rings) P.rings.forEach(function (rg) { var e = Math.hypot((x - rg[0]) / 1, (y - rg[1]) * 3.4), dr = Math.abs(e - rg[2]); if (dr < rg[3]) ring += (1 - dr / rg[3]) * rg[4]; });
          var lit = clamp(refl + (P.seaLit || 0) * (0.35 + 0.65 * dd) + ring, 0, 1.4), lv = crest * lit + lit * 0.1;
          lv = Math.floor(lv * 6) / 6;
          var col = lv > 1.05 ? FO : lc;
          r = br[0] + (col[0] - br[0]) * Math.min(1, lv); g = br[1] + (col[1] - br[1]) * Math.min(1, lv); b = br[2] + (col[2] - br[2]) * Math.min(1, lv);
          if (y === hz + 1) { r += 10; g += 18; b += 24; }
        }
        d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
      }
    }
    bgg.putImageData(bgI, 0, 0); return bgC;
  }
  /* ---------- the eclipse ---------- */
  var MOONC = null;
  function moonCanvas(r) { var c = S.mk(2 * r + 2, 2 * r + 2), g = c.getContext('2d'); for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) { if (x * x + y * y > r * r) continue; var n = S.pfbm((x + 50) / 9, (y + 50) / 9, 64, 3), l = n > 0.62 ? 0.72 : n > 0.5 ? 0.86 : 1, e = Math.hypot(x, y) / r > 0.93 ? 0.9 : 1; g.fillStyle = S.mix('#3A4A58', '#E4EEF2', l * e); g.fillRect(x + r + 1, y + r + 1, 1, 1); } return c; }
  function eclipse(g, t, cx, cy, r, phase, power) {
    // phase < 1: the black disc slides over the moon; phase >= 1: corona at power (0..1+)
    if (phase < 1) {
      if (!MOONC || MOONC.r !== r) { MOONC = moonCanvas(r); MOONC.r = r; }
      S.glow(g, cx, cy, r * 2.2 * (1 - phase * 0.5), '#9FB8C8', 0.28 * (1 - phase), 7);
      g.drawImage(MOONC, cx - r - 1, cy - r - 1);
      var off = r * 2.1 * (1 - eo(phase) * 0.62 - phase * 0.38);
      if (phase > 0.55) { var cp = (phase - 0.55) / 0.45; ring(g, t, cx, cy, r, cp * 0.7); }
      disc(g, cx + off, cy - off * 0.18, r + 0.5, '#000003');
      return;
    }
    ring(g, t, cx, cy, r, power);
    disc(g, cx, cy, r, '#000003');
  }
  function ring(g, t, cx, cy, r, p) {
    if (p <= 0) return;
    S.glow(g, cx, cy, r * (2.4 + 0.6 * p), TEAL, 0.5 * p, 8);
    g.save();
    for (var i = 0; i < 28; i++) {   // streamers
      var a = i / 28 * Math.PI * 2 + t * 0.00005 + hash(i, 1, 3) * 0.2, Ls = r * (0.25 + 0.9 * Math.pow(hash(i, 2, 3), 2)) * (0.85 + 0.15 * Math.sin(t * 0.003 + i)) * p, wb = r * (0.05 + 0.08 * hash(i, 3, 3));
      var ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      g.globalAlpha = clamp(0.55 * p, 0, 0.8); g.fillStyle = i % 3 ? TEAL : '#8FF5EC';
      g.beginPath(); g.moveTo(cx + ca * r * 0.98 + px * wb, cy + sa * r * 0.98 + py * wb); g.lineTo(cx + ca * (r + Ls), cy + sa * (r + Ls)); g.lineTo(cx + ca * r * 0.98 - px * wb, cy + sa * r * 0.98 - py * wb); g.fill();
    }
    g.restore();
    g.globalAlpha = clamp(p, 0, 1);
    disc(g, cx, cy, r + 6 * p, '#0E8C86'); disc(g, cx, cy, r + 3.5 * p, TEAL); disc(g, cx, cy, r + 1.6, FOAM);
    g.globalAlpha = 1;
  }
  /* ---------- text (crisp pixels: thresholded, outlined) ---------- */
  function text(str, size, top, bot, out) {
    var key = str + size + top + bot; if (TXT[key]) return TXT[key];
    var c = S.mk(Math.ceil(size * str.length * 0.62) + 20, Math.ceil(size * 1.25) + 12), g = c.getContext('2d');
    g.font = size + "px 'Jersey 25'"; g.textBaseline = 'top'; g.fillStyle = '#fff'; g.fillText(str, 8, 6);
    var w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, M = new Uint8Array(w * h), y0 = h, y1 = 0, x1 = 0, x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 110) { M[y * w + x] = 1; y0 = Math.min(y0, y); y1 = Math.max(y1, y); x1 = Math.max(x1, x); }
    var o = S.mk(x1 + 12, h + 4), og = o.getContext('2d'), od = og.createImageData(o.width, o.height), D = od.data, T = S.hex(top), Bc = S.hex(bot), O = S.hex(out || '#02030A'), th = Math.max(2, Math.round(size / 22));
    for (y = 0; y < o.height; y++) for (x = 0; x < o.width; x++) {
      var sx = x - 2, sy = y - 2, i = (y * o.width + x) * 4, inside = sx >= 0 && sy >= 0 && sx < w && sy < h && M[sy * w + sx];
      if (inside) { var u = (sy - y0) / Math.max(1, y1 - y0), col = u < 0.52 ? T : Bc; D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = 255; continue; }
      var near = false; for (var dy = -th; dy <= th + 1 && !near; dy++) for (var dx = -th; dx <= th; dx++) { var qx = sx + dx, qy = sy + dy; if (qx >= 0 && qy >= 0 && qx < w && qy < h && M[qy * w + qx]) { near = true; break; } }
      if (near) { D[i] = O[0]; D[i + 1] = O[1]; D[i + 2] = O[2]; D[i + 3] = 255; }
    }
    og.putImageData(od, 0, 0); TXT[key] = o; return o;
  }
  function textC(g, c, cx, y, k) { k = k || 1; g.drawImage(c, R(cx - c.width * k / 2), R(y - (k - 1) * c.height / 2), c.width * k, c.height * k); }
  /* ---------- pieces ---------- */
  function drawPart(g, p, x, y) { g.drawImage(p.cv, R(x + p.x0), R(y + p.y0)); }
  function stars(g, t, x, y, tOn, ribStep) {   // the star-map pixels on the wide body, lit rib by rib
    var px = B.starPx;
    for (var i = 0; i < px.length; i++) {
      var s = px[i], on = tOn + s.rib * ribStep; if (t < on) continue;
      var a = t - on; g.fillStyle = a < 70 ? '#FFFFFF' : s.c; g.fillRect(R(x + s.x), R(y + s.y), 1, 1);
    }
    for (var k = 0; k < WHALE.STARS.pts.length; k++) {   // glow on each star
      var P = WHALE.STARS.pts[k], on2 = tOn + P[2] * ribStep; if (t < on2) continue;
      var a2 = t - on2, big = a2 < 140 ? 1 - a2 / 140 : 0, tw = 0.55 + 0.45 * Math.sin(t * 0.006 + k * 1.7);
      S.glow(g, x + P[0], y + P[1], 3 + P[3] * 2 + big * 9, big > 0 ? FOAM : TEAL, 0.35 * tw + big * 0.9, 4);
    }
  }
  function eyeAt(g, t, x, y, open, power) {   // the foam eye seen through an almond aperture (open 0..1); its pupil is a black sun
    var e = B.eye, Rr = B.eyeR, hw = Rr * 1.16, hh = Rr * 0.8 * open, xx, q, yy;
    function lidY(dx) { var u = Math.abs(dx) / hw; return u >= 1 ? 0 : Math.pow(1 - u * u, 0.85); }
    if (open > 0) {
      var ap = S.mk(e.cv.width, e.cv.height), ag = ap.getContext('2d'), cxp = -e.x0, cyp = -e.y0;
      ag.drawImage(e.cv, 0, 0);
      if (open > 0.5) {   // the pupil: a black sun with its own corona, contracting as it focuses
        var pr = Rr * lerp(0.46, 0.3, eo(power));
        ag.save(); ag.translate(cxp, cyp); ag.fillStyle = '#8FF5EC';
        for (var i = 0; i < 16; i++) { var a = i / 16 * Math.PI * 2 + t * 0.0004, Lr = pr * (0.35 + 0.45 * hash(i, 3, 17)) + Math.sin(t * 0.01 + i) * 2; ag.beginPath(); ag.moveTo(Math.cos(a - 0.14) * pr, Math.sin(a - 0.14) * pr); ag.lineTo(Math.cos(a) * (pr + Lr), Math.sin(a) * (pr + Lr)); ag.lineTo(Math.cos(a + 0.14) * pr, Math.sin(a + 0.14) * pr); ag.fill(); }
        ag.restore(); disc(ag, cxp, cyp, pr + 3, TEAL); disc(ag, cxp, cyp, pr + 1.5, '#FFFFFF'); disc(ag, cxp, cyp, pr, '#000003');
        disc(ag, cxp - pr * 0.9, cyp - pr * 0.9, Math.max(2, Rr * 0.09), '#FFFFFF');
      }
      ag.globalCompositeOperation = 'destination-in'; ag.fillStyle = '#fff';
      ag.beginPath(); for (xx = -Math.ceil(hw); xx <= Math.ceil(hw); xx++) { q = lidY(xx); if (q <= 0) continue; ag.rect(R(cxp + xx), R(cyp - hh * q), 1, Math.max(1, R(hh * q * 2))); } ag.fill();
      g.drawImage(ap, R(x + e.x0), R(y + e.y0));
    }
    // heavy lids: a thick dark rim, and the fold above it catching the light
    for (xx = -Math.ceil(hw) - 2; xx <= Math.ceil(hw) + 2; xx++) {
      q = lidY(xx); var yt = R(y - hh * q), yb = R(y + hh * q), th = R(2 + 3 * q);
      g.fillStyle = '#000002'; g.fillRect(R(x + xx), yt - th, 1, th + 1); g.fillRect(R(x + xx), yb, 1, R(2 + 2 * q));
      if (q > 0.25) { g.fillStyle = open > 0.3 ? '#8FF5EC' : '#1A5A60'; g.fillRect(R(x + xx), yt - th - R(3 + 5 * q), 1, 1); g.fillStyle = open > 0.3 ? '#19D3C5' : '#0E3A40'; g.fillRect(R(x + xx), yb + R(4 + 3 * q), 1, 1); }
    }
  }
  function motes(g, t, cx, cy, t0, n, col, spd) {
    for (var i = 0; i < n; i++) { var a = hash(i, 1, 41) * Math.PI * 2, life = 1400 + hash(i, 2, 41) * 900, ph = ((t - t0) + hash(i, 3, 41) * life) % life, u = ph / life, d = 20 + u * u * (spd || 260) + hash(i, 4, 41) * 40;
      if (t < t0) continue; g.globalAlpha = clamp(1 - u, 0, 1); g.fillStyle = i % 4 ? col : FOAM; var s = u > 0.5 ? 2 : 1; g.fillRect(R(cx + Math.cos(a) * d), R(cy + Math.sin(a) * d * 0.9), s, s); }
    g.globalAlpha = 1;
  }
  function shock(g, t, cx, cy, t0, dur, maxR, col) { var u = (t - t0) / dur; if (u < 0 || u > 1) return; var r = eo(u) * maxR; g.globalAlpha = 1 - u; g.strokeStyle = col; g.lineWidth = Math.max(1, 6 * (1 - u)); g.beginPath(); g.ellipse(cx, cy, r, r * 0.9, 0, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; }
  function splash(g, t, cx, wl, t0, wide, tall, seed) {   // a wall of water thrown up (ragged crown, foam crest, inner streaks) + drops
    var u = (t - t0) / 1300; if (u < 0 || u > 1) return;
    var up = Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.5), down = u > 0.45 ? (u - 0.45) / 0.55 : 0, hw = wide / 2;
    for (var x = R(cx - hw); x <= R(cx + hw); x++) {
      var dx = (x - cx) / hw, env = Math.pow(Math.max(0, 1 - dx * dx), 0.6), rag = 0.45 + 0.6 * nz(x * 0.07 + seed * 31, seed * 7) + 0.18 * nz(x * 0.4 + seed, 3);
      var h = tall * env * rag * up * (1 - down * down), gap = down * h * 0.9; if (h < 2) continue;
      var top = wl - h, bot = wl - gap * 0.2;
      for (var y = R(top); y < bot; y++) {
        var dpt = (y - top) / Math.max(1, h); if (down > 0 && hash(x, y, seed) < down * 0.8 * dpt) continue;
        g.fillStyle = dpt < 0.06 ? FOAM : dpt < 0.16 ? '#8FF5EC' : (Math.abs(nz(x * 0.6, y * 0.08 + seed) - 0.5) < 0.04 ? '#8FF5EC' : (y & 1) && dpt > 0.5 ? '#0E8C86' : TEAL);
        g.fillRect(x, y, 1, 1);
      }
    }
    for (var j = 0; j < 70; j++) { var vx = (hash(j, 4, seed) - 0.5) * wide * 1.6, vy = -tall * (1.2 + hash(j, 5, seed) * 1.4), tt = u * 1.3, x2 = cx + vx * tt, y2 = wl + vy * tt + 0.5 * tall * 3.6 * tt * tt; if (y2 > wl) continue; g.fillStyle = j % 3 ? FOAM : TEAL; var sz = hash(j, 6, seed) < 0.3 ? 3 : 2; g.fillRect(R(x2), R(y2), sz, sz); }
  }
  function foreSea(g, t, wl, lit) {   // foreground water band below wl (hides what is under the surface)
    for (var y = wl; y < H; y++) { var dd = (y - wl) / (H - wl); for (var x = 0; x < W; x += 2) { var n = nz(x / (14 + 50 * dd) + 90 + t * 0.003, (y - wl) / (1 + 2 * dd) - t * 0.006), c = Math.abs(n - 0.56) < 0.025 ? (lit > 0.5 ? TEAL : '#1A5A60') : Math.abs(n - 0.44) < 0.015 ? (lit > 0.5 ? '#0E8C86' : '#0C3C44') : lit > 0.5 ? (n > 0.56 ? '#071A26' : '#051220') : '#040814'; g.fillStyle = c; g.fillRect(x, y, 2, 1); } }
    g.fillStyle = lit > 0.5 ? '#8FF5EC' : '#1A5A60'; for (var x2 = 0; x2 < W; x2++) if (nz(x2 / 2, t * 0.01) > 0.45) g.fillRect(x2, wl, 1, 1);
  }
  /* ---------- the render ---------- */
  function render(G, t) {
    var g = sg; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    var E = L.ecl;
    if (t < 3300) {
      /* SHOTS 1 + 2: the black sun, then the whale crossing it */
      var ph = t < 700 ? t / 700 : 1, pw = t < 700 ? 0 : t < 1150 ? eo((t - 700) / 450) * 1.15 : 1 + 0.08 * Math.sin(t * 0.004);
      var lightC = ph < 1 ? S.hex(S.mix('#9FB8C8', TEAL, ph * ph)) : TE;
      g.drawImage(bg(t, { hz: L.hz, lightCol: lightC, glow: [E[0], E[1], E[2] * (ph < 1 ? 3.4 : 4.2), ph < 1 ? 0.8 * (1 - ph) + 0.2 : clamp(pw, 0, 1.1)], stars: ph < 1 ? 0.35 : 1, refl: [E[0], E[2] * 1.1, ph < 1 ? 1.1 - ph * 0.6 : 0.85 * pw], seaLit: 0 }), 0, 0);
      eclipse(g, t, E[0], E[1], E[2], ph, pw);
      if (t >= 700 && t < 820) { var u0 = (t - 700) / 120; g.save(); g.globalAlpha = 1 - u0; g.fillStyle = FOAM; disc(g, E[0] + E[2] * 0.7, E[1] - E[2] * 0.7, 8 + 10 * (1 - u0), FOAM); g.fillRect(E[0] + E[2] * 0.7 - 60, E[1] - E[2] * 0.7, 120, 1); g.fillRect(E[0] + E[2] * 0.7, E[1] - E[2] * 0.7 - 60, 1, 120); g.restore(); }
      // our ship, a speck for scale
      if (!SHIP) SHIP = S.ship('R', TEAL);
      g.drawImage(SHIP, L.ship[0] - SHIP.ox - 23, L.ship[1] - SHIP.wl);
      if (t >= 1150) {
        var u = seg(t, 1150, 3300), wx = lerp(L.wx0, L.wx1, 1 - Math.pow(1 - u, 1.6)), wy = L.wy + Math.sin(t * 0.0016) * 3;
        drawPart(g, B.body, wx, wy);
        stars(g, t, wx, wy, 1650, 130);
        var ex = wx + B.EYE[0], ey = wy + B.EYE[1];
        if (t > 2700) { S.glow(g, ex, ey, 10 + 3 * Math.sin(t * 0.01), FOAM, 0.4, 4); }
      }
    } else if (t < 5000) {
      /* SHOT 3: the eye */
      var E3 = L.eye3, push = eo(seg(t, 3300, 5000)), hx = E3[0] - push * 10, hy = E3[1] + push * 4;
      g.drawImage(bg(t, { hz: null, lightCol: TE, glow: [V ? 270 : 470, V ? 46 : -20, 260, 1], stars: 1 }), 0, 0);
      if (V) eclipse(g, t, 270, 46, 54, 1, 1);
      var hxL = hx - B.EYE[0] * B.K, hyL = hy - B.EYE[1] * B.K;
      drawPart(g, B.head, hxL, hyL);
      var lit = t < 3420 ? 0 : t < 3866 ? 0.22 + 0.06 * Math.sin(t * 0.05) : clamp(0.55 + (t - 3866) / 300, 0, 1);
      if (lit > 0) { g.globalAlpha = lit; drawPart(g, B.headLit, hxL, hyL); g.globalAlpha = 1; }
      var open = t < 3420 ? 0 : t < 3800 ? 0.1 + 0.03 * Math.sin(t * 0.04) : t < 3866 ? lerp(0.13, 0.6, (t - 3800) / 66) : clamp(0.6 + (t - 3866) / 120, 0, 1);
      if (open > 0) { g.globalCompositeOperation = 'lighter'; S.glow(g, hx, hy, B.eyeR * (1.4 + open * 1.8), '#19D3C5', 0.2 + open * 0.45, 7); g.globalCompositeOperation = 'source-over'; }
      eyeAt(g, t, hx, hy, open, seg(t, 3866, 4700));
      shock(g, t, hx, hy, 3866, 500, V ? 300 : 360, FOAM);
      shock(g, t, hx, hy, 3950, 600, V ? 380 : 460, TEAL);
      motes(g, t, hx, hy, 3866, 90, TEAL, 320);
      if (t >= 3420 && t < 3866) { g.globalAlpha = 0.7; g.fillStyle = FOAM; g.fillRect(R(hx - B.eyeR * 1.1), R(hy), R(B.eyeR * 2.2), 1); g.globalAlpha = 1; }
    } else if (t < 7000) {
      /* SHOT 4: it falls into the sea; the sea lights; the tail rises and slams */
      var E4 = L.ecl4, imp = 5450, seaLit = t < imp ? 0 : clamp((t - imp) / 500, 0, 1) * 0.75, rings = [];
      if (t >= imp) rings.push([L.fall1[0] - 20, L.wl4, (t - imp) * 0.55, 22, 0.9]);
      if (t >= imp + 300) rings.push([L.fall1[0] - 20, L.wl4, (t - imp - 300) * 0.45, 16, 0.6]);
      if (t >= 6620) rings.push([L.fx, L.wl4, (t - 6620) * 0.6, 20, 1]);
      g.drawImage(bg(t, { hz: L.hz4, lightCol: TE, glow: [E4[0], E4[1], E4[2] * 4, 1], stars: 1, refl: [E4[0], E4[2] * 1.2, 0.6], seaLit: seaLit, rings: rings }), 0, 0);
      eclipse(g, t, E4[0], E4[1], E4[2], 1, 1);
      // the fall
      if (t < imp + 400) {
        var uf = ei(seg(t, 5000, imp)), fx = lerp(L.fall0[0], L.fall1[0], uf), fy = lerp(L.fall0[1], L.fall1[1], uf);
        g.save(); g.beginPath(); g.rect(0, 0, W, L.wl4); g.clip(); drawPart(g, B.dive, fx, fy);
        var de = B.diveEye; S.glow(g, fx + de[0], fy + de[1], 12, FOAM, 0.8, 5); disc(g, fx + de[0], fy + de[1], 3, FOAM); g.restore();
        for (var k2 = 0; k2 < 18; k2++) { var sy = fy - 120 - hash(k2, 1, 5) * 200 + uf * 40, sxx = fx + (hash(k2, 2, 5) - 0.3) * 300; g.fillStyle = k2 % 2 ? TEAL : FOAM; g.fillRect(R(sxx), R(sy), 1, R(6 + uf * 26)); }   // speed streaks
      }
      splash(g, t, L.fall1[0] - 20, L.wl4, imp - 120, V ? 300 : 420, V ? 260 : 190, 3);
      // the tail
      var fl = null, fxp = L.fx, fyp = 0, ft = 0;
      if (t >= 5650 && t < 6900) {
        var rise = eo(seg(t, 5650, 6050)), fall = ei(seg(t, 6380, 6640));
        fyp = L.wl4 + (V ? 340 : 330) - rise * (V ? 470 : 400) + fall * (V ? 480 : 420) + Math.sin(t * 0.004) * 3;
        fxp = L.fx + (V ? -30 : -60) + seg(t, 5650, 6640) * (V ? 60 : 120);
        ft = t < 6150 ? 0 : t < 6420 ? 1 : 2;
        g.save(); g.beginPath(); g.rect(0, 0, W, L.wl4 + 1); g.clip(); drawPart(g, B.fluke[ft], fxp, fyp); g.restore();
        // water pouring off the lobes + raining stars
        if (t < 6640) for (var k3 = 0; k3 < 18; k3++) { var side = k3 % 2 ? 1 : -1, along = hash(k3, 1, 9), bxp = fxp + side * along * 170, byp = fyp - 50 - along * 60 + 40 * (1 - along), len = 20 + hash(k3, 2, 9) * 80, ph2 = ((t * 0.25 + hash(k3, 3, 9) * 100) % 100) / 100;
          g.fillStyle = k3 % 5 ? '#6FD8D0' : FOAM; var top = byp + ph2 * len * 0.5; for (var q3 = 0; q3 < len && top + q3 < L.wl4; q3 += 7) g.fillRect(R(bxp), R(top + q3), 1, 4); }
      }
      // the wave of stars falling behind the tail (born along its path, fall with gravity)
      for (var k4 = 0; k4 < 140; k4++) { var tb = 5900 + hash(k4, 1, 21) * 800; if (t < tb) continue; var age = (t - tb) / 1000; if (age > 1.6) continue;
        var bx0 = L.fx + (V ? -30 : -60) + seg(tb, 5650, 6640) * (V ? 60 : 120) + (hash(k4, 2, 21) - 0.5) * 340, by0 = L.wl4 - (V ? 130 : 70) - hash(k4, 3, 21) * 90;
        var sx2 = bx0 + (hash(k4, 4, 21) - 0.5) * 40 * age, sy2 = by0 + 30 * age + 160 * age * age; if (sy2 > L.wl4) continue;
        g.globalAlpha = clamp(1.3 - age, 0, 1); var big = hash(k4, 5, 21) < 0.25; g.fillStyle = big ? FOAM : TEAL; g.fillRect(R(sx2), R(sy2), big ? 2 : 1, big ? 2 : 1); if (big) { g.fillRect(R(sx2) - 2, R(sy2), 6, 1); g.fillRect(R(sx2), R(sy2) - 2, 1, 6); } }
      g.globalAlpha = 1;
      splash(g, t, L.fx + (V ? 30 : 60), L.wl4, 6560, V ? 360 : 520, V ? 300 : 210, 7);
      foreSea(g, t, L.wl4 + 1, seaLit);
    } else {
      /* SHOT 5: it surfaces, eye blazing; the NAME CARD */
      var E5 = L.eye5, rs = eo(seg(t, 7000, 9000)), hx5 = E5[0], hy5 = E5[1] + 40 - rs * 40;
      g.drawImage(bg(t, { hz: L.wl5, lightCol: TE, glow: [hx5, hy5, 300, 0.8], stars: 1, seaLit: 0.7, refl: [hx5, 90, 1], rings: [[hx5, L.wl5, ((t - 7000) * 0.3) % 400, 16, 0.6]] }), 0, 0);
      var hxL5 = hx5 - B.EYE[0] * B.K, hyL5 = hy5 - B.EYE[1] * B.K;
      g.save(); g.beginPath(); g.rect(0, 0, W, L.wl5); g.clip(); drawPart(g, B.headLit, hxL5, hyL5);
      var pulse = t >= 8200 ? Math.max(0, 1 - (t - 8200) / 500) : 0;
      g.globalCompositeOperation = 'lighter'; S.glow(g, hx5, hy5, B.eyeR * (2.4 + pulse * 2), '#19D3C5', 0.55 + pulse * 0.4, 7); g.globalCompositeOperation = 'source-over';
      eyeAt(g, t, hx5, hy5, 1, 1);
      for (var k5 = 0; k5 < 40; k5++) { var xx5 = hxL5 + lerp(-300, 900, hash(k5, 1, 31)) * 0.6 + (V ? 120 : 0), yy5 = L.wl5 - 30 - hash(k5, 2, 31) * 160, ln = 10 + hash(k5, 3, 31) * 40, ph5 = ((t * 0.3 + hash(k5, 4, 31) * 100) % 100) / 100; g.fillStyle = k5 % 4 ? '#3FA8A0' : FOAM; g.fillRect(R(xx5), R(yy5 + ph5 * 30), 1, R(Math.min(ln, L.wl5 - yy5))); }
      g.restore();
      shock(g, t, hx5, hy5, 8200, 450, 260, FOAM);
      foreSea(g, t, L.wl5, 0.4);
      // the name
      var big2 = t < 7066 ? 2 : 1, tag = text('NEW BOSS', V ? 30 : 26, TEAL, '#0E8C86'), sub = text('IT SWALLOWED THE MOON.', V ? 28 : 26, FOAM, '#8FF5EC');
      if (V) { var n1 = text('THE BLACK', 64, FOAM, TEAL), n2 = text('SUN WHALE', 72, FOAM, TEAL);
        textC(g, tag, W / 2, L.name - 34); textC(g, n1, W / 2, L.name, big2); textC(g, n2, W / 2, L.name + 54, big2); if (t >= 7500) textC(g, sub, W / 2, L.name + 122, 1); }
      else { var n3 = text('THE BLACK SUN WHALE', 62, FOAM, TEAL);
        textC(g, tag, W / 2, L.name - 26); textC(g, n3, W / 2, L.name, big2); if (t >= 7500) textC(g, sub, W / 2, L.name + 64, 1); }
    }
    flash(g, t);
    var sh = shake(t); G.fillStyle = '#000'; G.fillRect(0, 0, W, H); G.drawImage(sceneC, sh[0], sh[1]);
  }
  function go() {
    noiseTable(); B = WHALE.build(); window.__B = B; S.dur = DUR;
    document.title = 'BLACK SUN WHALE ' + (V ? '9:16' : '16:9') + ' (baked ' + B.ms + ' ms)';
    S.setup(W, H, SC, render);
  }
  document.fonts.load("40px 'Jersey 25'").then(go, go);
})();
