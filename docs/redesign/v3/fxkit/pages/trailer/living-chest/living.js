/* THE LIVING CHEST: two invented TikTok clips (brief 208 loop, builder H, 2026-12-16). Not in the game; code-drawn pixel art, no sound.
   clip 'breath'  "Did the chest just move? Don't touch it. It is breathing." (idea #3)
   clip 'hole'    "The calamity chest opened. A small black hole sat on my deck. Fine." (ideas #2, #13)
   The world is the game's real deck (fight/lab/chest/deck-*.png, copied to art/) and the real KRAKEN'S chest (kraken-chest-reveal-closed.png).
   One art px = 4 screen px (the deck's 2x grid, camera zoom 2); the stare close-up is 8. Everything is a pure function of t (ms): ?t= seeks frame-exact.
   window.LIV = { setup({ canvas, vertical, clip }) -> Promise, draw(t), LEN, T } */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function R(v) { return Math.round(v); }
  function eo(u) { u = clamp(u, 0, 1); return 1 - Math.pow(1 - u, 3); }
  function ei(u) { u = clamp(u, 0, 1); return u * u * u; }
  function eio(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function sm(a, b, x) { var u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
  function hash(a, b) { var h = (a | 0) * 374761393 + (b | 0) * 668265263; h = (h ^ (h >>> 13)) * 1274126177; h = h ^ (h >>> 16); return ((h >>> 0) % 100000) / 100000; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function load(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error('no ' + src)); }; i.src = src; }); }
  function px(g, x, y, c, w, h) { g.fillStyle = c; g.fillRect(R(x), R(y), w || 1, h || 1); }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }

  /* ============================================================ THE SCRIPTS (ms) */
  var TB = { len: 5500, jolt: 800, breaths: [[1600, 5, 760], [2400, 7, 780], [3200, 8, 800]], rise: 4000, stare: 4200, wide: 4330, snap: 4600, puff: 4600, steps: [820, 2250, 3450, 4650] };
  var TH = { len: 5800, coins: 0, planks: [700, 1150, 1650], crate: [2000, 3250], flash: 3250, tilt: [3500, 4300], gull: [4300, 5450], pop: 5450 };

  var LIV = window.LIV = { LEN: 5500, T: null };
  var W0 = 640, H0 = 560, OY = 100;      // the world: the 640x360 deck composite placed 100 px down, sky above and planks below added
  var S = {}; LIV._S = S;                // state: canvases, images, view

  /* ============================================================ SETUP */
  LIV.setup = function (o) {
    S.cv = o.canvas; S.vert = !!o.vertical; S.clip = o.clip === 'hole' ? 'hole' : 'breath';
    LIV.T = S.clip === 'hole' ? TH : TB; LIV.LEN = LIV.T.len;
    if (S.vert) { S.VW = 270; S.VH = 480; S.cx = 185; S.cy = 80; } else { S.VW = 320; S.VH = 180; S.cx = 160; S.cy = 290; }
    S.Z = 4; S.cv.width = S.VW * S.Z; S.cv.height = S.VH * S.Z;
    S.g = S.cv.getContext('2d'); S.g.imageSmoothingEnabled = false;
    S.A = mk(S.VW, S.VH); S.a = S.A.getContext('2d');
    S.B = mk(S.VW, S.VH); S.b = S.B.getContext('2d');
    var t0 = performance.now();
    return Promise.all(['sky', 'ship', 'deck', 'us'].map(function (n) { return load('art/deck-' + n + '.png'); }).concat([load('art/kraken-chest-closed.png')])).then(function (im) {
      S.sky = im[0]; S.ship = im[1]; S.deck = im[2]; S.us = im[3]; S.chest = im[4];
      buildWorld(); buildChest(); buildCrate();
      return new Promise(function (ok) { if (window.PEOPLE) PEOPLE.ready(function () { buildCrew(); ok(); }); else ok(); });
    }).then(function () { LIV.bakeMs = R(performance.now() - t0); });
  };

  function buildWorld() {
    var c = mk(W0, H0), g = c.getContext('2d'), x, y, k;
    var top = mk(1, 1).getContext('2d'); top.drawImage(S.sky, 320, 0, 1, 1, 0, 0, 1, 1); var tc = top.getImageData(0, 0, 1, 1).data;
    g.fillStyle = 'rgb(' + tc[0] + ',' + tc[1] + ',' + tc[2] + ')'; g.fillRect(0, 0, W0, OY + 1);
    for (k = 0; k < 70; k++) { x = R(hash(k, 1) * W0); y = R(hash(k, 2) * OY); px(g, x, y, hash(k, 3) < 0.3 ? '#C8C4E8' : '#6E6898'); }
    g.drawImage(S.sky, 0, OY); g.drawImage(S.ship, 0, OY);
    S.noUs = mk(W0, H0); var gn = S.noUs.getContext('2d');
    g.drawImage(S.deck, 0, OY);
    for (k = 0; OY + 360 + k * 22 < H0; k++) { var sh = R(hash(k, 9) * 120), yy = OY + 360 + k * 22; g.drawImage(S.deck, 0, 338, W0, 22, -sh, yy, W0, 22); g.drawImage(S.deck, 0, 338, W0, 22, W0 - sh, yy, W0, 22); }
    gn.drawImage(c, 0, 0);                  // the world without our own mast + sail (clip 'hole' draws that per frame, rippling)
    g.drawImage(S.us, 0, OY);
    S.world = c;
  }

  /* the chest split into lid and body at the lip (sprite row 115); the hooked beak lock goes with the lid */
  var SEAM = 115, CXS = 101, CBOT = 173;
  function buildChest() {
    var w = S.chest.width, h = S.chest.height, src = mk(w, h), sg = src.getContext('2d'); sg.drawImage(S.chest, 0, 0);
    var d = sg.getImageData(0, 0, w, h), L = mk(w, h), B = mk(w, h), lg = L.getContext('2d'), bg = B.getContext('2d');
    var ld = lg.createImageData(w, h), bd = bg.createImageData(w, h), BEAK = { '3a2c50': 1, '1a1028': 1, '08040e': 1, '030208': 1, '020106': 1 };
    S.lipRow = []; S.stretch = []; S.wall = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4; if (!d.data[i + 3]) continue;
      var key = ('0' + d.data[i].toString(16)).slice(-2) + ('0' + d.data[i + 1].toString(16)).slice(-2) + ('0' + d.data[i + 2].toString(16)).slice(-2);
      var lid = y < SEAM || (y <= 126 && x >= 86 && x <= 104 && BEAK[key]);
      var o = lid ? ld : bd; for (var k = 0; k < 4; k++) o.data[i + k] = d.data[i + k];
      if (lid) S.lipRow[x] = Math.max(S.lipRow[x] || 0, y);
    }
    lg.putImageData(ld, 0, 0); bg.putImageData(bd, 0, 0); S.lid = L; S.body = B;
    var row = []; for (x = 0; x < w; x++) { var j = (SEAM * w + x) * 4; row[x] = d.data[j + 3] ? [d.data[j], d.data[j + 1], d.data[j + 2]] : null; }
    var xs = row.map(function (r, x) { return r ? x : -1; }).filter(function (x) { return x >= 0; }); S.wl = xs[0]; S.wr = xs[xs.length - 1];
    for (x = 0; x < w; x++) { var r = row[x]; if (!r) continue; var red = r[0] > r[2] + 20; S.stretch[x] = (red || x < S.wl + 4 || x > S.wr - 4) ? 'rgb(' + r.join(',') + ')' : null; }
  }
  function buildCrate() { var c = mk(26, 26); c.getContext('2d').drawImage(S.deck, 603, 208, 26, 26, 0, 0, 26, 26); S.crate = c; }

  /* crew: two people drawn by the game's PEOPLE kit, turned into flat silhouettes (they stand between us and the dusk) */
  function buildCrew() {
    S.crew = [];
    [7, 23].forEach(function (seed, n) {
      var h = PEOPLE.random(seed), fr = [];
      ['idle', 'walkin'].forEach(function (an) {
        for (var tk = 0; tk < 8; tk += 2) {
          var c = mk(90, 80), g = c.getContext('2d'); PEOPLE.draw(g, h, 45, 76, { size: 'stage', anim: an, tick: tk, flip: n === 1 });
          g.globalCompositeOperation = 'source-in'; g.fillStyle = '#07040C'; g.fillRect(0, 0, 90, 80); fr.push(c);
        }
      });
      S.crew.push(fr);
    });
  }

  /* ============================================================ COMMON */
  function shakeAt(t, list) { var s = 0; list.forEach(function (e) { var u = (t - e[0]) / e[2]; if (u >= 0 && u < 1) s = Math.max(s, e[1] * (1 - u)); }); return s; }
  function grade(a, col, alpha) { a.globalCompositeOperation = 'multiply'; a.globalAlpha = alpha == null ? 1 : alpha; a.fillStyle = col; a.fillRect(0, 0, S.VW, S.VH); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; }
  function vignette(a, col) {   // stepped (3 bands), so it stays flat pixel art
    a.fillStyle = col; var W = S.VW, H = S.VH;
    for (var b = 0; b < 2; b++) { a.globalAlpha = 0.12; var m = 4 + b * 8; a.fillRect(0, 0, m, H); a.fillRect(W - m, 0, m, H); a.fillRect(0, 0, W, R(m * 0.8)); a.fillRect(0, H - m, W, m); }
    a.globalAlpha = 1;
  }
  function ell(a, cx, cy, rx, ry, col, alpha, mode) {   // a flat pixel ellipse
    a.globalCompositeOperation = mode || 'source-over'; a.globalAlpha = alpha == null ? 1 : alpha; a.fillStyle = col;
    for (var y = -ry; y <= ry; y++) { var w = R(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); if (w > 0) a.fillRect(R(cx - w), R(cy + y), 2 * w + 1, 1); }
    a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
  }
  function present(t, zoom, fx, fy, sx, sy, ang, pivot) {   // A -> screen at a whole zoom; (fx, fy) = the A px at the screen centre
    var g = S.g, Z = zoom; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05030A'; g.fillRect(0, 0, S.cv.width, S.cv.height);
    var src = S.A;
    if (ang) { var b = S.b; b.setTransform(1, 0, 0, 1, 0, 0); b.fillStyle = '#120C22'; b.fillRect(0, 0, S.VW, S.VH); b.translate(pivot[0], pivot[1]); b.rotate(ang); b.translate(-pivot[0], -pivot[1]); b.drawImage(S.A, 0, 0); b.setTransform(1, 0, 0, 1, 0, 0); src = S.B; }
    var ox = R(S.cv.width / 2) - R(fx + sx) * Z, oy = R(S.cv.height / 2) - R(fy + sy) * Z;
    g.drawImage(src, ox, oy, S.VW * Z, S.VH * Z);
    /* screen-space vignette in two flat steps (whole art px of this zoom) */
    var W = S.cv.width, H = S.cv.height; g.fillStyle = 'rgba(5,2,10,0.16)';
    [4, 12].forEach(function (m) { m *= Z; g.fillRect(0, 0, m, H); g.fillRect(W - m, 0, m, H); g.fillRect(0, 0, W, m); g.fillRect(0, H - m, W, m); });
  }

  /* ============================================================ CLIP 1: THE BREATHING CHEST */
  function lidGap(t) {   // how far (art px) the lid is open
    var g = 0;
    TB.breaths.forEach(function (b) { var u = (t - b[0]) / b[2]; if (u < 0 || u > 1) return; var up = 0.55, v = u < up ? eio(u / up) : u < 0.68 ? 1 : 1 - eio((u - 0.68) / 0.32); g = Math.max(g, b[1] * v); });
    if (t >= TB.jolt && t < TB.jolt + 110) g = Math.max(g, 2);
    if (t >= TB.rise && t < TB.snap) g = Math.max(g, lerp(4, 12, eo((t - TB.rise) / 200)));
    if (t >= TB.snap) g = Math.max(0, 12 * (1 - (t - TB.snap) / 60));
    return g;
  }
  function crewStep(t) { var n = 0, p = 0; TB.steps.forEach(function (s) { if (t >= s + 180) n++; else if (t >= s) p = (t - s) / 180; }); return { n: n, p: p }; }

  function drawBreath(t) {
    var a = S.a, VW = S.VW, VH = S.VH, x, y, k;
    var jolt = t < TB.jolt ? 0 : t < TB.jolt + 50 ? 3 : 2;           // it SHIFTS 2 px (overshoots one for a frame)
    var g = lidGap(t), gi = Math.round(g);
    var bend = 0; TB.breaths.forEach(function (b) { var u = (t - b[0]) / b[2]; if (u >= 0 && u <= 1) bend = Math.max(bend, Math.sin(Math.PI * u) * (b[1] >= 4 ? 2 : 1)); });
    if (t >= TB.rise && t < TB.snap) bend = 2; if (t >= TB.snap && t < TB.snap + 120) bend = 3;
    var bi = Math.round(bend);
    var cxw = 320 + jolt - S.cx, base = 440 - S.cy;                   // chest centre x and bottom y in A
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
    a.drawImage(S.world, -S.cx, -S.cy);

    /* the planks bow under it: rows near its feet slide down by a cosine profile */
    if (bi > 0) {
      var x0 = R(cxw - 90), w = 180, y0 = base - 40, h = 70, im = a.getImageData(x0, y0, w, h), out = a.createImageData(w, h);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        var prof = Math.cos(clamp((x - 90) / 90, -1, 1) * Math.PI / 2), fall = y < 40 ? (y / 40) : Math.max(0, 1 - (y - 40) / 30);
        var dy = R(bend * prof * fall), sy2 = clamp(y - dy, 0, h - 1), i = (y * w + x) * 4, j = (sy2 * w + x) * 4;
        out.data[i] = im.data[j]; out.data[i + 1] = im.data[j + 1]; out.data[i + 2] = im.data[j + 2]; out.data[i + 3] = 255;
      }
      a.putImageData(out, x0, y0);
      if (bi >= 2) { a.fillStyle = '#2A1408'; [[-70, 4], [-58, 9], [62, 5], [74, 10]].forEach(function (c, n) { var xx = R(cxw + c[0]), yy = base + c[1]; a.fillRect(xx, yy, 1, 1); a.fillRect(xx + (n % 2 ? 1 : -1), yy + 1, 1, 1); a.fillRect(xx, yy + 2, 1, 1); }); }   // creak cracks
    }
    /* crew silhouettes at the edges, a step back each time */
    var cs = crewStep(t);
    /* the shadow under the chest */
    ell(a, cxw, base + bi + 1, 70, 5, '#1A0C08', 0.65);
    /* the chest: interior, stretched tentacles, body, lid */
    var ox = R(cxw - CXS), oy = base - CBOT + bi;
    if (gi > 0) {
      a.fillStyle = '#05020A'; a.fillRect(ox + S.wl + 2, oy + SEAM - gi - 4, S.wr - S.wl - 3, gi + 6);
      for (x = S.wl; x <= S.wr; x++) if (S.stretch[x]) { a.fillStyle = S.stretch[x]; a.fillRect(ox + x, oy + SEAM - gi, 1, gi); }
    }
    a.drawImage(S.body, ox, oy);
    a.drawImage(S.lid, ox, oy - gi);
    /* dust at the jolt and at the snap */
    function dust(t0, n, spread, life, col) {
      var u = (t - t0) / life; if (u < 0 || u > 1) return;
      for (k = 0; k < n; k++) { var side = k % 2 ? 1 : -1, sp = 0.4 + hash(k, t0) * 0.8, dx = side * (spread * 0.55 + eo(u) * spread * sp), dy = -eo(u) * (6 + hash(k, 5) * 14) * sp;
        if (hash(k, 77) > 1 - u * 0.9) continue; var s = u < 0.4 ? 2 : 1; px(a, cxw + dx, base + bi - 1 + dy, col, s, s); }
    }
    dust(TB.jolt, 26, 72, 650, '#D8BCA6');
    dust(TB.puff, 40, 80, 800, '#CDB6A4');
    if (t >= TB.puff && t < TB.puff + 700) {   // the puff: a flat cloud ring rolling out low over the deck
      var u = (t - TB.puff) / 700; ell(a, cxw, base - 4, R(66 + eo(u) * 40), R(5 + eo(u) * 9), '#D8C4B4', 0.75 * (1 - u), 'source-over'); ell(a, cxw, oy + SEAM - 2, R(68 + eo(u) * 24), R(3 + eo(u) * 6), '#F0E0D0', 0.85 * (1 - u));
    }

    /* DUSK: one multiply grade, then a stepped vignette; the only light left is the keyhole and the gap */
    grade(a, '#7C6A9C');

    /* crew silhouettes (after the grade: they are black shapes) */
    if (S.crew) S.crew.forEach(function (fr, n) {
      var side = n ? 1 : -1, back = (cs.n + eo(cs.p)) * 9, walking = cs.p > 0;
      var fx = R(cxw + side * (86 + back)), fy = R(base + 34 - (cs.n + eo(cs.p)) * 2);
      var im2 = fr[walking ? 4 + Math.floor(cs.p * 4) % 4 : Math.floor(t / 400) % 4];
      a.drawImage(im2, fx - 45, fy - 76);
    });

    /* THE STORY LIGHT: the keyhole in the pearl plate (faint at 0, brighter as the chest breathes, white-hot at the stare, out after the snap) */
    var kx = R(cxw), ky = oy + 136, glow = t < TB.snap ? 0.35 + g / 9 * 0.65 : Math.max(0, 0.6 - (t - TB.snap) / 300) + (t > 5150 && t < 5230 ? 0.25 : 0);
    if (t < TB.breaths[0][0]) { glow = 0.3; [300, 520, 1250, 1470].forEach(function (b, n) { var u = (t - b) / 260; if (u >= 0 && u < 1) glow = Math.max(glow, (n % 2 ? 0.55 : 0.8) * (1 - u) + 0.3 * u); }); }
    var amber = glow > 0.8 ? '#FFE6A8' : glow > 0.55 ? '#FFB84A' : glow > 0.3 ? '#C8782A' : '#6A3A18';
    if (glow > 0.05) {
      ell(a, kx, ky + 1, 6, 6, '#FF9A3A', 0.10 + glow * 0.12, 'lighter');
      a.fillStyle = '#120814'; a.fillRect(kx - 3, ky - 4, 7, 7); a.fillRect(kx - 2, ky + 2, 5, 6);
      a.fillStyle = amber; a.fillRect(kx - 2, ky - 3, 5, 4); a.fillRect(kx - 1, ky - 4, 3, 1); a.fillRect(kx - 1, ky + 1, 3, 5); a.fillRect(kx, ky + 6, 1, 1);
    }
    /* the gap: a thin line of light at the back, the lip catching it, and two eyes */
    if (gi > 0) {
      var gy0 = oy + SEAM - gi, gy1 = oy + SEAM - 1;
      a.fillStyle = gi >= 3 ? '#FFC060' : '#B06A28'; for (x = S.wl + 8; x <= S.wr - 8; x++) if (!S.stretch[x]) a.fillRect(ox + x, gy1, 1, 1);
      a.globalAlpha = 0.55; a.fillStyle = '#E0843A';
      for (x = S.wl + 6; x <= S.wr - 6; x++) { var ly = S.lipRow[x]; if (ly && ly >= SEAM - 7 && !S.stretch[x]) a.fillRect(ox + x, oy - gi + ly, 1, 1); }
      a.globalAlpha = 1;
      if (gi >= 2) {
        var stare = t >= TB.stare && t < TB.snap, ey = gy1 - 1 - (gi >= 6 ? 1 : 0), open = stare ? eo((t - TB.stare) / 140) : 1;
        [-16, 16].forEach(function (dx) {
          var ex = R(cxw + dx);
          if (!stare) { var eh = gi >= 6 ? 3 : 2, e0 = ey - eh + 1; a.fillStyle = '#E08A2A'; a.fillRect(ex - 3, e0, 7, eh); a.fillStyle = '#FFE6A8'; a.fillRect(ex - 2, e0 + (eh > 2 ? 0 : 0), 5, eh); if (eh > 2) { a.fillStyle = '#05020A'; a.fillRect(ex - 3, e0, 1, 1); a.fillRect(ex + 3, e0, 1, 1); } a.fillStyle = '#05020A'; a.fillRect(ex, e0, 1, eh); }
          else {   // WIDE: a round amber eye, a black pupil dead centre (it looks at you), a white catchlight
            var hh = Math.max(1, R(7 * open)), cy0 = ey - 4, WD = [5, 7, 9, 9, 9, 7, 5], top = cy0 - Math.floor(hh / 2), j;
            a.fillStyle = '#05020A'; a.fillRect(ex - 6, cy0 - 5, 13, 11);
            for (j = 0; j < hh; j++) { var wj = WD[R(j * 6 / Math.max(1, hh - 1)) || 0] || 5; a.fillStyle = '#E07A20'; a.fillRect(ex - (wj >> 1), top + j, wj, 1); if (wj > 2) { a.fillStyle = j > 0 && j < hh - 1 ? '#FFE6A8' : '#FFB040'; a.fillRect(ex - (wj >> 1) + 1, top + j, wj - 2, 1); } }
            if (hh >= 3) { a.fillStyle = '#05020A'; a.fillRect(ex - 1, cy0 - 1, 3, 3); a.fillRect(ex, cy0 - 2, 1, 5); a.fillRect(ex - 2, cy0, 5, 1); } a.fillStyle = '#FFFFFF'; if (hh >= 5) a.fillRect(ex + 2, cy0 - 2, 1, 1);
          }
        });
      }
      ell(a, cxw, gy1 + 1, 50, 3, '#FF9A3A', 0.06 + gi * 0.02, 'lighter');
    }

    /* camera: a 1 px kick at the jolt, a hard shake at the snap; the stare is a CUT to 8 screen px per art px on the gap */
    var sh = shakeAt(t, [[TB.jolt, 2.5, 260], [TB.snap, 3.5, 380], [TB.stare, 1.2, 120]]);
    var sx = sh ? (hash(Math.floor(t / 33), 1) - 0.5) * 2 * sh : 0, sy = sh ? (hash(Math.floor(t / 33), 2) - 0.5) * 2 * sh : 0;
    if (t >= TB.stare && t < TB.snap + 70) present(t, 12, cxw, oy + SEAM - 10, sx, sy);
    else present(t, 6, cxw, base - 76, sx, sy);
    if (t >= TB.snap && t < TB.snap + 40) { S.g.fillStyle = 'rgba(255,236,200,0.55)'; S.g.fillRect(0, 0, S.cv.width, S.cv.height); }
  }

  /* ============================================================ CLIP 2: THE BLACK HOLE ON DECK */
  var HX = 320, HY = 402, RH = 20;            // the hole (world), its radius
  function hole(t) { return [HX - S.cx, HY - S.cy]; }
  function inspiral(t, t0, dur, r0, a0, turns) {   // a point spiralling into the hole on the deck plane (y squashed 0.3), r falls faster and faster
    var u = (t - t0) / dur; if (u < 0) u = 0; if (u >= 1) return null; var r = r0 * (1 - ei(u) * 0.9 - u * 0.1), a = a0 + turns * 6.2832 * ei(u);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.3, r: r, u: u, a: a };
  }
  function drawHole(t) {
    var a = S.a, VW = S.VW, VH = S.VH, x, y, k, i;
    var H = hole(t), hx = H[0], hy = H[1], tt = t / 1000;
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
    a.drawImage(S.noUs, -S.cx, -S.cy);
    /* our mast and sail: the sail ripples toward the hole (columns slide down + right, more the closer to the hole) */
    for (x = 0; x < 260; x++) { var dxs = x / 260, off = R(Math.sin(x * 0.12 - tt * 9) * (1 + dxs * 2) + dxs * 2), offx = R(dxs * 3 + Math.sin(tt * 6 + x * 0.05)); a.drawImage(S.us, x, 0, 1, 360, x + 150 - S.cx + offx, OY - S.cy + off + 6, 1, 360); }
    /* scorched planks where the chest stood */
    ell(a, hx, hy + 2, 62, 15, '#2A160C', 0.55); ell(a, hx, hy + 2, 44, 10, '#140A08', 0.6);
    grade(a, '#6A5C92');   /* DUSK grade on the world; the things being pulled in are drawn after it, so they read */
    /* ropes from the rigging down to the rail: they sag TOWARD the hole */
    [[150, 300, 400, 300], [520, 150, 480, 318], [600, 210, 540, 318], [-30, 250, 210, 320]].forEach(function (r, n) {
      var x1 = r[0] - S.cx, y1 = r[1] - S.cy, x2 = r[2] - S.cx, y2 = r[3] - S.cy, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, pull = 0.35 + 0.05 * Math.sin(tt * 3 + n);
      var qx = lerp(mx, hx, pull), qy = lerp(my, hy, pull * 0.6);
      a.fillStyle = '#3A2A2A'; for (i = 0; i <= 120; i++) { var u = i / 120, bx = (1 - u) * (1 - u) * x1 + 2 * u * (1 - u) * qx + u * u * x2, by = (1 - u) * (1 - u) * y1 + 2 * u * (1 - u) * qy + u * u * y2; a.fillRect(R(bx), R(by), 1, 1); }
    });
    /* the lantern on a rope from the yard: it swings toward the hole and stays leaning */
    var lx0 = 226 - S.cx, ly0 = 200 - S.cy, lang = 0.42 + 0.06 * Math.sin(tt * 2.4) + (t > TH.tilt[0] ? 0.12 * eo((t - TH.tilt[0]) / 800) : 0), lr = 48;
    var lx = lx0 + Math.sin(lang) * lr, ly = ly0 + Math.cos(lang) * lr; a.fillStyle = '#1A1010'; for (i = 0; i <= 48; i++) a.fillRect(R(lerp(lx0, lx, i / 48)), R(lerp(ly0, ly, i / 48)), 1, 1);
    a.fillStyle = '#120A08'; a.fillRect(R(lx) - 5, R(ly), 11, 15); a.fillStyle = '#3A2414'; a.fillRect(R(lx) - 4, R(ly) - 2, 9, 2); a.fillRect(R(lx) - 4, R(ly) + 15, 9, 2); a.fillRect(R(lx) - 1, R(ly) - 4, 3, 2);
    /* loose coins spiralling in (staggered, so frame 0 already has some mid-flight) */
    for (k = 0; k < 26; k++) {
      var per = 1700 + hash(k, 3) * 900, ph = hash(k, 4) * per, n2 = Math.floor((t + ph) / per), tc = (t + ph) % per;
      var p = inspiral(tc, 0, per, 60 + hash(k, n2 + 9) * 50, hash(k, n2 + 11) * 6.28, 1.2);
      if (!p || p.r < RH + 2) continue; var cxp = hx + p.x, cyp = hy + p.y + 1;
      px(a, cxp - 2, cyp - 2, '#3A2008', 6, 4); px(a, cxp - 1, cyp - 1, '#F6C445', 4, 1); px(a, cxp - 1, cyp, '#C08A2A', 4, 1); if (Math.floor(t / 90 + k) % 3 === 0) px(a, cxp, cyp - 1, '#FFF4C0');
    }
    /* loose planks: they lift, turn and slide in */
    TH.planks.forEach(function (t0, n) {
      var p = inspiral(t, t0, 1500, 100 + n * 10, [1.15, 1.95, 1.55][n], 0.9); if (!p || t < t0) { if (t < t0) drawPlank(a, hx + Math.cos([1.15, 1.95, 1.55][n]) * (100 + n * 10), hy + Math.sin([1.15, 1.95, 1.55][n]) * (100 + n * 10) * 0.3, 0, 1); return; }
      if (p.r < RH + 3) return; drawPlank(a, hx + p.x, hy + p.y - eo(p.u) * 6, p.a * 1.7, clamp(1 - p.u * 0.6, 0.3, 1));
    });
    /* the crate: dragged across, then stretched to a streak and gone */
    var cr = TH.crate, cu = (t - cr[0]) / (cr[1] - cr[0]);
    if (cu < 1) {
      var cpx = lerp(388, HX + 4, ei(clamp(cu, 0, 1))) - S.cx, cpy = lerp(476, HY + 4, ei(clamp(cu, 0, 1))) - S.cy, st = ei(clamp((cu - 0.45) / 0.55, 0, 1));
      var wv = R(26 * (1 + st * 2.2)), hv = Math.max(1, R(26 * (1 - st * 0.9))); var wob = cu > 0 && cu < 0.5 ? R(Math.sin(t / 30) * 1) : 0;
      a.drawImage(S.crate, R(cpx - wv * (cu > 0.45 ? 0.15 : 0.5)), R(cpy - hv + wob), wv, hv);
    }
    /* the gull */
    var gu = (t - TH.gull[0]) / (TH.gull[1] - TH.gull[0]);
    if (gu >= 0 && gu < 1) {
      var gx, gy, gs = 1;
      if (gu < 0.45) { var v = gu / 0.45; gx = lerp(hx + 110, hx + 40, v); gy = lerp(hy - 150, hy - 70, v) + Math.sin(v * 9) * 4; }
      else { var v2 = (gu - 0.45) / 0.55, rr = 81 * (1 - ei(v2)), aa = -1.05 + v2 * 5.2; gx = hx + Math.cos(aa) * rr; gy = hy + Math.sin(aa) * rr * 0.55 - 6 * (1 - v2); gs = 1 + ei(v2) * 2.5; }
      drawGull(a, gx, gy, Math.floor(t / 110) % 2, gs * 2, gu > 0.45 ? Math.atan2(hy - gy, hx - gx) : 0);
    }

    /* GRAVITY LENS: every pixel is drawn from farther out along its ray (things look pulled in), plus a swirl near the hole */
    var im = a.getImageData(0, 0, VW, VH), out = a.createImageData(VW, VH), sd = im.data, od = out.data, swirl = 0.9 + 0.1 * Math.sin(tt * 2);
    for (y = 0; y < VH; y++) for (x = 0; x < VW; x++) {
      var ddx = x - hx, ddy = (y - hy) * 1.35, r = Math.hypot(ddx, ddy) || 0.01, o2 = (y * VW + x) * 4;
      var defl = 520 / r * sm(170, 14, r) + 10 * (1 - clamp(r / 520, 0, 1)), ang = Math.atan2(ddy, ddx) + swirl * Math.pow(clamp(1 - r / 100, 0, 1), 2) * 1.6;
      var rs = r + defl, sx2 = R(hx + Math.cos(ang) * rs), sy2 = R(hy + Math.sin(ang) * rs / 1.35);
      if (sx2 < 0 || sy2 < 0 || sx2 >= VW || sy2 >= VH) { od[o2] = 18; od[o2 + 1] = 12; od[o2 + 2] = 34; od[o2 + 3] = 255; continue; }
      var o3 = (sy2 * VW + sx2) * 4; od[o2] = sd[o3]; od[o2 + 1] = sd[o3 + 1]; od[o2 + 2] = sd[o3 + 2]; od[o2 + 3] = 255;
    }
    a.putImageData(out, 0, 0);

    /* DUSK grade; the hole is the only strong light */
        var flash = t >= TH.flash && t < TH.flash + 400 ? 1 - (t - TH.flash) / 400 : 0, pop = t >= TH.pop && t < TH.pop + 300 ? 1 - (t - TH.pop) / 300 : 0;
    var lit = 0.07 + flash * 0.1 + pop * 0.08;
    [[118, 28], [96, 22], [66, 16]].forEach(function (e) { ell(a, hx, hy + 3, e[0], e[1], '#19D3C5', lit, 'lighter'); });   // the ring lights the deck (3 flat steps)
    /* the lantern's light: a warm glow, smeared into a teardrop toward the hole */
    var lgx = lx, lgy = ly + 8, tdx = hx - lgx, tdy = hy - lgy; for (i = 0; i < 7; i++) { var u4 = i / 6; ell(a, lgx + tdx * u4 * 0.3, lgy + tdy * u4 * 0.3, R(16 - i * 1.6), R(12 - i * 1.3), '#FFA040', 0.09, 'lighter'); }
    px(a, lx - 3, ly + 2, '#FFB84A', 7, 11); px(a, lx - 2, ly + 4, '#FFD27A', 5, 7); px(a, lx - 1, ly + 6, '#FFF4D0', 2, 3);

    /* THE HOLE: back half of the accretion disc, the black disc, the photon ring, the lensed arc over the top, the front half */
    disc(a, hx, hy, tt, -1, flash + pop);
    ell(a, hx, hy, RH, RH, '#000000');
    ring(a, hx, hy, RH + 1, '#E8FFF9'); ring(a, hx, hy, RH + 2, '#19D3C5');
    arc(a, hx, hy, tt, flash + pop);
    disc(a, hx, hy, tt, 1, flash + pop);
    if (flash > 0) { ring(a, hx, hy, R(RH + 4 + (1 - flash) * 60), flash > 0.5 ? '#E8FFF9' : '#7CF0E0'); }
    if (pop > 0) { ring(a, hx, hy, R(RH + 3 + (1 - pop) * 34), '#E8FFF9'); px(a, hx + Math.cos(tt * 7) * 30, hy + Math.sin(tt * 7) * 8, '#FFFFFF', 2, 1); }

    /* the deck tilts: the whole picture rolls toward the hole */
    var ang2 = t > TH.tilt[0] ? -0.11 * eio((t - TH.tilt[0]) / (TH.tilt[1] - TH.tilt[0])) - (t > TH.tilt[1] ? 0.004 * (t - TH.tilt[1]) / 100 : 0) : 0;
    var sh = shakeAt(t, [[TH.flash, 2.5, 350], [TH.tilt[0], 1.5, 800], [TH.pop, 2, 300]]) + 0.3;
    var sx = (hash(Math.floor(t / 33), 1) - 0.5) * 2 * sh, sy = (hash(Math.floor(t / 33), 2) - 0.5) * 2 * sh;
    present(t, 6, hx, hy - 50, sx, sy, ang2, [hx, hy]);
    if (flash > 0.8) { S.g.fillStyle = 'rgba(200,255,246,' + (flash - 0.8) * 1.6 + ')'; S.g.fillRect(0, 0, S.cv.width, S.cv.height); }
  }
  function ring(a, cx, cy, r, col) { a.fillStyle = col; var n = Math.max(24, R(r * 7)); for (var i = 0; i < n; i++) { var q = i / n * 6.2832; a.fillRect(R(cx + Math.cos(q) * r), R(cy + Math.sin(q) * r), 1, 1); } }
  var DPAL = ['#0A4A5E', '#0E7C88', '#19D3C5', '#7CF0E0', '#E8FFF9'];
  function disc(a, cx, cy, tt, half, boost) {   // the accretion disc on the deck plane; half -1 = behind (far side), +1 = in front
    var RO = 72, RI = RH + 4, x, y;
    for (y = -R(RO * 0.26); y <= R(RO * 0.26); y++) {
      if ((half < 0 && y > 0) || (half > 0 && y <= 0)) continue;
      for (x = -RO; x <= RO; x++) {
        var v = y / 0.26, r = Math.hypot(x, v); if (r > RO || r < RI) continue;
        var q = Math.atan2(v, x), band = 1 - (r - RI) / (RO - RI), streak = Math.sin(q * 2 - tt * 6 + r * 0.22) * 0.8 + Math.sin(q * 5 + tt * 9 - r * 0.15) * 0.3;
        var dop = -Math.cos(q) * 0.25;                       // the left side (coming at us) is brighter
        var lv = band * 3.6 + streak + dop + boost * 1.2 - (r > RO - 6 ? 0.8 : 0);
        if (r > RO - 4 && hash(R(q * 40 + tt * 20), R(r)) < 0.5) continue;
        var ci = clamp(Math.floor(lv), -1, 4); if (ci < 0) continue; a.fillStyle = DPAL[ci]; a.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }
  function arc(a, cx, cy, tt, boost) {   // the far side of the disc, bent up and over the hole by the lens (and a thin one under it)
    for (var i = 0; i <= 140; i++) {
      var q = Math.PI + i / 140 * Math.PI, w = Math.sin(i / 140 * Math.PI), rr = RH + 3 + w * 5, s = Math.sin(q * 5 - tt * 7) * 0.5 + boost;
      a.fillStyle = s > 0.3 ? '#E8FFF9' : s > -0.2 ? '#7CF0E0' : '#19D3C5'; a.fillRect(R(cx + Math.cos(q) * rr), R(cy + Math.sin(q) * rr), 1, 1);
      if (w > 0.35) { a.fillStyle = '#0E7C88'; a.fillRect(R(cx + Math.cos(q) * (rr + 1)), R(cy + Math.sin(q) * (rr + 1)), 1, 1); a.fillStyle = s > 0 ? '#19D3C5' : '#0E7C88'; a.fillRect(R(cx + Math.cos(q) * (rr + 2)), R(cy + Math.sin(q) * (rr + 2)), 1, 1); }
    }
    for (i = 0; i <= 60; i++) { var q2 = i / 60 * Math.PI; a.fillStyle = '#19D3C5'; a.fillRect(R(cx + Math.cos(q2) * (RH + 2)), R(cy + Math.sin(q2) * (RH + 2)), 1, 1); }
  }
  function drawPlank(a, x, y, ang, k) {   // a loose deck board, 16 x 4, turned (pixel rotation)
    var L = R(26 * k), c = Math.cos(ang), s = Math.sin(ang);
    for (var i = -L / 2; i < L / 2; i++) for (var j = -2; j < 2; j++) { a.fillStyle = j === -2 ? '#C89A64' : j === 1 ? '#5A3418' : (i % 9 === 0 ? '#6A4020' : '#A0703E'); a.fillRect(R(x + i * c - j * s * 0.6), R(y + i * s * 0.35 + j * c), 1, 1); }
  }
  function drawGull(a, x, y, f, st, ang) {   // a 15 x 7 pixel gull; st > 1 stretches it along its flight toward the hole
    var P = f ? ['.......w.......', '......www......', 'ddww.wwwww.wwdd', '..wwwwwwwwwww..', '.....wwwww.....', '......g.g......', '...............'] : ['dd...........dd', '.dww.......wwd.', '..wwww.w.wwww..', '....wwwwwww....', '.....wwwww.....', '......g.g......', '...............'];
    var C = { w: '#E8E4F0', d: '#2A2436', g: '#E0A040' }, c = Math.cos(ang), s = Math.sin(ang);
    for (var j = 0; j < 7; j++) for (var i = 0; i < 15; i++) { var ch = P[j][i]; if (ch === '.') continue; var lx = (i - 7) * st, ly = (j - 3) / Math.sqrt(st);
      a.fillStyle = C[ch]; a.fillRect(R(x + lx * c - ly * s), R(y + lx * s + ly * c), Math.max(1, R(st * 0.8)), 1); }
  }

  LIV.draw = function (t) { t = clamp(t, 0, LIV.LEN); if (S.clip === 'hole') drawHole(t); else drawBreath(t); };
})();
