/* f3 COPY of army/b06/piece.js with f3 edits (tools/mkcopies.py lists every one). */
/* b06 THE BREAK v2: SHATTER (army round 2, Opus 5.5). MYTHICAL -> CALAMITY.
   One art canvas 320x180 shown at exactly 4x for the WHOLE film (one pixel size, no zoom steps).
   ONE SCREEN POINT L = (160, 90) art: the MYTHICAL chest's red gem, the crack origin, the gem's last light, the first teal pixel,
   the crack in the black, the burst, the maelstrom's eye, the fall's target and the CALAMITY chest's teal gem.
   ?outcome=stay plays the same strain and then MYTHICAL holds (the honesty twin: identical pixels until the resolve at 2400 ms).
   Credits: a01 (freeze + counter shatter), a02 (glass shatter, cracked black, word from shards), a03 (gem -> pixel link), a07 (the eclipse picture), a10 (the counter). */
(function () {
  'use strict';
  var K = 4, AW = 320, AH = 180, N = AW * AH, LX = 160, LY = 90, TAU = Math.PI * 2;
  var OUT = /outcome=stay/.test(location.search) ? 'stay' : 'cal';
  var T = {
    strain: 1600, resolve: 2400, freeze: 2560, grey1: 2760, grey2: 2840,
    cCr: [2940, 3140, 3340], cShat: 3520,
    crack0: 3700, crackStep: 110, sep: 4250, fall: 4500, gemFall: 5500, gemDie: [6120, 6260, 6360], black0: 6440,
    lamp: 7500, breath: 7800, bcrack: 8100, bcrackStep: 140, throb: 8800, burst: 9100,
    fall0: 9550, fall1: 12550, arrive: 12600, wordFly: 13350, wordLock: 14100, cnt2: 14550, dur: 17600
  };
  var ease = { out: function (k) { return 1 - Math.pow(1 - k, 3); }, back: function (k) { var s = 1.7; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); } };
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function rng(seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; var q = Math.imul(seed ^ (seed >>> 15), 1 | seed); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; }
  function h2(x, y) { var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + 1013904223) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function vn(x, y) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; xf = xf * xf * (3 - 2 * xf); yf = yf * yf * (3 - 2 * yf);
    var a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1); return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf; }
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function u32(hex) { var c = rgb(hex); return ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
  function u32rgb(r, g, b) { return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; }
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* ---------- palettes */
  var RED = { void: '#050208', sky0: '#14030B', sky1: '#22040F', sky2: '#3A0818', sky3: '#5A0F24', mid: '#86203C', rim: '#C03A56', hot: '#FF2E63', pale: '#FF8FA8', bone: '#F2E6D8', ink: '#0A0208', deck: '#0E0309', plank: '#1C0610' };
  var GREY = ['#0C0B12', '#25232D', '#45414F', '#716B7C', '#ABA5B5'];
  var SEA = ['#020308', '#05081A', '#0B1026', '#0F1C3A', '#133052', '#0F5466', '#12857F', '#19B4AA', '#19D3C5', '#8FF5E8', '#E8FFF9'];
  var SEAU = SEA.map(u32), BLACK = u32('#000000');
  var G = { hi: '#E2FFB0', a: '#B4F57A', b: '#72E05E', c: '#3FB24E', d: '#2A8A3C', line: '#0B2414' };

  /* ---------- baked assets */
  var A = {}, IMG = null, U = null, MB = null;
  var F3IMG = new Image(); F3IMG.src = '/fxkit/pages/fight/lab/army/f3/art/myth-b04.png';
  (function hook() { if (!window.PIECEAPI) return setTimeout(hook, 5); var r0 = window.PIECEAPI.ready; window.PIECEAPI.ready = function () { return r0() && !!A.bakeMs; }; })();

  function bakeText(str, px, ramp, outl) {
    var pad = 3 + outl.length, m = mk(Math.ceil(px * str.length * 0.62) + pad * 2 + 8, Math.ceil(px * 1.7) + pad * 2), x = m.getContext('2d');
    x.font = px + "px 'Jersey 25'"; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(str, pad + 4, Math.round(px * 1.15) + pad);
    var W = m.width, H = m.height, d = x.getImageData(0, 0, W, H).data, L = new Uint8Array(W * H), i, k;
    for (i = 0; i < W * H; i++) L[i] = d[i * 4 + 3] >= 120 ? 100 : 0;
    var y0 = H, y1 = -1, x0 = W, x1 = -1;
    for (var y = 0; y < H; y++) for (var xx = 0; xx < W; xx++) if (L[y * W + xx]) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; }
    for (k = 0; k < outl.length; k++) {
      var src = L.slice();
      for (y = 1; y < H - 1; y++) for (xx = 1; xx < W - 1; xx++) { i = y * W + xx; if (src[i]) continue;
        for (var dy = -1; dy <= 1 && !L[i]; dy++) for (var dx = -1; dx <= 1; dx++) { var v = src[i + dy * W + dx]; if (v && (v === 100 || v <= k)) { L[i] = k + 1; break; } } }
    }
    var o = outl.length, cw = x1 - x0 + 1 + o * 2, ch = y1 - y0 + 1 + o * 2, c = mk(cw, ch), cx = c.getContext('2d'), id = cx.createImageData(cw, ch), q = new Uint32Array(id.data.buffer);
    var rampU = ramp.map(u32), outU = outl.map(u32);
    for (y = 0; y < ch; y++) for (xx = 0; xx < cw; xx++) { var sx = xx + x0 - o, sy = y + y0 - o; if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue; var v2 = L[sy * W + sx];
      if (v2 === 100) { var f = (sy - y0) / Math.max(1, (y1 - y0)); q[y * cw + xx] = rampU[Math.min(rampU.length - 1, Math.floor(f * rampU.length))]; }
      else if (v2) q[y * cw + xx] = outU[v2 - 1]; }
    cx.putImageData(id, 0, 0); return { c: c, w: cw, h: ch };
  }
  function getU(c) { var x = c.getContext('2d'); return new Uint32Array(x.getImageData(0, 0, c.width, c.height).data.buffer.slice(0)); }
  function putU(q, w, h) { var c = mk(w, h), x = c.getContext('2d'), id = x.createImageData(w, h); new Uint32Array(id.data.buffer).set(q); x.putImageData(id, 0, 0); return c; }

  /* the sky of the eclipse: 12 frames (the corona's spikes turn one spike-gap per loop) */
  function bakeSky() {
    var fr = [], NS = 18, sky = [RED.sky3, RED.sky2, RED.sky1, RED.sky0].map(u32), bands = [64, 82, 112, 9e9];
    var lenA = [], i; for (i = 0; i < NS; i++) lenA.push(12 + 22 * h2(i, 3));
    for (var f = 0; f < 12; f++) {
      var q = new Uint32Array(N), rot = f * (TAU / NS) / 12;
      for (var y = 0; y < AH; y++) for (var x = 0; x < AW; x++) {
        var dx = x - LX + 0.5, dy = y - LY + 0.5, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx), id = y * AW + x, col = 0;
        if (r < 49) col = u32(RED.void); else if (r < 50) col = u32('#2A0612'); else if (r < 52) col = u32(RED.hot); else if (r < 53) col = u32(RED.pale);
        else {
          var ray = 0;
          for (var j = 0; j < NS; j++) { var ca = j / NS * TAU + rot + (j & 1 ? 0.06 : 0), dd = Math.abs(((a - ca) % TAU + TAU * 1.5) % TAU - Math.PI), Lj = lenA[j] + 5 * h2(j, f >> 2);
            var wv = 0.10 * (1 - (r - 52) / Lj); if (r < 52 + Lj && dd < wv) { ray = (r - 52) < Lj * 0.45 ? 2 : 1; break; } }
          if (ray === 2) col = u32(RED.hot); else if (ray === 1) col = u32(RED.mid);
          else { var bi = 0, dth = (BAYER[(x & 3) + (y & 3) * 4] / 16 - 0.5) * 6; while (r + dth > bands[bi]) bi++; col = sky[bi];
            if (r > 95 && h2(x * 7, y * 13) < 0.004) col = u32(RED.mid); }
        }
        q[id] = col;
      }
      fr.push(putU(q, AW, AH));
    }
    return fr;
  }
  /* our ship in silhouette (foreground): mast, yard, ropes, rail, deck */
  function bakeShip() {
    var c = mk(AW, AH), x = c.getContext('2d'), ink = RED.ink;
    function px(a, b, col) { x.fillStyle = col; x.fillRect(a, b, 1, 1); }
    function line(x0, y0, x1, y1, col) { var dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1, e = dx + dy; for (;;) { px(x0, y0, col); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
    x.fillStyle = ink; x.fillRect(20, 0, 6, 146); x.fillStyle = RED.mid; x.fillRect(26, 0, 1, 146);
    x.fillStyle = ink; x.fillRect(0, 13, 86, 4); x.fillStyle = RED.rim; x.fillRect(0, 13, 86, 1);
    x.fillStyle = ink; x.fillRect(298, 0, 5, 146); x.fillStyle = RED.mid; x.fillRect(297, 0, 1, 146);
    x.fillRect(250, 24, 70, 3);
    line(27, 17, 96, 146, RED.sky3); line(22, 30, 2, 146, RED.sky3); line(297, 27, 236, 146, RED.sky3); line(302, 40, 318, 146, RED.sky3); line(27, 60, 70, 146, RED.sky3);
    x.fillStyle = '#0A0208'; x.fillRect(0, 134, AW, 12);
    for (var gx = 0; gx < AW; gx += 3) { var gl = Math.abs(gx - LX) < 40 && h2(gx, 1) < 0.7; if (gl) { x.fillStyle = h2(gx, 2) < 0.5 ? RED.rim : RED.sky3; x.fillRect(gx, 135 + ((gx * 7) % 9), 2, 1); } }
    x.fillStyle = ink; x.fillRect(0, 146, AW, 8); x.fillStyle = RED.rim; x.fillRect(0, 146, AW, 1);
    for (var p = 6; p < AW; p += 26) { x.fillStyle = ink; x.fillRect(p, 141, 4, 5); x.fillStyle = RED.rim; x.fillRect(p, 141, 4, 1); }
    x.fillStyle = RED.deck; x.fillRect(0, 154, AW, 26);
    for (var py = 158; py < AH; py += 6) { x.fillStyle = RED.plank; x.fillRect(0, py, AW, 1); }
    x.fillStyle = '#2A0612'; for (var yy = 155; yy < AH; yy += 2) { var hw = 30 + (yy - 155); x.fillRect(LX - hw, yy, hw * 2, 1); }
    return c;
  }
  function voronoi(W, H, seeds, jit, ns) {
    var lab = new Int16Array(W * H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var px = x + (vn(x * 0.17 + ns, y * 0.17) - 0.5) * 2 * jit, py = y + (vn(x * 0.17 + ns + 31.7, y * 0.17 + 9.3) - 0.5) * 2 * jit, b = 0, bd = 1e9;
      for (var s = 0; s < seeds.length; s++) { var dx = px - seeds[s][0], dy = py - seeds[s][1], d = dx * dx + dy * dy; if (d < bd) { bd = d; b = s; } }
      lab[y * W + x] = b;
    }
    return lab;
  }
  function isEdge(lab, W, H, i) { var x = i % W, y = (i / W) | 0, l = lab[i]; return (x + 1 < W && lab[i + 1] !== l) || (y + 1 < H && lab[i + W] !== l) || (x > 0 && lab[i - 1] !== l) || (y > 0 && lab[i - W] !== l); }
  /* cut a picture (Uint32 W*H) into cells: each cell its own canvas + a 'thickness' silhouette */
  function cells(lab, W, H, n, src, colorFn, thickCol) {
    var out = [], i, bb = [];
    for (i = 0; i < n; i++) bb.push({ x0: W, y0: H, x1: -1, y1: -1, sx: 0, sy: 0, cnt: 0 });
    for (i = 0; i < W * H; i++) { var b = bb[lab[i]], x = i % W, y = (i / W) | 0; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; b.sx += x; b.sy += y; b.cnt++; }
    for (var s = 0; s < n; s++) {
      var B = bb[s]; if (!B.cnt) { out.push(null); continue; }
      var w = B.x1 - B.x0 + 1, h = B.y1 - B.y0 + 1, q = new Uint32Array(w * h), tq = thickCol ? new Uint32Array(w * h) : null;
      for (var y2 = B.y0; y2 <= B.y1; y2++) for (var x2 = B.x0; x2 <= B.x1; x2++) { var k = y2 * W + x2; if (lab[k] !== s) continue;
        var v = colorFn ? colorFn(k, s, B) : src[k]; q[(y2 - B.y0) * w + x2 - B.x0] = v; if (tq) tq[(y2 - B.y0) * w + x2 - B.x0] = thickCol; }
      out.push({ id: s, x0: B.x0, y0: B.y0, w: w, h: h, cx: B.sx / B.cnt, cy: B.sy / B.cnt, c: putU(q, w, h), t: tq ? putU(tq, w, h) : null });
    }
    return out;
  }
  function drawRot(x, im, cx, cy, ang) { x.save(); x.translate(Math.round(cx), Math.round(cy)); if (ang) x.rotate(ang); x.drawImage(im, -Math.round(im.width / 2), -Math.round(im.height / 2)); x.restore(); }

  /* ---------- the MYTHICAL picture (a07's eclipse, rebuilt at one pixel size): the chest alone in colour inside the black sun */
  function beatPhase(t) { if (t < T.strain) return t / 400; var s = Math.min(t, T.resolve) - T.strain; var ph = T.strain / 400 + s / 400 + (1 / 120 - 1 / 400) * s * s / (2 * 800); if (t > T.resolve) ph += (t - T.resolve) / (OUT === 'stay' ? 650 : 120); return ph; }
  function chestOff(t) {
    if (t < T.strain) return [0, (Math.floor(t / 420) & 1) ? -1 : 0];
    if (t < T.resolve) { var k = Math.floor(t / 50); return [h2(k, 5) < 0.5 ? -1 : 1, h2(k, 9) < 0.5 ? -1 : 0]; }
    if (OUT === 'stay') return [0, t < T.resolve + 300 ? 1 : ((Math.floor(t / 700) & 1) ? 0 : 1)];
    return [0, t < T.resolve + 110 ? -4 : t < T.resolve + 140 ? -2 : 0]; // lands back on L before the freeze: the gem dies on the exact pixel the lamp lights
  }
  function drawMyth(x, t, opt) {
    x.drawImage(F3IMG, 0, 0);
    // rain (dark red, slanted) and embers (rising): they HANG in the freeze
    x.fillStyle = RED.sky3;
    for (var i = 0; i < 70; i++) { var rx = (h2(i, 11) * 360 - t * 0.12) % 360, ry = (h2(i, 12) * 200 + t * 0.34) % 200 - 10; if (rx < 0) rx += 360; rx -= 20;
      x.fillRect(Math.round(rx), Math.round(ry), 1, 1); x.fillRect(Math.round(rx) - 1, Math.round(ry) + 1, 1, 1); x.fillRect(Math.round(rx) - 2, Math.round(ry) + 2, 1, 1); }
    for (i = 0; i < 34; i++) { var ex = h2(i, 21) * AW + Math.round(Math.sin(t * 0.002 + i) * 3), sp = 0.012 + 0.02 * h2(i, 22), ey = AH - ((t * sp + h2(i, 23) * 220) % 220);
      x.fillStyle = h2(i, 24) < 0.4 ? RED.pale : RED.hot; x.fillRect(Math.round(ex), Math.round(ey), 1, 1); }
    var o = chestOff(t), cx = LX - 40 + o[0], cy = LY - 38 + o[1];
    x.drawImage(A.chest6, cx, cy);
    if (!opt.noGemFx) {
      var ph = beatPhase(t), beat = (ph - Math.floor(ph)) < 0.22;
      if (beat && !(OUT === 'stay' && t > T.resolve)) x.drawImage(A.gemHot, cx, cy);
      if (OUT === 'cal' && t >= T.resolve && t < T.resolve + 130) { // the RESOLVE: the seal surges (red + bone cross flare on the gem, never teal)
        var k = 1 - (t - T.resolve) / 130, arm = Math.round(3 + 9 * k);
        x.fillStyle = RED.hot; x.fillRect(LX - arm, LY + o[1] - 1, arm * 2 + 1, 3); x.fillRect(LX - 1, LY + o[1] - arm, 3, arm * 2 + 1);
        x.fillStyle = RED.bone; x.fillRect(LX - arm + 2, LY + o[1], arm * 2 - 3, 1); x.fillRect(LX, LY + o[1] - arm + 2, 1, arm * 2 - 3);
      }
      if (OUT === 'stay' && t >= T.resolve && t < T.resolve + 700) { // the exhale: grey wax breath rises off the gem, the chest sinks 1 px
        var e = (t - T.resolve) / 700; x.fillStyle = e < 0.5 ? '#8C8590' : '#4E4A58';
        for (var p = 0; p < 7; p++) x.fillRect(LX - 6 + p * 2 + Math.round(Math.sin(p + e * 6)), Math.round(LY - 4 - e * 26 - (p % 3) * 2), 1, 1);
      }
    }
  }
  /* the luck counter (a10's language, real number only) */
  var CNT = { x: LX, y: 19 };
  function drawFire(x, t, bx, by, w) {
    var q = Math.floor(t / 70);
    for (var c = 0; c < w; c++) { var hh = Math.round(2 + 8 * vn(c * 0.33, q * 0.9) * (0.6 + 0.4 * Math.sin(c * 0.5 + q)));
      for (var r = 0; r < hh; r++) { var f = r / hh; x.fillStyle = f < 0.25 ? G.hi : f < 0.5 ? G.a : f < 0.8 ? G.b : G.c; x.fillRect(bx + c, by - r, 1, 1); } }
  }
  function drawCounter(x, t, dx, dy, crack) {
    var n = A.num, l = A.luck, bx = CNT.x - (n.w >> 1) + 6 + dx, by = CNT.y - (n.h >> 1) + dy;
    drawFire(x, t, bx + 2, by + 3, n.w - 4);
    x.drawImage(n.c, bx, by); x.drawImage(l.c, bx - l.w - 1, by + n.h - l.h - 1);
    if (crack) x.drawImage(A.cCrack[crack - 1], bx, by);
  }

  /* ---------- the maelstrom from above, computed per pixel: a log-spiral, so the camera can fall CONTINUOUSLY (zoom Z = a shift in log radius) */
  var TH = null, LR = null, WC = Math.log(5);
  function zAt(t) { var p = seg(t, T.fall0, T.fall1); return 3.78 * Math.pow(p, 2.3); }
  function spinAt(t) { return 0.0007 * (t - T.burst) + 1.05 * zAt(t); }
  function mael(t, Z, spin) {
    var qa = Math.floor(t / 60);
    for (var i = 0; i < N; i++) {
      var w = LR[i] - Z, th = TH[i];
      if (w < WC) { U[i] = w < WC - 0.25 ? SEAU[0] : SEAU[1]; continue; }
      if (w < WC + 0.09) { U[i] = h2(Math.floor((th + spin * 1.6) * 9), qa) < 0.5 ? SEAU[10] : SEAU[8]; continue; }
      var phi = th - 1.15 * w - spin, arm = Math.cos(4 * phi), glow = 1.08 - 0.30 * (w - WC);
      var lvl = glow * 0.78 + arm * 0.2 + 0.04;
      var ca = Math.floor((((phi / TAU) * 150) % 150 + 150) % 150), cw = Math.floor(w * 3.2 + h2(ca, 7) * 3), hh = h2(ca, cw);
      if (hh > 0.8) lvl += arm > 0 ? 0.34 : 0.16; else if (hh < 0.12) lvl -= 0.14;
      if (arm > 0.93 && glow > 0.2) lvl += 0.22;
      lvl += (BAYER[(i & 3) + (((i / AW) | 0) & 3) * 4] / 16 - 0.5) * 0.1;
      var idx = Math.floor(lvl * 10.5); U[i] = SEAU[idx < 1 ? 1 : idx > 10 ? 10 : idx];
    }
  }

  /* ---------- the arrival: THE SEA STANDS UP (side view at the bottom of the sea; the chest has landed where the eye was) */
  var FY = 112;
  function wob(y, a, side) { return 2.6 * Math.sin(y * 0.13 + a * 0.007 + side * 2) + 1.4 * Math.sin(y * 0.41 - a * 0.013 + side) + (h2(Math.floor((y + a * 0.06) / 4), side + 3) < 0.25 ? 1 : 0); }
  var WTOP = 7;
  function lean(y) { var k = (FY - y) / FY; return y <= FY ? 22 * k * k * k : -(y - FY) * 0.8; }
  function lip(y, top) { var e = y - top; return e < 10 ? (10 - e) * (10 - e) * 0.16 : 0; }
  function xl(y, a, top) { return 82 + lean(y) + (a == null ? 0 : wob(y, a, 0)) + (top == null ? 0 : lip(y, top)); }
  function xr(y, a, top) { return 238 - lean(y) - (a == null ? 0 : wob(y, a, 1)) - (top == null ? 0 : lip(y, top)); }
  function arrBG(a) {
    var wallTop = 180 - (180 - WTOP) * ease.out(cl(a / 560)), rise = ease.out(cl((a - 60) / 760));
    for (var y = 0; y < AH; y++) {
      var row = y * AW;
      for (var x = 0; x < AW; x++) {
        var i = row + x, v, xc = (x - LX) / 160, farTop = FY - rise * (78 - 26 * xc * xc) + Math.round(1.5 * Math.sin(x * 0.09 - a * 0.004));
        if (y >= FY) { v = A.floorU[i]; if (y <= FY + 1 && h2(Math.floor((x + a * 0.05) / 3), y) < 0.55) v = SEAU[y === FY ? 10 : 8]; }
        else if (y >= farTop) {
          var fy = y - farTop, depth = (y - farTop) / Math.max(1, FY - farTop);
          if (fy < 1) v = h2(Math.floor((x - a * 0.04) / 2), 77) < 0.6 ? SEAU[10] : SEAU[9];
          else if (fy < 2) v = SEAU[8]; else if (fy < 4) v = SEAU[6];
          else { // the far side of the funnel: water racing sideways and climbing, lit from below by the chest
            var u = x - y * 0.9 + a * (0.03 + 0.03 * (1 - depth)), hh = h2(Math.floor(u / 9), Math.floor(y / 2) + 999), base = depth > 0.75 ? 4 : depth > 0.4 ? 3 : 2;
            v = SEAU[hh > 0.9 ? base + 3 : hh > 0.72 ? base + 1 : base]; }
        } else v = A.skyU[i];
        var wt = wallTop + 2.5 * Math.sin(x * 0.21 + a * 0.012) + 1.5 * Math.sin(x * 0.53 - a * 0.02);
        if (y >= wt) {
          var L0 = xl(y, a, wt), R0 = xr(y, a, wt), dL = L0 - x, dR = x - R0, d = dL >= 0 ? dL : dR >= 0 ? dR : -1;
          if (d >= 0) { // the standing sea: climbing current, a lit inner face, a torn foam lip
            var s2 = ((y + d * 0.7 + a * 0.06) / 13 + h2(Math.floor(d / 6), dL >= 0 ? 5 : 6) * 0.5) % 1, lit = y > 40 && y < 130 ? 1 : 0;
            v = d < 1 ? (h2(Math.floor((y + a * 0.09) / 3), dL >= 0 ? 1 : 2) < 0.62 ? SEAU[10] : SEAU[9]) : d < 2.5 ? SEAU[8] : d < 5 ? SEAU[6 + lit] : d < 9 ? SEAU[5] : d < 16 ? (s2 < 0.25 ? SEAU[6] : SEAU[4]) : s2 < 0.08 ? SEAU[5] : s2 < 0.3 ? SEAU[3] : SEAU[2];
            if (y - wt < 2 || (y - wt < 10 && d < 3)) v = h2(x >> 1, Math.floor(a / 90)) < 0.7 ? SEAU[10] : SEAU[9];
          }
        }
        U[i] = v;
      }
    }
    return { wallTop: wallTop, farTop: FY - rise * 78 };
  }

  window.PIECE = {
    dur: T.dur,
    init: function (S) { var self = this; if (!F3IMG.complete || !F3IMG.width) { setTimeout(function () { self.init(S); }, 30); return; }
      var t0 = performance.now();
      A.chest6 = S.chest('r2d', 6); A.chest7 = S.chest('r2d', 7);
      // gem masks from the real sprite
      var c6 = mk(80, 68); c6.getContext('2d').drawImage(A.chest6, 0, 0); var q6 = getU(c6), gq = new Uint32Array(80 * 68), i;
      for (i = 0; i < 80 * 68; i++) { var x = i % 80, y = (i / 80) | 0, p = q6[i], r = p & 255, g = (p >> 8) & 255; if (x >= 34 && x <= 46 && y >= 33 && y <= 42 && r > 150 && g < 110) gq[i] = u32(y < 37 ? '#FFC8D4' : RED.pale); }
      A.gemHot = putU(gq, 80, 68);
      var gq2 = new Uint32Array(80 * 68); for (i = 0; i < 80 * 68; i++) { x = i % 80; y = (i / 80) | 0; p = q6[i]; r = p & 255; g = (p >> 8) & 255; if (x >= 34 && x <= 46 && y >= 33 && y <= 42 && r > 150 && g < 110) gq2[i] = p; }
      A.gemCol = putU(gq2, 80, 68);
      // CALAMITY chest two-tone (dark parts -> navy, light -> teal) for the landing impact
      var c7 = mk(80, 71); c7.getContext('2d').drawImage(A.chest7, 0, 0); var q7 = getU(c7), tq = new Uint32Array(80 * 71);
      for (i = 0; i < q7.length; i++) { p = q7[i]; if ((p >>> 24) < 128) continue; var lum = (p & 255) * 0.3 + ((p >> 8) & 255) * 0.55 + ((p >> 16) & 255) * 0.15; tq[i] = lum < 90 ? u32('#0B1026') : u32('#19D3C5'); }
      A.chest7tt = putU(tq, 80, 71);
      // text
      A.wordM = bakeText('MYTHICAL', 28, ['#FFC8D4', RED.hot, RED.hot, '#C01A48'], ['#12020A', '#5A0F24']);
      A.num = bakeText('x2,000', 30, [G.hi, G.a, G.b, G.c], [G.line]);
      A.luck = bakeText('LUCK', 14, [G.a, G.b], [G.line]); CNT.x = A.luck.w + 5 + (A.num.w >> 1) - 6 + 2; CNT.y = 8 + (A.num.h >> 1);
      A.numC = bakeText('x20,000', 20, ['#E8FFF9', '#8FF5E8', '#19D3C5', '#12857F'], ['#0B1026', '#19B4AA']);
      A.luckC = bakeText('LUCK', 11, ['#8FF5E8', '#19D3C5'], ['#0B1026']);
      A.wordC = bakeText('CALAMITY', 34, ['#E8FFF9', '#8FF5E8', '#19D3C5', '#19D3C5', '#12857F'], ['#0B1026', '#E8FFF9']);
      A.wordCinv = bakeText('CALAMITY', 34, ['#0B1026'], ['#E8FFF9', '#19D3C5']);
      // counter cracks (3 stages, jagged, dark core + glint)
      A.cCrack = [];
      var nw = A.num.w, nh = A.num.h, rr = rng(77), pts = [];
      var paths = [[[nw * 0.45, 0], [nw * 0.5, nh * 0.45], [nw * 0.42, nh]], [[nw * 0.5, nh * 0.45], [nw * 0.75, nh * 0.3], [nw, nh * 0.5]], [[nw * 0.46, nh * 0.6], [nw * 0.2, nh * 0.7], [0, nh * 0.4]]];
      var cc = mk(nw, nh), ccx = cc.getContext('2d');
      for (var st = 0; st < 3; st++) {
        var P = paths[st];
        for (var sgi = 0; sgi < P.length - 1; sgi++) { var a0 = P[sgi], a1 = P[sgi + 1], steps = Math.ceil(Math.hypot(a1[0] - a0[0], a1[1] - a0[1]));
          for (var s2 = 0; s2 <= steps; s2++) { var u = s2 / steps, px2 = Math.round(a0[0] + (a1[0] - a0[0]) * u + (rr() - 0.5) * 2), py2 = Math.round(a0[1] + (a1[1] - a0[1]) * u);
            ccx.fillStyle = '#0B2414'; ccx.fillRect(px2, py2, 1, 1); ccx.fillStyle = '#F2FFE0'; ccx.fillRect(px2 + 1, py2 - 1, 1, 1); } }
        var snap = mk(nw, nh); snap.getContext('2d').drawImage(cc, 0, 0); A.cCrack.push(snap);
      }
      // counter shards (the number + its fire do not survive)
      var cw = nw + A.luck.w + 1, chh = nh, cbox = mk(cw, chh), cbx = cbox.getContext('2d');
      cbx.drawImage(A.luck.c, 0, nh - A.luck.h - 1); cbx.drawImage(A.num.c, A.luck.w + 1, 0); cbx.drawImage(A.cCrack[2], A.luck.w + 1, 0);
      var cq = getU(cbox), cseeds = [], cr = rng(5); for (i = 0; i < 13; i++) cseeds.push([cr() * cw, cr() * chh]);
      var clab = voronoi(cw, chh, cseeds, 1.5, 4.2);
      A.cShards = cells(clab, cw, chh, cseeds.length, cq, function (k) { return (cq[k] >>> 24) > 0 ? cq[k] : 0; }, null).filter(function (s) { return s; });
      A.cBox = { x: CNT.x - (nw >> 1) + 6 - A.luck.w - 1, y: CNT.y - (nh >> 1) };
      // sky + ship
      A.sky = bakeSky(); A.ship = bakeShip();
      // the FROZEN frame: the real MYTHICAL picture at the freeze moment, without the counter (it keeps its colour and its life)
      var fz = mk(AW, AH), fx = fz.getContext('2d'); fx.imageSmoothingEnabled = false; drawMyth(fx, T.freeze, { noGemFx: true }); A.frozen = fz;
      var fq = getU(fz), lumA = new Float32Array(N), hist = [];
      for (i = 0; i < N; i++) { p = fq[i]; var R = p & 255, Gg = (p >> 8) & 255, B = (p >> 16) & 255, mx = Math.max(R, Gg, B); lumA[i] = 0.7 * mx + 0.3 * (R + Gg + B) / 3; hist.push(lumA[i]); }
      hist.sort(function (a, b) { return a - b; }); var lo = hist[Math.floor(N * 0.02)], hi = hist[Math.floor(N * 0.97)];
      var gU = GREY.map(u32), gR = GREY.map(rgb), grey = new Uint32Array(N), grey1 = new Uint32Array(N);
      for (i = 0; i < N; i++) { var v = cl((lumA[i] - lo) / Math.max(1, hi - lo)), gi = Math.min(4, Math.floor(v * 5)); grey[i] = gU[gi];
        p = fq[i]; var o = gR[gi]; grey1[i] = u32rgb(Math.round(((p & 255) + 2 * o[0]) / 3), Math.round((((p >> 8) & 255) + 2 * o[1]) / 3), Math.round((((p >> 16) & 255) + 2 * o[2]) / 3)); }
      A.grey = putU(grey, AW, AH); A.grey1 = putU(grey1, AW, AH);
      // the glass: cells denser near the gem; one seed sits ON the gem (the last piece)
      var wr = rng(1234), seeds = [[LX, LY]];
      while (seeds.length < 50) { var rad = 7 + 205 * Math.pow(wr(), 1.5), an = wr() * TAU, sx = LX + Math.cos(an) * rad * 1.15, sy = LY + Math.sin(an) * rad; if (sx > -8 && sx < AW + 8 && sy > -8 && sy < AH + 8) seeds.push([sx, sy]); }
      var lab = voronoi(AW, AH, seeds, 2.6, 0); A.lab = lab;
      var R5 = [16, 42, 80, 130, 999], stg = new Uint8Array(N).fill(255);
      for (i = 0; i < N; i++) if (isEdge(lab, AW, AH, i)) { var d = Math.hypot(i % AW - LX, ((i / AW) | 0) - LY); for (var sI = 0; sI < 5; sI++) if (d < R5[sI]) { stg[i] = sI; break; } }
      A.crk = [];
      for (sI = 0; sI < 5; sI++) { var cq2 = new Uint32Array(N); for (i = 0; i < N; i++) if (stg[i] <= sI) { cq2[i] = u32('#08070C'); var up = i - AW; if (up >= 0 && stg[up] > sI && (i % 3) !== 0) cq2[up] = u32('#9C96A8'); } A.crk.push(putU(cq2, AW, AH)); }
      var gc = mk(AW, AH), gcx = gc.getContext('2d'); gcx.drawImage(A.grey, 0, 0); gcx.drawImage(A.crk[4], 0, 0); var gcu = getU(gc);
      A.wcells = cells(lab, AW, AH, seeds.length, gcu, null, u32('#1A1920')).filter(function (s) { return s; });
      var dmax = 0; A.wcells.forEach(function (c) { c.d = Math.hypot(c.cx - LX, c.cy - LY); if (c.d > dmax) dmax = c.d; });
      var fr = rng(99); A.wcells.forEach(function (c) { c.rel = c.id === 0 ? T.gemFall : T.fall + (1 - c.d / dmax) * 640 + fr() * 180; c.g = 0.00085 * (0.8 + 0.5 * fr()); c.vx = (c.cx - LX) / Math.max(1, c.d) * (0.01 + 0.03 * fr()); c.sp = (fr() < 0.5 ? -1 : 1) * (0.05 + 0.09 * fr()) * Math.PI / 180; c.sx = Math.round((c.cx - LX) / Math.max(1, c.d)); c.sy = Math.round((c.cy - LY) / Math.max(1, c.d)); });
      // the BLACK is glass too: radial-wedge cells around L
      var br = rng(4321), bseeds = [], ring = [], rings = [[9, 5], [30, 8], [70, 12], [130, 16], [210, 20]];
      rings.forEach(function (rg, ri) { for (var j = 0; j < rg[1]; j++) { var an2 = (j + br() * 0.6) / rg[1] * TAU + ri * 0.4, rr2 = rg[0] * (0.85 + br() * 0.3); bseeds.push([LX + Math.cos(an2) * rr2 * 1.2, LY + Math.sin(an2) * rr2]); ring.push(ri); } });
      var blab = voronoi(AW, AH, bseeds, 2.2, 50);
      var BR = [10, 26, 55, 100, 999]; A.bstg = new Uint8Array(N).fill(255); A.bnb = new Uint8Array(N).fill(255);
      for (i = 0; i < N; i++) { var xx = i % AW, yy = (i / AW) | 0, l = blab[i], edgeSame = false, edgeRing = false;
        [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (o2) { var nx = xx + o2[0], ny = yy + o2[1]; if (nx < 0 || ny < 0 || nx >= AW || ny >= AH) return; var l2 = blab[ny * AW + nx]; if (l2 !== l) { if (ring[l2] === ring[l]) edgeSame = true; else if (Math.max(ring[l2], ring[l]) <= 1) edgeRing = true; } });
        if (edgeSame || edgeRing) { var d2 = Math.hypot(xx - LX, yy - LY); for (sI = 0; sI < 5; sI++) if (d2 < BR[sI]) { A.bstg[i] = sI; break; } } }
      for (i = 0; i < N; i++) if (A.bstg[i] < 255) { xx = i % AW; yy = (i / AW) | 0; for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) { var nx2 = xx + ox, ny2 = yy + oy; if (nx2 < 0 || ny2 < 0 || nx2 >= AW || ny2 >= AH) continue; var j2 = ny2 * AW + nx2; if (A.bstg[j2] === 255) A.bnb[j2] = Math.min(A.bnb[j2], A.bstg[i]); } }
      A.bcells = cells(blab, AW, AH, bseeds.length, null, function (k, s, B) { var xk = k % AW, yk = (k / AW) | 0;
        if (isEdge(blab, AW, AH, k)) { var dk = Math.hypot(xk - LX, yk - LY), dc = Math.hypot(B.sx / B.cnt - LX, B.sy / B.cnt - LY); return dk < dc ? u32('#E8FFF9') : u32('#0F5466'); } return u32('#020308'); }, null).filter(function (s) { return s; });
      A.bcells.forEach(function (c) { var bq = new Uint32Array(c.w * c.h), cq3 = getU(c.c); for (var z = 0; z < bq.length; z++) if (cq3[z] >>> 24) { var gi2 = (c.y0 + ((z / c.w) | 0)) * AW + c.x0 + (z % c.w); bq[z] = A.bstg[gi2] < 255 ? (Math.abs(gi2 % AW - LX) + Math.abs(((gi2 / AW) | 0) - LY) < 30 ? u32('#E8FFF9') : u32('#19D3C5')) : u32('#000000'); } c.plain = putU(bq, c.w, c.h); c.ring = ring[c.id]; var d3 = Math.hypot(c.cx - LX, c.cy - LY) || 1; c.dx = (c.cx - LX) / d3; c.dy = (c.cy - LY) / d3; c.v = 0.22 + 0.14 * h2(c.id, 3); c.sp = (h2(c.id, 4) < 0.5 ? -1 : 1) * (0.1 + 0.15 * h2(c.id, 5)) * Math.PI / 180; });
      // word shards: the black glass comes back as the letters (a02's idea)
      var wc = A.wordC, wq = getU(wc.c), wseeds = [], wr2 = rng(8); for (i = 0; i < 16; i++) wseeds.push([(i + 0.5) / 16 * wc.w + (wr2() - 0.5) * 6, wr2() * wc.h]);
      var wlab = voronoi(wc.w, wc.h, wseeds, 1.2, 9);
      A.wsh = cells(wlab, wc.w, wc.h, wseeds.length, wq, function (k) { return (wq[k] >>> 24) > 0 ? wq[k] : 0; }, null).filter(function (s) { return s; });
      A.wshB = cells(wlab, wc.w, wc.h, wseeds.length, wq, function (k) { if ((wq[k] >>> 24) === 0) return 0; var xk = k % wc.w, yk = (k / wc.w) | 0, e = false;
        [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(function (o3) { var nx = xk + o3[0], ny = yk + o3[1]; if (nx < 0 || ny < 0 || nx >= wc.w || ny >= wc.h || (wq[ny * wc.w + nx] >>> 24) === 0 || wlab[ny * wc.w + nx] !== wlab[k]) e = true; }); return e ? u32('#19D3C5') : u32('#020308'); }, null).filter(function (s) { return s; });
      A.wsh.forEach(function (c, k) { var an3 = Math.atan2(c.cy + 20 - wc.h / 2, c.cx - wc.w / 2) + (h2(k, 6) - 0.5) * 0.8; c.fx = Math.cos(an3) * 230; c.fy = Math.sin(an3) * 160 - 40; c.lag = h2(k, 7) * 70; c.sp = (h2(k, 8) - 0.5) * 6; });
      // the maelstrom LUT and the arrival's static layers
      TH = new Float32Array(N); LR = new Float32Array(N);
      for (i = 0; i < N; i++) { var dx = (i % AW) - LX + 0.5, dy = ((i / AW) | 0) - LY + 0.5; TH[i] = Math.atan2(dy, dx); LR[i] = Math.log(Math.sqrt(dx * dx + dy * dy) + 0.6); }
      A.skyU = new Uint32Array(N); A.floorU = new Uint32Array(N);
      for (i = 0; i < N; i++) { xx = i % AW; yy = (i / AW) | 0; var hs = h2(xx * 3, yy * 5);
        A.skyU[i] = hs < 0.003 ? SEAU[9] : hs < 0.012 ? SEAU[5] : yy < 30 ? SEAU[1] : SEAU[2];
        var rock = vn(xx * 0.09, yy * 0.22) > 0.62, dd = Math.abs(xx - LX) / 70 + (yy - FY) / 50;
        A.floorU[i] = rock ? SEAU[0] : (hs < 0.03 ? SEAU[5] : (dd < 0.75 && ((xx + yy) & 1) === 0 ? SEAU[3] : SEAU[1])); }
      IMG = new ImageData(AW, AH); U = new Uint32Array(IMG.data.buffer);
      A.bakeMs = Math.round(performance.now() - t0);
      console.log('b06 bake ms', A.bakeMs);
    },
    draw: function (ctx, t, S) {
      var x = S.shot(K), sh = [0, 0], i;
      if (!A.ship) return;
      x.fillStyle = '#000'; x.fillRect(0, 0, AW, AH);
      if (OUT === 'stay' || t < T.freeze) { drawMyth(x, t, {}); drawCounter(x, t, 0, 0, 0); }
      else if (t < T.fall) {
        // FREEZE (full colour, dead still) -> drain (two hard steps) -> only the gem and the counter keep colour
        if (t < T.grey1) x.drawImage(A.frozen, 0, 0); else if (t < T.grey2) x.drawImage(A.grey1, 0, 0); else x.drawImage(A.grey, 0, 0);
        var o = chestOff(T.freeze), gx = LX - 40 + o[0], gy = LY - 38 + o[1];
        if (t >= T.grey2) x.drawImage(A.gemCol, gx, gy);
        if (t >= T.crack0) { var s = Math.min(4, Math.floor((t - T.crack0) / T.crackStep));
          if (t < T.sep) x.drawImage(A.crk[s], 0, 0);
          else { // held cracked: the pieces sit 1 px apart and tremble
            x.fillStyle = '#000'; x.fillRect(0, 0, AW, AH); var tr = (Math.floor(t / 33) & 1);
            A.wcells.forEach(function (c) { x.drawImage(c.c, c.x0 + c.sx + (c.id % 3 === 0 ? tr : 0), c.y0 + c.sy); });
            x.drawImage(A.gemCol, gx, gy); }
          if (t < T.crack0 + 70) { x.fillStyle = RED.bone; x.fillRect(LX - 5, LY - 3 + 0, 11, 1); x.fillRect(LX, LY - 8, 1, 11); } }
        // the counter: the only living thing; shakes with the REAL number, cracks, shatters
        if (t < T.cShat) { var cr = t >= T.cCr[2] ? 3 : t >= T.cCr[1] ? 2 : t >= T.cCr[0] ? 1 : 0, amp = t < T.grey2 ? 0 : cr + 1, q = Math.floor(t / 40);
          drawCounter(x, t, Math.round((h2(q, 1) - 0.5) * 2 * amp), Math.round((h2(q, 2) - 0.5) * 2 * amp * 0.6), cr); }
        else { var e = t - T.cShat;
          if (e < 60) { x.fillStyle = G.hi; for (i = 0; i < 24; i++) { var an = i / 24 * TAU, rr = 6 + e * 0.3; x.fillRect(Math.round(CNT.x + Math.cos(an) * rr * 2), Math.round(CNT.y + Math.sin(an) * rr), 1, 1); } }
          A.cShards.forEach(function (c, k) { var dx = c.cx - 50, dy = c.cy - 10, vx = dx * 0.0035 + (h2(k, 1) - 0.5) * 0.08, vy = -0.09 - 0.06 * h2(k, 2) + dy * 0.002;
            var px = A.cBox.x + c.cx + vx * e, py = A.cBox.y + c.cy + vy * e + 0.00042 * e * e; if (py < AH + 20) drawRot(x, c.c, px, py, Math.round((h2(k, 3) - 0.5) * 0.012 * e / 0.26) * 0.26); });
          for (i = 0; i < 30; i++) { var vx2 = (h2(i, 31) - 0.5) * 0.25, vy2 = -0.05 - h2(i, 32) * 0.15, px2 = CNT.x + vx2 * e, py2 = CNT.y + vy2 * e + 0.0004 * e * e; if (e < 900) { x.fillStyle = h2(i, 33) < 0.5 ? G.hi : G.b; x.fillRect(Math.round(px2), Math.round(py2), 1, 1); } } }
      }
      else if (t < T.black0) {
        // THE FALL of the old world: outer pieces first, the gem's piece last; the gem's red light stays at L and dies there
        var falling = [];
        A.wcells.forEach(function (c) { var tau = t - c.rel;
          if (tau < 0) { x.drawImage(c.t, c.x0 + c.sx + 1, c.y0 + c.sy + 1); x.drawImage(c.c, c.x0 + c.sx, c.y0 + c.sy); return; }
          falling.push([c, tau]); });
        falling.forEach(function (f) { var c = f[0], tau = f[1], dy = tau < 90 ? 1 : 1 + 0.5 * c.g * (tau - 90) * (tau - 90), dx = tau < 90 ? 0 : c.vx * (tau - 90);
          var ang = Math.round(Math.max(-2.1, Math.min(2.1, c.sp * Math.max(0, tau - 90))) / (Math.PI / 12)) * (Math.PI / 12);
          var px = c.x0 + c.w / 2 + c.sx + dx, py = c.y0 + c.h / 2 + c.sy + dy; if (py - c.h > AH + 4) return;
          drawRot(x, c.t, px + 1, py + 2, ang); drawRot(x, c.c, px, py, ang); });
        var gy2 = LY + chestOff(T.freeze)[1];
        if (t < T.gemFall) { var o2 = chestOff(T.freeze); x.drawImage(A.gemCol, LX - 40 + o2[0], LY - 38 + o2[1]); }
        else if (t < T.gemDie[0]) { x.fillStyle = RED.sky3; x.fillRect(LX - 3, gy2 - 1, 7, 3); x.fillRect(LX - 1, gy2 - 3, 3, 7); x.fillStyle = RED.hot; x.fillRect(LX - 2, gy2, 5, 1); x.fillRect(LX, gy2 - 2, 1, 5); x.fillRect(LX - 1, gy2 - 1, 3, 3); x.fillStyle = '#FFC8D4'; x.fillRect(LX, gy2, 1, 1); }
        else if (t < T.gemDie[1]) { x.fillStyle = RED.hot; x.fillRect(LX - 1, gy2, 3, 1); x.fillRect(LX, gy2 - 1, 1, 3); }
        else if (t < T.gemDie[2]) { x.fillStyle = RED.rim; x.fillRect(LX, gy2, 1, 1); }
        else { x.fillStyle = RED.sky3; x.fillRect(LX, gy2, 1, 1); }
      }
      else if (t < T.lamp) { /* BLACK: nothing at all */ }
      else if (t < T.burst) {
        // the quiet lamp: ONE teal pixel exactly where the gem's light died; it breathes; it CRACKS the black; light leaks through the cracks
        var lt = t - T.lamp;
        if (t >= T.bcrack) { mael(t, 0, spinAt(t)); var st = Math.min(4, Math.floor((t - T.bcrack) / T.bcrackStep)), throb = t >= T.throb, wide = throb && (Math.floor((t - T.throb) / 66) & 1) === 0;
          var tealU = SEAU[8], foamU = SEAU[10];
          for (i = 0; i < N; i++) { var bs = A.bstg[i];
            if (bs <= st) { var dd = Math.abs(i % AW - LX) + Math.abs(((i / AW) | 0) - LY); U[i] = dd < 30 ? foamU : (dd < 90 || throb) ? tealU : SEAU[6]; }
            else if (throb && A.bnb[i] <= st && (wide || A.bnb[i] <= 1)) { var cu = U[i], ci = SEAU.indexOf(cu); U[i] = SEAU[Math.min(10, Math.max(5, ci + 3))]; }
            else U[i] = BLACK; }
          x.putImageData(IMG, 0, 0);
        }
        x.fillStyle = '#19D3C5';
        if (lt < 300 || t >= T.bcrack) { x.fillRect(LX, LY, 1, 1); if (t < T.bcrack) { x.fillStyle = '#0B5E66'; x.fillRect(LX - 1, LY, 1, 1); x.fillRect(LX + 1, LY, 1, 1); x.fillRect(LX, LY - 1, 1, 1); x.fillRect(LX, LY + 1, 1, 1); } }
        else { var b = Math.floor((lt - 300) / 75) % 4; x.fillRect(LX, LY, 1, 1);
          if (b === 1 || b === 3) { var arm = b === 3 ? 3 : 1; x.fillRect(LX - arm, LY, arm * 2 + 1, 1); x.fillRect(LX, LY - arm, 1, arm * 2 + 1); x.fillStyle = '#E8FFF9'; x.fillRect(LX, LY, 1, 1); } }
      }
      else if (t < T.arrive) {
        // the maelstrom from above, then ONE continuous fall into its eye (no cuts, no zoom steps: the field is recomputed at every depth)
        var Z = zAt(t), spin = spinAt(t); mael(t, Z, spin); x.putImageData(IMG, 0, 0);
        var be = t - T.burst;
        // the ship: a speck on the current, carried outward and gone as we fall
        var ws = Math.log(96) + Z, rs = Math.exp(ws), ths = -2.4 + spin * 0.55 + be * 0.0003;
        if (rs < 260) { var sx = LX + Math.cos(ths) * rs * 1.0, sy = LY + Math.sin(ths) * rs; x.fillStyle = '#03050D'; x.fillRect(Math.round(sx) - 2, Math.round(sy) - 1, 4, 2); x.fillStyle = '#E8FFF9'; x.fillRect(Math.round(sx - Math.cos(ths + 1.4) * 3), Math.round(sy - Math.sin(ths + 1.4) * 3), 1, 1); x.fillStyle = '#8FF5E8'; x.fillRect(Math.round(sx - Math.cos(ths + 1.4) * 5), Math.round(sy - Math.sin(ths + 1.4) * 5), 1, 1); }
        // spray passing the lens while we fall
        var fp = seg(t, T.fall0, T.fall1);
        if (fp > 0) for (i = 0; i < 40; i++) { if (h2(i, 40) > fp * 1.4) continue; var per = 700 - 380 * fp, u = (((t + h2(i, 41) * 4000) % per) / per), an2 = h2(i, 42) * TAU + spin * 0.3, rr2 = Math.exp(Math.log(6) + u * 3.6);
          var len = 1 + Math.round(u * u * 7), ca = Math.cos(an2), sa = Math.sin(an2); x.fillStyle = u > 0.6 ? '#E8FFF9' : '#8FF5E8';
          for (var l2 = 0; l2 < len; l2++) x.fillRect(Math.round(LX + ca * (rr2 + l2)), Math.round(LY + sa * (rr2 + l2)), 1, 1); }
        // the black glass bursts outward, pushed by the light
        if (be < 700) {
          if (be < 300) { var kick = Math.round(4 * (1 - be / 300)); sh = [h2(Math.floor(be / 33), 1) < 0.5 ? -kick : kick, h2(Math.floor(be / 33), 2) < 0.5 ? -kick : kick]; }
          A.bcells.forEach(function (c) { var tau = be - c.ring * 35; if (tau < 0) { x.drawImage(c.plain, c.x0, c.y0); return; } var dist = c.v * tau + 0.0012 * tau * tau;
            var ang = Math.round(c.sp * tau / (Math.PI / 12)) * (Math.PI / 12); var px = c.x0 + c.w / 2 + c.dx * dist, py = c.y0 + c.h / 2 + c.dy * dist; if (Math.abs(px - LX) > 200 + c.w || Math.abs(py - LY) > 140 + c.h) return; drawRot(x, c.c, px, py, ang); });
        }
        // the chest's light at the bottom of the eye (it is the same point)
        if (fp > 0.9) { var g = seg(fp, 0.9, 1); x.fillStyle = '#19D3C5'; x.fillRect(LX, LY, 1, 1); if (g > 0.45) { var am = g > 0.8 ? 4 : 2; x.fillRect(LX - am, LY, am * 2 + 1, 1); x.fillRect(LX, LY - am, 1, am * 2 + 1); x.fillStyle = '#E8FFF9'; x.fillRect(LX, LY, 1, 1); } }
      }
      else {
        // THE ARRIVAL: the chest has landed on the bared sea floor and THE SEA STANDS UP around it
        var a = t - T.arrive;
        if (a < 60) { // two-tone impact (inverted: the dark becomes teal)
          x.fillStyle = '#19D3C5'; x.fillRect(0, 0, AW, AH); x.fillStyle = '#0B1026'; x.fillRect(0, FY + 9, AW, AH - FY - 9); x.drawImage(A.chest7tt, LX - 40, LY - 40);
        } else {
          var lay = arrBG(a); x.putImageData(IMG, 0, 0);
          // our ship, carried up on the crest of the far wall (scale)
          if (lay.farTop < FY - 20) { var shx = 212 + Math.round(Math.sin(a * 0.002) * 2), xc2 = (shx - LX) / 160, shy = Math.round(FY - (FY - lay.farTop) * (1 - 26 * xc2 * xc2 / 78)) - 1;
            x.fillStyle = '#020308'; x.fillRect(shx - 8, shy - 3, 17, 3); x.fillRect(shx - 6, shy, 13, 1); x.fillRect(shx - 9, shy - 5, 3, 2); x.fillRect(shx + 7, shy - 5, 3, 2); x.fillRect(shx - 1, shy - 17, 1, 14); x.fillRect(shx + 4, shy - 13, 1, 10);
            x.fillStyle = '#8FF5E8'; x.fillRect(shx - 6, shy - 16, 5, 7); x.fillRect(shx, shy - 15, 4, 6); x.fillRect(shx + 5, shy - 12, 3, 5); x.fillStyle = '#19B4AA'; x.fillRect(shx - 6, shy - 10, 5, 1); x.fillRect(shx, shy - 10, 4, 1); x.fillRect(shx + 5, shy - 8, 3, 1);
            x.fillStyle = '#E8FFF9'; x.fillRect(shx - 10, shy, 3, 1); x.fillRect(shx + 9, shy, 3, 1); }
          // foam ring thrown across the floor by the landing
          if (a < 760) { var fr2 = ease.out(cl(a / 700)), rx = 12 + 170 * fr2, ry = 2 + 14 * fr2; x.fillStyle = a < 300 ? '#E8FFF9' : a < 550 ? '#19D3C5' : '#0F5466';
            for (i = 0; i < 90; i++) { if (h2(i, 50) < 0.3) continue; var an3 = i / 90 * TAU; x.fillRect(Math.round(LX + Math.cos(an3) * rx), Math.round(121 + Math.sin(an3) * ry), 2, 1); } }
          // spray: thrown off the rising crests, then peeling off the inner faces of the standing walls
          for (i = 0; i < 46; i++) { var side = i & 1, per2 = 900 + 500 * h2(i, 60), u2 = ((a + h2(i, 61) * per2) % per2) / per2, y0 = 20 + h2(i, 62) * 110, ex = side ? xr(y0) : xl(y0);
            var sx2 = ex + (side ? -1 : 1) * (u2 * 26 + u2 * u2 * 10), sy2 = y0 - u2 * 24 + u2 * u2 * 40; if (y0 < lay.wallTop) continue; x.fillStyle = u2 < 0.4 ? '#E8FFF9' : '#8FF5E8'; x.fillRect(Math.round(sx2), Math.round(sy2), 1, 1); }
          if (a < 700) for (i = 0; i < 40; i++) { var side2 = i & 1, yy2 = lay.wallTop + 1, ex2 = side2 ? xr(Math.max(0, yy2)) : xl(Math.max(0, yy2)); var px3 = ex2 + (h2(i, 70) - 0.5) * 30, py3 = yy2 - h2(i, 71) * 16; x.fillStyle = '#E8FFF9'; x.fillRect(Math.round(px3), Math.round(py3), 1, 1); }
          // motes rising off the floor around the chest
          for (i = 0; i < 18; i++) { var per3 = 2400, u3 = ((a + h2(i, 80) * per3) % per3) / per3, mx = LX + (h2(i, 81) - 0.5) * 120, my = 122 - u3 * 70; x.fillStyle = u3 < 0.7 ? '#19D3C5' : '#0F5466'; x.fillRect(Math.round(mx + Math.sin(u3 * 6 + i) * 2), Math.round(my), 1, 1); }
          // the CALAMITY chest, on L
          var shk = a < 520 ? Math.round(3 * (1 - a / 520)) * ((Math.floor(a / 33) & 1) ? 1 : -1) : 0;
          x.drawImage(A.chest7, LX - 40, LY - 40 + (a < 520 ? Math.abs(shk) : 0));
          if (a > 600 && (a % 1100) < 110) { x.fillStyle = '#E8FFF9'; x.fillRect(LX - 3, LY, 7, 1); x.fillRect(LX, LY - 3, 1, 7); }
          // the word: the black glass shards come back and LOCK as CALAMITY
          var wc2 = A.wordC, wx = LX - (wc2.w >> 1), wy = 6;
          if (t >= T.wordFly) {
            if (t < T.wordLock) {
              A.wshB.forEach(function (c, k) { var w0 = A.wsh[k], end = T.wordLock - w0.lag, k2 = cl((t - T.wordFly) / (end - T.wordFly)), m2 = 1 - k2 * k2;
                if (k2 >= 1) { x.drawImage(w0.c, wx + c.x0, wy + c.y0); return; }
                drawRot(x, c.c, wx + c.x0 + c.w / 2 + w0.fx * m2, wy + c.y0 + c.h / 2 + w0.fy * m2, Math.round(w0.sp * m2 * 4) * (Math.PI / 12)); });
            } else if (t < T.wordLock + 67) { x.drawImage(A.wordCinv.c, LX - (A.wordCinv.w >> 1), wy + (wc2.h - A.wordCinv.h) / 2 | 0); }
            else x.drawImage(wc2.c, wx, wy);
            if (t >= T.wordLock && t < T.wordLock + 360) { var kk = Math.round(3 * (1 - (t - T.wordLock) / 360)); shk = (Math.floor(t / 33) & 1) ? kk : -kk; sh = [0, shk]; }
          }
          // the luck returns, transformed, with the same REAL number
          if (t >= T.cnt2) { var cp = cl((t - T.cnt2) / 340), cy2 = Math.round(158 + 28 * (1 - ease.back(cp))), n2 = A.numC, l2c = A.luckC, bx2 = LX - (n2.w >> 1) + 6;
            x.drawImage(n2.c, bx2, cy2 - (n2.h >> 1)); x.drawImage(l2c.c, bx2 - l2c.w - 1, cy2 - (n2.h >> 1) + n2.h - l2c.h - 1);
            if ((t - T.cnt2) < 260) { x.fillStyle = '#E8FFF9'; var rr3 = (t - T.cnt2) * 0.12; for (i = 0; i < 20; i++) { var an4 = i / 20 * TAU; x.fillRect(Math.round(LX + Math.cos(an4) * rr3 * 3), Math.round(cy2 + Math.sin(an4) * rr3), 1, 1); } } }
          if (a < 520) sh = [shk, 0];
        }
      }
      S.present(ctx, K, sh[0] * K, sh[1] * K);
    }
  };
})();
