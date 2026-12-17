/* f2 copy of army/b03/piece.js (credit: its soldier). Patched by make-parts.py. */
window.PARTS = window.PARTS || {};
/* b03 MYTHICAL: THE ECLIPSE v2 (army round 2, soldier b03, Opus 5.5, built from a07 + a05's match-cut + a05's flash-tilt).
   ONE PICTURE: the MYTHICAL chest, big (rung 6 at k=4: 94 art px = 376 screen px), the only full-colour thing, inside a black sun.
   Three supporting beats only: (1) the chest's gem bleeds red and MATCH-CUTS into a red moon that eats LEGENDARY's sun (rule 5),
   (2) the fall UP, made readable by a camera tilt (vertical pan + a Dutch angle hidden under the totality flash) and debris passing the lens,
   (3) a crimson ring around the black sun that grows the whole way through the middle, with a heartbeat.
   Shots (one pixel size per shot): WIDE k=2 (640x360) -> INSERT k=12 (107x60) -> WIDE k=2 -> RISE k=2 rotated -> PEAK k=4 (320x180).
   Outcome switch for the honesty check: ?outcome=stay (LEGENDARY stays). Frames are identical until T.resolve. */
(function () {
  'use strict';
  var STAY = /outcome=stay/.test(location.search);
  var T = { charge: 700, breath: 1600, resolve: 1900, ins: 2200, insDark: 2630, cut: 2750, bite1: 2950, bite2: 3150, ring: 3300, tot: 3395, tot2: 3428, rise: 3461,
            lift: 3600, dock: 5900, peak: 6095, peak2: 6128, color: 6161, end: 10200 };
  var CUT0 = 300; // v3: the LEGENDARY rest is played 700 -> 400 ms; everything after shifts 300 ms earlier
  var DUR = (STAY ? 3500 : T.end) - CUT0;
  function itime(t) { return t < T.charge - CUT0 ? t * T.charge / (T.charge - CUT0) : t + CUT0; }

  /* ---------- small tools ---------- */
  function H(n) { n = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(t, a, b) { return cl((t - a) / (b - a)); }
  function inOut(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function outC(k) { return 1 - Math.pow(1 - k, 3); }
  function back(k) { var s = 1.7; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); }
  function disc(x, cx, cy, r, col) { if (r < 0) return; x.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r); var R = r + .5;
    for (var dy = -r; dy <= r; dy++) { var w = Math.floor(Math.sqrt(R * R - dy * dy)); x.fillRect(cx - w, cy + dy, 2 * w + 1, 1); } }
  function ring(x, cx, cy, r0, r1, col) { x.fillStyle = col; cx = Math.round(cx); cy = Math.round(cy); r0 = Math.round(r0); r1 = Math.round(r1); var O = r1 + .5, I = r0 + .5;
    for (var dy = -r1; dy <= r1; dy++) { var wo = Math.floor(Math.sqrt(O * O - dy * dy)), wi = Math.abs(dy) <= r0 ? Math.floor(Math.sqrt(I * I - dy * dy)) : -1;
      if (wi < 0) x.fillRect(cx - wo, cy + dy, 2 * wo + 1, 1); else if (wo > wi) { x.fillRect(cx - wo, cy + dy, wo - wi, 1); x.fillRect(cx + wi + 1, cy + dy, wo - wi, 1); } } }
  function line(x, x0, y0, x1, y1, col, w) { x.fillStyle = col; w = w || 1; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, n = 0;
    while (n++ < 2000) { x.fillRect(x0 - (w >> 1), y0 - (w >> 1), w, w); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* luminance remap into a ramp, ordered dither, alpha kept */
  function remap(img, ramp, lo, hi, keep, nodither) {
    var c = cv(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    var d = x.getImageData(0, 0, c.width, c.height), p = d.data, R = ramp.map(hex), n = R.length;
    for (var i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; var q = i >> 2, px = q % c.width, py = (q / c.width) | 0;
      var L = (.3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2]) / 255, k = cl((L - lo) / (hi - lo)) + (nodither ? 0 : (BAY[(py & 3) * 4 + (px & 3)] / 16 - .5) / n);
      var j = Math.max(0, Math.min(n - 1, Math.floor(k * n))); if (keep && keep(px, py)) continue; p[i] = R[j][0]; p[i + 1] = R[j][1]; p[i + 2] = R[j][2]; p[i + 3] = 255; }
    x.putImageData(d, 0, 0); return c;
  }
  /* silhouette lit from above: top edge crimson, next row dark crimson, side edges dark crimson */
  function silh(img, fill, rimA, rimB) {
    var c = cv(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    var w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), p = d.data, F = hex(fill), A = hex(rimA), B = hex(rimB);
    function a(px, py) { return px >= 0 && py >= 0 && px < w && py < h && p[(py * w + px) * 4 + 3] > 0; }
    var o = new Uint8ClampedArray(p.length);
    for (var py = 0; py < h; py++) for (var px = 0; px < w; px++) { var i = (py * w + px) * 4; if (!p[i + 3]) continue;
      var col = !a(px, py - 1) ? A : !a(px, py - 2) ? B : (!a(px - 1, py) || !a(px + 1, py)) ? B : F; o[i] = col[0]; o[i + 1] = col[1]; o[i + 2] = col[2]; o[i + 3] = 255; }
    d.data.set(o); x.putImageData(d, 0, 0); return c;
  }
  function flat(img, col, outlineOnly) {
    var c = cv(img.width, img.height), x = c.getContext('2d'); x.drawImage(img, 0, 0);
    var w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), p = d.data, C = hex(col), o = new Uint8ClampedArray(p.length);
    function a(px, py) { return px >= 0 && py >= 0 && px < w && py < h && p[(py * w + px) * 4 + 3] > 0; }
    for (var py = 0; py < h; py++) for (var px = 0; px < w; px++) { var i = (py * w + px) * 4; if (!p[i + 3]) continue;
      if (outlineOnly && a(px - 1, py) && a(px + 1, py) && a(px, py - 1) && a(px, py + 1)) continue; o[i] = C[0]; o[i + 1] = C[1]; o[i + 2] = C[2]; o[i + 3] = 255; }
    d.data.set(o); x.putImageData(d, 0, 0); return c;
  }
  /* radial sky: bands near->far with a Bayer dither between them */
  function skyField(w, h, cx, cy, band, start, ramp, shift) {
    var c = cv(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), p = d.data, R = ramp.map(hex), n = R.length;
    for (var py = 0; py < h; py++) for (var px = 0; px < w; px++) { var dx = px - cx, dy = (py - cy) * 1.15, r = Math.sqrt(dx * dx + dy * dy);
      var k = (r - start) / band + shift + (BAY[(py & 3) * 4 + (px & 3)] / 16 - .5) * .9, j = Math.max(0, Math.min(n - 1, Math.floor(k))), i = (py * w + px) * 4;
      p[i] = R[j][0]; p[i + 1] = R[j][1]; p[i + 2] = R[j][2]; p[i + 3] = 255; }
    x.putImageData(d, 0, 0); return c;
  }
  function bakeLetter(ch, px, fill, hi, out) {
    var w = Math.ceil(px * .9) + 6, h = px + 8, c = cv(w, h), x = c.getContext('2d');
    x.font = px + "px 'Jersey 25'"; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(ch, w / 2, h / 2 + 1);
    var d = x.getImageData(0, 0, w, h), p = d.data, m = new Uint8Array(w * h);
    for (var i = 0; i < w * h; i++) m[i] = p[i * 4 + 3] > 110 ? 1 : 0;
    var F = hex(fill), Hh = hex(hi), O = hex(out), o = new Uint8ClampedArray(p.length);
    function g(a, b) { return a >= 0 && b >= 0 && a < w && b < h && m[b * w + a]; }
    for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var j = (yy * w + xx) * 4, col = null;
      if (g(xx, yy)) col = (!g(xx, yy - 1)) ? Hh : F; else if (g(xx - 1, yy) || g(xx + 1, yy) || g(xx, yy - 1) || g(xx, yy + 1) || g(xx, yy - 2)) col = O;
      if (col) { o[j] = col[0]; o[j + 1] = col[1]; o[j + 2] = col[2]; o[j + 3] = 255; } }
    d.data.set(o); x.putImageData(d, 0, 0); c.adv = x.measureText ? 0 : 0; return c;
  }

  /* ---------- palettes ---------- */
  var GOLD = ['#2A1206', '#4A2208', '#73380C', '#9C5212', '#C4701A', '#E39424', '#F5B835', '#FFD23C', '#FFE68A'];
  var AMBER = ['#1A0A06', '#2E120A', '#47200E', '#633012', '#7E4216', '#98561C', '#B06C22', '#C4802A'];
  var MAROON = ['#12040C', '#1E0712', '#2E0B1A', '#420F22', '#58142C', '#6E1A34', '#86203C', '#9C2846'];
  var CRIM = ['#12040C', '#2C081E', '#5E1032', '#84163C', '#B01E48', '#E0305C', '#FF5A80', '#FF8FA8'];
  var MSKY = ['#E0305C', '#C42452', '#B01E48', '#84163C', '#5E1032', '#420C28', '#2C081E', '#1C0616'];
  var INK = '#12040C', RIM = '#FF2E63', RIM2 = '#7A1434', PALE = '#FFB0C4';

  var B = null; // baked art
  var SUNX = 320, SUNY = 84, SUNR = 28, CHX = 320, CHB = 300; // k=2 world
  var GEM5 = [40, 36], GEM6 = [40, 38];   /* f2: the r2d gem (was r2a) */

  function init(S) {
    if (B) return; B = {};
    var sky = S.img('deck-sky'), fg = cv(640, 360), fx = fg.getContext('2d');
    ['ship', 'us', 'deck'].forEach(function (n) { fx.drawImage(S.img('deck-' + n), 0, 0); });
    B.sky = { gold: remap(sky, GOLD, .08, .62), amber: remap(sky, AMBER, .08, .62), maroon: remap(sky, MAROON, .08, .62) };
    B.fg = { gold: remap(fg, GOLD, .04, .85), amber: remap(fg, AMBER, .04, .85), maroon: remap(fg, MAROON, .04, .85) };
    B.fgSil = silh(fg, INK, RIM, RIM2); B.fgBlack = flat(fg, INK); B.fgLine = flat(fg, RIM, true);
    var half = cv(320, 180); half.getContext('2d').drawImage(fg, 0, 0, 320, 180);
    B.halfSil = silh(half, INK, RIM, RIM2); B.halfCrim = flat(half, RIM); B.halfBlack = flat(half, INK);
    var c5 = S.chest('r2d', 5), c6 = S.chest('r2d', 6); B.c5 = c5; B.c6 = c6;
    function inGem(px, py, cx, cy, r) { var dx = px - cx, dy = py - cy; return dx * dx + dy * dy <= r * r; }
    // the LEGENDARY gold gem bleeds red from the top in 3 steps (rows)
    B.c5red = [0, 1, 2].map(function (s) { var lim = GEM5[1] - 6 + (s + 1) * 4;
      return remap(c5, ['#3C0C22', '#7A1434', '#C8183E', '#FF2E63', '#FF8FA8'], .25, .95, function (px, py) { return !(inGem(px, py, GEM5[0], GEM5[1], 5.6) && py <= lim); }, true); });
    B.c5crim = remap(c5, CRIM, .06, .9, null);
    B.c5gemOnly = cv(c5.width, c5.height); var gx = B.c5gemOnly.getContext('2d'); gx.drawImage(B.c5red[2], 0, 0); gx.globalCompositeOperation = 'destination-in';
    for (var yy = 0; yy < c5.height; yy++) for (var xx = 0; xx < c5.width; xx++) if (inGem(xx, yy, GEM5[0], GEM5[1], 5.6)) gx.fillRect(xx, yy, 1, 1);
    B.c5crimG = cv(c5.width, c5.height); var cg = B.c5crimG.getContext('2d'); cg.drawImage(B.c5crim, 0, 0); cg.drawImage(B.c5gemOnly, 0, 0);
    B.c5maroonG = cv(c5.width, c5.height); var mg = B.c5maroonG.getContext('2d'); mg.drawImage(remap(c5, MAROON, .05, .95), 0, 0); mg.drawImage(B.c5gemOnly, 0, 0);
    B.c5black = flat(c5, INK); B.c5line = flat(c5, RIM, true);
    B.c6crim = flat(c6, RIM); B.c6black = flat(c6, INK);
    // skies
    B.sky2 = skyField(1520, 1000, 760, 500, 26, 34, MSKY, 0); B.sky2b = skyField(1520, 1000, 760, 500, 26, 34, MSKY, -.7);
    B.sky4 = skyField(320, 180, 160, 86, 15, 66, MSKY, 0); B.sky4b = skyField(320, 180, 160, 86, 15, 66, MSKY, -.8);
    // letters
    B.word = 'MYTHICAL'.split('').map(function (ch) { return bakeLetter(ch, 26, RIM, PALE, INK); });
    var mx = cv(10, 10).getContext('2d'); mx.font = "26px 'Jersey 25'"; var tot = mx.measureText('MYTHICAL').width, acc = 0;
    B.wordX = 'MYTHICAL'.split('').map(function (ch, i) { var wv = mx.measureText(ch).width; var cx = -tot / 2 + acc + wv / 2; acc += wv + 1; return cx; });
    var shiftW = (acc - 1 - tot) / 2; B.wordX = B.wordX.map(function (v) { return v - shiftW; });
    // debris sprites (unrotated; rotated at draw time in 30 degree steps with nearest sampling)
    B.deb = [mkPlank(24, 5), mkBarrel(11, 14), mkCoin(5), mkShard(6, 20), mkGlobe(4)];
    B.lens = [mkPlank(170, 30), mkBarrel(70, 92), mkShard(40, 170), mkPlank(120, 22), mkBarrel(50, 66)].map(function (im) { return rimmed(im); });
    B.gshard = mkShard(8, 26, true);
    // a pad canvas for the tilted rise
    B.A = cv(760, 480);
    // heartbeats through the rise
    B.beats = []; var tb = T.lift, per = 640; while (tb < T.dock - 120) { B.beats.push(tb); tb += per; per = Math.max(300, per * .88); }
    B.beats4 = []; for (var b4 = T.color + 520; b4 < T.end; b4 += 780) B.beats4.push(b4);
  }
  function mkPlank(w, h) { var c = cv(w, h), x = c.getContext('2d'); x.fillStyle = INK; x.fillRect(0, 0, w, h); x.fillStyle = RIM2; x.fillRect(0, 0, 1, h); x.fillRect(w - 1, 0, 1, h); x.fillRect(0, h - 1, w, 1);
    x.fillStyle = RIM; x.fillRect(0, 0, w, 1); x.fillStyle = '#2C081E'; for (var i = 6; i < w - 3; i += Math.max(7, (w / 5) | 0)) x.fillRect(i, 2, 1, h - 3); return c; }
  function mkBarrel(w, h) { var c = cv(w, h), x = c.getContext('2d'); x.fillStyle = INK; x.fillRect(1, 0, w - 2, h); x.fillRect(0, 2, w, h - 4);
    x.fillStyle = RIM2; x.fillRect(0, (h * .25) | 0, w, Math.max(1, (h / 14) | 0)); x.fillRect(0, (h * .7) | 0, w, Math.max(1, (h / 14) | 0)); x.fillRect(w - 1, 2, 1, h - 4);
    x.fillStyle = RIM; x.fillRect(1, 0, w - 2, 1); x.fillRect(0, 2, 1, h - 4); return c; }
  function mkCoin(r) { var c = cv(2 * r + 1, 2 * r + 1), x = c.getContext('2d'); disc(x, r, r, r, '#5A3410'); disc(x, r, r, r - 1, '#8A5A14'); x.fillStyle = RIM; x.fillRect(r - 1, 0, 3, 1); return c; }
  function mkShard(w, h, gold) { var c = cv(w, h), x = c.getContext('2d');
    for (var y = 0; y < h; y++) { var ww = Math.max(1, Math.round(w * (1 - y / h))), x0 = Math.round((w - ww) / 2); x.fillStyle = gold ? '#8A5A14' : '#3C2008'; x.fillRect(x0, y, ww, 1);
      x.fillStyle = gold ? '#C88A2A' : RIM; x.fillRect(x0, y, 1, 1); x.fillStyle = gold ? '#5A3410' : RIM2; x.fillRect(x0 + ww - 1, y, 1, 1); }
    x.fillStyle = gold ? '#E0A840' : RIM; x.fillRect(0, 0, w, 1); return c; }
  function mkGlobe(r) { var c = cv(2 * r + 1, 2 * r + 1), x = c.getContext('2d'); disc(x, r, r, r, '#B01E48'); disc(x, r, r, r - 1, '#84163C'); x.fillStyle = '#FF8FA8'; x.fillRect(r - 1, 1, 2, 1); return c; }
  function rimmed(img) { var w = img.width + 4, h = img.height + 4, c = cv(w, h), x = c.getContext('2d'), f = flat(img, RIM);
    [[0, 2], [4, 2], [2, 0], [2, 4], [1, 1], [3, 3], [1, 3], [3, 1]].forEach(function (o) { x.drawImage(f, o[0], o[1]); }); x.drawImage(img, 2, 2); return c; }
  function rot(x, img, cx, cy, ang) { x.save(); x.translate(Math.round(cx), Math.round(cy)); x.rotate(ang); x.drawImage(img, -Math.round(img.width / 2), -Math.round(img.height / 2)); x.restore(); }
  function spr(x, img, cx, bottom) { x.drawImage(img, Math.round(cx - img.width / 2), Math.round(bottom - img.height)); }
  function bars(x, w, h, rows) { if (rows <= 0) return; x.fillStyle = '#000'; x.fillRect(0, 0, w, rows); x.fillRect(0, h - rows, w, rows); }

  /* ---------- WIDE gold world (k=2), 0 .. T.rise ---------- */
  function rayScale(t) { if (t < T.resolve) return 1; if (STAY) return t < 2100 ? 1.18 : 1; return t < 2000 ? .68 : t < 2100 ? .38 : t < 2200 ? .14 : 0; }
  function motes(x, t, col) {
    var tm = Math.min(t, T.breath), g = seg(tm, T.charge, T.breath); g = g * g;
    for (var i = 0; i < 46; i++) { var x0 = H(i * 3 + 1) * 640, y0 = H(i * 3 + 2) * 360, v = .012 + H(i * 3 + 3) * .02;
      var fy = (y0 + tm * v) % 360, fx = x0 + Math.sin(tm * .002 + i) * 4;
      var px = fx + (CHX - fx) * g * .38, py = fy + (CHB - 44 - fy) * g * .38;
      if (t > T.resolve) { var u = t - T.resolve; if (STAY) { py += u * v; px += (fx - px) * seg(u, 0, 500); py = py % 360; } else { py -= u * u * .00012 * (1 + H(i) * 2) + u * .01; if (py < -4) continue; } }
      x.fillStyle = col; x.fillRect(Math.round(px), Math.round(py), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
  }
  function goldSun(x, t) {
    var rs = rayScale(t);
    if (rs > 0) { x.globalAlpha = .26; for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 + .3, L = 420 * rs;
        for (var d = SUNR; d < L; d += 2) { var hw = 1 + d * .055; x.fillStyle = '#FFE68A'; x.fillRect(Math.round(SUNX + Math.cos(a) * d - hw), Math.round(SUNY + Math.sin(a) * d - hw), Math.round(hw * 2), Math.round(hw * 2)); } }
      // light pulses on the rays: outward before the resolve, inward after (the first true sign)
      x.globalAlpha = .5; var tm = t < T.breath ? t : t < T.resolve ? T.breath : t;
      for (i = 0; i < 10; i++) { a = i * Math.PI / 5 + .3; var pp = ((tm * .22 + i * 47) % 300); if (!STAY && t >= T.resolve) pp = 300 - ((t - T.resolve) * .5 + i * 47) % 300;
        pp = Math.min(pp, L); for (d = pp - 14; d < pp + 14; d += 2) { if (d < SUNR) continue; hw = 1 + d * .04; x.fillStyle = '#FFF3C4'; x.fillRect(Math.round(SUNX + Math.cos(a) * d - hw), Math.round(SUNY + Math.sin(a) * d - hw), Math.round(hw * 2), Math.round(hw * 2)); } }
      x.globalAlpha = 1; }
    x.globalAlpha = .35; disc(x, SUNX, SUNY, SUNR + 9, '#F5B835'); x.globalAlpha = .6; disc(x, SUNX, SUNY, SUNR + 4, '#FFD23C'); x.globalAlpha = 1;
    disc(x, SUNX, SUNY, SUNR, '#FFE68A'); disc(x, SUNX, SUNY, SUNR - 8, '#FFF3C4');
  }
  function moon(x, t) {
    if (t < T.cut) return;
    var st = t < T.bite1 ? 0 : t < T.bite2 ? 1 : t < T.ring ? 2 : 3;
    var P = [[291, 93, '#C8183E'], [303, 89, '#7A1434'], [313, 86, '#3C0C22'], [320, 84, INK]][st];
    disc(x, P[0], P[1], SUNR + 1, P[2]);
    if (st === 0) { disc(x, P[0] + 4, P[1] + 3, SUNR - 6, '#9C1034'); x.fillStyle = '#FF8FA8'; x.fillRect(P[0] - 14, P[1] - 16, 5, 2); x.fillRect(P[0] - 17, P[1] - 13, 2, 4); }
    if (st === 3 && t < T.tot) { // the diamond ring: one bead of the sun's last light on the rim
      var bx = SUNX + 20, by = SUNY - 20, k = seg(t, T.ring, T.tot), L = Math.round(10 + 30 * k);
      ring(x, SUNX, SUNY, SUNR, SUNR + 1, '#F5B835'); disc(x, bx, by, 3, '#FFE68A'); disc(x, bx, by, 1, '#FFF3C4');
      line(x, bx - L, by, bx + L, by, '#FFE68A'); line(x, bx, by - L, bx, by + L, '#FFE68A'); line(x, bx - L * .4, by - L * .4, bx + L * .4, by + L * .4, '#F5B835'); }
  }
  // gold light drunk UP into the dying sun (cut .. tot)
  function drunk(x, t) {
    if (STAY || t < T.cut || t >= T.tot) return;
    for (var i = 0; i < 26; i++) { var a = H(i + 500) * 640, ph = H(i + 600) * 400, u = ((t - T.cut) * .55 + ph) % 400, k = u / 400;
      var px = a + (SUNX - a) * k * k, py = 330 - (330 - SUNY) * k; x.fillStyle = t < T.bite2 ? '#F5B835' : '#C4802A'; x.fillRect(Math.round(px), Math.round(py), 1, 6); }
  }
  function drawWide(c, t, S) {
    var x = S.shot(2), pal = (STAY || t < T.bite1) ? 'gold' : t < T.bite2 ? 'amber' : 'maroon';
    var sy = 0; if (!STAY && (t >= T.bite1 && t < T.bite1 + 120 || t >= T.bite2 && t < T.bite2 + 120)) sy = 2; // downward shakes on each bite
    x.save(); x.translate(0, sy);
    x.drawImage(B.sky[pal], 0, 0);
    if (STAY || t < T.ring) goldSun(x, t);
    moon(x, t); drunk(x, t);
    x.drawImage(B.fg[pal], 0, 0);
    motes(x, t, pal === 'gold' ? '#FFE68A' : pal === 'amber' ? '#E39424' : '#C8183E');
    // the chest: charge tremble (identical for every outcome), then the gem bleeds red (MYTHICAL only)
    var dx = 0; if (t >= T.charge && t < T.breath) { var g = seg(t, T.charge, T.breath), per = 150 - 110 * g; dx = H(Math.floor(t / per)) > .5 ? 1 : -1; }
    var img = B.c5, cy = CHB;
    if (!STAY && t >= T.resolve) { img = t < 1966 ? B.c5red[0] : t < 2033 ? B.c5red[1] : B.c5red[2]; if (pal === 'amber') img = B.c5red[2]; if (pal === 'maroon') img = B.c5crimG; }
    if (STAY && t >= T.resolve) { var k = seg(t, T.resolve, T.resolve + 500); ring(x, CHX, CHB - 44, 40 + k * 90, 42 + k * 90, '#FFD23C'); cy = CHB - Math.round(3 * Math.sin(Math.PI * seg(t, T.resolve, T.resolve + 300))); }
    spr(x, img, CHX + dx, cy);
    x.restore();
    var lb = Math.round(12 * seg(t, T.charge, T.breath)); if (STAY) lb = Math.round(lb * (1 - seg(t, 2100, 2500)));
    bars(x, 640, 360, lb);
    S.present(c, 2);
  }
  /* ---------- INSERT (k=12): the gem, then everything but the gem goes dark -> match-cut to the red moon ---------- */
  function drawInsert(c, t, S) {
    var x = S.shot(12), ox = 48 - GEM5[0], oy = 15 - GEM5[1], dark = t >= T.insDark;
    x.fillStyle = dark ? '#000000' : '#2A1206'; x.fillRect(0, 0, 107, 60);
    if (!dark) { x.fillStyle = '#4A2208'; for (var i = 0; i < 6; i++) { var yy = ((i * 11 + (t - T.ins) * .03) % 66) - 3; x.fillRect(0, Math.round(yy), 107, 1); } }
    x.drawImage(dark ? B.c5maroonG : B.c5red[2], ox, oy);
    if (dark) { var k = seg(t, T.insDark, T.cut); x.globalAlpha = 1; x.fillStyle = '#000'; x.globalAlpha = Math.min(1, .5 + k); x.fillRect(0, 0, 107, 60); x.globalAlpha = 1; x.drawImage(B.c5gemOnly, ox, oy); }
    var pulse = (t >= 2350 && t < 2416) || (t >= 2520 && t < 2586);
    if (pulse) { disc(x, 48, 15, 5, '#FF2E63'); disc(x, 47, 14, 2, '#FF8FA8'); }
    // a glint that turns around the gem
    var gi = Math.floor((t - T.ins) / 70) % 8, ga = gi * Math.PI / 4, gx = Math.round(48 + Math.cos(ga) * 4), gy = Math.round(15 + Math.sin(ga) * 4);
    x.fillStyle = '#FFD0D8'; x.fillRect(gx, gy, 1, 1);
    bars(x, 107, 60, 3);
    S.present(c, 12);
  }
  /* ---------- totality impact (k=2): 2 frames, crimson field / black shapes, then black field / crimson lines (tilted) ---------- */
  function drawTotality(c, t, S) {
    var x = S.shot(2), second = t >= T.tot2;
    if (!second) { x.fillStyle = '#E0305C'; x.fillRect(0, 0, 640, 360); disc(x, SUNX, SUNY, SUNR + 1, INK); x.drawImage(B.fgBlack, 0, 0); spr(x, B.c5black, CHX, CHB); }
    else { TILT = -0.07; var A = B.A, a = A.getContext('2d'); a.fillStyle = '#000'; a.fillRect(0, 0, 760, 480); ring(a, SUNX + 60, SUNY + 60, SUNR, SUNR + 1, RIM);
      a.drawImage(B.fgLine, 60, 60); spr(a, B.c5line, CHX + 60, CHB + 60 - 3); tiltTo(x, A); }
    S.present(c, 2);
  }
  var TILT = -0.07;
  function tiltTo(x, A) { x.fillStyle = '#000'; x.fillRect(0, 0, 640, 360); x.save(); x.translate(320, 180); x.rotate(TILT); x.drawImage(A, -380, -240); x.restore(); }

  /* ---------- THE RISE (k=2, tilted): the chest falls UP into the black sun; debris passes the lens; the crimson ring grows ---------- */
  function riseCurve(t) { return inOut(seg(t, T.lift, T.dock)); }
  function corona(a, cx, cy, r, t, len, n, step) {
    var f = Math.floor(t / 100);
    for (var i = 0; i < n; i++) { var ang = (i / n) * Math.PI * 2 + H(i + 40) * .2, L = len * (.35 + .65 * H(i * 7 + f * 131)), w = i % 4 === 0 ? 2 : 1;
      line(a, cx + Math.cos(ang) * (r + 1), cy + Math.sin(ang) * (r + 1), cx + Math.cos(ang) * (r + L), cy + Math.sin(ang) * (r + L), i % 4 === 0 ? RIM : '#B01E48', w * step);
      if (i % 4 === 0) line(a, cx + Math.cos(ang) * (r + 1), cy + Math.sin(ang) * (r + 1), cx + Math.cos(ang) * (r + L * .5), cy + Math.sin(ang) * (r + L * .5), '#FF8FA8', step); }
  }
  function beatAge(list, t) { var age = 1e9, idx = -1; for (var i = 0; i < list.length; i++) if (list[i] <= t) { age = t - list[i]; idx = i; } return [age, idx]; }
  function drawRise(c, t, S) {
    var stop = t >= T.dock; var tt = stop ? T.dock : t;   // hit-stop: the docked frame holds
    var A = B.A, a = A.getContext('2d'), k = riseCurve(tt), P = Math.round(95 * k), sx = SUNX + 60, sy = SUNY + 60 + P, kd = seg(tt, T.rise, T.dock), FP = Math.round(270 * Math.pow(kd, 1.6));
    var ba = beatAge(B.beats, tt), beat = ba[0] < 66, shakeY = beat ? 1 : 0;
    var tk = seg(tt, T.rise, T.rise + 260), totShake = Math.round(4 * (1 - tk)) * (Math.floor(tt / 33) % 2 ? 1 : -1);
    a.save(); a.translate(0, shakeY + (tk < 1 ? totShake : 0));
    a.drawImage(beat ? B.sky2b : B.sky2, Math.round(sx - 760), Math.round(sy - 500));
    var r = Math.round(30 + 30 * k), grow = seg(tt, T.rise, T.dock), ro = r + 2 + Math.round(5 * grow);
    // heartbeat rings rolling out of the sun
    for (var i = 0; i < B.beats.length; i++) { var u = tt - B.beats[i]; if (u < 0 || u > 700) continue; var rr = ro + 4 + u * .22; ring(a, sx, sy, rr, rr + (u < 200 ? 2 : 1), u < 200 ? '#FF5A80' : '#B01E48'); }
    corona(a, sx, sy, ro, tt, 12 + 26 * grow, 18, 1);
    ring(a, sx, sy, r, ro + (stop ? 1 : 0), beat || stop ? PALE : RIM); ring(a, sx, sy, r, r + 1, PALE); disc(a, sx, sy, r, '#0A0208');
    // world silhouette, tilting away below us
    a.drawImage(B.fgSil, 60, 60 + FP);
    // rain falls UP
    for (i = 0; i < 70; i++) { var rx = Math.round(H(i + 900) * 760), ry = Math.round(((H(i + 950) * 480 - (tt - T.rise) * (.55 + H(i) * .3)) % 480 + 480) % 480), rl = 5 + (i % 3) * 3;
      a.fillStyle = i % 2 ? RIM2 : '#B01E48'; a.fillRect(rx, ry, 1, rl); }
    // small and middle debris falling up (bits of the deck, coins, shards of LEGENDARY's rays, water)
    for (i = 0; i < 46; i++) { var kind = i % 5, v = .16 + H(i + 300) * .34, st = T.rise - 200 + H(i + 310) * 2200, uu = tt - st; if (uu < 0) continue;
      var dy = uu * v + uu * uu * .00004, x0 = 30 + H(i + 320) * 700, y = 470 - dy; if (y < -40) continue;
      var ang = Math.round((H(i + 330) * 6 + uu * .004 * (i % 2 ? 1 : -1)) * 2) * Math.PI / 6, img = B.deb[kind];
      if (v > .3) { a.fillStyle = '#5E1032'; a.fillRect(Math.round(x0), Math.round(y + img.height / 2 + 1), 1, Math.round(6 + v * 30)); }
      rot(a, img, x0, y, ang); }
    // the chest falls UP: crimson-lit (never a black blob), the red gem still burning; speed lines trail below it
    var cb = CHB - 77 * k + 60, vel = 3 + 172 * (riseCurve(tt + 33) - k);
    if (tt < T.lift) cb -= Math.round(2 * seg(tt, T.rise, T.lift));
    if (vel > .6 && !stop) for (i = 0; i < 9; i++) { var lx = CHX + 60 - 36 + Math.round(H(i + 70) * 72), ll = Math.round((10 + H(i * 3 + Math.floor(tt / 66)) * 40) * Math.min(1, vel / 3));
      a.fillStyle = i % 3 ? RIM2 : RIM; a.fillRect(lx, Math.round(cb + 2), 1, ll); }
    spr(a, B.c5crimG, CHX + 60, Math.round(cb));
    // LENS debris: huge near-camera pieces that cross the whole frame in ~6-10 frames
    var L = [[3700, 250, 4, .3], [4050, 200, 0, .5], [4520, 560, 1, -.3], [5000, 230, 2, .15], [5420, 600, 3, -.6]];
    for (i = 0; i < L.length; i++) { var lu = tt - L[i][0], im = B.lens[L[i][2]]; if (lu < 0) continue; var lyy = 480 + im.height - lu * 1.8; if (lyy < -im.height) continue;
      a.fillStyle = '#5E1032'; a.fillRect(L[i][1] - 3, Math.round(lyy + im.height * .5), 2, 90); a.fillRect(L[i][1] + 9, Math.round(lyy + im.height * .4), 1, 60); a.fillRect(L[i][1] - 14, Math.round(lyy + im.height * .45), 1, 50);
      rot(a, im, L[i][1], lyy, Math.round(L[i][3] * 6) * Math.PI / 12 + lu * .0008); }
    a.restore();
    var x = S.shot(2); TILT = tt >= B.beats[4] ? -0.11 : tt >= B.beats[1] ? -0.09 : -0.07; tiltTo(x, A); bars(x, 640, 360, 14);
    S.present(c, 2);
  }
  /* ---------- THE PEAK (k=4): the ONE picture ---------- */
  var CX4 = 160, CY4 = 84;
  function drawPeak(c, t, S) {
    var x = S.shot(4), u = t - T.color, r = 64 + Math.round(2 * seg(t, T.color, T.end));
    if (t < T.color) { // inverse impact pair: black field + crimson shapes, then crimson field + black shapes
      var first = t < T.peak2; x.fillStyle = first ? '#000' : '#E0305C'; x.fillRect(0, 0, 320, 180);
      if (first) { ring(x, CX4, CY4, r, r + 3, RIM); x.drawImage(B.halfCrim, 0, 78); spr(x, B.c6crim, CX4, CY4 + 48); }
      else { disc(x, CX4, CY4, r + 1, INK); x.drawImage(B.halfBlack, 0, 78); spr(x, B.c6black, CX4, CY4 + 48); }
      S.present(c, 4); return;
    }
    var sh = u < 500 ? Math.round(3 * (1 - u / 500)) * (Math.floor(u / 33) % 2 ? 1 : -1) : 0;
    var ba = beatAge(B.beats4, t), beat = ba[0] < 66;
    x.save(); x.translate(sh, Math.round(sh / 2));
    x.drawImage(beat ? B.sky4b : B.sky4, 0, 0);
    var grow = seg(t, T.color, T.end), ro = r + 3 + Math.round(5 * grow);
    // shock ring at the ignition, then a heartbeat ring every 780 ms
    if (u < 700) { var sr = ro + 2 + u * .32; ring(x, CX4, CY4, sr, sr + 2, u < 200 ? PALE : RIM); }
    for (var i = 0; i < B.beats4.length; i++) { var bu = t - B.beats4[i]; if (bu < 0 || bu > 900) continue; var rr = ro + 3 + bu * .14; ring(x, CX4, CY4, rr, rr + 1, bu < 250 ? '#FF5A80' : '#B01E48'); }
    corona(x, CX4, CY4, ro, t, 10 + 18 * Math.min(1, u / 400), 22, 1);
    ring(x, CX4, CY4, r, ro, beat ? PALE : RIM); ring(x, CX4, CY4, r, r + 1, PALE); disc(x, CX4, CY4, r, '#0A0208');
    // inner rim light: the disc is not flat black, it has a faint crimson lip at the top
    ring(x, CX4, CY4, r - 2, r - 1, '#2C081E');
    // the last shards of LEGENDARY's sun are pulled into the black and die on its rim (rule 5)
    for (i = 0; i < 10; i++) { var s0 = T.color + 40 + i * 60, su = t - s0; if (su < 0 || su > 640) continue; var k = outC(su / 640), a0 = H(i + 700) * Math.PI * 2, d0 = 170, d1 = r + 1;
      var dd = d0 + (d1 - d0) * k, aa = a0 + k * 1.2, px = CX4 + Math.cos(aa) * dd, py = CY4 + Math.sin(aa) * dd * .9;
      if (su > 560) { x.fillStyle = PALE; x.fillRect(Math.round(px) - 1, Math.round(py) - 1, 3, 3); } else rot(x, B.gshard, px, py, Math.round((aa + Math.PI / 2) / (Math.PI / 6)) * Math.PI / 6); }
    // embers drift UP (gravity is still wrong)
    for (i = 0; i < 34; i++) { var ex = Math.round(H(i + 800) * 320 + Math.sin(t * .002 + i) * 2), ey = Math.round(((H(i + 850) * 200 - u * (.02 + H(i) * .03)) % 200 + 200) % 200) - 10;
      x.fillStyle = i % 3 ? '#B01E48' : '#FF8FA8'; x.fillRect(ex, ey, 1, i % 5 ? 1 : 2); }
    // inside the black: faint crimson embers rise behind the chest (the disc is a hole, not a sticker)
    for (i = 0; i < 26; i++) { var ia = H(i + 1200) * Math.PI * 2, ir = Math.sqrt(H(i + 1300)) * (r - 4), ix = Math.round(CX4 + Math.cos(ia) * ir), iy0 = CY4 + Math.sin(ia) * ir;
      var iy = Math.round(iy0 - ((u * (.012 + H(i + 1400) * .02) + H(i) * 40) % 40)); var ddx = ix - CX4, ddy = iy - CY4; if (ddx * ddx + ddy * ddy > (r - 2) * (r - 2)) continue;
      x.fillStyle = i % 4 ? '#5E1032' : '#B01E48'; x.fillRect(ix, iy, 1, 1); }
    x.drawImage(B.halfSil, 0, 78);
    // THE CHEST: rung 6, full colour, the only coloured thing on screen
    var bob = [0, -1, -2, -1][Math.floor(u / 300) % 4], cb = CY4 + 48 + bob;
    spr(x, B.c6, CX4, cb);
    var gp = (u % 1400), gx = CX4 - 40 + GEM6[0] - 3, gy = cb - 68 + GEM6[1] - 4;
    if (gp < 200) { var gs = gp < 66 ? 1 : gp < 133 ? 3 : 2; x.fillStyle = '#FFE0E8'; x.fillRect(gx - gs, gy, 2 * gs + 1, 1); x.fillRect(gx, gy - gs, 1, 2 * gs + 1); }
    // on each heartbeat the gem answers: a small ring rolls out of the lock
    for (i = 0; i < B.beats4.length; i++) { var gu = t - B.beats4[i]; if (gu < 0 || gu > 330) continue; var grr = 6 + Math.floor(gu / 66) * 3; ring(x, CX4 - 40 + GEM6[0], cb - 68 + GEM6[1], grr, grr + 1, gu < 132 ? PALE : RIM); }
    // the word rises from below, letter by letter, and drips UP
    var wy = 162;
    for (i = 0; i < 8; i++) { var ls = 6300 + i * 55, lu = t - ls; if (lu < 0) continue; var lk = back(cl(lu / 420)), ly = Math.round(wy + 40 * (1 - lk)), L = B.word[i];
      x.drawImage(L, Math.round(CX4 + B.wordX[i] - L.width / 2), ly - (L.height >> 1));
      if (lu > 700) { var dp = (lu + i * 230) % 900; if (dp < 600) { x.fillStyle = RIM; x.fillRect(Math.round(CX4 + B.wordX[i]) + (i % 2 ? 2 : -2), ly - 12 - Math.round(dp * .03), 1, 2); } } }
    x.restore();
    bars(x, 320, 180, 6);
    S.present(c, 4);
  }

  window.PARTS.b03 = {
    dur: DUR, init: init,
    draw: function (c, t, S) {
      if (!B) init(S); t = itime(t);
      if (STAY || t < T.ins) return drawWide(c, t, S);
      if (t < T.cut) return drawInsert(c, t, S);
      if (t < T.tot) return drawWide(c, t, S);
      if (t < T.rise) return drawTotality(c, t, S);
      if (t < T.peak) return drawRise(c, t, S);
      return drawPeak(c, t, S);
    }
  };
})();
