/* a07 MYTHICAL: "THE SUN IS EATEN, AND THE WORLD FALLS UP" (army round 1, soldier a07, Opus 5.5).
   LEGENDARY is light pouring DOWN from a sun and gold falling DOWN. My MYTHICAL is the inverse on every axis:
   the LEGENDARY sun is eclipsed (light is drunk, not poured), the world drops to a 3-tone silhouette lit from above
   by the crimson corona, gravity reverses (water, coins and the chest fall UP), the camera tilts UP for the first time,
   and the word MYTHICAL rises from below. Then gravity returns and the chest lands in a red night (the afterglow).
   Everything is drawn on a 640x360 ART buffer (1 art px = 2 screen px) and scaled up once: one pixel size per frame.
   draw(t) is a pure function of t (seekable for filming). */
(function () {
  'use strict';
  var AW = 640, AH = 360, SUNX = 320, SUNY = 50, HORIZON = 155;
  var T = {
    restEnd: 600, chargeEnd: 1800, freeze: 1500,          // LEGENDARY afterglow, then the symmetric charge (same for any next seal)
    drop: 2400, motesUp: 2700,                              // the resolve: one drop falls UP (the quiet lamp)
    bite1: 2900, bite2: 3100, diamond: 3233, total: 3300,   // the eclipse in 3 hard steps, the diamond ring, totality
    sil: 3366,                                              // after the 2-frame crimson impact: the silhouette world
    lift: 3400, panA: 3700, panB: 5200, riseA: 3700, riseB: 5200,       // the camera tilts up; the chest falls up into the black sun
    stopA: 5200, peak: 5350,                                // hit-stop, then the corona flares and the chest ignites
    wordA: 5500, hold: 6300, release: 8200, fall: 8500, land: 9150, end: 11000
  };
  ['drop', 'motesUp', 'bite1', 'bite2', 'diamond', 'total', 'sil', 'lift', 'panA', 'panB', 'riseA', 'riseB', 'stopA', 'peak', 'wordA', 'hold', 'release', 'fall', 'land'].forEach(function (k) { T[k] -= 600; });
  T.end = T.land + 1300;
  var B, b, BK = {}, bustImg = new Image(), panelImg = new Image();
  bustImg.src = '../../revealkit-art/busts/busts_captain.png';
  panelImg.src = '../../revealkit-art/busts/panel1.png';

  // ---------- deterministic noise ----------
  function hash(n) { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n ^= n >>> 16; return (n >>> 0) / 4294967296; } // integer hash (v1 used a float hash that returned 0 for everything)
  function rnd(i, k) { return hash(i * 7919 + k * 104729 + 13); }
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
  function seg(t, a, z) { return t <= a ? 0 : t >= z ? 1 : (t - a) / (z - a); }
  function eOut(k) { return 1 - Math.pow(1 - k, 3); }
  function eIn(k) { return k * k * k; }
  function eInOut(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }

  // ---------- raster helpers on the art buffer (hard pixels only) ----------
  function rect(x, y, w, h, col) { b.fillStyle = col; b.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function disc(cx, cy, r, col) {
    cx = Math.round(cx); cy = Math.round(cy); b.fillStyle = col;
    for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(r * r - dy * dy) + 0.35); b.fillRect(cx - w, cy + dy, 2 * w + 1, 1); }
  }
  function ring(cx, cy, r0, r1, col) {
    cx = Math.round(cx); cy = Math.round(cy); b.fillStyle = col;
    for (var dy = -r1; dy <= r1; dy++) {
      var wo = Math.floor(Math.sqrt(r1 * r1 - dy * dy) + 0.35), wi = Math.abs(dy) <= r0 ? Math.floor(Math.sqrt(r0 * r0 - dy * dy) + 0.35) : -1;
      if (wi < 0) b.fillRect(cx - wo, cy + dy, 2 * wo + 1, 1);
      else { b.fillRect(cx - wo, cy + dy, wo - wi, 1); b.fillRect(cx + wi + 1, cy + dy, wo - wi, 1); }
    }
  }
  function ray(cx, cy, ang, r0, len, w0, col) { // a tapered spike, rasterised as blocks
    var dx = Math.cos(ang), dy = Math.sin(ang); b.fillStyle = col;
    for (var s = 0; s < len; s++) { var w = Math.max(1, Math.round(w0 * (1 - s / len))); var x = cx + dx * (r0 + s), y = cy + dy * (r0 + s); b.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w); }
  }

  // ---------- bakes (once, at init) ----------
  function lum(r, g, bb) { return (0.3 * r + 0.55 * g + 0.15 * bb) / 255; }
  function recolor(img, ramp, gamma) { // luminance -> a hue-shifted ramp, ordered-dithered between steps
    var q = mk(img.width, img.height), d = (q[1].drawImage(img, 0, 0), q[1].getImageData(0, 0, img.width, img.height)), p = d.data, R = ramp.map(hex), n = R.length;
    for (var y = 0; y < img.height; y++) for (var x = 0; x < img.width; x++) {
      var i = (y * img.width + x) * 4; if (p[i + 3] < 8) continue;
      var L = Math.pow(lum(p[i], p[i + 1], p[i + 2]), gamma || 1) * (n - 1), lo = Math.floor(L), f = L - lo, th = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
      var k = Math.min(n - 1, f > th ? lo + 1 : lo); p[i] = R[k][0]; p[i + 1] = R[k][1]; p[i + 2] = R[k][2]; p[i + 3] = 255;
    }
    q[1].putImageData(d, 0, 0); return q[0];
  }
  function silhouette(img, fill, rim1, rim2, keep) { // flat shape, lit from ABOVE: top edge rim1, the row under it rim2
    var w = img.width, h = img.height, q = mk(w, h); q[1].drawImage(img, 0, 0); var d = q[1].getImageData(0, 0, w, h), p = d.data, o = new Uint8ClampedArray(p);
    var F = hex(fill), A = hex(rim1), C = hex(rim2);
    function a(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 0 : p[(y * w + x) * 4 + 3]; }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4; if (p[i + 3] < 8) continue;
      if (keep && keep(x, y, p[i], p[i + 1], p[i + 2])) continue;
      var col = F; if (a(x, y - 1) < 8) col = A; else if (a(x, y - 2) < 8) col = C; else if (a(x - 1, y) < 8 || a(x + 1, y) < 8) col = C;
      o[i] = col[0]; o[i + 1] = col[1]; o[i + 2] = col[2]; o[i + 3] = 255;
    }
    q[1].putImageData(new ImageData(o, w, h), 0, 0); return q[0];
  }
  function flat(img, col) { var q = mk(img.width, img.height); q[1].drawImage(img, 0, 0); q[1].globalCompositeOperation = 'source-in'; q[1].fillStyle = col; q[1].fillRect(0, 0, img.width, img.height); return q[0]; }
  // a tall sky (world y -140..360 -> canvas y 0..500), radial bands about the sun, dithered; plus the sea under the horizon
  var SKYOFF = 140;
  function bakeSky(bands, scale, sea, seaGlint, stars) {
    var w = AW, h = AH + SKYOFF, q = mk(w, h), d = q[1].createImageData(w, h), p = d.data, R = bands.map(hex), n = R.length, S = hex(sea), G = hex(seaGlint);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var wy = y - SKYOFF, i = (y * w + x) * 4, col;
      if (wy < HORIZON) {
        var dd = Math.sqrt((x - SUNX) * (x - SUNX) + (wy - SUNY) * (wy - SUNY) * 1.3) / scale, lo = Math.floor(dd), f = dd - lo, th = (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
        col = R[Math.min(n - 1, f > th ? lo + 1 : lo)];
        if (stars && dd > 3.5 && wy < 120 && hash(x * 977 + y * 131) > 0.9982) col = hex(stars);
      } else {
        col = S; var dx = Math.abs(x - SUNX), ry = wy - HORIZON;
        if ((dx < 26 - ry * 0.25 && (hash(y * 31 + (x >> 2)) > 0.55) && (y & 1)) || (hash(x * 13 + y * 7) > 0.9965)) col = G;
        if (wy === HORIZON) col = G;
      }
      p[i] = col[0]; p[i + 1] = col[1]; p[i + 2] = col[2]; p[i + 3] = 255;
    }
    q[1].putImageData(d, 0, 0); return q[0];
  }
  function bakeText(s, px, fill, fillTop, outline) { // hard-pixel text: threshold alpha, 2-tone (lit from above), 1-px dark outline
    var tw = Math.ceil(px * 0.62 * s.length + px), th = Math.ceil(px * 1.4), q = mk(tw, th), x = q[1];
    x.font = px + "px 'Jersey 25'"; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(s, 2, th / 2);
    var mw = Math.ceil(x.measureText(s).width) + 4, d = x.getImageData(0, 0, tw, th), p = d.data, o = x.createImageData(tw, th), O = o.data, F = hex(fill), FT = hex(fillTop), OL = hex(outline);
    var on = function (X, Y) { return X >= 0 && Y >= 0 && X < tw && Y < th && p[(Y * tw + X) * 4 + 3] > 110; };
    var top = th, bot = 0; for (var Y = 0; Y < th; Y++) for (var X = 0; X < tw; X++) if (on(X, Y)) { top = Math.min(top, Y); bot = Math.max(bot, Y); }
    for (Y = 0; Y < th; Y++) for (X = 0; X < tw; X++) {
      var i = (Y * tw + X) * 4, c = null;
      if (on(X, Y)) c = (Y - top) < (bot - top) * 0.42 ? FT : F;
      else if (on(X - 1, Y) || on(X + 1, Y) || on(X, Y - 1) || on(X, Y + 1) || on(X - 1, Y - 1) || on(X + 1, Y + 1) || on(X + 1, Y - 1) || on(X - 1, Y + 1)) c = OL;
      if (c) { O[i] = c[0]; O[i + 1] = c[1]; O[i + 2] = c[2]; O[i + 3] = 255; }
    }
    x.clearRect(0, 0, tw, th); x.putImageData(o, 0, 0);
    var r = mk(mw + 2, th); r[1].drawImage(q[0], 0, 0); return r[0];
  }

  var GOLD = ['#2A1020', '#5A241E', '#94461E', '#D07C26', '#F7B444', '#FFE08A', '#FFF4CC'];
  var DIM1 = ['#1C0A18', '#3A1420', '#62261E', '#8C3E22', '#B0582A', '#C8763C'];
  var DIM2 = ['#14060F', '#2A0A1A', '#46102A', '#6A1834', '#8A2440'];
  var REDN = ['#0E040C', '#22081A', '#3C0E26', '#5E1634', '#8A2244', '#C23A5C', '#F0708C'];
  var SIL = '#12040C', RIM1 = '#FF2E63', RIM2 = '#7A1434';

  function init(S) {
    var mb = mk(AW, AH); B = mb[0]; b = mb[1];
    ['ship', 'deck', 'us'].forEach(function (n) {
      var im = S.img('deck-' + n);
      BK[n + '_gold'] = recolor(im, GOLD, 0.9); BK[n + '_d1'] = recolor(im, DIM1, 1.1); BK[n + '_d2'] = recolor(im, DIM2, 1.2);
      BK[n + '_sil'] = silhouette(im, SIL, RIM1, RIM2); BK[n + '_red'] = recolor(im, REDN, n === 'deck' ? 1.6 : 1.15); BK[n + '_flat'] = flat(im, SIL);
    });
    var c5 = S.chest('r2a', 5), c6 = S.chest('r2a', 6);
    BK.c5 = c5; BK.c6 = c6;
    BK.c6sil = silhouette(c6, SIL, RIM1, RIM2, function (x, y) { var dx = x - 51, dy = y - 61; return dx * dx + dy * dy <= 49; }); // keep the red gem: the eye
    BK.c6flat = flat(c6, SIL); BK.c5flat = flat(c5, SIL);
    BK.c6red = recolor(c6, REDN, 0.8);
    BK.c6lit = recolor(c6, ['#12040C', '#3A0A22', '#6A1030', '#A3173F', '#E0305C', '#FF8FA8'], 0.9);
    BK.skyGold = bakeSky(['#FFF4CC', '#FFE08A', '#F7C058', '#EE9A48', '#D8734A', '#B0544E', '#80405A', '#5A3060', '#3E2654'], 34, '#6A3A4E', '#FFD27A', null);
    BK.skyD1 = bakeSky(['#C8763C', '#9A4E34', '#723634', '#522634', '#3A1C34', '#28142C'], 40, '#2A1424', '#8C3E22', null);
    BK.skyD2 = bakeSky(['#6A1834', '#4A1028', '#340C22', '#24081A', '#180614'], 46, '#14060F', '#46102A', null);
    BK.skyMyth = bakeSky(['#E0305C', '#B01E48', '#84163C', '#5E1032', '#420C28', '#2C081E', '#1C0616', '#120410'], 30, '#2A0818', '#C8204E', '#FFC8D6');
    BK.skyRed = bakeSky(['#5E1634', '#481230', '#36102A', '#260C22', '#1A081A', '#120614'], 44, '#0E040C', '#8A2244', '#E8A0B4');
    BK.word = 'MYTHICAL'.split('').map(function (ch) { return bakeText(ch, 52, '#FF2E63', '#FF9DB4', '#1A0410'); });
    BK.wordFlat = 'MYTHICAL'.split('').map(function (ch) { return bakeText(ch, 52, '#12040C', '#12040C', '#12040C'); });
    BK.luck = bakeText('LUCK', 14, '#9AF0A0', '#E6FFE0', '#0A1A10');
    BK.luckR = bakeText('LUCK', 14, '#FF8FA8', '#FFD6E0', '#1A0410');
    BK.num = bakeText('x48,600', 26, '#5CE06A', '#C8FFB0', '#0A1A10');
    BK.numR = bakeText('x48,600', 26, '#FF2E63', '#FFB0C4', '#1A0410');
  }

  // ---------- the pieces of the scene ----------
  function phase(t) { // which world palette is showing
    if (t < T.bite1) return 'gold'; if (t < T.bite2) return 'd1'; if (t < T.total) return 'd2';
    if (t < T.sil) return 'impact'; if (t < T.land) return 'sil'; return 'red';
  }
  function panAt(t) {
    if (t < T.panA) return 0; if (t < T.fall) return Math.round(110 * eInOut(seg(t, T.panA, T.panB)));
    return Math.round(110 * (1 - eIn(seg(t, T.fall, T.land - 120))));
  }
  function chestBottom(t) { // world y of the chest's bottom edge
    var deck = 292;
    if (t < T.chargeEnd) return 282 - Math.round(Math.sin(t / 420) * 3);               // LEGENDARY: floating, bobbing
    if (t < T.lift) return 282 - Math.floor((t - T.chargeEnd) / 160);                   // after the resolve: creeping UP, a pixel at a time
    if (t < T.lift + 1) return 282 - Math.floor((T.lift - T.chargeEnd) / 160);
    var pre = Math.floor((T.lift - T.chargeEnd) / 160);
    if (t < T.fall) { var lift = pre + Math.round((16 - pre) * eOut(seg(t, T.lift, T.riseA))), k = eInOut(seg(t, T.riseA, T.riseB)); var y = 282 - lift - Math.round((282 - 16 - 103) * k);
      if (t > T.hold) y += Math.round(Math.sin((t - T.hold) / 380) * 2); return y; }
    var kf = seg(t, T.fall + 80, T.land); return Math.round(103 + (deck - 103) * kf * kf);
  }
  function chestShake(t) {
    if (t >= T.restEnd && t < T.freeze) { var k = seg(t, T.restEnd, T.freeze), fq = 60 + 140 * k; return (Math.floor(t / fq) % 2 ? 1 : -1) * (k > 0.4 ? 1 : 0); }
    return 0;
  }
  function screenShake(t) { // [dx, dy] in art px; directional
    var s = [0, 0];
    function kick(at, dur, amp, dirx, diry) { var k = seg(t, at, at + dur); if (k > 0 && k < 1) { var a = Math.round(amp * (1 - k) * (Math.floor((t - at) / 33) % 2 ? -1 : 1)); s[0] += a * dirx; s[1] += a * diry; } }
    kick(T.bite1, 160, 1, 0, 1); kick(T.bite2, 160, 2, 0, 1); kick(T.sil, 300, 3, 0, 1);
    kick(T.peak, 450, 5, 0, 1); kick(T.peak + 60, 300, 2, 1, 0);
    kick(T.land, 420, 6, 0, 1);
    return s;
  }
  function layer(name, ph, P, dx, dy) {
    var key = ph === 'impact' ? name + '_flat' : (ph === 'sil' && name === 'ship') ? 'ship_flat' : name + '_' + ph; b.drawImage(BK[key], dx, P + dy);
  }
  function sky(ph, P, dx, dy) {
    var im = { gold: BK.skyGold, d1: BK.skyD1, d2: BK.skyD2, sil: BK.skyMyth, red: BK.skyRed }[ph];
    if (ph === 'impact') { rect(0, 0, AW, AH, '#FF2E63'); return; }
    b.drawImage(im, dx, P - SKYOFF + dy);
  }
  // the sun, its eclipse and the corona. returns nothing; draws in world coords shifted by P
  function sun(t, ph, P, dx, dy) {
    var cx = SUNX + dx, cy = SUNY + P + dy;
    if (ph === 'impact') { disc(cx, cy, 40, SIL); return; }
    if (t < T.total) {
      // the LEGENDARY sun: pale gold disc, warm rim, slow god-ray wedges (light pours DOWN)
      var bright = ph === 'gold';
      if (bright) {
        var keep = t < T.drop ? 1 : t < T.drop + 200 ? 0.66 : t < T.drop + 400 ? 0.33 : 0.12;
        for (var i = 0; i < 10; i++) {
          var a = Math.PI * (0.12 + 0.76 * i / 9) + Math.sin(t / 900 + i) * 0.02, L = Math.round((30 + (i % 3) * 14) * keep);
          ray(cx, cy, a, 44, L, 5, i % 2 ? '#FFE08A' : '#FFF4CC');
          // a pulse of light travelling DOWN each ray (pouring out); after the resolve it travels back IN
          var per = 900, u = (((t + i * 137) % per) / per); if (t >= T.drop) u = 1 - u;
          var pd = 44 + Math.round(u * L); if (L > 6) ray(cx + Math.cos(a) * (pd - 44), cy + Math.sin(a) * (pd - 44), a, 44, 5, 3, '#FFF8DC');
        }
      }
      disc(cx, cy, 38, bright ? '#FFD23C' : ph === 'd1' ? '#F0A040' : '#C86040'); disc(cx, cy, 35, bright ? '#FFF4CC' : ph === 'd1' ? '#FFD890' : '#F09070');
      // the black disc slides in from up-right in 2 hard steps (bite1, bite2)
      if (t >= T.bite1 - 120) { var k = 0.45 * eOut(seg(t, T.bite1 - 120, T.bite1)) + 0.33 * eOut(seg(t, T.bite2 - 120, T.bite2)), off = Math.round(76 * (1 - k)); disc(cx + off, cy - Math.round(off * 0.45), 38, '#0A0208'); }
      return;
    }
    if (t < T.sil) return;
    var R = 40;
    if (ph === 'sil') {
      if (t >= T.peak) R = 40 + Math.round(24 * eOut(seg(t, T.peak, T.peak + 260)));
      if (t >= T.release) R = Math.round(64 - 22 * eIn(seg(t, T.release, T.release + 300)));
      var flare = t >= T.peak && t < T.release ? 1 : 0.3 + 0.45 * seg(t, T.riseA, T.stopA), rot = t / 6000, step = Math.floor(t / 100); // streamers re-drawn on a 100 ms beat (held drawings)
      var collapse = t >= T.release ? 1 - seg(t, T.release, T.release + 300) : 1;
      // dithered glow
      ring(cx, cy, R + 4, R + 12, '#420C28'); ring(cx, cy, R + 2, R + 6, '#84163C');
      for (var j = 0; j < 18; j++) {
        var ang = rot * (j % 2 ? 1 : -1) + j * Math.PI * 2 / 18 + rnd(j, 1) * 0.2, L = (10 + rnd(j, step % 3 + 2) * 26 * flare + (j % 3 === 0 ? 22 * flare : 0)) * collapse;
        ray(cx, cy, ang, R + 2, L, j % 3 === 0 ? 6 : 4, j % 3 === 0 ? '#FF2E63' : '#B01E48');
        if (j % 3 === 0) ray(cx, cy, ang, R + 2, L * 0.55, 2, '#FF8FA8');
      }
      ring(cx, cy, R + 1, R + 3, '#FF2E63'); ring(cx, cy, R, R + 1, '#FFB0C4');
      disc(cx, cy, R, '#0A0208');
      return;
    }
    if (ph === 'red') { // afterglow: the black sun stays, a thin crimson ring
      ring(cx, cy, 40, 42, '#8A2244'); ring(cx, cy, 39, 40, '#C23A5C'); disc(cx, cy, 39, '#0A0208');
    }
  }
  function diamondRing(t, P, dx, dy) { // the eclipse's diamond ring: one bead of light on the rim, a single beat before totality
    if (t < T.diamond || t >= T.total) return;
    var x = SUNX - 27 + dx, y = SUNY + 27 + P + dy;
    var k = seg(t, T.diamond, T.total), L = Math.round(24 + 40 * k);
    disc(x, y, 5, '#FFC8A0'); disc(x, y, 3, '#FFF4CC'); rect(x - L, y, 2 * L + 1, 1, '#FFE6B0'); rect(x, y - L, 1, 2 * L + 1, '#FFE6B0');
    rect(x - (L >> 1), y - 1, L + 1, 3, '#FFE6B0'); rect(x - 1, y - (L >> 1), 3, L + 1, '#FFE6B0');
  }
  // the motes: gold dust that falls DOWN in LEGENDARY (gravity is set up), gathers in the charge, freezes, then falls UP
  function motes(t, ph, P, dx, dy) {
    for (var i = 0; i < 46; i++) {
      var x0 = rnd(i, 1) * AW, sp = 8 + rnd(i, 2) * 14, y;
      var tt = Math.min(t, T.freeze);
      y = ((rnd(i, 3) * 400 + tt * sp / 1000) % 400) - 20; var x = x0 + Math.sin(tt / 700 + i) * 4;
      if (t > T.restEnd) { var g = eInOut(seg(Math.min(t, T.freeze), T.restEnd, T.freeze)) * 0.35; x += (SUNX - x) * g; y += (250 - y) * g; } // gather toward the chest
      if (t > T.motesUp) { var u = (t - T.motesUp) / 1000; y -= 30 * u * u * (0.6 + rnd(i, 4)) * 10; }
      if (t > T.land) { y = ((rnd(i, 3) * 400 + (t - T.land) * sp / 1000) % 400) - 20; x = x0; }
      y = Math.round(y + (t > T.motesUp && t < T.land ? P : 0) + dy); x = Math.round(x + dx);
      if (y < -4 || y > AH) continue;
      var col = ph === 'gold' || ph === 'd1' ? (i % 3 ? '#FFE08A' : '#FFF4CC') : ph === 'red' ? '#C23A5C' : (i % 3 ? '#FF2E63' : '#FF9DB4');
      if (ph === 'impact') col = SIL;
      var s = i % 4 === 0 ? 2 : 1; rect(x, y, s, s, col);
      if (t > T.motesUp + 300 && t < T.land) rect(x, y + s, 1, 2, ph === 'sil' ? '#7A1434' : '#94461E'); // a short trail BELOW: it moves up
    }
  }
  // the first drop: a single bead of sea lifts off the surface and rises (the quiet confirmation)
  function firstDrop(t, ph, P, dx, dy) {
    if (t < T.drop || t > T.sil + 600) return;
    var k = (t - T.drop) / 1000, x = 360 + dx, y = HORIZON + 2 - Math.round(60 * k * k + 18 * k) + P + dy;
    var col = ph === 'gold' ? '#FFF4CC' : ph === 'impact' ? SIL : '#FFB0C4';
    disc(x, y, 3, col); rect(x, y - 5, 1, 2, col); rect(x, y + 3, 1, 4, ph === 'gold' ? '#F7B444' : '#B01E48'); rect(x, y + 8, 1, 3, ph === 'gold' ? '#D07C26' : '#7A1434');
    if (t < T.drop + 400) { var r = Math.round(3 + (t - T.drop) / 16); rect(x - r, HORIZON + 1 + P + dy, 4, 1, col); rect(x + r - 2, HORIZON + 1 + P + dy, 4, 1, col); } // its ripple runs out both ways
  }
  // light drunk UP into the sun during the bites: gold streaks rising from deck and chest
  function drunkLight(t, P, dx, dy, ph) {
    if (t < T.bite1 || t >= T.total) return;
    for (var i = 0; i < 24; i++) {
      var x0 = 40 + rnd(i, 7) * 560, life = 260 + rnd(i, 8) * 200, st = T.bite1 + rnd(i, 9) * 260, k = (t - st) / life;
      if (k < 0 || k > 1) continue;
      var y0 = 300 - rnd(i, 10) * 90, y = y0 + (SUNY - y0) * eIn(k), x = x0 + (SUNX - x0) * eIn(k);
      var col = ph === 'd1' ? '#FFD890' : '#F09070', len = 6 + Math.round(10 * k);
      rect(Math.round(x + dx), Math.round(y + P + dy), 1, len, col);
    }
  }
  // the world falls up: water globes and spires off the sea, upward rain, loose deck things
  function rising(t, ph, P, dx, dy) {
    if (t < T.sil || t > T.land + 900) return;
    var falling = t >= T.fall;
    for (var i = 0; i < 34; i++) {
      var st = T.sil + rnd(i, 11) * 2400, k = (t - st) / 1000; if (k < 0) continue;
      var x = Math.round(20 + rnd(i, 12) * 600 + Math.sin(t / 500 + i) * 2), r = 1 + Math.floor(rnd(i, 13) * 6), y0 = i % 4 === 0 ? 300 : HORIZON;
      var y = y0 - (12 + 26 * rnd(i, 15)) * k - 9 * k * k;
      if (falling) { var kf = (t - T.fall) / 1000, yf = y0 - (12 + 26 * rnd(i, 15)) * ((T.fall - st) / 1000) - 9 * Math.pow((T.fall - st) / 1000, 2); if (T.fall < st) continue; y = yf + 260 * kf * kf; if (y > y0) continue; }
      y = Math.round(y + P + dy); var xx = x + dx; if (y < -10 || y > AH + 10) continue;
      if (ph === 'red') { disc(xx, y, r, '#3C0E26'); rect(xx, y - r, 1, 1, '#C23A5C'); continue; }
      disc(xx, y, r, '#1A0610'); if (r >= 2) { rect(xx - r + 1, y - r, 2 * r - 1, 1, RIM1); rect(xx - 1, y - r + 1, 1, 1, '#FFC8D6'); } else rect(xx, y - r, 1, 1, RIM1);
      if (!falling) rect(xx, y + r + 1, 1, 2 + r, '#5E1032'); else rect(xx, y - r - 3, 1, 2, '#5E1032');
    }
    // sea spires: the surface pulled up in tapering columns, then let go
    for (var s = 0; s < 6; s++) {
      var sx = [40, 120, 196, 250, 410, 470][s], st2 = T.sil + 100 + s * 230, hmax = [120, 90, 150, 70, 110, 80][s];
      var h = Math.round(hmax * eOut(seg(t, st2, st2 + 1600)) * (falling ? 1 - eIn(seg(t, T.fall, T.fall + 450)) : 1));
      if (h <= 2) continue; var base = HORIZON + 3 + P + dy, lean = (SUNX - sx) / 260;
      for (var yy = 0; yy < h; yy++) {
        var q = yy / h, w = Math.max(1, Math.round((1 - q) * (1 - q) * 11 + 1)), cxs = sx + dx + Math.round(lean * yy * 0.5 + Math.sin(t / 220 + yy / 9 + s) * 2 * q);
        rect(cxs - w, base - yy, 2 * w, 1, ph === 'red' ? '#3C0E26' : '#14040C');
        rect(cxs - w, base - yy, 1, 1, ph === 'red' ? '#8A2244' : RIM1); rect(cxs + w - 1, base - yy, 1, 1, ph === 'red' ? '#5E1634' : RIM2);
      }
      // its crest breaks into beads that keep falling up
      for (var bd = 0; bd < 4; bd++) { var kk = ((t / 600 + bd * 0.25 + s * 0.13) % 1), bx = sx + dx + Math.round(lean * h * 0.5) + (bd % 2 ? 2 : -2), byy = base - h - 4 - Math.round(kk * 40); if (!falling) { rect(bx, byy, 2, 2, kk < 0.5 ? '#FF8FA8' : RIM2); } }
    }
    // upward rain (screen-space), more of it after the peak; downward once gravity returns
    var dens = t < T.peak ? 50 : 90;
    for (var j = 0; j < dens; j++) {
      var spd = 340 + rnd(j, 21) * 260, ph0 = rnd(j, 22) * 1000, yy2 = (falling ? 1 : -1) * ((t * spd / 1000 + ph0 * 0.4) % 420);
      var y2 = falling ? Math.round(yy2 - 30) : Math.round(AH + 30 + yy2), x2 = Math.round(rnd(j, 23) * AW);
      if (falling && t > T.land + 500) continue;
      rect(x2 + dx, y2 + dy, 1, j % 5 === 0 ? 4 : 3, ph === 'red' ? '#5E1634' : (j % 5 === 0 ? '#FF2E63' : '#6A1030'));
    }
  }
  function chest(t, ph, P, dx, dy) {
    var bot = chestBottom(t) + P + dy, x = SUNX + dx + chestShake(t);
    var im;
    if (ph === 'gold' || ph === 'd1' || ph === 'd2') im = BK.c5; else if (ph === 'impact') im = BK.c6flat;
    else im = t >= T.peak ? BK.c6 : BK.c6lit; // once ignited, the chest keeps its full colour
    b.drawImage(im, Math.round(x - im.width / 2), Math.round(bot - im.height));
    if (ph === 'd1' || ph === 'd2') { b.globalAlpha = ph === 'd1' ? 0.35 : 0.6; b.drawImage(BK.c5flat, Math.round(x - im.width / 2), Math.round(bot - im.height)); b.globalAlpha = 1; } // NOTE: hard-step darkening (2 discrete levels)
    // the eye: during the rise the gem pulses (2 hard steps)
    if (ph === 'sil' && t < T.peak && Math.floor(t / 180) % 2) { disc(x - 50 + 51, bot - im.height + 61, 3, '#FFB0C4'); }
  }
  // landing splash and dust (gravity returns)
  function afterglow(t, P, dx, dy) {
    if (t < T.land + 300) return; var k = ((t - T.land) % 1100) / 1100, w = Math.round(46 + 30 * k), bot = 292 + P + dy;
    rect(SUNX - w + dx, bot - 1, 2 * w, 1, k < 0.5 ? '#C23A5C' : '#5E1634'); rect(SUNX - (w >> 1) + dx, bot, w, 1, '#8A2244');
    for (var i = 0; i < 40; i++) { var per = 900 + rnd(i, 81) * 500, kk = ((t + rnd(i, 82) * per) % per) / per, x = Math.round(rnd(i, 83) * AW), y = Math.round(-10 + kk * (AH + 20)); rect(x + dx, y, 1, 3, '#3C0E26'); }
  }
  function landing(t, P, dx, dy) {
    if (t < T.land || t > T.land + 700) return; var k = (t - T.land) / 700, bot = 292 + P + dy;
    for (var i = 0; i < 18; i++) { var a = Math.PI * (1 + i / 17), v = 40 + rnd(i, 31) * 50, x = SUNX + Math.cos(a) * v * k * 1.6 + dx, y = bot + Math.sin(a) * v * k - (-120 * k * k) * 0.4; rect(Math.round(x), Math.round(y), 2, 2, i % 2 ? '#C23A5C' : '#5E1634'); }
    var w = Math.round(60 + 120 * eOut(k)); if (k < 0.5) rect(SUNX - w + dx, bot - 1, 2 * w, 2, '#8A2244');
  }
  function shockRing(t, P, dx, dy) {
    if (t < T.peak || t > T.peak + 700) return; var k = eOut(seg(t, T.peak, T.peak + 700)), cy = SUNY + P + dy;
    var r = Math.round(64 + 330 * k); ring(SUNX + dx, cy, r, r + 2, k < 0.6 ? '#FF2E63' : '#84163C');
    var r2 = Math.round(64 + 200 * eOut(seg(t, T.peak + 120, T.peak + 700))); if (t > T.peak + 120) ring(SUNX + dx, cy, r2, r2 + 1, '#B01E48');
  }
  // the word MYTHICAL falls UP: each letter rises from under the frame and hangs; inverse drips run up off its top
  function word(t, ph, dx, dy, pass) { // pass 0: letters still rising (drawn BEHIND the world); pass 1: settled letters (in front)
    if (t < T.wordA) return; var L = BK.word, total = 0; L.forEach(function (c) { total += c.width - 4; });
    var x = Math.round(AW / 2 - total / 2), Y = 18;
    for (var i = 0; i < L.length; i++) {
      var st = T.wordA + i * 50, k = seg(t, st, st + 440), y = Math.round(AH + 10 + (Y - AH - 10) * eOut(k));
      if (k >= 1) y = Y + (t < st + 560 ? -2 : 0); // a small overshoot UP, then settle
      var falling = t >= T.fall;
      if (falling) { var kf = seg(t, T.fall + i * 30, T.fall + 500 + i * 30); y = Math.round(Y + (AH + 20 - Y) * kf * kf); }
      var im = ph === 'impact' ? BK.wordFlat[i] : L[i];
      if ((pass === 0) !== (k < 1 && !falling)) { x += im.width - 4; continue; }
      b.drawImage(im, x + dx, y + dy);
      if (k >= 1 && t < T.fall) for (var d = 0; d < 2; d++) { // drips rising off the top of each letter
        var per = 700 + rnd(i, d + 40) * 500, kk = ((t - st - 520 + rnd(i, d + 50) * per) % per) / per, hx = x + 6 + Math.round(rnd(i, d + 60) * (im.width - 14));
        rect(hx + dx, y + 8 - Math.round(kk * 18) + dy, 1, 2, kk < 0.5 ? '#FF2E63' : '#7A1434');
      }
      x += im.width - 4;
    }
  }
  // the luck counter (small, top-left): idle in gold, inhales in the charge, flips red at the turn, leaps and CATCHES FIRE at the peak
  function counter(t, ph) {
    var x = 10, y = 10, red = !(ph === 'gold' || ph === 'd1');
    if (t >= T.restEnd && t < T.freeze) y += Math.floor(t / 70) % 2; // trembling in the charge
    if (t >= T.peak && t < T.peak + 600) { var k = (t - T.peak) / 600; y -= Math.round(Math.sin(Math.min(1, k * 1.6) * Math.PI) * 10); }
    if (ph === 'impact') { b.drawImage(flatCache('luck', BK.luck), x, y); b.drawImage(flatCache('num', BK.num), x, y + 12); return; }
    // flames behind the number from the peak on, embers after the release
    if (t >= T.peak) {
      var fade = t > T.release ? 1 - seg(t, T.release, T.land) : 1;
      for (var i = 0; i < Math.round(26 * fade) + 4; i++) {
        var per = 500 + rnd(i, 71) * 400, k2 = ((t - T.peak + rnd(i, 72) * per) % per) / per, fx = x + 4 + Math.round(rnd(i, 73) * (BK.num.width - 8) + Math.sin(t / 90 + i) * 1.5), fy = y + 22 - Math.round(k2 * (26 + 16 * fade));
        var sz = k2 < 0.3 ? 4 : k2 < 0.65 ? 3 : 2; rect(fx, fy, sz, sz, k2 < 0.3 ? '#FFC8D6' : k2 < 0.65 ? '#FF2E63' : '#7A1434');
      }
    }
    b.drawImage(red ? BK.luckR : BK.luck, x, y); b.drawImage(red ? BK.numR : BK.num, x, y + 12);
  }
  var FC = {}; function flatCache(k, im) { return FC[k] || (FC[k] = flat(im, SIL)); }
  // the vignette pulse: a heartbeat that quickens through the charge and stops dead at the freeze
  function vignette(t, ph) {
    var col = ph === 'gold' ? '#3A1420' : ph === 'red' ? '#0E040C' : '#0A0208', beat = 0;
    if (t >= T.restEnd && t < T.freeze) { var k = seg(t, T.restEnd, T.freeze), per = 700 - 500 * k; beat = ((t - T.restEnd) % per) < per * 0.3 ? 1 : 0; }
    var w = 6 + beat * 4;
    for (var i = 0; i < w; i++) { if (i > w - 4 && (i & 1)) continue; rect(0, i, AW, 1, col); rect(0, AH - 1 - i, AW, 1, col); }
    for (i = 0; i < w; i++) { if (i > w - 4 && (i & 1)) continue; rect(i, 0, 1, AH, col); rect(AW - 1 - i, 0, 1, AH, col); }
  }
  // the captain looks UP: a tilted panel that rises from below and leaves upward (everything falls up)
  function captain(t, P) {
    var a = T.riseA + 600, z = T.riseB - 100; if (t < a || t > z || !bustImg.complete || !panelImg.complete || !bustImg.width) return;
    var k = (t - a) / (z - a), yy = k < 0.25 ? AH - (AH - 196) * eOut(k / 0.25) : k < 0.8 ? 196 - (k - 0.25) * 20 : 196 - 11 - (196 + 140) * eIn((k - 0.8) / 0.2);
    var q = captain.q || (captain.q = mk(164, 124)), x = q[1];
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 164, 124);
    x.fillStyle = '#2A0818'; x.fillRect(0, 0, 164, 124);
    if (!captain.sp) { var sp = mk(164, 124); sp[1].drawImage(panelImg, 4 * 164, 0, 164, 124, 0, 0, 164, 124); captain.sp = flat(sp[0], '#6A1434'); }
    x.drawImage(captain.sp, 0, 0);
    var fr = Math.floor(t / 125) % 3; x.drawImage(bustImg, fr * 96, 3 * 112, 96, 112, 34, 12, 96, 112);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(panelImg, 5 * 164, 0, 164, 124, 0, 0, 164, 124);
    x.globalCompositeOperation = 'source-over'; x.drawImage(panelImg, 3 * 164, 0, 164, 124, 0, 0, 164, 124);
    b.drawImage(q[0], 446, Math.round(yy));
  }

  function peakImpact(t, P, dx, dy) { // frame 1: black field, the chest and the sun's ring in crimson; frame 2: crimson field, black shapes
    var f1 = t < T.peak + 33, bg = f1 ? '#0A0208' : '#FF2E63', fg = f1 ? '#FF2E63' : '#0A0208', bot = chestBottom(T.peak) + P + dy;
    rect(0, 0, AW, AH, bg); ring(SUNX + dx, SUNY + P + dy, 52, 56, fg);
    var im = PC[fg] || (PC[fg] = flat(BK.c6, fg)); b.drawImage(im, Math.round(SUNX + dx - im.width / 2), Math.round(bot - im.height));
    var deck = PF[fg] || (PF[fg] = [flat(BK.deck_sil, fg), flat(BK.us_sil, fg), flat(BK.ship_flat, fg)]); deck.forEach(function (d) { b.drawImage(d, dx, P + dy); });
  }
  var PC = {}, PF = {};
  window.PIECE = {
    dur: T.end, init: init,
    draw: function (c, t, S) {
      if (!B) init(S);
      var ph = phase(t), P = panAt(t), sh = screenShake(t), dx = sh[0], dy = sh[1];
      // hit-stop: freeze the picture for the stop window (draw the stop frame)
      if (t >= T.stopA && t < T.peak) t = T.stopA;
      b.clearRect(0, 0, AW, AH);
      sky(ph, P, dx, dy);
      word(t, ph, dx, dy, 0);
      sun(t, ph, P, dx, dy);
      drunkLight(t, P, dx, dy, ph);
      firstDrop(t, ph, P, dx, dy);
      rising(t, ph, P, dx, dy);
      layer('ship', ph, P, dx, dy); layer('us', ph, P, dx, dy); layer('deck', ph, P, dx, dy);
      shockRing(t, P, dx, dy);
      motes(t, ph, P, dx, dy);
      chest(t, ph, P, dx, dy);
      diamondRing(t, P, dx, dy);
      landing(t, P, dx, dy); afterglow(t, P, dx, dy);
      captain(t, P);
      word(t, ph, dx, dy, 1);
      counter(t, ph);
      vignette(t, ph);
      if (t >= T.peak && t < T.peak + 66) peakImpact(t, P, dx, dy);
      c.imageSmoothingEnabled = false; c.drawImage(B, 0, 0, S.W, S.H);
    }
  };
})();
