/* b07 THE BREAK v2: SWALLOW (army round 2, Opus 5.5 soldier b07, 2026-12-16).
   Built on a04 (the swallow engine: tiles, spiral paths, hard-pixel text; code reused and credited), a03 (the gem -> pixel link)
   and a01 (the freeze, the guest's exit).
   ONE PIXEL SIZE FOR THE WHOLE FILM: every shot is a 320x180 art canvas (STAGE.shot(4)) presented once at 4x.
   ONE SCREEN POINT: the chest's lock gem = the keyhole = the last red pixel = the first teal pixel = the maelstrom's eye
   = the landed CALAMITY chest's gem, all at art (160, 92) = screen (640, 368).
   ?outcome=myth plays the same film with MYTHICAL staying (the honesty check): identical frames until TL.resolve. */
(function () {
  'use strict';
  var BW = 320, BH = 180, GX = 160, GY = 92, CHX = GX - 40, CHY = GY - 37, T1 = 4, K = 4;
  var ART = '../../revealkit-art/';
  var OUT = /outcome=myth/.test(location.search) ? 'myth' : 'cal';
  var TL = {
    lit1: 520, lit2: 1520, resolve: 2200, freezeB: 2500, pullA: 2500, pullB: 3700, eyeShut: 2560,
    digA: 2800, wordEatA: 3150, drainA: 3250, drainB: 5150, moonA: 4700, chestA: 5150, chestB: 5600, gemOff: 5950,
    lub: 6400, dub: 6580, blackB: 7200, exA: 7550, exB: 9150, fall: 9700, fallB: 11700,
    arrA: 11700, panB: 12450, dropA: 12350, land: 12600, wordA: 12950, wordB: 13800, cntA: 14100, cntB: 14800, dur: 17000
  };
  var C = { navy: '#0B1026', teal: '#19D3C5', foam: '#E8FFF9', void: '#05060a', red: '#FF2E63', redD: '#8a0c30', redK: '#3a0614' };
  var IM = {}, pend = 0, imgsOK = false, baked = false;
  function img(n, src) { pend++; var i = new Image(); i.onload = i.onerror = function () { if (--pend === 0) imgsOK = true; }; i.src = src; IM[n] = i; }
  img('eye', ART + 'creatures/kraken_eye.png'); img('sky', ART + 'world/blood_sky.png'); img('wall', ART + 'world/blood_wall.png');
  img('moon', ART + 'world/blood_moon_48.png'); img('bolt', ART + 'world/blood_lightning.png'); img('ship', ART + 'world/maelstrom_ship.png');
  img('bust', ART + 'busts/busts_captain.png');
  (function wrap() { var A = window.PIECEAPI; if (!A) return setTimeout(wrap, 10); var o = A.ready; A.ready = function () { return o() && imgsOK && baked; }; })();

  var SC, sc, MC, mc, MD, AR, ar, FN, fn, FD, tiles = [], ctiles = [], rain = [], flecks = [], bubbles = [], spray = [];
  var skyMyth, frontMyth, frontLit, word, wordStripes = [], mword, digitsG = [], digitsT = [], luckG, luckT, LR, TH, BY, arrBG, twoToneArr, rnd;
  var PAL = [[5, 6, 10], [11, 16, 38], [17, 32, 63], [20, 52, 83], [15, 90, 102], [25, 211, 197], [232, 255, 249]];

  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, x, y) { return clamp01((t - x) / (y - x)); }
  function r(v) { return Math.round(v); }
  function eo(k) { return 1 - Math.pow(1 - k, 3); }
  function eio(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function hex(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
  function disc(c, x, y, rr) { for (var dy = -rr; dy <= rr; dy++) { var w = Math.floor(Math.sqrt(rr * rr - dy * dy)); c.fillRect(x - w, y + dy, w * 2 + 1, 1); } }
  function moon(c, x, y, k) { // the red moon drawn at art scale (k = 1 full .. 0 gone), with a stepped halo
    var R0 = 13 * k; if (R0 < 0.5) return; x = r(x); y = r(y);
    if (k > 0.6) { c.fillStyle = '#2a0612'; disc(c, x, y, r(R0 + 7)); c.fillStyle = '#44091c'; disc(c, x, y, r(R0 + 3)); }
    c.fillStyle = '#7a0c2c'; disc(c, x, y, r(R0) + 1); c.fillStyle = '#d8204e'; disc(c, x - 1, y - 1, r(R0)); c.fillStyle = '#ff5a80'; disc(c, x - r(4 * k), y - r(4 * k), r(5 * k));
    if (k > 0.6) { c.fillStyle = '#a01040'; c.fillRect(x + 3, y + 2, 4, 3); c.fillRect(x - 3, y + 6, 3, 2); c.fillRect(x + 6, y - 5, 2, 2); }
  }
  var MX = 286, MY = 24;
  function ring(c, x, y, rr) { var n = Math.max(12, r(rr * 6.3)); for (var i = 0; i < n; i++) { var a = i / n * 6.2832; c.fillRect(r(x + Math.cos(a) * rr), r(y + Math.sin(a) * rr), 1, 1); } }

  /* hard-pixel text (from a04): threshold the font's alpha, 3-band ramp, dilated outline */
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
    return { c: out, w: w, h: h, mask: mask, pts: pts, y0: y0, y1: y1 };
  }
  function glyphs(s, px, ramp, outline, cx) {
    var mx = mk(10, 10).getContext('2d'); mx.font = px + "px 'Jersey 25'"; var total = mx.measureText(s).width, acc = 0, out = [];
    for (var j = 0; j < s.length; j++) { var w = mx.measureText(s[j]).width; out.push({ x: cx - total / 2 + acc + w / 2, g: bakeText(s[j], px, ramp, outline, 1) }); acc += w; }
    return out;
  }
  function twoTone(src, thr, invert) {
    var c = mk(BW, BH), x = c.getContext('2d'); x.drawImage(src, 0, 0);
    var id = x.getImageData(0, 0, BW, BH), d = id.data;
    for (var i = 0; i < d.length; i += 4) { var l = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, hi = (l > thr) !== !!invert; d[i] = hi ? 0x19 : 0x0B; d[i + 1] = hi ? 0xD3 : 0x10; d[i + 2] = hi ? 0xC5 : 0x26; d[i + 3] = 255; }
    x.putImageData(id, 0, 0); return c;
  }

  function bake(S) {
    rnd = seeded(7071);
    SC = mk(BW, BH); sc = SC.getContext('2d'); MC = mk(BW, BH); mc = MC.getContext('2d'); MD = mc.createImageData(BW, BH);
    FN = mk(BW, 240); fn = FN.getContext('2d'); FD = fn.createImageData(BW, 240);
    /* the blood night, my own composition: sky + the high sea wall (blood_wall frame 2) cropped at (160,100) */
    skyMyth = mk(BW, BH); var x = skyMyth.getContext('2d');
    x.drawImage(IM.sky, 160, 100, BW, BH, 0, 0, BW, BH); x.drawImage(IM.wall, 2 * 640 + 160, 100, BW, BH, 0, 0, BW, BH);
    /* the deck (deck-deck + deck-us, no enemy ship so nothing covers the eye) re-lit red from above (a04's method) */
    function front(lit) {
      var c = mk(BW, BH), y = c.getContext('2d');
      ['deck', 'us'].forEach(function (n) { y.drawImage(S.img('deck-' + n), 160, 100, BW, BH, 0, 0, BW, BH); });
      y.globalCompositeOperation = 'source-atop'; y.globalAlpha = 0.55; y.fillStyle = lit ? '#c86a86' : '#5a0c26'; y.fillRect(0, 0, BW, BH); y.globalAlpha = 1; y.globalCompositeOperation = 'source-over';
      var id = y.getImageData(0, 0, BW, BH), d = id.data, rim = hex(lit ? '#ffd0dc' : '#ff5a80');
      for (var yy = BH - 1; yy > 0; yy--) for (var xx = 0; xx < BW; xx++) { var k = (yy * BW + xx) * 4, up = ((yy - 1) * BW + xx) * 4; if (d[k + 3] > 0 && d[up + 3] === 0) { d[k] = rim[0]; d[k + 1] = rim[1]; d[k + 2] = rim[2]; } }
      y.putImageData(id, 0, 0); return c;
    }
    frontMyth = front(false); frontLit = front(true);
    /* swallow tiles (4 art px), nearest-first, the front accelerating; start offset by the chest radius (a04's lesson) */
    var dm = Math.hypot(BW / 2, BH / 2) + 6;
    for (var ty = 0; ty < BH; ty += T1) for (var tx = 0; tx < BW; tx += T1) {
      var cx = tx + T1 / 2 - GX, cy = ty + T1 / 2 - GY, d = Math.hypot(cx, cy);
      var s = TL.drainA + (TL.drainB - TL.drainA - 420) * Math.sqrt(Math.max(0, d - 40) / (dm - 40)) + rnd() * 70, du = 420 - 140 * (d / dm);
      // the exhale runs the SAME path backwards: last in = first out
      var back = TL.drainB - (s + du), xs = TL.exA + back * 0.72, xd = du * 0.85;
      tiles.push({ x: tx, y: ty, d: d, th: Math.atan2(cy, cx), s: s, dur: du, xs: xs, xd: xd });
    }
    for (ty = 0; ty < 68; ty += 2) for (tx = 0; tx < 80; tx += 2) { var ccx = tx - 40 + 1, ccy = ty - 37 + 1, cd = Math.hypot(ccx, ccy);
      ctiles.push({ x: tx, y: ty, d: cd, th: Math.atan2(ccy, ccx), s: TL.chestA + (TL.chestB - TL.chestA - 200) * Math.sqrt(cd / 52) + rnd() * 30, dur: 200 }); }
    for (var i = 0; i < 120; i++) rain.push({ x: rnd() * BW, y: rnd() * BH, sp: 0.2 + rnd() * 0.12, len: 3 + (rnd() * 3 | 0) });
    /* the maelstrom, procedural (my own, not art B): per-pixel log r and angle around the eye, so the fall is a true continuous zoom */
    LR = new Float32Array(BW * BH); TH = new Float32Array(BW * BH); BY = new Float32Array(BW * BH);
    var bay = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    for (var py = 0; py < BH; py++) for (var px = 0; px < BW; px++) { var q = py * BW + px, ex = px + 0.5 - GX, ey = py + 0.5 - GY;
      LR[q] = Math.log(Math.max(0.5, Math.hypot(ex, ey))); TH[q] = Math.atan2(ey, ex); BY[q] = bay[(py & 3) * 4 + (px & 3)] / 16; }
    for (i = 0; i < 420; i++) flecks.push({ lr: Math.log(4 + rnd() * 220), a: rnd() * 6.2832, len: rnd() < 0.3 ? 2 : 1 });
    /* words and the counter */
    word = bakeText('CALAMITY', 34, [C.foam, C.teal, '#0f8f86'], C.navy, 2);
    mword = glyphs('MYTHICAL', 22, ['#ffd0dc', C.red, '#a01040'], '#200008', GX);
    digitsG = glyphs('x311,040', 22, ['#b8ff8a', '#5ce06a', '#2f9e4a'], '#0d2a14', 50);
    digitsT = glyphs('x311,040', 16, [C.foam, C.teal, '#0f8f86'], C.navy, 46);
    luckG = bakeText('LUCK', 10, ['#b8ff8a', '#5ce06a', '#2f9e4a'], '#0d2a14', 1); luckT = bakeText('LUCK', 9, [C.foam, C.teal, '#0f8f86'], C.navy, 1);
    for (var p = 0; p < 8; p++) { var wc = mk(word.w, word.h), wx = wc.getContext('2d'), id = wx.createImageData(word.w, word.h), D = id.data;
      for (var yy = 0; yy < word.h; yy++) for (var xx = 0; xx < word.w; xx++) { var k = yy * word.w + xx; if (!word.mask[k]) continue; var v = (xx + yy * 2 + p * 4) % 24; if (v < 2) { D[k * 4] = 0xE8; D[k * 4 + 1] = 0xFF; D[k * 4 + 2] = 0xF9; D[k * 4 + 3] = 255; } }
      wx.putImageData(id, 0, 0); wordStripes.push(wc); }
    word.x0 = r(GX - word.w / 2); word.y0 = 131; word.parts = [];
    for (i = 0; i < word.pts.length; i += 2) { var wpx = word.pts[i], wpy = word.pts[i + 1];
      word.parts.push({ tx: word.x0 + wpx, ty: word.y0 + wpy, sx: word.x0 + wpx + (rnd() - 0.5) * 30, s: TL.wordA + (wpx / word.w) * 520 + rnd() * 120 }); }
    for (i = 0; i < 70; i++) bubbles.push({ x: rnd() * BW, ph: rnd() * 6000, sp: 0.018 + rnd() * 0.03, w: rnd() * 6.28 });
    for (i = 0; i < 60; i++) spray.push({ vx: (rnd() - 0.5) * 3.2, vy: -0.6 - rnd() * 1.6, big: rnd() < 0.3 });
    /* the arrival: the abyss under the maelstrom, a tall world (320 x 360) the camera tilts down */
    AR = mk(BW, 360); ar = AR.getContext('2d');
    var bands = ['#11203f', '#0f1c38', '#0d1830', '#0B1026', '#0a0e22', '#080c1c', '#070a17'];
    for (i = 0; i < 360; i++) { var bi = Math.min(bands.length - 1, Math.floor(i / 52 + ((i % 52) > 44 && ((i * 7) % 3 === 0) ? 1 : 0))); ar.fillStyle = bands[bi]; ar.fillRect(0, i, BW, 1); }
    var rr2 = seeded(99);
    // the surface far above, seen from below: a bright ragged line with the storm's dark beyond (world y 0-8)
    ar.fillStyle = '#0f2541'; ar.fillRect(0, 0, BW, 6); for (i = 0; i < BW; i++) { var sy = 6 + r(Math.sin(i * 0.21) * 1.5 + Math.sin(i * 0.07) * 1.5); ar.fillStyle = '#1f6a78'; ar.fillRect(i, sy, 1, 1); if (i % 7 < 3) { ar.fillStyle = '#2a8a92'; ar.fillRect(i, sy + 1, 1, 1); } }
    // THE ANCHOR: a sunken giant in the far dark (a World Anchor clue), leaning, half buried
    (function () { var ax = 52, ay = 214, col = '#0e1a36', rim = '#16304f';
      ar.fillStyle = col; for (var yy = 0; yy < 80; yy++) { var xx = r(ax + yy * 0.18); ar.fillRect(xx - 3, ay + yy, 7, 1); ar.fillStyle = rim; ar.fillRect(xx - 3, ay + yy, 1, 1); ar.fillStyle = col; }
      ar.fillRect(ax - 18, ay + 10, 37, 5); ar.fillStyle = rim; ar.fillRect(ax - 18, ay + 10, 37, 1); ar.fillStyle = col;
      for (var rr3 = 0; rr3 < 2; rr3++) { var R3 = 9 - rr3; for (var a3 = 0; a3 < 40; a3++) { var aa = a3 / 40 * 6.2832; ar.fillRect(r(ax - 1 + Math.cos(aa) * R3), r(ay - 6 + Math.sin(aa) * R3), 2, 2); } }
      for (var q3 = 0; q3 < 34; q3++) { var u3 = q3 / 34, ang = 3.3 + u3 * 2.8, bx = ax + 14 + Math.cos(ang) * 30, by = ay + 62 + Math.sin(ang) * -22; ar.fillRect(r(bx), r(by), 5, 5); } })();
    // far ridge, near rocks; their top edges catch the teal from above
    function ridge(y0, amp, col, rim, seed) { var rs = seeded(seed), h = y0; for (var xx = 0; xx < BW; xx++) { h += (rs() - 0.5) * amp; h = Math.max(y0 - 16, Math.min(y0 + 10, h)); var hh = r(h); ar.fillStyle = col; ar.fillRect(xx, hh, 1, 360 - hh); ar.fillStyle = rim; ar.fillRect(xx, hh, 1, 1); } }
    ridge(290, 3, '#0a1228', '#143453', 5);
    // the mound the chest rests on: a low dune of pale sand, no plinth (a03: never a column under an object)
    for (var xx2 = 0; xx2 < BW; xx2++) { var dx2 = (xx2 - GX) / 120, hgt = dx2 * dx2 < 1 ? 12 * Math.pow(1 - dx2 * dx2, 0.7) : 0, top = r(316 - hgt) + ((xx2 * 13) % 5 === 0 ? 1 : 0);
      ar.fillStyle = '#0c1630'; ar.fillRect(xx2, top, 1, 360 - top); ar.fillStyle = Math.abs(xx2 - GX) < 52 ? C.teal : Math.abs(xx2 - GX) < 80 ? '#1f8a8a' : '#143453'; ar.fillRect(xx2, top, 1, 1);
      if (Math.abs(xx2 - GX) < 90) { ar.fillStyle = '#16304f'; ar.fillRect(xx2, top + 1, 1, 1); } }
    for (i = 0; i < 46; i++) { ar.fillStyle = rr2() < 0.5 ? '#143453' : '#0f2541'; ar.fillRect(r(40 + rr2() * 240), r(312 + rr2() * 44), 2, 1); }
    // near rocks at the frame edges (foreground silhouettes)
    [[-20, 328, 60, 30], [24, 336, 34, 16], [282, 326, 56, 34], [258, 338, 30, 14]].forEach(function (rk) { for (var xx = -rk[2]; xx <= rk[2]; xx++) { var e = xx / rk[2], hh = r(rk[1] - rk[3] * Math.sqrt(Math.max(0, 1 - e * e)) + ((xx * 7) % 3 === 0 ? 1 : 0)); var X = rk[0] + xx; if (X < 0 || X >= BW) continue;
      ar.fillStyle = '#04070f'; ar.fillRect(X, hh, 1, 360 - hh); ar.fillStyle = e < 0.2 ? '#1a4566' : '#0f2541'; ar.fillRect(X, hh, 1, 1); } });
    // marine snow (static far specks)
    for (i = 0; i < 90; i++) { ar.fillStyle = rr2() < 0.7 ? '#1a3558' : '#2a6a78'; ar.fillRect(r(rr2() * BW), r(8 + rr2() * 280), 1, 1); }
    // static composite for the landing impact frame (inverted two-tone: dark -> teal, a01's lesson)
    var tmp = mk(BW, BH), tx2 = tmp.getContext('2d'); tx2.drawImage(AR, 0, 180, BW, BH, 0, 0, BW, BH); tx2.drawImage(S.chest('r2d', 7), CHX, CHY - 2);
    twoToneArr = twoTone(tmp, 70, false);
    baked = true;
  }

  function spiral(tl, u, inward, turn) {
    var e = inward ? u * u : 1 - (1 - u) * (1 - u), rr = inward ? tl.d * (1 - e) : tl.d * e, th = inward ? tl.th + turn * e : tl.th + turn * (1 - e);
    return [GX + Math.cos(th) * rr, GY + Math.sin(th) * rr];
  }

  /* ===== the MYTHICAL world (live into SC): the eye witnesses, the moon, rain, lightning, the counter on fire, the word ===== */
  function drawMyth(t, S) {
    var calm = OUT === 'myth' || t < TL.resolve, frz = !calm ? Math.min(t, TL.resolve) : t; // after the resolve (CALAMITY) the world FREEZES
    var lit = calm && ((t > TL.lit1 && t < TL.lit1 + 70) || (t > TL.lit2 && t < TL.lit2 + 70) || (OUT === 'myth' && t > 3400 && t < 3470));
    sc.drawImage(skyMyth, 0, 0);
    if (lit) { sc.globalAlpha = 0.35; sc.fillStyle = '#ff8aa4'; sc.fillRect(0, 0, BW, 70); sc.globalAlpha = 1; }
    // the red moon, top-left; in the swallow it is pulled in last as ONE round piece (drawn by the caller)
    if (t < TL.moonA || OUT === 'myth') moon(sc, MX, MY, 1);
    // the kraken's eye, the WITNESS, risen in the sea wall right behind the chest; at the resolve it SHUTS (its exit)
    var fw = 224, fr = 3;
    if (OUT === 'cal' && t >= TL.eyeShut) { var k = t - TL.eyeShut; fr = k < 110 ? 5 : k < 200 ? 1 : 0; }
    else if (((frz / 900) | 0) % 3 === 2) fr = ((frz / 66) | 0) % 9 === 0 ? 4 : 3;
    sc.drawImage(IM.eye, fr * fw, 0, fw, 144, GX - 112, 26 - 78, fw, 144);
    if (lit) { var bi = t < 1000 ? 0 : 2; sc.drawImage(IM.bolt, bi * 96, 0, 96, 230, t < 1000 ? 214 : 2, 64 - 230, 96, 230); }
    sc.drawImage(lit ? frontLit : frontMyth, 0, 0);
    // rain: slanted; FROZEN at the resolve, then every hanging drop is sucked toward the keyhole
    var pull = OUT === 'cal' ? seg(t, TL.pullA, TL.pullB) : 0; sc.fillStyle = '#ff9db4';
    for (var i = 0; i < rain.length; i++) { var d = rain[i], y = (d.y + frz * d.sp) % BH, x = (d.x - frz * d.sp * 0.35) % BW; if (x < 0) x += BW;
      if (pull > 0) { var ku = clamp01(pull * 1.6 - (Math.hypot(x - GX, y - GY) / 200)); x += (GX - x) * ku * ku; y += (GY - y) * ku * ku; if (ku > 0.97) continue; }
      var vx = -0.35, vy = 1, kx = GX - x, ky = GY - y, kl = Math.hypot(kx, ky) || 1; vx = vx * (1 - pull) + kx / kl * pull * 1.3; vy = vy * (1 - pull) + ky / kl * pull * 1.3;
      var vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl; for (var q = 0; q < d.len + r(pull * 4); q++) sc.fillRect(r(x + vx * q), r(y + vy * q), 1, 1); }
    // red rays from the chest, pulsing 5/s while MYTHICAL lives; they stop DEAD at the resolve
    var pa = calm ? 0.16 + 0.1 * ((frz / 100 | 0) % 2) : 0.16 * (1 - seg(t, TL.resolve, TL.resolve + 200));
    if (pa > 0.01) { sc.globalAlpha = pa; sc.fillStyle = (frz / 100 | 0) % 2 ? '#ff6a8c' : C.red; var rot = frz / 6000;
      for (i = 0; i < 12; i++) { var a0 = rot + i / 12 * 6.2832, a1 = a0 + 0.08; sc.beginPath(); sc.moveTo(GX, GY); sc.lineTo(GX + Math.cos(a0) * 240, GY + Math.sin(a0) * 240); sc.lineTo(GX + Math.cos(a1) * 240, GY + Math.sin(a1) * 240); sc.closePath(); sc.fill(); }
      sc.globalAlpha = 1; }
  }

  /* the green counter: pops on each strike, burns; after the resolve it is EATEN digit by digit (its value never changes) */
  function counterGreen(c, t) {
    var base = 20, pop = 0, frz = OUT === 'cal' ? Math.min(t, TL.resolve) : t;
    [TL.lit1, TL.lit2].forEach(function (lt) { var k = (t - lt) / 460; if (k > 0 && k < 1) pop = Math.max(pop, Math.sin(Math.min(1, k * 1.3) * Math.PI) * 5); });
    if (OUT === 'cal' && t > TL.digA) { } else c.drawImage(luckG.c, r(50 - luckG.w / 2), r(base - 17 - pop));
    for (var i = 0; i < digitsG.length; i++) {
      var D = digitsG[i], g = D.g, x = D.x, y = base - pop, s0 = TL.digA + (digitsG.length - 1 - i) * 60, u = OUT === 'cal' ? seg(t, s0, s0 + 360) : 0;
      if (u >= 1) continue;
      if (u > 0) { var tl = { d: Math.hypot(x - GX, y - GY), th: Math.atan2(y - GY, x - GX) }, p = spiral(tl, u, true, 2.4); x = p[0]; y = p[1]; }
      else { c.fillStyle = ((frz / 66 | 0) + i) % 3 ? '#b8ff8a' : '#5ce06a'; var fh = 2 + (((frz / 66 | 0) + i * 3) % 4); c.fillRect(r(x - 3), r(y - 7 - fh), 1, fh); c.fillRect(r(x + 2), r(y - 5 - fh), 1, fh - 1); }
      c.drawImage(g.c, r(x - g.w / 2), r(y - g.h / 2));
    }
  }
  /* the MYTHICAL word on the deck under the chest: eaten letter by letter after the counter (CALAMITY eats MYTHICAL's symbol) */
  function mythWord(c, t) {
    for (var i = 0; i < mword.length; i++) { var D = mword[i], g = D.g, x = D.x, y = 146, s0 = TL.wordEatA + i * 55, u = OUT === 'cal' ? seg(t, s0, s0 + 380) : 0;
      if (u >= 1) continue; if (u > 0) { var p = spiral({ d: Math.hypot(x - GX, y - GY), th: Math.atan2(y - GY, x - GX) }, u, true, 2.2); x = p[0]; y = p[1]; }
      c.drawImage(g.c, r(x - g.w / 2), r(y - g.h / 2)); }
  }

  /* ===== the maelstrom (per pixel into MC). z = camera zoom (1 = overhead), spin = angle offset ===== */
  function maelstrom(z, spin) {
    var d = MD.data, lz = Math.log(z), rc = 7, rcl = Math.log(rc), rout = 150, arms = 3 / 6.2832;
    for (var q = 0, n = BW * BH; q < n; q++) {
      var lw = LR[q] - lz, rw = Math.exp(lw), o = q * 4, ci;
      if (lw < rcl) { var dth = clamp01((lw - rcl + 2.6) / 2.6), ut = TH[q] * arms + 1.45 * lw - spin * 1.6, ft = ut - Math.floor(ut), lt = dth * 1.6 + (ft < 0.16 ? 1.1 * dth : 0) + BY[q] * 0.9;
        ci = lt < 0.9 ? 0 : lt < 1.8 ? 1 : lt < 2.5 ? 2 : 3; }
      else if (lw < rcl + 0.05) ci = 6;
      else if (lw < rcl + 0.16) ci = 5;
      else {
        var th = TH[q], u0 = th * arms + 1.45 * lw, u = u0 - spin + 0.09 * Math.sin(th * 5 + lw * 6 - spin * 2.3), f = u - Math.floor(u), I = Math.pow(clamp01((rout - rw) / (rout - rc)), 0.7);
        var fl = u * 9 - Math.floor(u * 9), nz = Math.sin(th * 7 + lw * 9 - spin * 3) * Math.sin(th * 2 - lw * 4 + 1.3);
        var lev = I * 2.7 + (f < 0.06 ? 2.0 : f < 0.2 ? 1.2 : f < 0.34 ? 0.5 : 0) + (fl < 0.12 && nz > 0.15 ? 0.9 * I + 0.3 : 0) + nz * 0.35 + BY[q] * 0.9;
        ci = lev < 0.9 ? 1 : lev < 1.8 ? 2 : lev < 2.6 ? 3 : lev < 3.5 ? 4 : lev < 4.6 ? 5 : 6;
        if (rw > rout && ci < 2 && ((q * 2654435761) >>> 0) % 997 === 0) ci = 4;
      }
      var P = PAL[ci]; d[o] = P[0]; d[o + 1] = P[1]; d[o + 2] = P[2]; d[o + 3] = 255;
    }
    mc.putImageData(MD, 0, 0);
  }
  function fallZoom(t) { var k = seg(t, TL.fall, TL.fallB); return Math.exp(Math.log(27) * (0.35 * k + 0.65 * k * k)); }
  function spinAt(t) { // the maelstrom's turning, integrated so the speed can rise without jumps
    var fk = seg(t, TL.fall, TL.fallB); return t * 0.0012 + fk * fk * 2.5;
  }

  /* ===== the arrival: under the maelstrom, the funnel hangs from above and GIVES the chest down its light ===== */
  function funnel(t, camY) {
    var d = FD.data; d.fill(0); var tipY = 222, spin = t * 0.0016;
    for (var y = 0; y < 240; y++) { var wy = camY + y; if (wy > tipY) break;
      var k = wy / tipY, hw = 3 + 150 * Math.pow(1 - k, 1.5) + (2 + 3 * (1 - k)) * Math.sin(wy * 0.21 - t * 0.008) + Math.sin(wy * 0.9 + t * 0.013); if (hw < 1) continue;
      for (var x = Math.max(0, r(GX - hw)); x < Math.min(BW, r(GX + hw)); x++) {
        var s = (x + 0.5 - GX) / hw, ph = Math.asin(Math.max(-1, Math.min(1, s))), limb = Math.sqrt(1 - s * s);
        var u = ph * 1.3 + wy * 0.045 * (1 + 0.25 * Math.sin(ph * 2 + wy * 0.02)) - spin * 6, f = u - Math.floor(u), bay = ((x & 3) * 4 + (y & 3)) / 16;
        var lev = limb * 2.6 + (f < 0.1 ? 2 : f < 0.3 ? 1 : 0) + (1 - k) * 0.6 + bay * 0.8, ci = lev < 1 ? 2 : lev < 2 ? 3 : lev < 3 ? 4 : lev < 4 ? 5 : 6;
        var P = PAL[ci], o = (y * BW + x) * 4; d[o] = P[0]; d[o + 1] = P[1]; d[o + 2] = P[2]; d[o + 3] = 255; }
    }
    fn.putImageData(FD, 0, 0);
    for (var i = 0; i < 70; i++) { var wy2 = (i * 37) % 214 + 4, sy = wy2 - camY; if (sy < 0 || sy >= 240) continue; var k2 = wy2 / tipY, hw2 = 5 + 152 * Math.pow(1 - k2, 1.5), ph2 = i * 2.4 + t * 0.004 * (1 + k2 * 2), cs = Math.cos(ph2);
      if (Math.sin(ph2) < -0.2) continue; fn.fillStyle = i % 3 ? C.foam : C.teal; fn.fillRect(r(GX + cs * (hw2 + 2)), sy, i % 4 ? 1 : 2, 1); }
  }
  function arrival(c, t, S) {
    var pk = eio(seg(t, TL.arrA, TL.panB)), camY = r(60 + pk * 120), sh = 0;
    c.drawImage(AR, 0, camY, BW, BH, 0, 0, BW, BH);
    // light from the surface: four hard-edged slanted beams, swaying slowly
    for (var bm = 0; bm < 4; bm++) { var bx = [34, 96, 226, 286][bm] + Math.sin(t / 1300 + bm * 1.7) * 6, bw2 = [10, 6, 8, 12][bm]; c.globalAlpha = 0.07; c.fillStyle = '#2a8a92';
      c.beginPath(); c.moveTo(bx, -camY); c.lineTo(bx + bw2, -camY); c.lineTo(bx + bw2 + 60 - bm * 30, 300 - camY); c.lineTo(bx + 60 - bm * 30 - bw2, 300 - camY); c.closePath(); c.fill(); }
    c.globalAlpha = 1;
    funnel(t, camY); c.drawImage(FN, 0, 0, BW, BH, 0, 0, BW, BH);
    // kelp at the edges, swaying in the current the maelstrom pulls
    for (var kp = 0; kp < 5; kp++) { var kx = [14, 26, 290, 302, 276][kp], kh = [70, 48, 64, 82, 40][kp], kb = 304 - camY;
      for (var ky = 0; ky < kh; ky++) { var e2 = ky / kh, sx2 = r(kx + Math.sin(t / 700 + kp * 2 + ky * 0.09) * 4 * e2); c.fillStyle = '#060c1c'; c.fillRect(sx2, kb - ky, 2, 1); c.fillStyle = '#1a4566'; c.fillRect(sx2 + 1, kb - ky, 1, 1); if (ky % 9 === 4) { c.fillStyle = '#060c1c'; c.fillRect(sx2 + (kp % 2 ? 2 : -2), kb - ky, 2, 1); } } }
    // the light shaft from the tip down to the shelf (2 hard alpha steps, never white)
    var tipS = 222 - camY, shA = t < TL.dropA ? 0.5 : (t > TL.land + 900 && ((t - TL.land) / 700 | 0) % 2 ? 1.5 : 1);
    c.globalAlpha = 0.10 * shA; c.fillStyle = C.teal; c.beginPath(); c.moveTo(GX - 3, tipS); c.lineTo(GX + 3, tipS); c.lineTo(GX + 62, 304 - camY); c.lineTo(GX - 62, 304 - camY); c.closePath(); c.fill();
    c.globalAlpha = 0.16 * shA; c.beginPath(); c.moveTo(GX - 1, tipS); c.lineTo(GX + 1, tipS); c.lineTo(GX + 30, 304 - camY); c.lineTo(GX - 30, 304 - camY); c.closePath(); c.fill(); c.globalAlpha = 1;
    // bubbles rise (everything that fell in MYTHICAL now goes UP)
    for (var i = 0; i < bubbles.length; i++) { var b = bubbles[i], y = 360 - ((t * b.sp + b.ph) % 380) - camY, x = b.x + Math.sin(t / 400 + b.w) * 1.5; if (y < -2 || y > BH) continue; c.fillStyle = i % 4 ? '#2a6a78' : C.teal; c.fillRect(r(x), r(y), 1, 1); }
    // the chest: delivered down the shaft, lands with its gem on THE point
    var c7 = S.chest('r2d', 7);
    if (t >= TL.dropA) {
      var dk = seg(t, TL.dropA, TL.land), cy = t < TL.land ? r(-90 + (CHY - 2 + 90) * dk * dk) : CHY - 2;
      if (t >= TL.land && t < TL.land + 66) { c.drawImage(twoToneArr, 0, 0); }
      else {
        var lk = seg(t, TL.land, TL.land + 700);
        if (t >= TL.land && lk < 1) { c.fillStyle = C.foam; for (i = 0; i < 44; i++) { var la = i / 44 * 6.2832; c.fillRect(r(GX + Math.cos(la) * (30 + lk * 120)), r(124 + Math.sin(la) * (3 + lk * 10)), 1, 1); }
          for (i = 0; i < spray.length; i++) { var sp = spray[i], tt = (t - TL.land) / 16.7; var sx = GX + sp.vx * tt, sy = 123 + sp.vy * tt + 0.035 * tt * tt; if (sy > 124) continue; c.fillStyle = sp.big ? C.teal : C.foam; c.fillRect(r(sx), r(sy), 1, 1); } }
        var fl2 = t > TL.land + 700 ? (Math.sin((t - TL.land - 700) / 520) > 0.3 ? -1 : 0) : 0;
        c.drawImage(c7, CHX, cy + fl2);
        if (t > TL.land + 500) for (i = 0; i < 16; i++) { var bt = (t - TL.land + i * 377) % 2600, by = 70 - bt * 0.04 - (i % 3) * 3, bx = CHX + 8 + (i * 29) % 64 + Math.sin(bt / 300 + i) * 1.5; if (by < 4) continue; c.fillStyle = i % 3 ? '#2a8a92' : C.foam; c.fillRect(r(bx), r(by), 1, 1); }
        if (t > TL.land + 600) { var gi = ((t - TL.land) / 90 | 0), gp = [[CHX + 12, CHY + 14], [CHX + 66, CHY + 20], [CHX + 40, CHY + 6], [CHX + 22, CHY + 52], [CHX + 60, CHY + 48]][(gi / 6 | 0) % 5], gk = gi % 6;
          if (gk < 3) { c.fillStyle = C.foam; var ga = gk === 1 ? 2 : 1; c.fillRect(gp[0] - ga, gp[1] + fl2, ga * 2 + 1, 1); c.fillRect(gp[0], gp[1] - ga + fl2, 1, ga * 2 + 1); } }
        if (t > TL.land + 400) { var gl = ((t - TL.land) / 140 | 0) % 12; if (gl < 2) { c.fillStyle = C.foam; c.fillRect(GX, GY - 3 + fl2, 1, 7); c.fillRect(GX - 3, GY + fl2, 7, 1); } }
      }
      if (t >= TL.land && t < TL.land + 360) sh = ((t / 33 | 0) % 2 ? 1 : -1) * r(3 * (1 - seg(t, TL.land, TL.land + 360)));
    }
    // CALAMITY rises out of the deep: every letter pixel is a bubble streaming up from below, left to right
    if (t >= TL.wordA) {
      if (t < TL.wordB) { for (i = 0; i < word.parts.length; i++) { var wp = word.parts[i], wu = seg(t, wp.s, wp.s + 420); if (wu <= 0) continue; var we = eo(wu);
          c.fillStyle = wu >= 1 ? C.teal : C.foam; c.fillRect(r(wp.sx + (wp.tx - wp.sx) * we), r(190 + (wp.ty - 190) * we), 1, 1); } }
      else { var wb = seg(t, TL.wordB, TL.wordB + 240), wl = r((1 - S.ease.back(wb)) * -4);
        if (t < TL.wordB + 60) { c.globalAlpha = 0.6; c.fillStyle = C.navy; c.fillRect(0, 0, BW, BH); c.globalAlpha = 1; }
        c.drawImage(word.c, word.x0, word.y0 + wl); c.drawImage(wordStripes[Math.floor(t / 90) % 8], word.x0, word.y0 + wl); }
    }
    // the counter returns OUT of the gem, transformed (teal), and pops; same real value
    if (t >= TL.cntA) { var base = 21, pop = 0, kk = (t - TL.cntB) / 560; if (kk > 0 && kk < 1) pop = Math.sin(Math.min(1, kk * 1.4) * Math.PI) * 6;
      if (t > TL.cntA + 500) c.drawImage(luckT.c, r(46 - luckT.w / 2), r(base - 19 - pop));
      for (i = 0; i < digitsT.length; i++) { var D = digitsT[i], g = D.g, s1 = TL.cntA + i * 60, v = seg(t, s1, s1 + 380); if (v <= 0) continue;
        var x2 = D.x, y2 = base - pop; if (v < 1) { var e = S.ease.back(v); x2 = GX + (D.x - GX) * e; y2 = GY + (base - GY) * e - Math.sin(v * Math.PI) * 20; }
        c.drawImage(g.c, r(x2 - g.w / 2), r(y2 - g.h / 2)); } }
    return sh;
  }

  window.PIECE = {
    dur: OUT === 'myth' ? 6000 : TL.dur, init: function (S) { (function go() { if (!imgsOK) return setTimeout(go, 20); bake(S); })(); },
    draw: function (ctx, t, S) {
      if (!baked) return;
      var c = S.shot(K), sh = 0;
      c.fillStyle = C.void; c.fillRect(0, 0, BW, BH);
      if (t < TL.gemOff || OUT === 'myth') {
        /* ===== ACT 1: MYTHICAL at its peak, the RESOLVE (freeze), THE PULL, THE SWALLOW ===== */
        var pull = OUT === 'cal' ? seg(t, TL.pullA, TL.pullB) : 0;
        if (t < TL.chestB || OUT === 'myth') {
          drawMyth(t, S); counterGreen(sc, t); mythWord(sc, t);
          if (pull <= 0) c.drawImage(SC, 0, 0);
          else for (var i = 0; i < tiles.length; i++) {
            var tl = tiles[i];
            if (t < tl.s) { var lean = pull * pull * (1.2 + 1.6 * (1 - Math.min(1, tl.d / 180))) * (t > TL.drainA ? 1.5 : 1);
              c.drawImage(SC, tl.x, tl.y, T1, T1, r(tl.x - Math.cos(tl.th) * lean), r(tl.y - Math.sin(tl.th) * lean), T1, T1); continue; }
            var u = (t - tl.s) / tl.dur; if (u >= 1) continue;
            var p = spiral(tl, u, true, 1.9); c.drawImage(SC, tl.x, tl.y, T1, T1, r(p[0] - T1 / 2), r(p[1] - T1 / 2), T1, T1);
          }
          // the moon: the last big piece of the old world, pulled in whole
        }
        var ch = S.chest('r2d', 6);
        var bob = (t < TL.resolve || OUT === 'myth') ? r(Math.sin(t / 380) * 1.5) : 0, jit = (OUT === 'cal' && pull > 0.5 && t < TL.chestA) ? ((t / 33 | 0) % 2 ? 1 : -1) : 0;
        if (t < TL.chestA || OUT === 'myth') {
          var gulp = 0; if (OUT === 'cal') for (var g = 0; g < digitsG.length; g++) { var arr = TL.digA + g * 60 + 360; if (t > arr && t < arr + 40) gulp = 2; }
          if (OUT === 'cal' && t > TL.moonA + 520 && t < TL.moonA + 600) gulp = 3;
          c.drawImage(ch, CHX + jit, CHY + bob + gulp, 80, 68 - gulp);
          if (OUT === 'cal' && t > TL.pullA) { var kr = 1 + r(pull * 3); c.fillStyle = C.red; c.fillRect(GX - kr + jit, GY, kr * 2 + 1, 1); c.fillRect(GX + jit, GY - kr, 1, kr * 2 + 1); c.fillStyle = '#ffe0e8'; c.fillRect(GX + jit, GY, 1, 1); }
        } else if (t < TL.chestB) {
          for (i = 0; i < ctiles.length; i++) { var ct = ctiles[i]; if (t < ct.s) { c.drawImage(ch, ct.x, ct.y, 2, 2, CHX + ct.x, CHY + ct.y, 2, 2); continue; }
            var uu = (t - ct.s) / ct.dur; if (uu >= 1) continue; var pp = spiral(ct, uu, true, 1.9); c.drawImage(ch, ct.x, ct.y, 2, 2, r(pp[0] - 1), r(pp[1] - 1), 2, 2); }
        }
        if (OUT === 'cal' && t >= TL.moonA) { var mu = seg(t, TL.moonA, TL.moonA + 520); if (mu < 1) { var mp = spiral({ d: Math.hypot(MX - GX, MY - GY), th: Math.atan2(MY - GY, MX - GX) }, mu, true, 1.9); moon(c, mp[0], mp[1], 1 - mu * mu); } }
        // the gem: the LAST red light of the old world, dying (3 px, then 1 px, then out)
        if (OUT === 'cal' && t >= TL.chestA - 150) { var gk = seg(t, TL.chestB, TL.gemOff), gs = gk < 0.4 ? 1 : 0; c.fillStyle = C.red; c.fillRect(GX - gs, GY - gs, 1 + gs * 2, 1 + gs * 2); }
        if (OUT === 'myth' && t > TL.resolve) { /* MYTHICAL stays: the pulse continues (the set piece goes on to the open) */ }
      } else if (t < TL.arrA) {
        /* ===== BLACK (<= 1.25 s) with ONE sign of life: a heartbeat (two navy rings, lub-dub) from the point ===== */
        [[TL.lub, 34], [TL.dub, 22]].forEach(function (hb) { var k = seg(t, hb[0], hb[0] + 260); if (k > 0 && k < 1) { c.fillStyle = k < 0.5 ? '#16244a' : C.navy; ring(c, GX, GY, 2 + eo(k) * hb[1]); } });
        /* the FIRST TEAL PIXEL, where the gem died; it beats on the same rhythm */
        if (t >= TL.blackB && t < TL.exA + 200) { var pk = t - TL.blackB, bs = pk < 220 ? 0 : pk < 300 ? 1 : pk < 360 ? 0 : 1;
          c.fillStyle = C.teal; c.fillRect(GX - bs, GY - bs, 1 + bs * 2, 1 + bs * 2); if (bs) { c.fillStyle = C.foam; c.fillRect(GX, GY, 1, 1); } }
        /* THE EXHALE: the maelstrom spirals OUT along the very paths the world went in (time-reversed: last in, first out) */
        if (t >= TL.exA) {
          var z = t >= TL.fall ? fallZoom(t) : 1; maelstrom(z, spinAt(t));
          if (t < TL.exB + 400) { for (i = 0; i < tiles.length; i++) { var xt = tiles[i]; if (t < xt.xs) continue; var v = (t - xt.xs) / xt.xd;
              if (v >= 1) { c.drawImage(MC, xt.x, xt.y, T1, T1, xt.x, xt.y, T1, T1); continue; }
              var q2 = spiral(xt, 1 - v, true, 1.9); c.drawImage(MC, xt.x, xt.y, T1, T1, r(q2[0] - T1 / 2), r(q2[1] - T1 / 2), T1, T1);
              if (v < 0.75 && ((xt.x + xt.y * 3) & 12) === 0) { c.fillStyle = (xt.x + xt.y) % 8 ? C.teal : C.foam; c.fillRect(r(q2[0]), r(q2[1]), 1, 1); } } }
          else c.drawImage(MC, 0, 0);
          /* flecks of foam riding the flow: during the fall they stream outward past the lens (the scale cue) */
          var lz = Math.log(z), fs = t >= TL.fall ? seg(t, TL.fall, TL.fall + 300) : seg(t, TL.exB, TL.exB + 400);
          if (fs > 0) { c.fillStyle = C.foam; for (i = 0; i < flecks.length; i++) { var fl = flecks[i], rw = Math.exp(fl.lr), ang = fl.a + t * 0.0009 * 40 / (rw + 10), rs = rw * z; if (rs < 7.6 * z || rs > 210) continue;
              if (((i + (t / 200 | 0)) % 3) === 0 && t < TL.fall) continue; var fsp = t >= TL.fall ? (0.35 + 1.3 * seg(t, TL.fall, TL.fallB)) : 0, ln = t >= TL.fall ? 1 + r(12 * fsp * (rs / 110)) : fl.len;
              for (var q = 0; q < ln; q++) c.fillRect(r(GX + Math.cos(ang) * (rs + q)), r(GY + Math.sin(ang) * (rs + q) * 1), 1, 1); } }
          /* our ship: a speck on the rim (native 1x, never scaled); the fall carries it outward and off the frame */
          if (t > TL.exB && IM.ship.width) { var sa = 2.5 + (t - TL.exB) * 0.00012, sr = 124 * z, sx = GX + Math.cos(sa) * sr, sy = GY + Math.sin(sa) * sr;
            if (sx > -20 && sx < BW + 20 && sy > -20 && sy < BH + 20) c.drawImage(IM.ship, 5 * 32, 0, 32, 32, r(sx - 16), r(sy - 16), 32, 32); }
        }
      } else {
        sh = arrival(c, t, S);
      }
      ctx.fillStyle = C.void; ctx.fillRect(0, 0, S.W, S.H);
      S.present(ctx, K, sh * K, -(sh >> 1) * K);
    }
  };
})();
