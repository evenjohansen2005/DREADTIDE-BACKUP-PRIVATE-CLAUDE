/* a04 THE BREAK, FREE: "THE SWALLOW" (army round 1, Opus 5.5 soldier a04, 2026-12-16).
   The chest INHALES the whole MYTHICAL world through its keyhole (the world tears into its own pixels and spirals in),
   eats the luck counter digit by digit, then itself. Black. One teal pixel where the keyhole was.
   Then it EXHALES a different world: the maelstrom spirals OUT along the same path, its eye exactly where the keyhole was.
   ONE PIXEL SIZE PER FRAME: act 1 is a close shot on a 320x180 art canvas blitted at 4x; after the black, the maelstrom
   is a wide shot on a 640x360 canvas at 2x. The keyhole (160,92)x4 and the eye (320,184)x2 are the SAME screen point (640,368). */
(function () {
  'use strict';
  var AW = 640, AH = 360, KX = 320, KY = 184;           // wide shot (2x)
  var BW = 320, BH = 180, K1X = 160, K1Y = 92, CX = 160, CY = 100; // close shot (4x), crop of the 640 deck
  var ART = '../../revealkit-art/', T = 8, T1 = 4;
  var TL = {
    lit1: 480, lit2: 1650, pulseStop: 2400, pullA: 2400, pullB: 3700, cutIn: 2450,
    digA: 3000, drainA: 3450, drainB: 5250, chestA: 5250, chestB: 5700, redOff: 5900,
    blackB: 7150, pixB: 7800, exA: 7800, exB: 9100, fall1: 10400, fall2: 11050, fall3: 11700,
    rise: 12250, land: 12550, wordA: 12800, wordB: 13650, cntA: 14050, cntB: 14800, dur: 17600
  };
  var C = { navy: '#0B1026', teal: '#19D3C5', foam: '#E8FFF9', void: '#05060a', red: '#FF2E63', redD: '#8a0c30', redK: '#3a0614' };
  var A, a, B, b, SC, sc, MC, mc, IM = {}, tiles = [], ctiles = [], xtiles = [], rain = [], word, wordStripes = [], digitsG = [], digitsT = [], twoTone = {}, sparks = [], spray = [];
  var skyN, skyL, frontN, frontL, rnd;
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function img(src) { var i = new Image(); i.src = src; return i; }
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, x, y) { return clamp01((t - x) / (y - x)); }
  function r(v) { return Math.round(v); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }

  /* hard-pixel text: threshold the font's alpha, 3-band ramp fill, dilated dark outline */
  function bakeText(s, px, ramp, outline, ow) {
    var m = mk(10, 10), mx = m.getContext('2d'); mx.font = px + "px 'Jersey 25'";
    var w = Math.ceil(mx.measureText(s).width) + 4 * ow + 4, h = Math.ceil(px * 1.1) + 4 * ow;
    m = mk(w, h); mx = m.getContext('2d'); mx.font = px + "px 'Jersey 25'"; mx.textBaseline = 'middle'; mx.fillStyle = '#fff'; mx.fillText(s, 2 * ow + 2, h / 2);
    var d = mx.getImageData(0, 0, w, h).data, mask = new Uint8Array(w * h), y0 = h, y1 = 0;
    for (var i = 0; i < w * h; i++) { mask[i] = d[i * 4 + 3] > 110 ? 1 : 0; if (mask[i]) { var yy = (i / w) | 0; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } }
    var out = mk(w, h), ox = out.getContext('2d'), od = ox.createImageData(w, h), D = od.data, oc = hex(outline), rc = ramp.map(hex), pts = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var k = y * w + x;
      if (mask[k]) { var band = (y - y0) / Math.max(1, y1 - y0), c = band < 0.34 ? rc[0] : band < 0.7 ? rc[1] : rc[2]; D[k * 4] = c[0]; D[k * 4 + 1] = c[1]; D[k * 4 + 2] = c[2]; D[k * 4 + 3] = 255; pts.push(x, y); continue; }
      var near = false;
      for (var dy = -ow; dy <= ow && !near; dy++) for (var dx = -ow; dx <= ow; dx++) { var X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && mask[Y * w + X]) { near = true; break; } }
      if (near) { D[k * 4] = oc[0]; D[k * 4 + 1] = oc[1]; D[k * 4 + 2] = oc[2]; D[k * 4 + 3] = 255; }
    }
    ox.putImageData(od, 0, 0);
    return { c: out, w: w, h: h, mask: mask, pts: pts };
  }
  function bakeTwoTone(src, thr) {
    var c = mk(AW, AH), x = c.getContext('2d'); x.drawImage(src, 0, 0, AW, AH, 0, 0, AW, AH);
    var id = x.getImageData(0, 0, AW, AH), d = id.data;
    for (var i = 0; i < d.length; i += 4) { var l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, hi = l > thr; d[i] = hi ? 0x19 : 0x0B; d[i + 1] = hi ? 0xD3 : 0x10; d[i + 2] = hi ? 0xC5 : 0x26; d[i + 3] = 255; }
    x.putImageData(id, 0, 0); return c;
  }
  function counterGlyphs(px, ramp, outline, cx) {
    var s = 'x311,040', mx = mk(10, 10).getContext('2d'); mx.font = px + "px 'Jersey 25'"; var total = mx.measureText(s).width, acc = 0, out = [];
    for (var j = 0; j < s.length; j++) { var w = mx.measureText(s[j]).width; out.push({ x: cx - total / 2 + acc + w / 2, g: bakeText(s[j], px, ramp, outline, 1) }); acc += w; }
    return out;
  }

  function init(S) {
    rnd = seeded(4041);
    A = mk(AW, AH); a = A.getContext('2d'); B = mk(BW, BH); b = B.getContext('2d'); SC = mk(BW, BH); sc = SC.getContext('2d'); MC = mk(AW, AH); mc = MC.getContext('2d');
    /* blood night, pre-baked: the sky (with boiling hard cloud bands) and the front (ship, deck), normal and lightning-lit */
    function sky(lit) {
      var c = mk(BW, BH), x = c.getContext('2d'); x.drawImage(S.img('deck-sky'), CX, CY, BW, BH, 0, 0, BW, BH);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = lit ? '#e890a8' : '#9a1e3a'; x.fillRect(0, 0, BW, BH); x.globalCompositeOperation = 'source-over';
      var cr = seeded(77);
      for (var i = 0; i < 16; i++) { var cy = 2 + cr() * 46, cw = 40 + cr() * 90, side = i % 2, cx = side ? BW - cr() * 110 - cw * .3 : cr() * 110 - cw * .7, ch = 3 + (cr() * 5 | 0);
        x.fillStyle = lit ? '#7a2a44' : '#2a0918'; x.fillRect(r(cx), r(cy), r(cw), ch); x.fillStyle = lit ? '#c05070' : '#55112c'; x.fillRect(r(cx + 3), r(cy), r(cw - 6), 1); }
      return c;
    }
    function front(lit) {
      var c = mk(BW, BH), x = c.getContext('2d');
      ['ship', 'deck', 'us'].forEach(function (n) { x.drawImage(S.img('deck-' + n), CX, CY, BW, BH, 0, 0, BW, BH); });
      x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.5; x.fillStyle = lit ? '#c86a86' : '#6a0e2c'; x.fillRect(0, 0, BW, BH); x.globalAlpha = 1;
      // red rim from ABOVE: the top edge of every plank and rail catches the moon
      x.globalCompositeOperation = 'source-over';
      var id = x.getImageData(0, 0, BW, BH), d = id.data, rim = hex(lit ? '#ffd0dc' : '#ff5a80');
      for (var y = BH - 1; y > 0; y--) for (var xx = 0; xx < BW; xx++) { var k = (y * BW + xx) * 4, up = ((y - 1) * BW + xx) * 4; if (d[k + 3] > 0 && d[up + 3] === 0) { d[k] = rim[0]; d[k + 1] = rim[1]; d[k + 2] = rim[2]; } }
      x.putImageData(id, 0, 0);
      // the deck darkens away from the chest (a hard 3-step vignette, pixel way)
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#1a0410';
      [[0.18, 150], [0.32, 120]].forEach(function (v) { x.globalAlpha = v[0]; x.fillRect(0, 0, BW, BH); x.globalCompositeOperation = 'destination-over'; x.globalCompositeOperation = 'source-atop'; });
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      return c;
    }
    skyN = sky(false); skyL = sky(true); frontN = front(false); frontL = front(true);
    IM.eye = img(ART + 'creatures/kraken_eye.png'); IM.bust = img(ART + 'busts/busts_captain.png');
    IM.base = img(ART + 'world/maelstrom_base.png'); IM.ship = img(ART + 'world/maelstrom_ship.png');
    for (var q = 0; q < 4; q++) IM['ring' + q] = img(ART + 'world/maelstrom_ring' + q + '.png');
    for (q = 1; q <= 3; q++) IM['fall' + q] = img(ART + 'world/maelstrom_fall' + q + '.png');
    /* drain tiles (close shot, 4 art px), nearest-first, the front accelerating (t ~ sqrt(d)), ragged jitter */
    var dm1 = Math.hypot(BW / 2, BH / 2) + 6;
    for (var ty = 0; ty < BH; ty += T1) for (var tx = 0; tx < BW; tx += T1) {
      var cx = tx + T1 / 2 - K1X, cy = ty + T1 / 2 - K1Y, d = Math.hypot(cx, cy);
      tiles.push({ x: tx, y: ty, d: d, th: Math.atan2(cy, cx), s: TL.drainA + (TL.drainB - TL.drainA - 420) * Math.sqrt(Math.max(0, d - 44) / (dm1 - 44)) + rnd() * 70, dur: 420 - 140 * (d / dm1) });
    }
    /* exhale tiles (wide shot, 8 art px), centre-first, explosive then settling */
    var dm = Math.hypot(AW / 2, AH / 2) + 10;
    for (ty = 0; ty < AH; ty += T) for (tx = 0; tx < AW; tx += T) { var ex = tx + T / 2 - KX, ey = ty + T / 2 - KY, ed = Math.hypot(ex, ey);
      xtiles.push({ x: tx, y: ty, d: ed, th: Math.atan2(ey, ex), s: TL.exA + (TL.exB - TL.exA - 520) * Math.pow(ed / dm, 1.6) + rnd() * 60, dur: 380 + 140 * (ed / dm) }); }
    /* chest tiles (2 art px) for the chest's own last gulp */
    for (ty = 0; ty < 68; ty += 2) for (tx = 0; tx < 80; tx += 2) { var ccx = tx - 40 + 1, ccy = ty - 37 + 1, cd = Math.hypot(ccx, ccy);
      ctiles.push({ x: tx, y: ty, d: cd, th: Math.atan2(ccy, ccx), s: TL.chestA + (TL.chestB - TL.chestA - 200) * Math.sqrt(cd / 52) + rnd() * 30, dur: 200 }); }
    for (var i = 0; i < 110; i++) rain.push({ x: rnd() * BW, y: rnd() * BH, sp: 0.2 + rnd() * 0.12, len: 3 + (rnd() * 3 | 0) });
    word = bakeText('CALAMITY', 58, [C.foam, C.teal, '#0f8f86'], C.navy, 2);
    digitsG = counterGlyphs(26, ['#b8ff8a', '#5ce06a', '#2f9e4a'], '#0d2a14', BW / 2);
    digitsT = counterGlyphs(24, [C.foam, C.teal, '#0f8f86'], C.navy, BW / 2);
    IM.luckG = bakeText('LUCK', 12, ['#b8ff8a', '#5ce06a', '#2f9e4a'], '#0d2a14', 1); IM.luckT = bakeText('LUCK', 12, [C.foam, C.teal, '#0f8f86'], C.navy, 1);
    /* PATTERN ABOVE COLOUR: 8 phases of moving current lines inside the CALAMITY letters */
    for (var p = 0; p < 8; p++) { var wc = mk(word.w, word.h), wx = wc.getContext('2d'), id = wx.createImageData(word.w, word.h), D = id.data;
      for (var yy = 0; yy < word.h; yy++) for (var xx = 0; xx < word.w; xx++) { var k = yy * word.w + xx; if (!word.mask[k]) continue; var v = (xx + yy * 2 + p * 4) % 32; if (v < 2) { D[k * 4] = 0xE8; D[k * 4 + 1] = 0xFF; D[k * 4 + 2] = 0xF9; D[k * 4 + 3] = 255; } else if (v < 4) { D[k * 4] = 0x0B; D[k * 4 + 1] = 0x10; D[k * 4 + 2] = 0x26; D[k * 4 + 3] = 150; } }
      wx.putImageData(id, 0, 0); wordStripes.push(wc); }
    /* word particles: every letter pixel streams in from the maelstrom's arms, left to right */
    word.parts = []; word.x0 = r(K1X - word.w / 2); word.y0 = -4;
    for (i = 0; i < word.pts.length; i += 2) { var px = word.pts[i], py = word.pts[i + 1], ang = rnd() * 6.283, rad = 70 + rnd() * 110;
      word.parts.push({ tx: word.x0 + px, ty: word.y0 + py, ang: ang, rad: rad, s: TL.wordA + (px / word.w) * 480 + rnd() * 110 }); }
    for (i = 0; i < 90; i++) sparks.push({ a: rnd() * 6.283, r: 50 + rnd() * 160, sp: 0.2 + rnd() * 0.6, ph: rnd() * 1000 });
    for (i = 0; i < 70; i++) spray.push({ vx: (rnd() - 0.5) * 2.4, vy: -1.2 - rnd() * 2.6, s: rnd() * 120, big: rnd() < 0.3 });
    var tries = 0; (function wait() { var ok = IM.fall1.width && IM.fall2.width && IM.fall3.width; if (!ok && tries++ < 200) return setTimeout(wait, 50);
      for (var f = 1; f <= 3; f++) twoTone['fall' + f] = bakeTwoTone(IM['fall' + f], 70); twoTone.close = mk(BW, BH); twoTone.close.getContext('2d').drawImage(bakeTwoTone(IM.fall3, 150), KX - K1X, KY - K1Y, BW, BH, 0, 0, BW, BH); window.PIECE.ready2 = true; })();
  }

  function disc(c, x, y, rr) { for (var dy = -rr; dy <= rr; dy++) { var w = Math.floor(Math.sqrt(rr * rr - dy * dy)); c.fillRect(x - w, y + dy, w * 2 + 1, 1); } }
  function poly(c, p) { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.closePath(); c.fill(); }
  function line(c, x0, y0, x1, y1, col, w) { c.fillStyle = col; var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (var i = 0; i <= n; i++) { var k = n ? i / n : 0; c.fillRect(r(x0 + (x1 - x0) * k - (w >> 1)), r(y0 + (y1 - y0) * k), w, 1); } }
  function bolt(c, x0, x1, y1, seed) { var br = seeded(seed), x = x0, pts = [[x0, 0]];
    for (var y = 0; y < y1; y += 6) { x += (br() - 0.5) * 12 + (x1 - x0) / (y1 / 6); pts.push([x, y + 6]); }
    for (var i = 1; i < pts.length; i++) line(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#ffb8ca', 2);
    for (i = 1; i < pts.length; i++) line(c, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], '#fff0f4', 1); }
  function spiral(tl, u, inward, cx, cy, turn) {
    var e = inward ? u * u : 1 - (1 - u) * (1 - u), rr = inward ? tl.d * (1 - e) : tl.d * e, th = inward ? tl.th + turn * e : tl.th - turn * (1 - e);
    return [cx + Math.cos(th) * rr, cy + Math.sin(th) * rr];
  }

  /* ---- the MYTHICAL world, live into SC (close shot), so the rain keeps falling inside the torn tiles ---- */
  function drawMyth(t) {
    var lit = (t > TL.lit1 && t < TL.lit1 + 80) || (t > TL.lit2 && t < TL.lit2 + 80);
    sc.drawImage(lit ? skyL : skyN, 0, 0);
    // the red moon, high: the light comes from ABOVE
    var mx = 262, my = 20; sc.fillStyle = C.redK; disc(sc, mx, my, 15); sc.fillStyle = C.redD; disc(sc, mx, my, 13); sc.fillStyle = C.red; disc(sc, mx - 1, my - 1, 11);
    sc.fillStyle = '#ff8aa4'; disc(sc, mx - 4, my - 4, 4); sc.fillStyle = C.redD; sc.fillRect(mx + 3, my + 2, 3, 2); sc.fillRect(mx - 2, my + 5, 2, 1);
    // the kraken's eye: the WITNESS, risen out of the sea behind the rail; it narrows and shuts as the pull begins
    if (IM.eye.width) { var fw = IM.eye.width / 6, fh = IM.eye.height, fr = t < TL.pullA + 300 ? 3 : t < TL.pullA + 420 ? 4 : t < TL.pullA + 540 ? 1 : 0;
      if ((t / 900 | 0) % 3 === 2 && t < TL.pullA) fr = 2; // a slow pupil throb
      sc.drawImage(IM.eye, fr * fw, 0, fw, fh, -96, 4, fw, fh); }
    if (lit) bolt(sc, t < 1000 ? 70 : 30, t < 1000 ? 40 : 90, 70, t < 1000 ? 3 : 9);
    sc.drawImage(lit ? frontL : frontN, 0, 0);
    // rain: slanted; during the pull every drop leans toward the keyhole
    var pull = seg(t, TL.pullA, TL.pullB); sc.fillStyle = '#ff9db4';
    for (var i = 0; i < rain.length; i++) { var d = rain[i], y = (d.y + t * d.sp) % BH, x = (d.x - t * d.sp * 0.35) % BW; if (x < 0) x += BW;
      var vx = -0.35, vy = 1, kx = K1X - x, ky = K1Y - y, kl = Math.hypot(kx, ky) || 1; vx = vx * (1 - pull) + kx / kl * pull * 1.3; vy = vy * (1 - pull) + ky / kl * pull * 1.3;
      var vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl; for (var k = 0; k < d.len + r(pull * 4); k++) sc.fillRect(r(x + vx * k), r(y + vy * k), 1, 1); }
    // the captain's cut-in, reaction-first: terror, then (as the pull starts) he SETS HIS JAW. It is swallowed with the world.
    if (t > TL.cutIn && IM.bust.width) {
      var k2 = eo(seg(t, TL.cutIn, TL.cutIn + 200)), px = r(-80 + 84 * k2), py = 104;
      sc.fillStyle = '#000'; poly(sc, [[px - 4, py], [px + 78, py], [px + 66, py + 76], [px - 4, py + 76]]);
      sc.fillStyle = '#5a0c22'; poly(sc, [[px - 4, py + 2], [px + 75, py + 2], [px + 64, py + 74], [px - 4, py + 74]]);
      for (var sl = 0; sl < 9; sl++) { sc.fillStyle = '#7a1030'; sc.fillRect(px - 4, py + 6 + sl * 8, 70 - sl * 2, 1); }
      var col = t < TL.cutIn + 650 ? 0 : 1;
      sc.save(); sc.beginPath(); sc.moveTo(px - 2, py + 2); sc.lineTo(px + 75, py + 2); sc.lineTo(px + 64, py + 74); sc.lineTo(px - 2, py + 74); sc.closePath(); sc.clip();
      sc.drawImage(IM.bust, col * 96, 2 * 112, 96, 112, px - 14, py - 14, 96, 112); sc.restore();
    }
  }

  function rays(c, t, col, n, len, alpha) { c.globalAlpha = alpha; c.fillStyle = col; var rot = t / 5000;
    for (var i = 0; i < n; i++) { var a0 = rot + i / n * 6.283, a1 = a0 + 0.07; poly(c, [[K1X, K1Y], [K1X + Math.cos(a0) * len, K1Y + Math.sin(a0) * len], [K1X + Math.cos(a1) * len, K1Y + Math.sin(a1) * len]]); }
    c.globalAlpha = 1; }

  function drawMael(t, speed) {
    if (!IM.base.width) return; mc.drawImage(IM.base, 0, 0); var fps = [16, 10, 6, 4];
    for (var q = 3; q >= 0; q--) { var im = IM['ring' + q]; if (!im.width) continue; mc.drawImage(im, (Math.floor(t / 1000 * fps[q] * speed) % 12) * AW, 0, AW, AH, 0, 0, AW, AH); }
    if (IM.ship.width) mc.drawImage(IM.ship, 7 * 32, 0, 32, 32, 76, 284, 32, 32);
  }

  /* the green counter (close shot) strains, burns, and is eaten digit by digit (last digit first) */
  function counterGreen(c, t) {
    var strain = seg(t, 1800, TL.digA), jit = (t / 33 | 0) % 2 ? r(strain * 1.5) : -r(strain * 1.5), base = 26;
    // the pop on the lightning strikes: the counter leaps (it reacts to everything)
    var pop = 0; [TL.lit1, TL.lit2].forEach(function (lt) { var k = (t - lt) / 460; if (k > 0 && k < 1) pop = Math.max(pop, Math.sin(Math.min(1, k * 1.3) * Math.PI) * 6); });
    if (t < TL.digA + 100) c.drawImage(IM.luckG.c, r(BW / 2 - IM.luckG.w / 2 + jit), r(base - 24 - pop));
    for (var i = 0; i < digitsG.length; i++) {
      var D = digitsG[i], g = D.g, x = D.x, y = base - pop, s0 = TL.digA + (digitsG.length - 1 - i) * 70, u = seg(t, s0, s0 + 380);
      if (u >= 1) continue;
      if (u > 0) { var tl = { d: Math.hypot(x - K1X, y - K1Y), th: Math.atan2(y - K1Y, x - K1X) }, p = spiral(tl, u, true, K1X, K1Y, 2.4); x = p[0]; y = p[1]; }
      else if (t > 900) { c.fillStyle = ((t / 66 | 0) + i) % 3 ? '#b8ff8a' : '#5ce06a'; var fh = 2 + (((t / 66 | 0) + i * 3) % 4); c.fillRect(r(x - 3 + jit), r(y - 8 - fh), 1, fh); c.fillRect(r(x + 2 + jit), r(y - 6 - fh), 1, fh - 1); }
      c.drawImage(g.c, r(x - g.w / 2 + (u > 0 ? 0 : jit)), r(y - g.h / 2));
    }
  }
  /* the teal counter (wide shot) bursts back OUT of the keyhole, transformed, and POPS */
  function counterTeal(c, t, S) {
    var base = 156, pop = 0, sq = 0, jit = 0, k = (t - TL.cntB) / 560;
    if (k > 0 && k < 1) { pop = Math.sin(Math.min(1, k * 1.4) * Math.PI) * 9; sq = k < 0.07 ? 2 : 0; jit = k > 0.25 && k < 0.7 ? ((t / 33 | 0) % 2 ? 1 : -1) : 0; }
    if (t > TL.cntA + 500) c.drawImage(IM.luckT.c, r(BW / 2 - IM.luckT.w / 2 + jit), r(base - 22 - pop));
    for (var i = 0; i < digitsT.length; i++) { var D = digitsT[i], g = D.g, s1 = TL.cntA + i * 60, v = seg(t, s1, s1 + 380); if (v <= 0) continue;
      var x = D.x, y = base - pop; if (v < 1) { var e = S.ease.back(v); x = K1X + (D.x - K1X) * e; y = K1Y + (base - K1Y) * e - Math.sin(v * Math.PI) * 24; }
      c.drawImage(g.c, r(x - g.w / 2 + jit), r(y - g.h / 2 + sq), g.w, g.h - sq); }
    if (k > 0 && k < 0.6) { c.fillStyle = C.foam; for (var q = 0; q < 22; q++) { var an = q / 22 * 6.283, rr = 10 + k * 80; c.fillRect(r(BW / 2 + Math.cos(an) * rr * 1.6), r(base - pop + Math.sin(an) * rr * 0.5), 1, 1); } }
  }

  /* ===== THE LANDING (close, 4x again): a whole-step cut-in under the impact; the CALAMITY chest is as big as the MYTHICAL one was ===== */
  function ending(t, S) {
    var sh = 0, im = IM.fall3, spd = 1 + 2 * (1 - seg(t, TL.land, TL.land + 900));
    b.fillStyle = C.void; b.fillRect(0, 0, BW, BH);
    if (im.width) b.drawImage(im, (Math.floor(t / 1000 * 12 * spd) % 8) * AW + (KX - K1X), KY - K1Y, BW, BH, 0, 0, BW, BH);
    var lk = seg(t, TL.land, TL.land + 600);
    if (lk < 1) { b.fillStyle = C.foam; for (var i = 0; i < 40; i++) { var la = i / 40 * 6.283; b.fillRect(r(K1X + Math.cos(la) * (36 + lk * 110)), r(K1Y + 30 + Math.sin(la) * (8 + lk * 30) - Math.sin(lk * 3.14) * 8), 1, 1); } }
    var c7 = S.chest('r2d', 7), drop = t < TL.land + 260 ? r((1 - S.ease.back(seg(t, TL.land, TL.land + 260))) * -10) : 0;
    var hov = t > TL.land + 600 ? r(Math.sin((t - TL.land) / 520) * 1.5) : 0;
    if (t < TL.land + 60 && twoTone.close) b.drawImage(twoTone.close, 0, 0);
    if (c7 && c7.width) b.drawImage(c7, K1X - 40, K1Y - 39 + drop + hov);
    if (t < TL.land + 340) sh = ((t / 33 | 0) % 2 ? 1 : -1) * r(3 * (1 - seg(t, TL.land, TL.land + 340)));
    /* CALAMITY is BUILT: foam streams in from the maelstrom's arms into the letters, left to right */
    if (t >= TL.wordA) {
      if (t < TL.wordB) { for (i = 0; i < word.parts.length; i++) { var wp = word.parts[i], wu = seg(t, wp.s, wp.s + 440); if (wu <= 0) continue;
          var we = eo(wu), ang = wp.ang + 2.4 * (1 - we), ox = K1X + Math.cos(ang) * wp.rad, oy = K1Y + Math.sin(ang) * wp.rad * 0.6;
          b.fillStyle = wu >= 1 ? C.teal : C.foam; b.fillRect(r(ox + (wp.tx - ox) * we), r(oy + (wp.ty - oy) * we), 1, 1); } }
      else { var wb = seg(t, TL.wordB, TL.wordB + 240), wl = r((1 - S.ease.back(wb)) * 5);
        if (t < TL.wordB + 60) { b.globalAlpha = 0.7; b.fillStyle = C.navy; b.fillRect(0, 0, BW, BH); b.globalAlpha = 1; }
        b.drawImage(word.c, word.x0, word.y0 + wl); b.drawImage(wordStripes[Math.floor(t / 90) % 8], word.x0, word.y0 + wl); }
    }
    if (t >= TL.cntA) counterTeal(b, t, S);
    if (t > TL.wordB) { b.fillStyle = C.foam; for (i = 0; i < sparks.length; i++) { var spk = sparks[i], sa = spk.a + (t / 1000) * spk.sp; if (((t + spk.ph) / 120 | 0) % 4 === 0) continue; b.fillRect(r(K1X + Math.cos(sa) * spk.r), r(K1Y + 20 + Math.sin(sa) * spk.r * 0.45), 1, 1); } }
    return sh;
  }

  window.PIECE = {
    dur: TL.dur, init: init,
    draw: function (ctx, t, S) {
      var endShot = t >= TL.land, close = t < TL.redOff || endShot, shx = 0, shy = 0;
      if (endShot) { shx = ending(t, S); shy = -(shx >> 1); }
      else if (close) {
        /* ===== ACT 1 (close, 4x): MYTHICAL at its peak, THE PULL, THE SWALLOW ===== */
        b.fillStyle = C.void; b.fillRect(0, 0, BW, BH);
        var pull = seg(t, TL.pullA, TL.pullB), pulse = t < TL.pulseStop ? (Math.floor(t / 200) % 2) : 0;
        if (t < TL.chestB) {
          drawMyth(t);
          if (t < TL.pullA + 500) rays(sc, t, pulse ? '#ff6a8c' : C.red, 12, 220, 0.2 * (1 - seg(t, TL.pullA, TL.pullA + 500)));
          if (t < TL.digA + 600) counterGreen(sc, t);
          if (pull <= 0) b.drawImage(SC, 0, 0);
          else for (var i = 0; i < tiles.length; i++) {
            var tl = tiles[i];
            if (t < tl.s) { // resting: leaning in toward the keyhole, so the world cracks into its own pixel-grid
              var lean = pull * pull * (1.2 + 1.6 * (1 - Math.min(1, tl.d / 180))) * (t > TL.drainA ? 1.5 : 1);
              b.drawImage(SC, tl.x, tl.y, T1, T1, r(tl.x - Math.cos(tl.th) * lean), r(tl.y - Math.sin(tl.th) * lean), T1, T1); continue; }
            var u = (t - tl.s) / tl.dur; if (u >= 1) continue;
            var p = spiral(tl, u, true, K1X, K1Y, 1.9); b.drawImage(SC, tl.x, tl.y, T1, T1, r(p[0] - T1 / 2), r(p[1] - T1 / 2), T1, T1);
          }
        }
        // the chest floats in front of everything, its gem = the keyhole = K1
        var ch = S.chest('r2d', 6);
        if (ch && ch.width) {
          var bob = t < TL.pullA ? r(Math.sin(t / 380) * 2) : 0, jit = t > TL.pullA ? ((t / 33 | 0) % 2 ? 1 : -1) * (pull > 0.5 ? 1 : 0) : 0;
          if (t < TL.chestA) {
            var gulp = 0; for (var g = 0; g < digitsG.length; g++) { var arr = TL.digA + g * 70 + 380; if (t > arr && t < arr + 40) gulp = 2; }
            b.drawImage(ch, K1X - 40 + jit, K1Y - 37 + bob + gulp, 80, 68 - gulp);
            if (t > TL.pullA) { var kr = 1 + r(pull * 3); b.fillStyle = C.red; b.fillRect(K1X - kr + jit, K1Y, kr * 2 + 1, 1); b.fillRect(K1X + jit, K1Y - kr, 1, kr * 2 + 1); b.fillStyle = '#ffe0e8'; b.fillRect(K1X + jit, K1Y, 1, 1); }
          } else if (t < TL.chestB) {
            for (i = 0; i < ctiles.length; i++) { var ct = ctiles[i]; if (t < ct.s) { b.drawImage(ch, ct.x, ct.y, 2, 2, K1X - 40 + ct.x, K1Y - 37 + ct.y, 2, 2); continue; }
              var uu = (t - ct.s) / ct.dur; if (uu >= 1) continue; var pp = spiral(ct, uu, true, K1X, K1Y, 1.9); b.drawImage(ch, ct.x, ct.y, 2, 2, r(pp[0] - 1), r(pp[1] - 1), 2, 2); }
          }
          if (t >= TL.chestA - 200 && t < TL.redOff) { b.fillStyle = C.red; b.fillRect(K1X, K1Y, 1, 1); } // the last red pixel: the keyhole
        }
      } else {
        a.fillStyle = C.void; a.fillRect(0, 0, AW, AH);
        /* ===== BLACK (TL.redOff .. TL.blackB): nothing at all ===== */
        /* the TEAL PIXEL where the keyhole was: it breathes twice */
        if (t >= TL.blackB && t < TL.exA + 300) { var k = (t - TL.blackB) / (TL.pixB - TL.blackB), br = k < 0.3 ? 0 : k < 0.48 ? 1 : k < 0.62 ? 0 : k < 0.82 ? 1 : 2;
          a.fillStyle = C.teal; a.fillRect(KX - br, KY - br, 1 + br * 2, 1 + br * 2); if (br) { a.fillStyle = C.foam; a.fillRect(KX, KY, 1, 1); } }
        /* ===== ACT 2 (wide, 2x): THE EXHALE: the maelstrom spirals out of the keyhole ===== */
        if (t >= TL.exA && t < TL.fall1) {
          drawMael(t, 1 + 3 * (1 - seg(t, TL.exA, TL.exB + 700)));
          if (t < TL.exB) { for (i = 0; i < xtiles.length; i++) { var xt = xtiles[i]; if (t < xt.s) continue; var v = (t - xt.s) / xt.dur;
              if (v >= 1) { a.drawImage(MC, xt.x, xt.y, T, T, xt.x, xt.y, T, T); continue; }
              var q2 = spiral(xt, v, false, KX, KY, 1.9); a.drawImage(MC, xt.x, xt.y, T, T, r(q2[0] - T / 2), r(q2[1] - T / 2), T, T); } }
          else a.drawImage(MC, 0, 0);
          if (t > TL.exB + 300 && (t / 250 | 0) % 2) { a.fillStyle = C.foam; a.fillRect(92, 291, 1, 1); a.fillRect(91, 292, 3, 1); } // our ship: a speck that glints
        }
        /* ===== THE FALL: three stages, each cut under a 2-frame two-tone impact ===== */
        if (t >= TL.fall1) {
          var st = t < TL.fall2 ? 1 : t < TL.fall3 ? 2 : 3, cutAt = [0, TL.fall1, TL.fall2, TL.fall3][st], im = IM['fall' + st];
          var spdF = st === 3 ? (1 + 2 * (1 - seg(t, TL.fall3, TL.land + 600))) : 1.7;
          if (im.width) a.drawImage(im, (Math.floor(t / 1000 * 12 * spdF) % 8) * AW, 0, AW, AH, 0, 0, AW, AH);
          if (t < TL.land) { var fk = (t - cutAt) / 650; a.fillStyle = C.foam;
            for (i = 0; i < 30; i++) { var an2 = i * 2.4 + st, rr0 = 70 + ((fk * 420 + i * 37) % 260); for (var z = 0; z < 12; z++) { var rz = rr0 + z * 2; a.fillRect(r(KX + Math.cos(an2) * rz), r(KY + Math.sin(an2) * rz), 1, 1); } } }
          if (t - cutAt < 60 && twoTone['fall' + st]) a.drawImage(twoTone['fall' + st], 0, 0);
          /* the chest erupts out of the eye on a burst of spray (wide); on landing we CUT IN to the close shot */
          if (t >= TL.rise) {
            var c7 = S.chest('r2d', 7), rk = seg(t, TL.rise, TL.land), lift = 70 - eo(rk) * 110;
            for (i = 0; i < spray.length; i++) { var sp = spray[i], tt = (t - TL.rise - sp.s) / 1000 * 60; if (tt < 0) continue;
              var sx = KX + sp.vx * tt * 2.2, sy = KY - 4 + sp.vy * tt * 2.4 + 0.09 * tt * tt; if (sy > KY + 6) continue; a.fillStyle = sp.big ? C.teal : C.foam; a.fillRect(r(sx), r(sy), sp.big ? 3 : 2, sp.big ? 3 : 2); }
            if (c7 && c7.width) { a.save(); a.beginPath(); a.rect(0, 0, AW, KY + 2); a.clip(); a.drawImage(c7, KX - 40, r(KY - 71 + lift)); a.restore(); }
          }
        }
      }
      ctx.fillStyle = C.void; ctx.fillRect(0, 0, S.W, S.H);
      if (close) ctx.drawImage(B, 0, 0, BW, BH, shx * 4, shy * 4, S.W, S.H);
      else ctx.drawImage(A, 0, 0, AW, AH, shx * 2, shy * 2, S.W, S.H);
    }
  };
})();
