/* b05 MYTHICAL: THE CROWN OF ARMS (army round 2, soldier b05, Opus 5.5, 2026-12-16).
   OMEN  (from a12): hard cut UNDER OUR OWN HULL; the last gold light of the sunken sun dies in the water; a red shoal balls up
         in fear; the kraken's shadow, wider than the screen, glides in, stops under the keel and OPENS ITS EYES at us; then it RISES.
   PEAK  (mine): back on deck at night. A red moon climbs out of the sea where the sun sank. The kraken's arms rise out of the sea
         around the ship and CLOSE over the chest like a crown, framing the moon. Its own chest calls it: the two inner tips TOUCH
         the lid, and the chest becomes MYTHICAL. Then the arms sink back into the sea, one pair at a time (the EXIT, his 182).
   One pixel size for the whole film: every shot is drawn into STAGE.shot(4) (320x180 art px) and presented x4 once.
   ?outcome=stay -> the chest exhales and stays LEGENDARY (honesty check: identical frames until RESOLVE). */
(function () {
  'use strict';
  var AW = 320, AH = 180, K = 4, HZ = 112, WL = 126;
  var STAY = /outcome=stay/.test(location.search);
  var STRAIN = 700, RESOLVE = 1800, CUT_UNDER = RESOLVE + 500, CUT_UP = CUT_UNDER + 3450, DUR = CUT_UP + 6450;
  var S0, b, IM = {};
  var R = Math.round;
  function seg(t, a, c) { return t <= a ? 0 : t >= c ? 1 : (t - a) / (c - a); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function ei(k) { return k * k * k; }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function st(k, n) { return Math.floor(k * n) / n; }   // hard steps
  function hsh(n) { n = n | 0; n = Math.imul(n ^ 61 ^ (n >>> 16), 9); n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; }
  function hx(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function mix(a, c, k) { var A = hx(a), B = hx(c); return 'rgb(' + R(A[0] + (B[0] - A[0]) * k) + ',' + R(A[1] + (B[1] - A[1]) * k) + ',' + R(A[2] + (B[2] - A[2]) * k) + ')'; }
  function rect(x, y, w, h, c, a) { if (a != null) b.globalAlpha = a; b.fillStyle = c; b.fillRect(R(x), R(y), R(w), R(h)); if (a != null) b.globalAlpha = 1; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
  function spanDisc(x, cx, cy, r) { for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy) + .35); x.fillRect(cx - w, cy + dy, 2 * w + 1, 1); } }
  function spanEll(x, cx, cy, rx, ry) { if (ry < .5) { x.fillRect(R(cx - rx), R(cy), R(2 * rx + 1), 1); return; } for (var dy = -Math.floor(ry); dy <= Math.floor(ry); dy++) { var w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))) + .35); x.fillRect(R(cx - w), R(cy + dy), 2 * w + 1, 1); } }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* ---------------- palettes ---------------- */
  var GOLD = { sky: ['#2a1840', '#47204e', '#6e2a52', '#9a3a4c', '#c85a3e', '#e8823a', '#f8a842', '#ffd06a'], sea: '#7a3848', sea2: '#a85040', rail: '#5a2c16', railTop: '#c87a3a', plank: '#8a4c24', seam: '#5a2c16', plankHi: '#b0682e' };
  var NIGHT = { sky: ['#08020a', '#0c030c', '#110410', '#180515', '#20071a', '#2a0920', '#360b26', '#440e2c'], sea: '#0e0309', sea2: '#1e0714', rail: '#0c0306', railTop: '#7a1434', plank: '#18070b', seam: '#0a0204', plankHi: '#2e0a16' };
  function palMix(k) { var o = {}; for (var key in GOLD) { if (key === 'sky') { o.sky = GOLD.sky.map(function (c, i) { return mix(c, NIGHT.sky[i], k); }); } else o[key] = mix(GOLD[key], NIGHT[key], k); } return o; }
  var BG = [];   // 0 gold, 1, 2 steps, 3 night: sky layer; FG: rail + deck layer
  var FG = [];
  function bakeSky(P) {
    var q = cv(AW, HZ), x = q[1], bh = HZ / P.sky.length;
    for (var i = 0; i < P.sky.length; i++) {
      x.fillStyle = P.sky[i]; x.fillRect(0, R(i * bh), AW, R(bh) + 1);
      if (i > 0) { x.fillStyle = P.sky[i - 1]; for (var xx = 0; xx < AW; xx += 2) { x.fillRect(xx, R(i * bh), 1, 1); x.fillRect(xx + 1, R(i * bh) + 2, 1, 1); } }
    }
    // a few stars in the top band (night only shows them: drawn by palette brightness)
    return q[0];
  }
  function bakeFG(P, night) {
    var q = cv(AW, AH), x = q[1];
    // deck planks
    x.fillStyle = P.plank; x.fillRect(0, 148, AW, 32);
    for (var y = 148; y < AH; y += 7) { x.fillStyle = P.seam; x.fillRect(0, y, AW, 1); x.fillStyle = P.plankHi; x.fillRect(0, y + 1, AW, 1); }
    for (var row = 0; row < 5; row++) for (var j = 0; j < 9; j++) { var px = (j * 41 + row * 23) % AW; x.fillStyle = P.seam; x.fillRect(px, 149 + row * 7, 1, 6); }
    // the rail: a top rail, posts, a bottom rail
    x.fillStyle = P.rail; x.fillRect(0, 128, AW, 5); x.fillRect(0, 143, AW, 5);
    for (var p = 6; p < AW; p += 22) x.fillRect(p, 133, 4, 10);
    x.fillStyle = P.railTop; x.fillRect(0, 128, AW, 1); x.fillRect(0, 143, AW, 1);
    if (night) { x.fillStyle = '#ff2e63'; for (var i = 120; i < 200; i++) if ((i * 7) % 5 < 3) x.fillRect(i, 128, 1, 1); }
    x.fillStyle = '#000'; x.globalAlpha = .25; x.fillRect(0, 133, AW, 1); x.fillRect(0, 148, AW, 1); x.globalAlpha = 1;
    return q[0];
  }

  /* ---------------- disc sprites (fast tentacles) ---------------- */
  var DISC = {};
  function disc(col, r) { var key = col + r; if (DISC[key]) return DISC[key]; var q = cv(2 * r + 1, 2 * r + 1); q[1].fillStyle = col; spanDisc(q[1], r, r, r); return (DISC[key] = q[0]); }
  function dot(col, x, y, r) { r = Math.max(0, Math.min(12, R(r))); var d = disc(col, r); b.drawImage(d, R(x) - r, R(y) - r); }

  /* ---------------- glow sprites (dithered, baked) ---------------- */
  function bakeGlow(col, rx, ry) {
    var q = cv(2 * rx + 1, 2 * ry + 1), x = q[1]; x.fillStyle = col;
    for (var yy = -ry; yy <= ry; yy++) for (var xx = -rx; xx <= rx; xx++) {
      var d = Math.sqrt((xx * xx) / (rx * rx) + (yy * yy) / (ry * ry)); if (d > 1) continue;
      var inten = Math.pow(1 - d, 1.4) * 1.3, th = (BAYER[((yy + 64) % 4) * 4 + ((xx + 64) % 4)] + .5) / 16;
      if (inten > th) x.fillRect(xx + rx, yy + ry, 1, 1);
    }
    return q[0];
  }
  /* ---------------- word bake (hard pixels, ramp + outline) ---------------- */
  function bakeWord(s, px, ramp, out) {
    var q = cv(260, px + 12), x = q[1]; x.font = px + "px 'Jersey 25'"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(s, 130, (px + 12) / 2);
    var id = x.getImageData(0, 0, 260, px + 12), d = id.data, W = 260, H = px + 12, m = new Uint8Array(W * H), i, yy, xx;
    for (i = 0; i < W * H; i++) m[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    var top = H, bot = 0; for (yy = 0; yy < H; yy++) for (xx = 0; xx < W; xx++) if (m[yy * W + xx]) { top = Math.min(top, yy); bot = Math.max(bot, yy); }
    var oc = hx(out);
    for (yy = 0; yy < H; yy++) for (xx = 0; xx < W; xx++) {
      i = yy * W + xx; var o = i * 4;
      if (m[i]) { var k = (yy - top) / Math.max(1, bot - top), c = hx(k < .25 ? ramp[0] : k < .7 ? ramp[1] : ramp[2]); d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
      else { var near = 0; for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = xx + dx, Y = yy + dy; if (X >= 0 && Y >= 0 && X < W && Y < H && m[Y * W + X]) near = 1; }
        if (!near && yy > 0 && m[(yy - 1) * W + xx]) near = 1;
        if (near) { d[o] = oc[0]; d[o + 1] = oc[1]; d[o + 2] = oc[2]; d[o + 3] = 255; } else d[o + 3] = 0; }
    }
    x.putImageData(id, 0, 0); return q[0];
  }
  function silhouette(img, col) {
    var q = cv(img.width, img.height), x = q[1]; x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, img.width, img.height); return q[0];
  }

  /* ---------------- the kraken's shadow (under the hull), 4 baked frames, facing LEFT ---------------- */
  var SH_W = 640, SH_H = 128, EYES = [[205, 52], [231, 51]], EYEC = [218, 52];
  function bakeShadow(f) {
    var q = cv(SH_W, SH_H), x = q[1];
    x.fillStyle = '#050108';
    // the fins: a diamond at the leading end
    for (var xx = 6; xx <= 66; xx++) { var fk = 1 - Math.abs(xx - 34) / 28, fr = Math.floor(34 * Math.max(0, fk)); x.fillRect(xx, 60 - fr, 1, 2 * fr); }
    // the mantle: a long torpedo, pinching at the neck
    for (xx = 30; xx <= 196; xx++) { var k = (xx - 30) / 166, r = Math.floor(14 + 9 * Math.sin(k * Math.PI) + 1.5 * Math.sin(xx / 11 + f)); x.fillRect(xx, 60 - r, 1, 2 * r); }
    // the neck and the head where the eyes sit
    for (xx = 196; xx <= 238; xx++) { var hk = (xx - 196) / 42, hr = Math.floor(13 + 8 * Math.sin(hk * Math.PI)); x.fillRect(xx, 58 - hr, 1, 2 * hr); }
    // eight arms fanning out behind, with gaps between them
    for (var a = 0; a < 8; a++) {
      var y0 = 50 + a * 3, spread = (a - 3.5) * 13, ph = a * 1.7 + f * Math.PI / 2, len = 300 + (a % 3) * 50;
      for (xx = 232; xx < 232 + len && xx < SH_W; xx += 1) {
        var u = (xx - 232) / len, y = y0 + spread * Math.pow(u, .8) * 1.6 + 9 * Math.sin(xx / 26 + ph) * u, r = Math.max(1, R(6 * Math.pow(1 - u, 1.3) + .5));
        spanDisc(x, xx, R(y), r);
      }
    }
    var id = x.getImageData(0, 0, SH_W, SH_H), d = id.data;
    for (var yy = 1; yy < SH_H; yy++) for (xx = 0; xx < SH_W; xx++) { var o = (yy * SH_W + xx) * 4, up = ((yy - 1) * SH_W + xx) * 4; if (d[o + 3] && !d[up + 3]) { d[o] = 0x5a; d[o + 1] = 0x20; d[o + 2] = 0x50; if (yy + 1 < SH_H) { var dn = ((yy + 1) * SH_W + xx) * 4; d[dn] = 0x26; d[dn + 1] = 0x0c; d[dn + 2] = 0x24; } } }
    x.putImageData(id, 0, 0);
    return q[0];
  }
  function bakeWater(bands, sky, surf) {
    var q = cv(AW, AH), x = q[1];
    x.fillStyle = sky; x.fillRect(0, 0, AW, 22);
    var bh = (AH - 22) / bands.length;
    for (var i = 0; i < bands.length; i++) { x.fillStyle = bands[i]; x.fillRect(0, R(22 + i * bh), AW, R(bh) + 1); if (i) { x.fillStyle = bands[i - 1]; for (var xx = 0; xx < AW; xx += 2) { x.fillRect(xx, R(22 + i * bh), 1, 1); x.fillRect(xx + 1, R(22 + i * bh) + 2, 1, 1); } } }
    // OUR hull: the ship's side above the surface, the belly below it, a keel and a rudder
    for (var hxx = 34; hxx <= 292; hxx++) {
      var k = (hxx - 34) / 258, bow = Math.min(1, k / .2), stern = Math.min(1, (1 - k) / .1), dep = R(40 * Math.pow(bow, .7) * Math.pow(stern, .5));
      var top = R(2 + 6 * Math.pow(Math.abs(k - .5) / .5, 2));
      x.fillStyle = '#2a1518'; x.fillRect(hxx, top, 1, 22 - top); x.fillStyle = '#4a2a26'; x.fillRect(hxx, top, 1, 1);
      if ((hxx - 34) % 30 < 6 && hxx > 60 && hxx < 280) { x.fillStyle = '#0c0608'; x.fillRect(hxx, 11, 1, 4); }
      x.fillStyle = '#0a0408'; x.fillRect(hxx, 22, 1, dep);
      if (dep > 2) { x.fillStyle = surf; x.globalAlpha = .55; x.fillRect(hxx, 22 + dep - 1, 1, 1); x.globalAlpha = 1; x.fillStyle = '#1c0c16'; if (hxx % 2) for (var py = 30; py < 22 + dep - 3; py += 7) x.fillRect(hxx, py, 1, 1); }
    }
    x.fillStyle = '#0a0408'; x.fillRect(272, 26, 8, 30); x.fillRect(110, 61, 110, 2);
    return q[0];
  }
  var WBG = {};

  /* ---------------- particles ---------------- */
  var MOTES = [], FISH = [], SPRAY = [], STARS = [];
  function initParticles() {
    var i;
    for (i = 0; i < 40; i++) MOTES.push({ x: hsh(i * 3 + 1) * AW, y: hsh(i * 3 + 2) * 150, v: 6 + hsh(i * 3 + 3) * 10, ph: hsh(i + 99) * 6.28 });
    for (i = 0; i < 44; i++) FISH.push({ off: i * 7 + hsh(i + 400) * 5, dy: (hsh(i + 500) - .5) * 16, oa: hsh(i + 600) * 6.28, orb: 4 + hsh(i + 700) * 22, sp: .8 + hsh(i + 800) * .6, fx: hsh(i + 900) * 6.28 });
    for (i = 0; i < 14; i++) SPRAY.push({ vx: (hsh(i + 1000) - .5) * 40, vy: -40 - hsh(i + 1100) * 60, c: hsh(i + 1200) < .3 });
    for (i = 0; i < 26; i++) STARS.push({ x: R(hsh(i + 1300) * AW), y: R(hsh(i + 1400) * 46), tw: hsh(i + 1500) * 2000 });
  }

  /* ---------------- the arms (left side; the right side is mirrored) ---------------- */
  var ARMS = [   // base, open (P1,P2,T), closed (P1,P2,T), base radius, curl (rad), emerge window, sink window, close delay
    { b: [16, 128], o: [[8, 70], [14, 30], [34, 14]], c: [[-2, 40], [40, -8], [112, 16]], r: 12, curl: 4.2, em: [300, 800], sk: [4900, 5500], cd: 0 },
    { b: [50, 128], o: [[48, 82], [54, 48], [66, 32]], c: [[34, 66], [70, 22], [118, 50]], r: 9, curl: 3.6, em: [550, 1050], sk: [4600, 5200], cd: 80 },
    { b: [84, 128], o: [[82, 98], [86, 72], [94, 58]], c: [[74, 80], [104, 58], [128, 100]], r: 8, tap: .5, curl: 0.9, em: [800, 1300], sk: [4300, 4900], cd: 160 }
  ];
  function bez(p0, p1, p2, p3, u) { var v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; }
  function lerp2(a, c, k) { return [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k]; }
  function armPts(A, close, sway, mirror, s) {
    var P1 = lerp2(A.o[0], A.c[0], close), P2 = lerp2(A.o[1], A.c[1], close), T = lerp2(A.o[2], A.c[2], close);
    P2 = [P2[0] + sway * Math.sin(s / 640 + A.r), P2[1] + sway * Math.cos(s / 720 + A.r) * .7]; T = [T[0] + sway * 1.3 * Math.sin(s / 560 + A.r * 2), T[1] + sway * Math.cos(s / 610 + A.r)];
    var pts = [], N = 60, i;
    for (i = 0; i <= N; i++) { var u = i / N, p = bez(A.b, P1, P2, T, u); pts.push([p[0], p[1], A.r * (1 - u * (A.tap || .72)) + .4]); }
    // the curl: keep turning inward from the tip's heading
    var a = pts[N], pb = pts[N - 2], ang = Math.atan2(a[1] - pb[1], a[0] - pb[0]), x = a[0], y = a[1], rr = a[2], turn = A.curl * (.35 + .65 * close), n = 22;
    for (i = 1; i <= n; i++) { var k = i / n; ang += turn / n * (0.6 + k); var step = 1.7 * (1 - k * .55); x += Math.cos(ang) * step; y += Math.sin(ang) * step; pts.push([x, y, Math.max(.6, rr * (1 - k))]); }
    if (mirror) for (i = 0; i < pts.length; i++) pts[i][0] = AW - pts[i][0];
    return pts;
  }
  function drawArm(pts, dy, flat, moon, pulse, lit) {
    var i, p, mx = 160, my = moon;
    if (!flat) {
      for (i = 0; i < pts.length; i++) { p = pts[i]; var ddx = mx - p[0], ddy = my - p[1] - dy, l = Math.sqrt(ddx * ddx + ddy * ddy) || 1; dot('#ff2e63', p[0] + 2 * ddx / l, p[1] + dy + 2 * ddy / l, p[2]); }
      for (i = 0; i < pts.length; i++) { p = pts[i]; ddx = mx - p[0]; ddy = my - p[1] - dy; l = Math.sqrt(ddx * ddx + ddy * ddy) || 1; dot('#7a1434', p[0] + ddx / l, p[1] + dy + ddy / l, p[2]); }
    }
    var body = flat || '#0e0309';
    for (i = 0; i < pts.length; i++) { p = pts[i]; dot(body, p[0], p[1] + dy, p[2]); }
    if (!flat) {   // suckers along the underside: pale beads; the kraken's light runs up them to the tip (pulse 0..1), then they stay lit (lit 0..1)
      for (i = 10; i < pts.length - 3; i += 3) { p = pts[i]; var q = pts[Math.min(pts.length - 1, i + 1)], tx = q[0] - p[0], ty = q[1] - p[1], tl = Math.sqrt(tx * tx + ty * ty) || 1, nx = -ty / tl, ny = tx / tl; if (ny < 0) { nx = -nx; ny = -ny; } var rr = Math.max(0, p[2] - 1.5);
        var u = i / pts.length, col = '#7a3a52', big = 0;
        if (pulse > 0 && pulse < 1) { var dd = pulse * 1.1 - u; if (dd >= -.02 && dd < .08) { col = '#ffe0e8'; big = 1; } else if (dd >= .08) col = '#ff2e63'; }
        if (lit > 0) col = '#ff2e63';
        b.fillStyle = col; b.fillRect(R(p[0] + nx * rr - big), R(p[1] + dy + ny * rr - big), 2 + big, 1 + big); }
      // the head of the pulse: a hot bead with a halo, running up the arm
      if (pulse > 0 && pulse < 1) { var hi = Math.min(pts.length - 1, R(pulse * (pts.length - 1))), hp = pts[hi]; dot('#ff2e63', hp[0], hp[1] + dy, 3); dot('#ffe0e8', hp[0], hp[1] + dy, 1); }
    }
  }
  function drawTip(pts, dy, from) {   // the part of an arm that reaches OVER the rail onto the lid (drawn after the chest)
    var tail = pts.slice(from);
    for (var i = 0; i < tail.length; i++) { var p = tail[i]; dot('#ff2e63', p[0], p[1] + dy - 1, p[2]); }
    for (i = 0; i < tail.length; i++) { p = tail[i]; dot('#0e0309', p[0], p[1] + dy, p[2]); }
  }

  /* ---------------- shared deck drawing ---------------- */
  function sky(step) { b.drawImage(BG[step], 0, 0); }
  function sea(P, t, gold) {
    rect(0, HZ, AW, WL + 4 - HZ, P.sea); rect(0, HZ, AW, 1, P.sea2);
    b.fillStyle = gold ? '#ffd06a' : '#3a0c1c';
    for (var i = 0; i < 22; i++) { var x = (i * 47 + (t / (60 + i % 4 * 20) | 0)) % (AW + 20) - 10, y = HZ + 2 + (i * 5) % 14; if (((t / 180 | 0) + i) % 3 === 0) continue; b.fillRect(R(x), y, 3 + i % 4, 1); }
  }
  function chestImg(rung) { return S0.chest('r2d', rung); }
  var CH_X = 160, CH_Y = 174;
  function drawChest(rung, dx, dy, sil) {
    var im = sil || chestImg(rung); if (!im || !im.width) return;
    b.drawImage(im, R(CH_X - im.width / 2 + (dx || 0)), R(CH_Y - im.height + (dy || 0)));
  }
  function glow(name, cx, cy, sc) { var g = IM[name]; if (!g) return; var w = R(g.width * sc), h = R(g.height * sc); b.drawImage(g, R(cx - w / 2), R(cy - h / 2), w, h); }
  function motes(t, col, n, fromY) {
    b.fillStyle = col;
    for (var i = 0; i < n; i++) { var m = MOTES[i], y = ((m.y - t * m.v / 1000) % 150 + 150) % 150 + (fromY || 0), x = m.x + 3 * Math.sin(t / 700 + m.ph); b.globalAlpha = (i % 3 ? .55 : 1); b.fillRect(R(x), R(y), 1, (i % 5 ? 1 : 2)); }
    b.globalAlpha = 1;
  }
  function word(img, y, k) {   // slam: 2x -> 1x in hard steps, then a shine passes once
    if (!img) return;
    var sc = k < 0 ? 0 : k < .05 ? 1.6 : k < .1 ? 1.25 : 1, w = R(img.width * sc), h = R(img.height * sc);
    if (!sc) return;
    b.drawImage(img, R(AW / 2 - w / 2), R(y - h / 2), w, h);
  }
  function shine(img, y, k) {   // a pale diagonal band across the letters, clipped to the word's own pixels
    if (k < 0 || k > 1 || !IM.wordShine) return;
    var x = R(-30 + k * 320);
    var q = IM.shineCv, c = q.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, q.width, q.height); c.drawImage(img, 0, 0);
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#ffe0e8'; c.globalAlpha = 1;
    for (var i = 0; i < 6; i++) c.fillRect(x + i - (AW - img.width) / 2, 0, 1, img.height);
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = '#000'; c.fillRect(x - (AW - img.width) / 2, 0, 6, img.height);
    b.drawImage(q, R(AW / 2 - img.width / 2), R(y - img.height / 2));
  }

  /* ================= SHOT 1: the deck at LEGENDARY, the strain, the resolve ================= */
  function strainDx(t) { var per = t < RESOLVE - 600 ? 90 : t < RESOLVE - 250 ? 60 : 40; return ((t / per) | 0) % 2 ? 1 : -1; }
  function shotDeck(t) {
    var step = 0, sunDrop = 0, P = GOLD, dy = 0;
    if (!STAY && t >= RESOLVE) {   // the sea swallows LEGENDARY's sun in three hard steps; the light goes with it
      var k = t - RESOLVE; step = k < 110 ? 1 : k < 220 ? 2 : 3; sunDrop = k < 110 ? 9 : k < 220 ? 20 : 40;
      P = PALS[step];
      if (k >= 350) { var j = k - 350; dy = j < 50 ? -2 : j < 100 ? -3 : j < 150 ? -1 : j < 200 ? 1 : 0; }   // THUMP: something touched the hull from below
    }
    b.save(); b.translate(0, dy);
    sky(step);
    // the sun, low behind the chest (LEGENDARY's symbol)
    var sy = 104 + sunDrop;
    if (sy - 24 < HZ) {
      b.save(); b.beginPath(); b.rect(0, 0, AW, HZ); b.clip();
      if (step < 3) { glow('glowSun', 160, sy, 1); }
      b.fillStyle = '#ffd23c'; spanDisc(b, 160, sy, 22); b.fillStyle = '#ffe9a0'; spanDisc(b, 158, sy - 2, 16);
      b.restore();
    }
    // stars come out only once the sun is gone
    if (step === 3) { b.fillStyle = '#c8a0b8'; for (var i = 0; i < STARS.length; i++) if (((t + STARS[i].tw) / 400 | 0) % 4) b.fillRect(STARS[i].x, STARS[i].y, 1, 1); }
    sea(P, t, step < 2);
    if (step < 2) { b.fillStyle = '#ffe9a0'; for (i = 0; i < 6; i++) { var w = 26 - i * 4 + ((t / 120 + i) | 0) % 3 * 2; b.fillRect(R(160 - w / 2), HZ + 1 + i * 2, R(w), 1); } }
    if (!STAY && t >= RESOLVE + 350 && t < RESOLVE + 900) {   // the bulge it pushes along the horizon
      var bk = seg(t, RESOLVE + 350, RESOLVE + 900); rect(220 - 260 * bk, HZ + 3, 70, 3, '#05010a', .8); rect(222 - 260 * bk, HZ + 2, 40, 1, '#c8a0b8', .7);
    }
    b.drawImage(FG[step], 0, 0);
    // the chest: gold-lit, trembling through the strain
    var strain = t >= STRAIN && t < RESOLVE, cdx = strain ? strainDx(t) : 0, cdy = t < STRAIN && ((t / 230) | 0) % 2 ? -1 : 0;
    if (STAY && t >= RESOLVE) cdy = t < RESOLVE + 400 ? 1 : 0;
    if (!STAY && t >= RESOLVE + 350 && t < RESOLVE + 550) cdy = -2;
    var gs = 1 + (strain ? .08 * st(seg(t, STRAIN, RESOLVE), 4) : 0);
    if (!(STAY && t >= RESOLVE && t < RESOLVE + 200)) glow('glowGold', CH_X, CH_Y - 34, gs);
    drawChest(5, cdx, cdy);
    if (STAY && t >= RESOLVE) {   // the exhale: a puff out of the lock, the chest settles 1 px
      var pk = t - RESOLVE; b.fillStyle = '#c8b090';
      for (i = 0; i < 8; i++) { var a = pk / 1000; if (a > .9) break; b.globalAlpha = 1 - a / .9; b.fillRect(R(CH_X - 6 + i * 2 + Math.sin(i + a * 8) * 3), R(CH_Y - 40 - a * 30 - (i % 3) * 3), 1 + (i % 2), 1); }
      b.globalAlpha = 1;
    }
    if (step === 0) motes(t, '#ffd23c', 26); else if (step === 1) motes(Math.min(t, RESOLVE), '#c89a3c', 14);
    b.restore();
    // the tier word of the moment
    if (STAY || t < RESOLVE) word(IM.wordLeg, 14, 1);
    else {   // LEGENDARY's word falls into the sea with its sun
      var fk = (t - RESOLVE) / 1000; if (fk < .5) { b.save(); b.translate(0, R(400 * fk * fk + 10 * fk)); word(IM.wordLeg, 14, 1); b.restore(); }
    }
    // a creeping letterbox through the strain (same for every outcome)
    var lb = t >= STRAIN ? R(8 * st(seg(t, STRAIN, RESOLVE), 6)) : 0; if (!STAY && t >= RESOLVE) lb = 8;
    if (lb) { rect(0, 0, AW, lb, '#000'); rect(0, AH - lb, AW, lb, '#000'); }
  }

  /* ================= SHOT 2: UNDER THE HULL (the omen) ================= */
  var W_DUSK = ['#3a2450', '#30204a', '#271a3e', '#1e1432', '#160f26', '#0e0a1a'], W_RED = ['#4c1429', '#3b1021', '#2c0c1a', '#1f0813', '#16050e', '#0e0309'];
  function shadowPos(v) {   // sprite left edge + y; it glides in from the right, slows, stops with its eyes under the keel
    var k = eo(seg(v, 0, 2000)); return [330 - 388 * k, 66];
  }
  function shotUnder(v) {
    var red = v >= 2000;   // the moment its eyes open, the sea itself turns red
    b.drawImage(red ? WBG.red : WBG.dusk, 0, 0);
    // the surface line seen from below
    b.fillStyle = red ? '#ff6a88' : '#ffd06a';
    for (var x = 0; x < AW; x++) { if (x >= 34 && x <= 292) continue; b.fillRect(x, 22 + R(Math.sin(x / 8 + v / 240) + .6 * Math.sin(x / 19 - v / 380)), 1, 1); }
    // the last shafts of the sunken sun: gold, and they go out one by one as the shadow passes beneath them
    var shafts = [20, 70, 300, 312, 250];
    for (var i = 0; i < shafts.length; i++) {
      var sx0 = shafts[i], killAt = 700 + i * 260; if (v > killAt) continue;
      b.fillStyle = '#ffd23c'; b.globalAlpha = .28;
      for (var yy = 23; yy < 150; yy += 2) { var w = 6 + (yy - 23) / 12; for (var xx = 0; xx < w; xx += 2) b.fillRect(R(sx0 + (yy - 23) * .35 + xx + (yy / 2 % 2)), yy, 1, 1); }
      b.globalAlpha = 1;
    }
    // drifting motes
    b.fillStyle = red ? '#ff9ab0' : '#a890c8';
    for (i = 0; i < 30; i++) { var m = MOTES[i]; b.globalAlpha = .35; b.fillRect(R((m.x + v * .004 * (i % 3 + 1)) % AW), R(30 + (m.y * 1.0 + v * .006) % 150), 1, 1); }
    b.globalAlpha = 1;
    // the shadow (deep, translucent; it darkens as it rises)
    var p = shadowPos(v), rise = eio(seg(v, 2700, 3350)), sc = 1 + 2.2 * rise, ax = p[0] + EYEC[0], ay = p[1] + EYEC[1], tx = 160, ty = 52;
    var cx = ax + (tx - ax) * rise, cy = ay + (ty - ay) * rise, fr = (v / 170 | 0) % 4;
    b.globalAlpha = .82 + .18 * rise;
    b.drawImage(IM['shadow' + fr], R(cx - EYEC[0] * sc), R(cy - EYEC[1] * sc), R(SH_W * sc), R(SH_H * sc));
    b.globalAlpha = 1;
    // its eyes: closed until it stops under the keel, then a slit, half, OPEN, looking up; they close as it reaches us
    var ek = v - 2000, open = ek < 0 ? -1 : ek < 90 ? 0 : ek < 180 ? 1 : ek < 260 ? 2 : 3;
    if (v >= 3250) open = v < 3330 ? 1 : v < 3400 ? 0 : -1;
    if (open >= 0) for (i = 0; i < 2; i++) {
      var ex = cx + (EYES[i][0] - EYEC[0]) * sc, ey = cy + (EYES[i][1] - EYEC[1]) * sc, ew = [5, 6, 6, 6][open] * sc, eh = [0, 1, 2, 3][open] * sc;
      if (open === 3 && ek < 600) { b.globalAlpha = .25; b.fillStyle = '#ff2e63'; spanEll(b, ex, ey, ew + 6 * sc, eh + 4 * sc); b.globalAlpha = 1; }
      b.fillStyle = '#3a0614'; spanEll(b, ex, ey, ew + 1, eh + 1);
      b.fillStyle = '#ff2e63'; spanEll(b, ex, ey, ew, eh);
      if (open >= 2) { b.fillStyle = '#12020a'; b.fillRect(R(ex - .6 * sc), R(ey - eh), Math.max(1, R(1.4 * sc)), R(eh * 2) + 1); b.fillStyle = '#ffd0d8'; b.fillRect(R(ex + ew * .4), R(ey - eh * .5), Math.max(1, R(sc * .8)), Math.max(1, R(sc * .8))); }
    }
    // the red shoal: a ribbon from the left; it BALLS UP when the head enters; it is pressed up to the hull; it scatters when the shadow rises
    var head = -10 + 200 * v / 1000, ball = eio(seg(v, 450, 1050)), press = eio(seg(v, 1500, 2100)), flee = seg(v, 2650, 3300);
    var bcx = 150, bcy = 88 - 26 * press;
    for (i = 0; i < FISH.length; i++) {
      var F = FISH[i], rx = head - F.off, ry = 96 + 12 * Math.sin(rx / 40 + v / 500) + F.dy;
      var ang = F.oa + v / (300 + F.orb * 9) * F.sp, rad = F.orb * (1 - .45 * press), ox = bcx + Math.cos(ang) * rad * 1.6, oy = bcy + Math.sin(ang) * rad * .6;
      var fx = rx + (ox - rx) * ball, fy = ry + (oy - ry) * ball, dir = ball > .5 ? (Math.sin(ang) < 0 ? 1 : -1) : 1;
      if (flee > 0) { var fa = Math.atan2(fy - 60, fx - 160) + F.fx * .2, dist = 420 * flee * flee + 30 * flee; fx += Math.cos(fa) * dist; fy += Math.sin(fa) * dist * .6; dir = Math.cos(fa) > 0 ? 1 : -1; }
      if (fx < -6 || fx > AW + 6) continue;
      fishPx(fx, fy, dir, ((v / (ball > .5 ? 70 : 110)) + i) % 2 | 0);
    }
    // black: only the two eyes were left; they shut (the last sign of life), then the cut
    if (v >= 3350) rect(0, 0, AW, AH, '#05010a', v < 3400 ? .7 : 1);
  }
  function fishPx(x, y, dir, f) {
    x = R(x); y = R(y);
    b.fillStyle = '#c8183e'; b.fillRect(x - 3, y, 7, 2); b.fillRect(x - 2, y + 2, 4, 1);
    b.fillStyle = '#ff6a88'; b.fillRect(x - 2, y, 5, 1);
    b.fillStyle = '#7a1434'; b.fillRect(dir > 0 ? x - 4 : x + 4, y + (f ? 0 : 1), 1, 2); b.fillRect(dir > 0 ? x - 5 : x + 5, y + (f ? -1 : 1), 1, 2);
    b.fillStyle = '#ffd0d8'; b.fillRect(dir > 0 ? x + 2 : x - 2, y, 1, 1); b.fillStyle = '#12020a'; b.fillRect(dir > 0 ? x + 2 : x - 2, y + 1, 1, 1);
  }

  /* ================= SHOT 3: THE CROWN OF ARMS (the peak) ================= */
  var TOUCH = 2200, WORD_AT = 2340;
  function shotCrown(s) {
    var moonY = R(146 - 86 * eo(seg(s, 0, 1500)) / 2) * 2 / 2;   // rises in 2-px steps
    moonY = 146 - 2 * R(43 * eo(seg(s, 0, 1500)));
    var mythic = s >= TOUCH + 133, impact = s >= TOUCH && s < TOUCH + 133;
    var close = eio(seg(s, 1300, TOUCH)), sway = s < TOUCH ? 1 : 1.6;
    var shake = s >= TOUCH + 133 && s < TOUCH + 400 ? [2, -2, 1, -1, 0][((s - TOUCH - 133) / 55) | 0] || 0 : 0;
    var arms = [];   // collect geometry once
    for (var i = 0; i < ARMS.length; i++) {
      var A = ARMS[i], em = eo(seg(s, A.em[0], A.em[1])), sk = ei(seg(s, A.sk[0], A.sk[1])), cl = eio(seg(s, 1300 + A.cd, TOUCH)) * (1 - .7 * eio(seg(s, A.sk[0] - 450, A.sk[0] + 100)));   // they let go (open) before they sink
      if (em <= 0) continue;
      var off = (1 - em) * 150 + sk * 170;
      if (off > 165) continue;
      arms.push({ L: armPts(A, cl, sway, false, s), Rr: armPts(A, cl, sway, true, s + 333), off: off, i: i, cl: cl, pulse: seg(s, 1300 + A.cd, TOUCH), lit: s >= TOUCH ? 1 - st(seg(s, TOUCH + 1400, TOUCH + 2000), 3) : 0 });
    }
    if (impact) {   // two impact frames: crimson field + black shapes, then black field + crimson shapes
      var first = s < TOUCH + 66, fieldC = first ? '#ff2e63' : '#12020a', shapeC = first ? '#12020a' : '#ff2e63';
      rect(0, 0, AW, AH, fieldC);
      b.save(); b.beginPath(); b.rect(0, 0, AW, WL); b.clip();
      for (i = 0; i < arms.length; i++) { drawArm(arms[i].L, arms[i].off, shapeC, moonY); drawArm(arms[i].Rr, arms[i].off, shapeC, moonY); }
      b.restore();
      rect(0, 128, AW, 2, shapeC);
      drawChest(6, first ? 3 : -2, 0, first ? IM.silBlack6 : IM.silRed6);
      return;
    }
    b.save(); b.translate(shake, 0);
    sky(3);
    b.fillStyle = '#c8a0b8'; for (i = 0; i < STARS.length; i++) if (((s + STARS[i].tw) / 400 | 0) % 4) b.fillRect(STARS[i].x, STARS[i].y, 1, 1);
    // the red moon climbs out of the sea where the sun went down
    b.save(); b.beginPath(); b.rect(-4, 0, AW + 8, HZ); b.clip();
    glow('glowHaze', 160, moonY + 10, 1); glow('glowMoon', 160, moonY, mythic ? 1.15 + .05 * (((s / 300) | 0) % 2) : 1);
    b.fillStyle = '#7a1434'; spanDisc(b, 160, moonY, 31);
    b.fillStyle = '#ff2e63'; spanDisc(b, 160, moonY, 30);
    b.fillStyle = '#ff6a88'; spanDisc(b, 155, moonY - 5, 22);
    b.fillStyle = '#e0284e'; spanDisc(b, 168, moonY + 6, 6); spanDisc(b, 150, moonY + 12, 4); spanDisc(b, 172, moonY - 12, 3);
    b.fillStyle = '#ffb0c4'; for (var a = 0; a < 40; a++) { var an = Math.PI * (1.05 + a / 40 * .55); b.fillRect(R(160 + Math.cos(an) * 29), R(moonY + Math.sin(an) * 29), 1, 1); }
    b.restore();
    // the sea: black, the moon's red road on it
    rect(0, HZ, AW, WL + 4 - HZ, NIGHT.sea); rect(0, HZ, AW, 1, NIGHT.sea2);
    if (moonY < HZ + 20) {
      for (var yy = HZ + 1; yy < WL + 2; yy += 2) { var w = 18 + (yy - HZ) * 1.6 + 4 * Math.sin(yy + s / 200), ph = ((s / 160 | 0) + yy) % 3; b.fillStyle = ph ? '#ff2e63' : '#7a1434'; b.fillRect(R(160 - w / 2 + ph * 3), yy, R(w * .4), 1); b.fillRect(R(160 + w * .1 - ph * 2), yy, R(w * .35), 1); }
    }
    // the arms (behind the rail; clipped at the waterline so they rise OUT of the sea)
    b.save(); b.beginPath(); b.rect(-4, 0, AW + 8, WL); b.clip();
    for (i = 0; i < arms.length; i++) { drawArm(arms[i].L, arms[i].off, null, moonY, arms[i].pulse, arms[i].lit); drawArm(arms[i].Rr, arms[i].off, null, moonY, arms[i].pulse, arms[i].lit); }
    b.restore();
    // foam where each arm breaks the surface (in) and where it goes down (out)
    for (i = 0; i < ARMS.length; i++) { splash(ARMS[i].b[0], s - ARMS[i].em[0], 1); splash(AW - ARMS[i].b[0], s - ARMS[i].em[0] - 40, 1); ring(ARMS[i].b[0], s - ARMS[i].sk[1] + 150); ring(AW - ARMS[i].b[0], s - ARMS[i].sk[1] + 120); }
    b.drawImage(FG[3], 0, 0);
    // the chest: still gold (LEGENDARY) inside the closing crown; the gold is squeezed; the touch makes it MYTHICAL
    var strain = s >= 1600 && s < TOUCH, cdx = strain ? (((s / (s < 1950 ? 70 : 40)) | 0) % 2 ? 1 : -1) : 0;
    if (!mythic) glow('glowGold', CH_X, CH_Y - 34, 1 - .25 * st(close, 4));
    else glow('glowRed', CH_X, CH_Y - 34, 1.1 + .06 * (((s / 260) | 0) % 2));
    drawChest(mythic ? 6 : 5, cdx, 0);
    for (i = 0; i < arms.length; i++) if (arms[i].i === 2 && arms[i].cl > .6 && arms[i].off < 1) { var n0 = arms[i].L.length - 30; drawTip(arms[i].L, arms[i].off, n0); drawTip(arms[i].Rr, arms[i].off, n0); }
    // red light running down the rail from the moon after the touch
    if (mythic) { motes(s, '#ff2e63', 28, 0); b.fillStyle = '#ff8fa8'; for (i = 0; i < 10; i++) { var mm = MOTES[i + 20]; var my = 160 - ((s - TOUCH) * (.02 + i * .003)) % 120; b.fillRect(R(CH_X - 30 + i * 6 + Math.sin(s / 400 + i) * 2), R(my), 1, 1); } }
    // a delayed shockwave ring along the deck after the touch
    if (s >= TOUCH + 133 && s < TOUCH + 700) { var rk = seg(s, TOUCH + 133, TOUCH + 700), rw = R(40 + 200 * eo(rk)); b.fillStyle = '#ffb0c4'; b.globalAlpha = 1 - rk; for (var xx = -rw; xx <= rw; xx += 2) b.fillRect(R(CH_X + xx), R(CH_Y + 1 - Math.sqrt(Math.max(0, 1 - (xx * xx) / (rw * rw))) * 5), 2, 1); b.globalAlpha = 1; }
    b.restore();
    if (s >= WORD_AT) { word(IM.wordMyth, 14, (s - WORD_AT) / 1000); shine(IM.wordMyth, 14, seg(s, WORD_AT + 350, WORD_AT + 900)); }
  }
  function splash(x, a, big) {
    if (a < 0 || a > 900) return; var k = a / 1000;
    for (var i = 0; i < SPRAY.length; i++) { var p = SPRAY[i], px = x + p.vx * k, py = WL - 2 + p.vy * k + 160 * k * k; if (py > WL) continue; b.fillStyle = p.c ? '#ff8fa8' : '#f0e0e6'; b.globalAlpha = 1 - k; b.fillRect(R(px), R(py), 1 + (i % 3 === 0 ? 1 : 0), 1); }
    b.globalAlpha = 1; if (a < 300) { b.fillStyle = '#f0e0e6'; b.fillRect(R(x - 8 - a / 30), WL - 1, R(16 + a / 15), 1); }
  }
  function ring(x, a) {
    if (a < 0 || a > 1100) return; var k = a / 1100, w = R(6 + 40 * eo(k)); b.fillStyle = '#f0e0e6'; b.globalAlpha = .8 * (1 - k);
    for (var xx = -w; xx <= w; xx += 2) b.fillRect(R(x + xx), WL - 1 - (Math.abs(xx) > w - 4 ? 0 : 1), 1, 1); b.globalAlpha = 1;
  }

  var PALS = [];
  window.PIECE = {
    dur: DUR,
    init: function (S) {
      S0 = S;
      PALS = [GOLD, palMix(.35), palMix(.7), NIGHT];
      for (var i = 0; i < 4; i++) { BG.push(bakeSky(PALS[i])); FG.push(bakeFG(PALS[i], i === 3)); }
      IM.glowGold = bakeGlow('#ffd23c', 62, 44); IM.glowRed = bakeGlow('#ff2e63', 66, 48); IM.glowSun = bakeGlow('#ffe9a0', 60, 40); IM.glowMoon = bakeGlow('#84163c', 58, 58); IM.glowHaze = bakeGlow('#3e0c28', 150, 90);
      IM.wordLeg = bakeWord('LEGENDARY', 22, ['#fff0a0', '#ffd23c', '#c88a1c'], '#2a1400');
      IM.wordMyth = bakeWord('MYTHICAL', 26, ['#ffd0dc', '#ff2e63', '#b0143c'], '#12020a');
      IM.wordShine = true; IM.shineCv = cv(IM.wordMyth.width, IM.wordMyth.height)[0];
      for (i = 0; i < 4; i++) IM['shadow' + i] = bakeShadow(i);
      WBG.dusk = bakeWater(W_DUSK, '#1a0c22', '#6a4a7a'); WBG.red = bakeWater(W_RED, '#1c0610', '#7a2040');
      IM.silBlack6 = silhouette(S.chest('r2d', 6), '#12020a'); IM.silRed6 = silhouette(S.chest('r2d', 6), '#ff2e63');
      initParticles();
    },
    draw: function (ctx, t, S) {
      b = S.shot(K);
      if (!BG.length) return;
      if (STAY || t < CUT_UNDER) shotDeck(t);
      else if (t < CUT_UP) shotUnder(t - CUT_UNDER);
      else shotCrown(t - CUT_UP);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S.W, S.H);
      S.present(ctx, K);
    }
  };
})();
