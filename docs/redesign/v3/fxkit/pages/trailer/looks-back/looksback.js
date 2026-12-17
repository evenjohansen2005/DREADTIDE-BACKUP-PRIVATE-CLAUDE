// THINGS THAT LOOK BACK AT YOU: three 9:16 TikTok clips (brief 208 loop, invented content). Opus 5.5, 2026-12-16.
// Everything is drawn on an ART canvas (540x960 + an 8 px margin for shakes) and shown at 2 screen px per art px (3 for a punch-in),
// nearest-neighbour. The gold fish is the fishing page's own Keg Grouper and GOLD look (lib/creatures.js + lib/pix.js are COPIES of
// fxkit/sea/, which stays untouched). Every eye is one function, eyeball(): a lit sphere whose iris sits where the gaze vector meets it,
// so "turning to look at you" is the iris sliding round the ball until it faces the lens.
(function () {
  'use strict';
  var W = 540, H = 960, M = 8, A, a, OUT, o, SC = 'gold-fish-looks', LB = window.LB = {};
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return (BAY[(y & 3) * 4 + (x & 3)] + .5) / 16; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function cl(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function ease(v) { v = cl(v, 0, 1); return v * v * (3 - 2 * v); }
  function eout(v) { v = cl(v, 0, 1); return 1 - (1 - v) * (1 - v) * (1 - v); }
  function seg(t, t0, t1) { return cl((t - t0) / (t1 - t0), 0, 1); }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  function mix(p, q, k) { return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }
  function rng(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function R(x, y, w, h, c) { a.fillStyle = c; a.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function px(ctx, x, y, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }

  // a vertical dithered gradient (pixel bands): stops = [[y, '#hex'], ...]
  function grad(ctx, x0, w, stops) {
    var y, x, i;
    for (i = 0; i < stops.length - 1; i++) {
      var y0 = stops[i][0], y1 = stops[i + 1][0], c0 = stops[i][1], c1 = stops[i + 1][1];
      for (y = y0; y < y1; y++) { var k = (y - y0) / (y1 - y0), st = Math.floor(k * 4); k = k * 4 - st;
        var lo = rgb(mix(hex(c0), hex(c1), st / 4)), hi = rgb(mix(hex(c0), hex(c1), Math.min(1, (st + 1) / 4)));
        for (x = x0; x < x0 + w; x++) { ctx.fillStyle = k > bay(x, y) ? hi : lo; ctx.fillRect(x, y, 1, 1); } }
    }
  }
  // a soft light as dithered pixels of one colour (baked once): strength at the centre, falls to 0 at r
  var glows = {};
  function glow(r, col, str, sq) {
    var key = r + col + str + (sq || 0); if (glows[key]) return glows[key];
    var c = cv(r * 2, r * 2), x = c.getContext('2d'), X, Y; x.fillStyle = col;
    for (Y = 0; Y < r * 2; Y++) for (X = 0; X < r * 2; X++) { var d = Math.hypot(X + .5 - r, (Y + .5 - r) * (sq || 1)) / r; if (d >= 1) continue; var I = Math.pow(1 - d, 1.6) * str; if (I > bay(X, Y)) x.fillRect(X, Y, 1, 1); }
    return (glows[key] = c);
  }
  function drawGlow(cx, cy, r, col, str, alpha, sq) { a.globalAlpha = alpha; a.drawImage(glow(r, col, str, sq), Math.round(cx - r), Math.round(cy - r)); a.globalAlpha = 1; }

  // ---------- THE EYE. cx, cy, r in art px. o.g = gaze [x, y] (z follows; [0,0] = straight at you). o.open 0..1, o.shape 'round' (a lid from above) or 'almond'
  var LT = (function () { var l = [-.45, -.6, .66], n = Math.hypot(l[0], l[1], l[2]); return [l[0] / n, l[1] / n, l[2] / n]; })();
  function eyeball(cx, cy, r, e) {
    var gx = e.g[0], gy = e.g[1], gz = e.gz !== undefined ? e.gz : Math.sqrt(Math.max(0, 1 - gx * gx - gy * gy)), ci = Math.cos(e.iris || .55), cr = Math.cos((e.iris || .55) * .8), cp = Math.cos(e.pupil || .26), open = e.open === undefined ? 1 : e.open;
    var S = e.scl.map(hex), I = e.irisC.map(hex), P = hex(e.pupilC || '#08060E'), L = hex(e.line || '#140A04'), LD = e.lidC ? e.lidC.map(hex) : null, X, Y, size = r * 2 + 2;
    var c = cv(size, size), x = c.getContext('2d'), im = x.createImageData(size, size), d = im.data;
    for (Y = 0; Y < size; Y++) for (X = 0; X < size; X++) {
      var nx = (X - r - .5 + .5) / r, ny = (Y - r - .5 + .5) / r, rr = nx * nx + ny * ny; if (rr > 1) continue;
      var nz = Math.sqrt(1 - rr), col, ring = Math.sqrt(rr) > 1 - 1.05 / r, j = (Y * size + X) * 4;
      if (e.shape === 'almond') { var lim = open * Math.pow(Math.max(0, 1 - nx * nx), .65); if (Math.abs(ny) > lim) { if (Math.abs(ny) <= lim + 1.4 / r && open > .02) { d[j] = L[0]; d[j + 1] = L[1]; d[j + 2] = L[2]; d[j + 3] = 255; } continue; } if (Math.abs(ny) > lim - 1.05 / r) ring = true; }
      var lidTop = 1 - 2 * open;
      if (e.shape !== 'almond' && ny < lidTop) { var lh = (ny - (-1)) / Math.max(.001, lidTop + 1), dl = nx * LT[0] + ny * LT[1] + nz * LT[2]; col = ring ? L : (ny > lidTop - 1.6 / r ? L : (dl > .75 ? LD[2] : dl > .35 ? LD[1] : LD[0])); d[j] = col[0]; d[j + 1] = col[1]; d[j + 2] = col[2]; d[j + 3] = 255; continue; }
      if (ring) col = L;
      else {
        var dot = nx * gx + ny * gy + nz * gz;
        if (dot > cp) col = P;
        else if (dot > ci) { col = dot < cr ? I[0] : ((nx - gx) * -.6 + (ny - gy) * -.8 > .05 ? I[2] : I[1]); }
        else { var dl2 = nx * LT[0] + ny * LT[1] + nz * LT[2]; col = dl2 > .8 ? S[2] : dl2 > .25 ? S[1] : S[0]; if (e.rim && rr > .72 && dl2 <= .8) col = e.rim(nx, ny, S); }
      }
      d[j] = col[0]; d[j + 1] = col[1]; d[j + 2] = col[2]; d[j + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    var gs = Math.max(2, Math.round(r / 6.5)), gxp = Math.round(r * .55), gyp = Math.round(r * .45);           // the glint: a reflection of the light, so it stays put
    if (open > .45) { x.fillStyle = '#FFFFFF'; x.fillRect(gxp, gyp + (e.shape === 'almond' ? Math.round(r * .35) : 0), gs, gs); x.fillRect(gxp + gs + 1, gyp + gs + 1 + (e.shape === 'almond' ? Math.round(r * .35) : 0), Math.max(1, gs >> 1), Math.max(1, gs >> 1)); }
    a.drawImage(c, Math.round(cx - r - 1), Math.round(cy - r - 1));
  }
  // a 4-point sparkle
  function sparkle(x, y, s, c) { x = Math.round(x); y = Math.round(y); R(x - s, y, s * 2 + 1, 1, c); R(x, y - s, 1, s * 2 + 1, c); if (s > 5) { R(x - (s >> 1), y - 1, s + 1, 3, c); R(x - 1, y - (s >> 1), 3, s + 1, c); } if (s > 2) { R(x - 1, y - 1, 3, 3, c); px(a, x, y, '#FFFFFF'); } }
  function shake(t, t0, dur, amp, seed) { if (t < t0 || t > t0 + dur) return [0, 0]; var k = 1 - (t - t0) / dur, f = Math.floor((t - t0) / 33); return [Math.round(Math.sin(f * 2.7 + seed) * amp * k), Math.round(Math.cos(f * 1.9 + seed) * amp * k)]; }
  function bline(x0, y0, x1, y1, c) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, er = dx + dy; a.fillStyle = c; for (var n = 0; n < 4000; n++) { a.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx; } if (e2 <= dx) { er += dx; y0 += sy; } } }
  function dim(alpha, col) { if (alpha <= 0) return; a.globalAlpha = alpha; a.fillStyle = col || '#03040A'; a.fillRect(-M, -M, W + 2 * M, H + 2 * M); a.globalAlpha = 1; }
  function step(v, n) { return Math.floor(v * n + 1e-6) / n; }                                       // posterized fades read as pixel art

  // =====================================================================================================================
  // 1. GOLD-FISH-LOOKS (4.6 s). "I caught a gold fish. It's looking at me."
  // 0 gleaming gold grouper held up on the line against a bright sea, sparkles / 1500-2400 the eye turns from the side to you, the fish goes still
  // 1900 the shine stops (band, sparkles), the sky dims a step at a time / 2900 punch-in 3x on the head / 3500-3950 one slow blink / 4600 end
  var F = { LEN: 4600, u: 380, ph: 8 }, fishBg, fishFr = [];
  function fishBake() {
    var sp = CREATURES.by.grouper, i;
    for (i = 0; i < F.ph; i++) fishFr.push(PIX.frame(sp, i / F.ph, F.u, 1, Object.assign({}, sp.pix || {}, { eye: false })));
    var e = sp.eyes[0]; F.eye = fishFr.map(function (fr, i) { var q = CREATURES.warp(sp, e.x, e.y, i / F.ph, 1); return [q[0] * F.u + fr.ox, q[1] * F.u + fr.oy]; });
    F.mouth = fishFr.map(function (fr, i) { var q = CREATURES.warp(sp, .01, .1, i / F.ph, 1); return [q[0] * F.u + fr.ox, q[1] * F.u + fr.oy]; });
    fishBg = cv(W + 2 * M, H + 2 * M); var x = fishBg.getContext('2d'); x.translate(M, M);
    grad(x, -M, W + 2 * M, [[-M, '#1E6CC8'], [260, '#4FA8EA'], [520, '#9ED8F4'], [600, '#FFE7A8'], [616, '#FFE7A8']]);
    grad(x, -M, W + 2 * M, [[616, '#2B86C8'], [700, '#1D6AAE'], [H + M, '#124C88']]);
    var r = rng(7); x.fillStyle = '#BFE6FF'; for (i = 0; i < 70; i++) { var wx = Math.floor(r() * W), wy = 624 + Math.floor(Math.pow(r(), .8) * 230), wl = 4 + Math.floor(r() * 14 * (wy - 600) / 200); x.fillRect(wx, wy, wl, 1); }
    x.fillStyle = '#FFFFFF'; [[60, 120, 70], [380, 210, 90], [250, 70, 50], [440, 470, 60]].forEach(function (c) { x.fillRect(c[0], c[1], c[2], 8); x.fillRect(c[0] + 10, c[1] - 6, c[2] * .5, 6); x.fillRect(c[0] + c[2] * .35, c[1] - 11, c[2] * .4, 5); x.fillStyle = '#D6EEFF'; x.fillRect(c[0], c[1] + 8, c[2], 2); x.fillStyle = '#FFFFFF'; });
    // our ship's rail at the bottom: the deck you are standing on
    x.fillStyle = '#3A1E0C'; x.fillRect(-M, 846, W + 2 * M, 130); x.fillStyle = '#7A4A22'; x.fillRect(-M, 850, W + 2 * M, 16); x.fillStyle = '#A86A34'; x.fillRect(-M, 850, W + 2 * M, 4);
    for (i = -1; i < 8; i++) { var bx = i * 80 + 20; x.fillStyle = '#3A1E0C'; x.fillRect(bx - 1, 866, 22, 110); x.fillStyle = '#6A3E1C'; x.fillRect(bx, 866, 20, 110); x.fillStyle = '#8E5A2C'; x.fillRect(bx, 866, 5, 110); }
    x.fillStyle = '#5A3418'; x.fillRect(-M, 900, W + 2 * M, 12); x.fillStyle = '#3A1E0C'; x.fillRect(-M, 912, W + 2 * M, 2);
  }
  function fishDraw(t) {
    var still = ease(seg(t, 1500, 2200)), shineOn = t < 1900, k = t < 2900 ? 2 : 3;
    a.drawImage(fishBg, -M, -M);
    // the sun's light behind the fish (the story light) and the sea glitter: both die when it looks at you
    var sunA = 1 - step(seg(t, 1900, 2600), 3) * .75;
    drawGlow(270, 330, 300, '#FFF6C8', .9, .5 * sunA);
    var fi = Math.floor(((Math.min(t, 1500) / 1000 * 1.1) % 1) * F.ph) % F.ph;      // the swim stops dead when it starts to turn
    var fr = fishFr[fi], bob = Math.round(Math.sin(t / 420) * 5 * (1 - still)), sw = Math.round(Math.sin(t / 610) * 3 * (1 - still));
    var X0 = Math.round(270 - fr.w / 2 + 30) + sw, Y0 = Math.round(430 - fr.h / 2) + bob;
    // the line from the top to the hook in its lip
    var mq = F.mouth[fi], hx = X0 + mq[0], hy = Y0 + mq[1];
    bline(hx + 26, -M, hx + 2, hy - 10, '#F4F8FF'); bline(hx + 27, -M, hx + 3, hy - 10, '#9AB4D0');
    // the dim: the sky goes a step darker each 230 ms after the shine stops (before the fish is drawn, so only the world dims)
    var dm = step(seg(t, 1900, 2700), 4) * .32; dim(dm, '#0A1430');
    drawGlow(X0 + fr.w / 2, Y0 + fr.h / 2, 250, '#FFD86A', .75, .55 * (shineOn ? 1 : 1 - step(seg(t, 1900, 2300), 3) * .8));
    var st = shineOn ? Math.floor(t / 90) : 0, gold = PIX.special(fr.c, 'gold', st);
    a.drawImage(gold, X0, Y0);
    if (!shineOn) { var dl = step(seg(t, 1900, 2400), 3) * .2; if (dl > 0) { var tmp = cv(gold.width, gold.height), tx = tmp.getContext('2d'); tx.drawImage(gold, 0, 0); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = 'rgba(40,16,40,' + dl + ')'; tx.fillRect(0, 0, tmp.width, tmp.height); a.drawImage(tmp, X0, Y0); } }
    // the hook through the lip
    R(hx - 2, hy - 12, 2, 10, '#D8E2EE'); R(hx - 2, hy - 2, 7, 2, '#D8E2EE'); R(hx + 4, hy - 5, 2, 4, '#D8E2EE'); R(hx - 3, hy - 12, 1, 12, '#4A5668');
    // THE EYE: drawn bigger than the fishing page's (r 20 art px against 14), a cream ball with an amber iris
    var eq = F.eye[fi], ex = X0 + eq[0] + 2, ey = Y0 + eq[1] + 4, turn = ease(seg(t, 1500, 2400));
    var g = [-.78 * (1 - turn), .08 * (1 - turn)], blink = t > 3500 && t < 3950 ? Math.sin(seg(t, 3500, 3950) * Math.PI) : 0;
    eyeball(ex, ey, 27, { g: g, iris: .6, pupil: .24 + .1 * step(seg(t, 2300, 2700), 2), scl: ['#C8B488', '#F4EAD0', '#FFFFFF'], irisC: ['#4A1E04', '#C46E12', '#FFB83C'], open: 1 - step(blink, 6), lidC: ['#8A5208', '#D89A22', '#FFD86A'], line: '#2E1604' });
    [[0, .30, .30], [600, .62, .24], [1150, .45, .62]].forEach(function (gm) { var ag = (t - gm[0]) / 420; if (ag < 0 || ag > 1) return; var sz = Math.round(Math.sin(ag * Math.PI) * 16) + 3; sparkle(X0 + fr.w * gm[1], Y0 + fr.h * gm[2], sz, '#FFFFFF'); });
    // gold sparkles: born only while it shines; the last ones fade out
    var r = rng(31), i;
    for (i = 0; i < 70; i++) { var born = r() * 2400 - 500, life = 260 + r() * 260, sx = X0 + 20 + r() * (fr.w - 40), sy = Y0 + r() * fr.h * .9 + 10; if (i % 3 === 0) { sx = 270 + (r() - .5) * 500; sy = 430 + (r() - .5) * 420; }
      if (born > 1900) continue; var age = (t - born) / life; if (age < 0 || age > 1) continue; var s = (age < .5 ? Math.round(age * 2 * 6) : Math.round((1 - age) * 2 * 6)) + 2; sparkle(sx, sy, s, i % 2 ? '#FFF2A8' : '#FFFFFF'); }
    return { k: k, cx: k === 2 ? 270 : cl(Math.round(ex + 40), 180, 360), cy: k === 2 ? 480 : cl(Math.round(ey + 90), 320, 640) };
  }

  // =====================================================================================================================
  // 2. CRATE-WITH-AN-EYE (4.6 s). "Lowered the line. Felt a tug. Pulled up a crate with an eye on the lid. The eye blinked."
  // 0 dark water, a slack line sinking past a faint shape far below / 550 THE TUG: the line snaps taut (white line, shake)
  // 700-2100 the crate rises into the shaft of light / 2250-2550 a crack in the lid opens into ONE eye / 2700 looks left, 3050 right
  // 3400 snaps to you (pupil dilates) / 3950-4300 blink / 4600 end
  var CR = { LEN: 4600 }, crBg, crate, crShaft;
  function crateBake() {
    crBg = cv(W + 2 * M, H + 2 * M); var x = crBg.getContext('2d'), i; x.translate(M, M);
    grad(x, -M, W + 2 * M, [[-M, '#1A6A8E'], [200, '#0E4A6E'], [520, '#072E4A'], [H + M, '#020C18']]);
    var r = rng(3); for (i = 0; i < 160; i++) { x.fillStyle = r() < .5 ? '#2A7A9A' : '#14506E'; x.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1 + (r() < .2 ? 1 : 0)); }
    // the shaft of light from the surface: the one story light
    crShaft = cv(W + 2 * M, H + 2 * M); var s = crShaft.getContext('2d'), X, Y;
    for (Y = 0; Y < H + 2 * M; Y++) for (X = 0; X < W + 2 * M; X++) { var cx = 300 + (Y - M) * -.12, hw = 70 + Y * .16, d = Math.abs(X - M - cx) / hw; if (d > 1) continue; var I = (1 - d) * (1 - Y / (H * 1.15)) * 1.1; if (I > bay(X, Y)) { s.fillStyle = I > .55 ? '#9FE4F0' : '#5CB8D0'; s.fillRect(X, Y, 1, 1); } }
    // THE CRATE (seen lid-on, 232 x 204 art px): planks, battens, a diagonal brace, iron corners, a rope sling on top
    var CS = 1.5; crate = cv(360, 375); var c = crate.getContext('2d'), w0 = 4, h0 = 40, cw = 232, ch = 204;
    function cr(xx, y, w, h, col) { c.fillStyle = col; var X0 = Math.round(xx * CS), Y0 = Math.round(y * CS); c.fillRect(X0, Y0, Math.max(1, Math.round((xx + w) * CS) - X0), Math.max(1, Math.round((y + h) * CS) - Y0)); }
    cr(w0, h0, cw, ch, '#26140A');
    for (i = 0; i < 5; i++) { var py = h0 + 3 + i * 40; cr(w0 + 3, py, cw - 6, 36, '#A8743E'); cr(w0 + 3, py, cw - 6, 4, '#D0A066'); cr(w0 + 3, py + 30, cw - 6, 6, '#7E5028');
      for (var g = 0; g < 7; g++) { var gx = w0 + 14 + ((g * 37 + i * 53) % (cw - 30)); cr(gx, py + 10 + (g % 3) * 6, 10 + (g % 4) * 5, 1, '#8A5A2E'); } }
    // the seam the eye will open in: between plank 2 and 3 (a dark line through the middle)
    cr(w0 + 3, h0 + 101, cw - 6, 3, '#26140A');
    cr(w0 + 3, h0 + 3, 26, ch - 6, '#26140A'); cr(w0 + 5, h0 + 3, 22, ch - 6, '#8E5C2C'); cr(w0 + 5, h0 + 3, 4, ch - 6, '#B07A42');
    cr(w0 + cw - 29, h0 + 3, 26, ch - 6, '#26140A'); cr(w0 + cw - 27, h0 + 3, 22, ch - 6, '#8E5C2C'); cr(w0 + cw - 27, h0 + 3, 4, ch - 6, '#B07A42');
    for (i = 0; i < 4; i++) { var bx = [w0, w0 + cw - 30][i & 1], by = [h0, h0 + ch - 30][i >> 1]; cr(bx, by, 30, 30, '#26140A'); cr(bx + 2, by + 2, 26, 26, '#5A6470'); cr(bx + 2, by + 2, 26, 4, '#8A96A4'); cr(bx + 12, by + 12, 6, 6, '#26140A'); cr(bx + 12, by + 12, 2, 2, '#AAB6C4'); }
    for (i = 0; i < 6; i++) { cr(w0 + 40 + i * 30, h0 + 18, 3, 3, '#3A2410'); cr(w0 + 40 + i * 30, h0 + ch - 20, 3, 3, '#3A2410'); }
    // the rope sling the hook caught in
    c.fillStyle = '#26140A'; for (i = 0; i < 2; i++) { var sx0 = i ? w0 + cw - 40 : w0 + 40; for (var k2 = 0; k2 <= 40; k2++) { var tt = k2 / 40, xx = sx0 + (120 - sx0) * tt, yy = h0 + 2 - Math.sin(tt * Math.PI / 2) * 34; cr(Math.round(xx) - 2, Math.round(yy) - 2, 5, 5, '#26140A'); } }
    for (i = 0; i < 2; i++) { var sx1 = i ? w0 + cw - 40 : w0 + 40; for (var k3 = 0; k3 <= 40; k3++) { var t3 = k3 / 40, x3 = sx1 + (120 - sx1) * t3, y3 = h0 + 2 - Math.sin(t3 * Math.PI / 2) * 34; cr(Math.round(x3) - 1, Math.round(y3) - 1, 3, 3, (k3 % 4 < 2) ? '#D8B878' : '#A88848'); } }
  }
  function crateDraw(t) {
    var taut = t >= 550, sh = shake(t, 550, 260, 6, 1), sh2 = shake(t, 3400, 160, 3, 4);
    a.drawImage(crBg, -M, -M);
    a.globalAlpha = .28; a.drawImage(crShaft, -M, -M); a.globalAlpha = 1;
    // drifting specks rise faster while the crate rises
    var r = rng(11), i, rise = eout(seg(t, 580, 1750)), cy;
    for (i = 0; i < 60; i++) { var sx = r() * W, sp = 20 + r() * 40, yy = ((r() * H - t / 1000 * sp - (t > 580 ? (Math.min(t, 1750) - 580) / 1000 * 300 * r() : 0)) % H + H) % H; R(sx, yy, 1, t > 580 && t < 1750 ? 4 : 1, '#3A8AAA'); }
    cy = 960 + 200 - rise * (960 + 200 - 500);                         // the crate's centre
    if (t < 700) cy = 1050 - Math.sin(t / 300) * 4;
    var crx = 270 - 180 + Math.round(Math.sin(t / 700) * 3), cry = Math.round(cy - 213);
    // the line: slack and sinking, then snapped straight down to the sling
    var top = [276, -M];
    if (!taut) { var bot = 960 + 20; a.fillStyle = '#CFE6F0'; for (var yl = -M; yl < bot; yl++) { var k = (yl + M) / (bot + M), xl = 276 + Math.sin(k * 5 + t / 260) * 18 * k; a.fillRect(Math.round(xl), yl, 2, 1); } }
    else { var hy = cry + 12, flash = t < 700; bline(top[0], top[1], crx + 180, hy, flash ? '#FFFFFF' : '#CFE6F0'); bline(top[0] + 1, top[1], crx + 181, hy, flash ? '#FFFFFF' : '#7FB0C4'); if (flash) { bline(top[0] - 1, top[1], crx + 179, hy, '#BFF4FF'); bline(top[0] + 2, top[1], crx + 182, hy, '#BFF4FF'); } }
    // how lit the crate is: dark down deep, full in the shaft (4 steps)
    var lit = step(cl(.25 + (1010 - cy) / 420, 0, 1), 4);
    a.save(); a.translate(sh[0] + sh2[0], sh[1] + sh2[1]);
    var cc = crate; if (lit < 1) { var tmp = cv(crate.width, crate.height), tx = tmp.getContext('2d'); tx.drawImage(crate, 0, 0); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = 'rgba(2,14,28,' + (1 - lit) * .9 + ')'; tx.fillRect(0, 0, tmp.width, tmp.height); cc = tmp; }
    a.drawImage(cc, crx, cry);
    // the hook in the sling
    var hx = crx + 180, hy2 = cry + 10; R(hx - 1, hy2 - 14, 3, 16, '#D8E2EE'); R(hx - 1, hy2 + 2, 11, 3, '#D8E2EE'); R(hx + 8, hy2 - 4, 3, 7, '#D8E2EE');
    // bubbles off the crate while it rises
    var rb = rng(17); for (i = 0; i < 40; i++) { var bt = 560 + rb() * 1300, bx = crx + 10 + rb() * 340, age = (t - bt) / 900; if (age < 0 || age > 1) continue; var by = cry + 360 - age * 420 - (1 - age) * 0, br = 2 + Math.floor(rb() * 3); a.fillStyle = '#9FE4F0'; a.fillRect(Math.round(bx - br), Math.round(by), br * 2 + 1, 1); a.fillRect(Math.round(bx - br), Math.round(by + br * 2), br * 2 + 1, 1); a.fillRect(Math.round(bx - br), Math.round(by), 1, br * 2); a.fillRect(Math.round(bx + br), Math.round(by), 1, br * 2); }
    // THE EYE in the lid seam: the one focal glow
    var ex = crx + 186, ey = cry + 214, op = t < 2250 ? 0 : ease(seg(t, 2250, 2550)), bl = t > 3950 && t < 4300 ? Math.sin(seg(t, 3950, 4300) * Math.PI) : 0;
    if (t >= 2150) {
      var crack = seg(t, 2150, 2260); if (op < .05) { R(ex - Math.round(60 * crack), ey - 2, Math.round(120 * crack), 4, '#000000'); R(ex - Math.round(30 * crack), ey - 1, Math.round(60 * crack), 2, '#C8FF5A'); }
      drawGlow(ex, ey, 130, '#C8FF5A', .85, .45 * op * (1 - bl * .7));
      var gz = [[0, 0], [0, .45]], gv;
      if (t < 2700) gv = [0, .45 - .45 * ease(seg(t, 2450, 2700))], gv[0] = -.72 * ease(seg(t, 2450, 2700));
      else if (t < 3050) gv = [-.72 + 1.44 * ease(seg(t, 2850, 3050)), -.1 * ease(seg(t, 2850, 3050))];
      else gv = [.72 * (1 - eout(seg(t, 3300, 3420))), -.1 * (1 - eout(seg(t, 3300, 3420)))];
      eyeball(ex, ey, 56, { shape: 'almond', g: gv, open: op * (1 - step(bl, 5)) * .78, iris: .52, pupil: t > 3420 ? .3 : .2, scl: ['#A89878', '#E6DCC0', '#FFFCEC'], irisC: ['#2E4A04', '#9AD626', '#E4FF7A'], line: '#100602',
        rim: function (nx, ny, S) { return S[0]; } });
    }
    a.restore();
    if (t >= 550 && t < 640) dim(.22, '#DFFBFF');
    return { k: 2, cx: 270, cy: 480 };
  }

  // =====================================================================================================================
  // 3. PEARL-LOOKS-BACK (4.0 s). A chest opens in gold light, gold and rubies spill, a big pearl rolls to the front: it has a pupil.
  // 0 the chest shakes, gold light leaking from its seams / 250 THE LID FLIES OPEN (flash), gold and rubies burst / 1150 the pearl pops up
  // 1450-2300 it falls forward and rolls to the front (the iris flashes past once mid-roll) / 2450-3050 the pupil swivels to you
  // 2950-3350 everything but the pearl goes dark / 3650 the pupil tightens / 4000 end
  var PR = { LEN: 4000 }, prBg, coins = [];
  function pearlBake() {
    prBg = cv(W + 2 * M, H + 2 * M); var x = prBg.getContext('2d'), i; x.translate(M, M);
    grad(x, -M, W + 2 * M, [[-M, '#0A0C22'], [380, '#1A1438'], [500, '#2A1A30']]);
    // the hold's back wall: dark beams
    for (i = 0; i < 7; i++) { x.fillStyle = '#120A1A'; x.fillRect(i * 84 - 10, -M, 6, 508); }
    // the deck planks running toward you
    grad(x, -M, W + 2 * M, [[500, '#3A2418'], [H + M, '#1C0E0A']]);
    for (i = 0; i < 12; i++) { var y = 500 + Math.round(Math.pow(i / 11, 1.6) * 470); x.fillStyle = '#120806'; x.fillRect(-M, y, W + 2 * M, 2); }
    for (i = -6; i < 14; i++) { x.fillStyle = '#120806'; for (var y2 = 500; y2 < H + M; y2++) { var xx = 270 + (i * 60 - 270 + 30) * (.55 + (y2 - 500) / 470 * .9); x.fillRect(Math.round(xx), y2, 1, 1); } }
    x.fillStyle = '#4A2A1A'; x.fillRect(-M, 500, W + 2 * M, 3);
    var r = rng(5);
    for (i = 0; i < 64; i++) { var ang = -Math.PI / 2 + (r() - .5) * 2.3, sp = 380 + r() * 620, land = 560 + r() * 330, ruby = r() < .28; coins.push({ x0: 210 + r() * 120, y0: 440, vx: Math.cos(ang) * sp * .9, vy: Math.sin(ang) * sp - 150, land: land, ruby: ruby, t0: 250 + r() * 240, spin: r() * 4 }); }
  }
  var CH = { x: 150, y: 400, w: 240 };                               // the chest's front box: x 150-390, y 400-530
  function coinAt(c, t) { var g = 2200, tt = (t - c.t0) / 1000; if (tt < 0) return null; var y = c.y0 + c.vy * tt + g * tt * tt / 2, x = c.x0 + c.vx * tt;
    var A2 = g / 2, B = c.vy, C2 = c.y0 - c.land, tl = (-B + Math.sqrt(B * B - 4 * A2 * C2)) / (2 * A2); if (tt >= tl) return { x: c.x0 + c.vx * tl, y: c.land, rest: true }; return { x: x, y: y, rest: false }; }
  function drawCoin(c, p, t) {
    var x = Math.round(p.x), y = Math.round(p.y);
    if (c.ruby) { R(x - 4, y - 1, 9, 3, '#3A0408'); R(x - 3, y - 3, 7, 7, '#3A0408'); R(x - 2, y - 4, 5, 9, '#3A0408'); R(x - 3, y - 1, 7, 3, '#D8203A'); R(x - 2, y - 3, 5, 7, '#D8203A'); R(x - 1, y - 3, 2, 3, '#FF8A9A'); R(x, y + 1, 2, 2, '#8A0C1E'); return; }
    var wv = p.rest ? 7 : [7, 5, 3, 5][Math.floor(t / 70 + c.spin) % 4]; var hw = wv >> 1;
    R(x - hw - 1, y - 3, wv + 2, 7, '#5A3404'); R(x - hw, y - 4, wv, 9, '#5A3404'); R(x - hw, y - 3, wv, 7, '#FFC83A'); if (wv > 3) { R(x - hw, y - 3, 2, 2, '#FFF4B0'); R(x + hw - 2, y + 1, 2, 2, '#C88A14'); }
  }
  function chestBack(t, open) {
    var x0 = CH.x, y0 = CH.y;
    if (!open) return;
    // the open lid, tipped back: dark inside, lit gold at its lower edge
    R(x0 + 4, y0 - 150, CH.w - 8, 150, '#1A0604'); R(x0 + 7, y0 - 147, CH.w - 14, 144, '#5E2018'); R(x0 + 16, y0 - 138, CH.w - 32, 126, '#3A120C');
    R(x0 + 16, y0 - 40, CH.w - 32, 28, '#8A4A1A'); R(x0 + 7, y0 - 147, CH.w - 14, 8, '#C8902A'); R(x0 + 40, y0 - 147, 12, 144, '#C8902A'); R(x0 + CH.w - 52, y0 - 147, 12, 144, '#C8902A');
    // the gold heaped inside
    R(x0 + 10, y0 - 22, CH.w - 20, 30, '#3A2004'); for (var i = 0; i < 26; i++) { var cx = x0 + 20 + (i * 37 % (CH.w - 40)), cy = y0 - 14 - ((i * 13) % 14); R(cx - 6, cy - 3, 13, 7, '#7A4E08'); R(cx - 5, cy - 3, 11, 5, i % 4 ? '#FFC83A' : '#FFE27A'); R(cx - 4, cy - 3, 3, 1, '#FFF8D0'); }
  }
  function chestFront(t, open) {
    var x0 = CH.x, y0 = CH.y, w = CH.w, h = 130, rt = open ? 0 : Math.round(Math.sin(t / 30) * 2 * seg(t, 0, 200)), lift = open ? 0 : Math.round(seg(t, 120, 250) * 3);
    R(x0, y0, w, h, '#1A0604'); R(x0 + 3, y0 + 3, w - 6, h - 6, '#8A2E22'); R(x0 + 3, y0 + 3, w - 6, 6, '#B44434'); R(x0 + 3, y0 + h - 18, w - 6, 15, '#5E1C14');
    for (var i = 0; i < 4; i++) R(x0 + 3, y0 + 34 + i * 24, w - 6, 2, '#5E1C14');
    R(x0, y0, w, 12, '#1A0604'); R(x0 + 2, y0 + 2, w - 4, 8, '#FFC440'); R(x0 + 2, y0 + 2, w - 4, 2, '#FFF0A0');
    R(x0, y0 + h - 14, w, 14, '#1A0604'); R(x0 + 2, y0 + h - 12, w - 4, 10, '#FFC440'); R(x0 + 2, y0 + h - 12, w - 4, 2, '#FFF0A0');
    [24, w - 46].forEach(function (bx) { R(x0 + bx, y0, 22, h, '#1A0604'); R(x0 + bx + 2, y0, 18, h, '#FFC440'); R(x0 + bx + 2, y0, 4, h, '#FFF0A0'); R(x0 + bx + 16, y0, 4, h, '#C88A14'); });
    R(x0 + w / 2 - 16, y0 + 10, 32, 38, '#1A0604'); R(x0 + w / 2 - 14, y0 + 12, 28, 34, '#FFD24A'); R(x0 + w / 2 - 4, y0 + 22, 8, 10, '#1A0604'); R(x0 + w / 2 - 2, y0 + 30, 4, 10, '#1A0604');
    if (!open) {   // the closed lid, rattling, light leaking out of the seam
      var ly = y0 - 70 - lift; a.save(); a.translate(rt, 0);
      R(x0, ly, w, 72, '#1A0604'); R(x0 + 3, ly + 10, w - 6, 60, '#A8483A'); R(x0 + 12, ly + 3, w - 24, 10, '#A8483A'); R(x0 + 3, ly + 10, w - 6, 5, '#C86050');
      [24, w - 46].forEach(function (bx) { R(x0 + bx + 2, ly + 2, 18, 68, '#FFC440'); R(x0 + bx + 2, ly + 2, 4, 68, '#FFF0A0'); });
      a.restore();
      R(x0 + 4, y0 - 2 - lift, w - 8, 2 + lift, '#FFF6C0');
      var r = rng(Math.floor(t / 66)); for (i = 0; i < 6; i++) { var bx2 = x0 + 10 + r() * (w - 20); R(bx2, y0 - 8 - lift - r() * 30, 1, 6 + r() * 12, '#FFE8A0'); }
    }
  }
  function pearlDraw(t) {
    var open = t >= 250, sh = shake(t, 250, 280, 7, 2), fl = t >= 250 && t < 330;
    a.save(); a.translate(sh[0], sh[1]);
    a.drawImage(prBg, -M, -M);
    // THE STORY LIGHT: gold from the chest, washing the wall and the deck
    var gl = open ? 1 : .5 + .2 * Math.sin(t / 40);
    drawGlow(270, 420, 330, '#FFC850', .95, .5 * gl);
    drawGlow(270, 600, 260, '#FFB030', .7, .35 * gl, 1.8);
    if (open) { var r0 = rng(21); for (var i = 0; i < 9; i++) { var an = -Math.PI / 2 + (r0() - .5) * 1.7, len = 300 + r0() * 200, pa = seg(t, 250, 650) * (1 - .5 * seg(t, 900, 2000)); a.globalAlpha = .22 * pa; a.fillStyle = '#FFE48A'; for (var k = 0; k < len; k += 2) { var w2 = 2 + k * .07; a.fillRect(Math.round(270 + Math.cos(an) * k - w2 / 2), Math.round(395 + Math.sin(an) * k), Math.round(w2), 2); } } a.globalAlpha = 1; }
    chestBack(t, open);
    // THE PEARL'S PATH
    var P = pearlPos(t);
    if (P && P.behind) pearlDraw1(P, t, false);
    chestFront(t, open);
    var ps = coins.map(function (c) { return coinAt(c, t); });
    coins.forEach(function (c, i) { if (ps[i] && ps[i].rest) drawCoin(c, ps[i], t); });
    coins.forEach(function (c, i) { if (ps[i] && !ps[i].rest) drawCoin(c, ps[i], t); });
    if (fl) dim(.75, '#FFF4C8');
    // everything but the pearl goes dark, a step at a time
    var dk = step(seg(t, 2950, 3350), 4) * .93; dim(dk);
    if (P && !P.behind) pearlDraw1(P, t, dk > 0);
    a.restore();
    return { k: 2, cx: 270, cy: 480 };
  }
  var PR_R = 78, PX0 = 270, PY_END = 790;
  function pearlPos(t) {
    if (t < 1150) return null;
    var x = PX0, y, roll = 0, behind = false;
    if (t < 1450) { var k = eout(seg(t, 1150, 1450)); y = 470 - k * 150; behind = true; roll = 0; }
    else if (t < 1820) { var k2 = seg(t, 1450, 1820); y = 320 + (690 - 320) * k2 * k2 - Math.sin(k2 * Math.PI) * 60; roll = k2 * 1.2; }
    else if (t < 1980) { var k3 = seg(t, 1820, 1980); y = 690 - Math.sin(k3 * Math.PI) * 22; roll = 1.2 + k3 * .5; }
    else { var k4 = eout(seg(t, 1980, 2450)); y = 690 + (PY_END - 690) * k4; roll = 1.7 + k4 * 1.9 * 52 / 78; }
    return { x: x, y: Math.round(y), roll: roll, behind: behind };
  }
  function pearlDraw1(P, t, dark) {
    // its own light: cool white, the focal glow once the gold dies
    var gk = dark ? 1 : step(seg(t, 2450, 2900), 2) * .5;
    if (!P.behind) { a.globalAlpha = dark ? .2 : .55; a.fillStyle = '#0C0408'; a.fillRect(P.x - 70, P.y + PR_R - 8, 140, 10); a.fillRect(P.x - 56, P.y + PR_R - 10, 112, 14); a.globalAlpha = 1; }
    if (gk > 0) drawGlow(P.x, P.y, 210, '#E8E4FF', .8, .5 * gk);
    // the gaze: the iris rides round with the roll (it flashes past you once), stops looking down at the deck, then swivels up to you
    var ang = P.roll - 3.6 + 1.25, v = [.12, Math.sin(ang), Math.cos(ang)], sw = ease(seg(t, 2450, 3050));
    if (t >= 2450) { var rs = [.12, Math.sin(1.25), Math.cos(1.25)]; v = [rs[0] * (1 - sw), rs[1] * (1 - sw), rs[2] * (1 - sw) + sw]; }
    var vn = Math.hypot(v[0], v[1], v[2]); v = [v[0] / vn, v[1] / vn, v[2] / vn];
    eyeball(P.x, P.y, PR_R, { g: [v[0], v[1]], gz: v[2], iris: .56, pupil: t > 3650 ? .15 : .27, scl: ['#B4A8CC', '#F2ECF4', '#FFFFFF'], irisC: ['#1A1030', '#5A4A9A', '#A89AE0'], line: '#1A1024',
      rim: function (nx, ny) { return (nx + ny) > .3 ? [255, 190, 220] : [170, 214, 255]; } });
  }

  // =====================================================================================================================
  var SCENES = { 'gold-fish-looks': { len: F.LEN, bake: fishBake, draw: fishDraw }, 'crate-with-an-eye': { len: CR.LEN, bake: crateBake, draw: crateDraw }, 'pearl-looks-back': { len: PR.LEN, bake: pearlBake, draw: pearlDraw } };
  LB.SCENES = Object.keys(SCENES);
  LB.setup = function (opt) {
    SC = opt.scene && SCENES[opt.scene] ? opt.scene : SC; OUT = opt.canvas; OUT.width = 1080; OUT.height = 1920; o = OUT.getContext('2d');
    A = cv(W + 2 * M, H + 2 * M); a = A.getContext('2d'); a.imageSmoothingEnabled = false;
    var t0 = performance.now(); SCENES[SC].bake(); LB.bakeMs = Math.round(performance.now() - t0); LB.LEN = SCENES[SC].len; LB.scene = SC;
    return Promise.resolve();
  };
  LB.draw = function (t) {
    a.setTransform(1, 0, 0, 1, M, M); a.globalAlpha = 1; a.fillStyle = '#000'; a.fillRect(-M, -M, W + 2 * M, H + 2 * M);
    var cam = SCENES[SC].draw(t), k = cam.k, vw = Math.round(1080 / k), vh = Math.round(1920 / k);
    var sx = Math.round(cam.cx - vw / 2) + M, sy = Math.round(cam.cy - vh / 2) + M;
    o.imageSmoothingEnabled = false; o.fillStyle = '#000'; o.fillRect(0, 0, 1080, 1920); o.drawImage(A, sx, sy, vw, vh, 0, 0, vw * k, vh * k);
  };
})();
