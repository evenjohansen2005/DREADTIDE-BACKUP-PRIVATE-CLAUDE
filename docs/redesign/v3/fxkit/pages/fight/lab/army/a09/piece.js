/* a09 LEGENDARY: "THE ASCENSION" (army round 1, Opus 5.5 soldier a09, 2026-12-16).
   The first tier where the camera LEAVES THE DECK. The seal snaps, we see the captain's face lit gold from below,
   the sky closes and tears open, a beam of light comes down, lifts the chest up through the clouds into a golden dawn
   above the clouds, where it is crowned and given wings under a halo; LEGENDARY is written; then it dives back down
   and lands on a deck that is now in golden hour, with coins raining from heaven.
   All procedural art is baked once at art resolution with hard alpha (no AA), effects are drawn on low-res canvases
   (FX2 = 2 screen px per art px like the deck, FX4 = 4 screen px per art px like the chest) and scaled up unsmoothed. */
(function () {
  'use strict';
  var W = 1280, H = 720, PAN = 760;                 // PAN: how far the camera tilts up (screen px, multiple of 4)
  var GOLD = '#FFD23C', CREAM = '#FFF1B8', DGOLD = '#D9962B', OUT = '#3a1a06', PURPLE = '#B060FF';
  var T = {                                          // the beat sheet (ms)
    strain: 450, snap: 1000, react: 1067, tears: 1700, back: 2250, clouds: 2250, seam: 2650, beam: 3000,
    liftEnd: 3350, ascEnd: 4750, halo: 4750, wings: 5050, crown: 5450, crowned: 6050, word: 6120,
    dive: 7800, land: 8400, end: 10700, dur: 11200
  };
  var A = {}, rnd;
  function seed(s) { rnd = function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return c; }
  /* bake: draw with fn at art res, then make alpha hard (0/255) and optionally add a 1 px dark outline */
  function bake(w, h, fn, outline) {
    var c = mk(w, h), x = c.getContext('2d'); fn(x);
    var d = x.getImageData(0, 0, w, h), p = d.data, i;
    for (i = 3; i < p.length; i += 4) p[i] = p[i] > 110 ? 255 : 0;
    if (outline) {
      var o = new Uint8ClampedArray(p), rgb = hex(outline);
      for (var y = 0; y < h; y++) for (var X = 0; X < w; X++) {
        var k = (y * w + X) * 4; if (p[k + 3]) continue;
        var n = (X > 0 && p[k - 1]) || (X < w - 1 && p[k + 7]) || (y > 0 && p[k - w * 4 + 3]) || (y < h - 1 && p[k + w * 4 + 3]);
        if (n) { o[k] = rgb[0]; o[k + 1] = rgb[1]; o[k + 2] = rgb[2]; o[k + 3] = 255; }
      }
      d.data.set(o);
    }
    x.putImageData(d, 0, 0); return c;
  }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function silhouette(im, col) { var c = mk(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, im.width, im.height); return c; }
  function dilate(im, r, col) { var c = mk(im.width + r * 2, im.height + r * 2), x = c.getContext('2d'), s = silhouette(im, col); for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + 1) x.drawImage(s, r + dx, r + dy); return c; }
  /* hard-pixel triangle by scanlines (no anti-aliasing) */
  function tri(x, ax, ay, bx, by, cx, cy) {
    var y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(x.canvas.height - 1, Math.ceil(Math.max(ay, by, cy)));
    var P = [[ax, ay, bx, by], [bx, by, cx, cy], [cx, cy, ax, ay]];
    for (var y = y0; y <= y1; y++) {
      var yy = y + 0.5, lo = 1e9, hi = -1e9;
      for (var i = 0; i < 3; i++) { var e = P[i]; if ((e[1] <= yy && e[3] > yy) || (e[3] <= yy && e[1] > yy)) { var xx = e[0] + (yy - e[1]) * (e[2] - e[0]) / (e[3] - e[1]); if (xx < lo) lo = xx; if (xx > hi) hi = xx; } }
      if (hi > lo) x.rect(Math.round(lo), y, Math.round(hi) - Math.round(lo), 1);
    }
  }
  function ellipseRows(x, cx, cy, rx, ry) { for (var y = -ry; y <= ry; y++) { var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); if (w > 0) x.rect(cx - w, cy + y, w * 2, 1); } }
  var E = {
    out: function (k) { return 1 - Math.pow(1 - k, 3); }, in: function (k) { return k * k * k; },
    io: function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
    back: function (k) { var s = 2.2; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); }
  };
  function seg(t, a, b) { var v = (t - a) / (b - a); return v < 0 ? 0 : v > 1 ? 1 : v; }
  function q(v, n) { return Math.round(v / n) * n; }

  function init(S) {
    seed(7);
    A.FX4 = mk(320, 180); A.FX2 = mk(640, 360); A.FX6 = mk(214, 120);
    A.c4 = S.chest('r2a', 4); A.c5 = S.chest('r2a', 5);
    A.sil4 = silhouette(A.c4, '#1a0f05'); A.sil5 = silhouette(A.c5, '#1a0f05');
    A.gsil4 = silhouette(A.c4, GOLD); A.gsil5 = silhouette(A.c5, GOLD);
    A.aura4 = dilate(A.c4, 2, PURPLE); A.aura5 = dilate(A.c5, 2, GOLD);
    A.bust = new Image(); A.bust.src = '../../revealkit-art/busts/busts_captain.png';
    /* heaven backdrop: 320 x 360 art (x4 = 1280 x 1440), gold at the top, night at the bottom, dithered seams */
    var bands = ['#FFD36E', '#FBBE5E', '#F4A456', '#EA8A55', '#D87058', '#BC5A60', '#964866', '#6E3A68', '#4A2C5E', '#33234E', '#2A1E44'];
    A.heaven = bake(320, 360, function (x) {
      var bh = 360 / bands.length;
      for (var i = 0; i < bands.length; i++) {
        x.fillStyle = bands[i]; x.fillRect(0, Math.round(i * bh), 320, Math.ceil(bh) + 1);
        if (i < bands.length - 1) { x.fillStyle = bands[i + 1]; for (var r = 0; r < 4; r++) for (var X = (r % 2); X < 320; X += 2) if (r > 1 || X % 4 < 2) x.fillRect(X, Math.round((i + 1) * bh) - 4 + r, 1, 1); }
      }
      x.fillStyle = 'rgba(255,248,214,1)'; for (var s = 0; s < 70; s++) { var sx = Math.floor(rnd() * 320), sy = Math.floor(rnd() * 140); x.fillRect(sx, sy, 1, 1); }
    });
    /* cloud bank: two halves so it can part. art 170 x 40 each (x4). dusk palette and a gold-lit palette */
    function cloudHalf(flip, pal) {
      seed(flip ? 31 : 17);
      return bake(176, 44, function (x) {
        var puffs = []; for (var i = 0; i < 26; i++) puffs.push([rnd() * 176, 14 + rnd() * 16, 8 + rnd() * 12]);
        puffs.push([flip ? 12 : 164, 24, 13]); puffs.push([flip ? 22 : 154, 18, 11]);
        x.fillStyle = pal[2]; x.beginPath(); puffs.forEach(function (p) { ellipseRows(x, Math.round(p[0]), Math.round(p[1]) + 2, Math.round(p[2] * 1.3), Math.round(p[2] * .8)); }); x.rect(flip ? 12 : 0, 30, 164, 14); x.fill();
        x.fillStyle = pal[1]; x.beginPath(); puffs.forEach(function (p) { ellipseRows(x, Math.round(p[0]), Math.round(p[1]), Math.round(p[2] * 1.2), Math.round(p[2] * .7)); }); x.fill();
        x.fillStyle = pal[0]; x.beginPath(); puffs.forEach(function (p) { ellipseRows(x, Math.round(p[0]) - 2, Math.round(p[1]) - 3, Math.round(p[2] * .8), Math.round(p[2] * .4)); }); x.fill();
      }, pal[3]);
    }
    var dusk = ['#7A5A8C', '#55407A', '#3A2C5C', '#1E1630'], lit = ['#FFF1B8', '#FFC86A', '#D98A52', '#4A2414'];
    A.cloudL = cloudHalf(false, dusk); A.cloudR = cloudHalf(true, dusk); A.cloudLg = cloudHalf(false, lit); A.cloudRg = cloudHalf(true, lit);
    /* wisps: closed little gold-lit clouds for the climb (5 shapes) */
    A.wisps = [0, 1, 2, 3, 4].map(function (n) {
      seed(200 + n);
      return bake(56, 26, function (x) {
        var P = []; for (var i = 0; i < 5; i++) P.push([10 + i * 9 + rnd() * 4, 13 + rnd() * 4 - (i === 2 ? 4 : 0), 6 + rnd() * 5]);
        [['#D98A52', 2, 1], ['#FFC86A', 0, 1], ['#FFF1B8', -2, .6]].forEach(function (L) { x.fillStyle = L[0]; x.beginPath(); P.forEach(function (p) { ellipseRows(x, Math.round(p[0]) + (L[1] < 0 ? -1 : 0), Math.round(p[1]) + L[1], Math.round(p[2] * 1.2 * L[2]), Math.round(p[2] * .75 * L[2])); }); x.fill(); });
      }, '#4A2414');
    });
    /* heaven cloud floor (gold-lit tops, seen from above the clouds) */
    seed(99);
    A.floor = bake(320, 60, function (x) {
      var pal = ['#FFE7A6', '#F9C46E', '#E8955A', '#C46A5C'];
      for (var L = 3; L >= 0; L--) { x.fillStyle = pal[L]; x.beginPath(); for (var i = 0; i < 30; i++) { var cx = (i * 11 + rnd() * 8) % 336 - 8, cy = 12 + L * 2 + rnd() * 8; ellipseRows(x, Math.round(cx), Math.round(cy + (3 - L) * 3), Math.round(12 + rnd() * 12 - L), Math.round(7 + rnd() * 5)); } x.rect(0, 24 + L * 4, 320, 40); x.fill(); }
    });
    /* coin: 4 spin frames, 8 x 8 art */
    A.coins = [7, 5, 2, 5].map(function (w, i) {
      return bake(9, 9, function (x) { x.fillStyle = '#C88A1E'; x.beginPath(); ellipseRows(x, 4, 4, Math.max(1, (w / 2) | 0) + (w > 2 ? 0 : 0), 4); if (w <= 2) x.rect(4, 0, 1, 9); x.fill(); x.fillStyle = GOLD; x.beginPath(); if (w > 2) ellipseRows(x, 4, 4, Math.max(1, (w / 2 | 0) - 1), 3); x.fill(); x.fillStyle = '#FFF0A0'; if (w > 2) x.fillRect(3, 2, 1, 2); }, OUT);
    });
    /* crown: 24 x 18 art */
    A.crown = bake(26, 20, function (x) {
      x.fillStyle = DGOLD; x.fillRect(2, 12, 22, 6);
      x.beginPath(); tri(x, 2, 13, 4, 3, 8, 13); tri(x, 7, 13, 13, 0, 19, 13); tri(x, 18, 13, 22, 3, 24, 13); x.fill();
      x.fillStyle = GOLD; x.fillRect(3, 12, 20, 4); x.beginPath(); tri(x, 3, 13, 4, 5, 7, 13); tri(x, 9, 13, 13, 2, 17, 13); tri(x, 19, 13, 22, 5, 23, 13); x.fill();
      x.fillStyle = CREAM; x.fillRect(4, 12, 18, 1); x.fillRect(12, 4, 1, 6);
      x.fillStyle = '#FF2E63'; x.fillRect(12, 13, 2, 2); x.fillStyle = '#4AA0FF'; x.fillRect(6, 13, 2, 2); x.fillStyle = '#5CE06A'; x.fillRect(18, 13, 2, 2);
      x.fillStyle = CREAM; x.fillRect(4, 3, 1, 1); x.fillRect(22, 3, 1, 1); x.fillRect(13, 0, 1, 1);
    }, OUT);
    /* wings: right wing, 4 frames (folded .. open), 40 x 34 art; left = mirrored */
    A.wings = [0, .4, .75, 1].map(function (o) {
      return bake(60, 56, function (x) {
        var rx = 4, ry = 30, rot = (1 - o) * 1.35;            // folded = swung down against the chest side
        function P(px, py) { var dx = px - rx, dy = py - ry; return [rx + dx * Math.cos(rot) - dy * Math.sin(rot), ry + dx * Math.sin(rot) + dy * Math.cos(rot)]; }
        var span = 30 + 22 * o;
        function edge(f) { return P(rx + f * span, ry - f * (14 + 14 * o) - Math.sin(f * 3) * 6); }
        /* feathers, back (long, outer) to front */
        for (var i = 7; i >= 0; i--) {
          var f = .25 + i * .105, e = edge(Math.min(1, f)), len = 8 + i * 2.6, ang = 1.25 - i * .13 + rot;
          var tx = e[0] + Math.cos(ang) * len, ty = e[1] + Math.sin(ang) * len, nx = -Math.sin(ang) * 3.2, ny = Math.cos(ang) * 3.2;
          x.fillStyle = i % 2 ? DGOLD : '#F2B640'; x.beginPath(); tri(x, e[0] + nx, e[1] + ny, e[0] - nx, e[1] - ny, tx + nx * .6, ty + ny * .6); tri(x, e[0] - nx, e[1] - ny, tx - nx * .6, ty - ny * .6, tx + nx * .6, ty + ny * .6); ellipseRows(x, Math.round(tx), Math.round(ty), 3, 3); x.fill();
          x.fillStyle = CREAM; x.fillRect(Math.round(tx - Math.cos(ang) * 2), Math.round(ty - Math.sin(ang) * 2), 1, 1);
        }
        /* the arm / coverts: a thick gold band along the leading edge */
        x.fillStyle = GOLD; x.beginPath();
        for (var k = 0; k <= 20; k++) { var e2 = edge(k / 20); ellipseRows(x, Math.round(e2[0]), Math.round(e2[1]) + 2, Math.max(2, Math.round(5 - k * .15)), Math.max(2, Math.round(4 - k * .1))); }
        x.fill();
        x.fillStyle = CREAM; for (var k2 = 0; k2 <= 20; k2++) { var e3 = edge(k2 / 20); x.fillRect(Math.round(e3[0]), Math.round(e3[1]), 2, 1); }
      }, OUT);
    });
    /* gold cracks across the chest front (art px relative to rung-4 sprite) */
    seed(5); A.cracks = [];
    for (var k = 0; k < 6; k++) { var cx = 35, cy = 34, a = rnd() * 6.28; for (var s = 0; s < 22; s++) { a += (rnd() - .5) * 1.1; cx += Math.cos(a) * 1.3; cy += Math.sin(a) * 1.1; if (cx < 3 || cx > 68 || cy < 12 || cy > 55) break; A.cracks.push([Math.round(cx), Math.round(cy), s]); } }
    /* particles */
    seed(11); A.motes = []; for (var m = 0; m < 70; m++) A.motes.push({ x: rnd(), y: rnd(), v: .3 + rnd() * .9, c: rnd() < .35 ? CREAM : GOLD, s: rnd() < .2 ? 2 : 1, ph: rnd() * 1000 });
    seed(23); A.rain = []; for (var r = 0; r < 34; r++) A.rain.push({ x: 120 + rnd() * 1040, t0: T.land + 120 + rnd() * 1300, v: .55 + rnd() * .35, floor: 560 + rnd() * 130, f: Math.floor(rnd() * 4), sp: 60 + rnd() * 60 });
    seed(41); A.puffs = []; for (var p = 0; p < 26; p++) A.puffs.push({ a: rnd() * 6.28, v: 120 + rnd() * 260, r: 3 + rnd() * 5 });
    A.ring = {};
  }
  function ringPx(R) {
    if (A.ring[R]) return A.ring[R]; var L = [];
    for (var y = -R - 2; y <= R + 2; y++) for (var x = -R - 2; x <= R + 2; x++) { var d = Math.sqrt(x * x + y * y); if (Math.abs(d - R) < 1.6) L.push([x, y, Math.atan2(y, x)]); }
    return (A.ring[R] = L);
  }

  /* ------------------------------------------------------------------------------------------------ */
  function draw(c, t, S) {
    if (!A.FX4) init(S);
    var f4 = A.FX4.getContext('2d'), f2 = A.FX2.getContext('2d');
    f4.clearRect(0, 0, 320, 180); f2.clearRect(0, 0, 640, 360);
    /* camera */
    var camY = 0;
    if (t >= T.liftEnd && t < T.dive) camY = PAN * E.io(seg(t, T.liftEnd - 100, T.ascEnd));
    if (t >= T.dive) camY = PAN * (1 - E.in(seg(t, T.dive, T.land)));
    camY = q(camY, 4);
    /* shake (whole 4 px steps, directional) */
    var sx = 0, sy = 0;
    function kick(t0, amp, dur) { var k = seg(t, t0, t0 + dur); if (t >= t0 && k < 1) { var a = amp * (1 - k); sy += q(Math.sin(k * 40) * a, 4); sx += q(Math.cos(k * 31) * a * .5, 4); } }
    kick(T.beam, 8, 220); kick(T.crowned, 12, 380); kick(T.land, 20, 520);
    /* chest world position (bottom centre, deck coordinates) */
    var chestX = 640, chestY, bob = 0;
    if (t < T.beam) { bob = q(Math.sin(t / 380) * 6, 4); chestY = 584 + bob; }
    else if (t < T.liftEnd) chestY = 584 - q(48 * E.out(seg(t, T.beam, T.liftEnd)), 4);
    else if (t < T.dive) { var k = E.io(seg(t, T.liftEnd - 100, T.ascEnd + 120)); chestY = (536 - k * (536 + 260)); chestY += q(Math.sin(t / 420) * 6, 4) * seg(t, T.ascEnd, T.ascEnd + 300); }
    else chestY = -260 + (860 * E.in(seg(t, T.dive, T.land)));
    if (t >= T.land) chestY = 600;
    chestY = q(chestY, 4);
    var scY = chestY + camY;                         // chest bottom on screen
    var crowned = t >= T.crowned, landed = t >= T.land;
    var img = crowned ? A.c5 : A.c4;

    c.fillStyle = camY > 0 ? '#C46A5C' : '#3a2416'; c.fillRect(0, 0, W, H);   // under the shake: no black edges
    c.save(); c.translate(sx, sy);
    /* 1. heaven backdrop (parallax .6) */
    if (camY > 0) { c.fillStyle = '#FFD36E'; c.fillRect(-20, -20, W + 40, camY + 40); c.drawImage(A.heaven, 0, 0, 320, 360, 0, q(-456 + camY * .6, 4), 1280, 1440); }
    /* 2. the deck */
    if (camY < H) {
      S.drawDeck(c, { dy: camY });
      var dark = t < T.back ? 0.28 * seg(t, T.strain, T.snap) : (landed ? 0 : 0.3);
      if (dark > 0) { c.globalAlpha = dark; c.fillStyle = '#120a24'; c.fillRect(0, camY, W, H); c.globalAlpha = 1; }
      if (landed) {                                  // golden hour: the deck is warmed for good
        var g = E.out(seg(t, T.land, T.land + 900));
        c.globalCompositeOperation = 'overlay'; c.globalAlpha = .55 * g; c.fillStyle = '#FFB040'; c.fillRect(0, camY, W, H);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
    }
    /* 3. light pool on the deck under the chest */
    if (camY < H) {
      var pool = t < T.snap ? .25 + .1 * Math.sin(t / 120) : t < T.beam ? .35 : landed ? .45 * (1 - .4 * seg(t, T.land + 1500, T.end)) : .6;
      var pc = t < T.back ? '#B060FF' : GOLD;
      f2.globalAlpha = pool; f2.fillStyle = pc; f2.beginPath(); ellipseRows(f2, 320, Math.round((604 + camY) / 2), landed ? 76 : 56, landed ? 12 : 9); f2.fill(); f2.globalAlpha = 1;
    }
    /* 4. god rays fanning down from the cloud seam (deck view) */
    var seamOpen = E.out(seg(t, T.seam, T.beam));
    if (t >= T.seam && t < T.dive) {
      var aRay = .16 * seamOpen * (1 - seg(t, T.ascEnd - 400, T.ascEnd + 200));
      if (aRay > 0) {
        var oy = Math.round((40 + camY) / 2);
        for (var i = -4; i <= 4; i++) { f2.globalAlpha = aRay * (i % 2 ? 1 : .6); f2.fillStyle = i % 2 ? GOLD : CREAM; f2.beginPath(); var spread = 46 * seamOpen; tri(f2, 320 + i * 3, oy, 320 + i * spread - 18 + Math.sin(t / 900 + i) * 4, 360, 320 + i * spread + 18 + Math.sin(t / 900 + i) * 4, 360); f2.fill(); }
        f2.globalAlpha = 1;
      }
    }
    /* 5. the deck-level FX layer */
    c.drawImage(A.FX2, 0, 0, 640, 360, 0, 0, W, H);

    /* 6. heaven: floor of clouds, rays and halo behind the chest */
    var hcY = -260 + camY - 170;                     // halo centre on screen (chest centre in heaven)
    if (camY > 120) {
      c.drawImage(A.floor, 0, 0, 320, 60, 0, q(-196 + camY, 4), 1280, 240);
    }
    var haloK = t < T.halo ? 0 : t < T.dive ? E.back(seg(t, T.halo, T.halo + 420)) : 1 - seg(t, T.dive, T.dive + 250);
    if (haloK > 0 && hcY > -200) {
      var acx = 160, acy = Math.round(hcY / 4);
      /* rotating rays from the halo */
      f4.globalAlpha = .22 * Math.min(1, haloK); f4.beginPath();
      for (var r = 0; r < 14; r++) { var a0 = r / 14 * 6.283 + t / 2400; tri(f4, acx, acy, acx + Math.cos(a0) * 260, acy + Math.sin(a0) * 260, acx + Math.cos(a0 + .12) * 260, acy + Math.sin(a0 + .12) * 260); }
      f4.fillStyle = CREAM; f4.fill(); f4.globalAlpha = 1;
      var R = Math.max(2, Math.round(62 * haloK)), ph = t / 1800;
      [[.9, .22, '#FFE7A6'], [.66, .3, CREAM], [.44, .4, '#FFF8DC']].forEach(function (d) { f4.globalAlpha = d[1]; f4.fillStyle = d[2]; f4.beginPath(); var rr = Math.max(1, Math.round(R * d[0])); ellipseRows(f4, acx, acy, rr, rr); f4.fill(); });
      f4.globalAlpha = 1;
      var L = ringPx(R), Lb = ringPx(Math.max(2, Math.round(R * .86)));
      f4.beginPath(); f4.fillStyle = GOLD; L.forEach(function (p) { if (((p[2] / 6.283 * 16 + ph) % 1 + 1) % 1 < .62) f4.rect(acx + p[0], acy + p[1], 1, 1); }); f4.fill();
      f4.beginPath(); f4.fillStyle = CREAM; L.forEach(function (p) { if (((p[2] / 6.283 * 16 + ph) % 1 + 1) % 1 >= .62) f4.rect(acx + p[0], acy + p[1], 1, 1); }); f4.fill();
      f4.beginPath(); f4.fillStyle = DGOLD; f4.globalAlpha = .8; Lb.forEach(function (p) { if (((p[2] / 6.283 * 32 - ph * 2) % 1 + 1) % 1 < .3) f4.rect(acx + p[0], acy + p[1], 1, 1); }); f4.fill(); f4.globalAlpha = 1;
      /* 8 star-gems on the halo */
      for (var g8 = 0; g8 < 8; g8++) { var ag = g8 / 8 * 6.283 - ph * .7, gx = Math.round(acx + Math.cos(ag) * R), gy = Math.round(acy + Math.sin(ag) * R); f4.fillStyle = OUT; f4.fillRect(gx - 2, gy - 1, 5, 3); f4.fillRect(gx - 1, gy - 2, 3, 5); f4.fillStyle = g8 % 2 ? CREAM : GOLD; f4.fillRect(gx - 1, gy, 3, 1); f4.fillRect(gx, gy - 1, 1, 3); }
    }
    /* 7. the beam */
    var beamOn = t >= T.beam && t < T.land + 2400;
    if (beamOn) {
      var bw = t < T.beam + 70 ? 2 + Math.round(seg(t, T.beam, T.beam + 70) * 10) : 10;
      if (t > T.land) bw = Math.max(0, Math.round(10 - 9 * E.out(seg(t, T.land, T.land + 2300))));
      if (t > T.liftEnd && t < T.dive) bw = Math.round(10 + 1 * Math.sin(t / 70));
      var bottom = Math.round(Math.min(180, (scY + 8) / 4));
      if (t >= T.dive && t < T.land) bottom = 180;
      if (bw > 0) {
        f4.globalAlpha = .45; f4.fillStyle = '#F0A030'; f4.fillRect(160 - bw - 3, 0, (bw + 3) * 2, bottom);
        f4.globalAlpha = .85; f4.fillStyle = GOLD; f4.fillRect(160 - bw, 0, bw * 2, bottom);
        f4.globalAlpha = 1; f4.fillStyle = CREAM; var cw = Math.max(1, bw - 4 + ((t / 66 | 0) % 2)); f4.fillRect(160 - cw, 0, cw * 2, bottom);
        /* light running up the beam during the lift/ascent */
        if (t < T.dive) { f4.fillStyle = '#FFFBE6'; for (var u = 0; u < 5; u++) { var uy = Math.round(bottom - ((t / 4 + u * 40) % 200)); if (uy > 0) f4.fillRect(160 - cw + 1, uy, cw * 2 - 2, 3); } }
      }
      /* impact ring where the beam first hits the deck */
      var hk = seg(t, T.beam, T.beam + 500);
      if (hk > 0 && hk < 1) { f4.globalAlpha = 1 - hk; f4.fillStyle = CREAM; f4.beginPath(); var rr = Math.round(10 + hk * 70); ellipseRows(f4, 160, Math.round((604 + camY) / 4), rr, Math.max(1, Math.round(rr / 6))); ellipseRows(f4, 160, Math.round((604 + camY) / 4), rr - 2, Math.max(1, Math.round(rr / 6) - 1)); f4.fill(); f4.globalAlpha = 1; }
    }
    /* 8. ascension streaks (vertical speed lines) */
    var streak = (t > T.liftEnd + 200 && t < T.ascEnd - 200) ? Math.sin(Math.PI * seg(t, T.liftEnd + 200, T.ascEnd - 200)) : (t > T.dive && t < T.land) ? 1 : 0;
    if (streak > 0) {
      seed(3); f4.fillStyle = CREAM;
      for (var s = 0; s < 26; s++) { var lx = Math.floor(rnd() * 320), len = 6 + rnd() * 24, sp = (t > T.dive ? -1 : 1) * (2 + rnd() * 3), ly = Math.round(((rnd() * 220 + t / 16 * sp) % 220 + 220) % 220) - 20; if (Math.abs(lx - 160) < 40) continue; f4.globalAlpha = .55 * streak; f4.fillRect(lx, ly, 1, Math.round(len * streak)); }
      f4.globalAlpha = 1;
    }
    c.drawImage(A.FX4, 0, 0, 320, 180, 0, 0, W, H);
    f4.clearRect(0, 0, 320, 180);

    /* 9. cloud bank (world y -24 .. 152): rolls in, tears open, parts for the chest, glows gold */
    if (t >= T.clouds && camY < PAN + 200) {
      var roll = E.out(seg(t, T.clouds, T.clouds + 450)), part = seamOpen * 10 + E.io(seg(t, T.liftEnd + 300, T.liftEnd + 1000)) * 70 + (t > T.dive ? E.out(seg(t, T.dive + 200, T.land)) * 60 : 0);
      var cy0 = q(-24 + camY - (1 - roll) * 40, 4), litK = seg(t, T.seam, T.beam + 400);
      var gapL = q(640 - 704 - (1 - roll) * 400 - part * 4, 4), gapR = q(640 + (1 - roll) * 400 + part * 4, 4);
      c.globalAlpha = Math.min(1, roll * 1.5);
      c.drawImage(litK < 1 ? A.cloudL : A.cloudLg, gapL, cy0, 704, 176); c.drawImage(litK < 1 ? A.cloudR : A.cloudRg, gapR, cy0, 704, 176);
      if (litK > 0 && litK < 1) { c.globalAlpha = litK; c.drawImage(A.cloudLg, gapL, cy0, 704, 176); c.drawImage(A.cloudRg, gapR, cy0, 704, 176); }
      c.globalAlpha = 1;
      /* the seam: a gold line tearing the clouds before the beam */
      if (t >= T.seam && t < T.beam + 60) { var sk = E.out(seg(t, T.seam, T.beam)); c.fillStyle = CREAM; c.fillRect(q(640 - 8 - sk * 40, 4), cy0 + 80, q(16 + sk * 80, 4), 8); c.fillStyle = GOLD; c.fillRect(q(640 - 4 - sk * 80, 4), cy0 + 88, q(8 + sk * 160, 4), 4); }
    }

    /* 10. the chest (x4), aura, cracks, wings, crown */
    var chestVisible = true;
    if (chestVisible) {
      var tremble = (t > T.strain && t < T.snap) ? q(Math.sin(t * .09) * 4 * seg(t, T.strain, T.snap) + .5, 4) : 0;
      var cxs = chestX + tremble, cys = scY;
      /* wings behind */
      var wingK = t < T.wings ? -1 : t < T.land ? Math.min(3, Math.floor(seg(t, T.wings, T.wings + 260) * 4)) : -1;
      if (t >= T.crowned + 300 && t < T.dive && wingK === 3) wingK = ((t / 260 | 0) % 6 === 0) ? 2 : 3;   // a slow beat of the wings
      if (t >= T.dive && t < T.land) wingK = 1;
      if (wingK >= 0) {
        var wim = A.wings[wingK], wy = cys - 36 * 4 - 30 * 4;
        c.drawImage(wim, cxs + 31 * 4, wy, 60 * 4, 56 * 4);
        c.save(); c.translate(cxs - 31 * 4, 0); c.scale(-1, 1); c.drawImage(wim, 0, wy, 60 * 4, 56 * 4); c.restore();
      }
      /* aura */
      var au = crowned ? A.aura5 : A.aura4, auA = t < T.snap ? .35 + .25 * Math.sin(t / 110) : crowned ? .55 + .2 * Math.sin(t / 140) : 0;
      if (auA > 0) { c.globalAlpha = auA; S.sprite(c, au, cxs, cys + 8, 4); c.globalAlpha = 1; }
      S.sprite(c, img, cxs, cys, 4);
      /* gold cracks bleed light after the snap, until the crown */
      if (t >= T.back && t < T.crowned) {
        var ck = seg(t, T.back, T.beam), ox = cxs - Math.round(A.c4.width * 2), oy2 = cys - A.c4.height * 4;
        c.fillStyle = CREAM;
        for (var n = 0; n < A.cracks.length; n++) { var p = A.cracks[n]; if (p[2] / 22 <= ck) c.fillRect(ox + p[0] * 4, oy2 + p[1] * 4, 4, 4); }
        c.fillStyle = GOLD; for (var n2 = 0; n2 < A.cracks.length; n2 += 3) { var p2 = A.cracks[n2]; if (p2[2] / 22 <= ck) c.fillRect(ox + p2[0] * 4 + 4, oy2 + p2[1] * 4, 4, 4); }
        /* the chest glows gold from within (silhouette pulse) */
        c.globalAlpha = .18 + .12 * Math.sin(t / 60); S.sprite(c, A.gsil4, cxs, cys, 4); c.globalAlpha = 1;
      }
      /* the crown descends */
      if (t >= T.crown && t < T.crowned) {
        var lid = cys - 57 * 4 - 18 * 4 + 8, hov = lid - 112, crY;
        if (t < T.crowned - 220) crY = -90 + E.out(seg(t, T.crown, T.crowned - 300)) * (hov + 90) + Math.sin(t / 90) * 4;
        else crY = hov + E.in(seg(t, T.crowned - 220, T.crowned)) * (lid - hov);
        crY = q(crY, 4);
        /* light trail */
        c.globalAlpha = .5; c.fillStyle = CREAM; c.fillRect(cxs - 8, Math.max(0, crY - 160), 16, 160); c.globalAlpha = 1;
        c.drawImage(A.crown, cxs - 13 * 4, crY, 26 * 4, 20 * 4);
        if (((t / 100) | 0) % 3 === 0) { c.fillStyle = '#FFFBE6'; c.fillRect(cxs - 4, crY - 4, 8, 24); c.fillRect(cxs - 12, crY + 4, 24, 8); }
      }
      /* sparkle burst on crowning */
      var bk = seg(t, T.crowned, T.crowned + 700);
      if (bk > 0 && bk < 1) { for (var b = 0; b < 16; b++) { var ab = b / 16 * 6.283, rd = 40 + bk * 260; c.fillStyle = b % 2 ? CREAM : GOLD; var bx = q(cxs + Math.cos(ab) * rd, 4), by = q(cys - 150 + Math.sin(ab) * rd * .8, 4); var sz = bk < .6 ? 8 : 4; c.fillRect(bx, by, sz, sz); } }
    }
    /* 11. motes rising (in the beam, then all through heaven) */
    var moteK = t < T.snap ? 0 : t < T.beam ? .25 : t < T.land ? 1 : 1 - seg(t, T.land, T.land + 1800);
    if (moteK > 0) {
      A.motes.forEach(function (m, i) {
        if (i / A.motes.length > moteK) return;
        var inBeam = t < T.liftEnd, mx = inBeam ? 640 + (m.x - .5) * 260 : m.x * W, my = ((m.y * 820 - (t + m.ph) * m.v * .28) % 820 + 820) % 820 - 50;
        if (inBeam && Math.abs(mx - 640) > 90 && i % 3) return;
        c.fillStyle = m.c; c.fillRect(q(mx, 4), q(my, 4), 4 * m.s, 4 * m.s);
      });
    }
    /* cloud wisps rushing past in the foreground during the climb (parallax 1.6: they sell the speed) */
    if (t > T.liftEnd + 300 && t < T.ascEnd + 400) {
      var pc2 = camY / PAN;
      for (var wi = 0; wi < 8; wi++) {
        var wyy = q(-260 + (pc2 * 1.7 - wi * .17) * 1300, 4); if (wyy < -140 || wyy > 740) continue;
        var wxx = wi % 2 ? q(20 + (wi * 53) % 220, 4) : q(1260 - 260 - (wi * 71) % 240, 4);
        c.drawImage(A.wisps[wi % 5], wxx, wyy, 224, 104);
      }
    }
    /* coins floating up off the deck in the beam (the world is lifted) */
    if (t > T.beam && t < T.liftEnd + 900) {
      for (var cf = 0; cf < 7; cf++) { var lk = seg(t, T.beam + cf * 60, T.liftEnd + 900), lxx = 640 + (cf - 3) * 46, lyy = 612 + camY - lk * 520 - Math.sin(cf) * 20; c.drawImage(A.coins[((t / 90 | 0) + cf) % 4], q(lxx, 4), q(lyy, 4), 36, 36); }
    }
    /* cloud puffs bursting where the chest punches through */
    var pk = seg(t, T.liftEnd + 500, T.liftEnd + 1300);
    if (pk > 0 && pk < 1) {
      A.puffs.forEach(function (p) { var d = p.v * E.out(pk), px = q(640 + Math.cos(p.a) * d * 1.6, 4), py = q(60 + camY + Math.sin(p.a) * d * .4, 4), rr = Math.max(1, Math.round(p.r * (1 - pk))); c.fillStyle = '#FFE6A8'; c.beginPath(); ellipseRows(c, px, py, rr * 4, rr * 3); c.fill(); });
    }
    /* coin rain from heaven after landing */
    if (landed) {
      A.rain.forEach(function (r) {
        var dt = t - r.t0; if (dt < 0) return;
        var y = -40 + dt * r.v * 1.0, hop = 0, ly = r.floor;
        if (y > ly) { var after = (y - ly) / (r.v * 1.0); hop = after < 260 ? Math.sin(after / 260 * Math.PI) * 28 : 0; y = ly - hop; }
        var fade = 1 - seg(t, T.end - 700, T.end); if (fade <= 0) return;
        c.globalAlpha = fade; c.drawImage(A.coins[hop > 0 || y < ly ? ((t / r.sp | 0) + r.f) % 4 : 0], q(r.x, 4), q(y, 4), 36, 36); c.globalAlpha = 1;
      });
    }
    /* landing: gold ring racing across the planks, feathers blown off */
    var rk = seg(t, T.land, T.land + 650);
    if (rk > 0 && rk < 1) {
      f2.clearRect(0, 0, 640, 360); f2.fillStyle = CREAM; f2.beginPath(); var rx = Math.round(30 + rk * 380); ellipseRows(f2, 320, 302, rx, Math.round(rx / 7)); f2.fill();
      f2.globalCompositeOperation = 'destination-out'; f2.beginPath(); ellipseRows(f2, 320, 302, rx - 6 - Math.round(rk * 6), Math.max(1, Math.round(rx / 7) - 2)); f2.fill(); f2.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1 - rk; c.drawImage(A.FX2, 0, 0, 640, 360, 0, 0, W, H); c.globalAlpha = 1;
    }
    var fk = seg(t, T.land, T.land + 1400);
    if (fk > 0 && fk < 1) { seed(77); for (var fe = 0; fe < 18; fe++) { var side = fe % 2 ? 1 : -1, vx = side * (60 + rnd() * 260), vy = -120 - rnd() * 200, fx = 640 + side * 130 + vx * fk, fy = 420 + vy * fk + 380 * fk * fk; c.fillStyle = fe % 3 ? GOLD : CREAM; c.fillRect(q(fx, 4), q(fy, 4), 8, 4); c.fillStyle = OUT; c.fillRect(q(fx, 4), q(fy, 4) + 4, 8, 4); } }
    c.restore();

    /* 12. the word */
    if (t >= T.word && t < T.end) {
      var wk = seg(t, T.word, T.word + 130), wy;
      if (wk < 1) wy = -80 + E.in(wk) * 216; else { var ok = seg(t, T.word + 130, T.word + 260); wy = 136 - 16 * Math.sin(ok * Math.PI) * (1 - ok * .3); }
      wy = Math.round(wy); if (t >= T.word + 260) wy = 136;
      var wa = 1 - seg(t, T.end - 500, T.end);
      c.globalAlpha = wa;
      S.text(c, 'LEGENDARY', 644, wy + 6, 120, OUT, OUT);
      S.text(c, 'LEGENDARY', 640, wy, 120, GOLD, OUT);
      /* shine: a cream band sweeps across the letters (vertical hard clip, no AA edge) */
      var shk = seg(t, T.word + 300, T.word + 650);
      if (shk > 0 && shk < 1) { c.save(); c.beginPath(); c.rect(Math.round(330 + shk * 640), 0, 36, H); c.clip(); S.text(c, 'LEGENDARY', 640, wy, 120, CREAM, OUT); c.restore(); }
      /* a second, slower shine every 1.6 s while held */
      var sh2 = ((t - T.word - 1500) % 1600) / 420;
      if (t > T.word + 1500 && sh2 >= 0 && sh2 < 1) { c.save(); c.beginPath(); c.rect(Math.round(330 + sh2 * 640), 0, 20, H); c.clip(); S.text(c, 'LEGENDARY', 640, wy, 120, CREAM, OUT); c.restore(); }
      c.globalAlpha = 1;
    }
    /* letterbox: 8% while in heaven, gone after landing */
    var lb = t < T.liftEnd ? 0 : t < T.land ? E.out(seg(t, T.liftEnd, T.liftEnd + 300)) * .16 : .16 * (1 - seg(t, T.land + 900, T.land + 1300));
    if (lb > 0) S.letterbox(c, lb);

    /* 13. REACTION FIRST: the captain's face, lit gold from below, before we see what happened.
       This shot is its own frame at 6 screen px per art px (bust x6, glow on a 214 x 120 canvas x6). */
    if (t >= T.react && t < T.back) {
      var rk2 = seg(t, T.react, T.react + 180), f6 = A.FX6.getContext('2d');
      f6.clearRect(0, 0, 214, 120); f6.fillStyle = '#0d0a1e'; f6.fillRect(0, 0, 214, 120);
      /* the glow climbs from the bottom edge in stepped bands, breathing */
      var br = .8 + .2 * Math.sin((t - T.react) / 90);
      [['#2a1630', 74], ['#4a2430', 54], ['#7a3a28', 38], ['#B8642A', 26], ['#F0A030', 17]].forEach(function (b, i) { f6.fillStyle = b[0]; f6.fillRect(0, 120 - Math.round(b[1] * br * E.out(rk2)), 214, 120); });
      /* a fan of rays rising behind him */
      f6.globalAlpha = .3 * E.out(rk2); f6.fillStyle = '#FFC04A'; f6.beginPath();
      for (var gr = 0; gr < 7; gr++) { var ang = -Math.PI / 2 + (gr - 3) * .32 + Math.sin(t / 700) * .03; tri(f6, 107, 130, 107 + Math.cos(ang - .07) * 170, 130 + Math.sin(ang - .07) * 170, 107 + Math.cos(ang + .07) * 170, 130 + Math.sin(ang + .07) * 170); }
      f6.fill(); f6.globalAlpha = 1;
      seed(9); for (var mm = 0; mm < 26; mm++) { var mx2 = Math.floor(rnd() * 214), sp2 = 1 + rnd(), my2 = Math.round(((rnd() * 130 - (t - T.react) / 22 * sp2) % 130 + 130) % 130) - 5; f6.fillStyle = mm % 3 ? GOLD : CREAM; f6.fillRect(mx2, my2, 1, 1); }
      c.drawImage(A.FX6, 0, 0, 214, 120, 0, 0, 1284, 720);
      if (A.bust && A.bust.width) {
        var col = t < T.tears ? 0 : 1, by2 = 756 + q(36 * (1 - E.out(rk2)), 6) - q(seg(t, T.react, T.back) * 18, 6);
        if (t >= T.tears && t < T.tears + 100) by2 -= 12;
        c.drawImage(A.bust, col * 96, 112, 96, 112, 640 - 288, by2 - 672, 576, 672);
      }
      S.letterbox(c, .16);
    }
    /* 14. impact frames (each = at most 2 big brightness flips; never white, never more than 3 per second) */
    function impact(t0, sil, gsil, x, y) {
      if (t >= t0 && t < t0 + 34) { c.fillStyle = GOLD; c.fillRect(0, 0, W, H); S.sprite(c, sil, x, y, 4); }
      else if (t >= t0 + 34 && t < t0 + 67) { c.fillStyle = '#1a0f05'; c.fillRect(0, 0, W, H); S.sprite(c, gsil, x, y, 4); }
    }
    impact(T.snap, A.sil4, A.gsil4, 640, 584 + q(Math.sin(T.snap / 380) * 6, 4));
    impact(T.crowned, A.sil5, A.gsil5, 640, scY);
    impact(T.land, A.sil5, A.gsil5, 640, 600);
    /* 15. loop seam */
    if (t >= T.end) { c.fillStyle = '#000'; c.globalAlpha = seg(t, T.end, T.end + 300); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (t < 250) { c.fillStyle = '#000'; c.globalAlpha = 1 - seg(t, 0, 250); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  }
  window.PIECE = { dur: T.dur, init: init, draw: draw, T: T };
})();
